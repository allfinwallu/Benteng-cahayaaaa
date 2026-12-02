// Only explicit downloads enter device storage. A marker commits a complete surat.
import {stages} from './stages.js';
const store = 'benteng-tilawah-v1';
const saving = new Set();
const inUse = new Map();
const marker = rank => new URL('./offline-surah-'+rank,location.href).href;
export const cdnVerse = (id, rate=128) => 'https://cdn.islamic.network/quran/audio/'+rate+'/ar.alafasy/'+id+'.mp3';
export const storedVerse = id => inUse.get(id);

let preparation=0;
export async function prepareOffline(stage){
  const current=++preparation;
  for(const url of inUse.values()) URL.revokeObjectURL(url);
  inUse.clear();
  try {
    const cache=await caches.open(store);
    if(!await cache.match(marker(stage.rank)))return;
    await Promise.all(stage.verses.map(async ayah=>{
      const r=await cache.match(cdnVerse(ayah.id));
      if(r && r.type!=='opaque'){
        const blob=await r.blob();
        if(current===preparation)inUse.set(ayah.id,URL.createObjectURL(blob));
      }
    }));
  }catch{}
}

let mediaReady;
const enableMediaCache=()=>mediaReady||(mediaReady=enableMediaCacheOnce().catch(e=>{mediaReady=null;throw e}));
async function enableMediaCacheOnce(){
  if(navigator.serviceWorker.controller?.scriptURL.endsWith('/tilawah-worker.js'))return;
  const existing=await navigator.serviceWorker.getRegistration();
  if(existing?.scope===new URL('./',location.href).href && existing.active && !existing.active.scriptURL.endsWith('/tilawah-worker.js'))throw Error('Penyimpanan dibatasi');
  await navigator.serviceWorker.register('./tilawah-worker.js');
  await new Promise((resolve,reject)=>{
    const finish=()=>{
      if(!navigator.serviceWorker.controller?.scriptURL.endsWith('/tilawah-worker.js'))return;
      clearTimeout(timer);navigator.serviceWorker.removeEventListener('controllerchange',finish);resolve();
    };
    const timer=setTimeout(()=>{navigator.serviceWorker.removeEventListener('controllerchange',finish);reject(Error('Penyimpanan dibatasi'))},8000);
    navigator.serviceWorker.addEventListener('controllerchange',finish);finish();
  });
}
async function verifyMedia(url){
  const preview=new Audio();preview.preload='metadata';
  try{
    await new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error('Rekaman belum tersedia')),10000);
      preview.onloadedmetadata=()=>{clearTimeout(timeout);resolve()};
      preview.onerror=()=>{clearTimeout(timeout);reject(Error('Rekaman gagal dimuat'))};
      preview.src=url;
    });
  }finally{preview.onerror=preview.onloadedmetadata=null;preview.removeAttribute('src');preview.load()}
}

// ---- Status unduhan bersama (kartu surat + menu Unduh Semua) ----
// state.get(rank) = {status:'idle'|'saving'|'saved'|'error', done, count}
export const stageCount=stage=>(stage.rank===1?6237:stages[stage.rank-2].startGlobalAyah)-stage.startGlobalAyah;
const state=new Map(stages.map(s=>[s.rank,{status:'idle',done:0,count:stageCount(s)}]));
const listeners=new Set();
export const offlineState=rank=>state.get(rank);
export const onOfflineChange=fn=>{listeners.add(fn);return()=>listeners.delete(fn)};
const emit=()=>listeners.forEach(fn=>{try{fn()}catch{}});
const patch=(rank,change)=>{Object.assign(state.get(rank),change);emit()};

let refreshed;
export function refreshSaved(){
  return refreshed=(async()=>{
    try{
      const cache=await caches.open(store);
      await Promise.all(stages.map(async s=>{
        const entry=state.get(s.rank);
        if(entry.status==='saving')return;
        if(await cache.match(marker(s.rank)))Object.assign(entry,{status:'saved',done:entry.count});
      }));
    }catch{}
    emit();
  })();
}

// Satu ayat: simpan ke cache (fetch biasa; bila CORS gagal, jalur no-cors lewat service worker).
async function saveAyah(cache,url,outer){
  if(await cache.match(url))return;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
  const abort=()=>controller.abort();
  outer?.addEventListener('abort',abort);
  try{
    let r;
    try{r=await fetch(url,{signal:controller.signal})}
    catch(error){
      if(controller.signal.aborted)throw error;
      await enableMediaCache();
      r=await fetch(url,{mode:'no-cors',signal:controller.signal});
      await cache.put(url,r);
      try{await verifyMedia(url)}catch(error){await cache.delete(url);throw error}
      return;
    }
    if(!r.ok)throw Error();
    const blob=await r.blob(),head=new Uint8Array(await blob.slice(0,3).arrayBuffer());
    if(!(head[0]===255&&(head[1]&224)===224||head[0]===73&&head[1]===68&&head[2]===51))throw Error();
    await cache.put(url,new Response(blob,{headers:{'Content-Type':'audio/mpeg'}}));
  }finally{clearTimeout(timer);outer?.removeEventListener('abort',abort)}
}

// Satu surat lengkap. Penanda ditulis hanya jika SEMUA ayat tersimpan.
// Melempar error jika gagal/dibatalkan; ayat yang sudah tersimpan dilewati saat dicoba lagi.
export async function saveSurah(stage,{signal,parallel=3}={}){
  const entry=state.get(stage.rank);
  if(entry.status==='saved')return;
  if(saving.has(stage.rank))throw Error('Sedang berjalan');
  saving.add(stage.rank);
  patch(stage.rank,{status:'saving',done:0});
  try{
    const cache=await caches.open(store);
    let next=0,failure;
    const worker=async()=>{
      while(!failure&&!signal?.aborted&&next<entry.count){
        const i=next++,url=cdnVerse(stage.startGlobalAyah+i);
        try{await saveAyah(cache,url,signal);patch(stage.rank,{done:entry.done+1})}
        catch(error){failure=error}
      }
    };
    await Promise.all(Array.from({length:Math.min(parallel,entry.count)},worker));
    if(failure||signal?.aborted)throw failure||Error('Dibatalkan');
    await cache.put(marker(stage.rank),new Response('ready'));
    patch(stage.rank,{status:'saved',done:entry.count});
  }catch(error){
    patch(stage.rank,{status:'error',done:0});
    throw error;
  }finally{saving.delete(stage.rank)}
}

// Unduh semua surat yang belum tersimpan, berurutan. Satu surat gagal tidak menghentikan yang lain;
// berhenti sendiri bila 3 surat gagal berturut-turut (biasanya tidak ada koneksi).
let bulk=null;
export const bulkRunning=()=>!!bulk;
export function cancelDownloadAll(){bulk?.controller.abort()}
export async function downloadAll(){
  if(bulk)return bulk.promise;
  const controller=new AbortController(),{signal}=controller;
  let wake;
  try{wake=await navigator.wakeLock?.request('screen')}catch{}
  bulk={controller,promise:null};
  bulk.promise=(async()=>{
    const result={saved:0,failed:0,cancelled:false};
    let streak=0;
    emit();
    try{
      for(const stage of stages){
        if(signal.aborted)break;
        if(state.get(stage.rank).status==='saved')continue;
        if(saving.has(stage.rank))continue;
        try{await saveSurah(stage,{signal});result.saved++;streak=0}
        catch{if(signal.aborted)break;result.failed++;if(++streak>=3)break}
      }
      result.cancelled=signal.aborted;
      return result;
    }finally{
      bulk=null;wake?.release?.().catch(()=>{});emit();
    }
  })();
  return bulk.promise;
}

export function downloadButton(stage,count,notify){
  const b=document.createElement('button');
  b.className='download'; b.textContent='Unduh Offline';
  b.ariaLabel='Unduh Offline · '+stage.name;
  const entry=state.get(stage.rank);
  const paint=()=>{
    if(!b.isConnected&&b.dataset.seen){off();return}
    if(b.isConnected)b.dataset.seen='1';
    if(entry.status==='saved'){b.textContent='✓ Tersimpan';b.disabled=true}
    else if(entry.status==='saving'){b.textContent='Mengunduh '+Math.min(entry.done+1,entry.count)+'/'+entry.count;b.disabled=true}
    else{b.textContent=entry.status==='error'?'Coba unduh lagi':'Unduh Offline';b.disabled=false}
  };
  const off=onOfflineChange(paint);
  paint();
  b.onclick=async()=>{
    try{await saveSurah(stage);notify('Tilawah '+stage.name+' tersimpan di perangkat.')}
    catch{notify('Unduhan belum selesai. Periksa koneksi, izin penyimpanan, dan ruang perangkat.')}
  };
  return b;
}

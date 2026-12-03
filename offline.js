// Only explicit downloads enter device storage. A marker commits a complete surat.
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

async function enableMediaCache(){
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

export function downloadButton(stage,count,notify){
  const b=document.createElement('button');
  b.className='download'; b.textContent='Unduh Offline';
  b.ariaLabel='Unduh Offline · '+stage.name;
  async function saved(){
    try{return !!await (await caches.open(store)).match(marker(stage.rank))}catch{return false}
  }
  function done(){b.textContent='✓ Tersimpan';b.disabled=true}
  saved().then(yes=>{if(yes)done()});
  b.onclick=async()=>{
    if(saving.has(stage.rank))return;
    saving.add(stage.rank);b.disabled=true;
    try{
      const cache=await caches.open(store);
      for(let i=0;i<count;i++){
        b.textContent='Mengunduh '+(i+1)+'/'+count;
        const url=cdnVerse(stage.startGlobalAyah+i);
        if(await cache.match(url))continue;
        const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),15000);
        try{
          let r;
          try{r=await fetch(url,{signal:controller.signal})}
          catch(error){
            if(controller.signal.aborted)throw error;
            await enableMediaCache();
            r=await fetch(url,{mode:'no-cors',signal:controller.signal});
            await cache.put(url,r);
            try{await verifyMedia(url)}catch(error){await cache.delete(url);throw error}
            continue;
          }
          if(!r.ok)throw Error();
          const blob=await r.blob(),head=new Uint8Array(await blob.slice(0,3).arrayBuffer());
          if(!(head[0]===255&&(head[1]&224)===224||head[0]===73&&head[1]===68&&head[2]===51))throw Error();
          await cache.put(url,new Response(blob,{headers:{'Content-Type':'audio/mpeg'}}));
        }finally{clearTimeout(timer)}
      }
      await cache.put(marker(stage.rank),new Response('ready'));done();notify('Tilawah '+stage.name+' tersimpan di perangkat.');
    }catch{b.disabled=false;b.textContent='Coba unduh lagi';notify('Unduhan belum selesai. Periksa koneksi, izin penyimpanan, dan ruang perangkat.')}
    finally{saving.delete(stage.rank)}
  };
  return b;
}

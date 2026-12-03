import {makna} from './makna.js';
const names = ['An-Nas','Al-Falaq','Al-Ikhlas','Al-Lahab','An-Nasr','Al-Kafirun','Al-Kautsar','Al-Ma’un','Quraisy','Al-Fil','Al-Humazah','Al-Asr','At-Takasur','Al-Qari’ah','Al-‘Adiyat','Az-Zalzalah','Al-Bayyinah','Al-Qadr','Al-‘Alaq','At-Tin','Asy-Syarh','Ad-Duha','Al-Lail','Asy-Syams','Al-Balad','Al-Fajr','Al-Gasyiyah','Al-A’la','At-Tariq','Al-Buruj','Al-Insyiqaq','Al-Mutaffifin','Al-Infitar','At-Takwir','‘Abasa','An-Nazi’at','An-Naba'];
const starts = [6231, 6226, 6222, 6217, 6214, 6208, 6205, 6198, 6194, 6189, 6180, 6177, 6169, 6158, 6147, 6139, 6131, 6126, 6107, 6099, 6091, 6080, 6059, 6044, 6024, 5994, 5968, 5949, 5932, 5910, 5885, 5849, 5830, 5801, 5759, 5713, 5673];
export const stages = names.map((name,i)=>({name,number:114-i,rank:i+1,startGlobalAyah:starts[i]}));
const key='benteng-juz-amma-v1';
function readProgress(){
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    return {unlockedLevel:Math.max(1,Math.min(37,Math.trunc(Number(saved?.unlockedLevel)||1))),stars:Object.fromEntries(Object.entries(saved?.stars||{}).filter(([id,n])=>Number(id)>=1&&Number(id)<=37&&Number.isInteger(n)&&n>=1&&n<=3))};
  } catch {return {unlockedLevel:1,stars:{}}}
}
export const progress=readProgress();
export function award(rank,hp){
  const stars=hp===5?3:hp>=3?2:1;
  const saved=readProgress();
  for(const [id,n] of Object.entries(saved.stars))progress.stars[id]=Math.max(n,progress.stars[id]||0);
  progress.stars[rank]=Math.max(progress.stars[rank]||0,stars);
  progress.unlockedLevel=Math.min(37,Math.max(progress.unlockedLevel,saved.unlockedLevel,rank+1));
  try{localStorage.setItem(key,JSON.stringify(progress))}catch{}
  return stars;
}
function words(text){return text.trim().split(/\s+/u).filter(w=>/\p{Letter}/u.test(w))}
function plain(word){return word.normalize('NFD').replace(/\p{Mark}|ـ/gu,'').replace(/ٱ/g,'ا')}
export function makeStage(item,data){
  if(data?.number!==item.number||!Array.isArray(data.ayahs)||data.numberOfAyahs!==data.ayahs.length||!data.ayahs.length)throw Error('Surat belum lengkap');
  const verses=data.ayahs.map((a,i)=>{
    if(typeof a.text!=='string'||!words(a.text).length||!Number.isInteger(a.number))throw Error('Ayat belum lengkap');
    return {id:a.number,text:a.text,translation:makna[item.number].translations[i],words:words(a.text)};
  });
  verses.forEach((v,i)=>{
    const list=v.words,missing=list.length>=8?1+Math.floor(Math.random()*(list.length-2)):list.length-1;
    v.answer=list[missing];v.prompt=list.map((w,k)=>k===missing?'___':w).join(' ');
    const candidates=verses.filter((_,k)=>k!==i).flatMap(other=>other.words).filter(w=>plain(w)!==plain(v.answer));
    if(!candidates.length)throw Error('Pilihan kuis belum lengkap');
    v.wrong=candidates[Math.floor(Math.random()*candidates.length)];
  });
  return {...item,summary:makna[item.number].summary,verses};
}
export async function loadStage(item){
  const sources=[['https://api.alquran.cloud/v1/surah/'+item.number+'/ar.alafasy',true],['./assets/surah/'+item.number+'.json',false]];
  for(const [url,live] of sources){
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),live?4500:8000);
    try{
      const r=await fetch(url,{signal:controller.signal});
      if(!r.ok)throw Error('Gagal memuat');
      const data=await r.json();
      return makeStage(item,live?data.data:data);
    }catch(err){if(!live)throw err}finally{clearTimeout(timer)}
  }
}

// Tampilan surat penuh + murrotal satu surat (dari ayat pertama sampai terakhir).
import {cdnVerse,storedVerse} from './offline.js';
import {stopVerse,duckMusic} from './audio.js';
const $=s=>document.querySelector(s);
const dlg=$('#readerDialog'),list=$('#readerList'),title=$('#readerTitle'),meta=$('#readerMeta'),
  bismillah=$('#readerBismillah'),playBtn=$('#readerPlay'),status=$('#readerStatus'),
  bar=$('#readerProgress i'),next=$('#readerContinue'),body=$('#readerBody');
const audio=new Audio();audio.preload='auto';
const preloader=new Audio();preloader.preload='auto';
let stage=null,index=0,playing=false,resumable=false,retried=false,onClose=null;
const plain=w=>w.normalize('NFD').replace(/\p{Mark}|ـ/gu,'').replace(/ٱ/g,'ا');
const BISMILLAH=['بسم','الله','الرحمن','الرحيم'];
function splitBismillah(text){
  const w=text.trim().split(/\s+/u);
  if(w.length>4&&BISMILLAH.every((b,i)=>plain(w[i])===b))return {bism:w.slice(0,4).join(' '),rest:w.slice(4).join(' ')};
  return {bism:'',rest:text};
}
const urlFor=(i,rate=128)=>{const id=stage.verses[i].id;return (rate===128&&storedVerse(id))||cdnVerse(id,rate)};
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

function setPlaying(v){
  playing=v;
  playBtn.dataset.playing=String(v);
  playBtn.querySelector('span:last-child').textContent=v?'Jeda':resumable?'Lanjutkan Murrotal':'Putar Seluruh Surat';
  playBtn.querySelector('span:first-child').textContent=v?'⏸':'▶';
}
function mark(i){
  [...list.children].forEach((li,k)=>li.classList.toggle('now',k===i));
  list.children[i]?.scrollIntoView({block:'center',behavior:reduced()?'auto':'smooth'});
  status.textContent='Ayat '+(i+1)+' dari '+stage.verses.length;
}
function progress(){
  const n=stage.verses.length,d=audio.duration;
  const part=playing||resumable?(isFinite(d)&&d>0?audio.currentTime/d:0):0;
  bar.style.width=Math.min(100,100*(index+part)/n)+'%';
}
function warm(i){
  if(i>=stage.verses.length)return;
  preloader.src=urlFor(i);preloader.load();
}
function playAyah(i,rate=128){
  index=i;retried=rate!==128;
  stopVerse();duckMusic(true);
  audio.src=urlFor(i,rate);
  resumable=true;setPlaying(true);mark(i);progress();
  audio.play().catch(err=>fail(err));
  warm(i+1);
}
function fail(err){
  if(!playing)return;
  if(!retried&&err?.name!=='NotAllowedError'&&navigator.onLine){playAyah(index,64);return}
  audio.pause();resumable=true;setPlaying(false);
  status.textContent=err?.name==='NotAllowedError'?'Ketuk Putar untuk memulai murrotal.':'Audio belum tersedia. Periksa internet atau unduh surat dari menu.';
}
audio.onerror=()=>fail(new Error('media'));
audio.ontimeupdate=progress;
audio.onended=()=>{
  if(!playing)return;
  if(index+1<stage.verses.length){playAyah(index+1);return}
  resumable=false;index=0;setPlaying(false);duckMusic(false);
  bar.style.width='100%';status.textContent='Murrotal selesai. Barakallahu fiikum!';
  [...list.children].forEach(li=>li.classList.remove('now'));
};
playBtn.onclick=()=>{
  if(playing){audio.pause();setPlaying(false);resumable=true;duckMusic(false);return}
  if(resumable&&audio.src&&!audio.error){stopVerse();duckMusic(true);setPlaying(true);audio.play().catch(fail);return}
  playAyah(0);
};
function stopAll(){
  playing=false;resumable=false;
  audio.onended=null;audio.pause();audio.removeAttribute('src');audio.load();
  audio.onended=endedHandler;
  preloader.removeAttribute('src');preloader.load();
  duckMusic(false);
}
const endedHandler=audio.onended;
function closeReader(){
  stopAll();
  if(dlg.open)dlg.close();
  const cb=onClose;onClose=null;cb?.();
}
next.onclick=closeReader;
dlg.oncancel=e=>{e.preventDefault();closeReader()};

export function openReader(st,opts={}){
  stage=st;index=0;playing=false;resumable=false;onClose=opts.onClose||null;
  title.textContent='Surat '+st.name;
  meta.textContent='Surat ke-'+st.number+' · '+st.verses.length+' ayat';
  next.textContent=opts.final?'Lanjut ke Ending ✨':opts.again?'Selesai':'Lanjut ›';
  list.replaceChildren();bismillah.hidden=true;
  st.verses.forEach((v,i)=>{
    let text=v.text;
    if(i===0&&st.number!==1){const s=splitBismillah(text);if(s.bism){bismillah.textContent=s.bism;bismillah.hidden=false;text=s.rest}}
    const li=document.createElement('li'),no=document.createElement('span'),p=document.createElement('p');
    no.className='ayahNo';no.textContent=String(i+1);
    p.className='ayahText';p.lang='ar';p.dir='rtl';p.textContent=text;
    li.append(no,p);li.tabIndex=0;li.title='Putar dari ayat ini';
    li.onclick=()=>playAyah(i);
    li.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();playAyah(i)}};
    list.append(li);
  });
  bar.style.width='0%';status.textContent='Ketuk ayat untuk memutar dari ayat tersebut.';
  setPlaying(false);
  if(!dlg.open)dlg.showModal();
  body.scrollTop=0;next.focus({preventScroll:true});
}

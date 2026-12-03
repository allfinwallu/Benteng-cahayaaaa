import {recite,stopVerse,prime,mute,isMuted} from './audio.js';

export function showRecap(stage,host){
 const section=document.createElement('section');
 section.className='surahRecap';
 section.innerHTML='<h3></h3><button type="button" class="listenAll">Dengarkan seluruh surat</button><small role="status"></small><ol></ol>';
 host.append(section);
 section.querySelector('h3').textContent='Murajaah Surah '+stage.name;
 const summary=document.createElement('p');summary.textContent=stage.summary;section.querySelector('h3').after(summary);
 const list=section.querySelector('ol'),button=section.querySelector('button'),status=section.querySelector('small');
 const rows=stage.verses.map((verse,index)=>{
  const row=document.createElement('li'),text=document.createElement('span');
  text.dir='rtl';text.lang='ar';text.textContent=verse.text;
  const meaning=document.createElement('p');meaning.textContent=verse.translation;row.append(String(index+1),text,meaning);list.append(row);return row;
 });
 let index=0,active=false;
 function play(){
  if(!section.isConnected||!host.closest('dialog')?.open)return;
  active=true;button.textContent='Hentikan murotal';
  rows.forEach((row,i)=>row.classList.toggle('sounding',i===index));
  list.scrollTop=rows[index].offsetTop-list.firstElementChild.offsetTop;
  status.textContent='Ayat '+(index+1)+' dari '+rows.length;
  recite(stage.verses[index].id,false,()=>{
   if(++index<rows.length){play();return}
   index=0;reset('Murotal selesai.');
  },()=>reset('Audio belum tersedia. Ketuk untuk mencoba lagi dari ayat '+(index+1)+'.'));
 }
 function reset(message){
  active=false;button.textContent=index?'Lanjutkan murotal':'Dengarkan seluruh surat';
  rows.forEach(row=>row.classList.remove('sounding'));status.textContent=message;
 }
 button.onclick=()=>{
  if(active){stopVerse();reset('Murotal dihentikan.');return}
  prime();if(isMuted())mute();play();
 };
 return ()=>{if(!isMuted())play()};
}

import {bossFor} from './bosses.js';
import {downloadButton,prepareOffline} from './offline.js';
import {bindDownloadAll} from './downloads.js';
import {bindScoreCopy} from './share.js';
import {orientationPicker} from './orientation.js';
import {openReader} from './reader.js';
import {showCredits} from './credits.js';
import {stages,progress,award,loadStage} from './stages.js';
import {pads,road,scenery,tower,cloud,drawBoss,stageArt,portraitGarden,gardenFor,gardenName} from './world.js';
import {playLevelCue,unlockVoice,unlock,sync,toggleAudio,replayVerse,sound,silence,prime,recite,stopVerse,holdMusic} from './audio.js';
const $=s=>document.querySelector(s), map=$('#map'),c=map.getContext('2d'),bg=document.createElement('canvas');
let stage = {...stages[0],verses:[]};
const verse = () => stage.verses[level];
const ending = () => verse().answer;
const names=['Al-Hadi','As-Salam','Al-Qawiyy','Perisai Wahyu'],desc=['Berkas cepat','Perlambat area','Pilar percik','Gelombang cahaya'],cost=[40,55,70],enemyNames=['Ghaflah','Ghadab','Kibr','Hasad'];
const base=await fetch('./game-params.json').then(r=>r.json());const param=k=>window.MABLE_PARAMS?.[k]??base[k].value;
let mode='title',prior,level=0,nur=120,hp=5,charge=0,selected=0,builds=[],enemies=[],effects=[],spawned=0,spawnTime=0,quizPad,remaining,time=0,pulse=0,previous=performance.now(),choiceTime=0;
const cards=names.map((name,i)=>{const b=document.createElement('button');b.className='card'+(i===3?' ult':'');b.innerHTML='<canvas width="100" height="114"></canvas><span><em>'+name+'</em><label>'+desc[i]+'</label></span><b class="price"></b>';const ic=b.firstChild.getContext('2d');if(i<3)tower(ic,50,99,i,1.46);else{ic.fillStyle='#f3cb72';ic.beginPath();ic.moveTo(50,9);ic.lineTo(87,24);ic.quadraticCurveTo(86,82,50,103);ic.quadraticCurveTo(14,82,13,24);ic.closePath();ic.fill();ic.fillStyle='#377364';ic.font='bold 52px Georgia';ic.textAlign='center';ic.fillText('✧',50,72)}b.onclick=()=>select(i);$('#deck').append(b);return b});
const spots=pads.map(([x,y],i)=>{const b=document.createElement('button');b.className='pad';b.style.left=x/10+'%';b.style.top=y/4+'%';b.onclick=()=>pad(i);$('#pads').append(b);return b});
let lesson='',lessonPad=0,lessonSeen=false;
try{lessonSeen=localStorage.getItem('benteng-tutor-annas')==='selesai'}catch{}
const mentor=$('#tutorFace').getContext('2d');
tower(mentor,42,83,0,1.18);
mentor.fillStyle='#624321';
for(const x of [37,48]){mentor.beginPath();mentor.arc(x,52,2,0,7);mentor.fill()}
mentor.beginPath();mentor.arc(42,55,3,0,Math.PI);mentor.strokeStyle='#624321';mentor.stroke();
function setLesson(step){
  lesson=step;
  $('#tutor').hidden=!step;
  $('#lesson').textContent=step==='build'?'Ketuk petak bertanda panah untuk membangun menara pertamamu.':'Ketuk menara bertanda panah. Jawab kuis untuk menaikkan tingkatnya.';
  spots.forEach((spot,i)=>{
    if(step && i===lessonPad)spot.dataset.guide=step==='build'?'Bangun menara':'Naikkan tingkat';
    else delete spot.dataset.guide;
  });
}
function endLesson(){
  lessonSeen=true;
  try{localStorage.setItem('benteng-tutor-annas','selesai')}catch{}
  setLesson('');
}
$('#skipLesson').onclick=()=>{endLesson();hint('Pilih menara, lalu ketuk petak +.');};
function hint(s){$('#hint').textContent=s}
function hud(){$('#money').textContent='✦ '+nur+' Nur';$('#hp').textContent='♥'.repeat(hp)+'♡'.repeat(5-hp);$('#hp').ariaLabel=hp+' nyawa benteng';$('#wave').textContent='Gelombang '+(level+1)+'/'+stage.verses.length;$('.verse strong').textContent=stage.name;$('#arab').textContent=verse()?.text||'';cards.forEach((b,i)=>{b.classList.toggle('active',i===selected);b.lastChild.textContent=i===3?charge+'%':'✦ '+cost[i]});spots.forEach((b,i)=>b.ariaLabel=builds[i]?names[builds[i].t]+' tingkat '+builds[i].rank:'Bangun di petak '+(i+1));map.dataset.towers=builds.filter(Boolean).length;document.body.dataset.mode=mode}
function select(i){if(!['title','play'].includes(mode))return;if(i===3){if(mode!=='play'||charge<100){hint('Jawab kuis dengan benar untuk mengisi perisai.');return}charge=0;enemies.forEach(e=>e.hp=0);pulse=1;sound('chime');hint('Perisai Wahyu menyapu taman!')}else{selected=i;hint('Ketuk petak + untuk membangun '+names[i]+'.')}hud()}
function begin(chosen = stage){stage=chosen;resize();$('main').inert=false;unlock();silence(false);mode='play';level=0;playLevelCue(false,stage.startGlobalAyah);nur=120;hp=5;charge=0;selected=0;builds=[];enemies=[];effects=[];pulse=0;spawned=0;spawnTime=1;$('#title').hidden=true;close();lessonPad=0;setLesson(stage.number===114&&!lessonSeen?'build':'');hint('Ketuk petak + untuk membangun Al-Hadi.');hud()}
function close(){if($('#modal').open)$('#modal').close()}
function popup(html){$('#dialogBody').innerHTML=html;if(!$('#modal').open)$('#modal').showModal()}
function button(id,label){return '<button id="'+id+'">'+label+'</button>'}
function pad(i){if(mode!=='play')return;if(lesson==='upgrade'&&i!==lessonPad){spots[lessonPad].focus();return}const t=builds[i];if(!t){if(nur<cost[selected]){hint('Nur belum cukup. Kalahkan awan untuk memperoleh Nur.');return}nur-=cost[selected];builds[i]={t:selected,rank:1,cd:0,boost:0};if(lesson==='build'){lessonPad=i;setLesson('upgrade')}sound('chime');hint(names[selected]+' siap. Ketuk menara untuk kuis atau peningkatan.');hud();return}
mode='quiz';quizPad=i;remaining=4;choiceTime=performance.now();const fee=t.rank*35;
popup('<small>'+names[t.t]+' · Tingkat '+t.rank+'</small><h2>Kuis Cahaya</h2><p>Lengkapi ayat '+(level+1)+' '+(lesson?'untuk menaikkan menara ke tingkat 2.':'sebelum waktu habis.')+'</p>'+(lesson?'':'<progress max="4" value="4"></progress>')+'<p dir="rtl" lang="ar"></p><div id="answers"></div>'+ (!lesson && t.rank<3?button('upgrade','Tingkatkan · ✦ '+fee):'')+button('back','Kembali'));
$('#dialogBody p[dir]').textContent=verse().prompt;
for(const word of (Math.random()<.5?[ending(),verse().wrong]:[verse().wrong,ending()])){let b=document.createElement('button');b.lang='ar';b.style.fontSize='25px';b.textContent=word;b.onclick=()=>finish(word===ending()?'correct':'wrong');$('#answers').append(b)}
if($('#upgrade')){$('#upgrade').disabled=nur<fee;$('#upgrade').onclick=()=>{nur-=fee;t.rank++;sound('chime');finish('upgrade')}}$('#back').onclick=()=>finish('cancel');hud()}
function finish(result){let t=builds[quizPad];if(result==='correct'){const previousRank=t.rank;t.rank=Math.min(3,t.rank+1);if(lesson)endLesson();t.boost=10;charge=Math.min(100,charge+25);recite(stage.startGlobalAyah + level);hint('Benar! '+(previousRank<t.rank?'Menara naik ke tingkat '+t.rank+'. ':'Menara tingkat maksimal. ')+'Laju tembak ganda 10 detik.')}else if(result==='upgrade')hint('Menara naik ke tingkat '+t.rank+'.');else if(result!=='cancel')hint((result==='wrong'?'Belum tepat. ':'Waktu habis. ')+'Kata yang tepat: '+ending());close();mode='play';hud()}
function pause(){if(mode==='pause'){close();mode=prior;silence(false);if(mode==='quiz'){mode='play';pad(quizPad)}hud();return}if(mode!=='play'&&mode!=='quiz')return;prior=mode;mode='pause';silence(true);popup('<h2>Permainan dijeda</h2>'+button('resume','Lanjutkan')+button('toMenu','Menu Surat'));$('#toMenu').onclick=showMenu;$('#dialogBody h2').after(orientationPicker());$('#resume').onclick=pause;hud()}
function end(win){
  stopVerse();mode=win?'win':'loss';
  const earned=win?award(stage.rank,hp):0;
  if(win)playLevelCue(true);
  if(!win){result(false,0);return}
  close();hud();
  const last=stage.rank===stages.length;
  openReader(stage,{final:last,onClose:()=>last?showCredits(()=>result(true,earned)):result(true,earned)});
}
function result(win,earned){
  const last=stage.rank===stages.length;
  popup('<h2>'+(win?'Benteng bercahaya!':'Gerbang telah ditembus')+'</h2><p>'+(win?'★'.repeat(earned)+' · '+earned+' Bintang · Surah '+stage.name+'. Sisa hati: '+hp+'.':'Coba tempatkan Al-Hadi dekat tikungan pertama.')+'</p>'+(win?button('readAgain','📖 Baca & Dengar Surat')+(last?button('seeEnding','✨ Lihat Ending'):'')+button('copyScore','Salin Skor')+'<small id="copyStatus" role="status"></small>':'')+button('again','Main lagi')+button('toMenu','Menu Surat'));
  $('#toMenu').onclick=showMenu;$('#again').onclick=()=>begin();
  if(win){
    $('#readAgain').onclick=()=>{close();openReader(stage,{again:true,onClose:()=>result(true,earned)})};
    if(last)$('#seeEnding').onclick=()=>{close();showCredits(()=>result(true,earned))};
    bindScoreCopy($('#dialogBody'),stage.rank,stage.name,earned);
  }
  hud();
}
function introduceBoss(b){
  mode='boss';hud();
  popup('<small>Gelombang akhir · '+stage.name+'</small><h2>'+b.name+'</h2><canvas id="bossPortrait" width="220" height="140" aria-hidden="true"></canvas><table class="bossFacts"><tbody><tr><th>Dalam permainan</th><td>'+b.look+'</td></tr><tr><th>Keterangan</th><td>'+b.note+(b.source?' <em class="sourceRef">('+b.source+')</em>':'')+'</td></tr><tr><th>Siasat</th><td>'+b.tip+'</td></tr></tbody></table><p class="bossCaption">Wujud dan kekuatan bos adalah ilustrasi permainan.</p>'+button('faceBoss','Hadapi bos'));
  drawBoss($('#bossPortrait').getContext('2d'),b,110,127,2.2,0);
  function resume(){close();mode='play';hud()}
  $('#faceBoss').onclick=resume;
}
function tick(dt){if(mode==='quiz'){if(lesson)return;remaining-=dt;$('#modal progress').value=remaining;if(remaining<=0)finish('timeout');return}if(mode!=='play'||lesson)return;
time+=dt;pulse=Math.max(0,pulse-dt);
const waves=stage.verses.length, difficulty=(stage.rank-1)/36, fraction=level/Math.max(1,waves-1);
const long=waves>=20, pace=long?Math.max(1,waves/19):1;
const combatDt=dt*pace;
const count=long?4+Math.floor(fraction*3):6+Math.floor(fraction*9);
spawnTime-=combatDt;
if(spawned<count&&spawnTime<=0){
  const types=Math.min(4,1+Math.floor(stage.rank/7)+level);
  const type=(spawned+level)%types;
  const boss=level===waves-1 && spawned===count-1;
  const max=(30+fraction*48+type*8)*(1+difficulty*.85)*(boss?3.2:1);
  const horned=spawned%3===0;
  const profile=boss?bossFor(stage.rank):null;
  enemies.push({profile,boss,horned,id:spawned++,x:-15,hp:max,max,type,slow:0});
  spawnTime=param('interval')/(1+difficulty*.65);
  hint((boss?profile.name:horned?'Penggoda bertanduk':enemyNames[type])+' memasuki taman.');
  if(boss){introduceBoss(profile);return}
}
builds.forEach((b,i)=>{b.boost=Math.max(0,b.boost-dt);b.cd-=combatDt;if(b.cd>0)return;let [x,y]=pads[i];const target=enemies.find(e=>e.hp>0&&Math.hypot(e.x-x,road(e.x)-y)<param('range'));if(!target)return;const radius=[0,66,78][b.t];enemies.forEach(e=>{if(e===target||Math.hypot(e.x-target.x,road(e.x)-road(target.x))<=radius){e.hp-=param('damage')*[1,.6,2.4][b.t]*(1+.65*(b.rank-1));if(b.t===1)e.slow=2}});b.cd=[.5,.95,1.45][b.t]/(b.boost>0?2:1);effects.push({x,y:y-40,tx:target.x,ty:road(target.x)-10,life:.24,t:b.t});sound('zap')});
enemies=enemies.filter(e=>{if(e.hp<=0){nur+=param('reward');hud();return false}e.x+=combatDt*param('speed')*(stage.number===113 && e.type===1?1.35:1)*(1+fraction*.2)*(e.slow>0?.45:1)/(1+.09*e.type);e.slow-=combatDt;if(e.x>=948){hp=Math.max(0,hp-1);hud();return false}return true});effects=effects.filter(f=>(f.life-=dt)>0);if(hp===0)end(false);else if(spawned===count&&!enemies.length){if(level===stage.verses.length-1)end(true);else{level++;recite(stage.startGlobalAyah + level);spawned=0;spawnTime=long?2:3;nur+=25;hint('Gelombang baru · +25 Nur');hud()}}}
let portrait=false,viewWidth=1000,viewHeight=400;
function project(x,y){return portrait?[y,viewHeight-x*(viewHeight-78)/948]:[x,y]}
function resize(){
 const d=Math.min(devicePixelRatio,2);
 map.width=Math.max(1,Math.round(map.clientWidth*d));map.height=Math.max(1,Math.round(map.clientHeight*d));
 portrait=document.documentElement.dataset.layout==='portrait';
 viewWidth=portrait?400:1000;viewHeight=portrait?400*map.height/map.width:400;
 bg.width=map.width;bg.height=map.height;
 const g=bg.getContext('2d');g.scale(bg.width/viewWidth,bg.height/viewHeight);
 const chapter=gardenFor(stage.rank);
 map.dataset.garden=gardenName(stage.rank);
 if(portrait)portraitGarden(g,viewHeight,project,chapter);else scenery(g,chapter);
 spots.forEach((spot,i)=>{const [x,y]=project(...pads[i]);spot.style.left=(100*x/viewWidth)+'%';spot.style.top=(100*y/viewHeight)+'%'});
}
function frame(now){let dt=Math.min((now-previous)/1000,.08);previous=now;tick(dt);c.setTransform(1,0,0,1,0,0);c.drawImage(bg,0,0);c.scale(map.width/viewWidth,map.height/viewHeight);builds.forEach((b,i)=>{const [x,y]=project(...pads[i]);if(b.boost){c.fillStyle='#ffda5066';c.beginPath();c.ellipse(x,y-22,27,39,0,0,7);c.fill()}tower(c,x,y-3,b.t,(.93+(b.rank-1)*.17)*(portrait?.65:1),b.rank);if(b.rank>1){c.fillStyle='#fff2a9';c.font='bold 11px sans-serif';c.fillText('★'.repeat(b.rank),x-10,y+6)}});enemies.forEach(e=>cloud(c,e,time,project(e.x,road(e.x)),portrait?.78:1));effects.forEach(f=>{c.save();c.globalAlpha=f.life/.24;c.strokeStyle=f.t===1?'#a4faff':'#ffe672';c.lineWidth=f.t===2?7:3;c.beginPath();const [sx,sy]=project(f.x,f.y+40),[tx,ty]=project(f.tx,f.ty+10);c.moveTo(sx,sy-(portrait?26:40));c.lineTo(tx,ty-10);c.stroke();if(f.t){c.beginPath();c.ellipse(tx,ty-10,40*(1-f.life/.26),13,0,0,7);c.stroke()}c.restore()});if(pulse){c.strokeStyle='#fff1a1';c.lineWidth=17*pulse;c.beginPath();c.arc(...project(950,225),(1-pulse)*1100,0,7);c.stroke()}window.mableTuningFrame?.();requestAnimationFrame(frame)}
document.addEventListener('click',prime,{once:true,capture:true});
$('#replay').onclick=()=>replayVerse(stage.startGlobalAyah + level);
$('#mute').onclick=()=>toggleAudio(stage.startGlobalAyah + level);$('#pause').onclick=pause;$('#modal').oncancel=e=>{e.preventDefault();if(mode==='boss')$('#faceBoss').click();else if(mode==='pause')pause();else if(mode==='quiz')finish('cancel')};window.addEventListener('keydown',e=>{if(e.repeat||e.composedPath().some(n=>n.dataset?.mableDebug!==undefined))return;if(e.key==='Escape'&&!$('#modal').open)pause();if(mode==='play'&&'1234'.includes(e.key)&&e.key.length===1)select(Number(e.key)-1)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});
if(window.MableDevlog?.available){$('#devlog').hidden=false;$('#devlog').textContent='Kabar terbaru'+(window.MableDevlog.unseen?' •':'');$('#devlog').onclick=()=>window.MableDevlog.open()}
function showMenu(){
  close();setLesson('');silence(true);mode='title';$('#title').hidden=false;$('main').inert=true;
  hud();renderMap();$('#stageGrid button:not(:disabled)').focus();
}
const grid=$('#stageGrid'),loadNote=$('#loadNote');
let pending=false;
async function choose(item){
  if(pending)return;
  if(item.rank>progress.unlockedLevel){
    const previous=stages[item.rank-2];
    loadNote.textContent=item.name+' terkunci. Tamatkan Level '+previous.rank+' · '+previous.name+' untuk membukanya.';
    return;
  }
  pending=true;loadNote.textContent='Memuat Ayat... '+item.name;
  grid.inert=true;
  try{
    try{unlockVoice(item.startGlobalAyah);unlock()}catch{}
    const chosen=await loadStage(item);
    void prepareOffline(chosen);
    // Cutscene hanya tampil sekali di awal (setelah layar muat); level langsung dimulai.
    begin(chosen);
    loadNote.textContent='';
  }
  catch{loadNote.textContent='Ayat gagal dimuat. Ketuk surat untuk mencoba lagi.'}
  finally{pending=false;grid.inert=false}
}
let mapPage=0;
function paginate(){
  const portrait=document.documentElement.dataset.layout==='portrait';
  const height=parseFloat(document.documentElement.style.getPropertyValue('--screen-h'));
  const size=portrait?(height<580?2:4):(height<500?3:height<680?6:9);
  mapPage=Math.max(0,Math.min(mapPage,Math.ceil(stages.length/size)-1));
  Array.from(grid.children).forEach((tile,i)=>tile.hidden=Math.floor(i/size)!==mapPage);
  $('#mapPages').hidden=false;
  $('#pageRange').textContent='Level '+(mapPage*size+1)+'–'+Math.min(stages.length,(mapPage+1)*size)+' dari 37';
  $('#prevPage').disabled=mapPage===0;$('#nextPage').disabled=(mapPage+1)*size>=stages.length;
  if(portrait)grid.scrollTop=0;
}
$('#prevPage').onclick=()=>{mapPage--;paginate()};
$('#nextPage').onclick=()=>{mapPage++;paginate()};
new MutationObserver(paginate).observe(document.documentElement,{attributes:true,attributeFilter:['data-layout','style']});
function renderMap(){
  grid.replaceChildren();
  $('#mapCount').textContent=progress.unlockedLevel+' / 37 terbuka';
  for(const item of stages){
    const card=document.createElement('button'),locked=item.rank>progress.unlockedLevel,n=progress.stars[item.rank]||0;
    card.className='levelCard';card.dataset.locked=String(locked);card.dataset.stage=item.rank;
    card.innerHTML='<span class="levelNumber">'+String(item.rank).padStart(2,'0')+'</span><span class="levelText"><small>Surat '+item.number+'</small><strong>'+item.name+'</strong><span class="levelStars">'+(n?'★'.repeat(n)+'☆'.repeat(3-n):locked?'Terkunci':'Mulai　›')+'</span></span>';
    const tile=document.createElement('div');tile.className='mapTile';
    const end=item.rank===1?6237:stages[item.rank-2].startGlobalAyah;
    tile.append(card,downloadButton(item,end-item.startGlobalAyah,msg=>loadNote.textContent=msg));
    grid.append(tile);card.onclick=()=>choose(item);
  }
  paginate();
}
$('#infoBtn').onclick=()=>$('#infoDialog').showModal();
bindDownloadAll(msg=>loadNote.textContent=msg);
stageArt($('#mapArt').getContext('2d'),0);renderMap();
$('main').inert=true;
$('#stageGrid').after(orientationPicker());
resize();new ResizeObserver(resize).observe(map);sync();hud();requestAnimationFrame(frame);

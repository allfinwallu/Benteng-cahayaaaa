import {cdnVerse,storedVerse} from './offline.js';
import {assetUrl} from './mable-assets.js';
const media = {
  "seruan_fajar": "assets/media/6a8338eb21090aeeb8ccc3b3dd71a7ac1d2413b074add7143ba6e28cfab441f1/seruan_fajar.m2a",
  "panji_menang": "assets/media/ba3e4625c5083fabfa1048593dfa02cb059f3e8cc9eee85aced70e192c87460b/panji_menang.m2a",
  "narasi_awal": "assets/user/narasi_awal.mp3",
  "narasi_menang": "assets/user/narasi_menang.mp3",
  "victory": "assets/media/8517d504d489e9918cac3ac7887f88b6c96e44750d11fc061b71458530437704/victory.m2a",
  "courtyard": "assets/media/a1cfd2baadbb564f533abda67cb7a45211f59039128d0e80479d1e878c86814f/courtyard.m2a",
  "chime": "assets/media/bf1de6982a6f1096c813ffe9f2e98f26b3de48a6661ee5a40dfab1152bb41e1b/chime.m2a",
  "zap": "assets/media/e50f833a3ec9f9ebdb18d8dd9c9ebeed4b88c28aaf9a49599e2ef807e5ea33e2/zap.m2a"
};
const music=new Audio(assetUrl(media.courtyard));music.loop=true;music.volume=.21;
let context,buffers={},muted=false,started=false,paused=false,held=false,lastZap=0;
try{muted=localStorage.getItem('benteng-mute')==='1'}catch{}
export function sync(){music.muted=muted;if(started&&!paused&&!muted&&!held)music.play().catch(()=>{});else music.pause();const btn=document.querySelector('#mute');btn.textContent=muted?'🔇':'♫';btn.setAttribute('aria-pressed',String(muted));btn.title=btn.ariaLabel=muted?'Aktifkan suara':'Bisukan suara'}
let chimeReady;
const loaded={};
export function prime(){if(!context){try{context=new (window.AudioContext || window.webkitAudioContext)();for(const id of ['zap','chime','seruan_fajar','panji_menang','narasi_awal','narasi_menang']){const ready=fetch(assetUrl(media[id]),{signal:AbortSignal.timeout(9000)}).then(r=>r.arrayBuffer()).then(b=>context.decodeAudioData(b)).then(b=>buffers[id]=b).catch(()=>{});loaded[id]=ready;if(id==='chime')chimeReady=ready}}catch{}}context?.resume().catch(()=>{})}
export const isMuted=()=>muted;
// Tahan musik latar selama cutscene diputar (agar tidak tumpang tindih dengan suara video).
export function holdMusic(on){held=!!on;sync()}
export function unlock(){started=true;prime();sync()}
export function mute(){muted=!muted;if(muted)stopVerse();try{localStorage.setItem('benteng-mute',muted?'1':'0')}catch{}sync()}
export function silence(v){
  paused=v;
  if(v){resumeAyah=openingAyah;stopVerse()}
  sync();
  if(!v && resumeAyah!==null){const ayah=resumeAyah;resumeAyah=null;recite(ayah)}
}
export function sound(id){if(!context||!buffers[id]||muted||paused)return;if(id==='zap'&&context.currentTime-lastZap<.14)return;if(id==='zap')lastZap=context.currentTime;const src=context.createBufferSource(),gain=context.createGain();src.buffer=buffers[id];gain.gain.value=id==='zap'?.12:.38;src.connect(gain).connect(context.destination);src.start()}


const replay = document.querySelector('#replay');
const quranAudio = document.getElementById('quranAudio');
function verseUrl(globalAyah, rate = 128) {
  return (rate===128 && storedVerse(globalAyah)) || cdnVerse(globalAyah,rate);
}
let startTimer;
const status = document.querySelector('#voiceStatus');
let request = 0;

let cueNodes=[];
let openingAyah=null;
let resumeAyah=null;
export async function playLevelCue(win,firstAyah=null){
  stopVerse();
  if(muted || paused)return;
  openingAyah=firstAyah;
  const current=request;
  const ids=win?['panji_menang','narasi_menang']:['seruan_fajar','narasi_awal'];
  await Promise.all(ids.map(id=>loaded[id]));
  if(current!==request)return;
  const finished=()=>{
    if(current!==request || cueNodes.length)return;
    music.volume=.21;
    if(firstAyah!==null)recite(firstAyah);
  };
  if(context?.state==='running'){
    music.volume=.035;
    const start=context.currentTime+.03;
    ids.forEach((id,i)=>{
      if(!buffers[id])return;
      const node=context.createBufferSource(),gain=context.createGain();
      node.buffer=buffers[id];
      gain.gain.value=i===0?.22:.96;
      node.connect(gain).connect(context.destination);
      cueNodes.push(node);
      node.onended=()=>{cueNodes=cueNodes.filter(n=>n!==node);node.disconnect();gain.disconnect();finished()};
      node.start(start+(i===1?.38:0));
    });
  }
  finished();
}

export function duckMusic(on){music.volume=on?.035:.21}

export function stopVerse() {
  openingAyah=null;
  for(const node of cueNodes){node.onended=null;node.stop();node.disconnect()}
  cueNodes=[];
  request++;
  clearTimeout(startTimer);
  status.textContent = '';
  quranAudio.onended = quranAudio.onerror = null;
  quranAudio.pause();
  quranAudio.currentTime = 0;
  replay.dataset.playing = 'false';
  music.volume = .21;
}

// Authorize this same media element during the level-card gesture, before the API wait.
export function unlockVoice(globalAyah) {
  stopVerse();
  if (muted) return;
  const attempt = request;
  quranAudio.src = verseUrl(globalAyah);
  quranAudio.play().then(() => {
    if (request === attempt) {
      quranAudio.pause();
      quranAudio.currentTime = 0;
    }
  }).catch(() => {});
}

export function recite(globalAyah, alternate = false) {
  stopVerse();
  if (muted || paused) return;
  const current = request;
  const url = verseUrl(globalAyah, alternate ? 64 : 128);
  quranAudio.volume = 1;
  quranAudio.muted = false;
  if (quranAudio.src !== url || quranAudio.error) quranAudio.src = url;

  const fail = async (error) => {
    if (request !== current) return;
    if (!alternate && error?.name !== 'NotAllowedError' && navigator.onLine) {
      recite(globalAyah, true);
      return;
    }
    stopVerse();
    const fallback = request;
    status.textContent = 'Audio Offline / Mode Lonceng';
    status.title = 'Ketuk Dengar Ayat untuk mencoba lagi.';
    replay.title = 'Ketuk untuk memutar tilawah';
    await chimeReady;
    if (request === fallback && context?.state === 'running') sound('chime');
  };
  quranAudio.onplaying = () => {
    if (current === request) replay.dataset.playing = 'true';
  };
  quranAudio.onwaiting = quranAudio.onpause = () => { replay.dataset.playing = 'false'; };
  quranAudio.onerror = fail;
  quranAudio.onended = () => { if (request === current) stopVerse(); };
  music.volume = .035;
  startTimer = setTimeout(fail, 8000);
  quranAudio.play().then(() => {
    if (request !== current) return;
    clearTimeout(startTimer);
    replay.title = 'Putar ulang ayat';
  }).catch(fail);
}

export function replayVerse(ayah) {
  prime();
  if (muted) mute();
  recite(ayah);
}

export function toggleAudio(ayah) {
  prime();
  mute();
  if (!muted) recite(ayah);
}

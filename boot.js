const splash=document.querySelector('#splash');
const logo=document.querySelector('#splashLogo');
const menu=document.querySelector('#title');
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const started=performance.now();
const dust=document.querySelector('#splashDust');
for(let i=0;i<46;i++){
  const particle=document.createElement('i');
  particle.style.left=((i*61.8+3)%100)+'%';
  particle.style.top=((i*43.17+Math.sin(i)*9+12)%100)+'%';
  particle.style.setProperty('--diameter',(i%7===0?5:2+i%2)+'px');
  particle.style.animationDelay=-(i*.53)+'s';
  particle.style.animationDuration=(2.6+i%4*.38)+'s';
  dust.append(particle);
}
const notice=document.querySelector('#splashError');
const reason=document.querySelector('#loadReason');
function report(message){
 reason.textContent=message;
 document.querySelector('#splashActivity').hidden=true;
 notice.hidden=false;
}
document.querySelector('#retrySplash').onclick=()=>location.reload();
function fallbackLogo(){
 logo.hidden=true;document.querySelector('#splashWordmark').hidden=false;
}
logo.addEventListener('error',fallbackLogo,{once:true});
if(logo.complete&&!logo.naturalWidth)fallbackLogo();
async function start(){
 const timer=setTimeout(()=>report('Pemuatan masih berlangsung. Tunggu sebentar atau coba lagi.'),20000);
 try{
  await import('./game.js');
  clearTimeout(timer);
  await wait(Math.max(0,3300-(performance.now()-started)));
  splash.classList.add('leaving');
  await wait(matchMedia('(prefers-reduced-motion: reduce)').matches?0:550);
  splash.remove();menu.inert=false;document.querySelector('#map').dataset.gameReady='true';
  window.mableTuningReady?.();
 }catch(error){
  clearTimeout(timer);console.error('Gagal membuka Benteng Cahaya',error);
  report('Berkas permainan belum bisa dibuka. Periksa koneksi lalu coba lagi.');
 }
}
start();

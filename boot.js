const splash=document.querySelector('#splash');
const logo=document.querySelector('#splashLogo');
const menu=document.querySelector('#title');
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
// Cutscene dimuat terpisah: bila modulnya bermasalah, game tetap jalan tanpa cutscene.
const cut=await import('./cutscene.js').then(m=>(m.preloadCutscene(),m)).catch(()=>null);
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
let timeout;
try {
  await Promise.race([
    Promise.all([logo.decode(),import('./game.js')]),
    new Promise((_,reject)=>{timeout=setTimeout(()=>reject(Error('Waktu muat habis')),20000)})
  ]);
  clearTimeout(timeout);
  await wait(Math.max(0,3300-(performance.now()-started)));
  // Cutscene pembuka: muncul memudar di atas layar muat, lalu memudar lagi ke menu pilih surat.
  // Bila cutscene bermasalah, alur lama (layar muat -> menu) tetap berjalan.
  let cutscene=false;
  if(cut){
    try{await cut.playCutscene({onCovered:()=>splash.remove()});cutscene=true}catch{}
  }
  if(!cutscene){
    splash.classList.add('leaving');
    await wait(matchMedia('(prefers-reduced-motion: reduce)').matches?0:550);
  }
  splash.remove();
  menu.inert=false;
  document.querySelector('#map').dataset.gameReady='true';
  window.mableTuningReady?.();
  if(cutscene)await cut.hideCutscene();
} catch {
  clearTimeout(timeout);
  document.querySelector('#splashActivity').hidden=true;
  document.querySelector('#splashError').hidden=false;
  document.querySelector('#retrySplash').onclick=()=>location.reload();
}

export function bindFreecam(canvas,active,move,getZoom,zoom,look){
 const fingers=new Map(), keys=new Set();
 const clear=()=>{fingers.clear();keys.clear()};
 const pair=()=>{
  const [a,b]=[...fingers.values()];
  return {x:b?(a.x+b.x)/2:a.x,y:b?(a.y+b.y)/2:a.y,d:b?Math.hypot(a.x-b.x,a.y-b.y):0};
 };
 canvas.addEventListener('pointerdown',e=>{
  if(!active()||e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 });
 canvas.addEventListener('pointermove',e=>{
  if(!active()||!fingers.has(e.pointerId))return;
  const old=pair();fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});const next=pair();
  if(old.d>3&&next.d>3)zoom(getZoom()*next.d/old.d);
  let dx=next.x-old.x,dy=next.y-old.y;
  const turn=document.documentElement.dataset.turn;
  if(turn==='landscape')[dx,dy]=[dy,-dx];else if(turn==='portrait')[dx,dy]=[-dy,dx];
  if(fingers.size===1&&!e.shiftKey){look(dx,dy);return}
  move(-dx*.95/getZoom(),dy*.95/getZoom());
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>fingers.delete(e.pointerId));
 canvas.addEventListener('wheel',e=>{if(active()){e.preventDefault();zoom(getZoom()*Math.exp(-e.deltaY*.002))}},{passive:false});
 window.addEventListener('keydown',e=>{if(active()&&['KeyW','KeyA','KeyS','KeyD'].includes(e.code)){keys.add(e.code);e.preventDefault()}});
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',clear);
 return {clear,tick(dt){if(!active()){clear();return}const side=Number(keys.has('KeyD'))-Number(keys.has('KeyA')),forward=Number(keys.has('KeyW'))-Number(keys.has('KeyS'));if(side||forward)move(side*160*dt,forward*160*dt)}};
}

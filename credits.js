// Post credit setelah seluruh 37 surat tamat.
const $=s=>document.querySelector(s);
const dlg=$('#creditsDialog'),roll=$('#creditsRoll'),skip=$('#creditsSkip'),done=$('#creditsDone'),last=$('#creditsLast');
let anim=null,onClose=null;
function finish(){done.hidden=false;skip.hidden=true;done.focus({preventScroll:true})}
function close(){
  anim?.cancel();anim=null;
  if(dlg.open)dlg.close();
  const cb=onClose;onClose=null;cb?.();
}
skip.onclick=()=>anim?.finish();
done.onclick=close;
dlg.oncancel=e=>{e.preventDefault();if(anim&&anim.playState==='running')anim.finish();else if(!done.hidden)close()};
export function showCredits(cb){
  onClose=cb||null;done.hidden=true;skip.hidden=false;
  if(!dlg.open)dlg.showModal();
  const h=dlg.clientHeight,total=roll.offsetHeight;
  const end=h/2-(last.offsetTop+last.offsetHeight/2);
  const from=h,to=Math.min(end,0);
  const ms=Math.max(9000,(from-to)/48*1000);
  anim=roll.animate([{transform:'translateY('+from+'px)'},{transform:'translateY('+to+'px)'}],{duration:ms,easing:'linear',fill:'forwards'});
  anim.onfinish=finish;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)anim.finish();
  void total;
}

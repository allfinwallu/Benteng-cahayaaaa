const menu=document.querySelector('#title');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let frame=0,dx=0,dy=0;
function shift(){
 frame=0;
 menu.style.setProperty('--px',(reduce.matches?0:dx).toFixed(1)+'px');
 menu.style.setProperty('--py',(reduce.matches?0:dy).toFixed(1)+'px');
}
function queue(){if(!frame)frame=requestAnimationFrame(shift)}
menu.addEventListener('pointermove',event=>{
 const r=menu.getBoundingClientRect();
 dx=((event.clientX-r.left)/r.width-.5)*34;dy=((event.clientY-r.top)/r.height-.5)*14;queue();
},{passive:true});
menu.addEventListener('pointerleave',()=>{dx=dy=0;queue()});
reduce.addEventListener?.('change',queue);

// Wrap cloud positions around camera yaw for a continuous landscape sky.
export function skyClouds(c,w,h,heading,time){
 if(w<=h)return;
 c.save();c.beginPath();c.rect(0,0,w,h);c.clip();
 for(let i=0;i<12;i++){
  const phase=i/12-heading/(2*Math.PI)+(reduce.matches?0:time*.0006);
  const x=((phase%1+1)%1*4-1.5)*w;
  if(x<-.25*w||x>1.25*w)continue;
  const y=(.24+.39*((i*7)%11)/11)*h, r=Math.min(w*.07,h*.23);
  const mist=c.createRadialGradient(x,y,1,x,y,r*2.8);
  mist.addColorStop(0,'#fff5da99');mist.addColorStop(1,'#fff9e400');
  c.fillStyle=mist;c.save();c.translate(x,y);c.scale(1,.44);c.translate(-x,-y);
  c.fillRect(x-r*3,y-r*3,r*6,r*6);c.restore();
  c.fillStyle='#fff8e6aa';c.beginPath();
  for(let j=-2;j<=2;j++){const a=x+j*r*.57,b=y+Math.abs(j)*r*.07;c.moveTo(a+r*.70,b);c.ellipse(a,b,r*.7,r*(.30-Math.abs(j)*.053),0,0,Math.PI*2)}c.fill();
 }
 c.restore();
}

// Three seamless painted strips surround the play area; nearer layers shift further.
const belts=[];
function paintHorizon(){
 const W=2048,H=230,tau=2*Math.PI;
 for(let layer=0;layer<3;layer++){
  const tile=document.createElement('canvas');tile.width=W;tile.height=H;
  const g=tile.getContext('2d');
  const ridge=x=>{const a=tau*x/W;
   if(layer===0)return 87+28*Math.sin(3*a)+24*Math.cos(7*a)+11*Math.sin(21*a)+5*Math.cos(63*a);
   return 146+13*Math.sin(4*a)+8*Math.cos(9*a);
  };
  if(layer<2){
   const wash=g.createLinearGradient(0,50,0,H);
   wash.addColorStop(0,layer?'#dba976':'#b29185');wash.addColorStop(1,layer?'#f0d8a4':'#e8cdb2');
   g.fillStyle=wash;g.beginPath();g.moveTo(0,H);
   for(let x=0;x<=W;x+=4)g.lineTo(x,ridge(x));
   g.lineTo(W,H);g.fill();
   for(let x=0;x<W;x+=32){
    const y=ridge(x);g.fillStyle=layer?'#fff0bd45':'#886f762b';
    g.beginPath();g.moveTo(x,y);g.lineTo(x+16,ridge(x+16));g.lineTo(x+32,y+(layer?8:30));g.closePath();g.fill();
   }
  }else{
   const line=211;
   for(let j=0;j<8;j++){
    const center=128+256*j;
    for(let i=-4;i<=4;i++){
     const x=center+i*17,y=line-12-((i*i+j*7)%16);
     g.fillStyle='#c2ac8c';g.fillRect(x-10,y,20,line-y+6);
     g.fillStyle='#ded0ae';g.fillRect(x-10,y,14,line-y+6);
     g.fillStyle='#927e70';g.fillRect(x-5,y+6,2,5);
    }
    g.fillStyle=j%3===0?'#719586':'#a5a494';
    g.beginPath();g.moveTo(center-20,line-20);g.bezierCurveTo(center-20,line-34,center-7,line-39,center,line-45);g.bezierCurveTo(center+6,line-39,center+20,line-34,center+20,line-20);g.fill();
    for(const side of [-1,1]){
     const x=center+side*41,y=line-46-(j%3)*6;
     g.fillStyle='#c8b59a';g.fillRect(x-2,y,5,line-y);g.fillRect(x-4,y+10,9,3);
     g.fillStyle='#8b9487';g.beginPath();g.moveTo(x-4,y);g.lineTo(x+.5,y-12);g.lineTo(x+5,y);g.fill();
    }
   }
   const sand=g.createLinearGradient(0,line-4,0,H);sand.addColorStop(0,'#d4b99500');sand.addColorStop(.4,'#d9c49e');sand.addColorStop(1,'#dfcba7');g.fillStyle=sand;g.fillRect(0,line-4,W,H-line+4);
  }
  belts.push(tile);
 }
}
export function desertHorizon(c,w,h,skyline,heading,focal,observer,time){
 if(!belts.length)paintHorizon();
 const motion=reduce.matches?0:Math.sin(time*.16);
 const side=observer.x*Math.sin(heading)-observer.z*Math.cos(heading);
 const vertical=Math.min(h*.57,focal*.48);
 for(let i=0;i<3;i++){
  const radius=[5400,3400,2050][i],period=focal*Math.PI*2;
  const phase=(heading-side/radius)/(Math.PI*2);
  const offset=((phase*period+w*.5)%period+period)%period;
  for(let x=offset-period;x<w;x+=period)c.drawImage(belts[i],x,skyline-vertical,period+.4,vertical);
  if(i===1){
   const band=c.createLinearGradient(0,skyline-vertical*.5,0,skyline);
   band.addColorStop(0,'#fff1d400');band.addColorStop(.6,'rgba(255,237,211,'+(.30+motion*.07)+')');band.addColorStop(1,'#fff0ce22');
   c.fillStyle=band;c.fillRect(0,skyline-vertical*.5,w,vertical*.5);
  }
 }
 const depthFog=c.createLinearGradient(0,skyline-vertical*.13,0,skyline+h*.10);
 depthFog.addColorStop(0,'#f1dfc500');depthFog.addColorStop(.55,'#edddc8aa');depthFog.addColorStop(1,'#e6ddc500');
 c.fillStyle=depthFog;c.fillRect(0,skyline-vertical*.13,w,vertical*.13+h*.10);
}

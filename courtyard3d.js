import {skyClouds,desertHorizon} from './panorama.js';
import {meadowLight} from './meadow.js';
// Orthographic mesh renderer. Vertices use horizontal X/Z and vertical Y.
import {pads,road,gardens} from './world.js';
const tau=Math.PI*2, cream='#fff1ca',gold='#edaf46',teal='#328d81';
function tint(hex,light){
 const n=parseInt(hex.slice(1),16);
 return 'rgb('+[16,8,0].map(s=>Math.round(Math.min(255,((n>>s)&255)*light))).join(',')+')';
}
let yaw=0, cameraScale=1;
export function setView(angle,scale){
 if(angle!==yaw){towerSprites.clear();poses.clear()}
 yaw=angle;cameraScale=scale;
}
function model(c,x,y,scale,build,angleOfView=yaw){
 const cs=Math.cos(angleOfView),sn=Math.sin(angleOfView);
 const faces=[];
 function rings(dx,dz,profile,color,sides=8,angle=.18){
  const rows=profile.map(([height,radius,depth=radius])=>Array.from({length:sides},(_,i)=>{
   const a=angle+i*tau/sides;
   const u=dx+radius*Math.cos(a),v=dz+depth*Math.sin(a);
   return [u*cs-v*sn,height,u*sn+v*cs];
  }));
  function face(vertices,light){
   const depth=vertices.reduce((v,p)=>v+p[2]+p[1]*.44,0)/vertices.length;
   faces.push([depth,tint(color,light),vertices]);
  }
  for(let j=1;j<rows.length;j++)for(let i=0;i<sides;i++){
   const k=(i+1)%sides,a=angle+(i+.5)*tau/sides;
   face([rows[j-1][i],rows[j-1][k],rows[j][k],rows[j][i]],.85+.13*Math.cos(a+2.5)+.09*j/rows.length);
  }
  face(rows[rows.length-1],1.06);
 }
 build(rings);faces.sort((a,b)=>a[0]-b[0]);c.save();c.translate(x,y);c.scale(scale,scale);
 for(const [,color,v] of faces){c.beginPath();v.forEach(([u,h,z],i)=>i?c.lineTo(u,z*.46-h*.89):c.moveTo(u,z*.46-h*.89));c.closePath();c.fillStyle=color;c.fill();c.lineWidth=.34;c.strokeStyle=color;c.stroke()}
 c.restore();
}
function shadow(c,x,y,r){c.fillStyle='#344d432e';c.beginPath();c.ellipse(x+3,y+2,r,r*.32,0,0,tau);c.fill()}
function roof(r,x,z,h,size,col){r(x,z,[[h,size],[h+size*.3,size*1.05],[h+size*.72,size*.7],[h+size*1.15,1]],col,10);r(x,z,[[h+size,1.4],[h+size*1.4,.3]],gold)}
function gate(r){
 // Prayer hall behind the entrance, with a turquoise dome and two minarets.
 r(0,-9,[[0,27,18],[4,29,19],[6,26,18],[28,26,18],[30,28,19]],cream,4,Math.PI/4);
 roof(r,0,-9,30,19,teal);
 for(const x of [-26,26]){
  r(x,-7,[[0,6],[4,7],[7,5],[35,4],[37,7],[40,6],[49,4]],cream);
  roof(r,x,-7,49,6,gold);
 }
 r(0,5,[[0,9,2],[12,9,2],[17,6,2],[20,1,1]],'#3c736d',8);
 for(const x of [-14,14])r(x,3,[[10,3,1],[17,3,1],[20,1,1]],'#82b3a6',6);
}
function tree(r){r(0,0,[[0,3],[22,2]],'#99734d');r(0,0,[[9,3],[15,11],[27,9],[42,1]],'#4c9876');r(-5,2,[[10,2],[17,7],[27,1]],'#65ae7a')}
function house(r,variant){
 const roofColor=['#ba674c','#448d82','#ba844d'][variant];
 r(0,0,[[0,17,13],[3,18,14],[4,16,12],[20,16,12]],cream,4,Math.PI/4);
 r(0,0,[[20,20,16],[24,18,14],[34,5,3]],roofColor,4,Math.PI/4);
 r(0,8,[[0,4,1],[12,4,1],[15,1,1]],'#695441',6);
 for(const x of [-7,7])r(x,7,[[8,2,1],[14,2,1]],teal,4);
}
function fence(r){
 for(const x of [-12,0,12])r(x,0,[[0,2],[11,2],[13,.4]],'#aa804f',4);
 for(const h of [4,8])r(0,0,[[h,17,1],[h+2,17,1]],'#c9a06d',4,Math.PI/4);
}
const village=[];
for(const [x,side,v] of [[104,-1,0],[205,1,1],[416,-1,2],[633,-1,1],[756,1,0],[897,1,2]]){
 const y=road(x)+side*70;
 if(pads.every(([a,b])=>Math.hypot(a-x,b-y)>35))village.push([x,y,r=>house(r,v)]);
 for(const dx of [-19,10]){const u=x+dx,z=road(u)+side*39;
 if(pads.every(([a,b])=>Math.hypot(a-u,b-z)>26))village.push([u,z,fence])}
}
// Both views use the same extended track and silhouettes at its vanishing points.
const approach=x=>x<0?road(0)+.22*x+9*Math.sin(x/40):x>948?road(948)-.18*(x-948)+9*Math.sin((x-948)/40):road(x);
const surroundings=[];
for(let i=0;i<68;i++){
 const x=25-(i%17)*14+Math.sin(i*17)*6;
 const bank=i%2?1:-1;
 const z=approach(x)+bank*(18+Math.floor(i/17)*17+(i*13)%22);
 surroundings.push([x,z,1.12+(i*7%12)/12,tree]);
}
for(const x of [-225,-216,-206])surroundings.push([x,approach(-216),1.8,tree]);
function prayerHall(r){
 r(0,0,[[0,23,15],[4,24,16],[6,20,13],[23,20,13]],cream,4,Math.PI/4);
 roof(r,0,0,23,12,teal);
 for(const dx of [-10,0,10])r(dx,8,[[0,3,2],[10,3,2],[14,.5,1]],'#467c72',6);
}
for(const [x,side,size,fn] of [[1002,-1,.90,prayerHall],[1012,1,.86,house],[1060,1,1,prayerHall],[1074,-1,.84,gate],[1130,-1,.9,prayerHall],[1142,1,.96,prayerHall],[1200,0,1.35,gate]]){
 surroundings.push([x,approach(x)+side*40,size,fn===house?r=>house(r,1):fn]);
}
const grasses=[];
for(let i=0;i<360;i++){
 const x=(i*337+i*i*13)%1001,z=(i*167+Math.floor(i/7)*39)%398;
 if(Math.abs(z-road(x))>31&&pads.every(([a,b])=>Math.hypot(a-x,b-z)>23))grasses.push([x,z,3+i%5]);
}
export function garden3d(c,w,h,project,portrait,chapter=0){
 const scale=(portrait?.8:1)*cameraScale;
 const grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,gardens[chapter][4]);grad.addColorStop(1,gardens[chapter][3]);c.fillStyle=grad;c.fillRect(0,0,w,h);
 meadowLight(c,w,h,yaw);
 for(const [u,v,n] of grasses){
  const [x,y]=project(u,v);c.strokeStyle=n%2?'#799856':'#8ea760';c.lineWidth=1.1*scale;c.beginPath();
  for(let j=-1;j<=1;j++){c.moveTo(x+j*scale,y);c.lineTo(x+j*3*scale,y-(n-Math.abs(j)*2)*scale)}c.stroke();
 }
 function path(width,color){c.beginPath();for(let x=-216;x<=1200;x+=4){const p=project(x,approach(x));if(x===-216)c.moveTo(...p);else c.lineTo(...p)}c.lineWidth=width*scale;c.strokeStyle=color;c.stroke()}
 path(54,'#94a781');path(49,'#e6c494');path(41,'#f2d9b0');
 for(let x=0;x<940;x+=19){const [a,b]=project(x,road(x));c.fillStyle='#c7ac864f';c.fillRect(a-3,b,6,2)}
 const decor=village.map(([u,v,fn])=>[...project(u,v),scale,fn]);
 for(let i=0;i<42;i++){const u=(i*181)%990,v=(i%2?347:56)+(i*13)%34;const [x,y]=project(u,v);
 if(i%3===0){for(let k=0;k<5;k++){c.fillStyle=k%2?'#fff1ad':'#db9477';c.beginPath();c.arc(x+Math.sin(k*5)*8,y+Math.cos(k)*4,2,0,tau);c.fill()}}else decor.push([x,y,scale*(.66+(i%4)*.12),tree])}
 for(const [a,b] of pads){const [x,y]=project(a,b);model(c,x,y,scale,r=>{r(0,0,[[0,20],[3,21],[6,18]],'#ceaf7d');r(0,0,[[6,15],[7,15]],cream)});c.fillStyle='#8d865e';c.fillRect(x-5,y-7,10,2);c.fillRect(x-1,y-11,2,10)}
 for(const [u,v,k,fn] of surroundings)decor.push([...project(u,v),scale*k,fn]);
 // Edge settlements frame the playable route. Towers and the road stay unobstructed.
 for(const [u,v,kind] of [[135,67,0],[208,67,1],[277,67,0],[600,65,2],[670,65,1],[740,65,0],[400,371,2],[812,370,2]]){
  const [x,y]=project(u,v);
  decor.push([x,y,scale, r=>{
   if(kind===1){
    r(0,0,[[0,42,9],[5,43,10],[7,40,8],[21,40,8]],'#bdad88',4,Math.PI/4);
    for(const dx of [-24,-12,0,12,24])r(dx,0,[[21,5],[27,5]],cream,4);
   }else if(kind===0){
    r(0,0,[[0,18],[5,19],[8,14],[32,14],[35,17]],cream,8);
    roof(r,0,0,35,17,teal);r(0,0,[[48,1],[68,1]],gold);
    r(5,0,[[58,5,1],[66,6,1]],'#db7550',4);
   }else if(chapter===1||chapter===0){
    r(0,0,[[0,20],[4,24],[7,24]],cream);r(0,0,[[7,21],[8,21]],'#77caca');
    r(0,0,[[8,4],[17,3],[19,10],[22,10]],gold);r(0,0,[[22,6],[25,2],[31,1]],'#a6e8df');
   }else if(chapter===2||chapter===5||chapter===6){
    tree(r);for(const dx of [-5,4,0])r(dx,7,[[20+dx,2],[23+dx,3],[25+dx,1]],chapter===2?'#e67b55':chapter===5?'#edaccb':'#64866f');
   }else if(chapter===3){for(const dx of [-12,0,12])r(dx,0,[[0,10],[10,9],[22-Math.abs(dx),5]],'#c67251',5)}
   else {r(0,0,[[0,9],[4,6],[26,3],[29,9],[40,8]],gold);roof(r,0,0,40,10,chapter===7?'#77679e':teal)}
  }]);
 }
 const [gx,gy]=project(948,road(948));decor.push([gx,gy,scale*1.12,gate]);
 for(const [x,y,s,fn] of decor.sort((a,b)=>a[1]-b[1])){shadow(c,x,y,s*15);model(c,x,y,s,fn)}
}
function beacon(r,tower){
 const {t,rank}=tower,k=rank-1,col=['#ffc755','#7be3f0','#ff9651'][t],h=38+k*10;
 r(0,0,[[0,15],[4,16],[6,12],[10,11]],cream);
 r(0,0,[[8,9],[h-3,6],[h,12]],teal);
 r(0,0,[[h,12],[h+3,13],[h+5,9]],gold);
 r(0,0,[[h+4,7],[h+11,10],[h+20,6]],col,t===1?5:8);
 for(const x of [-1,1])r(x*8,1,[[h+3,1.3],[h+20,1.3]],gold);
 if(t===1)r(0,0,[[h+20,7],[h+32,0]],'#589eb9',5);
 else roof(r,0,0,h+19,t===2?14:10,t===2?'#c26f36':gold);
 if(rank>=2){
  for(const side of [-1,1]){
   const x=side*15;
   if(t===0){
    r(x,0,[[0,6],[4,7],[7,4],[h-7,3],[h-5,6]],cream);
    r(x,0,[[h-5,5],[h+2,6],[h+6,3]],col);roof(r,x,0,h+6,5,gold);
   }else if(t===1){
    r(x,0,[[0,7],[6,6],[10,4]],teal);
    r(x,0,[[8,3],[h-4,7],[h+11,0]],col,5);
   }else{
    r(x,0,[[0,9],[5,10],[7,7],[h-4,7],[h-3,9],[h+2,9]],'#ab6950',6);
    r(x,0,[[h+2,5],[h+8,6],[h+15,0]],col,5);
   }
  }
 }
 if(rank===3){
  if(t===0){
   r(0,0,[[h+26,3],[h+34,4],[h+36,8]],gold);
   r(0,0,[[h+36,5],[h+43,8],[h+52,0]],'#fff0a6',6);
  }else if(t===1){
   for(const [x,z] of [[-9,-10],[9,-10],[0,5]])r(x,z,[[h+14,2],[h+30,6],[h+47-Math.abs(x),0]],'#b6faff',5);
  }else{
   r(0,0,[[h+25,7],[h+32,12],[h+36,11]],gold,8);
   for(const x of [-8,0,8])r(x,2,[[h+35,4],[h+40,5],[h+50-Math.abs(x),0]],'#ffbf67',5);
  }
 }

}
const towerSprites=new Map();
export function drawBeacon(c,x,y,scale,tower){
 const key=tower.t*3+tower.rank;
 if(!towerSprites.has(key)){
  const tile=document.createElement('canvas');tile.width=128;tile.height=266;
  model(tile.getContext('2d'),64,252,2,r=>beacon(r,tower));
  towerSprites.set(key,tile);
 }
 c.drawImage(towerSprites.get(key),x-32*scale,y-126*scale,64*scale,133*scale);
}
function monster(r,e,time){
 const profile=e.profile, id=profile?.id, species=e.species;
 const stride=Math.sin(time*7+e.id), stone=species===1||species===4||id==='khinzab'||id==='pemisah';
 const mist=!profile&&species===2||id==='khannas'||id==='qarin';
 const col=profile?.body||(stone?(species===4?'#847971':'#688473'):mist?'#54899c':species===3?'#9c5364':'#585674');
 const trim=profile?.trim||(stone?'#b0bd83':mist?'#a9e3dc':'#ffce83');
 if(mist){
  for(let i=0;i<4;i++)r(Math.sin(time*4+i)*3,0,[[i*4,2+i],[i*4+4,5+i]],col,6);
 }else for(const k of [-1,1])r(k*5,k*stride*2,[[0,4],[7,4]],col,6);
 r(0,0,[[mist?12:5,7],[12,stone?14:11],[19,stone?15:12],[24,8]],col,stone?5:9);
 if(stone){for(const k of [-1,1]){r(k*14,0,[[10+stride*k,5],[19,7],[23,5]],col,5);r(k*14,3,[[7+stride*k,4],[12+stride*k,5]],trim,5)}}
 for(const k of [-1,1])r(k*4,10,[[16,2,1],[19,2,1]],'#fff2ac',5);
 if(species===3||profile)for(const k of [-1,1])r(k*8,0,[[22,3],[27,2],[32,.2]],trim,5);
 if(id==='ifrit')for(let i=-2;i<=2;i++)r(i*5,-3,[[20,4],[27,3],[35+4*Math.cos(time*5+i),.2]],i%2?gold:'#ef672d',5);
 if(id==='adu'||id==='abyadh'||id==='iblis')for(const k of [-1,1])r(k*13,-3,[[13,3],[22,8,3],[33,2,1]],trim,4);
 if(id==='kikir')for(const k of [-1,1])r(k*12,4,[[3,3],[8,7],[13,6],[17,2]],trim,7);
 if(id==='lalai')r(0,10,[[4,8],[6,10],[14,10],[16,8]],trim,8);
 if(id==='dasim')r(0,8,[[13,2],[21,8,4],[27,4]],trim,5);
 if(id==='pemisah'||id==='iblis')for(const k of [-1,1])r(k*4,0,[[23,5],[32,4],[38,1]],trim,4);
 if(id==='qarin')r(-11,-5,[[3,4],[14,9],[22,5]],trim,7);

}
export function bossPortrait(c,profile){model(c,110,121,2.65,r=>monster(r,{profile,boss:true,id:0},0),0)}
// Reuse the same eight walking poses for enemies of the same appearance.
const poses=new Map();
function drawWalker(c,x,y,k,e,time){
 const pose=(Math.floor(time*8)+e.id)%8;
 const key=[e.profile?.id||e.species,e.boss?'boss':'unit',pose].join('/');
 let tile=poses.get(key);
 if(!tile){
  tile=document.createElement('canvas');tile.width=112;tile.height=112;
  model(tile.getContext('2d'),56,94,2,r=>monster(r,{...e,id:0},pose*Math.PI/28));
  if(poses.size>=192)poses.clear();
  poses.set(key,tile);
 }
 c.drawImage(tile,x-28*k,y-47*k,56*k,56*k);
}
const halos=new Map();
function glow(c,x,y,k,b,time,atLight=false){
 if(!halos.has(b.t)){
  const tile=document.createElement('canvas');tile.width=tile.height=72;
  const g=tile.getContext('2d'),light=g.createRadialGradient(36,36,1,36,36,36);
  light.addColorStop(0,'#ffffec');light.addColorStop(.24,['#ffdd8fd9','#c0faffde','#ffd4a2da'][b.t]);light.addColorStop(1,'rgba(255,230,160,0)');
  g.fillStyle=light;g.fillRect(0,0,72,72);halos.set(b.t,tile);
 }
 const radius=(b.boost?25:14+b.rank*2)*k;
 c.save();c.globalAlpha=.7+.17*Math.sin(time*3+x);c.drawImage(halos.get(b.t),x-radius,y-(atLight?0:44+9*(b.rank-1))*k-radius,2*radius,2*radius);c.restore();
}
export function pieces3d(c,project,portrait,builds,enemies,time){
 const parts=[],s=(portrait?.78:1)*cameraScale;
 builds.forEach((b,i)=>{const [x,y]=project(...pads[i]);parts.push([x,y,s*(1+.13*(b.rank-1)),null,b.boost>0,null,b])});
 enemies.forEach(e=>{const [x,y]=project(e.x,road(e.x));parts.push([x,y,s*(e.boss?2:e.heavy?1.65:1),null,false,e])});
 for(const [x,y,k,fn,boost,e,b] of parts.sort((a,b)=>a[1]-b[1])){
 shadow(c,x,y,14*k);if(boost){c.strokeStyle='#ffe28d';c.lineWidth=3;c.beginPath();c.ellipse(x,y,17*k,7*k,0,0,tau);c.stroke()}
 if(b){drawBeacon(c,x,y,k,b);glow(c,x,y,k,b,time)}else drawWalker(c,x,y,k,e,time);if(e&&e.hp<e.max){c.fillStyle='#593f46';c.fillRect(x-10*k,y-35*k,20*k,2*k);c.fillStyle='#9be3aa';c.fillRect(x-10*k,y-35*k,20*k*e.hp/e.max,2*k)}
 }
}

// Fixed eye-level camera with perspective depth and a clipped near plane.
export function streetView(c,w,h,angle,zoom,builds,enemies,effects,time,chapter,pulse,observer=null){
 const heading=.78+angle,cs=Math.cos(heading),sn=Math.sin(heading);
 const focal=Math.min(w*.83,h*1.25)*zoom,horizon=h*(.42+(observer?.tilt||0));
 function eye(x,z,height=0){
  const dx=x-(observer?.x??56),dz=z-(observer?.z??128);
  return [dx*sn-dz*cs,27-height,dx*cs+dz*sn];
 }
 function screen([x,y,z]){return [w/2+focal*x/z,horizon+focal*y/z]}
 const polygons=[];
 function face(points,color){
  const cut=[];
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length];
   if(a[2]>=6)cut.push(a);
   if((a[2]>=6)!==(b[2]>=6)){
    const t=(6-a[2])/(b[2]-a[2]);cut.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),6]);
   }
  }
  if(cut.length>=3)polygons.push([cut.reduce((v,p)=>v+p[2],0)/cut.length,color,cut]);
 }
 function draw(){
  polygons.sort((a,b)=>b[0]-a[0]);
  for(const [,color,poly,light] of polygons){
   if(light){glow(c,...light,true);continue}
   c.beginPath();poly.forEach((v,i)=>i?c.lineTo(...screen(v)):c.moveTo(...screen(v)));c.closePath();c.fillStyle=color;c.fill();
  }
  polygons.length=0;
 }
 function object(x,z,k,fn){
  const [l,,d]=eye(x,z);
  if(d<-45*k||Math.abs(l)>Math.max(d,0)*w/(2*focal)+46*k)return;
  fn((dx,dz,profile,col,n=8,offset=.18)=>{
   const rings=profile.map(([height,r,rz=r])=>Array.from({length:n},(_,i)=>{
    const a=offset+i*tau/n;return eye(x+k*(dx+Math.cos(a)*r),z+k*(dz+Math.sin(a)*rz),k*height);
   }));
   for(let j=1;j<rings.length;j++)for(let i=0;i<n;i++){const m=(i+1)%n;face([rings[j-1][i],rings[j-1][m],rings[j][m],rings[j][i]],tint(col,.9+.12*Math.cos(offset+i*tau/n+2)))}
   face(rings[rings.length-1],tint(col,1.06));
  });
 }
 const sky=c.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,'#8bcbd7');sky.addColorStop(1,'#f3edce');c.fillStyle=sky;c.fillRect(0,0,w,horizon+1);
 if(w>h)skyClouds(c,w,horizon,heading,time);
 c.fillStyle=gardens[chapter][3];c.fillRect(0,horizon,w,h-horizon);
 meadowLight(c,w,h,heading,observer?.x??56,observer?.z??128,horizon/h);
 if(observer)desertHorizon(c,w,h,horizon,heading,focal,observer,time);
 for(const [x,z,n] of grasses){
  const [lx,,depth]=eye(x,z);
  if(depth<7||depth>260||Math.abs(lx)>depth*w/(2*focal)+4)continue;
  for(let j=-1;j<=1;j++)face([eye(x+j*2,z),eye(x+j*2+1.5,z),eye(x+j*3,z,n-Math.abs(j))],j===0?'#98ae65':'#789953');
 }
 for(let x=-216;x<1200;x+=12)face([eye(x,approach(x)-21),eye(x+12,approach(x+12)-21),eye(x+12,approach(x+12)+21),eye(x,approach(x)+21)],'#ebcf9f');
 draw();
 for(const [x,z,k,fn] of surroundings)object(x,z,k,fn);
 for(const [x,z,fn] of village)object(x,z,1,fn);
 for(let i=0;i<25;i++)object((i*181)%989,i%2?375:55,.8,tree);
 object(948,road(948),1.15,gate);
 pads.forEach(([x,z],i)=>{const b=builds[i];object(x,z,1,b?r=>beacon(r,b):r=>r(0,0,[[0,17],[3,17]],cream));
  if(b){const lamp=eye(x,z,49+10*(b.rank-1));
   if(lamp[2]>12){const k=focal/lamp[2];polygons.push([lamp[2]-11,null,null,[...screen(lamp),k,b,time]])}
  }
 });
 enemies.forEach(e=>object(e.x,road(e.x),e.boss?2:e.heavy?1.65:1,r=>monster(r,e,time)));
 draw();
 for(const f of effects){const a=eye(f.x,f.y+40,49+10*(f.rank-1)),b=eye(f.tx,f.ty+10,10);if(Math.min(a[2],b[2])<6)continue;c.beginPath();c.moveTo(...screen(a));c.lineTo(...screen(b));c.strokeStyle=f.t===1?'#a4faff':'#ffe79d';c.lineWidth=3;c.stroke()}
 if(pulse){c.fillStyle='rgba(255,239,161,'+pulse*.22+')';c.fillRect(0,0,w,h)}
}

export const pads=[[170,207],[294,127],[312,298],[480,250],[582,139],[668,328],[796,233],[870,116]];
export function road(x){return 221+68*Math.sin((x-55)/85)+15*Math.sin(x/43)}
export function sprite(c,x,y,s,fn){c.save();c.translate(x,y);c.scale(s,s);fn();c.restore()}
function shape(c,color,points,stroke){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fillStyle=color;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
function oval(c,x,y,rx,ry,color){c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fillStyle=color;c.fill()}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function line(c,color,w,pts){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=color;c.lineWidth=w;c.lineJoin='round';c.lineCap='round';c.stroke()}
function arch(c,x,y,w,h,col){c.beginPath();c.moveTo(x-w/2,y);c.lineTo(x-w/2,y-h*.63);c.quadraticCurveTo(x-w/2,y-h*.83,x,y-h);c.quadraticCurveTo(x+w/2,y-h*.83,x+w/2,y-h*.63);c.lineTo(x+w/2,y);c.fillStyle=col;c.fill()}
function dome(c,x,y,w,col){c.beginPath();c.moveTo(x-w,y);c.bezierCurveTo(x-w*1.12,y-w*.58,x-w*.22,y-w*.62,x,y-w*1.17);c.bezierCurveTo(x+w*.28,y-w*.63,x+w*1.12,y-w*.55,x+w,y);c.fillStyle=col;c.fill();rect(c,x-w,y,w*2,3,'#e5ad52')}
export function tower(c,x,y,t,s=1,rank=1){sprite(c,x,y,s,()=>{const hue=['#ffbf32','#64d8e6','#ffa042','#e8cc63'][t];oval(c,2,1,23,7,'#62864b66');shape(c,'#947047',[[-21,-4],[-12,-10],[13,-10],[21,-4],[20,1],[0,7],[-20,2]]);shape(c,'#f9dc8d',[[-20,-5],[0,-11],[20,-5],[0,2]]);rect(c,-7,-21,14,17,'#bd8843');rect(c,-4,-20,5,16,'#ffdb7e');shape(c,'#895d38',[[-14,-37],[14,-37],[10,-18],[0,-14],[-10,-18]]);shape(c,hue,[[-10,-35],[10,-35],[7,-21],[0,-18],[-7,-21]]);rect(c,-1,-34,3,15,'#fff7bc');dome(c,0,-38,16,t===1?'#318398':t===2?'#c87931':'#d89b2e');rect(c,-1,-61,2,9,'#875a31');oval(c,0,-61,3,3,'#ffe18a');if(rank>=2){
  for(const side of [-1,1]){
    const a=side*12;
    shape(c,'#ce9f50',[[a,-9],[a+side*4,-12],[a+side*6,-28],[a+side*3,-25]]);
    oval(c,a+side*5,-28,3,4,t===1?'#96eef6':'#ffdf84');
  }
  rect(c,-7,-14,14,3,'#fff1af');
}
if(rank===3){
  for(const side of [-1,1]){
    const a=side*19;
    rect(c,a-2,-34,4,27,'#a16d38');
    arch(c,a,-28,9,14,t===1?'#85e5eb':'#ffda76');
    dome(c,a,-38,6,'#d3a246');
  }
  shape(c,'#fff2ac',[[0,-72],[4,-65],[0,-60],[-4,-65]],'#bb8d43');
}
if(t===2){for(const a of [-16,16]){rect(c,a-2,-32,4,27,'#c58b36');dome(c,a,-32,5,'#ffcf62')}}})}
function tree(c,x,y,s){sprite(c,x,y,s,()=>{oval(c,5,2,23,7,'#467b5566');rect(c,-3,-21,7,22,'#977e49');for(let i=0;i<3;i++){let Y=-19-i*12;oval(c,0,Y,18-i*4,19-i*2,['#327964','#438b69','#5d9e6b'][i]);oval(c,-5,Y-4,9-i*2,10-i,'#8bbb71')}})}
function palm(c,x,y,s){sprite(c,x,y,s,()=>{oval(c,8,1,28,6,'#52815655');line(c,'#936f44',7,[[0,0],[4,-27],[1,-49]]);for(let i=0;i<6;i++){let a=i*Math.PI/3;let dx=Math.cos(a)*39,dy=Math.sin(a)*18; c.beginPath();c.moveTo(1,-48);c.quadraticCurveTo(dx*.62,-76+dy,dx,-42+dy);c.quadraticCurveTo(dx*.45,-57+dy,1,-48);c.fillStyle=i%2?'#38886a':'#5aa16c';c.fill()}})}
function palace(c,x,y,s){sprite(c,x,y,s,()=>{oval(c,0,2,85,13,'#668d5c55');for(const a of [-61,61]){rect(c,a-10,-97,20,97,'#eddbad');rect(c,a-9,-98,9,95,'#fff5d1');rect(c,a-14,-98,28,6,'#c9924a');dome(c,a,-99,14,'#559c8c');rect(c,a-1,-125,2,12,'#c58831');arch(c,a,-69,7,15,'#749187')}rect(c,-48,-70,96,72,'#dfc69a');rect(c,-44,-68,84,68,'#fff2cb');dome(c,0,-70,45,'#eab454');dome(c,-4,-73,31,'#ffcf70');line(c,'#bc8b47',2,[[0,-120],[0,-136]]);oval(c,0,-135,4,4,'#ffda69');arch(c,0,1,55,64,'#d4a654');arch(c,0,1,43,56,'#428070');arch(c,0,1,33,48,'#275850');for(let i=-3;i<=3;i++)rect(c,i*13-3,-73,7,7,'#ffedc6')})}
let seed=91;function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
// Each five-surat chapter has a palette and a characteristic garden feature.
export const gardens=[
  ['Taman Istana','#a9dfd8','#f5eac1','#b3d78d','#8ebd74'],
  ['Oasis Teratai','#80cdd2','#ecf4cb','#a2d9ac','#6dbca4'],
  ['Kebun Delima','#ffd29a','#f8ebba','#c5d183','#96ac62'],
  ['Lembah Batu Merah','#e9b390','#ffdfaa','#e4c496','#cfa475'],
  ['Pelataran Lentera','#747da7','#efbda0','#afb799','#879c87'],
  ['Taman Bunga','#e7c6d9','#fff0d8','#bed6a2','#9ab690'],
  ['Bukit Cemara','#94bbce','#dfedeb','#b9d2c3','#91b2a8'],
  ['Menara Bintang','#484c7a','#bbaac8','#9aabb6','#758b9e']
];
export function gardenFor(rank){return Math.max(0,Math.min(7,Math.floor((rank-1)/5)))}
export function gardenName(rank){return gardens[gardenFor(rank)][0]}
function landmark(c,x,y,size,chapter){
  sprite(c,x,y,size,()=>{
    oval(c,2,2,24,6,'#345c5038');
    if(chapter===0){palm(c,0,0,.85);return}
    if(chapter===1){
      for(const [rx,ry,col] of [[28,12,'#c6bc92'],[25,10,'#57a8ac'],[20,7,'#86cbc0']])oval(c,0,-2,rx,ry,col);
      oval(c,8,-3,7,3,'#509867');for(let i=-1;i<=1;i++)oval(c,7+i*3,-7-Math.abs(i),2.8,3.5,'#ffe4d5');
    }else if(chapter===2||chapter===5){
      rect(c,-3,-27,6,28,'#896a46');
      const colors=chapter===2?['#56835e','#759950','#9cbf6d']:['#d68fa1','#e7acba','#f8cad1'];
      oval(c,0,-24,22,13,colors[0]);oval(c,-10,-33,14,11,colors[1]);oval(c,8,-32,15,13,colors[1]);oval(c,0,-41,12,8,colors[2]);
      for(const [a,b] of [[-13,-28],[3,-37],[12,-25],[-2,-20]])oval(c,a,b,2.6,3,chapter===2?'#aa474b':'#fff0d8');
    }else if(chapter===3){
      shape(c,'#a56953',[[-25,0],[-21,-16],[-14,-19],[-11,-37],[1,-40],[6,-32],[10,-14],[19,-11],[24,0]]);
      shape(c,'#dfaa7d',[[-21,-16],[-14,-19],[-11,-37],[0,-40],[-4,-19],[-12,-12]]);
      line(c,'#e4b18a',2,[[-12,-21],[5,-21]]);line(c,'#bd8768',2,[[-18,-9],[14,-9]]);
    }else if(chapter===4){
      rect(c,-3,-51,6,52,'#7c6446');line(c,'#8b7048',3,[[-16,-43],[0,-51],[16,-43]]);
      for(const a of [-15,15]){oval(c,a,-33,11,13,'#fff1a34d');rect(c,a-4,-37,8,10,'#ffe18b');dome(c,a,-38,6,'#ab8144');rect(c,a-4,-27,8,2,'#967349')}
    }else if(chapter===6){
      rect(c,-3,-24,6,25,'#735f49');
      for(let i=0;i<3;i++){const w=22-i*5,b=-7-i*12;shape(c,['#467b72','#588a7e','#79a293'][i],[[-w,b],[0,b-27],[w,b]]);shape(c,'#d6e5d8',[[-7,b-18],[0,b-27],[7,b-18],[2,b-20],[-2,b-17]])}
    }else{
      arch(c,0,0,35,32,'#c2af94');dome(c,0,-24,20,'#626b92');arch(c,0,0,12,18,'#3c5168');
      line(c,'#e4c077',2,[[0,-47],[0,-56]]);oval(c,0,-57,3,3,'#ffe4a4');
    }
  });
}
export function scenery(c,chapter=0){const palette=gardens[chapter];seed=91+chapter*7;const sky=c.createLinearGradient(0,0,0,190);sky.addColorStop(0,palette[1]);sky.addColorStop(1,palette[2]);rect(c,0,0,1000,400,sky);
for(let i=0;i<13;i++){let x=i*87+rnd()*35,y=59+rnd()*15,w=14+rnd()*22;rect(c,x-w,y,w*2,43,'#a8c8b0');dome(c,x,y,w,'#99bfb0');if(i%3===1){rect(c,x+w+4,y-23,8,53,'#abc7b0');dome(c,x+w+8,y-23,7,'#99bfb0')}}
for(const [x,y] of [[150,28],[438,18],[747,25]]){oval(c,x,y,28,4,'#e7f1d9');oval(c,x-6,y-3,12,6,'#e7f1d9')}
rect(c,0,81,1000,42,'#e4d7ac');for(let i=0;i<46;i++){rect(c,i*23,73,14,10,'#eee3bd');arch(c,i*32,115,19,23,'#b7b597')}rect(c,0,114,1000,5,'#bba779');
let grass=c.createLinearGradient(0,118,0,400);grass.addColorStop(0,palette[3]);grass.addColorStop(1,palette[4]);rect(c,0,119,1000,281,grass);
for(let i=0;i<1450;i++){let x=rnd()*1000,y=120+rnd()*280;oval(c,x,y,1+rnd()*3,1,'#d1e39e99')}
for(let i=0;i<33;i++)tree(c,i*33+rnd()*10,120+rnd()*12,.45+rnd()*.32);
const path=[];for(let x=-8;x<=1008;x+=4)path.push([x,road(x)]);for(const [color,w] of [['#86a36d',47],['#b4a078',42],['#ead4a7',38],['#f4dfb6',29]])line(c,color,w,path);
for(let x=0;x<995;x+=17){let y=road(x),a=Math.atan2(road(x+1)-y,1),n=[-Math.sin(a),Math.cos(a)];line(c,'#d6bf92',1.4,[[x-n[0]*17,y-n[1]*17],[x+n[0]*17,y+n[1]*17]])}
for(let i=0;i<220;i++){let x=rnd()*1000,y=132+rnd()*268;if(Math.abs(road(x)-y)<31||pads.some(([a,b])=>Math.hypot(x-a,y-b)<30))continue;let f=rnd();for(let j=0;j<4;j++)oval(c,x+rnd()*11,y+rnd()*4,3,2,f<.28?'#fff0b7':f<.42?'#ec9d85':'#72a465')}
for(const [x,y,s] of [[60,147,.9],[381,142,.8],[515,145,.85],[754,149,.85],[22,393,1.35],[530,386,.93],[965,394,1.5]])landmark(c,x,y,s,chapter);
for(const x of [55,91,451,724,775,900])tree(c,x,395+(x%10),.8+x%3*.16);
// A tiled courtyard fountain sits behind the bend.
sprite(c,397,184,.83,()=>{oval(c,3,3,31,10,'#799e71');oval(c,0,0,31,11,'#cfb787');oval(c,0,-3,31,10,'#fff0c8');oval(c,0,-3,24,7,'#72bcaf');oval(c,0,-4,17,4,'#aedace');rect(c,-3,-18,6,14,'#c2ab7d');oval(c,0,-19,12,4,'#ecd9ad');oval(c,0,-21,10,3,'#9fd2c4');for(const a of [-1,1]){c.beginPath();c.moveTo(0,-21);c.quadraticCurveTo(a*6,-40,a*8,-19);c.strokeStyle='#e8f8da';c.lineWidth=2;c.stroke()}});
palace(c,949,road(949)+9,1.03);
for(const [x,y] of pads){oval(c,x+2,y+5,24,12,'#73955f');oval(c,x,y,24,12,'#afa17d');oval(c,x,y-3,23,11,'#f9e7b9');oval(c,x,y-4,18,8,'#ddcda3');line(c,'#887e5d',3,[[x-5,y-4],[x+5,y-4]]);line(c,'#887e5d',3,[[x,y-8],[x,y]])}}
export function drawBoss(c,b,x,y,size,time){
  sprite(c,x,y,size,()=>{
    const swing=Math.sin(time*5),giant=b.id==='khinzab',fire=b.id==='ifrit';
    oval(c,0,1,22,5,'#49384855');
    c.translate(0,-Math.abs(swing)*1.8);
    if(fire){
      for(let i=-2;i<=2;i++){
        const x=i*8,tip=-38-10*Math.cos(i+time*6);
        shape(c,'#e46a28',[[x-9,-7],[x-10,-29],[x-3,-25],[x+2,tip],[x+8,-24],[x+6,-7]]);
        shape(c,'#ffbe46',[[x-4,-9],[x-3,-24],[x+2,tip+9],[x+5,-9]]);
      }
    }
    if(b.id==='qarin')oval(c,-13,-24,13,21,'#719d8d99');
    if(b.id==='khannas')for(let i=0;i<6;i++)oval(c,-19+i*7,-5-4*Math.sin(i+time*3),9,7,'#697b90');
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      if(giant){oval(c,16,-19,10,14,b.body);oval(c,20,-8+swing*2,8,9,b.trim)}
      if(b.id==='abyadh'||b.id==='iblis')shape(c,b.trim,[[6,-18],[15,-37],[28,-42-swing],[25,-25],[18,-27],[13,-15]],b.body);
      oval(c,7,-2+side*swing,6,4,b.body);c.restore();
    }
    shape(c,b.body,[[-15,-29],[0,-34],[15,-29],[20,-3],[9,-6],[2,-2],[-5,-6],[-18,-3]],'#392c3d');
    oval(c,0,-32,giant?15:12,12,b.body);
    if(b.id==='dasim'||b.id==='khannas'){
      shape(c,b.trim,[[-12,-31],[-9,-41],[2,-47],[11,-37],[14,-30],[5,-23],[0,-19],[-7,-25]]);
      line(c,b.body,1.5,[[0,-41],[-2,-35],[2,-31],[0,-26]]);
    }else{
      for(const side of [-1,1]){c.save();c.scale(side,1);shape(c,b.trim,[[5,-39],[11,-42],[14,-50],[16,-40],[11,-34]]);c.restore()}
      shape(c,b.trim,[[-9,-18],[0,-22],[9,-18],[0,-11]]);
    }
    for(const side of [-1,1]){c.save();c.scale(side,1);shape(c,'#ffdf89',[[2,-32],[10,-35],[8,-30],[3,-29]]);c.restore()}
  });
}
function imp(c,e,time,position,scale){
  const stride=Math.sin(time*9+e.id),size=scale*(e.boss?1.65:1);
  sprite(c,...position,size,()=>{
    oval(c,0,4,17,4,'#48584055');
    c.save();c.translate(0,-Math.abs(stride)*2);
    const outline='#512e43',skin=e.boss?'#9d4b7a':['#bc5455','#66639f','#4b927c','#aa6a37'][e.type];
    c.beginPath();c.moveTo(-7,-7);c.bezierCurveTo(-25,0,-27,-9,-23,-17+stride*2);
    c.strokeStyle=outline;c.lineWidth=3;c.stroke();
    shape(c,'#c45a58',[[-28,-15+stride*2],[-22,-23+stride*2],[-19,-13+stride*2]],outline);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);
      if(e.type===1)shape(c,'#c2b6e1',[[5,-31],[7,-40],[10,-32]]);if(e.type===3)oval(c,13,-12,5,6,'#cc9e55');shape(c,'#88485d',[[8,-11],[14,-25],[24,-29-stride*2],[22,-18],[17,-19],[15,-12],[11,-14]],outline);
      oval(c,6,-2+side*stride*2,5,5,outline);c.restore();
    }
    oval(c,0,-11,11,11,outline);oval(c,0,-12,9,10,skin);
    oval(c,1,-24,15,12,outline);oval(c,1,-25,13.5,10.5,skin);
    for(const side of [-1,1]){
      c.save();c.scale(side,1);c.beginPath();c.moveTo(5,-33);c.quadraticCurveTo(13,-36,14,-44);c.quadraticCurveTo(19,-31,11,-29);c.closePath();c.fillStyle='#ffcf83';c.fill();c.strokeStyle=outline;c.lineWidth=1.5;c.stroke();
      shape(c,'#ffe794',[[2,-25],[11,-29],[9,-23],[4,-22]]);
      oval(c,6,-25,1.3,2,'#482c39');c.restore();
    }
    shape(c,'#fff1c5',[[4,-18],[8,-19],[6,-15]]);
    c.restore();
    if(e.boss){c.fillStyle='#492346';c.font='bold 9px sans-serif';c.textAlign='center';c.fillText('IBLIS ABYADH',0,-54)}
    if(e.hp<e.max){rect(c,-14,-50,28,3,outline);rect(c,-14,-50,28*e.hp/e.max,3,'#97e9a6')}
    if(e.slow>0)oval(c,0,4,17,2,'#83e7ed');
  });
}
export function cloud(c,e,time,position=[e.x,road(e.x)],scale=1){if(e.boss&&e.profile){
  const [x,y]=position, k=scale*(e.profile.id==='khinzab'?1.95:1.65);
  drawBoss(c,e.profile,x,y,k,time);
  sprite(c,x,y,k,()=>{rect(c,-19,-57,38,3,'#5a4541');rect(c,-19,-57,38*Math.max(0,e.hp/e.max),3,'#ffd676');c.textAlign='center';c.fillStyle='#392b3d';c.font='bold 8px sans-serif';c.fillText(e.profile.name,0,-60)});
  return;
}if(e.horned||e.boss){imp(c,e,time,position,scale);return}sprite(c,position[0],position[1]+Math.sin(time*4+e.id)*3,scale*(e.boss?1.8:1),()=>{oval(c,1,6,16,5,'#77725466');if(e.boss){c.fillStyle='#492346';c.font='bold 9px sans-serif';c.textAlign='center';c.fillText('IBLIS ABYADH',0,-41)}const col=e.boss?'#753f72':['#494659','#624659','#464257','#315950'][e.type];for(let i=0;i<4;i++)oval(c,-18+i*8,-5-i%2*5,8+i,8+i,col);oval(c,-2,-14,14,13,col);oval(c,-6,-20,7,3,'#ffffff24');for(const x of [-3,8]){oval(c,x,-10,3,4,'#ffefc7');oval(c,x+1,-10,1.3,2,'#3c3545')}if(e.type===2)dome(c,0,-27,8,'#ca9f52');if(e.slow>0)oval(c,0,5,17,2,'#83e7ed');if(e.hp<e.max){rect(c,-14,-36,28,3,'#625d50');rect(c,-14,-36,28*e.hp/e.max,3,'#97e9a6')}})}

// Miniature courtyard illustrations for the three chapter cards.
export function stageArt(c,index){
  c.save();c.scale(2,2);
  const palettes=[['#7ac8c1','#f9efbd','#7da998','#396e5b'],['#eead78','#fff1bc','#bc9673','#705b51'],['#335c76','#94b7ad','#698699','#374e66']];
  const [sky,horizon,hills,shade]=palettes[index];
  const light=c.createLinearGradient(0,0,0,145);
  light.addColorStop(0,sky);light.addColorStop(1,horizon);
  rect(c,0,0,270,145,light);
  oval(c,202,36,20,20,'#ffedab');if(index===2)oval(c,210,29,18,18,'#537788');
  for(let i=0;i<8;i++){const x=11+i*38;oval(c,x,116-(i%3)*6,39,22,hills)}
  for(let i=0;i<6;i++){const x=i*57-7,y=98+(i%3)*6;rect(c,x-11,y,22,34,hills);dome(c,x,y,12,hills)}
  rect(c,0,124,270,21,shade);
  if(index===0){palace(c,139,136,.79);palm(c,39,131,.72);palm(c,244,139,.96)}
  if(index===1){for(const x of [40,225]){rect(c,x-8,56,16,81,'#e8cb9d');dome(c,x,56,11,'#678e83');arch(c,x,82,7,19,shade)}palace(c,129,138,.67);tree(c,178,143,.72)}
  if(index===2){palace(c,158,137,.7);palm(c,32,140,.86);tower(c,72,142,0,.77);for(let i=0;i<14;i++)oval(c,(i*53)%270,10+i*7%60,1.1,1.1,'#ffefbc')}
  c.restore();
}

export function portraitGarden(c,h,project,chapter=0){const palette=gardens[chapter];
  seed=77;
  const lawn=c.createLinearGradient(0,0,0,h);
  lawn.addColorStop(0,palette[3]);lawn.addColorStop(1,palette[4]);
  rect(c,0,0,400,h,lawn);
  for(let i=0;i<h*1.6;i++)oval(c,rnd()*400,rnd()*h,1+rnd()*1.8,1,'#deebb18c');
  rect(c,0,0,400,35,'#e6d4aa');
  for(let x=4;x<420;x+=23)arch(c,x,31,14,22,'#a5b49b');
  for(let i=0;i<15;i++)tree(c,i*32,41+(i%3)*3,.48);
  const path=[];
  for(let x=-50;x<=952;x+=4)path.push(project(x,road(x)));
  for(const [col,w] of [['#8da06b',32],['#c2a880',28],['#f3ddb4',24]])line(c,col,w,path);
  for(let x=0;x<945;x+=30){
    const [a,b]=project(x,road(x)),[u,v]=project(x+1,road(x+1));
    const length=Math.hypot(v-b,u-a),dx=(v-b)*11/length,dy=(a-u)*11/length;
    line(c,'#d6bd92',1,[[a-dx,b-dy],[a+dx,b+dy]]);
  }
  for(let y=100;y<h+25;y+=90){landmark(c,24+rnd()*18,y,.81,chapter);landmark(c,369+rnd()*12,y+22,.66,chapter)}
  for(let i=0;i<60;i++){const x=rnd()<.5?55+rnd()*40:342+rnd()*26,y=55+rnd()*(h-55);oval(c,x,y,3,2,'#f8cf87');oval(c,x+4,y+2,2,1.6,'#fff0bf')}
  const [gx,gy]=project(948,road(948));palace(c,gx,gy,.53);
  for(const pad of pads){const [x,y]=project(...pad);oval(c,x,y+2,17,9,'#a0986c');oval(c,x,y,16,8,'#ffedc3');oval(c,x,y-1,12,5,'#dcc99a');line(c,'#897e56',2,[[x-4,y-1],[x+4,y-1]]);line(c,'#897e56',2,[[x,y-4],[x,y+2]])}
}

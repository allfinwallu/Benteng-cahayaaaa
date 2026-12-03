// Low-resolution procedural light pass. The Canvas garden remains usable without WebGL.
let pass;
export function meadowLight(c,w,h,heading=0,x=0,z=0,skyline=0){
 if(pass===undefined){
  pass=null;
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=144;
  const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false});
  if(gl){
   const program=gl.createProgram();
   for(const [type,source] of [[gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'],[gl.FRAGMENT_SHADER,`precision mediump float;
   uniform vec4 camera;
   void main(){
    vec2 uv=gl_FragCoord.xy/vec2(256.,144.);
    float y=1.-uv.y-camera.w;
    if(y<0.){gl_FragColor=vec4(1.,.90,.65,.11*exp(y*9.));return;}
    vec2 p=camera.w>0.?vec2((uv.x-.5),1.)/max(y,.035):uv*7.;
    float cs=cos(camera.z),sn=sin(camera.z);
    p=mat2(cs,sn,-sn,cs)*p+camera.xy;
    float light=.5+.5*sin(p.x*2.+sin(p.y*1.6))*cos(p.y*2.7);
    gl_FragColor=vec4(mix(vec3(.10,.34,.22),vec3(1.,.92,.54),light),.14);
   }`]]){
    const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);gl.attachShader(program,shader);
   }
   gl.linkProgram(program);
   if(gl.getProgramParameter(program,gl.LINK_STATUS)){
    gl.useProgram(program);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    const p=gl.getAttribLocation(program,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0);
    pass={gl,canvas,u:gl.getUniformLocation(program,'camera')};
   }
  }
 }
 if(!pass||pass.gl.isContextLost())return;
 const {gl,canvas,u}=pass;gl.uniform4f(u,x*.012,z*.012,heading,skyline);gl.drawArrays(gl.TRIANGLES,0,3);
 c.drawImage(canvas,0,0,w,h);
}

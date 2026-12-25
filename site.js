(() => { 'use strict'
;
const pages=[{"id":"peaks","pos":[0.102,0.367,0.09,0.335]},{"id":"origin","pos":[0.561,0.535,0.143,0.215]},{"id":"engineering","pos":[0.094,0.405,0.084,0.699]},{"id":"modelportal","pos":[0.555,0.51,0.123,0.221]},{"id":"fusolar","pos":[0.093,0.446,0.082,0.7]},{"id":"research","pos":[0.563,0.57,0.14,0.218]},{"id":"bio","pos":[0.098,0.44,0.079,0.709]},{"id":"manufacturing","pos":[0.589,0.485,0.17,0.244]},{"id":"vordia","pos":[0.092,0.508,0.081,0.708]},{"id":"summit","pos":[0.5,0.35,0.5,0.324]}]
;
const claim={"brand":"Depsilon","status":"official","zh":"从极小处，向最高处。","en":"From the infinitesimal to the summit.","zhName":"从极小处，向最高处","usage":"长期品牌主张"}
;
const labels={"en":{"enter":"Scroll","back":"Back to the start","change":"中文","aria":"切换至中文","description":"Depsilon brings AI research, engineering and design together. Explore our work in software, science, wearable technology and everyday objects."},"zh":{"enter":"往下看","back":"回到开头","change":"English","aria":"Switch to English","description":"Depsilon 研究人工智能，也做产品设计。这里有我们在工程软件、生命科学、智能制造和日常用品设计上的一些尝试。"}}
;
// The horizontal plane is XZ. Cameras use a real perspective projection.
const PI=Math.PI,rad=PI/180,{sin,cos,exp,abs,max,min,sqrt,hypot,pow}=Math
const mix=(a,b,t)=>a+(b-a)*t,clamp=(x,a=0,b=1)=>max(a,min(b,x)),ss=t=>t*t*(3-2*t),smo=(a,b,t)=>ss(clamp((t-a)/(b-a)))
function rand(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const rand1=rand(871),lut=Float32Array.from({length:256*256},()=>2*rand1()-1)
function noise(x,z){
 const j=Math.floor(x),i=Math.floor(z),u=ss(x-j),v=ss(z-i),a=(i&255)<<8,b=((i+1)&255)<<8,c=j&255,d=(j+1)&255
 return mix(mix(lut[a+c],lut[a+d],u),mix(lut[b+c],lut[b+d],u),v)
}
let peaks=[ // x,z,elevation,axis,width,depth,azimuth,scale
[5.4,7.6,5.94, .27,4.8,3.2,-4,1.0],
[-3.6,9.3,5.0,-.71,4.2,3.6,44,1],
[-9,1.4,4.98, .15,4.3,3.3,88,1],
[-6.5,-7.7,6.34,.1,4.9,4.3,134,1],
[2.3,-10.6,5.75,-.5,3.7,4.5,191,1],
[10.2,-5.4,5.48,.7,4.1,3.9,236,1],
[13.2,-1.42,5.37,-.34,3.45,3.25,270,1],
[11.4,2.6,5.63,-1.04,4.6,3.4,303,1]]
const ranges=peaks.map(a=>a.slice(0,6))
function sat(i,offset,away,h,k=2.6){
 let [x,z,,,,,w]=peaks[i],a=w*rad
 ranges.push([x+cos(a)*offset+sin(a)*away,z-sin(a)*offset+cos(a)*away,h,a,k,2.65])
}
sat(1,4.52,0,5.09,3.3);sat(2,-1.36,-1.1,4.7)
sat(1,-1.88,-.7,4.58);sat(0,1.37,-.56,5.23);sat(3,-1.67,-.7,5.7)
sat(4,1.55,.36,4.8);sat(5,-1.92,-.4,4.1);sat(7,1.7,-1.1,4.73)
let sr=rand(52812)
for(let j=0;j<48;j++){
 const a=sr()*PI*2,d=sr()*11+14.8
 ranges.push([cos(a)*d,sin(a)*d,1.4+sr()*2.3,a+.4,3+sr()*3,1.8+sr()*1.9])
}
for(let j=0;j<96;j++){
 const a=sr()*PI*2,d=sr()*42+25
 ranges.push([cos(a)*d,sin(a)*d,2+sr()*5,a,5+sr()*3.5,2+sr()*5])
}
const rm=ranges.map(([x,z,h,a,w,d])=>({x,z,h,c:cos(a),s:sin(a),w,d}))
function height(x,z){
 let wx=x+.49*noise(x*.57,z*.57)+.18*noise(x*1.3,z*1.3),wz=z+.49*noise(x*.65-47,z*.65)+.18*noise(x*1.4-47,z*1.4)
 let h=.16,edge=0
 for(let j=0;j<rm.length;j++){
  let f=rm[j],dx=x-f.x,dz=z-f.z
  if(abs(dx)>f.w*2.6+2 || abs(dz)>f.d*2.6+2)continue
  let r=dx*dx+dz*dz,k=min(1,r*.29),p=dx+(wx-x)*k,q=dz+(wz-z)*k,u=(f.c*p-f.s*q)/f.w,v=(f.s*p+f.c*q)/f.d
  let l=sqrt(u*u+v*v)+.12*abs(u*v)
  if(l>2.0)continue;let elevation=f.h*max(0,1-l*.7+.10*l*l)
  if(elevation>h){h=elevation;edge=r}
 }
 let rugged=0,A=.66,F=.38
 for(let i=0;i<6;i++){
 const r=abs(noise(F*wx+13.8,F*wz-81.23))
 rugged+=A*(.31-r);F*=2.13;A*=.53
 }
 const fine=(rugged*1.26+.25*noise(wx*1.3,wz*1.3)+.155*noise(wx*3.1+38,wz*3.1))*smo(0,.74,edge)
 return h+fine+.063*noise(10.6*x,10.6*z)*smo(0,.29,edge)+.12*noise(3*x,2*z)*smo(0,.65,edge)+.18*noise(x*.19+3,z*.19)*smo(0,3,edge)
}
function world(){
 const grid=[]
 for(let i=-334;i<=334;i++){let t=max(0,abs(i)-214);grid.push(i*.07+Math.sign(i)*t*t*.0032)}
 const n=grid.length,pos=new Float32Array(n*n*3),idx=new Uint32Array((n-1)*(n-1)*6)
 let k=0,m=0
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  let a=j*n+i,x=grid[i],z=grid[j]
  pos[k++]=x;pos[k++]=height(x,z);pos[k++]=z
  if(i<n-1&&j<n-1){idx[m++]=a;idx[m++]=a+n;idx[m++]=a+1;idx[m++]=a+1;idx[m++]=a+n;idx[m++]=a+n+1}
 }
 return {pos,idx}
}
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k],cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x],unit=a=>mul(a,1/hypot(...a))
const around=([x,y,z],a)=>[cos(a)*x+sin(a)*z,y,-sin(a)*x+cos(a)*z]
function solidModel(i,build){
 let lines=[],tris=[],[x,z,h,,,,yaw,size]=peaks[i]
 let loc=p=>add([x,h,z],around(mul(p,size),yaw*rad))
 const g={
 line(points,w=1,ink=1){let a=loc(points[0]);for(let j=1;j<points.length;j++){let b=loc(points[j]);lines.push(...a,...b,w,ink);a=b}},
 face(points){let a=loc(points[0]);for(let j=2;j<points.length;j++)tris.push(...a,...loc(points[j-1]),...loc(points[j]))}
 }
 build(g);return {lines:new Float32Array(lines),tris:new Float32Array(tris)}
}

;
function renderer(canvas,objects){
const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,preserveDrawingBuffer:false})
if(!gl)throw Error('WebGL2')
const project=`uniform vec3 eye,right,up,front;
uniform vec2 shift,mag,res;
vec4 project(vec3 v){
 vec3 d=v-eye;
 float z=dot(d,front);
 return vec4(vec2(dot(d,right),dot(d,up))*mag+shift*z,1.004008*z-.400802,z);
}`
function shader(type,s){
 let sh=gl.createShader(type);gl.shaderSource(sh,'#version 300 es\nprecision highp float;\n'+s)
 gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh))
 return sh
}
function pipeline(v,f){
 let p=gl.createProgram()
 gl.attachShader(p,shader(gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,f))
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p))
 let u={};for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){let name=gl.getActiveUniform(p,i).name;u[name]=gl.getUniformLocation(p,name)}
 return (params)=>{gl.useProgram(p);for(const key in u){let x=params[key];if(typeof x==='number')gl.uniform1f(u[key],x);else if(x)gl['uniform'+x.length+'fv'](u[key],x)}return u}
}
const terrain=pipeline(project+`
layout(location=0)in vec3 pos;
out vec3 world;
void main(){world=pos;gl_Position=project(pos);}`,`
in vec3 world;
out vec4 outColor;
uniform float dd,ratio;
uniform vec3 eye;
float rule(float a,float w){
 float b=max(fwidth(a),.00001);
 float d=abs(fract(a-.5)-.5)/b;
 return (1.-smoothstep(max(0.,.5*w-.52),.5*w+.52,d))*min(1.,w)*(1.-smoothstep(.22,.58,b));
}
void main(){
 float d=length(world-eye);
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 float glancing=abs(dot(normalize(world-eye),n));
 float side=clamp(.58+dot(n,normalize(vec3(.52,0.,.4)))*.5,.22,1.);
 vec2 grid=(world.xz+vec2(.66,.28)*world.y+vec2(.08*sin(world.z*1.3),.11*sin(world.x*1.5)))*5.93;
 float scale=ratio;
 float a=rule(grid.x,.87*scale)*.68;
 float b=rule(grid.y,.78*scale)*.56;
 float iso=rule((world.y+.025*world.x)*10.,.73*scale)*.42;
 float c=rule(grid.x*.3333,.95*scale)*.27;
 float e=rule(grid.y*.3333,.93*scale)*.22;
 float l=1.-(1.-a)*(1.-b)*(1.-iso);
 l=max(l,max(c,e))*(.54+side*.54);
 l+=.113*side*side+.12*(1.-glancing)*(1.-glancing);
 float depth=1.-smoothstep(dd*.72+1.,dd*1.22+6.,d);
 float nearRidge=.6*(1.-smoothstep(.05,.24,glancing))*(.25+side*.75);
 l=max(l,nearRidge);
 float vis=mix(.177,.928,depth)*(1.-smoothstep(42.,72.,d));
 outColor=vec4(l*vis,vis,0.,1.);
}`)
const vert=`out vec2 uv;
void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=q;gl_Position=vec4(q*2.-1.,0,1);}`
const wash=pipeline(vert,`
in vec2 uv;out vec4 outColor;
uniform highp sampler2D paint;
uniform highp sampler2D zbuf;
uniform vec2 res;
uniform float ratio,dd;
uniform vec4 haze;uniform float calm;
const vec3 paper=vec3(243.,243.,239.)/255.;
const vec3 ink=vec3(25.,35.,42.)/255.;
float dist(vec2 p){float z=texture(zbuf,p).x;return .200401/(1.002004-z);}
void main(){
 vec2 data=texture(paint,uv).xy;
 float d=dist(uv), b=0.;
 vec2 h=vec2(max(ratio,1.)*.86)/res;
 float x=dist(uv+vec2(h.x,0.)),xx=dist(uv-vec2(h.x,0.)),y=dist(uv+vec2(0,h.y)),yy=dist(uv-vec2(0,h.y));
 float amount=max(max(x,xx),max(y,yy))-d;
 b=smoothstep(.014*d,.075*d,amount);
 float l=max(data.x, b*data.y*.9);
 float fog=smoothstep(.64,1.4,length((uv-vec2(haze.x,1.-haze.y))/max(haze.zw,vec2(.001))));
 l*=mix(1.,mix(.028,1.,fog),calm);
 outColor=vec4(mix(paper,ink,clamp(l,0.,1.)),1.);
}`)
const face=pipeline(project+`
layout(location=0)in vec3 pos;
void main(){gl_Position=project(pos);}`,`out vec4 frag;uniform float visibility;
void main(){frag=vec4(vec3(243.,243.,239.)/255.,visibility);}`)
const line=pipeline(project+`
layout(location=0)in vec3 start;layout(location=1)in vec3 finish;layout(location=2)in vec2 weight;
uniform float ratio;out float alpha;out float thick;out float side;
void main(){
 vec4 a=project(start),b=project(finish);
 vec2 tang=normalize((b.xy/b.w-a.xy/a.w)*res+vec2(.000001)),normal=vec2(tang.y,-tang.x);
 float j=float(gl_VertexID/2),s=float((gl_VertexID%2)*2-1);
 vec4 v=mix(a,b,j);
 thick=weight.x*ratio*.5;
 side=s*(thick+.66);
 v.xy+=2.*(normal*side+tang*(j-.5)*1.)/res*v.w;
 v.z-=.000025*v.w;
 gl_Position=v;
 alpha=weight.y;
}`,`in float alpha;in float thick;in float side;
out vec4 frag;uniform float visibility;
void main(){
 float cov=clamp(thick+.54-abs(side),0.,1.);
 frag=vec4(vec3(25.,35.,42.)/255.,alpha*cov*visibility);
}`)
function geom(data,attr,idx){
 let vao=gl.createVertexArray();gl.bindVertexArray(vao)
 let buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW)
 let k=0;attr.forEach((n,i)=>{
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,attr.length>1?32:0,k)
  if(attr.length>1)gl.vertexAttribDivisor(i,1)
  k+=n*4
 })
 if(idx){let el=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,el);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW)}
 gl.bindVertexArray(null)
 return {vao,n:idx?idx.length:data.length/(attr.length>1?8:3)}
}
let w=world(),land=geom(w.pos,[3],w.idx);w=null
const models=objects.map((builder,i)=>{const obj=solidModel(i,builder);return [geom(obj.tris,[3]),geom(obj.lines,[3,3,2])]})
let result=gl.createFramebuffer(),composite=gl.createRenderbuffer(),fb=gl.createFramebuffer(),color=gl.createTexture(),depth=gl.createTexture(),W,H
function resize(){
 W=canvas.width;H=canvas.height
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
 for(let [t,z] of [[color,0],[depth,1]]){
  gl.bindTexture(gl.TEXTURE_2D,t)
  gl.texImage2D(gl.TEXTURE_2D,0,z?gl.DEPTH_COMPONENT24:gl.RGBA8,W,H,0,z?gl.DEPTH_COMPONENT:gl.RGBA,z?gl.UNSIGNED_INT:gl.UNSIGNED_BYTE,null)
  for(let key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,key,gl.NEAREST)
  for(let key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,z?gl.DEPTH_ATTACHMENT:gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0)
 }
 if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('Framebuffer')
 gl.bindFramebuffer(gl.FRAMEBUFFER,result)
 gl.bindRenderbuffer(gl.RENDERBUFFER,composite)
 gl.renderbufferStorage(gl.RENDERBUFFER,gl.RGBA8,W,H)
 gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,composite)
 gl.viewport(0,0,W,H)
}
return function draw(c){
 if(W!==canvas.width||H!==canvas.height)resize()
 let {target,dist,az,tilt,fov,ax,ay,id,visibility,haze}=c
 let a=az*rad,p=tilt*rad,front=[-sin(a)*cos(p),-sin(p),-cos(a)*cos(p)],right=[cos(a),0,-sin(a)],up=cross(right,front),eye=sub(target,mul(front,dist))
 let sy=1/Math.tan(fov*rad*.5),mag=[sy*H/W,sy],res=[W,H]
 let ratio=(H/canvas.clientHeight)*clamp(canvas.clientWidth/1480,.76,1.48)
 const u={calm:c.calm,front,right,up,eye,res,mag,shift:[ax*2-1,1-ay*2],ratio,dd:dist,haze,visibility}
 gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL)
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
 terrain(u);gl.bindVertexArray(land.vao);gl.drawElements(gl.TRIANGLES,land.n,gl.UNSIGNED_INT,0)
 gl.bindFramebuffer(gl.FRAMEBUFFER,result);gl.disable(gl.DEPTH_TEST)
 gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,null,0)
 gl.bindVertexArray(null)
 let uniforms=wash(u)
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,color);gl.uniform1i(uniforms.paint,0)
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,depth);gl.uniform1i(uniforms.zbuf,1)
 gl.drawArrays(gl.TRIANGLES,0,3)
 gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,null)
 if(visibility>.001&&id>=0){
  let [mesh,lines]=models[id]
  gl.enable(gl.DEPTH_TEST)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depth,0)
  gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
  gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.8,2)
  face(u);gl.bindVertexArray(mesh.vao);gl.drawArrays(gl.TRIANGLES,0,mesh.n)
  gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(false)
  line({...u,ratio:ratio*clamp(5.8/dist,.74,1.12)});gl.bindVertexArray(lines.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,lines.n)
  gl.bindVertexArray(null)
 }
 gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null)
 gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST)
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null)
}
}

;
const pre=[
 // focus x,h,z  size  orbit, pitch, fov, anchor
 [5.4,5.94,7.6,17, -25,5,34,.672,.535],
 [5.4,5.94,7.6,9,-13,9,34,.622,.34],
 [-1,4,7.5,18,19,25,35,.5,.54],
 [-8,3.6,4,12,66,8,37,.48,.59],
 [-9,4.6,-1.36,12,109,60,39,.5,.45],
 [-4,5.7,-9,13,165,6,37,.46,.56],
 [5.9,3.35,-8,13,212,20,42,.5,.51],
 [11.35,4.55,-3.56,11,253,36,42,.5,.52],
 [12.1,5.02,.6,14,286,15,38,.46,.55],
 [7.7,5.5,6,19,336,17,34,.57,.59],
 [0,5,0,39,357,19,33,.5,.61]]
const lastFrame=2*(pages.length-1)
// Per-subject framing stays with the drawing as it moves to a new peak.
// Distance, desktop anchor, portrait anchor X.
const framing={
 origin:[5.58,.25,.621,.448],engineering:[10.63,.702,.548,.525],
 modelportal:[6.64,.265,.647,.465],fusolar:[6.45,.718,.671,.51],
 research:[6.28,.272,.636,.415],bio:[6.18,.73,.668,.525],
 manufacturing:[6.27,.274,.686,.411],vordia:[6.45,.732,.66,.536]
}
function camera(k,aspect=1.6){
 const portrait=aspect<1.09,shot=k%2===0&&k!==0&&k!==lastFrame
 if(!shot){
  let [x,h,z,dist,az,tilt,fov,ax,ay]=pre[k===0?0:(k===lastFrame?pre.length-1:(k+1)/2)]
  if(portrait){
   fov=k===0?42:k===lastFrame?40:48
   ax=k===0?.675:k===1?.57:.5
   ay=k===0?.578:k===lastFrame?.668:ay
   if(k===0||k===lastFrame)dist*=1.07
  }else if(k===0){ax=.71;ay=.454;tilt=6.3}
  else if(k===lastFrame){ay=.701;dist=36}
  let haze=k===0?[.267,.355,portrait?.69:.292,.26]:k===lastFrame?[.5,.301,portrait?.74:.41,.244]:[.5,-1,.001,.001]
  return {target:[x,h,z],dist,az,tilt,fov,ax,ay,haze,id:-1,visibility:0}
 }
 let i=k/2-1,[x,z,h,,,,a]=peaks[i],onLeft=i%2===1
 const delta=i===1?around([2.26,.15,0],a*rad):[0,.03,0]
 const id=pages[i+1].id
 let [dist,ax,ay,mobileX]=framing[id]
 let az=a+(i===1?-15:0),tilt=i===1?12:8,fov=34
 const pos=pages[i+1].pos
 let haze=[pos[0]+.163,pos[1],.293,.273]
 if(portrait){
  ax=mobileX;ay=onLeft?(i===1?.393:.515):.751
  fov=40
  dist=max(i===1?10.7:onLeft?8.45:8.21,(i===1?8.52:4.1)/aspect)
  if(i===1){az-=12;tilt=18}
  if(aspect>.73&&onLeft&&i!==1)ay=.528
  haze=[.493,pos[3],.81,.211]
 }else{
  dist*=max(1,1.515/aspect)
  if(aspect>2.15)ax=mix(.5,ax,2.15/aspect)
 }
 return{target:add([x,h,z],delta),dist,az,tilt,fov,ax,ay,id:i,visibility:1,haze}
}
// Ease into each chapter. Retain angular velocity on the intermediate passes.
function fly(q,aspect){
 let lo=min(lastFrame-1,Math.floor(q)),hi=lo+1,t=q-lo,A=camera(lo,aspect),B=camera(hi,aspect)
 let u=ss(t),v=t*t*(t-1),w=t*(1-t)*(1-t)
 const phase=lo%2===0?t:1-t
 let close=lo%2===0?A:B
 const out={id:close.id,visibility:close.id<0?0:1-smo(.255,aspect<1.09?.57:.713,phase)}
 for(let k of ['dist','az','tilt','fov','ax','ay'])out[k]=mix(A[k],B[k],u)
 let before=lo%2?camera(lo-1,aspect):null,after=hi%2?camera(hi+1,aspect):null
 out.az+=.44*((before?w*(B.az-before.az):0)+(after?v*(after.az-A.az):0))
 // Hold the bearing on the summit early in a pullback.
 const hold=aspect<1.09?.39:((['modelportal','fusolar','research','bio','manufacturing','vordia'].includes(pages[close.id+1].id)&&lo%2===1)?.369:.125+.14*clamp((1.55-aspect)/.43)),d=clamp((phase-hold)/(1-hold)),s=lo%2===0?d:1-d
 const p=ss(s),m=s*s*(s-1),n=s*(1-s)*(1-s)
 out.target=A.target.map((x,i)=>mix(x,B.target[i],p)+.31*((before?n*(B.target[i]-before.target[i]):0)+(after?m*(after.target[i]-A.target[i]):0)))
 out.haze=close.haze.slice()
 out.calm=1-smo(.18,.59,phase)
 return out
}

;
function bridge(g) {
  const span=4.52, left=.835, right=span-left, deck=.18, rail=.204, rope=.224;
  const line=(pts,w=1,ink=.96)=>g.line(pts,w,ink);
  const edge=(a,b,w,ink)=>line([a,b],w,ink);
  const loop=(p,w,ink)=>line([...p,p[0]],w,ink);
  const lerp=(a,b,t)=>a+(b-a)*t;
  // Four bevels give each concrete pier a narrow light-catching arris.
  function pier(x,levels,bevel=.014,w=1.27){
    const rings=levels.map(([y,z,a,b])=>[
      [-a+bevel,b],[a-bevel,b],[a,b-bevel],[a,-b+bevel],
      [a-bevel,-b],[-a+bevel,-b],[-a,-b+bevel],[-a,b-bevel]
    ].map(([u,v])=>[x+u,y,z+v]));
    g.face(rings[0]);g.face(rings[rings.length-1]);
    rings.forEach((r,i)=>{
      loop(r,i&&i<rings.length-1?.85:w,.96);
      if(!i)return;
      const p=rings[i-1];
      for(let j=0;j<8;j++){const k=(j+1)%8;g.face([p[j],p[k],r[k],r[j]])}
    });
    for(let j=0;j<8;j++)line(rings.map(R=>R[j]),[0,1,4,5].includes(j)?.7:w,[0,1,4,5].includes(j)?.72:1);
  }
  function block(x0,x1,y0,y1,z0,z1,w=1,ink=.96){
    const P=[z0,z1].map(z=>[[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]]);
    const [B,F]=P;
    for(const r of P){g.face(r);loop(r,w,ink)}
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      g.face([F[j],F[k],B[k],B[j]]);
      edge(F[j],B[j],w,ink);
    }
  }
  // Portal frames span the deck. Their two legs flare into a shared rock footing.
  for(const x of [left,right]){
    pier(x,[[-2.03,0,.158,.365],[-1.28,0,.151,.35],[-1.22,0,.117,.322]],.033);
    pier(x,[[-1.22,0,.116,.32],[-.605,0,.103,.31],[-.565,0,.116,.328],[-.497,0,.116,.328]],.022);
    for(const sign of [-1,1]){
      const s=z=>sign*z;
      pier(x,[[-.5,s(.23),.076,.076],[-.035,s(.231),.061,.065]],.014);
      pier(x,[[.024,s(.246),.057,.047],[.229,s(.244),.053,.041],[.965,s(.227),.044,.036],[1.129,s(.224),.043,.034]],.01,1.4);
      pier(x,[[1.129,s(.224),.052,.044],[1.169,s(.224),.052,.044],[1.19,s(.224),.038,.035]],.009,1.1);
      // A tapered recessed panel follows the inner profile of the leg.
      for(const dir of [-1,1]){
        const t=dir*.016;
        edge([x+t,.265,s(.284)],[x+t,.941,s(.264)],.66,.63);
      }
    }
    pier(x,[[-.048,0,.102,.325],[.016,0,.102,.325],[.038,0,.088,.312]],.016);
    for(const [h,H] of [[.702,.055],[1.032,.067]]){
      block(x-.032,x+.032,h,h+H,-.23,.23,1.04);
      for(const sign of [-1,1]){
        const z=sign*.203;
        const a=[[x-.028,h,z],[x-.028,h-.074,z],[x-.028,h,z-sign*.083]];
        const b=a.map(([x,y,z])=>[x+.056,y,z]);
        g.face(a);g.face(b);
        for(let j=0;j<3;j++){
          const k=(j+1)%3;
          g.face([a[j],a[k],b[k],b[j]]);
        }
        edge(a[1],a[2],.89);edge(b[1],b[2],.89);
      }
    }
  }
  // Anchorage blocks are keyed into each summit, including the higher east bank.
  for(const dir of [1,-1]){
    const x=dir>0?0:span, h=dir>0?-.66:-.55;
    pier(x,[[h,0,.115,.28],[.055,0,.106,.268],[.127,0,.086,.25],[.155,0,.086,.25]],.019);
    for(const side of [-1,1]){
      const z=side*rope;
      pier(x,[[.124,z,.078,.053],[.212,z,.078,.053],[.281,z,.046,.046]],.008,1.04);
    }
  }
  // Road slab, expansion joints and the narrow edge curb on either side.
  block(-.085,span+.085,.15,deck,-rail,rail,1.29);
  for(const z of [-.163,.163])edge([-.08,deck,z],[span+.08,deck,z],.88,.76);
  for(const x of [left,right])edge([x,deck,-.2],[x,deck,.2],.63,.55);
  for(let j=0;j<25;j++){
    const x=span*(j+.18)/25;
    edge([x,deck,0],[x+.098,deck,0],.92,.69);
  }
  // Deck modules share their panel points with the hangers. Each bay carries
  // an open Warren truss and a fine rail, to keep the valley visible through it.
  const bays=[[0,left,6],[left,right,20],[right,span,6]];
  for(const sign of [-1,1]){
    const z=sign*rail, c=sign*rope;
    block(0,span,.029,.045,z-.011,z+.011,1.01);
    edge([0,.221,z],[span,.221,z],1.03,.93);
    for(const [a,b,n] of bays) {
      for(let i=0;i<n;i++) {
        const x=lerp(a,b,i/n), x1=lerp(a,b,(i+1)/n), m=(x+x1)/2;
        line([[x,.15,z],[m,.045,z],[x1,.15,z]],1.02,.96);
        edge([x,deck,z],[x,.221,z],.87,.93);
        edge([m,deck,z],[m,.221,z],.69,.74);
        if(i>0){
          edge([x,.15,z],[x,.045,z],.69,.77);
          edge([x,.15,z],[x,.15,c],.98);
        }
      }
    }
    edge([span,deck,z],[span,.221,z],.87,.94);
    // Uniform vertical loading gives a parabolic main cable. The approach
    // cables use shallower parabolas, tangent to each anchor saddle.
    for(const [a,b,n] of bays) {
      const mid=a===left, rising=a===0;
      function cable(t){
        if(mid)return .464+.702*(2*t-1)**2;
        const u=rising?t:1-t;
        return .252+.624*u+.29*u*u;
      }
      const upper=[],lower=[];
      for(let j=0;j<=n*4;j++){
        const t=j/(n*4), x=lerp(a,b,t), y=cable(t);
        upper.push([x,y+.006,c]);lower.push([x,y-.006,c]);
        if(j)g.face([upper[j-1],upper[j],lower[j],lower[j-1]]);
        if(j&&j%4===0&&j<n*4){
          const p=[x,y-.006,c];
          edge(p,[x,.15,c],sign===1?1.12:.95,sign===1?.97:.85);
          edge([x-.009,y-.017,c],[x+.009,y-.017,c],.97,.93);
        }
      }
      line(upper,1.53,1);line(lower,1.11,.97);
    }
  }
  for(let i=1;i<20;i++){
    const x=lerp(left,right,i/20);
    edge([x,.034,-rail],[x,.034,rail],.79,.77);
  }
}

;
// ModelPortal R11 B. The two outlines use the supplied logo's 28-unit grid.
// A separate square on the right foot translates the accent into ruled ink.
function portal(g) {
  const angle=-.245, scale=.072, half=3.4
  const point=(x,y,z)=>add([0,.105,0],around([(x-14)*scale,(27-y)*scale,z*scale],angle))
  const rail=(a,b,width=1,opacity=1)=>g.line([a,b],width,opacity)
  const close=(ring,w,a)=>g.line([...ring,ring[0]],w,a)
  const board=[[1,2],[12.75,8.5],[12.75,10.75],[8,13.5],[8,27],[1,27]]
  for(const mirror of [false,true]){
    const v=(x,y,z)=>point(mirror?28-x:x,y,z)
    const outline=z=>board.map(([x,y])=>v(x,y,z))
    const front=outline(half),back=outline(-half)
    for(const face of [front,back]){
      const [a,b,c,d,e,f]=face
      g.face([a,b,c,d]);g.face([a,d,e,f])
      close(face,1.72,1)
    }
    for(let i=0;i<6;i++){
      const j=(i+1)%6
      g.face([front[i],back[i],back[j],front[j]])
      rail(front[i],back[i],1.36,.97)
    }
    // Stack of sections visible along the end grain and the two sloping faces.
    for(let k=1;k<14;k++){
      const z=mix(-half,half,k/14)
      close(outline(z),k%7===0?1.12:.78,k%7===0?.88:.52)
    }
    const rim=[[1.38,2.65],[12.37,8.73],[12.37,10.53],[7.62,13.28],[7.62,26.62],[1.38,26.62]]
    close(rim.map(([x,y])=>v(x,y,half)),.78,.66)
    if(mirror){
      rail(v(1,20,half),v(8,20,half),1.6,1)
      for(const edge of [1,8])rail(v(edge,20,half),v(edge,20,-half),1.35,.98)
      for(let k=1;k<28;k++){
        const d=k*6.24/14
        rail(v(1.38+max(0,d-6.24),20.38+min(d,6.24),half),
             v(1.38+min(d,6.24),20.38+max(0,d-6.24),half),.93,.88)
      }
    }
  }
}

;
function dish(g) {
  const { sin, cos, PI, hypot } = Math, tau = 2 * PI, rad = PI / 180
  const add = (a, b, t = 1) => a.map((v, i) => v + t * b[i])
  const sub = (a, b) => add(a, b, -1)
  const cross = ([a,b,c], [d,e,f]) => [b*f-c*e, c*d-a*f, a*e-b*d]
  const unit = v => v.map(n => n / hypot(...v))
  const line = (a, b, w = .9, k = 1) => g.line([a, b], w, k)
  const loop = (a, w, k) => g.line([...a, a[0]], w, k)
  const ring = (n, fn) => Array.from({length:n}, (_, i) => fn(i * tau / n))
  function band(a, b) {
    for (let i = 0, j = a.length - 1; i < a.length; j = i++)
      g.face([a[j], a[i], b[i], b[j]])
  }

  // The elevation axis is U. N points to the source. V = N × U.
  const az = 20 * rad, el = 50 * rad
  const Y = [0,1,0], U = [sin(az),0,cos(az)], P = [-cos(az),0,sin(az)]
  const N = add(add([0,0,0], P, cos(el)), Y, sin(el))
  const V = cross(N,U)
  const O = [0,.73,0], R = 1.115, sag = .268, F = R*R / (4*sag)
  const beam = h => add(O, N, h)
  const polar = (t,r,h) => add(add(beam(h),U, R*r*cos(t)),V, R*r*sin(t))
  const skin = (t,r) => polar(t,r, sag*r*r)
  const frame = (x,y,z) => add(add([0,y,0],U,x),P,z)
  function drum(a,b,ra,rb,n=20,l=4,w=1,k=.96) {
    const dir = unit(sub(b,a))
    const e1 = unit(cross(dir,Math.abs(dir[1]) > .96 ? P : Y)), e2 = cross(dir,e1)
    const at = (p,r) => ring(n,t=>add(add(p,e1,cos(t)*r),e2,sin(t)*r))
    const lo = at(a,ra), hi = at(b,rb)
    g.face([...lo].reverse())
    g.face(hi)
    band(lo,hi)
    loop(lo,w,k)
    loop(hi,w,k)
    for (let j=0; j<l; ++j) {
      const i = Math.floor(j*n/l)
      line(lo[i],hi[i],w*.85,k)
    }
  }
  function spar(a,b,r=.012,w=.93) {
    const d = unit(sub(b,a)), e = unit(cross(d,[0,.15,1])), f = cross(d,e)
    const at = p => ring(4,t=>add(add(p,e,r*cos(t)),f,r*sin(t)))
    const al = at(a), bl = at(b)
    band(al,bl)
    line(al[0],bl[0],w)
    line(al[2],bl[2],w)
  }

  // 32 radial panel divisions. Concentric courses share their vertices.
  const S = 96, levels = [.066,.14,.22,.31,.41,.52,.635,.755,.875,1]
  let last
  const rails = Array.from({length:32},()=>[])
  levels.forEach((r,j)=>{
    const orbit = ring(S,t=>skin(t,r))
    if (j===0) g.face(orbit)
    else band(last,orbit)
    loop(orbit,j===levels.length-1?1.56:j===0?1.05:.64,j===0||r===1?1:.60)
    rails.forEach((rail,i)=>{
      if (!(i%4) || (!(i%2)&&j>=1) || j>=3) rail.push(orbit[i*3])
    })
    last = orbit
  })
  rails.forEach((rail,i)=>g.line(rail,i%4?.68:.82,i%4?.56:.79))
  const lip = ring(S,t=>polar(t,1,sag-.021))
  band(last,lip)
  loop(lip,.93,.94)
  for (let i=0; i<S; i+=3) line(last[i],lip[i],.66,.65)

  // The underside has a shallow Warren truss under each primary rib.
  const trussR = [.16,.41,.635,.81,.96,1]
  const trussZ = [-.204,-.141,-.052,.059,.167,sag-.021]
  for (let j of [1,2,4])
    loop(ring(48,t=>polar(t,trussR[j],trussZ[j])),.83,.87)
  for(let i=0;i<16;i++){
    const t = tau*i/16
    const outer = trussR.map((r,j)=>polar(t,r,trussZ[j]))
    g.line(outer,1.13,.98)
    for(let j=0; j<outer.length-1; j++){
      const r=trussR[j]
      line(outer[j],skin(t,r),.82,.80)
      line(outer[j],skin(t,trussR[j+1]),.69,.73)
    }
    line(outer[4],polar(t+tau/32,1,sag-.021),.74,.81)
    line(outer[4],polar(t-tau/32,1,sag-.021),.74,.81)
  }

  // Prime focus receiver, feed horn and three paired supporting struts.
  drum(beam(F-.156),beam(F-.065),.079,.041,20,4,1.04)
  drum(beam(F-.166),beam(F-.15),.084,.084,20,0,.98)
  drum(beam(F-.077),beam(F-.01),.053,.053,16,4,.95)
  drum(beam(F-.018),beam(F+.004),.064,.064,20,0,1.12)
  for(let a of [105,225,345]) {
    const t=a*rad
    const joint=polar(t,.052,F-.046), foot=skin(t,.875)
    const a1=skin(t-.027,.875), a2=skin(t+.027,.875)
    const b1=polar(t-.11,.052,F-.052), b2=polar(t+.11,.052,F-.052)
    line(a1,b1,1.2)
    line(a2,b2,1.2)
    line(foot,joint,.59,.71)
    for(let m of [.055,.41,.73]){
      line(add(a1,sub(b1,a1),m),add(a2,sub(b2,a2),m),.84)
    }
    drum(foot,add(foot,N,.031),.029,.020,8,2,.81)
  }

  // Elevation drive, steel forks and compact azimuth pedestal.
  drum(beam(-.23),beam(-.015),.157,.212,24,12,.96)
  const hub = frame(0,.476,-.066)
  drum(add(hub,U,-.303),add(hub,U,.303),.077,.077,24,4,.95)
  for(const sign of [-1,1]){
    const axle = add(hub,U,.264*sign)
    const a = frame(.163*sign,.171,.139), b = frame(.163*sign,.171,-.199)
    const c = frame(.242*sign,.413,-.063)
    spar(a,axle,.026,1.06)
    spar(b,axle,.026,1.06)
    line(a,b,1.0)
    line(a,c,.83,.78)
    line(b,c,.83,.78)
    line(frame(.169*sign,.175,-.035),c,1.13)
    drum(add(axle,U,-sign*.033),add(axle,U,sign*.042),.098,.098,24,2,1.14)
    drum(add(axle,U,sign*.043),add(axle,U,sign*.067),.067,.064,24,2,1.02)
    drum(add(axle,U,sign*.068),add(axle,U,sign*.078),.024,.024,16,2,.9)
    for(let z of [.139,-.199]){
      const foot=frame(.163*sign,.171,z)
      const other=frame(-.206*sign,.30,(z-.066)/2)
      line(foot,other,.81,.89)
      line(other,frame(.206*sign,.30,(z-.066)/2),.83,.81)
    }
  }
  const foundation=y=>frame(0,y,-.031)
  drum(foundation(-.146),foundation(.013),.32,.286,32,16,1.04)
  drum(foundation(.013),foundation(.042),.323,.323,40,4,1.16)
  drum(foundation(.042),foundation(.129),.253,.253,32,12,.98)
  drum(foundation(.129),foundation(.169),.289,.289,40,8,1.07)
}

;
function arm(g) {
  const pi = Math.PI, tau = 2 * pi, X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
  const add = (a,b,t=1)=>a.map((k,i)=>k+t*b[i]);
  const sub = (a,b)=>add(a,b,-1);
  const mag = a=>Math.hypot(...a);
  const unit = a=>a.map(v=>v/mag(a));
  const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
  const face = pts=>g.face(pts);
  const line = (pts,w=1,i=.92)=>g.line(pts,w,i);
  const loop = (pts,w,i)=>line(pts.concat([pts[0]]),w,i);
  // Each bearing, housing or link has an axial, a lateral and a depth coordinate.
  function frame(o,d) {
    const a=unit(d), b=Math.hypot(a[0],a[1])<1e-5?X:unit([a[1],-a[0],0]), c=cross(b,a);
    return (x,y=0,z=0)=>add(add(add(o,a,x),b,y),c,z);
  }
  function circle(p,u,v,r,n=24,phi=0) {
    return Array.from({length:n},(_,j)=>add(add(p,u,r*Math.cos(phi+tau*j/n)),v,r*Math.sin(phi+tau*j/n)));
  }
  // Turn a sequence of profiles into a solid, with only the parting lines inked.
  function turn(o,d,profile,n=20,w=1.14) {
    const B=frame(o,d), axial=Math.abs(unit(d)[2])>.85;
    const rings=profile.map(([s,r])=>Array.from({length:n},(_,j)=>B(s,r*Math.cos(tau*j/n),r*Math.sin(tau*j/n))));
    face(rings[0]);face(rings[rings.length-1]);
    rings.forEach((ring,i)=>{
      const weight=profile[i][2]??1;
      if(weight)loop(ring,w*weight,weight<.8?.72:.98);
      if(!i)return;
      const prev=rings[i-1];
      for(let j=0;j<n;j++) {
        const k=(j+1)%n;face([prev[j],prev[k],ring[k],ring[j]]);
      }
    });
    const edges=axial?[0,n/4,n/2,3*n/4]:[0,n/2];
    for(const j of edges)line(rings.map(R=>R[j]),w,axial?.8:1);
  }
  // A tapered octagonal casting. All faces of each bevel are planar.
  function cast(B,sections,c=.02,w=1.2) {
    const rings=sections.map(([s,t,u,v])=>[[u,v-c],[u-c,v],[c-u,v],[-u,v-c],[-u,c-v],[c-u,-v],[u-c,-v],[u,c-v]].map(([a,b])=>B(s,t+a,b)));
    face(rings[0]);face(rings[rings.length-1]);
    rings.forEach((R,i)=>{
      if(i)for(let j=0;j<8;j++){
        const k=(j+1)%8,P=rings[i-1];
        face([P[j],P[k],R[k],R[j]]);
      }
      const end=i===0||i===rings.length-1;
      loop(R,end?w:.66,end?.96:.56);
    });
    for(let j=0;j<8;j++){
      const bevel=[1,2,5,6].includes(j);
      line(rings.map(R=>R[j]),bevel?.77:w,bevel?.73:.99);
    }
  }
  function plate(B,P,back,front,w=1) {
    const a=P.map(([s,t])=>B(s,t,back)), b=P.map(([s,t])=>B(s,t,front));
    face(a);face(b);loop(a,w,.79);loop(b,w,.97);
    for(let i=0;i<P.length;i++){
      const j=(i+1)%P.length;
      face([a[i],a[j],b[j],b[i]]);line([a[i],b[i]],.78,.86);
    }
  }
  function xy(o,r,w=.9,i=.88,n=28,phi=0){loop(circle(o,X,Y,r,n,phi),w,i)}
  function socket(p,r) {
    xy(p,r,.75,.9,10);xy(p,r*.48,.72,.82,6,pi/6);
  }
  function bearing(p,r,back,front,count) {
    const n=r>.11?32:24;
    turn(p,Z,[[back,r*.87],[back+.018,r],[front-.02,r],[front,r*.89]],n,1.19);
    xy(add(p,Z,front),r*.826,.69,.63,n);
    turn(p,Z,[[front,r*.59],[front+.012,r*.56],[front+.019,r*.48]],n,.94);
    xy(add(p,Z,front+.019),r*.38,.71,.76,n);
    xy(add(p,Z,front+.019),r*.15,.93,.91,12);
    for(let j=0;j<count;j++){
      const a=tau*j/count+pi/count;
      const q=add(p,[r*.709*Math.cos(a),r*.709*Math.sin(a),front]);
      xy(q,r*.051,.79,.95,8);
    }
  }

  // J1 base and J2 shoulder. The shoulder casting rides on the rotating collar.
  const base=[0,0,0], S=[-.027,.351,0], E=[-.575,1.301,-.027], W=[.818,.987,.019];
  turn(base,Y,[[-.074,.253],[-.064,.266],[-.018,.266],[-.009,.26],[-.009,.218],[.066,.187],[.082,.187]],32,1.14);
  turn(base,Y,[[.082,.167],[.094,.167],[.094,.19],[.112,.198],[.147,.198],[.171,.174]],32,1.14);
  for(let j=0;j<10;j++){
    const a=tau*j/10, q=[.237*Math.sin(a),-.009,.237*Math.cos(a)];
    turn(q,Y,[[0,.013],[.012,.013]],8,.78);
  }
  const tower=frame([0,0,0],Y);
  cast(tower,[[.168,0,.152,.132],[.242,-.002,.149,.135],[.356,-.027,.125,.129]],.027);
  bearing(S,.157,-.161,.172,8);

  // Long upper arm and balance cylinder, with the actuator pinned at both ends.
  const A=frame(S,sub(E,S)), L=mag(sub(E,S));
  cast(A,[[.021,0,.126,.109],[.181,0,.117,.096],[L-.178,0,.099,.096],[L-.037,0,.113,.107]],.022,1.39);
  plate(A,[[.184,-.053],[.208,-.074],[L-.205,-.055],[L-.179,-.036],[L-.179,.036],[L-.205,.055],[.208,.074],[.184,.053]],.095,.104,.94);
  loop([[.246,-.041],[L-.231,-.029],[L-.21,-.015],[L-.21,.015],[L-.231,.029],[.246,.041],[.224,.021],[.224,-.021]].map(([s,t])=>A(s,t,.104)),.8,.81);
  for(const i of [-1,1]) {
    xy(A(.211,.048*i,.104),.007,.72,.83,8);
    xy(A(L-.2,.034*i,.104),.006,.72,.83,8);
  }
  const P=[.179,.257,-.006], Q=A(.778,.157,-.008), D=unit(sub(Q,P)), H=mag(sub(Q,P));
  plate(tower,[[.154,.104],[.169,.184],[.235,.215],[.296,.193],[.294,.138],[.251,.09]],-.059,.047);
  plate(A,[[.696,.067],[.723,.145],[.762,.195],[.814,.184],[.844,.076]],-.045,.053);
  turn(P,D,[[.032,.029],[.08,.029],[.095,.05],[.113,.05],[.124,.045],[H*.672,.045],[H*.68,.052],[H*.68+.025,.052],[H*.68+.033,.033]],16,1.05);
  turn(P,D,[[H*.68+.033,.018],[H-.075,.018],[H-.059,.029],[H-.022,.029]],12,.95);
  for(const p of [P,Q]) {
    turn(p,Z,[[-.061,.04],[.064,.04],[.07,.033]],16,.94);
    socket(add(p,Z,.07),.018);
  }

  // J3 and J4: a cast elbow, narrow inspection cover and stepped roll spindle.
  const F=frame(E,sub(W,E)), M=mag(sub(W,E)), f=unit(sub(W,E));
  cast(F,[[-.093,0,.093,.083],[.016,0,.135,.109],[.388,0,.114,.109],[.49,.001,.099,.093],[.538,.001,.092,.091]],.021,1.31);
  bearing(E,.142,-.163,.153,7);
  plate(F,[[.155,-.063],[.175,-.081],[.357,-.067],[.379,-.052],[.379,.049],[.35,.066],[.175,.078],[.155,.062]],.108,.118);
  for(const s of [.179,.352])for(const t of [-.044,.044])xy(F(s,t,.118),.006,.76,.9,8);
  for(let j=0;j<4;j++)line([F(.219+j*.024,-.036,.118),F(.232+j*.024,.036,.118)],.94,.85);
  turn(E,f,[[.493,.104],[.507,.118],[.561,.118],[.581,.106],[.596,.106],[.611,.112],[.642,.112],[.654,.104],[1.101,.085],[1.119,.093],[1.154,.093],[1.164,.078],[M-.057,.078]],24,1.17);
  for(const a of [.78,1.6,2.38]) {
    line([F(.654,.104*Math.cos(a),.104*Math.sin(a)),F(1.101,.085*Math.cos(a),.085*Math.sin(a))],.67,.64);
  }
  cast(F,[[M-.153,0,.066,.067],[M-.067,0,.078,.074],[M+.029,0,.065,.066]],.016);
  bearing(W,.091,-.105,.093,5);

  // J5 pitch to J6 tool flange, with the gripper axis slightly out of plane.
  const a6=unit([.543,-.835,.085]), T=frame(W,a6);
  cast(T,[[.012,0,.076,.06],[.098,0,.069,.062],[.161,0,.054,.051]],.014,1.08);
  turn(W,a6,[[.14,.064],[.151,.074],[.183,.074],[.194,.058],[.206,.058],[.206,.07],[.233,.07],[.253,.058],[.301,.058],[.309,.082],[.337,.082],[.348,.072]],20,1.07);
  cast(T,[[.346,0,.072,.051],[.358,0,.098,.057],[.426,0,.098,.057],[.437,0,.091,.052]],.011,1.11);
  for(let k of [-1,1]){
    socket(T(.392,k*.061,.057),.012);
    cast(T,[[.435,k*.071,.031,.034],[.465,k*.071,.031,.034]],.006,.99);
    plate(T,[[.461,.054],[.461,.091],[.478,.103],[.568,.103],[.625,.076],[.625,.052],[.51,.052]].map(([s,t])=>[s,k*t]),-.022,.022,1.04);
    line([T(.48,k*.073,.022),T(.556,k*.073,.022),T(.606,k*.062,.022)],.67,.65);
    socket(T(.484,k*.073,.022),.008);
  }

  // A hollow chamfered hex nut. Flat sides meet both jaws at the same spacing.
  const nut=T(.59), u=unit([a6[0],a6[1],0]), v=[-u[1],u[0],0];
  const hex=(r,z)=>circle(add(nut,Z,z),u,v,r,6);
  const h0=hex(.06,-.026),h1=hex(.06,.019),h2=hex(.054,.026);
  for(let i=0;i<6;i++){
    const j=(i+1)%6;
    face([h0[i],h0[j],h1[j],h1[i]]);face([h1[i],h1[j],h2[j],h2[i]]);
    line([h0[i],h1[i],h2[i]],.84,.96);
  }
  loop(h0,.98);loop(h1,1.02);loop(h2,.75);
  const hole=(z)=>circle(add(nut,Z,z),u,v,.024,18);
  const b0=hole(-.026),b1=hole(.026);
  for(let k=0;k<18;k++){
    const a=Math.floor(k/3), b=(a+1)%6, j=(k+1)%18;
    face([b0[k],b0[j],b1[j],b1[k]]);
    face([h2[a],b1[j],b1[k]]);
    if(k%3===2)face([h2[a],h2[b],b1[j]]);
  }
  loop(b0,.73,.77);loop(b1,1.08);
  loop(circle(add(nut,Z,.026),u,v,.03,18),.72,.78);

  // Continuous service loom following the outside of the arm and the wrist.
  function loom(curves,r,w,wraps) {
    const pts=[];
    for(const [a,b,c,d,n] of curves)for(let i=pts.length?1:0;i<=n;i++){
      const t=i/n,s=1-t;
      pts.push(a.map((v,k)=>s*s*s*v+3*s*s*t*b[k]+3*s*t*t*c[k]+t*t*t*d[k]));
    }
    const sides=pts.map((p,i)=>frame(p,sub(pts[Math.min(i+1,pts.length-1)],pts[Math.max(0,i-1)])));
    const strips=[-1,1].map(t=>sides.map(B=>B(0,t*r)));
    for(let i=1;i<pts.length;i++){
      const a=strips[0],b=strips[1];
      face([a[i-1],a[i],b[i]]);face([b[i],b[i-1],a[i-1]]);
    }
    for(const pts of strips)line(pts,w,.98);
    for(const j of wraps)line([strips[0][j],strips[1][j]],.74,.83);
  }
  const c0=[-.124,.18,-.096],c1=A(.297,-.165,-.054),c2=A(.836,-.152,-.051),c3=F(.099,-.23,-.06),c4=F(.358,-.103,-.045);
  loom([[c0,[-.24,.218,-.092],[-.31,.40,-.067],c1,11],[c1,A(.449,-.162,-.059),A(.704,-.154,-.059),c2,12],[c2,[-.873,1.365,-.09],[-.754,1.555,-.098],c3,19],[c3,F(.172,-.226,-.06),F(.273,-.146,-.048),c4,9]],.019,1.18,[6,7,8,11,12,19,20,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,47,48]);
  for(const [s,t] of [[.311,-.141],[.76,-.129]]){
    cast((x,y,z)=>A(s+x,t+y,z-.043),[[-.022,0,.049,.047],[.022,0,.049,.047]],.008,.95);
  }
  const h=F(.316,-.113,-.065), k=F(.918,-.134,-.056), l=F(1.19,-.065,-.041);
  loom([[h,F(.452,-.174,-.067),F(.585,-.164,-.06),k,16],[k,F(1.064,-.128,-.05),F(1.112,-.12,-.02),l,9]],.012,.95,[6,7,14,15,22,23]);
  cast((s,t,u)=>F(.939+s,-.111+t,-.049+u),[[-.016,0,.042,.029],[.016,0,.042,.029]],.006,.88);
}

;
function vordia(g) {
  // Local x spans the ribbon, y follows the pod and z is the docking axis.
  const {PI,cos,sin,hypot}=Math, deg=PI/180;
  const yaw=50*deg, roll=21*deg, pitch=2.3*deg;
  function P([x,y,z]) {
    const u=x*cos(yaw)-z*sin(yaw), v=x*sin(yaw)+z*cos(yaw);
    const h=y*cos(roll)-u*sin(roll), d=v-.24;
    return [.29+u*cos(roll)+y*sin(roll),.851+h*cos(pitch)-d*sin(pitch),d*cos(pitch)+h*sin(pitch)];
  }
  const line=(p,w=1,ink=.95)=>g.line(p.map(P),w,ink);
  const loop=(p,w,ink)=>line([...p,p[0]],w,ink);
  const face=p=>g.face(p.map(P));
  const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i/n,i));
  function join(a,b,split=false) {
    for(let j=0;j<a.length;j++) {
      const k=(j+1)%a.length;
      if(split){
        face([a[j],a[k],b[k]]);
        face([a[j],b[k],b[j]]);
      } else face([a[j],a[k],b[k],b[j]]);
    }
  }
  // Concentric pill-shaped sections. The final profile can turn back on itself
  // to form the lip, recessed wall and floor of the receiver.
  function shell(profile,half=.31) {
    const rings=profile.map(([z,r,w,ink])=>{
      const p=[];
      for(const s of [1,-1])for(let i=0;i<=28;i++){
        const a=PI*i/28;
        p.push([s*r*cos(a),s*(half+r*sin(a)),z]);
      }
      if(w)loop(p,w,ink);
      return p;
    });
    face(rings[0]); face(rings[rings.length-1]);
    for(let i=1;i<rings.length;i++)join(rings[i-1],rings[i]);
    // Tangencies of the far and near semi-cylinders in the three-quarter view.
    for(const j of [14,43])line(rings.map(r=>r[j]),1.27,.99);
    for(const j of [0,57])line(rings.map(r=>r[j]),.63,.62);
  }
  // A turned magnet or a spring-loaded contact, seated against the floor.
  function pin(x,y,z,r,h) {
    const rim=(d,s)=>seq(24,t=>[x+s*r*cos(2*PI*t),y+s*r*sin(2*PI*t),z+d]);
    const a=rim(0,1),b=rim(h*.69,1),c=rim(h,.88);
    join(a,b);join(b,c);face(c);
    loop(a,.85,.86);loop(c,1.1,.99);
    if(r>.03) {
      loop(rim(h,.72),.62,.6);
      for(const v of [-.58,-.34,-.1]){
        const d=Math.sqrt(.44-v*v);
        line([-d,d].map(q=>[x+(v+q)*r*.707,y+(v-q)*r*.707,z+h]),.65,.58);
      }
    }
  }
  // Floating recorder, with the port pairs and curved status window drawn to
  // match the uncluttered front of the Duo.
  const pod=1.295;
  shell([
    [pod-.15,.172,1.24],[pod-.14,.192,.8,.78],[pod-.121,.206,1.4],
    [pod-.099,.213,0],[pod-.043,.213,1.32],[pod-.034,.211,.76,.84],
    [pod-.029,.206,1.14],[pod-.021,.205,0],[pod-.009,.197,.81,.71],
    [pod,.176,1.28]
  ]);
  for(const [x,y] of [[-.015,.421],[.015,.421],[-.137,.311],[-.137,.335],
    [.137,.311],[.137,.335],[-.137,-.302],[-.137,-.326],[0,-.423]]){
    loop(seq(12,t=>[x+.0055*cos(2*PI*t),y+.0055*sin(2*PI*t),pod]),1.15,1);
  }
  const lamp=(r,t)=>[r*cos(t),-.301-r*sin(t),pod];
  const window=[];
  for(let i=0;i<=12;i++)window.push(lamp(.149,.05+.49*i/12));
  for(let i=12;i>=0;i--)window.push(lamp(.134,.05+.49*i/12));
  loop(window,1.33,1);
  // A thin-walled cradle, open toward the pod. Four magnets and two contacts.
  shell([
    [.409,.184,1.23],[.416,.205,.89,.78],[.429,.22,1.32],
    [.451,.227,0],[.518,.227,1.3],[.534,.225,.81,.73],[.54,.221,1.47],
    [.54,.207,1.24],[.532,.201,.71,.78],[.476,.201,0],[.459,.196,.71,.68],
    [.452,.184,1.08]
  ]);
  for(const s of [-1,1]) {
    for(const x of [-.094,.094])pin(x,s*.319,.452,.052,.008);
    pin(0,s*.031,.452,.017,.024);
  }
  // Hinge cheeks and recessed ends of the spring bars at both shoulders.
  for(const s of [-1,1])for(const side of [-1,1]){
    const section=(u,r)=>seq(24,t=>{
      const a=2*PI*t;
      return [u*side,s*(.48+(.08+r)*sin(a)),.484+(.04+r)*cos(a)];
    });
    const a=section(.151,0),b=section(.185,0),c=section(.19,-.005);
    join(a,b);join(b,c,true);face(a);face(c);
    loop(a,.94);loop(b,1.17);loop(c,.69,.7);
    for(const r of [.017,.008])loop(seq(16,t=>[
      .19*side,s*(.513+r*cos(2*PI*t)),.483+r*sin(2*PI*t)
    ]),.95,.9);
  }
  // The woven band follows an ellipse in the yz plane. The second pass is
  // the return of the fabric strap, not an independent closed bracelet.
  function band(t,x,n) {
    const a=.753,b=.668,h=hypot(b*sin(t),a*cos(t));
    return [x,(a+n*b/h)*sin(t),(b+n*a/h)*cos(t)];
  }
  function ribbon(t0,t1,base,half,thick,N,weave) {
    const stations=seq(N+1,(_,i)=>t0+(t1-t0)*i/N);
    const bevel=thick*.42;
    const q=half-bevel,v=thick-bevel;
    const profile=[[-q,thick],[q,thick],[half,v],[half,-v],[q,-thick],
                   [-q,-thick],[-half,-v],[-half,v]];
    const rings=stations.map(t=>profile.map(([x,n])=>band(t,x,n+base)));
    const end=rings[N]; face(rings[0]);face(end);
    loop(rings[0],1.07);loop(end,1.14);
    for(let i=0;i<N;i++)join(rings[i],rings[i+1],true);
    for(let j=0;j<8;j++) {
      const bold=[0,2,3,5].includes(j);
      line(rings.map(r=>r[j]),bold?1.3:.84,bold?1:.79);
    }
    if(!weave)return;
    // Twin selvedges and broken herringbone stitches. The inner surface
    // receives a shallower weave to leave the silhouette legible.
    for(const s of [-1,1]){
      const n=base+thick*s;
      const rail=half-.026;
      const ink=s>0?.62:.48;
      for(const edge of [-1,1]){
        line(stations.map(t=>band(t,edge*rail,n)),.96,.87);
        for(let i=1;i<N;i+=2){
          line([i-.63,i+.63].map(j=>band(t0+(t1-t0)*j/N,edge*(rail+.008),n)),.68,.7);
        }
      }
      for(let i=0;i<N;i++){
        const t=stations[i],dt=stations[i+1]-t;
        const x0=-rail+.007,step=-2*x0/10;
        for(let j=0;j<10;j+=2) {
          const x=x0+j*step;
          line([band(t+dt*.09,x,n),band(t+dt*.8,x+step,n),
            band(t+dt*.09,x+2*step-.005,n)],.73,ink);
        }
      }
    }
    for(let i=0;i<N;i++) {
      const t=stations[i],dt=stations[i+1]-t;
      line([band(t+.12*dt,half,base-v),band(t+.51*dt,half,base+v)],.67,.57);
    }
  }
  ribbon(.707,2*PI-.707,0,.155,.025,104,true);
  ribbon(2.22,4.42,.051,.153,.024,48,true);
  ribbon(2.18,2.37,.026,.171,.064,7,false);
  for(let i=1;i<7;i++){
    const t=2.18+.19*i/7;
    line([band(t,-.14,.09),band(t,.14,.09)],.8,.72);
  }
}

;
// WOOD 01 · paper sleeve, embroidered linen, slip-cast bottle and cord.
function wood(g) {
  const {sin,cos,exp,abs,pow,PI}=Math, tau=2*PI;
  const seq=(n,f)=>Array.from({length:n},(_,j)=>f(j));
  const path=(p,w=1,k=.88)=>g.line(p,w,k);
  const loop=(p,w,k)=>path([...p,p[0]],w,k);
  const quad=(a,b,c,d)=>g.face([a,b,c,d]);
  function bridge(a,b) {
    a.forEach((v,i)=>{const j=(i+1)%a.length;quad(v,a[j],b[j],b[i])});
  }
  function frame(x,z,yaw) {
    const c=cos(yaw),s=sin(yaw);
    return (u,h,v)=>[x+u*c-v*s,h,z+u*s+v*c];
  }

  // The sleeve has an open end. Paper folds around the drawer and its ribbon.
  const box=frame(.228,-.294,.332);
  function rect(x0,x1,y0,y1,z) {
    return [box(x0,y0,z),box(x1,y0,z),box(x1,y1,z),box(x0,y1,z)];
  }
  const front=rect(-.514,.514,.055,1.706,.231);
  const back=rect(-.514,.514,.055,1.706,-.231);
  const windowEdge=z=>rect(-.318,.318,.393,1.405,z);
  const lip=windowEdge(.231),cloth=windowEdge(.207);
  bridge(front,lip);
  bridge(lip,cloth);
  g.face(cloth);
  g.face(back);
  loop(front,1.48,1);loop(back,1.32,.96);
  loop(lip,1.04,.9);loop(cloth,.79,.66);
  for(const i of [0,2,3]) {
    const j=(i+1)%4;
    quad(front[i],front[j],back[j],back[i]);
  }
  for(let j=0;j<4;j++) path([front[j],back[j]],1.24,.95);
  function side(x,y0,y1,d){
    return [box(x,y0,d),box(x,y0,-d),box(x,y1,-d),box(x,y1,d)];
  }
  const edge=side(.514,.079,1.682,.207);
  bridge(side(.514,.055,1.706,.231),edge);
  loop(edge,.87,.82);
  const end=side(.682,.081,1.68,.201);
  g.face(end);loop(end,1.3,.98);
  const under=side(.664,.104,1.657,.197);
  bridge(under,end);loop(under,.84,.76);
  quad(under[1],under[2],box(.48,1.657,-.197),box(.48,.104,-.197));
  for(const [h,y] of [[.081,.104],[1.68,1.657]]) {
    g.face(rect(.48,.682,Math.min(h,y),Math.max(h,y),.201));
    quad(box(.48,h,.201),box(.682,h,.201),box(.682,h,-.201),box(.48,h,-.201));
    quad(box(.48,y,.201),box(.664,y,.201),box(.664,y,-.197),box(.48,y,-.197));
    for(const d of [-.201,.201])path([box(.514,h,d),box(.682,h,d)],1.12,.92);
    path([box(.514,y,.201),box(.664,y,.201)],.81,.78);
  }
  g.face(rect(.48,.664,.104,1.657,-.197));
  for(const x of [.523,.535,.545])path([box(x,.104,-.195),box(x,1.657,-.195)],.64,.4);
  const pull=(t,h)=>box(.682+.102*sin(t),h-.034*sin(t),.036*cos(t));
  const ribbon=h=>seq(25,j=>pull(PI*j/24,h));
  const a=ribbon(.809),b=ribbon(.951);
  for(let j=0;j<24;j++)quad(a[j],a[j+1],b[j+1],b[j]);
  path(a,1.1,1);path(b,1.1,1);
  for(let j=0;j<=12;j++)path([a[2*j],b[2*j]],j===6?1.1:.64,j===6?1:.58);

  // A faint linen grid follows the relief of the tree rings at the cutout.
  const linen=(x,y)=>box(x,y,.207);
  for(let i=-12;i<=12;i++) {
    const u=i*.024;
    path(seq(41,j=>{
      const y=.394+.0252*j;
      const bend=.044*sin(6.2*(y-.393))*sin(9.9*u+.17);
      return linen(u+bend,y);
    }),.55,.205);
  }
  for(let j=0;j<39;j++){
    const y=.413+j*.02535;
    path(seq(41,i=>{
      const u=(i-20)*.01585;
      return linen(u,y+(.054*sin(PI*(y-.4)))*cos(9*u-.48));
    }),.54,.19);
  }
  function ring(t,r,lift=.003) {
    const ripple=1+.069*sin(3*t+.36+r)+.042*cos(4*t-.9)+.026*sin(7*t+1.6*r)
             +.016*sin(11*t-3*r)+.008*cos(17*t+4*r)+.003*sin(41*t);
    const u=r*cos(t)*ripple,v=r*sin(t)*ripple;
    const x=-.021+.028*r+.224*u*(1-.12*v)+.041*v+.016*sin(5*v);
    const y=.821+.065*r+.394*v+.024*u;
    return box(x,y,.207+lift);
  }
  const growth=[.066,.139,.216,.292,.362,.456,.504,.587,.682,.773,.834,.902,1];
  growth.forEach((r,i)=>{
    const strong=[1,4,7,10,12].includes(i);
    const count=36+Math.round(r*108);
    const surface=j=>ring(tau*j/count,r);
    loop(seq(count,surface),strong?1.32:.81,strong?.98:.78);
    if(strong){
      loop(seq(count,j=>ring(tau*j/count,r-.021)),.68,.58);
      // Individual oblique stitches link each pair of embroidered outlines.
      const n=Math.round(10+74*r);
      for(let j=0;j<n;j++){
        const t=tau*(j+.4*i)/n;
        path([ring(t,r-.027),ring(t+.026/r,r+.012)],.81,.82);
      }
    }
  });

  // Broad rounded flask, with a shallow hollow where the neck meets the shoulder.
  const bottle=frame(-.547,.266,-.141);
  function section(y,w,d,r,sag) {
    return seq(52,j=>{
      const k=Math.floor(j/13),t=(k+(j%13)/12)*PI/2;
      const x=(k===0||k===3?1:-1)*(w-r)+r*cos(t);
      const z=(k<2?1:-1)*(d-r)+r*sin(t);
      return bottle(x,y-sag*(1-pow(x/w,2)),z);
    });
  }
  const profile=[
    [.05,.269,.107,.046,0],[.055,.304,.139,.068,0],
    [.073,.337,.166,.087,0],[.102,.357,.183,.101,0],
    [.141,.366,.191,.107,0],[.18,.368,.193,.109,0],
    [.789,.368,.193,.109,0],[.837,.365,.191,.107,0],
    [.882,.352,.185,.103,.003],[.923,.326,.172,.096,.009],
    [.955,.292,.153,.086,.016],[.973,.248,.133,.079,.023],
    [.976,.207,.116,.072,.023],[.96,.152,.093,.055,.01]
  ];
  const body=profile.map(v=>section(...v));
  g.face(body[0]);
  for(let j=1;j<body.length;j++)bridge(body[j-1],body[j]);
  for(let j=0;j<52;j++){
    const i=(j+1)%52;
    g.face([body[13][j],body[13][i],bottle(0,.95,0)]);
  }
  // Keep the wide ceramic face quiet. Concentrate fine lines along the radii.
  for(let j=0;j<52;j++) {
    const q=j%13;
    const cut=(j===0||j===25||j===26||j===51);
    if(q===0||q===12||q===2||q===10||q===5||q===7)
      path(body.map(p=>p[j]),cut?1.22:.75,cut?.98:q===12||q===0?.52:.41);
    else if(q===1||q===11) path(body.map(p=>p[j]),.72,.76);
  }
  for(const [j,w,k] of [[0,1.32,1],[1,.83,.74],[3,.64,.42],[5,.59,.3],
    [7,.6,.24],[9,.69,.35],[11,1.03,.81],[12,1.23,.92],[13,.89,.59]])loop(body[j],w,k);

  // Incised solar seal on the clay, with a spiral at its centre.
  const seal=(x,y)=>bottle(x,.707+y,.193);
  path(seq(62,j=>{const t=.185*j,r=.003+.00049*j;return seal(r*cos(t),r*sin(t))}),1.04,.99);
  for(let i=0;i<5;i++) {
    const t=(i+.21)*tau/5;
    loop(seq(20,j=>{
      const a=tau*j/20,u=.071+.023*cos(a),v=.013*sin(a)*(1+.32*cos(a));
      return seal(u*cos(t)-v*sin(t),u*sin(t)+v*cos(t));
    }),1,.92);
  }

  // Small contour arcs sweep across the lower body without a printed label.
  for(let i=0;i<10;i++) {
    const y=.175+i*.026;
    path(seq(49,j=>{
      const u=(j-24)/24,x=.258*u;
      const rise=(.055+.005*i)*exp(-5*(u+.41-.026*i)**2)+.022*cos(4*u+.31*i);
      return bottle(x,y+rise,.193);
    }),i%4===0?.88:.64,i%4===0?.61:.42);
  }

  function circular(y,r,warp=0) {
    return seq(80,j=>{
      const t=tau*j/80;
      return bottle(r*cos(t),y+warp*(sin(4*t+y*18)+.49*sin(7*t)),r*sin(t));
    });
  }
  function turned(rows) {
    let prev;
    rows.forEach(([y,r,w,k,warp])=>{
      const rim=circular(y,r,warp);
      if(prev)bridge(prev,rim);else if(!warp)g.face(rim);
      if(w)loop(rim,w,k);
      if(!warp&&prev)for(const i of [0,1,2,3,6,10,30,34,37,38,39,40,41,42,78,79]){
        const edge=i<3||abs(i-40)<3||i>77;
        path([prev[i],rim[i]],edge?1.02:.64,edge?.94:.43);
      }
      prev=rim;
    });
    g.face(prev);
  }
  turned([[.938,.132,.72,.75],[1.136,.132,.79,.8],[1.142,.125,.88,.91],[1.165,.125,.78,.8]]);
  // Twisted fibre collar, rolled over the neck in four passes.
  for(let i=0;i<4;i++){
    const y=.978+i*.044,r=.167+.004*cos(2*i);
    const rope=(a,t)=>{
      const s=r+.015*cos(a),h=y+.025*sin(a);
      return bottle(s*cos(t),h+.007*sin(4*t+i*.7)+.003*sin(7*t),s*sin(t));
    };
    let prev;
    for(let j=0;j<=8;j++){
      const arc=PI*(j/8-.5);
      const rim=seq(80,k=>rope(arc,tau*k/80));
      if(prev)bridge(prev,rim);
      if(j===0||j===8||j===4)loop(rim,j===4?.72:.96,j===4?.47:.92);
      prev=rim;
    }
    for(let j=0;j<42;j++){
      path(seq(10,k=>rope(PI*(k/9-.5),(j+i*.35)*tau/42+.197*(k/9-.5))),.81,.73);
    }
  }
  turned([[1.145,.138,.97,.95],[1.151,.148,1.17,1],[1.162,.151,.7,.53],
    [1.393,.151,.89,.82],[1.403,.148,1.29,1],[1.409,.139,1,.86]]);
}

;
// Parametric surfaces. All strokes are depth tested against their own faces.
function curve(g,n,fn,w=1,a=1){g.line(Array.from({length:n+1},(_,j)=>fn(j/n)),w,a)}
function surface(g,N,M,fn){
 for(let i=0;i<N;i++)for(let j=0;j<M;j++){
 let a=fn(i/N,j/M),b=fn((i+1)/N,j/M),c=fn((i+1)/N,(j+1)/M),d=fn(i/N,(j+1)/M)
 g.face([a,b,c,d])
 }
}
function mobius(g){
 function band(t,v){
  let a=t*2*PI,r=(v-.5)*.68,b=.5*a+2.38,k=.796+r*cos(b),x=k*cos(a),z=k*sin(a),y=r*sin(b)
  let Y=y*.888-z*.46
  return [x*.95-Y*.305,.945+x*.305+Y*.95,z*.888+y*.46]
 }
 surface(g,160,16,band)
 for(let i=0;i<=16;i++)curve(g,160,t=>band(t,i/16),i%16===0?1.88:(i%4===0?1.08:.79),i%4===0?1:.74)
 for(let j=0;j<80;j++)curve(g,4,v=>band(j/80,v),j%4===0?.94:.76,.65)
}
// Illustrative folded ribbon, a drawing rather than a specific molecule.
function fold(g){
 const P=[],tau=2*PI
 // A single long band curves through the assembly in space
 const link=(a,b,c,d,n=24)=>{for(let i=0;i<n;i++){
  const t=i/n,u=1-t
  P.push(a.map((x,j)=>x*u*u*u+3*b[j]*u*u*t+3*c[j]*u*t*t+d[j]*t*t*t))}}
 function spring(a,b,r,turns,phase){
  const axis=unit(sub(b,a)),u=unit(cross(axis,[0,0,1])),v=cross(u,axis)
  let list=[],N=Math.round(turns*42)
  for(let j=0;j<N;j++){
   const t=j/N,k=t*tau*turns+phase
   list.push(add(add(a,mul(sub(b,a),t)),add(mul(u,r*cos(k)),mul(v,r*sin(k)))))
  }
  if(P.length){
    let last=P.at(-1)
    link(last,add(last,mul(unit(sub(last,P.at(-2))),.38)),sub(list[0],mul(unit(sub(list[1],list[0])),.45)),list[0],35)
  }
  P.push(...list)
 }
 spring([-.79,.53,-.28],[-.09,1.52,-.19],.158,4.35,.73)
 spring([.33,1.32,-.39],[.81,.79,-.24],.15,2.52,1.4)
 spring([.57,.54,-.14],[-.45,.42,.03],.134,3.63,2.8)
 spring([-.76,1.12,.26],[.36,.84,.03],.145,3.61,1.1)
 spring([.63,.45,.11],[.53,1.37,-.19],.162,3.25,2.4)
 spring([-.64,.51,.35],[.25,1.35,.34],.154,3.73,-1.65)
 const L=P.at(-1)
 link(L,add(L,mul(unit(sub(L,P.at(-2))),.43)),[.95,1.18,.26],[.69,.8,.41],35)
 link([.69,.8,.41],[.43,.42,.58],[.26,1.09,.32],[.05,.68,.39],36)
 const lines=[],edge=[]
 for(let k=0;k<P.length;k++){
   const t=unit(sub(P[min(k+1,P.length-1)],P[max(k-1,0)]))
   let n=cross(t,k>0?edge[k-1]:[0,1,0]),v=unit(cross(n,t))
   const q=.017*sin(k*.06)+.003,c=cos(q),s=sin(q)
   v=add(mul(v,c),mul(cross(t,v),s));edge.push(v)
   const r=.073+.013*sin(k*.04)
   lines.push(Array.from({length:6},(_,j)=>add(P[k],mul(v,(j*.4-1)*r))))
   if(k>0)g.face([lines[k-1][0],lines[k][0],lines[k][5],lines[k-1][5]])
   if(k%4===0)g.line(lines[k],.67,.54)
 }
 for(let j=0;j<6;j++)g.line(lines.map(x=>x[j]),j%5===0?1.42:.77,j%5===0?.98:.57)
}
const sceneModels = {origin:mobius,engineering:bridge,modelportal:portal,fusolar:wood,research:dish,bio:fold,manufacturing:arm,vordia}
const builders = pages.slice(1,-1).map(scene=>sceneModels[scene.id])

;
// The URL owns the reading language. A fresh visit to the root always opens in English.
const root = document.documentElement
const canvas = document.querySelector('canvas')
const panels = Array.from(document.querySelectorAll('main > section'))
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const LAST = (panels.length - 1) * 2
let position = 0, range = 1, aspect = 1, draw = null, frame = 0, lastTick = 0
let sequence = null, player = null, previousActive = -1, unavailable = false

function setLanguage(lang, updateURL = false) {
  root.lang = lang === 'zh' ? 'zh-CN' : 'en'
  const locale = root.lang === 'en' ? 'en' : 'zh'
  const other = locale === 'en' ? 'zh' : 'en'
  document.title = 'Depsilon · ' + claim[locale]
  for (const selector of ['meta[name="description"]','meta[property="og:description"]']) {
    document.querySelector(selector).content = labels[locale].description
  }
  document.querySelector('meta[property="og:title"]').content = document.title
  for (const button of document.querySelectorAll('.switch')) {
    button.setAttribute('aria-label', labels[locale].aria)
    button.lang = other === 'en' ? 'en' : 'zh-CN'
    button.textContent = labels[locale].change
  }
  if (updateURL) {
    const link = new URL(location.href)
    link.searchParams.set('lang',locale)
    try { history.replaceState(history.state,'',link) } catch { /* file: viewers may disallow URL changes */ }
  }
}
function changeLanguage() {
  pause()
  setLanguage(root.lang === 'en' ? 'zh' : 'en',true)
}
function measure() {
  const width = document.documentElement.clientWidth, height = innerHeight
  aspect = width / height
  const scale = Math.min(Math.max(devicePixelRatio,1.32),2.2,Math.sqrt(3500000 / (width * height)))
  const W = Math.round(width * scale), H = Math.round(height * scale)
  if (canvas.width !== W || canvas.height !== H) {
    canvas.width = W
    canvas.height = H
  }
  range = Math.max(1,document.documentElement.scrollHeight - innerHeight)
}
function stopGL() {
  unavailable = true
  draw = null
  canvas.hidden = true
  root.dataset.mode = 'stills'
}
function chooseMode() {
  if (!unavailable && !reduced.matches && !draw) {
    try { draw = renderer(canvas,builders) } catch { stopGL() }
  }
  const live = Boolean(draw && !reduced.matches)
  root.dataset.mode = live ? 'webgl' : 'stills'
  canvas.hidden = !live
}
function pagePosition() { return clamp(scrollY / range) * LAST }
function move(q) { scrollTo({top:range * clamp(q/LAST),behavior:'instant'}) }
function paint(q) {
  q = clamp(q,0,LAST)
  if (root.dataset.mode === 'webgl') {
    try { draw(fly(q,aspect)) } catch { stopGL() }
  }
  if (root.dataset.mode === 'stills') q = Math.round(q / 2) * 2
  position = q
  let current = -1
  for (let i = 0; i < panels.length; i++) {
    const panel = panels[i], gap = q - i * 2
    const alpha = 1 - smo(.19,(i === 0 || i === panels.length-1) ? .69 : .545,Math.abs(gap))
    panel.style.opacity = String(alpha)
    panel.style.translate = alpha > 0 && alpha < 1 ? '0 ' + (-Math.sign(gap) * (1 - alpha) * 2.35) + 'vh' : 'none'
    if (alpha > .6) current = i
  }
  if (previousActive !== current) {
    panels.forEach((node,i) => {
      node.classList.toggle('live', i === current)
      node.inert = i !== current
      node.setAttribute('aria-hidden', String(i !== current))
    })
    previousActive = current
  }
}
function wake() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(tick)
}
function tick(now) {
  frame = 0
  let q = pagePosition()
  if (player) {
    const elapsed = (now - player.at)/1000 + player.offset
    q = clamp(Math.floor(elapsed/8)*2 + 2*clamp((elapsed%8-3.1)/4.9),0,LAST)
    move(q)
    if (q === LAST) player = null
  } else if (sequence) {
    const t = clamp((now - sequence.start)/sequence.duration)
    q = mix(sequence.from, sequence.to, ss(t))
    move(q)
    if (t >= 1) sequence = null
  } else if (root.dataset.mode === 'webgl' && Math.abs(q - position) > .001) {
    q = mix(position,q,1 - Math.exp(-clamp(now-lastTick,8,45)/66))
  }
  lastTick = now
  if (Math.abs(position - q) > .000001) paint(q)
  if (player || sequence || (root.dataset.mode === 'webgl' && Math.abs(pagePosition()-position) > .001)) wake()
}
function pause() { player = null; sequence = null }
function go(q) {
  pause()
  q = clamp(q,0,LAST)
  if (root.dataset.mode === 'stills') { move(q); paint(q); return }
  sequence = {start: performance.now(),from:position,to:q,duration:Math.min(3750,520 + Math.abs(q-position)*625)}
  wake()
}
function togglePlay() {
  const wasPlaying = Boolean(player)
  pause()
  if (wasPlaying || reduced.matches) return
  const start = position > LAST-.02 ? 0 : position
  const offset = Math.floor(start/2)*8 + (start%2 < .01 ? 0 : 3.1 + 4.9 * (start%2)/2)
  player = {at:performance.now(),offset}
  wake()
}
addEventListener('keydown',event => {
  if (event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return
  const key = event.key
  const base = sequence ? sequence.to : position
  if (key === ' ' && document.activeElement.tagName === 'BUTTON') return
  if (['ArrowDown','ArrowRight','PageDown'].includes(key)) go(2 * Math.floor(base/2 + .001) + 2)
  else if (['ArrowUp','ArrowLeft','PageUp'].includes(key)) go(2 * Math.ceil(base/2 - .001) - 2)
  else if (key === 'Home') go(0)
  else if (key === 'End') go(LAST)
  else if (key === ' ' && !reduced.matches) togglePlay()
  else if (key === 'Escape') pause()
  else if (key.toLowerCase() === 'l') changeLanguage()
  else return
  event.preventDefault()
})
for (const event of ['pointerdown','touchstart','wheel']) addEventListener(event,pause,{passive:true})
addEventListener('scroll',wake,{passive:true})
addEventListener('resize',() => {
  const p = position
  measure()
  move(p)
  paint(p)
})
document.addEventListener('visibilitychange',() => {
  if (document.hidden) { pause(); cancelAnimationFrame(frame); frame = 0 }
  else wake()
})
canvas.addEventListener('webglcontextlost', e => {
  e.preventDefault()
  stopGL()
  paint(position)
})
canvas.addEventListener('webglcontextrestored',() => {
  unavailable = false
  chooseMode()
  paint(pagePosition())
})
reduced.addEventListener('change',() => { pause(); chooseMode(); paint(pagePosition()) })
document.querySelector('#enter').onclick = () => go(2)
document.querySelector('#back').onclick = () => go(0)
for (const button of document.querySelectorAll('.switch')) button.onclick = changeLanguage
const locale = new URLSearchParams(location.search).get('lang') || root.lang
setLanguage(locale.toLowerCase().startsWith('zh') ? 'zh' : 'en')
root.dataset.mode = 'stills'
measure()
paint(pagePosition())
if (!reduced.matches) requestAnimationFrame(() => {
  chooseMode()
  paint(pagePosition())
})


;
})();
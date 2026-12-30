import {hulls} from './waterlines.js';
import {W,H,mw,mh,materials,surfaceWakes} from './surfaces.js';
import {makePlanes} from './planes.js';
import {depthField} from './depth.js';
import {Weather,stream} from './weather.js';
import {environment} from './water.js';
import {chapterVertex,chapterFragment,groundVertex,groundFragment} from './landscape.js';
import {tessellate,clothVertex,clothFragment} from './bending.js';
import {elements} from './elements.js';
import {atmosphere} from './air.js';

const names=['gen-33','mat-6','gen-2','mat-14','psa-8'];
export const settings={alpha:false,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'low-power'};
function terrain(id,s){
 const [nx,ny]=s.info?(s.info.sea?s.preview?[88,47]:[228,121]:[96,48]):id==='mat-14'?[234,117]:id==='gen-2'?[246,151]:id==='mat-6'?[142,88]:[96,48];
 const verts=new Float32Array(2*(ny+1)*(nx+1));
 const triangles=new Uint16Array(6*nx*ny);
 let a=0,b=0;
 for(let y=0;y<=ny;y++)for(let x=0;x<=nx;x++){
  verts[a++]=W*x/nx;verts[a++]=H*y/ny;
  const k=x+(nx+1)*y,q=k+nx+1;
  if(x===nx||y===ny)continue;
  triangles[b++]=k;triangles[b++]=k+1;triangles[b++]=q;
  triangles[b++]=q;triangles[b++]=k+1;triangles[b++]=q+1;
 }
 return [verts,triangles];
}
// Every print on a shelf shares shaders, noise and one graphics context.
// Its own textures, simulation state and geometry are released on exit.
export class Studio {
 constructor(gl){
  this.gl=gl;
  this.maxTexture=gl.getParameter(gl.MAX_TEXTURE_SIZE);
  this.limit=Math.min(this.maxTexture,...gl.getParameter(gl.MAX_VIEWPORT_DIMS),8192);
  this.lifetime=[];
  const cleanup=fn=>this.lifetime.push(fn);
  const cache=new Map();
  this.program=(vertex,frag)=>{
   if(cache.has(vertex))return cache.get(vertex);
   const prog=gl.createProgram();
   for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,frag]]){
    const s=gl.createShader(type);
    gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));
    gl.attachShader(prog,s);gl.deleteShader(s);
   }
   gl.linkProgram(prog);
   if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(prog));
   cleanup(()=>gl.deleteProgram(prog));
   const u={};
   for(let i=0;i<gl.getProgramParameter(prog,gl.ACTIVE_UNIFORMS);i++){
    const k=gl.getActiveUniform(prog,i).name;
    u[k]=gl.getUniformLocation(prog,k);
   }
   cache.set(vertex,{prog,u});
   return cache.get(vertex);
  };
  this.fixed=this.program(chapterVertex,chapterFragment);
  this.natural=this.program(clothVertex,clothFragment);
  const random=stream(324);
  const n=Uint8Array.from({length:256*256},()=>random()*256);
  this.noise=this.texture(n,256,256,1,false,true,this.lifetime);
 }
 texture(data,w,h,n=4,mip=true,wrap=false,bin=this.disk){
  const gl=this.gl,t=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  let fmt=n===4?gl.RGBA:n===2?gl.RG:gl.RED;
  let sized=n===4?gl.RGBA8:n===2?gl.RG8:gl.R8;
  if(ArrayBuffer.isView(data))gl.texImage2D(gl.TEXTURE_2D,0,sized,w,h,0,fmt,gl.UNSIGNED_BYTE,data);
  else gl.texImage2D(gl.TEXTURE_2D,0,sized,fmt,gl.UNSIGNED_BYTE,data);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  for(const a of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,a,wrap?gl.REPEAT:gl.CLAMP_TO_EDGE);
  if(mip)gl.generateMipmap(gl.TEXTURE_2D);
  bin.push(()=>gl.deleteTexture(t));
  return t;
 }
 dispose(){
  while(this.lifetime.length)this.lifetime.pop()();
 }
}
export class Painter {
 constructor(target,{skySeed}={}){
  this.own=!(target instanceof Studio);
  this.studio=this.own?new Studio(target):target;
  const {gl,fixed,natural,noise,program}=this.studio;
  Object.assign(this,{gl,fixed,natural,noise,program});
  this.skySeed=skySeed??(Math.random()*4294967296)>>>0;
  this.disk=[];
  this.view=[W/2,H/2,1];
 }
 texture(...args){return this.studio.texture.apply(this,args)}
 geometry(v,tri,stride){
  const gl=this.gl,vao=gl.createVertexArray(),a=gl.createBuffer(),b=gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,a);
  gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0,Math.min(stride,4),gl.FLOAT,false,stride*4,0);
  if(stride===8){
   gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,32,16);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,tri,gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  this.disk.push(()=>{gl.deleteVertexArray(vao);gl.deleteBuffer(a);gl.deleteBuffer(b)});
  return {vao,n:tri.length};
 }
 clear(){
  const gl=this.gl;gl.bindVertexArray(null);
  if(this.air){this.air.destroy();this.air=null}
  while(this.disk.length)this.disk.pop()();
  this.weather=null;this.meshes=[];this.planes=null;
 }
 set(s){
  this.clear();
  const gl=this.gl;
  if(s.art?.naturalWidth>this.studio.maxTexture)throw Error('Use the software view for this texture');
  this.id=s.id;
  this.scene=s.info?-1:names.indexOf(s.id);
  this.fixed=s.info?this.studio.fixed:this.program(groundVertex,groundFragment);
  this.weather=new Weather(s.id,s.cut?[]:s.pieces,s.info);
  this.depth=null;
  this.range=null;
  if(!s.preview){
    const field=this.depth=depthField(s);
    this.range=this.texture(field.data,field.width,field.height,1,false);
  }
  const [mode,lx,ly]=s.info?.light||['d',1741,-148];
  const cold='nbrc'.includes(mode);
  this.light=new Float32Array([lx,ly,cold?1:0]);
  this.sea=new Float32Array(s.info?.sea||({
   'mat-14':[0,311,W,H],'mat-6':[959,257,1481,323],'gen-2':[0,570,W,H]
  }[s.id])||[0,0,W,H]);
  const flags=s.info?.env||'';
  this.conditions=new Float32Array(['dasinbrcmlh'.indexOf(mode),flags.includes('B')?3:flags.includes('W')?2:s.info?.shallow ? .48 : 1,Math.sign(this.weather.speed),flags.includes('U')?1:0]);
  this.stationary=new Set();
  if(s.info){
    s.pieces.forEach((p,i)=>{
      if(s.cut||['branch','stem','meadow','flower'].includes(p.material))this.stationary.add(i);
    });
    this.plate=this.atlas=this.texture(s.art,W,H);
    this.map=s.cut?this.texture(s.cut.field,W,H,4,false):this.texture(s.controls,mw,mh,4,false);
    if(s.cut)this.planes=makePlanes(this,s.cut);
    // Broad vegetation labels can encompass hills, tree trunks and stone.
    // Give only discrete, anchored cutouts permission to move.
    const masked=s.fiber.slice();
    for(let i=0;i<masked.length;i+=4){
      if(masked[i]>=8&&this.stationary.has(masked[i]-8))masked[i]=0;
    }
    this.fiber=this.texture(masked,mw,mh,4,false);
  }else{
    this.plate=this.texture(s.plate,W,H);
    this.atlas=this.texture(s.atlas,s.aw,s.ah);
    this.map=this.texture(s.controls,W,H,2,false);
    this.fiber=this.map;
  }
  this.reflection=environment(this,s);
  this.wake=surfaceWakes(s.info);
  this.keels=hulls(s.info.id);
  this.rect=s.info?this.geometry(new Float32Array([0,0,W,0,0,H,W,H]),new Uint16Array([0,1,2,1,2,3]),2)
    :this.geometry(...terrain(s.id,s),2);
  this.meshes=s.pieces.map((p,i)=>{
   if(this.stationary.has(i))return null;
   const {v,tri}=tessellate(p,s.fiber,s.preview);
   const [x,y,w,h,u,z]=p.box;
   const geo=this.geometry(v,tri,8);
   return {...geo,axis:new Float32Array(p.axis),params:new Float32Array([p.amplitude,2.87*i,p.fringe||0,Math.sign(this.weather.speed)]),tile:new Float32Array([u-x,z-y,1/s.aw,1/s.ah]),kind:materials.indexOf(p.material)};
  });
  this.air=s.info?elements(this):atmosphere(this);
  this.air.set?.(s);
  if(gl.getError()!==gl.NO_ERROR&&!gl.isContextLost())throw new Error('Unable to reserve texture memory');
 }
 // Keep weather, sky and pose continuous when a high-resolution print
 // finishes decoding. Only the colour texture changes. The reflection
 // model, camera planes and all joints remain in registered coordinates.
 replaceArt(img){
   const {gl,studio}=this;
   if(gl.isContextLost())return;
   if(img.naturalWidth>studio.maxTexture||this.plate!==this.atlas)throw Error('Print requires tiled drawing');
   gl.activeTexture(gl.TEXTURE0);
   gl.bindTexture(gl.TEXTURE_2D,this.plate);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,img);
   gl.generateMipmap(gl.TEXTURE_2D);
   if(gl.getError()!==gl.NO_ERROR)throw Error('Not enough texture space');
 }
 common(shader){
  const gl=this.gl,{prog,u}=shader;
  gl.useProgram(prog);
  gl.uniform3f(u.uView,...this.view);
  if(u.motionScale)gl.uniform1f(u.motionScale,this.motionScale??1);
  if(u.uLook)gl.uniform2fv(u.uLook,this.look||[0,0]);
  if(u.rangeMap)this.bind(4,this.range||this.map,u.rangeMap);
  const win=this.crop;
  if(u.uFrame)gl.uniform2f(u.uFrame,win?.full||gl.drawingBufferWidth,win?.tall||gl.drawingBufferHeight);
  if(u.uInset)gl.uniform2f(u.uInset,win?.x||0,win?win.tall-win.h-win.y:0);
  gl.uniform1f(u.time,this.weather.time);
  if(u.air)gl.uniform1f(u.air,this.weather.pressure);
  if(u.gust)gl.uniform1f(u.gust,this.weather.gust);
  if(u.scene)gl.uniform1i(u.scene,this.scene);
  if(u.source)gl.uniform3fv(u.source,this.light);
  if(u.lake)gl.uniform4fv(u.lake,this.sea);
  if(u.conditions)gl.uniform4fv(u.conditions,this.conditions);
  if(u.season)gl.uniform1f(u.season,this.weather.offset);
  return u;
 }
 bind(unit,tex,u){
  const gl=this.gl;
  gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tex);
  if(u)gl.uniform1i(u,unit);
 }
 draw(dt=0,view=this.view){
  if(!this.weather||this.gl.isContextLost())return;
  const gl=this.gl;
  this.weather.advance(dt);
  this.view=view;
  const win=this.crop;
  if(win?.cut)gl.viewport(-win.x,win.y+win.h-win.tall,win.full,win.tall);
  else gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  let u=this.common(this.fixed);
  this.bind(0,this.plate,u.paint);
  this.bind(1,this.map,u.map);
  this.bind(2,this.noise,u.grain);
  this.bind(3,this.fiber,u.fibers);
  this.bind(5,this.reflection||this.map,u.reflection);
  this.bind(6,this.planes?.under||this.plate,u.underpaint);
  gl.uniform1i(u.separated,Number(!!this.planes));
  gl.uniform1i(u.hasReflection,Number(!!this.reflection));
  gl.uniform4fv(u.wake,this.wake);
  if(u['keel[0]'])gl.uniform4fv(u['keel[0]'],this.keels);
  gl.bindVertexArray(this.rect.vao);gl.drawElements(gl.TRIANGLES,this.rect.n,gl.UNSIGNED_SHORT,0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  if(this.planes)this.planes.draw();
  u=this.common(this.natural);
  this.bind(0,this.atlas,u.surface);
  this.bind(1,this.map,u.mask);
  this.bind(3,this.fiber,u.fibers);
  for(let i=0;i<this.meshes.length;i++){
   const m=this.meshes[i];
   if(!m)continue;
   gl.uniform1i(u.kind,m.kind);
   if(u.group)gl.uniform1i(u.group,i+8);
   gl.uniform4fv(u.axis,m.axis);
   gl.uniform4fv(u.tile,m.tile);
   const {force,fabric}=this.weather.modes[i];
   gl.uniform4fv(u.dynamics,force);
   if(fabric)gl.uniform4fv(u['fold[0]'],fabric.position);
   gl.uniform4fv(u.params,m.params);
   gl.bindVertexArray(m.vao);
   gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);
  }
  this.air.draw(dt);
  gl.bindVertexArray(null);
 }
 dispose(){this.clear();if(this.own)this.studio.dispose()}
}

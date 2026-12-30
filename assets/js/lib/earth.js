// A north-up oblique camera over sampled surface elevation. Texture, routes,
// pins and pointer targets use the same ground projection. Heights are in
// metres with adjustable exaggeration. A terrain model is never a site claim.
import {heights} from '../content/atlas/elevations.js';
import {archive} from '../content/editions-art.js';
import {reduced} from './motion.js';
import {clamp} from './dom.js';
import {yScale} from './map-projection.js';
const sheets=new Map(),pending=new Map(),retry=new Map();
const hex=bytes=>[...new Uint8Array(bytes,0,9)].map(b=>b.toString(16).padStart(2,'0')).join('');
async function download(name){
  const [w,s,e,n,d,digest,len]=heights[name];
  const path='https://raw.githubusercontent.com/Wesley-D5/emmaus/'+archive+'/terrain/'+name+'.bin';
  async function check(bytes){
    if(!bytes||bytes.byteLength!==len)return false;
    if(!globalThis.crypto?.subtle)return false;
    return digest===hex(await crypto.subtle.digest('SHA-256',bytes));
  }
  let shelf,bytes;
  try{
    shelf=await caches.open('emmaus-topography-v1');
    const saved=await shelf.match(path);
    if(saved)bytes=await saved.arrayBuffer();
  }catch{}
  if(!await check(bytes)){
    if(navigator.onLine===false)throw Error('No stored relief');
    const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),17000);
    try{
      const res=await fetch(path,{credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal});
      if(!res.ok||res.redirected)throw Error('Missing elevations');
      bytes=await res.arrayBuffer();
      if(!await check(bytes))throw Error('Unverified heights');
      if(shelf)try{
        await shelf.put(path,new Response(bytes));
        for(const k of await shelf.keys())if(k.url.endsWith('/terrain/'+name+'.bin')&&k.url!==path)await shelf.delete(k);
      }catch{}
    }finally{clearTimeout(timer)}
  }
  const meta=new DataView(bytes),width=meta.getUint32(0,true),rows=meta.getUint32(4,true),unit=meta.getUint16(8,true);
  if(width!==(e-w)*d||rows!==(n-s)*d||unit>5)throw Error('Incorrect geographic extent');
  const count=width*rows;
  const packed=new Blob([new Uint8Array(bytes,10)]).stream().pipeThrough(new DecompressionStream('deflate'));
  const field=new Uint8Array(await new Response(packed).arrayBuffer());
  if(field.byteLength!==2*count)throw Error('Truncated elevations');
  const z=new Int16Array(count);
  for(let i=0,value=0;i<count;i++){
    if(i%width===0)value=0;
    const delta=field[i]|(field[i+count]<<8);
    value+=((delta>>>1)^-(delta&1));
    z[i]=unit*value;
  }
  const data={name,w,s,e,n,d,width,rows,z};
  sheets.set(name,data);
  return data;
}
function load(name){
  if(sheets.has(name))return Promise.resolve(sheets.get(name));
  if(!pending.has(name)){
    pending.set(name,download(name).catch(()=>{retry.set(name,Date.now()+35000);return null})
      .finally(()=>pending.delete(name)));
  }
  return pending.get(name);
}
function meter(grid,lon,lat){
  const {w,n,d,width,rows,z}=grid;
  const col=clamp((lon-w)*d-.5,0,width-1.001),row=clamp((n-lat)*d-.5,0,rows-1.001);
  const i=Math.floor(col),j=Math.floor(row),a=col-i,b=row-j,p=j*width+i;
  return (z[p]*(1-a)+z[p+1]*a)*(1-b)+(z[p+width]*(1-a)+z[p+width+1]*a)*b;
}
function layerFor(bounds,k){
  const options=[];
  for(const [name,[w,s,e,n,d]] of Object.entries(heights)){
    if(k<d*.52&&name!=='world')continue;
    if(bounds.w>=w&&bounds.e<=e&&bounds.n<=n&&bounds.s>=s)options.push(name);
  }
  return options.at(-1)||'world';
}
export function raisedGround(root,base,update,mini){
  let display,device,source,lastName,disposed=false,loading=false;
  let pitch=1,stride=1,amp=0,mean=0,origin=0,enabled=false,from=0,amount=0,since=0;
  let width=0,height=0,camera,surface=null,top,limit;
  const frame=()=>{if(!disposed)update()};
  function reveal(on){
    if(enabled===on)return;
    enabled=on;from=amount;since=performance.now();frame();
  }
  function demand(name){
    if(name===lastName&&(source?.name===name||loading||retry.get(name)>Date.now()))return;
    loading=true;lastName=name;
    const cached=sheets.get(name);
    if(cached){source=cached;loading=false;return}
    root.dataset.elevation='loading';
    load(name).then(data=>{
      if(disposed||lastName!==name)return;
      loading=false;
      if(data){source=data;if(!amount)since=performance.now()}
      else if(!source)root.dataset.elevation='offline';
      frame();
    });
  }
  function setup(){
    if(device)return;
    display=document.createElement('canvas');
    display.className='relief-mesh';
    display.setAttribute('aria-hidden','true');
    base.after(display);
    try{device=terrainGL(display,mini)}catch{}
    if(!device){
      const next=display.cloneNode();
      display.replaceWith(next);display=next;
      device=terrainCPU(display,mini);
    }
    if(device.type==='webgl'){
      const native=display;
      native.addEventListener('webglcontextlost',()=>{
        if(disposed||display!==native)return;
        display=native.cloneNode();
        native.replaceWith(display);
        device=terrainCPU(display,mini);
        frame();
      },{once:true});
    }
    display.hidden=true;
  }
  function prepare(view,on,now){
    camera=view;
    const {lat,lon,k,w,h,cy}=view;
    width=w;height=h;origin=cy;
    reveal(on);
    if(enabled){
      const dx=w*.5/k,dy=h*1.18/(k*yScale);
      demand(layerFor({w:lon-dx,e:lon+dx,s:lat-dy,n:lat+dy},k));
    }
    if(!source||(!enabled&&!amount))return false;
    setup();
    const t=reduced()?1:clamp((now-since)/690,0,1),target=enabled?1:0;
    amount=from+(target-from)*t*t*(3-2*t);
    if(t<1)frame();
    if(!amount){
      display.hidden=true;delete root.dataset.elevation;
      pitch=stride=1;amp=0;return false;
    }
    // Oblique orthographic projection. Keep spare ground behind high ridges.
    pitch=1-.39*amount;
    stride=pitch/(1+.43*amount);
    mean=meter(source,lon,lat);
    limit=Math.min(146,h*.187)*amount;
    amp=amount*clamp(k/22900+.0018,.0025,Math.min(.108,h/3500));
    top=cy+(-cy)/stride;
    return true;
  }
  const delta=meters=>limit*Math.tanh((meters-mean)*amp/Math.max(limit,.00001));
  const y=(flat,lon,lat)=>amount?origin+(flat-origin)*pitch-delta(meter(source,lon,lat)):flat;
  function flatY(px,py){
    if(!amount)return py;
    const {lon,lat,k,w}=camera;
    let a=origin+(py-origin)/pitch;
    const lng=lon+(px-w*.5)/k;
    for(let i=0;i<4;i++)a=origin+(py-origin+delta(meter(source,lng,lat-(a-origin)/(k*yScale))))/pitch;
    return a;
  }
  function render(moving){
    if(!surface||!amount)return;
    const {lat,lon,k}=camera;
    const cols=Math.round(clamp(width/(moving?6.8:3.55),mini?46:90,mini?148:360));
    const rows=Math.round(clamp(height/(moving?3.9:2.15),mini?52:98,mini?150:356));
    const span=pitch/stride;
    const lengths=(cols+1)*(rows+1);
    if(!values||lengths>values.length)values=new Float32Array(lengths);
    const stepX=width/k/cols,stepY=height/(stride*k*yScale)/rows;
    const x0=lon-width/(2*k),y0=lat-(top-origin)/(k*yScale);
    for(let j=0,p=0;j<=rows;j++){
      const v=y0-j*stepY;
      for(let i=0;i<=cols;i++)values[p++]=delta(meter(source,x0+i*stepX,v));
    }
    device.draw({base,values,cols,rows,span,width,height,origin,amount,moving});
    display.hidden=false;root.dataset.elevation=source.name;
    root.dataset.mesh=device.type;
  }
  let values;
  return {
    prepare(view,active,now){surface=prepare(view,active,now);return surface},
    get amount(){return amount},
    get pitch(){return pitch},
    get stride(){return stride},
    get shown(){return !!surface},
    y,flatY,render,
    close(){disposed=true;device?.close();display?.remove();device=source=values=null}
  };
}

function terrainGL(canvas,mini){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,stencil:false,preserveDrawingBuffer:false,powerPreference:'low-power'});
  if(!gl)return;
  const program=gl.createProgram();
  function compile(type,text){
    const shader=gl.createShader(type);
    gl.shaderSource(shader,'#version 300 es\nprecision highp float;\n'+text);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program,shader);gl.deleteShader(shader);
  }
  compile(gl.VERTEX_SHADER,`
    layout(location=0) in float elevation;
    uniform vec2 divs;
    uniform vec4 camera;
    out vec2 uv;
    out vec3 position;
    void main(){
      float n=divs.x+1.;
      uv=vec2(mod(float(gl_VertexID),n),floor(float(gl_VertexID)/n))/divs;
      float plane=(uv.y*camera.y-camera.z)*camera.w;
      position=vec3(uv.x*camera.x,plane,elevation);
      gl_Position=vec4(uv.x*2.-1.,1.-2.*(camera.z+plane-elevation)/camera.y,.95-1.9*uv.y,1.);
    }`);
  compile(gl.FRAGMENT_SHADER,`
    in vec2 uv;
    in vec3 position;
    uniform float angle;
    uniform sampler2D palette;
    out vec4 color;
    void main(){
      vec3 c=texture(palette,uv).rgb;
      vec3 n=normalize(cross(dFdy(position),dFdx(position)));
      if(n.z<0.) n=-n;
      vec3 sun=normalize(vec3(-.59,-.66,.82));
      float hill=dot(sun,n);
      float shadow=clamp(.48-hill,0.,1.);
      float pale=smoothstep(.043,.19,c.b-c.r);
      vec3 day=c*(.74+.4*clamp(hill,-.43,1.));
      day+=vec3(.085,.059,.028)*max(0.,hill-.58);
      day=mix(day,vec3(.06,.15,.20),.15*shadow);
      day=mix(day,c*vec3(.90,1.04,1.08),pale);
      float haze=pow(1.-uv.y,3.)*.47;
      day=mix(day,vec3(.76,.855,.91),haze);
      color=vec4(mix(c,day,angle),1.);
    }`);
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Terrain program unavailable');
  const index=gl.createBuffer(),v=gl.createBuffer(),tex=gl.createTexture();
  const loc=name=>gl.getUniformLocation(program,name);
  const divs=loc('divs'),camera=loc('camera'),angle=loc('angle');
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D,tex);
  for(const p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.LINEAR);
  for(const p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);
  gl.bindBuffer(gl.ARRAY_BUFFER,v);
  gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,1,gl.FLOAT,false,4,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,index);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
  gl.clearColor(.12,.26,.34,1);
  let nx=0,ny=0,count=0;
  return {type:'webgl',draw({base,values,cols,rows,span,width,height,origin,amount}){
    if(canvas.width!==base.width||canvas.height!==base.height){
      canvas.width=base.width;canvas.height=base.height;
    }
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    if(nx!==cols||ny!==rows){
      nx=cols;ny=rows;
      count=ny*(2*(nx+1)+1);
      const ids=new Uint32Array(count);
      for(let row=0,p=0;row<ny;row++){
        for(let col=0;col<=nx;col++){
          const j=row*(nx+1)+col;
          ids[p++]=j;ids[p++]=j+nx+1;
        }
        ids[p++]=0xffffffff;
      }
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,ids,gl.STATIC_DRAW);
    }
    gl.bufferData(gl.ARRAY_BUFFER,values.subarray(0,(cols+1)*(rows+1)),gl.STREAM_DRAW);
    gl.uniform2f(divs,cols,rows);
    gl.uniform4f(camera,width,height,origin,span);
    gl.uniform1f(angle,amount);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,base);
    gl.drawElements(gl.TRIANGLE_STRIP,count,gl.UNSIGNED_INT,0);
  },close(){
    gl.deleteBuffer(v);gl.deleteBuffer(index);gl.deleteTexture(tex);gl.deleteProgram(program);
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }};
}
// With an orthographic lens, every column is an independent line of sight.
// Traverse from distant rows to near rows so foreground crests hide the valley.
// This keeps the map usable in WebViews where hardware acceleration is off.
function terrainCPU(canvas,mini){
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true});
  const stamp=document.createElement('canvas'),paper=stamp.getContext('2d',{willReadFrequently:true});
  let out;
  return {type:'scanline',draw({base,values,cols,rows,span,width,height,origin,amount,moving}){
    const fit=Math.min(1.4,Math.sqrt((moving?182000:mini?270000:1360000)/(width*height)));
    const w=Math.ceil(width*fit),h=Math.ceil(height*fit);
    if(!out||canvas.width!==w||canvas.height!==h){
      canvas.width=stamp.width=w;canvas.height=stamp.height=h;
      out=ctx.createImageData(w,h);
    }
    paper.drawImage(base,0,0,w,h);
    const pix=paper.getImageData(0,0,w,h).data;
    const output=out.data,sy=h/height;
    for(let x=0;x<w;x++){
      const px=x*cols/w,x0=Math.floor(px),x1=px-x0;
      let prev;
      for(let j=0,i=x0;j<=rows;j++,i+=cols+1){
        const z=values[i]*(1-x1)+values[i+1]*x1;
        const v=(origin+(j/rows*height-origin)*span-z)*sy;
        if(j&&v>prev){
          const grad=(values[i+1]-values[i])*cols/width;
          const light=clamp(1+amount*(grad*.24+((v-prev)*rows/(h*span)-1)*-.26),.48,1.18);
          const lo=Math.max(0,Math.ceil(prev)),hi=Math.min(h,Math.ceil(v));
          for(let y=lo;y<hi;y++){
            const src=(Math.min(h-1,Math.floor((j-1+(y-prev)/(v-prev))*h/rows))*w+x)*4;
            const k=(y*w+x)*4;
            output[k]=pix[src]*light;output[k+1]=pix[src+1]*light;output[k+2]=pix[src+2]*light;output[k+3]=255;
          }
        }
        prev=v;
      }
    }
    ctx.putImageData(out,0,0);
  },close(){stamp.width=stamp.height=canvas.width=canvas.height=1;out=null}};
}

// A local cubic filter gives a continuous surface normal across cell edges.
// Positive weights bound the result by the measured ground heights.
function profileAt(sheet,lon,lat){
  const {w,n,d,width,rows,z}=sheet;
  const col=clamp((lon-w)*d-.5,1,width-2.001),row=clamp((n-lat)*d-.5,1,rows-2.001);
  const ix=Math.floor(col),iy=Math.floor(row),a=col-ix,b=row-iy,u=1-a,v=1-b;
  const x0=u*u*u,x1=4-6*a*a+3*a*a*a,x2=4-6*u*u+3*u*u*u,x3=a*a*a;
  const p=(iy-1)*width+ix;
  const y0=z[p-1]*x0+z[p]*x1+z[p+1]*x2+z[p+2]*x3;
  const q=p+width,r=q+width,s=r+width;
  const y1=z[q-1]*x0+z[q]*x1+z[q+1]*x2+z[q+2]*x3;
  const y2=z[r-1]*x0+z[r]*x1+z[r+1]*x2+z[r+2]*x3;
  const y3=z[s-1]*x0+z[s]*x1+z[s+1]*x2+z[s+2]*x3;
  return (y0*v*v*v+y1*(4-6*b*b+3*b*b*b)+y2*(4-6*v*v+3*v*v*v)+y3*b*b*b)/36;
}
// Pick the most detailed elevation grid that covers the entire orbit.
// Keep sites close to the edge of a tile on a wider continuous sheet.
export async function highlands(point,region=false) {
  const [lon,lat]=point,north=1/111.195,east=north/Math.cos(lat*Math.PI/180);
  const plans=Object.entries(heights).reverse();
  for(const [name,[w,s,e,n,d]] of plans){
    const width=Math.max(region?38:10,Math.min(278,12000/d));
    const r=width*1.76;
    if(name!=='world'&&(lon-r*east<w||lon+r*east>e||lat-r*north<s||lat+r*north>n))continue;
    const g=await load(name);if(!g)continue;
    const at=(x,y)=>profileAt(g,lon+x*east,lat+y*north);
    const base=at(0,0);
    const now=[];
    for(let a=-8;a<=8;a++)for(let b=-8;b<=8;b++){
      if(a*a+b*b<=64)now.push(at(a*width/10,b*width/10));
    }
    now.sort((a,b)=>a-b);
    const span=now[Math.floor(now.length*.946)]-now[Math.floor(now.length*.054)];
    const exaggeration=clamp(.073*1000*width/Math.max(span,75),1,5.5);
    return {at,base,span,width,exaggeration,d,point,name};
  }
}

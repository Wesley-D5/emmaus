// A small relief field, shared by the ground, water, lights and drapery.
// Keep a wide support around each protected figure to keep the face and
// torso on one plane. Let the near bank travel ahead of distant hills.
const width=96,height=40;
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);
function diffuse(source){
 const temp=new Float32Array(source.length);
 for(let pass=0;pass<3;pass++){
  for(let i=0;i<source.length;i++){
   const x=i%width;
   let sum=0;
   for(let j=-3;j<=3;j++)sum+=source[i+Math.min(width-1-x,Math.max(-x,j))];
   temp[i]=sum/7;
  }
  for(let i=0;i<source.length;i++){
   const y=Math.floor(i/width);
   let sum=0;
   for(let j=-3;j<=3;j++)sum+=temp[i+width*Math.min(height-1-y,Math.max(-y,j))];
   source[i]=sum/7;
  }
 }
}
// A versioned scene may include a tiny, lossless inverse-depth field
// prepared from its original composition. Horizontal prediction keeps
// the extra download small, including in a collection saved for offline use.
export function decodeDepth(bytes){
 if(bytes.length!==width*height)throw Error('Incomplete camera surface');
 const out=new Uint8Array(bytes.length);
 for(let i=0;i<bytes.length;i++){
   const prev=i%width?out[i-1]:i>=width?out[i-width]:0;
   out[i]=prev+bytes[i];
 }
 return out;
}
export function depthField({controls,fiber,info,camera}){
 if(camera)return field(camera);
 // Older saved scenes retain their original camera until they are refreshed.
 const cols=info?480:1942,rows=info?208:809;
 const z=new Float32Array(width*height),body=new Float32Array(z.length);
 for(let k=0;k<z.length;k++){
   const x=k%width,y=Math.floor(k/width),v=(y+.5)/height;
   let people=0,sky=0,near=0,water=0;
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
    const a=Math.floor((x+(i+.5)/4)*cols/width);
    const b=Math.floor((y+(j+.5)/4)*rows/height);
    const at=(b*cols+a)*(info?4:2);
    if(info){
      if(controls[at+2])people++;
      if(!controls[at+1])sky++;
      if(fiber[at]>7){
       const type=info.parts[fiber[at]-8][0];
       if(type===3||type===4)people++;
       if(type<=2||type===5)near++;
      }
    }else if(controls[at+1]>110)people++;
    if(controls[at]>120)water++;
   }
   body[k]=Math.min(1,people*.22);
   const land=.13+.19*ease((v-.17)/.35)+.63*ease((v-.57)/.42);
   z[k]=land+(.06-land)*sky/16+(.69-land)*near/16+(.03+.055*v)*water/16;
 }
 diffuse(z);diffuse(body);
 const data=new Uint8Array(z.length);
 for(let i=0;i<data.length;i++){
   const weight=ease(body[i]*5.4);
   data[i]=Math.round(Math.min(1,z[i]*(1-weight)+.46*weight)*255);
 }
 return field(data);
}
function field(data){
 // Bilinear sampling also keeps any overlaid details in the same space.
 const sample=(x,y)=>{
  const a=Math.max(0,Math.min(width-1.001,x*width-.5));
  const b=Math.max(0,Math.min(height-1.001,y*height-.5));
  const dx=a%1,dy=b%1,j=Math.floor(a)+Math.floor(b)*width;
  const line=k=>data[k]*(1-dx)+data[k+1]*dx;
  return (line(j)*(1-dy)+line(j+width)*dy)/255-.46;
 };
 return {data,width,height,sample};
}

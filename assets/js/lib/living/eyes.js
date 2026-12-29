// Camera tracking is intentionally absent from app startup. Fetch the
// four pinned assets on first use, then keep image data inside this tab.
const base='https://raw.githubusercontent.com/Wesley-D5/emmaus/b23a43d3325af1a3b4ff175936067fb6da553bb1/vision/1/';
const files={
  'vision.js':'hBJD+ubodaq8FO4VeO24yj63GKqikUaF3tua0Zil5D4=',
  'loader.js':'Z7StZ5RJcSs3EfKXmlgPiTmA4F5szsdMiRSQlDh+2LQ=',
  'engine.wasm':'GaUhI/EwEbwQZVbVxA9d7aki4BIg67msypsscpK9ASI=',
  'eyes.bin':'ZBhOIpsmMQe8K4BMZiXbE0H/K7cxh0sLzC/mVE4Lyf8='
};
async function localAssets(signal,make){
  const cache=await globalThis.caches?.open('emmaus-portal-v1').catch(()=>null);
  const get=async file=>{
    const url=base+file;
    const read=async response=>{
      if(!response?.ok)return;
      const data=await response.arrayBuffer();
      const hash=await crypto.subtle.digest('SHA-256',data);
      if(btoa(String.fromCharCode(...new Uint8Array(hash)))!==files[file])return;
      return data;
    };
    let data=cache&&await read(await cache.match(url).catch(()=>null)).catch(()=>null);
    if(!data){
      const res=await fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',signal});
      data=await read(res);
      if(!data)throw new Error('No model');
      cache?.put(url,new Response(data)).catch(()=>{});
    }
    if(signal.aborted)throw signal.reason;
    return make(data,file.endsWith('.js')?'text/javascript':file.endsWith('.wasm')?'application/wasm':'application/octet-stream');
  };
  const [library,wasmLoaderPath,wasmBinaryPath,model]=await Promise.all(Object.keys(files).map(get));
  return {library,wasmLoaderPath,wasmBinaryPath,model};
}
// Worker receives a single bitmap at a time. Only eleven location pairs for
// eyes, irises and nose leave it. No face ID, emotion or recording.
const workerCode=`
let vision=null;
const pointIds=[33,133,362,263,468,473,1,159,145,386,374];
self.onmessage=async event=>{
  const {assets,image,now}=event.data;
  try {
    if(assets){
      const {library,model,...paths}=assets;
      const {FaceLandmarker}=await import(library);
      vision=await FaceLandmarker.createFromOptions(paths,{
        baseOptions:{modelAssetPath:model,delegate:'CPU'},runningMode:'VIDEO',
        numFaces:1,minFaceDetectionConfidence:.6,minFacePresenceConfidence:.56,
        minTrackingConfidence:.56,outputFaceBlendshapes:false,outputFacialTransformationMatrixes:false
      });
      self.postMessage({ready:true});
    }else if(image){
      const row=vision.detectForVideo(image,now).faceLandmarks[0];
      const pose=row?.length>=478?pointIds.map(i=>[row[i].x,row[i].y]):null;
      self.postMessage({pose});
    }
  }catch(error){self.postMessage({error:String(error.message).slice(0,96)})}
  finally{image?.close?.()}
};`;
export async function makeTracker(signal){
  const urls=[];
  let worker,detector,active,timer,closer;
  const make=(data,type)=>{
    const url=URL.createObjectURL(new Blob([data],{type}));urls.push(url);return url;
  };
  const clean=()=>{
    clearTimeout(timer);
    worker?.terminate();worker=null;
    detector?.close();detector=null;
    for(const url of urls)URL.revokeObjectURL(url);
    urls.length=0;
    closer?.();active?.(null);
  };
  signal.addEventListener('abort',clean,{once:true});
  const assets=await localAssets(signal,make);
  if(signal.aborted)throw signal.reason;
  if(globalThis.OffscreenCanvas&&globalThis.createImageBitmap&&globalThis.Worker){
    try{
      worker=new Worker(make(workerCode,'text/javascript'));
      await new Promise((resolve,reject)=>{
        closer=reject;timer=setTimeout(()=>reject(new Error('Worker unavailable')),18000);
        worker.onmessage=e=>e.data.ready?resolve():reject(e.data.error);
        worker.onerror=e=>{e.preventDefault();reject(e.message)};
        worker.postMessage({assets});
      });
      worker.onmessage=event=>{active?.(event.data.pose||null);active=null};
      worker.onerror=e=>{e.preventDefault();active?.(null);active=null};
      return {thread:'worker',async detect(video,now){
        const image=await createImageBitmap(video);
        if(!worker||signal.aborted){image.close();return null}
        return new Promise(resolve=>{active=resolve;worker.postMessage({image,now},[image])});
      }};
    }catch{
      worker?.terminate();worker=null;
    }finally{closer=null;clearTimeout(timer)}
  }
  if(signal.aborted)throw signal.reason;
  const {library,model,...paths}=assets;
  const {FaceLandmarker}=await import(library);
  if(signal.aborted)throw signal.reason;
  detector=await FaceLandmarker.createFromOptions(paths,{
    baseOptions:{modelAssetPath:model,delegate:'CPU'},runningMode:'VIDEO',
    numFaces:1,minFaceDetectionConfidence:.6,minFacePresenceConfidence:.56,
    minTrackingConfidence:.56,outputFaceBlendshapes:false,outputFacialTransformationMatrixes:false
  });
  if(signal.aborted){detector.close();throw signal.reason}
  return {thread:'main',async detect(video,now){
    const row=detector?.detectForVideo(video,now)?.faceLandmarks[0];
    return row?.length>=478?[33,133,362,263,468,473,1,159,145,386,374].map(i=>[row[i].x,row[i].y]):null;
  }};
}
const average=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];
const bounded=x=>Math.max(-1,Math.min(1,x));
const smooth=(x,gain,dead=.017)=>Math.tanh(Math.sign(x)*Math.max(0,Math.abs(x)-dead)*gain);
export function eyeMotion(){
  let home=null,last=null,gaze=[0,0],samples=[];
  return {
    reset(){home=last=null;gaze=[0,0];samples=[]},
    measure(row){
      if(!row||row.length<11||!row.every(p=>p?.every(Number.isFinite)))return;
      const [a,b,c,d,irisA,irisB,nose,topA,botA,topB,botB]=row;
      const left=average(a,b),right=average(c,d),eye=average(left,right);
      const dx=right[0]-left[0],dy=right[1]-left[1];
      const dist=Math.hypot(dx,dy);
      if(dist<.038||dist>.72||eye[0]<.06||eye[0]>.94)return;
      const open=(botA[1]-topA[1]+botB[1]-topB[1])/dist;
      if(open>.125){
        const iris=average(irisA,irisB);
        const lids=average(average(topA,botA),average(topB,botB));
        gaze=[(iris[0]-eye[0])/dist,(iris[1]-lids[1])/dist];
      }
      const pose=[eye[0],eye[1],dist,(nose[0]-eye[0])/dist,(nose[1]-eye[1])/dist,...gaze];
      if(!home){
        if(open<=.125)return;
        samples.push(pose);
        if(samples.length<6)return;
        home=pose.map((_,i)=>samples.map(r=>r[i]).sort((a,b)=>a-b)[3]);
        last=[0,0,0];
      }
      // Reflect front-camera x coordinates into screen space. The baseline
      // is the pupil distance, so the same physical motion works near or far.
      const x=-(pose[0]-home[0])/home[2],y=(pose[1]-home[1])/home[2];
      const turn=pose[3]-home[3],nod=pose[4]-home[4];
      const targets=[
        bounded(smooth(x,1.3)-.26*smooth(turn,3.7)-.21*smooth(gaze[0]-home[5],23,.009)),
        bounded(smooth(y,1.14)+.22*smooth(nod,3)+.17*smooth(gaze[1]-home[6],26,.008)),
        smooth(dist/home[2]-1,2,.035)
      ];
      last=targets.map((v,i)=>Math.abs(v-last[i])<.019?last[i]:last[i]+(v-last[i])*(i===2?.22:.42));
      return last;
    }
  };
}

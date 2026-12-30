"""Package digital elevation samples for the 3-D atlas.

Uses the NOAA ETOPO 2022 15 arcsecond surface grids and Mapzen Skadi
elevations used by terrain.py. Files contain numerical heights, north up.
Inputs: original Atlas terrain folder, output archive directory and optional
folder of missing terrain tiles. A committed manifest pins the exact bytes.
"""
from pathlib import Path
from PIL import Image
import sys, gzip, zlib, hashlib, json, struct
import numpy as np

source = Path(sys.argv[1])
dest = Path(sys.argv[2]) / 'terrain'
extra = Path(sys.argv[3]) if len(sys.argv) > 3 else source
dest.mkdir(parents=True, exist_ok=True)
layers = dict(world=(-13,6,73,50,20), east=(12,21,54,44,60),
              levant=(28,27,42,37,120), hills=(34,30,37,34,450),
              lake=(35,32,36,33,1200), judah=(35,31,36,32,1200))

def fetch(name):
    return extra / name if (extra / name).is_file() else source / name

def values(w,s,e,n,res):
    high = res>240
    step = 1 if high else 15
    dec = 3600 // (step*res)
    result = np.full(((n-s)*res, (e-w)*res),-9999,np.int16)
    for y in range(s//step*step,n,step):
        for x in range(w//step*step,e,step):
            a,b,t,d = max(x,w),min(x+step,e),min(y+step,n),max(y,s)
            if high:
                path=fetch(f'N{y:02d}E{x:03d}.hgt.gz')
                raw=np.frombuffer(gzip.open(path,'rb').read(),dtype='>i2').reshape(3601,3601)[:-1,:-1]
            else:
                path=fetch('N%02d%s%03d.tif'%(y+step,'E' if x>=0 else 'W',abs(x)))
                with Image.open(path) as tile:
                    assert tile.size==(3600,3600)
                    raw=np.asarray(tile)
            rr=dec*res
            z=raw[(y+step-t)*rr:(y+step-d)*rr,(a-x)*rr:(b-x)*rr]
            z=z.reshape((t-d)*res,dec,(b-a)*res,dec).mean(axis=(1,3),dtype=np.float32)
            # Display oceans at water level. Preserve low inland regions,
            # including land below sea level around the Dead Sea and Jordan.
            xx=np.arange(a*res,b*res)[None,:]/res+.5/res
            yy=t-(np.arange((t-d)*res)[:,None]+.5)/res
            jordan=(yy>29.84)&(yy<33.06)&(xx>34.91)&(xx<35.95)
            floor=np.where(jordan,np.where(yy>32.683,-212,-434),0)
            z=np.maximum(floor,z)
            result[(n-t)*res:(n-d)*res,(a-w)*res:(b-w)*res]=np.round(z)
    assert result.min()>-500 and result.max()<9100
    return result

index={}
for name,box in layers.items():
    path=dest/(name+'.bin')
    z=values(*box)
    q=2 if box[4]>240 else 5
    z=np.rint(z/q).astype('i2')
    row=np.diff(z,axis=1,prepend=np.zeros((len(z),1),dtype='i2'))
    delta=((row<<1)^(row>>15)).astype('<u2')
    out=struct.pack('<IIH',z.shape[1],z.shape[0],q)+zlib.compress(delta.view('u1').reshape(-1,2).T.copy().tobytes(),6)
    path.write_bytes(out)
    index[name]=[*box,hashlib.sha256(out).hexdigest()[:18],len(out)]
    print(name,box,z.shape,len(out),flush=True)
manifest = Path(__file__).resolve().parents[2]/'assets/js/content/atlas/elevations.js'
manifest.write_text('// Geographic bounds, samples per degree, integrity digest and length.\nexport const heights='+json.dumps(index,indent=2)+';\n')

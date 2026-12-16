"""Convert numerical elevation grids and coast polygons to Emmaus atlas data.

Run from a folder with terrain/ and world/ inputs. This is a geographic
visualization of modern elevation. It makes no claims about ancient borders.
The output uses longitude, latitude in degrees and north-up rows.
"""
from pathlib import Path
import gzip
import json
import sys

import numpy as np
from scipy.ndimage import gaussian_filter, distance_transform_edt, label, binary_fill_holes
import rasterio
from rasterio.features import rasterize
from rasterio.enums import Resampling
import shapefile
from shapely.geometry import shape
from shapely import box, make_valid, get_parts

ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'assets/js/content/atlas'
GRIDS={'world':(-13,6,73,50,40),'east':(12,21,54,44,80),
       'levant':(28,27,42,37,240),'hills':(34,30,37,34,900),
       'lake':(35,32,36,33,3600),'judah':(35,31,36,32,3600)}

def mesh(bounds):
    w,s,e,n,d=bounds
    high=d>240
    step=1 if high else 15
    dem=np.zeros(((n-s)*d,(e-w)*d),np.float32)
    for x in range(w//step*step,e,step):
        for y in range(s//step*step,n,step):
            if high:
                tile=Path('terrain')/f'N{y:02d}E{x:03d}.hgt.gz'
                data=np.frombuffer(gzip.open(tile,'rb').read(),dtype='>i2').reshape(3601,3601)
                grid=data[:-1,:-1].reshape(d,3600//d,d,3600//d).mean(axis=(1,3),dtype=np.float32)
            else:
                tile=Path('terrain')/('N%02d%s%03d.tif'%(y+step,'E' if x>=0 else 'W',abs(x)))
                with rasterio.open(tile) as src:
                    grid=src.read(1,out_shape=(step*d,step*d),resampling=Resampling.average)
            left,right=max(x,w),min(x+step,e)
            bottom,top=max(y,s),min(y+step,n)
            dem[(n-top)*d:(n-bottom)*d,(left-w)*d:(right-w)*d]=grid[(y+step-top)*d:(y+step-bottom)*d,(left-x)*d:(right-x)*d]
    return dem

def geometries(layer,bounds):
    reader=shapefile.Reader('world/ne_10m_'+layer+'.shp')
    domain=box(*bounds[:4])
    # Natural Earth distributes multipart shapes. Clip a part at a time to
    # avoid simplifying the inland shores of small islands away.
    for item in reader.iterShapeRecords(bbox=bounds[:4]):
        geom=shape(item.shape.__geo_interface__)
        for part in get_parts(geom):
            if not domain.intersects(part.envelope):continue
            if not part.is_valid: part=make_valid(part)
            g=part.intersection(domain)
            if not g.is_empty: yield g,item.record.as_dict()

def ground(bounds,grid):
    w,s,e,n,d=bounds
    shapes=[(g,1) for g,r in geometries('land',bounds) if g.area*d*d>.2]
    for g,r in geometries('lakes',bounds):
        if 'reservoir' in r['featurecla'].lower() or r['dam_name']:continue
        if g.area*d*d>.12:shapes.append((g,0))
    solid=rasterize(shapes,grid.shape,transform=rasterio.transform.from_origin(w,n,1/d,1/d),
                     fill=0,dtype='uint8').astype(bool)

    # The generalized polygon at 1:10m puts several town markers in
    # the lake. Trace a representative waterline on the underlying grid.
    if d>=900 and w<=35 and s<=32 and e>=36 and n>=33:
        ys=slice((n-33)*d,(n-33)*d+round(.33*d))
        xs=slice(round((35.45-w)*d),round((35.74-w)*d))
        delta=grid[ys,xs]
        basins,_=label(delta<=-208)
        sea=basins==basins[round(.18*d),round(.14*d)]
        solid[ys,xs]=~binary_fill_holes(sea)
    return solid

def colors(z,land,bounds):
    w,s,e,n,d=bounds
    lo=(np.arange(z.shape[1],dtype=np.float32)+.5)[None,:]/d+w
    la=n-(np.arange(z.shape[0],dtype=np.float32)+.5)[:,None]/d
    # Hypsometric colour bands, blended toward ochre in arid areas. These are
    # aesthetic tints for elevation and lighting, not reconstructed land cover.
    arid=np.clip((33.8-la)*.38,0,1)*np.clip((lo-3)*.18,0,1)
    arid=np.maximum(arid,np.clip((lo-36)*.35,0,.9)*np.clip((40-la)*.27,0,1))
    arid=np.maximum(arid,np.clip((30.5-la)*.27,0,1))
    alt=np.clip(z,-440,4100)
    slant=np.zeros_like(z)
    for sig,m,weight in ((.72,1.0,.45),(2.4,.93,.36),(7.5,.9,.19)):
        north,east=np.gradient(gaussian_filter(alt,sig))
        incline=(north*.75+east*.68)*d/95000
        slant+=np.tanh(incline*(7.8 if d<=80 else 5.8)*m)*weight
    valley=np.tanh((alt-gaussian_filter(alt,4))/120)
    if d<100:slant*=1.16
    coastal=distance_transform_edt(~land).astype('float32')
    r=np.exp(-coastal/(2.5+d*.017))
    depth=np.clip(-z/2900,0,1)
    bands=[-440,-80,75,250,570,1050,1550,2550,3600,4200]
    greens=np.array([[199,169,131],[184,181,133],[156,177,132],[149,168,125],[184,175,130],
        [213,185,138],[193,154,109],[160,125,97],[213,201,178],[248,239,212]])
    dry=np.array([[224,180,123],[221,189,142],[233,208,157],[227,198,144],[227,189,137],
        [218,172,115],[211,155,98],[164,118,83],[218,194,163],[248,237,209]])
    foam=[98,175,175];water=[43,108,126];deep=[28,67,93]
    raster=np.empty((*z.shape,3),dtype=np.uint8)
    for k in range(3):
        a=np.interp(alt,bands,greens[:,k]).astype('float32')
        b=np.interp(alt,bands,dry[:,k]).astype('float32')
        tint=(a*(1-arid)+b*arid)
        shade=70*slant+12*valley
        sea=(water[k]+depth*(deep[k]-water[k]))*(1-r)+foam[k]*r
        sea+=np.exp(-((coastal-1.1)/.83)**2)*17
        sea+=4.5*np.exp(-((coastal-5)/1.5)**2)
        raster[:,:,k]=np.clip(np.where(land,tint+shade,sea),0,255).astype('uint8')
    return raster

def watercourses():
    rivers=[]
    for g,props in geometries('rivers_lake_centerlines',GRIDS['world']):
        rank=props['scalerank']
        if props['featurecla']!='River': continue
        name=props['name_en'] or props['name'] or ''
        if name in ('Jordan','Euphrates','Tigris','Nile','Orontes','Litani','Jabbok'):rank=1
        if rank>7:continue
        for line in get_parts(g.simplify(.005 if rank<=4 else .011)):
            if line.geom_type!='LineString' or line.length<.09:continue
            rivers.append([rank,name,[round(p,4) for xy in line.coords for p in xy[:2]]])
    (OUT/'rivers.js').write_text('// Adapted from Natural Earth, 1:10m.\nexport const RIVERS = '+
        json.dumps(rivers,ensure_ascii=False,separators=(',',':'))+';\n')
    print('River segments',len(rivers),flush=True)

if __name__=='__main__':
    OUT.mkdir(exist_ok=True,parents=True)
    watercourses()
    for name,bounds in GRIDS.items():
        if len(sys.argv)>1 and name not in sys.argv[1:]:continue
        print('Grid',name,bounds,flush=True)
        z=mesh(bounds)
        land=ground(bounds,z)
        points=colors(z,land,bounds)
        rows,cols,_=points.shape
        points.tofile(f'{name}.{cols}x{rows}.rgb')
        print('Done',rows,cols,land.mean(),flush=True)
        del z,land,points

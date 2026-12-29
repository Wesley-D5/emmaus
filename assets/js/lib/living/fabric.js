// Three coupled vibration modes on a strip cut along the drape or sail.
// Velocities carry wind energy from a pinned seam to a free hem. The
// fourth channel is the accumulated take-up in length from those folds.
// Dimensions are in painting pixels, displacements in multiples of amplitude.
const rows=9;
export class Fabric {
  constructor(part,seed){
    const [a,b,c,d]=part.axis;
    this.length=Math.max(1,Math.hypot(c-a,d-b));
    this.amp=Math.max(.001,part.amplitude);
    this.sail=part.material==='sail';
    this.phase=seed*3.6+(a*.005+b*.001);
    this.span=Math.min(1.36,Math.max(.36,this.length/310));
    this.position=new Float32Array(rows*4);
    this.velocity=new Float32Array(rows*4);
    this.rest=new Float32Array(rows);
    this.offset=new Float32Array(rows);
    this.speed=(this.sail?18:14)/Math.sqrt(this.span);
    for(let j=1;j<rows;j++){
      const s=j/(rows-1);
      this.rest[j]=s*s*(1.64-.64*s);
      this.offset[j]=s*(this.sail?4.1:2.9)*this.span;
    }
  }
  step(dt,time,bend,twist,flutter,front){
    const {position:p,velocity:v,sail,phase,rest,speed,offset}=this;
    const t=time*(sail?3.54:2.86)+phase;
    const lift=.72+.16*Math.sin(time*.73+phase)+.29*front;
    // A free boundary has no pull from beyond the last vertex. Advance
    // velocities first, before changing any position in this time step.
    for(let j=1;j<rows;j++){
      const k=j*4, r=j/(rows-1);
      const next=j===rows-1?k:k+4;
      const wave=t-offset[j]+.47*twist;
      const cross=Math.sin(wave*1.57+.43*flutter+phase);
      const a=rest[j],pressure=lift*(.41+.59*r)*r;
      const driveX=a*(.86*bend+.23*twist)+pressure*(.61*Math.sin(wave)+.25*cross+.12*flutter*r);
      const driveY=pressure*(.94*Math.cos(wave)+.34*cross+.36*twist)+a*.28*bend;
      const torque=pressure*(.63*twist+.44*Math.sin(wave*1.18+phase)+.19*flutter);
      for(let l=0;l<3;l++){
        const i=k+l, target=l===0?driveX:l===1?driveY:torque;
        const tension=speed*speed*(p[i-4]+p[next+l]-2*p[i]);
        const stiffness=l===0?58:l===1?77:96;
        v[i]+=dt*(tension+stiffness*(target-p[i])-(l===0?6.9:8.2)*v[i]);
      }
    }
    const h=this.length/(rows-1),q=this.amp/h;
    for(let k=4;k<p.length;k+=4){
      for(let i=k;i<k+3;i++)p[i]+=dt*v[i];
      const x=(p[k]-p[k-4])*q,z=(p[k+1]-p[k-3])*q;
      p[k+3]=p[k-1]-(1-Math.sqrt(Math.max(.80,1-x*x-z*z)))/q;
    }
  }
}

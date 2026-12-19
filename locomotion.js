// The feet advance in world metres, independently of camera and packet rate.
// Local +Z points forward. Split lateral and forward travel for strafing.
export function gait(){
 let x,z,phase=0,forward=0,side=0,carry=0,pitch=0;
 // This object belongs to one character and is reused for every frame.
 const pose={};
 return (px,pz,yaw,dt,scale,busy,aim=0)=>{
  const dx=px-(x??px),dz=pz-(z??pz),d=Math.hypot(dx,dz);
  x=px;z=pz;
  const snap=d>Math.max(.9,dt*10)||dt<=0;
  const travel=snap?0:d/scale;
  const k=1-Math.exp(-Math.min(.12,dt)*16);
  const weight=Math.min(1,travel/Math.max(.0001,dt*1.65))/Math.max(d,.00001);
  const c=Math.cos(yaw),s=Math.sin(yaw);
  forward+=((dz*c+dx*s)*weight-forward)*k;
  side+=((dx*c-dz*s)*weight-side)*k;
  if(snap)forward=side=0;
  carry+=(Number(busy)-carry)*k;
  pitch+=(aim-pitch)*k;
  phase=(phase+Math.min(1.6,travel*4.4))%(2*Math.PI);
  const step=Math.sin(phase),amount=Math.hypot(forward,side);
  pose.lift=Math.cos(phase)*amount;
  pose.swing=step*forward;
  pose.strafe=step*side;
  pose.rise=.033*step*step*amount;
  pose.lean=forward*.105;
  pose.roll=-side*.11+step*amount*.036;
  pose.carry=carry;pose.pitch=pitch;
  return pose
 }
}

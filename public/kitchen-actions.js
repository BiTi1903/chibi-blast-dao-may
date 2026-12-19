export const kitchenActions={kiss:'Hôn gió',jump:'Nhảy',dance:'Nhảy múa',laugh:'Cười',lie:'Nằm',cry:'Khóc'};
export const actionDuration=4200;

// The room only carries a start time and an action. Each client blends the pose
// over the walking rig, leaving the ground contact and world heading intact.
export function performGesture(model,kind,age){
 const {close,spine,knees}=model.joints;
 close.position.set(0,0,0);close.rotation.set(0,0,0);
 if(!kind)return;
 const t=age/1000,k=Math.min(1,t*3,(actionDuration-age)*.003);
 const blend=k*k*(3-2*k),wave=Math.sin(t*7),beat=Math.abs(Math.sin(t*6));
 const {limbs:[l,a,r,b],top}=model;
 const raise=(arm,v)=>arm.rotation.x-=v*blend;
 if(kind==='lie'){
  close.rotation.x=-Math.PI*.5*blend;
  close.position.set(0,.40*blend,.77*blend);
  top.rotation.x+=blend*(.23+.025*Math.sin(t*4));
  a.rotation.z-=.65*blend;b.rotation.z+=.65*blend
 }else if(kind==='dance'){
  spine.rotation.z+=.26*wave*blend;top.rotation.y+=.37*wave*blend;
  a.rotation.z-=blend*(1.7+wave);b.rotation.z+=blend*(1.7-wave);
  l.rotation.x+=.5*wave*blend;r.rotation.x-=.5*wave*blend;
  close.position.y=beat*.09*blend
 }else if(kind==='jump'){
  const f=t*1.3%1,h=4*f*(1-f);
  close.position.y=h*.57*blend;
  a.rotation.z-=blend*(.52+2*h);b.rotation.z+=blend*(.52+2*h);
  for(const knee of knees)knee.rotation.x+=h*.7*blend
 }else if(kind==='kiss'){
  const send=(1-Math.cos(t*5))*.5;
  raise(b,2.5-send);b.rotation.y-=.52*(1-send)*blend;
  top.rotation.z+=.23*blend;spine.rotation.x+=.16*send*blend
 }else{
  const sad=kind==='cry';
  raise(a,sad?2.47+.19*wave:1.31);raise(b,sad?2.47-.19*wave:1.31);
  a.rotation.y+=.46*blend;b.rotation.y-=.46*blend;
  top.rotation.x+=(sad?.27:-.24)*blend;
  spine.rotation.x+=blend*(.15+.14*beat);spine.position.y+=.065*beat*blend
 }
}

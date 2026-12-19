import {skinOf,fabrics} from './closet.js?v=6c22d16aa352';
import * as T from './three.module.min.js?v=6c22d16aa352';
import {pi,group,ivory,brass} from './models.js?v=6c22d16aa352';

// Palm origin sits at the grip. The sleeve is fitted between the wrist and elbow on every pose.
export function hands(S,parent,user){
 const skin=skinOf(user.look),{ball,cyl,box,ring,batch,bar}=S;
 const sleeve=()=>fabrics[user.look?.[22]]||[0xe84575,0x2678dc,0x9943d7,0x10826e][user.hero];
 const arms=[-1,1].map(side=>{
  const root=group(parent),palm=group(root),arm=group(root),fingers=[];
  ball(palm,0,0,0,.101,.071,.133,skin,18);
  ball(palm,-side*.078,.012,-.051,.048,.046,.096,skin,14).rotation.y=side*.54;
  batch(palm);
  for(let i=0;i<4;i++){
   const digit=group(palm,side*(i-1.5)*.045,.006,-.086+Math.abs(i-1.3)*.012);
   ball(digit,0,.003,-.033,.027,.032,.069-(i===3?.014:0),skin);
   ball(digit,0,-.009,-.091,.024,.024,.026,skin);
   batch(digit);digit.rotation.y=side*(1.5-i)*.114;fingers.push(digit)
  }
  const cloth=cyl(arm,0,.5,0,.129,1,sleeve(),.088);
  cyl(palm,0,0,.117,.077,.124,skin).rotation.x=pi/2;
  const cuff=group(palm,0,0,.157);
  cyl(cuff,0,0,0,.098,.084,ivory,.11).rotation.x=pi/2;
  ring(cuff,0,0,.012,.105,.009,brass);
  ball(cuff,0,.106,.006,.015,.007,.015,brass);
  if(user.look?.[44]){
   ring(cuff,0,0,0,.111,.014,S.metal(user.look));
   for(let k=-1;k<2;k++)S.jewel(cuff,k*.056,.117-Math.abs(k)*.014,0,k?.018:.041,user.look[44],user.look,k===0).rotation.x=-pi/2
  }
  batch(cuff);batch(cuff,true);
  return {root,arm,palm,cuff,fingers,side,cloth}
 });
 const end=new T.Vector3(),axis=new T.Vector3(),up=new T.Vector3(0,1,0);
 function pose(i,x,y,z,elbow,scale=1,grip=.36,twist=.28){
  const {palm,cuff,arm,side,cloth,fingers}=arms[i];
  cloth.material=S.mat(sleeve());
  palm.position.set(x,y,z);palm.scale.setScalar(scale);
  end.fromArray(elbow);axis.copy(end).sub(palm.position);
  palm.rotation.set(.53,side*.21,twist*side,'YXZ');
  palm.rotation.y=side*.22+Math.atan2(axis.x,Math.max(.05,axis.z))*.7;
  fingers.forEach((d,n)=>d.rotation.x=-grip*(.97-n*.065));
  palm.updateMatrix();
  arm.position.copy(cuff.position).applyMatrix4(palm.matrix);
  axis.copy(end).sub(arm.position);
  arm.scale.set(scale,Math.max(.01,axis.length()),scale);
  arm.quaternion.setFromUnitVectors(up,axis.normalize())
 }
 return {arms,pose}
}

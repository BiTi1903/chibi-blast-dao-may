// Only an explicit look input changes yaw. Keep the whole avatar in the frustum
// by lifting the eye as the camera arm shortens near a wall.
export function kitchenCamera(at,yaw,pitch,third){
 if(!third)return {x:at.x,y:1.63,z:at.z,angle:pitch};
 const sin=Math.sin(yaw),cos=Math.cos(yaw);
 const wall=(limit,v,dir)=>Math.abs(dir)<1e-6?Infinity:(limit-Math.sign(dir)*v)/Math.abs(dir);
 const d=Math.max(0,Math.min(2.58,wall(5.34,at.x,sin),wall(4.70,at.z,cos)));
 const tilt=Math.max(.29,Math.min(.92,pitch+.11));
 const y=Math.max(1.06+(2.58-d)*.82,Math.min(3.65,1.06+(d+.67)*Math.tan(tilt)));
 return {x:at.x+d*sin,y,z:at.z+d*cos,angle:Math.atan2(y-1.06,d+.67)}
}

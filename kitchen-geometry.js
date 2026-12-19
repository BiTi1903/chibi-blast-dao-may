import * as T from './three.module.min.js?v=3f74c932025c';
import {RoundedBoxGeometry} from './rounded.js?v=3f74c932025c';
const pi=Math.PI,tau=2*pi,ivory=0xfff9e8,gold=0xffba3a,mint=0x2ebba3;
const {sin,cos,max}=Math;
const mix=(a,b,f)=>new T.Color(a).lerp(new T.Color(b),f).getHex();
// Store one indexed geometry per solid or transparent batch. Reuse a small
// palette of unit primitives, never arbitrary radii or player colour as keys.
const primitive=new Map();
function cached(key,make){
 if(!primitive.has(key))primitive.set(key,make());
 return primitive.get(key)
}
const v=new T.Vector3(),m=new T.Matrix4(),norm=new T.Matrix3(),hue=new T.Color(),rot=new T.Quaternion(),pos=new T.Vector3(),sc=new T.Vector3(),angles=new T.Euler();
function place(x,y,z,w,h,d,rx,ry,rz){
 return m.compose(pos.set(x,y,z),rot.setFromEuler(angles.set(rx,ry,rz,'YXZ')),sc.set(w,h,d))
}
// RoundedBoxGeometry provides triangles with repeated positions & normals.
// Join those once for all ice cubes, toppings and measuring marks.
function bevel(){
 const {position,normal}=new RoundedBoxGeometry(1,1,1,1,.16).attributes;
 const seen=new Map(),p=[],n=[],indices=[];
 for(let i=0;i<position.count;i++){
  const value=v.fromBufferAttribute(position,i).toArray(),key=value.map(x=>x.toFixed(5)).join();
  if(!seen.has(key)){
   seen.set(key,p.length/3);p.push(...value);n.push(...v.fromBufferAttribute(normal,i).toArray())
  }
  indices.push(seen.get(key))
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(indices);
 return g
}
class Batch{
 constructor(data={p:[],n:[],c:[],i:[]},world=new T.Matrix4()){this.data=data;this.world=world}
 at(x,y,z,yaw=0,s=1,rx=0,rz=0){
  return new Batch(this.data,new T.Matrix4().multiplyMatrices(this.world,place(x,y,z,s,s,s,rx,yaw,rz)))
 }
 shape(g,c,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  const {p,n,c:rgb,i}=this.data,{position,normal}=g.attributes,base=p.length/3;
  place(x,y,z,w,h,d,rx,ry,rz).premultiply(this.world);
  norm.getNormalMatrix(m);hue.set(c);
  for(let j=0;j<position.count;j++){
   v.fromBufferAttribute(position,j).applyMatrix4(m);p.push(v.x,v.y,v.z);
   v.fromBufferAttribute(normal,j).applyNormalMatrix(norm);n.push(v.x,v.y,v.z);
   rgb.push(hue.r,hue.g,hue.b)
  }
  if(g.index)for(const k of g.index.array)i.push(k+base);
  else for(let j=0;j<position.count;j++)i.push(base+j)
 }
 ball(c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,N=8){
  this.shape(cached('s'+N,()=>new T.SphereGeometry(1,N,max(4,N>>1))),c,x,y,z,w,h,d,rx,ry,rz)
 }
 cube(c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  this.shape(cached('b',bevel),c,x,y,z,w,h,d,rx,ry,rz)
 }
 disk(c,x,y,z,r,h,rb=r,N=24,rx=0,rz=0){
  const g=rb===r?cached('d'+N,()=>new T.CylinderGeometry(1,1,1,N)):new T.CylinderGeometry(1,rb/r,1,N);
  this.shape(g,c,x,y,z,r,h,r,rx,0,rz)
 }
 hoop(c,x,y,z,r,t,N=24,arc=tau,rx=-pi/2){
  this.shape(new T.TorusGeometry(r,t,6,N,arc),c,x,y,z,1,1,1,rx)
 }
 lathe(c,profile,N=32){
  this.shape(new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),N),c,0,0,0)
 }
 finish(parent,glass=false){
  const {p,n,c,i}=this.data;
  if(!p.length)return;
  const geom=new T.BufferGeometry();
  for(const [name,data] of [['position',p],['normal',n],['color',c]])geom.setAttribute(name,new T.Float32BufferAttribute(data,3));
  geom.setIndex(i);
  const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:glass?90:26,specular:glass?0xffffff:0x161213});
  if(glass)Object.assign(mat,{transparent:true,opacity:.24,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
  const mesh=new T.Mesh(geom,mat);mesh.castShadow=!glass;mesh.receiveShadow=true;parent.add(mesh)
 }
}

function leaf(b,c){
 b.ball(c,0,.006,0,.022,.006,.043,.12,0,0,12);
 b.ball(mix(c,0xf6ed96,.36),0,.011,0,.0018,.002,.041,.12)
}
function berry(b,c){
 b.lathe(c,[[0,0],[.021,.003],[.029,.011],[.03,.021],[.018,.048],[.007,.059],[0,.06]],12);
 for(let i=0;i<14;i++){
  const a=i*2.4,r=.029-i*.001;
  b.ball(0xffde83,r*cos(a),.016+i*.0026,r*sin(a),.0022,.0028,.0022)
 }
 for(let i=0;i<4;i++)leaf(b.at(.018*cos(i*1.57),.003,.018*sin(i*1.57),pi/2-i*1.57,.56),0x49a534)
}
function emblem(b,c){
 b.ball(c,0,0,0,.031,.031,.005,0,0,0,16);
 for(const s of [-1,1]){
  b.ball(ivory,s*.008,.011,.005,.005,.014,.004,0,0,-s*.18);
  b.ball(0xffb4a5,s*.008,.013,.008,.002,.008,.001,0,0,-s*.18)
 }
 b.ball(ivory,0,-.006,.005,.020,.016,.006,0,0,0,14);
 for(const s of [-1,1]){
  b.ball(0x452131,s*.008,-.005,.011,.002,.003,.0015);
  b.ball(0xff998c,s*.012,-.01,.0105,.003,.002,.0015)
 }
 b.ball(0xa74a49,0,-.009,.011,.002,.0015,.0015)
}

export {Batch,cached,leaf,berry,emblem,pi,tau,ivory,gold,mint,mix};

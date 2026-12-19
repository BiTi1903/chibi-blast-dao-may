// Only the chosen palette and shape indices go into a character save.
import {skinPaint} from './closet.js?v=9c8dad3c06fe';
let loading;
function models(){
 return loading??=new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src=new URL('./vision/face-api.min.js',import.meta.url);
  script.onerror=err=>{script.remove();reject(err)};
  script.onload=async()=>{
   try{
    const api=window.faceapi;
    await api.tf.setBackend('cpu');
    const dir=new URL('./vision',import.meta.url).href;
    await Promise.all([api.nets.tinyFaceDetector.loadFromUri(dir),api.nets.faceLandmark68TinyNet.loadFromUri(dir)]);
    resolve(api)
   }catch(err){script.remove();reject(err)}
  };
  document.head.append(script)
 }).catch(e=>{loading=null;throw e})
}
export async function suggest(file){
 if(file.size>12*1024*1024||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Ảnh JPG, PNG hoặc WebP tối đa 12 MB.');
 const img=await createImageBitmap(file),c=document.createElement('canvas');
 const scale=Math.min(1,640/Math.max(img.width,img.height));
 c.width=Math.max(6,Math.round(img.width*scale));c.height=Math.max(6,Math.round(img.height*scale));
 const ctx=c.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(img,0,0,c.width,c.height);img.close();
 const api=await models(),result=await api.detectAllFaces(c,new api.TinyFaceDetectorOptions({inputSize:320,scoreThreshold:.43})).withFaceLandmarks(true);
 if(result.length!==1)throw Error('Ảnh cần một khuôn mặt rõ, nhìn thẳng.');
 const p=result[0].landmarks.positions;
 const dist=(a,b)=>Math.hypot(p[a].x-p[b].x,p[a].y-p[b].y);
 const w=dist(0,16)||1,h=dist(27,8)||1;
 const sample=(a,b,t=.5)=>{
  const x=Math.max(2,Math.min(c.width-3,Math.round(p[a].x*(1-t)+p[b].x*t)));
  const y=Math.max(2,Math.min(c.height-3,Math.round(p[a].y*(1-t)+p[b].y*t)));
  const data=ctx.getImageData(x-2,y-2,5,5).data;
  return [0,1,2].map(i=>{let v=0;for(let j=i;j<data.length;j+=4)v+=data[j];return v/25})
 };
 const left=sample(2,30),right=sample(14,30);
 const rgb=left.map((n,i)=>(n+right[i])/2);
 const err=v=>rgb.reduce((d,x,i)=>d+(x-((v>>(16-i*8))&255))**2,0);
 const skin=skinPaint.reduce((best,n,i)=>err(n)<err(skinPaint[best])?i:best,0);
 const eyes=dist(37,41)/Math.max(1,dist(36,39))+dist(43,47)/Math.max(1,dist(42,45));
 const brow=sample(18,20),iris=sample(37,40);
 // No gender prediction. Use the free face variants for the player's selection.
 return {15:skin,12:+(w/h>1.48),10:+(eyes>.62),11:+(iris[0]>90),13:+(dist(31,35)/w>.24),8:brow[0]>106?2:1,37:eyes<.37?2:0,40:+(dist(48,54)/w>.37)}
}

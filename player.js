import {cleanLook,lookFor} from './closet.js?v=7002c7ff6bf9';
export const petMilestones=[0,100,400,1000];
export const petStage=xp=>Math.max(0,petMilestones.findLastIndex(n=>xp>=n));
export const genders=['Nữ','Nam'];
export const choices=[1,0];
export function initialLook(hero){
 const look=cleanLook();
 look[29]=1;look[30]=2;look[31]=2;
 // Basic outfits only. The third person on the welcome banner is decorative.
 if(hero===1){
  look[8]=1;look[15]=8;look[21]=2;look[22]=2;look[47]=2;look[48]=2
 }else{
  look[7]=2;look[8]=2;look[9]=1;look[21]=1;look[22]=8;look[23]=1;look[24]=2;
  look[46]=1;look[47]=1;look[48]=1
 }
 return look
}
export function player(data={}){
 const u={name:'Tân Binh',hero:0,xp:0,coins:0,gems:30,gun:Array.from({length:4},()=>[0,0,0]),
  owned:Array(7).fill(0),sound:true,assist:true,rounds:0,kills:0,wins:0,...data};
 const old=u.hero;
 u.hero=old===1||old===3?1:0;
 if(old===2||old===3){
  u.gun[u.hero]=u.gun[u.hero].map((n,i)=>Math.max(n,u.gun[old]?.[i]||0));
  if(u.heroNames?.[old])u.heroNames[u.hero]=u.heroNames[old]
 }
 u.look=Array.isArray(u.look)?lookFor(u.hero,u.look):initialLook(u.hero);
 u.look[51]=petStage(u.xp);
 u.looks={[u.hero]:u.look};
 return u
}

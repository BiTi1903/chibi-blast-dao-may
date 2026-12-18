import {dishes} from './orders.js';

// Core management config inspired by My Sushi Story (Tiem Sushi Mo Uoc).
export const STARTER_DISHES=[6,1,5,0]; // Sushi, Mi ramen, Tra sua, Burger bo

export const RANKS=[
 {id:'bronze1',name:'Đồng I',badge:'🥉',facility:0,service:0,food:0,reward:0,vipRate:0.12,bonus:1},
 {id:'bronze2',name:'Đồng II',badge:'🥉',facility:40,service:35,food:45,reward:180,vipRate:0.16,bonus:1.1},
 {id:'silver1',name:'Bạc I',badge:'🥈',facility:95,service:85,food:100,reward:320,vipRate:0.21,bonus:1.22},
 {id:'silver2',name:'Bạc II',badge:'🥈',facility:165,service:150,food:170,reward:520,vipRate:0.26,bonus:1.36},
 {id:'gold1',name:'Vàng I',badge:'🥇',facility:250,service:225,food:255,reward:800,vipRate:0.32,bonus:1.52},
 {id:'gold2',name:'Vàng II',badge:'🥇',facility:350,service:310,food:350,reward:1200,vipRate:0.38,bonus:1.7},
 {id:'platinum',name:'Bạch Kim',badge:'💎',facility:470,service:410,food:460,reward:1800,vipRate:0.44,bonus:1.9},
 {id:'diamond',name:'Kim Cương',badge:'👑',facility:620,service:530,food:590,reward:2800,vipRate:0.5,bonus:2.15}
];

export const STAFF=[
 {
  id:'greeter',
  name:'Bé Miu · Lễ tân',
  role:'Chào khách & gọi khách VIP',
  icon:'🏮',
  person:5,
  baseCost:90,
  stepCost:110,
  max:5,
  servicePerLv:30,
  desc:lv=>'Khách đến nhanh hơn +'+(lv*18)+'%, tỉ lệ khách VIP +'+(lv*4)+'%'
 },
 {
  id:'chef',
  name:'Bếp Trưởng Gạo',
  role:'Tự nhận đơn & nấu siêu tốc',
  icon:'👨‍🍳',
  person:3,
  baseCost:120,
  stepCost:140,
  max:5,
  servicePerLv:38,
  desc:lv=>'Tự động nấu món, tốc độ bếp +'+(lv*20)+'%'
 },
 {
  id:'waiter',
  name:'Bé Cốm · Phục vụ',
  role:'Tự bưng món ra bàn',
  icon:'🍱',
  person:4,
  baseCost:110,
  stepCost:130,
  max:5,
  servicePerLv:34,
  desc:lv=>'Tự động bưng món & tăng kiên nhẫn khách +'+(lv*15)+'%'
 },
 {
  id:'cashier',
  name:'Bé Sóc · Thu ngân',
  role:'Tự thu xu & dọn bàn',
  icon:'💰',
  person:9,
  baseCost:100,
  stepCost:125,
  max:5,
  servicePerLv:32,
  desc:lv=>'Tự thu tiền dọn bàn, tiền boa +'+(lv*12)+'%'
 }
];

export const FACILITIES=[
 {
  id:'tables',
  name:'Bàn ghế quán',
  icon:'🪑',
  tiers:['Bàn gỗ mây','Bàn tre Nhật','Bàn gỗ anh đào','Bàn gỗ hinoki','Bàn hoàng gia'],
  costs:[0,110,240,420,680],
  scores:[15,45,90,150,225],
  effect:lv=>'Tiền boa +'+(lv*10)+'% · Khách ăn vui hơn'
 },
 {
  id:'belt',
  name:'Quầy bếp & băng chuyền',
  icon:'🍣',
  tiers:['Quầy gỗ mini','Băng chuyền tre','Băng chuyền tự động','Bếp đôi cao tốc','Bếp 5 sao Đảo Mây'],
  costs:[0,140,300,520,820],
  scores:[20,55,105,175,260],
  effect:lv=>'Tốc độ nấu +'+(lv*16)+'% · Sức chứa bếp '+(2+lv)+' món'
 },
 {
  id:'decor',
  name:'Trang trí & đèn lồng',
  icon:'🎐',
  tiers:['Đèn giấy nhỏ','Đèn lồng đỏ','Cây hoa anh đào','Góc trà đạo','Lễ hội ánh sáng'],
  costs:[0,95,210,380,620],
  scores:[10,40,85,140,210],
  effect:lv=>'Kiên nhẫn +'+(lv*8)+' giây · Khách VIP +'+(lv*4)+'%'
 },
 {
  id:'counter',
  name:'Quầy thu ngân',
  icon:'🧾',
  tiers:['Hộp gỗ nhỏ','Máy tính tiền','Quầy gỗ sồi','Quầy đá cẩm thạch','Quầy Kim Cương'],
  costs:[0,125,270,470,750],
  scores:[10,35,75,130,195],
  effect:lv=>'Doanh thu toàn quán +'+(lv*8)+'%'
 }
];

export function ensureSushiShop(user){
 const shop=user.shop??={count:0,sum:0,revenue:0,days:0};
 shop.saved??=[];
 shop.favorites??=[];
 shop.rank??=0;
 shop.ideas??=3;
 shop.unlocked??=[...STARTER_DISHES];
 shop.dishLv??={};
 for(const id of shop.unlocked){
  if(!shop.dishLv[id]||shop.dishLv[id]<1)shop.dishLv[id]=1;
 }
 shop.staff??={greeter:0,chef:0,waiter:0,cashier:0};
 for(const s of STAFF)shop.staff[s.id]??=0;
 shop.fac??={tables:0,belt:0,decor:0,counter:0};
 for(const f of FACILITIES)shop.fac[f.id]??=0;
 shop.vipServed??=0;
 shop.bestCombo??=0;
 return shop;
}

export function dishUnlockCost(id){
 const base=dishes[id]?.[1]||60;
 return {coins:Math.round(base*1.8),ideas:2};
}

export function dishUpgradeCost(id,lv){
 const base=dishes[id]?.[1]||60;
 return Math.round(base*(1.2+lv*0.95));
}

export function dishPrice(shop,id){
 const base=dishes[id]?.[1]||60;
 const lv=shop.dishLv?.[id]||1;
 const rankMul=RANKS[shop.rank||0]?.bonus||1;
 const counterMul=1+(shop.fac?.counter||0)*0.08;
 return Math.round(base*(1+(lv-1)*0.32)*rankMul*counterMul);
}

export function staffUpgradeCost(s,lv){
 return s.baseCost+lv*s.stepCost;
}

export function shopScores(shop){
 const facility=FACILITIES.reduce((sum,f)=>sum+(f.scores[shop.fac?.[f.id]||0]||0),0);
 const service=STAFF.reduce((sum,s)=>sum+(shop.staff?.[s.id]||0)*s.servicePerLv,0)+Math.min(60,Math.floor((shop.count||0)*1.5));
 let food=0;
 for(const id of shop.unlocked||[]){
  const lv=shop.dishLv?.[id]||1;
  food+=10+(lv-1)*14;
 }
 return {facility,service,food,total:facility+service+food};
}

export function nextRankInfo(shop){
 const idx=(shop.rank||0)+1;
 if(idx>=RANKS.length)return null;
 const target=RANKS[idx];
 const cur=shopScores(shop);
 const ready=cur.facility>=target.facility&&cur.service>=target.service&&cur.food>=target.food;
 return {idx,target,cur,ready};
}

export function promoteShop(user){
 const shop=ensureSushiShop(user);
 const info=nextRankInfo(shop);
 if(!info||!info.ready)return {ok:false,reason:'Chưa đủ điểm để thăng hạng.'};
 shop.rank=info.idx;
 user.coins=(user.coins||0)+info.target.reward;
 shop.ideas=(shop.ideas||0)+3;
 return {ok:true,rank:info.target,reward:info.target.reward,ideas:3};
}

export function unlockDish(user,id){
 const shop=ensureSushiShop(user);
 if(id<0||id>=dishes.length)return {ok:false,reason:'Món không hợp lệ.'};
 if(shop.unlocked.includes(id))return {ok:false,reason:'Món đã mở khóa rồi.'};
 const cost=dishUnlockCost(id);
 if((user.coins||0)<cost.coins)return {ok:false,reason:'Cần '+cost.coins+' xu để nghiên cứu món này.'};
 if((shop.ideas||0)<cost.ideas)return {ok:false,reason:'Cần '+cost.ideas+' 💡 Ý tưởng (phục vụ khách để nhận).'};
 user.coins-=cost.coins;
 shop.ideas-=cost.ideas;
 shop.unlocked.push(id);
 shop.dishLv[id]=1;
 return {ok:true,id,name:dishes[id][0]};
}

export function upgradeDish(user,id){
 const shop=ensureSushiShop(user);
 if(!shop.unlocked.includes(id))return {ok:false,reason:'Hãy mở khóa món trước.'};
 const lv=shop.dishLv[id]||1;
 if(lv>=5)return {ok:false,reason:'Món đã đạt tối đa 5★!'};
 const cost=dishUpgradeCost(id,lv);
 if((user.coins||0)<cost)return {ok:false,reason:'Cần '+cost+' xu để nâng cấp món.'};
 user.coins-=cost;
 shop.dishLv[id]=lv+1;
 return {ok:true,id,lv:lv+1,name:dishes[id][0]};
}

export function upgradeStaff(user,staffId){
 const shop=ensureSushiShop(user);
 const s=STAFF.find(x=>x.id===staffId);
 if(!s)return {ok:false,reason:'Nhân viên không tồn tại.'};
 const lv=shop.staff[s.id]||0;
 if(lv>=s.max)return {ok:false,reason:'Nhân viên đã đạt cấp tối đa!'};
 const cost=staffUpgradeCost(s,lv);
 if((user.coins||0)<cost)return {ok:false,reason:'Cần '+cost+' xu để '+(lv?'đào tạo':'tuyển dụng')+'.'};
 user.coins-=cost;
 shop.staff[s.id]=lv+1;
 return {ok:true,staff:s,lv:lv+1};
}

export function upgradeFacility(user,facId){
 const shop=ensureSushiShop(user);
 const f=FACILITIES.find(x=>x.id===facId);
 if(!f)return {ok:false,reason:'Hạng mục không tồn tại.'};
 const lv=shop.fac[f.id]||0;
 if(lv>=f.tiers.length-1)return {ok:false,reason:'Đã nâng cấp tối đa!'};
 const cost=f.costs[lv+1];
 if((user.coins||0)<cost)return {ok:false,reason:'Cần '+cost+' xu để nâng cấp.'};
 user.coins-=cost;
 shop.fac[f.id]=lv+1;
 return {ok:true,facility:f,lv:lv+1,tier:f.tiers[lv+1]};
}

export function cookDuration(shop,fever=false){
 const base=7;
 const speed=1+(shop.staff?.chef||0)*0.2+(shop.fac?.belt||0)*0.16;
 return Math.max(1.8,+(base/speed*(fever?0.55:1)).toFixed(1));
}

export function patienceLimit(shop){
 return 55+(shop.fac?.decor||0)*8+(shop.staff?.waiter||0)*6;
}

export function tipBonus(shop,vip,fast,combo){
 const facPct=(shop.fac?.tables||0)*0.1;
 const cashPct=(shop.staff?.cashier||0)*0.12;
 const baseTip=(fast?14:6)+(vip?22:0)+Math.min(20,combo*3);
 return Math.round(baseTip*(1+facPct+cashPct));
}

export function vipChance(shop){
 const base=RANKS[shop.rank||0]?.vipRate||0.12;
 return Math.min(0.75,base+(shop.staff?.greeter||0)*0.04+(shop.fac?.decor||0)*0.04);
}

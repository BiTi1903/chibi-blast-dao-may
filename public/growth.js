export const missions=[
 ['cook','Làm xong 1 món',1,120,2],
 ['serve','Phục vụ 1 khách',1,130,3],
 ['garden','Thoát 1 mê cung',1,160,3],
 ['upgrade','Nâng súng 1 lần',1,200,4],
 ['play','Hoàn thành 1 trận',1,250,5],
 ['kills','Hạ 3 đối thủ',3,240,4],
 ['tea','Pha 1 ly trà sữa',1,100,2],
 ['pizza','Nướng 1 pizza',1,100,2],
 ['happy','Nhận đánh giá từ 3 sao',1,150,3],
 ['gardens','Thoát 2 mê cung',2,200,4]
];
export const steps=[0,3,6,10];
export const rank=user=>steps.filter(n=>(user.tasksDone||0)>=n).length;
export const milestones=['Nhỏ xíu','Lấp lánh','Tỏa sáng','Ngôi sao'];
export function resetDaily(user,date=new Date().toLocaleDateString('sv')){
 if(user.daily?.date!==date)user.daily={date,claimed:[],done:[]};
 const d=user.daily;
 d.done??=[];d.claimed??=[];
 if(!d.upgrade&&[0,1].every(i=>user.gun?.[i]?.length===3&&user.gun[i].every(n=>n>=4)))d.master=true;
 user.tasksDone??=0;
 for(const [key] of missions)d[key]??=0;
 return d
}
export function advanceTasks(user,add={},date){
 const d=resetDaily(user,date),before=rank(user),fresh=[];
 for(const [key,,target] of missions){
  d[key]+=Math.max(0,Number(key==='upgrade'&&d.master?add.play:add[key])||0);
  if(d[key]>=target&&!d.done.includes(key)){
   d.done.push(key);user.tasksDone++;fresh.push(key)
  }
 }
 const level=rank(user);
 user.look[50]=level-1;
 return {fresh,level,grew:level>before}
}
export function progress(user){
 const level=rank(user),count=user.tasksDone||0;
 return '<div class="growthTrack"><div><b>★ Chibi cấp '+level+' · '+milestones[level-1]+'</b><small>'+count+' nhiệm vụ</small></div>'+
 '<progress aria-label="Tiến độ lớn lên" max="10" value="'+Math.min(10,count)+'"></progress>'+
 '<div>'+steps.slice(1).map((v,i)=>'<span class="'+(v<=count?'reached':'')+'">'+(v<=count?'✓ ':'')+v+' · '+['Vương miện','Cánh','Hào quang'][i]+'</span>').join('')+'</div>'+
 '<small>'+(level===4?'Bạn đã đạt cỡ chibi lớn nhất!':'Thêm '+(steps[level]-count)+' nhiệm vụ để lớn hơn một chút. Tự mở đồ ngay khi hoàn thành.')+'</small></div>'
}

import {symbol} from './symbols.js?v=f5ec3b22d9bd';

const steps=[
 ['#menu [data-act=dress]','shirt','Tủ đồ','Chọn đồ rồi chạm <b>Mặc ngay</b>.'],
 ['#shopGold','extra','Cửa hàng','Thử đồ miễn phí. Dùng vàng mua đồ, làm nhiệm vụ để mở khóa Pet và trang phục.'],
 ['#map','users','Chế độ chơi','Chọn trò để chơi ngay. Chạm <b>Tạo phòng</b> để mời bạn.'],
 ['#menu [data-act=quests]','quest','Kiếm vàng','Chơi Bom Hoa, bắn súng hoặc phục vụ khách. Nhận thêm vàng ở <b>Nhiệm vụ</b>.'],
 ['#menu [data-act=kitchen]','cook','Bếp','Ghim công thức nếu cần. Mở quán, giao món đúng bàn rồi chạm đồng vàng để thu tiền.'],
 ['#menu [data-act=maze]','maze','Mê cung','Tìm cổng xanh trước đối thủ.']
];
export function tour(tone){
 return new Promise(resolve=>{
  const d=document.createElement('dialog');d.id='islandTour';d.setAttribute('aria-labelledby','tourTitle');
  d.innerHTML='<div class="beacon"></div><section><div class="tourTop"><b></b><button data-tour="skip">Bỏ qua</button></div><div class="tourStory" aria-live="polite"></div><div class="tourKeys"><button data-tour="prev" class="light" aria-label="Quay lại">'+symbol('prev')+'</button><div></div><button class="yellow" data-tour="next"></button></div></section>';
  document.body.append(d);
  const $=s=>d.querySelector(s),card=$('section'),spot=$('.beacon'),next=$('[data-tour=next]');
  let n=0;
  function locate(){
   if(!d.open)return;
   let target=document.querySelector(steps[n][0]);
   if(target?.id==='shopGold'&&!target.offsetWidth)target=document.querySelector('[data-act=wallet]');
   if(!target?.offsetWidth){spot.hidden=true;return}
   spot.hidden=false;
   const r=target.getBoundingClientRect();
   Object.assign(spot.style,{left:r.left-5+'px',top:r.top-5+'px',width:r.width+10+'px',height:r.height+12+'px'});
   const h=d.clientHeight,half=(h-card.offsetHeight)/2;
   const left=(d.clientWidth-card.offsetWidth)/2;
   const middle=r.right<left-10||r.left>d.clientWidth-left+10;
   const top=middle?half:r.top+r.height/2<h/2?Math.max(r.bottom+22,half):Math.min(r.top-card.offsetHeight-21,half);
   card.style.top=Math.max(8,Math.min(h-card.offsetHeight-12,top))+'px'
  }
  function paint(){
   const [,icon,title,body]=steps[n];
   $('.tourTop b').textContent='3 ANH EM  ·  '+(n+1)+' / '+steps.length;
   $('.tourStory').innerHTML='<div>'+symbol(icon)+'<h2 id="tourTitle">'+title+'</h2></div><p>'+body+'</p>';
   $('.tourKeys div').innerHTML=steps.map((_,i)=>'<i class="'+(i===n?'on':'')+'"></i>').join('');
   $('[data-tour=prev]').disabled=n===0;
   next.innerHTML=n===steps.length-1?'Vào chơi '+symbol('enter'):'Tiếp '+symbol('next');
   locate();next.focus({preventScroll:true})
  }
  d.onclick=e=>{
   const k=e.target.closest('button')?.dataset.tour;
   if(!k)return;tone();
   if(k==='skip'||k==='next'&&n===steps.length-1){d.close();return}
   n=Math.max(0,n+(k==='prev'?-1:1));paint()
  };
  const resize=new ResizeObserver(locate);
  d.onclose=()=>{resize.disconnect();d.remove();resolve()};
  d.showModal();paint();resize.observe(d);resize.observe(card);document.fonts?.ready.then(locate)
 })
}

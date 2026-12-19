// 0–6 keep the original equipment slots for existing profiles.
export const hairPaint=[0,0x432538,0x965134,0xffb23e,0xfa5c93,0xb08bea,0x469bde,0x60ccb3,0xe0dcec,0xcb3846];
export const skinPaint=[0xffcca3,0xffe4ca,0xeaa66e,0xc27852,0x8d5132,0x5b3129,0xffebde,0xffd4be,0xf5c6a0,0xe7b798,0xd69b79,0xb9795d,0x995940,0x784635,0x60382e,0x42251f];
export const fabrics=[0,0xf36892,0x43a0d3,0x69be93,0xffaf37,0xbb84ee,0x243351,0xed4645,0xfffbec,0x19c5ca,0xff8970,0x945635,0x7d93eb,0x48504d,0x94c741,0xe3cee8];
const clothColors='Gốc|Đào|Trời|Bạc hà|Vàng|Tím|Đêm|Đỏ|Sữa|Ngọc|San hô|Nâu|Dừa cạn|Than|Chanh|Tím sữa';
export const eyes=[0x422738,0x7e4022,0x1c6993,0x257957,0x6a409c,0xb24967,0x3e445e];
export const makeup=[0x713430,0xc75b52,0xd63f56,0xd97692,0xa54b79,0xbe292d];
export const groupNames=['Tóc','Khuôn mặt','Trang điểm','Trang phục','Phụ kiện','Vóc dáng','Pet','Đồ troll','Tạo dáng','Trang sức'];
export const options=[
 [0,'Kiểu tóc','Tóc ngắn|Bob|Hai búi|Tóc dài|Vuốt lệch|Xoăn|Đuôi ngựa|Tết đôi|Dựng gió|Băng đội trưởng|Lọn xoáy|Búi chuông',null,2],
 [0,'Màu tóc','Gốc|Mực|Hạt dẻ|Mật ong|Kẹo dâu|Tử đinh hương|Biển|Bạc hà|Bạch kim|Anh đào',hairPaint,3],
 [0,'Tóc mái','Mái xéo|Mái bằng|Rẽ ngôi|Mái thưa|Lượn sóng|Mái vuốt',null,1],
 [1,'Dáng mắt','Tròn|Long lanh|Hạnh nhân|Cười|Ngái ngủ|To tròn',null,2],
 [1,'Màu mắt','Nâu đen|Nâu trà|Biển|Ngọc bích|Tím|Hồng|Khói',eyes,2],
 [1,'Khuôn mặt','Bầu bĩnh|Bánh bao|Trái xoan|Nhỏ xinh|Má tròn',null,2],
 [1,'Mũi','Tí hon|Hạt đậu|Mũi hồng|Nhỏ nhắn',null,2],
 [2,'Son môi','Tự nhiên|San hô|Dâu tây|Hồng đào|Mận|Đỏ cherry',makeup,1],
 [1,'Màu da','Đào|Kem|Mật ong|Caramen|Hạt dẻ|Ca cao|Sứ|Phấn đào|Cát|Hạnh nhân|Lúa mì|Đồng|Quế|Cà phê|Gỗ mun|Espresso',skinPaint,skinPaint.length],
 [2,'Má','Hồng nhẹ|Cam đào|Tàn nhang|Trái tim|Ngôi sao|Không phấn',null,1],
 [2,'Chân mày','Cong|Ngang|Tinh nghịch|Rụt rè',null,1],
 [4,'Kính','Không|Kính tròn|Kính vàng|Kính hồng|Kính đen',null,1],
 [4,'Mũ','Không|Mũ nồi|Tai mèo|Tai thỏ|Vương miện|Hào quang|Bánh kem|Mũ phi công',null,1],
 [0,'Kẹp tóc','Không|Hoa cúc|Nơ|Sao băng|Trái tim|Kẹo dâu|Tia chớp|Đôi sao',null,1],
 [3,'Áo','Áo thun|Thủy thủ|Hoodie|Yếm|Áo khoác|Áo len|Áo công chúa|||||Khoác dâu kem|Thợ máy đồng|Lụa sen|Đua đêm|Vũ khúc trăng|Giáp băng|Đầm Thiên Hà|Áo Choàng Hoàng Gia|Phượng Hoàng Lửa|Chiến Thần Quang Minh|Cô dâu Ngọc Lan|Chú rể Dạ Yến|Nơ Ballet|Varsity Đại Dương|Lụa Anh Đào|Street Đường Đua|Đầm Dạ Hội|Vest Champagne|Áo Khoác Kẹo Bông|Hoodie Matcha|Đầm Công Chúa Băng|Hoàng Tử Ánh Trăng',null,2],
 [3,'Màu áo',clothColors,fabrics,5],
 [3,'Quần và váy','Quần ngắn|Váy xòe|Jean|Váy tầng|Sọc thể thao|Váy voan|||||Váy dâu tây|Quần thợ máy|Váy lá sen|Quần đua|Váy trăng non|Giáp tuyết|Váy Ngân Hà|Quần Hoàng Đế|Váy Phượng Hoàng|Giáp Quang Minh|Váy cưới Ngọc Lan|Quần Dạ Yến|Váy tầng Ballet|Quần Đại Dương|Váy lụa Anh Đào|Cargo Đường Đua|Váy Dạ Hội|Quần Champagne|Váy Kẹo Bông|Jogger Matcha|Váy Công Chúa Băng|Quần Ánh Trăng',null,2],
 [3,'Giày dép','Sneaker|Ủng|Giày nơ|Giày gấu|Dép thỏ|Ánh kim|Ba lê ngọc|Giày phản lực|Hài băng|Bốt sét|Hài Thủy Tinh Sao|Bốt Thiên Thần',null,2],
 [4,'Hoa tai','Không|Ngọc trai|Vòng vàng|Dâu tây|Trái tim|Sao'],
 [4,'Vòng cổ','Không|Ngọc biển|Nơ hồng|Trái tim|Mặt trời|Cà vạt'],
 [4,'Balo','Không|Cặp sách|Gấu nâu|Mèo con|Dâu tây|Rồng con'],
 [4,'Cánh','Không|Thiên thần|Bướm|Dơi|Cầu vồng|||||Cánh chuồn|Cánh đồng hồ|Cánh đàn hạc|Cánh băng|Cánh Phượng Hoàng|Cánh Tinh Vân'],
 [5,'Chiều cao','Chuẩn|Nhỏ xíu|Thấp|Cao|Cao nhất',null,5],
 [5,'Thân hình','Chuẩn|Mảnh|Nhỏ|Tròn|Mũm mĩm',null,5],
 [5,'Cỡ đầu','Chuẩn|Nhỏ|Tròn to|Siêu chibi',null,4],
 [6,'Pet','Không|Bé Mochi|Mèo cam|Thỏ tuyết|Tiên dâu|Cá nóc|Rồng sương|Cáo sao'],
 [7,'Mặt hài','Không|Kính mũi giả|Kính mắt ốc|Ria mèo',null,1],
 [7,'Đồ đội đầu','Không|Chảo trứng|Cục Wi-Fi|Mầm ú',null,1],
 [7,'Hóa trang','Không|Áo bánh mì|Phao vịt|Hộp quà',null,1],
 [7,'Đồ độc lạ','Không|Dép cá|Balo bồn cầu|Đuôi heo',null,1],
 [8,'Biểu cảm','Mỉm cười|Lè lưỡi|Nháy mắt|Chu môi|Lè lưỡi trêu|Ngơ ngác|Cười tít|Phồng má|Mắt sao|Tim bay|Kiêu kỳ|Ngại ngùng',null,3],
 [8,'Tư thế','Tự nhiên|Chữ V|Máy bay|Cò một chân|Tim nhỏ|Dab|Bay lên|Công chúa|Xác sống|Siêu sao|Thả tim đôi|Bắn tim|Thiên thần bay|Chào hoàng gia',null,1],
 [1,'Dáng tai','Tự nhiên|Tròn nhỏ|Vành đào|Tai tiên|Tiên trăng|Tai yêu tinh',null,1],
 [1,'Kiểu miệng','Theo biểu cảm|Cười mỉm|Miệng mèo|Răng thỏ|Môi trái tim|Cười lộ răng|Bĩu môi|Lưỡi hồng',null,2],
 [9,'Khuyên đá','Không|Ngọc băng|Hồng ngọc|Sao tím|Giọt đại dương|Sương mai|Kim cương đôi|Pha lê cực quang|Sao băng kim cương',null,1],
 [9,'Dây chuyền đá','Không|Saphia|Trái tim hồng|Thạch anh tím|Lục bảo|Trăng mật|Dải ngân hà|Hào quang tinh tú|Trái tim thiên hà',null,1],
 [9,'Vương miện','Không|Sao băng|Công chúa đào|Pha lê tím|Nữ hoàng biển|Thái dương|Ánh cực quang|||||Tai cáo tuyết|Gạc pha lê|Vòng nguyệt quế|Tai nghe nhịp sáng|Vòng thiên sứ kim cương|Vương miện hoàng đế sao',null,1],
 [9,'Lắc tay','Không|Băng tuyết|Kẹo dâu|Đêm tím|Ngọc bích|Vàng hồng|Cầu vồng|Vòng sao băng|Lắc pha lê lam',null,1],
 [9,'Gọng kim loại','Vàng|Bạc|Vàng hồng|Bạch kim|Hắc kim',null,1],
 [3,'Màu quần và váy',clothColors,fabrics,5],
 [3,'Màu giày',clothColors,fabrics,5],
 [3,'Họa tiết áo','Trơn|Trái tim|Ngôi sao|Hoa nhỏ|Sọc ngang|Gấu con|Nơ|Cánh chim',null,2],
 [3,'Màu viền',clothColors,fabrics,5]
].map(([group,name,items,colors,free],i)=>({slot:i+7,group,name,list:items.split('|'),colors,free:free??([4,6].includes(group)?1:2)}));
export const lookLength=9+options.length;
export const outfitOrder=[21,22,48,49,23,46,24,47];
export const cleanLook=look=>Array.from({length:lookLength},(_,i)=>Math.max(0,Math.min(i<7||i>=50?3:options[i-7].list.length-1,Number(look?.[i])|0)));
// Numeric positions in existing saves never shift. Empty titles are retired IDs.
// Within each list the first 'free' entries are available on the first fitting.
const cuts={
 1:[[0,1,2],[0,3]],
 2:[[0,1,2],[0,3]],
 3:[[0,2],[0,1,3]],
 6:[[0,1],[0,2,3]],
 7:[[2,1,3,6,7,10,11],[0,5,4,8,9]],
 9:[[1,3,4],[0,2,5]],
 18:[[0,1,3],[0,2,4]],
 19:[[0,2,3,4,5],[0,1,6,7]],
 20:[[0,1,2,4,5],[0,3,6,7]],
 21:[[1,3,6,11,13,15,17,19,21,23,25,27,29,31],[2,0,4,5,12,14,16,18,20,22,24,26,28,30,32]],
 23:[[1,3,5,10,12,14,16,18,20,22,24,26,28,30],[0,2,4,11,13,15,17,19,21,23,25,27,29,31]],
 24:[[2,3,4,6,8,10],[0,1,5,7,9,11]],
 25:[[0,1,3,4],[0,2,5]],
 26:[[0,2,3],[0,1,4,5]],
 27:[[0,3,4],[0,1,2,5]],
 28:[[0,2,4,9,11,13],[0,1,3,10,12,14]],
 33:[[0,3],[0,1,2]],
 34:[[0,1,3],[0,2]],
 35:[[0,2],[0,1,3]],
 36:[[0,3],[0,1,2]],
 41:[[0,2,3,5,7],[0,1,4,6,8]],
 42:[[0,2,3,4,7],[0,1,5,6,8]],
 43:[[0,2,3,4,11,13,15],[0,1,5,6,12,14,16]],
 44:[[0,2,4,5,7],[0,1,3,6,8]],
 48:[[0,1,3,6],[0,2,4,5,7]]
};
const clothOrder=[0,1,2,3,8,4,5,6,7,9,10,11,12,13,14,15];
function lineup(hero,slot){
 const o=options[slot-7];
 return cuts[slot]?.[hero]|| (o.colors===fabrics?clothOrder:o.list.map((_,i)=>i))
}
export function fits(hero,slot,index){
 const exists=slot<7?index>=0&&index<=3:!!options[slot-7]?.list[index];
 return exists&&(cuts[slot]?.[hero]?.includes(index)??true)
}
export function starterChoices(hero,slot){
 return lineup(hero,slot).slice(0,options[slot-7].free)
}
export function lookFor(hero,raw){
 const l=cleanLook(raw);
 for(const slot of [1,2,3,6])if(!fits(hero,slot,l[slot]))l[slot]=0;
 for(const {slot} of options)if(!fits(hero,slot,l[slot]))l[slot]=lineup(hero,slot)[0];
 return l
}
export function radiant(l){
 return l[7]>=8||l[19]===7||l[20]>=6||l[21]>=11||l[23]>=10||l[24]>=6||
  l[28]>=9||!!(l[41]||l[42]||l[43]||l[44]||l[48]===7||l[50])
}
// Spread new choices across several days of missions. Each pair gives the
// first unlock and the gap before the next in that drawer.
const pace={
 7:[2,3],8:[2,2],9:[3,6],10:[3,3],11:[4,2],12:[5,4],13:[7,3],14:[4,3],
 16:[3,3],17:[5,4],18:[4,5],19:[1,4],20:[3,4],22:[2,1],25:[5,4],26:[4,5],27:[5,3],
 33:[6,6],34:[7,7],35:[8,5],36:[9,4],37:[2,3],38:[1,2],39:[5,3],40:[4,2],
 41:[6,5],42:[1,1],44:[7,4],45:[6,3],46:[3,1],47:[4,1],48:[3,4],49:[5,1]
};
// Handpicked milestones for signature items.
const rewards={
 19:{4:3,5:10,7:6},
 21:{4:1,5:2,6:2,11:4,12:4},
 23:{5:1,10:3,11:3},
 24:{6:3,7:3},
 28:{1:2,2:2,3:6,4:6,9:10,10:10},
 32:{6:8,7:12},
 43:{1:3,2:3,3:5,5:5,4:7,6:7,11:11,12:11}
};
// Prices are in earned coins. Purchasing one piece never grants lower IDs.
const prices={
 7:{9:600,11:600},
 21:{13:900,14:900,15:1600,16:1600,17:4800,18:4800,19:6200,20:6200,21:2400,22:2400,23:980,24:980,25:1450,26:1450,27:1800,28:1800,29:750,30:750,31:2600,32:2600},
 23:{12:750,13:750,14:1200,15:1200,16:4200,17:4200,18:5400,19:5400,20:2200,21:2200,22:850,23:850,24:1200,25:1200,26:1600,27:1600,28:600,29:600,30:2300,31:2300},
 24:{8:550,9:550,10:3600,11:3600},
 28:{11:2200,12:2200,13:6500,14:6500},
 41:{7:2800,8:2800},
 42:{7:3200,8:3200},
 43:{13:1350,14:1350,15:3800,16:3800},
 44:{7:2400,8:2400}
};
export function priceOf(slot,index){
 return prices[slot]?.[index]||0
}
export function offer(user,slot,index){
 const o=options[slot-7];
 const price=priceOf(slot,index);
 if(!fits(user.hero,slot,index))return {owned:false,need:Infinity,left:Infinity,price};
 if(price){
  const owned=Array.isArray(user.purchases)&&user.purchases.includes(slot+':'+index);
  return {owned,need:0,left:0,price}
 }
 const tier=lineup(user.hero,slot).indexOf(index)-o.free;
 const [first,interval]=pace[slot]||[1,1];
 const need=tier<0?0:rewards[slot]?.[index]??(first+tier*interval);
 const done=user.tasksDone||0;
 const owned=done>=need||index<=(user.unlocked?.[slot]??-1)||user.look?.[slot]===index;
 return {owned,need,left:owned?0:need-done,price}
}
export const heightOf=look=>[1,.82,.92,1.09,1.18][look?.[29]||0]||1;
export const skinOf=look=>skinPaint[look?.[15]]||skinPaint[0];

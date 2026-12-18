// 0–6 keep the original equipment slots for existing profiles.
export const hairPaint=[0,0x432538,0x965134,0xffb23e,0xfa5c93,0xb08bea,0x469bde,0x60ccb3,0xe0dcec,0xcb3846];
export const skinPaint=[0xffcca3,0xffe4ca,0xeaa66e,0xc27852,0x8d5132,0x5b3129,0xffebde,0xffd4be,0xf5c6a0,0xe7b798,0xd69b79,0xb9795d,0x995940,0x784635,0x60382e,0x42251f];
export const fabrics=[0,0xf36892,0x43a0d3,0x69be93,0xffaf37,0xbb84ee,0x243351,0xed4645,0xfffbec,0x19c5ca,0xff8970,0x945635,0x7d93eb,0x48504d,0x94c741,0xe3cee8];
const clothColors='Gốc|Đào|Trời|Bạc hà|Vàng|Tím|Đêm|Đỏ|Sữa|Ngọc|San hô|Nâu|Dừa cạn|Than|Chanh|Tím sữa';
export const eyes=[0x422738,0x7e4022,0x1c6993,0x257957,0x6a409c,0xb24967,0x3e445e];
export const makeup=[0x713430,0xc75b52,0xd63f56,0xd97692,0xa54b79,0xbe292d];
export const groupNames=['Tóc','Khuôn mặt','Trang điểm','Trang phục','Phụ kiện','Vóc dáng','Pet','Đồ troll','Tạo dáng','Trang sức'];
export const options=[
 [0,'Kiểu tóc','Tóc ngắn|Bob|Hai búi|Tóc dài|Hai bím|Xoăn|Đuôi ngựa|Tết đôi',null,8],
 [0,'Màu tóc','Gốc|Mực|Hạt dẻ|Mật ong|Kẹo dâu|Tử đinh hương|Biển|Bạc hà|Bạch kim|Anh đào',hairPaint,10],
 [0,'Tóc mái','Mái xéo|Mái bằng|Rẽ ngôi|Mái thưa|Lượn sóng',null,5],
 [1,'Dáng mắt','Tròn|Long lanh|Hạnh nhân|Cười|Ngái ngủ|To tròn',null,6],
 [1,'Màu mắt','Nâu đen|Nâu trà|Biển|Ngọc bích|Tím|Hồng|Khói',eyes,7],
 [1,'Khuôn mặt','Bầu bĩnh|Bánh bao|Trái xoan|Nhỏ xinh|Má tròn',null,5],
 [1,'Mũi','Tí hon|Hạt đậu|Mũi hồng|Nhỏ nhắn'],
 [2,'Son môi','Tự nhiên|San hô|Dâu tây|Hồng đào|Mận|Đỏ cherry',makeup],
 [1,'Màu da','Đào|Kem|Mật ong|Caramen|Hạt dẻ|Ca cao|Sứ|Phấn đào|Cát|Hạnh nhân|Lúa mì|Đồng|Quế|Cà phê|Gỗ mun|Espresso',skinPaint,skinPaint.length],
 [2,'Má','Hồng nhẹ|Cam đào|Tàn nhang|Trái tim|Ngôi sao|Không phấn',null,6],
 [2,'Chân mày','Cong|Ngang|Tinh nghịch|Rụt rè',null,4],
 [4,'Kính','Không|Kính tròn|Kính vàng|Kính hồng|Kính đen',null,3],
 [4,'Mũ','Không|Mũ nồi|Tai mèo|Tai thỏ|Vương miện|Hào quang|Bánh kem',null,4],
 [0,'Kẹp tóc','Không|Hoa cúc|Nơ|Sao băng|Trái tim|Kẹo dâu',null,4],
 [3,'Áo','Áo thun|Thủy thủ|Hoodie|Yếm|Áo khoác|Áo len|Áo công chúa|Tinh Vân|Hải Ngọc|Kim Ô|Hoa Đào',null,5],
 [3,'Màu áo',clothColors,fabrics,fabrics.length],
 [3,'Quần và váy','Quần ngắn|Váy xòe|Jean|Váy tầng|Sọc kẹo|Váy voan|Dạ hội|Sóng biển|Kỵ sĩ|Cánh hoa',null,4],
 [3,'Giày dép','Sneaker|Ủng|Giày nơ|Giày gấu|Dép thỏ|Ánh kim',null,4],
 [4,'Hoa tai','Không|Ngọc trai|Vòng vàng|Dâu tây|Trái tim|Sao'],
 [4,'Vòng cổ','Không|Ngọc biển|Nơ hồng|Trái tim|Mặt trời|Cà vạt'],
 [4,'Balo','Không|Cặp sách|Gấu nâu|Mèo con|Dâu tây|Rồng con'],
 [4,'Cánh','Không|Thiên thần|Bướm|Dơi|Cầu vồng|Bướm sao|Vây ngọc|Phượng lửa|Hoa xuân'],
 [5,'Chiều cao','Chuẩn|Nhỏ xíu|Thấp|Cao|Cao nhất',null,5],
 [5,'Thân hình','Chuẩn|Mảnh|Nhỏ|Tròn|Mũm mĩm',null,5],
 [5,'Cỡ đầu','Chuẩn|Nhỏ|Tròn to|Siêu chibi',null,4],
 [6,'Pet','Không|Bé Mochi|Mèo cam|Thỏ tuyết|Tiên dâu|Cá nóc'],
 [7,'Mặt hài','Không|Kính mũi giả|Kính mắt ốc|Ria mèo',null,2],
 [7,'Đồ đội đầu','Không|Chảo trứng|Cục Wi-Fi|Mầm ú',null,1],
 [7,'Hóa trang','Không|Áo bánh mì|Phao vịt|Hộp quà',null,1],
 [7,'Đồ độc lạ','Không|Dép cá|Balo bồn cầu|Đuôi heo',null,1],
 [8,'Biểu cảm','Mỉm cười|Lè lưỡi|Nháy mắt|Chu môi|Lè lưỡi trêu|Ngơ ngác|Cười tít|Phồng má',null,4],
 [8,'Tư thế','Tự nhiên|Chữ V|Máy bay|Cò một chân|Tim nhỏ|Dab|Bay lên|Công chúa|Xác sống|Siêu sao',null,4],
 [1,'Dáng tai','Tự nhiên|Tròn nhỏ|Vành đào|Tai tiên|Tiên trăng|Tai yêu tinh',null,3],
 [1,'Kiểu miệng','Theo biểu cảm|Cười mỉm|Miệng mèo|Răng thỏ|Môi trái tim|Cười lộ răng|Bĩu môi|Lưỡi hồng',null,4],
 [9,'Khuyên đá','Không|Ngọc băng|Hồng ngọc|Sao tím|Giọt đại dương|Sương mai|Kim cương đôi',null,1],
 [9,'Dây chuyền đá','Không|Saphia|Trái tim hồng|Thạch anh tím|Lục bảo|Trăng mật|Dải ngân hà',null,1],
 [9,'Vương miện','Không|Sao băng|Công chúa đào|Pha lê tím|Nữ hoàng biển|Thái dương|Ánh cực quang|Trăng sao|Ngọc biển|Mặt trời|Đào tiên',null,1],
 [9,'Lắc tay','Không|Băng tuyết|Kẹo dâu|Đêm tím|Ngọc bích|Vàng hồng|Cầu vồng',null,1],
 [9,'Gọng kim loại','Vàng|Bạc|Vàng hồng|Bạch kim|Hắc kim',null,2],
 [3,'Màu quần và váy',clothColors,fabrics,fabrics.length],
 [3,'Màu giày',clothColors,fabrics,fabrics.length],
 [3,'Họa tiết áo','Trơn|Trái tim|Ngôi sao|Hoa nhỏ|Sọc ngang|Gấu con|Nơ',null,7],
 [3,'Màu viền',clothColors,fabrics,fabrics.length]
].map(([group,name,items,colors,free],i)=>({slot:i+7,group,name,list:items.split('|'),colors,free:free??([4,6].includes(group)?1:2)}));
export const lookLength=8+options.length;
export const outfitOrder=[21,22,48,49,23,46,24,47];
export const cleanLook=look=>Array.from({length:lookLength},(_,i)=>Math.max(0,Math.min(i<7||i===50?3:options[i-7].list.length-1,Number(look?.[i])|0)));
// One completed mission opens the first extra item. The last tier is cosmetic.
export function offer(user,slot,index){
 const o=options[slot-7],tier=index-o.free;
 const rewards={19:[3,10,10],21:[2,5],23:[1,3],24:[1,4],28:[2,4,6,8],32:[1,2,3,4,5],43:[3,4,5,6,8,10]};
 const special=index>=({21:7,23:6,28:5,43:7}[slot]??Infinity);
 const need=special||tier<0?0:(rewards[slot]?.[tier]??Math.min(6,tier+1));
 const owned=special||index<o.free||index<=(user.unlocked?.[slot]??-1)||(user.tasksDone||0)>=need||user.look?.[slot]===index;
 return {owned,need,left:owned?0:Math.max(0,need-(user.tasksDone||0))}
}
export const heightOf=look=>[1,.82,.92,1.09,1.18][look?.[29]||0]||1;
export const skinOf=look=>skinPaint[look?.[15]]||skinPaint[0];

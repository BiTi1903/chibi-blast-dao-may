// The same icons appear on the board, on active effects and in the guide.
export const pickups={
 3:['✦','#fa6a23','Lửa','Tăng tầm nổ'],
 4:['+','#7750d7','Thêm bom','Đặt thêm một quả cùng lúc'],
 5:['»','#108eb9','Giày','Tăng tốc đến hết ván'],
 10:['✹','#ee3973','Bom full','Quả tiếp theo nổ hết hàng và cột, dừng ở vật cản'],
 11:['◆','#147ac9','Khiên','Chặn một lần trúng bom'],
 12:['ϟ','#da780c','Tăng tốc','Chạy nhanh trong 6 giây'],
 13:['◌','#6552b4','Tàng hình','Ẩn cả tên và nhân vật trong 7 giây. Bom vẫn hiện'],
 14:['♥','#df2859','Hồi tim','Thêm một tim, tối đa ba'],
 15:['∪','#087c76','Nam châm','Hút đồ ở bốn ô sát bên trong 8 giây'],
 16:['➜','#9338a3','Bom xuyên','Quả tiếp theo xuyên hoa, thùng và băng']
};
export const effects={full:10,shield:11,rush:12,cloak:13,magnet:15,pierce:16};
export function guide(){
 return '<div class="bloomGuide"><b>Tránh lửa, sống sót đến cuối!</b><p>Mỗi người có 2 tim. Sau 2 phút 30 giây, ai còn nhiều tim nhất thắng. Bằng nhau thì hòa.</p>'+
 '<p>Kéo bên trái hoặc dùng WASD / mũi tên. Chạm nút bom hoặc nhấn Space. Sau 2 giây, bom nổ hình dấu cộng và kích nổ bom gần đó. Nấp sau tường đá để tránh lửa.</p>'+
 '<p>Phá hoa để tìm đồ. Thùng gỗ luôn có quà. Băng cần hai lần nổ. Bùn làm chậm.</p>'+
 Object.values(pickups).map(([icon,color,name,desc])=>'<div><i style="background:'+color+'">'+icon+'</i><span><b>'+name+'</b> · '+desc+'</span></div>').join('')+'</div>'
}

export const arenaNames=['3 Anh Em','Bến Cảng','Trạm Gió','Vườn Đào','Băng Trôi','Đồi Kẹo','Đêm Sao','Suối Cát'];
export const gunStats=([d=0,s=0,m=0]=[])=>({damage:2,reload:(12-d)/10,delay:.2-.018*s,mag:16+4*m});
export const bloomMapCount=18;

export const unit=1/28,shotY=1.63;
export const coverHeight=index=>2.28+(index%3)*.21;
export const themes=[
 // zenith, haze, ground, cover, alternating cover, railing, distant islands
 ['#148aff','#b9f4ff','#f3d3a0',0x0baed7,0xff7153,0x1374a2,0x4abda4],
 ['#0471cd','#ffebca','#a6c5d1',0x2a82cc,0xf29d34,0x294671,0x4085a2],
 ['#159fd1','#ecfff5','#9ee095',0x1ca790,0xf7724d,0x339179,0x57b981],
 ['#9575ee','#ffe0db','#ffcfdb',0xea7196,0x9661d0,0x983e75,0xbc83be],
 ['#257adc','#cef8ff','#c8ebff',0x657ee8,0x20c5dd,0x3e88c7,0x88bcf2],
 ['#c861eb','#ffd5f9','#e0cbff',0xeb519c,0x21b9cf,0x903b89,0xb279e7],
 ['#0d1445','#837ccf','#555691',0x3b61bc,0xae4ace,0x242459,0x373475],
 ['#ed7f54','#fff2ac','#ffda86',0x0fa594,0xe26937,0xba5933,0xdb7f49]
];

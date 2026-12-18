export const EMOTES={
 wave:['👋','vẫy tay chào'],heart:['❤️','thả tim cho'],sparkle:['✨','khen đồ đẹp'],
 cheer:['🔥','cổ vũ'],laugh:['😂','cười vui'],food:['🧋','mời trà sữa'],invite:['🎮','mời vào phòng']
};
export const chatText=value=>typeof value==='string'?value.replace(/[<>\x00-\x1f]/g,'').trim().slice(0,80):'';
export const reactions=Object.keys(EMOTES).filter(key=>key!=='invite');
export const chatLimit=24;
export const chatLifetime=600000;

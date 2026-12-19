// Four original chibi stickers. Only the keys travel over chat.
import {EMOTES,reactions} from './chat.js?v=3f74c932025c';
const faces={
 cry:['#ffe37e','#f9a02d',
  '<path d="m16 25 8 4-8 2m32-6-8 4 8 2"/><path fill="#582844" d="M22 43q10-22 20 0c0 9-20 9-20 0Z"/><path fill="#ff7985" stroke="none" d="M25 45q7-8 14 0-7 7-14 0"/>'+
  '<g fill="#60dfff" stroke="#3174af" stroke-width="1.8"><path d="M14 32q5-4 10 0v17q-4 3-10-3Zm26 0q5-4 10 0v14q-6 6-10 3Z"/><g class="drops"><path d="M15 43q-6 9 1 9t-1-9m32 0q-5 9 1 9t-1-9"/></g></g><path d="M18 35v6m26-6v8" stroke="white" stroke-width="2"/>'],
 sad:['#bfeeff','#6698ea',
  '<path d="M13 26q7 0 9-5m20 0q3 5 9 5" stroke-width="2.6"/><g class="blink"><ellipse cx="20" cy="34" rx="5" ry="6.5" stroke="none"/><ellipse cx="44" cy="34" rx="5" ry="6.5" stroke="none"/><path d="M19 31h.1m23.9 0h.1" stroke="white" stroke-width="4"/></g><path d="M27 45q5-6 10 0" fill="none"/><path class="drops" d="M50 36q-7 8-1 9 7 0 1-9Z" fill="#48dffc" stroke="#4d81d4" stroke-width="1.6"/>'],
 smirk:['#ebcbff','#aa7ee7',
  '<path d="m14 24 11 3m15-4q5-5 11-1" fill="none" stroke-width="2.6"/><path d="M15 31h11q-5 9-11 0M39 29h11q-6 10-11 0" stroke-width="2"/><path d="M24 40q10 7 19-4m-2-1 4 3" fill="none"/><path class="gleam" d="m55 9 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="#fff394" stroke-width="2"/>'],
 laugh:['#ffb7bd','#f06882',
  '<path d="M13 31q6-11 12 0m14 0q6-11 12 0" fill="none"/><g class="giggle"><path d="M20 36q12 4 24 0-10 26-24 0Z" fill="#572840"/><path d="M26 44q6-6 12 0-6 8-12 0" fill="#ff8293" stroke="none"/></g><path d="M4 14 9 18M12 8l2 5m46 1-5 4m-3-10-2 5" stroke="#ffc734" stroke-width="3.5"/>']
};
export function sticker(key){
 if(!reactions.includes(key))return '';
 const [base,shadow,expression]=faces[key];
 return '<svg class="sticker st-'+key+'" role="img" aria-label="'+EMOTES[key][1]+'" viewBox="0 0 64 64">'+
  '<g class="squish" stroke="#38243f" fill="#38243f" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round">'+
  '<path d="M13 18C7 5 25 1 28 12L37 12C42 1 57 8 51 19 67 39 56 56 32 56S-2 39 13 18Z" fill="'+shadow+'" stroke="white" stroke-width="7"/>'+
  '<path d="M13 18C7 5 25 1 28 12L37 12C42 1 57 8 51 19 67 39 56 56 32 56S-2 39 13 18Z" fill="'+shadow+'" stroke-width="3"/>'+
  '<ellipse cx="32" cy="32" rx="23.8" ry="19.7" fill="'+base+'" stroke="none"/>'+
  '<path d="M21 18q3-2 7-2" stroke="#fff" opacity=".82"/><path d="M12 38h5m30 0h5" stroke="#f16b79" stroke-width="5" opacity=".6"/>'+
  expression+'</g></svg>'
}
export function messageLine(node,m){
 const html=!m.text&&sticker(m.emote);
 if(html)node.innerHTML=html;
 else node.textContent=m.text||EMOTES[m.emote]?.[0]||'';
 if(!m.text&&m.targetName)node.append(' → '+m.targetName)
}

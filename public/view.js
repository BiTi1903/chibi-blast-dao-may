let shop,editor,dishState,game,engine,last=0;
function refresh(){
 if(!engine)return;
 const lobby=document.getElementById('lobby'),room=document.getElementById('dRoom'),lab=document.querySelector('#studioView .spin'),dishBox=document.getElementById('dish3d');
 try{
  if(!game.threeD||!document.getElementById('battle').hidden){engine.clear();return}
  if(dishBox&&dishState&&!dishBox.hidden)engine.render(dishBox,'dish',dishState);
  else if(room&&shop)engine.render(room,'shop',shop);
  else if(lab&&editor&&document.querySelector('dialog').open&&!editor.look[20])engine.render(lab,'editor',editor);
  else if(!lobby.hidden&&!game.look[20]&&!document.querySelector('dialog').open)engine.render(document.getElementById('hero'),'hero',{hero:game.hero,look:game.look});
  else engine.clear();
 }catch(e){engine.clear();console.warn('3D',e);engine=null}
}
export function renderShop(layout,tables){
 shop={layout,tables,serial:++last};refresh()
}
export function renderDish3D(dish,cooked=false){
 dishState=dish?{kind:dish.kind,dish,cooked,serial:++last}:null;refresh()
}
export function spin(hero,look){editor={hero,look};refresh()}
export function update3D(){refresh()}
export async function setup3D(user){
 game=user;game.threeD??=true;
 if(!window.WebGLRenderingContext)return;
 try{
  const {theater}=await import('./world.js');engine=theater()
 }catch(e){console.info('Thiết bị dùng chế độ 2D.',e);return}
 const obs=new MutationObserver(refresh);
 for(const id of ['modal','lobby','battle','kitchen'])obs.observe(document.getElementById(id),{attributes:true,attributeFilter:['hidden','open','data-view']});
 window.addEventListener('resize',refresh);
 new ResizeObserver(refresh).observe(document.getElementById('hero'));
 refresh()
}

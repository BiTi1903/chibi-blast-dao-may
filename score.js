// An original minor-key ostinato. Schedule just ahead of playback so the tempo
// follows the player's distance from the gate without depending on frame rate.
export function nightScore(audio,battle=false){
 let bus,ctx,step=0,next=0,playing=false;
 function note(at,hz,volume,length,type='sine',end=hz){
  const osc=ctx.createOscillator(),env=ctx.createGain();
  osc.type=type;osc.frequency.setValueAtTime(hz,at);
  osc.frequency.exponentialRampToValueAtTime(end,at+length);
  env.gain.setValueAtTime(.0001,at);env.gain.exponentialRampToValueAtTime(volume,at+.018);
  env.gain.exponentialRampToValueAtTime(.0001,at+length);
  osc.connect(env);env.connect(bus);osc.start(at);osc.stop(at+length+.02)
 }
 function hush(){
  if(!playing)return;
  playing=false;bus.gain.setTargetAtTime(0,ctx.currentTime,.04)
 }
 function pulse(on,level,distance){
  if(!on||document.hidden){hush();return}
  ctx=audio();if(!ctx||ctx.state!=='running')return;
  if(!bus){bus=ctx.createGain();bus.gain.value=0;bus.connect(mixer(ctx).music)}
  if(!playing){playing=true;next=ctx.currentTime+.03;bus.gain.setTargetAtTime(.78,ctx.currentTime,.1)}
  const tension=Math.max(0,1-distance/7),beat=30/(97+level*7+37*tension);
  next=Math.max(next,ctx.currentTime+.005);
  while(next<ctx.currentTime+.24){
   const n=step%16,root=[73.416,65.406,58.27,55][Math.floor(step/16)%4];
   if(!(n%4)){
    note(next,root,.19,beat*4.25,'triangle');
    note(next,114,.34,.16,'sine',42);
    note(next+beat*.73,85,.15,.15,'sine',39)
   }
   if(battle&&n%4===2)note(next,185,.12,.11,'triangle',66);
   if(battle&&n%2)note(next,3220,.018,.035,'square',1220);
   const pitch=[0,12,7,12,3,12,7,13,0,12,7,15,5,12,7,13][n];
   note(next,root*2*Math.pow(2,pitch/12),.075+.045*tension,beat*1.4,'triangle');
   if(n===2||n===11)note(next,root*(n===2?8:6),.065,beat*6);
   if(tension>.3)note(next+beat/2,root*4,.06,beat*.7,'triangle');
   next+=beat;step++
  }
 }
 return {pulse,hush,stop(){hush();const old=bus;if(old)setTimeout(()=>old.disconnect(),300)}}
}
const buses=new WeakMap();
export function mixer(ctx,user){
 let mix=buses.get(ctx);
 if(!mix){
  const limiter=ctx.createDynamicsCompressor();
  limiter.threshold.value=-10;limiter.knee.value=8;limiter.ratio.value=9;
  limiter.attack.value=.004;limiter.release.value=.16;limiter.connect(ctx.destination);
  mix={fx:ctx.createGain(),music:ctx.createGain()};
  mix.fx.connect(limiter);mix.music.connect(limiter);buses.set(ctx,mix)
 }
 if(user){
  mix.fx.gain.setTargetAtTime(user.sound?(user.fxVolume??85)*.029:0,ctx.currentTime,.016);
  mix.music.gain.setTargetAtTime(user.sound?(user.musicVolume??70)*.022:0,ctx.currentTime,.025)
 }
 return mix
}

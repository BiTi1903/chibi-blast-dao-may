// Mono, 16 kHz, 80 ms per packet. Reserve the first byte for the server seat.
class VoiceProcessor extends AudioWorkletProcessor{
 constructor(){
  super();
  this.packet=new Uint8Array(1281);this.index=1;this.peak=0;this.hold=0
 }
 process(inputs){
  const input=inputs[0]?.[0];
  if(!input)return true;
  for(const sample of input){
   const value=Math.min(1,Math.abs(sample));
   this.peak=Math.max(this.peak,value);
   this.packet[this.index++]=128+Math.round(Math.sign(sample)*127*Math.log2(1+255*value)/8);
   if(this.index===1281){
    if(this.peak>.009)this.hold=4;
    if(this.hold>0){this.port.postMessage(this.packet.buffer);this.hold--}
    this.index=1;this.peak=0
   }
  }
  return true
 }
}
registerProcessor('room-audio',VoiceProcessor);

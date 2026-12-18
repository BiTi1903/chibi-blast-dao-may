// Only an authenticated response from our original site can populate a missing
// profile. Never forward browser cookies or the new site's session headers.
export async function readOriginal(pin,p){
 const payload={op:p.op,password:p.password};
 if(p.op==='new'){
  if(p.card){payload.card=p.card;payload.source=p.source}
  else payload.data=p.data
 }
 const response=await fetch('https://game3anhem.netlify.app/api/profile',{
  method:'POST',redirect:'error',signal:AbortSignal.timeout(11000),
  headers:{'Content-Type':'application/json','X-Player-Key':pin},body:JSON.stringify(payload)
 });
 if(!response.ok){
  if(![400,401,409,413,428,429].includes(response.status))throw new Error('Original server unavailable');
  const message=await response.json();
  return {failure:Response.json({error:String(message.error||'Không mở được nhân vật.').slice(0,180)},
   {status:response.status,headers:{'cache-control':'no-store'}})}
 }
 const original=await response.json();
 if(!original.session||!Number.isInteger(original.rev)||original.rev<1||!original.data)throw new Error('Invalid original save');
 return {data:original.data,rev:original.rev}
}

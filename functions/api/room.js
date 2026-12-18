import {room} from '../../worker/index.js';
export async function onRequest({request,env}){
 try{return await room(request,env.DB)}
 catch{return Response.json({error:'Chưa kết nối được phòng. Hãy thử lại.'},{status:503,headers:{'cache-control':'no-store'}})}
}

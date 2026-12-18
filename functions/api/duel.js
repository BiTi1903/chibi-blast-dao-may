import {duelApi} from '../../worker/ranked.js';
export async function onRequest({request,env}){
 try{return await duelApi(request,env.DB)}
 catch{return Response.json({error:'Chưa kết nối được bảng đấu.'},{status:503,headers:{'cache-control':'no-store'}})}
}

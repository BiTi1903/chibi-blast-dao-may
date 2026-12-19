import {profile} from '../../worker/index.js';
export async function onRequest({request,env}){
 try{
  return await profile(request,env.DB,request.headers.get('cf-connecting-ip')||'local',
    true)
 }catch{
  return Response.json({error:'Chưa kết nối được kho lưu game. Thử lại sau nhé.'},{status:503,headers:{'cache-control':'no-store'}})
 }
}

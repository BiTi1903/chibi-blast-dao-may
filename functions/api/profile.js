import {profile} from '../../worker/index.js';
import {readOriginal} from '../../worker/import.js';
export async function onRequest({request,env}){
 try{
  return await profile(request,env.DB,request.headers.get('cf-connecting-ip')||'local',
    env.IMPORT_OLD_PROFILES==='1'?readOriginal:null)
 }catch{
  return Response.json({error:'Chưa kết nối được kho lưu game. Thử lại sau nhé.'},{status:503,headers:{'cache-control':'no-store'}})
 }
}

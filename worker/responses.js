export const answer=(body,status=200)=>Response.json(body,{status,headers:{'cache-control':'no-store'}});
export const error=(message,status=400)=>answer({error:message},status);
export const limit=(x,n=3)=>Math.max(0,Math.min(n,Number(x)|0));
export const slots=[0,1,2,3,4];

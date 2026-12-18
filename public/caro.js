export const side=11;
export function winningLine(board,last){
 const x=last%side,y=Math.floor(last/side),stone=board[last];
 if(!stone)return null;
 for(const [u,v] of [[1,0],[0,1],[1,1],[1,-1]]){
  const line=[last];
  for(const dir of [-1,1])for(let i=1;i<side;i++){
   const a=x+i*dir*u,b=y+i*dir*v,k=b*side+a;
   if(a<0||a>=side||b<0||b>=side||board[k]!==stone)break;
   if(dir<0)line.unshift(k);else line.push(k)
  }
  if(line.length>=5)return line
 }
 return null
}

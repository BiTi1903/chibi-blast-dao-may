export function confirmPurchase(name,price,balance){
 const dialog=document.createElement('dialog');
 dialog.className='recovery';
 dialog.innerHTML='<form method="dialog"><h2>Xác nhận mua</h2><p></p><button class="yellow" value="yes"></button><button class="light" autofocus value="no">Hủy</button></form>';
 dialog.querySelector('p').textContent=name+' · Sau khi mua còn '+(balance-price)+' vàng.';
 dialog.querySelector('button').textContent='Mua với '+price+' vàng';
 document.body.append(dialog);
 return new Promise(resolve=>{
  dialog.onclose=()=>{dialog.remove();resolve(dialog.returnValue==='yes')};
  dialog.showModal()
 })
}

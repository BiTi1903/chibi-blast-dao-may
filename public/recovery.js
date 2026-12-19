export function openRecovery(api,account,backup){
 const d=document.createElement('dialog');
 d.className='recovery';
 d.innerHTML=`<form><h2>${backup?'Mã khôi phục':'Đặt lại mật khẩu'}</h2>
 <p>${backup?'Nhập mật khẩu để lấy mã. Cất mã ở nơi riêng tư. Ai có mã có thể đổi mật khẩu.':'Dùng mã đã lấy từ Tài khoản trên máy còn đăng nhập. Mã chỉ dùng được một lần.'}</p>
 <label>Tên tài khoản<input name="account" required maxlength="24"></label>
 ${backup?'':'<label>Mã khôi phục<input name="code" required autocomplete="off" spellcheck="false"></label>'}
 <label>${backup?'Mật khẩu hiện tại':'Mật khẩu mới'} · 6 số<input name="password" type="password" maxlength="6" pattern="[0-9]{6}" inputmode="numeric" required></label>
 ${backup?'':'<label>Nhập lại mật khẩu<input name="repeat" type="password" maxlength="6" pattern="[0-9]{6}" inputmode="numeric" required></label>'}
 <p role="alert"></p><button class="yellow primary">${backup?'Xem mã':'Đổi mật khẩu'}</button></form><button class="blue primary" type="button">Đóng</button>`;
 document.body.append(d);
 d.onclose=()=>d.remove();d.lastElementChild.onclick=()=>d.close();
 const f=d.querySelector('form'),button=f.querySelector('button'),note=f.querySelector('[role]');
 f.elements.account.value=account;f.elements.account.readOnly=backup;
 f.onsubmit=async e=>{
  e.preventDefault();if(button.disabled)return;
  const values=Object.fromEntries(new FormData(f));
  if(!backup&&values.password!==values.repeat){note.textContent='Hai mật khẩu chưa giống nhau.';return}
  delete values.repeat;
  if(values.code)values.code=values.code.replace(/[\s-]/g,'').toLowerCase();
  button.disabled=true;
  try{
   const r=await api(backup?'backup':'recover',values);
   f.reset();f.replaceChildren();
   if(backup){
    f.innerHTML='<p>Hãy lưu mã ở nơi an toàn. Sau khi đổi mật khẩu bạn cần lấy mã mới.</p><input readonly aria-label="Mã khôi phục">';
    const input=f.querySelector('input');input.value=r.code;input.onclick=()=>input.select();input.select()
   }else f.textContent='Đã đổi mật khẩu. Đăng nhập lại và lấy mã khôi phục mới nhé.'
  }catch(err){note.textContent=err.status?err.message:'Kiểm tra kết nối rồi thử lại.';button.disabled=false}
 };
 d.showModal()
}

// Tab-local simulation only. No administrative privileges or production save access.
const key='winter-lab:'+new URL('.',import.meta.url).pathname;
const passwordKey='winter-parent-password:'+new URL('.',import.meta.url).pathname;
const enableHash='0558f2aeb57e7ee9bc2dfbe3c612f6c8be68f9b667c4de597fa5f2ac377ef5b0';
const disableHash='61d86f0f189f88b7ade9ca50e8a585d08b832bf33c9d35dc2bc1ba89ba972506';
const encoder=new TextEncoder();
const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
function read(suffix,fallback){
 try{return JSON.parse(sessionStorage.getItem(key+suffix))||fallback}catch{return fallback}
}
export const debug=read(':active',false)===true;
export const simulation=debug?read(':save',{}):{};
export function saveSimulation(){
 try{sessionStorage.setItem(key+':save',JSON.stringify(simulation));return true}catch{return false}
}
export const grading=()=>debug?read(':grade','normal'):'normal';
export function setGrade(value){sessionStorage.setItem(key+':grade',JSON.stringify(value))}
/** 未登录时，家长密码的校验记录保存在当前浏览器。 */
export const localParentPassword={
 read:()=>localStorage.getItem(passwordKey)||'',
 write:value=>localStorage.setItem(passwordKey,value),
 clear:()=>localStorage.removeItem(passwordKey),
 description:()=> '家长密码保存在当前浏览器。'
};
let parentPasswordStore=localParentPassword;
/** 网页版为家庭账号接入同步存储。 */
export function useParentPasswordStore(store){parentPasswordStore=store}
export function hasParentPassword(){return !!parentPasswordStore.read()}
async function passwordHash(password,salt){
 const material=await crypto.subtle.importKey('raw',encoder.encode(password),'PBKDF2',false,['deriveBits']);
 const bytes=Uint8Array.from(salt.match(/../g),part=>parseInt(part,16));
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bytes,iterations:210000},material,256));
}
/** 仅接受已保存的家长密码。 */
export async function verifyParentPassword(password){
 return verifyPasswordRecord(password,parentPasswordStore.read());
}
async function verifyPasswordRecord(password,stored){
 if(!stored||!password.trim())return false;
 const [salt,hash]=stored.split(':');
 return await passwordHash(password,salt)===hash;
}
function switchDebug(active){
 if(active===debug)return false;
 sessionStorage.removeItem('winter-camp-2026:'+new URL('.',import.meta.url).pathname+':test-parent');
 for(const suffix of [':save',':grade'])sessionStorage.removeItem(key+suffix);
 sessionStorage.setItem(key+':active',JSON.stringify(active));
 location.reload();
 return true;
}
/** 设置家长密码，或在当前标签页开启和关闭调试。 */
export function parentSettings(popup){
 popup('家长密码',`<form id="parent-password-form"><p>手写板切换到键盘输入时需要验证家长密码。${parentPasswordStore.description()}</p>
 ${debug?'<p>调试模式已开启，仅当前标签页使用测试存档。</p><label>判题方式 <select id="grading"><option value="normal">正常判题</option><option value="right">全部算对</option><option value="wrong">全部算错</option></select></label>':''}
 <label id="current-parent-row" hidden>当前家长密码<input type="password" id="current-parent-password" autocomplete="current-password"></label>
 <label>家长密码<input type="password" id="parent-password" autocomplete="new-password"></label>
 <button class="primary">确定</button><p role="status"></p></form>`);
 const form=document.querySelector('#parent-password-form'),mode=form.querySelector('select');
 const current=form.querySelector('#current-parent-password'),row=form.querySelector('#current-parent-row');
 const input=form.querySelector('#parent-password'),submit=form.querySelector('button'),status=form.querySelector('[role=status]');
 if(mode){mode.value=grading();mode.onchange=()=>setGrade(mode.value)}
 try{row.hidden=!hasParentPassword()}catch{status.textContent='当前浏览器无法读取家长密码。'}
 form.onsubmit=async e=>{
   e.preventDefault();
   if(submit.disabled)return;
   const password=input.value;
   if(!password.trim()){status.textContent='请输入家长密码。';return}
   submit.disabled=true;
   try{
     const hash=hex(await crypto.subtle.digest('SHA-256',encoder.encode('winter-local:'+password)));
     if(!form.isConnected||!form.closest('dialog').open)return;
     if(hash===enableHash||hash===disableHash){
       input.value=current.value='';
       const active=hash===enableHash;
       if(!switchDebug(active))status.textContent=active?'调试模式已开启。':'调试模式已关闭。';
       return;
     }
     const previous=parentPasswordStore.read();
     if(previous&&!await verifyPasswordRecord(current.value,previous)){
       row.hidden=false;status.textContent='请输入正确的当前家长密码。';current.focus();return;
     }
     const salt=hex(crypto.getRandomValues(new Uint8Array(16)));
     const value=await passwordHash(password,salt);
     if(!form.isConnected||!form.closest('dialog').open)return;
     await parentPasswordStore.write(salt+':'+value,previous);
     input.value=current.value='';row.hidden=false;
     status.textContent='家长密码已保存。';
   }catch(error){
     console.error('Unable to save parent password',error);
     status.textContent=error.message&&error.name==='Error'?error.message:'无法保存，请使用 HTTPS 并允许浏览器存储。';
   }finally{submit.disabled=false}
 };
}
export function gradeTest(real){
 const mode=grading();
 if(mode==='normal')return real;
 const ok=mode==='right';
 return {ok,feedback:ok?'调试 · 判为正确':'调试 · 判为错误'};
}

// Tab-local simulation only. No administrative privileges or production save access.
const key='winter-lab:'+new URL('.',import.meta.url).pathname;
function read(suffix,fallback){
 try{return JSON.parse(sessionStorage.getItem(key+suffix))??fallback}catch{return fallback}
}
export const debug=read(':active',false)===true;
export const simulation=debug?read(':save',{}):{};
export function saveSimulation(){
 try{sessionStorage.setItem(key+':save',JSON.stringify(simulation));return true}catch{return false}
}
export const grading=()=>debug?read(':grade','normal'):'normal';
export function setGrade(value){sessionStorage.setItem(key+':grade',JSON.stringify(value))}
export function debugSettings(popup){
 popup('调试设置',`<form id="debug-form"><p>超管调试模式 · ${debug?'已开启':'已关闭'}</p>
 ${debug?'<label>判题方式 <select id="grading"><option value="normal">正常判题</option><option value="right">全部算对</option><option value="wrong">全部算错</option></select></label><p>修改立即生效，点 × 返回。仅当前标签页使用测试存档。输入其他内容点确定退出。</p>':''}
 <label>调试口令<input type="password" id="debug-code" autocomplete="off" inputmode="numeric" maxlength="64"></label>
 <button class="primary">确定</button><p role="status"></p></form>`);
 const form=document.querySelector('#debug-form'),mode=form.querySelector('select');
 if(mode){mode.value=grading();mode.onchange=()=>setGrade(mode.value)}
 form.onsubmit=async e=>{
   e.preventDefault();
   try{
     const input=form.querySelector('input');
     const raw=new TextEncoder().encode('winter-local:'+input.value);input.value='';
     const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',raw)),n=>n.toString(16).padStart(2,'0')).join('');
     const active=hash==='0558f2aeb57e7ee9bc2dfbe3c612f6c8be68f9b667c4de597fa5f2ac377ef5b0';
     if(!active||!debug){
       sessionStorage.removeItem('winter-camp-2026:'+new URL('.',import.meta.url).pathname+':test-parent');
       for(const suffix of [':save',':grade'])sessionStorage.removeItem(key+suffix);
     }
     sessionStorage.setItem(key+':active',JSON.stringify(active));
     location.reload();
   }catch{form.querySelector('[role=status]').textContent='请使用 HTTPS 并允许临时存储。'}
 };
}
export function gradeTest(real){
 const mode=grading();
 if(mode==='normal')return real;
 const ok=mode==='right';
 return {ok,feedback:ok?'调试 · 判为正确':'调试 · 判为错误'};
}

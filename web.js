import {debug} from './debug.js';
import {currentProgress, currentSettings, gradeShared, needsLogin, onSyncChange, queueProgress, saveSharedSettings, signedIn, signIn, signOut, syncAvailable, syncNow, syncStatus} from './sync.js';

const storeKey='winter-camp-2026:'+new URL('.',import.meta.url).pathname;
let config=null,warning=false;
function warn(){
 if(warning)return;
 warning=true;
 const tip=document.createElement('div');
 tip.className='storage-warning';tip.setAttribute('role','alert');
 tip.textContent='浏览器无法保存进度，请允许此站点使用本地存储。';
 document.body.append(tip);
}
const state={winterCamp2026:currentProgress()};
export const loadState=()=>state;
export function saveState(){
 if(!queueProgress())warn();
}
export function todayStr(){
 const d=new Date();
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,'0')).join('-');
}
const MODEL='gpt-6.2-sol';
const EFFORT='high';
const aiKey=storeKey+(debug?':test-parent':':parent');
const aiStorage=()=>debug?sessionStorage:localStorage;
function readConfig({baseUrl,key}){
 if(![baseUrl,key].every(s=>typeof s==='string'&&s.trim()&&!/[\r\n]/.test(s)))throw Error();
 const url=new URL(baseUrl.trim());
 if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash||url.origin===location.origin)throw Error();
 url.pathname=url.pathname.replace(/\/+$/,'').replace(/\/chat\/completions$/,'');
 const base=url.href.replace(/\/+$/,'');
 return {baseUrl:base,endpoint:base+'/chat/completions',key:key.trim()};
}
let remembered=false;
try{
 const stored=aiStorage().getItem(aiKey);
 if(stored){config=readConfig(JSON.parse(stored));remembered=true}
}catch{ /* AI is optional even when browser storage is unavailable. */ }
export const configured=()=>signedIn()?!!currentSettings():!!config;
export async function restoreAccount(refresh){
 if(!syncAvailable)return;
 onSyncChange(refresh);
 await syncNow().catch(()=>{});
}

export function account(refresh=()=>{}){
 const modal=document.querySelector('#popup');
 modal.innerHTML=`<div class="row"><h2>账号管理</h2><div class="account-actions"><button id="dismiss" aria-label="关闭">×</button></div></div>
 <div class="web-settings">
 ${!syncAvailable?'<p>此版本暂未连接账号服务，学习进度保存在当前浏览器。</p>':
 !needsLogin()?`<p>${syncStatus()}</p>
 <label>探险家昵称<input id="profile-name" autocomplete="off" maxlength="12" placeholder="留空使用默认名称"></label>
 <small>仅显示在家庭账号的「我的」页。</small>
 <button id="save-name">保存昵称</button><div class="row"><button class="primary" id="sync-now">立即同步</button><button id="logout">退出登录</button></div>`:
 `<p>在各台设备使用同一个家庭账号，同步学习进度、家长密码和 AI 设置。</p>
 <form id="login"><label>用户名<input id="family-user" autocomplete="username" required maxlength="120"></label>
 <label>密码<input id="family-password" type="password" autocomplete="current-password" required maxlength="256"></label>
 <button class="primary" type="submit">登录并同步</button></form>`}
 <p id="account-message" role="status"></p></div>`;
 const el=id=>modal.querySelector('#'+id);
 const message=el('account-message');
 el('dismiss').onclick=()=>modal.close();
 const run=async(action,after)=>{
   const buttons=[...modal.querySelectorAll('button:not(#dismiss)')];
   buttons.forEach(button=>button.disabled=true);
   message.textContent='正在同步…';
   try{await action();after()}
   catch(error){message.textContent=error.message}
   finally{buttons.forEach(button=>button.disabled=false)}
 };
 if(!syncAvailable){if(!modal.open)modal.showModal();return}
 if(!needsLogin()){
   const name=el('profile-name');
   name.value=currentProgress().explorerName||'';
   el('save-name').onclick=()=>run(async()=>{
     currentProgress().explorerName=name.value.trim();
     saveState();
     await syncNow();
   },()=>{message.textContent='昵称已保存';refresh()});
   el('sync-now').onclick=()=>run(syncNow,()=>{message.textContent=syncStatus();refresh()});
   el('logout').onclick=()=>run(signOut,()=>{});
 }else{
   el('login').onsubmit=event=>{
     event.preventDefault();
     const password=el('family-password');
     const pending=signIn(el('family-user').value.trim(),password.value).then(async()=>{
       if(!currentSettings()&&config){
         await saveSharedSettings({baseUrl:config.baseUrl,key:config.key},true);
         aiStorage().removeItem(aiKey);
         config=null;remembered=false;
       }
     });
     password.value='';
     run(()=>pending,()=>{modal.close();refresh()});
   };
 }
 if(!modal.open)modal.showModal();
}

export function aiSettings(refresh=()=>{}){
 const modal=document.querySelector('#popup');
 const cloud=signedIn();
 modal.innerHTML=`<div class="row"><h2>AI 设置</h2><div class="account-actions"><button id="dismiss" aria-label="关闭">×</button></div></div>
 <div class="web-settings">
 ${debug?'<p>仅在当前标签页配置测试 API，家庭配置保持不变。</p>':''}<p id="model-status"></p>
 <label>Base URL<input id="base-url" type="url" autocomplete="off" spellcheck="false" placeholder="https://api.openai.com/v1"></label>
 <label>API Key<input id="api-key" type="password" autocomplete="new-password" spellcheck="false" placeholder="填写专用限额密钥"></label>
 <p class="fixed-model">问答与点评模型　${MODEL} · 高推理</p>
 ${cloud?'<small>保存后，同一家庭账号下的设备都能使用 AI 问答与点评。密钥由同步服务保管。</small>':
 '<label class="remember"><input type="checkbox" id="remember">在此设备记住</label><small>勾选后，密钥保存在此浏览器。未勾选时刷新即清除。</small>'}
 ${syncAvailable&&!cloud?'<small>想在各设备使用同一份 AI 设置，请先到「账号管理」登录。</small>':''}
 <p id="model-check" role="status"></p>
 <div class="row"><button id="enable" class="primary">保存设置</button><button id="forget">清除配置</button></div>
 <details><summary>如何使用 AI 问答与点评？</summary>
 <p>填写 OpenAI 兼容服务地址，系统会自动补上 /chat/completions。点评发送题目、评分点和回答。问答发送提问、年级、科目和相关薄弱知识点。未启用也能打卡。</p></details></div>`;
 const el=id=>modal.querySelector('#'+id);
 const status=el('model-status'),base=el('base-url'),secret=el('api-key'),remember=el('remember'),check=el('model-check'),forget=el('forget');
 function update(){
   const current=cloud?currentSettings():config;
   status.textContent=current?'AI 已启用 · '+new URL(current.baseUrl).host:'AI 未启用 · 仍可保存回答并打卡';
   base.value=current?.baseUrl||config?.baseUrl||'';
   secret.value='';secret.placeholder=current?'留空保留原密钥':cloud&&config?'留空使用当前设备密钥':'填写专用限额密钥';
   if(remember)remember.checked=remembered;
   forget.hidden=!current;
 }
 el('dismiss').onclick=()=>modal.close();
 modal.addEventListener('close',()=>{secret.value=''},{once:true});
 base.oninput=()=>{
   secret.placeholder=base.value.trim()===(cloud?currentSettings()?.baseUrl:config?.baseUrl)?'留空保留原密钥':'请为该地址填写密钥';
 };
 el('enable').onclick=async()=>{
   if(cloud){
     const set=secret.value.trim()||(base.value.trim()===config?.baseUrl&&!currentSettings()?config.key:'');
     try{
       const next=readConfig({baseUrl:base.value,key:set||'keep'});
       if(!set&&next.baseUrl!==currentSettings()?.baseUrl)throw Error('更换地址需要重新输入密钥。');
       el('enable').disabled=forget.disabled=true;
       await saveSharedSettings({baseUrl:next.baseUrl,...(set&&{key:set})});
       try{aiStorage().removeItem(aiKey)}catch{ /* Optional cleanup. */ }
       config=null;remembered=false;
       secret.value='';refresh();modal.close();
     }catch(error){check.textContent=error.message||'请填写有效的 HTTPS 地址和密钥。'}
     finally{el('enable').disabled=forget.disabled=false}
     return;
   }
   let next;
   try{
     const key=secret.value.trim()||(config&&base.value.trim()===config.baseUrl?config.key:'');
     next=readConfig({baseUrl:base.value,key});
   }catch{check.textContent='请填写 HTTPS 服务地址和密钥。更换地址需要重新输入密钥。';return}
   try{
     if(remember.checked)aiStorage().setItem(aiKey,JSON.stringify(next));
     else if(remembered)aiStorage().removeItem(aiKey);
   }catch{check.textContent='无法更改浏览器存储，请确认已允许保存网站数据。';return}
   secret.value='';config=next;remembered=remember.checked;
   refresh();modal.close();
 };
 forget.onclick=async()=>{
   if(cloud){
     try{await saveSharedSettings(null);update();refresh();check.textContent='已清除家庭 AI 设置。'}
     catch(error){check.textContent=error.message}
     return;
   }
   try{if(remembered)aiStorage().removeItem(aiKey)}
   catch{check.textContent='无法删除，请在浏览器设置中清除此网站数据。';return}
   config=null;remembered=false;update();refresh();check.textContent='已清除模型配置，学习进度保留。';
 };
 update();if(!modal.open)modal.showModal();
}
export async function requestTextAssessment(messages){
 return parseAssessment(await requestText(messages));
}
export async function requestText(messages){
 if(signedIn())return gradeShared(messages);
 const current=config;
 if(!current)throw Error('请在「我的 → 设置」中填写 AI 设置。');
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),180000);
 try{
   let response;
   try{
     response=await fetch(current.endpoint,{
       method:'POST',mode:'cors',redirect:'error',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',
       signal:controller.signal,
       headers:{'Content-Type':'application/json',Authorization:'Bearer '+current.key},
       body:JSON.stringify({model:MODEL,reasoning_effort:EFFORT,messages,stream:false})
     });
   }catch{throw Error('无法连接，请检查网络、服务地址及跨域权限。')}
   if(!response.ok)throw Object.assign(Error('点评请求未成功（HTTP '+response.status+'），请检查配置或额度。'),
     {modelStatus:response.status});
   const body=await response.json();
   const text=body.choices?.[0]?.message?.content;
   return text;
 }finally{clearTimeout(timer)}
}

function parseAssessment(text){
 if(typeof text!=='string')throw Error('模型没有返回文字。');
 try{return JSON.parse(text.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''))}
 catch{throw Error('模型未返回有效的评分格式。')}
}

// Independent static site. Credentials are device-local only when the parent explicitly opts in.
const storeKey='winter-camp-2026:'+new URL('.',import.meta.url).pathname;
let state={},config=null,warning=false;
function warn(){
 if(warning)return;
 warning=true;
 const tip=document.createElement('div');
 tip.className='storage-warning';tip.setAttribute('role','alert');
 tip.textContent='浏览器无法保存进度，请允许此站点使用本地存储。';
 document.body.append(tip);
}
try{
 const saved=JSON.parse(localStorage.getItem(storeKey)||'{}');
 if(!saved||typeof saved!=='object'||Array.isArray(saved))throw Error();
 state=saved;
}catch{warn()}
export const loadState=()=>state;
export function saveState(){
 if(warning)return;
 try{localStorage.setItem(storeKey,JSON.stringify(state))}catch{warn()}
}
export function todayStr(){
 const d=new Date();
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(v=>String(v).padStart(2,'0')).join('-');
}
const MODEL='gpt-6.2-sol';
const EFFORT='high';
const aiKey=storeKey+':parent';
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
 const stored=localStorage.getItem(aiKey);
 if(stored){config=readConfig(JSON.parse(stored));remembered=true}
}catch{ /* AI is optional even when browser storage is unavailable. */ }
export const configured=()=>!!config;
export function settings(refresh=()=>{}){
 const modal=document.querySelector('#popup');
 modal.innerHTML=`<div class="row"><h2>家长设置</h2><button id="dismiss" aria-label="关闭">×</button></div>
 <div class="web-settings">
 <p id="model-status"></p>
 <label>Base URL<input id="base-url" type="url" autocomplete="off" spellcheck="false" placeholder="https://api.openai.com/v1"></label>
 <label>API Key<input id="api-key" type="password" autocomplete="new-password" spellcheck="false" placeholder="填写专用限额密钥"></label>
 <p class="fixed-model">点评模型　${MODEL} · 高推理</p>
 <label class="remember"><input type="checkbox" id="remember">在此设备记住</label>
 <small>勾选后，密钥会以明文保存在此浏览器，同源网页可读取。请仅在可信的个人设备和站点使用。未勾选时刷新即清除。</small>
 <p id="model-check" role="status"></p>
 <div class="row"><button id="enable" class="primary">保存设置</button><button id="forget">清除配置</button></div>
 <details><summary>如何使用 AI 点评？</summary>
 <p>填写支持浏览器跨域请求的 OpenAI 兼容服务地址，系统会自动补上 /chat/completions。只在提交点评时向该服务发送题目、评分点和回答。未启用也能打卡。</p>
 <p>进度单独保存在本浏览器。清除网站数据会丢失进度，设备间不会自动同步。</p></details></div>`;
 const el=id=>modal.querySelector('#'+id);
 const status=el('model-status'),base=el('base-url'),secret=el('api-key'),remember=el('remember'),check=el('model-check'),forget=el('forget');
 function update(){
   status.textContent=config?'AI 已启用 · '+new URL(config.endpoint).host:'AI 未启用 · 仍可保存回答并打卡';
   base.value=config?.baseUrl||'';
   secret.value='';secret.placeholder=config?'留空保留原密钥':'填写专用限额密钥';
   remember.checked=remembered;
   forget.hidden=!config;
 }
 el('dismiss').onclick=()=>modal.close();
 modal.addEventListener('close',()=>{secret.value=''},{once:true});
 base.oninput=()=>{
   secret.placeholder=config&&base.value.trim()===config.baseUrl?'留空保留原密钥':'请为该地址填写密钥';
 };
 el('enable').onclick=()=>{
   let next;
   try{
     const key=secret.value.trim()||(config&&base.value.trim()===config.baseUrl?config.key:'');
     next=readConfig({baseUrl:base.value,key});
   }catch{check.textContent='请填写 HTTPS 服务地址和密钥。更换地址需要重新输入密钥。';return}
   try{
     if(remember.checked)localStorage.setItem(aiKey,JSON.stringify(next));
     else if(remembered)localStorage.removeItem(aiKey);
   }catch{check.textContent='无法更改浏览器存储，请确认已允许保存网站数据。';return}
   secret.value='';config=next;remembered=remember.checked;
   refresh();modal.close();
 };
 forget.onclick=()=>{
   try{if(remembered)localStorage.removeItem(aiKey)}
   catch{check.textContent='无法删除，请在浏览器设置中清除此网站数据。';return}
   config=null;remembered=false;update();refresh();check.textContent='已清除模型配置，学习进度保留。';
 };
 update();modal.showModal();
}
export async function requestTextAssessment(messages){
 const current=config;
 if(!current)throw Error('请先填写家长设置。');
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
   if(!response.ok)throw Error('点评请求未成功（HTTP '+response.status+'），请检查配置或额度。');
   const body=await response.json();
   const text=body.choices?.[0]?.message?.content;
   if(typeof text!=='string')throw Error('模型没有返回文字。');
   try{return JSON.parse(text.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''))}
   catch{throw Error('模型未返回有效的评分格式。')}
 }finally{clearTimeout(timer)}
}
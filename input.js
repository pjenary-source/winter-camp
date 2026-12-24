// Some mobile recognizers emit only interim text or never dispatch end after stop.
export function speakToText(input,mic,notice,lang){
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 const submit=document.querySelector('#submit');
 const hint='也可以点文字框，用键盘上的麦克风听写，或直接输入。';
 let current,timer,previous;
 function finish(message){
   const r=current;
   if(!r)return;
   current=null;clearTimeout(timer);
   r.onstart=r.onresult=r.onerror=r.onend=r.onspeechstart=null;
   try{r.abort()}catch{}
   input.readOnly=false;mic.disabled=false;mic.textContent=input.value?'继续讲述':'开始讲述';
   submit.disabled=previous;
   notice.textContent=message;
 }
 mic.onclick=()=>{
   if(current){
     mic.textContent='正在结束…';mic.disabled=true;
     clearTimeout(timer);
     timer=setTimeout(()=>finish(input.value?'已结束，已保留文字，请检查后提交。':'未收到转写。'+hint),1300);
     try{current.stop()}catch{finish('已结束。'+hint)}
     return;
   }
   if(!Speech||!window.isSecureContext){notice.textContent='当前浏览器或页面不支持语音识别。'+hint;input.focus();return}
   const base=input.value;
   previous=submit.disabled;
   try{
     const r=current=new Speech();
     r.lang=lang;r.interimResults=true;r.continuous=false;
     input.readOnly=submit.disabled=true;mic.textContent='结束讲述';
     notice.textContent='正在启动麦克风…';
     function watch(){
       if(mic.disabled||current!==r)return;
       clearTimeout(timer);
       timer=setTimeout(()=>finish('长时间未收到识别结果。'+hint),15000);
     }
     r.onstart=()=>{notice.textContent='正在听，请说话…';watch()};
     r.onspeechstart=()=>{notice.textContent='听到声音了，正在转写…';watch()};
     r.onresult=e=>{
       const text=Array.from(e.results,a=>a[0].transcript).join(lang.startsWith('en')?' ':'').trim();
       if(!text)return;
       input.value=(base+(base?' ':'')+text).slice(0,1000);
       input.dispatchEvent(new Event('input'));
       notice.textContent='正在转写，结束后可以修改。';watch();
     };
     r.onend=()=>finish(input.value!==base?'讲述已结束，请检查文字。':'没听清，请再试一次。'+hint);
     r.onerror=e=>finish(({'not-allowed':'请允许浏览器使用麦克风。','audio-capture':'麦克风不可用。','no-speech':'没有听到声音。',network:'语音服务连接失败。'}[e.error]||'语音识别暂不可用。')+hint);
     watch();r.start();
   }catch{finish('无法启动语音识别。'+hint);notice.textContent='无法启动语音识别。'+hint}
 };
 return ()=>finish('');
}

// Geometry-only candidates. The answer key never participates in ranking.
const alphabet={
 a:'8272211223355886877461 8189',b:'1119458286634225',c:'823213285988',d:'818922153281',e:'157565431324386986',
 f:'72422229 1565',g:'7372211325477762 71793618',h:'111925447579',i:'4349 4141',j:'63683618 6161',
 k:'1119 821589',l:'4149',m:'19112343493653737989',n:'191123437379',o:'417283785928132341',p:'19114373653414',
 q:'72712115376772 7179',r:'1911346272',s:'8232133575682918',t:'31384969 1363',u:'12173969878289',
 v:'124982',w:'1229546992',x:'1189 8119',y:'1248 824919',z:'12821989',
 A:'195189 2676',B:'191171835515758919',D:'191161837819',E:'81111989 1565',F:'811119 1565',G:'8131132859888555',
 H:'1119 8189 1585',I:'1181 5159 1989',J:'8186592917',K:'1119 811589',L:'111989',M:'1911558189',N:'19118981',
 P:'191171836515',Q:'417283785928132341 5589',R:'191171836515 4589',T:'1181 5159',Y:'115581 5559'
};
function decode(code){
 return code.split(' ').map(stroke=>stroke.match(/../g).map(p=>[+p[0],+p[1]]));
}
function shape(lines){
 const points=lines.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top;
 const size=Math.max(1,w,h),dx=Math.max(w,size*.32),dy=Math.max(h,size*.32);
 const cloud=new Set();
 for(const line of lines)line.forEach(([x,y],i)=>{
   const [a,b]=line[i-1]||line[i];
   const steps=Math.max(1,Math.ceil(16*Math.hypot(x-a,y-b)/size));
   for(let j=1;j<=steps;j++){
     const u=Math.round(7+14*(a+(x-a)*j/steps-left-w/2)/dx);
     const v=Math.round(7+14*(b+(y-b)*j/steps-top-h/2)/dy);
     cloud.add(v*16+u);
   }
 });
 return {points:[...cloud],aspect:(w-h)/size,count:lines.length};
}
function field({points}){
 const values=new Uint8Array(256).fill(7);
 for(const p of points)values[p]=0;
 for(let i=1;i<256;i++)values[i]=Math.min(values[i],values[i-1]+1,(values[i-16]??7)+1);
 for(let i=254;i>=0;i--)values[i]=Math.min(values[i],values[i+1]+1,(values[i+16]??7)+1);
 return values;
}
const distance=(a,b)=>a.points.reduce((sum,p)=>sum+b[p],0)/a.points.length;
let chinese;
const letters=Object.entries(alphabet).map(([c,v])=>[c.toLowerCase(),shape(decode(v))]);
export function candidates(lines,bank=letters){
 const a=shape(lines),map=field(a),scores=new Map();
 for(const [c,b] of bank){
   const gap=Math.abs(a.count-b.count);
   if(bank!==letters&&gap>Math.max(3,a.count*.35))continue;
   const score=distance(b,map)+distance(a,b.map??=field(b))+Math.abs(a.aspect-b.aspect)*1.2+gap*(bank===letters?.12:.29);
   scores.set(c,Math.min(scores.get(c)??Infinity,score));
 }
 return [...scores].sort((a,b)=>a[1]-b[1]).slice(0,8).map(([c])=>c);
}
export function hanBank(data){
 return chinese??=Object.entries(data).map(([c,v])=>[c,shape(v)]);
}
export function handwrite(input,q,s){
 if(!input||q.pinyin||![0,2].includes(s))return;
 const han=s===0;
 input.readOnly=true;
 const area=document.createElement('section');
 area.className='ink';
 area.innerHTML=`<small>每次写一个${han?'汉字':'字母'}，点选识别结果。</small>
 <canvas width="320" height="320" aria-label="手写板"></canvas><div class="suggest" aria-live="polite"></div>
 <div><button type="button">重写</button><button type="button">退格</button>${han?'':'<button type="button">空格</button>'}<button type="button">键盘输入</button></div>`;
 input.form.querySelector('label').before(area);
 const canvas=area.querySelector('canvas'),ctx=canvas.getContext('2d'),list=area.querySelector('.suggest');
 let strokes=[],pointer,timer,seq=0;
 function clear(){
   clearTimeout(timer);seq++;strokes=[];list.replaceChildren();ctx.clearRect(0,0,320,320);
 }
 function write(value){
   if(input.disabled)return;
   input.value=value.slice(0,input.maxLength);
   input.dispatchEvent(new Event('input'));clear();
 }
 async function recognize(id){
   if(!strokes.length)return;
   try{
     if(han&&!chinese){
       list.textContent='加载本地字库…';
       const {default:data}=await import('./ink-data.js');
       hanBank(data);
     }
     if(seq!==id)return;
     list.replaceChildren();
     for(const c of candidates(strokes,han?chinese:letters)){
       const b=document.createElement('button');b.type='button';b.textContent=c;
       b.onclick=()=>write(input.value+c);list.append(b);
     }
     if(!list.childElementCount)list.textContent='请重写或切换键盘';
   }catch{list.textContent='字库未加载，请切换键盘或刷新。'}
 }
 function draw(e){
   if(pointer!==e.pointerId)return;
   const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*320/rect.width,y=(e.clientY-rect.top)*320/rect.height;
   const line=strokes.at(-1);
   if(line.length>=600)return;
   ctx.beginPath();ctx.moveTo(...(line.at(-1)||[x,y]));ctx.lineTo(x,y);ctx.lineWidth=7;ctx.lineCap='round';ctx.strokeStyle='#163a67';ctx.stroke();
   line.push([x,y]);
 }
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||input.disabled||strokes.length>=48)return;
   clearTimeout(timer);seq++;list.replaceChildren();pointer=e.pointerId;canvas.setPointerCapture(pointer);strokes.push([]);draw(e);
 };
 canvas.onpointermove=draw;
 canvas.onlostpointercapture=e=>{
   if(e.pointerId!==pointer)return;
   pointer=null;timer=setTimeout(()=>recognize(seq),230);
 };
 const buttons=area.querySelectorAll('button');
 buttons[0].onclick=clear;buttons[1].onclick=()=>write(input.value.slice(0,-1));
 if(!han)buttons[2].onclick=()=>write(input.value+' ');
 buttons[buttons.length-1].onclick=e=>{
   clear();input.readOnly=!input.readOnly;
   canvas.hidden=!input.readOnly;
   e.target.textContent=input.readOnly?'键盘输入':'手写输入';
   if(!input.readOnly)input.focus();
 };
}

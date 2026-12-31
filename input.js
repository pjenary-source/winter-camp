import {hasParentPassword,verifyParentPassword} from './debug.js';

// 只比较笔迹和字库，不读取当前题目的答案。
const alphabet={
 a:'8272211223355886877461 8189',b:'1119458286634225',c:'823213285988',d:'7434251648597887 8289',e:'157565431324386986',
 f:'72422229 1565',g:'7372211325477762 71793618',h:'111925447579',i:'4349 4141',j:'63683618 6161',
 k:'1119 821589',l:'4149',m:'19112343493653737989',n:'191123437379',o:'417283785928132341',p:'19114373653414',
 q:'72712115376772 7179',r:'1911346272',s:'8232133575682918',t:'31384969 1363',u:'12173969878289',
 v:'124982',w:'1229546992',x:'1189 8119',y:'1248 824919',z:'12821989',
 A:'195189 2676',B:'191171835515758919',D:'191161837819',E:'81111989 1565',F:'811119 1565',G:'8131132859888555',
 H:'1119 8189 1585',I:'1181 5159 1989',J:'8186592917',K:'1119 811589',L:'111989',M:'1911558189',N:'19118981',
 P:'191171836515',Q:'417283785928132341 5589',R:'191171836515 4589',T:'1181 5159',Y:'115581 5559'
};
const letterVariants={
 a:['7534241536597875 758989','754425163859787589'],
 b:['11192554858768692725','1119 15448486684929'],
 d:['754435264859787665637281828788','744425173859687876637281728689'],
 g:['7534241536597875 75796648'],
 p:['1319 15438485664726'],
 q:['7544251638597875 7579'],
};
function decode(code){
 return code.split(' ').map(stroke=>stroke.match(/../g).map(p=>[+p[0],+p[1]]));
}
const grid=24,edge=grid-2,diagonal=14,straight=10;
function shape(lines){
 const points=lines.flat(),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
 const left=Math.min(...xs),top=Math.min(...ys),w=Math.max(...xs)-left,h=Math.max(...ys)-top;
 const size=Math.max(1,w,h),dx=Math.max(w,size*.32),dy=Math.max(h,size*.32);
 const cloud=new Set(),path=[],strokes=[];
 // 最长横笔的位置和宽度能区分外轮廓相近的上下结构。
 let bar=0,barY=0;
 for(const line of lines){
   const stroke=[];
   let start=line[0];
   line.forEach(([x,y],i)=>{
     const [a,b]=line[i-1]||line[i];
     const turning=Math.abs(y-b)>.6*Math.abs(x-a);
     if(turning||(x-a)*(a-start[0])<0)start=[a,b];
     const width=Math.abs(x-start[0])/dx;
     if(width>bar&&Math.abs(y-start[1])/dy<width*.35){
       bar=width;barY=((y+start[1])/2-top)/dy;
     }
     if(turning)start=[x,y];
     const steps=Math.max(1,Math.ceil(edge*Math.hypot((x-a)/dx,(y-b)/dy)));
     for(let j=1;j<=steps;j++){
       const px=(a+(x-a)*j/steps-left-w/2)/dx,py=(b+(y-b)*j/steps-top-h/2)/dy;
       const last=stroke.at(-1);
       if(!i||Math.hypot(px-last[0],py-last[1])>=.12||i===line.length-1&&j===steps)stroke.push([px,py]);
       const u=Math.round(grid/2+edge*px),v=Math.round(grid/2+edge*py);
       cloud.add(v*grid+u);
     }
   });
   path.push(...stroke);
   strokes.push([stroke[0],stroke[Math.floor(stroke.length/2)],stroke.at(-1)]);
 }
 const stride=Math.ceil(path.length/96);
 return {points:[...cloud],path:stride>1?path.filter((_,i)=>i%stride===0):path,strokes,bar,barY,aspect:(w-h)/size,count:lines.length};
}
// 对齐书写轨迹，允许一笔连写标准字形里的几笔。
function pathDistance(a,b){
 const costs=new Float32Array(b.length+1).fill(Infinity);
 costs[0]=0;
 for(const [x,y] of a){
   let diagonal=costs[0];
   costs[0]=Infinity;
   for(let j=1;j<=b.length;j++){
     const prev=costs[j],p=b[j-1];
     costs[j]=Math.min(diagonal,prev,costs[j-1])+(x-p[0])**2+(y-p[1])**2;
     diagonal=prev;
   }
 }
 return Math.sqrt(costs[b.length]/(a.length+b.length));
}
const squaredDistance=([x,y],[u,v])=>(x-u)**2+(y-v)**2;
// 用落笔、中点和收笔找另一字形中位置相近的笔画，允许调换笔顺或倒笔。
function strokeDistance(a,b){
 let total=0;
 for(const [start,middle,end] of a){
   let closest=Infinity;
   for(const [from,center,to] of b){
     const cost=squaredDistance(middle,center)+Math.min(
       squaredDistance(start,from)+squaredDistance(end,to),
       squaredDistance(start,to)+squaredDistance(end,from));
     closest=Math.min(closest,cost);
   }
   total+=closest;
 }
 return Math.sqrt(total/(3*a.length));
}
function field({points}){
 const values=new Uint8Array(grid*grid).fill(100);
 for(const p of points)values[p]=0;
 // 双向距离变换只读取同一行的左右格，避免画板两侧被误认为相邻。
 for(let i=0;i<values.length;i++){
   const x=i%grid,above=i-grid;
   if(x>0)values[i]=Math.min(values[i],values[i-1]+straight);
   if(above<0)continue;
   values[i]=Math.min(values[i],values[above]+straight);
   if(x>0)values[i]=Math.min(values[i],values[above-1]+diagonal);
   if(x<grid-1)values[i]=Math.min(values[i],values[above+1]+diagonal);
 }
 for(let i=values.length-1;i>=0;i--){
   const x=i%grid,below=i+grid;
   if(x<grid-1)values[i]=Math.min(values[i],values[i+1]+straight);
   if(below>=values.length)continue;
   values[i]=Math.min(values[i],values[below]+straight);
   if(x>0)values[i]=Math.min(values[i],values[below-1]+diagonal);
   if(x<grid-1)values[i]=Math.min(values[i],values[below+1]+diagonal);
 }
 return values;
}
const distance=(a,b)=>a.points.reduce((sum,p)=>sum+b[p],0)/(a.points.length*straight);
let chinese;
const letters=Object.entries(alphabet).flatMap(([c,v])=>
 [v,...(letterVariants[c]||[])].map(template=>[c.toLowerCase(),shape(decode(template))]));
export function candidates(lines,bank=letters){
 if(!lines.some(line=>line.length))return [];
 const a=shape(lines.filter(line=>line.length)),map=field(a),scores=[];
 const han=bank!==letters;
 for(const [c,b] of bank){
   const gap=Math.abs(a.count-b.count);
   if(han&&gap>Math.max(5,a.count*.8))continue;
   const countCost=han?gap*.15/Math.sqrt(Math.max(a.count,b.count)):gap*.16;
   const score=distance(b,map)+distance(a,b.map||=field(b))+Math.abs(a.aspect-b.aspect)*(han ? .4 : 1.2)+countCost
     +(han?Math.abs(a.bar-b.bar)*3+Math.abs(a.barY-b.barY)*a.bar*2:0);
   scores.push({c,b,score});
 }
 const byScore=(a,b)=>a.score-b.score;
 scores.sort(byScore);
 if(han){
   // 给只按字形排出的候选留位置，覆盖倒笔和连笔。
   const outlines=scores.slice(0,3);
   // 只对形状接近的字做动态时间规整，控制手机端的计算量。
   scores.length=Math.min(scores.length,256);
   for(const item of scores){
     const b=item.b,ordered=pathDistance(a.path,b.path);
     const unordered=(strokeDistance(a.strokes,b.strokes)+strokeDistance(b.strokes,a.strokes))/2;
     const gap=Math.abs(a.count-b.count);
     item.score+=Math.min(ordered,unordered*.9+.025+gap*.008)*32;
   }
   scores.sort(byScore);
   return [...new Set([...scores.slice(0,5),...outlines,...scores.slice(5,8)])].slice(0,8).map(item=>item.c);
 }
 return [...new Set(scores.map(item=>item.c))].slice(0,8);
}
export function hanBank(data){
 return chinese||=Object.entries(data).map(([c,v])=>[c,shape(v)]);
}
export function handwrite(input,q,s){
 if(!input||q.pinyin||![0,2].includes(s))return;
 const han=s===0;
 input.readOnly=true;
 const area=document.createElement('section');
 area.className='ink';
 area.innerHTML=`<small>${han?'每次写一个字，停笔后点选候选字。':'每次写一个字母，点选识别结果。'}</small>
 <canvas width="320" height="320" aria-label="手写板"></canvas><div class="suggest" aria-live="polite"></div>
 <div class="ink-tools"><button type="button">重写</button><button type="button">退格</button>${han?'':'<button type="button">空格</button>'}<button type="button">键盘输入</button></div>
 <dialog class="ink-parent" aria-labelledby="ink-parent-title">
 <h2 id="ink-parent-title">切换到键盘输入</h2>
 <label>家长密码<input type="password" autocomplete="current-password" aria-describedby="ink-password-status" autofocus></label>
 <p id="ink-password-status" role="status"></p>
 <div><button type="button" class="primary">确认</button><button type="button">取消</button></div></dialog>`;
 input.form.querySelector('label').before(area);
 const canvas=area.querySelector('canvas'),ctx=canvas.getContext('2d'),list=area.querySelector('.suggest');
 const buttons=area.querySelectorAll('.ink-tools button');
 const [rewrite,backspace,space]=buttons,keyboard=buttons[buttons.length-1];
 const pause=han?700:230;
 let strokes=[],pointer=null,timer,seq=0;
 function clear(){
   pointer=null;
   clearTimeout(timer);seq++;strokes=[];list.replaceChildren();ctx.clearRect(0,0,320,320);
 }
 function write(value){
   if(input.disabled)return;
   input.value=value.slice(0,input.maxLength);
   input.dispatchEvent(new Event('input'));clear();
 }
 async function recognize(id){
   if(seq!==id||!area.isConnected||!strokes.length||pointer!==null||input.disabled)return;
   try{
     if(han&&!chinese){
       list.textContent='加载本地字库…';
       const {default:data}=await import('./ink-data.js');
       hanBank(data);
     }
     if(seq!==id||!area.isConnected||input.disabled)return;
     list.replaceChildren();
     for(const c of candidates(strokes,han?chinese:letters)){
       const b=document.createElement('button');b.type='button';b.textContent=c;
       b.onclick=()=>write(input.value+c);list.append(b);
     }
     if(!list.childElementCount)list.textContent='请重写或切换键盘';
   }catch(error){
     console.error('Unable to load handwriting candidates',error);
     if(seq===id)list.textContent='字库未加载，请切换键盘或刷新。';
   }
 }
 function draw(e){
   if(pointer!==e.pointerId)return;
   const rect=canvas.getBoundingClientRect(),x=(e.clientX-rect.left)*320/rect.width,y=(e.clientY-rect.top)*320/rect.height;
   const line=strokes.at(-1);
   const previous=line.at(-1);
   if(line.length>=600||previous&&x===previous[0]&&y===previous[1])return;
   ctx.beginPath();ctx.moveTo(...(line.at(-1)||[x,y]));ctx.lineTo(x,y);ctx.lineWidth=7;ctx.lineCap='round';ctx.strokeStyle='#163a67';ctx.stroke();
   line.push([x,y]);
 }
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||pointer!==null||input.disabled||strokes.length>=48)return;
   clearTimeout(timer);seq++;list.replaceChildren();pointer=e.pointerId;canvas.setPointerCapture(pointer);strokes.push([]);draw(e);
 };
 canvas.onpointermove=e=>{
   const samples=e.getCoalescedEvents?.();
   if(samples?.length)samples.forEach(draw);else draw(e);
 };
 function finishStroke(e){
   if(e.pointerId!==pointer)return;
   pointer=null;
   // 只识别本次停笔前的完整笔迹。继续写、清空或切换键盘都会作废这一轮。
   const id=seq;
   timer=setTimeout(()=>recognize(id),pause);
 }
 canvas.onpointerup=e=>{draw(e);finishStroke(e)};
 canvas.onpointercancel=canvas.onlostpointercapture=finishStroke;
 const gate=area.querySelector('.ink-parent');
 const password=gate.querySelector('input'),status=gate.querySelector('[role=status]');
 const [confirm,cancel]=gate.querySelectorAll('button');
 let verification=0;
 function closeGate(){
   verification++;gate.close();password.value=status.textContent='';confirm.disabled=false;
 }
 function setKeyboard(enabled){
   clear();input.readOnly=!enabled;canvas.hidden=enabled;
   keyboard.textContent=enabled?'手写输入':'键盘输入';
   if(enabled)input.focus();
 }
 confirm.onclick=async()=>{
   if(confirm.disabled||input.disabled)return;
   const id=++verification;
   confirm.disabled=true;
   try{
     const valid=await verifyParentPassword(password.value);
     if(id!==verification||!area.isConnected||input.disabled)return;
     if(valid){closeGate();setKeyboard(true);return}
     status.textContent='家长密码不正确。';password.select();
   }catch(error){
     console.error('Unable to verify parent password',error);
     if(id===verification)status.textContent='无法验证家长密码，请重试。';
   }finally{if(id===verification)confirm.disabled=false}
 };
 password.onkeydown=e=>{
   if(e.key!=='Enter')return;
   e.preventDefault();
   if(!e.isComposing)confirm.click();
 };
 cancel.onclick=closeGate;
 gate.oncancel=e=>{e.preventDefault();closeGate()};
 rewrite.onclick=clear;backspace.onclick=()=>write(input.value.slice(0,-1));
 if(!han)space.onclick=()=>write(input.value+' ');
 keyboard.onclick=()=>{
   if(input.disabled)return;
   if(!input.readOnly){setKeyboard(false);return}
   let configured=false;
   try{configured=hasParentPassword()}catch(error){console.error('Unable to read parent password',error)}
   password.closest('label').hidden=confirm.hidden=!configured;
   status.textContent=configured?'':'请家长先在「我的 → 设置 → 家长密码」中设置密码。';
   gate.showModal();
 };
}

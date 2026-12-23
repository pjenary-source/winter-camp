import {icon} from './media.js';
import * as T from './three.module.js';
export function room(box,hint,bot,finish){
 const places=[
  ['on the red box','红箱上面',-2,1.25,0],
  ['behind the blue box','蓝箱后面',2,0,-1.65],
  ['between the boxes','两箱之间',0,0,0],
  ['in front of the red box','红箱前面',-2,0,1.65],
  ['on the blue box','蓝箱上面',2,1.25,0]
 ];
 box.innerHTML='<h3></h3><div class="room"></div><div class="controls">'+[3,4,2,0,1].map(i=>'<button data-place="'+i+'">'+places[i][1]+'</button>').join('')+'</div><button id="againRoom" hidden>下一个指令</button>';
 let frame=0,renderer;
 const stage=box.querySelector('.room');
 const next=box.querySelector('#againRoom');
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-4.4,4.4,2.7,-2.7,.1,40);
 cam.position.set(3,8,13);cam.lookAt(0,1,0);
 const light=new T.DirectionalLight(0xfff7ee,2.1);light.position.set(-4,7,3);
 scene.add(new T.HemisphereLight(0xffffff,0x8dbada,2),light);
 function cube(x,y,z,w,h,d,c,parent=scene){
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:c}));
   mesh.position.set(x,y,z);parent.add(mesh);
 }
 for(let j=-2;j<=2;j++)for(let k=-3;k<=3;k++)cube(k*1.13,-.08,j*1.13,1.11,.16,1.11,(j+k)%2?0xade1f9:0xe7f4ff);
 for(const x of [-2,2]){
   cube(x,.6,0,1.55,1.2,1.55,x<0?0xf44426:0x0967e1);
   cube(x,1.14,0,1.64,.22,1.64,x<0?0xfb7141:0x368dfe);
   cube(x,.75,.79,.42,.32,.06,0xffce42);
 }
 const model=new T.Group();scene.add(model);
 const suit=({bot:0xf34420,gold:0xffac17,blue:0x0387ff,violet:0x8741ef,aqua:0x0dba89})[bot];
 const part=(x,y,z,a,b,d,color)=>cube(x,y,z,a,b,d,color,model);
 part(0,.53,0,.61,.6,.43,0xffffff);part(0,.74,0,.76,.2,.6,suit);
 part(0,1.22,0,1.08,.79,.74,0xffffff);part(0,1.22,.39,.93,.6,.1,0x10204b);
 for(const sign of [-1,1]){
   part(.21*sign,1.24,.46,.09,.22,.02,0x44ffff);
   part(.19*sign,.14,0,.3,.27,.46,suit);
   part(.55*sign,1.19,0,.16,.41,.49,suit);
   part(.41*sign,.51,0,.18,.32,.41,0x264679);
 }
 model.rotation.y=.27;model.position.set(0,0,1.65);
 try{
  renderer=new T.WebGLRenderer({antialias:true,alpha:true});renderer.setSize(880,540,false);stage.append(renderer.domElement);
  renderer.render(scene,cam);
 }catch{
   renderer?.dispose();renderer=null;
   stage.innerHTML='<div class="crate red"></div><div class="crate blue"></div><img src="'+icon(bot)+'" alt="雪团">';
 }
 function move([,,x,y,z]){
   if(!renderer){
     const img=stage.querySelector('img');
     img.style.left=(40+x*13)+'%';img.style.top=(37-y*19+z*12)+'%';img.style.zIndex=z<0?0:2;return;
   }
   cancelAnimationFrame(frame);const start=performance.now(),origin=model.position.clone();
   function draw(time){
    const t=Math.min(1,(time-start)/770);
    model.position.lerpVectors(origin,new T.Vector3(x,y,z),t);
    model.position.y+=4*t*(1-t)*2.1;
    renderer.render(scene,cam);
    if(t<1)frame=requestAnimationFrame(draw);
   }
   frame=requestAnimationFrame(draw);
 }
 if(finish)places.splice(4,1);
 let idx=0;
 function prompt(){
   next.hidden=true;
   box.querySelector('h3').textContent=(idx+1)+' / '+places.length+'　Put the robot '+places[idx][0]+'.';
   hint.textContent='选择雪团应该去的位置。';
   box.querySelectorAll('[data-place]').forEach(b=>b.disabled=false);
 }
 prompt();
 box.querySelectorAll('[data-place]').forEach(b=>b.onclick=()=>{
   const k=+b.dataset.place;move(places[k]);
   hint.textContent=(k===idx?'✓ 到达！':'再试一次。刚才走到了 ')+places[k][0]+'（'+places[k][1]+'）';
   if(k===idx){
     box.querySelectorAll('[data-place]').forEach(key=>key.disabled=true);
     if(finish&&idx===places.length-1)return finish();
     next.hidden=false;next.textContent=idx===4?'再玩一次':'下一个指令';
   }
 });
 next.onclick=()=>{idx=(idx+1)%places.length;prompt()};
 return ()=>{cancelAnimationFrame(frame);scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});renderer?.dispose();renderer?.forceContextLoss()};
}
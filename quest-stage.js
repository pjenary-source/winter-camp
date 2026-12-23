import * as T from './three.module.js';
import {loadSpirit} from './spirit3d.js';

// In the prologue and after hatching the same model can be turned with a finger.
export async function portrait(stage,id,url,dark,signal){
 const spirit=await loadSpirit(T,id,url,dark);
 if(signal.aborted){spirit.dispose();return}
 const canvas=document.createElement('canvas');
 let renderer;
 try{
   renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 }catch(e){spirit.dispose();throw e}
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,20);
 scene.add(spirit.root);
 const {height}=spirit.root.userData;
 camera.position.set(0,height*.5+.92,7);camera.lookAt(0,height*.5,0);
 const observer=new ResizeObserver(resize);
 function resize(){
   const w=stage.clientWidth,h=stage.clientHeight;
   if(!w||!h)return;
   const u=Math.max(1.25*w/h,1.32);
   camera.left=-u;camera.right=u;camera.top=u*h/w;camera.bottom=-camera.top;camera.updateProjectionMatrix();
   const ratio=Math.min(devicePixelRatio,1.8,1100/Math.max(w,h));
   renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
 }
 let frame,last=0,angle=['south','10','12','19'].includes(id)?-.24:-.92,drag=null;
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
 function tick(ms){
   if(signal.aborted)return;
   frame=requestAnimationFrame(tick);
   if(document.hidden||ms-last<25)return;
   last=ms;
   const t=ms*.001;
   const fade=stage.dataset.fading?Math.min(1,(ms-Number(stage.dataset.fading))/950):0;
   spirit.root.rotation.y=angle+(reduced?0:.21*Math.sin(t*.91));
   spirit.pose(reduced?0:t,{fade,skill:fade});
   renderer.render(scene,camera);
 }
 canvas.setAttribute('aria-label','神兽模型，左右拖动可旋转');
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e.clientX};
 canvas.onpointermove=e=>{if(drag!=null){angle+=(e.clientX-drag)*.012;drag=e.clientX}};
 canvas.onlostpointercapture=()=>{drag=null};
 signal.addEventListener('abort',()=>{
   cancelAnimationFrame(frame);observer.disconnect();spirit.dispose();renderer.dispose();renderer.forceContextLoss();canvas.remove();
 },{once:true});
 resize();observer.observe(stage);
 stage.append(canvas);tick(performance.now());stage.classList.add('q-ready');
}

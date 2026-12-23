// One perspective pass for both fighters, the mountain court and combat effects.
import * as T from './three.module.js';
import {loadSpirit} from './spirit3d.js';
import {buildTerrain} from './arena-terrain.js';
import {buildFx} from './arena-fx.js';

export async function makeWorld(canvas,players,modelUrl,abort){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.15,150);
 const week=players[1].info.w,models=[];
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let dead=false,terrain,fx,v,quality=1,elapsed=0,samples=0;
 let yaw=0,distance=0,pitch=0,cx=0,cz=0,last=-1;
 function dispose(){
   if(dead)return;
   dead=true;
   for(const m of models)m?.dispose();
   fx?.dispose();terrain?.dispose();renderer.dispose();
   renderer.forceContextLoss();
 }
 abort.addEventListener('abort',dispose,{once:true});
 try{
   await Promise.all(players.map(async (p,i)=>{
     const m=await loadSpirit(T,p.info.id,modelUrl(p.info.id),!!i);
     if(dead){m.dispose();return}
     models[i]=m;
     scene.add(m.root);
   }));
   if(dead)return;
   fx=buildFx(T,scene,week);
   function resolution(){
     renderer.setSize(Math.round(v.w*v.dpr*quality),Math.round(v.h*v.dpr*quality),false);
   }
   function resize(view){
     v=view;last=-1;resolution();
     cam.aspect=v.w/v.h;cam.fov=v.tall?55:43;
     cam.updateProjectionMatrix();
     terrain?.dispose();terrain=buildTerrain(T,scene,week,v);
     players.forEach((p,i)=>{
       const root=models[i].root;
       root.scale.setScalar(p.size/2);
       p.head=(root.userData.height||1.6)*p.size/2;
     });
   }
   function follow(g){
     const [a,b]=players;
     const dt=last<0?0:g.t-last;
     const ease=rate=>last<0?1:1-Math.exp(-rate*dt);
     const dx=b.x-a.x,dz=b.z-a.z,span=Math.hypot(dx,dz);
     const intro=reduced?0:Math.max(0,1-g.t/1.85)**2;
     const kick=reduced?0:a.pose.skill||0;
     cx+=((a.x+b.x)*.5-cx)*ease(9);
     cz+=((a.z+b.z)*.5-cz)*ease(9);
     // Keep the controls screen-relative even as the camera arcs around a cast.
     yaw+=((reduced?0:-.16-.29*intro+.055*Math.sin(g.t*.53)+.09*kick)-yaw)*ease(4);
     v.yaw=yaw;
     const sx=Math.sin(yaw),sz=Math.cos(yaw);
     const alignment=Math.abs(dx*sx+dz*sz)/Math.max(.01,span);
     pitch+=((v.tall?.66:.48)+.34*alignment**3+.32*Math.max(0,1-span/5)-intro*.12-pitch)*ease(5);
     const up=Math.sin(pitch),back=Math.cos(pitch);
     const center=Math.max(.83,(a.head+b.head)*.2)+(v.tall?-.31:0);
     const tan=Math.tan(cam.fov*Math.PI/360);
     let range=(v.tall?12.4:9.25)+Math.max(0,span-4)*.32+1.5*intro-.65*kick;
     // Fit both head and feet in the playable area during lunges and resizes.
     for(const p of players){
       const x=p.x-cx,z=p.z-cz,side=Math.abs(x*sz-z*sx),depth=x*sx+z*sz;
       for(const height of [-center,p.head+p.y-center]){
         const forward=depth*back+height*up,vertical=height*back-depth*up;
         range=Math.max(range,forward+(side+(v.tall?2.14:1.78))/(tan*cam.aspect*.96),
           forward+(Math.abs(vertical)+.26)/(tan*(vertical>0?.76:.69)));
       }
     }
     distance+=(range-distance)*ease(range>distance?14:3);
     cam.position.set(cx+sx*distance*back,center+distance*up,cz+sz*distance*back);
     cam.lookAt(cx,center,cz);
     last=g.t;
     if(dt>0){
       elapsed+=dt;samples++;
       if(elapsed>2){
         const fps=samples/elapsed;
         const next=fps<25?Math.max(.65,quality-.15):fps>52?Math.min(1,quality+.05):quality;
         if(next!==quality){quality=next;resolution()}
         elapsed=samples=0;
       }
     }
   }
   function draw(g){
     follow(g);
     players.forEach((p,i)=>{
       const m=models[i],o=m.root;
       o.position.set(p.x,p.y,p.z);o.rotation.y=p.angle;
       m.pose(g.t,p.pose);
     });
     terrain.update(g.t);fx.draw(g,cam,v);
     renderer.render(scene,cam);
   }
   return {resize,draw,dispose};
 }catch(e){dispose();throw e}
}

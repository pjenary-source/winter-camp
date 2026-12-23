import {tau,setup,scenery,oval,light,polygon,clamp} from './arena-land.js';
import {image} from './media.js';

// Transparent ground and sky passes occlude the same way for sprites and 3D meshes.
export function paint(el,v,week){
 const {w,h,unit:u,horizon:cy,sin,cos}=v;
 const lamps=scenery(el.querySelector('.qa-land'),v,week);
 const ground=setup(el.querySelector('.qa-floor'),v,1.3);
 const c=setup(el.querySelector('.qa-effects'),v,1.75);
 const sx=x=>w*.5+x*u,sy=(z,y=0)=>cy+u*(z*sin-y*cos);
 const sprites=new Map();
 const snow=Array.from({length:Math.round(40+w*h/14500)},(_,i)=>({
   x:Math.random()*w,y:Math.random()*h,speed:13+Math.random()*28,size:.75+Math.random()*1.55,i
 }));
 const fog=document.createElement('canvas');fog.width=fog.height=180;
 light(fog.getContext('2d'),90,90,90,'#d6fbff4d');
 function caption(x,y,label,color,size){
   c.textAlign='center';c.font='900 '+Math.round(size)+'px "Microsoft YaHei",sans-serif';
   c.lineJoin='round';c.lineWidth=Math.max(2.7,size*.13);
   c.strokeStyle='#131b3c';c.strokeText(label,x,y);c.fillStyle=color;c.fillText(label,x,y);
 }
 function warning(r,t,k){
   const x=sx(r.x),y=sy(r.z),s=u*r.r;
   ground.save();ground.translate(x,y);ground.scale(1,sin);
   if(r.line)ground.rotate(Math.atan2(r.dz,r.dx));
   function path(){
     ground.beginPath();
     if(r.line)ground.rect(0,-s,r.length*u,s*2);
     else ground.arc(0,0,s,0,tau);
   }
   path();ground.fillStyle='#eb082d77';ground.fill();
   ground.lineWidth=u*.058;ground.strokeStyle='#ffebad';ground.stroke();
   ground.lineWidth=u*.027;ground.strokeStyle='#ff2727';ground.stroke();
   ground.save();ground.clip();
   const gap=.36*u;
   for(let j=-12;j<70;j++){
     const xx=gap*(j+t*2%1);
     polygon(ground,[[xx,-s],[xx+gap*.39,-s],[xx+gap*.39+s,s],[xx+s,s]],'#ff997544');
   }
   ground.restore();
   const heat='#ff2707bb';
   if(r.line){
     ground.fillStyle=heat;ground.fillRect(0,-s,r.length*u*k,s*2);
   }else oval(ground,0,0,s*k,s*k,heat,'#fff0cc',.035*u);
   ground.restore();
 }
 function under(p,i,t){
   const x=sx(p.x),y=sy(p.z),r=p.size*u*.34;
   ground.save();ground.globalAlpha=1-p.pose.fade;
   ground.translate(x,y);ground.scale(1,sin);
   light(ground,.08*u,.13*u,r*1.38,'#06142ada');
   light(ground,0,0,r*.97,'#000d24c4');
   const col=i?'#fc51a2':'#67ffee';
   oval(ground,0,0,r*.8,r*.8,'',col+'db',.038*u);
   ground.rotate(t*(i?-.78:.59));
   for(let j=0;j<6;j++){
     ground.rotate(tau/6);
     polygon(ground,[[.76*r,0],[r,.054*r],[r*1.14,0],[r,-.054*r]],col);
   }
   ground.restore();
 }
 function fallback(p,i,t){
   const k=p.info.id;
   let img=sprites.get(k);
   if(!img){img=new Image();img.src=image(k);sprites.set(k,img)}
   const x=sx(p.x),y=sy(p.z,p.y),s=p.size*u;
   c.save();c.translate(x,y);
   c.globalAlpha=1-p.pose.fade;
   if(!img.naturalWidth){
     oval(c,0,-s*.32,s*.29,s*.29,i?'#642555':'#137e99','#fff0b5',2);
     caption(0,-s*.28,p.info.name,'#ffecbc',s*.137);
   }else{
     const ratio=s/Math.max(img.naturalWidth,img.naturalHeight),iw=img.naturalWidth*ratio,ih=img.naturalHeight*ratio;
     c.scale(Math.sin(p.angle)>0?-1:1,1);
     c.translate(-s*.105*p.pose.attack,-Math.sin(t*3)*s*.022);
     c.rotate(-.15*p.pose.attack+.13*p.pose.hit);
     c.filter=p.hit>.12?'brightness(1.9)':i?'brightness(.68) sepia(.83) saturate(3.1) hue-rotate(234deg)':'none';
     c.drawImage(img,-iw/2,-ih,iw,ih);
   }
   c.restore();
 }
 function sparks(f,k,x,y){
   const {color,n}=f;
   for(let j=0;j<n;j++){
     const a=j*2.399+f.life;
     const d=(.47+j%5*.17)*u*Math.sqrt(k);
     const dx=Math.cos(a)*d,dy=Math.sin(a)*d*.8;
     const px=x+dx,py=y+dy+u*k*k*.51;
     polygon(c,[[px,py],[px+.07*dy,py-.07*dx],[px-dx*.41,py-dy*.41]],color);
   }
 }
 function magic(f,k,x,y){
   c.globalCompositeOperation='lighter';
   const col=f.color;
   if(f.w===0){
     const base=x+(f.i-1)*u*1.3;
     c.beginPath();c.moveTo(base,0);
     for(let i=0;i<14;i++)c.lineTo(base+(x-base)*i/14+Math.sin(i*3.6+f.i)*u*.256,y*i/14);
     c.lineTo(x,y);
     c.lineWidth=u*.19;c.strokeStyle='#23f4ff75';c.stroke();
     c.lineWidth=u*.056;c.strokeStyle='#fff';c.stroke();
   }else if(f.w===1){
     for(let j=0;j<10;j++){
       const a=j*tau/10,px=x+u*Math.cos(a),py=y+u*sin*Math.sin(a);
       polygon(c,[[px-.21*u,py],[px+u*Math.cos(a)*.52,py-u*(1+k)],[px+.21*u,py]],'#72e4ffbb','#c0ffff',.022*u);
     }
   }else if(f.w===2){
     c.save();c.translate(x,y-.77*u);c.rotate((f.i%2?1:-1)*.5);
     c.scale(1,.35);c.lineWidth=u*.17;c.strokeStyle=col;
     c.beginPath();c.arc(0,0,u*(.68+k),k*tau,k*tau+4.5);c.stroke();c.restore();
   }else{
     for(let j=0;j<4;j++){
       const px=x+u*(j-1.5)*.58,py=y-(1-k)*u*(1+j%2);
       polygon(c,[[px-.18*u,py],[px+1.16*u,py-2.4*u],[px+.15*u,py]],'#ff8021aa');
       light(c,px,py,.38*u,'#fff377');
     }
   }
   light(c,x,y-.44*u,(.51+k)*u,col+'88');
 }
 function effect(f){
   if(f.age<0)return;
   const k=f.age/f.life,x=sx(f.x),y=sy(f.z,f.y);
   c.save();c.globalAlpha=clamp((1-k)*2,0,1);
   switch(f.type){
    case 'burst':sparks(f,k,x,y);break;
    case 'text':caption(x,y-u*(.37+k),f.label,f.color,clamp(u*.36,17,30)*(1+.26*Math.sin(Math.PI*Math.min(k*3,1))));break;
    case 'trail':light(c,x,y-u*.52,u*.6,f.color+'72');break;
    case 'ring':oval(c,x,y,f.radius*u*k,f.radius*u*sin*k,'',f.color,u*(1-k)*.1);break;
    case 'spell':magic(f,k,x,y);break;
    case 'slash':{
      const {length,dx,dz,r}=f.r;
      c.translate(x,y);c.scale(1,sin);c.rotate(Math.atan2(dz,dx));
      const l=u*length,s=r*u;
      polygon(c,[[0,0],[l*.4,s],[l,0],[l*.45,-s]],'#ee2949a6','#ffc299',.064*u);
      polygon(c,[[0,0],[l*.5,s*.36],[l,0],[l*.5,-s*.36]],'#fff3d3');
      break;
    }
    case 'smash':{
      const r=f.radius*u;
      light(c,x,y,r,'#ff3436');
      oval(c,x,y,r,r*sin,'#d4153a80','#ffb878',u*.046);
      if(f.w===0){
        for(const side of [-1,1]){
          const bolt=[[x,y]];
          for(let j=1;j<=14;j++)bolt.push([x+side*r*(Math.sin(j*4.1)*.25+j*.024),y-j*u*.31]);
          c.beginPath();for(const [xx,yy] of bolt)c.lineTo(xx,yy);
          c.lineWidth=.17*u;c.strokeStyle='#ff2f6f77';c.stroke();
          c.lineWidth=.04*u;c.strokeStyle='#ffdbfa';c.stroke();
        }
      }else if(f.w===2){
        c.save();c.translate(x,y);c.scale(1,sin);c.lineWidth=u*.123;c.strokeStyle='#ffcf9d';
        for(let j=0;j<3;j++){
          c.beginPath();c.arc(0,-j*.6*u,r*(1-j*.28),j+k*tau,j+k*tau+3.8);c.stroke();
        }
        c.restore();
      }else for(let j=0;j<11;j++){
        const xx=x+Math.cos(j*2.4)*r*.76,yy=y+Math.sin(j*2.4)*r*.41;
        polygon(c,[[xx-.16*u,yy],[xx+.18*u,yy],[xx+.12*u,yy-(.65+k)*r]],f.w===1?'#ad61ffa8':'#ff4f52a8','#ffd088',u*.019);
        if(f.w===3)light(c,xx,yy-(.65+k)*r,r*.34,'#ffb547bd');
      }
      break;
    }
   }
   c.restore();
 }
 return (g,lite)=>{
   const {t,actors,warn,shield,freeze}=g;
   const [a,e]=actors;
   ground.clearRect(0,0,w,h);c.clearRect(0,0,w,h);
   for(const [x,y,b] of lamps)light(ground,x,y,b*(1.9+.21*Math.sin(t*3+x)),'#ffae335e');
   for(let i=0;i<8;i++){
     const side=i%2?1:-1;
     const x=w*(.5+side*.424)+u*Math.sin(.27*t+i);
     const y=cy-u*sin*v.rz*(.33+i*.14);
     ground.drawImage(fog,x-u*4,y-u*.84,u*8,u*1.68);
   }
   if(warn)for(const r of warn.zones)warning(r,t,1-warn.left/warn.length);
   actors.forEach((p,i)=>under(p,i,t));
   const ex=sx(e.x),ey=sy(e.z,e.head*.6);
   for(let i=0;i<22&&!g.over;i++){
     const n=(i*.117+t*.39)%1;
     const x=ex+Math.sin(i*4.11+t+n*1.82)*u*(1.36-.54*n),y=ey+(.83-n*2.46)*u;
     light(ground,x,y,u*.65,'#3e0b555d');
     if(i%2)oval(ground,x,y,1.5,1.5,'#ffabed96');
   }
   if(warn){
     const k=1-warn.left/warn.length;
     light(ground,ex,ey,u*(1.16+k*.4),'#fc0f7564');
     for(let i=0;i<8;i++){
       const angle=i*tau/8+t*3.5;
       const x=ex+Math.cos(angle)*u*(1.53-k*.93),y=ey+Math.sin(angle)*u*(1.36-k*.75);
       light(c,x,y,u*.166,'#ff4373ce');
       oval(c,x,y,u*.038,u*.038,'#ffdca8');
     }
   }
   if(lite){
     for(const p of a.z>e.z?[e,a]:actors)fallback(p,p===e,t);
   }
   for(const p of snow){
     const px=(p.x+t*p.speed*.35+10*Math.sin(t+p.i)+w)%w,py=(p.y+t*p.speed)%h;
     oval(c,px,py,p.size,p.size,p.i%3?'#eafaff8e':'#fff');
   }
   if(shield>0||g.safe>0){
     const x=sx(a.x),y=sy(a.z,.94),r=u*(shield?1.65:1.21);
     const grad=c.createRadialGradient(x,y,r*.71,x,y,r);
     grad.addColorStop(0,'#54eaff00');grad.addColorStop(1,'#73e8ff8e');
     oval(c,x,y,r,r,grad,'#daffff',u*.03);
   }
   if(freeze>0){
     for(let i=0;i<3;i++)light(c,ex+Math.cos(t*4+i*tau/3)*u*.61,ey-u*.88+Math.sin(t*4+i*tau/3)*u*.18,u*.21,'#abffff');
   }
   for(const q of g.shots){
     const x=sx(q.x),y=sy(q.z,q.y),r=u*(q.power?.235:.154),col=q.power?'#ffd364':'#55ffff';
     const dx=q.x-e.x,dz=q.z-e.z,ang=Math.atan2(dz*sin,dx);
     c.save();c.translate(x,y);c.rotate(ang);
     polygon(c,[[0,-r],[r*5.5,0],[0,r]],col+'a5');
     light(c,0,0,r*3,col);oval(c,0,0,r,r,'#fff',col,2);c.restore();
   }
   for(const f of g.fx)effect(f);
   if(g.over){
     const p=g.over==='win'?e:a,alpha=Math.sin(Math.min(1,g.outro/1.64)*Math.PI);
     c.save();c.globalAlpha=alpha;c.globalCompositeOperation='lighter';
     for(let i=0;i<56;i++){
       const q=(g.outro*.6+i*.234)%1,x=sx(p.x+Math.sin(i*5.7+t)*(1.33-q)),y=sy(p.z,q*4.9);
       light(c,x,y,u*.11,i%2?'#ffe079':'#bfffff');
     }
     light(c,sx(p.x),sy(p.z,1),u*1.74,'#ffe89877');c.restore();
   }
 };
}

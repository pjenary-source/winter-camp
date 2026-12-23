// World-space combat VFX. All coordinates come from the same XZ simulation as hit tests.
// The three streaming meshes below combine hundreds of particles into three draws.
const tau=Math.PI*2;
const {sin,cos,sqrt,min,max,pow}=Math;
const clip=x=>min(1,max(0,x));
const palette=[0x25fadd,0x68cfff,0xffcc60,0xff6418];
const beamColor=[0x72fff2,0x82deff,0xffdf8a,0xff9634];
const enemyColor=[0xff3087,0xbc47ff,0xff526f,0xff3c18];
const vertex=`
 attribute vec4 tint;
 attribute vec3 params;
 varying vec2 st;
 varying vec4 rgba;
 varying vec3 data;
 void main(){
   st=uv;rgba=tint;data=params;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }
`;
const common=`
 varying vec2 st;
 varying vec4 rgba;
 varying vec3 data;
 uniform float clock;
 float line(float d,float width){return 1.-smoothstep(width*.24,width,abs(d));}
 float wave(float x){return .5+.5*sin(x);}
`;
// Normal blending for dark contact shadows and high-contrast readable red zones.
const paint=common+`
 void main(){
   float mode=data.x, r=length(st), edge=data.y;
   vec3 rgb=rgba.rgb;
   float a=0.;
   if(mode<.5){
     float d=dot(st,st);
     a=.67*exp(-3.7*d)+.33*exp(-11.*d);
     a*=1.-smoothstep(.78,1.,d);
   }else if(mode<1.5){
     float angle=atan(st.y,st.x)+clock*edge;
     float dash=step(.26,wave(6.*angle));
     float d=abs(fract(angle*.95493)-.5);
     float rune=1.-smoothstep(.9,1.,d*48.+abs(r-.78)*6.65);
     float ring=line(r-.677,.026),arc=line(r-.721,.013)*dash;
     rgb=mix(rgb,vec3(.98,1.,1.),.58*ring+.32*rune);
     a=max(rune,max(ring,arc))+.42*line(r-.677,.072);
   }else if(mode<3.5){
     bool lane=mode>2.5;
     float d=lane?max(abs(st.x),abs(st.y)):r;
     float extent=lane?(st.x+1.)*.5:d;
     // White progress front sweeps the exact width and length of the hit volume.
     float border=lane?min((1.-abs(st.x))*data.z,1.-abs(st.y)):1.-d;
     float progress=(extent-edge)*(lane?2.*data.z:1.);
     float hatch=lane?st.x*data.z-abs(st.y)*.32:st.x-.57*st.y;
     float arrow=step(.65,wave(17.*hatch-clock*6.4));
     float hot=1.-smoothstep(-.03,.03,progress);
     float frame=line(border,.065),bar=line(progress,.047);
     float flash=wave(clock*8.+edge*5.);
     rgb=mix(vec3(.73,.01,.095),vec3(1.,.155,.078),hot);
     rgb+=vec3(.17,.23,.09)*arrow;
     rgb=mix(rgb,vec3(1.,.91,.56),max(bar,frame));
     a=(.42+.27*hot+.086*arrow+flash*.11+.35*max(bar,frame))*step(0.,border);
   }else{
     // Slow ash from the unpurified guardian.
     float turbulence=sin(st.x*6.+edge)*sin(st.y*8.+edge*1.26)*.082;
     a=pow(max(0.,1.-r+turbulence),2.);
   }
   gl_FragColor=vec4(rgb,clamp(a,0.,1.)*rgba.a);
 }
`;
// Additive energy on the ground. Sinuous angular fissures radiate from the impact.
const magic=common+`
 void main(){
   float r=length(st);
   if(r>1.)discard;
   float k=data.y;
   float d=r-k;
   vec3 col=rgba.rgb;
   float light=0.;
   if(data.x<.5){
     light=exp(-5.*r*r)*(1.-smoothstep(.81,1.,r));
   }else if(data.x<1.5){
     float ring=line(d,data.z);
     light=ring*.77+.45*line(d,data.z*3.3)+.14*line(d,data.z*8.);
     col+=vec3(.42*ring);
   }else{
     float a=atan(st.y,st.x);
     float curve=sin(16.*r+3.*a)+.53*sin(31.*r-5.*a)+.19*sin(56.*r+4.*a);
     float cracks=sin(7.*a+curve);
     float branch=sin(13.*a+1.3*curve-14.*r);
     float lines=line(cracks,.104)+.44*line(branch,.067);
     float pulse=1.-smoothstep(k-.11,k+.11,r);
     float fall=(1.-r)*pulse;
     light=fall*(.24+lines+.39*line(cracks,.8))+.4*line(d,.072);
     col+=vec3(lines*.43);
   }
   gl_FragColor=vec4(col,light*rgba.a);
 }
`;
const particle=common+`
 void main(){
   vec3 col=rgba.rgb;
   float mode=data.x,r=length(st),light=0.;
   if(mode<.5){
     float halo=max(0.,1.-r);
     light=halo*halo*(1.+.55*halo);
     col+=line(r,data.y)*vec3(.79);
   }else if(mode<1.5){
     float dist=abs(st.y);
     float core=line(dist,.21);
     light=.8*line(dist,.69)+core+.16*line(dist,1.);
     col+=core*vec3(.87);
   }else if(mode<2.5){
     float taper=1.-abs(st.x);
     light=line(st.y,taper+.001)*(.85+.51*taper);
     col+=vec3(.74)*line(st.y,.29*taper+.001);
   }else if(mode<3.5){
     float x=.5+.5*st.x;
     float d=abs(st.y)/(max(.001,x));
     light=(1.-smoothstep(.04,.94,d))*pow(x,.68);
     col+=vec3(.8)*line(d,.18);
   }else if(mode<4.5){
     // Asymmetric flame vanes with a white-hot quill and notched tip.
     float x=st.x,d=st.y-.22*x*x;
     float w=pow(max(0.,1.-x*x),.79)*(.68+.27*x);
     float barb=wave(x*52.-16.*abs(d));
     light=(1.-smoothstep(.67,.99,abs(d)/max(.001,w)))*(.63+.46*barb);
     col+=vec3(.72,.69,.21)*line(d,.112);
   }else{
     float dist=abs(st.y);
     float lip=line(st.y-.65,.19);
     light=.91*line(dist,.94)+lip;
     col+=vec3(.74)*lip;
   }
   gl_FragColor=vec4(col,light*rgba.a);
 }
`;

function batch(T,parent,capacity,fragmentShader,additive,order){
 const stride=12;
 const stream=new T.InterleavedBuffer(new Float32Array(capacity*4*stride),stride);
 stream.setUsage(T.DynamicDrawUsage);
 const geo=new T.BufferGeometry();
 for(const [key,n,offset] of [['position',3,0],['uv',2,3],['tint',4,5],['params',3,9]]){
   geo.setAttribute(key,new T.InterleavedBufferAttribute(stream,n,offset));
 }
 const index=new Uint16Array(capacity*6);
 for(let i=0;i<capacity;i++){
   const a=i*4;
   index.set([a,a+1,a+2,a,a+2,a+3],6*i);
 }
 geo.setIndex(new T.BufferAttribute(index,1));
 const mat=new T.ShaderMaterial({vertexShader:vertex,fragmentShader,transparent:true,
   uniforms:{clock:{value:0}},depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
   blending:additive?T.AdditiveBlending:T.NormalBlending});
 const mesh=new T.Mesh(geo,mat);
 mesh.frustumCulled=false;mesh.renderOrder=order;
 parent.add(mesh);
 const buffer=stream.array;
 let cursor=0;
 function point(x,y,z,u,v,c,opacity,m,p,q){
   buffer[cursor++]=x;buffer[cursor++]=y;buffer[cursor++]=z;
   buffer[cursor++]=u;buffer[cursor++]=v;
   buffer[cursor++]=(c>>16&255)/255;buffer[cursor++]=(c>>8&255)/255;buffer[cursor++]=(c&255)/255;
   buffer[cursor++]=opacity;buffer[cursor++]=m;buffer[cursor++]=p;buffer[cursor++]=q;
 }
 function quad(x,y,z,dx,dy,dz,vx,vy,vz,c,a,m,p=0,q=0){
   if(a<=.001||cursor>=buffer.length)return;
   point(x-dx-vx,y-dy-vy,z-dz-vz,-1,-1,c,a,m,p,q);
   point(x+dx-vx,y+dy-vy,z+dz-vz, 1,-1,c,a,m,p,q);
   point(x+dx+vx,y+dy+vy,z+dz+vz, 1, 1,c,a,m,p,q);
   point(x-dx+vx,y-dy+vy,z-dz+vz,-1, 1,c,a,m,p,q);
 }
 function floor(x,z,r,c,a,m=0,p=0,q=0,y=.032){
   quad(x,y,z,r,0,0,0,0,r,c,a,m,p,q);
 }
 function flush(t){
   mesh.visible=cursor!==0;
   mat.uniforms.clock.value=t;
   if(cursor){
     geo.setDrawRange(0,cursor/stride*1.5);
     stream.clearUpdateRanges();stream.addUpdateRange(0,cursor);stream.needsUpdate=true;
   }
   cursor=0;
 }
 function dispose(){geo.dispose();mat.dispose()}
 return {quad,floor,flush,dispose};
}


// Damage callouts are rasterized once per distinct score and color. Project their
// anchors through the real camera before clamping to the visible playing area.
function callouts(T,parent){
 const labels=new Map(),sprites=[];
 const screen=new T.Vector3(),world=new T.Vector3();
 let count=0;
 function atlas(label,color){
   const key=label+' '+color;
   if(labels.has(key))return labels.get(key);
   const canvas=document.createElement('canvas');
   canvas.width=384;canvas.height=96;
   const ctx=canvas.getContext('2d');
   ctx.lineJoin='round';ctx.textBaseline='middle';ctx.textAlign='center';
   ctx.font=(/^[−+]/.test(label)?'italic ':'')+'900 66px "Microsoft YaHei",sans-serif';
   ctx.strokeStyle='#1a132a';ctx.lineWidth=11;
   ctx.shadowColor='#101221';ctx.shadowBlur=6;ctx.shadowOffsetY=4;
   ctx.strokeText(label,192,48);
   ctx.shadowBlur=0;ctx.shadowOffsetY=0;
   const ramp=ctx.createLinearGradient(0,17,0,77);
   ramp.addColorStop(0,'#ffffff');ramp.addColorStop(.43,color);ramp.addColorStop(1,color);
   ctx.fillStyle=ramp;ctx.fillText(label,192,48);
   const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
   labels.set(key,tex);
   return tex;
 }
 function draw(f,k,camera,view){
   const map=atlas(f.label,f.color);
   if(count>=sprites.length){
     const mat=new T.SpriteMaterial({map,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
     const sprite=new T.Sprite(mat);sprite.renderOrder=200+count;sprites.push(sprite);parent.add(sprite);
   }
   const s=sprites[count++];s.visible=true;s.material.map=map;
   s.material.opacity=clip((1.-k)*3.1);
   screen.set(f.x,f.y+.29+.95*k,f.z).project(camera);
   const css=min(39,max(26,view.h*.049))*(1+.28*sin(Math.PI*clip(k*3.2)));
   const h=2*css/view.h;
   const limit=1-min(.42,h*view.h/view.w*f.label.length*.36);
   screen.x=min(limit,max(-limit,screen.x));screen.y=min(.72,screen.y);
   world.copy(screen).unproject(camera);
   s.position.copy(world);
   screen.y+=h;
   const scale=screen.unproject(camera).distanceTo(world);
   s.scale.set(4*scale,scale,1);
 }
 function flush(){for(let i=count;i<sprites.length;i++)sprites[i].visible=false;count=0}
 function dispose(){for(const s of sprites)s.material.dispose();for(const tex of labels.values())tex.dispose();labels.clear()}
 return {draw,flush,dispose};
}

function barrier(T,parent){
 const geo=new T.SphereGeometry(1,32,22);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{clock:{value:0},strength:{value:0}},
  vertexShader:`
   varying vec3 local,eye,N;
   void main(){
     local=position;
     vec4 p=modelViewMatrix*vec4(position,1.);
     eye=-p.xyz;N=normalMatrix*normal;
     gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 local,eye,N;
   uniform float clock,strength;
   void main(){
     float rim=pow(1.-clamp(dot(normalize(N),normalize(eye)),0.,1.),2.);
     float sweep=1.-smoothstep(.0,.14,abs(fract(local.y*.48-clock*.57)-.5));
     float cell=abs(sin(14.*local.x+clock*.6)+cos(21.*local.y-clock*.4)+sin(18.*local.z));
     float frost=(1.-smoothstep(.015,.082,cell))*sweep;
     gl_FragColor=vec4(vec3(.16,.72,1.)+vec3(.54*rim+.26*frost),
       strength*(.028+rim*.93+.19*sweep+.39*frost));
   }`});
 const dome=new T.Mesh(geo,mat);dome.renderOrder=26;
 parent.add(dome);
 function draw(g,p){
   const active=g.shield>0?g.shield:g.safe;
   dome.visible=active>0;
   if(!dome.visible)return;
   const r=max(p.size*.45,1.34)*(g.shield?1.16:1);
   dome.position.set(p.x,p.y+p.head*.48,p.z);
   dome.scale.set(r,max(p.head*.67,r),r);
   mat.uniforms.clock.value=g.t;
   mat.uniforms.strength.value=clip(active*5);
 }
 return {draw,dispose(){geo.dispose();mat.dispose()}};
}

export function buildFx(T,scene,week){
 const parent=new T.Group();parent.name='Combat VFX';scene.add(parent);
 const ground=batch(T,parent,52,paint,false,16);
 const decals=batch(T,parent,64,magic,true,18);
 const lights=batch(T,parent,800,particle,true,32);
 const labels=callouts(T,parent),shield=barrier(T,parent);
 let axes,dead=false;
 function glow(x,y,z,r,c,a=1,core=.15){
   lights.quad(x,y,z,axes[0]*r,axes[1]*r,axes[2]*r,axes[4]*r,axes[5]*r,axes[6]*r,c,a,0,core);
 }
 // Camera-facing beam whose endpoints are both in world space.
 function ray(x,y,z,x1,y1,z1,width,c,a=1,mode=1){
   const dx=(x1-x)*.5,dy=(y1-y)*.5,dz=(z1-z)*.5;
   const hx=dy*axes[10]-dz*axes[9],hy=dz*axes[8]-dx*axes[10],hz=dx*axes[9]-dy*axes[8];
   const s=width/max(.0001,sqrt(hx*hx+hy*hy+hz*hz));
   lights.quad(x+dx,y+dy,z+dz,dx,dy,dz,hx*s,hy*s,hz*s,c,a,mode);
 }
 function ripple(x,z,r,c,k,a=1){
   decals.floor(x,z,r*1.13,c,a,1,.88*sqrt(k),.017+.035*(1-k),.064);
 }
 function warn(g){
   if(!g.warn)return;
   const k=clip(1-g.warn.left/g.warn.length);
   for(const r of g.warn.zones){
     if(r.line){
       // Match the small end-cap tolerances used by the collision rule.
       const span=r.length+.64,dx=span*.5*r.dx,dz=span*.5*r.dz;
       const x=r.x-.34*r.dx,z=r.z-.34*r.dz;
       ground.quad(x+dx,.045,z+dz,dx,0,dz,-r.r*r.dz,0,r.r*r.dx,0xff0000,1,3,k,span*.5/r.r);
       for(const side of [-1,1]){
         const edge=x+side*r.r*r.dz,far=z-side*r.r*r.dx;
         ray(edge,.081,far,edge+2*dx,.081,far+2*dz,.053,0xff4a31,.8);
       }
     }else{
       ground.floor(r.x,r.z,r.r,0xff0000,1,2,k,1,.042);
       decals.floor(r.x,r.z,r.r*1.14,0xff1304,.55,1,1/1.14,.046,.06);
     }
   }
 }
 function shadow(p,i){
   const a=1-p.pose.fade,r=p.size*.44;
   const s=1+p.y*.27;
   const dx=cos(p.angle),dz=sin(p.angle);
   ground.quad(p.x+.1,.024,p.z+.09,dx*r*.86*s,0,-dz*r*.86*s,dz*r*1.23*s,0,dx*r*1.23*s,0x071424,a*.93/s,0);
   ground.floor(p.x,p.z,r*.71,0x030723,a*.57,0);
   ground.floor(p.x,p.z,r,i?0xff3e87:0x22fcef,a,1,i?.6:-.55,0,.058);
   decals.floor(p.x,p.z,r,i?0xff136e:0x26f6ff,a*.46,1,.677,.019,.061);
 }
 function charge(g,e){
   if(g.over)return;
   const t=g.t,amount=g.warn?1-g.warn.left/g.warn.length:0;
   for(let i=0;i<17;i++){
     const u=(i*.173+t*.34)%1,angle=i*2.4+t*.66+u*1.74;
     const d=e.size*(.31-.126*u);
     const x=e.x+sin(angle)*d,z=e.z+cos(angle)*d,y=e.head*u*1.14+.13;
     const sz=(.52+.17*sin(i*3.47))*(1+u*.6),a=sin(u*Math.PI);
     ground.quad(x,y,z,axes[0]*sz,axes[1]*sz,axes[2]*sz,axes[4]*sz,axes[5]*sz,axes[6]*sz,0x2f093c,.47*a,4,angle);
     if(i%2)glow(x,y,z,.076,0xe934fd,a);
   }
   if(g.warn){
     const radius=1.76-amount*.94;
     for(let i=0;i<10;i++){
       const angle=i*tau*.1+t*4;
       const x=e.x+cos(angle)*radius,z=e.z+sin(angle)*radius;
       const y=e.head*.58+sin(i*2.4+t*3)*.39;
       glow(x,y,z,.22+amount*.13,0xff0846,1,.28);
       ray(x,y,z,x+sin(angle)*.39,y+.19,z-cos(angle)*.39,.041,0xfe2027,.74,2);
     }
     glow(e.x,e.head*.54,e.z,1.52,0xef0b57,amount*.61);
   }
   if(g.freeze>0){
     const a=clip(g.freeze*3);
     for(let i=0;i<4;i++){
       const q=t*4+i*tau*.25;
       const x=e.x+.81*cos(q),y=e.head+.16+.17*sin(q*2),z=e.z+.81*sin(q);
       glow(x,y,z,.33,0x57fff0,a,.33);
       ray(x,y-.19,z,x,y+.19,z,.063,0x52faff,a,2);
     }
   }
 }
 function burst(x,y,z,c,n,k,spread=1){
   for(let i=0;i<n;i++){
     const angle=i*2.39996+z*.47,drop=.91*spread*k*k;
     const dx=cos(angle),dz=sin(angle),dy=.21+.94*sin(7.44*i+3.1);
     const r=spread*(.91+(i*17%31)*.051)*(.15+.85*sqrt(k));
     const h=max(.08,y+dy*r-drop),px=x+r*dx,pz=z+r*dz;
     const len=r*.32*(1-k*.58);
     ray(px-dx*len,h-dy*len+drop*.18,pz-dz*len,px,h,pz,.021+(1-k)*.06,c,1-k*k,2);
     if(i%4===0)glow(px,h,pz,.14,c,1-k);
   }
 }


 function bolt(x,z,c,k,seed,side){
   const a=pow(1-k,1.8);
   const jitter=seed*4.13+Math.floor(k*9)*.937;
   let lastX=x,lastY=.05,lastZ=z;
   for(let j=1;j<=15;j++){
     const y=j*.44,amp=j<3?.12:.33;
     const bx=x+side*j*.08+amp*sin(j*3.57+jitter),bz=z+.24*cos(j*5.1+jitter);
     ray(lastX,lastY,lastZ,bx,y,bz,.135,c,a);
     ray(lastX,lastY,lastZ,bx,y,bz,.052,0xeaffff,a);
     if(j%4===1){
       const v=bx+cos(j+jitter)*.66;
       ray(bx,y,bz,v,y-.53,bz+.32,.058,c,a);
       ray(v,y-.53,bz+.32,v+.2,y-.89,bz+.48,.029,c,a);
     }
     lastX=bx;lastY=y;lastZ=bz;
   }
   ray(x,.05,z,x+side*1.1,7,z,.45,c,.36*a);
 }
 function gust(x,z,r,c,k,side,offset=0){
   let lx,ly,lz;
   for(let j=0;j<=26;j++){
     const p=j/26,q=side*(k*tau*1.31+offset+p*4.35);
     const px=x+cos(q)*r,pz=z+sin(q)*r;
     const y=1.01+.57*side*cos(q+.4)+.51*sin(q)+.23*offset;
     if(j){
       const w=sin((j-.5)/26*Math.PI);
       ray(lx,ly,lz,px,y,pz,.198*w,c,(1-k)*1.1,5);
       ray(lx,ly+.136*w,lz,px,y+.136*w,pz,.041*w,0xfff6c8,1-k);
     }
     lx=px;ly=y;lz=pz;
   }
 }
 function spell(f,k,hostile){
   const {x,z}=f,w=f.w??week,seed=f.i||0;
   const c=hostile?enemyColor[w]:palette[w];
   const r=hostile?f.radius:1.9;
   const a=clip(1-k*k),wave=1-pow(1-k,3);
   glow(x,.68,z,1.44,c,.76*(1-k));
   decals.floor(x,z,r*1.32,c,.94*a,2,wave,0,.055);
   ripple(x,z,r,hostile?0xff4425:c,wave,.88*a);
   if(w===0){
     bolt(x,z,c,k,seed,seed-1);
     if(hostile)bolt(x,z,c,k,4,1);
     glow(x,.34,z,.97,c,a,.53);
   }else if(w===1){
     for(let j=0;j<13;j++){
       const q=j*2.4,r0=r*.69*(.75+j%3*.117);
       const dx=cos(q)*r0,dz=sin(q)*r0;
       const h=(1.28+.63*sin(j*5.79))*(.56+sin(k*2.6));
       const px=x+dx,pz=z+dz,bx=px+dx*.32,bz=pz+dz*.32;
       ray(bx,h,bz,px,.04,pz,.31,c,a,3);
       ray(bx,h,bz,px,.04,pz,.068,0xa2ffff,a);
       glow(bx,h,bz,.2,c,a);
     }
   }else if(w===2){
     gust(x,z,r*(.4+.57*wave),c,k,seed%2?1:-1);
     if(hostile)gust(x,z,r*.83,c,k,-1,1.84);
   }else{
     for(let j=0;j<9;j++){
       const angle=2.4*j+seed,d=r*(.35+.115*(j%5));
       const px=x+cos(angle)*d,pz=z+sin(angle)*d;
       const down=clip(3.15*k-j*.085);
       const h=(1-down)*(3.1+.46*(j%3))+.16;
       const bx=px+h*.38,bz=pz+h*.24;
       const span=1.65+.45*sin(j);
       ray(bx,h,bz,bx+.51*span,h+span,bz+.37*span,.23,c,a,4);
       glow(bx,h,bz,.57,0xff8120,a,.32);
       if(down===1)ray(px+.22,h+1.47,pz,px,.08,pz,.42,c,.67*a,3);
     }
   }
   if(hostile)burst(x,.23,z,c,14,k,.79);
 }
 function projectile(q,e,w){
   const c=q.power?0xffbd38:beamColor[w];
   const dx=e.x-q.x,dz=e.z-q.z,d=max(.01,sqrt(dx*dx+dz*dz));
   const length=min(q.power?1.87:1.31,(1.64-q.life)*17);
   const x=q.x-length*dx/d,z=q.z-length*dz/d;
   const y=q.y-(e.head*.56-q.y)*length/d;
   const size=q.power?.21:.154;
   ray(x,y,z,q.x,q.y,q.z,size*1.34,c,.95,3);
   glow(q.x,q.y,q.z,size*3.45,c,1,.66);
   glow(q.x,q.y,q.z,size*1.21,0xffffff,1,.91);
   decals.floor(q.x,q.z,.61,c,.27);
   for(let i=0;i<5;i++){
     const a=i*2.4+q.life*22,offset=.165*sin(a);
     const k=i*.18;
     glow(q.x+(x-q.x)*k+offset*dz/d,q.y+(y-q.y)*k+.14*cos(a),q.z+(z-q.z)*k-offset*dx/d,.091,c,1-k);
   }
 }
 function effect(f,camera,view){
   if(f.age<0)return;
   const k=clip(f.age/f.life),{x,y,z}=f;
   const c=f.color?parseInt(f.color.slice(1),16):0xffffff;
   switch(f.type){
     case 'text':labels.draw(f,k,camera,view);break;
     case 'burst':
       // Start sparks at the near side of the spirit, not inside its thick torso.
       burst(x+axes[8]*.63,y+axes[9]*.63,z+axes[10]*.63,c,f.n,k,1.24);
       glow(x+axes[8]*.86,y+axes[9]*.86,z+axes[10]*.86,.92,c,(1-k)*(1-k));
       break;
     case 'spell':spell(f,k,false);break;
     case 'smash':spell(f,k,true);break;
     case 'ring':ripple(x,z,f.radius,c,k,1-k);break;
     case 'trail':
       glow(x,y+.54,z,.86,c,.29*(1-k));
       ray(x-.14,.15,z,x+.14,y+.83,z,.057,c,.47*(1-k),2);
       break;
     case 'slash':{
       const r=f.r,bx=x+r.length*r.dx,bz=z+r.length*r.dz;
       const a=1-k;
       ground.quad((x+bx)*.5,.055,(z+bz)*.5,(bx-x)*.5,0,(bz-z)*.5,
         r.dz*r.r,0,-r.dx*r.r,0xff0928,.63*a,3,1,.5*r.length/r.r);
       ray(x,.39,z,bx,.17,bz,.47,0xff2855,a,2);
       for(const side of [-1,1]){
         const dx=side*r.dz*r.r,dz=-side*r.dx*r.r;
         ray(x+dx,.079,z+dz,bx+dx,.079,bz+dz,.084,0xff5e3a,a);
         const px=x+(bx-x)*k,pz=z+(bz-z)*k;
         ray(px,.8,pz,px+dx,.06,pz+dz,.23,0xff1456,a,2);
       }
       break;
     }
   }
 }
 function draw(g,camera,view){
   if(dead)return;
   camera.updateMatrixWorld();
   axes=camera.matrixWorld.elements;
   const [a,e]=g.actors;
   shadow(a,0);shadow(e,1);warn(g);charge(g,e);
   shield.draw(g,a);
   for(const q of g.shots)projectile(q,e,a.info.w);
   for(const f of g.fx)effect(f,camera,view);
   if(g.over){
     const p=g.over==='win'?e:a;
     const alpha=sin(clip(g.outro/1.64)*Math.PI);
     for(let i=0;i<58;i++){
       const q=(g.outro*.62+i*.176)%1,u=i*2.4+q*2.9;
       const x=p.x+cos(u)*(1.52-q),y=q*4.7,z=p.z+sin(u)*(1.35-q);
       const c=i%2?0xffb134:0x51ffea;
       glow(x,y,z,.158,c,alpha,.51);
       ray(x,y-.23,z,x,y+.12,z,.041,c,alpha,2);
     }
     ray(p.x,0,p.z,p.x,5,p.z,.91,0x7bfff9,alpha*.33);
     glow(p.x,1,p.z,1.93,0xffda87,alpha);
   }
   ground.flush(g.t);decals.flush(g.t);lights.flush(g.t);labels.flush();
 }
 function dispose(){
   if(dead)return;
   dead=true;parent.removeFromParent();
   for(const resource of [ground,decals,lights,shield,labels])resource.dispose();
 }
 return {draw,dispose};
}

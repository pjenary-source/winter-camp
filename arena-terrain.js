// The mountain court is built once per aspect ratio. Static masonry, woodwork,
// vegetation and distant rocks share a single batched mesh, with a separate
// world-mapped paving pass so adjacent slabs share inlaid lines and weathering.
const PI=Math.PI,TAU=PI*2,{cos,sin}=Math;
const sat=n=>Math.max(0,Math.min(1,n));
function seeded(n){return ()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)}
function tileNoise(c,rand){
 // Multi-scale mineral mottling. Reuse a tiny shaded noise patch for the mip chain.
 const stamp=document.createElement('canvas');
 stamp.width=stamp.height=192;
 const ctx=stamp.getContext('2d'),bits=ctx.createImageData(192,192);
 for(let i=0;i<bits.data.length;i+=4){
   const v=rand()*255;
   bits.data[i]=v;bits.data[i+1]=v;bits.data[i+2]=v;bits.data[i+3]=255;
 }
 ctx.putImageData(bits,0,0);
 const n=c.canvas.width;
 c.save();c.resetTransform();c.globalCompositeOperation='overlay';
 for(const [size,k] of [[n*5,.21],[n,.17],[n/3,.16],[192,.15]]){
   c.globalAlpha=k;
   for(let j=0;j<n;j+=size)for(let i=0;i<n;i+=size)c.drawImage(stamp,i,j,size,size);
 }
 c.restore();
}
const styles=[
 ['#71999e','#88cddd','#395766','#b13424','#53dfce','#ffae57','#ffede3'],
 ['#607c9f','#70b6de','#30496f','#21609b','#5af2fe','#e9bb7a','#dce9ff'],
 ['#7c888d','#acd1de','#514c6a','#8c4631','#ffc25b','#f98f4d','#ffdfb2'],
 ['#8c8290','#ffacca','#554471','#961830','#ff6b32','#ff9632','#ffd7c7']
];
export function buildTerrain(T,scene,week=0,view={rx:8.35,rz:5.35}){
 const {rx,rz}=view;
 const [rock,sky,haze,cloth,glyph,fire,sun]=styles[week]||styles[0];
 const rand=seeded(7612+week*107),rnd=(a,b)=>a+(b-a)*rand();
 const group=new T.Group(),saved={fog:scene.fog,background:scene.background};
 scene.add(group);
 scene.fog=new T.FogExp2(new T.Color(haze).lerp(new T.Color(sky),.53),.025);
 scene.background=new T.Color(sky);
 const sunLight=new T.DirectionalLight(sun,1.85);
 sunLight.position.set(-6,9,4);
 const fill=new T.DirectionalLight(0x95caff,1.05);
 fill.position.set(3,5,-8);
 group.add(sunLight,fill,new T.HemisphereLight(0xd1e7ff,0x697690,1.41));
 const textures=[];
 function surface(n,h=n){
   const cv=document.createElement('canvas');cv.width=n;cv.height=h;
   return cv.getContext('2d');
 }
 function texture(c){
   const map=new T.CanvasTexture(c.canvas);map.colorSpace=T.SRGBColorSpace;
   map.anisotropy=4;textures.push(map);return map;
 }
 const colors=new Map();
 function col(hex,shade=1){
   if(!colors.has(hex))colors.set(hex,new T.Color(hex));
   return colors.get(hex).clone().multiplyScalar(shade);
 }
 const paving={p:[],c:[],uv:[]},solid={p:[],c:[],uv:[]},lights={p:[],c:[]};
 const span=Math.max(2*rx+6,2*rz+6);
 function tri(data,a,b,d,color){
   data.p.push(...a,...b,...d);
   for(const v of [a,b,d]){
     if(data===solid){
       const ao=.55+.45*sat(.22+v[1]*.76);
       data.c.push(color.r*ao,color.g*ao,color.b*ao);
       data.uv.push((v[0]+.57*v[2])*.22,(v[1]+.48*v[2])*.22);
     }else{
       data.c.push(color.r,color.g,color.b);
       if(data.uv)data.uv.push(.5+v[0]/span,.5-v[2]/span);
     }
   }
 }
 function quad(data,a,b,d,e,color){
   tri(data,a,b,d,color);tri(data,a,d,e,color);
 }
 function mesh(data,material){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(data.p,3));
   g.setAttribute('color',new T.Float32BufferAttribute(data.c,3));
   if(data.uv)g.setAttribute('uv',new T.Float32BufferAttribute(data.uv,2));
   g.computeVertexNormals();
   const obj=new T.Mesh(g,material);group.add(obj);return obj;
 }
 function box(x,y,z,w,h,d,hex,angle=0){
   const color=col(hex,rnd(.85,1.07)),a=cos(angle)*w*.5,b=sin(angle)*w*.5,s=sin(angle)*d*.5,u=cos(angle)*d*.5;
   const top=[[x-a-s,y+h,z+b-u],[x-a+s,y+h,z+b+u],[x+a+s,y+h,z-b+u],[x+a-s,y+h,z-b-u]];
   const foot=top.map(([px,,pz])=>[px,y,pz]);
   quad(solid,...top,color);
   for(let k=0;k<4;k++){
     const j=(k+1)%4;quad(solid,top[k],foot[k],foot[j],top[j],color);
   }
 }
 function taper(x,y,z,r,h,r2,hex,n=8,data=solid){
   const color=col(hex,rnd(.84,1.09));
   for(let j=0;j<n;j++){
     const a=TAU*j/n,b=TAU*(j+1)/n;
     const p=[x+r*cos(a),y,z+r*sin(a)],q=[x+r*cos(b),y,z+r*sin(b)];
     const m=[x+r2*cos(a),y+h,z+r2*sin(a)],l=[x+r2*cos(b),y+h,z+r2*sin(b)];
     quad(data,p,m,l,q,color);
     if(r2>0)tri(data,m,[x,y+h,z],l,color);
   }
 }
 const stone=surface(view.w&&view.w<540?1280:1792);
 stone.translate(stone.canvas.width*.5,stone.canvas.height*.5);
 stone.scale(stone.canvas.width/span,stone.canvas.width/span);
 stone.fillStyle=rock;stone.fillRect(-span/2,-span/2,span,span);
 function stain(x,z,a,b,c,tilt=0){
   stone.save();stone.translate(x,z);stone.rotate(tilt);stone.scale(a,b);
   const g=stone.createRadialGradient(0,0,0,.04,.015,1.01);
   g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');
   stone.fillStyle=g;stone.fillRect(-1,-1,2,2);stone.restore();
 }
 for(let j=0;j<620;j++){
   const x=rnd(-rx-1,rx+1),z=rnd(-rz-2,rz+2);
   stain(x,z,rnd(.08,2.2),rnd(.05,.55),j%4?'#0a1d363b':'#a1efe94b',-.68);
 }
 function path(points,color,width=.016,close=false){
   stone.beginPath();for(const [x,z] of points)stone.lineTo(x,z);
   if(close)stone.closePath();
   stone.strokeStyle=color;stone.lineWidth=width;stone.stroke();
 }
 const xy=(x,z,r,a)=>[x+cos(a)*r,z+sin(a)*r];
 // A partly eroded celestial chart crosses the paving joints. Only the edge of the
 // playable region uses an ellipse; the celestial motifs have real world proportions.
 function orbit(x,z,r,hex,width,from=0,to=TAU){
   stone.beginPath();stone.arc(x,z,r,from,to);
   stone.strokeStyle=hex;stone.lineWidth=width;stone.stroke();
 }
 function star(x,z,r,hex){
   const pts=Array.from({length:8},(_,j)=>xy(x,z,j%2?r*.3:r,j*PI/4));
   path(pts,hex,.019,true);stone.fillStyle=hex;stone.fill();
 }
 function seal(x,z,r){
   for(const d of [.71,.78,.99]){
     orbit(x,z,r*d,'#243842aa',.081);
     orbit(x,z,r*d,'#d6ab67bc',.029);
   }
   for(let k=0;k<12;k++){
     const a=k*PI/6;
     const point=(d,t)=>xy(x,z,d*r,a+t);
     const petal=[point(.25,0),point(.49,-.12),point(.69,0),point(.49,.12)];
     path(petal,'#394846b0',.048,true);path(petal,'#f4c97ba8',.015,true);
     const middle=point(.885,0);
     star(...middle,.093,'#f4d69aaf');
     for(const side of [-1,1]){
       const line=[point(.85,side*.046),point(.85,side*.22),point(.926,side*.22),
         point(.926,side*.123),point(.88,side*.123),point(.88,side*.18)];
       path(line,'#f6d47da9',.024);
     }
   }
   orbit(x,z,r*.215,'#daa55d9f',.028);star(x,z,r*.17,'#f6c379ac');
 }
 seal(-.41,.1,2.27);
 const stars=[];
 for(let k=0;k<28;k++){
   const a=k*TAU/28+.087;
   const x=(rx-.86+rand()*.42)*cos(a),z=(rz-.98+rand()*.43)*sin(a);
   stars.push([x,z]);star(x,z,k%7===0?.21:.074,'#eccb81d4');
   if(k%7===6)path(stars.splice(0),'#f3cd7fa3',.021);
 }
 for(let k=0;k<80;k++){
   const a=k*TAU/80;
   const pt=(d,t)=>[(rx-d)*cos(a+t),(rz-d)*sin(a+t)];
   path([pt(.16,0),pt(.16,.076)],'#1b3244a6',.12);
   path([pt(.16,0),pt(.16,.076)],'#fff0b8cc',.042);
   path([pt(.36,0),pt(.36,.077)],'#d4bc7eba',.019);
   if(k%2===0)path([pt(.31,0),pt(.21,0)],'#f3ce7dc7',.022);
 }
 // Every slab is independently chipped. The shallow lip is actual vertical geometry.
 const slabW=1.52,slabD=1.13;
 for(let row=-Math.ceil((rz+1.2)/slabD);row<=Math.ceil((rz+1.2)/slabD);row++){
   const z=row*slabD;
   for(let i=-Math.ceil((rx+1.55)/slabW);i<=Math.ceil((rx+1.55)/slabW);i++){
     const x=(i+(row%2)*.5)*slabW;
     const edge=Math.hypot(x/(rx+1),z/(rz+1));
     if(edge>1.19&&!(Math.abs(x)<3.8&&z<-1))continue;
     const top=-rnd(.002,.013),tone=col('#ffffff',rnd(.72,1.12));
     const corners=[];
     for(const [sx,sz] of [[-1,-1],[-1,1],[1,1],[1,-1]]){
       const x1=sx*(slabW*.5-rnd(.017,.038)),z1=sz*(slabD*.5-rnd(.019,.034));
       const cut=rnd(.013,.074)*(rand()<.1?2.23:1);
       const a=[x1-sx*cut,z1],b=[x1,z1-sz*cut];
       corners.push(...(sx*sz>0?[a,b]:[b,a]));
     }
     const rim=corners.map(([dx,dz])=>[x+dx,top,z+dz]),base=corners.map(([dx,dz])=>[x+dx*1.024,-.053,z+dz*1.033]);
     for(let k=0;k<8;k++){
       const j=(k+1)%8;
       tri(paving,rim[k],rim[j],[x,top,z],tone);
       quad(paving,rim[k],base[k],base[j],rim[j],col('#ecfbff',rnd(.66,1.04)));
       quad(paving,base[k],[base[k][0],-.2,base[k][2]],[base[j][0],-.2,base[j][2]],base[j],col('#35465b'));
     }
     if(rand()<.46){
       const line=[[x-slabW*.5,z+rnd(-.44,.44)]];
       for(let j=0;j<rnd(6,14);j++)line.push([line.at(-1)[0]+rnd(.02,.115),line.at(-1)[1]+rnd(-.09,.084)]);
       path(line,'#233b4ba0',rnd(.009,.031));
       path(line.map(([x,z])=>[x,z+.015]),'#bbe0db89',.009);
     }
     if(edge>.52&&rand()<.61)stain(x,z,.83,.48,'#455d2082',-.3);
     if(edge>.86&&rand()<.8)stain(x,z,1.22,.93,'#d7f4ffac');
   }
 }
 // Recessed elliptical footing fills the paving joints and hides beneath the rim.
 for(let i=0;i<48;i++){
   const a=i*TAU/48,b=(i+1)*TAU/48;
   tri(solid,[0,-.123,0],[(rx+1.21)*cos(b),-.123,(rz+1.21)*sin(b)],[(rx+1.21)*cos(a),-.123,(rz+1.21)*sin(a)],col('#172934'));
 }
 const bulbs=[];
 function lamp(x,y,z,r){
   taper(x,y-r*.64,z,r*.61,r*.38,r,'#d54a12',9,lights);
   taper(x,y-r*.26,z,r,r*.67,r*.94,'#ffbc49',9,lights);
   taper(x,y+r*.41,z,r*.94,r*.32,r*.61,'#f75412',9,lights);
   for(const sign of [-1,1])taper(x,y+sign*.7*r,z,.69*r,.12*r,.69*r,'#725134');
   taper(x,y-r*1.66,z,.15*r,r,.08*r,'#c4311d',6);
   bulbs.push([x,y,z,r]);
   stain(x+.47,z-.21,1.53,1.53,'#041428bd');
   stain(x,z+.61,1.27,1.33,'#ff9e3b92');
 }
 const basalt='#394b61',trim='#bb823d',wood='#a53224',snow='#c4dbe8',teal='#26566a';
 function pillar(x,y,z,r,h){
   taper(x,y,z,r*1.67,h*.09,r*1.45,basalt);
   taper(x,y+h*.075,z,r*1.1,h*.9,r,wood,12);
   for(const k of [.09,.13,.81,.858,.939])taper(x,y+k*h,z,r*1.2,.04,r*1.2,trim,12);
   for(let j=0;j<3;j++)box(x,y+h*.873+.113*j,z,r*(2.8+j),.13,r*(2.8+j),j===1?trim:wood);
   stain(x,z,1.22,1.12,'#0b1925ba');
 }
 // Tiled swept eaves. Each roof is a true quadrilateral shell with corner ridges.
 function roof(x,y,z,w,d,h){
   for(let s=0;s<4;s++){
     const point=(t,f)=>{
       const a=w*.5*(1-f*.39),b=d*.5*(1-f);
       const q=(s%2?b:a)*t;
       const xx=[q,a,-q,-a][s],zz=[b,-q,-b,q][s];
       return [x+xx,y+h*(f*(.35+f*.65)+.3*t**6*(1-f)),z+zz];
     };
     const n=s%2?10:22;
     for(let i=0;i<n;i++){
       const l=i*2/n-1,r=(i+1)*2/n-1;
       const colr=col(i%2===0?'#38586f':'#223952',rnd(.81,1.16));
       for(let j=0;j<3;j++){
         const lo=j/3,hi=(j+1)/3;
         quad(solid,point(l,lo),point(r,lo),point(r,hi),point(l,hi),colr);
       }
       const p=point(l,0),q=point(r,0);
       for(const [offset,hex] of [[-.19,wood],[-.087,trim]]){
         const m=(p,i)=>[p[0],p[1]+i,p[2]];
         quad(solid,m(p,offset),m(q,offset),m(q,offset+.102),m(p,offset+.102),col(hex));
       }
       const upper=rnd(.11,.22),cap=(t,k)=>{const p=point(t,k);p[1]+=.036;return p};
       quad(solid,cap(l,0),cap(r,0),cap(r,upper),cap(l,upper),col(snow,rnd(.88,1.13)));
     }
     const [px,py,pz]=point(1,0);
     taper(px,py,pz,.097,h*.36,.012,trim);
   }
   box(x,y+h,z,w*.68,.115,.15,trim);
   box(x,y+h+.11,z,w*.67,.067,.18,snow);
 }
 const gateX=-rx*.24,gateZ=-rz-4.95;
 for(let j=0;j<10;j++){
   const z=-rz-1.47-j*.34;
   box(gateX,-.3,z,5.46,.37+j*.148,.35,'#6d8394');
   box(gateX,.08+j*.148,z+.158,5.5,.03,.065,'#9eafb9');
   for(const side of [-1,1])box(gateX+side*2.68,-.1,z,.34,.39+.148*j,.36,basalt);
 }
 for(const s of [-1,1]){
   for(const x of [1.86,3.57])pillar(gateX+s*x,1.25,gateZ,.24,3.54);
   lamp(gateX+s*2.74,3.77,gateZ+.67,.327);
   lamp(gateX+s*1.18,3.62,gateZ+.71,.201);
   box(gateX+s*2.74,1.39,gateZ,.96,2.85,.22,'#363443');
   for(let j=-4;j<=4;j++)box(gateX+s*2.74+j*.125,1.69,gateZ+.18,.052,2.4,.06,'#c36d32');
 }
 // Bronze studded doors framed by red lacquer, visible past the stairs.
 box(gateX,1.17,gateZ-.19,3.35,3.12,.22,'#211d36');
 for(const s of [-1,1]){
   const mid=gateX+s*.806;
   box(mid,1.23,gateZ+.01,1.56,2.92,.17,'#671e21');
   for(let j=0;j<6;j++)box(mid-.64+j*.25,1.29,gateZ+.118,.016,2.81,.022,'#38181b');
   for(let j=0;j<5;j++){
     const y=1.54+j*.542;
     box(mid,y-.016,gateZ+.1,1.47,.056,.045,'#632730');
     for(let k=0;k<5;k++)box(mid-.58+k*.29,y,gateZ+.169,.053,.063,.06,trim);
   }
   box(gateX+s*.082,1.23,gateZ+.159,.079,2.86,.06,trim);
   const sealX=gateX+s*.347;
   for(let i=0;i<12;i++){
     const a=i*PI/6;
     box(sealX+.179*cos(a),2.48+.19*sin(a),gateZ+.194,.08,.079,.069,trim);
   }
 }
 for(const dy of [3.96,4.27,4.61])box(gateX,dy,gateZ,8.63,.19,.47,dy===4.27?trim:wood);
 roof(gateX,4.86,gateZ,9.93,4.1,1.39);
 roof(gateX,5.65,gateZ,6.16,3.2,1.19);
 function tower(x,y,z,scale,levels){
   taper(x,-3,z,scale*3.17,y+3,scale*1.85,basalt,7);
   box(x,y-.45,z,scale*3.15,.5,scale*3.12,basalt);
   for(let j=0;j<levels;j++){
     const s=scale*(1-j*.124);
     box(x,y,z,s*2.3,2.1*s,2.15*s,'#43292f');
     for(let i=-2;i<=2;i++){
       box(x+i*s*.47,y+.73*s,z+s*1.1,s*.18,s*.81,s*.08,trim);
       if(i%2)lamp(x+i*s*.69,y+s*1.4,z+s*1.39,s*.23);
     }
     roof(x,y+s*2,z,s*4.4,s*4.05,1.2*s);
     y+=2.75*s;
   }
   taper(x,y,z,.195*scale,1.68*scale,.012,trim,8);
 }
 tower(rx*.83,1,-rz-8.8,1.26,4);
 tower(-rx-6,1.1,-rz-11.5,1.79,3);
 tower(-rx*.41,4.5,-rz-21,1.38,4);

 // The moving camera can see over the rim when both spirits rush the same edge.
 // A continuous sloping apron keeps the foreground grounded outside the court.
 const underlay=new T.PlaneGeometry(60,64,58,57);
 underlay.rotateX(-PI/2);
 const pos=underlay.attributes.position,apronColors=[];
 const ice=seeded(728);
 for(let j=0;j<pos.count;j++){
   const x=pos.getX(j),z=pos.getZ(j);
   const d=Math.hypot(x/(rx+1.5),z/(rz+1.5)),edge=sat((d-1)*3.3);
   const drift=.32*cos(x*.68+z*.48)+.22*sin(z*1.1-x*.9)+ice()*.27;
   pos.setY(j,-.44+edge*(drift+.03)-.19*Math.max(0,d-1.2));
   const color=col(snow,.33+edge*(.35+.31*ice()));
   apronColors.push(color.r,color.g,color.b);
 }
 underlay.setAttribute('color',new T.Float32BufferAttribute(apronColors,3));underlay.computeVertexNormals();
 group.add(new T.Mesh(underlay,new T.MeshLambertMaterial({vertexColors:true})));
 // Broken granite ridges, directional strata and snow drifts.
 function cliff(x,y,z,r,h,far=false){
   const n=far?12:7,vertices=Array.from({length:n},(_,j)=>[j*TAU/n,rnd(.78,1.12)]);
   let ring=[];
   const rockAngle=rnd(-.42,.42),snowline=rnd(.62,.84);
   for(let k=0;k<5;k++){
     const taper=far?[1,.92,.62,.4,.029][k]:[.85,1,.89,.55,.16][k];
     const next=vertices.map(([a,m])=>{
       const f=[0,.3,.58,.89,1][k]+rnd(-.105,.09);
       return [x+r*(m*cos(a)*taper+rockAngle*f),y+h*f,z+r*(m*sin(a)*taper*.84+.21*f)];
     });
     if(k)for(let j=0;j<n;j++){
       const l=(j+1)%n,up=next[j][1]>y+h*snowline;
       const tone=far?'#465d7b':j%2?'#354d5c':'#4f6171';
       tri(solid,ring[j],next[j],next[l],col(up?snow:tone,rnd(.77,1.08)));
       tri(solid,next[l],ring[l],ring[j],col(k>3||k===3&&rand()>.62?snow:tone,rnd(.62,1.18)));
     }
     ring=next;
   }
   for(let i=1;i<n-1;i++)tri(solid,ring[0],ring[i+1],ring[i],col(snow));
   if(!far&&y<1)stain(x,z,r*1.42,r*1.38,'#06172b9c');
 }
 function pine(x,y,z,h){
   taper(x,y,z,h*.047,h*.84,h*.014,'#3c2d28',6);
   for(let j=0;j<6;j++){
     const r=h*(.22-.023*j),ty=y+h*(.21+j*.106),a0=rnd(0,TAU);
     for(let k=0;k<8;k++){
       const a=a0+k*PI/4,b=a+PI*.276,d=r*rnd(.9,1.23);
       const p=[x+d*cos(a),ty-r*rnd(.09,.48),z+d*sin(a)],q=[x+r*cos(b),ty-r*rnd(.02,.29),z+r*sin(b)];
       const center=[x,ty+h*.28,z];
       tri(solid,p,center,q,col(k%3?'#1b4348':'#1b3544',rnd(.69,1.19)));
       const cap=(v,f)=>v.map((n,i)=>n+(center[i]-n)*f+(i===1?.03:0));
       tri(solid,cap(p,rnd(.09,.38)),[x,center[1]+.035,z],cap(q,rnd(.09,.31)),col(snow,rnd(.62,1.05)));
     }
   }
 }
 for(let j=0;j<23;j++){
   const a=-PI-.4+(PI+.8)*j/22,d=rnd(33,57);
   cliff(d*cos(a),-7,d*sin(a),rnd(7,18),rnd(14,38),true);
 }
 for(let i=0;i<18;i++){
   const x=(i-9)*3.18,z=-rz-rnd(13,25),r=rnd(2,6);
   cliff(x,-4,z,r,rnd(6,16),true);
   if(i%2===0)pine(x,-.84,z+3,rnd(6,10));
 }
 for(let i=0;i<48;i++){
   const a=-PI-.57+i*(PI+1.14)/47;
   const x=(rx+rnd(2.5,4.51))*cos(a),z=(rz+rnd(2.35,4.15))*sin(a);
   if(Math.abs(x-gateX)<3.33&&z<0)continue;
   const r=rnd(1.12,2.15);
   cliff(x,-1.14,z,r,1.46+rand()*1.79);
   if(i%2===0)pine(x,-.46,z-1.3,rnd(2.8,7.28));
 }
 for(let j=0;j<80;j++){
   const angle=PI*(j/79),x=(rx+2.1)*cos(angle),z=(rz+2.1)*sin(angle);
   cliff(x,-.52,z,rnd(.6,1.33),rnd(.55,.94));
 }
 for(let i=0;i<82;i++){
   const a=i*TAU/82,x=(rx+1.17)*cos(a),z=(rz+1.11)*sin(a);
   if(Math.abs(x-gateX)<2.42&&z<0)continue;
   cliff(x,-.84,z,rnd(.44,.88),z>0?rnd(.61,.99):rnd(.74,1.57));
   for(let j=0;j<13;j++){
     const px=x+rnd(-.29,.29),pz=z+rnd(-.32,.32);
     const blade=rnd(.16,.52),theta=rnd(0,TAU),dx=cos(theta)*blade,dz=sin(theta)*blade;
     const start=[px,-.038,pz],end=[px+dx,blade,pz+dz];
     const left=[px+dx*.42-.071,blade*.82,pz+dz*.44],right=[px+dx*.42+.071,blade*.72,pz+dz*.49];
     tri(solid,start,left,end,col(j%4?'#34865e':'#d49639',rnd(.65,1.19)));
     tri(solid,start,end,right,col(j%4?'#89bc49':'#ffcb65',rnd(.71,1.32)));
   }
   if(i%4===0&&z<1){
     const h=.48+rand()*.24;
     for(let k=0;k<3;k++){
       const px=x+cos(2*k)*.27,pz=z+sin(2*k)*.22,h1=h*k*.27+.12;
       taper(px,h1,pz,.16,h1*.93,.086,teal,5);
       taper(px,h1*1.93,pz,.084,.19,.003,glyph,5,lights);
     }
   }
   stain(x,z,1.3,1.1,'#0c232ab9');
   stain(x*.927,z*.915,.74,.57,'#3662336d');
 }
 for(const [x,z] of [[gateX-2.83,-rz-1.1],[gateX+2.83,-rz-1.1],[-rx-.62,-1.12],[rx+.37,-.31],[rx-.5,-rz*.63]]){
   for(const [h,r,hex] of [[0,.54,basalt],[.18,.46,'#768398'],[.29,.28,basalt],[.81,.43,'#866537'],[.95,.39,wood],[1.54,.45,basalt]]){
     taper(x,h,z,r,h===.29?.55:.155,r*.89,hex,6);
   }
   lamp(x,1.294,z,.27);
   roof(x,1.697,z,1.34,1.18,.354);
   stain(x+.35,z-.46,1.22,1.45,'#101e30bf');
 }
 // Cloth pennants bend in the wind without CPU vertex updates.
 const banner=surface(128,384);
 banner.fillStyle=cloth;banner.fillRect(0,0,128,384);
 banner.strokeStyle='#dca658';banner.lineWidth=4;banner.strokeRect(9,7,110,362);
 banner.strokeRect(15,13,98,348);
 banner.fillStyle='#fff1c3';banner.textAlign='center';banner.font='bold 74px KaiTi,serif';
 const text=['青龍','玄武','白虎','朱雀'][week]||'星宿';
 for(let j=0;j<2;j++)banner.fillText(text[j],64,148+j*95);
 banner.fillStyle='#eac373';
 for(let j=0;j<2;j++){
   const y=j?308:49;banner.beginPath();
   banner.moveTo(64,y-22);banner.lineTo(69,y-6);banner.lineTo(85,y);banner.lineTo(69,y+6);banner.lineTo(64,y+22);
   banner.lineTo(59,y+6);banner.lineTo(43,y);banner.lineTo(59,y-6);banner.closePath();banner.fill();
 }
 tileNoise(banner,rand);
 const flagMat=new T.MeshLambertMaterial({map:texture(banner),side:T.DoubleSide});
 const clock={value:0};
 flagMat.onBeforeCompile=shader=>{
   shader.uniforms.time=clock;
   shader.vertexShader='uniform float time;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=position;
      float swing=sin(4.0*uv.y+2.3*time+modelMatrix[3].x)+.34*cos(time*4.2+uv.x*7.0-uv.y*5.0);
      transformed.z+=.28*swing*(1.0-uv.y);
      transformed.x+=.19*(1.0-uv.y)*sin(uv.y*5.0+2.0*time);
      transformed.y+=.052*swing*(1.0-uv.y);
   `);
 };
 const bannerGeo=new T.PlaneGeometry(.997,2.77,6,13);
 for(const side of [-1,1]){
   const x=gateX+side*3.19,z=-rz-1.614;
   taper(x,0,z,.069,4.5,.055,trim);
   taper(x,4.48,z,.133,.421,.009,trim);
   box(x+side*.56,4.24,z,1.47,.076,.071,trim);
   const flag=new T.Mesh(bannerGeo,flagMat);
   flag.position.set(x+side*.57,2.85,z);group.add(flag);
 }
 // Baked soft light under static props, broken edges and runnels in the stone.
 for(let i=0;i<212;i++){
   const a=TAU*rand(),x=(rx+.44)*cos(a),z=(rz+.48)*sin(a);
   stain(x,z,rnd(.32,1.11),rnd(.28,.9),i%3?'#e8f5fb65':'#42674398',a);
 }
 for(let j=0;j<88;j++){
   const angle=TAU*j/88;
   const x=(rx+.46)*cos(angle),z=(rz+.53)*sin(angle);
   // Soft foliage shadows, trailing away from the afternoon sun.
   if(z<.1||Math.abs(x)>.5*rx){
     stain(x,z,2.3,1.78,'#0d223467');
     for(let i=0;i<11;i++){
       const xx=x+.7+rand(),zz=z-rand()*.82;
       stain(xx,zz,rnd(.29,.82),rnd(.15,.28),'#071b3031',-.47);
     }
   }
 }
 for(const [x,,z] of bulbs){
   stain(x+.68,z+.29,1.36,1.23,'#ff8e354b');
 }
 tileNoise(stone,rand);
 const ground=mesh(paving,new T.MeshPhongMaterial({
   map:texture(stone),vertexColors:true,side:T.DoubleSide,shininess:24,specular:0x334c52
 }));
 ground.material.onBeforeCompile=shader=>{
   shader.uniforms.time=clock;
   shader.fragmentShader='uniform float time;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec2 coord=vMapUv*20.;
     float glint=.5+.5*cos(1.33*coord.x+.63*coord.y+time*.83);
     float gold=smoothstep(.035,.16,diffuseColor.r-diffuseColor.b);
     diffuseColor.rgb+=gold*vec3(.25,.15,.04)*glint;
   `);
 };
 const grain=surface(384);
 grain.fillStyle='#bec6d1';grain.fillRect(0,0,384,384);tileNoise(grain,rand);
 const patina=texture(grain);patina.wrapS=patina.wrapT=T.MirroredRepeatWrapping;
 const masonry=new T.MeshLambertMaterial({map:patina,vertexColors:true,side:T.DoubleSide});
 masonry.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      diffuseColor.rgb*=1.34;
   `);
 };
 mesh(solid,masonry);
 mesh(lights,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 const blend=surface(64);
 const radial=blend.createRadialGradient(32,32,0,32,32,32);
 for(const [t,a] of [[0,1],[.13,.65],[.3,.23],[.56,.089],[1,0]])radial.addColorStop(t,'rgba(255,255,255,'+a+')');
 blend.fillStyle=radial;blend.fillRect(0,0,64,64);
 const halo=new T.SpriteMaterial({map:texture(blend),color:fire,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
 const flames=[];
 for(const [x,y,z,r] of bulbs){
   const s=new T.Sprite(halo);
   s.position.set(x,y,z+r*1.32);
   s.scale.setScalar(r*8.6);group.add(s);flames.push([s,r]);
 }
 const snowG=new T.BufferGeometry(),flakes=new Float32Array(3*420);
 for(let i=0;i<flakes.length;i+=3){
   flakes[i]=rnd(-13,13);flakes[i+1]=rnd(0,10);flakes[i+2]=rnd(-19,7);
 }
 snowG.setAttribute('position',new T.BufferAttribute(flakes,3));
 const snowMat=new T.PointsMaterial({color:0xe9faff,size:.107,map:halo.map,transparent:true,opacity:.82,depthWrite:false});
 snowMat.onBeforeCompile=shader=>{
   shader.uniforms.time=clock;
   shader.vertexShader='uniform float time;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
     vec3 transformed=position;
     transformed.x+=.91*sin(time*.84+position.y*1.6);
     transformed.y=mod(position.y-time*(.55+.22*sin(position.x)),10.0);
   `);
 };
 const dust=new T.Points(snowG,snowMat);dust.frustumCulled=false;group.add(dust);
 function update(t){
   clock.value=t;
   for(const [s,r] of flames)s.scale.setScalar(r*(9.4+.58*sin(t*4.6+s.position.x)+.3*cos(t*8+s.position.z)));
 }
 function dispose(){
   group.removeFromParent();
   const disposable=new Set(textures);
   group.traverse(child=>{
     if(child.geometry&&!child.isSprite)disposable.add(child.geometry);
     if(child.material)disposable.add(child.material);
   });
   for(const item of disposable)item.dispose();
   scene.background=saved.background;scene.fog=saved.fog;
 }
 return {update,dispose};
}

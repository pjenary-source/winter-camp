// Fixed-camera scenery. Rasterize the snowy ridge, shrine and projected altar once per resize.
// Both the WebGL and lightweight passes use exactly the same world coordinates.
export const tau=Math.PI*2;
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function viewport(w,h){
 const tall=w<h*.88;
 const unit=Math.min(w/9.7,h/11.3),sin=tall?.72:.62;
 const rx=Math.min(8.35,w*.465/unit),rz=Math.min(tall?7.35:5.35,h*.294/(unit*sin));
 const dpr=Math.min(devicePixelRatio||1,1.85,Math.sqrt(1650000/(w*h)));
 const horizon=h*(tall?.545:.574);
 return {w,h,unit,horizon,sin,cos:Math.sqrt(1-sin*sin),rx,rz,dpr,tall};
}

export function setup(canvas,v,quality=1){
 const k=Math.min(v.dpr,quality);
 canvas.width=Math.round(v.w*k);canvas.height=Math.round(v.h*k);
 const c=canvas.getContext('2d');
 c.setTransform(k,0,0,k,0,0);
 return c;
}
export function polygon(c,points,fill,stroke='',size=1){
 c.beginPath();
 for(const [x,y] of points)c.lineTo(x,y);
 c.closePath();
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.stroke()}
}
export function oval(c,x,y,w,h,fill,stroke='',sw=1){
 c.beginPath();c.ellipse(x,y,w,h,0,0,tau);
 if(fill){c.fillStyle=fill;c.fill()}
 if(stroke){c.strokeStyle=stroke;c.lineWidth=sw;c.stroke()}
}
export function light(c,x,y,r,color){
 const g=c.createRadialGradient(x,y,0,x,y,r);
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function gradient(c,y,h,...colors){
 const g=c.createLinearGradient(0,y,0,y+h);
 colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
 return g;
}

export function scenery(canvas,v,week){
 const {w,h,rx,rz,unit:u,horizon:cy,sin}=v;
 const c=setup(canvas,v,1.85),cx=w*.5,ax=rx*u,ay=rz*u*sin,back=cy-ay;
 const lanterns=[];
 let seed=31077+week*89;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const rect=(x,y,sw,sh,col)=>{c.fillStyle=col;c.fillRect(x,y,sw,sh)};
 const shape=(p,...args)=>polygon(c,p,...args);
 const disk=(...args)=>oval(c,...args);
 const grad=(...args)=>gradient(c,...args);
 const [top,glow,ice]=[
   ['#143962','#ffe8bd','#69cddd'],['#131e4c','#9dcfff','#64dbef'],
   ['#472d60','#ffc68b','#f9d181'],['#281f56','#ff9b86','#ff978b']
 ][week];
 rect(0,0,w,h,grad(0,h*.77,top,'#3675a3',glow,'#8cbcd7','#23578c'));
 for(let i=0;i<130;i++)disk(w*rand(),h*.29*rand(),.3+rand(),.9,'#fff9');
 const mx=cx+Math.min(ax*.57,w*.27),my=back*.57,mr=Math.min(.065*h,.102*w);
 light(c,mx,my,mr*2.8,'#fff4d78a');
 disk(mx,my,mr,mr,grad(my-mr,2*mr,'#fffef2','#ffe3b1'));
 for(let i=0;i<74;i++){
   const x=w*rand(),y=back*(.22+rand()*1.4);
   c.save();c.translate(x,y);c.scale(1,.05+rand()*.1);
   light(c,0,0,rand()*w*.31+1,'#fff8ee25');c.restore();
 }
 // Snowfields follow a broken crest with alternating sunlit and shaded gullies.
 function peak(x,y,r,b,palette){
   const crest=[];
   for(let j=-14;j<=14;j++){
     const q=j/14;
     crest.push([x+q*r,y+(Math.abs(q)*(.72+rand()*.12)+.048*rand())*b]);
   }
   shape([...crest,[x+r,y+b*1.4],[x-r,y+b*1.4]],palette[0]);
   for(let j=0;j<28;j++){
     const [px,py]=crest[j],q=crest[j+1],s=px-x,off=x+s*1.19+r*(rand()-.45)*.3;
     const lower=[off,y+b*(1+rand()*.24)];
     shape([[px,py],q,lower,[px+s*.145,y+b*1.12]],palette[1+(j>13?1:0)]);
     const end=[px+s*.28+r*(rand()-.5)*.18,py+b*(.076+rand()*.21)];
     shape([[px,py],q,end,[px,py+.042*b]],j>13?palette[3]:palette[4]);
     const slope=j>13?1:-1;
     for(let k=0;k<8;k++){
       const ratio=rand()*.69,xx=px+(end[0]-px)*ratio,yy=py+(end[1]-py)*ratio;
       shape([[xx,yy],[xx+r*(rand()-.5)*.09,yy+.11*b],[xx+slope*.03*r,yy+.04*b]],k%2?'#e0f8ff72':'#26608d36');
     }
     for(let k=0;k<5;k++){
       const t=rand()*.48;
       const fx=px+(lower[0]-px)*t,fy=py+(lower[1]-py)*t;
       shape([[fx,fy],[fx+r*.022,fy-r*.015],[fx+(end[0]-px)*.47,fy+b*rand()*.23]],'#eefbff45');
     }
   }
 }
 for(let i=0;i<12;i++){
   const x=(i-.5)*w/10,y=back*(.14+rand()*.68);
   peak(x,y,w*(.1+rand()*.2),back*1.8-y,['#6c96bc','#89b2d0','#6890b5','#a1c5d8','#fff1d9']);
 }
 rect(0,back*.65,w,h,grad(back*.65,back*1.75,'#d8f5ff00','#cadfecb0','#5685ac','#365678'));
 for(let j=0;j<7;j++){
   const x=(j-.15)*w/5.6,y=back*(.88+rand()*.24)-Math.min(Math.abs(x-cx)*.128,back*.43);
   peak(x,y,Math.max(w*.27,h*.18)*(1+rand()*.51),h*.55-y,['#225075','#306185','#193969','#86afce','#c2e5ee']);
 }
 rect(0,back*.62,w,h,grad(back*.62,h*.83,'#ddedff00','#a4ccdce6','#356291','#12294b'));
 function pine(x,y,r,shade=false){
   rect(x-.014*r,y-.792*r,.028*r,.792*r,'#294467');
   for(let j=0;j<6;j++){
     const ty=y-r+r*.125*j,a=r*(.068+j*.022),t=r*.246;
     const rim=[[x,ty]];
     for(let k=-5;k<=5;k++)rim.push([x+k*a/5,ty+t*(.71+.25*rand()+Math.abs(k)*.013)]);
     shape(rim,shade?'#0c2b49':'#18486a');
     shape(rim.map(([px,py])=>[px,ty+(py-ty)*(.62+.23*rand())]),shade?'#487399':'#8ebfda');
     for(const sign of [-1,1]){
       for(let h=0;h<6;h++){
         const xx=x+sign*a*(.42+rand()*.57),yy=ty+t*(.45+rand()*.41);
         shape([[x,ty+t*.12],[xx,yy],[xx-sign*a*.25,yy-t*.1],[x,ty+t*.38]],h%2?'#e0f7ff92':'#5483a69c');
       }
     }
     shape([[x,ty],[x-a*.68,ty+t*.75],[x-.06*a,ty+t*.37],[x+a*.64,ty+t*.72]],shade?'#b0d4ef':'#f6fdff');
   }
 }
 for(let i=0;i<124;i++){
   const x=w*rand(),y=back*1.53+rand()*u;
   pine(x,y,(.4+rand()*1.9)*u);
 }
 // Paifang, swept eaves, snow overhang, carved braces, ridge caps and lanterns.
 const pole=(x,y,b)=>{
   rect(x-b*.42,y-b*.5,.84*b,.5*b,'#20394c');
   rect(x-b*.51,y-b*.52,1.02*b,.08*b,'#f2f7fc');
   rect(x-b*.27,y-3.37*b,.54*b,2.87*b,'#4d2d33');
   rect(x-b*.23,y-3.37*b,.32*b,2.87*b,'#9f3d34');
   rect(x-b*.2,y-3.37*b,.035*b,2.87*b,'#f48942');
   for(const k of [.57,.73,2.73,2.85,3.27])rect(x-b*.31,y-k*b,.62*b,.066*b,'#ffcb7b');
 };
 function roof(x,y,a){
   const rim=[];
   for(let j=-16;j<=16;j++){
     const n=j/16;
     rim.push([x+a*n,y-a*.155*n**6]);
   }
   shape([...rim,[x+a*.58,y-a*.27],[x-a*.58,y-a*.27]],grad(y-a*.27,a*.3,'#274963','#5483ae','#172942'));
   for(let i=1;i<32;i++){
     const [xx,yy]=rim[i];
     shape([[xx,yy],[xx+a*.008,yy],[x+(xx-x)*.59,y-a*.26]],'#bde1f966');
   }
   shape([...rim,...rim.slice().reverse().map(([xx,yy])=>[xx,yy-a*.058])],'#effcff','#a3c6d6',a*.007);
   shape([...rim,...rim.slice().reverse().map(([xx,yy])=>[xx,yy+a*.035])],'#483030','#ffbf66',a*.007);
   rect(x-a*.61,y-a*.285,a*1.22,a*.029,'#d8effa');
   for(const s of [-1,1]){
     const xx=x+s*a*.61;
     shape([[xx-s*a*.19,y-a*.27],[xx+s*a*.02,y-a*.36],[xx,y-a*.246]],'#edb566');
   }
 }
 function lamp(x,y,b){
   rect(x-b*.04,y-b*1.4,b*.08,b*2.7,'#663727');
   disk(x,y,b*.5,b*.61,grad(y-b*.61,b*1.22,'#88221a','#ff4315','#ff9f17','#b83a1e'),'#ffbc4f',b*.065);
   for(let k=-2;k<=2;k++)rect(x-b*.47,y+k*b*.17,b*.94,.027*b,'#692a2166');
   rect(x-b*.27,y-b*.69,b*.54,b*.12,'#f8bc61');
   rect(x-b*.27,y+b*.57,b*.54,b*.12,'#f8bc61');
   rect(x-b*.065,y+b*.72,.13*b,.66*b,'#e24429');
   disk(x,y,b*.15,b*.43,'#fff09b');light(c,x,y,b*1.6,'#ff7a249e');
   lanterns.push([x,y,b]);
 }
 const gateY=back+u*.25,b=Math.min(u*.73,back/5.6);
 for(const s of [-1,1])pole(cx+s*b*2.09,gateY,b);
 for(let k=0;k<6;k++){
   const sw=b*(3.4+k*.28);
   rect(cx-sw,gateY+b*.15*k,sw*2,b*.17,'#3f6183');
   rect(cx-sw,gateY+b*.15*k,sw*2,b*.068,'#dbf9ff');
 }
 for(const s of [-1,1]){
   for(let k=0;k<3;k++)rect(cx+s*b*2.09-b*(.32+.17*k),gateY-b*(2.92+.17*k),b*(.64+.34*k),b*.152,'#6f3429');
   lamp(cx+s*b*2.92,gateY-2.37*b,b*.56);
   lamp(cx+s*b*1.44,gateY-2.32*b,b*.38);
 }
 // A suspended silk valance and two braided knots.
 for(const s of [-1,1]){
   const cord=[];
   for(let i=0;i<=26;i++){
     const t=i/26;
     cord.push([cx+s*b*(.54+t*1.54),gateY-b*(2.68-Math.sin(t*Math.PI)*.53)]);
   }
   shape(cord,'','#c76640',b*.067);shape(cord,'','#ffdd82',b*.019);
   for(const i of [7,19]){
     const [xx,yy]=cord[i];
     shape([[xx,yy],[xx+b*.08,yy+b*.121],[xx,yy+b*.24],[xx-b*.08,yy+b*.121]],'#e9482f','#ffda82',b*.026);
     rect(xx-b*.036,yy+b*.2,b*.072,b*.3,'#bb2728');
   }
 }
 rect(cx-b*3.1,gateY-b*3.14,b*6.2,.45*b,'#61282d');
 rect(cx-b*3.1,gateY-b*2.75,b*6.2,.068*b,'#f9ae59');
 roof(cx,gateY-b*3.22,b*3.65);
 rect(cx-b*.91,gateY-b*3.18,b*1.82,.71*b,'#1c3345');
 c.strokeStyle='#eac27d';c.lineWidth=b*.04;c.strokeRect(cx-b*.91,gateY-b*3.18,b*1.82,.71*b);
 c.fillStyle='#ffe09a';c.textAlign='center';c.font='bold '+Math.floor(b*.47)+'px KaiTi,serif';
 c.fillText(['苍龙台','玄武台','白虎台','朱雀台'][week],cx,gateY-b*2.65);
 for(const s of [-1,1]){
   for(let i=0;i<21;i++){
     const x=cx+s*ax*(.64+rand()*.7),y=cy+ay*(-.38+rand()*.86);
     pine(x,y,u*(2+rand()*3.3),true);
   }
 }
 // Depth bands, radial paving seams, inlaid brass and engraved orbit lines.
 const ring=(k,fill,col='',sw=1,dy=0)=>disk(cx,cy+dy,ax*k,ay*k,fill,col,sw);
 ring(1.11,'#081a39aa','',0,.46*u);
 for(let k=7;k>=0;k--)ring(1.064+k*.004,k%3===0?'#68849e':'#31445a','#162f4e',.8,k*u*.07);
 ring(1.074,'#95b3c5','#9dd7f6',u*.052);
 ring(1.033,'#365577','#f2e0ae',u*.021);
 ring(1.002,grad(cy-ay,ay*2,'#60869e','#7b9cb2','#3d6185'),'#dcbb80',u*.025);
 const at=(k,a)=>[cx+ax*k*Math.cos(a),cy+ay*k*Math.sin(a)];
 for(const [left,right,n] of [[.02,.34,8],[.34,.63,16],[.63,.88,24],[.88,1,48],[1.033,1.079,56]]){
   for(let j=0;j<n;j++){
     const a=tau*(j/n+left),points=[];
     for(let k=0;k<=8;k++)points.push(at(right,a+tau*k/(8*n)));
     for(let k=8;k>=0;k--)points.push(at(left,a+tau*k/(8*n)));
     shape(points,rand()>.5?'#bfd9e512':'#213e6418','#213d5844',u*.011);
   }
 }
 for(let j=0;j<4750;j++){
   const k=Math.sqrt(rand())*1.063,a=rand()*tau;
   const [x,y]=at(k,a);
   rect(x,y,(.005+rand()*.035)*u,.008*u,rand()>.5?'#23486636':'#c4e3f656');
 }
 for(const k of [.335,.348,.62,.874,.899,.969,1.015,1.053])ring(k,'',k===.899?'#ffde96':'#d9eced9f',u*.012);
 for(let i=0;i<96;i++)shape([at(.906,tau*i/96),at(i%4===0?.961:.931,tau*i/96)],'','#efd59e',.013*u);
 for(let i=0;i<8;i++){
   const a=i*tau/8;
   shape([at(.22,a),at(.41,a-.165),at(.78,a),at(.41,a+.165)],'#77a9c077','#d4e9e8bb',.013*u);
   shape([at(.22,a),at(.41,a-.165),at(.78,a)],'#cfeaf636');
   shape([at(.846,a),at(.914,a-.039),at(.987,a),at(.914,a+.039)],'#194460','#ffe6a6',u*.018);
   shape([at(.876,a),at(.914,a-.018),at(.946,a),at(.914,a+.018)],ice);
 }
 const yinX=u*Math.min(1.37,rx*.265),yinY=yinX*sin;
 disk(cx,cy,yinX*1.17,yinY*1.17,'#4a768e','#ffdfa4',u*.018);
 for(let j=0;j<2;j++){
   c.save();c.translate(cx,cy);c.scale(yinX,yinY);c.rotate(Math.PI*j);
   c.beginPath();c.arc(0,0,1,-Math.PI/2,Math.PI/2);c.arc(0,.5,.5,Math.PI/2,-Math.PI/2);c.arc(0,-.5,.5,Math.PI/2,-Math.PI/2,true);c.closePath();
   c.fillStyle=j?'#dae5e6aa':'#19465fa3';c.fill();disk(0,.5,.123,.123,j?'#164365':'#d8eff0');c.restore();
 }
 // Brass star maps and hairline cracks in the stone.
 for(let i=0;i<26;i++){
    const a=rand()*tau,dist=.22+rand()*.61;
    const [x,y]=at(dist,a);
    let px=x,py=y;
    for(let j=0;j<6;j++){
      const tx=px+u*(rand()-.49)*.33,ty=py+u*(rand()-.42)*.19;
      shape([[px,py],[tx,ty]],'','#17365546',u*.013);
      shape([[px,py+1],[tx,ty+1]],'','#cdebf249',u*.011);
      px=tx;py=ty;
    }
 }
 for(let i=0;i<4;i++){
   let prev;
   for(let j=0;j<7;j++){
     const p=at(.56+rand()*.135,(i+.046+j*.034)*tau*.25+.43);
     if(prev)shape([p,prev],'','#fee9aa95',u*.014);
     disk(...p,.04*u,.04*u*sin,'#fbe9ad');
     prev=p;
   }
 }
 for(let i=0;i<670;i++){
   const a=rand()*tau,[x,y]=at(1.044+.031*rand(),a);
   if(Math.sin(a*9)>.23)disk(x,y,u*.14*rand(),u*.047,'#ebfaff8c');
 }
 // Consecrated stone markers and the lamps on the rim mark depth.
 for(const side of [-1,1]){
   for(const [a,size] of [[-1.05,.54],[-.68,.71],[-.23,.85],[.35,.46],[.86,.51]]){
     const [x,y]=at(1.084,side<0?Math.PI-a:a),s=size*u;
     disk(x,y,s*.92,s*.21,'#18354c55');
     rect(x-s*.53,y-s*.33,s*1.06,s*.35,'#203a5b');
     rect(x-s*.43,y-s*1.53,s*.86,s*1.25,'#405d72');
     rect(x-s*.43,y-s*1.53,s*.18,s*1.25,'#7695ad');
     rect(x-s*.24,y-s*1.44,s*.48,s*1.04,'#1b344d');
     shape([[x,y-s*1.28],[x+s*.143,y-s*.89],[x,y-s*.55],[x-s*.143,y-s*.89]],ice,'#fef3ba',s*.022);
     rect(x-s*.55,y-s*1.6,s*1.1,s*.16,'#fee2af');
     rect(x-s*.61,y-s*1.75,s*1.22,s*.15,'#f1fcff');
     if(a<0){
       lamp(x,y-s*2.21,s*.61);
       roof(x,y-s*2.69,s*.84);
     }
   }
 }
 for(let i=0;i<14;i++){
   const s=i%2?1:-1;
   pine(cx+s*(w*.37+rand()*w*.16),h*1.23,u*(2+rand()*2.2),true);
 }
 // Half-submerged islands and fog along the floating terrace.
 for(let j=0;j<42;j++){
   const x=rand()*w,y=h*(.85+.24*rand());
   c.save();c.translate(x,y);c.scale(1,.18);
   light(c,0,0,u*(1+rand()*3),'#81c7fe12');c.restore();
 }
 // Fixed lantern reflections on the icy edge; avoid dynamic full-screen bloom.
 for(const [lx,ly,s] of lanterns){
   c.save();c.translate(lx,ly+s*3.73);c.scale(1,.55);light(c,0,0,s*2.9,'#ff99492e');c.restore();
 }
 const shade=c.createRadialGradient(cx,cy,Math.min(ax,ay)*.62,cx,cy,Math.max(w,h)*.68);
 shade.addColorStop(0,'#08204500');shade.addColorStop(1,'#041939b9');rect(0,0,w,h,shade);
 return lanterns;
}

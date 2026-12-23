// ST01 contains quantized Blender meshes and tapered locks, no textures or external decoder.
async function decode(T,url){
 const res=await fetch(url);
 if(!res.ok)throw Error('Spirit HTTP '+res.status);
 const data=await new Response(res.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer();
 const [tag,n,k]=new Uint32Array(data,0,3);
 if(tag!==0x31305453||!n||n>65535||k%3||40+14*n+2*k!==data.byteLength)throw Error('Invalid spirit mesh');
 const [width,height,depth,x,y,z,scale]=new Float32Array(data,12,7);
 let offset=40;
 function columns(type,d,len=n,delta=true){
   const src=new type(data,offset,d*len),out=new type(d*len);
   for(let a=0;a<d;a++){
     let value=0;
     for(let i=0;i<len;i++){
       value=src[a*len+i]+(delta?value:0);
       out[i*d+a]=value;
     }
   }
   offset+=src.byteLength;
   return out;
 }
 const g=new T.BufferGeometry(),p=columns(Int16Array,3);
 g.setAttribute('position',new T.BufferAttribute(Float32Array.from(p,v=>v/16000),3));
 g.setAttribute('normal',new T.BufferAttribute(columns(Int8Array,3),3,true));
 g.setAttribute('pigment',new T.BufferAttribute(columns(Uint8Array,3),3,true));
 g.setAttribute('part',new T.BufferAttribute(columns(Uint8Array,2,n,false),2));
 g.setIndex(new T.BufferAttribute(columns(Uint16Array,1,k),1));
 return {g,width,height,depth,basis:new T.Vector4(x,y,z,scale)};
}

// The local axes of each sculpture are preserved in basis. Shoulder hinges, spinal
// flexion and stride are driven in those axes before applying the arena transform.
const vertexShader=`
attribute vec3 pigment;
attribute vec2 part;
uniform vec4 basis,action;
uniform vec3 wing,joint;
uniform float time,phase,skill,fade,kind;
varying vec3 N,P,V,C;
varying float surface;
mat2 turn(float a){float s=sin(a),c=cos(a);return mat2(c,s,-s,c);}
void main(){
 vec3 p=(position-basis.xyz)/basis.w,n=part.y==7.?-normal:normal;
 float t=time,move=action.x,strike=action.y,hit=action.z,dodge=action.w;
 float lift=skill*skill,side=sign(p.x),f=part.x;
 float breath=sin(t*2.7);
 float neck=f==1.?1.:f==4.?.42:0.;
 float pulse=sin(phase),drive=strike+.6*lift;
 if(kind==1.||kind==2.){
    // Raised serpentine chest and delayed motion down the tail.
    float back=smoothstep(.03,2.75,-p.z);
    float front=max(neck,smoothstep(.05,1.6,p.z));
    float high=smoothstep(.45,2.8,p.y);
    float mass=kind==2.?high:clamp(front+high*.75,0.,1.);
    p.x+=sin(2.3*t+.75*p.z-.21*p.y)*(.1+.19*move)*mass;
    p.x+=back*sin(3.7*t+1.38*p.z)*(.32+.41*move);
    p.y+=back*(.16+.23*move)*sin(3.1*t+.81*p.z)+mass*.081*breath;
    p.z+=mass*(.48*drive+.16*breath-.25*hit);
    p.y+=mass*(.24*lift-.18*strike);
 }else if(kind==3.){
    if(f==5.){
      float curl=smoothstep(2.,5.,p.y);
      p.x+=curl*.28*sin(p.y+t*2.4);
      p.z+=curl*(.68*drive-.21*hit);
    }
 }else if(kind==4.){
    float shoulder=smoothstep(.53,1.,abs(p.x))*smoothstep(1.35,2.35,p.y);
    p.z+=shoulder*(.63*strike+.35*move*pulse*side);
    p.y+=shoulder*(.69*lift+strike*.17);
 }
 if(f==3.){
    float flex=smoothstep(.21,.88,abs(p.x));
    float power=sin(phase-.22*abs(p.x))*(.28+.16*move)-.17+.42*lift-.25*strike;
    if(wing.z==.88&&side<0.)power+=.89;
    mat2 r=turn(power*side*wing.z*flex);
    vec2 shoulder=vec2(side*wing.x,wing.y);
    p.xy=shoulder+r*(p.xy-shoulder);n.xy=r*n.xy;
 }
 if(kind==5.){
    p.y+=.16*sin(phase-.75)+.11*breath;
 }else if(kind!=1.&&kind!=2.){
    // Alternate diagonal pairs of paws with a raised swing and flat stance.
    float distal=1.-smoothstep(.39,kind==3.?1.21:1.69,p.y);
    if(f==0.||f==6.){
       float stepPhase=phase+3.141593*step(0.,p.x*(kind==4.?1.:p.z));
       p.z+=move*.46*cos(stepPhase)*distal;
       p.y+=move*.29*max(0.,sin(stepPhase))*distal;
    }
    float chest=smoothstep(.4,2.1,p.y);
    p.y+=chest*(breath*.036+move*.074*abs(pulse));
    p.x*=1.+chest*.023*breath;
 }
 if(neck>0.){
    // Pivot skull, jaw, crown and brow together at the neck, including horns.
    // Keep rear tufts attached and follow the body during the attack wind-up.
    vec3 pivot=joint;
    mat2 yaw=turn(neck*(.11*sin(t*1.49)+.22*hit-.17*strike));
    mat2 tilt=turn(neck*(.048*breath-.16*skill+.09*strike));
    p.xz=pivot.xz+yaw*(p.xz-pivot.xz);n.xz=yaw*n.xz;
    p.yz=pivot.yz+tilt*(p.yz-pivot.yz);n.yz=tilt*n.yz;
 }
 if(f==2.||p.z< -1.9){
    float delay=t*3.2+p.z*1.12;
    float swing=f==2.?smoothstep(.48,2.85,-p.z):smoothstep(2.14,3.87,-p.z);
    p.x+=swing*(.21+.24*move)*sin(delay);
    p.y+=swing*.105*cos(delay);
 }
 p.z+=neck*(.13*drive-.12*hit+.026*breath);
 p.y+=neck*(.063*sin(t*1.71)+.08*skill-.06*strike);
 p.x+=neck*.064*sin(t*1.41);
 if(part.y==7.)p.x+=.022*sin(5.4*t-3.7*p.z+2.2*p.y);
 p=p*basis.w+basis.xyz;
 p.y+=.07*move*abs(pulse)+.19*lift+.25*dodge;
 p.z+=.19*strike-.13*hit;
 mat2 lean=turn((.12*drive-.10*hit+.14*dodge));
 p.yz=lean*(p.yz-vec2(.46,0.))+vec2(.46,0.);
 n.yz=lean*n.yz;
 p.y+=.59*fade*fade;
 P=position;
 vec4 v=modelViewMatrix*vec4(p,1.);
 N=normalMatrix*n;V=-v.xyz;C=pow(pigment,vec3(2.2));surface=part.y;
 gl_Position=projectionMatrix*v;
}`;
const fragmentShader=`
uniform vec4 action;
uniform float time,skill,fade,shadowForm,coat;
uniform vec4 basis;
varying vec3 N,P,V,C;
varying float surface;
float hash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
void main(){
 float grain=hash(floor(P*73.));
 float edge=grain*.69+.31*clamp(P.y*.61,0.,1.)-fade;
 if(edge<0.)discard;
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),v=normalize(V);
 vec3 sun=normalize(vec3(-.55,.76,.61));
 float key=max(0.,dot(n,sun)),rim=pow(1.-max(0.,dot(v,n)),3.);
 float metal=step(.5,surface)*(1.-step(3.5,surface));
 float iris=1.-step(.4,abs(surface-5.));
 float spec=pow(max(dot(n,normalize(sun+v)),0.),mix(13.,34.,metal));
 vec3 base=C*(.93+.12*grain);
 vec3 q=(P-basis.xyz)/basis.w;
 if(surface<.5){
   float fleck=hash(floor(q*vec3(49.,55.,25.)));
   base*=.80+.38*fleck;
   if(coat>0.&&q.z<1.93&&q.y>.70){
     // The two felines' markings have a much higher frequency than the game mesh.
     float line=abs(sin(-7.469*q.z+1.936*q.y+.471*sin(4.998*q.y-3.*q.z)+.431*cos(q.y-8.*q.z)));
     float rosette=length(mod(vec2(-q.z+.126*sin(q.y*7.81)-q.x*.243,q.y+.034*cos(q.z*14.61)),vec2(.393,.374))-vec2(.196,.185));
     float mark=coat==1.?1.-smoothstep(.42,.62,line):1.-smoothstep(.025,.052,abs(rosette-.111));
     base=mix(base,vec3(.004,.003,.008),mark*.91);
   }
 }
 if(surface>6.5)base*=.78+.4*grain;
 vec3 col=base*(vec3(.24,.31,.42)+key*vec3(1.15,1.06,1.01));
 col+=spec*mix(vec3(.14),.36*base+.18,metal)*mix(.41,1.,step(.5,surface));
 col+=rim*vec3(.16,.31,.52)*(.53+.39*n.y);
 col+=base*(2.55*iris+.36*(1.-step(.4,abs(surface-6.))));
 if(shadowForm>.5){
   float fire=.6+.19*sin(time*4.7);
   col=col*vec3(.31,.13,.46)+vec3(.048,.008,.1)*key;
   float veins=abs(sin(q.z*5.5+q.x*5.6+sin(q.y*7.2-time*1.5)+.46*cos(q.y*9.4+q.z*4.29)));
   col+=vec3(.38,.012,.086)*(1.-smoothstep(.0,.092,veins))*fire;
   col+=vec3(.43,.035,.58)*rim*fire;
   col=mix(col,vec3(2.6,.055,.02)*fire,iris);
 }
 col+=action.z*vec3(.91,.32,.24)+skill*vec3(.41,.73,.95)*(.12+rim);
 if(fade>0.)col+=vec3(.57,1.85,2.91)*smoothstep(.0,.08,.08-edge);
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`;
export async function loadSpirit(T,id,url,dark=false){
 const {g,width,height,depth,basis}=await decode(T,url);
 const root=new T.Group();
 root.userData={id,width,height,depth};
 const wings={'10':[.44,.32,1],'12':[.21,.14,1],'17':[.39,1.77,.2],'18':[.39,1.77,.2],
  '19':[.47,1.84,.88],'27':[.12,2.68,.49],south:[.46,1.79,1]};
 const kind=['01','02','east'].includes(id)?1:['27','28'].includes(id)?2:
    id==='north'?3:['20','21'].includes(id)?4:['10','12','19','south'].includes(id)?5:0;
 const joints={
    '01':[0,2.23,1.75],'02':[0,3.44,1.62],east:[0,4.57,1.83],
    '10':[0,.61,.55],'12':[0,.3,1.08],north:[.21,1.95,2.89],
    '17':[0,2.96,1.07],'18':[0,2.96,1.07],'19':[0,2.14,1.97],south:[0,2.14,1.97],
    '20':[0,3.37,.55],'21':[0,3.37,.55],'27':[.08,3.28,.62],'28':[-.69,2.83,.89]
 };
 const joint=new T.Vector3(...(joints[id]||[0,id==='25'?4.8:height*.66/basis.w,2.07]));
 const values={basis,joint,coat:id==='06'?1:id==='07'?2:0,action:new T.Vector4(0,0,0,0),wing:new T.Vector3(...(wings[id]||[0,0,0])),
   kind,skill:0,fade:0,time:0,phase:0,shadowForm:dark?1:0};
 const uniforms=Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]));
 const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:T.DoubleSide});
 const shape=new T.Mesh(g,material);
 shape.frustumCulled=false;
 root.add(shape);
 let last=0,cycle=0;
 function pose(t,{move=0,attack=0,hit=0,dodge=0,skill=0,fade=0}={}){
   cycle+=Math.min(Math.max(0,t-last),.12)*((kind===5?5:2.5)+move*(kind===5?4:9));
   last=t;
   values.action.set(move,attack,hit,dodge);
   uniforms.time.value=t;uniforms.phase.value=cycle;uniforms.skill.value=skill;uniforms.fade.value=fade;
   shape.visible=fade<1;
 }
 function dispose(){root.removeFromParent();g.dispose();material.dispose()}
 return {root,pose,dispose};
}

// Both the paths and the clickable markers use these coordinates. Each route
// runs from its subject sign through five checkpoints to the altar.
export const roads=[
 [[8,23],[20,25],[33,19],[46,23.5],[59,18],[72,22],[89,48]],
 [[8,49],[20,50],[33,46],[46,51.5],[59,47.5],[72,49],[89,48]],
 [[8,76],[20,75],[33,79],[46,74],[59,79],[72,74],[89,48]]
];
export const trails=[
 [[17,88],[15,76],[21,65],[15,53],[20,41],[16,29],[50,12]],
 [[50,88],[50,76],[47,65],[52,53],[48,41],[50,29],[50,12]],
 [[83,88],[85,76],[79,65],[85,53],[80,41],[84,29],[50,12]]
];

const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
function stops(colors){
 return colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="#${color}"/>`).join('');
}
const linear=(key,colors,dir='x2="0" y2="1"')=>`<linearGradient id="iq-${key}" ${dir}>${stops(colors.split(' '))}</linearGradient>`;
const use=(id,x,y,k=1,a=0)=>`<use href="#iq-${id}" transform="translate(${x} ${y}) scale(${k}) rotate(${a})"/>`;
const oval=(x,y,rx,ry,color)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`;

// Catmull-Rom through each checkpoint. The first and last segments keep their
// end tangents so the three paths flow into the shared treasury.
function curve(points){
 const at=i=>points[Math.max(0,Math.min(points.length-1,i))];
 const adjust=(i,j,k)=>at(i).map((v,c)=>Math.round((v+(at(j)[c]-at(k)[c])/5.5)*10)/10);
 return 'M'+points[0]+repeat(points.length-1,i=>`C${adjust(i,i+1,i-1)} ${adjust(i+1,i,i+2)} ${at(i+1)}`);
}

function scenery(){
 return `
 ${linear('glacier','eafcff 80e5fc 2295d7 2464ae','x2=".12" y2="1"')}
 ${linear('snow','ffffff eefbff c4ecff 9acef1','x2=".3" y2="1"')}
 ${linear('drift','ffffff ebfcff b2e6ff 5ab3eb')}
 ${linear('field','fffefa e6fbff d2f5fd e9faff cbeafa','x2=".55" y2="1"')}
 ${linear('leaves','69d7a0 239683 0f6078 153f65','x2=".9" y2=".15"')}
 ${linear('cone','fffdf3 d1f0fc 80caef 588fcb','x2=".65" y2=".34"')}
 ${linear('pool','0e86c9 2bc8e0 32e8e0 92fbf5')}
 ${linear('quartz','c3feff 56d5ff 217add 3651b3','x2=".15" y2="1"')}
 ${linear('amber','fff1a1 efb254 b75631 6c313b','x2=".8" y2=".3"')}
 <radialGradient id="iq-shade"><stop stop-color="#426cb4" stop-opacity=".7"/><stop offset="1" stop-color="#5bb4e7" stop-opacity="0"/></radialGradient>
 <g id="iq-spruce">
   ${oval(6,1,62,19,'url(#iq-shade)')}
   <path fill="#824638" d="M-10 0L-6-53H7L10-2Q4 3-10 0"/>
   <path fill="#f49760" d="M-9-1L-6-20H-2L-5 0Z"/>
   <path fill="#7ab3df" d="M-18 3Q-16-8-8-5Q-2-9 4-3Q15-7 21 0Q11 9-18 3"/>
   ${repeat(4,i=>`<g transform="translate(0 ${-13-i*27}) scale(${1-i*.157})">
    <path fill="url(#iq-leaves)" d="M0-80 Q-25-33-55-12 C-60-3-49 1-34-5 Q-40 5-18 1 Q-7 20 14 6 Q32 9 29 1 Q49 7 45-2 Q71 1 49-17 Q11-55 0-80"/>
    <path fill="#0b6073" opacity=".65" d="M0-36Q-7-5 5 8Q-15 17-17-1L-21 1L-17-24Z"/>
    <path fill="url(#iq-cone)" d="M-3-83Q-8-84-16-62 Q-26-40-48-25 Q-65-10-42-10 L-32-13 Q-34-3-18-6 Q-3-10 3 0 Q20 5 21-9 Q31-1 41-7 Q54-1 55-10 Q56-16 43-25 Q24-42 15-63 Q5-87-3-83"/>
    <path fill="#f9ffff" d="M-6-79L-1-75Q-18-41-23-33L-15-33Q-30-23-47-20Q-35-33-27-39Q-15-55-6-79"/>
    <path fill="#19639a" opacity=".24" d="M9-51Q17-29 17-17L21-21Q38-4 46-11Q16-38 9-51"/>
   </g>`)}
 </g>
 <g id="iq-boulder">
  ${oval(3,0,55,15,'url(#iq-shade)')}
  <path fill="#4677ac" d="M-31-3L-22-31L7-40L24-33L36-7L25 4L8 7L-23 5Z"/>
  <path fill="#9bbbd2" d="M-31-3L-22-31L-5-33L-12-3L-22 5Z"/>
  <path fill="#27588d" d="M21-22L28-22L36-7L25 4L8 7Z"/>
  <path fill="#6994c1" d="M-13-5L8-26L18-23L-1-1L-13 1Z"/>
  <path fill="url(#iq-drift)" d="M-33-18Q-26-45-8-40Q6-48 19-40Q34-33 34-18Q32-9 23-15Q16-23 6-16Q-3-9-10-17Q-16-20-21-13Q-35-7-33-18"/>
 </g>
 <g id="iq-tuft">
  ${oval(2,1,24,6,'url(#iq-shade)')}
  <path fill="#4599b7" d="M0 0L-19-10Q-12-17-6-6Q-12-26-1-19L3-5Q14-23 17-16Q21-14 10-8Q26-6 6 1Z"/>
  <path fill="#81d8c2" d="M-15-12L-5-5Q-20-8-15-12M3-1Q5-13 17-17Q11-5 3-1"/>
  <circle fill="#e94850" r="5" cy="-9" cx="-3"/><circle fill="#ff9a49" r="4" cy="-5" cx="3"/><circle fill="#fff4d6" r="2" cy="-11" cx="-4"/>
 </g>
 <g id="iq-gem">
  <path fill="url(#iq-quartz)" stroke="#cafcff" stroke-width="2" d="M-15-6L-21-68L-7-103L13-72L15-5L5 3Z"/>
  <path fill="#2288ee" d="M-7-98L10-71L-3-65Z"/>
  <path fill="#e2ffff" d="M-19-69L-7-98L-5-64L-12-56Z"/>
  <path fill="#4be7fc" d="M-17-68L-7-60L1-2L-12-6Z"/>
  <path fill="#feffff" d="M-8-61L-3-64L3-5Z"/>
 </g>
 <g id="iq-spires">
  ${oval(0,0,75,21,'url(#iq-shade)')}${use('gem',-9,0,.71,-30)}${use('gem',5,0,1.12,5)}${use('gem',13,8,.61,35)}${use('boulder',-26,7,.55)}${use('tuft',-8,11,.95)}
 </g>
 <g id="iq-spark"><path d="M0-15Q1 0 11 0Q1 1 0 15Q-1 1-11 0Q-1 0 0-15" fill="white"/></g>
 <g id="iq-pond">
   ${oval(0,0,123,51,'#98d4f2')}${oval(0,0,121,47,'url(#iq-pool)')}
   <path fill="#88fbfb" d="M-115 9L-64-24L-33-29L-85 24ZM-72 28L-29-6L-16-9L-56 29ZM-13 28L43-27L73-27L5 36Z"/>
   <path fill="#b2e9ff" d="M-138-27Q-45-68 52-56Q-17-46-40-25Q-103-30-120 5Z"/>
   <path fill="#fff" d="M-141-21Q-134-48-89-45Q-50-69 41-49Q-43-47-46-32Q-123-35-128-12ZM-84 35 Q-35 33-21 41Q64 40 98 15Q73 48-19 51Q-68 47-84 35"/>
   ${use('boulder',91,13,.75)}${use('boulder',68,19,.41)}${use('spruce',-98,-14,.59)}${use('spark',19,-3)}
 </g>`
}

function cliffs(outline,width,height,random){
 // The offset silhouette allows several layers of bevel and reflected light
 // without a costly filter or a large backdrop texture.
 const plate=(y,c,w=0)=>`<path transform="translate(0 ${y})" d="${outline}" stroke="${c}" stroke-width="${w}" fill="${c}"/>`;
 return `<clipPath id="iq-floe"><path d="${outline}"/></clipPath>
 ${plate(51,'#1262a99c',23)}${plate(50,'#6df5fb',13)}${plate(44,'#eaffff',15)}
 ${plate(39,'#246cb1',6)}
 <g transform="translate(0 39)" clip-path="url(#iq-floe)">
  <path fill="url(#iq-glacier)" d="${outline}"/>
  ${repeat(65,i=>{
   const x=i*width/65,n=Math.round(10+random()*46);
   return `<path fill="${i%3?'#66ffff':'#1d439c'}" opacity=".4" d="M${x} ${height}l${-n} -190 l${n} 29 L${x+n} ${height}Z"/>`;
  })}
 </g>${plate(18,'#5bc2ed',8)}${plate(9,'#addfff',8)}${plate(4,'#fff',8)}${plate(0,'url(#iq-field)')}
 <g clip-path="url(#iq-floe)">
   ${repeat(96,()=>oval(Math.round(random()*width),Math.round(random()*height),Math.round(random()*72+26),Math.round(5+random()*11),random()>.55?'#82c3ed29':'#ffffffad'))}
   ${repeat(230,()=>oval(Math.round(random()*width),Math.round(random()*height),Math.round(random()*4+1),3,'#ffffffbf'))}
 </g>`;
}

export function island(vertical,completed){
 let seed=457;
 const random=()=>(seed=seed*48271%2147483647)/2147483647;
 const [w,h]=vertical?[700,1100]:[1600,800],path=vertical?trails:roads;
 const outline=vertical?
 'M18 471Q-2 373 37 303Q-5 122 79 120Q125 113 169 148Q211 63 292 66Q388 7 462 93Q560 135 574 178Q714 202 672 368Q693 430 662 499Q732 637 660 693Q687 755 675 789Q712 821 670 912Q707 999 612 1020Q568 1059 435 1020Q325 1073 276 1028Q160 1067 132 1033Q-18 1012 34 918Q-11 847 37 791Q-14 720 38 638Q-17 600 18 471Z':
 'M43 587Q-8 510 41 449Q23 374 46 297Q-1 170 102 127Q182 45 300 96Q343 56 414 76Q486 21 605 61Q730 32 792 77Q829 70 861 94Q903 12 1049 52Q1117 26 1202 89Q1293 70 1308 172Q1384 179 1404 251Q1498 200 1555 318Q1618 387 1553 450Q1533 492 1463 491Q1562 517 1532 547Q1664 684 1546 702Q1462 739 1402 693Q1308 691 1281 639Q1254 668 1226 657Q1116 704 1046 688Q964 758 797 672Q659 710 618 685Q475 751 345 677Q308 686 241 662Q165 708 125 675Q53 674 43 587Z';
 const altar=path[0][6];
 const place=(type,x,y,k=1)=>use(type,x*w/100,h*y/100,k);
 const forest=(x,y,k)=>place('spruce',x+2,y-1,k*.76)+place('spruce',x-2.1,y-.3,k*.69)+place('spruce',x,y+1,k)+place('boulder',x+1.8,y+1,k*.67)+place('tuft',x+.7,y+1.8,k*.98);
 const woods=vertical?
 [[7,24,.72],[93,25,.97],[29,19,.6],[63,21,.76],[5.5,48,.81],[93,52,.64],[28,73,.54],[70,85,.6],[6,83,.7],[94,85,.88],[31,93,.69]]:
 [[6,14,.91],[15,16,.78],[25,9,.7],[40,10,.91],[51,13,.65],[64,8,.79],[76,14,.91],[83,26,.96],[95,34,1.29],[9,39,.66],[43,41,.65],[65,36,.73],[24,65,.71],[77,66,.7],[2.7,80,1.01],[97,86,1.17]];
 const gems=vertical?
 [[14,19,.65],[84,21,.74],[34,46,.8],[66,61,.78],[11,94,.45],[62,95,.65]]:
 [[32,11,.87],[68,12,.88],[28,39,.65],[52,67,.77],[88,36,.94],[41,84,.56],[72,86,.74]];
 const rocks=vertical?
 [[30,22],[95,26],[5,35],[67,38],[33,56],[92,65],[5,79],[66,75],[41,96]]:
 [[19,15],[36,11],[56,10],[13,41],[55,36],[73,39],[35,63],[62,65],[25,84],[57,86],[67,83],[85,29]];
 const ponds=vertical?[[34,36,.55],[67,49,.5],[32,83,.49]]:[[19,37,.68],[56,34,.77],[39,62,.95],[67,65,.68]];
 const tracks=path.map(row=>curve(row.map(([x,y])=>[x*w/100,y*h/100])));
 const allPaths=tracks.join(' ');
 const draw=(d,stroke,width,attrs='')=>`<path d="${d}" stroke="${stroke}" stroke-width="${width}" ${attrs}/>`;
 const breadth=vertical?48:52;
 return `<svg class="iq-map" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
 <defs>${scenery()}
 ${['ffe59f ffb765','95f7fa 43c6eb','efd5ff c3a4ff'].map((c,i)=>linear('track'+i,c)).join('')}
 </defs>
 ${cliffs(outline,w,h,random)}
 ${ponds.map(p=>place('pond',...p)).join('')}
 ${woods.map(p=>forest(...p)).join('')}
 ${rocks.map(([x,y])=>place('boulder',x,y,.7)+place('boulder',x-1.75,y+1,.42)+place('tuft',x+1.6,y,.77)).join('')}
 ${gems.map(p=>place('spires',...p)).join('')}
 <g fill="none" stroke-linecap="round">
  ${draw(allPaths,'#428dd44a',breadth+22,'transform="translate(1 7)"')}
  ${draw(allPaths,'#fff',breadth+18)}
  ${draw(allPaths,'#62acd5',breadth+5)}
  ${tracks.map((d,i)=>draw(d,completed[i]?'#4adbad':'url(#iq-track'+i+')',breadth)).join('')}
  ${draw(allPaths,'#fff',7,'stroke-dasharray="9 18"')}
 </g>
 <g transform="translate(${altar[0]*w/100} ${altar[1]*h/100})">
  ${oval(1,30,131,59,'url(#iq-shade)')}${oval(0,18,116,57,'#3176b7')}${oval(0,8,116,57,'#94dcf8')}
  ${oval(0,-1,111,54,'white')}${oval(0,-1,99,49,'url(#iq-quartz)')}${oval(0,-1,88,42,'#fff3c8')}
 </g>
 ${repeat(24,i=>`<g class="iq-flash" style="animation-delay:-${i*.33}s">${place('spark',Math.round(random()*100),Math.round(100*random()),.6+random()*.45)}</g>`)}
 </svg>`;
}

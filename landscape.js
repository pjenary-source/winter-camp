// Original layered landscape. One SVG scales with the stage, interactive pieces stay in HTML.
export const worlds=['雪松森林','冰川索道','极光小镇','星空之巅'];
const palette=[
 ['#168bed','#5edaff','#fffbd6','#76b9e5','#488cca','#217697','#155b79','#edfaff','#80c5ef','#f7ffff','#39badf'],
 ['#2263d8','#68ccfb','#ffdfba','#83a7e7','#477acf','#3565a2','#224384','#e6f6ff','#73acef','#eafaff','#27c7e6'],
 ['#172878','#5367c2','#ffb5b4','#6474c0','#4655a0','#38458b','#1e2c66','#cddaff','#7484d7','#b1c6ff','#6680e7'],
 ['#060b41','#24378a','#938bff','#415fa8','#223b80','#102855','#102047','#bed6ff','#6374be','#9fb7f5','#5675d5']
];
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
export function landscape(w){
 const [top,mid,haze,rock,shade,wood,dark,snow,ice,ground,water]=palette[w];
 let seed=619+w;
 const random=()=>((seed=48271*seed%2147483647)/2147483647);
 const gradient=(id,...colors)=>`<linearGradient id="${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
 const pine=(x,y,s)=>`<use href="#fir" transform="translate(${x} ${y}) scale(${s})"/>`;
 const mountain=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
 <path fill="url(#stone)" d="M-390 384L-162 174L-126 150L-46 46L-23 35L0 0L38 34L99 134L135 149L217 240L370 384Z"/>
 <path fill="${shade}" d="M0 0L38 34L99 134L135 149L217 240L370 384H90L54 248L84 245L14 111L35 115Z"/>
 <path fill="url(#powder)" d="M-234 240L-162 174L-126 150L-46 46L-23 35L0 0L38 34L99 134L135 149L217 240L103 176L91 193L32 122L23 145L-33 95L-71 173L-80 151L-166 232L-156 203Z"/>
 <path fill="${ice}" d="M0 0L38 34L99 134L135 149L217 240L103 176L91 193L32 122L23 145L4 93L24 103Z"/>
 <path fill="${snow}" opacity=".5" d="M-35 128L-77 245L-90 222L-185 327L-70 231L-68 263Z M123 200L160 260L139 247L185 339L114 232L153 255Z"/>
 </g>`;
 const windowAt=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-23" y="-24" rx="6" width="46" height="50" fill="#612e39"/><rect x="-18" y="-19" rx="3" width="36" height="40" fill="url(#lit)"/><path d="M0 -20V22M-20 1H20" stroke="#bc5927" stroke-width="4"/><rect x="-27" y="21" rx="6" width="54" height="10" fill="${snow}"/></g>`;
 const hut=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">
 <ellipse fill="${ice}" rx="196" ry="25" cy="0"/>
 <path fill="#9b4430" d="M-131 -2V-116L-38 -205L126 -118V0Z"/>
 <path fill="#cc6541" d="M-131 0V-110L-38 -195L48 -110V0Z"/>
 ${repeat(7,i=>`<path stroke="#7d302e" stroke-width="3" opacity=".42" d="M-131 ${-i*14}H126"/>`)}
 <rect x="50" y="-212" width="32" height="73" rx="4" fill="#813342"/><rect x="44" y="-220" rx="7" width="44" height="18" fill="${snow}"/>
 ${repeat(3,i=>`<circle class="smoke" style="animation-delay:-${i*2}s" cx="65" cy="-234" r="9" fill="white"/>`)}
 <path d="M-152 -109L-41 -209H55L154 -100H53L-42 -181L-145 -84Z" fill="#692936"/>
 <path d="M-41 -210H55L155 -124H56Z" fill="${ice}"/>
 <path d="M-154 -104L-42 -206L65 -108L153 -113L56 -209H-42" fill="none" stroke="url(#powder)" stroke-width="23" stroke-linejoin="round" stroke-linecap="round"/>
 <rect x="-65" y="-79" width="48" height="79" rx="8" fill="#572d3e"/><rect x="-58" y="-71" width="35" height="71" rx="6" fill="#107290"/><circle cx="-32" cy="-36" r="4" fill="#ffca65"/>
 ${windowAt(-100,-55)}${windowAt(14,-55)}${windowAt(90,-52)}
 <circle cx="-43" cy="-128" r="20" fill="url(#lit)" stroke="#612e39" stroke-width="7"/>
 <path d="M-43 -146V-109M-62 -127H-24" stroke="#7b3d30" stroke-width="4"/>
 <path d="M-145 0Q-51 -14 0 0Q55 -15 148 0" stroke="${snow}" stroke-width="11" fill="none" stroke-linecap="round"/>
 </g>`;
 const village=w===2?hut(240,515,.59)+hut(480,537,.72)+hut(1220,500,.61)+`<g transform="translate(1420,495)">
 <rect x="-44" y="-211" width="88" height="211" fill="#ef9762"/><path fill="#374792" d="M-58 -206L0 -360L58 -206Z"/><path fill="${snow}" d="M-58 -206L0 -360L-22 -206Z"/>
 <circle cy="-151" r="34" fill="#ffe594" stroke="#583456" stroke-width="7"/><path d="M0 -177V-151L13 -138" stroke="#583456" stroke-width="6" fill="none"/>${windowAt(0,-58)}</g>`:'';
 const dome=w===3?`<g transform="translate(1334 519)">
 <path d="M-156 0V-100A156 156 0 0 1 156 -100V0Z" fill="url(#powder)"/>
 <path d="M-132 -98A132 156 0 0 1 132 -98H90A90 156 0 0 0 -90 -98Z" fill="#6882bb"/>
 <path d="M-166 -90H166M-163 -7H163" stroke="#27376f" stroke-width="24"/>
 ${repeat(5,i=>windowAt(-120+i*60,-50))}
 <g transform="translate(-39 -153) rotate(-53)"><rect x="-42" y="-164" width="84" height="200" fill="#557fc3"/><rect x="-54" y="-178" width="108" height="32" rx="9" fill="#162662"/></g></g>`:'';
 return `<svg class="panorama" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><defs>
 ${gradient('sky',top,mid,haze)}${gradient('stone',shade,rock)}${gradient('powder',snow,ground,ice)}
 ${gradient('bank',ground,snow,ice)}${gradient('river',water,ice,water)}${gradient('lit','#ffad2f','#fff39c')}
 ${gradient('branch',wood,dark)}${gradient('sugar',snow,snow,ice)}
 <radialGradient id="sun"><stop stop-color="#ffffd0"/><stop offset=".28" stop-color="#fff8b1"/><stop offset=".31" stop-color="#fff3ba" stop-opacity=".6"/><stop offset="1" stop-color="#fff9d5" stop-opacity="0"/></radialGradient>
 <linearGradient id="glow" x2="0" y2="1"><stop stop-color="#13fbc5" stop-opacity="0"/><stop offset=".83" stop-color="#46fbd9" stop-opacity=".78"/><stop offset="1" stop-color="#eff9ff" stop-opacity="0"/></linearGradient>
 <g id="fir"><path d="M-11 0L-5 -128H6L11 0Z" fill="#63404b"/>
 ${repeat(5,i=>`<g transform="translate(0 ${-9-i*48}) scale(${1-i*.122} ${1-i*.062})">
 <path fill="url(#branch)" d="M0 -149Q-29 -83 -95 -36Q-117 -13 -60 -18Q-62 3 -13 -7Q1 7 20 -10Q59 0 61 -21Q117 -10 88 -43Q27 -97 0 -149Z"/>
 <path fill="url(#sugar)" d="M-86 -39Q-105 -43 -68 -74Q-35 -111 -8 -153Q2 -170 11 -148Q34 -104 75 -70Q104 -43 79 -43Q57 -39 38 -56Q47 -34 19 -39Q-6 -11 -24 -40Q-58 -30 -51 -54Q-81 -34 -86 -39Z"/>
 <path fill="${snow}" opacity=".9" d="M4 -154Q-33 -89 -72 -63Q-94 -51 -72 -52Q-43 -59 -15 -94L-31 -66Q-3 -76 4 -112Z"/>
 </g>`)}
 <ellipse cy="-6" rx="44" ry="11" fill="${snow}"/></g>
 <g id="cloud" fill="${snow}"><path d="M0 0Q-9 -29 52 -31C49 -81 105 -91 132 -64C145 -146 278 -137 284 -56Q325 -73 342 -29Q400 -24 395 0Z"/><ellipse cx="150" cy="3" rx="249" ry="6" opacity=".45"/></g>
 </defs>
 <rect width="1600" height="570" fill="url(#sky)"/>
 ${w<2?`<circle cx="${w?1230:327}" cy="172" r="158" fill="url(#sun)"/>`:`
 <path class="aurora" d="M-20 -180H1700V42C1184 438 1243 -52 758 199S363 47 -20 357Z" fill="url(#glow)"/>
 <circle cx="361" cy="158" r="49" fill="#fcf6dc"/>
 ${repeat(130,()=>`<circle fill="white" cx="${random()*1600}" cy="${random()*405}" r="${random()*1.9+.45}" opacity="${random()*.55+.4}"/>`)}`}
 <g class="clouds" opacity="${w>1?.14:.78}"><use href="#cloud" x="-133" y="244"/><use href="#cloud" transform="translate(370 231) scale(.65)"/><use href="#cloud" x="1310" y="213"/><use href="#cloud" transform="translate(920 182) scale(.48)"/></g>
 ${[[-20,213,1.1],[361,252,.96],[623,203,1],[912,194,1.18],[1495,196,1.34],[1160,121,1.21],[174,168,1.07]].map(([x,y,s])=>mountain(x,y-(w===1?52:0),s)).join('')}
 <path d="M0 320Q457 512 832 431T1600 280V630H0Z" fill="${shade}" opacity=".67"/>
 ${repeat(95,i=>{let x=i*18,y=495+Math.sin(x*.01)*24;return pine(x,y,.19+.26*random())})}
 <path d="M0 430Q487 554 930 460T1600 401V900H0Z" fill="url(#bank)"/>
 ${village+dome}
 ${w===1?`<path d="M0 480L0 281L100 147L144 327L238 230L252 478L1400 502L1435 266L1490 330L1588 128L1600 524Z" fill="#baf6ff"/><path fill="#5ea5df" d="M100 147L64 450L144 327L169 469L238 230L252 478L0 480ZM1490 330L1588 128L1553 371L1600 420L1441 457Z"/>`:''}
 <path d="M784 507C485 527 1429 582 933 628C340 686 790 720 150 909H1100C1394 696 805 746 1136 640C1451 546 721 525 854 507Z" fill="url(#river)"/>
 <path d="M790 511C535 539 1417 577 933 628C340 686 790 720 150 909M1100 909C1394 696 805 746 1136 640C1451 546 721 525 854 507" fill="none" stroke="${snow}" stroke-width="14"/>
 ${repeat(24,()=>`<ellipse cx="${random()*1600}" cy="${540+random()*355}" rx="${random()*49+6}" ry="3" fill="white" opacity=".53"/>`)}
 ${w===0?hut(1370,581,1.1):w===1?hut(305,531,.66):hut(203,546,.7)}
 <g fill="none" stroke="${dark}" stroke-width="4" opacity=".87"><path d="M-40 57Q359 342 732 359Q940 371 1135 325Q1330 266 1640 72"/></g>
 <g class="lift"><path d="M0 0V30" stroke="${dark}" stroke-width="7"/><rect x="-14" y="-5" width="28" height="9" rx="4" fill="${dark}"/><rect x="-43" y="26" width="86" height="69" rx="20" fill="#ec4d35" stroke="#a4333b" stroke-width="3"/><rect x="-38" y="36" rx="12" width="76" height="33" fill="#19395d"/><path d="M-31 62L-17 42H-5L-19 62M7 62L21 42H33L19 62Z" fill="#559cc9"/><path d="M0 32V74" stroke="#e34a35" stroke-width="6"/><rect x="-33" y="22" width="66" height="10" rx="5" fill="${snow}"/></g>
 ${pine(66,623,1.33)}${pine(215,614,.82)}${pine(300,601,.52)}${pine(1540,596,1.04)}
 <path d="M0 548Q165 660 478 675Q130 673 0 794ZM1600 532Q1418 641 1200 626Q1476 674 1600 750Z" fill="url(#powder)"/>
 <path d="M-40 640Q160 739 597 837L455 940H0ZM1610 634Q1360 640 844 914H1610Z" fill="url(#bank)"/>
 ${w===0?pine(-23,770,1.76)+pine(1582,737,1.48):pine(0,802,1.2)+pine(1595,790,1.2)}
 ${pine(1437,755,.62)}
 <path d="M0 727Q227 730 424 900H0ZM1600 709Q1342 763 1132 900H1600Z" fill="url(#bank)"/>
 <g transform="translate(1315 826) rotate(-9)">
 <path d="M0 0V-110M122 0V-110M244 0V-110" stroke="#80412e" stroke-width="22"/>
 <path d="M-24 -70H290M-24 -25H290" stroke="#c4703e" stroke-width="24"/>
 <path d="M-24 -87H290M-24 -42H290M-10 -111H10M112 -111H132M234 -111H254" stroke="${snow}" stroke-linecap="round" stroke-width="14"/>
 </g>
 <path d="M0 827Q280 804 471 900H0ZM1600 760Q1494 802 1349 816T1123 900H1600Z" fill="url(#bank)"/>
 </svg>`;
}

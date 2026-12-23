// The original lesson keeps its indices. A separate, saved list fills the remaining slots.
const fill=(question,answer,lesson,hint)=>({question,fill:String(answer).split('|'),lesson,hint});
const pick=(d,question,correct,wrong,lesson)=>{
 const choices=wrong.split('|'),key=(d*7+question.length)%3;
 choices.splice(key,0,correct);
 return {question,choices,key,lesson};
};
const pair=(skill,q,again)=>({skill,q,again});
const lines=str=>str.trim().split('\n').map(line=>line.trim().split('/'));
const spellings=lines(`
憧憬 chōng jǐng/沉浸 chén jìn/前景/前境/前面的景象，也比喻未来的情况
勘测 kān cè/攀登 pān dēng/震撼/震憾/撼有摇动的意思，憾指遗憾
澄碧 chéng bì/深邃 shēn suì/映衬/应衬/映有反照、衬托的意思
晶莹 jīng yíng/阴冷 yīn lěng/蜿蜒/婉蜒/两个虫字旁，原指蛇爬行的样子
凝神 níng shén/寂静 jì jìng/焦躁/焦燥/躁是不安，燥是缺水
痕迹 hén jì/横幅 héng fú/辨认/辩认/用眼分辨，用嘴争辩
缤纷 bīn fēn/奔腾 bēn téng/统计/统记/计指计算
倾听 qīng tīng/钦佩 qīn pèi/身临其境/身临其镜/境指所处的环境
琴弦 qín xián/清醒 qīng xǐng/琴键/琴健/按下的是琴上的部件
叮咛 dīng níng/临近 lín jìn/行程/行呈/程指路程
清冽 qīng liè/凛冽 lǐn liè/严峻/严竣/形势严峻，工程竣工
凶猛 xiōng měng/汹涌 xiōng yǒng/波涛/波滔/涛指大波浪
矜持 jīn chí/敬重 jìng zhòng/谦逊/谦训/逊有谦让的意思
身影 shēn yǐng/声音 shēng yīn/精确/精却/确表示准确
吟诵 yín sòng/迎接 yíng jiē/幽静/悠静/幽指僻静深远
严谨 yán jǐn/警惕 jǐng tì/微弱/徽弱/微有细小的意思
缝隙 fèng xì/针线 zhēn xiàn/修补/休补/修指整治使完好
尊敬 zūn jìng/尽情 jìn qíng/坚毅/艰毅/坚定有毅力，艰表示困难
审慎 shěn shèn/郑重 zhèng zhòng/署名/暑名/署有签写的意思
澎湃 péng pài/奔涌 bēn yǒng/源头/原头/河水的起点用三点水
兴奋 xīng fèn/兴致 xìng zhì/兴致勃勃/兴至勃勃/兴致就是兴趣
沉闷 chén mèn/怦然 pēng rán/忐忑不安/忐忑不按/安指内心安定
濒临 bīn lín/评定 píng dìng/迫在眉睫/迫在眉捷/睫毛就在眼前，比喻非常紧迫
沉重 chén zhòng/轻盈 qīng yíng/珍贵/真贵/珍指宝贵
成就 chéng jiù/陈述 chén shù/举例/举列/举出具体事例
阴晴 yīn qíng/倾盆 qīng pén/绵延/棉延/绵有连续不断的意思
振动 zhèn dòng/证明 zhèng míng/屏息凝神/屏息疑神/凝指集中注意
晨星 chén xīng/宁静 níng jìng/恍然大悟/晃然大悟/恍然形容忽然明白
`);
const texts=lines(`
“到周五，参加测试的队员中约八成合格。”哪项不能删而不改变精确程度？/约/合格|队员/约表示估计，去掉就成了确定比例。/“只有持票的学生可进场。”谁肯定不符合？/忘带票的学生/持票的六年级学生|持票的五年级学生/只有说明必要条件。
“风把窗子敲得咚咚响。”问修辞。/拟人/动作描写|环境描写/让风像人一样主动敲窗。/“风像一把刀。”按描写对象分类。/环境描写/比喻|心理描写/比喻说写法，环境说写什么。
“全场鸦雀无声。守门员咬紧了嘴唇。”镜头怎样移动？/从面到点/从点到面|从现在到过去/全场是面，一个具体人物是点。/“小满举起了手，接着全班的手都举了起来。”镜头如何移动？/从点到面/从面到点|倒叙/先写一人再写群体。
“他终于松开手里的票根。”哪个词暗示等得久？/终于/松开|票根/终于提示过程不短或不容易。/“车刚停稳，他便跳了下去。”哪组词写出动作紧接着发生？/刚、便/车、他|停稳、下去/换成过了一会儿，急切感就弱了。
“还没到放榜的日子，她已把查询网址抄了三遍。”问盼望的依据，最有力的是？/还没到日子就抄了三遍/知道查询网址|放榜有日期/把提前做和反复做连起来看。/哪句最能说明盼回信，而非收到信的喜悦？/他又摸了摸空信箱/他笑着拆信|他读完又读/空信箱说明还没等到。
“他只说了句‘没事’，却把袖口往下拉了拉。”哪项有证据？/他可能想遮住什么/他肯定受了伤|他一定在撒谎/动作支持一种可能，不能锁定原因。/“她把试卷翻扣在桌上。”仅凭这句能确定什么？/她把卷面朝下放/她没及格|她不想让人抄/区分看到的动作与推测的动机。
“须在开演前至少二十分钟入场。”九点半开演，最迟几点？/九点十分/九点十一分|九点二十分/至少含刚好二十分钟。/“限十人以内，含十人。”哪组刚好达到上限？/十人/九人|十一人/含十人意味着可以取到边界。
“他想，怎么只有我没收到？”直接写了什么？/心理/语言|神态/想引出心里的话。/“怎么只有我没收到？”他低声问。主要用了什么？/语言描写/心理描写|神态描写/问出声就是语言。
“山路曲折，路面平整。”最贴切的词是？/蜿蜒/崎岖|陡峭/看走向、平整度和坡度三个不同特点。/“小路笔直，路面高低不平。”最贴切的词是？/崎岖/蜿蜒|平坦/高低不平说的是路面。
“原定周一发书，现改至周三，登记日期不变。”能确定的是？/周三发书/周一登记|周三登记/变的是发书时间，没给登记日期。/“演出地点改为礼堂，彩排仍在操场。”去哪儿彩排？/操场/礼堂|还没确定/仍指保持原安排。
“月亮像一枚银币。”问这句写出了月亮的什么特点。/圆而明亮/比喻|景物描写/问特点要把银币与月亮的共同点说出来。/“湖面像镜子。”哪项回答了表达效果？/突出水面平静光洁/用了比喻|写的是湖面/把喻体的特点还给描写对象。
“门前是一条清澈见底的小溪。”哪个词不能替换清澈见底？/川流不息/清可见底|澄澈透明/川流不息常形容行人车辆接连不断。/哪个词最适合形容队员一个接一个进入窄门？/鱼贯而入/蜂拥而入|夺门而出/鱼贯强调有次序地逐个进入。
“这座桥长约三千米，相当于七个半标准跑道的长度。”后半句主要怎样帮助理解？/拿熟悉的长度作比较/按桥的类型分类|解释桥的名称/数字也能用于比较，注意问的是后半句。/“它约有一粒米那么大。”作者借什么帮读者想象？/熟悉事物的大小/事物的历史|物体的数量/米粒提供了大小的参照。
“哪怕风再大，他也要去。”去的决心如何？/不因风大改变/只在风大时去|已经去了/哪怕和也表示假设了困难仍坚持。/“除非雨停，否则不开船。”能推出什么？/雨不停就不开船/雨停了一定开船|只要开船必下雨/雨停是必要条件，还可能有其他条件。
`);

const idioms=lines(`
写文章删去多余的句子/精简/简陋/减少不必要的部分/设备少、条件差/简陋/精简
会议室里连翻书声都听得见/寂静/平静/听声音/心情终于恢复了/平静/寂静
山壁几乎垂直/陡峭/崎岖/看坡度/山道乱石遍地、凹凸不平/崎岖/陡峭
两人约好一起出发/同行/同业/看是否一起走/从事同一行业的人/同业/同路
翘首等候远行的亲人，快把眼睛望穿了/望眼欲穿/目不暇接/盼得久还是东西多/美景太多，眼睛都看不过来/目不暇接/望眼欲穿
反复思考一句话的含义/琢磨/打磨/着眼于思考/把粗糙的木板磨光/打磨/琢磨
只根据少数例子就给全体下结论/以偏概全/断章取义/看是扩大范围还是截取原话/只截取一句，曲解整段原意/断章取义/以偏概全
仿佛自己就在故事现场/身临其境/设身处地/一个强调感受逼真，一个强调换位/站在对方立场想问题/设身处地/身临其境
雾里只能勉强分辨出山的轮廓/隐约/依旧/看清晰程度/十年过去，老树仍像从前/依旧/隐约
确认时间后另行发出消息/通知/通告栏/看动作和发布位置/贴出公告的地方/通告栏/通知
聚精会神地听讲解/专注/专横/看注意力还是态度/独断，听不进别人意见/专横/专注
力量小得不值得一提/微不足道/举足轻重/不值得一提强调价值评价/强调可能性极小/微乎其微/十拿九稳
从容动听地把往事讲出来/娓娓道来/吞吞吐吐/着重从容动听还是连续不停/话像流水一样接连不断/滔滔不绝/欲言又止
反复比较两种办法的利弊/权衡/衡量尺寸/看比较的对象/用尺量出长短/测量/权衡
只记得家乡，人在异地思念故土/思乡/怀古/想的是故乡还是古人古事/登临古迹追想历史人物/怀古/思乡
庄严肃静的悼念现场/肃穆/僻静/庄重的气氛和偏远的位置不同/远离街市、少有人来/僻静/肃穆
做事不马虎，连极细小处也照顾到/一丝不苟/不拘小节/看是否在意细节/不在意生活中的小事/不拘小节/一丝不苟
遇到挫折仍然不动摇/坚定/坚硬/看对象是信念还是物体/石块很难被划破/坚硬/坚定
检查稿件并改正错别字/校对/校准/文字和仪器各有搭配/将仪器读数调到规定标准/校准/校对
看名称就想到它的含义/顾名思义/望文生义/有没有脱离语境误解/只按字面解释而弄错原意/望文生义/顾名思义
形容兴趣很浓/兴致勃勃/生机勃勃/看说的是人的兴致还是自然的活力/形容春天万物充满活力/生机勃勃/兴致勃勃
惦记结果，心神不定/忐忑不安/心平气和/留意是否强调恐惧/因害怕受罚而恐惧不安/惴惴不安/心安理得
情况紧急，一刻也不能等/刻不容缓/从容不迫/前者看时间紧迫，后者看态度镇静/遇事沉着、不慌张/从容不迫/刻不容缓
礼物虽小，却承载深情/礼轻情意重/无足轻重/看轻重分别指什么/毫不影响局面/无足轻重/礼轻情意重
话不多，却抓住了要害/言简意赅/言不及义/看内容是否扼要/说了半天，没有一句切中正题/言不及义/言简意赅
雨大得像把盆里的水倒下来/倾盆大雨/淅淅沥沥/看雨势和声音/形容小雨断续的声音/淅淅沥沥/倾盆大雨
兴奋得手舞足蹈/欣喜若狂/愁眉不展/前者突出程度，后者突出出乎意料/收到意想不到的好消息/喜出望外/忧心忡忡
忽然明白了原先想不通的事/恍然大悟/若有所思/看有没有想明白/好像正在思考什么/若有所思/恍然大悟
`);
function chinese(d){
 const [a,b]=spellings[d];
 function spell(entry){
  const [word,...pinyin]=entry.split(' ');
  return {word,pinyin,question:'给「'+word+'」完整注音，可省声调。',lesson:word+' · '+pinyin.join(' ')+'。逐字核对声母和韵尾。'};
 }
 const [x,y,z,rule,u,v,w]=idioms[d];
 const text=(i)=>pick(d,...texts[i%14].slice(i<14?0:4,i<14?4:8));
 const swapped=(d+13)%28;
 const fix=i=>{
   const [,,good,bad,reason]=spellings[i];
   return fill('校对「'+bad+'」，只写应换上的一个字。',[...good].find((a,j)=>a!==bad[j]),good+'。'+reason+'。','先想整词的意思，再核对形近字。');
 };
 const idx=[1,4,6,9,12,14,17,19,21,23,25,27].indexOf(d);
 const n=idx<0?([0,2,3,5,7,8,10,11,13,15,16,18,20,22,24,26].indexOf(d)+12):idx;
 const choose=(prompt,right,other)=>{
   const key=(prompt.length+d)%2;
   return {question:prompt+'。选出最贴切的一项。',choices:key?[other,right]:[right,other],key,lesson:rule+'。这里用“'+right+'”。',hint:'先找出句子最想强调的特点。'};
 };
 return [
  pair('独立注音',spell(a),spell(b)),
  pair('词义辨析',choose(x,y,z),choose(u,v,w)),
  pair('字形校对',fix(d),fix(swapped)),
  pair('审题与证据',text(n),text((n+14)%28))
 ];
}
function maths(d){
 const n=d+4,r=d%11+2,k=d%7+2;
 const q=(text,value,why,hint)=>fill(text+'（只填数）',value,why,hint);
 const base=[
 q('相册有 '+12*n+' 张照片，先删去总数的四分之一，再删去剩下的三分之一。第二次删几张？',3*n,'删后还有 '+9*n+' 张。第二次分的是这批照片。','第二次的分母 3 对应哪一批？'),
 q('图书打八折后又减 '+n+' 元，实付 '+7*n+' 元。原价几元？',10*n,'先加回立减的 '+n+' 元，得到原价的 80%。','倒推时先撤销哪一步？'),
 q('甲队植树 '+5*n+' 棵，比乙队多 25%。乙队植树几棵？',4*n,'乙是比较标准。甲相当于乙的 125%，所以除以 1.25。','“比谁多”就先把谁看成一整份。'),
 q('一卷布第一次剪去 '+2*n+' 米，又剪去余下的 40%，剩 '+3*n+' 米。原来几米？',7*n,'最后的数是第二次剪之前的 60%。先除以 0.6，再加回第一次剪的布。','剩下的米数是谁的 60%？'),
 q('运费从 '+10*n+' 元涨了 20%，又按新价降 20%。最后比原来少多少元？',+(0.4*n).toFixed(1),'先乘 1.2 再乘 0.8，只回到原价的 96%，少了原价的 4%。','两次 20% 分别是哪个价格的？')
 ];
 const ratio=[
 q('红蓝珠子数之比为 '+k+'∶'+(k+1)+'，蓝珠比红珠多 '+n+' 颗。两色共几颗？',(2*k+1)*n,'多出的一份就是 '+n+' 颗，合起来有 '+(2*k+1)+' 份。','多出来的量对应几份？'),
 q('茶和奶按 2∶3 混合，共 '+5*n+' 毫升。要调成 1∶2，需再加几毫升奶？',n,'茶不变，新配方化成 2∶4，只需补一份奶。','什么量没有增加？'),
 q('合唱团男生占全团的 3/8，女生有 '+5*n+' 人。男生几人？',3*n,'全团分成八份，女生占五份。先除以 5 再乘 3。','女生占全团的几分之几？'),
 q('两个同样重的袋子各装 '+12*n+' 克糖和盐的混合物，糖盐比分别是 1∶2 和 1∶3。两袋的糖相差几克？',n,'总量相同。糖各占 1/3 和 1/4，相差总量的 1/12。','每袋质量是糖和盐的总和。'),
 q('两组原有队员人数比 5∶3，总计 '+8*n+' 人。从第一组调几人到第二组，两组恰好一样多？',n,'每组最后各占四份，第一组转出一份。','两组之间的差会缩小调动人数的几倍？')
 ];
 const shape=[
 q('直径 '+2*r+' 米的半圆花坛，连直边都要围栏。围栏长几米？π 取 3.14。',+(5.14*r).toFixed(2),'弧长是 π×半径，再加上一条直径。','沿边走一圈，回到起点还差哪条线？'),
 q('两个圆的面积分别是 '+r*r+' 和 '+(r+1)**2+' 平方厘米，小圆和大圆的周长比化成最简整数比，前项是几？',r,'面积比是半径比的平方。周长比和半径比都是 '+r+'∶'+(r+1)+'。','想一想两个面积数分别是谁的平方。'),
 q('纸板长 '+(5*k+2)+'、宽 '+(5*r+1)+' 厘米。直径 5 厘米的圆，横竖对齐排整行整列，最多剪几个？',k*r,'长边排 '+k+' 个，宽边排 '+r+' 行。零头不能拼成完整一行。','先分开看两条边各能放下几个直径。'),
 q('一个圆的半径由 '+r+' 增至 '+(2+d%2)*r+' 厘米。面积比原来增加了百分之几？只填百分号前的数。',d%2?800:300,'半径变成原来的 '+(2+d%2)+' 倍，面积要乘两次这个倍数。再减去原来的 100%。','“增加了”和“变成了”差一个原来的量。'),
 q('正方形内画一个最大的圆。正方形周长 '+8*r+' 厘米，圆的面积是几平方厘米？π 取 3.14。',+(3.14*r*r).toFixed(2),'边长等于圆的直径，周长除以 8 得半径 '+r+'。','边长对应半径还是直径？')
 ];
 const eq=[
 q('每辆车坐 '+k+' 人还剩 '+n+' 人没上车，每辆多坐 2 人则空 '+n+' 个座位。共有几辆车？',n,'座位总差是未上车人数加空位数，再除以每辆多出的 2 个。','从缺座到空座跨过了刚好坐满。'),
 q('计划每天做 '+n+' 件，做 12 天。实际提前 2 天做完，平均每天多做几件？',+(n*.2).toFixed(1),'总量不变，实际只用十天。每天多做 2 天的计划量除以 10。','总量除以实际天数后还要和谁比？'),
 q('一段路每分钟走 60 米需 '+2*n+' 分钟。改为每分钟 80 米，少用几分钟？',n/2,'路程不变，时间变成原来的 3/4，少了原时间的 1/4。','问的是节省的时间。'),
 q('一张票 '+(k+3)+' 元，有 '+((k+3)*n+2)+' 元，还要留 3 元坐车。最多买几张？',n-1,'先扣车费，离买 '+n+' 张还差 1 元。不能四舍五入。','试买相邻的两种张数，检查够不够坐车。'),
 q('每个纸箱放 '+(k+4)+' 瓶。装完 '+((k+4)*n+1)+' 瓶水至少要几个箱子？',n+1,'余下一瓶也得有箱子装。','商的余数对应什么？')
 ];
 return [base,ratio,shape,eq].map((a,i)=>{
  const j=(d+i)%a.length;
  return pair(['分数与整体','比与分配','圆与图形','数量关系'][i],a[j],a[(j+2)%a.length]);
 });
}
const actions=lines(`
draw/draws/drawing/drew/a map
make/makes/making/made/a kite
take/takes/taking/took/photos
write/writes/writing/wrote/a report
feed/feeds/feeding/fed/the birds
clean/cleans/cleaning/cleaned/the windows
ride/rides/riding/rode/a bike
plan/plans/planning/planned/a trip
carry/carries/carrying/carried/a box
wash/washes/washing/washed/the car
build/builds/building/built/a model
fly/flies/flying/flew/a kite
send/sends/sending/sent/a postcard
choose/chooses/choosing/chose/a book
plant/plants/planting/planted/trees
find/finds/finding/found/new clues
paint/paints/painting/painted/the fence
buy/buys/buying/bought/flowers
sing/sings/singing/sang/a song
teach/teaches/teaching/taught/English
run/runs/running/ran/a race
drink/drinks/drinking/drank/some tea
watch/watches/watching/watched/a film
study/studies/studying/studied/the stars
play/plays/playing/played/chess
swim/swims/swimming/swam/in the lake
bring/brings/bringing/brought/a camera
tell/tells/telling/told/a story
`);
const phrases=lines(`
arrive ___ the station/at/arrive ___ Beijing/in/到站是具体地点，城市用 in
go ___ a school trip/on/go ___ the library/to/参加一次旅行与去某地
___ the morning/in/___ Friday morning/on/泛指早晨与具体某天的早晨
talk ___ the weather（谈论）/about/talk ___ a friend（交谈）/to|with/话题与交谈对象
listen ___ the news/to/look ___ the picture（看）/at/把动作和介词整组记
be good ___ drawing（擅长）/at/be good ___ your eyes（有益）/for/擅长与对谁有好处
travel ___ train（乘火车）/by/travel ___ foot/on/交通工具与步行
___ noon/at/___ Monday afternoon/on/时刻与具体某天的下午
get a gift ___ Mum（来自）/from/send a gift ___ Mum/to/来源与接收方
be late ___ class/for/be ready ___ school/for/后面接事情，连成一组读
go ___ an outing/on/go ___ the zoo/to/参加一次活动与目的地
wait ___ the bus/for/get ___ the bus（上车）/on/等车和上车
write a letter ___ Ben（收信人）/to/hear ___ Ben（收到来信）/from/看信件传递方向
___ the evening of May 2/on/___ the evening/in/具体某天与泛指
look ___ a lost key（寻找）/for/look ___ a baby（照顾）/after/同一动词，介词改变意思
lend a pen ___ Tom/to/borrow a pen ___ Tom/from/借给与借入
be interested ___ music/in/be excited ___ the show（对演出感到兴奋）/about/形容词和介词整组记
___ New Year’s Day/on/___ midnight/at/日期与时刻
go ___ bike（骑车）/by/get ___ the bike（下车）/off/出行方式和下车动作
ask ___ help（求助）/for/thank him ___ his help/for/请求的事与致谢缘由
___ winter/in/___ a snowy night/on/季节与具体的一个夜晚
stop ___ the gate（在门口）/at/walk ___ the gate（穿过）/through/地点与路径
a photo ___ my cousins（照片上是他们）/of/a photo ___ my cousins（送给他们）/for/照片内容和赠送对象
work ___ a nurse（担任）/as/work ___ a team project（从事）/on/身份与任务
be made ___ wood（看得出木材）/of/be made ___ China（产地）/in/材料与地点
___ half past seven/at/___ a cold morning/on/时刻与具体的早晨
play ___ our team（代表）/for/play ___ our team（与我们对抗）/against/看代表哪方
go ___ a two-day tour/on/go ___ the museum/to/活动和目的地
`);
const timeNames=['一般现在时','现在进行时','一般过去时','一般将来时'];
export const guide=[
 ['平时做','Mia feeds the cats every day.','每天的习惯。Mia 是一个人，用 feeds。换成 They 就用 feed。','Does Mia feed the cats?','Does 已经管了单数，feed 用原形。否定用 doesn’t feed。'],
 ['正在做','Look! Mia is feeding the cats.','镜头里还在喂。先选 am、is、are，再给动作加 ing。别漏掉 is。','Is Mia feeding the cats?','把 is 提到前面。否定用 isn’t feeding。I 在做用 am，They 在做用 are。'],
 ['过去做了','Mia fed the cats yesterday.','昨天已经喂过了。feed 变 fed，和 play 变 played 的规则不同。','Did Mia feed the cats?','Did 已标出过去，后面用原形。否定用 didn’t feed。表示过去的状态时，is 和 are 换成 was 和 were。'],
 ['将要做','Mia will feed the cats tonight.','她答应今晚来喂。will 后接原形。说事先的打算，也可以用 Mia is going to feed the cats.','Will Mia feed the cats?','提问把 will 提前，否定用 won’t feed。用计划句提问时说 Is Mia going to feed the cats?']
];
export function guideHTML(){
 return '<details class="time-guide"><summary>时态放映室 · 同一件事，四种时间</summary><p>小猫等开饭。先想画面发生在什么时候，再看谁、什么动作。</p>'+guide.map(([scene,line,tip,ask,note],i)=>'<details><summary>'+scene+' · '+timeNames[i]+'</summary><b>'+line+'</b><p>'+tip+'</p><b>'+ask+'</b><p>'+note+'</p></details>').join('')+'<p>比较 Mia is feeding the cats. 和 Mia is going to feed the cats. 前一句已经在喂，后一句是打算喂。单看 ing 猜不出时间。</p></details>';
}
const heads=['The girl with two dogs','The boys in my class','One of my friends','The twins near the lake','The leader of the campers','The players on the bus','The owner of these shops','The children in this group'];
function verb(i,t,plural,form){
 const [base,s,ing,past,obj]=actions[i%28],who=plural?'They':'Mia',be=plural?'are':'is',does=plural?'Do':'Does';
 const ans=[plural?base:s,be+' '+ing,past,'will '+base];
 const tips=[plural?'They 是复数，动词用原形。':'Mia 可以换成 she，习惯动作要用第三人称单数。','动作正在进行，需要 '+be+' 和 '+ing+' 两部分。','事情已发生，'+base+' 的过去式是 '+past+'。','表示将来，will 后接原形。'];
 const hint='先判断事情是在反复发生、正在进行、已经发生，还是将要发生。再看空格前有没有帮忙的词。';
 const when=['every weekend','right now','yesterday','tomorrow'][t];
 const scene=who+' ___ '+obj+' '+when+'. ('+base+')';
 if(form===1){
  const aux=[does,plural?'Are':'Is','Did','Will'][t];
  return fill('补全问句，两个空的答案用空格隔开。___ '+(plural?'they':'Mia')+' ___ '+obj+' '+when+'? ('+base+')'+(t===3?' 用 will 提问。':''),aux+' '+(t===1?ing:base),aux+(t===1?' 提到前面，后面仍要用 '+ing+'。':' 负责提问，后面用原形 '+base+'。'),hint);
 }
 if(form===2&&t===3)return fill('已有计划。'+scene+' 用 be going to 补完整。',be+' going to '+base,'计划还没实行，'+be+' going to 后用原形 '+base+'。',hint);
 if(form===2){
  const aux=[plural?'do':'does',be,'did'][t],v=t===1?ing:base;
  return fill('改成否定，填空，使用完整形式。'+scene,aux+' not '+v,'先放 '+aux+' not，再放 '+v+'。'+(t===1?'进行时仍保留 ing。':'动作词用原形。'),hint);
 }
 const q=fill(scene+(t===3?' 用 will 表达承诺。':''),ans[t],tips[t],hint);
 q.time=t;
 q.clues={[ing]:'只有 ing 还不够。要说明正在做，前面得有和主语相配的 be。',[past]:tips[t],[base]:tips[t]};
 return q;
}
// Later checks deliberately omit the usual time words or place them in a different clause.
const contrast={
  2:['扮演记者，补全两张照片的说明。平时是 Mia 拍照，今天按快门的却是 Ben。Mia usually ___ photos, but look! Ben ___ photos. (take，依次填，用空格隔开)','takes is taking','习惯和眼前的动作同时出现，第一空看 Mia，第二空先找 Ben 对应的 is。'],
  6:['教练找不到 Mia。你正看着她绕操场骑车，想告诉教练她此刻在哪儿。She ___ a bike on the track. (ride)','is riding','正在眼前发生。she 用 is，ride 去掉 e 再加 ing。'],
  8:['They usually carry the boxes together. 今天只见 Mia 一人在搬。Look! Mia ___ the boxes alone. (carry)','is carrying','第一句是惯例，镜头已经转到今天的现场。carry 加 ing 保留 y。'],
  9:['I wash the car on Sundays. 上周日下雨，我没有洗。Last Sunday I ___ the car. (wash，用完整否定形式)','did not wash','习惯也有例外。回忆上周日用 did not，后面用 wash。'],
  12:['小记者：“你刚才说昨晚写好明天的邀请函了。你现在在做什么？” Mia 回答她正在寄邀请函。I ___ the invitations for tomorrow’s party. (send)','am sending','明天是聚会时间。问的是寄信动作，此刻正在寄，I 用 am。'],
  14:['把日记改成社团的固定安排。Last Friday, Mia planted trees. → Every Friday, Mia ___ trees. (plant)','plants','改写后描述每周惯例。去掉过去式，再看主语 Mia。'],
  17:['同伴问的是眼前的动作。What are the girls doing? They ___ flowers for tomorrow’s show. (buy)','are buying','tomorrow’s 修饰 show。买花正在进行，复数用 are。'],
  18:['节目单已经订好了，Mia 明天打算唱一首歌。Mia ___ a song tomorrow. (sing，用 be going to)','is going to sing','计划还没有执行。Mia 用 is，going to 后接 sing。现在正在唱才是 is singing。'],
  19:['Ben taught English last year. 现在这份工作成了两个人的日常。Ben and Mia ___ English at this school. (teach，写平时的情况)','teach','从过去转到现在，主语也从一人变成两人。两人用动词原形。'],
  20:['听到体育场欢呼，你正同步播报 Mia 的动作。She ___ a race. (run)','is running','没有 now 也可以从现场直播判断正在进行。run 双写 n 再加 ing。'],
  21:['“茶还是牛奶？”你当场作决定。I ___ some tea, please. (have，用 will)','will have','说话这一刻作出的决定可以用 will 加动词原形。'],
  22:['票根日期是昨天。Mia 的日记里写着 We arrived late but still ___ the whole film. (watch)','watched','arrived 把两个动作放在同一次过去的经历里，watch 也要变。'],
  24:['小记者误写成 Mia is playing chess every Sunday. 本意是介绍她一直保持的习惯。改写画面说明。Mia ___ chess every Sunday. (play)','plays','此处介绍稳定的习惯。Mia 是一个人，一般现在时要用 plays。'],
  25:['他们已经订了泳池，打算下周六训练。They ___ in the pool next Saturday. (swim，用 be going to)','are going to swim','说预先安排的打算。They 配 are，going to 后接原形。'],
  27:['电台正在回顾昨晚的篝火晚会。The lights went out. Mia ___ a story in the dark. (tell)','told','时间藏在上一句里。went 标出回忆场景，tell 对应 told。']
};
function english(d){
 const t=[1,0,3,2,3,1,0,3,1,0,2,3,1,2,0,3,2,1,3,0,1,3,2,0,1,3,0,2][d];
 const [a,b,c,e,why]=phrases[d];
 const prep=(x,y)=>fill('填一个介词。'+x,y,x.replace('___',y.split('|')[0])+'。'+why+'。','看看后面接的是什么，再回想整组搭配。');
 const split=(i)=>{
  const [base,s,,,obj]=actions[i%28],h=heads[i%8],head=h.split(' ')[1];
  const key=i%8===2?'One':head;
  return {opposite:i%2?s:base,...fill(h+' usually ___ '+obj+'. ('+base+')',i%2?base:s,'先遮住修饰语。'+key+' 可以换成 '+(i%2?'they，动词用原形。':'he 或 she，动词用第三人称单数。'),'遮住说明位置或所属的短语，再找是谁在做。')};
 };
 const [base,,,past,obj]=actions[(d+7)%28];
 const story=pick(d,'一句话里提到了两个时间。Mia is making plans for tomorrow. 她什么时候在制订计划？','说话的此刻','明天|昨天','is making 说明现在正在做，tomorrow 说的是计划的内容。');
 const question=pick(d,'I '+past+' '+obj+' last Sunday. 如果只想问做了什么，哪句合适？','What did you do last Sunday?','Did you '+base+' '+obj+' last Sunday?|When did you '+base+' '+obj+'?','问动作本身用 What did you do，动作已知才问时间或是否做过。');
 return [
  pair('时态判断',contrast[d]?fill(...contrast[d],'看问题问的是哪个动作。时间词修饰的是动作，还是后面的活动名称？'):verb(d,t,!!(d%2),d%5===3?2:0),verb(d+5,({2:1,6:1,9:2,24:0})[d]??t,!(d%2),[9,18,25].includes(d)?2:0)),
  pair('问句与否定',verb(d+3,(t+2)%4,!(d%2),d%3===1?2:1),verb(d+11,(t+2)%4,!!(d%2),1)),
  pair('主干与修饰',split(d),split(d+9)),
  pair('介词搭配',prep(a,b),prep(c,e)),
  pair('问答意图',d===7?story:question,verb(d+9,2,false,1))
 ];
}
export function optionsFor(day,s){return [chinese,maths,english][s](day)}
export function covered(task){
 return task.steps?.length??1;
}
// Plan by skill, freeze only the selected indices in the synced attempt, never the answer key.
export function plan(day,s,task,history=[]){
 const bank=optionsFor(day,s);
 const topic=task.topic||task.skill;
 const overlap={
  '语境注音':0,'词义与语境':1,'分数与整体':0,'比与分配':1,'图形关系':2,'方程与验算':3,
  '动词与时间':0,'介词与搭配':3,'句子结构':2,'单词变形':0,'问答与阅读':4
 }[topic];
 const order=s===0?(overlap===0?[1,2,0]:overlap===1?[0,2,1]:[0,1,2,3])
   :s===1?[0,1,2,3].map(i=>(i+day)%4)
   :[[0,3,2,1],[1,2,3,0],[0,2,3,1],[0,3,1,2],[0,3,1,2],[1,0,3,2],[0,1,2,3]][day%7];
 if(s===2&&day===7)order.unshift(4);
 // Reserve one slot for spaced recall of a recently missed skill.
 const due=history.find(i=>i>=0&&i<bank.length&&i!==overlap);
 const preferred=order.filter(i=>i!==overlap);
 if(s===2&&[0,4,7,12,17,22,27].includes(day))preferred.unshift(day===7?4:0);
 if(due!=null)preferred.splice(covered(task)===4?0:1,0,due);
 return [...new Set([...preferred,...order,...bank.keys()])].slice(0,5-covered(task));
}

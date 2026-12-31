// Indexed by the printed day and the original step, so a miss stays on its skill.
const choice=(question,options,key,lesson)=>({question,choices:options.split('|'),key,lesson});
const fill=(question,answer,lesson)=>({question,fill:String(answer).split('|'),lesson});
const spell=(word,pinyin,context,lesson)=>({word,pinyin:pinyin.split(' '),question:context+' 给「'+word+'」注音。',lesson});
const chinese={
  2:[choice('“约七成的展品来自民间，其中一枚铜印只有指甲盖大。”哪项解说最严谨？','恰好七成，用举例子突出来源广|大约七成，把铜印和指甲盖比较突出小巧|超过七成，列数字突出铜印年代久远',1,'约保留了估计范围，指甲盖是用来比较大小的熟悉事物。')],
  3:[
    choice('一段路几乎笔直却布满坑洼，另一段路光滑平坦却绕山盘旋。分别突出什么特点？','崎岖、蜿蜒|陡峭、崎岖|蜿蜒、平缓',0,'把路面、走向、坡度分开。坑洼说路面，盘旋说走向。'),
    choice('原桥封闭。甲从小道继续去村口，乙沿来路退回山庄。该怎样记？','甲折返，乙撤离|甲绕道，乙折返|甲返回，乙绕道',1,'看终点。换路继续到目的地是绕道，沿原路返回是折返。'),
    choice('记录“栈道很窄，登顶比走大路省十分钟”。哪句仍需另找证据？','走大路费时较多|栈道节约时间|栈道的坡度更陡',2,'时间与宽度都有记录，坡度需要另测。')],
  5:[choice('①她又刷了一次还空着的成绩栏。②成绩公布了，她急着算总分。③老师开始发奖。哪处最能表现“盼成绩公布”？','②，急着算分|①，还空着却反复查看|③，发奖是最终结果',1,'先定时间界线。盼公布发生在看到分数之前。')],
  7:[choice('“受访的五十位读者中，六成读过这本书。”哪一条标题没有扩大范围？','全校六成读过|已有六十人读过|受访读者中三十人读过',2,'分母是受访的五十人，50 × 60% = 30。')],
  9:[
    choice('舞台的帷（ ）落下，天色已近黄（ ），孩子们仍仰（ ）演员。','幕、暮、慕|暮、幕、慕|幕、慕、暮',0,'幕是布，暮指时间，慕表达心情。'),
    choice('资料条理清（ ），大家继续分（ ）这场（ ）沥的小雨。','析、晰、淅|晰、析、淅|晰、淅、析',1,'清晰看得清，分析条分缕析，淅沥写雨声。'),
    choice('哪一句用字和搭配都准确？','薄雾笼罩着静寂的山谷。|薄雾笼照着静寂的山谷。|薄雾笼罩着寂静的喧哗。',0,'笼罩的罩指覆盖。寂静与喧哗语意冲突。')],
  10:[choice('练习改到西馆，九点开场，队员须提前一刻钟到，鼓槌自备。哪条提醒准确？','九点到西馆领鼓槌|最晚八点四十五到西馆，带鼓槌|八点四十五到原馆，带鼓槌',1,'把开场时刻减去十五分钟，再查改到哪里、谁准备器材。')],
  12:[
    choice('“小小的种子，在整片沙漠里微不足道，却能固定身边的沙。”哪句改写最准确？','种子没有价值|种子虽小，仍有作用|种子数量极多',1,'却连接两层意思，渺小和有用可以同时成立。'),
    choice('“队员们鱼贯登船。”换成哪一项会丢掉最重要的特点？','一个接一个登船|排成一列依次登船|争先恐后涌上船',2,'鱼贯强调按次序逐个进入。'),
    choice('“他外表单薄，做事却很有毅力。”哪一项替换后和后半句矛盾？','身材瘦弱|做事总是半途而废|个头不高',1,'能否坚持和外形是两回事。半途而废与有毅力矛盾。')],
  13:[choice('“人群齐声欢呼。小远默默捡起跑道上的号码布，抚平折痕，递给最后一名。”若删第二句会失去什么？','全场气氛的描写|比赛地点的信息|从群体转到个人，表现对落后者的关心',2,'欢呼写面，连续的细小动作写点，后者让关心看得见。')],
  15:[choice('甲诗“举头望明月，低头思故乡”，乙诗“深林人不知，明月来相照”。哪项有两边的诗句作证？','甲借月思乡，乙把月写成陪伴自己的伙伴|两人都直说思乡|甲重在赏月的喜悦，乙重在赶路的急切',0,'分别抓住思故乡和来相照，月亮在两首诗里承担不同作用。')],
  16:[
    choice('湖上无风，水面（ ）；追悼会上，气氛（ ）。','寂静、平静|平静、肃穆|肃穆、宁静',1,'水面看起伏，仪式还要表现庄重。'),
    choice('远山在云里时隐时现，枝上露珠眼看就要滴下。最贴切的一组是？','若隐若现、摇摇欲坠|若有若无、纹丝不动|清晰可见、晶莹剔透',0,'一处突出可见程度，一处突出即将掉落的状态。'),
    choice('只看到“海面上隐约有灯光”，能确定哪一点？','灯在一艘船上|有人发出求救信号|看得见灯光，但不清楚',2,'隐约只说明可见程度，来源和意图都需要更多线索。')],
  18:[choice('“我嫌爷爷每晚检查窗扣太烦。台风过后，隔壁窗户碎了。我拿起螺丝刀，挨个去试窗扣。”最后的动作说明什么？','想起了开窗通风|由嫌烦变为理解并照着做|依然嫌烦，想卸下窗扣',1,'前面的态度、台风的结果和结尾模仿的动作构成一条变化线。')],
  19:[
    choice('选出主语明确的一句。','通过观察，使我懂得了耐心。|观察让我懂得了耐心的重要性。|经过观察，使我们增加了耐心的习惯。',1,'把通过或使去掉一个，让句子明确谁做什么。'),
    choice('“我耳边又响起他鼓励的眼神。”怎样改能保留视觉细节？','眼前又浮现出他鼓励的眼神。|耳边又浮现他鼓励的话。|眼前又响起他的声音。',0,'用眼前、浮现与眼神搭配。'),
    choice('①发布定稿 ②确定调查主题 ③根据统计结果撰稿 ④发放并收回问卷。合理顺序是？','②③④①|④②③①|②④③①',2,'先定主题，再收数据，拿到结果才能写稿并发布。')],
  20:[choice('“石桥在村东。村西木桥的名字据说来自一个传说。”哪句展板文字准确？','村东木桥因传说得名|村西木桥可能因传说得名|两桥肯定因同一传说得名',1,'木桥在村西，据说保留了不确定性。')],
  21:[
    spell('勉强','miǎn qiǎng','他勉强把箱子抬了起来。','表示能力刚好够，强读 qiǎng。'),
    choice('“爱好广泛，好事成双。”两个好依次怎么读？','hǎo、hào|hào、hào|hào、hǎo',2,'喜爱读 hào，美好读 hǎo。'),
    spell('哽咽','gěng yè','她声音哽咽，说不出话来。','声音堵住时咽读 yè，吞咽的咽才读 yàn。')],
  22:[choice('“小凯摸了摸包里的车票，又拨了两次搭档的电话，始终没进站。”哪项推断证据更充分？','他担心搭档还没到，因为反复打电话又在等|他讨厌坐车，因为手里有车票|他已经退票，因为没有进站',0,'把两个动作放在一起解释，退票和讨厌坐车都没有直接依据。')],
  24:[choice('标题《沉甸甸的纸船》比《纸船》多了什么？文中纸船载满同学写给病中伙伴的祝福。','说明纸船用料格外厚|说明纸船快要沉没|用轻的纸和重的情意形成反差',2,'先看物体本身，再找承载的感情。')],
  25:[
    choice('“岩石按成因分三类，花岗岩就是岩浆岩的一种。”主要方法依次是？','举例子、打比方|分类别、举例子|作比较、列数字',1,'先按标准分组，再给出组内实例。'),
    choice('“同样的一箱货，旧车耗油八升，新车耗油五升。”哪项分析更完整？','用数字对比相同任务的油耗，突出新车省油|只举例说明新车装货多|用比喻突出新车速度快',0,'两组数共用一个条件，比较才有意义。'),
    choice('哪句主要用了分类别？','桥长三百米。|有些桥像彩虹。|按用途，桥可分为公路桥、铁路桥等。',2,'留意划分的标准以及对应类别。')],
  26:[choice('“同一阵雷声，晒谷的奶奶抓起竹耙，盼雨的弟弟却冲到院里伸开手。”雷声重复出现有什么作用？','说明雷声一定很大|用同一件事衬出两人不同的心情|交代两人不在同一个地方',1,'同样的天气变化对两个人意义不同，从动作能读出反差。')],
  28:[choice('爷爷每天替巷里人点灯。结尾写“我接过了火柴盒”。哪项说清了明写和暗示？','明写接过火柴盒，暗示可能接续爷爷的工作|明写我从此每天点灯|明写爷爷永远离开了巷子',0,'接过是文字事实，将来会怎样是根据前文推测的。')],
};

const math={
  1:[fill('无人艇满电 30 格，先用 10 格。测绘要用余电的一半，返航要留 9 格。测绘后比返航要求多几格？',1,'先把余下 20 格当整体。测绘后剩 10 格，10－9＝1。')],
  4:[
    fill('羽绒服打七五折后少付 65 元。标签上的原价是多少元？',260,'少付的占原价 25%，原价是 65 ÷ 0.25。'),
    fill('买帐篷先打九折，再用 27 元券，实付 243 元。原价多少元？',300,'先还原券前的 270 元，再除以 0.9。')],
  6:[
    fill('四枚同样的圆片排成一排相切，半径 1.5 厘米。正方形纸板的边长等于这一排的总宽。面积多少平方厘米？',144,'每枚宽一个直径，四个直径共 12 厘米，再平方。'),
    fill('边长 8 厘米的正方形中，放四个半径 2 厘米的圆，按两行两列相切排列。空白面积多少平方厘米？π 取 3.14。',13.76,'从 64 平方厘米中减去 4 × 3.14 × 2²。')],
  7:[fill('相机还可存 240 张。上午拍了 60 张，下午拍掉剩余容量的 1/3。晚上再拍 115 张后还可存几张？',5,'下午开始时剩 180 个位置，用了 60，最后 120－115＝5。')],
  10:[fill('书包 160 元。甲店先减 20 元再打八折，乙店先打八折再减 20 元。甲店比乙店贵多少元？',4,'甲是 140 × 0.8＝112，乙是 128－20＝108。')],
  11:[
    fill('7/8 − x = 5/12。求 x，写最简分数。','11/24','减数等于被减数减差。通分成二十四分之二十一减二十四分之十。'),
    fill('解 (x − 1/3) ÷ (2/5) = 5/8，写最简分数。','7/12','括号里是 5/8 × 2/5＝1/4，再加 1/3。')],
  13:[fill('今年参观人数比去年多 25%，多出的 90 人占今年人数的 20%。今年有多少人？',450,'90 人对应今年的 20%，所以今年是 450 人。去年 360 人，增加 90 人也符合 25%。')],
  14:[fill('甲、乙、丙分绳，甲占总长的 1/4，乙与丙之比为 2∶3。总长 80 米，乙分几米？',24,'剩下的 60 米才是乙丙合计，乙占这部分的 2/5。')],
  15:[
    fill('圆形水池面积为 78.5 平方米，沿池边留出 1.4 米的通道，其余围栏长几米？π 取 3.14。',30,'半径的平方是 25，半径为 5。周长 31.4 米，减去通道。'),
    fill('半径 4 米的圆池外修一圈宽 2 米的小路。小路面积多少平方米？π 取 3.14。',62.8,'外半径 6 米，内半径 4 米。两圆面积差是 3.14 × (36－16)。')],
  16:[
    fill('长 18 米、宽 6 米的长方形，两条短边各向外接一个半圆。沿外边线走一圈多少米？π 取 3.14。',54.84,'短边在内部。外圈是两条长边加一个直径 6 米的圆周。'),
    fill('长 20 米、宽 8 米的球场两条短边各外接半圆。长方形部分的 1/4 已铺好，还需铺多少平方米？π 取 3.14。',170.24,'还需铺长方形的 3/4，加半径 4 米的整圆。')],
  17:[fill('圆形花台的灯带每米 6 元，恰好围一圈用了 113.04 元。花台半径几米？π 取 3.14。',3,'总价除以单价得周长 18.84 米，再除以 2π。')],
  18:[
    fill('硬盘有 240 GB 文件，先删掉 1/4，再把余下的压缩，体积比压缩前小 40%。现在有多少 GB？',108,'删后 180 GB。小 40% 表示留下 60%，即 108 GB。'),
    fill('先删去总文件的 25%，再把余下的压缩到原来余量的 40%，得到 54 GB。最初有多少 GB？',180,'54 ÷ 40%＝135，135 ÷ 75%＝180。')],
  19:[
    fill('半圆展台沿弧和直径围一周共 30.84 米。求直径，π 取 3.14。',12,'围栏长等于直径的 1.57 倍加一条直径，所以除以 2.57。'),
    fill('半圆花坛沿弧线和直径共长 25.7 米。铺草每平方米 8 元，总价多少元？π 取 3.14。',314,'直径 10 米，半径 5 米。面积 39.25 平方米，乘 8。')],
  20:[
    fill('小车先出发 12 分钟，每分钟行 150 米。摩托从同地同向追赶，每分钟行 210 米。摩托几分钟追上？',30,'先算领先的 1800 米，再除以每分钟缩短的 60 米。'),
    fill('两队相距 4.8 千米，同时相向而行，每分钟各走 110 米和 90 米。相遇时快队多走多少米？',480,'4800 除以速度和得 24 分钟。再乘速度差 20。')],
  21:[fill('缆车第一站坐满全部座位的 3/5，第二站又上 8 人，剩 12 个空位。共有多少个座位？',50,'第一站后空着 12＋8＝20 个，正好占总数的 2/5。')],
  22:[
    fill('滑板按进价加价 40% 标价，再打八折卖出，赚了 48 元。进价多少元？',400,'售价是进价的 1.4 × 0.8＝1.12 倍，利润对应 12%。'),
    fill('书包按进价加价 60% 标价。打几折恰好收回进价？如八折填 8。',6.25,'进价看成 100，标价 160。100 ÷ 160＝62.5%，即六二五折。')],
  23:[fill('每名队员需用 7 升水，每瓶 3 升。4 名队员各自领整瓶，途中不能共用，比允许合用时至少多领几瓶？',2,'每人 3 瓶，共 12 瓶。合用时 28 ÷ 3 向上取整为 10 瓶。')],
  24:[
    fill('甲乙丙原有 510 箱。甲调出 30 箱，乙调入 20 箱，丙调出原有的一半，现为 4∶2∶2。乙原有几箱？',80,'现有量设为 4、2、2 份。还原为 4 份加 30、2 份减 20、4 份，共 10 份加 10。每份 50。'),
    fill('三仓原有 630 袋。甲调入 20 袋，乙调出 50 袋，丙调出自己的一半，现存比为 3∶3∶2。丙调出了几袋？',120,'恢复丙的数量得 3＋3＋4＝10 份，共 630＋20－50＝600 袋。丙调出 2 份。')],
  25:[fill('第一天修全路的 1/5，第二天修余下的 3/8，最后剩 75 米。全路几米？',150,'先还原第二天开始的 75 ÷ 5/8＝120 米，再除以 4/5。')],
  27:[
    fill('茶、奶、糖按 8∶5∶1 混合。用完 0.15 千克糖，原有 1 千克奶，还剩几克奶？',250,'一份 150 克，奶用 750 克，剩 250 克。'),
    fill('浓汁、糖、水按 4∶1∶12 调配。要用完 0.3 千克糖，已有 3 千克水，还要补几克水？',600,'水要 3.6 千克，差 0.6 千克，换成克。'),
    fill('甲乙丙按 3∶2∶5 混合，各有 12、6、20 千克。最多混合出多少千克？',30,'各自最多支持 4、3、4 组。取最小的 3，乘每组 10 千克。')],
  28:[fill('无人机去程用了满电的 1/4，现剩 27 格。返程需满电的 1/2，另留 4 格安全电量。最多还能用几格拍照？',5,'27 格对应 3/4，满电 36 格。返程加预留需 22 格，余 5 格。')],
};

const english={
  3:[choice('— ___? — Because the road was icy. Which question fits?','How was the trip|Why did you turn back|When did you arrive',1,'Because 引出原因，先用 Why 锁定问题，再核对动作。')],
  4:[
    choice('“We trained in the park and won on Friday.” Which fact is certain?','Training was on Friday.|They won on Friday.|They won in the park.',1,'地点跟着 trained，日期跟着 won。'),
    choice('“They met outside the station.” Ask about the place.','Where did they meet?|Who did they meet?|When did they meet?',0,'outside the station 是地点。用 Where 开头，did 后恢复原形。'),
    fill('Who ___ the first goal yesterday? (score)','scored','Who 本身作主语，直接用过去式 scored。')],
  5:[
    fill('The choir came on stage and ___ a song last night. (sing)','sang','came 与 sang 是先后发生的两个过去动作。'),
    fill('Every Sunday the girl with two guitars ___ at the club. (sing)','sings','每周发生，主语的中心词 girl 是单数。'),
    fill('Listen! The singers behind the curtain ___ now. (practise，填两词)','are practising|are practicing','先看复数 singers，再用现在进行时。')],
  7:[fill('Yesterday she ___ a new song. Did she ___ it twice? (sing，依次填两个词，空格隔开)','sang sing','陈述句由 sang 表示过去，问句由 did 承担时态。')],
  9:[choice('Sign up by Friday online. Meet at the gate on Sunday. If it rains, meet in Room 4. Which plan works on a rainy Sunday?','Sign up at the gate on Sunday.|Go online on Friday and meet in Room 4 on Sunday.|Meet at the gate on Friday.',1,'报名与集合是两件事，下雨只改变集合地点。')],
  10:[
    choice('“Before I put on my coat, I packed lunch. Then I locked the door.” Which came second?','Packing lunch|Locking the door|Putting on the coat',2,'before 提醒我们句中先说的动作可能后发生。'),
    choice('“We waited by a blue gate until the bus arrived.” Which detail was added?','The bus was blue.|They waited near a gate.|A bus arrived.',0,'blue 紧跟 gate 这一组，只知道门的颜色。'),
    fill('What did the guide ___ inside the box? (hide)','hide','did 已经承担过去时，实义动词用原形。')],
  13:[choice('“The path was blocked by a fallen tree. ___. We reached camp an hour late.” Which sentence joins both clues?','We took a longer path.|We arrived early.|We stayed at camp all day.',0,'绕路解释了遇阻后怎么继续，也解释了迟到。')],
  14:[fill('对动作提问。She made a kite yesterday. → What ___ she ___ yesterday? 依次填两词。','did do','did 负责过去和提问，do 代替所问的动作。')],
  15:[
    choice('“At school we packed bags. At the beach we picked up bottles.” Which note is correct?','Packed bottles at the beach.|Packed bags at school.|Picked up bottles at school.',1,'分别给两个动作贴上地点标签。'),
    choice('“Tim drew a map and Ann checked it.” Who checked the map?','The map.|Tim did.|Ann did.',2,'checked 前的主语是 Ann，it 指地图。'),
    fill('Yesterday Dad found a nest and ___ a photo. (take)','took','and 连接 found 与 took，两个动作都在昨天发生。')],
  16:[
    fill('The light was on. I ___. 用 turn off 和 it 填三个词，表示我关了灯。','turned it off','代词夹在动词和小品词之间，过去时只变 turn。'),
    fill('My boots are muddy. Mum tells me to ___. 用 take off 和 them 填三个词。','take them off','to 后动词用原形，them 放在中间。'),
    fill('The cards belonged to Tom. I ___ to him yesterday. 用 give back 和 them 填三个词。','gave them back','give 的过去式是 gave，代词 them 放在 back 前。')],
  17:[
    fill('The children ___ the snow last weekend. (enjoy)','enjoyed','y 前是元音字母 o，保留 y 加 ed。'),
    fill('The girl ___ the box upstairs yesterday. (carry)','carried','辅音字母 r 加 y 结尾，过去式改 y 为 i 加 ed。'),
    fill('Look! A kite ___ above the hill. (fly，填两词)','is flying','进行时保留 y，单数 kite 搭配 is。')],
  18:[
    fill('The race is ___ the afternoon of May 2. 填时间介词。','on','具体到某一天的下午用 on。'),
    fill('Our train leaves ___ a quarter to six. 填时间介词。','at','时刻用 at。'),
    fill('We went to the station ___ our cousin. (meet，表示目的，填两词)','to meet','说明去车站做什么，用 to 加动词原形。'),
    fill('This scarf is ___ my sister. 表示围巾是给妹妹的，填介词。','for','for 后接受益人。')],
  19:[
    choice('“We missed the bus, so we cycled to school.” What do we know?','They took a later bus.|They rode bikes to school.|They were late for class.',1,'cycled 说明交通方式。是否迟到需要时间信息。'),
    fill('Meet at ten to nine. Jo arrived at five past nine. How many minutes late was Jo? 只填数。',15,'ten to nine 是 8:50，five past nine 是 9:05。'),
    fill('We cycled there. = We went there ___ bike. 填一个介词。','by','by 加交通工具，步行则说 on foot。')],
  20:[
    fill('Last night we could ___ the stars clearly. (see)','see','could 已是情态动词，后面接原形。'),
    fill('I watched him ___ the whole race from start to finish. (run，用 watch sb do sth)','run','watch 后接人和动作原形可以表示看完整个过程。'),
    fill('Yesterday our team ___ five miles and rested by a lake. (run)','ran','与 rested 并列的过去动作，用 ran。')],
  21:[fill('The ___ stopped the bus and ___ the door. (drive / open，依次填两个词)','driver opened','先找人，the driver 作主语。opened 和 stopped 并列，open 末音节不重读。')],
  22:[
    choice('“We ate, rested for ten minutes and then started walking.” What happened in the middle?','We ate.|We walked.|We rested.',2,'按动作顺序记三个词，eat、rest、walk。'),
    choice('“I stopped for water.” Which note is a guess?','I was very tired.|I stopped.|I wanted some water.',0,'动作是停下来喝水，疲惫的程度没有交代。'),
    fill('We stopped ___ a photo, then kept walking. (take，停下来去拍照，填两词)','to take','stop to do 表示停下手头的事，去做另一件。')],
  23:[
    fill('About six ___ pupils came to the show. (hundred)','hundred','six 已经给出具体数字，hundred 用单数。'),
    fill('___ of birds landed by the river. (hundred，表示数以百计)','hundreds','概数用 hundreds of。'),
    fill('One of the bags ___ a hole in it. (have，一般现在时)','has','主语的中心是 one。of the bags 限定范围。')],
  24:[
    fill('Mum works ___ a nurse at the clinic. 用介词说明职业。','as','work as 后面是身份。'),
    fill('They worked ___ a new plan all week. 表示致力于一个计划。','on','work on 接任务或项目。'),
    fill('I worked ___ my uncle. We were partners. 表示一起工作。','with','work with 后面接合作的人。'),
    fill('I received a postcard ___ the coach. 表示教练寄来的。','from','看传递方向，来自谁用 from。')],
  25:[choice('“Bring a toy to swap, or help sort toys and get a ticket. Everyone is welcome.” Which title covers both ways?','Only for Toy Owners|Two Ways to Join Toy Day|How to Sell Tickets',1,'or 给出第二条参与途径，标题要包住两种做法。')],
  26:[
    choice('“Meet inside the hall at 8:10. Sorry, make that 8:25. The show starts at 9.” Choose the meeting time.','8:10|9:00|8:25',2,'make that 表示更正，演出时间另记。'),
    fill('Meet at 9:35. The lesson starts at 10:00. Ben arrived 7 minutes after meeting time. 距开课还剩几分钟？',18,'9:35 加 7 分钟是 9:42，到十点还有 18 分钟。'),
    fill('We met near a bridge. → ___ did you meet? 对地点提问，填一个词。','Where','地点短语 near a bridge 对应 where。')],
  27:[
    fill('My brother and I ___ at the station last night. (be)','were','and 连起两个人，相当于 we，过去用 were。'),
    fill('The map of these islands ___ on the wall now. (be)','is','地图只有一张，of these islands 描述地图的内容。'),
    fill('The pupils in this class often ___ stories. (write)','write','pupils 是复数，in this class 是修饰语。'),
    fill('Last week one of the players ___ behind to help. (stay)','stayed','last week 决定过去时，stay 直接加 ed。')],
  28:[fill('My sister usually ___ home. Yesterday she ___ a bus. Look! She is ___ now. (walk / take / run，依次填三词)','walks took running','习惯动作看单数主语，昨天用 took，is 后用 running。')],
};

const focusPractice=[
  fill('The girl behind the boys usually ___ the team. (lead)','leads','遮住 behind the boys，主语是 the girl。'),
  choice('“风像针一样刺来。弟弟缩了缩脖子。”两句分别用了什么？','拟人、心理描写|比喻、动作描写|夸张、语言描写',1,'先看风和针的相似点，再找人物动作。'),
  fill('It is a ___ song. She sings it ___. (beautiful，依次填两词)','beautiful beautifully','前一个修饰名词，后一个修饰唱的动作。'),
  fill('90 个座位已坐 30 人。余下座位的一半和总座位的一半相差几个？',15,'60 的一半是 30，90 的一半是 45。'),
  fill('He is a ___ driver. He drives ___. (careful，依次填两词)','careful carefully','driver 前是形容词，修饰 drives 用副词。'),
  choice('火苗渐渐（ ），人群的谈笑声却没有停（ ）。','息、熄|熄、熄|熄、息',2,'火熄灭，声停息。'),
  fill('Ann gave a pen ___ Tim. Tim got it ___ Ann. 依次填两个介词。','to from','从给予者到接收者用 to，回看来源用 from。'),
  fill('The boy near the bikes ___ home. The boys near the bike ___ home. (walk，每天如此，依次填两词)','walks walk','near 后是地点，动词跟着 boy 或 boys。'),
  fill('红黄珠按 2∶5 配。黄珠 35 颗全用完，原有红珠 18 颗，剩几颗红珠？',4,'一份 7 颗，红珠用 14 颗，余 4 颗。'),
  choice('“有几位同学没带伞。”哪条说法超出证据？','有人没有带伞|没带伞的都是男生|至少有一人没带伞',1,'原文没有说明性别。'),
  fill('Jo works ___ a guide and works ___ Ben. Ben 是同事。依次填两个介词。','as with','身份接 as，同事接 with。'),
  choice('The little dog sleeps quietly. 哪个词是宾语？','dog|quietly|这句没有宾语',2,'dog 是主语中心，quietly 修饰 sleeps。'),
  spell('爱好','ài hào','他的爱好是摄影。','这里指喜爱的事情，读 hào。'),
  fill('甲绳 36 米，乙绳 48 米。甲的 1/3 比乙的 1/3 短几米？',4,'先各自乘 1/3，再比较 12 米和 16 米。'),
  fill('___ June, ___ June 5, ___ noon. 依次填三个介词。','in on at','月份、具体日期、时刻分别用 in、on、at。'),
  fill('53 人，每车限乘 9 人。至少要几辆车？若每 9 人一队可组成几支完整队伍？依次填两数。','6 5','5 辆车坐不下所有人，余下的 8 人又不够另组一队。'),
  choice('“明月松间照，清泉石上流。”哪句只列出了这两句中的景物？','月、松、泉、石|月、雨、秋、泉|人、舟、树、石',0,'按指定诗句逐字核对。'),
  fill('Two ___ of rice ___ in the kitchen. (bag / be，现在，依次填两词)','bags are','看袋数，rice 在 of 后说明袋子里装什么。'),
  fill('原价 400 元，连续两次打九折，最终便宜几元？',76,'实付 400 × 0.9 × 0.9＝324 元。'),
  choice('Which pair is right?','go to school / go home|go school / go to home|go to school / go to home',0,'home 在 go home 中作地点副词。'),
  choice('“湖面平如镜，岸边锣鼓喧天。”哪项能同时成立？','湖面平静，四周寂静|湖面平静，岸上热闹|湖面波涛汹涌，岸上安静',1,'平静描述水面的状态，寂静还要求没有声音。'),
  choice('Every day the young pilot carefully checks the plane at dawn. 哪个是主干？','The pilot checks the plane.|Every day checks the plane.|The plane checks the pilot.',0,'把时间和描述动作方式的词暂时拿掉。'),
  fill('蓝球 20 个，白球 15 个。蓝球比白球多几个？多几分之几？按顺序填数和最简分数。','5 1/3','差是 5 个，以白球 15 个为基准。'),
  fill('She is fond ___ music and good ___ singing. 依次写两个介词。','of at','记整组搭配 be fond of、be good at。'),
  choice('“雨越下越大，___ 运动会延期了。”哪个词说明结果？','但是|所以|而且',1,'后半句是前半句导致的结果。'),
  choice('Hasn’t Ben arrived? 你看到 Ben 已经到了，怎样回答？','No, he has.|No, he hasn’t.|Yes, he has.',2,'根据事实肯定他已到，答 Yes, he has.'),
  fill('先用全部的 1/4，再用余下的 1/3，最后剩 18 米。原有几米？',36,'18 米是第二次开始的 2/3，先回到 27 米，再除以 3/4。'),
  fill('Behind the tree, two robots with one flag ___ forward every day. (move)','move','中心词是 robots，with one flag 说明携带物。'),
];

const bySubject=[chinese,math,english];
export function transferQuestion(day,subject,task,index=0){
  if(task.checks)return focusPractice[day];
  return task.follow?.[index]??task.steps?.[index]?.makeup??bySubject[subject][day+1]?.[index];
}


export const briefings={
  reading:{
    title:'雪站电台 · 等的是哪一刻',src:'https://s1.j.cn/upload/1797998824298-auro34lg.mp4',fallback:'https://s1.j.cn/upload/1798015880261-etz8n23x.mp4',seconds:68,
    prompt:'同一个动作，发生在报平安之前还是之后？',
    check:choice('①名单还没贴出来，她已经擦了三回眼镜。②看见自己的名字后，她赶忙往下找同桌的名字。哪处最能支持她急盼公布结果？','②，她找得很急|①，名单还没出现就反复准备看|两处等的完全一样',1,'先找到公布这一刻，再用之前的动作说明她有多盼望。')
  },
  ratio:{
    title:'雪站调饮台 · 两杯之间',src:'https://s1.j.cn/upload/1797998827659-e3nwvu62.mp4',fallback:'https://s1.j.cn/upload/1798015879204-9dznd7t9.mp4',seconds:89,
    prompt:'先认清瓶签前后顺序，再把两杯里的水调到一样多。',
    check:choice('两杯茶的蜜与水分别是 1∶5 和 2∶5。如果用 30 克水，要让甜度严格介于两杯之间，蜜可以用多少？','6 克|12 克|9 克',2,'同样用 30 克水，两端是 6 克和 12 克。中间不包括这两端。')
  },
  tense:{
    title:'巡航日志 · 谁来表示过去',src:'https://s1.j.cn/upload/1797998830502-23lmpufq.mp4',fallback:'https://s1.j.cn/upload/1798015883596-csqbtkie.mp4',seconds:92,
    prompt:'看懂时间之后，再分清动词怎样变、问句里谁表示过去。',
    check:choice('Yesterday we ___ the door and ___ outside. Did you ___ us? (open, go, see)','opened, went, see|opened, goed, saw|open, went, saw',0,'昨天的两个动作并列，一个规则，一个不规则。Did 承担过去，see 用原形。')
  },
  trip:{
    title:'周末小火车 · 三种出行说法',src:'https://s1.j.cn/upload/1797998833025-3jut69ev.mp4',fallback:'https://s1.j.cn/upload/1798015884790-70ebn78s.mp4',seconds:71,
    prompt:'目的地、一次活动、去做运动，说法有什么区别？',
    check:choice('We went ___ the lake, went ___ a boat trip and then went ___.','on, to, swim|to, on, swimming|to, 不填, to swimming',1,'go to a place，go on a trip，go swimming。先看后面接的内容。')
  },
  studio:{
    title:'雪站直播室 · 丢失的韵尾',src:'https://s1.j.cn/upload/1797992085108-31yp1uvq.mp4',fallback:'https://s1.j.cn/upload/1798015882694-8tiksqaj.mp4',seconds:66,
    prompt:'留意舌尖和舌根的位置。片尾要自己写出两个音节。',
    check:spell('晨风','chén fēng','“晨风吹起了旗帜。”','晨用 en，风用 eng。读完再逐字核对韵尾。'),
  },
  rail:{
    title:'灯光工程队 · 两个定位点',src:'https://s1.j.cn/upload/1797992088017-s2lb26c7.mp4',fallback:'https://s1.j.cn/upload/1798015877830-364ziqmy.mp4',seconds:81,
    prompt:'看清测量从哪端开始，哪一段跨过了中点。',
    check:choice('一根 80 厘米的杆，从右端量到靠右的黄金分割点。哪种算法和理由都正确？','80 × 0.618，右边总是长段|80 × (1 − 0.618)，从右端到近点不足一半|80 × (0.618 − 0.382)，两点之间就是所求',1,'把手指放在右边缘，向左先遇到近点。只走短段，长 30.56 厘米。'),
  },
  lamps:{
    title:'营地电台 · 到底是谁在亮',src:'https://s1.j.cn/upload/1797992091780-f7wvhia0.mp4',fallback:'https://s1.j.cn/upload/1798015876316-af1fd2sd.mp4',seconds:74,
    prompt:'观察门和灯的数量变化，找出哪一个词决定动词形式。',
    check:choice('A box of flashlights ___ on the shelf. 选出答案和理由都对的一项。','are，flashlights 是复数|is，中心词是 box，of flashlights 说明箱里装什么|is，因为 shelf 只有一个',1,'遮住 of flashlights，A box 可以换成 It。改成 Two boxes 才用 are。'),
  },
};

import {gradePinyin} from './pinyin.js';
export function briefingFor(day,subject,task,missed,attempts){
  if(subject===0&&missed.some(i=>task.steps[i].pinyin&&gradePinyin(task.steps[i],attempts?.[i]?.[0]).nasalMix))return 'studio';
  if(subject===1&&day===4&&missed.some(i=>i<2))return 'ratio';
  if(subject===2&&day===10&&missed.some(i=>i===2||(i===0&&/^going (a|the) /i.test(String(attempts[i][0])))))return 'trip';
  if(subject===2&&missed.some(i=>({
    0:{1:'win|winned',2:'won|winned'},1:{1:'open|openned'},4:{0:'sing|singed'},10:{3:'spend|spended'},16:{0:'play|plaied'},19:{2:'climb'}
  }[day]?.[i]?.split('|').includes(String(attempts[i][0]).trim().toLowerCase()))))return 'tense';
  if(subject===1&&day===11&&missed.some(i=>i<2))return 'rail';
  if(subject===2&&missed.some(i=>{
    const pairs={5:{1:'sing',2:'is singing'},6:{0:'were|are',1:'was|is',2:'was|is'},8:{0:'is planning',2:'plan'},23:{2:'have'},27:{0:'was|is',1:'are|were',2:'visits'}};
    return pairs[day+1]?.[i]?.split('|').includes(String(attempts?.[i]?.[0]).trim().toLowerCase());
  }))return 'lamps';
}


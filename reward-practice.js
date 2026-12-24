// Each day has five different challenges per subject. Keep the two modes disjoint.
const fill=(question,answer,lesson)=>({question,fill:String(answer).split('|'),lesson});
function choose(question,correct,others,lesson,position){
  const choices=others.split('|');
  const key=position%3;
  choices.splice(key,0,correct);
  return {question,choices,key,lesson};
}
const words=[
  ['谨慎','jǐn shèn','他反复检查，十分谨慎。','再接再厉','再接再励','厉有磨砺的意思。'],
  ['澄清','chéng qīng','他出面澄清了传闻。','一筹莫展','一愁莫展','筹指计策。'],
  ['陡峭','dǒu qiào','前面的崖壁十分陡峭。','跋山涉水','拔山涉水','跋和涉都与行走有关。'],
  ['银行','yín háng','银行已经开门了。','迫不及待','迫不急待','及表示赶得上。'],
  ['憧憬未来','chōng jǐng wèi lái','毕业生们憧憬未来。','望眼欲穿','望眼欲川','望穿强调盼望心切。'],
  ['屏障','píng zhàng','这片树林成了屏障。','不假思索','不加思索','假有凭借的意思。'],
  ['分寸','fēn cùn','他讲话很有分寸。','实事求是','实事求事','是指正确的结论。'],
  ['神情','shén qíng','她的神情很专注。','身临其境','身邻其境','临表示来到。'],
  ['降临','jiàng lín','夜幕降临了。','金碧辉煌','金壁辉煌','碧是颜色，形容建筑装饰华丽。'],
  ['临时','lín shí','请留意临时通知。','井然有序','井然有绪','序指次序。'],
  ['沉浸','chén jìn','他沉浸在音乐里。','炯炯有神','迥迥有神','炯炯形容明亮。'],
  ['繁星','fán xīng','夜空中繁星闪烁。','微乎其微','微呼其微','这是表示极其微小的固定说法。'],
  ['倾听','qīng tīng','请耐心倾听同伴的发言。','全力以赴','全力以付','赴有前往的意思。'],
  ['重量','zhòng liàng','请记录包裹的重量。','精益求精','精意求精','益在这里指更加。'],
  ['寂静','jì jìng','山谷一片寂静。','触景生情','触景深情','看到景物，产生感情。'],
  ['朦胧','méng lóng','雾里的山影十分朦胧。','若隐若现','若影若现','隐和现的意思相反。'],
  ['缝纫','féng rèn','她会用缝纫机。','严丝合缝','严丝和缝','合表示贴合。'],
  ['坚韧','jiān rèn','这条绳子十分坚韧。','坚持不懈','坚持不泄','懈指松懈。'],
  ['镇定','zhèn dìng','他遇事镇定。','有条不紊','有条不稳','紊指混乱。'],
  ['名称','míng chēng','查一查河流的名称。','顾名思义','顾名思意','义在这里指含义。'],
  ['兴致','xìng zhì','大家游玩的兴致很高。','兴高采烈','兴高彩烈','采指神采。'],
  ['凝视','níng shì','他凝视着远处的灯。','忐忑不安','忐忑不按','安指内心安定。'],
  ['滨海','bīn hǎi','这是座滨海城市。','川流不息','穿流不息','川指河流。'],
  ['珍重','zhēn zhòng','临别时，朋友互道珍重。','意味深长','意味伸长','深长指含义深远。'],
  ['成分','chéng fèn','请核对食品的成分。','分门别类','分门别累','类指类别。'],
  ['阴沉','yīn chén','天色越来越阴沉。','倾盆大雨','顷盆大雨','倾是倒出。'],
  ['振奋','zhèn fèn','捷报令人振奋。','聚精会神','聚精汇神','会在这里表示集中。'],
  ['宁静','níng jìng','夜晚的村庄十分宁静。','恍然大悟','晃然大悟','恍然形容忽然明白。'],
];
const passages=[
  ['广播员重读了“暂时关闭”，又补了一句“恢复时间另行通知”。','还不能确定开放时间','明早一定开放|从此不再开放','暂时','永久','马上'],
  ['讲解员说，馆中大部分陶器出土于河岸。','可能有陶器来自其他地方','陶器都出土于河岸|只有一件来自河岸','大部分','全部','一半'],
  ['小道高低不平。领队让推车的人改走平整的长路。','长路更方便推车','长路一定更陡|小道无法步行','高低不平','蜿蜒','狭窄'],
  ['兄弟俩约好同行。到站后，哥哥才发现邻座也是一位木匠，真是同行。','后一个同行指职业相同','哥哥和邻座是兄弟|前一个同行指职业相同','木匠','邻座','兄弟俩'],
  ['开场铃还没响，阿青已经三次去掀幕布。','阿青可能盼着开场','表演已经结束|阿青肯定不想登台','三次','铃','幕布'],
  ['“风把屋顶当成鼓，敲了一夜。”第二天，守夜人揉着眼走了出来。','揉眼可能暗示没有睡好','一定有人在屋顶打鼓|守夜人明确说自己病了','揉着眼','鼓','风'],
  ['截至周五，六年级参加问卷的同学中，四分之三愿意参加义卖。','统计范围限于六年级受访者','全校四分之三愿意|周末不会有人改变主意','参加问卷的同学','全校同学','义卖人员'],
  ['他把奖状摊平，手指在自己的名字上停了很久。','他可能很看重这张奖状','他肯定得了第一名|奖状是他自己写的','停了很久','名字','手指'],
  ['值班员把“暮色”改成了“夜幕”，又把后面的“低垂”保留下来。','修改后用帷幕形容夜色','文章改写成了早晨|值班员撤掉了幕布','低垂','值班员','后面'],
  ['报名截止到周四中午，已报名者周六到操场领号。','领号和报名分在不同时间','周六还可以报名|周四必须到操场领号','已报名者','所有来宾','周六报名者'],
  ['主持人把话筒放低了一点，又蹲下来等小女孩开口。','主持人可能想让孩子更方便说话','话筒一定坏了|小女孩已经离开','蹲下来等','话筒','开口'],
  ['在整幅星图上，它不过是一个小点，却是船员辨认方向的依据。','位置虽小，用处很大','它毫无价值|星图只有一个点','却','整幅','一个'],
  ['全场起立鼓掌。第一排的爷爷把拐杖夹在腋下，使劲拍着双手。','先写全场再聚焦一个人','只有爷爷在鼓掌|大家都有拐杖','第一排的爷爷','全场','起立'],
  ['这座塔高约四十米。去年的记录也是四十米左右。','两次都只提供了估计值','塔高精确到厘米|塔肯定变矮了','左右','去年','这座塔'],
  ['“独坐幽篁里，弹琴复长啸。”他一个人在竹林里弹琴。','独处也可能很自在','他一定悲痛欲绝|有许多人给他伴奏','弹琴复长啸','里','竹林'],
  ['礼堂静得能听见翻页的声音。窗外的湖面却被风吹出了波纹。','礼堂很安静，湖面有起伏','礼堂和湖面都很平静|湖边一定没有声音','波纹','窗外','湖面'],
  ['他先摸了摸裂口，又换了根粗线，把边角多缝了两遍。','他可能想让边角牢固些','他打算扔掉它|他从没学过缝补','多缝了两遍','边角','他'],
  ['去时我嫌路标碍眼。回程遇雾，我盯着每一块路标，生怕漏掉。','雾中我开始依靠路标','我从一开始就喜欢路标|路标被拆掉了','生怕漏掉','去时','碍眼'],
  ['通知说，周六参加彩排的同学需自带水杯，其他同学照常上课。','只有彩排同学被特别要求带水杯','全班周六都彩排|其他同学周六放假','参加彩排的同学','全体同学','其他同学'],
  ['旧地图把这条河标作青溪。老人说，它也许因两岸常青而得名。','旧名称有地图作证，来历仍是推测','地名来历已经确定|地图记录了所有树种','也许','地图','青溪'],
  ['他平日爱看书，遇到不懂的字，总要查过字典才肯合上书。','他读书时愿意弄清疑点','他从来没有生字|他天天买字典','总要查过字典','平日','合上书'],
  ['车门将关，阿文望了望空着的邻座，又跑回候车厅。','他可能还在等同伴','他已经决定不再乘车|他确定丢了钱包','空着的邻座','车门','候车厅'],
  ['新路牌立在桥北。桥南仍挂着旧牌，等下周换。','桥两边的换牌进度不同','两块路牌都换了|新牌只立在桥南','仍','下周','新'],
  ['她说这枚纸做的奖章最重，因为背面写着每一位队友的名字。','重指队友情谊有分量','奖章由金属制成|每个名字都很长','每一位队友的名字','纸做的','背面'],
  ['同样一段路，快车用十分钟，慢车要二十五分钟。','通过同一路段的用时比较速度','两车耗油相同|两车出发时间相同','同样一段路','快车','慢车'],
  ['雨点打在玻璃上，农人笑着推开窗，画家忙抱起院里的纸。','两个人对同一场雨反应不同','两个人都十分高兴|画家在室内画完了画','忙抱起','玻璃','雨点'],
  ['颁奖后，队长把奖杯递给一直在后台修道具的小林。','队长重视幕后付出','只有队长参加过比赛|小林在台上唱歌','递给','奖杯','颁奖后'],
  ['母亲每晚把灯留到我进门。那天她加班，我按亮门灯，坐在窗边。','我开始用相似的行动关心母亲','母亲已经回家|我忘记了母亲的习惯','按亮门灯','窗边','加班'],
];
const methods=[
  ['“少年扯紧绳子，蹬住石壁。”写人用了什么方法？','动作描写','外貌描写|语言描写','扯、蹬都是动作。'],
  ['“这棵树有三层楼那么高。”主要借什么说清高度？','用熟悉的楼高作比较','分类别|举三种树的例子','把陌生的高度和熟悉的楼高放在一起。'],
  ['“小路像一根银线。”问修辞手法。','比喻','环境描写|动作描写','把小路比作银线。'],
  ['“小路像一根银线，绕进林子。”问描写对象。','环境','心理|语言','按写的对象分类，写的是周围景物。'],
  ['“怎么还不开门呢？”这是她心里反复念着的一句话。问人物描写方法。','心理描写','语言描写|神态描写','没有说出口，直接写内心想法。'],
  ['“多么轻松啊！”他说着，额头的汗珠一滴滴落下来。哪两处有反差？','话语和流汗的样子','时间和地点|声音和颜色','用看见的细节核对人物的话。'],
  ['“不少于四人”可以怎样转述？','至少四人','超过四人|至多四人','四人也符合要求。'],
  ['“领奖时她不停地摆弄衣角。”删去“不停地”损失了哪层意思？','动作反复，透露紧张','衣角的颜色|领奖的地点','看修饰语给动作添了什么信息。'],
  ['“天还没亮，他就到了。”哪个字最能突出到得早？','就','到|他','“还没……就……”强调早于预期。'],
  ['“一直到散场，他才松开攥紧的票根。”哪个词突出等待之久？','才','他|票根','“才”强调这个动作出现得晚。'],
  ['“风一吹，麦浪跑上了山坡。”哪个词赋予麦浪人的动作？','跑','山坡|吹','跑写出麦浪向前涌动的样子。'],
  ['“父亲钻进雨里。十分钟后，湿淋淋的他抱回了药箱。”哪种顺序？','顺叙','倒叙|插叙','事件按发生的先后展开。'],
  ['“没有人说话。有人把椅子轻轻往后挪了挪。”哪个词最能表现怕打扰别人？','轻轻','有人|往后','“轻轻”补充的是挪动的方式。'],
  ['“跑道像绷紧的弦。”本体是什么？','跑道','弦|绷紧','本体是被描写的事物，弦是喻体。'],
  ['“难道我们能把队友落下吗？”保留原意的陈述句是哪句？','我们不能落下队友。','我们能落下队友。|我们已经落下队友了。','反问表达明确的否定态度。'],
  ['“街灯亮了，店门关了，巷子静了。”画面主要怎样变化？','从傍晚走向夜晚','从清晨走向中午|从室内走向野外','把灯、店门和声音三条线索合起来。'],
  ['“她把修了三次的伞递给我。”句中“修了三次”说明什么？','伞的经历','递的次数|拿伞的人数','先找“的”后面被修饰的名词。'],
  ['“远处群山连绵，脚边一朵小花在颤动。”按什么顺序观察？','由远及近','由近及远|从里到外','看观察位置的变化。'],
  ['“灯亮前他不停踱步，灯亮后他长舒一口气。”哪处写事情有了结果后的心情？','长舒一口气','不停踱步|灯亮前','锁定“后”，再找动作。'],
  ['“他推开门，屋里却空无一人。”哪个词提示结果出乎意料？','却','推开|屋里','“却”标出了转折。'],
  ['“白杨树像一排哨兵。”这里把什么比作什么？','把白杨比作哨兵','把哨兵比作白杨|把树叶比作白杨','看清本体与喻体的方向。'],
  ['“一部分候鸟已返回。”哪种转述扩大了范围？','候鸟全都回来了。','已有候鸟回来。|部分候鸟回来了。','把“一部分”换成“全都”扩大了范围。'],
  ['“她沉默片刻，才说出地址。”哪种改写保留了停顿？','她想了一会儿才开口。','她脱口而出。|她始终没说。','片刻和才表明先停顿，再开口。'],
  ['“大约有一百名同学报名。”为什么不能删“大约”？','删后变成了确数','删后人数减少|删后报名结束','大约让数字保留估计的性质。'],
  ['“那一夜，他睡了吗？没有。”用了哪种修辞？','设问','反问|夸张','提出问题后自己回答。'],
  ['“这药苦得我舌头都要掉了。”主要运用了什么手法？','夸张','拟人|排比','把苦的程度有意放大。'],
  ['“水滴落在铁桶上，叮，叮。”主要调动了哪种感官？','听觉','触觉|嗅觉','拟声词让人听见声音。'],
  ['“去年他扶我过桥，今年我扶他过桥。”最突出的变化是什么？','照顾者的角色对调','地点变了|同行的人变了','保留相同地点，比较谁扶谁。'],
];
function language(day){
  const [word,reading,scene,right,wrong,note]=words[day];
  const [text,fact,others,evidence,distractor,second]=passages[day];
  const method=methods[day%methods.length];
  return [
    {word,pinyin:reading.split(' '),question:scene+' 请给「'+word+'」独立注音。',lesson:'逐字核对声母、韵母和韵尾。'},
    choose(text+' 哪一项最有依据？',fact,others,'抓住“'+evidence+'”。'+fact+'。',day*7+1),
    fill('校对“'+wrong+'”。请只写出需要换上的那个汉字。', [...right].find((ch,i)=>ch!==wrong[i]),right+'。'+note),
    choose(text+' 为了说明“'+fact+'”，下面哪处最能帮你判断？',evidence,distractor+'|'+second,'把“'+evidence+'”放回句子，核对它改变了哪层意思。',day*2),
    choose(...method,day+1),
  ];
}

function mathQuestion(day, group, index) {
    const n = 7 + day;
    if(day%4>=2){
      if(group==='ratio'){
        if(index)return fill('蓝色颜料和白色颜料的质量比为 3∶4。加入 '+(n*2)+' 克白色后，蓝白比变为 1∶2。原有蓝色多少克？',3*n,'蓝色不变，先把新比写成 3∶6。白色增加了两份，每份 '+n+' 克。');
        return fill('第一壶原汁和水的比为 2∶3，第二壶为 3∶5。两壶各有 '+(40*n)+' 毫升，第一壶比第二壶多多少毫升原汁？',n,'总量相同，比较原汁占总量的比例。2/5 减 3/8 等于 1/40。');
      }
      if(group==='fraction')return fill('一条绳子先用去全长的 1/3，再用去余下的 1/4，最后剩 '+(n*3)+' 米。原来有几米？',n*6,'从后向前推。先把最后剩下的量除以 3/4，再除以 2/3。');
      if(group==='equation')return fill('甲、乙两筐共装了 '+(4*n)+' 个球。甲拿出 6 个给乙后，甲的个数是乙的 3 倍。甲原来有几个？',3*n+6,'转移后总数不变，甲占 3/4。再把给出的 6 个加回来。');
      if(group==='shape')return fill('一张长宽比为 4∶3 的照片要完整放进宽 '+(4*n+4)+' 厘米、高 '+(3*n)+' 厘米的横向相框。照片长边水平，等比放大，最大宽度是多少厘米？',n*4,'按高度算，3 份是 '+(3*n)+' 厘米，4 份能放下。若再增宽，照片就会超高。');
    }
    if (group === 'ratio') {
      const total = n * 8;
      if(index%2) {
        return fill('一份果汁由原汁和水按 3∶5 调成。手边已有 '+(n*5)+' 毫升水。调好后一共有多少毫升？只填数。', total,
          '已知的是水，对应 5 份，每份 '+n+' 毫升。原汁和水合起来是 8 份。');
      }
      return fill('两组共领了 '+total+' 张材料卡，甲、乙两组的数量比是 3∶5。乙比甲多几张？只填数。', n * 2,
        '总量对应 3＋5＝8 份，每份 '+n+' 张。乙比甲多 2 份。');
    }
    if (group === 'shape') {
      const width = n + 6;
      if(index%2) {
        return fill('舞台长 '+(5*n)+' 米，沿长边划出两个分界点。从任一分界点处分开舞台，两段长度的比都是 2∶3。从左端走到较近的分界点，需要走多少米？只填数。', n*2,
          '左端较近的分界点对应较短段。全长是 5 份，较短段是 2 份。');
      }
      return fill('用长 '+width+' 米、宽 '+n+' 米的长方形布裁掉一个最大的正方形。剩下的面积是多少平方米？只填数。', n * 6,
        '最大正方形的边长是短边 '+n+' 米，剩下的长方形是 '+n+' 米乘 6 米。');
    }
    if (group === 'equation') {
      if(index%2) {
        return fill('一包螺丝比一包垫片多 9 个，两包合起来有 '+(n*2+9)+' 个。一包垫片有多少个？只填数。', n,
          '从总数里先减 9，剩下两份都和垫片一样多，再除以 2。');
      }
      return fill('3 个同样重的工具盒和一块 8 千克的配重共重 '+(3*n+8)+' 千克。移去配重和一个工具盒，剩下多少千克？只填数。', n * 2,
        '减去配重后，'+(3*n)+' 千克对应 3 个盒子。剩下 2 个，每个 '+n+' 千克。');
    }
    if(index%2) {
      return fill('水箱加满时有 '+(8*n)+' 升水，第一次放走 1/4，第二次又放走余下的一半。第二次放走多少升？只填数。', 3*n,
        '第一次后还剩 '+(6*n)+' 升。题目问第二次放走的量，它是余量的一半。');
    }
    return fill('书架原来有 '+(n*12)+' 本书。先借出原有的 1/4，再借出余下的 1/3。此时还剩多少本？只填数。', n*6,
      '第一次后余下 '+(n*9)+' 本。第二个 1/3 的单位“1”是这 '+(n*9)+' 本，剩下它的 2/3。');
}

// Subject, modifier, agreement, base verb, past, collocation and word family.
const scenes=[
  ['The bell','near the stairs','rings','ring','rang','look ___ the map（看地图）','at','careful'],
  ['The keys','to this room','disappear','disappear','disappeared','arrive ___ the station','at','quiet'],
  ['The boy','in red shoes','runs','run','ran','run ___ the park（穿过）','through','quick'],
  ['The birds','in that tree','sing','sing','sang','listen ___ a song','to','beautiful'],
  ['The clock','between two windows','stops','stop','stopped','___ noon','at','sudden'],
  ['The girls','on our team','swim','swim','swam','good ___ swimming','at','slow'],
  ['The coach','of the runners','smiles','smile','smiled','smile ___ me','at','happy'],
  ['The painters','near the gate','work','work','worked','___ Monday morning','on','hard'],
  ['The bus','with blue seats','leaves','leave','left','leave ___ Beijing（动身前往）','for','early'],
  ['The children','behind the guide','walk','walk','walked','___ foot','on','safe'],
  ['The driver','of both buses','eats','eat','ate','go ___ a picnic','on','polite'],
  ['The boys','beside the piano','dance','dance','danced','dance ___ the music（跟着）','to','bad'],
  ['One','of the dogs','jumps','jump','jumped','jump ___ the fence（越过）','over','high'],
  ['The students','in my class','read','read','read','interested ___ books','in','silent'],
  ['The girl','with two cameras','waits','wait','waited','wait ___ a friend','for','patient'],
  ['The twins','in the shop','help','help','helped','help me ___ my homework','with','kind'],
  ['A member','of both clubs','practises','practise','practised','___ winter','in','brave'],
  ['The flags','on the tower','move','move','moved','___ the evening of May 1','on','free'],
  ['The captain','of the boats','speaks','speak','spoke','speak ___ English（用英语）','in','clear'],
  ['The climbers','near the bridge','rest','rest','rested','afraid ___ heights','of','comfortable'],
  ['Each','of the players','wins','win','won','play ___ our school（代表）','for','easy'],
  ['The ducks','by the lake','sleep','sleep','slept','___ night','at','peaceful'],
  ['The owner','of these bikes','rides','ride','rode','___ bike（骑车出行）','by','fast'],
  ['The guides','at the museum','talk','talk','talked','talk ___ the trip（谈论）','about','loud'],
  ['The light','above the gates','shines','shine','shone','___ the morning（泛指）','in','bright'],
  ['The actors','on the stage','bow','bow','bowed','___ half past eight','at','deep'],
  ['The puppy','near those boxes','hides','hide','hid','hide ___ the door（门后）','behind','clever'],
  ['The boys','in the photo','laugh','laugh','laughed','laugh ___ a joke','at','cheerful']
];
function english(day){
  const [subject,modifier,verb,base,past,phrase,prep,adj]=scenes[day];
  const head=subject.split(' ').at(-1);
  const sentence=subject+' '+modifier;
  const adv=({hard:'hard',early:'early',high:'high',fast:'fast',comfortable:'comfortably',loud:'loudly|loud',bright:'brightly|bright',deep:'deeply|deep',free:'freely|free'})[adj]??adj.replace(/y$/,'i')+'ly';
  const regular=day%4===0;
  const context=['Check your work','Close the door','Run','Sing','The bus stopped','Move','They smiled','Work','We arrived','Cross the bridge','Ask','He danced','Jump','Read','Wait','She answered','He fought','Speak','Explain it','Sit','She won','Sleep','Ride','Speak','The sun shone','Bow','They planned','She waved'][day];
  return [
    fill(sentence+' usually ___ at this time. ('+base+')',verb,'暂时遮住 '+modifier+'，看 '+head+' 决定动词形式。'),
    fill('补一个介词：'+phrase,prep,'把 '+phrase.replace('___',prep)+' 连起来记，再看介词后面接的内容。'),
    fill(sentence+' '+verb+'. 写出主语中心词，只写一个词。',head,modifier+' 补充说明主语，中心词是 '+head+'。'),
    fill(regular?'Did '+sentence[0].toLowerCase()+sentence.slice(1)+' ___ yesterday? ('+base+')':sentence+' ___ yesterday. ('+base+')',regular?base:past+(base==='shine'?'|shined':''),regular?'Did 已经标记过去，后面用原形。':'yesterday 提示过去。'+base+' 的过去式是 '+past+'。'),
    fill(context+' ___. ('+adj+') 用副词补全句子。',adv,'形容词描述人或物，修饰动作时看副词形式。'+adj+' → '+adv.split('|')[0]+'。')
  ];
}
export function bonusQuestions(day,mode,priority=[]){
  const order=[...new Set([...priority,0,1,2])];
  const maths=['ratio','shape','equation','fraction','ratio'].map((topic,i)=>mathQuestion(day,topic,i===4?1-day%2:day%2));
  const rows=[language(day),maths,english(day)];
  const all=Array.from({length:5},(_,i)=>order.map(subject=>({subject,q:rows[subject][i]}))).flat();
  return mode==='review'?all.slice(0,5):all.slice(5);
}

// Alternate the skill each day. Every profile sees the same question for that day/subject.
export function optionalQuestion(day,subject){
 const pool=[...bonusQuestions(day,'review'),...bonusQuestions(day,'extra')];
 return pool.filter(row=>row.subject===subject)[day%5].q;
}

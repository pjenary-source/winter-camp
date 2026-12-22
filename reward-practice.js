import {subjects} from './course.js';

const fill = (question, answer, lesson, alternatives = []) => ({question, fill:[String(answer), ...alternatives], hint:'先找题目里决定答案的线索。', lesson});
const pick = (question, choices, key, lesson) => ({question, choices, key, lesson});
const sound = (word, answer, sentence, lesson) => ({
  question: '读句子，给「'+word+'」注音。'+sentence, word, pinyin:answer.split(' '), lesson,
});

const chinese = {
  spelling: [
    sound('提醒','tí xǐng','班长提醒我们带好手套。','醒是 xing，韵母 ing。'),
    sound('冰层','bīng céng','清晨的冰层又厚了一点。','冰收在 ing，层收在 eng。'),
    sound('信封','xìn fēng','她把路线图折好，放进信封。','信收在 in，封收在 eng。'),
    sound('凌晨','líng chén','救援队凌晨出发。','凌是 ing，晨是 en。'),
    sound('星辰','xīng chén','夜空下，远近的星辰一起闪烁。','星收在 ing，辰收在 en。'),
    sound('山峰','shān fēng','我们从山脚望见那座山峰。','山是 an，峰是 eng。'),
  ],
  reading: [
    pick('雨停以后，小雨把伞架搬回门内，又把湿地板擦干。哪一句评价最有根据？',['她照顾到了后来进门的人。','她从来不会犯错。','她嫌别人走得太慢。'],0,'她擦去地上的水，能降低后来进门的人滑倒的风险。'),
    pick('记录写“已有二十多人报名”。哪种转述保留了原意？',['二十人已经报名。','报名人数超过二十人。','还有二十多人没报名。'],1,'“多”说明超过二十。“已”说的是报名的人。'),
    pick('布告写“预计周三恢复开放”。哪一句能从布告中推出？',['周三任何时候都能进去。','恢复开放一定在周三。','周三开放是目前的安排。'],2,'“预计”说的是当前预期，保留可能变化的余地。'),
    pick('阿岚迟迟没等到演出通知。不一会儿，她收到确认短信，担心自己记错集合时间。哪处写的是等待确认时的焦急？',['迟迟没等到演出通知。','不一会儿，她收到确认短信。','担心自己记错集合时间。'],0,'先找心情出现的阶段。“迟迟没等到”发生在收到确认之前。'),
    pick('原通知说“雨天改在室内集合，集合时间仍为九点”。给同学转述时要保留哪两个关键信息？',['雨天改为九点，地点另定。','下雨就取消集合，天气好九点到。','下雨时到室内，仍然九点集合。'],2,'“改在”限定地点，“仍为”保留原时间。'),
    pick('“走到桥头，他停下脚步，反复摸着空口袋。”哪一句清楚区分了文字和推测？',['他肯定把钥匙忘在家里了。','文中写他摸空口袋，他可能在找东西。','文中写他后悔了一整天。'],1,'动作由原文直接给出，“找东西”是根据动作推测的。'),
  ],
};
const english = {
  tense: [
    fill('Heavy snow ___ (stop) the match yesterday.','stopped','yesterday 表示过去。stop 是短元音加单个辅音结尾，先双写 p，再加 ed。'),
    fill('Did the guide ___ (choose) the shorter path?','choose','Did 已经表示过去，后面的动词用原形 choose。'),
    fill('So far, I have ___ (write) two pages of the report.','written','have 后接过去分词，write 的三个形式是 write–wrote–written。'),
    fill('Listen! Someone is ___ (knock) at the door.','knocking','Listen 指向正在发生的动作，is 后用 knocking。'),
    fill('My brother ___ (teach) me this trick last winter.','taught','last winter 指过去。teach 的过去式是不规则的 taught。'),
    fill('The ice is ___ (get) thinner in the sun.','getting','is 加动词 ing。get 重读短元音后只有一个 t，双写后再加 ing。'),
  ],
  structure: [
    fill('The notes inside the blue folder ___ (belong) to Nina.','belong','主语中心词是复数 notes。inside the blue folder 说明笔记在哪儿。'),
    fill('The label on these jars ___ (show) the date.','shows','主语中心词是单数 label。on these jars 修饰 label，jars 不决定动词。'),
    fill('Two boxes of chalk ___ (be) on the desk.','are','真正谈的是两盒。of chalk 说明盒子里装什么，boxes 决定用 are。'),
    fill('One of the doors at the far end ___ (lead) to the art room.','leads','主语中心词是 one。of the doors 缩小范围，at the far end 说明位置。'),
    fill('Fill in one word: The bus leaves ___ half past seven.','at','具体几点用 at。at half past seven 整体修饰 leaves，说明何时出发。'),
    pick('Which sentence correctly tells how the child spoke?',['She spoke quiet.','She spoke quietly.','She spoke a quiet.'],1,'quietly 修饰 spoke，说明怎么说。quiet 是形容词，可以修饰名词，如 a quiet child。'),
  ],
  meaning: [
    pick('“Kim brought a torch because the cave was dark.” Why did Kim bring it?',['The cave was dark.','Kim walked home.','Kim sold a ticket.'],0,'问 why，要找说明原因的部分。because 后说明带手电的理由。'),
    pick('“The team finished before sunset, but Mia stayed to tidy up.” Who stayed behind?',['The whole team.','Mia.','Everyone except Mia.'],1,'but 后把 Mia 单独拿出来说，stayed 的主语就是 Mia。'),
    fill('A place was too noisy, so we left. Which word tells why we left? Write the adjective.','noisy','noisy 描述那个地方的特点，是形容词。so 后说结果。'),
    pick('“First check the map. Then cross the bridge.” What should you do before crossing?',['Check the map.','Wait on the bridge.','Skip the first step.'],0,'first 和 then 标出先后顺序，before crossing 要选更早一步。'),
    pick('Which words explain where the missing key was found? In “I found the key under the bench yesterday.”',['the key','yesterday','under the bench'],2,'under the bench 修饰 found，说明找到钥匙的位置。'),
  ],
};

function mathQuestions(day, group) {
  return Array.from({length:8}, (_,index)=>{
    const n = 7 + day + index * 3;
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
  });
}

function reserve(day, subject, topic=subjects[subject][day].topic) {
  if (subject === 0) return /音/.test(topic) ? chinese.spelling : chinese.reading;
  if (subject === 1) return mathQuestions(day, /比/.test(topic)?'ratio':/图形/.test(topic)?'shape':/方程/.test(topic)?'equation':'fraction');
  if (/动词|变形/.test(topic)) return english.tense;
  if (/阅读|听力/.test(topic)) return english.meaning;
  return english.structure;
}

export function makeupQuestions(day, subject, task) {
  const used = new Set([...(task.steps ?? []), ...(task.follow ?? [])].map(q=>q.question));
  return reserve(day, subject, task.skill??task.topic).filter(q=>!used.has(q.question));
}

export function bonusQuestions(day, mode, priority = []) {
  const tasks = subjects.map((_,subject)=>{
    const reserveQuestions = reserve(day,subject);
    const from = day % reserveQuestions.length;
    const rotated = [...reserveQuestions.slice(from), ...reserveQuestions.slice(0, from)];
    return (mode === 'review' ? rotated.slice(0,2) : rotated.slice(2)).map(q=>({q,subject}));
  });
  const order = [...new Set(mode === 'review' ? [...priority,0,1,2] : [day%3,(day+1)%3,(day+2)%3])];
  const result = [];
  const limit = mode === 'review' ? 5 : 10;
  for (let index = 0; index < Math.max(...tasks.map(list=>list.length)); index++) {
    for (const subject of order) {
      const question = tasks[subject][index];
      if (question) result.push(question);
    }
  }
  return result.slice(0, limit);
}

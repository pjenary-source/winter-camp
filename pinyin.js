// A spelling check, not a tone test. Keep the two dots in ü distinct from u.
function plain(value){
 return String(value??'').trim().normalize('NFKC').toLowerCase()
  .normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g,'').normalize('NFC')
  .replace(/u:|v/g,'ü');
}
function clue(letter,expected,typed){
 const label='“'+letter+'”';
 if(!typed)return '给'+label+'补一个完整音节。';
 if(!/^[a-zü]+$/.test(typed))return label+'只填拼音字母，可以不标调。';
 const front=expected.endsWith('n'),back=expected.endsWith('ng');
 if((front&&typed.endsWith('ng'))||(back&&typed.endsWith('n'))){
  return label+(front?'收尾时舌尖抵上齿龈，是前鼻音。检查末尾有没有多写字母。':'收尾时舌根抬起，是后鼻音。检查末尾有没有少写字母。');
 }
 if(expected.replace(/^([zcs])h/,'$1')===typed.replace(/^([zcs])h/,'$1')){
  return label+(/^[zcs]h/.test(expected)?'开头要翘舌，再看看声母。':'开头是平舌音，再看看声母。');
 }
 if(expected.includes('ü'))return label+'的韵母有两点，键盘上也能用 v 表示 ü。';
 if(/^[jqx]u/.test(expected))return label+'开头的声母和 ü 相拼时，ü 头上的两点要去掉。';
 return '单独读一遍'+label+'，拆成声母和韵母，检查字母及顺序。';
}
// Isolate a typo in a joined answer by matching the intact syllables at both ends.
// Never accept an explicitly marked syllable boundary at the wrong position.
function syllables(input,expected){
 if(Array.isArray(input))return input.map(v=>plain(v).replace(/[0-5]$/,''));
 const value=plain(input);
 if(!value)return [];
 const pieces=value.replace(/([a-zü])[0-5]/g,'$1 ').trim().split(/[\s'’\-]+/);
 if(pieces.length!==1||expected.length===1)return pieces;
 let rest=pieces[0],i=0,j=expected.length-1;
 // In rengmin, the extra g belongs to 人, not 民. Try common finals and
 // initials before consuming an exact prefix, even with several such errors.
 const pattern=expected.map(part=>'('+part.replace(/ng?$/,'ng?').replace(/^([zcs])h?/,'$1h?')+')').join('');
 const aligned=new RegExp('^'+pattern+'$').exec(rest);
 if(aligned)return aligned.slice(1);
 const result=Array(expected.length).fill('');
 while(i<=j&&rest.startsWith(expected[i])){
   rest=rest.slice(expected[i].length);result[i]=expected[i];i++;
 }
 if(i>j){
   if(rest)result[j]+=rest;
   return result;
 }
 while(j>i&&rest.endsWith(expected[j])){
   rest=rest.slice(0,-expected[j].length);result[j]=expected[j];j--;
 }
 if(i===j)result[i]=rest;
 else return null;
 return result;
}
export function gradePinyin(q,input){
 const expected=q.pinyin.map(plain);
 const actual=syllables(input,expected);
 const all=expected.map((_,i)=>i);
 if(!actual||actual.length!==expected.length){
  return {ok:false,wrong:all,feedback:'请按顺序写出 '+expected.length+' 个音节。每个字的拼音用空格隔开，就能逐字检查。'};
 }
 const wrong=all.filter(i=>actual[i]!==expected[i]);
 const feedback=wrong.length?wrong.map(i=>{
  const hints=q.clues?.[i];
  return hints&&Object.hasOwn(hints,actual[i])?hints[actual[i]]:clue(q.word[i],expected[i],actual[i]);
 }).join(' '):
  q.word+' · '+q.pinyin.join(' ')+'。'+q.lesson;
 const nasalMix=wrong.some(i=>/ng?$/.test(expected[i])&&/ng?$/.test(actual[i])&&expected[i].replace(/ng?$/,'')===actual[i].replace(/ng?$/,''));
 return {ok:!wrong.length,wrong,feedback,nasalMix};
}
// Only loaded upon entering the shrine, never on the daily map.
const resources={
 "01.bin": "1798020336197-lfumd8o3.bin",
 "02.bin": "1798020362748-ps57gxx2.bin",
 "03.bin": "1798020362990-vg7fj7ba.bin",
 "04.bin": "1798020363137-vsvimw4x.bin",
 "05.bin": "1798020363249-z03cu5vx.bin",
 "06.bin": "1798020363544-52wj42b1.bin",
 "07.bin": "1798020363670-ruxxobp5.bin",
 "08.bin": "1798020363771-fzhcm7j2.bin",
 "09.bin": "1798020363891-rcpwego4.bin",
 "10.bin": "1798020364027-53wd01or.bin",
 "11.bin": "1798020364256-aafvtja0.bin",
 "12.bin": "1798020365213-75lkhulk.bin",
 "13.bin": "1798020365330-1e0qc18x.bin",
 "14.bin": "1798020365450-1oxlhnlq.bin",
 "15.bin": "1798020365578-lcs3lte8.bin",
 "16.bin": "1798020365910-77bmvzry.bin",
 "17.bin": "1798020366229-igb6b3ls.bin",
 "18.bin": "1798020366338-5dvkyloq.bin",
 "19.bin": "1798020366475-e9by76cu.bin",
 "20.bin": "1798020366589-0i2cvkf3.bin",
 "21.bin": "1798020366710-6ddfvo88.bin",
 "22.bin": "1798020367678-0pctmb0h.bin",
 "23.bin": "1798020367787-6wfxj8wj.bin",
 "24.bin": "1798020367910-d2s8wpo4.bin",
 "25.bin": "1798020368054-5piy701u.bin",
 "26.bin": "1798020368172-vmmvpykr.bin",
 "27.bin": "1798020368303-o7nyhipo.bin",
 "28.bin": "1798020368421-dl3gee43.bin",
 "east.bin": "1798020368553-h59uzlf7.bin",
 "north.bin": "1798020368668-tgxultj0.bin",
 "prologue-1.mp3": "1798020146494-6umv018x.mp3",
 "prologue-2.mp3": "1798020146652-os9bu8i3.mp3",
 "prologue-3.mp3": "1798020146760-uxq8fuqx.mp3",
 "south.bin": "1798020368786-rqog03lw.bin",
 "summon-east.mp3": "1798021407952-mubsfpr2.mp3",
 "summon-north.mp3": "1798021408168-r40q61fq.mp3",
 "summon-south.mp3": "1798021408398-ixhhjlsa.mp3",
 "summon-west.mp3": "1798021408270-jr557d7s.mp3",
 "west.bin": "1798020371862-mwfddzrr.bin"
};
const online=typeof location!=='undefined'&&/^https?:$/.test(location.protocol)&&location.hostname!=='tauri.localhost';
const url=(dir,key)=>online?'https://s1.j.cn/upload/'+resources[key]:dir+'/'+key;
export const modelUrl=id=>url('models',id+'.bin');
export const summonUrl=id=>url('audio','summon-'+id+'.mp3');
export const prologueUrl=i=>url('audio','prologue-'+(i+1)+'.mp3');

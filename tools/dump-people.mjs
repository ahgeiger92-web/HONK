// Who's who, for the Story Tree: run the dev build headless and write tools/people.json
//   givers: {questGiverId: {name, title}}  (the Quests page shows the title next to the name)
//   cast:   [{name, title}]                (the Connections page: everyone the relationship web can use)
// Run after adding or renaming characters:  python3 dev/build-dev.py && node tools/dump-people.mjs && python3 tools/extract-script.py
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b=await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:800,height:500}});
await p.goto(URL);await p.waitForTimeout(3000);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(500);
const out=await p.evaluate(()=>{const H=window.__honk;
 const ROLE={cook:'Cook at the diner',grocer:'Runs the market',hardware:'Hardware store',attendant:'Gas station attendant',mail:'Mail carrier',priest:'Priest',janitor:'Janitor',it:'IT guy',guard:'Security guard',firefighter:'Firefighter',teacher:'Teacher',farmer:'Farmer',trailer:'Lives in the trailer park',celebrity:'Local celebrity',teen:'Teenager, films everything',kid:'Kid',jogger:'Jogger',dogwalker:'Dog walker',shopper:'Shopper',baller:'Plays basketball',watch:'Neighborhood watch',bench:'Sits on the bench by the river',police:'Police officer',acofficer:'Animal control',cop:'Police officer',hoa:'HOA president',bus:'Bus driver',neighbor:'Neighbor'};
 const EXTRA={gerald:'Parrot · the pawn shop',vic:'Pawn & Loan',paulette:'Feathers & Threads',gwendolyn:'Bank teller',lionel:'Lawyer (by phone)',quack:'Pharmacist',turtle:'Turtle · the pond',raccoon:'Raccoon · behind the market',duck:'Duck · the pond',biscuit:'Dog'};
 const cap=s=>s?s[0].toUpperCase()+s.slice(1):'';
 const titleOf=(id,a)=>{if(EXTRA[id])return EXTRA[id];if(a.title){const t=String(a.title);return t.includes(' · ')?t.split(' · ').slice(1).join(' · '):t;}
  if(a.sp)return cap(a.sp)+(a.bio?' · '+String(a.bio).split(/(?<=\.) /)[0]:'');if(a.role)return ROLE[a.role]||cap(a.role);return '';};
 const givers={};for(const g of new Set(H.QUESTS.map(q=>q.g))){const a=(H.WILDID||{})[g]||(H.FRIENDS||[]).find(f=>f.id===g)||{};const name=a.name||(g==='lionel'?'Lionel Pemberton, Esq.':cap(g));givers[g]={name,title:titleOf(g,a)};}
 const cast=[],seen=new Set();const add=(name,title)=>{if(!name||seen.has(name))return;seen.add(name);cast.push({name,title:title||''});};
 const tw=new Set((H.TWN||[]).map(r=>r.n));for(const n of H.NPCS){if(n.role==='animal'||tw.has(n))continue;add(n.name,ROLE[n.role]||cap(n.role||''));}
 for(const f of H.FRIENDS||[])add(f.name,titleOf(f.id,f));
 for(const r of H.TWN||[]){let w='';try{w=H.LV_().twnWhat(r).split(' · ')[0];}catch(e){w='err '+e.message;}add(r.full,cap(w));}
 return {givers,cast};});
fs.writeFileSync('tools/people.json',JSON.stringify(out,null,1)+'\n');
console.log('givers',Object.keys(out.givers).length,'cast',out.cast.length);
await b.close();

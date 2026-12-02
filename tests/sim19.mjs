// Traffic on the road graph: varied routes, lights/stop signs obeyed, nobody stuck or off-road. Plus health and jail.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const H=window.__honk,g=H.goose,G=H.G,out=[];const st=n=>H.step(n,1/60);const log=m=>out.push(m);
 try{g.pos.set(0,0,-60);st(5);const TR=H.TR;log('junctions '+TR.J.length+': '+TR.J.filter(j=>j.kind==='light').length+' lights, '+TR.J.filter(j=>j.kind==='stop').length+' stop');
 const C=H.cars.filter(c=>c.tr);const seen=C.map(()=>new Set()),still=C.map(()=>0);let maxStill=0,off=0,overlap=0,redRun=0,stopRoll=0,samples=0;const seq=C.map(()=>[]);
 for(let f=0;f<60*180;f++){st(1);if(f%10)continue;samples++;
  C.forEach((c,i)=>{const jk=H.TR.jOf[c.tr.path[0]];if(jk>=0){seen[i].add(jk);if(seq[i][seq[i].length-1]!==jk)seq[i].push(jk);}
   if(c.v<.3)still[i]+=1/6;else still[i]=0;maxStill=Math.max(maxStill,still[i]);if(!H.onRoad(c.pos.x,c.pos.z))off++;
   for(const j of TR.J){const d=Math.hypot(j.x-c.pos.x,j.z-c.pos.z);if(j.kind==='light'&&d<6&&d>4.8&&c.v>3&&c.trJ===undefined){redRun++;}}});
  for(let i=0;i<C.length;i++)for(let k=i+1;k<C.length;k++)if(Math.hypot(C[i].pos.x-C[k].pos.x,C[i].pos.z-C[k].pos.z)<2)overlap++;}
 log(`3 min: ${C.length} cars, junctions visited per car avg ${(seen.reduce((a,s)=>a+s.size,0)/C.length).toFixed(1)} (min ${Math.min(...seen.map(s=>s.size))}), longest standstill ${maxStill.toFixed(0)} s, off-road samples ${off}, overlapping pairs ${overlap}`);
 log('sample routes: '+seq.slice(0,4).map(s=>s.slice(0,10).join('>')).join(' | '));
 const j=TR.J.find(j=>j.kind==='light');log('light at ('+j.x.toFixed(0)+','+j.z.toFixed(0)+') x:'+H.lightFor(j,'x')+' z:'+H.lightFor(j,'z'));
 // health: stand in traffic
 G.started=true;const hp0=H.HP.v;const c=C.find(c=>c.v>5)||C[0];let t=0;while(H.HP.v===hp0&&t<240){c.v=9;g.pos.set(c.pos.x+c.dir.x*(c.L/2+.3),0,c.pos.z+c.dir.z*(c.L/2+.3));g.air=false;g.bumpT=0;st(1);t++;}log('hit by car: hp '+hp0+' → '+H.HP.v.toFixed(0));
 const b0=H.SAVE.bread=100;H.hurtGoose(500,'fire');st(2);log('GOOSED shown '+document.getElementById('goosed').classList.contains('on')+' text "'+document.getElementById('goosedwhy').textContent+'" dead '+H.HP.dead);
 st(60*6);log('respawn: dead '+H.HP.dead+' hp '+H.HP.v+' at nest '+(Math.hypot(g.pos.x-H.NEST.x,g.pos.z-H.NEST.z)<3)+' bread '+b0+'→'+H.SAVE.bread+' menace '+G.menace);
 H.hurtGoose(40,'car');const h1=H.HP.v;st(60*12);log('regen: '+h1+' → '+H.HP.v.toFixed(0)+' after 12 s');
 // jail: money and bag
 H.SAVE.bread=50;H.INV.items.length;H.enterPrisonNow('busted');st(5);const P=G.prison;log('jail bread '+P.bread+' (town '+H.SAVE.bread+')');P.bread-=6;P.inv.spoon=1;log('after buying spoon: jail '+P.bread+' town '+H.SAVE.bread);
 H.invKey('KeyI');st(2);log('jail bag: '+document.getElementById('invui').textContent.slice(0,120));H.invKey('Escape');
 H.leavePrisonNow('release');st(2);log('after release: prison '+!!G.prison+' bread '+H.SAVE.bread);
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);
await p.evaluate(()=>{const H=window.__honk,g=H.goose;const j=H.TR.J.find(j=>j.kind==='light'&&Math.abs(j.x-36)<3);g.pos.set(j.x-9,0,j.z-14);g.h=Math.atan2(9,14);H.cam.yaw=0;H.cam.pitch=.25;H.G.time=13;H.step(40,1/60);});await p.waitForTimeout(800);await p.screenshot({path:'traffic.png'});
await p.evaluate(()=>{const H=window.__honk,g=H.goose;const j=H.TR.J.find(j=>j.kind==='stop');g.pos.set(j.x+8,0,j.z+10);g.h=Math.atan2(-8,-10);H.step(30,1/60);});await p.waitForTimeout(800);await p.screenshot({path:'stop.png'});console.log(errs.join('\n'));await b.close();

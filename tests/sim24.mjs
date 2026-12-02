// Jail fights: start one, trade blows, block, counter, win against a gang member and Tank; lose when hurt.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{const H=window.__honk,G=H.G,g=H.goose,out=[];const st=n=>H.step(n,1/60);try{st(5);H.enterPrisonNow('busted');H.closeDlg();st(10);G.time=13.5;st(5);const P=G.prison;
 // move every guard far away so nobody breaks it up
 for(const a of H.PR.guards){a.pos.set(H.PX+200,0,H.PZ+200);a.state='idle';}g.pos.set(H.PX+16,0,H.PZ+16);st(2);
 const m=H.PR.inmates.find(a=>a.gang&&!a.leader);m.pos.set(g.pos.x,0,g.pos.z+1);g.h=0;st(2);
 const face=()=>{g.h=Math.atan2(m.pos.x-g.pos.x,m.pos.z-g.pos.z);};face();H.fightPeck();out.push('fight started: '+!!m.fight+' hp '+m.fight.hp.toFixed(0)+'/'+m.fight.max+' bar shown '+(document.getElementById('fightbar').style.display));
 let hits=0,hp0=H.HP.v,t=0,saw='';while(m.fight&&m.fight.st!=='down'&&t<60*30){face();if(m.fight.st==='wind'){g.crouch=true;saw+='w';}else g.crouch=false;if(t%20===0&&H.fightPeck())hits++;st(1);t++;H.goose.pos.y=0;}
 g.crouch=false;out.push(`after ${(t/60).toFixed(1)} s: member ${m.fight?m.fight.st:'gone'}, goose hp ${hp0}→${H.HP.v.toFixed(0)}, wind-ups seen ${saw.length>0}, bread ${P.bread}, gang rep ${P.rep[m.gang]}`);
 // Tank
 H.HP.v=100;const T=H.PR.tank;T.pos.set(g.pos.x+1,0,g.pos.z);H.fightStart(T,'test');let tt=0;const face2=()=>{g.h=Math.atan2(T.pos.x-g.pos.x,T.pos.z-g.pos.z);};
 while(T.fight&&T.fight.st!=='down'&&tt<60*40){face2();g.crouch=T.fight.st==='wind';if(tt%18===0)H.fightPeck();st(1);tt++;}
 out.push(`Tank after ${(tt/60).toFixed(1)} s: ${T.fight?T.fight.st:'gone'} · P.tank ${P.tank} · goose hp ${H.HP.v.toFixed(0)}`);
 // losing: stand there and take it
 H.HP.v=40;const m2=H.PR.inmates.find(a=>a.gang&&!a.leader&&a!==m);m2.pos.set(g.pos.x,0,g.pos.z+1);H.fightStart(m2,'test');let t3=0;g.crouch=false;while(m2.fight&&t3<60*20){st(1);t3++;}out.push(`not fighting back: fight over after ${(t3/60).toFixed(1)} s, goose hp ${H.HP.v.toFixed(0)}, bar ${document.getElementById('fightbar').style.display}`);
 }catch(e){out.push('ERR '+e.message+e.stack);}return out.join('\n');}));
console.log(errs.join('\n')||'no errors');await b.close();

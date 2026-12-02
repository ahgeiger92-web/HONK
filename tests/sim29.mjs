// Brawling in town: tough NPCs fight back, others after two pecks; win → ragdoll + cash; lose when you don't block.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{const H=window.__honk,G=H.G,g=H.goose,out=[];const st=n=>H.step(n,1/60);try{st(5);
 const fightWith=(n,block)=>{g.pos.set(n.pos.x,0,n.pos.z-1.2);g.h=0;st(1);H.peck();let t=0;const c0=H.SAVE.cash,hp0=H.HP.v;while(n.fight&&t<60*30){g.h=Math.atan2(n.pos.x-g.pos.x,n.pos.z-g.pos.z);g.crouch=block&&n.fight.st==='wind';if(t%18===0&&block)H.peck();st(1);t++;}g.crouch=false;return `${(t/60).toFixed(1)} s, ${n.name} ragdolled ${!!n.rag}, cash ${c0}→${H.SAVE.cash}, goose hp ${hp0.toFixed(0)}→${H.HP.v.toFixed(0)}, menace ${G.menace.toFixed(0)}`;};
 const tough=H.NPCS.find(n=>n.role==='baller'&&n.active!==false)||H.NPCS.find(n=>['trailer','farmer','cook'].includes(n.role)&&n.active!==false);
 g.pos.set(tough.pos.x,0,tough.pos.z-1.2);g.h=0;st(1);H.peck();out.push(`pecked ${tough.name} (${tough.role}): fight ${!!tough.fight}, bar ${document.getElementById('fightbar')?.style.display}`);H.FIGHT.a&&0;
 tough.fight&&(tough.fight.st='approach');let t=0;const c0=H.SAVE.cash;while(tough.fight&&t<60*30){g.h=Math.atan2(tough.pos.x-g.pos.x,tough.pos.z-g.pos.z);g.crouch=tough.fight.st==='wind';if(t%18===0)H.peck();st(1);t++;}g.crouch=false;
 out.push(`won vs ${tough.name} after ${(t/60).toFixed(1)} s: ragdoll ${!!tough.rag}, cash ${c0}→${H.SAVE.cash}, goose hp ${H.HP.v.toFixed(0)}, menace ${G.menace.toFixed(0)}`);
 st(200);
 // a regular person: one peck, then a second
 const reg=H.NPCS.find(n=>n.active!==false&&!['baller','trailer','farmer','firefighter','cook','jogger','acofficer','kid','animal'].includes(n.role)&&!n.sit&&n!==tough);
 g.pos.set(reg.pos.x,0,reg.pos.z-1.2);g.h=0;st(1);H.peck();const f1=!!reg.fight;st(10);g.pos.set(reg.pos.x,0,reg.pos.z-1.2);g.h=0;st(1);H.peck();out.push(`${reg.name} (${reg.role}): fights after 1 peck ${f1}, after 2 pecks ${!!reg.fight}`);
 // losing: don't block, don't hit
 if(reg.fight){H.HP.v=40;let t3=0;while(reg.fight&&t3<60*20){st(1);t3++;}out.push(`not fighting back: over after ${(t3/60).toFixed(1)} s, goose hp ${H.HP.v.toFixed(0)}`);}
 }catch(e){out.push('ERR '+e.message+e.stack);}return out.join('\n');}));
console.log(errs.join('\n')||'no errors');await b.close();

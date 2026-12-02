// Minigames: shootaround, pickleball vs Pat, Putt-Putt Paradise.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
console.log(await p.evaluate(()=>{const H=window.__honk,g=H.goose,out=[];const st=n=>H.step(n,1/60);try{st(5);
 // basketball: shoot from three distances facing the far hoop
 H.bbStart();let t=0;const spots=[[76,46],[76,43],[76,40]];let si=0;while(H.MG.on==='bb'&&t<60*62){if(H.BB.state==='held'){const s=spots[si++%3];g.pos.set(s[0],0,s[1]);g.h=0;H.bbShoot();}st(1);t++;}
 out.push(`shootaround: ${H.BB.made}/${H.BB.shots} made, ${H.SAVE.bbBest||0} pts, bread ${H.SAVE.bread}`);H.closeDlg();
 // pickleball: run to the ring, face the other side, swing
 H.pbStart();t=0;while(H.MG.on==='pb'&&t<60*240){const PB=H.PB,b=PB.ball.position;if(PB.st==='fly'&&PB.toGoose){g.pos.set(PB.land.x-.4,0,PB.land.z);g.h=Math.PI/2+(Math.random()-.5)*.4;if(PB.bounces>=1&&b.y<1.3&&b.y>.1)H.pbClick();}st(1);t++;}
 out.push(`pickleball: you ${H.PB.me} – ${H.PB.them} Pat after ${(t/60).toFixed(0)} s, wins ${H.SAVE.pbWins||0}`);H.closeDlg();
 // golf: aim at the cup, pick power for the distance
 H.SAVE.cash=50;H.golfStart();t=0;const strokes=[];let lastH=-1;while(H.MG.on==='golf'&&t<60*300){const G2=H.GOLF;if(G2.st==='aim'){const L=G2.holes[G2.h],b=G2.ball.position;const d=Math.hypot(L.cup.x-b.x,L.cup.z-b.z);const want=Math.sqrt(2*2.2*(d+.3))/11;const a=Math.atan2(L.cup.x-b.x,L.cup.z-b.z);g.pos.set(b.x-Math.sin(a)*.9,0,b.z-Math.cos(a)*.9);g.h=a;st(1);H.golfClick();let k=0;while(H.GOLF.st==='swing'&&Math.abs(H.GOLF.pow-Math.min(1,want))>.02&&k<400){st(1);k++;}H.golfClick();}st(1);t++;}
 out.push(`mini golf: holes ${JSON.stringify(H.GOLF.total)} total ${H.GOLF.total.reduce((a,b)=>a+b,0)} best ${H.SAVE.golfBest}`);
 }catch(e){out.push('ERR '+e.message+e.stack);}return out.join('\n');}));
for(const [n,code] of [['golf.png',"(()=>{const H=window.__honk,g=H.goose;H.closeDlg();H.SAVE.cash=50;H.golfStart();H.GOLF.h=2;H.golfStart&&0;const L=H.GOLF.holes[2];H.GOLF.ball.position.set(L.tee.x,.1,L.tee.z);g.pos.set(L.tee.x-1.5,0,L.tee.z+1.5);g.h=Math.PI/2;H.cam.yaw=0;H.cam.pitch=.35;H.step(30,1/60);})()"],['pickle.png',"(()=>{const H=window.__honk,g=H.goose;H.MG.on=null;H.pbStart();g.pos.set(-60,0,-14);g.h=Math.PI/2;H.cam.pitch=.3;H.step(50,1/60);})()"],['hoops.png',"(()=>{const H=window.__honk,g=H.goose;H.MG.on=null;H.bbStart();g.pos.set(76,0,43);g.h=0;H.cam.pitch=.15;H.step(5,1/60);H.bbShoot();H.step(25,1/60);})()"]]){await p.evaluate(code);await p.evaluate(()=>{for(const id of ['hud','tut','banner','hint'])document.getElementById(id)?.classList.add('hidden');});await new Promise(r=>setTimeout(r,800));await p.screenshot({path:n});}
console.log(errs.join('\n')||'no errors');await b.close();

import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);
await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const H=window.__honk,g=H.goose,out=[];const st=n=>H.step(n,1/60);const log=m=>out.push(m);
 const at=(x,z,h=0)=>{g.pos.set(x,0,z);g.h=h;g.air=false;g.vy=0;g.swim=false;g.lastSwim=false;st(3);};
 const who=()=>H.NPCS.map(n=>`${n.name}:${n.active===false?'IN':n.state}/${n.blockKey||'-'}`).join(' ');
 try{
 st(10);log('7:30 '+who());
 const setT=(t)=>{H.G.time=t;st(2);};
 setT(9.5);st(600);log('9:30+10s '+who());
 // meeting
 setT(10.9);for(let i=0;i<2;i++)st(600);log('time '+H.G.time.toFixed(2)+' meeting '+H.G.meeting+' '+['GARY','EARL','PATRICK','TODD'].map(k=>H[k].state+'/'+H[k].blockKey+' '+H[k].pos.x.toFixed(1)+','+H[k].pos.z.toFixed(1)).join(' | '));
 H.G.time=12.2;st(2);log('meeting? '+H.G.meeting+' linda '+H.NPCS.find(n=>n.id==='barbara').pos.x.toFixed(1)+','+H.NPCS.find(n=>n.id==='barbara').pos.z.toFixed(1)+' '+H.NPCS.find(n=>n.id==='barbara').blockKey);
 at(-4,-10.5,0);for(let i=0;i<3;i++){H.doHonk(1);st(60);}log('order '+H.SAVE.done.includes('order')+' disrupt '+H.P.disrupt);
 // karaoke
 setT(17.9);st(60*40);log('todd '+H.TODD.state+'/'+H.TODD.blockKey+' wait '+H.TODD.waitT.toFixed(0)+' karaoke '+H.G.karaoke+' pos '+H.TODD.pos.x.toFixed(1)+','+H.TODD.pos.z.toFixed(1)+' y '+H.TODD.pos.y.toFixed(2));
 at(H.STAGE.x+.6,H.STAGE.z-.3,Math.PI);st(10);log('goose y on stage '+g.pos.y.toFixed(2));for(let i=0;i<3;i++){H.doHonk(1);st(60);}log('duet '+H.SAVE.done.includes('duet')+' '+H.P.duet);
 // train
 {const c0=H.TRAIN.cars[0].g.position;at(c0.x,c0.z-.6,0);H.peck();st(20);}log('train '+H.TRAIN.state+' rails '+H.SAVE.done.includes('rails'));
 // cams
 setT(10.5);for(const c of H.CAMS.slice(0,4)){at(c.x+Math.sin(c.yaw)*.6,c.z+Math.cos(c.yaw)*.6,c.yaw+Math.PI);H.flap();st(9);H.peck();st(5);log(' cam'+c.id+' broken '+c.broken+' gy '+g.pos.y.toFixed(2));st(40);}
 log('grid '+H.SAVE.done.includes('grid')+' bixby '+H.BIXBY.state+' '+H.BIXBY.active);st(60*20);log('after 20s bixby '+H.BIXBY.state+' broken '+H.CAMS.filter(c=>c.broken).length);
 // bell
 at(-44.75-0.0,1.05-0.6,0);for(let i=0;i<3;i++){H.peck();st(70);}log('bell '+H.SAVE.done.includes('bell')+' '+H.P.bells);
 // communion
 const w=H.OBJS.find(o=>o.kind==='wafers');at(w.pos.x,w.pos.z-.9,0);H.grabDrop();log('wafers '+(g.holding&&g.holding.name)+' patrick '+H.PATRICK.state);g.pos.set(H.NEST.x,0,H.NEST.z);st(5);log('line '+H.SAVE.done.includes('line'));H.grabDrop();
 // frank
 setT(10);st(30);at(H.FRANK.pos.x,H.FRANK.pos.z+1.5,Math.PI);H.friendInteract();st(200);log('frank sit '+H.FRANK.sit+' bubble '+(H.FRANK.bub&&H.FRANK.bub.textContent));
 // night
 setT(22.5);st(60*60);log('22:30 '+who());
 setT(6.0);st(30);log('6:00 '+who());
 }catch(e){log('ERR '+e.message+' '+e.stack);}
 return out.join('\n');});
console.log(r);console.log(errs.join('\n'));await b.close();

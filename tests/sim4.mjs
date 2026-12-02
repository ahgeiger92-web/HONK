import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const H=window.__honk,g=H.goose,out=[];const st=n=>H.step(n,1/60);const log=m=>out.push(m);
 const at=(x,z,h=0)=>{g.pos.set(x,0,z);g.h=h;g.air=false;g.vy=0;st(3);};
 try{ st(20);
 const fr=H.OBJS.find(o=>o.kind==='frisbee');at(fr.pos.x,fr.pos.z-.9,0);H.grabDrop();log('hold '+(g.holding&&g.holding.name));
 const x0=g.pos.z;H.peck();for(let i=0;i<180;i++){st(1);if(i%30===0)log(` t${i} fris ${fr.pos.x.toFixed(1)},${fr.pos.y.toFixed(2)},${fr.pos.z.toFixed(1)} thrown ${fr.thrown}`);}
 log('frisbee flew '+(fr.pos.z-x0).toFixed(1)+'m');
 // bonk 3 people
 for(const id of ['gary','ed','hank']){const n=H.NPCS.find(n=>n.id===id);const gn=H.OBJS.find(o=>o.kind==='gnome'&&!o.heldBy);n.state='react';n.stateT=5;at(n.pos.x,n.pos.z-3,0);gn.pos.set(g.pos.x,0,g.pos.z+.6);gn.rest=true;gn.heldBy=null;H.grabDrop();H.throwHeld();st(60);}
 log('beaned '+[...H.P.beaned].join(',')+' airmail '+H.SAVE.done.includes('airmail'));
 // fetch
 const D=H.DOG;H.SAVE.equip.dogtag=true;for(let k=0;k<3;k++){D.cd=0;D.state='heel';st(5);at(D.pos.x+2,D.pos.z,0);fr.heldBy=null;fr.pos.set(g.pos.x,0,g.pos.z+.6);fr.rest=true;fr.thrown=false;H.grabDrop();H.throwHeld();st(150);log(' landed d='+Math.hypot(fr.pos.x-D.pos.x,fr.pos.z-D.pos.z).toFixed(1)+' fr '+fr.pos.x.toFixed(1)+','+fr.pos.z.toFixed(1)+' dog '+D.state+' cd '+D.cd.toFixed(1)+' priya '+H.PRIYA.active+' rest '+fr.rest+' thrown '+fr.thrown);st(60*8);log(' dog '+D.state+' fetches '+H.P.fetches);}
 log('fetch '+H.SAVE.done.includes('fetch'));
 // wear hat
 const hat=H.OBJS.find(o=>o.kind==='hat');hat.heldBy=g;g.holding=hat;H.useItem();st(5);log('worn '+hat.worn+' hat y '+hat.pos.y.toFixed(2));
 // watering can soak
 const wc=H.OBJS.find(o=>o.kind==='wateringcan');g.holding=null;hat.worn=false;hat.heldBy=null;wc.heldBy=g;g.holding=wc;const n=H.NPCS.find(n=>n.id==='ed');at(n.pos.x-2,n.pos.z,Math.PI/2);H.useItem();st(10);log('soaked '+[...H.P.soaked].join(','));
 }catch(e){log('ERR '+e.message+e.stack);} return out.join('\n');});
console.log(r);console.log(errs.join('\n'));await b.close();

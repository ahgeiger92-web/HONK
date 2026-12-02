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
 try{
 st(30);
 // caught bug
 H.G.menace=95;st(30);at(H.DALE.pos.x+.5,H.DALE.pos.z);st(5);H.G.cut=0;
 // simulate timeout immediate: emulate G.cut negative path
 H.G.cut=0.01;st(5);log('cut '+H.G.cut);H.keys.KeyW=true;const x0=g.pos.x;st(30);H.keys.KeyW=false;log('moved after cut '+(Math.abs(g.pos.x-x0)+Math.abs(0)).toFixed(2)+' speed '+g.speed.toFixed(2));
 H.G.menace=0;H.DALE.cmode='leave';st(10);
 // chainsaw: grab
 const cs=H.OBJS.find(o=>o.kind==='chainsaw');at(cs.pos.x,cs.pos.z-.9,0);H.grabDrop();log('hold '+(g.holding&&g.holding.name)+' hank '+H.HANK.state);
 for(let i=0;i<3;i++){const t=H.TREES.find(t=>t.state==='up'&&!t.cut);t.cut=1;at(t.x-1.2,t.z,Math.PI/2);H.useTool();st(150);log(' tree '+t.state+' trees '+H.P.trees);}
 log('timber '+H.SAVE.done.includes('timber'));
 H.grabDrop();st(5);
 // tire pop on parked car
 for(let i=0;i<4;i++){const c=H.PARKED[i%2];const w=c.wheels[Math.floor(i/2)];const r=c.g.rotation.y;const wx=c.pos.x+w.lx*Math.cos(r)+w.lz*Math.sin(r),wz=c.pos.z-w.lx*Math.sin(r)+w.lz*Math.cos(r);const side=Math.sign(w.lx);at(wx+side*1.0,wz,side>0?-Math.PI/2:Math.PI/2);H.peck();st(5);}
 log('tires '+H.P.tires+' pressure '+H.SAVE.done.includes('pressure'));
 // megaphone
 const mg=H.OBJS.find(o=>o.kind==='megaphone');at(mg.pos.x,mg.pos.z-.9,0);H.grabDrop();log('mega hold '+(g.holding&&g.holding.name));
 for(const n of [H.ED,H.GARY,H.MIA,H.BARBARA,H.PRIYA,H.TYLER,H.KEVIN])n.pos.set(g.pos.x+3,0,g.pos.z+(Math.random()*4-2));
 H.doHonk(1);st(10);log('megaBest '+H.P.megaBest+' done '+H.SAVE.done.includes('megaphone'));H.grabDrop();st(60);
 // wrench + hydrant
 const wr=H.OBJS.find(o=>o.kind==='wrench');at(wr.pos.x,wr.pos.z-.9,0);H.grabDrop();log('wrench '+(g.holding&&g.holding.name));const hy=H.HYD[2];at(hy.x-1.2,hy.z,Math.PI/2);H.useTool();
 for(const n of [H.KEVIN,H.DAN,H.ROSA])n.pos.set(hy.x+1.5,0,hy.z+1);st(30);log('soaked '+[...H.P.soaked].join(',')+' geyser '+H.SAVE.done.includes('geyser'));H.grabDrop();st(10);
 // paint
 const pc=H.OBJS.find(o=>o.kind==='paintcan');at(pc.pos.x,pc.pos.z-.9,0);H.peck();st(10);log('puddles '+H.PUD.length+' tipped '+pc.tipped);
 const pd=H.PUD[0];at(pd.x,pd.z,0);H.keys.KeyW=true;st(60*12);H.keys.KeyW=false;log('prints '+H.P.prints+' paint '+H.SAVE.done.includes('paint'));
 // bananas
 for(let i=0;i<3;i++){const bn=H.OBJS.filter(o=>o.kind==='banana')[i];const n=[H.KEVIN,H.ROSA,H.GARY][i];bn.pos.set(n.pos.x,0,n.pos.z);bn.rest=true;n.lastSpd=1;n.state='route';n.slipCD=0;st(3);}
 log('slipped '+[...H.P.slipped].join(',')+' '+H.SAVE.done.includes('slip'));st(200);
 // friends
 for(const f of H.FRIENDS){at(f.pos.x+1,f.pos.z,0);if(f.swims&&f.id==='duck'){g.pos.set(f.pos.x+1,0,f.pos.z);}H.friendInteract();st(2);}
 log('gang '+H.P.gang+' '+H.SAVE.done.includes('gang')+' follows '+H.FRIENDS.map(f=>f.follow).join(','));
 at(10,-10,0);st(600);log('friends near '+H.FRIENDS.map(f=>Math.hypot(f.pos.x-g.pos.x,f.pos.z-g.pos.z).toFixed(1)).join(','));
 // mistaken
 H.G.menace=80;st(5);log('dale '+H.DALE.active+' '+H.DALE.cmode);const D=H.FRIENDS[2];H.DALE.cmode='hunt';H.DALE.pos.set(g.pos.x+10,0,g.pos.z);st(600);log('mistaken '+H.SAVE.done.includes('mistaken')+' dale '+H.DALE.cmode);
 // mail
 const mb=H.OBJS.find(o=>o.kind==='mailbag');at(H.ROSA.pos.x,H.ROSA.pos.z-.6,0);st(1);log('rosa carry '+(H.ROSA.carry&&H.ROSA.carry.name));const t0=H.grabTarget();log('tgt '+(t0&&t0.name));
 // jetpack
 H.SAVE.equip={jetpack:true};H.applyLook();at(19,44,0);g.pos.set(19,0,33);st(2);H.flap();H.keys.Space=true;st(60*2);log('jet y '+g.pos.y.toFixed(2)+' fuel '+g.fuel.toFixed(2));H.keys.Space=false;st(60*3);log('after y '+g.pos.y.toFixed(2));
 // box: hawaiian on car roof
 const bx=H.BOXES.find(b=>b.id==='hawaiian');log('box y '+bx.y.toFixed(2));
 }catch(e){log('ERR '+e.message+' '+e.stack);}
 return out.join('\n');});
console.log(r);await p.screenshot({path:'sim2.png'});console.log(errs.join('\n'));await b.close();

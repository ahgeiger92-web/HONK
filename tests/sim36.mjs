// Details 1: the goose. Footprints (mud/snow/wet feet), shake-off on people, feathers when hurt, indoor echo,
// honk ripples, flower sneeze, dozing off, ducks and bread, the reflection + first hiss, rain puddles.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const shots=process.argv[2];
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{const H=window.__honk;H.step(5,1/60);});
const out=await ev(()=>{const H=window.__honk,g=H.goose,o=[];const toasts=()=>[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent);
 const walk=(n)=>{H.keys.KeyW=true;H.step(n,1/60);H.keys.KeyW=false;H.step(2,1/60);};
 // 1. snow prints on grass, mud prints in rain
 H.WX.cover=.6;H.WX.wet=0;g.pos.set(-60,0,40);g.h=0;let p0=H.prI_();walk(90);o.push('snow prints '+(H.prI_()-p0));
 H.WX.cover=0;H.WX.wet=.8;let gx=0,gz=0;for(let i=0;i<500;i++){gx=-140+Math.random()*280;gz=-100+Math.random()*200;let ok=true;for(let k=0;k<8;k++)if(H.onWalk(gx,gz+k)||H.onRoad(gx,gz+k)||H.inPond(gx,gz+k,1.5))ok=false;if(ok)break;}g.pos.set(gx,0,gz);g.h=0;H.step(2,1/60);p0=H.prI_();walk(90);o.push('mud prints '+(H.prI_()-p0));H.WX.wet=0;
 // dry, no prints
 p0=H.prI_();walk(60);o.push('dry prints '+(H.prI_()-p0));
 // 2. swim then climb out next to a person -> shake + "Hey"
 const P=H.POND;g.pos.set(P.x,0,P.z);H.step(40,1/60);o.push('swimming '+g.swim);
 const n=H.NPCS.find(q=>q.state!=='hurt'&&!q.isFriend&&q.id!=='wendell');const ex=P.x+P.rx+1.6;g.pos.set(ex,0,P.z);n.pos.set(ex+1.2,0,P.z);n.state='idle';n.sayCD=0;H.step(70,1/60);
 o.push('shake idle seen, wetFeet '+H.DET.wetFeet.toFixed(1)+' bubble "'+(n.bubble&&n.bubble.textContent||n.lastSay||'')+'" bubbleT '+(n.bubbleT||0).toFixed(1));
 p0=H.prI_();g.pos.set(-20,0,8);walk(60);o.push('wet-feet prints on walk '+(H.prI_()-p0));H.DET.wetFeet=0;
 // 3. feathers
 const f0=H.FALLF.length;H.hurtGoose(14,'test');o.push('feathers dropped '+(H.FALLF.length-f0));H.step(240,1/60);o.push('feathers resting '+H.FALLF.filter(f=>f.rest).length+'/'+H.FALLF.length+' y '+H.FALLF.map(f=>f.m.position.y.toFixed(2)).join(','));
 // 4. ripples on honk at the water
 g.pos.set(P.x+P.rx+.6,0,P.z);g.h=-Math.PI/2;H.step(5,1/60);H.doHonk(2);H.step(30,1/60);o.push('honk at water ok');
 // 5. sneeze
 const fl=H.FLOWERS.find(([x,z])=>Math.abs(x)<120&&Math.abs(z)<100&&!H.inPond(x,z,1.5));o.push('flower beds '+H.FLOWERS.length);g.pos.set(fl[0],0,fl[1]);H.step(5,1/60);H.DET.sneezeCD=0;
 g.speed=0;const r=Math.random;Math.random=()=>.01;H.step(90,1/60);Math.random=r;o.push('sneeze queued '+(H.DET.sneezeCD>0)+' speed '+g.speed.toFixed(2)+' air '+g.air);return o;});
console.log(out.join('\n'));
await p.waitForTimeout(600);
console.log(await ev(()=>{const H=window.__honk,g=H.goose,o=['sneeze toast '+[...document.querySelectorAll('#feed .toast')].some(e=>e.textContent.includes('Achoo'))];
 // 6. doze
 g.pos.set(-30,0,30);g.speed=0;H.step(5,1/60);H.DET.stillT=44;H.step(90,1/60);o.push('dozing '+g.doze+(g.doze?'':` (st${H.DET.stillT.toFixed(1)} sp${g.speed.toFixed(2)} air${g.air} sit${g.sit} swim${g.swim} pk${g.peckT} hk${g.honkT} hs${g.hissT} hold${!!g.holding} dlg${!!H.G.dlg} car${!!H.DRV&&!!H.DRV.car})`));H.keys.KeyW=true;H.step(10,1/60);H.keys.KeyW=false;o.push('awake after moving '+!g.doze);
 // 7. ducks + bread
 const P=H.POND;g.pos.set(P.x+P.rx+2,0,P.z);g.holding={food:true,kind:'bread',name:'bread'};const a0=H.DUCKS.map(d=>d.a.toFixed(2));H.step(300,1/60);
 o.push('ducks angles '+a0.join(',')+' -> '+H.DUCKS.map(d=>(((d.a%6.283)+6.283)%6.283).toFixed(2)).join(',')+' (goose side ~0)');g.holding=null;H.step(2,1/60);
 // 8. reflection + mirror hiss
 g.pos.set(P.x+P.rx+.7,0,P.z);g.h=-Math.PI/2;g.speed=0;H.step(130,1/60);o.push('reflection on '+H.REFL.on+' meshes '+H.REFL.list.length+' visible '+H.REFL.list.filter(r=>r.m.visible).length+' mirror flag '+H.SAVE.det.mirror);
 o.push('mirror toast '+[...document.querySelectorAll('#feed .toast')].some(e=>e.textContent.includes('Another goose')));
 g.pos.set(-60,0,60);H.step(40,1/60);o.push('away: reflection on '+H.REFL.on+' visible '+H.REFL.list.filter(r=>r.m.visible).length);
 // 9. puddles
 H.WX.cover=0;H.WX.wet=.9;H.step(40,1/60);o.push('puddles visible '+H.PUDDLES.filter(q=>q.m.visible).length+'/'+H.PUDDLES.length);H.WX.wet=0;H.step(40,1/60);o.push('dry puddles visible '+H.PUDDLES.filter(q=>q.m.visible).length);
 // 10. indoor echo (no error)
 const I=H.INT.comm;g.pos.set(I.door.x,0,I.door.z+.6);H.step(2,1/60);H.enterInteriorNow(I);H.step(5,1/60);H.doHonk(1);H.step(5,1/60);H.exitInterior();H.step(3,1/60);o.push('indoor honk ok');
 return o.join('\n');}));
if(shots){await ev(()=>{const H=window.__honk,g=H.goose,P=H.POND;g.pos.set(P.x+P.rx+.5,0,P.z+1);g.h=-Math.PI/2;H.step(30,1/60);});await p.waitForTimeout(1200);await p.screenshot({path:shots+'/refl.png'});}
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();

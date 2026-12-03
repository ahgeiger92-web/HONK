// Details 3: weather and time. Umbrella theft, indoor drips, fog muffling, lamps at dusk, Sunday bells + quiet streets,
// rent notices, the Wednesday birthday cake, the moon + Flapula, and the snow day snow-goose.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const shots=process.argv[2];
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);const W=ms=>p.waitForTimeout(ms);
const hasToast=s=>ev(s=>[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent).find(t=>t.includes(s))||'(none)',s);
await ev(()=>{const H=window.__honk;H.step(5,1/60);window.setDay=(d,t)=>{const G=H.G;G.day=d;G.time=t;G.lastTime=t;};});
// 1. umbrella
console.log(await ev(()=>{const H=window.__honk,g=H.goose,o=[];H.wxSet('rain',true);H.WX.rain=.9;H.WX.kind='rain';const n=H.NPCS.find(q=>q.id==='priya');n.state='route';n.annoy=0;H.step(10,1/60);
 o.push('priya umbrella visible '+(n.umb&&n.umb.visible));g.pos.set(n.pos.x-1,0,n.pos.z);g.h=Math.atan2(n.pos.x-g.pos.x,n.pos.z-g.pos.z);g.holding=null;H.peck();H.step(5,1/60);
 o.push('goose holds '+(g.holding&&g.holding.name)+' umbGone '+n.umbGone+' visible now '+n.umb.visible);H.grabDrop();H.step(2,1/60);return o.join('\n');}));
await W(1400);console.log('umb toast:',(await hasToast('Umbrella')).slice(0,90));
// 2. drips indoors
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const I=H.INT.comm;g.pos.set(I.door.x,0,I.door.z+.6);H.step(2,1/60);H.enterInteriorNow(I);H.step(3,1/60);H.DET.wet=1;H.keys.KeyW=true;H.step(120,1/60);H.keys.KeyW=false;
 window._dn=H.DRIPS.filter(m=>m.visible).length;H.exitInterior();return 'exiting';}));
await W(600);console.log(await ev(()=>{const H=window.__honk;H.step(10,1/60);return 'drips inside '+window._dn+' after exit '+H.DRIPS.filter(m=>m.visible).length+' inside '+!!H.INSIDE_();}));
console.log('drip toast:',(await hasToast('Drip')).slice(0,80));
// 3. fog
console.log(await ev(()=>{const H=window.__honk;H.WX.rain=0;H.wxSet('clear',true);H.WX.fog=1;const f=H.fogMuffle();H.WX.fog=0;return 'fog muffle '+f.toFixed(2)+' clear '+H.fogMuffle().toFixed(2);}));
// 4. lamps at dusk
console.log(await ev(()=>{const H=window.__honk,G=H.G,o=[];for(const t of [16.6,16.9,17.1,17.3,17.5,17.7,18.5]){setDay(G.day,t);H.step(2,1/60);o.push(t+':'+H.LAMPS.b.filter(L=>L.lit).length+'/'+H.LAMPS.b.length);}setDay(G.day,12);H.step(2,1/60);return 'lamps lit '+o.join(' ');}));
// 5. Sunday
console.log(await ev(()=>{const H=window.__honk,G=H.G,g=H.goose;setDay(7,8.01);g.pos.set(0,0,-60);H.step(60,1/60);const hid=H.NPCS.filter(n=>n.sunHid).length;setDay(7,11.5);H.step(40,1/60);return 'sunday bell '+H.DET.sunBell+' townies hidden '+hid+' after 11:30 hidden '+H.NPCS.filter(n=>n.sunHid).length;}));
console.log('sunday toast:',(await hasToast('Sunday')).slice(0,80));
// 6. rent notices
console.log(await ev(()=>{const H=window.__honk,G=H.G,g=H.goose;setDay(9,9);H.step(40,1/60);const v=H.NOTICES.filter(m=>m.visible).length;const m=H.NOTICES[0];const s=Math.sign(m.position.z-H.HOUSES.find(h=>Math.abs(h.x-m.position.x)<2&&Math.abs(h.z-m.position.z)<5).z);
 g.pos.set(m.position.x,0,m.position.z+s*.6);g.h=s>0?Math.PI:0;H.step(2,1/60);g.holding=null;H.peck();H.step(2,1/60);setDay(10,9);H.step(40,1/60);return `notices visible ${v}/${H.NOTICES.length}, next day ${H.NOTICES.filter(m=>m.visible).length}`;}));
console.log('notice toast:',(await hasToast('NOTICE')).slice(0,100));
// 7. birthday (dow 3)
console.log(await ev(()=>{const H=window.__honk,G=H.G,g=H.goose;setDay(10,12);H.step(40,1/60);const vis=H.BDAY.g.visible;g.pos.set(H.BDAY.x,0,H.BDAY.z+2);H.step(40,1/60);
 const c=H.CAKE;g.pos.set(c.pos.x-.55,0,c.pos.z);g.h=Math.PI/2;H.step(2,1/60);g.holding=null;H.grabDrop();H.step(2,1/60);const held=g.holding===c;H.grabDrop();setDay(11,12);H.step(40,1/60);return `party ${vis} at ${H.BDAY.x.toFixed(0)},${H.BDAY.z.toFixed(0)} grabbed cake ${held} next day party ${H.BDAY.g.visible} cake gone ${c.gone}`;}));
console.log('bday toast:',(await hasToast('birthday')).slice(0,90));
// 8. moon (leave whatever house the notice/birthday tests wandered into)
await ev(()=>{const H=window.__honk;H.step(60,1/60);H.exitInterior();});await W(600);await ev(()=>{const H=window.__honk;H.goose.pos.set(0,0,10);H.step(5,1/60);});
console.log(await ev(()=>{const H=window.__honk,G=H.G,g=H.goose;let d=1;while(!(G.day=d,H.isFullMoon())&&d<20)d++;setDay(d,21);g.pos.set(0,0,10);H.step(40,1/60);const mv=H.MOON.visible;const F=H.WILDID&&H.WILDID.flapula;let said='';if(F){g.pos.set(F.pos.x+3,0,F.pos.z);H.DET.flapT=0;H.step(40,1/60);said=(F.bubbleT||0).toFixed(1);}setDay(d+1,12);H.step(5,1/60);return `[inside ${!!H.INSIDE_()} car ${!!(H.DRV&&H.DRV.car)} prison ${G.prison} time ${G.time.toFixed(1)}] full moon day ${d} moon visible ${mv} flapula bubble ${said} noon moon ${H.MOON.visible}`;}));
console.log('moon toast:',(await hasToast('Full moon')).slice(0,80));
// 9. snow day
console.log(await ev(()=>{const H=window.__honk,G=H.G;setDay(G.day,10);H.WX.cover=.7;const n0=H.SNOWG.length;H.step(40,1/60);const n1=H.SNOWG.length;H.step(40,1/60);H.WX.cover=0;return `snow-geese ${n0} -> ${n1} (again ${H.SNOWG.length})`;}));
console.log('snow toast:',(await hasToast('Snow day')).slice(0,80));
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();

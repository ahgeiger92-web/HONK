// Ice cream truck: drives, pulls over, sells on foot, sells when stolen
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);
console.log(await ev(()=>{const H=window.__honk;H.SAVE.tut=99;H.G.time=12;const c=H.ICET.truck;const x0=c.pos.x,z0=c.pos.z;H.step(240,1/60);return `in traffic ${H.cars.includes(c)} moved ${Math.hypot(c.pos.x-x0,c.pos.z-z0).toFixed(1)} m notes ${H.ICET.note}`;}));
console.log(await ev(()=>{const H=window.__honk,c=H.ICET.truck;H.ICET.t=46;H.step(120,1/60);const sp=c.v;const g=H.goose;g.pos.set(c.pos.x+c.dir.z*(c.W/2+.8),0,c.pos.z-c.dir.x*(c.W/2+.8));H.step(2,1/60);H.SAVE.cash=50;H.friendInteract();const d=H.DLG_();const n0=H.OBJS.length;d.opts[0][1]();H.closeDlg();const ice=H.OBJS.slice(n0).some(o=>o.kind==='icecream');return `phase ${H.ICET.phase} speed ${sp.toFixed(2)} dlg ${!!d} opts ${d.opts.length} bought cone ${ice} cash ${H.SAVE.cash} stock ${c.stock}`;}));
await p.screenshot({path:'tests/out_icecream.png'});
console.log(await ev(()=>{const H=window.__honk,c=H.ICET.truck,g=H.goose;g.pos.set(c.pos.x+c.dir.z*(c.W/2+.8),0,c.pos.z-c.dir.x*(c.W/2+.8));H.step(3,1/60);H.stealPress();if(H.DRV.car!==c)return 'not in truck';H.step(30,1/60);
 const hint=H.spHint2(c);H.spKey('KeyE');let k=0;for(const n of H.NPCS){if(n.active===false||n.role==='animal'||k>=3)continue;n.pos.set(c.pos.x+3+k,0,c.pos.z+2);k++;}const cash0=H.SAVE.cash,s0=c.stock;H.step(600,1/60);return `stolen ${c.stolen} hint "${hint.replace(/<[^>]+>|&nbsp;/g,'').trim()}" jingle ${c.jingle} sold ${s0-c.stock} cash +${H.SAVE.cash-cash0}`;}));
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();

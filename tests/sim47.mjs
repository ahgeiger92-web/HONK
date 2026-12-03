// Dialogue camera: talking to a quest giver frames a two-shot with letterbox bars; mouse looks around; closing returns.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{const H=window.__honk;H.SAVE.tut=99;H.step(5,1/60);});
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const a=H.WILD.find(w=>w.name&&H.questsFor(w.id).length);if(!a)return 'no giver';
 g.pos.set(a.pos.x+1.4,0,a.pos.z+.4);g.speed=0;H.step(90,1/60);g.pos.set(a.pos.x+1.4,0,a.pos.z+.4);H.step(1,1/60);const c0=H.camera.position.clone();H.friendInteract();
 const dlg=H.G.dlg;window.__a=a;return `giver ${a.name}; dialog ${dlg} "${document.getElementById('pdname').textContent}" opts ${document.querySelectorAll('#pdopts button').length}; dcam on ${H.DCAM.on}; bars ${document.getElementById('dlgbars').className}`;}));
await p.waitForTimeout(1600);
console.log(await ev(()=>{const H=window.__honk,a=window.__a,g=H.goose,c=H.camera.position;const dG=c.distanceTo(g.pos),dA=Math.hypot(c.x-a.pos.x,c.z-a.pos.z);
 const fw=new (H.camera.position.constructor)();H.camera.getWorldDirection(fw);const toA=new (H.camera.position.constructor)(a.pos.x-c.x,0,a.pos.z-c.z).normalize();return `cam ${dG.toFixed(1)} m from goose, ${dA.toFixed(1)} m from ${a.name}; looking toward them ${(fw.x*toA.x+fw.z*toA.z).toFixed(2)}; fov ${H.camera.fov.toFixed(0)}`;}));
await p.screenshot({path:"tests/out_dcam0.png"});await ev(()=>document.getElementById("pdlg").style.visibility="hidden");await p.screenshot({path:"tests/out_dcam1.png"});await ev(()=>document.getElementById("pdlg").style.visibility="");await p.mouse.move(950,280);await p.waitForTimeout(500);
console.log(await ev(()=>{const H=window.__honk;const fw=new (H.camera.position.constructor)();H.camera.getWorldDirection(fw);return `after mouse right: mx ${H.DCAM.mx.toFixed(2)} dir ${fw.x.toFixed(2)},${fw.z.toFixed(2)}`;}));
await p.screenshot({path:'tests/out_dcam.png'});
await ev(()=>window.__honk.closeDlg());await p.waitForTimeout(1500);
console.log(await ev(()=>{const H=window.__honk;return `closed: dcam ${H.DCAM.on} k ${H.DCAM.k.toFixed(2)} bars "${document.getElementById('dlgbars').className}" fov ${H.camera.fov.toFixed(0)}`;}));
// a dialog with no options (or nobody nearby) doesn't trigger it
console.log(await ev(()=>{const H=window.__honk;H.showDlg('Mailbox','Nothing today.',[]);const a=H.DCAM.on;H.closeDlg();return 'plain dialog dcam '+a;}));
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();

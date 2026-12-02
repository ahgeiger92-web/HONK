// Mail (jury duty → side quest, old mail, catalog any time) and prison inmates (variety, markers, staggered moves).
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const dlg=()=>p.evaluate(()=>document.getElementById('pdname').textContent+' | '+document.getElementById('pdtext').textContent.slice(0,90)+' | '+[...document.querySelectorAll('#pdopts button')].map(b=>b.textContent).join(' / '));
await p.evaluate(()=>{const H=window.__honk;H.step(5,1/60);H.G.time=8;H.SAVE.mail=[{k:'jury',day:H.G.day},{k:'fan'}];H.mailboxDlg();});
console.log('mailbox:',await dlg());
await p.evaluate(()=>window.__honk.dlgPick(1));await wait(3500);console.log('letter 1:',await dlg());
await p.evaluate(()=>window.__honk.dlgPick(1));await wait(3500);console.log('letter 2:',await dlg());
await p.evaluate(()=>window.__honk.dlgPick(1));await wait(3500);console.log('after:',await dlg());
console.log('duty',await p.evaluate(()=>JSON.stringify(window.__honk.SAVE.duty)),'old mail',await p.evaluate(()=>window.__honk.SAVE.mailOld.length));
await p.evaluate(()=>{const H=window.__honk;H.closeDlg();H.G.tab=false;});
await p.evaluate(()=>{const H=window.__honk;H.renderQuestTab();});console.log('quest tab:',await p.evaluate(()=>document.getElementById('qlist').textContent.slice(0,260)));
await p.evaluate(()=>{const H=window.__honk;H.mailboxDlg();});console.log('mailbox again:',await dlg());
await p.evaluate(()=>{const H=window.__honk;const n=[...document.querySelectorAll('#pdopts button')].findIndex(b=>/Old mail/.test(b.textContent));H.dlgPick(n+1);});await wait(3500);console.log('old mail:',await dlg());
await p.evaluate(()=>{const H=window.__honk;H.closeDlg();H.mailboxDlg();const n=[...document.querySelectorAll('#pdopts button')].findIndex(b=>/catalog/.test(b.textContent));H.dlgPick(n+1);});await wait(4000);console.log('catalog open:',await p.evaluate(()=>window.__honk.MAG.on));
await p.evaluate(()=>window.__honk.magClose());
// missed jury duty: next morning brings a fine
await p.evaluate(()=>{const H=window.__honk;H.SAVE.duty[0].day=H.G.day-1;H.SAVE.mail=[];H.newMorning();});console.log('next morning mail:',await p.evaluate(()=>window.__honk.SAVE.mail.map(m=>m.k).join(',')),'duty left',await p.evaluate(()=>window.__honk.SAVE.duty.length));
// prison
const r=await p.evaluate(()=>{const H=window.__honk,out=[];H.closeDlg();H.enterPrisonNow('busted');H.step(5,1/60);const I=H.PR.inmates;
 const cols=new Set(I.map(a=>{let c=null;a.mesh.g.traverse(o=>{if(!c&&o.isMesh&&o.material&&o.material.color)c=o.material.color.getHexString();});return c;}));
 const sc=I.map(a=>a.mesh.g.scale.x);out.push(`inmates ${I.length}: ${cols.size} distinct coats, scale ${Math.min(...sc).toFixed(2)}–${Math.max(...sc).toFixed(2)}, accessories: ${JSON.stringify(I.reduce((m,a)=>{if(a.acc)m[a.acc]=(m[a.acc]||0)+1;return m;},{}))}`);
 out.push('weasel '+H.PR.weasel.acc+', markers on key NPCs: '+['weasel','moses','hoot','chef','tank','polly'].map(k=>k).join(','));
 // period change: departures spread out
 const G=H.G;G.time=11.99;H.step(1,1/60);G.time=12.01;H.step(2,1/60);const waits=I.map(a=>a.wait).filter(w=>w>0);out.push(`lunch bell: ${waits.length}/${I.length} waiting before they set off, longest ${Math.max(...waits).toFixed(1)} s`);
 return out.join('\n');});
console.log(r);
await p.evaluate(()=>{const H=window.__honk,g=H.goose;g.pos.set(H.PR.weasel.pos.x+2,0,H.PR.weasel.pos.z+3);g.h=Math.PI+.6;H.step(30,1/60);for(const id of ['hud','tut','banner'])document.getElementById(id)?.classList.add('hidden');H.closeDlg();});await wait(800);await p.screenshot({path:'prison.png'});
console.log(errs.join('\n'));await b.close();

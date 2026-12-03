// Dialogue bible pass 1: townspeople first meetings, shop/giver first meetings, crew meetings, Biscuit on the crew, reactions.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const dlg=()=>p.evaluate(()=>document.getElementById('pdname').textContent+' | '+document.getElementById('pdtext').textContent.replace(/\n/g,' / ').slice(0,140)+' | '+[...document.querySelectorAll('#pdopts button')].map(b=>b.textContent).join(' / '));
const ev=(f,a)=>p.evaluate(f,a);
await ev(()=>{const H=window.__honk;H.step(5,1/60);});
const out=async()=>{if(await ev(()=>!!window.__honk.INSIDE_())){await ev(()=>{window.__honk.G.cut=0;window.__honk.exitInterior();});await p.waitForTimeout(700);await ev(()=>window.__honk.step(3,1/60));}};
// townspeople: stand in front of each and press T twice
for(const id of ['linda','hank','rosa','patrick','marcus','otis','nan','dre','gus']){
 const r=await ev((id)=>{const H=window.__honk,g=H.goose;const n=H.NPCS.find(n=>n.id===id);if(!n||n.active===false)return id+': not around';n.state='route';n.speed=0;g.pos.set(n.pos.x,0,n.pos.z+1.4);g.h=Math.PI;H.step(1,1/60);const pr=H.npcChatPrompt();const ok=H.friendInteract();return id+' prompt: '+pr;},id);
 console.log(r);console.log('  first:',await dlg());await ev(()=>{window.__honk.closeDlg&&window.__honk.closeDlg();document.querySelector('#pdopts .dx')?.click();});
 await ev(()=>{const H=window.__honk;H.step(1,1/60);H.friendInteract();});console.log('  again:',await dlg());await ev(()=>document.querySelector('#pdopts .dx')?.click());await out();}
await out();
// crew: meet Sheldon, recruit; Biscuit
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const S=H.SHELDON;g.pos.set(S.pos.x,0,S.pos.z+1.2);H.step(1,1/60);H.friendInteract();return 'sheldon follow before pick: '+S.follow;}));
console.log('sheldon:',await dlg());await ev(()=>window.__honk.dlgPick(1));
console.log(await ev(()=>{const H=window.__honk,g=H.goose,D=H.DOG,P=H.PRIYA;H.step(2,1/60);const out=['sheldon follow: '+H.SHELDON.follow];D.state='heel';D.cd=99;g.pos.set(D.pos.x+1,0,D.pos.z);H.step(1,1/60);out.push('biscuitNear '+H.biscuitNear());H.friendInteract();return out.join(' | ');}));
console.log('biscuit:',await dlg());await ev(()=>window.__honk.dlgPick(1));
console.log(await ev(()=>{const H=window.__honk,g=H.goose,D=H.DOG;const out=[];H.step(10,1/60);out.push('dog follow '+D.follow+' state '+D.state);g.pos.x+=12;for(let i=0;i<300;i++)H.step(1,1/60);out.push('dog dist after walkaway '+Math.hypot(D.pos.x-g.pos.x,D.pos.z-g.pos.z).toFixed(2)+' visible '+D.g.visible);
 for(let i=0;i<8&&![H.SHELDON,D].some(f=>f.bub&&f.bub.style.display!=='none');i++){H.step(900,1/60);H.doHonk(1);H.step(2,1/60);}out.push('crew honk bubbles: '+[H.SHELDON,D].map(f=>f.bub&&f.bub.style.display!=='none'?f.bub.lastChild.textContent:'-').join(' || '));
 g.pos.set(D.pos.x+1,0,D.pos.z);H.step(1,1/60);H.friendInteract();const o=[...document.querySelectorAll('#pdopts button')].findIndex(b=>/Send her back/.test(b.textContent));if(o>=0)H.dlgPick(o+1);H.step(30,1/60);out.push('dismissed: follow '+D.follow+' state '+D.state);return out.join('\n');}));
await p.waitForTimeout(500);console.log(await ev(()=>{const H=window.__honk;H.step(30,1/60);return 'after send-back: follow '+H.DOG.follow+' state '+H.DOG.state;}));
// shop / giver first meetings
console.log(await ev(()=>{const H=window.__honk;H.giverTalk(H.WILDID.henrietta);return '';}));console.log('henrietta:',await dlg());await ev(()=>window.__honk.dlgPick(1));await p.waitForTimeout(900);console.log('henrietta then:',await dlg());
await ev(()=>document.querySelector('#pdopts .dx')?.click());
console.log(await ev(()=>{const H=window.__honk;H.giverTalk(H.WILDID.featherstone);return '';}));console.log('featherstone:',await dlg());
console.log(errs.join('\n')||'no errors');await b.close();

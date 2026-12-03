// Details 10: meta. Tips, save name + tab title, stats tab, achievements, crimes on the map, pause goose, credits,
// grudge contacts, horoscope, quit.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
console.log('menu note:',await p.evaluate(()=>document.getElementById('loadnote').textContent.slice(0,90)));
await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);const W=ms=>p.waitForTimeout(ms);
const hasToast=s=>ev(s=>[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent).find(t=>t.includes(s))||'(none)',s);
await ev(()=>{const H=window.__honk;H.step(5,1/60);});
console.log(await ev(()=>{const H=window.__honk,g=H.goose;H.keys.KeyW=true;H.step(120,1/60);H.keys.KeyW=false;for(let i=0;i<3;i++)H.doHonk(1);H.peck();H.step(40,1/60);H.SAVE.det.log.push({t:'Blew up a car',d:1,h:12,w:4,x:10,z:10});
 return `title "${document.title}"; stats honk ${H.SAVE.det.st.honk} peck ${H.SAVE.det.st.peck} steps ${H.SAVE.det.st.steps} dist ${H.SAVE.det.st.dist.toFixed(1)}; achievements ${H.SAVE.det.ach.join(',')}`;}));
console.log('ach toast:',(await hasToast('Achievement')).slice(0,70));
console.log(await ev(()=>{const H=window.__honk;H.toggleTab();document.querySelector('#tabbtns button[data-t="stats"]').click();const t=document.getElementById('statsl').textContent;H.toggleTab();return 'stats tab: '+t.slice(0,200);}));
console.log(await ev(()=>{const H=window.__honk;H.toggleBigMap();H.step(2,1/60);H.drawMap&&H.drawMap();H.toggleBigMap();return 'big map drawn';}));
console.log(await ev(()=>{const H=window.__honk;H.setPause(true);const line=document.getElementById('pgline').textContent;return 'pause goose: '+!!document.getElementById('pgoose')+' line "'+line+'"';}));
await W(700);console.log(await ev(()=>{const H=window.__honk;return 'pause line "'+document.getElementById('pgline').textContent+'"';}));
console.log(await ev(()=>{const H=window.__honk;H.rollCredits();const o=document.getElementById('creditsov');const t=o.textContent.slice(0,240);o.remove();H.setPause(false);return 'credits: '+t;}));
console.log(await ev(()=>{const H=window.__honk;H.SAVE.det.log.push({t:'Pecked Gary',d:1,h:9,w:1},{t:'Pecked Gary',d:1,h:9,w:1},{t:'Pecked Gary',d:1,h:9,w:1},{t:'Pecked Brad',d:1,h:9,w:1});H.grudgeDlg();return 'grudge: '+document.getElementById('pdtext').textContent.replace(/\n/g,' | ').slice(0,160);}));
console.log(await ev(()=>{const H=window.__honk;return 'horoscope: '+H.gazette().split('\n').find(l=>l.startsWith('HOROSCOPE'));}));
// reload: the save is named
await ev(()=>{const H=window.__honk;H.persist();});await p.reload();await p.waitForTimeout(1800);
console.log('after reload:',await ev(()=>{const e=document.getElementById('savename');return e?e.textContent:'(no save name)';}));
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();

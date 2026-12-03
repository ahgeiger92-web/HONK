// Build mode decor + hobbies: shop in build mode, buy/place/move/sell, hammock sleep, pool hygiene, bird bath,
// painting, grill (food -> bread), gardening (plant/water/ripen/eat), guitar; persistence after reload.
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,3).join('\n')));
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);
await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const ev=(f,a)=>p.evaluate(f,a);
const toastHas=s=>ev(s=>[...document.querySelectorAll('#feed .toast')].map(e=>e.textContent).filter(t=>t.includes(s)).pop()||'(none)',s);
await ev(()=>{const H=window.__honk;H.SAVE.tut=99;H.step(5,1/60);});
console.log(await ev(()=>{const H=window.__honk,g=H.goose,N=H.NEST_();g.pos.set(N.x+2,0,N.z);H.step(5,1/60);H.SAVE.bread=400;const can=H.fbCan();const r=H.fbKey('KeyB');H.step(2,1/60);
 const shop=document.getElementById('decshop');return `build mode can ${can} entered ${r} FB.on ${H.FB.on}; shop open ${shop&&shop.style.display}; items ${shop?shop.querySelectorAll('[data-dk]').length:0}`;}));
console.log(await ev(()=>{const H=window.__honk;const buy=k=>document.querySelector(`#decshop [data-dk="${k}"]`).click();for(const k of ['flamingo','gnome','hammock','pool','birdbath','easel','grill','planter','guitar','lamp','aquarium','armchair'])buy(k);
 const n=H.SAVE.decor.length;const sel=H.FB.sel;const L0=JSON.stringify(H.SAVE.flay[sel]);H.fbKey('KeyW');H.fbKey('KeyQ');const L1=JSON.stringify(H.SAVE.flay[sel]);const ok=H.FB.list.every(H.fbValid);
 return `bought ${n}, bread ${H.SAVE.bread}; selected ${sel} ${L0} -> ${L1}; all valid ${ok}; ui: ${document.getElementById('fbui').textContent.slice(0,160)}`;}));
console.log(await ev(()=>{const H=window.__honk;const b0=H.SAVE.bread;const f=H.SAVE.decor.find(d=>d.k==='flamingo');H.FB.sel=f.id;H.fbKey('KeyX');const sold=!H.SAVE.decor.find(d=>d.id===f.id);H.fbKey('KeyC');const v=H.FB.list.filter(id=>!H.fbValid(id));H.fbKey('Enter');H.step(5,1/60);window.__inv=v.join(',');
 return `invalid [${window.__inv}] sold flamingo ${sold} (+${H.SAVE.bread-b0}); FB.on ${H.FB.on}; mood ${H.moodVal().toFixed(0)}; decor mood ${H.decorMood()}`;}));
await p.screenshot({path:'tests/out_decor.png'});
// stations: walk to each
const at=async(k)=>ev(k=>{const H=window.__honk,g=H.goose;const d=H.SAVE.decor.find(d=>d.k===k);const o=H.FURN[d.id].position;g.pos.set(o.x+1.05,0,o.z);g.speed=0;H.step(2,1/60);return H.detPrompt()||'(no prompt)';},k);
console.log('pool:',await ev(()=>{const H=window.__honk,g=H.goose;const d=H.SAVE.decor.find(d=>d.k==='pool');const o=H.FURN[d.id].position;g.pos.set(o.x,0,o.z);H.LF.hyg=20;H.step(120,1/60);return 'hygiene 20 -> '+H.LF.hyg.toFixed(1);}));
console.log('bird bath prompt:',await at('birdbath'),'|',await ev(()=>{const H=window.__honk;H.LF.hyg=30;H.peck();return 'hyg '+H.LF.hyg;}));
console.log('easel prompt:',await at('easel'));
console.log(await ev(()=>{const H=window.__honk;H.SAVE.sk.painting=40;H.peck();const a=!!H.HOB.act;H.step(60*6,1/60);return `painting started ${a}; dialog "${document.getElementById('pdname').textContent}": ${document.getElementById('pdtext').textContent.slice(0,160)}`;}));
await ev(()=>window.__honk.closeDlg());
console.log('grill prompt:',await at('grill'));
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const o=H.OBJS.find(o=>o.food&&!o.gone&&!o.heldBy);o.heldBy=g;g.holding=o;const b0=H.SAVE.bread;H.step(1,1/60);const pr=H.detPrompt();H.peck();H.step(60*4,1/60);return `holding ${o.kind}: prompt "${pr}" -> bread +${H.SAVE.bread-b0}; food gone ${o.gone}`;}));
console.log('grill toast:',(await toastHas('Grilled')).slice(0,150));
console.log('planter prompt:',await at('planter'));
console.log(await ev(()=>{const H=window.__honk;H.peck();const p=Object.values(H.SAVE.hob.plots)[0];H.step(1,1/60);H.peck();const w=p.w;H.G.day+=1;H.step(30,1/60);const ex=Object.values(H.DMESH).find(e=>e.crop);const kids=ex.crop.children.length;const pr=H.detPrompt();const h0=H.LF.hunger=40;H.peck();return `planted ${p.k}, watered ${w}; a day later crop meshes ${kids}, prompt "${pr}"; ate: hunger 40 -> ${H.LF.hunger.toFixed(0)}; plots left ${Object.keys(H.SAVE.hob.plots).length}`;}));
console.log('harvest toast:',(await toastHas('Harvest')).slice(0,160));
console.log('guitar prompt:',await at('guitar'));
console.log(await ev(()=>{const H=window.__honk;H.peck();H.step(60*7,1/60);return 'guitar xp '+(H.SAVE.sk.guitar||0).toFixed(1);}));
console.log('guitar toast:',(await toastHas('notes landed')).slice(0,150));
// hammock = bed
console.log(await ev(()=>{const H=window.__honk,g=H.goose;const d=H.SAVE.decor.find(d=>d.k==='hammock');const o=H.FURN[d.id].position;g.pos.set(o.x,0,o.z+.2);H.step(2,1/60);H.toggleSit();H.step(250,1/60);const s=g.sleep;H.keys.KeyW=true;H.step(5,1/60);H.keys.KeyW=false;return 'hammock sleep '+s+'; skills '+['painting','cooking','gardening','guitar'].map(k=>k+' '+H.skLv(k)).join(', ');}));
// persists
await ev(()=>window.__honk.persist());await p.reload();await p.waitForTimeout(1800);await p.click('#bCont',{timeout:60000}).catch(()=>p.click('#bNew'));await p.waitForTimeout(300);
console.log('after reload:',await ev(()=>{const H=window.__honk;return `decor ${H.SAVE.decor.length} meshes ${H.SAVE.decor.filter(d=>H.FURN[d.id]&&H.FURN[d.id].parent).length}; art ${H.SAVE.hob.art}`;}));
console.log('errors:',errs.length?errs.join('\n'):'none');await b.close();

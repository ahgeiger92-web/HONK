import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:580}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+'\n'+(e.stack||'').split('\n').slice(0,4).join('\n')));
await p.goto(URL);await p.waitForTimeout(2500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(2500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const H=window.__honk,g=H.goose,out=[];const st=n=>H.step(n,1/30);const log=m=>out.push(m);const S=H.SAVE_();const dlg=()=>document.getElementById('pdtext').textContent.slice(0,120)+' | '+[...document.querySelectorAll('#pdopts button')].map(b=>b.textContent.slice(0,30)).join(' / ');
 try{st(5);S.bread=500;S.cash=0;
 // pickpocket: get behind an NPC
 const n=H.NPCS.find(n=>n.active!==false&&!n.sit&&n.role!=='kid'&&n.id!=='dale');log('target '+n.name);n.state='route';const tries=[];for(let k=0;k<6&&!(g.holding&&g.holding.kind==='wallet');k++){n.pickT=0;const nf={x:Math.sin(n.rot),z:Math.cos(n.rot)};g.pos.set(n.pos.x-nf.x*1,0,n.pos.z-nf.z*1);g.h=Math.atan2(n.pos.x-g.pos.x,n.pos.z-g.pos.z);g.crouch=true;tries.push(H.tryPickpocket()+':'+(g.holding?'got':'fail'));H.closeDlg();}
 log('pickpocket tries '+tries.join(',')+' holding '+(g.holding&&g.holding.name)+' cash in it '+(g.holding&&g.holding.cash));g.crouch=false;
 // Rocco opens it
 const R=H.ROCCO;R.pos.set(g.pos.x+1.5,0,g.pos.z);H.moneyTalk();log('rocco: '+dlg());H.dlgPick(1);log('cash '+S.cash);
 // bread refused at a human shop
 H.enterInteriorNow(H.INT.threads,'door');st(2);const T=H.INT.threads;g.pos.set(T.X(2.5),0,T.Z(2.4));st(1);H.townTalk();H.dlgPick(2);st(2);log('toast: '+[...document.querySelectorAll('#toasts *')].slice(-1).map(e=>e.textContent).join(''));H.closeDlg();H.G.cut=0;H.exitInterior();
 // phone: buy from Vic, call Rocco
 S.cash+=200;H.enterInteriorNow(H.INT.pawn,'door');const P=H.INT.pawn;g.pos.set(P.X(0),0,P.Z(-1.2));st(1);H.vicTalk();log('vic: '+dlg());H.dlgPick(1);log('phone '+S.phone+' cash '+S.cash);H.closeDlg();
 H.phoneUse();log('phone1: '+dlg());H.closeDlg();H.phoneUse();log('contacts: '+dlg());H.dlgPick(1);log('rocco follow '+R.follow+' near '+R.pos.distanceTo(g.pos).toFixed(1));
 // rob pawn (with mask)
 S.found.push('robbermask');S.equip.robbermask=true;H.applyLook();const m0=H.G.menace;H.robStoreNow('pawn',{name:'Vic',pos:g.pos});log('rob: '+dlg());H.dlgPick(1);log('cash '+S.cash+' menace '+m0.toFixed(0)+'->'+H.G.menace.toFixed(0));H.closeDlg();H.robStoreNow('pawn',{name:'Vic',pos:g.pos});log('rob again: '+dlg());H.closeDlg();
 H.G.cut=0;H.exitInterior();H.G.cut=0;
 // bank vault with Rocco
 H.enterInteriorNow(H.BANK,'door');st(2);R.pos.set(g.pos.x+1,0,g.pos.z);R.follow=true;g.pos.set(H.VAULT.x,0,H.VAULT.z+.8);st(1);H.bankTalk();log('vault: '+dlg());H.dlgPick(1);st(30*9);log('vault open '+H.VAULT.open+' menace '+H.G.menace.toFixed(0));
 const bag=H.VAULT.loot[0];g.pos.set(bag.pos.x,0,bag.pos.z+.7);g.h=Math.PI;st(2);H.grabDrop();log('holding '+(g.holding&&g.holding.name)+' $'+(g.holding&&g.holding.cash));
 H.G.cut=0;H.exitInterior();
 }catch(e){log('ERR '+e.message+e.stack);}return out.join('\n');});
console.log(r);await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>{const H=window.__honk;H.step(5,1/30);return 'after exit inside='+H.G.inside+' dlg '+document.getElementById('pdtext').textContent.slice(0,120);}));
console.log(errs.slice(0,6).join('\n'));await b.close();

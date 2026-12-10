/* ---------- Dev Mode (Settings checkbox) ----------
   For play-testing. F2 turbo walk (x4), F4 skips an hour, F9 refills needs and clears menace,
   clicking the big map teleports, F8 files a bug report: a picture of the 3D view, your note, and where/when.
   On the hosted page reports go to the artifact's own storage (assets for the picture, db collection
   "devreports" for the rest) so Claude can read them back. Anywhere else they download as files. ---------- */
const DEV={turbo:false,el:null,api:null,n:0,open:false};
(async()=>{try{if(window.claude&&claude.use){const [a,d,dl]=await Promise.all([claude.use('assets'),claude.use('db'),claude.use('downloads')]);DEV.api={a,d,dl};}}catch(e){}})();
/* the checkbox sits at the top of Settings (at the bottom it was below the fold on shorter screens); Ctrl+Shift+D toggles it from anywhere */
{const box=$('settings');const f=document.createElement('label');f.className='chk';f.title='F2 turbo · F4 +1 hour · F7 script editor · F8 or mouse forward: bug report · F9 refill · map click teleports';
 f.innerHTML='<span>Dev Mode <small style="opacity:.6;font-weight:400">(Ctrl+Shift+D · F7 script editor · F8 bug report)</small></span><input type="checkbox" id="sDev">';const h=box.querySelector('h3');h?h.after(f):box.appendChild(f);
 const setDev=on=>{S.dev=on;$('sDev').checked=on;if(!on)DEV.turbo=false;persist();devBadge();};
 $('sDev').checked=!!S.dev;$('sDev').onchange=e=>setDev(e.target.checked);
 document.addEventListener('keydown',e=>{if(e.code==='KeyD'&&e.ctrlKey&&e.shiftKey&&!e.repeat){e.preventDefault();e.stopPropagation();setDev(!S.dev);toast(`<em>Dev Mode ${S.dev?'on':'off'}</em>${S.dev?'F7 opens the script editor. F8 files a bug report.':'Back to being a normal goose.'}`);}},true);
 const st=document.createElement('style');st.textContent='.card{scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.35) transparent}.card::-webkit-scrollbar{width:8px}.card::-webkit-scrollbar-thumb{background:rgba(255,255,255,.35);border-radius:4px}';document.head.appendChild(st);}
function devBadge(){if(!DEV.el){DEV.el=document.createElement('div');DEV.el.style.cssText='position:fixed;left:8px;bottom:58px;font:700 11px Inter,Arial;color:#ffd84d;background:rgba(0,0,0,.6);padding:3px 8px;border-radius:6px;z-index:60;cursor:pointer;user-select:none';DEV.el.title='Click to file a bug report (F8)';DEV.el.onclick=()=>devShot();document.body.appendChild(DEV.el);}
 DEV.el.style.display=S.dev&&G.started?'block':'none';DEV.el.textContent='DEV'+(DEV.turbo?' · TURBO':'')+' · F8 report'+(DEV.n?' · '+DEV.n+' filed':'');}
{const _f=lifeSpeedMul;lifeSpeedMul=function(){return _f()*(S.dev&&DEV.turbo?4:1);};}
{const _f=wpSet;wpSet=function(x,z,label){_f(x,z,label);if(S.dev&&label==='Map waypoint'&&!INSIDE&&!DRV.car&&!G.prison)devTp(x,z);};}
function devTp(x,z){const p={x,z};collide(p,.32,0);goose.pos.set(p.x,surfaceY(p.x,p.z,40),p.z);goose.speed=0;goose.vy=0;goose.air=false;goose.swim=false;goose.sit=false;goose.sleep=false;goose.push.set(0,0,0);if(G.bigMap)toggleBigMap();toast(`<em>Dev</em>Teleported to ${Math.round(p.x)}, ${Math.round(p.z)}.`);}
addEventListener('keydown',e=>{if(!S.dev||!G.started||devBusy())return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
 if(e.code==='F2'){DEV.turbo=!DEV.turbo;toast(`<em>Dev</em>Turbo ${DEV.turbo?'on (4x walk)':'off'}.`);}
 else if(e.code==='F4'){G.time=(G.time+1)%24;toast(`<em>Dev</em>+1 hour.`);}
 else if(e.code==='F8')devShot();
 else if(e.code==='F9'){LF.hunger=100;LF.energy=100;LF.hyg=100;goose.stam=100;goose.tired=false;G.menace=0;toast('<em>Dev</em>Needs full, menace cleared.');}
 else return;e.preventDefault();e.stopImmediatePropagation();devBadge();},true);
DET.slow.push(()=>devBadge());
/* the mouse's forward button files a report too: 08's mTrans calls devShot() before any key binding gets it */
/* a report window that went away without closing (a reload of the HUD, a teleport) must not block the next one */
function devBusy(){if(DEV.open&&!(DEV.ov&&DEV.ov.isConnected&&DEV.ov.style.display!=='none')){DEV.open=false;G.paused=!!DEV.wasPaused;}return DEV.open;}
function devCtx(){const tx=id=>{const el=$(id);return el&&!el.classList.contains('hidden')?(el.innerText||'').trim().slice(0,600):'';};
 const h=Math.floor(G.time),m=Math.floor((G.time-h)*60);
 return {pos:[+goose.pos.x.toFixed(1),+goose.pos.y.toFixed(1),+goose.pos.z.toFixed(1)],heading:+goose.h.toFixed(2),cam:[+camera.position.x.toFixed(1),+camera.position.y.toFixed(1),+camera.position.z.toFixed(1)],
  day:G.day||1,time:`${h}:${String(m).padStart(2,'0')}`,inside:INSIDE?(INSIDE.name||INSIDE.id||'interior'):null,car:DRV.car?(DRV.car.name||DRV.car.kind||'car'):null,prison:!!G.prison,menace:G.level,
  gfx:S.gfx,cel:!!S.cel,event:typeof REV!=='undefined'&&REV.cur?REV.cur.k||'event':null,prompt:tx('prompt'),feed:tx('feed'),screen:innerWidth+'x'+innerHeight};}
/* data: URL to Blob without fetch() (the hosted page's CSP blocks fetching data: URLs) */
function devBlob(u){const i=u.indexOf(',');const bin=atob(u.slice(i+1));const a=new Uint8Array(bin.length);for(let k=0;k<bin.length;k++)a[k]=bin.charCodeAt(k);return new Blob([a],{type:u.slice(5,u.indexOf(';'))});}
function devShot(){if(devBusy()||!S.dev||!G.started)return;inkRender(scene,camera);let img;try{img=canvas.toDataURL('image/jpeg',.88);}catch(e){img=null;}
 const ctx=devCtx();DEV.open=true;DEV.wasPaused=G.paused;G.paused=true;unlockPointer();for(const k in keys)keys[k]=false;
 const o=document.createElement('div');o.style.cssText='position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;font:14px Inter,Arial;color:#eee';
 o.innerHTML=`<div style="background:#1e2228;border:1px solid #444;border-radius:12px;padding:16px;width:min(560px,92vw);box-shadow:0 10px 40px #000a"><div style="font-weight:800;color:#ffd84d;margin-bottom:8px">BUG REPORT</div><img style="width:100%;border-radius:6px;display:block;background:#000"><div class="dc" style="font-size:11px;opacity:.7;margin:6px 0"></div><textarea rows="4" placeholder="What looks wrong or broken?" style="width:100%;box-sizing:border-box;background:#111;color:#fff;border:1px solid #555;border-radius:6px;padding:8px;font:14px Inter,Arial;resize:vertical"></textarea><div style="display:flex;gap:8px;justify-content:flex-end;margin-top:10px"><span class="st" style="margin-right:auto;align-self:center;font-size:12px;opacity:.8"></span><button class="btn" data-x>Cancel</button><button class="btn primary" data-s>Save report</button></div></div>`;
 document.body.appendChild(o);DEV.ov=o;const ta=o.querySelector('textarea'),st=o.querySelector('.st');if(img)o.querySelector('img').src=img;else o.querySelector('img').remove();
 o.querySelector('.dc').textContent=`Day ${ctx.day} ${ctx.time} · at ${ctx.pos[0]}, ${ctx.pos[2]}${ctx.inside?' · inside '+ctx.inside:''}${ctx.car?' · in '+ctx.car:''}`;
 for(const ev of ['keydown','keyup','keypress'])ta.addEventListener(ev,e=>{e.stopPropagation();if(ev==='keydown'&&e.key==='Escape')close();if(ev==='keydown'&&e.key==='Enter'&&(e.ctrlKey||e.metaKey))save();});
 setTimeout(()=>ta.focus(),30);
 function close(){o.remove();DEV.open=false;G.paused=DEV.wasPaused;devBadge();}
 async function save(){const btn=o.querySelector('[data-s]');if(btn.disabled)return;btn.disabled=true;st.textContent='Saving…';
  /* only plain values go in: a live game object (a loose cow, a house) loops back on itself and neither the page nor a file can hold it */
  const rep=JSON.parse(JSON.stringify(Object.assign({note:ta.value.trim().slice(0,4000),at:new Date().toISOString(),build:document.title},ctx),(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)&&k&&Object.getPrototypeOf(v)!==Object.prototype?undefined:v));
  try{const A=DEV.api;if(A&&A.d){if(img&&A.a){try{const up=await A.a.upload(devBlob(img));rep.image=up.id;}catch(e){rep.imageError=String(e&&(e.code||e.message)||e);}}await A.d.collection('devreports').add(rep);DEV.n++;close();toast('<em>Dev</em>Report saved. Tell Claude to check the dev reports.');return;}}catch(e){st.textContent='Could not save to the page ('+(e&&e.code||e&&e.message||'error')+'). Downloading instead…';}
  try{const stamp=rep.at.replace(/[:.]/g,'-');const dl=DEV.api&&DEV.api.dl;
   const files=[[`honk-bug-${stamp}.json`,new Blob([JSON.stringify(rep,null,1)],{type:'application/json'})]];if(img)files.unshift([`honk-bug-${stamp}.jpg`,devBlob(img)]);
   for(const [name,b] of files){if(dl){await dl.save({filename:name,data:b});}else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);}}
   DEV.n++;close();toast('<em>Dev</em>Report downloaded. Send Claude the files.');}catch(e){st.textContent='Saving failed: '+(e&&e.message||e);btn.disabled=false;}}
 o.querySelector('[data-x]').onclick=close;o.querySelector('[data-s]').onclick=save;}

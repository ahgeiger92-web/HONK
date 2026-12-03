/* =====================================================================
   SAVES · New game / Continue / Save / Load / checkpoints.
   Progress (SAVE) was already persisted continuously. A "snapshot" adds the
   world: day, clock, where the goose is, health. Loading writes the snapshot's
   SAVE back to localStorage and reloads the page, then drops the goose back
   in. A reload is the cleanest way to undo jail, chases and everything else.
   localStorage: honk-slots {manual:[3], auto:[...8]}, honk-world (autosave).
   sessionStorage: honk-boot {resume} or {fresh} to start straight into play.
   ===================================================================== */
const SV={calm:null,calmT:-99,troubleCP:false,lastAuto:-99,lastWorld:-99,lastMorning:0};
function svRead(k,d){try{return JSON.parse(localStorage.getItem(k)||'null')||d;}catch(e){return d;}}
function svWrite(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){toast('<em>Couldn’t save.</em>The browser’s storage is full. Delete an old save.','bad');return false;}}
function svSlots(){const s=svRead('honk-slots',{});if(!Array.isArray(s.manual))s.manual=[null,null,null];if(!Array.isArray(s.auto))s.auto=[];return s;}
/* outdoors, on foot, not in trouble: a place you can be dropped back into */
function svSafe(){return G.started&&!G.prison&&!INSIDE&&!DRV.car&&!HP.dead&&!goose.air&&!goose.swim&&!goose.rag&&!FB.on;}
function svWhere(){if(G.prison)return 'Westhaven County Correctional';if(INSIDE)return INSIDE.name||'Indoors';if(Math.hypot(goose.pos.x-NEST.x,goose.pos.z-NEST.z)<15)return 'Your nest';
 let b=null,bd=1e9;for(const o of BIG){if(!o.name)continue;const d=Math.hypot(o.x-goose.pos.x,o.z-goose.pos.z);if(d<bd){bd=d;b=o;}}const nm=b?String(b.name).toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase()):'Westhaven';return bd<30?'Near '+nm:'Westhaven';}
function svSnap(label){if(INV.loaded)SAVE.inv=INV.items.map(invRec);const safe=svSafe();
 const p=safe?goose.pos:{x:NEST.x+1.2,y:0,z:NEST.z};
 return {label,at:Date.now(),day:G.day||1,time:G.time,where:safe?svWhere():'Your nest',title:(typeof titleNow==='function'?titleNow():''),bread:SAVE.bread|0,
  st:{x:p.x,y:Math.max(0,p.y||0),z:p.z,h:safe?goose.h:0,hp:Math.max(25,HP.v|0),menace:safe&&G.level<=1?G.menace:0},save:JSON.stringify(SAVE)};}
function svAuto(snap){if(!snap)return;const s=svSlots();if(s.auto[0]&&s.auto[0].at===snap.at&&s.auto[0].label===snap.label)return;s.auto.unshift(snap);s.auto=s.auto.slice(0,8);svWrite('honk-slots',s);}
function svDesc(sn){return `Day ${sn.day} · ${fmtTime(sn.time)} · ${esc(sn.where)} · ${sn.bread} bread`;}
function svAgo(t){const m=Math.round((Date.now()-t)/60000);return m<1?'just now':m<60?m+' min ago':m<1440?Math.round(m/60)+' h ago':Math.round(m/1440)+' d ago';}

/* --- checkpoints, autosave --- */
DET.slow.push(()=>{if(!G.started||G.loading)return;
 if(svSafe()&&G.level<=1&&G.t-SV.calmT>20){SV.calm=svSnap('Before things got out of hand');SV.calmT=G.t;SV.troubleCP=false;}
 if(G.level>=3&&!SV.troubleCP&&SV.calm&&!G.prison){SV.troubleCP=true;svAuto(SV.calm);}
 if(svSafe()&&G.t-SV.lastWorld>30){SV.lastWorld=G.t;const w=svSnap('Autosave');svWrite('honk-world',{at:w.at,day:w.day,time:w.time,st:w.st});}
 if(svSafe()&&G.level<=1&&SV.lastMorning!==G.day&&G.time>=6&&G.time<11){SV.lastMorning=G.day;svAuto(svSnap(`Morning, day ${G.day}`));}});
{const _ep=enterPrisonNow;enterPrisonNow=function(...a){if(SV.calm){const s=svSlots();if(s.auto[0]&&s.auto[0].at===SV.calm.at){s.auto[0].label='Before you were arrested';svWrite('honk-slots',s);}else svAuto(Object.assign({},SV.calm,{label:'Before you were arrested'}));}SV.troubleCP=true;return _ep.apply(this,a);};}

/* --- loading = write SAVE back, reload, resume --- */
function svLoad(sn){try{localStorage.setItem('honk-save',sn.save);localStorage.removeItem('honk-world');sessionStorage.setItem('honk-boot',JSON.stringify({resume:sn.st,day:sn.day,time:sn.time,label:sn.label}));}catch(e){toast('<em>Couldn’t load.</em>The browser said no.','bad');return;}
 G.paused=true;$('slotsp').innerHTML='<div class="card" style="width:min(420px,100%);text-align:center"><h2>Loading…</h2><p class="note">Putting everything back where it was.</p></div>';setTimeout(()=>location.reload(),60);}
function svNew(){const keep={mods:SAVE.mods||{}};try{localStorage.setItem('honk-save',JSON.stringify(keep));localStorage.removeItem('honk-world');sessionStorage.setItem('honk-boot',JSON.stringify({fresh:1}));}catch(e){}
 G.paused=true;location.reload();}
function svApply(b){G.day=b.day||1;G.time=b.time!=null?b.time:7.5;G.lastTime=G.time;const r=b.resume;if(r){goose.pos.set(r.x,r.y||0,r.z);goose.h=r.h||0;goose.speed=0;goose.push.set(0,0,0);HP.v=r.hp||100;G.menace=r.menace||0;G.level=levelOf(G.menace);cam.pos.set(goose.pos.x-Math.sin(goose.h)*6,goose.pos.y+3,goose.pos.z-Math.cos(goose.h)*6);}
 SV.lastMorning=G.day;timeUpdate(0);}

/* --- UI --- */
{const d=document.createElement('div');d.id='slotsp';d.className='overlay hidden';d.style.zIndex='26';document.body.appendChild(d);}
function svClose(){$('slotsp').classList.add('hidden');$('slotsp').innerHTML='';}
function svCard(inner){const e=$('slotsp');e.innerHTML=`<div class="card" style="width:min(640px,100%)">${inner}</div>`;e.classList.remove('hidden');return e;}
function svRow(sn,btns){return `<div style="display:flex;gap:12px;align-items:center;justify-content:space-between;padding:10px 0;border-top:1px solid var(--line)"><div style="min-width:0"><b>${esc(sn?sn.label:'Empty slot')}</b><div class="note" style="margin-top:2px">${sn?svDesc(sn)+' · saved '+svAgo(sn.at):'Nothing here yet.'}</div></div><div style="display:flex;gap:8px;flex:none">${btns}</div></div>`;}
function svConfirm(title,text,yes,fn){const e=svCard(`<h2>${title}</h2><p>${text}</p><div class="row" style="margin-top:18px"><button class="btn primary" id="svYes">${yes}</button><button class="btn" id="svNo">Cancel</button></div>`);$('svYes').onclick=()=>{svClose();fn();};$('svNo').onclick=svClose;$('svNo').focus();}
function svSaveUI(){if(!G.started)return;if(G.prison){svCard('<h2>Save game</h2><p>You can’t save in prison. They took your pen. You don’t have thumbs anyway.</p><div class="row"><button class="btn primary" id="svNo">Back</button></div>');$('svNo').onclick=svClose;return;}
 const s=svSlots();const warn=svSafe()?'':'<p class="note">You’re indoors, in a car, or mid-air. This save will wake you up at your nest.</p>';
 const e=svCard(`<h2>Save game</h2>${warn}`+s.manual.map((sn,i)=>svRow(sn,`<button class="btn${sn?'':' primary'}" data-sv="${i}">${sn?'Overwrite':'Save here'}</button>`)).join('')+'<div class="row" style="margin-top:14px"><button class="btn" id="svNo">Back</button></div>');
 e.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>{const i=+b.dataset.sv;const go=()=>{const s2=svSlots();const sn=svSnap(`Save ${i+1}`);s2.manual[i]=sn;if(svWrite('honk-slots',s2)){toast(`<em>Saved.</em>${svDesc(sn)}`);svSaveUI();}};if(s.manual[i])svConfirm('Overwrite?',`Replace “${esc(s.manual[i].label)}” (${svDesc(s.manual[i])})?`,'Overwrite',go);else go();});$('svNo').onclick=svClose;}
function svLoadUI(){const s=svSlots();const any=s.manual.some(Boolean)||s.auto.length;
 const e=svCard(`<h2>Load game</h2>`+(any?'':'<p>No saves yet. Save from the pause menu, or play a little: checkpoints happen on their own.</p>')
  +'<h3 style="margin:14px 0 2px;font-size:13px;color:var(--dim)">YOUR SAVES</h3>'+s.manual.map((sn,i)=>svRow(sn,sn?`<button class="btn primary" data-ld="m${i}">Load</button><button class="btn" data-del="${i}" title="Delete">✕</button>`:'')).join('')
  +'<h3 style="margin:18px 0 2px;font-size:13px;color:var(--dim)">CHECKPOINTS</h3><p class="note" style="margin-top:0">Every morning, and the last calm moment before things got out of hand (or before an arrest).</p>'
  +(s.auto.length?s.auto.map((sn,i)=>svRow(sn,`<button class="btn" data-ld="a${i}">Load</button>`)).join(''):'<p class="note">None yet.</p>')
  +'<div class="row" style="margin-top:14px"><button class="btn" id="svNo">Back</button></div>');
 e.querySelectorAll('[data-ld]').forEach(b=>b.onclick=()=>{const k=b.dataset.ld;const sn=k[0]==='m'?s.manual[+k.slice(1)]:s.auto[+k.slice(1)];if(!sn)return;if(G.started)svConfirm('Load this save?','Anything since your last save is lost. The goose will not remember it. Probably.','Load',()=>svLoad(sn));else svLoad(sn);});
 e.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{const i=+b.dataset.del;svConfirm('Delete this save?',esc(svDesc(s.manual[i])),'Delete',()=>{const s2=svSlots();s2.manual[i]=null;svWrite('honk-slots',s2);svLoadUI();});});$('svNo').onclick=svClose;}
function svNewUI(){svConfirm('Start a new game?','This starts the whole game over: your bread, your stuff, your missions, your reputation. Your saves and checkpoints stay, so you can still load them later.','Start over',svNew);}
function svHasProgress(){return (SAVE.done&&SAVE.done.length)||(SAVE.bread|0)>0||(SAVE.det&&SAVE.det.log&&SAVE.det.log.length)||SAVE.tut>0;}

/* --- buttons: title screen and pause menu --- */
const startPlay=$('bNew').onclick;
{const bN=$('bNew'),row=bN.parentNode;
 const mk=(id,txt,cls)=>{const b=document.createElement('button');b.className='btn'+(cls?' '+cls:'');b.id=id;b.textContent=txt;return b;};
 const bL=mk('bLoad1','Load Game');row.insertBefore(bL,$('bSet1'));bL.onclick=svLoadUI;
 if(svHasProgress()){const bC=mk('bCont','Continue','primary');row.insertBefore(bC,bN);bN.classList.remove('primary');
  bC.onclick=()=>{const w=svRead('honk-world',null);startPlay();if(w)svApply({day:w.day,time:w.time,resume:w.st});};bN.onclick=svNewUI;}
 else bN.onclick=()=>startPlay();
 const pr=$('bResume').parentNode;const bS=mk('bSave','Save game'),bL2=mk('bLoad2','Load game'),bN2=mk('bNew2','New game');
 $('bRestart').style.display='none';pr.insertBefore(bS,$('bKeys'));pr.insertBefore(bL2,$('bKeys'));pr.insertBefore(bN2,$('bKeys'));
 bS.onclick=svSaveUI;bL2.onclick=svLoadUI;bN2.onclick=svNewUI;
 const vis=()=>{for(const b of [bS,bN2])b.style.display=G.started?'':'none';};vis();$('bSet1').addEventListener('click',vis);bN.addEventListener('click',vis);}
/* Esc closes the save/load panel first */
addEventListener('keydown',e=>{if(e.code==='Escape'&&!$('slotsp').classList.contains('hidden')){svClose();e.stopImmediatePropagation();}},true);

/* --- boot: after a Load or New Game, start straight into play --- */
{let b=null;try{b=JSON.parse(sessionStorage.getItem('honk-boot')||'null');sessionStorage.removeItem('honk-boot');}catch(e){}
 if(b){const go=()=>{if(G.loading){setTimeout(go,200);return;}startPlay();if(b.resume)svApply(b);if(b.label)setTimeout(()=>toast(`<em>Loaded.</em>${esc(b.label)} · Day ${b.day} · ${fmtTime(b.time)}`),900);};setTimeout(go,50);}}

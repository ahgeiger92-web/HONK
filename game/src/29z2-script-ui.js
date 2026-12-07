/* ---------- the script editor UI (Dev Mode: F7, or the SCRIPT tag next to DEV) ----------
   Scenes: a screenplay view, every line under the name of who says it. Click a name to recast it, edit the words
   in place, cut a line, add one after it, or add alternatives to a pool of random lines. ▶ Play reads the scene
   out as dialog. Ambient: short exchanges two characters play when they are near each other and in view.
   Relationships: click one character, then another, and pick (or type) what they are to each other. */
const SCRU={tab:'scenes',sid:null,q:'',area:'',edited:false,sel:null,drag:null,edge:null,list:null};
function scrNames(){const s=new Set();for(const a of scrActors())s.add(scrFullName(a));return [...s].sort();}
function scrE(sid){return SCR.ed[sid]||(SCR.ed[sid]={e:{},add:[]});}
const scrH=t=>esc(String(t??''));
const SCRKIND={say:'bubble',dlg:'dialog',toast:'notice',post:'feed'};
function scrOpen(){if(!SCR.ui)scrBuild();SCR.ui.style.display='flex';SCRU.wasPaused=G.paused;G.paused=true;DEV.open=true;DEV.ov=SCR.ui;unlockPointer();for(const k in keys)keys[k]=false;scrDraw();}
function scrClose(){if(!SCR.ui)return;SCR.ui.style.display='none';DEV.open=false;G.paused=SCRU.wasPaused;if(SCR.dirty.size){clearTimeout(SCR.saveT);scrFlush();}canvas.focus();}
function scrBuild(){const o=document.createElement('div');o.id='scrui';SCR.ui=o;document.body.appendChild(o);
 const st=document.createElement('style');st.textContent=`
#scrui{position:fixed;inset:0;z-index:70;display:none;flex-direction:column;background:#14171b;color:#e9e6df;font:14px Inter,Arial,sans-serif}
#scrui header{display:flex;align-items:center;gap:8px;padding:10px 14px;border-bottom:1px solid #2a2f36;background:#1a1e23}
#scrui header b{font:900 15px Inter,Arial;letter-spacing:.12em;margin-right:12px}
#scrui header button.tab{padding:7px 14px;border-radius:8px;border:1px solid #333a42;background:#20252b;color:#cfd3d8;cursor:pointer;font:700 13px Inter,Arial}
#scrui header button.tab.on{background:#f2c230;color:#14171b;border-color:#f2c230}
#scrst{margin-left:auto;font:600 12px Inter,Arial;opacity:.7}
#scrui .x{margin-left:12px;width:34px;height:34px;border-radius:8px;border:1px solid #333a42;background:#20252b;color:#fff;font:700 16px Inter,Arial;cursor:pointer}
#scrbody{flex:1;display:flex;min-height:0}
#scrui .side{width:320px;flex:none;display:flex;flex-direction:column;border-right:1px solid #2a2f36;min-height:0}
#scrui .side .f{padding:10px;display:flex;flex-direction:column;gap:6px;border-bottom:1px solid #2a2f36}
#scrui input,#scrui select,#scrui textarea{background:#0f1215;color:#e9e6df;border:1px solid #333a42;border-radius:7px;padding:6px 8px;font:inherit}
#scrui .list{overflow:auto;flex:1}
#scrui .list button{display:block;width:100%;text-align:left;padding:8px 12px;border:0;border-bottom:1px solid #20252b;background:none;color:inherit;cursor:pointer}
#scrui .list button:hover{background:#1d2126}#scrui .list button.on{background:#262c33}
#scrui .list small{display:block;opacity:.55;font-size:11px;margin-top:2px}
#scrui .list .chap{font-weight:800;background:#15191d;position:sticky;top:0;z-index:1}#scrui .list .chap.open{background:#1b2025}#scrui .list .chap .arr{display:inline-block;width:16px;color:#f2c230}#scrui .list .chap small{margin-left:16px}#scrui .list .sc{padding-left:30px}
#scrui .list .dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#f2c230;margin-left:6px;vertical-align:middle}
#scrui .main{flex:1;overflow:auto;padding:22px 28px 80px}
#scrui .page{max-width:720px;margin:0 auto}
#scrui h2{font:900 22px Inter,Arial;margin:0 0 2px}#scrui .ssub{opacity:.55;font-size:12px;margin-bottom:14px}
#scrui .sbar{display:flex;gap:8px;margin:10px 0 22px;flex-wrap:wrap}
#scrui .btn{padding:6px 12px;border-radius:8px;border:1px solid #39414a;background:#222830;color:#e9e6df;cursor:pointer;font:700 12px Inter,Arial}
#scrui .btn:hover{background:#2b323a}#scrui .btn.y{background:#f2c230;color:#14171b;border-color:#f2c230}
#scrui .ln{position:relative;margin:0 0 16px;padding:6px 10px 8px;border-radius:10px;border:1px solid transparent}
#scrui .ln:hover{border-color:#2a2f36;background:#181c20}
#scrui .ln .who{display:block;text-align:center;font:800 13px 'Courier New',monospace;letter-spacing:.14em;text-transform:uppercase;color:#f2c230;cursor:pointer;margin-bottom:4px}
#scrui .ln .who input{text-align:center;width:260px}
#scrui .ln .kind{position:absolute;left:10px;top:7px;font:700 10px Inter,Arial;opacity:.45;text-transform:uppercase;letter-spacing:.08em}
#scrui .ln textarea{display:block;width:72%;margin:0 auto;resize:none;overflow:hidden;font:15px 'Courier New',monospace;line-height:1.45;background:transparent;border-color:transparent;text-align:left}
#scrui .ln textarea:focus{background:#0f1215;border-color:#4a535d}
#scrui .ln.cut textarea{text-decoration:line-through;opacity:.4}#scrui .ln.ed .who:after{content:' ✎';color:#9ad}#scrui .ln.add{border-left:3px solid #2f9e5a}
#scrui .ln .tools{position:absolute;right:8px;top:6px;display:none;gap:4px}#scrui .ln:hover .tools{display:flex}
#scrui .ln .tools button{border:1px solid #39414a;background:#222830;color:#ddd;border-radius:6px;font:700 11px Inter,Arial;padding:3px 7px;cursor:pointer}
#scrui .pool{border:1px dashed #3d4650;border-radius:12px;padding:10px 6px 4px;margin:0 0 18px}
#scrui .pool>.pl{font:700 11px Inter,Arial;opacity:.6;text-transform:uppercase;letter-spacing:.08em;margin:0 0 8px 8px}
#scrui .card{border:1px solid #2a2f36;border-radius:12px;padding:14px;margin-bottom:16px;background:#181c20}
#scrui .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:8px}
#scrui .chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
#scrui .chips button{border-radius:16px;padding:5px 11px;border:2px solid transparent;color:#111;font:800 12px Inter,Arial;cursor:pointer}
#scrui .chips button.on{border-color:#fff}
#scrui canvas{display:block;width:100%;height:100%;cursor:pointer}
#scrui .hint{opacity:.6;font-size:12px;line-height:1.5}
`;document.head.appendChild(st);
 o.innerHTML=`<header><b>SCRIPT</b><button class="tab" data-t="scenes">Scenes</button><button class="tab" data-t="amb">Ambient lines</button><button class="tab" data-t="web">Relationships</button><span id="scrst">${SCR.db?'':'Saved in this browser only (not on the hosted page)'}</span><button class="x" title="Close (Esc)">✕</button></header><div id="scrbody"></div><datalist id="scrnames"></datalist>`;
 o.querySelector('.x').onclick=scrClose;for(const b of o.querySelectorAll('.tab'))b.onclick=()=>{SCRU.tab=b.dataset.t;scrDraw();};
 o.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){if(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT')e.target.blur();else scrClose();}});
 o.addEventListener('keyup',e=>e.stopPropagation());}
function scrDraw(){const o=SCR.ui;if(!o)return;for(const b of o.querySelectorAll('.tab'))b.classList.toggle('on',b.dataset.t===SCRU.tab);
 o.querySelector('#scrnames').innerHTML=['(anyone)','(anyone nearby)',...scrNames()].map(n=>`<option value="${scrH(n)}">`).join('');
 const B=o.querySelector('#scrbody');if(SCRU.tab==='scenes')scrScenes(B);else if(SCRU.tab==='amb')scrAmb(B);else scrWeb(B);}
/* ---------- scenes ---------- */
function scrSceneMatch(s){if(SCRU.area&&s.area!==SCRU.area)return false;if(SCRU.edited&&!SCR.ed[s.id])return false;const q=SCRU.q.trim().toLowerCase();if(!q)return true;
 return s.title.toLowerCase().includes(q)||s.lines.some(l=>l.t.toLowerCase().includes(q)||(l.sp||'').toLowerCase().includes(q));}
/* the Story area reads as chapters (the story's steps) with their scenes in the order you play them */
function scrStoryList(){return SCR.base.scenes.filter(s=>s.area==='Story').sort((a,b)=>(a.ch??99)-(b.ch??99)||(a.ord||0)-(b.ord||0));}
function scrChName(c){return c==null?'Other story lines':c===11?'Epilogue · After the credits':`Chapter ${c} · ${(STEPS[c]&&STEPS[c].t)||''}`;}
function scrStoryPos(sid){const L=scrStoryList(),i=L.findIndex(s=>s.id===sid);if(i<0)return null;const s=L[i],inCh=L.filter(x=>x.ch===s.ch);return {L,i,n:inCh.indexOf(s)+1,of:inCh.length};}
function scrScenes(B){const areas=[...new Set(SCR.base.scenes.map(s=>s.area))].sort((a,b)=>(a==='Story'?-1:b==='Story'?1:a<b?-1:1));if(!SCRU.open)SCRU.open=new Set();
 B.innerHTML=`<div class="side"><div class="f"><input id="scrq" placeholder="Search words, names, scenes…" value="${scrH(SCRU.q)}"><div class="row" style="margin:0"><select id="scra"><option value="">All areas</option>${areas.map(a=>`<option${a===SCRU.area?' selected':''}>${scrH(a)}</option>`).join('')}</select><label class="hint"><input type="checkbox" id="scred"${SCRU.edited?' checked':''}> edited</label></div></div><div class="list"></div></div><div class="main"><div class="page"></div></div>`;
 const list=B.querySelector('.list');const fill=()=>{if(SCRU.area==='Story'){const M=scrStoryList().filter(scrSceneMatch),q=!!SCRU.q.trim(),chs=[...new Set(M.map(s=>s.ch))];
   list.innerHTML=chs.map(c=>{const inCh=M.filter(s=>s.ch===c),open=q||SCRU.open.has(String(c));const all=scrStoryList().filter(s=>s.ch===c);
    return `<button class="chap${open?' open':''}" data-c="${c}"><span class="arr">${open?'▾':'▸'}</span>${scrH(scrChName(c))}<small>${all.length} scene${all.length>1?'s':''}</small></button>`+(open?inCh.map(s=>`<button data-s="${s.id}" class="sc${s.id===SCRU.sid?' on':''}">Scene ${all.indexOf(s)+1} · ${scrH(s.title)}${SCR.ed[s.id]?'<span class="dot"></span>':''}<small>${s.lines.length} line${s.lines.length>1?'s':''} · ${scrH(s.lines[0].t.replace(/<[^>]+>/g,' ').replace(/\{\d+\}/g,'…').slice(0,54))}</small></button>`).join(''):'');}).join('')||'<div class="hint" style="padding:10px">Nothing matches.</div>';return;}
  const M=SCR.base.scenes.filter(scrSceneMatch);list.innerHTML=M.slice(0,400).map(s=>`<button data-s="${s.id}" class="${s.id===SCRU.sid?'on':''}">${scrH(s.title)}${SCR.ed[s.id]?'<span class="dot"></span>':''}<small>${scrH(s.area)} · ${s.lines.length} line${s.lines.length>1?'s':''}${SCRU.q?' · '+scrH((s.lines.find(l=>l.t.toLowerCase().includes(SCRU.q.toLowerCase()))||s.lines[0]).t.replace(/<[^>]+>/g,' ').slice(0,60)):''}</small></button>`).join('')+(M.length>400?`<div class="hint" style="padding:10px">${M.length-400} more: narrow the search.</div>`:'')+(!M.length?'<div class="hint" style="padding:10px">Nothing matches.</div>':'');};
 SCRU.fill=fill;fill();B.querySelector('#scrq').oninput=e=>{SCRU.q=e.target.value;fill();};B.querySelector('#scra').onchange=e=>{SCRU.area=e.target.value;fill();};B.querySelector('#scred').onchange=e=>{SCRU.edited=e.target.checked;fill();};
 list.onclick=e=>{const cb=e.target.closest('[data-c]');if(cb){const c=cb.dataset.c;SCRU.open.has(c)?SCRU.open.delete(c):SCRU.open.add(c);fill();return;}const b=e.target.closest('[data-s]');if(!b)return;SCRU.sid=b.dataset.s;for(const x of list.querySelectorAll('.on'))x.classList.remove('on');b.classList.add('on');scrPage(B.querySelector('.page'));};
 scrPage(B.querySelector('.page'));}
function scrOrder(sid){const s=SCRS[sid],E=SCR.ed[sid]||{},add=E.add||[],out=[],seenPool=new Set();
 const chain=id=>{let p=id;for(;;){const a=add.find(x=>x.after===p&&!x.pool);if(!a)break;out.push({id:a.id});p=a.id;}};
 for(const l of s.lines){if(l.pool){if(seenPool.has(l.pool))continue;seenPool.add(l.pool);out.push({pool:l.pool,ids:SCRP[l.pool].filter(id=>SCRL[id].s===s).concat(add.filter(a=>a.pool===l.pool).map(a=>a.id))});continue;}out.push({id:l.id});chain(l.id);}
 return out;}
function scrLineHTML(sid,d,inPool){const cls=['ln',d.del?'cut':'',d.ed?'ed':'',d.add?'add':''].join(' ');
 const tools=d.add?`<button data-a="rm" title="Delete this added line">🗑</button>`:`${d.ed?'<button data-a="rev" title="Back to the original">↺</button>':''}<button data-a="cut" title="${d.del?'Restore':'Cut'} this line">${d.del?'Restore':'✂'}</button>`;
 return `<div class="${cls}" data-id="${d.id}"><span class="kind">${SCRKIND[d.k]||d.k}</span><span class="tools">${tools}${inPool?'':'<button data-a="after" title="Add a line after this one">+ line</button>'}</span><span class="who" title="Click to change who says it">${scrH(d.k==='toast'?'Notice':d.sp||'—')}</span><textarea rows="1" spellcheck="true">${scrH(d.t)}</textarea></div>`;}
function scrPage(P){const sid=SCRU.sid;if(!sid||!SCRS[sid]){P.innerHTML=`<h2>The script</h2><div class="ssub">${SCR.base.scenes.length} scenes, ${Object.keys(SCRL).length} lines.</div><p class="hint">Pick a scene on the left. Every line the game says is in here, grouped by where in the game it happens. Changes show up in the game straight away; on the hosted page they are saved for everyone who plays it.<br><br>Lines with {1}, {2} in them fill in a name, a price or a number when the game says them. Keep those in.</p>`;return;}
 const s=SCRS[sid];const O=scrOrder(sid);
 const SP=s.area==='Story'?scrStoryPos(sid):null;
 P.innerHTML=(SP?`<div class="ssub" style="opacity:.8;margin:0 0 4px;color:#f2c230;font-weight:700">${scrH(scrChName(s.ch))} · Scene ${SP.n} of ${SP.of}</div>`:'')+`<h2>${scrH(s.title)}</h2><div class="ssub">${scrH(s.area)} · ${scrH(s.file)}${s.fn?' · '+scrH(s.fn)+'()':''}</div><div class="sbar"><button class="btn y" data-a="play">▶ Play scene</button>${SCR.ed[sid]?'<button class="btn" data-a="revall">Revert whole scene</button>':''}${SP?`<span style="flex:1"></span><button class="btn" data-nav="-1"${SP.i?'':' disabled style="opacity:.35"'}>◀ Previous</button><button class="btn" data-nav="1"${SP.i<SP.L.length-1?'':' disabled style="opacity:.35"'}>Next ▶</button>`:''}</div>`+
  O.map(x=>x.pool?`<div class="pool" data-pool="${x.pool}"><div class="pl">Random: the game picks one of these</div>${x.ids.map(id=>scrLineHTML(sid,scrLine(sid,id),true)).join('')}<div style="text-align:center;margin:4px 0 6px"><button class="btn" data-a="alt">+ Add an alternative</button></div></div>`:scrLineHTML(sid,scrLine(sid,x.id),false)).join('');
 for(const nb of P.querySelectorAll('[data-nav]'))nb.addEventListener('click',ev=>{ev.stopPropagation();if(!SP)return;const nx=SP.L[SP.i+(+nb.dataset.nav)];if(!nx)return;SCRU.sid=nx.id;SCRU.open.add(String(nx.ch));if(SCRU.fill)SCRU.fill();scrPage(P);const on=SCR.ui.querySelector('.list .on');if(on)on.scrollIntoView({block:'nearest'});P.parentElement.scrollTop=0;});
 for(const t of P.querySelectorAll('textarea')){const fit=()=>{t.style.height='auto';t.style.height=t.scrollHeight+'px';};requestAnimationFrame(fit);t.oninput=()=>{fit();const ln=t.closest('.ln');scrSetText(sid,ln.dataset.id,t.value);const d=scrLine(sid,ln.dataset.id);ln.classList.toggle('ed',!!d.ed);};}
 P.onclick=e=>{const b=e.target.closest('[data-a]'),ln=e.target.closest('.ln');
  if(!b&&ln&&e.target.closest('.who')){const w=e.target.closest('.who');if(w.querySelector('input'))return;const d=scrLine(sid,ln.dataset.id);if(d.k==='toast')return;w.innerHTML=`<input list="scrnames" value="${scrH(d.sp)}">`;const i=w.querySelector('input');i.focus();i.select();const done=()=>{scrSetSp(sid,ln.dataset.id,i.value.trim()||d.sp);scrPage(P);};i.onkeydown=ev=>{if(ev.key==='Enter')done();};i.onblur=done;return;}
  if(!b)return;const a=b.dataset.a,E=scrE(sid);
  if(a==='play'){scrPlayScene(sid);return;}
  if(a==='revall'){delete SCR.ed[sid];scrSave('script',sid);scrDraw();return;}
  const id=ln&&ln.dataset.id;
  if(a==='cut'){const e0=E.e[id]||(E.e[id]={});e0.del=!e0.del;if(!e0.del)delete e0.del;if(!Object.keys(e0).length)delete E.e[id];}
  else if(a==='rev')delete E.e[id];
  else if(a==='rm'){const rm=new Set([id]);for(const x of E.add)if(x.after===id)x.after=E.add.find(y=>y.id===id).after;E.add=E.add.filter(x=>!rm.has(x.id));}
  else if(a==='after'){const d=scrLine(sid,id);const nu={id:'a'+scrUid(),after:id,sp:d.sp,t:'',k:d.k};for(const x of E.add)if(x.after===id&&!x.pool)x.after=nu.id;E.add.push(nu);SCRU.focus=nu.id;}
  else if(a==='alt'){const pid=b.closest('.pool').dataset.pool;const f=scrLine(sid,SCRP[pid][0]);const nu={id:'a'+scrUid(),pool:pid,sp:f.sp,t:'',k:f.k};E.add.push(nu);SCRU.focus=nu.id;}
  scrSave('script',sid);scrPage(P);if(SCRU.focus){const t=P.querySelector(`[data-id="${SCRU.focus}"] textarea`);SCRU.focus=null;if(t)t.focus();}
  const it=SCR.ui.querySelector(`.list [data-s="${sid}"]`);if(it&&!it.querySelector('.dot')&&SCR.ed[sid])it.insertAdjacentHTML('beforeend','<span class="dot"></span>');};}
function scrSetText(sid,id,t){const E=scrE(sid);const a=E.add.find(x=>x.id===id);if(a)a.t=t;else{const b=SCRL[id].l;const e0=E.e[id]||(E.e[id]={});if(t===b.t)delete e0.t;else e0.t=t;if(!Object.keys(e0).length)delete E.e[id];}scrSave('script',sid);}
function scrSetSp(sid,id,sp){const E=scrE(sid);const a=E.add.find(x=>x.id===id);if(a)a.sp=sp;else{const b=SCRL[id].l;const e0=E.e[id]||(E.e[id]={});if(sp===b.sp)delete e0.sp;else e0.sp=sp;if(!Object.keys(e0).length)delete E.e[id];}scrSave('script',sid);}
function scrPlayScene(sid){const strip=t=>t.replace(/<[^>]+>/g,' ').replace(/\{\{/g,'{').replace(/\{(\d+)\}/g,'…').replace(/\s+/g,' ').trim();
 const L=[];for(const x of scrOrder(sid)){if(x.pool){const d=x.ids.map(id=>scrLine(sid,id)).filter(d=>!d.del&&d.t);if(d.length)L.push(pick(d));}else{const d=scrLine(sid,x.id);if(d&&!d.del&&d.t)L.push(d);}}
 if(!L.length){toast('<em>Nothing to play.</em>Every line in this scene is cut.');return;}scrClose();const ttl=SCRS[sid].title;
 const show=i=>{const d=L[i],last=i===L.length-1;scrPass(()=>showDlg(d.sp&&!/^\(/.test(d.sp)?d.sp:ttl,strip(d.t),last?[['Done',()=>{}]]:[['Continue',()=>setTimeout(()=>show(i+1),40)]]));};show(0);}
/* ---------- ambient ---------- */
function scrAmb(B){const ids=Object.keys(SCR.amb).sort((a,b)=>(SCR.amb[b].t||0)-(SCR.amb[a].t||0));
 B.innerHTML=`<div class="main"><div class="page"><h2>Ambient lines</h2><div class="ssub">Short exchanges two people have when they are near each other and you can see them. Each one waits its cool-down before it plays again.</div><div class="sbar"><button class="btn y" data-a="new">+ New exchange</button></div><div id="amblist"></div></div></div>`;
 const L=B.querySelector('#amblist');
 L.innerHTML=ids.length?ids.map(id=>{const A=SCR.amb[id];return `<div class="card" data-id="${id}"><div class="row"><input data-f="a" list="scrnames" placeholder="First person" value="${scrH(A.a)}" style="flex:1"><span class="hint">and</span><input data-f="b" list="scrnames" placeholder="Second person, or (anyone nearby)" value="${scrH(A.b)}" style="flex:1"></div>
  <div class="row"><select data-f="when">${[['any','Any time'],['day','Daytime'],['night','Night']].map(([v,t])=>`<option value="${v}"${(A.when||'any')===v?' selected':''}>${t}</option>`).join('')}</select><span class="hint">every</span><input data-f="cd" type="number" min="15" step="15" value="${A.cd||90}" style="width:70px"><span class="hint">s at most</span><label class="hint"><input type="checkbox" data-f="on"${A.on!==false?' checked':''}> on</label><span style="flex:1"></span><button class="btn" data-a="test">▶ Test</button><button class="btn" data-a="del">Delete</button></div>
  ${(A.lines||[]).map((l,i)=>`<div class="ln" data-i="${i}"><span class="tools"><button data-a="rml">🗑</button></span><span class="who" data-a="flip" title="Click to swap who says it">${scrH((l.w==='b'?A.b:A.a)||(l.w==='b'?'Second person':'First person'))}</span><textarea rows="1">${scrH(l.t)}</textarea></div>`).join('')}
  <div class="row" style="justify-content:center"><button class="btn" data-a="addl">+ Line</button></div></div>`;}).join(''):'<p class="hint">None yet. Two people, a few lines each. Gary and Linda, about the hedge, for example.</p>';
 for(const t of L.querySelectorAll('textarea')){const fit=()=>{t.style.height='auto';t.style.height=t.scrollHeight+'px';};requestAnimationFrame(fit);t.oninput=()=>{fit();const id=t.closest('.card').dataset.id;SCR.amb[id].lines[+t.closest('.ln').dataset.i].t=t.value;scrSave('amb',id);};}
 for(const f of L.querySelectorAll('[data-f]'))f.onchange=()=>{const id=f.closest('.card').dataset.id,A=SCR.amb[id];const k=f.dataset.f;A[k]=k==='on'?f.checked:k==='cd'?Math.max(15,+f.value||90):f.value;scrSave('amb',id);if(k==='a'||k==='b')f.closest('.card').querySelectorAll('.ln').forEach(ln=>{const l=A.lines[+ln.dataset.i];ln.querySelector('.who').textContent=(l.w==='b'?A.b:A.a)||(l.w==='b'?'Second person':'First person');});};
 B.onclick=e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,card=b.closest('.card'),id=card&&card.dataset.id,A=id&&SCR.amb[id];
  if(a==='new'){const nid='x'+scrUid();SCR.amb[nid]={a:'',b:'',when:'any',cd:90,on:true,t:Date.now(),lines:[{w:'a',t:''},{w:'b',t:''}]};scrSave('amb',nid);}
  else if(a==='del'){delete SCR.amb[id];scrSave('amb',id);}
  else if(a==='addl'){const last=A.lines[A.lines.length-1];A.lines.push({w:last&&last.w==='a'?'b':'a',t:''});scrSave('amb',id);}
  else if(a==='rml'){A.lines.splice(+b.closest('.ln').dataset.i,1);scrSave('amb',id);}
  else if(a==='flip'){const l=A.lines[+b.closest('.ln').dataset.i];l.w=l.w==='b'?'a':'b';scrSave('amb',id);}
  else if(a==='test'){const x=scrActor(A.a);let y=A.b==='(anyone nearby)'?NPCS.find(n=>n!==x&&n.role!=='animal'&&x&&dist(n.pos,x.pos)<12):scrActor(A.b);if(!x){toast(`<em>Can’t find “${esc(A.a||'?')}”.</em>Pick a name from the list.`);return;}scrClose();devTp(x.pos.x+3,x.pos.z+3);if(y)scrHold(x,y,A.lines.length*2.8+1.5);scrPlayLines(A.lines.filter(l=>l.t).map(l=>[l.w==='b'?y:x,l.t]));return;}
  else return;scrAmb(B);};}
/* ---------- relationship web ---------- */
/* the town's own couples (29s), not yet in the web: [nameA, nameB, kind] */
function scrTownPairs(){const out=[];if(typeof LV==='undefined'||!LV.c)return out;const has=(a,b)=>SCR.web.edges.some(e=>e.a===a&&e.b===b||e.a===b&&e.b===a);
 for(const k in LV.c){const [i,j]=k.split('-').map(Number),A=lvR(i),B=lvR(j),c=LV.c[k];if(!A||!B||!c)continue;if(!has(A.full,B.full))out.push([A.full,B.full,c.s==='married'?'married':'dating']);}return out;}
function scrWebNodes(){const s=new Set(Object.keys(SCR.web.pos));for(const e of SCR.web.edges){s.add(e.a);s.add(e.b);}return [...s];}
function scrWebPos(n){let p=SCR.web.pos[n];if(!p){const k=scrWebNodes().indexOf(n),N=Math.max(6,scrWebNodes().length);p=SCR.web.pos[n]=[.5+.36*Math.cos(k/N*6.283),.5+.36*Math.sin(k/N*6.283)];}return p;}
function scrWeb(B){B.innerHTML=`<div class="main" style="padding:0;position:relative"><canvas id="webc"></canvas><div class="hint" style="position:absolute;left:16px;bottom:12px;pointer-events:none">Click a person, then another, to connect them. Drag to move. Click a line’s label to change or remove it.</div></div><div class="side" style="border-right:0;border-left:1px solid #2a2f36;width:340px"><div class="f"><input id="webq" placeholder="Add someone to the web…" list="scrnames"><button class="btn" id="webadd">Add</button></div><div id="webside" style="padding:12px;overflow:auto;flex:1"></div></div>`;
 const cv=B.querySelector('#webc');const ctx=cv.getContext('2d');const side=B.querySelector('#webside');
 const add=()=>{const v=B.querySelector('#webq').value.trim();if(!v)return;const a=scrActor(v);const n=a?scrFullName(a):v;if(!SCR.web.pos[n]){SCR.web.pos[n]=[.3+Math.random()*.4,.3+Math.random()*.4];scrSave('web');}B.querySelector('#webq').value='';draw();};
 B.querySelector('#webadd').onclick=add;B.querySelector('#webq').onkeydown=e=>{if(e.key==='Enter')add();};
 const R=()=>cv.getBoundingClientRect();const P=n=>{const p=scrWebPos(n),r=R();return [p[0]*r.width,p[1]*r.height];};
 const mids=()=>SCR.web.edges.map((e,i)=>{const [ax,ay]=P(e.a),[bx,by]=P(e.b);return {i,x:(ax+bx)/2,y:(ay+by)/2};});
 function draw(){const r=R(),d=Math.min(2,devicePixelRatio||1);cv.width=r.width*d;cv.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,r.width,r.height);
  ctx.font='700 12px Inter, Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  SCR.web.edges.forEach((e,i)=>{const K=RELKIND[e.kind]||RELKIND[relKindOf(e.label)];const [ax,ay]=P(e.a),[bx,by]=P(e.b);ctx.strokeStyle=K?K.c:'#9aa3ad';ctx.lineWidth=SCRU.edge===i?5:3;ctx.globalAlpha=e.off?.35:1;ctx.beginPath();ctx.moveTo(ax,ay);ctx.lineTo(bx,by);ctx.stroke();
   const t=e.label||(K&&K.lab)||e.kind,mx=(ax+bx)/2,my=(ay+by)/2,w=ctx.measureText(t).width+16;ctx.fillStyle=K?K.c:'#9aa3ad';ctx.beginPath();ctx.roundRect?ctx.roundRect(mx-w/2,my-11,w,22,11):ctx.rect(mx-w/2,my-11,w,22);ctx.fill();ctx.fillStyle='#111';ctx.fillText(t,mx,my+1);ctx.globalAlpha=1;});
  for(const n of scrWebNodes()){const [x,y]=P(n);const on=SCRU.sel===n,found=!!scrActor(n);ctx.fillStyle=on?'#f2c230':found?'#2a3038':'#3a2a2a';ctx.strokeStyle=on?'#fff':'#5a6470';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,24,0,7);ctx.fill();ctx.stroke();
   ctx.fillStyle=on?'#111':'#fff';ctx.font='900 15px Inter, Arial';ctx.fillText(n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase(),x,y+1);ctx.font='700 12px Inter, Arial';ctx.fillStyle='#e9e6df';ctx.fillText(n+(found?'':' (not in town)'),x,y+38);}
  sideDraw();}
 function sideDraw(){const i=SCRU.edge,e=i!=null&&SCR.web.edges[i];
  if(!e){side.innerHTML=SCRU.sel?`<b>${scrH(SCRU.sel)}</b><p class="hint">Now click someone else to connect them.</p><button class="btn" data-a="rmnode">Remove ${scrH(SCRU.sel)} from the web</button>`:`<p class="hint">${SCR.web.edges.length} connection${SCR.web.edges.length===1?'':'s'}. When two connected people come within a few steps of each other, and you can see them, they stop and act it out. Then they don’t again for a while.</p>${scrTownPairs().length?`<button class="btn" data-a="seed" style="width:100%">Add the town’s couples (${scrTownPairs().length})</button><p class="hint">The married and dating residents, as the town has them right now. They go in as ordinary connections you can change.</p>`:''}`;return;}
  side.innerHTML=`<b>${scrH(e.a)}</b> <span class="hint">and</span> <b>${scrH(e.b)}</b><div class="chips">${Object.entries(RELKIND).map(([k,K])=>`<button data-k="${k}" class="${e.kind===k?'on':''}" style="background:${K.c}">${K.lab}</button>`).join('')}</div>
   <div class="row"><input id="weblab" placeholder="…or in your own words" value="${scrH(e.kind?'':e.label||'')}" style="flex:1"></div>
   <p class="hint">Their own lines (optional, one exchange per row, first person then second, split with “ / ”):</p><textarea id="weblines" rows="4" style="width:100%" placeholder="You.  /  Me.">${scrH((e.lines||[]).map(p=>p.join(' / ')).join('\n'))}</textarea>
   <div class="row" style="margin-top:8px"><label class="hint"><input type="checkbox" id="webon"${e.off?'':' checked'}> on</label><span style="flex:1"></span><button class="btn" data-a="test">▶ Test</button><button class="btn" data-a="rmedge">Remove</button></div>`;
  side.querySelector('#weblab').oninput=ev=>{e.label=ev.target.value.trim();e.kind=e.label?null:(e.kind||'friends');scrSave('web');draw();};
  side.querySelector('#weblines').oninput=ev=>{e.lines=ev.target.value.split('\n').map(r=>r.split(' / ').map(s=>s.trim())).filter(p=>p.length>=2&&p[0]&&p[1]).map(p=>[p[0],p[1]]);if(!e.lines.length)delete e.lines;scrSave('web');};
  side.querySelector('#webon').onchange=ev=>{e.off=!ev.target.checked;if(!e.off)delete e.off;scrSave('web');draw();};}
 side.onclick=ev=>{const k=ev.target.closest('[data-k]'),b=ev.target.closest('[data-a]');const e=SCRU.edge!=null&&SCR.web.edges[SCRU.edge];
  if(k&&e){e.kind=k.dataset.k;delete e.label;scrSave('web');draw();return;}if(!b)return;
  if(b.dataset.a==='seed'){for(const [a,c,k] of scrTownPairs()){SCR.web.edges.push({a,b:c,kind:k});}scrSave('web');draw();return;}
  if(b.dataset.a==='rmedge'&&e){SCR.web.edges.splice(SCRU.edge,1);SCRU.edge=null;scrSave('web');draw();}
  else if(b.dataset.a==='rmnode'&&SCRU.sel){const n=SCRU.sel;SCR.web.edges=SCR.web.edges.filter(x=>x.a!==n&&x.b!==n);delete SCR.web.pos[n];SCRU.sel=null;SCRU.edge=null;scrSave('web');draw();}
  else if(b.dataset.a==='test'&&e){const a=scrActor(e.a),c=scrActor(e.b);if(!a||!c){toast('<em>Not in town.</em>One of them isn’t someone the game knows.');return;}scrClose();c.pos.set(a.pos.x+1.4,c.pos.y,a.pos.z);devTp(a.pos.x+4,a.pos.z+4);SCR.cd.set('r'+e.a+'|'+e.b,0);setTimeout(relTick,400);}};
 const hit=(x,y)=>scrWebNodes().find(n=>{const [px,py]=P(n);return Math.hypot(px-x,py-y)<26;});
 cv.onmousedown=ev=>{const r=R(),x=ev.clientX-r.left,y=ev.clientY-r.top;const n=hit(x,y);
  if(n){SCRU.drag={n,x,y,moved:false};return;}const m=mids().find(m=>Math.abs(m.x-x)<40&&Math.abs(m.y-y)<12);SCRU.edge=m?m.i:null;SCRU.sel=null;draw();};
 cv.onmousemove=ev=>{const D=SCRU.drag;if(!D)return;const r=R(),x=ev.clientX-r.left,y=ev.clientY-r.top;if(Math.hypot(x-D.x,y-D.y)>4)D.moved=true;if(D.moved){SCR.web.pos[D.n]=[clamp(x/r.width,.04,.96),clamp(y/r.height,.05,.93)];draw();}};
 cv.onmouseup=()=>{const D=SCRU.drag;SCRU.drag=null;if(!D)return;if(D.moved){scrSave('web');return;}
  if(SCRU.sel&&SCRU.sel!==D.n){const a=SCRU.sel,b=D.n;let i=SCR.web.edges.findIndex(e=>e.a===a&&e.b===b||e.a===b&&e.b===a);if(i<0){SCR.web.edges.push({a,b,kind:'friends'});i=SCR.web.edges.length-1;scrSave('web');}SCRU.sel=null;SCRU.edge=i;}
  else{SCRU.sel=SCRU.sel===D.n?null:D.n;SCRU.edge=null;}draw();};
 requestAnimationFrame(draw);}
/* open it */
addEventListener('keydown',e=>{if(e.code!=='F7'||!S.dev||!G.started)return;e.preventDefault();e.stopImmediatePropagation();if(SCR.ui&&SCR.ui.style.display==='flex')scrClose();else if(!devBusy())scrOpen();},true);
{const _b=devBadge;devBadge=function(){_b();if(!DEV.el)return;let t=DEV.scr;if(!t){t=DEV.scr=document.createElement('div');t.textContent='SCRIPT (F7)';t.title='Open the script editor';t.style.cssText='position:fixed;left:8px;bottom:84px;font:700 11px Inter,Arial;color:#9fe0ff;background:rgba(0,0,0,.6);padding:3px 8px;border-radius:6px;z-index:60;cursor:pointer;user-select:none';t.onclick=()=>{if(!DEV.open)scrOpen();};document.body.appendChild(t);}t.style.display=DEV.el.style.display;};}

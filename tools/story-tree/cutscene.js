/* Cutscenes: write and film the game's hidden-camera cutscenes in the town itself.
   A cutscene lives in the Story Tree's database as proj/<id>: {id, cut:true, scene, node, ...} plus the
   game's own format (game/src/29z6-cutscene.js). Here every beat has its own start time t, so each actor is
   a lane on the timeline. The game runs in a frame (game/index.html?film), driven through window.HONK_CUT.
   The work goes in the order a shoot does: pick the place on the map (the goose goes there), record each of the cast
   walking it in a gameplay view with + spots for walks and feelings, lines, cameras placed on a map of the set and
   their takes, the cut, the look, then export to game/cutscenes.js. */
(function(){
const HT=window.HT,esc=HT.esc;
const STEPS=[
 {id:'set',n:'1 · Place',tip:'Pick where it happens on the map. The goose goes there. Then the time of day and who else is in it.'},
 {id:'moves',n:'2 · Moves',lane:1,cat:'move',tip:'Pick who. Walk them to where they start (WASD), then ● Record and play it out: W walks, A and D turn, Shift runs, drag to look around. Press + on the number pad wherever something should happen. Space stops. Then give each spot a walk and a feeling. Do the goose first; the others record while it plays along.'},
 {id:'acts',n:'3 · Lines',lane:1,cat:'act',tip:'Lines, honks, gestures, looks and anyone bothering the camera, at the playhead or at a spot. Drag blocks to time them.'},
 {id:'cams',n:'4 · Cameras',tip:'Put the cameras down on the map of the set, then look through each one and record a take. While filming: the mouse looks, the wheel snaps the zoom, click someone to follow them, Space starts and stops.'},
 {id:'cut',n:'5 · Cut',tip:'The big picture is what the audience sees. Every camera is on the right: click one to cut to it. Press ▶ and click as it plays; that is the edit.'},
 {id:'look',n:'6 · Look',tip:'The lens and the grade.'},
 {id:'out',n:'7 · Export',tip:'Send the cutscenes to the game.'}];
/* what a + spot can say, per kind of actor (the game reads these: 29z6 CSEMOW, CSEMOC, CSAMO) */
const WALKS={goose:[['','Waddle'],['sneak','Sneak'],['strut','Strut']],person:[['','Their own'],['stroll','Stroll'],['calm','Calm'],['brisk','Brisk'],['heavy','Heavy'],['bouncy','Bouncy'],['slouch','Slouch'],['old','Old'],['prim','Prim'],['swagger','Swagger'],['proud','Proud'],['nervous','Nervous'],['sneaky','Sneaky']],animal:[]};
const FEELS={goose:[['','Calm'],['happy','Happy (honk)'],['angry','Angry (hiss)'],['excited','Excited (flap)'],['scared','Scared'],['curious','Curious (peck)'],['smug','Smug']],
 person:[['','Calm'],['happy','Happy'],['sad','Sad'],['angry','Angry'],['annoyed','Annoyed'],['scared','Scared'],['surprised','Surprised'],['confused','Confused'],['excited','Excited'],['proud','Proud'],['friendly','Friendly'],['nervous','Nervous']],
 animal:[['','Calm'],['happy','Happy'],['angry','Angry'],['scared','Scared'],['curious','Curious'],['sad','Sad']]};
const KC={mark:'#ffffff',walk:'#5ab0ff',line:'#f2c230',anim:'#c084fc',honk:'#ff9f43',face:'#6ee7a0',bother:'#e2456b',pause:'#6b7280'};
const KN={mark:'Spot',walk:'Walk',line:'Line',anim:'Animation',honk:'Honk',face:'Look',bother:'Bothers the camera',pause:'Pause'};
const SPC=['#e2456b','#5ab0ff','#f2c230','#6ee7a0','#c084fc','#ff9f43','#9ae6ff','#e5e7eb','#f472b6'];
const BOTHER=[['stare','Stares into the lens'],['approach','Walks up to it'],['hand','Hand over the lens'],['shove','Shoves the operator'],['chase','Chases him off'],['knock','Knocks the camera over']];
const GRADES=[['neutral','Neutral'],['warm','Warm'],['golden','Golden hour'],['cool','Cool'],['faded','Faded'],['bleach','Bleach bypass'],['night','Night']];
const POST0={dof:true,fstop:2.8,grade:'warm',contrast:1.06,sat:.96,warmth:0,vignette:.35,grain:.18,letterbox:true};
const MAXTAKES=4;
let el=null,fr=null,GC=null,cat=null,K=null,step='set',who=null,sel=null,selCut=-1,TL=[],len=10,t=0,st={},
 marking=false,run=false,live=null,watching=false,lastStop=0,cutLive=false,bootT=0,autoPicked=null;
const q=s=>el.querySelector(s);
const uid=p=>HT.uid(p);
const fmt=s=>{s=Math.max(0,s);const m=Math.floor(s/60);return m+':'+(s%60).toFixed(1).padStart(4,'0');};
const r2=v=>Math.round(v*100)/100;
function save(){HT.commit(K.id);}
function stepOf(){return STEPS.find(s=>s.id===step);}
function laneKey(){const S=stepOf();if(!S.lane)return null;return who;}
function marksOf(k){return K.beats.filter(b=>b.k==='mark'&&b.who===k).sort((a,b)=>a.t-b.t);}
function castName(k){const c=K.cast.find(c=>c.key===k);return c?c.name:k==='goose'?'The goose':k;}
function rigOf(k){return k==='goose'?'goose':/^[aw]:/.test(k)?'animal':'person';}
function spOf(k){if(k.startsWith('a:'))return k.slice(2);if(k.startsWith('w:')){const w=((cat&&cat.wild)||[]).find(w=>w.id===k.slice(2));return w&&w.sp;}return null;}
function studioAnims(k){const rig=rigOf(k),sp=spOf(k);return Object.values(HT.P.anims||{}).filter(a=>(a.rig||'goose')===rig&&(rig!=='animal'||!a.species||a.species===sp));}
function animName(id){const a=(HT.P.anims||{})[id];return a?a.name:id;}

/* ---------- the cut the game gets: a copy, with the studio animations it uses carried inside ---------- */
function embed(C){const A={};for(const b of C.beats||[])if(b.anim&&HT.P.anims&&HT.P.anims[b.anim]){const a=HT.P.anims[b.anim];A[b.anim]={rig:a.rig||'goose',species:a.species,len:a.len,loop:a.loop,keys:a.keys,name:a.name};}C.anims=A;return C;}
function gameCut(){return embed(JSON.parse(JSON.stringify(K)));}
function normalize(){K.cast=K.cast||[];K.beats=K.beats||[];K.spots=K.spots||[];K.takes=K.takes||{};K.keep=K.keep||{};K.edit=K.edit||[];
 K.op=K.op||{seen:false,shake:.5,react:.5};K.post=K.post||{};K.trigger=K.trigger||{type:'manual',r:6};if(K.once==null)K.once=true;for(const b of K.beats)if(!b.id)b.id=uid('b');}
function readTL(){TL=GC?GC.timeline():[];len=Math.max(GC?GC.len():0,6);}
function loadCut(keepT){if(!GC||!K)return;normalize();GC.load(gameCut());GC.begin();readTL();
 let mig=false;for(const b of K.beats)if(b.t==null){const x=TL.find(x=>x.id===b.id);b.t=x?r2(x.t0):0;mig=true;}if(mig){GC.setCut({beats:gameCut().beats});readTL();}
 if(!keepT)t=0;GC.seek(Math.min(t,len));live=null;watching=false;applyStep();draw();
 if(!K.loc&&step==='set'&&autoPicked!==K.id){autoPicked=K.id;setTimeout(pickLoc,250);}}
function sync(){if(!GC)return;const c=gameCut();GC.setCut({beats:c.beats,anims:c.anims});readTL();draw();}
function push(...f){if(!GC)return;const c=gameCut(),o={};for(const k of f)o[k]=c[k];GC.setCut(o);readTL();drawTL();}
function viewKey(){if(K.cast.some(c=>c.key===who))return who;return (K.cast.find(c=>c.key==='goose')||K.cast[0]||{}).key||null;}
// the set, the moves and the lines happen in a gameplay view behind one of the cast; the cut and after watch through the cameras
function applyStep(){if(!GC)return;if(step!=='cams'||!live){GC.liveOff();live=null;}
 const ch=['set','moves','acts','cams'].includes(step)&&!live&&!watching&&!cutLive;GC.scout(false);GC.chase(ch?viewKey():null);GC.walk(step==='moves');if(!marking)GC.place(null);
 el.classList.toggle('cutting',step==='cut');q('.vw .aud').hidden=!['cut','look','out'].includes(step);if(step!=='cut')GC.tiles([]);}

/* ---------- the room ---------- */
const css=`.cr{position:fixed;inset:0;z-index:55;background:var(--bg);display:flex;flex-direction:column;color:var(--ink);font:13px/1.4 Inter,system-ui,sans-serif}
.cr button{font:inherit;color:inherit;cursor:pointer}
.cr .b{padding:5px 11px;border-radius:8px;border:1px solid var(--line);background:#2a2f35;font-weight:600}.cr .b:hover{background:#353b42}.cr .b.on{border-color:var(--cut);color:#fff;background:#4a2030}
.cr .b.p{background:var(--cut);border-color:var(--cut);color:#fff}.cr .b:disabled{opacity:.4;cursor:default}
.cr header{display:flex;gap:8px;align-items:center;padding:8px 10px;border-bottom:1px solid var(--line);flex-wrap:wrap}
.cr header .nm{background:transparent;border:1px solid transparent;color:var(--ink);font:700 15px Inter,system-ui;padding:4px 6px;border-radius:6px;min-width:120px;max-width:240px}.cr header .nm:hover,.cr header .nm:focus{border-color:var(--line)}
.cr nav{display:flex;gap:2px;flex-wrap:wrap;margin-left:auto}.cr nav button{background:none;border:0;padding:6px 9px;border-radius:7px;color:var(--dim);font-weight:600;font-size:12px}.cr nav button:hover{color:var(--ink);background:#23272d}.cr nav button.on{color:#fff;background:#4a2030;box-shadow:inset 0 -2px var(--cut)}
.cr select,.cr input[type=text],.cr input[type=number],.cr textarea{background:#14161a;border:1px solid var(--line);color:var(--ink);border-radius:7px;padding:5px 7px;font:inherit}.cr textarea{width:100%;resize:vertical;min-height:54px}
.cr .mid{flex:1;display:flex;min-height:0}
.cr .vw{flex:1;position:relative;background:#000;min-width:0}.cr .vw iframe{position:absolute;inset:0;width:100%;height:100%;border:0;display:block}
.cr .vw .wait{position:absolute;inset:0;display:grid;place-items:center;color:var(--dim);font-size:14px;text-align:center;padding:20px}
.cr .vw .hint{position:absolute;left:10px;top:10px;max-width:min(560px,70%);background:#000a;border-radius:8px;padding:6px 10px;font-size:12px;color:#ddd;pointer-events:none}
.cr .vw .ban{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:#000c;border:1px solid var(--cut);border-radius:10px;padding:7px 12px;display:flex;gap:10px;align-items:center;font-weight:600;white-space:nowrap}
.cr .vw .ban i{width:9px;height:9px;border-radius:50%;background:#ff3030;display:inline-block}
.cr aside{width:330px;border-left:1px solid var(--line);overflow:auto;padding:12px;display:flex;flex-direction:column;gap:12px;background:var(--panel)}
.cr aside>*{flex-shrink:0}.cr aside h3{margin:0;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--dim)}
.cr aside .tip{color:var(--dim);font-size:12px}
.cr aside .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.cr aside label{display:flex;gap:6px;align-items:center}
.cr aside .f{display:grid;grid-template-columns:96px 1fr;gap:6px 8px;align-items:center}.cr aside .f>span{color:var(--dim);font-size:12px}
.cr aside .cc{border:1px solid var(--line);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:6px;background:#1a1d21}
.cr aside .cc.cur{border-color:var(--sel)}
.cr aside .chips{display:flex;gap:5px;flex-wrap:wrap}.cr aside .chips button{padding:4px 9px;border-radius:999px;border:1px solid var(--line);background:#23272d;font-size:12px}.cr aside .chips button.on{border-color:var(--sel);color:var(--sel)}
.cr aside .tk{display:flex;gap:5px;align-items:center;font-size:12px}.cr aside .tk .k{color:var(--sel)}.cr aside .tk button{padding:2px 7px;border-radius:6px;border:1px solid var(--line);background:#23272d;font-size:11px}
.cr aside input[type=range]{width:100%}
.cr .tp{display:flex;gap:8px;align-items:center;padding:6px 10px;border-top:1px solid var(--line)}.cr .tp .tm{font:600 12px ui-monospace,monospace;color:var(--dim);min-width:110px}
.cr .tl{position:relative;border-top:1px solid var(--line);max-height:34vh;overflow:auto;user-select:none;padding-bottom:6px}
.cr .tl .r{display:grid;grid-template-columns:140px 1fr;min-height:36px;border-bottom:1px solid #22262b}
.cr .tl .r>b{font-size:12px;font-weight:600;padding:9px 10px;color:var(--dim);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;cursor:pointer}.cr .tl .r.on>b{color:var(--ink)}.cr .tl .r.on{background:#1c2026}
.cr .tl .tr{position:relative}
.cr .tl .ru{height:22px;min-height:22px;cursor:ew-resize}.cr .tl .ru .tr{background:repeating-linear-gradient(90deg,transparent 0 calc(var(--s) - 1px),#2e333a calc(var(--s) - 1px) var(--s))}
.cr .tl .ru span{position:absolute;top:3px;font:10px ui-monospace,monospace;color:var(--dim);transform:translateX(3px)}
.cr .tl .bk{position:absolute;height:14px;border-radius:4px;font-size:10px;line-height:14px;padding:0 5px;color:#111;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:grab;box-sizing:border-box;min-width:6px}
.cr .tl .bk.mv{top:3px}.cr .tl .bk.ac{top:19px}.cr .tl .bk.dim{opacity:.28;pointer-events:none}.cr .tl .bk.sel{outline:2px solid var(--sel);outline-offset:1px}
.cr .tl .bk .h{position:absolute;right:0;top:0;bottom:0;width:6px;cursor:ew-resize}
.cr .tl .ed .bk{top:6px;height:22px;line-height:22px;color:#111}
.cr .tl .ph{position:absolute;top:0;bottom:0;width:2px;background:#fff;pointer-events:none;z-index:3;margin-left:-1px}
.cr .pk{max-width:520px;margin:30px auto;display:flex;flex-direction:column;gap:8px}
.cr .pk button.it{display:flex;justify-content:space-between;text-align:left;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:#1f2328}.cr .pk button.it:hover{border-color:var(--cut)}
.cr .mdl{position:absolute;inset:0;background:#0009;display:grid;place-items:center;z-index:9}.cr .mdl>div{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:16px;width:min(640px,92vw);display:flex;flex-direction:column;gap:10px}.cr .mdl textarea{min-height:240px;font:11px ui-monospace,monospace}
body.cr-on{overflow:hidden}.cr [hidden]{display:none!important}body.cr-on .modal{z-index:70}
.cr .b.rec{background:#b3122e;border-color:#ff3b5c;color:#fff;font-size:14px;padding:8px 14px}.cr .b.rec:hover{background:#d0163a}
.cr .tl .mk{position:absolute;top:2px;width:12px;height:12px;margin-left:-6px;transform:rotate(45deg);background:#fff;border:1px solid #111;cursor:pointer;z-index:2}.cr .tl .mk.dim{opacity:.3}
.cr .tl .mk b{position:absolute;left:12px;top:-3px;transform:rotate(-45deg);font:700 9px Inter;color:#fff;white-space:nowrap;pointer-events:none}
.cr .mk-row{display:grid;grid-template-columns:auto 1fr auto auto;gap:6px;align-items:center}.cr .mk-row b{font-size:13px}
.cr .cmap{position:relative;width:100%;border-radius:10px;overflow:hidden;border:1px solid var(--line);background:#222;touch-action:none}.cr .cmap img{display:block;width:100%;user-select:none;-webkit-user-drag:none}
.cr .cmap svg{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair}.cr .cmap svg [data-b]{cursor:move}.cr .cmap svg [data-h]{cursor:grab}
.cr .mdl>div.wide{width:min(980px,96vw);max-height:94vh;overflow:auto}
.cr.cutting aside{width:min(44vw,560px)}.cr .tiles{display:grid;grid-template-columns:repeat(var(--cols,1),1fr);gap:8px}
.cr .tile{position:relative;padding:0;border:3px solid #2a2f35;border-radius:10px;background:#000;overflow:hidden;cursor:pointer;display:block;text-align:left}
.cr .tile:hover{border-color:var(--c)}.cr .tile.air{border-color:#ff3030;box-shadow:0 0 0 2px #ff303055}
.cr .tile canvas{display:block;width:100%;aspect-ratio:16/9;background:#111}
.cr .tile span{position:absolute;left:0;right:0;bottom:0;padding:4px 8px;background:linear-gradient(transparent,#000c);font-size:12px;font-weight:600;color:#fff}
.cr .tile span b{display:inline-block;min-width:18px;padding:0 4px;border-radius:4px;background:var(--c);color:#111;text-align:center;margin-right:4px}
.cr .tile i{position:absolute;left:8px;top:6px;font:800 10px Inter;letter-spacing:.14em;color:#fff;background:#ff3030;border-radius:4px;padding:2px 6px;display:none;font-style:normal}.cr .tile.air i{display:block}
.cr .vw .aud{position:absolute;left:10px;top:10px;font:800 11px Inter;letter-spacing:.16em;color:#fff;background:#000a;border-radius:6px;padding:4px 8px;pointer-events:none}`;
function build(){const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
 el=document.createElement('div');el.className='cr';el.hidden=true;
 el.innerHTML=`<header><button class="b" data-a="close">← Story</button><input class="nm" data-f="name" type="text" aria-label="Cutscene name"><select class="pick" aria-label="Open another cutscene"></select><nav>${STEPS.map(s=>`<button data-step="${s.id}">${s.n}</button>`).join('')}</nav></header>
 <div class="mid"><div class="vw"><iframe title="The town" allow="autoplay"></iframe><div class="wait">Loading the town…</div><div class="hint"></div><div class="aud" hidden>AUDIENCE VIEW</div><div class="ban" hidden></div></div><aside></aside></div>
 <div class="tp"><button class="b" data-a="rew" title="Back to the start">⏮</button><button class="b p" data-a="play" title="Play / pause (Space)">▶</button><span class="tm">0:00.0 / 0:00.0</span>
  <select data-f="spd" aria-label="Playback speed"><option value="1">1×</option><option value=".5">½×</option><option value=".25">¼×</option></select><span class="tip" style="color:var(--dim);font-size:12px;margin-left:auto">Click the ruler to move the playhead · drag blocks to time them · Delete removes the selected one</span></div>
 <div class="tl"></div>`;
 document.body.appendChild(el);
 el.addEventListener('click',onClick);el.addEventListener('change',e=>onField(e,true));el.addEventListener('input',e=>onField(e,false));
 q('.tl').addEventListener('pointerdown',onTLDown);
 q('.vw').addEventListener('mouseenter',()=>{try{fr&&fr.contentWindow.focus();}catch(e){}});
 document.addEventListener('keydown',onKeyDoc,true);}

/* ---------- the town in its frame ---------- */
function boot(){if(fr)return;fr=q('.vw iframe');fr.src='game/index.html?film';bootT=performance.now();q('.vw .wait').hidden=false;q('.vw .wait').textContent='Loading the town…';
 const tick=()=>{if(!fr)return;let w=null;try{w=fr.contentWindow;}catch(e){}
  if(w&&w.HONK_CUT&&w.HONK_CUT.ready()){GC=w.HONK_CUT;cat=GC.catalog();GC.on(onFrame);GC.onTake(onTake);GC.onKey(onGameKey);q('.vw .wait').hidden=true;if(K)loadCut();else picker();return;}
  if(performance.now()-bootT>60000){q('.vw .wait').textContent='The town didn’t load. Close this and open it again.';return;}
  setTimeout(tick,400);};setTimeout(tick,600);}
function unboot(){if(GC)try{GC.end();}catch(e){}GC=null;if(fr){fr.src='about:blank';fr=null;}}
function onFrame(s){st=s;t=s.t;if(s.len)len=Math.max(s.len,6);const ph=q('.tl .ph');if(ph)ph.style.left=`calc(140px + ${t*pxs()}px)`;
 q('.tp .tm').textContent=fmt(t)+' / '+fmt(len);const pb=q('.tp [data-a=play]');const ic=s.play?'⏸':'▶';if(pb.textContent!==ic)pb.textContent=ic;
 if(cutLive&&!s.play){cutLive=false;save();banner();side();}
 if(step==='cut')airTile();
 if(watching&&!s.play&&t>=len-.05){}}
function onTake(spot,take){if(!K)return;const L=K.takes[spot]=K.takes[spot]||[];L.push(take);K.keep[spot]=take.id;
 while(L.length>MAXTAKES){const i=L.findIndex(x=>x.id!==K.keep[spot]);if(i<0)break;L.splice(i,1);}
 lastStop=performance.now();save();push('takes','keep');banner();side();}
function onGameKey(k){if(k==='mark'){banner();return;}if(k==='space'){if(performance.now()-lastStop<200)return;if(live){banner();return;}togglePlay();return;}
 const m=/^Digit([1-9])$/.exec(k);if(m&&step==='cut'){cutTo(+m[1]-1);cutList();airTile();}}
function onKeyDoc(e){if(!el||el.hidden)return;if(e.target.closest&&e.target.closest('input,textarea,select'))return;
 if((e.code==='NumpadAdd'||e.key==='+'||e.code==='Equal')&&GC&&GC.acting()){e.preventDefault();GC.mark();return;}
 if(e.code==='Space'){e.preventDefault();if(GC&&GC.acting()){GC.actStop();return;}if(live){if(st.rec)GC.stop();else GC.rec(live);banner();return;}togglePlay();}
 else if(/^(Digit|Numpad)[1-9]$/.test(e.code)&&step==='cut'){cutTo(+e.code.slice(-1)-1);cutList();airTile();}
 else if(e.code==='Delete'||e.code==='Backspace'){if(sel){delBeat(sel);e.preventDefault();}else if(selCut>=0){K.edit.splice(selCut,1);selCut=-1;push('edit');save();side();e.preventDefault();}}
 else if(e.code==='Escape'){if(marking){marking=false;GC&&GC.place(null);side();}else if(live||watching)backToSet();}}
function togglePlay(){if(!GC)return;if(st.play)GC.pause();else{if(t>=len-.05)t=0;GC.play(t);}}
function seek(x){if(!GC)return;t=Math.max(0,Math.min(len,x));GC.seek(t);onFrame(Object.assign({},st,{t,play:false}));}
function focusGame(){try{fr.focus();fr.contentWindow.focus();}catch(e){}}

/* ---------- banner over the view (acting, filming, cutting) ---------- */
function banner(){const b=q('.vw .ban');let h='';
 if(GC&&GC.acting())h=`<i></i>Recording ${esc(castName(laneKey()))} · W walks · A D turn · Shift runs · + marks a spot · Space stops <button class="b" data-a="actstop">■ Stop</button>`;
 else if(live){const S=K.spots.find(s=>s.id===live);h=st.rec?`<i></i>Recording ${esc(S?S.name:'')} · Space stops`:`Looking through ${esc(S?S.name:'')} · Space records a take <button class="b" data-a="frame">Keep this framing</button><button class="b" data-a="back">Done</button>`;}
 else if(watching)h=`Watching a take <button class="b" data-a="back">Done</button>`;
 else if(cutLive)h=`<i></i>Cutting live · press ${K.spots.map((s,i)=>i+1).slice(0,9).join(' ')} to cut`;
 else if(step==='moves'&&laneKey()&&K.cast.some(c=>c.key===laneKey()))h=`${esc(castName(laneKey()))}: walk to where they start (WASD), then <button class="b rec" data-a="act">● Record</button>`;
 else if(marking)h=`Click the ground to add a mark for ${esc(castName(laneKey()))} · Esc stops <button class="b" data-a="mark">Done</button>`;
 b.innerHTML=h;b.hidden=!h;q('.vw .hint').hidden=!!(live||watching||cutLive||step==='cut'||(GC&&GC.acting()));}
function backToSet(){if(!GC)return;GC.liveOff();live=null;if(watching){watching=false;push('keep','edit');}GC.pause();applyStep();banner();side();}

/* ---------- timeline ---------- */
function pxs(){const w=(q('.tl').clientWidth||900)-140-14;return Math.max(8,w/len);}
function rows(){const L=K.cast.map(c=>({key:c.key,name:c.name}));return L;}
function draw(){if(!el||!K)return;q('header .nm').value=K.name||'';
 q('.pick').innerHTML=Object.values(HT.P.cuts||{}).map(c=>`<option value="${esc(c.id)}"${c.id===K.id?' selected':''}>${esc(c.name||'Cutscene')}</option>`).join('')+'<option value="">＋ New cutscene</option>';
 el.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.step===step));
 q('.vw .hint').textContent=stepOf().tip;drawTL();side();banner();}
function drawTL(){const tl=q('.tl');if(!K){tl.innerHTML='';return;}const p=pxs(),S=stepOf(),lk=laneKey();
 const byId=Object.fromEntries(K.beats.map(b=>[b.id,b]));
 let tick=1;while(tick*p<46)tick=tick<1?tick*2:tick===1?2:tick===2?5:tick*2;
 let h=`<div class="r ru"><b></b><div class="tr" data-ru style="--s:${tick*p}px">${Array.from({length:Math.ceil(len/tick)+1},(_,i)=>`<span style="left:${i*tick*p}px">${fmt(i*tick).replace(/\.0$/,'')}</span>`).join('')}</div></div>`;
 for(const c of rows()){const on=lk===c.key;h+=`<div class="r${on?' on':''}" data-who="${esc(c.key)}"><b title="${esc(c.name)}">${c.key==='goose'?'🪿 ':''}${esc(c.name)}</b><div class="tr">`;
  {let n=0;for(const b of marksOf(c.key)){const dim=S.lane?!(on&&S.cat==='move'):false;const lab=b.t<.02?'start':'+'+(++n);
   h+=`<div class="mk${dim?' dim':''}" data-mk="${esc(b.id)}" style="left:${b.t*p}px" title="${esc(castName(c.key))}: ${lab} at ${fmt(b.t)}"><b>${lab}</b></div>`;}}
  for(const x of TL.filter(x=>x.who===c.key)){const b=byId[x.id];if(!b||b.k==='mark')continue;const mv=b.k==='walk';
   const dim=S.lane?!(on&&(S.cat==='move'?mv:!mv)):false;const lab=b.k==='line'?(b.text||'…'):b.k==='anim'?animName(b.anim):b.k==='bother'?(BOTHER.find(k=>k[0]===(b.kind||'stare'))||[])[1]:KN[b.k]+(b.run?' (run)':'');
   h+=`<div class="bk ${mv?'mv':'ac'}${dim?' dim':''}${sel===b.id?' sel':''}" data-id="${esc(b.id)}" style="left:${x.t0*p}px;width:${Math.max(6,(x.t1-x.t0)*p)}px;background:${KC[b.k]||'#888'}" title="${esc(KN[b.k]+': '+lab)}">${esc(lab)}<span class="h"></span></div>`;}
  h+='</div></div>';}
 if(['cams','cut','look','out'].includes(step)){const E=K.edit.slice().sort((a,b)=>a.t-b.t);h+=`<div class="r ed"><b>🎥 Cut</b><div class="tr">`;
  if(!K.spots.length)h+=`<div class="bk dim" style="left:0;width:${len*p}px;background:#444;color:#ccc">Automatic camera</div>`;
  else{const L=E.length&&E[0].t<=.01?E:[{t:0,spot:K.spots[0].id,_auto:1},...E];
   L.forEach((e,i)=>{const n=L[i+1],si=K.spots.findIndex(s=>s.id===e.spot),S2=K.spots[si];const ix=K.edit.indexOf(e);
    h+=`<div class="bk${ix===selCut&&ix>=0?' sel':''}" ${ix>=0?`data-cut="${ix}"`:''} style="left:${e.t*p}px;width:${Math.max(6,((n?n.t:len)-e.t)*p)}px;background:${SPC[si%SPC.length]||'#666'}">${esc(S2?S2.name:'?')}</div>`;});}
  h+='</div></div>';}
 h+=`<div class="ph" style="left:calc(140px + ${t*p}px)"></div>`;tl.innerHTML=h;}
let drag=null;
function onTLDown(e){if(!K||!GC)return;const p=pxs();
 if(e.target.closest('[data-ru]')){const r=e.target.closest('[data-ru]').getBoundingClientRect();const mv=ev=>seek((ev.clientX-r.left)/p);mv(e);
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);};addEventListener('pointermove',mv);addEventListener('pointerup',up);return;}
 const mk=e.target.closest('.mk');if(mk){const b=K.beats.find(b=>b.id===mk.dataset.mk);if(b)seek(b.t);return;}
 const bk=e.target.closest('.bk');
 if(bk&&bk.dataset.id){const b=K.beats.find(b=>b.id===bk.dataset.id);if(!b)return;sel=b.id;selCut=-1;el.querySelectorAll('.tl .bk.sel').forEach(x=>x.classList.remove('sel'));bk.classList.add('sel');side();
  const x=TL.find(x=>x.id===b.id),rs=e.target.classList.contains('h');drag={b,x0:e.clientX,t0:b.t,d0:x?x.t1-x.t0:1,rs,moved:false};
  const mv=ev=>{const dx=(ev.clientX-drag.x0)/p;if(Math.abs(ev.clientX-drag.x0)>2)drag.moved=true;if(!drag.moved)return;
   if(drag.rs){b.dur=Math.max(.2,Math.round((drag.d0+dx)*20)/20);bk.style.width=b.dur*p+'px';}else{b.t=Math.max(0,Math.round((drag.t0+dx)*20)/20);bk.style.left=b.t*p+'px';}};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(drag&&drag.moved){sync();save();}drag=null;};
  addEventListener('pointermove',mv);addEventListener('pointerup',up);e.preventDefault();return;}
 if(bk&&bk.dataset.cut!=null){const i=+bk.dataset.cut,c=K.edit[i];selCut=i;sel=null;drawTL();side();const x0=e.clientX,t0=c.t;let moved=false;
  const mv=ev=>{if(Math.abs(ev.clientX-x0)>2)moved=true;if(moved){c.t=Math.max(0,Math.min(len,Math.round((t0+(ev.clientX-x0)/p)*20)/20));push('edit');}};
  const up=()=>{removeEventListener('pointermove',mv);removeEventListener('pointerup',up);if(moved)save();};addEventListener('pointermove',mv);addEventListener('pointerup',up);return;}
 const r=e.target.closest('.r[data-who]');if(r&&e.target.closest('b')){setWho(r.dataset.who);}}
function setWho(k){if(GC&&GC.acting())return;who=k;sel=null;if(!stepOf().lane)step='moves';applyStep();draw();}

/* ---------- beats ---------- */
function addBeat(b){b.id=uid('b');if(b.t==null)b.t=r2(t);K.beats.push(b);sel=b.id;sync();save();return b;}
function delBeat(id){K.beats=K.beats.filter(b=>b.id!==id);if(sel===id)sel=null;sync();save();}
function endOfMoves(k){return TL.filter(x=>x.who===k&&x.k==='walk').reduce((m,x)=>Math.max(m,x.t1),0);}
function addMark(p){const k=laneKey();if(!k)return;const s=Math.max(t,endOfMoves(k));addBeat({k:'walk',who:k,t:r2(s),to:{x:p.x,z:p.z},run});if(marking&&GC)GC.place(addMark);}
// acting replaces the actor's moves from the playhead on
function cutMovesFrom(k,t0){const pos=GC.at(k,t0);K.beats=K.beats.filter(b=>!(b.who===k&&b.k==='walk'&&b.t>=t0-1e-3));
 for(const b of K.beats){if(b.who!==k||b.k!=='walk')continue;const x=TL.find(x=>x.id===b.id);if(x&&x.t1>t0&&pos){b.dur=r2(Math.max(.2,t0-b.t));b.to={x:pos.x,z:pos.z};}}}
function segD(p,a,b){const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;let u=l?((p.x-a.x)*dx+(p.z-a.z)*dz)/l:0;u=Math.max(0,Math.min(1,u));return Math.hypot(a.x+u*dx-p.x,a.z+u*dz-p.z);}
function dp(P,eps){if(P.length<3)return P;const a=P[0],b=P[P.length-1];let mi=0,md=0;for(let i=1;i<P.length-1;i++){const d=segD(P[i],a,b);if(d>md){md=d;mi=i;}}
 if(md<eps)return [a,b];return dp(P.slice(0,mi+1),eps).slice(0,-1).concat(dp(P.slice(mi),eps));}
function actToBeats(r){const P=r.pts,out=[],mv=[];for(let j=1;j<P.length;j++){const d=Math.hypot(P[j].x-P[j-1].x,P[j].z-P[j-1].z),dt=P[j].t-P[j-1].t;mv.push(dt>0&&d/dt>.3);}
 let j=0;while(j<mv.length){if(!mv[j]){j++;continue;}let k=j;while(k<mv.length&&mv[k])k++;const s=dp(P.slice(j,k+1),.18);
  for(let i=1;i<s.length;i++){const a=s[i-1],b=s[i];if(b.t-a.t<.05)continue;out.push({id:uid('b'),k:'walk',who:r.key,t:r2(a.t),dur:r2(b.t-a.t),to:{x:b.x,z:b.z},run:!!b.r,lin:true});}j=k;}
 return out;}
function actOut(){const k=laneKey(),c=K.cast.find(c=>c.key===k);if(!GC||!k||!c||GC.acting())return;marking=false;GC.place(null);
 const pre=GC.pre();if(pre){c.x=pre.x;c.z=pre.z;c.rot=pre.rot;}
 const old=marksOf(k);K.beats=K.beats.filter(b=>!(b.who===k&&(b.k==='walk'||b.k==='mark')));t=0;
 GC.setCut({cast:K.cast,beats:gameCut().beats});readTL();GC.seek(0);
 GC.act(k,r=>{lastStop=performance.now();if(r.start){c.x=r.start.x;c.z=r.start.z;c.rot=r.start.rot;}
  K.beats.push(...actToBeats(r));const keep=old.find(b=>b.t<.02)||{};K.beats.push({id:uid('b'),k:'mark',who:k,t:0,style:keep.style,emo:keep.emo});
  for(const m of r.marks||[])if(m.t>.05)K.beats.push({id:uid('b'),k:'mark',who:k,t:m.t});
  for(const b of K.beats)if(b.k==='mark'){if(!b.style)delete b.style;if(!b.emo)delete b.emo;}
  GC.setCut({cast:K.cast});sync();save();banner();side();HT.status(`${castName(k)}: ${(r.marks||[]).length} spot${(r.marks||[]).length===1?'':'s'} marked`);});
 focusGame();banner();side();}

/* ---------- the place: the goose goes there, and if the set moves everything on it moves with it ---------- */
function pickLoc(){if(!K)return;HT.pickLocation(K.loc,'Where does it happen?',l=>{if(l)setLoc(l);});}
function setLoc(l){const o=K.loc,lx=+l.x,lz=+l.z;
 if(o&&o.x!=null&&K.cast.length){const dx=lx-o.x,dz=lz-o.z,tk=K.spots.some(s=>(K.takes[s.id]||[]).length);
  if(tk&&!confirm('Moving the set throws away the camera takes (they were filmed at the old place). Move it?'))return;
  for(const c of K.cast){c.x=r2(c.x+dx);c.z=r2(c.z+dz);}for(const b of K.beats)if(b.to){b.to={x:r2(b.to.x+dx),z:r2(b.to.z+dz)};}
  for(const s of K.spots){s.x=r2(s.x+dx);s.z=r2(s.z+dz);if(GC)s.y=r2(GC.ground(s.x,s.z)+1.55);}K.takes={};K.keep={};}
 K.loc=l;let g=K.cast.find(c=>c.key==='goose');if(!g){g={key:'goose',name:'The goose',x:r2(lx),z:r2(lz),rot:0};K.cast.unshift(g);}else if(!o){g.x=r2(lx);g.z=r2(lz);}
 if(!o)K.cast.forEach((c,i)=>{if(c.key==='goose')return;const a=i*2.1;c.x=r2(lx+Math.sin(a)*2.5);c.z=r2(lz+Math.cos(a)*2.5);});
 if(!who||!K.cast.some(c=>c.key===who))who='goose';save();loadCut(true);side();}

/* ---------- cast ---------- */
function addCast(key){if(!key||K.cast.some(c=>c.key===key))return;let name=key==='goose'?'The goose':key;
 if(key.startsWith('a:'))name=key.slice(2).replace(/^\w/,m=>m.toUpperCase());else if(key.startsWith('w:')){const w=cat.wild.find(w=>w.id===key.slice(2));name=w?w.name:name;}else if(key!=='goose'){const n=cat.npcs.find(n=>n.id===key);name=n?n.name:name;}
 let cx,cz;if(K.loc){cx=+K.loc.x;cz=+K.loc.z;}else{const g=GC.goose();cx=g.x;cz=g.z;if(!K.loc)K.loc={x:r2(cx),z:r2(cz)};}
 const i=K.cast.length,a=i*2.1;K.cast.push({key,name,x:r2(cx+Math.sin(a)*(i?2.5:0)),z:r2(cz+Math.cos(a)*(i?2.5:0)),rot:0});if(!who||!K.cast.some(c=>c.key===who)||stepOf().lane)who=key;save();loadCut(true);}
function placeCast(key){if(!GC)return;GC.place(p=>{const c=K.cast.find(c=>c.key===key);if(!c)return;c.x=p.x;c.z=p.z;save();loadCut(true);});banner();
 q('.vw .ban').innerHTML=`Click where ${esc(castName(key))} starts`;q('.vw .ban').hidden=false;}

/* ---------- cameras, takes, the cut ---------- */
function centroid(){let x=0,z=0,n=0;for(const c of K.cast){x+=c.x;z+=c.z;n++;}if(!n&&K.loc)return {x:+K.loc.x,z:+K.loc.z};return {x:x/(n||1),z:z/(n||1)};}
function addSpot(){if(!GC)return;GC.place(p=>{const c=centroid(),id=uid('sp');const y=GC.ground(p.x,p.z)+1.55;
  K.spots.push({id,name:'Cam '+(K.spots.length+1),x:r2(p.x),y:r2(y),z:r2(p.z),yaw:+Math.atan2(c.x-p.x,c.z-p.z).toFixed(3),pitch:-.05,fov:38});save();push('spots');banner();side();});
 q('.vw .ban').innerHTML='Click where the camera stands';q('.vw .ban').hidden=false;}
/* the cameras go down on a map of the set: a picture of it from straight above, with everyone's path on it.
   Click to put one down, drag it to move it, drag the dot in front of it to aim it. */
/* ---------- the trigger: how it starts in the game, and the quests it waits for (from the story) ---------- */
function trigPanel(){const T=K.trigger,r=T.r||6,N=HT.cutGate?HT.cutGate(K.scene,K.node):[],nm=id=>HT.gqName?HT.gqName(id):id;
 let h=`<div class="f"><span>Starts</span><select data-f="trig.type">${opts([['manual','Only from Dev Mode'],['enter','When the goose walks into a spot'],['line','After someone says a line'],['qstart','When a quest starts'],['qdone','When a quest is finished']],T.type)}</select>`;
 if(T.type==='enter')h+=`<span>Spot</span><button class="b" data-a="tmap">🗺 ${T.x!=null?'Move it':'Set it on the map'} · ${r} m</button>`;
 if(T.type==='line')h+=`<span>The line</span><input type="text" data-f="trig.text" value="${esc(T.text||'')}" placeholder="Words from that line">`;
 if(T.type==='qstart'||T.type==='qdone')h+=`<span>Quest</span><select data-f="trig.q">${HT.gqOpts?HT.gqOpts(T.q):''}</select>`;
 h+=`<span></span><label><input type="checkbox" data-f="once"${K.once!==false?' checked':''}> Only the first time</label></div>`;
 h+=`<div class="tip">${N.length?'Only while '+N.map(n=>`<b>${esc(nm(n.q))}</b> is ${n.s==='done'?'finished':'under way'}`).join(' and ')+'. That comes from the quest cards before this cutscene in the story.':'Not tied to a quest. To tie it to one, put a quest card (with its game quest picked) before this cutscene in the story.'}</div>`;
 return h;}
function trigMap(){if(!GC)return;const T=K.trigger;if(T.x==null){const c=K.loc||GC.goose();T.x=r2(+c.x);T.z=r2(+c.z);}T.r=T.r||6;
 const half=Math.max(18,Math.min(70,T.r*2.4)),M=GC.top(+T.x,+T.z,half);if(!M||!M.url){HT.status('The map did not draw. Try again.');return;}
 const W=M.x1-M.x0,H=M.z1-M.z0,u=Math.max(W,H)/100;
 const m=document.createElement('div');m.className='mdl';m.innerHTML=`<div class="wide"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Where it starts</h3><button class="b p" data-x>Done</button></div>
  <div class="tip" style="color:var(--dim)">The cutscene starts when the goose walks into the circle. Click or drag to move it; drag the white dot on its edge to make it bigger or smaller.</div>
  <div class="cmap"><img alt="The set from above" draggable="false"><svg viewBox="${M.x0} ${M.z0} ${W} ${H}" preserveAspectRatio="none"></svg></div><div class="tip tr"></div></div>`;
 m.querySelector('img').src=M.url;const svg=m.querySelector('svg'),tr=m.querySelector('.tr');
 const draw=()=>{const x=+T.x,z=+T.z,R=+T.r;svg.innerHTML=`<circle cx="${x}" cy="${z}" r="${R}" fill="#f2c230" fill-opacity=".22" stroke="#f2c230" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-dasharray="6 4"/>
   <circle data-c="1" cx="${x}" cy="${z}" r="${u*2}" fill="#f2c230" stroke="#111" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
   <circle data-r="1" cx="${x+R}" cy="${z}" r="${u*1.5}" fill="#fff" stroke="#111" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`;
  tr.textContent=`${Math.round(R)} m from the middle to the edge${K.loc?' · the middle of the set is '+Math.round(Math.hypot(x-K.loc.x,z-K.loc.z))+' m away':''}`;};
 const W2=e=>{const b=svg.getBoundingClientRect();return {x:M.x0+(e.clientX-b.left)/b.width*W,z:M.z0+(e.clientY-b.top)/b.height*H};};
 svg.addEventListener('pointerdown',e=>{const rs=!!e.target.closest('[data-r]');const p=W2(e);if(!rs){T.x=r2(p.x);T.z=r2(p.z);}draw();svg.setPointerCapture(e.pointerId);
  const mv=ev=>{const q2=W2(ev);if(rs)T.r=Math.max(1,Math.min(40,Math.round(Math.hypot(q2.x-T.x,q2.z-T.z))));else{T.x=r2(q2.x);T.z=r2(q2.z);}draw();};
  const up=()=>{svg.removeEventListener('pointermove',mv);svg.removeEventListener('pointerup',up);save();};svg.addEventListener('pointermove',mv);svg.addEventListener('pointerup',up);e.preventDefault();});
 m.addEventListener('click',e=>{if(e.target.closest('[data-x]')||e.target===m){m.remove();save();side();}});el.appendChild(m);draw();}
function camMap(){if(!GC)return;const P=[];for(const c of K.cast){for(let u=0;u<=len+.01;u+=Math.max(.25,len/60)){const a=GC.at(c.key,u);if(a)P.push(a);}}
 if(!P.length&&K.loc)P.push({x:+K.loc.x,z:+K.loc.z});if(!P.length)return;
 let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const a of P){x0=Math.min(x0,a.x);x1=Math.max(x1,a.x);z0=Math.min(z0,a.z);z1=Math.max(z1,a.z);}for(const s of K.spots){x0=Math.min(x0,s.x);x1=Math.max(x1,s.x);z0=Math.min(z0,s.z);z1=Math.max(z1,s.z);}
 const cx=(x0+x1)/2,cz=(z0+z1)/2,half=Math.max(14,Math.min(70,Math.max(x1-x0,z1-z0)/2+9));const aim={x:P.reduce((m,a)=>m+a.x,0)/P.length,z:P.reduce((m,a)=>m+a.z,0)/P.length};
 const T=GC.top(cx,cz,half);if(!T||!T.url){HT.status('The map of the set did not draw. Try again.');return;}
 const W=T.x1-T.x0,H=T.z1-T.z0,u=Math.max(W,H)/100;let selS=null;
 const m=document.createElement('div');m.className='mdl';m.innerHTML=`<div class="wide"><div class="row" style="justify-content:space-between"><h3 style="margin:0">Cameras on the set</h3><button class="b p" data-x>Done</button></div>
  <div class="tip" style="color:var(--dim)">Click to put a camera down. Drag a camera to move it; drag the dot in front of it to aim it. The coloured lines are everyone’s paths, the diamonds their spots.</div>
  <div class="cmap"><img alt="The set from above" draggable="false"><svg viewBox="${T.x0} ${T.z0} ${W} ${H}" preserveAspectRatio="none"></svg></div><div class="cl row"></div></div>`;
 m.querySelector('img').src=T.url;const svg=m.querySelector('svg'),cl=m.querySelector('.cl');
 const hf=s=>{const v=(s.fov||38)*Math.PI/180;return Math.atan(Math.tan(v/2)*16/9);};
 const draw=()=>{let h='';K.spots.forEach((s,i)=>{const c=SPC[i%SPC.length],y=s.yaw||0,a=hf(s),R=u*14,on=selS===s.id;
   const p1=[s.x+Math.sin(y-a)*R,s.z+Math.cos(y-a)*R],p2=[s.x+Math.sin(y+a)*R,s.z+Math.cos(y+a)*R],hx=s.x+Math.sin(y)*u*7,hz=s.z+Math.cos(y)*u*7;
   h+=`<path d="M${s.x} ${s.z}L${p1[0]} ${p1[1]}L${p2[0]} ${p2[1]}Z" fill="${c}" fill-opacity="${on?.32:.2}" stroke="${c}" stroke-width="1.5" vector-effect="non-scaling-stroke" pointer-events="none"/>
    <line x1="${s.x}" y1="${s.z}" x2="${hx}" y2="${hz}" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke" pointer-events="none"/>
    <circle data-h="${esc(s.id)}" cx="${hx}" cy="${hz}" r="${u*1.3}" fill="#fff" stroke="#111" stroke-width="1.5" vector-effect="non-scaling-stroke"/>
    <g data-b="${esc(s.id)}"><circle cx="${s.x}" cy="${s.z}" r="${u*2.4}" fill="${c}" stroke="${on?'#fff':'#111'}" stroke-width="${on?3:1.5}" vector-effect="non-scaling-stroke"/><text x="${s.x}" y="${s.z+u*1}" font-size="${u*2.8}" text-anchor="middle" fill="#111" font-weight="800" font-family="Inter,Arial" pointer-events="none">${i+1}</text></g>`;});
  svg.innerHTML=h;cl.innerHTML=K.spots.map((s,i)=>`<span class="tk"><b style="color:${SPC[i%SPC.length]}">${i+1}</b> ${esc(s.name)} <button data-del="${esc(s.id)}" title="Remove this camera">✕</button></span>`).join('')||'<span class="tip">No cameras yet.</span>';};
 const W2=e=>{const r=svg.getBoundingClientRect();return {x:T.x0+(e.clientX-r.left)/r.width*W,z:T.z0+(e.clientY-r.top)/r.height*H};};
 svg.addEventListener('pointerdown',e=>{const p=W2(e),hd=e.target.closest('[data-h]'),bd=e.target.closest('[data-b]');let S=null,mode=null;
  if(hd){S=K.spots.find(s=>s.id===hd.dataset.h);mode='aim';}else if(bd){S=K.spots.find(s=>s.id===bd.dataset.b);mode='move';}
  else{const id=uid('sp');S={id,name:'Cam '+(K.spots.length+1),x:r2(p.x),y:r2(GC.ground(p.x,p.z)+1.55),z:r2(p.z),yaw:+Math.atan2(aim.x-p.x,aim.z-p.z).toFixed(3),pitch:-.05,fov:38};K.spots.push(S);mode='move';}
  if(!S)return;selS=S.id;draw();svg.setPointerCapture(e.pointerId);
  const mv=ev=>{const q2=W2(ev);if(mode==='move'){S.x=r2(q2.x);S.z=r2(q2.z);S.y=r2(GC.ground(S.x,S.z)+1.55);}else S.yaw=+Math.atan2(q2.x-S.x,q2.z-S.z).toFixed(3);draw();};
  const up=()=>{svg.removeEventListener('pointermove',mv);svg.removeEventListener('pointerup',up);save();push('spots');};svg.addEventListener('pointermove',mv);svg.addEventListener('pointerup',up);e.preventDefault();});
 m.addEventListener('click',e=>{const d=e.target.closest('[data-del]');if(d){const k=d.dataset.del;K.spots=K.spots.filter(s=>s.id!==k);delete K.takes[k];delete K.keep[k];K.edit=K.edit.filter(x=>x.spot!==k);save();push('spots','takes','keep','edit');draw();return;}
  if(e.target.closest('[data-x]')||e.target===m){m.remove();side();drawTL();}});
 el.appendChild(m);draw();}
function lookThrough(id){if(!GC)return;watching=false;GC.chase(null);GC.scout(false);GC.live(id);live=id;GC.seek(t);focusGame();banner();side();}
function keepFraming(){const c=GC&&GC.cam(),S=K.spots.find(s=>s.id===live);if(!c||!S)return;Object.assign(S,{x:c.x,y:c.y,z:c.z,yaw:c.yaw,pitch:c.pitch,fov:c.fov});save();push('spots');GC.live(live);HT.status('Framing kept');}
function record(id){if(!GC)return;if(live!==id)lookThrough(id);GC.rec(id);focusGame();banner();}
function watchTake(spot,tk){if(!GC)return;GC.liveOff();live=null;watching=true;GC.chase(null);GC.scout(false);GC.setCut({keep:Object.assign({},K.keep,{[spot]:tk}),edit:[{t:0,spot}]});GC.play(0);banner();side();}
function onAir(){const E=K.edit.slice().sort((a,b)=>a.t-b.t);let id=(K.spots[0]||{}).id;for(const e of E)if(e.t<=t+1e-6)id=e.spot;return id;}
function airTile(){const id=onAir();if(id===airTile.last&&el.querySelector('.tile.air'))return;airTile.last=id;el.querySelectorAll('.cr .tile').forEach(x=>x.classList.toggle('air',x.dataset.s===id));}
function cutList(){const c=q('aside .cuts');if(!c)return;c.innerHTML=K.edit.length?K.edit.slice().sort((a,b)=>a.t-b.t).map(e=>{const i=K.edit.indexOf(e),si=K.spots.findIndex(s=>s.id===e.spot);return `<div class="tk"><span style="width:52px">${fmt(e.t)}</span><b style="color:${SPC[si%SPC.length]}">${si+1}</b><select data-f="e.spot:${i}">${opts(K.spots.map(s=>[s.id,s.name]),e.spot)}</select><button data-a="cjump" data-k="${i}">Go</button><button data-a="uncut" data-k="${i}">✕</button></div>`;}).join(''):'<div class="tip">No cuts yet: it stays on camera 1.</div>';}
function cutTo(i){const S=K.spots[i];if(!S)return;K.edit=K.edit.filter(e=>Math.abs(e.t-t)>(st.play?.25:.08));K.edit.push({t:r2(t),spot:S.id});K.edit.sort((a,b)=>a.t-b.t);push('edit');if(!cutLive)save();}
function cutLiveStart(){if(!GC||!K.spots.length)return;K.edit=[{t:0,spot:K.spots[0].id}];push('edit');cutLive=true;GC.chase(null);GC.scout(false);GC.play(0);focusGame();banner();}

/* ---------- export ---------- */
function forGame(C){const c=embed(JSON.parse(JSON.stringify(C)));c.trigger=Object.assign({type:'manual',r:6},c.trigger||{});const need=HT.cutGate?HT.cutGate(C.scene,C.node):[];if(need.length)c.trigger.need=need;else delete c.trigger.need;delete c.cut;delete c.scene;delete c.node;const T={};
 for(const s of c.spots||[]){const L=(c.takes||{})[s.id]||[];const k=L.find(x=>x.id===(c.keep||{})[s.id])||L[L.length-1];if(k)T[s.id]=[k];}c.takes=T;return c;}
async function exportAll(){const L=Object.values(HT.P.cuts||{}).filter(c=>c.beats&&c.beats.length).map(forGame);
 const out='/* Cutscenes written and filmed in the Story Tree (🎥 Cutscenes → Export). Replace the whole file. */\nwindow.HONK_CUTS='+JSON.stringify(L)+';\n';
 let dl=null;try{dl=await window.claude.use('downloads');}catch(e){}
 if(dl){try{await dl.save({filename:'cutscenes.js',data:out});HT.status('Exported cutscenes.js');return;}catch(e){if(e&&e.code==='declined')return;}}
 const m=document.createElement('div');m.className='mdl';m.innerHTML=`<div><h3 style="margin:0">cutscenes.js</h3><div class="tip" style="color:var(--dim)">Downloads aren't available here. Copy this into game/cutscenes.js.</div><textarea readonly></textarea><div><button class="b" data-x>Close</button></div></div>`;
 m.querySelector('textarea').value=out;m.onclick=e=>{if(e.target===m||e.target.closest('[data-x]'))m.remove();};el.appendChild(m);}

/* ---------- the side panel ---------- */
function opts(L,v){return L.map(([k,n])=>`<option value="${esc(k)}"${String(v)===String(k)?' selected':''}>${esc(n)}</option>`).join('');}
function rng(f,v,a,b,s){return `<input type="range" data-f="${f}" min="${a}" max="${b}" step="${s}" value="${v}">`;}
function whoChips(){const L=K.cast;if(!L.length)return `<div class="tip">Nobody in it yet. Pick the place in step 1 and the goose turns up.</div>`;if(!who||!L.some(c=>c.key===who))who=L[0].key;
 return `<div class="chips">${L.map(c=>`<button data-a="who" data-k="${esc(c.key)}" class="${c.key===who?'on':''}">${c.key==='goose'?'🪿 ':''}${esc(c.name)}${marksOf(c.key).length||K.beats.some(b=>b.who===c.key&&b.k==='walk')?' ✓':''}</button>`).join('')}</div>`;}
function addCastSel(){const inCast=new Set(K.cast.map(c=>c.key));
 return `<select data-f="addcast"><option value="">＋ Add someone…</option>${inCast.has('goose')?'':'<option value="goose">The goose</option>'}
    <optgroup label="Townsfolk">${opts(cat.npcs.filter(n=>!inCast.has(n.id)).sort((a,b)=>a.name.localeCompare(b.name)).map(n=>[n.id,n.name]),'')}</optgroup>
    <optgroup label="Named animals">${opts(cat.wild.filter(w=>!inCast.has('w:'+w.id)).map(w=>['w:'+w.id,w.name+' ('+w.sp+')']),'')}</optgroup>
    <optgroup label="Any animal">${opts(cat.species.filter(s=>!inCast.has('a:'+s)).map(s=>['a:'+s,s]),'')}</optgroup></select>`;}
function spotsPanel(k){const L=marksOf(k),r=rigOf(k),Wk=WALKS[r]||[],Fe=FEELS[r]||[];if(!L.length)return `<div class="tip">No spots yet. While recording, press + on the number pad wherever something should happen.</div>`;let n=0;
 return L.map(b=>{const lab=b.t<.02?'Start':'Spot '+(++n);return `<div class="cc"><div class="mk-row"><b>${lab}</b><span class="tip">${fmt(b.t)}</span><button class="b" data-a="mjump" data-k="${esc(b.id)}" title="Playhead here">Go</button>${b.t<.02?'<span></span>':`<button class="b" data-a="mdel" data-k="${esc(b.id)}" title="Remove this spot">✕</button>`}</div>
  <div class="f">${Wk.length?`<span>Walk</span><select data-f="m.style:${esc(b.id)}">${opts(Wk,b.style||'')}</select>`:''}<span>Feeling</span><select data-f="m.emo:${esc(b.id)}">${opts(Fe,b.emo||'')}</select></div>
  <div class="row">${r==='goose'?`<button class="b" data-a="mat" data-k="${esc(b.id)}" data-kk="honk">Honk here</button>`:r==='person'?`<button class="b" data-a="mat" data-k="${esc(b.id)}" data-kk="line">Line here</button>`:''}<button class="b" data-a="mat" data-k="${esc(b.id)}" data-kk="anim">${r==='person'?'Gesture':'Animation'} here</button></div></div>`;}).join('');}
function inspector(){const b=K.beats.find(b=>b.id===sel);if(!b)return `<div class="tip">Select a block on the timeline to change it.</div>`;const x=TL.find(x=>x.id===b.id)||{t0:b.t,t1:b.t};
 const lanes=K.cast.filter(c=>c.key!==b.who).map(c=>[c.key,c.name]);let f=`<div class="f"><span>Starts</span><input type="number" step=".05" min="0" data-f="b.t" value="${b.t}">`;
 if(b.k==='walk')f+=`<span>Takes</span><input type="number" step=".05" min="0" data-f="b.dur" value="${b.dur||''}" placeholder="${(x.t1-x.t0).toFixed(2)} (its pace)"><span></span><label><input type="checkbox" data-f="b.run"${b.run?' checked':''}> Runs</label>`
  +(rigOf(b.who)==='person'?`<span>Walk</span><select data-f="b.style"><option value="">Their own</option>${opts(((cat&&cat.walks)||[]).map(w=>[w,w]),b.style)}</select>`:'')
  +(rigOf(b.who)==='animal'?`<span>Mood</span><select data-f="b.mood"><option value="">Calm</option>${opts(((cat&&cat.moods)||[]).map(w=>[w,w]),b.mood)}</select>`:'')
  +`<span>To</span><button class="b" data-a="remark">Move the mark</button>`;
 else{if(b.k==='line')f+=`<span>Says</span><textarea data-f="b.text" rows="2">${esc(b.text||'')}</textarea>`;
  if(b.k==='line'||b.k==='anim')f+=`<span>${b.k==='line'?'Gesture':'Animation'}</span><select data-f="b.anim">${b.k==='line'?'<option value="">None</option>':''}${animOpts(b.who,b.anim)}</select>`;
  if(b.k==='face')f+=`<span>Looks at</span><select data-f="b.at">${opts([['camera','The camera'],...lanes],b.at)}</select>`;
  if(b.k==='bother')f+=`<span>Does</span><select data-f="b.kind">${opts(BOTHER,b.kind||'stare')}</select><span>Which camera</span><select data-f="b.spot"><option value="">Whichever is on</option>${opts(K.spots.map(s=>[s.id,s.name]),b.spot)}</select>`;
  f+=`<span>Lasts</span><input type="number" step=".05" min="0" data-f="b.dur" value="${b.dur||''}" placeholder="${(x.t1-x.t0).toFixed(2)}">`;}
 f+='</div>';
 return `<div class="cc cur"><div class="row" style="justify-content:space-between"><b style="color:${KC[b.k]}">${esc(KN[b.k])}</b><span class="tip">${esc(castName(b.who))}</span></div>${f}
  <div class="row"><button class="b" data-a="jump">Playhead here</button><button class="b" data-a="del">Delete</button></div></div>`;}
function animOpts(k,v){const rig=rigOf(k),S=studioAnims(k).map(a=>[a.id,'Studio: '+a.name]);
 const base=rig==='person'?((cat&&cat.clips)||[]).map(c=>[c,c]):rig==='animal'?[['startle','Startled'],['happy','Happy'],['angry','Angry']]:[];
 const L=[...base,...S];if(!L.length)return '<option value="">(make one in the Studio)</option>';return opts(L,v);}
function side(){const a=q('aside');if(!K){a.innerHTML='';return;}if(!GC){a.innerHTML=`<div class="tip">${esc(stepOf().tip)}</div><div class="tip">Waiting for the town…</div>`;return;}
 const S=stepOf();let h=`<div class="tip">${esc(S.tip)}</div>`;
 if(step==='set'){
  h+=`<h3>Where and when</h3><div class="f"><span>Place</span><button class="b${K.loc?'':' p'}" data-a="loc">🗺 ${K.loc?esc(K.loc.name||`${Math.round(K.loc.x)}, ${Math.round(K.loc.z)}`):'Pick on the map'}</button>
   <span>Time of day</span><div class="row"><label><input type="checkbox" data-f="hourAny"${K.hour==null||K.hour===''?' checked':''}> Whenever</label>${K.hour==null||K.hour===''?'':`<input type="number" min="0" max="23.9" step=".5" style="width:70px" data-f="hour" value="${K.hour}">`}</div></div>
   <h3>Cast</h3>${K.cast.map(c=>`<div class="cc"><div class="row" style="justify-content:space-between"><b>${c.key==='goose'?'🪿 ':''}${esc(c.name)}</b><span><button class="b" data-a="place" data-k="${esc(c.key)}">Place</button> <button class="b" data-a="uncast" data-k="${esc(c.key)}" title="Take them out of the scene">✕</button></span></div>
    <div class="f"><span>Faces</span>${rng('c.rot:'+c.key,c.rot||0,-180,180,5)}</div></div>`).join('')||'<div class="tip">Nobody yet.</div>'}
   ${addCastSel()}${K.loc&&K.cast.length?`<div class="row"><button class="b p" data-step="moves">Next: their moves →</button></div>`:''}
   <h3>When it plays in the game</h3>${trigPanel()}`;}
 else if(S.lane){h+=`<h3>Who</h3>${whoChips()}${K.cast.length?addCastSel():''}`;const k=laneKey();
  if(!k||!K.cast.some(c=>c.key===k)){}
  else if(S.cat==='move'){const acting=GC.acting();
   h+=acting?`<div class="row"><button class="b rec" data-a="actstop">■ Stop</button><span class="tip">Recording ${esc(castName(k))}. Press + for a spot.</span></div>`
    :`<div class="row"><button class="b rec" data-a="act">● Record ${esc(castName(k))}</button><button class="b" data-a="playall" title="Play everyone from the start">▶ Watch it</button></div><div class="tip">Walk them to where they start first (WASD in the view). A take starts at 0:00 and replaces their last one; everyone already recorded plays along.</div>`;
   h+=`<h3>Spots</h3>${spotsPanel(k)}`;
   if(!acting&&marksOf(k).length&&K.cast.some(c=>c.key!==k&&!marksOf(c.key).length))h+=`<div class="tip">Next: pick someone else above and record them.</div>`;
   if(!acting&&K.cast.every(c=>marksOf(c.key).length))h+=`<div class="row"><button class="b p" data-step="acts">Next: lines →</button><button class="b" data-step="cams">Skip to cameras →</button></div>`;}
  else{const r=rigOf(k);h+=`<h3>Add at the playhead</h3><div class="chips">`+(r==='goose'?`<button data-a="add" data-k="honk">Honk</button>`:'')+(r==='person'?`<button data-a="add" data-k="line">Line</button>`:'')
    +`<button data-a="add" data-k="anim">${r==='person'?'Gesture':'Animation'}</button><button data-a="add" data-k="face">Look</button><button data-a="add" data-k="bother">Bother the camera</button><button data-a="add" data-k="pause">Hold</button></div>`;
   if(K.beats.some(b=>b.k==='bother')&&!K.op.seen)h+=`<div class="tip">Someone bothers the camera, so the operator is in the scene (step 5).</div>`;}
  if(k&&S.cat!=='move')h+=`<h3>Selected</h3>${inspector()}<div class="row"><button class="b p" data-step="cams">Next: cameras →</button></div>`;}
 else if(step==='cams'){h+=`<h3>The operator</h3><label><input type="checkbox" data-f="op.seen"${K.op.seen?' checked':''}> The cast can see him (and bother him)</label>
   <div class="f"><span>Shaky hands</span>${rng('op.shake',K.op.shake??.5,0,1,.05)}<span>Reflexes</span>${rng('op.react',K.op.react??.5,0,1,.05)}</div>
   <h3>Cameras</h3><div class="row"><button class="b p" data-a="cmap">🗺 Place cameras on the map</button></div>`;
  K.spots.forEach((s,i)=>{const L=K.takes[s.id]||[];h+=`<div class="cc${live===s.id?' cur':''}"><div class="row" style="justify-content:space-between"><input type="text" data-f="spot.name:${esc(s.id)}" value="${esc(s.name)}" style="width:120px"><span class="tip">key ${i+1}</span><button class="b" data-a="unspot" data-k="${esc(s.id)}" title="Remove this camera">✕</button></div>
    <div class="row"><button class="b" data-a="look" data-k="${esc(s.id)}">👁 Look through</button><button class="b p" data-a="rec" data-k="${esc(s.id)}">● Record a take</button></div>
    ${L.map((tk,j)=>`<div class="tk"><span class="k">${K.keep[s.id]===tk.id?'★':'☆'}</span><span>Take ${j+1} · ${(+tk.len||0).toFixed(1)}s</span><button data-a="keep" data-k="${esc(s.id)}" data-t="${esc(tk.id)}">Keep</button><button data-a="watch" data-k="${esc(s.id)}" data-t="${esc(tk.id)}">▶ Watch</button><button data-a="untake" data-k="${esc(s.id)}" data-t="${esc(tk.id)}">✕</button></div>`).join('')||'<div class="tip">No takes yet. Until there is one, an automatic operator follows whoever talks.</div>'}</div>`;});
  if(K.spots.length)h+=`<div class="tip">Keeps the last ${MAXTAKES} takes per camera; the starred one is used.</div>`;}
 else if(step==='cut'){if(!K.spots.length)h+=`<div class="tip">Put cameras down first (step 4). Until then an automatic camera follows whoever is talking.</div>`;
  else{h=`<div class="row"><button class="b p" data-a="cplay">▶ Play from the top</button><button class="b" data-a="cclear">Clear the cut</button><span class="tip">Keys 1–${Math.min(9,K.spots.length)} cut too.</span></div>
   <div class="tiles" style="--cols:${K.spots.length>4?2:1}">${K.spots.map((s,i)=>`<button class="tile" data-a="cutto" data-k="${i}" data-s="${esc(s.id)}" style="--c:${SPC[i%SPC.length]}"><canvas width="320" height="180"></canvas><i>ON AIR</i><span><b>${i+1}</b>${esc(s.name)}${(K.takes[s.id]||[]).length?'':' · no take yet, still frame'}</span></button>`).join('')}</div>
   <h3>Cuts</h3><div class="cuts"></div>`;}}
 else if(step==='look'){const P=Object.assign({},POST0,K.post);
  h+=`<label><input type="checkbox" data-f="post.off"${P.off?' checked':''}> Plain (no lens, no grade)</label><h3>Lens</h3><label><input type="checkbox" data-f="post.dof"${P.dof?' checked':''}> Depth of field</label>
   <div class="f"><span>Aperture</span><select data-f="post.fstop">${opts([1.4,2,2.8,4,5.6,8,11].map(v=>[v,'f/'+v]),P.fstop)}</select></div>
   <h3>Grade</h3><div class="f"><span>Look</span><select data-f="post.grade">${opts(GRADES,P.grade)}</select><span>Contrast</span>${rng('post.contrast',P.contrast,.8,1.3,.01)}<span>Colour</span>${rng('post.sat',P.sat,0,1.4,.02)}
   <span>Warmth</span>${rng('post.warmth',P.warmth,-1,1,.05)}<span>Vignette</span>${rng('post.vignette',P.vignette,0,1,.02)}<span>Grain</span>${rng('post.grain',P.grain,0,1,.02)}</div>
   <label><input type="checkbox" data-f="post.letterbox"${P.letterbox?' checked':''}> Letterbox (2.39:1)</label><div class="row"><button class="b" data-a="lookreset">Back to the default look</button></div>`;}
 else if(step==='out'){const L=Object.values(HT.P.cuts||{});
  h+=`<div class="row"><button class="b p" data-a="export">⬇ Export cutscenes.js</button></div><div class="tip">Every cutscene with something in it goes in one file. Put it in game/cutscenes.js, replacing the old one, and publish the game. Each camera's starred take goes; the rest stay here.</div>
   <h3>What goes</h3>${L.map(c=>{const nb=(c.beats||[]).length,ns=(c.spots||[]).length,nt=(c.spots||[]).filter(s=>((c.takes||{})[s.id]||[]).length).length;
    return `<div class="tk"><span>${nb?'✔':'—'}</span><span>${esc(c.name||'Cutscene')}: ${nb} beats, ${ns} cameras${ns?`, ${nt} filmed`:''}</span></div>`;}).join('')}
   <div class="tip">In the game: Dev Mode, then Ctrl+Shift+C plays any of them.</div>`;}
 a.innerHTML=h;
 if(step==='cut'&&GC&&K.spots.length){GC.tiles([...a.querySelectorAll('.tile')].map(x=>({spot:x.dataset.s,cv:x.querySelector('canvas')})));cutList();airTile.last=null;airTile();}}

/* ---------- clicks and fields ---------- */
function onClick(e){const st_=e.target.closest('[data-step]');if(st_){setStep(st_.dataset.step);return;}const b=e.target.closest('[data-a]');if(!b||!el.contains(b))return;const a=b.dataset.a,k=b.dataset.k;
 if(a==='close')return close();
 if(!K||!GC){if(a==='pick')openCut(k);if(a==='new')newCut();return;}
 const B=K.beats.find(x=>x.id===sel);
 switch(a){
 case 'pick':openCut(k);break;case 'new':newCut();break;
 case 'play':togglePlay();break;case 'rew':seek(0);break;
 case 'loc':pickLoc();break;
 case 'actstop':if(GC.acting())GC.actStop();break;
 case 'playall':GC.seek(0);t=0;GC.play(0);break;
 case 'cmap':camMap();break;
 case 'tmap':trigMap();break;
 case 'mjump':{const m=K.beats.find(x=>x.id===k);if(m)seek(m.t);break;}
 case 'mdel':K.beats=K.beats.filter(x=>x.id!==k);sync();save();break;
 case 'mat':{const m=K.beats.find(x=>x.id===k);if(!m)break;const kk=b.dataset.kk,nb={k:kk,who:m.who,t:r2(m.t)};if(kk==='honk')nb.dur=.7;if(kk==='line')nb.text='';if(kk==='anim'){const o=animOpts(m.who,'').match(/value="([^"]*)"/);nb.anim=o?o[1]:'';}
  addBeat(nb);seek(m.t);step='acts';applyStep();draw();break;}
 case 'place':placeCast(k);break;
 case 'uncast':K.cast=K.cast.filter(c=>c.key!==k);K.beats=K.beats.filter(b=>b.who!==k);if(who===k)who=null;save();loadCut(true);break;
 case 'who':setWho(k);break;
 case 'act':actOut();break;
 case 'mark':marking=!marking;GC.place(marking?addMark:null);banner();side();break;
 case 'clearmoves':{const lk=laneKey();cutMovesFrom(lk,t);sync();save();break;}
 case 'remark':if(B)GC.place(p=>{B.to={x:p.x,z:p.z};sync();save();banner();});q('.vw .ban').innerHTML='Click where they walk to';q('.vw .ban').hidden=false;break;
 case 'add':{const lk=laneKey();const nb={k,who:lk};if(k==='honk')nb.dur=.7;if(k==='line')nb.text='';if(k==='anim'){const o=animOpts(lk,'').match(/value="([^"]*)"/);nb.anim=o?o[1]:'';}
  if(k==='face')nb.at='camera';if(k==='bother'){nb.kind='stare';if(!K.op.seen){K.op.seen=true;push('op');}}if(k==='pause')nb.dur=1;addBeat(nb);break;}
 case 'jump':if(B)seek(B.t);break;case 'del':if(B)delBeat(B.id);break;
 case 'spot':addSpot();break;
 case 'unspot':K.spots=K.spots.filter(s=>s.id!==k);delete K.takes[k];delete K.keep[k];K.edit=K.edit.filter(e=>e.spot!==k);if(live===k)backToSet();save();push('spots','takes','keep','edit');side();break;
 case 'movespot':GC.place(p=>{const s=K.spots.find(s=>s.id===k);if(!s)return;const c=centroid();s.x=r2(p.x);s.z=r2(p.z);s.y=r2(GC.ground(p.x,p.z)+1.55);s.yaw=+Math.atan2(c.x-p.x,c.z-p.z).toFixed(3);save();push('spots');banner();});q('.vw .ban').innerHTML='Click where the camera stands';q('.vw .ban').hidden=false;break;
 case 'look':lookThrough(k);break;case 'rec':record(k);break;case 'frame':keepFraming();break;case 'back':backToSet();break;
 case 'keep':K.keep[k]=b.dataset.t;save();push('keep');side();break;
 case 'watch':watchTake(k,b.dataset.t);break;
 case 'untake':K.takes[k]=(K.takes[k]||[]).filter(x=>x.id!==b.dataset.t);if(K.keep[k]===b.dataset.t){const L=K.takes[k];if(L.length)K.keep[k]=L[L.length-1].id;else delete K.keep[k];}save();push('takes','keep');side();break;
 case 'cutlive':cutLiveStart();break;case 'cutto':cutTo(+k);if(step==='cut'){cutList();airTile();}else side();break;
 case 'cplay':seek(0);GC.play(0);break;
 case 'cclear':if(K.edit.length&&confirm('Clear every cut? It goes back to camera 1 the whole way.')){K.edit=[];push('edit');save();cutList();airTile();}break;
 case 'cjump':seek(K.edit[+k].t);break;case 'uncut':K.edit.splice(+k,1);selCut=-1;push('edit');save();if(step==='cut'){cutList();airTile();}else side();break;
 case 'lookreset':K.post={};push('post');save();side();break;
 case 'export':exportAll();break;}}
function onField(e,done){const f=e.target.dataset&&e.target.dataset.f;if(!f||!K&&f!=='spd')return;const el_=e.target;const v=el_.type==='checkbox'?el_.checked:(el_.type==='number'||el_.type==='range')?(el_.value===''?null:+el_.value):el_.value;
 if(f==='spd'){if(GC)GC.speed(+v);return;}
 if(f==='name'){if(!done)return;K.name=v.trim()||'Cutscene';const S=K.scene&&HT.P.scenes[K.scene],n=S&&S.nodes.find(n=>n.id===K.node);if(n){n.text=K.name;HT.commit([K.id,S.id]);}else save();draw();return;}
 if(f==='addcast'){if(done&&v)addCast(v);return;}
 if(f==='run'){run=v;return;}
 if(f==='hourAny'){if(!done)return;K.hour=v?'':12;save();loadCut(true);return;}
 if(f==='hour'){if(!done)return;K.hour=v==null?'':Math.max(0,Math.min(23.9,v));save();loadCut(true);return;}
 if(f==='once'){if(done){K.once=v;save();}return;}
 if(f.startsWith('trig.')){if(!done)return;const k=f.slice(5);if(v===''&&k==='q')delete K.trigger.q;else K.trigger[k]=v;if(k==='type'&&v==='enter'&&K.trigger.x==null&&K.loc){K.trigger.x=r2(+K.loc.x);K.trigger.z=r2(+K.loc.z);}save();side();return;}
 if(f.startsWith('c.rot:')){const c=K.cast.find(c=>c.key===f.slice(6));if(!c)return;c.rot=v;if(done){save();loadCut(true);}else{GC&&GC.setCut({cast:K.cast});}return;}
 if(f.startsWith('op.')){K.op[f.slice(3)]=v;push('op');if(done)save();return;}
 if(f.startsWith('post.')){K.post[f.slice(5)]=f==='post.fstop'?+v:v;push('post');if(done)save();return;}
 if(f.startsWith('spot.name:')){if(!done)return;const s=K.spots.find(s=>s.id===f.slice(10));if(s){s.name=v||s.name;save();push('spots');}return;}
 if(f.startsWith('e.spot:')){if(!done)return;const x=K.edit[+f.slice(7)];if(x){x.spot=v;save();push('edit');}return;}
 if(f.startsWith('m.style:')||f.startsWith('m.emo:')){if(!done)return;const i=f.indexOf(':'),key=f.slice(2,i),m=K.beats.find(b=>b.id===f.slice(i+1));if(!m)return;if(v)m[key]=v;else delete m[key];sync();save();if(GC&&!GC.acting()){GC.seek(Math.max(0,m.t-.05));GC.play(Math.max(0,m.t-.05));}return;}
 if(f.startsWith('b.')){const b=K.beats.find(b=>b.id===sel);if(!b)return;const k=f.slice(2);
  if(!done&&e.target.tagName!=='TEXTAREA'&&e.target.type!=='text')return;
  if(k==='t'){b.t=Math.max(0,v||0);}else if(k==='dur'){if(v>0)b.dur=v;else delete b.dur;if(b.lin&&!(v>0))delete b.lin;}
  else if(v===''||v==null||v===false)delete b[k];else b[k]=v;
  if(done){sync();save();}else{const x=el.querySelector(`.tl .bk[data-id="${CSS.escape(b.id)}"]`);if(x&&k==='text')x.textContent=v||'…';}}}

/* ---------- opening, steps, closing ---------- */
function setStep(s){if(step===s&&!live)return;if(GC&&GC.acting())GC.actStop();if(live||watching)backToSet();marking=false;if(GC)GC.place(null);step=s;sel=null;selCut=-1;
 applyStep();draw();}
function picker(){const a=q('aside'),L=Object.values(HT.P.cuts||{});q('header .nm').value='';q('.tl').innerHTML='';
 a.innerHTML=`<div class="pk"><h3>Cutscenes</h3>${L.map(c=>{const S=c.scene&&HT.P.scenes[c.scene];return `<button class="it" data-a="pick" data-k="${esc(c.id)}"><b>${esc(c.name||'Cutscene')}</b><span class="tip">${S?esc(S.name||S.title||'In a scene'):'On its own'}</span></button>`;}).join('')||'<div class="tip">None yet. Add one with + Cutscene under a line in a scene, or start one here.</div>'}<button class="b p" data-a="new">＋ New cutscene</button></div>`;}
function newCut(){const id=uid('cs');HT.P.cuts=HT.P.cuts||{};HT.P.cuts[id]={id,cut:true,name:'Cutscene',loc:null,cast:[],beats:[],spots:[],takes:{},keep:{},edit:[],op:{seen:false,shake:.5,react:.5},post:{},trigger:{type:'manual',r:6},once:true};HT.commit(id);openCut(id);}
function openCut(id){if(!id){newCut();return;}const C=(HT.P.cuts||{})[id];if(!C)return;if(GC&&GC.acting())GC.actStop();K=C;normalize();sel=null;selCut=-1;live=null;watching=false;cutLive=false;marking=false;
 who=(K.cast.find(c=>c.key==='goose')||K.cast[0]||{}).key||null;step=!K.loc||!K.cast.length?'set':K.spots.length?'cams':'moves';t=0;
 if(GC)loadCut();draw();}
function open(id){if(!el)build();el.hidden=false;document.body.classList.add('cr-on');boot();
 if(id)openCut(id);else if(K&&HT.P.cuts&&HT.P.cuts[K.id])openCut(K.id);else{K=null;picker();}}
function close(){if(GC&&GC.acting())GC.actStop();el.hidden=true;document.body.classList.remove('cr-on');unboot();if(HT.onClose)HT.onClose();}
function refresh(){if(!el||el.hidden)return;if(K){const C=(HT.P.cuts||{})[K.id];if(!C){K=null;picker();return;}K=C;normalize();if(GC)loadCut(true);else draw();}}
window.CutRoom={open,close,refresh};
// picker in the header
document.addEventListener('change',e=>{if(e.target.classList&&e.target.classList.contains('pick')&&el&&el.contains(e.target)){const v=e.target.value;if(v)openCut(v);else newCut();}},true);
addEventListener('resize',()=>{if(el&&!el.hidden&&K)drawTL();});
})();

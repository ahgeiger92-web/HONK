/* ---------- the script: editable dialogue, ambient exchanges, a relationship web (Dev Mode, F7) ----------
   game/script-lines.js (built by tools/extract-script.py) lists every line the game says, grouped into scenes by
   the function that says it. Edits are layered over it at run time: sayText/showDlg/toast/post look the text up
   (exact, or by template with {1} holes), and an edited scene can reword a line, cut it, change who says it, add
   lines after it, or add alternatives to a pool of random lines.
   Ambient exchanges: two named characters with a short back-and-forth they play when they are near each other
   and the player can see them. The relationship web: connect two characters with a kind (friends, rivals, crush,
   feud...) or your own words, and they act it out when they meet in view.
   On the hosted page all of this is stored in the artifact's db (collections "script" and "ambient", doc
   "relweb/web"; only the owner can write, everyone plays the result). Anywhere else it lives in localStorage. */
const SCR={base:window.HONK_LINES||{scenes:[]},ed:{},amb:{},web:{edges:[],pos:{}},db:null,pass:false,ui:null,ready:false,dirty:new Set(),cd:new Map()};
const SCRL={},SCRS={},SCRX={say:new Map(),dlg:new Map(),toast:new Map(),post:new Map()},SCRT={say:[],dlg:[],toast:[],post:[]},SCRP={};
{const unesc=t=>t.replace(/\{\{/g,'{');const rx=t=>{let re='';for(const p of t.split(/(\{\{|\{\d+\})/)){if(p==='{{')re+='\\{';else if(/^\{\d+\}$/.test(p))re+='([\\s\\S]*?)';else re+=p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');}return new RegExp('^'+re+'$');};
 for(const s of SCR.base.scenes){SCRS[s.id]=s;for(const l of s.lines){SCRL[l.id]={l,s};if(l.pool)(SCRP[l.pool]||(SCRP[l.pool]=[])).push(l.id);
  if(l.v)SCRT[l.k].push({re:rx(l.t),id:l.id,n:unesc(l.t).replace(/\{\d+\}/g,'').length});else{const k=unesc(l.t);if(!SCRX[l.k].has(k))SCRX[l.k].set(k,l.id);}}}
 for(const k in SCRT)SCRT[k].sort((a,b)=>b.n-a.n);}
function scrMatch(kind,text){if(typeof text!=='string')return null;const id=SCRX[kind].get(text);if(id)return {id,caps:[]};for(const t of SCRT[kind]){const m=t.re.exec(text);if(m)return {id:t.id,caps:m.slice(1)};}return null;}
const scrFill=(t,caps)=>t.replace(/\{\{|\{(\d+)\}/g,(m,n)=>m==='{{'?'{':(caps[+n-1]??''));
/* a line as edited: {sp,t,del,k} */
function scrLine(sid,id){const E=SCR.ed[sid],b=SCRL[id]&&SCRL[id].l,e=E&&E.e&&E.e[id];if(b)return {id,k:b.k,sp:e&&e.sp||b.sp,t:e&&typeof e.t==='string'?e.t:b.t,del:!!(e&&e.del),pool:b.pool,base:b,ed:!!e};
 const a=E&&E.add&&E.add.find(x=>x.id===id);return a?{id,k:a.k,sp:a.sp,t:a.t,del:false,pool:a.pool,add:true,after:a.after}:null;}
function scrActors(){const out=[...NPCS,...FRIENDS];for(const r of (typeof TWN!=='undefined'?TWN:[]))if(r.n&&!out.includes(r.n))out.push(r.n);return out.filter(a=>a&&a.name&&a.pos);}
function scrFullName(a){const r=typeof TWN!=='undefined'&&TWN.find(r=>r.n===a);return r?r.full:a.name;}
function scrActor(name){if(!name)return null;const n=name.toLowerCase(),A=scrActors();return A.find(a=>scrFullName(a).toLowerCase()===n)||A.find(a=>a.name.toLowerCase()===n)||A.find(a=>a.name.toLowerCase()===n.split(' ')[0])||null;}
/* what the player should get instead of a base line: null = unchanged, [] = cut, else [{sp,t,k}] */
function scrResolve(kind,text){if(SCR.pass)return null;const m=scrMatch(kind,text);if(!m)return null;const {s}=SCRL[m.id];const E=SCR.ed[s.id];if(!E)return null;
 const main=scrLine(s.id,m.id);
 if(main.pool){const ids=SCRP[main.pool].concat((E.add||[]).filter(a=>a.pool===main.pool).map(a=>a.id));const c=ids.map(id=>scrLine(s.id,id)).filter(d=>d&&!d.del);
  if(!ids.some(id=>{const d=scrLine(s.id,id);return d&&(d.ed||d.add);}))return null;if(!c.length)return [];
  // keep the game's own pick if it survived and nothing was added; otherwise choose again
  const p=!main.del&&!c.some(d=>d.add)?main:c[Math.floor(Math.random()*c.length)];return [{sp:p.sp,t:scrFill(p.t,m.caps),k:p.k}];}
 const out=[];if(!main.del)out.push({sp:main.sp,t:scrFill(main.t,m.caps),k:main.k});
 let prev=m.id;for(;;){const a=(E.add||[]).find(x=>x.after===prev&&!x.pool);if(!a)break;out.push({sp:a.sp,t:scrFill(a.t,m.caps),k:a.k||kind});prev=a.id;}
 if(!main.ed&&out.length===1)return null;return out;}
const scrPass=f=>{SCR.pass=true;try{return f();}finally{SCR.pass=false;}};
{const _f=sayText;sayText=function(e,txt,force){const r=scrResolve('say',txt);if(!r)return _f.apply(this,arguments);if(!r.length)return;
  r.forEach((L,i)=>{const go=()=>{let who=e;if(L.sp&&e&&e.name!==L.sp&&!/^\(/.test(L.sp)){const a=scrActor(L.sp);if(a)who=a;}if(who)scrPass(()=>_f(who,L.t,true));};if(!i)go();else setTimeout(go,i*2600);});};}
{const _f=showDlg;showDlg=function(who,text,opts){const r=scrResolve('dlg',text);if(!r)return _f.apply(this,arguments);if(!r.length){if(opts&&opts.length)scrPass(()=>_f(who,'…',opts));return;}
  const orig=SCRL[scrMatch('dlg',text).id].l.sp;const show=i=>{const L=r[i],last=i===r.length-1;const w=!L.sp||L.sp===orig||/^\(/.test(L.sp)?who:L.sp;scrPass(()=>_f(w,L.t,last?opts:[['Continue',()=>setTimeout(()=>show(i+1),40)]]));};show(0);};}
{const _f=toast;toast=function(html,cls){const r=scrResolve('toast',html);if(!r)return _f.apply(this,arguments);r.forEach((L,i)=>{const go=()=>scrPass(()=>_f(L.t,cls));if(!i)go();else setTimeout(go,i*1500);});};}
{const _f=post;post=function(author,text,force){const r=scrResolve('post',text);if(!r)return _f.apply(this,arguments);r.forEach((L,i)=>{const go=()=>scrPass(()=>_f(L.sp&&!/^\(/.test(L.sp)?L.sp:author,L.t,force));if(!i)go();else setTimeout(go,i*1500);});};}
/* the relationship web is made in the Story Tree (👥 Connections) and exported to game/relationships.js; when that file
   has any connections they are the web, and the older one kept in the db or this browser is ignored */
const SCRWEBF=!!(window.HONK_RELWEB&&Array.isArray(HONK_RELWEB.edges)&&HONK_RELWEB.edges.length);
if(SCRWEBF)SCR.web={edges:HONK_RELWEB.edges.map(e=>Object.assign({},e)),pos:Object.assign({},HONK_RELWEB.pos||{})};
/* ---------- storage ---------- */
function scrLocal(){try{const j=JSON.parse(localStorage.getItem('honk.script')||'null');if(j){SCR.ed=j.ed||{};SCR.amb=j.amb||{};if(!SCRWEBF)SCR.web=j.web||SCR.web;}}catch(e){}SCR.ready=true;}
(async()=>{try{if(window.claude&&claude.use){const db=await claude.use('db');if(db){SCR.db=db;
  db.collection('script').onSnapshot(s=>{const m={};for(const d of s.docs)if(d.exists)m[d.id]=d.data();SCR.ed=m;SCR.ready=true;scrRefresh('script');},()=>{});
  db.collection('ambient').onSnapshot(s=>{const m={};for(const d of s.docs)if(d.exists)m[d.id]=d.data();SCR.amb=m;scrRefresh('amb');},()=>{});
  db.doc('relweb/web').onSnapshot(d=>{if(d.exists&&!SCRWEBF){const v=d.data();SCR.web={edges:v.edges||[],pos:v.pos||{}};}scrRefresh('web');},()=>{});return;}}}catch(e){}scrLocal();})();
function scrSave(kind,id){SCR.dirty.add(kind+'|'+(id||''));clearTimeout(SCR.saveT);scrStatus('Saving…');SCR.saveT=setTimeout(scrFlush,700);}
async function scrFlush(){const todo=[...SCR.dirty];SCR.dirty.clear();
 if(!SCR.db){try{localStorage.setItem('honk.script',JSON.stringify({ed:SCR.ed,amb:SCR.amb,web:SCR.web}));scrStatus('Saved in this browser');}catch(e){scrStatus('Could not save');}return;}
 try{for(const k of todo){const [kind,id]=k.split('|');if(kind==='script'){const v=SCR.ed[id];if(v&&((v.add&&v.add.length)||Object.keys(v.e||{}).length))await SCR.db.doc('script/'+id).set(v);else{delete SCR.ed[id];await SCR.db.doc('script/'+id).delete();}}
   else if(kind==='amb'){const v=SCR.amb[id];if(v)await SCR.db.doc('ambient/'+id).set(v);else await SCR.db.doc('ambient/'+id).delete();}
   else if(kind==='web')await SCR.db.doc('relweb/web').set(SCR.web);}
  scrStatus('Saved');}catch(e){scrStatus('Not saved: only the page’s owner can change the script');}}
function scrStatus(t){if(SCR.ui){const e=SCR.ui.querySelector('#scrst');if(e)e.textContent=t;}}
function scrRefresh(what){if(!SCR.ui||SCR.ui.style.display==='none'||SCR.ui.contains(document.activeElement)&&/TEXTAREA|INPUT/.test(document.activeElement.tagName))return;scrDraw();}
const scrUid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
/* ---------- is this spot on screen and near the player? ---------- */
const SCRV=new THREE.Vector3();
function scrSeen(p,r=30){if(G.prison||!G.started)return false;const gp=DRV.car?DRV.car.pos:goose.pos;if(Math.hypot(p.x-gp.x,p.z-gp.z)>r)return false;SCRV.set(p.x,(p.y||0)+1.4,p.z).project(camera);return SCRV.z<1&&Math.abs(SCRV.x)<.95&&Math.abs(SCRV.y)<.95;}
function scrCalm(n){return n&&n.active!==false&&!n.rag&&!n.insideHome&&(n.state==='route'||n.state==='idle'||n.state===undefined)&&!n.follow&&!(n.hp<=0);}
function scrHold(a,b,t){for(const [n,o] of [[a,b],[b,a]]){n.waitT=Math.max(n.waitT||0,t);n.scrFace={o,t:G.t+t};}}
DET.tick.push(dt=>{for(const n of NPCS){const f=n.scrFace;if(!f)continue;if(G.t>f.t||!f.o.pos){n.scrFace=null;continue;}if(n.state==='route'){n.mode='idle';face(n,f.o.pos.x,f.o.pos.z,dt);}}});
/* ---------- ambient exchanges ---------- */
function scrPlayLines(pairs,gap=2.8){pairs.forEach(([who,t],i)=>setTimeout(()=>{if(who&&who.active!==false)scrPass(()=>sayText(who,t,true));},i*gap*1000));}
function scrAmbTick(){for(const id in SCR.amb){const A=SCR.amb[id];if(!A||A.on===false||!A.lines||!A.lines.length)continue;if((SCR.cd.get('a'+id)||0)>G.t)continue;
  if(A.when==='day'&&(G.time<7||G.time>20))continue;if(A.when==='night'&&G.time>=7&&G.time<=20)continue;
  const a=scrActor(A.a);if(!scrCalm(a))continue;let b=A.b&&A.b!=='(anyone nearby)'?scrActor(A.b):null;
  if(!b&&A.b==='(anyone nearby)')b=NPCS.find(n=>n!==a&&n.role!=='animal'&&scrCalm(n)&&dist(n.pos,a.pos)<4.5);
  if(b&&!scrCalm(b))continue;if(b&&dist(a.pos,b.pos)>4.5)continue;if(!scrSeen(a.pos))continue;
  SCR.cd.set('a'+id,G.t+(A.cd||90));const L=A.lines.filter(l=>l.t);if(b)scrHold(a,b,L.length*2.8+1.5);scrPlayLines(L.map(l=>[l.w==='b'?b:a,l.t]));return;}}
/* ---------- the relationship web ---------- */
const RELKIND={
 friends:{c:'#2f9e5a',lab:'Friends',lines:[['Hey, you.','Hey yourself.'],['Still on for Thursday?','I’ve never once missed a Thursday.'],['You look good.','I slept. Eleven minutes.']]},
 best:{c:'#1fbf7a',lab:'Best friends',lines:[['There they are.','THERE they are.'],['Did you hear about the goose?','I was THERE.'],['I saved you a seat.','I know. I saw the seat.']]},
 crush:{c:'#e84393',lab:'Crush',lines:[['Oh! Hi. I wasn’t— hi.','Hi.'],['Nice weather.','…Yes. It is weather.'],['I like your… shoes.','They’re my shoes.']]},
 dating:{c:'#ff6fa8',lab:'Dating',lines:[['Dinner at eight?','Eight-fifteen. I’m vulnerable at eight.'],['Hi, honey.','Hi, honey.'],['Miss me?','For six minutes, yes.']]},
 married:{c:'#c98bdb',lab:'Married',lines:[['Did you lock the door?','Which one.'],['We’re out of milk.','We were out of milk in March.'],['Love you.','Mm. Garbage goes out Tuesday.']]},
 exes:{c:'#8a7a9a',lab:'Exes',lines:[['Oh. It’s you.','It is, in fact, me.'],['You look… the same.','You kept the plant, didn’t you.'],['I’m seeing someone.','Good. Is it the plant?']]},
 rivals:{c:'#e67e22',lab:'Rivals',lines:[['Nice lawn.','I know.'],['Saw your score.','It was a practice round.'],['After you.','No, after YOU.']]},
 feud:{c:'#c0392b',lab:'Feud',lines:[['You.','Me.'],['I know what you did.','It was legal at the time.'],['Get off my side of the street.','The street doesn’t have sides.']],angry:1},
 siblings:{c:'#3d8ad6',lab:'Siblings',lines:[['Call Mom.','YOU call Mom.'],['That’s MY jacket.','It was a gift. From your closet.'],['Remember the lake?','We agreed never to discuss the lake.']]},
 owes:{c:'#c9a03a',lab:'Owes money',lines:[['About the forty dollars.','What forty dollars.'],['Nice shoes. Expensive?','Don’t.'],['Friday?','Friday.']]},
 boss:{c:'#6a6f78',lab:'Boss and employee',lines:[['You’re late.','I’m early for tomorrow.'],['Got a minute?','No, but you’re the boss.'],['Good work today.','…Is this a test?']]},
 neighbors:{c:'#7aa36b',lab:'Neighbors',lines:[['Your hedge is on my side.','My hedge has no concept of sides.'],['Morning.','Morning.'],['Did you get my package?','I got A package.']]}};
function relKindOf(label){const s=(label||'').toLowerCase();for(const [k,w] of [['best','best'],['married','married|wife|husband|spouse'],['dating','dating|girlfriend|boyfriend|partner'],['crush','crush|likes|in love|pining'],['exes','ex|divorced|broke up'],['feud','feud|hate|enemy|enemies|grudge'],['rivals','rival|compet'],['siblings','sibling|brother|sister|twin|cousin'],['owes','owe|debt|loan|money'],['boss','boss|employ|work|cowork'],['neighbors','neighbo'],['friends','friend|pal|buddy']])if(new RegExp(w).test(s))return k;return null;}
function relTick(){for(const e of SCR.web.edges){if(!e||e.off)continue;const key='r'+e.a+'|'+e.b;if((SCR.cd.get(key)||0)>G.t)continue;const a=scrActor(e.a),b=scrActor(e.b);if(!scrCalm(a)||!scrCalm(b))continue;
  if(dist(a.pos,b.pos)>6||!scrSeen(a.pos)&&!scrSeen(b.pos))continue;SCR.cd.set(key,G.t+(e.cd||75));
  let A=a,B=b,kind=e.kind,label=e.label;if(('bk' in e||'bl' in e)&&!(e.lines&&e.lines.length)&&Math.random()<.5){A=b;B=a;kind=e.bk;label=e.bl;}// b→a can differ: then sometimes b opens, in b's mood
  const K=RELKIND[kind]||RELKIND[relKindOf(label)];let pair;if(e.lines&&e.lines.length)pair=e.lines[Math.floor(Math.random()*e.lines.length)];else if(K)pair=pick(K.lines);else pair=[`So. The ${label||'whatever this is'} thing.`,'We said we wouldn’t do this here.'];
  scrHold(a,b,7);if(K&&K.angry){a.annoy=(a.annoy||0)+.5;b.annoy=(b.annoy||0)+.5;}scrPlayLines([[A,pair[0]],[B,pair[1]]],2.6);return;}}
DET.slow.push(()=>{if(!SCR.ready||G.paused||INSIDE)return;scrAmbTick();relTick();});

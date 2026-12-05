/* Goose studio: pose the game's goose and make short animations.
   An animation lives in the Story Tree's database next to the scenes, as proj/<id>:
   {id, anim:true, name, len (seconds), loop, keys:[{t, ease:'smooth'|'linear'|'snap', p:POSE}]}
   POSE = {b:{Bone:[x,y,z]}, w:{L:WING,R:WING}, lift, fwd}
     b: degrees, rotations about the goose's own axes (x = side to side: + is chin down / nose down,
        y = up: + turns to the goose's left, z = forward: + tips the top to the goose's right),
        applied in the bone's parent frame on top of the rest pose (the game's Idle clip at its start).
     w: wing rig values, the same ones the game's gooseWingPose takes:
        k 0 folded..1 open, raise/sweep/twist/bend in radians, fan 0..1.
     lift / fwd: the whole goose moved up / forward, in model units (the game scales the model by GLB.k).
   Between two keys the pose is mixed; a key's ease says how it is reached from the one before. */
(function(){
const HT=window.HT,esc=HT.esc;
const CDN3='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',EX='https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/';
const JOINTS=[
 {g:'Head and neck'},
 {id:'Head',n:'Head'},{id:'Jaw',n:'Beak',jaw:true},{id:'NeckUpper',n:'Upper neck'},{id:'Neck',n:'Lower neck'},
 {g:'Body'},
 {id:'Root',n:'Whole goose',root:true},{id:'Body',n:'Body'},{id:'Tail',n:'Tail'},
 {g:'Legs'},
 {id:'LegR',n:'Left thigh'},{id:'ShinR',n:'Left knee'},{id:'FootR',n:'Left foot'},
 {id:'LegL',n:'Right thigh'},{id:'ShinL',n:'Right knee'},{id:'FootL',n:'Right foot'}];/* the rig's L legs sit on the goose's right (-x; it faces +z) */
const JN=Object.fromEntries(JOINTS.filter(j=>j.id).map(j=>[j.id,j]));
const AX=[['Nod','up','down'],['Turn','its right','its left'],['Tilt','its left','its right']];
const W0={k:0,raise:0,fan:1,bend:0,sweep:0,twist:0};
const WS=[['k','Open',0,1,.01,'%'],['raise','Raise',-40,80,1,'°'],['sweep','Swing forward/back',-60,40,1,'°'],['twist','Twist',-30,70,1,'°'],['bend','Bend at the wrist',-40,40,1,'°'],['fan','Spread feathers',0,1,.01,'%']];
const D=Math.PI/180;
const neutral=()=>({b:{},w:{L:{...W0},R:{...W0}},lift:0,fwd:0});
const cl=o=>JSON.parse(JSON.stringify(o));
const r1=v=>Math.round(v*10)/10,r3=v=>Math.round(v*1000)/1000;

/* ---------- starter poses and animations ---------- */
const QP={
 'Neutral':{},
 'Head tilt':{b:{Head:[0,10,-32],NeckUpper:[0,0,-10]}},
 'Look up':{b:{Head:[-30,0,0],NeckUpper:[-15,0,0]}},
 'Look down':{b:{Head:[35,0,0],NeckUpper:[20,0,0],Neck:[10,0,0]}},
 'Lean in':{b:{Neck:[25,0,0],NeckUpper:[-10,0,0],Head:[-12,0,0]},fwd:.04},
 'Recoil':{b:{Neck:[-25,0,0],NeckUpper:[-10,0,0],Head:[10,0,0],Body:[-8,0,0]},fwd:-.05},
 'Beak open':{b:{Jaw:[28,0,0]}},
 'Wings up':{w:{L:{k:1,raise:.9,fan:1,bend:.2,sweep:-.2,twist:1},R:{k:1,raise:.9,fan:1,bend:.2,sweep:-.2,twist:1}}},
 'Shrug':{b:{Head:[0,0,-10],Neck:[-6,0,0]},w:{L:{k:.35,raise:.35,fan:.4,bend:.15,sweep:-.1,twist:.3},R:{k:.35,raise:.35,fan:.4,bend:.15,sweep:-.1,twist:.3}}},
 'Hiss':{b:{Neck:[45,0,0],NeckUpper:[-25,0,0],Head:[-20,0,0],Jaw:[30,0,0],Body:[8,0,0]},w:{L:{k:.78,raise:.42,fan:.7,bend:-.25,sweep:-.55,twist:.5},R:{k:.78,raise:.42,fan:.7,bend:-.25,sweep:-.55,twist:.5}}},
 'Chin up':{b:{Head:[-22,0,0],NeckUpper:[-12,0,0],Neck:[-6,0,0]}}};
const qp=n=>{const p=neutral(),q=QP[n]||{};Object.assign(p.b,cl(q.b||{}));if(q.w)p.w=cl(q.w);p.lift=q.lift||0;p.fwd=q.fwd||0;return p;};
const mod=(n,f)=>{const p=qp(n);f(p);return p;};
const STARTERS=[
 {name:'Confused',len:2.2,loop:false,keys:[[0,'Neutral'],[.5,'Head tilt'],[1.2,'Head tilt'],[1.6,mod('Head tilt',p=>{p.b.Head=[0,-10,32];p.b.NeckUpper=[0,0,10];})],[2.2,mod('Head tilt',p=>{p.b.Head=[0,-10,32];p.b.NeckUpper=[0,0,10];})]]},
 {name:'Shocked',len:1.4,loop:false,keys:[[0,'Neutral'],[.12,mod('Recoil',p=>{p.b.Jaw=[30,0,0];p.lift=.06;p.w=cl(QP['Wings up'].w);}),'snap'],[.9,mod('Recoil',p=>{p.b.Jaw=[24,0,0];})],[1.4,'Recoil']]},
 {name:'Smug',len:2,loop:false,keys:[[0,'Neutral'],[.8,mod('Chin up',p=>{p.b.Head[2]=-8;})],[2,mod('Chin up',p=>{p.b.Head[2]=-8;p.b.Body=[-4,0,0];})]]},
 {name:'Sad',len:2.4,loop:false,keys:[[0,'Neutral'],[1.4,mod('Look down',p=>{p.b.Tail=[20,0,0];p.lift=-.03;})],[2.4,mod('Look down',p=>{p.b.Tail=[20,0,0];p.lift=-.03;p.b.Head[2]=6;})]]},
 {name:'Laugh',len:.8,loop:true,keys:[[0,mod('Beak open',p=>{p.b.Head=[-20,0,0];})],[.2,mod('Look up',p=>{p.b.Jaw=[6,0,0];p.b.Body=[-5,0,0];})],[.4,mod('Beak open',p=>{p.b.Head=[-20,0,0];})],[.6,mod('Look up',p=>{p.b.Jaw=[6,0,0];p.b.Body=[-5,0,0];})],[.8,mod('Beak open',p=>{p.b.Head=[-20,0,0];})]]},
 {name:'Angry hiss',len:1.6,loop:false,keys:[[0,'Neutral'],[.35,'Hiss'],[.55,mod('Hiss',p=>{p.b.Head=[-28,0,0];})],[.75,'Hiss'],[1.6,'Hiss']]}];
function starter(s){return {id:HT.uid('ga'),anim:true,name:s.name,len:s.len,loop:s.loop,keys:s.keys.map(([t,p,e])=>({t,ease:e||'smooth',p:typeof p==='string'?qp(p):p}))};}

/* ---------- mixing poses ---------- */
const ease=(f,e)=>e==='snap'?(f<1?0:1):e==='linear'?f:f*f*(3-2*f);
function mix(a,b,f){const p=neutral();const ks=new Set([...Object.keys(a.b||{}),...Object.keys(b.b||{})]);
 for(const k of ks){const x=(a.b||{})[k]||[0,0,0],y=(b.b||{})[k]||[0,0,0];p.b[k]=[0,1,2].map(i=>x[i]+(y[i]-x[i])*f);}
 for(const s of ['L','R']){const x={...W0,...((a.w||{})[s]||{})},y={...W0,...((b.w||{})[s]||{})};for(const k in W0)p.w[s][k]=x[k]+(y[k]-x[k])*f;}
 p.lift=(a.lift||0)+((b.lift||0)-(a.lift||0))*f;p.fwd=(a.fwd||0)+((b.fwd||0)-(a.fwd||0))*f;return p;}
function poseAt(A,t){const K=A.keys;if(!K.length)return neutral();if(t<=K[0].t)return cl(K[0].p);
 for(let i=1;i<K.length;i++)if(t<K[i].t){const a=K[i-1],b=K[i];return mix(a.p,b.p,ease((t-a.t)/Math.max(1e-6,b.t-a.t),b.ease));}
 return cl(K[K.length-1].p);}
/* ---------- whole-body follow ----------
   A body is a chain: when the head moves, the chest, hips, tail and weight go with it, a little late and a little less.
   Added on top of the posed keys when the animation plays (and when you look at it), never written into them.
   A.follow scales it (0 = only what was posed; 1 when missing). The body follows the head 0.08 s late and the tail 0.18 s late,
   so a move carries through and settles. The game should use the same function. */
const FOLLOW={lagB:.08,lagT:.18};
function full(A,t){const p=poseAt(A,t),s=A.follow==null?1:+A.follow;if(!s)return p;
 const at=dt=>{let u=t-dt;if(A.loop&&A.len>0)u=((u%A.len)+A.len)%A.len;return poseAt(A,Math.max(0,u));};
 const q=at(FOLLOW.lagB),r=at(FOLLOW.lagT);
 const g=(P,j,i)=>((P.b||{})[j]||[0,0,0])[i]||0;
 const nod=P=>g(P,'Head',0)*.35+g(P,'NeckUpper',0)*.7+g(P,'Neck',0);
 const turn=P=>g(P,'Head',1)*.6+g(P,'NeckUpper',1)+g(P,'Neck',1);
 const tilt=P=>g(P,'Head',2)*.6+g(P,'NeckUpper',2)+g(P,'Neck',2);
 const up=P=>{let v=0;for(const sd of ['L','R']){const w=(P.w||{})[sd]||{};v+=(w.k||0)*(w.raise||0);}return v/2;};
 const CAP={Body:[14,15,5],Root:[6,10,6],Tail:[25,20,0],Neck:[3,0,0]};const add=(j,i,v)=>{const e=p.b[j]||(p.b[j]=[0,0,0]),c=(CAP[j]||[30,30,30])[i]||30;e[i]+=Math.max(-c,Math.min(c,v))*s;};/* followed movement is capped so it adds to a pose without taking it over */
 const n1=nod(q),n2=nod(r),t1=turn(q),t2=turn(r),z1=tilt(q),u1=up(q),u2=up(r);
 add('Body',0,n1*.2-u1*12);add('Root',0,n1*.07);           // head down: the chest dips and the goose tips forward; wings up: chest lifts
 add('Tail',0,n2*.45+u2*10);                               // the tail counterbalances
 add('Body',1,t1*.18);add('Root',1,t1*.1);add('Tail',1,-t2*.35); // turn: the body goes with the head, the tail swings the other way
 add('Root',2,z1*.12);add('Body',2,z1*.08);                // tilt: the weight shifts
 const sink=Math.max(0,n1)*.0012-Math.min(0,n1)*.0006;p.lift=(p.lift||0)-sink*s+Math.max(0,u1)*.06*s; // leaning in sinks a little; a big look up or wings up rises
 for(const sd of ['L','R']){const w=p.w[sd];if(w&&w.k<.3){w.raise=(w.raise||0)-Math.max(0,n1)*.004*s;}}   // folded wings slump with a hung head
 const br=Math.sin(t*2.2);add('Body',0,br*1.4);add('Neck',0,-br*.9);add('Tail',0,-br*1.2); // breathing
 legs(A,t,p,s,at,g);
 return p;}
/* Legs move one at a time. Rig LegR/ShinR/FootR is the goose's LEFT leg, LegL its right. Thigh x− swings forward, shin x+ bends
   the knee, foot x− lifts the toe; a thigh at −.55 and a foot at −.45 of a knee bend keeps the foot flat. Root z+ leans onto the
   goose's right (rig L) leg. The weight drifts between the feet; the lighter leg softens and fidgets, a turn or a shuffle forward
   takes steps (lead foot first, then the other), a crouch bends the knees unevenly, and in the air the legs trail one after the other. */
function legs(A,t,p,s,at,g){
 const cl=(v,a)=>Math.max(-a,Math.min(a,v)),R=p.b.Root||[0,0,0];
 const d={L:[0,0,0,0,0],R:[0,0,0,0,0]};/* thigh x, thigh y, thigh z, shin x, foot x */
 const bend=(sd,k)=>{const e=d[sd];e[0]-=k*.55;e[3]+=k;e[4]-=k*.45;};
 // weight: + is onto the goose's right foot (rig L)
 const w=cl(R[2]/7+(.4*Math.sin(t*.53+.7)+.18*Math.sin(t*1.31+2))*(1-Math.min(1,Math.abs(R[2])/7)),1);
 const light={L:Math.max(0,-w),R:Math.max(0,w)};
 for(const sd of ['L','R']){const l=light[sd];bend(sd,l*16);d[sd][4]-=l*7*Math.pow(Math.max(0,Math.sin(t*2.9+(sd=='L'?0:1.9))),6);} // the light leg softens; its toe taps now and then
 bend('L',1.5*Math.sin(t*1.1));bend('R',1.5*Math.sin(t*1.37+1)); // each knee keeps its own small rhythm
 for(const sd of ['L','R']){d[sd][2]-=R[2]*.4;d[sd][4]-=R[0];} // the goose pivots at its feet: they stay put and flat, the legs lean partway back under it
 // steps: moving forward/back or turning the whole goose
 const q=at(.3),fv=(p.fwd||0)-((q.fwd)||0),tv=g(at(0),'Root',1)-g(q,'Root',1);
 const a=Math.min(1,Math.abs(fv)*4+Math.abs(tv)/22);
 if(a>.02){const lead=Math.abs(tv)/22>Math.abs(fv)*4?(tv>0?'R':'L'):(w>0?'R':'L'),oth=lead=='L'?'R':'L',ph=Math.sin(Math.PI*t/.42);
  for(const [sd,amt] of [[lead,a*Math.max(.35,ph)],[oth,a*Math.max(0,-ph)]]){const e=d[sd];e[0]-=22*amt;e[3]+=40*amt;e[4]-=12*amt;e[1]+=Math.sign(tv)*7*amt;}
  d[w>0?'L':'R'][1]-=cl(tv*.15,12);}                                    // the planted foot pivots against the turn
 // standing low: knees take it unevenly
 const auth=at(0),lo=-(auth.lift||0)/.0022-((g(auth,'ShinL',0)+g(auth,'ShinR',0))/2);
 if(lo>0){bend('L',Math.min(lo,60)*(1-.25*w));bend('R',Math.min(lo,60)*(1+.25*w));}
 // in the air: legs tuck one after the other
 const hL=Math.max(0,at(.06).lift||0),hR=Math.max(0,at(.16).lift||0);
 if(hL>0||hR>0){bend('L',Math.min(45,hL*160));bend('R',Math.min(45,hR*160));}
 const CP=[40,30,20,70,40];
 for(const sd of ['L','R']){const e=d[sd];
  const add=(j,i,v)=>{const b=p.b[j]||(p.b[j]=[0,0,0]);b[i]+=cl(v,CP[i==0&&j.startsWith('Leg')?0:j.startsWith('Shin')?3:j.startsWith('Foot')?4:i])*s;};
  add('Leg'+sd,0,e[0]);add('Leg'+sd,1,e[1]);add('Leg'+sd,2,e[2]);add('Shin'+sd,0,e[3]);add('Foot'+sd,0,e[4]);}
 // the straighter leg holds the goose up: only shared knee bend from the layer above lowers it
 const sk=Math.min(light.L*16,light.R*16);p.lift=(p.lift||0)-sk*.0022*s;
}

/* ---------- loading ---------- */
const ld=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Couldn’t load '+src));document.head.appendChild(s);});
let ready=null;
function libs(){return ready||(ready=(async()=>{if(!window.THREE)await ld(CDN3);await Promise.all([['GLTFLoader','loaders'],['OrbitControls','controls'],['TransformControls','controls']].filter(([n])=>!THREE[n]).map(([n,d])=>ld(EX+d+'/'+n+'.js')));})());}

/* ---------- UI ---------- */
const css=`.gs{position:fixed;inset:0;z-index:50;background:var(--bg);display:flex;flex-direction:column}
.gs[hidden]{display:none}
.gs .top{flex:none}
.gs .gmain{flex:1;display:flex;min-height:0}
.gs .gside{width:300px;flex:none;overflow:auto;border-right:1px solid var(--line);padding:10px 12px 30px;background:var(--panel)}
.gs .gview{flex:1;position:relative;min-width:0;background:radial-gradient(ellipse at 50% 40%,#3a4048,#1d2126)}
.gs canvas{display:block;width:100%;height:100%;outline:none}
.gs h3{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--dim);margin:14px 0 6px}
.gs .jl{display:flex;flex-wrap:wrap;gap:4px}
.gs .jl button{font:inherit;font-size:12.5px;padding:4px 8px;border-radius:7px;border:1px solid var(--line);background:#262b31;color:var(--ink);cursor:pointer}
.gs .jl button.on{background:var(--goose);border-color:var(--goose);color:#16181c}
.gs .jl button.mv{box-shadow:inset 0 -2px 0 var(--quest)}
.gs .sl{display:grid;grid-template-columns:96px 1fr 44px;gap:6px;align-items:center;font-size:12.5px;margin:5px 0}
.gs .sl input[type=range]{width:100%;accent-color:var(--goose)}
.gs .sl output{text-align:right;color:var(--dim);font-variant-numeric:tabular-nums}
.gs .sl small{grid-column:2;display:flex;justify-content:space-between;color:var(--dim);font-size:10.5px;margin-top:-6px}
.gs .qp{display:flex;flex-wrap:wrap;gap:4px}
.gs .qp button{font:inherit;font-size:12px;padding:4px 8px;border-radius:999px;border:1px solid var(--line);background:transparent;color:var(--ink);cursor:pointer}
.gs .qp button:hover,.gs .jl button:hover{border-color:var(--goose)}
.gs .seg{display:inline-flex;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.gs .seg button{font:inherit;font-size:12px;padding:4px 9px;border:0;background:transparent;color:var(--ink);cursor:pointer}
.gs .seg button.on{background:#262b31;color:var(--goose)}
.gs .hint{font-size:12px;color:var(--dim);line-height:1.45}
.gs .views{position:absolute;right:12px;top:12px;display:flex;gap:4px}
.gs .msg{position:absolute;inset:0;display:grid;place-items:center;color:var(--dim);font-size:14px;pointer-events:none;text-align:center;padding:20px}
.gs .tl{flex:none;border-top:1px solid var(--line);background:var(--panel);padding:8px 14px 12px}
.gs .tlr{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px}
.gs .tlr input[type=number]{width:58px}
.gs .tlr .t{font-variant-numeric:tabular-nums;min-width:86px;color:var(--dim)}
.gs .ruler{position:relative;height:42px;margin-top:8px;border-radius:8px;background:#262b31;border:1px solid var(--line);cursor:pointer;touch-action:none;user-select:none}
.gs .ruler .tick{position:absolute;top:0;bottom:0;width:1px;background:var(--line)}
.gs .ruler .tick span{position:absolute;bottom:2px;left:3px;font-size:10px;color:var(--dim)}
.gs .ruler .key{position:absolute;top:9px;width:14px;height:14px;margin-left:-7px;transform:rotate(45deg);background:var(--quest);border:2px solid #16181c;border-radius:3px;cursor:grab;z-index:2}
.gs .ruler .key.on{background:var(--goose);outline:2px solid #fff}
.gs .ruler .key.snap{border-radius:0}
.gs .ruler .key.linear{background:#9fb3c8}
.gs .ruler .key.linear.on{background:var(--goose)}
.gs .ruler .ph{position:absolute;top:-4px;bottom:-4px;width:2px;margin-left:-1px;background:#fff;z-index:3;pointer-events:none}
.gs .used{font-size:12px;margin:3px 0;color:var(--ink)}
.gs .used button{font:inherit;color:var(--prop);background:none;border:0;padding:0;cursor:pointer;text-align:left}
.gs .ro{background:#5a3b16;color:#ffe0b0;font-size:12px;padding:4px 10px;border-radius:6px}
@media (max-width:760px){.gs .gmain{flex-direction:column-reverse}.gs .gside{width:auto;max-height:42vh;border-right:0;border-top:1px solid var(--line)}.gs .gview{min-height:44vh}}`;
let el=null,R=null,cur=null,T=0,selJ='Head',playing=false,lastFrame=0,selKey=-1,both=true,side='L';
const anims=()=>HT.P.anims||(HT.P.anims={});
const A=()=>anims()[cur];
function build(){const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 el=document.createElement('div');el.className='gs';el.hidden=true;
 el.innerHTML=`<div class="top"><h1>Goose studio</h1><select id="gsList" aria-label="Animation"></select><button class="b" id="gsNew">+ New</button><button class="b" id="gsDup" title="Make a copy">Copy</button><button class="b" id="gsDel" title="Delete this animation">Delete</button>
  <span class="sp"></span><span id="gsRO"></span><button class="b" id="gsUndo">Undo</button><button class="b" id="gsRedo">Redo</button><button class="b y" id="gsBack">Back to the story</button></div>
 <div class="gmain"><aside class="gside" id="gsSide"></aside><div class="gview" id="gsView"><canvas id="gsCv" tabindex="0"></canvas><div class="msg" id="gsMsg">Loading the goose…</div>
  <div class="views"><div class="seg" id="gsViews"><button data-v="q">¾</button><button data-v="f">Front</button><button data-v="s">Side</button><button data-v="d">Dialogue</button></div></div></div></div>
 <div class="tl"><div class="tlr"><button class="b" id="gsPrev" title="Previous key">⏮</button><button class="b y" id="gsPlay" title="Play (Space)">▶ Play</button><button class="b" id="gsNext" title="Next key">⏭</button>
  <span class="t" id="gsT"></span><button class="b" id="gsKey" title="Add a key here with the pose you see">+ Key</button><button class="b" id="gsKDel" title="Delete the key at the playhead (Delete)">Delete key</button>
  <label>Ease into this key <select id="gsEase"><option value="smooth">Smooth</option><option value="linear">Steady</option><option value="snap">Snap</option></select></label>
  <span class="sp"></span><label>Length <input type="number" id="gsLen" min="0.2" max="20" step="0.1"> s</label><label><input type="checkbox" id="gsLoop"> Loop</label><label title="How much the rest of the body follows what you posed: chest, hips, tail, weight, breathing. 0 is only what you posed.">Whole body <input type="range" id="gsFol" min="0" max="2" step="0.05" style="width:90px;vertical-align:middle"> <output id="gsFolV"></output></label></div>
  <div class="ruler" id="gsRuler"></div></div>`;
 document.body.appendChild(el);const $=id=>el.querySelector('#'+id);
 $('gsBack').onclick=close;
 $('gsList').onchange=e=>{cur=e.target.value;T=0;stop();refresh();};
 $('gsNew').onclick=()=>{const n=prompt('Name the animation (what the goose is feeling or doing):','');if(n===null)return;const a={id:HT.uid('ga'),anim:true,name:n.trim()||'Untitled',len:1.5,loop:false,keys:[{t:0,ease:'smooth',p:neutral()}]};anims()[a.id]=a;cur=a.id;T=0;HT.commit(a.id);refresh();};
 $('gsDup').onclick=()=>{const a=A();if(!a)return;const b=cl(a);b.id=HT.uid('ga');b.name=a.name+' copy';anims()[b.id]=b;cur=b.id;HT.commit(b.id);refresh();};
 $('gsDel').onclick=()=>{const a=A();if(!a)return;const u=usedIn(a.id);if(!confirm(`Delete “${a.name}”?`+(u.length?` It’s attached to ${u.length} line${u.length>1?'s':''}; they’ll go back to no reaction.`:'')))return;
  const ds=[a.id];for(const x of u){delete x.n.anim;ds.push(x.sid);}HT.del(a.id);cur=Object.keys(anims())[0]||null;HT.commit(ds);refresh();};
 $('gsUndo').onclick=()=>{HT.undo();refresh();};$('gsRedo').onclick=()=>{HT.redo();refresh();};
 $('gsPlay').onclick=()=>{playing?stop():play();};
 $('gsPrev').onclick=()=>{const a=A();if(!a)return;stop();const k=[...a.keys].reverse().find(k=>k.t<T-.001);T=k?k.t:0;refresh(true);};
 $('gsNext').onclick=()=>{const a=A();if(!a)return;stop();const k=a.keys.find(k=>k.t>T+.001);T=k?k.t:a.len;refresh(true);};
 $('gsKey').onclick=()=>{const a=A();if(!a)return;keyHere(true);HT.commit(a.id);refresh(true);};
 $('gsKDel').onclick=delKey;
 $('gsEase').onchange=e=>{const a=A(),k=keyAtT();if(!k)return;k.ease=e.target.value;HT.commit(a.id);refresh(true);};
 $('gsLen').onchange=e=>{const a=A();if(!a)return;let v=Math.max(.2,Math.min(20,+e.target.value||1));const last=a.keys.length?a.keys[a.keys.length-1].t:0;if(v<last)v=last;a.len=r3(v);T=Math.min(T,a.len);HT.commit(a.id);refresh(true);};
 $('gsLoop').onchange=e=>{const a=A();if(!a)return;a.loop=e.target.checked;HT.commit(a.id);};
 $('gsFol').oninput=e=>{const a=A();if(!a)return;a.follow=+e.target.value;$('gsFolV').textContent=Math.round(a.follow*100)+'%';refresh(true,true);};
 $('gsFol').onchange=()=>{const a=A();if(a)HT.commit(a.id);};
 $('gsViews').onclick=e=>{const b=e.target.closest('[data-v]');if(b)view(b.dataset.v);};
 ruler();
 document.addEventListener('keydown',e=>{if(el.hidden)return;const inText=e.target.closest&&e.target.closest('input,textarea,select');
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!inText){e.preventDefault();e.stopImmediatePropagation();(e.shiftKey?$('gsRedo'):$('gsUndo')).click();return;}
  if(inText)return;if(e.key===' '){e.preventDefault();$('gsPlay').click();}else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();delKey();}
  else if(e.key==='Escape'){if(playing)stop();}e.stopImmediatePropagation();},true);}
function delKey(){const a=A(),k=keyAtT();if(!a||!k)return;if(a.keys.length<=1){alert('An animation needs at least one key.');return;}a.keys=a.keys.filter(x=>x!==k);HT.commit(a.id);refresh(true);}
function usedIn(id){const out=[];for(const sid in HT.P.scenes){const S=HT.P.scenes[sid];for(const n of S.nodes)if(n.anim===id)out.push({sid,n,S});}return out;}
const keyAtT=()=>{const a=A();return a&&a.keys.find(k=>Math.abs(k.t-T)<.011);};
/* the pose being edited: the key at the playhead, made if there isn't one */
function keyHere(force){const a=A();let k=keyAtT();if(!k){k={t:r3(T),ease:'smooth',p:poseAt(a,T)};a.keys.push(k);a.keys.sort((x,y)=>x.t-y.t);if(T>a.len)a.len=r3(T);}else if(force)k.p=poseAt(a,T);return k;}

/* ---------- the side panel ---------- */
function renderSide(){const s=el.querySelector('#gsSide'),a=A();
 if(!a){s.innerHTML='<p class="hint">No animations yet. Press “+ New”.</p>';return;}
 const p=poseAt(a,T),k=keyAtT(),j=JN[selJ]||JN.Head,e=(p.b[selJ]||[0,0,0]);
 const moved=id=>{const v=p.b[id];return v&&v.some(x=>Math.abs(x)>.5);};
 let h=`<label class="hint" for="gsName">Name</label><input id="gsName" value="${esc(a.name)}" style="width:100%;margin:3px 0 4px" placeholder="Confused, smug, betrayed…">${a.note?`<p class="hint" style="margin:2px 0 6px;color:var(--ink)">${esc(a.note)}</p>`:''}
  <p class="hint" style="margin:2px 0 0">${k?`Editing the key at ${k.t.toFixed(2)} s.`:`Between keys: changing anything adds a key at ${T.toFixed(2)} s.`}</p>
  <h3>Quick poses</h3><p class="hint" style="margin:-2px 0 6px">They add on to the pose; Neutral starts over.</p><div class="qp">${Object.keys(QP).map(n=>`<button data-qp="${esc(n)}">${esc(n)}</button>`).join('')}</div>`;
 for(const J of JOINTS){if(J.g){h+=(J.g==='Head and neck'?'':'</div>')+`<h3>${J.g}</h3><div class="jl">`;continue;}h+=`<button data-j="${J.id}" class="${J.id===selJ?'on':''}${moved(J.id)?' mv':''}">${esc(J.n)}</button>`;}
 h+='</div>';
 h+=`<h3>${esc(j.n)}</h3>`;
 if(j.jaw)h+=sl('j0','Open',0,45,1,e[0],'°','shut','wide');
 else{for(let i=0;i<3;i++)h+=sl('j'+i,AX[i][0],-90,90,1,e[i],'°',AX[i][1],AX[i][2]);}
 if(j.root){h+=sl('lift','Lift',-.4,1.2,.01,p.lift||0,'','sink','hop');h+=sl('fwd','Forward',-1,1,.01,p.fwd||0,'','back','forward');}
 h+=`<button class="b" id="gsJR" style="margin-top:4px">Reset ${esc(j.n.toLowerCase())}</button><p class="hint">Or drag the rings on the goose. Click a dot to pick a joint.</p>`;
 const w=p.w[side];
 h+=`<h3>Wings</h3><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><div class="seg" id="gsSideSeg"><button data-s="L" class="${side==='L'?'on':''}">Left</button><button data-s="R" class="${side==='R'?'on':''}">Right</button></div><label class="hint"><input type="checkbox" id="gsBoth"${both?' checked':''}> both together</label></div>`;
 for(const [k2,n,lo,hi,stp,u] of WS)h+=sl('w_'+k2,n,lo,hi,stp,u==='%'?w[k2]:w[k2]/D,u==='%'?'%':'°');
 const u=usedIn(a.id);
 h+=`<h3>Used in the story</h3>${u.length?u.map(x=>`<div class="used"><button data-open="${esc(x.sid)}|${esc(x.n.id)}">${esc(x.S.label)} › ${esc((x.n.text||'').slice(0,50)||'(empty line)')}</button></div>`).join(''):'<p class="hint">Not attached yet. In a scene, pick it in the 🪿 menu on any line.</p>'}
  <h3>How it works</h3><p class="hint">Move the playhead, pose the goose, and a key is made there. Play mixes from key to key. “Snap” jumps straight to a key (good for a startle); “Steady” moves at an even speed. Space plays, Delete removes the key at the playhead.</p>`;
 s.innerHTML=h;
 const nm=s.querySelector('#gsName');nm.onchange=()=>{a.name=nm.value.trim()||'Untitled';HT.commit(a.id);listUI();};
 s.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.j){selJ=b.dataset.j;attach();renderSide();return;}
  if(b.dataset.qp){const kk=keyHere(),n=b.dataset.qp,q=QP[n];/* quick poses stack: they only set the joints they move. Neutral resets everything */
   if(n==='Neutral')kk.p=neutral();else{Object.assign(kk.p.b,cl(q.b||{}));if(q.w)kk.p.w=cl(q.w);if('lift' in q)kk.p.lift=q.lift;if('fwd' in q)kk.p.fwd=q.fwd;}HT.commit(a.id);refresh(true);return;}
  if(b.dataset.s){side=b.dataset.s;renderSide();return;}
  if(b.dataset.open){const [sid,nid]=b.dataset.open.split('|');close();HT.openNode(sid,nid);return;}
  if(b.id==='gsJR'){const kk=keyHere();delete kk.p.b[selJ];if(JN[selJ].root){kk.p.lift=0;kk.p.fwd=0;}HT.commit(a.id);refresh(true);}};
 s.querySelector('#gsBoth').onchange=ev=>{both=ev.target.checked;};
 for(const r of s.querySelectorAll('input[type=range]')){r.oninput=()=>{const kk=keyHere(),v=+r.value,id=r.dataset.k;
   if(id[0]==='j'){const i=+id[1];const e2=kk.p.b[selJ]||(kk.p.b[selJ]=[0,0,0]);e2[i]=r1(v);}
   else if(id==='lift'||id==='fwd')kk.p[id]=r3(v);
   else{const f=id.slice(2),spec=WS.find(x=>x[0]===f),val=spec[5]==='%'?v:v*D;for(const sd of both?['L','R']:[side])kk.p.w[sd][f]=r3(val);}
   r.nextElementSibling.textContent=fmt(v,r.dataset.u);apply(full(a,T));drawRuler();};
  r.onchange=()=>{HT.commit(a.id);renderSide();drawRuler();};}}
const fmt=(v,u)=>u==='%'?Math.round(v*100)+'%':u==='°'?Math.round(v)+'°':(+v).toFixed(2);
function sl(k,n,lo,hi,st,v,u,a,b){return `<div class="sl"><span>${esc(n)}</span><input type="range" data-k="${k}" data-u="${u}" min="${lo}" max="${hi}" step="${st}" value="${v}" aria-label="${esc(n)}"><output>${fmt(v,u)}</output>${a?`<small><span>${esc(a)}</span><span>${esc(b)}</span></small>`:''}</div>`;}

/* ---------- the timeline ---------- */
function ruler(){const r=el.querySelector('#gsRuler');let drag=null;
 r.onpointerdown=e=>{const a=A();if(!a)return;r.setPointerCapture(e.pointerId);stop();const kd=e.target.closest('.key');
  if(kd){const k=a.keys[+kd.dataset.i];drag={k,moved:false};T=k.t;}else{drag={scrub:true};T=tOf(e);}refresh(true);};
 r.onpointermove=e=>{if(!drag)return;const a=A();const t=Math.round(tOf(e)*20)/20;
  if(drag.scrub){T=tOf(e);refresh(true,true);return;}
  if(drag.k&&Math.abs(t-drag.k.t)>.001&&!a.keys.some(k=>k!==drag.k&&Math.abs(k.t-t)<.011)){drag.k.t=t;drag.moved=true;a.keys.sort((x,y)=>x.t-y.t);T=t;refresh(true,true);}};
 r.onpointerup=()=>{if(drag&&drag.moved)HT.commit(cur);drag=null;refresh(true);};
 const tOf=e=>{const b=r.getBoundingClientRect(),a=A();return Math.max(0,Math.min(a.len,(e.clientX-b.left)/b.width*a.len));};}
function drawRuler(){const r=el.querySelector('#gsRuler'),a=A();if(!a){r.innerHTML='';return;}
 const step=a.len>8?2:a.len>4?1:a.len>1.6?.5:.25;let h='';for(let t=0;t<=a.len+1e-6;t+=step)h+=`<i class="tick" style="left:${t/a.len*100}%"><span>${+t.toFixed(2)}s</span></i>`;
 a.keys.forEach((k,i)=>{h+=`<i class="key ${k.ease}${Math.abs(k.t-T)<.011?' on':''}" data-i="${i}" title="${k.t.toFixed(2)} s · ${k.ease==='linear'?'steady':k.ease}" style="left:${k.t/a.len*100}%"></i>`;});
 h+=`<i class="ph" style="left:${T/a.len*100}%"></i>`;r.innerHTML=h;
 const k=keyAtT();el.querySelector('#gsT').textContent=`${T.toFixed(2)} / ${(+a.len).toFixed(2)} s`;el.querySelector('#gsEase').value=k?k.ease:'smooth';el.querySelector('#gsEase').disabled=!k;el.querySelector('#gsKDel').disabled=!k;}
function listUI(){const s=el.querySelector('#gsList'),L=Object.values(anims()).sort((x,y)=>String(x.name).localeCompare(y.name));
 s.innerHTML=L.map(a=>`<option value="${esc(a.id)}"${a.id===cur?' selected':''}>${esc(a.name)}</option>`).join('')||'<option>No animations</option>';s.disabled=!L.length;
 const a=A();el.querySelector('#gsLen').value=a?a.len:'';el.querySelector('#gsLoop').checked=!!(a&&a.loop);const fv=a?(a.follow==null?1:+a.follow):1;el.querySelector('#gsFol').value=fv;el.querySelector('#gsFolV').textContent=Math.round(fv*100)+'%';
 el.querySelector('#gsRO').innerHTML=HT.canWrite()?'':'<span class="ro">View only: changes aren’t saved</span>';
 el.querySelector('#gsUndo').disabled=!HT.undoState().u;el.querySelector('#gsRedo').disabled=!HT.undoState().r;}
function refresh(light,noSide){if(cur&&!anims()[cur])cur=null;if(!cur)cur=Object.keys(anims())[0]||null;const a=A();
 if(a)T=Math.min(T,a.len);listUI();drawRuler();if(!noSide)renderSide();if(a&&R)apply(full(a,T));}
function play(){const a=A();if(!a)return;if(T>=a.len-1e-3)T=0;playing=true;lastFrame=performance.now();el.querySelector('#gsPlay').textContent='❚❚ Pause';}
function stop(){if(!playing)return;playing=false;el.querySelector('#gsPlay').textContent='▶ Play';refresh(true);}

/* ---------- the 3D view ---------- */
async function initView(){const msg=el.querySelector('#gsMsg');
 try{await libs();}catch(e){msg.textContent='Couldn’t load the 3D library. Check your connection and reopen the studio.';throw e;}
 const THREE=window.THREE,cv=el.querySelector('#gsCv'),view=el.querySelector('#gsView');
 const rd=new THREE.WebGLRenderer({canvas:cv,antialias:true});rd.setPixelRatio(Math.min(2,devicePixelRatio));rd.outputEncoding=THREE.sRGBEncoding;rd.shadowMap.enabled=true;rd.shadowMap.type=THREE.PCFSoftShadowMap;rd.setClearColor(0x2a2f35);
 const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.01,100);
 sc.add(new THREE.HemisphereLight(0xdfe9ff,0x5a5040,.75));const sun=new THREE.DirectionalLight(0xfff3e0,1.1);sun.position.set(2.5,5,3.5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sh=sun.shadow.camera;sh.left=sh.bottom=-2;sh.right=sh.top=2;sh.near=.5;sh.far=15;sun.shadow.bias=-.0005;sc.add(sun);
 const fill=new THREE.DirectionalLight(0xbfd4ff,.35);fill.position.set(-3,2,-2);sc.add(fill);
 const fl=new THREE.Mesh(new THREE.CircleGeometry(3,48),new THREE.MeshStandardMaterial({color:0x5d7a4c,roughness:1}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);
 const grid=new THREE.PolarGridHelper(2.6,8,6,48,0x86a072,0x6f8a5e);grid.position.y=.002;sc.add(grid);
 const gltf=await (async()=>{if(!window.GOOSE_STUDIO_GLB)await ld('goose-model.js');const bin=atob(window.GOOSE_STUDIO_GLB),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  return new Promise((res,rej)=>new THREE.GLTFLoader().parse(u8.buffer,'',res,rej));})().catch(e=>{msg.textContent='Couldn’t load the goose model.';throw e;});
 const g=gltf.scene;sc.add(g);g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}});
 const bones={};g.traverse(o=>{if(o.isBone)bones[o.name]=o;});
 // wings: the game's rig, rebuilt from the node names and the extras the export left on them
 const W=[];for(const sd of ['L','R']){const s={sd,sh:g.getObjectByName('WingSh_'+sd),hand:g.getObjectByName('WingHand_'+sd),feathers:[]};if(!s.sh)continue;s.sh0=new THREE.Vector3().fromArray(s.sh.userData.sh0||[s.sh.position.x,s.sh.position.y,s.sh.position.z]);
  s.sh.traverse(o=>{if(/^Feather_/.test(o.name))s.feathers.push({piv:o,...o.userData});});W.push(s);}
 const qF=(()=>{const X=new THREE.Vector3(0,-.18,-1).normalize(),Y=new THREE.Vector3(1,.55,0).normalize(),Z=new THREE.Vector3().crossVectors(X,Y).normalize();Y.crossVectors(Z,X).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));})();
 function wing(s,w){const k=w.k,qO=new THREE.Quaternion().setFromEuler(new THREE.Euler(w.twist||0,w.sweep||0,w.raise||0,'YZX'));s.sh.quaternion.copy(qF).slerp(qO,k);s.sh.position.copy(s.sh0);s.sh.position.x+=.012*(1-k);s.sh.position.y+=.012*(1-k);
  s.hand.rotation.set(0,(1-k)*.15,(w.bend||0)*k);for(const f of s.feathers){const a=f.fold+(f.open-f.fold)*Math.min(1,k*w.fan);f.piv.rotation.y=-a;f.piv.position.y=f.y*(1-k*.6)+(1-k)*.006*(f.group==='p'?2:1);}}
 // rest pose and each joint's rest frame in goose space
 g.updateMatrixWorld(true);const rest={};for(const id in JN){const b=bones[id];if(!b)continue;rest[id]={q:b.quaternion.clone(),p:b.position.clone(),pw:b.parent.getWorldQuaternion(new THREE.Quaternion())};}
 const rootB=bones.Root,pInv=new THREE.Matrix3().setFromMatrix4(rootB.parent.matrixWorld).invert();
 const box=new THREE.Box3().setFromObject(g),ctr=box.getCenter(new THREE.Vector3()),size=box.getSize(new THREE.Vector3());
 const ctl=new THREE.OrbitControls(cam,cv);ctl.target.copy(ctr);ctl.enableDamping=true;ctl.minDistance=size.y*.6;ctl.maxDistance=size.y*8;
 const VIEWS={q:[1.1,.45,1.5],f:[0,.15,1.9],s:[1.9,.15,0],d:[.75,.25,1.6]};
 const setView=v=>{const d=VIEWS[v]||VIEWS.q,len=size.y*2.1;cam.position.set(ctr.x+d[0]*len,ctr.y+d[1]*len,ctr.z+d[2]*len);ctl.target.copy(ctr);if(v==='d')ctl.target.y+=size.y*.15;ctl.update();
  for(const b of el.querySelectorAll('#gsViews button'))b.classList.toggle('on',b.dataset.v===v);};
 // joint dots
 const dots={},dm=new THREE.SphereGeometry(size.y*.022,12,8);for(const id in rest){const m=new THREE.Mesh(dm,new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false,transparent:true,opacity:.9}));m.renderOrder=10;m.userData.j=id;sc.add(m);dots[id]=m;}
 const tc=new THREE.TransformControls(cam,cv);tc.setMode('rotate');tc.setSpace('local');tc.setSize(.7);sc.add(tc);
 tc.addEventListener('dragging-changed',e=>{ctl.enabled=!e.value;if(!e.value&&A()){HT.commit(cur);renderSide();drawRuler();}else if(e.value){stop();keyHere();}});
 tc.addEventListener('objectChange',()=>{const a=A(),b=bones[selJ],r=rest[selJ];if(!a||!b||!r)return;const k=keyHere();
  // offset in goose axes: qOff = Pr · L · restLocal⁻¹ · Pr⁻¹
  const q=r.pw.clone().multiply(b.quaternion).multiply(r.q.clone().invert()).multiply(r.pw.clone().invert());const e=new THREE.Euler().setFromQuaternion(q,'YXZ');
  let v=[r1(e.x/D),r1(e.y/D),r1(e.z/D)];if(JN[selJ].jaw)v=[Math.max(0,Math.min(45,v[0])),0,0];k.p.b[selJ]=v;
  const ins=el.querySelectorAll('#gsSide input[type=range][data-k^="j"]');ins.forEach(inp=>{const i=+inp.dataset.k[1];inp.value=v[i];inp.nextElementSibling.textContent=fmt(v[i],'°');});});
 function apply(p){for(const id in rest){const b=bones[id],r=rest[id],e=p.b[id];
   if(e&&(e[0]||e[1]||e[2])){const qo=new THREE.Quaternion().setFromEuler(new THREE.Euler(e[0]*D,e[1]*D,e[2]*D,'YXZ'));b.quaternion.copy(r.pw.clone().invert().multiply(qo).multiply(r.pw).multiply(r.q));}else b.quaternion.copy(r.q);
   b.position.copy(r.p);}
  if(p.lift||p.fwd)rootB.position.add(new THREE.Vector3(0,p.lift||0,p.fwd||0).applyMatrix3(pInv));
  for(const s of W)wing(s,{...W0,...(p.w&&p.w[s.sd]||{})});}
 function attach(){const b=bones[selJ];if(b)tc.attach(b);else tc.detach();tc.showX=tc.showY=tc.showZ=true;if(JN[selJ]&&JN[selJ].jaw){tc.showY=tc.showZ=false;}}
 const ray=new THREE.Raycaster(),mv=new THREE.Vector2();let down=null;
 cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};});
 cv.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>4||tc.dragging){down=null;return;}down=null;const b=cv.getBoundingClientRect();mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(mv,cam);
  const hit=ray.intersectObjects(Object.values(dots))[0];if(hit){selJ=hit.object.userData.j;attach();renderSide();}});
 function resize(){const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;rd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
 new ResizeObserver(resize).observe(view);resize();
 const wp=new THREE.Vector3();
 function frame(now){requestAnimationFrame(frame);if(el.hidden)return;const a=A();
  if(playing&&a){T+=(now-lastFrame)/1000;lastFrame=now;if(T>=a.len){if(a.loop)T%=a.len;else{T=a.len;playing=false;el.querySelector('#gsPlay').textContent='▶ Play';refresh(true);}}apply(full(a,T));drawRuler();}
  ctl.update();for(const id in dots){bones[id].getWorldPosition(wp);dots[id].position.copy(wp);dots[id].material.color.set(id===selJ?0xffd84d:0xffffff);dots[id].scale.setScalar(id===selJ?1.35:1);}
  rd.render(sc,cam);}
 requestAnimationFrame(frame);
 R={apply,attach,setView};msg.remove();setView('d');attach();window.__gs={full,T:()=>T,set:t=>{T=t;refresh(true);},bones,rest,cam,ctl,apply,poseAt,A,dots,tc};}
const apply=p=>R&&R.apply(p),attach=()=>R&&R.attach(),view=v=>R&&R.setView(v);

/* ---------- open / close ---------- */
let initP=null;
function open(id){if(!el)build();el.hidden=false;document.body.classList.add('gs-on');
 if(!Object.keys(anims()).length&&HT.canWrite()){const ds=[];for(const s of STARTERS){const a=starter(s);anims()[a.id]=a;ds.push(a.id);}HT.commit(ds);}
 if(id&&anims()[id])cur=id;T=0;refresh();
 if(!initP)initP=initView().then(()=>refresh()).catch(e=>{console.error(e);initP=null;});}
function close(){stop();el.hidden=true;document.body.classList.remove('gs-on');HT.onClose();}
window.GooseStudio={open,close,refresh:()=>{if(el&&!el.hidden)refresh();}};
})();

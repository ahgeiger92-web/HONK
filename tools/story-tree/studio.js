/* Studio: pose the game's goose (and its people, see PJOINTS) and make short animations.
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
const GJOINTS=[
 {g:'Head and neck'},
 {id:'Head',n:'Head'},{id:'Jaw',n:'Beak',jaw:true},{id:'NeckUpper',n:'Upper neck'},{id:'Neck',n:'Lower neck'},
 {g:'Body'},
 {id:'Root',n:'Whole goose',root:true},{id:'Body',n:'Body'},{id:'Tail',n:'Tail'},
 {g:'Legs'},
 {id:'LegR',n:'Left thigh'},{id:'ShinR',n:'Left knee'},{id:'FootR',n:'Left foot'},
 {id:'LegL',n:'Right thigh'},{id:'ShinL',n:'Right knee'},{id:'FootL',n:'Right foot'}];/* the rig's L legs sit on the goose's right (-x; it faces +z) */
let JOINTS=GJOINTS,JN=Object.fromEntries(JOINTS.filter(j=>j.id).map(j=>[j.id,j]));
const GAX=[['Nod','up','down'],['Turn','its right','its left'],['Tilt','its left','its right']];let AX=GAX;
const W0={k:0,raise:0,fan:1,bend:0,sweep:0,twist:0};
const WS=[['k','Open',0,1,.01,'%'],['raise','Raise',-40,80,1,'°'],['sweep','Swing forward/back',-60,40,1,'°'],['twist','Twist',-30,70,1,'°'],['bend','Bend at the wrist',-40,40,1,'°'],['fan','Spread feathers',0,1,.01,'%']];
const D=Math.PI/180;
const GWKS=[['cycle','Step-pair time',.3,2,.01,'s','quick','slow'],['speed','Speed',0,3,.01,'','',''],['duty','Foot down',.3,.85,.01,'%','scurry','plod'],['lift','Foot lift',0,.3,.005,'','shuffle','high step'],
 ['width','Stance width',.5,1.8,.01,'','narrow','wide'],['toeOut','Toes out',-15,40,1,'°','in','out'],['sway','Waddle',0,.1,.002,'','',''],['bob','Bounce',0,.06,.001,'','',''],
 ['roll','Body roll',0,15,.5,'°','',''],['twist','Body twist',0,15,.5,'°','',''],['tail','Tail wag',0,30,.5,'°','',''],['head','Head bob',0,15,.5,'°','',''],
 ['crouch','Crouch',0,.18,.005,'','tall','low'],['stomp','Stomp',0,1,.01,'%','soft','heavy'],['jitter','Uneven steps',0,1,.01,'%','regular','erratic']];
let WKS=GWKS;
const GWKD={cycle:.9,speed:.9,duty:.62,lift:.07,width:1,toeOut:8,sway:.03,bob:.012,roll:4,twist:3,tail:6,head:3,crouch:0,stomp:0,jitter:0};
const neutral=()=>({b:{},w:{L:{...W0},R:{...W0}},lift:0,fwd:0});
const cl=o=>JSON.parse(JSON.stringify(o));
const r1=v=>Math.round(v*10)/10,r3=v=>Math.round(v*1000)/1000;

/* ---------- people ----------
   A person animation is proj/<id> with rig:'person'. Same keys, but POSE.b holds the person's joints, in degrees, the way the
   game's people clips (game/src/05c-people-motion.js) hold them: L and R are the person's own sides; x + bends forward (chest,
   neck, head nods down), arms and thighs + swing back, elbows bend with −, knees with +, feet + point the toe down; y + turns
   to their left; z: arms and legs + go out to their side, the spine + tips the top to their right. lift moves the body up.
   A person walk (walk:{…}) has the game's walk-style numbers (HWALKS): the game plays them the same way. */
const PJOINTS=[
 {g:'Head and spine'},
 {id:'Head',n:'Head'},{id:'Neck',n:'Neck'},{id:'Chest',n:'Chest'},{id:'Root',n:'Whole body',root:true},
 {g:'Arms'},
 {id:'ArmL',n:'Left arm',lim:1},{id:'ElbowL',n:'Left elbow',lim:1,el:1},{id:'HandL',n:'Left hand',lim:1},
 {id:'ArmR',n:'Right arm',lim:1,m:1},{id:'ElbowR',n:'Right elbow',lim:1,el:1,m:1},{id:'HandR',n:'Right hand',lim:1,m:1},
 {g:'Legs'},
 {id:'ThighL',n:'Left thigh',lim:1},{id:'KneeL',n:'Left knee',lim:1,kn:1},{id:'FootL',n:'Left foot',lim:1},
 {id:'ThighR',n:'Right thigh',lim:1,m:1},{id:'KneeR',n:'Right knee',lim:1,kn:1,m:1},{id:'FootR',n:'Right foot',lim:1,m:1}];
const PAX=[['Bend','back','forward'],['Turn','their right','their left'],['Tip','their left','their right']];
const PAXL=[['Swing','forward','back'],['Twist','in','out'],['Out','in','out']];
const PWKD={cad:1,stride:1,arm:1,bounce:1,lean:3,sway:3,twist:5,head:0,elbow:0,armOut:0,crouch:0,stamp:0,shake:0};
const PWKS=[['cad','Step rate',.6,1.4,.01,'','slow','quick'],['stride','Stride',.5,1.3,.01,'','short','long'],['arm','Arm swing',0,2.2,.01,'','still','big'],['bounce','Bounce',0,2.6,.01,'','flat','springy'],
 ['lean','Lean',-10,25,.5,'°','back','forward'],['head','Head',-15,25,.5,'°','chin up','hung'],['sway','Hip sway',0,8,.1,'°','',''],['twist','Shoulder twist',0,12,.1,'°','',''],
 ['elbow','Elbow bend',0,70,1,'°','straight','tucked'],['armOut','Arms out',0,30,.5,'°','',''],['crouch','Crouch',0,25,.5,'°','tall','low'],['stamp','Stamp',0,1,.01,'%','soft','heavy'],['shake','Tremble',0,.6,.01,'%','steady','shaky']];
const PQP={
 'Neutral':{},
 'Look down':{b:{Head:[25,0,0],Neck:[10,0,0]}},
 'Look up':{b:{Head:[-25,0,0],Neck:[-10,0,0]}},
 'Head tilt':{b:{Head:[0,6,-14]}},
 'Lean in':{b:{Chest:[14,0,0],Neck:[-6,0,0]}},
 'Recoil':{b:{Chest:[-12,0,0],Head:[-8,0,0],ArmL:[-55,0,10],ArmR:[-55,0,10],ElbowL:[-90,0,0],ElbowR:[-90,0,0]}},
 'Hands up':{b:{ArmL:[-165,0,25],ArmR:[-165,0,25],ElbowL:[-15,0,0],ElbowR:[-15,0,0]}},
 'Hands on hips':{b:{ArmL:[15,0,35],ArmR:[15,0,35],ElbowL:[-95,0,0],ElbowR:[-95,0,0]}},
 'Point':{b:{ArmL:[-88,0,5],Chest:[4,12,0]}},
 'Shrug':{b:{ArmL:[-12,0,26],ArmR:[-12,0,26],ElbowL:[-85,0,0],ElbowR:[-85,0,0],Head:[0,0,12]}},
 'Slump':{b:{Chest:[16,0,0],Head:[22,0,0]},lift:-.02},
 'Crouch':{b:{ThighL:[-40,0,0],ThighR:[-40,0,0],KneeL:[80,0,0],KneeR:[80,0,0],Chest:[25,0,0]}}};
/* ---------- animals ----------
   rig:'animal' animations pose one of the game's critters. Underneath, the game's own animal motion (animal-motion.js, made
   from game/src/15b-animal-motion.js) runs: breathing, the gait at walk.speed, and walk.mood (calm, happy, scared, angry,
   curious, sad). Keys add to that, in degrees: x + tips forward/down (legs + swing back, knees + fold), y + turns to its left,
   z: legs and ears + go out to that side, body/neck/head + tip the top to its right. a.species is the animal it's shown on. */
const AJOINTS=[
 {g:'Head and body'},
 {id:'Head',n:'Head'},{id:'Neck',n:'Neck'},{id:'Body',n:'Body'},{id:'Animal',n:'Whole animal',root:true},{id:'Tail',n:'Tail'},{id:'TailTip',n:'Tail tip'},
 {g:'Ears and wings'},
 {id:'EarL',n:'Left ear'},{id:'EarR',n:'Right ear',m:1},{id:'WingL',n:'Left wing'},{id:'WingR',n:'Right wing',m:1},
 {g:'Legs'},
 {id:'LegFL',n:'Front left leg',lim:1},{id:'KneeFL',n:'Front left knee',lim:1,kn:1},{id:'LegFR',n:'Front right leg',lim:1,m:1},{id:'KneeFR',n:'Front right knee',lim:1,kn:1,m:1},
 {id:'LegHL',n:'Back left leg',lim:1},{id:'KneeHL',n:'Back left knee',lim:1,kn:1},{id:'LegHR',n:'Back right leg',lim:1,m:1},{id:'KneeHR',n:'Back right knee',lim:1,kn:1,m:1},
 {id:'LegL',n:'Left leg',lim:1},{id:'KneeL',n:'Left knee',lim:1,kn:1},{id:'LegR',n:'Right leg',lim:1,m:1},{id:'KneeR',n:'Right knee',lim:1,kn:1,m:1}];
const AAX=[['Nod','up','down'],['Turn','its right','its left'],['Tip','its left','its right']];
const AWKD={speed:1,mood:'calm'};
const AWKS=[['speed','Speed',0,6,.05,'','still','flat out']];
const AMOODS=['calm','happy','curious','scared','angry','sad'];
const AQP={
 'Neutral':{},
 'Head down':{b:{Neck:[35,0,0],Head:[15,0,0]}},
 'Head up':{b:{Neck:[-30,0,0],Head:[-15,0,0]}},
 'Head tilt':{b:{Head:[0,0,25]}},
 'Look back':{b:{Neck:[0,70,0],Body:[0,12,0]}},
 'Sit':{b:{Body:[-35,0,0],LegHL:[-60,0,0],LegHR:[-60,0,0],KneeHL:[-70,0,0],KneeHR:[-70,0,0],LegFL:[30,0,0],LegFR:[30,0,0],Neck:[-20,0,0]},lift:-.1},
 'Play bow':{b:{Body:[22,0,0],LegFL:[-55,0,0],LegFR:[-55,0,0],KneeFL:[40,0,0],KneeFR:[40,0,0],Neck:[-25,0,0],Tail:[-30,0,0]},lift:-.04},
 'Tail up':{b:{Tail:[-45,0,0],TailTip:[-20,0,0]}},
 'Ears back':{b:{EarL:[-60,0,0],EarR:[-60,0,0]}},
 'Wings out':{b:{WingL:[0,0,70],WingR:[0,0,70]}}};
let rig='goose';
const rigOf=a=>a&&(a.rig==='person'||a.rig==='animal')?a.rig:'goose';
function setRig(r){rig=r;const P=r==='person',N=r==='animal';JOINTS=P?PJOINTS:N?AJOINTS:GJOINTS;JN=Object.fromEntries(JOINTS.filter(j=>j.id).map(j=>[j.id,j]));AX=P?PAX:N?AAX:GAX;WKS=P?PWKS:N?AWKS:GWKS;WKD=P?PWKD:N?AWKD:GWKD;QP=P?PQP:N?AQP:GQP;if(!JN[selJ])selJ='Head';}
// a person's whole body: breathing, the chest follows a nod a little, and standing still the weight drifts from foot to foot
function pfollow(A,p,t,s){const g=(j,i)=>((p.b[j]||[0,0,0])[i]||0),add=(j,i,v)=>{(p.b[j]||(p.b[j]=[0,0,0]))[i]+=v*s;};
 const nod=g('Head',0)+g('Neck',0);add('Chest',0,Math.max(-8,Math.min(8,nod*.18)));add('Chest',1,(g('Head',1)+g('Neck',1))*.15);
 add('Chest',0,Math.sin(t*1.7)*.9);add('ArmL',2,Math.sin(t*1.7)*.7);add('ArmR',2,Math.sin(t*1.7)*.7);
 if(!A.walk){const w=Math.max(-1,Math.min(1,Math.sin(t*.9)*.8+Math.sin(t*.37)*.4));p.side=(p.side||0)+.022*w*s;add('Root',2,-1.7*w);add('Chest',2,2.6*w);add('Neck',2,-1.1*w);
  add('ThighL',2,-(1.7+1.4)*w);add('ThighR',2,(1.7+1.4)*w);const fr=w>0?'R':'L',fw=Math.abs(w);add('Knee'+fr,0,11*fw);add('Thigh'+fr,0,-5*fw);}}
// walks (the game's walk, on the spot), then the ground: the lowest foot stands on it, flat
function pbal(A,t,p,s){const W={...PWKD,...(A.walk||{})},b=p.b,add=(j,i,v)=>{(b[j]||(b[j]=[0,0,0]))[i]+=v;},RD=180/Math.PI;
 if(A.walk){const spd=1.3,a=Math.min(1.7,spd/1.5),n=Math.max(1,Math.round(A.len*spd*4.4*W.cad/(2*Math.PI))),ph=2*Math.PI*n*t/A.len+1,sn=Math.sin(ph),c=Math.cos(ph);
  add('ThighR',0,sn*.55*a*W.stride*RD);add('ThighL',0,-sn*.55*a*W.stride*RD);add('KneeR',0,(Math.max(0,-sn)*.9*a*W.stride+.04)*RD);add('KneeL',0,(Math.max(0,sn)*.9*a*W.stride+.04)*RD);
  add('ArmR',0,-sn*.5*a*W.arm*RD);add('ArmL',0,sn*.5*a*W.arm*RD);add('ArmR',2,-3.4+W.armOut);add('ArmL',2,-3.4+W.armOut);add('ElbowR',0,-(.25+.35*a)*RD-W.elbow);add('ElbowL',0,-(.25+.35*a)*RD-W.elbow);
  p.lift=(p.lift||0)+Math.abs(c)*.035*a*W.bounce-W.stamp*.025*Math.pow(Math.abs(sn),10);
  add('Root',1,sn*W.twist*.5);add('Chest',1,-sn*W.twist);add('Neck',1,sn*W.twist*.45);add('Root',2,c*W.sway*.5);add('Chest',2,-c*W.sway*.7);
  add('Chest',0,W.lean+W.crouch*.4);add('Neck',0,-W.lean*.5);add('Head',0,W.head-W.lean*.15);if(W.shake)add('Chest',2,W.shake*1.1*Math.sin(t*31));
  if(W.crouch){for(const sd of ['L','R']){add('Thigh'+sd,0,-W.crouch*.5);add('Knee'+sd,0,W.crouch);}p.lift-=.9*(1-Math.cos(W.crouch/RD/2));}}
 // each leg's reach below the hip (thigh .46, shin .37, the ankle to the sole .09); the longer one is standing
 const rx=g0(b.Root,0),ext=sd=>{const h=(g0(b['Thigh'+sd],0)+rx)/RD,k=g0(b['Knee'+sd],0)/RD,z=g0(b['Thigh'+sd],2)/RD;return (.46*Math.cos(h)+.37*Math.cos(h+k))*Math.cos(z);};
 const eL=ext('L'),eR=ext('R'),top=Math.max(eL,eR);if(!A.walk&&!(p.lift>.01))p.lift=(p.lift||0)-(.83-top)*s;
 for(const sd of ['L','R']){const e=sd==='L'?eL:eR;if(top-e>.04&&!A.walk)continue;const f=b['Foot'+sd]||[0,0,0];if(Math.abs(f[0])>.5)continue;/* a posed foot keeps its pose */
  const hx=g0(b['Thigh'+sd],0)+rx,kx=g0(b['Knee'+sd],0);let v=-(hx+kx);if(A.walk)v+=(-.35*Math.max(0,-hx/RD)+.7*Math.max(0,hx/RD-.12))*RD;add('Foot'+sd,0,v*s);}}
const g0=(v,i)=>v?v[i]||0:0;

/* ---------- starter poses and animations ---------- */
let WKD=GWKD;
const GQP={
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
let QP=GQP;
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
function follow(A,t){const p=poseAt(A,t),s=A.follow==null?1:+A.follow;if(rigOf(A)==='animal')return p;if(!s)return p;if(rigOf(A)==='person'){pfollow(A,p,t,s);return p;}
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
 return p;}
/* full(): the authored keys, the whole-body follow above, then balance (built with the model, in initView): the feet plant on the
   ground and the legs are solved to reach them; the hips shift against wherever the weight has gone, and when it gets too far from
   the feet he shifts onto one foot and steps with the other. Anything that plays these animations must use full(). */
function full(A,t){const p=follow(A,t),s=A.follow==null?1:+A.follow,Q=RS[rigOf(A)];if(rigOf(A)==='person')pbal(A,t,p,s);else if(rigOf(A)==='animal'){p.t=t;p.A=A;}else if(s&&Q&&Q.bal)Q.bal(A,t,p,s);return p;}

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
let el=null,R=null,RS={},cur=null,T=0,selJ='Head',playing=false,lastFrame=0,selKey=-1,both=true,side='L';
const anims=()=>HT.P.anims||(HT.P.anims={});
const A=()=>anims()[cur];
function build(){const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
 el=document.createElement('div');el.className='gs';el.hidden=true;
 el.innerHTML=`<div class="top"><h1>Studio</h1><select id="gsCast" aria-label="Who"><option value="goose">The goose</option><option value="person">People</option><option value="animal">Animals</option></select><select id="gsWho" aria-label="Which one" hidden></select><select id="gsList" aria-label="Animation"></select><button class="b" id="gsNew">+ New</button><button class="b" id="gsDup" title="Make a copy">Copy</button><button class="b" id="gsDel" title="Delete this animation">Delete</button>
  <span class="sp"></span><span id="gsRO"></span><button class="b" id="gsUndo">Undo</button><button class="b" id="gsRedo">Redo</button><button class="b y" id="gsBack">Back to the story</button></div>
 <div class="gmain"><aside class="gside" id="gsSide"></aside><div class="gview" id="gsView"><canvas id="gsCv" tabindex="0"></canvas><div class="msg" id="gsMsg">Loading…</div>
  <div class="views"><div class="seg" id="gsViews"><button data-v="q">¾</button><button data-v="f">Front</button><button data-v="s">Side</button><button data-v="d">Dialogue</button></div></div></div></div>
 <div class="tl"><div class="tlr"><button class="b" id="gsPrev" title="Previous key">⏮</button><button class="b y" id="gsPlay" title="Play (Space)">▶ Play</button><button class="b" id="gsNext" title="Next key">⏭</button>
  <span class="t" id="gsT"></span><button class="b" id="gsKey" title="Add a key here with the pose you see">+ Key</button><button class="b" id="gsKDel" title="Delete the key at the playhead (Delete)">Delete key</button>
  <label>Ease into this key <select id="gsEase"><option value="smooth">Smooth</option><option value="linear">Steady</option><option value="snap">Snap</option></select></label>
  <span class="sp"></span><label>Length <input type="number" id="gsLen" min="0.2" max="20" step="0.1"> s</label><label><input type="checkbox" id="gsLoop"> Loop</label><label title="How much the rest of the body follows what you posed: chest, hips, tail, weight, breathing. 0 is only what you posed.">Whole body <input type="range" id="gsFol" min="0" max="2" step="0.05" style="width:90px;vertical-align:middle"> <output id="gsFolV"></output></label></div>
  <div class="ruler" id="gsRuler"></div></div>`;
 document.body.appendChild(el);const $=id=>el.querySelector('#'+id);
 $('gsBack').onclick=close;
 $('gsList').onchange=e=>{cur=e.target.value;T=0;stop();refresh();};
 $('gsCast').onchange=e=>{stop();setRig(e.target.value);cur=null;T=0;showRig();refresh();};
 $('gsWho').onchange=e=>{if(R&&R.who)R.who(e.target.value);const a=A();if(a&&rig==='animal'){a.species=e.target.value;HT.commit(a.id);}};
 $('gsNew').onclick=()=>{const n=prompt(rig!=='goose'?'Name the animation (what they’re feeling or doing):':'Name the animation (what the goose is feeling or doing):','');if(n===null)return;const a={id:HT.uid('ga'),anim:true,name:n.trim()||'Untitled',len:1.5,loop:false,keys:[{t:0,ease:'smooth',p:neutral()}]};if(rig!=='goose')a.rig=rig;if(rig==='animal'&&R&&R.cur)a.species=R.cur();anims()[a.id]=a;cur=a.id;T=0;HT.commit(a.id);refresh();};
 $('gsDup').onclick=()=>{const a=A();if(!a)return;const b=cl(a);/* keeps rig */b.id=HT.uid('ga');b.name=a.name+' copy';anims()[b.id]=b;cur=b.id;HT.commit(b.id);refresh();};
 $('gsDel').onclick=()=>{const a=A();if(!a)return;const u=usedIn(a.id);if(!confirm(`Delete “${a.name}”?`+(u.length?` It’s attached to ${u.length} line${u.length>1?'s':''}; they’ll go back to no reaction.`:'')))return;
  const ds=[a.id];for(const x of u){if(x.n.anim===a.id)delete x.n.anim;if(x.n.sanim===a.id)delete x.n.sanim;ds.push(x.sid);}HT.del(a.id);cur=Object.keys(anims())[0]||null;HT.commit(ds);refresh();};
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
function usedIn(id){const out=[];for(const sid in HT.P.scenes){const S=HT.P.scenes[sid];for(const n of S.nodes)if(n.anim===id||n.sanim===id)out.push({sid,n,S});}return out;}
const keyAtT=()=>{const a=A();return a&&a.keys.find(k=>Math.abs(k.t-T)<.011);};
/* the pose being edited: the key at the playhead, made if there isn't one */
function keyHere(force){const a=A();let k=keyAtT();if(!k){k={t:r3(T),ease:'smooth',p:poseAt(a,T)};a.keys.push(k);a.keys.sort((x,y)=>x.t-y.t);if(T>a.len)a.len=r3(T);}else if(force)k.p=poseAt(a,T);return k;}

/* ---------- the side panel ---------- */
function renderSide(){const s=el.querySelector('#gsSide'),a=A();
 if(!a){s.innerHTML='<p class="hint">No animations yet. Press “+ New”.</p>';return;}
 const p=poseAt(a,T),k=keyAtT(),j=JN[selJ]||JN.Head,e=(p.b[selJ]||[0,0,0]),P=rig!=='goose',AN=rig==='animal';
 const moved=id=>{const v=p.b[id];return v&&v.some(x=>Math.abs(x)>.5);};
 let h=`<label class="hint" for="gsName">Name</label><input id="gsName" value="${esc(a.name)}" style="width:100%;margin:3px 0 4px" placeholder="Confused, smug, betrayed…">${a.note?`<p class="hint" style="margin:2px 0 6px;color:var(--ink)">${esc(a.note)}</p>`:''}
  ${a.walk?`<h3>Walk</h3><p class="hint" style="margin:-2px 0 6px">${AN?'The game’s own animal walk runs underneath: its gait changes with speed (walk, trot, then a bound or gallop), and the mood changes how it carries its head, ears and tail. Keys add to it.':P?'The legs, arms, hips and lean come from these; keys add to the pose on top. They walk on the spot here. These are the numbers the game’s walk styles use.':'The legs, hips and sway come from these; keys still pose the neck, head, wings and tail. It walks on the spot here.'}</p>
   <label class="hint" for="gsMood">${AN?'Mood: '+AMOODS.join(', '):'Mood (the game picks a walk by this)'}</label><input id="gsMood" value="${esc(a.walk.mood||'')}" style="width:100%;margin:3px 0 6px" placeholder="happy, sad, angry…">
   ${WKS.map(([k2,n,lo,hi,st,u,x,y])=>sl('wk_'+k2,n,lo,hi,st,a.walk[k2]==null?WKD[k2]:a.walk[k2],u,x,y)).join('')}<button class="b" id="gsUnwalk" style="margin:4px 0 8px">Stop being a walk</button>`
   :`<button class="b" id="gsWalk" style="margin:6px 0 2px" title="Gives it walking legs, hips and sway, looping">Make this a walk</button>`}
  <p class="hint" style="margin:2px 0 0">${k?`Editing the key at ${k.t.toFixed(2)} s.`:`Between keys: changing anything adds a key at ${T.toFixed(2)} s.`}</p>
  <h3>Quick poses</h3><p class="hint" style="margin:-2px 0 6px">They add on to the pose; Neutral starts over.</p><div class="qp">${Object.keys(QP).map(n=>`<button data-qp="${esc(n)}">${esc(n)}</button>`).join('')}</div>`;
 for(const J of JOINTS){if(J.id&&AN&&R&&R.bones&&!R.bones[J.id])continue;if(J.g){h+=(J===JOINTS[0]?'':'</div>')+`<h3>${J.g}</h3><div class="jl">`;continue;}h+=`<button data-j="${J.id}" class="${J.id===selJ?'on':''}${moved(J.id)?' mv':''}">${esc(J.n)}</button>`;}
 h+='</div>';
 h+=`<h3>${esc(j.n)}</h3>`;
 if(j.jaw)h+=sl('j0','Open',0,45,1,e[0],'°','shut','wide');
 else{const ax=j.lim?PAXL:AX,lo=j.el?[-160,-60,-40]:j.kn?[-10,-30,-30]:j.lim&&/Arm/.test(j.id)?[-180,-90,-40]:[-90,-90,-90],hi=j.el?[10,60,40]:j.kn?[150,30,30]:j.lim&&/Arm/.test(j.id)?[60,90,180]:[90,90,90];
  for(let i=0;i<3;i++)h+=sl('j'+i,j.el&&i===0?'Bend':j.kn&&i===0?'Bend':ax[i][0],lo[i],hi[i],1,e[i],'°',j.el&&i===0?'bent':j.kn&&i===0?'straight':ax[i][1],j.el&&i===0?'straight':j.kn&&i===0?'bent':ax[i][2]);}
 if(j.root){h+=sl('lift','Lift',-.4,1.2,.01,p.lift||0,'','sink','hop');h+=sl('fwd','Forward',-1,1,.01,p.fwd||0,'','back','forward');}
 h+=`<button class="b" id="gsJR" style="margin-top:4px">Reset ${esc(j.n.toLowerCase())}</button><p class="hint">Or drag the rings on the ${AN?'animal':P?'body':'goose'}. Click a dot to pick a joint.</p>`;
 const w=p.w[side];
 if(!P){h+=`<h3>Wings</h3><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><div class="seg" id="gsSideSeg"><button data-s="L" class="${side==='L'?'on':''}">Left</button><button data-s="R" class="${side==='R'?'on':''}">Right</button></div><label class="hint"><input type="checkbox" id="gsBoth"${both?' checked':''}> both together</label></div>`;
 for(const [k2,n,lo,hi,stp,u] of WS)h+=sl('w_'+k2,n,lo,hi,stp,u==='%'?w[k2]:w[k2]/D,u==='%'?'%':'°');}
 const u=usedIn(a.id);
 h+=`<h3>Used in the story</h3>${u.length?u.map(x=>`<div class="used"><button data-open="${esc(x.sid)}|${esc(x.n.id)}">${esc(x.S.label)} › ${esc((x.n.text||'').slice(0,50)||'(empty line)')}</button></div>`).join(''):(rig==='animal'?'<p class="hint">The game moves its animals with the same walk and moods underneath; these keys are for the studio and story for now.</p>':rig==='person'?(a.walk?'<p class="hint">Walks aren’t attached to lines: the game picks them by who’s walking and their mood.</p>':'<p class="hint">Not attached yet. In a scene, pick it in the 🧍 menu on any line.</p>'):'<p class="hint">Not attached yet. In a scene, pick it in the 🪿 menu on any line.</p>')}
  <h3>How it works</h3><p class="hint">Move the playhead, pose the goose, and a key is made there. Play mixes from key to key. “Snap” jumps straight to a key (good for a startle); “Steady” moves at an even speed. Space plays, Delete removes the key at the playhead.</p>`;
 s.innerHTML=h;
 const nm=s.querySelector('#gsName');nm.onchange=()=>{a.name=nm.value.trim()||'Untitled';HT.commit(a.id);listUI();};
 s.onclick=ev=>{const b=ev.target.closest('button');if(!b)return;
  if(b.dataset.j){selJ=b.dataset.j;attach();renderSide();return;}
  if(b.dataset.qp){const kk=keyHere(),n=b.dataset.qp,q=QP[n];/* quick poses stack: they only set the joints they move. Neutral resets everything */
   if(n==='Neutral')kk.p=neutral();else{Object.assign(kk.p.b,cl(q.b||{}));if(q.w)kk.p.w=cl(q.w);if('lift' in q)kk.p.lift=q.lift;if('fwd' in q)kk.p.fwd=q.fwd;}HT.commit(a.id);refresh(true);return;}
  if(b.dataset.s){side=b.dataset.s;renderSide();return;}
  if(b.dataset.open){const [sid,nid]=b.dataset.open.split('|');close();HT.openNode(sid,nid);return;}
  if(b.id==='gsWalk'){a.walk={...WKD,mood:''};a.loop=true;if(P&&a.len<1)a.len=2.2;if(AN){a.walk={...AWKD};if(a.len<2)a.len=2;}HT.commit(a.id);refresh();return;}
  if(b.id==='gsUnwalk'){delete a.walk;HT.commit(a.id);refresh();return;}
  if(b.id==='gsJR'){const kk=keyHere();delete kk.p.b[selJ];if(JN[selJ].root){kk.p.lift=0;kk.p.fwd=0;}HT.commit(a.id);refresh(true);}};
 const bo=s.querySelector('#gsBoth');if(bo)bo.onchange=ev=>{both=ev.target.checked;};
 const mo=s.querySelector('#gsMood');if(mo)mo.onchange=()=>{a.walk.mood=mo.value.trim();HT.commit(a.id);};
 for(const r of s.querySelectorAll('input[type=range]')){if(r.dataset.k.startsWith('wk_')){r.oninput=()=>{const f=r.dataset.k.slice(3);if(f==='cycle'){const o=a.walk.cycle||WKD.cycle,n=Math.max(1,Math.round(a.len/o)),L2=Math.round(n*(+r.value)*100)/100,sc=L2/a.len;for(const k of a.keys)k.t=Math.round(k.t*sc*1000)/1000;a.len=L2;T=Math.min(T*sc,L2);el.querySelector('#gsLen').value=L2;drawRuler();}a.walk[f]=+r.value;r.nextElementSibling.textContent=fmt(+r.value,r.dataset.u);apply(full(a,T));};r.onchange=()=>HT.commit(a.id);continue;}
  r.oninput=()=>{const kk=keyHere(),v=+r.value,id=r.dataset.k;
   if(id[0]==='j'){const i=+id[1];const e2=kk.p.b[selJ]||(kk.p.b[selJ]=[0,0,0]);e2[i]=r1(v);}
   else if(id==='lift'||id==='fwd')kk.p[id]=r3(v);
   else{const f=id.slice(2),spec=WS.find(x=>x[0]===f),val=spec[5]==='%'?v:v*D;for(const sd of both?['L','R']:[side])kk.p.w[sd][f]=r3(val);}
   r.nextElementSibling.textContent=fmt(v,r.dataset.u);apply(full(a,T));drawRuler();};
  r.onchange=()=>{HT.commit(a.id);renderSide();drawRuler();};}}
const fmt=(v,u)=>u==='s'?(+v).toFixed(2)+' s':u==='%'?Math.round(v*100)+'%':u==='°'?Math.round(v)+'°':(+v).toFixed(2);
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
function listUI(){const s=el.querySelector('#gsList'),L=Object.values(anims()).filter(a=>rigOf(a)===rig).sort((x,y)=>String(x.name).localeCompare(y.name));
 s.innerHTML=L.map(a=>`<option value="${esc(a.id)}"${a.id===cur?' selected':''}>${esc(a.name)}</option>`).join('')||'<option>No animations</option>';s.disabled=!L.length;
 const a=A();el.querySelector('#gsLen').value=a?a.len:'';el.querySelector('#gsLoop').checked=!!(a&&a.loop);const fv=a?(a.follow==null?1:+a.follow):1;el.querySelector('#gsFol').value=fv;el.querySelector('#gsFolV').textContent=Math.round(fv*100)+'%';
 el.querySelector('#gsRO').innerHTML=HT.canWrite()?'':'<span class="ro">View only: changes aren’t saved</span>';
 el.querySelector('#gsUndo').disabled=!HT.undoState().u;el.querySelector('#gsRedo').disabled=!HT.undoState().r;}
function refresh(light,noSide){if(cur&&(!anims()[cur]||rigOf(anims()[cur])!==rig))cur=null;if(!cur)cur=(Object.values(anims()).filter(a=>rigOf(a)===rig).sort((x,y)=>String(x.name).localeCompare(y.name))[0]||{}).id||null;const a=A();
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
 g.updateMatrixWorld(true);const rest={};for(const id of GJOINTS.filter(j=>j.id).map(j=>j.id)){const b=bones[id];if(!b)continue;rest[id]={q:b.quaternion.clone(),p:b.position.clone(),pw:b.parent.getWorldQuaternion(new THREE.Quaternion())};}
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
 tc.addEventListener('objectChange',()=>{if(R&&R.tc)R.tc();});
 function gtc(){const a=A(),b=bones[selJ],r=rest[selJ];if(!a||!b||!r)return;const k=keyHere();
  // offset in goose axes: qOff = Pr · L · restLocal⁻¹ · Pr⁻¹
  const q=r.pw.clone().multiply(b.quaternion).multiply(r.q.clone().invert()).multiply(r.pw.clone().invert());const e=new THREE.Euler().setFromQuaternion(q,'YXZ');
  let v=[r1(e.x/D),r1(e.y/D),r1(e.z/D)];if(JN[selJ].jaw)v=[Math.max(0,Math.min(45,v[0])),0,0];k.p.b[selJ]=v;
  const ins=el.querySelectorAll('#gsSide input[type=range][data-k^="j"]');ins.forEach(inp=>{const i=+inp.dataset.k[1];inp.value=v[i];inp.nextElementSibling.textContent=fmt(v[i],'°');});}
 const tcSide=v=>el.querySelectorAll('#gsSide input[type=range][data-k^="j"]').forEach(inp=>{const i=+inp.dataset.k[1];inp.value=v[i];inp.nextElementSibling.textContent=fmt(v[i],'°');});
 function apply(p){for(const id in rest){const b=bones[id],r=rest[id],e=p.b[id];
   if(e&&(e[0]||e[1]||e[2])){const qo=new THREE.Quaternion().setFromEuler(new THREE.Euler(e[0]*D,e[1]*D,e[2]*D,'YXZ'));b.quaternion.copy(r.pw.clone().invert().multiply(qo).multiply(r.pw).multiply(r.q));}else b.quaternion.copy(r.q);
   b.position.copy(r.p);}
  if(p.lift||p.fwd||p.side)rootB.position.add(new THREE.Vector3(p.side||0,p.lift||0,p.fwd||0).applyMatrix3(pInv));
  for(const s of W)wing(s,{...W0,...(p.w&&p.w[s.sd]||{})});}
 /* ---------- balance ----------
    Run once per animation (cached) at 30 frames a second, then sampled. Each frame: pose the upper body, find the centre of mass
    (body, neck, head, tail, wings), shift the hips against it, plant or move the feet, and solve each leg (thigh x/y/z, knee,
    foot pitch and roll) so the ankle lands on its foot's spot with the sole flat. Rig LegR is the goose's left leg; +x is its left. */
 function mkBal(){
  const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),tv=V(),HZ=30,dt=1/HZ,SD=['L','R'];
  const c1=v=>Math.max(-1,Math.min(1,v)),clp=(v,a,b)=>Math.max(a,Math.min(b,v)),cl2=(x,z,m)=>{const l=Math.hypot(x,z);return l>m?[x*m/l,z*m/l]:[x,z];};
  const rot=(y,x,z)=>[x*Math.cos(y)+z*Math.sin(y),-x*Math.sin(y)+z*Math.cos(y)],unrot=(y,x,z)=>rot(-y,x,z);
  const angD=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d;};
  const qs={},qi={};for(const id in rest){qs[id]=rest[id].pw.clone();qi[id]=rest[id].pw.clone().invert();}
  const eu=new THREE.Euler(),qo=new THREE.Quaternion();
  function setJ(id,x,y,z){const b=bones[id],r=rest[id];if(!b||!r)return;if(x||y||z){qo.setFromEuler(eu.set(x*D,y*D,z*D,'YXZ'));b.quaternion.copy(qi[id]).multiply(qo).multiply(qs[id]).multiply(r.q);}else b.quaternion.copy(r.q);}
  function legFK(sd,a){setJ('Leg'+sd,a[0],a[1],a[2]);setJ('Shin'+sd,a[3],0,0);setJ('Foot'+sd,a[4],0,a[5]);bones['Leg'+sd].updateMatrixWorld(true);return bones['Foot'+sd].getWorldPosition(V());}
  const fq=new THREE.Quaternion();
  function sole(sd){bones['Foot'+sd].getWorldQuaternion(fq);const t=toeL[sd].clone().applyQuaternion(fq),s=sideL[sd].clone().applyQuaternion(fq);return [Math.asin(c1(t.y))/D,Math.asin(c1(s.y))/D,Math.atan2(t.x,t.z)];}
  const CM=[['Body',.58],['Tail',.08],['Neck',.06],['NeckUpper',.04],['Head',.05]];
  function com(){let x=0,z=0,m=0;for(const [id,w] of CM){if(!bones[id])continue;bones[id].getWorldPosition(tv);x+=tv.x*w;z+=tv.z*w;m+=w;}
   for(const s of W){s.hand.getWorldPosition(tv);x+=tv.x*.05;z+=tv.z*.05;m+=.05;}return [x/m,z/m];}
const yawOf=()=>{const q=rootB.getWorldQuaternion(new THREE.Quaternion()).multiply(rqInv);const f=V(0,0,1).applyQuaternion(q);return Math.atan2(f.x,f.z);};
  // rest measurements
  apply(neutral());g.updateMatrixWorld(true);
  const rqInv=rootB.getWorldQuaternion(new THREE.Quaternion()).invert(),R0=rootB.getWorldPosition(V());
  const ank0={},toeL={},sideL={},off={};
  for(const sd of SD){const f=bones['Foot'+sd];ank0[sd]=f.getWorldPosition(V());const qw=f.getWorldQuaternion(new THREE.Quaternion()).invert();
   toeL[sd]=V(0,0,1).applyQuaternion(qw);sideL[sd]=V(1,0,0).applyQuaternion(qw);off[sd]=[ank0[sd].x-R0.x,ank0[sd].z-R0.z];}
  const gY=(ank0.L.y+ank0.R.y)/2,c0=com(),mid0=[(ank0.L.x+ank0.R.x)/2,(ank0.L.z+ank0.R.z)/2];
  const cOff={B:[c0[0]-mid0[0],c0[1]-mid0[1]],L:[c0[0]-ank0.L.x,c0[1]-ank0.L.z],R:[c0[0]-ank0.R.x,c0[1]-ank0.R.z]};
  const halfW=Math.abs(ank0.L.x-ank0.R.x)/2,reach={};for(const sd of SD){const a=bones['Leg'+sd].getWorldPosition(V()),b=bones['Shin'+sd].getWorldPosition(V());reach[sd]=a.distanceTo(b)+b.distanceTo(ank0[sd]);}
  // which way do foot pitch and roll go, per degree
  const dS={};for(const sd of SD){const a=[0,0,0,0,0,0];legFK(sd,a);const s0=sole(sd);a[4]=4;legFK(sd,a);const s1=sole(sd);a[4]=0;a[5]=4;legFK(sd,a);const s2=sole(sd);
   dS[sd]=[(s1[0]-s0[0])/4||-1,(s2[1]-s0[1])/4||1];}
  apply(neutral());
  // knee: a table of hip-to-ankle distance by knee angle, from straight to fully bent; thigh: aim the leg at the target
  const KT={};for(const sd of SD){const rows=[];for(let x=-150;x<=40;x++){const P=legFK(sd,[0,0,0,x,0,0]),H=bones['Leg'+sd].getWorldPosition(V());rows.push([x,H.distanceTo(P)]);}
   let m=0;rows.forEach((r,i)=>{if(r[1]>rows[m][1])m=i;});KT[sd]=rows.slice(0,m+1).reverse();}  // a bird's leg joint folds backward
  function kneeFor(sd,d){const T=KT[sd];if(d>=T[0][1])return T[0][0];for(let i=1;i<T.length;i++)if(T[i][1]<=d){const u=(T[i-1][1]-d)/(T[i-1][1]-T[i][1]);return T[i-1][0]+u;}return T[T.length-1][0];}
  function solve(sd,a,T){const H=bones['Leg'+sd].getWorldPosition(V());a[3]=kneeFor(sd,H.distanceTo(T));
   for(let it=0;it<6;it++){const p0=legFK(sd,a),e=[T.x-p0.x,T.y-p0.y,T.z-p0.z];if(e[0]*e[0]+e[1]*e[1]+e[2]*e[2]<1e-9)break;
    const J=[0,2].map(k=>{const s=a[k];a[k]+=.5;const p1=legFK(sd,a);a[k]=s;return [(p1.x-p0.x)/.5,(p1.y-p0.y)/.5,(p1.z-p0.z)/.5];});
    const d=(u,v)=>u[0]*v[0]+u[1]*v[1]+u[2]*v[2],m00=d(J[0],J[0])+1e-9,m01=d(J[0],J[1]),m11=d(J[1],J[1])+1e-9,b0=d(J[0],e),b1=d(J[1],e),det=m00*m11-m01*m01;if(Math.abs(det)<1e-14)break;
    a[0]=clp(a[0]+clp((b0*m11-b1*m01)/det,-25,25),-95,80);a[2]=clp(a[2]+clp((m00*b1-m01*b0)/det,-25,25),-40,40);}}
  function sol3(M,b){const [a,bb,c]=M,det=a[0]*(bb[1]*c[2]-bb[2]*c[1])-a[1]*(bb[0]*c[2]-bb[2]*c[0])+a[2]*(bb[0]*c[1]-bb[1]*c[0]);if(Math.abs(det)<1e-18)return null;
   const r=[0,0,0];for(let i=0;i<3;i++){const m=M.map(x=>x.slice());for(let j=0;j<3;j++)m[j][i]=b[j];r[i]=(m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]))/det;}return r;}
  function flat(sd,a,pt){for(let it=0;it<2;it++){legFK(sd,a);const s=sole(sd);a[4]=clp(a[4]-(s[0]-pt)/dS[sd][0],-70,70);a[5]=clp(a[5]-s[1]/dS[sd][1],-30,30);}}
  /* walks: a looping gait. Each foot is on the ground for `duty` of a step pair and slides back under the body at `speed`
     (the goose walks on the spot here; in the game the root moves forward and the planted feet stay put), then swings forward
     in an arc; the heel peels up before toe-off. The hips sway over the standing foot, the body rolls and twists with the
     stride, bounces at mid-stance and dips on each landing; tail and neck swing against it. `jitter` makes steps uneven. */
  const WK0={cycle:.9,speed:.9,duty:.62,lift:.07,width:1,toeOut:8,sway:.03,bob:.012,roll:4,twist:3,tail:6,head:3,crouch:0,stomp:0,jitter:0};
  function gait(W0_,len,t,yaw,RW,F){const W={...WK0,...W0_},n=Math.max(1,Math.round(len/W.cycle)),T=len/n,ph=t/T,du=clp(W.duty,.3,.85),S=W.speed*du*T;
   const hash=k=>{const x=Math.sin(k*127.1+311.7)*43758.5453;return x-Math.floor(x);},out={toe:{L:0,R:0},lift:{L:0,R:0}},HEEL=.12*Math.sin(28*D);
   for(const sd of SD){const u0=ph+(sd==='L'?0:.5),k=((Math.floor(u0)%n)+n)%n,u=u0-Math.floor(u0),j=(hash(k*2+(sd==='L'?0:1))-.5)*W.jitter,sg=sd==='L'?-1:1;
    const Sj=S*(1+j*.6),x=off[sd][0]*W.width+sg*j*.05,z0=off[sd][1];let z,y=0,tp=0;
    if(u<du){const q=u/du,h=clp((q-.78)/.22,0,1);z=z0+Sj*(.5-q);tp=-28*h;y=.12*Math.sin(28*h*D);}
    else{const q=(u-du)/(1-du),e=q*q*q*(q*(q*6-15)+10);z=z0+Sj*(-.5+e);y=W.lift*(1+j*.5)*Math.pow(Math.sin(Math.PI*q),.8)+HEEL*(1-q)*(1-q);tp=-28*(1-q)*(1-q)-12*Math.sin(Math.PI*q);}
    const o=rot(yaw,x,z);F[sd].x=RW.x+o[0];F[sd].z=RW.z+o[1];F[sd].yaw=yaw+sg*W.toeOut*D;F[sd].air=false;out.toe[sd]=tp;out.lift[sd]=y;}
   const f=2*Math.PI*(ph-du/2),w=Math.cos(f),c=(2*ph)%1;
   out.hip=rot(yaw,-W.sway*w,0);out.dip=W.bob*Math.cos(2*f)-W.stomp*.035*Math.exp(-c*T*14)-W.crouch;out.crouch=W.crouch;
   out.roll=W.roll*w;out.wk=[W.twist*Math.sin(f),-W.tail*Math.cos(f-.7),W.tail*.25*Math.cos(2*f-.5),W.head*Math.cos(2*f+.6),-W.roll*w*.7,-W.head*.6*Math.cos(2*f+.6)];
   return out;}
  function bake(A,s){const N=Math.max(1,Math.ceil(A.len*HZ)),loops=A.loop?2:1,warm=A.loop?0:.6*HZ,out=[];
   const st={F:{},hip:[0,0],hv:[0,0],step:null,since:0,dip:0,dipv:0,bob:0,flick:0,flickT:9,m:0,ang:{L:[0,0,0,0,0,0],R:[0,0,0,0,0,0]},next:'L',idle:2.2,init:false,thF:.11,thL:.075};
   for(let i=-warm;i<=N*loops;i++){const tm=i<0?0:A.loop?(i%N)/HZ*(A.len/(N/HZ)):Math.min(A.len,i/HZ),t=Math.max(0,i)/HZ;
    const p=follow(A,tm),pre=[0,0];
    apply(p);g.updateMatrixWorld(true);
    const air=(p.lift||0)>.035,yaw=yawOf(),RW=rootB.getWorldPosition(V()),C=com(),ank={},gest={},tilt={};
    for(const sd of SD){ank[sd]=bones['Foot'+sd].getWorldPosition(V());gest[sd]=!air&&ank[sd].y-gY>.035;const so=sole(sd);tilt[sd]=Math.abs(so[0])>8&&!gest[sd]?so[0]:0;}
    const ideal={};for(const sd of SD){const o=rot(yaw,off[sd][0],off[sd][1]);ideal[sd]=[RW.x+o[0],RW.z+o[1]];}
    if(!st.init){st.init=true;for(const sd of SD)st.F[sd]={x:ideal[sd][0],z:ideal[sd][1],yaw,air:false,y:0};}
    const F=st.F;
    for(const sd of SD){const f=F[sd];if(air||gest[sd]){if(st.step&&st.step.sd===sd)st.step=null;f.air=true;f.x=ank[sd].x;f.z=ank[sd].z;f.yaw=yaw;}
     else if(f.air){f.air=false;f.x=ank[sd].x;f.z=ank[sd].z;f.yaw=yaw;st.dipv-=.25;st.bob+=1.5;}}
    let swing=null,stance=[],rel=[0,0],res=[0,0],rb=[0,0],roll=0,toeP={L:0,R:0},lift={L:0,R:0};
    const Wk=A.walk&&!air?gait(A.walk,A.len,t,yaw,RW,F):null;
    if(Wk){roll=Wk.roll;toeP=Wk.toe;lift=Wk.lift;st.m=0;}
    else{
    swing=st.step&&st.step.u>=st.step.pre?st.step.sd:null;
    stance=SD.filter(sd=>!F[sd].air&&sd!==swing);
    if(stance.length){let sx,sz;if(stance.length===2){const o=rot(yaw,...cOff.B);sx=(F.L.x+F.R.x)/2+o[0];sz=(F.L.z+F.R.z)/2+o[1];}
     else{const sd=stance[0],o=rot(yaw,...cOff[sd]),k=.55;sx=F[sd].x+o[0]*(1-k);sz=F[sd].z+o[1]*(1-k);}  // on one foot the weight goes most of the way over it
     rel=[C[0]-sx,C[1]-sz];}
    // steps: decide, then move the swinging foot
    res=[rel[0]+st.hip[0],rel[1]+st.hip[1]];rb=unrot(yaw,res[0],res[1]);
    if(!st.step&&!air&&stance.length===2&&st.since>.12){let sd=null,tgt=null,why=0;
     const dist=x=>Math.hypot(F[x].x-ideal[x][0],F[x].z-ideal[x][1])+Math.abs(angD(F[x].yaw,yaw))*.3;
     if(Math.abs(rb[1])>st.thF||Math.abs(rb[0])>st.thL){why=1;sd=Math.abs(rb[0])>st.thL?(rb[0]>0?'R':'L'):(dist('L')>dist('R')?'L':'R');}
     else if(Math.max(dist('L'),dist('R'))>.12||(st.over||0)>.03){why=2;sd=dist('L')>dist('R')?'L':'R';}
     else if(st.since>st.idle&&Math.hypot(rb[0],rb[1])<.05){why=3;sd=st.next;}
     if(sd){const k=why===1?.5:.15;let tx=ideal[sd][0]+res[0]*k,tz=ideal[sd][1]+res[1]*k;
      if(why===3){const j=Math.sin(t*12.9898+A.len*78.233)*43758.5453%1;const o=rot(yaw,j*.025,(j-.3)*.04);tx=ideal[sd][0]+o[0];tz=ideal[sd][1]+o[1];}
      const dx=tx-F[sd].x,dz=tz-F[sd].z,[cx,cz]=cl2(dx,dz,.34),len=Math.hypot(cx,cz);
      st.step={sd,u:0,pre:why===1?.05:.08,dur:.17+.13*Math.min(1,len/.25),from:{x:F[sd].x,z:F[sd].z,yaw:F[sd].yaw},to:{x:F[sd].x+cx,z:F[sd].z+cz,yaw},h:.035+len*.22,why};
      st.idle=2+((Math.sin(t*7.1+A.len)*1e4%1+1)%1)*2.5;st.next=sd==='L'?'R':'L';}}
    if(st.step){const S=st.step,o=S.sd==='L'?'R':'L';S.u+=dt;
     const pw=Math.min(1,S.u/S.pre);pre[0]=(F[o].x-(F.L.x+F.R.x)/2)*.28*pw;pre[1]=(F[o].z-(F.L.z+F.R.z)/2)*.28*pw;   // weight onto the other foot first
     roll=(o==='L'?1:-1)*5*Math.sin(Math.min(1,S.u/(S.pre+S.dur))*Math.PI);
     if(S.u>=S.pre){const v=Math.min(1,(S.u-S.pre)/S.dur),e=v*v*(3-2*v),f=F[S.sd];f.x=S.from.x+(S.to.x-S.from.x)*e;f.z=S.from.z+(S.to.z-S.from.z)*e;f.yaw=S.from.yaw+angD(S.to.yaw,S.from.yaw)*e;
      lift[S.sd]=S.h*Math.sin(Math.PI*v);toeP[S.sd]=-22*Math.sin(Math.PI*Math.min(1,v*1.2));
      if(v>=1){if(S.why===1){st.thF=Math.max(.11,Math.abs(rb[1])+.06);st.thL=Math.max(.075,Math.abs(rb[0])+.05);}st.step=null;st.since=0;st.dipv-=.06+S.h*.8;st.bob+=.6+S.h*6;st.flick=(S.sd==='L'?1:-1)*(3+S.h*60);st.flickT=0;}}}
    st.since+=dt;st.thF+=(.11-st.thF)*Math.min(1,dt*.4);st.thL+=(.075-st.thL)*Math.min(1,dt*.4);  // a held lean is tolerated after one bracing step
    // hips: lean against the weight (springy), plus a slow idle sway between the feet
    const sw=stance.length===2&&!st.step?rot(yaw,.012*Math.sin(t*.55+.4)+.005*Math.sin(t*1.3),0):[0,0];
    let [hx,hz]=cl2(-rel[0]*.6,-rel[1]*.6,.055);hx+=pre[0]+sw[0];hz+=pre[1]+sw[1];
    if(air){hx=0;hz=0;}
    const w=9;for(let k=0;k<2;k++){const tgt=k?hz:hx,a=w*w*(tgt-st.hip[k])-2*w*st.hv[k];st.hv[k]+=a*dt;st.hip[k]+=st.hv[k]*dt;}
    // landing dip (a damped spring), neck bob, tail flick, wings that open a little when he's off balance
    {const a=-120*st.dip-14*st.dipv;st.dipv+=a*dt;st.dip+=st.dipv*dt;}
    st.bob*=Math.exp(-dt*7);st.flickT+=dt;
    const off2=Math.hypot(res[0],res[1]),mT=clp((off2-.04)/.1,0,1)+(st.step&&st.step.why===1?.4:0);st.m+=(Math.min(1,mT)-st.m)*Math.min(1,dt*8);
    }
    const rec=Wk?{hip:Wk.hip,dip:Wk.dip,roll,bob:0,tail:0,m:0,wk:Wk.wk,a:{}}:{hip:[st.hip[0]*s,st.hip[1]*s],dip:st.dip*.06*s,roll:roll*s,bob:st.bob*s,tail:st.flick*Math.exp(-st.flickT*4)*Math.cos(st.flickT*16)*s,m:st.m*s,a:{}};
    if(DBG)rec.d=[stance.length,st.step?st.step.sd+st.step.why:'-',SD.map(x=>(gest[x]?'g':'')+(F[x].air?'a':'')).join('|'),rb.map(v=>+v.toFixed(2)),SD.map(x=>+Math.hypot(F[x].x-ideal[x][0],F[x].z-ideal[x][1]).toFixed(2)),+st.since.toFixed(2),SD.map(x=>+(ank[x].y-gY).toFixed(3))];
    // legs
    p.side=(p.side||0)+rec.hip[0];p.fwd=(p.fwd||0)+rec.hip[1];p.lift=(p.lift||0)+rec.dip;apply(p);g.updateMatrixWorld(true);
    {let need=air?0:.006;for(const sd of SD){const f=F[sd];if(f.air&&!(st.step&&st.step.sd===sd))continue;const H=bones['Leg'+sd].getWorldPosition(V()),ty=gY+lift[sd],hz=Math.hypot(H.x-f.x,H.z-f.z),r=reach[sd]*.992;
      const v=hz<r?Math.sqrt(r*r-hz*hz):0;need=Math.max(need,H.y-ty-v);}
     need=Math.min(need,Wk?.12:.07);st.over=need;st.sink=need>(st.sink||0)?need:(st.sink||0)+(need-(st.sink||0))*Math.min(1,dt*10);rec.sink=st.sink;
     p.lift-=st.sink;apply(p);g.updateMatrixWorld(true);}
    for(const sd of SD){const f=F[sd],a=st.ang[sd];
     if(f.air&&!(st.step&&st.step.sd===sd)){const b=p.b;const L=b['Leg'+sd]||[0,0,0],S=b['Shin'+sd]||[0,0,0],Fo=b['Foot'+sd]||[0,0,0];
      let k=0;if(air){const lag=at=>Math.max(0,(follow(A,Math.max(0,tm-at)).lift||0));k=Math.min(45,lag(sd==='L'?.06:.16)*160);}
      a[0]=L[0]-k*.55;a[1]=L[1];a[2]=L[2];a[3]=S[0]+k;a[4]=Fo[0]-k*.45;a[5]=Fo[2]||0;}
     else{{const dy=angD(f.yaw,yaw),lim=30*D;if(Math.abs(dy)>lim)f.yaw=yaw+Math.sign(dy)*lim;}  // past 30° the planted foot swivels on the spot
      a[1]=clp(angD(f.yaw,yaw)/D,-35,35);const T=V(f.x,gY+lift[sd],f.z);solve(sd,a,T);{const q=legFK(sd,a);if(Math.hypot(q.x-T.x,q.z-T.z)>.004){f.x=q.x;f.z=q.z;T.set(f.x,T.y,f.z);solve(sd,a,T);}}/* out of reach: the foot gets dragged */flat(sd,a,toeP[sd]+tilt[sd]);if(DBG){const q=legFK(sd,a);rec.e=Math.max(rec.e||0,q.distanceTo(T));}}
     rec.a[sd]=a.slice();}
    if(i>=(A.loop?N:0))out.push(rec);}
   return out;}
  let DBG=false;const cache=new Map();
  const fn=function(A,t,p,s){if(!(A.len>0))return;const key=JSON.stringify([A.keys,A.len,A.loop,A.follow,A.walk]);let B=cache.get(key);
   if(!B){B=bake(A,s);cache.set(key,B);if(cache.size>16)cache.delete(cache.keys().next().value);}
   const x=Math.max(0,Math.min(B.length-1,t*HZ*(B.length-1)/Math.max(1e-6,A.len*HZ))),i=Math.floor(x),f=x-i,r0=B[i],r1=B[Math.min(B.length-1,i+1)],L=(u,v)=>u+(v-u)*f;
   p.side=(p.side||0)+L(r0.hip[0],r1.hip[0]);p.fwd=(p.fwd||0)+L(r0.hip[1],r1.hip[1]);p.lift=(p.lift||0)+L(r0.dip,r1.dip)-L(r0.sink||0,r1.sink||0);
   for(const sd of SD){const a=r0.a[sd],b=r1.a[sd],m=a.map((v,k)=>L(v,b[k]));p.b['Leg'+sd]=[m[0],m[1],m[2]];p.b['Shin'+sd]=[m[3],0,0];p.b['Foot'+sd]=[m[4],0,m[5]];}
   const ad=(j,k,v)=>{const e=p.b[j]||(p.b[j]=[0,0,0]);e[k]+=v;};
   ad('Body',2,L(r0.roll,r1.roll));if(r0.wk){const k=r0.wk.map((v,i)=>L(v,r1.wk[i]));ad('Body',1,k[0]);ad('Tail',1,k[1]);ad('Tail',0,k[2]);ad('Neck',0,k[3]);ad('Neck',2,k[4]);ad('Head',0,k[5]);}ad('Tail',1,L(r0.tail,r1.tail));ad('Neck',0,L(r0.bob,r1.bob)*2);ad('Head',0,-L(r0.bob,r1.bob)*1.2);
   const m=L(r0.m,r1.m);for(const sd of ['L','R']){const w=p.w[sd]||(p.w[sd]={...W0});if((w.k||0)<.45){w.k=(w.k||0)+.16*m;w.raise=(w.raise||0)+.14*m;w.fan=Math.max(w.fan==null?1:w.fan,.4);}}};
  fn.debug=A=>{DBG=true;const B=bake(A,A.follow==null?1:+A.follow);DBG=false;return B;};return fn;}
 function attach(){const b=R&&R.bones[selJ];if(b)tc.attach(b);else tc.detach();tc.showX=tc.showY=tc.showZ=true;if(JN[selJ]&&JN[selJ].jaw){tc.showY=tc.showZ=false;}}
 const ray=new THREE.Raycaster(),mv=new THREE.Vector2();let down=null;
 cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY};});
 cv.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down.x,e.clientY-down.y)>4||tc.dragging){down=null;return;}down=null;const b=cv.getBoundingClientRect();mv.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(mv,cam);
  const hit=ray.intersectObjects(Object.values(R.dots).filter(d=>d.visible))[0];if(hit){selJ=hit.object.userData.j;attach();renderSide();}});
 function resize(){const w=view.clientWidth,h=view.clientHeight;if(!w||!h)return;rd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
 new ResizeObserver(resize).observe(view);resize();
 const wp=new THREE.Vector3();
 function frame(now){requestAnimationFrame(frame);if(el.hidden)return;const a=A();
  if(playing&&a){T+=(now-lastFrame)/1000;lastFrame=now;if(T>=a.len){if(a.loop)T%=a.len;else{T=a.len;playing=false;el.querySelector('#gsPlay').textContent='▶ Play';refresh(true);}}apply(full(a,T));drawRuler();}
  ctl.update();const DT=R.dots,BN=R.bones;for(const id in DT){if(!BN[id])continue;BN[id].getWorldPosition(wp);DT[id].position.copy(wp);DT[id].material.color.set(id===selJ?0xffd84d:0xffffff);DT[id].scale.setScalar(id===selJ?1.35:1);}
  rd.render(sc,cam);}
 requestAnimationFrame(frame);
 RS.goose=R={apply,attach,setView,bal:mkBal(),bones,dots,tc:gtc,show:on=>{g.visible=on;for(const id in dots)dots[id].visible=on;}};
 /* ---------- people: one of the townsfolk the game exported, joints named as in PJOINTS ---------- */
 async function mkPerson(){if(!window.PEOPLE_STUDIO_GLB)await ld('people-model.js');const SRC=window.PEOPLE_STUDIO_GLB,NM=window.PEOPLE_STUDIO_NAMES||{},ids=Object.keys(SRC);
  let cw=ids[0];const fill=()=>{const sel=el.querySelector('#gsWho');sel.innerHTML=ids.map(i=>`<option value="${esc(i)}">${esc(NM[i]||i)}</option>`).join('');sel.value=cw;};fill();const sel={set value(v){cw=v;el.querySelector('#gsWho').value=v;}};
  const grp=new THREE.Group();sc.add(grp);const cache={},pb={},pr={},pd={},PJ=Object.fromEntries(PJOINTS.filter(j=>j.id).map(j=>[j.id,j]));let psz=new THREE.Vector3(1,1.8,1),pct=new THREE.Vector3(0,.9,0),on=false;
  const dm2=new THREE.SphereGeometry(.028,12,8);for(const id in PJ){const m=new THREE.Mesh(dm2,new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false,transparent:true,opacity:.9}));m.renderOrder=10;m.userData.j=id;m.visible=false;sc.add(m);pd[id]=m;}
  async function who(id){if(!SRC[id])id=ids[0];if(!cache[id]){const bin=atob(SRC[id]),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
    cache[id]=await new Promise((res,rej)=>new THREE.GLTFLoader().parse(u8.buffer,'',res,rej));cache[id].scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}});}
   tc.detach();while(grp.children.length)grp.remove(grp.children[0]);const m=cache[id].scene;grp.add(m);sel.value=id;
   for(const k in pb)delete pb[k];for(const jid in PJ){const b=m.getObjectByName(jid);if(b){pb[jid]=b;pr[jid]={p:b.position.clone(),e:b.rotation.clone()};}}
   for(const jid in pr)if(!pb[jid])delete pr[jid];
   m.updateMatrixWorld(true);const bx=new THREE.Box3().setFromObject(m);bx.getSize(psz);bx.getCenter(pct);if(on){attach();const a=A();if(a)papply(full(a,T));}}
  function papply(p){for(const id in pb){const b=pb[id],r=pr[id],e=p.b[id],m=PJ[id].m?-1:1;b.position.copy(r.p);b.rotation.set(r.e.x+(e?e[0]:0)*D,r.e.y+(e?e[1]:0)*m*D,r.e.z+(e?e[2]:0)*m*D);}
   if(pb.Root)pb.Root.position.add(new THREE.Vector3(p.side||0,p.lift||0,p.fwd||0));}
  function ptc(){const a=A(),b=pb[selJ],r=pr[selJ];if(!a||!b||!r)return;const k=keyHere(),m=PJ[selJ].m?-1:1;
   const v=[r1((b.rotation.x-r.e.x)/D),r1((b.rotation.y-r.e.y)/D*m),r1((b.rotation.z-r.e.z)/D*m)];k.p.b[selJ]=v;tcSide(v);}
  const pview=v=>{const d=VIEWS[v]||VIEWS.q,len=psz.y*1.7,c=pct.clone();cam.position.set(c.x+d[0]*len,c.y+d[1]*len*.6,c.z+d[2]*len);ctl.target.copy(c);if(v==='d')ctl.target.y+=psz.y*.22;ctl.minDistance=psz.y*.3;ctl.maxDistance=psz.y*6;ctl.update();
   for(const b of el.querySelectorAll('#gsViews button'))b.classList.toggle('on',b.dataset.v===v);};
  await who(ids[0]);
  return {apply:papply,attach,setView:pview,bal:null,bones:pb,dots:pd,tc:ptc,who,show:o=>{on=o;grp.visible=o;for(const id in pd)pd[id].visible=o;if(o)fill();}};}
 let pP=null;
 async function mkAnimal(){if(!window.ANIMALS_STUDIO_GLB)await ld('animals-model.js');if(!window.ANIMAL_MOTION)await ld('animal-motion.js');
  const SRC=window.ANIMALS_STUDIO_GLB,ids=Object.keys(SRC),AM=window.ANIMAL_MOTION,cap=s=>s[0].toUpperCase()+s.slice(1);
  const grp=new THREE.Group();sc.add(grp);const cache={},ab={},ar={},base={},ad={},AJ=Object.fromEntries(AJOINTS.filter(j=>j.id).map(j=>[j.id,j]));let asz=new THREE.Vector3(1,1,1),act=new THREE.Vector3(0,.4,0),on=false,M=null,curId=ids[0];
  const dm2=new THREE.SphereGeometry(.022,12,8);for(const id in AJ){const m=new THREE.Mesh(dm2,new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false,transparent:true,opacity:.9}));m.renderOrder=10;m.userData.j=id;m.visible=false;sc.add(m);ad[id]=m;}
  const fill=()=>{const sel=el.querySelector('#gsWho');sel.innerHTML=ids.map(i=>`<option value="${esc(i)}">${esc(cap(i))}</option>`).join('');sel.value=curId;};
  async function who(id){if(!SRC[id])id=ids[0];curId=id;if(!cache[id]){const bin=atob(SRC[id]),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
    cache[id]=await new Promise((res,rej)=>new THREE.GLTFLoader().parse(u8.buffer,'',res,rej));cache[id].scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}});}
   tc.detach();while(grp.children.length)grp.remove(grp.children[0]);const sc0=cache[id].scene;grp.add(sc0);const g=sc0.getObjectByName('Animal');el.querySelector('#gsWho').value=id;
   for(const k in ab)delete ab[k];for(const k in ar)delete ar[k];for(const jid in AJ){const b=sc0.getObjectByName(jid);if(b){ab[jid]=b;ar[jid]={p:b.position.clone(),e:b.rotation.clone()};}}
   const ud=g.userData||{},nm=ud.kind==='bird'?['R','L']:['FR','FL','HR','HL'],legs=nm.map(n=>ab['Leg'+n]).filter(Boolean);
   for(const n of nm)if(ab['Leg'+n])ab['Leg'+n].userData.lo=ab['Knee'+n]||null;if(ab.Tail)ab.Tail.userData.t2=ab.TailTip||null;
   M={g,legs,body:ab.Body,neck:ab.Neck,head:ab.Head,tail:ab.Tail||null,ears:['EarL','EarR'].map(k=>ab[k]).filter(Boolean),wings:['WingL','WingR'].map(k=>ab[k]).filter(Boolean),kind:ud.kind||'quad',spn:ud.spn||id,sp:ud.sp||{},seed:.3,ph:0,rest:{body:ab.Body.position.clone(),neck:ab.Neck.position.clone()}};
   for(const e of M.ears)if(e.userData.z0==null)e.userData.z0=e.rotation.z;
   g.updateMatrixWorld(true);const bx=new THREE.Box3().setFromObject(g);bx.getSize(asz);bx.getCenter(act);if(on){attach();const a=A();if(a)aapply(full(a,T));}}
  // the game's motion, run from the start of the clip to t, the same every time (seeded, no random habits)
  function sim(a,t){for(const id in ab){ab[id].position.copy(ar[id].p);ab[id].rotation.copy(ar[id].e);}
   const w=a&&a.walk,S=M.g.scale.x||1,spd=(w?+w.speed||0:0)*S,mood=(w&&w.mood)||a&&a.mood||'calm',dt=1/30,n=Math.min(900,Math.round(Math.max(0,t)/dt));
   Object.assign(M,{ph:0,_mo:null,act:null,react:null,idleT:1e9,mood});const r0=Math.random;let s=7;Math.random=()=>((s=s*16807%2147483647)-1)/2147483646;
   try{for(let i=0;i<=n;i++){AM.G.t=i*dt;AM.critterAnim(M,i?dt:1,spd,{mood});}}finally{Math.random=r0;}}
  function aapply(p){if(p.A&&p.A.species&&p.A.species!==curId&&SRC[p.A.species]){who(p.A.species);return;}sim(p.A,p.t||0);for(const id in ab){const b=ab[id],e=p.b[id],m=AJ[id].m?-1:1;base[id]=b.rotation.clone();if(e)b.rotation.set(b.rotation.x+e[0]*D,b.rotation.y+e[1]*m*D,b.rotation.z+e[2]*m*D);}
   if(ab.Animal)ab.Animal.position.add(new THREE.Vector3(p.side||0,p.lift||0,p.fwd||0));}
  function atc(){const a=A(),b=ab[selJ],r=base[selJ];if(!a||!b||!r)return;const k=keyHere(),m=AJ[selJ].m?-1:1;
   const v=[r1((b.rotation.x-r.x)/D),r1((b.rotation.y-r.y)/D*m),r1((b.rotation.z-r.z)/D*m)];k.p.b[selJ]=v;tcSide(v);}
  const aview=v=>{const d=VIEWS[v]||VIEWS.q,len=Math.max(asz.x,asz.y,asz.z)*2,c=act.clone();cam.position.set(c.x+d[0]*len,c.y+d[1]*len*.6,c.z+d[2]*len);ctl.target.copy(c);ctl.minDistance=len*.15;ctl.maxDistance=len*6;ctl.update();
   for(const b of el.querySelectorAll('#gsViews button'))b.classList.toggle('on',b.dataset.v===v);};
  await who(ids[0]);
  return {apply:aapply,attach,setView:aview,bal:null,bones:ab,dots:ad,tc:atc,who,cur:()=>curId,fill,show:o=>{on=o;grp.visible=o;for(const id in ad)ad[id].visible=o&&!!ab[id];if(o){fill();const a=A();if(a&&a.species&&a.species!==curId)who(a.species);}}};}
 let pA=null;
 RV={show:async r=>{if(r==='person'&&!RS.person){msg2(true);try{RS.person=await(pP||(pP=mkPerson()));}catch(e){msg2('Couldn’t load the people.');pP=null;throw e;}msg2(false);}
  if(r==='animal'&&!RS.animal){msg2('Rounding up the animals…');try{RS.animal=await(pA||(pA=mkAnimal()));}catch(e){msg2('Couldn’t load the animals.');pA=null;throw e;}msg2(false);}
  if(rig!==r)return;for(const k in RS)RS[k].show(k===r);R=RS[r];tc.detach();R.setView('d');attach();const a=A();if(a)apply(full(a,T));}};
 const msg2=v=>{let m=el.querySelector('#gsMsg2');if(!v){if(m)m.remove();return;}if(!m){m=document.createElement('div');m.className='msg';m.id='gsMsg2';view.appendChild(m);}m.textContent=v===true?'Loading the townsfolk…':v;};
 msg.remove();setView('d');attach();if(rig!=='goose')await RV.show(rig);window.__gs={bal:R.bal,full,T:()=>T,set:t=>{T=t;refresh(true);},bones,rest,cam,ctl,apply,poseAt,A,dots,tc};}
const apply=p=>R&&R.apply(p),attach=()=>R&&R.attach(),view=v=>R&&R.setView(v);
let RV=null;
function showRig(){if(!el)return;el.querySelector('#gsWho').hidden=rig==='goose';if(RV)RV.show(rig).catch(e=>console.error(e));}

/* ---------- open / close ---------- */
let initP=null;
function open(id){if(!el)build();el.hidden=false;document.body.classList.add('gs-on');
 if(!Object.keys(anims()).length&&HT.canWrite()){const ds=[];for(const s of STARTERS){const a=starter(s);anims()[a.id]=a;ds.push(a.id);}HT.commit(ds);}
 if(id&&anims()[id]){setRig(rigOf(anims()[id]));cur=id;}el.querySelector('#gsCast').value=rig;T=0;showRig();refresh();
 if(!initP)initP=initView().then(()=>refresh()).catch(e=>{console.error(e);initP=null;});}
function close(){stop();el.hidden=true;document.body.classList.remove('gs-on');HT.onClose();}
window.GooseStudio={open,close,refresh:()=>{if(el&&!el.hidden)refresh();}};
})();

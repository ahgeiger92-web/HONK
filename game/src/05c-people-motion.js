/* =====================================================================
   PEOPLE IN MOTION
   animHuman (05) swings the legs and arms. On top of that the body carries itself: the chest turns against the hips,
   the pelvis rolls, feet go heel to toe, people breathe, and standing people shift their weight from foot to foot.
   Everyone walks their own way (h.style, one of HWALKS) and a mood takes over for a while (h.mood: scared, angry, sad…).
   Reactions are short clips played over whatever they are doing: humanReact(h,'startle'). say() picks one by line kind.
   Poses are degrees per joint, the format the Story Tree's people studio uses:
     Root Chest Neck Head ArmL ElbowL HandL ArmR ElbowR HandR ThighL KneeL FootL ThighR KneeR FootR, and lift.
   L and R are the person's own. x: + bends forward (chest, neck, head nods down), arm/thigh + swings back, elbow/knee
   bend with − / +, foot + points the toe down. y: + turns to their left. z: + tips out to that joint's side (arms out,
   legs apart), for Root/Chest/Neck/Head + tips the top to their left.
   Everything here is added on top and taken off again next frame (h._d), so poses set elsewhere aren't disturbed.
   ===================================================================== */
const HWALK0={cad:1,stride:1,arm:1,bounce:1,lean:3,sway:3,twist:5,head:0,elbow:0,armOut:0,crouch:0,stamp:0,shake:0};
const HWALKS={
 stroll:{},
 calm:{cad:.9,arm:.7,bounce:.7,lean:1,twist:3},
 brisk:{cad:1.18,arm:1.3,lean:7,elbow:25,bounce:.8},
 heavy:{cad:.85,stride:.9,sway:6,twist:3,bounce:1.3,armOut:8,stamp:.5,lean:2},
 bouncy:{bounce:2.4,arm:1.3,cad:1.1,head:-4,sway:4},
 slouch:{lean:13,head:9,arm:.5,bounce:.6,stride:.85,twist:3},
 old:{cad:.75,stride:.65,lean:15,head:-7,arm:.4,bounce:.4,crouch:9,elbow:20,sway:4},
 prim:{arm:.45,lean:-4,head:-6,stride:.85,cad:1.1,twist:1,elbow:12,sway:1},
 swagger:{sway:7,twist:10,arm:1.4,armOut:10,lean:-5,head:-5,cad:.9,bounce:1.4},
 proud:{lean:-6,head:-9,arm:.9,sway:3,twist:4},
 nervous:{cad:1.2,stride:.8,arm:.35,elbow:45,head:7,shake:.35,lean:6,twist:2},
 // moods
 scared:{cad:1.25,stride:1.15,arm:2,armOut:22,lean:17,head:-10,elbow:10,bounce:1.4,shake:.25},
 angry:{lean:12,head:4,arm:1.6,elbow:55,stamp:1,cad:1.1,twist:7},
 annoyed:{lean:8,arm:1.3,elbow:30,stamp:.35,cad:1.08},
 sad:{cad:.8,stride:.75,arm:.3,lean:11,head:19,bounce:.4,twist:2},
 happy:{bounce:1.8,arm:1.25,head:-5,cad:1.05,sway:4},
 sneaky:{crouch:22,lean:20,stride:.8,cad:.8,arm:.35,elbow:60,head:-8}};
// who walks how; everyone else gets one from their looks (stable per person)
const HWALK_ID={gary:'brisk',doris:'old',earl:'old',tyler:'bouncy',todd:'swagger',patrick:'calm',frank:'slouch',barbara:'prim',dale:'proud',hank:'heavy',bixby:'nervous',marcus:'proud',linda:'brisk',priya:'brisk',ed:'heavy'};
const HWALK_ANY=['stroll','stroll','stroll','calm','brisk','heavy','bouncy','slouch','proud'];
// reactions: [t, {Joint:[x,y,z]}, lift]
const HCLIPS={
 startle:[[0,{}],[.09,{Chest:[-10,0,0],Head:[-12,0,0],ArmL:[-35,0,30],ArmR:[-35,0,30],ElbowL:[-70,0,0],ElbowR:[-70,0,0]},.03],[.45,{Chest:[-6,0,0],Head:[-6,0,0],ArmL:[-25,0,15],ArmR:[-25,0,15],ElbowL:[-60,0,0],ElbowR:[-60,0,0]}],[.9,{}]],
 recoil:[[0,{}],[.15,{Chest:[-14,0,0],Head:[-8,0,0],ArmL:[-60,0,10],ArmR:[-60,0,10],ElbowL:[-90,0,0],ElbowR:[-90,0,0],ThighR:[12,0,0]}],[.7,{Chest:[-10,0,0],Head:[-6,0,0],ArmL:[-55,0,10],ArmR:[-55,0,10],ElbowL:[-85,0,0],ElbowR:[-85,0,0]}],[1.1,{}]],
 fist:[[0,{}],[.2,{ArmR:[-150,0,10],ElbowR:[-80,0,0],Chest:[4,-8,0],Head:[4,0,0],ArmL:[0,0,8],ElbowL:[-40,0,0]}],[.35,{ArmR:[-140,0,10],ElbowR:[-55,0,0],Chest:[5,-8,0],Head:[5,0,0],ArmL:[0,0,8],ElbowL:[-40,0,0]}],[.5,{ArmR:[-150,0,10],ElbowR:[-90,0,0],Chest:[4,-8,0],Head:[4,0,0],ArmL:[0,0,8],ElbowL:[-40,0,0]}],[.65,{ArmR:[-140,0,10],ElbowR:[-55,0,0],Chest:[5,-8,0],Head:[5,0,0],ArmL:[0,0,8],ElbowL:[-40,0,0]}],[.8,{ArmR:[-150,0,10],ElbowR:[-85,0,0],Chest:[4,-8,0],Head:[4,0,0],ArmL:[0,0,8],ElbowL:[-40,0,0]}],[1.5,{}]],
 facepalm:[[0,{}],[.35,{ArmR:[-115,0,-28],ElbowR:[-135,0,0],Head:[20,0,0],Chest:[9,0,0]}],[1.3,{ArmR:[-118,0,-28],ElbowR:[-135,0,0],Head:[24,0,4],Chest:[11,0,0]}],[1.8,{}]],
 shrug:[[0,{}],[.3,{ArmL:[-12,0,26],ArmR:[-12,0,26],ElbowL:[-85,0,0],ElbowR:[-85,0,0],Chest:[-3,0,0],Head:[0,0,12]}],[.95,{ArmL:[-12,0,24],ArmR:[-12,0,24],ElbowL:[-80,0,0],ElbowR:[-80,0,0],Chest:[-2,0,0],Head:[0,0,10]}],[1.3,{}]],
 outrage:[[0,{}],[.15,{ArmL:[-160,0,30],ArmR:[-160,0,30],ElbowL:[-20,0,0],ElbowR:[-20,0,0],Chest:[-12,0,0],Head:[-15,0,0]},.05],[.4,{ArmL:[-165,0,28],ArmR:[-165,0,28],ElbowL:[-15,0,0],ElbowR:[-15,0,0],Chest:[-10,0,0],Head:[-12,0,0]}],[.6,{ArmL:[-150,0,34],ArmR:[-150,0,34],ElbowL:[-30,0,0],ElbowR:[-30,0,0],Chest:[-12,0,0],Head:[-15,0,0]}],[1.15,{ArmL:[-155,0,30],ArmR:[-155,0,30],ElbowL:[-25,0,0],ElbowR:[-25,0,0],Chest:[-8,0,0],Head:[-10,0,0]}],[1.6,{}]],
 point:[[0,{}],[.2,{ArmL:[-85,0,5],Chest:[4,12,0],Head:[0,0,0]}],[.4,{ArmL:[-92,0,5],Chest:[6,12,0]}],[.55,{ArmL:[-82,0,5],Chest:[4,12,0]}],[1,{ArmL:[-88,0,5],Chest:[5,12,0]}],[1.4,{}]],
 cower:[[0,{}],[.12,{Chest:[25,0,0],Head:[20,0,0],ArmL:[-100,0,-10],ArmR:[-100,0,-10],ElbowL:[-130,0,0],ElbowR:[-130,0,0],KneeL:[30,0,0],KneeR:[30,0,0],ThighL:[-15,0,0],ThighR:[-15,0,0]},-.05],[.8,{Chest:[22,0,0],Head:[18,0,0],ArmL:[-100,0,-10],ArmR:[-100,0,-10],ElbowL:[-130,0,0],ElbowR:[-130,0,0],KneeL:[28,0,0],KneeR:[28,0,0],ThighL:[-14,0,0],ThighR:[-14,0,0]},-.045],[1.2,{}]],
 laugh:[[0,{}],[.2,{Chest:[-12,0,0],Head:[-18,0,0],ArmL:[-20,0,-15],ArmR:[-20,0,-15],ElbowL:[-70,0,0],ElbowR:[-70,0,0]}],[.4,{Chest:[-6,0,0],Head:[-10,0,0],ArmL:[-20,0,-15],ArmR:[-20,0,-15],ElbowL:[-70,0,0],ElbowR:[-70,0,0]}],[.6,{Chest:[-12,0,0],Head:[-18,0,0],ArmL:[-20,0,-15],ArmR:[-20,0,-15],ElbowL:[-70,0,0],ElbowR:[-70,0,0]}],[1,{Chest:[16,0,0],Head:[10,0,0],ArmL:[-25,0,-15],ArmR:[-25,0,-15],ElbowL:[-75,0,0],ElbowR:[-75,0,0]}],[1.6,{}]],
 cheer:[[0,{}],[.15,{ArmL:[-170,0,22],ArmR:[-170,0,22],ElbowL:[-10,0,0],ElbowR:[-10,0,0],Head:[-10,0,0]},.12],[.35,{ArmL:[-165,0,22],ArmR:[-165,0,22],KneeL:[25,0,0],KneeR:[25,0,0],ThighL:[-12,0,0],ThighR:[-12,0,0]},-.03],[.55,{ArmL:[-170,0,22],ArmR:[-170,0,22],Head:[-10,0,0]},.12],[.75,{ArmL:[-165,0,22],ArmR:[-165,0,22],KneeL:[25,0,0],KneeR:[25,0,0],ThighL:[-12,0,0],ThighR:[-12,0,0]},-.03],[1.4,{}]],
 sigh:[[0,{}],[.8,{Chest:[16,0,0],Head:[22,0,0],ArmL:[8,0,-3],ArmR:[8,0,-3]},-.02],[1.6,{Chest:[17,0,0],Head:[25,0,6],ArmL:[8,0,-3],ArmR:[8,0,-3]},-.02],[2.2,{}]],
 ouch:[[0,{}],[.1,{ThighR:[-50,0,0],KneeR:[95,0,0],ArmL:[-30,0,25],ArmR:[-55,0,-10],ElbowR:[-40,0,0],Chest:[20,0,0],Head:[10,0,0]},.1],[.35,{ThighR:[-48,0,0],KneeR:[95,0,0],ArmL:[-30,0,25],ArmR:[-55,0,-10],ElbowR:[-40,0,0],Chest:[20,0,0],Head:[10,0,0]}],[.55,{ThighR:[-50,0,0],KneeR:[95,0,0],ArmL:[-30,0,25],ArmR:[-55,0,-10],ElbowR:[-40,0,0],Chest:[18,0,0],Head:[8,0,0]},.08],[.8,{ThighR:[-45,0,0],KneeR:[90,0,0],ArmL:[-20,0,20],ArmR:[-55,0,-10],ElbowR:[-40,0,0],Chest:[16,0,0],Head:[8,0,0]}],[1.4,{}]],
 fistpump:[[0,{}],[.2,{ArmR:[-40,0,5],ElbowR:[-120,0,0],Chest:[6,10,0]}],[.4,{ArmR:[-25,0,5],ElbowR:[-130,0,0],Chest:[10,-6,0],KneeL:[15,0,0],ThighL:[-10,0,0]},-.02],[.9,{ArmR:[-28,0,5],ElbowR:[-128,0,0],Chest:[8,-4,0]}],[1.2,{}]],
 wave:[[0,{}],[.25,{ArmL:[-20,0,140],ElbowL:[-30,0,0],Head:[0,0,-5]}],[.45,{ArmL:[-20,0,118],ElbowL:[-35,0,0],Head:[0,0,-5]}],[.65,{ArmL:[-20,0,148],ElbowL:[-30,0,0],Head:[0,0,-5]}],[.85,{ArmL:[-20,0,118],ElbowL:[-35,0,0],Head:[0,0,-5]}],[1.05,{ArmL:[-20,0,148],ElbowL:[-30,0,0],Head:[0,0,-5]}],[1.4,{ArmL:[-20,0,130],ElbowL:[-30,0,0]}],[1.8,{}]],
 stomp:[[0,{}],[.15,{ThighR:[-40,0,0],KneeR:[60,0,0],Chest:[-4,0,0],ArmL:[0,0,15],ArmR:[0,0,15],ElbowL:[-90,0,0],ElbowR:[-90,0,0]}],[.28,{Chest:[10,0,0],Head:[8,0,0],ArmL:[0,0,15],ArmR:[0,0,15],ElbowL:[-95,0,0],ElbowR:[-95,0,0]},-.03],[.7,{Chest:[8,0,0],Head:[6,0,0],ArmL:[0,0,12],ArmR:[0,0,12],ElbowL:[-90,0,0],ElbowR:[-90,0,0]}],[1,{}]],
 lookaround:[[0,{}],[.4,{Neck:[0,38,0],Head:[0,0,0],Chest:[0,12,0]}],[1,{Neck:[0,-38,0],Chest:[0,-12,0]}],[1.5,{Neck:[0,-34,0],Head:[6,0,0],Chest:[0,-10,0]}],[2,{}]]};
// line kind → reaction (and a mood that stays for a while)
const HSAY={first:'wave',honk:'startle',hiss:'recoil',annoyed:'fist',stolen:'outrage',dog:'outrage',peck:'ouch',caught:'fistpump',giveup:['sigh','sad',12],again:'facepalm',lost:'lookaround',block:'point',escort:'point',mullet:'laugh',duet:'cheer',bell:'facepalm',rails:['stomp','angry',8],film:'point'};
const HD=Math.PI/180;
function humanStyle(h){if(h.style)return h.style;const k=Math.floor(((h.ph||0)*977)%HWALK_ANY.length);return h.style=HWALK_ANY[Math.abs(k)];}
function humanReact(h,name,mood,moodT){if(!h||!HCLIPS[name]||h.react&&h.react.n===name&&h.react.t<.4)return;const c=HCLIPS[name];h.react={n:name,c,t:0,len:c[c.length-1][0]};if(mood){h.mood=mood;h.moodT=moodT||8;}}
function humanSay(e,k){const r=HSAY[k];if(!r||!e||!e.h||!e.h.chest||e.rag)return;if(Array.isArray(r))humanReact(e.h,r[0],r[1],r[2]);else humanReact(e.h,r);}
// take last frame's additions off (call before animHuman's own pose)
function humanNpcMood(n){const h=n.h;if(!h||!h.chest)return;if(!h.style)h.style=HWALK_ID[n.id]||humanStyle(h);if(h.moodT>0)return;
 h.mood=n.state==='flee'?'scared':n.state==='chase'?'angry':n.state==='escort'||n.annoy>(n.tol||4)*.5?'annoyed':null;}
function humanUndo(h){const d=h._d;if(!d)return;for(let i=0;i<d.length;i+=3)d[i][d[i+1]]-=d[i+2];d.length=0;}
function hClip(c,t,out){let i=1;while(i<c.length-1&&c[i][0]<t)i++;const a=c[i-1],b=c[i],f0=Math.min(1,Math.max(0,(t-a[0])/Math.max(1e-6,b[0]-a[0]))),f=f0*f0*(3-2*f0);
 const ks=new Set([...Object.keys(a[1]),...Object.keys(b[1])]);for(const k of ks){const x=a[1][k]||[0,0,0],y=b[1][k]||[0,0,0],o=out[k]||(out[k]=[0,0,0]);for(let j=0;j<3;j++)o[j]+=x[j]+(y[j]-x[j])*f;}
 out.lift=(out.lift||0)+(a[2]||0)+((b[2]||0)-(a[2]||0))*f;}
function humanLife(h,dt,mode,spd,t){if(!h.chest||h.g&&h.g._far)return;const d=h._d||(h._d=[]),L=h.legs,A=h.arms;
 const add=(o,c,v)=>{if(!v)return;o[c]+=v;d.push(o,c,v);},R=(o,c,v)=>add(o.rotation,c,v);
 // the walk: personal style, a mood over it; blended so a change of heart doesn't snap
 if(h.moodT>0){h.moodT-=dt;if(h.moodT<=0)h.mood=null;}
 const tgt={...HWALK0,...HWALKS[humanStyle(h)],...(h.mood&&HWALKS[h.mood]||{})},W=h._w||(h._w={...tgt}),bl=Math.min(1,dt*3);for(const k in tgt)W[k]+=(tgt[k]-W[k])*bl;
 const sit=mode==='sit'||mode==='sitwatch',slip=mode==='slip',walk=mode==='walk'&&spd>.15,k=walk?Math.min(1,spd/1.2):0,st=sit||slip?0:1;
 if(walk)h.ph+=dt*spd*4.4*(W.cad-1);
 const s=Math.sin(h.ph),c=Math.cos(h.ph),br=Math.sin(t*1.7+h.ph*3);
 if(walk){for(const l of L){l.hip.rotation.x*=W.stride;l.knee.rotation.x=.04+(l.knee.rotation.x-.04)*W.stride;}for(const a of A){a.sh.rotation.x*=W.arm;}
  R(A[0].sh,'z',-W.armOut*HD*k);R(A[1].sh,'z',W.armOut*HD*k);R(A[0].el,'x',-W.elbow*HD*k);R(A[1].el,'x',-W.elbow*HD*k);
  add(h.root.position,'y',.035*k*(W.bounce-1)*Math.abs(c)-W.stamp*.025*k*Math.pow(Math.abs(s),10));}
 // stance: the body leans, the head carries, a crouch bends the knees (the hips drop to keep the feet down)
 if(st){const lean=W.lean*(walk?1:.6),cr=W.crouch*HD*(walk?1:.7);R(h.chest,'x',(lean+br*.9)*HD);R(h.neck,'x',-lean*.5*HD);R(h.head,'x',(W.head*(walk?1:.7)-lean*.15)*HD);
  if(cr){for(const l of L){R(l.hip,'x',-cr*.5);R(l.knee,'x',cr);}add(h.root.position,'y',-.9*(1-Math.cos(cr/2)));R(h.chest,'x',cr*.4);}
  if(W.shake)R(h.chest,'z',W.shake*.02*Math.sin(t*31+h.ph));
  for(const a of A)R(a.sh,'z',(a===A[0]?-1:1)*br*.012);}
 if(walk){// hips turn with the legs, the chest turns back; the pelvis rolls over the standing leg
  R(h.root,'y',s*W.twist*.5*HD*k);R(h.chest,'y',-s*W.twist*HD*k);R(h.neck,'y',s*W.twist*.45*HD*k);
  R(h.root,'z',c*W.sway*.5*HD*k);R(h.chest,'z',-c*W.sway*.7*HD*k);}
 else if(st&&!h.stiffLegs){// standing: the weight drifts onto one foot, the other knee eases, the shoulders tip the other way
  const w=Math.sin(t*.42+h.ph*1.7)*.8+Math.sin(t*.17+h.ph)*.4,ws=Math.max(-1,Math.min(1,w));
  add(h.root.position,'x',.022*ws);R(h.root,'z',.03*ws);for(const l of L)R(l.hip,'z',-.03*ws-.022*ws/.9);
  const free=ws>0?L[0]:L[1],fw=Math.abs(ws);R(free.knee,'x',.2*fw);R(free.hip,'x',-.09*fw);R(h.chest,'z',-.045*ws);R(h.neck,'z',.02*ws);}
 // reaction clip over everything
 if(h.react){const r=h.react;r.t+=dt;if(r.t>=r.len)h.react=null;else{const P={};hClip(r.c,r.t,P);const e=1;/* clips start and end at rest, so they ease in and out by themselves */
  const J={Root:[h.root,1],Chest:[h.chest,1],Neck:[h.neck,1],Head:[h.head,1],ArmL:[A[1].sh,1],ElbowL:[A[1].el,1],HandL:[A[1].hand,1],ArmR:[A[0].sh,-1],ElbowR:[A[0].el,-1],HandR:[A[0].hand,-1],
   ThighL:[L[1].hip,1],KneeL:[L[1].knee,1],FootL:[L[1].foot,1],ThighR:[L[0].hip,-1],KneeR:[L[0].knee,-1],FootR:[L[0].foot,-1]};
  for(const n in P){const j=J[n];if(!j)continue;let v=P[n];if(n==='Head'){R(h.neck,'y',v[1]*HD*e);v=[v[0],0,v[2]];}if(n==='Chest'&&h.stiffSpine){R(h.root,'y',v[1]*HD*e);continue;}
   R(j[0],'x',v[0]*HD*e);R(j[0],'y',v[1]*j[1]*HD*e);R(j[0],'z',v[2]*j[1]*HD*e);}
  add(h.root.position,'y',(P.lift||0)*e);}}
 if(h.stiffSpine){const cx=h.chest.rotation.x,cy=h.chest.rotation.y,cz=h.chest.rotation.z;R(h.chest,'x',-cx);R(h.chest,'y',-cy);R(h.chest,'z',-cz);}
 // feet: flat on the ground under a standing leg; heel strike in front, toe-off behind
 if(!sit&&!slip)for(const l of L){const hx=l.hip.rotation.x,kx=l.knee.rotation.x,rx=h.root.rotation.x;let f=-(hx+kx+rx);
  if(walk)f+=(-.35*Math.max(0,-hx)+.7*Math.max(0,hx-.12))*k;R(l.foot,'x',f);R(l.foot,'z',-(l.hip.rotation.z+h.root.rotation.z));}
 else if(sit)for(const l of L)R(l.foot,'x',-(l.hip.rotation.x+l.knee.rotation.x)*.7);}

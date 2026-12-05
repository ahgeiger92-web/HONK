/* game/src/15b-animal-motion.js, wrapped for the studio by tools/story-tree/export-animals.mjs. Don't edit: edit the game's file and re-export. */
window.ANIMAL_MOTION=(function(){const G={t:0},camera={position:{x:0,y:0,z:0}};
/* =====================================================================
   ANIMALS IN MOTION
   critterAnim(m,dt,speed,{mood,fly}) poses a critter() rig (15) every frame; it owns its legs, body, neck, tail, ears and wings.
   Four-legged animals walk in four beats (hind, fore, hind, fore), trot in diagonal pairs and bound when they run (small ones
   hop: both hind feet, then both front). Knees fold on the swing, the body bobs and rolls, the head stays level, the tail swings
   against the hips. Birds waddle, and pigeons, chickens and crows hold their heads still and then jerk them forward.
   Standing still they breathe and have habits: sniff, look round, scratch an ear, flick an ear, swish a tail; birds peck and preen.
   mood (or m.mood): scared (tail tucked, ears flat, low), angry (head low, ears back, tail stiff), happy (tail up and wagging),
   curious (ears up, head up and tilted), sad (head and tail down). Reactions: critterReact(m,'startle'|'happy'|'angry').
   Any critter that nobody animates this frame still breathes and fidgets (critterTick, from update()).
   ===================================================================== */
const CRITS=new Set();
const AGAIT={walk:[.25,.75,0,.5],trot:[0,.5,.5,0],bound:[.5,.56,0,.06]};// legs: front right, front left, hind right, hind left
const AMOOD={scared:{tail:-.9,ear:-.9,head:.25,crouch:.35,wag:0},angry:{tail:.15,ear:-.7,head:.35,crouch:.15,wag:0,lash:1},happy:{tail:.55,ear:.15,head:-.12,crouch:0,wag:1},
 curious:{tail:.25,ear:.3,head:-.2,crouch:0,wag:.3,tilt:1},sad:{tail:-.5,ear:-.35,head:.4,crouch:.1,wag:0},calm:{tail:0,ear:0,head:0,crouch:0,wag:0}};
const HEADBOB=new Set(['pigeon','chicken','crow']);
function critterReact(m,k){if(m&&m.body)m.react={k,t:0};}
function critterAnim(m,dt,spd,o){if(!m||!m.body)return;CRITS.add(m);m._t=G.t;const sp=m.sp||{},S=m.g.scale.x||1,t=G.t+m.seed*30,mood=AMOOD[(o&&o.mood)||m.mood||'calm']||AMOOD.calm;
 const Mo=m._mo||(m._mo={...AMOOD.calm});for(const k in Mo)Mo[k]+=((mood[k]||0)-Mo[k])*Math.min(1,dt*5);// moods ease in
 const v=Math.max(0,spd||0)/S,W=Math.min(1,v/.35),fly=o&&o.fly;
 const L=m.legs,B=m.body,N=m.neck,R0=m.rest;let by=0,bx=0,bz=0,byaw=0,nx=0,ny=0,nz=0,tx=0,ty=0;
 // the gait: a cycle covers about one body-and-a-half of ground
 const cyc=m.kind==='bird'?.32:m.kind==='shell'?.5:.55;m.ph+=dt*Math.min(v/cyc,7)*Math.PI*2;const ph=m.ph;
 // idle habits
 if(W<.15&&!fly){m.idleT=(m.idleT??Math.random()*4)-dt;if(m.idleT<=0&&!m.act){const opts=m.kind==='bird'?['peck','preen','look','look']:m.kind==='shell'?['look','tuck']:['sniff','look','look','scratch','flick','sniff'];m.act={k:opts[Math.floor(Math.random()*opts.length)],t:0,len:1+Math.random()*1.6};}}
 else m.act=null;
 const A=m.act;if(A){A.t+=dt;if(A.t>A.len){m.act=null;m.idleT=2+Math.random()*5;}}
 const ae=A?Math.sin(Math.PI*Math.min(1,A.t/A.len)):0;
 N.position.z=R0.neck.z;
 if(m.kind==='quad'||m.kind==='shell'){const gait=m.kind==='shell'||v<1.8?'walk':v<4||S>1.6?'trot':'bound',off=AGAIT[gait],duty=gait==='walk'?.62:gait==='trot'?.5:.4,amp=(gait==='bound'?.75:Math.min(.55,.28+v*.08))*W;
  L.forEach((l,i)=>{const p=((ph/(2*Math.PI)+off[i])%1+1)%1;let a,f=0;
   if(p<duty){a=-amp+2*amp*p/duty;}else{const q=(p-duty)/(1-duty);a=amp-2*amp*(q*q*(3-2*q));f=Math.sin(Math.PI*q)*(i<2?1.2:.8)*W;}
   l.rotation.x=a-Mo.crouch*(i<2?.2:-.25);const lo=l.userData.lo;if(lo)lo.rotation.x=f+Mo.crouch*(i<2?.3:-.45);l.rotation.z=0;});
  if(gait==='bound'){bx=Math.sin(ph)*.18*W;by=Math.max(0,Math.sin(ph))*.07*W;}else{by=Math.cos(ph*2)*(gait==='trot'?.012:.008)*W;bz=Math.sin(ph)*.035*W;}
  byaw=Math.sin(ph)*.05*W;nx=-bx*.8+Math.cos(ph*2)*.03*W;ty=-Math.sin(ph)*.3*W;
  by-=Mo.crouch*.06;
  if(A){if(A.k==='sniff'){nx+=.55*ae+Math.sin(t*22)*.04*ae;ny+=Math.sin(A.t*2)*.25*ae;}if(A.k==='look')ny+=(m.seed>.5?1:-1)*.8*ae*Math.sign(Math.sin(A.t*1.3)+.3);
   if(A.k==='scratch'&&L[3]&&m.kind==='quad'){const k=Math.min(1,ae*1.6);L[3].rotation.x=-.9*k;if(L[3].userData.lo)L[3].userData.lo.rotation.x=-1.2*k+Math.sin(t*34)*.35*k;ny+=.5*k;nz+=.3*k;bz+=.08*k;}
   if(A.k==='tuck'&&m.kind==='shell')N.position.z=R0.neck.z-.1*ae;}}
 else{// birds: legs alternate, the body rolls over the standing foot
  const flat=/duck|penguin/.test(m.spn||'')||sp.bill===0xf2b134&&!sp.hook;
  L.forEach((l,i)=>{const p=Math.sin(ph+(i?Math.PI:0));l.rotation.x=p*.55*W;const lo=l.userData.lo;if(lo)lo.rotation.x=Math.max(0,Math.cos(ph+(i?Math.PI:0)))*.7*W;});
  bz=Math.sin(ph)*(flat?.16:.07)*W;by=Math.abs(Math.cos(ph))*.015*W;byaw=Math.sin(ph)*.06*W;
  if(HEADBOB.has(m.spn)&&W>.2){const h=((ph/Math.PI)%1+1)%1;N.position.z=R0.neck.z+(.06*(h<.25?h/.25:1-(h-.25)/.75)-.03)*W;}else N.position.z=R0.neck.z;
  if(A){if(A.k==='peck'){nx+=.9*Math.max(0,Math.sin(A.t*9))*ae;}if(A.k==='preen'){ny+=1.5*ae*(m.seed>.5?1:-1);nx+=.4*ae;}if(A.k==='look')ny+=.9*ae*Math.sin(A.t*2.2+m.seed*5);}
  for(const w of m.wings){const s=w.userData.s;w.rotation.z=fly?s*(.4+Math.sin(t*26)*.9):s*(Mo.crouch*.35+(A&&A.k==='preen'?.25*ae:0));w.rotation.x=fly?-.2:0;}
  if(fly){L.forEach(l=>{l.rotation.x=.9;if(l.userData.lo)l.userData.lo.rotation.x=1.2;});}}
 // breathing, mood, reactions
 const br=Math.sin(t*(Mo.crouch>.2?6:2.2));by+=br*.004;bx+=br*.012;nx+=Mo.head;
 if(Mo.tilt>.3&&W<.2)nz+=Math.sin(t*.7)*.3*Mo.tilt;
 let rj=0;if(m.react){const r=m.react;r.t+=dt;const len=r.k==='startle'?.6:1.1;if(r.t>len)m.react=null;else{const e=Math.sin(Math.PI*r.t/len);
  if(r.k==='startle'){rj=Math.max(0,Math.sin(Math.PI*Math.min(1,r.t/.35)))*.12;nx-=.3*e;}if(r.k==='happy'){rj=Math.abs(Math.sin(r.t*12))*.05*e;}if(r.k==='angry'){nx+=.3*e;bx+=.12*e;}}}
 B.position.set(R0.body.x,R0.body.y+by+rj,R0.body.z);B.rotation.set(bx,byaw,bz);
 N.position.y=R0.neck.y+by+rj;N.rotation.set(nx,ny,nz);
 // tail: mood sets where it's held, the gait swings it, a happy dog wags, an angry cat lashes
 if(m.tail){const T=m.tail,wag=Mo.wag*Math.sin(t*(13+Mo.wag*4))*.7+(Mo.lash||0)*Math.sin(t*3.2)*.6+Math.sin(t*1.1)*.08;T.rotation.set(Mo.tail+(m.react&&m.react.k==='startle'?.5:0),ty+wag,0);const t2=T.userData.t2;if(t2)t2.rotation.set(Mo.tail*.4,(ty+wag)*.6+Math.sin(t*1.7)*.06,0);}
 // ears: flat when scared or angry, up when curious; a flick now and then
 for(const e of m.ears){const s=e.userData.s,fl=A&&A.k==='flick'&&(m.seed>.5?s>0:s<0)?Math.sin(A.t*30)*.35*ae:0;e.rotation.x=-Mo.ear*.9;e.rotation.z=e.userData.z0-s*Mo.ear*.25+fl;}}
// anything nobody animated this frame, and is near the camera, still breathes and fidgets
function critterTick(dt){const cp=camera.position;for(const m of CRITS){if(m._t===G.t||!m.g.visible||m.g._far||!m.g.parent)continue;const p=m.g.position;if(Math.abs(p.x-cp.x)+Math.abs(p.z-cp.z)>60)continue;critterAnim(m,dt,0);}}

return {critterAnim,critterReact,AMOOD,G};})();

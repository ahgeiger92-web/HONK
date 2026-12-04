/* =====================================================================
   THE GOOSE MOVES LIKE SOMEONE · a layer on top of the clips.
   Wings: folded flat along the back, or flared wide in a tenth of a
   second, every flight feather fanning out (flying, gliding, G to show
   off, hissing, running). Body: a waddle that rocks over the feet, a
   head that bobs with each step, a puff-up before a hiss, a proud strut
   for a while after any crime, and a few things a goose does when it
   thinks nobody is watching: a smug pose, a full wing display, a tail
   waggle, a slow judgmental nod at whoever is closest.
   ===================================================================== */
const GAN={tw:0,k:0,raise:0,fan:0,bend:0,sweep:0,ph:0,puff:1,fid:null,fidT:0,nextFid:8,proud:0,roll:0};
// rotate a bone about an axis given in goose space (as the bone's parent sat at bind pose)
const GANQ={};function ganRot(name,ax,ay,az,ang){const b=GLB.bones&&GLB.bones[name];if(!b||!ang||!GFIG.JM||!b.parent)return;
 let q=GANQ[name];if(!q){const pn=b.parent.name;let pq=new THREE.Quaternion();try{new THREE.Matrix4().copy(GFIG.JM(pn)).decompose(new THREE.Vector3(),pq,new THREE.Vector3());}catch(e){}q=GANQ[name]=pq;}
 ganTouch(b);const ax3=new THREE.Vector3(ax,ay,az).applyQuaternion(q.clone().invert()).normalize();b.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax3,ang));}
{const _c=chaos;chaos=function(pts){if(pts>=6&&!G.prison)G.proudT=G.t+10;return _c.apply(this,arguments);};}
// a bone no clip animates keeps whatever we did last frame, so put it back before adding this frame's offsets
const GANT=new Map();function ganBegin(){for(const [b,o] of GANT){if(b.quaternion.equals(o.post))b.quaternion.copy(o.pre);}GANT.clear();}
function ganTouch(b){if(!GANT.has(b))GANT.set(b,{pre:b.quaternion.clone(),post:null});}
function ganEnd(){for(const [b,o] of GANT)o.post=b.quaternion.clone();}
DET.anim.push(dt=>{const g=goose;if(!GLB.ok||!GFIG.wings||!GLB.bones||g.rag)return;ganBegin();try{ganFrame(dt,g);}finally{ganEnd();}});
function ganFrame(dt,g){const A=GAN,spd=Math.abs(g.speed),moving=spd>.25&&!g.air&&!g.swim;
 // --- fidgets, when standing about
 if(!moving&&!g.air&&!g.idle&&!g.peckT&&!g.honkT&&!g.hissT&&!g.sit&&!g.sleep&&!DRV.car&&!G.dlg){A.idleT=(A.idleT||0)+dt;if(!A.fid&&A.idleT>A.nextFid){A.fid=pick(['smug','wingshow','tailwag','nod','smug','wingshow']);A.fidT=0;A.idleT=0;A.nextFid=rand(7,14);
   if(A.fid==='wingshow')sNoise(g.pos,{len:.35,type:'bandpass',f:500,vol:.12,a:.02});}}else{A.idleT=0;if(A.fid&&(moving||g.air||g.peckT||g.honkT||g.hissT))A.fid=null;}
 if(A.fid){A.fidT+=dt;if(A.fidT>({smug:3.2,wingshow:2.4,tailwag:1.2,nod:1.8}[A.fid]))A.fid=null;}
 const fid=A.fid,ft=A.fidT;
 // --- what the wings should be doing
 let k=0,raise=0,fan=1,bend=0,sweep=0,rate=16,tw=0;
 const flap=g.flapT>0||(g.air&&!g.swim&&g.vy>-1.5),glide=g.air&&!flap&&!g.swim,show=keys.KeyG&&!G.paused&&!DRV.car;
 if(flap){A.ph+=dt*(g.jet?13:16);k=1;raise=.3+.85*Math.sin(A.ph);bend=-.35*Math.max(0,-Math.cos(A.ph));fan=.75+.25*Math.max(0,Math.sin(A.ph));sweep=-.12*Math.cos(A.ph);tw=.55*Math.max(0,Math.cos(A.ph));rate=26;}
 else if(glide){k=1;raise=.12+Math.sin(G.t*3)*.04;bend=-.08;sweep=-.05;rate=20;}
 else if(show){k=1;raise=.75+Math.sin(G.t*5)*.05;sweep=-.25;bend=.18;tw=1.05;rate=22;}
 else if(g.hissT>0){k=.78;raise=.42;sweep=-.55;bend=-.25;fan=.7;tw=.5;rate=22;}
 else if(fid==='wingshow'){const t=ft;const o=t<.25?t/.25:t<1.9?1:Math.max(0,1-(t-1.9)/.4);k=o;raise=.8+(t>1.4&&t<1.9?Math.sin((t-1.4)*25)*.35:0);sweep=-.22;bend=.2;tw=1.05;rate=20;}
 else if(g.idle==='stretch'){k=.95;raise=.95;sweep=-.15;bend=.25;tw=.9;rate=14;}
 else if(g.idle==='shake'){k=.3;raise=.2+Math.sin(G.t*40)*.15;fan=.4;}
 else if(g.honkT>0){k=.22;raise=.15;fan=.4;}
 else if(spd>4.2&&!g.swim){k=.24;raise=.08+Math.sin(G.t*12)*.05;fan=.35;}
 else if(g.swim){k=0;}
 const r=1-Math.exp(-(k>A.k?rate:9)*dt);A.k+=(k-A.k)*r;A.raise+=(raise-A.raise)*Math.min(1,dt*(flap?30:12));A.fan+=(fan-A.fan)*Math.min(1,dt*14);A.bend+=(bend-A.bend)*Math.min(1,dt*14);A.sweep+=(sweep-A.sweep)*Math.min(1,dt*12);A.tw+=(tw-A.tw)*Math.min(1,dt*14);
 gooseWingPose(GFIG.wings,A.k,A.raise,A.fan,A.bend,A.sweep,A.tw);
 // --- the walk: rock over each foot, bob the head
 let ph=0;const cur=GLB.cur&&GLB.actions[GLB.cur];if(cur&&(GLB.cur==='Walk'||GLB.cur==='Run')){const d=cur.getClip().duration||1;ph=cur.time/d*Math.PI*2;}
 const wk=moving?Math.min(1,spd/2.2):0;A.roll+=(Math.sin(ph)*.11*wk-A.roll)*Math.min(1,dt*12);
 ganRot('Body',0,0,1,A.roll);ganRot('Body',0,1,0,Math.sin(ph)*.06*wk);
 if(moving){ganRot('Neck',1,0,0,Math.sin(ph*2)*.07*wk);ganRot('Head',1,0,0,-Math.sin(ph*2)*.07*wk);}
 // --- proud after a crime: chest out, head high, a bit of a strut
 const proud=(G.proudT||0)>G.t&&!g.hissT&&!g.air;A.proud+=((proud?1:0)-A.proud)*Math.min(1,dt*3);
 if(A.proud>.01){const p=A.proud;ganRot('Body',1,0,0,-.13*p);ganRot('Neck',1,0,0,-.12*p);ganRot('Head',1,0,0,.1*p);ganRot('Head',0,0,1,Math.sin(G.t*1.3)*.08*p);if(moving)ganRot('Body',0,0,1,Math.sin(ph)*.06*p);}
 // --- hiss: puff up, neck low and forward like a snake
 const hiss=g.hissT>0;A.puff+=((hiss?1.12:fid==='smug'?1.05:1)-A.puff)*Math.min(1,dt*10);GLB.bones.Body.scale.setScalar(A.puff);
 if(hiss){ganRot('Neck',1,0,0,.55);ganRot('NeckUpper',1,0,0,-.35);ganRot('Head',1,0,0,-.25);}
 // --- fidgets
 if(fid==='smug'){const e=Math.min(1,ft*3,(3.2-ft)*3);ganRot('Body',1,0,0,-.12*e);ganRot('Neck',1,0,0,-.18*e);ganRot('Head',1,0,0,-.18*e);ganRot('Head',0,1,0,Math.sin(ft*1.6)*.5*e);ganRot('Head',0,0,1,.15*e);}
 else if(fid==='tailwag'&&GLB.bones.Tail){ganRot('Tail',0,1,0,Math.sin(ft*34)*.35*Math.min(1,(1.2-ft)*4));ganRot('Body',0,1,0,Math.sin(ft*34)*.04);}
 else if(fid==='nod'){let best=null,bd=10;for(const n of NPCS){if(n.active===false)continue;const d=dist(n.pos,g.pos);if(d<bd){bd=d;best=n;}}const e=Math.min(1,ft*4,(1.8-ft)*4);
  if(best){const rel=angD(g.h,Math.atan2(best.pos.x-g.pos.x,best.pos.z-g.pos.z));ganRot('Head',0,1,0,clamp(rel,-1.2,1.2)*.6*e);}ganRot('Head',1,0,0,(ft>.6&&ft<1.2?Math.sin((ft-.6)*Math.PI/.6)*.45:0)*e);}
 else if(fid==='wingshow'){ganRot('Body',1,0,0,-.1*Math.min(1,ft*4));ganRot('Neck',1,0,0,-.15*Math.min(1,ft*4));}
 if(show||(flap&&!g.air)){ganRot('Body',1,0,0,-.12);}}

/* wings wear the jacket too: a body garment tints the flight feathers to match */
const GARMWING={jumpsuit:0xf07a1a,trenchcoat:0xa88a58,leatherjacket:0x2a2a2e,hoodie:0x6b6f78,tuxedo:0x222226,hawaiian:0x1f8aa8};
{const _a=applyLook;applyLook=function(){_a.apply(this,arguments);if(!GFIG.wings)return;const id=Object.keys(GARMWING).find(k=>SAVE.equip[k]);if(!id)return;for(const m of GFIG.wings.mats)m.color.copy(col(GARMWING[id]));};}

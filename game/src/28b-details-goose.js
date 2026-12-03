/* ---------- little details, part 1: the goose ----------
   DET is the hub every "details" file hangs off: each pushes functions into DET.tick / honk / hurt / step / anim,
   and the existing systems call detTick, detHonk, detHurt, detStep and detPostAnim (one line each).
   This file: footprints in mud and snow (and wet feet), shaking off water on people, feathers that fall when you're
   hurt and stay, honks that echo indoors, honk ripples on water, sneezing in flower beds, dozing off standing up,
   ducks that come over when you're holding bread, and a reflection in the water (and the first time, a hiss at it). */
const DET={tick:[],honk:[],hurt:[],step:[],anim:[],slow:[],chaos:[],peck:[],peckNPC:[],npc:[],slowT:0};
function detPeck(){for(const f of DET.peck)if(f())return true;return false;}
function detChaos(pts,text,pos,wit){for(const f of DET.chaos)f(pts,text,pos,wit);}
if(!SAVE.det)SAVE.det={};
function detTick(dt){if(!G.started)return;for(const f of DET.tick)f(dt);DET.slowT-=dt;if(DET.slowT<=0){DET.slowT=.5;for(const f of DET.slow)f();}}
function detHonk(power){for(const f of DET.honk)f(power);}
function detHurt(amt,why){for(const f of DET.hurt)f(amt,why);}
function detStep(side,spd){for(const f of DET.step)f(side,spd);}
function detPostAnim(dt){for(const f of DET.anim)f(dt);}
const GOOSEBUB={name:'',pos:goose.pos,h2:1.15,sayCD:0,bubbleT:0,isFriend:true};
function gooseThink(t){GOOSEBUB.sayCD=0;sayText(GOOSEBUB,t,true);}
const outdoors=()=>!INSIDE&&!G.prison&&!DRV.car;

// --- footprints: snow, mud, and wet feet after a swim (reuses the paint-print ring buffer)
DET.wetFeet=0;
DET.step.push(()=>{const g=goose;if(!outdoors()||g.swim||g.pos.y>.35||g.paint)return;const paved=onRoad(g.pos.x,g.pos.z)||onWalk(g.pos.x,g.pos.z);
 let c=null;if(WX.cover>.25)c=0xc4ccd6;else if(DET.wetFeet>0)c=paved?0x5e646c:0x4a3a28;else if(WX.wet>.45&&!paved)c=0x4a3a28;if(c===null)return;
 const f=fwd();g.prS=-(g.prS||1);addPrint(g.pos.x+f.z*.1*g.prS,g.pos.z-f.x*.1*g.prS,g.h,c);});

// --- shaking off: leaving the water, the goose shakes, and anyone close gets wet
DET.tick.push(dt=>{const g=goose;DET.wetFeet=Math.max(0,DET.wetFeet-dt);
 if(DET.wasSwim&&!g.swim&&outdoors()){DET.wetFeet=14;DET.shakeT=.7;}DET.wasSwim=g.swim;
 if(DET.shakeT>0){DET.shakeT-=dt;if(DET.shakeT<=0&&!g.swim&&Math.abs(g.speed)<2.5){g.idle='shake';g.idleT2=1.2;puff(g.pos,2);sNoise(g.pos,{len:.35,type:'highpass',f:3000,vol:.18,a:.01});
  for(const n of NPCS){if(n.active===false||n.state==='hurt')continue;if(dist(n.pos,g.pos)<2.8){sayText(n,pick(['Hey! HEY.','I just got this dry-cleaned.','Why is it raining on just me?','Ugh. Pond water.','Was that necessary?']),true);n.annoy+=.5;}}}}});

// --- feathers: getting hurt knocks a few loose; they float down and stay where they land
const FALLF=[];const featherGeo=new THREE.PlaneGeometry(.06,.2);featherGeo.translate(0,.1,0);
function dropFeathers(n){const c=featherM.color;
 for(let i=0;i<n;i++){let f;if(FALLF.length>=60){f=FALLF.shift();}else{f={m:mesh(featherGeo,new THREE.MeshStandardMaterial({color:c.clone(),side:THREE.DoubleSide,roughness:.9}),0,0,0,scene,false)};}
  f.m.material.color.copy(c);f.m.visible=true;f.x=goose.pos.x+rand(-.3,.3);f.z=goose.pos.z+rand(-.3,.3);f.y=goose.pos.y+rand(.5,.9);f.vx=rand(-.6,.6);f.vz=rand(-.6,.6);f.ph=rand(0,6);f.rest=false;f.where=INSIDE?INSIDE.id:G.prison?'prison':'town';FALLF.push(f);}}
DET.hurt.push(amt=>{if(amt<12||G.t<(DET.fthCD||0))return;DET.fthCD=G.t+20;const k=modv('feathers');const c=Math.round(Math.min(3,1+amt/25)*k*2);if(c>0)dropFeathers(c);});
DET.tick.push(dt=>{for(const f of FALLF){if(f.rest)continue;f.ph+=dt*5;f.y-=dt*.55;f.x+=(f.vx+Math.sin(f.ph)*.5)*dt;f.z+=(f.vz+Math.cos(f.ph*.7)*.3)*dt;f.vx*=.98;f.vz*=.98;
 const gy=INSIDE?.06:Math.max(0,groundY(f.x,f.z))+.015;if(f.y<=gy){f.y=gy;f.rest=true;f.m.rotation.set(-Math.PI/2,0,rand(0,6.28));}else f.m.rotation.set(Math.sin(f.ph)*.6,f.ph*.3,Math.cos(f.ph)*.4);f.m.position.set(f.x,f.y,f.z);}});

// --- honk echo indoors; honk ripples on water
DET.honk.push(pw=>{const power=Math.min(2.5,pw||1);const len=power>1?.45:.3;
 if(INSIDE){for(const k of [1,2,3])setTimeout(()=>sHonk(len*.9,.42/(k*1.6)),150*k+40*k*k);}
 else if(!G.prison){const f=fwd();const x=goose.pos.x+f.x*1.6,z=goose.pos.z+f.z*1.6;if(goose.swim||inPond(x,z,1.05)){const px=goose.swim?goose.pos.x:x,pz=goose.swim?goose.pos.z:z;ripple(px,pz,1.2);setTimeout(()=>ripple(px,pz,2.2*power),180);setTimeout(()=>ripple(px,pz,3.4*power),380);}}});

// --- sneezing in the flower beds
DET.slow.push(()=>{const g=goose;if(!outdoors()||G.t<(DET.sneezeCD||0)||g.air||g.swim||Math.abs(g.speed)>.6)return;
 const fl=FLOWERS.find(([x,z,s])=>Math.hypot(g.pos.x-x,g.pos.z-z)<s*.45+.5);if(!fl||Math.random()>.12)return;DET.sneezeCD=G.t+rand(20,45);
 setTimeout(()=>{sNoise(g.pos,{len:.09,type:'highpass',f:1800,vol:.35,a:.003});sHonk(.07,.3);g.honkT=.25;puff(g.pos,2);for(const b of BIRDS)if(dist(b.pos,g.pos)<6)scare(b);
  if(!SAVE.det.sneeze){SAVE.det.sneeze=1;toast('<em>Achoo.</em>Pollen. It came out as a honk. Everything comes out as a honk.');}else gooseThink(pick(['Achoo.','*honk-choo*','…bless me.']));},400);});

// --- dozing off standing up after a long while doing nothing
DET.stillT=0;
DET.tick.push(dt=>{const g=goose;const still=Math.abs(g.speed)<.5&&!g.air&&!g.sit&&!g.swim&&!(g.honkT>0&&g.idle!=='honklet')&&g.hissT<=0&&!g.holding&&!DRV.car&&!G.dlg&&!G.paused;
 DET.stillT=still?DET.stillT+dt:(Math.abs(g.speed)>=.5||g.air||g.swim||g.hissT>0||g.honkT>0||DRV.car||G.dlg)?0:DET.stillT;DET.lastStill=still;const was=g.doze;g.doze=DET.stillT>45;if(g.doze){g.idle=null;g.idleT=0;if(G.t>(DET.zzT||0)){DET.zzT=G.t+5;gooseThink(pick(['Zzz.','zzz…','*tiny snore*']));}}
 if(was&&!g.doze&&DET.stillT===0&&G.t-(DET.zzT||0)<6)gooseThink(pick(['!','Awake. Was always awake.']));});
DET.anim.push(()=>{const g=goose;if(!GLB.bones)return;const k=DET.dozeK=lerp(DET.dozeK||0,g.doze?1:0,.05);if(k>.01){if(GLB.bones.Head)GLB.bones.Head.rotation.x+=.75*k;if(GLB.bones.Neck)GLB.bones.Neck.rotation.x+=.35*k;}});

// --- ducks paddle over when you have bread
DET.slow.push(()=>{const h=goose.holding;DET.breadNear=!!(h&&(h.food||h.kind==='bread'||h.kind==='roll'||h.kind==='baguette'))&&Math.hypot(goose.pos.x-POND.x,goose.pos.z-POND.z)<POND.rx+8&&outdoors();
 if(DET.breadNear&&G.t>(DET.quackT||0)&&DUCKS.length){DET.quackT=G.t+rand(2.5,5);const d=pick(DUCKS);if(d.g)sTone(d.g.position,720,520,.1,'square',.06);}});
DET.tick.push(dt=>{if(!DET.breadNear)return;const ta=Math.atan2((goose.pos.z-POND.z)/POND.rz,(goose.pos.x-POND.x)/POND.rx);
 DUCKS.forEach((d,i)=>{if(d.flee>0)return;const t=ta+(i-(DUCKS.length-1)/2)*.12;d.a+=angD(d.a,t)*Math.min(1,dt*1.4);d.r=lerp(d.r,.86,dt*.8);});});

// --- the reflection: a mirrored copy of the goose's skinned meshes, drawn only on visible water (stencil 1)
for(const m of [waterM]){m.stencilWrite=true;m.stencilRef=1;m.stencilFunc=THREE.AlwaysStencilFunc;m.stencilZPass=THREE.ReplaceStencilOp;}
const REFL={list:[],key:'',plane:.04,M:new THREE.Matrix4(),on:false};
function reflBuild(){for(const r of REFL.list)scene.remove(r.m);REFL.list=[];const src=[];GLB.root.traverse(o=>{if(o.isSkinnedMesh&&!o.userData.noRefl)src.push(o);});
 for(const o of src){const mat=o.material.clone();mat.side=THREE.FrontSide;mat.transparent=true;mat.opacity=.42;mat.depthTest=false;mat.depthWrite=false;mat.stencilWrite=true;mat.stencilRef=1;mat.stencilFunc=THREE.EqualStencilFunc;mat.stencilFail=mat.stencilZFail=mat.stencilZPass=THREE.KeepStencilOp;mat.stencilWriteMask=0;if(mat.color)mat.color.multiplyScalar(.75);
  const r=new THREE.SkinnedMesh(o.geometry,mat);r.bindMode='detached';r.bind(o.skeleton,o.bindMatrix);r.bindMatrixInverse.identity();r.matrixAutoUpdate=false;r.frustumCulled=false;r.renderOrder=20;r.castShadow=false;r.receiveShadow=false;r.visible=false;scene.add(r);REFL.list.push({m:r,o});}
 REFL.key=src.map(o=>o.uuid).join();}
DET.slow.push(()=>{if(!GLB.ok||!GLB.root)return;let k='';GLB.root.traverse(o=>{if(o.isSkinnedMesh)k+=o.uuid+',';});if(k.slice(0,-1)!==REFL.key)reflBuild();
 const g=goose;const pd=PUDDLES.find(p=>p.m.visible&&Math.hypot(p.x-g.pos.x,p.z-g.pos.z)<p.r+2.5);REFL.on=outdoors()&&!g.swim&&(inPond(g.pos.x,g.pos.z,2.6)||!!pd);REFL.plane=inPond(g.pos.x,g.pos.z,2.6)?.04:pd?pd.m.position.y:.04;
 for(const r of REFL.list){if(r.m.material.color&&r.o.material.color)r.m.material.color.copy(r.o.material.color).multiplyScalar(.75);}});
DET.anim.push(()=>{const on=REFL.on&&!goose.rag&&!goose.swim;for(const r of REFL.list){r.m.visible=on&&r.o.visible&&(r.o.parent?r.o.parent.visible!==false:true);}if(!on)return;
 const y=REFL.plane;REFL.M.set(1,0,0,0, 0,-1,0,2*y, 0,0,1,0, 0,0,0,1);for(const r of REFL.list){r.m.matrix.copy(REFL.M);r.m.matrixWorldNeedsUpdate=true;}});
// ...and the first time you see him, you hiss at him
DET.slow.push(()=>{if(SAVE.det.mirror||!REFL.on||!REFL.list.length)return;const g=goose,f=fwd();if(g.swim||Math.abs(g.speed)>.5||!inPond(g.pos.x+f.x*1.4,g.pos.z+f.z*1.4,1))return;
 DET.mirT=(DET.mirT||0)+.5;if(DET.mirT<1.5)return;SAVE.det.mirror=1;persist();doHiss();toast('<em>Another goose.</em>He looks exactly like you. He hissed first. You do not trust him.');});

// --- puddles after rain (they also hold a reflection), drying slowly
const PUDDLES=[];{const pm=new THREE.MeshStandardMaterial({color:col(0x39424c),roughness:.04,metalness:.35,transparent:true,opacity:.78,depthWrite:false});pm.stencilWrite=true;pm.stencilRef=1;pm.stencilFunc=THREE.AlwaysStencilFunc;pm.stencilZPass=THREE.ReplaceStencilOp;
 let n=0;for(let i=0;i<4000&&n<46;i++){const x=rand(-145,145),z=rand(-118,118);if(!(onWalk(x,z)||onRoad(x,z))||inPond(x,z,1.4)||PUDDLES.some(p=>Math.hypot(p.x-x,p.z-z)<9))continue;const r=rand(.5,1.1);
  const m=mesh(new THREE.CircleGeometry(1,20),pm,x,groundY(x,z)+.025,z,scene,false);m.rotation.x=-Math.PI/2;m.scale.set(r*rand(1,1.6),r,1);m.rotation.z=rand(0,3);m.visible=false;m.renderOrder=1;PUDDLES.push({x,z,r,m});n++;}}
DET.slow.push(()=>{const w=WX.cover>.2?0:clamp((WX.wet-.15)/.6,0,1);for(const p of PUDDLES){p.m.visible=w>.02;if(p.m.visible){const k=.35+.65*w;p.m.scale.x=p.r*k*1.3;p.m.scale.y=p.r*k;}}});
DET.step.push(()=>{if(!outdoors())return;const g=goose;if(PUDDLES.some(p=>p.m.visible&&Math.hypot(p.x-g.pos.x,p.z-g.pos.z)<p.r*.8)){sNoise(g.pos,{len:.12,type:'bandpass',f:900,vol:.25,a:.005});DET.wetFeet=Math.max(DET.wetFeet,6);if(Math.random()<.4)ripple(g.pos.x,g.pos.z,.5);}});

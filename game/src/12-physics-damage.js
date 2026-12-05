/* ---------- physics: Rapier, only for short-lived dynamic things (car debris now; ragdolls next) ----------
   The goose, people and traffic stay kinematic. Rapier loads in the background; until it's ready (or if the CDN
   or WASM is blocked) debris falls back to a tiny built-in integrator. Nothing simulates in prison or interiors. */
const PHYS={R:null,world:null,ready:false,fail:false,acc:0,step:1/60,kin:new Map(),syncT:0,pruneT:0,gooseB:null,gooseC:null,ms:0,lost:0,toastT:-99};
const DEBRIS=[],DBATCH=[];const DEBRIS_CAP=S.hi?150:90,DEBRIS_BODIES=S.hi?90:50;
const _phQ=new THREE.Quaternion(),_phQ2=new THREE.Quaternion(),_phA=new THREE.Vector3(),_phM=new THREE.Matrix4(),_phUp=new THREE.Vector3(0,1,0);
(function physLoad(){const url=window.RAPIER_URL||'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.21.0/dist/rapier.mjs';
 import(url).then(m=>{const R=m.default||m;return R.init().then(()=>R);}).then(R=>{PHYS.R=R;const w=new R.World({x:0,y:-12,z:0});w.timestep=PHYS.step;PHYS.world=w;
  w.createCollider(R.ColliderDesc.cuboid(600,1,600).setTranslation(0,-1,0).setFriction(.9));PHYS.ready=true;})
 .catch(e=>{PHYS.fail=true;console.warn('Physics engine unavailable, debris uses the simple fallback:',e&&e.message);});})();
// CL boxes become fixed cuboids. CL changes at runtime (trees fall, cars park/unpark, doors open), so resync often.
function physSyncStatic(){const R=PHYS.R,w=PHYS.world;for(const c of CL){if(c.x1<-500||c.x0>500)continue;const want=c.h>0;
 if(c._pc&&(!want||c._pch!==c.h)){w.removeCollider(c._pc,true);c._pc=null;}
 if(want&&!c._pc&&c.x1>c.x0&&c.z1>c.z0){c._pc=w.createCollider(R.ColliderDesc.cuboid((c.x1-c.x0)/2,c.h/2,(c.z1-c.z0)/2).setTranslation((c.x0+c.x1)/2,c.h/2,(c.z0+c.z1)/2).setFriction(.8));c._pch=c.h;}}}
// moving cars near the goose (and the goose itself) are kinematic pushers. Car boxes start 0.3 m up so cars roll over flat debris.
function physSyncKin(){const R=PHYS.R,w=PHYS.world,gp=goose.pos,seen=new Set();
 for(const c of ALLCARS()){const off=c._physOff>G.t,pc=c.col&&c.col._pc;if(pc&&pc._off!==off){pc.setEnabled(!off);pc._off=off;}
  if(c.two||c.g.visible===false||(c.parked&&c!==DRV.car)||Math.abs(c.pos.x-gp.x)>70||Math.abs(c.pos.z-gp.z)>70)continue;seen.add(c);let k=PHYS.kin.get(c);const hd=c.g.rotation.y;
  if(!k){const h=Math.max(.3,(c.roofY-.3)/2);const b=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(c.pos.x,.3+h,c.pos.z));k={b,h,col:w.createCollider(R.ColliderDesc.cuboid(c.W/2,h,c.L/2).setFriction(.6),b),x:c.pos.x,z:c.pos.z,hd};PHYS.kin.set(c,k);}
  k.px=k.x;k.pz=k.z;k.ph=k.hd;k.x=c.pos.x;k.z=c.pos.z;k.hd=hd;k.jump=Math.hypot(k.x-k.px,k.z-k.pz)>4;if(k.off!==off){k.col.setEnabled(!off);k.off=off;}}
 for(const [c,k] of PHYS.kin)if(!seen.has(c)){w.removeRigidBody(k.b);PHYS.kin.delete(c);}
 if(!PHYS.gooseB){PHYS.gooseB=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased());PHYS.gooseC=w.createCollider(R.ColliderDesc.ball(.3),PHYS.gooseB);PHYS.gx=gp.x;PHYS.gz=gp.z;PHYS.gy=gp.y;}
 PHYS.gpx=PHYS.gx;PHYS.gpz=PHYS.gz;PHYS.gpy=PHYS.gy;PHYS.gx=gp.x;PHYS.gz=gp.z;PHYS.gy=gp.y;PHYS.gooseC.setEnabled(!DRV.car&&!goose.hidden&&!goose.rag);}
function physKinStep(f){const lerpA=(a,b)=>a+angD(a,b)*f;
 for(const k of PHYS.kin.values()){const x=k.jump?k.x:lerp(k.px,k.x,f),z=k.jump?k.z:lerp(k.pz,k.z,f),h=k.jump?k.hd:lerpA(k.ph,k.hd),t={x,y:.3+k.h,z},r={x:0,y:Math.sin(h/2),z:0,w:Math.cos(h/2)};
  if(k.jump){k.b.setTranslation(t,true);k.b.setRotation(r,true);}else{k.b.setNextKinematicTranslation(t);k.b.setNextKinematicRotation(r);}}
 const gj=Math.hypot(PHYS.gx-PHYS.gpx,PHYS.gz-PHYS.gpz)>3,gt={x:gj?PHYS.gx:lerp(PHYS.gpx,PHYS.gx,f),y:(gj?PHYS.gy:lerp(PHYS.gpy,PHYS.gy,f))+.3,z:gj?PHYS.gz:lerp(PHYS.gpz,PHYS.gz,f)};
 if(gj)PHYS.gooseB.setTranslation(gt,true);else PHYS.gooseB.setNextKinematicTranslation(gt);}
function physUpdate(dt){if(G.prison||INSIDE)return;const t0=performance.now();
 if(PHYS.ready){const w=PHYS.world;PHYS.syncT-=dt;if(PHYS.syncT<=0){PHYS.syncT=.3;physSyncStatic();}physSyncKin();
  PHYS.acc=Math.min(PHYS.acc+dt,PHYS.step*4);const n=Math.floor(PHYS.acc/PHYS.step+1e-6);for(let i=0;i<n;i++){physKinStep((i+1)/n);w.step();}PHYS.acc-=n*PHYS.step;}
 if(PHYS.ready)ragUpdate(dt);debrisUpdate(dt);shardUpdate(dt);
 PHYS.pruneT-=dt;if(PHYS.pruneT<=0){PHYS.pruneT=2;debrisPrune();debrisBatch();}
 PHYS.ms=PHYS.ms*.9+(performance.now()-t0)*.1;}
/* ---------- debris ---------- */
function spawnDebris(m,o){m.traverse(x=>{x.layers.set(0);if(x.isMesh)x.castShadow=true;});m._far=false;
 const gb=m.geometry.boundingBox||(m.geometry.computeBoundingBox(),m.geometry.boundingBox),sc=m.scale;
 const hx=Math.max(.025,(gb.max.x-gb.min.x)/2*sc.x),hy=Math.max(.025,(gb.max.y-gb.min.y)/2*sc.y),hz=Math.max(.025,(gb.max.z-gb.min.z)/2*sc.z);
 const d={m,t:0,kind:o.kind||'panel',hx,hy,hz,b:null,v:V(o.v.x,o.v.y,o.v.z),w:V(o.w.x,o.w.y,o.w.z),rest:false,sink:0,still:0};
 if(PHYS.ready){const R=PHYS.R,p=m.position,q=m.quaternion;d.b=PHYS.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setRotation({x:q.x,y:q.y,z:q.z,w:q.w}).setLinvel(d.v.x,d.v.y,d.v.z).setAngvel({x:d.w.x,y:d.w.y,z:d.w.z}).setLinearDamping(.12).setAngularDamping(.35).setCcdEnabled(true));
  PHYS.world.createCollider((d.kind==='wheel'?R.ColliderDesc.cylinder(hy,Math.max(hx,hz)):R.ColliderDesc.cuboid(hx,hy,hz)).setDensity(o.dens||1).setFriction(d.kind==='wheel'?1.1:.7).setRestitution(d.kind==='wheel'?.3:.1),d.b);}
 DEBRIS.push(d);debrisCap();return d;}
function debrisFreeBody(d){if(d.b){if(PHYS.world)PHYS.world.removeRigidBody(d.b);d.b=null;}d.rest=true;}
function debrisDispose(m){scene.remove(m);m.traverse(x=>{if(x.isMesh)x.geometry.dispose();});}
function debrisRemove(i){const d=DEBRIS[i];debrisFreeBody(d);debrisDispose(d.m);DEBRIS.splice(i,1);}
// fallback integrator: gravity, ground and CL contact, settles flat-ish. Good enough for a bumper.
function debrisFallback(d,dt){const p=d.m.position,q=d.m.quaternion;d.v.y-=12*dt;p.addScaledVector(d.v,dt);const wl=d.w.length();if(wl>1e-3){_phQ.setFromAxisAngle(_phA.copy(d.w).divideScalar(wl),wl*dt);q.premultiply(_phQ);}
 _phM.makeRotationFromQuaternion(q);const e=_phM.elements,ext=Math.abs(e[1])*d.hx+Math.abs(e[5])*d.hy+Math.abs(e[9])*d.hz,gy=surfaceY(p.x,p.z,p.y);
 if(p.y-ext<=gy+.002){p.y=gy+ext;if(d.v.y<0)d.v.y*=-.25;d.v.x*=.85;d.v.z*=.85;d.w.multiplyScalar(.82);
  let ax=0,best=0;for(let i=0;i<3;i++){const y=Math.abs(e[1+i*4]);if(y>best){best=y;ax=i;}}_phA.set(e[ax*4],e[ax*4+1],e[ax*4+2]);_phQ.setFromUnitVectors(_phA,_phUp.set(0,Math.sign(_phA.y)||1,0));_phQ2.copy(_phQ).multiply(q);q.slerp(_phQ2,Math.min(1,dt*5));
  if(d.v.lengthSq()<.04&&d.w.lengthSq()<.04)d.rest=true;}
 const c={x:p.x,z:p.z};collide(c,Math.min(.4,Math.max(d.hx,d.hz)),p.y);if(c.x!==p.x||c.z!==p.z){p.x=c.x;p.z=c.z;d.v.x*=-.3;d.v.z*=-.3;}}
function debrisUpdate(dt){let bodies=0;for(let i=DEBRIS.length-1;i>=0;i--){const d=DEBRIS[i];d.t+=dt;const p=d.m.position;
 if(d.b){const t=d.b.translation(),r=d.b.rotation();p.set(t.x,t.y,t.z);d.m.quaternion.set(r.x,r.y,r.z,r.w);bodies++;if(t.y<-5){debrisRemove(i);continue;}}else if(!d.rest&&!d.sink)debrisFallback(d,dt);
 if(!d.sink&&p.y<.7&&inPond(p.x,p.z,.88)){d.sink=1;debrisFreeBody(d);ripple(p.x,p.z,1.2);sSplash(p);}
 if(d.sink){p.y-=dt*.35;d.sink+=dt;if(d.sink>3.5){debrisRemove(i);continue;}}}
 // too many live bodies: oldest sleeping ones become plain meshes (and can be batched)
 if(bodies>DEBRIS_BODIES)for(const d of DEBRIS){if(bodies<=DEBRIS_BODIES)break;if(d.b&&(d.b.isSleeping()||d.t>45)){debrisFreeBody(d);bodies--;}}}
function debrisCount(){let n=DEBRIS.length;for(const b of DBATCH)n+=b.n;return n;}
function debrisCap(){while(debrisCount()>DEBRIS_CAP){if(DBATCH.length){const b=DBATCH.shift();for(const m of b.ms)debrisDispose(m);continue;}let k=DEBRIS.findIndex(d=>d.rest);if(k<0)k=0;debrisRemove(k);}}
function debrisPrune(){const gp=goose.pos;for(let i=DEBRIS.length-1;i>=0;i--){const d=DEBRIS[i];if(d.t>300&&d.rest&&Math.hypot(d.m.position.x-gp.x,d.m.position.z-gp.z)>150)debrisRemove(i);}
 for(let i=DBATCH.length-1;i>=0;i--){const b=DBATCH[i];if(G.t-b.t>300&&Math.hypot(b.x-gp.x,b.z-gp.z)>150){for(const m of b.ms)debrisDispose(m);DBATCH.splice(i,1);}}
 // traffic that has been out of sight for a while quietly gets fixed (somewhere, somehow)
 for(const c of cars)if(c.dmgT&&G.t-c.dmgT>150&&!c.burnt&&!c.burning&&Math.hypot(c.pos.x-gp.x,c.pos.z-gp.z)>90){c.dmgT=0;c.dmg=0;carRepair(c);detPrimer(c);}}
// settled pieces (no body) get merged per material so a wreck-strewn road doesn't cost a draw call per bolt
function debrisBatch(){const list=DEBRIS.filter(d=>d.rest&&!d.b&&!d.sink);if(list.length<16)return;const grp=new THREE.Group();let x=0,z=0;
 for(const d of list){x+=d.m.position.x;z+=d.m.position.z;d.m.updateMatrix();grp.add(d.m);}
 const ms=mergeStatic(grp);for(const d of list){d.m.traverse(o=>{if(o.isMesh)o.geometry.dispose();});DEBRIS.splice(DEBRIS.indexOf(d),1);}
 DBATCH.push({ms,n:list.length,t:G.t,x:x/list.length,z:z/list.length});}
/* ---------- glass shards: one instanced mesh, ring buffer; they stay on the road until reused ---------- */
const SHARD={n:320,i:0,m:null,a:[],live:0};const _phO=new THREE.Object3D(),_phC=new THREE.Color();
function shardInit(){const m=new THREE.InstancedMesh(new THREE.BoxGeometry(.07,.012,.05),M(0xffffff,{roughness:.12,metalness:.25}),SHARD.n);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;
 _phO.position.set(0,-50,0);_phO.scale.setScalar(0);_phO.updateMatrix();for(let i=0;i<SHARD.n;i++){m.setMatrixAt(i,_phO.matrix);m.setColorAt(i,_phC.set(0xffffff));SHARD.a.push({p:V(),v:V(),r:V(),on:false,s:1});}
 m.instanceMatrix.needsUpdate=true;scene.add(m);SHARD.m=m;}
function shardBurst(x,y,z,n,hex,vx,vz,spread=1){if(!SHARD.m)shardInit();for(let k=0;k<n;k++){const i=SHARD.i;SHARD.i=(i+1)%SHARD.n;const s=SHARD.a[i];
 s.p.set(x+rand(-.25,.25)*spread,y+rand(-.1,.15),z+rand(-.25,.25)*spread);s.v.set(vx*.35+rand(-2.5,2.5),rand(1,3.5),vz*.35+rand(-2.5,2.5));s.r.set(rand(0,6),rand(0,6),rand(0,6));s.s=rand(.6,1.5);s.on=true;
 SHARD.m.setColorAt(i,_phC.set(hex).offsetHSL(0,0,rand(-.08,.12)));}SHARD.m.instanceColor.needsUpdate=true;}
function shardUpdate(dt){if(!SHARD.m)return;let ch=false;for(let i=0;i<SHARD.n;i++){const s=SHARD.a[i];if(!s.on)continue;ch=true;s.v.y-=12*dt;s.p.addScaledVector(s.v,dt);s.r.x+=s.v.z*dt*4;s.r.z+=s.v.x*dt*4;
 const gy=Math.max(0,groundY(s.p.x,s.p.z))+.008;if(s.p.y<=gy){s.p.y=gy;if(Math.abs(s.v.y)>1.5){s.v.y*=-.25;s.v.x*=.5;s.v.z*=.5;}else{s.on=false;s.r.x=0;s.r.z=0;}}
 _phO.position.copy(s.p);_phO.rotation.set(s.r.x,s.r.y,s.r.z);_phO.scale.setScalar(s.s);_phO.updateMatrix();SHARD.m.setMatrixAt(i,_phO.matrix);}if(ch)SHARD.m.instanceMatrix.needsUpdate=true;}
/* ---------- car damage ---------- */
// (wx,wz) world impact point, amt ≈ impact speed in m/s, (vx,vz) velocity the loose bits inherit. Returns parts lost.
function carDamage(c,wx,wz,amt,vx,vz){if(!c||!c.parts||c.two||amt<3)return 0;if(c.burning&&!c.exploded){c.fuse=(c.fuse===undefined?9:c.fuse)-amt*.3;if(amt>20)c.fuse=0;}const hd=c.g.rotation.y,cs=Math.cos(hd),sn=Math.sin(hd),dx=wx-c.pos.x,dz=wz-c.pos.z;
 const lx=clamp(dx*cs-dz*sn,-c.W/2-.1,c.W/2+.1),lz=clamp(dx*sn+dz*cs,-c.L/2-.15,c.L/2+.15);c.dmgT=G.t;let lost=0;
 for(const p of c.parts){if(p.off)continue;const d=Math.hypot(Math.max(0,Math.abs(lx-p.x)-p.hx),Math.max(0,Math.abs(lz-p.z)-p.hz)),wgt=clamp(1-d/1.3,0,1);if(wgt<=0)continue;p.hp-=amt*wgt*rand(.8,1.2);
  if(p.hp<=0){partOff(c,p,vx,vz,amt);lost++;}
  else if(p.m&&p.k==='panel'){const k=Math.min(.18-(p.cr||0),amt*wgt*.004);if(k>0){p.cr=(p.cr||0)+k;if(Math.abs(p.z)>c.L/2-.2)p.m.position.z-=Math.sign(p.z)*k;else p.m.position.x-=Math.sign(p.x)*k;p.m.rotation.y+=rand(-.06,.06)*wgt;p.m.rotation.x+=rand(-.05,.05)*wgt;}}}
 dentBody(c,lx,lz,amt);return lost;}
// crumple the body box: vertices near the impact get pushed toward the middle of the car
function dentBody(c,lx,lz,amt){const b=c.body;if(!b)return;const pa=b.geometry.attributes.position;if(!b.userData.p0)b.userData.p0=pa.array.slice();const p0=b.userData.p0;
 const front=Math.abs(lz)/(c.L/2)>Math.abs(lx)/(c.W/2),k=Math.min(.22,amt*.01);
 for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),d=Math.hypot(x-lx,z-lz);if(d>1.15)continue;const f=k*(1-d/1.15)*(.85+.3*((i*7919)%13)/13);
  if(front)pa.setZ(i,Math.sign(p0[i*3+2])*Math.max(Math.abs(p0[i*3+2])-.4,Math.abs(z)-f));else pa.setX(i,Math.sign(p0[i*3])*Math.max(Math.abs(p0[i*3])-.3,Math.abs(x)-f));
  if(pa.getY(i)>0)pa.setY(i,Math.max(p0[i*3+1]-.12,pa.getY(i)-f*.25));}
 pa.needsUpdate=true;b.geometry.computeVertexNormals();b.geometry.computeBoundingSphere();}
function partOff(c,p,vx,vz,amt){p.off=true;p.hp=0;const g=c.g,mine=c===DRV.car;
 if(p.k==='glass'){for(const m of p.ms){m.material=c.burnt?charM:CARMAT.crack;m.updateWorldMatrix(true,false);m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox,ct=bb.getCenter(_phA).applyMatrix4(m.matrixWorld);shardBurst(ct.x,ct.y,ct.z,14,0xbfe3f2,vx,vz,2.2);}
  sNoise(c.pos,{len:.25,type:'highpass',f:3500,vol:.35});if(mine&&G.t-PHYS.toastT>15){PHYS.toastT=G.t;toast('<em>Glass everywhere.</em>You are fine. You are a goose. Geese do not need windshields.','bad');}return;}
 if(p.k==='light'){p.m.visible=false;p.m.updateWorldMatrix(true,false);_phA.setFromMatrixPosition(p.m.matrixWorld);shardBurst(_phA.x,_phA.y,_phA.z,6,p.shard,vx,vz,.6);return;}
 const m=p.k==='virt'?p.make():p.m;if(p.k==='virt'&&p.hole){p.holeM=p.hole();if(c._far)p.holeM.layers.set(1);}p.m=null;if(c.burnt)m.traverse(x=>{if(x.isMesh)x.material=charM;});
 g.updateMatrixWorld(true);scene.attach(m);
 if(p.k==='wheel'){c.lostW=c.lostW||[0,0,0,0];c.lostW[p.wi]=1;if(!c.flat[p.wi]){c.flat[p.wi]=1;c.flatN++;}c.flatT=G.t;tiltCar(c);}
 const cs=Math.cos(g.rotation.y),sn=Math.sin(g.rotation.y);let ox=p.x*cs+p.z*sn,oz=-p.x*sn+p.z*cs;const ol=Math.hypot(ox,oz)||1;ox/=ol;oz/=ol;
 const s=1.5+amt*.1,v={x:vx*.55+ox*s+rand(-1,1),y:(p.up?4.5:2)+amt*.08+rand(0,1.2),z:vz*.55+oz*s+rand(-1,1)};let w;
 if(p.k==='wheel')w={x:v.z/.36*rand(.6,1),y:rand(-1,1),z:-v.x/.36*rand(.6,1)};else{const sp=2+amt*.25;w={x:rand(-1,1)*sp,y:rand(-1,1)*sp,z:rand(-1,1)*sp};}
 c._physOff=G.t+.6;spawnDebris(m,{v,w,kind:p.k==='wheel'?'wheel':'panel',dens:p.k==='wheel'?3:1});PHYS.lost++;
 if(mine&&G.t-PHYS.toastT>15){PHYS.toastT=G.t;toast(p.k==='wheel'?'<em>A wheel has left.</em>It did not say goodbye.':'<em>Part of your car is now road.</em>You keep driving. The car keeps going. Mostly.','bad');}}
// fire or explosion: a few panels go up, the glass and lights go out
function carBlow(c,n,up=10){if(!c.parts)return;const left=c.parts.filter(p=>!p.off&&(p.k==='virt'||p.k==='glass'||p.k==='light'||(p.k==='panel'&&Math.random()<.5)));let k=0;
 for(const p of left.sort(()=>Math.random()-.5)){if(p.k==='virt'||p.k==='panel'){if(k>=n)continue;k++;}partOff(c,p,rand(-2,2),rand(-2,2),up);}if(k)G.shake=Math.max(G.shake||0,.3);}
function unflat(c){const L=c.lostW;c.flat=c.flat.map((f,i)=>L&&L[i]?1:0);c.flatN=c.flat.reduce((a,b)=>a+b,0);c.wheels.forEach((w,i)=>{if(!(L&&L[i]))w.m.scale.x=1;});tiltCar(c);}
// put a car back together (car wash, off-screen traffic). Debris already on the road stays there.
function carRepair(c){if(!c.parts||c.burnt)return 0;let n=0;for(const p of c.parts){if(!p.off&&p.hp>=p.hp0&&!p.cr)continue;if(p.off)n++;p.hp=p.hp0;
  if(p.k==='glass'){for(const m of p.ms)m.material=p.glassMat;}else if(p.k==='light'){p.m.visible=true;}
  else if(p.off){if(p.holeM){c.g.remove(p.holeM);p.holeM.geometry.dispose();p.holeM=null;}if(p.k!=='virt'){p.m=p.make();p.m.castShadow=true;if(p.k==='wheel')c.wheels[p.wi].m=p.m;}}
  else if(p.m&&p.pos0){p.m.position.copy(p.pos0);p.m.rotation.copy(p.rot0);}p.off=false;p.cr=0;}
 if(c.lostW){c.lostW=null;unflat(c);}const b=c.body;if(b&&b.userData.p0){b.geometry.attributes.position.array.set(b.userData.p0);b.geometry.attributes.position.needsUpdate=true;b.geometry.computeVertexNormals();}
 if(c._far)c.g.traverse(o=>o.layers.set(1));return n;}
// which parked car owns the collision box at (x,z)?
function carAt(x,z,not){for(const o of PARKED){const b=o.col;if(o===not||!b||b.h<=0)continue;if(x>b.x0-.35&&x<b.x1+.35&&z>b.z0-.35&&z<b.z1+.35)return o;}return null;}
/* ---------- ragdolls ----------
   Visual only: gameplay state (n.state 'hurt', HURT, paramedics, n.treated) is unchanged. A person becomes 10 bodies
   that drive the existing joint groups of makeHuman; when they stop moving they blend into the normal lying-down pose.
   Ragdoll parts don't collide with each other (collision group 2). */
const RAGS=new Set();const RAG_GROUP=(0x0002<<16)|0xfffd,RAG_MAX=8;
const _rgP=new THREE.Vector3(),_rgQ=new THREE.Quaternion(),_rgS=new THREE.Vector3(),_rgM=new THREE.Matrix4(),_rgI=new THREE.Matrix4();
// bone order: root, hipL, kneeL, hipR, kneeR, shL, elbowL, shR, elbowR, head. Parents always come first.
function ragBones(h){const L=h.legs,A=h.arms;return [h.root,L[0].hip,L[0].knee,L[1].hip,L[1].knee,A[0].sh,A[0].el,A[1].sh,A[1].el,h.head];}
// collider per bone, in the bone's own frame: [kind, a, b, c, offset x, y, z]
const RAG_SHAPE=[['box',.19,.36,.12,0,1.2,0],['cap',.17,.075,0,0,-.23,0],['cap',.16,.06,0,0,-.25,0],['cap',.17,.075,0,0,-.23,0],['cap',.16,.06,0,0,-.25,0],
 ['cap',.1,.055,0,0,-.155,0],['cap',.12,.045,0,0,-.18,0],['cap',.1,.055,0,0,-.155,0],['cap',.12,.045,0,0,-.18,0],['ball',.13,0,0,0,.02,0]];
// joints: [child, parent, type, limits]. Knees bend back (+x), elbows bend forward (-x).
const RAG_JOINT=[[1,0,'s'],[2,1,'r',[-.05,2.3]],[3,0,'s'],[4,3,'r',[-.05,2.3]],[5,0,'s'],[6,5,'r',[-2.3,.05]],[7,0,'s'],[8,7,'r',[-2.3,.05]],[9,0,'s']];
function ragdollNPC(n,vx,vy,vz){if(!PHYS.ready||n.rag||!n.h||!n.h.legs||G.prison||INSIDE)return false;
 if(RAGS.size>=RAG_MAX){const old=[...RAGS].sort((a,b)=>b.rag.t-a.rag.t)[0];ragEnd(old,true);}
 const R=PHYS.R,w=PHYS.world,h=n.h;for(const b of [h.chest,h.neck,...h.legs.map(l=>l.foot)])if(b)b.rotation.set(0,0,0);h.g.updateMatrixWorld(true);const s=h.g.scale.x,bones=ragBones(h),bodies=[],rest=bones.map((b,i)=>i?b.position.clone():V(0,0,0));
 const sp=Math.hypot(vx,vz)||1,ax=-vz/sp,az=vx/sp,spin=Math.min(9,sp*.45);
 for(let i=0;i<bones.length;i++){bones[i].matrixWorld.decompose(_rgP,_rgQ,_rgS);const sh=RAG_SHAPE[i],k=i>=1&&i<=4?1.2:i===9?.8:1;
  const b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(_rgP.x,_rgP.y,_rgP.z).setRotation({x:_rgQ.x,y:_rgQ.y,z:_rgQ.z,w:_rgQ.w}).setLinvel(vx*k,vy*(i===9?1.1:1),vz*k).setLinearDamping(.08).setAngularDamping(.8).setCcdEnabled(i===0));
  if(i===0)b.setAngvel({x:-ax*spin,y:rand(-1.5,1.5),z:-az*spin},true);
  const cd=sh[0]==='box'?R.ColliderDesc.cuboid(sh[1]*s,sh[2]*s,sh[3]*s):sh[0]==='cap'?R.ColliderDesc.capsule(sh[1]*s,sh[2]*s):R.ColliderDesc.ball(sh[1]*s);
  w.createCollider(cd.setTranslation(sh[4]*s,sh[5]*s,sh[6]*s).setDensity(i===0?1.4:1).setFriction(.9).setRestitution(.05).setCollisionGroups(RAG_GROUP),b);bodies.push(b);}
 const joints=[];for(const [c,p,t,lim] of RAG_JOINT){const a1=bones[p].worldToLocal(bones[c].getWorldPosition(new THREE.Vector3())).multiplyScalar(s),a2={x:0,y:0,z:0};/* in the parent body's frame (shoulders hang off the chest, the head off the neck) */
  const jd=t==='s'?R.JointData.spherical({x:a1.x,y:a1.y,z:a1.z},a2):R.JointData.revolute({x:a1.x,y:a1.y,z:a1.z},a2,{x:1,y:0,z:0});
  const j=w.createImpulseJoint(jd,bodies[p],bodies[c],true);if(lim)j.setLimits(lim[0],lim[1]);joints.push(j);}
 n.rag={bodies,joints,bones,rest,t:0,still:0,s};n.ragBlend=null;n.knockT=0;RAGS.add(n);return true;}
// copy body transforms onto the bone groups (world → each bone's local, parents first)
function ragApply(n){const r=n.rag;if(n.h)n.h._d=null;r.bones[0].parent.updateMatrixWorld(true);
 for(let i=0;i<r.bones.length;i++){const b=r.bones[i],bd=r.bodies[i],t=bd.translation(),q=bd.rotation();_rgM.compose(_rgP.set(t.x,t.y,t.z),_rgQ.set(q.x,q.y,q.z,q.w),_rgS.setScalar(r.s));
  _rgI.copy(b.parent.matrixWorld).invert();_rgM.premultiply(_rgI);_rgM.decompose(b.position,b.quaternion,_rgS);b.updateMatrixWorld(true);}}
function ragEnd(n,blend){const r=n.rag;if(!r)return;const h=n.h;
 if(blend&&PHYS.world){const pel=r.bodies[0].translation(),hd=r.bodies[9].translation();let hx=hd.x-pel.x,hz=hd.z-pel.z;const hl=Math.hypot(hx,hz);
  if(hl>.2){hx/=hl;hz/=hl;n.rot=Math.atan2(-hx,-hz);}else{hx=-Math.sin(n.rot);hz=-Math.cos(n.rot);}
  // the lying pose has the feet at the group origin and the head toward local -z
  const p={x:pel.x-hx*.75*r.s,z:pel.z-hz*.75*r.s};collide(p,.28,0);n.pos.x=p.x;n.pos.z=p.z;n.pos.y=Math.max(0,surfaceY(p.x,p.z,.5));
  h.g.position.copy(n.pos);h.g.rotation.y=n.rot;ragApply(n);n.ragBlend={t:0,q:r.bones.map(b=>b.quaternion.clone()),p:r.bones.map(b=>b.position.clone()),rest:r.rest};}
 if(PHYS.world){for(const j of r.joints)PHYS.world.removeImpulseJoint(j,true);for(const b of r.bodies)PHYS.world.removeRigidBody(b);}
 n.rag=null;RAGS.delete(n);if(!blend){r.bones.forEach((b,i)=>{b.position.copy(r.rest[i]);b.rotation.set(0,0,0);});}}
function ragUpdate(dt){for(const n of RAGS){const r=n.rag;r.t+=dt;if(n.state!=='hurt'||n.active===false){ragEnd(n,false);continue;}
 ragApply(n);const pel=r.bodies[0].translation();n.pos.x=pel.x;n.pos.z=pel.z;if(n.stars)n.stars.visible=false;
 let mx=0;for(const b of r.bodies){const v=b.linvel();mx=Math.max(mx,v.x*v.x+v.y*v.y+v.z*v.z);}r.still=mx<.16?r.still+dt:0;
 if(pel.y<-3||r.still>.8||r.t>7)ragEnd(n,pel.y>-3);}}
// called by the NPC loop after animHuman: ease from the final ragdoll pose into the animated one
function ragBlendStep(n,dt){const B=n.ragBlend;B.t+=dt;const k=Math.min(1,B.t/.45),e=k*k*(3-2*k);const bones=ragBones(n.h);
 for(let i=0;i<bones.length;i++){const b=bones[i];_rgQ.copy(b.quaternion);b.quaternion.copy(B.q[i]).slerp(_rgQ,e);_rgP.copy(b.position);b.position.copy(B.p[i]).lerp(_rgP,e);}if(k>=1)n.ragBlend=null;}
function ragPrep(n){const B=n.ragBlend;if(!B)return;n.h._d=null;ragBones(n.h).forEach((b,i)=>{b.position.copy(B.rest[i]);b.rotation.set(0,0,0);});}
function hurtStars(n){if(n.stars)return;n.stars=new THREE.Group();for(let i=0;i<3;i++){mesh(new THREE.OctahedronGeometry(.06,0),new THREE.MeshBasicMaterial({color:0xffe14d}),Math.cos(i*2.1)*.25,0,Math.sin(i*2.1)*.25,n.stars,false);}scene.add(n.stars);}
// knocked over by something that isn't a car: explosions, heavy thrown things, very loud honks
function blastNPC(n,x,z,pw,why){if(n.active===false||n.state==='hurt'||n.role==='kid'||n.role==='animal'||n.sit||n.rag)return false;const dx=n.pos.x-x,dz=n.pos.z-z,d=Math.hypot(dx,dz)||1;
 n.state='hurt';n.stateT=60;n.treated=false;n.knockT=0;n.hop=.3;n.sayCD=0;say(n,'hit',true);if(n.carry)dropFrom(n);HURT.add(n);hurtStars(n);
 if(!ragdollNPC(n,dx/d*pw,pw*.55+1,dz/d*pw)){n.knock=V(dx/d*pw*.4,0,dz/d*pw*.4);n.knockT=.5;}
 chaos(15,why||`Knocked ${n.name} off their feet`,n.pos);if(n.id==='dale')chadShame('hit');return true;}
/* the goose: one tumbling body, wings flailing, head flopping. Then it gets up, slightly ashamed. */
function gooseRagdoll(vx,vy,vz){if(!PHYS.ready||goose.rag||G.prison||INSIDE)return false;const R=PHYS.R,w=PHYS.world,p=goose.pos,h=goose.h;
 const b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x,p.y+.05,p.z).setRotation({x:0,y:Math.sin(h/2),z:0,w:Math.cos(h/2)}).setLinvel(vx,vy,vz).setAngvel({x:rand(-7,7),y:rand(-4,4),z:rand(-7,7)}).setLinearDamping(.1).setAngularDamping(.6).setCcdEnabled(true));
 w.createCollider(R.ColliderDesc.cuboid(.19,.2,.3).setTranslation(0,.36,0).setFriction(.8).setRestitution(.3).setCollisionGroups(RAG_GROUP),b);
 w.createCollider(R.ColliderDesc.ball(.11).setTranslation(0,.75,.32).setDensity(.4).setCollisionGroups(RAG_GROUP),b);
 goose.rag={b,t:0,still:0};goose.vy=0;goose.push.set(0,0,0);return true;}
function gooseRagUpdate(dt){const r=goose.rag,g=goose;r.t+=dt;if(G.prison||INSIDE||!PHYS.world){gooseRagEnd(false);return;}
 const t=r.b.translation(),v=r.b.linvel();g.pos.set(t.x,t.y,t.z);g.speed=0;g.air=true;g.sit=false;
 r.still=(v.x*v.x+v.y*v.y+v.z*v.z)<.2?r.still+dt:0;if((r.still>.5&&r.t>1.6)||r.t>4.5||t.y<-3)gooseRagEnd(t.y>-3);}
function gooseRagEnd(place){const r=goose.rag;goose.rag=null;if(!r)return;
 if(place){const t=r.b.translation(),q=r.b.rotation();_rgQ.set(q.x,q.y,q.z,q.w);_rgP.set(0,0,1).applyQuaternion(_rgQ);if(Math.hypot(_rgP.x,_rgP.z)>.2)goose.h=Math.atan2(_rgP.x,_rgP.z);
  const p={x:t.x,z:t.z};collide(p,.3,0);goose.pos.set(p.x,surfaceY(p.x,p.z,t.y+.5),p.z);puff(goose.pos,6);}
 if(PHYS.world&&r.b)PHYS.world.removeRigidBody(r.b);goose.air=false;goose.vy=0;goose.speed=0;goose.push.set(0,0,0);GZ.g.rotation.set(0,goose.h,0);}
function gooseRagAnim(dt){const r=goose.rag,t=r.b.translation(),q=r.b.rotation();GZ.g.position.set(t.x,t.y,t.z);GZ.g.quaternion.set(q.x,q.y,q.z,q.w);
 if(GLB.ok){glbPlay('Flap');GLB.actions.Flap.timeScale=2.6;GLB.mixer.update(dt);GLB.root.position.y=0;GLB.root.rotation.z=0;const H=GLB.bones.Head,f=Math.max(0,1-r.t/3);if(H){H.rotation.x+=Math.sin(G.t*19)*.6*f;H.rotation.z+=Math.sin(G.t*13+1)*.5*f;}}
 else{const wv=Math.sin(G.t*30)*.6;GZ.wings[0].rotation.z=-(1.2+wv);GZ.wings[1].rotation.z=1.2+wv;}}

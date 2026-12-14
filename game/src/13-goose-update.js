/* ---------- collisions ---------- */
/* collision grid: CL is scanned per 8 m cell instead of all of it every time */
const CLG={n:-1,dirty:true,cells:new Map(),big:[],stamp:0};
function clgBuild(){CLG.cells.clear();CLG.big.length=0;for(const c of CL){const ix0=Math.floor(c.x0/8),ix1=Math.floor(c.x1/8),iz0=Math.floor(c.z0/8),iz1=Math.floor(c.z1/8);if((ix1-ix0+1)*(iz1-iz0+1)>300){CLG.big.push(c);continue;}
  for(let ix=ix0;ix<=ix1;ix++)for(let iz=iz0;iz<=iz1;iz++){const k=ix*65536+iz;let a=CLG.cells.get(k);if(!a)CLG.cells.set(k,a=[]);a.push(c);}}CLG.n=CL.length;CLG.dirty=false;}
const _clq=[];
function collide(p,r,y,car){if(CLG.n!==CL.length||CLG.dirty)clgBuild();const st=++CLG.stamp;_clq.length=0;for(const c of CLG.big)_clq.push(c);
 for(let ix=Math.floor((p.x-r)/8);ix<=Math.floor((p.x+r)/8);ix++)for(let iz=Math.floor((p.z-r)/8);iz<=Math.floor((p.z+r)/8);iz++){const a=CLG.cells.get(ix*65536+iz);if(a)for(const c of a){if(c._s===st)continue;c._s=st;_clq.push(c);}}
 for(const c of _clq){if(c.h<=0)continue;const cx=clamp(p.x,c.x0,c.x1),cz=clamp(p.z,c.z0,c.z1);if(y>colTop(c,cx,cz)-.3)continue;const dx=p.x-cx,dz=p.z-cz,dd=dx*dx+dz*dz;if(dd>=r*r)continue;
 if(car&&c.knock&&Math.max(car.v||0,Math.abs(car.sp||0))>2.2){knockProp(c,car);continue;}
 if(dd>1e-8){const d=Math.sqrt(dd);p.x=cx+dx/d*r;p.z=cz+dz/d*r;}else{const l=p.x-c.x0,rr=c.x1-p.x,t=p.z-c.z0,b=c.z1-p.z,m=Math.min(l,rr,t,b);if(m===l)p.x=c.x0-r;else if(m===rr)p.x=c.x1+r;else if(m===t)p.z=c.z0-r;else p.z=c.z1+r;}}
 if(ccZone(p.x,p.z))ccClamp(p);else if(inPit(p.x,p.z,.5)&&p.z>HWY.z+5.9){p.x=clamp(p.x,PIT.x0,PIT.x1);p.z=clamp(p.z,PIT.z0-.6,PIT.z1);}else if(inBch(p.x,p.z,.5)){p.x=clamp(p.x,BCH.x0,BCH.x1+1);p.z=clamp(p.z,BCH.z0,BCH.z1);}else if(p.x<500&&p.x>-500&&Math.abs(p.z-HWY.z)<6.5&&Math.abs(p.x)>EDGE_X-2){p.z=clamp(p.z,HWY.z-6,HWY.z+6);p.x=clamp(p.x,-HWY.x1-60,HWY.x1+60);}else if(p.x<500&&p.x>-500){p.x=clamp(p.x,-EDGE_X-8,p.z>ANX.z0&&p.z<ANX.z1+8?ANX.x1+8:EDGE_X+8);p.z=clamp(p.z,p.x>TERR.x0&&p.x<TERR.x1?TERR.back-1:-edgeN(p.x)-8,EDGE_Z+8);}}

/* ---------- knocking things over ---------- */
const KNOCKED=[];const _kq=new THREE.Quaternion(),_km=new THREE.Matrix4(),_km2=new THREE.Matrix4(),_kax=new THREE.Vector3();
function knockProp(c,car){if(c.down)return;c.down=true;c.h=-1;const K=c.knock;const sp=Math.max(car.v||0,Math.abs(car.sp||0));let dx=Math.sin(car.hd!==undefined?car.hd:Math.atan2(car.dir.x,car.dir.z)),dz=Math.cos(car.hd!==undefined?car.hd:Math.atan2(car.dir.x,car.dir.z));if((car.sp||0)<0){dx=-dx;dz=-dz;}
 const k={c,K,t:0,dx,dz,sp,back:G.t+150};
 if(K.meshes){const pv=new THREE.Group();pv.position.set(K.x,0,K.z);scene.add(pv);for(const m of K.meshes)pv.attach(m);K.group=pv;K.meshes=null;}
 if(K.group){k.q0=K.group.quaternion.clone();k.p0=K.group.position.clone();}
 if(K.inst){k.m0=K.inst.map(r=>{const m=new THREE.Matrix4();(r.d.im||r.d).getMatrixAt(r.i,m);return m;});k.rnd=K.inst.map(()=>[rand(-.6,.6),rand(.6,1.3),rand(-.5,.5)]);}
 KNOCKED.push(k);if(car.sp!==undefined)car.sp*=.86;else car.v*=.86;
 sNoise(V(K.x,1,K.z),{len:.25,type:'bandpass',f:K.what==='a picket fence'?900:1600,q:1.2,vol:.45,a:.002});if(K.what!=='a picket fence')sTone(V(K.x,1,K.z),420,160,.35,'triangle',.12);puff(V(K.x,.4,K.z),5,0xd8d2c6);
 if(car===DRV.car){chaos(K.what==='a picket fence'?2:4,'Ran over '+K.what,V(K.x,0,K.z));G.shake=Math.max(G.shake||0,.15);}}
function knockUpdate(dt){for(let i=KNOCKED.length-1;i>=0;i--){const k=KNOCKED[i],K=k.K;k.t+=dt;const f=Math.min(1,k.t/.55),ang=f*f*1.48,slide=Math.min(.9,k.t*2.2)*Math.min(1,k.sp/8);_kax.set(k.dz,0,-k.dx).normalize();_kq.setFromAxisAngle(_kax,ang);
  if(K.group&&k.t<.8){K.group.quaternion.copy(k.q0).premultiply(_kq);K.group.position.set(k.p0.x+k.dx*slide,0,k.p0.z+k.dz*slide);}
  if(K.inst&&k.t<.8){K.inst.forEach((r,j)=>{const im=r.d.im||r.d;if(!im.setMatrixAt)return;const rr=k.rnd[j];const a=K.spread?ang*rr[1]:ang;_kq.setFromAxisAngle(_kax,a);
    const sx=K.spread?rr[0]*slide:0,sz=K.spread?rr[2]*slide:0;_km.makeTranslation(-K.x,0,-K.z);_km2.makeRotationFromQuaternion(_kq).premultiply(new THREE.Matrix4().makeTranslation(K.x+k.dx*slide*(K.spread?1.4:1)+sx,0,K.z+k.dz*slide*(K.spread?1.4:1)+sz));_km2.multiply(_km).multiply(k.m0[j]);im.setMatrixAt(r.i,_km2);im.instanceMatrix.needsUpdate=true;});}
  // Public Works puts it back once you're well away
  if(G.t>k.back&&Math.hypot(goose.pos.x-K.x,goose.pos.z-K.z)>55){if(K.group){K.group.quaternion.copy(k.q0);K.group.position.copy(k.p0);}if(K.inst)K.inst.forEach((r,j)=>{const im=r.d.im||r.d;if(im.setMatrixAt){im.setMatrixAt(r.i,k.m0[j]);im.instanceMatrix.needsUpdate=true;}});k.c.h=k.c.h0;k.c.down=false;KNOCKED.splice(i,1);}}}
// cars shove loose things (trash cans, chairs, cones, groceries) out of the way
function carBumpObjs(c){const sp=Math.max(c.v||0,Math.abs(c.sp||0));if(sp<2||c.g.visible===false)return;const fx=c.dir?c.dir.x:Math.sin(c.hd),fz=c.dir?c.dir.z:Math.cos(c.hd);
 for(const o of OBJS){if(o.gone||o.heldBy||o.pos.y>1.2)continue;const rx=o.pos.x-c.pos.x,rz=o.pos.z-c.pos.z;if(Math.abs(rx)>c.L||Math.abs(rz)>c.L)continue;const al=rx*fx+rz*fz,lt=rx*fz-rz*fx;if(Math.abs(al)>c.L/2+o.r||Math.abs(lt)>c.W/2+o.r)continue;
  if(o.bumpT&&G.t<o.bumpT)continue;o.bumpT=G.t+.4;o.rest=false;const side=Math.sign(lt)||1;o.vel.set(fx*sp*.9+fz*side*sp*.35,1.5+sp*.18,fz*sp*.9-fx*side*sp*.35);o.spin=rand(-8,8);
  if((o.kind==='trashcan'||o.kind==='paintcan'||o.kind==='grill')&&!o.tipped&&typeof tipCan==='function')tipCan(o,Math.atan2(fx,fz));}}
/* ---------- goose update ---------- */
function gooseUpdate(dt){if(goose.rag){gooseRagUpdate(dt);return;}if(DRV.car){driveUpdate(dt);return;}const g=goose,k=keys;const input=!(G.cut>0)&&!(G.prison&&G.prison.inBin);
 const turn=input?((k.KeyA||k.ArrowLeft?1:0)-(k.KeyD||k.ArrowRight?1:0)):0;
 const fw=input&&(k.KeyW||k.ArrowUp),bk=input&&(k.KeyS||k.ArrowDown);
 if((turn||fw||bk)&&g.sit)standUp();
 const sprint=input&&(k.ShiftLeft||k.ShiftRight)&&fw&&!g.tired&&!g.crouch;G.chefT=Math.max(0,(G.chefT||0)-dt);
 if(sprint&&Math.abs(g.speed)>2){g.stam-=22*dt*(g.glide&&INSIDE?.5:1)*(EQ('cap')?.75:1)*(1+bagMass()*.05)/(1+.07*skLv('stamina'));if(!g.swim)skXP('stamina',dt*.35);if(g.stam<=0){g.stam=0;g.tired=true;toast('<em>Winded.</em>Out of stamina.','bad');}}else g.stam=Math.min(100,g.stam+(g.sit?25:13)*dt*(1+.05*skLv('stamina'))*(EQ('headphones')?2:1)*(has('swole')?1.5:1)*(LF.hunger<20?.5:1));
 if(g.tired&&g.stam>30)g.tired=false;
 g.h+=turn*(g.swim?2:2.7)*dt*(EQ('skates')&&!g.swim?.6:1);
 if(locked&&fw&&!turn&&G.t-cam.lastMouse<3){const tr=cam.yaw*Math.min(1,4*dt);g.h+=tr;cam.yaw-=tr;}
 G.fireT=Math.max(0,(G.fireT||0)-dt);if(G.fireT>0&&Math.random()<dt*12)puff(V(g.pos.x+fwd().x*.6,g.pos.y+.6,g.pos.z+fwd().z*.6),1,0xff5a2a);
 const mul=bagMul()*lifeSpeedMul()*(EQ('sneakers')?1.25:1)*(EQ('skates')?1.6:1)*(G.chefT>0?1.35:1)*(G.fireT>0?1.45:1);
 let tgt=0;if(fw)tgt=(sprint?5.7*(EQ('cowboy')?1.1:1):g.crouch&&!EQ('hoodie')?1.3:2.5)*mul;if(bk)tgt=-1.1;if(g.holding&&(g.holding.mass||0)>=1&&Math.abs(g.speed)>1)skXP('strength',dt*.08);if(g.crouch&&Math.abs(g.speed)>.4&&NPCS.some(n=>n.active!==false&&dist(n.pos,g.pos)<7))skXP('stealth',dt*.15);if(g.swim){tgt*=1+.05*skLv('swimming');if(Math.abs(g.speed)>.5)skXP('swimming',dt*.2);}if(g.swim)tgt*=(sprint?.62:.8)*(EQ('goggles')?1.6:1)*(EQ('snorkel')?1.3:1)/(EQ('skates')?1.6:1);if(g.sit||g.eatT>0||G.sawing)tgt=0;
 /* skates on a rink floor (29zzb sets g.glide): a little faster, coasting, and the body keeps going where it was going */
 const gl=g.glide&&INSIDE&&!g.swim;if(gl&&!sprint)tgt*=1.3;
 g.speed=approach(g.speed,tgt,(Math.abs(tgt)>Math.abs(g.speed)?7:gl&&!tgt?1.1:10)*dt);
 const f=fwd();if(!g.skv)g.skv=V();if(gl){const a=1-Math.exp(-2.6*dt);g.skv.x+=(f.x*g.speed-g.skv.x)*a;g.skv.z+=(f.z*g.speed-g.skv.z)*a;}else g.skv.set(f.x*g.speed,0,f.z*g.speed);
 g.pos.x+=(g.skv.x+g.push.x)*dt;g.pos.z+=(g.skv.z+g.push.z)*dt;g.push.multiplyScalar(Math.exp(-4*dt));
 let gy=surfaceY(g.pos.x,g.pos.z,g.pos.y);g.jet=false;g.onCar=null;
 for(const c of cars){const rx=g.pos.x-c.pos.x,rz=g.pos.z-c.pos.z,al=rx*c.dir.x+rz*c.dir.z,lt=rx*c.dir.z-rz*c.dir.x;if(Math.abs(al)<c.L/2-.15&&Math.abs(lt)<c.W/2-.05&&g.pos.y>=c.roofY-.45){g.onCar=c;if(c.roofY>gy)gy=c.roofY;g.pos.x+=c.dir.x*c.v*dt;g.pos.z+=c.dir.z*c.v*dt;}}
 if(g.onCar&&!g.air&&g.onCar.v>1){g.rideT=(g.rideT||0)+dt;if(g.rideT>.5&&!g.rideAnn){g.rideAnn=1;chaos(6,'Rode on top of a moving car',g.pos);g.onCar.sayCD=0;sayText(g.onCar,pick(['Is there a GOOSE on my roof?!','Get OFF my car!','Honey, there is a goose on the car.']),true);}}else if(!g.onCar){g.rideT=0;g.rideAnn=0;}
 if(g.air){g.vy-=14*modv('grav')*dt;const holdS=k.Space&&input;
  if(EQ('jetpack')&&holdS&&g.fuel>0&&g.flaps>=1&&g.airT>.18){g.vy=Math.min(g.vy+30*dt,4.2);g.fuel-=dt;g.jet=true;if(Math.random()<dt*20)puff(V(g.pos.x,g.pos.y-.4,g.pos.z),1,0x888888);if(!g.jetSnd||G.t-g.jetSnd>.25){g.jetSnd=G.t;sNoise(g.pos,{len:.3,type:'lowpass',f:700,vol:.35});}}
  const glide=EQ('propeller')?-.45:EQ('cape')?-.8:-1.3;if((holdS||k.KeyG)&&g.vy<glide)g.vy=glide;g.airT=(g.airT||0)+dt;
  g.pos.y+=g.vy*dt;if(g.pos.y<=gy&&g.vy>0)g.pos.y=gy;else if(g.pos.y<=gy){g.pos.y=gy;g.air=false;g.vy=0;g.flaps=0;g.airT=0;g.fuel=3;if(gy<0){sSplash(g.pos);ripple(g.pos.x,g.pos.z,1.5);}
   const pl=PLAT.find(p=>p.car&&g.pos.x>p.x0&&g.pos.x<p.x1&&g.pos.z>p.z0&&g.pos.z<p.z1&&Math.abs(p.y-gy)<.05);if(pl)carAlarm(pl.car);}}
 else{g.fuel=3;if(g.pos.y>gy+.25){g.air=true;g.vy=0;g.airT=0;}else g.pos.y=lerp(g.pos.y,gy,1-Math.exp(-14*dt));}
 collide(g.pos,.32,g.pos.y);
 if(input&&(fw||g.air)&&!g.swim){const f2=fwd();for(const c of CL){if(c.h<=0||c.noStand)continue;const cx=clamp(g.pos.x,c.x0,c.x1),cz=clamp(g.pos.z,c.z0,c.z1);const dx=cx-g.pos.x,dz=cz-g.pos.z,d=Math.hypot(dx,dz);if(d>.42||d<1e-4||(dx*f2.x+dz*f2.z)/d<.45)continue;const t=colTop(c,cx,cz);const rise=t-g.pos.y;if(rise<=.05||rise>(g.air?1.6:.95))continue;
  g.pos.x=cx+f2.x*.3;g.pos.z=cz+f2.z*.3;g.pos.y=colTop(c,clamp(g.pos.x,c.x0,c.x1),clamp(g.pos.z,c.z0,c.z1))+.02;g.air=false;g.vy=0;g.flaps=0;g.flapT=.3;sFlap();if(t>2.8&&G.t>(G.roofTip||0)){G.roofTip=G.t+60;chaos(2,'Climbed onto a roof',g.pos);}break;}}
 const sw=(inPond(g.pos.x,g.pos.z,.93)||!!inPool(g.pos.x,g.pos.z))&&!g.air;if(sw&&!g.lastSwim){sSplash(g.pos);ripple(g.pos.x,g.pos.z,1.6);if(g.holding&&!g.holding.food){}}g.lastSwim=sw;g.swim=sw;
 if(g.swim&&Math.abs(g.speed)>.4&&Math.random()<dt*3)ripple(g.pos.x-f.x*.4,g.pos.z-f.z*.4,.7);
 g.hidden=!!INSIDE||!!inGarage(g.pos.x,g.pos.z)||HEDGES.some(h=>g.pos.x>h.x0&&g.pos.x<h.x1&&g.pos.z>h.z0&&g.pos.z<h.z1)||(EQ('ninja')&&g.crouch&&Math.abs(g.speed)<.3&&!g.air);if(HELI.on&&HELI.fed&&g.hidden&&!g.swim){g.hidden=false;if(!G.heliTip){G.heliTip=1;toast('<em>Searchlight.</em>The helicopter can see you in the hedges. Hide in the pond.','bad');}}
 // sawing
 if(G.sawing){const s=G.sawing;if(!g.holding||g.holding.kind!=='chainsaw'||Math.hypot(s.t.x-g.pos.x,s.t.z-g.pos.z)>2.6){G.sawing=null;}else{s.time+=dt*s.sc;g.peckT=.2;if(Math.random()<dt*25)puff(V(s.t.x,.6,s.t.z),1,0xd8b07a);if(s.time>1.4){fellTree(s.t,Math.atan2(s.t.x-g.pos.x,s.t.z-g.pos.z));G.sawing=null;}}}
 // paint
 if(!g.air&&!g.swim)for(const p of PUD){if(Math.hypot(p.x-g.pos.x,p.z-g.pos.z)<p.r*.9){if(!g.paint||g.paint.c!==p.c||g.paint.t<5){if(!g.paint||g.paint.t<=0)toast('<em>Paint.</em>You’re leaving footprints.');}g.paint={c:p.c,t:EQ('boots')?40:14};}}
 if(g.paint&&g.paint.t>0){g.paint.t-=dt;if(!g.air&&!g.swim&&Math.abs(g.speed)>.3){g.stepD=(g.stepD||0)+Math.abs(g.speed)*dt;if(g.stepD>.3){g.stepD=0;g.stepS=-(g.stepS||1);const f2=fwd();addPrint(g.pos.x+f2.z*.1*g.stepS,g.pos.z-f2.x*.1*g.stepS,g.h,g.paint.c);P.prints++;if(P.prints>=40)complete('paint');if(P.prints===25)post('Westhaven Neighbors (Admin)','There are little painted footprints all over the sidewalk. Webbed ones.');}}}
 g.inStore=inStore(g.pos.x,g.pos.z);
 g.peckT=Math.max(0,g.peckT-dt);g.honkT=Math.max(0,g.honkT-dt);g.hissT=Math.max(0,g.hissT-dt);g.eatT=Math.max(0,g.eatT-dt);g.flapT=Math.max(0,g.flapT-dt);
 if(qDown>=0&&!longDone&&G.t-qDown>.4){longDone=true;doHonk(2);}
 // sleep
 if(g.sit){g.sleepT=(g.sleepT||0)+dt;const inNest=Math.hypot(g.pos.x-NEST.x,g.pos.z-NEST.z)<1.6||(G.prison&&prisonInBed())||reInBed();if(inNest&&g.sleepT>3&&!g.sleep){g.sleep=true;toast(`<em>Zzz.</em>Sleeping. Speed up time with the clock buttons or ${relabel('<span class="kbd">=</span>')} / ${relabel('<span class="kbd">-</span>')}.`);}}
 // idle personality
 const moving=Math.abs(g.speed)>.2||turn||g.air;
 if(moving||g.peckT||g.honkT||g.hissT){g.idleT=0;g.idle=null;}else{g.idleT+=dt;if(!g.idle&&g.idleT>3.5&&!g.sit&&Math.random()<dt*.6){g.idle=pick(['look','preen','shake','graze','stretch','honklet']);g.idleT2=g.idle==='preen'?2.4:g.idle==='graze'?2:1.4;if(g.idle==='honklet'){sHonk(.12,.3);g.honkT=.2;}}
  if(g.idle){g.idleT2-=dt;if(g.idleT2<=0){g.idle=null;g.idleT=rand(0,2);}}}
 // traffic blocking / store / mission checks
 const ty=G.t;
 // nest deliveries
 for(const o of OBJS){if(o.gone||o.heldBy)continue;if(Math.hypot(o.pos.x-NEST.x,o.pos.z-NEST.z)<1.5){if(o.owner==='ed'&&o.kind==='sandwich')complete('sandwich');if(o.deco&&!P.home.has(o.name)){P.home.add(o.name);toast(`<em>Nest</em>${esc(o.name)} added to your collection (${Math.min(P.home.size,3)}/3)`);if(P.home.size>=3)complete('home');}if(o===NAMES.hat)complete('hat');if(o===NAMES.ehat)complete('conductor');if(o.kind==='mailbag')complete('mail');if(o.kind==='wafers')complete('line');if(o.kind==='burrito'&&!P.burritoSeen)complete('burrito');}}
 if(g.holding){const o=g.holding;const inNest=Math.hypot(g.pos.x-NEST.x,g.pos.z-NEST.z)<1.4;if(inNest&&o===NAMES.hat)complete('hat');if(inNest&&o===NAMES.ehat)complete('conductor');if(inNest&&o.kind==='mailbag')complete('mail');if(inNest&&o.kind==='wafers')complete('line');if(inNest&&o.kind==='burrito'){if(!P.burritoSeen)complete('burrito');else if(!G.burTip){G.burTip=1;toast('<em>Seen.</em>Gary or a camera saw you with the burrito. Let him take it back, then try again.','bad');}}if(inNest&&o.owner==='ed'&&o.kind==='sandwich')complete('sandwich');
  if(o.product&&o.fromStore&&!g.inStore&&g.pos.z<36.6&&!o.outCounted){o.outCounted=true;chaos(9,`Shoplifted ${o.name}`,g.pos);if(!P.groc.has(o.name)){P.groc.add(o.name);if(P.groc.size>=4)complete('grocery');}}}
 for(const o of OBJS)if(o.kind==='burrito'&&o.rest&&!o.heldBy&&dist(o.pos,o.home)<.5){P.burritoSeen=false;G.burTip=0;}
 for(const o of OBJS)if(o.product&&o.heldBy!==goose&&o.rest&&dist(o.pos,o.home)<.5){o.outCounted=false;o.fromStore=false;o.knocked=0;}
 if(g.inStore){g.storeT+=dt;if(g.storeT>2.2&&!EQ('bowtie')&&MARCUS.state!=='escort'&&MARCUS.state!=='chase'&&MARCUS.state!=='slip'){MARCUS.state='escort';if(!MARCUS.met){MARCUS.met=1;say(MARCUS,'first',true);}else say(MARCUS,MARCUS.enc>1?'again':'first',true);MARCUS.enc++;if(LINDA.state==='route'&&dist(LINDA.pos,g.pos)<10){say(LINDA,LINDA.met?'again':'first');LINDA.met=1;}}}else g.storeT=0;
 if(AC&&wet)wet.gain.setTargetAtTime(g.inStore?.35:0,AC.currentTime,.2);}

/* footsteps on actual foot plants: the model's foot bones (or the fallback gait phase) decide when a webbed foot lands */
const STEP={feet:[{y:0,vy:0,low:9,t:0},{y:0,vy:0,low:9,t:0}],ph:0,last:0};const _stP=new THREE.Vector3();
function stepSound(side,spd){detStep(side,spd);STEP.n=(STEP.n||0)+1;if(!AC)return;const g=goose,grass=!onWalk(g.pos.x,g.pos.z)&&!onRoad(g.pos.x,g.pos.z)&&!g.inStore&&!INSIDE&&g.pos.y<.5,run=spd>4;
 const v=(S.vol||.8)*clamp(spd/3.2,.35,1.2)*(g.crouch?.45:1);
 if(surfStep(v,run,side)){}else if(grass){sNoise(g.pos,{len:run?.07:.09,type:'lowpass',f:rand(500,800),vol:.22*v,a:.004});}
 else{sNoise(g.pos,{len:.045,type:'bandpass',f:rand(1100,1600)+(side?90:0),q:1.4,vol:.3*v,a:.003});sTone(g.pos,rand(150,190),90,.05,'triangle',.07*v);}
 bagRattle(spd);STEP.last=G.t;}
function stepUpdate(dt){const g=goose,spd=Math.abs(g.speed);if(!G.started||g.air||g.swim||g.sit||g.rag||DRV.car||spd<.3){for(const f of STEP.feet)f.low=9;return;}
 if(GLB.ok&&GLB.bones&&GLB.bones.FootL&&GLB.bones.FootR){GZ.g.updateMatrixWorld(true);[GLB.bones.FootL,GLB.bones.FootR].forEach((b,i)=>{const f=STEP.feet[i];_stP.setFromMatrixPosition(b.matrixWorld);const y=_stP.y-g.pos.y,vy=(y-f.y)/Math.max(dt,1e-3);
   f.low=Math.min(f.low+dt*.02,y);   // slowly-rising floor estimate
   // a foot that lifted and has come back down to the floor has landed
   if(y>f.low+.012)f.up=true;else if(f.up&&y<f.low+.005&&G.t-f.t>.12){f.up=false;f.t=G.t;stepSound(i,spd);}f.y=y;f.vy=vy;});return;}
 // fallback goose: legs swing with sin(g.ph); a foot lands at each extreme of the swing
 const k=Math.floor((g.ph-Math.PI/2)/Math.PI);if(k!==STEP.ph){STEP.ph=k;stepSound(k&1,spd);}}
function gooseAnim(dt){if(goose.rag){gooseRagAnim(dt);return;}const g=goose,Z=GZ;Z.g.position.copy(g.pos);Z.g.rotation.y=g.h;
 const spd=Math.abs(g.speed);g.ph+=dt*(spd*6.5+(g.swim?2:0));const s=Math.sin(g.ph),a=clamp(spd/2.5,0,1.5);
 let by=.44,brz=0,brx=0;
 if(g.swim){by=.53+Math.sin(G.t*2)*.015;brz=Math.sin(G.t*1.3)*.03;}else if(g.sit){by=.26;}else{by=.44+Math.abs(Math.cos(g.ph))*.035*a;brz=s*.09*a;brx=-.08*clamp(spd/5,0,1);}
 if(g.crouch&&!g.swim&&!g.sit)by-=.08;
 if(g.idle==='shake'){brz+=Math.sin(G.t*40)*.15;}
 Z.body.position.y=lerp(Z.body.position.y,by,1-Math.exp(-12*dt));Z.body.rotation.z=brz;Z.body.rotation.x=lerp(Z.body.rotation.x,brx+(g.air?-.2:0),.2);
 Z.legs[0].visible=Z.legs[1].visible=!g.sit;
 Z.legs[0].rotation.x=g.air?.6:s*.55*a+(g.swim?Math.sin(G.t*6)*.4:0);Z.legs[1].rotation.x=g.air?.6:-s*.55*a+(g.swim?-Math.sin(G.t*6)*.4:0);
 // wings
 let wo=0,wf=0;if(keys.KeyG&&!G.paused){wo=1.55;wf=0;}else if(g.flapT>0||g.air){wo=1.15;wf=g.jet?.3:1;}else if(g.hissT>0){wo=.9;}else if(spd>4.5){wo=.55;wf=.35;}else if(g.idle==='stretch'){wo=1.3;}else if(g.idle==='shake')wo=.25;
 const wv=Math.sin(G.t*24)*.55*wf;Z.wings[0].rotation.z=lerp(Z.wings[0].rotation.z,-(wo+wv),.3);Z.wings[1].rotation.z=lerp(Z.wings[1].rotation.z,wo+wv,.3);
 Z.wings[0].rotation.y=lerp(Z.wings[0].rotation.y,-wo*.3,.3);Z.wings[1].rotation.y=lerp(Z.wings[1].rotation.y,wo*.3,.3);
 // head target
 let hx=0,hy=.56,hz=.5,yaw=0,pitch=0;
 const bob=Math.sin(g.ph*2)*.03*a;hz+=bob;
 if(spd>4.5&&!g.swim){hy=.42;hz=.66;pitch=.25;}
 if(g.crouch){hy=.35;hz=.62;pitch=.2;}
 if(g.hissT>0){hy=.2;hz=.78;pitch=-.1;}
 if(g.honkT>0){hy=.68;hz=.5;pitch=-.35;}
 if(g.peckT>0){const p=Math.sin((1-g.peckT/.3)*Math.PI);hy=lerp(.5,-.15,p);hz=lerp(.5,.75,p);pitch=lerp(0,1.1,p);}
 if(g.eatT>0){hy=.2+Math.abs(Math.sin(G.t*14))*.06;hz=.7;pitch=.8;}
 if(g.idle==='graze'){hy=-.2;hz=.65;pitch=1.2+Math.sin(G.t*10)*.1;}
 if(g.idle==='preen'){hx=.18;hy=.18;hz=.05;yaw=2.3;pitch=.6;}
 if(g.idle==='look'){yaw=Math.sin(G.t*1.5)*1.1;}
 if(g.idle==='stretch'){hy=.75;hz=.5;pitch=-.5;}
 if(g.sleep){hx=.15;hy=.12;hz=-.05;yaw=2.6;pitch=.4;}else if(g.sit&&!g.idle){hy=.5;}
 if(g.holding&&g.peckT<=0&&g.eatT<=0){pitch=Math.min(pitch,.1);}
 // look at nearby people
 if(!g.idle&&g.peckT<=0&&g.honkT<=0&&!g.sleep){let best=null,bd=9;for(const n of NPCS){if(n.active===false)continue;const d=dist(n.pos,g.pos);if(d<bd){bd=d;best=n;}}if(dist(DOG.pos,g.pos)<bd)best=DOG;
  if(best){const rel=angD(g.h,Math.atan2(best.pos.x-g.pos.x,best.pos.z-g.pos.z));if(Math.abs(rel)<2)yaw=clamp(rel,-1.1,1.1);}}
 if(Math.abs(yaw)>0&&!g.idle){hx+=Math.sin(yaw)*.08;}
 Z.hc.x=lerp(Z.hc.x,hx,1-Math.exp(-14*dt));Z.hc.y=lerp(Z.hc.y,hy,1-Math.exp(-14*dt));Z.hc.z=lerp(Z.hc.z,hz,1-Math.exp(-14*dt));Z.hyaw+=angD(Z.hyaw,yaw)*(1-Math.exp(-10*dt));Z.hpitch=lerp(Z.hpitch,pitch,1-Math.exp(-12*dt));
 Z.head.position.copy(Z.hc);Z.head.rotation.set(Z.hpitch,Z.hyaw,0,'YXZ');
 Z.lowB.rotation.x=(g.honkT>0||g.hissT>0)?.45+Math.sin(G.t*50)*.05:0;
 if(Z.prop)Z.prop.rotation.y+=dt*(g.air?40:8);if(Z.capeG)Z.capeG.rotation.x=(g.air?.35:Math.min(.3,spd*.05))+Math.sin(G.t*12)*.03*(spd+(g.air?3:0));if(Z.cape)Z.cape.rotation.x=-1.3+(g.air?.5:Math.min(.6,spd*.1))+Math.sin(G.t*12)*.06*(spd+(g.air?3:0));if(Z.flames)for(const f of Z.flames){f.visible=!!g.jet;f.scale.y=rand(.7,1.3);}
 // neck bezier
 const B=Z.neckBase,H=Z.hc;const cx=H.x*.3,cy=B.y+(H.y-B.y)*.7,cz=B.z-.06+(H.z-B.z)*.05;
 for(let i=0;i<Z.neck.length;i++){const t=(i+1)/(Z.neck.length+1),u=1-t;Z.neck[i].position.set(u*u*B.x+2*u*t*cx+t*t*H.x,u*u*B.y+2*u*t*cy+t*t*H.y-.03,u*u*B.z+2*u*t*cz+t*t*H.z-.02);}
 Z.g.visible=true;
 if(GLB.ok){let st='Idle',ts=1;if(keys.KeyG&&!G.paused){st='Flap';ts=.35;}else if(g.flapT>0||g.air){st='Flap';ts=g.jet?.6:1.7;}else if(g.peckT>0||g.eatT>0||g.idle==='graze'){st='Peck';ts=2.6;}else if(g.honkT>0||g.hissT>0){st='Honk';ts=2.2;}else if(spd>4.2&&!g.swim){st='Run';ts=spd/5.7;}else if(spd>.25){st='Walk';ts=Math.max(.5,spd/2.3);}
  glbPlay(st);GLB.actions[st].timeScale=ts;glbBase(0);GLB.mixer.update(dt);glbBase(1);const yOff=g.swim?-.25:g.sit?-.2:g.crouch?-.07:0;GLB.root.position.y=lerp(GLB.root.position.y,yOff,.2);GLB.root.rotation.z=g.idle==='shake'?Math.sin(G.t*40)*.12:0;
  if(st!=='Peck'&&GLB.bones.Head){GLB.bones.Head.rotation.y+=Z.hyaw*.8;GLB.bones.Head.rotation.x+=Z.hpitch*.4;}detPostAnim(dt);}}

/* The mixer only writes a bone when its value changes, so with dt 0 (paused, scrubbing a cutscene) the head turn and
   the fidgets added after it would pile up frame on frame and the head spins. Put every bone back to the mixer's own
   pose before each update (0), and note that pose after it (1). */
function glbBase(after){const B=GLB.bones;if(!B)return;const Q=GLB._bq||(GLB._bq=new Map());
 for(const k in B){const b=B[k];if(!b||!b.quaternion)continue;if(after){let q=Q.get(b);if(!q)Q.set(b,q=new THREE.Quaternion());q.copy(b.quaternion);}else{const q=Q.get(b);if(q)b.quaternion.copy(q);}}}
/* ---------- cars ---------- */
const cp={x:0,z:0,dx:0,dz:0};
/* ---------- traffic cop ----------
   Officer Friendly patrols with traffic. Speed past him (over 50 mph) or crash near him and the lights come on:
   stop the car and you get a ticket. Don't, and it becomes a real chase. */
const TCOP={car:null,st:'patrol',t:0,why:'',fine:0,stopT:0};
function tcopMake(){const c=vehicleFor('police');Object.assign(c,{v:0,vmax:9.5,hornCD:0,blocked:false,pos:V(),dir:{x:0,z:1},name:'Officer Friendly',h:1.6,sayCD:0,bubbleT:0,voice:110,lines:{block:['Move along.','Traffic division. Clear the road, please.']},label:'the traffic cop’s cruiser',tcop:true});c.lr.emissiveIntensity=.15;c.lb.emissiveIntensity=.15;cars.push(c);TCOP.car=c;}
function tcopRejoin(c){const a=NAV.near(c.pos.x,c.pos.z);const b=pick(NAV.adj[a]);c.tr={path:[a,b]};while(c.tr.path.length<7)c.tr.path.push(trafPick(c.tr.path[c.tr.path.length-1],c.tr.path[c.tr.path.length-2]));c.lr.emissiveIntensity=.15;c.lb.emissiveIntensity=.15;TCOP.st='patrol';c.copMode=false;}
function tcopOffense(why,fine){const c=TCOP.car;if(!c||TCOP.st!=='patrol'||!DRV.car||DRV.car===c||G.prison||RESP.length||c.stolen||G.t<(TCOP.cool||0))return;if(dist(c.pos,DRV.car.pos)>34)return;
 TCOP.st='pursue';TCOP.t=0;TCOP.why=why;TCOP.fine=fine;TCOP.stopT=0;c.copMode=true;c.tr=null;c.sp=c.v;c.hd=Math.atan2(c.dir.x,c.dir.z);sayText(c,'Pull over!',true);
 toast(`<em>🚨 Traffic stop.</em>${esc(why)}. Pull over: stop the car and wait. Or don’t.`,'bad');}
function tcopUpdate(c,dt){TCOP.t+=dt;const fl=Math.sin(G.t*14)>0;c.lr.emissiveIntensity=fl?3:.2;c.lb.emissiveIntensity=fl?.2:3;if(AC&&G.t>(TCOP.sirT||0)){TCOP.sirT=G.t+.55;sTone(c.pos,TCOP.hi?960:720,TCOP.hi?720:960,.5,'sawtooth',.045);TCOP.hi=!TCOP.hi;}
 const d=DRV.car;if(!d||d===c){if(!d&&TCOP.st==='pursue'){chaos(18,'Ran from a traffic stop on foot',goose.pos);toast('<em>Bailed out.</em>Officer Friendly is calling it in.','bad');}TCOP.cool=G.t+60;tcopRejoin(c);return;}
 const tx=d.pos.x-Math.sin(d.hd||0)*7,tz=d.pos.z-Math.cos(d.hd||0)*7;navAI(c,tx,tz,26,dt);
 const gap=dist(c.pos,d.pos);if(Math.abs(d.sp||0)<1&&gap<14){TCOP.stopT+=dt;if(TCOP.stopT>1.2&&TCOP.st==='pursue'){TCOP.st='talk';tcopTicket();}}else TCOP.stopT=0;
 if(TCOP.st==='pursue'&&TCOP.t>22){chaos(28,'Fled a traffic stop',d.pos);toast('<em>Fleeing a traffic stop.</em>Officer Friendly has called for backup.','bad');TCOP.cool=G.t+90;tcopRejoin(c);}}
function tcopTicket(){const c=TCOP.car,fine=TCOP.fine;sayText(c,'License and registration.',true);
 showDlg('Officer Friendly · Traffic Division',`“${TCOP.why}. That’s a $${fine} ticket. You do not have a license. Or registration. Or hands. I’m going to write it anyway.”`,[
  [`Pay the ticket ($${fine})`,()=>{if(SAVE.cash>=fine){SAVE.cash-=fine;persist();toast(`<em>Ticket paid.</em>$${fine}. Drive safe. Or at least slower.`);}else{const br=fine*2;addBread(-Math.min(SAVE.bread,br),'',true);toast(`<em>No cash.</em>He took ${Math.min(SAVE.bread,br)} bread instead. He seemed confused about it.`);}TCOP.cool=G.t+45;tcopRejoin(c);}],
  ['Honk at the officer',()=>{sayText(c,'…Okay. Step out of the vehicle.',true);chaos(30,'Honked at a police officer',goose.pos);TCOP.cool=G.t+90;tcopRejoin(c);}],
  ['Floor it',()=>{chaos(28,'Fled a traffic stop',goose.pos);toast('<em>You floored it.</em>That’s a chase now.','bad');TCOP.cool=G.t+90;tcopRejoin(c);}]]);}
function tcopWatch(dt){const c=TCOP.car,d=DRV.car;if(!c||!d||TCOP.st!=='patrol')return;const mph=Math.abs(d.sp||0)*2.237;if(mph>50&&dist(c.pos,d.pos)<28)tcopOffense(`Doing ${Math.round(mph)} in a 25`,Math.min(150,20+Math.round((mph-25)*1.5)));}
function carsUpdate(dt){let stopped=0,blockedAny=false;if(!TCOP.car)tcopMake();trafInit();tcopWatch(dt);trafLights(dt);knockUpdate(dt);for(const c of ALLCARS())carBumpObjs(c);
 for(const c of cars){c.hornCD-=dt;c.sayCD-=dt;if(c.copMode){tcopUpdate(c,dt);continue;}if(c.stolen){if(c.v<.6)stopped++;continue;}if(c.selfDrive)continue;
  const ahead=c.tr?{d:1e9,o:null}:cars.filter(o=>o!==c&&o.lane===c.lane&&!o.stolen).reduce((m,o)=>{const ds=((o.s-c.s)%c.lane.L+c.lane.L)%c.lane.L;return ds<m.d?{d:ds,o}:m;},{d:1e9,o:null});
  let tv=c.vmax;if(ahead.o){const gap=ahead.d-(ahead.o.L+c.L)/2;tv=Math.min(tv,Math.max(0,(gap-2.2)*1.6));}
  c.blocked=false;c.stopT=Math.max(0,(c.stopT||0)-dt);if(c.stopT>0)tv=0;if(c.flatN){tv=Math.min(tv,c.flatN>=3?0:2.2);if(G.t-c.flatT>80&&!c.lostW)unflat(c);}
  const fx=c.dir.x,fz=c.dir.z;const chk=(p,isG)=>{const rx=p.x-c.pos.x,rz=p.z-c.pos.z;const fw=rx*fx+rz*fz,lat=Math.abs(rx*fz-rz*fx);if(fw>-.5&&fw<c.L/2+(isG&&(EQ('vest')||EQ('sirenhat'))?16:9)&&lat<1.6){tv=Math.min(tv,Math.max(0,(fw-c.L/2-1.6)*1.5));if(isG)c.blocked=true;return fw;}return null;};
  const gf=goose.pos.y<1&&!DRV.car?chk(goose.pos,true):null;if(DRV.car)chk(DRV.car.pos,true);for(const r of RESP)if(r.car.g.visible&&r.car!==DRV.car)chk(r.car.pos,false);for(const o of cars)if((o.stolen||(o.selfDrive&&o.g.visible)||(c.tr&&o!==c&&!o.stolen&&!(c.ghostT>0)))&&o!==DRV.car)chk(o.pos,false);if(c.tr){const tc=trafControl(c,dt);const free=tc>1e8;tv=Math.min(tv,tc);
   // two cars nosed into each other at a junction: after a while one squeezes past
   c.ghostT=Math.max(0,(c.ghostT||0)-dt);if(free&&c.v<.3&&!c.blocked&&tv<.5)c.waitT=(c.waitT||0)+dt;else c.waitT=0;if(c.waitT>5){c.waitT=0;c.ghostT=2.5;}}for(const o of PARKED)if(onRoad(o.pos.x,o.pos.z))chk(o.pos,false);if(TRUCK.g.visible&&onRoad(TRUCK.pos.x,TRUCK.pos.z)&&DRV.car!==TRUCK)chk(TRUCK.pos,false);for(const n of NPCS)if(n.active!==false)chk(n.pos,false);chk(DOG.pos,false);for(const f of FRIENDS)if(f.follow)chk(f.pos,true);
  for(const t of TREES)if(t.state==='down'&&t.onRoad){const dx=Math.sin(t.fa),dz=Math.cos(t.fa);for(let k=1;k<=5;k++)chk({x:t.x+dx*k*1.1*t.s,z:t.z+dz*k*1.1*t.s},true);}
  let yield_=false;for(const r of RESP){const rc=r.car;if(rc===c||!rc.g.visible||rc.v<2||r.state==='leave')continue;if(Math.hypot(rc.pos.x-c.pos.x,rc.pos.z-c.pos.z)<26){yield_=true;break;}}if(DRV.car&&((DRV.car.lr&&DRV.car.siren)||EQ('sirenhat'))&&DRV.car.v>3&&Math.hypot(DRV.car.pos.x-c.pos.x,DRV.car.pos.z-c.pos.z)<26)yield_=true;if(yield_||c.hold){tv=0;c.pullT=Math.max(c.pullT||0,2.5);}c.pullT=Math.max(0,(c.pullT||0)-dt);c.off=approach(c.off||0,c.pullT>0?1.5:0,1.6*dt);
  if(c.tr){trafMove(c,tv,dt);}else{c.v=approach(c.v,tv,(tv<c.v?14:3.5)*dt);c.s+=c.v*dt;
  pathAt(c.lane,c.s,cp);{let px=cp.dz,pz=-cp.dx;const out=px*cp.x/RX+pz*cp.z/RZ>0;if(out!==(c.lane===LANES[1])){px=-px;pz=-pz;}cp.x+=px*(c.off||0);cp.z+=pz*(c.off||0);}c.pos.set(cp.x,0,cp.z);c.dir.x=cp.dx;c.dir.z=cp.dz;c.g.position.copy(c.pos);c.g.rotation.y=Math.atan2(cp.dx,cp.dz);}
  if(c.blocked&&!c.wasBlocked&&c.v>4.5&&G.t>(c.brakeCD||0)){c.brakeCD=G.t+5;playFile('brake',c.pos,.8);}c.wasBlocked=c.blocked;
  if(c.blocked){blockedAny=true;if(c.v<.3&&c.hornCD<=0){c.hornCD=rand(2.5,4.5);sHorn(c.pos);if(Math.random()<.6)say(c,'block');chaos(2,null,goose.pos);}}
  if(c.v<.6)stopped++;
  // bump
  if(gf!==null&&gf<c.L/2+.4&&c.v>1.5&&goose.bumpT<=0&&!goose.air&&!EQ('hardhat')){goose.bumpT=1.5;puff(goose.pos,8);const sx=goose.pos.x-c.pos.x,sz=goose.pos.z-c.pos.z;const lat=Math.sign(sx*fz-sz*fx)||1;goose.push.set(fz*lat*6+fx*3,0,-fx*lat*6+fz*3);goose.vy=3;goose.air=true;hurtGoose(10+c.v*2.2,'car');if(!playFile('crash',goose.pos,.6,1.2))sTone(goose.pos,400,200,.2,'square',.15);chaos(4,'Played chicken with traffic. Unharmed. Furious.',goose.pos);}
 }
 goose.bumpT-=dt;for(const c of ALLCARS()){c.alarmT=Math.max(0,c.alarmT-dt);if(c.parked&&c.flatN&&!c.lostW&&G.t-c.flatT>120)unflat(c);}
 P.traffic=blockedAny?stopped:0;if(blockedAny&&stopped>=4)complete('traffic');
 if(blockedAny&&stopped>=2&&!G.trafPost){G.trafPost=1;post('Westhaven Traffic Watch','Backup on the loop road. Cause: one (1) goose.');}}

/* ---------- birds/ducks ---------- */
function birdsUpdate(dt){for(const b of BIRDS){b.t-=dt;if(b.state==='ground'){if(dist(b.pos,goose.pos)<3.2&&!goose.hidden)scare(b);if(b.t<=0){b.t=rand(.4,2);b.rot+=rand(-1.5,1.5);}const hop=b.t%0.5<.1;b.pos.x+=Math.sin(b.rot)*dt*.3;b.pos.z+=Math.cos(b.rot)*dt*.3;b.g.rotation.x=hop?0:.3*Math.max(0,Math.sin(G.t*9+b.rot));b.wl.rotation.z=b.wr.rotation.z=0;}
 else{b.pos.addScaledVector(b.vel,dt);b.vel.y-=.6*dt;b.wl.rotation.z=Math.sin(G.t*40)*.9;b.wr.rotation.z=-b.wl.rotation.z;b.rot=Math.atan2(b.vel.x,b.vel.z);if(b.landAt){const dx=b.landAt.x-b.pos.x,dz=b.landAt.z-b.pos.z,dd=Math.hypot(dx,dz);b.vel.x=dx/Math.max(dd,.1)*Math.min(6,dd*2);b.vel.z=dz/Math.max(dd,.1)*Math.min(6,dd*2);b.vel.y=b.pos.y>1.2?-1.5:.5;if(dd<.3&&b.pos.y<1.5){b.pos.set(b.landAt.x,0,b.landAt.z);b.landAt=null;b.state='ground';b.t=rand(1,3);}}else if(b.t<=0){b.state='ground';b.t=1;b.pos.set(rand(-28,28),0,rand(-18,18));if(inPond(b.pos.x,b.pos.z,1.4))b.pos.x=20;}}
 b.g.position.copy(b.pos);b.g.rotation.y=b.rot;}
 if(Math.random()<dt*.25&&G.time>6&&G.time<20)sChirp(V(goose.pos.x+rand(-15,15),0,goose.pos.z+rand(-15,15)));
 for(const d of DUCKS){d.flee-=dt;if(d.line)continue;const near=goose.swim&&Math.hypot(POND.x+Math.cos(d.a)*POND.rx*d.r-goose.pos.x,POND.z+Math.sin(d.a)*POND.rz*d.r-goose.pos.z)<3;d.a+=d.sp*dt*(d.flee>0||near?4:1);const x=POND.x+Math.cos(d.a)*POND.rx*d.r,z=POND.z+Math.sin(d.a)*POND.rz*d.r;d.g.position.set(x,wY(x,z)-.01+Math.sin(G.t*2+d.a)*.01,z);d.g.rotation.y=Math.atan2(-Math.sin(d.a)*POND.rx,Math.cos(d.a)*POND.rz);}}


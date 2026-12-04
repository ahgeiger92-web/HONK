/* =====================================================================
   SPECIAL VEHICLE CONTROLS · keys that only mean something in a vehicle
   that has a job. Keys are action names, so rebinding still works.
     Police / feds   R siren & lights · E megaphone
     Fire truck      R siren & lights · F (hold) water cannon
     Ambulance       R siren & lights · E treat the injured nearby
     Forklift        R (hold) forks up · F (hold) forks down · E up/down
     Mower           R blades on/off      Tractor  R plough up/down
     Shopping cart   E load / dump        Rowboat  E fish
     Speedboat       R boost
   ===================================================================== */
const SPV={sirT:0,sirHi:false,megaT:0,treatT:0,hoseSnd:0,hoseChaos:0,fish:null,boostCD:0,warnT:0};
function spKind(c){if(!c||!c.lr)return null;const n=String(c.name||'');return n.startsWith('Agent')?'fed':n.startsWith('Firefighter')?'fire':n.startsWith('Paramedic')?'ambulance':'police';}
VEH2.forklift.vcarry=true;VEH2.cart1.vcarry=true;VEH2.cart2.vcarry=true;
function spLoad(c){return OBJS.filter(o=>o.heldBy===c);}
function spRelease(c,fling){for(const o of spLoad(c)){o.heldBy=null;o.rest=false;o.fkx=o.fky=o.fkz=0;if(o.vel){if(fling)o.vel.set(Math.sin(c.hd)*rand(1,3)+rand(-1,1),rand(1.5,3),Math.cos(c.hd)*rand(1,3)+rand(-1,1));else o.vel.set(0,0,0);}}}
function spLoose(x,z,r,maxMass){let b=[];for(const o of OBJS){if(o.gone||o.heldBy||o.worn||o.inv)continue;if((o.mass||1)>maxMass)continue;const d=Math.hypot(o.pos.x-x,o.pos.z-z);if(d<r)b.push([d,o]);}return b.sort((a,b)=>a[0]-b[0]).map(a=>a[1]);}
/* stack what's carried: forklift forks or the cart basket */
function spStack(c){let y=c.type==='forklift'?.06:.02;const L=spLoad(c);L.forEach((o,i)=>{if(c.type==='forklift'){o.fkx=0;o.fkz=.55;}else{o.fkx=(i%2?.14:-.14);o.fkz=.28;}o.fky=c.type==='forklift'?y:.6+Math.floor(i/2)*.25;if(c.type==='forklift')y+=(o.h||.3);});}
/* forklift: anything in a box in front of the forks, or a whole parked car */
function spForkZone(c){const fx=Math.sin(c.hd),fz=Math.cos(c.hd),L=[],cr=[];
 for(const o of OBJS){if(o.gone||o.heldBy||o.worn||o.inv||o.pos.y>.7)continue;const rx=o.pos.x-c.pos.x,rz=o.pos.z-c.pos.z,al=rx*fx+rz*fz,lt=rx*fz-rz*fx;if(al>c.L/2-.3&&al<c.L/2+1.7&&Math.abs(lt)<.9)L.push([al,o]);}
 for(const o of ALLCARS()){if(o===c||o.g.visible===false||!o.parked||o.liftBy||o.exploded||o.boat||o===DRV.car||o.open)continue;const rx=o.pos.x-c.pos.x,rz=o.pos.z-c.pos.z,al=rx*fx+rz*fz,lt=rx*fz-rz*fx;
  const half=Math.abs(Math.cos(o.hd-c.hd))*o.L/2+Math.abs(Math.sin(o.hd-c.hd))*o.W/2;if(al>c.L/2-.2&&al<c.L/2+half+.5&&Math.abs(lt)<1.1)cr.push([al,o]);}
 L.sort((a,b)=>a[0]-b[0]);cr.sort((a,b)=>a[0]-b[0]);return {objs:L.map(a=>a[1]),car:cr.length?cr[0][1]:null};}
function spForkGrab(c){const Z=spForkZone(c);
 if(Z.objs.length){const got=Z.objs.slice(0,4);for(const o of got)o.heldBy=c;spStack(c);sTone(c.pos,180,140,.25,'square',.06);toast(`<em>Forklift</em>Lifted: ${got.map(o=>esc(o.name||o.kind)).join(', ')}.`);if(got.length>=3&&!SAVE.det.forkStack){SAVE.det.forkStack=1;persist();toast('<em>Forklift</em>Three things at once. You are, technically, now a warehouse.');}return true;}
 if(Z.car){const o=Z.car,fx=Math.sin(c.hd),fz=Math.cos(c.hd),rx=o.pos.x-c.pos.x,rz=o.pos.z-c.pos.z;unparkCar(o);o.liftBy=c;o.lift={al:rx*fx+rz*fz,lt:rx*fz-rz*fx,dh:o.hd-c.hd};c.liftCar=o;
  if(c.vmax0f===undefined)c.vmax0f=c.vmax0;c.vmax0=c.vmax0f*.55;sNoise(c.pos,{len:.5,type:'lowpass',f:200,vol:.3});toast(`<em>Forklift</em>You lifted ${esc(carLabel(o))}. The forklift is not rated for this. Nobody here is rated for this.`);if(!o.owned)chaos(6,'Lifted a parked car with a forklift',o.pos);
  if(!o.noAlarm&&typeof carAlarm==='function')try{carAlarm(o);}catch(e){}return true;}
 return false;}
function spDropCar(c,quiet){const o=c.liftCar;if(!o)return;const h=o.g.position.y;o.g.position.y=0;o.liftBy=null;o.lift=null;c.liftCar=null;if(c.vmax0f!==undefined)c.vmax0=c.vmax0f;o.parked=true;o.dir={x:Math.sin(o.hd),z:Math.cos(o.hd)};parkCar(o);
 if(h>.9){sNoise(o.pos,{len:.6,type:'lowpass',f:160,vol:.5});try{carDamage(o,o.pos.x,o.pos.z,12+h*10,0,0);}catch(e){}if(!quiet)toast('<em>Forklift</em>That was higher than it needed to be. The car agrees.');}else if(!quiet)toast('<em>Forklift</em>Set down. Somewhere new. The owner will be confused.');}
function spKey(code){const c=DRV.car;if(!c)return false;const k=spKind(c);
 if(code==='KeyL'){hlToggle(c);return true;}
 if(k&&code==='KeyR'){c.siren=!c.siren;if(!c.siren){c.lr.emissiveIntensity=.2;c.lb.emissiveIntensity=.2;}sTone(c.pos,c.siren?600:400,c.siren?900:300,.15,'square',.06);toast(c.siren?'<em>Siren on.</em>Traffic pulls over for you. It doesn’t know who’s driving.':'<em>Siren off.</em>Just a goose in a government vehicle now.');return true;}
 if((k==='police'||k==='fed')&&code==='KeyE'){if(G.t<SPV.megaT)return true;SPV.megaT=G.t+2.2;spMegaphone(c,k);return true;}
 if(k==='ambulance'&&code==='KeyE'){if(G.t<SPV.treatT)return true;SPV.treatT=G.t+1.5;spTreat(c);return true;}
 if(c.type==='forklift'&&code==='KeyE'){c.forkT=c.forkY<.5?1:0;return true;}
 if((c.type==='mower'||c.type==='tractor')&&code==='KeyR'){c.toolUp=!c.toolUp;V2.lastX=null;sTone(c.pos,c.toolUp?300:180,c.toolUp?420:120,.25,'sawtooth',.06);toast(c.type==='mower'?(c.toolUp?'<em>Blades off.</em>Just driving a mower now. Recreationally.':'<em>Blades on.</em>Everything green is in danger.'):(c.toolUp?'<em>Plough up.</em>The tractor is just a tractor.':'<em>Plough down.</em>Anything green becomes a field.'));return true;}
 if(c.type==='cart'&&code==='KeyE'){spCart(c);return true;}
 if(c.type==='rowboat'&&code==='KeyE'){spFish(c);return true;}
 if(c.type==='speedboat'&&code==='KeyR'){if(G.t<SPV.boostCD){toast('<em>Boost</em>The engine is still recovering from the last one.');return true;}SPV.boostCD=G.t+9;c.boostT=2.6;sTone(c.pos,90,240,.8,'sawtooth',.14);chaos(2,'Opened up the speedboat',c.pos);return true;}
 return false;}
function spMegaphone(c,k){const L=k==='fed'?['FEDERAL WATERFOWL TASK FORCE. EVERYBODY BE NORMAL.','THIS IS A FEDERAL MATTER. GO INSIDE.','NOTHING TO SEE HERE. ESPECIALLY NOT A GOOSE.','HONK. That is federal for “disperse.”']:['PULL OVER.','THIS IS THE POLICE. PROBABLY.','STEP AWAY FROM THE BREAD.','HONK HONK. That means freeze.','YOU ARE ALL UNDER ARREST. FOR VIBES.','SIR. SIR. SIR.'];
 const line=pick(L);toast(`<em>Megaphone</em>“${line}”`);if(AC){sNoise(c.pos,{len:.9,type:'bandpass',f:1400,q:2,vol:.35});for(let i=0;i<4;i++)setTimeout(()=>sTone(c.pos,rand(280,420),rand(260,400),.18,'sawtooth',.08),i*160);}
 let n0=0;for(const n of NPCS){if(n.active===false||n.role==='animal'||n.sit||n.state==='hurt'||n.rag)continue;const d=dist(n.pos,c.pos);if(d>22)continue;n0++;n.state='flee';n.stateT=2.4;n.sayCD=0;if(Math.random()<.5)sayText(n,pick(['Is that… the goose?','Yes officer!','I didn’t do anything!','Why is the police car honking?','That’s a goose. In a cruiser.','I’m going inside.']),true);}
 if(n0)chaos(3,'Abused a police megaphone',c.pos);}
function spTreat(c){let n0=0;for(const n of [...HURT]){if(!n||n.active===false||dist(n.pos,c.pos)>11)continue;n.treated=true;n.medicOn=false;relAdd(n,6,true);n0++;sayText(n,pick(['Thank you? I think?','Was that a goose paramedic?','I feel… better. Weirdly.','Do you take insurance?']),true);}
 if(!n0){toast('<em>Ambulance</em>Nobody nearby is hurt. Yet. You have a history.');return;}
 addCash(5*n0,'Ambulance call-out');sTone(c.pos,880,880,.15,'sine',.08);setTimeout(()=>sTone(c.pos,1100,1100,.2,'sine',.08),180);
 toast(`<em>Treated ${n0}.</em>You billed each of them $1,400. They paid $5. That’s how it works.`);if(!SAVE.det.medic){SAVE.det.medic=1;persist();post('Westhaven Neighbors (Admin)','A goose in an ambulance just bandaged Earl. Earl says it was “very professional.” We have questions.');}}
function spCart(c){const L=spLoad(c);const near=spLoose(c.pos.x+Math.sin(c.hd)*.8,c.pos.z+Math.cos(c.hd)*.8,2.2,12);
 if(near.length&&L.length<6){const o=near[0];o.heldBy=c;spStack(c);sNoise(c.pos,{len:.12,type:'highpass',f:2500,vol:.12});toast(`<em>Shopping cart</em>${esc(o.name||o.kind)} is in the cart. ${L.length+1}/6. You did not pay for it.`);if(L.length+1>=6&&!SAVE.det.cartFull){SAVE.det.cartFull=1;persist();chaos(4,'Filled a shopping cart with stolen goods',c.pos);}return;}
 if(L.length){spRelease(c,true);sNoise(c.pos,{len:.35,type:'highpass',f:1800,vol:.25});toast('<em>Shopping cart</em>You tip the cart. Everything goes everywhere. That was the plan.');return;}
 toast('<em>Shopping cart</em>Nothing nearby to put in it. Drive up to something and press E.');}
function spFish(c){if(Math.abs(c.sp)>1.2){toast('<em>Fishing</em>Stop the boat first. Even you know that.');return;}
 const F=SPV.fish;if(!F){SPV.fish={t:rand(3,9),bite:0};toast('<em>Fishing</em>You lean over the side and stare at the water. Press E when something bites.');return;}
 if(F.bite>0){SPV.fish=null;const r=Math.random();
  if(r<.45){addBread(2);toast('<em>Caught a fish.</em>You ate it immediately. +2 bread. You are a goose; this is allowed.');}
  else if(r<.65){addCash(4,'Sold a boot');toast('<em>Caught a boot.</em>Somebody at the pawn shop will want it. They do. $4.');}
  else if(r<.8){toast('<em>Caught a frog.</em>You lock eyes. It leaves. Mutual respect.');}
  else if(r<.93){addBread(1);toast('<em>Caught a sandwich.</em>Sealed in a bag. Under the pond. You don’t ask. +1 bread.');}
  else{addCash(20,'Pond treasure');toast('<em>Caught a wallet.</em>Gary’s. It has $20 in it. Had.');chaos(2,'Fished Gary’s wallet out of the pond',c.pos);}
  sNoise(c.pos,{len:.4,type:'bandpass',f:700,vol:.25});return;}
 SPV.fish=null;toast('<em>Fishing</em>You reel in nothing. Patience was never your thing.');}
/* water cannon: GEY particles (10-town-systems) from the roof, aimed where the truck points */
function spHose(c,dt){if(c.water===undefined)c.water=100;if(c.water<=0){if(G.t>SPV.warnT){SPV.warnT=G.t+3;toast('<em>Water cannon</em>Tank empty. It refills on its own. Slowly. Like a fire department.');}return;}
 c.water=Math.max(0,c.water-dt*9);const fx=Math.sin(c.hd),fz=Math.cos(c.hd);const nx=c.pos.x+fx*(c.L*.3),nz=c.pos.z+fz*(c.L*.3),ny=(c.roofY||1.6)+.35;const vx=fx*(c.sp||0),vz=fz*(c.sp||0);
 for(let k=0;k<6;k++){const i=GEY.i=(GEY.i+1)%GEY.n;GEY.life[i]=1.3;GEY.pos[i*3]=nx;GEY.pos[i*3+1]=ny;GEY.pos[i*3+2]=nz;const s=rand(15,19);GEY.vel[i].set(fx*s+vx+rand(-.8,.8),rand(2.5,4.2),fz*s+vz+rand(-.8,.8));}
 if(G.t>SPV.hoseSnd){SPV.hoseSnd=G.t+.35;sNoise(c.pos,{len:.45,type:'bandpass',f:1100,q:.5,vol:.3});}
 const inCone=(x,z,r)=>{const dx=x-nx,dz=z-nz,d=Math.hypot(dx,dz);return d<r&&d>.3&&(dx*fx+dz*fz)/d>.86?d:0;};
 for(const f of FIRES){if(f.out)continue;if(inCone(f.x,f.z,19)){extinguish(f,dt*1.6);if(f.out){skXP&&skXP('driving',2);if(!SAVE.det.hoseFire){SAVE.det.hoseFire=1;persist();toast('<em>Fire’s out.</em>You put out a fire. You might have started it. Both count.');}}}}
 for(const n of NPCS){if(n.active===false||n.role==='animal')continue;const d=inCone(n.pos.x,n.pos.z,17);if(!d)continue;if(n.wetCD<=0)soakNPC(n,c.pos);if(d<8&&!n.rag&&G.t>(n.hoseT||0)){n.hoseT=G.t+4;blastNPC(n,nx,nz,6,`Power-washed ${n.name} off their feet`);}}
 for(const o of OBJS){if(o.gone||o.heldBy||o.worn||!o.vel)continue;const d=inCone(o.pos.x,o.pos.z,14);if(!d)continue;o.rest=false;const p=dt*28/Math.max(1,(o.mass||1));o.vel.x+=fx*p;o.vel.z+=fz*p;o.vel.y=Math.max(o.vel.y,1.2);}
 for(const w of WILD){if(!w||!w.pos)continue;if(inCone(w.pos.x,w.pos.z,14)&&w.amb)w.flee=Math.max(w.flee||0,3);}
 if(G.t>SPV.hoseChaos){SPV.hoseChaos=G.t+6;chaos(2,'Hosed down the neighbourhood',c.pos);}}
DET.tick.push(dt=>{const c=DRV.car;
 // fire trucks top themselves up when nobody's spraying, parked or not
 for(const r of RESP)if(r.car&&r.car.water!==undefined&&r.car!==c)r.car.water=Math.min(100,r.car.water+dt*4);
 if(!c){SPV.fish=null;return;}const k=spKind(c);
 if(k){if(c.siren){const fl=Math.sin(G.t*14)>0;c.lr.emissiveIntensity=fl?2.5:.2;c.lb.emissiveIntensity=fl?.2:2.5;
   if(AC&&G.t>SPV.sirT){SPV.sirT=G.t+.42;SPV.sirHi=!SPV.sirHi;const f=k==='fire'?(SPV.sirHi?520:390):k==='ambulance'?(SPV.sirHi?960:720):(SPV.sirHi?1050:760);sTone(c.pos,f,f*1.02,.4,'square',.06);}}
  if(k==='fire'){if(keys.KeyF)spHose(c,dt);else if(c.water!==undefined)c.water=Math.min(100,c.water+dt*4);}}
 if(c.type==='forklift'){const up=keys.KeyR,dn=keys.KeyF;if(up||dn)c.forkT=null;const y0=c.forkY;
  if(up)c.forkY=Math.min(1,c.forkY+dt*.7);else if(dn)c.forkY=Math.max(0,c.forkY-dt*.7);else if(c.forkT!=null)c.forkY=approach(c.forkY,c.forkT,dt*.9);
  if(c.forkY>y0&&y0<.3&&!spLoad(c).length&&!c.liftCar&&G.t>(c.grabCD||0)){if(!spForkGrab(c))c.grabCD=G.t+.5;}if(y0>=.06&&c.forkY<.06){if(spLoad(c).length){spRelease(c,false);toast('<em>Forklift</em>Set down. Gently. Mostly.');}if(c.liftCar)spDropCar(c);}
  if(Math.abs(c.forkY-y0)>1e-4&&AC&&G.t>(SPV.fkS||0)){SPV.fkS=G.t+.25;sTone(c.pos,c.forkY>y0?260:200,c.forkY>y0?300:170,.25,'sawtooth',.03);}}
 if(c.type==='speedboat'){if(c.vmax0b===undefined){c.vmax0b=c.vmax0;c.acc0b=c.acc0;}c.boostT=Math.max(0,(c.boostT||0)-dt);c.vmax0=c.vmax0b*(c.boostT>0?1.7:1);c.acc0=c.acc0b*(c.boostT>0?2.4:1);if(c.boostT>0&&Math.random()<dt*20)puff(V(c.pos.x-Math.sin(c.hd)*c.L*.6,.15,c.pos.z-Math.cos(c.hd)*c.L*.6),1,0xffffff);}
 if(c.type==='rowboat'&&SPV.fish){const F=SPV.fish;if(Math.abs(c.sp)>1.5){SPV.fish=null;toast('<em>Fishing</em>You moved. The fish noticed.');}
  else if(F.bite>0){F.bite-=dt;if(F.bite<=0){SPV.fish=null;toast('<em>Fishing</em>It got away. It was huge. Nobody will believe you.');}}
  else{F.t-=dt;if(F.t<=0){F.bite=1.6;ripple(c.pos.x+Math.cos(c.hd)*1,c.pos.z-Math.sin(c.hd)*1,.8);sTone(c.pos,900,1400,.12,'sine',.12);toast('<em>Something bit!</em>Press E. Now. NOW.');}}}});
/* key hints for the driving prompt (14-camera-hud-map) */
function spHint(c){if(!c)return '';return spHint2(c)+(c.type==='cart'||c.type==='rowboat'?'':` &nbsp; <span class="kbd">L</span> ${c.hl?'Lights off':'Lights'}`);}
function spHint2(c){const K=(a,b)=>` &nbsp; <span class="kbd">${a}</span> ${b}`;const k=spKind(c);
 if(k==='fire')return K('R',c.siren?'Siren off':'Siren')+K('F','Water cannon (hold)')+(c.water!==undefined&&c.water<100?` · tank ${Math.round(c.water)}%`:'');
 if(k==='ambulance')return K('R',c.siren?'Siren off':'Siren')+K('E','Treat the injured');
 if(k)return K('R',c.siren?'Siren off':'Siren')+K('E','Megaphone');
 if(c.type==='forklift'){let t='Lift';if(c.liftCar)t='Lower '+carLabel(c.liftCar);else if(spLoad(c).length)t='Lower';else if(c.forkY<.3){const Z=spForkZone(c);t=Z.objs.length?'Lift: '+esc(Z.objs[0].name||Z.objs[0].kind)+(Z.objs.length>1?` +${Z.objs.length-1}`:''):Z.car?'Lift: '+carLabel(Z.car):'Lift (nothing on the forks)';}else t='Lower';return K('R/F','Forks up/down')+K('E',t);}
 if(c.type==='mower')return K('R',c.toolUp?'Blades on':'Blades off');
 if(c.type==='tractor')return K('R',c.toolUp?'Plough down':'Plough up');
 if(c.type==='cart'){const n=spLoad(c).length;return K('E',n?`Load / dump (${n}/6)`:'Load');}
 if(c.type==='rowboat')return K('E',SPV.fish?(SPV.fish.bite>0?'REEL IN':'Waiting…'):'Fish');
 if(c.type==='speedboat')return K('R','Boost');
 return '';}
/* getting out drops whatever the vehicle was carrying */
{const _ex=exitCar;exitCar=function(){const c=DRV.car;if(c&&c.liftCar)spDropCar(c);if(c&&c.vcarry&&spLoad(c).length){spRelease(c,c.type==='cart');c.forkY=0;c.forkT=null;}SPV.fish=null;return _ex.apply(this,arguments);};}
/* ---- headlights: L in anything with lamps. One spotlight follows the car you drive (made up front, so
   switching it on never recompiles every material in town); the lamps themselves glow. ---- */
const HL={shared:M(0xffffff,{emi:0xfff6d8,emissiveIntensity:.6})};
{HL.spot=new THREE.SpotLight(0xfff1d6,0,42,.5,.55,1.3);HL.spot.castShadow=false;HL.tgt=new THREE.Object3D();HL.spot.target=HL.tgt;scene.add(HL.spot);scene.add(HL.tgt);}
function hlToggle(c){if(c.type==='cart'||c.type==='rowboat'){toast('<em>Lights</em>It doesn’t have any. You could honk at the dark.');return;}
 if(!c.hlMats){c.hlMats=[];c.g.traverse(o=>{if(o.isMesh&&o.material===HL.shared){o.material=HL.shared.clone();c.hlMats.push(o.material);}});}
 c.hl=!c.hl;for(const m of c.hlMats)m.emissiveIntensity=c.hl?3:.6;sTone(c.pos,1400,1400,.04,'square',.05);
 if(c.hl&&!SAVE.det.hlTip){SAVE.det.hlTip=1;persist();toast('<em>Headlights.</em>You found the switch. With your beak. It took a while.');}}
DET.tick.push(()=>{HL.shared.emissiveIntensity=isNight()?1.6:.6;const c=DRV.car;const on=!!(c&&c.hl&&!INSIDE);if(!on){if(HL.spot.intensity)HL.spot.intensity=0;return;}
 const fx=Math.sin(c.hd),fz=Math.cos(c.hd);HL.spot.position.set(c.pos.x+fx*(c.L/2+.1),(c.boat?.6:.85),c.pos.z+fz*(c.L/2+.1));HL.tgt.position.set(c.pos.x+fx*(c.L/2+14),0,c.pos.z+fz*(c.L/2+14));
 HL.spot.intensity=isNight()?3.4:1.1;});
/* a lifted car rides the forks */
DET.tick.push(()=>{const c=VEH2.forklift;const o=c&&c.liftCar;if(!o)return;const fx=Math.sin(c.hd),fz=Math.cos(c.hd),L=o.lift;o.hd=c.hd+L.dh;o.pos.set(c.pos.x+fx*L.al+fz*L.lt,0,c.pos.z+fz*L.al-fx*L.lt);o.g.position.set(o.pos.x,c.forkY*1.4,o.pos.z);o.g.rotation.y=o.hd;o.dir={x:Math.sin(o.hd),z:Math.cos(o.hd)};});
/* lumber yard stock: things a forklift is for */
for(const [k,n,x,z,ry] of [['pallet','Pallet',166.5,86.6,0],['crate','Crate of nails',166.5,86.6,0],['crate','Crate of “misc.”',167.6,89.4,.3],['pallet','Pallet',165.2,91.6,1.57],['crate','Crate of hinges',169,85.2,-.2]]){const o=addObj(k,n,x,k==='crate'&&n==='Crate of nails'?.15:0,z,'none',{rotY:ry});if(o.kind==='crate'&&o.pos.y>0)o.rest=false;}
/* ---- bailing out: a car you leave at speed keeps going until friction or something solid stops it ---- */
const COAST=[];
{const _ex=exitCar;exitCar=function(){const c=DRV.car;const sp=c?(c.vel?c.vel.length():Math.abs(c.sp||0)):0;const vel=c&&c.vel?c.vel.clone():c?V(Math.sin(c.hd)*(c.sp||0),0,Math.cos(c.hd)*(c.sp||0)):null;
 const r=_ex.apply(this,arguments);
 if(c&&sp>2.5&&!c.boat&&!c.liftCar&&!G.prison&&!INSIDE&&!(G.cut>0)){unparkCar(c);c.coast=vel;c.coastT=0;if(!COAST.includes(c))COAST.push(c);
  if(sp>9){hurtGoose(Math.min(12,sp*.6),'Bailed out of a moving car');toast(pick(['<em>Bailed out.</em>A tuck and roll. Mostly a roll.','<em>Bailed out.</em>Stunt goose. Unpaid.','<em>Bailed out.</em>The car didn’t notice. It kept going.']));}
  else toast('<em>Bailed out.</em>The car keeps going without you. It doesn’t need you. It never did.');
  if(!c.owned)chaos(3,'Let a car drive itself',c.pos);}
 return r;};}
DET.tick.push(dt=>{for(let i=COAST.length-1;i>=0;i--){const c=COAST[i];if(c===DRV.car||c.exploded||c.g.visible===false){c.coast=null;COAST.splice(i,1);continue;}const v=c.coast;
 const sp=v.length();const fr=(onRoad(c.pos.x,c.pos.z)?2.2:4.2)*dt;if(sp<=fr+.15){c.coast=null;COAST.splice(i,1);c.v=0;c.sp=0;c.parked=true;c.dir={x:Math.sin(c.hd),z:Math.cos(c.hd)};parkCar(c);continue;}
 v.multiplyScalar((sp-fr)/sp);c.coastT+=dt;c.hd+=Math.sin(c.coastT*1.7)*.04*dt*Math.min(1,sp/8);// it drifts a little; nobody is steering
 const p0x=c.pos.x,p0z=c.pos.z;c.pos.x+=v.x*dt;c.pos.z+=v.z*dt;
 let hit=0;const q=V(c.pos.x,0,c.pos.z);collide(q,Math.min(c.W,c.L)/2,0,c);const pushed=Math.hypot(q.x-c.pos.x,q.z-c.pos.z);if(pushed>.02){c.pos.x=q.x;c.pos.z=q.z;hit=Math.max(hit,sp);}
 for(const o of ALLCARS()){if(o===c||o.g.visible===false||o.liftBy)continue;const ov=carOverlap(c,o);if(ov){c.pos.x+=ov.nx*ov.d;c.pos.z+=ov.nz*ov.d;hit=Math.max(hit,sp);if(sp>3){try{carDamage(o,c.pos.x,c.pos.z,sp*2.2,v.x,v.z);}catch(e){}if(!o.noAlarm)try{carAlarm(o);}catch(e){}}}}
 for(const n of NPCS){if(n.active===false||n.state==='hurt'||n.rag)continue;const dx=n.pos.x-c.pos.x,dz=n.pos.z-c.pos.z;if(dx*dx+dz*dz<Math.pow(c.L/2+.3,2)&&sp>2.5){const d=Math.hypot(dx,dz)||1;knockNPC(n,dx/d,dz/d,sp,c);chaos(5,`A driverless car hit ${n.name}`,n.pos);}}
 if(inPond(c.pos.x,c.pos.z,.9)&&!c.sunk){c.sunk=1;c.coast=null;COAST.splice(i,1);sSplash(c.pos);ripple(c.pos.x,c.pos.z,3);c.g.position.y=-.55;c.g.rotation.x=.12;c.v=c.sp=0;toast('<em>Splash.</em>The car is in the pond now. That’s where it lives.');chaos(8,'Parked a car in the pond',c.pos);continue;}
 if(hit>0){if(hit>3.5){try{carDamage(c,c.pos.x+v.x*.1,c.pos.z+v.z*.1,hit*2.5,v.x,v.z);}catch(e){}sNoise(c.pos,{len:.5,type:'lowpass',f:300,vol:Math.min(.6,hit*.05)});if(typeof crashFx==='function')try{crashFx(c,hit);}catch(e){}}
  const n=Math.hypot(c.pos.x-p0x-v.x*dt,c.pos.z-p0z-v.z*dt)>0?1:1;v.multiplyScalar(hit>6?.15:.35);if(v.length()<1){v.set(0,0,0);}}
 c.g.position.x=c.pos.x;c.g.position.z=c.pos.z;c.g.rotation.y=c.hd;c.dir={x:Math.sin(c.hd),z:Math.cos(c.hd)};c.v=v.length();
 for(const w of (c.wheels||[]))if(w.m)w.m.rotation.x+=c.v*dt/.3;}});

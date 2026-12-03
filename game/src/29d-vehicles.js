/* =====================================================================
   MORE VEHICLES · V to take them, like any car. Open vehicles show the goose
   in the seat (no SEATG). Per-vehicle limits ride on the car object:
   vmax0 / acc0 (top speed, acceleration), coast (rolling friction), boat
   (water only, see driveUpdate), nofuel, noAlarm.
   - Forklift (lumber yard): E raises the forks and picks up what's in front.
   - Golf cart (mini golf). Beeps in reverse.
   - Riding mower (a front lawn): mows stripes into the grass. Tips by day.
   - Tractor (the cow pasture): slow, heavy, leaves furrows.
   - Shopping carts (the market): you ride in it. It does not stop well.
   - Rowboat (the pond), speedboat (Lake Westhaven).
   ===================================================================== */
function vehOpen(g,L,W,seatY,type,o){g.rotation.order='YXZ';g.traverse(m=>{if(m.isMesh)m.castShadow=true;});return Object.assign({g,L,W,wheels:[],roofY:seatY+.62,type,flat:[0,0,0,0],flatN:0,alarmT:0,open:true,noAlarm:true},o||{});}
function vehWheel(g,r,w,x,y,z,mat){const wh=cyl(r,r,w,mat||M(0x161616,{roughness:.85}),x,y,z,g,12);wh.rotation.z=Math.PI/2;return {m:wh,lx:x,lz:z};}
function makeForklift(){const g=new THREE.Group(),y=M(0xf2b705,{roughness:.5}),dk=M(0x222222);box(1.1,.6,1.7,y,0,.55,-.1,g);box(1,.5,.5,M(0x333333),0,.6,-.9,g);// counterweight
 box(.5,.12,.5,dk,0,.92,-.1,g);box(.45,.4,.08,dk,0,1.15,-.35,g);for(const x of [-.5,.5])for(const z of [-.7,.5])cyl(.03,.03,1.3,dk,x,1.5,z,g,5);box(1.1,.05,1.3,dk,0,2.15,-.1,g);
 for(const x of [-.35,.35])box(.08,2.3,.08,dk,x,1.15,.85,g);const forks=new THREE.Group();forks.position.set(0,.12,.95);g.add(forks);for(const x of [-.25,.25])box(.12,.05,1,M(0x777777,{metalness:.6}),x,0,.45,forks);box(.8,.5,.06,M(0x555555),0,.25,-.02,forks);
 const c=vehOpen(g,2.6,1.2,.95,'forklift',{vmax0:7,acc0:5,label:'a forklift',name:'Forklift',forks,forkY:0});for(const [x,z,r] of [[-.5,.6,.28],[.5,.6,.28],[-.5,-.8,.22],[.5,-.8,.22]])c.wheels.push(vehWheel(g,r,.22,x,r,z));return c;}
function makeGolfCart(){const g=new THREE.Group(),w=M(0xf4f4ee,{roughness:.4}),gr=M(0x2f6b49);box(1.2,.35,2.2,w,0,.45,0,g);box(1.1,.15,.6,gr,0,.75,-.15,g);box(1.1,.5,.12,gr,0,1,-.45,g);box(1.25,.06,1.9,w,0,1.85,-.05,g);for(const x of [-.55,.55])for(const z of [.75,-.85])cyl(.03,.03,1.1,M(0x888888),x,1.3,z,g,5);
 box(1,.5,.5,M(0x8a6a44),0,.85,-.95,g);// golf bag rack
 const c=vehOpen(g,2.4,1.25,.78,'golfcart',{vmax0:9,acc0:5,label:'a golf cart',name:'Golf cart'});for(const [x,z] of [[-.55,.7],[.55,.7],[-.55,-.7],[.55,-.7]])c.wheels.push(vehWheel(g,.2,.16,x,.2,z));return c;}
function makeMower(){const g=new THREE.Group(),r=M(0xc0392b,{roughness:.4});box(.9,.35,1.3,r,0,.4,0,g);box(1.1,.12,.9,M(0x2a2a2a),0,.18,.25,g);box(.5,.1,.45,M(0x222222),0,.72,-.25,g);box(.45,.35,.08,M(0x222222),0,.9,-.48,g);cyl(.02,.02,.5,M(0x222222),0,.85,.3,g,5).rotation.x=-.5;
 const c=vehOpen(g,1.7,1.1,.72,'mower',{vmax0:6,acc0:4,label:'a riding mower',name:'Riding mower'});for(const [x,z,rr] of [[-.48,.45,.16],[.48,.45,.16],[-.5,-.45,.26],[.5,-.45,.26]])c.wheels.push(vehWheel(g,rr,.18,x,rr,z));return c;}
function makeTractor(){const g=new THREE.Group(),gn=M(0x2f7d32,{roughness:.5}),yl=M(0xf2c230);box(.9,.8,1.7,gn,0,1,.55,g);box(1.2,.25,1.1,gn,0,.85,-.6,g);box(.5,.12,.5,M(0x222222),0,1.25,-.55,g);box(.5,.5,.08,M(0x222222),0,1.5,-.8,g);cyl(.06,.06,.7,M(0x333333),.25,1.75,1,g,6);
 const c=vehOpen(g,3.2,1.9,1.3,'tractor',{vmax0:8,acc0:3,label:'a tractor',name:'Tractor'});for(const [x,z,rr,w] of [[-.55,1.05,.38,.25],[.55,1.05,.38,.25],[-.85,-.6,.75,.4],[.85,-.6,.75,.4]]){const wh=vehWheel(g,rr,w,x,rr,z);c.wheels.push(wh);cyl(rr*.45,rr*.45,w+.02,yl,0,0,0,wh.m,10);}return c;}
function makeShopCart(){const g=new THREE.Group(),ch=M(0xc8ccd0,{metalness:.7,roughness:.35}),red=M(0xc0392b);
 for(const x of [-.32,.32])box(.03,.5,1,ch,x,.8,0,g);box(.67,.03,1,ch,0,.55,0,g);box(.67,.5,.03,ch,0,.8,.5,g);box(.55,.4,.03,ch,0,.78,-.5,g);for(let i=-3;i<=3;i++)box(.012,.48,.98,ch,i*.09,.8,0,g);box(.7,.05,.05,red,0,1.15,-.62,g);for(const x of [-.3,.3])box(.03,.4,.03,ch,x,.95,-.58,g);
 for(const x of [-.28,.28])for(const z of [-.4,.4])cyl(.02,.02,.4,ch,x,.33,z,g,4);
 const c=vehOpen(g,1.1,.7,.6,'cart',{vmax0:6.5,acc0:3,coast:.5,nofuel:true,label:'a shopping cart',name:'Shopping cart'});for(const [x,z] of [[-.28,-.4],[.28,-.4],[-.28,.4],[.28,.4]])c.wheels.push(vehWheel(g,.07,.04,x,.07,z,M(0x333333)));return c;}
function makeRowboat(){const g=new THREE.Group(),wd=M(0x8a5a32,{roughness:.8});const h=sph(1,wd,0,.05,0,g,16,8);h.scale.set(.65,.35,1.4);const inn=sph(.95,M(0x6b4424),0,.12,0,g,16,8);inn.scale.set(.58,.28,1.3);box(1.1,.06,.25,wd,0,.25,-.1,g);
 for(const s of [-1,1]){const o=box(.05,.05,1.6,M(0xbfa07a),s*.75,.3,0,g);o.rotation.y=s*.3;}
 return vehOpen(g,2.6,1.3,.08,'rowboat',{vmax0:5,acc0:2.5,coast:.9,boat:true,nofuel:true,label:'a rowboat',name:'Rowboat'});}
function makeSpeedboat(){const g=new THREE.Group(),w=M(0xf4f4ee,{roughness:.3}),bl=M(0x1f4f8a,{roughness:.3});const h=sph(1,w,0,.1,0,g,18,8);h.scale.set(.95,.4,2.3);const s=sph(1,bl,0,.0,0,g,18,8);s.scale.set(.97,.2,2.32);
 box(1.4,.1,1.6,M(0xd8cdb4),0,.35,-.5,g);box(1.2,.35,.08,new THREE.MeshStandardMaterial({color:col(0x9fd3ff),transparent:true,opacity:.5,roughness:.1}),0,.6,.45,g);box(.5,.4,.5,M(0x222222),0,.45,-2.1,g);
 return vehOpen(g,4.4,1.9,.3,'speedboat',{vmax0:20,acc0:7,coast:1.2,boat:true,label:'a speedboat',name:'Speedboat'});}
/* place a vehicle at the nearest free spot to (x,z) */
function vehFree(x,z,r,water){for(let d=0;d<14;d+=.5)for(let a=0;a<6.28;a+=.4){const px=x+Math.cos(a)*d,pz=z+Math.sin(a)*d;if(water?!inPond(px,pz,.6):inPond(px,pz,1.3))continue;let ok=true;for(const c of CL){if(c.h<=0)continue;if(px>c.x0-r&&px<c.x1+r&&pz>c.z0-r&&pz<c.z1+r){ok=false;break;}}if(ok)return [px,pz];}return [x,z];}
function vehPark(c,x,z,hd,water){const [px,pz]=vehFree(x,z,Math.max(c.L,c.W)/2+.2,water);c.g.position.set(px,0,pz);c.g.rotation.y=hd;scene.add(c.g);PARKED.push(Object.assign(c,{pos:V(px,0,pz),parked:true,v:0,sp:0,hd,h:1.2,sayCD:0,bubbleT:0,lines:{},dir:{x:Math.sin(hd),z:Math.cos(hd)},home:{x:px,z:pz,hd}}));parkCar(c);return c;}
const VEH2={};
VEH2.forklift=vehPark(makeForklift(),51,19,Math.PI/2);
VEH2.golf=vehPark(makeGolfCart(),-62,-80,0);
VEH2.mower=vehPark(makeMower(),-24,26,Math.PI/2);
VEH2.tractor=vehPark(makeTractor(),-70,96,-Math.PI/2);
VEH2.cart1=vehPark(makeShopCart(),23,34,Math.PI);VEH2.cart2=vehPark(makeShopCart(),24.2,34,Math.PI);
VEH2.row=vehPark(makeRowboat(),POND.x+POND.rx*.8,POND.z,Math.PI/2,true);
VEH2.speed=vehPark(makeSpeedboat(),LAKE.x,LAKE.z+LAKE.rz*.75,Math.PI/2,true);
/* ---- per-vehicle behaviour while driving ---- */
const STRIPE={n:0,max:360};{const geo=new THREE.PlaneGeometry(1,1);geo.rotateX(-Math.PI/2);STRIPE.m=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,transparent:true,opacity:.55,depthWrite:false}),STRIPE.max);STRIPE.m.count=0;STRIPE.m.receiveShadow=true;STRIPE.m.frustumCulled=false;scene.add(STRIPE.m);}
function stripeAt(x,z,hd,w,len,hex){const i=STRIPE.n++%STRIPE.max;const o=new THREE.Object3D();o.position.set(x,.025,z);o.rotation.y=hd;o.scale.set(w,1,len);o.updateMatrix();STRIPE.m.setMatrixAt(i,o.matrix);STRIPE.m.setColorAt(i,col(hex));STRIPE.m.count=Math.min(STRIPE.max,Math.max(STRIPE.m.count,i+1));STRIPE.m.instanceMatrix.needsUpdate=true;if(STRIPE.m.instanceColor)STRIPE.m.instanceColor.needsUpdate=true;}
const V2={mowed:0,lastX:null,lastZ:null,tipT:0,forkObj:null};
function onLawn(x,z){return !onRoad(x,z)&&!onWalk(x,z)&&!inPond(x,z,1.05)&&!G.prison&&!INSIDE;}
DET.tick.push(dt=>{const c=DRV.car;if(!c||!c.open){V2.lastX=null;return;}
 // wheels roll
 for(const w of c.wheels)w.m.rotation.x+=(c.sp||0)*dt/Math.max(.1,w.m.geometry.parameters.radiusTop||.3);
 const fx=Math.sin(c.hd),fz=Math.cos(c.hd);
 if(V2.lastX===null){V2.lastX=c.pos.x;V2.lastZ=c.pos.z;}const moved=Math.hypot(c.pos.x-V2.lastX,c.pos.z-V2.lastZ);
 if(c.type==='mower'||c.type==='tractor'){if(moved>.45){const bx=c.pos.x-fx*(c.type==='tractor'?1.8:.2),bz=c.pos.z-fz*(c.type==='tractor'?1.8:.2);if(onLawn(bx,bz)){stripeAt(bx,bz,c.hd,c.type==='tractor'?1.6:1,moved+.05,c.type==='tractor'?0x6b4a2c:0x9ad86a);if(c.type==='mower')V2.mowed+=moved;}V2.lastX=c.pos.x;V2.lastZ=c.pos.z;}
  if(c.type==='mower'&&Math.abs(c.sp)>.5){if(AC&&Math.random()<dt*6)sNoise(c.pos,{len:.12,type:'bandpass',f:180,vol:.08});if(Math.random()<dt*8&&onLawn(c.pos.x,c.pos.z))puff(V(c.pos.x+rand(-.4,.4),.2,c.pos.z+rand(-.4,.4)),1,0x7ec850);}
  if(c.type==='mower'&&V2.mowed>=60){V2.mowed=0;const day=G.time>8&&G.time<19;const n=NPCS.filter(q=>q.active!==false&&q.role!=='kid'&&q.name&&dist(q.pos,c.pos)<25)[0];
   if(day&&n){addCash(3,'Mowed a lawn');sayText(n,pick(['Did… did the goose just mow my lawn?','Nice stripes. I hate that it’s nice.','I’m not paying you. (pays you)']),true);toast(`<em>Mowed.</em>${esc(n.name)} gave you $3. Nobody asked you to. You did it anyway.`);}
   else if(!day){chaos(2,'Mowed a lawn at night',c.pos);toast('<em>Mowing at night.</em>The neighbourhood has opinions. All of them are at their windows.');}else toast('<em>Mowed.</em>Nobody saw. The stripes are perfect. It’s for you.');}}
 if(c.type==='tractor'&&Math.abs(c.sp)>1&&AC&&Math.random()<dt*4)sNoise(c.pos,{len:.2,type:'lowpass',f:120,vol:.12});
 if(c.boat&&Math.abs(c.sp)>1.5&&Math.random()<dt*(c.type==='speedboat'?10:3)){ripple(c.pos.x-fx*c.L*.5,c.pos.z-fz*c.L*.5,c.type==='speedboat'?2.2:1.1);if(c.type==='speedboat')puff(V(c.pos.x-fx*c.L*.55+rand(-.4,.4),.1,c.pos.z-fz*c.L*.55),1,0xeaf6ff);}
 if(c.boat){c.g.position.y=Math.sin(G.t*2)*.03-.05;c.g.rotation.x=-clamp(c.sp/40,-.08,.12);}
 if(c.type==='golfcart'&&c.sp<-.4&&AC&&G.t>(V2.beepT||0)){V2.beepT=G.t+.6;sTone(c.pos,1250,1250,.25,'square',.05);}
 if(c.type==='cart'){c.yawV=(c.yawV||0)+Math.sin(G.t*13)*.25*dt*Math.min(1,Math.abs(c.sp)/3);if(Math.abs(c.sp)>1&&AC&&Math.random()<dt*10)sNoise(c.pos,{len:.05,type:'highpass',f:3000,vol:.05});
  if(!SAVE.det.cart&&Math.abs(c.sp)>3){SAVE.det.cart=1;toast('<em>Shopping cart</em>You can’t push it. No thumbs. So you ride in it, paddling with one foot. It does not stop well.');}}
 // forklift: forks follow forkY; the carried object rides on them
 if(c.type==='forklift'){c.forks.position.y=lerp(c.forks.position.y,.12+c.forkY*1.4,1-Math.exp(-4*dt));const o=V2.forkObj;if(o){const p=new THREE.Vector3(0,.25,.6);c.forks.localToWorld(p);o.pos.copy(p);o.vel&&o.vel.set(0,0,0);o.rest=true;if(o.mesh){o.mesh.position.copy(p);o.mesh.rotation.y=c.hd;}}}
 // first ride lines
 const k='veh_'+c.type;if(!SAVE.det[k]){SAVE.det[k]=1;persist();const L={forklift:'Forklift. E raises the forks and picks up whatever is in front. OSHA has been notified.',golfcart:'Golf cart. Top speed: leisurely. It beeps in reverse. It is so proud of that.',mower:'Riding mower. Mow a lawn by day and someone might pay you. By night, everyone will hate you.',tractor:'Tractor. Slow. Unstoppable. It leaves furrows in anything green.',rowboat:'Rowboat. You don’t row. You paddle with your feet over the side. It works.',speedboat:'Speedboat. Lake Westhaven, 20 knots. You found the keys under the seat cushion. Everyone does that.'};if(L[c.type])toast(`<em>${esc(c.name)}</em>${L[c.type]}`);}});
/* E in a forklift: forks up (picking up what's in front) / down (setting it down) */
addEventListener('keydown',e=>{const c=DRV.car;if(!c||c.type!=='forklift'||e.code!=='KeyE'||e.repeat||G.paused||G.dlg||G.tab)return;e.stopImmediatePropagation();e.preventDefault();
 if(c.forkY<.5){c.forkY=1;const fx=Math.sin(c.hd),fz=Math.cos(c.hd);const tx=c.pos.x+fx*(c.L/2+.6),tz=c.pos.z+fz*(c.L/2+.6);let b=null,bd=1.5;for(const o of OBJS){if(o.gone||o.heldBy||o.worn)continue;const d=Math.hypot(o.pos.x-tx,o.pos.z-tz);if(d<bd){bd=d;b=o;}}
  if(b){V2.forkObj=b;b.heldBy=c;sTone(c.pos,300,500,.4,'sawtooth',.05);toast(`<em>Forklift</em>Lifted: ${esc(b.name||b.kind)}.`);}else sTone(c.pos,300,500,.4,'sawtooth',.05);}
 else{c.forkY=0;const o=V2.forkObj;if(o){V2.forkObj=null;o.heldBy=null;o.rest=false;o.vel&&o.vel.set(0,0,0);}sTone(c.pos,500,300,.4,'sawtooth',.05);}},true);
/* getting out of a forklift drops what's on the forks; boats leave you swimming */
{const _ex=exitCar;exitCar=function(){const c=DRV.car;if(c&&c.type==='forklift'&&V2.forkObj){const o=V2.forkObj;V2.forkObj=null;o.heldBy=null;o.rest=false;c.forkY=0;}const r=_ex.apply(this,arguments);if(c&&c.boat){c.g.position.y=-.05;}return r;};}

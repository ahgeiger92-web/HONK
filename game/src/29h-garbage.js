/* =====================================================================
   GARBAGE TRUCK · Rhonda's automated side-loader. The arm on the right
   swings down, grips, lifts whatever it's holding over the top, tips it
   into the hopper and (if it was a bin) puts it back where it found it.
   It does not check what it's holding. That's the job of the person
   driving, and the person driving is a goose.
   Driving it: E runs the arm on whatever's closest on the right (bins,
   crates, cones, bikes' worth of junk, people). R tips the hopper out the
   back. The junkyard pays for the load; anywhere else is illegal dumping.
   ===================================================================== */
const GARB={truck:null,ring:null,serviced:new Map(),payT:0};
// a wheelie bin at the curb of every house, next to the mailbox
for(const h of HOUSES){if(!h.bin)continue;const [x,z]=h.bin;if(paved(x,z)&&onRoad(x,z))continue;const o=addObj('wheeliebin','Wheelie bin',x,0,z,'none',{});o.rest=true;o.mesh&&(o.mesh.rotation.y=h.face>0?Math.PI:0);}
function garbMake(){const c=makeCar('pickup',0x2f7a3a);const grn=M(0x2f7a3a,{roughness:.55,metalness:.2}),wht=M(0xeeeee6,{roughness:.6}),dk=M(0x2a2a2a,{roughness:.7}),stl=M(0x9aa0a6,{metalness:.7,roughness:.35});
 // the hopper: a big box over the bed
 const hb=box(c.W+.12,2.25,2.5,grn,0,1.9,-1.55,c.g);box(c.W+.14,.18,2.52,wht,0,1.45,-1.55,c.g);box(c.W+.16,.08,2.54,dk,0,3.04,-1.55,c.g);box(c.W-.2,.4,.5,dk,0,1.3,-2.85,c.g);// tailgate
 for(const s of [-1,1]){const t=signTex('WESTHAVEN SANITATION','#2f7a3a','#eeeee6',1024,110,'900 60px Arial');const p=mesh(new THREE.PlaneGeometry(2.3,.25),new THREE.MeshStandardMaterial({map:t,roughness:.6}),s*(c.W/2+.08),2.35,-1.55,c.g,false);p.rotation.y=s*Math.PI/2;
  const t2=signTex('WE TAKE IT ALL · 555-0142','#2f7a3a','#f2c230',1024,80,'800 44px Arial');const p2=mesh(new THREE.PlaneGeometry(2.1,.17),new THREE.MeshStandardMaterial({map:t2,roughness:.6}),s*(c.W/2+.08),2.05,-1.55,c.g,false);p2.rotation.y=s*Math.PI/2;}
 // amber beacon on the cab roof
 c.beacon=box(.22,.12,.14,M(0xf2a030,{emi:0xf28a00,emissiveIntensity:.3}),0,c.roofY+.08,.4,c.g);
 // the arm: pivot just behind the cab on the right (-x); boom along -x, a telescoping inner section, two claws
 const arm=new THREE.Group();arm.rotation.order='YZX';arm.position.set(-(c.W/2+.08),1.0,-.62);c.g.add(arm);box(.16,.3,.3,dk,0,0,0,arm);
 const ylw=M(0xf2c230,{roughness:.5,metalness:.2});const boom=box(1.25,.24,.24,ylw,-.62,0,0,arm);const tel=new THREE.Group();arm.add(tel);box(1.25,.17,.17,stl,-.62,0,0,tel);
 const claw=new THREE.Group();tel.add(claw);claw.position.set(-1.2,0,0);box(.2,.26,.62,ylw,0,0,0,claw);
 const fingers=[];for(const s of [-1,1]){const f=new THREE.Group();f.position.set(0,0,s*.25);claw.add(f);box(.46,.5,.07,dk,-.26,-.14,0,f);box(.08,.5,.12,dk,-.47,-.14,-.03,f);fingers.push(f);}
 c.arm=arm;c.tel=tel;c.claw=claw;c.fingers=fingers;Object.assign(c,{garb:true,armTh:Math.PI/2,armExt:0,armGrip:0,armPh:'stow',armT:0,hopper:[],bags:0});
 c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(c.g);
 const lane=LANES[1]||LANES[0];Object.assign(c,{lane,s:lane.L*.62,v:4,vmax:5.5,hornCD:0,blocked:false,pos:V(),dir:{x:0,z:1},name:'Rhonda',h:1.7,sayCD:0,bubbleT:0,voice:120,label:'the garbage truck',
  lines:{flat:['Great. A flat. On bin day.','I’m writing this one up.'],block:['Bin day! MOVE!','Fourteen years. Never once been blocked by a bird.','Sanitation! Coming through!']}});
 cars.push(c);return c;}
GARB.truck=garbMake();
GARB.ring=mesh(new THREE.RingGeometry(.45,.6,24),new THREE.MeshBasicMaterial({color:0x6fd06f,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}),0,.07,0,scene,false);GARB.ring.rotation.x=-Math.PI/2;GARB.ring.visible=false;
/* geometry helpers */
const garbRight=c=>({x:-Math.cos(c.hd??Math.atan2(c.dir.x,c.dir.z)),z:Math.sin(c.hd??Math.atan2(c.dir.x,c.dir.z))});
function garbPivot(c){const h=c.hd??Math.atan2(c.dir.x,c.dir.z);const r=garbRight(c);return {x:c.pos.x+r.x*(c.W/2+.08)-Math.sin(h)*.62,z:c.pos.z+r.z*(c.W/2+.08)-Math.cos(h)*.62};}
const GARBREACH=2.9;
// what the arm would grab: the closest thing on the right side within reach. Bins first if it's a tie
function garbTarget(c,maxLat){const p=garbPivot(c),r=garbRight(c);const h=c.hd??Math.atan2(c.dir.x,c.dir.z);const fx=Math.sin(h),fz=Math.cos(h);let best=null,bd=1e9;
 const test=(x,z,thing,isNpc)=>{const dx=x-p.x,dz=z-p.z;const lat=dx*r.x+dz*r.z,al=dx*fx+dz*fz;if(lat<.35||lat>(maxLat||GARBREACH)||Math.abs(al)>1.4)return;const sc=lat+Math.abs(al)*1.5-(thing.kind==='wheeliebin'||thing.kind==='trashcan'?.3:0);if(sc<bd){bd=sc;best={thing,npc:isNpc,lat,al};}};
 for(const o of OBJS){if(o.gone||o.heldBy||o.worn||o.inv||o.inHopper||(o.mass||1)>60||o.pos.y>1.5)continue;test(o.pos.x,o.pos.z,o,false);}
 if(c===DRV.car)for(const n of NPCS){if(n.active===false||n.rag||n.sit||n.role==='animal'||n.inCar)continue;test(n.pos.x,n.pos.z,n,true);}
 return best;}
const garbIsBin=o=>o&&(o.kind==='wheeliebin'||o.kind==='trashcan');
/* the cycle. phases: stow → reach (swing down + extend) → grip → lift (over the top) → tip → (bins: return → set → release) → home → stow */
function garbStart(c,tg){if(c.armPh!=='stow'&&c.armPh!=='home')return false;c.armTg=tg||null;c.armPh='reach';c.armT=0;c.armHome=null;
 if(tg&&!tg.npc){const o=tg.thing;c.armBack={x:o.pos.x,z:o.pos.z};}c.armYawW=tg?Math.atan2(tg.al,tg.lat):0;c.armExtW=tg?clamp(Math.hypot(tg.lat,tg.al)-1.5,0,1.25):1.1;sTone(c.pos,140,180,.5,'sawtooth',.05);return true;}
function garbGrabAttach(c){const t=c.armTg;if(!t)return;if(t.npc){const n=t.thing;if(n.active===false||n.rag){c.armTg=null;return;}n.garbHeld=c;n.state='hurt';n.stateT=30;relAdd(n,-20);sayText(n,pick(['HEY. HEY! PUT ME DOWN.','I am NOT garbage!','This is a hate crime against people.','Rhonda?! RHONDA!']),true);chaos(25,`Put ${n.name} in a garbage truck`,n.pos);return;}
 const o=t.thing;if(o.heldBy||o.gone){c.armTg=null;return;}if(o.heldBy===goose)dropHeld(true);o.heldBy=c;o.inClaw=true;o.fkx=-.32;o.fky=-(o.h||.3)*1.25;o.fkz=0;o.rest=false;if(o.tipped){o.tipped=false;o.tip=0;}}
function garbUpdateArm(c,dt){const T=c.armT+=dt;let th=c.armTh,ex=c.armExt,gr=c.armGrip;const tg=c.armTg;
 const go=(nx,d)=>{c.armPh=nx;c.armT=0;};
 switch(c.armPh){
  case 'stow':th=approach(th,Math.PI/2,2*dt);ex=approach(ex,0,2*dt);gr=approach(gr,0,4*dt);break;
  case 'reach':th=approach(th,-.18,2.6*dt);ex=approach(ex,c.armExtW,1.8*dt);gr=approach(gr,0,4*dt);if(Math.abs(th+.18)<.02&&Math.abs(ex-c.armExtW)<.02)go('grip');break;
  case 'grip':gr=approach(gr,1,4*dt);if(T>.35){sNoise(c.pos,{len:.15,type:'lowpass',f:500,vol:.25});garbGrabAttach(c);go('lift');}break;
  case 'lift':th=approach(th,2.05,1.5*dt);ex=approach(ex,Math.min(ex,.55),.8*dt);if(th>=2.04)go('tip');break;
  case 'tip':if(T>.55&&!c.armDumped){c.armDumped=true;garbDump(c);}if(T>1.1){c.armDumped=false;go(tg&&!tg.npc&&garbIsBin(tg.thing)&&tg.thing.heldBy===c?'return':'home');}break;
  case 'return':th=approach(th,-.18,1.7*dt);ex=approach(ex,c.armExtW,1.4*dt);if(th<=-.17)go('set');break;
  case 'set':gr=approach(gr,0,3*dt);if(T>.35){garbLetGo(c,false);go('home');}break;
  case 'home':th=approach(th,Math.PI/2,1.8*dt);ex=approach(ex,0,1.6*dt);gr=approach(gr,0,4*dt);if(th>=Math.PI/2-.01&&ex<.01){c.armPh='stow';c.armTg=null;}break;}
 c.armTh=th;c.armExt=ex;c.armGrip=gr;const yw=(c.armPh==='reach'||c.armPh==='grip'||c.armPh==='return'||c.armPh==='set')?c.armYawW||0:0;c.armYaw=approach(c.armYaw||0,yw,1.6*dt);c.arm.rotation.y=c.armYaw;
 // the boom points along -x; rotating about local z lifts it (negative = up toward the hopper)
 c.arm.rotation.z=-th;c.tel.position.x=-ex;c.claw.rotation.z=th*.85+(c.armPh==='tip'?.9*Math.min(1,c.armT*2.5):0);for(const [i,f] of c.fingers.entries())f.rotation.y=(i?-1:1)*(.55-gr*.5);
 // an NPC in the claw rides it
 if(tg&&tg.npc&&tg.thing.garbHeld===c){const n=tg.thing;c.claw.updateMatrixWorld(true);const w=V(-.3,-.9,0).applyMatrix4(c.claw.matrixWorld);n.pos.set(w.x,Math.max(0,w.y),w.z);if(n.h&&n.h.g){n.h.g.position.copy(n.pos);n.h.g.position.y=Math.max(0,w.y);}}}
// tip into the hopper. Bins get emptied (and kept in the claw to go back down); anything else stays in the truck
function garbDump(c){const tg=c.armTg;sNoise(c.pos,{len:.7,type:'lowpass',f:260,vol:.45});if(!tg)return;
 if(tg.npc){const n=tg.thing;n.garbHeld=null;const h=c.hd??Math.atan2(c.dir.x,c.dir.z),r=garbRight(c);
  // in they go. They ride in the hopper, yelling, until you tip it or they climb out
  garbRide(c,n);c.armTg=null;return;}
 const o=tg.thing;if(o.heldBy!==c){c.armTg=null;return;}
 if(garbIsBin(o)){c.bags++;sTone(c.pos,90,60,.4,'square',.05);const sv=GARB.serviced.get(o)||-1e9;if(c===DRV.car&&G.t-sv>240){GARB.serviced.set(o,G.t);addCash(2,'Emptied a bin');if(!SAVE.det.garbJob){SAVE.det.garbJob=1;persist();toast('<em>Sanitation.</em>The city pays $2 a bin. Direct deposit. Nobody asked for a name.');}}else GARB.serviced.set(o,G.t);return;}
 // anything else goes in the hopper and rides along, out of sight
 o.inClaw=false;o.inHopper=true;o.fkx=rand(-.4,.4);o.fky=1.0;o.fkz=-1.55+rand(-.6,.6);if(o.mesh)o.mesh.visible=false;c.hopper.push(o);c.armTg=null;
 if(c===DRV.car&&o.owner&&o.owner!=='none')chaos(6,`Threw out ${o.name}`,c.pos);}
function garbLetGo(c){const tg=c.armTg;if(!tg||tg.npc)return;const o=tg.thing;if(o.heldBy!==c)return;o.heldBy=null;o.inClaw=false;o.fkx=o.fky=o.fkz=0;
 if(c.armBack&&Math.hypot(c.armBack.x-o.pos.x,c.armBack.z-o.pos.z)<3){o.pos.x=c.armBack.x;o.pos.z=c.armBack.z;}o.pos.y=0;if(o.vel)o.vel.set(0,0,0);o.rest=true;if(o.mesh){o.mesh.position.copy(o.pos);o.mesh.rotation.set(0,o.mesh.rotation.y,0);}sNoise(o.pos,{len:.12,type:'lowpass',f:400,vol:.2});c.armTg=null;}
// R: tip the hopper out the back. The junkyard pays for it; anywhere else is illegal dumping
const garbAtDump=p=>p.x>128&&p.x<152&&p.z>20&&p.z<66;
function garbEmpty(c){const n=c.hopper.length+c.bags+(c.riders||[]).length;if(!n){toast('<em>Hopper’s empty.</em>Go find some garbage. There’s always garbage.');return;}const h=c.hd,bx=c.pos.x-Math.sin(h)*(c.L/2+.9),bz=c.pos.z-Math.cos(h)*(c.L/2+.9);
 for(const o of c.hopper){o.heldBy=null;o.inHopper=false;o.inClaw=false;o.fkx=o.fky=o.fkz=0;o.pos.set(bx+rand(-.8,.8),1.2,bz+rand(-.8,.8));if(o.mesh){o.mesh.visible=true;o.mesh.position.copy(o.pos);}o.rest=false;if(o.vel)o.vel.set(-Math.sin(h)*rand(1,2.5),rand(.5,1.5),-Math.cos(h)*rand(1,2.5));}
 const bags=c.bags;for(const r of (c.riders||[]).slice())garbUnride(c,r,bx,bz,h);
 // a hopper is never just what you put in it: everything spills out in a long fan behind the truck
 const spill=Math.min(6+bags*5+c.hopper.length*2,40);for(let i=0;i<spill;i++){const k=Math.random(),d=rand(.6,3.6+k*2.5),a=h+Math.PI+rand(-.9,.9);try{const t=addObj('trash','Garbage',bx+Math.sin(a)*d*.6+rand(-.4,.4),0,bz+Math.cos(a)*d*.6+rand(-.4,.4),'none',{});t.rest=true;}catch(e){}}
 for(let i=0;i<3;i++)setTimeout(()=>puff(V(bx+rand(-1,1),.5,bz+rand(-1,1)),5,0x5a5a48),i*180);
 sNoise(V(bx,1,bz),{len:1.2,type:'lowpass',f:220,vol:.55});puff(V(bx,.6,bz),6,0x6b6b5a);
 if(garbAtDump(c.pos)){const pay=c.hopper.length+bags*3;if(pay)addCash(pay,'Junkyard paid for the load');toast(`<em>Dumped at the junkyard.</em>Vic weighs it by looking at it. $${pay}.`);}
 else{chaos(8+n*2,'Illegal dumping',c.pos);toast('<em>Illegal dumping.</em>In the street. In broad daylight. From a city truck.','bad');}
 c.hopper=[];c.bags=0;}
/* keys and hints while you're driving it */
{const _k=spKey;spKey=function(code){const c=DRV.car;if(c&&c.garb){if(code==='KeyE'){if(c.armPh!=='stow'&&c.armPh!=='home')return true;const tg=garbTarget(c);garbStart(c,tg);if(!tg)toast('<em>Nothing in reach.</em>The arm grabs a fistful of air on the right side. Pull up closer.');return true;}if(code==='KeyR'){garbEmpty(c);return true;}}return _k.apply(this,arguments);};}
{const _h=spHint2;spHint2=function(c){if(c&&c.garb){const tg=c.armPh==='stow'?garbTarget(c):null;const what=tg?(tg.npc?esc(tg.thing.name)+' (a person)':esc(tg.thing.name||tg.thing.kind)):'';const load=c.hopper.length+c.bags+(c.riders||[]).length;
 return ` &nbsp; <span class="kbd">E</span> ${c.armPh!=='stow'?'Arm busy…':tg?'Grab: '+what:'Arm (nothing on the right)'} &nbsp; <span class="kbd">R</span> Tip the hopper${load?` (${load})`:''}`;}return _h.apply(this,arguments);};}
// the exit/bail wrappers shouldn't let go of a bin mid-air or spill the hopper: put back anything in the claw
{const _ex=exitCar;exitCar=function(){const c=DRV.car;if(c&&c.garb&&c.armTg){if(c.armTg.npc){c.armTg.thing.garbHeld=null;}else garbLetGo(c);c.armPh='home';}return _ex.apply(this,arguments);};}
/* Rhonda's day: she doesn't do traffic. She works the house rows, curb on her right, stopping at every bin.
   Between rows she's off somewhere (the depot, a coffee). At night she's home. */
GARB.truck.selfDrive=true;GARB.ri=0;GARB.gap=2;GARB.truck.g.visible=false;
function garbRowStart(c){const rows=HROWS.filter(r=>r.hs.some(h=>h.bin));if(!rows.length)return false;const r=rows[GARB.ri++%rows.length];const xs=r.hs.map(h=>h.x);
 const dirX=r.s<0?1:-1;// bins sit on the house side of the lane; travel so that side is on the right
 GARB.row={r,dirX,x:dirX>0?Math.min(...xs)-22:Math.max(...xs)+22,end:dirX>0?Math.max(...xs)+22:Math.min(...xs)-22,z:r.lane+r.s*-.55};
 c.pos.set(GARB.row.x,0,GARB.row.z);c.hd=dirX>0?Math.PI/2:-Math.PI/2;c.dir.x=Math.sin(c.hd);c.dir.z=Math.cos(c.hd);c.g.position.copy(c.pos);c.g.rotation.y=c.hd;c.g.visible=true;c.v=0;return true;}
DET.tick.push(dt=>{const c=GARB.truck;if(!c||G.prison||INSIDE)return;const mine=c===DRV.car;
 if(mine||c.stolen||c.parked)c.selfDrive=false;
 garbUpdateArm(c,dt);
 if(c.beacon)c.beacon.material.emissiveIntensity=(c.armPh!=='stow'||c.selfDrive)&&Math.sin(G.t*9)>0?1.6:.25;
 if(c.selfDrive){const day=G.time>=6.5&&G.time<18.5;
  if(!GARB.row||!c.g.visible){c.g.visible=false;c.pos.set(9000,0,9000);c.g.position.copy(c.pos);c.v=0;if(day){GARB.gap-=dt;if(GARB.gap<=0){garbRowStart(c);GARB.gap=25;}}}
  else{const R=GARB.row;
   if(c.armPh!=='stow'){c.v=approach(c.v,0,8*dt);}
   else{const tg=garbTarget(c,3.4);if(tg&&!tg.npc&&garbIsBin(tg.thing)&&G.t-(GARB.serviced.get(tg.thing)||-1e9)>300&&Math.abs(c.v)<1.2&&tg.al<.3){c.v=0;garbStart(c,tg);}
    else{// goose (or anyone) in front: stop and lean on the horn
     const ahead=(p)=>{const dx=p.x-c.pos.x,dz=p.z-c.pos.z,al=dx*c.dir.x+dz*c.dir.z,lt=Math.abs(dx*c.dir.z-dz*c.dir.x);return al>0&&al<c.L/2+3.5&&lt<1.4;};
     let blk=!DRV.car&&goose.pos.y<1&&ahead(goose.pos);if(!blk)for(const n of NPCS)if(n.active!==false&&ahead(n.pos)){blk=true;break;}if(!blk)for(const o of ALLCARS())if(o!==c&&!o.parked&&o.g.visible!==false&&ahead(o.pos)){blk=true;break;}
     // slow down when there's an unserviced bin coming up on the right
     const soon=garbTarget(c,3.4)||(()=>{const p0=c.pos.clone();c.pos.x+=c.dir.x*2.2;const t=garbTarget(c,3.4);c.pos.copy(p0);return t;})();
     const want=blk?0:(soon&&!soon.npc&&garbIsBin(soon.thing)&&G.t-(GARB.serviced.get(soon.thing)||-1e9)>300)?1:4.5;
     c.v=approach(c.v,want,(want<c.v?6:2)*dt);if(blk){c.hornCD-=dt;if(c.hornCD<=0){c.hornCD=2.4;sTone(c.pos,290,280,.35,'square',.09);if(goose.pos.y<1&&ahead(goose.pos))sayText(c,pick(c.lines.block),true);}}}}
   c.pos.x+=c.dir.x*c.v*dt;c.pos.z+=c.dir.z*c.v*dt;c.sp=c.v;c.g.position.copy(c.pos);c.g.rotation.y=c.hd;
   if((c.pos.x-R.end)*R.dirX>0||!day){c.g.visible=false;GARB.row=null;}}}
// the green ring shows what the arm would grab
 if(mine&&c.armPh==='stow'){const tg=garbTarget(c);if(tg){GARB.ring.visible=true;GARB.ring.position.set(tg.thing.pos.x,.07,tg.thing.pos.z);GARB.ring.material.color.setHex(tg.npc?0xf06a5a:0x6fd06f);}else GARB.ring.visible=false;}else GARB.ring.visible=false;});
// a stolen truck still has the beeping
DET.slow.push(()=>{const c=GARB.truck;if(c&&c===DRV.car&&(c.sp||0)<-.5)sTone(c.pos,1200,1200,.25,'square',.04);});

/* people in the hopper */
function garbRide(c,n){c.riders=c.riders||[];n.garbHeld=c;n.inTruck=c;n.truckT=0;n.state='hurt';n.stateT=60;if(n.h&&n.h.g)n.h.g.visible=false;c.riders.push(n);
 sNoise(c.pos,{len:.4,type:'lowpass',f:300,vol:.5});sayText(n,pick(['NOT IN THE TRUCK. NOT IN THE TRUCK.','It is DARK in here.','There is a mattress in here. Why is there a mattress.','I can smell Tuesday.']),true);}
function garbUnride(c,n,x,z,h,self){c.riders=(c.riders||[]).filter(r=>r!==n);n.garbHeld=null;n.inTruck=null;if(n.h&&n.h.g)n.h.g.visible=true;n.pos.set(x,0,z);if(n.h&&n.h.g)n.h.g.position.copy(n.pos);
 if(self){n.state='hurt';n.stateT=4;sayText(n,pick(['I climbed out. Nobody help me.','I have a banana peel in my collar.','I’m calling the city. I AM the city. I work for the city.']),true);relAdd(n,-10);return;}
 const fx=-Math.sin(h),fz=-Math.cos(h);if(!ragdollNPC(n,fx*4+rand(-1,1),3,fz*4+rand(-1,1)))knockNPC(n,fx,fz,5);
 sayText(n,pick(['AAAAAAA','I WAS IN THERE FOR TWENTY MINUTES.','This is going in a letter.','You dumped me. Like garbage. Which, in fairness.']),true);
 if(n.pos)chaos(10,`Dumped ${n.name} with the garbage`,n.pos);}
DET.tick.push(dt=>{for(const c of ALLCARS()){if(!c.riders||!c.riders.length)continue;const h=c.hd??Math.atan2(c.dir.x,c.dir.z);
 for(const n of c.riders.slice()){n.truckT+=dt;n.state='hurt';n.stateT=Math.max(n.stateT||0,5);n.pos.set(c.pos.x-Math.sin(h)*1.4,0,c.pos.z-Math.cos(h)*1.4);if(n.h&&n.h.g){n.h.g.visible=false;n.h.g.position.copy(n.pos);}
  if(Math.random()<dt*.12)sayText(n,pick(['HELLO? HELLO?','Let me OUT.','I can hear you breathing. Is that a goose?','Someone’s yogurt is on me.','Stop. Taking. Corners.']));
  // they get out on their own when the truck stops long enough (or after a while regardless)
  if((n.truckT>18&&Math.abs(c.v||0)<.3)||n.truckT>60){const r=garbRight(c);garbUnride(c,n,c.pos.x-Math.sin(h)*(c.L/2+.8)+r.x*.6,c.pos.z-Math.cos(h)*(c.L/2+.8)+r.z*.6,h,true);}}}});

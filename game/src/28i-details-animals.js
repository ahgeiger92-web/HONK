/* ---------- little details, part 8: the animals ----------
   Sheldon shows up late (but shows up), Rocco keeps a pile of shiny things behind the market (drop shiny things near
   it), Duncan salutes Animal Control trucks, Biscuit leaves you presents at the nest, squirrels go for dropped bread,
   pigeons take off in a wave, the pond ducks line up behind you when you have bread, cats sit on warm hoods, frogs
   croak along to your car radio, and on Fridays and Saturdays a Canada goose turns up at the pond. */
const D8=SAVE.det;if(D8.shiny===undefined)D8.shiny=0;

// --- Sheldon is late
DET.tick.push(()=>{const S=SHELDON;if(!S.follow||G.prison){S.late=false;return;}const d=dist(S.pos,goose.pos);if(d>18)S.late=true;
 else if(S.late&&d<3){S.late=false;S.sayCD=0;sayText(S,pick(['*arrives*','Sorry. Traffic.','*was always going to get here*','I’m here. Start again.']),true);if(!D8.shelLate){D8.shelLate=1;persist();toast('<em>Sheldon</em>Has arrived. Eventually. He would like you to know he was never lost.');}}});

// --- Rocco's shiny pile
const PILE={x:ROCCO.home.x+.9,z:ROCCO.home.z+.7};{const N=60;const im=new THREE.InstancedMesh(new THREE.CylinderGeometry(.05,.05,.012,8),new THREE.MeshStandardMaterial({metalness:.85,roughness:.3}),N);im.castShadow=false;
 const o=new THREE.Object3D(),c=new THREE.Color();let s=21;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<N;i++){const a=r()*6.28,rr=Math.sqrt(r())*.55*(1-i/N*.5),h=(1-rr/.6)*.28*(i/N)+.01;
  o.position.set(PILE.x+Math.cos(a)*rr,h,PILE.z+Math.sin(a)*rr);o.rotation.set(r()*1.2-.6,r()*6,r()*1.2-.6);o.scale.setScalar(.6+r()*.9);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.setHex([0xd8b84a,0xc8ccd0,0xb87333,0xe8e8e0][i%4]));}
 scene.add(im);PILE.im=im;PILE.N=N;}
const SHINY=/jewelry|trophy|goldbar|bottle|^pen$|wrench|mic|wallet|moneybag/;
DET.slow.push(()=>{PILE.im.count=Math.min(PILE.N,10+(G.day||1)*2+D8.shiny*5);if(!outdoors()||dist(goose.pos,PILE)>14)return;
 if(dist(goose.pos,PILE)<3&&!D8.pileSeen){D8.pileSeen=1;persist();toast('<em>Rocco’s collection</em>Bottle caps, a spoon, three keys to nothing. Do not touch the collection.');}
 for(const o of OBJS){if(o.gone||o.heldBy||!SHINY.test(o.kind)||Math.hypot(o.pos.x-PILE.x,o.pos.z-PILE.z)>1.6)continue;o.gone=true;o.mesh.visible=false;o.respawn=0;D8.shiny++;persist();
  ROCCO.sayCD=0;sayText(ROCCO,pick(['*adds it to the collection*','*chitters reverently*','*arranges it with care*']),true);toast(`<em>Rocco</em>${o.name} has joined the collection. It is the best thing in it. Don’t tell the spoon.`);break;}});

// --- Duncan salutes Animal Control
const ACPARK=[[-46,110],[-38,110]];
DET.slow.push(()=>{const D=DUNCAN;if(!outdoors()||G.t<(D.salCD||0))return;let t=null;if(TRUCK&&TRUCK.g&&TRUCK.g.visible&&dist(TRUCK.pos,D.pos)<16)t=TRUCK.pos;else for(const [x,z] of ACPARK)if(Math.hypot(D.pos.x-x,D.pos.z-z)<9)t={x,z};
 if(!t)return;D.salCD=G.t+40;D.salT=1.6;D.salAt={x:t.x,z:t.z};D.sayCD=0;sayText(D,pick(['*salutes*','*salutes the truck*','*QUACK* (respectfully)']),true);
 if(!D8.salute){D8.salute=1;persist();toast('<em>Duncan</em>Salutes the Animal Control truck. He respects the uniform. He does not respect you.');}});
DET.tick.push(dt=>{const D=DUNCAN;if(!(D.salT>0))return;D.salT-=dt;const g=D.m.g;g.rotation.y=Math.atan2(D.salAt.x-D.pos.x,D.salAt.z-D.pos.z);g.rotation.x=-.35*Math.sin(Math.min(1,D.salT/1.6)*Math.PI);if(D.salT<=0)g.rotation.x=0;});

// --- Biscuit leaves presents at the nest (if you were nice to her that day)
const GIFTS=[['ball','A slobbery tennis ball (from Biscuit)'],['frisbee','A chewed frisbee (from Biscuit)'],['rubberduck','A rubber duck, previously owned (from Biscuit)'],['paper','Somebody’s newspaper (from Biscuit)']];
DET.slow.push(()=>{if(!outdoors())return;const day=G.day||1;if(DOG&&dist(DOG.pos,goose.pos)<4&&DOG.state!=='chase'){D8.bisT=(D8.bisDay===day?(D8.bisT||0):0)+.5;D8.bisDay=day;}
 if(D8.giftDay!==day&&D8.bisDay===day-1&&(D8.bisT||0)>=10&&G.time>=6){D8.giftDay=day;const [k,n]=GIFTS[day%GIFTS.length];const o=addObj(k,n,NEST.x+rand(-.6,.6),0,NEST.z+1.4,'none',{});o.gift=1;persist();
  toast(`<em>Biscuit</em>Left something at your nest. It’s ${k==='paper'?'dry. Somehow.':'wet.'}`);}});

// --- squirrels go for bread on the ground
DET.slow.push(()=>{if(!outdoors())return;for(const a of WILD){if(a.sp!=='squirrel'||!a.amb)continue;if(a.steal){const o=a.steal;if(o.heldBy||o.gone){a.steal=null;a.home=a.home0;continue;}a.wp={x:o.pos.x,z:o.pos.z};a.wt=2;a.home=V(o.pos.x,0,o.pos.z);
  if(dist(a.pos,o.pos)<.5){o.gone=true;o.mesh.visible=false;a.steal=null;a.home=a.home0;a.flee=3;sayText(a,'*takes it*',true);if(dist(goose.pos,a.pos)<25)toast(pick(['<em>Squirrel</em>Took the bread. Did not ask. You respect it a little.','<em>Squirrel</em>That was your bread. It is a squirrel’s bread now.']));}continue;}
 if(dist(a.pos,goose.pos)>40)continue;const o=OBJS.find(q=>!q.gone&&!q.heldBy&&q.rest&&/bread|baguette|roll|sandwich/.test(q.kind)&&dist(q.pos,a.pos)<14&&dist(q.pos,goose.pos)>2.5);if(o&&!WILD.some(b=>b.steal===o)){a.steal=o;a.home0=a.home0||a.home.clone();}}});

// --- pigeons leave in a wave (the plaza has a proper flock now)
for(const [x,z] of [[9,31.5],[11,32.6],[12.5,31],[10,34.4],[13.6,33.2],[15,31.8]])wildActor({id:'amb',name:'Pigeon',sp:'pigeon',at:[x,z],r:2.5,amb:true,h2:.6});
DET.tick.push(()=>{if(!outdoors())return;for(const a of WILD){if(a.sp!=='pigeon')continue;if(a.flee>0&&!a.waved){a.waved=1;let n=0;for(const b of WILD){if(b===a||b.sp!=='pigeon'||b.flee>0||b.waveAt)continue;const d=dist(a.pos,b.pos);if(d<14){b.waveAt=G.t+d*.09;n++;}}
   if(n>=1&&!D8.wave){D8.wave=1;persist();toast('<em>Pigeons</em>They leave in a wave. Like at a stadium. For you.');}}
  if(a.waveAt&&G.t>=a.waveAt){a.waveAt=0;a.flee=2.5;a.waved=1;}if(a.flee<=0)a.waved=0;}});

// --- the pond ducks line up behind you when you have bread
const DTRAIL=[];DET.tick.push(dt=>{const hold=goose.holding&&/bread|baguette|roll/.test(goose.holding.kind);const pd=Math.hypot(goose.pos.x-POND.x,goose.pos.z-POND.z);const want=hold&&outdoors()&&pd<24&&!goose.swim;
 const last=DTRAIL[0];const jd=last?Math.hypot(last.x-goose.pos.x,last.z-goose.pos.z):9;if(jd>2.5)DTRAIL.length=0;if(!last||jd>.35){DTRAIL.unshift({x:goose.pos.x,z:goose.pos.z,y:goose.pos.y});if(DTRAIL.length>40)DTRAIL.pop();}
 DUCKS.forEach((d,i)=>{if(want&&d.flee<=0){if(!d.line){d.line=1;if(i===0&&!D8.duckLine){D8.duckLine=1;persist();toast('<em>Ducks</em>They’ve formed a line. Single file. They have done this before.');}}
   const tp=DTRAIL[Math.min(DTRAIL.length-1,4+i*3)];const p=d.g.position;const dx=tp.x-p.x,dz=tp.z-p.z,dd=Math.hypot(dx,dz);if(dd>.05){const s=Math.min(dd,dt*5);p.x+=dx/dd*s;p.z+=dz/dd*s;d.g.rotation.y=Math.atan2(dx,dz);}
   p.y=(inPond(p.x,p.z)?wY(p.x,p.z)-.01:Math.max(groundY(p.x,p.z),0))+Math.abs(Math.sin(G.t*9+i))*.03;d.g.rotation.z=Math.sin(G.t*9+i)*.12;}
  else if(d.line){const tx=POND.x+Math.cos(d.a)*POND.rx*d.r,tz=POND.z+Math.sin(d.a)*POND.rz*d.r;const p=d.g.position;const dx=tx-p.x,dz=tz-p.z,dd=Math.hypot(dx,dz);if(dd<.3){d.line=0;d.g.rotation.z=0;}else{const s=Math.min(dd,dt*3);p.x+=dx/dd*s;p.z+=dz/dd*s;d.g.rotation.y=Math.atan2(dx,dz);}}});});

// --- cats sit on warm hoods (park a car you drove; a cat will find it)
DET.tick.push(()=>{const c=DRV.car;if(DET.lastCar&&!c){const L=DET.lastCar;L.warmT=G.t;L.warmCat=null;}DET.lastCar=c||null;});
DET.slow.push(()=>{if(!outdoors())return;for(const c of ALLCARS()){if(!c.warmT||c.two)continue;if(G.t-c.warmT>150||c===DRV.car){if(c.warmCat){const a=c.warmCat;a.hood=null;a.onHood=0;a.pos.y=0;a.home=a.home0;c.warmCat=null;}c.warmT=0;continue;}
  if(!c.warmCat){const cat=WILD.filter(a=>a.sp==='cat'&&a.amb&&!a.hood).sort((a,b)=>dist(a.pos,c.pos)-dist(b.pos,c.pos))[0];if(cat&&dist(cat.pos,c.pos)<35){cat.hood=c;cat.home0=cat.home0||cat.home.clone();c.warmCat=cat;}}
  const a=c.warmCat;if(!a)continue;if(dist(goose.pos,c.pos)<1.8){sayText(a,'*hiss*',true);a.flee=3;a.pos.y=0;a.onHood=0;a.hood=null;a.home=a.home0;c.warmCat=null;c.warmT=0;continue;}
  if(!a.onHood){a.home=V(c.pos.x,0,c.pos.z);a.wp={x:c.pos.x,z:c.pos.z};a.wt=2;}if(dist(a.pos,c.pos)<(c.L||4)/2+1.2&&!a.onHood){a.onHood=1;if(!D8.hoodCat&&dist(goose.pos,c.pos)<30){D8.hoodCat=1;persist();toast('<em>Cat</em>Is sitting on the hood of the car you just parked. It’s warm. This is the deal now.');}}}});
DET.tick.push(()=>{for(const a of WILD){if(a.sp!=='cat'||!a.hood)continue;const c=a.hood;if(a.onHood){const fx=Math.sin(c.hd||0),fz=Math.cos(c.hd||0);const hx=c.pos.x+fx*(c.L||4)*.3,hz=c.pos.z+fz*(c.L||4)*.3;a.pos.set(hx,(c.roofY||1.4)*.68,hz);a.wp={x:hx,z:hz};a.wt=2;a.home.set(hx,0,hz);a.spd=0;}}});

// --- frogs croak along to the car radio by the water
DET.tick.push(dt=>{const c=DRV.car;if(!c||G.prison||!RADIO.st||!AC)return;const W=[POND,LAKE].find(w=>Math.hypot(c.pos.x-w.x,c.pos.z-w.z)<w.rx+26);if(!W)return;DET.frogT=(DET.frogT||0)-dt;if(DET.frogT>0)return;DET.frogT=.5;
 const p=W===POND?WILDID.ribbington.pos:V(W.x+W.rx*.8,0,W.z);const k=(DET.frogK=(DET.frogK||0)+1);sTone(p,k%4===3?150:110,k%4===3?120:90,.16,'square',.09);if(k%2)sTone(p,180,140,.12,'sawtooth',.05,.25);
 if(W===POND&&!D8.frogs&&k>4){D8.frogs=1;persist();toast('<em>Lord Ribbington</em>Is croaking along to your radio. He knows all the words. There are no words.');}});

// --- the Canada goose: Fridays and Saturdays at the pond. Taller. Worse.
const RIVAL={g:new THREE.Group(),pos:V(POND.x+POND.rx+2.5,0,POND.z+18),rot:0,name:'Canada goose',sayCD:0,bubbleT:0,h2:1.3,state:'off',resp:0,honkT:0,neck:null};
{const g=RIVAL.g,b=M(0x7a6a58,{roughness:.9}),k=M(0x141414,{roughness:.7}),w=M(0xf2efe8,{roughness:.9});sph(.3,b,0,.5,0,g,12,10).scale.set(.85,.75,1.35);sph(.2,M(0xe8e2d8,{roughness:.9}),0,.42,.12,g,10,8).scale.set(.95,.7,1.3);sph(.18,k,0,.5,-.42,g,8,6).scale.set(.7,.6,1.1);
 const n=new THREE.Group();n.position.set(0,.62,.3);g.add(n);cyl(.06,.075,.62,k,0,.3,0,n,8);const h=sph(.1,k,0,.62,.05,n,10,8);h.scale.set(.85,.9,1.2);sph(.07,w,0,.6,.06,n,8,6).scale.set(1.25,.7,.8);box(.06,.04,.14,k,0,.6,.19,n);
 for(const s of [-1,1])cyl(.018,.018,.3,M(0x2a2a2a),.1*s,.15,0,g,6);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});g.scale.setScalar(1.12);g.visible=false;scene.add(g);RIVAL.neck=n;}
function rivalHonk(){sTone(RIVAL.pos,260,200,.32,'sawtooth',.16);sTone(RIVAL.pos,262,205,.32,'square',.06);}
DET.slow.push(()=>{const R=RIVAL,d=dow(),day=G.day||1;const on=(d===5||d===6)&&G.time>=8&&G.time<19&&day>=3&&D8.rivalGone!==day;if(on&&R.state==='off'){R.state='idle';R.resp=0;R.pos.set(POND.x+POND.rx+2.5,0,POND.z-1);R.g.visible=true;}
 if(!on&&R.state!=='off'&&R.state!=='leave'){R.state='off';R.g.visible=false;}});
DET.honk.push(()=>{const R=RIVAL;if(R.state==='off'||R.state==='leave'||dist(R.pos,goose.pos)>11)return;R.resp++;R.honkT=.8;setTimeout(rivalHonk,450);
 if(R.resp>=3){R.state='leave';D8.rivalGone=G.day||1;D8.rivalWins=(D8.rivalWins||0)+1;persist();sayText(R,'*leaves, slowly, with dignity*',true);toast('<em>Canada goose</em>It leaves. This isn’t over. It is, actually, over until next Friday.');}});
DET.peck.push(()=>{const R=RIVAL;if(R.state==='off'||R.state==='leave'||dist(R.pos,goose.pos)>1.6)return false;goose.peckT=.3;rivalHonk();hurtGoose(6,'other');R.resp++;sayText(R,'*HONK* (in French)',true);toast('<em>Canada goose</em>It pecks back. Harder. It has done this in two countries.');return true;});
DET.tick.push(dt=>{const R=RIVAL;if(R.state==='off')return;if(!outdoors()&&R.state!=='leave'){return;}const gd=dist(R.pos,goose.pos);let tx=R.pos.x,tz=R.pos.z,sp=0;
 if(R.state==='leave'){tx=POND.x+POND.rx+40;tz=POND.z+30;sp=1.6;if(Math.hypot(R.pos.x-tx,R.pos.z-tz)<1){R.state='off';R.g.visible=false;}}
 else{const o=goose.holding;if(o&&/bread|baguette|roll|sandwich/.test(o.kind)&&gd<9){tx=goose.pos.x;tz=goose.pos.z;sp=3.4;if(gd<.9){goose.holding=null;o.heldBy=null;o.gone=true;o.mesh.visible=false;rivalHonk();sayText(R,'*takes your bread*',true);toast('<em>Canada goose</em>Took your bread. Said something in French. You think it was rude.');}}
  else if(gd<12){R.honkT-=dt;if(R.honkT<=0){R.honkT=rand(2.5,4);rivalHonk();if(gd<10&&R.sayCD<=0){R.sayCD=9;sayText(R,pick(['*stares*','HONK. (This is my pond now.)','*stands taller than you, on purpose*']),true);}}const a=Math.atan2(goose.pos.x-R.pos.x,goose.pos.z-R.pos.z);R.rot+=angD(R.rot,a)*Math.min(1,dt*3);}
  else{R.wt=(R.wt||0)-dt;if(R.wt<=0||!R.wp){R.wt=rand(3,7);R.wp={x:POND.x+POND.rx+rand(1,5),z:POND.z+rand(17,21)};}tx=R.wp.x;tz=R.wp.z;sp=.7;}}
 R.sayCD-=dt;const dx=tx-R.pos.x,dz=tz-R.pos.z,dd=Math.hypot(dx,dz);if(sp>0&&dd>.2){const s=Math.min(dd,sp*dt);R.pos.x+=dx/dd*s;R.pos.z+=dz/dd*s;R.rot+=angD(R.rot,Math.atan2(dx,dz))*Math.min(1,dt*6);}
 R.g.position.set(R.pos.x,groundY(R.pos.x,R.pos.z)+Math.abs(Math.sin(G.t*8))*(sp>0&&dd>.2?.03:0),R.pos.z);R.g.rotation.y=R.rot;R.neck.rotation.x=gd<12?-.15+Math.sin(G.t*3)*.05:.1;});

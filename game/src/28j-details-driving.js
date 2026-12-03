/* ---------- little details, part 9: driving ----------
   You can just see over the dashboard (you're on a phone book), the cars you return have feathers in them, every car's
   radio starts on its owner's preset, wipers come on in the rain, the horn is your honk, some cars have fuzzy dice,
   cars you abandon on the road get ticketed, the GPS will not route a goose, the Burger Barn drive-thru takes honks as
   orders, and there's a speed camera on Main that mails you the photo. */
const D9=SAVE.det;const carLocal=(c,x,y,z,parent)=>{const g=new THREE.Group();g.position.set(x,y,z);(parent||c.g).add(g);return g;};

// --- the goose in the driver's seat, just over the dashboard
const SEATG=new THREE.Group();{const w=featherM;sph(.13,w,0,0,0,SEATG,10,8).scale.set(.9,.8,1.1);const n=cyl(.05,.06,.3,w,0,.17,.04,SEATG,8);sph(.075,w,0,.36,.1,SEATG,10,8);cone(.035,.12,M(0xf08a1c),0,.35,.2,SEATG,6).rotation.x=Math.PI/2;
 for(const s of [-1,1])sph(.012,M(0x111111),.05*s,.38,.15,SEATG,5,4);box(.34,.05,.3,M(0xd8c8a0),0,-.14,0,SEATG);SEATG.visible=false;}
DET.tick.push(()=>{const c=DRV.car;if(c&&!c.two&&!c.open&&c.g){if(SEATG.parent!==c.g){c.g.add(SEATG);SEATG.position.set(-(c.W||1.8)*.22,(c.roofY||1.5)-.78,-(c.L||4)*.04);SEATG.visible=true;
  if(!D9.seat){D9.seat=1;persist();toast('<em>Driving</em>You can just see over the dashboard. You’re sitting on a phone book. Where did you get a phone book.');}}
  SEATG.children[2].position.y=.36+Math.sin(G.t*3)*.01;}else if(SEATG.parent&&SEATG.parent!==scene){SEATG.parent.remove(SEATG);SEATG.visible=false;}});

// --- the car you got out of has feathers in it now; people notice
const FTHM=new THREE.MeshStandardMaterial({color:0xf7f5ee,side:THREE.DoubleSide,roughness:1});const FTHG=new THREE.PlaneGeometry(.07,.17);
DET.tick.push(()=>{const c=DRV.car;if(c===DET.d9car)return;const prev=DET.d9car;DET.d9car=c||null;
 if(c&&!c.two){// getting in: the owner's radio preset
  if(c.preset===undefined){const ks=STATIONS.map((s,i)=>i).filter(i=>i>0);c.preset=ks[Math.floor(hrand(c.pos.x|0,c.pos.z|0,9)*ks.length)];}if(RADIO.st!==c.preset){RADIO.st=c.preset;RADIO.next=0;RADIO.cap='';}
  if(!c.presetSaid){c.presetSaid=1;if(G.t>(D9.presetT||0)){D9.presetT=G.t+60;toast(`<em>Radio</em>Preset 1: ${STATIONS[c.preset].n}. The owner has opinions.`);}}}
 if(prev&&!prev.two&&prev.g){prev.preset=RADIO.st;if(!prev.fth){prev.fth=[];for(let i=0;i<5;i++){const m=mesh(FTHG,FTHM,rand(-.4,.4)*(prev.W||1.8)*.5,(prev.roofY||1.5)-.95,rand(-.3,.2)*(prev.L||4)*.5,prev.g,false);m.rotation.set(-Math.PI/2+rand(-.4,.4),0,rand(0,6));prev.fth.push(m);}}
  prev.feathered=G.t;prev.parkedAt={t:G.t,day:G.day||1,road:onRoad(prev.pos.x,prev.pos.z)};}});
DET.slow.push(()=>{if(!outdoors()||G.t<(D9.fthCD||0))return;for(const c of ALLCARS()){if(!c.feathered||c===DRV.car||dist(c.pos,goose.pos)>14)continue;
 const n=NPCS.find(q=>q.role!=='animal'&&q.role!=='kid'&&q.active!==false&&q.state==='route'&&q.h&&dist(q.pos,c.pos)<3.2);if(!n)continue;D9.fthCD=G.t+45;n.sayCD=0;
 sayText(n,pick(['Why are there feathers in this car?','Somebody’s been in here. Somebody with feathers.','That car smells like a pond.']),true);return;}});

// --- wipers when it rains (on the car you're driving)
const WIPEM=M(0x111111,{roughness:.6});
DET.tick.push(dt=>{const c=DRV.car;if(!c||c.two||!c.g)return;if(!c.wipers){c.wipers=[-1,1].map(s=>{const p=carLocal(c,s*(c.W||1.8)*.2,(c.roofY||1.5)-.5,(c.L||4)*.17);const b=box(.62,.02,.03,WIPEM,.31*s,0,0,p);p.userData.s=s;return p;});}
 const on=(WX.rain||0)>.2;for(const p of c.wipers){p.visible=on;if(on){const ph=G.t*3.2;p.rotation.z=(Math.abs(Math.sin(ph))*1.3)*p.userData.s;}}
 if(on){const k=Math.floor(G.t*3.2/Math.PI);if(k!==D9.wk){D9.wk=k;if(AC)sNoise(c.pos,{len:.18,type:'bandpass',f:1800,q:.8,vol:.08,a:.03});if(!D9.wipe){D9.wipe=1;persist();toast('<em>Wipers</em>They came on by themselves. You didn’t touch anything. You can’t touch anything.');}}}});

// --- the horn is your honk (the Q key in a car calls this instead of the stock horn)
function gooseHorn(c){sHonk(.32,.75);sTone(c.pos,330,300,.3,'square',.07);if(!D9.horn){D9.horn=1;persist();toast('<em>Horn</em>It’s just you. Honking. Through a car. The car is louder about it.');}if(c&&dist(c.pos,WINDOW)<9)driveThru();}

// --- fuzzy dice, in about a third of cars
const DICEM=M(0xf07ab0,{roughness:1});
for(const c of ALLCARS()){if(c.two||!c.g||!c.L||hrand(c.pos.x|0,c.pos.z|0,3)>.33)continue;const p=carLocal(c,0,(c.roofY||1.5)-.12,(c.L||4)*.06);cyl(.003,.003,.16,M(0xffffff),0,-.08,0,p,4);box(.07,.07,.07,DICEM,-.035,-.18,0,p).rotation.set(.4,.3,.2);box(.07,.07,.07,DICEM,.04,-.2,.01,p).rotation.set(.1,.7,.5);c.dice=p;c.diceV=0;c.diceA=0;}
DET.tick.push(dt=>{const c=DRV.car;if(!c||!c.dice)return;const sp=c.sp||0;const acc=(sp-(c.lastSp||0))/Math.max(dt,1e-3);c.lastSp=sp;c.diceV+=(-acc*.012-c.diceA*14)*dt;c.diceV*=Math.exp(-1.8*dt);c.diceA=clamp(c.diceA+c.diceV*dt,-.9,.9);c.dice.rotation.x=c.diceA;c.dice.rotation.z=Math.sin(G.t*1.7)*.05*Math.min(1,Math.abs(sp)/8);});

// --- abandoned on a road for a minute? ticket on the windshield, and one in the mail
const TICKT=ctex(64,90,(g)=>{g.fillStyle='#fbf6d8';g.fillRect(0,0,64,90);g.fillStyle='#c0201e';g.fillRect(0,0,64,14);g.fillStyle='#222';g.fillRect(6,22,52,3);g.fillRect(6,32,40,3);g.fillRect(6,42,48,3);g.fillRect(6,62,30,8);},false);
DET.slow.push(()=>{for(const c of ALLCARS()){const P=c.parkedAt;if(!P||c===DRV.car||c.ticket||!P.road||G.t-P.t<60)continue;c.ticket=mesh(new THREE.PlaneGeometry(.16,.22),new THREE.MeshStandardMaterial({map:TICKT,side:THREE.DoubleSide}),-(c.W||1.8)*.2,(c.roofY||1.5)-.42,(c.L||4)*.19,c.g,false);c.ticket.rotation.x=-1;
 (D9.tickets||(D9.tickets=[])).push({day:G.day||1,car:carLabel?carLabel(c):'a car'});persist();if(dist(c.pos,goose.pos)<40)toast('<em>Parking ticket</em>On the windshield of the car you left in the road. Technically not your problem. Technically.');}});

// --- the GPS will not route a goose
const GPS=['Recalculating. Recalculating. You are a goose.','In 300 feet, return the vehicle to its owner.','I don’t route geese. I’m sorry. I’m not sorry.','Proceed to the route. Any route. A legal one.','You have arrived. At a crime.','Turn left. No, your other left. Do geese have a left?','Make a U-turn. Then another one. Then think about what you’ve done.'];
DET.slow.push(()=>{if(!DRV.car||!WP.on||G.t<(D9.gpsT||0))return;D9.gpsT=G.t+18;const L=GPS[(D9.gpsI=(D9.gpsI||0)+1)%GPS.length];toast(`<em>GPS</em>${L}`);});

// --- the Burger Barn drive-thru takes honks
function driveThru(){if(G.t<(D9.dtCD||0)||SHIFT.on)return;D9.dtCD=G.t+20;const greet='Welcome to Burger Barn, can I take your… is that a goose? Is a goose driving that car?';
 showDlg('Drive-thru speaker',greet,[['Honk once',()=>{if(spendCash(4,'Burger Barn')){SAVE.bread=(SAVE.bread||0)+1;toast('<em>Burger Barn</em>They give you a large fries. You file it under bread. (+1 bread)');}}],['Honk twice',()=>{if(spendCash(7,'Burger Barn')){SAVE.bread=(SAVE.bread||0)+2;toast('<em>Burger Barn</em>A Barn Burger and a look. Pull forward. (+2 bread)');}}],['Honk for a long time',()=>{sHonk(.9,.7);chaos(3,'Honked at the drive-thru speaker',goose.pos);toast('<em>Burger Barn</em>“Sir. Ma’am. Goose. Please pull forward.”');}],['Drive off',()=>{}]]);}

// --- the speed camera on Main
const SCAM={};{let best=null;for(let x=40;x<120&&!best;x+=1)for(let z=-60;z<0;z+=.5)if(onRoad(x,z)&&!onRoad(x,z-6)&&!onWalk(x,z-6.5)){best={x,z:z-6.8};break;}SCAM.x=best?best.x:60;SCAM.z=best?best.z:-26;
 const g=new THREE.Group();g.position.set(SCAM.x,0,SCAM.z);scene.add(g);cyl(.07,.07,3.6,M(0x8a8a8a,{metalness:.6}),0,1.8,0,g,8);box(.36,.44,.5,M(0xd8c020,{roughness:.5}),0,3.4,.2,g);mesh(new THREE.CircleGeometry(.09,14),M(0x111111,{roughness:.1,metalness:.6}),0,3.4,.452,g,false);
 SCAM.flash=mesh(new THREE.SphereGeometry(.12,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:0}),0,3.55,.45,g,false);SCAM.g=g;}
DET.tick.push(dt=>{const c=DRV.car;if(SCAM.ft>0){SCAM.ft-=dt;SCAM.flash.material.opacity=Math.max(0,SCAM.ft/.25);}if(!c||G.t<(D9.camCD||0))return;const d=Math.hypot(c.pos.x-SCAM.x,c.pos.z-SCAM.z);const sp=Math.abs(c.sp||0);
 if(d<9&&sp>16){D9.camCD=G.t+30;SCAM.ft=.25;sTone(c.pos,2400,2200,.08,'sine',.06);(D9.speed||(D9.speed=[])).push({day:G.day||1,mph:Math.round(sp*2.237),time:G.time});persist();toast('<em>Flash</em>Was that a camera? That was a camera.');}});

// --- the morning mail: tickets and the speed camera photo
function d9Morning(){const day=G.day||1,L=[];for(const t of (D9.tickets||[]).filter(t=>t.day<day&&!t.sent)){t.sent=1;L.push({k:'ticket',amt:15,day:t.day});}for(const s of (D9.speed||[]).filter(s=>s.day<day&&!s.sent)){s.sent=1;L.push({k:'speedcam',amt:25,day:s.day,mph:s.mph});}
 if(L.length){SAVE.mail.push(...L);persist();toast(`<em>You’ve got mail.</em>${L.length===1?'A letter from':'Letters from'} the City of Westhaven. They have photos.`);}}
DET.slow.push(()=>{if(D9.mDay===G.day)return;D9.mDay=G.day;d9Morning();});
function detMail(m){if(m.k==='ticket')return ['PARKING CITATION · CITY OF WESTHAVEN',`Vehicle: not yours. Location: the middle of the road. Driver: a goose (we checked). Day ${m.day}. Fine: $${priceOf(m.amt)}.`];
 if(m.k==='speedcam')return ['SPEED CAMERA NOTICE',`Day ${m.day}: ${m.mph} mph in a 25. Photo enclosed: a goose, gripping the wheel with its wings, looking directly into the camera. It’s a good photo, honestly. Fine: $${priceOf(m.amt)}.`];return null;}

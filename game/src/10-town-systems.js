/* ---------- town systems: schedules, meeting, karaoke, cameras, bell, train, gossip ---------- */
function chadShame(why){G.chadShame=(G.chadShame||0)+1;const k=G.chadShame;if(k===2)post('Chad Reynolds','Seventeen years. Never lost one. Reviewing the flowchart tonight.');if(k===4)post('Chad Reynolds','Attended a third seminar. I am ready this time.');if(k===6)post('Chad Reynolds','It is personal now.');}
function garyWatch(dt){G.gwT=(G.gwT||0)-dt;if(G.gwT>0)return;G.gwT=.4;const d=dist(GARY.pos,goose.pos);if(d>26||goose.hidden||(G.level<2&&d>8))return;const rel=Math.abs(angD(GARY.rot,Math.atan2(goose.pos.x-GARY.pos.x,goose.pos.z-GARY.pos.z)));if(rel<.75)garyLog(false);}
function garyLog(chaosSeen){if(G.t<(G.garyCD||0)||GARY.active===false)return;G.garyCD=G.t+35;G.garyLogs=(G.garyLogs||0)+1;const n=G.garyLogs;sayText(GARY,`Sighting #${n}. Logged.`,true);toast(`<em>Gary</em>Logged goose sighting #${n} in his spreadsheet.`,'bad');G.menace=clamp(G.menace+2,0,MAXM);
 if(goose.holding&&goose.holding.kind==='burrito')P.burritoSeen=true;
 if(n===3&&!G.lindaKnows){G.lindaKnows=true;setTimeout(()=>{sayText(GARY,"Linda? Gary. It's back.",true);post('Gary Pritchard','Goose sighting #3 logged. Spreadsheet updated. Linda has been notified.');},1500);}}
function whitakerBet(){if(DORIS.active===false||EARL.active===false||G.t<(G.betCD||0))return;if(dist(EARL.pos,GARY.pos)>45)return;G.betCD=G.t+40;sayText(EARL,'There he goes. Pay up, Marlene. Under four minutes.',true);setTimeout(()=>sayText(DORIS,"I said under FIVE, Earl.",true),1800);}
const BICKER=[["Earl, you said that last week.",'I say it every week, Marlene.'],['Five dollars says Gary blows up before lunch.','Make it ten.'],['That goose has lovely posture.','That goose has a record, Marlene.'],['The train went almost all the way around yesterday.','ALMOST, Earl.']];
function townUpdate(dt){
 // day counter
 if(G.lastTime!==undefined&&G.time<G.lastTime)G.day++;G.lastTime=G.time;
 // meeting
 G.meeting=G.time>=12&&G.time<13.5&&G.meetOver!==G.day&&BARBARA.active!==false&&BARBARA.blockKey==='table'&&dist(BARBARA.pos,{x:-4,z:-12.9})<2;
 if(G.meeting&&!G.meetAnn){G.meetAnn=G.day;toast('<em>HOA</em>The noon meeting is starting by the HOA table in the park.');}if(!G.meeting&&G.meetAnn&&G.time>13.5)G.meetAnn=0;
 // karaoke
 const wasK=G.karaoke;G.karaoke=TODD.active!==false&&TODD.blockKey==='set'&&TODD.state!=='chase'&&TODD.state!=='slip'&&dist(TODD.pos,STAGE)<1.6&&!!(TODD.carry&&TODD.carry.kind==='mic');
 if(G.karaoke&&!wasK){toast('<em>Murphy’s Tavern</em>T-Bone is on stage. Karaoke is live.');P.duet=0;}
 if(G.karaoke){G.singT=(G.singT||0)-dt;if(G.singT<=0){G.singT=rand(3.5,5);sayText(TODD,pick(SING),true);}G.beatT=(G.beatT||0)-dt;if(G.beatT<=0&&AC&&dist(goose.pos,STAGE)<45){G.beatT=.5;G.beat=((G.beat||0)+1)%16;const ch=[[110,138.6,164.8],[98,123.5,146.8],[130.8,164.8,196],[116.5,146.8,174.6]][Math.floor(G.beat/4)];const sp=V(STAGE.x,0,STAGE.z);if(G.beat%4===0)ch.forEach(f=>sTone(sp,f,f*.99,.42,'sawtooth',.05));sTone(sp,70,40,.15,'sine',.25);if(G.beat%2)sNoise(sp,{len:.08,type:'highpass',f:6000,vol:.08,a:.002});}
  for(const n of NPCS)if(n.mode==='watch'&&Math.random()<dt*.15)n.h.cheerT=1;}
 // Whitaker bickering
 if(DORIS.sit&&EARL.sit&&dist(goose.pos,DORIS.pos)<18&&G.t>(G.bickCD||0)){G.bickCD=G.t+rand(35,55);const b=pick(BICKER);sayText(DORIS,b[0],true);setTimeout(()=>sayText(EARL,b[1],true),2000);}
 // Linda calls Chad
 if(G.lindaKnows&&G.level>=3&&!G.chadCalled&&BARBARA.active!==false){G.chadCalled=true;sayText(BARBARA,'Animal Control? Linda McGillicuddy. HOA. It’s about the goose.',true);post('Linda McGillicuddy (HOA)','I have formally contacted Animal Control. Per bylaw 4.2.');}
 // Britt livestreams Chad
 if(DALE.active&&DALE.cmode==='hunt'&&TYLER.active!==false&&TYLER.state==='route'&&dist(TYLER.pos,goose.pos)<60)startFilm(TYLER,true);
 // Gary sees the burrito
 if(goose.holding&&goose.holding.kind==='burrito'&&GARY.active!==false&&!goose.hidden&&dist(GARY.pos,goose.pos)<18){const rel=Math.abs(angD(GARY.rot,Math.atan2(goose.pos.x-GARY.pos.x,goose.pos.z-GARY.pos.z)));if(rel<1&&!P.burritoSeen){P.burritoSeen=true;sayText(GARY,'MY BURRITO. IT IS 2019 ALL OVER AGAIN.',true);startChase(GARY,'retrieve',goose.holding);}}
 // Kevin fixes cameras
 if(BIXBY.state!=='fix'&&['work','rounds','commute'].includes(BIXBY.blockKey)&&G.t>(G.fixCD||0)){const c=CAMS.find(c=>c.broken&&G.t-c.brokeAt>6);if(c){G.fixCD=G.t+5;if(BIXBY.insideHome){setInside(BIXBY,false);BIXBY.pos.set(155.6,0,37);}BIXBY.state='fix';BIXBY.target=c;BIXBY.fixing=0;}}
 camsUpdate(dt);trainUpdate(dt);if(BELL)BELL.rotation.z=Math.sin(G.t*6)*Math.max(0,(G.bellSwing||0));G.bellSwing=Math.max(0,(G.bellSwing||0)-dt*.25);}
function disrupt(){if(!G.meeting||dist(goose.pos,{x:-4,z:-10.8})>8||G.t<(G.disCD||0))return;G.disCD=G.t+.8;P.disrupt++;sayText(BARBARA,pick(['ORDER! ORDER!','You are OUT of order!','This is a CLOSED session!']),true);sTone(V(-4,0,-12),300,200,.12,'square',.25);chaos(4,'Disrupted the HOA meeting',goose.pos);if(P.disrupt>=3)adjourn();}
function adjourn(){if(G.meetOver===G.day)return;G.meetOver=G.day;G.meeting=false;sayText(BARBARA,'This meeting is ADJOURNED.',true);complete('order');post('Linda McGillicuddy (HOA)','Today’s meeting was adjourned early due to a goose. Minutes to follow. They will be long.');
 for(const n of [GARY,DORIS,EARL,TODD,PATRICK,BARBARA]){n.blockId=null;if(n.active!==false&&n.state!=='slip'){n.state='flee';n.stateT=2;}}}
function duetHonk(){if(!G.karaoke||Math.hypot(goose.pos.x-STAGE.x,goose.pos.z-STAGE.z)>2.2||goose.pos.y<.15||G.t<(G.duCD||0))return;G.duCD=G.t+.7;P.duet++;say(TODD,'duet',true);for(const n of NPCS)if(n.mode==='watch'||n.mode==='selfie'&&dist(n.pos,STAGE)<8){n.h.cheerT=1.5;if(Math.random()<.5)sayText(n,pick(['WOOOO!','THE GOOSE!','ENCORE!']));}chaos(4,'Sang backup for T-Bone',goose.pos);if(P.duet>=3){complete('duet');if(!G.duoPost){G.duoPost=1;post('T-Bone Henderson','Westhaven, meet my new duo partner. GOOSE & T-BONE. Tuesdays. Murphy’s.');}}}
function ringBell(){if(G.t<(G.bellCD||0))return;G.bellCD=G.t+1;G.bellSwing=.35;P.bells++;const p=V(-158.5,0,26.5);if(!playFile('bell',p,1)){for(const [f,v] of [[196,.35],[392,.2],[587,.12],[784,.06]])sTone(null,f,f*.995,3.2,'sine',v);}chaos(5,'Rang the church bell',p);
 for(const n of NPCS){if(n.active===false||n.role==='animal'||n.state==='slip')continue;if(n===PATRICK)say(n,'bell',true);else if(Math.random()<.35)say(n,'bell');}if(P.bells>=3)complete('bell');if(P.bells===3)post('Father Patrick','To whoever keeps ringing the bell: it is not Sunday. I know who you are. I forgive you.');}
const CAMS=CAMDATA.map(([id,x,y,z,yaw])=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;scene.add(g);box(.05,.05,.18,M(0x8a9096),0,.06,-.1,g);const body=new THREE.Group();g.add(body);box(.12,.1,.22,M(0xeeeeee,{roughness:.4}),0,0,0,body);cyl(.035,.035,.04,M(0x111111,{roughness:.1}),0,0,.12,body,10).rotation.x=Math.PI/2;const led=sph(.012,new THREE.MeshStandardMaterial({color:col(0xff2020),emissive:col(0xff2020),emissiveIntensity:2}),.04,.035,.11,body,6,4);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return {id,x,y,z,yaw,g,body,led,broken:false,brokeAt:0};});
function breakCam(c){c.broken=true;c.brokeAt=G.t;c.body.rotation.x=.9;c.led.visible=false;puff(V(c.x,c.y-.6,c.z),5,0xffd23f);sNoise(V(c.x,0,c.z),{len:.25,type:'highpass',f:5000,vol:.4,a:.002});sTone(V(c.x,0,c.z),1200,300,.2,'square',.12);chaos(6,`Broke security camera ${c.id}`,goose.pos);P.cams.add(c.id);if(P.cams.size>=4)complete('grid');if(P.cams.size===2)post('Kevin Bixby (IT)',`Camera ${c.id} is down again. Unclear if hacked or "goose." Investigating. Restarting.`);}
function fixCam(c){c.broken=false;c.body.rotation.x=0;c.led.visible=true;}
function camsUpdate(dt){G.camT=(G.camT||0)-dt;if(G.camT>0)return;G.camT=.3;if(goose.hidden||EQ('lanyard'))return;for(const c of CAMS){if(c.broken)continue;const dx=goose.pos.x-c.x,dz=goose.pos.z-c.z,d=Math.hypot(dx,dz);if(d>15)continue;if(Math.abs(angD(c.yaw,Math.atan2(dx,dz)))>.6)continue;
  G.camSeen={x:goose.pos.x,z:goose.pos.z,t:G.t,id:c.id};c.led.material.emissiveIntensity=4;if(goose.holding&&goose.holding.kind==='burrito'&&!P.burritoSeen){P.burritoSeen=true;toast(`<em>CAM ${c.id}</em>Caught you on camera with the burrito.`,'bad');}
  if(G.level>=2&&G.t>(G.camLogCD||0)){G.camLogCD=G.t+40;G.camLogs=(G.camLogs||0)+1;toast(`<em>CAM ${c.id}</em>Kevin's goose database: sighting #${G.camLogs}`);G.menace=clamp(G.menace+1,0,MAXM);if(c.id<=3&&G.camLogs===1)setTimeout(()=>toast('<em>Fun fact</em>Two of Gary’s fourteen cameras point at his own garage.'),2500);}break;}}
function trainPos(th,k){const a=th-k*.42;return {x:TRAIN.cx+Math.cos(a)*TRAIN.rx,z:TRAIN.cz+Math.sin(a)*TRAIN.rz,r:Math.atan2(-Math.sin(a)*TRAIN.rx,Math.cos(a)*TRAIN.rz)};}
function derail(){if(TRAIN.state==='derailed')return;TRAIN.state='derailed';TRAIN.t=0;for(const c of TRAIN.cars){c.tilt=rand(.9,1.5)*(Math.random()<.5?-1:1);c.off=rand(.15,.45);}sCrash(V(TRAIN.cx,0,TRAIN.cz));chaos(8,"Derailed Earl's train",goose.pos);complete('rails');if(EARL.active!==false){say(EARL,'rails',true);setTimeout(()=>{if(DORIS.active!==false)sayText(DORIS,'Language, Earl.',true);},1800);}}
function trainUpdate(dt){const T=TRAIN;T.t+=dt;
 if(T.state==='run'){T.th+=dt*.6;if(T.th-T.lap0>T.stallAt){T.state='stall';T.t=0;if(EARL.sit)sayText(EARL,pick(['Come on… come ON.','So close. SO close.','Fifteen years, Marlene.']),true);}
  for(const c of TRAIN.cars){if(Math.hypot(c.g.position.x-goose.pos.x,c.g.position.z-goose.pos.z)<.38&&goose.pos.y<.3){derail();break;}}
  if(G.t>(T.chug||0)&&dist(goose.pos,{x:T.cx,z:T.cz})<14){T.chug=G.t+.35;sTone(V(T.cx,0,T.cz),180,120,.06,'square',.04);}}
 else if(T.state==='stall'){for(const c of TRAIN.cars){if(Math.hypot(c.g.position.x-goose.pos.x,c.g.position.z-goose.pos.z)<.38&&goose.pos.y<.3){derail();break;}}if(T.state==='stall'&&T.t>4){T.state='run';T.th=T.lap0;T.stallAt=rand(5.2,6.05);if(EARL.sit)sayText(EARL,'Okay. From the top.',true);}}
 else if(T.state==='derailed'){if(T.t>12){T.state='run';T.th=T.lap0;for(const c of T.cars){c.tilt=0;c.off=0;}if(EARL.active!==false)sayText(EARL,'Rebuilt. Again.',true);}}
 T.cars.forEach((c,i)=>{const p=trainPos(T.th,i);const ox=Math.cos(p.r)*c.off,oz=-Math.sin(p.r)*c.off;c.g.position.set(p.x+ox,.02,p.z+oz);c.g.rotation.set(0,p.r,c.tilt,'YXZ');});}
/* ---------- trees falling ---------- */
function fellTree(t,a){qev('chop',{});t.state='falling';t.fa=a;t.t=0;t.c.h=-1;{const i=PLAT.findIndex(p=>p.tree===t.c);if(i>=0)PLAT.splice(i,1);}t.stump.visible=true;sTimber(V(t.x,0,t.z));
 for(const n of NPCS){if(n.active===false||n.sit)continue;if(dist(n.pos,t)<9){say(n,'tree',true);n.state='flee';n.stateT=2.5;}}}
function treesUpdate(dt){for(const t of TREES){if(t.state!=='falling')continue;t.t+=dt;const ang=Math.min(Math.PI/2,t.t*t.t*2.4);const dx=Math.sin(t.fa),dz=Math.cos(t.fa);
  t.g.quaternion.setFromAxisAngle(V(dz,0,-dx).normalize(),ang);
  if(ang>=Math.PI/2){t.state='down';const L=5.6*t.s;puff(V(t.x+dx*L*.7,0,t.z+dz*L*.7),8,0x4c7a33);chaos(15,'TIMBER!',V(t.x,0,t.z));P.trees++;if(P.trees>=3)complete('timber');if(P.trees===1)post('Westhaven Neighbors (Admin)','Did anyone else just hear a chainsaw in the park');
   for(let k=1;k<=4;k++){const px=t.x+dx*k*1.2*t.s,pz=t.z+dz*k*1.2*t.s;t.cols.push(addCol(px-.3,px+.3,pz-.3,pz+.3,.8));if(onRoad(px,pz))t.onRoad=true;}
   if(t.onRoad)t.clearAt=G.t+60;
   for(const c of ALLCARS()){for(let k=1;k<=5;k++){const px=t.x+dx*k*1.1*t.s,pz=t.z+dz*k*1.1*t.s;if(Math.hypot(c.pos.x-px,c.pos.z-pz)<1.7){dentCar(c);break;}}}}}
 for(const t of TREES)if(t.state==='down'&&t.onRoad&&G.t>t.clearAt&&dist(goose.pos,t)>15){t.state='gone';t.g.visible=false;t.cols.forEach(c=>c.h=-1);post('Westhaven Public Works','Cleared a fallen tree from the loop road. A goose was seen nearby holding a chainsaw.');}}
function dentCar(c){if(c.dented)return;playFile('crash',c.pos,1);c.dented=true;c.g.scale.y=.86;carAlarm(c,true);chaos(12,'Dropped a tree on a car',c.pos);complete('alarm');}
function carAlarm(c,force){if(c.alarmT>0||c.noAlarm)return;c.alarmT=6;sAlarm(c.pos);if(!force)chaos(6,'Set off a car alarm',c.pos);complete('alarm');const n=NPCS.filter(n=>n.active!==false&&n.role!=='animal').sort((a,b)=>dist(a.pos,c.pos)-dist(b.pos,c.pos))[0];if(n&&dist(n.pos,c.pos)<25)say(n,'alarm',true);}
/* ---------- hydrants ---------- */
const GEY={n:260,i:0,vel:[],life:[]};
{const g=new THREE.BufferGeometry();GEY.pos=new Float32Array(GEY.n*3).fill(-50);g.setAttribute('position',new THREE.BufferAttribute(GEY.pos,3));GEY.pts=new THREE.Points(g,new THREE.PointsMaterial({color:0xd6eef7,size:.18,transparent:true,opacity:.75,depthWrite:false}));GEY.pts.frustumCulled=false;scene.add(GEY.pts);for(let i=0;i<GEY.n;i++){GEY.vel.push(V());GEY.life.push(0);}}
function hydUpdate(dt){for(const h of HYD){if(h.on<=0)continue;h.on-=dt;h.sndT-=dt;if(h.sndT<=0){h.sndT=.6;sNoise(h,{len:.7,type:'bandpass',f:900,q:.5,vol:.35});}
  for(let k=0;k<5;k++){const i=GEY.i=(GEY.i+1)%GEY.n;GEY.life[i]=1.8;GEY.pos[i*3]=h.x;GEY.pos[i*3+1]=.75;GEY.pos[i*3+2]=h.z;GEY.vel[i].set(rand(-1,1),rand(7,9.5),rand(-1,1));}
  for(const n of NPCS){if(n.active===false||n.wetCD>0)continue;if(dist(n.pos,h)<3.4)soakNPC(n,h);}
  if(dist(goose.pos,h)<.9&&goose.pos.y<.6){goose.vy=8.5;goose.air=true;goose.flaps=2;if(!G.geyTip){G.geyTip=1;toast('<em>Launched.</em>By a fire hydrant.');}}
  for(const c of cars)if(dist(c.pos,h)<4&&c.hornCD<=0){c.hornCD=3;}}
 for(let i=0;i<GEY.n;i++){if(GEY.life[i]<=0)continue;GEY.life[i]-=dt;const v=GEY.vel[i];v.y-=14*dt;GEY.pos[i*3]+=v.x*dt;GEY.pos[i*3+1]+=v.y*dt;GEY.pos[i*3+2]+=v.z*dt;if(GEY.pos[i*3+1]<.02||GEY.life[i]<=0){GEY.pos[i*3+1]=-50;GEY.life[i]=0;}}
 GEY.pts.geometry.attributes.position.needsUpdate=true;}
/* ---------- paint ---------- */
const PUD=[];
function spill(x,z,color,r=.9){const m=mesh(new THREE.CircleGeometry(r,24),M(color,{roughness:.12}),x,.024+PUD.length*.0004,z,scene,false);m.rotation.x=-Math.PI/2;m.scale.set(rand(.8,1.2),rand(.8,1.2),1);PUD.push({x,z,r,c:color,m});if(PUD.length>40){const o=PUD.shift();scene.remove(o.m);}}
const PRN=300;let prI=0;const printIM=(()=>{const fs=new THREE.Shape();fs.moveTo(0,-.02);fs.lineTo(-.075,.13);fs.quadraticCurveTo(0,.11,.075,.13);fs.lineTo(0,-.02);const g=new THREE.ShapeGeometry(fs);g.rotateX(Math.PI/2);
 const im=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),PRN);const o=new THREE.Object3D();o.scale.setScalar(0);o.updateMatrix();for(let i=0;i<PRN;i++){im.setMatrixAt(i,o.matrix);im.setColorAt(i,new THREE.Color(0xffffff));}im.frustumCulled=false;scene.add(im);return im;})();
function addPrint(x,z,h,c){const o=_o3;o.position.set(x,.03,z);o.rotation.set(0,h,0);o.scale.setScalar(1);o.updateMatrix();const i=prI++%PRN;printIM.setMatrixAt(i,o.matrix);printIM.setColorAt(i,col(c));printIM.instanceMatrix.needsUpdate=true;printIM.instanceColor.needsUpdate=true;}
/* ---------- lost & found boxes ---------- */
const BOXES=FOUND.map(([id,x,y,z,hint])=>{if(id==='propeller')y=PLAT[0].y;if(id==='hawaiian')y=PARKED[0].roofY;const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);box(.5,.4,.5,M(0xb98a52,{roughness:.9}),0,.2,0,g);box(.52,.05,.16,M(0x8a6a3e),0,.41,0,g);
 const q=mesh(new THREE.TorusGeometry(.45,.035,6,28),new THREE.MeshBasicMaterial({color:0xffb357}),0,.05,0,g,false);q.rotation.x=-Math.PI/2;const qt=signTex('?','#ffb357','#1a0f02',128,128,'900 100px Inter, Arial');const qm=mesh(new THREE.PlaneGeometry(.3,.3),new THREE.MeshBasicMaterial({map:qt}),0,.85,0,g,false);
 if(/Floating/.test(hint))q.position.y=.18;/* a floating box (the monocle, in the river): its ring sits on the water, not under it, where it flickered */const b={id,x,y,z,hint,g,ring:q,qm,got:SAVE.found.includes(id)};g.visible=!b.got;return b;});
function boxesUpdate(dt){for(const b of BOXES){if(b.got)continue;b.ring.scale.setScalar(1+Math.sin(G.t*4)*.08);b.qm.position.y=.85+Math.sin(G.t*2)*.08;b.qm.rotation.y+=dt*1.5;
  if(Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)<.9&&Math.abs(goose.pos.y-b.y)<.9){b.got=true;b.g.visible=false;SAVE.found.push(b.id);const w=WARD.find(x=>x.id===b.id);for(const x of WARD)if(x.slot===w.slot)delete SAVE.equip[x.id];SAVE.equip[w.id]=true;persist();applyLook();banner('LOST & FOUND',w.name,w.fx+' Equipped. Change it in Tab › Wardrobe.');sFanfare();}}}
/* ---------- injuries ---------- */
const HURT=new Set();
function knockNPC(n,dx,dz,sp,c){relAdd(n,-15);n.state='hurt';n.stateT=75;n.treated=false;n.knock=V(dx*sp*.55,0,dz*sp*.55);n.knockT=.6;n.hop=.4;n.sayCD=0;say(n,'hit',true);if(n.carry)dropFrom(n);HURT.add(n);
 hurtStars(n);if(ragdollNPC(n,dx*sp*.75,1.8+sp*.14,dz*sp*.75))n.knockT=0;else flopStart(n,dx,dz,sp);
 sTone(n.pos,180,70,.2,'triangle',.5);sNoise(n.pos,{len:.2,type:'lowpass',f:700,vol:.5});G.shake=.3;c.sp*=.8;chaos(25,`Hit ${n.name} with ${carLabel(c)}`,n.pos);if(n.id==='dale')chadShame('hit');
 if(!G.hurtPost){G.hurtPost=1;setTimeout(()=>post('Westhaven Neighbors (Admin)','Someone just got hit by a car. The driver was a goose. Please stay off the sidewalks.'),1500);}}
/* ---------- fire ---------- */
const FIRES=[];const FPN=520;
const DOT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);return t;})();
const FLAME=(()=>{const g=new THREE.BufferGeometry();const pos=new Float32Array(FPN*3).fill(-50),colA=new Float32Array(FPN*3);g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(colA,3));const pts=new THREE.Points(g,new THREE.PointsMaterial({size:1.1,map:DOT,vertexColors:true,transparent:true,opacity:.95,depthWrite:false,toneMapped:false}));pts.frustumCulled=false;scene.add(pts);return {pts,pos,col:colA,vel:[...Array(FPN)].map(()=>V()),life:new Float32Array(FPN),i:0};})();
const SMOKE=(()=>{const n=220;const g=new THREE.BufferGeometry();const pos=new Float32Array(n*3).fill(-50);g.setAttribute('position',new THREE.BufferAttribute(pos,3));const pts=new THREE.Points(g,new THREE.PointsMaterial({size:2.4,map:DOT,color:0x2e2a28,transparent:true,opacity:.45,depthWrite:false}));pts.frustumCulled=false;scene.add(pts);return {n,pts,pos,vel:[...Array(n)].map(()=>V()),life:new Float32Array(n),i:0};})();
const fireLight=new THREE.PointLight(0xff7a2a,0,18,1.6);scene.add(fireLight);
// one explosion light, always in the scene (adding/removing lights recompiles every material: a big hitch)
const explLight=new THREE.PointLight(0xffb04a,0,45,1.6);scene.add(explLight);
const charM=M(0x1c1a18,{roughness:1});
const FCM=[new THREE.MeshBasicMaterial({color:0xff5a10,transparent:true,opacity:.92,toneMapped:false,depthWrite:false}),new THREE.MeshBasicMaterial({color:0xffb020,transparent:true,opacity:.9,toneMapped:false,depthWrite:false})];
const FCG=new THREE.ConeGeometry(.5,1.6,7,1,true);FCG.translate(0,.8,0);
function fireMesh(f){const g=new THREE.Group();const n=f.kind==='house'?9:f.kind==='tree'?7:f.kind==='car'?5:3;f.cones=[];for(let i=0;i<n;i++){const a=i/n*6.28+rand(-.3,.3),rr=f.r*(i===0?0:rand(.35,.85));const outer=mesh(FCG,FCM[0],Math.cos(a)*rr,0,Math.sin(a)*rr,g,false);const inner=mesh(FCG,FCM[1],0,0,0,outer,false);inner.scale.set(.55,.6,.55);outer.userData.s=rand(.7,1.3)*(f.kind==='grass'||f.kind==='trash'?.8:f.kind==='house'?1.8:1.3);outer.userData.ph=rand(0,6);f.cones.push(outer);}
 if(f.kind==='tree'){g.children.forEach((c2,i)=>{c2.position.y=rand(-1.2,.9);});}if(f.kind==='house'){g.children.forEach(c2=>{c2.position.y=rand(-1.5,.6);});}g.position.set(f.x,f.y,f.z);scene.add(g);f.mesh=g;}
function flammables(){const L=[];for(const t of TREES)if(t.state!=='gone'&&!t.burnt)L.push({x:t.x,z:t.z,y:t.state==='up'?2.6*t.s:.4,t,kind:'tree'});for(const h of HEDGES)if(!h.burnt)L.push({x:(h.x0+h.x1)/2,z:(h.z0+h.z1)/2,y:.6,t:h,kind:'hedge'});
 for(const o of OBJS)if(!o.gone&&!o.burnt&&(o.kind==='trashcan'||o.kind==='lawnchair'||o.kind==='birdhouse'||o.kind==='flamingo'||o.kind==='pizza'))L.push({x:o.pos.x,z:o.pos.z,y:.5,t:o,kind:'trash'});
 for(const c of ALLCARS())if(!c.burnt)L.push({x:c.pos.x,z:c.pos.z,y:1.1,t:c,kind:'car'});for(const h of HOUSES)if(!h.burnt)L.push({x:h.x,z:h.z,y:4.2,t:h,kind:'house'});return L;}
function nearestFlammable(x,z,r){let b=null,bd=r;for(const f of flammables()){const ext=f.kind==='house'?5.5:f.kind==='car'?2.2:f.kind==='hedge'?2:1;const d=Math.hypot(f.x-x,f.z-z)-ext;if(d<bd&&!(f.t&&f.t.burning)){bd=d;b=f;}}return b;}
const FIRELIFE={tree:45,hedge:28,trash:22,car:50,house:75,grass:18};const FIRER={tree:2.2,hedge:2,trash:1,car:2,house:5,grass:1.4};
function ignite(x,z,y,target,kind,byGoose){if(FIRES.length>=16||(target&&(target.burning||target.burnt)))return;const f={x,z,y,int:.25,t:0,life:FIRELIFE[kind]*rand(.85,1.15),r:FIRER[kind],target,kind,spreadT:2,goose:byGoose};if(target)target.burning=f;FIRES.push(f);fireMesh(f);if(kind==='car'&&target&&target.parts){carBlow(target,2,12);for(const n of NPCS)if(dist(n.pos,{x,z})<4)blastNPC(n,x,z,7,`${n.name} stood too close to a burning car`);if(!DRV.car&&!goose.rag&&dist(goose.pos,{x,z})<3){const d=dist(goose.pos,{x,z})||1;gooseRagdoll((goose.pos.x-x)/d*6,5,(goose.pos.z-z)/d*6);}}
 sNoise(V(x,0,z),{len:.8,type:'lowpass',f:700,vol:.5});P.fires++;if(byGoose)qev('fire',{kind});if(byGoose)chaos(30,kind==='car'?'Set a car on fire':kind==='house'?'Set a HOUSE on fire':'Started a fire',V(x,0,z));else chaos(6,'The fire is spreading',V(x,0,z));
 if(FIRES.length>=3)complete('fivealarm');if(!G.firePost){G.firePost=1;setTimeout(()=>post('Westhaven Fire Dept.','We are responding to a fire. Witnesses report a goose holding a tiki torch.'),1500);}}
function charTarget(f){const t=f.target;if(!t)return;t.burnt=true;t.burning=null;if(f.kind==='tree'){t.g.children.forEach((m,i)=>{if(i>0&&m.isMesh)m.material=charM;});}else if(f.kind==='car'){t.g.traverse(m=>{if(m.isMesh&&m.material!==charM)m.material=charM;});carBlow(t,1,6);}else if(f.kind==='house'&&t.merged){const hh=(t.H||3.2)+.4;box(10.4,hh,8.4,charM,t.x,hh/2+.15,t.z);post('Westhaven Fire Dept.','A house fire was contained. The homeowner says, quote, “It was the goose.”');}else if(f.kind==='house'){const seen=new Set();t.g.traverse(m=>{if(m.isMesh&&!seen.has(m.material)){seen.add(m.material);if(m.material.color)m.material.color.multiplyScalar(.22);}});post('Westhaven Fire Dept.','A house fire was contained. The homeowner says, quote, “It was the goose.” We believe them.');}else if(f.kind==='trash'&&t.mesh){t.mesh.traverse(m=>{if(m.isMesh)m.material=charM;});}}
function extinguish(f,amt){f.int-=amt;if(f.int<=0){f.out=true;}}
/* ---------- burning cars explode ----------
   A car on fire gets a 7–12 s fuse. Driving it fast burns the fuse faster, and every collision takes time off
   (a hard enough one sets it off on the spot). Then: flash, boom, every panel and wheel goes, people and the goose get
   thrown, nearby cars take damage and may catch fire, and loose debris gets shoved outward. */
const EXPL=[];
function carFuse(c,f,dt){if(c.exploded||!c.parts)return;if(c.fuse===undefined)c.fuse=rand(7,12);const sp=Math.max(c.v||0,Math.abs(c.sp||0));c.fuse-=dt*(1+sp/11);
 if(c===DRV.car&&c.fuse<4&&!c.fuseWarn){c.fuseWarn=true;toast('<em>It’s going to blow.</em>Get out of the car.','bad');}
 if(c.fuse<=0)carExplode(c,f);}
function carExplode(c,f){if(c.exploded)return;c.exploded=true;const x=c.pos.x,z=c.pos.z;detBoom(x,z);const dg=Math.hypot(goose.pos.x-x,goose.pos.z-z);
 G.shake=Math.max(G.shake||0,1.1*clamp(1-dg/70,.15,1));
 sNoise(c.pos,{len:1.8,type:'lowpass',f:420,vol:1,a:.002});sNoise(c.pos,{len:.45,type:'bandpass',f:1100,q:.8,vol:.7,a:.002});sTone(c.pos,95,28,1.1,'sine',.55);
 const L=explLight;L.position.set(x,2.2,z);L.intensity=30;
 for(let j=0;j<90;j++){const i2=FLAME.i=(FLAME.i+1)%FPN;FLAME.life[i2]=rand(.5,1.1);FLAME.pos[i2*3]=x+rand(-1,1);FLAME.pos[i2*3+1]=rand(.6,1.8);FLAME.pos[i2*3+2]=z+rand(-1,1);const a=rand(0,6.28),s=rand(3,9);FLAME.vel[i2].set(Math.cos(a)*s,rand(3,9),Math.sin(a)*s);FLAME.col[i2*3]=1;FLAME.col[i2*3+1]=rand(.25,.7);FLAME.col[i2*3+2]=rand(0,.1);}
 for(let j=0;j<16;j++){const i3=SMOKE.i=(SMOKE.i+1)%SMOKE.n;SMOKE.life[i3]=rand(3,5);SMOKE.pos[i3*3]=x+rand(-1.5,1.5);SMOKE.pos[i3*3+1]=rand(1,2.5);SMOKE.pos[i3*3+2]=z+rand(-1.5,1.5);SMOKE.vel[i3].set(rand(-1.5,1.5),rand(2,4),rand(-1.5,1.5));}
 // the goose was still in it
 if(DRV.car===c){exitCar();const a=rand(0,6.28);gooseRagdoll(Math.cos(a)*7,8,Math.sin(a)*7);hurtGoose(80,'boom');if(!HP.dead)toast('<em>Boom.</em>You were still in the car.','bad');}
 else if(dg<7&&!goose.rag&&!DRV.car){hurtGoose((7-dg)*13,'boom');const k=(7-dg)*1.4+3;gooseRagdoll((goose.pos.x-x)/(dg||1)*k,4+k*.4,(goose.pos.z-z)/(dg||1)*k);}
 // the car comes apart and hops
 carBlow(c,99,24);for(const p of c.parts)if(!p.off&&p.k==='wheel')partOff(c,p,rand(-4,4),rand(-4,4),24);
 c.stopT=1e9;c.v=0;c.sp=0;if(c.vel)c.vel.set(0,0,0);EXPL.push({c,L,t:0,rx:rand(-.25,.25),rz:rand(-.25,.25)});
 for(const n of NPCS){if(n.active===false)continue;const d=Math.hypot(n.pos.x-x,n.pos.z-z);if(d<8)blastNPC(n,x,z,clamp(15-d*1.5,4,13),`${n.name} got caught in a car explosion`);}
 for(const o of ALLCARS()){if(o===c||o.two||o.exploded)continue;const d=Math.hypot(o.pos.x-x,o.pos.z-z);if(d<7){carDamage(o,(o.pos.x+x)/2,(o.pos.z+z)/2,26-d*2.5,(o.pos.x-x)/(d||1)*6,(o.pos.z-z)/(d||1)*6);if(d<4.5&&!o.burning&&!o.burnt&&Math.random()<.6)ignite(o.pos.x,o.pos.z,1.1,o,'car',false);}}
 for(const d of DEBRIS){if(!d.b)continue;const p=d.m.position,dx=p.x-x,dz=p.z-z,r=Math.hypot(dx,dz);if(r>10)continue;const k=(10-r)*1.3,lv=d.b.linvel();d.b.setLinvel({x:lv.x+dx/(r||1)*k,y:lv.y+k*.8,z:lv.z+dz/(r||1)*k},true);}
 chaos(40,'Blew up a car',c.pos);
 // what's left is a burnt shell; the fire burns on a little longer without a target
 if(f){charTarget(f);f.target=null;f.life=Math.min(f.life,f.t+14);f.int=1;}}
function explUpdate(dt){for(let i=EXPL.length-1;i>=0;i--){const e=EXPL[i];e.t+=dt;const y=Math.max(0,4.2*e.t-6*e.t*e.t);e.c.g.position.y=y;if(y>0){e.c.g.rotation.x=e.rx*y;e.c.g.rotation.z=e.rz*y;}
 if(e===EXPL[EXPL.length-1])e.L.intensity=30*Math.exp(-5*e.t);if(e.t>1.4){if(EXPL.length===1)e.L.intensity=0;tiltCar(e.c);EXPL.splice(i,1);}}}
function fireUpdate(dt){let near=null,nd=1e9;explUpdate(dt);
 for(let i=FIRES.length-1;i>=0;i--){const f=FIRES[i];f.t+=dt;if(f.target&&f.target.pos){f.x=f.target.pos.x;f.z=f.target.pos.z;}if(f.kind==='car'&&f.target&&!f.out)carFuse(f.target,f,dt);
  if(!f.out)f.int=Math.min(1,f.int+dt*.22);
  for(const h of HYD)if(h.on>0&&Math.hypot(h.x-f.x,h.z-f.z)<5)extinguish(f,dt*.25);
  const fade=Math.min(1,(f.life-f.t)/4);f.mesh.position.set(f.x,f.y,f.z);for(const c2 of f.cones){const k=f.int*fade*c2.userData.s*(1+Math.sin(G.t*13+c2.userData.ph)*.18+Math.sin(G.t*29+c2.userData.ph*2)*.08);c2.scale.set(k*.9,k*(1+Math.sin(G.t*9+c2.userData.ph)*.2),k*.9);c2.rotation.y+=dt*2;}
  if(f.out||f.t>f.life){if(!f.out)charTarget(f);else if(f.target)f.target.burning=null;scene.remove(f.mesh);FIRES.splice(i,1);continue;}
  f.spreadT-=dt;if(f.spreadT<=0&&f.int>.6){f.spreadT=2.2;for(const q of flammables()){if(q.t===f.target||(q.t&&q.t.burning))continue;const reach=f.r+FIRER[q.kind]+1.4;if(Math.hypot(q.x-f.x,q.z-f.z)<reach&&Math.random()<.22){ignite(q.x,q.z,q.y,q.t,q.kind,false);break;}}}
  const k=Math.ceil(f.int*(f.kind==='house'?10:f.kind==='tree'?7:4)*dt*60/3);
  for(let j=0;j<k;j++){const i2=FLAME.i=(FLAME.i+1)%FPN;FLAME.life[i2]=rand(.4,.9);const a=rand(0,6.28),rr=Math.sqrt(Math.random())*f.r;FLAME.pos[i2*3]=f.x+Math.cos(a)*rr;FLAME.pos[i2*3+1]=f.y+(f.kind==='tree'?rand(-1,1):rand(-.1,.6));FLAME.pos[i2*3+2]=f.z+Math.sin(a)*rr;FLAME.vel[i2].set(rand(-.3,.3),rand(1.5,3),rand(-.3,.3));const c=Math.random();FLAME.col[i2*3]=1;FLAME.col[i2*3+1]=.18+c*.42;FLAME.col[i2*3+2]=c*.06;}
  if(Math.random()<dt*8*f.int){const i3=SMOKE.i=(SMOKE.i+1)%SMOKE.n;SMOKE.life[i3]=rand(2.5,4);SMOKE.pos[i3*3]=f.x+rand(-.5,.5);SMOKE.pos[i3*3+1]=f.y+1;SMOKE.pos[i3*3+2]=f.z+rand(-.5,.5);SMOKE.vel[i3].set(rand(-.3,.3)+.3,rand(1.2,2),rand(-.3,.3));}
  const dg=Math.hypot(goose.pos.x-f.x,goose.pos.z-f.z);if(dg<nd){nd=dg;near=f;}
  if(dg<f.r+.4&&goose.pos.y<f.y+2.2&&!DRV.car&&!EQ('firehelmet')&&!EQ('rainboots')){const a=Math.atan2(goose.pos.x-f.x,goose.pos.z-f.z);goose.push.set(Math.sin(a)*5,0,Math.cos(a)*5);if(G.t>(goose.burnCD||0)){goose.burnCD=G.t+.45;hurtGoose(8,'fire');}if(G.t>(G.hotCD||0)){G.hotCD=G.t+2;toast('<em>Too hot.</em>Stay back from the fire.','bad');puff(goose.pos,3,0x555555);}}
  for(const n of NPCS){if(n.active===false||n.state==='hurt'||n.state==='slip'||n.role==='fire')continue;if(Math.hypot(n.pos.x-f.x,n.pos.z-f.z)<f.r+4&&G.t>(n.fireCD||0)){n.fireCD=G.t+8;n.sayCD=0;say(n,'fire',true);if(!n.sit&&n.state!=='chase'){n.state='flee';n.stateT=3;}}}}
 for(let i=0;i<FPN;i++){if(FLAME.life[i]<=0)continue;FLAME.life[i]-=dt;const v=FLAME.vel[i];FLAME.pos[i*3]+=v.x*dt;FLAME.pos[i*3+1]+=v.y*dt;FLAME.pos[i*3+2]+=v.z*dt;FLAME.col[i*3+1]*=Math.exp(-2.2*dt);FLAME.col[i*3]*=Math.exp(-.6*dt);if(FLAME.life[i]<=0)FLAME.pos[i*3+1]=-50;}
 FLAME.pts.geometry.attributes.position.needsUpdate=true;FLAME.pts.geometry.attributes.color.needsUpdate=true;
 for(let i=0;i<SMOKE.n;i++){if(SMOKE.life[i]<=0)continue;SMOKE.life[i]-=dt;const v=SMOKE.vel[i];SMOKE.pos[i*3]+=v.x*dt;SMOKE.pos[i*3+1]+=v.y*dt;SMOKE.pos[i*3+2]+=v.z*dt;if(SMOKE.life[i]<=0)SMOKE.pos[i*3+1]=-50;}SMOKE.pts.geometry.attributes.position.needsUpdate=true;
 if(near){fireLight.position.set(near.x,near.y+1.2,near.z);fireLight.intensity=near.int*(2.2+Math.sin(G.t*23)*.4+Math.sin(G.t*7)*.3);}else fireLight.intensity=0;
 if(AC&&near&&nd<30&&G.t>(G.crackT||0)){G.crackT=G.t+rand(.05,.16);sNoise(V(near.x,0,near.z),{len:.06,type:'highpass',f:rand(1500,4000),vol:.12*near.int,a:.002});}}

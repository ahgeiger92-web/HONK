/* ---------- the big update ---------- */
function prisonUpdate(dt){pMarkUpdate();fightUpdate(dt);const P=G.prison;const t=G.time;const per=pPeriod(t);const dh=((t-P.lastT)+24)%24;P.lastT=t;if(dh<2){P.served+=dh;}
 if(per!==P.period){const prev=P.period;P.period=per;if(prev){banner('COUNTY DETENTION',PNAMES[per],PANN[per]);sTone(null,660,660,.18,'sine',.12);setTimeout(()=>sTone(null,520,520,.3,'sine',.12),220);}if(per==='wake'){P.day++;P.foldBread=0;spawnAcorns();}
  for(const a of PR.inmates){a.state='go';const s=spotFor(a,per);if(per==='lockdown'&&dist(a.pos,goose.pos)>14){a.pos.set(PX+s[0],0,PZ+s[1]);a.path=[];}else{planTo(a,s[0],s[1]);a.wait=a.role?rand(0,3):rand(0,per==='lockdown'?6:22);}}}
 if(P.served>=P.sentence&&!P.leaving){P.leaving=true;banner('TIME SERVED','You’re free to go','The guards walk you to the gate.');setTimeout(()=>leavePrison('release'),1500);return;}
 const x=goose.pos.x-PX,z=goose.pos.z-PZ;const area=pArea(x,z);
 // doors
 const lock=per==='lockdown'||P.lockT>0;if(P.lockT>0)P.lockT=Math.max(0,P.lockT-dt/20);
 for(const c of CELLS){const want=lock?0:1;if(c===MYCELL&&P.lockT>0)c.door.want=0;else c.door.want=want;if(c.door.open!==c.door.want){c.door.open=approach(c.door.open,c.door.want,dt*1.2);if(c.door.open===c.door.want)sNoise(pp(c.x,c.front),{len:.4,type:'lowpass',f:500,vol:.35});}
  c.door.g.position.x=PX+c.x+c.door.open*1.3;c.door.c.h=c.door.open>.6?-1:3.4;}
 PR.ygate.open=approach(PR.ygate.open,per==='rec'?1:0,dt);PR.ygate.g.position.x=PX+16+PR.ygate.open*3.8;PR.ygate.c.h=PR.ygate.open>.7?-1:40;
 // laundry truck
 truckUpdate(dt,t);
 // roofs: hide the one you're under
 for(const r of PR.roofs)r.m.visible=!(x>r.x0-.5&&x<r.x1+.5&&z>r.z0-.5&&z<r.z1+.5);
 // searchlights
 const night=t<6.5||t>19;for(const s of PR.search){s.a+=dt*.35;const R=night?26:22;const out=P.escape&&!P.inBin;const cx=s.tx*(out?1.15:.72),cz=s.tz*(out?1.2:.72);s.x=cx+Math.cos(s.a)*R*.6+Math.sin(s.a*.7)*8;s.z=cz+Math.sin(s.a*1.3)*R*.5;if(s.lock>0){s.lock-=dt;s.x+=(goose.pos.x-PX-s.x)*Math.min(1,dt*6);s.z+=(goose.pos.z-PZ-s.z)*Math.min(1,dt*6);}s.m.position.set(PX+s.x,.06,PZ+s.z);s.m.material.opacity=s.lock>0?.55:night?.38:.16;}
 // where is the goose allowed?
 const ok=allowed(per);const inMine=area==='cell'+CELLS.indexOf(MYCELL);let legal=ok.includes(area)||(area.startsWith('cell')&&area!=='cellblock'&&ok.includes('cellblock'))||(inMine&&true)||(area==='court'&&per!=='lockdown');
 if(area==='nomans'||area==='outside'||area==='admin')legal=false;if(P.inBin)legal=true;
 P.capT=Math.max(0,P.capT-dt);P.phoneT=Math.max(0,P.phoneT-dt);if(P.tankFight){P.tankFight.t-=dt;if(P.tankFight.t<=0){P.tankFight=null;P.bread=Math.max(0,P.bread-3);hurtGoose(22,'fight');goose.push.set(Math.sin(PR.tank.rot)*6,0,Math.cos(PR.tank.rot)*6);sayText(PR.tank,'Too slow, fish. I’ll take that bread.',true);}}
 // searchlight spotting
 if(area==='nomans'||area==='outside'){for(const s of PR.search){if(Math.hypot(s.x-x,s.z-z)<3.6&&P.alarm<=0){P.alarm=12;s.lock=7;toast('<em>SPOTTED!</em>The searchlight is on you. The perimeter guards are coming. RUN for the trees.','bad');for(const g of PR.guards)if(g!==PR.warden){g.state='chase';g.alert=g.perim?16:12;}}}}
 if(P.alarm>0){P.alarm-=dt;PR.alarmL.intensity=Math.sin(G.t*10)>0?3:0;if(AC&&G.t>(P.sirT||0)){P.sirT=G.t+.5;sTone(null,P.sirHi?880:660,P.sirHi?660:880,.45,'sawtooth',.05);P.sirHi=!P.sirHi;}}else PR.alarmL.intensity=0;
 // escapes: show the way to the woods
 if(P.escape&&!P.inBin){const thr=P.escape.kind==='tunnel'?76:80;const ex=thr-Math.abs(x),ez=thr-Math.abs(z);const tx=ex<ez?Math.sign(x||1)*(thr+3):x,tz=ex<ez?z:Math.sign(z||1)*(thr+3);
  if(!PR.escBeam){PR.escBeam=cyl(.6,.6,30,new THREE.MeshBasicMaterial({color:0x7fffa0,transparent:true,opacity:.35,depthWrite:false}),0,15,0,scene,10);PR.escBeam.castShadow=false;}PR.escBeam.visible=true;PR.escBeam.position.set(PX+tx,15,PZ+tz);P.escD=Math.max(0,Math.min(ex,ez));}
 else if(PR.escBeam)PR.escBeam.visible=false;
 if(P.escape&&P.escape.kind==='tunnel'&&(Math.abs(x)>76||Math.abs(z)>76)){P.escape=null;escaped('tunnel');return;}
 if(P.inBin){}else if(area==='outside'&&!P.escape){P.escape={kind:'pipe'};}
 if(Math.hypot(x-PR.drain.x,z-PR.drain.z)<1.3&&!PR.soft.m.visible){goose.pos.set(PX+66,0,PZ+30);P.escape={kind:'pipe'};toast('<em>Through the pipe!</em>Now get to the tree line.');}
 if(!P.inBin&&P.escape&&P.escape.kind==='pipe'&&(Math.abs(x)>80||Math.abs(z)>80)){P.escape=null;escaped('pipe');return;}
 if(P.inBin&&!PR.truck.took){goose.pos.set(PX+PR.bin.x,.4,PZ+PR.bin.z);goose.speed=0;goose.sit=true;}
 // actors
 for(const a of PR.actors)actorUpdate(a,dt,per,legal,area);
 PR.cullT=(PR.cullT||0)-dt;if(PR.cullT<=0){PR.cullT=.4;for(const a of PR.actors){const o=a.guard?a.h.g:a.mesh.g;const far=dist(a.pos,camera.position)>55;if(o._far!==far){o._far=far;o.traverse(q=>q.layers.set(far?1:0));}}}
 // gang shakedowns in the yard
 if(per==='rec'&&area==='yard'){for(const k in GANGS){const gg=GANGS[k];if(P.gang===k||P.rep[k]>=0)continue;if(Math.hypot(x-gg.turf[0],z-gg.turf[1])<7){const m=PR.inmates.filter(a=>a.gang===k).sort((p,q)=>dist(p.pos,goose.pos)-dist(q.pos,goose.pos))[0];if(m&&m.state!=='shake'){m.state='shake';m.t=6;sayText(m,'Turf toll, fish!',true);}}}}
 // play dead favor
 if(!P.favor.possums&&goose.sit&&!goose.sleep){const g=nearestGuard();if(g&&dist(g.pos,goose.pos)<5){P.favor.deadT=(P.favor.deadT||0)+dt;if(P.favor.deadT>6){P.favor.possums=1;toast('<em>Convincing.</em>The Possum Posse saw that. Talk to Dead-Eye.');}}else P.favor.deadT=0;}
 // wings tucked, stamina, etc.
 if(goose.pos.y>3.6&&!goose.onCar)goose.vy=Math.min(goose.vy,0);}
function escaped(kind){const P=G.prison;banner('ESCAPED','You did it',kind==='laundry'?'Out the front gate in a pile of towels.':kind==='tunnel'?'Through the tunnel and into the woods.':'Through the drain and into the woods.');sFanfare();P.leaving=true;setTimeout(()=>leavePrison('escape'),1600);}
function truckUpdate(dt,t){const T=PR.truck,P=G.prison;if(!T)return;const c=T.c;const arrive=t>=9.5&&t<10.25;
 if(T.state==='away'&&arrive){T.state='in';T.pos.set(PX+45,0,PZ+110);c.g.visible=true;}
 const tgtIn=pp(46,-17),out=pp(45,115);
 if(T.state==='in'){PR.gate.open=approach(PR.gate.open,1,dt*.5);const d=dist(T.pos,tgtIn);if(d>.5){const a=Math.atan2(tgtIn.x-T.pos.x,tgtIn.z-T.pos.z);T.hd=a;const s=Math.min(6,d);T.pos.x+=Math.sin(a)*s*dt;T.pos.z+=Math.cos(a)*s*dt;}else{T.hd=Math.PI;if(!arrive)T.state='leave';}}
 if(T.state==='leave'){const d=dist(T.pos,out);if(P.inBin&&!T.took){T.took=true;}const a=Math.atan2(out.x-T.pos.x,out.z-T.pos.z);T.hd=a;T.pos.x+=Math.sin(a)*Math.min(7,d)*dt;T.pos.z+=Math.cos(a)*Math.min(7,d)*dt;if(T.took&&T.pos.z-PZ>60){T.took=false;P.inBin=false;escaped('laundry');}if(d<1){T.state='away';c.g.visible=false;}}
 if(T.state!=='in'&&T.state!=='leave')PR.gate.open=approach(PR.gate.open,0,dt*.5);
 PR.gate.m.position.x=PX+45+PR.gate.open*9.5;PR.gate.c.h=PR.gate.open>.8?-1:40;c.g.position.copy(T.pos);c.g.rotation.y=T.hd;c.pos=T.pos;
 if(P.inBin&&T.state==='leave'&&!T.took){T.took=true;}if(P.inBin&&T.took){goose.pos.copy(T.pos).add(V(0,1.2,0));}}
function actorUpdate(a,dt,per,legal,area){const P=G.prison;a.sayCD-=dt;a.t-=dt;let mode='idle';
 if(a.guard){const busy=P.phoneT>0&&a!==PR.warden;const disg=P.capT>0;const gd=dist(a.pos,goose.pos);
  if(busy){if(!a.path.length||a.state!=='gate'){a.state='gate';planTo(a,-20+rand(-3,3),30+rand(-3,3));}aWalk(a,3.6,dt);}
  else if(a.state==='chase'){a.alert-=dt;const vis=!P.inBin;if(vis){a.path=[[goose.pos.x-PX,goose.pos.z-PZ]];aWalk(a,4.5,dt);if(gd<1.1&&!goose.air){caughtInPrison(a,P.escape?'Escape attempt':'Out of bounds');}}if(a.alert<=0||(legal&&P.alarm<=0&&gd>4)){a.state='idle';a.path=[];sayText(a,legal?'Hmph. Stay where you belong.':'Lost him.',true);}if(a.sayCD<=0&&Math.random()<dt*.6){sayText(a,pick(['STOP RIGHT THERE!','Inmate! Freeze!','Get back here, goose!']));}}
  else if(a.state==='inspect'){a.alert-=dt;a.path=[[MYCELL.x,-39]];aWalk(a,2.4,dt);if(a.alert<=0)a.state='idle';}
  else{if(!legal&&!disg&&gd<13&&!goose.hidden){a.state='chase';a.alert=8;sayText(a,'HEY! Where do you think you’re going?!',true);}
   else if(a.wait>0){a.wait-=dt;a.spd=0;}else{if(!a.path.length){a.pi=(a.pi+1)%a.patrol.length;const p=a.patrol[a.pi];planTo(a,p[0],p[1]);}if(aWalk(a,1.3,dt))a.wait=rand(2,5);}}
  a.h.g.position.set(a.pos.x,Math.max(0,surfaceY(a.pos.x,a.pos.z,.1)),a.pos.z);a.h.g.rotation.y=a.rot;animHuman(a.h,dt,a.spd>.2?'walk':'idle',a.spd,G.t);return;}
 // inmates
 if(a.fight){fightActor(a,dt);}
 else if(a.state==='shake'){const gd=dist(a.pos,goose.pos);a.path=[[goose.pos.x-PX,goose.pos.z-PZ]];aWalk(a,3.4,dt);
  if(P.gang){const mine=PR.inmates.find(b=>b.gang===P.gang&&dist(b.pos,a.pos)<6);if(mine){a.state='go';const s=spotFor(a,per);planTo(a,s[0],s[1]);sayText(mine,'Back off. The goose is with us.',true);puff(a.pos,4,0xa8906a);}}
  if(gd<1.2&&a.state==='shake'){if(P.bread>=1&&FIGHT.a){P.bread-=1;sayText(a,'That’s the turf toll. Now scram.',true);a.state='go';const s=spotFor(a,per);planTo(a,s[0],s[1]);}else fightStart(a,'toll');}if(a.t<=0){a.state='go';const s=spotFor(a,per);planTo(a,s[0],s[1]);}}
 else if(a===PR.tank&&per==='rec'&&P.tank===0&&!P.tankFight&&!DLG){const gd=dist(a.pos,goose.pos);if(area==='yard'&&gd<14){a.path=[[goose.pos.x-PX,goose.pos.z-PZ]];aWalk(a,2.6,dt);if(gd<2.2){a.spd=0;tankTalk(a);}}else if(aWalk(a,1.2,dt)){a.wait=rand(2,5);}}
 else{if(a.wait>0){a.wait-=dt;a.spd=0;}else if(aWalk(a,(a===PR.moses?1.1:a.path.length>1?2.8:1.5)*(a.pace||1),dt)){if(per!=='lockdown'&&per!=='wake'&&!['breakfast','lunch','dinner'].includes(per)&&Math.random()<.5){const s=spotFor(a,per);planTo(a,s[0],s[1]);a.wait=rand(3,9);}else a.wait=rand(5,12);}}
 if(a.sayCD<=0&&dist(a.pos,goose.pos)<5&&Math.random()<dt*.15)sayText(a,pick(a.lines));
 // look at the goose when close
 const gd=dist(a.pos,goose.pos);if(gd<4&&a.spd<.1)a.rot+=clamp(angD(a.rot,Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z)),-3*dt,3*dt);
 const m=a.mesh;m.g.position.set(a.pos.x,Math.max(0,surfaceY(a.pos.x,a.pos.z,.1)),a.pos.z);m.g.rotation.y=a.rot;const sw=Math.sin(G.t*a.spd*7)*.6*Math.min(1,a.spd);m.legs.forEach((l,i)=>l.rotation.x=(i%2?sw:-sw)*(m.legs.length===2?1:(i<2?1:-1)));m.g.position.y+=Math.abs(Math.sin(G.t*a.spd*7))*.04*Math.min(1,a.spd);m.head.rotation.x=a.spd<.1&&per.match(/fast|lunch|dinner/)?.3+Math.sin(G.t*3+a.cell)*.15:0;fightPose(a);}
function spawnAcorns(){for(const o of PR.acorns)if(!o.gone&&!o.heldBy){o.gone=true;o.mesh.visible=false;}PR.acorns=PR.acorns.filter(o=>!o.gone);for(let i=PR.acorns.length;i<5;i++){const a=rand(0,6.28),r=rand(1.2,3.2);const o=addObj('acorn','Acorn',PX-1+Math.cos(a)*r,0,PZ+3+Math.sin(a)*r,'none',{});PR.acorns.push(o);}}
function prisonHud(){const P=G.prison;const left=Math.max(0,P.sentence-P.served);$('lvname').textContent='INMATE · '+(P.gang?GANGS[P.gang].name:'New fish');pips.forEach(p=>p.className='pip');$('mbar').firstChild.style.width=clamp(P.served/P.sentence*100,0,100)+'%';
 const per=P.period||pPeriod(G.time);const inv=Object.entries(P.inv).filter(([k,v])=>v>0).map(([k])=>PRSHOP.find(s=>s[0]===k)[1]).join(', ');
 $('status').textContent=P.escape&&!P.inBin?`ESCAPE! Run for the trees (green beam): ${Math.ceil(P.escD||0)} m${P.alarm>0?' · YOU’VE BEEN SPOTTED':''}`:`${PNAMES[per]} · Bread: ${P.bread} · ${Math.floor(left)}h ${Math.round((left%1)*60)}m left`+(inv?` · Have: ${inv}`:'')+(P.dig>0&&P.dig<100?` · Tunnel ${Math.round(P.dig)}%`:'')+(P.capT>0?' · Disguised':'')+(P.inBin?' · Hiding in the laundry bin':'');
 $('day').textContent='COUNTY DETENTION · '+PNAMES[per];}

function prisonPrompt(){const P=G.prison,x=goose.pos.x-PX,z=goose.pos.z-PZ;if(P.inBin)return '<span class="kbd">V</span> Climb out of the laundry bin';
 const a=talkTarget();if(a)return `<span class="kbd">T</span> Talk to ${esc(a.name)}`;
 if(Math.abs(x-(MYCELL.x+.9))<1.3&&z<-44.4&&z>-46)return P.inv.spoon?(P.dig>=100?'<span class="kbd">Click</span> Crawl into the tunnel':'<span class="kbd">Click</span> Dig behind the poster'):'The wall behind the poster sounds hollow…';
 if(prisonInBed()&&!goose.sit)return 'Your bunk. <span class="kbd">Z</span> sleep (time passes faster)';
 if(Math.hypot(x-PR.bin.x,z-PR.bin.z)<2)return '<span class="kbd">V</span> Hide in the laundry bin';
 if(P.period==='work'&&PR.fold.some(f=>Math.hypot(f.x-x,f.z-z)<2.2))return '<span class="kbd">Click</span> Fold laundry (bread every 6)';
 if(Math.abs(x-40)<1.6&&z>20&&z<28&&PR.soft.c.h>0)return P.inv.cutters?'<span class="kbd">Click</span> Cut the fence':'This section of fence is rusty…';
 if(Math.hypot(x-PR.drain.x,z-PR.drain.z)<3)return 'The drain pipe. Squeeze through!';return null;}
function drawPrisonMap(){const W=380,c=W/2,k=G.bigMap?2.4:3.4;mg.clearRect(0,0,W,W);mg.save();mg.beginPath();mg.arc(c,c,c,0,7);mg.clip();mg.fillStyle='#3a4a2a';mg.fillRect(0,0,W,W);
 const gx=goose.pos.x-PX,gz=goose.pos.z-PZ;mg.drawImage(PR.mapBase,300+gx*4-c/k*4,300+gz*4-c/k*4,W/k*4,W/k*4,0,0,W,W);const P2=(x,z)=>[c+(x-goose.pos.x)*k,c+(z-goose.pos.z)*k];
 for(const s of PR.search){const [px,pz]=P2(PX+s.x,PZ+s.z);mg.fillStyle='rgba(255,246,208,.35)';mg.beginPath();mg.arc(px,pz,3.4*k,0,7);mg.fill();}
 const sc=G.bigMap?.55:1;for(const a of PR.actors){if(PR_HELP.has(a)||a.leader)continue;const [px,pz]=P2(a.pos.x,a.pos.z);mg.fillStyle=a.guard?'#e74c3c':a.gang?'#'+GANGS[a.gang].col.toString(16).padStart(6,'0'):'#d8d2c6';mg.beginPath();mg.arc(px,pz,(a.guard?5:3.5)*sc,0,7);mg.fill();}
 for(const a of PR.actors){let b=PR_HELP.get(a);if(!b&&a.leader)b=['★','#'+GANGS[a.gang].col.toString(16).padStart(6,'0')];if(!b)continue;const [px,pz]=P2(a.pos.x,a.pos.z);mapBadge(px,pz,b[0],b[1]);}
 mg.save();mg.translate(c,c);mg.rotate(-goose.h+Math.PI);mg.fillStyle='#ff8a1f';mg.beginPath();mg.moveTo(0,-9);mg.lineTo(6,6);mg.lineTo(-6,6);mg.fill();mg.restore();mg.restore();}

let PR_HELP=new Map();function prHelpers(){PR_HELP=new Map([[PR.weasel,['$','#f2c230']],[PR.moses,['?','#2ec4b6']],[PR.hoot,['§','#9b59b6']],[PR.chef,['B','#e67e22']],[PR.tank,['!','#c0392b']],[PR.polly,['!','#c0392b']]]);}
function mapBadge(px,pz,ch,colr){const r=G.bigMap?8:11;mg.fillStyle=colr;mg.strokeStyle='#111';mg.lineWidth=2.5;mg.beginPath();mg.arc(px,pz,r,0,7);mg.fill();mg.stroke();mg.fillStyle='#fff';mg.font=`900 ${r*1.35|0}px Inter, Arial`;mg.textAlign='center';mg.textBaseline='middle';mg.fillText(ch,px,pz+1);mg.textBaseline='alphabetic';}

/* =====================================================================
   MONEY, SHOPS, INTERIORS, THE NEST, WILDLIFE, SIDE QUESTS, THE LAWYER
   ===================================================================== */
if(SAVE.bread===undefined)SAVE.bread=0;if(!SAVE.q)SAVE.q={};if(SAVE.nest===undefined)SAVE.nest=0;if(SAVE.convictions===undefined)SAVE.convictions=0;if(!SAVE.broken)SAVE.broken={};
const VALUE={tv:45,trophy:38,goldfish:12,cake:9,jewelry:70,painting:55,toaster:14,vase:22,goldbar:150,teddy:7,laptop:28,gnome:9,flamingo:7,mic:16,megaphone:14,chainsaw:32,toolbox:18,wrench:6,skateboard:12,rubberduck:3,dumbbell:8,birdhouse:6,lawnchair:5,mailbag:20,clipboard:2,wateringcan:4,rake:4,frisbee:3,ball:3,conductor:20,hat:10,torch:6,paintcan:5,roadsign:11,basket:4};
function addBread(n,why,quiet){n=Math.round(n);if(!n)return;SAVE.bread=Math.max(0,SAVE.bread+n);persist();const w=$('wallet');if(w){w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');}if(!quiet&&n>0)toast(`<em>+${n} bread</em>${esc(why||'')}`);if(n>0)sTone(null,880,1320,.08,'triangle',.08);}
function spend(n){n=Math.round(n*(EQ('pocketsquare')?.85:1)*priceMul());if(SAVE.bread<n){toast(`<em>Not enough bread.</em>You need ${n}. You have ${SAVE.bread}.`,'bad');return false;}SAVE.bread-=n;persist();sTone(null,520,390,.12,'square',.08);return true;}
const priceOf=n=>Math.round(n*(EQ('pocketsquare')?.85:1)*priceMul());
/* ---------- bread pickups around town ---------- */
const LOAVES=[];{const lm=M(0xd9a25a,{roughness:.6}),cr=M(0xf0d0a0,{roughness:.8});let n=0;
 for(let i=0;i<900&&n<45;i++){const x=rand(-EDGE_X+6,EDGE_X-6),z=rand(-EDGE_Z+6,EDGE_Z-6);if(onRoad(x,z)||occupied(x,z,1)||inPond(x,z,2)||CL.some(c=>x>c.x0-1&&x<c.x1+1&&z>c.z0-1&&z<c.z1+1))continue;
  const g=new THREE.Group();const b=sph(.22,lm,0,0,0,g,12,8);b.scale.set(1.5,.75,.85);for(let k=-1;k<=1;k++){const s=box(.05,.03,.3,cr,k*.16,.14,0,g);s.rotation.y=.4;}mergeKids(g);g.position.set(x,.45,z);scene.add(g);
  const glow=mesh(new THREE.CircleGeometry(.6,16),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.35,depthWrite:false}),x,.03,z,scene,false);glow.rotation.x=-Math.PI/2;LOAVES.push({g,glow,x,z,taken:false});n++;}}
/* ---------- the nest, upgraded by Bev ---------- */
const NESTTIERS=[['Pile of Twigs',0,'It’s a start.'],['Twig Deluxe',40,'Sleep 2× faster. Fluffier. Smells like a pond.'],['Pond-View Estate',120,'A fence, a mailbox, a welcome mat. +5 bread a day. Menace cools off twice as fast while you sit in it.'],['The Nest-tate',320,'Hot tub (pond water), string lights, a flamingo. +15 bread a day.'],['Nest Mansion™',800,'Gold-plated. Satellite dish. A tiny fountain. +40 bread a day. Neighbors are furious.']];
const NESTG=[null,new THREE.Group(),new THREE.Group(),new THREE.Group(),new THREE.Group()];
{const N=NEST;for(let i=1;i<5;i++){NESTG[i].position.set(N.x,0,N.z);scene.add(NESTG[i]);NESTG[i].visible=false;}
 {const g=NESTG[1];const r=mesh(new THREE.TorusGeometry(.75,.24,10,24),M(0x9a7a4e,{roughness:1}),0,.2,0,g);r.rotation.x=-Math.PI/2;r.scale.z=.6;for(let i=0;i<10;i++){const f=sph(.12,M(0xf6f2ea,{roughness:1}),Math.cos(i*.63)*.55,.34,Math.sin(i*.63)*.55,g,8,6);}}
 {const g=NESTG[2];const fm=M(0xf4f1ea,{roughness:.8});for(let i=0;i<14;i++){const a=i/14*Math.PI*2;if(a>2.6&&a<3.7)continue;box(.08,.6,.08,fm,Math.cos(a)*2.4,.3,Math.sin(a)*2.4,g);}const rail=mesh(new THREE.TorusGeometry(2.4,.03,4,40),fm,0,.5,0,g);rail.rotation.x=Math.PI/2;
  box(1,.02,.6,M(0xb84a3a,{roughness:1}),-2.9,.02,0,g);}
 {const g=NESTG[3];const tub=cyl(.9,.8,.5,M(0xe9e3d6,{roughness:.3}),-3.6,.25,2.2,g,18);const w=cyl(.82,.82,.04,M(0x4aa8d8,{roughness:.05,metalness:.2}),-3.6,.46,2.2,g,18);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;sph(.06,new THREE.MeshStandardMaterial({color:col([0xff6b6b,0xffd93d,0x6bcBff,0x8fe07a][i%4]),emissive:col([0xff6b6b,0xffd93d,0x6bcbff,0x8fe07a][i%4]),emissiveIntensity:.8}),Math.cos(a)*2.5,.9+Math.sin(i)*.05,Math.sin(a)*2.5,g,6,6);}
  const fl=new THREE.Group();fl.position.set(-3.6,0,-2.2);g.add(fl);cyl(.015,.015,.6,M(0x222222),0,.3,0,fl,5);const fb=sph(.16,M(0xf08aa8),0,.72,0,fl,10,8);fb.scale.set(1,.8,1.4);cyl(.03,.03,.3,M(0xf08aa8),0,.92,.15,fl,6);}
 {const g=NESTG[4];const gold=M(0xd4a62a,{metalness:1,roughness:.25});const r=mesh(new THREE.TorusGeometry(.8,.26,12,28),gold,0,.22,0,g);r.rotation.x=-Math.PI/2;r.scale.z=.6;
  cyl(.05,.05,1.6,M(0x888888,{metalness:.7}),-1.2,.8,-3.2,g,8);const dish=mesh(new THREE.SphereGeometry(.5,16,8,0,Math.PI*2,0,Math.PI/3),M(0xe8e8e8,{metalness:.5}),-1.2,1.7,-3.2,g);dish.rotation.x=-1.1;
  cyl(.5,.6,.3,M(0xd8d2c6),-4.8,.15,0,g,16);cyl(.08,.08,.6,M(0xd8d2c6),-4.8,.6,0,g,8);cyl(.25,.2,.12,M(0xd8d2c6),-4.8,.95,0,g,12);}}
function nestApply(){for(let i=1;i<5;i++)NESTG[i].visible=SAVE.nest>=i&&(i===SAVE.nest||i===2||i===3&&SAVE.nest>3);}
nestApply();
function nestIncome(){return [0,0,5,15,40][SAVE.nest];}
/* ---------- clothing for sale ---------- */
const SHOPWEAR=[['robbermask',15],['snorkel',60],['pocketsquare',80],['visor',90],['bikehelmet',70],['drivegloves',110],['fannypack',140],['rainboots',100],['tuxedo',220],['skates',150],['propeller',260],['jetpack',480],['crown',900]];

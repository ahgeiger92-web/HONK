/* ---------- goose actions ---------- */
function fwd(){return {x:Math.sin(goose.h),z:Math.cos(goose.h)};}
const billW=V();
function billTip(){GZ.g.updateMatrixWorld(true);if(GLB.ok)return billW.setFromMatrixPosition(GLB.billA.matrixWorld);return billW.set(0,-.01,.2).applyMatrix4(GZ.head.matrixWorld);}
function standUp(){goose.sit=false;goose.sleep=false;}
function doHonk(power){cmHonk();storyHonk();sqHonk();placesHonk();detHonk(power);crewSee('honk');if(G.prison)prisonHonk();else{shiftHonk();const R0=([0,13,22,24,45][power]||13)*modv('honk')*fogMuffle()*(1-.4*(DET.hoarse||0));qev('honk',{npcs:NPCS.filter(n=>n.active!==false&&dist(n.pos,goose.pos)<R0*.7)});const sc0=WILD.filter(a=>a.amb&&a.flee<=0&&dist(a.pos,goose.pos)<R0*.6).length;wildScare(R0*.6);if(sc0)qev('scare',{n:sc0});wakeHome();}standUp();const mega=goose.holding&&goose.holding.kind==='megaphone';if(mega)power=4;goose.honkT=power>1?.75:.32;if(mega)sMega();else sHonk(power>1?.6:.22,power>1?.7:.55);
 if(DUNCAN.follow)setTimeout(()=>{if(!playFile('quack',DUNCAN.pos,.9))sTone(DUNCAN.pos,520,380,.14,'square',.12);},300);
 const now=G.t;G.honks=G.honks.filter(t=>now-t<1.8);G.honks.push(now);if(G.honks.length>=4&&G.rapidCD<=0){power=3;G.rapidCD=5;chaos(6,'Rapid-fire honking',goose.pos);}
 const R=[0,13,22,24,45][power]*modv('honk')*(EQ('viking')?1.5:1)*(EQ('tattoo')?1.25:1)*(LF.hunger<15?.5:1)*(G.attn||1);if(LF.hunger<15&&power===1&&G.t>(G.wheezeT||0)){G.wheezeT=G.t+15;toast('<em>Weak honk.</em>You haven’t eaten.');}let near=0,megaN=0;
 for(const n of NPCS){if(n.active===false)continue;const d=dist(n.pos,goose.pos);if(d<R){hear(n,power,d);if(power===4)megaN++;if(power===4&&d<3)blastNPC(n,goose.pos.x,goose.pos.z,5,`Honked ${n.name} clean off their feet`);if(d<7){near++;if(!SAVE.done.includes('honk')||true){if(P.honkSet.size===0)P.honkT=G.t;P.honkSet.add(n.id);}}}}
 for(const c of cars){if(dist(c.pos,goose.pos)<9&&c.v<3&&c.hornCD<=0){c.hornCD=2;setTimeout(()=>sHorn(c.pos),300);}}
 if(dist(DOG.pos,goose.pos)<R*.85)provokeDog();
 for(const b of BIRDS)if(dist(b.pos,goose.pos)<R)scare(b);
 for(const d of DUCKS)d.flee=3;
 disrupt();duetHonk();if(EQ('conductor'))for(const c of cars)if(dist(c.pos,goose.pos)<20)c.stopT=5;
 if(power===4){P.megaBest=Math.max(P.megaBest,megaN);for(const c of cars)if(dist(c.pos,goose.pos)<35&&c.hornCD<=0){c.hornCD=2;setTimeout(()=>sHorn(c.pos),rand(200,900));}if(megaN>=6)complete('megaphone');chaos(4+megaN*2,`MEGA-HONKED ${megaN} ${megaN===1?'person':'people'}`,goose.pos);}
 else if(near)chaos(power*2+near,near>1?`Honked at ${near} people`:'Honked at someone',goose.pos);
 if(goose.inStore)chaos(2,'Honked inside the grocery store',goose.pos);
 if(P.honkSet.size>=5&&G.t-P.honkT<=120)complete('honk');}
function doHiss(){standUp();goose.hissT=.9;sHiss();if((G.prison||INSIDE===CLUB||ringFoe()||(FIGHT.a&&FIGHT.a.town))&&fightHiss())return;let any=false;disrupt();
 for(const n of NPCS){if(n.active===false)continue;const d=dist(n.pos,goose.pos);if(d<4.5*(EQ('gangband')?2:1)){any=true;if(n.role==='guard'||n.role==='animal'){say(n,'hiss')||say(n,'annoyed');n.annoy+=1;}else if(n.role==='teen'){startFilm(n);}else if(n.sit){say(n,'annoyed');n.annoy+=1.5;}else{n.state='flee';n.stateT=2.5;sayText(n,pick(['Nope. Nope nope nope.','Whoa! Okay! Okay!','It hissed at me!']));n.annoy+=1;}}}
 if(dist(DOG.pos,goose.pos)<7)provokeDog();for(const b of BIRDS)if(dist(b.pos,goose.pos)<6)scare(b);
 if(any)chaos(3,'Hissed at a resident',goose.pos);}
function flap(){if(GYM.on){gymFlap();return;}if(has('coma')&&!goose.swim){if(G.t>(G.comaMsg||0)){G.comaMsg=G.t+4;toast('<em>Too full to fly.</em>Give it a minute.','bad');}return;}if(BENCH)return;standUp();if(G.prison&&(goose.air||goose.swim))return;if(!goose.air&&!goose.swim){goose.pos.y=Math.max(goose.pos.y,surfaceY(goose.pos.x,goose.pos.z,goose.pos.y+.3));goose.vy=4.3*modv('flap');goose.air=true;goose.flaps=1;goose.flapT=.5;sFlap();}else if(goose.air&&(goose.flaps<2||goose.stam>=12)){if(goose.flaps>=2){goose.stam-=12;goose.vy=Math.max(goose.vy,3.3*modv('flap'));}else goose.vy=Math.max(goose.vy,3.6*modv('flap'));goose.flaps++;goose.flapT=.5;sFlap();}else if(goose.swim){goose.flapT=.6;sFlap();ripple(goose.pos.x,goose.pos.z,1.4);sSplash(goose.pos);}}
function wingsDisplay(){if(G.t<(G.wingCD||0))return;G.wingCD=G.t+1.2;disrupt();goose.flapT=Math.max(goose.flapT,.15);sFlap();let any=0;
 for(const n of NPCS){if(n.active===false||n.role==='animal'||n.state==='slip')continue;if(dist(n.pos,goose.pos)<4.5){any++;n.annoy+=.6;say(n,'wings');if(!n.sit&&n.state!=='chase'){n.state='flee';n.stateT=1.6;}}}
 for(const b of BIRDS)if(dist(b.pos,goose.pos)<7)scare(b);if(dist(DOG.pos,goose.pos)<5)provokeDog();if(any)chaos(2+any,'Spread your wings menacingly',goose.pos);}
function friendInteract(){if(G.prison){prisonTalk();return;}if(qDeliverNear())return;if(sbPre())return;if(moneyTalk())return;if(lifeTalk())return;if(townTalk())return;if(sbTalk())return;let b=null,bd=2.8;for(const f of FRIENDS){const d=dist(f.pos,goose.pos);if(d<bd){bd=d;b=f;}}
 if(biscuitNear()&&dist(DOG.pos,goose.pos)<bd){biscuitToggle();return;}
 if(b===SHELDON&&SAVE.met.crew_turtle&&storyTalk('turtle'))return;
 if(b&&!G.crewSkip&&SAVE.met['crew_'+b.id]&&qWants(b)){giverTalk(b);return;}
 if(b&&!b.follow&&crewMeet(b,b.id,on=>{if(!on)return;const used=FRIENDS.filter(f=>f.follow).map(f=>f.slot);b.slot=[0,1,2].find(s=>!used.includes(s));b.follow=true;toast(`<em>Friend</em>${esc(b.name)} is hanging out with you.`);}))return;
 if(!b){if(FRANK.active!==false&&dist(FRANK.pos,goose.pos)<2.6)frankTalk();return;}b.follow=!b.follow;if(b===DUNCAN)playFile('quack',b.pos,.9);
 if(b.follow){const used=FRIENDS.filter(f=>f.follow&&f!==b).map(f=>f.slot);b.slot=[0,1,2].find(s=>!used.includes(s));sayText(b,SAVE.met['crew_'+b.id]&&Math.random()<.6?pick(CREWTX[b.id].again):b.join,true);toast(`<em>Friend</em>${esc(b.name)} is hanging out with you.`);sTone(null,600,900,.12,'sine',.15);}
 else{sayText(b,b.stay,true);b.carryObj=null;}}
function frankTalk(){const m=MISSIONS.find(m=>!SAVE.done.includes(m.id));sayText(FRANK,m?HINTS[m.id]||'Mm.':'Nothing left to teach you. There you go again.',true);
 if(G.frankGift!==G.day){G.frankGift=G.day;const f=fwd();setTimeout(()=>{addObj('roll','Dinner roll',goose.pos.x-f.x*.2+.3,0,goose.pos.z-f.z*.2,'none',{food:true}).rest=false;sayText(FRANK,'Here. Stale. Like me.',true);},2200);}}
function friendsUpdate(dt){let n=0;for(const f of FRIENDS){f.sayCD-=dt;f.cd-=dt;let tx,tz,sp=f.speed;
  if(f.carryObj&&f.carryObj.heldBy!==f)f.carryObj=null;
  if(f.carryObj){tx=NEST.x;tz=NEST.z;sp*=1.3;if(Math.hypot(f.pos.x-NEST.x,f.pos.z-NEST.z)<1.3){const o=f.carryObj;o.heldBy=null;o.rest=false;o.vel.set(0,1,0);f.carryObj=null;sayText(f,'*adds it to the pile*',true);}}
  else if(f.follow){n++;const inNest=goose.sit&&Math.hypot(goose.pos.x-NEST.x,goose.pos.z-NEST.z)<2;
   if(inNest){const a=f.slot*2.1+1;tx=NEST.x+Math.cos(a)*1.4;tz=NEST.z+Math.sin(a)*1.4;}else{const ang=goose.h+Math.PI+[-.7,.7,0][f.slot];const r=1.5+f.slot*.45;tx=goose.pos.x+Math.sin(ang)*r;tz=goose.pos.z+Math.cos(ang)*r;}
   if(f===DUNCAN&&DALE.active&&DALE.cmode==='hunt'&&!inStore(goose.pos.x,goose.pos.z)){const dx=DALE.pos.x-goose.pos.x,dz=DALE.pos.z-goose.pos.z,dl=Math.hypot(dx,dz)||1;tx=goose.pos.x+dx/dl*2.6;tz=goose.pos.z+dz/dl*2.6;sp*=1.4;if(f.sayCD<=0)sayText(f,pick(['*heroic quack*','*stands his ground*','*QUACK QUACK*']),true);}
   const d=Math.hypot(tx-f.pos.x,tz-f.pos.z);if(d>45){f.pos.set(tx,0,tz);}if(d>4)sp*=1.8;if(d<.6)tx=f.pos.x,tz=f.pos.z;}
  else{f.wt-=dt;if(f.wt<=0||!f.wp){f.wt=rand(3,8);const a=rand(0,6.28),r=rand(0,f.id==='duck'?3:2);f.wp={x:f.home.x+Math.cos(a)*r,z:f.home.z+Math.sin(a)*r};}tx=f.wp.x;tz=f.wp.z;sp*=.45;}
  walk(f,tx,tz,sp,dt);if(f.spd<.05&&f.follow&&!f.carryObj)face(f,goose.pos.x,goose.pos.z,dt);
  f.swim=inPond(f.pos.x,f.pos.z,.95);f.pos.y=f.swim?wY(f.pos.x,f.pos.z)+(f.id==='duck'?-.14:-.22):groundY(f.pos.x,f.pos.z)>0?.1:0;
  f.ph+=dt*f.spd*(f.id==='turtle'?5:9);f.m.legs.forEach((l,j)=>l.rotation.x=Math.sin(f.ph+(j%2?Math.PI:0)+(j>1?Math.PI/2:0))*.6*clamp(f.spd,0,1));
  if(f.m.tail)f.m.tail.rotation.z=Math.sin(G.t*3)*.3;if(f.id==='duck'&&f.swim&&f.spd>.2&&Math.random()<dt*2)ripple(f.pos.x,f.pos.z,.5);
  f.m.g.position.copy(f.pos);f.m.g.rotation.y=f.rot;
  if(f.follow&&!f.carryObj&&f.cd<=0&&f===ROCCO){const can=OBJS.find(o=>o.kind==='trashcan'&&!o.tipped&&dist(o.pos,f.pos)<4.5);
   if(can){tipCan(can,f.rot);sayText(f,'*rummages through the trash*',true);f.cd=10;}
   else{const v=NPCS.find(q=>q.active!==false&&q.carry&&q.state!=='slip'&&dist(q.pos,f.pos)<3.5);if(v){const o=v.carry;v.carry=null;o.heldBy=f;f.carryObj=o;say(v,'rocco',true);sayText(f,`*yoinks ${o.name}*`,true);chaos(8,`Rocco stole ${o.name}`,f.pos);f.cd=12;}}}
  if(f===SHELDON&&f.follow)for(const q of NPCS){if(q.active!==false&&(q.state==='chase'||q.state==='hunt'&&q.cmode==='hunt')&&q.state!=='slip'&&dist(q.pos,f.pos)<.65)slip(q,null);}
 }
 P.gang=n;if(n>=3)complete('gang');}
function toggleSit(){if(!G.prison&&!DRV.car&&lifeSit())return;if(goose.air||goose.swim)return;if(goose.sit){standUp();return;}goose.sit=true;goose.sleepT=0;}
function grabTarget(){const f=fwd(),tip={y:goose.pos.y+(goose.crouch?.75:.98)};const px=goose.pos.x+f.x*.55,pz=goose.pos.z+f.z*.55;let best=null,bd=1e9;
 for(const o of OBJS){if(o.gone||o.heldBy===goose||o.tipped&&o.kind!=='paintcan'||(o.heldBy&&o.heldBy.active===false))continue;const d=Math.hypot(o.pos.x-px,o.pos.z-pz)-o.r;if(d>(EQ('monocle')?1.15:.75))continue;if(o.pos.y>tip.y+.35||o.pos.y+o.h<goose.pos.y-.3)continue;if(d<bd){bd=d;best=o;}}return best;}
function grabDrop(){standUp();if(goose.holding){dropHeld(true);return;}const o=grabTarget();if(!o){goose.peckT=.25;return;}
 if(o.mass>(EQ('backpack')?5.5:2)){toast(o.kind==='trashcan'?'<em>Too heavy.</em>Try sprinting into it.':'<em>Too heavy.</em>','bad');goose.peckT=.25;return;}
 const prev=o.heldBy;if(prev&&prev.carry===o){prev.carry=null;}if(prev&&prev.isFriend)prev.carryObj=null;if(prev===DOG){DOG.carryObj=null;DOG.state='return';}o.worn=false;o.heldBy=goose;if(o.tipped){o.tipped=false;o.tip=0;}o.rest=false;goose.holding=o;if(o.qid)sqGrab(o);sPop();goose.peckT=.2;
 const owner=NPCS.find(n=>n.id===o.owner);
 if(o.product&&goose.inStore)o.fromStore=true;
 if(owner){if(prev===owner||!o.stolenOnce||dist(o.pos,o.home)<1.5){o.stolenOnce=true;const near=dist(owner.pos,goose.pos)<20&&!(owner.distractT>0);chaos(o.headOf?14:o.deco?9:o.food?8:6,`Stole ${o.name}`,goose.pos);
  owner.enc++;if((near||prev===owner)&&!(owner.id==='hank'&&EQ('vest'))){startChase(owner,'retrieve',o);say(owner,'stolen',true);crewSee('steal');}else if(owner.id==='hank'&&near)sayText(owner,'Oh, you with the crew? Go ahead, kid. Not the plastic stuff.',true);
  if(o.kind==='chainsaw')playFile('chainsaw_rev',goose.pos,.9);if(o.kind==='clipboard'&&G.meeting)adjourn();if(o.kind==='burrito'){P.burritoSeen=false;}if(o.kind==='wafers')post('Father Patrick',"To whoever took the communion bread: I forgive you. Return it anyway.");if(o.kind==='mic')post('T-Bone Henderson','Show’s on hold. A goose took the mic. Honestly? Respect.');
  if(o.kind==='mailbag')post('Rosa (USPS)','If your mail is late today, it is because a goose has it.');if(o.kind==='chainsaw')post('Dennis Kowalski','Has anyone seen my chainsaw. Not a cordless one. I would never own a cordless one.');
  if(o.headOf)post('Gary Pritchard','If anyone finds a black cap: it was taken by a goose. I have footage. Somewhere.');
  if(o.deco&&!G.gnomePost){G.gnomePost=true;post('Marlene Whitaker','Has anyone seen Gerald? He is a garden gnome. A goose took him. Earl says to stop posting.');}}}
 else chaos(1,null);}
function dropHeld(gentle){const o=goose.holding;if(!o)return;o.worn=false;goose.holding=null;o.heldBy=null;o.rest=false;const f=fwd();o.vel.set(f.x*goose.speed*.8,gentle?.5:2,f.z*goose.speed*.8);o.spin=rand(-3,3);o.dropT=G.t;}
function eat(){const o=goose.holding;if(!o){if(LF.hunger<70)breadEat();else toast('<em>Not hungry.</em>Bread is in your bag for emergencies.');return;}if(!o.food){toast('<em>Inedible.</em>','bad');return;}goose.holding=null;o.heldBy=null;o.gone=true;o.mesh.visible=false;o.respawn=G.t+40;lifeEat(o);if(EQ('chef')){G.chefT=10;toast('<em>Well fed.</em>Speed boost for 10 seconds.');}
 if(o.kind==='hotsauce'){G.fireT=6;toast('<em>Hot sauce.</em>Speed boost for 6 seconds.');}
 if(o.kind==='wafers'){sayText(PATRICK,'That is where I draw the line.',true);}
 if(o.kind==='banana'){const f=fwd();setTimeout(()=>{const pl=addObj('peel','Banana peel',goose.pos.x+f.x*.5,0,goose.pos.z+f.z*.5,'none',{slippery:true});pl.rest=true;},900);}goose.eatT=1.2;sTone(null,300,200,.1,'triangle',.2);setTimeout(()=>sTone(null,280,180,.1,'triangle',.2),250);
 chaos(4,`Ate ${o.name}. Delicious.`,goose.pos);const ow=NPCS.find(n=>n.id===o.owner);if(ow&&dist(ow.pos,goose.pos)<15){say(ow,'giveup',true);if(ow.state==='chase')toRoute(ow);}}
function wheelWorld(c,w){const r=c.g.rotation.y,cs=Math.cos(r),sn=Math.sin(r);return {x:c.pos.x+w.lx*cs+w.lz*sn,z:c.pos.z-w.lx*sn+w.lz*cs};}
function nearWheel(px,pz,rr=.75){for(const c of ALLCARS()){if(c.v>1.2||dist(c.pos,{x:px,z:pz})>4.5)continue;for(let i=0;i<c.wheels.length;i++){if(c.flat[i])continue;const w=wheelWorld(c,c.wheels[i]);if(Math.hypot(w.x-px,w.z-pz)<rr)return [c,i];}}return null;}
function popTire(c,i){c.flat[i]=1;c.flatN++;c.flatT=G.t;c.wheels[i].m.scale.x=.62;sPopTire(c.pos);tiltCar(c);chaos(9,'Popped a tire',c.pos);puff(V(c.pos.x,0,c.pos.z),3,0x222222);P.tires++;if(P.tires>=4)complete('pressure');
 if(!c.parked){c.sayCD=0;say(c,'flat',true);}else{const n=NPCS.filter(n=>n.active!==false&&n.role!=='animal').sort((a,b)=>dist(a.pos,c.pos)-dist(b.pos,c.pos))[0];if(n&&dist(n.pos,c.pos)<20)say(n,'flat',true);}if(P.tires===2)post('Westhaven Neighbors (Admin)','PSA: several flat tires reported. Witnesses describe the suspect as "a goose."');}
function tiltCar(c){const f=c.flat;c.g.rotation.z=((f[2]+f[3])-(f[0]+f[1]))*.045;c.g.rotation.x=((f[0]+f[2])-(f[1]+f[3]))*.035;c.g.position.y=-.05*c.flatN-(c.dented?.0:0);}
function useTool(){const o=goose.holding;goose.peckT=.25;const sc=EQ('scarf')?2:1;
 if(o.kind==='torch'){const f=fwd();const ax=goose.pos.x+f.x*1.2,az=goose.pos.z+f.z*1.2;const fl=nearestFlammable(ax,az,2.6);if(fl)ignite(fl.x,fl.z,fl.y,fl.t,fl.kind,true);else if(!onRoad(ax,az)&&!onWalk(ax,az)&&!inPond(ax,az,1.1))ignite(ax,az,0,null,'grass',true);else toast('<em>Nope.</em>Pavement does not burn. Try grass, a hedge, a tree, a trash can, a car or a house.');sNoise(goose.pos,{len:.4,type:'lowpass',f:900,vol:.3});return;}
 if(o.kind==='chainsaw'){let t=nearestTree(2.2);if(t&&t.inst)t=itreeLive(t);if(t){if(!G.sawing){G.sawing={t,time:0,sc};sChainsaw(1.5/sc+.1);sawReact();}return;}const f=fwd();const w=nearWheel(goose.pos.x+f.x*.8,goose.pos.z+f.z*.8,1.2);if(w){sChainsaw(.4);popTire(w[0],w[1]);return;}sChainsaw(.6);sawReact();return;}
 if(o.kind==='megaphone'){doHonk(4);return;}
 if(o.kind==='wrench'){const h=HYD.find(h=>Math.hypot(h.x-goose.pos.x,h.z-goose.pos.z)<1.8);if(h){if(h.on<=0){h.on=22;sNoise(h,{len:1.2,type:'lowpass',f:1500,vol:.6});chaos(10,'Opened a fire hydrant',goose.pos);if(!G.hydPost){G.hydPost=1;post('Westhaven Water Dept.','We are investigating an open hydrant. Reports of "a goose with a wrench" are being taken seriously.');}}}else toast('<em>Clank.</em>Wrenches open fire hydrants. Look for a red one on a sidewalk.');return;}}
function sawReact(){if(G.t<(G.sawCD||0))return;G.sawCD=G.t+4;chaos(4,'Revved a chainsaw',goose.pos);for(const n of NPCS){if(n.active===false||n.role==='animal'||n.sit)continue;if(dist(n.pos,goose.pos)<18&&n.state!=='slip'){say(n,'chainsaw',true);if(n.id==='hank'&&!EQ('vest')&&goose.holding&&goose.holding.owner==='hank')startChase(n,'retrieve',goose.holding);else{n.state='flee';n.stateT=3;}}}}
function nearestTree(r){let b=null,bd=r;for(const t of TREES){if(t.state!=='up')continue;const d=Math.hypot(t.x-goose.pos.x,t.z-goose.pos.z);if(d<bd){bd=d;b=t;}}for(const t of ITREES){if(t.state!=='up'||Math.abs(t.x-goose.pos.x)>bd||Math.abs(t.z-goose.pos.z)>bd)continue;const d=Math.hypot(t.x-goose.pos.x,t.z-goose.pos.z);if(d<bd&&itreeThere(t)){bd=d;b=t;}}return b;}
/* an instanced tree (tree(), 01) is still standing if its trunk wasn't moved away (river, paths: buildInst wrappers) */
function itreeThere(t){const H=t.h[0];if(!H)return false;const e=H.d.list[H.i];return !!e&&e.m.elements[13]>-10&&(!t.c||t.c.h>0);}
/* the chainsaw starts on an instanced tree: copy its pieces into a group that can fall like a ctree, and hide the instances */
function itreeLive(T){const g=new THREE.Group();g.position.set(T.x,0,T.z);scene.add(g);const z0=new THREE.Matrix4().makeScale(0,0,0);
 for(const H of T.h){const e=H.d.list[H.i];if(!e)continue;const m=new THREE.Mesh(H.d.geo,H.d.mat);m.matrixAutoUpdate=false;m.matrix.copy(e.m);m.matrix.elements[12]-=T.x;m.matrix.elements[14]-=T.z;m.castShadow=true;g.add(m);
  if(H.d.im){H.d.im.setMatrixAt(H.i,z0);H.d.im.instanceMatrix.needsUpdate=true;}}
 if(T.c){T.c.h=-1;}const s=T.s,c=addCol(T.x-.3*s,T.x+.3*s,T.z-.3*s,T.z+.3*s,4+T.y0);c.noStand=true;const stump=cyl(.24*s,.27*s,.4*s,trunkM,T.x,T.y0+.2*s,T.z);stump.visible=false;
 T.state='live';const t={g,x:T.x,z:T.z,s,c,stump,state:'up',t:0,cols:[]};TREES.push(t);return t;}
function peck(){if(mgClick()||bizClick()||alarmPeck()||ssuPeck())return;standUp();if(fightPeck())return;{const bp=brawlPeck();if(bp===null){fightPeck();return;}}if(G.prison&&prisonPeck())return;if(!G.prison&&detPeck())return;if(!G.prison&&lifePeck())return;if(!G.prison&&peckWindow())return;if(goose.holding){if(goose.holding.tool)useTool();else useItem();return;}goose.peckT=.3;const f=fwd();sPeck(goose.pos);disrupt();
 {const bx=goose.pos.x+f.x*.5,bz=goose.pos.z+f.z*.5,by=goose.pos.y+1;for(const c of CAMS){if(!c.broken&&Math.hypot(c.x-bx,c.z-bz)<.95&&Math.abs(c.y-by)<.85){breakCam(c);return;}}
  if(Math.hypot(CHURCH.rope.x-bx,CHURCH.rope.z-bz)<.8){ringBell();return;}
  if(TRAIN.state!=='derailed'&&TRAIN.cars.some(c=>Math.hypot(c.g.position.x-bx,c.g.position.z-bz)<.45)){derail();return;}}
 {const w=nearWheel(goose.pos.x+f.x*.7,goose.pos.z+f.z*.7);if(w){popTire(w[0],w[1]);return;}}
 for(const n of NPCS){if(n.active===false)continue;const dx=n.pos.x-goose.pos.x,dz=n.pos.z-goose.pos.z,d=Math.hypot(dx,dz);if(d<1.5&&(dx*f.x+dz*f.z)/d>.4){say(n,'peck',true);detPeckNPC(n);n.annoy+=2.5;n.enc++;n.hop=.12;chaos(5,`Pecked ${n.name}`,goose.pos);
   if(n===GARY&&NAMES.hat.heldBy===GARY){const o=NAMES.hat;o.heldBy=null;o.rest=false;o.vel.set(rand(-1,1),2.5,rand(-1,1));chaos(5,"Knocked off Gary's hat",goose.pos);startChase(GARY,'fetch',o);}
   else if(n.carry)dropFrom(n);
   if(n.role==='animal'){}else if(n.annoy>n.tol&&!n.sit)startChase(n,'shoo');else if(n.state==='route'&&!n.sit){n.state='react';n.stateT=1.6;}return;}}
 if(dist(DOG.pos,goose.pos)<1.4){provokeDog();return;}
 for(const o of OBJS){if(o.gone||o.heldBy)continue;const dx=o.pos.x-goose.pos.x,dz=o.pos.z-goose.pos.z,d=Math.hypot(dx,dz);if(d<o.r+.8&&(dx*f.x+dz*f.z)>0){if(o.kind==='trashcan'||o.kind==='paintcan'||o.kind==='grill')tipCan(o);else{o.rest=false;o.vel.set(f.x*2.5,1.8,f.z*2.5);o.spin=rand(-4,4);if(o.product&&o.pos.y>.3)chaos(2,`Knocked ${o.name} off the shelf`,goose.pos);}return;}}}
function tipCan(o,dir){if(o.tipped)return;if(dist(o.pos,goose.pos)<3.5)qev('tip',{});o.tipped=true;o.tipAt=G.t;o.tipDir=dir===undefined?goose.h:dir;o.rest=true;o.vel.set(0,0,0);sCrash(o.pos);
 if(o.kind==='grill'){const fx=o.pos.x+Math.sin(o.tipDir)*.9,fz=o.pos.z+Math.cos(o.tipDir)*.9;puff(V(fx,.2,fz),6,0xff7a2a);ignite(fx,fz,0,null,'grass',true);return;}
 if(o.kind==='paintcan'){spill(o.pos.x+Math.sin(o.tipDir)*.5,o.pos.z+Math.cos(o.tipDir)*.5,o.paint,1);chaos(5,`Spilled ${o.name.toLowerCase()}`,o.pos);return;}
 chaos(6,'Knocked over a trash can',o.pos);
 for(let i=0;i<3;i++){const t=addObj('trash','Garbage',o.pos.x,.3,o.pos.z,'none',{});t.rest=false;t.vel.set(Math.sin(o.tipDir)*rand(1,3)+rand(-1,1),rand(1,2),Math.cos(o.tipDir)*rand(1,3)+rand(-1,1));t.spin=rand(-5,5);}
 for(const n of NPCS)if(n.active!==false&&dist(n.pos,o.pos)<12&&n.state==='route'){n.state='react';n.stateT=1.5;sayText(n,pick(['Oh, come on.','Who knocked over the— oh.','Really?']));}}
function throwHeld(){const o=goose.holding;if(!o)return;standUp();goose.holding=null;o.heldBy=null;o.rest=false;o.worn=false;o.tipped=false;const f=fwd();const k=(EQ('sweatband')?1.9:1)/(1+Math.max(0,o.mass-.4)*.35);
 const fris=o.kind==='frisbee';const sp=(fris?12:7.5)*k+Math.max(0,goose.speed)*.7;const t=billTip();o.pos.set(t.x+f.x*.2,Math.max(t.y-.1,.5),t.z+f.z*.2);
 o.vel.set(f.x*sp,(fris?2.2:3.4)*Math.min(1.2,k+.2)+(goose.air?1:0),f.z*sp);o.spin=fris?22:rand(-9,9);o.curve=fris?rand(-.35,.35):0;if(aimActive()&&AIM.sol&&AIM.sol.o===o){o.vel.set(AIM.sol.vx,AIM.sol.vy,AIM.sol.vz);o.curve=0;o.aimed=true;}o.thrown=true;o.thrownT=0;o.hitSet=new Set();o.dropT=G.t;
 goose.peckT=.25;goose.flapT=.25;sNoise(goose.pos,{len:.2,type:'bandpass',f:fris?1400:900,q:1,vol:.3});if(fris&&!G.frisTip){G.frisTip=1;toast('<em>Tip</em>Throw a frisbee or a ball near Biscuit and she might fetch it.');}}
function bonk(n,o){if(n.role==='kid'){sayText(n,pick(['Again! Again!','Hehe! Catch!']),true);return;}n.hop=.22;if(n.carry)dropFrom(n);n.annoy+=1.5;n.sayCD=0;say(n,'bonk',true);sTone(n.pos,320,160,.12,'triangle',.3);
 if(n.state==='route'&&!n.sit){n.state='react';n.stateT=2;}if(n.id==='dale')chadShame('bonk');chaos(5,`Beaned ${n.name} with ${o.name.replace(/^(.*?)'s /,'')}`,n.pos);P.beaned.add(n.id);if(P.beaned.size>=3)complete('airmail');}
function soakNPC(n,src){n.wetCD=8;n.sayCD=0;say(n,'soaked',true);if(n.carry)dropFrom(n);if(!n.sit&&n.state!=='slip'){n.state='flee';n.stateT=2;}P.soaked.add(n.id);chaos(4,`Soaked ${n.name}`,src);if(P.soaked.size>=3)complete('geyser');}
function ahead(r,dotMin=.5){const f=fwd();return NPCS.filter(n=>{if(n.active===false)return false;const dx=n.pos.x-goose.pos.x,dz=n.pos.z-goose.pos.z,d=Math.hypot(dx,dz);return d<r&&d>.01&&(dx*f.x+dz*f.z)/d>dotMin;});}
function useItem(){const o=goose.holding;const f=fwd();const ax=goose.pos.x+f.x*1.1,az=goose.pos.z+f.z*1.1;goose.peckT=.25;
 if(o.kind==='notebook'){readNotebook();return;}if(o.kind==='paper'){readGazette();return;}
 if(o.kind==='package'){openPackage(o);return;}
 if(o.headOf){o.worn=!o.worn;toast(o.worn?`<em>Fashion.</em>You are wearing ${esc(o.name)}.`:`<em>Fine.</em>You took off ${esc(o.name)}.`);if(o.worn){const ow=NPCS.find(n=>n.id===o.owner);if(ow&&ow.active!==false&&dist(ow.pos,goose.pos)<15)sayText(ow,pick(['Is it WEARING my hat?!','That does NOT look better on you.','Oh, come ON.']),true);chaos(3,`Wore ${o.name}`,goose.pos);}return;}
 switch(o.kind){
 case 'wateringcan':{const t=billTip();for(let k=0;k<14;k++){const i=GEY.i=(GEY.i+1)%GEY.n;GEY.life[i]=.9;GEY.pos[i*3]=t.x;GEY.pos[i*3+1]=t.y;GEY.pos[i*3+2]=t.z;GEY.vel[i].set(f.x*rand(4,6)+rand(-.7,.7),rand(.5,2.5),f.z*rand(4,6)+rand(-.7,.7));}sNoise(goose.pos,{len:.5,type:'bandpass',f:1500,q:.6,vol:.3});for(const n of ahead(3.2))if(n.wetCD<=0)soakNPC(n,goose.pos);return;}
 case 'coffee':{if(o.empty)break;o.empty=true;o.name='Empty coffee cup';spill(ax,az,0x5a3a22,.5);sNoise(goose.pos,{len:.3,type:'lowpass',f:1200,vol:.3});for(const n of ahead(2)){n.sayCD=0;sayText(n,pick(['MY SHIRT!','Is that COFFEE?!','That was a LATTE!']),true);n.hop=.15;chaos(4,`Splashed ${n.name} with coffee`,n.pos);break;}return;}
 case 'paintcan':{if((o.pours||0)>=3)break;o.pours=(o.pours||0)+1;spill(ax,az,o.paint,.75);sNoise(goose.pos,{len:.35,type:'lowpass',f:900,vol:.3});chaos(3,`Poured ${o.name.toLowerCase()}`,goose.pos);for(const n of ahead(1.8)){say(n,'soaked',true);break;}return;}
 case 'roll':case 'bread':case 'baguette':{if(o.kind==='baguette'&&o.crumbs>=3)break;o.crumbs=(o.crumbs||0)+1;for(const b of BIRDS){b.landAt={x:ax+rand(-1.2,1.2),z:az+rand(-1.2,1.2)};if(b.state==='ground'){b.state='fly';b.t=1.2;b.vel.set(rand(-1,1),2.5,rand(-1,1));}}sTone(goose.pos,900,700,.05,'sine',.1);toast('<em>Crumbs.</em>The pigeons have noticed.');chaos(1,null);if(o.kind==='roll'){goose.holding=null;o.heldBy=null;o.gone=true;o.mesh.visible=false;}if(FRANK.active!==false&&dist(FRANK.pos,goose.pos)<15)sayText(FRANK,'Good. Feed them.',true);return;}
 case 'rubberduck':{sTone(goose.pos,1300,1900,.09,'square',.12);setTimeout(()=>sTone(goose.pos,1500,2100,.09,'square',.12),130);for(const n of ahead(6,-1))if(Math.random()<.5)sayText(n,pick(['Aww.','Did it just squeak a duck?','Adorable. Still a menace.']));if(DUNCAN.follow)sayText(DUNCAN,'*offended quack*',true);return;}
 case 'mic':{sTone(null,2800,3100,.3,'sine',.08);setTimeout(()=>doHonk(2),300);if(TODD.active!==false&&dist(TODD.pos,goose.pos)<25)sayText(TODD,pick(['Hey! Mic etiquette!','…okay, that was actually good.']),true);return;}
 case 'ball':{const sp=8*(EQ('sweatband')?1.6:1);goose.holding=null;o.heldBy=null;o.rest=false;o.pos.set(goose.pos.x+f.x*.5,.15,goose.pos.z+f.z*.5);o.vel.set(f.x*sp,2,f.z*sp);o.spin=12;o.thrown=true;o.thrownT=0;o.hitSet=new Set();sTone(goose.pos,180,90,.08,'triangle',.3);if(MIA.active!==false&&dist(MIA.pos,goose.pos)<15)sayText(MIA,'GOAL!',true);return;}
 }
 throwHeld();}
function itemLabel(o){if(o.headOf)return o.worn?'Take it off':'Wear it';switch(o.kind){case 'frisbee':return 'Throw the frisbee';case 'ball':return 'Kick it';case 'wateringcan':return 'Spray water';case 'coffee':return o.empty?'Throw the cup':'Splash coffee';case 'paintcan':return (o.pours||0)<3?'Pour paint':'Throw the can';case 'roll':return 'Scatter crumbs';case 'bread':case 'baguette':return 'Scatter crumbs';case 'rubberduck':return 'Squeak it';case 'mic':return 'Honk into the mic';}return 'Throw it';}
function dogFetch(o){const d=DOG;if(PRIYA.active===false||d.state!=='heel'||d.cd>0)return;if(!(o.kind==='frisbee'||o.kind==='ball'||EQ('dogtag')))return;if(dist(d.pos,o.pos)>36||inPond(o.pos.x,o.pos.z,1))return;d.state='fetch';d.fobj=o;sBark(d.pos);sayText(d,'*ZOOMIES*',true);if(Math.random()<.6)setTimeout(()=>say(PRIYA,'dog',true),700);}
function scare(b){if(b.state==='fly')return;b.state='fly';b.t=3;b.vel.set(rand(-3,3),rand(3,4.5),rand(-3,3));sNoise(b.pos,{len:.3,type:'bandpass',f:1500,q:1,vol:.25});}
function provokeDog(){if(DOG.follow)return;if(DOG.state==='chase'||DOG.state==='fetch'||DOG.state==='bring'||DOG.cd>0)return;if(EQ('bandana')||EQ('dogtag')){if(DOG.sayCD<=0)sayText(DOG,'*happy tail wags*',true);return;}DOG.state='chase';DOG.chaseT=0;DOG.caught=false;P.dogOn=true;sBark(DOG.pos);chaos(5,'Provoked Biscuit',goose.pos);say(PRIYA,'dog',true);PRIYA.state='chaseDog';PRIYA.stateT=14;}

/* ---------- NPC brain ---------- */
function toRoute(n){n.state=n.id==='dale'?'hunt':'route';if(n.id==='dale'&&!n.cmode)n.cmode='hunt';n.h.slipK=0;restoreCarry(n);n.target=null;n.chaseT=0;n.lostT=0;}
function dropFrom(n){const o=n.carry;if(!o)return;n.carry=null;o.heldBy=null;o.rest=false;o.vel.set(rand(-1.5,1.5),2.2,rand(-1.5,1.5));o.spin=rand(-5,5);if(o.kind==='coffee')setTimeout(()=>spill(o.pos.x,o.pos.z,0x5a3a22,.45),400);if(o.kind==='icecream')setTimeout(()=>spill(o.pos.x,o.pos.z,0xf7a1c4,.3),400);}
function hear(n,power,d){relHonk(n);if(n.role==='animal'||n.state==='hurt')return;
 if(power===4){n.hop=.2;if(n.carry)dropFrom(n);n.annoy+=1.5;if(n.state==='slip')return;say(n,'mega',true);if(!n.sit&&n.role!=='guard'&&n.state!=='hunt'){n.state='flee';n.stateT=2.5;}return;}
 if(n.carry&&power>=2&&d<5)dropFrom(n);
 if(!n.met){n.met=1;say(n,'first',true);}else say(n,n.enc>=3&&Math.random()<.5?'again':'honk');
 n.annoy+=power*(d<6?1:.45)*(1+G.level*.15)*(EQ('hawaiian')?.6:1);n.noticeCD=20;
 if(n.state==='slip')return;
 if(n.state==='chase'||n.state==='fetch'||n.state==='return'||n.state==='escort'||n.state==='chaseDog')return;
 if(n.role==='janitor'||n.state==='fix'||n.state==='follow')return;
 if(d<4&&power>=2)n.hop=.15;
 if(n.role==='teen'){startFilm(n);return;}
 if(n===TODD&&G.karaoke)return;
 if(n===TODD&&!G.karaoke&&n.state==='route'){n.state='follow';n.stateT=15;say(n,'recruit',true);return;}
 if(EQ('mullet')&&n.role!=='animal'){n.state='react';n.stateT=3;say(n,'mullet');return;}
 if(n.role==='guard'&&goose.inStore){n.state='escort';return;}
 if(n.annoy>n.tol&&!n.sit&&d<14){startChase(n,'shoo');say(n,'annoyed',true);}
 else if(n.state==='route'||n.state==='react'){n.state='react';n.stateT=2;}}
function startChase(n,mode,obj){if(n.active===false||n.state==='slip'||n.state==='hurt')return;if(relForgive(n,mode))return;relAdd(n,-3,true);if(n.role==='janitor'){sayText(n,pick(['Keep it.','Mm.','You earned it.']),true);return;}if(n.role==='priest'&&!(obj&&obj.kind==='wafers')){sayText(n,pick(['I forgive you.','Go in peace. Please go.','The feathered test continues.']),true);return;}if(n===GARY&&mode==='shoo')whitakerBet();if(mode!=='fetch'&&n.role!=='kid'&&n.state!=='chase'&&Math.random()<.45)setTimeout(()=>playFile('censor',n.pos,.7),550);if(mode==='shoo'&&EQ('tophat')&&Math.random()<.5&&n.role!=='animal'){sayText(n,pick(['Look at his little HAT!','Okay that is adorable. Hold on.','Is he… dressed up?']),true);n.state='react';n.stateT=2.5;return;}n.state='chase';n.cmode=mode;n.target=obj||null;n.chaseT=0;n.lostT=0;n.sitting=false;}
function startFilm(n,live){if(n.state==='film'||n.active===false)return;n.state='film';n.stateT=live?12:7;n.live=!!live;n.filmT=0;say(n,live?'live':'film',true);}
function alertNearby(p){for(const n of NPCS){if(n.active===false||n.role==='animal')continue;if(dist(n.pos,p)<15&&n.state==='route'&&!n.sit){n.state='flee';n.stateT=2;}}}
const tmpV=V();
function walk(n,tx,tz,spd,dt){const dx=tx-n.pos.x,dz=tz-n.pos.z,d=Math.hypot(dx,dz);if(d<.2){n.spd=0;return true;}
 // blocked: take a short detour sideways instead of running into the wall forever
 let want=Math.atan2(dx,dz);if(n.detT>0){n.detT-=dt;want=n.detA;}n.rot+=clamp(angD(n.rot,want),-8*dt,8*dt);const s=Math.min(spd,d/dt);const nx=n.pos.x+Math.sin(n.rot)*s*dt,nz=n.pos.z+Math.cos(n.rot)*s*dt;
 if(!n.swims&&inPond(nx,nz,1.05)){if(inPond(tx,tz,1.12)){n.spd=0;n.atShore=true;return false;}
  /* slide along the shore: keep whichever half of the step stays dry; if neither does, step back from the water */
  if(!inPond(nx,n.pos.z,1.05))n.pos.x=nx;else if(!inPond(n.pos.x,nz,1.05))n.pos.z=nz;else{const sd=n.pos.z<rivZ(n.pos.x)?-1:1;if(Math.abs(n.pos.z-rivZ(n.pos.x))<17)n.pos.z+=sd*s*dt;else{n.pos.x-=Math.sin(n.rot)*s*dt;n.pos.z-=Math.cos(n.rot)*s*dt;}}
  n.spd=s;n.atShore=false;return false;}
 n.atShore=false;const px=n.pos.x,pz=n.pos.z;n.pos.x=nx;n.pos.z=nz;collide(n.pos,.28,0);const mv=Math.hypot(n.pos.x-px,n.pos.z-pz);n.spd=Math.min(s,mv/Math.max(dt,1e-4));
 if(s>.6&&mv<s*dt*.35){n.stuckT=(n.stuckT||0)+dt;if(n.stuckT>.3){n.stuckT=0;n.stuckN=(n.stuckN||0)+1;n.detA=n.rot+(n.stuckN%2?1:-1)*rand(1.2,1.9);n.detT=rand(.6,1.1);}}else{n.stuckT=Math.max(0,(n.stuckT||0)-dt);if(n.stuckT===0&&n.detT<=0)n.stuckN=0;}
 return d<.35;}
function face(n,tx,tz,dt){n.rot+=clamp(angD(n.rot,Math.atan2(tx-n.pos.x,tz-n.pos.z)),-6*dt,6*dt);}
function homeOf(n){const w=n.route[0];return w;}
function curBlock(n){const t=G.time;let b=n.sched[n.sched.length-1];for(const q of n.sched)if(t>=q[0])b=q;return b;}
function scheduleCheck(n,init){if(!n.sched||n.id==='dale')return;const b=curBlock(n);let key=b[1];if(key==='meet'&&G.meetOver===G.day)key=n.afterMeet||key;if(n.id==='barbara'&&key==='table'&&G.meetOver===G.day&&G.time<13.5)key='rounds';
 const bid=b[0]+key+(key==='meet'?G.day:'');if(n.blockId===bid)return;n.blockId=bid;n.blockKey=key;const r=n.routes[key];n.route=r;n.ri=0;n.waitT=0;
 const last=r[r.length-1];if(init&&last[4]==='in'){n.pos.set(last[0],0,last[1]);setInside(n,true);return;}
 if(n.insideHome&&key!=='home'){setInside(n,false);}}
function setInside(n,v){n.insideHome=v;n.active=!v;n.h.g.visible=!v;if(v){n.state='route';if(n.bub)n.bubbleT=0;}else{n.state='route';}}
function npcUpdate(n,dt){if(n.active===false)return;
 {const w0=n.route[n.ri];n.sit=n.state==='route'&&w0&&w0[4]==='sit'&&n.waitT>0;}
 n.sayCD-=dt;n.noticeCD-=dt;n.seeCD-=dt;n.fetchCD-=dt;n.annoy=Math.max(0,n.annoy-dt*.03);n.hop=Math.max(0,(n.hop||0)-dt*.6);
 if(n.state==='hurt'){n.stateT-=dt;n.mode='slip';n.spd=0;n.h.slipK=Math.min(1,(n.h.slipK||0)+dt*5);if(n.knock&&n.knockT>0){n.knockT-=dt;n.pos.addScaledVector(n.knock,dt);n.knock.multiplyScalar(Math.exp(-3*dt));collide(n.pos,.28,0);}
  if(n.stars){n.stars.visible=true;n.h.head.getWorldPosition(n.stars.position);n.stars.position.y+=.35;n.stars.rotation.y+=dt*4;}if(n.sayCD<=0&&Math.random()<dt*.2)sayText(n,pick(['Ow…','I see birds. Goose-shaped birds.','Is it Tuesday?','I need a minute.']));
  if(n.treated||n.stateT<=0){n.treated=false;n.h.slipK=0;if(n.stars)n.stars.visible=false;HURT.delete(n);if(!n.bandage){n.bandage=mesh(new THREE.TorusGeometry(.12,.025,6,16),M(0xf4f4f4),0,.06,0,n.h.head);n.bandage.rotation.x=Math.PI/2;}sayText(n,pick(["I'm fine. I'm FINE.","Walk it off. Walking it off.",'I am filing a claim against a goose.']),true);n.annoy+=3;toRoute(n);}return;}
 if(n.state==='slip'){n.stateT-=dt;n.mode='slip';n.spd=0;n.h.slipK=n.stateT>.6?Math.min(1,(2.4-n.stateT)*6):Math.max(0,n.stateT/.6);if(n.stateT<=0){toRoute(n);}return;}
 n.slipCD=(n.slipCD||0)-dt;n.wetCD=(n.wetCD||0)-dt;n.mistCD=(n.mistCD||0)-dt;
 if(n.slipCD<=0&&!n.sit&&(n.lastSpd||0)>.3)for(const o of SLIPPY){if(o===n.target)continue;if(Math.hypot(o.pos.x-n.pos.x,o.pos.z-n.pos.z)<.42){slip(n,o);return;}}
 if(n.mistCD<=0&&n.state==='route'&&G.level>=1&&n.role!=='animal'&&dist(n.pos,DUNCAN.pos)<6&&dist(n.pos,goose.pos)>9){n.mistCD=45;say(n,'mistake',true);}
 const gd=dist(n.pos,goose.pos);const vis=!goose.hidden;n.mode='walk';n.spd=0;
 if(gd<.6&&gd>.001&&!goose.air){const k=(.6-gd)/gd;goose.pos.x+=(goose.pos.x-n.pos.x)*k;goose.pos.z+=(goose.pos.z-n.pos.z)*k;}
 if(gd<(G.level>=2?7:3)&&vis&&n.noticeCD<=0&&(n.state==='route'||n.state==='react')&&n.role!=='animal'){n.noticeCD=G.level>=2?35:120;if(!n.met){n.met=1;if(G.level>=1||n.annoy>2)say(n,'first');}else if(G.level>=2&&(n.enc>=2||n.annoy>2)&&!EQ('mustache'))say(n,'again');}
 if(gd<12&&vis&&G.level>=4&&n.seeCD<=0&&n.role!=='animal'&&n.state==='route'){n.seeCD=30;sayText(n,pick(WARN),true);alertNearby(n.pos);if(!n.sit){n.state='flee';n.stateT=2.5;}}
 n.roofCD=(n.roofCD||0)-dt;if(G.level>=1&&goose.pos.y>2.6&&gd<22&&vis&&n.roofCD<=0&&n.state==='route'&&n.role!=='animal'&&Math.random()<dt*.5){n.roofCD=40;say(n,'roof');}
 switch(n.state){
 case 'route':{const w=n.route[n.ri];
  if(n.fetchCD<=0){n.fetchCD=1.5;let f=null;for(const o of OBJS){if(o.owner!==n.id||o.gone||o.heldBy)continue;if(!o.rest&&o.vel.lengthSq()>.05)continue;if(o.headOf||(o.handOf&&dist(o.pos,n.pos)<40&&!inPond(o.pos.x,o.pos.z,1))||(dist(o.pos,o.home)>1.2&&dist(o.pos,n.pos)<40&&!inPond(o.pos.x,o.pos.z,1))){f=o;break;}}if(f){startChase(n,'fetch',f);break;}}
  if(n.waitT>0){n.waitT-=dt;n.mode='idle';const fl=w[4];
   if(fl==='sit'){n.mode='sit';n.pos.x=lerp(n.pos.x,w[0],.25);n.pos.z=lerp(n.pos.z,w[1],.25);}else if(fl==='look'){n.mode='binoc';if(n===GARY)garyWatch(dt);}else if(fl==='sing'){n.mode=n.carry&&n.carry.kind==='mic'?'sing':'idle';n.pos.x=lerp(n.pos.x,w[0],.1);n.pos.z=lerp(n.pos.z,w[1],.1);}else if(fl==='selfie')n.mode='selfie';else if(fl==='watch')n.mode='watch';
   if(w[3]!==undefined)n.rot+=angD(n.rot,w[3])*.15;if(fl==='sit'&&gd<6&&vis)face(n,goose.pos.x,goose.pos.z,dt*.2);
   if(n.waitT<=0)n.ri=(n.ri+1)%n.route.length;break;}
  // blocked by goose?
  const fx=Math.sin(n.rot),fz=Math.cos(n.rot),dx=goose.pos.x-n.pos.x,dz=goose.pos.z-n.pos.z;
  n.ignB=Math.max(0,(n.ignB||0)-dt);if(gd<1.5&&vis&&n.ignB<=0&&(dx*fx+dz*fz)/Math.max(gd,.01)>.55){n.blockT+=dt;n.mode='idle';face(n,goose.pos.x,goose.pos.z,dt);if(n.blockT>.8&&n.blockT-dt<=.8){say(n,n.lines.block?'block':'annoyed',true);chaos(3,`Blocked ${n.name}'s path`,goose.pos);}n.annoy+=dt*.35*(EQ('hawaiian')?.6:1);if(n.annoy>n.tol){startChase(n,'shoo');}
   if(n.blockT>3){n.ignB=2.5;n.blockT=0;}break;}
  n.blockT=Math.max(0,n.blockT-dt);
  const arr=walk(n,w[0],w[1],n.speed,dt)||((w[4]==='sit'||w[4]==='sing')&&Math.hypot(n.pos.x-w[0],n.pos.z-w[1])<1.3);if(arr){if(w[4]==='in'){setInside(n,true);break;}n.waitT=w[2]||0;if(!n.waitT)n.ri=(n.ri+1)%n.route.length;}n.mode='walk';
  break;}
 case 'react':n.stateT-=dt;n.mode='idle';face(n,goose.pos.x,goose.pos.z,dt);if(n.stateT<=0)toRoute(n);break;
 case 'flee':{n.stateT-=dt;const a=Math.atan2(n.pos.x-goose.pos.x,n.pos.z-goose.pos.z);walk(n,n.pos.x+Math.sin(a)*3,n.pos.z+Math.cos(a)*3,n.run*.8,dt);n.mode='walk';if(n.stateT<=0)toRoute(n);break;}
 case 'chase':{n.chaseT+=dt;const o=n.target;
  if(n.cmode==='retrieve'&&(!o||o.heldBy!==goose)){if(o&&!o.gone&&!o.heldBy){n.cmode='fetch';}else{toRoute(n);break;}}
  if(n.cmode==='fetch'){if(!o||o.gone||o.heldBy===goose){if(o&&o.heldBy===goose){n.cmode='retrieve';}else{toRoute(n);break;}}
   else{const arrived=walk(n,o.pos.x,o.pos.z,o.headOf?n.speed*1.5:n.speed*1.2,dt);n.mode='walk';if(dist(n.pos,o.pos)<.8){if(o.headOf){o.heldBy=n;o.rest=false;toRoute(n);}else if(o.handOf){o.heldBy=n;n.carry=o;o.tipped=false;toRoute(n);}else{o.heldBy=n;n.carry=o;n.state='return';say(n,'caught');}}if(n.chaseT>40)toRoute(n);break;}}
  // goose chase (retrieve or shoo)
  if(!vis||goose.swim){n.lostT+=dt;n.mode='idle';face(n,goose.pos.x,goose.pos.z,dt);if(n.lostT>2.2){say(n,goose.swim?'giveup':'lost',true);n.annoy*=.6;toRoute(n);}break;}
  n.lostT=0;
  if(n.cmode==='shoo'){if(gd>1.7)walk(n,goose.pos.x,goose.pos.z,n.run,dt);else{n.mode='shoo';face(n,goose.pos.x,goose.pos.z,dt);const a=Math.atan2(goose.pos.x-n.pos.x,goose.pos.z-n.pos.z);goose.push.x+=Math.sin(a)*dt*5;goose.push.z+=Math.cos(a)*dt*5;if(n.sayCD<=0)sayText(n,pick(['SHOO! SHOO!','Go on! Get!','Get out of here!']));}
   if(n.mode!=='shoo')n.mode='walk';if(n.chaseT>7*(EQ('collar')?.5:1)){n.annoy*=.5;toRoute(n);}break;}
  // retrieve
  walk(n,goose.pos.x,goose.pos.z,n.run,dt);n.mode='walk';
  if(gd<1.1&&goose.holding===o&&n.chaseT>.9){goose.holding=null;o.heldBy=n;n.carry=o.headOf?null:o;say(n,'caught',true);puff(goose.pos,4);const a=Math.atan2(goose.pos.x-n.pos.x,goose.pos.z-n.pos.z);goose.push.set(Math.sin(a)*4,0,Math.cos(a)*4);if(o.headOf||o.handOf)toRoute(n);else n.state='return';break;}
  if(n.chaseT>(n.id==='doris'?9:16)*(EQ('collar')?.5:1)){say(n,'giveup',true);n.annoy*=.6;toRoute(n);}
  break;}
 case 'return':{const o=n.carry;if(!o||o.heldBy!==n){n.carry=null;toRoute(n);break;}if(o.handOf){toRoute(n);break;}n.mode='carry';if(walk(n,o.home.x,o.home.z,n.speed,dt)||dist(n.pos,o.home)<1.1){o.heldBy=null;n.carry=null;o.pos.copy(o.home);o.rotY=o.homeRot;o.rest=true;o.vel.set(0,0,0);o.tipped=false;toRoute(n);}if(n.mode!=='carry')n.mode='carry';break;}
 case 'film':{n.stateT-=dt;n.mode='film';n.filmT+=dt;if(gd>7)walk(n,goose.pos.x,goose.pos.z,n.speed*1.6,dt);else if(gd<4){const a=Math.atan2(n.pos.x-goose.pos.x,n.pos.z-goose.pos.z);walk(n,n.pos.x+Math.sin(a),n.pos.z+Math.cos(a),n.speed,dt);}n.mode='film';face(n,goose.pos.x,goose.pos.z,dt);if(n.sayCD<=0&&Math.random()<dt*.4)say(n,'film');
  if(gd>30||!vis){toRoute(n);break;}
  if(n.stateT<=0){G.videos++;const gain=Math.round(rand(300,750)*(1+G.level*.5)*(n.live?1.6:1)*(EQ('heartglasses')?2:1));G.followers+=gain;const titles=['my problematic little brand ambassador 🪿','suburban lifestyle update: there is a goose','POV: you live in Westhaven','goose did WHAT at the market','day in my life (the goose ruined it)','he is SO on brand'];post('@britt.curates',(n.live?`🔴 LIVE ended: “animal control vs. my brand ambassador” · `:`posted “${pick(titles)}” · `)+`+${gain.toLocaleString()} followers (${G.followers.toLocaleString()} total)`);chaos(5*(EQ('heartglasses')?2:1),'Went viral',null);n.live=false;if(G.followers>=10000)complete('viral');toRoute(n);}break;}
 case 'escort':{n.mode='walk';if(!goose.inStore){sayText(n,'And stay out.',true);toRoute(n);n.noticeCD=10;break;}
  const sp=G.level>=3?n.run:n.run*.75;if(gd>1.3)walk(n,goose.pos.x,goose.pos.z,sp,dt);else{n.mode='carry';face(n,goose.pos.x,goose.pos.z,dt);if(n.sayCD<=0)say(n,'escort');const dx=19-goose.pos.x,dz=33-goose.pos.z,d=Math.hypot(dx,dz);goose.push.x+=dx/d*dt*9;goose.push.z+=dz/d*dt*9;}break;}
 case 'chaseDog':{n.stateT-=dt;walk(n,DOG.pos.x,DOG.pos.z,n.run*.9,dt);n.mode='walk';if(n.sayCD<=0&&Math.random()<dt)say(n,'dog');if(DOG.state==='heel'||n.stateT<=0)toRoute(n);break;}
 case 'hunt':{dale(n,dt,gd);break;}
 case 'fix':{const c=n.target;if(!c||!c.broken){toRoute(n);break;}const tx=c.x+Math.sin(c.yaw)*.7,tz=c.z+Math.cos(c.yaw)*.7;if(Math.hypot(n.pos.x-tx,n.pos.z-tz)>.4&&!n.fixing){walk(n,tx,tz,n.speed*1.3,dt);n.mode='walk';break;}n.fixing=(n.fixing||0)+dt;n.mode='reach';face(n,c.x,c.z,dt);if(n.fixing>3.5){n.fixing=0;fixCam(c);sayText(n,pick(['Have you tried turning it off and on again? …It worked.','Restarting. Restarting. Restarted.','Okay. Firmware is… fine. Probably.']),true);toRoute(n);}break;}
 case 'follow':{n.stateT-=dt;if(gd>2.6)walk(n,goose.pos.x,goose.pos.z,n.speed*1.5,dt);else{n.mode='idle';face(n,goose.pos.x,goose.pos.z,dt);}if(n.mode!=='idle')n.mode='walk';if(n.sayCD<=0&&Math.random()<dt*.6)say(n,'recruit');if(n.stateT<=0||gd>25)toRoute(n);break;}
 }
 if(n.carry){const hd=n.h.arms[1].hand;hd.updateMatrixWorld(true);}
}
function dale(n,dt,gd){n.mode='walk';if(n.cmode==='catching'){n.mode='reach';return;}
 if(n.cmode==='confused'){n.mode='idle';n.confT-=dt;if(n.confT<=0)n.cmode='hunt';return;}
 if(n.cmode==='hunt'&&DUNCAN.follow&&!inPond(DUNCAN.pos.x,DUNCAN.pos.z,1)&&dist(n.pos,DUNCAN.pos)<gd*1.15){walk(n,DUNCAN.pos.x,DUNCAN.pos.z,G.level>=5?n.run*1.1:n.run,dt);if(n.sayCD<=0&&Math.random()<dt*.4)say(n,'chase');
  if(dist(n.pos,DUNCAN.pos)<1){n.cmode='confused';n.confT=8;sayText(n,'Got— …this is a duck.',true);sayText(DUNCAN,'*indignant QUACK*',true);playFile('quack',DUNCAN.pos,1,.9);DUNCAN.pos.x+=1.5;G.menace=Math.max(0,G.menace-10);complete('mistaken');chadShame('duck');post('Westhaven Animal Control','Detained a suspect matching the goose’s description. It was a duck. He has been released. — Chad');}return;}
 if(EQ('mustache')&&gd>12&&n.cmode==='hunt'){n.lostT+=dt;n.mode='idle';if(n.lostT>1&&n.sayCD<=0)say(n,'lost');return;}
 if(G.menace<45&&n.cmode==='hunt'){n.cmode='leave';say(n,'leave',true);}
 if(n.cmode==='leave'&&G.menace>=72){n.cmode='hunt';say(n,'spawn',true);}
 if(n.cmode==='leave'){n.leaveT=(n.leaveT||0)+dt;const driven=DRV.car===TRUCK;const tk=TRUCK.g.visible?[TRUCK.pos.x,TRUCK.pos.z]:(n.truck||[70,-28]);
  if(driven){walk(n,tk[0],tk[1],n.run,dt);if(n.sayCD<=0&&Math.random()<dt)sayText(n,pick(['GIVE ME BACK MY TRUCK!','That is a MUNICIPAL VEHICLE!','This is not in the flowchart!']),true);if(n.leaveT>40){n.active=false;n.h.g.visible=false;post('Westhaven Animal Control','Our truck has been stolen. By the goose. We are walking.');}return;}
  if(walk(n,tk[0]+1.6,tk[1],n.speed*1.4,dt)||dist(n.pos,{x:tk[0],z:tk[1]})<2.6){n.active=false;n.h.g.visible=false;unparkCar(TRUCK);TRUCK.g.visible=false;}return;}
 const sp=(G.level>=5?n.run*1.1:n.run)*(n.speedUp||1)*(EQ('aviators')?.8:1);
 if(goose.swim||goose.hidden){n.lostT+=dt;if(n.lostT>1.5&&G.camSeen&&G.t-G.camSeen.t<10&&G.t>(n.camAsk||0)){n.camAsk=G.t+15;sayText(n,'Kevin. Pull up the cameras.',true);const cs=G.camSeen;setTimeout(()=>toast(`<em>Kevin (radio)</em>Camera ${cs.id} has the goose. Sending coordinates.`,'bad'),1200);n.lastSeen=V(cs.x,0,cs.z);}if(n.lostT>8&&!n.shamed){n.shamed=1;chadShame('lost');}const t=n.lastSeen||goose.pos;walk(n,t.x,t.z,n.speed,dt);if(n.atShore||dist(n.pos,t)<.5)n.mode='idle';if(n.lostT>2&&n.sayCD<=0)say(n,'lost');return;}
 n.lostT=0;n.shamed=0;n.lastSeen=goose.pos.clone();walk(n,goose.pos.x,goose.pos.z,sp,dt);if(n.sayCD<=0&&Math.random()<dt*.3)say(n,'chase');
 if(gd<1.05&&!goose.air&&!DRV.car)caught(n);}
function caught(n){n.cmode='catching';say(n,'caught',true);n.mode='reach';sTone(null,700,300,.3,'sawtooth',.2);
 const f=$('fade');f.style.opacity=1;G.cut=1.2;
 setTimeout(()=>{if(G.level>=5&&!G.prison){n.cmode='leave';n.pos.set(NEST.x+6,0,NEST.z-5);f.style.opacity=0;enterPrison('animal');return;}if(goose.holding)dropHeld(true);goose.pos.set(NEST.x+1.2,0,NEST.z);goose.h=Math.PI/2;goose.speed=0;goose.push.set(0,0,0);cam.yaw=0;G.menace=40;if(P.legendArmed){P.legendArmed=false;toast('<em>Caught.</em>The legend will have to wait. Reach level 5 again.','bad');}
  n.cmode='leave';n.pos.set(NEST.x+6,0,NEST.z-5);post('Westhaven Animal Control','Goose relocated to the pond. Again.');f.style.opacity=0;},700);}
const TRUCK=(()=>{const c=makeCar('pickup',0xf4f4f4);c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});const t=signTex('ANIMAL CONTROL','#f4f4f4','#1a1a1a',1024,150,'900 96px Impact, Arial');for(const s of [-1,1]){const p=mesh(new THREE.PlaneGeometry(3,.42),new THREE.MeshStandardMaterial({map:t,roughness:.5}),s*(c.W/2+.01),.75,0,c.g,false);p.rotation.y=s*Math.PI/2;}box(.9,.1,.2,M(0xffb000,{emi:0xff8a00,emissiveIntensity:.8}),0,c.roofY+.08,.6,c.g,false);scene.add(c.g);c.g.visible=false;return Object.assign(c,{isTruck:true,pos:V(),hd:0,parked:true,v:0,name:'Animal Control truck',h:1.6,sayCD:0,bubbleT:0,lines:{},dir:{x:0,z:1}});})();
const TRUCKSPOTS=[[44.6,-18],[-44.6,18],[-44.6,-18]];
function spawnDale(){if(DALE.active)return;const sp=TRUCKSPOTS.slice().sort((a,b)=>Math.hypot(b[0]-goose.pos.x,b[1]-goose.pos.z)-Math.hypot(a[0]-goose.pos.x,a[1]-goose.pos.z))[0];DALE.leaveT=0;if(DRV.car!==TRUCK){unparkCar(TRUCK);TRUCK.pos.set(sp[0],0,sp[1]);TRUCK.hd=0;TRUCK.dir={x:0,z:1};TRUCK.g.position.copy(TRUCK.pos);TRUCK.g.rotation.y=0;TRUCK.g.visible=true;TRUCK.parked=true;TRUCK.v=0;parkCar(TRUCK);}DALE.truck=sp;DALE.active=true;DALE.h.g.visible=true;DALE.pos.set(sp[0]+(sp[0]>0?-1.6:1.6),0,sp[1]);DALE.speedUp=1+Math.min(.25,(G.chadShame||0)*.05);DALE.state='hunt';DALE.cmode='hunt';say(DALE,'spawn',true);toast('<em>Animal Control</em>is in Westhaven. Swim or hide to lose them.','bad');}

/* ---------- dog ---------- */
function dogUpdate(dt){const d=DOG;if(PRIYA.active===false&&d.state!=='chase'&&!d.follow){d.g.visible=false;d.leash.visible=false;d.pos.copy(PRIYA.pos);return;}d.g.visible=true;d.cd-=dt;d.barkCD-=dt;let tx,tz,sp;const gd=dist(d.pos,goose.pos);
 if(d.follow){const inNest=goose.sit&&Math.hypot(goose.pos.x-NEST.x,goose.pos.z-NEST.z)<2;if(inNest){tx=NEST.x-1.4;tz=NEST.z;}else{const ang=goose.h+Math.PI+1.2;tx=goose.pos.x+Math.sin(ang)*1.9;tz=goose.pos.z+Math.cos(ang)*1.9;}const dd=Math.hypot(tx-d.pos.x,tz-d.pos.z);if(dd>45)d.pos.set(tx,0,tz);sp=dd>4?5:dd<.6?0:2.6;if(dd<.6){tx=d.pos.x;tz=d.pos.z;}if(d.sayCD!==undefined)d.sayCD-=dt;}
 else if(d.state==='heel'){const p=PRIYA.pos;const a=PRIYA.rot;tx=p.x-Math.sin(a)*1.3+Math.cos(a)*.5;tz=p.z-Math.cos(a)*1.3-Math.sin(a)*.5;sp=Math.max(PRIYA.spd*1.4,dist(d.pos,{x:tx,z:tz})*2);
  if(gd<3.2&&!goose.hidden&&d.cd<=0&&Math.random()<dt*.35)provokeDog();}
 else if(d.state==='chase'){d.chaseT+=dt;P.dogT=d.chaseT;tx=goose.pos.x;tz=goose.pos.z;sp=5.1;if(d.barkCD<=0){d.barkCD=.55;sBark(d.pos);}
  const lost=goose.swim||goose.hidden;
  if(gd<.75&&!goose.air&&!lost&&!DRV.car){d.caught=true;puff(goose.pos,6);const a=Math.atan2(goose.pos.x-d.pos.x,goose.pos.z-d.pos.z);goose.push.set(Math.sin(a)*5,0,Math.cos(a)*5);toast('<em>Got you.</em>Biscuit caught you. She is very proud.','bad');sayText(d,'WOOF!',true);endDog(false);}
  else if(d.chaseT>=10||(lost&&d.chaseT>3)){endDog(true);}}
 else if(d.state==='fetch'){const o=d.fobj;if(!o||o.gone||o.heldBy){d.state='return';tx=PRIYA.pos.x;tz=PRIYA.pos.z;sp=3.5;}else{tx=o.pos.x;tz=o.pos.z;sp=5.2;if(dist(d.pos,o.pos)<.6){o.heldBy=d;o.rest=false;o.thrown=false;d.carryObj=o;d.state='bring';}}}
 else if(d.state==='bring'){const o=d.carryObj;tx=goose.pos.x;tz=goose.pos.z;sp=4.6;if(!o||o.heldBy!==d){d.state='return';}else if(gd<1.1){o.heldBy=null;o.rest=false;o.vel.set(0,1,0);o.pos.set(goose.pos.x+Math.sin(d.rot)*.6,.3,goose.pos.z+Math.cos(d.rot)*.6);d.carryObj=null;d.state='return';d.cd=4;P.fetches=(P.fetches||0)+1;sayText(d,'*drops it at your feet* *tail wags*',true);toast(`<em>Good girl.</em>Biscuit brought it back (${Math.min(3,P.fetches)}/3).`);if(P.fetches>=3)complete('fetch');}}
 else{tx=PRIYA.pos.x;tz=PRIYA.pos.z;sp=3.5;if(dist(d.pos,PRIYA.pos)<1.8)d.state='heel';}
 if(Math.hypot(tx-d.pos.x,tz-d.pos.z)>.15){walk(d,tx,tz,sp,dt);d.ph+=dt*d.spd*9;}else d.spd=0;
 d.pos.y=groundY(d.pos.x,d.pos.z)>0?.1:0;d.g.position.copy(d.pos);d.g.rotation.y=d.rot;d.legs.forEach((l,i)=>l.rotation.x=Math.sin(d.ph+(i%2?Math.PI:0)+(i>1?Math.PI/2:0))*.7*clamp(d.spd/2,0,1));d.tail.rotation.z=Math.sin(G.t*14)*.5;
 const lp=d.leash.geometry.attributes.position;if(d.state==='heel'){PRIYA.h.arms[0].hand.updateMatrixWorld(true);const hp=V().setFromMatrixPosition(PRIYA.h.arms[0].hand.matrixWorld);lp.setXYZ(0,hp.x,hp.y,hp.z);lp.setXYZ(1,d.pos.x+Math.sin(d.rot)*.22,.42,d.pos.z+Math.cos(d.rot)*.22);d.leash.visible=true;}else d.leash.visible=false;lp.needsUpdate=true;d.leash.geometry.computeBoundingSphere();}
function endDog(ok){const d=DOG;d.state='return';d.cd=12;P.dogOn=false;if(ok){toast('<em>Escaped.</em>Biscuit has lost interest.');complete('dog');}}

/* ---------- objects update ---------- */
function restoreCarry(n){if(n.carry)return;const o=OBJS.find(o=>o.handOf&&o.owner===n.id&&o.heldBy===n);if(o)n.carry=o;}
let SLIPPY=[];
function slip(n,o){if(n.state==='slip'||n.sit)return;n.state='slip';n.stateT=2.4;n.slipCD=6;n.sayCD=0;say(n,'slip',true);if(n.carry)dropFrom(n);
 if(o){o.rest=false;o.vel.set(Math.sin(n.rot)*3,.6,Math.cos(n.rot)*3);o.spin=9;}
 sNoise(n.pos,{len:.25,type:'bandpass',f:2000,q:1,vol:.3});setTimeout(()=>sTone(n.pos,180,80,.25,'triangle',.35),350);
 chaos(8,`${n.name} slipped`+(o?' on a banana':' over Sheldon'),n.pos);P.slipped.add(n.id);if(P.slipped.size>=3)complete('slip');if(P.slipped.size===2&&!G.slipPost){G.slipPost=1;post('Westhaven Neighbors (Admin)','Why are there banana peels everywhere. Who is doing this.');}}
const _w=V();
function objUpdate(o,dt){if(o.gone){if(o.respawn&&G.t>o.respawn){o.gone=false;o.mesh.visible=true;o.pos.copy(o.home);o.rest=true;o.vel.set(0,0,0);o.respawn=0;if(o.owner==='ed'&&dist(ED.pos,goose.pos)<25)say(ED,'back',true);}return;}
 const m=o.mesh;m.visible=!o.inHopper&&!(o.heldBy&&o.heldBy.active===false&&!o.heldBy.isFriend&&o.heldBy!==goose);
 if(o.heldBy===goose&&o.worn){const hA=GLB.ok?GLB.headA:GZ.head;hA.updateMatrixWorld(true);_w.set(0,.07,0).applyMatrix4(hA.matrixWorld);o.pos.copy(_w);m.position.copy(_w);m.rotation.set(GZ.hpitch,goose.h+GZ.hyaw,0,'YXZ');m.scale.setScalar(.62);return;}
 m.scale.setScalar(1);
 if(o.heldBy===goose){const t=billTip();o.pos.set(t.x,t.y-o.h*.45,t.z);m.position.copy(o.pos);m.rotation.set(0,goose.h+(o.kind==='baguette'||o.kind==='paper'?Math.PI/2:0),0);return;}
 if(o.heldBy&&(o.heldBy.vcarry||o.heldBy.garb)){const c=o.heldBy;_w.set(o.fkx||0,(o.fky||0)+(o.h||.3)*.5,o.fkz||0);(c.type==='forklift'?c.forks:o.inClaw?c.claw:c.g).localToWorld(_w);o.pos.copy(_w);m.position.copy(_w);m.rotation.set(0,c.hd,0);return;}
 if(o.heldBy&&(o.heldBy.isFriend||o.heldBy===DOG)){const f=o.heldBy;o.pos.set(f.pos.x+Math.sin(f.rot)*(f===DOG?.5:.38),f===DOG?.32:.2,f.pos.z+Math.cos(f.rot)*(f===DOG?.5:.38));m.position.copy(o.pos);m.rotation.set(0,f.rot,0);return;}
 if(o.heldBy){const n=o.heldBy;if(o.headOf&&n.carry!==o){n.h.head.updateMatrixWorld(true);_w.set(0,n.h.hatY||.09,-.01).applyMatrix4(n.h.head.matrixWorld);m.position.copy(_w);m.rotation.set(n.h.head.rotation.x,n.rot,0);o.pos.copy(_w);}else{n.h.arms[1].hand.updateMatrixWorld(true);_w.setFromMatrixPosition(n.h.arms[1].hand.matrixWorld);o.pos.set(_w.x,_w.y-o.h*.5,_w.z);m.position.copy(o.pos);m.rotation.set(0,n.rot,0);}return;}
 const gd=dist(o.pos,goose.pos);
 if(o.tipped){o.tip=Math.min(1,o.tip+dt*4);m.rotation.set(Math.cos(o.tipDir)*o.tip*Math.PI/2,0,-Math.sin(o.tipDir)*o.tip*Math.PI/2);m.position.set(o.pos.x,o.pos.y+o.tip*.3,o.pos.z);if(G.t-o.tipAt>90&&gd>25){o.tipped=false;o.tip=0;}return;}
 // bump from goose
 if(gd<o.r+.35&&Math.abs(goose.speed)>(o.pos.y>.3?3.5:.6)&&!goose.air){const f=fwd();if(o.kind==='trashcan'||o.kind==='paintcan'||o.kind==='grill'){if(goose.speed>4)tipCan(o);}else{o.rest=false;{const k=EQ('overalls')?2:1;o.vel.set(f.x*Math.abs(goose.speed)*1.3*k,(1.2+Math.abs(goose.speed)*.25)*k,f.z*Math.abs(goose.speed)*1.3*k);}o.spin=rand(-5,5);if(o.product&&o.pos.y>.3&&!o.knocked){o.knocked=1;chaos(2,`Knocked ${o.name} off the shelf`,goose.pos);}}}
 if(o.rest){m.position.copy(o.pos);m.rotation.set(0,o.rotY,0);return;}
 if(o.thrown){o.thrownT+=dt;const sp=o.vel.length();
  if(o.kind==='frisbee'&&o.pos.y>.08){o.vel.y-=(o.vel.y>0?10:3.2)*dt;o.vel.y=Math.max(o.vel.y,-1.6);o.vel.x*=Math.exp(-.25*dt);o.vel.z*=Math.exp(-.25*dt);const cv=o.curve||0;const vx=o.vel.x,vz=o.vel.z;o.vel.x=vx*Math.cos(cv*dt)-vz*Math.sin(cv*dt);o.vel.z=vx*Math.sin(cv*dt)+vz*Math.cos(cv*dt);o.vel.y+=18*dt;}
  if(sp>2.5){for(const n of NPCS){if(n.active===false||o.hitSet.has(n.id))continue;const h0=n.h2||1.85;if(Math.hypot(n.pos.x-o.pos.x,n.pos.z-o.pos.z)<.55&&o.pos.y>.2&&o.pos.y<h0+.1){o.hitSet.add(n.id);bonk(n,o);if((o.mass||0)>=1.2&&sp>5)blastNPC(n,o.pos.x-o.vel.x*.2,o.pos.z-o.vel.z*.2,sp*.8,`Flattened ${n.name} with ${o.name.replace(/^(.*?)'s /,'')}`);o.vel.multiplyScalar(-.3);o.vel.y=Math.abs(o.vel.y)+1;break;}}
   if(sp>4)for(const c of ALLCARS()){if(o.hitSet.has(c))continue;if(Math.hypot(c.pos.x-o.pos.x,c.pos.z-o.pos.z)<1.3&&o.pos.y<c.roofY+.3){o.hitSet.add(c);if(c.parked)carAlarm(c);else if(c.hornCD<=0){c.hornCD=2;sHorn(c.pos);say(c,'block');}sTone(c.pos,600,300,.08,'square',.2);o.vel.multiplyScalar(-.25);break;}}}}
 o.vel.y-=18*dt;o.pos.addScaledVector(o.vel,dt);const gy=inPond(o.pos.x,o.pos.z,.95)?wY(o.pos.x,o.pos.z)-.09:surfaceY(o.pos.x,o.pos.z,o.pos.y);
 if(o.pos.y<=gy){o.pos.y=gy;if(o.vel.y<-2.5){o.vel.y*=-(o.kind==='ball'?.6:.25);}else o.vel.y=0;const fr=Math.exp(-(o.kind==='ball'?1.2:7)*dt);o.vel.x*=fr;o.vel.z*=fr;o.spin*=fr;
  if(inPond(o.pos.x,o.pos.z,.95)){o.vel.x+=Math.sin(G.t+o.pos.z)*.1*dt;}
  if(o.vel.lengthSq()<.004&&o.vel.y===0){o.rest=true;if(o.thrown){o.thrown=false;dogFetch(o);}}}
 collide(o.pos,o.r,o.pos.y);o.rotY+=o.spin*dt;m.position.copy(o.pos);m.rotation.set(0,o.rotY,0);}


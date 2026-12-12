/* ---------- goose health ----------
   100 hp. Fire, cars, crashes and explosions hurt. It comes back slowly if you stay out of trouble, faster if you eat.
   At zero: GOOSED. You wake up at your nest, a vet bill lighter, and the police have lost interest. */
const HP={v:100,lastHit:-99,dead:false,deadT:0,why:''};
const GOOSEDLINES={car:['Hit by a car. The car is fine.','You lost a game of chicken. To a Buick.','Westhaven traffic: 1. Goose: 0.'],fire:['Well done. Medium-well, actually.','Turns out feathers are flammable.','You smell like a holiday dinner.'],
 boom:['You were the explosion’s closest friend.','You flew. Briefly. Not on purpose.','Somewhere, a car alarm is still going.'],crash:['Seatbelts exist. Thumbs would have helped.','You drove into something harder than you.','The airbag deployed. You do not fit an airbag.'],
 dryer:['Tumble dry, low. You chose high.','Mr. Park is filling out a form.'],bail:['You tucked. You did not roll.','The road won.'],fight:['Tank sends his regards.','You honked at the wrong raccoon.','Prison is hard on a goose.'],other:['Goose down. Literally.','That’ll leave a mark.','Even geese have limits.']};
function hpEl(){let o=$('goosed');if(o)return o;const st=document.createElement('style');st.textContent=`#goosed{position:fixed;inset:0;z-index:90;display:none;align-items:center;justify-content:center;flex-direction:column;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,0,0,.05),rgba(0,0,0,.6))}
#goosed.on{display:flex}#goosed h1{font-family:Anton,Impact,sans-serif;font-size:clamp(64px,13vw,170px);color:#e0262b;letter-spacing:.04em;margin:0;text-shadow:0 4px 0 #2a0505,0 0 40px rgba(0,0,0,.7);transform:scale(1.25);opacity:0;transition:transform 1.2s cubic-bezier(.2,.8,.2,1),opacity .6s}
#goosed.in h1{transform:scale(1);opacity:1}#goosed p{color:#f3ece0;font:600 clamp(15px,1.8vw,22px) Inter,Arial;margin:6px 0 0;text-shadow:0 2px 6px #000;opacity:0;transition:opacity .8s .9s}#goosed.in p{opacity:1}
#hurtfx{position:fixed;inset:0;pointer-events:none;z-index:40;opacity:0;background:radial-gradient(ellipse at center,rgba(200,0,0,0) 45%,rgba(200,0,0,.55));transition:opacity .5s}
#hpbar i{background:#e0484b}#hpbar.low i{animation:hplow .8s infinite}@keyframes hplow{50%{opacity:.35}}
#c.goosed{filter:grayscale(.85) contrast(1.1) brightness(.85);transition:filter 1.2s}`;document.head.appendChild(st);
 o=document.createElement('div');o.id='goosed';o.innerHTML='<h1>GOOSED</h1><p id="goosedwhy"></p>';document.body.appendChild(o);const f=document.createElement('div');f.id='hurtfx';document.body.appendChild(f);return o;}
function hurtGoose(amt,why){if(HP.dead||!G.started||G.loading||amt<=0)return;amt/=skillMul('toughness');detHurt(amt,why);if(has('numb'))amt*=.6;qev('hurt',{s:amt});skXP('toughness',Math.min(3,amt*.12));if(EQ('hardhat'))amt*=.7;if(EQ('firehelmet')&&why==='fire')amt*=.3;if(EQ('bikehelmet')&&why==='crash')amt*=.6;
 HP.v=Math.max(0,HP.v-amt);HP.lastHit=G.t;hpEl();const f=$('hurtfx');f.style.transition='none';f.style.opacity=String(clamp(.25+amt/40,.3,1));void f.offsetWidth;f.style.transition='opacity .9s';f.style.opacity='0';
 if(amt>6)sTone(goose.pos,620,300,.12,'sawtooth',.06);if(HP.v<=0)goosed(why);}
function healGoose(n){if(HP.dead)return;HP.v=Math.min(100,HP.v+n);}
const KOTITLE={car:'FLATTENED',fire:'COOKED',boom:'COOKED',crash:'TOTALED',fight:'TENDERIZED',dryer:'TUMBLED',bail:'SKIDDED'};
function koKind(why){why=String(why||'');return /bail/i.test(why)?'bail':KOTITLE[why]?why:'other';}
function goosed(why){why=koKind(why);HP.dead=true;HP.deadT=0;HP.why=why;const o=hpEl();o.querySelector('h1').textContent=KOTITLE[why]||'GOOSED';$('goosedwhy').textContent=pick(GOOSEDLINES[why]||GOOSEDLINES.other);o.classList.add('on');void o.offsetWidth;o.classList.add('in');$('c').classList.add('goosed');
 if(DRV.car){const c=DRV.car;exitCar();if(!G.prison)gooseRagdoll(rand(-4,4),5,rand(-4,4));c.stopT=3;}else if(!goose.rag&&!G.prison)gooseRagdoll(rand(-2,2),2.5,rand(-2,2));
 if(goose.holding)dropHeld(true);G.cut=Math.max(G.cut||0,5.2);sTone(null,330,90,1.6,'sawtooth',.12);sTone(null,220,60,1.8,'triangle',.1,.15);SAVE.goosed=(SAVE.goosed||0)+1;}
function hpRespawn(){const o=$('goosed');o.classList.remove('in','on');$('c').classList.remove('goosed');HP.dead=false;HP.v=100;HP.lastHit=G.t;if(goose.rag)gooseRagEnd(false);
 goose.speed=0;goose.push.set(0,0,0);goose.vy=0;goose.air=false;goose.sit=false;goose.sleep=false;goose.swim=false;
 if(G.prison){const P=G.prison;goose.pos.set(PX+MYCELL.x+.6,0,PZ+MYCELL.z+.3);goose.h=Math.PI;P.served=Math.min(P.sentence,P.served);toast('<em>Infirmary.</em>The nurse is a badger. She was not gentle. You’re back in your cell.');return;}
 const bill=Math.min(SAVE.bread,Math.max(3,Math.min(60,Math.round(SAVE.bread*.1))));if(bill)addBread(-bill,'',true);
 for(const r of RESP.slice()){scene.remove(r.car.g);for(const m of r.crew)scene.remove(m.h.g);}RESP.length=0;HELI.on=false;HELI.g.visible=false;HELI.spot.intensity=0;HELI.cone.visible=false;
 if(INSIDE)exitInterior();G.menace=0;G.level=0;goose.pos.set(NEST.x+1.2,0,NEST.z);goose.h=Math.PI/2;cam.yaw=0;
 toast(`<em>Back at the nest.</em>Westhaven Animal Hospital patched you up. Vet bill: ${bill} bread. The police lost interest.`);post('Westhaven Animal Hospital','We treated a goose today. It bit the vet, the receptionist and the X-ray machine. It is doing fine.');}
function hpUpdate(dt){if(!G.started)return;hpEl();if(HP.dead){HP.deadT+=dt;if(HP.deadT>5)hpRespawn();}
 else if(G.t-HP.lastHit>6&&HP.v<100)HP.v=Math.min(100,HP.v+dt*(goose.sit||goose.sleep?6:2.5));
 const b=$('hpbar');if(b){b.firstChild.style.width=HP.v+'%';b.classList.toggle('low',HP.v<30&&!HP.dead);}}
/* fast-forward: the town runs at the clock's speed (fast-forward caps at 6x so cars don't skip junctions) */
function worldMul(){return !G.started||G.prison||INSIDE?1:G.speed>3?6:G.speed;}
function update(dt){G.t+=dt;G.rapidCD-=dt;hpUpdate(dt);if(G.cut>0)G.cut=Math.max(0,G.cut-dt);
 if(G.started)gooseUpdate(dt);
 gooseAnim(dt);stepUpdate(dt);
 if(G.prison){prisonUpdate(dt);}else{
 const npcStep=dt=>{for(const n of NPCS){scheduleCheck(n,!n.blockId);if(n.fight&&n.town)brawlNPC(n,dt);else npcUpdate(n,dt);detNPC(n,dt);if(n.active===false)continue;n.lastSpd=n.spd;n.h.hop=n.hop;const seated=n.sit&&n.mode==='sit';const w0=n.route[n.ri];n.pos.y=seated?((w0&&w0[5])||0):Math.max(0,surfaceY(n.pos.x,n.pos.z,n.pos.y+.1));n.h.g.position.copy(n.pos);n.h.g.rotation.y=n.rot;if(n.rag)continue;ragPrep(n);humanNpcMood(n);animHuman(n.h,dt,n.mode,n.spd,G.t);if(n.fight&&n.town)brawlPose(n);if(n.ragBlend){ragBlendStep(n,dt);continue;}
  const gd=dist(n.pos,goose.pos);const watchR=G.level>=2||G.t-G.lastChaos<6?10+G.level*2:3.5;if(gd<watchR&&n.mode!=='sit'&&!goose.hidden){const rel=angD(n.rot,Math.atan2(goose.pos.x-n.pos.x,goose.pos.z-n.pos.z));n.h.head.rotation.y=lerp(n.h.head.rotation.y,clamp(rel,-1.1,1.1),.12);}else n.h.head.rotation.y*=.9;}};
 {const wm=worldMul(),ns=Math.max(1,Math.ceil(dt*wm/.05)),wdt=dt*wm/ns;for(let si=0;si<ns;si++){npcStep(wdt);townUpdate(wdt);driversUpdate(wdt);wildUpdate(wdt);interiorsTick(wdt);cowsUpdate(wdt);dogUpdate(wdt);carsUpdate(wdt);birdsUpdate(wdt);friendsUpdate(wdt);}}
 critterTick(dt);fireUpdate(dt);econTick(dt);questTick(dt);if(G.started){respUpdate(dt);heliUpdate(dt);}farCull(dt);
 if(GZ.sirenL&&SAVE.equip.sirenhat){const fl=Math.sin(G.t*14)>0;GZ.sirenL[0].material.emissiveIntensity=fl?3:.2;GZ.sirenL[1].material.emissiveIntensity=fl?.2:3;}
 SLIPPY=OBJS.filter(o=>o.slippery&&!o.gone&&!o.heldBy&&o.pos.y<.25);
 treesUpdate(dt);hydUpdate(dt);boxesUpdate(dt);physUpdate(dt);}
 for(const o of OBJS)objUpdate(o,dt);
 lifeUpdate(dt);moneyUpdate(dt);sbUpdate(dt);wxUpdate(dt);wpUpdate(dt);
 // particles
 stinkTick(dt);for(const f of FEATH){if(f.t<=0)continue;f.t-=dt;f.vel.y=Math.max(f.vel.y-3*dt,-.6);f.vel.x*=.98;f.vel.z*=.98;f.m.position.addScaledVector(f.vel,dt);f.m.rotation.set(G.t*3+f.t,G.t*2,G.t);if(f.m.position.y<.02){f.m.position.y=.02;f.vel.set(0,0,0);}if(f.t<=0)f.m.visible=false;}
 for(const r of RIPS){if(r.t<=0)continue;r.t-=dt;const k=1.4-r.t;r.m.scale.setScalar(.2+k*1.2*r.s);r.m.material.opacity=Math.max(0,r.t/1.4)*.5;}
 TX.water.offset.x+=dt*.01;TX.water.offset.y+=dt*.006;
 // doors
 let near=dist(goose.pos,{x:19,z:37})<3.5;for(const n of NPCS)if(n.active!==false&&dist(n.pos,{x:19,z:37})<3)near=true;
 for(const d of doorPanels){const tx=d.x0+(near?d.open:0);d.m.position.x=lerp(d.m.position.x,tx,1-Math.exp(-6*dt));}
 const op=Math.abs(doorPanels[0].m.position.x-doorPanels[0].x0)>1.5;doorCol.h=op?-1:8;if(near&&!G.doorWas){sTone(V(19,0,37),900,900,.05,'sine',.05);}G.doorWas=near;
 if(!G.started)return;
 if(G.prison){hudUpdate(dt);updBubbles(dt);timeUpdate(0);return;}
 // menace
 const quiet=G.t-G.lastChaos>6;if(AC&&LOOPS.engine){let best=0;for(const c of cars){const d=dist(c.pos,goose.pos);best=Math.max(best,clamp(1-d/22,0,1)*clamp(c.v/8,.25,1));}setLoop('engine',best*.55*1,.8+best*.4);
  const walking=!goose.air&&!goose.swim&&!goose.sit&&Math.abs(goose.speed)>.3;const grass=!onWalk(goose.pos.x,goose.pos.z)&&!onRoad(goose.pos.x,goose.pos.z)&&!goose.inStore&&goose.pos.y<.5;const sv=walking?clamp(Math.abs(goose.speed)/4,.25,.8):0;setLoop('steps_grass',0);setLoop('steps_hard',0);setLoop('chainsaw_idle',goose.holding&&goose.holding.kind==='chainsaw'&&!G.sawing?.45:0);}
 let decay=quiet?(1+G.level*.4)*(SAVE.nest>=2&&goose.sit&&Math.hypot(goose.pos.x-NEST.x,goose.pos.z-NEST.z)<2?2:1):0;if(goose.swim)decay+=1.8;if(goose.hidden)decay+=2.2;if(goose.sleep)decay+=3;if(DRV.car&&DRV.car.v<1&&inGarage(DRV.car.pos.x,DRV.car.pos.z))decay+=2.5;if(SAVE.fugitive&&EQ('jumpsuit'))decay*=.5;decay*=(EQ('shades')?1.5:1)*(EQ('halo')?1.25:1);G.menace=clamp(G.menace-decay*dt,0,MAXM);
 const lv=levelOf(G.menace);if(lv>G.level){toast(`<em>Menace up</em>${LEVELS[lv][1]}`,'bad');const lp=LVPOST[lv]||LVPOST_EXTRA[lv-6];if(!G.lvPosted[lv]&&lp){G.lvPosted[lv]=1;setTimeout(()=>post(lp[0],lp[1]),1200);}if(lv>=6)banner('MENACE LEVEL '+lv,LEVELS[lv][1],lv===6?'Westhaven PD is in pursuit.':lv===7?'The feds are here. And a helicopter.':'Everyone is coming. Everyone.');if(lv>=8)complete('mostwanted');}
 G.level=lv;G.maxLevel=Math.max(G.maxLevel,lv);
 if(lv>=5&&!P.legendArmed&&!SAVE.done.includes('legend')){P.legendArmed=true;banner('PUBLIC ENEMY NO. 1','The whole town knows you','Now cool off to Local Pest without getting caught.');}
 if(P.legendArmed&&lv<=1){P.legendArmed=false;complete('legend');}
 if((lv>=4||(lv>=3&&G.chadCalled))&&!DALE.active)spawnDale();
 if(P.honkSet.size&&G.t-P.honkT>120){P.honkSet.clear();}
 updBubbles(dt);hudUpdate(dt);timeUpdate(0);}
function frame(now){requestAnimationFrame(frame);if(!G.started&&document.readyState!=="complete"){last=now;return;}/* (12-12) no title-screen renders until the page has loaded: software GL spent most of the load drawing frames */const dt=Math.min(.05,(now-last)/1000);last=now;fpsTick((now-(frame.p||now))/1000||.016);frame.p=now;
 if(CSN.on){csFrame(dt);sky.position.copy(camera.position);csRender(scene,camera);return;}
 if(!G.paused&&!G.tab&&!G.dlg&&!G.loading&&!WR.on){update(dt);timeUpdate(G.started?dt:0);wxLight();}
 if(G.started)csTick(dt);
 if(G.started)mdTick(dt);
 if(WR.on)wrCam(dt);else if(G.started)camUpdate(G.paused||G.tab?0:dt);else menuCam(dt);
 sky.position.copy(camera.position);inkRender(scene,camera);}
applyNormalMaps();
timeUpdate(0);
Math.random=TRUE_RANDOM;// the build is done: play is random again
$('loadnote').textContent='Desktop browser with keyboard and mouse recommended. Unlocks are saved in this browser.';
requestAnimationFrame(frame);
})();

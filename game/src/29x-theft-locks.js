/* =====================================================================
   LOCKED CARS AND PEOPLE WHO WANT THEIR STUFF BACK
   Parked cars: most are locked (Mods: "Unlocked parked cars", 10% by
   default). V at a locked car: pick the lock (Space sets each pin; a
   bad pick can set off the alarm) or smash the window (loud, the alarm
   goes, witnesses remember). Once you've been in a car it stays open.
   Theft: the owner reacts in character. Some chase you, some square up
   and fight you for it, some call the police, and some say nothing and
   come for it later, wherever you left it. Bystanders shout "THIEF".
   ===================================================================== */
const LOCKTYPES=new Set(['sedan','suv','sports','limo','pickup','van']);
function carLocked(c){if(!c||!c.parked||c.stolen||c.two||c.isTruck||c.garb||c.ice||!LOCKTYPES.has(c.type)||c.boat)return false;
 if(c.lockState===undefined)c.lockState=Math.random()<modv('unlocked')?'open':'locked';return c.lockState==='locked';}
function carBreakIn(c,how){c.lockState='open';if(how==='smash'){const p=c.parts&&c.parts.find(p=>p.k==='glass'&&!p.off);if(p)partOff(c,p,0,0,20);else sNoise(c.pos,{len:.25,type:'highpass',f:3500,vol:.35});
  c.alarmT=0;carAlarm(c,true);chaos(10,'Smashed a car window',c.pos);for(const n of NPCS){if(n.active===false||n.role==='animal')continue;if(dist(n.pos,c.pos)<14){sayText(n,pick(['Did that goose just— the WINDOW?','HEY! That’s somebody’s car!','I’m getting this on video.','Oh, come ON.']),true);n.annoy+=1;break;}}}
 enterCar(c);}
{const _s=stealPress;stealPress=function(){if(!goose.rag&&!G.prison&&!DRV.car&&!LOCK.on){const c=nearestStealable();if(c&&carLocked(c)){const lv=skLv('lockpick'),need=c.type==='sports'||c.type==='limo'?4:3;
  showDlg(carLabel(c).replace(/^./,m=>m.toUpperCase()),'Locked. Somebody actually locked it.',[[`Pick the lock (Lockpicking ${lv})`,()=>lockStart(need,'Car door',()=>{toast('<em>Click.</em>You’re in. Leave it nicer than you found it. You won’t.');carBreakIn(c,'pick');},()=>{if(Math.random()<.55){c.alarmT=0;carAlarm(c);}})],
   ['Smash the window (loud)',()=>carBreakIn(c,'smash')],['Leave it',()=>{}]]);return;}}
 return _s.apply(this,arguments);};}
DET.prompt.push(()=>{if(DRV.car||G.prison||LOCK.on)return null;const c=nearestStealable();return c&&carLocked(c)?'<span class="kbd">V</span> Locked: pick it or smash the window':null;});
/* ---------- theft ---------- */
function theftStyle(n){if(TOUGH.has(n.role))return 'fight';if(n.role==='kid')return 'cry';const h=hrand(n.id.length*7,(n.id.charCodeAt(0)||1)*3,(n.id.charCodeAt(1)||5));return h<.38?'chase':h<.58?'fight':h<.78?'police':'later';}
{const _sc=startChase;startChase=function(n,mode,obj){if(mode!=='retrieve'||!obj||!n||n.role==='animal')return _sc.apply(this,arguments);
 // the bystanders
 let joined=false;for(const w of NPCS){if(w===n||w.active===false||w.role==='animal'||w.role==='kid'||w.state!=='route'||w.sit)continue;if(dist(w.pos,goose.pos)>12)continue;
  if(Math.random()<.55)sayText(w,pick(['THIEF!','Hey! That’s not yours!','Somebody stop that goose!','Is nobody going to do anything?','I saw that.']),true);
  if(!joined&&Math.random()<.3){joined=true;w.theftFight=false;_sc.call(this,w,'retrieve',obj);sayText(w,'I got it, I got it!',true);}}
 const st=theftStyle(n);obj.stolenBy=n.id;
 if(st==='police'){n.state='react';n.stateT=3;sayText(n,pick(['That’s it. I’m calling the police.','Hello, 911? A goose. Yes, AGAIN.','I have it on my Ring camera, you know.']),true);G.menace=Math.min(100,(G.menace||0)+14);obj.backT=G.t+rand(40,80);return;}
 if(st==='later'){sayText(n,pick(['Fine. Fine. I know where you live.','Keep it. For now.','I will be getting that back.']),true);obj.backT=G.t+rand(25,55);return;}
 if(st==='cry'){sayText(n,pick(['MOOOOM! The goose took my—','That’s MINE! *sob*','I’m telling!']),true);G.menace=Math.min(100,(G.menace||0)+6);obj.backT=G.t+rand(30,60);return;}
 n.theftFight=st==='fight';if(n.theftFight)sayText(n,pick(['Oh, you want to do this? Let’s do this.','Put. It. Down.','You picked the wrong guy, bird.']),true);
 return _sc.apply(this,arguments);};}
DET.tick.push(dt=>{if(G.prison||INSIDE)return;
 // the fighters: catch up, and it's a fight instead of a snatch
 for(const n of NPCS){if(!n.theftFight)continue;if(n.state!=='chase'||n.cmode!=='retrieve'||n.active===false){if(n.state!=='chase')n.theftFight=false;continue;}
  if(dist(n.pos,goose.pos)<1.6&&!DRV.car&&!goose.air&&!(FIGHT.a&&FIGHT.a.fight&&FIGHT.a.fight.st!=='down')){n.theftFight=false;if(goose.holding)dropHeld(true);sayText(n,pick(['Drop it. Now we fight.','That’s MY lunch.','Square up.']),true);
   n.town=true;n.ox=0;n.oz=0;fightStart(n,'town');const s2=TOUGH.has(n.role)?{hp:85,dmg:11,spd:3.8}:{hp:60,dmg:9,spd:3.5};Object.assign(n.fight,{hp:s2.hp,max:s2.hp,dmg:s2.dmg,spd:s2.spd});chaos(6,`Got into a fight with ${n.name} over stolen goods`,n.pos);}}
 // coming back for it later, wherever it is
 G.theftT=(G.theftT||0)-dt;if(G.theftT>0)return;G.theftT=1;
 for(const o of OBJS){if(!o.owner||o.owner==='none'||o.gone||!o.home||!o.stolenOnce)continue;if(o.heldBy===goose){o.wasHeld=true;continue;}if(o.wasHeld){o.wasHeld=false;o.dropT=G.t;if(!o.backT||o.backT<G.t)o.backT=G.t+rand(20,50);}
  if(o.heldBy||!o.backT||G.t<o.backT||dist(o.pos,o.home)<1.5)continue;const n=NPCS.find(q=>q.id===o.owner);if(!n||n.active===false||n.state!=='route'||n.sit||n.insideHome)continue;
  o.backT=G.t+120;if(dist(n.pos,o.pos)>140)continue;n.state='chase';n.cmode='fetch';n.target=o;n.chaseT=-30;n.lostT=0;sayText(n,pick(['Right. Where did that goose put my—','I’m getting it back. Don’t try to stop me.','Mine. That’s mine.']),true);}});

/* =====================================================================
   THE FLOCK (stage 1)
   Wild geese live in gaggles around town: the lake, the duck pond, the river bank below the nest and the
   mini golf. Give one bread (T) and it joins you. The flock follows in a V, swims when you swim, flies when
   you fly or drive, and honks when you honk. U gives orders (follow, wait here, go home, let one go).
   Hiding in the flock: with enough geese close round you, nobody can say which goose it was. Police lose
   you the way they lose you in a hedge, and a crime done inside the flock has at most one witness who can
   pick you out. Being distinctive (anything worn, the jumpsuit most of all, holding something that is not
   food, feathers that aren't white) needs more geese for the same cover. The cover count is on the HUD.
   SAVE.flock.names keeps who joined; they come back near the nest when the game loads.
   ===================================================================== */
SPEC.goose={c:0xf4f2ec,headC:0xf4f2ec,bill:0xf07a1a,bird:true,s:1.25,name:'goose'};
const FLOCKNAMES=['Phyllis','Norm','Gail','Bernard','Roy','Trish','Walt','Hank','Joyce','Lyle','Marv','Dot','Clive','Irene','Stan','Opal','Vern','Deb','Bea','Mitch'];
const GAGGLES=[{name:'the lake',x:-100,z:-144,n:4,r:7},{name:'the duck pond',x:25,z:-157.5,n:4,r:5},{name:'the river bank',x:NEST.x+9,z:NEST.z+5,n:3,r:4},{name:'the mini golf',x:-30,z:-100,n:3,r:6}];
const FLOCK={wild:[],mem:[],mode:'follow',hid:false,hidT:0,said:0,max:12};
if(!SAVE.flock)SAVE.flock={names:[]};
/* critter() merges each group's meshes, so a part's geometry is already placed inside its group: find the bill by where
   it sits, and scale parts about their own centre (kidScale) instead of about the group's origin */
function kidCen(o){const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();return g.boundingBox.getCenter(V());}
function kidScale(o,sx,sy,sz,cy){const c=kidCen(o);o.scale.set(sx,sy,sz);o.position.set(c.x-c.x*sx,(cy??c.y)-c.y*sy,c.z-c.z*sz);}
function neckStretch(hd,L,neckC){const kids=hd.children.filter(c=>c.isMesh),nk=kids[0];hd.position.y=.16+.15*(L-1);
 if(nk){kidScale(nk,1,L,1,-.14-.11*(L-1));if(neckC)nk.material=M(neckC,{roughness:.9});}return kids;}
function flockMake(x,z,o){const m=critter(SPEC.goose);
 // a domestic goose: a longer neck, a bigger orange bill, a white rump
 if(m.head){const kids=neckStretch(m.head,1.75),bl=kids.slice(1).find(c=>kidCen(c).z>.08);if(bl)kidScale(bl,1.15,1.1,1.25);}
 scene.add(m.g);const a=Object.assign({m,pos:V(x,0,z),home:V(x,0,z),rot:rand(0,6.28),spd:0,y:0,wp:null,wt:rand(0,4),flee:0,honkCD:rand(2,9),fly:false},o||{});m.g.position.copy(a.pos);return a;}
for(const g of GAGGLES)for(let i=0;i<g.n;i++){const an=rand(0,6.28),r=rand(0,g.r*.6);FLOCK.wild.push(flockMake(g.x+Math.cos(an)*r,g.z+Math.sin(an)*r,{gag:g}));}
for(const nm of SAVE.flock.names.slice(0,FLOCK.max)){const an=rand(0,6.28);FLOCK.mem.push(flockMake(NEST.x+Math.cos(an)*3,NEST.z+Math.sin(an)*3,{name:nm,mem:true}));}
if(FLOCK.mem.length)FLOCK.mode='home';
function flockHonk(a,v){if(G.t<(a.hT||0))return;a.hT=G.t+.6;playFile('honk',a.pos,v||.35,rand(.82,1.12));critterReact&&critterReact(a.m,'angry');}
/* where the goose stands, for the water and the roofs */
function flockY(a,ref){if(inPond(a.pos.x,a.pos.z,.95))return wY(a.pos.x,a.pos.z)-.24;return Math.max(0,surfaceY(a.pos.x,a.pos.z,ref+.1));}
function flockStep(a,tx,tz,sp,dt){const dx=tx-a.pos.x,dz=tz-a.pos.z,d=Math.hypot(dx,dz);if(d<.15||sp<=0){a.spd=lerp(a.spd,0,Math.min(1,dt*6));return d;}
 const v=Math.min(sp,d/Math.max(dt,.016));a.spd=lerp(a.spd,v,Math.min(1,dt*5));a.pos.x+=dx/d*a.spd*dt;a.pos.z+=dz/d*a.spd*dt;
 const want=Math.atan2(dx,dz);a.rot+=angD(a.rot,want)*Math.min(1,dt*8);return d;}
/* cover: how many of the flock are close enough to hide you, and how many you need */
function flockNeed(){let d=0;for(const k in (SAVE.equip||{}))if(k!=='jumpsuit'&&EQ(k))d++;if(EQ('jumpsuit'))d+=3;if(goose.holding&&!goose.holding.food)d+=1;if(SAVE.feather&&SAVE.feather!=='white')d+=2;return 3+d;}
function flockCover(){let n=0;for(const a of FLOCK.mem)if(!a.away&&Math.hypot(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z)<4.4&&Math.abs(a.y-goose.pos.y)<1.6)n++;return n;}
function flockHides(){return !DRV.car&&!G.prison&&!INSIDE&&!(HELI.on&&HELI.fed)&&FLOCK.mem.length>0&&Math.abs(goose.speed||0)<3.6&&flockCover()>=flockNeed();}
{const _gu=gooseUpdate;gooseUpdate=function(dt){_gu.apply(this,arguments);FLOCK.hid=false;if(!goose.hidden&&flockHides()){goose.hidden=true;FLOCK.hid=true;}
 if(FLOCK.hid&&G.level>=2&&G.t>FLOCK.said){FLOCK.said=G.t+90;const n=flockCover()+1;toast(pick([`<em>The flock.</em>${n} geese. The police are looking at all of them. They are all looking back.`,`<em>Which one?</em>There are ${n} geese here. Officer Dan has a description: “a goose.”`,`<em>Hidden in the flock.</em>Nobody can say which goose it was. Including some of the geese.`]));}};}
{const _w=witnesses;witnesses=function(pos){const n=_w.apply(this,arguments);if(n>1&&(!pos||Math.hypot(pos.x-goose.pos.x,pos.z-goose.pos.z)<6)&&flockHides())return 1;return n;};}
/* every frame */
DET.tick.push(dt=>{const cp=camera.position;
 for(const a of FLOCK.wild){if(a.gone)continue;const far=Math.abs(a.pos.x-cp.x)+Math.abs(a.pos.z-cp.z)>110;a.m.g.visible=!far&&!G.region;if(far)continue;
  const gd=Math.hypot(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z);let tx,tz,sp;
  if(a.flee>0){a.flee-=dt;const an=Math.atan2(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z);tx=a.pos.x+Math.sin(an)*4;tz=a.pos.z+Math.cos(an)*4;sp=3.4;}
  else{a.wt-=dt;if(!a.wp||a.wt<=0){a.wt=rand(3,9);const an=rand(0,6.28),r=Math.random()*a.gag.r;a.wp={x:a.home.x+Math.cos(an)*r,z:a.home.z+Math.sin(an)*r};}tx=a.wp.x;tz=a.wp.z;sp=.7;
   if(gd<2.4&&Math.abs(goose.speed||0)>4&&!DRV.car){a.flee=1.6;flockHonk(a,.45);}
   if(gd<4&&gd>.9&&!goose.holding){tx=goose.pos.x;tz=goose.pos.z;sp=.5;}}
  if(DRV.car&&Math.hypot(a.pos.x-DRV.car.pos.x,a.pos.z-DRV.car.pos.z)<6){a.flee=1.5;flockHonk(a,.5);}
  flockStep(a,tx,tz,sp,dt);if(Math.hypot(a.pos.x-a.home.x,a.pos.z-a.home.z)>a.gag.r*2.2)a.wp={x:a.home.x,z:a.home.z};
  a.honkCD-=dt;if(a.honkCD<=0){a.honkCD=rand(8,26);if(gd<18)flockHonk(a,.22);}
  a.y=flockY(a,a.y);a.m.g.position.set(a.pos.x,a.y,a.pos.z);a.m.g.rotation.y=a.rot;critterAnim(a.m,dt,a.spd,{});a.m._t=G.t;}
 // the flock: a V behind you, both arms, nearest ranks first
 const h=DRV.car?DRV.car.hd||goose.h:goose.h,fx=Math.sin(h),fz=Math.cos(h),rx=Math.cos(h),rz=-Math.sin(h);
 const src=DRV.car?DRV.car.pos:goose.pos,air=!!DRV.car||goose.air||goose.glide;const stay=FLOCK.mode!=='follow'||G.prison;const J=FLOCK.job&&FLOCK.job.t>0?FLOCK.job:null,L=goose.holding&&goose.holding.flockLift||0;
 FLOCK.mem.forEach((a,i)=>{let tx,tz,sp,fly=false,ty=null;a.away=stay;
  if(G.prison||FLOCK.mode==='home'){if(!a.hp){const an=i*.9;a.hp={x:NEST.x+Math.cos(an)*(2+i*.25),z:NEST.z+Math.sin(an)*(2+i*.25)};}tx=a.hp.x;tz=a.hp.z;sp=2.2;}
  else if(stay){if(!a.wp2){const an=rand(0,6.28);a.wp2={x:a.pos.x+Math.cos(an)*.6,z:a.pos.z+Math.sin(an)*.6};}tx=a.wp2.x;tz=a.wp2.z;sp=.5;}
  else if(J&&i<J.k){a.hp=null;a.wp2=null;const an=i*6.283/J.k+G.t*(J.spin||0);tx=J.x+Math.sin(an)*J.R;tz=J.z+Math.cos(an)*J.R;sp=4.5;if(Math.hypot(tx-a.pos.x,tz-a.pos.z)>45){a.pos.set(tx+3,0,tz+3);a.y=surfaceY(tx,tz,a.y+.1);}if(Math.random()<dt*(J.loud||0))flockHonk(a,.35);}
  else if(L&&a.lift>0){a.hp=null;a.wp2=null;const an=(a.lift-1)*6.283/L+h;tx=src.x+Math.sin(an)*.8;tz=src.z+Math.cos(an)*.8;const d=Math.hypot(tx-a.pos.x,tz-a.pos.z);sp=Math.max(3.2,Math.abs(goose.speed||0)*1.3)*(d>1.2?2.2:1);if(d>45){a.pos.set(tx,0,tz);a.y=surfaceY(tx,tz,goose.pos.y+.1);}}
  else{a.hp=null;a.wp2=null;const rank=(i>>1)+1,side=i%2?1:-1;const back=rank*(air?1.9:.95)+.45,wide=rank*(air?1.5:.75)*side;
   tx=src.x-fx*back+rx*wide;tz=src.z-fz*back+rz*wide;
   const d=Math.hypot(tx-a.pos.x,tz-a.pos.z);sp=DRV.car?Math.max(9,Math.abs(DRV.car.sp||0)*1.25+6):Math.max(2.4,Math.abs(goose.speed||0)*1.15)*(d>3?1.8:1);
   if(d>45){a.pos.set(tx-fx*8,0,tz-fz*8);a.y=air?(DRV.car?4:goose.pos.y):surfaceY(tx,tz,goose.pos.y+.1);}
   if(air){fly=true;ty=(DRV.car?Math.max(3.4,src.y+3):goose.pos.y)+(i%3)*.25;}
   else if(Math.hypot(a.pos.x-src.x,a.pos.z-src.z)>6&&a.y<goose.pos.y-1.5)fly=true;}
  // keep a little apart
  for(let j=0;j<FLOCK.mem.length;j++){if(j===i)continue;const b=FLOCK.mem[j],dx=a.pos.x-b.pos.x,dz=a.pos.z-b.pos.z,dd=dx*dx+dz*dz;if(dd<.36&&dd>1e-4){const k=(.6-Math.sqrt(dd))*dt*3;a.pos.x+=dx*k;a.pos.z+=dz*k;}}
  flockStep(a,tx,tz,sp,dt);if(a.spd<.1&&!stay)a.rot+=angD(a.rot,h)*Math.min(1,dt*3);
  const gy=flockY(a,Math.max(a.y,ty===null?goose.pos.y:a.y));
  if(fly&&ty!==null)a.y=lerp(a.y,Math.max(gy,ty),Math.min(1,dt*2.5));else if(a.y>gy+.3){a.y=Math.max(gy,a.y-dt*5);fly=true;}else if(a.y<gy-.6){a.y=Math.min(gy,a.y+dt*6);fly=true;}else a.y=gy;
  a.fly=fly;a.m.g.position.set(a.pos.x,a.y,a.pos.z);a.m.g.rotation.y=a.rot;a.m.g.visible=true;critterAnim(a.m,dt,fly?3:a.spd,{fly});a.m._t=G.t;});});
/* recruiting */
function flockNearWild(){if(DRV.car||G.dlg||G.prison||INSIDE||G.region)return null;let best=null,bd=2.3;for(const a of FLOCK.wild){if(a.gone)continue;const d=Math.hypot(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z);if(d<bd){bd=d;best=a;}}return best;}
function flockJoin(a){const used=new Set(FLOCK.mem.map(m=>m.name));const nm=FLOCKNAMES.find(n=>!used.has(n))||('Goose '+(FLOCK.mem.length+1));
 a.gone=true;FLOCK.wild.splice(FLOCK.wild.indexOf(a),1);Object.assign(a,{name:nm,mem:true,flee:0,wp:null});FLOCK.mem.push(a);SAVE.flock.names=FLOCK.mem.map(m=>m.name);persist();
 if(FLOCK.mode==='home')FLOCK.mode='follow';flockHonk(a,.5);critterReact&&critterReact(a.m,'happy');
 const n=FLOCK.mem.length;toast(`<em>${esc(nm)} joined the flock.</em>`+(n===1?'A flock of one. It follows you now. Stand in a crowd of geese and nobody can say which one you are. Press U for orders.':pick([`Flock: ${n}. ${esc(nm)} has not said why.`,`Flock: ${n}. ${esc(nm)} ate the bread and stayed. That’s the deal.`,`Flock: ${n}. ${esc(nm)} looks at you. You look at ${esc(nm)}. It’s settled.`,`Flock: ${n}. Nobody voted.`])));
 // the gaggle refills overnight, more or less
 setTimeout(()=>{if(FLOCK.wild.filter(w=>w.gag===a.gag).length<a.gag.n){const an=rand(0,6.28);FLOCK.wild.push(flockMake(a.gag.x+Math.cos(an)*a.gag.r,a.gag.z+Math.sin(an)*a.gag.r,{gag:a.gag}));}},240000);}
function flockFeed(){const a=flockNearWild();if(!a)return false;
 if(FLOCK.mem.length>=FLOCK.max){toast(`<em>The flock is full.</em>Twelve geese. The thirteenth looks at the bread, looks at the twelve, and stays where it is.`);return true;}
 const food=goose.holding&&goose.holding.food?goose.holding:null;
 showDlg('A goose · '+a.gag.name,pick(['It looks at you. It looks at your beak. It is looking for bread.','It hisses. It is not personal. It is a goose.','It has one eye on you and one on the bread you might have.','It honks once, flatly, like a question it already knows the answer to.']),[
  ...(food?[[`Give it the ${esc(food.name||'food')}`,()=>{goose.holding=null;food.heldBy=null;food.gone=true;if(food.mesh)food.mesh.visible=false;if(food.g)food.g.visible=false;flockJoin(a);}]]:[]),
  [`Give it some bread (5 bread)`,()=>{if(!spend(5))return;flockJoin(a);}],
  ['Honk at it',()=>{doHonk(1);a.flee=1.2;flockHonk(a,.5);toast('<em>It honks back.</em>Louder. You’ve lost this one.');}],
  ['Leave',()=>{}]]);return true;}
{const _fi=friendInteract;friendInteract=function(){if(flockFeed())return;return _fi.apply(this,arguments);};}
DET.prompt.push(()=>flockNearWild()?'<span class="kbd">T</span> Feed the goose (it joins your flock)':null);
/* honk and the flock honks */
{const _dh=doHonk;doHonk=function(p){const r=_dh.apply(this,arguments);if(!G.prison)FLOCK.mem.forEach((a,i)=>{if(!a.away&&Math.hypot(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z)<30)setTimeout(()=>flockHonk(a,.3),120+i*90+Math.random()*120);});
 for(const a of FLOCK.wild)if(!a.gone&&Math.hypot(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z)<14)setTimeout(()=>flockHonk(a,.3),300+Math.random()*500);return r;};}
/* orders (U) */
function flockOrders(){if(!G.started||G.dlg||G.prison)return;const n=FLOCK.mem.length;
 if(!n){if(typeof crewCount==='function'&&crewCount()){crewRoster();return;}toast('<em>No flock.</em>Wild geese live at the lake, the duck pond, the river bank below your nest and the mini golf. They work for bread.');return;}
 const need=flockNeed(),cov=flockCover();
 showDlg(`Your flock · ${n} ${n===1?'goose':'geese'}`,`${FLOCK.mem.map(a=>a.name).join(', ')}.\n\nCover: ${cov} close by, ${need} needed to hide you${need>3?' (you stand out: '+[Object.keys(SAVE.equip||{}).some(k=>EQ(k))?'what you’re wearing':'',goose.holding&&!goose.holding.food?'what you’re carrying':'',SAVE.feather!=='white'?'your feathers':''].filter(Boolean).join(', ')+')':''}.</small>`,[
  ['Follow me',()=>{FLOCK.mode='follow';FLOCK.mem.forEach((a,i)=>setTimeout(()=>flockHonk(a,.25),i*80));}],
  ['Wait here',()=>{FLOCK.mode='wait';toast('<em>The flock waits.</em>They stand exactly where they are. They are good at this.');}],
  ['Go home to the nest',()=>{FLOCK.mode='home';FLOCK.mem.forEach(a=>a.hp=null);toast('<em>The flock goes home.</em>They walk. In a line. Across the road. Traffic stops.');}],
  ...(typeof crewRoster==='function'?[['The crew (specialists)',()=>setTimeout(crewRoster,60)]]:[]),
  ['Make a scene (distract the nearest person)',()=>{FLOCK.mode='follow';flockDistract();}],
  ['Let one go',()=>{const a=FLOCK.mem.pop();if(!a)return;SAVE.flock.names=FLOCK.mem.map(m=>m.name);persist();scene.remove(a.m.g);CRITS.delete(a.m);toast(`<em>${esc(a.name)} left.</em>No hard feelings. ${esc(a.name)} takes off and does not look back.`);}],
  ['Leave',()=>{}]]);}
KEYACT.push(['KeyU','Flock orders']);KEYDEF.KeyU='KeyU';try{const s=JSON.parse(localStorage.getItem('honk-keys')||'{}');KEYB.KeyU=s.KeyU||'KeyU';}catch(e){KEYB.KeyU='KeyU';}keyRev();KEYLBL[keyName('KeyU')]='KeyU';
addEventListener('keydown',e=>{if(e.code!=='KeyU'||e.repeat||!G.started)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;flockOrders();});
/* HUD: flock size and cover */
{const w=$('wallet');if(w){const el=document.createElement('div');el.id='flockn';el.style.cssText='font-size:12px;opacity:.85;margin-top:3px;display:none';w.after(el);}}
DET.slow.push(()=>{const el=$('flockn');if(!el)return;const n=FLOCK.mem.length;el.style.display=n?'':'none';if(!n)return;const need=flockNeed(),cov=flockCover();
 el.innerHTML=`Flock <b>${n}</b> <span style="opacity:.5">·</span> ${FLOCK.mode==='follow'?(FLOCK.hid?'<b style="color:#8fe07a">hidden in the flock</b>':`cover ${cov}/${need}`):FLOCK.mode==='wait'?'waiting':'at the nest'} <span class="kbd" style="font-size:10px">${esc(keyName(KEYB.KeyU))}</span>`;});
/* =====================================================================
   THE FLOCK (stage 2): heists
   Lift together: anything too heavy for a goose (toolbox, dumbbell, watermelon, grill, pallet, trash can) can
   be carried if enough of the flock is close: one extra goose per 1.5 kg over what you can lift. They walk
   round it with you; if they drift off, it drops. Make a scene (U): the flock surrounds the nearest person and
   honks; for twenty seconds that person sees nothing (not a witness, doesn't notice their things going).
   The bank vault: four geese can lean on the wheel. It takes longer than Rocco. The flock follows you indoors.
   ===================================================================== */
function flockLiftNeed(o){return Math.max(1,Math.min(6,Math.ceil((o.mass-(EQ('backpack')?5.5:2))/1.5)));}
function flockClose(){return FLOCK.mode==='follow'?flockCover():0;}
{const _gd=grabDrop;grabDrop=function(){if(!goose.holding&&!DRV.car){const o=grabTarget(),lim=EQ('backpack')?5.5:2;
  if(o&&o.mass>lim&&FLOCK.mem.length){const need=flockLiftNeed(o),have=flockClose();
   if(have>=need){const m=o.mass;o.mass=lim-.01;try{_gd.apply(this,arguments);}finally{o.mass=m;}
    if(goose.holding===o){o.flockLift=need;FLOCK.mem.forEach(a=>a.lift=0);FLOCK.mem.slice().sort((a,b)=>dist(a.pos,goose.pos)-dist(b.pos,goose.pos)).slice(0,need).forEach((a,k)=>a.lift=k+1);FLOCK.liftT=0;toast(`<em>Lift.</em>${need===1?'One goose':need+' geese'} and you. The ${esc(o.name).toLowerCase()} leaves the ground. Nobody is in charge.`);}return;}
   toast(`<em>Too heavy.</em>${esc(o.name)} needs ${need} of the flock close by. You have ${have}.`,'bad');goose.peckT=.25;return;}}
 const h=goose.holding;const r=_gd.apply(this,arguments);if(h&&goose.holding!==h)h.flockLift=0;return r;};}
DET.tick.push(dt=>{const o=goose.holding;if(!o||!o.flockLift)return;if(flockCover()<o.flockLift||FLOCK.mode!=='follow'){FLOCK.liftT=(FLOCK.liftT||0)+dt;if(FLOCK.liftT>1.6){o.flockLift=0;dropHeld(true);toast('<em>Dropped.</em>The flock wandered off. It was them holding it, mostly.');}}else FLOCK.liftT=0;});
DET.prompt.push(()=>{if(goose.holding||DRV.car||!FLOCK.mem.length)return null;const o=grabTarget();if(!o||o.mass<=(EQ('backpack')?5.5:2))return null;const need=flockLiftNeed(o),have=flockClose();
 return have>=need?`<span class="kbd">${esc(keyName(KEYB.KeyE))}</span> Lift the ${esc(o.name).toLowerCase()} together (${need} ${need===1?'goose':'geese'})`:`${esc(o.name)}: needs ${need} of the flock close by (${have} now)`;});
/* jobs: somewhere for the flock to stand and something to do there */
DET.tick.push(dt=>{const J=FLOCK.job;if(!J)return;J.t-=dt;if(J.n){J.x=J.n.pos.x;J.z=J.n.pos.z;J.n.distractT=Math.max(0,J.t);if(J.n.h&&J.n.state!=='hurt'){const a=FLOCK.mem[Math.floor(G.t*.7)%Math.max(1,J.k)];if(a)face(J.n,a.pos.x,a.pos.z,dt);}
  if(G.t>(J.sayT||0)){J.sayT=G.t+4.5;sayText(J.n,pick(['Shoo. SHOO.','Why are there so many.','Okay. Okay okay okay.','Somebody call someone.','I am not a bread person! I don’t have bread!','Is this about the pond?','They’re looking at me. All of them.']),true);}}
 if(J.t<=0){if(J.n)J.n.distractT=0;FLOCK.job=null;}});
function flockDistract(){let best=null,bd=16;for(const n of NPCS){if(n.active===false||n.role==='animal'||n.state==='hurt'||n.rag||n.sleep||n.h&&n.h.g.visible===false)continue;const d=dist(n.pos,goose.pos);if(d<bd){bd=d;best=n;}}
 if(!best){toast('<em>Nobody here.</em>The flock makes a scene anyway. Nobody sees it. It was a good scene.');return;}
 const k=Math.min(FLOCK.mem.length,Math.max(3,FLOCK.mem.length-1));FLOCK.job={n:best,x:best.pos.x,z:best.pos.z,R:1.3,k,t:20,spin:.6,loud:.5};best.distractT=20;
 toast(`<em>A scene.</em>${k} geese surround ${esc(best.name||'someone')}. For twenty seconds, ${esc(best.name||'they')} can see nothing but geese.`);chaos(3,'The flock made a scene',best.pos);}
{const _vo=sbVaultOpts;sbVaultOpts=function(){const o=_vo.apply(this,arguments);if(VAULT.open||VAULT.crack>0)return o;const have=flockClose();
 o.push([have>=4?'Put the flock on the wheel (4 geese)':`Put the flock on the wheel (needs 4 geese, ${have} close)`,()=>{if(flockClose()<4){toast('<em>Not enough geese.</em>The wheel needs four. Geese, that is. Not the wheel.');return;}
  VAULT.crack=16;FLOCK.job={x:VAULT.x,z:VAULT.z-.3,R:.9,k:4,t:16,spin:.35,loud:.3};toast('<em>Four geese lean on the wheel.</em>It turns. Slowly. Everyone pushes the same way, which has never happened before.');}]);return o;};}

/* ---------- open world, part 1: every resident's house can be broken into, and residents have cars ----------
   Break-ins: one shared interior (RH) anchors itself to whichever resident's house the goose is standing at
   (RHOMES; not the three story houses or the homes for sale, which have their own). Peck the front window three
   times, walk through. Whoever lives there and is home (asleep at night) reacts; the household remembers it, the
   rumor mill does the rest, and the Gazette runs it. The next morning the window is boarded (peck it open again).
   Each house has its own loot, re-rolled by week, thinner for three days after you cleaned it out.
   Cars: households get a car in the driveway (RCARS). Take one and the owners remember; bring it back to the
   driveway and they're grudgingly grateful; leave it somewhere and it's towed home overnight (or replaced, if
   Dmitri made it disappear). State: SAVE.rh {b:broken day, bd:boarded, l:looted day}, SAVE.rc {stolen day}. */
const plural_=l=>/(s|sh|ch|x|z)$/.test(l)?l+'es':l+'s',cap_=t=>t.charAt(0).toUpperCase()+t.slice(1);
if(!SAVE.rh)SAVE.rh={b:{},bd:{},l:{}};if(!SAVE.rc)SAVE.rc={};
const RHOMES=[];
{const seen=new Set();for(const r of TWN){const h=r.home;if(seen.has(h))continue;seen.add(h);const H=HOUSES[h.i];if(!H)continue;const f=H.face||h.face||1;
  const wx=H.x-f*2.6,wz=H.z+f*4.05;if(INTL.some(I=>(I.win&&Math.hypot(I.win.x-wx,I.win.z-wz)<4)||(I.door&&Math.hypot(I.door.x-H.x,I.door.z-(H.z+f*4))<6)))continue;
  RHOMES.push({h,i:h.i,x:H.x,z:H.z,f,win:{x:wx,z:wz},out:{x:wx,z:H.z+f*5.6,h:f>0?0:Math.PI},fam:TWN.filter(q=>q.home===h),last:h.last,addr:`${h.no} ${h.street}`});}}
const RH=interior('reshouse',{name:'A house',kind:'house',door:{x:NEST.x,z:NEST.z+1e4},win:null,out:{x:NEST.x,z:NEST.z+3,h:0},cx:NEST.x,cz:NEST.z,face:1,owner:'The owner'});
{const I=RH;buildRoom(I,16,11,0xe6dccb,0x9a7a5a,[[-1,-.7,-5.5,1.2],[-1,-.7,3.2,5.5],[3.5,8,-.3,0]]);
 furn(I,'sofa',-4.5,2.6,Math.PI);furn(I,'tvstand',-4.5,-.6);furn(I,'armchair',-7,0,Math.PI/2);furn(I,'table',-4.5,-3.5);furn(I,'shelf',-7.3,-4.6,Math.PI/2);
 furn(I,'bed',5.5,-3.4);furn(I,'dresser',2,-5.1);furn(I,'counter',5.5,4.6,Math.PI);furn(I,'fridge',7.4,2,-Math.PI/2);furn(I,'table',4,2.2);mergeStatic(I.bg);
 const h=makeHuman({skin:0xe2b08c,shirt:0x7a8aa0,pants:0x3a3a42,hair:0x5a4030});h.g.visible=false;I.home={h,pos:V(),rot:0,spd:0,name:'The owner',h2:1.9,sayCD:0,bubbleT:0,state:'away'};
 INTL.splice(INTL.indexOf(I),1);}
RH.cur=null;RH.loaded=null;
const RHLOOT=[['tv','{L} TV',-4.5,.56,-.6],['trophy','{L} bowling trophy',-7.3,1.26,-4.6],['jewelry','Jewelry box',2,.93,-5.1],['cake','Half a sheet cake',4,.83,2.2],['goldfish','Goldfish (in bowl)',-4.5,.83,-3.5],
 ['painting','Painting of a lighthouse',-1.2,1.5,0],['toaster','Toaster',5.5,.96,4.6],['trophy','“Best Chili 2019” trophy',-7.3,1.26,-4.6],['painting','Painting of the {L} dog',-1.2,1.5,0],['jewelry','Grandma’s brooch (in a box)',2,.93,-5.1]];
function rhLoot(H){const I=RH,key=H.i+':'+Math.floor((G.day||1)/7);if(RH.loaded===key)return;RH.loaded=key;
 for(const o of I.objs)if(!o.heldBy&&o!==goose.holding){o.gone=true;o.mesh.visible=false;o.pos.y=-50;}I.objs=I.objs.filter(o=>!o.gone);
 const thin=SAVE.rh.l[H.i]!==undefined&&(G.day||1)-SAVE.rh.l[H.i]<3;
 withSeed('rh'+key,()=>{const used=new Set();const n=thin?1:4+Math.floor(Math.random()*3);for(let k=0;k<30&&used.size<n;k++){const e=RHLOOT[Math.floor(Math.random()*RHLOOT.length)];const spot=e[2]+','+e[4];if(used.has(spot))continue;used.add(spot);
  loot(I,e[0],e[1].replace('{L}',`The ${plural_(H.last)}’`),e[2],e[3],e[4]);}});}
/* the glass and the plywood, per house */
const RHM={};
function rhGlass(H,on){const k=H.i;let m=RHM[k];if(!m){const t=ctex(128,96,(g,w,h)=>{g.fillStyle='#111';g.fillRect(0,0,w,h);g.strokeStyle='#cfe6f0';g.lineWidth=3;for(let i=0;i<9;i++){g.beginPath();g.moveTo(w/2,h/2);g.lineTo(Math.random()*w,Math.random()*h);g.stroke();}},false);
  const gl=mesh(new THREE.PlaneGeometry(1.5,1.25),new THREE.MeshBasicMaterial({map:t}),H.win.x,1.95,H.win.z+H.f*.06,scene,false);gl.rotation.y=H.f>0?0:Math.PI;
  const bd=mesh(new THREE.PlaneGeometry(1.75,1.45),BOARDM,H.win.x,1.95,H.win.z+H.f*.09,scene,false);bd.rotation.y=gl.rotation.y;m=RHM[k]={gl,bd};}
 m.gl.visible=on==='broken';m.bd.visible=on==='boarded';}
for(const H of RHOMES){if(SAVE.rh.b[H.i]!==undefined)rhGlass(H,'broken');else if(SAVE.rh.bd[H.i])rhGlass(H,'boarded');}
function rhNear(r=1.5){if(INSIDE||DRV.car)return null;let b=null,bd=r;for(const H of RHOMES){const d=Math.hypot(goose.pos.x-H.win.x,goose.pos.z-H.win.z);if(d<bd){bd=d;b=H;}}return b;}
function rhState(H){return SAVE.rh.b[H.i]!==undefined?'broken':SAVE.rh.bd[H.i]?'boarded':'whole';}
{const _pw=peckWindow;peckWindow=function(){const H=rhNear();if(!H||rhState(H)==='broken')return _pw.apply(this,arguments);
  RH.hk=RH.hk===H.i?RH.hk:H.i;if(RH.hkI!==H.i){RH.hkI=H.i;RH.hits=0;}RH.hits++;goose.peckT=.3;const wp=V(H.win.x,1.9,H.win.z);sNoise(wp,{len:.12,type:'highpass',f:3200,vol:.3});
  if(RH.hits>=3){RH.hits=0;const was=rhState(H);delete SAVE.rh.bd[H.i];SAVE.rh.b[H.i]=G.day||1;persist();rhGlass(H,'broken');sNoise(wp,{len:.6,type:'highpass',f:2600,vol:.7});puff(wp,8,0xcfe6f0);
   chaos(15,`Smashed a window at the ${plural_(H.last)}’`,V(H.win.x,0,H.win.z));toast(was==='boarded'?'<em>Plywood</em>It gives. It was nailed up by someone who has never nailed.':'<em>Crash.</em>Walk through the window to get in.');}
  else toast(`<em>Tap.</em>The ${rhState(H)==='boarded'?'plywood creaks':'glass cracks'} (${RH.hits}/3).`);return true;};}
{const _tp=townPrompt;townPrompt=function(){const r=_tp.apply(this,arguments);if(r)return r;const H=rhNear();if(!H)return null;const s=rhState(H);
  return s==='broken'?`The ${esc(H.last)}s’ · Walk through the broken window`:`The ${esc(H.last)}s’ · ${H.addr} · <span class="kbd">Click</span> Peck the ${s==='boarded'?'plywood':'window'} (3 times)`;};}
/* walking in, and who's home */
function rhEnter(H){const I=RH;I.cur=H;I.name=`The ${plural_(H.last)}’ house`;I.win={x:H.win.x,z:H.win.z};I.out=Object.assign({},H.out);I.face=H.f;I.cx=H.x;I.cz=H.z;
 const ad=H.fam.filter(r=>!r.kid),inn=ad.filter(r=>r.at==='home');const who=inn[0]||ad[0]||H.fam[0];I.home.name=who?who.first:'The owner';I.owner=I.home.name;rhLoot(H);
 enterInterior(I,'win');
 setTimeout(()=>{if(INSIDE!==I)return;const hm=I.home,night=G.time<6.5||G.time>22;
  if(!inn.length){hm.state='away';hm.h.g.visible=false;}else if(hm.state==='away'){hm.h.g.visible=true;if(night){hm.state='sleep';hm.pos.set(I.X(5.5),.55,I.Z(-3.4));hm.rot=0;}else{hm.state='chase';hm.pos.set(I.X(-7),0,I.Z(0));sayText(hm,pick(['Excuse me?!','GET OUT OF MY HOUSE.','Is that a goose? In my house?']),true);}}
  for(const r of ad)remember(r.n,inn.includes(r)?-18:-12,'broke into my house');
  twnNews(`Break-in at ${H.addr}. A front window, some feathers. The ${plural_(H.last)} ${inn.length?(night?'slept through most of it':'were home for all of it'):'came home to it'}. Police describe the suspect as “a goose” and then stop describing.`);},700);}
DET.tick.push(dt=>{if(INSIDE||DRV.car||G.cut>0||G.prison)return;const H=rhNear(.9);if(H&&rhState(H)==='broken')rhEnter(H);});
{const _ex=exitInterior;exitInterior=function(){const I=INSIDE;if(I===RH&&I.cur){const took=I.objs.filter(o=>o.heldBy||o===goose.holding||o.pos.distanceTo(o.home)>2).length;if(took)SAVE.rh.l[I.cur.i]=G.day||1;persist();}return _ex.apply(this,arguments);};}
/* the morning after: plywood */
DET.slow.push(()=>{const d=G.day||1;for(const H of RHOMES){const b=SAVE.rh.b[H.i];if(b!==undefined&&b<d&&!(INSIDE===RH&&RH.cur===H)){delete SAVE.rh.b[H.i];SAVE.rh.bd[H.i]=1;rhGlass(H,'boarded');persist();}}});

/* ---- residents' cars ---- */
const RCARS=[];
withSeed('westhaven-rcars',()=>{const C=[0x8d99a6,0x7b1e1e,0xe3e3df,0x23402e,0x1f4e79,0xc9c9c4,0x6b4a2b,0x3a3f45,0xd9822b,0x9a2b2b,0x5a6a7a,0xb8b090];let k=0;
 for(const H of RHOMES){if(RCARS.length>=18)break;if(!H.fam.some(r=>!r.kid&&r.arch!=='retiree')&&Math.random()<.6)continue;
  const x=H.x+(H.f>0?-3.6:3.6),z=H.z+(H.f>0?7:-7),hd=H.f>0?0:Math.PI;
  if(PARKED.some(c=>Math.hypot(c.pos.x-x,c.pos.z-z)<4))continue;if(CL.some(c=>c.h>.3&&c.x1>x-1.2&&c.x0<x+1.2&&c.z1>z-2.4&&c.z0<z+2.4))continue;if(onRoad(x,z))continue;
  const t=pick(['sedan','sedan','suv','pickup','sedan','suv']);const c=addParked(x,z,hd,t,C[k++%C.length]);c.rcar={H,x,z,hd};c.name=`The ${plural_(H.last)}’ car`;RCARS.push(c);}});
function rcLabel(c){return `the ${plural_(c.rcar.H.last)}’ ${carLabel(c).replace(/^an? /,'')}`;}
function rcHome(c){const R=c.rcar;if(DRV.car===c)return;unparkCar(c);if(c.chopped||c.burnt){c.chopped=false;c.burnt=false;c.g.visible=true;if(typeof carRepair==='function')carRepair(c);}
 c.pos.set(R.x,0,R.z);c.hd=R.hd;c.g.position.set(R.x,0,R.z);c.g.rotation.set(0,R.hd,0);c.dir={x:Math.sin(R.hd),z:Math.cos(R.hd)};c.parked=true;c.sp=0;c.v=0;parkCar(c);}
DET.tick.push(()=>{const c=DRV.car;if(!c||!c.rcar)return;const R=c.rcar;if(SAVE.rc[R.H.i]!==undefined)return;SAVE.rc[R.H.i]=G.day||1;persist();
 const ad=R.H.fam.filter(r=>!r.kid);for(const r of ad)remember(r.n,-10,'stole our car');
 const seen=ad.find(r=>r.n.active!==false&&r.n.h.g.visible&&dist(r.n.pos,goose.pos)<30);if(seen)sayText(seen.n,pick(['THAT’S MY CAR.','Is the goose… in my car?','I just washed that!']),true);});
DET.slow.push(()=>{const d=G.day||1;
 for(const c of RCARS){const R=c.rcar,s=SAVE.rc[R.H.i];if(s===undefined||DRV.car===c)continue;const home=Math.hypot(c.pos.x-R.x,c.pos.z-R.z)<4&&!c.chopped;
  if(home){delete SAVE.rc[R.H.i];persist();const ad=R.H.fam.filter(r=>!r.kid);for(const r of ad)remember(r.n,8,null,'brought our car back');
   const w=ad[0];toast(`<em>Returned.</em>You parked ${esc(rcLabel(c))} back in the driveway. ${w?esc(w.first)+' will find it there and say nothing about it for years.':''}`);continue;}
  if(s<d&&dist(c.pos,goose.pos)>40){const how=c.chopped?'A new one, same colour. The insurance man had questions. The answer was “a goose.”':c.burnt?'What was left of it was towed home. It has been replaced. It is still in the driveway.':'Found two streets over, parked across three spaces. It smelled like bread.';
   twnNews(`The ${plural_(R.H.last)}’ car, reported stolen from ${R.H.addr}, is back in the driveway. ${how}`);rcHome(c);delete SAVE.rc[R.H.i];persist();}}});

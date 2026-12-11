/* ---------- car lots and the parking garage ----------
   Honest Hank's Used Cars and Westhaven Motors (new and luxury) share the empty block in the south-east.
   Cars you buy are yours: no menace for getting in, and Dmitri won't take them. They live in the parking garage next door:
   drive in and stop to store one, or ask the attendant to bring one out. */
const CARMODELS=[
 {id:'rust',lot:'used',name:'1994 Rustbucket',type:'sedan',hex:0x8a6a4a,price:150,perf:.85,blurb:'Runs. Mostly. The radio only gets talk.'},
 {id:'scoot',lot:'used',name:'Zippy Scooter',type:'moped',hex:0x7fd1c7,price:120,perf:1,blurb:'Top speed: brisk walk.'},
 {id:'wagon',lot:'used',name:'Grandpa’s Wagon',type:'suv',hex:0xc9b48a,price:300,perf:.9,blurb:'Smells like butterscotch. Always will.'},
 {id:'work',lot:'used',name:'Work Truck',type:'pickup',hex:0xe8e8e0,price:450,perf:1,blurb:'Has a bed. For hauling. Or napping.'},
 {id:'party',lot:'used',name:'The Party Van',type:'van',hex:0x8e44ad,price:520,perf:.95,blurb:'Shag carpet. Questions not answered.'},
 {id:'comet',lot:'new',name:'Westhaven Comet',type:'sedan',hex:0x2e86c1,price:1200,perf:1.12,blurb:'Brand new. Five-star safety rating. Zero stars for goose-proofing.'},
 {id:'mallard',lot:'new',name:'Mallard SUV',type:'suv',hex:0x1f6e43,price:2100,perf:1.15,blurb:'Seats seven. Honks louder than you.'},
 {id:'thunder',lot:'new',name:'Thunderhonk 900',type:'moto',hex:0xc0392b,price:1800,perf:1.25,blurb:'Wings not included. You have your own.'},
 {id:'gt',lot:'new',name:'Gooseberry GT',type:'sports',hex:0xe84393,price:6500,perf:1.45,blurb:'0 to 60 in a honk.'},
 {id:'limo',lot:'new',name:'Swan Royale Limousine',type:'limo',hex:0x111114,price:9500,perf:1.1,blurb:'Comes with a minibar. The minibar is bread.'},
 {id:'gold',lot:'new',name:'Golden Gander',type:'sports',hex:0xd4a62a,price:22000,perf:1.62,blurb:'Solid gold paint. Not solid gold. We checked.'}];
const LOTS={used:{name:'Honest Hank’s Used Cars',x0:96,x1:118,z0:80,z1:100,sign:'HONEST HANK’S USED CARS',bg:'#c0392b',fg:'#f2c230'},new:{name:'Westhaven Motors',x0:122,x1:146,z0:80,z1:100,sign:'WESTHAVEN MOTORS',bg:'#1d2b44',fg:'#f4f4f4'}};
const PGAR={x0:122,x1:146,z0:103,z1:116,slots:[]};
{const pav=M(0x5a5a58,{roughness:.95});
 for(const k in LOTS){const L=LOTS[k];const g=new THREE.Group();scene.add(g);box(L.x1-L.x0,.04,L.z1-L.z0,pav,(L.x0+L.x1)/2,.02,(L.z0+L.z1)/2,g);
  for(let x=L.x0+3;x<L.x1-1;x+=4)box(.1,.01,4,M(0xf4f4f4),x,.05,L.z0+5,g);
  // a little office / showroom at the back, sign on a pole out front
  const ox=(L.x0+L.x1)/2,oz=L.z1-3.5;if(k==='new'){box(12,4.2,.3,new THREE.MeshStandardMaterial({color:col(0x9fd3e6),transparent:true,opacity:.35,roughness:.05,metalness:.6}),ox,2.1,oz-2.8,g);box(12.4,.3,6.4,M(0xf4f4f4),ox,4.3,oz,g);for(const sx of [-6,6])box(.3,4.2,6,M(0xf4f4f4),ox+sx,2.1,oz,g);box(12,.06,6,M(0xe8e3d8,{roughness:.2}),ox,.06,oz,g);addCol(ox-6.2,ox-5.8,oz-3,oz+3,4.2);addCol(ox+5.8,ox+6.2,oz-3,oz+3,4.2);addCol(ox-6,ox+6,oz+2.8,oz+3.2,4.2);box(12,4.2,.3,M(0xf4f4f4),ox,2.1,oz+3,g);}
  else{box(6,3,4,M(0xe8dcc0),ox,1.5,oz,g);addCol(ox-3,ox+3,oz-2,oz+2,3);/* the sales office faces the lot: a door, a window with blinds, a roof edge */{const fz=oz-2;box(1,2.1,.08,M(0x5a4a3a),ox+1.6,1.05,fz-.04,g);box(.6,.6,.03,sharedWin,ox+1.6,1.55,fz-.09,g,false);box(2.6,1.1,.05,sharedWin,ox-1.2,1.6,fz-.04,g,false);for(let k=0;k<5;k++)box(2.5,.04,.02,M(0xf4f2ec),ox-1.2,1.15+k*.22,fz-.08,g,false);box(6.4,.2,4.4,M(0x8a8f94),ox,3.1,oz,g);}for(let i=0;i<14;i++){const f=mesh(new THREE.ConeGeometry(.18,.4,3),M(pick([0xc0392b,0xf2c230,0x2e86c1,0x27ae60])),L.x0+1+i*1.5,3.4-Math.abs(i-7)*.08,L.z0+.6,g,false);f.rotation.x=Math.PI;}box(L.x1-L.x0,.02,.02,M(0x333333),ox,3.6,L.z0+.6,g);}
  for(const sx of [-1,1])cyl(.08,.08,5,M(0x666666),ox+sx*3,2.5,L.z0+1,g,8);const t=signTex(L.sign,L.bg,L.fg,1024,150,`900 ${L.sign.length>20?58:74}px Impact, Arial`);mesh(new THREE.PlaneGeometry(6.4,.94),new THREE.MeshStandardMaterial({map:t}),ox,4.6,L.z0+1.06,g,false).rotation.y=Math.PI;
  BLDR.push([L.x0,L.x1,L.z0,L.z1,0x9a9a96]);}
 // parking garage: two decks you can climb (stairs on the east side), ground level for cars
 {const g=new THREE.Group();scene.add(g);const P=PGAR,cx=(P.x0+P.x1)/2,cz=(P.z0+P.z1)/2,w=P.x1-P.x0,d=P.z1-P.z0,cm=M(0xb8b4aa,{roughness:.9});
  box(w,.05,d,M(0x6a6a66,{roughness:.95}),cx,.03,cz,g);for(const y of [3.2,6.4]){box(w,.3,d,cm,cx,y,cz,g);PLAT.push({x0:P.x0,x1:P.x1,z0:P.z0,z1:P.z1,y:y+.15});for(const zz of [P.z0+.15,P.z1-.15])box(w,1,.2,cm,cx,y+.65,zz,g);}
  for(let x=P.x0+.4;x<P.x1;x+=5.8)for(const z of [P.z0+.4,P.z1-.4]){box(.5,6.6,.5,cm,x,3.3,z,g);addCol(x-.25,x+.25,z-.25,z+.25,6.6);}
  /* the stairs climb along the back (south) face, so the east and north sides stay open for cars */
  for(let i=0;i<10;i++){const y=.3+i*.32,x=P.x1-.6-i*.62;box(.6,.18,1.4,cm,x,y,P.z0-.9,g);PLAT.push({x0:x-.3,x1:x+.3,z0:P.z0-1.6,z1:P.z0-.2,y:y+.09});}
  const t=signTex('PARKING · RESIDENTS & GEESE','#2c5fa8','#ffffff',1024,140,'900 60px Arial'),sm=new THREE.MeshStandardMaterial({map:t});
  mesh(new THREE.PlaneGeometry(6,.82),sm,P.x1+.03,2.6,cz,g,false).rotation.y=Math.PI/2;mesh(new THREE.PlaneGeometry(6,.82),sm,cx,2.6,P.z1+.03,g,false);
  /* ENTER: a sign over each car opening and arrows painted on the way in */
  {const et=signTex('CAR ENTRANCE','#f2c230','#1d1f22',512,120,'900 58px Arial'),em=new THREE.MeshStandardMaterial({map:et});const aw=M(0xf4f4f4,{roughness:.8});
   /* an arrow on the ground pointing along local −z (into the garage) */const arrow=(x,z,ry)=>{const a=new THREE.Group();a.position.set(x,.06,z);a.rotation.y=ry;g.add(a);box(.35,.01,1.4,aw,0,0,.5,a);const hg=new THREE.BufferGeometry();hg.setAttribute('position',new THREE.Float32BufferAttribute([-.6,0,-.2,.6,0,-.2,0,0,-1],3));hg.computeVertexNormals();mesh(hg,aw,0,.006,0,a,false);};
   mesh(new THREE.PlaneGeometry(1.8,.42),em,P.x1+.04,2.0,cz+3.6,g,false).rotation.y=Math.PI/2;arrow(P.x1+2.2,cz-1,Math.PI/2);arrow(P.x1+2.2,cz+3,Math.PI/2);
   mesh(new THREE.PlaneGeometry(1.8,.42),em,cx-6,2.0,P.z1+.04,g,false);arrow(cx-6,P.z1+2.2,0);arrow(cx+6,P.z1+2.2,0);}
  for(let i=0;i<4;i++){const sx=P.x0+3+i*5.6;P.slots.push({x:sx,z:cz+1.5,hd:0});box(.1,.01,4.6,M(0xf4f4f4),sx+2.8,.06,cz+1.5,g);}
  BLDR.push([P.x0,P.x1,P.z0,P.z1,0x8a8478]);}
 occupy(94,148,78,118);}
const DEALER={used:{h:makeHuman({skin:0xe6b08e,shirt:0xf4f4f4,jacket:0xd35400,pants:0x5a4a3a,hair:0x6b4a2f,mustache:0x6b4a2f,tie:0xf2c230,shoes:0x111111}),name:'Honest Hank',lot:'used'},
 new:{h:makeHuman({skin:0x8a5a3c,shirt:0xf4f4f4,jacket:0x1d2b44,pants:0x1d2b44,hair:0x111111,tie:0xc0392b,glasses:0x222222,shoes:0x111111}),name:'Monique (sales)',lot:'new'},
 park:{h:makeHuman({skin:0xf0c9a8,shirt:0xf2c230,pants:0x2b3138,cap:0x2b3138,hair:0x3a2a1e,shoes:0x111111}),name:'Lot attendant',lot:'park'}};
{const at={used:[107,96.5],new:[134,94],park:[147.4,104.2]};for(const k in DEALER){const D=DEALER[k];D.pos=V(at[k][0],0,at[k][1]);D.rot=Math.PI;D.h2=1.9;D.sayCD=0;D.bubbleT=0;D.h.g.position.copy(D.pos);D.h.g.rotation.y=D.rot;}}
// show cars on the lots
const LOTCARS=[];{const spots={used:[],new:[]};for(const k of ['used','new']){const L=LOTS[k];for(let i=0;i<6;i++)spots[k].push([L.x0+3+i*(k==='used'?3.6:4)-(k==='new'?0:0),L.z0+5]);}
 const by={used:0,new:0};for(const m of CARMODELS){const s=spots[m.lot][by[m.lot]++];if(!s)continue;const c=addParked(s[0],s[1],Math.PI,m.type,m.hex,{label:'the '+m.name,lotModel:m.id,perf:m.perf});LOTCARS.push(c);}}
function ownedSpawn(m,x,z,hd){const c=addParked(x,z,hd,m.type,m.hex,{label:'your '+m.name,owned:true,perf:m.perf*Math.pow(1.12,(SAVE.shops&&SAVE.shops.mods&&SAVE.shops.mods[m.id])||0),model:m.id});if(SAVE.shops&&SAVE.shops.mods)c.stage=SAVE.shops.mods[m.id]||0;c.hex=m.hex;return c;}
// cars you own come back after a reload, parked in the garage
{SAVE.cars=SAVE.cars||[];SAVE.cars.forEach((id,i)=>{const m=CARMODELS.find(q=>q.id===id);const sl=PGAR.slots[i%PGAR.slots.length];if(m)ownedSpawn(m,sl.x+(i>=4?0:0),sl.z+(i>=4?-4:0),0);});}
function dealerTalk(k){const D=DEALER[k];if(k==='park')return parkTalk();const list=CARMODELS.filter(m=>m.lot===k);
 const opts=list.map(m=>[`${m.name} · ${money(m.price)}${(SAVE.cars||[]).includes(m.id)?' (you own one)':''}`,()=>setTimeout(()=>dealerCar(k,m),60)]);
 showDlg(D.name,k==='used'?'“Honest Hank! Every car on this lot has been driven exactly once, by a little old lady, to church, in a hurricane. What’ll it be?”':'“Welcome to Westhaven Motors. Everything here is new, financing is not available, and the goose discount is zero percent.”',opts);}
function dealerCar(k,m){const D=DEALER[k];showDlg(`${D.name} · ${m.name}`,`${m.blurb} ${money(m.price)}. You have ${money(SAVE.cash)}.`,[[`Buy it (${money(m.price)})`,()=>{if(SAVE.cash<m.price){sayText(D,k==='used'?'Come back with cash, friend.':'Perhaps something more… attainable.',true);return;}SAVE.cash-=m.price;SAVE.cars=SAVE.cars||[];SAVE.cars.push(m.id);persist();
   const L=LOTS[k];const c=ownedSpawn(m,(L.x0+L.x1)/2,L.z0-2.2,Math.PI/2);sTone(null,600,900,.3,'triangle',.1);toast(`<em>It’s yours.</em>${esc(m.name)} is parked at the curb. The keys are… somewhere. Press ${relabel('<span class="kbd">V</span>')} to get in. It lives in the parking garage next door.`);
   post(k==='used'?'Honest Hank’s Used Cars':'Westhaven Motors',`SOLD: one ${m.name}, to a goose. ${k==='used'?'No refunds. Especially not to geese.':'We are as surprised as you are.'}`);}],['Just looking',()=>{}]]);}
function parkTalk(){const mine=PARKED.filter(c=>c.owned&&c.g.visible!==false);const opts=mine.map(c=>[`Bring out ${c.label.replace(/^your /,'')}`,()=>{c.pos.set(PGAR.x0-2.5,0,PGAR.z0+2);c.hd=-Math.PI/2;c.dir={x:Math.sin(c.hd),z:Math.cos(c.hd)};c.g.position.copy(c.pos);c.g.rotation.y=c.hd;parkCar(c);sayText(DEALER.park,'Right out front. Mind the curb.',true);}]);
 showDlg('Lot attendant · Parking garage',mine.length?'“Your cars are all here. Which one?” (Drive in and stop on a spot to park one.)':'“You don’t have any cars here. Westhaven Motors and Honest Hank’s are right next door.”',opts);}
function lotsUpdate(dt){for(const k in DEALER){const D=DEALER[k];if(dist(D.pos,goose.pos)<40)animHuman(D.h,dt,'idle',0,G.t);}
 const c=DRV.car;if(c&&c.owned&&Math.abs(c.sp||0)<.6&&c.pos.x>PGAR.x0&&c.pos.x<PGAR.x1&&c.pos.z>PGAR.z0&&c.pos.z<PGAR.z1&&!c.parkedToast){c.parkedToast=true;toast('<em>Parked.</em>Your car is safe in the garage. Get out with V.');}if(c&&!(c.pos.x>PGAR.x0&&c.pos.x<PGAR.x1&&c.pos.z>PGAR.z0&&c.pos.z<PGAR.z1))c.parkedToast=false;}
function lotsTalk(){for(const k in DEALER)if(dist(DEALER[k].pos,goose.pos)<2.8&&!DRV.car){dealerTalk(k);return true;}return false;}
function lotsPrompt(){for(const k in DEALER)if(dist(DEALER[k].pos,goose.pos)<2.8&&!DRV.car)return `<span class="kbd">T</span> ${esc(DEALER[k].name)}${k==='park'?': your cars':': buy a car'}`;return null;}
/* ---------- minigames: basketball, pickleball, mini golf ----------
   Basketball: talk to Dre at the court. 60 seconds, click to shoot at the hoop you're facing (aim with right mouse for a better look).
   Pickleball: talk to Pat at the court by the church. Real rules: diagonal serve, side-out scoring to 11 (win by 2), two-bounce rule, no volleys in the kitchen.
   Mini golf: Putt-Putt Paradise. Click to start the swing, click again to hit. Turn to aim. Three holes, par 3 each. */
const MG={on:null,t:0,score:0};
function mgHUD(html){let e=$('mghud');if(!e){e=document.createElement('div');e.id='mghud';e.style.cssText='position:fixed;left:50%;top:116px;transform:translateX(-50%);padding:8px 16px;border-radius:12px;background:rgba(18,20,26,.85);color:#fff;font:800 14px Inter,Arial;z-index:41;text-align:center;min-width:240px';document.body.appendChild(e);}
 if(!html){e.style.display='none';return;}e.style.display='block';e.innerHTML=html;}
function mgEnd(){MG.on=null;mgHUD(null);}
const BALLM=M(0xe8742a,{roughness:.6}),PBM=M(0xe8e04a,{roughness:.5}),GBM=M(0xffffff,{roughness:.3});
// ===== basketball =====
const BB={hoops:[{x:76,y:3.05,z:35.3,f:1},{x:76,y:3.05,z:48.7,f:-1}],ball:null,vel:V(),state:'held',best:0,shots:0,made:0,t:0,scored:false,rt:0};
{for(const h of BB.hoops){const r=mesh(new THREE.TorusGeometry(.24,.02,6,20),M(0xe8742a,{metalness:.5}),h.x,h.y,h.z,scene,false);r.rotation.x=Math.PI/2;const net=mesh(new THREE.CylinderGeometry(.24,.15,.4,10,2,true),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.7}),h.x,h.y-.2,h.z,scene,false);box(.05,.05,.3,M(0x555555),h.x,h.y,h.z-h.f*.33,scene);}
 BB.ball=sph(.12,BALLM,76,-5,42,scene,12,10);}
const DRE_N=()=>NPCS.find(n=>n.id==='dre');
function bbStart(){MG.on='bb';MG.t=60;MG.score=0;BB.state='held';BB.shots=0;BB.made=0;goose.pos.set(76,0,42);goose.h=0;toast(`<em>Shootaround!</em>${relabel('<span class="kbd">Click</span>')} to shoot at the hoop you’re facing. Hold right mouse to aim. Beyond 6.7 m is a three.`);}
function bbHoop(){const f=fwd();let best=BB.hoops[0],bs=-9;for(const h of BB.hoops){const dx=h.x-goose.pos.x,dz=h.z-goose.pos.z,d=Math.hypot(dx,dz);const s=(dx*f.x+dz*f.z)/(d||1);if(s>bs){bs=s;best=h;}}return best;}
function bbShoot(){if(BB.state!=='held')return;const h=bbHoop();const dx=h.x-goose.pos.x,dz=h.z-goose.pos.z,d=Math.hypot(dx,dz);const f=fwd();const facing=(dx*f.x+dz*f.z)/(d||1);
 let p=clamp(.97-d*.05+skLv('strength')*.01+(aimActive()?.12:0)-(Math.abs(goose.speed)>1?.15:0)-(facing<.85?.35:0),.08,.95);const make=Math.random()<p;
 const tx=h.x+(make?0:rand(-.45,.45)),tz=h.z+(make?0:rand(-.45,.45)),ty=h.y+.02;const T=clamp(.95+d*.06,.95,1.7);const sx=goose.pos.x,sy=goose.pos.y+.9,sz=goose.pos.z;
 BB.vel.set((tx-sx)/T,(ty-sy+.5*9.8*T*T)/T,(tz-sz)/T);BB.ball.position.set(sx,sy,sz);BB.state='fly';BB.make=make;BB.hoop=h;BB.three=d>6.7;BB.scored=false;BB.rim=false;BB.shots++;goose.peckT=.3;sTone(goose.pos,300,500,.08,'triangle',.06);}
function bbUpdate(dt){const b=BB.ball;if(MG.on!=='bb'){if(b.position.y>-1)b.position.y=-5;return;}MG.t-=dt;
 if(BB.state==='held'){const f=fwd();b.position.set(goose.pos.x+f.x*.35,goose.pos.y+.75,goose.pos.z+f.z*.35);}
 else if(BB.state==='fly'){const py=b.position.y;BB.vel.y-=9.8*dt;b.position.addScaledVector(BB.vel,dt);const h=BB.hoop;
  // judge the shot at the moment it drops through the rim's height
  if(!BB.scored&&!BB.rim&&py>h.y&&b.position.y<=h.y){const k=(py-h.y)/(py-b.position.y);const cx=b.position.x-BB.vel.x*dt*(1-k),cz=b.position.z-BB.vel.z*dt*(1-k);const r=Math.hypot(cx-h.x,cz-h.z);
   if(r<.22){BB.scored=true;BB.made++;const pts=BB.three?3:2;MG.score+=pts;sTone(h,900,1300,.15,'triangle',.08);sNoise(h,{len:.15,type:'highpass',f:5000,vol:.15});puff(V(h.x,h.y-.3,h.z),3,0xffffff);const dre=DRE_N();if(dre&&dre.sayCD<=0)sayText(dre,pick(pts===3?['FROM DOWNTOWN!','Splash!','A goose with range!']:['Bucket.','Nice.','Count it!']),true);BB.vel.x*=.15;BB.vel.z*=.15;}
   else if(r<.45){BB.rim=true;BB.vel.x=-BB.vel.x*.5+rand(-1,1);BB.vel.z=-BB.vel.z*.5+rand(-1,1);BB.vel.y=Math.abs(BB.vel.y)*.45;sTone(h,220,180,.08,'square',.05);}}
  if(b.position.y<.12){b.position.y=.12;BB.vel.y=Math.abs(BB.vel.y)*.55;BB.vel.x*=.7;BB.vel.z*=.7;sTone(b.position,120,90,.05,'sine',.08);if(Math.abs(BB.vel.y)<1){BB.state='rebound';BB.rt=.7;}}}
 else if(BB.state==='rebound'){BB.rt-=dt;if(BB.rt<=0)BB.state='held';}
 if(Math.hypot(goose.pos.x-76,goose.pos.z-42)>22){toast('<em>Left the court.</em>Shootaround over.');bbFinish();return;}
 mgHUD(`🏀 SHOOTAROUND · ${Math.max(0,Math.ceil(MG.t))} s · <span style="color:#f2c230">${MG.score} pts</span> · ${BB.made}/${BB.shots}`);
 if(MG.t<=0)bbFinish();}
function bbFinish(){const s=MG.score;mgEnd();qev('bb',{s});BB.ball.position.y=-5;const best=SAVE.bbBest||0;if(s>best)SAVE.bbBest=s;const br=Math.floor(s/3);if(br)addBread(br,'Shootaround');skXP('strength',s*.2);persist();const dre=DRE_N();
 showDlg('Dre',`“${s} points. ${s>=30?'You got a jumper on you. A jumper. On a goose.':s>=15?'Not bad, feathers.':'Keep shooting. Your form is… avian.'}” Best: ${Math.max(best,s)}.${br?` +${br} bread.`:''}`,[['Run it back',()=>setTimeout(bbStart,60)]]);}
// ===== pickleball =====
/* Singles, by the rulebook (more or less). Serve underhand from behind the baseline, diagonally, past the
   kitchen. Only the server scores; lose the rally on serve and it's a side out. Right court on an even score,
   left on odd. The return of serve must bounce, and so must the third shot (two-bounce rule). No volleys from
   the kitchen. Out, short or into the net is a fault on whoever hit it. Games to 11, win by 2. */
const PB={x0:-172,x1:-154,z0:37,z1:46,net:-163,K:2.1,ball:null,vel:V(),st:'idle',me:0,them:0,bounces:0,ring:null,serve:'pat',hitter:null,shots:0,call:'',callT:0,netX:false};
const PBCZ=(PB.z0+PB.z1)/2;
function pbPaddle(col,p){const g=new THREE.Group();const f=box(.2,.25,.014,M(col,{roughness:.45}),0,.2,0,g);box(.21,.012,.018,M(0x222222),0,.33,0,g);cyl(.016,.018,.13,M(0x1c1c1c),0,.02,0,g,8);if(p)p.add(g);return g;}
{const g=new THREE.Group();scene.add(g);const P=PB,cx=(P.x0+P.x1)/2,cz=PBCZ;box(P.x1-P.x0,.04,P.z1-P.z0,M(0x3f8a6a,{roughness:.9}),cx,.02,cz,g);
 const ln=M(0xf4f4f4);for(const z of [P.z0+.3,P.z1-.3])box(P.x1-P.x0-.6,.01,.06,ln,cx,.05,z,g);for(const x of [P.x0+.3,P.x1-.3,P.net-P.K,P.net+P.K])box(.06,.01,P.z1-P.z0-.6,ln,x,.05,cz,g);
 // centre service lines: baseline to kitchen line, both halves. The kitchen gets a different colour so nobody can claim they didn't see it
 for(const [a,b] of [[P.x0+.3,P.net-P.K],[P.net+P.K,P.x1-.3]])box(b-a,.01,.06,ln,(a+b)/2,.05,cz,g);for(const s of [-1,1])box(P.K-.03,.012,P.z1-P.z0-.66,M(0x2f6f9a,{roughness:.9}),P.net+s*(P.K/2),.035,cz,g);
 box(.05,.9,P.z1-P.z0,new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.45}),P.net,.45,cz,g);box(.07,.06,P.z1-P.z0+.2,M(0xf4f4f4),P.net,.92,cz,g);for(const z of [P.z0-.1,P.z1+.1])cyl(.04,.04,1,M(0x555555),P.net,.5,z,g,6);
 addCol(P.net-.05,P.net+.05,P.z0,P.z1,.9);const t=signTex('PICKLEBALL · TALK TO PAT','#3f8a6a','#ffffff',1024,120,'900 60px Arial');mesh(new THREE.PlaneGeometry(4,.47),new THREE.MeshStandardMaterial({map:t}),cx,1.4,P.z0-.6,g,false).rotation.y=Math.PI;cyl(.04,.04,1.6,M(0x555555),cx-1.8,.8,P.z0-.62,g,6);cyl(.04,.04,1.6,M(0x555555),cx+1.8,.8,P.z0-.62,g,6);
 const r=signTex('RULES: SERVE DIAGONAL · LET IT BOUNCE TWICE · STAY OUT OF THE KITCHEN · TO 11, WIN BY 2','#f4f4f4','#2f6f9a',1400,90,'800 36px Arial');mesh(new THREE.PlaneGeometry(4,.26),new THREE.MeshStandardMaterial({map:r}),cx,.95,P.z0-.6,g,false).rotation.y=Math.PI;
 // the paddle rack
 const rx=P.x0-1.6,rz=P.z0-.8;box(.9,.06,.25,M(0x6b4a2a),rx,.75,rz,g);for(const s of [-1,1])box(.05,.8,.05,M(0x6b4a2a),rx+s*.42,.4,rz,g);
 PB.ball=sph(.07,PBM,cx,-5,cz,scene,10,8);PB.ring=mesh(new THREE.RingGeometry(.35,.5,20),new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:.75,side:THREE.DoubleSide}),0,.06,0,scene,false);PB.ring.rotation.x=-Math.PI/2;PB.ring.visible=false;
 PB.box=mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}),0,.06,0,scene,false);PB.box.rotation.x=-Math.PI/2;PB.box.visible=false;
 PB.gPad=pbPaddle(0xf2c230);PB.gPad.visible=false;scene.add(PB.gPad);}
const PAT={h:makeHuman({skin:0xf2d0b5,shirt:0xf4f4f4,pants:0xf4f4f4,shorts:true,short:true,hair:0xd8d8d8,hairStyle:'bob',cap:0xf4f4f4,shoes:0xf4f4f4}),pos:V(-158,0,41.5),rot:-Math.PI/2,name:'Pat',h2:1.9,sayCD:0,bubbleT:0,spd:0};PAT.h.g.position.copy(PAT.pos);
{const pd=pbPaddle(0x2f6f9a,PAT.h.arms[0].hand);pd.rotation.x=-Math.PI/2;pd.position.set(0,-.05,.04);}
// loose paddles in the rack (carry one around; bring it to a match if you like)
setTimeout(()=>{try{for(let i=0;i<3;i++){const o=addObj('paddle','Pickleball paddle',PB.x0-1.9+i*.3,.8,PB.z0-.8,'none');o.rest=true;}}catch(e){}},0);
const PBN=['Zero','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen','Twenty'];
const pbSide=x=>x<PB.net?'me':'pat';
const pbIn=(x,z)=>x>=PB.x0&&x<=PB.x1&&z>=PB.z0&&z<=PB.z1;
function pbCall(t,s){PB.call=t;PB.callT=s||2.4;}
// which half of the court (z sign) a server stands in: right on even, left on odd. The goose faces +x (right is +z); Pat faces -x (right is -z)
function pbServerZ(){const sc=PB.serve==='me'?PB.me:PB.them;const right=sc%2===0;return PB.serve==='me'?(right?1:-1):(right?-1:1);}
function pbStart(){MG.on='pb';PB.me=0;PB.them=0;PB.serve=Math.random()<.5?'pat':'me';
 const h=goose.holding;let own=false;if(h&&h.kind==='paddle'){own=true;}else{if(h)dropHeld(true);}PB.own=own;PB.gPad.visible=!own;
 pbSetup();toast(`<em>Pickleball.</em>${own?'You brought your own paddle. Pat respects that.':'Pat lends you a paddle. You hold it in your beak.'} Serve diagonally, let the serve and the return bounce, no volleys from the kitchen (the blue part). To 11, win by 2. ${relabel('<span class="kbd">Click</span>')} to hit; where you face is where it goes.`);
 sayText(PAT,PB.serve==='me'?'Your serve. Zero–zero. Go.':'My serve. Zero–zero.',true);}
function pbSetup(){const P=PB,zs=pbServerZ();PB.setupT=0;PB.st=PB.serve==='me'?'serveMe':'wait';PB.wt=1.4;PB.shots=0;PB.hitter=null;PB.ring.visible=false;PB.ball.position.y=-5;
 if(PB.serve==='me'){goose.pos.set(P.x0-.5,0,PBCZ+zs*2.2);goose.h=Math.PI/2-zs*.35;PAT.pos.set(P.x1-.6,0,PBCZ-zs*2.2);
  // highlight the box the serve has to land in
  PB.box.visible=true;PB.box.scale.set(P.x1-.3-(P.net+P.K),(P.z1-P.z0)/2-.3,1);PB.box.position.set((P.x1-.3+P.net+P.K)/2,.06,PBCZ-zs*(P.z1-P.z0)/4);}
 else{PAT.pos.set(P.x1+.5,0,PBCZ+zs*2.2);goose.pos.set(P.x0+.6,0,PBCZ-zs*2.2);goose.h=Math.PI/2;PB.box.visible=false;}
 goose.vel&&goose.vel.set(0,0,0);}
function pbLaunch(fromX,fromZ,tx,tz,who,T){const P=PB;T=T||rand(1.1,1.5);PB.ball.position.set(fromX,1,fromZ);PB.vel.set((tx-fromX)/T,(0-1+.5*9.8*T*T)/T,(tz-fromZ)/T);PB.st='fly';PB.hitter=who;PB.toGoose=who==='pat';PB.bounces=0;PB.shots++;PB.land={x:tx,z:tz};PB.netX=false;PB.ring.visible=PB.toGoose;PB.ring.position.set(tx,.06,tz);}
// a rally ends: winner of the rally is 'me' or 'pat'
function pbRally(win,why){const P=PB;PB.st='wait';PB.wt=1.6;PB.ring.visible=false;PB.box.visible=false;
 if(win===PB.serve){if(win==='me')PB.me++;else PB.them++;pbCall(`${why} · Point ${win==='me'?'goose':'Pat'}`);sTone(null,win==='me'?700:300,win==='me'?1000:200,.2,'triangle',.08);}
 else{PB.serve=win;pbCall(`${why} · Side out. ${win==='me'?'Your':'Pat’s'} serve`);sTone(null,500,500,.12,'triangle',.06);}
 if(win==='me')sayText(PAT,pick(['Nice shot!','Oh, come ON.','Lucky.','Good get.']),true);else sayText(PAT,pick(['Dink!','You gotta move your feet. You have feet.','That’s a fault, hon.','Rules are rules.']),true);
 const a=PB.me,b=PB.them;if((a>=11||b>=11)&&Math.abs(a-b)>=2){const won=a>b;mgEnd();PB.ball.position.y=-5;PB.gPad.visible=false;SAVE.pbWins=(SAVE.pbWins||0)+(won?1:0);if(won)addBread(8,'Beat Pat at pickleball');skXP('stamina',6);persist();
  setTimeout(()=>showDlg('Pat',won?`“${a}–${b}. You beat me. I’ve been playing for forty years. You’ve been alive for three.”`:`“${b}–${a}. Good game. You’ll get there. Watch the kitchen line.”`,[['Rematch',()=>setTimeout(pbStart,60)]]),500);return;}
 PB.setupT=1.3;PB.wt=99;}
function pbNext(){pbSetup();const s=PB.serve==='me'?PB.me:PB.them,r=PB.serve==='me'?PB.them:PB.me;if(PB.serve==='pat')sayText(PAT,`${PBN[s]||s}–${PBN[r]||r}.`,true);else pbCall(`Your serve: ${s}–${r}. Serve from the ${s%2?'left':'right'}.`,2);}
function pbFault(who,why){pbRally(who==='me'?'pat':'me',why);}
function pbClick(){if(MG.on!=='pb')return false;const P=PB,b=PB.ball.position,f=fwd();goose.peckT=.3;
 if(PB.st==='serveMe'){// underhand from behind the baseline; aim by facing
  const aim=Math.atan2(f.x,f.z);const dd=rand(12,17.5);const tx=goose.pos.x+Math.sin(aim)*dd,tz=goose.pos.z+Math.cos(aim)*dd;PB.shots=0;pbLaunch(goose.pos.x+.3,goose.pos.z,tx,tz,'me',rand(1.2,1.45));PB.ball.position.y=.6;sTone(b,600,700,.04,'square',.1);return true;}
 if(PB.st!=='fly'||!PB.toGoose)return false;const d=Math.hypot(b.x-goose.pos.x,b.z-goose.pos.z);
 if(d<1.4&&b.y<1.6&&(PB.bounces>=1||b.y>.4)){
  if(PB.bounces===0&&PB.shots<3){pbFault('me','Fault: two-bounce rule. Let it bounce');return true;}
  if(PB.bounces===0&&goose.pos.x>P.net-P.K){pbFault('me','Fault: volley from the kitchen');return true;}
  const aim=Math.atan2(f.x,f.z);let tx=goose.pos.x+Math.sin(aim)*rand(8,13),tz=goose.pos.z+Math.cos(aim)*rand(6,13)*.6;
  if(Math.random()<.04+(b.y<.15?.06:0)){tx=P.net-.5;}// dumped it into the net
  sTone(b,600,700,.04,'square',.1);pbLaunch(b.x,b.z,tx,tz,'me');skXP('stamina',.5);return true;}
 sNoise(goose.pos,{len:.1,type:'highpass',f:2000,vol:.06});return true;}
function pbPatServe(){const P=PB,zs=pbServerZ();const bad=Math.random()<.06;const tx=bad?rand(P.net-P.K+.2,P.net-.4):rand(P.x0+.8,P.net-P.K-.4);const tz=PBCZ-zs*rand(.6,(P.z1-P.z0)/2-.6);PB.shots=0;pbLaunch(PAT.pos.x,PAT.pos.z,tx,tz,'pat',rand(1.25,1.5));PB.ball.position.y=.6;sTone(PB.ball.position,620,720,.04,'square',.1);}
function pbUpdate(dt){if(MG.on!=='pb'){PB.ring.visible=false;PB.box.visible=false;PB.gPad.visible=false;if(PB.ball.position.y>-1)PB.ball.position.y=-5;animHuman(PAT.h,dt,'idle',0,G.t);return;}const P=PB,b=PB.ball.position;PB.callT-=dt;
 if(PB.gPad.visible){const t=billTip();PB.gPad.position.copy(t);PB.gPad.position.y-=.05;PB.gPad.rotation.set(0,goose.h,0,'YXZ');PB.gPad.rotateX(Math.PI/2.4);}
 if(PB.setupT>0){PB.setupT-=dt;if(PB.setupT<=0)pbNext();}
 else if(PB.st==='wait'){PB.wt-=dt;if(PB.wt<=0&&PB.serve==='pat')pbPatServe();}
 else if(PB.st==='serveMe'){goose.pos.x=Math.min(goose.pos.x,P.x0-.2);// stay behind the baseline until you serve
  const zs=pbServerZ();if((goose.pos.z-PBCZ)*zs<0)goose.pos.z=PBCZ;}
 else if(PB.st==='fly'){const px=b.x,bdt=dt*.62;PB.vel.y-=9.8*bdt;b.addScaledVector(PB.vel,bdt);// the ball runs at 62% speed so a goose can get to it
  // the net
  if(!PB.netX&&(px-P.net)*(b.x-P.net)<=0&&b.z>P.z0&&b.z<P.z1){PB.netX=true;if(b.y<.92){b.x=px;PB.vel.x*=-.15;PB.vel.z*=.3;pbCall('Into the net');}}
  if(b.y<.07){b.y=.07;PB.vel.y=Math.abs(PB.vel.y)*.6;PB.vel.x*=.8;PB.vel.z*=.8;PB.bounces++;sTone(b,500,420,.03,'square',.05);
   const hit=PB.hitter,recv=hit==='me'?'pat':'me';
   if(PB.bounces===1){
    if(!pbIn(b.x,b.z)){pbFault(hit,hit==='me'?'Your shot lands out':'Pat hits it out');return;}
    if(pbSide(b.x)===hit){pbFault(hit,hit==='me'?'You put it in the net':'Pat nets it');return;}
    if(PB.shots===1){// the serve: diagonal box, past the kitchen
     const zs=pbServerZ();const kitchen=Math.abs(b.x-P.net)<P.K;const wrong=(b.z-PBCZ)*zs>0;
     if(kitchen){pbFault(hit,'Fault: serve landed in the kitchen');return;}if(wrong){pbFault(hit,'Fault: serve has to go diagonal');return;}}}
   else if(PB.bounces>=2){pbRally(hit,hit==='me'?'Winner! Pat couldn’t reach it':'Pat’s shot gets past you');return;}}
  // Pat: let the serve and the return bounce; otherwise volley if it's comfortable and he's out of the kitchen
  if(PB.toGoose===false){const L=PB.land;const dx=L.x-PAT.pos.x,dz=L.z-PAT.pos.z,d=Math.hypot(dx,dz);const sp=3.6;if(d>.3){PAT.pos.x+=dx/d*Math.min(d,sp*dt);PAT.pos.z+=dz/d*Math.min(d,sp*dt);PAT.spd=sp;}else PAT.spd=0;PAT.rot=Math.atan2(dx,dz);
   const bd=Math.hypot(b.x-PAT.pos.x,b.z-PAT.pos.z);const canVolley=PB.shots>=3&&PAT.pos.x>P.net+P.K&&b.y>.5&&b.y<1.5&&b.x>P.net;
   if(bd<1.1&&b.y<1.5&&(PB.bounces>=1||canVolley)&&pbSide(b.x)==='pat'){const r=Math.random();let tx,tz;
    if(r<.06){tx=rand(P.x0-2.5,P.x0-.6);tz=rand(P.z0+.8,P.z1-.8);}// long
    else if(r<.11){tx=P.net+.5;tz=b.z;}// net
    else if(r<.25){tx=rand(P.net-P.K+.2,P.net-.5);tz=rand(P.z0+.8,P.z1-.8);}// a dink into the kitchen
    else{tx=rand(P.x0+1,P.net-1.5);tz=rand(P.z0+.8,P.z1-.8);}
    pbLaunch(b.x,b.z,tx,tz,'pat',PB.bounces===0?rand(.9,1.1):undefined);sTone(b,620,720,.04,'square',.1);}}}
 PAT.pos.x=clamp(PAT.pos.x,P.net+.8,P.x1+1.5);PAT.pos.z=clamp(PAT.pos.z,P.z0-1,P.z1+1);PAT.h.g.position.copy(PAT.pos);PAT.h.g.rotation.y=PAT.rot;animHuman(PAT.h,dt,PAT.spd>.3?'walk':'idle',PAT.spd,G.t);
 if(goose.pos.x>P.net-.3)goose.pos.x=P.net-.3;if(Math.hypot(goose.pos.x-(P.x0+P.x1)/2,goose.pos.z-PBCZ)>20){toast('<em>Left the court.</em>Pat wins by forfeit.');mgEnd();return;}
 const sv=PB.serve==='me',s=sv?PB.me:PB.them,r=sv?PB.them:PB.me;
 mgHUD(`🏓 PICKLEBALL · You <span style="color:#f2c230">${PB.me}</span> – ${PB.them} Pat · ${sv?'your':'Pat’s'} serve (${s}–${r}) · to 11, win by 2${PB.callT>0?`<br><span style="color:#f2c230">${PB.call}</span>`:PB.st==='serveMe'?'<br>Serve: face the yellow box and click':''}`);}
// ===== mini golf =====
const GOLF={x0:-90,x1:-64,z0:-92,z1:-72,holes:[],h:0,strokes:0,total:[],ball:null,vel:V(),st:'idle',pow:0,pdir:1,aim:null};
{const g=new THREE.Group();scene.add(g);const G2=GOLF;const felt=M(0x2f9e4a,{roughness:1}),wall=M(0xe8e3d8,{roughness:.6});
 const lanes=[[-87.5,[[-76,-88.7,.6,1.6]]],[-82,[[-79,-83.2,.6,1.4],[-71,-82.6,.6,1.4]]],[-76.5,[]]];
 lanes.forEach(([lz,obs],i)=>{const L={z0:lz-2.2,z1:lz+2.2,x0:-88.5,x1:-66,tee:{x:-87,z:lz},cup:{x:-67.5,z:lz+(i===1?1.2:0)},obs:obs.map(([x,z,w,d])=>({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2})),wind:i===2?{x:-76.5,z:lz,a:0}:null};G2.holes.push(L);
  box(L.x1-L.x0,.05,L.z1-L.z0,felt,(L.x0+L.x1)/2,.03,lz,g);for(const z of [L.z0-.08,L.z1+.08])box(L.x1-L.x0+.3,.25,.16,wall,(L.x0+L.x1)/2,.12,z,g);for(const x of [L.x0-.08,L.x1+.08])box(.16,.25,L.z1-L.z0,wall,x,.12,lz,g);
  for(const o of L.obs)box(o.x1-o.x0,.35,o.z1-o.z0,M(0xc0392b,{roughness:.5}),(o.x0+o.x1)/2,.18,(o.z0+o.z1)/2,g);
  const cup=mesh(new THREE.CircleGeometry(.14,16),M(0x111111),L.cup.x,.06,L.cup.z,g,false);cup.rotation.x=-Math.PI/2;cyl(.015,.015,1.2,M(0xdddddd),L.cup.x,.6,L.cup.z,g,4);const fl=mesh(new THREE.PlaneGeometry(.35,.22),new THREE.MeshStandardMaterial({color:col(0xe84393),side:THREE.DoubleSide}),L.cup.x+.18,1.08,L.cup.z,g,false);
  const tee=mesh(new THREE.PlaneGeometry(.6,.6),M(0x1f6e3a),L.tee.x,.06,L.tee.z,g,false);tee.rotation.x=-Math.PI/2;
  if(L.wind){const W=new THREE.Group();W.position.set(L.wind.x,0,L.wind.z);g.add(W);box(1.2,2.2,1.2,M(0xd8c9a8),0,1.1,1.8,W);cone(.95,.9,M(0xc0392b),0,2.65,1.8,W,4);const bl=new THREE.Group();bl.position.set(0,1.6,1.15);W.add(bl);for(let k=0;k<4;k++){const b2=box(.18,1.7,.05,M(0xf4f4f4),0,0,0,bl);b2.geometry.translate(0,.85,0);b2.rotation.z=k*Math.PI/2;}L.wind.bl=bl;}});
 const t=signTex('PUTT-PUTT PARADISE · 3 HOLES · $3','#2f9e4a','#f2c230',1024,130,'900 60px Impact, Arial');const sg=mesh(new THREE.PlaneGeometry(5,.64),new THREE.MeshStandardMaterial({map:t}),-89.4,1.6,-71.4,g,false);sg.rotation.y=Math.PI;for(const x of [-91.6,-87.2])cyl(.05,.05,1.9,M(0x555555),x,.95,-71.45,g,6);
 GOLF.ball=sph(.09,GBM,-87,-5,-87.5,scene,10,8);GOLF.sign={x:-89.4,z:-70.2};
 /* moved off the school's yard, then (12-11) into the middle of the block (the hospital car park has its old spot): same layout, shifted */
 {const dx=25,dz=6,sh=p=>{if(p){if('x' in p)p.x+=dx;if('z' in p)p.z+=dz;if('x0' in p){p.x0+=dx;p.x1+=dx;}if('z0' in p){p.z0+=dz;p.z1+=dz;}}};g.position.set(dx,0,dz);
  sh(GOLF);sh(GOLF.sign);for(const L of GOLF.holes){sh(L);sh(L.tee);sh(L.cup);L.obs.forEach(sh);sh(L.wind);}}
 const al=new THREE.Mesh(new THREE.BoxGeometry(.05,.02,1),new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:.85}));al.geometry.translate(0,0,.5);scene.add(al);al.visible=false;GOLF.aim=al;}
function golfStart(){if(SAVE.cash<3){toast('<em>$3 to play.</em>Putt-Putt Paradise takes cash.','bad');return;}SAVE.cash-=3;persist();MG.on='golf';GOLF.h=0;GOLF.total=[];golfTee();toast(`<em>Putt-Putt Paradise.</em>Turn to aim. ${relabel('<span class="kbd">Click</span>')} to start your swing, ${relabel('<span class="kbd">Click</span>')} again to hit. Par 3.`);}
function golfTee(){const L=GOLF.holes[GOLF.h];GOLF.strokes=0;GOLF.st='aim';GOLF.ball.position.set(L.tee.x,.1,L.tee.z);GOLF.vel.set(0,0,0);goose.pos.set(L.tee.x-.9,0,L.tee.z);goose.h=Math.PI/2;}
function golfClick(){if(MG.on!=='golf')return false;const b=GOLF.ball.position;if(GOLF.st==='aim'){if(Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)>1.6){toast('<em>Get closer to your ball.</em>');return true;}GOLF.st='swing';GOLF.pow=0;GOLF.pdir=1;return true;}
 if(GOLF.st==='swing'){const f=fwd(),p=GOLF.pow;GOLF.vel.set(f.x*p*11,0,f.z*p*11);GOLF.st='roll';GOLF.strokes++;goose.peckT=.3;sTone(b,500,420,.05,'triangle',.1);return true;}return true;}
function golfUpdate(dt){const L=GOLF.holes[GOLF.h];for(const H of GOLF.holes)if(H.wind){H.wind.a+=dt*1.6;H.wind.bl.rotation.z=H.wind.a;}if(MG.on!=='golf'){GOLF.aim.visible=false;if(GOLF.ball.position.y>-1)GOLF.ball.position.y=-5;return;}
 const b=GOLF.ball.position;
 if(GOLF.st==='swing'){GOLF.pow+=GOLF.pdir*dt*1.1;if(GOLF.pow>1){GOLF.pow=1;GOLF.pdir=-1;}if(GOLF.pow<0){GOLF.pow=0;GOLF.pdir=1;}}
 GOLF.aim.visible=GOLF.st==='aim'||GOLF.st==='swing';if(GOLF.aim.visible){GOLF.aim.position.set(b.x,.08,b.z);GOLF.aim.rotation.y=goose.h;GOLF.aim.scale.z=GOLF.st==='swing'?.5+GOLF.pow*4:1.5;}
 if(GOLF.st==='roll'){const v=GOLF.vel;const steps=4;for(let s=0;s<steps;s++){const h2=dt/steps;b.x+=v.x*h2;b.z+=v.z*h2;
   if(b.x<L.x0+.09){b.x=L.x0+.09;v.x=Math.abs(v.x)*.75;}if(b.x>L.x1-.09){b.x=L.x1-.09;v.x=-Math.abs(v.x)*.75;}if(b.z<L.z0+.09){b.z=L.z0+.09;v.z=Math.abs(v.z)*.75;}if(b.z>L.z1-.09){b.z=L.z1-.09;v.z=-Math.abs(v.z)*.75;}
   for(const o of L.obs){if(b.x>o.x0-.09&&b.x<o.x1+.09&&b.z>o.z0-.09&&b.z<o.z1+.09){const dl=b.x-(o.x0-.09),dr=(o.x1+.09)-b.x,dt2=b.z-(o.z0-.09),db=(o.z1+.09)-b.z,m=Math.min(dl,dr,dt2,db);if(m===dl){b.x=o.x0-.09;v.x=-Math.abs(v.x)*.7;}else if(m===dr){b.x=o.x1+.09;v.x=Math.abs(v.x)*.7;}else if(m===dt2){b.z=o.z0-.09;v.z=-Math.abs(v.z)*.7;}else{b.z=o.z1+.09;v.z=Math.abs(v.z)*.7;}sTone(b,700,600,.03,'square',.04);}}
   if(L.wind&&Math.abs(b.x-L.wind.x)<.25&&Math.abs(b.z-L.wind.z)<.8){const blade=Math.abs(Math.cos(L.wind.a*2))>.82;if(blade){v.x=-v.x*.8;b.x+=v.x>0?.3:-.3;sTone(b,300,250,.05,'square',.06);}}
   const cd=Math.hypot(b.x-L.cup.x,b.z-L.cup.z);if(cd<.14&&Math.hypot(v.x,v.z)<3.2){GOLF.st='sunk';b.y=-.05;sTone(b,800,1200,.2,'triangle',.1);golfSunk();return;}}
  const sp=Math.hypot(v.x,v.z);const nv=Math.max(0,sp-dt*2.2);if(sp>0){v.x*=nv/sp;v.z*=nv/sp;}if(nv<.05){GOLF.st='aim';if(GOLF.strokes>=7){toast('<em>Seven strokes.</em>Picking it up. Writing down an 8.');GOLF.strokes=8;GOLF.st='sunk';golfSunk();}}}
 if(GOLF.st==='sunk'&&GOLF.nextT>0){GOLF.nextT-=dt;if(GOLF.nextT<=0)golfNext();}
 if(Math.hypot(goose.pos.x-(GOLF.x0+GOLF.x1)/2,goose.pos.z-(GOLF.z0+GOLF.z1)/2)>24){toast('<em>Left the course.</em>');mgEnd();return;}
 const tot=GOLF.total.reduce((a,b2)=>a+b2,0);mgHUD(`⛳ HOLE ${GOLF.h+1}/3 · par 3 · strokes ${GOLF.strokes} · total ${tot}${GOLF.st==='swing'?`<div style="height:8px;border-radius:4px;background:#333;margin-top:6px;overflow:hidden"><div style="height:8px;width:${Math.round(GOLF.pow*100)}%;background:${GOLF.pow>.8?'#e0484b':'#f2c230'}"></div></div>`:''}`);}
function golfSunk(){GOLF.total.push(GOLF.strokes);const s=GOLF.strokes;toast(`<em>${s===1?'HOLE IN ONE!':s===2?'Birdie!':s===3?'Par.':s===4?'Bogey.':'Done.'}</em>${s} stroke${s>1?'s':''}.`);if(s===1)chaos(0,null);
 GOLF.nextT=.9;}
function golfNext(){{GOLF.h++;if(GOLF.h>=GOLF.holes.length){const tot=GOLF.total.reduce((a,b)=>a+b,0);mgEnd();const best=SAVE.golfBest||99;if(tot<best)SAVE.golfBest=tot;const br=Math.max(0,12-tot);if(br)addBread(br,'Putt-Putt Paradise');persist();showDlg('Putt-Putt Paradise',`Final score: ${tot} (par 9). ${tot<=7?'Under par. The windmill respects you.':tot<=9?'Right on par.':'The windmill wins this time.'} Best: ${Math.min(best,tot)}.${br?` +${br} bread.`:''}`,[['Play again ($3)',()=>setTimeout(golfStart,60)]]);}else golfTee();}}
// ===== glue =====
function mgUpdate(dt){bbUpdate(dt);pbUpdate(dt);golfUpdate(dt);}
function mgClick(){if(MG.on==='bb'){bbShoot();return true;}if(MG.on==='pb')return pbClick();if(MG.on==='golf')return golfClick();return false;}
function mgTalk(){if(MG.on||DRV.car||INSIDE)return false;const dre=DRE_N();if(dre&&dre.active!==false&&dist(dre.pos,goose.pos)<3&&Math.hypot(goose.pos.x-76,goose.pos.z-42)<14){showDlg('Dre',(SAVE.met.dre?'':(SAVE.met.dre=1,scriptTx(CHAT.dre.first)+'\n\n'))+`“Wanna shoot around? 60 seconds. Twos and threes.” Best: ${SAVE.bbBest||0}.`,[['Shootaround',()=>setTimeout(bbStart,60)]]);return true;}
 if(BB.hoops.some(h=>Math.hypot(goose.pos.x-h.x,goose.pos.z-(h.z-h.f*.9))<2.2)){bbStart();return true;}
 if(dist(PAT.pos,goose.pos)<3){showDlg('Pat',`“Pickleball? Eleven, win by two. Real rules. I’ll go easy on you.” (Pat will not go easy on you.)`,[['Play Pat',()=>setTimeout(pbStart,60)]]);return true;}
 if(Math.hypot(goose.pos.x-GOLF.sign.x,goose.pos.z-GOLF.sign.z)<3){showDlg('Putt-Putt Paradise',`Three holes, par 3 each. The third one has a windmill. $3. Best: ${SAVE.golfBest||'—'}.`,[['Play ($3)',()=>setTimeout(golfStart,60)]]);return true;}return false;}
function mgPrompt(){if(MG.on)return MG.on==='golf'?(GOLF.st==='swing'?'<span class="kbd">Click</span> Hit!':'<span class="kbd">A</span>/<span class="kbd">D</span> aim · <span class="kbd">Click</span> swing'):MG.on==='pb'?'Get to the ring · <span class="kbd">Click</span> hit':'<span class="kbd">Click</span> shoot · hold right mouse to aim';if(DRV.car||INSIDE)return null;
 const dre=DRE_N();if(dre&&dre.active!==false&&dist(dre.pos,goose.pos)<3&&Math.hypot(goose.pos.x-76,goose.pos.z-42)<14)return '<span class="kbd">T</span> Shoot around with Dre';if(BB.hoops.some(h=>Math.hypot(goose.pos.x-h.x,goose.pos.z-(h.z-h.f*.9))<2.2))return '<span class="kbd">T</span> Shootaround (60 s)';if(dist(PAT.pos,goose.pos)<3)return '<span class="kbd">T</span> Play pickleball with Pat';if(Math.hypot(goose.pos.x-GOLF.sign.x,goose.pos.z-GOLF.sign.z)<3)return '<span class="kbd">T</span> Putt-Putt Paradise ($3)';return null;}
/* ---------- more businesses ----------
   Dmitri's Auto Salvage (illegal): drive a car you stole into the bay at the junkyard and stop. He makes an offer.
   Burger Barn deliveries (legal): Gus gives you an order and an address. Get there before it's cold.
   The Feather Club (illegal): fights for money under the warehouse, after 8 PM. Talk to Vinnie to pick a fight. */
// --- chop shop ---
const CHOP={x0:130,x1:140,z0:39.5,z1:48.5,cx:135,cz:44,day:-1,n:0,cool:0};
{const g=new THREE.Group();scene.add(g);const wm=M(0x6a6e72,{metalness:.4,roughness:.6});
 box(10.4,.2,9.4,M(0x4a4a46,{roughness:.9}),CHOP.cx,.05,CHOP.cz,g);for(const z of [CHOP.z0-.2,CHOP.z1+.2]){box(10.4,3.6,.2,wm,CHOP.cx,1.8,z,g);addCol(CHOP.x0-.4,CHOP.x1,z<CHOP.cz?z-.8:z-.12,z<CHOP.cz?z+.12:z+.8,3.6);}box(.2,3.6,9.4,wm,CHOP.x0-.3,1.8,CHOP.cz,g);addCol(CHOP.x0-1.4,CHOP.x0-.2,CHOP.z0-.3,CHOP.z1+.3,3.6);/* back wall on the west: the bay opens east, onto the x150 road */
 box(6.4,.04,8,M(0x55575a,{roughness:.95}),CHOP.x1+3.2,.02,CHOP.cz,g,false);
 box(10.8,.2,9.8,M(0x5a4a44),CHOP.cx,3.7,CHOP.cz,g);const t=signTex("DMITRI'S AUTO SALVAGE · NO QUESTIONS",'#2b2b2b','#f2c230',1024,140,'900 52px Impact, Arial');const sm=mesh(new THREE.PlaneGeometry(8,1.08),new THREE.MeshStandardMaterial({map:t}),CHOP.x1+.05,3.1,CHOP.cz,g,false);sm.rotation.y=Math.PI/2;
 for(let i=0;i<3;i++){const tire=mesh(new THREE.TorusGeometry(.32,.12,6,12),M(0x1a1a1a),CHOP.x0+.4,.15+i*.24,CHOP.z0+.6,g);tire.rotation.x=Math.PI/2;}box(1.2,.9,.6,M(0xc0392b,{metalness:.4}),CHOP.x0+.6,.45,CHOP.z1-.5,g);
 const d=g;CHOP.g=d;}
const DMITRI={h:makeHuman({skin:0xe0b18f,shirt:0x3a3a3a,pants:0x2b3138,jacket:0x4a5236,hair:0x1a1410,hairStyle:'bald',beard:true,shoes:0x111111}),pos:V(CHOP.x0+1,0,CHOP.z1-1.6),rot:Math.PI/2,name:'Dmitri',h2:1.9,sayCD:0,bubbleT:0};DMITRI.h.g.position.copy(DMITRI.pos);DMITRI.h.g.rotation.y=DMITRI.rot;
const CHOPV={sedan:180,suv:260,pickup:220,van:160,bus:150,moto:140,moped:60,bike:15};
function chopValue(c){let v=c.lr?(c.resp&&c.resp.kind==='fed'?650:450):c.isTruck?240:(CHOPV[c.type]||150);if(c.lux)v=c.lux;if(c.burnt)return 30;const P=c.parts||[];const off=P.length?P.filter(p=>p.off).length/P.length:0;v*=1-off*.6-(Math.min(c.dmg||0,150)/150)*.25;return Math.max(20,Math.round(v/5)*5);}
function chopUpdate(dt){animHuman(DMITRI.h,dt,'idle',0,G.t);const c=DRV.car;CHOP.cool-=dt;if(!c||CHOP.cool>0||G.dlg)return;const inBay=c.pos.x>CHOP.x0&&c.pos.x<CHOP.x1&&c.pos.z>CHOP.z0&&c.pos.z<CHOP.z1;if(!inBay||Math.abs(c.sp||0)>1.2)return;CHOP.cool=6;
 if(c.owned){showDlg('Dmitri · Auto Salvage','“This one has papers. Your name is on them. I don’t buy cars with papers. Bad for business.”',[]);return;}
 if(c.armor){showDlg('Dmitri · Auto Salvage','“An armored truck. In my bay. You are either very brave or very stupid. Get it out.”',[]);return;}
 if(CHOP.day!==G.day){CHOP.day=G.day;CHOP.n=0;}if(CHOP.n>=3){showDlg('Dmitri · Auto Salvage','“Three is enough for one day. The scrap guy asks questions after three.”',[]);return;}
 const v=chopValue(c);sayText(DMITRI,pick(['Nice. Very nice.','Where did you get this? Don’t answer.','Hm. I’ve seen worse.']),true);
 showDlg('Dmitri · Auto Salvage',`“${carLabel(c).replace(/^./,m=>m.toUpperCase())}. ${c.burnt?'It’s a cinder. I give you scrap price.':c.lr?'A police car? Ha! The parts are gold.':'I can move the parts.'} ${'$'+v}, cash. No questions. You get out, I make it disappear.”`,[[`Sell it for $${v}`,()=>{exitCar();c.g.visible=false;c.chopped=true;c.parked=true;c.v=0;c.sp=0;if(c.col)c.col.h=-1;c.pos.set(c.pos.x,-50,c.pos.z);CHOP.n++;addCash(v,'Dmitri: '+carLabel(c));skXP('stealth',3);
   setTimeout(()=>post('Westhaven PD','Another car reported stolen this week. Investigators believe it was taken apart “very quickly, by professionals, or a goose.”'),4000);}],['Keep it',()=>{}]]);}
function chopTalk(){if(modTalk())return true;if(!DRV.car&&dist(DMITRI.pos,goose.pos)<3){sayText(DMITRI,'Bring me a car.',true);showDlg('Dmitri · Auto Salvage','“You want to sell me a car? Bring one. Drive it into the bay here and stop. I look, I make an offer, cash. I don’t buy cars with papers, and I don’t buy armored trucks. Three a day.”',[]);return true;}const c=DRV.car;if(c&&c.pos.x>CHOP.x0-1&&c.pos.x<CHOP.x1&&c.pos.z>CHOP.z0&&c.pos.z<CHOP.z1){CHOP.cool=0;c.sp=0;if(c.vel)c.vel.set(0,0,0);chopUpdate(0);return true;}return false;}
function chopPrompt(){if(!DRV.car&&dist(DMITRI.pos,goose.pos)<3)return '<span class="kbd">T</span> Talk to Dmitri';const c=DRV.car;if(!c)return null;const inBay=c.pos.x>CHOP.x0&&c.pos.x<CHOP.x1+4&&c.pos.z>CHOP.z0-3&&c.pos.z<CHOP.z1+3;return inBay?'Pull into the bay and stop (or press <span class="kbd">T</span>). Dmitri buys stolen cars.':null;}
// --- Burger Barn delivery runs ---
const DELIV={on:false,x:0,z:0,t:0,total:0,addr:'',n:0};
function deliveryStart(){if(DELIV.on)return;const H2=HOUSES.filter(h=>{const d=Math.hypot(h.x-WINDOW.x,h.z-WINDOW.z);return d>50&&d<190;});const h=pick(H2);const fz=h.face||1;DELIV.x=h.x+fz*1;DELIV.z=h.z+fz*5.4;
 const d=Math.hypot(DELIV.x-WINDOW.x,DELIV.z-WINDOW.z);DELIV.total=DELIV.t=Math.round(25+d/7);DELIV.on=true;DELIV.addr=`${Math.round(Math.abs(h.x)+Math.abs(h.z))} ${pick(['Elm St','Maple Ct','Oak Ave','Birch Ln','Pond Rd','Edge Rd'])}`;
 wpSet(DELIV.x,DELIV.z,'Delivery: '+DELIV.addr);toast(`<em>Order up.</em>One Barn Burger to ${DELIV.addr}. You have ${DELIV.t} seconds. A car would help. Follow the waypoint.`);}
function deliveryUpdate(dt){let e=$('deliv');if(!DELIV.on){if(e)e.style.display='none';return;}if(!e){e=document.createElement('div');e.id='deliv';e.style.cssText='position:fixed;left:50%;top:116px;transform:translateX(-50%);padding:6px 14px;border-radius:10px;background:rgba(18,20,26,.85);color:#ffd58a;font:800 13px Inter,Arial;z-index:40';document.body.appendChild(e);}
 DELIV.t-=dt;e.style.display='block';const d=Math.hypot(goose.pos.x-DELIV.x,goose.pos.z-DELIV.z)-(DRV.car?2:0);e.textContent=`DELIVERY · ${DELIV.addr} · ${Math.max(0,Math.ceil(DELIV.t))} s · ${Math.round(Math.max(0,d))} m`;
 if(d<4){DELIV.on=false;wpClear(true);qev('deliver');const left=Math.max(0,DELIV.t);const tip=Math.round(left/DELIV.total*14);DELIV.n++;SAVE.delivN=(SAVE.delivN||0)+1;addCash(12+tip,`Delivery${tip?` + $${tip} tip`:''}`);skXP('driving',3);
  toast(pick(['<em>Delivered.</em>The customer stares at you. Then at the burger. Then at you. Tip included.','<em>Delivered.</em>“Is this… the goose? From the news?” Yes.','<em>Delivered.</em>Still warm. Somehow.']));return;}
 if(DELIV.t<=0){DELIV.on=false;wpClear(true);toast('<em>Too late.</em>The burger is cold. Gus will take it out of… nothing. You don’t get paid.','bad');}}
// --- The Feather Club ---
const CLUB=interior('club',{name:'The Feather Club',kind:'club',door:{x:155.4,z:-35},out:{x:154.2,z:-35,h:-Math.PI/2}});
{const I=CLUB;buildRoom(I,18,14,0x3a3236,0x4a3a32);const rg=new THREE.Group();I.bg.add(rg);
 const mat=mesh(new THREE.PlaneGeometry(7,7),M(0xb8a888,{roughness:1}),I.X(0),.07,I.Z(-1),I.bg,false);mat.rotation.x=-Math.PI/2;
 for(const [x,z] of [[-3.5,-4.5],[3.5,-4.5],[-3.5,2.5],[3.5,2.5]])cyl(.08,.08,1.3,M(0x8a2a22),I.X(x),.65,I.Z(z),I.bg,8);
 for(const y of [.5,.9,1.2]){box(7,.04,.04,M(0xc0392b),I.X(0),y,I.Z(-4.5),I.bg);box(7,.04,.04,M(0xc0392b),I.X(0),y,I.Z(2.5),I.bg);box(.04,.04,7,M(0xc0392b),I.X(-3.5),y,I.Z(-1),I.bg);box(.04,.04,7,M(0xc0392b),I.X(3.5),y,I.Z(-1),I.bg);}
 furn(I,'counter',6,4.6,Math.PI/2);for(const x of [-7,-5,5,7])furn(I,'shelf',x,-6.6);
 const t=signTex('THE FEATHER CLUB','#1a1214','#e84393',1024,150,'900 90px Impact, Arial');mesh(new THREE.PlaneGeometry(5,.73),new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.6}),I.X(0),2.6,I.Z(-6.95),I.bg,false);
 mergeStatic(I.bg);I.crowd=[];for(let i=0;i<10;i++){const sp=pick(['raccoon','possum','squirrel','duck','fox','skunk']);const m=critter(specVary(SPEC[sp],sp));const a=i/10*Math.PI*2;m.g.position.set(I.X(Math.cos(a)*5.2),0,I.Z(-1+Math.sin(a)*4.8));m.g.rotation.y=Math.atan2(-Math.cos(a),-Math.sin(a));scene.add(m.g);I.crowd.push(m);}}
// the club's street door: a steel door at the south end of the shipping warehouse's street wall, with a neon sign over it
// (it stood in the river where the warehouse used to be until the warehouse moved east)
{const g=new THREE.Group();g.position.set(155.92,0,-35);g.rotation.y=-Math.PI/2;scene.add(g);box(1.3,2.3,.12,M(0x2b2b2e,{metalness:.5,roughness:.5}),0,1.15,.0,g);box(.08,.08,.06,M(0xc0c0c0,{metalness:.9}),.45,1.1,.08,g);
 const t=signTex('THE FEATHER CLUB','#1a1214','#ff4fa8',1024,150,'900 96px Impact, Arial');const nm=new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:1.1});mesh(new THREE.PlaneGeometry(3.4,.5),nm,0,2.85,.04,g,false);
 const hr=signTex('8 PM – 4 AM','#1a1214','#f2c230',512,100,'800 60px Arial');mesh(new THREE.PlaneGeometry(.9,.18),new THREE.MeshStandardMaterial({map:hr,emissive:col(0xffffff),emissiveMap:hr,emissiveIntensity:.8}),0,2.45,.04,g,false);}
const VINNIE={h:makeHuman({skin:0xc68b59,shirt:0x2b2b2b,jacket:0x5a2a5a,pants:0x2b2b2b,hair:0x111111,mustache:0x111111,glasses:0x111111,shoes:0x111111}),pos:V(CLUB.X(6),0,CLUB.Z(3.2)),rot:-Math.PI/2,name:'Vinnie (bookie)',h2:1.9,sayCD:0,bubbleT:0};VINNIE.h.g.position.copy(VINNIE.pos);VINNIE.h.g.rotation.y=VINNIE.rot;
const CLUBFOES=[['Scrappy','raccoon',20,5,45,8],['Big Lenore','possum',45,10,70,10],['The Badger','badger',110,20,100,13],['Mr. Swan','swan',300,40,150,16]];
function clubOpen(){return G.time>=20||G.time<4;}
function clubTalk(){const w=SAVE.clubW||0;const opts=CLUBFOES.map(([nm,sp,purse,fee,hp,dmg],i)=>[`${nm}: entry $${fee}, purse $${purse}${i>w?' (beat '+CLUBFOES[i-1][0]+' first)':''}`,()=>{if(i>w){sayText(VINNIE,'Work your way up, champ.',true);return;}if(CLUB.foe){sayText(VINNIE,'One fight at a time.',true);return;}if(SAVE.cash<fee){sayText(VINNIE,'No entry fee, no fight.',true);return;}SAVE.cash-=fee;persist();setTimeout(()=>clubFight(i),300);}]);
 showDlg('Vinnie · bookie',`“Welcome to the Feather Club. First rule: everybody talks about it. Pick an opponent. You pay the entry, you win, you take the purse.” Record: ${SAVE.clubWins||0} wins.`,opts);}
function clubFight(i){const [nm,sp,purse,fee,hp,dmg]=CLUBFOES[i];const I=CLUB;const spec=sp==='badger'?{c:0x4a4a4a,belly:0xe8e8e8,mask:0xf4f4f4,tail:'stub',wide:1.2,s:1.1}:sp==='swan'?{c:0xf8f8f8,headC:0xf8f8f8,bill:0xe86a1a,bird:true,s:1.3}:SPEC[sp];
 const m=critter(spec);scene.add(m.g);const a={id:'club'+i,name:nm,mesh:m,pos:V(I.X(2.2),0,I.Z(-1)),rot:-Math.PI/2,spd:0,sayCD:0,bubbleT:0,h2:1.1,path:[],wait:0,state:'fight',t:0,club:true,ox:I.ox,oz:I.oz,purse,tier:i,lines:['…']};
 goose.pos.set(I.X(-2.2),0,I.Z(-1));goose.h=Math.PI/2;CLUB.foe=a;fightStart(a,'club');a.fight.hp=a.fight.max=hp;a.fight.dmg=dmg;a.fight.st='stagger';a.fight.t=1.5;sayText(VINNIE,`In this corner: ${nm}! In the other corner: a goose!`,true);sTone(null,880,880,.4,'square',.1);}
function clubEnd(won){const a=CLUB.foe;if(!a)return;CLUB.foe=null;setTimeout(()=>{scene.remove(a.mesh.g);},won?4000:1500);
 if(won){SAVE.clubWins=(SAVE.clubWins||0)+1;qev('clubwin',{s:a.tier+1});SAVE.clubW=Math.max(SAVE.clubW||0,a.tier+1);addCash(a.purse,`Feather Club purse: beat ${a.name}`);for(const m of CLUB.crowd)m.g.position.y=.25;setTimeout(()=>{for(const m of CLUB.crowd)m.g.position.y=0;},600);sayText(VINNIE,pick(['WHAT A FIGHT!','The goose! THE GOOSE!','Somebody get that bird a belt!']),true);if(a.tier===3){banner('CHAMPION','The Feather Club','You beat Mr. Swan. Nobody beats Mr. Swan.');}}
 else sayText(VINNIE,'Better luck next time, champ. House keeps the entry.',true);persist();}
function clubUpdate(dt){if(INSIDE!==CLUB)return;animHuman(VINNIE.h,dt,'idle',0,G.t);for(const m of CLUB.crowd){m.g.rotation.x=Math.sin(G.t*6+m.g.position.x)*.05;}
 const a=CLUB.foe;if(!a)return;if(a.fight)fightActor(a,dt);const m=a.mesh;m.g.position.set(a.pos.x,0,a.pos.z);m.g.rotation.y=a.rot;fightPose(a);fightUpdate(dt);
 if(!a.fight){clubEnd(false);return;}if(a.fight.st==='down'&&!a.won){a.won=true;clubEnd(true);}}
/* pickleball gets a broadcast camera: high behind the goose's baseline, looking down the court, so the
   building behind the court can't get in the way */
const PBCAM={k:0,pos:V(),look:V()};
{const _cu=camUpdate;camUpdate=function(dt){_cu.apply(this,arguments);PBCAM.k=approach(PBCAM.k,MG.on==='pb'&&!DRV.car?1:0,dt*2.5);if(PBCAM.k<=0)return;const P=PB,e=PBCAM.k*PBCAM.k*(3-2*PBCAM.k);
 const w=V(P.x0-3.6,7.4,PBCZ+(goose.pos.z-PBCZ)*.45),l=V(P.net-2.5,.2,PBCZ+(goose.pos.z-PBCZ)*.3);
 if(PBCAM.pos.y===0){PBCAM.pos.copy(w);PBCAM.look.copy(l);}PBCAM.pos.lerp(w,1-Math.exp(-5*dt));PBCAM.look.lerp(l,1-Math.exp(-5*dt));
 camera.position.lerp(PBCAM.pos,e);const lk=V(0,0,-1).applyQuaternion(camera.quaternion).multiplyScalar(10).add(camera.position);camera.lookAt(lk.lerp(PBCAM.look,e));};}

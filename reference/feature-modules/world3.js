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
const SHOPWEAR=[['snorkel',60],['pocketsquare',80],['visor',90],['bikehelmet',70],['drivegloves',110],['fannypack',140],['rainboots',100],['tuxedo',220],['skates',150],['propeller',260],['jetpack',480],['crown',900]];
/* ---------- interiors ---------- */
const INT={};const INTL=[];let INSIDE=null;
function interior(id,o){const i=INTL.length;const ox=-1000,oz=-200+i*70;const I=Object.assign({id,ox,oz,objs:[],actors:[],broken:!!SAVE.broken[id]},o);INT[id]=I;INTL.push(I);return I;}
function buildRoom(I,w,d,wallHex,floorHex,parts){const bg=new THREE.Group();scene.add(bg);const X=x=>I.ox+x,Z=z=>I.oz+z;const t=.3,h=3.2;
 const fl=new THREE.PlaneGeometry(w+6,d+6);const f=mesh(fl,new THREE.MeshStandardMaterial({color:col(0x3a4a2a),roughness:1}),X(0),-.01,Z(0),scene,false);f.rotation.x=-Math.PI/2;
 const floor=new THREE.BoxGeometry(w,.1,d);scaleUV(floor,w/2,d/2);mesh(floor,new THREE.MeshStandardMaterial({map:TX.wood||null,color:col(floorHex),roughness:.7}),X(0),.0,Z(0),bg);
 const wm=new THREE.MeshStandardMaterial({color:col(wallHex),roughness:.9});const wall=(x0,x1,z0,z1,hh=h)=>{const g=new THREE.BoxGeometry(x1-x0,hh,z1-z0);mesh(g,wm,X((x0+x1)/2),hh/2,Z((z0+z1)/2),bg);addCol(X(x0),X(x1),Z(z0),Z(z1),hh+.2);};
 wall(-w/2,w/2,-d/2-t,-d/2);wall(-w/2-t,-w/2,-d/2,d/2);wall(w/2,w/2+t,-d/2,d/2);wall(-w/2,-1.2,d/2,d/2+t);wall(1.2,w/2,d/2,d/2+t);box(2.4,.8,t,wm,X(0),h-.4,Z(d/2+t/2),bg);
 for(const p of parts||[])wall(...p);
 const mat=mesh(new THREE.PlaneGeometry(1.8,1),new THREE.MeshStandardMaterial({color:col(0xb84a3a),roughness:1}),X(0),.06,Z(d/2-.7),bg,false);mat.rotation.x=-Math.PI/2;
 I.exit={x:X(0),z:Z(d/2+1.1)};I.spawn={x:X(0),z:Z(d/2-1.4)};I.bg=bg;I.X=X;I.Z=Z;return bg;}
function furn(I,kind,x,z,rot=0){const bg=I.bg,X=I.X,Z=I.Z;const g=new THREE.Group();g.position.set(X(x),0,Z(z));g.rotation.y=rot;bg.add(g);let cw=1,cd=1,ch=1;
 switch(kind){
  case 'sofa':{const m=M(pick([0x7a3b3b,0x3b5a7a,0x5a6a3a,0x8a6a4a]),{roughness:.95});box(2.4,.45,.9,m,0,.35,0,g);box(2.4,.7,.25,m,0,.75,-.35,g);box(.25,.55,.9,m,-1.2,.55,0,g);box(.25,.55,.9,m,1.2,.55,0,g);cw=2.5;cd=.95;ch=.6;break;}
  case 'tvstand':{box(1.6,.55,.5,M(0x3a2a1e),0,.28,0,g);cw=1.6;cd=.5;ch=.55;break;}
  case 'table':{box(1.6,.08,1,M(0x8a6a4a),0,.78,0,g);for(const sx of [-.7,.7])for(const sz of [-.4,.4])box(.07,.78,.07,M(0x6a4a3a),sx,.39,sz,g);cw=1.6;cd=1;ch=.82;break;}
  case 'bed':{box(2,.4,2.4,M(0x6a4a3a),0,.25,0,g);box(1.9,.2,2.3,M(0xf4f1ea),0,.52,0,g);box(1.9,.08,1.5,M(pick([0x5a7a9a,0x9a5a6a,0x6a8a5a])),0,.64,.4,g);box(.8,.15,.4,M(0xffffff),-.45,.68,-.9,g);box(.8,.15,.4,M(0xffffff),.45,.68,-.9,g);box(2,1,.12,M(0x6a4a3a),0,.8,-1.2,g);cw=2;cd=2.4;ch=.62;break;}
  case 'counter':{box(3,.9,.7,M(0xe8e3d8),0,.45,0,g);box(3.04,.06,.74,M(0x3a3a3a,{roughness:.3}),0,.92,0,g);cw=3;cd=.7;ch=.95;break;}
  case 'fridge':{box(.9,2,.8,M(0xf4f4f4,{roughness:.3}),0,1,0,g);box(.05,.5,.05,M(0x999999,{metalness:.8}),.35,1.3,.42,g);cw=.9;cd=.8;ch=2;break;}
  case 'dresser':{box(1.4,.9,.5,M(0x8a5a3a),0,.45,0,g);for(let i=0;i<3;i++)box(1.3,.2,.02,M(0x9a6a4a),0,.2+i*.27,.26,g);cw=1.4;cd=.5;ch=.92;break;}
  case 'shelf':{box(1.4,1.8,.4,M(0x7a5a3a),0,.9,0,g);for(let i=0;i<4;i++)box(1.3,.04,.36,M(0x9a7a5a),0,.3+i*.45,0,g);cw=1.4;cd=.4;ch=1.8;break;}
  case 'armchair':{const m=M(0x8a5a3a,{roughness:.95});box(1,.45,.9,m,0,.35,0,g);box(1,.7,.22,m,0,.75,-.35,g);cw=1;cd=.9;ch=.6;break;}
  case 'rack':{box(2,.06,.06,M(0x999999,{metalness:.8}),0,1.5,0,g);for(const sx of [-.95,.95])box(.05,1.5,.05,M(0x999999,{metalness:.8}),sx,.75,0,g);for(let i=0;i<7;i++){const s=box(.12,.8,.5,M(pick([0xc0392b,0x2c5fa8,0xf1c40f,0x27ae60,0x8e44ad,0xf2f2f2,0x222222])),-.75+i*.25,1.05,0,g);}cw=2;cd=.5;ch=1.6;break;}
  case 'mirror':{box(.9,1.8,.06,M(0xc8d8e0,{roughness:.02,metalness:.9}),0,1.1,0,g);box(1,1.9,.04,M(0x8a6a3a),0,1.1,-.03,g);cw=1;cd=.1;ch=2;break;}
  case 'perch':{cyl(.04,.04,1.4,M(0x6a4a3a),0,.7,0,g,6);box(.6,.05,.05,M(0x6a4a3a),0,1.4,0,g);cw=.2;cd=.2;ch=1.4;break;}
  case 'cases':{box(2.6,.9,.7,M(0x4a3a2a),0,.45,0,g);box(2.6,.3,.7,new THREE.MeshStandardMaterial({color:col(0xbfd9e6),transparent:true,opacity:.35,roughness:.05}),0,1.05,0,g);for(let i=0;i<5;i++)sph(.06,M(pick([0xd4a62a,0xc0c0c0,0xc0392b])),-1+i*.5,.95,0,g,8,6);cw=2.6;cd=.7;ch=1.2;break;}
  case 'safe':{box(.9,1,.8,M(0x3a4048,{metalness:.7,roughness:.4}),0,.5,0,g);cyl(.12,.12,.04,M(0xc0c0c0,{metalness:.9}),0,.6,.42,g,16).rotation.x=Math.PI/2;cw=.9;cd=.8;ch=1;break;}}
 if(ch>.2){const c=Math.cos(rot),s=Math.sin(rot);const hw=Math.abs(cw/2*c)+Math.abs(cd/2*s),hd=Math.abs(cw/2*s)+Math.abs(cd/2*c);addCol(X(x)-hw,X(x)+hw,Z(z)-hd,Z(z)+hd,ch);}return g;}
function loot(I,kind,name,x,y,z){const o=addObj(kind,name,I.X(x),y,I.Z(z),'none',{loot:true});I.objs.push(o);return o;}
// --- the stores ---
const PAWN=interior('pawn',{name:'Pawn & Loan',kind:'shop',door:{x:60,z:-30.4},out:{x:60,z:-28.6,h:0}});
{const I=PAWN;buildRoom(I,12,9,0x6b5a4a,0x7a6a5a);furn(I,'cases',-2,-1.5);furn(I,'cases',2.5,-1.5);furn(I,'shelf',-5,-3.5);furn(I,'shelf',-3.4,-3.9);furn(I,'shelf',4.6,-3.9);furn(I,'perch',-4.6,1.2);furn(I,'safe',5,-.5);
 loot(I,'goldbar','Gold bar (the safe was open)',5,1.05,-.5);loot(I,'conductor','Antique train hat',-5,1.25,-3.5);
 mergeStatic(I.bg);}
const THREADS=interior('threads',{name:'Feathers & Threads',kind:'shop',door:{x:84,z:-30.4},out:{x:84,z:-28.6,h:0}});
{const I=THREADS;buildRoom(I,12,9,0xe9d9e6,0xd8c8b8);furn(I,'rack',-3.5,-2);furn(I,'rack',0,-2);furn(I,'rack',3.5,-2);furn(I,'rack',-3.5,1);furn(I,'mirror',5.6,0,-Math.PI/2);furn(I,'mirror',-5.6,0,Math.PI/2);furn(I,'counter',2.5,2.8);mergeStatic(I.bg);}
// --- houses you can break into ---
const HOUSEINT=[['hendersons','The Hendersons’ house',-79,-39.5,1,{skin:0xf2d0b5,shirt:0x9b59b6,pants:0x2b2b2b,hair:0xb5651d,hairStyle:'curly'},'Mrs. Henderson'],
 ['vandermeer','The Vandermeer residence',-108,12.5,1,{skin:0xc68b59,shirt:0x2e86c1,pants:0x5a4a3a,hair:0x111111,glasses:0x222222},'Mr. Vandermeer'],
 ['mayor','The Mayor’s house',-130,-106.5,-1,{skin:0xe9b892,shirt:0xf4f4f4,jacket:0x1d2b4a,pants:0x1d2b4a,tie:0xc0392b,hair:0xc8c8c8},'Mayor Pembrooke']];
for(const [id,name,cx,cz,face,look,owner] of HOUSEINT){const wx=cx+face*-2.6,wz=cz+face*4.05;const I=interior(id,{name,kind:'house',door:{x:cx+face*1,z:cz+face*4.05},win:{x:wx,z:wz},out:{x:wx,z:cz+face*5.6,h:face>0?0:Math.PI},cx,cz,face,owner,look});
 buildRoom(I,16,11,pick([0xe8dcc8,0xdfe8e1,0xf1e6d2]),0x9a7a5a,[[-1,-.7,-5.5,1.2],[-1,-.7,3.2,5.5],[3.5,8,-.3,0]]);
 furn(I,'sofa',-4.5,2.6,Math.PI);furn(I,'tvstand',-4.5,-.6);furn(I,'armchair',-7,0,Math.PI/2);furn(I,'table',-4.5,-3.5);furn(I,'shelf',-7.3,-4.6,Math.PI/2);
 furn(I,'bed',5.5,-3.4);furn(I,'dresser',2,-5.1);furn(I,'counter',5.5,4.6,Math.PI);furn(I,'fridge',7.4,2,-Math.PI/2);furn(I,'table',4,2.2);
 loot(I,'tv','Big TV',-4.5,.56,-.6);loot(I,'trophy',id==='mayor'?'“World’s Okayest Mayor” trophy':'Bowling trophy',-7.3,1.26,-4.6);loot(I,'jewelry','Jewelry box',2,.93,-5.1);loot(I,'cake','Half a birthday cake',4,.83,2.2);loot(I,'goldfish','Goldfish (in bowl)',-4.5,.83,-3.5);loot(I,'painting',id==='mayor'?'Portrait of the Mayor':'Painting of a boat',-1.2,1.5,0);loot(I,'toaster','Toaster',5.5,.96,4.6);
 if(id==='mayor')loot(I,'goldbar','The Key to the City (it’s a gold bar)',6,.7,-3.4);
 mergeStatic(I.bg);const h=makeHuman(look);h.g.visible=false;I.home={h,pos:V(),rot:0,spd:0,name:owner,h2:1.9,sayCD:0,bubbleT:0,state:'away'};}
// break-in marks (glass) on the real houses
const glassBroken=I=>{if(I.glass)return;const t=ctex(128,96,(g,w,h)=>{g.fillStyle='#111';g.fillRect(0,0,w,h);g.strokeStyle='#cfe6f0';g.lineWidth=3;for(let i=0;i<9;i++){g.beginPath();g.moveTo(w/2,h/2);g.lineTo(Math.random()*w,Math.random()*h);g.stroke();}},false);
 const m=mesh(new THREE.PlaneGeometry(1.5,1.25),new THREE.MeshBasicMaterial({map:t}),I.win.x,1.95,I.win.z+I.face*.06,scene,false);m.rotation.y=I.face>0?0:Math.PI;I.glass=m;};
for(const I of INTL)if(I.kind==='house'&&I.broken)glassBroken(I);
function nearDoorOf(){for(const I of INTL){const d=Math.hypot(goose.pos.x-I.door.x,goose.pos.z-I.door.z);if(d<1.5)return [I,'door'];if(I.win&&Math.hypot(goose.pos.x-I.win.x,goose.pos.z-I.win.z)<1.5)return [I,'win'];}return null;}
function shopOpen(){return G.time>=7&&G.time<21;}
function enterInterior(I,how){if(INSIDE||G.cut>0)return;G.cut=.7;const f=$('fade');f.style.opacity=1;setTimeout(()=>{enterInteriorNow(I,how);f.style.opacity=0;},300);}
function enterInteriorNow(I,how){INSIDE=I;G.inside=I.id;goose.pos.set(I.spawn.x,0,I.spawn.z);goose.h=Math.PI;goose.speed=0;goose.push.set(0,0,0);cam.yaw=0;if(DRV.car)exitCar();
 for(const n of NPCS)if(['chase','film','escort','follow'].includes(n.state))toRoute(n);
 const hm=I.home;if(hm){const night=G.time<6.5||G.time>22;const home=night||Math.random()<.35;hm.state=home?(night?'sleep':'sit'):'away';hm.h.g.visible=home;if(home){if(night){hm.pos.set(I.X(5.5),.55,I.Z(-3.4));hm.rot=0;}else{hm.pos.set(I.X(-7),0,I.Z(0));hm.rot=Math.PI/2;}}
  if(how==='win'){chaos(18,`Broke into ${I.name}`,V(I.win.x,0,I.win.z));}if(hm.state==='sit'){hm.state='chase';sayText(hm,pick(['Excuse me?!','GET OUT OF MY HOUSE.','Is that a goose? In my house? Again?']),true);}}
 qev('enter',{id:I.id});toast(`<em>${esc(I.name)}</em>${I.kind==='shop'?(I===PAWN?'Talk to Vic to sell what you’re carrying. Gerald knows things.':'Talk to Paulette to browse.'):hm&&hm.state==='sleep'?'Someone’s asleep. Don’t honk.':'Nobody’s home. Probably.'}`);}
function exitInterior(){const I=INSIDE;if(!I||G.cut>0)return;G.cut=.6;const f=$('fade');f.style.opacity=1;setTimeout(()=>{INSIDE=null;G.inside=null;goose.pos.set(I.out.x,0,I.out.z);goose.h=I.out.h;goose.speed=0;cam.yaw=0;if(I.home){I.home.h.g.visible=false;I.home.state='away';}f.style.opacity=0;},300);}
// shopkeepers
const VIC={h:makeHuman({skin:0xe0b18f,shirt:0x3a3a3a,pants:0x2b2b2b,hair:0x2a1d14,hairStyle:'bald',mustache:0x2a1d14,glasses:0x111111}),pos:V(PAWN.X(0),0,PAWN.Z(-2.6)),rot:0,name:'Vic',h2:1.9,sayCD:0,bubbleT:0};
const PAULETTE={h:makeHuman({skin:0xf2d0b5,shirt:0xe84393,pants:0x2b2b2b,hair:0x1a1410,bun:true,glasses:0x9b59b6}),pos:V(THREADS.X(2.5),0,THREADS.Z(3.7)),rot:Math.PI,name:'Paulette',h2:1.9,sayCD:0,bubbleT:0};
for(const k of [VIC,PAULETTE]){k.h.g.position.copy(k.pos);k.h.g.rotation.y=k.rot;}
const GERALD=(()=>{const m=critter({c:0x2c8fd8,headC:0xf2c230,bill:0x222222,bird:true,hook:true,s:.85});scene.add(m.g);const p=V(PAWN.X(-4.6),1.15,PAWN.Z(1.2));m.g.position.copy(p);m.g.rotation.y=Math.PI*.8;return {mesh:m,pos:p,rot:Math.PI*.8,name:'Gerald',h2:.8,sayCD:0,bubbleT:0,giver:true,id:'gerald'};})();
function interiorUpdate(dt){const I=INSIDE;if(!I)return;if(Math.hypot(goose.pos.x-I.exit.x,goose.pos.z-I.exit.z)<1.3){exitInterior();return;}
 for(const k of [VIC,PAULETTE])animHuman(k.h,dt,'idle',0,G.t);
 GERALD.mesh.head.rotation.y=Math.sin(G.t*.9)*.6;if(I===PAWN&&GERALD.sayCD<=0&&Math.random()<dt*.08){sayText(GERALD,pick(['I understand English. Unfortunately.','Vic undercharges. Tell no one.','Psst. I have jobs. Human jobs. Press T.','Polly’s my cousin. We don’t talk.']));}GERALD.sayCD-=dt;
 const hm=I.home;if(hm&&hm.state!=='away'){hm.sayCD-=dt;
  if(hm.state==='sleep'){hm.h.g.position.copy(hm.pos);hm.h.g.rotation.set(-Math.PI/2,0,0);if(hm.sayCD<=0){sayText(hm,'Zzz…');hm.sayCD=3;}}
  else{hm.h.g.rotation.set(0,hm.rot,0);if(hm.state==='chase'){walk(hm,goose.pos.x,goose.pos.z,3.6,dt);if(dist(hm.pos,goose.pos)<1.1){thrownOut(I,hm);return;}if(hm.sayCD<=0){sayText(hm,pick(['OUT!','SHOO!','I am calling the police! And your lawyer!','Not the TV!']));hm.sayCD=2.5;}}
   hm.pos.y=0;hm.h.g.position.copy(hm.pos);animHuman(hm.h,dt,hm.spd>.2?'walk':'idle',hm.spd,G.t);}}}
function wakeHome(why){const I=INSIDE;if(!I||!I.home||I.home.state!=='sleep')return;const hm=I.home;hm.state='chase';hm.pos.set(I.X(4),0,I.Z(-1.6));hm.h.g.rotation.set(0,0,0);sayText(hm,pick(['WHAT WAS THAT?','Who’s there?! …A GOOSE?','Honey, there’s a goose. HONEY.']),true);}
function thrownOut(I,hm){if(goose.holding)dropHeld(true);sayText(hm,'And STAY out!',true);chaos(10,`Got thrown out of ${I.name}`,V(I.door.x,0,I.door.z));exitInterior();setTimeout(()=>{goose.push.set(0,0,I.face*7);goose.vy=3;goose.air=true;},700);}
/* ---------- wildlife: the crew, quest givers and the ambient animals ---------- */
Object.assign(SPEC,{pigeon:{c:0x8a8e96,headC:0x6a7a8a,bill:0x333333,bird:true,s:.7},cat:{c:0xe0a050,belly:0xf4e0c0,ear:.12,tail:'thin',tailC:0xe0a050,snout:.06,s:.8},frog:{c:0x5aa040,belly:0xc8e080,snout:.04,ear:.02,wide:1.3,s:.65},crow:{c:0x1a1a1e,headC:0x1a1a1e,bill:0x2a2a2a,bird:true,s:.8},rat:{c:0x8a8078,belly:0xb8b0a8,ear:.1,earC:0xe8b0b0,tail:'thin',snout:.14,long:1.2,s:.6},
 deer:{c:0xb07a4a,belly:0xf0e0c8,ear:.14,tail:'stub',snout:.14,long:1.3,s:2},cow:{c:0xf6f4ee,mask:0x1a1a1a,floppy:true,dark:0x1a1a1a,snout:.08,snoutC:0xe8a0a0,wide:1.3,long:1.3,s:2.4},penguin:{c:0x1a1a1e,headC:0x1a1a1e,bill:0xf2b134,bird:true,s:1},bat:{c:0x3a2a3a,headC:0x3a2a3a,bill:0x2a1a2a,bird:true,s:.6},goat:{c:0xe8e4dc,ear:.12,snout:.12,tail:'stub',s:1.5}});
const WILD=[];
function wildActor(o){const m=critter(SPEC[o.sp]);scene.add(m.g);const a=Object.assign({mesh:m,pos:V(o.at[0],0,o.at[1]),home:V(o.at[0],0,o.at[1]),rot:rand(0,6),spd:0,sayCD:rand(0,5),bubbleT:0,h2:o.h2||.9,wp:null,wt:0,flee:0,r:o.r||3},o);m.g.position.copy(a.pos);WILD.push(a);return a;}
const CREW=[['gloria','Gloria','pigeon',[64,-82],'Downtown’s biggest gossip. Knows everyone’s business, including yours.'],['pistachio','Pistachio','squirrel',[-76,-80],'Has had eleven espressos. Today.'],['bev','Bev','beaver',[NEST.x+.6,NEST.z+3.6],'Contractor. Builds nests. Licensed in three ponds.'],['whiskers','Mr. Whiskers','cat',[42,100.5],'Cynical. Has seen things. Mostly the inside of a trailer.'],['bessie','Bessie','cow',[-82,75],'Philosophical. Stares into the middle distance professionally.']];
for(const [id,name,sp,at,bio] of CREW)wildActor({id,name,sp,at,bio,giver:true,crew:true,r:1.2,h2:sp==='cow'?2.3:1});
const GIVERS=[['ribbington','Lord Ribbington','frog',[-6,9.2]],['corvus','Corvus','crow',[137,26]],['gustavo','Gustavo','rat',[8,64]],['doreen','Doreen','deer',[-160,-96]],['henrietta','Henrietta','chicken',[-95,72]],['vincent','Vincent','fox',[122,-79]],['fernando','Fernando','skunk',[-112,-62]],['lenny','Cousin Lenny','raccoon',[66,-8]],['waddles','Admiral Waddles','penguin',[98,44]],['lazarus','Lazarus','possum',[-100,0]],['flapula','Count Flapula','bat',[-52,7.5]]];
for(const [id,name,sp,at] of GIVERS)wildActor({id,name,sp,at,giver:true,r:1.5,h2:sp==='deer'?2:1});
{const amb=[['pigeon',[[50,-30],[70,-29],[90,-29],[64,-80],[60,-78],[110,-58],[120,-58],[8,33],[14,34]]],['squirrel',[[-20,-14],[20,-15],[-30,18],[-100,-70],[-120,-50],[60,40],[-140,30]]],['rabbit',[[-90,-50],[-110,-25],[-70,25],[-130,-80],[-140,50],[100,90]]],['cat',[[-50,-33],[25,-33],[-62,30],[30,95],[110,-30]]],['goat',[[-120,90],[-90,105]]],['pigeon',[[100,-27],[130,-29],[44,-58]]]];
 for(const [sp,pts] of amb)for(const at of pts)wildActor({id:'amb',name:{pigeon:'Pigeon',squirrel:'Squirrel',rabbit:'Rabbit',cat:'Cat',goat:'Goat'}[sp],sp,at,r:sp==='pigeon'?5:7,amb:true,h2:.6});}
const WILDID={};for(const a of WILD)if(!a.amb)WILDID[a.id]=a;WILDID.gerald=GERALD;
function wildUpdate(dt){const cp=camera.position;for(const a of WILD){const dc=Math.hypot(a.pos.x-cp.x,a.pos.z-cp.z);const far=dc>85;const o=a.mesh.g;if(o._far!==far){o._far=far;o.traverse(q=>q.layers.set(far?1:0));}if(far&&a.flee<=0)continue;a.sayCD-=dt;
  const gd=dist(a.pos,goose.pos);let tx=a.home.x,tz=a.home.z,sp=0;
  if(a.flee>0){a.flee-=dt;const ang=Math.atan2(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z);tx=a.pos.x+Math.sin(ang)*4;tz=a.pos.z+Math.cos(ang)*4;sp=a.sp==='pigeon'?5:4;}
  else{a.wt-=dt;if(!a.wp||a.wt<=0){a.wt=rand(3,9);const r=Math.random()*a.r;const an=rand(0,6.28);a.wp={x:a.home.x+Math.cos(an)*r,z:a.home.z+Math.sin(an)*r};}tx=a.wp.x;tz=a.wp.z;sp=a.giver?.6:1.1;if(a.amb&&gd<2.2&&!DRV.car){a.flee=2;}}
  if(DRV.car&&dist(a.pos,DRV.car.pos)<5){a.flee=1.5;}
  const d=Math.hypot(tx-a.pos.x,tz-a.pos.z);if(d>.3&&sp>0){walk(a,tx,tz,sp,dt);}else a.spd=0;
  if(a.giver&&gd<4&&a.spd<.1)face(a,goose.pos.x,goose.pos.z,dt);
  if(Math.hypot(a.pos.x-a.home.x,a.pos.z-a.home.z)>18&&a.flee<=0){a.pos.x=lerp(a.pos.x,a.home.x,.02);a.pos.z=lerp(a.pos.z,a.home.z,.02);}
  const m=a.mesh;m.g.position.set(a.pos.x,Math.max(0,a.pos.y||0)+(a.sp==='pigeon'&&a.flee>0?1.2+Math.sin(G.t*20)*.1:0),a.pos.z);m.g.rotation.y=a.rot;const sw=Math.sin(G.t*a.spd*8)*.6*Math.min(1,a.spd);m.legs.forEach((l,i)=>l.rotation.x=(i%2?sw:-sw)*(m.legs.length===2?1:(i<2?1:-1)));
  if(a.giver&&a.sayCD<=0&&gd<7&&Math.random()<dt*.25){const qs=questsFor(a.id);const avail=qs.find(q=>qState(q)==='avail');const ready=qs.find(q=>qState(q)==='ready');sayText(a,ready?'You did it! Come here, press T.':avail?pick(['Psst. Goose. Press T. I have a job.','Hey. You. Big bird. Press T.','I need a favor. A goose-sized favor.']):a.crew?pick(CREWCHAT[a.id]||['…']):'…');a.sayCD=8;}}}
function wildScare(R){for(const a of WILD){if(a.giver)continue;if(dist(a.pos,goose.pos)<R)a.flee=3;}}
const CREWCHAT={gloria:['Did you hear about the Mayor’s toupee? I didn’t either. I’m starting it.','Coo. Coo. That’s gossip in pigeon.'],pistachio:['GOOSE! GOOSE! HI! HI GOOSE!','I buried a nut here. Or there. Or EVERYWHERE.'],bev:['Your nest is structurally… a choice.','I can upgrade that nest for you. Press T. Bring bread.'],whiskers:['Oh. It’s you.','I’ve been awake for nine minutes and I hate it.'],bessie:['Have you ever thought about grass? Like, really thought about it?','Moo. Which is to say: why.']};
/* ---------- side quests ---------- */
// type: bring{kinds,n} honk{who,n} tip{n} chaos{pts,rect} goto{x,z,r,drive,night,wear} drift{t} fire{kind} sell{n} enter{id} steal{n} dropAt{kinds,x,z,r} level{n}
const QUESTS=[
 // Gloria (pigeon, downtown)
 {id:'g1',g:'gloria',t:'Breaking News',a:'Coo. I need fresh gossip. Go honk at three people downtown and let me watch their faces.',d:'Their FACES. I’ll be dining out on this for weeks.',type:'honkdt',p:{n:3},r:25},
 {id:'g2',g:'gloria',t:'The Mayor’s Secret',a:'They say the Mayor keeps a secret in his house. Break in. Tell me everything. Bring me the portrait. For… research.',d:'He paints himself shirtless?! I KNEW it.',type:'bring',p:{kinds:['painting'],names:['Portrait of the Mayor'],n:1},r:80,req:'g1'},
 {id:'g3',g:'gloria',t:'Read All About It',a:'The paperboy keeps skipping my perch. Steal his mail bag. I want to read everyone’s mail. Ethically.',d:'Ooh. A coupon for gutter cleaning. Scandalous.',type:'bring',p:{kinds:['mailbag','paper'],n:1},r:35},
 // Pistachio (squirrel)
 {id:'p1',g:'pistachio',t:'Nut Emergency',a:'I LOST MY NUTS. Not those. Acorns. Actually I need you to knock over four trash cans. For nuts. Don’t ask.',d:'NUTS! NO NUTS! BUT FUN! THANK YOU!',type:'tip',p:{n:4},r:20},
 {id:'p2',g:'pistachio',t:'Speed Demon',a:'I wanna go FAST. Get on a motorcycle and ride it to the radio tower. I’ll ride on your head. Mentally.',d:'WHEEEEE (I wasn’t there)',type:'goto',p:{x:118,z:96,r:12,drive:'moto'},r:45,req:'p1'},
 {id:'p3',g:'pistachio',t:'Sideways',a:'I saw a car go SIDEWAYS once. Do that. Hold Space while you turn. Drift for three whole seconds.',d:'SIDEWAYS! You’re my HERO. My sideways hero.',type:'drift',p:{t:3},r:40},
 // Bev (beaver) - nest guy + quest
 {id:'b1',g:'bev',t:'Lumber Run',a:'I need materials. Chop down a tree with a chainsaw. Any tree. I’ll pretend I did it with my teeth.',d:'Beautiful timber. My teeth are very impressed with themselves.',type:'chop',p:{n:1},r:40},
 {id:'b2',g:'bev',t:'Permit Office',a:'City Hall denied my dam permit. Go cause some trouble on the City Hall steps. Twenty menace worth. Legally.',d:'Permit approved. They said “please make the goose stop.”',type:'chaos',p:{pts:20,rect:[96,144,-68,-50]},r:60,req:'b1'},
 // Mr. Whiskers (cat)
 {id:'w1',g:'whiskers',t:'The Red Dot',a:'Someone’s been shining a red dot in my eyes. I want revenge. Steal three garden gnomes and line them up by my trailer.',d:'…That’s a lot of gnomes. I feel nothing. Thank you.',type:'dropAt',p:{kinds:['gnome'],n:3,x:42,z:100.5,r:5},r:45},
 {id:'w2',g:'whiskers',t:'Nine Lives Insurance',a:'Go set something on fire. Not me. Something else. I need to feel alive.',d:'Smoke. Sirens. I feel 4% alive.',type:'fire',p:{},r:40,req:'w1'},
 // Bessie (cow)
 {id:'c1',g:'bessie',t:'The Grass Is Greener',a:'Is the grass greener somewhere else? Go stand on the City Hall lawn and report back. Take your time. Grass does.',d:'You say it was… green? Wow. Wow.',type:'goto',p:{x:120,z:-70,r:9},r:20},
 {id:'c2',g:'bessie',t:'Moo-ving Day',a:'I want to see the ocean. There is no ocean. Bring me a rubber duck instead. Close enough.',d:'The ocean is smaller than I imagined. And yellow.',type:'bring',p:{kinds:['rubberduck'],n:1},r:30,req:'c1'},
 // Lord Ribbington (frog, pond)
 {id:'r1',g:'ribbington',t:'Royal Decree',a:'By order of the pond, I require a crown. Or a trophy. Something shiny. Bring it to my lily pad.',d:'I am now the Bowling Champion of this pond. As foretold.',type:'bring',p:{kinds:['trophy','goldbar','crown'],n:1},r:55},
 {id:'r2',g:'ribbington',t:'Peasant Revolt',a:'The ducks have unionized. Honk at Duncan. Just to remind them who’s royalty.',d:'Excellent. Duncan has filed a grievance. It is being ignored.',type:'honkat',p:{who:['duck'],n:1},r:15},
 // Corvus (crow, junkyard)
 {id:'k1',g:'corvus',t:'Shiny Things',a:'Caw. I collect shiny objects. Bring me jewelry. You know where jewelry lives. Houses. With windows.',d:'Ooh. OOH. Caw. I will put this somewhere you will never find. (Behind the blue car.)',type:'bring',p:{kinds:['jewelry'],n:1},r:70},
 {id:'k2',g:'corvus',t:'Murder, Singular',a:'I am a murder of crows. Just one. I need my numbers to look bigger. Scare twenty pigeons into the sky.',d:'From a distance, I am now terrifying. Caw.',type:'scare',p:{n:20},r:35,req:'k1'},
 // Gustavo (rat, storage)
 {id:'s1',g:'gustavo',t:'Unit 14',a:'There is cheese in a storage unit. I can smell it. I cannot reach it. Steal a cheese from the market. Same thing.',d:'Bellissimo. Is not the storage cheese. Is better.',type:'bring',p:{kinds:['cheese'],n:1},r:30},
 {id:'s2',g:'gustavo',t:'The Big Cheese',a:'I want to be a big rat. Bring me a toaster. Big rats have toasters.',d:'I am now the biggest rat. I have a toaster. I will not use it.',type:'bring',p:{kinds:['toaster'],n:1},r:45,req:'s1'},
 // Doreen (deer)
 {id:'d1',g:'doreen',t:'Headlights',a:'Every night cars point their bright lights at me and I just… freeze. Drive past me with your lights on. Slowly. I want to get over it.',d:'I froze. But less. Progress.',type:'goto',p:{x:-160,z:-96,r:10,drive:true},r:30},
 {id:'d2',g:'doreen',t:'Forest Fire Safety',a:'Smokey is retired. Someone has to do it. Put out a fire. Or watch the fire department do it. Same badge.',d:'Only you can prevent forest fires. You did not. But you watched. Badge.',type:'fire',p:{},r:30,req:'d1'},
 // Henrietta (chicken)
 {id:'h1',g:'henrietta',t:'Why Did The Goose',a:'Cross the road. Both ends of the main street. Without getting hit. That is the joke. You ARE the joke.',d:'Why did the goose cross the road? To get 25 bread. Ha. Ha. Bawk.',type:'goto',p:{x:90,z:-118,r:8},r:25},
 {id:'h2',g:'henrietta',t:'Egg-cellent',a:'I want an egg-shaped thing. A melon. Bring me a melon and I will sit on it and see what happens.',d:'Nothing happened. Very disappointing melon.',type:'bring',p:{kinds:['melon'],n:1},r:30,req:'h1'},
 // Vincent (fox, motel)
 {id:'v1',g:'vincent',t:'The Job',a:'I’m a professional. I need a getaway driver. Steal two cars. No questions. Many questions, actually, but not now.',d:'Two cars. You have a future in this business. A short, loud future.',type:'steal',p:{n:2},r:60},
 {id:'v2',g:'vincent',t:'The Bigger Job',a:'Gold. Pawn shop. Their safe is “open.” Bring me a gold bar.',d:'We’re rich. I’m rich. You’re… involved.',type:'bring',p:{kinds:['goldbar'],n:1},r:120,req:'v1'},
 // Fernando (skunk, school)
 {id:'f1',g:'fernando',t:'Fragrance Line',a:'I am launching a cologne. Eau de Fernando. I need test subjects. Honk at the teacher and the kid.',d:'They did not even smell it. That is a good sign. Or a bad sign.',type:'honkat',p:{who:['ms_k','tim'],n:2},r:25},
 {id:'f2',g:'fernando',t:'Recess',a:'School is too quiet. Cause twenty menace at the playground.',d:'Ahh. The sweet smell of chaos. And me.',type:'chaos',p:{pts:20,rect:[-132,-60,-92,-58]},r:40,req:'f1'},
 // Cousin Lenny (raccoon, burger barn)
 {id:'l1',g:'lenny',t:'Drive-Thru',a:'I want a burger. I don’t have hands that can order. Bring me any food. Literally any food.',d:'Is this a hot dog? Is this a burger now? It is to me.',type:'bring',p:{kinds:['hotdog','pizza','burrito','sandwich','donuts','icecream','cake'],n:1},r:20},
 {id:'l2',g:'lenny',t:'Family Business',a:'Rocco says you’re good people. Knock over six trash cans. It’s a family tradition.',d:'You’re practically a raccoon. Rocco would be proud. Rocco IS proud. Rocco is behind you.',type:'tip',p:{n:6},r:35,req:'l1'},
 // Admiral Waddles (penguin)
 {id:'a1',g:'waddles',t:'Escape From Cold Storage',a:'I am an Admiral. I was in that warehouse for reasons. Bring me a fish. A goldfish is a fish.',d:'A small fish. For a small Admiral. Salute.',type:'bring',p:{kinds:['goldfish'],n:1},r:40},
 {id:'a2',g:'waddles',t:'Naval Exercise',a:'Swim the length of the pond. Admiral’s orders. I will supervise from land. I do not swim. It is complicated.',d:'Excellent form. I will be recommending you for a medal. I do not have medals.',type:'swim',p:{t:8},r:25,req:'a1'},
 // Lazarus (possum)
 {id:'z1',g:'lazarus',t:'Playing Dead',a:'I died this morning. Twice. Prove you understand: sit still on the road for five seconds. A car may come. That is the art.',d:'You lived. Amateur. I respect it.',type:'sitroad',p:{t:5},r:25},
 {id:'z2',g:'lazarus',t:'Resurrection',a:'Get arrested and come back. Nothing says “back from the dead” like a prison release.',d:'You returned. As foretold by me, just now.',type:'jailed',p:{},r:60,req:'z1'},
 // Count Flapula (bat, church)
 {id:'x1',g:'flapula',t:'Creature of the Night',a:'Bleh. Go out after dark and honk at three people. They will think it is me.',d:'They will speak of “the honking in the night” for generations. Or a day.',type:'honknight',p:{n:3},r:35},
 {id:'x2',g:'flapula',t:'Garlic Bread',a:'I am allergic to garlic. Steal every baguette from the market so no one can make garlic bread. Well. One baguette.',d:'One fewer garlic bread in the world. I can sleep. Upside down.',type:'bring',p:{kinds:['baguette'],n:1},r:30,req:'x1'},
 // Gerald (parrot in the pawn shop) - human jobs
 {id:'pg1',g:'gerald',t:'Inventory',a:'Vic needs stock. Sell him three things. Anything. Vic does not check.',d:'Three items. Vic is thrilled. You can tell because he is not.',type:'sell',p:{n:3},r:30},
 {id:'pg2',g:'gerald',t:'Insurance Fraud',a:'The Hendersons want their TV “stolen” for insurance. I misheard nothing. Break in, take the TV, sell it to Vic.',d:'The Hendersons send their thanks. Through a lawyer. Not yours, thankfully.',type:'sellkind',p:{kinds:['tv']},r:70,req:'pg1'},
 {id:'pg3',g:'gerald',t:'Formal Complaint',a:'Vic wants to file a complaint with City Hall. Bring this clipboard to the City Hall steps. I wrote it. It says “BAWK.”',d:'Filed. They stamped it. They stamp everything.',type:'dropAt',p:{kinds:['clipboard','paper'],n:1,x:120,z:-53,r:6},r:40,req:'pg1'},
 {id:'pg4',g:'gerald',t:'Repo Man',a:'A customer owes Vic money. His truck is at the trailer park. Steal it and drive it to the junkyard. Legally gray. Mostly gray.',d:'Repossessed. Vic gets a commission. You get bread. I get to say “repossessed.” Repossessed.',type:'goto',p:{x:137,z:46,r:12,drive:'pickup'},r:60,req:'pg2'},
 {id:'pg5',g:'gerald',t:'Fashion Week',a:'Paulette next door says no one wears her bow ties. Buy anything from Feathers & Threads and wear it downtown.',d:'A goose in fashion. Paulette cried. Normal crying.',type:'buy',p:{},r:30},
 {id:'pg6',g:'gerald',t:'Most Wanted',a:'Vic says the best advertising is a wanted poster. Reach menace level 6. Wanted Fugitive. For marketing.',d:'Your face is on every lamppost. Vic put a coupon on the back.',type:'level',p:{n:6},r:90,req:'pg3'}];
const QBY={};for(const q of QUESTS){(QBY[q.g]=QBY[q.g]||[]).push(q);}
function questsFor(g){return QBY[g]||[];}
function qRec(q){return SAVE.q[q.id];}
function qState(q){const r=SAVE.q[q.id];if(r)return r.s;if(q.req&&!(SAVE.q[q.req]&&SAVE.q[q.req].s==='done'))return 'locked';return 'avail';}
function qActive(type){return QUESTS.filter(q=>q.type===type&&SAVE.q[q.id]&&SAVE.q[q.id].s==='active');}
function qProgress(q,inc,set){const r=SAVE.q[q.id];if(!r||r.s!=='active')return;r.n=set!==undefined?Math.max(r.n||0,set):(r.n||0)+inc;const need=q.p.n||q.p.t||q.p.pts||1;if(r.n>=need){r.s='ready';const giver=WILDID[q.g];toast(`<em>Quest ready: ${esc(q.t)}</em>Go back to ${esc(giver?giver.name:'them')} and press T.`);sTone(null,660,990,.2,'sine',.18);}persist();}
function qev(type,d){const t=type;
 if(t==='honk'){for(const q of qActive('honkdt')){let k=0;for(const n of d.npcs)if(n.pos.z<-28&&n.pos.x>36)k++;if(k)qProgress(q,k);}for(const q of qActive('honknight')){if(G.time<6||G.time>20.5)qProgress(q,d.npcs.length);}for(const q of qActive('honkat')){let k=0;for(const id of q.p.who){if(id==='duck'){if(dist(DUNCAN.pos,goose.pos)<10)k++;}else if(d.npcs.some(n=>n.id===id)){const r=SAVE.q[q.id];r.hit=r.hit||[];if(!r.hit.includes(id)){r.hit.push(id);k++;}}}if(k)qProgress(q,k);}}
 if(t==='tip')for(const q of qActive('tip'))qProgress(q,1);
 if(t==='chaos')for(const q of qActive('chaos')){const R=q.p.rect;if(d.pos&&d.pos.x>R[0]&&d.pos.x<R[1]&&d.pos.z>R[2]&&d.pos.z<R[3])qProgress(q,d.pts);}
 if(t==='fire')for(const q of qActive('fire'))qProgress(q,1);
 if(t==='sell'){for(const q of qActive('sell'))qProgress(q,1);for(const q of qActive('sellkind'))if(q.p.kinds.includes(d.kind))qProgress(q,1);}
 if(t==='drift')for(const q of qActive('drift'))if(d.t>=q.p.t)qProgress(q,0,d.t);
 if(t==='steal')for(const q of qActive('steal'))qProgress(q,1);
 if(t==='chop')for(const q of qActive('chop'))qProgress(q,1);
 if(t==='scare')for(const q of qActive('scare'))qProgress(q,d.n);
 if(t==='jailed')for(const q of qActive('jailed'))qProgress(q,1);
 if(t==='buy')for(const q of qActive('buy'))qProgress(q,1);}
function questTick(dt){for(const q of qActive('goto')){const p=q.p;if(Math.hypot(goose.pos.x-p.x,goose.pos.z-p.z)<p.r){if(p.drive&&!(DRV.car&&(p.drive===true||DRV.car.type===p.drive||(p.drive==='pickup'&&DRV.car.type==='pickup'))))continue;qProgress(q,1);}}
 for(const q of qActive('dropAt')){const p=q.p;let k=0;for(const o of OBJS)if(!o.gone&&!o.heldBy&&p.kinds.includes(o.kind)&&Math.hypot(o.pos.x-p.x,o.pos.z-p.z)<p.r)k++;if(k)qProgress(q,0,k);}
 for(const q of qActive('level'))if(G.level>=q.p.n)qProgress(q,0,q.p.n);
 for(const q of qActive('swim')){const r=SAVE.q[q.id];if(goose.swim){r.sw=(r.sw||0)+dt;if(r.sw>=q.p.t)qProgress(q,0,q.p.t);}}
 for(const q of qActive('sitroad')){const r=SAVE.q[q.id];if(goose.sit&&onRoad(goose.pos.x,goose.pos.z)){r.sr=(r.sr||0)+dt;if(r.sr>=q.p.t)qProgress(q,0,q.p.t);}else r.sr=0;}}
function giverTalk(a){const qs=questsFor(a.id);const ready=qs.find(q=>qState(q)==='ready');const active=qs.find(q=>qState(q)==='active');const avail=qs.find(q=>qState(q)==='avail');const hold=goose.holding;
 const extra=a.id==='bev'?[[`Upgrade the nest${SAVE.nest<4?` → ${NESTTIERS[SAVE.nest+1][0]} (${priceOf(NESTTIERS[SAVE.nest+1][1])} bread)`:' (it’s already a mansion)'}`,()=>nestShop(a)]]:[];
 if(ready){const human=a.id==='gerald';return showDlg(a.name,ready.d,[[human?`Collect $${ready.r}`:`Collect ${ready.r} bread`,()=>{SAVE.q[ready.id].s='done';if(human)addCash(ready.r,'Quest: '+ready.t);else addBread(ready.r,'Quest: '+ready.t);persist();sFanfare();const nx=qs.find(q=>qState(q)==='avail');if(nx)setTimeout(()=>giverTalk(a),80);}],...extra]);}
 if(active){if(active.type==='bring'&&hold&&active.p.kinds.includes(hold.kind)&&(!active.p.names||active.p.names.includes(hold.name)))return showDlg(a.name,'Is that… for me?',[['Hand it over',()=>{const o=goose.holding;dropHeld(true);o.gone=true;o.mesh.visible=false;qProgress(active,1);if(qState(active)==='ready')setTimeout(()=>giverTalk(a),80);}],...extra]);
  const r=SAVE.q[active.id];const need=active.p.n||active.p.t||active.p.pts||1;return showDlg(a.name+' · '+active.t,active.a+(need>1?`  (${Math.floor(r.n||0)}/${need})`:''),[['Drop this quest',()=>{delete SAVE.q[active.id];persist();}],...extra]);}
 if(avail)return showDlg(a.name+' · '+avail.t,avail.a,[[a.id==='gerald'?`Accept ($${avail.r})`:`Accept (${avail.r} bread)`,()=>{SAVE.q[avail.id]={s:'active',n:0};persist();toast(`<em>New side quest</em>${esc(avail.t)}`);sTone(null,520,780,.15,'sine',.15);}],['Not now',()=>{}],...extra]);
 showDlg(a.name,a.crew?(a.bio+' '+pick(CREWCHAT[a.id]||[''])):pick(['That’s all I’ve got. Go be a menace.','Nothing else. I’m retired now.','We’re square, goose.']),extra);}
function nestShop(a){if(SAVE.nest>=4)return showDlg('Bev · contractor','It’s a mansion. I put a fountain in a nest. I have nothing left to give.',[]);const nx=NESTTIERS[SAVE.nest+1];
 showDlg('Bev · contractor',`${nx[0]}: ${nx[2]} That’ll be ${priceOf(nx[1])} bread. Plus tax. There is no tax. I just like saying it.`,[[`Build it (${priceOf(nx[1])} bread)`,()=>{if(!spend(nx[1]))return;SAVE.nest++;persist();nestApply();puff(V(NEST.x,.5,NEST.z),14,0xc9a96a);banner('NEST UPGRADED',nx[0],nx[2]);sayText(a,'Done. Don’t look at the receipts.',true);}]]);}
function vicTalk(){const o=goose.holding;if(!o)return showDlg('Vic · Pawn & Loan','You want to sell something, you bring it in your mouth. Those are the rules. I made them up just now.',vicBuyOpts());if(o.kind==='wallet')return showDlg('Vic · Pawn & Loan','I don’t buy wallets. That’s a different kind of crime. Get your raccoon to open it.',[]);if(o.kind==='moneybag')return showDlg('Vic · Pawn & Loan','Is that… a bag of money? Don’t tell me. Count it outside. Not in my store.',[]);
 const v=Math.max(1,Math.round((VALUE[o.kind]||3)*(EQ('tuxedo')?1.3:1)*(VIBEID==='criminal'?1.1:1)*(o.name.includes('Mayor')||o.name.includes('Key')?1.5:1)));
 showDlg('Vic · Pawn & Loan',`${o.name}. Hm. ${pick(['I’ll give you','Best I can do is','My final offer, also my first offer:'])} $${v}. Cash. Not bread. This is a business.`,[[`Sell for $${v}`,()=>{const h=goose.holding;if(!h)return;dropHeld(true);h.gone=true;h.mesh.visible=false;addCash(v,'Sold: '+h.name);qev('sell',{kind:h.kind});}],['Keep it',()=>{}]]);}
function pauletteTalk(page=0){const list=SHOPWEAR.filter(([id])=>WARD.find(w=>w.id===id));const per=7;const sl=list.slice(page*per,page*per+per);
 const opts=sl.map(([id,pr])=>{const w=WARD.find(x=>x.id===id);const own=unlockedW(id);return [own?`${w.name} — owned`:`${w.name} — $${priceOf(pr)} · ${w.fx}`,()=>{if(own){toast('<em>Already yours.</em>Equip it in the Wardrobe (Tab).');return;}if(!spendCash(pr,'Paulette'))return;SAVE.found.push(id);for(const x of WARD)if(x.slot===w.slot)delete SAVE.equip[x.id];SAVE.equip[id]=true;persist();applyLook();qev('buy',{id});toast(`<em>Bought: ${esc(w.name)}</em>You’re wearing it. ${esc(w.fx)}`);sayText(PAULETTE,pick(['Stunning. Truly. I’m not being paid to say that. I am, actually.','It suits you. Everything suits you. You’re a goose.']),true);}];});
 if(page===0)opts.push(['Rob the register',()=>robStore('threads',PAULETTE)]);if(list.length>(page+1)*per)opts.push(['More…',()=>setTimeout(()=>pauletteTalk(page+1),50)]);else if(page>0)opts.push(['Back to the start',()=>setTimeout(()=>pauletteTalk(0),50)]);
 showDlg('Paulette · Feathers & Threads',`Welcome to Feathers & Threads. Everything here has a bonus. We take cash. You have $${SAVE.cash}.`,opts);}
function townTalk(){if(INSIDE){if(INSIDE===PAWN){if(dist(GERALD.pos,goose.pos)<2.6)return giverTalk(GERALD);if(dist(VIC.pos,goose.pos)<3)return vicTalk();}if(INSIDE===BANK&&bankTalk())return true;if(INSIDE===THREADS&&dist(PAULETTE.pos,goose.pos)<3.2)return pauletteTalk(0);return false;}
 let b=null,bd=2.6;for(const a of WILD){if(!a.giver)continue;const d=dist(a.pos,goose.pos);if(d<bd){bd=d;b=a;}}if(b){giverTalk(b);return true;}return false;}
/* ---------- the incompetent lawyer ---------- */
const LIONEL_BLUNDERS=['I entered a plea of “extremely guilty.”','I called you as a character witness. Against yourself.','I objected to my own opening statement. Sustained.','I brought a duck to court as your alibi. It was a different duck. The judge noticed.','I asked the jury if they’d ever been chased by a goose. All twelve raised their hands.','I left my notes in the car. My car is also a goose. It’s complicated.','I argued that geese can’t commit crimes because they don’t have thumbs. The judge has no thumbs. It did not land.','I accidentally read the prosecution’s closing argument. It was very good.','I requested a trial by combat. Request granted. You lost. You weren’t there.','I subpoenaed the pond.'];
function lionelHearing(sentence){const n=SAVE.convictions;const blunder=pick(LIONEL_BLUNDERS);const extra=3+n*4+Math.floor(Math.random()*3);return {extra,text:`Lionel Pemberton, Esq. here. Your lawyer. Court-appointed. Self-appointed, technically. Good news: we had a trial. Bad news: ${blunder} The judge gave you ${sentence} hours, and then added ${extra} more “for the lawyer.” ${n?`That’s conviction number ${n+1}. I’m getting worse at this. Statistically.`:'First offense! I’ll do better next time. I will not.'}`};}
/* ---------- glue: ticks, prompts, map, tab, drifting ---------- */
let lastDay=null;
function econTick(dt){if(G.breadAcc>=1){const n=Math.floor(G.breadAcc);G.breadAcc-=n;addBread(n,'',true);}
 if(lastDay===null)lastDay=G.day;if(G.day!==lastDay){lastDay=G.day;for(const l of LOAVES){l.taken=false;l.g.visible=true;l.glow.visible=true;}const inc=nestIncome();if(inc)addBread(inc,`${NESTTIERS[SAVE.nest][0]}: property income`);}
 for(const l of LOAVES){if(l.taken)continue;l.g.rotation.y+=dt*1.5;l.g.position.y=.45+Math.sin(G.t*2+l.x)*.08;if(!DRV.car&&Math.abs(goose.pos.x-l.x)<1.1&&Math.abs(goose.pos.z-l.z)<1.1&&goose.pos.y<1.5){l.taken=true;l.g.visible=false;l.glow.visible=false;addBread(EQ('visor')?6:3,'Found a loaf of bread');puff(V(l.x,.5,l.z),6,0xf0d090);}}}
function interiorsTick(dt){if(INSIDE){interiorUpdate(dt);return;}if(DRV.car||G.cut>0)return;const nd=nearDoorOf();if(!nd)return;const [I,k]=nd;
 if(k==='door'&&I.kind==='shop'&&shopOpen()&&shopAllows(I))enterInterior(I,'door');else if(k==='win'&&I.broken)enterInterior(I,'win');}
function peckWindow(){if(INSIDE||DRV.car)return false;const nd=nearDoorOf();if(!nd||nd[1]!=='win'||nd[0].broken)return false;const I=nd[0];I.hits=(I.hits||0)+1;goose.peckT=.3;sNoise(V(I.win.x,1.9,I.win.z),{len:.12,type:'highpass',f:3200,vol:.3});
 if(I.hits>=3){I.broken=true;SAVE.broken[I.id]=1;persist();glassBroken(I);sNoise(V(I.win.x,1.9,I.win.z),{len:.6,type:'highpass',f:2600,vol:.7});puff(V(I.win.x,1.9,I.win.z),8,0xcfe6f0);chaos(15,`Smashed a window at ${I.name}`,V(I.win.x,0,I.win.z));toast('<em>Crash.</em>Walk through the window to get in.');}
 else toast(`<em>Tap.</em>The glass cracks (${I.hits}/3).`);return true;}
function townPrompt(){if(INSIDE){if(INSIDE===PAWN){if(dist(GERALD.pos,goose.pos)<2.6)return '<span class="kbd">T</span> Talk to Gerald (he has jobs)';if(dist(VIC.pos,goose.pos)<3)return goose.holding?`<span class="kbd">T</span> Sell ${esc(goose.holding.name)} to Vic`:'<span class="kbd">T</span> Talk to Vic (bring things in your mouth to sell)';}
  if(INSIDE===THREADS&&dist(PAULETTE.pos,goose.pos)<3.2)return '<span class="kbd">T</span> Shop with Paulette';if(Math.hypot(goose.pos.x-INSIDE.exit.x,goose.pos.z-INSIDE.exit.z)<3)return 'Walk out the door to leave';return null;}
 if(!DRV.car){const nd=nearDoorOf();if(nd){const [I,k]=nd;if(k==='door')return I.kind==='shop'?(shopOpen()?null:`${esc(I.name)} is closed. Opens at 7 AM.`):`${esc(I.name)}. Locked. The window next to it looks breakable.`;return I.broken?'Walk through the broken window':'<span class="kbd">Click</span> Peck the window (3 times)';}
  let b=null,bd=2.6;for(const a of WILD){if(!a.giver)continue;const d=dist(a.pos,goose.pos);if(d<bd){bd=d;b=a;}}if(b){const qs=questsFor(b.id);const st=qs.find(q=>qState(q)==='ready')?' (quest done!)':qs.find(q=>qState(q)==='avail')?' (has a job)':'';return `<span class="kbd">T</span> Talk to ${esc(b.name)}${st}`;}}return null;}
function mapQuests(P2){for(const a of WILD.concat([{id:'gerald',pos:V(PAWN.door.x,0,PAWN.door.z),giver:true}])){if(!a.giver)continue;const qs=questsFor(a.id);let b=null;if(qs.some(q=>qState(q)==='ready'))b=['✓','#27ae60'];else if(qs.some(q=>qState(q)==='avail'))b=['!','#f2c230'];else if(a.id==='bev')b=['N','#8a5a3a'];else if(a.crew)b=['♥','#2f9e5a'];if(!b)continue;const [px,pz]=P2(a.pos.x,a.pos.z);mapBadge(px,pz,b[0],b[1]);}
 {const [px,pz]=P2(PAWN.door.x-2,PAWN.door.z);mapBadge(px,pz,'$','#c9a03a');}{const [px,pz]=P2(THREADS.door.x,THREADS.door.z);mapBadge(px,pz,'W','#e84393');}
 for(const I of INTL)if(I.kind==='house'){const [px,pz]=P2(I.door.x,I.door.z);mg.fillStyle=I.broken?'#c0392b':'#f2f2f2';mg.fillRect(px-3,pz-3,6,6);}}
function renderQuestTab(){const rows=[];const nm=g=>WILDID[g]?WILDID[g].name:g;
 for(const q of QUESTS){const st=qState(q);if(st!=='active'&&st!=='ready')continue;const r=SAVE.q[q.id];const need=q.p.n||q.p.t||q.p.pts||1;rows.push(`<div class="mi"><h4>${esc(q.t)}${st==='ready'?' · DONE':''}</h4><p>${esc(q.a)}</p><div class="rw">${esc(nm(q.g))} · ${st==='ready'?'Go collect your bread':(need>1?`${Math.floor(r.n||0)}/${need} · `:'')+'Reward: '+q.r+' bread'}</div></div>`);}
 const done=QUESTS.filter(q=>qState(q)==='done').length;const avail=[...new Set(QUESTS.filter(q=>qState(q)==='avail').map(q=>nm(q.g)))];
 $('qlist').innerHTML=`<p class="note" style="margin:0 0 8px">${done} of ${QUESTS.length} side quests done · ${SAVE.bread} bread · Nest: ${NESTTIERS[SAVE.nest][0]}</p>`+(rows.join('')||'<p class="note">No side quests in progress. Animals with a gold ! on the map have jobs for you.</p>')+(avail.length?`<p class="note">Who has work: ${esc(avail.join(', '))}</p>`:'');}
const SKID=(()=>{const n=400;const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(.22,.5),new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.45,depthWrite:false}),n);m.frustumCulled=false;const o=new THREE.Object3D();o.position.set(0,-50,0);o.updateMatrix();for(let i=0;i<n;i++)m.setMatrixAt(i,o.matrix);scene.add(m);return {m,o,i:0,n};})();
function driftFx(c,vf,vl,dt){const drifting=!c.two&&Math.abs(vl)>2.2&&c.vel.length()>6;
 if(drifting){c.driftT=(c.driftT||0)+dt;const rx=Math.cos(c.hd),rz=-Math.sin(c.hd),bx=-Math.sin(c.hd)*c.L*.36,bz=-Math.cos(c.hd)*c.L*.36;
  for(const s of [-1,1]){const x=c.pos.x+bx+rx*s*c.W*.4,z=c.pos.z+bz+rz*s*c.W*.4;const S=SKID;S.o.position.set(x,.025,z);S.o.rotation.set(-Math.PI/2,0,c.hd);S.o.updateMatrix();S.m.setMatrixAt(S.i,S.o.matrix);S.i=(S.i+1)%S.n;S.m.instanceMatrix.needsUpdate=true;if(Math.random()<dt*14)puff(V(x,.3,z),1,0xdedede);}
  if(AC&&G.t>(G.screechT||0)){G.screechT=G.t+.18;sNoise(c.pos,{len:.22,type:'bandpass',f:rand(1700,2300),vol:.12});}
  if(c.driftT>1&&!G.driftShown){G.driftShown=true;}if(c.driftT>.5)$('status').textContent=`DRIFT ${c.driftT.toFixed(1)}s`;}
 else if(c.driftT>0){const t=c.driftT;c.driftT=0;G.driftShown=false;if(t>1.2){const b=Math.round(t*2*(EQ('drivegloves')?2:1));chaos(Math.min(18,t*4),`Drifted for ${t.toFixed(1)} seconds`,c.pos);addBread(b,`Drift: ${t.toFixed(1)}s`);qev('drift',{t});}}}
{const t=signTex('LIONEL PEMBERTON, ESQ.  ·  “TECHNICALLY A LAWYER”','#f2c230','#1a1a1a',1024,170,'900 50px Impact, Arial');const bb=mesh(new THREE.PlaneGeometry(9.5,1.6),new THREE.MeshStandardMaterial({map:t,roughness:.6}),57,7.4,-36.2,scene,false);for(const x of [53,61])box(.15,2.6,.15,M(0x555555),x,6.2,-36.3);}

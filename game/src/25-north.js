/* ---------- north Westhaven: the places the dialogue bible needs (pass 4) ----------
   The town's north edge was pushed out (EDGE_N) to make room. North of the north road:
   Lake Westhaven (swimmable, it's in WATERS) with a nature trail looping round it, the old Greenleaf
   Garden Center (closed) with Sheldon's pond behind it, the Westhaven Community Center (enter it:
   Kevin's equipment room; Frank's drain is out back), and the Westhaven Mall (enter it; Wendell the
   guard naps by the doors in the afternoon). The school got a classroom you can walk into.
   Geometry (LAKE, GPOND, TRAIL, PLX) is defined up with the world layout so the scenery pass and the
   map can avoid / draw it. */
const PL={};
{const bg=new THREE.Group();scene.add(bg);
 const dirtM=M(0x8a7556,{roughness:1}),postM=M(0x6a4a2e,{roughness:.9}),wood=M(0x7a5a3a,{roughness:.85});
 const post=(x,z,txt,w=3.2,fg='#f6efe0',bgc='#3a5a2a',rot=0)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;bg.add(g);for(const s of [-1,1])box(.14,2.2,.14,postM,s*(w/2-.1),1.1,0,g);const t=signTex(txt,bgc,fg,1024,200,`bold ${txt.length>26?58:80}px Inter, Arial`);mesh(new THREE.PlaneGeometry(w,w*200/1024),new THREE.MeshStandardMaterial({map:t,roughness:.7}),0,1.75,.08,g,false);const b=mesh(new THREE.PlaneGeometry(w,w*200/1024),new THREE.MeshStandardMaterial({map:t,roughness:.7}),0,1.75,-.08,g,false);b.rotation.y=Math.PI;addCol(x-.25,x+.25,z-.25,z+.25,2.2);return g;};
 PL.post=post;
 // --- the trail: dirt segments along TRAIL, a sign at the trailhead, mile markers, two benches
 for(let i=0;i<TRAIL.length-1;i++){const [ax,az]=TRAIL[i],[bx,bz]=TRAIL[i+1];const L=Math.hypot(bx-ax,bz-az);const m=mesh(new THREE.PlaneGeometry(2.2,L+1.2),dirtM,(ax+bx)/2,.015+i*.0002,(az+bz)/2,bg,false);m.rotation.x=-Math.PI/2;m.rotation.z=Math.atan2(bx-ax,bz-az);}
 post(-35.5,-127.5,'WESTHAVEN NATURE TRAIL · LOOP',3.6);
 const mk=[[14,'MILE 0.3'],[24,'MILE 0.6 · YOU ARE DOING GREAT'],[34,'MILE 0.9 · PLEASE STOP HONKING'],[44,'MILE 1.1']];
 for(const [i,t] of mk){const p=TRAIL[Math.min(i,TRAIL.length-1)];post(p[0]+2,p[1]+1.6,t,2.6,'#2b2b2b','#e8dcb8');}
 bench(TRAIL[22][0],TRAIL[22][1]+2.4,0);bench(TRAIL[36][0]+2.2,TRAIL[36][1],Math.PI/2);
 // --- Lake Westhaven
 {const w=mesh(new THREE.CircleGeometry(1,72),waterM,LAKE.x,.04,LAKE.z,bg,false);w.rotation.x=-Math.PI/2;w.scale.set(LAKE.rx,LAKE.rz,1);
  const b=mesh(new THREE.RingGeometry(.98,1.06,72),M(0x6d5b43,{roughness:1}),LAKE.x,.03,LAKE.z,bg,false);b.rotation.x=-Math.PI/2;b.scale.set(LAKE.rx,LAKE.rz,1);
  const reedM=M(0x5f7a3a),tailM=M(0x5b3a22),rockM=M(0x8b8a82,{roughness:.9});
  for(let i=0;i<70;i++){const a=rand(0,6.28),k=rand(1,1.07),x=LAKE.x+Math.cos(a)*LAKE.rx*k,z=LAKE.z+Math.sin(a)*LAKE.rz*k;if(Math.abs(x-LAKE.x)<5&&z>LAKE.z)continue;
   if(i%3===0){const r=rand(.2,.5);const m=mesh(new THREE.DodecahedronGeometry(r,0),rockM,x,r*.4,z,bg,false);m.scale.y=.6;}else for(let j=0;j<2;j++){const h=rand(.8,1.5);cyl(.025,.03,h,reedM,x+rand(-.3,.3),h/2,z+rand(-.3,.3),bg,4);if(j===0)cyl(.06,.06,.25,tailM,x,h,z,bg,6);}}
  for(let i=0;i<14;i++){const a=rand(0,6.28),k=rand(.3,.85);const lp=mesh(new THREE.CircleGeometry(rand(.3,.5),12,.4,5.5),M(0x4f7d35,{roughness:.7}),LAKE.x+Math.cos(a)*LAKE.rx*k,.05,LAKE.z+Math.sin(a)*LAKE.rz*k,bg,false);lp.rotation.x=-Math.PI/2;}
  // dock on the south shore
  const dz0=LAKE.z+LAKE.rz+1.5;for(let i=0;i<9;i++)box(2.4,.1,.6,wood,LAKE.x,.32,dz0-i*.7,bg);for(const s of [-1,1])for(let i=0;i<3;i++)cyl(.08,.08,.9,postM,LAKE.x+s*1.1,.2,dz0-i*2.6,bg,6);
  post(LAKE.x+4.5,LAKE.z+LAKE.rz+5,'LAKE WESTHAVEN · NO SWIMMING',3.6,'#f6efe0','#1f4a5a');
  // the weather station Randy's radio keeps hearing (probably)
  const wx=LAKE.x+LAKE.rx+6,wz=LAKE.z-4;box(1.6,1.4,1.2,M(0xd8d8d0),wx,.7,wz,bg);cyl(.05,.05,6,M(0x9a9a9a,{metalness:.6}),wx,4.4,wz,bg,6);
  for(let i=0;i<3;i++){const a=cyl(.22,.22,.05,M(0xd8d8d0),wx+Math.cos(i*2.1)*.5,6.9,wz+Math.sin(i*2.1)*.5,bg,8);a.rotation.z=Math.PI/2;}addCol(wx-.8,wx+.8,wz-.6,wz+.6,1.4);
  post(wx,wz+2.2,'WEATHER STATION (PROBABLY)',2.8,'#2b2b2b','#e8e3d8');PL.wx={x:wx,z:wz};}
 // --- Greenleaf Garden Center (closed) and the pond behind it
 {const gb=new THREE.Group();scene.add(gb);bldg(gb,10,40,-150,-136,4.6,0xa9b8a6,{map:null,sign:'GREENLEAF GARDENS',signBg:'#2f5a2a',label:'GARDEN CTR',trim:0x5a6a5a,mapCol:0x8aa088,fac:{st:'box',disp:'plywood',win:'plate',door:'glass',sign:'roof',fg:'#2f5a2a',lw:13}});
  const plank=M(0x8a6a44,{roughness:1});for(const x of [16,25,34]){const a=box(4,.3,.06,plank,x,1.9,-135.82,gb);a.rotation.z=.35;const b2=box(4,.3,.06,plank,x,1.9,-135.8,gb);b2.rotation.z=-.35;}
  {const t=signTex('CLOSED','#c0392b','#ffffff',512,160,'900 100px Impact, Arial');mesh(new THREE.PlaneGeometry(1.6,.5),new THREE.MeshStandardMaterial({map:t}),25+9,1.4,-135.85,gb,false);}
  const potM=M(0xb05a3a,{roughness:.9}),deadM=M(0x6a5a3a,{roughness:1});for(let i=0;i<16;i++){const x=rand(11,39),z=rand(-134,-126);const p=cyl(.3,.2,.45,potM,x,.22,z,gb,8);if(i%3===0){p.rotation.z=Math.PI/2;p.position.y=.3;}else cyl(.03,.05,.6,deadM,x,.7,z,gb,4);}
  const w=mesh(new THREE.CircleGeometry(1,48),waterM,GPOND.x,.04,GPOND.z,gb,false);w.rotation.x=-Math.PI/2;w.scale.set(GPOND.rx,GPOND.rz,1);
  const bk=mesh(new THREE.RingGeometry(.97,1.08,48),M(0x6d5b43,{roughness:1}),GPOND.x,.03,GPOND.z,gb,false);bk.rotation.x=-Math.PI/2;bk.scale.set(GPOND.rx,GPOND.rz,1);
  for(let i=0;i<24;i++){const a=rand(0,6.28),x=GPOND.x+Math.cos(a)*GPOND.rx*1.05,z=GPOND.z+Math.sin(a)*GPOND.rz*1.05;const h=rand(.7,1.3);cyl(.025,.03,h,M(0x5f7a3a),x,h/2,z,gb,4);}
  // a broken fence line between the lot and the pond
  for(let x=8;x<=42;x+=2.2){if(x>22&&x<27)continue;box(.12,1,.12,postM,x,.5,-155,gb);if(x<41)box(2.2,.1,.06,postM,x+1.1,.8,-155,gb);}
  mergeStatic(gb);}
 // --- Westhaven Community Center
 {const cb=new THREE.Group();scene.add(cb);bldg(cb,58,92,-152,-132,6,0xc9b48a,{sign:'COMMUNITY CENTER',signBg:'#5a3a2a',label:'COMMUNITY CTR',windows:true,trim:0x7a6a54,fac:{st:'mid',disp:'gym',win:'plate',door:'double',sign:'board',band:false,ac:0xc9772a,neon:[['BINGO THURS','#ffcc33'],['OPEN','#ff3355']]}});
  strip(70,90,-131.6,-124,.012,new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95}),2);
  // the drain out back (Frank's problem)
  box(1.4,.05,1,M(0x2a2a2a,{metalness:.5,roughness:.5}),75,.03,-154.2,cb,false);for(let i=0;i<5;i++)box(.06,.06,1,M(0x111111),74.5+i*.25,.06,-154.2,cb,false);
  const ball=mesh(new THREE.SphereGeometry(.12,10,8),M(0xd8e83a),75.6,.1,-154.9,cb);mergeStatic(cb);PL.drain={x:75,z:-154.2};}
 // --- Westhaven Mall + its parking lot
 {const mb=new THREE.Group();scene.add(mb);bldg(mb,108,170,-186,-154,9,0xd8cfc0,{map:TX.concrete,sign:'WESTHAVEN MALL',signBg:'#7a2a4a',label:'MALL',windows:true,trim:0x9a8e7e,mapCol:0xc8b8a8,fac:{st:'modern',disp:'mall',win:'plate',door:'double',sign:'letters',fg:'#7a2a4a',stroke:'#ffffff',lh:2.2,lw:16,neon:[['FOOD COURT','#ffcc33'],['ESCALATOR','#4fd0ff']]}});
  strip(108,170,-153.6,-123.6,.012,asph,8);
  const lineM=M(0xe8e8e0,{roughness:.8});for(const row of [-148,-138,-129])for(let x=110;x<=168;x+=3.2)box(.12,.02,4.4,lineM,x,.03,row,mb,false);
  mergeStatic(mb);
  for(const [x,z,c,t] of [[115.6,-148,0x7a8a9a,'sedan'],[134.8,-138,0xc0392b,'suv'],[150.8,-129,0x2c3e50,'sedan']])addParked(x,z,Math.PI,t,c);}
 mergeStatic(bg);}
// interiors: community center, mall, classroom
const COMM=interior('comm',{name:'Westhaven Community Center',kind:'biz',hours:[7,22],door:{x:85.2,z:-131.4},out:{x:85.2,z:-130.2,h:0},face:1,hello:'Folding tables, a bingo board, a ping-pong table with no ball. The equipment room is the door at the back.'});
{const I=bizRoom(COMM,18,12,0xd8cba8,0x8a7a5a);
 I.bg.updateMatrixWorld();
 for(const [x,z] of [[-4,1],[-4,-2],[2,1],[2,-2]])furn(I,'table',x,z);
 // ping pong
 box(2.7,.06,1.5,M(0x1f6a4a),I.X(6),.76,I.Z(2.5),I.bg);box(.02,.15,1.5,M(0xf2f2f2),I.X(6),.86,I.Z(2.5),I.bg);for(const sx of [-1.2,1.2])for(const sz of [-.6,.6])box(.06,.76,.06,M(0x333333),I.X(6+sx),.38,I.Z(2.5+sz),I.bg);addCol(I.X(4.6),I.X(7.4),I.Z(1.7),I.Z(3.3),.8);
 wallSign(I,'BINGO · TUESDAYS · NO GEESE','#2a2a5a','#f2d27a',-3,-5.85,4.2,2.6);
 wallSign(I,'LOST & FOUND: 1 TENNIS BALL','#f2f2ee','#2b2b2b',8.85,0,2.6,1.9,-Math.PI/2);
 // equipment room in the back-left corner: a partition, a rack with blinking lights, a loose cable
 const part=M(0xbfb39a);box(.2,3.2,4,part,I.X(-5),1.6,I.Z(-4),I.bg);addCol(I.X(-5.1),I.X(-4.9),I.Z(-6),I.Z(-3.2),3.2);box(3.2,3.2,.2,part,I.X(-7.4),1.6,I.Z(-2),I.bg);addCol(I.X(-8.9),I.X(-6),I.Z(-2.1),I.Z(-1.9),3.2);
 wallSign(I,'EQUIPMENT ROOM','#3a3a3a','#f2f2f2',-5.5,-2.1,1.8,2.6);
 box(.8,1.8,.6,M(0x1e1e22,{metalness:.3}),I.X(-7.6),.9,I.Z(-5.3),I.bg);addCol(I.X(-8),I.X(-7.2),I.Z(-5.6),I.Z(-5),1.8);
 COMM.leds=[];for(let i=0;i<6;i++){const m=new THREE.MeshStandardMaterial({color:col(0x111111),emissive:col(i%2?0x40ff60:0xffb040),emissiveIntensity:1});COMM.leds.push(m);box(.06,.04,.02,m,I.X(-7.9+i*.12),1.4,I.Z(-4.99),I.bg,false);}
 const cable=cyl(.025,.025,1.6,M(0x2a7ac0),I.X(-6.9),.03,I.Z(-4.2),I.bg,6);cable.rotation.z=Math.PI/2;cable.rotation.y=.6;COMM.cable=cable;
 // Kevin's "server"
 furn(I,'table',-1,-4.6);box(.5,.45,.45,M(0xd8d8d0),I.X(-1.3),1.05,I.Z(-4.7),I.bg);box(.6,.4,.05,M(0x111111),I.X(-.5),1.05,I.Z(-4.8),I.bg);
 {const t=signTex('PLEASE DO NOT TOUCH. THIS IS THE SERVER. —K','#f7e36a','#2b2b2b',1024,200,'bold 60px Inter, Arial');mesh(new THREE.PlaneGeometry(.9,.18),new THREE.MeshStandardMaterial({map:t}),I.X(-1.3),1.1,I.Z(-4.47),I.bg,false);}
 COMM.server={x:I.X(-1),z:I.Z(-4)};COMM.closet={x:I.X(-7),z:I.Z(-4.2)};}
const MALLI=interior('mall',{name:'Westhaven Mall',kind:'biz',hours:[10,21],door:{x:157.6,z:-153.4},out:{x:157.6,z:-152.2,h:0},face:1,hello:'Westhaven Mall. Six storefronts, two open. A fountain that has seen things. Somewhere, a pretzel.'});
{const I=bizRoom(MALLI,26,16,0xe8e0d4,0xc8c0b4);
 const stores=[['PRETZEL DESTINY','#c0782a','#fff3d0'],['SOCKS & MORE SOCKS','#3a5a8a','#ffffff'],['CELLULAR SOLUTIONS','#1a1a1a','#4fd0ff'],['CANDLE BARN','#7a2a4a','#ffe0b0'],['SPACE FOR LEASE','#bdb6aa','#3a3a3a'],['FOOD COURT (ONE TABLE)','#2a6a4a','#ffffff']];
 stores.forEach(([n,b,f],i)=>{const side=i<3?-1:1,k=i%3;const z=-5+k*4.4;const x=side*12.85;wallSign(I,n,b,f,x,z,3.4,2.6,side<0?Math.PI/2:-Math.PI/2);
  const shut=n==='SPACE FOR LEASE'||n==='CANDLE BARN'||n==='SOCKS & MORE SOCKS';box(.1,2.2,3,shut?M(0x8a8a8a,{metalness:.5}):M(0x9ac0d0,{transparent:true,opacity:.5}),I.X(x-side*.05),1.1,I.Z(z),I.bg,false);});
 // the fountain
 cyl(2,2.1,.6,M(0xbab2a4),I.X(0),.3,I.Z(-1),I.bg,24);const fw=cyl(1.8,1.8,.05,waterM,I.X(0),.58,I.Z(-1),I.bg,24);cyl(.3,.4,1.4,M(0xbab2a4),I.X(0),.9,I.Z(-1),I.bg,12);addCol(I.X(-2),I.X(2),I.Z(-3),I.Z(1),.6);
 for(const [x,z,r] of [[-5,3,0],[5,3,0],[-5,-5,Math.PI],[5,-5,Math.PI]]){const g=new THREE.Group();g.position.set(I.X(x),0,I.Z(z));g.rotation.y=r;I.bg.add(g);box(2,.08,.5,M(0x7a5232),0,.45,0,g);box(.08,.45,.45,M(0x333333),-.9,.22,0,g);box(.08,.45,.45,M(0x333333),.9,.22,0,g);}
 furn(I,'table',9,6.2);wallSign(I,'MALL WALKERS WELCOME 7–9AM','#f2f2ee','#7a2a4a',0,-7.85,4.6,2.7);
 mergeStatic(I.bg);}
// the classroom (the school was always there; now there's a door)
const CLASS=interior('school',{name:'Westhaven Elementary · Room 4',kind:'biz',hours:[7,17],door:{x:-140.6,z:-76},out:{x:-141.8,z:-76,h:-Math.PI/2},face:1,hello:'Tiny desks. A chalkboard. A science fair table with a suspicious empty spot in the middle.'});
{const I=bizRoom(CLASS,14,11,0xe8dcc0,0x9a7a5a);
 for(let r=0;r<3;r++)for(let c=0;c<4;c++){const x=-4.5+c*2.4,z=-1+r*1.8;box(.9,.06,.6,M(0xc9a26a),I.X(x),.6,I.Z(z),I.bg);for(const sx of [-.38,.38])box(.05,.6,.05,M(0x555555),I.X(x+sx),.3,I.Z(z),I.bg);box(.45,.05,.45,M(0x3a6ab0),I.X(x),.38,I.Z(z+.55),I.bg);addCol(I.X(x-.45),I.X(x+.45),I.Z(z-.3),I.Z(z+.3),.65);}
 box(6,2,.08,M(0x2a3a2e),I.X(-1),1.8,I.Z(-5.45),I.bg);
 {const t=ctex(1024,340,g=>{g.fillStyle='#2a3a2e';g.fillRect(0,0,1024,340);g.fillStyle='rgba(240,240,230,.9)';g.font='64px "Comic Sans MS", cursive';g.fillText('SCIENCE FAIR FRIDAY!',90,110);g.font='44px "Comic Sans MS", cursive';g.fillText('Q: Is a goose a dinosaur?',90,200);g.fillText('A: Yes. Don’t make eye contact.',90,270);},false);mesh(new THREE.PlaneGeometry(5.8,1.9),new THREE.MeshStandardMaterial({map:t,roughness:.9}),I.X(-1),1.8,I.Z(-5.4),I.bg,false);}
 furn(I,'table',4.6,-4.2);
 // science fair table, with a gap where the solar system goes
 box(3,.08,1,M(0xf2f2ee),I.X(4.5),.8,I.Z(2.8),I.bg);for(const sx of [-1.4,1.4])for(const sz of [-.4,.4])box(.06,.8,.06,M(0x555555),I.X(4.5+sx),.4,I.Z(2.8+sz),I.bg);addCol(I.X(3),I.X(6),I.Z(2.3),I.Z(3.3),.85);
 box(.5,.4,.3,M(0xd84a3a),I.X(3.4),1,I.Z(2.8),I.bg);box(.4,.6,.06,M(0x4a8a3a),I.X(5.6),1.1,I.Z(2.8),I.bg);
 const ss=new THREE.Group();ss.position.set(I.X(4.5),1.1,I.Z(2.8));I.bg.add(ss);cyl(.02,.02,.5,M(0x888888),0,0,0,ss,4);mesh(new THREE.SphereGeometry(.18,14,10),M(0xffc83a,{emi:0xffa020}),0,.32,0,ss);
 [[.3,0x9a8a7a,.04],[.45,0xd8b06a,.06],[.6,0x3a7ad8,.065],[.75,0xc04a2a,.05],[.95,0xd8a86a,.11]].forEach(([r,c,s],i)=>mesh(new THREE.SphereGeometry(s,10,8),M(c),Math.cos(i*1.3)*r,.32,Math.sin(i*1.3)*r,ss));
 ss.visible=false;CLASS.model=ss;
 wallSign(I,'ROOM 4 · MS. KOWALSKI','#2f6b49','#ffffff',4.5,-5.5,3,2.7);
 CLASS.onEnter=()=>{const k=NPCS.find(n=>n.id==='ms_k');if(!k||dist(k.pos,V(CLASS.door.x,0,CLASS.door.z))>30||G.t<(CLASS.saidT||0))return;CLASS.saidT=G.t+240;
  setTimeout(()=>chainDlg([['Ms. Kowalski','Class, we have a visitor.'],['Ms. Kowalski','Please don’t feed it.'],['Ms. Kowalski','And please don’t name it.'],['Ms. Kowalski','We had a situation last year.']]),400);};}
// Wendell, mall security. Sits by the mall doors. Asleep 13:00–17:00.
LINES.wendell={first:['Mall’s open. Technically.','Welcome to Westhaven Mall. No running. No honking. No geese, probably.'],again:['You again.','Back for the pretzels? Everyone is.'],honk:['I’M AWAKE.','I was resting my eyes.','I saw nothing. I mean I saw everything.'],annoyed:['I’m going to write this down.','Do not make me stand up.'],peck:['That’s my leg.'],hiss:['No.']};
const WENDELL=addNPC('wendell','Wendell','guard',{skin:0xc68b59,shirt:0x2a3a5a,pants:0x2a3a5a,cap:0x2a3a5a,belly:.5,mustache:0x3a2a1a,vest:0xd4e021},[[154.6,-152.2,1e9,0,'sit',0]],{speed:1.1,tol:8,sit:true,sitRot:0});
WILDID.wendell=WILDID.wendell||WENDELL;
// chair under him
{const g=new THREE.Group();g.position.set(154.6,0,-152.6);scene.add(g);box(.5,.06,.5,M(0x3a3a3a),0,.45,0,g);box(.5,.5,.06,M(0x3a3a3a),0,.7,-.22,g);for(const sx of [-.2,.2])for(const sz of [-.2,.2])box(.04,.45,.04,M(0x222222),sx,.22,sz,g);}
function placesTick(dt){
 // Wendell's nap
 const W=WENDELL;const napHrs=G.time>=13&&G.time<17;W.nap=napHrs&&!(G.t<(W.awakeT||0))&&!['chase','hurt','flee'].includes(W.state);
 if(W.nap&&G.t>(W.zzT||0)&&dist(W.pos,goose.pos)<30){W.zzT=G.t+4;sayText(W,pick(['Zzz.','Zzzz…','*snore*','…mall’s… open…']),true);}
 if(W.h&&W.h.g){W.h.g.rotation.x=W.nap?.18:0;}
 if(INSIDE===COMM){for(let i=0;i<COMM.leds.length;i++)COMM.leds[i].emissiveIntensity=(Math.sin(G.t*(7+i*2.3)+i)>.2)?1.2:.05;
  if(!COMM.sawServer&&Math.hypot(goose.pos.x-COMM.server.x,goose.pos.z-COMM.server.z)<1.6){COMM.sawServer=1;toast('<em>A sticky note</em>“Please don’t touch that. That’s the server. Well, technically it’s a desktop computer acting as a server. But it’s very important.” —Kevin');}}
 if(INSIDE===CLASS){const q=QUESTS.find(q=>q.id==='sq_msk');CLASS.model.visible=!!q&&qState(q)==='done';}}
function placesHonk(){const W=WENDELL;if(dist(W.pos,goose.pos)<9&&G.time>=13&&G.time<17&&!(G.t<(W.awakeT||0))){W.awakeT=G.t+120;setTimeout(()=>{sayText(W,pick(LINES.wendell.honk),true);},250);}}
// quest targets inside a building point the waypoint at its front door
function qTargetDoor(t){if(t&&t.x<-500){const I=INTL.find(I=>Math.abs(t.x-I.ox)<40&&Math.abs(t.z-I.oz)<34);if(I&&I.door&&I.door.x>-500)return {x:I.door.x,z:I.door.z,label:t.label+' · '+I.name};}return t;}


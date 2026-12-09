/* ---------- main street: ten more places and the people who run them ----------
   Strip mall on the south road (old self storage): Rise & Shine Bakery, Holy Donut, Quack's Pharmacy, Suds City, Plume & Ink, The Honk Hole.
   Murphy's Tavern (front door, north wall): darts and bar fights. The Lucky Duck casino (corner of the south road and the west road).
   Feather & Torque Customs (south road): drive into the bay for repairs, a respray or engine work. Two food carts on the ring sidewalks.
   Every owner is a quest giver (they pay cash), and their jobs send you to each other. */
if(!SAVE.shops)SAVE.shops={dyes:[],mods:{},cmBest:0,dartBest:0};
Object.assign(BUFFN,{caff:'Caffeinated',numb:'Painkillers'});Object.assign(BUFFTX,{caff:'Holy Donut coffee. Moving 8% faster.',numb:'Every hit hurts 40% less. You feel nothing. Emotionally, too.'});
Object.assign(ROBPAY,{bakery:[15,50],donut:[10,35],pharmacy:[40,120],laundry:[8,30],salon:[25,80],tavern:[30,90],casino:[150,420],comedy:[5,20]});
Object.assign(ROBNAME,{bakery:'Rise & Shine Bakery',donut:'Holy Donut',pharmacy:'Quack’s Pharmacy',laundry:'Suds City',salon:'Plume & Ink',tavern:'Murphy’s Tavern',casino:'The Lucky Duck',comedy:'The Honk Hole'});
const fmtH=h=>{h=((h%24)+24)%24;return h===0?'midnight':h===12?'noon':h<12?h+' AM':(h-12)+' PM';};
function bizOpen(I){const [a,b]=I.hours||[0,24];const t=G.time;return a<b?t>=a&&t<b:t>=a||t<b;}
const BIZOWN=[];
function bizOwner(id,name,title,look,I,x,z,rot,o={}){const h=makeHuman(look);const p=I?V(I.X(x),0,I.Z(z)):V(x,0,z);const a=Object.assign({id,name,title,h,pos:p,rot,h2:1.9,sayCD:0,bubbleT:0,giver:true,cash:true,I,door:I?{x:I.door.x,z:I.door.z}:null},o);h.g.position.copy(p);h.g.rotation.y=rot;BIZOWN.push(a);WILDID[id]=a;return a;}
function bizBuy(item,price,who,fn){return [`${item} ($${price})`,()=>{if(!spendCash(price,who))return;fn();}];}
function spawnFood(kind,name){const f=fwd();const o=addObj(kind,name,goose.pos.x+f.x*.9,.3,goose.pos.z+f.z*.9,'none',{food:!!FOODV[kind]});o.rest=false;return o;}
function bizRoom(I,w,d,wall,floor){buildRoom(I,w,d,wall,floor);I.deco=[];return I;}
function bizDeco(I,mesh0){I.deco.push(mesh0);return mesh0;}
function sitHuman(look,I,x,z,rot){const h=makeHuman(look);h.g.position.set(I.X(x),0,I.Z(z));h.g.rotation.y=rot;return h;}
function seatCritter(sp,I,x,z,rot,s){const m=critter(specVary(SPEC[sp],sp));m.g.position.set(I.X(x),0,I.Z(z));m.g.rotation.y=rot;if(s)m.g.scale.setScalar(s);scene.add(m.g);return m;}
function bizCounter(I,x,z,w=3,hex=0xe8e3d8){const g=I.bg;box(w,.95,.7,M(hex),I.X(x),.48,I.Z(z),g);box(w+.04,.06,.74,M(0x3a3a3a,{roughness:.3}),I.X(x),.98,I.Z(z),g);addCol(I.X(x)-w/2,I.X(x)+w/2,I.Z(z)-.35,I.Z(z)+.35,1);}
function wallSign(I,text,bg,fg,x,z,w=4,y=2.5,rot=0){const t=signTex(text,bg,fg,1024,150,'900 80px Impact, Arial');const m=mesh(new THREE.PlaneGeometry(w,w*150/1024),new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.5}),I.X(x),y,I.Z(z),I.bg,false);m.rotation.y=rot;return m;}

// ===== the six strip-mall shops (exteriors were built with the south block) =====
const MALL=[];
function mallShop(id,name,x,hours,hello,face){const I=interior(id,{name,kind:'biz',hours,door:{x:x+5.6,z:68.4},out:{x:x+5.6,z:70.3,h:0},face,hello});MALL.push(I);return I;}
const BAKERY=mallShop('bakery','Rise & Shine Bakery',12,[6,18],'Warm. Smells like bread. Bernadette is behind the counter (T).',1);
const DONUT=mallShop('donut','Holy Donut',20,[5,22],'Two police officers look up from their crullers. They look back down. Donna is at the counter (T).',2.2);
const PHARM=mallShop('pharmacy','Quack’s Pharmacy',28,[8,21],'Fluorescent lights and a faint hum. Dr. Quack is at the pharmacy counter (T).',1);
const LAUNDRY=mallShop('laundry','Suds City',36,[6,23],'Rows of washers. One is thumping. Mr. Park is at the counter (T).',2.2);
const SALON=mallShop('salon','Plume & Ink',44,[9,19],'Half salon, half tattoo parlor. Jade does both (T).',1);
const COMEDY=mallShop('comedy','The Honk Hole',52,[19,1],'A stage, a stool, a microphone and nine animals who have seen everything. Marty runs the open mic (T).',2.2);
// bakery
{const I=bizRoom(BAKERY,10,8,0xf3e3c3,0x9a7a5a);bizCounter(I,0,-1.8,4,0xf6efe0);furn(I,'shelf',-3.4,-3.6);furn(I,'shelf',3.4,-3.6);furn(I,'table',-3,1.8);
 for(let i=0;i<10;i++){const sx=i<5?-3.4:3.4;box(.36,.16,.2,M(0xc8893a),I.X(sx-.5+(i%5)*.25),.42+(i%3)*.45,I.Z(-3.55),I.bg);}
 for(let i=0;i<4;i++)sph(.16,M(pick([0xc8893a,0xe8c27a,0xf4e0c0])),I.X(-1.4+i*.9),1.1,I.Z(-1.8),I.bg,10,8);wallSign(I,'RISE & SHINE','#b5651d','#fff4dc',0,-3.95,4.2);mergeStatic(I.bg);}
const BERN=bizOwner('bern','Bernadette','Bernadette · Rise & Shine Bakery',{skin:0xf2d0b5,shirt:0xf4f1ea,pants:0x6a5a4a,hair:0xb0a090,bun:true,ht:.9,belly:.4},BAKERY,0,-2.9,0);
// donut shop (with the regulars)
{const I=bizRoom(DONUT,10,8,0xf7c6d9,0xd8d0c8);bizCounter(I,1.2,-1.8,4.4,0xf4f1ea);furn(I,'table',-3,.6);furn(I,'table',-3,2.6);furn(I,'shelf',3.6,-3.6);
 for(let i=0;i<6;i++){const d=mesh(new THREE.TorusGeometry(.1,.05,6,12),M(pick([0xe84393,0xf2c230,0x8a5a3a,0xf4f1ea])),I.X(-.4+i*.6),1.06,I.Z(-1.8),I.bg);d.rotation.x=Math.PI/2;}
 wallSign(I,'HOLY DONUT','#e84393','#ffffff',0,-3.95,4);mergeStatic(I.bg);
 DONUT.cops=[sitHuman({skin:0xe0b18f,shirt:0x1d2b4a,pants:0x1d2b4a,cap:0x1d2b4a,belly:.6,hair:0x3a2a1e,mustache:0x3a2a1e},I,-4.2,.6,Math.PI/2),sitHuman({skin:0x8d5a3b,shirt:0x1d2b4a,pants:0x1d2b4a,cap:0x1d2b4a,belly:.3,hair:0x111111},I,-1.8,2.6,-Math.PI/2)];}
const DEBBIE=bizOwner('donna','Donna','Donna · Holy Donut',{skin:0xc68b59,shirt:0xe84393,pants:0x2b2b2b,hair:0x1a1410,hairStyle:'curly'},DONUT,1.2,-2.9,0);
// pharmacy
{const I=bizRoom(PHARM,10,8,0xe8f0ea,0xcfd6d2);bizCounter(I,2.2,-2.4,3.4,0xf4f4f4);for(const x of [-3.6,-2])for(const z of [-.6,1.4])furn(I,'shelf',x,z,Math.PI/2);furn(I,'shelf',2.2,-3.6);
 const cr=new THREE.MeshStandardMaterial({color:col(0x2e8b57),emissive:col(0x2e8b57),emissiveIntensity:.8});box(.7,.22,.06,cr,I.X(2.2),2.6,I.Z(-3.9),I.bg);box(.22,.7,.06,cr,I.X(2.2),2.6,I.Z(-3.9),I.bg);wallSign(I,'PHARMACY','#2e8b57','#ffffff',-2,-3.95,3.2);mergeStatic(I.bg);}
const QUACK=bizOwner('quack','Dr. Quack','Dr. Ingrid Quack, PharmD',{skin:0xf6dcc8,shirt:0xf4f4f4,jacket:0xf4f4f4,pants:0x3a4a6a,hair:0x8a8a8a,glasses:0x111111,hairStyle:'bob'},PHARM,2.2,-3.3,0);
// laundromat
{const I=bizRoom(LAUNDRY,10,8,0xcfe3f0,0xe0e0dc);bizCounter(I,3,1.8,2.4,0xf4f4f4);
 for(let i=0;i<5;i++){const x=-4+i*1.6;box(1.1,1.1,.9,M(0xf6f6f6,{roughness:.3}),I.X(x),.55,I.Z(-3.4),I.bg);const dr=cyl(.32,.32,.06,M(0x3a4048,{metalness:.5,roughness:.3}),I.X(x),.6,I.Z(-2.93),I.bg,16);dr.rotation.x=Math.PI/2;}addCol(I.X(-4.6),I.X(2.8),I.Z(-3.9),I.Z(-2.9),1.2);
 for(let i=0;i<3;i++){const z=-1.4+i*1.4;box(.9,1,1.1,M(0xe8e8e8,{roughness:.3}),I.X(-4.4),.5,I.Z(z),I.bg);}addCol(I.X(-4.9),I.X(-3.9),I.Z(-2),I.Z(2),1.1);
 wallSign(I,'SUDS CITY','#2c5fa8','#ffffff',1.5,-3.95,3.4,2.6);mergeStatic(I.bg);}
const PARK=bizOwner('park','Mr. Park','Mr. Park · Suds City',{skin:0xe8c39e,shirt:0x2c5fa8,pants:0x2b2b2b,hair:0x111111,glasses:0x333333},LAUNDRY,3,.9,Math.PI);
// salon + tattoo parlor
{const I=bizRoom(SALON,10,8,0x2a2a2e,0x3a3a3e);furn(I,'armchair',-3,-2.6);furn(I,'mirror',-3,-3.85);furn(I,'armchair',-.6,-2.6);furn(I,'mirror',-.6,-3.85);furn(I,'bed',3.4,-1.6);furn(I,'shelf',4.3,1.6,-Math.PI/2);
 wallSign(I,'PLUME & INK','#9b59b6','#ffffff',2.6,-3.95,3.4);mergeStatic(I.bg);}
const JADE=bizOwner('jade','Jade','Jade · Plume & Ink',{skin:0xf0c8a8,shirt:0x111111,pants:0x111111,hair:0x5fc6c0,hairStyle:'long'},SALON,1.6,-1,Math.PI);
// comedy club
{const I=bizRoom(COMEDY,10,8,0x3a2a2a,0x2a1e1e);box(4,.4,1.8,M(0x5a3c24),I.X(0),.2,I.Z(-3),I.bg);PLAT.push({x0:I.X(-2),x1:I.X(2),z0:I.Z(-3.9),z1:I.Z(-2.1),y:.4});
 cyl(.015,.015,1.3,M(0x222222,{metalness:.6}),I.X(.5),1.05,I.Z(-2.6),I.bg,6);sph(.06,M(0x333333),I.X(.5),1.72,I.Z(-2.6),I.bg,8,6);cyl(.18,.22,.55,M(0x6a4a3a),I.X(-.6),.67,I.Z(-3.1),I.bg,10);
 const brick=new THREE.MeshStandardMaterial({map:TX.brick,color:col(0xb05a3a),roughness:.9});box(10,3.1,.06,brick,I.X(0),1.55,I.Z(-3.94),I.bg);wallSign(I,'THE HONK HOLE','#111111','#ff4fa8',0,-3.9,3.6,2.6);
 furn(I,'table',-3,1);furn(I,'table',2.6,1);bizCounter(I,4,2.6,1.6,0x3a2a2a);mergeStatic(I.bg);
 COMEDY.crowd=[];for(const [x,z] of [[-3.8,.2],[-2.2,.2],[-3.8,1.9],[-2.2,1.9],[1.8,.2],[3.4,.2],[1.8,1.9],[3.4,1.9],[0,2.6]])COMEDY.crowd.push(seatCritter(pick(['raccoon','possum','squirrel','duck','fox','skunk','rabbit']),I,x,z,Math.PI,.9));}
const MARTY=bizOwner('marty','Marty','Marty · The Honk Hole',{skin:0xe0b18f,shirt:0x3a2a4a,jacket:0x8a6a3a,pants:0x2b2b2b,hair:0x2a1d14,glasses:0x111111},COMEDY,4,1.7,Math.PI);

// ===== Murphy's Tavern (front door, off the ring road) =====
const TAVERN=interior('tavern',{name:'Murphy’s Tavern',kind:'biz',hours:[11,2],door:{x:-4.6,z:37.1},out:{x:-4.6,z:35.8,h:Math.PI},face:-1,hello:'Dark wood, sticky floor, a dartboard. Murphy is behind the bar (T). The regulars are… regulars.'});
{const I=bizRoom(TAVERN,14,10,0x5a3a2a,0x4a3020);bizCounter(I,-1.5,-3.2,3,0x6a4a2a);bizCounter(I,1.5,-3.2,3,0x6a4a2a);furn(I,'shelf',-2,-4.6);furn(I,'shelf',0,-4.6);furn(I,'shelf',2,-4.6);
 for(let i=0;i<9;i++)cyl(.05,.06,.3,M(pick([0x2e6b3a,0x7a4a1a,0xd4a62a])),I.X(-2.6+i*.65),1.17,I.Z(-4.55),I.bg,6);
 furn(I,'table',4.4,2.4);furn(I,'table',4.6,-1.2);furn(I,'table',-4.4,3);
 const bd=cyl(.45,.45,.06,M(0x1a1a1a),I.X(-6.92),1.6,I.Z(-.5),I.bg,20);bd.rotation.z=Math.PI/2;const r2=cyl(.3,.3,.07,M(0xc0392b),I.X(-6.9),1.6,I.Z(-.5),I.bg,20);r2.rotation.z=Math.PI/2;const r3=cyl(.06,.06,.08,M(0x27ae60),I.X(-6.88),1.6,I.Z(-.5),I.bg,12);r3.rotation.z=Math.PI/2;
 box(.04,.04,.6,M(0xf2f2f2),I.X(-4.2),.03,I.Z(-.5),I.bg,false);
 wallSign(I,'MURPHY’S','#1f3a2a','#f2d27a',0,-4.9,3.6,2.7);mergeStatic(I.bg);
 TAVERN.board={x:I.X(-6.9),z:I.Z(-.5)};
 TAVERN.pats=[['Old Tom','possum',4.4,1.6,Math.PI,40,6,10],['Knuckles','raccoon',4.6,-2,0,65,9,25],['Big Doug','beaver',-4.4,2.2,Math.PI,95,12,50]].map(([name,sp,x,z,rot,hp,dmg,bet],i)=>{const m=critter(SPEC[sp]);m.g.position.set(I.X(x),0,I.Z(z));m.g.rotation.y=rot;scene.add(m.g);return {name,sp,mesh:m,home:V(I.X(x),0,I.Z(z)),rot0:rot,hp,dmg,bet,tier:i};});}
const MURPHY=bizOwner('murphy','Murphy','Murphy · Murphy’s Tavern',{skin:0xf0c0a0,shirt:0x2f4a35,pants:0x2b2b2b,hair:0xb84a2a,beard:true,belly:.6},TAVERN,0,-4.05,0);

// ===== The Lucky Duck =====
const CASINO=interior('casino',{name:'The Lucky Duck',kind:'biz',hours:[10,4],door:{x:-36.4,z:67.4},out:{x:-36.4,z:70.2,h:0},face:1,hello:'Carpet that hides everything. Slots on the left (T). Lucky Lou deals blackjack at the table (T).'});
{const I=bizRoom(CASINO,16,12,0x3a1f4a,0x6a1a2a);
 CASINO.slots=[];for(let i=0;i<4;i++){const z=-3.6+i*2;box(.8,1.6,.7,M(0xc9a03a,{metalness:.6,roughness:.35}),I.X(-7.3),.8,I.Z(z),I.bg);const sc=new THREE.MeshStandardMaterial({color:col(0x2a2a2a),emissive:col(pick([0xff4fa8,0x4fd0ff,0xf2c230])),emissiveIntensity:.7});box(.04,.45,.5,sc,I.X(-6.88),1.15,I.Z(z),I.bg);CASINO.slots.push({x:I.X(-6.4),z:I.Z(z)});}addCol(I.X(-7.75),I.X(-6.9),I.Z(-4.1),I.Z(2.9),1.7);
 box(3.2,.12,1.6,M(0x1e6b3a,{roughness:.9}),I.X(1.5),.92,I.Z(-1.5),I.bg);box(3,.86,1.4,M(0x4a2a1a),I.X(1.5),.43,I.Z(-1.5),I.bg);addCol(I.X(-.1),I.X(3.1),I.Z(-2.3),I.Z(-.7),1);
 for(let i=0;i<5;i++)box(.18,.01,.26,M(0xf4f4f4),I.X(.6+i*.45),.99,I.Z(-1.1),I.bg,false);
 box(1.3,2.3,.1,M(0x1a0f2a),I.X(5.5),1.15,I.Z(-5.95),I.bg);wallSign(I,'PRIVATE','#1a0f2a','#c0392b',5.5,-5.9,1.2,2.55);wallSign(I,'THE LUCKY DUCK','#1a0f2a','#f2c230',-1,-5.95,5,2.6);
 furn(I,'sofa',5,3.6,Math.PI);furn(I,'counter',6.2,0,Math.PI/2);mergeStatic(I.bg);CASINO.back={x:I.X(5.5),z:I.Z(-5.2)};}
const LOU=bizOwner('luckylou','Lucky Lou','Lucky Lou · The Lucky Duck',{skin:0xe0b18f,shirt:0xf4f1ea,jacket:0x7a1a2a,pants:0x111111,hair:0x3a2a1e,mustache:0x3a2a1e,hairStyle:'bald'},CASINO,1.5,-2.75,0);

// ===== Feather & Torque Customs (outdoor bay) =====
const MODB={x0:65,x1:83,z0:60.8,z1:69.2,in:false,cool:0};
const RHONDA=bizOwner('rhonda','Rhonda','Rhonda · Feather & Torque Customs',{skin:0x8d5a3b,shirt:0x3a4a5a,pants:0x3a4a5a,hair:0x111111,cap:0xff8a1f},null,82.4,61.6,-Math.PI/2,{door:{x:74,z:64}});

// ===== food carts =====
function cartMesh(hex,umb){const g=new THREE.Group();scene.add(g);box(1.5,.85,.8,M(hex,{roughness:.5}),0,.75,0,g);box(1.56,.06,.86,M(0xd8d8d8,{metalness:.5}),0,1.2,0,g);for(const s of [-1,1])for(const t of [-1,1]){const w=cyl(.18,.18,.08,M(0x1a1a1a),s*.55,.18,t*.42,g,10);w.rotation.x=Math.PI/2;}
 cyl(.03,.03,1.4,M(0xc0c0c0,{metalness:.6}),0,1.9,0,g,6);const u=cone(1.1,.45,M(umb),0,2.65,0,g,12);u.castShadow=false;box(.08,.08,.7,M(0x888888),.85,1,0,g);return g;}
const CARTS=[{id:'esteban',name:'Esteban',title:'Esteban · Taco Cart',look:{skin:0xb07a4a,shirt:0xc0392b,pants:0x2b3138,hair:0x111111,mustache:0x111111,cap:0x27ae60},hex:0x27ae60,umb:0xf2c230,path:[[-30,30.6],[30,30.6]],sell:[['Carne asada burrito','burrito',4],['Taco plate (it’s a burrito)','burrito',3],['Chips & salsa','chips',2]]},
 {id:'ruthie',name:'Ruthie',title:'Ruthie · Famous Dogs',look:{skin:0xf2d0b5,shirt:0xf2c230,pants:0x2c5fa8,hair:0xc0392b,hairStyle:'bob'},hex:0xc0392b,umb:0xf4f1ea,path:[[40.6,-22],[40.6,22]],sell:[['Famous dog','hotdog',3],['Soda (it’s juice)','juice',2],['Ice cream sandwich','icecream',3]]}];
for(const C of CARTS){C.g=cartMesh(C.hex,C.umb);C.cx=C.path[0][0];C.cz=C.path[0][1];C.leg=1;C.wait=rand(5,20);C.hits=0;C.down=0;C.mad=0;C.hd=0;
 const o=bizOwner(C.id,C.name,C.title,C.look,null,C.cx,C.cz,0,{cart:C});C.o=o;}
function cartPos(C){const [a,b]=[C.path[0],C.path[1]];return [C.cx,C.cz];}
function cartKnock(C,why){if(C.down>0)return;C.down=90;C.mad=150;C.hits=0;C.g.rotation.z=1.35;C.g.position.y=.35;sNoise(V(C.cx,.5,C.cz),{len:.5,type:'lowpass',f:500,vol:.6});puff(V(C.cx,.6,C.cz),10,0xf0d090);
 for(let i=0;i<3;i++){const s=C.sell[i%C.sell.length];const o=addObj(s[1],s[0],C.cx+rand(-.6,.6),.6,C.cz+rand(-.6,.6),'none',{food:!!FOODV[s[1]]});o.rest=false;o.vel.set(rand(-2,2),2.5,rand(-2,2));}
 chaos(10,`Knocked over ${C.name}’s cart`,V(C.cx,0,C.cz));sayText(C.o,pick(['MY CART!','Are you KIDDING me?!','That’s my livelihood, you feathered—','Okay. Okay. Breathe, '+C.name+'.']),true);qev('cartknock',{id:C.id});}
function cartsUpdate(dt){for(const C of CARTS){const o=C.o;o.sayCD-=dt;C.mad=Math.max(0,C.mad-dt);
  if(C.down>0){C.down-=dt;if(C.down<=0){C.g.rotation.z=0;C.g.position.y=0;}animHuman(o.h,dt,'idle',0,G.t);o.h.g.position.copy(o.pos);continue;}
  const near=dist(o.pos,goose.pos)<4&&!DRV.car;let sp=0;
  if(C.wait>0||near){C.wait-=dt;}else{const t=C.path[C.leg];const dx=t[0]-C.cx,dz=t[1]-C.cz,d=Math.hypot(dx,dz);if(d<.2){C.leg=1-C.leg;C.wait=rand(15,40);}else{sp=.7;C.cx+=dx/d*sp*dt;C.cz+=dz/d*sp*dt;C.hd=Math.atan2(dx,dz);}}
  C.g.position.set(C.cx,0,C.cz);C.g.rotation.y=C.hd+Math.PI/2;
  o.pos.set(C.cx-Math.sin(C.hd)*1.1,0,C.cz-Math.cos(C.hd)*1.1);o.rot=sp?C.hd:Math.atan2(goose.pos.x-o.pos.x,goose.pos.z-o.pos.z)*(near?1:0)+(near?0:C.hd);o.h.g.position.copy(o.pos);o.h.g.rotation.y=o.rot;animHuman(o.h,dt,sp?'walk':'idle',sp,G.t);
  const c=DRV.car;if(c&&Math.hypot(c.pos.x-C.cx,c.pos.z-C.cz)<2.1&&Math.abs(c.sp||c.v||0)>3)cartKnock(C,'car');
  if(!c&&Math.hypot(goose.pos.x-C.cx,goose.pos.z-C.cz)<.9&&Math.abs(goose.speed)>4.3)cartKnock(C,'slam');
  if(o.sayCD<=0&&C.mad<=0&&dist(o.pos,goose.pos)<6&&Math.random()<dt*.15){sayText(o,C.id==='esteban'?pick(['Burritos! Tacos that are burritos!','Hey goose. You hungry? You look hungry.']):pick(['Famous dogs! Famous for being dogs!','Hot dogs, cold sodas, lukewarm ice cream!']));o.sayCD=10;}}}
function cartPeck(){if(INSIDE||DRV.car)return false;for(const C of CARTS){if(C.down>0)continue;if(Math.hypot(goose.pos.x-C.cx,goose.pos.z-C.cz)<1.5){goose.peckT=.3;sPeck(goose.pos);C.hits++;C.g.rotation.z=.12;setTimeout(()=>{if(C.down<=0)C.g.rotation.z=0;},150);if(C.hits>=3)cartKnock(C,'peck');else{sayText(C.o,pick(['Hey! Hey!','Don’t peck the cart.','That’s a commercial vehicle!']),true);C.mad=Math.max(C.mad,20);}return true;}}return false;}
function cartTalk(C){const o=C.o;if(C.down>0)return showDlg(C.title,'“You knocked it OVER. I’m not selling anything to anyone until I pick up every taco. Every. Taco.”',[]);
 const opts=C.sell.map(([nm,kind,pr])=>C.mad>0?[`${nm}: they won’t sell to you`,()=>sayText(o,'Not to YOU.',true)]:bizBuy(nm,pr,o.name,()=>{spawnFood(kind,nm);sayText(o,pick(['Enjoy.','On the house. No, it isn’t.','Careful, it’s hot. It’s not hot.']),true);qev('cartbuy',{id:C.id});}));
 opts.push(['Steal something and run',()=>{const s=pick(C.sell);spawnFood(s[1],s[0]);C.mad=Math.max(C.mad,90);chaos(5,`Stole from ${C.name}’s cart`,goose.pos);skXP('stealth',1);sayText(o,pick(['THIEF!','Did that goose just—','Put that BACK!']),true);}]);
 bizStd(o,opts,C.mad>0?'“You. I remember you.”':C.id==='esteban'?'“Burritos, tacos and chips. The tacos are burritos. Don’t ask. What can I get you?”':'“Famous dogs. Boiled to perfection. Boiled. Like they’re supposed to be. What’ll it be?”');}

// ===== owner menus =====
function bizStd(o,opts,greet){const courier=QUESTS.find(q=>q.type==='courier'&&q.g===o.id&&qState(q)==='active');
 if(courier&&!(goose.holding&&goose.holding.name===courier.p.name))opts.push([`Lost the ${courier.p.name.replace(/^.*?’s /,'')}? Get another`,()=>courierSpawn(courier)]);
 const qs=questsFor(o.id);const job=qs.some(q=>qState(q)==='avail')?' (has a job)':'';opts.push([`Got any work?${job}`,()=>setTimeout(()=>giverTalk(o),60)]);showDlg(o.title,greet,opts);}
function courierFor(o){const h=goose.holding;if(!h)return null;return QUESTS.find(q=>q.type==='courier'&&q.p.to===o.id&&qState(q)==='active'&&h.name===q.p.name)||null;}
function courierSpawn(q){const o=spawnFood(q.p.kind,q.p.name);o.food=false;o.courier=q.id;toast(`<em>${esc(q.p.name)}</em>Pick it up (<span class="kbd">E</span>) and carry it to ${esc((WILDID[q.p.to]||{}).name||'them')}. Waypoint set.`);const p=questGiverPos(q.p.to);if(p)wpSet(p.x,p.z,q.p.name);}
function bizTalk(o){const cq=courierFor(o);if(cq){const h=goose.holding;dropHeld(true);h.gone=true;h.mesh.visible=false;qProgress(cq,1);const g=WILDID[cq.g];sayText(o,'For me? Oh, it’s from '+(g?g.name:'them')+'.',true);return showDlg(o.title,pick(['“Finally. Tell them thanks. Or don’t. I’ll tell them.”','“Is it still warm? It’s not supposed to be warm. Thanks anyway.”','“A goose courier. What a time to be alive.”']),[]);}
 const qs=questsFor(o.id);if(qs.some(q=>qState(q)==='ready'))return giverTalk(o);
 const B=o.menu?o.menu():[[],'…'];bizStd(o,B[0],B[1]);}
BERN.menu=()=>[[bizBuy('A dozen loaves, wholesale',5,'Bernadette',()=>{addBread(12,'Bernadette’s wholesale bread');}),bizBuy('Croissant',2,'Bernadette',()=>spawnFood('roll','Croissant (it’s a roll)')),bizBuy('Baguette',4,'Bernadette',()=>spawnFood('baguette','Fresh baguette')),bizBuy('Birthday cake',14,'Bernadette',()=>spawnFood('cake','Birthday cake (blank: “HAPPY ___”)')),['Rob the register',()=>robStore('bakery',BERN)]],
 G.time<9?'“Morning, sweetie. Everything’s fresh. The bread, the rolls, me.”':'“Everything’s baked today. The day-old stuff goes to the pigeons. That’s where your bread comes from, by the way.”'];
DEBBIE.menu=()=>[[bizBuy('Coffee, black',3,'Donna',()=>{buff('caff',300);LF.energy=Math.min(100,LF.energy+15);qev('coffee');sayText(DEBBIE,'Careful, it’s hot. It’s actually hot.',true);}),bizBuy('Box of donuts',6,'Deb',()=>spawnFood('donuts','Box of Holy Donuts')),bizBuy('Coffee to go (to carry)',3,'Deb',()=>spawnFood('coffee','Large black coffee (to go)')),
 ['Rob the register',()=>{robStore('donut',DEBBIE);setTimeout(()=>{chaos(25,'Tried to rob a donut shop full of cops',goose.pos);G.menace=Math.max(G.menace,62);for(const h of DONUT.cops)h.g.rotation.x=-.1;toast('<em>…In front of two cops.</em>They put down their crullers. Slowly.','bad');},700);}]],
 '“What can I get you, hon? The officers are regulars. Don’t mind them. They don’t mind you. They’ve got crullers.”'];
QUACK.menu=()=>[[bizBuy('Bandages (+35 health)',8,'Dr. Quack',()=>{healGoose(35);toast('<em>Bandaged.</em>Dr. Quack wrapped you like a burrito. You look ridiculous. You feel better.');}),bizBuy('Painkillers (hurt 40% less, 3 min)',12,'Dr. Quack',()=>{buff('numb',180);qev('pharm');}),
 bizBuy('Energy tonic (+30 energy)',6,'Dr. Quack',()=>{LF.energy=Math.min(100,LF.energy+30);toast('<em>Energy tonic.</em>It tastes like a battery. It works like a battery.');}),bizBuy('Antacid (cures food coma and hiccups)',3,'Dr. Quack',()=>{BUFF.coma=0;BUFF.hiccups=0;toast('<em>Antacid.</em>Your stomach files a formal thank-you.');}),['Rob the pharmacy',()=>robStore('pharmacy',QUACK)]],
 `“Health is ${Math.round(HP.v)} out of 100. ${HP.v<50?'That’s bad. Buy something.':'Fine. For a goose.'} I’m a pharmacist, not a vet. Don’t tell anyone I sell to geese.”`];
PARK.menu=()=>[[bizBuy('Wash & dry everything you’re wearing',6,'Mr. Park',()=>{let n=0;for(const k in SAVE.dirt){if(SAVE.dirt[k]>0)n++;SAVE.dirt[k]=0;}persist();qev('wash');toast(`<em>Fresh.</em>${n?'Everything’s clean. Mr. Park folded it while you were wearing it. Somehow.':'It was already clean. He washed it anyway. He loves this.'}`);}),
 bizBuy('Climb into a dryer',2,'Mr. Park',()=>{LF.hyg=100;buff('relaxed',60);hurtGoose(4,'dryer');toast('<em>Tumble dry, low.</em>Hygiene: perfect. Dignity: gone. Mr. Park did not stop you.');}),['Rob the register (it’s quarters)',()=>robStore('laundry',PARK)]],
 '“Wash, dry, fold. I fold everything. I folded a fitted sheet once. People came from three towns to see it.”'];
const DYES=[['pink','Flamingo pink',45],['teal','Mermaid teal',45],['gold','Gold leaf',120]];
JADE.menu=()=>{const o=DYES.map(([k,nm,pr])=>SAVE.feather===k?[`${nm}: you’re wearing it`,()=>{}]:SAVE.shops.dyes.includes(k)?[`${nm}: re-dye (free, you own it)`,()=>{SAVE.feather=k;persist();applyLook();}]:bizBuy(`Dye job: ${nm}`,pr,'Jade',()=>{SAVE.shops.dyes.push(k);SAVE.feather=k;persist();applyLook();puff(V(goose.pos.x,.6,goose.pos.z),12,0xffffff);qev('dye',{id:k});toast(`<em>${nm}.</em>Jade steps back. “Iconic.” It’s in your Wardrobe now too.`);}));
 o.push(['Back to natural white (free)',()=>{SAVE.feather='white';persist();applyLook();}]);
 o.push(unlockedW('tattoo')?['Tattoo: you already have the heart',()=>{}]:bizBuy('Tattoo: heart with “MOM” (it says HONK)',60,'Jade',()=>{SAVE.found.push('tattoo');SAVE.equip.tattoo=true;persist();applyLook();qev('tattoo');toast('<em>Inked.</em>It says HONK. Jade insists it says MOM. It’s in the Wardrobe.');}));
 o.push(bizBuy('Feather trim and blow-out',15,'Jade',()=>{LF.hyg=Math.min(100,LF.hyg+25);buff('relaxed',240);}));o.push(['Rob the register',()=>robStore('salon',JADE)]);
 return [o,'“Salon on this side, tattoos on that side. Same chair. Same me. What are we doing today?”'];};
MURPHY.menu=()=>[[bizBuy('Root beer, pint',3,'Murphy',()=>{healGoose(8);LF.energy=Math.min(100,LF.energy+5);sayText(MURPHY,'On a goose. Lord help me.',true);}),bizBuy('Bar peanuts',1,'Murphy',()=>{LF.hunger=Math.min(110,LF.hunger+8);toast('<em>Bar peanuts.</em>Salty. Possibly from 1994.');}),
 bizBuy('Play darts (3 darts)',2,'Murphy',()=>setTimeout(dartsStart,80)),['Start a bar fight',()=>setTimeout(barFightDlg,60)],['Rob the register',()=>robStore('tavern',MURPHY)]],
 `“What’ll it be? Darts are two bucks. Fights are free, but you pay for what you break.”${SAVE.shops.dartBest?` Best darts: ${SAVE.shops.dartBest}.`:''}`];
LOU.menu=()=>{const back=qState(QUESTS.find(q=>q.id==='bz_c2'))==='done';const o=[[`Blackjack: $10 a hand`,()=>setTimeout(()=>bjDeal(10),60)],[`Blackjack: $50 a hand`,()=>setTimeout(()=>bjDeal(50),60)]];
 o.push(back?['The back room: $250 a hand',()=>setTimeout(()=>bjDeal(250),60)]:['The back room (members only)',()=>sayText(LOU,'Members only, kid. Bring me collateral.',true)]);o.push(['Rob the casino',()=>robStore('casino',LOU)]);
 return [o,`“Welcome to the Lucky Duck, where the duck is lucky and you are not. Blackjack pays three to two. You have $${SAVE.cash}.”`];};
MARTY.menu=()=>[[bizOpen(COMEDY)&&!COMIC.on?['Sign up for the open mic (free)',()=>setTimeout(cmStart,60)]:['Open mic: 7 PM to 1 AM',()=>{}],['Rob the register',()=>robStore('comedy',MARTY)]],
 `“Open mic. Five jokes. You say the setup, I’ll be honest, nobody listens to the setup. Honk the punchline on the beat. Laughs pay.”${SAVE.shops.cmBest?` Your best set: ${SAVE.shops.cmBest}/5.`:''}`];
RHONDA.menu=()=>[[],'“Feather & Torque Customs. Pull a car into the bay and stop: repairs, a respray, engine work. A respray on a hot car makes the cops lose track. I didn’t say that.”'];

// ===== the mod shop =====
function modTalk(){const c=DRV.car;if(c&&c.pos.x>MODB.x0&&c.pos.x<MODB.x1&&c.pos.z>MODB.z0&&c.pos.z<MODB.z1){c.sp=0;if(c.vel)c.vel.set(0,0,0);modDlg(c);return true;}if(!DRV.car&&dist(RHONDA.pos,goose.pos)<3){bizTalk(RHONDA);return true;}return false;}
function modDlg(c){if(!(G.time>=7&&G.time<20))return showDlg('Feather & Torque Customs','The roll-up door is down. A sign: “OPEN 7 AM – 8 PM. HONK FOR SERVICE.” You honk. Nothing.',[]);
 if(c.burnt)return showDlg(RHONDA.title,'“That’s not a car anymore. That’s a sculpture. Dmitri buys scrap.”',[]);
 const P=c.parts||[];const nd=P.filter(p=>p.off||p.hp<p.hp0||p.cr).length;const fix=nd||(c.dmg||0)>5?20+nd*12:0;const st=c.stage||0;const SP=[120,260,500];
 const o=[];if(fix)o.push([`Fix everything ($${fix})`,()=>{if(!spendCash(fix,'Rhonda'))return;carRepair(c);c.dmg=0;c.fuel=100;sayText(RHONDA,'Good as new. Better. I don’t do “as new.”',true);qev('mod',{k:'repair'});}]);else o.push(['Fill it up (free with a smile)',()=>{c.fuel=100;sayText(RHONDA,'Filled. You did not smile.',true);}]);
 o.push([`Respray ($40)${c.stolen||!c.owned?' · cops lose track':''}`,()=>{if(!spendCash(40,'Rhonda'))return;const hex=pick([0xc0392b,0x2c5fa8,0x27ae60,0xf2c230,0x111111,0xf4f4f4,0x8e44ad,0xe67e22,0x5fc6c0,0xf6a5c8]);const m=new THREE.MeshStandardMaterial({color:col(hex),roughness:.3,metalness:.55});c.g.traverse(q=>{if(q.isMesh&&q.material&&q.material.metalness===.55&&q.material.roughness===.3)q.material=m;});c.hex=hex;
  if(!c.owned&&G.menace>0){G.menace=Math.max(0,G.menace-30);toast('<em>Fresh paint.</em>The car you stole is now a different car. Legally, no. Practically, yes. Menace down.');}else toast('<em>Fresh paint.</em>Still smells like it.');qev('mod',{k:'paint'});}]);
 if(st<3)o.push([`Engine stage ${st+1} ($${SP[st]}) · +12% speed`,()=>{if(!spendCash(SP[st],'Rhonda'))return;c.stage=st+1;c.perf=(c.perf||1)*1.12;if(c.owned&&c.model){SAVE.shops.mods[c.model]=c.stage;persist();}sTone(c.pos,90,300,.6,'sawtooth',.12);sayText(RHONDA,pick(['Listen to that.','She purrs now. She used to cough.','I took out the governor. And the cupholder.']),true);qev('mod',{k:'engine'});}]);
 else o.push(['Engine: maxed out',()=>sayText(RHONDA,'Any more and it’s a rocket. I don’t have the license for rockets. Yet.',true)]);
 showDlg(RHONDA.title,`“${carLabel(c).replace(/^./,m=>m.toUpperCase())}. ${nd?`${nd} thing${nd>1?'s':''} wrong with it.`:'Not a scratch. Suspicious.'} Engine stage ${st}/3.${c.owned?'':' Not yours, is it. I don’t ask.'}”`,o);}
function modUpdate(dt){animHuman(RHONDA.h,dt,'idle',0,G.t);const c=DRV.car;if(!c){MODB.in=false;return;}const inBay=c.pos.x>MODB.x0&&c.pos.x<MODB.x1&&c.pos.z>MODB.z0&&c.pos.z<MODB.z1;if(!inBay){MODB.in=false;return;}
 if(!MODB.in&&Math.abs(c.sp||0)<1.2&&!G.dlg){MODB.in=true;modDlg(c);}}

// ===== darts =====
const DARTS={on:false,n:0,tot:0,t:0,x:0,y:0,amp:.6,last:''};const DART_ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
function dartsStart(){if(DARTS.on)return;DARTS.on=true;DARTS.n=3;DARTS.tot=0;DARTS.t=rand(0,9);DARTS.amp=.6;DARTS.last='';goose.pos.set(TAVERN.board.x+3,0,TAVERN.board.z);goose.h=-Math.PI/2;toast('<em>Darts.</em>Click to throw. Hold <span class="kbd">C</span> to steady your wing. Three darts.');}
function dartScore(x,y){const r=Math.hypot(x,y);if(r<.06)return 50;if(r<.14)return 25;if(r>1)return 0;const a=(Math.atan2(x,-y)/(Math.PI*2)+1+1/40)%1;const v=DART_ORDER[Math.floor(a*20)];return r>.55&&r<.63?v*3:r>.92?v*2:v;}
function dartThrow(){if(!DARTS.on||DARTS.n<=0)return false;const s=dartScore(DARTS.x,DARTS.y);DARTS.tot+=s;DARTS.n--;DARTS.last=s===50?'BULLSEYE! 50':s===25?'Outer bull, 25':s?`${s}`:'Missed the board';sNoise(goose.pos,{len:.06,type:'bandpass',f:1800,vol:.25,a:.002});goose.peckT=.3;
 if(DARTS.n<=0){const tot=DARTS.tot;DARTS.on=false;dartsHud(true);if(tot>(SAVE.shops.dartBest||0))SAVE.shops.dartBest=tot;persist();const pay=tot>=120?20:tot>=80?8:0;if(pay)addCash(pay,`Darts: ${tot} points (Murphy pays the house pot)`);toast(`<em>Darts: ${tot} points.</em>${tot>=100?'The regulars go quiet. Then they cheer.':tot>=50?'Respectable. For a goose.':'Murphy pretends not to see.'}`);qev('darts',{s:tot});skXP('strength',tot/40);setTimeout(()=>dartsHud(false),1600);}
 return true;}
function dartsUpdate(dt){if(!DARTS.on){return;}if(INSIDE!==TAVERN){DARTS.on=false;dartsHud(false);return;}DARTS.t+=dt;DARTS.amp=goose.crouch?Math.max(.26,DARTS.amp-dt*.25):Math.min(.6,DARTS.amp+dt*.4);const t=DARTS.t,A=DARTS.amp;DARTS.x=Math.sin(t*1.9)*A+Math.sin(t*4.3)*A*.25;DARTS.y=Math.cos(t*1.45)*A+Math.sin(t*3.7)*A*.25;dartsHud(true);}
function dartsHud(show){let e=$('darthud');if(!show){if(e)e.style.display='none';return;}if(!e){e=document.createElement('canvas');e.id='darthud';e.width=300;e.height=340;e.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-55%);width:240px;height:272px;z-index:40;pointer-events:none';document.body.appendChild(e);}
 e.style.display='block';const g=e.getContext('2d'),c=150,R=130;g.clearRect(0,0,300,340);g.fillStyle='#111';g.beginPath();g.arc(c,c,R+8,0,7);g.fill();
 for(let i=0;i<20;i++){const a0=(i-.5)/20*Math.PI*2-Math.PI/2,a1=(i+.5)/20*Math.PI*2-Math.PI/2;for(const [r0,r1,cl] of [[.14,.55,i%2?'#f4ecd8':'#1a1a1a'],[.55,.63,i%2?'#27ae60':'#c0392b'],[.63,.92,i%2?'#f4ecd8':'#1a1a1a'],[.92,1,i%2?'#27ae60':'#c0392b']]){g.fillStyle=cl;g.beginPath();g.arc(c,c,R*r1,a0,a1);g.arc(c,c,R*r0,a1,a0,true);g.fill();}}
 g.fillStyle='#27ae60';g.beginPath();g.arc(c,c,R*.14,0,7);g.fill();g.fillStyle='#c0392b';g.beginPath();g.arc(c,c,R*.06,0,7);g.fill();
 if(DARTS.on){const x=c+DARTS.x*R,y=c+DARTS.y*R;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,y,10,0,7);g.moveTo(x-16,y);g.lineTo(x+16,y);g.moveTo(x,y-16);g.lineTo(x,y+16);g.stroke();}
 g.fillStyle='rgba(18,20,26,.85)';g.fillRect(20,292,260,44);g.fillStyle='#ffd58a';g.font='800 17px Inter, Arial';g.textAlign='center';g.fillText(`${DARTS.tot} pts · ${DARTS.n} dart${DARTS.n===1?'':'s'} left${DARTS.last?' · '+DARTS.last:''}`,c,320);}

// ===== bar fights =====
function barFightDlg(){if(TAVERN.foe)return;const opts=TAVERN.pats.map(P=>[`${P.name} (${P.sp}) · side bet $${P.bet}`,()=>{if(SAVE.cash<P.bet){sayText(MURPHY,'You can’t cover the bet. Sit down.',true);return;}setTimeout(()=>barFight(P),200);}]);
 showDlg(MURPHY.title,'“Pick one. Loser covers the side bet. Nobody calls the cops, because the cops are at the donut shop.”',opts);}
function barFight(P){const I=TAVERN;const a={id:'tav'+P.tier,name:P.name,mesh:P.mesh,pos:V(I.X(1.5),0,I.Z(.5)),rot:-Math.PI/2,spd:0,sayCD:0,bubbleT:0,h2:1.1,path:[],wait:0,state:'fight',t:0,club:true,tav:true,ox:I.ox,oz:I.oz,P,lines:['…']};
 goose.pos.set(I.X(-1.5),0,I.Z(.5));goose.h=Math.PI/2;TAVERN.foe=a;fightStart(a,'bar');a.fight.hp=a.fight.max=P.hp;a.fight.dmg=P.dmg;a.fight.st='stagger';a.fight.t=1.2;sayText(a,pick(['You lookin’ at my drink?','Outside. No, in here. Right here.','I’ve been waiting all week for this.']),true);sayText(MURPHY,'Not the mirror! Anything but the mirror!',true);}
function barEnd(won){const a=TAVERN.foe;if(!a)return;TAVERN.foe=null;const P=a.P;setTimeout(()=>{a.mesh.g.position.copy(P.home);a.mesh.g.rotation.set(0,P.rot0,0);},won?3500:1200);
 if(won){addCash(P.bet,`Bar fight: beat ${P.name}`);sayText(MURPHY,pick(['That’s coming out of somebody’s tab.','Somebody get Doug some ice.','The goose! Again!']),true);qev('barfight',{s:P.tier});skXP('strength',2);}
 else{const fee=Math.min(SAVE.cash,P.bet);if(fee)SAVE.cash-=fee;persist();toast(`<em>You lost the bar fight.</em>${fee?`$${fee} side bet to ${P.name}. `:''}Murphy says no hard feelings. There are hard feelings.`,'bad');}}
function tavernUpdate(dt){if(INSIDE!==TAVERN)return;for(const P of TAVERN.pats)if(!TAVERN.foe||TAVERN.foe.P!==P)P.mesh.g.rotation.x=Math.sin(G.t*1.3+P.tier)*.03;
 const a=TAVERN.foe;if(!a)return;if(a.fight)fightActor(a,dt);a.mesh.g.position.set(a.pos.x,0,a.pos.z);a.mesh.g.rotation.y=a.rot;fightPose(a);fightUpdate(dt);if(!a.fight){barEnd(false);return;}if(a.fight.st==='down'&&!a.won){a.won=true;barEnd(true);}}
function ringFoe(){return INSIDE===CLUB&&CLUB.foe?CLUB.foe:INSIDE===TAVERN&&TAVERN.foe?TAVERN.foe:null;}

// ===== casino: slots and blackjack =====
const SLOTSYM=['🍞','🦆','🍒','🔔','7','🪿'];
function slotSpin(){if(!spendCash(5,'the slot machine'))return;const r=[0,0,0].map(()=>Math.floor(Math.random()*6));const [a,b,c]=r;let win=0,line='Nothing. The machine makes a sad noise. It sounds like you.';
 if(a===b&&b===c){win=a===5?200:60;line=a===5?'THREE GEESE. JACKPOT. The machine screams. Lou looks over. Lou does not look happy.':'Three of a kind! Bells. Lights. A small amount of dignity.';}else if(a===b||b===c||a===c){win=5;line='A pair. You get your five dollars back. The machine calls this “winning.”';}
 sTone(null,300,900,.25,'square',.08);if(win){addCash(win,'Slots');qev('slots',{s:win});if(win>5)sFanfare();}
 showDlg('Slot machine · The Lucky Duck',`[ ${r.map(i=>SLOTSYM[i]).join(' | ')} ]  ${line}`,[['Spin again ($5)',()=>setTimeout(slotSpin,60)],['Walk away',()=>{}]]);}
const BJ={p:[],d:[],bet:0};const card=()=>1+Math.floor(Math.random()*13);const cName=c=>({1:'A',11:'J',12:'Q',13:'K'}[c]||String(c))+pick(['♠','♥','♦','♣']);
function bjVal(h){let s=0,a=0;for(const c of h){s+=c===1?11:Math.min(10,c);if(c===1)a++;}while(s>21&&a){s-=10;a--;}return s;}
function bjDeal(bet){if(!spendCash(bet,'Lucky Lou'))return;BJ.bet=bet;BJ.p=[card(),card()];BJ.d=[card(),card()];BJ.pn=BJ.p.map(cName);BJ.dn=BJ.d.map(cName);if(bjVal(BJ.p)===21)return bjEnd(bjVal(BJ.d)===21?'push':'bj');bjShow();}
function bjShow(){const s=bjVal(BJ.p);showDlg('Blackjack · Lucky Lou',`You: ${BJ.pn.join(' ')} (${s}). Lou shows: ${BJ.dn[0]}. Bet: $${BJ.bet}.`,[['Hit',()=>{BJ.p.push(card());BJ.pn.push(cName(BJ.p[BJ.p.length-1]));if(bjVal(BJ.p)>21)setTimeout(()=>bjEnd('bust'),60);else setTimeout(bjShow,60);}],['Stand',()=>setTimeout(bjStand,60)],...(SAVE.cash>=BJ.bet&&BJ.p.length===2?[['Double down',()=>{SAVE.cash-=BJ.bet;BJ.bet*=2;BJ.p.push(card());BJ.pn.push(cName(BJ.p[2]));setTimeout(()=>bjVal(BJ.p)>21?bjEnd('bust'):bjStand(),60);}]]:[])]);}
function bjStand(){while(bjVal(BJ.d)<17){BJ.d.push(card());BJ.dn.push(cName(BJ.d[BJ.d.length-1]));}const p=bjVal(BJ.p),d=bjVal(BJ.d);bjEnd(d>21||p>d?'win':p===d?'push':'lose');}
function bjEnd(r){const b=BJ.bet;let pay=0,line='';if(r==='bj'){pay=Math.round(b*2.5);line='Blackjack! Lou pays three to two and mutters something about geese.';}else if(r==='win'){pay=b*2;line=pick(['You win. Lou slides the chips over like they owe him money.','Winner. Lou checks under the table for a second goose.']);}else if(r==='push'){pay=b;line='Push. Nobody wins. Lou looks relieved.';}else if(r==='bust'){line='Bust. Lou sweeps your chips away with real tenderness.';}else line=pick(['House wins. The house always wins. The house is Lou.','Lou wins. He doesn’t even smile. That’s worse.']);
 if(pay){addCash(pay,'Blackjack');}if(r==='win'||r==='bj')qev('blackjack',{s:pay-b});
 showDlg('Blackjack · Lucky Lou',`You: ${BJ.pn.join(' ')} (${bjVal(BJ.p)}). Lou: ${BJ.dn.join(' ')} (${bjVal(BJ.d)}). ${line}`,[[`Deal again ($${b})`,()=>setTimeout(()=>bjDeal(b),60)],['Leave the table',()=>{}]]);}

// ===== comedy: honk the punchline on the beat =====
const JOKES=[['So a goose walks into a bar.','The bar is closed now.'],['My therapist says I have a fear of commitment.','I left her in the middle of that sentence.'],['Humans have a thing called “rent.”','You pay to live somewhere. Every month. Forever.'],['I tried to use a doorknob once.','No thumbs. The door won.'],['The Mayor says geese are a nuisance.','I say the Mayor is a nuisance. I say it to his car.'],['Animal Control caught me last week.','They caught a duck. I’m still mad about it. Not for me.'],['People ask why I chase them.','I don’t know. I didn’t choose the honk life.'],['I went to the bank for a loan.','They asked for collateral. I offered bread.']];
const COMIC={on:false,i:0,score:0,ph:'',t:0,w0:0,hit:null,jokes:[]};
function cmStart(){if(COMIC.on)return;COMIC.on=true;COMIC.i=0;COMIC.score=0;COMIC.jokes=[...JOKES].sort(()=>Math.random()-.5).slice(0,5);COMIC.ph='setup';COMIC.t=2.4;COMIC.hit=null;goose.pos.set(COMEDY.X(0),.4,COMEDY.Z(-2.9));goose.h=0;sayText(MARTY,'Next up… a goose. Be nice. Or don’t, it’s a goose.',true);}
function cmHonk(){if(!COMIC.on||COMIC.ph!=='beat'||COMIC.hit!==null)return false;const m=1-COMIC.t/1.6;COMIC.hit=m>=COMIC.w0&&m<=COMIC.w0+.16;COMIC.ph='react';COMIC.t=1.3;
 if(COMIC.hit){COMIC.score++;for(const c of COMEDY.crowd)c.g.position.y=.25;sNoise(null,{len:.9,type:'bandpass',f:900,q:.5,vol:.25,a:.05});}else sTone(null,220,160,.4,'sine',.08);return false;}
function cmUpdate(dt){if(!COMIC.on){cmHud(null);return;}if(INSIDE!==COMEDY){COMIC.on=false;cmHud(null);return;}COMIC.t-=dt;for(const c of COMEDY.crowd)c.g.position.y=Math.max(0,c.g.position.y-dt*.6);const J=COMIC.jokes[COMIC.i];
 if(COMIC.ph==='setup'){cmHud(`<div style="font-size:12px;color:#aaa">JOKE ${COMIC.i+1}/5 · laughs ${COMIC.score}</div>“${esc(J[0])}”`);if(COMIC.t<=0){COMIC.ph='beat';COMIC.t=1.6;COMIC.w0=rand(.35,.72);COMIC.hit=null;}}
 else if(COMIC.ph==='beat'){const m=1-COMIC.t/1.6;cmHud(`<div style="font-size:12px;color:#aaa">HONK THE PUNCHLINE ON THE BEAT</div><div style="position:relative;width:300px;height:16px;margin:6px auto 0;background:#333;border-radius:8px"><div style="position:absolute;left:${COMIC.w0*100}%;width:16%;top:0;bottom:0;background:#27ae60;border-radius:8px"></div><div style="position:absolute;left:calc(${m*100}% - 3px);width:6px;top:-4px;bottom:-4px;background:#fff;border-radius:3px"></div></div>`);if(COMIC.t<=0){COMIC.hit=false;COMIC.ph='react';COMIC.t=1.3;COMIC.silent=true;}}
 else if(COMIC.ph==='react'){cmHud(`“${esc(J[1])}” <div style="font-size:13px;margin-top:4px;color:${COMIC.hit?'#7ed97e':'#e0484b'}">${COMIC.hit?pick(['BIG LAUGH.','The raccoon snorts. That counts.','Applause. Real applause.']):COMIC.silent?'Crickets. An actual cricket. In the back.':pick(['Groan.','Wrong beat. Someone coughs.','A possum boos. Politely.'])}</div>`);if(COMIC.t<=0){COMIC.silent=false;COMIC.i++;if(COMIC.i>=5)cmEnd();else{COMIC.ph='setup';COMIC.t=2.4;}}}}
function cmEnd(){COMIC.on=false;cmHud(null);const s=COMIC.score;if(s>(SAVE.shops.cmBest||0))SAVE.shops.cmBest=s;persist();const pay=s*6+(s===5?30:0);if(pay)addCash(pay,`Open mic: ${s}/5 laughs, plus tips`);skXP('charm',s);qev('comedy',{s});
 sayText(MARTY,s===5?'A PERFECT SET. From a GOOSE.':s>=3?'Not bad. Come back next week.':'We’ve all been there. Not like that, though.',true);toast(`<em>Open mic: ${s}/5.</em>${s===5?'Standing ovation. The skunk is crying.':s>=3?'Solid set.':'Tough room.'}`);}
function cmHud(html){let e=$('cmhud');if(!html){if(e)e.style.display='none';return;}if(!e){e=document.createElement('div');e.id='cmhud';e.style.cssText='position:fixed;left:50%;top:116px;transform:translateX(-50%);padding:10px 18px;border-radius:12px;background:rgba(18,20,26,.88);color:#fff;font:700 16px Inter,Arial;text-align:center;max-width:460px;z-index:40';document.body.appendChild(e);}e.style.display='block';e.innerHTML=html;}

// ===== glue =====
function bizNear(){if(INSIDE){for(const o of BIZOWN)if(o.I===INSIDE&&dist(o.pos,goose.pos)<3)return o;return null;}if(DRV.car)return null;for(const o of BIZOWN)if(!o.I&&dist(o.pos,goose.pos)<(o.cart?2.4:3))return o;return null;}
function bizTalkAny(){if(INSIDE===CASINO&&!COMIC.on){for(const s of CASINO.slots)if(Math.hypot(goose.pos.x-s.x,goose.pos.z-s.z)<1.4){slotSpin();return true;}}
 if(INSIDE===TAVERN&&Math.hypot(goose.pos.x-TAVERN.board.x,goose.pos.z-TAVERN.board.z)<3.2&&!DARTS.on&&!TAVERN.foe){showDlg('Dartboard','A dartboard with a picture of the Mayor taped over it. Then someone took the Mayor off. Then put him back.',[bizBuy('Play darts (3 darts)',2,'Murphy',()=>setTimeout(dartsStart,80))]);return true;}
 const o=bizNear();if(!o)return false;if(o.cart)cartTalk(o.cart);else if(o===RHONDA)modTalk();else bizTalk(o);return true;}
function bizClick(){if(DARTS.on)return dartThrow();if(COMIC.on)return true;return cartPeck();}
function bizPrompt(){if(TAVERN.foe)return 'BAR FIGHT! <span class="kbd">Click</span> peck · <span class="kbd">C</span> block · <span class="kbd">F</span> hiss';if(DARTS.on)return '<span class="kbd">Click</span> Throw · hold <span class="kbd">C</span> to steady';if(COMIC.on)return 'Honk the punchline on the beat';
 if(INSIDE===CASINO)for(const s of CASINO.slots)if(Math.hypot(goose.pos.x-s.x,goose.pos.z-s.z)<1.4)return '<span class="kbd">T</span> Play the slots ($5)';
 if(INSIDE===TAVERN&&Math.hypot(goose.pos.x-TAVERN.board.x,goose.pos.z-TAVERN.board.z)<3.2)return '<span class="kbd">T</span> Play darts ($2)';
 if(!INSIDE&&DRV.car){const c=DRV.car;if(c.pos.x>MODB.x0-3&&c.pos.x<MODB.x1+3&&c.pos.z>MODB.z0-3&&c.pos.z<MODB.z1+4)return 'Pull into the bay and stop (or press <span class="kbd">T</span>). Rhonda fixes, paints and tunes.';return null;}
 const o=bizNear();if(o){const qs=questsFor(o.id);const cq=courierFor(o);const st=cq?' (deliver it!)':qs.some(q=>qState(q)==='ready')?' (quest done!)':qs.some(q=>qState(q)==='avail')?' (has a job)':'';return `<span class="kbd">T</span> Talk to ${esc(o.name)}${st}`;}
 if(!INSIDE){const nd=nearDoorOf();if(nd&&nd[1]==='door'&&nd[0].kind==='biz'){const I=nd[0];return bizOpen(I)?esc(I.name):`${esc(I.name)} is closed. Open ${fmtH(I.hours[0])} – ${fmtH(I.hours[1])}.`;}}return null;}
function bizDoor(I){if(bizOpen(I))enterInterior(I,'door');else if(G.t>(I.tipT||0)){I.tipT=G.t+15;toast(`<em>${esc(I.name)}: closed.</em>Open ${fmtH(I.hours[0])} – ${fmtH(I.hours[1])}.`);}}
function bizUpdate(dt){cartsUpdate(dt);modUpdate(dt);dartsUpdate(dt);cmUpdate(dt);tavernUpdate(dt);
 if(INSIDE)for(const o of BIZOWN)if(o.I===INSIDE){o.sayCD-=dt;const gd=dist(o.pos,goose.pos);if(gd<4)o.rot+=clamp(angD(o.rot,Math.atan2(goose.pos.x-o.pos.x,goose.pos.z-o.pos.z)),-3*dt,3*dt);o.h.g.rotation.y=o.rot;animHuman(o.h,dt,'idle',0,G.t);}
 if(INSIDE===DONUT)for(const h of DONUT.cops)animHuman(h,dt,'sit',0,G.t);}
function courierInit(){}

// ===== quests =====
QUESTS.push(
 {id:'bz_b1',g:'bern',t:'The Wake',a:'Murphy at the tavern ordered a rum cake. For a wake. Or a birthday. He was vague, and then he cried. Carry it over. Don’t eat it.',d:'He cried again. Good crying, I think. Here’s your cut.',type:'courier',p:{to:'murphy',kind:'cake',name:'Bernadette’s rum cake'},r:20},
 {id:'bz_b2',g:'bern',t:'Pigeon Problem',a:'The pigeons out back have unionized. Go honk at the wildlife until a dozen of them reconsider their position.',d:'They’ve dispersed. The union is in shambles. I feel terrible. Here.',type:'scare',p:{n:12},r:25,req:'bz_b1'},
 {id:'bz_b3',g:'bern',t:'Bread Wars',a:'Those food carts sell pretzels and tortillas. That’s bread that made bad choices. Knock over two carts. I don’t want to know which.',d:'I heard. Everyone heard. Have a croissant. Have money.',type:'ev',p:{ev:'cartknock',n:2},r:40,req:'bz_b2'},
 {id:'bz_d1',g:'donna',t:'Coffee Run',a:'Rhonda at the mod shop on the south road takes her coffee black, hot and delivered by a bird. Today that’s you.',d:'She texted me a thumbs up. Rhonda doesn’t text. Here.',type:'courier',p:{to:'rhonda',kind:'coffee',name:'Rhonda’s large black coffee'},r:15},
 {id:'bz_d2',g:'donna',t:'Regulars',a:'Officers Dan and Reyes haven’t been in all week. Go honk at them. Remind them we exist. Gently.',d:'They came in! Startled, but they came in. Bought six crullers.',type:'honkat',p:{who:['dan','reyes'],n:2},r:30,req:'bz_d1'},
 {id:'bz_d3',g:'donna',t:'Box Drop',a:'Buy a box of donuts and leave it on the police station steps. Anonymous. Like a guardian angel with sprinkles.',d:'They think it was the Mayor. Let them. Here’s your cut.',type:'dropAt',p:{kinds:['donuts'],n:1,x:107,z:-34.5,r:6},r:35,req:'bz_d2'},
 {id:'bz_m1',g:'murphy',t:'Last Call',a:'Someone has to throw the first punch tonight and it isn’t going to be me. Bad shoulder. Start a bar fight. Win it.',d:'Beautiful. Nothing broken. Well. Something broken. Not the mirror.',type:'ev',p:{ev:'barfight'},r:30},
 {id:'bz_m2',g:'murphy',t:'Bullseye',a:'Nobody’s scored eighty on that board in one round since 1987. It was me. Your turn. Hold C to steady.',d:'Eighty. On a Tuesday. By a goose. I need to sit down.',type:'ev',p:{ev:'darts',min:80},r:30},
 {id:'bz_m3',g:'murphy',t:'Clean Towels',a:'Take my bar towels to Mr. Park at Suds City. Don’t smell them. Don’t ask about the stain.',d:'Park says they’re the worst towels he’s ever seen. He sounded thrilled.',type:'courier',p:{to:'park',kind:'basket',name:'Murphy’s bar towels'},r:20,req:'bz_m1'},
 {id:'bz_m4',g:'murphy',t:'Competition',a:'T-Bone says nobody in this town is funny. Go up at the Honk Hole open mic and get three laughs. I just want him to stop saying it.',d:'Three laughs. T-Bone has gone quiet. Best night of my life.',type:'ev',p:{ev:'comedy',min:3},r:45,req:'bz_m2'},
 {id:'bz_r1',g:'rhonda',t:'Parts Run',a:'I lost my nine-sixteenths wrench. Bring me a wrench. Any wrench. The hardware store, the junkyard, your neighbor.',d:'That’s a thirteen-millimeter. I’ll make it work. I make everything work.',type:'bring',p:{kinds:['wrench'],n:1},r:25},
 {id:'bz_r2',g:'rhonda',t:'Burn Rubber',a:'Want to see what a car can do? Drift for three seconds straight. Handbrake is Space. I’m legally required to say don’t.',d:'Three seconds. Smoke everywhere. I didn’t see anything. Here.',type:'drift',p:{t:3},r:30,req:'bz_r1'},
 {id:'bz_r3',g:'rhonda',t:'Overflow',a:'Dmitri at the junkyard and I trade favors. Sell him a car. Any car. I didn’t say “stolen.” I said “a car.”',d:'Dmitri says thanks. He said it in a way that worried me. Here.',type:'chop',p:{n:1},r:50,req:'bz_r2'},
 {id:'bz_c1',g:'luckylou',t:'Beginner’s Luck',a:'Win one hand of blackjack at my table. I want to see if a goose counts cards. I want to see if a goose counts.',d:'You won. I’ll be watching you. Mostly your wings.',type:'ev',p:{ev:'blackjack'},r:20},
 {id:'bz_c2',g:'luckylou',t:'Collateral',a:'High rollers bring collateral. Bring me a gold bar and the back room is yours. Vic keeps one in his safe and never locks it. You didn’t hear that from me.',d:'Solid gold. Welcome to the back room. $250 a hand. Try not to cry on the felt.',type:'bring',p:{kinds:['goldbar'],n:1},r:60,req:'bz_c1'},
 {id:'bz_c3',g:'luckylou',t:'The Ringer',a:'I’ve got money on the Feather Club. Win a fight there against Big Lenore or tougher. I handle the betting. You handle the hitting.',d:'Paid out at eleven to one. You’re my favorite investment. Don’t tell my other investments.',type:'ev',p:{ev:'clubwin',min:2},r:100,req:'bz_c2'},
 {id:'bz_p1',g:'quack',t:'Prescription Pickup',a:'Bernadette at the bakery needs her back pills. They’re in this bag. Don’t open it. It’s ibuprofen, but it’s private ibuprofen.',d:'Delivered with no questions asked. HIPAA-compliant goose.',type:'courier',p:{to:'bern',kind:'paper',name:'Bernadette’s prescription bag'},r:15},
 {id:'bz_p2',g:'quack',t:'Clinical Trial',a:'I’m running a study on how much punishment a goose can take. Take sixty points of damage. Any way you like. Then come back. For science.',d:'Sixty points. Remarkable. You should be dead. I’m writing a paper.',type:'ev',p:{ev:'hurt',sum:true,n:60},r:40,req:'bz_p1'},
 {id:'bz_p3',g:'quack',t:'Sample Collection',a:'I need a bottle of the hot sauce from the market for a… medical… thing. Do not taste it. It is a controlled substance in two states.',d:'Thank you. For the paper. Not for my eggs.',type:'bring',p:{kinds:['hotsauce'],n:1},r:25,req:'bz_p2'},
 {id:'bz_k1',g:'park',t:'Fresh Towels',a:'Jade at Plume & Ink needs her salon towels. I folded them. They are the best thing I made this week. Carry them carefully.',d:'She said they were folded perfectly. I know. I know.',type:'courier',p:{to:'jade',kind:'basket',name:'Mr. Park’s folded towels'},r:15},
 {id:'bz_k2',g:'park',t:'Illegal Dumping',a:'People keep dumping trash at my door. Find three trash cans in town and knock them over. Send a message. The message is chaos.',d:'Message received. By everyone. Here.',type:'tip',p:{n:3},r:20,req:'bz_k1'},
 {id:'bz_k3',g:'park',t:'Spin Cycle',a:'The pond is the original washing machine. Go soak in it for ten seconds. You smell like a tavern.',d:'Better. You smell like a pond now. That’s your natural scent.',type:'swim',p:{t:10},r:15,req:'bz_k2'},
 {id:'bz_j1',g:'jade',t:'New Look',a:'Every goose is white or grey. Boring. Get a dye job here. Any color. I need a portfolio.',d:'Stunning. I took fourteen pictures. Here’s a model fee.',type:'ev',p:{ev:'dye'},r:30},
 {id:'bz_j2',g:'jade',t:'Muse',a:'I need inspiration. A pink lawn flamingo. Somebody’s yard has one. Liberate it.',d:'She’s perfect. I’m calling her Inspiration. Not Flamingo. Inspiration.',type:'bring',p:{kinds:['flamingo'],n:1},r:30,req:'bz_j1'},
 {id:'bz_j3',g:'jade',t:'Walking Billboard',a:'Go make eight shots at the basketball court with your new look. People will ask where you got it. Tell them Plume & Ink.',d:'Three people came in asking for “the goose.” I said I don’t do geese. I do one goose.',type:'ev',p:{ev:'bb',min:8},r:35,req:'bz_j2'},
 {id:'bz_e1',g:'esteban',t:'Queso Emergency',a:'I’m out of cheese. The market has cheese. You have a mouth. Go.',d:'Cheese. Beautiful cheese. You saved the queso.',type:'bring',p:{kinds:['cheese'],n:1},r:15},
 {id:'bz_e2',g:'esteban',t:'Catering',a:'Marty at the Honk Hole ordered a burrito for before his set. Extra hot. Deliver it.',d:'He says it’s the funniest thing on the menu. I don’t know what that means. Here.',type:'courier',p:{to:'marty',kind:'burrito',name:'Marty’s burrito (extra hot)'},r:20,req:'bz_e1'},
 {id:'bz_e3',g:'esteban',t:'Turf War',a:'Ruthie parked her hot dog cart on MY sidewalk. Tip it over. Respectfully.',d:'I heard the crash from here. I feel bad. I feel good. I feel both.',type:'ev',p:{ev:'cartknock',id:'ruthie'},r:30,req:'bz_e2'},
 {id:'bz_u1',g:'ruthie',t:'Taste Test',a:'Donna at the donut shop says donuts beat hot dogs. Take her this dog. Watch her face.',d:'She ate the whole thing? In front of the cops? I WIN.',type:'courier',p:{to:'donna',kind:'hotdog',name:'Ruthie’s Famous Dog'},r:15},
 {id:'bz_u2',g:'ruthie',t:'Payback',a:'Esteban told everyone my dogs are boiled. They ARE boiled. That’s not the POINT. Tip his cart.',d:'Tacos on the sidewalk. Justice is a dish served boiled.',type:'ev',p:{ev:'cartknock',id:'esteban'},r:30,req:'bz_u1'},
 {id:'bz_o1',g:'marty',t:'Tough Room',a:'Open mic tonight, 7 PM to 1 AM. Get two laughs. Two. My mother got two once. She was heckling.',d:'Two laughs! You’re funnier than my mother. Don’t tell her.',type:'ev',p:{ev:'comedy',min:2},r:25},
 {id:'bz_o2',g:'marty',t:'Material',a:'Comedy is observation. Go honk at Linda from the HOA and Gary from the neighborhood watch. Observe them. Write it down. You can’t write.',d:'Linda filed a complaint about you with the HOA. That’s a bit. That’s a whole bit.',type:'honkat',p:{who:['barbara','gary'],n:2},r:30,req:'bz_o1'},
 {id:'bz_o3',g:'marty',t:'Headliner',a:'Five for five. A perfect set. Do that and you headline Saturday. We don’t have Saturdays. We have a Tuesday that runs long.',d:'A perfect set. I’m putting your name on the sign. Well. “GOOSE.”',type:'ev',p:{ev:'comedy',min:5},r:60,req:'bz_o2'});
for(const q of QUESTS)if(q.id.startsWith('bz_'))(QBY[q.g]=QBY[q.g]||[]).push(q);


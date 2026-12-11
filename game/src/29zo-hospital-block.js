/* ---------- Westhaven General and the quartered Animal Control block (12-11) ----------
   The buildings themselves are put up in 02-buildings.js (before the scenery pass, so no trees grow through them).
   Here: their insides and the people behind the counters, parked cars, and the pool gates (03) swinging shut behind you. */
const HOSPI=interior('hospital',{name:'Westhaven General',kind:'biz',hours:[0,24],door:{x:30.6,z:-87},out:{x:32.2,z:-87,h:Math.PI/2},
 hello:'Waiting room. Everyone here is an animal and everyone has been waiting a long time. Nurse Ines is at the desk (T).'});
const PETSUP=interior('petsupply',{name:'Pawsitive Pet Supply',kind:'biz',hours:[9,19],door:{x:-17,z:110.6},out:{x:-17,z:112.2,h:0},
 hello:'It smells like cedar shavings. A parrot on a perch is judging you, specifically. Gloria is at the counter (T).'});
const TAXO=interior('taxoffice',{name:'Westhaven Tax & Notary',kind:'biz',hours:[9,17],door:{x:-43,z:82.4},out:{x:-43,z:80.8,h:Math.PI},
 hello:'Two desks, a fern, a calendar that says APRIL in every month. Marge is at the front desk (T).'});
const THRIFT=interior('thrift',{name:'Twice Owned Thrift',kind:'biz',hours:[10,18],door:{x:-17,z:82.4},out:{x:-17,z:80.8,h:Math.PI},
 hello:'Racks of other people’s sweaters. A lamp shaped like a fish. Barb is at the register (T).'});
Object.assign(ROBPAY,{hospital:[30,90],petsupply:[15,45],taxoffice:[25,80],thrift:[8,30]});
Object.assign(ROBNAME,{hospital:'the hospital gift shop',petsupply:'Pawsitive Pet Supply',taxoffice:'Westhaven Tax & Notary',thrift:'Twice Owned Thrift'});

/* ---- the hospital: waiting room, triage desk, a vending machine, a TV nobody chose the channel for ---- */
{const I=bizRoom(HOSPI,14,12,0xdfe8ea,0xcfd6d4),g=I.bg;const seat=M(0x2f6a8a,{roughness:.6}),steel=M(0xa8b0b8,{metalness:.6,roughness:.4});
 box(13.6,.02,11.6,M(0xd8dedc,{roughness:.5}),I.X(0),.06,I.Z(0),g,false);
 bizCounter(I,0,-3.4,4.4,0xf4f4f0);box(4.4,.5,.06,M(0x1f4a7a),I.X(0),.7,I.Z(-3.04),g,false);
 wallSign(I,'TRIAGE · PLEASE TAKE A NUMBER','#1f4a7a','#ffffff',0,-5.85,5,2.5);
 for(const r of [0,1,2])for(let c=0;c<6;c++){const x=-4.6+c*.8+(c>2?1.4:0),z=.6+r*1.5;box(.6,.42,.55,seat,I.X(x),.3,I.Z(z),g);box(.6,.55,.08,seat,I.X(x),.72,I.Z(z+.27),g);}
 for(const r of [0,1,2]){addCol(I.X(-4.95),I.X(-2.65),I.Z(.3+r*1.5),I.Z(.95+r*1.5),.55);addCol(I.X(-1.25),I.X(1.05),I.Z(.3+r*1.5),I.Z(.95+r*1.5),.55);}
 box(1,1.9,.8,M(0xc0201e,{roughness:.4}),I.X(6.3),.95,I.Z(1.5),g);box(.06,1.3,.6,sharedWin,I.X(5.78),1.15,I.Z(1.5),g,false);addCol(I.X(5.8),I.X(6.8),I.Z(1.1),I.Z(1.9),1.9);
 box(1.6,.95,.08,M(0x111111),I.X(-6.9),2.1,I.Z(-1),g).rotation.y=Math.PI/2;
 cyl(.08,.1,.9,steel,I.X(2.6),.45,I.Z(-2.6),g,8);box(.3,.3,.2,M(0xc0201e),I.X(2.6),1,I.Z(-2.6),g);
 for(const [x,z] of [[-6.3,-4.6],[6.3,-4.6]]){cyl(.25,.2,.5,M(0x8a6a4a),I.X(x),.25,I.Z(z),g,10);sph(.45,M(0x3f7a3a),I.X(x),.85,I.Z(z),g,8,6);}
 for(const [x,z] of [[-4.6,.6],[-1.4,2.1],[.2,3.6],[-3.8,3.6],[0,.6]]){if(hrand(x*5,z*3,2)<.2)continue;const c=seatCritter(pick(['raccoon','possum','squirrel','duck','rabbit','skunk']),I,x,z,Math.PI,.62);c.g.position.y=.42;}
 mergeStatic(g);}
const INES=bizOwner('ines','Nurse Ines','Nurse Ines · Westhaven General',{skin:0xb98a68,shirt:0x6fa8c8,pants:0x6fa8c8,hair:0x2a1a12,bun:true},HOSPI,0,-4.2,Math.PI);
INES.menu=()=>{const o=[];const hurt=HP.v<100;
 o.push(bizBuy(hurt?'Get looked at':'Get looked at (you’re fine)',30,'Nurse Ines',()=>{healGoose(100);buff('rested',300,true);
  toast(hurt?'<em>Patched up.</em>A doctor looked at you for four minutes and said “huh.” You feel much better.':'<em>Examined.</em>Nothing is wrong with you. They have written “GOOSE?” on your chart.');}));
 o.push(['Take a number',()=>{G.hospN=(G.hospN||40)+1;toast(`<em>Number ${G.hospN}.</em>Now serving: 6.`);}]);
 o.push(bizBuy('Cafeteria soup (tepid)',3,'Nurse Ines',()=>spawnFood('soup','Cafeteria soup (tepid)')));
 o.push(bizBuy('A get-well card from the gift shop',2,'Nurse Ines',()=>spawnFood('paper','A get-well card (“SORRY ABOUT YOUR EVERYTHING”)')));
 o.push(['Rob the gift shop register',()=>robStore('hospital',INES)]);
 return [o,pick(['“Name? … Goose. Insurance? … Goose. Okay.”','“The wait is about two hours. It has been about two hours since 1998.”','“Please don’t honk in the waiting room. The raccoon is sleeping.”'])];};

/* ---- Pawsitive Pet Supply ---- */
{const I=bizRoom(PETSUP,10,8,0xe6f2ee,0xd8cbb4),g=I.bg;bizCounter(I,2.6,-2.2,3,0x2a8a7a);
 const shelf=M(0xe8e3d8,{roughness:.7});for(const x of [-3.8,-1.6]){box(1.6,1.8,.5,shelf,I.X(x),.9,I.Z(.4),g);addCol(I.X(x)-.8,I.X(x)+.8,I.Z(.15),I.Z(.65),1.8);
  for(let i=0;i<8;i++)box(.3,.38,.2,M(pick([0xc8a060,0x8a6a3a,0x3a8a5a,0xc0392b,0xf2c230])),I.X(x-.6+(i%4)*.4),.4+Math.floor(i/4)*.7,I.Z(.15),g);}
 for(let i=0;i<3;i++){box(1,.6,.5,M(0x6fd3ff,{transparent:true,opacity:.45,roughness:.1}),I.X(-3.8+i*1.2),1.5,I.Z(-3.6),g,false);box(1.02,.06,.52,M(0x222222),I.X(-3.8+i*1.2),1.18,I.Z(-3.6),g);sph(.06,M(0xf29a3a),I.X(-3.9+i*1.2),1.5,I.Z(-3.6),g,6,4);}
 box(3.6,1.1,.6,M(0x8a6a4a),I.X(-2.6),.55,I.Z(-3.6),g);addCol(I.X(-4.4),I.X(-.8),I.Z(-3.9),I.Z(-3.3),1.1);
 cyl(.08,.08,1.6,M(0xc8a878),I.X(4),.8,I.Z(2.4),g,8);box(.7,.08,.7,M(0xb8b0a0),I.X(4),1.6,I.Z(2.4),g);box(.6,.08,.6,M(0xb8b0a0),I.X(4),.8,I.Z(2.4),g);
 wallSign(I,'ADOPTION BOARD · ALL OF THEM ARE GOOD','#2a8a7a','#ffffff',-2.6,-3.95,3.6,2.5);
 seatCritter('parrot',I,4,2.4,-.6,.8).g.position.y=1.66;mergeStatic(g);}
const GLORIA=bizOwner('gloria','Gloria','Gloria · Pawsitive Pet Supply',{skin:0xe8c4a8,shirt:0x2a8a7a,pants:0x3a3a4a,hair:0xb85a2a,glasses:0x3a3a3a},PETSUP,2.6,-2.9,Math.PI);
GLORIA.menu=()=>{const o=[];
 o.push(bizBuy('Birdseed (premium, “for finches”)',3,'Gloria',()=>spawnFood('bread','Birdseed (premium, for finches)')));
 o.push(bizBuy('A squeaky rubber duck',2,'Gloria',()=>spawnFood('rubberduck','Squeaky rubber duck')));
 o.push(bizBuy('A goldfish in a bag',6,'Gloria',()=>spawnFood('goldfish','A goldfish in a bag')));
 o.push(['Look at the adoption board',()=>setTimeout(()=>showDlg('The adoption board','BISCUIT · beagle · “likes everyone”\nMR. WHISKERS · cat · “likes no one”\nKEVIN · iguana · “has been here since 2019”\nGOOSE · goose · (this one is a drawing of you, in crayon. Someone has written “NO” under it.)',[]),60)]);
 o.push(['Rob the register',()=>robStore('petsupply',GLORIA)]);
 return [o,pick(['“We share a wall with Animal Control. It is a very thin wall.”','“Are you a customer or are you stock? I have to ask.”','“The birdseed is for finches. I can’t stop you. I want it on the record.”'])];};

/* ---- Westhaven Tax & Notary ---- */
{const I=bizRoom(TAXO,10,8,0xeee8da,0x8a6a4a),g=I.bg;const wood=M(0x6a4a32,{roughness:.6});
 bizCounter(I,0,-1.2,3.2,0x6a4a32);
 for(const x of [-3,3]){box(1.6,.75,.8,wood,I.X(x),.38,I.Z(-3),g);box(.5,.35,.05,M(0x222222),I.X(x),.95,I.Z(-3.1),g);addCol(I.X(x)-.8,I.X(x)+.8,I.Z(-3.4),I.Z(-2.6),.8);}
 for(let i=0;i<3;i++){box(.5,1.3,.6,M(0x8a9096,{metalness:.4,roughness:.5}),I.X(4.4),.65,I.Z(-.8+i*.62),g);}addCol(I.X(4.1),I.X(4.7),I.Z(-1.1),I.Z(.9),1.3);
 cyl(.22,.18,.45,M(0xb05a3a),I.X(-4.3),.22,I.Z(2.8),g,10);for(let i=0;i<7;i++){const l=box(.08,.7,.02,M(0x3f7a3a),I.X(-4.3),.75,I.Z(2.8),g);l.rotation.set(rand(-.6,.6),i,rand(-.6,.6));}
 wallSign(I,'APRIL','#f4f1ea','#a8892c',-2.6,-3.95,1.6,2.2);wallSign(I,'WE CANNOT HELP WITH BREAD-BASED INCOME','#1f3a2a','#f4f1ea',2,-3.95,3.6,2.6);
 mergeStatic(g);}
const MARGE=bizOwner('marge','Marge','Marge · Westhaven Tax & Notary',{skin:0xe2b896,shirt:0xc8c0e0,jacket:0x3a3a5a,pants:0x3a3a5a,hair:0xd0ccc4,bun:true,glasses:0x8a6a3a},TAXO,0,-1.9,Math.PI);
MARGE.menu=()=>{const o=[];
 if(SAVE.taxDay!==G.day)o.push(bizBuy('Do my taxes',15,'Marge',()=>{SAVE.taxDay=G.day;const r=Math.round(rand(5,45));addCash(r,'',true);persist();
  toast(`<em>Refund: $${r}.</em>Marge listed you as a dependent of yourself. She says it’s legal in this county, for geese.`);}));
 else o.push(['Do my taxes',()=>setTimeout(()=>showDlg('Marge · Westhaven Tax & Notary','“I did them this morning. You can only do your taxes once a day. That’s not the law. That’s me.”',[]),60)]);
 o.push(bizBuy('Notarize something',5,'Marge',()=>toast('<em>Stamped.</em>It is now officially whatever it was before.')));
 o.push(['Rob the place',()=>robStore('taxoffice',MARGE)]);
 return [o,pick(['“Do you have your receipts? … Those are leaves.”','“Occupation? I’m going to put ‘self-employed’.”','“Sit. Not on the desk. Not on the — fine.”'])];};

/* ---- Twice Owned Thrift ---- */
{const I=bizRoom(THRIFT,12,9,0xf2e6d4,0xa88a6a),g=I.bg;bizCounter(I,3.4,-2.6,2.6,0x7a3a6a);
 const rail=M(0x9aa0a6,{metalness:.6,roughness:.4});
 for(const [x,z] of [[-3.6,0],[-3.6,2.4],[0,1.2]]){for(const sx of [-.9,.9])cyl(.03,.03,1.5,rail,I.X(x+sx),.75,I.Z(z),g,6);const r=cyl(.025,.025,1.9,rail,I.X(x),1.5,I.Z(z),g,6);r.rotation.z=Math.PI/2;
  for(let i=0;i<9;i++)box(.05,.8,.45,M(pick([0x7a3a6a,0x3a6a8a,0xc8a060,0x8a3a2a,0x3a7a4a,0xe8e0d0,0x2a2a2a])),I.X(x-.8+i*.2),1.05,I.Z(z),g);addCol(I.X(x-1),I.X(x+1),I.Z(z-.3),I.Z(z+.3),1.5);}
 box(2,.5,.9,M(0x7a5a4a),I.X(-3.4),.25,I.Z(-3.4),g);box(2,.5,.2,M(0x7a5a4a),I.X(-3.4),.7,I.Z(-3.8),g);addCol(I.X(-4.4),I.X(-2.4),I.Z(-3.9),I.Z(-2.9),.75);
 {const l=cyl(.05,.08,1.2,M(0xd8a830,{metalness:.4}),I.X(-1),.6,I.Z(-3.6),g,8);const sh=mesh(new THREE.ConeGeometry(.35,.4,6,1,true),M(0xf29a3a,{side:THREE.DoubleSide}),I.X(-1),1.35,I.Z(-3.6),g);}
 {const m=new THREE.Group();m.position.set(I.X(5),0,I.Z(2));g.add(m);cyl(.04,.04,1.1,rail,0,.55,0,m,6);sph(.18,M(0xe8dcc8),0,1.75,0,m,10,8);cyl(.22,.16,.6,M(0x3a6a8a),0,1.35,0,m,10);}
 wallSign(I,'ALL SALES FINAL · ALL SALES FINAL','#7a3a6a','#ffe9c8',0,-4.45,4.4,2.6);mergeStatic(g);}
const BARB=bizOwner('barb','Barb','Barb · Twice Owned Thrift',{skin:0xd8a880,shirt:0xf29a3a,pants:0x4a3a5a,hair:0x8a8a8a,glasses:0xb85a7a},THRIFT,3.4,-3.3,Math.PI);
const THRIFTBAG=[['mug','A mug (WORLD’S OKAYEST DAD)'],['trophy','A trophy (3RD PLACE, “EFFORT”)'],['painting','A painting of a different, worse goose'],['toaster','A toaster (one slot works)'],['gnome','A garden gnome with a chip in its hat'],['flamingo','A plastic flamingo, sun-faded to beige'],['umbrella','An umbrella that opens on its own'],['notebook','Someone’s diary (1987, mostly about a dog)'],['hat','A hat that smells like a basement']];
BARB.menu=()=>{const o=[];
 o.push(bizBuy('A mystery bag',5,'Barb',()=>{const [k,n]=pick(THRIFTBAG);spawnFood(k,n);toast(`<em>Mystery bag.</em>${esc(n)}. No refunds.`);}));
 o.push(['Ask about the fish lamp',()=>setTimeout(()=>showDlg('Barb · Twice Owned Thrift','“Not for sale. It came in with a box of records in 1991 and it has been on ever since. We don’t know where the plug is.”',[]),60)]);
 o.push(['Rob the register',()=>robStore('thrift',BARB)]);
 return [o,pick(['“Everything here belonged to somebody. Now it belongs to nobody. That’s the business.”','“If you see something you like, that’s a first.”','“Mind the mannequin. Her name is Deborah.”'])];};

/* ---- cars in the hospital car park, an ambulance under the canopy ---- */
{const [lx0,lx1]=HOSP.lot;for(const [x,z,hd,t,c] of [[lx0+2.6,-97.85,Math.PI/2,'sedan',0x8a9aa8],[lx0+2.6,-81.65,Math.PI/2,'suv',0x2c3e50],[lx1-2.6,-105.95,-Math.PI/2,'sedan',0xc0392b],[lx1-2.6,-89.75,-Math.PI/2,'pickup',0xe8e4dc]])addParked(x,z,hd,t,c);
 addParked(21,HOSP.z0-3,Math.PI/2,'ambulance',0,{label:'an ambulance'});}

/* ---- pool gates (03): they swing out as you come through and close themselves behind you (that's the code) ---- */
DET.tick.push(dt=>{if(INSIDE||G.prison)return;for(const P of POOLGATES){const d=Math.hypot(goose.pos.x-P.x,goose.pos.z-P.z),open=d<1.4;
  const t=open?1.25:0,was=P.a;P.a+=(t-P.a)*Math.min(1,dt*(open?6:2.5));if(was>.05&&P.a<=.05&&!open){P.a=0;if(d<14)sTone(V(P.x,.8,P.z),900,700,.04,'square',.05);}P.g.rotation.y=-P.fz*P.a;}});

/* ---------- Southgate and the east side (12-12) ----------
   The town grew: south past the outer road (Larkspur Avenue z180, Thistle Lane z240, the Southgate shops, Larkspur Park)
   and east onto Holloway Dairy's old ground (Pasture Lane z128, the z75 street run through). The dairy moved 120 m south
   (DAIRY_DZ). Streets and houses are in 01/02 (RSEG, SG.shops); here are the insides of the enterable shops, the people
   behind the counters, the residents' errands, and map icons. Every shop here can be robbed, because everything can. */
const SG_IN={};
{const D=(id,f,dx)=>{const s=SG.shops[id];const cx=dx!=null?dx:(s.x0+s.x1)/2;if(f==='s')return {door:{x:cx,z:s.z1+.6},out:{x:cx,z:s.z1+2.2,h:0}};return {door:{x:cx,z:s.z0-.6},out:{x:cx,z:s.z0-2.2,h:Math.PI}};};
 const mk=(id,name,hours,f,hello)=>SG_IN[id]=interior('sg_'+id,Object.assign({name,kind:'biz',hours,hello},D(id,f)));
 mk('bowl','Bowl-O-Rama',[11,24],'n','Eight lanes, six of them working. The pins are louder than you expected. Earl is at the shoe counter (T).');
 mk('pizza','Fiore’s Pizza',[11,22],'s','A brick oven, a photo of somebody’s grandmother, a sign that says NO HALF-AND-HALF. Gina is at the counter (T).');
 mk('clip','The Clip Joint',[9,18],'s','Two chairs, one barber, a radio playing the ballgame from 1986. Darnell is sweeping (T).');
 mk('books','Books & Crannies',[10,19],'s','It smells like old paper and older cat. Prudence is behind a stack of books taller than she is (T).');
 mk('records','Second Spin Records',[12,21],'s','Crates of vinyl, a turntable, a man who has opinions about all of it. Moss is at the counter (T).');
 mk('wok','Golden Wok',[11,22],'n','A lucky cat waving at nobody, a fish tank, a menu with 214 items. Mei is at the counter (T).');
 mk('diner','Lucille’s 24-Hour Diner',[0,24],'s','Red booths, a pie case, a coffee pot that has never once been empty. Lucille is behind the counter (T).');
 mk('feed','Tri-County Feed & Seed',[7,18],'n','Sacks of feed stacked to the rafters. A barn cat asleep on the scale. Verna is at the register (T).');
 mk('video','Video Vault',[12,23],'n','Shelves of tapes. A NEW RELEASES wall that has not been new since 1997. Gus is rewinding something (T).');
 mk('motel','Sleepy Pines Motel',[0,24],'n','A front desk, a bell, a rack of brochures for places that closed. Dee is at the desk (T).');}
Object.assign(ROBPAY,{sg_bowl:[20,60],sg_pizza:[15,45],sg_clip:[10,35],sg_books:[5,25],sg_records:[10,40],sg_wok:[15,45],sg_diner:[20,55],sg_feed:[15,50],sg_video:[5,20],sg_motel:[25,70]});
Object.assign(ROBNAME,{sg_bowl:'Bowl-O-Rama',sg_pizza:'Fiore’s Pizza',sg_clip:'The Clip Joint',sg_books:'Books & Crannies',sg_records:'Second Spin Records',sg_wok:'Golden Wok',sg_diner:'Lucille’s',sg_feed:'Tri-County Feed & Seed',sg_video:'Video Vault',sg_motel:'Sleepy Pines Motel'});
Object.assign(BUFFN,{groomed:'Freshly trimmed',wellread:'Well read',grooving:'In the groove'});
Object.assign(BUFFTX,{groomed:'Every feather where it belongs. People are nicer to you. For now.',wellread:'You read a book. Mostly the pictures. You feel smarter anyway.',grooving:'There is a song in your head. It is the B-side.'});
const SGF={shelf:M(0xe8e3d8,{roughness:.7}),wood:M(0x6a4a32,{roughness:.6}),dark:M(0x2a2a2e,{roughness:.6}),red:M(0xb8322a,{roughness:.5}),chrome:M(0xc8ccd0,{metalness:.7,roughness:.3})};
const sgBooth=(I,x,z,hex)=>{const g=I.bg,s=M(hex,{roughness:.5});box(1.4,.75,.9,SGF.wood,I.X(x),.38,I.Z(z),g);for(const d of [-.85,.85]){box(1.4,.45,.5,s,I.X(x),.25,I.Z(z+d),g);box(1.4,.6,.12,s,I.X(x),.75,I.Z(z+d*1.2),g);}addCol(I.X(x)-.7,I.X(x)+.7,I.Z(z)-1.2,I.Z(z)+1.2,.8);};
const sgShelves=(I,x,z,n,cols)=>{const g=I.bg;box(1.8,1.9,.5,SGF.shelf,I.X(x),.95,I.Z(z),g);addCol(I.X(x)-.9,I.X(x)+.9,I.Z(z)-.25,I.Z(z)+.25,1.9);
 for(let i=0;i<n;i++)box(.18+Math.random()*.1,.32,.22,M(pick(cols)),I.X(x-.75+(i%8)*.21),.4+Math.floor(i/8)*.55,I.Z(z-.12),g);};
/* ---- Bowl-O-Rama ---- */
{const I=bizRoom(SG_IN.bowl,18,14,0x2a2440,0xc8a070),g=I.bg;bizCounter(I,-5,-4.6,4,0x4fd0ff);wallSign(I,'BOWL-O-RAMA · SHOES ARE NOT OPTIONAL','#1a1530','#ff5fa2',0,-6.85,6,2.8);
 for(let l=0;l<4;l++){const x=-1+l*2.4;box(1.9,.04,9,M(0xd8b078,{roughness:.25}),I.X(x),.04,I.Z(1.5),g,false);for(const s of [-1,1])box(.25,.08,9,M(0x3a3a3a),I.X(x+s*1.07),.05,I.Z(1.5),g,false);
  for(let r=0;r<4;r++)for(let p=0;p<=r;p++){const px=x+(p-r/2)*.3,pz=5.6+r*.26;cyl(.06,.09,.38,M(0xf4f4f0),I.X(px),.2,I.Z(pz),g,8);}
  sph(.22,M(pick([0x2c5fa8,0xc0392b,0x2a8a5a,0x7a2a8a])),I.X(x-.6),.95,I.Z(-3.6),g,12,10);}
 box(10,.9,.6,SGF.dark,I.X(2.6),.45,I.Z(-3.6),g);addCol(I.X(-2.4),I.X(7.6),I.Z(-3.9),I.Z(-3.3),.9);
 for(let i=0;i<12;i++)box(.3,.2,.4,M(pick([0xc0392b,0x2c5fa8,0x2a2a2a,0xf2c230])),I.X(-6.6+(i%6)*.45),.95+Math.floor(i/6)*.3,I.Z(-6.4),g);
 seatCritter('raccoon',I,4,-2.2,Math.PI,.75);mergeStatic(g);}
const SG_EARL=bizOwner('sg_earl','Earl','Earl · Bowl-O-Rama',{skin:0xd8a888,shirt:0x7a2a4a,pants:0x2a2a3a,hair:0x8a8a8a,glasses:0x333333},SG_IN.bowl,-5,-5.3,Math.PI);
SG_EARL.menu=()=>{const o=[];
 o.push(bizBuy('Bowl a game',5,'Earl',()=>{const sc=pick([7,12,31,58,3,99,0]);buff('relaxed',90,true);
  toast(`<em>Score: ${sc}.</em>${sc===0?'You pushed the ball with your face and it stopped halfway. Earl wrote down a zero. Gently.':sc>90?'You threw yourself down the lane with the ball. Strike, technically. Earl is filing a form.':'You nudged the ball with your bill. It took four minutes to get there. Some pins fell over out of pity.'}`);}));
 o.push(bizBuy('Rent shoes',2,'Earl',()=>toast('<em>Shoe rental.</em>They don’t have your size. They don’t have your shape. Earl gave you two left ones and looked away.')));
 o.push(bizBuy('Lane nachos',4,'Earl',()=>spawnFood('chips','Lane nachos (the cheese is a liquid)')));
 o.push(['Rob the register',()=>robStore('sg_bowl',SG_EARL)]);
 return [o,pick(['“Lane six is haunted. Lane four is just broken.”','“No birds on the lanes. That rule is new. It’s about you.”','“Perfect game here in ’79. Then they fixed the pins.”'])];};
/* ---- Fiore’s Pizza ---- */
{const I=bizRoom(SG_IN.pizza,10,9,0xf1e6d2,0x8a3a2a),g=I.bg;bizCounter(I,0,-2.2,4.4,0x1f6a3a);wallSign(I,'NO HALF-AND-HALF · DON’T ASK','#1f6a3a','#ffffff',0,-4.35,4,2.6);
 box(2.4,2,1.4,M(0x9a5a3a,{map:TX.brick}),I.X(2.8),1,I.Z(-3.6),g);sph(.55,M(0x1a1010),I.X(2.8),.95,I.Z(-2.9),g,10,8);addCol(I.X(1.6),I.X(4),I.Z(-4.3),I.Z(-2.9),2);
 sgBooth(I,-3.4,1.6,0xc0392b);sgBooth(I,-.6,1.6,0x1f6a3a);sgBooth(I,2.6,1.6,0xc0392b);mergeStatic(g);}
const SG_GINA=bizOwner('sg_gina','Gina','Gina Fiore · Fiore’s Pizza',{skin:0xe8c0a0,shirt:0xf4f4f0,pants:0x2a2a2a,hair:0x2a1a12,bun:true},SG_IN.pizza,0,-2.9,Math.PI);
SG_GINA.menu=()=>{const o=[];
 o.push(bizBuy('A slice',3,'Gina',()=>spawnFood('pizza','A slice of pepperoni')));
 o.push(bizBuy('Garlic knots',2,'Gina',()=>spawnFood('roll','Garlic knots')));
 o.push(bizBuy('A whole pie (it’s just for you)',11,'Gina',()=>{spawnFood('pizza','A whole pizza');spawnFood('pizza','The rest of the pizza');}));
 o.push(['Ask for half-and-half',()=>setTimeout(()=>showDlg('Gina','No.',[]),60)]);
 o.push(['Rob the register',()=>robStore('sg_pizza',SG_GINA)]);
 return [o,pick(['“My grandmother made this dough. Not this dough. The idea of it.”','“You want a slice? You get a slice. Don’t make it weird.”','“Pineapple is a fruit. It belongs in a bowl. Far from me.”'])];};
/* ---- The Clip Joint ---- */
{const I=bizRoom(SG_IN.clip,9,9,0xe8f0f2,0xf4f4f0),g=I.bg;bizCounter(I,-2.6,-2.6,2.4,0xc0392b);wallSign(I,'CASH ONLY · NO BEAKS (TRIMS ONLY)','#c0392b','#ffffff',0,-4.35,4,2.6);
 for(const x of [1,3.2]){cyl(.25,.3,.5,SGF.chrome,I.X(x),.25,I.Z(-1.6),g,10);box(.8,.5,.8,M(0xc0392b,{roughness:.4}),I.X(x),.75,I.Z(-1.6),g);box(.8,.8,.15,M(0xc0392b,{roughness:.4}),I.X(x),1.3,I.Z(-1.15),g);box(1.4,1.2,.05,M(0xcfe4ea,{metalness:.8,roughness:.05}),I.X(x),1.6,I.Z(-4.4),g,false);addCol(I.X(x)-.45,I.X(x)+.45,I.Z(-2),I.Z(-1.1),1);}
 for(let i=0;i<4;i++){box(.55,.45,.5,M(0x3a3a3a),I.X(-3.6+i*.7),.25,I.Z(2.6),g);}addCol(I.X(-3.9),I.X(-1),I.Z(2.35),I.Z(2.85),.5);mergeStatic(g);}
const SG_DARNELL=bizOwner('sg_darnell','Darnell','Darnell · The Clip Joint',{skin:0x6a4430,shirt:0xf4f4f0,pants:0x2a2a3a,hair:0x1a1a1a},SG_IN.clip,-2.6,-3.3,Math.PI);
SG_DARNELL.menu=()=>{const o=[];
 o.push(bizBuy('A trim',8,'Darnell',()=>{LF.hyg=Math.min(100,LF.hyg+30);buff('groomed',300);}));
 o.push(bizBuy('Hot towel',4,'Darnell',()=>{buff('relaxed',120);LF.hyg=Math.min(100,LF.hyg+10);}));
 o.push(['Ask for “the usual”',()=>setTimeout(()=>showDlg('Darnell','You’ve never been here. … Okay. The usual. Sit.',[]),60)]);
 o.push(['Rob the register',()=>robStore('sg_clip',SG_DARNELL)]);
 return [o,pick(['“I’ve cut every head in Southgate. Never a goose. First time for everything.”','“Hold still. I mean it. Stop honking at the mirror.”','“That’s a lot of feathers. You want ’em even or you want ’em interesting?”'])];};
/* ---- Books & Crannies ---- */
{const I=bizRoom(SG_IN.books,11,10,0xe8dcc8,0x6a4a32),g=I.bg;bizCounter(I,3,-3,2.6,0x4a2a5a);wallSign(I,'USED · RARE · WELL DONE','#4a2a5a','#f4ead2',-2,-4.85,4,2.8);
 const bc=[0x8a2a2a,0x2a4a7a,0x3a6a3a,0xc8a060,0x5a3a6a,0x2a2a2a,0xd8c8a0];for(const [x,z] of [[-4,-4.4],[-2,-4.4],[-4.4,-1],[-4.4,1.4],[-1.4,.6],[.6,.6]])sgShelves(I,x,z,16,bc);
 box(1,.5,1,M(0x7a2a2a,{roughness:.8}),I.X(3.6),.3,I.Z(2.8),g);box(1,.7,.25,M(0x7a2a2a,{roughness:.8}),I.X(3.6),.75,I.Z(3.3),g);addCol(I.X(3.1),I.X(4.1),I.Z(2.3),I.Z(3.4),.6);
 seatCritter('cat',I,3.6,2.8,Math.PI,.8).g.position.y=.55;mergeStatic(g);}
const SG_PRU=bizOwner('sg_prudence','Prudence','Prudence · Books & Crannies',{skin:0xf0d0b8,shirt:0x6a4a7a,pants:0x3a3a4a,hair:0xd8d8d8,glasses:0x6a4a2a,bun:true},SG_IN.books,3,-3.7,Math.PI);
SG_PRU.menu=()=>{const o=[];
 o.push(bizBuy('A used paperback',3,'Prudence',()=>buff('wellread',400)));
 o.push(bizBuy('A field guide to geese',5,'Prudence',()=>toast('<em>A field guide.</em>It is about swans. Prudence says they are basically the same. You will never forgive her.')));
 o.push(['Sit in the reading chair',()=>{buff('relaxed',60,true);toast('<em>The reading chair.</em>The cat was here first. The cat lets you have one corner.');}]);
 o.push(['Rob the register',()=>robStore('sg_books',SG_PRU)]);
 return [o,pick(['“Shh. … No, that’s just a habit. You can talk. Please don’t honk.”','“The cat is not for sale. Several people have asked. The cat has asked.”','“Every book in here has been read at least once. Some of them by me, crying.”'])];};
/* ---- Second Spin Records ---- */
{const I=bizRoom(SG_IN.records,10,9,0x2a2a2a,0x8a6a4a),g=I.bg;bizCounter(I,2.6,-2.6,3,0xf2c230);wallSign(I,'IF YOU HAVE TO ASK, IT’S ON THE B-SIDE','#222222','#f2c230',-1.6,-4.35,4,2.6);
 for(const [x,z] of [[-3.4,-.6],[-3.4,1.6],[-.6,-.6],[-.6,1.6]]){box(1.6,.8,.9,SGF.wood,I.X(x),.4,I.Z(z),g);for(let i=0;i<8;i++)box(.04,.32,.32,M(pick([0x1a1a1a,0xc0392b,0x2c5fa8,0xf2c230,0xf4f4f0])),I.X(x-.7+i*.2),.95,I.Z(z),g);addCol(I.X(x)-.8,I.X(x)+.8,I.Z(z)-.45,I.Z(z)+.45,.85);}
 cyl(.3,.3,.04,M(0x111111),I.X(2.6),1.03,I.Z(-2.6),g,20);mergeStatic(g);}
const SG_MOSS=bizOwner('sg_moss','Moss','Moss · Second Spin Records',{skin:0xc89a78,shirt:0x2a2a2a,pants:0x3a4a6a,hair:0x6a4a2a,glasses:0x111111},SG_IN.records,2.6,-3.3,Math.PI);
SG_MOSS.menu=()=>{const o=[];
 o.push(['Dig through the crates',()=>toast('<em>Crate digging.</em>'+pick(['“Honk If You Love Me” (1974). Nobody has ever honked.','A polka record called SQUEEZE. It is very squeezy.','Whale sounds, volume two. Volume one is missing. Moss blames a guy named Rick.','A record with no label. Moss says “don’t play that one.” He does not explain.']))]);
 o.push(bizBuy('Buy a record',6,'Moss',()=>buff('grooving',300)));
 o.push(['Ask about the B-side',()=>setTimeout(()=>showDlg('Moss','The B-side is where the real stuff is. The A-side is for people. The B-side is for us. You’re a B-side kind of bird.',[]),60)]);
 o.push(['Rob the register',()=>robStore('sg_records',SG_MOSS)]);
 return [o,pick(['“Streaming is a phase.”','“I don’t sell CDs. I don’t sell to people who own CDs. I’ll make an exception for a goose.”','“That’s a first pressing. Don’t breathe on it.”'])];};
/* ---- Golden Wok ---- */
{const I=bizRoom(SG_IN.wok,10,8,0xf3e8d0,0xa3201e),g=I.bg;bizCounter(I,0,-1.8,4.4,0xa3201e);wallSign(I,'MENU · ITEMS 1–214 · ASK ABOUT 215','#a3201e','#f2c230',0,-3.85,4.4,2.6);
 box(1.6,.9,.5,M(0x2a6a8a,{transparent:true,opacity:.5,roughness:.1}),I.X(-3.6),1.4,I.Z(2.6),g,false);box(1.62,.9,.5,SGF.dark,I.X(-3.6),.45,I.Z(2.6),g);for(let i=0;i<3;i++)sph(.06,M(0xf29a3a),I.X(-4+i*.4),1.4,I.Z(2.6),g,6,4);addCol(I.X(-4.4),I.X(-2.8),I.Z(2.35),I.Z(2.85),1.8);
 {const cg=new THREE.Group();cg.position.set(I.X(2),1,I.Z(-1.8));g.add(cg);sph(.15,M(0xf4f2ec),0,.1,0,cg,10,8);sph(.11,M(0xf4f2ec),0,.3,0,cg,10,8);box(.06,.14,.04,M(0xf4f2ec),.12,.38,0,cg);}
 for(const x of [-2.6,0,2.6]){cyl(.45,.45,.06,SGF.wood,I.X(x),.75,I.Z(1.4),g,14);cyl(.06,.06,.75,SGF.dark,I.X(x),.38,I.Z(1.4),g,6);addCol(I.X(x)-.4,I.X(x)+.4,I.Z(1),I.Z(1.8),.78);}mergeStatic(g);}
const SG_MEI=bizOwner('sg_mei','Mei','Mei · Golden Wok',{skin:0xe8c8a0,shirt:0xa3201e,pants:0x1a1a1a,hair:0x1a1a1a,hairStyle:'bob'},SG_IN.wok,0,-2.5,Math.PI);
const SG_FORTUNE=['You will find what you are looking for. It will be bread.','A stranger will honk at you. It will be you, in a window.','Your lucky numbers are 4, 9 and goose.','Do not trust the swan.','Help, I am trapped in a fortune cookie factory. (Mei says that one is a joke. She does not smile.)','You will be paid in exposure.','The thing under the bridge knows your name.'];
SG_MEI.menu=()=>{const o=[];
 o.push(bizBuy('Wonton soup',4,'Mei',()=>spawnFood('soup','Wonton soup')));
 o.push(bizBuy('Lo mein, number 41',5,'Mei',()=>spawnFood('burrito','Lo mein (number 41)')));
 o.push(bizBuy('A fortune cookie',1,'Mei',()=>setTimeout(()=>showDlg('Your fortune',pick(SG_FORTUNE),[]),60)));
 o.push(['Ask about number 215',()=>setTimeout(()=>showDlg('Mei','There is no 215. … Come back when you are ready.',[]),60)]);
 o.push(['Rob the register',()=>robStore('sg_wok',SG_MEI)]);
 return [o,pick(['“You want the usual? You don’t have a usual. I give you one. It’s the soup.”','“The cat waves at everybody. It doesn’t mean anything. Don’t wave back.”','“Fifteen minutes. It is always fifteen minutes.”'])];};
/* ---- Lucille’s 24-Hour Diner ---- */
{const I=bizRoom(SG_IN.diner,16,10,0xf2efe8,0xe8e0d0),g=I.bg;bizCounter(I,0,-2.6,9,0xc0392b);wallSign(I,'PIE OF THE DAY: PIE','#1d2b44','#ff8a5a',0,-4.85,4.4,2.6);
 for(let i=0;i<7;i++){cyl(.22,.22,.08,M(0xc0392b,{roughness:.4}),I.X(-3.6+i*1.2),.75,I.Z(-1.6),g,12);cyl(.05,.05,.72,SGF.chrome,I.X(-3.6+i*1.2),.36,I.Z(-1.6),g,6);}
 for(const x of [-5.6,-2.8,0,2.8,5.6])sgBooth(I,x,2.6,0xc0392b);
 box(1.4,1.1,.6,M(0xcfe4ea,{transparent:true,opacity:.5,roughness:.05}),I.X(3.6),1.5,I.Z(-2.6),g,false);for(let i=0;i<3;i++)cyl(.18,.18,.08,M(pick([0xd8a050,0xc0392b,0xf2d27a])),I.X(3.2+i*.4),1.3,I.Z(-2.6),g,12);mergeStatic(g);}
const SG_LUCILLE=bizOwner('sg_lucille','Lucille','Lucille · Lucille’s 24-Hour Diner',{skin:0xe2b08c,shirt:0x6fa8c8,pants:0xf4f4f0,hair:0xc85a2a,hairStyle:'bob'},SG_IN.diner,0,-3.3,Math.PI);
SG_LUCILLE.menu=()=>{const o=[];const late=G.time>=23||G.time<5;
 o.push(bizBuy('Coffee (bottomless)',1,'Lucille',()=>spawnFood('coffee','Diner coffee')));
 o.push(bizBuy('A slice of pie',3,'Lucille',()=>spawnFood('cake','A slice of pie')));
 o.push(bizBuy(late?'The Graveyard Special':'A club sandwich',late?4:6,'Lucille',()=>spawnFood('sandwich',late?'The Graveyard Special (eggs, at 3 AM, no questions)':'A club sandwich')));
 o.push(['Rob the register',()=>robStore('sg_diner',SG_LUCILLE)]);
 return [o,late?pick(['“Nobody comes in at this hour but truckers and trouble. You’re not a trucker.”','“Coffee’s fresh. It’s always fresh. Don’t ask how.”']):pick(['“Sit anywhere, hon. Not on the counter.”','“We’ve been open twenty-four hours a day since 1961. I’m tired.”','“The pie is pie. Today it’s pie. Tomorrow, also pie.”'])];};
/* ---- Tri-County Feed & Seed ---- */
{const I=bizRoom(SG_IN.feed,14,10,0xd8c8a8,0x8a7a5a),g=I.bg;bizCounter(I,-3.6,-3,3,0x6a3a22);wallSign(I,'IF IT EATS, WE FEED IT','#6a3a22','#f4e4b8',2,-4.85,4.4,2.8);
 for(const [x,z] of [[1,-3.4],[3,-3.4],[5,-3.4],[1,-1],[3,-1]])for(let k=0;k<3;k++)box(1.4,.4,.9,M(pick([0xd8c8a0,0xc8b080,0xe8dcc0])),I.X(x),.2+k*.42,I.Z(z),g);
 for(const [x,z] of [[1,-3.4],[3,-3.4],[5,-3.4],[1,-1],[3,-1]])addCol(I.X(x)-.7,I.X(x)+.7,I.Z(z)-.45,I.Z(z)+.45,1.26);
 box(.9,.9,.9,SGF.chrome,I.X(-5.6),.45,I.Z(2.6),g);seatCritter('cat',I,-5.6,2.6,Math.PI*.7,.75).g.position.y=.9;mergeStatic(g);}
const SG_VERNA=bizOwner('sg_verna','Verna','Verna · Tri-County Feed & Seed',{skin:0xd8a888,shirt:0x6a8a4a,pants:0x4a5a7a,hair:0x8a8a8a,cap:0x6a3a22},SG_IN.feed,-3.6,-3.7,Math.PI);
SG_VERNA.menu=()=>{const o=[];
 o.push(bizBuy('Cracked corn (a sack)',4,'Verna',()=>{addBread(6,'Cracked corn');toast('<em>Cracked corn.</em>Six handfuls in your bread stash. Animals take it like bread. Verna is not going to ask.');}));
 o.push(bizBuy('A salt lick',2,'Verna',()=>toast('<em>A salt lick.</em>It is for cows. You licked it anyway. Verna wrote something down.')));
 o.push(['Ask where the dairy went',()=>setTimeout(()=>showDlg('Verna','Dolores moved the whole herd down past Larkspur. Town wanted the land. Cows didn’t get a vote. Cows never get a vote.',[]),60)]);
 o.push(['Rob the register',()=>robStore('sg_feed',SG_VERNA)]);
 return [o,pick(['“You a customer or a feed problem?”','“That cat’s name is Inventory. He counts the mice.”','“Farm’s farther out than it used to be. Everything is.”'])];};
/* ---- Video Vault ---- */
{const I=bizRoom(SG_IN.video,10,9,0x2a1a5a,0x5a5a6a),g=I.bg;bizCounter(I,2.8,-2.6,2.6,0xffde3a);wallSign(I,'BE KIND · REWIND · WE WILL KNOW','#2a1a5a','#ffde3a',-1.6,-4.35,4,2.6);
 const vc=[0x1a1a1a,0x2a2a2a,0xc0392b,0x2c5fa8,0xf2c230];for(const [x,z] of [[-3.6,-4],[-1.6,-4],[-3.8,-.6],[-3.8,1.6],[-.8,1]])sgShelves(I,x,z,16,vc);
 box(.9,.7,.5,M(0x1a1a1a),I.X(2.8),1.35,I.Z(-2.6),g);mergeStatic(g);}
const SG_GUS=bizOwner('sg_gus','Gus','Gus · Video Vault',{skin:0xe8c8a8,shirt:0x2a1a5a,pants:0x3a3a3a,hair:0x6a4a2a,glasses:0x111111},SG_IN.video,2.8,-3.3,Math.PI);
SG_GUS.menu=()=>{const o=[];
 o.push(bizBuy('Rent a movie',3,'Gus',()=>{buff('cinema',200);toast('<em>'+pick(['DUCK HARD','THE GOOSEFATHER (PART II)','HONKY TONK NIGHTS','ATTACK OF THE 50-FOOT HERON'])+'.</em>You watched it on the little TV by the counter. Gus mouthed every line.');}));
 o.push(bizBuy('Microwave popcorn',2,'Gus',()=>spawnFood('chips','Microwave popcorn (burnt on one side)')));
 o.push(['Ask about late fees',()=>setTimeout(()=>showDlg('Gus','You owe seventy-five cents from 2003. Not you personally. Your… kind. Geese. Somebody returned a tape with a bite in it.',[]),60)]);
 o.push(['Rob the register',()=>robStore('sg_video',SG_GUS)]);
 return [o,pick(['“Streaming? Never heard of it. Not interested. Go away.”','“Everything on that wall is a new release. To me.”','“We’re not closing. People keep asking. We are not closing.”'])];};
/* ---- Sleepy Pines Motel ---- */
{const I=bizRoom(SG_IN.motel,10,8,0xe8dcc0,0x6a5a4a),g=I.bg;bizCounter(I,0,-2,4,0x1f3a2a);wallSign(I,'CHECKOUT 11 AM · ICE MACHINE BROKEN · SORRY','#1f3a2a','#ffd27a',0,-3.85,4.4,2.6);
 box(.12,1.6,1,SGF.wood,I.X(-4.85),1.4,I.Z(0),g);for(let i=0;i<6;i++)box(.04,.22,.14,M(pick([0xc0392b,0x2c5fa8,0xf2c230,0x3a8a5a])),I.X(-4.75),.9+Math.floor(i/3)*.4,I.Z(-.3+(i%3)*.3),g);
 box(.8,1.6,.7,M(0xd8dcd8,{metalness:.4,roughness:.4}),I.X(4),.8,I.Z(2.4),g);addCol(I.X(3.6),I.X(4.4),I.Z(2.05),I.Z(2.75),1.6);
 box(2,.45,.8,M(0x5a7a5a,{roughness:.8}),I.X(-2.4),.3,I.Z(2.4),g);addCol(I.X(-3.4),I.X(-1.4),I.Z(2),I.Z(2.8),.5);mergeStatic(g);}
const SG_DEE=bizOwner('sg_dee','Dee','Dee · Sleepy Pines Motel',{skin:0xc8906a,shirt:0x1f3a2a,pants:0x3a3a4a,hair:0x3a2a1a,glasses:0x6a4a2a},SG_IN.motel,0,-2.7,Math.PI);
SG_DEE.menu=()=>{const o=[];
 o.push(bizBuy('A room for a nap (3 hours)',12,'Dee',()=>{LF.energy=Math.min(100,LF.energy+45);buff('rested',300);G.time=(G.time+3)%24;
  toast('<em>Room 6.</em>The bedspread has a pattern that hides everything. You slept for three hours. The TV only gets the weather.');}));
 o.push(['Try the ice machine',()=>toast('<em>The ice machine.</em>It makes a sound like a cough. No ice. Dee says “I told you.” She did tell you. It’s on the sign.')]);
 o.push(['Ring the bell',()=>{sTone(null,1320,1320,.5,'sine',.08);setTimeout(()=>showDlg('Dee','I’m right here. I’ve been right here the whole time.',[]),300);}]);
 o.push(['Rob the register',()=>robStore('sg_motel',SG_DEE)]);
 return [o,pick(['“Twenty-two rooms. Three guests. One of them is a raccoon. He paid.”','“No pets. You’re not a pet. You’re a guest. Act like it.”','“The pool is closed. We don’t have a pool. It’s still closed.”'])];};
/* ---- the residents: the new shops are places to go (errands, lunch, a night out), and a few of them work there ---- */
for(const I of Object.values(SG_IN)){const dx=I.out.x-I.door.x,dz=I.out.z-I.door.z,l=Math.hypot(dx,dz)||1;
 TWNP[I.id]={id:I.id,name:I.name,I,door:{x:I.door.x,z:I.door.z},out:{x:I.out.x,z:I.out.z},front:{x:I.out.x+dx/l*1.6,z:I.out.z+dz/l*1.6},hours:I.hours};}
TWN_EAT.push('sg_pizza','sg_wok','sg_diner');TWN_SHOP.push('sg_books','sg_records','sg_clip','sg_feed','sg_video');TWN_OUT.push('sg_bowl','sg_diner');
Object.assign(TWN_JOB,{sg_bowl:'oils the lanes at',sg_pizza:'tosses dough at',sg_clip:'sweeps up at',sg_books:'shelves books at',sg_records:'files records at',sg_wok:'answers the phone at',sg_diner:'pours coffee at',sg_feed:'stacks feed at',sg_video:'rewinds tapes at',sg_motel:'works the desk at'});
{let n=0;for(const r of TWN)if(r.arch==='worker'&&r.job&&/office|market/.test(r.job)&&n<6){r.job=['sg_bowl','sg_pizza','sg_diner','sg_feed','sg_wok','sg_motel'][n++];r.planDay=-1;}}
/* ---- map icons for the new places ---- */
MAPICON_RULES.unshift([/BOWL/,'🎳'],[/PIZZA|FIORE/,'🍕'],[/CLIP JOINT|BARBER/,'💈'],[/BOOKS/,'📚'],[/RECORDS/,'💿'],[/WOK|TAKEOUT/,'🥡'],[/FEED/,'🌾'],[/VIDEO/,'📼'],
 [/DENTAL|DENTIST/,'🦷'],[/PRINT/,'🖨️'],[/INSURANCE/,'☂️'],[/KEYS|LOCKSMITH/,'🔑'],[/FABRIC/,'🧵']);
LMICONS.push({x:-30,z:150,ic:'🌳',name:'Larkspur Park'});

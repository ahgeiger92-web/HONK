/* ---------- more in the shop, more on the walls and floors ----------
   - SHOPX: new build-mode pieces. src 'sd' reuses a set-dressing stand piece (29j SDFLOOR, wall-backed), 'sdg' a
     set-dressing floor group (already centred), 'furn' the room builder (18 furnRaw), and 'own' a piece drawn here
     (shopOwnMesh). Prices are dollars (usd), like 29zj's BMX.
   - More wall colours (HSWALL) and patterns (HSPAT and FPPAT; wallpaperTex learns the new ones).
   - More floors for the Floor tool (FLEXTRA; flSrc learns the new ones). */
const SHOPX={
 // furniture
 booth:{n:'Diner booth',usd:240,cat:'furniture',src:'sd',d:'Vinyl, two benches, one table. You will sit in it alone and wait for a waitress.'},
 cabinet:{n:'Low cabinet',usd:110,cat:'furniture',src:'sd',d:'Doors that close. Mostly.'},
 cubbies:{n:'Cubby shelves',usd:95,cat:'furniture',src:'sd',d:'Nine little boxes for nine little things you do not own.'},
 dispcase:{n:'Glass display case',usd:230,cat:'furniture',src:'sd',d:'For showing off what you stole. Tastefully.'},
 lounge:{n:'Living room set',usd:520,cat:'furniture',src:'sdg',d:'Sofa, rug, coffee table, chairs. A whole evening in a box.'},
 reading:{n:'Reading nook',usd:240,cat:'furniture',src:'sdg',d:'Chair, rug, lamp, small table. You will not read. You will sit.'},
 cafe:{n:'Café table set',usd:150,cat:'furniture',src:'sdg',d:'Bistro chairs, a round table. Feels like Paris. Is your living room.'},
 hightable:{n:'Bar table & stools',usd:190,cat:'furniture',src:'sdg',d:'Tall. You will need a run-up.'},
 roundtable:{n:'Banquet table',usd:360,cat:'furniture',src:'sdg',d:'Seats six in folding chairs. Feels like a wedding nobody invited you to.'},
 kiddesk:{n:'School desk',usd:60,cat:'furniture',src:'sdg',d:'Small, blue, scratched. Someone carved a name in it. Not yours.'},
 foldtable:{n:'Folding table',usd:80,cat:'furniture',src:'sdg',d:'For bake sales, card games and meetings that go badly.'},
 island:{n:'Kitchen island',usd:280,cat:'furniture',src:'sdg',d:'With herbs on top. You will eat the herbs.'},
 fridge:{n:'Refrigerator',usd:450,cat:'furniture',src:'furn',d:'Cold. Hums. Usually has bread somewhere.'},
 safe:{n:'Floor safe',usd:300,cat:'furniture',src:'furn',d:'Heavy. Locked. You know the code. You think you know the code.'},
 adiro:{n:'Adirondack chair',usd:95,cat:'outdoor',src:'own',d:'Leans back so far you will see the sky whether you like it or not.'},
 picnic:{n:'Picnic table',usd:160,cat:'outdoor',src:'own',d:'Benches attached. Splinters included.'},
 // decor
 gclock:{n:'Grandfather clock',usd:340,cat:'decor',src:'own',d:'Ticks loud enough to feel judged.'},
 globeS:{n:'Globe on a stand',usd:90,cat:'decor',src:'own',d:'Spins. You will find the lake. It is not on there.'},
 cactus:{n:'Potted cactus',usd:30,cat:'decor',src:'own',d:'Do not sit on it. You will sit on it.'},
 bonsai:{n:'Bonsai tree',usd:85,cat:'decor',src:'own',d:'A tree, but small, on purpose.'},
 mirrorF:{n:'Standing mirror',usd:120,cat:'decor',src:'furn',k:'mirror',d:'Gold frame. Shows a goose. Every time.'},
 toolchest:{n:'Tool chest',usd:150,cat:'decor',src:'sd',d:'Red, on wheels, full of wrenches. Not one of them fits anything.'},
 barrels:{n:'Barrels',usd:70,cat:'decor',src:'sd',d:'Two oak barrels. What is in them is between you and the barrels.'},
 stackchairs:{n:'Stacked chairs',usd:40,cat:'decor',src:'sd',d:'Seven chairs in one stack. For a party, eventually.'},
 // lights
 tlamp:{n:'Table lamp',usd:45,cat:'lights',src:'own',d:'Pleated shade. Comes on at dusk.'},
 lava:{n:'Lava lamp',usd:35,cat:'lights',src:'own',d:'Blobs go up. Blobs come down. You could watch it all night. You will.'},
 lantern:{n:'Paper lantern',usd:30,cat:'lights',src:'own',d:'On a little stand. Glows like a moon you can knock over.'},
 candles:{n:'Candle cluster',usd:25,cat:'lights',src:'own',d:'Five candles, three heights. Nobody lit them. They are lit.'},
 tiki:{n:'Tiki torches',usd:55,cat:'lights',src:'own',d:'A pair. The yard is a luau now. The neighbours were not consulted.'},
 // hobbies
 piano:{n:'Upright piano',usd:900,cat:'hobby',src:'own',d:'Slightly out of tune. You are completely out of tune. Good match.'},
 scope:{n:'Telescope',usd:220,cat:'hobby',src:'own',d:'Points at the stars. Or at Linda’s kitchen window. Mostly the stars.'},
 record:{n:'Record player',usd:130,cat:'hobby',src:'own',d:'Spins a record on a cabinet. Plays the one song it came with.'},
 chess:{n:'Chess table',usd:140,cat:'hobby',src:'own',d:'Every piece is where you left it. You did not leave them anywhere. You do not play.'},
 weights:{n:'Dumbbell rack',usd:180,cat:'hobby',src:'own',d:'For your wings. They are not for your wings.'},
 // outdoor
 umbrella:{n:'Patio umbrella',usd:120,cat:'outdoor',src:'own',d:'Shade for a table you might buy later.'},
 firepit:{n:'Fire pit',usd:140,cat:'outdoor',src:'own',d:'Stone ring, crackling fire at night. Marshmallows not included. Bread can be toasted.'},
 sundial:{n:'Sundial',usd:75,cat:'outdoor',src:'own',d:'Tells the time, roughly, when it’s sunny.'},
 feeder:{n:'Bird feeder',usd:40,cat:'outdoor',src:'own',d:'Full of seed. For other birds. Lesser birds.'},
 barrow:{n:'Wheelbarrow',usd:65,cat:'outdoor',src:'own',d:'Tipped, full of soil, abandoned mid-chore. Very realistic.'},
 scarecrow:{n:'Scarecrow',usd:60,cat:'outdoor',src:'own',d:'Scares crows. Not geese. Geese are above this.'},
 mailboxD:{n:'Novelty mailbox',usd:50,cat:'outdoor',src:'own',d:'Shaped like a fish. Your mail goes in the fish.'}};
function shopOwnMesh(k,g,ex){const W=M(0xffffff),wd=M(0x8a5a36,{roughness:.8}),dk=M(0x2a2a2c,{roughness:.6}),gold=M(0xc9a24c,{metalness:.7,roughness:.35});
 switch(k){
  case 'adiro':{const c=M(0xe8e2d2,{roughness:.8});for(let i=0;i<5;i++){const s=box(.12,1,.03,c,-.26+i*.13,.75,-.25,g);s.rotation.x=-.35;}box(.66,.04,.55,c,0,.38,.02,g);for(const x of [-.38,.38]){box(.1,.03,.7,c,x,.6,.05,g);box(.05,.6,.05,c,x,.3,.3,g);box(.05,.55,.05,c,x,.27,-.2,g);}break;}
  case 'picnic':{box(1.8,.05,.75,wd,0,.74,0,g);for(const z of [-.62,.62])box(1.8,.04,.26,wd,0,.44,z,g);for(const x of [-.7,.7])for(const s of [-1,1]){const l=box(.07,.95,.07,wd,x,.38,s*.32,g);l.rotation.x=s*.55;}break;}
  case 'gclock':{box(.5,2.1,.32,M(0x5a3420,{roughness:.5}),0,1.05,0,g);const f=cyl(.18,.18,.02,M(0xf4efe0),0,1.75,.17,g,20);f.rotation.x=Math.PI/2;for(const a of [0,1.9]){const h=box(.012,.13,.01,dk,Math.sin(a)*.05,1.75+Math.cos(a)*.05,.185,g);h.rotation.z=-a;}
   box(.34,.7,.01,M(0x1a1410,{roughness:.2}),0,.95,.165,g);const p=new THREE.Group();p.position.set(0,1.28,.16);g.add(p);cyl(.006,.006,.55,gold,0,-.28,0,p,4);cyl(.07,.07,.02,gold,0,-.58,.005,p,16).rotation.x=Math.PI/2;ex.pend=p;cone(.28,.18,M(0x5a3420),0,2.18,0,g,4).rotation.y=Math.PI/4;break;}
  case 'globeS':{cyl(.18,.22,.05,wd,0,.03,0,g,12);cyl(.025,.025,.7,wd,0,.38,0,g,6);const s=sph(.22,M(0x3a7ab8,{roughness:.6}),0,.95,0,g,18,12);ex.spin=s;for(let i=0;i<5;i++)sph(.07,M(0x6aa04a),Math.cos(i*1.3)*.19,.95+Math.sin(i*2.1)*.1,Math.sin(i*1.3)*.19,s.parent,6,5);
   const r=new THREE.Mesh(new THREE.TorusGeometry(.25,.012,6,24,Math.PI),gold);r.position.y=.95;r.rotation.z=Math.PI/2;g.add(r);break;}
  case 'cactus':{cyl(.16,.12,.24,M(0xc0603a),0,.12,0,g,12);const c=M(0x4a8a4a,{roughness:.8});cyl(.09,.09,.6,c,0,.54,0,g,10);sph(.09,c,0,.84,0,g,10,6);for(const s of [-1,1]){cyl(.05,.05,.2,c,s*.13,.58+s*.06,0,g,8);cyl(.05,.05,.07,c,s*.08,.5+s*.06,0,g,8).rotation.z=Math.PI/2;sph(.05,c,s*.13,.68+s*.06,0,g,8,5);}sph(.035,M(0xff6fa8),0,.94,0,g,6,5);break;}
  case 'bonsai':{box(.5,.1,.3,M(0x2f4a5a,{roughness:.4}),0,.05,0,g);const t=cyl(.03,.05,.32,M(0x5a3a22),0,.25,0,g,6);t.rotation.z=.35;for(const [x,y,z,r] of [[-.12,.42,0,.13],[.08,.5,.05,.11],[-.02,.36,-.06,.1]]){const s=sph(r,M(0x3f7a3a,{roughness:.9}),x,y,z,g,8,6);s.scale.y=.55;}break;}
  case 'tlamp':{cyl(.35,.35,.04,wd,0,.62,0,g,16);for(const a of [0,2.1,4.2])cyl(.02,.02,.6,wd,Math.cos(a)*.28,.3,Math.sin(a)*.28,g,5);sph(.1,M(0x4a7a8a,{roughness:.3}),0,.74,0,g,12,8);cyl(.015,.015,.2,gold,0,.88,0,g,5);
   const sh=cyl(.12,.18,.2,M(0xf3e6c4,{emi:0xffd98a,emissiveIntensity:0}),0,1.02,0,g,14);ex.glow=[sh.material];break;}
  case 'lava':{cyl(.1,.07,.18,M(0x9a9ca0,{metalness:.7}),0,.09,0,g,12);const gl=cyl(.05,.08,.38,M(0xff6a3a,{emi:0xff4a20,emissiveIntensity:0,transparent:true,opacity:.85}),0,.37,0,g,12);cone(.07,.1,M(0x9a9ca0,{metalness:.7}),0,.61,0,g,12);ex.glow=[gl.material];
   const b=[];for(let i=0;i<3;i++)b.push(sph(.03,M(0xffd23f,{emi:0xffb020,emissiveIntensity:.6}),0,.3,0,g,8,6));ex.blobs=b;break;}
  case 'lantern':{cyl(.15,.15,.03,dk,0,.015,0,g,10);cyl(.012,.012,1.1,dk,0,.56,0,g,5);const s=sph(.24,M(0xf6efe0,{emi:0xffe0a0,emissiveIntensity:0}),0,1.3,0,g,16,12);s.scale.y=1.1;ex.glow=[s.material];break;}
  case 'candles':{box(.4,.03,.3,M(0x7a7a7a,{metalness:.5}),0,.015,0,g);const fl=M(0xffc04a,{emi:0xffa020,emissiveIntensity:0});for(const [x,z,h] of [[-.12,-.06,.3],[0,.05,.22],[.12,-.04,.16],[-.05,-.1,.12],[.1,.08,.26]]){cyl(.035,.035,h,M(0xf4efe0),x,.03+h/2,z,g,10);cone(.015,.04,fl,x,.05+h,z,g,6);}ex.glow=[fl];break;}
  case 'tiki':{const fl=M(0xff8a2a,{emi:0xff6a10,emissiveIntensity:0});for(const x of [-.6,.6]){cyl(.03,.04,1.7,M(0x8a6a3a,{roughness:.9}),x,.85,0,g,6);cyl(.07,.05,.18,M(0x6a4a22),x,1.75,0,g,8);const f=cone(.07,.22,fl,x,1.95,0,g,8);ex.flick=(ex.flick||[]).concat(f);}ex.glow=[fl];break;}
  case 'piano':{const b=M(0x2a1a12,{roughness:.35});box(1.5,1.25,.55,b,0,.65,-.05,g);box(1.5,.08,.3,b,0,.72,.3,g);box(1.4,.03,.22,W,0,.77,.33,g);for(let i=0;i<20;i++)box(.025,.02,.12,dk,-.66+i*.07+(i%7===2||i%7===6?.035:0),.795,.28,g,false);
   for(const x of [-.7,.7])box(.06,.7,.06,b,x,.35,.38,g);box(.9,.04,.3,b,0,.48,.75,g);for(const x of [-.4,.4])for(const z of [.63,.87])box(.04,.46,.04,b,x,.23,z,g);break;}
  case 'scope':{for(const a of [0,2.1,4.2]){const l=cyl(.015,.015,1.1,M(0x333333),Math.cos(a)*.18,.52,Math.sin(a)*.18,g,5);l.rotation.set(Math.sin(a)*.17,0,-Math.cos(a)*.17);}const t=cyl(.06,.08,.9,W,0,1.12,0,g,14);t.rotation.x=-1;cyl(.025,.025,.12,dk,0,.84,-.25,g,6).rotation.x=-1;break;}
  case 'record':{box(.7,.6,.45,wd,0,.3,0,g);box(.6,.03,.4,M(0x3a2a1e),0,.62,0,g);const r=cyl(.14,.14,.01,M(0x111111,{roughness:.25}),-.08,.64,0,g,24);cyl(.05,.05,.012,M(0xd63a2f),-.08,.645,0,g,12);ex.spin=r;const arm=box(.2,.015,.015,M(0xb8b8b8,{metalness:.8}),.15,.66,-.05,g);arm.rotation.y=.5;break;}
  case 'chess':{cyl(.05,.08,.7,wd,0,.35,0,g,8);cyl(.2,.22,.04,wd,0,.02,0,g,12);box(.6,.04,.6,wd,0,.72,0,g);for(let i=0;i<8;i++)for(let j=0;j<8;j++)if((i+j)%2)box(.065,.005,.065,M(0x2a1a12),-.2275+i*.065,.743,-.2275+j*.065,g,false);
   for(let i=0;i<8;i++)for(const [z,c] of [[-.2275,0xf4efe0],[-.1625,0xf4efe0],[.1625,0x1a1a1a],[.2275,0x1a1a1a]]){if(Math.random()<.25)continue;cyl(.018,.022,.05+(Math.abs(z)>.2&&(i===3||i===4)?.04:0),M(c),-.2275+i*.065,.765,z,g,6);}break;}
  case 'weights':{const fr=M(0x2a2a2c,{metalness:.5});for(const x of [-.55,.55])box(.05,.6,.4,fr,x,.3,0,g);for(const y of [.25,.5]){const s=box(1.1,.03,.3,fr,0,y,0,g);s.rotation.x=-.25;}
   for(const y of [.29,.54])for(let i=0;i<4;i++){const x=-.4+i*.27,r=.045+i*.01;cyl(.012,.012,.2,M(0x999999,{metalness:.8}),x,y,0,g,5).rotation.x=Math.PI/2;for(const z of [-.08,.08])cyl(r,r,.04,dk,x,y,z,g,10).rotation.x=Math.PI/2;}break;}
  case 'umbrella':{cyl(.25,.25,.06,dk,0,.03,0,g,12);cyl(.03,.03,2.3,M(0xdddddd,{metalness:.5}),0,1.15,0,g,6);const c=cone(1.3,.45,M(0xd8402a,{roughness:.9,side:2}),0,2.2,0,g,8);c.castShadow=true;cone(.08,.12,W,0,2.48,0,g,8);break;}
  case 'firepit':{for(let i=0;i<12;i++){const a=i/12*6.28,s=box(.28,.22,.18,M(0x8a8680,{roughness:1}),Math.cos(a)*.6,.11,Math.sin(a)*.6,g);s.rotation.y=-a;}for(let i=0;i<4;i++){const l=cyl(.05,.05,.7,M(0x4a2a18),0,.1,0,g,6);l.rotation.set(Math.PI/2,i*.8,0);}
   const fl=M(0xff8a2a,{emi:0xff6010,emissiveIntensity:0});ex.flick=[];for(const [x,z,s] of [[0,0,1],[.12,.06,.7],[-.1,-.05,.75]])ex.flick.push(cone(.12*s,.45*s,fl,x,.3*s,z,g,7));for(const f of ex.flick)f.visible=false;ex.glow=[fl];ex.fire=1;break;}
  case 'sundial':{cyl(.12,.16,.75,M(0xbdb8ad),0,.38,0,g,10);cyl(.3,.3,.05,M(0xbdb8ad),0,.78,0,g,20);const gn=box(.02,.16,.22,M(0x9a7a3a,{metalness:.6}),0,.86,0,g);gn.rotation.x=.6;for(let i=0;i<12;i++){const a=i/12*6.28;box(.01,.005,.06,dk,Math.cos(a)*.24,.81,Math.sin(a)*.24,g,false).rotation.y=-a;}break;}
  case 'feeder':{cyl(.025,.025,1.6,M(0x333333),0,.8,0,g,6);box(.3,.02,.3,wd,0,1.6,0,g);box(.22,.25,.22,M(0xcfe6ef,{transparent:true,opacity:.5,roughness:.1}),0,1.73,0,g);box(.2,.2,.2,M(0xc8a060,{roughness:1}),0,1.7,0,g);cone(.26,.18,M(0xb0402a),0,1.95,0,g,4).rotation.y=Math.PI/4;break;}
  case 'barrow':{const t=M(0x2f6b3a,{metalness:.4,roughness:.5});const tr=box(.7,.3,.9,t,0,.42,0,g);tr.rotation.x=-.15;box(.62,.06,.8,M(0x4a3020),0,.56,.02,g).rotation.x=-.15;const w2=cyl(.16,.16,.08,dk,0,.16,.6,g,14);w2.rotation.z=Math.PI/2;for(const x of [-.25,.25]){box(.04,.04,1.1,wd,x,.4,-.3,g).rotation.x=-.2;box(.04,.3,.04,wd,x,.15,-.15,g);}break;}
  case 'scarecrow':{cyl(.03,.03,1.9,wd,0,.95,0,g,6);box(1.1,.05,.05,wd,0,1.45,0,g);box(.5,.55,.22,M(0x8a3a2a,{roughness:1}),0,1.3,0,g);for(const x of [-.38,.38])box(.28,.14,.14,M(0x8a3a2a,{roughness:1}),x,1.45,0,g);box(.3,.5,.18,M(0x3a5a8a),0,.8,0,g);
   sph(.16,M(0xd8c088,{roughness:1}),0,1.72,0,g,10,8);cyl(.28,.28,.03,M(0xc0a058),0,1.84,0,g,14);cyl(.14,.16,.16,M(0xc0a058),0,1.92,0,g,12);for(const x of [-.05,.05])sph(.018,dk,x,1.75,.15,g,5,4);for(const s of [-1,1])cone(.04,.18,M(0xe8d088),s*.55,1.4,0,g,5).rotation.z=Math.PI;break;}
  case 'mailboxD':{cyl(.04,.04,1.1,wd,0,.55,0,g,6);const f=M(0x4a9ac8,{roughness:.5});const b=sph(.22,f,0,1.18,0,g,14,10);b.scale.set(1.6,.9,.8);const t=cone(.18,.25,f,-.42,1.18,0,g,4);t.rotation.z=-Math.PI/2;sph(.035,W,.24,1.24,.14,g,6,5);sph(.018,dk,.25,1.24,.16,g,5,4);box(.08,.12,.02,M(0xd63a2f),.05,1.3,.18,g);break;}}}
function shopXMesh(k){const X=SHOPX[k],g=new THREE.Group(),ex={};
 try{if(X.src==='own')shopOwnMesh(k,g,ex);
  else if(X.src==='furn'){const fake={id:'shop',kind:'home',bg:new THREE.Group(),X:x=>x,Z:z=>z},n0=CL.length;const f=furnRaw(fake,X.k||k,0,0,0);CL.splice(n0);CLG.dirty=true;f.parent&&f.parent.remove(f);g.add(f);}
  else{const sp=(X.src==='sdg'?SDGRP:SDFLOOR)[k],inner=new THREE.Group();if(X.src==='sd')inner.position.z=-(sp.dep||0)/2;g.add(inner);sp.f(inner,SDT.home,{surf:[],I:null,spots:[]},()=>{});}}catch(e){console.warn('shop piece',k,e);}
 return [g,ex];}
for(const k in SHOPX){if(DECOR[k]){console.warn('shop key taken',k);continue;}DECOR[k]=Object.assign({p:Math.ceil(SHOPX[k].usd/4),mood:1,col:SHOPX[k].cat!=='lights'||k==='tiki'?1:0},SHOPX[k]);DECORK.push(k);
 const s=new THREE.Box3().setFromObject(shopXMesh(k)[0]).getSize(new THREE.Vector3());DFOOT[k]=[Math.max(.15,s.x/2*.9),Math.max(.15,s.z/2*.9)];}
{const _dm=decorMesh;decorMesh=function(k,id){if(!SHOPX[k])return _dm.apply(this,arguments);const [g,ex]=shopXMesh(k);g.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});DMESH[id]=ex;return g;};}
for(const rec of SAVE.decor)if(SHOPX[rec.k]&&!FURN[rec.id])decorBuild(rec);
/* the moving bits: the clock's pendulum, spinning things, lava blobs, flames at night */
function shopXTick(dt){if(!SAVE.decor.length)return;const night=G.time<6.5||G.time>18.5,t=G.t;
 for(const d of SAVE.decor){const ex=DMESH[d.id];if(!ex||!SHOPX[d.k])continue;
  if(ex.pend)ex.pend.rotation.z=Math.sin(t*3.1)*.25;
  if(ex.spin)ex.spin.rotation.y+=dt*(d.k==='record'?3.5:.2);
  if(ex.blobs)ex.blobs.forEach((b,i)=>{b.position.y=.3+(Math.sin(t*.5+i*2.1)*.5+.5)*.18;b.position.x=Math.sin(t*.3+i)*.015;});
  if(ex.flick)for(const f of ex.flick){if(ex.fire)f.visible=night;f.scale.y=.85+Math.sin(t*13+f.position.x*40)*.12+Math.random()*.06;}}}
DET.tick.push(dt=>{if(G.started)shopXTick(dt);});
/* ---------- walls: more colours, more patterns ---------- */
HSWALL.push(['Cream',0xf6efd8],['Peach',0xf4c8a4],['Mustard',0xd8a83a],['Terracotta',0xc0704a],['Mint',0xbfe3c8],['Teal',0x3a8a8a],['Sky',0x9cc8e8],['Olive',0x8a8a4a],['Plum',0x6a3a5a],['Burgundy',0x7a2a32],['Chocolate',0x5a3a28],['Pure black',0x1c1c1e]);
const HSPAT2=[['subway','Subway tile'],['polka','Polka dots'],['gingham','Gingham'],['chevron','Chevron'],['geo','Geometric'],['wainscot','Wainscoting'],['pinstripe','Pinstripe'],['goose','Goose print']];
HSPAT.push(...HSPAT2);FPPAT.push(...HSPAT2);
{const _wp=wallpaperTex;wallpaperTex=function(kind){if(!HSPAT2.some(([k])=>k===kind))return _wp.apply(this,arguments);
 return ROOMTX['wp'+kind]||(ROOMTX['wp'+kind]=ctex(128,128,(g,w,h)=>{g.fillStyle='#ffffff';g.fillRect(0,0,w,h);const sh=a=>`rgba(0,0,0,${a})`;
  if(kind==='subway'){g.fillStyle=sh(.18);for(let y=0;y<h;y+=16){g.fillRect(0,y,w,1.5);const o=(y/16)%2?16:0;for(let x=o;x<w+32;x+=32)g.fillRect(x,y,1.5,16);}}
  else if(kind==='polka'){g.fillStyle=sh(.14);for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){const o=(y/32)%2?16:0;g.beginPath();g.arc(x+o+8,y+8,5,0,7);g.fill();}}
  else if(kind==='gingham'){g.fillStyle=sh(.1);for(let x=0;x<w;x+=32)g.fillRect(x,0,16,h);for(let y=0;y<h;y+=32)g.fillRect(0,y,w,16);}
  else if(kind==='chevron'){g.strokeStyle=sh(.14);g.lineWidth=7;for(let y=-16;y<h+16;y+=32){g.beginPath();for(let x=0;x<=w;x+=32){g.lineTo(x,y);g.lineTo(x+16,y+14);}g.stroke();}}
  else if(kind==='geo'){g.strokeStyle=sh(.16);g.lineWidth=1.5;for(let y=0;y<h;y+=32)for(let x=0;x<w;x+=32){g.beginPath();g.moveTo(x+16,y);g.lineTo(x+32,y+16);g.lineTo(x+16,y+32);g.lineTo(x,y+16);g.closePath();g.stroke();g.strokeRect(x+11,y+11,10,10);}}
  else if(kind==='wainscot'){g.fillStyle=sh(.12);g.fillRect(0,h*.62,w,h*.38);g.fillStyle=sh(.2);g.fillRect(0,h*.6,w,3);for(let x=0;x<w;x+=32){g.fillStyle=sh(.08);g.fillRect(x+4,h*.68,24,h*.26);g.fillStyle=sh(.18);g.fillRect(x,h*.62,1.5,h);}}
  else if(kind==='pinstripe'){g.fillStyle=sh(.16);for(let x=0;x<w;x+=12)g.fillRect(x,0,1.2,h);}
  else if(kind==='goose'){g.fillStyle=sh(.13);for(let y=0;y<h;y+=42)for(let x=0;x<w;x+=42){const ox=x+((y/42)%2?21:0)+6,oy=y+10;g.beginPath();g.ellipse(ox+12,oy+18,11,7,0,0,7);g.fill();g.fillRect(ox+3,oy+2,4,16);g.beginPath();g.arc(ox+5,oy+3,4,0,7);g.fill();g.fillRect(ox-3,oy+2,4,2.5);}}}));};}
/* ---------- floors: more for the Floor tool ---------- */
const FLX2={cherry:['Cherry planks'],greywash:['Grey-wash planks'],herring:['Herringbone'],marble:['Marble'],hex:['Hex tile'],slate:['Slate'],terrazzo:['Terrazzo'],brickF:['Brick'],cork:['Cork'],shag:['Orange shag'],teal:['Teal carpet'],rubber:['Gym rubber']};
for(const k in FLX2)FLEXTRA.push([k,FLX2[k][0]]);
function flx2Tex(kind){return ROOMTX['fl2'+kind]||(ROOMTX['fl2'+kind]=ctex(128,128,(g,w,h)=>{
 if(kind==='herring'){g.fillStyle='#6a4a2c';g.fillRect(0,0,w,h);for(let y=-64;y<h+64;y+=16)for(let x=-64;x<w+64;x+=32){const v=150+Math.random()*60|0;g.fillStyle=`rgb(${v},${v*.75|0},${v*.5|0})`;g.save();g.translate(x+(y/16%2?16:0),y);g.rotate(Math.PI/4*((x/32+y/16)%2?1:-1));g.fillRect(0,0,30,7);g.restore();}}
 else if(kind==='marble'){g.fillStyle='#f2f0ec';g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,120,130,.25)';for(let i=0;i<7;i++){g.lineWidth=.5+Math.random()*1.5;g.beginPath();let x=Math.random()*w,y=0;g.moveTo(x,y);while(y<h){x+=(Math.random()-.5)*24;y+=8+Math.random()*10;g.lineTo(x,y);}g.stroke();}g.fillStyle='rgba(0,0,0,.12)';g.fillRect(0,0,w,1);g.fillRect(0,0,1,h);g.fillRect(0,63,w,1);g.fillRect(63,0,1,h);}
 else if(kind==='hex'){g.fillStyle='#bdbab4';g.fillRect(0,0,w,h);g.fillStyle='#f4f2ee';const R=9,dx=R*1.732;for(let r=0,y=0;y<h+R;r++,y+=R*1.5)for(let x=(r%2)*dx/2;x<w+dx;x+=dx){g.beginPath();for(let i=0;i<6;i++){const a=Math.PI/6+i*Math.PI/3;g.lineTo(x+Math.cos(a)*(R-1),y+Math.sin(a)*(R-1));}g.fill();}}
 else if(kind==='slate'){g.fillStyle='#2a2c30';g.fillRect(0,0,w,h);for(let y=0;y<2;y++)for(let x=0;x<2;x++){const v=70+Math.random()*30|0;g.fillStyle=`rgb(${v},${v+3},${v+8})`;g.fillRect(x*64+1,y*64+1,62,62);for(let k=0;k<40;k++){g.fillStyle=`rgba(255,255,255,${Math.random()*.06})`;g.fillRect(x*64+Math.random()*60,y*64+Math.random()*60,8,2);}}}
 else if(kind==='terrazzo'){g.fillStyle='#ece6dc';g.fillRect(0,0,w,h);for(let k=0;k<160;k++){g.fillStyle=['#c8504a','#4a7aa8','#e8b84a','#8a8a8a','#2a2a2a','#7ab08a'][k%6];g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,1+Math.random()*3,1+Math.random()*2,Math.random()*3,0,7);g.fill();}}
 else if(kind==='cork'){g.fillStyle='#c89a62';g.fillRect(0,0,w,h);for(let k=0;k<1800;k++){const v=Math.random();g.fillStyle=v<.5?'rgba(120,80,40,.35)':'rgba(230,200,150,.3)';g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5);}}
 else if(kind==='rubber'){g.fillStyle='#2a2a2c';g.fillRect(0,0,w,h);for(let k=0;k<700;k++){g.fillStyle=['#4a4a4e','#3a5a8a','#8a3a3a'][k%3];g.fillRect(Math.random()*w,Math.random()*h,1.5,1.5);}g.fillStyle='rgba(0,0,0,.4)';g.fillRect(0,0,w,1);g.fillRect(0,0,1,h);}}));}
{const _fs=flSrc;flSrc=function(kind){if(!FLX2[kind])return _fs.apply(this,arguments);
 const carpet=c=>{const m=new THREE.MeshStandardMaterial();hsFloorMat(m,'carpet');return [m.map,c,2];};
 switch(kind){case 'cherry':return [plankTex(),0x9a4a32,2];case 'greywash':return [plankTex(),0xb4b0a8,2];case 'brickF':return [TX.brick,0xd8b0a0,2];
  case 'shag':return carpet(0xd87a2a);case 'teal':return carpet(0x3a8a8a);case 'herring':return [flx2Tex(kind),0xffffff,1.6];case 'marble':return [flx2Tex(kind),0xffffff,1.6];
  default:return [flx2Tex(kind),0xffffff,kind==='hex'?1:2];}};}

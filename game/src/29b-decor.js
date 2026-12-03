/* =====================================================================
   DECOR · build mode gets a shop. Buy lawn flamingos, gnomes, lamps, rugs,
   a hammock, a kiddie pool... with bread, place as many as you like, sell
   them back for half. Decor pieces are registered as FURN entries (ids
   'd1', 'd2'...) so the existing build-mode move / rotate / overlap code
   works on them unchanged. SAVE.decor = [{id,k}], positions in SAVE.flay.
   Hobby stations (easel, grill, planter, guitar) are decor too; 28p uses them.
   ===================================================================== */
const DECOR={
 flamingo:{n:'Lawn flamingo',p:5,mood:1,d:'Plastic. Proud.'},
 gnome:{n:'Garden gnome',p:8,mood:1,d:'Marlene has eleven. Now you have one.'},
 plant:{n:'Potted fern',p:6,mood:1,d:'Low maintenance. You will eat it anyway.'},
 rug:{n:'Round rug',p:12,mood:1,d:'Really ties the nest together.'},
 lamp:{n:'Floor lamp',p:15,mood:1,d:'Comes on at dusk.'},
 lights:{n:'String lights',p:12,mood:2,d:'Festive. Year-round. Like a lunatic.'},
 fence:{n:'Picket fence (section)',p:4,mood:0,col:1,d:'White. Two metres. Keeps nobody out.'},
 hedge:{n:'Boxwood hedge',p:10,mood:1,col:1,d:'Clipped square. Linda approves.'},
 birdbath:{n:'Bird bath',p:18,mood:1,col:1,d:'Click it for a quick rinse. Hygiene up.'},
 armchair:{n:'Armchair',p:25,mood:1,col:1,d:'Sit in it (Z) to get cozy. Mood up.'},
 hammock:{n:'Hammock',p:30,mood:2,col:1,d:'Sleep in it (Z). Counts as a bed.'},
 pool:{n:'Kiddie pool',p:20,mood:1,d:'Stand in it. Hygiene up. Dignity down.'},
 aquarium:{n:'Aquarium',p:35,mood:2,col:1,d:'You watch the fish. The fish watch you.'},
 easel:{n:'Easel & paints',p:20,mood:0,col:1,hobby:'painting',d:'Hobby: painting. Click it to paint.'},
 grill:{n:'Charcoal grill',p:30,mood:0,col:1,hobby:'cooking',d:'Hobby: cooking. Hold food and click it.'},
 planter:{n:'Planter box',p:10,mood:0,col:1,hobby:'gardening',d:'Hobby: gardening. Click it to plant.'},
 guitar:{n:'Guitar on a stand',p:40,mood:0,col:1,hobby:'guitar',d:'Hobby: guitar. Click it to play.'}};
const DECORK=Object.keys(DECOR);
if(!Array.isArray(SAVE.decor))SAVE.decor=[];if(!SAVE.flay)SAVE.flay={};
const DMESH={};// id -> extras (lamp bulb, aquarium fish, planter crop...)
function decorMesh(k,id){const g=new THREE.Group();const W=M(0xffffff);
 const ex={};
 switch(k){
  case 'flamingo':{const p=M(0xff6fa8);sph(.16,p,0,.55,0,g,10,8).scale.set(1.3,.9,.9);cyl(.03,.035,.35,p,.12,.78,0,g,6).rotation.z=-.3;sph(.07,p,.2,.96,0,g,8,6);cone(.03,.1,M(0x222222),.28,.94,0,g,6).rotation.z=-1.6;for(const z of [-.04,.04])cyl(.01,.01,.45,M(0x333333),0,.22,z,g,4);break;}
  case 'gnome':{cyl(.12,.15,.28,M(0x2f6bd6),0,.14,0,g,10);sph(.1,M(0xf0c8a0),0,.36,0,g,10,8);cone(.12,.3,M(0xd63a2f),0,.58,0,g,10);cone(.09,.16,W,0,.27,.07,g,8).rotation.x=Math.PI;break;}
  case 'plant':{cyl(.17,.13,.3,M(0xb5653a),0,.15,0,g,10);for(let i=0;i<7;i++){const l=cone(.06,.5,M(0x3f8f3a),Math.cos(i)*.08,.5,Math.sin(i)*.08,g,5);l.rotation.set(Math.cos(i*1.7)*.5,0,Math.sin(i*1.7)*.5);}break;}
  case 'rug':{const r=cyl(.9,.9,.02,M(0xc0563a),0,.012,0,g,24);r.castShadow=false;cyl(.65,.65,.025,M(0xe8c25a),0,.014,0,g,24).castShadow=false;cyl(.35,.35,.03,M(0x2f6b6b),0,.016,0,g,20).castShadow=false;break;}
  case 'lamp':{cyl(.16,.18,.04,M(0x333333),0,.02,0,g,12);cyl(.02,.02,1.4,M(0x333333),0,.72,0,g,6);const sh=cyl(.14,.22,.26,M(0xf3e6c4,{emi:0xffd98a,emissiveIntensity:0}),0,1.5,0,g,14);ex.glow=[sh.material];break;}
  case 'lights':{for(const x of [-1,1])cyl(.03,.03,1.8,M(0x6b4a2c),x,.9,0,g,6);const mats=[];for(let i=0;i<9;i++){const t=i/8;const m=M([0xff5a5a,0xffd23f,0x5ad1ff,0x7ed97e][i%4],{emi:[0xff5a5a,0xffd23f,0x5ad1ff,0x7ed97e][i%4],emissiveIntensity:0});mats.push(m);sph(.04,m,-1+t*2,1.75-Math.sin(t*Math.PI)*.25,0,g,6,4);}ex.glow=mats;break;}
  case 'fence':{for(const x of [-.9,-.45,0,.45,.9]){box(.09,.7,.04,W,x,.35,0,g);cone(.065,.1,W,x,.75,0,g,4);}box(2,.07,.03,W,0,.5,.03,g);box(2,.07,.03,W,0,.2,.03,g);break;}
  case 'hedge':box(1.4,.8,.6,M(0x2f6b2a),0,.4,0,g);break;
  case 'birdbath':{cyl(.08,.12,.75,M(0xbdb8ad),0,.38,0,g,10);cyl(.38,.2,.12,M(0xbdb8ad),0,.8,0,g,16);cyl(.32,.32,.02,M(0x6fb7d8,{roughness:.2}),0,.85,0,g,16);break;}
  case 'armchair':{const c=M(0x7a4fa0);box(.9,.4,.8,c,0,.2,0,g);box(.9,.6,.2,c,0,.7,-.3,g);box(.18,.32,.8,c,-.4,.55,0,g);box(.18,.32,.8,c,.4,.55,0,g);break;}
  case 'hammock':{for(const x of [-1.1,1.1]){cyl(.05,.05,1.3,M(0x6b4a2c),x,.65,0,g,6);}const h=box(1.8,.06,.7,M(0xe8d6a8),0,.55,0,g);h.scale.y=1;cyl(.36,.36,1.9,M(0xe8d6a8),0,.75,0,g,12,).scale.set(1,1,.35);g.children[g.children.length-1].rotation.z=Math.PI/2;break;}
  case 'pool':{const p=cyl(.8,.75,.25,M(0x4fb3e8),0,.125,0,g,20);const w=cyl(.72,.72,.02,M(0x9fe0ff,{roughness:.15}),0,.2,0,g,20);w.castShadow=false;ex.water=w;break;}
  case 'aquarium':{box(.9,.5,.4,M(0x3a2a1c),0,.25,0,g);const t=box(.86,.5,.36,new THREE.MeshStandardMaterial({color:col(0x8fd3ff),transparent:true,opacity:.45,roughness:.1}),0,.76,0,g);t.castShadow=false;ex.fish=[];for(let i=0;i<3;i++){const f=sph(.035,M([0xff8a1f,0xffd23f,0x5ad1ff][i]),0,.7,0,g,6,4);f.scale.set(1.6,1,.6);ex.fish.push(f);}break;}
  case 'easel':{const w=M(0x8a6a44);for(const x of [-.25,.25]){const l=cyl(.025,.025,1.5,w,x,.72,.05,g,5);l.rotation.x=-.12;}const bl=cyl(.025,.025,1.4,w,0,.7,-.25,g,5);bl.rotation.x=.3;const cv=box(.6,.5,.03,M(0xfaf6ea),0,1.05,.1,g);cv.rotation.x=-.12;ex.canvas=cv;break;}
  case 'grill':{for(const a of [0,2.1,4.2]){const l=cyl(.02,.02,.7,M(0x222222),Math.cos(a)*.22,.35,Math.sin(a)*.22,g,5);l.rotation.set(Math.sin(a)*.2,0,-Math.cos(a)*.2);}const b=sph(.32,M(0x222222,{roughness:.5}),0,.72,0,g,14,8);b.scale.y=.6;box(.5,.02,.5,M(0x888888),0,.78,0,g);break;}
  case 'planter':{box(1.2,.35,.5,M(0x7a5232),0,.175,0,g);box(1.1,.04,.42,M(0x3b2a1a),0,.35,0,g);const crop=new THREE.Group();crop.position.y=.36;g.add(crop);ex.crop=crop;break;}
  case 'guitar':{const w=M(0x2a2a2a);box(.3,.05,.25,w,0,.03,0,g);cyl(.015,.015,.8,w,0,.4,-.08,g,5);const body=M(0xc0703a);const b1=sph(.17,body,0,.45,0,g,12,8);b1.scale.z=.35;const b2=sph(.13,body,0,.67,0,g,12,8);b2.scale.z=.35;box(.05,.5,.03,M(0x5a3a1a),0,1,0,g);break;}}
 g.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});DMESH[id]=ex;return g;}
/* collision footprint, local to the piece (before rotation) */
const DFOOT={fence:[1,.08],hedge:[.7,.3],birdbath:[.3,.3],armchair:[.45,.4],hammock:[1.15,.35],aquarium:[.45,.2],easel:[.3,.3],grill:[.3,.3],planter:[.6,.25],guitar:[.18,.15]};
let decorN=SAVE.decor.reduce((m,d)=>Math.max(m,+String(d.id).slice(1)||0),0);
function decorBuild(rec){const D=DECOR[rec.k];if(!D)return;const id=rec.id;if(FURN[id])return;const L=SAVE.flay&&SAVE.flay[id];const x=L?L.x:FO.x+2.5,z=L?L.z:FO.z;
 const g=decorMesh(rec.k,id);g.position.set(x,0,z);scene.add(g);g.userData.c0={x,z};FURN[id]=g;FNAME[id]=D.n;FCOL[id]=[];FCOL0[id]=[];
 const f=DFOOT[rec.k];if(D.col&&f){const c=addCol(x-f[0],x+f[0],z-f[1],z+f[1],rec.k==='fence'||rec.k==='hedge'?.9:1.2);FCOL[id].push(c);FCOL0[id].push({x0:c.x0,x1:c.x1,z0:c.z0,z1:c.z1});}
 furnApply(id);}
function decorFits(id){const L=furnLay(id);if(!L)return false;if(!INSIDE&&inPond(L.x,L.z,1.25))return false;const r=Math.hypot(L.x-FO.x,L.z-FO.z);if(r>LOTR-.8||r<2.2)return false;const mine=FCOL[id]||[];
 for(const o of fbItems()){if(o===id||!FURN[o])continue;const M2=furnLay(o);if(M2&&Math.hypot(M2.x-L.x,M2.z-L.z)<1.6)return false;for(const c of mine)for(const d of FCOL[o]||[])if(c.x0<d.x1+.1&&c.x1>d.x0-.1&&c.z0<d.z1+.1&&c.z1>d.z0-.1)return false;}
 for(const c of mine)for(const w of CL){if(w.h<=0||mine.includes(w)||Object.values(FCOL).some(a=>a.includes(w)))continue;if(c.x0<w.x1&&c.x1>w.x0&&c.z0<w.z1&&c.z1>w.z0)return false;}return true;}
function decorPlace(id){for(let r=2.6;r<LOTR-.8;r+=.7)for(let a=0;a<6.28;a+=.45){SAVE.flay[id]={x:Math.round((FO.x+Math.cos(a)*r)*2)/2,z:Math.round((FO.z+Math.sin(a)*r)*2)/2,r:0};furnApply(id);if(decorFits(id))return true;}return false;}
function decorFree(){return {x:FO.x+3,z:FO.z};}
function decorBuy(k){const D=DECOR[k];if(!D)return;if((SAVE.bread|0)<D.p){toast(`<em>${esc(D.n)}</em>That’s ${D.p} bread. You have ${SAVE.bread|0}.`,'bad');return;}
 addBread(-D.p,'Bought: '+D.n,true);const id='d'+(++decorN);const p=decorFree();SAVE.flay[id]={x:p.x,z:p.z,r:0};const rec={id,k};SAVE.decor.push(rec);decorBuild(rec);if(!decorPlace(id))toast('<em>Tight squeeze.</em>There wasn’t a free spot, so it’s on top of something. Move it.');persist();
 if(FB.on){FB.list=fbItems();FB.sel=id;fbUI();}sTone(null,700,1000,.12,'triangle',.08);toast(`<em>${esc(D.n)}</em>${esc(D.d)}`);}
function decorSell(id){const i=SAVE.decor.findIndex(d=>d.id===id);if(i<0)return false;const rec=SAVE.decor[i];const D=DECOR[rec.k];SAVE.decor.splice(i,1);
 const g=FURN[id];if(g&&g.parent)g.parent.remove(g);for(const c of FCOL[id]||[])c.h=-1;CLG.dirty=true;delete FURN[id];delete FCOL[id];delete FCOL0[id];delete DMESH[id];if(SAVE.flay)delete SAVE.flay[id];
 const back=Math.floor(D.p/2);if(back)addBread(back,'Sold back: '+D.n,true);persist();toast(`<em>Sold.</em>${esc(D.n)} · ${back} bread back.`);if(FB.on){FB.list=fbItems();FB.sel=FB.list[0]||null;if(FB.helper){scene.remove(FB.helper);FB.helper=null;}fbUI();}return true;}
for(const rec of SAVE.decor)decorBuild(rec);
/* build mode: decor joins the movable list; C opens the shop; X sells decor */
{const _fv=fbValid;fbValid=function(id){const L=furnLay(id);if(L&&!HOME.own&&inPond(L.x,L.z,1.2))return false;return _fv(id);};}
{const _fi=fbItems;fbItems=function(){return _fi().concat(SAVE.decor.map(d=>d.id).filter(id=>FURN[id]));};}
{fbCan=function(){return onFoot()&&!G.prison&&(HOME.own?!!reHomeInside():dist(goose.pos,NEST)<12&&!INSIDE);};}
{const _fe=fbEnter;fbEnter=function(){const r=_fe();if(r&&!FB.sel)decorShop(true);return r;};}
{const _fk=fbKey;fbKey=function(code){if(FB.on){if(code==='KeyC'){decorShop();return true;}if(code==='KeyX'&&FB.sel&&String(FB.sel)[0]==='d'&&DECOR[(SAVE.decor.find(d=>d.id===FB.sel)||{}).k]){decorSell(FB.sel);return true;}if(code==='Enter'||code==='KeyB'||code==='Escape'){const s=$('decshop');if(s)s.style.display='none';}}return _fk(code);};}
{const _fu=fbUI;fbUI=function(){_fu();const e=$('fbui');if(!e||!FB.on)return;const d=FB.sel&&String(FB.sel)[0]==='d';e.querySelector('div:last-child').innerHTML+=` · <b>C</b> shop for decor${d?' · <b>X</b> sell this back (half price)':''}`;if(!FB.sel)e.children[1].textContent='Nothing to move yet. Press C to shop.';};}
{const _fr=furnRehome;furnRehome=function(){_fr();for(const rec of SAVE.decor){const p=decorFree();SAVE.flay[rec.id]={x:p.x,z:p.z,r:0};decorBuild(rec);decorPlace(rec.id);}persist();};}
function decorShop(open){const e=sbEl('decshop','position:fixed;right:16px;top:50%;transform:translateY(-50%);width:min(320px,44vw);max-height:76vh;overflow:auto;padding:12px;border-radius:14px;background:rgba(18,20,26,.94);color:#eee;font:13px Inter,Arial;z-index:62;display:none');
 if(!open&&e.style.display==='block'){e.style.display='none';return;}
 e.innerHTML=`<div style="color:#f2c230;letter-spacing:.08em;font-size:11px;font-weight:700;margin-bottom:6px">DECOR · YOU HAVE ${SAVE.bread|0} BREAD</div>`+DECORK.map(k=>{const D=DECOR[k];const n=SAVE.decor.filter(d=>d.k===k).length;return `<button data-dk="${k}" style="display:block;width:100%;text-align:left;margin:4px 0;padding:8px 10px;border-radius:9px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#eee;font:inherit;cursor:pointer"${(SAVE.bread|0)<D.p?' disabled style="opacity:.5"':''}><b>${esc(D.n)}</b> <span style="float:right;color:#f2c230">${D.p} 🍞</span><br><small style="color:#aaa">${esc(D.d)}${n?` · you have ${n}`:''}</small></button>`;}).join('')+`<div style="color:#888;font-size:11px;margin-top:6px">C closes this. Pieces land on a free spot; move them like furniture.</div>`;
 e.style.display='block';e.querySelectorAll('[data-dk]').forEach(b=>b.onclick=ev=>{ev.stopPropagation();decorBuy(b.dataset.dk);decorShop(true);});}
/* mood: a nice place is nice */
function decorMood(){let m=0;for(const d of SAVE.decor)m+=(DECOR[d.k]||{}).mood||0;return Math.min(8,m);}
{const _mv=moodVal;moodVal=function(){let m=_mv();if(SAVE.decor.length)m=clamp(m+decorMood(),0,100);if(has('cozy'))m=clamp(m+6,0,100);return m;};}
BUFFN.cozy='Cozy';BUFFTX.cozy='Armchair. Mood up.';
const DINT={birdbath:1.3,aquarium:1.4,easel:1.5,grill:1.5,planter:1.5,guitar:1.5};
function decorFocus(){let b=null,bd=1e9;for(const d of SAVE.decor){const r=DINT[d.k];if(!r)continue;const g=FURN[d.id];if(!g||!g.parent)continue;const dd=Math.hypot(g.position.x-goose.pos.x,g.position.z-goose.pos.z);if(dd<r&&dd<bd){bd=dd;b=d;}}return b;}
function decorNear(k,r){let b=null,bd=r;for(const d of SAVE.decor){if(k&&d.k!==k)continue;const g=FURN[d.id];if(!g||!g.parent)continue;const dd=Math.hypot(g.position.x-goose.pos.x,g.position.z-goose.pos.z);if(dd<bd){bd=dd;b=d;}}return b;}
/* hammock: a bed. armchair: sitting gets cozy. */
{const _rb=reInBed;reInBed=function(){return _rb()||!!decorNear('hammock',1.6);};}
DET.tick.push(dt=>{const g=goose;if(!G.started||FB.on)return;
 if(g.sit&&!g.sleep&&decorNear('armchair',1.3)&&!has('cozy'))buff('cozy',180);
 const P=decorNear('pool',.85);if(P&&!g.air&&!g.swim){LF.hyg=Math.min(100,LF.hyg+dt*2.5);if(Math.random()<dt*3)puff(V(g.pos.x+rand(-.3,.3),.25,g.pos.z+rand(-.3,.3)),1,0xbfe6ff);if(!SAVE.det.pool){SAVE.det.pool=1;toast('<em>Kiddie pool</em>Twelve inches of water. You are a waterfowl. This is beneath you. It feels great.');}}
 const night=G.time<6.5||G.time>18.5;for(const d of SAVE.decor){const ex=DMESH[d.id];if(!ex)continue;if(ex.glow)for(const m of ex.glow){const t=night?(d.k==='lamp'?1.6:2.2):0;if(m.emissiveIntensity!==t)m.emissiveIntensity=t;}
  if(ex.fish)ex.fish.forEach((f,i)=>{const a=G.t*(.6+i*.25)+i*2;f.position.set(Math.sin(a)*.3,.62+i*.1,Math.cos(a*1.3)*.1);f.rotation.y=a+Math.PI/2;});}});
DET.prompt.push(()=>{if(goose.holding||FB.on)return null;const f=decorFocus();if(f&&f.k==='birdbath')return '<span class="kbd">Click</span> Splash in the bird bath';if(f&&f.k==='aquarium')return '<span class="kbd">Click</span> Look at the fish';return null;});
DET.peck.push(()=>{if(goose.holding)return false;const f=decorFocus();if(f&&f.k==='birdbath'){goose.peckT=.3;LF.hyg=Math.min(100,LF.hyg+12);for(let i=0;i<5;i++)puff(V(goose.pos.x+rand(-.3,.3),.9,goose.pos.z+rand(-.3,.3)),1,0xbfe6ff);sNoise(goose.pos,{len:.3,type:'bandpass',f:1600,vol:.25});toast('<em>Bird bath</em>A quick rinse. Hygiene up. A sparrow is furious.');return true;}
 if(f&&f.k==='aquarium'){goose.peckT=.25;toast('<em>Aquarium</em>'+pick(['The orange one is looking at you. You are looking at the orange one. Neither of you blinks.','One of them is named Gary now.','They’re fine. They don’t know about the outside.','You tap the glass. A small fish files a complaint.']));return true;}return false;});

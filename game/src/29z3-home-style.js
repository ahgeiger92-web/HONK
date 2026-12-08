/* ---------- house build mode: paint the walls, change the floor ----------
   Inside a home you own, build mode (B) gets a second panel: wallpaper pattern and colour, and a floor (planks in
   three stains, tile, carpet, checkerboard). Each change costs a little cash, is undone by Esc with the rest of
   build mode, and is kept per house in SAVE.hstyle. buildRoom (18) keeps I.wallMat and I.floorMesh for this. */
if(!SAVE.hstyle)SAVE.hstyle={};
const HSWALL=[['Eggshell',0xf1ead8],['Sage',0xb9c9a8],['Duck-egg',0xb8d8d6],['Butter',0xf2dc8c],['Blush',0xf0c4c0],['Lavender',0xc9bfe0],['Slate',0x7d8a96],['Brick red',0xa8584a],['Forest',0x4f6b4a],['Navy',0x3a4a6a],['Charcoal',0x4a4a4c],['Goose white',0xffffff]];
const HSPAT=[['plain','Paint'],['stripe','Stripes'],['damask','Damask'],['floral','Floral']];
const HSFLOOR=[['oak','Oak planks'],['walnut','Walnut planks'],['pale','Pale planks'],['tile','Tile'],['carpet','Carpet'],['checker','Checkerboard']];
const HSPRICE={wall:25,floor:40};
const HSTX={};
function hsFloorMat(m,kind,w,d){const T={oak:[plankTex(),0xc89a6a],walnut:[plankTex(),0x7a5236],pale:[plankTex(),0xe8d8bc],tile:[TX.tile,0xffffff],
  carpet:[HSTX.carpet||(HSTX.carpet=ctex(128,128,(g,W,H)=>{g.fillStyle='#ffffff';g.fillRect(0,0,W,H);for(let i=0;i<2600;i++){const v=225+Math.random()*30|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(Math.random()*W,Math.random()*H,1.5,1.5);}})),0x8a6a7a],
  checker:[HSTX.check||(HSTX.check=ctex(64,64,(g,W,H)=>{for(let y=0;y<2;y++)for(let x=0;x<2;x++){g.fillStyle=(x+y)%2?'#2a2a2c':'#f1ede4';g.fillRect(x*32,y*32,32,32);}})),0xffffff]}[kind]||[plankTex(),0xc89a6a];
 m.map=T[0];m.color.copy(col(T[1]));m.roughness=kind==='tile'||kind==='checker'?.35:kind==='carpet'?1:.6;m.needsUpdate=true;}
function hsApply(id){const I=REI[id],st=SAVE.hstyle[id];if(!I||!st)return;
 if(st.wall&&I.wallMat){I.wallMat.map=wallpaperTex(st.wall.pat||'plain');I.wallMat.color.copy(col(st.wall.hex));I.wallMat.needsUpdate=true;}
 if(st.floor&&I.floorMesh)hsFloorMat(I.floorMesh.material,st.floor,I.roomW,I.roomD);}
/* remember the originals so a fresh game (or Esc) can put them back */
const HS0={};for(const id in REI){const I=REI[id];HS0[id]={wm:I.wallMat&&{map:I.wallMat.map,c:I.wallMat.color.clone()},fm:I.floorMesh&&{map:I.floorMesh.material.map,c:I.floorMesh.material.color.clone(),r:I.floorMesh.material.roughness}};}
for(const id in SAVE.hstyle)hsApply(id);
function hsReset(id){const I=REI[id],o=HS0[id];if(!I||!o)return;if(o.wm){I.wallMat.map=o.wm.map;I.wallMat.color.copy(o.wm.c);I.wallMat.needsUpdate=true;}if(o.fm){const m=I.floorMesh.material;m.map=o.fm.map;m.color.copy(o.fm.c);m.roughness=o.fm.r;m.needsUpdate=true;}}
function hsHere(){return FB.on&&HOME.own&&reHomeInside()?HOME.own:null;}
function hsUI(){const id=hsHere();let e=$('hsui');
 if(!id){if(e)e.style.display='none';return;}
 if(!e){e=document.createElement('div');e.id='hsui';e.style.cssText='position:fixed;left:18px;top:282px;width:262px;max-height:calc(100vh - 400px);overflow:auto;padding:12px 14px;border-radius:12px;background:rgba(18,20,26,.92);color:#eee;font:600 12px Inter,Arial;z-index:61;pointer-events:auto';document.body.appendChild(e);
  e.addEventListener('mousedown',ev=>ev.stopPropagation());
  e.addEventListener('click',ev=>{const b=ev.target.closest('[data-w],[data-p],[data-f]');if(!b)return;const id=hsHere();if(!id)return;const st=SAVE.hstyle[id]||(SAVE.hstyle[id]={});
   if(b.dataset.w||b.dataset.p){const nw={pat:b.dataset.p||(st.wall&&st.wall.pat)||'plain',hex:b.dataset.w?+b.dataset.w:(st.wall?st.wall.hex:0xf1ead8)};if(st.wall&&st.wall.pat===nw.pat&&st.wall.hex===nw.hex)return;
    if(!HSB.paid.wall&&!spendCash(HSPRICE.wall,'Paint')){toast(`<em>Paint costs ${money(priceOf(HSPRICE.wall))}.</em>You have ${money(SAVE.cash)}. The walls stay as they are.`);return;}HSB.paid.wall=true;st.wall=nw;if(typeof fpPaintAll==='function')fpPaintAll(id);}
   else{if(st.floor===b.dataset.f)return;if(!HSB.paid.floor&&!spendCash(HSPRICE.floor,'Flooring')){toast(`<em>A new floor costs ${money(priceOf(HSPRICE.floor))}.</em>You have ${money(SAVE.cash)}.`);return;}HSB.paid.floor=true;st.floor=b.dataset.f;}
   hsApply(id);sNoise(goose.pos,{len:.18,type:'bandpass',f:900,vol:.18});hsUI();});}
 const st=SAVE.hstyle[id]||{},wh=st.wall?st.wall.hex:null,wp=st.wall?st.wall.pat:null;
 const k=JSON.stringify([id,st,HSB.paid]);if(e._k===k&&e.style.display==='block')return;e._k=k;e.style.display='block';
 const sw=(h,n)=>`<button data-w="${h}" title="${n}" style="width:30px;height:30px;border-radius:50%;cursor:pointer;background:#${h.toString(16).padStart(6,'0')};border:${wh===h?'3px solid #f2c230':'2px solid #222'}"></button>`;
 const chip=(a,v,t,on)=>`<button ${a}="${v}" style="padding:5px 9px;border-radius:14px;cursor:pointer;font:700 11px Inter,Arial;border:1px solid ${on?'#f2c230':'#444'};background:${on?'#f2c230':'#262a30'};color:${on?'#111':'#ddd'}">${t}</button>`;
 e.innerHTML=`<div style="color:#f2c230;letter-spacing:.08em;font-size:11px;margin-bottom:6px">EVERY WALL · ${HSB.paid.wall?'paid for this visit':money(priceOf(HSPRICE.wall))}</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">${HSWALL.map(([n,h])=>sw(h,n)).join('')}</div>
 <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:14px">${HSPAT.map(([p,t])=>chip('data-p',p,t,wp===p)).join('')}</div>
 <div style="color:#f2c230;letter-spacing:.08em;font-size:11px;margin-bottom:6px">FLOOR · ${HSB.paid.floor?'paid for this visit':money(priceOf(HSPRICE.floor))}</div><div style="display:flex;flex-wrap:wrap;gap:5px">${HSFLOOR.map(([f,t])=>chip('data-f',f,t,st.floor===f)).join('')}</div>
 <div style="font-weight:400;color:#999;margin-top:10px;line-height:1.5">Pay once per build session, then try as many as you like. You hold the brush in your beak. It shows.</div>`;}
const HSB={paid:{},backup:null};
{const _e=fbEnter;fbEnter=function(){const r=_e.apply(this,arguments);if(FB.on){HSB.paid={};HSB.backup=JSON.stringify(SAVE.hstyle);}hsUI();return r;};}
{const _x=fbExit;fbExit=function(save){const id=HOME.own;if(!save&&HSB.backup!==null){const before=JSON.parse(HSB.backup);SAVE.hstyle=before;if(id){hsReset(id);hsApply(id);}}HSB.backup=null;const r=_x.apply(this,arguments);hsUI();return r;};}
{const _u=fbUI;fbUI=function(){_u.apply(this,arguments);hsUI();};}

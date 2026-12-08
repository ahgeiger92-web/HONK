/* =====================================================================
   BUILD MODE, ISOMETRIC
   B at the nest (or inside the home you own) switches to an isometric view of the lot or the room: a long lens from
   far off at the true isometric angle, the goose hidden, walls cut down to waist height and the fog off.
   Everything is mouse-driven:
   - click an object to select it, drag it to move it (0.25 m snap); a panel has rotate buttons, colours, sell/reset
   - click a wall (in a home) to open the walls & floor panel (29z3's paint, pattern and floor choices)
   - the shop is a strip along the bottom with a picture of each item: click one, then click where it goes
   - R or the ⟲ ⟳ buttons turn the view; the wheel zooms; Q/E still rotate the selection; Enter saves, Esc cancels
   Colours are saved per piece in SAVE.flay[id].c and applied by furnApply, so Esc puts the old colours back.
   The old keyboard flow (29-prompts-tick, 29b, 29z3, 29zd) still runs underneath: this layer replaces its UI.
   ===================================================================== */
const BMI={yaw:Math.PI/4,zoom:1,drag:null,place:null,wall:false,thumbs:{},cx:0,cz:0,size:10,fog:null,clip:null};
const BMCOL=[null,0xf4f1ea,0x2a2a2c,0xb03a2e,0xe07a2a,0xf2c230,0x5a8a3a,0x2e7a7a,0x2c5fa8,0x6a4a9a,0xe890b0,0x8a5a3a,0x9aa0a6];
/* colour a piece: each mesh's colour becomes the chosen colour, keeping its own light and dark */
function furnTint(id,hex){const g=FURN[id];if(!g)return;g.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;const m=o.material;
  if(hex==null){if(o.userData.bmOrig){const ex=DMESH[id];if(ex&&ex.glow){const k=ex.glow.indexOf(o.material);if(k>=0)ex.glow[k]=o.userData.bmOrig;}o.material=o.userData.bmOrig;o.userData.bmOrig=null;}return;}
  if(!o.userData.bmOrig){o.userData.bmOrig=m;o.material=m.clone();const ex=DMESH[id];if(ex&&ex.glow){const k=ex.glow.indexOf(m);if(k>=0)ex.glow[k]=o.material;}}const base=o.userData.bmOrig.color;if(!base)return;
  const l=.25+.75*Math.min(1,(base.r*.3+base.g*.59+base.b*.11)*1.25);o.material.color.set(hex).multiplyScalar(l);if(o.userData.glow&&o.material.emissive)o.material.emissive.set(hex).lerp(col(0xffffff),.35);});}
{const _fa=furnApply;furnApply=function(id){_fa.apply(this,arguments);const L=SAVE.flay&&SAVE.flay[id];furnTint(id,L&&L.c!=null?L.c:null);};}
for(const id in (SAVE.flay||{}))if(FURN[id]&&SAVE.flay[id].c!=null)furnTint(id,SAVE.flay[id].c);
/* where the view centres, and how big the area is */
function bmFrame(){const I=reHomeInside&&reHomeInside()?INSIDE:null;if(I){BMI.cx=I.X(0);BMI.cz=I.Z(0);BMI.size=Math.max(I.w,I.d)*.62+1;}else{BMI.cx=FO.x;BMI.cz=FO.z;BMI.size=LOTR*1.05;}}
{const _fe=fbEnter;fbEnter=function(){const r=_fe.apply(this,arguments);if(!r||!FB.on)return r;
  FB.sel=null;bmFrame();BMI.zoom=1;BMI.drag=null;BMI.place=null;BMI.wall=false;GZ.g.visible=false;
  try{document.exitPointerLock&&document.exitPointerLock();}catch(e){}
  const s=$('decshop');if(s)s.style.display='none';if(FB.helper){scene.remove(FB.helper);FB.helper=null;}bmUI();return r;};}
{const _fx=fbExit;fbExit=function(save){bmCancelPlace();BMI.drag=null;BMI.wall=false;const r=_fx.apply(this,arguments);
  GZ.g.visible=true;bmUI();return r;};}
/* the camera */
{const _cu=camUpdate;camUpdate=function(dt){_cu.apply(this,arguments);if(!FB.on)return;
  const fov=20,D=BMI.size/Math.tan(fov/2*Math.PI/180)/BMI.zoom,el=.6155,h=Math.cos(el)*D;
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
  camera.position.set(BMI.cx+Math.sin(BMI.yaw)*h,Math.sin(el)*D,BMI.cz+Math.cos(BMI.yaw)*h);camera.lookAt(BMI.cx,.3,BMI.cz);if(scene.fog){scene.fog.near=900;scene.fog.far=1800;}};}
function bmTurn(k){BMI.yaw+=k*Math.PI/2;sTone(null,600,640,.05,'triangle',.05);}
/* the old helper box follows the selection; with nothing selected it goes */
{const _fu=fbUpdate;fbUpdate=function(dt){if(FB.on){GZ.g.visible=false;cam.pitch=.85;}_fu.apply(this,arguments);if(FB.on&&!FB.sel&&FB.helper){scene.remove(FB.helper);FB.helper=null;}
  if(FB.on&&BMI.place&&BMI.place.g)BMI.place.g.rotation.y=BMI.place.r*Math.PI/2;};}
/* mouse */
function bmGround(e,y=0){const ray=fbRay(e),p=new THREE.Vector3();return ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-y),p)?p:null;}
function bmY(id){const g=FURN[id];return (g&&g.userData.ceil)||0;}// ceiling lights drag on the ceiling's plane
function bmInArea(x,z){const I=reHomeInside&&reHomeInside()?INSIDE:null;if(I)return Math.abs(x-I.X(0))<I.w/2-.2&&Math.abs(z-I.Z(0))<I.d/2-.2;return Math.hypot(x-FO.x,z-FO.z)<LOTR-.4;}
function bmPick(e){const ray=fbRay(e);const objs=FB.list.map(id=>FURN[id]).filter(o=>o&&o.parent);const hit=ray.intersectObjects(objs,true)[0];if(!hit)return null;let o=hit.object;while(o&&!objs.includes(o))o=o.parent;return FB.list.find(id=>FURN[id]===o)||null;}
fbClick=function(e){if(!FB.on)return false;
 if(e.button===2){if(BMI.place)bmCancelPlace();else if(FB.sel)fbMove(0,0,1);bmUI();return true;}
 if(e.button!==0)return true;
 if(BMI.place){bmPlaceAt(e);return true;}
 const id=bmPick(e);if(id){FB.sel=id;BMI.wall=false;const p=bmGround(e,bmY(id)),L=furnLay(id);BMI.drag={id,ox:p?L.x-p.x:0,oz:p?L.z-p.z:0,moved:false};sTone(null,700,700,.04,'triangle',.05);bmUI();return true;}
 if(fpWallClick(e))return true;
 FB.sel=null;BMI.wall=false;bmUI();return true;};
addEventListener('mousemove',e=>{if(!FB.on)return;
 if(BMI.drag){const p=bmGround(e,bmY(BMI.drag.id));if(!p)return;const x=Math.round((p.x+BMI.drag.ox)*4)/4,z=Math.round((p.z+BMI.drag.oz)*4)/4;if(!bmInArea(x,z))return;const id=BMI.drag.id,L=Object.assign({},furnLay(id));if(L.x===x&&L.z===z)return;L.x=x;L.z=z;SAVE.flay[id]=L;furnApply(id);BMI.drag.moved=true;bmUI(true);return;}
 if(BMI.place&&BMI.place.g){const p=bmGround(e,BMI.place.g.userData.ceil||0);if(p){BMI.place.g.position.set(Math.round(p.x*4)/4,0,Math.round(p.z*4)/4);BMI.place.g.visible=bmInArea(p.x,p.z);}}});
addEventListener('mouseup',e=>{if(BMI.drag){if(BMI.drag.moved)sTone(null,900,880,.03,'square',.03);BMI.drag=null;bmUI();}});
addEventListener('contextmenu',e=>{if(FB.on)e.preventDefault();});
addEventListener('wheel',e=>{if(!FB.on)return;const t=e.target;if(t&&t.closest&&t.closest('#bmshop,#bmsel,#hsui'))return;e.preventDefault();e.stopPropagation();BMI.zoom=clamp(BMI.zoom*(e.deltaY<0?1.12:1/1.12),.6,3);},{capture:true,passive:false});
/* keys on top of the old ones */
{const _fk=fbKey;fbKey=function(code){if(FB.on){if(code==='KeyR'){bmTurn(1);return true;}if(code==='Escape'&&BMI.place){bmCancelPlace();bmUI();return true;}
  if(code==='Delete'||code==='Backspace'){if(FB.sel&&String(FB.sel)[0]==='d')decorSell(FB.sel);bmUI();return true;}
  if(code==='KeyQ'&&BMI.place){BMI.place.r=(BMI.place.r+1)%4;return true;}if((code==='KeyE')&&BMI.place){BMI.place.r=(BMI.place.r+3)%4;return true;}
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(code)&&!FB.sel)return true;}
 const r=_fk(code);if(FB.on)bmUI();return r;};}
/* buying: click a picture, click the ground */
function bmCancelPlace(){if(BMI.place){if(BMI.place.g&&BMI.place.g.parent)BMI.place.g.parent.remove(BMI.place.g);delete DMESH['bmghost'];BMI.place=null;}}
function bmStartPlace(k){bmCancelPlace();const D=DECOR[k];if(!D)return;if((SAVE.bread|0)<D.p){toast(`<em>${esc(D.n)}</em>That’s ${D.p} bread. You have ${SAVE.bread|0}.`,'bad');return;}
 const g=decorMesh(k,'bmghost');g.traverse(o=>{if(o.isMesh&&o.material){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.55;o.material.depthWrite=false;}});g.visible=false;scene.add(g);
 BMI.place={k,g,r:0};FB.sel=null;BMI.wall=false;bmUI();}
function bmPlaceAt(e){const P=BMI.place;if(!P)return;const p=bmGround(e,(P.g&&P.g.userData.ceil)||0);if(!p||!bmInArea(p.x,p.z)){toast('<em>Not there.</em>It has to go inside the '+(reHomeInside&&reHomeInside()?'room':'lot')+'.');return;}
 const D=DECOR[P.k];if((SAVE.bread|0)<D.p){toast(`<em>${esc(D.n)}</em>That’s ${D.p} bread. You have ${SAVE.bread|0}.`,'bad');bmCancelPlace();bmUI();return;}
 const id='d'+(++decorN),x=Math.round(p.x*4)/4,z=Math.round(p.z*4)/4;SAVE.flay[id]={x,z,r:P.r};const rec={id,k:P.k};SAVE.decor.push(rec);decorBuild(rec);furnApply(id);FB.list=fbItems();addBread(-D.p,'Bought: '+D.n,true);
 if(!fbValid(id)){decorSell(id);addBread(Math.ceil(D.p/2),'Refund',true);toast('<em>Doesn’t fit.</em>Something’s in the way. Try a clearer spot.','bad');FB.list=fbItems();bmUI();return;}
 persist();sTone(null,700,1000,.12,'triangle',.08);toast(`<em>${esc(D.n)}</em>${esc(D.d)}`);
 bmCancelPlace();FB.sel=id;bmUI();}
decorShop=function(){bmUI();};
/* pictures of the shop items, drawn once with a small renderer of their own */
function bmThumbs(){if(BMI.thumbsDone)return;BMI.thumbsDone=true;let r;try{r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});}catch(e){return;}
 r.setSize(112,112);r.setPixelRatio(1);const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0x8a8070,1.6));const dl=new THREE.DirectionalLight(0xffffff,1.6);dl.position.set(3,5,4);sc.add(dl);
 const cm=new THREE.PerspectiveCamera(28,1,.05,60);
 for(const k of DECORK){const g=decorMesh(k,'bmthumb');delete DMESH.bmthumb;sc.add(g);const bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3()),s=bb.getSize(new THREE.Vector3()),R=Math.max(s.x,s.y,s.z)*.5+.05;
  const d=R/Math.tan(14*Math.PI/180)*1.05;cm.position.set(c.x+d*.62,c.y+d*.5,c.z+d*.62);cm.lookAt(c);r.render(sc,cm);try{BMI.thumbs[k]=r.domElement.toDataURL('image/png');}catch(e){}sc.remove(g);}
 r.dispose();try{r.forceContextLoss();}catch(e){}}
/* the panels */
const BMCSS='background:rgba(18,20,26,.93);color:#eee;font:600 12px Inter,Arial;border-radius:12px;z-index:62';
function bmUI(light){const on=FB.on;['fbui','decshop'].forEach(i=>{const e=$(i);if(e)e.style.display='none';});
 ['obj','feed','chatfeed','prompt','menace','clock'].forEach(i=>{const e=$(i);if(e)e.style.visibility=on?'hidden':'';});
 const top=sbEl('bmtop','position:fixed;left:50%;top:14px;transform:translateX(-50%);padding:8px 10px 6px 16px;display:none;align-items:center;justify-content:center;flex-wrap:wrap;gap:8px;max-width:calc(100vw - 32px);'+BMCSS);
 const shop=sbEl('bmshop','position:fixed;left:50%;bottom:14px;transform:translateX(-50%);width:min(980px,calc(100vw - 32px));padding:10px 12px;display:none;'+BMCSS);
 const sel=sbEl('bmsel','position:fixed;right:16px;top:50%;transform:translateY(-50%);width:230px;padding:12px 14px;display:none;'+BMCSS);
 if(!on){top.style.display=shop.style.display=sel.style.display='none';return;}
 for(const e of [top,shop,sel])if(!e._bm){e._bm=1;e.addEventListener('mousedown',ev=>ev.stopPropagation());e.addEventListener('click',ev=>bmClickUI(ev));}
 const btn=(a,t,st)=>`<button ${a} style="white-space:nowrap;padding:6px 11px;border-radius:9px;border:1px solid #444;background:#262a30;color:#eee;font:700 12px Inter,Arial;cursor:pointer;${st||''}">${t}</button>`;
 top.style.display='flex';
 const hint=(BMI.place?null:fpHint())||(BMI.place?`Click to place the ${esc(DECOR[BMI.place.k].n.toLowerCase())} · Q/E turn it · right-click cancels`:BMI.wall?'Floor and house paint (every wall at once)':FB.sel?'Drag to move · right-click turns it':'Click something to move it'+(reHomeInside&&reHomeInside()?', or click a wall to paint it':''));
 top.innerHTML=`<b style="color:#f2c230;letter-spacing:.08em;font-size:11px;white-space:nowrap">BUILD MODE</b><span style="font-weight:400;color:#bbb;flex-basis:100%;text-align:center;order:9;font-size:11.5px">${hint}</span>${fpTopHTML(btn)}${btn('data-bm="turnL" title="Turn the view"','⟲')}${btn('data-bm="turnR" title="Turn the view (R)"','⟳')}${btn('data-bm="cancel"','Cancel')}${btn('data-bm="done"','Done','background:#f2c230;color:#111;border-color:#f2c230')}`;
 // the selected piece
 const id=FB.sel;if(id&&FURN[id]){const L=furnLay(id)||{},ok=fbValid(id),dec=String(id)[0]==='d'&&SAVE.decor.find(d=>d.id===id);sel.style.display='block';
  if(!light||!sel._id||sel._id!==id){sel._id=id;sel.innerHTML=`<div style="color:#f2c230;letter-spacing:.08em;font-size:11px;margin-bottom:4px">SELECTED</div><div style="font-size:14px;margin-bottom:2px">${esc(FNAME[id]||'')}</div><div id="bmok" style="font-weight:400;color:${ok?'#8fe07a':'#ff7a7a'};margin-bottom:10px">${ok?'Fits here.':'Can’t go here. Something’s in the way.'}</div>
   <div style="display:flex;gap:6px;margin-bottom:12px">${btn('data-bm="rotL"','⟲ Turn')}${btn('data-bm="rotR"','Turn ⟳')}</div>
   <div style="color:#aaa;margin-bottom:6px">Colour</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">${BMCOL.map(h=>`<button data-bmc="${h==null?'':h}" title="${h==null?'Original':''}" style="width:26px;height:26px;border-radius:50%;cursor:pointer;border:${(L.c??null)===h?'3px solid #f2c230':'2px solid #222'};background:${h==null?'conic-gradient(#e44,#ee4,#4e4,#4ee,#44e,#e4e,#e44)':'#'+h.toString(16).padStart(6,'0')}"></button>`).join('')}</div>
   <div style="display:flex;gap:6px;flex-wrap:wrap">${dec?btn('data-bm="sell"',`Sell (${Math.floor(DECOR[dec.k].p/2)} 🍞)`):''}${btn('data-bm="reset"','Reset')}${fpSelExtra(id,btn)}</div>`;}
  else{const o=$('bmok');if(o){o.style.color=ok?'#8fe07a':'#ff7a7a';o.textContent=ok?'Fits here.':'Can’t go here. Something’s in the way.';}}}
 else if(FP.sel){sel.style.display='block';sel._id=null;sel.innerHTML=fpSelHTML(btn);}
 else{sel.style.display='none';sel._id=null;}
 // the shop
 shop.style.display=BMI.wall?'none':'block';if(!light&&!BMI.wall){bmThumbs();const b=SAVE.bread|0;
  shop.innerHTML=`<div style="display:flex;justify-content:space-between;color:#f2c230;letter-spacing:.08em;font-size:11px;margin-bottom:8px"><span>SHOP · CLICK AN ITEM, THEN CLICK WHERE IT GOES</span><span>${b} BREAD</span></div><div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px">`+DECORK.filter(k=>!DECOR[k].ceil||fpHome()).map(k=>{const D=DECOR[k],can=b>=D.p,on=BMI.place&&BMI.place.k===k;
   return `<button data-bk="${k}" title="${esc(D.d)}" style="flex:0 0 96px;padding:6px 4px;border-radius:10px;cursor:${can?'pointer':'default'};border:2px solid ${on?'#f2c230':'rgba(255,255,255,.1)'};background:${on?'rgba(242,194,48,.15)':'rgba(255,255,255,.05)'};color:#eee;font:600 11px Inter,Arial;opacity:${can?1:.45}">${BMI.thumbs[k]?`<img src="${BMI.thumbs[k]}" style="width:80px;height:80px;display:block;margin:0 auto 4px">`:'<div style="height:80px"></div>'}<div style="line-height:1.2;min-height:26px">${esc(D.n)}</div><div style="color:#f2c230">${D.p} 🍞</div></button>`;}).join('')+'</div>';}
 if(typeof hsUI==='function')hsUI();}
function bmClickUI(ev){const b=ev.target.closest('[data-bm],[data-bmc],[data-bk]');if(!b)return;ev.stopPropagation();
 if(b.dataset.bk!==undefined){bmStartPlace(b.dataset.bk);return;}
 if(b.dataset.bmc!==undefined){const id=FB.sel;if(!id)return;const L=Object.assign({},furnLay(id));if(b.dataset.bmc==='')delete L.c;else L.c=+b.dataset.bmc;SAVE.flay[id]=L;furnApply(id);sTone(null,820,860,.05,'triangle',.05);bmUI();return;}
 const a=b.dataset.bm;
 if(a==='turnL')bmTurn(-1);else if(a==='turnR')bmTurn(1);
 else if(a==='rotL'){fbMove(0,0,1);bmUI();}else if(a==='rotR'){fbMove(0,0,-1);bmUI();}
 else if(a==='sell'){if(FB.sel)decorSell(FB.sel);FB.sel=null;bmUI();}
 else if(a==='reset'){if(FB.sel){delete SAVE.flay[FB.sel];furnApply(FB.sel);}bmUI();}
 else if(a==='done')fbKey('Enter');else if(a==='cancel')fbKey('Escape');}
/* the wall panel only shows after you click a wall */
{const _hs=hsUI;hsUI=function(){const e=$('hsui');if(FB.on&&!BMI.wall){if(e)e.style.display='none';return;}_hs.apply(this,arguments);const e2=$('hsui');if(e2&&FB.on){e2.style.top='70px';e2.style.maxHeight='calc(100vh - 110px)';}};}
{const _fu=fbUI;fbUI=function(){_fu.apply(this,arguments);if(FB.on)bmUI();else bmUI();};}

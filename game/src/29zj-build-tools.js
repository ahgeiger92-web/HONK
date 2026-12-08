/* =====================================================================
   BUILD MODE TOOLS · money, a sorted shop, select-all, undo, floor zones
   - Everything in the shop costs dollars now (DECOR[k].usd; the old bread prices ×4 where none is set). Selling gives
     half back in dollars. Drywall is $10 a metre (29zi).
   - The shop has tabs (Furniture, Decor, Lights, Hobbies, Outdoor); inside a home it opens on Furniture and hides
     what only makes sense outdoors, at the nest it opens on Outdoor and hides ceiling lights. New indoor pieces reuse
     the room builder (18's furnRaw) and the set-dressing pieces (29j's SDFLOOR), built at the origin and centred.
   - Select all of a kind from the selected piece's panel, or shift-click to add and remove. The group panel colours,
     sells or throws out everything selected. Delete does the same.
   - Undo / redo: Ctrl+Z, Ctrl+Shift+Z (or Ctrl+Y), and ↶ ↷ in the top bar. A step is whatever one press or one click-
     and-drag changed: the state (layout, purchases, walls, paint, floors, cash) is compared before and after. Cancel
     goes back to the state build mode opened with, purchases and all.
   - Floor zones (homes): the Floor tool drags a box on a 0.5 m grid and gives it a floor. The floor is drawn into one
     canvas per home (base floor + zones) on a plane over the old floor. SAVE.hfloor[homeId] = [{x0,z0,x1,z1,f}].
   ===================================================================== */
/* ---------- money ---------- */
const BMUSD={flamingo:15,gnome:25,plant:20,rug:45,lamp:60,lights:40,fence:15,hedge:35,birdbath:70,armchair:90,hammock:110,pool:60,aquarium:140,easel:80,grill:120,planter:40,guitar:160,
 pendant:55,globe:65,chandelier:320,fan:140};
function bmCost(k){const D=DECOR[k];return D.usd||BMUSD[k]||D.p*4;}
function bmPrice(k){return priceOf(bmCost(k));}
/* quietly take a decor piece out of the world (no refund, no toast) */
function decorRemove(id){const i=SAVE.decor.findIndex(d=>d.id===id);if(i<0)return null;const rec=SAVE.decor.splice(i,1)[0];
 const g=FURN[id];if(g&&g.parent)g.parent.remove(g);for(const c of FCOL[id]||[])c.h=-1;CLG.dirty=true;delete FURN[id];delete FCOL[id];delete FCOL0[id];delete DMESH[id];if(SAVE.flay)delete SAVE.flay[id];return rec;}
decorSell=function(id,quiet){const rec=decorRemove(id);if(!rec)return false;const D=DECOR[rec.k],back=Math.floor(bmCost(rec.k)/2);if(back)addCash(back,'Sold back: '+D.n,true);persist();
 if(!quiet)toast(`<em>Sold.</em>${esc(D.n)} · ${money(back)} back.`);if(FB.on){FB.list=fbItems();if(FB.sel===id)FB.sel=null;if(FB.helper){scene.remove(FB.helper);FB.helper=null;}fbUI();}return true;};
decorBuy=function(k){const D=DECOR[k];if(!D)return;if(!spendCash(bmCost(k),D.n)){toast(`<em>${esc(D.n)}</em>That’s ${money(bmPrice(k))}. You have ${money(SAVE.cash)}.`,'bad');return;}
 const id='d'+(++decorN);const p=decorFree();SAVE.flay[id]={x:p.x,z:p.z,r:0};const rec={id,k};SAVE.decor.push(rec);decorBuild(rec);if(!decorPlace(id))toast('<em>Tight squeeze.</em>There wasn’t a free spot, so it’s on top of something. Move it.');persist();
 if(FB.on){FB.list=fbItems();FB.sel=id;fbUI();}sTone(null,700,1000,.12,'triangle',.08);toast(`<em>${esc(D.n)}</em>${esc(D.d)}`);};
bmStartPlace=function(k){bmCancelPlace();const D=DECOR[k];if(!D)return;if(SAVE.cash<bmPrice(k)){toast(`<em>${esc(D.n)}</em>That’s ${money(bmPrice(k))}. You have ${money(SAVE.cash)}.`,'bad');return;}
 const g=decorMesh(k,'bmghost');g.traverse(o=>{if(o.isMesh&&o.material){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.55;o.material.depthWrite=false;}});g.visible=false;scene.add(g);
 BMI.place={k,g,r:0};FB.sel=null;BMS.multi=[];BMI.wall=false;if(typeof FP!=='undefined'){FP.sel=null;if(FP.tool!=='move')FP.tool='move';flClear();fpHilite();}bmUI();};
bmPlaceAt=function(e){const P=BMI.place;if(!P)return;const p=bmGround(e,(P.g&&P.g.userData.ceil)||0);if(!p||!bmInArea(p.x,p.z)){toast('<em>Not there.</em>It has to go inside the '+(fpHome()?'room':'lot')+'.');return;}
 const D=DECOR[P.k];if(!spendCash(bmCost(P.k),D.n)){toast(`<em>${esc(D.n)}</em>That’s ${money(bmPrice(P.k))}. You have ${money(SAVE.cash)}.`,'bad');bmCancelPlace();bmUI();return;}
 const id='d'+(++decorN),x=Math.round(p.x*4)/4,z=Math.round(p.z*4)/4;SAVE.flay[id]={x,z,r:P.r};const rec={id,k:P.k};SAVE.decor.push(rec);decorBuild(rec);furnApply(id);FB.list=fbItems();
 if(!fbValid(id)){decorRemove(id);addCash(bmPrice(P.k),'Refund',true);toast('<em>Doesn’t fit.</em>Something’s in the way. Try a clearer spot.','bad');FB.list=fbItems();bmUI();return;}
 persist();sTone(null,700,1000,.12,'triangle',.08);toast(`<em>${esc(D.n)}</em>${esc(D.d)}`);
 if(!(window.event&&window.event.shiftKey))bmCancelPlace();FB.sel=id;bmUI();};// shift-click keeps placing
/* ---------- new indoor pieces ---------- */
const BMX={
 sofa:{n:'Sofa',usd:260,cat:'furniture',src:'furn',d:'Three cushions. You will sit on one and shed on all three.'},
 table:{n:'Dining table',usd:180,cat:'furniture',src:'furn',d:'Seats six. Feeds one goose.'},
 bed:{n:'Double bed',usd:320,cat:'furniture',src:'furn',d:'Headboard, footboard, pillows you will not use correctly.'},
 dresser:{n:'Dresser',usd:150,cat:'furniture',src:'furn',d:'Three drawers. Nothing to put in them. Still nice.'},
 tvstand:{n:'TV stand',usd:90,cat:'furniture',src:'furn',d:'For a television. You do not own a television. It stands anyway.'},
 shelf:{n:'Bookshelf',usd:120,cat:'furniture',src:'furn',d:'Full of novels. You cannot read. You can knock them off.'},
 sideboard:{n:'Sideboard',usd:170,cat:'furniture',src:'sd',d:'Long, low, expensive-looking. Two of those are true.'},
 bookcase:{n:'Tall bookcase',usd:140,cat:'furniture',src:'sd',d:'Floor to nearly the ceiling. Climbing it is not advised. You will.'},
 bench:{n:'Bench',usd:70,cat:'furniture',src:'sd',d:'For sitting. Or standing on, for a better view of the room.'},
 club:{n:'Leather lounge chair',usd:210,cat:'furniture',src:'tuft',d:'Buttoned leather, chrome legs. You look like you run a bank. You robbed one.'},
 fig:{n:'Fiddle-leaf fig',usd:45,cat:'decor',src:'sd',d:'Tall. Fussy. Like you.'},
 snake:{n:'Snake plant',usd:25,cat:'decor',src:'sd',d:'Impossible to kill. A challenge.'},
 palm:{n:'Indoor palm',usd:55,cat:'decor',src:'sd',d:'A small holiday that never leaves.'},
 coatrack:{n:'Coat rack',usd:35,cat:'decor',src:'sd',d:'You have no coat. Hang a hat on it. You have no hat.'},
 jukebox:{n:'Jukebox',usd:380,cat:'decor',src:'sd',d:'Lights up. Plays nothing. Very honest jukebox.'},
 arcade:{n:'Arcade cabinet',usd:420,cat:'decor',src:'sd',d:'One game. You cannot work the joystick. High score: still the previous owner.'},
 lampF:{n:'Arc floor lamp',usd:85,cat:'lights',src:'sd',d:'A lamp that leans over you, like a concerned relative.'}};
const BMCAT={flamingo:'outdoor',gnome:'outdoor',plant:'decor',rug:'decor',lamp:'lights',lights:'outdoor',fence:'outdoor',hedge:'outdoor',birdbath:'outdoor',armchair:'furniture',hammock:'outdoor',pool:'outdoor',aquarium:'decor',
 easel:'hobby',grill:'hobby',planter:'hobby',guitar:'hobby',pendant:'lights',globe:'lights',chandelier:'lights',fan:'lights'};
const BMTABS=[['furniture','Furniture'],['decor','Decor'],['lights','Lights'],['hobby','Hobbies'],['outdoor','Outdoor']];
function bmXMesh(k){const X=BMX[k],g=new THREE.Group();
 try{if(X.src==='furn'){const fake={id:'shop',kind:'home',bg:new THREE.Group(),X:x=>x,Z:z=>z},n0=CL.length;const f=furnRaw(fake,k,0,0,0);const extra=CL.splice(n0);CLG.dirty=true;void extra;f.parent&&f.parent.remove(f);g.add(f);}
  else if(X.src==='tuft'){sdTufted(g,0,0,0,0x3a2418);}
  else{const sp=SDFLOOR[k];const inner=new THREE.Group();inner.position.z=-sp.dep/2;g.add(inner);sp.f(inner,SDT.home,{surf:[],I:null},()=>{});}}catch(e){console.warn('shop piece',k,e);}
 return g;}
for(const k in BMX){DECOR[k]=Object.assign({p:Math.ceil(BMX[k].usd/4),mood:1,col:1},BMX[k]);DECORK.push(k);
 const s=new THREE.Box3().setFromObject(bmXMesh(k)).getSize(new THREE.Vector3());DFOOT[k]=[Math.max(.15,s.x/2*.9),Math.max(.15,s.z/2*.9)];}
{const _dm=decorMesh;decorMesh=function(k,id){if(!BMX[k])return _dm.apply(this,arguments);const g=bmXMesh(k);g.traverse(o=>{if(o.isMesh)o.receiveShadow=true;});DMESH[id]={};return g;};}
for(const rec of SAVE.decor)if(BMX[rec.k]&&!FURN[rec.id])decorBuild(rec);
function bmCat(k){return DECOR[k].cat||BMCAT[k]||'decor';}
const BMS={tab:null,multi:[],helpers:[]};
function bmShopHTML(){const home=!!fpHome();if(!BMS.tab)BMS.tab=home?'furniture':'outdoor';
 const ks=DECORK.filter(k=>bmCat(k)===BMS.tab&&!(DECOR[k].ceil&&!home));const cash=SAVE.cash|0;
 const tabs=BMTABS.filter(([t])=>home||t!=='furniture').map(([t,n])=>`<button data-bmx="${t}" style="padding:4px 10px;border-radius:12px;cursor:pointer;font:700 11px Inter,Arial;border:1px solid ${BMS.tab===t?'#f2c230':'#444'};background:${BMS.tab===t?'#f2c230':'#262a30'};color:${BMS.tab===t?'#111':'#ddd'}">${n}</button>`).join('');
 return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px"><div style="display:flex;gap:5px;flex-wrap:wrap">${tabs}</div><span style="color:#8fe07a;font-size:12px">${money(cash)}</span></div>
 <div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px">`+(ks.length?ks.map(k=>{const D=DECOR[k],pr=bmPrice(k),can=cash>=pr,on=BMI.place&&BMI.place.k===k;
  return `<button data-bk="${k}" title="${esc(D.d)}" style="flex:0 0 96px;padding:6px 4px;border-radius:10px;cursor:${can?'pointer':'default'};border:2px solid ${on?'#f2c230':'rgba(255,255,255,.1)'};background:${on?'rgba(242,194,48,.15)':'rgba(255,255,255,.05)'};color:#eee;font:600 11px Inter,Arial;opacity:${can?1:.45}">${BMI.thumbs[k]?`<img src="${BMI.thumbs[k]}" style="width:80px;height:80px;display:block;margin:0 auto 4px">`:'<div style="height:80px"></div>'}<div style="line-height:1.2;min-height:26px">${esc(D.n)}</div><div style="color:#8fe07a">${money(pr)}</div></button>`;}).join(''):'<div style="color:#888;padding:20px">Nothing in this aisle for here.</div>')+'</div>';}
/* ---------- selecting several ---------- */
function bmType(id){const r=SAVE.decor.find(d=>d.id===id);if(r)return 'd:'+r.k;const g=FURN[id];if(g&&g.userData.hf)return 'h:'+g.userData.hf.kind;return 'f:'+(FNAME[id]||id);}
function bmTypeName(id){return String(FNAME[id]||'').replace(/ \(came with the place\)/,'');}
function bmSameType(id){const t=bmType(id);return FB.list.filter(o=>FURN[o]&&bmType(o)===t);}
function bmCanGo(id){const g=FURN[id];if(!g)return false;if(String(id)[0]==='d')return true;if(g.userData.hf){const k=g.userData.hf.kind;return k!=='bed'&&k!=='fridge';}return false;}
function bmHelpers(){for(const h of BMS.helpers){scene.remove(h);h.geometry.dispose();}BMS.helpers=[];if(!FB.on||BMS.multi.length<2)return;
 for(const id of BMS.multi){const g=FURN[id];if(!g)continue;const h=new THREE.BoxHelper(g,0xf2c230);scene.add(h);BMS.helpers.push(h);}}
function bmMultiHTML(btn){const ids=BMS.multi.filter(id=>FURN[id]),n=ids.length,dec=ids.filter(id=>String(id)[0]==='d'),gone=ids.filter(id=>String(id)[0]!=='d'&&bmCanGo(id));
 const back=dec.reduce((s,id)=>{const r=SAVE.decor.find(d=>d.id===id);return s+(r?Math.floor(bmCost(r.k)/2):0);},0);const names=[...new Set(ids.map(bmTypeName))];
 return `<div style="color:#f2c230;letter-spacing:.08em;font-size:11px;margin-bottom:4px">SELECTED</div><div style="font-size:14px;margin-bottom:10px">${n} × ${esc(names.length===1?names[0]:'pieces')}</div>
  <div style="color:#aaa;margin-bottom:6px">Colour all</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">${BMCOL.map(h=>`<button data-bmmc="${h==null?'':h}" style="width:26px;height:26px;border-radius:50%;cursor:pointer;border:2px solid #222;background:${h==null?'conic-gradient(#e44,#ee4,#4e4,#4ee,#44e,#e4e,#e44)':'#'+h.toString(16).padStart(6,'0')}"></button>`).join('')}</div>
  <div style="display:flex;gap:6px;flex-wrap:wrap">${dec.length?btn('data-bmm="sell"',`Sell ${dec.length} (${money(back)})`):''}${gone.length?btn('data-bmm="gone"',`Throw out ${gone.length}`):''}${btn('data-bmm="clear"','Deselect')}</div>
  <div style="font-weight:400;color:#888;margin-top:10px">Shift-click to add or drop a piece. Delete removes them all.</div>`;}
function bmMultiRemove(){let sold=0,out=0,cash=0;for(const id of BMS.multi){if(String(id)[0]==='d'){const r=SAVE.decor.find(d=>d.id===id);if(r){cash+=Math.floor(bmCost(r.k)/2);decorRemove(id);sold++;}}
  else if(bmCanGo(id)){SAVE.flay[id]=Object.assign({},furnLay(id),{gone:1});furnApply(id);out++;}}
 if(cash)addCash(cash,'Sold back',true);persist();BMS.multi=[];FB.sel=null;FB.list=fbItems();bmHelpers();
 toast(`<em>${sold&&out?'Cleared.':sold?'Sold.':'Out it goes.'}</em>${sold?`${sold} sold for ${money(cash)}. `:''}${out?`${out} thrown out. The bin has no opinions.`:''}`);sNoise(goose.pos,{len:.3,type:'lowpass',f:400,vol:.3});}
{const _se=fpSelExtra;fpSelExtra=function(id,btn){const n=bmSameType(id).length;return (n>1?btn('data-bmm="all"',`Select all ${n}`):'')+_se.apply(this,arguments);};}
/* shift-click adds or drops; a plain click starts over */
{const _fc=fbClick;fbClick=function(e){if(!FB.on)return _fc.apply(this,arguments);
  if(FP.tool==='floor'&&fpHome())return flMouseDown(e);
  if(e.button===0&&e.shiftKey&&FP.tool==='move'&&!BMI.place){const id=bmPick(e);if(id){if(!BMS.multi.length&&FB.sel)BMS.multi=[FB.sel];const i=BMS.multi.indexOf(id);if(i>=0)BMS.multi.splice(i,1);else BMS.multi.push(id);
    FB.sel=BMS.multi.length===1?BMS.multi[0]:BMS.multi.length?BMS.multi[BMS.multi.length-1]:null;if(BMS.multi.length<2){FB.sel=BMS.multi[0]||null;BMS.multi=[];}FP.sel=null;fpHilite();bmHelpers();sTone(null,760,760,.03,'triangle',.04);bmUI();return true;}}
  if(e.button===0&&BMS.multi.length){BMS.multi=[];bmHelpers();}
  return _fc.apply(this,arguments);};}
{const _fk=fbKey;fbKey=function(code){if(FB.on&&BMS.multi.length>1&&(code==='Delete'||code==='Backspace')){bmMultiRemove();bmUI();return true;}if(FB.on&&code==='Escape'&&BMS.multi.length){BMS.multi=[];bmHelpers();bmUI();return true;}return _fk.apply(this,arguments);};}
/* ---------- undo / redo ---------- */
const BMU={undo:[],redo:[],pre:null,skip:false,start:null};
function bmState(){return JSON.stringify({flay:SAVE.flay||{},decor:SAVE.decor||[],hplan:SAVE.hplan||{},hstyle:SAVE.hstyle||{},hfloor:SAVE.hfloor||{},cash:SAVE.cash,bread:SAVE.bread});}
function bmApplyState(js){const st=JSON.parse(js),I=fpHome();bmCancelPlace();
 const want=new Map(st.decor.map(r=>[r.id,r]));for(const r of [...SAVE.decor])if(!want.has(r.id))decorRemove(r.id);
 SAVE.flay=st.flay;for(const r of st.decor)if(!FURN[r.id]){SAVE.decor.push(r);decorBuild(r);}
 for(const id in FURN)if(FURN[id]&&FURN[id].userData&&FURN[id].userData.c0)furnApply(id);
 SAVE.hplan=st.hplan;SAVE.hstyle=st.hstyle;SAVE.hfloor=st.hfloor;SAVE.cash=st.cash;SAVE.bread=st.bread;
 if(I){const id=I.listing.id;hsReset(id);hsApply(id);FP.ver++;fpBuild(I);flBuild(I);}
 FB.list=fbItems();FB.sel=null;BMS.multi=[];FP.sel=null;FP.drag=null;fpGhost();fpHilite();flClear();bmHelpers();persist();bmUI();}
function bmUndo(redo){const from=redo?BMU.redo:BMU.undo,to=redo?BMU.undo:BMU.redo;if(!from.length){toast(redo?'<em>Nothing to redo.</em>':'<em>Nothing to undo.</em>The past is as it was.');return;}
 to.push(bmState());bmApplyState(from.pop());BMU.skip=true;sTone(null,redo?700:500,redo?800:420,.06,'triangle',.05);}
function bmCommitUndo(){if(BMU.skip){BMU.skip=false;BMU.pre=null;return;}if(!BMU.pre||!FB.on){BMU.pre=null;return;}const now=bmState();if(now!==BMU.pre){BMU.undo.push(BMU.pre);if(BMU.undo.length>80)BMU.undo.shift();BMU.redo=[];}BMU.pre=null;}
addEventListener('mousedown',e=>{if(FB.on&&!BMU.pre)BMU.pre=bmState();},true);
addEventListener('mouseup',e=>{if(FB.on)setTimeout(bmCommitUndo,40);},true);
addEventListener('keydown',e=>{if(!FB.on)return;
 if((e.ctrlKey||e.metaKey)&&(e.code==='KeyZ'||e.code==='KeyY')){e.preventDefault();e.stopPropagation();bmUndo(e.code==='KeyY'||e.shiftKey);return;}
 if(!BMU.pre)BMU.pre=bmState();setTimeout(bmCommitUndo,40);},true);
{const _ft=fpTopHTML;fpTopHTML=function(btn){return btn('data-bmu="undo" title="Undo (Ctrl+Z)"','↶')+btn('data-bmu="redo" title="Redo (Ctrl+Shift+Z)"','↷')+_ft.apply(this,arguments);};}
{const _fe=fbEnter;fbEnter=function(){const r=_fe.apply(this,arguments);if(FB.on){BMU.undo=[];BMU.redo=[];BMU.pre=null;BMU.start=bmState();BMS.multi=[];BMS.tab=null;bmUI();}return r;};}
/* Cancel: back to how it was when build mode opened, purchases and all */
{const _fx=fbExit;fbExit=function(save){if(!save&&BMU.start){const st=JSON.parse(BMU.start);bmApplyState(BMU.start);FB.backup=JSON.parse(JSON.stringify(st.flay));FP.backup=JSON.stringify(st.hplan);FP.spent=0;HSB.backup=JSON.stringify(st.hstyle);}
  BMU.start=null;BMS.multi=[];bmHelpers();flClear();if(FP.tool==='floor')FP.tool='move';return _fx.apply(this,arguments);};}
/* ---------- floor zones ---------- */
const FLZ={drag:null,rect:null,ghost:null,PX:40,tex:{}};
const FLEXTRA=[['concrete','Concrete'],['navy','Navy carpet'],['moss','Moss carpet'],['terracotta','Terracotta']];
function flPlans(){return SAVE.hfloor||(SAVE.hfloor={});}
function flSrc(kind){if(kind==='concrete')return [sdFloorTex('concrete'),0xffffff,4];if(kind==='navy'||kind==='moss'){const m=new THREE.MeshStandardMaterial();hsFloorMat(m,'carpet');return [m.map,kind==='navy'?0x3e5272:0x5a6e44,2];}
 if(kind==='terracotta')return [TX.tile,0xd08a62,1.5];const m=new THREE.MeshStandardMaterial();hsFloorMat(m,kind);return [m.map,m.color.getHex(),2];}
function flTile(tex,hex,metres){const px=Math.max(8,Math.round(metres*FLZ.PX)),k=tex.uuid+hex+px;if(FLZ.tex[k])return FLZ.tex[k];const c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d');
 try{g.drawImage(tex.image,0,0,px,px);}catch(e){g.fillStyle='#ccc';g.fillRect(0,0,px,px);}g.globalCompositeOperation='multiply';g.fillStyle='#'+new THREE.Color(hex).getHexString();g.fillRect(0,0,px,px);return FLZ.tex[k]=c;}
function flFloorMeshes(I){if(!I.flOld){const m=I.floorMesh&&I.floorMesh.material;I.flOld=[];if(m)scene.traverse(o=>{if(o.isMesh&&o.material===m)I.flOld.push(o);});}return I.flOld;}
function flBuild(I){const zones=flPlans()[I.listing.id]||[];if(!zones.length&&!I.flPlane)return;const PX=FLZ.PX,w=I.w,d=I.d;
 if(!I.flCanvas){I.flCanvas=document.createElement('canvas');I.flCanvas.width=Math.round(w*PX);I.flCanvas.height=Math.round(d*PX);I.flTex=new THREE.CanvasTexture(I.flCanvas);if(THREE.SRGBColorSpace)I.flTex.colorSpace=THREE.SRGBColorSpace;I.flTex.anisotropy=4;
  const pl=new THREE.Mesh(new THREE.PlaneGeometry(w,d),new THREE.MeshStandardMaterial({map:I.flTex,roughness:.6}));pl.rotation.x=-Math.PI/2;pl.position.set(I.X(0),.05,I.Z(0));pl.receiveShadow=true;scene.add(pl);I.flPlane=pl;}
 const g=I.flCanvas.getContext('2d'),fm=I.floorMesh.material;
 g.fillStyle=g.createPattern(flTile(fm.map||TX.tile,fm.color.getHex(),2),'repeat');g.fillRect(0,0,I.flCanvas.width,I.flCanvas.height);
 for(const z of zones){const [tex,hex,m]=flSrc(z.f);g.fillStyle=g.createPattern(flTile(tex,hex,m),'repeat');const S=FP.S;g.fillRect((z.x0*S+w/2)*PX,(z.z0*S+d/2)*PX,(z.x1-z.x0)*S*PX,(z.z1-z.z0)*S*PX);}
 I.flTex.needsUpdate=true;for(const o of flFloorMeshes(I))o.visible=false;}
for(const id in flPlans())if(REI[id]&&(flPlans()[id]||[]).length)flBuild(REI[id]);
{const _ha=hsApply;hsApply=function(id){_ha.apply(this,arguments);const I=REI[id];if(I&&I.flPlane)flBuild(I);};}
{const _hr=hsReset;hsReset=function(id){_hr.apply(this,arguments);const I=REI[id];if(I&&I.flPlane)flBuild(I);};}
function flGrid(e){const I=fpHome(),p=bmGround(e);if(!I||!p)return null;const S=FP.S;return [clamp(Math.round((p.x-I.X(0))/S),-I.w/2/S,I.w/2/S),clamp(Math.round((p.z-I.Z(0))/S),-I.d/2/S,I.d/2/S)];}
function flNorm(a,b){return {x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),z0:Math.min(a[1],b[1]),z1:Math.max(a[1],b[1])};}
function flGhost(){if(FLZ.ghost){scene.remove(FLZ.ghost);FLZ.ghost.geometry.dispose();FLZ.ghost=null;}const I=fpHome(),r=FLZ.drag?flNorm(FLZ.drag.a,FLZ.drag.b):FLZ.rect;if(!I||!r||r.x1===r.x0||r.z1===r.z0)return;const S=FP.S;
 const m=new THREE.Mesh(new THREE.PlaneGeometry((r.x1-r.x0)*S,(r.z1-r.z0)*S),new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:.35,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(I.X((r.x0+r.x1)/2*S),.1,I.Z((r.z0+r.z1)/2*S));scene.add(m);FLZ.ghost=m;}
function flClear(){FLZ.drag=null;FLZ.rect=null;flGhost();}
function flMouseDown(e){if(e.button===2){flClear();FP.tool='move';bmUI();return true;}if(e.button!==0)return true;const a=flGrid(e);if(!a)return true;FLZ.drag={a,b:a.slice()};FLZ.rect=null;flGhost();return true;}
addEventListener('mousemove',e=>{if(!FLZ.drag||!FB.on)return;const b=flGrid(e);if(!b||(b[0]===FLZ.drag.b[0]&&b[1]===FLZ.drag.b[1]))return;FLZ.drag.b=b;flGhost();});
addEventListener('mouseup',e=>{if(!FLZ.drag)return;const r=flNorm(FLZ.drag.a,FLZ.drag.b);FLZ.drag=null;FLZ.rect=r.x1>r.x0&&r.z1>r.z0?r:null;flGhost();bmUI();});
const FLM2=.5;// dollars a square metre
function flApply(kind){const I=fpHome();if(!I)return;const id=I.listing.id,Z=flPlans()[id]||(flPlans()[id]=[]),r=FLZ.rect,S=FP.S;
 const area=r?(r.x1-r.x0)*(r.z1-r.z0)*S*S:I.w*I.d,cost=Math.max(1,Math.ceil(area*(r?FLM2:FLM2/2)));
 if(!spendCash(cost,'Flooring')){toast(`<em>Flooring</em>That’s ${money(priceOf(cost))} for ${area.toFixed(1)} m². You have ${money(SAVE.cash)}.`,'bad');return;}
 if(r){Z.push({x0:r.x0,z0:r.z0,x1:r.x1,z1:r.z1,f:kind});}
 else{Z.length=0;const st=SAVE.hstyle[id]||(SAVE.hstyle[id]={});if(HSFLOOR.some(([k])=>k===kind)){st.floor=kind;hsApply(id);}else Z.push({x0:-I.w/2/S,z0:-I.d/2/S,x1:I.w/2/S,z1:I.d/2/S,f:kind});}
 flBuild(I);sNoise(goose.pos,{len:.25,type:'bandpass',f:500,vol:.2});if(!SAVE.det.flzone){SAVE.det.flzone=1;toast('<em>New floor.</em>Laid by a goose. Mostly level.');}}
function flHTML(btn){const r=FLZ.rect,S=FP.S,area=r?(r.x1-r.x0)*(r.z1-r.z0)*S*S:0;const I=fpHome();
 const ch=(f,t)=>`<button data-flz="${f}" style="padding:5px 9px;border-radius:14px;cursor:pointer;font:700 11px Inter,Arial;border:1px solid #444;background:#262a30;color:#ddd">${t}</button>`;
 const n=(flPlans()[I.listing.id]||[]).length;
 return `<div style="color:#f2c230;letter-spacing:.08em;font-size:11px;margin-bottom:4px">FLOOR</div><div style="font-size:14px;margin-bottom:2px">${r?`Boxed: ${area.toFixed(1)} m²`:'Every floor'}</div>
  <div style="font-weight:400;color:#aaa;margin-bottom:10px">${r?`${money(priceOf(Math.max(1,Math.ceil(area*FLM2))))} · drag again to box somewhere else`:`${money(priceOf(Math.max(1,Math.ceil(I.w*I.d*FLM2/2))))} for the lot · or drag a box on the floor first`}</div>
  <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:12px">${[...HSFLOOR,...FLEXTRA].map(([f,t])=>ch(f,t)).join('')}</div>
  ${r?btn('data-flz="__clear"','Clear the box'):''}${n?btn('data-flz="__undo" title="Take away the last floor you laid"','Lift the last floor'):''}`;}
/* ---------- the panel buttons ---------- */
{const _bc=bmClickUI;bmClickUI=function(ev){const b=ev.target.closest('[data-bmm],[data-bmmc],[data-bmx],[data-bmu],[data-flz]');if(!b)return _bc.apply(this,arguments);ev.stopPropagation();const d=b.dataset;
  if(d.bmx){BMS.tab=d.bmx;bmUI();return;}
  if(d.bmu){bmUndo(d.bmu==='redo');return;}
  if(d.flz){if(d.flz==='__clear')flClear();else if(d.flz==='__undo'){const I=fpHome(),Z=flPlans()[I.listing.id]||[];Z.pop();flBuild(I);}else flApply(d.flz);bmUI();return;}
  if(d.bmmc!==undefined){for(const id of BMS.multi){const L=Object.assign({},furnLay(id));if(d.bmmc==='')delete L.c;else L.c=+d.bmmc;SAVE.flay[id]=L;furnApply(id);}sTone(null,820,860,.05,'triangle',.05);bmUI();return;}
  if(d.bmm==='all'&&FB.sel){BMS.multi=bmSameType(FB.sel);bmHelpers();sTone(null,760,900,.06,'triangle',.05);bmUI();return;}
  if(d.bmm==='clear'){BMS.multi=[];FB.sel=null;bmHelpers();bmUI();return;}
  if(d.bmm==='sell'||d.bmm==='gone'){BMS.multi=BMS.multi.filter(id=>d.bmm==='sell'?String(id)[0]==='d':String(id)[0]!=='d');bmMultiRemove();bmUI();return;}};}
{const _fu=fbUpdate;fbUpdate=function(dt){_fu.apply(this,arguments);if(FB.on&&BMS.helpers.length)for(const h of BMS.helpers)h.update();};}
/* ---------- pieces on the walls (29j's hung set-dressing, ids hw0…) ----------
   Drag one and it slides along whichever full-height wall is under the mouse, turning to face the room. Its side's
   cutaway hides it like the wall. Colour it, throw it out, select all of a kind: like any other piece. */
Object.assign(HFN,{sdw_gallery:'Gallery wall',sdw_poster:'Poster',sdw_posters:'Posters',sdw_flash:'Flash sheets',sdw_shelfW:'Wall shelf',sdw_mask:'Mask',sdw_neon:'Neon sign',sdw_whiteboard:'Whiteboard',sdw_menu:'Menu board',sdw_cork:'Corkboard',sdw_kidart:'Kid’s drawings',sdw_airplants:'Air plants',sdw_mirrorR:'Round mirror',sdw_tvW:'Wall TV',sdw_pennants:'Pennants'});
const WSIDE={N:0,W:Math.PI/2,E:-Math.PI/2,S:Math.PI};
function hwSide(I,x,z){const rx=x-I.X(0),rz=z-I.Z(0),hw=I.w/2,hd=I.d/2,d={N:Math.abs(rz+hd),S:Math.abs(rz-hd),W:Math.abs(rx+hw),E:Math.abs(rx-hw)};return Object.keys(d).reduce((a,b)=>d[a]<=d[b]?a:b);}
function hwHalf(I,k){return FB.on&&fpHome()===I&&(FP.mode==='down'||fpFront(k));}
{const _hr=hfRegister;hfRegister=function(){_hr.apply(this,arguments);const I=HF.I;if(!I||!I.mvW)return;
  I.mvW.forEach((m,i)=>{const id='hw'+i,g=m.g;FURN[id]=g;g.userData.c0=g.userData.c0||{x:g.position.x,z:g.position.z};g.userData.r0=0;g.userData.hf=m;FCOL[id]=[];FCOL0[id]=[];
   FNAME[id]=(HFN[m.kind]||'Wall piece')+' (came with the place)';HF.ids.push(id);furnApply(id);});};}
{const _fa=furnApply;furnApply=function(id){_fa.apply(this,arguments);const g=FURN[id],I=HF.I;if(!g||!g.userData.wall||!I)return;const k=hwSide(I,g.position.x,g.position.z);g.rotation.y=WSIDE[k];g.userData.wside=k;if(!fpGone(id)&&hwHalf(I,k))g.visible=false;};}
{const _fb=fpBuild;fpBuild=function(I){const r=_fb.apply(this,arguments);for(const id of HF.ids)if(id[1]==='w'&&FURN[id])furnApply(id);return r;};}
{const _fv=fbValid;fbValid=function(id){const g=FURN[id];if(g&&g.userData.wall)return true;return _fv.apply(this,arguments);};}
addEventListener('mousemove',e=>{const D=BMI.drag;if(!FB.on||!D)return;const g=FURN[D.id];if(!g||!g.userData.wall)return;e.stopPropagation();const I=HF.I;if(!I)return;
 const ray=fbRay(e).ray,hw=I.w/2,hd=I.d/2,cx=I.X(0),cz=I.Z(0);let best=null;
 for(const k of ['N','S','W','E']){if(hwHalf(I,k))continue;const ns=k==='N'||k==='S',pos=k==='N'?cz-hd:k==='S'?cz+hd:k==='W'?cx-hw:cx+hw;
  const dir=ns?ray.direction.z:ray.direction.x,o=ns?ray.origin.z:ray.origin.x;if(Math.abs(dir)<1e-6)continue;const t=(pos-o)/dir;if(t<=0)continue;const p=ray.origin.clone().addScaledVector(ray.direction,t);
  if(p.y<.2||p.y>FP.H)continue;const along=ns?p.x-cx:p.z-cz;if(Math.abs(along)>(ns?hw:hd)-.4)continue;if(k==='S'&&Math.abs(along)<1.5)continue;// not over the door
  if(!best||t<best.t)best={t,x:ns?Math.round(p.x*4)/4:pos,z:ns?pos:Math.round(p.z*4)/4};}
 if(!best)return;const L=Object.assign({},furnLay(D.id));if(L.x===best.x&&L.z===best.z)return;L.x=best.x;L.z=best.z;SAVE.flay[D.id]=L;furnApply(D.id);D.moved=true;bmUI(true);},true);
if(HF.I)hfRegister();
/* ---------- the clock stops while you build (needs too: 20-life reads G.hourRate) ---------- */
{const _tu=timeUpdate;timeUpdate=function(dt){if(FB.on){const r=_tu.call(this,0);G.hourRate=0;return r;}return _tu.apply(this,arguments);};}

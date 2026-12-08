/* =====================================================================
   FLOORPLAN · walls you can paint one at a time, draw, and knock down
   Every home's walls are built here, not in buildRoom (18 skips them for homes). The plan lives on a 0.5 m grid in the
   room's own coordinates: an interior wall is a set of grid edges, 'v,i,j' (x = i·0.5, z from j·0.5 to (j+1)·0.5) and
   'h,i,j' (z = j·0.5, x from i·0.5 on). Each edge holds its paint: 0 = the house paint (I.wallMat, 29z3's "every wall"),
   or [hex, pattern]. The four outside walls (N back, S front with the door, W, E) can be painted but not removed.
   SAVE.hplan[homeId] = {cells, ext:{N,S,W,E}}; a home with no entry uses the walls it came with (I.parts0, snapped).
   In build mode the view decides the heights: the two outside walls facing the camera drop to 1.15 m, the far two stay
   full, interior walls follow the walls switch (Cutaway: low, Walls up: full, Walls down: everything low). Whatever
   hangs on a lowered outside wall (art, windows, crown: 18's wallDecorSplit) hides with it.
   Tools (top bar, homes only): Move (click a wall to paint just that wall), Walls (drag along the grid to build,
   $10 a metre), Knock down (drag over walls, or click one). Esc puts the plan back and refunds the drywall.
   Ceiling lights: the house's own pendants are movable pieces now (hf ids after the furniture), and the shop sells
   four more. Plants, lamps, rugs, toilets and tubs move too (18 tags them).
   ===================================================================== */
const FP={S:.5,T:.2,H:3.2,HH:1.15,mode:'cut',tool:'move',mats:{},ver:0,drag:null,ghost:null,sel:null,hl:[],spent:0,backup:null,fans:[],lt:0};
const FPSIDE={N:[0,-1],S:[0,1],W:[-1,0],E:[1,0]};
function fpPlans(){return SAVE.hplan||(SAVE.hplan={});}
function fpKey(o,i,j){return o+','+i+','+j;}
function fpOk(I,o,i,j){const S=FP.S,hw=I.w/2,hd=I.d/2;if(o==='v')return Math.abs(i*S)<hw-.01&&j*S>=-hd-.01&&(j+1)*S<=hd+.01;return Math.abs(j*S)<hd-.01&&i*S>=-hw-.01&&(i+1)*S<=hw+.01;}
function fpDefault(I){const cells={},S=FP.S,ext=I.sdFeat?{N:[0xffffff,I.sdFeat]}:{};for(const [x0,x1,z0,z1] of I.parts0||[]){
  if(x1-x0<z1-z0){const i=Math.round((x0+x1)/2/S);for(let j=Math.round(z0/S);j<Math.round(z1/S);j++)if(fpOk(I,'v',i,j))cells[fpKey('v',i,j)]=0;}
  else{const j=Math.round((z0+z1)/2/S);for(let i=Math.round(x0/S);i<Math.round(x1/S);i++)if(fpOk(I,'h',i,j))cells[fpKey('h',i,j)]=0;}}return {cells,ext};}
function fpPlan(I){return fpPlans()[I.listing.id]||I.fpDef||(I.fpDef=fpDefault(I));}
function fpEdit(I){const P=fpPlans();return P[I.listing.id]||(P[I.listing.id]=JSON.parse(JSON.stringify(fpPlan(I))));}
function fpHome(){return reHomeInside&&reHomeInside()?INSIDE:null;}
const FPPAT=[...HSPAT,['woodslat','Wood slats'],['stone','Stone'],['brick','Brick'],['paneling','Panelling'],['bamboo','Bamboo']];
function fpTex(p){return p==='brick'?TX.brick:['woodslat','stone','paneling','bamboo'].includes(p)?sdWallTex(p):wallpaperTex(p||'plain');}
function fpMat(I,pt){if(!pt)return I.wallMat;const k=pt[0]+','+pt[1];return FP.mats[k]||(FP.mats[k]=new THREE.MeshStandardMaterial({color:col(pt[0]),map:fpTex(pt[1]),roughness:.9}));}
function fpFront(k){const n=FPSIDE[k];return Math.sin(BMI.yaw)*n[0]+Math.cos(BMI.yaw)*n[1]>.01;}
function fpSig(I){if(!(FB.on&&fpHome()===I))return 'out'+FP.ver;return FP.mode+Object.keys(FPSIDE).filter(fpFront).join('')+FP.ver;}
/* build (or rebuild) a home's walls and their colliders */
function fpBuild(I){const P=fpPlan(I),S=FP.S,T=FP.T,H=FP.H,hw=I.w/2,hd=I.d/2,t=.3,X=I.X,Z=I.Z;
 if(I.fpG){scene.remove(I.fpG);I.fpG.traverse(o=>{if(o.isMesh)o.geometry.dispose();});}
 for(const c of I.fpCols||[]){const k=CL.indexOf(c);if(k>=0)CL.splice(k,1);}I.fpCols=[];CLG.dirty=true;
 const g=new THREE.Group();scene.add(g);I.fpG=g;const bm=FB.on&&fpHome()===I;
 const add=(x0,x1,z0,z1,hh,mat,fp,y0=0)=>{const geo=new THREE.BoxGeometry(x1-x0,hh,z1-z0);scaleUV(geo,Math.max(x1-x0,z1-z0)/1.4,hh/1.4);const m=mesh(geo,mat,X((x0+x1)/2),y0+hh/2,Z((z0+z1)/2),g);m.userData.fp=fp;return m;};
 const colr=(x0,x1,z0,z1)=>I.fpCols.push(addCol(X(x0),X(x1),Z(z0),Z(z1),H+.2));
 const ext=P.ext||{};
 const side=(k,boxes)=>{const half=bm&&(FP.mode==='down'||fpFront(k)),hh=half?FP.HH:H,mat=fpMat(I,ext[k]),fp={kind:'ext',side:k};
  for(const b of boxes){add(b[0],b[1],b[2],b[3],hh,mat,fp);colr(...b);}if(k==='S'&&!half)add(-1.2,1.2,hd,hd+t,.8,mat,fp,H-.8);
  for(const m of (I.sideG&&I.sideG[k])||[])m.visible=!half;if(I.sdSide&&I.sdSide[k])I.sdSide[k].visible=!half;};
 for(const m of (I.sideG&&I.sideG.C)||[])m.visible=!bm;if(I.sdTop)I.sdTop.visible=!bm;// the ceiling's fixtures hide while you look down on the room
 side('N',[[-hw-t,hw+t,-hd-t,-hd]]);side('S',[[-hw-t,-1.2,hd,hd+t],[1.2,hw+t,hd,hd+t]]);side('W',[[-hw-t,-hw,-hd,hd]]);side('E',[[hw,hw+t,-hd,hd]]);
 const hh=bm&&FP.mode!=='up'?FP.HH:H,lines={};
 for(const k in P.cells){const [o,i,j]=k.split(',');const a=o==='v'?+i:+j,b=o==='v'?+j:+i;(lines[o+','+a]=lines[o+','+a]||[]).push(b);}
 for(const L in lines){const [o,as]=L.split(','),a=+as,arr=lines[L].sort((p,q)=>p-q),key=b=>o==='v'?fpKey('v',a,b):fpKey('h',b,a),pk=b=>JSON.stringify(P.cells[key(b)]);let s0=0;
  for(let n=1;n<=arr.length;n++){if(n<arr.length&&arr[n]===arr[n-1]+1&&pk(arr[n])===pk(arr[s0]))continue;
   const lim=o==='v'?hd:hw,b0=Math.max(-lim,arr[s0]*S-T/2),b1=Math.min(lim,(arr[n-1]+1)*S+T/2),c=a*S,keys=[];for(let q=s0;q<n;q++)keys.push(key(arr[q]));
   const box=o==='v'?[c-T/2,c+T/2,b0,b1]:[b0,b1,c-T/2,c+T/2];add(...box,hh,fpMat(I,P.cells[keys[0]]),{kind:'int',o,a,keys});colr(...box);s0=n;}}
 I.fpSig=fpSig(I);fpHilite();}
/* the selected wall gets a yellow outline */
function fpHilite(){for(const l of FP.hl){if(l.parent)l.parent.remove(l);l.geometry.dispose();}FP.hl=[];const s=FP.sel;if(!s||!s.I.fpG)return;
 for(const m of s.I.fpG.children){const f=m.userData.fp;if(!f)continue;if(s.kind==='ext'?f.side===s.side:f.kind==='int'&&f.keys.some(k=>s.keys.includes(k))){
  const l=new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:0xf2c230}));l.position.copy(m.position);l.scale.setScalar(1.01);m.parent.add(l);FP.hl.push(l);}}}
for(const id in REI)fpBuild(REI[id]);
/* every wall in a straight line with this one, end to end */
function fpRun(I,f){const P=fpPlan(I),o=f.o,a=f.a,bs=f.keys.map(k=>+k.split(',')[o==='v'?2:1]),key=b=>o==='v'?fpKey('v',a,b):fpKey('h',b,a),out=[];
 let lo=Math.min(...bs),hi=Math.max(...bs);while(key(lo-1) in P.cells)lo--;while(key(hi+1) in P.cells)hi++;for(let b=lo;b<=hi;b++)if(key(b) in P.cells)out.push(key(b));return out;}
function fpWallAt(e){const I=fpHome();if(!I||!I.fpG)return null;const hit=fbRay(e).intersectObjects(I.fpG.children.filter(m=>m.isMesh),false)[0];return hit?{I,f:hit.object.userData.fp,pt:hit.point}:null;}
function fpWallClick(e){const w=fpWallAt(e);if(!w||!w.f)return false;FB.sel=null;BMI.wall=false;FP.sel={I:w.I,kind:w.f.kind,side:w.f.side,keys:w.f.kind==='int'?fpRun(w.I,w.f):null};fpHilite();sTone(null,500,560,.05,'triangle',.05);bmUI();return true;}
/* paint the selected wall: the first coat of a visit costs what 29z3's paint costs, then it's free until Done */
function fpPaint(hex,pat){const s=FP.sel;if(!s)return;const P=fpEdit(s.I),cur=s.kind==='ext'?P.ext[s.side]:P.cells[s.keys[0]];
 let nw=null;if(hex!=='orig'){const base=cur||[s.I.wallMat.color.getHex(),(SAVE.hstyle[s.I.listing.id]&&SAVE.hstyle[s.I.listing.id].wall&&SAVE.hstyle[s.I.listing.id].wall.pat)||'plain'];nw=[hex!=null?hex:base[0],pat||base[1]];}
 if(JSON.stringify(nw||0)===JSON.stringify(cur||0))return;
 if(nw&&!HSB.paid.wall){if(!spendCash(HSPRICE.wall,'Paint')){toast(`<em>Paint costs ${money(priceOf(HSPRICE.wall))}.</em>You have ${money(SAVE.cash)}. The wall stays as it is.`);return;}HSB.paid.wall=true;}
 if(s.kind==='ext'){if(nw)P.ext[s.side]=nw;else delete P.ext[s.side];}else for(const k of s.keys)P.cells[k]=nw||0;
 FP.ver++;fpBuild(s.I);sNoise(goose.pos,{len:.18,type:'bandpass',f:900,vol:.18});bmUI();}
/* 29z3's "every wall" paints the house paint and wipes the one-off coats */
function fpPaintAll(id){const P=fpPlans()[id],I=REI[id];if(P){P.ext={};for(const k in P.cells)P.cells[k]=0;}FP.ver++;if(I)fpBuild(I);}
function fpPaintEvery(){const s=FP.sel;if(!s)return;const P=fpEdit(s.I),cur=s.kind==='ext'?P.ext[s.side]:P.cells[s.keys[0]];
 for(const k of ['N','S','W','E']){if(cur)P.ext[k]=cur.slice();else delete P.ext[k];}for(const k in P.cells)P.cells[k]=cur?cur.slice():0;FP.ver++;fpBuild(s.I);sNoise(goose.pos,{len:.3,type:'bandpass',f:900,vol:.2});}
function fpKnock(I,keys){const P=fpEdit(I);let n=0;for(const k of keys)if(k in P.cells){delete P.cells[k];n++;}if(!n)return 0;FP.ver++;if(FP.sel&&FP.sel.keys&&FP.sel.keys.some(k=>!(k in P.cells)))FP.sel=null;fpBuild(I);
 sNoise(goose.pos,{len:.35,type:'lowpass',f:300,vol:.35});for(let i=0;i<4;i++)puff(V(I.X(0)+rand(-1,1),.6,I.Z(0)+rand(-1,1)),1,0xe8e2d4);return n;}
/* a grid edge as a world rectangle (for furniture checks) */
function fpRect(I,k){const [o,i,j]=k.split(','),S=FP.S,T=FP.T/2;return o==='v'?{x0:I.X(i*S)-T,x1:I.X(i*S)+T,z0:I.Z(j*S),z1:I.Z((+j+1)*S)}:{x0:I.X(i*S),x1:I.X((+i+1)*S),z0:I.Z(j*S)-T,z1:I.Z(j*S)+T};}
const fpOver=(a,b,m=.02)=>a.x0<b.x1-m&&a.x1>b.x0+m&&a.z0<b.z1-m&&a.z1>b.z0+m;
function fpBlocked(I,k){const r=fpRect(I,k);for(const id of FB.list||[])for(const c of FCOL[id]||[])if(c.h>0&&fpOver(r,c))return FNAME[id]||'Something';return null;}
{const _fv=fbValid;fbValid=function(id){const b=FB.backup&&FB.backup[id],c=SAVE.flay&&SAVE.flay[id];if(FB.on&&fpHome()&&String(id).startsWith('hf')&&JSON.stringify(b?[b.x,b.z,b.r]:null)===JSON.stringify(c?[c.x,c.z,c.r]:null))return true;// left where the house had it: fine
  if(!_fv.apply(this,arguments))return false;const I=fpHome();if(!I)return true;const P=fpPlan(I);
  for(const c of FCOL[id]||[])for(const k in P.cells)if(fpOver(fpRect(I,k),c))return false;return true;};}
/* drawing and knocking down: drag along the grid */
function fpGrid(e){const I=fpHome();const p=bmGround(e);if(!I||!p)return null;const S=FP.S;return [clamp(Math.round((p.x-I.X(0))/S),-I.w/2/S,I.w/2/S),clamp(Math.round((p.z-I.Z(0))/S),-I.d/2/S,I.d/2/S)];}
function fpDragKeys(I,a,b){const out=[];if(Math.abs(b[0]-a[0])>=Math.abs(b[1]-a[1])){const j=a[1];for(let i=Math.min(a[0],b[0]);i<Math.max(a[0],b[0]);i++)if(fpOk(I,'h',i,j))out.push(fpKey('h',i,j));}
 else{const i=a[0];for(let j=Math.min(a[1],b[1]);j<Math.max(a[1],b[1]);j++)if(fpOk(I,'v',i,j))out.push(fpKey('v',i,j));}return out;}
function fpGhost(){const D=FP.drag;if(FP.ghost){scene.remove(FP.ghost);FP.ghost.traverse(o=>{if(o.isMesh)o.geometry.dispose();});FP.ghost=null;}if(!D)return;
 const I=D.I,keys=fpDragKeys(I,D.a,D.b),g=new THREE.Group(),er=FP.tool==='erase';
 for(const k of keys){const r=fpRect(I,k),bad=!er&&fpBlocked(I,k);const m=new THREE.Mesh(new THREE.BoxGeometry(r.x1-r.x0,FP.HH+.02,r.z1-r.z0),new THREE.MeshBasicMaterial({color:er?0xff5a4a:bad?0xff9a3a:0x8fe07a,transparent:true,opacity:.5,depthWrite:false}));m.position.set((r.x0+r.x1)/2,FP.HH/2,(r.z0+r.z1)/2);g.add(m);}
 const dot=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,.04,12),new THREE.MeshBasicMaterial({color:0xf2c230}));dot.position.set(I.X(D.b[0]*FP.S),.05,I.Z(D.b[1]*FP.S));g.add(dot);scene.add(g);FP.ghost=g;}
function fpCommit(){const D=FP.drag;FP.drag=null;fpGhost();if(!D)return;const I=D.I,P=fpEdit(I);
 if(FP.tool==='erase'){let keys=fpDragKeys(I,D.a,D.b);if(D.a[0]===D.b[0]&&D.a[1]===D.b[1]&&D.click){const w=D.click;if(w.f&&w.f.kind==='int')keys=fpRun(I,w.f);else if(w.f)toast('<em>That’s an outside wall.</em>It holds the roof up. The roof is non-negotiable.');}
  const n=fpKnock(I,keys);if(n&&!SAVE.det.fpknock){SAVE.det.fpknock=1;toast('<em>Down it comes.</em>Nobody stops you. Nobody ever does.');}bmUI();return;}
 const want=fpDragKeys(I,D.a,D.b).filter(k=>!(k in P.cells));let blocked=null;const ok=want.filter(k=>{const b=fpBlocked(I,k);if(b)blocked=b;return !b;});
 if(blocked)toast(`<em>${esc(String(blocked).replace(/ \(came with the place\)/,''))} is in the way.</em>Move it, or build round it.`);if(!ok.length){bmUI();return;}
 const cost=ok.length*5;if(!spendCash(cost,'Drywall')){toast(`<em>Drywall</em>That wall costs ${money(priceOf(cost))}. You have ${money(SAVE.cash)}.`,'bad');bmUI();return;}
 FP.spent+=cost;for(const k of ok)P.cells[k]=0;FP.ver++;fpBuild(I);sTone(null,300,260,.12,'square',.05);
 if(!SAVE.det.fpwall){SAVE.det.fpwall=1;toast('<em>A new wall.</em>Ten dollars a metre. You did it without thumbs. The inspector will have questions.');}bmUI();}
{const _fc=fbClick;fbClick=function(e){const I=fpHome();
  if(!FB.on||!I)return _fc.apply(this,arguments);
  if(FP.tool==='build'||FP.tool==='erase'){if(e.button===2){FP.drag=null;fpGhost();FP.tool='move';bmUI();return true;}if(e.button!==0)return true;const a=fpGrid(e);if(!a)return true;
   FP.drag={I,a,b:a.slice(),click:FP.tool==='erase'?fpWallAt(e):null};fpGhost();return true;}
  if(e.button===0||(e.button===2&&FP.sel&&!FB.sel&&!BMI.place)){const had=!!FP.sel;FP.sel=null;fpHilite();if(e.button===2&&had){bmUI();return true;}}
  return _fc.apply(this,arguments);};}
addEventListener('mousemove',e=>{const D=FP.drag;if(!D||!FB.on)return;const b=fpGrid(e);if(!b||(b[0]===D.b[0]&&b[1]===D.b[1]))return;D.b=b;fpGhost();});
addEventListener('mouseup',e=>{if(FP.drag)fpCommit();});
/* every frame in build mode: the heights follow the view */
{const _fu=fbUpdate;fbUpdate=function(dt){_fu.apply(this,arguments);const I=fpHome();if(FB.on&&I&&I.fpSig!==fpSig(I))fpBuild(I);};}
{const _fe=fbEnter;fbEnter=function(){const r=_fe.apply(this,arguments);if(FB.on){FP.tool='move';FP.sel=null;FP.drag=null;FP.spent=0;FP.backup=JSON.stringify(fpPlans());const I=fpHome();if(I)fpBuild(I);bmUI();}return r;};}
{const _fx=fbExit;fbExit=function(save){const I=fpHome();FP.drag=null;fpGhost();FP.sel=null;fpHilite();
  if(!save&&FP.backup!==null){SAVE.hplan=JSON.parse(FP.backup);FP.ver++;}
  FP.backup=null;FP.spent=0;FP.tool='move';const r=_fx.apply(this,arguments);if(I)fpBuild(I);return r;};}
{const _fk=fbKey;fbKey=function(code){if(FB.on&&fpHome()&&code==='Escape'&&(FP.tool!=='move'||FP.sel)){FP.tool='move';FP.sel=null;FP.drag=null;fpGhost();fpHilite();bmUI();return true;}
  if(FB.on&&fpHome()&&(code==='Delete'||code==='Backspace')&&FP.sel&&FP.sel.kind==='int'){fpKnock(FP.sel.I,FP.sel.keys);FP.sel=null;fpHilite();bmUI();return true;}return _fk.apply(this,arguments);};}
/* ---------- ceiling lights ---------- */
const FPL={pendant:{n:'Pendant light',p:14,d:'A shade on a stick. Very Scandinavian.'},globe:{n:'Globe light',p:16,d:'A glowing ball. Do not eat. Probably not bread.'},
 chandelier:{n:'Chandelier',p:60,d:'Six candles, no flames. Nobody in this house can work a lighter.'},fan:{n:'Ceiling fan',p:30,d:'Turns all day. Moves the air from one side of you to the other.'}};
for(const k in FPL){DECOR[k]=Object.assign({mood:1,ceil:1},FPL[k]);DECORK.push(k);}
Object.assign(HFN,{sd_fig:'Fiddle-leaf fig',sd_snake:'Snake plant',sd_palm:'Palm',sd_sideboard:'Sideboard',sd_bookcase:'Bookcase',sd_lampF:'Floor lamp',sd_bench:'Bench',sd_stackchairs:'Stacked chairs',sd_barrels:'Barrels',sd_coatrack:'Coat rack',sd_lounge:'Sofa, rug & coffee table',sd_reading:'Reading corner',sd_hightable:'High table',drum:'Drum light',edison:'Hanging bulbs',light:'Ceiling light',plant:'Potted plant',lamp:'Floor lamp',toilet:'Toilet',tub:'Bathtub',rug:'Rug',bar:'Bar',hottub:'Hot tub'});
function fpLightMesh(k){const g=new THREE.Group(),H=FP.H,dk=M(0x2b2b2b,{metalness:.6,roughness:.4});g.userData.ceil=H-.25;
 const glow=(hex,i)=>{const m=new THREE.MeshStandardMaterial({color:col(hex),emissive:col(0xffe8b0),emissiveIntensity:i||.35,roughness:.6,side:THREE.DoubleSide});return m;};
 const tag=o=>{o.userData.glow=1;o.castShadow=false;return o;};
 if(k==='pendant'||k==='light'){cyl(.01,.01,.5,dk,0,H-.25,0,g,4).castShadow=false;tag(lathe('shade',[[.05,0],[.07,0],[.24,-.22],[.25,-.24],[.05,-.03]],glow(0xf2e2c0),0,H-.5,0,g,14,false));tag(sph(.06,glow(0xfff6e0,.9),0,H-.62,0,g,8,6));}
 else if(k==='globe'){cyl(.012,.012,.7,dk,0,H-.35,0,g,4).castShadow=false;tag(sph(.24,glow(0xfff4dc,.6),0,H-.9,0,g,16,12));}
 else if(k==='chandelier'){const gold=M(0xc9a24c,{metalness:.8,roughness:.3});cyl(.012,.012,.45,gold,0,H-.22,0,g,4).castShadow=false;lathe('chbody',[[0,0],[.08,0],[.12,.1],[.06,.22],[.03,.3],[0,.3]],gold,0,H-.85,0,g,12,false);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.42,.02,6,24),gold);ring.rotation.x=Math.PI/2;ring.position.y=H-.82;g.add(ring);
  for(let i=0;i<6;i++){const a=i*Math.PI/3,x=Math.cos(a)*.42,z=Math.sin(a)*.42;cyl(.03,.03,.12,M(0xf4f1ea),x,H-.74,z,g,6).castShadow=false;tag(sph(.04,glow(0xffe8b0,1),x,H-.65,z,g,6,5));}}
 else if(k==='fan'){cyl(.015,.015,.25,dk,0,H-.12,0,g,4).castShadow=false;const body=M(0xf4f1ea,{roughness:.5});cyl(.14,.16,.14,body,0,H-.3,0,g,12).castShadow=false;
  const bl=new THREE.Group();bl.position.y=H-.36;g.add(bl);for(let i=0;i<4;i++){const b=box(1.1,.02,.2,M(0x8a6a4a,{roughness:.6}),.62,0,0,new THREE.Group(),false);const arm=new THREE.Group();arm.rotation.y=i*Math.PI/2;arm.add(b);bl.add(arm);}
  const dome=tag(sph(.13,glow(0xfff4dc,.7),0,H-.42,0,g,12,8));dome.scale.y=.6;bl.userData.fan=1;}
 return g;}
{const _dm=decorMesh;decorMesh=function(k,id){if(!FPL[k])return _dm.apply(this,arguments);const g=fpLightMesh(k);DMESH[id]={};return g;};}
for(const rec of SAVE.decor)if(FPL[rec.k]&&!FURN[rec.id])decorBuild(rec);// saved before this file was loaded
/* the house's own pendants: two per home, movable like the furniture */
for(const id in REI){const I=REI[id];for(const fx of [-I.w/4,I.w/4]){const g=fpLightMesh('pendant');g.position.set(I.X(fx),0,I.Z(0));scene.add(g);g.userData.mv=true;(I.mv=I.mv||[]).push({g,kind:'light',col:null,x:fx,z:0,rot:0});}}
hfRegister();
/* lights glow brighter at night; fans turn */
DET.tick.push(dt=>{FP.lt-=dt;if(FP.lt<=0){FP.lt=.5;const night=G.time<6.5||G.time>18.5,on=night?1.3:.35;FP.fans=[];
  for(const id in FURN){const g=FURN[id];if(!g||!g.userData.ceil||!g.visible)continue;g.traverse(o=>{if(o.userData.glow&&o.material&&o.material.emissiveIntensity!==undefined){const t=Math.min(2.2,on*(o.userData.g0||(o.userData.g0=o.material.emissiveIntensity||.35))/.35);if(Math.abs(o.material.emissiveIntensity-t)>.01)o.material.emissiveIntensity=t;}if(o.userData.fan)FP.fans.push(o);});}}
 for(const f of FP.fans)f.rotation.y+=dt*4;});
/* ---------- throwing out what came with the house ---------- */
function fpGone(id){const L=SAVE.flay&&SAVE.flay[id];return !!(L&&L.gone);}
{const _fa=furnApply;furnApply=function(id){_fa.apply(this,arguments);const g=FURN[id];if(!g||!g.userData.hf)return;const gone=fpGone(id);g.visible=!gone;
  for(const c of FCOL[id]||[]){if(c.h0===undefined)c.h0=c.h;c.h=gone?-1:c.h0;}CLG.dirty=true;};}
{const _fi=fbItems;fbItems=function(){return _fi.apply(this,arguments).filter(id=>!fpGone(id));};}
for(const id of HF.ids)if(fpGone(id))furnApply(id);
function fpGoneIds(){return HF.ids.filter(fpGone);}
/* ---------- panel bits that 29zh's bmUI asks for ---------- */
function fpTopHTML(btn){if(!fpHome())return '';const t=FP.tool,on='background:#f2c230;color:#111;border-color:#f2c230',n=fpGoneIds().length;
 const mode={cut:'Cutaway',up:'Walls up',down:'Walls down'}[FP.mode];
 return `<span style="width:1px;height:22px;background:#444"></span>${btn('data-fp="move"','Move',t==='move'?on:'')}${btn('data-fp="build" title="Drag along the floor to build a wall"','Walls',t==='build'?on:'')}${btn('data-fp="erase" title="Drag over walls, or click one"','Knock down',t==='erase'?on:'')}${btn('data-fp="mode" title="Change how tall the walls show"',mode)}${btn('data-fp="floor" title="Drag a box on the floor, then pick a floor"','Floor',t==='floor'?on:'')}${n?btn('data-fp="back"',`Bring back (${n})`):''}<span style="width:1px;height:22px;background:#444"></span>`;}
function fpHint(){if(!fpHome())return null;if(FP.tool==='build')return 'Drag along the floor to build a wall · $10 a metre · right-click stops';if(FP.tool==='floor')return 'Drag a box on the floor, then pick a floor for it · nothing boxed = every floor';if(FP.tool==='erase')return 'Drag over walls, or click one, to knock it down';if(FP.sel)return 'Paint this wall · Delete knocks it down';return null;}
function fpSelHTML(btn){const s=FP.sel;if(!s)return '';const P=fpPlan(s.I),cur=s.kind==='ext'?P.ext[s.side]:P.cells[s.keys[0]],len=s.kind==='ext'?(s.side==='N'||s.side==='S'?s.I.w:s.I.d):s.keys.length*FP.S;
 const ch=(a,v,t,on)=>`<button ${a}="${v}" style="padding:5px 9px;border-radius:14px;cursor:pointer;font:700 11px Inter,Arial;border:1px solid ${on?'#f2c230':'#444'};background:${on?'#f2c230':'#262a30'};color:${on?'#111':'#ddd'}">${t}</button>`;
 return `<div style="color:#f2c230;letter-spacing:.08em;font-size:11px;margin-bottom:4px">WALL</div><div style="font-size:14px;margin-bottom:2px">${s.kind==='ext'?{N:'Back',S:'Front',W:'Left',E:'Right'}[s.side]+' wall (outside)':'Wall'}</div><div style="font-weight:400;color:#aaa;margin-bottom:10px">${len.toFixed(1)} m · paint ${HSB.paid.wall?'paid for this visit':money(priceOf(HSPRICE.wall))}</div>
  <div style="color:#aaa;margin-bottom:6px">Colour</div><div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px"><button data-fpw="orig" title="House paint" style="width:26px;height:26px;border-radius:50%;cursor:pointer;border:${!cur?'3px solid #f2c230':'2px solid #222'};background:conic-gradient(#e44,#ee4,#4e4,#4ee,#44e,#e4e,#e44)"></button>${HSWALL.map(([n,h])=>`<button data-fpw="${h}" title="${n}" style="width:26px;height:26px;border-radius:50%;cursor:pointer;border:${cur&&cur[0]===h?'3px solid #f2c230':'2px solid #222'};background:#${h.toString(16).padStart(6,'0')}"></button>`).join('')}</div>
  <div style="color:#aaa;margin-bottom:6px">Pattern</div><div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:12px">${FPPAT.map(([p,t])=>ch('data-fpp',p,t,cur&&cur[1]===p)).join('')}</div>
  <div style="margin-bottom:8px">${btn('data-fp="every" title="Give every wall this paint"','Paint every wall like this')}</div>
  ${s.kind==='int'?btn('data-fp="knock"','Knock it down'):'<div style="font-weight:400;color:#888">Outside walls stay. The roof insists.</div>'}`;}
function fpSelExtra(id,btn){const g=FURN[id];if(!g||!g.userData.hf)return '';const k=g.userData.hf.kind;if(k==='bed'||k==='fridge')return '';return btn('data-fp="gone"','Throw it out');}
{const _bc=bmClickUI;bmClickUI=function(ev){const b=ev.target.closest('[data-fp],[data-fpw],[data-fpp]');if(!b)return _bc.apply(this,arguments);ev.stopPropagation();
  if(b.dataset.fpw!==undefined){fpPaint(b.dataset.fpw==='orig'?'orig':+b.dataset.fpw,null);return;}if(b.dataset.fpp!==undefined){fpPaint(null,b.dataset.fpp);return;}
  const a=b.dataset.fp;
  if(a==='move'||a==='build'||a==='erase'){bmCancelPlace();flClear();FP.tool=a;FP.sel=null;FB.sel=null;BMI.wall=false;fpHilite();}
  else if(a==='mode'){FP.mode={cut:'up',up:'down',down:'cut'}[FP.mode];}
  else if(a==='floor'){bmCancelPlace();FP.tool=FP.tool==='floor'?'move':'floor';FP.sel=null;FB.sel=null;BMI.wall=false;fpHilite();}
  else if(a==='every'&&FP.sel){fpPaintEvery();}
  else if(a==='knock'&&FP.sel){fpKnock(FP.sel.I,FP.sel.keys);FP.sel=null;fpHilite();}
  else if(a==='gone'&&FB.sel){const id=FB.sel,L=Object.assign({},furnLay(id),{gone:1});SAVE.flay[id]=L;furnApply(id);FB.sel=null;FB.list=fbItems();sNoise(goose.pos,{len:.3,type:'lowpass',f:400,vol:.3});toast('<em>Out it goes.</em>The bin can have it. The bin has no opinions.');}
  else if(a==='back'){for(const id of fpGoneIds()){const L=Object.assign({},SAVE.flay[id]);delete L.gone;SAVE.flay[id]=L;furnApply(id);}FB.list=fbItems();}
  sTone(null,640,700,.04,'triangle',.05);bmUI();};}

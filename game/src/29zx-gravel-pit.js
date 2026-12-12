/* ---------- Westhaven Sand & Gravel (12-12): a pit cut into the hills east of the annex, off the south side of the highway
   (PIT in 01-world opens the ground, the bounds and the map; 29ze leaves a gap in the guard rail at PIT.gate).
   Seven machines, all taken with V like any car (vehOpen, 29d). Keys while driving one (GPM below; spKey and spHint2 are wrapped):
     Excavator     R/F boom up/down · Z/C swing the cab · E dig / dump      (tracks: turns on the spot)
     Wheel loader  R/F arms up/down · E scoop / dump
     Skid steer    R/F arms up/down · E scoop / dump                         (turns on the spot)
     Bulldozer     R blade down/up: blade down pushes piles, loose things and parked cars, and scrapes up new piles in the pit
     Dump truck    R raise / lower the bed (it dumps when it's up)           Haul truck: the same, enormous
     Road roller   R vibration on/off: flattens small loose things it rolls over
   Gravel is counted in scoops. Dig anywhere on the pit floor or from a pile (GP.piles: cones that grow and shrink). Dump into a
   truck bed, onto the ground (a new pile), onto a person, or into the crusher hopper, which pays (GP.pay a scoop) and grows the
   cone under the conveyor. Dirt dug out of a lawn in town counts too, but the crusher won't pay for it. Gord the foreman stands
   by the scale house (T) and does not care what you do with the machines. ---------- */
const GP={piles:[],pay:2,hopper:{x:315,z:-97},cone:null,coneU:400,belt:null,crushT:0,scale:{x0:295.6,x1:300.4,z0:-106,z1:-99}};
const GPM={excavator:1,loader:1,skid:1,dozer:1,dumptruck:1,haul:1,roller:1};
const GPCOL={yl:0xf2b705,dk:0x26282a,gr:0x9a9284};
function gpTex(){return GP.tex||(GP.tex=ctex(256,256,(g,w,h)=>{speckle(g,w,h,'#b3a487',['#8a7c66','#cfc2a8','#9c8e76','#6e6452','#d8ccb4'],9000,3,.7);},true));}
function gpMat(){return GP.mat||(GP.mat=new THREE.MeshStandardMaterial({map:gpTex(),color:col(0xd8cdb8),roughness:1,flatShading:true}));}
/* quarry walls: rock in bands, and a lighter top so the benches read as steps */
function gpRockMat(){return GP.rm||(GP.rm=new THREE.MeshStandardMaterial({map:ctex(256,256,(g,w,h)=>{speckle(g,w,h,'#9a8a72',['#7a6c58','#b4a68e','#6a5e4c'],6000,4,.6);for(let y=0;y<h;y+=18+Math.random()*20){g.globalAlpha=.25;g.fillStyle=Math.random()<.5?'#5e5242':'#c4b69c';g.fillRect(0,y,w,3+Math.random()*5);}g.globalAlpha=1;},true),color:col(0xf4ead6),emissive:col(0x4a3e2c),roughness:1}));}
/* ---- piles ---- */
function gpPileR(u){return .55+Math.cbrt(Math.max(0,u))*.62;}
function gpPileFit(p){const r=gpPileR(p.u);p.m.scale.set(r,r*.68,r);p.m.position.set(p.x,0,p.z);p.m.visible=p.u>0;}
function gpPile(x,z,u){if(u<=0)return null;let p=GP.piles.find(q=>Math.hypot(q.x-x,q.z-z)<gpPileR(q.u)*.8);
 if(!p){const geo=GP.pg||(GP.pg=(()=>{const g=new THREE.ConeGeometry(1,1,9,2);g.translate(0,.5,0);const q=g.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i);if(y>.01&&y<.99){const a=Math.atan2(q.getZ(i),q.getX(i));const k=1+.12*Math.sin(a*3+y*5);q.setX(i,q.getX(i)*k);q.setZ(i,q.getZ(i)*k);}}g.computeVertexNormals();return g;})());
  p={x,z,u:0,m:mesh(geo,gpMat(),x,0,z,scene,true)};p.m.rotation.y=rand(0,6);GP.piles.push(p);
  if(GP.piles.length>70){const old=GP.piles.filter(q=>!q.fixed).sort((a,b)=>a.u-b.u)[0];if(old){scene.remove(old.m);GP.piles.splice(GP.piles.indexOf(old),1);}}}
 p.u+=u;gpPileFit(p);return p;}
function gpPileAt(x,z,m=.3){let best=null,bd=1e9;for(const p of GP.piles){if(p.u<=0)continue;const d=Math.hypot(p.x-x,p.z-z);if(d<gpPileR(p.u)+m&&d<bd){bd=d;best=p;}}return best;}
function gpGroundY(x,z){let y=0;for(const p of GP.piles){if(p.u<=0)continue;const r=gpPileR(p.u),d=Math.hypot(p.x-x,p.z-z);if(d<r)y=Math.max(y,r*.68*(1-d/r));}return y;}
function gpTake(p,n){const t=Math.min(n,p.u);p.u-=t;if(p.u<=.05&&!p.fixed){scene.remove(p.m);GP.piles.splice(GP.piles.indexOf(p),1);}else gpPileFit(p);return t;}
/* ---- the site (its own seed, so the rest of the town builds exactly as it did before the pit) ---- */
withSeed('gravel-pit',()=>{const bg=new THREE.Group();scene.add(bg);const P=PIT,gm=gpMat(),wd=M(0x6a4a32,{roughness:.8}),st=M(0x8a8f96,{metalness:.6,roughness:.4}),dk=M(GPCOL.dk,{roughness:.7}),yl=M(GPCOL.yl,{roughness:.5});
 const pl=(x0,x1,z0,z1,y,m,uv)=>{const g=new THREE.PlaneGeometry(x1-x0,z1-z0);if(uv)scaleUV(g,(x1-x0)/uv,(z1-z0)/uv);const p=mesh(g,m,(x0+x1)/2,y,(z0+z1)/2,bg,false);p.rotation.x=-Math.PI/2;p.receiveShadow=true;return p;};
 const floor=new THREE.MeshStandardMaterial({map:gpTex(),color:col(0xe6dcc6),roughness:1});
 pl(P.x0-1,P.x1+1,P.z0,P.z1+1,.02,floor,6);pl(P.gate[0],P.gate[1],HWY.z+3.5,P.z0+.5,.025,floor,6);/* the floor and the haul road up to the highway */
 /* tyre tracks */for(let i=0;i<14;i++){const t=pl(0,.5,0,rand(8,22),.026,M(0x8f826c,{roughness:1,transparent:true,opacity:.45}));t.position.set(rand(P.x0+4,P.x1-4),.026,rand(P.z0+6,P.z1-6));t.rotation.z=rand(0,3);}
 /* the walls: benches stepped back into the hill on the south and east, a berm and a fence on the west */
 const rk=gpRockMat(),bench=(x0,x1,z0,z1,h)=>{const g=new THREE.BoxGeometry(x1-x0,h,z1-z0);scaleUV(g,Math.max(x1-x0,z1-z0)/8,h/8);const b=mesh(g,rk,(x0+x1)/2,h/2,(z0+z1)/2,bg,true);b.receiveShadow=true;pl(x0,x1,z0,z1,h+.01,gm,6);return b;};
 for(let i=0;i<4;i++){const s=i*4.5,h=2.2+i*2.4;bench(P.x0-2,P.x1+3+s,P.z1+1+s,P.z1+5.5+s,h);bench(P.x1+1+s,P.x1+5.5+s,P.z0+8,P.z1+5.5+s,h);}
 for(let i=0;i<3;i++){const s=i*4.5,h=2.2+i*2.4;bench(P.x1+1+s,P.x1+5.5+s,P.z0+.5,P.z0+8,h*.7);}
 bench(P.x0-5.6,P.x0-1.2,P.z0+4,P.z1+1,1.6);
 for(let z=P.z0+4;z<=P.z1;z+=3){box(.08,2,.08,st,P.x0-.8,1,z,bg);}const fm=new THREE.MeshStandardMaterial({color:0x9aa0a6,transparent:true,opacity:.35,side:THREE.DoubleSide,roughness:.6,metalness:.4});
 {const f=mesh(new THREE.PlaneGeometry(P.z1-P.z0-4,1.9),fm,P.x0-.8,1.05,(P.z0+4+P.z1)/2,bg,false);f.rotation.y=Math.PI/2;}
 /* walls the machines can't drive through: east, south, and the rail either side of the gate */
 addCol(P.x1,P.x1+6,P.z0-1,P.z1+6,80).noStand=true;addCol(P.x0-6,P.x1+6,P.z1,P.z1+6,80).noStand=true;
 addCol(P.x0-6,P.gate[0]-1,HWY.z+5.4,HWY.z+5.8,1.2).noStand=true;addCol(P.gate[1]+1,P.x1+6,HWY.z+5.4,HWY.z+5.8,1.2).noStand=true;
 /* the gate sign */
 {const g=new THREE.Group();g.position.set(P.gate[0]-2.4,0,P.z0+2);g.rotation.y=Math.PI;bg.add(g);for(const s of [-1,1])box(.16,3.2,.16,wd,s*1.9,1.6,0,g);
  const t=ctex(640,256,(c,w,h)=>{c.fillStyle='#f2b705';c.fillRect(0,0,w,h);c.fillStyle='#1a1a1a';c.fillRect(10,10,w-20,h-20);c.fillStyle='#f2b705';c.textAlign='center';c.font='900 56px Oswald, Impact, Arial';c.fillText('WESTHAVEN',w/2,72);c.fillText('SAND & GRAVEL',w/2,132);
   c.fillStyle='#f4f1ea';c.font='700 24px Arial';c.fillText('TRUCKS ENTERING · HARD HATS PAST THIS POINT',w/2,182);c.fillText('NO GEESE (WE MEAN IT) (WE HAVE GIVEN UP)',w/2,218);},false);
  mesh(new THREE.PlaneGeometry(3.8,1.52),new THREE.MeshStandardMaterial({map:t,roughness:.6}),0,2.4,.1,g,false);box(3.9,1.6,.08,dk,0,2.4,0,g);addCol(P.gate[0]-4.4,P.gate[0]-.4,P.z0+1.9,P.z0+2.1,3.2).noStand=true;}
 /* the scale: a steel plate in the haul road, and the scale house beside it */
 {const S=GP.scale;box(S.x1-S.x0,.12,S.z1-S.z0,M(0x6a6e72,{metalness:.6,roughness:.5,map:TX.concrete}),(S.x0+S.x1)/2,.06,(S.z0+S.z1)/2,bg);for(const z of [S.z0,S.z1])box(S.x1-S.x0,.14,.12,yl,(S.x0+S.x1)/2,.07,z,bg);
  const x0=284,x1=292,z0=-106,z1=-101;box(x1-x0,2.9,z1-z0,M(0xe8e4da,{roughness:.8,map:TX.siding}),(x0+x1)/2,1.75,(z0+z1)/2,bg);box(x1-x0+.4,.14,z1-z0+.4,M(0x5a5e62),(x0+x1)/2,3.25,(z0+z1)/2,bg);
  for(const x of [x0+.6,x1-.6])for(const z of [z0+.5,z1-.5])box(.3,.32,.3,M(0x7a7a7a),x,.16,z,bg);
  box(2.4,1,.06,sharedWin,x1+.04,2,(z0+z1)/2,bg,false);box(.06,1,1.6,sharedWin,x1-2,2,z1+.04,bg,false);box(.9,2.1,.06,M(0x7a6a5a),x0+1.4,1.35,z1+.04,bg);
  for(let i=0;i<3;i++)box(1.2,.2,.3,st,x0+1.4,.1+i*.2,z1+.25+i*.3,bg);
  const t=signTex('SCALE HOUSE · WEIGH IN · NO HONKING','#f2b705','#1a1a1a',1024,140,'900 64px Arial');mesh(new THREE.PlaneGeometry(4.6,.62),new THREE.MeshStandardMaterial({map:t}),(x0+x1)/2,2.95,z1+.06,bg,false);
  addCol(x0,x1,z0,z1,3.3);occupy(x0-1,x1+1,z0-1,z1+1);}
 /* the crusher plant: a hopper on legs, the jaw crusher, a conveyor up to the finished cone */
 {const H=GP.hopper,x=H.x,z=H.z;for(const sx of [-1.6,1.6])for(const sz of [-1.6,1.6])box(.28,2.6,.28,st,x+sx,1.3,z+sz,bg);
  const hp=new THREE.CylinderGeometry(2.6,1.1,1.6,4,1,true);const hm=mesh(hp,M(0x4a6a8a,{metalness:.5,roughness:.5,side:THREE.DoubleSide}),x,3.3,z,bg);hm.rotation.y=Math.PI/4;
  box(3.8,.18,3.8,M(0x3a4a5a,{metalness:.5}),x,2.55,z,bg);for(let i=-3;i<=3;i++)box(.08,.08,3.6,st,x+i*.5,4.1,z,bg);/* the grizzly bars */
  const cr=new THREE.Group();cr.position.set(x,0,z+3.6);bg.add(cr);box(2.6,2.4,2.4,M(0x4a6a8a,{metalness:.4,roughness:.5}),0,1.2,0,cr);cyl(.9,.9,.3,dk,1.45,1.6,0,cr,16).rotation.z=Math.PI/2;box(.5,.6,.9,M(0x2a2a2a),-1.5,.6,0,cr);
  addCol(x-2,x+2,z-2,z+5,4.2);
  /* the conveyor: a sloped frame with a belt whose texture runs when the crusher does */
  const L=13,a=.32,cx=x,cz=z+5+L/2*Math.cos(a),cy=.6+L/2*Math.sin(a);const cv=new THREE.Group();cv.position.set(cx,cy,cz);cv.rotation.x=-a;bg.add(cv);
  box(.12,.3,L,st,-.55,0,0,cv);box(.12,.3,L,st,.55,0,0,cv);const bt=TX.concrete.clone();bt.needsUpdate=true;bt.repeat.set(1,6);const bm=new THREE.MeshStandardMaterial({map:bt,color:col(0x2a2a2a),roughness:.9});mesh(new THREE.BoxGeometry(1,.06,L),bm,0,.12,0,cv);GP.belt=bt;
  for(let i=1;i<4;i++){const zz=z+5+i*L/4*Math.cos(a),h=.6+i*L/4*Math.sin(a);box(.16,h,.16,st,x-.5,h/2,zz,bg);box(.16,h,.16,st,x+.5,h/2,zz,bg);}
  GP.cone={x,z:z+5+L*Math.cos(a)+1.2};}
 /* things a pit has: a fuel tank, a light tower, a portable toilet, cones, a wash-down, the parking line */
 {box(4.4,1.8,1.8,M(0xc8c4bc,{metalness:.4}),280,1.3,-62,bg);for(const x of [278.6,281.4])box(.2,.4,1.6,dk,x,.2,-62,bg);const t=signTex('DIESEL · NO SMOKING · NO GEESE','#c0392b','#ffffff',1024,120,'900 66px Arial');mesh(new THREE.PlaneGeometry(3.6,.42),new THREE.MeshStandardMaterial({map:t}),280,1.4,-61.08,bg,false);addCol(277.8,282.2,-63,-61,2.2);
  const lt=new THREE.Group();lt.position.set(306,0,-104);bg.add(lt);box(1.4,.8,2.4,yl,0,.7,0,lt);cyl(.08,.08,6.5,st,0,4,0,lt,6);box(2.2,.5,.3,dk,0,7.2,0,lt);for(const s of [-.7,0,.7])box(.5,.4,.1,M(0xfff4d0,{emissive:col(0xfff0c0),emissiveIntensity:.6}),s,7.2,.18,lt,false);addCol(305.2,306.8,-105.3,-102.7,1.2);
  box(1.2,2.3,1.2,M(0x2a6ac8,{roughness:.6}),276,1.15,-98,bg);box(1.3,.12,1.3,M(0xe8e8e8),276,2.36,-98,bg);addCol(275.4,276.6,-98.6,-97.4,2.3);
  for(const [x,z] of [[293.5,-110],[304.5,-110],[293.5,-97],[304.5,-97],[288,-80],[288,-76]]){cyl(.04,.2,.62,M(0xf06a1a),x,.31,z,bg,8);box(.36,.04,.36,M(0x222222),x,.02,z,bg);}
  for(let i=0;i<7;i++)box(.12,.02,4,M(0xf2f2ea),277+i*4.8,.035,-84,bg,false);
  for(const [x,z] of [[283,-60],[284.2,-60.4]])cyl(.32,.32,.9,M(0x2a5aa8,{roughness:.6}),x,.45,z,bg,10);}
 mergeStatic(bg);
 /* the stockpiles you dig from, and the finished cone (it grows when you feed the crusher) */
 for(const [x,z,u] of [[282,-50,90],[295,-49,120],[309,-52,70],[318,-66,60],[300,-70,25],[287,-68,18]]){const p=gpPile(x,z,u);p.fixed=true;}
 {const p=gpPile(GP.cone.x,GP.cone.z,GP.coneU);p.fixed=true;p.cone=true;GP.coneP=p;}});
/* ---- the machines ---- */
function gpMarker(parent,x,y,z){const o=new THREE.Object3D();o.position.set(x,y,z);parent.add(o);return o;}
function gpCab(g,w,h,d,x,y,z,frame){const gl=new THREE.MeshStandardMaterial({color:0x9fc8e0,transparent:true,opacity:.35,roughness:.1,metalness:.3,side:THREE.DoubleSide});
 for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])box(.08,h,.08,frame,x+sx*w/2,y+h/2,z+sz*d/2,g);box(w+.1,.1,d+.1,frame,x,y+h,z,g);
 box(w,h*.8,.03,gl,x,y+h*.5,z+d/2,g,false);box(w,h*.8,.03,gl,x,y+h*.5,z-d/2,g,false);box(.03,h*.8,d,gl,x-w/2,y+h*.5,z,g,false);box(.03,h*.8,d,gl,x+w/2,y+h*.5,z,g,false);}
function gpTracks(g,L,W,y=.42){const dk=M(GPCOL.dk,{roughness:.8});for(const s of [-1,1]){box(.62,.78,L,dk,s*(W/2-.31),y,0,g);for(let i=0;i<5;i++)cyl(.26,.26,.66,M(0x3a3a3a),s*(W/2-.31),y,-L/2+.5+i*(L-1)/4,g,10).rotation.z=Math.PI/2;
 for(let z=-L/2+.2;z<L/2;z+=.3)box(.66,.05,.12,M(0x1a1a1a),s*(W/2-.31),y+.4,z,g,false);}}
function makeExcavator(){const g=new THREE.Group(),yl=M(GPCOL.yl,{roughness:.5}),dk=M(GPCOL.dk,{roughness:.6});gpTracks(g,4.2,2.9);box(1.7,.5,2.8,dk,0,.75,0,g);cyl(.5,.5,.3,dk,0,1.05,0,g,12);
 const up=new THREE.Group();up.position.y=1.2;g.add(up);box(2.6,1,3,yl,0,.5,-.35,up);box(2.5,1.1,.8,M(0x3a3a3a),0,.6,-1.85,up);box(.9,.6,1.4,yl,.75,1.2,-.9,up);cyl(.06,.06,.6,dk,.9,1.8,-1.2,up,6);
 gpCab(up,1.05,1.5,1.4,-.72,1,.45,dk);box(.5,.12,.5,dk,-.72,1.15,.3,up);
 const boom=new THREE.Group();boom.position.set(.35,1.1,.95);up.add(boom);const b=box(.38,.48,3.6,yl,0,0,1.8,boom);cyl(.09,.09,2.2,M(0xc8ccd0,{metalness:.8}),-.25,-.35,1.1,boom,6).rotation.x=Math.PI/2-.2;
 const arm=new THREE.Group();arm.position.set(0,0,3.6);boom.add(arm);box(.32,.38,2.2,yl,0,0,1.1,arm);
 const bk=new THREE.Group();bk.position.set(0,0,2.2);arm.add(bk);box(.9,.12,.7,dk,0,-.05,.35,bk);box(.9,.55,.1,dk,0,.22,.68,bk);for(const s of [-.45,.45])box(.06,.5,.7,dk,s,.2,.35,bk);for(let i=-3;i<=3;i++)box(.07,.1,.16,M(0x888888,{metalness:.7}),i*.13,-.08,.74,bk);
 const fill=box(.78,.3,.56,gpMat(),0,.18,.35,bk);fill.visible=false;
 const c=vehOpen(g,4.4,2.9,2.4,'excavator',{vmax0:3.4,acc0:1.6,nofuel:true,tracked:true,label:'an excavator',name:'Excavator',up,boom,arm,bk,fill,tip:gpMarker(bk,0,-.1,.8),seat:gpMarker(up,-.72,1.25,.45),boomA:-.45,swing:0,curl:.6,cap:1,load:0,kind:'gravel'});return c;}
function makeLoader(skid){const g=new THREE.Group(),yl=M(skid?0xe8e2d0:GPCOL.yl,{roughness:.5}),dk=M(GPCOL.dk,{roughness:.6}),S=skid?.62:1;
 if(skid){box(1.4,.8,2.2,yl,0,.75,-.1,g);box(1.2,.5,.7,dk,0,1.1,-.9,g);gpCab(g,1,1.1,1.1,0,1.15,0,dk);for(const x of [-.75,.75])for(const z of [-.6,.6]){const w=cyl(.36,.36,.3,M(0x161616,{roughness:.85}),x,.36,z,g,12);w.rotation.z=Math.PI/2;}}
 else{box(2.2,1.2,2.4,yl,0,1.3,-1.4,g);box(1.9,.9,1.8,yl,0,1.2,1,g);box(2,.5,.6,dk,0,1.2,-2.7,g);gpCab(g,1.3,1.5,1.4,0,1.9,-.9,dk);cyl(.08,.08,.8,dk,.6,2.4,-2.2,g,6);}
 const arms=new THREE.Group();arms.position.set(0,skid?1.3:1.7,skid?-.55:.2);g.add(arms);const AL=skid?1.9:2.7;for(const s of [-1,1])box(.18,.24,AL,dk.color?M(skid?0x2a2a2a:GPCOL.yl,{roughness:.5}):dk,s*(skid?.78:.75),0,AL/2,arms);
 const bk=new THREE.Group();bk.position.set(0,0,AL);arms.add(bk);const BW=skid?1.6:2.6;box(BW,.12,skid?.6:1,dk,0,-.2,.3,bk);box(BW,skid?.5:.8,.1,dk,0,.1,-.15,bk);for(const s of [-BW/2,BW/2])box(.06,skid?.5:.8,skid?.6:1,dk,s,.1,.3,bk);
 const fill=box(BW-.2,skid?.28:.42,skid?.45:.8,gpMat(),0,.05,.3,bk);fill.visible=false;
 const c=vehOpen(g,skid?2.6:5.4,skid?1.7:2.6,skid?1.55:2.15,skid?'skid':'loader',{vmax0:skid?6.5:7.5,acc0:skid?3.5:2.4,nofuel:true,tracked:skid,label:skid?'a skid steer':'a wheel loader',name:skid?'Skid steer':'Wheel loader',arms,bk,fill,tip:gpMarker(bk,0,-.2,skid?.6:1),seat:gpMarker(g,0,skid?1.25:2,skid?0:-.9),armA:skid?.6:.5,armLo:skid?.62:.52,armHi:skid?-.65:-.75,cap:skid?1:2,load:0,kind:'gravel'});
 if(!skid)for(const [x,z] of [[-1.2,1.05],[1.2,1.05],[-1.2,-1.6],[1.2,-1.6]]){const w=vehWheel(g,.78,.6,x,.78,z);c.wheels.push(w);cyl(.36,.36,.62,M(0xd8a000),0,0,0,w.m,10);}
 return c;}
function makeDozer(){const g=new THREE.Group(),yl=M(GPCOL.yl,{roughness:.5}),dk=M(GPCOL.dk,{roughness:.6});gpTracks(g,3.8,2.8);box(1.8,1,3.4,yl,0,1.2,-.1,g);box(1.7,.8,1.4,yl,0,1.6,1,g);for(let i=0;i<5;i++)box(1.5,.04,.06,dk,0,1.55+i*.13,1.71,g);
 gpCab(g,1.5,1.4,1.4,0,1.75,-.9,dk);cyl(.07,.07,.9,dk,.5,2.3,.6,g,6);
 const bl=new THREE.Group();bl.position.set(0,.7,2.2);g.add(bl);const b=new THREE.Mesh(new THREE.CylinderGeometry(.75,.75,3.4,12,1,true,Math.PI*.5,Math.PI*.6),new THREE.MeshStandardMaterial({color:GPCOL.yl,roughness:.5,side:THREE.DoubleSide}));b.rotation.z=Math.PI/2;b.position.set(0,.1,-.2);bl.add(b);box(3.4,.14,.2,M(0x777777,{metalness:.7}),0,-.6,.25,bl);for(const s of [-1,1]){const a=box(.16,.16,1.6,dk,s*1.2,.3,-.9,bl);a.rotation.x=-.25;}
 for(const s of [-.5,.5]){const r=box(.12,.9,.3,dk,s,.6,-2.1,g);r.rotation.x=.3;}
 return vehOpen(g,4.8,3.4,2.05,'dozer',{vmax0:4.2,acc0:1.8,nofuel:true,tracked:true,label:'a bulldozer',name:'Bulldozer',blade:bl,bladeDown:false,seat:gpMarker(g,0,1.95,-.9)});}
function makeDumpTruck(haul){if(haul)return makeHaul();const g=new THREE.Group(),yl=M(GPCOL.yl,{roughness:.5}),dk=M(GPCOL.dk,{roughness:.6}),gr=M(0xc0392b,{roughness:.5});
 box(1.9,.4,6.2,dk,0,.95,-.2,g);box(2.3,1.2,1.6,gr,0,1.75,2.35,g);box(2.2,.5,.9,M(0x2a2a2a),0,1.3,3.05,g);gpCab(g,2.1,1.1,1.5,0,2.35,2.35,dk);
 const bed=new THREE.Group();bed.position.set(0,1.3,-3.1);g.add(bed);const BL=4.6,BW=2.4;box(BW,.12,BL,gr,0,0,BL/2,bed);for(const s of [-1,1])box(.1,.9,BL,gr,s*BW/2,.45,BL/2,bed);box(BW,1.1,.12,gr,0,.55,BL-.06,bed);box(BW,.12,.9,gr,0,1.15,BL+.35,bed);
 const heap=mesh(new THREE.BoxGeometry(BW-.25,1,BL-.4),gpMat(),0,.1,BL/2,bed);heap.visible=false;
 const c=vehOpen(g,6.8,2.5,2.3,'dumptruck',{vmax0:12,acc0:3.4,nofuel:true,label:'a dump truck',name:'Dump truck',bed,heap,tilt:0,tiltT:0,cap:6,load:0,kind:'gravel',S:1,BL,seat:gpMarker(g,-.45,2.4,2.35)});
 for(const [x,z] of [[-1.05,2.3],[1.05,2.3],[-1.05,-1.6],[1.05,-1.6],[-1.05,-2.7],[1.05,-2.7]]){const w=vehWheel(g,.5,.5,x,.5,z);c.wheels.push(w);cyl(.22,.22,.52,M(0x8a8a8a,{metalness:.6}),0,0,0,w.m,10);}
 return c;}
/* the haul truck: a two-storey mining truck. The cab sits on a deck over the engine, up a ladder, and the bed's canopy reaches over it */
function makeHaul(){const g=new THREE.Group(),yl=M(GPCOL.yl,{roughness:.5}),dk=M(GPCOL.dk,{roughness:.6}),st=st0();
 box(2.6,.9,10,dk,0,1.7,-.3,g);box(3.2,2.1,2.6,yl,0,2.6,4.1,g);box(3,1.4,.12,M(0x1e1e1e),0,2.5,5.42,g);for(let i=0;i<6;i++)box(2.8,.06,.14,st,0,1.95+i*.22,5.5,g);
 box(5,.16,3,yl,0,3.75,3.9,g);for(const x of [-2.45,2.45])for(const z of [2.5,5.3])box(.06,.9,.06,st,x,4.25,z,g);for(const x of [-2.45,2.45])box(.05,.05,2.9,st,x,4.7,3.9,g);box(4.9,.05,.05,st,0,4.7,5.35,g);
 gpCab(g,1.6,1.5,1.7,-1.4,3.83,3.6,dk);box(1.5,.12,1.6,yl,-1.4,5.38,3.6,g);
 /* the ladder, angled up the front right */for(let i=0;i<9;i++){const r=box(.9,.05,.18,st,1.9,.5+i*.37,5.9-i*.2,g);}for(const x of [1.45,2.35]){const rl=box(.06,.06,3.9,st,x,2.05,5.1,g);rl.rotation.x=1.07;}
 const bed=new THREE.Group();bed.position.set(0,3.05,-5.4);g.add(bed);const BL=8.2,BW=5;
 box(BW,.2,BL,yl,0,0,BL/2,bed);for(const s of [-1,1]){const sd=box(.16,1.9,BL,yl,s*BW/2,.95,BL/2,bed);}box(BW,2.2,.16,yl,0,1.1,BL-.08,bed);box(BW,.16,2.8,yl,0,2.2,BL+1.3,bed);/* canopy over the cab */
 for(let i=0;i<4;i++)box(.18,1.9,.18,M(0xd8a000),-BW/2-.1,.95,1+i*2,bed);for(let i=0;i<4;i++)box(.18,1.9,.18,M(0xd8a000),BW/2+.1,.95,1+i*2,bed);
 const heap=mesh(new THREE.BoxGeometry(BW-.4,1,BL-.6),gpMat(),0,.1,BL/2,bed);heap.visible=false;
 const c=vehOpen(g,11.2,5.4,4.6,'haul',{vmax0:8.5,acc0:1.6,nofuel:true,label:'a haul truck the size of a house',name:'Haul truck',bed,heap,tilt:0,tiltT:0,cap:14,load:0,kind:'gravel',S:2,BL,seat:gpMarker(g,-1.4,4.05,3.6)});
 const tm=M(0x141414,{roughness:.9}),hm=M(0x8a8a8a,{metalness:.6});for(const [x,z] of [[-2,3.6],[2,3.6],[-1.45,-3.2],[1.45,-3.2],[-2.55,-3.2],[2.55,-3.2]]){const w=vehWheel(g,1.45,1,x,1.45,z,tm);c.wheels.push(w);cyl(.7,.7,1.04,hm,0,0,0,w.m,12);}
 return c;}
function st0(){return M(0x8a8f96,{metalness:.6,roughness:.4});}
function makeRoller(){const g=new THREE.Group(),yl=M(GPCOL.yl,{roughness:.5}),dk=M(GPCOL.dk,{roughness:.6});const dr=cyl(.75,.75,2,M(0x8a8f96,{metalness:.6,roughness:.4}),0,.75,1.3,g,18);dr.rotation.z=Math.PI/2;box(2.3,.5,.5,yl,0,1.3,1.3,g);for(const s of [-1,1])box(.12,1,1.4,yl,s*1.08,.9,1.3,g);
 box(1.8,1,2.2,yl,0,1.1,-.9,g);gpCab(g,1.5,1.3,1.3,0,1.6,-.9,dk);
 const c=vehOpen(g,4.2,2.3,1.95,'roller',{vmax0:3.6,acc0:1.6,nofuel:true,label:'a road roller',name:'Road roller',drum:dr,vib:false,seat:gpMarker(g,0,1.8,-.9)});for(const x of [-.9,.9])c.wheels.push(vehWheel(g,.62,.5,x,.62,-1.2));return c;}
withSeed('gravel-pit-machines',()=>{VEH2.excavator=vehPark(makeExcavator(),300,-58,Math.PI);
VEH2.loader=vehPark(makeLoader(false),286,-74,0);
VEH2.skid=vehPark(makeLoader(true),279,-74,0);
VEH2.dozer=vehPark(makeDozer(),292,-74,0);
VEH2.dumptruck=vehPark(makeDumpTruck(false),306,-74,0);
VEH2.haul=vehPark(makeDumpTruck(true),282,-92,Math.PI/2);
VEH2.roller=vehPark(makeRoller(),299,-74,0);});
for(const k of ['excavator','loader','skid','dozer','dumptruck','haul','roller'])VEH2[k].pit=true;
/* ---- the goose sits in the cab, wherever the cab is (the excavator's turns) ---- */
{const v=new THREE.Vector3();const _d=driveUpdate;driveUpdate=function(dt){_d(dt);const c=DRV.car;if(c&&c.seat&&GPM[c.type]){c.g.updateMatrixWorld(true);c.seat.getWorldPosition(v);goose.pos.set(v.x,v.y,v.z);goose.h=c.hd+(c.swing||0);}};}
/* ---- dig, dump, pay ---- */
function gpTrucks(){return [VEH2.dumptruck,VEH2.haul].filter(Boolean);}
function gpBedPos(t){const v=new THREE.Vector3(0,0,t.BL/2);t.bed.localToWorld(v);return v;}
function gpDig(c,P){const p=gpPileAt(P.x,P.z,.4);let got=0,kind='gravel';
 if(p){got=gpTake(p,c.cap);if(p.cone)kind='gravel';}
 else if(inPit(P.x,P.z)){got=c.cap;stripeAt(P.x,P.z,c.hd,1,1,0x7a6e5a);}
 else if(onRoad(P.x,P.z)||onWalk(P.x,P.z)||paved(P.x,P.z)){toast('<em>'+c.name+'</em>Asphalt. The bucket bounces off it with a noise the whole street heard.');sNoise(P,{len:.3,type:'bandpass',f:900,vol:.4});return false;}
 else{got=c.cap;kind='dirt';stripeAt(P.x,P.z,c.hd,1.2,1.2,0x5a4028);chaos(2,'Dug a hole in a lawn with '+c.label,P);if(!SAVE.det.gpLawn){SAVE.det.gpLawn=1;persist();toast('<em>'+c.name+'</em>That was somebody’s lawn. It is now in your bucket. They will notice the hole first, then the goose.');}}
 if(!got)return false;c.load=got;c.kind=kind;sNoise(P,{len:.5,type:'lowpass',f:300,vol:.35});puff(V(P.x,.3,P.z),5,kind==='dirt'?0x6a5038:0xb8ac96);return true;}
function gpDump(c,P,n,kind){const H=GP.hopper;
 if(Math.hypot(P.x-H.x,P.z-H.z)<3.4){gpCrush(n,kind);return 'hopper';}
 for(const t of gpTrucks()){if(t===c||t===DRV.car&&c!==t)continue;if(t.tilt>.1)continue;const b=gpBedPos(t),q=t.bed.worldToLocal(V(P.x,P.y,P.z));if(Math.abs(q.x)<1.2*t.S+.6&&q.z>-1&&q.z<t.BL+1.4&&P.y>b.y-.6){const room=t.cap-t.load;const put=Math.min(room,n);if(put>0){t.load+=put;if(t.kind!==kind&&t.load>put)t.kind='mixed';else t.kind=kind;gpHeap(t);}
   if(n-put>0)gpPile(P.x+rand(-1,1),P.z+rand(-1,1),n-put);sNoise(P,{len:.6,type:'lowpass',f:220,vol:.5});toast(`<em>${esc(t.name)}</em>${t.load}/${t.cap} scoops${put<n?'. It’s full. The rest went on the ground.':'.'}`);return 'truck';}}
 const who=NPCS.find(q=>q.active!==false&&!q.rag&&Math.hypot(q.pos.x-P.x,q.pos.z-P.z)<1.5);
 if(who){chaos(4,'Dumped gravel on someone',P);who.sayCD=0;sayText(who,pick(['WHY.','I’m in it. I’m in the gravel.','Is that a goose driving that?','I just got this jacket.','…okay.']),true);who.state='flee';who.stateT=3;}
 const car=ALLCARS().find(o=>o.parked&&!o.open&&!o.exploded&&Math.hypot(o.pos.x-P.x,o.pos.z-P.z)<2.2);if(car){try{carDamage(car,P.x,P.z,8+n*3,0,0);}catch(e){}chaos(5,'Filled a parked car with gravel',P);toast('<em>Gravel</em>Most of it went on the car. Some of it went in the car. The car did not have a sunroof before.');}
 gpPile(P.x,P.z,n);sNoise(P,{len:.7,type:'lowpass',f:200,vol:.5});puff(V(P.x,.4,P.z),6,0xb8ac96);
 if(!inPit(P.x,P.z,2)&&!who&&!car)chaos(2,'Left a pile of gravel in town',P);return 'ground';}
function gpCrush(n,kind){GP.crushT=Math.max(GP.crushT,3+n*.6);if(kind==='dirt'){toast('<em>Crusher</em>It coughs. That was a lawn. Gord says he’ll “allow it,” and pays nothing.');return;}
 const pay=n*GP.pay;addCash(pay,'Gravel to the crusher');GP.coneP.u+=n;gpPileFit(GP.coneP);const S=SAVE.gp||(SAVE.gp={n:0});S.n+=n;persist();
 toast(`<em>Crusher</em>${n} scoop${n>1?'s':''} of gravel. Gord pays $${pay} out of a coffee can. Total this career: ${S.n}.`);
 if(S.n>=50&&!S.m50){S.m50=1;persist();post('Westhaven Sand & Gravel','Our new operator has moved fifty scoops this week. It is a goose. It works for coffee-can money and has never once asked about the hard hat.');}}
function gpHeap(t){t.heap.visible=t.load>0;const f=t.load/t.cap;t.heap.scale.y=Math.max(.05,f*.9*t.S);t.heap.position.y=.06*t.S+t.heap.scale.y/2;t.heap.material=t.kind==='dirt'?(GP.dm||(GP.dm=M(0x5a4028,{roughness:1}))):gpMat();}
function gpTip(c){const v=new THREE.Vector3();c.g.updateMatrixWorld(true);c.tip.getWorldPosition(v);return v;}
function gpBucketE(c){const P=gpTip(c);
 if(c.load>0){c.dumpT=.6;const r=gpDump(c,P,c.load,c.kind);c.load=0;c.fill.visible=false;return r;}
 if(P.y>gpGroundY(P.x,P.z)+.8){toast(`<em>${esc(c.name)}</em>The bucket is in the air. Lower it to the ground to dig (${c.type==='excavator'?'F':'F'}).`);return null;}
 if(gpDig(c,P)){c.fill.visible=true;c.fill.material=c.kind==='dirt'?(GP.dm||(GP.dm=M(0x5a4028,{roughness:1}))):gpMat();if(!SAVE.det.gpDig){SAVE.det.gpDig=1;persist();toast('<em>Full bucket.</em>Now raise it (R) and put it somewhere: a truck, the crusher hopper, the ground, a person. E to dump.');}}return null;}
function gpTruckDump(t){if(!t.load)return;const fx=Math.sin(t.hd),fz=Math.cos(t.hd),P=V(t.pos.x-fx*(t.L/2+.8*t.S),1,t.pos.z-fz*(t.L/2+.8*t.S));const n=t.load,k=t.kind;t.load=0;gpHeap(t);
 const H=GP.hopper;if(Math.hypot(P.x-H.x,P.z-H.z)<4.2*t.S){gpCrush(n,k);return;}gpDump(t,P,n,k);}
/* ---- keys ---- */
function gpKey(c,code){if(code==='KeyE'&&(c.type==='excavator'||c.type==='loader'||c.type==='skid')){gpBucketE(c);return true;}
 if(code==='KeyR'&&(c.type==='dumptruck'||c.type==='haul')){c.tiltT=c.tiltT>.5?0:1;sTone(c.pos,c.tiltT?140:180,c.tiltT?220:110,.6,'sawtooth',.06);return true;}
 if(code==='KeyR'&&c.type==='dozer'){c.bladeDown=!c.bladeDown;sNoise(c.pos,{len:.4,type:'lowpass',f:260,vol:.3});toast(c.bladeDown?'<em>Blade down.</em>Everything in front of you is now going where you are going.':'<em>Blade up.</em>Just a bulldozer now. Recreationally.');return true;}
 if(code==='KeyR'&&c.type==='roller'){c.vib=!c.vib;toast(c.vib?'<em>Vibration on.</em>Your teeth would be rattling if you had them.':'<em>Vibration off.</em>The ground stops humming.');return true;}
 if((code==='KeyR'||code==='KeyF'||code==='KeyZ'||code==='KeyC')&&(c.type==='excavator'||c.type==='loader'||c.type==='skid'))return true;
 return false;}
{const _k=spKey;spKey=function(code){const c=DRV.car;if(c&&GPM[c.type]&&code!=='KeyL'&&gpKey(c,code))return true;return _k(code);};}
{const _h=spHint2;spHint2=function(c){if(!c||!GPM[c.type])return _h(c);const K=(a,b)=>` &nbsp; <span class="kbd">${a}</span> ${b}`;
 if(c.type==='excavator')return K('R/F','Boom')+K('Z/C','Swing')+K('E',c.load?'Dump':'Dig');
 if(c.type==='loader'||c.type==='skid')return K('R/F','Arms')+K('E',c.load?`Dump (${c.load})`:'Scoop');
 if(c.type==='dozer')return K('R',c.bladeDown?'Blade up':'Blade down');
 if(c.type==='roller')return K('R',c.vib?'Vibration off':'Vibration on');
 return K('R',c.tiltT?'Lower the bed':(c.load?`Dump (${c.load}/${c.cap})`:'Raise the bed'))+` · ${c.load}/${c.cap}`;};}
/* ---- every frame: hydraulics, pushing, rolling, the plant ---- */
DET.tick.push(dt=>{const c=DRV.car;
 /* the plant runs while it has something to crush */
 if(GP.belt){const on=GP.crushT>0;if(on){GP.crushT-=dt;GP.belt.offset.y-=dt*.8;if(AC&&Math.random()<dt*5&&Math.hypot(goose.pos.x-GP.hopper.x,goose.pos.z-GP.hopper.z)<45)sNoise(V(GP.hopper.x,2,GP.hopper.z),{len:.25,type:'lowpass',f:140,vol:.25});}}
 for(const t of gpTrucks()){/* beds rise and fall even when nobody's in the cab */const t0=t.tilt;t.tilt=approach(t.tilt,t.tiltT,dt*.6);t.bed.rotation.x=-t.tilt*.9;if(t.tilt>.85&&t0<=.85)gpTruckDump(t);if(Math.abs(t.tilt-t0)>1e-4&&AC&&Math.random()<dt*4)sNoise(t.pos,{len:.2,type:'lowpass',f:180,vol:.1});}
 if(!c||!GPM[c.type])return;
 const fx=Math.sin(c.hd),fz=Math.cos(c.hd),k=keys,inp=!(G.cut>0);
 /* tracks and skid steers turn on the spot */
 if(c.tracked&&inp&&Math.abs(c.sp||0)<1.2){const s=(k.KeyA||k.ArrowLeft?1:0)-(k.KeyD||k.ArrowRight?1:0);if(s){c.hd+=s*dt*(c.type==='skid'?1.8:.75);c.g.rotation.y=c.hd;}}
 if(AC&&Math.random()<dt*3)sNoise(c.pos,{len:.25,type:'lowpass',f:90+Math.abs(c.sp||0)*12,vol:.12});
 if((c.sp||0)<-.4&&G.t>(c.beepT||0)&&AC){c.beepT=G.t+.7;sTone(c.pos,1100,1100,.25,'square',.05);}
 if(c.type==='excavator'){if(inp){if(k.KeyR)c.boomA=Math.max(-1,c.boomA-dt*.55);if(k.KeyF)c.boomA=Math.min(.1,c.boomA+dt*.55);if(k.KeyZ)c.swing+=dt*.85;if(k.KeyC)c.swing-=dt*.85;}
  c.up.rotation.y=c.swing;c.boom.rotation.x=c.boomA;c.arm.rotation.x=.95+Math.max(0,c.boomA)*.5;c.dumpT=Math.max(0,(c.dumpT||0)-dt);c.bk.rotation.x=c.dumpT>0?-.7:(c.load?.15:.6);
  if((k.KeyR||k.KeyF||k.KeyZ||k.KeyC)&&AC&&Math.random()<dt*6)sTone(c.pos,140+Math.random()*30,160,.12,'sawtooth',.025);}
 if(c.type==='loader'||c.type==='skid'){if(inp){if(k.KeyR)c.armA=Math.max(c.armHi,c.armA-dt*.6);if(k.KeyF)c.armA=Math.min(c.armLo,c.armA+dt*.6);}
  c.arms.rotation.x=c.armA;c.dumpT=Math.max(0,(c.dumpT||0)-dt);c.bk.rotation.x=-c.armA+(c.dumpT>0?.9:(c.load?-.35:0));
  /* drive the bucket into a pile with it down and it fills on its own */
  if(!c.load&&c.armA>c.armLo-.08&&(c.sp||0)>.8){const P=gpTip(c);const p=gpPileAt(P.x,P.z,0);if(p&&gpDig(c,P)){c.fill.visible=true;c.fill.material=gpMat();}}
  if((k.KeyR||k.KeyF)&&AC&&Math.random()<dt*6)sTone(c.pos,150,170,.12,'sawtooth',.025);}
 if(c.type==='dozer'){c.blade.position.y=lerp(c.blade.position.y,c.bladeDown?.62:1.05,1-Math.exp(-5*dt));
  if(c.bladeDown&&(c.sp||0)>.15){const mv=(c.sp||0)*dt,bx=c.pos.x+fx*(c.L/2+.4),bz=c.pos.z+fz*(c.L/2+.4),W=1.9;
   let pushed=false;for(const p of GP.piles){if(p.u<=0||p.cone)continue;const rx=p.x-c.pos.x,rz=p.z-c.pos.z,al=rx*fx+rz*fz,lt=rx*fz-rz*fx,r=gpPileR(p.u);if(al>c.L/2-.3&&al<c.L/2+r+.3&&Math.abs(lt)<W+r*.4){const want=c.L/2+r*.85;if(al<want){p.x+=fx*(want-al);p.z+=fz*(want-al);}p.x+=fx*mv;p.z+=fz*mv;gpPileFit(p);pushed=true;}}
   if(!pushed&&inPit(bx,bz,-1)){c.scrape=(c.scrape||0)+mv*.35;if(c.scrape>1){gpPile(bx+fx*.8,bz+fz*.8,c.scrape);c.scrape=0;}}
   for(const o of OBJS){if(o.gone||o.heldBy||o.worn||o.inv)continue;const rx=o.pos.x-c.pos.x,rz=o.pos.z-c.pos.z,al=rx*fx+rz*fz,lt=rx*fz-rz*fx;if(al>c.L/2-.2&&al<c.L/2+1&&Math.abs(lt)<W){o.rest=false;if(o.vel)o.vel.set(fx*(c.sp+.5),.6,fz*(c.sp+.5));else{o.pos.x+=fx*mv;o.pos.z+=fz*mv;}}}
   for(const o of ALLCARS()){if(o===c||!o.parked||o.exploded||o.liftBy||o.boat||o===DRV.car)continue;const rx=o.pos.x-c.pos.x,rz=o.pos.z-c.pos.z,al=rx*fx+rz*fz,lt=rx*fz-rz*fx,half=Math.abs(Math.cos(o.hd-c.hd))*o.L/2+Math.abs(Math.sin(o.hd-c.hd))*o.W/2;
    if(al>c.L/2-.3&&al<c.L/2+half+.4&&Math.abs(lt)<W+.6){unparkCar(o);const want=c.L/2+half+.3;const d=Math.max(mv,want-al);o.pos.x+=fx*d;o.pos.z+=fz*d;o.g.position.x=o.pos.x;o.g.position.z=o.pos.z;parkCar(o);
     if(G.t>(c.pushCD||0)){c.pushCD=G.t+1.5;sNoise(o.pos,{len:.5,type:'lowpass',f:240,vol:.35});if(!o.pit&&!o.owned)chaos(3,'Bulldozed a parked car',o.pos);try{if(!o.open)carDamage(o,o.pos.x-fx,o.pos.z-fz,4,0,0);}catch(e){}}}}
   if(AC&&Math.random()<dt*4)sNoise(c.pos,{len:.3,type:'highpass',f:500,vol:.08});}}
 if(c.type==='roller'&&c.vib){c.drum.position.y=.75+Math.sin(G.t*60)*.02;if(AC&&Math.random()<dt*8)sNoise(c.pos,{len:.12,type:'lowpass',f:70,vol:.18});
  for(const o of OBJS){if(o.gone||o.heldBy||o.worn||o.inv||o.flat)continue;const rx=o.pos.x-c.pos.x,rz=o.pos.z-c.pos.z,al=rx*fx+rz*fz,lt=rx*fz-rz*fx;if(Math.abs(al-1.3)<.9&&Math.abs(lt)<1.1&&(o.mass||1)<40){o.flat=true;if(o.mesh)o.mesh.scale.y*=.15;o.rest=true;if(o.vel)o.vel.set(0,0,0);sNoise(o.pos,{len:.2,type:'bandpass',f:600,vol:.3});toast(`<em>Road roller</em>${esc(o.name||o.kind)}: flattened. It is a ${esc(o.name||o.kind)} in two dimensions now.`);chaos(1,'Flattened something with a road roller',o.pos);}}
  for(const n of NPCS){if(n.active===false||n.rag)continue;if(dist(n.pos,c.pos)<9&&Math.random()<dt*.3){n.sayCD=0;sayText(n,pick(['My fillings.','Is that… vibrating?','Please stop.','The ground is humming.']),true);}}}
 /* first ride */
 const key='veh_'+c.type;if(!SAVE.det[key]){SAVE.det[key]=1;persist();const L={excavator:'Excavator. R and F move the boom, Z and C swing the cab, E digs and dumps. A and D turn the tracks on the spot. Nobody has checked whether you can operate this. Nobody is going to.',
  loader:'Wheel loader. R and F raise and lower the arms. Drive into a pile with the bucket down and it fills; raise it over a truck and press E. It is the size of a garage. So are you, now.',
  skid:'Skid steer. Small, fast, spins on the spot. R and F for the arms, E to scoop and dump. It will tip if you look at it wrong. It hasn’t yet.',
  dozer:'Bulldozer. R drops the blade. Then whatever is in front of you is your problem, and then it isn’t.',
  dumptruck:'Dump truck. Get something to fill the bed (the excavator or a loader), back it up to the crusher hopper, press R.',
  haul:'Haul truck. The tyres are taller than you. The ladder is not designed for feet like yours. Fourteen scoops to fill it. R raises the bed.',
  roller:'Road roller. R turns on the vibration. Anything small in front of the drum will be made flat. That is the whole job.'};toast(`<em>${esc(c.name)}</em>${L[c.type]}`);}});
/* the scale: drive a truck onto the plate and Gord reads you the weight */
DET.slow.push(()=>{const c=DRV.car;if(!c||(c.type!=='dumptruck'&&c.type!=='haul'))return;const S=GP.scale;const on=c.pos.x>S.x0&&c.pos.x<S.x1&&c.pos.z>S.z0&&c.pos.z<S.z1&&Math.abs(c.sp||0)<1;
 if(on&&!c.onScale){c.onScale=true;const kg=Math.round((c.type==='haul'?52000:11000)+c.load*(c.type==='haul'?2600:1300)+rand(-40,40));toast(`<em>Scale house</em>${kg.toLocaleString()} kg. Gord writes it down, then writes “goose” next to it, then underlines it.`);sTone(c.pos,880,880,.2,'sine',.06);}
 else if(!on)c.onScale=false;});
/* Gord, the foreman, by the scale house door */
const GP_GORD=bizOwner('gp_gord','Gord','Gord Pruitt · Pit Foreman, Westhaven Sand & Gravel',{skin:0xe0b898,shirt:0xf28a1a,pants:0x3a4a6a,hair:0x8a8a8a,hat:0xf2c230},null,288,-99.2,0);
GP_GORD.menu=()=>{const o=[],S=SAVE.gp||(SAVE.gp={n:0});
 o.push(['Ask how it works',()=>setTimeout(()=>showDlg('Gord','Dig it out with the excavator or a loader. Put it in a truck. Back the truck up to the hopper and dump it. Two bucks a scoop out of the coffee can. I don’t ask where you learned to drive. You don’t ask why I’m letting you.',[]),60)]);
 o.push(['Ask about the machines',()=>setTimeout(()=>showDlg('Gord','Excavator, wheel loader, skid steer, dozer, the dump truck, the big haul truck and the roller. Keys are in all of them. Keys are always in all of them. That’s the policy.',[]),60)]);
 o.push(bizBuy('A hard hat',4,'Gord',()=>toast('<em>Hard hat.</em>It does not fit a goose. You wear it anyway, sideways. Gord says that counts.')));
 o.push(['Ask about your record',()=>setTimeout(()=>showDlg('Gord',S.n?`${S.n} scoops through the crusher. That’s ${S.n>=50?'more than my nephew':'not bad'}. My nephew is a person.`:'You haven’t moved any gravel yet. You’ve moved a lot of other things. Not gravel.',[]),60)]);
 return [o,pick(['“Insurance is someone else’s problem.”','“Hard hat. No? Fine.”','“The crusher eats rocks. Don’t feed it anything that isn’t a rock. I’m looking at you specifically.”','“Back it up to the hopper. Slower. Slower. That’s fine.”'])];};
LMICONS.push({x:(PIT.x0+PIT.x1)/2,z:(PIT.z0+PIT.z1)/2,ic:'🚜',name:'Westhaven Sand & Gravel'});

/* ---------- office (moved east, out of the river: 110 m east, 37 m south) ---------- */
rvMove(110,37,()=>{const W=14,H=14;const om=new THREE.MeshStandardMaterial({map:TX.office,emissiveMap:TX.office,emissive:col(0xffe2a8),emissiveIntensity:0,roughness:.35,metalness:.3,color:col(0xffffff)});windowMats.push(om);
 const g=new THREE.BoxGeometry(W,H,W);scaleUV(g,2,2);const b=mesh(g,om,53,H/2,0);blockers.push(b);addCol(46,60,-7,7,14.6);
 box(W+.4,.6,W+.4,M(0x3b4148),53,H+.3,0);box(2.5,.2,4,M(0x3b4148),45,3.2,0);
 box(.1,2.6,2.4,M(0x1d2a33,{roughness:.05,metalness:.7}),45.95,1.3,0,scene,false);
 const st=signTex('WESTHAVEN FINANCIAL GROUP','#1f2a33','#e8e4d8',1024,120,'600 64px Inter, Arial');const sg=mesh(new THREE.PlaneGeometry(9,1.05),new THREE.MeshStandardMaterial({map:st,roughness:.5}),45.93,4.3,0,scene,false);sg.rotation.y=-Math.PI/2;
});

/* ---------- market ---------- */
const doorPanels=[];let doorCol;
{const H=4.6,brickM=new THREE.MeshStandardMaterial({map:TX.brick,roughness:.9,color:col(0xffffff)});
 const wall=(x0,x1,z0,z1)=>{const w=x1-x0,d=z1-z0;const g=new THREE.BoxGeometry(w,H,d);scaleUV(g,Math.max(w,d)/3,H/3);const m=mesh(g,brickM,(x0+x1)/2,H/2,(z0+z1)/2);blockers.push(m);addCol(x0,x1,z0,z1,4.6);return m;};
 wall(8,17,37,37.3);wall(21,30,37,37.3);wall(8,30,50.7,51);wall(8,8.3,37,51);wall(29.7,30,37,51);
 box(4,1.6,.3,brickM,19,H-.8,37.15);
 const roof=box(22.6,.4,14.6,M(0x55595e),19,H+.2,44);blockers.push(roof);PLAT.push({x0:7.7,x1:30.3,z0:36.7,z1:51.3,y:H+.4});
 // windows on front
 for(const x of [10.5,14.5,23.5,27.5]){box(3.2,2.2,.08,M(0x2a3a44,{roughness:.05,metalness:.6}),x,1.7,36.95,scene,false);}
 const sgn=signTex('WESTHAVEN MARKET','#234a35','#f5efe0');const s=mesh(new THREE.PlaneGeometry(10,1.5),new THREE.MeshStandardMaterial({map:sgn,roughness:.6}),19,3.85,36.82,scene,false);s.rotation.y=Math.PI;
 const aw=ctex(256,64,(g,w,h)=>{for(let i=0;i<16;i++){g.fillStyle=i%2?'#f2efe6':'#2f6b49';g.fillRect(i*16,0,16,h);}},true);
 for(const x of [12.5,25.5]){const a=box(7,.08,1.6,new THREE.MeshStandardMaterial({map:aw,roughness:.9}),x,3.05,36.2);a.rotation.x=-.32;}
 // doors
 const glass=new THREE.MeshStandardMaterial({color:col(0xbfd9e6),roughness:.05,metalness:.2,transparent:true,opacity:.35});
 for(const x of [18,20]){const d=box(2,2.7,.06,glass,x,1.35,37.15,scene,false);doorPanels.push({m:d,x0:x,open:x<19?-1.95:1.95});box(2,.08,.1,M(0x9aa0a6,{metalness:.8,roughness:.3}),x,2.7,37.15,doorPanels[doorPanels.length-1].m,false).position.set(0,1.35,0);}
 doorCol=addCol(17,21,37,37.3,4.6);
 // floor & interior
 const tg=new THREE.PlaneGeometry(21.4,13.4);scaleUV(tg,21.4/2,13.4/2);const fl=mesh(tg,new THREE.MeshStandardMaterial({map:TX.tile,roughness:.35,color:col(0xffffff)}),19,.02,44,scene,false);fl.rotation.x=-Math.PI/2;
 const shelfM=M(0xe4e6e8,{roughness:.5,metalness:.2});
 const shelf=(x0,z0)=>{const g=new THREE.Group();g.position.set(x0+3,0,z0+.35);scene.add(g);box(6,1.6,.05,shelfM,0,.8,.33,g);for(const y of [.1,.55,1.0,1.45])box(6,.04,.7,shelfM,0,y,0,g);for(const sx of [-3,3])box(.05,1.6,.7,shelfM,sx,.8,0,g);
  const PC=[0xc0392b,0x2e86c1,0xf1c40f,0x27ae60,0x8e44ad,0xe67e22,0xecf0f1];
  for(let i=0;i<14;i++){const by=pick([.12,1.47]);const bh=rand(.15,.3);inst('goods',GEO.box,M(0xffffff,{roughness:.6}),x0+3+rand(-2.8,2.8),by+bh/2,z0+.35+rand(-.15,.15),0,0,0,rand(.15,.3),bh,rand(.1,.2),pick(PC));}
  for(let i=0;i<10;i++){const by=pick([.57,1.02]);const bh=rand(.15,.3);inst('goods',GEO.box,M(0xffffff,{roughness:.6}),x0+3+rand(-2.8,2.8),by+bh/2,z0+.35+rand(.05,.25),0,0,0,rand(.12,.25),bh,.15,pick(PC));}
  addCol(x0,x0+6,z0,z0+.7,1.48);};
 shelf(10,42);shelf(22,42);shelf(10,46.5);shelf(22,46.5);
 box(3,1,.8,M(0x6b4f3a,{roughness:.6}),11.5,.5,39.2);box(.5,.35,.4,M(0x222222),11,1.18,39.2);addCol(10,13,38.8,39.6,1.0);
 for(const x of [12,19,26])for(const z of [40,44,48])box(1.6,.06,.5,new THREE.MeshStandardMaterial({color:col(0xffffff),emissive:col(0xfffaf0),emissiveIntensity:1.2}),x,4.35,z,scene,false);
 for(const x of [13,25]){const l=new THREE.PointLight(0xfff4e0,1.1,18,1.2);l.position.set(x,3.9,44);scene.add(l);}
 // produce stand outside
 box(2.4,.08,1,M(0x7a5232),24.5,.86,34.4);for(const a of [[-1.1,-.4],[1.1,-.4],[-1.1,.4],[1.1,.4]])box(.06,.86,.06,M(0x5a3c24),24.5+a[0],.43,34.4+a[1]);
 addCol(23.3,25.7,33.9,34.9,.9);
}
// parked cars spawned later after car builder

/* ---------- Murphy's Tavern, St. Brendan's, HOA chairs, Earl's train ---------- */
const STAGE={x:-8,z:35.9};
{const brick=new THREE.MeshStandardMaterial({map:TX.brick,roughness:.9,color:col(0xc9b0a0)});const tg=new THREE.BoxGeometry(10,4.2,8);scaleUV(tg,3,1.4);const tv=mesh(tg,brick,-8,2.1,41.5);blockers.push(tv);addCol(-13,-3,37.5,45.5,4.4).top=()=>4.62;
 box(10.4,.4,8.4,M(0x2f4a35),-8,4.4,41.5);const ts=signTex("MURPHY'S TAVERN",'#1f3a2a','#f2d27a',1024,150,'900 84px Georgia, serif');const tsg=mesh(new THREE.PlaneGeometry(6,.9),new THREE.MeshStandardMaterial({map:ts,roughness:.6,emissive:col(0x3a2a10),emissiveIntensity:.4}),-8,3.5,37.46,scene,false);tsg.rotation.y=Math.PI;bladeSign(scene,"MURPHY'S TAVERN",-12.7,3.9,37.5,Math.PI);
 for(const x of [-11.3,-7.6]){const w=box(2,1.4,.06,sharedWin,x,1.9,37.47,scene,false);}
 /* the way in: the front door, off the street (it used to be a side door on the east wall, looking at the grocery's flank) */
 {const dx=-4.6,tr=M(0x1f3a2a);box(1.5,2.5,.1,tr,dx,1.25,37.45);box(1.2,2.2,.08,M(0x2f4a35),dx,1.1,37.42);box(.8,.7,.03,sharedWin,dx,1.6,37.37,scene,false);sph(.05,M(0xc9a24c,{metalness:.8,roughness:.3}),dx+.42,1.05,37.36,scene,8,6);
  box(1.8,.12,.9,M(0xa8a196,{roughness:.95}),dx,.06,37.0);strip(dx-.8,dx+.8,31.4,36.55,.016,new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xd8cdb8)}),2);PLX.push([dx-1.4,dx+1.4,31,37.6]);
  const t=signTex("MURPHY'S · 11 AM – 2 AM",'#1f3a2a','#f2d27a',1024,120,'900 64px Georgia, serif');mesh(new THREE.PlaneGeometry(1.6,.19),new THREE.MeshStandardMaterial({map:t,emissive:col(0x3a2a10),emissiveIntensity:.4}),dx,2.42,37.39,scene,false).rotation.y=Math.PI;}
 box(3,.3,1.6,M(0x5a3c24,{roughness:.8}),STAGE.x,.15,STAGE.z);PLAT.push({x0:-9.5,x1:-6.5,z0:35.1,z1:36.7,y:.3});
 for(const x of [-9.9,-6.1]){box(.5,1.1,.45,M(0x161616),x,.55,36.4);box(.36,.36,.02,M(0x333333),x,.75,36.17);}
 cyl(.015,.015,1.3,M(0x222222,{metalness:.6}),STAGE.x+.5,.95,35.4,scene,6);
 for(let i=0;i<11;i++){const b=sph(.06,new THREE.MeshStandardMaterial({color:col(0xfff2c0),emissive:col(pick([0xffd27a,0xff7a7a,0x7ad0ff])),emissiveIntensity:1}),-12.5+i*.9,2.9-Math.sin(i/10*Math.PI)*.35,37.3,scene,6,4);b.castShadow=false;}
 const ks=signTex('KARAOKE w/ T-BONE · 10 AM & 6 PM','#111111','#ff8a1f',1024,110,'900 56px Inter, Arial');const ksm=mesh(new THREE.PlaneGeometry(2.2,.24),new THREE.MeshBasicMaterial({map:ks}),-11.3,.85,37.46,scene,false);ksm.rotation.y=Math.PI;
}
const CHURCH={door:[-44.9,0],rope:{x:-44.75,z:1.05}};let BELL;
/* St. Brendan's moved west, out of the river, to face the west road */
rvMove(-112,26.5,()=>{const stone=new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0xb9b2a4),roughness:.95});const ng=new THREE.BoxGeometry(12,6,9);scaleUV(ng,4,2);const nave=mesh(ng,stone,-54,3,0);blockers.push(nave);addCol(-60,-48,-4.5,4.5,6).top=(x,z)=>6+3.4*Math.max(0,1-Math.abs(z)/5.1);
 const sh=new THREE.Shape();sh.moveTo(-5.1,0);sh.lineTo(5.1,0);sh.lineTo(0,3.4);sh.lineTo(-5.1,0);const rg=new THREE.ExtrudeGeometry(sh,{depth:12.6,bevelEnabled:false});const rf=mesh(rg,new THREE.MeshStandardMaterial({map:TX.roof,color:col(0x4a4f56),roughness:.9}),-60.3,6,0);rf.rotation.y=Math.PI/2;blockers.push(rf);
 const tw=mesh(new THREE.BoxGeometry(3,10,3),stone,-46.5,5,0);blockers.push(tw);addCol(-48,-45,-1.5,1.5,10);
 for(const [x,z] of [[-47.8,-1.3],[-45.2,-1.3],[-47.8,1.3],[-45.2,1.3]])box(.3,2.6,.3,stone,x,11.3,z);box(3.2,.3,3.2,stone,-46.5,12.7,0);const sp=cone(2.2,5,new THREE.MeshStandardMaterial({color:col(0x3d434a),roughness:.8}),-46.5,15.3,0,scene,4);sp.rotation.y=Math.PI/4;
 box(.12,1.1,.12,M(0xd4a62a,{metalness:1,roughness:.3}),-46.5,18.3,0);box(.12,.12,.6,M(0xd4a62a,{metalness:1,roughness:.3}),-46.5,18.4,0);
 BELL=new THREE.Group();BELL.position.set(-46.5,11.8,0);scene.add(BELL);const bl=cone(.75,1.1,M(0xb08d3a,{metalness:.9,roughness:.35}),0,-.55,0,BELL,18);mesh(new THREE.CylinderGeometry(.78,.78,.08,18,1,true),M(0x8d6f2a,{metalness:.9}),0,-1.1,0,BELL);
 const rope=cyl(.025,.025,11.2,M(0xd8c49a,{roughness:1}),CHURCH.rope.x,5.85,CHURCH.rope.z,scene,6);
 box(.12,2.4,1.4,M(0x5a3420,{roughness:.7}),-44.98,1.2,0);
 const glass=['#c0392b','#2e6fd6','#f2c418','#27ae60','#8e44ad'];for(let i=0;i<4;i++)for(const z of [-4.53,4.53]){const t=ctex(64,128,(g,w,h)=>{for(let k=0;k<24;k++){g.fillStyle=pick(glass);g.fillRect((k%4)*16,Math.floor(k/4)*22,16,22);}g.strokeStyle='#222';g.lineWidth=3;for(let k=0;k<=4;k++){g.beginPath();g.moveTo(k*16,0);g.lineTo(k*16,h);g.stroke();}},false);const wm=mesh(new THREE.PlaneGeometry(1,2.2),new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.35,roughness:.2}),-58+i*2.6,3.2,z,scene,false);wm.rotation.y=z>0?0:Math.PI;}
 const cs=signTex("ST. BRENDAN'S",'#e8e2d4','#3a2a1e',1024,140,'700 80px Georgia, serif');const csm=mesh(new THREE.PlaneGeometry(2.6,.36),new THREE.MeshStandardMaterial({map:cs,roughness:.7}),-44.97,3.1,0,scene,false);csm.rotation.y=Math.PI/2;
 strip(-45,-41.6,-1,1,.015,new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0xd8cdb8)}),2);/* the front walk stops at the curb */
 box(.8,.05,.5,M(0xe8e2d4),-43.6,.75,-2.7);for(const s of [-1,1])box(.05,.75,.4,M(0x6b4a2b),-43.6+s*.35,.37,-2.7);addCol(-44.05,-43.15,-2.95,-2.45,.8);
});
CHURCH.door[0]-=112;CHURCH.door[1]+=26.5;CHURCH.rope.x-=112;CHURCH.rope.z+=26.5;
const CHAIRS=[[-6,-17.4],[-4.8,-17.4],[-3.6,-17.4],[-2.4,-17.4],[-1.2,-17.4]];
for(const c of CHAIRS){const g=new THREE.Group();g.position.set(c[0],0,c[1]);g.rotation.y=Math.PI;scene.add(g);const m=M(0x8a9096,{metalness:.5,roughness:.4});box(.42,.04,.4,m,0,.45,0,g);box(.42,.4,.04,m,0,.68,-.2,g);for(const a of [[-.19,-.18],[.19,-.18],[-.19,.18],[.19,.18]])box(.03,.45,.03,m,a[0],.22,a[1],g);}
const TRAIN={cx:-26.4,cz:-34.4,rx:1.9,rz:1.1,th:0,lap0:0,state:'run',t:0,stallAt:rand(5.2,6.05),cars:[]};
{const rm=M(0x5a5a5e,{metalness:.6,roughness:.4});for(const [a,b] of [[.955,.985],[1.045,1.075]]){const r=mesh(new THREE.RingGeometry(a,b,72),rm,TRAIN.cx,.025,TRAIN.cz,scene,false);r.rotation.x=-Math.PI/2;r.scale.set(TRAIN.rx,TRAIN.rz,1);}
 const tie=new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.02,.2),M(0x5b4636),48);const o=new THREE.Object3D();for(let i=0;i<48;i++){const a=i/48*Math.PI*2;o.position.set(TRAIN.cx+Math.cos(a)*TRAIN.rx,.015,TRAIN.cz+Math.sin(a)*TRAIN.rz);o.rotation.set(0,Math.atan2(-Math.sin(a)*TRAIN.rx,Math.cos(a)*TRAIN.rz)+Math.PI/2,0);o.updateMatrix();tie.setMatrixAt(i,o.matrix);}scene.add(tie);
 const mk=(i)=>{const g=new THREE.Group();scene.add(g);if(i===0){box(.18,.16,.34,M(0x1a1a1a,{metalness:.5,roughness:.4}),0,.12,0,g);box(.18,.12,.12,M(0x8b1a1a),0,.25,-.1,g);cyl(.03,.03,.1,M(0x1a1a1a),0,.25,.12,g,8);box(.19,.03,.35,M(0xd4a62a,{metalness:1}),0,.05,0,g);}else{box(.16,.13,.28,M(i===1?0xc0392b:0x27ae60,{roughness:.5}),0,.1,0,g);box(.17,.02,.29,M(0x222222),0,.04,0,g);}g.traverse(x=>{if(x.isMesh)x.castShadow=true;});return {g,tilt:0,off:0};};
 for(let i=0;i<3;i++)TRAIN.cars.push(mk(i));}
const CAMDATA=[[1,24.1,2.15,-35.75,0],[2,26.9,2.15,-35.75,-Math.PI/2],[3,28.3,1.5,-31.9,-1.94],[4,16.4,2.2,36.78,Math.PI],[5,-95.3,2.3,16,Math.PI/2],[6,-31,2.1,.3,Math.PI/2],[7,-44.9,2.6,-17.6,0]];
/* ---------- construction site, hydrants, HOA ---------- */
const HYD=[];
box(1,.05,.5,M(0x8b5a2b),-36.4,.78,33.6);for(const s of [-1,1])box(.05,.78,.45,M(0x5a3c24),-36.4+s*.45,.39,33.6);addCol(-36.95,-35.85,33.3,33.9,.8);
{/* Kowalski Hardware and its yard moved to the east edge, out of the river */rvMove(110,68,()=>{const dirt=new THREE.MeshStandardMaterial({color:col(0x9a7b55),roughness:1,map:TX.concrete});strip(44,62,12,28,.016,dirt,3);
 const fm=new THREE.MeshStandardMaterial({color:col(0x9aa0a6),wireframe:true});
 for(const [x0,z0,x1,z1] of [[44,28,62,28],[62,12,62,28]]){const len=Math.hypot(x1-x0,z1-z0);const f=mesh(new THREE.PlaneGeometry(len,1.8,Math.round(len*4),7),fm,(x0+x1)/2,.9,(z0+z1)/2,scene,false);f.rotation.y=-Math.atan2(z1-z0,x1-x0);
  for(let t=0;t<=len;t+=3)cyl(.04,.04,1.9,M(0x8a9096,{metalness:.6}),lerp(x0,x1,t/len),.95,lerp(z0,z1,t/len),scene,6);}
 addCol(44,62,27.9,28.1,2);addCol(61.9,62.1,12,28,2);
 const wood=M(0xb98a52,{roughness:.8});for(const [x,z] of [[50,17],[52.6,17]]){box(1.2,.08,.2,wood,x,.78,z);for(const s of [-1,1])for(const t of [-1,1]){const l=box(.06,.8,.06,wood,x+s*.5,.38,z+t*.12);l.rotation.x=t*.2;}}
 for(let i=0;i<4;i++){const p=cyl(.25,.25,4,M(0x6f767d,{metalness:.5,roughness:.4}),58,.25+(i>2?.43:0),23.5+i*.52-(i>2?1.3:0),scene,14);p.rotation.x=Math.PI/2;}addCol(57.7,58.3,21.5,26,.9);
 box(1.3,2.3,1.3,M(0x2f6fb3,{roughness:.6}),45.6,1.15,26.4);box(1.35,.1,1.35,M(0xffffff),45.6,2.35,26.4);addCol(44.9,46.3,25.7,27.1,2.42);
 {const sw=new THREE.MeshStandardMaterial({map:TX.siding,color:col(0xb33a2e),roughness:.85});const sg=new THREE.BoxGeometry(6,3.4,6);scaleUV(sg,2,1.2);const shop=mesh(sg,sw,59,1.7,15);blockers.push(shop);addCol(56,62,12,18,3.65);box(6.4,.3,6.4,M(0x2b2b2b),59,3.5,15);
  box(.08,2.2,1.2,M(0x3a2a1e),55.96,1.1,15);for(const z of [13,17])box(.06,1.2,1.4,sharedWin,55.97,1.8,z);const hs=signTex('KOWALSKI HARDWARE · EST. 1957','#f4efe2','#8b1a1a',1024,120,'900 54px Georgia, serif');const hsm=mesh(new THREE.PlaneGeometry(5.4,.64),new THREE.MeshStandardMaterial({map:hs,roughness:.6}),55.94,2.9,15,scene,false);hsm.rotation.y=-Math.PI/2;}
 {const m=cyl(.55,.75,1.3,M(0xe07a1f,{roughness:.5}),47.5,1.4,24);m.rotation.z=.6;box(1.4,.7,1,M(0x444444),47.5,.35,24);addCol(46.7,48.3,23.4,24.6,1.8);}
 cyl(.18,.16,.4,M(0xe8e8e8),54,.2,22.4);
 const sgn=signTex('KOWALSKI HARDWARE · LUMBER YARD','#f2b705','#1a1a1a',1024,140,'800 52px Inter, Arial');const sg=mesh(new THREE.PlaneGeometry(4.5,.62),new THREE.MeshStandardMaterial({map:sgn,roughness:.6}),53,1.5,27.85,scene,false);sg.rotation.y=Math.PI;});
 // dumpster behind the market
 box(3,1.4,1.6,M(0x2f5d3a,{roughness:.6,metalness:.3}),12,.7,53.2);box(3.1,.08,1.7,M(0x24472c),12,1.44,53.2);addCol(10.5,13.5,52.4,54,1.5);
 // hydrants
 for(const [x,z] of [[-6,-30.9],[5,30.9],[40.9,-20],[-40.9,10]]){const r=M(0xc8231b,{roughness:.45,metalness:.2}),hg=new THREE.Group();hg.position.set(x,0,z);scene.add(hg);lathe('hyd',[[0,0],[.2,0],[.2,.06],[.16,.09],[.15,.12],[.13,.14],[.13,.5],[.16,.52],[.16,.56],[.13,.6],[.12,.66],[.08,.74],[.04,.76],[.04,.8],[.06,.82],[0,.84]],r,0,0,0,hg,14);for(const s of [-1,1]){const n=cyl(.055,.055,.12,r,s*.15,.42,0,hg,10);n.rotation.z=Math.PI/2;const c=cyl(.07,.07,.04,M(0xb5b9bd,{metalness:.7,roughness:.35}),s*.22,.42,0,hg,6);c.rotation.z=Math.PI/2;}const fc=cyl(.08,.08,.1,r,0,.4,.15,hg,10);fc.rotation.x=Math.PI/2;cyl(.095,.095,.04,M(0xb5b9bd,{metalness:.7,roughness:.35}),0,.4,.21,hg,6).rotation.x=Math.PI/2;mergeDeep(hg);addCol(x-.18,x+.18,z-.18,z+.18,.8);HYD.push({x,z,on:0,sndT:0});}
 // HOA table
 const tw=M(0xe9e6df);box(1.8,.05,.8,tw,-4,.76,-19.6);for(const s of [-1,1])for(const t of [-1,1])box(.04,.76,.04,M(0x333333),-4+s*.8,.38,-19.6+t*.33);addCol(-4.9,-3.1,-20,-19.2,.8);
 const ht=signTex('HOA MEETING · 7 PM','#ffffff','#1b3a5c',1024,150,'800 70px Inter, Arial');const hs=mesh(new THREE.PlaneGeometry(1.6,.24),new THREE.MeshStandardMaterial({map:ht,roughness:.6}),-4,.62,-19.19,scene,false);
}
/* ---------- greater Westhaven: districts ---------- */
function mergeStatic(grp){grp.updateMatrixWorld(true);const by=new Map();const keep=[];grp.traverse(o=>{if(o.userData&&o.userData.mv)keep.push(o);});const kept=o=>{for(let p=o;p&&p!==grp;p=p.parent)if(p.userData&&p.userData.mv)return true;return false;};
 grp.traverse(o=>{if(!o.isMesh||keep.length&&kept(o))return;let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();if(!g.attributes.uv){g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));}
  const k=o.material.uuid;if(!by.has(k))by.set(k,{mat:o.material,geos:[],cast:o.castShadow});by.get(k).geos.push(g);});
 const out=[];for(const {mat,geos,cast} of by.values()){let n=0;for(const g of geos)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
  for(const g of geos){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;g.dispose();}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('uv',new THREE.BufferAttribute(U,2));bg.computeBoundingSphere();
  const m=new THREE.Mesh(bg,mat);m.castShadow=cast;m.receiveShadow=true;scene.add(m);out.push(m);}
 for(const o of keep)scene.attach(o);/* movable pieces (a home's own furniture) stay whole, in the scene */
 grp.parent&&grp.parent.remove(grp);return out;}
const proxyM=new THREE.MeshBasicMaterial({visible:false});
function proxy(x0,x1,z0,z1,h){const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,h,z1-z0),proxyM);m.position.set((x0+x1)/2,h/2,(z0+z1)/2);m.updateMatrixWorld();scene.add(m);blockers.push(m);return m;}
const WALLM={};function wallMat(hex,map,rep){const k=hex+'|'+(map?map.uuid:'');if(!WALLM[k])WALLM[k]=new THREE.MeshStandardMaterial({color:col(hex),map:map||null,roughness:.9});return WALLM[k];}
const BIG=[];// named landmark buildings for the map
const BLDR=[];
function bldg(bg,x0,x1,z0,z1,h,hex,o={}){const w=x1-x0,d=z1-z0;const map=o.map===undefined?TX.brick:o.map;const geo=new THREE.BoxGeometry(w,h,d);if(map)scaleUV(geo,Math.max(w,d)/(o.rep||4),h/(o.rep||4));
 const mat=o.mat||wallMat(hex,map);const b=mesh(geo,mat,(x0+x1)/2,h/2,(z0+z1)/2,bg);
 box(w+.3,.5,d+.3,M(o.trim||0x6d6a64),(x0+x1)/2,h+.25,(z0+z1)/2,bg);
 {const R=k=>hrand(x0+x1,z0+z1,k),cx=(x0+x1)/2,cz=(z0+z1)/2;box(w+.14,.6,d+.14,M(map===TX.brick?0x5a4a44:0x6a665e,{roughness:.9}),cx,.3,cz,bg);
  box(w+.5,.22,d+.5,M(o.trim||0x6d6a64),cx,h-.12,cz,bg);
  if(h>=4){const n=1+Math.floor(R(1)*3),gm=M(0xb8bcc0,{metalness:.4,roughness:.5});for(let i=0;i<n;i++){const ux=x0+1.6+R(2+i)*(w-3.2),uz=z0+1.6+R(5+i)*(d-3.2);box(1.4,.9,1.1,gm,ux,h+.95,uz,bg);box(.9,.06,.9,M(0x4a4e52),ux,h+1.43,uz,bg);}
   for(let i=0;i<2;i++)cyl(.08,.08,.7,M(0x6a6e72),x0+1+R(9+i)*(w-2),h+.85,z0+1+R(11+i)*(d-2),bg,8);
   if(h>=12&&!o.noTank&&R(13)<.85){const tx=x0+w*.72,tz=z0+d*.34,wm=M(0x8a6a4a,{roughness:.9});for(const [a,b2] of [[-1,-1],[1,-1],[-1,1],[1,1]])box(.12,1.2,.12,M(0x3a3a3a),tx+a*.85,h+1.1,tz+b2*.85,bg);cyl(1.3,1.3,2.4,wm,tx,h+2.9,tz,bg,14);cone(1.45,.9,M(0x5a4a3a),tx,h+4.55,tz,bg,14);}}}
 const c=addCol(x0,x1,z0,z1,h+.5);proxy(x0,x1,z0,z1,h+.5);occupy(x0-1,x1+1,z0-1,z1+1);BLDR.push([x0,x1,z0,z1,o.mapCol||hex,o.front||"s",o.label||o.sign||""]);
 const f=o.front||'s';const fx=f==='e'?x1:f==='w'?x0:(x0+x1)/2,fz=f==='s'?z1:f==='n'?z0:(z0+z1)/2;const along=f==='s'||f==='n'?w:d;const rot=f==='s'?0:f==='n'?Math.PI:f==='e'?Math.PI/2:-Math.PI/2;
 const fg=new THREE.Group();fg.position.set(fx,0,fz);fg.rotation.y=rot;bg.add(fg);
 if(map!==TX.office&&!o.fac)for(const s of [-1,1])box(.45,h,.3,M(o.trim||0x6d6a64),s*(along/2-.2),h/2,.12,fg);
 const R2=k=>hrand(x0*3+x1,z0*7+z1,k),off=map===TX.office,tr=M(o.trim||(off?0x6d6a64:[0xe9e2d0,0xd8cdb5,0xf4f2ec,0x6d6a64,0x3a3f45][Math.floor(R2(31)*5)]));
 if(o.shop!==false&&!o.fac){// a storefront: kick plate, mullions, a transom band, a recessed glass door
  const sw=along*.8,dx=along*.3;box(sw,.45,.14,M(0x3a3f45,{roughness:.5}),0,.225,.07,fg);box(sw,1.55,.08,sharedWin,0,1.25,.04,fg,false);
  const nm=Math.max(2,Math.round(sw/1.6));for(let i=0;i<=nm;i++)box(.09,1.6,.12,tr,-sw/2+i*sw/nm,1.25,.08,fg);box(sw+.1,.1,.14,tr,0,2.06,.08,fg);box(sw,.42,.06,sharedWin,0,2.33,.04,fg,false);box(sw+.2,.12,.16,tr,0,2.6,.09,fg);
  moulding(PROF.band,sw+.4,tr,0,2.66,.04,fg);box(1.3,2.3,.3,M(0x1d1f22),dx,1.15,.1,fg);box(1.05,1.95,.05,sharedWin,dx,1.12,.27,fg,false);box(1.05,.08,.06,M(0xb8bcc0,{metalness:.7,roughness:.3}),dx,1.1,.3,fg,false);
  if(o.awning)awning(fg,0,3.05,.12,along*.84,1.3,'#'+o.awning.toString(16).padStart(6,'0'),'#f4f2ec');}
 if(o.windows&&!o.fac){const rows=Math.floor((h-2)/3.2),hd=off?'flat':['keystone','pediment','arch','cornice','flat'][Math.floor(R2(32)*5)];
  for(let r=o.winFrom||0;r<rows;r++){for(let i=0;i<Math.floor(along/3.2);i++)framedWindow(fg,-along/2+1.6+i*3.2,3.6+r*3.2,.04,1.3,1.6,{head:hd,trim:tr,cols:2,rows:off?2:3});if(!off)moulding(PROF.band,along+.1,tr,0,2.9+r*3.2,.0,fg);}}
 // a cornice: moulded crown, a dentil row and (on the older blocks) brackets
 const fasc=o.sign&&!o.signY&&h<8;/* a sign set high (signY) that reaches the cornice: no dentils or corbels, or they stick through the name */const sTop=o.sign&&o.signY?o.signY+Math.min(along*.9,o.sign.length*1.2+3)*170/1024/2:0,crowd=sTop>h-1.05;if(!off&&h<16&&!o.fac){moulding(PROF.cornice,along+.5,tr,0,h-.5,.0,fg);if(!fasc&&!crowd)dentils(along+.2,tr,0,h-.62,.0,fg);if(!fasc&&!crowd&&R2(33)<.6){const nb=Math.max(2,Math.round(along/2.4));for(let i=0;i<=nb;i++)bracket(.42,.55,.14,tr,-along/2+.15+i*(along-.3)/nb,h-.5,.0,fg);}}
 if(o.fac)fcdBuild(fg,o.fac,along,h,along*.3,f==='s'||f==='n'?d:w,o,tr);
 if(o.sign&&!o.fac){const t=signTex(o.sign,o.signBg||'#1d2b44',o.signFg||'#f6efe0',1024,170,`900 ${o.sign.length>16?70:100}px Impact, Arial`);const sm=new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:0});windowMats.push(sm);let sw=Math.min(along*.9,o.sign.length*1.2+3,o.signMax||1e9,o.blade!==false&&o.shop!==false&&BRANDS[o.sign]&&BRANDS[o.sign].blade?along-2.6:1e9)/* a blade sign keeps the corner clear */,sh=sw*170/1024,sy=o.signY||Math.min(h-.6,4.2);if(fasc){/* the fascia sign sits between the awning (or the transom) and the cornice */const lo=o.awning?3.1:2.75,hi=h-.62;if(sy+sh/2>hi)sy=hi-sh/2;if(sy-sh/2<lo){sh=Math.max(.3,hi-lo);sw=sh*1024/170;sy=(hi+lo)/2;}}mesh(new THREE.PlaneGeometry(sw,sh),sm,0,sy,.12,fg,false);}
 if(o.sign){
 /* a blade sign square to the street, off the corner pilaster at the end away from the door */
  if(o.blade!==false&&BRANDS[o.sign]&&BRANDS[o.sign].blade&&o.shop!==false){const sd=o.bladeSide||-1;bladeSign(fg,o.sign,sd*(along/2-.2),Math.min(h-.7,4.5),.27,0);}
  BIG.push({x:(x0+x1)/2,z:(z0+z1)/2,name:o.label||o.sign});}
 return b;}
function gable(bg,x0,x1,z0,z1,y,rise,hex){const w=x1-x0,d=z1-z0;const sh=new THREE.Shape();sh.moveTo(-d/2-.4,0);sh.lineTo(d/2+.4,0);sh.lineTo(0,rise);sh.lineTo(-d/2-.4,0);const g=new THREE.ExtrudeGeometry(sh,{depth:w+.6,bevelEnabled:false});scaleUV(g,.25,.25);const m=mesh(g,wallMat(hex,TX.roof),x0-.3,y,(z0+z1)/2,bg);m.rotation.y=Math.PI/2;}
const DIST={};const dist2=n=>{const g=new THREE.Group();scene.add(g);DIST[n]=g;return g;};
// ---- roads ----
{const conc=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xffffff)});
 for(const r of RRECT)strip(r.x0,r.x1,r.z0,r.z1,.011,asph,8);
 for(const p of [[39.5,41.5,-29.5,-22.5],[32.5,39.5,-31.5,-29.5],[39.5,41.5,-31.5,-29.5],[-41.5,-39.5,-29.5,-22.5],[-41.5,-39.5,22.5,29.5]])strip(p[0],p[1],p[2],p[3],0,asph,8,.112);
 /* (12-12) the centre dashes moved to 29zv-road-lines */
 // street lamps along the new roads
 const lp=lampPostGeo().clone().translate(0,-2.75,0),lb=new THREE.SphereGeometry(.2,8,6),lh=lampHoodGeo();const pm=M(0x2d3136,{metalness:.6,roughness:.4});
 for(const s of RSEG){const L=s[0]==='h'?s[3]-s[2]:s[3]-s[2];for(let t=20;t<L-10;t+=34){const a=s[2]+t;let x,z;if(s[0]==='h'){x=a;z=s[1]+(s[1]>0?-3.85:3.85);}else{x=s[1]+(s[1]>0?-3.85:3.85);z=a;}/* at the curb edge of the sidewalk, out of the walking line */if(onNewRoad(x,z,.5)||occupied(x,z,.5)||(Math.abs(x)<RX+8&&Math.abs(z)<RZ+8))continue;const r1=inst('lpole',lp,pm,x,2.75,z),r2=inst('lbulb',lb,bulbM,x,5.62,z),r3=inst('lhood',lh,pm,x,5.7,z);addKnock(addCol(x-.12,x+.12,z-.12,z+.12,5),{x,z,inst:[r1,r2,r3],what:'a street lamp'});}}
 /* power lines: wooden utility poles on the far curb from the lamps, every 30 m, a crossarm with three insulators, three sagging
    wires to the next pole (each span is three straight pieces, which from a goose's height is a catenary) */
 {const wd=M(0x5b4632,{roughness:.95}),ins=M(0x5a6b5e,{roughness:.4,metalness:.1}),wm=M(0x1a1a1a,{roughness:.8});
  const pg=new THREE.CylinderGeometry(.13,.17,8.4,7),ag=new THREE.BoxGeometry(2.1,.12,.12),ig=new THREE.CylinderGeometry(.05,.07,.22,6),wg=new THREE.CylinderGeometry(.014,.014,1,4),tg=new THREE.CylinderGeometry(.28,.28,.75,8);
  const up=new THREE.Vector3(0,1,0),dv=new THREE.Vector3(),q=new THREE.Quaternion(),sc=new THREE.Vector3(),ps=new THREE.Vector3(),mm=new THREE.Matrix4();
  const seg=(a,b)=>{dv.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]);const L=dv.length();dv.multiplyScalar(1/L);q.setFromUnitVectors(up,dv);ps.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);sc.set(1,L,1);mm.compose(ps,q,sc);if(!INST.pwire)INST.pwire={geo:wg,mat:wm,list:[]};INST.pwire.list.push({m:mm.clone()});};
  for(const s of RSEG){const L=s[3]-s[2],side=s[1]>0?1:-1;let last=null;
   for(let t=6;t<=L-4;t+=30){const a=s[2]+t,h=s[0]==='h';const x=h?a:s[1]+side*3.85,z=h?s[1]+side*3.85:a;
    if(onNewRoad(x,z,.2)||occupied(x,z,.3)||(Math.abs(x)<RX+8&&Math.abs(z)<RZ+8)){last=null;continue;}
    inst('upole',pg,wd,x,4.2,z);inst('uarm',ag,wd,x,7.7,z,0,h?0:Math.PI/2,0);addCol(x-.17,x+.17,z-.17,z+.17,8.4);
    if(Math.abs(t-40)<16)inst('utrans',tg,M(0x6d7377,{metalness:.4,roughness:.5}),x+(h?0:-side*.35),6.4,z+(h?-side*.35:0));/* one transformer per street */
    const tips=[-.9,0,.9].map(o=>[x+(h?o:0),7.94,z+(h?0:o)]);for(const p of tips)inst('uins',ig,ins,p[0],p[1]-.08,p[2]);
    if(last&&Math.hypot(x-last.x,z-last.z)<62){for(let w=0;w<3;w++){const A=last.tips[w],B=tips[w],sag=.55;let pv=A;for(let i=1;i<=3;i++){const f=i/3,P=[A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f-sag*4*f*(1-f),A[2]+(B[2]-A[2])*f];seg(pv,P);pv=P;}}}
    last={x,z,tips};}}}
}
/* a residential front door: steps, a panelled double door (or a glass lobby door), a canopy (on posts, or hung from the wall
   with tie rods where it overhangs a sidewalk: o.cant), sconces, a brass number plate and, on a south face, a path out to zTo.
   o.face 's' (default: z is the wall) or 'e' (x is the wall, the door looks east). Visual only; the interior's door does the rest. */
function aptDoor(bg,x,z,zTo,o={}){const E=o.face==='e',W=o.face==='w';PLX.push(E?[x-.5,x+3,z-2.6,z+2.6]:W?[x-3,x+.5,z-2.6,z+2.6]:[x-2.6,x+2.6,z-.5,Math.max(zTo,z+3)]);// no bushes, tufts or flowers on the steps
 const g=new THREE.Group();g.position.set(x,0,z);if(E)g.rotation.y=Math.PI/2;if(W)g.rotation.y=-Math.PI/2;bg.add(g);const tr=M(o.trim||0xf1ece0),brass=M(0xc9a24c,{metalness:.8,roughness:.3}),dk=M(0x2a2c30,{metalness:.5,roughness:.45});
 box(3.2,.14,1.3,M(0xbfb8aa,{roughness:.95}),0,.07,.65,g);box(2.6,.14,.75,M(0xc9c2b4,{roughness:.95}),0,.21,.4,g);
 if(o.glass){box(3.4,3.3,.16,dk,0,1.65+.14,.1,g);for(const s of [-1,1]){box(1.4,2.7,.05,sharedWin,s*.78,1.5,.2,g,false);box(.06,2.5,.08,brass,s*.16,1.4,.25,g,false);}box(3.2,.5,.05,sharedWin,0,3.15,.2,g,false);}
 else{box(2.3,3.25,.14,tr,0,1.76,.08,g);const dm=M(o.door||0x24443a,{roughness:.55});for(const s of [-1,1]){box(.84,2.45,.08,dm,s*.43,1.5,.18,g);box(.6,.9,.03,M(o.door||0x24443a,{roughness:.4}),s*.43,1.0,.235,g,false);box(.6,.75,.03,sharedWin,s*.43,2.05,.235,g,false);sph(.045,brass,s*.1,1.35,.26,g,8,6);}
  box(1.8,.45,.04,sharedWin,0,3.0,.18,g,false);box(.34,.16,.03,brass,0,3.0,.21,g,false);}
 // canopy on two posts
 const cv=M(o.awn||0x1f3a5f,{roughness:.85}),cd=o.cant?1.5:2.2;box(3.6,.16,cd,cv,0,3.55,cd/2,g);box(3.7,.28,.05,cv,0,3.42,cd,g);for(const s of [-1,1]){box(.05,.28,cd,cv,s*1.85,3.42,cd/2,g);
  if(o.cant){const r=cyl(.025,.025,1.9,brass,s*1.6,4.2,.72,g,6);r.rotation.x=-Math.atan2(cd-.1,1.25);}else cyl(.05,.05,3.4,brass,s*1.7,1.72,2.1,g,8);}
 for(const s of [-1,1]){box(.16,.3,.12,dk,s*(o.glass?1.95:1.4),2.3,.18,g);const l=sph(.09,M(0xfff1c4,{emi:0xffd98a,emissiveIntensity:.9}),s*(o.glass?1.95:1.4),2.3,.28,g,8,6);l.castShadow=false;}
 box(1.4,.02,.7,M(0x5a4030,{roughness:1}),0,.29,.55,g,false);
 if(!E&&!W&&zTo>z+1.3)strip(x-1.1,x+1.1,z+1.3,zTo,.016,new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xd8cdb8)}),2);}
// ---- downtown ----
{const bg=dist2('downtown');
 /* Main Street: four neighbours, four eras. A 1960s diner with a pylon, a two-storey Victorian pawnbroker (bars on the glass,
    a ghost ad on the side wall), a false-fronted western cycle shop, and a three-storey deco clothier in neon */
 bldg(bg,41,51,-43,-31,4.8,0xf2efe8,{map:TX.concrete,sign:"SUNNY'S DINER",signBg:'#c0392b',fac:{st:'mid',disp:'diner',win:'plate',door:'glass',sign:'letters',lh:.95,band:false,fg:'#c0392b',stroke:'#ffffff',pylon:'DINER',neon:[['OPEN','#ff3355','Pacifico'],['PIE','#4fd0ff']],ghost:{side:-1,lines:["EAT AT SUNNY'S",'PIE · COFFEE · MORE PIE'],face:'Pacifico',y:2.4,h:2.6,w:7,bg:'#c0392b',fg:'#fff6e0'}}});
 bldg(bg,52,62,-43,-31,8.6,0xb0826c,{sign:'PAWN & LOAN',signBg:'#1b1b1b',signFg:'#f2c230',fac:{st:'victorian',disp:'pawn',win:'grid',door:'wood',doorCol:0x1d1f22,frame:0x1d1f22,trim:0xd8c9a8,date:'1901',bars:true,glass:'blinds',neon:[['CASH 4 GOLD','#ffcc33'],['OPEN','#ff3355','Pacifico']],ghost:{side:-1,lines:['LOANS ON ANYTHING','EXCEPT GEESE'],y:6.7,h:2.4,bg:'#2a3a5a',fg:'#f4efe2'}}});
 bldg(bg,63,75,-43,-31,5,0xe9dcc0,{map:TX.siding,sign:'WESTHAVEN CYCLES',signBg:'#e67e22',label:'CYCLES',blade:false,fac:{st:'western',disp:'bikes',win:'grid',door:'wood',doorCol:0x8a3a22,frame:0x5a3a22,wall:0xe9dcc0,sign:'painted',fg:'#7a2a12',sub:'REPAIRS · RENTALS · AIR (FREE)'}});
 bldg(bg,76,86,-43,-31,10.8,0xf0d8e2,{map:FCDW.stucco(),sign:'FEATHERS & THREADS',signBg:'#e84393',signFg:'#ffffff',label:'CLOTHES',fac:{st:'deco',disp:'clothes',win:'plate',door:'double',sign:'neon',fg:'#ff5fa8',ac:0x1f6f6a,trim:0xe8d8c8,glass:'blinds',neon:[['NEW SEASON','#ffd36a','Monoton']],ghost:{side:-1,lines:['DRINK FIZZ-O','5¢ · IT FIZZES'],y:8.6,h:2.8,bg:'#8a2a22',fg:'#f4efe2'}}});
 strip(40,64,-66,-48,.013,asph,8);/* the east end of the lot is The Royale now (29u5) */
 bldg(bg,44,62,-112,-90,25.4,0x555c64,{map:null,shop:false,windows:false,noTank:true,trim:0xe9e9e6,mapCol:0x8b939b,sign:'MAPLE TOWER',signY:5.05,signMax:9,label:'TOWER',front:'w'});/* the modern facade (glass bays, slabs, wood slats) is built in 29zt *//* faces the street, not the back of the realty office (dev report) */
 /* Harbor Apartments face the x90 street (their south wall looks at the bank's back) and stop 2 m short of it, so the sidewalk runs past */
 bldg(bg,68,84.4,-112,-94,15,0xa2876c,{windows:true,shop:false,winFrom:1,signMax:13,front:'e',sign:'HARBOR APARTMENTS',signY:4.85,label:'APTS'});
 aptDoor(bg,84.4,-102,0,{face:'e',cant:true,door:0x24443a,awn:0x1f3a5f});aptDoor(bg,44,-101,0,{face:'w',glass:true,awn:0x2a2c30,trim:0x6d6a64});
 strip(44,86,-88,-76,.014,new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xd8cdb8)}),2);
 bldg(bg,96,118,-52,-37,7,0x3a4a66,{map:TX.concrete,sign:'WESTHAVEN POLICE',signBg:'#1d2b4a',label:'POLICE',fac:{st:'brutal',disp:'office',win:'plate',door:'double',sign:'letters',fg:'#1d2b4a',stroke:'#ffffff',lh:1.4,lw:8,lamp:0x3a7aff,neon:[['24 HRS','#4fd0ff'],['NO LOITERING','#ff3355']]}});
 bldg(bg,122,144,-52,-37,8,0xa33a2e,{sign:'WESTHAVEN FIRE DEPT.',signY:6.15,signBg:'#c0201e',signFg:'#f2d27a',label:'FIRE DEPT',fac:{st:'firehouse',noFront:true,door:'none',sign:'letters',fg:'#f2d27a',stroke:'#5a1a14',lw:12,lh:2.4,signY:6.5,date:'1924',bays:[[-7.5,5.4,4.25],[-.5,5.4,4.25],[6.5,5.4,4.25]]}});
 /* bay doors stop under the sign (it sits at 4.5–7.8) */for(let i=0;i<3;i++){box(5.4,4.2,.12,M(0xe9e3d6),125.5+i*7,2.15,-36.9,bg);for(let k=1;k<6;k++)box(5.4,.05,.04,M(0xc9c1b2),125.5+i*7,.05+k*.7,-36.82,bg);}
 strip(95,145,-37,-29.5,.013,asph,8);
 /* City Hall faces the z−70 road (it used to face the alley behind the police station) */
 /* it stands on a plinth (the ground stays flat, the building comes up to meet the occasion): a stone base CH_UP high under the
    whole block and its portico, and a flight of steps the width of the portico up from the sidewalk (dev report) */
 {const cb=new THREE.Group();cb.position.y=CH_UP;bg.add(cb);const stn=M(0xcfc8ba,{roughness:.9}),stn2=M(0xbdb5a6,{roughness:.9});
  box(41,CH_UP,11.1,stn,120,CH_UP/2,-57.95,bg);box(41.3,.12,11.4,stn2,120,CH_UP-.06,-57.95,bg);addCol(99.5,140.5,-63.4,-52.5,CH_UP);
  for(let k=1;k<=3;k++){const d=.4*(4-k),h=CH_UP*k/4;box(34,h,d,k%2?stn2:stn,120,h/2,-63.4-d/2,bg);addCol(103,137,-63.4-d,-63.4,h);}
  for(const x of [102.4,137.6]){box(1.6,CH_UP+.5,1.8,stn2,x,(CH_UP+.5)/2,-64.1,bg);addCol(x-.8,x+.8,-65,-63.2,CH_UP+.5);sph(.32,stn,x,CH_UP+.82,-64.1,bg,10,8);}/* the cheek blocks, with a stone ball each, because it is a civic building */
  strip(99,141,-66.5,-64.5,.014,new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xe6e1d6)}),3);
  bldg(cb,100,140,-61.5,-52.5,9,0xd8d2c6,{map:TX.concrete,label:'CITY HALL',front:'n'});BIG.push({x:120,z:-57,name:'CITY HALL'});
 /* a portico: columns carry a beam, and the name goes on the beam where the columns can't cover it */
  const cw=M(0xf4f1ea);for(let i=0;i<6;i++)if(i!==4)cyl(.45,.5,6.2,cw,104+i*6.4,3.1,-62.6,cb,10);/* no column in front of the door (x≈132) */
  box(36,.8,1.6,cw,120,6.6,-62.4,cb);box(36.6,.25,1.9,cw,120,7.1,-62.4,cb);for(let i=0;i<6;i++)if(i!==4)box(1.1,.2,1.1,cw,104+i*6.4,.1,-62.6,cb);
  const t=signTex('CITY HALL','#f4f1ea','#1d2b44',1024,120,'900 100px Georgia, serif');mesh(new THREE.PlaneGeometry(6,.7),new THREE.MeshStandardMaterial({map:t,roughness:.7}),120,6.6,-63.22,cb,false).rotation.y=Math.PI;}
 // gas station
 const cp=new THREE.Group();bg.add(cp);box(24,.6,14,M(0xf6f6f6),110,5.2,-92,cp);box(24.2,.9,.2,M(0xc0201e),110,5,-85,cp);for(const x of [100,110,120])for(const z of [-96,-88])box(.4,5,.4,M(0xd8d8d8),x,2.5,z,cp);
 PLAT.push({x0:98,x1:122,z0:-99,z1:-85,y:5.5});for(const x of [104,110,116]){box(.8,1.6,.6,M(0xc0201e),x,.8,-92,cp);addCol(x-.4,x+.4,-92.3,-91.7,1.6);}
 strip(96,124,-112,-76,.013,asph,8);
 /* the shop faces its pumps (it used to look at the motel's wall); the motel faces the x150 street. Both stop 2 m short of
    that street so its west sidewalk runs past them */
 bldg(bg,126,144.4,-112,-98,4.5,0xf2f2f2,{map:TX.siding,front:'w',sign:'GAS-N-GO',signBg:'#c0201e',label:'GAS-N-GO',fac:{st:'box',disp:'default',win:'plate',door:'glass',sign:'roof',fg:'#c0201e',neon:[['ICE · BAIT · JERKY','#4fd0ff'],['ATM','#6fff8a']]}});
 strip(123.6,126,-111,-99,.014,new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xe4e0d6)}),2);/* a walk from the forecourt to the door */
 bldg(bg,126,144.4,-94,-78,6,0xe9d9b8,{map:TX.siding,front:'e',sign:'WESTHAVEN INN',signBg:'#2c5f3a',label:'MOTEL',fac:{st:'mid',disp:'default',win:'plate',door:'glass',sign:'neon',fg:'#7dffb0',lh:1,band:false,pylon:'MOTEL',neon:[['VACANCY','#ff3355'],['COLOR TV','#4fd0ff']]}});
 mergeStatic(bg);}
// ---- Maple Heights (NW) and the west side ----
const HC2=[[0xe8dcc8,0x4a3f36,0x2f4a6a],[0xc8d6e0,0x3c434d,0x7a2e2b],[0xf1e6d2,0x5a4a3c,0x2d5d3c],[0xd9c9b8,0x463d36,0x6e2f4f],[0xdfe8e1,0x3d4a44,0x8c6b2a],[0xf3d9c4,0x584340,0x234a3c],[0xd0cfc9,0x3b4048,0x7b3d2b]];
{const bg=dist2('maple');let i=0;
 for(const x of [-62,-79,-96,-113,-130]){house(x,-39.5,1,...HC2[i++%7],bg);house(x,-106.5,-1,...HC2[i++%7],bg);}
 /* (12-11) the mini golf moved into the middle of the block; two more houses on the north road where it was */
 house(-47,-106.5,-1,...HC2[5],bg);house(-31,-106.5,-1,...HC2[2],bg);
 /* the river took the pond-side rows; the Vandermeers and the fixer-upper on Edge Road moved south of the outer road */
 house(-108,131.5,-1,...HC2[3],bg);house(-135,131.5,-1,...HC2[4],bg);/* (12-12) moved 7 m east: the x-150 street runs on south now */
 // the school faces the west road (x -150), with a path to it; the playground is out the side, where the mini golf was
 bldg(bg,-140,-120,-96,-56,7,0xb06a52,{sign:'WESTHAVEN ELEMENTARY',front:'w',label:'SCHOOL',fac:{st:'civic',disp:'school',win:'grid',door:'double',flag:true,ac:0xb06a52}});
 strip(-147,-140,-78,-74,.013,new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xc9c4ba)}),3);
 schoolPlayground(bg);
 mergeStatic(bg);}
// ---- Westhaven General (12-11): the hospital fills the open lot by the x36 street; its car park is where the mini golf was ----
const HOSP={x0:0,x1:30,z0:-108,z1:-66,lot:[-22,-2,-116,-62]};
{const bg=dist2('hospital');const {x0,x1,z0,z1}=HOSP;
 bldg(bg,x0,x1,z0,z1,11,0xe8e4dc,{map:TX.concrete,sign:'WESTHAVEN GENERAL',signBg:'#1f4a7a',signFg:'#ffffff',front:'e',label:'HOSPITAL',windows:true,trim:0x8a96a0,fac:{st:'modern',disp:'rx',win:'grid',door:'double',sign:'letters',fg:'#1f4a7a',stroke:'#ffffff',lh:1.6,neon:[['EMERGENCY →','#ff3344'],['OPEN 24 HRS','#6fd3ff']]}});
 const conc=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xd8d4cc)}),red=M(0xc0201e,{roughness:.5}),wht=M(0xf4f4f0,{roughness:.6}),steel=M(0x9aa2aa,{metalness:.6,roughness:.4});
 /* the emergency entrance on the north end: a drive in off the north road, a canopy, the red sign */
 strip(14,28,z0-8.5,z0,.012,asph,8);strip(12.5,29.5,z0-.1,z0+.05,.013,conc,2);
 const cy=4.2;box(13,.35,6,wht,21,cy,z0-3,bg);for(const x of [15.2,26.8])cyl(.18,.18,cy,steel,x,cy/2,z0-5.6,bg,10);for(const x of [15.2,26.8])addCol(x-.2,x+.2,z0-5.8,z0-5.4,cy);
 {const t=signTex('EMERGENCY','#c0201e','#ffffff',1024,170,'900 120px Arial');const m=mesh(new THREE.PlaneGeometry(6,1),new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.6}),21,cy+.75,z0-6.02,bg,false);m.rotation.y=Math.PI;
  box(6.1,1.05,.1,red,21,cy+.75,z0-5.95,bg);}
 box(2.4,2.6,.1,M(0x2a3a44,{roughness:.2,metalness:.3}),21,1.3,z0-.06,bg,false);
 /* the blue H by the street, a bench, a flagpole */
 {const g=new THREE.Group();g.position.set(33.8,0,z0+3);bg.add(g);cyl(.06,.06,3,steel,0,1.5,0,g,8);const t=signTex('H','#1f5aa8','#ffffff',256,256,'900 200px Arial');for(const r of [Math.PI/2,-Math.PI/2]){const m=mesh(new THREE.PlaneGeometry(.9,.9),new THREE.MeshStandardMaterial({map:t}),0,3.2,0,g,false);m.rotation.y=r;m.position.x=r>0?.03:-.03;}}
 bench(29.2,-74,-Math.PI/2);
 /* the car park, out back where the mini golf was: two rows of stalls off one aisle, in off the north road */
 const [lx0,lx1,lz0,lz1]=HOSP.lot;strip(lx0,lx1,lz0,lz1,.012,asph,8);const lm=M(0xe8e8e0,{roughness:.8});
 for(let z=lz0+6;z<=lz1-2;z+=2.7){box(5.2,.02,.12,lm,lx0+2.7,.03,z,bg,false);box(5.2,.02,.12,lm,lx1-2.7,.03,z,bg,false);}
 for(let z=lz0+7;z<lz1-2;z+=6){box(.18,.12,1.6,M(0x9a958a),lx0+.4,.06,z+1.35,bg,false);box(.18,.12,1.6,M(0x9a958a),lx1-.4,.06,z+1.35,bg,false);}
 strip(lx1,x0,-89,-85,.014,conc,2);/* staff walk from the car park to the back door */box(1.4,2.3,.1,M(0x5a6a74),x0-.06,1.15,-87,bg).rotation.y=Math.PI/2;
 {const t=signTex('PATIENT & VISITOR PARKING · PUTT-PUTT THIS WAY →','#1f5aa8','#ffffff',1024,120,'900 52px Arial');const g=new THREE.Group();g.position.set(lx0+.6,0,lz0+4);bg.add(g);for(const sx of [-1.1,1.1])cyl(.05,.05,2,steel,0,1,sx,g,6);const m=mesh(new THREE.PlaneGeometry(2.6,.3),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide}),0,1.85,0,g,false);m.rotation.y=Math.PI/2;}
 /* a walk west from the car park to Putt-Putt Paradise (it moved into the middle of the block) */
 strip(-39,lx0,-77,-75,.014,conc,2);
 PLX.push([lx0-.5,lx1+.5,lz0,lz1+.5],[x0,x1,z0-9,z0],[-39,lx0,-77.5,-74.5]);occupy(lx0-1,x1+1,lz0,lz1+1);occupy(x0-1,x1+4,z0-9,z1+1);occupy(-40,lx0,-78,-74);
 mergeStatic(bg);}
// ---- Lakeview Drive (12-11): a loop north of the north road, where the lake came down to before it moved north ----
{const bg=dist2('lakeview');let i=0;const xs=[-129,-113,-97,-81,-65,-49,-33];
 for(const x of xs){house(x,-136,-1,...HC2[(i++*3)%7],bg);house(x===-129?-113:x,x===-129?-211.5:-164,1,...HC2[(i++*3+1)%7],bg);}/* (12-12) the north-row house at -129 moved to Heron Court: the new street runs through its yard */
 const sg=new THREE.Group();sg.position.set(-139.2,0,-145.6);bg.add(sg);box(.1,2.6,.1,M(0x3a3f45),0,1.3,0,sg);
 const t=signTex('LAKEVIEW DR','#2f5a3a','#f4f1ea',1024,170,'900 92px Impact, Arial');for(const r of [0,Math.PI]){const m=mesh(new THREE.PlaneGeometry(2,.33),new THREE.MeshStandardMaterial({map:t,roughness:.7}),0,2.4,0,sg,false);m.rotation.y=r;m.position.z=r?-.03:.03;}
 const t2=signTex('THE LAKE IS THAT WAY NOW','#f2c230','#1d1f22',1024,170,'900 80px Impact, Arial');const m2=mesh(new THREE.PlaneGeometry(1.7,.28),new THREE.MeshStandardMaterial({map:t2,roughness:.7,side:THREE.DoubleSide}),0,1.95,0,sg,false);m2.rotation.y=Math.PI/2;
 mergeStatic(bg);}
// ---- Heron Court (12-12): a street where the lake was, before it moved north again ----
{const bg=dist2('heron');let i=0;for(const x of [-113,-97,-81,-65,-49,-33]){house(x,-188.5,-1,...HC2[(i++*5+2)%7],bg);if(x!==-113)house(x,-211.5,1,...HC2[(i++*5+4)%7],bg);}
 const sg=new THREE.Group();sg.position.set(-123.4,0,-194.4);bg.add(sg);box(.1,2.6,.1,M(0x3a3f45),0,1.3,0,sg);
 const t=signTex('HERON CT','#2f5a3a','#f4f1ea',1024,170,'900 92px Impact, Arial');for(const r of [0,Math.PI]){const m=mesh(new THREE.PlaneGeometry(2,.33),new THREE.MeshStandardMaterial({map:t,roughness:.7}),0,2.4,0,sg,false);m.rotation.y=r;m.position.z=r?-.03:.03;}
 const t2=signTex('NO HERONS HAVE BEEN SEEN HERE','#f2c230','#1d1f22',1024,170,'900 70px Impact, Arial');const m2=mesh(new THREE.PlaneGeometry(1.7,.28),new THREE.MeshStandardMaterial({map:t2,roughness:.7,side:THREE.DoubleSide}),0,1.95,0,sg,false);m2.rotation.y=Math.PI/2;
 mergeStatic(bg);}
// ---- farm (SW) ----
const COWS=[];
{const bg=dist2('farm');/* (12-11) Miller Farm is gone: the barn and the silo came down and the lots were sold. Five houses on the z26 road now.
   Farmer Joe kept the house at -108 and his chickens: a coop and a wire run out back (his quests still happen there) */
 const fh=[[0xf3efe4,0x5a3a2a,0x8a2a22],[0xd9e2e8,0x3c434d,0x2d5d3c],[0xf1e6d2,0x5a4a3c,0x2f4a6a],[0xe8dcc8,0x463d36,0x7b3d2b],[0xe9dcc6,0x4a4f56,0x2f4a6a]];
 [-80,-94,-108,-122,-136].forEach((x,i)=>house(x,39.5,-1,...fh[i],bg));
 {const wood=M(0x8a5a3a,{roughness:.9}),red=M(0xa3322a,{roughness:.85}),wire=new THREE.MeshStandardMaterial({color:col(0xb8bec4),transparent:true,opacity:.3,side:THREE.DoubleSide,metalness:.5}),postM=M(0x6a4a2e,{roughness:.9});
  const X0=-128,X1=-104,Z0=50,Z1=62;
  for(const [ax,az,bx,bz] of [[X0,Z0,X1,Z0],[X1,Z0,X1,Z1],[X1,Z1,X0,Z1],[X0,Z1,X0,Z0]]){const L=Math.hypot(bx-ax,bz-az);for(let t=0;t<=L+.01;t+=2.4)cyl(.05,.05,1.5,postM,ax+(bx-ax)*t/L,.75,az+(bz-az)*t/L,bg,5);
   const w=mesh(new THREE.PlaneGeometry(L,1.4),wire,(ax+bx)/2,.7,(az+bz)/2,bg,false);w.rotation.y=Math.atan2(-(bz-az),bx-ax);addCol(Math.min(ax,bx)-.06,Math.max(ax,bx)+.06,Math.min(az,bz)-.06,Math.max(az,bz)+.06,1.5).noStand=true;}
  box(4,2.2,3,red,-112,1.35,56,bg);const rf=box(4.6,.12,3.6,M(0x4a3a32),-112,2.6,56,bg);rf.rotation.x=.18;for(const sx of [-1.6,1.6])box(.12,.25,.12,wood,-112+sx,.12,56-1.3,bg);addCol(-114,-110,54.5,57.5,2.4);
  box(.8,.7,.06,M(0x2a1a12),-112,.75,54.46,bg);const rp=box(.7,.04,1.4,wood,-112,.3,53.7,bg);rp.rotation.x=-.4;
  const t=signTex('MILLER FARM (WHAT’S LEFT OF IT)','#f4f1ea','#a3322a',1024,150,'900 70px Impact, Arial');const sm=mesh(new THREE.PlaneGeometry(2.8,.41),new THREE.MeshStandardMaterial({map:t,roughness:.7}),-116,1.3,49.9,bg,false);sm.rotation.y=Math.PI;
  occupy(X0,X1,Z0,Z1);PLX.push([X0,X1,Z0,Z1]);}
 /* Miller's Meadow: the old cow pasture is a cul-de-sac now (the herd moved to Holloway Dairy, east annex) */
 {const Z=93,hw=3.5,X0=-126,X1=-62;/* (12-14) the strip moved 4 m north so the south row gets a front yard: its back yard ends at a road */strip(X0,X1,Z-hw,Z+hw,.011,asph,8);const cd=mesh(new THREE.CircleGeometry(8.5,32),asph,X0,.012,Z,scene,false);cd.rotation.x=-Math.PI/2;cd.receiveShadow=true;PAVEX.push({x0:X0-8.5,x1:X0+8.5,z0:Z-8.5,z1:Z+8.5});
  const isl=mesh(new THREE.CircleGeometry(3,24),new THREE.MeshStandardMaterial({color:col(0x6f8f3a),roughness:1}),X0,.02,Z,scene,false);isl.rotation.x=-Math.PI/2;
  occupy(X0-9,X1,Z-hw-.5,Z+hw+.5);occupy(X0-9,X0+9,Z-9,Z+9);
  const hc=[[0xf3efe4,0x5a3a2a,0x2f4a6a],[0xe9dcc6,0x4a4f56,0x8a2a22],[0xdfe6e8,0x3a3f45,0x3d5a3a]];let k=0;
  for(const x of [-131,-117,-103,-89,-75]){const a=hc[k++%3],b=hc[k++%3];house(x,Z-10,1,a[0],a[1],a[2],bg);house(x,Z+18,-1,b[0],b[1],b[2],bg);}
  const sg=new THREE.Group();sg.position.set(-64.5,0,Z-5);bg.add(sg);box(.1,2.6,.1,M(0x3a3f45),0,1.3,0,sg);const t=signTex('MILLER’S MEADOW','#2f5a3a','#f4f1ea',1024,170,'900 92px Impact, Arial');
  for(const r of [0,Math.PI]){const m=mesh(new THREE.PlaneGeometry(2.2,.36),new THREE.MeshStandardMaterial({map:t,roughness:.7}),0,2.4,0,sg,false);m.rotation.y=Math.PI/2+r;m.position.x=r?-.03:.03;}
  const t2=signTex('NO OUTLET','#f2c230','#1d1f22',1024,170,'900 110px Impact, Arial');const m2=mesh(new THREE.PlaneGeometry(1.3,.22),new THREE.MeshStandardMaterial({map:t2,roughness:.7,side:THREE.DoubleSide}),0,1.95,0,sg,false);m2.rotation.y=Math.PI/2;}
 mergeStatic(bg);
 for(let i=0;i<7;i++){const g=new THREE.Group();const w=M(0xf6f4ee,{roughness:.9}),bk=M(0x1c1c1c,{roughness:.9}),pk=M(0xe8a0a0,{roughness:.8});const body=box(.9,.8,1.7,w,0,1.05,0,g);box(.92,.5,.6,bk,0,1.15,.2,g);box(.6,.5,.5,bk,0,1.35,-.4,g);
  const hd=new THREE.Group();hd.position.set(0,1.35,.95);g.add(hd);box(.45,.45,.6,w,0,0,.05,hd);box(.38,.25,.2,pk,0,-.12,.38,hd);for(const s of [-1,1]){box(.18,.06,.06,w,s*.3,.15,0,hd);cone(.03,.15,M(0xe9e3d6),s*.14,.32,-.05,hd,6);}
  const legs=[];for(const [x,z] of [[-.3,.6],[.3,.6],[-.3,-.6],[.3,-.6]]){const l=new THREE.Group();l.position.set(x,.65,z);g.add(l);box(.16,.65,.16,w,0,-.32,0,l);legs.push(l);}
  scene.add(g);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});const cw={g,hd,legs,pos:V(rand(190,222),0,rand(74,136)+DAIRY_DZ),rot:rand(0,6),pen:[186.5,225.5,70.5+DAIRY_DZ,139.5+DAIRY_DZ],tgt:null,t:rand(0,5),name:'Cow',h2:1.6,sayCD:0,bubbleT:0,flee:0};g.position.copy(cw.pos);COWS.push(cw);}}
// ---- south: Animal Control HQ, trailer park, self storage ----
const ACHQ={x:-46,z:103};const TPARK=[];/* Willow Bend carports: {cx,cz,hd} */
{const bg=dist2('south');
 /* (12-11) the block is quartered: Animal Control keeps the south-west corner and a yard for its trucks; a pet shop, a tax office and a thrift
    store have the rest. Each faces its own street. */
 bldg(bg,-54,-38,98,110,5,0xe6e6e0,{map:TX.concrete,sign:'COUNTY ANIMAL CONTROL',signBg:'#f4f4f4',signFg:'#1a1a1a',front:'s',label:'ANIMAL CONTROL',fac:{st:'brutal',disp:'animal',win:'plate',door:'steel',sign:'letters',fg:'#1a1a1a',stroke:'#ffffff',lh:1.2,lw:8,neon:[['ADOPT ME','#ffcc33'],['GEESE WELCOME','#ff3355']]}});
 strip(-37,-30.5,97,114.5,.013,asph,8);
 const fm=M(0x9aa0a6,{metalness:.6,roughness:.4});const fenceRun=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);for(let t=0;t<=L;t+=3){const x=x0+(x1-x0)*t/L,z=z0+(z1-z0)*t/L;cyl(.05,.05,2.4,fm,x,1.2,z,bg,6);}const p=mesh(new THREE.PlaneGeometry(L,2.2),new THREE.MeshStandardMaterial({color:col(0xb8bec4),transparent:true,opacity:.35,side:THREE.DoubleSide,metalness:.5}),(x0+x1)/2,1.2,(z0+z1)/2,bg,false);p.rotation.y=Math.atan2(-(z1-z0),x1-x0);
  addCol(Math.min(x0,x1)-.08,Math.max(x0,x1)+.08,Math.min(z0,z1)-.08,Math.max(z0,z1)+.08,2.4).noStand=true;};
 fenceRun(-37.6,97,-30.2,97);fenceRun(-30.2,97,-30.2,113.6);
 bldg(bg,-28,-6,98,110,5,0x2a8a7a,{map:TX.siding,sign:'PAWSITIVE PET SUPPLY',signBg:'#2a8a7a',signFg:'#ffffff',front:'s',label:'PET SUPPLY',fac:{st:'shopfront',disp:'animal',win:'plate',door:'glass',sign:'board',neon:[['BIRDSEED','#ffcc33'],['OPEN','#ff3355']]}});
 bldg(bg,-54,-32,83,95,6,0xd8cbb4,{map:TX.brick,sign:'WESTHAVEN TAX & NOTARY',signBg:'#f4f1ea',signFg:'#1f3a2a',front:'n',label:'TAX & NOTARY',fac:{st:'colonial',disp:'office',win:'plate',door:'glass',sign:'board',neon:[['WALK-INS','#6fd3ff']]}});
 bldg(bg,-28,-6,83,95,5,0x7a3a6a,{map:TX.siding,sign:'TWICE OWNED THRIFT',signBg:'#7a3a6a',signFg:'#ffe9c8',front:'n',label:'THRIFT',fac:{st:'shopfront',disp:'clothes',win:'plate',door:'glass',sign:'board',neon:[['ALL SALES FINAL','#ff9a3a'],['OPEN','#6fff8a']]}});
 // trailer park: Willow Bend. Single-wides on gravel lots off one gravel lane, hitch ends to the lane, porches and carports on the side
 {const gravel=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:1,color:col(0xb9ad94)});strip(3.5,84,99.4,102.6,.012,gravel,3);
  const tc=[0xf2efe6,0xd9e6ee,0xe8dcc8,0xc9d8cf,0xf3e0c4,0xe4e4e0,0xcfdcc4,0xf0e8d8],st=[0x8a3a2a,0x2f5a7a,0x6a7a3a,0x7a5a2a,0x3a3a3a,0x9a6a2a];
  const lat=ctex(128,64,(g,w,h)=>{g.fillStyle='#e8e2d4';g.fillRect(0,0,w,h);g.strokeStyle='#8a8478';g.lineWidth=3;for(let i=-64;i<w+64;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();g.beginPath();g.moveTo(i+h,0);g.lineTo(i,h);g.stroke();}});
  const latM=new THREE.MeshStandardMaterial({map:lat,roughness:.9}),wood=M(0x8a6a48,{roughness:.9}),alu=M(0xc8ccd0,{metalness:.5,roughness:.45}),wht=M(0xf4f2ec,{roughness:.6}),dark=M(0x3a3a3a,{roughness:.7});
  const W=4.3,L=11.5;let n=0;
  const home=(x,z,ry,hex,i)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;bg.add(g);const R=k=>hrand(x*3+i,z,k);n++;
   {const geo=new THREE.BoxGeometry(W-.12,.55,L-.12);scaleUV(geo,L/2,1);mesh(geo,latM,0,.275,0,g);}
   {const geo=new THREE.BoxGeometry(W,2.35,L);scaleUV(geo,L/3,2.35/3);mesh(geo,wallMat(hex,TX.siding),0,1.725,0,g);}
   const sm=M(st[i%st.length],{roughness:.6});box(W+.03,.2,L+.03,sm,0,1.3,0,g);box(W+.03,.07,L+.03,sm,0,1.48,0,g);
   for(const s2 of [-1,1]){const r=box(W/2+.3,.08,L+.3,wht,s2*(W/4+.07),3.0,0,g);r.rotation.z=-s2*.09;}box(.2,.08,L+.3,wht,0,3.1,0,g);
   /* hitch: an A-frame tongue, a coupler and a crank jack, at the lane end */
   for(const s2 of [-1,1]){const t=box(.1,.1,1.5,dark,s2*.33,.42,-L/2-.62,g);t.rotation.y=-s2*.42;}box(.16,.12,.32,dark,0,.42,-L/2-1.32,g);cyl(.05,.05,.55,dark,0,.2,-L/2-1.05,g,6);box(.18,.03,.18,dark,0,.02,-L/2-1.05,g);
   /* windows with white aluminium frames; a big one at the lane end */
   const win=(px,pz,ry2,w2,h2)=>{const f=new THREE.Group();f.position.set(px,1.95,pz);f.rotation.y=ry2;g.add(f);box(w2+.12,h2+.12,.05,wht,0,0,0,f);box(w2,h2,.06,sharedWin,0,0,.01,f,false);box(.04,h2,.07,wht,0,0,.02,f);};
   for(const s2 of [-1,1])for(const wz of [-3.4,.6,4])if(!(s2>0&&wz<-2))win(s2*(W/2+.01),wz,s2*Math.PI/2,1.1,.8);win(0,-L/2-.01,Math.PI,1.9,.9);win(0,L/2+.01,0,.9,.7);
   if(R(1)<.55){box(.6,.4,.5,M(0xd8d8d0),W/2+.25,1.75,.6,g);box(.02,.3,.4,dark,W/2+.51,1.75,.6,g);}
   /* the door, a deck, three steps and a little awning */
   const zd=-L/2+2.3;box(.05,1.95,.85,M([0xf4f2ec,0x7a5a3a,0x3a5a7a][i%3]),W/2+.03,1.55,zd,g);box(.06,.08,.08,M(0xb8b4aa,{metalness:.7}),W/2+.06,1.5,zd+.3,g);
   box(1.9,.12,2.4,wood,W/2+.95,.56,zd,g);for(let k=0;k<3;k++)box(.32,.1,1.2,wood,W/2+2.05+k*.32,.42-k*.15,zd,g);
   for(const pz of [zd-1.15,zd+1.15]){box(.07,.95,.07,wood,W/2+1.85,1.05,pz,g);box(1.8,.06,.06,wood,W/2+.95,1.5,pz,g);}box(.07,.95,.07,wood,W/2+1.85,1.05,zd-1.15,g);
   {const aw=box(1.5,.05,2.6,alu,W/2+.75,2.85,zd,g);aw.rotation.z=-.1;for(const pz of [zd-1.2,zd+1.2])cyl(.035,.035,2.3,alu,W/2+1.45,1.7,pz,g,6);}
   if(R(2)<.6)for(const k of [0,1]){const c=M([0xf4f4f4,0x2e8b57,0x2c5fa8][(i+k)%3]);box(.45,.05,.45,c,W/2+.6+k*.7,.85,zd+.6,g);box(.45,.45,.05,c,W/2+.6+k*.7,1.08,zd+.82,g);}
   /* carport over a gravel pad */
   const cx=W/2+3.9,cz=-L/2+2.4;box(3.6,.03,6.2,gravel,cx,.03,cz,g);for(const px of [cx-1.75,cx+1.75])for(const pz of [cz-2.9,cz+2.9])cyl(.05,.05,2.4,alu,px,1.2,pz,g,6);
   box(3.9,.06,6.4,alu,cx,2.42,cz,g);for(let k=0;k<7;k++)box(3.9,.03,.05,M(0x9aa0a6,{metalness:.5}),cx,2.47,cz-3+k,g);
   /* yard stuff */
   for(const k of [0,1])cyl(.19,.19,1.05,wht,-W/2-.4,.55,-L/2+1.2+k*.5,g,10);
   if(R(3)<.5){const d=sph(.42,M(0xdedede),-.9,3.55,2.5,g,10,6);d.scale.set(1,.35,1);d.rotation.z=.6;cyl(.03,.03,.5,dark,-.9,3.3,2.5,g,4);}
   if(R(4)<.45)for(const k of [0,1]){const f=new THREE.Group();f.position.set(W/2+.5+k*.6,0,L/2-1.5);g.add(f);cyl(.015,.015,.7,dark,0,.35,0,f,4);const b=sph(.16,M(0xf08cb0),0,.8,0,f,8,6);b.scale.set(1,.8,1.6);cyl(.03,.03,.35,M(0xf08cb0),0,1.02,.18,f,5);}
   if(R(5)<.5){const lx=-W/2-1.7;for(const pz of [-2.5,2.5]){cyl(.04,.04,2,alu,lx,1,pz,g,6);box(.9,.05,.05,alu,lx,1.95,pz,g);}box(.01,.01,5,M(0xeeeeee),lx-.35,1.93,0,g);box(.01,.01,5,M(0xeeeeee),lx+.35,1.93,0,g);
    for(let k=0;k<4;k++)box(.02,.5+R(10+k)*.3,.55,M([0xc0392b,0xf4f4f4,0x2c5fa8,0xf2c230][k]),lx+(k%2?.35:-.35),1.6,-1.8+k*1.1,g);}
   if(R(6)<.35){cyl(.28,.24,.35,dark,W/2+.7,.75,L/2-3,g,10);cyl(.03,.03,.6,dark,W/2+.7,.3,L/2-3,g,5);}
   {const t=signTex('LOT '+n,'#f4f1ea','#3a3a3a',256,128,'900 64px Arial');box(.06,1.1,.06,wood,W/2+.4,.55,-L/2-.3,g);mesh(new THREE.PlaneGeometry(.5,.25),new THREE.MeshStandardMaterial({map:t,roughness:.8,side:THREE.DoubleSide}),W/2+.4,1.1,-L/2-.34,g,false).rotation.y=Math.PI;}
   /* colliders: the home, the deck you can stand on, the carport posts */
   const s=Math.cos(ry)>0?1:-1,X=a=>x+s*a,Z=b2=>z+s*b2,ab=(a0,a1,b0,b1,h)=>addCol(Math.min(X(a0),X(a1)),Math.max(X(a0),X(a1)),Math.min(Z(b0),Z(b1)),Math.max(Z(b0),Z(b1)),h);
   ab(-W/2,W/2,-L/2,L/2,3.1);proxy(x-W/2,x+W/2,z-L/2,z+L/2,3.1);PLAT.push({x0:Math.min(X(W/2),X(W/2+1.9)),x1:Math.max(X(W/2),X(W/2+1.9)),z0:Math.min(Z(zd-1.2),Z(zd+1.2)),z1:Math.max(Z(zd-1.2),Z(zd+1.2)),y:.62});
   for(const px of [cx-1.75,cx+1.75])for(const pz of [cz-2.9,cz+2.9])ab(px-.06,px+.06,pz-.06,pz+.06,2.4);
   occupy(Math.min(X(-W/2-2.2),X(cx+2)),Math.max(X(-W/2-2.2),X(cx+2)),Math.min(Z(-L/2-1.5),Z(L/2+.5)),Math.max(Z(-L/2-1.5),Z(L/2+.5)));
   return {cx:X(cx),cz:Z(cz),hd:ry};};
  let k=0;
  for(let j=0;j<6;j++){TPARK.push(home(10+j*13,104+L/2,0,tc[k%tc.length],k));k++;TPARK.push(home(16+j*13,98-L/2,Math.PI,tc[k%tc.length],k));k++;}
  {const sg=new THREE.Group();sg.position.set(5.6,0,96.6);sg.rotation.y=Math.PI/2;bg.add(sg);for(const s2 of [-1,1])box(.14,2.6,.14,wood,s2*1.9,1.3,0,sg);
   const t=signTex('WILLOW BEND MOBILE HOME PARK','#3a5a3a','#f2ead8',1024,170,'900 64px Impact, Arial');mesh(new THREE.PlaneGeometry(4.2,.7),new THREE.MeshStandardMaterial({map:t,roughness:.7,side:THREE.DoubleSide}),0,2.1,.08,sg,false);
   const t2=signTex('QUIET HOURS 10 PM · GEESE INCLUDED','#f4f1ea','#7a2a22',1024,170,'900 58px Impact, Arial');mesh(new THREE.PlaneGeometry(3.4,.56),new THREE.MeshStandardMaterial({map:t2,roughness:.7,side:THREE.DoubleSide}),0,1.3,.08,sg,false);addCol(5.4,5.8,94.6,98.6,2.6);}
  }
 BIG.push({x:41,z:99,name:'TRAILER PARK'});
 // strip mall (was self storage): six shops, doors at x+5.6 on the south road
 {const nb=BIG.length;const SH=[['RISE & SHINE','#b5651d','#fff4dc',0xf3e3c3,0xb5651d],['HOLY DONUT','#e84393','#ffffff',0xf7c6d9,0xe84393],["QUACK'S RX",'#2e8b57','#ffffff',0xe8f0ea,0x2e8b57],['SUDS CITY','#2c5fa8','#ffffff',0xcfe3f0,0x2c5fa8],['PLUME & INK','#9b59b6','#ffffff',0x4a4a52,0x9b59b6],['THE HONK HOLE','#111111','#ff4fa8',0x4a3434,0x111111]];
  /* six shops under one roof, and none of them agrees with the others about anything: a cottage bakery, a 1960s donut stand
     (the donut is on the roof), a clean white pharmacy, a laundromat with its name on the roof, a painted shopfront with a bay
     window, and a dive bar in glass block and neon */
  const SHF=[[5.8,TX.brick,0xd8c0a0,{st:'cottage',disp:'bakery',win:'grid',door:'wood',doorCol:0x7a2a2a,frame:0xf4f2ec,riser:0x7a2a2a,flower:true}],
   [5,TX.concrete,0xf7e3ec,{st:'mid',disp:'donut',win:'plate',door:'glass',sign:'neon',fg:'#ff5fa8',band:false,neon:[['HOT NOW','#ff3355']]}],
   [6.2,FCDW.stucco(),0xf6f6f4,{st:'modern',disp:'rx',win:'plate',door:'glass',sign:'letters',fg:'#ffffff',lh:1.15}],
   [4.6,FCDW.block(),0xdfe8ee,{st:'box',disp:'laundry',win:'plate',door:'glass',sign:'roof',neon:[['OPEN 24 HRS','#4fd0ff'],['WASH · DRY · FOLD','#ff5fa8']]}],
   [7.2,TX.brick,0x9a8a8a,{st:'shopfront',disp:'books',win:'bay',door:'arched',doorCol:0x4a2a5a,frame:0x4a2a5a,glass:'curtain'}],
   [5.4,TX.brick,0x4a3a40,{st:'dive',disp:'bar',sign:'neon',backer:false,fg:'#ff4fa8',neon:[['KARAOKE','#4fd0ff','Monoton'],['COLD BEER','#ffcc33']],ghost:{side:1,lines:['LIVE KARAOKE','NIGHTLY · NO REFUNDS'],face:'Bungee',y:3,h:2.4,w:7,bg:'#1a1214',fg:'#ff4fa8'}}]];
  SH.forEach(([sg,sb,sf,hex,aw],i)=>{const x=12+i*8,[hh,mp,wc,fac]=SHF[i];bldg(bg,x,x+7,57,68,hh,wc,{map:mp,sign:sg,signBg:sb,signFg:sf,trim:0x8a8a8a,fac});});
  /* the next lot west is a hole with a crane in it */
  fcdSite(bg,1,10,57,68,{coming:'MORE STRIP MALL',label:'CONSTRUCTION'});BIG.length=nb;BIG.push({x:36,z:64,name:'STRIP MALL'});
  /* Holy Donut's roof: a giant donut stood on edge on a steel frame, icing to the street, lit at night */
  {const cx=23.5,cz=64.6,R=1.9,T=.72,cy=5.5+.35+R+T;const steel=M(0x5a5e64,{metalness:.6,roughness:.45});
   for(const s2 of [-1,1]){box(.14,cy-5.5,.14,steel,cx+s2*1.1,5.5+(cy-5.5)/2,cz-.45,bg);box(.14,.14,1.4,steel,cx+s2*1.1,5.6,cz-.1,bg);const st=box(.1,1.7,.1,steel,cx+s2*1.1,6.3,cz+.35,bg);st.rotation.x=.55;}
   box(2.4,.14,.14,steel,cx,5.6,cz-.45,bg);
   const dg=new THREE.TorusGeometry(R,T,18,40);mesh(dg,M(0xd9a066,{roughness:.8}),cx,cy,cz,bg);
   const im=new THREE.MeshStandardMaterial({color:col(0xf07ab0),roughness:.35,emissive:col(0xff5fa8),emissiveIntensity:0});windowMats.push(im);
   const ic=mesh(new THREE.TorusGeometry(R,T*1.04,18,40),im,cx,cy,cz+.2,bg);ic.scale.z=.62;
   const spc=[0xffffff,0x7ad0ff,0xf2c230,0x6fd18a,0xc0392b];for(let i=0;i<46;i++){const a=i*2.39996,rr=R+(hrand(i,7,1)-.5)*T*1.3,sp=box(.26,.07,.07,M(spc[i%5]),cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,cz+.2+T*.62*Math.sqrt(Math.max(0,1-((rr-R)/(T*1.04))**2))+.02,bg,false);sp.rotation.z=a*3.1;}}
}
 // The Lucky Duck casino
 bldg(bg,-54,-32,56,67,7,0x3a2350,{map:TX.concrete,sign:'THE LUCKY DUCK',signBg:'#1a0f2a',signFg:'#f2c230',awning:0xc0392b,trim:0xc9a03a,label:'CASINO',fac:{st:'deco',disp:'bar',win:'plate',door:'double',sign:'neon',fg:'#f2c230',ac:0xc9a03a,trim:0x2a1a3a,glass:'curtain',neon:[['SLOTS','#ff4fa8','Monoton'],['LOOSE','#ffcc33']]}});
 for(let i=0;i<9;i++){const b=sph(.09,new THREE.MeshStandardMaterial({color:col(0xfff2c0),emissive:col(i%2?0xf2c230:0xff4fa8),emissiveIntensity:1.2}),-52+i*2.4,5.6,67.2,bg,6,4);b.castShadow=false;}
 // Feather & Torque Customs: shop building with an open service bay in front
 bldg(bg,64,84,54,60.5,5,0x5a5f66,{map:TX.concrete,shop:false,sign:'FEATHER & TORQUE CUSTOMS',signBg:'#111111',signFg:'#ff8a1f',label:'MOD SHOP',signY:4.2});
 for(const x of [68.5,79.5])box(6,3.4,.1,M(0x9aa0a6,{metalness:.5,roughness:.5}),x,1.7,60.56,bg);box(19,.06,8.4,M(0x3a3c3e,{roughness:.95}),74,.04,64.9,bg,false);
 for(const x of [66.5,81.5])box(.12,.02,8,M(0xf2c230),x,.08,64.9,bg,false);for(const x of [72,76]){box(.25,1.6,.25,M(0xf2c230,{metalness:.3}),x,.8,61.3,bg);}box(4.3,.12,.5,M(0xf2c230,{metalness:.3}),74,1.55,61.3,bg);
 occupy(63,85,60,69.4);
 BLDR.push([-13,-3,37.5,45.5,0x8a5a4a,"n","TAVERN"]);
 mergeStatic(bg);}
// ---- east: burger barn, warehouses, junkyard ----
{const bg=dist2('east');
 /* Burger Barn moved to the west edge, out of the river (242 m west, 26 m north) */
 bldg(bg,-172,-158,-42,-28,4.5,0xe9b44c,{map:TX.siding,front:'e',sign:'BURGER BARN',signBg:'#8a2a22',signFg:'#f9d65c',awning:0x8a2a22,label:'BURGERS',fac:{st:'western',disp:'diner',win:'grid',door:'wood',doorCol:0x8a2a22,frame:0x5a3a22,wall:0xe9b44c,sign:'painted',fg:'#8a2a22',sub:'FRIES · SHAKES · NO GEESE ON THE MENU',pylon:'EAT'}});
 strip(-176,-152,-62,-44,.013,asph,8);strip(-157.5,-146.5,-38,-32,.013,asph,8);
 // basketball court
 strip(68,84,34,50,.013,new THREE.MeshStandardMaterial({color:col(0x3f6e8a),roughness:.9}),4);for(const z of [34.6,49.4]){box(.15,3,.15,M(0x555555),76,1.5,z,bg);box(1.8,1.1,.08,M(0xf4f4f4),76,3.3,z+(z<40?.3:-.3),bg);}occupy(67,85,33,51);
 /* the shipping warehouse moved to the east edge, out of the river */
 bldg(bg,156,174,-72,-32,9,0x8a8f94,{map:TX.concrete,rep:6,shop:false,sign:'WESTHAVEN SHIPPING CO.',signBg:'#2b3a4a',front:'w',signY:7,label:'WAREHOUSE'});
 for(let i=0;i<3;i++)box(.12,5,4.4,M(0x6b7178),155.9,2.5,-64+i*12,bg);
 /* Stor-Mor Self Storage (dev report 12-07): the lot south of the Shady Acres lane, where the knoll was. Claimed here so trees skip it; built in 29z8 */
 occupy(156,179,-109,-82);BIG.push({x:167,z:-95,name:'SELF STORAGE'});
 bldg(bg,100,126,22,48,8,0x9c8a72,{map:TX.concrete,rep:6,shop:false,front:'w',sign:'COLD STORAGE',signBg:'#1d3b5a',signY:6.5,label:'COLD STORAGE'});
 /* its street wall had no way in at all: two roll-up dock doors on a raised dock, and a steel door for people */
 {const rm=M(0xc9ccd0,{metalness:.4,roughness:.55}),dk=M(0x3a3c40,{metalness:.4,roughness:.6}),yl=M(0xf2c230);for(const z of [27,35]){box(.14,4.4,4.2,rm,99.92,2.4,z,bg);for(let k=1;k<9;k++)box(.04,.05,4.2,M(0x9aa0a6),99.84,.2+k*.5,z,bg);box(.2,.25,4.6,dk,99.9,4.7,z,bg);for(const s of [-1,1])box(.3,.5,.3,M(0x1a1a1a),99.75,.75,z+s*1.6,bg);}
  box(1.2,.5,14,M(0x9a958c,{roughness:.95}),99.4,.25,31,bg);addCol(98.8,100,24,38,.5);box(.06,.04,14,yl,98.82,.52,31,bg);
  box(.12,2.3,1.2,dk,99.93,1.15,42.5,bg);box(.06,.06,.12,M(0xc0c0c0,{metalness:.9}),99.85,1.1,42.05,bg);box(.6,.1,1.6,dk,99.6,2.6,42.5,bg);}
 // junkyard
 const jm=[0x7a3b2b,0x4a5a6a,0x6a6a3a,0x5a4a5a,0x8a6a3a];for(let i=0;i<14;i++){const x=rand(130,144),z=rand(24,68),n=1+Math.floor(Math.random()*3);if(z>32&&z<56&&x<142)continue;for(let j=0;j<n;j++){const b=box(1.8,.9,4,M(pick(jm),{roughness:.8,metalness:.3}),x+rand(-.3,.3),.45+j*.92,z+rand(-.3,.3),bg);b.rotation.y=rand(-.4,.4);}addCol(x-1.1,x+1.1,z-2.1,z+2.1,n*.92);}
 const jf=M(0x6b5a4a,{roughness:.9});box(.2,2.6,12,jf,128,1.3,28,bg);box(.2,2.6,16,jf,128,1.3,62,bg);for(const z of [34,54])box(.35,3,.35,M(0x3a3a3a),128,1.5,z,bg);addCol(127.9,128.1,22,34,2.6);addCol(127.9,128.1,54,70,2.6);BIG.push({x:137,z:46,name:'JUNKYARD'});occupy(127,147,20,71);
 // radio tower
 for(let i=0;i<10;i++){const s=1-i/12;box(.12,3,.12,M(0xc0201e),118+(-1.2*s),1.5+i*3,100+(-1.2*s),bg);box(.12,3,.12,M(0xf4f4f4),118+1.2*s,1.5+i*3,100-1.2*s,bg);box(.12,3,.12,M(0xc0201e),118-1.2*s,1.5+i*3,100+1.2*s,bg);box(.12,3,.12,M(0xf4f4f4),118+1.2*s,1.5+i*3,100+1.2*s,bg);}
 addCol(116.6,119.4,98.6,101.4,30).noStand=true;occupy(115,121,97,103);
 mergeStatic(bg);}
occupy(-174,-152,35,48);occupy(-68,-36,-89,-63);// pickleball court and mini golf (built later; the golf moved to the middle of the north-west block 12-11)
occupy(93,149,77,119);// reserved for the car lots and the parking garage (built later)
/* which houses have a pool (12-11: not every one of them). Their back yards are kept clear of trees here; 03 builds the pools */
const POOLAT=[[-62,-39.5],[-24,-41.5],[24,-41.5],[-40,41.5],[-96,-106.5],[-81,-164],[-94,39.5]];
for(const h of HOUSES)if(POOLAT.some(([x,z])=>Math.abs(h.x-x)<.5&&Math.abs((h.lz??h.z)-z)<.5)){const f=h.face||1,a=h.z-f*4.3,b=h.z-f*12.5;occupy(h.x-7,h.x+7,Math.min(a,b),Math.max(a,b));}
// ---- Southgate and the east side (12-12): the town grew south past the outer road and east onto Holloway's old pasture ----
/* SG lists the new storefronts (29zu gives the enterable ones their insides, owners and counters). Houses only face east-west
   streets (house() turns 0 or 180°). Built here, before the scenery pass, so trees keep out of them and they get residents. */
const SG={shops:{}};
{const bg=dist2('southgate');let k=0;const H=(x,z,f)=>house(x,z,f,...HC2[(k++*5)%7],bg);
 const conc=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xd8d4cc)}),lm=M(0xe8e8e0,{roughness:.8});
 const shop=(id,x0,x1,z0,z1,h,hex,sign,front,fac,o={})=>{bldg(bg,x0,x1,z0,z1,h,hex,Object.assign({map:o.map||TX.siding,sign,front,label:o.label||sign,fac},o));SG.shops[id]={x0,x1,z0,z1,front};};
 const lot=(x0,x1,z0,z1,dir)=>{strip(x0,x1,z0,z1,.012,asph,8);PLX.push([x0-.5,x1+.5,z0-.5,z1+.5]);occupy(x0,x1,z0,z1);
  if(dir==='z')for(let x=x0+2.7;x<=x1-1;x+=2.7){box(.12,.02,5,lm,x,.03,z0+2.7,bg,false);box(.12,.02,5,lm,x,.03,z1-2.7,bg,false);}
  else for(let z=z0+2.7;z<=z1-1;z+=2.7){box(5,.02,.12,lm,x0+2.7,.03,z,bg,false);box(5,.02,.12,lm,x1-2.7,.03,z,bg,false);}};
 const stSign=(x,z,txt)=>{const g=new THREE.Group();g.position.set(x,0,z);bg.add(g);box(.1,2.7,.1,M(0x3a3f45),0,1.35,0,g);const t=signTex(txt,'#2f5a3a','#f4f1ea',1024,170,'900 92px Impact, Arial');
  for(const r of [0,Math.PI]){const m=mesh(new THREE.PlaneGeometry(2.2,.36),new THREE.MeshStandardMaterial({map:t,roughness:.7}),0,2.5,0,g,false);m.rotation.y=r;m.position.z=r?-.03:.03;}addCol(x-.08,x+.08,z-.08,z+.08,2.7).noStand=true;};
 /* -- houses: Larkspur Avenue (both sides of the z180 street), Thistle Lane (z240), and the outer road's new south side -- */
 for(const x of [-94.5,-80])H(x,131.5,-1);/* -108 (the Vandermeers') and -135 were built with the old town; -121.5 is lot 7, for sale and empty (a house used to stand on it too) */
 for(const x of [-137,-122.5,-108,-93.5,-79]){H(x,168.5,1);H(x,191.5,-1);H(x,228.5,1);H(x,251.5,-1);}
 for(const x of [-45,-30,-15]){H(x,191.5,-1);H(x,228.5,1);H(x,251.5,-1);}
 for(const x of [12,27,42,57,72]){H(x,228.5,1);H(x,251.5,-1);}
 for(const x of [105,120,135]){H(x,131.5,-1);H(x,191.5,-1);H(x,228.5,1);H(x,251.5,-1);}
 /* -- the east side: Pasture Lane (z128) and the z180 street, on what was Holloway's grass -- */
 for(const x of [163,178,192,218,236]){H(x,116.5,1);H(x,139.5,-1);H(x,168.5,1);}
 stSign(-144.2,174,'LARKSPUR AVE');stSign(-144.2,234,'THISTLE LN');stSign(156,126,'PASTURE LN');stSign(5,176,'LARKSPUR AVE');
 /* -- Larkspur Park: a green with crossing paths, a gazebo, benches and a little playground (the trees come in the scenery pass) -- */
 {const X0=-54.5,X1=-5.5,Z0=125.5,Z1=174.5,cx=-30,cz=150,path=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xd8cdb8)});
  strip(X0,X1,cz-1.1,cz+1.1,.015,path,2);strip(cx-1.1,cx+1.1,Z0,Z1,.015,path,2);
  const g=new THREE.Group();g.position.set(cx,0,cz);bg.add(g);const wh=M(0xf4f2ec,{roughness:.6});
  cyl(3.6,3.8,.35,M(0xc9c2b4,{roughness:.95}),0,.17,0,g,8);for(let i=0;i<8;i++){const a=i/8*Math.PI*2+Math.PI/8;cyl(.1,.1,2.7,wh,Math.cos(a)*3.2,1.7,Math.sin(a)*3.2,g,8);if(i%2)box(2.2,.08,.08,wh,Math.cos(a+Math.PI/8)*3,1.05,Math.sin(a+Math.PI/8)*3,g).rotation.y=-(a+Math.PI/8)+Math.PI/2;}
  cone(4.2,1.8,M(0x7a2e2b,{roughness:.8}),0,3.95,0,g,8);sph(.18,wh,0,4.9,0,g,8,6);addCol(cx-3.7,cx+3.7,cz-3.7,cz+3.7,.35);PLAT.push({x0:cx-3.5,x1:cx+3.5,z0:cz-3.5,z1:cz+3.5,y:.35});
  occupy(cx-5,cx+5,cz-5,cz+5);PLX.push([cx-5,cx+5,cz-5,cz+5],[X0,X1,cz-1.6,cz+1.6],[cx-1.6,cx+1.6,Z0,Z1]);
  for(const [x,z,r] of [[-46,152.6,Math.PI],[-14,152.6,Math.PI],[-46,147.4,0],[-14,147.4,0],[-32.6,134,Math.PI/2],[-27.4,166,-Math.PI/2]])bench(x,z,r);
  /* playground: a slide, swings and a sandbox in the south-west quarter */
  {const px=-44,pz=164,red=M(0xc0392b,{roughness:.5}),yl=M(0xf2c230,{roughness:.5}),bl=M(0x2c5fa8,{roughness:.5}),st=M(0x9aa2aa,{metalness:.6,roughness:.4});
   strip(px-6,px+6,pz-5,pz+5,.016,new THREE.MeshStandardMaterial({color:col(0xb98a5a),roughness:1}),2);occupy(px-6.5,px+6.5,pz-5.5,pz+5.5);PLX.push([px-6.5,px+6.5,pz-5.5,pz+5.5]);
   box(1.6,.1,1.6,bl,px-3,1.6,pz-2,bg);for(const [dx,dz] of [[-.75,-.75],[.75,-.75],[-.75,.75],[.75,.75]])cyl(.05,.05,1.6,st,px-3+dx,.8,pz-2+dz,bg,6);addCol(px-3.8,px-2.2,pz-2.8,pz-1.2,1.65);
   const sl=box(.8,.06,3,red,px-3,.85,pz,bg);sl.rotation.x=.55;for(let i=0;i<5;i++)box(.7,.05,.05,st,px-3,.3+i*.3,pz-2.85,bg);
   for(const s of [-1,1]){const a=cyl(.05,.05,2.6,st,px+2+s*1.6,1.2,pz-2,bg,6);a.rotation.z=s*.12;}const tb=cyl(.05,.05,3.4,st,px+2,2.45,pz-2,bg,6);tb.rotation.z=Math.PI/2;
   for(const s of [-.7,.7]){box(.5,.05,.2,yl,px+2+s,.5,pz-2,bg);for(const e of [-.22,.22])cyl(.01,.01,1.9,st,px+2+s+e,1.45,pz-2,bg,4);}
   box(3,.25,.18,yl,px+2,.12,pz+2.6,bg);box(3,.25,.18,yl,px+2,.12,pz+.4,bg);box(.18,.25,2.2,yl,px+.5,.12,pz+1.5,bg);box(.18,.25,2.2,yl,px+3.5,.12,pz+1.5,bg);}
  {const g2=new THREE.Group();g2.position.set(X1-1.4,0,Z0+1.4);bg.add(g2);for(const s of [-1,1])box(.12,1.4,.12,M(0x6a4a2e),s*1.1,.7,0,g2);const t=signTex('LARKSPUR PARK · DAWN TO DUSK · NO GEESE (PLEASE)','#2f5a3a','#f4f1ea',1024,150,'900 56px Impact, Arial');
   const m=mesh(new THREE.PlaneGeometry(2.6,.38),new THREE.MeshStandardMaterial({map:t,roughness:.7,side:THREE.DoubleSide}),0,1.2,0,g2,false);m.rotation.y=Math.PI/4;g2.rotation.y=Math.PI;}}
 /* -- Southgate: shops on both sides of Larkspur Avenue between the x0 and x90 streets, the bowling alley on the outer road -- */
 shop('bowl',10,50,127,150,7.5,0x2a2440,'BOWL-O-RAMA','n',{st:'mid',disp:'bar',win:'plate',door:'glass',sign:'letters',fg:'#ff5fa2',stroke:'#1a1530',lh:1.6,neon:[['LANES OPEN','#ff5fa2','Monoton'],['ROLLER SKATING','#4fd0ff']]},{map:TX.concrete,label:'BOWLING'});
 lot(54,84,127,152,'x');
 shop('pizza',7,21,160,174,5.4,0xf1e6d2,'FIORE’S PIZZA','s',{st:'shopfront',disp:'bakery',win:'plate',door:'glass',sign:'board',neon:[['BY THE SLICE','#ff3355'],['OPEN','#6fff8a']]},{map:TX.brick,label:'PIZZA'});
 shop('clip',22,33,160,174,5,0xe8e2d8,'THE CLIP JOINT','s',{st:'shopfront',disp:'clothes',win:'plate',door:'glass',sign:'board',neon:[['WALK-INS','#ff3355']]},{label:'BARBER'});
 shop('books',34,48,160,174,6,0x8a6a7a,'BOOKS & CRANNIES','s',{st:'shopfront',disp:'books',win:'bay',door:'arched',doorCol:0x4a2a5a,frame:0x4a2a5a,glass:'curtain'},{map:TX.brick,label:'BOOKS'});
 shop('records',49,60,160,174,5,0x2a2a2a,'SECOND SPIN RECORDS','s',{st:'shopfront',disp:'bar',win:'plate',door:'glass',sign:'board',neon:[['VINYL','#f2c230'],['WE BUY','#ff5fa2']]},{map:TX.concrete,label:'RECORDS'});
 shop('print',61,71,160,174,4.8,0xdfe6ea,'QUIK PRINT & SHIP','s',{st:'box',disp:'office',win:'plate',door:'glass',sign:'board'},{map:TX.concrete,label:'PRINT SHOP'});
 shop('insure',72,83,160,174,5,0xf1ece0,'PRIMROSE INSURANCE','s',{st:'colonial',disp:'office',win:'grid',door:'double',sign:'board'},{map:TX.brick,label:'INSURANCE'});
 shop('wok',7,19,186,198,4.8,0xf3e8d0,'GOLDEN WOK','n',{st:'shopfront',disp:'diner',win:'plate',door:'glass',sign:'board',neon:[['OPEN','#ff3355'],['NOODLES','#ffcc33']]},{label:'TAKEOUT'});
 shop('keys',20,28,186,198,4.4,0xd8d4cc,'KWIK KEYS','n',{st:'box',disp:'pawn',win:'plate',door:'glass',sign:'board'},{map:TX.concrete,label:'LOCKSMITH'});
 shop('dental',29,43,186,198,5,0xe9f0f2,'SOUTHGATE DENTAL','n',{st:'modern',disp:'rx',win:'grid',door:'glass',sign:'letters',fg:'#1f6a8a',stroke:'#ffffff',lh:1},{map:TX.concrete,label:'DENTIST'});
 shop('fabric',44,56,186,198,5,0xf2d8e0,'WANDA’S FABRICS','n',{st:'cottage',disp:'clothes',win:'bay',door:'glass',sign:'board'},{label:'FABRICS'});
 lot(58,84,186,201,'x');
 shop('diner',100,122,160,174,5.2,0xf2efe8,'LUCILLE’S 24-HR DINER','s',{st:'mid',disp:'diner',win:'plate',door:'glass',sign:'letters',lh:.95,band:false,fg:'#1d2b44',stroke:'#ffffff',pylon:'EAT',neon:[['OPEN 24 HRS','#ff8a5a','Pacifico'],['PIE','#4fd0ff']]},{map:TX.concrete,label:'DINER'});
 lot(124,144,152,174,'z');
 /* -- the east side, on the z75 street: a feed store for what farms are left, a video store that is somehow still open, a motel -- */
 shop('feed',157,182,81,97,6.5,0xa3322a,'TRI-COUNTY FEED & SEED','n',{st:'western',disp:'pawn',win:'plate',door:'double',sign:'board'},{label:'FEED STORE'});
 shop('video',185,198,81,93,4.6,0x2a1a5a,'VIDEO VAULT','n',{st:'box',disp:'bar',win:'plate',door:'glass',sign:'board',neon:[['NEW RELEASES (1997)','#ffde3a'],['BE KIND REWIND','#ff3a6a']]},{map:TX.concrete,label:'VIDEO'});
 shop('motel',211,245,93,105,4.4,0xe8dcc0,'SLEEPY PINES MOTEL','n',{st:'mid',disp:'office',win:'grid',door:'glass',sign:'letters',fg:'#ffd27a',stroke:'#1f3a2a',lh:1.1,pylon:'MOTEL',neon:[['VACANCY','#ff3355'],['COLOR TV','#7affb0']]},{label:'MOTEL'});
 lot(211,245,81,92,'z');
 mergeStatic(bg);}
// ---- scenery: forests, border, invisible edge ----
occupy(40,86,-66,-48);occupy(44,86,-88,-76);occupy(95,145,-37,-29.5);occupy(96,124,-112,-76);occupy(-176,-152,-62,-44);occupy(-54,-8,84,118);occupy(6,80,84,116);occupy(10,62,56,72);
for(const r of PLX)occupy(...r);
{let n=0;for(let i=0;i<3200&&n<420;i++){const x=rand(-EDGE_X,EDGE_X),z=rand(NWX.z0,EDGE_Z);if(z<-edgeN(x)+1)continue;if(onNewRoad(x,z,4)||occupied(x,z,3)||inPond(x,z,1.5)||onTrail(x,z,3))continue;if(Math.abs(x)<RX+30&&Math.abs(z)<RZ+30)continue;tree(x,z,rand(.9,1.6),false);n++;}
 for(let i=0;i<420;i++){const side=i%4;let x,z;const d=rand(2,26);if(side===0){x=rand(-EDGE_X-26,EDGE_X+26);z=-edgeN(x)-d;}else if(side===1){x=rand(-EDGE_X-26,EDGE_X+26);z=EDGE_Z+d;}else if(side===2){z=rand(NWX.z0,EDGE_Z);x=-EDGE_X-d;}else{z=rand(-EDGE_N,EDGE_Z);x=EDGE_X+d;if(z>ANX.z0-4)continue;}tree(x,z,rand(1.3,2.2),false);}
 /* the annex's own tree band: east of it and along its north side; the south band carries on from town */
 for(let i=0;i<200;i++){const side=i%3,d=rand(2,26);let x,z;if(side===0){z=rand(ANX.z0-26,ANX.z1+26);x=ANX.x1+d;}else if(side===1){x=rand(ANX.x0,ANX.x1);z=ANX.z0-d;}else{x=rand(EDGE_X+26,ANX.x1+26);z=ANX.z1+d;}const ts=rand(1.3,2.2);if(inPit(x,z,5))continue;tree(x,z,ts,false);}
 for(const [x0,x1,z0,z1] of [[-EDGE_X-6,-EDGE_X,NWX.z0-6,BCH.z0],[-EDGE_X-6,-EDGE_X,BCH.z1,EDGE_Z+6],[BCH.x0-6,BCH.x0,BCH.z0-6,BCH.z1+6],[BCH.x0-6,BCH.x1,BCH.z0-6,BCH.z0],[BCH.x0-6,BCH.x1,BCH.z1,BCH.z1+6],[-EDGE_X-6,NWX.x1,NWX.z0-6,NWX.z0],[NWX.x1,NWX.x1+6,NWX.z0-6,-EDGE_N],[EDGE_X,EDGE_X+6,-EDGE_N-6,ANX.z0],[ANX.x0,ANX.x1+6,ANX.z0-6,ANX.z0],[ANX.x1,ANX.x1+6,ANX.z0-6,ANX.z1+6],[EDGE_X,ANX.x1+6,EDGE_Z,EDGE_Z+6],[NWX.x1,EDGE_X+6,-EDGE_N-6,-EDGE_N],[-EDGE_X-6,-60-CCRD.hw-3,EDGE_Z,EDGE_Z+6],[-60+CCRD.hw+3,EDGE_X+6,EDGE_Z,EDGE_Z+6]]){const c=addCol(x0,x1,z0,z1,80);c.noStand=true;}}


/* Westhaven Elementary's playground: rubber surfacing, a fence, swings, a slide tower with a tube, monkey bars, a seesaw,
   a merry-go-round, a climbing dome, a sandbox and benches for the parents */
function schoolPlayground(bg){const X0=-112,X1=-72,Z0=-90,Z1=-62;
 strip(X0,X1,Z0,Z1,.014,M(0x3f7f9a,{roughness:1}),3);strip(-120,X0,-77.5,-74.5,.013,M(0xc9c4ba,{roughness:.95}),3);
 const post=M(0xe8e4dc,{roughness:.6}),rail=M(0x5b6670,{roughness:.5,metalness:.4});
 for(let x=X0;x<=X1;x+=2.5)for(const z of [Z0,Z1])box(.06,1.1,.06,rail,x,.55,z,bg,false);for(let z=Z0;z<=Z1;z+=2.5)for(const x of [X0,X1])if(!(x===X0&&z>-78&&z<-74))box(.06,1.1,.06,rail,x,.55,z,bg,false);
 for(const z of [Z0,Z1])box(X1-X0,.05,.05,rail,(X0+X1)/2,1.08,z,bg,false);box(.05,.05,Z1-Z0,rail,X1,1.08,(Z0+Z1)/2,bg,false);box(.05,.05,-78-Z0,rail,X0,1.08,(Z0-78)/2,bg,false);box(.05,.05,Z1+74,rail,X0,1.08,(Z1-74)/2,bg,false);
 const red=M(0xd84b3a,{roughness:.5}),blu=M(0x2c5fa8,{roughness:.5}),yel=M(0xf2c230,{roughness:.5}),grn=M(0x3aa655,{roughness:.5}),blk=M(0x222222,{roughness:.8});
 // swings: an A-frame each end, three seats on chains
 {const sx=-104,sz=-84,L=6;for(const e of [-1,1])for(const d of [-1,1]){const p=box(.12,3,.12,red,sx+e*L/2,1.45,sz+d*.7,bg);p.rotation.x=-d*.25;}box(L+.3,.14,.14,red,sx,2.85,sz,bg);
  for(let i=0;i<3;i++){const x=sx-2+i*2;for(const e of [-.25,.25])cyl(.012,.012,2.1,rail,x+e,1.8,sz,bg,4);box(.6,.05,.22,blk,x,.72,sz,bg);}addCol(sx-L/2-.2,sx+L/2+.2,sz-.9,sz+.9,2.9);}
 // slide tower: a deck on four posts, a roof, a ladder, a straight slide and a tube
 {const tx=-90,tz=-80;for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])box(.14,3.4,.14,grn,tx+a*1,1.7,tz+b*1,bg);box(2.2,.12,2.2,yel,tx,1.6,tz,bg);const r=cone(1.7,1.1,red,tx,3.9,tz,bg,4);r.rotation.y=Math.PI/4;
  for(let i=0;i<5;i++)box(.9,.05,.08,rail,tx,.3+i*.3,tz+1.2+i*.02,bg);for(const e of [-.45,.45])box(.06,1.7,.06,rail,tx+e,.85,tz+1.25,bg);
  const sl=box(.8,.08,3.4,yel,tx+2.5,.85,tz,bg);sl.rotation.z=.45;sl.rotation.y=Math.PI/2;for(const e of [-.42,.42]){const s2=box(.06,.18,3.4,yel,tx+2.5,.95,tz+e,bg);s2.rotation.y=Math.PI/2;s2.rotation.z=.45;}
  const tube=mesh(new THREE.TorusGeometry(1.4,.42,10,18,Math.PI*1.1),blu,tx,1.25,tz-2.2,bg);tube.rotation.y=Math.PI/2;addCol(tx-1.2,tx+1.2,tz-1.2,tz+1.2,1.6);}
 // monkey bars
 {const mx=-96,mz=-70;for(const e of [-1,1])for(const d of [-.5,.5])box(.1,2.2,.1,blu,mx+e*2.2,1.1,mz+d,bg);for(const d of [-.5,.5])box(4.5,.08,.08,blu,mx,2.2,mz+d,bg);for(let i=-4;i<=4;i++)box(.05,.05,1,rail,mx+i*.5,2.22,mz,bg);}
 // seesaw
 {const ex=-80,ez=-86;box(.4,.5,.3,red,ex,.25,ez,bg);const pl=box(4,.1,.3,yel,ex,.55,ez,bg);pl.rotation.z=.18;for(const e of [-1.8,1.8])box(.05,.3,.4,blk,ex+e,.65+e*.1,ez,bg);}
 // merry-go-round
 {const gx=-80,gz=-70;cyl(1.5,1.5,.12,red,gx,.35,gz,bg,20);cyl(.12,.12,.9,rail,gx,.8,gz,bg,8);for(let k=0;k<4;k++){const b=box(1.4,.05,.05,rail,gx,1.05,gz,bg);b.rotation.y=k*Math.PI/4;}addCol(gx-1.5,gx+1.5,gz-1.5,gz+1.5,.4);}
 // climbing dome
 {const dm=mesh(new THREE.SphereGeometry(1.8,10,6,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:col(0xf2c230),wireframe:true}),-106,0,-69,bg,false);}
 // sandbox and benches
 {box(4,.3,.2,M(0xa07850),-88,.15,-66.2,bg);box(4,.3,.2,M(0xa07850),-88,.15,-69.8,bg);box(.2,.3,3.6,M(0xa07850),-90,.15,-68,bg);box(.2,.3,3.6,M(0xa07850),-86,.15,-68,bg);box(3.8,.12,3.4,M(0xe6d29a,{roughness:1}),-88,.08,-68,bg,false);
  for(const [x,z] of [[-110,-64],[-74,-64],[-74,-88]]){box(1.8,.08,.45,M(0x8a6a4a),x,.45,z,bg);box(1.8,.4,.06,M(0x8a6a4a),x,.75,z+(z<-80?-.2:.2),bg);}}
 occupy(X0-1,X1+1,Z0-1,Z1+1);}

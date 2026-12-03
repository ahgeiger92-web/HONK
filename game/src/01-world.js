/* ---------- world layout ---------- */
const RX=36,RZ=26,RW=7;
const POND={x:-6,z:2,rx:10,rz:6.5};
// north Westhaven (pass 4): Lake Westhaven, the old garden center's pond, the nature trail, building plots
const LAKE={x:-100,z:-166,rx:34,rz:15},GPOND={x:25,z:-168,rx:10,rz:6};const WATERS=[POND,LAKE,GPOND];
const TRAIL=[[-38,-124.5],[-42,-131],[-50,-137],[-62,-142],[-79.5,-147]];{const a0=Math.atan2((-147+166)/22,(-79.5+100)/41);for(let i=1;i<=44;i++){const a=a0+i/44*Math.PI*2;TRAIL.push([-100+Math.cos(a)*41,-166+Math.sin(a)*22]);}}
function onTrail(x,z,m=1.6){for(let i=0;i<TRAIL.length-1;i++){const [ax,az]=TRAIL[i],[bx,bz]=TRAIL[i+1];const dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz;const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L));if(Math.hypot(x-ax-dx*t,z-az-dz*t)<m)return true;}return false;}
const PLX=[[6,44,-178,-124],[54,96,-158,-124],[104,174,-190,-123],[-66,-50,-178,-160]];
const NEST={x:POND.x-POND.rx-2.3,z:POND.z};
const STORE={x0:8,x1:30,z0:37,z1:51};
const CL=[];const blockers=[];
function addCol(x0,x1,z0,z1,h=10){const c={x0,x1,z0,z1,h};CL.push(c);return c;}
function addKnock(c,info){c.knock=info;c.h0=c.h;c.noStand=true;return c;}
const inRect=(x,z,hx,hz)=>Math.abs(x)<hx&&Math.abs(z)<hz;
function inPond(x,z,m=1){for(const P of WATERS){const a=(x-P.x)/P.rx,b=(z-P.z)/P.rz;if(a*a+b*b<m)return true;}return false;}
function onRing(x,z){return inRect(x,z,RX+RW/2,RZ+RW/2)&&!inRect(x,z,RX-RW/2,RZ-RW/2);}
/* ---------- greater Westhaven road network ---------- */
const OX=150,OZ=120,EDGE_X=OX+26,EDGE_Z=OZ+26,EDGE_N=OZ+76; // the north edge sits further out (lake, trail, mall)
const RSEG=[['h',-OZ,-OX,OX],['h',OZ,-OX,OX],['v',-OX,-OZ,OZ],['v',OX,-OZ,OZ],['h',-26,36,OX],['h',-26,-OX,-36],['h',26,-OX,-36],['v',36,-OZ,-26],['v',-60,26,OZ],['h',-70,36,OX],['v',90,-OZ,OZ],['h',75,-60,OX]];
const RRECT=RSEG.map(s=>s[0]==='h'?{x0:s[2]-RW/2,x1:s[3]+RW/2,z0:s[1]-RW/2,z1:s[1]+RW/2}:{x0:s[1]-RW/2,x1:s[1]+RW/2,z0:s[2]-RW/2,z1:s[3]+RW/2});
function onNewRoad(x,z,m=0){for(const r of RRECT)if(x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m)return true;return false;}
const OCC=[];function occupy(x0,x1,z0,z1){OCC.push({x0,x1,z0,z1});}
function occupied(x,z,m=0){for(const r of OCC)if(x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m)return true;return false;}
// the original town block counts as occupied for scenery
occupy(-62,64,-48,54);

function onRoad(x,z){return onRing(x,z)||onNewRoad(x,z);}
function onWalk(x,z){return (inRect(x,z,RX+RW/2+2,RZ+RW/2+2)&&!inRect(x,z,RX+RW/2,RZ+RW/2))||(inRect(x,z,RX-RW/2,RZ-RW/2)&&!inRect(x,z,RX-RW/2-2,RZ-RW/2-2));}
function inStore(x,z){return x>STORE.x0+.2&&x<STORE.x1-.2&&z>STORE.z0+.2&&z<STORE.z1-.2;}
function groundY(x,z){if(inPond(x,z,.93))return -.3;if(onWalk(x,z))return .1;return 0;}
const HEDGES=[];const PLAT=[];
function colTop(c,x,z){return c.top?c.top(x,z):c.h;}
function surfaceY(x,z,y){let g=groundY(x,z);for(const c of CL){if(c.h<=0||c.noStand)continue;if(x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1){const t=colTop(c,x,z);if(y>=t-.4&&t>g)g=t;}}for(const p of PLAT){if(x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1&&y>=p.y-.4&&p.y>g)g=p.y;}return g;}

// ground
// ground: flat where people play, rolling hills past the edge of town; lawn colour varies in soft patches
function hillH(x,z){const out=Math.max(Math.abs(x)-(EDGE_X+14),z<0?-z-(EDGE_N+14):z-(EDGE_Z+14),0);if(out<=0)return 0;
 const n=.5+.5*Math.sin(x*.021+Math.cos(z*.017)*1.7)*Math.cos(z*.024-x*.008),m=.5+.5*Math.sin(x*.055+z*.031)*Math.sin(z*.06-x*.02);
 return (1-Math.exp(-out/38))*(9+26*n)+m*Math.min(out,40)*.08;}
{const N=220,g=new THREE.PlaneGeometry(800,800,N,N);g.rotateX(-Math.PI/2);scaleUV(g,160,160);const p=g.attributes.position,c=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=hillH(x,z);p.setY(i,h);
  const t=.5+.5*Math.sin(x*.045+Math.sin(z*.038)*2.2)*Math.sin(z*.051-x*.019),u=.5+.5*Math.sin(x*.13+z*.11);
  const k=.86+t*.2+u*.05,y=h>0?Math.min(1,h/25):0;c[i*3]=k*(1.02-t*.08)*(1-y*.12);c[i*3+1]=k*(1-y*.04);c[i*3+2]=k*(.9+t*.06)*(1-y*.1);}
 g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({map:TX.grass,roughness:1,vertexColors:true});const gr=mesh(g,m,0,0,0,scene,false);gr.receiveShadow=true;
 // far mountains: big flat-shaded cones, mostly swallowed by fog so they read as silhouettes
 // far mountains: noisy, ridged cones with snow on the tall ones; fog turns them into layered silhouettes
 const mtM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true}),rock=[[.37,.45,.41],[.42,.49,.46],[.47,.52,.5]];
 for(let i=0;i<26;i++){const a=i/26*Math.PI*2+Math.sin(i*7.3)*.1,r=335+Math.sin(i*3.1)*35,ht=38+((i*37)%6)*13;let rad=65+((i*53)%5)*16;
  {const cx=Math.cos(a)*r,cz=Math.sin(a)*r,dx=Math.max(0,Math.abs(cx)-(EDGE_X+30)),dz=Math.max(0,cz<0?-cz-(EDGE_N+30):cz-(EDGE_Z+30));rad=Math.min(rad,Math.hypot(dx,dz)/((i%2?1.25:1)*1.42));}// a mountain's foot never reaches the town or the lake
  const cg=new THREE.ConeGeometry(1,1,14,7).toNonIndexed(),q=cg.attributes.position,cc=new Float32Array(q.count*3),base=rock[i%3];
  for(let j=0;j<q.count;j++){const x=q.getX(j),y=q.getY(j)+.5,z=q.getZ(j),an=Math.atan2(z,x);const n=1+.22*Math.sin(an*3+i)+.12*Math.sin(an*7+i*2)+.08*Math.sin(y*9+an*5);
   const top=Math.pow(1-y,1.15);q.setXYZ(j,Math.cos(an)*Math.hypot(x,z)*n*rad*(i%2?1.25:1),(y*(1+.1*Math.sin(an*4+i)))*ht,Math.sin(an)*Math.hypot(x,z)*n*rad);
   const snow=ht>80&&y>.72?1:0,sh=.92+.16*Math.sin(an*5+y*6);for(let c=0;c<3;c++)cc[j*3+c]=snow?.93:base[c]*sh*(1-top*.05);}
  cg.setAttribute('color',new THREE.BufferAttribute(cc,3));cg.computeVertexNormals();const mt=mesh(cg,mtM,Math.cos(a)*r,-8,Math.sin(a)*r,scene,false);mt.rotation.y=i*1.7;mt.receiveShadow=false;mt.castShadow=false;}}

// roads
const asph=new THREE.MeshStandardMaterial({map:TX.asphalt,roughness:.92,color:col(0xffffff)});
function strip(x0,x1,z0,z1,y,mat,uvs,h){const w=x1-x0,d=z1-z0;let m;if(h){const g=new THREE.BoxGeometry(w,h,d);scaleUV(g,w/uvs,d/uvs);m=mesh(g,mat,(x0+x1)/2,h/2,(z0+z1)/2,scene,false);}else{const g=new THREE.PlaneGeometry(w,d);scaleUV(g,w/uvs,d/uvs);m=mesh(g,mat,(x0+x1)/2,y,(z0+z1)/2,scene,false);m.rotation.x=-Math.PI/2;}return m;}
{const o=RW/2;strip(-RX-o,RX+o,-RZ-o,-RZ+o,.012,asph,8);strip(-RX-o,RX+o,RZ-o,RZ+o,.012,asph,8);strip(-RX-o,-RX+o,-RZ+o,RZ-o,.012,asph,8);strip(RX-o,RX+o,-RZ+o,RZ-o,.012,asph,8);
 const conc=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xffffff)});
 const A=RX+o,B=RZ+o,a=RX-o,b=RZ-o;
 strip(-A-2,A+2,-B-2,-B,0,conc,2,.1);strip(-A-2,A+2,B,B+2,0,conc,2,.1);strip(-A-2,-A,-B,B,0,conc,2,.1);strip(A,A+2,-B,B,0,conc,2,.1);
 strip(-a,a,-b,-b+2,0,conc,2,.1);strip(-a,a,b-2,b,0,conc,2,.1);strip(-a,-a+2,-b+2,b-2,0,conc,2,.1);strip(a-2,a,-b+2,b-2,0,conc,2,.1);
 // park paths
 const path=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xd8cdb8)});
 strip(10,a-2,-3.9,-2.1,.015,path,2);
 strip(-a+2,NEST.x+2,2.1,3.9,.015,path,2);
 // lot
 strip(31.5,52,32,52,.012,asph,8);strip(41.5,46,-9,9,.014,conc,2);strip(8,31.5,31.5,37,.014,conc,2);
}
// road markings
{const yel=M(0xe8c547,{roughness:.6}),wht=M(0xf2f2ee,{roughness:.6});
 const dash=new THREE.PlaneGeometry(.14,1.8);const pts=[];
 for(let x=-RX+4;x<=RX-4;x+=4){pts.push([x,-RZ,Math.PI/2]);pts.push([x,RZ,Math.PI/2]);}
 for(let z=-RZ+4;z<=RZ-4;z+=4){pts.push([-RX,z,0]);pts.push([RX,z,0]);}
 const im=new THREE.InstancedMesh(dash,yel,pts.length);const o=new THREE.Object3D();
 pts.forEach((p,i)=>{o.position.set(p[0],.02,p[1]);o.rotation.set(-Math.PI/2,0,p[2]);o.updateMatrix();im.setMatrixAt(i,o.matrix);});scene.add(im);
 // crosswalks
 const cw=[];for(let i=0;i<9;i++){const off=-RW/2+.55+i*.74;cw.push([24,-RZ+off,1]);cw.push([-24,RZ+off,1]);cw.push([RX+off,0,0]);}
 const zg=new THREE.PlaneGeometry(.42,2.8);const im2=new THREE.InstancedMesh(zg,wht,cw.length);
 cw.forEach((p,i)=>{o.position.set(p[0],.02,p[1]);o.rotation.set(-Math.PI/2,0,p[2]?Math.PI/2:0);o.updateMatrix();im2.setMatrixAt(i,o.matrix);});scene.add(im2);
}

/* ---------- houses ---------- */
const windowMats=[];
function winMat(){const m=new THREE.MeshStandardMaterial({map:winTex,roughness:.15,metalness:.3,emissive:col(0xffd48a),emissiveIntensity:0});windowMats.push(m);return m;}
const sharedWin=winMat();
const HOUSES=[];
/* house styles: chosen from a hash of the lot position so a lot always looks the same.
   ranch or two-storey, gable or hip roof, siding / brick / stucco, small stoop or full-width porch, flower beds and bushes. */
const HSTYLE={sid:[0x9fbdd1,0xcfd9a8,0xead48c,0xa8c4a2,0xd8ae84,0xb9c6cf,0xf1eee6,0x96bab1,0xdcb3a9,0x8c9a72,0xe6e0cf,0xc3a3c4,0x7f9fb8],brick:[0xc98a74,0xb0705c,0xd4a088,0x9a6a5a],stucco:[0xe8d6b0,0xdcc29a,0xf0e2c8,0xd9c9b2,0xe9c9a8],
 roof:[0x3b3f46,0x5a3a2a,0x7a2e2b,0x2f4a3a,0x4a5866,0x6b6158,0x2a2d33,0x8a5a3a],shut:[0x2c3a46,0x3d5a3a,0x6b2a2a,0x1f2a36,0xf4f2ec,0x5a4632]};
function hrand(a,b,k){const v=Math.sin(a*12.9898+b*78.233+k*37.719)*43758.5453;return v-Math.floor(v);}
GEO.flower=new THREE.IcosahedronGeometry(1,0);GEO.tuft=new THREE.ConeGeometry(1,1,4,1);GEO.pine=new THREE.ConeGeometry(1,1.6,9,1);
const flowerM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7}),bushM=new THREE.MeshStandardMaterial({map:TX.leaves,color:0xffffff,roughness:.95}),tuftM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:true});
const FLOWERC=[0xf2f2f2,0xf6d14a,0xb06ad6,0xf07aa6,0xe84a3c,0xf29a3a,0x7a9ef2];
// flowers: on a green stem, never on pavement
function paved(x,z){return onRoad(x,z)||onWalk(x,z)||onNewRoad(x,z,2.4);}
const FLOWERS=[];
function flowerAt(x,z,n,spread,seed){FLOWERS.push([x,z,spread]);for(let i=0;i<n;i++){const r=hrand(x+i,z,seed);const s=.05+r*.04;const fx=x+(hrand(x,z+i,seed+1)-.5)*spread,fz=z+(hrand(z,x+i,seed+2)-.5)*spread*.6,fy=.14+r*.12;if(paved(fx,fz))continue;
 inst('flower',GEO.flower,flowerM,fx,fy,fz,r*3,0,0,s,s*.7,s,FLOWERC[Math.floor(hrand(i,seed,x)*FLOWERC.length)]);inst('tuft',GEO.tuft,tuftM,fx,fy/2,fz,0,r*3,0,.012,fy,.012,0x4f8a34);
 if(r>.5)inst('tuft',GEO.tuft,tuftM,fx+.03,fy*.3,fz,0,r*5,.9,.03,.08,.015,0x5d9a3a);}}
function bushAt(x,z,s,seed){const greens=[0x9fd07a,0x7fb35e,0xb6d88a,0x6f9e52];for(let i=0;i<3;i++){const r=(.45+hrand(x,z,seed+i)*.3)*s;inst('bush',GEO.ico,bushM,x+(hrand(i,x,seed)-.5)*.6*s,r*.75,z+(hrand(z,i,seed)-.5)*.5*s,i,i*2,0,r,r*.8,r,greens[(seed+i)%greens.length]);}}
function house(cx,cz,face,wallHex,roofHex,doorHex,bg){
 const R=k=>hrand(cx,cz,k),pk=(a,k)=>a[Math.floor(R(k)*a.length)];
 const g=new THREE.Group();g.position.set(cx,0,cz);g.rotation.y=face>0?0:Math.PI;(bg||scene).add(g);
 const W=10,D=8,two=R(1)<.38,H=two?5.9:3.2,hip=R(2)<.35,rise=hip?2.1+R(3)*.7:(two?1.9+R(3)*1.1:2+R(3)*1.5),wide=R(8)<.4;
 const kind=R(4)<.55?'sid':R(4)<.8?'brick':'stucco',wh=pk(HSTYLE[kind],5),map=kind==='sid'?TX.siding:kind==='brick'?TX.brick:TX.concrete,rep=kind==='brick'?2.2:3;
 roofHex=pk(HSTYLE.roof,6);const shutC=kind==='sid'&&wh===0xf1eee6?pk([0x2c3a46,0x1f2a36,0x3d5a3a],7):pk(HSTYLE.shut,7);
 const wall=bg?wallMat(wh,map):new THREE.MeshStandardMaterial({color:col(wh),map,roughness:.88});
 const bgeo=new THREE.BoxGeometry(W,H,D);scaleUV(bgeo,W/rep,H/rep);const body=mesh(bgeo,wall,0,H/2+.3,0,g);
 box(W+.3,.32,D+.3,M(kind==='brick'?0x6a5a52:0x9d978b),0,.16,0,g);
 const roofM=bg?wallMat(roofHex,TX.roof):new THREE.MeshStandardMaterial({color:col(roofHex),map:TX.roof,roughness:.9});let roof;
 if(hip){const cg=new THREE.ConeGeometry(Math.SQRT2,rise,4,1);cg.rotateY(Math.PI/4);roof=mesh(cg,roofM,0,H+.3+rise/2,0,g);roof.scale.set(W/2+.6,1,D/2+.6);}
 else{const sh=new THREE.Shape();sh.moveTo(-D/2-.6,0);sh.lineTo(D/2+.6,0);sh.lineTo(0,rise);sh.lineTo(-D/2-.6,0);const rg=new THREE.ExtrudeGeometry(sh,{depth:W+.8,bevelEnabled:false});scaleUV(rg,.25,.25);roof=mesh(rg,roofM,-(W+.8)/2,H+.3,0,g);roof.rotation.y=Math.PI/2;}
 const chH=rise+1.1,chX=R(9)<.5?-3:3.2;box(.9,chH,.9,M(kind==='brick'?0x7a4a3a:0x8a4b3a),chX,H+.3+chH/2-.3,-1.2,g);
 // ---- the dressing: one of four styles, each with its own windows, door, porch and eaves
 const sty=pk(['colonial','victorian','craftsman','cottage'],20),trimHex=kind==='brick'?pk([0xf4f2ec,0xe9e2d0,0xf6efe0],21):pk([0xf4f2ec,0xf6efe0,0xe9e2d0,0xf4f2ec,0x3a3f45],21),trim=M(trimHex);
 const head={colonial:'keystone',victorian:'pediment',craftsman:'flat',cottage:'cornice'}[sty],win={cols:sty==='craftsman'?3:2,rows:sty==='craftsman'?1:2,head,trim};
 const shut=sty==='colonial'||sty==='cottage'||(sty==='victorian'&&R(22)<.5)?shutC:null,boxes=sty==='cottage'||R(23)<.25?pk([0x7a4a2a,0xf4f2ec,0x3d5a3a],24):null;
 const bay=!wide&&R(25)<.35,dorm=!two&&!hip&&R(26)<.55;
 const pz=wide?D/2+1.1:D/2+.9;
 const dg=new THREE.Group();g.add(dg);const fas=M(0xf6f4ee,{roughness:.7}),gut=M(0xdedbd3,{roughness:.6});
 // front windows (a bay on the left in some), side windows, upstairs
 for(const wx of [-2.6,4]){if(bay&&wx<0)continue;framedWindow(dg,wx,1.95,D/2+.03,1.4,1.2,Object.assign({shutters:shut,box:boxes},win));}
 if(bay){const bx=-2.6,bz=D/2;box(2.2,.3,.9,M(kind==='brick'?0x6a5a52:0x9d978b),bx,.45,bz+.45,dg);const bw=M(wh,{roughness:.88});box(2.2,.5,.85,bw,bx,.85,bz+.42,dg);
  framedWindow(dg,bx,1.95,bz+.88,1.3,1.2,Object.assign({},win,{head:'flat'}));for(const s of [-1,1]){const sw=framedWindow(dg,bx+s*1.12,1.95,bz+.42,.62,1.2,Object.assign({},win,{cols:1,head:'flat',ry:s*Math.PI/2}));}
  box(2.5,.12,1.1,trim,bx,2.78,bz+.48,dg);const cr=new THREE.ConeGeometry(Math.SQRT2,.55,4,1);cr.rotateY(Math.PI/4);const crm=mesh(cr,M(roofHex),bx,3.1,bz+.48,dg);crm.scale.set(1.25,1,.56);}
 for(const sx of [-1,1])for(const wz of [-1.8,1.8])framedWindow(dg,sx*(W/2+.03),1.95,wz,1.2,1.1,Object.assign({},win,{ry:sx*Math.PI/2}));
 if(two){for(const wx of [-2.6,1.5,4])framedWindow(dg,wx,4.6,D/2+.03,1.2,1.05,Object.assign({shutters:shut},win,{head:head==='keystone'?'flat':head}));for(const wz of [-1.8,1.8])for(const sx of [-1,1])framedWindow(dg,sx*(W/2+.03),4.6,wz,1.1,1,Object.assign({},win,{ry:sx*Math.PI/2}));}
 // the door, a lantern, a house number
 {const d=panelDoor(dg,1.5,D/2+.02,1,2.1,doorHex,{trim,transom:sty!=='craftsman',sidelights:sty==='colonial'});d.position.y=.3;lantern(dg,sty==='colonial'?.3:.72,2.15,D/2+.02);
  const nt=signTex(String(10+Math.floor(R(27)*190)),'#'+trimHex.toString(16).padStart(6,'0'),trimHex===0x3a3f45?'#f4f2ec':'#2b2b2b',128,64,'bold 44px Georgia, serif');mesh(new THREE.PlaneGeometry(.36,.18),new THREE.MeshStandardMaterial({map:nt,roughness:.6}),2.45,2.3,D/2+.03,dg,false);}
 // the porch: turned posts (square tapered on a craftsman), balusters, a beam with brackets
 const post=(x,z,h)=>{if(sty==='craftsman'){box(.42,.9,.42,M(kind==='brick'?0x7a4a3a:0x8a8478),x,.28+.45,z,dg);const t=lathe('cpost',[[0,0],[.16,0],[.11,1],[0,1]],trim,x,.28+.9,z,dg,4);t.scale.y=h-.9;t.rotation.y=Math.PI/4;}else{const pg=new THREE.Group();pg.position.y=.28;dg.add(pg);turnedPost(h,.08,trim,x,z,pg);}};
 const ph=2.67;
 if(wide){box(8.6,.28,2.2,M(0xb9b3a7),.3,.14,pz,dg);for(const px of [-3.8,-1.1,2,4.4])post(px,D/2+2,ph);box(9,.14,2.5,M(roofHex),.3,2.95,D/2+1.15,dg);moulding(PROF.band,9,trim,.3,2.72,D/2+2.3,dg);
  const rg=new THREE.Group();rg.position.y=.28;dg.add(rg);railing(-3.8,D/2+2,-1.1,D/2+2,.85,trim,rg);railing(2,D/2+2,4.4,D/2+2,.85,trim,rg);railing(-3.9,D/2+.1,-3.9,D/2+1.95,.85,trim,rg);railing(4.5,D/2+.1,4.5,D/2+1.95,.85,trim,rg);
  if(sty!=='colonial')for(const px of [-3.8,-1.1,2,4.4])for(const s of [-1,1])if(sty==='victorian'||s<0)bracket(.32,.32,.07,trim,px+s*.12,2.88,D/2+2,dg,s>0?0:Math.PI);}
 else{box(3.6,.28,1.8,M(0xb9b3a7),1.5,.14,pz,dg);for(const px of [0,3])post(px,D/2+1.7,ph);box(3.8,.14,2,M(roofHex),1.5,2.95,D/2+.95,dg);moulding(PROF.band,3.8,trim,1.5,2.72,D/2+1.95,dg);
  if(sty==='victorian'||sty==='cottage'){const sh=new THREE.Shape();sh.moveTo(-1.95,0);sh.lineTo(1.95,0);sh.lineTo(0,.75);sh.lineTo(-1.95,0);const pgm=mesh(new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false}),trim,1.5,3.02,D/2+1.9,dg);
   const pr=new THREE.Shape();pr.moveTo(-2.1,0);pr.lineTo(2.1,0);pr.lineTo(0,.85);pr.lineTo(-2.1,0);const prg=new THREE.ExtrudeGeometry(pr,{depth:2.1,bevelEnabled:false});mesh(prg,M(roofHex),1.5,3.0,D/2-.1,dg);
   const ov=mesh(new THREE.CircleGeometry(.2,14),sharedWin,1.5,3.3,D/2+2.03,dg,false);}
  for(const px of [0,3])for(const s of [-1,1])bracket(.3,.3,.07,trim,px+s*.12,2.88,D/2+1.7,dg,s>0?0:Math.PI);}
 // dormers on a one-storey gable roof
 if(dorm){const yAt=z=>H+.3+rise*(1-z/(D/2+.6));for(const dx of [-2.6,4]){const zf=D/2-.9,yb=yAt(zf)-.05,dh=1.25;
  box(1.5,dh,1.6,M(wh,{roughness:.88}),dx,yb+dh/2,zf-.8,dg);framedWindow(dg,dx,yb+.62,zf+.02,.8,.7,Object.assign({},win,{head:'flat',cols:2,rows:1}));
  const sh=new THREE.Shape();sh.moveTo(-.95,0);sh.lineTo(.95,0);sh.lineTo(0,.62);sh.lineTo(-.95,0);const dr=new THREE.ExtrudeGeometry(sh,{depth:2.1,bevelEnabled:false});mesh(dr,M(roofHex),dx,yb+dh,zf-1.95,dg);
  const fe=new THREE.Shape();fe.moveTo(-.8,0);fe.lineTo(.8,0);fe.lineTo(0,.52);fe.lineTo(-.8,0);mesh(new THREE.ExtrudeGeometry(fe,{depth:.06,bevelEnabled:false}),trim,dx,yb+dh+.02,zf+.1,dg);}}
 // eaves: a crown moulding under the fascia front and back, brackets on a victorian or craftsman
 for(const sz of [-1,1]){const cm=moulding(PROF.crown,W+.2,trim,0,H+.07,sz*D/2,dg,sz>0?0:Math.PI);cm.scale.set(1,1,.9);}
 if(sty==='victorian'||sty==='craftsman')for(let i=0;i<6;i++)bracket(.4,.36,.1,trim,-W/2+.6+i*(W-1.2)/5,H+.3,D/2,dg);
 // a round vent with a frame high in each gable end
 if(!hip)for(const sx of [-1,1]){const vg=new THREE.Group();vg.position.set(sx*(W/2+.02),H+.3+rise*.42,0);vg.rotation.y=sx*Math.PI/2;dg.add(vg);mesh(new THREE.CircleGeometry(.36,16),M(0x2b2f33),0,0,0,vg,false);mesh(new THREE.TorusGeometry(.38,.06,4,16),trim,0,0,.02,vg);for(let k=0;k<5;k++)box(.62,.04,.03,trim,0,-.24+k*.12,.02,vg,false);}
 {const dm=M(doorHex);
  for(const sx of [-1,1])for(const sz of [-1,1])box(.2,H,.2,trim,sx*W/2,H/2+.3,sz*D/2,dg);
  for(const sz of [-1,1]){box(W+.8,.2,.07,fas,0,H+.26,sz*(D/2+.63),dg);box(W+.8,.1,.12,gut,0,H+.18,sz*(D/2+.72),dg);}
  if(hip){for(const sx of [-1,1])box(.07,.2,D+1.2,fas,sx*(W/2+.63),H+.26,0,dg);}
  else{const sl=Math.atan2(rise,D/2+.6),rl=Math.hypot(D/2+.6,rise)-.15;for(const sz of [-1,1])for(const ex of [-1,1]){const r=box(.1,.18,rl,fas,ex*(W/2+.42),H+.3+rise/2+.05,sz*(D/2+.6)/2,dg);r.rotation.x=sz*sl;}
   const rc=box(.22,.12,W+.9,M(roofHex),0,H+.3+rise+.02,0,dg);rc.rotation.y=Math.PI/2;}
  box(1.12,.16,1.12,M(0x5f5a53,{roughness:.9}),chX,H+.3+chH-.22,-1.2,dg);box(1,.1,1,M(0x5f5a53,{roughness:.9}),chX,H+.3+chH*.55,-1.2,dg);
  for(const cx2 of [-.2,.2])cyl(.09,.09,.3,M(0x8a5a3a),chX+cx2,H+.3+chH-.02,-1.2,dg,8);
  box(1.6,.15,.4,M(0xb9b3a7),1.5,.075,D/2+(wide?2.42:2),dg);
  if(!wide)for(const bx of [-2.6,4.4])if(!(bay&&bx<0))box(bx<0?2.6:1.6,.1,.75,M(0x4a3426,{roughness:1}),bx,.05,D/2+.5,dg);
  if(!bg)mergeDeep(dg);}
 // flowers and bushes (instanced; world position of a local point is cx+face*lx, cz+face*lz)
 const L=(lx,lz)=>[cx+face*lx,cz+face*lz];
 if(!wide){for(const bx of [-2.6,4.4]){if(bay&&bx<0)continue;const [x,z]=L(bx,D/2+.5);flowerAt(x,z,bx<0?11:7,bx<0?2.2:1.3,Math.floor(R(10)*99));}}
 for(const [lx,lz] of [[-W/2-.6,D/2-.4],[W/2+.6,D/2-.4],[-W/2-.6,-D/2+.8]]){if(R(11+lx)<.75){const [x,z]=L(lx,lz);bushAt(x,z,1+R(12)*.5,Math.floor(R(13+lz)*40));}}
 const drv=new THREE.PlaneGeometry(3,6);const dm=mesh(drv,M(R(14)<.3?0x8a8172:0xa9a397,{roughness:.95}),-3.6,.012,D/2+3,g,false);dm.rotation.x=-Math.PI/2;
 const wk=new THREE.PlaneGeometry(1.1,4.3);const wm=mesh(wk,M(0xb9b3a7,{roughness:.95}),1.5,.012,D/2+3.95,g,false);wm.rotation.x=-Math.PI/2;
 {const mp=box(.09,1.1,.09,M(0x5a4636,{roughness:.9}),4.3,.55,D/2+5.5,g),mb=new THREE.Group();mb.position.set(4.3,1.1,D/2+5.5);g.add(mb);{const ms=new THREE.Shape();ms.moveTo(-.12,0);ms.lineTo(.12,0);ms.lineTo(.12,.16);ms.absarc(0,.16,.12,0,Math.PI,false);ms.lineTo(-.12,0);const mg=new THREE.ExtrudeGeometry(ms,{depth:.48,bevelEnabled:true,bevelThickness:.01,bevelSize:.01,bevelSegments:1,curveSegments:8});mg.translate(0,0,-.24);const mm2=M(pk([0x2b2b2b,0x2c4a6a,0x8a2a22,0x2f4a35],15),{metalness:.5,roughness:.4});mesh(mg,mm2,0,0,0,mb);box(.02,.16,.04,M(0xd62828),.135,.24,-.1,mb);box(.02,.05,.1,M(0xd62828),.135,.31,-.06,mb);box(.16,.04,.16,M(0x5a4636),0,-.02,0,mb);}const [mx,mz]=L(4.3,D/2+5.5);addKnock(addCol(mx-.2,mx+.2,mz-.2,mz+.2,1.3),{x:mx,z:mz,meshes:[mp,mb],what:'a mailbox'});}
 {const hc=addCol(cx-W/2-.15,cx+W/2+.15,cz-D/2-.15,cz+D/2+.15,H+.3);hc.top=hip?(x,z)=>H+.3+rise*Math.max(0,Math.min(1-Math.abs(z-cz)/(D/2+.6),1-Math.abs(x-cx)/(W/2+.6))):(x,z)=>H+.3+rise*Math.max(0,1-Math.abs(z-cz)/(D/2+.6));}
 if(wide)PLAT.push({x0:cx+face*.3-4.3,x1:cx+face*.3+4.3,z0:cz+face*pz-1.1,z1:cz+face*pz+1.1,y:.28});
 else PLAT.push({x0:cx+face*1.5-1.8,x1:cx+face*1.5+1.8,z0:cz+face*(D/2+.9)-.9,z1:cz+face*(D/2+.9)+.9,y:.28});
 if(bg){proxy(cx-W/2,cx+W/2,cz-D/2,cz+D/2,H+.3);occupy(cx-6,cx+6,cz-5,cz+5);occupy(cx-5,cx+5,cz+face*4,cz+face*11);}else blockers.push(body,roof);HOUSES.push({x:cx,z:cz,g,merged:!!bg,H,face,bin:L(5.2,D/2+5.4)});
 return g;
}
const NHX=[-40,-24,-8,8,24],NHZ=-41.5,SHX=[-40,-24],SHZ=41.5;
const hcols=[[0xdfe6ea,0x4a4f56,0x7a2e2b],[0xf0e3c8,0x5a4a3c,0x2f4a6a],[0xc9d8cf,0x3d4a44,0x8c6b2a],[0xe9e4db,0x55453a,0x2d5d3c],[0xbfcfdc,0x3c434d,0x6e2f4f],[0xeed9d0,0x584340,0x2a4458],[0xdcd6c3,0x4e4a42,0x7b3d2b],[0xd5dee6,0x3b4048,0x234a3c]];
NHX.forEach((x,i)=>house(x,NHZ,1,...hcols[i]));
SHX.forEach((x,i)=>house(x,SHZ,-1,...hcols[i+5]));

/* ---------- fences, hedges, trees, props ---------- */
function fenceLine(x0,z0,x1,z1,h=1){const len=Math.hypot(x1-x0,z1-z0),n=Math.floor(len/.18),segL=2.7,ns=Math.max(1,Math.round(len/segL));const pg=new THREE.BoxGeometry(.09,h,.04);const im=new THREE.InstancedMesh(pg,M(0xf3f1ea),n);const o=new THREE.Object3D();const ang=Math.atan2(x1-x0,z1-z0);
 const rim=new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.08,1),M(0xf3f1ea),ns);const D={im},R={im:rim};const segs=[...Array(ns)].map(()=>[]);
 for(let i=0;i<n;i++){const t=(i+.5)/n;o.position.set(lerp(x0,x1,t),h/2,lerp(z0,z1,t));o.rotation.set(0,ang+Math.PI/2,0);o.scale.set(1,1,1);o.updateMatrix();im.setMatrixAt(i,o.matrix);segs[Math.min(ns-1,Math.floor(t*ns))].push({d:D,i});}im.castShadow=true;scene.add(im);
 for(let k=0;k<ns;k++){const ta=k/ns,tb=(k+1)/ns,tm=(ta+tb)/2;o.position.set(lerp(x0,x1,tm),h*.7,lerp(z0,z1,tm));o.rotation.set(0,ang,0);o.scale.set(1,1,len/ns);o.updateMatrix();rim.setMatrixAt(k,o.matrix);segs[k].push({d:R,i:k});
  const ax=lerp(x0,x1,ta),az=lerp(z0,z1,ta),bx=lerp(x0,x1,tb),bz=lerp(z0,z1,tb);addKnock(addCol(Math.min(ax,bx)-.08,Math.max(ax,bx)+.08,Math.min(az,bz)-.08,Math.max(az,bz)+.08,h),{x:lerp(x0,x1,tm),z:lerp(z0,z1,tm),inst:segs[k],what:'a picket fence',spread:true});}
 scene.add(rim);}
fenceLine(-46,-47,30,-47);fenceLine(-46,47,-1,47);
for(const x of [-32,-16,0,16])fenceLine(x,-46.9,x,-38);
for(const x of [-32,-16])fenceLine(x,46.9,x,38);
const leafM=new THREE.MeshStandardMaterial({map:TX.leaves,roughness:.95,color:col(0xffffff)});
function hedge(x0,x1,z0,z1){const w=x1-x0,d=z1-z0;const g=new THREE.BoxGeometry(w,1.05,d);scaleUV(g,w/1.5,1);const m=mesh(g,leafM,(x0+x1)/2,.52,(z0+z1)/2);
 for(let i=0;i<Math.max(2,(w*d)/1.2);i++){const r=rand(.35,.55);inst('hb',GEO.ico,leafM,rand(x0+.3,x1-.3),rand(.8,1.05),rand(z0+.2,z1-.2),rand(0,3),rand(0,3),0,r,r,r);}
 HEDGES.push({x0,x1,z0,z1});}
hedge(-23,-19.5,7.5,9.2);hedge(19,25,-14,-12.6);hedge(-35,-27,33.2,34.6);hedge(-14,-12.6,-37,-32.4);hedge(26,29,9,12.5);
{const cg=new THREE.IcosahedronGeometry(1,2),p=cg.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const n=1+.13*Math.sin(v.x*5.1+v.y*2.3)*Math.cos(v.z*4.7-v.x*1.3)+.07*Math.sin(v.y*9.3+v.z*7.1);p.setXYZ(i,v.x*n,v.y*n*.92,v.z*n);cg.attributes.normal.setXYZ(i,v.x,v.y,v.z);}cg.attributes.normal.needsUpdate=true;GEO.canopy=cg;}
const trunkM=M(0x5b4636,{roughness:.95});const TREES=[];
const canopyMs=[0x3f6d2c,0x4c7a33,0x355f26,0x5a8a3c].map(c=>new THREE.MeshStandardMaterial({map:TX.leaves,color:col(c|0x101010),roughness:.95}));
// tree species: leafy (most), pine, birch, and the odd early-autumn one. y0 lifts trees onto the hills.
const pineM=new THREE.MeshStandardMaterial({map:TX.leaves,color:col(0x3e6b46),roughness:.95,flatShading:true}),birchM=M(0xe9e5dc,{roughness:.8}),birchLeafM=new THREE.MeshStandardMaterial({map:TX.leaves,color:col(0xb8d878),roughness:.95});
const autumnMs=[0xd9a441,0xc4682e].map(c=>new THREE.MeshStandardMaterial({map:TX.leaves,color:col(c),roughness:.95}));
function tree(x,z,s=1,collide=true,y0=0){const r=Math.random();
 if(r<.24){inst('ptrunk',GEO.trunk,trunkM,x,y0+1.1*s,z,0,0,0,s*.7,s*.85,s*.7);const tiers=3+(Math.random()<.4?1:0);for(let i=0;i<tiers;i++){const k=(1.15-i*.22)*s;inst('pine',GEO.pine,pineM,x,y0+(2.1+i*1.05)*s,z,0,rand(0,3),0,k*1.5,k*1.25,k*1.5);}}
 else if(r<.36){inst('btrunk',GEO.trunk,birchM,x,y0+1.5*s,z,0,0,0,s*.6,s*1.15,s*.6);for(let i=0;i<3;i++){const q=rand(.9,1.25)*s;inst(y0?'bcanH':'bcan',y0?GEO.ico:GEO.canopy,birchLeafM,x+rand(-.5,.5)*s,y0+(3.3+rand(0,1.2))*s,z+rand(-.5,.5)*s,rand(0,3),rand(0,3),0,q*.85,q*1.1,q*.85);}}
 else{inst('trunk',GEO.trunk,trunkM,x,y0+1.3*s,z,0,0,0,s,s,s);const au=Math.random()<.07,ci=Math.floor(Math.random()*canopyMs.length);
  for(let i=0;i<3;i++){const q=rand(1.25,1.75)*s;inst((au?'au'+(ci%2):'can'+ci)+(y0?'H':''),y0?GEO.ico:GEO.canopy,au?autumnMs[ci%2]:canopyMs[ci],x+rand(-.7,.7)*s,y0+(2.9+rand(0,1.4))*s,z+rand(-.7,.7)*s,rand(0,3),rand(0,3),0,q,q*rand(.8,1),q);}}
 if(collide||(Math.abs(x)<EDGE_X+7&&Math.abs(z)<EDGE_Z+7)){const c=addCol(x-.3*s,x+.3*s,z-.3*s,z+.3*s,4+y0);c.noStand=true;}}
function ctree(x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const tr=mesh(GEO.trunk,trunkM,0,1.3*s,0,g);tr.scale.setScalar(s);
 const cm=pick(canopyMs);for(let i=0;i<4;i++){const r=rand(1.1,1.6)*s;const m=mesh(GEO.canopy,cm,rand(-.7,.7)*s,(2.9+rand(0,1.4))*s,rand(-.7,.7)*s,g);m.scale.set(r,r*rand(.8,1),r);m.rotation.set(rand(0,3),rand(0,3),0);}
 const c=addCol(x-.3*s,x+.3*s,z-.3*s,z+.3*s,4);c.noStand=true;PLAT.push({x0:x-1,x1:x+1,z0:z-1,z1:z+1,y:4.8*s,tree:c});const stump=cyl(.24*s,.27*s,.4*s,trunkM,x,.2*s,z);stump.visible=false;
 TREES.push({g,x,z,s,c,stump,state:'up',t:0,cols:[]});}
[[18,-16],[24,-6],[16,8],[22,16],[-26,-14],[-28,6],[-20,14],[2,-14],[-10,-16],[26,18],[-2,16],[6,14],[-30,-2],[14,-12],[-14,14.5]].forEach(p=>ctree(p[0],p[1],rand(.9,1.25)));
for(const x of [-46,-32,-1,13,30])ctree(x+rand(-.5,.5),-33.2+rand(-.2,.2),rand(.8,1));
for(let x=52;x<64;x+=4)tree(x,rand(32,52),rand(.9,1.2));
// street lamps
const bulbM=new THREE.MeshStandardMaterial({color:col(0xfff3d0),emissive:col(0xffe2a0),emissiveIntensity:0});
const lampLights=[];
[[-20,-30.6],[20,-30.6],[-20,30.6],[3,30.6],[-31,0],[31,0],[40.8,-14],[40.8,14]].forEach((p,i)=>{const pole=mesh(lampPostGeo(),M(0x2d3136,{metalness:.6,roughness:.4}),p[0],0,p[1]);const arm=box(1.2,.08,.08,M(0x2d3136),p[0]+(p[0]>0?-.5:.5)*(Math.abs(p[0])>30?1:0),5.4,p[1]+(Math.abs(p[0])>30?0:(p[1]<0?.5:-.5)));arm.rotation.y=Math.abs(p[0])>30?0:Math.PI/2;const b=sph(.18,bulbM,arm.position.x+(Math.abs(p[0])>30?(p[0]>0?-.5:.5):0),5.25,arm.position.z+(Math.abs(p[0])>30?0:(p[1]<0?.5:-.5)));b.castShadow=false;const hood=mesh(lampHoodGeo(),M(0x2d3136,{metalness:.6,roughness:.4}),b.position.x,5.36,b.position.z);addKnock(addCol(p[0]-.13,p[0]+.13,p[1]-.13,p[1]+.13,5.5),{x:p[0],z:p[1],meshes:[pole,arm,b,hood],what:'a street lamp'});
 if(i%2===0){const l=new THREE.PointLight(0xffd9a0,0,22,1.6);l.position.copy(b.position);l.position.y-=.3;scene.add(l);lampLights.push(l);}});
// bench
function bench(x,z,rot){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);const wood=M(0x7a5232,{roughness:.8}),iron=M(0x222222,{metalness:.6,roughness:.5});
 // cast-iron ends: front leg, seat rail, a curved back and a scrolled armrest, cut as one profile
 const sh=new THREE.Shape();sh.moveTo(.2,0);sh.lineTo(.26,0);sh.quadraticCurveTo(.2,.2,.22,.42);sh.lineTo(.3,.6);sh.quadraticCurveTo(.34,.68,.27,.68);sh.quadraticCurveTo(.2,.66,.18,.6);sh.lineTo(.12,.46);sh.lineTo(-.2,.46);
 sh.quadraticCurveTo(-.3,.6,-.36,.95);sh.lineTo(-.41,.95);sh.quadraticCurveTo(-.36,.6,-.28,.42);sh.lineTo(-.3,0);sh.lineTo(-.24,0);sh.lineTo(-.22,.38);sh.lineTo(.18,.4);sh.quadraticCurveTo(.16,.2,.2,0);
 const eg=new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false,curveSegments:5});eg.translate(0,0,-.025);eg.rotateY(Math.PI/2);for(const sx of [-.82,.82])mesh(eg,iron,sx,0,-.05,g);
 for(let i=0;i<4;i++)roundedBox(1.9,.045,.1,.015,wood,0,.47,-.22+i*.13,g);
 for(let i=0;i<3;i++){const sl=roundedBox(1.9,.1,.035,.012,wood,0,.6+i*.13,-.27-i*.035,g);sl.rotation.x=-.25;}
 cyl(.015,.015,1.64,iron,0,.3,-.05,g,6).rotation.z=Math.PI/2;
 mergeDeep(g);const cw=Math.abs(Math.cos(rot))*.95+Math.abs(Math.sin(rot))*.3,cd=Math.abs(Math.sin(rot))*.95+Math.abs(Math.cos(rot))*.3;addKnock(addCol(x-cw,x+cw,z-cd,z+cd,.5),{x,z,group:g,what:'a bench'});return g;}
bench(9.4,-3,-Math.PI/2);
bench(-31,-10,Math.PI/2);bench(0,-21,0);
// pond
const waterM=new THREE.MeshStandardMaterial({color:col(0x2e5a5c),roughness:.06,metalness:.15,transparent:true,opacity:.9,bumpMap:TX.water,bumpScale:.06,envMapIntensity:1.3});
{const g=new THREE.CircleGeometry(1,72);const w=mesh(g,waterM,POND.x,.04,POND.z,scene,false);w.rotation.x=-Math.PI/2;w.scale.set(POND.rx,POND.rz,1);TX.water.repeat.set(3,3);
 const bank=new THREE.RingGeometry(.98,1.09,72);const b=mesh(bank,M(0x6d5b43,{roughness:1}),POND.x,.03,POND.z,scene,false);b.rotation.x=-Math.PI/2;b.scale.set(POND.rx,POND.rz,1);
 for(let i=0;i<46;i++){const a=rand(0,Math.PI*2),k=rand(1.0,1.12);if(Math.cos(a)<-.85&&Math.abs(Math.sin(a))<.3)continue;const x=POND.x+Math.cos(a)*POND.rx*k,z=POND.z+Math.sin(a)*POND.rz*k;
  if(Math.random()<.5){const r=rand(.15,.4);inst('rock',GEO.rock,M(0x8b8a82,{roughness:.9}),x,.05,z,rand(0,3),rand(0,3),0,r,r*.6,r);}else{for(let j=0;j<3;j++){const h=rand(.8,1.5);inst('reed',GEO.reed,M(0x5f7a3a),x+rand(-.2,.2),h/2,z+rand(-.2,.2),rand(-.08,.08),0,rand(-.08,.08),1,h,1);}inst('tail',GEO.tail,M(0x5b3a22),x,1.1,z);}}
 for(let i=0;i<10;i++){const a=rand(0,6.28),k=rand(.3,.85);const lp=mesh(new THREE.CircleGeometry(rand(.25,.4),12,.4,5.5),M(0x4f7d35,{roughness:.7}),POND.x+Math.cos(a)*POND.rx*k,.05,POND.z+Math.sin(a)*POND.rz*k,scene,false);lp.rotation.x=-Math.PI/2;}
}
// nest
{const n=mesh(new THREE.TorusGeometry(.5,.2,10,24),M(0x8a6a3e,{roughness:1}),NEST.x,.15,NEST.z);n.rotation.x=-Math.PI/2;n.scale.z=.6;
 for(let i=0;i<30;i++)inst('straw',GEO.box,M(0xffffff,{roughness:1}),NEST.x+rand(-.6,.6),rand(.14,.24),NEST.z+rand(-.6,.6),rand(-.3,.3),rand(0,3),rand(-.3,.3),.4,.02,.03,pick([0xc9a96a,0xa58450,0xd8bd7f]));
 const inner=mesh(new THREE.CircleGeometry(.45,20),M(0x6d5434,{roughness:1}),NEST.x,.06,NEST.z,scene,false);inner.rotation.x=-Math.PI/2;}
// skate ledge + birdbath + playground-ish
box(4,.45,.6,M(0xa7a39a),15,.225,13.5);addCol(13,17,13.2,13.8,.45);
{const bb=cyl(.12,.18,.8,M(0xb8b2a6),-28.5,.4,-35.4);cyl(.4,.25,.12,M(0xb8b2a6),-28.5,.84,-35.4);addCol(-28.8,-28.2,-35.7,-35.1,.92);}
// Whitaker porch: two chairs and a side table
function porchChair(x,z,rot=0,y=.28){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;scene.add(g);const w=M(0xf4f2ec);box(.6,.06,.55,w,0,.42,0,g);box(.6,.6,.06,w,0,.72,-.27,g);for(const a of [[-.27,-.24],[.27,-.24],[-.27,.24],[.27,.24]])box(.05,.42,.05,w,a[0],.21,a[1],g);}
porchChair(-23.6,-36.7);porchChair(-21.3,-36.7);box(.4,.04,.4,M(0xf4f2ec),-20.8,.83,-36.4);box(.05,.55,.05,M(0xf4f2ec),-20.8,.55,-36.4);
// Gary's porch table
box(.45,.04,.45,M(0x6b4a2b),26.7,.82,-36.9);addCol(26.47,26.93,-37.13,-36.67,.84);addCol(-21.0,-20.6,-36.6,-36.2,.85);box(.05,.54,.05,M(0x6b4a2b),26.7,.55,-36.9);


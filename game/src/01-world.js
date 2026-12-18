/* ---------- world layout ---------- */
const RX=36,RZ=26,RW=7;
const POND={x:-6,z:-.6,rx:10,rz:6.5};/* the old town pond is gone: POND now names a calm stretch of the river (ducks, the rowboat, Lord Ribbington) */
// north Westhaven (pass 4): Lake Westhaven, the old garden center's pond, the nature trail, building plots
const LAKE={x:-100,z:-266,rx:34,rz:15},GPOND={x:25,z:-168,rx:10,rz:6};const WATERS=[LAKE,GPOND];
const TRAIL=[[-4,-124.5],[-4.5,-140],[-5,-170],[-5.5,-200],[-7,-225],[-14,-236],[-30,-241],[-48,-244],[-62,-246],[-79.5,-247]];{const a0=Math.atan2((-247+266)/22,(-79.5+100)/41);for(let i=1;i<=44;i++){const a=a0+i/44*Math.PI*2;TRAIL.push([-100+Math.cos(a)*41,-266+Math.sin(a)*22]);}}/* (12-11) the lake moved 40 m north for Lakeview Drive; (12-12) and 60 m more for Heron Court. The trail leaves the north road east of it */
function onTrail(x,z,m=1.6){for(let i=0;i<TRAIL.length-1;i++){const [ax,az]=TRAIL[i],[bx,bz]=TRAIL[i+1];const dx=bx-ax,dz=bz-az,L=dx*dx+dz*dz;const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/L));if(Math.hypot(x-ax-dx*t,z-az-dz*t)<m)return true;}return false;}
const PLX=[[-176,-145,-236,-176],[-161.5,-158.5,-176,-124],[6,44,-178,-124],[54,96,-158,-124],[104,174,-190,-123],[-66,-50,-278,-260]];
const NEST={x:-25,z:16.5};/* on the south bank inside the ring, clear of the river */
const STORE={x0:8,x1:30,z0:37,z1:51};
const CL=[];const blockers=[];
function addCol(x0,x1,z0,z1,h=10){const c={x0,x1,z0,z1,h};CL.push(c);return c;}
function addKnock(c,info){c.knock=info;c.h0=c.h;c.noStand=true;return c;}
const inRect=(x,z,hx,hz)=>Math.abs(x)<hx&&Math.abs(z)<hz;
function inPond(x,z,m=1){for(const P of WATERS){const a=(x-P.x)/P.rx,b=(z-P.z)/P.rz;if(a*a+b*b<m)return true;}return rvIn(x,z,m);}
function onRing(x,z){return inRect(x,z,RX+RW/2,RZ+RW/2)&&!inRect(x,z,RX-RW/2,RZ-RW/2);}
/* ---------- greater Westhaven road network ---------- */
const OX=150,OZ=120,EDGE_X=OX+26,EDGE_Z=OZ+156,EDGE_N=OZ+76;/* (12-12) the south edge moved out 130 m for Southgate */ // the north edge sits further out (lake, trail, mall)
/* the east annex: farmland past the old east wall (dairy, boat launch, trailer park, cemetery). anxOut(x,z,m): how far outside town-or-annex grown by m */
const ANX={x0:EDGE_X,x1:264,z0:-110,z1:EDGE_Z};
const DAIRY_DZ=120;/* (12-12) Holloway Dairy moved 100 m south (the town took its old ground) */
/* NWX: the north-west reaches further north than the rest of the edge (12-11: Lake Westhaven and the commune moved up for Lakeview Drive) */
const NWX={x0:-EDGE_X,x1:0,z0:-300,z1:-EDGE_N};const edgeN=x=>x<NWX.x1?-NWX.z0:EDGE_N;
/* (12-12) the gravel pit: cut into the hills east of the annex, off the south side of the highway (29zx). Flat inside, hills round it */
const PIT={x0:271,x1:322,z0:-114,z1:-44,gate:[292,304]};
function inPit(x,z,m=0){return x>PIT.x0-m&&x<PIT.x1+m&&z>PIT.z0-m&&z<PIT.z1+m;}
/* (12-13) Westhaven Beach: the river valley just west of town, opened up; sand on the north bank (29zy) */
const BCH={x0:-264,x1:-EDGE_X,z0:-56,z1:24};
function inBch(x,z,m=0){return x>BCH.x0-m&&x<BCH.x1+m&&z>BCH.z0-m&&z<BCH.z1+m;}
/* (12-13) Westhaven Hills Country Club: past the south edge at the end of Club Road, a drive out through the hills (29zz).
   CC is the club's ground (beyond the town's 800 m ground mesh; 29zz lays its own). CCRD is the road, from the x -60 street at z 240
   to the club gate, sampled every ~2 m along a curve; ccRoadQ(x,z) gives the nearest point on it (null well away from it). */
const CC={x0:-230,x1:190,z0:496,z1:860,gx:-30};
function inCC(x,z,m=0){return x>CC.x0-m&&x<CC.x1+m&&z>CC.z0-m&&z<CC.z1+m;}
const CCRD={hw:3.5,pts:[],len:0};
{const C=[[-60,236],[-60,292],[-47,330],[-4,357],[24,394],[16,436],[-18,468],[-30,494],[-30,506]];
 const cv=new THREE.CatmullRomCurve3(C.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');CCRD.len=cv.getLength();const n=Math.ceil(CCRD.len/2);
 for(let i=0;i<=n;i++){const p=cv.getPointAt(i/n);CCRD.pts.push([p.x,p.z]);}}
function ccRoadQ(x,z){if(z<150||z>CC.z0+60)return null;const P=CCRD.pts;let best=1e18,bx=0,bz=0,bi=0;
 for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],cx=P[i+1][0],cz=P[i+1][1];const lo=Math.min(az,cz),hi=Math.max(az,cz),gz=z<lo?lo-z:z>hi?z-hi:0;if(gz*gz>best)continue;
  const dx=cx-ax,dz=cz-az,l2=dx*dx+dz*dz;let t=l2>0?((x-ax)*dx+(z-az)*dz)/l2:0;t=t<0?0:t>1?1:t;const qx=ax+dx*t,qz=az+dz*t,d=(x-qx)*(x-qx)+(z-qz)*(z-qz);if(d<best){best=d;bx=qx;bz=qz;bi=i;}}
 return {d:Math.sqrt(best),x:bx,z:bz,i:bi};}
function ccRoadD(x,z){const q=ccRoadQ(x,z);return q?q.d:1e9;}
/* the goose and cars past the south edge: on the club's ground, or within a few metres of Club Road (13 calls this) */
/* (12-18) Highland Hill: a neighbourhood built from the player's own aerial photo, east of Club Road (29zzc). HH is its
   ground; HHRD is High St, the spur from Club Road to the loop's south-west corner. Pixels of the photo map to the world
   as x = HH.ox + px*HH.s, z = HH.oz + py*HH.s (north up, as in town). */
const HH={x0:42,x1:250,z0:284,z1:486,ox:45,oz:278,s:.29};
function inHH(x,z,m=0){return x>HH.x0-m&&x<HH.x1+m&&z>HH.z0-m&&z<HH.z1+m;}
const HHRD={hw:3.4,pts:[]};
{let best=1e9,q=null;for(const p of CCRD.pts){const d=Math.hypot(p[0]-6,p[1]-446);if(d<best){best=d;q=p;}}
 const J=[HH.ox+90*HH.s,HH.oz+640*HH.s],C=[[q[0],q[1]],[q[0]+14,q[1]+5],[J[0]-26,J[1]+3],[J[0]-8,J[1]+1],J];
 const cv=new THREE.CatmullRomCurve3(C.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');const n=Math.ceil(cv.getLength()/2);
 for(let i=0;i<=n;i++){const p=cv.getPointAt(i/n);HHRD.pts.push([p.x,p.z]);}}
function hhRoadD(x,z){if(z<420||z>500||x<-40||x>90)return 1e9;let best=1e18;const P=HHRD.pts;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],dx=P[i+1][0]-ax,dz=P[i+1][1]-az,l2=dx*dx+dz*dz;let t=l2>0?((x-ax)*dx+(z-az)*dz)/l2:0;t=t<0?0:t>1?1:t;const qx=ax+dx*t-x,qz=az+dz*t-z,d=qx*qx+qz*qz;if(d<best)best=d;}return Math.sqrt(best);}
function hhRoadQ(x,z){let best=1e18,bx=0,bz=0;const P=HHRD.pts;for(let i=0;i<P.length-1;i++){const ax=P[i][0],az=P[i][1],dx=P[i+1][0]-ax,dz=P[i+1][1]-az,l2=dx*dx+dz*dz;let t=l2>0?((x-ax)*dx+(z-az)*dz)/l2:0;t=t<0?0:t>1?1:t;const qx=ax+dx*t,qz=az+dz*t,d=(qx-x)**2+(qz-z)**2;if(d<best){best=d;bx=qx;bz=qz;}}return {d:Math.sqrt(best),x:bx,z:bz};}
function ccZone(x,z){return z>EDGE_Z-2&&(inCC(x,z,1)||ccRoadD(x,z)<CCRD.hw+14||inHH(x,z,1)||hhRoadD(x,z)<HHRD.hw+14);}
function ccClamp(p){if(inHH(p.x,p.z,.5)){p.x=Math.min(Math.max(p.x,HH.x0),HH.x1);p.z=Math.min(Math.max(p.z,HH.z0),HH.z1);return;}
 {const h=hhRoadD(p.x,p.z);if(h<1e8&&h<ccRoadD(p.x,p.z)){const q=hhRoadQ(p.x,p.z),lim=HHRD.hw+3;if(q.d>lim){const k=lim/q.d;p.x=q.x+(p.x-q.x)*k;p.z=q.z+(p.z-q.z)*k;}return;}}
 if(inCC(p.x,p.z,.5)&&p.z>CC.z0+.4){p.x=Math.min(Math.max(p.x,CC.x0),CC.x1);p.z=Math.min(p.z,CC.z1);return;}
 const q=ccRoadQ(p.x,p.z);if(!q)return;const lim=CCRD.hw+3;if(q.d>lim){const k=lim/q.d;p.x=q.x+(p.x-q.x)*k;p.z=q.z+(p.z-q.z)*k;}}
function inAnx(x,z,m=0){return x>ANX.x0-m&&x<ANX.x1+m&&z>ANX.z0-m&&z<ANX.z1+m;}
function anxOut(x,z,m){const t=Math.max(Math.abs(x)-(EDGE_X+m),z<0?-z-(EDGE_N+m):z-(EDGE_Z+m),0),a=Math.max(x-(ANX.x1+m),ANX.x0-m-x,z-(ANX.z1+m),ANX.z0-m-z,0),n=Math.max(x-(NWX.x1+m),NWX.x0-m-x,z-(NWX.z1+m),NWX.z0-m-z,0),q=Math.max(x-(PIT.x1+2),PIT.x0-2-x,z-(PIT.z1+2),PIT.z0-2-z,0)+Math.max(0,m-14),b=Math.max(x-(BCH.x1+2),BCH.x0-2-x,z-(BCH.z1+2),BCH.z0-2-z,0)+Math.max(0,m-14),c=Math.max(x-(CC.x1+2),CC.x0-2-x,z-(CC.z1+2),CC.z0-2-z,0)+Math.max(0,m-14),r=Math.max(0,ccRoadD(x,z)-(CCRD.hw+5))*1.7+Math.max(0,m-14),h=Math.max(x-(HH.x1+2),HH.x0-2-x,z-(HH.z1+2),HH.z0-2-z,0)+Math.max(0,m-14),hr=Math.max(0,hhRoadD(x,z)-(HHRD.hw+5))*1.7+Math.max(0,m-14);return Math.min(t,a,n,q,b,c,r,h,hr);}
/* the two highways out of town: the north road (z -120) carries on east to East Haven and west to Calder City. Past |x|>HWY.x1 you load into the other place (29ze) */
const HWY={z:-OZ,x1:330};
function onHwy(x,z,m=0){const ax=Math.abs(x);return Math.abs(z-HWY.z)<3.5+m&&ax>OX+3.5&&ax<HWY.x1+80;}
/* (12-12) Southgate (south of the outer road) and the east side (Holloway's old ground): SZ1/SZ2 are the two new east-west streets, EX1 the east street, EXM the middle one, EXZ the cross street */
const SZ1=180,SZ2=240,EX1=252,EXM=204,EXZ=128;
const RSEG=[['h',-OZ,-OX,OX],['h',OZ,-OX,OX],['v',-OX,-OZ,SZ2],['v',OX,-OZ,SZ2],['h',-26,36,OX],['h',-26,-OX,-36],['h',26,-OX,-36],['v',36,-OZ,-26],['v',-60,26,SZ2],['h',-70,36,OX],['v',90,-OZ,SZ2],['h',75,-60,EX1],['v',0,75,SZ2],['h',-150,-145,-14],['v',-145,-150,-OZ],['v',-14,-200,-OZ],['h',-200,-129,-14],['v',-129,-200,-150],
 ['h',SZ1,-OX,EX1],['h',SZ2,-OX,OX],['v',EX1,75,SZ1],['v',EXM,75,SZ1],['h',EXZ,OX,EX1]];/* (12-11) Lakeview Drive: a loop north of the north road, where the lake used to come down to *//* v0: the cut-through north from the z75 road (walkthrough request) */
const RRECT=RSEG.map(s=>s[0]==='h'?{x0:s[2]-RW/2,x1:s[3]+RW/2,z0:s[1]-RW/2,z1:s[1]+RW/2}:{x0:s[1]-RW/2,x1:s[1]+RW/2,z0:s[2]-RW/2,z1:s[3]+RW/2});
/* ---------- the river: runs west to east through the middle of town. A dam at DAMX holds the mill pond upstream (higher water);
   below it the river is lower. The channel is cut into the flat town; roads cross on bridges (BRIDGES), paved ground keeps its level.
   rvH(x,z): ground height from the channel (0 on dry land, negative in the riverbed), read from a precomputed grid.
   rvIn: deep enough to swim. WL(x): water surface height. wY(x,z): water surface wherever you are (river, lake, garden pond). ---------- */
const DAMX=-105,RV_UP=-.25,RV_DN=-1;
function rivZ(x){return 6*Math.sin(x*.017);}
function WL(x){return x<DAMX?RV_UP:RV_DN;}
const ss_=(a,b,x)=>{let t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t);};
function rvChan(x,z){const w=WL(x),dr=Math.abs(z-rivZ(x));if(dr>=15.5)return 0;return Math.min(0,w-2+(2-w)*ss_(11,15.5,dr));}
const BRIDGES=[];const PAVEC=[];
{const vr=[];for(const s of RSEG)if(s[0]==='v')vr.push({c:s[1],z0:s[2]-RW/2,z1:s[3]+RW/2,w:RW/2+2.4,ring:false});/* wide enough for the street's sidewalks, parapets outside them */
 for(const c of [-RX,RX])vr.push({c,z0:-RZ+RW/2,z1:RZ-RW/2,w:RW/2+2.4,ring:true});
 for(const r of vr){const zc=rivZ(r.c),b0=Math.max(r.z0,zc-16.5),b1=Math.min(r.z1,zc+16.5);if(b1>b0+1)BRIDGES.push({x0:r.c-r.w,x1:r.c+r.w,z0:b0,z1:b1,c:r.c,ring:r.ring});}
 const cut=(x0,x1,z0,z1)=>{for(const b of BRIDGES){if(x1<=b.x0||x0>=b.x1||z1<=b.z0||z0>=b.z1)continue;if(z0<b.z0)cut(x0,x1,z0,b.z0);if(z1>b.z1)cut(x0,x1,b.z1,z1);return;}PAVEC.push({x0,x1,z0,z1});};
 const o=RW/2,A=RX+o,B=RZ+o,a=RX-o,b=RZ-o;
 for(const r of RRECT)cut(r.x0,r.x1,r.z0,r.z1);
 for(const r of [[-A,-a,-b,b],[a,A,-b,b],[-A,A,-B,-b],[-A,A,b,B]])cut(...r);
 for(const r of [[-A-2,A+2,-B-2,-b+2],[-A-2,A+2,b-2,B+2],[-A-2,-a+2,-b+2,b-2],[a-2,A+2,-b+2,b-2]])cut(...r);}
/* the channel, sampled once on a half-metre grid over the band the river can reach */
const RVG={x0:-400,z0:-26,dx:.5,nx:1601,nz:105,h:null};
{const h=new Float32Array(RVG.nx*RVG.nz);for(let j=0;j<RVG.nz;j++)for(let i=0;i<RVG.nx;i++){const x=RVG.x0+i*RVG.dx,z=RVG.z0+j*RVG.dx;let v=rvChan(x,z);
  if(v<0&&Math.abs(x)<EDGE_X+12){let pd=9;for(const r of PAVEC){const ex=Math.max(r.x0-x,0,x-r.x1),ez=Math.max(r.z0-z,0,z-r.z1);if(ex<pd&&ez<pd){const d=Math.hypot(ex,ez);if(d<pd)pd=d;}}v*=ss_(0,3,pd);}
  h[j*RVG.nx+i]=v;}RVG.h=h;}
function rvH(x,z){const fx=(x-RVG.x0)/RVG.dx,fz=(z-RVG.z0)/RVG.dx;if(fz<0||fz>=RVG.nz-1||fx<0||fx>=RVG.nx-1)return 0;const i=fx|0,j=fz|0,u=fx-i,v=fz-j,H=RVG.h,k=j*RVG.nx+i;
 return (H[k]*(1-u)+H[k+1]*u)*(1-v)+(H[k+RVG.nx]*(1-u)+H[k+RVG.nx+1]*u)*v;}
function inBridge(x,z){for(const b of BRIDGES)if(x>b.x0&&x<b.x1&&z>b.z0&&z<b.z1)return b;return null;}
function rvIn(x,z,m=1){if(Math.abs(z-rivZ(x))>16||inBridge(x,z))return false;return rvH(x,z)<WL(x)-.25+(m-1)*2.5;}
/* wet ground: the riverbed and its banks (things built there are cleared away) */
function rvWet(x,z){return Math.abs(z-rivZ(x))<16.2&&!inBridge(x,z)&&rvH(x,z)<-.06;}
function wY(x,z){if(Math.abs(z-rivZ(x))<17&&!inBridge(x,z)&&rvH(x,z)<WL(x)+.05)return WL(x);return .04;}
/* lots cleared for the buildings that moved out of the riverbed */
const RESV=[[-174,-155,-44,-26],[-174,-155,20,33],[154,172,28,46],[154,176,48,78],[154,176,-74,-30],[45,55,-22,-12],[-106,-94,10,21],[-149,-135,124,138],[-115,-101,124,138],[-174,-152,35,48],[153,173,79,97],[-178,-150,-64,-44]];
/* districts are merged into one mesh each (mergeStatic): drop the pieces standing in the riverbed first */
{const _ms=mergeStatic;mergeStatic=function(grp){grp.updateMatrixWorld(true);const b=new THREE.Box3(),kill=[];grp.traverse(o=>{if(!o.isMesh||o.userData.rv)return;b.setFromObject(o);if(b.max.x-b.min.x>50||b.max.z-b.min.z>50)return;if(rvWet((b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2))kill.push(o);});for(const o of kill)o.parent.remove(o);return _ms.apply(this,arguments);};}
/* instanced scenery (trees, bushes, flowers, rocks) in the riverbed or on a cleared lot is hidden when the batches are built */
{const _bi=buildInst;buildInst=function(){if(!RWK.c)rwLay();for(const k in INST){if(k.startsWith('rv_'))continue;const d=INST[k];if(d.im)continue;for(const e of d.list){const el=e.m.elements,x=el[12],y=el[13],z=el[14];if(Math.abs(x)<420&&Math.abs(z)<420&&y<12&&(rvClear(x,z)||onHwy(x,z,6)||(VEGK.test(k)&&(onSide(x,z,.3)||onPaved(x,z,.3)))))e.m=new THREE.Matrix4().makeScale(1e-4,1e-4,1e-4).setPosition(x,-60,z);}}return _bi.apply(this,arguments);};}
/* rvMove(dx,dz,fn): run a block of town-building code, then shift everything it made (scene meshes, colliders, ledges,
   instanced bits, reserved ground) by dx,dz. Used for the buildings that moved out of the riverbed. */
function rvMove(dx,dz,fn){const s0=scene.children.length,c0=CL.length,p0=PLAT.length,o0=OCC.length,oi=inst;
 inst=function(k,g,m,x,y,z,...r){return oi(k,g,m,x+dx,y,z+dz,...r);};try{fn();}finally{inst=oi;}
 for(let i=s0;i<scene.children.length;i++){const o=scene.children[i];o.position.x+=dx;o.position.z+=dz;}
 for(let i=c0;i<CL.length;i++){const c=CL[i];c.x0+=dx;c.x1+=dx;c.z0+=dz;c.z1+=dz;if(c.top){const t=c.top;c.top=(x,z)=>t(x-dx,z-dz);}if(c.knock){c.knock.x+=dx;c.knock.z+=dz;}}
 for(let i=p0;i<PLAT.length;i++){const p=PLAT[i];p.x0+=dx;p.x1+=dx;p.z0+=dz;p.z1+=dz;}
 for(let i=o0;i<OCC.length;i++){const r=OCC[i];r.x0+=dx;r.x1+=dx;r.z0+=dz;r.z1+=dz;}}
/* the river walk: a paved path along both banks, 1 m cells, built in 29p. It is laid out the first time the instanced scenery is built
   (rwLay), so trees and tufts that stand on it are cleared with the rest. RWK.c[side][i]: 1 path, 2 already paved (road, bridge), 0 blocked */
const RWK={c:null,X0:-176,N:352,D:17.6,HW:1.3};
function rwBlock(c,x0,x1,z0,z1){return c.h>.3&&!c.rv&&!c.drowned&&Math.max(c.x1-c.x0,c.z1-c.z0)>1.2&&c.x0<x1&&c.x1>x0&&c.z0<z1&&c.z1>z0;}
function rwLay(){const out={};for(const s of [-1,1]){const a=new Uint8Array(RWK.N);for(let i=0;i<RWK.N;i++){const x=RWK.X0+i+.5,zc=rivZ(x)+s*RWK.D;if(onRoad(x,zc)||inBridge(x,zc)||onWalk(x,zc)){a[i]=2;continue;}/* the ribbon must not lap onto a road it runs beside: stop it short */{const e=RWK.HW+.2;if(onRoad(x,zc-e)||onRoad(x,zc+e)||onSide(x,zc-e)||onSide(x,zc+e)||onSide(x-.5,zc-e)||onSide(x+.5,zc+e)||onSide(x-.5,zc+e)||onSide(x+.5,zc-e)){a[i]=2;continue;}}/* the street's own sidewalk takes over here */let ok=1;if(Math.hypot(x-NEST.x,zc-NEST.z)<5.5)ok=0;else for(const c of CL)if(rwBlock(c,x-.5,x+.5,zc-RWK.HW,zc+RWK.HW)){ok=0;break;}a[i]=ok;}out[s]=a;}RWK.c=out;}
function rwOn(x,z,m=0){if(!RWK.c)return false;const i=Math.floor(x-RWK.X0);if(i<0||i>=RWK.N)return false;const dz=z-rivZ(x),s=dz<0?-1:1;return RWK.c[s][i]===1&&Math.abs(Math.abs(dz)-RWK.D)<RWK.HW+m;}
function rvClear(x,z){if(rvWet(x,z))return true;if(rwOn(x,z,.6))return true;for(const r of RESV)if(x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])return true;return false;}
function onNewRoad(x,z,m=0){for(const r of RRECT)if(x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m)return true;return false;}
const OCC=[];function occupy(x0,x1,z0,z1){OCC.push({x0,x1,z0,z1});}
function occupied(x,z,m=0){for(const r of OCC)if(x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m)return true;return false;}
// the original town block counts as occupied for scenery
occupy(-62,64,-48,54);for(const r of RESV)occupy(...r);

function onRoad(x,z){return onRing(x,z)||onNewRoad(x,z);}
/* sidewalks along the outer streets (RSEG): 2 m wide, right at the curb, both sides, where people walk (29l puts them 4.6 m off the
   centre line). SIDEW is the cell list (built in 02); onSide is a cheap rect test used to clear grass and trees off them. */
const SIDEW=[];{const o=RW/2;for(const s of RSEG){for(const sd of [-1,1]){if(s[0]==='h')SIDEW.push({x0:s[2]-o,x1:s[3]+o,z0:sd<0?s[1]-o-2:s[1]+o,z1:sd<0?s[1]-o:s[1]+o+2,h:true,e:s[1]+sd*o,sd});else SIDEW.push({x0:sd<0?s[1]-o-2:s[1]+o,x1:sd<0?s[1]-o:s[1]+o+2,z0:s[2]-o,z1:s[3]+o,h:false,e:s[1]+sd*o,sd});}}}
function sideCellOk(x,z){return !onRoad(x,z)&&!rvWet(x,z)&&!inRect(x,z,RX+RW/2+2.2,RZ+RW/2+2.2)&&!(typeof inAnx==='function'&&inAnx(x,z));}
function onSide(x,z,m=0){for(const r of SIDEW)if(x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m)return sideCellOk(x,z);return false;}
function onWalk(x,z){return (inRect(x,z,RX+RW/2+2,RZ+RW/2+2)&&!inRect(x,z,RX+RW/2,RZ+RW/2))||(inRect(x,z,RX-RW/2,RZ-RW/2)&&!inRect(x,z,RX-RW/2-2,RZ-RW/2-2));}
function inStore(x,z){return x>STORE.x0+.2&&x<STORE.x1-.2&&z>STORE.z0+.2&&z<STORE.z1-.2;}
/* knolls: gentle grassy mounds on open ground inside town (sites picked where nothing is built). They are part of the
   ground mesh and of groundY; 29z4 lifts ground clutter onto them and fences NPCs and cars off them with sloped colliders. */
const KNOLLS=[[-60,-232,8.5,1.3],[5,-158,7,1],[46,-170,8,1.2],[98,-162,8,1.1]];/* the east knoll (178,-94) became the storage lot */
/* Terrace Row (29z4) is cut into the hills past the north edge: rows [front z, level] climb north from the town edge to `back` */
const TERR={x0:72,x1:98,rows:[[-197,1],[-210,2],[-223,3]],back:-236,stairX:94.5,hx:81};
const terrOut=(x,z)=>Math.hypot(Math.max(TERR.x0-x,x-TERR.x1,0),Math.max(TERR.back-z,0));
function knollH(x,z){let h=0;for(const k of KNOLLS){const dx=x-k[0],dz=z-k[1];if(dx>k[2]||dx<-k[2]||dz>k[2]||dz<-k[2])continue;const d=Math.sqrt(dx*dx+dz*dz)/k[2];if(d<1){const c=Math.cos(d*Math.PI/2);h+=k[3]*c*c;}}return h;}
/* sidewalks are 0.1 m slabs: the ring's (onWalk) and the outer streets' (onSide; cells left out under porches and walls are rare) */
/* FRONTW: the walks in front of buildings (29v), from the face out to the street */
const FRONTW=[];function inFW(x,z){for(const r of FRONTW)if(x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1)return true;return false;}
function onPave(x,z){return onWalk(x,z)||onSide(x,z)||inFW(x,z);}
function groundY(x,z){const kh=knollH(x,z);if(kh>0)return kh+(onPave(x,z)?.1:0);if(Math.abs(z-rivZ(x))<16.5){const t=rvH(x,z);if(t<-.02){if(inBridge(x,z))return onPave(x,z)?.1:0;const w=WL(x);return t<w-.25?w-.34:t;}}if(inPond(x,z,.93))return -.3;if(onPave(x,z))return .1;return 0;}
const HEDGES=[];const PLAT=[];const CH_UP=1.12;/* City Hall's plinth: four .28 m rises, each low enough to walk up */
function colTop(c,x,z){return c.top?c.top(x,z):c.h;}
function surfaceY(x,z,y){let g=groundY(x,z);for(const c of CL){if(c.h<=0||c.noStand)continue;if(x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1){const t=colTop(c,x,z);if(y>=t-.4&&t>g)g=t;}}for(const p of PLAT){if(x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1&&y>=p.y-.4&&p.y>g)g=p.y;}return g;}

// ground
// ground: flat where people play, rolling hills past the edge of town; lawn colour varies in soft patches
function hillH(x,z){const hf=Math.abs(x)>EDGE_X-30?ss_(9,34,Math.abs(z-HWY.z)):1;return hf*hillH0(x,z);}
function hillH0(x,z){const out=anxOut(x,z,14);if(out<=0)return knollH(x,z);if(z<-EDGE_N+4){const t=terrOut(x,z);if(t<12)return _hillH(x,z,out)*ss_(2,12,t);}return _hillH(x,z,out);}
function _hillH(x,z,out){
 const n=.5+.5*Math.sin(x*.021+Math.cos(z*.017)*1.7)*Math.cos(z*.024-x*.008),m=.5+.5*Math.sin(x*.055+z*.031)*Math.sin(z*.06-x*.02);
 return ((1-Math.exp(-out/38))*(9+26*n)+m*Math.min(out,40)*.08)*(.06+.94*ss_(18,75,Math.abs(z-rivZ(x))));}/* the river leaves town through a gap in the hills */
{const N=260,g=new THREE.PlaneGeometry(800,800,N,N);g.rotateX(-Math.PI/2);const p=g.attributes.position,uv=g.attributes.uv,c=new Float32Array(p.count*3);
 /* rows are packed tight across the river so the banks are smooth: 90 of the 260 rows cover z -26..28 */
 const wz=z=>{const t=(z+400)/800*N;return t<85?-400+t/85*374:t<175?-26+(t-85)/90*54:28+(t-175)/85*372;};
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=wz(p.getZ(i));p.setZ(i,z);uv.setXY(i,x/5,-z/5);const rv=rvH(x,z),h=hillH(x,z)+rv;p.setY(i,h);
  const t=.5+.5*Math.sin(x*.045+Math.sin(z*.038)*2.2)*Math.sin(z*.051-x*.019),u=.5+.5*Math.sin(x*.13+z*.11);
  const k=.86+t*.2+u*.05,y=h>0?Math.min(1,h/25):0;c[i*3]=k*(1.02-t*.08)*(1-y*.12);c[i*3+1]=k*(1-y*.04);c[i*3+2]=k*(.9+t*.06)*(1-y*.1);
  if(rv<-.02){const m2=ss_(-.02,-.7,rv),wet=rv<WL(x)?1:0;c[i*3]=lerp(c[i*3],wet?.42:.78,m2);c[i*3+1]=lerp(c[i*3+1],wet?.38:.66,m2);c[i*3+2]=lerp(c[i*3+2],wet?.3:.48,m2);}}/* muddy banks, a dark bed */
 g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({map:TX.grass,roughness:1,vertexColors:true});const gr=mesh(g,m,0,0,0,scene,false);gr.receiveShadow=true;
 // far mountains: big flat-shaded cones, mostly swallowed by fog so they read as silhouettes
 // far mountains: noisy, ridged cones with snow on the tall ones; fog turns them into layered silhouettes
 const mtM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true}),rock=[[.37,.45,.41],[.42,.49,.46],[.47,.52,.5]];
 for(let i=0;i<26;i++){const a=i/26*Math.PI*2+Math.sin(i*7.3)*.1,r=335+Math.sin(i*3.1)*35,ht=38+((i*37)%6)*13;let rad=65+((i*53)%5)*16;if(Math.abs(Math.sin(a)*r-rivZ(Math.cos(a)*r))<110)continue;
  {const cx=Math.cos(a)*r,cz=Math.sin(a)*r,dx=Math.max(0,Math.abs(cx)-(EDGE_X+30)),dz=Math.max(0,cz<0?-cz-(EDGE_N+30):cz-(EDGE_Z+30)),ax=Math.max(0,cx-(ANX.x1+30),ANX.x0-30-cx),az=Math.max(0,cz-(ANX.z1+30),ANX.z0-30-cz);const nx=Math.max(0,cx-(NWX.x1+30),NWX.x0-30-cx),nz=Math.max(0,cz-(NWX.z1+30),NWX.z0-30-cz),px=Math.max(0,cx-(PIT.x1+30),PIT.x0-30-cx),pz=Math.max(0,cz-(PIT.z1+30),PIT.z0-30-cz),bx=Math.max(0,cx-(BCH.x1+30),BCH.x0-30-cx),bz=Math.max(0,cz-(BCH.z1+30),BCH.z0-30-cz),kx=Math.max(0,cx-(CC.x1+30),CC.x0-30-cx),kz=Math.max(0,cz-(CC.z1+30),CC.z0-30-cz),hx=Math.max(0,cx-(HH.x1+30),HH.x0-30-cx),hz=Math.max(0,cz-(HH.z1+30),HH.z0-30-cz);rad=Math.min(rad,Math.min(Math.hypot(hx,hz),Math.hypot(dx,dz),Math.hypot(ax,az),Math.hypot(nx,nz),Math.hypot(px,pz),Math.hypot(bx,bz),Math.hypot(kx,kz),Math.max(0,ccRoadD(cx,cz)-30))/((i%2?1.25:1)*1.42));if(rad<14)continue;}// a mountain's foot never reaches the town or the lake
  const cg=new THREE.ConeGeometry(1,1,14,7).toNonIndexed(),q=cg.attributes.position,cc=new Float32Array(q.count*3),base=rock[i%3];
  for(let j=0;j<q.count;j++){const x=q.getX(j),y=q.getY(j)+.5,z=q.getZ(j),an=Math.atan2(z,x);const n=1+.22*Math.sin(an*3+i)+.12*Math.sin(an*7+i*2)+.08*Math.sin(y*9+an*5);
   const top=Math.pow(1-y,1.15);q.setXYZ(j,Math.cos(an)*Math.hypot(x,z)*n*rad*(i%2?1.25:1),(y*(1+.1*Math.sin(an*4+i)))*ht,Math.sin(an)*Math.hypot(x,z)*n*rad);
   const snow=ht>80&&y>.72?1:0,sh=.92+.16*Math.sin(an*5+y*6);for(let c=0;c<3;c++)cc[j*3+c]=snow?.93:base[c]*sh*(1-top*.05);}
  cg.setAttribute('color',new THREE.BufferAttribute(cc,3));cg.computeVertexNormals();const mt=mesh(cg,mtM,Math.cos(a)*r,-8,Math.sin(a)*r,scene,false);mt.rotation.y=i*1.7;mt.receiveShadow=false;mt.castShadow=false;}}

// roads
const asph=new THREE.MeshStandardMaterial({map:TX.asphalt,roughness:.92,color:col(0xffffff)});
function strip(x0,x1,z0,z1,y,mat,uvs,h){const w=x1-x0,d=z1-z0;let m;if(h){const g=new THREE.BoxGeometry(w,h,d);scaleUV(g,w/uvs,d/uvs);m=mesh(g,mat,(x0+x1)/2,h/2,(z0+z1)/2,scene,false);}else{const g=new THREE.PlaneGeometry(w,d);scaleUV(g,w/uvs,d/uvs);m=mesh(g,mat,(x0+x1)/2,y,(z0+z1)/2,scene,false);m.rotation.x=-Math.PI/2;}return m;}
/* paved ground (asphalt and concrete strips: lots, lanes, paths, the cul-de-sac) is listed in PAVEX, and grass, flowers, bushes and trees
   (the VEGK instanced kinds) are cleared off it when the instanced scenery is built */
const PAVEX=[];const VEGK=/^(tuft|flower|dirt|bush|hb|trunk|btrunk|ptrunk|pine|can|au|bcan)/;
{const _s=strip;strip=function(x0,x1,z0,z1,y,mat,uvs,h){if(mat&&mat.map&&(mat.map===TX.asphalt||mat.map===TX.concrete))PAVEX.push({x0,x1,z0,z1});return _s.apply(this,arguments);};}
function onPaved(x,z,m=0){for(const r of PAVEX)if(x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m)return true;return false;}
{const o=RW/2;strip(-RX-o,RX+o,-RZ-o,-RZ+o,.012,asph,8);strip(-RX-o,RX+o,RZ-o,RZ+o,.012,asph,8);strip(-RX-o,-RX+o,-RZ+o,RZ-o,.012,asph,8);strip(RX-o,RX+o,-RZ+o,RZ-o,.012,asph,8);
 const conc=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xffffff)});
 const A=RX+o,B=RZ+o,a=RX-o,b=RZ-o;
 strip(-A-2,A+2,-B-2,-B,0,conc,2,.1);strip(-A-2,A+2,B,B+2,0,conc,2,.1);strip(-A-2,-A,-B,B,0,conc,2,.1);strip(A,A+2,-B,B,0,conc,2,.1);
 strip(-a,a,-b,-b+2,0,conc,2,.1);strip(-a,a,b-2,b,0,conc,2,.1);strip(-a,-a+2,-b+2,b-2,0,conc,2,.1);strip(a-2,a,-b+2,b-2,0,conc,2,.1);
 // park paths
 const path=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xd8cdb8)});
 strip(10,a-2,-3.9,-2.1,.015,path,2);
 strip(-a+2,NEST.x-1,NEST.z-.9,NEST.z+.9,.015,path,2);
 // lot
 strip(31.5,52,32,52,.012,asph,8);strip(41.5,46,-9,9,.014,conc,2);strip(8,31.5,31.5,37,.014,conc,2);
}
// road markings: the centre and edge lines are painted in 29zv-road-lines; the ring's three mid-block crosswalks stay here
{const wht=M(0xf2f2ee,{roughness:.6}),o=new THREE.Object3D();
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
/* (12-14) front yards: every house() sits HYARD m further back from the street than its lot line (cz), so the lawn runs about 10 m to the sidewalk.
   HOUSES keeps the built centre in z and the lot's in lz; an interior door made at the old front is moved with it (interior(), 18). */
let HYARD=6;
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
/* lots kept for a house built by hand later (the Sampsons, 29u9): house() leaves them empty */
const HSKIP=[[42,228.5]];
function house(cx,cz,face,wallHex,roofHex,doorHex,bg){
 if(HSKIP.some(([x,z])=>x===cx&&z===cz))return new THREE.Group();
 const lz=cz;let yd=HYARD;
 /* back off only as far as the back yard allows: no road, sidewalk, town edge or anything solid behind it */
 const roomy=t=>{for(let q=4;q<=4+t+2.5;q+=1)for(let lx=-6.5;lx<=6.5;lx+=1.3){const x=cx+lx,z=lz-face*q;if(onRoad(x,z)||onWalk(x,z)||onNewRoad(x,z,.5)||z>EDGE_Z-3||z<-edgeN(x)+3)return false;
  if(q>4.6&&CL.some(c=>c.h>.3&&x>c.x0-.3&&x<c.x1+.3&&z>c.z0-.3&&z<c.z1+.3))return false;}return true;};
 while(yd>0&&!roomy(yd))yd--;cz-=face*yd;
 const R=k=>hrand(cx,lz,k),pk=(a,k)=>a[Math.floor(R(k)*a.length)];
 const g=new THREE.Group();g.position.set(cx,0,cz);g.rotation.y=face>0?0:Math.PI;(bg||scene).add(g);
 const era=houseEra(cx,lz),D=8;let W,H,body,roof,pl,beds,cols;
 if(HB[era]){({W,H,body,roof,pl,beds,cols}=HB[era](g,R,pk,bg,doorHex));}else{/* the classic styles (trad), with an era's overrides (HO) */
 const O=HO[era]||{};W=10;const two=O.two!==undefined?!!O.two:R(1)<(O.twoP||.38);H=two?5.9:3.2;const hip=O.hip!==undefined?!!O.hip:R(2)<.35,rise=O.rise||(hip?2.1+R(3)*.7:(two?1.9+R(3)*1.1:2+R(3)*1.5)),wide=O.wide!==undefined?(O.wide===2?R(8)<.6:!!O.wide):R(8)<.4;if(O.door)doorHex=pk(O.door,28);
 const kind=O.kind||(R(4)<.55?'sid':R(4)<.8?'brick':'stucco'),wh=pk(O.wh||HSTYLE[kind],5),map=kind==='sid'?TX.siding:kind==='brick'?TX.brick:TX.concrete,rep=kind==='brick'?2.2:3;
 roofHex=pk(O.roof||HSTYLE.roof,6);const shutC=kind==='sid'&&wh===0xf1eee6?pk([0x2c3a46,0x1f2a36,0x3d5a3a],7):pk(HSTYLE.shut,7);
 const wall=bg?wallMat(wh,map):new THREE.MeshStandardMaterial({color:col(wh),map,roughness:.88});
 const bgeo=new THREE.BoxGeometry(W,H,D);scaleUV(bgeo,W/rep,H/rep);body=mesh(bgeo,wall,0,H/2+.3,0,g);
 box(W+.3,.32,D+.3,M(kind==='brick'?0x6a5a52:0x9d978b),0,.16,0,g);
 const roofM=bg?wallMat(roofHex,TX.roof):new THREE.MeshStandardMaterial({color:col(roofHex),map:TX.roof,roughness:.9});
 if(hip){const cg=new THREE.ConeGeometry(Math.SQRT2,rise,4,1);cg.rotateY(Math.PI/4);roof=mesh(cg,roofM,0,H+.3+rise/2,0,g);roof.scale.set(W/2+.6,1,D/2+.6);}
 else{const sh=new THREE.Shape();sh.moveTo(-D/2-.6,0);sh.lineTo(D/2+.6,0);sh.lineTo(0,rise);sh.lineTo(-D/2-.6,0);const rg=new THREE.ExtrudeGeometry(sh,{depth:W+.8,bevelEnabled:false});scaleUV(rg,.25,.25);roof=mesh(rg,roofM,-(W+.8)/2,H+.3,0,g);roof.rotation.y=Math.PI/2;}
 const chH=rise+1.1,chX=R(9)<.5?-3:3.2;box(.9,chH,.9,M(kind==='brick'?0x7a4a3a:0x8a4b3a),chX,H+.3+chH/2-.3,-1.2,g);
 // ---- the dressing: one of four styles, each with its own windows, door, porch and eaves
 const sty=pk(O.sty||['colonial','victorian','craftsman','cottage'],20),trimHex=O.trim?(wh===0x2f3236?0xf4f2ec:pk(O.trim,21)):kind==='brick'?pk([0xf4f2ec,0xe9e2d0,0xf6efe0],21):pk([0xf4f2ec,0xf6efe0,0xe9e2d0,0xf4f2ec,0x3a3f45],21),trim=M(trimHex);
 const head={colonial:'keystone',victorian:'pediment',craftsman:'flat',cottage:'cornice'}[sty],win={cols:sty==='craftsman'?3:2,rows:sty==='craftsman'?1:2,head,trim};
 const shut=O.shut===0?null:sty==='colonial'||sty==='cottage'||(sty==='victorian'&&R(22)<.5)?shutC:null,boxes=sty==='cottage'||R(23)<.25?pk([0x7a4a2a,0xf4f2ec,0x3d5a3a],24):null;
 const bay=!O.nobay&&!wide&&R(25)<.35,dorm=!O.nodorm&&!two&&!hip&&R(26)<.55;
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
  if(O.vane){const yt=H+.3+rise,vm=M(0x1d1f22,{metalness:.5,roughness:.5});cyl(.03,.03,1.3,vm,-2,yt+.6,0,dg,5);box(.9,.05,.05,vm,-2,yt+1.05,0,dg);box(.05,.05,.6,vm,-2,yt+.85,0,dg);box(.06,.25,.3,vm,-2.32,yt+1.12,0,dg);}/* the weather vane: a farmhouse thing */
  if(!bg)mergeDeep(dg);}
 const rt=hip?hipTop(H+.3,rise,W/2+.6,D/2+.6):gableTop(H+.3,rise,D/2+.6);
 cols=[[-W/2-.15,W/2+.15,-D/2-.15,D/2+.15,H+.3,rt]];pl=wide?[.3-4.3,.3+4.3,pz-1.1,pz+1.1]:[1.5-1.8,1.5+1.8,D/2,D/2+1.8];beds=wide?[]:[[-2.6,11,2.2],[4.4,7,1.3]].filter(b=>!(bay&&b[0]<0));}
 // flowers and bushes (instanced; world position of a local point is cx+face*lx, cz+face*lz)
 const L=(lx,lz)=>[cx+face*lx,cz+face*lz];
 for(const [bx,n,sp] of beds){const [x,z]=L(bx,D/2+.5);flowerAt(x,z,n,sp,Math.floor(R(10)*99));}
 for(const [lx,lz] of [[-W/2-.6,D/2-.4],[W/2+.6,D/2-.4],[-W/2-.6,-D/2+.8]]){if(R(11+lx)<.75){const [x,z]=L(lx,lz);bushAt(x,z,1+R(12)*.5,Math.floor(R(13+lz)*40));}}
 const drv=new THREE.PlaneGeometry(3,6+yd);const dm=mesh(drv,M(R(14)<.3?0x8a8172:0xa9a397,{roughness:.95}),-3.6,.012,D/2+3+yd/2,g,false);dm.rotation.x=-Math.PI/2;
 const wk=new THREE.PlaneGeometry(1.1,4.3+yd);const wm=mesh(wk,M(0xb9b3a7,{roughness:.95}),1.5,.012,D/2+3.95+yd/2,g,false);wm.rotation.x=-Math.PI/2;
 let mzL=D/2+5.5+yd;/* the mailbox stands at the curb, not in the road (some lots sit closer to it) */while(mzL>D/2+1.2){const [a,b]=L(4.3,mzL);if(!(onRing(a,b)||onNewRoad(a,b,.7)||onRing(a+.7,b)||onRing(a-.7,b)||onRing(a,b+.7)||onRing(a,b-.7)))break;mzL-=.25;}
 {const mp=box(.09,1.1,.09,M(0x5a4636,{roughness:.9}),4.3,.55,mzL,g),mb=new THREE.Group();mb.position.set(4.3,1.1,mzL);g.add(mb);{const ms=new THREE.Shape();ms.moveTo(-.12,0);ms.lineTo(.12,0);ms.lineTo(.12,.16);ms.absarc(0,.16,.12,0,Math.PI,false);ms.lineTo(-.12,0);const mg=new THREE.ExtrudeGeometry(ms,{depth:.48,bevelEnabled:true,bevelThickness:.01,bevelSize:.01,bevelSegments:1,curveSegments:8});mg.translate(0,0,-.24);const mm2=M(pk([0x2b2b2b,0x2c4a6a,0x8a2a22,0x2f4a35],15),{metalness:.5,roughness:.4});mesh(mg,mm2,0,0,0,mb);box(.02,.16,.04,M(0xd62828),.135,.24,-.1,mb);box(.02,.05,.1,M(0xd62828),.135,.31,-.06,mb);box(.16,.04,.16,M(0x5a4636),0,-.02,0,mb);}const [mx,mz]=L(4.3,mzL);addKnock(addCol(mx-.2,mx+.2,mz-.2,mz+.2,1.3),{x:mx,z:mz,meshes:[mp,mb],what:'a mailbox'});}
 const wr=(a,b,c,d)=>{const x0=cx+face*a,x1=cx+face*b,z0=cz+face*c,z1=cz+face*d;return [Math.min(x0,x1),Math.max(x0,x1),Math.min(z0,z1),Math.max(z0,z1)];};
 for(const [a,b,c,d,h,tf] of cols){const r=wr(a,b,c,d);const hc=addCol(r[0],r[1],r[2],r[3],h);hc.top=(x,z)=>tf((x-cx)*face,(z-cz)*face);}
 {const r=wr(pl[0],pl[1],pl[2],pl[3]);PLAT.push({x0:r[0],x1:r[1],z0:r[2],z1:r[3],y:.28});}
 if(bg){proxy(cx-W/2,cx+W/2,cz-D/2,cz+D/2,H+.3);occupy(cx-6,cx+6,cz-5,cz+5);occupy(cx-5,cx+5,cz+face*4,cz+face*(11+yd));}else blockers.push(body,roof);HOUSES.push({x:cx,z:cz,lz,yd,g,merged:!!bg,H,face,era,bin:L(5.2,D/2+5.4+yd)});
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
/* back-yard fences: far enough back to take in the pools (03 puts them 10.5 m behind the house), with room to walk round them */
fenceLine(-46,-56,30,-56);fenceLine(-46,55.6,-1,55.6);
for(const x of [-32,-16,0,16])fenceLine(x,-55.9,x,-38);
for(const x of [-32,-16])fenceLine(x,55.5,x,38);
const leafM=new THREE.MeshStandardMaterial({map:TX.leaves,roughness:.95,color:col(0xffffff)});
function hedge(x0,x1,z0,z1){const w=x1-x0,d=z1-z0;const g=new THREE.BoxGeometry(w,1.05,d);scaleUV(g,w/1.5,1);const m=mesh(g,leafM,(x0+x1)/2,.52,(z0+z1)/2);
 for(let i=0;i<Math.max(2,(w*d)/1.2);i++){const r=rand(.35,.55);inst('hb',GEO.ico,leafM,rand(x0+.3,x1-.3),rand(.8,1.05),rand(z0+.2,z1-.2),rand(0,3),rand(0,3),0,r,r,r);}
 HEDGES.push({x0,x1,z0,z1,m});}
hedge(-23,-19.5,7.5,9.2);/* (the riverbank box hedge at x19–25 is gone: it ran through the round shrubs) */hedge(-35,-27,33.2,34.6);hedge(-14,-12.6,-37,-32.4);hedge(26,29,9,12.5);
{const cg=new THREE.IcosahedronGeometry(1,2),p=cg.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const n=1+.13*Math.sin(v.x*5.1+v.y*2.3)*Math.cos(v.z*4.7-v.x*1.3)+.07*Math.sin(v.y*9.3+v.z*7.1);p.setXYZ(i,v.x*n,v.y*n*.92,v.z*n);cg.attributes.normal.setXYZ(i,v.x,v.y,v.z);}cg.attributes.normal.needsUpdate=true;GEO.canopy=cg;}
const trunkM=M(0x5b4636,{roughness:.95});const TREES=[];
const canopyMs=[0x3f6d2c,0x4c7a33,0x355f26,0x5a8a3c].map(c=>new THREE.MeshStandardMaterial({map:TX.leaves,color:col(c|0x101010),roughness:.95}));
// tree species: leafy (most), pine, birch, and the odd early-autumn one. y0 lifts trees onto the hills.
const pineM=new THREE.MeshStandardMaterial({map:TX.leaves,color:col(0x3e6b46),roughness:.95,flatShading:true}),birchM=M(0xe9e5dc,{roughness:.8}),birchLeafM=new THREE.MeshStandardMaterial({map:TX.leaves,color:col(0xb8d878),roughness:.95});
const autumnMs=[0xd9a441,0xc4682e].map(c=>new THREE.MeshStandardMaterial({map:TX.leaves,color:col(c),roughness:.95}));
const ITREES=[];
function tree(x,z,s=1,collide=true,y0=0){const r=Math.random(),H=[],I=(...a)=>H.push(inst(...a));
 if(r<.24){I('ptrunk',GEO.trunk,trunkM,x,y0+1.1*s,z,0,0,0,s*.7,s*.85,s*.7);const tiers=3+(Math.random()<.4?1:0);for(let i=0;i<tiers;i++){const k=(1.15-i*.22)*s;I('pine',GEO.pine,pineM,x,y0+(2.1+i*1.05)*s,z,0,rand(0,3),0,k*1.5,k*1.25,k*1.5);}}
 else if(r<.36){I('btrunk',GEO.trunk,birchM,x,y0+1.5*s,z,0,0,0,s*.6,s*1.15,s*.6);for(let i=0;i<3;i++){const q=rand(.9,1.25)*s;I(y0?'bcanH':'bcan',y0?GEO.ico:GEO.canopy,birchLeafM,x+rand(-.5,.5)*s,y0+(3.3+rand(0,1.2))*s,z+rand(-.5,.5)*s,rand(0,3),rand(0,3),0,q*.85,q*1.1,q*.85);}}
 else{I('trunk',GEO.trunk,trunkM,x,y0+1.3*s,z,0,0,0,s,s,s);const au=Math.random()<.07,ci=Math.floor(Math.random()*canopyMs.length);
  for(let i=0;i<3;i++){const q=rand(1.25,1.75)*s;I((au?'au'+(ci%2):'can'+ci)+(y0?'H':''),y0?GEO.ico:GEO.canopy,au?autumnMs[ci%2]:canopyMs[ci],x+rand(-.7,.7)*s,y0+(2.9+rand(0,1.4))*s,z+rand(-.7,.7)*s,rand(0,3),rand(0,3),0,q,q*rand(.8,1),q);}}
 let c=null;if(collide||(Math.abs(x)<EDGE_X+7&&Math.abs(z)<EDGE_Z+7)){c=addCol(x-.3*s,x+.3*s,z-.3*s,z+.3*s,4+y0);c.noStand=true;}
 /* instanced, but still a tree: the chainsaw turns it into a real one when it starts cutting (itreeLive, 09) */
 ITREES.push({x,z,s,y0,h:H,c,inst:true,state:'up'});}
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
/* ring lamps stand at the curb edge of the sidewalk, arms out over the road */
[[-20,-29.85],[20,-29.85],[-20,29.85],[3,29.85],[-32.15,0],[32.15,0],[39.85,-14],[39.85,14]].forEach((p,i)=>{const ax=Math.abs(p[0])>30?(Math.abs(p[0])<RX?Math.sign(p[0]):-Math.sign(p[0]))*.5:0;const pole=mesh(lampPostGeo(),M(0x2d3136,{metalness:.6,roughness:.4}),p[0],0,p[1]);const arm=box(1.2,.08,.08,M(0x2d3136),p[0]+ax,5.4,p[1]+(Math.abs(p[0])>30?0:(p[1]<0?.5:-.5)));arm.rotation.y=Math.abs(p[0])>30?0:Math.PI/2;const b=sph(.18,bulbM,arm.position.x+ax,5.25,arm.position.z+(Math.abs(p[0])>30?0:(p[1]<0?.5:-.5)));b.castShadow=false;const hood=mesh(lampHoodGeo(),M(0x2d3136,{metalness:.6,roughness:.4}),b.position.x,5.36,b.position.z);addKnock(addCol(p[0]-.13,p[0]+.13,p[1]-.13,p[1]+.13,5.5),{x:p[0],z:p[1],meshes:[pole,arm,b,hood],what:'a street lamp'});
 if(i%2===0){const l=new THREE.PointLight(0xffd9a0,0,22,1.6);l.position.copy(b.position);l.position.y-=.3;scene.add(l);lampLights.push(l);}});
// bench
function bench(x,z,rot){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);const wood=M(0x7a5232,{roughness:.8}),iron=M(0x222222,{metalness:.6,roughness:.5});
 // cast-iron ends: front leg, seat rail, a curved back and a scrolled armrest, cut as one profile
 const sh=new THREE.Shape();sh.moveTo(.2,0);sh.lineTo(.26,0);sh.quadraticCurveTo(.2,.2,.22,.42);sh.lineTo(.3,.6);sh.quadraticCurveTo(.34,.68,.27,.68);sh.quadraticCurveTo(.2,.66,.18,.6);sh.lineTo(.12,.46);sh.lineTo(-.2,.46);
 sh.quadraticCurveTo(-.3,.6,-.36,.95);sh.lineTo(-.41,.95);sh.quadraticCurveTo(-.36,.6,-.28,.42);sh.lineTo(-.3,0);sh.lineTo(-.24,0);sh.lineTo(-.22,.38);sh.lineTo(.18,.4);sh.quadraticCurveTo(.16,.2,.2,0);
 const eg=new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false,curveSegments:5});eg.translate(0,0,-.025);eg.rotateY(-Math.PI/2);/* -π/2: the curved back post has to land behind the seat, under the back slats */for(const sx of [-.82,.82])mesh(eg,iron,sx,0,-.05,g);
 for(let i=0;i<4;i++)roundedBox(1.9,.045,.1,.015,wood,0,.47,-.22+i*.13,g);
 for(let i=0;i<3;i++){const sl=roundedBox(1.9,.1,.035,.012,wood,0,.6+i*.13,-.27-i*.035,g);sl.rotation.x=-.25;}
 cyl(.015,.015,1.64,iron,0,.3,-.05,g,6).rotation.z=Math.PI/2;
 mergeDeep(g);const cw=Math.abs(Math.cos(rot))*.95+Math.abs(Math.sin(rot))*.3,cd=Math.abs(Math.sin(rot))*.95+Math.abs(Math.cos(rot))*.3;addKnock(addCol(x-cw,x+cw,z-cd,z+cd,.5),{x,z,group:g,what:'a bench'});return g;}
bench(9.4,-18.7,0);
bench(0,-21,0);
// pond
const waterM=new THREE.MeshStandardMaterial({color:col(0x2e5a5c),roughness:.06,metalness:.15,transparent:true,opacity:.9,bumpMap:TX.water,bumpScale:.06,envMapIntensity:1.3});
/* ---------- the river: water, the dam and its powerhouse, bridges, reeds. Everything here is tagged rv so the clearing pass
   (29o-river.js) leaves it alone; the clearing pass removes whatever else was built on what is now the riverbed. ---------- */
const RVKEEP=new Set();function rvKeep(o){o.userData.rv=1;return o;}
TX.water.repeat.set(3,3);
{const rib=(xa,xb,y,hw)=>{const n=Math.ceil((xb-xa)/2),P=[],U=[],I=[];for(let i=0;i<=n;i++){const x=xa+(xb-xa)*i/n,zc=rivZ(x);for(const s of [-1,1]){const z=zc+s*hw;P.push(x,y,z);U.push(x/12,z/12);}}
  for(let i=0;i<n;i++){const k=i*2;I.push(k,k+1,k+2,k+1,k+3,k+2);}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const m=rvKeep(mesh(g,waterM,0,0,0,scene,false));m.receiveShadow=true;return m;};
 rib(-400,DAMX-1.4,RV_UP,15.2);rib(DAMX+1.4,400,RV_DN,15.2);
 const conc=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xc9c4b8)}),dark=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0x9a958a)});
 const iron=M(0x3a3f45,{metalness:.6,roughness:.45}),K=o=>rvKeep(o);
 /* the dam: a concrete wall with a lowered spillway in the middle, a walkway across the top, buttresses on the downstream face */
 const zc=rivZ(DAMX),Z0=zc-16,Z1=zc+16,sp0=zc-6,sp1=zc+6;
 for(const [za,zb] of [[Z0,sp0],[sp1,Z1]]){K(box(3,3.55,zb-za,conc,DAMX,-1.625,(za+zb)/2));}
 K(box(3,3.05,sp1-sp0,dark,DAMX,-1.875,(sp0+sp1)/2));/* the spillway crest sits just under the mill pond, so water pours over */
 K(box(3.4,.16,Z1-Z0,conc,DAMX,.07,(Z0+Z1)/2));/* walkway slab, nearly flush with the banks (and short of the road) */
 for(let z=Z0+1;z<Z1;z+=1.6){for(const sx of [-1,1])K(box(.07,.9,.07,iron,DAMX+sx*1.6,.6,z));}
 for(const sx of [-1,1]){K(box(.06,.06,Z1-Z0,iron,DAMX+sx*1.6,1.03,(Z0+Z1)/2));K(box(.05,.05,Z1-Z0,iron,DAMX+sx*1.6,.6,(Z0+Z1)/2));
  const c=addCol(DAMX+sx*1.6-.12,DAMX+sx*1.6+.12,Z0,Z1,1.1);c.rv=1;}
 {const c=addCol(DAMX-1.5,DAMX+1.5,Z0,Z1,.15);c.rv=1;}
 for(let z=Z0+3;z<Z1-2;z+=5)K(box(1.4,3.1,1,conc,DAMX+2.2,-1.9,z));
 /* the falls: a sheet of water over the spillway, white water below */
 {const sh=new THREE.PlaneGeometry(sp1-sp0,1.35,1,4);const pp=sh.attributes.position;for(let i=0;i<pp.count;i++){const v=(pp.getY(i)+.675)/1.35;pp.setXYZ(i,pp.getX(i),0,0);
   pp.setY(i,-1+.75*v);pp.setZ(i,(1-v)*(1-v)*1.1);}sh.computeVertexNormals();
  const fm=new THREE.MeshStandardMaterial({color:col(0xcfe3e6),roughness:.2,transparent:true,opacity:.78,side:THREE.DoubleSide,bumpMap:TX.water,bumpScale:.05});
  const f=K(mesh(sh,fm,DAMX+1.5,0,(sp0+sp1)/2,scene,false));f.rotation.y=Math.PI/2;RVKEEP.add(f);
  const foamM=new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.55,depthWrite:false});
  for(let i=0;i<26;i++){const r=rand(.6,1.6),m=K(mesh(new THREE.CircleGeometry(r,10),foamM,DAMX+rand(2.4,8),RV_DN+.03+i*.0008,rand(sp0-1,sp1+1),scene,false));m.rotation.x=-Math.PI/2;m.userData.foam=rand(0,6);RVKEEP.add(m);}}
 /* the powerhouse, brick, on the south bank below the dam */
 {const bm=new THREE.MeshStandardMaterial({map:TX.brick,color:col(0xb0705c),roughness:.9});const x0=-103.5,x1=-95.5,z0=12.5,z1=19.5;
  K(box(x1-x0,5.2,z1-z0,bm,(x0+x1)/2,2.6,(z0+z1)/2));K(box(x1-x0+.5,.3,z1-z0+.5,dark,(x0+x1)/2,5.35,(z0+z1)/2));
  for(const x of [-101.5,-99.5,-97.5]){K(box(1.1,2.2,.08,sharedWin,x,3.1,z0-.03));K(box(1.3,.18,.12,dark,x,4.3,z0-.05));}
  K(box(.08,2.4,1.3,M(0x3a4a3a),x1+.03,1.2,16));const c=addCol(x0,x1,z0,z1,5.5);c.rv=1;
  const st=signTex('WESTHAVEN MILL · POWER 1911','#2f3a33','#e8e0c8',1024,110,'700 54px Georgia, serif');const sg=K(mesh(new THREE.PlaneGeometry(6,.64),new THREE.MeshStandardMaterial({map:st,roughness:.6}),(x0+x1)/2,4.75,z0-.05,scene,false));sg.rotation.y=Math.PI;
  K(cyl(.5,.6,4,dark,-102.2,7.2,18.2));}
 /* bridges: a concrete deck where each road crosses, parapets with a steel rail, two piers in the water */
 for(const B of BRIDGES){const L=B.z1-B.z0,cz=(B.z0+B.z1)/2,cx=(B.x0+B.x1)/2,w=B.x1-B.x0;
  K(box(w,.7,L,conc,cx,-.36,cz));K(box(w-1,.5,L,dark,cx,-.95,cz));
  for(const t of [1/3,2/3]){const z=B.z0+L*t,bed=rvH(cx,z);K(box(w-2,Math.max(.4,-.9-bed+.3),1.3,dark,cx,(bed-1.2)/2-.2,z));}
  for(const sx of [-1,1]){const x=sx<0?B.x0+.17:B.x1-.17;K(box(.34,.9,L,conc,x,.45,cz));K(box(.44,.08,L+.1,conc,x,.94,cz));
   for(let z=B.z0+.6;z<B.z1;z+=1.7)K(box(.05,.4,.05,iron,x,1.15,z));K(box(.06,.06,L,iron,x,1.36,cz));
   const c=addCol(x-.2,x+.2,B.z0,B.z1,1.45);c.rv=1;}
  if(B.ring)for(const sx of [-1,1])for(const t of [.25,.75]){const x=sx<0?B.x0+.6:B.x1-.6;const z=B.z0+L*t;K(cyl(.07,.09,4.2,iron,x,2.1+.9,z,scene,8));const l=K(sph(.22,bulbM,x,5.2,z,scene,10,8));}}
 /* reeds and stones along both banks, lily pads on the mill pond (instanced under rv_ keys so the clearing pass keeps them) */
 const rockM=M(0x8b8a82,{roughness:.9}),reedM=M(0x5f7a3a);
 for(let x=-398;x<398;x+=rand(1.2,3.2)){if(Math.abs(x-DAMX)<5)continue;for(const s of [-1,1]){if(Math.random()<.35)continue;const dr=rand(12.9,14.2),z=rivZ(x)+s*dr;if(inBridge(x,z)||onRoad(x,z))continue;const y=rvH(x,z),w=WL(x);
  if(Math.random()<.3){const r=rand(.15,.45);inst('rv_rock',GEO.rock,rockM,x,Math.max(y,w-.1),z,rand(0,3),rand(0,3),0,r,r*.6,r);}else for(let j=0;j<3;j++){const h=rand(.8,1.6);inst('rv_reed',GEO.reed,reedM,x+rand(-.3,.3),w+h/2-.25,z+rand(-.3,.3),rand(-.1,.1),0,rand(-.1,.1),1,h,1);}}}
 for(let i=0;i<60;i++){const x=rand(-170,DAMX-4),z=rivZ(x)+rand(-11,11);if(inBridge(x,z))continue;const lp=K(mesh(new THREE.CircleGeometry(rand(.25,.45),12,.4,5.5),M(0x4f7d35,{roughness:.7}),x,RV_UP+.015,z,scene,false));lp.rotation.x=-Math.PI/2;lp.rotation.z=rand(0,6);}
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


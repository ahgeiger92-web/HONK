/* ---------- backyard pools and garages ----------
   Some houses get a pool out back (swim in it: it counts as water, cools menace, cleans you) and some get a garage
   beside them (walk or drive in to hide; police lose you faster). Spots are picked where there's room. */
const POOLS=[],GARAGES=[],POOLGATES=[];
{const free=(x0,x1,z0,z1,self)=>!CL.some(c=>c.h>0&&c.x1>x0-.4&&c.x0<x1+.4&&c.z1>z0-.4&&c.z0<z1+.4)&&!HOUSES.some(h=>h!==self&&Math.abs(h.x-(x0+x1)/2)<9&&Math.abs(h.z-(z0+z1)/2)<8)&&![[x0,z0],[x1,z0],[x0,z1],[x1,z1],[(x0+x1)/2,(z0+z1)/2]].some(([x,z])=>onRoad(x,z)||onNewRoad(x,z,1.5)||inPond(x,z,1.3))&&Math.abs(x0)<EDGE_X&&z0>-edgeN(x0)&&z1<EDGE_Z;
 const tileT=ctex(128,128,(g,w,h)=>{g.fillStyle='#3fb6d8';g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;for(let i=0;i<=w;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke();}g.strokeStyle='rgba(255,255,255,.25)';for(let i=0;i<6;i++){g.beginPath();g.moveTo(Math.random()*w,Math.random()*h);g.bezierCurveTo(Math.random()*w,Math.random()*h,Math.random()*w,Math.random()*h,Math.random()*w,Math.random()*h);g.stroke();}},true);
 tileT.repeat.set(2,1);const poolM=new THREE.MeshStandardMaterial({map:tileT,roughness:.08,metalness:.1,transparent:true,opacity:.92,emissive:col(0x0a3a4a),emissiveIntensity:.4});const fenceM=M(0x1d1f22,{metalness:.5,roughness:.5}),rimM=M(0xe8e3d8,{roughness:.8}),garM=M(0xd8d2c6,{roughness:.9}),doorM=M(0x5a5f66,{metalness:.3,roughness:.6});
 let np=0,ng=0;HOUSES.forEach((h,i)=>{const fz=h.face||1;
  /* pool behind the house (12-11): only some houses (POOLAT), close to the back wall, inside a barrier built the way pool codes ask
     (IRC Appendix G / ISPSC 305 style): a free-standing fence all the way round, 1.3 m tall (code: 1.22 m minimum), vertical
     pickets 9.5 cm apart (a 10 cm ball can't pass), under 5 cm off the deck, rails only on the pool side so it can't be climbed, and a self-closing,
     self-latching gate that swings out, away from the water, with the latch up high. A concrete deck round the water. */
  if(POOLAT.some(([x,z])=>Math.abs(h.x-x)<.5&&Math.abs(h.z-z)<.5)){const w=7,d=3.6,dk=1.5,b0=4.6,cx=h.x+(i%2?1:-1),bz=b0+dk+d/2,cz=h.z-fz*bz,fw=w/2+dk,fd=d/2+dk;
   if(free(cx-fw,cx+fw,cz-fd,cz+fd,h)){np++;const g=new THREE.Group();scene.add(g);
    const deck=mesh(new THREE.PlaneGeometry(fw*2,fd*2),new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xe4dfd2)}),cx,.03,cz,g,false);deck.rotation.x=-Math.PI/2;deck.receiveShadow=true;
    const wt=mesh(new THREE.PlaneGeometry(w,d),poolM,cx,.05,cz,g,false);wt.rotation.x=-Math.PI/2;for(const [bw,bd,bx,bz2] of [[w+.8,.4,0,d/2+.2],[w+.8,.4,0,-d/2-.2],[.4,d,w/2+.2,0],[.4,d,-w/2-.2,0]])box(bw,.1,bd,rimM,cx+bx,.08,cz+bz2,g);
    for(const sx of [-.25,.25])cyl(.025,.025,1,M(0xc0c4c8,{metalness:.8}),cx+w/2-.6+sx,.5,cz+fz*(d/2+.15),g,6);
    const fl=mesh(new THREE.TorusGeometry(.42,.13,8,18),M(pick([0xff6f91,0xffd23f,0x6fd3ff])),cx-1.4,.12,cz+.3,g,false);fl.rotation.x=-Math.PI/2;
    /* the barrier: four runs of pickets; the gate is in the run nearest the house, toward the back door */
    const H=1.3,fx0=cx-fw,fx1=cx+fw,zn=cz+fz*fd,zf=cz-fz*fd,gx=cx+fw-1.6,gw=1.05;const runs=[[fx0,zf,fx1,zf],[fx0,zf,fx0,zn],[fx1,zf,fx1,zn],[fx0,zn,gx-gw/2,zn],[gx+gw/2,zn,fx1,zn]];
    let n=0;for(const [ax,az,bx2,bz2] of runs)n+=Math.ceil(Math.hypot(bx2-ax,bz2-az)/.115)+1;const pk=new THREE.InstancedMesh(new THREE.BoxGeometry(.02,H-.04,.02),fenceM,n),o=new THREE.Object3D();let k=0;
    for(const [ax,az,bx2,bz2] of runs){const L=Math.hypot(bx2-ax,bz2-az),m=Math.ceil(L/.115);for(let q=0;q<=m;q++){o.position.set(ax+(bx2-ax)*q/m,.04+(H-.04)/2,az+(bz2-az)*q/m);o.updateMatrix();pk.setMatrixAt(k++,o.matrix);}
     const mx=(ax+bx2)/2,mz=(az+bz2)/2,ins=Math.abs(az-bz2)<.01?(az===zn?-fz:fz)*.04:0,insx=Math.abs(ax-bx2)<.01?(ax<cx?.04:-.04):0;/* rails on the pool side */
     for(const y of [.1,H-.06]){const r=box(Math.abs(bx2-ax)+.03||.03,.04,Math.abs(bz2-az)+.03||.03,fenceM,mx+insx,y,mz+ins,g);}
     addCol(Math.min(ax,bx2)-.05,Math.max(ax,bx2)+.05,Math.min(az,bz2)-.05,Math.max(az,bz2)+.05,H).noStand=true;}
    pk.count=k;pk.castShadow=true;g.add(pk);
    for(const [x,z] of [[fx0,zf],[fx1,zf],[fx0,zn],[fx1,zn],[gx-gw/2,zn],[gx+gw/2,zn]])box(.06,H+.06,.06,fenceM,x,(H+.06)/2,z,g);
    /* the gate: hinged on the west post, swings out toward the house; a spring hinge and a magnetic latch on a post 1.45 m up */
    const gp=new THREE.Group();gp.position.set(gx-gw/2,0,zn);g.add(gp);const gate=new THREE.Group();gp.add(gate);
    for(let q=1;q<10;q++)box(.022,H-.1,.022,fenceM,q*gw/10,.06+(H-.1)/2,0,gate);for(const y of [.1,H-.06])box(gw,.04,.03,fenceM,gw/2,y,-fz*.03,gate);box(.04,.08,.06,M(0x8a8f96,{metalness:.7}),.02,.6,0,gate);
    box(.05,.3,.05,fenceM,gx+gw/2,H+.15,zn,g);box(.08,.08,.08,M(0x111111),gx+gw/2-.05,H+.22,zn-fz*.05,g);
    {const t=signTex('POOL · KEEP GATE CLOSED','#ffffff','#1d3a6a',1024,170,'900 82px Arial');const sg=mesh(new THREE.PlaneGeometry(.9,.15),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide}),cx-1.5,H*.7,zn+fz*.03,g,false);}
    POOLGATES.push({g:gate,x:gx,z:zn,a:0,fz});
    POOLS.push({x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,cx,cz,fx0,fx1,fz0:Math.min(zn,zf),fz1:Math.max(zn,zf)});occupy(fx0-1,fx1+1,cz-fd-1,cz+fd+1);}}
  // garage beside the house, door facing the street
  if(ng<10){for(const side of [1,-1]){const cx=h.x+side*8.2,cz=h.z+fz*.5,w=4.2,d=6.6;if(!free(cx-w/2,cx+w/2,cz-d/2,cz+d/2,h))continue;ng++;const g=new THREE.Group();scene.add(g);const H=2.9;
    // walls: back and sides; the street side is a roll-up door that's open
    const back=cz-fz*d/2;box(w,H,.2,garM,cx,H/2,back,g);addCol(cx-w/2,cx+w/2,Math.min(back,back-fz*.2),Math.max(back,back-fz*.2),H);
    for(const sx of [-1,1]){box(.2,H,d,garM,cx+sx*w/2,H/2,cz,g);addCol(cx+sx*w/2-.1,cx+sx*w/2+.1,cz-d/2,cz+d/2,H);}
    box(w+.3,.18,d+.3,M(0x5a4a44),cx,H+.09,cz,g);box(w-.3,.55,.08,doorM,cx,H-.3,cz+fz*d/2,g);box(w,.05,d,M(0x8a8478),cx,.02,cz,g);
    GARAGES.push({x0:cx-w/2+.2,x1:cx+w/2-.2,z0:cz-d/2+.2,z1:cz+d/2-.2,cx,cz,face:fz});occupy(cx-w/2-1,cx+w/2+1,cz-d/2-1,cz+d/2+4);break;}}});}
function inPool(x,z){for(const p of POOLS)if(x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1)return p;return null;}
function inGarage(x,z){for(const g of GARAGES)if(x>g.x0&&x<g.x1&&z>g.z0&&z<g.z1)return g;return null;}
// ground cover: tall grass, wildflower patches, loose bushes, dirt patches; hill forests. All instanced.
{const inCL=(x,z,m)=>CL.some(c=>c.h>0&&x>c.x0-m&&x<c.x1+m&&z>c.z0-m&&z<c.z1+m);const nearHouse=(x,z)=>HOUSES.some(h=>Math.abs(h.x-x)<7.5&&Math.abs(h.z-z)<12);
 const ok=(x,z)=>!onNewRoad(x,z,1.5)&&!onRoad(x,z)&&!onWalk(x,z)&&!inPond(x,z,1.25)&&!inCL(x,z,.6)&&!nearHouse(x,z)&&!(x>STORE.x0-1.5&&x<STORE.x1+1.5&&z>STORE.z0-1.5&&z<STORE.z1+1.5)&&!(x>93&&x<149&&z>77&&z<119)&&!(x>-64&&x<-42&&z>-24&&z<-10)&&!(x>-68&&x<-36&&z>-89&&z<-63)&&!(x>63&&x<85&&z>62&&z<71.5)&&![...POOLS,...GARAGES].some(q=>x>q.x0-1.2&&x<q.x1+1.2&&z>q.z0-1.2&&z<q.z1+1.2)&&!PLX.some(r=>x>r[0]&&x<r[1]&&z>r[2]&&z<r[3])&&!onTrail(x,z,1.4);
 const tg=[0x6f9e45,0x7fae4e,0x5d8a3a,0x8fb85a,0x77a24a];let n=0;
 for(let i=0;i<14000&&n<3500;i++){const x=rand(-EDGE_X+2,EDGE_X-2),z=rand(NWX.z0+2,EDGE_Z-2);if(z<-edgeN(x)+2||!ok(x,z))continue;n++;const c=tg[n%tg.length];
  for(let k=0;k<5;k++){const s=rand(.018,.032),h=rand(.28,.6),lx=rand(-.5,.5),lz=rand(-.5,.5);inst('tuft',GEO.tuft,tuftM,x+rand(-.12,.12),h/2,z+rand(-.12,.12),lx*.5,rand(0,3),lz*.5,s,h,s,c);}}
 let p=0;for(let i=0;i<900&&p<70;i++){const x=rand(-EDGE_X+4,EDGE_X-4),z=rand(NWX.z0+4,EDGE_Z-4);if(z<-edgeN(x)+4||!ok(x,z)||!ok(x+1.5,z)||!ok(x-1.5,z))continue;p++;flowerAt(x,z,14+Math.floor(rand(0,14)),rand(2,3.5),p*7);}
 let b=0;for(let i=0;i<1500&&b<140;i++){const x=rand(-EDGE_X+3,EDGE_X-3),z=rand(NWX.z0+3,EDGE_Z-3);if(z<-edgeN(x)+3||!ok(x,z))continue;b++;bushAt(x,z,rand(.8,1.4),b);}
 const dirtG=new THREE.CircleGeometry(1,10);dirtG.rotateX(-Math.PI/2);const dirtM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,map:TX.concrete});let d=0;
 for(let i=0;i<800&&d<60;i++){const x=rand(-EDGE_X+3,EDGE_X-3),z=rand(NWX.z0+3,EDGE_Z-3);if(z<-edgeN(x)+3||!ok(x,z))continue;d++;const r=rand(.8,2.2);inst('dirt',dirtG,dirtM,x,.008+d*.0001,z,0,rand(0,6),0,r,1,r*rand(.6,1),[0x8a7a5a,0x7a6a4a,0x9a8a68][d%3]);}
 // forests on the hills
 let t=0;for(let i=0;i<4000&&t<900;i++){const x=rand(-390,390),z=rand(-390,390),h=hillH(x,z);if(h<1.2||Math.hypot(x,z)>395)continue;t++;tree(x,z,rand(1.2,2.3),false,h-.2);}}
/* the beach's north bank is sand: no trees, reeds or stones on it (they were placed before it was opened, so the seed is untouched) */
for(const k in INST){const d=INST[k];if(d.im)continue;d.list=d.list.filter(e=>{const x=e.m.elements[12],z=e.m.elements[14];return !(inBch(x,z,1.5)&&z<rivZ(x)-9)&&!(z>238&&ccRoadD(x,z)<CCRD.hw+5)&&!inHH(x,z,1.5)&&!(hhRoadD(x,z)<HHRD.hw+5);});}
buildInst();for(const k in INST)delete INST[k];
/* ---------- vehicles ---------- */
/* Cars are built from named parts so they can come apart (see carDamage / partOff in the physics section).
   Real parts (bumpers, mirrors, wheels, grille, lights, tailgate) are meshes. Hood, trunk and doors are "virtual":
   they're painted onto the body and only become meshes when they come off, so intact cars cost no extra draw calls. */
// box with rounded edges: segment rows are packed toward the edges, then pushed onto a radius-r rounding
function roundBox(w,h,d,r,seg){const [sx,sy,sz]=seg,ge=new THREE.BoxGeometry(w,h,d,sx,sy,sz),p=ge.attributes.position,hw=[w/2,h/2,d/2],v=[0,0,0];
 for(let i=0;i<p.count;i++){v[0]=p.getX(i);v[1]=p.getY(i);v[2]=p.getZ(i);const inner=[0,0,0];
  for(let a=0;a<3;a++){const u=v[a]/hw[a];v[a]=Math.sign(u)*(1-Math.pow(1-Math.abs(u),2.2))*hw[a];const lim=Math.max(0,hw[a]-r);inner[a]=clamp(v[a],-lim,lim);}
  const dx=v[0]-inner[0],dy=v[1]-inner[1],dz=v[2]-inner[2],l=Math.hypot(dx,dy,dz);if(l>1e-6){const k=Math.min(r,hw[0],hw[1],hw[2])/l;p.setXYZ(i,inner[0]+dx*k,inner[1]+dy*k,inner[2]+dz*k);}}
 ge.computeVertexNormals();return ge;}
const CARMAT={};function carMats(){if(!CARMAT.bump){CARMAT.bump=M(0x1c1c1e,{roughness:.55});CARMAT.hole=M(0x24221f,{roughness:.95});CARMAT.engine=M(0x3d3d3d,{roughness:.55,metalness:.5});CARMAT.crack=M(0x434c55,{roughness:.9,metalness:0});}return CARMAT;}
function makeCar(type,hex){if(type==='moto'||type==='moped'||type==='bike')return makeBike(type,hex);
 const g=new THREE.Group();const paint=M(hex,{roughness:.3,metalness:.55});const glass=M(0x16222b,{roughness:.05,metalness:.7});const dark=M(0x161616,{roughness:.85});const chrome=M(0xd0d0d0,{metalness:.9,roughness:.25});const CM=carMats();
 let L=4.5,Wd=1.85,lowH=.68,lowY=.6;const wheels=[],parts=[],glassM=[];let body,cabF,cabB;
 if(type==='suv'){L=4.8;lowH=.85;lowY=.72;}else if(type==='sports'){L=4.3;lowH=.5;lowY=.48;Wd=1.92;}else if(type==='limo'){L=7.4;lowH=.66;lowY=.58;}else if(type==='pickup'){L=5.3;lowH=.8;lowY=.7;}else if(type==='van'){L=5.6;Wd=2;}else if(type==='bus'){L=9.5;Wd=2.45;}
 const big=type==='van'||type==='bus',bus=type==='bus',top=lowY+lowH/2;
 // part(name, kind, hp, local x/z centre, local x/z half-footprint, make(), extra)
 const part=(n,k,hp,x,z,hx,hz,make,o)=>{const p=Object.assign({n,k,hp,hp0:hp,x,z,hx,hz,make,off:false},o||{});if(k!=='virt'&&make){p.m=make();p.pos0=p.m.position.clone();p.rot0=p.m.rotation.clone();}parts.push(p);return p;};
 const deco=new THREE.Group();g.add(deco);
 if(big){const H=bus?2.4:2.1,Y=bus?1.55:1.4;body=mesh(roundBox(Wd,H,L,.16,[6,6,16]),paint,0,Y,0,g);glassM.push(mesh(roundBox(Wd+.02,.6,L*.92,.05,[3,3,8]),glass,0,bus?2.1:1.9,bus?.1:-.3,g),box(Wd*.9,.9,.06,glass,0,bus?2.1:1.95,L/2+.01,g));if(bus){box(Wd+.03,.1,L,dark,0,1.3,0,g);const st=box(.05,.4,.6,M(0xc0392b),-Wd/2-.04,1.6,L/2-1.2,g);}else{box(Wd+.02,.25,L*.5,M(0xd35400),0,1.1,-.6,g);}
  cabF=L/2;cabB=-L/2;
  if(!bus)for(const s of [-1,1])part(s>0?'doorL':'doorR','virt',22,s*Wd/2,L/2-1.05,.08,.5,()=>box(.06,1.3,1,paint,s*(Wd/2+.02),1.2,L/2-1.05,g),{hole:()=>box(.04,1.2,.9,CM.hole,s*(Wd/2+.006),1.2,L/2-1.05,g)});
  for(const s of [-1,1])part('mirror'+s,'panel',8,s*(Wd/2+.12),L/2-.35,.12,.08,()=>box(.12,.22,.1,dark,s*(Wd/2+.1),1.75,L/2-.35,g));}
 else{body=mesh(roundBox(Wd,lowH,L,.13,[6,4,16]),paint,0,lowY,0,g);box(Wd-.06,.1,L-.2,dark,0,lowY-lowH/2+.03,0,deco);
  if(type==='pickup'){glassM.push(mesh(roundBox(Wd-.1,.62,1.9,.08,[4,4,6]),glass,0,top+.3,.6,g));box(Wd-.06,.06,1.8,paint,0,top+.63,.6,g);cabF=1.55;cabB=-.35;
   part('tailgate','panel',18,0,-L/2+.04,Wd/2,.08,()=>box(Wd,.4,.08,paint,0,top+.2,-L/2+.04,g),{up:1});for(const s of [-1,1])box(.08,.4,2.3,paint,s*(Wd/2-.04),top+.2,-1.25,g);}
  else{const cl=type==='suv'?3.1:type==='sports'?1.8:type==='limo'?4.6:2.4,cz=type==='suv'?-.4:type==='sports'?-.45:type==='limo'?-.5:-.25,gh=type==='suv'?.68:type==='sports'?.4:.55;glassM.push(mesh(roundBox(Wd-.14,gh,cl,.09,[4,4,8]),glass,0,top+gh/2,cz,g));mesh(roundBox(Wd-.16,.07,cl-.25,.03,[3,1,4]),paint,0,top+gh+.02,cz,g);cabF=cz+cl/2;cabB=cz-cl/2;}
  const hl=L/2-cabF-.08,hz=(cabF+L/2)/2;
  part('hood','virt',24,0,hz,Wd/2,hl/2+.05,()=>box(Wd-.04,.05,hl,paint,0,top+.02,hz,g),{up:1,hole:()=>box(Wd-.34,.07,hl-.25,CM.engine,0,top+.01,hz,g)});
  if(type==='sedan'||type==='sports'||type==='limo'){const tl=cabB+L/2-.08,tz=(cabB-L/2)/2;part('trunk','virt',22,0,tz,Wd/2,tl/2+.05,()=>box(Wd-.04,.05,tl,paint,0,top+.02,tz,g),{up:1,hole:()=>box(Wd-.34,.07,tl-.2,CM.hole,0,top+.01,tz,g)});}
  const dl=type==='pickup'?1.3:(cabF-cabB)*.72,dz=type==='pickup'?.75:(cabF+cabB)/2+.1;
  for(const s of [-1,1])part(s>0?'doorL':'doorR','virt',20,s*Wd/2,dz,.08,dl/2,()=>box(.06,lowH-.14,dl,paint,s*(Wd/2+.02),lowY+.03,dz,g),{hole:()=>box(.04,lowH-.18,dl-.1,CM.hole,s*(Wd/2+.006),lowY+.03,dz,g)});
  for(const s of [-1,1])part('mirror'+s,'panel',7,s*(Wd/2+.1),cabF-.2,.12,.06,()=>box(.16,.1,.08,paint,s*(Wd/2+.1),top+.16,cabF-.2,g));}
 const by=big?.42:lowY-lowH/2+.14,bh=big?16:11;
 part('bumperF','panel',bh,0,L/2+.06,Wd/2,.1,()=>box(Wd+.06,.22,.16,CM.bump,0,by,L/2+.07,g));
 part('bumperR','panel',bh,0,-L/2-.06,Wd/2,.1,()=>box(Wd+.06,.22,.16,CM.bump,0,by,-L/2-.07,g));
 {const archM=M(0x0e0e0e,{roughness:.9});for(const s of [-1,1])for(const f of [-1,1]){const a=mesh(new THREE.CircleGeometry(.45,18,0,Math.PI),archM,s*(Wd/2+.004),.36,f*L*.33,deco,false);a.rotation.y=s*Math.PI/2;}mergeKids(deco);}
 for(const s of [-1,1])for(const f of [-1,1]){const wx=s*(Wd/2-.08),wz=f*L*.33;const p=part('wheel'+wheels.length,'wheel',26,wx,wz,.2,.36,()=>{const w=cyl(.36,.36,.26,dark,wx,.36,wz,g,16);w.rotation.z=Math.PI/2;cyl(.2,.2,.27,chrome,0,0,0,w,10);return w;},{wi:wheels.length});wheels.push({m:p.m,lx:wx,lz:wz});}
 const hlM=M(0xffffff,{emi:0xfff6d8,emissiveIntensity:.6}),tlM=M(0x8a0d0d,{emi:0xff2020,emissiveIntensity:.5});
 const fy=bus?.9:(type==='van'?.8:lowY+.1);
 for(const s of [-1,1]){part('head'+s,'light',5,s*(Wd/2-.3),L/2,.18,.08,()=>box(.35,.15,.05,hlM,s*(Wd/2-.3),fy,L/2+.01,g,false),{shard:0xfff6d8});part('tail'+s,'light',5,s*(Wd/2-.25),-L/2,.16,.08,()=>box(.3,.15,.05,tlM,s*(Wd/2-.25),fy,-L/2-.01,g,false),{shard:0xff3030});}
 part('grille','panel',12,0,L/2,Wd*.3,.08,()=>box(Wd*.6,.2,.05,chrome,0,fy-.12,L/2+.02,g,false));
 part('glass','glass',big?22:18,0,(cabF+cabB)/2,Wd/2,(cabF-cabB)/2,null,{ms:glassM,glassMat:glass});
 g.rotation.order='YXZ';const roofY=bus?2.75:type==='van'?2.45:type==='pickup'?top+.66:type==='suv'?top+.74:top+.61;
 return {g,L,W:Wd,wheels,roofY,type,flat:[0,0,0,0],flatN:0,alarmT:0,parts,body};
}
// parked
const PARKED=[];
function parkCar(c){const cs=Math.cos(c.hd),sn=Math.sin(c.hd);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [lx,lz] of [[-c.W/2,-c.L/2],[c.W/2,-c.L/2],[-c.W/2,c.L/2],[c.W/2,c.L/2]]){const x=c.pos.x+lx*cs+lz*sn,z=c.pos.z-lx*sn+lz*cs;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}
 const ax=Math.abs(cs)>.7||Math.abs(sn)>.7;const sh=ax?.15:.45;c.col=addCol(x0+sh,x1-sh,z0+sh,z1-sh,c.roofY-.2);c.plat={x0:x0+sh+.2,x1:x1-sh-.2,z0:z0+sh+.4,z1:z1-sh-.4,y:c.roofY,car:c};PLAT.push(c.plat);}
function unparkCar(c){if(c.col){c.col.h=-1;c.col=null;}if(c.plat){const i=PLAT.indexOf(c.plat);if(i>=0)PLAT.splice(i,1);c.plat=null;}}
[[34.5,36,0x8d99a6,'sedan'],[37.5,36,0x7b1e1e,'suv'],[43.5,36,0x1e2a3a,'sedan'],[37.5,46,0xe3e3df,'pickup'],[46.5,46,0x23402e,'suv'],[-43.6,-34.5,0x4a6b8a,'sedan'],[20.4,-34.5,0x222222,'suv']].forEach(p=>{const c=makeCar(p[3],p[2]);const rot=p[1]<40&&p[1]>0?0:Math.PI;c.g.position.set(p[0],0,p[1]);c.g.rotation.y=p[1]<0?0:rot;scene.add(c.g);c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});const hd=c.g.rotation.y;PARKED.push(Object.assign(c,{pos:V(p[0],0,p[1]),parked:true,v:0,hd,name:'Car alarm',h:1.6,sayCD:0,bubbleT:0,lines:{},dir:{x:Math.sin(hd),z:Math.cos(hd)}}));parkCar(c);});
/* ---------- two-wheelers & more parked vehicles ---------- */
function makeBike(type,hex){const g=new THREE.Group();g.rotation.order='YXZ';const paint=M(hex,{roughness:.3,metalness:.55}),dark=M(0x161616,{roughness:.8}),chrome=M(0xd0d0d0,{metalness:.9,roughness:.25});const wheels=[];
 const moto=type==='moto',moped=type==='moped';const wr=moto?.34:moped?.25:.34,wt=moto?.13:moped?.1:.04,L=moto?2.1:moped?1.7:1.75,W=moto?.8:moped?.7:.55;
 for(const f of [-1,1]){const w=cyl(wr,wr,wt,dark,0,wr,f*L*.36,g,18);w.rotation.z=Math.PI/2;wheels.push({m:w,lx:0,lz:f*L*.36});if(type==='bike'){const t=mesh(new THREE.TorusGeometry(wr-.02,.025,6,20),chrome,0,wr,f*L*.36,g);t.rotation.y=Math.PI/2;}}
 if(moto){const tk=box(.34,.26,.6,paint,0,.92,.25,g);tk.rotation.x=-.12;box(.3,.12,.7,dark,0,.86,-.3,g);box(.26,.36,.5,M(0x3a3a3a,{metalness:.6}),0,.55,0,g);const fk=box(.06,.7,.06,chrome,0,.68,.78,g);fk.rotation.x=.35;box(.7,.05,.05,chrome,0,1.08,.62,g);sph(.1,M(0xffffff,{emi:0xfff6d8,emissiveIntensity:.6}),0,.95,.9,g,10,8);box(.3,.14,.5,paint,0,.62,-.75,g);cyl(.05,.05,.7,chrome,.2,.42,-.45,g,8).rotation.x=Math.PI/2;}
 else if(moped){box(.5,.5,.6,paint,0,.55,-.35,g);box(.32,.1,.55,dark,0,.84,-.35,g);const sh=box(.5,.75,.1,paint,0,.72,.45,g);sh.rotation.x=-.2;box(.3,.1,.5,paint,0,.32,.1,g);box(.6,.05,.05,chrome,0,1.12,.48,g);sph(.08,M(0xffffff,{emi:0xfff6d8,emissiveIntensity:.6}),0,1.02,.56,g,10,8);box(.34,.22,.32,M(0x2a2a2a),0,.62,-.85,g);}
 else{const tube=(x0,y0,z0,x1,y1,z1)=>{const l=Math.hypot(x1-x0,y1-y0,z1-z0);const t=cyl(.025,.025,l,paint,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,g,6);t.lookAt(g.position.clone().add(V(x1,y1,z1)));t.rotateX(Math.PI/2);};
  tube(0,wr,-L*.36,0,.85,-.15);tube(0,wr,-L*.36,0,.42,0);tube(0,.42,0,0,.85,-.15);tube(0,.42,0,0,.9,.5);tube(0,.85,-.15,0,.9,.5);tube(0,.9,.5,0,wr,L*.36);
  box(.14,.05,.26,dark,0,.9,-.18,g);box(.55,.03,.03,M(0x333333),0,1.05,.55,g);if(Math.random()<.6){const bk=box(.3,.18,.25,M(0xc9a86a,{roughness:.9}),0,.98,.75,g);}}
 const roofY=(moto?.86:moped?.84:.9)+.62;
 return {g,L,W,wheels,roofY,type,flat:[0,0,0,0],flatN:0,alarmT:0,two:true};}
function addParked(x,z,hd,type,hex,extra){const c=type==='police'||type==='fire'||type==='ambulance'?vehicleFor(type):makeCar(type,hex);
 if(c.lr){c.lr.emissiveIntensity=.2;c.lb.emissiveIntensity=.2;}c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});c.g.position.set(x,0,z);c.g.rotation.y=hd;scene.add(c.g);
 PARKED.push(Object.assign(c,{pos:V(x,0,z),parked:true,v:0,sp:0,hd,name:c.lr?c.name:'Car alarm',h:1.6,sayCD:0,bubbleT:0,lines:{},dir:{x:Math.sin(hd),z:Math.cos(hd)}},extra||{}));parkCar(c);return c;}
{// downtown
 for(let i=0;i<4;i++)addParked(64.6+i*2.6,-29.95,0,'moto',[0xc0392b,0x111111,0x2c5fa8,0xe67e22][i],{label:'a motorcycle'});
 const lotC=[0x9a2b2b,0x2c3e50,0xc9c9c4,0x3d5a3a,0x1f4e79,0x7a5c3a];for(let i=0;i<3;i++)addParked(44+i*8.5,-60+(i%2)*6,i%2?0:Math.PI,pick(['sedan','suv','sedan','pickup']),lotC[i]);
 addParked(102,-33,Math.PI/2,'police',0,{label:'a police cruiser'});addParked(112,-33,Math.PI/2,'police',0,{label:'a police cruiser'});
 addParked(132.5,-33,0,'fire',0,{label:'the fire truck'});addParked(139.5,-33.5,0,'ambulance',0,{label:'an ambulance'});
 addParked(104,-96,0,'sedan',0x6b6f74);addParked(116,-89,Math.PI,'suv',0x23402e);
 addParked(122,-82,Math.PI/2,'sedan',0xd9822b);addParked(122,-90,Math.PI/2,'pickup',0x4a4f56);
 // burger barn lot
 for(let i=0;i<3;i++)addParked(-172+i*6,-53,0,pick(['sedan','suv']),pick(lotC));for(let i=0;i<3;i++)addParked(-158+i*1.6,-46,Math.PI,'moped',[0x7fd1c7,0xf2b8c6,0xf2d27a][i],{label:'a moped'});
 // houses: driveways (x-3.6,z+7 for face 1; x+3.6,z-7 for face -1)
 const hv=[[-62,-39.5,1,'sedan',0x8d99a6],[-96,-39.5,1,'suv',0x7b1e1e],[-79,-106.5,-1,'pickup',0xe3e3df],[-113,-106.5,-1,'bike',0x2c5fa8],[-80,39.5,-1,'pickup',0xa3322a]];
 for(const [x,z,f,t,h] of hv)addParked(x+(f>0?-3.6:3.6),z+(f>0?7:-7),f>0?0:Math.PI,t,h,t==='bike'?{label:'a bicycle'}:t==='moped'?{label:'a moped'}:{});
 // school bikes
 for(let i=0;i<4;i++)addParked(-120+i*1.4,-63.5,0,'bike',[0xc0392b,0x27ae60,0x2c5fa8,0xf1c40f][i],{label:'a bicycle'});
 // trailer park, animal control, warehouse
 {const P=TPARK;addParked(P[0].cx,P[0].cz,P[0].hd,'pickup',0x6b4a2b);addParked(P[3].cx,P[3].cz,P[3].hd,'sedan',0x8a8f7a);addParked(P[6].cx,P[6].cz,P[6].hd,'suv',0x5a2a2a);addParked(P[9].cx,P[9].cz,P[9].hd,'pickup',0xb8b0a0);}addParked(40,100.5,Math.PI/2,'moped',0x9b59b6,{label:'a moped'});addParked(60,100.5,-Math.PI/2,'bike',0x16a085,{label:'a bicycle'});
 for(const x of [-35.3,-32.3]){const c=addParked(x,105.5,0,'pickup',0xf4f4f4,{label:'an Animal Control truck'});const t=signTex('ANIMAL CONTROL','#f4f4f4','#1a1a1a',1024,150,'900 96px Impact, Arial');for(const s of [-1,1]){const p=mesh(new THREE.PlaneGeometry(2.6,.4),new THREE.MeshStandardMaterial({map:t}),s*(c.W/2+.01),.7,-.2,c.g,false);p.rotation.y=s*Math.PI/2;}}
 addParked(96.5,-6,0,'van',0xf2f2f0);addParked(96.5,32,Math.PI,'van',0xd9d9d0);
 
 // ring-side bikes
 addParked(-1.5,33.8,Math.PI/2,'bike',0xc0392b,{label:'a bicycle'});addParked(28,34,Math.PI/2,'moped',0x7fd1c7,{label:'a moped'});}
function wipeout(c,dx,dz){const s=Math.abs(c.sp);hurtGoose(8+s*1.3,'crash');if(!playFile('crash',c.pos,.7))sCrash(c.pos);exitCar();c.g.rotation.z=1.25;goose.push.set(-dx*Math.min(6,s*.4),0,-dz*Math.min(6,s*.4));goose.vy=4;goose.air=true;goose.pos.y=.6;G.shake=.4;chaos(10,'Wiped out on '+carLabel(c),c.pos);toast('<em>Wipeout.</em>You came off the bike.','bad');gooseRagdoll(-dx*Math.min(6,s*.4)+rand(-1,1),4.5+s*.12,-dz*Math.min(6,s*.4)+rand(-1,1));}

{const wl=M(0xf2f2ee);for(let x=33;x<=50;x+=3){box(.1,.01,4.6,wl,x,.02,36,scene,false);box(.1,.01,4.6,wl,x,.02,46,scene,false);}}

// lanes
function makePath(A,B,R,rev){const segs=[];const sx=2*(A-R),sz=2*(B-R),arc=Math.PI*R/2;
 segs.push({t:'l',x:-A+R,z:-B,dx:1,dz:0,len:sx},{t:'a',cx:A-R,cz:-B+R,a0:-Math.PI/2,len:arc},{t:'l',x:A,z:-B+R,dx:0,dz:1,len:sz},{t:'a',cx:A-R,cz:B-R,a0:0,len:arc},{t:'l',x:A-R,z:B,dx:-1,dz:0,len:sx},{t:'a',cx:-A+R,cz:B-R,a0:Math.PI/2,len:arc},{t:'l',x:-A,z:B-R,dx:0,dz:-1,len:sz},{t:'a',cx:-A+R,cz:-B+R,a0:Math.PI,len:arc});
 let L=0;segs.forEach(s=>{s.s0=L;L+=s.len;});return {segs,L,R,rev};}
function pathAt(p,s,out){s=((s%p.L)+p.L)%p.L;if(p.rev)s=p.L-s;let sg=p.segs[p.segs.length-1];for(const q of p.segs){if(s<q.s0+q.len){sg=q;break;}}const d=s-sg.s0;let x,z,dx,dz;
 if(sg.t==='l'){x=sg.x+sg.dx*d;z=sg.z+sg.dz*d;dx=sg.dx;dz=sg.dz;}else{const th=sg.a0+d/p.R;x=sg.cx+p.R*Math.cos(th);z=sg.cz+p.R*Math.sin(th);dx=-Math.sin(th);dz=Math.cos(th);}
 if(p.rev){dx=-dx;dz=-dz;}out.x=x+(p.ox||0);out.z=z+(p.oz||0);out.dx=dx;out.dz=dz;return out;}
const LANES=[makePath(RX-1.75,RZ-1.75,5,false),makePath(RX+1.75,RZ+1.75,7,true)];LANES.push(makePath(OX-1.75,OZ-1.75,9,false),makePath(OX+1.75,OZ+1.75,11,true));{const a=makePath(27-1.75,22-1.75,5,false),b=makePath(27+1.75,22+1.75,7,true);a.ox=b.ox=63;a.oz=b.oz=-48;LANES.push(a,b);}
const cars=[];
const carDefs=[[0,'sedan',0x9a2b2b],[0,'suv',0x2c3e50],[0,'van',0xf2f2f0],[0,'sedan',0xc9c9c4],[0,'pickup',0x3d5a3a],[1,'bus',0xf2b705],[1,'sedan',0x1f4e79],[1,'suv',0x6b6f74],[1,'sedan',0x7a5c3a],[2,'sedan',0x8e44ad],[2,'pickup',0xc0392b],[2,'suv',0x16a085],[2,'van',0xf2f2f0],[2,'sedan',0x34495e],[3,'suv',0x2c3e50],[3,'sedan',0xd35400],[3,'pickup',0x7f8c8d],[3,'sedan',0x27ae60],[3,'bus',0xf2b705],[4,'sedan',0xbdc3c7],[4,'suv',0x5d4037],[5,'sedan',0x1abc9c],[5,'van',0xe8e8e0]];
carDefs.forEach((d,i)=>{const c=makeCar(d[1],d[2]);c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(c.g);const lane=LANES[d[0]];const same=carDefs.filter(x=>x[0]===d[0]);const idx=same.indexOf(d);
 cars.push(Object.assign(c,{lane,s:idx*lane.L/same.length,v:rand(7,9),vmax:d[1]==='bus'?7.5:rand(8.5,10),hornCD:0,blocked:false,pos:V(),dir:{x:0,z:1},name:d[1]==='bus'?'Bus driver':'Driver',h:1.6,sayCD:0,bubbleT:0,voice:120,lines:{flat:['Are you KIDDING me?','Did a goose just pop my tire?!','That was a brand-new tire!'],block:['Come ON!','Move, goose!','Is that… a goose?',"I'm gonna be late!",'Somebody move the goose!','Unbelievable.']}}));});

const ALLCARS=()=>cars.concat(PARKED,TRUCK.g.visible?[TRUCK]:[],RESP.filter(r=>r.car.g.visible).map(r=>r.car));
/* garage contents: about a third have the family car nosed in, a third are packed solid with stuff, the rest are a workbench and a little stuff */
{const jM=[0xb08a5a,0xc8a070,0x9a7a52,0x6a8aa8,0x8a5a4a,0x5a7a5a,0xd8d0c0].map(h=>M(h,{roughness:.9}));
 GARAGES.forEach((q,i)=>{const fz=q.face,cx=q.cx,cz=q.cz,back=cz-fz*3.1,g=new THREE.Group();scene.add(g);const kind=i%3;
  const crate=(x,z,y,w,h,d)=>box(w,h,d,pick(jM),x,y+h/2,z,g);
  // back-wall shelving everywhere
  for(const yy of [.6,1.3,2.0])box(3.6,.05,.5,M(0x7a6a5a),cx,yy,back+fz*.3,g);for(const sx of [-1.75,1.75])box(.05,2.2,.5,M(0x5a4a3a),cx+sx,1.1,back+fz*.3,g);
  for(let k=0;k<7;k++)crate(cx+rand(-1.6,1.6),back+fz*.3,[.62,1.32,2.02][k%3],rand(.3,.55),rand(.2,.4),.38);
  if(kind===0){addParked(cx,cz+fz*.3,fz>0?Math.PI:0,pick(['sedan','suv','sedan','pickup']),pick([0x8d99a6,0x7b1e1e,0x1e2a3a,0xe3e3df,0x23402e,0x4a6b8a,0x5a5a5a]),{label:'a car in a garage'});}
  else if(kind===1){// floor-to-ceiling: boxes, a mattress, bikes, a mower, a christmas tree. Nobody can get in, which is the point
   for(let k=0;k<14;k++){const x=cx+rand(-1.5,1.5),z=cz+rand(-2.4,1.6)*fz,w=rand(.5,.9),h=rand(.4,.7),d=rand(.5,.8);let y=0;const st=1+(k%3);for(let s=0;s<st;s++){crate(x+rand(-.05,.05),z,y,w,h,d);y+=h;}}
   const mat=box(.25,1.8,1.4,M(0xe8e0d0),cx+1.6,.95,cz,g);mat.rotation.z=.12;
   const mw=box(.55,.3,.75,M(0xc0392b,{roughness:.5}),cx-1.2,.3,cz+fz*1.9,g);cyl(.02,.02,1.1,M(0x333333),cx-1.2,.75,cz+fz*2.35,g,6).rotation.x=fz*.7;
   cone(.35,1.1,M(0x2e6b3a),cx+1.1,.95,cz+fz*1.6,g,8);sph(.05,M(0xf2c230),cx+1.1,1.55,cz+fz*1.6,g,6,4);
   for(let k=0;k<2;k++){const w=mesh(new THREE.TorusGeometry(.3,.03,6,16),M(0x222222),cx-1.5,.32,cz+fz*(k*.7-.6),g);w.rotation.y=Math.PI/2;}
   addCol(cx-1.9,cx+1.9,Math.min(cz-2.6*fz,cz+1.9*fz),Math.max(cz-2.6*fz,cz+1.9*fz),1.6);}
  else{// a workbench, a pegboard, a few boxes and a lot of empty floor
   box(2.4,.08,.7,M(0x8a6a4a),cx,.92,back+fz*.9,g);for(const sx of [-1.1,1.1])box(.08,.9,.6,M(0x5a4a3a),cx+sx,.46,back+fz*.9,g);
   box(2.4,1,.04,M(0xc8b090),cx,1.8,back+fz*.56,g);for(let k=0;k<6;k++)box(.05,.3,.04,M(0x555555,{metalness:.6}),cx-1+k*.4,1.8,back+fz*.6,g);
   for(let k=0;k<4;k++)crate(cx+rand(-1.6,1.6),cz+fz*rand(-.5,1.5),0,rand(.4,.6),rand(.3,.5),rand(.4,.6));
   cyl(.15,.15,.3,M(0x2c5fa8),cx-1.5,.15,cz+fz*.5,g,10);cyl(.15,.15,.3,M(0xe8e0d0),cx-1.5,.45,cz+fz*.5,g,10);
   addCol(cx-1.3,cx+1.3,Math.min(back+fz*.5,back+fz*1.3),Math.max(back+fz*.5,back+fz*1.3),1);}
  mergeStatic(g);});}

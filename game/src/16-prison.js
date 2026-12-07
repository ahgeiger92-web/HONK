/* ---------- build the map (lazily, the first time you're sent there) ---------- */
function buildPrison(){if(PR.built)return;PR.built=true;const bg=new THREE.Group();scene.add(bg);const X=x=>PX+x,Z=z=>PZ+z;
 const bx=(w,h,d,m,x,y,z,p)=>box(w,h,d,m,X(x),y,Z(z),p||bg);const pcol=(x0,x1,z0,z1,h,ns)=>{const c=addCol(X(x0),X(x1),Z(z0),Z(z1),h);if(ns)c.noStand=true;return c;};
 const conc=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xcfcac0)});const cblock=new THREE.MeshStandardMaterial({map:TX.brick,roughness:.9,color:col(0xb8b2a8)});const grey=wallMat(0xa8a49c,TX.concrete);
 {const g=new THREE.PlaneGeometry(420,420);scaleUV(g,90,90);const m=mesh(g,new THREE.MeshStandardMaterial({map:TX.grass,roughness:1,color:col(0xc8c0a0)}),X(0),0,Z(0),scene,false);m.rotation.x=-Math.PI/2;}
 strip(X(-62),X(62),Z(-52),Z(52),.008,conc,4);strip(X(-6),X(40),Z(-6),Z(40),.012,new THREE.MeshStandardMaterial({color:col(0xa8906a),roughness:1}),4);strip(X(8),X(26),Z(10),Z(26),.016,new THREE.MeshStandardMaterial({color:col(0x6a6e74),roughness:.9}),4);
 strip(X(41),X(49),Z(52),Z(140),.01,asph,8);
 // outer wall with razor wire, gate on the south side
 const wall=(x0,x1,z0,z1)=>{const w=x1-x0,d=z1-z0;const g=new THREE.BoxGeometry(w,7,d);scaleUV(g,Math.max(w,d)/4,7/4);mesh(g,grey,X((x0+x1)/2),3.5,Z((z0+z1)/2),bg);pcol(x0,x1,z0,z1,40,true);proxy(X(x0),X(x1),Z(z0),Z(z1),7);
  const coil=mesh(new THREE.CylinderGeometry(.35,.35,Math.max(w,d),10,1,true),new THREE.MeshStandardMaterial({color:col(0x9aa0a6),metalness:.8,roughness:.3,wireframe:true}),X((x0+x1)/2),7.3,Z((z0+z1)/2),bg,false);coil.rotation.set(w>d?0:Math.PI/2,0,w>d?Math.PI/2:0);};
 wall(-62,62,-52.5,-51.5);wall(-62.5,-61.5,-52,52);wall(61.5,62.5,-52,52);wall(-62,40,51.5,52.5);wall(50,62,51.5,52.5);
 const gate=box(10,6.5,.4,M(0x5a6068,{metalness:.6,roughness:.4}),X(45),3.25,Z(52),scene);PR.gate={m:gate,c:pcol(40,50,51.6,52.4,40,true),open:0};
 const drain=mesh(new THREE.CircleGeometry(.9,16),M(0x1a1a1a),X(61.4),.9,Z(30),scene,false);drain.rotation.y=-Math.PI/2;for(let i=-2;i<=2;i++){const b2=box(.06,1.7,.06,M(0x777777,{metalness:.7}),X(61.35),.9,Z(30+i*.35),scene,false);}PR.drain={x:61,z:30};
 // guard towers
 for(const [x,z] of [[-58,-48],[58,-48],[-58,48],[58,48]]){bx(3,9,3,grey,x,4.5,z);bx(4.4,2.4,4.4,M(0x3a4048),x,10.2,z);bx(4.8,.3,4.8,M(0x2a2f36),x,11.6,z);pcol(x-1.5,x+1.5,z-1.5,z+1.5,40,true);}
 // a building with an interior: walls only (merged), roof separate so it can hide when you're inside
 const room=(x0,x1,z0,z1,h,doors,name,wallM,roofHex)=>{const t=.5;const seg=(a0,a1,fixed,horiz)=>{for(const [s0,s1] of a0<a1?[[a0,a1]]:[])void 0;};
  const run=(horiz,fixed,a0,a1)=>{let cuts=doors.filter(d=>d.h===horiz&&Math.abs(d.at-fixed)<.01).sort((p,q)=>p.a0-q.a0);let s=a0;const pieces=[];for(const d of cuts){if(d.a0>s)pieces.push([s,d.a0]);s=d.a1;}if(s<a1)pieces.push([s,a1]);
   for(const [p0,p1] of pieces){if(horiz){const g=new THREE.BoxGeometry(p1-p0,h,t);scaleUV(g,(p1-p0)/3,h/3);mesh(g,wallM,X((p0+p1)/2),h/2,Z(fixed),bg);pcol(p0,p1,fixed-t/2,fixed+t/2,h+.3);proxy(X(p0),X(p1),Z(fixed-t/2),Z(fixed+t/2),h);}
    else{const g=new THREE.BoxGeometry(t,h,p1-p0);scaleUV(g,(p1-p0)/3,h/3);mesh(g,wallM,X(fixed),h/2,Z((p0+p1)/2),bg);pcol(fixed-t/2,fixed+t/2,p0,p1,h+.3);proxy(X(fixed-t/2),X(fixed+t/2),Z(p0),Z(p1),h);}}};
  run(true,z0,x0,x1);run(true,z1,x0,x1);run(false,x0,z0,z1);run(false,x1,z0,z1);
  for(const d of doors){if(d.h)bx(d.a1-d.a0,h-2.8,t,wallM,(d.a0+d.a1)/2,2.8+(h-2.8)/2,d.at);else bx(t,h-2.8,d.a1-d.a0,wallM,d.at,2.8+(h-2.8)/2,(d.a0+d.a1)/2);}
  const roof=box(x1-x0+.8,.4,z1-z0+.8,M(roofHex||0x5a5f66,{roughness:.8}),X((x0+x1)/2),h+.2,Z((z0+z1)/2),scene);PR.roofs.push({m:roof,x0,x1,z0,z1});PLAT.push({x0:X(x0),x1:X(x1),z0:Z(z0),z1:Z(z1),y:h+.4,roof:true});
  if(name){const tx=signTex(name,'#1d2b44','#f4f1ea',1024,150,`900 ${name.length>14?72:96}px Impact, Arial`);const sm=new THREE.MeshStandardMaterial({map:tx,roughness:.6});const front=doors[0];let sx,sz,ry=0;if(front.h){sx=(front.a0+front.a1)/2;sz=front.at+(front.at>(z0+z1)/2?.3:-.3);ry=front.at>(z0+z1)/2?0:Math.PI;}else{sx=front.at+(front.at>(x0+x1)/2?.3:-.3);sz=(front.a0+front.a1)/2;ry=front.at>(x0+x1)/2?Math.PI/2:-Math.PI/2;}const pl=mesh(new THREE.PlaneGeometry(Math.min(9,name.length*.6+2),1.1),sm,X(sx),h-.9,Z(sz),scene,false);pl.rotation.y=ry;}};
 room(-55,-12,-46,-8,8,[{h:false,at:-12,a0:-29.5,a1:-24.5}],'CELL BLOCK A',cblock,0x4a4f56);
 room(-6,22,-46,-24,6,[{h:true,at:-24,a0:6,a1:10}],'MESS HALL',cblock,0x5a4a44);
 room(28,56,-46,-24,6,[{h:true,at:-24,a0:30,a1:34},{h:true,at:-24,a0:42,a1:50}],'LAUNDRY',cblock,0x4a5a66);
 room(-55,-25,20,46,6,[{h:false,at:-25,a0:30,a1:34}],'ADMINISTRATION',wallMat(0xd8d2c6,TX.concrete),0x3a4048);
 // cells: bars + bunks + toilets; doors are separate so they can open
 const barM=M(0x6f767e,{metalness:.8,roughness:.35});const bunkM=M(0x8a9096,{metalness:.5}),matM=M(0x5a7a9a,{roughness:.9}),wht=M(0xf0f0ec,{roughness:.3});
 for(const c of CELLS){const x0=c.x-CELLW/2,x1=c.x+CELLW/2;const fz=c.front;const back=c.row==='n'?-46:-8;
  // side walls
  for(const sx of [x0,x1]){bx(.25,3.2,Math.abs(fz-back),cblock,sx,1.6,(fz+back)/2);pcol(sx-.12,sx+.12,Math.min(fz,back),Math.max(fz,back),3.4);}
  // bars with a 1.4m door in the middle
  for(let x=x0+.2;x<x1;x+=.25){if(Math.abs(x-c.x)<.7)continue;bx(.05,3.2,.05,barM,x,1.6,fz);}bx(CELLW,.12,.12,barM,c.x,3.15,fz);
  pcol(x0,c.x-.7,fz-.08,fz+.08,3.4);pcol(c.x+.7,x1,fz-.08,fz+.08,3.4);
  const dg=new THREE.Group();dg.position.set(X(c.x),0,Z(fz));scene.add(dg);for(let k=0;k<6;k++)box(.05,3,.05,barM,-.62+k*.25,1.5,0,dg);box(1.4,.1,.08,barM,0,2.9,0,dg);box(1.4,.1,.08,barM,0,.15,0,dg);
  c.door={g:dg,c:pcol(c.x-.7,c.x+.7,fz-.1,fz+.1,3.4),open:1,want:1};
  const bz=back+(c.row==='n'?.6:-.6);bx(2.2,.5,.9,bunkM,c.x-1,.45,bz);bx(2,.15,.8,matM,c.x-1,.75,bz);bx(2.2,.08,.9,bunkM,c.x-1,1.9,bz);bx(2,.15,.8,matM,c.x-1,2.02,bz);
  for(const px of [-2,0])for(const pz of [-.4,.4])bx(.06,2.1,.06,bunkM,c.x-1+px+(px?1.05:.05)-0,1.05,bz+pz);
  bx(.5,.45,.5,wht,c.x+1.6,.22,back+(c.row==='n'?.4:-.4));
  c.bed={x:c.x-1,z:bz};pcol(c.x-2.1,c.x+.1,bz-.45,bz+.45,.85);}
 // the poster in your cell (the tunnel is behind it)
 {const t=ctex(128,180,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#f6c36a');gr.addColorStop(1,'#e05a3a');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.arc(64,70,30,0,7);g.fill();g.fillStyle='#2a2a2a';g.font='900 18px Impact, Arial';g.textAlign='center';g.fillText('HANG IN',64,140);g.fillText('THERE',64,162);},false);
  PR.poster=mesh(new THREE.PlaneGeometry(.9,1.25),new THREE.MeshStandardMaterial({map:t,roughness:.8}),X(MYCELL.x+.9),1.7,Z(-45.7),scene,false);PR.hole=mesh(new THREE.CircleGeometry(.42,14),M(0x0b0b0b),X(MYCELL.x+.9),.5,Z(-45.73),scene,false);PR.hole.visible=false;PR.hole.scale.setScalar(.01);}
 // dayroom tables
 for(const [x,z] of [[-44,-27],[-34,-27],[-24,-27]]){bx(2.4,.1,1.2,M(0x9aa0a6,{metalness:.5}),x,.85,z);bx(.2,.8,.2,M(0x6f767e),x,.4,z);bx(2.4,.08,.35,M(0x6f767e),x,.48,z-1);bx(2.4,.08,.35,M(0x6f767e),x,.48,z+1);pcol(x-1.2,x+1.2,z-.6,z+.6,.9);}
 {const tv=box(1.6,1,.1,M(0x111111,{roughness:.2}),X(-54.6),2.6,Z(-27),scene);tv.rotation.y=Math.PI/2;}
 // mess hall
 PR.tables=[];for(let r=0;r<3;r++)for(let k=0;k<2;k++){const x=k?16.5:-.5,z=-40+r*6;bx(5,.1,1.4,M(0x9aa0a6,{metalness:.5}),x,.85,z);bx(.3,.8,.3,M(0x6f767e),x,.4,z);bx(5,.08,.4,M(0x6f767e),x,.48,z-1.1);bx(5,.08,.4,M(0x6f767e),x,.48,z+1.1);pcol(x-2.5,x+2.5,z-.7,z+.7,.9);PR.tables.push({x,z});}
 bx(16,1.1,1.2,M(0xc8ccd0,{metalness:.6,roughness:.3}),8,.55,-43);pcol(0,16,-43.6,-42.4,1.1);
 // laundry
 for(let k=0;k<6;k++){const x=31+k*4;bx(1.8,1.8,1.4,M(0xf0f0ec,{roughness:.3}),x,.9,-45);const dr=mesh(new THREE.CircleGeometry(.45,16),M(0x2a3a4a,{roughness:.1,metalness:.5}),X(x),1,Z(-44.29),bg,false);}pcol(30,53,-46,-44.2,1.8);
 PR.fold=[];for(const x of [34,40]){bx(3,.1,1.4,M(0xd8d2c6),x,.9,-34);bx(.2,.85,.2,M(0x6f767e),x,.45,-34);pcol(x-1.5,x+1.5,-34.7,-33.3,1);PR.fold.push({x,z:-34});for(let i=0;i<3;i++)bx(.5,.08+i*.0,.5,M([0x5a7a9a,0xe8e8e8,0xf07a1a][i]),x-1+i*.9,.98,-34);}
 PR.bin={x:46,z:-27.5};{const bm=M(0x3a5a8a,{roughness:.8});bx(1.6,.9,1.2,bm,46,.55,-27.5);bx(1.5,.2,1.1,M(0xe8e8e0),46,1,-27.5);for(const sx of [-.6,.6])for(const sz of [-.4,.4])cyl(.08,.08,.1,M(0x111111),X(46+sx),.06,Z(-27.5+sz),scene,8);}
 // yard: chain-link fence with a soft spot on the east side
 const fm=M(0x9aa0a6,{metalness:.6,roughness:.4});const linkM=new THREE.MeshStandardMaterial({color:col(0xb8bec4),transparent:true,opacity:.32,side:THREE.DoubleSide,metalness:.5,depthWrite:false});
 const fence=(x0,z0,x1,z1,key)=>{const L=Math.hypot(x1-x0,z1-z0);for(let t=0;t<=L+.01;t+=3){cyl(.06,.06,4.2,fm,X(x0+(x1-x0)*t/L),2.1,Z(z0+(z1-z0)*t/L),bg,6);}const p=mesh(new THREE.PlaneGeometry(L,4),linkM,X((x0+x1)/2),2,Z((z0+z1)/2),scene,false);p.rotation.y=Math.atan2(-(z1-z0),x1-x0);
  const c=pcol(Math.min(x0,x1)-.08,Math.max(x0,x1)+.08,Math.min(z0,z1)-.08,Math.max(z0,z1)+.08,40,true);if(key)PR[key]={m:p,c};return c;};
 fence(-6,-6,14,-6);fence(18,-6,40,-6);fence(-6,-6,-6,40);fence(-6,40,40,40);fence(40,-6,40,20);fence(40,20,40,28,'soft');fence(40,28,40,40);
 {const yg=new THREE.Group();yg.position.set(X(16),0,Z(-6));scene.add(yg);box(4,4,.08,M(0x7a8088,{metalness:.6}),0,2,0,yg,false);PR.ygate={g:yg,c:pcol(14,18,-6.1,-5.9,40,true),open:0};}
 // yard props
 ctree(X(-1),Z(3),1.5);bx(.15,3.2,.15,M(0x555555),17,1.6,9.6);bx(1.8,1.1,.08,M(0xf4f4f4),17,3.4,10);
 for(let r=0;r<3;r++){bx(8,.15,.8,M(0x8a9096,{metalness:.5}),32,.4+r*.45,2+r*.9);pcol(28,36,1.6+r*.9,2.4+r*.9,.48+r*.45);}
 bx(.6,1,.6,M(0xb8bec4,{metalness:.6}),1,.5,35);{const pd=mesh(new THREE.CircleGeometry(2.6,20),new THREE.MeshStandardMaterial({color:col(0x5a7a8a),roughness:.05,metalness:.3}),X(3),.02,Z(33),scene,false);pd.rotation.x=-Math.PI/2;}
 for(const [x,z] of [[29,33],[34,33]]){bx(2.4,.1,1.4,M(0x8a6a4a),x,.8,z);bx(2.4,.08,.35,M(0x6a4a3a),x,.45,z-1);bx(2.4,.08,.35,M(0x6a4a3a),x,.45,z+1);pcol(x-1.2,x+1.2,z-.7,z+.7,.85);}
 bx(2,.4,.6,M(0x2a2a2a),8,.25,24);bx(1.6,.06,.06,M(0xb8bec4,{metalness:.8}),8,1,24);for(const s of [-1,1])cyl(.2,.2,.08,M(0x111111),X(8+s*.8),1,Z(24),scene,12).rotation.z=Math.PI/2;
 // the woods outside
 for(let i=0;i<200;i++){const a=rand(0,6.28),r=rand(80,150);tree(X(Math.cos(a)*r),Z(Math.sin(a)*r),rand(1.2,2),false);}buildInst();for(const k in INST)delete INST[k];
 const ext=[[-120,120,-122,-118],[-120,120,118,122],[-122,-118,-120,120],[118,122,-120,120]];for(const e of ext)pcol(e[0],e[1],e[2],e[3],80,true);
 mergeStatic(bg);
 // searchlights (ground circles that sweep)
 PR.search=[[-58,-48],[58,-48],[-58,48],[58,48]].map(([x,z],i)=>{const m=mesh(new THREE.CircleGeometry(3.4,24),new THREE.MeshBasicMaterial({color:0xfff6d0,transparent:true,opacity:.28,depthWrite:false}),0,.05,0,scene,false);m.rotation.x=-Math.PI/2;return {tx:x,tz:z,m,a:i*1.6,x:0,z:0};});
 PR.alarmL=new THREE.PointLight(0xff2020,0,60,1.5);PR.alarmL.position.set(X(0),12,Z(0));scene.add(PR.alarmL);
 // laundry truck
 {const c=makeCar('van',0xe8e8e0);const t=signTex('COUNTY LINENS','#e8e8e0','#2c4a7a',1024,150,'900 96px Impact, Arial');for(const s of [-1,1]){const p=mesh(new THREE.PlaneGeometry(3.4,.5),new THREE.MeshStandardMaterial({map:t}),s*(c.W/2+.01),1.4,-.3,c.g,false);p.rotation.y=s*Math.PI/2;}scene.add(c.g);c.g.visible=false;PR.truck={c,state:'away',pos:V(X(45),0,Z(120)),hd:Math.PI};}
 // the residents
 buildPrisonCast();prHelpers();
 // prison minimap
 const pc=document.createElement('canvas');pc.width=pc.height=600;const g=pc.getContext('2d'),k=4,o=300,Xm=x=>o+x*k;g.fillStyle='#4a5a3a';g.fillRect(0,0,600,600);g.fillStyle='#8f8a80';g.fillRect(Xm(-62),Xm(-52),124*k,104*k);
 g.fillStyle='#a8906a';g.fillRect(Xm(-6),Xm(-6),46*k,46*k);g.fillStyle='#5a5f66';for(const [n,r] of Object.entries(PZONES))if(n!=='yard'&&n!=='walls')g.fillRect(Xm(r[0]),Xm(r[2]),(r[1]-r[0])*k,(r[3]-r[2])*k);
 g.fillStyle='#2a2a2a';g.fillRect(Xm(-62),Xm(-52),124*k,4);g.fillRect(Xm(-62),Xm(52)-4,124*k,4);g.fillRect(Xm(-62),Xm(-52),4,104*k);g.fillRect(Xm(62)-4,Xm(-52),4,104*k);g.fillStyle='#8a5a2a';g.fillRect(Xm(40),Xm(52)-4,10*k,4);
 g.font='bold 18px Inter, Arial';g.fillStyle='rgba(255,255,255,.8)';g.textAlign='center';g.fillText('CELLS',Xm(-33),Xm(-26));g.fillText('MESS',Xm(8),Xm(-34));g.fillText('LAUNDRY',Xm(42),Xm(-34));g.fillText('YARD',Xm(17),Xm(18));g.fillText('ADMIN',Xm(-40),Xm(34));
 PR.mapBase=pc;}
/* ---------- the cast ---------- */
/* inmates all came out of the same mold; now each gets its own coat, build and one thing they wear */
function tintHex(hex,dh,ds,dl){const c=new THREE.Color(hex),o={};c.getHSL(o);c.setHSL((o.h+dh+1)%1,clamp(o.s+ds,0,1),clamp(o.l+dl,.04,.96));return c.getHex();}
const COATS={raccoon:[0x8d939a,0x6f747a,0xa9a49a,0x7d7468,0x5d6166],duck:[0xf2efe6,0x9a7a55,0x7d6248,0xe8e2d0,0x5a5048],squirrel:[0xa8582a,0x8a8a86,0x6d4a2e,0xc06a32,0x3b3330],possum:[0xb8b8b0,0x8f8f88,0xd0ccc0,0x6e6a66],rabbit:null,skunk:null,beaver:null,chicken:[0xf4f0e6,0xb5562a,0x2a2a2a,0xd9a441,0x8b4a2b],fox:[0xd9692a,0xb84a1c,0x8a8a8a,0xe0a060]};
const DUCKHEAD=[0x1f6e43,0x7d6248,0x1f6e43,0x2a2f3a,0xf2efe6];
function specVary(sp,kind){const v=Object.assign({},sp);v.name=kind;const pal=COATS[kind];v.c=pal?pick(pal):sp.c;v.c=tintHex(v.c,rand(-.02,.02),rand(-.08,.08),rand(-.07,.07));
 if(sp.belly)v.belly=tintHex(sp.belly,0,0,rand(-.08,.05));if(kind==='duck')v.headC=pick(DUCKHEAD);
 v.s=(sp.s||1)*rand(.82,1.22);v.wide=(sp.wide||.9)*rand(.82,1.3);v.long=(sp.long||1)*rand(.9,1.15);if(sp.snout||!sp.bird)v.snout=(sp.snout||.16)*rand(.8,1.25);v.ear=(sp.ear||.1)*rand(.75,1.35);return v;}
const PACC=['beanie','beanie','headband','glasses','eyepatch','toothpick','chain','none','none','shades','scar','bowtie','cap'];
function inmateAcc(a,kind,force){const h=a.mesh.head,bird=SPEC[kind]&&SPEC[kind].bird,k=force||pick(PACC);a.acc=k;const c=pick([0xc0392b,0x2c3e50,0x27ae60,0xf39c12,0x8e44ad,0x16a085,0xd35400,0x34495e,0xecf0f1]);
 const y0=bird?.1:.13;
 if(k==='beanie'){const b=mesh(new THREE.SphereGeometry(.13,10,6,0,Math.PI*2,0,Math.PI/2),M(c,{roughness:.95}),0,y0-.02,-.01,h,false);b.scale.set(1.05,.85,1.05);cyl(.135,.135,.04,M(tintHex(c,0,0,-.1)),0,y0-.02,-.01,h,10);}
 else if(k==='cap'){cyl(.13,.13,.06,M(c),0,y0,0,h,10);box(.16,.015,.12,M(c),0,y0-.03,.13,h);}
 else if(k==='headband'){const t=mesh(new THREE.TorusGeometry(.148,.018,5,14),M(c),0,.05,0,h,false);t.rotation.x=Math.PI/2;}
 else if(k==='glasses'||k==='shades'){const m=M(k==='shades'?0x0d0d0d:0x222222);for(const x of [-.065,.065]){const r=mesh(new THREE.TorusGeometry(.035,.008,4,10),m,x,.045,.145,h,false);if(k==='shades')mesh(new THREE.CircleGeometry(.035,10),M(0x111111),x,.045,.146,h,false);}box(.05,.008,.008,m,0,.05,.147,h);}
 else if(k==='eyepatch'){box(.06,.05,.02,M(0x111111),.065,.045,.145,h);const t=mesh(new THREE.TorusGeometry(.15,.006,4,16),M(0x111111),0,.05,0,h,false);t.rotation.set(Math.PI/2-.3,0,.4);}
 else if(k==='toothpick'){const t=cyl(.006,.006,.14,M(0xe8d5a0),.04,-.06,.2,h,4);t.rotation.set(Math.PI/2,0,.5);}
 else if(k==='chain'){const t=mesh(new THREE.TorusGeometry(.13,.014,5,16),M(0xd4af37,{metalness:.8,roughness:.3}),0,-.13,.02,h,false);t.rotation.x=Math.PI/2+.4;}
 else if(k==='bowtie'){const m=M(c);for(const s of [-1,1]){const w=cone(.04,.07,m,s*.035,-.14,.1,h,4);w.rotation.z=s*Math.PI/2;}}
 else if(k==='scar'){box(.012,.09,.01,M(0xd8a0a0),-.07,.06,.14,h).rotation.z=.4;}
 else if(k==='grad'){box(.24,.02,.24,M(0x111111),0,y0+.03,0,h).rotation.y=Math.PI/4;cyl(.1,.1,.06,M(0x111111),0,y0,0,h,10);}
 else if(k==='fedora'){cyl(.2,.2,.015,M(0x3b3128),0,y0-.01,0,h,14);cyl(.11,.13,.1,M(0x3b3128),0,y0+.04,0,h,12);cyl(.131,.131,.025,M(0x111111),0,y0+.005,0,h,12);}
 else if(k==='spikes'){const t=mesh(new THREE.TorusGeometry(.14,.025,5,14),M(0x111111),0,-.13,.02,h,false);t.rotation.x=Math.PI/2+.4;for(let i=0;i<8;i++){const a2=i/8*Math.PI*2;const s=cone(.018,.05,M(0xcccccc,{metalness:.8}),Math.cos(a2)*.16,-.13+Math.sin(a2)*.05,.02+Math.sin(a2)*.15,h,5);s.rotation.set(Math.PI/2,0,-a2+Math.PI/2);}}
 else if(k==='toque'){cyl(.1,.12,.16,M(0xf4f4f4),0,y0+.06,0,h,12);sph(.12,M(0xf4f4f4),0,y0+.16,0,h,10,6).scale.set(1.1,.6,1.1);}}
// floating markers so you can find the people who matter
const PMARK={};function pMark(a,ch,colr){const t=ctex(64,64,(g)=>{g.fillStyle=colr;g.beginPath();g.arc(32,32,28,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke();g.fillStyle='#fff';g.font='900 34px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,32,34);},false);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(.42,.42,1);s.renderOrder=5;scene.add(s);PMARK[a.id]={s,a};}
function pMarkUpdate(){for(const k in PMARK){const m=PMARK[k],a=m.a;const d=dist(a.pos,goose.pos);m.s.visible=!!G.prison&&d<40;if(m.s.visible){m.s.position.set(a.pos.x,(a.mesh?a.mesh.g.scale.y:1)*1.25+.25+Math.sin(G.t*2.5)*.04,a.pos.z);const k2=clamp(d/14,.8,2.2);m.s.scale.set(.42*k2,.42*k2,1);}}}
function pActor(o){const a=Object.assign({pos:pp(o.at[0],o.at[1]),rot:rand(0,6),spd:0,sayCD:0,bubbleT:0,h2:o.guard?1.9:1.1,path:[],wait:0,state:'idle',t:0},o);
 if(o.guard){a.h=makeHuman(o.look);a.h.g.position.copy(a.pos);}else{a.mesh=critter(Object.assign({},o.role?SPEC[o.sp]:specVary(SPEC[o.sp],o.sp),{jail:true,name:o.sp}));/* the orange jumpsuit is a prison thing */scene.add(a.mesh.g);a.mesh.g.position.copy(a.pos);if(o.gang)setBandana(a,GANGS[o.gang].col);if(!o.role&&!o.leader)inmateAcc(a,o.sp);a.pace=o.role?1:rand(.75,1.3);
  a.fav={rec:[rand(2,36),rand(2,36)],free:[rand(-50,-18),rand(-37,-17)]};}
 a.vkey=o.vkey||(o.guard?'grunt_m':null);a.vrate=o.vrate||1;a.voice=o.voice||(o.guard?120:260);PR.actors.push(a);(o.guard?PR.guards:PR.inmates).push(a);return a;}
function buildPrisonCast(){const C=i=>[CELLS[i].x,CELLS[i].z];
 const gm=(gang,sp,names,cells,lines)=>names.map((nm,i)=>{const a=pActor({id:gang+i,name:nm,sp,gang,cell:cells[i],at:C(cells[i]),lines,leader:i===0});if(i===0)GANGS[gang].leader=a;return a;});
 gm('pandas','raccoon',['Big Rico','Lil’ Mask','Scraps'],[0,1,2],['You lost, fish?','Trash is a lifestyle.','We eat what we find. And we find EVERYTHING.']);
 gm('mob','duck',['Don Quackleone','Paulie Feathers','Vinnie'],[3,5,7],['You talkin’ to me? Quack.','The Mob remembers.','Nice jumpsuit. Shame if somethin’ happened to it.']);
 gm('squirrels','squirrel',['Nutsy','Chitter','Cashew'],[8,9,10],['Every nut is accounted for.','We’re not hoarding. We’re investing.','*aggressive chittering*']);
 gm('possums','possum',['Dead-Eye','Mortimer','Grub'],[11,12,13],['Can’t catch us if we’re already dead.','*hisses lovingly*','Deal the cards, new fish.']);
 const FIRST=['Knuckles','Scooter','Lefty','Bubbles','Twitch','Moose','Sticks','Pockets','Gizmo','Biscuit','Rocco Jr.','Sal','Fingers','Tiny','Shorty','Dutch','Mugsy','Sparky','Clams','Hambone','Junebug','Ziggy','Noodle','Bruno','Pepper','Slim','Waffles','Tater','Cupcake','Ace','Dice','Lugnut','Peanut','Buster','Frankie','Muffin','Gravy','Pickles','Socks','Boots','Nacho','Turbo'];
 const GL=['Keep walkin’.','You new?','I didn’t do it. Well. I did it.','Three more days. Or years. I lost count.','Don’t eat the gray stuff.','Lights out comes fast in here.','*stares*','I’m innocent. Mostly.','Got any bread?','The guards are watching. They’re always watching.','I miss my pond.','You ever seen the outside? Me neither. Not since Tuesday.'];
 let ni=0;const occ=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];const nextCell=()=>{let best=0;for(let i=0;i<16;i++){if(i===6)continue;if(occ[i]<occ[best]||best===6)best=i;}occ[best]++;return best;};
 for(const k of ['pandas','mob','squirrels','possums'])for(let i=0;i<9;i++){const sp={pandas:'raccoon',mob:'duck',squirrels:'squirrel',possums:'possum'}[k];const c=nextCell();pActor({id:k+'x'+i,name:FIRST[ni++%FIRST.length],sp,gang:k,cell:c,at:C(c),lines:GL});}
 const LONERS=['rabbit','skunk','beaver','chicken','fox','rabbit','skunk','chicken','beaver','fox','rabbit','chicken','skunk','fox'];for(const sp of LONERS){const c=nextCell();pActor({id:'lone'+ni,name:FIRST[ni++%FIRST.length],sp,cell:c,at:C(c),lines:GL});}
 PR.moses=pActor({id:'moses',name:'Moses',sp:'tortoise',role:'lifer',cell:6,at:[MYCELL.x-1.2,MYCELL.z+.6],lines:['Been here since ’78. Slow and steady, kid.','Every wall’s got a weakness. So does every guard.']});
 PR.weasel=pActor({id:'weasel',name:'Weasel',sp:'ferret',role:'fixer',cell:4,at:C(4),lines:['Psst. You need somethin’? I can get you things.','Bread talks, fish.']});
 PR.tank=pActor({id:'tank',name:'Tank',sp:'bulldog',role:'bully',cell:14,at:C(14),lines:['Grrrr.','You’re in my sunlight.','*cracks knuckles, somehow*']});
 PR.polly=pActor({id:'polly',name:'Polly',sp:'parrot',role:'snitch',cell:15,at:C(15),lines:['SQUAWK! Pretty bird! Tells the guards EVERYTHING!','Polly wants a parole!']});
 PR.chef=pActor({id:'chef',name:'Chef Hamhock',sp:'pig',role:'cook',cell:5,at:[8,-44.5],lines:['Today’s special: gray.','Don’t ask what’s in it.']});
 PR.hoot=pActor({id:'hoot',name:'Prof. Hoot',sp:'owl',role:'lawyer',cell:7,at:C(7),lines:['Whom do you think you are talking to? I know my rights.','I passed the bar. I passed it several times, actually.']});
 inmateAcc(PR.weasel,'ferret','fedora');inmateAcc(PR.hoot,'owl','grad');inmateAcc(PR.tank,'bulldog','spikes');inmateAcc(PR.chef,'pig','toque');inmateAcc(PR.moses,'tortoise','glasses');
 pMark(PR.weasel,'$','#c9a21c');pMark(PR.moses,'?','#1f9c90');pMark(PR.hoot,'§','#8e44ad');pMark(PR.chef,'B','#d35400');pMark(PR.tank,'!','#c0392b');pMark(PR.polly,'!','#c0392b');for(const k in GANGS)if(GANGS[k].leader)pMark(GANGS[k].leader,'★','#'+GANGS[k].col.toString(16).padStart(6,'0'));
 const gl={skin:0xe0b18f,shirt:0x56606b,pants:0x2b3138,cap:0x2b3138,badge:true,shoes:0x111111};
 const guards=[['Officer Pruitt',[-33,-27],[[-50,-27],[-16,-27]]],['Officer Mendez',[8,-18],[[0,-18],[24,-18],[50,-18],[24,-18]]],['Officer Kowal',[17,18],[[2,2],[34,2],[34,36],[2,36]]],['Sgt. Boone',[46,46],[[44,45],[20,45],[20,46],[44,45]]]];
 guards.forEach(([nm,at,patrol],i)=>pActor({id:'guard'+i,name:nm,guard:true,look:Object.assign({},gl,{skin:[0xe0b18f,0xb57d55,0xf0c9a8,0x8a5a3c][i]}),at,patrol,pi:0,vidx:i+2,vrate:[1,.9,1.1,.85][i],lines:['Move along, inmate.','Keep it moving.','Don’t make me write you up.']}));
 const PER=[[-70,-60],[70,-60],[70,58],[-70,58]];
 [['Officer Dobbs',0],['Officer Reyes',2]].forEach(([nm,k],i)=>{const a=pActor({id:'perim'+i,name:nm,guard:true,look:{skin:[0xc68b59,0xf0c9a8][i],shirt:0x3d4a2a,pants:0x2b3138,cap:0x2b3138,badge:true,shoes:0x111111},at:PER[k],patrol:[0,1,2,3].map(n=>PER[(k+n)%4]),pi:0,vidx:i+4,vrate:[.95,1.05][i],perim:true,lines:['Perimeter’s clear. Probably.','I can see my car from here.','Nobody ever comes out here.']});});
 PR.warden=pActor({id:'warden',name:'Warden Grimsby',guard:true,look:{skin:0xe9b892,shirt:0xf4f4f4,jacket:0x2b2b33,pants:0x2b2b33,tie:0x7a1a1a,hair:0xc8c8c8,glasses:0x111111,shoes:0x111111},at:[-30,33],patrol:[[-30,33]],pi:0,vidx:1,vrate:.8,lines:['This is a correctional facility, not a petting zoo.']});}
/* ---------- schedule ---------- */
function pPeriod(t){if(t<6.5||t>=21.5)return 'lockdown';if(t<7)return 'wake';if(t<8)return 'breakfast';if(t<11)return 'work';if(t<12)return 'free';if(t<13)return 'lunch';if(t<16)return 'rec';if(t<18)return 'free';if(t<19)return 'dinner';return 'free';}
const PNAMES={lockdown:'LIGHTS OUT',wake:'MORNING COUNT',breakfast:'BREAKFAST',work:'WORK DETAIL',free:'FREE TIME',lunch:'LUNCH',rec:'REC TIME',dinner:'DINNER'};
const PANN={lockdown:'Lights out. All inmates in your cells.',wake:'Good morning, inmates. Cell doors opening.',breakfast:'Breakfast is served in the mess hall.',work:'Work detail. Laundry crew to the laundry.',free:'Free time in Cell Block A.',lunch:'Lunch is served.',rec:'Rec time. The yard is open.',dinner:'Dinner is served.'};
function allowed(period){const a=['cellblock','court'];if(period==='lockdown')return ['mycell'];if(period==='breakfast'||period==='lunch'||period==='dinner')a.push('mess');if(period==='work')a.push('laundry');if(period==='rec')a.push('yard');return a;}
function pArea(x,z){if(inZ('cellblock',x,z)){for(const c of CELLS)if(Math.abs(x-c.x)<CELLW/2&&(c.row==='n'?z<-41:z>-13))return 'cell'+CELLS.indexOf(c);return 'cellblock';}for(const n of ['mess','laundry','yard','admin'])if(inZ(n,x,z))return n;if(inZ('walls',x,z)){if(x>40||z>40)return 'nomans';return 'court';}return 'outside';}
/* ---------- getting around (waypoints through the doors) ---------- */
const PORT={cellblock:[[-14,-27],[-9,-27]],mess:[[8,-21],[8,-27]],laundry:[[32,-21],[32,-27]],yard:[[16,-9],[16,-2]]};
function areaOf(a){const ar=pArea(a.pos.x-PX,a.pos.z-PZ);return ar.startsWith('cell')&&ar!=='cellblock'?'cellblock':ar==='nomans'?'court':ar;}
function planTo(a,x,z){const from=areaOf(a),to=pArea(x,z);const toA=to.startsWith('cell')&&to!=='cellblock'?'cellblock':to==='nomans'?'court':to;const pts=[];
 const ar=pArea(a.pos.x-PX,a.pos.z-PZ);if(ar==='mess'&&toA!=='mess')pts.push([8,-35]);if(ar.startsWith('cell')&&ar!=='cellblock'){const c=CELLS[+ar.slice(4)];pts.push([c.x,c.row==='n'?-39.5:-14.5]);}
 if(from!==toA){if(from!=='court'&&PORT[from]){pts.push(PORT[from][1]);pts.push(PORT[from][0]);}if(toA!=='court'&&PORT[toA]){pts.push(PORT[toA][0]);pts.push(PORT[toA][1]);if(toA==='mess')pts.push([8,-35]);}}
 if(to.startsWith('cell')&&to!=='cellblock'){const c=CELLS[+to.slice(4)];pts.push([c.x,c.row==='n'?-39.5:-14.5]);}
 const j=a.guard?0:.6;a.path=pts.map(p=>[p[0]+rand(-j,j),p[1]+rand(-j,j)]);a.path.push([x,z]);}
function aWalk(a,sp,dt){if(!a.path.length){a.spd=0;return true;}const [tx,tz]=a.path[0];const dx=(a.ox??PX)+tx-a.pos.x,dz=(a.oz??PZ)+tz-a.pos.z,d=Math.hypot(dx,dz);if(d<.35){a.path.shift();if(!a.path.length){a.spd=0;return true;}return false;}
 const want=Math.atan2(dx,dz);a.rot+=clamp(angD(a.rot,want),-7*dt,7*dt);const s=Math.min(sp,d/dt);a.pos.x+=Math.sin(a.rot)*s*dt;a.pos.z+=Math.cos(a.rot)*s*dt;collide(a.pos,a.guard?.3:.25,0);a.spd=s;return false;}
/* ---------- where everyone wants to be ---------- */
function spotFor(a,period){const i=PR.inmates.indexOf(a);
 if(period==='lockdown'||period==='wake'){const c=CELLS[a.cell];return [c.x+(a===PR.moses?-1.2:rand(-1.6,1.6)),c.z+rand(-1.2,1.2)];}
 if(a===PR.chef)return [rand(2,14),-44.6];
 if(period==='breakfast'||period==='lunch'||period==='dinner'){const t=PR.tables[i%PR.tables.length];return [t.x+rand(-2.2,2.2),t.z+(i%2?1.2:-1.2)];}
 if(a.fav&&!a.role&&!a.gang&&(period==='rec'||period==='free')&&Math.random()<.6){const f=a.fav[period];return [f[0]+rand(-2.5,2.5),f[1]+rand(-2.5,2.5)];}
 if(period==='rec'){if(a.gang){const t=GANGS[a.gang].turf;const r=a.leader?2:5.5;return [clamp(t[0]+rand(-r,r),-4,38),clamp(t[1]+rand(-r,r),-4,38)];}if(a===PR.weasel)return [38,-3];if(a===PR.tank)return [8+rand(-2,2),24+rand(-2,2)];if(a===PR.polly)return [20+rand(-6,6),12+rand(-6,6)];if(a===PR.moses)return [12,38];return [rand(2,36),rand(2,36)];}
 if(period==='work'){if(a===PR.weasel)return [52,-30];if(i%3===0)return [PR.fold[i%2].x+rand(-1,1),-35.4];return [rand(-50,-18),rand(-36,-18)];}
 if(a===PR.weasel)return [-17,-37];if(a===PR.hoot)return [-52,-20];return [rand(-50,-18),rand(-37,-17)];}
/* ---------- state ---------- */
function prisonState(){return G.prison;}
function enterPrison(reason){if(G.prison)return;showLoader('WESTHAVEN COUNTY ANIMAL DETENTION CENTER',reason==='busted'?'Booked by Westhaven PD':'Transferred by Animal Control',()=>enterPrisonNow(reason));}
function enterPrisonNow(reason){buildPrison();if(DRV.car)exitCar();if(goose.holding)dropHeld(true);
 for(const r of RESP.slice()){if(r.car!==DRV.car)scene.remove(r.car.g);for(const m of r.crew)scene.remove(m.h.g);}RESP.length=0;HELI.on=false;HELI.g.visible=false;HELI.spot.intensity=0;HELI.cone.visible=false;
 if(DALE.active){DALE.active=false;DALE.h.g.visible=false;DALE.cmode='leave';}for(const f of FRIENDS)f.follow=false;
 const lvl=G.level;const base=Math.round(14+Math.max(0,lvl-4)*3+(reason==='busted'?2:0));const LH=lionelHearing(base);const sentence=base+LH.extra;SAVE.convictions++;setTimeout(()=>showDlg('Lionel Pemberton, Esq. · your lawyer',LH.text,[['Fire Lionel',()=>setTimeout(()=>showDlg('Lionel Pemberton, Esq.','You can’t fire me. I’m court-appointed. Also self-appointed. See you next time! There will be a next time.',[]),60)],['Thank Lionel',()=>sayText(PR.moses,'…Was that your lawyer? Oh, kid.',true)]]),3600);
 G.prison={reason,sentence,served:0,inv:{},rep:{pandas:0,mob:0,squirrels:0,possums:0},gang:null,period:null,lastT:G.time,dig:0,folds:0,foldBread:0,day:0,strikes:0,lockT:0,alarm:0,capT:0,phoneT:0,favor:{},tank:0,inBin:false,escape:null,mealBread:{},seen:false,townEquip:Object.assign({},SAVE.equip),townMenace:G.menace};
 // one wallet: prison bread is your bread
 Object.defineProperty(G.prison,'bread',{get:()=>SAVE.bread,set:v=>{const d=Math.round(v)-SAVE.bread;if(d)addBread(d,'',true);},enumerable:true});
 SAVE.equip={jumpsuit:true};applyLook();G.menace=0;G.level=0;
 goose.pos.set(PX+MYCELL.x+.6,0,PZ+MYCELL.z+.3);goose.h=Math.PI;goose.speed=0;goose.push.set(0,0,0);goose.vy=0;goose.air=false;goose.sit=false;goose.sleep=false;goose.swim=false;cam.yaw=0;
 for(const c of CELLS){const o=pPeriod(G.time)!=='lockdown';c.door.open=o?1:0;c.door.want=c.door.open;}
 for(const a of PR.actors){const s=PR.guards.includes(a)?a.at:spotFor(a,pPeriod(G.time));a.pos.set(PX+s[0],0,PZ+s[1]);a.path=[];a.state='idle';a.wait=rand(0,3);}
 spawnAcorns();$('mapwrap').classList.add('prison');
 banner('INMATE #'+(4400+Math.floor(Math.random()*99)),'County Animal Detention',`Sentence: ${sentence} hours. Serve it, or don’t.`);
 setTimeout(()=>{sayText(PR.moses,'New fish, huh? Name’s Moses. Press T to talk to folks in here. Bread is money. Don’t trust the parrot.',true);},1800);
 post('Westhaven PD','The goose has been transferred to County Animal Detention. Westhaven can breathe again. For now.');
 if(!SAVE.found.includes('jumpsuit_seen'))SAVE.found.push('jumpsuit_seen');persist();}
function leavePrison(how){const P=G.prison;if(!P)return;showLoader(how==='escape'?'ESCAPED':'RELEASED',how==='escape'?'Back to Westhaven. Every cop in town is looking for you.':'Time served. Westhaven, here you come.',()=>leavePrisonNow(how));}
function leavePrisonNow(how){const P=G.prison;if(!P)return;setTimeout(lionelRelease,2600);if(FIGHT.a)fightEnd(FIGHT.a);fightUI(null);qev('jailed',{});G.prison=null;$('mapwrap').classList.remove('prison');closeDlg();
 for(const o of PR.acorns)if(!o.gone){o.gone=true;o.mesh.visible=false;}if(goose.holding)dropHeld(true);
 SAVE.equip=P.townEquip;if(how==='escape'){for(const w of WARD)if(w.slot==='body')delete SAVE.equip[w.id];SAVE.equip.jumpsuit=true;}applyLook();
 if(how==='escape'){goose.pos.set(-60,0,114);goose.h=Math.PI;G.menace=135;G.lastChaos=G.t;complete('shawshank');SAVE.fugitive={jump:false,low:false};setTimeout(()=>toast('<em>You’re on the run.</em>Ditch the orange jumpsuit (Wardrobe: O) and lie low until the heat dies down. It’s in your side quests.'),2500);post('Channel 5 News','BREAKING: The Westhaven goose has ESCAPED from County Animal Detention. Police say it is “wearing a little orange jumpsuit.”');}
 else{goose.pos.set(ACHQ.x,0,ACHQ.z+11);goose.h=0;G.menace=0;complete('timeserved');post('County Animal Control','Goose released after serving its sentence. It looked us dead in the eye the whole time.');}
 goose.speed=0;goose.push.set(0,0,0);goose.sit=false;goose.sleep=false;goose.air=false;goose.vy=0;cam.yaw=0;G.level=levelOf(G.menace);G.cut=0;}
/* ---------- loading screen ---------- */
const TIPS=['Your lawyer, Lionel Pemberton, has never won a case. He’s very proud of that streak.','Every time you go back, Lionel makes your sentence longer. Try not to go back.','Bread is the currency inside. Work the laundry, do favors, win at cards.','Weasel can get you things. Polly the parrot tells the guards everything.','The jumpsuit keeps your wings tucked. One hop is all you get.','Join a gang and they’ll have your back in the yard.','Prof. Hoot is a terrible owl but a decent lawyer.','The laundry truck leaves through the south gate every morning.','Sleep in your bunk at night (Z) and the hours fly by.'];
function showLoader(title,sub,mid){const L=$('loader');$('ltitle').textContent=title;$('lsub').textContent=sub;$('ltip').textContent=pick(TIPS);L.classList.add('show');const bar=$('lbar');bar.style.width='0%';G.loading=true;let p=0;
 const step=()=>{p+=rand(6,16);bar.style.width=Math.min(100,p)+'%';if(p>=50&&mid){const f=mid;mid=null;try{f();}catch(e){console.error(e);}}if(p<100)setTimeout(step,rand(90,200));else setTimeout(()=>{L.classList.remove('show');G.loading=false;},350);};setTimeout(step,250);}
/* ---------- dialog ---------- */
let DLG=null;function showDlg(who,text,opts){dlgVoice(who,text);DLG={opts:opts||[]};$('pdname').textContent=who;$('pdtext').textContent=text;$('pdopts').innerHTML=(opts||[]).map((o,i)=>`<button data-i="${i}"><b>${i+1}</b>${esc(o[0])}</button>`).join('')+`<button data-i="x" class="dx"><b>Esc</b>Leave</button>`;$('pdlg').classList.add('show');G.dlg=true;for(const k in keys)keys[k]=false;}
function closeDlg(){DLG=null;$('pdlg').classList.remove('show');G.dlg=false;}
function dlgPick(i){if(!DLG)return;const o=DLG.opts[i-1];if(!o)return;closeDlg();o[1]();}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#pdopts button');if(!b)return;const i=b.dataset.i;if(i==='x')closeDlg();else dlgPick(+i+1);});
/* ---------- talking (T) ---------- */
function nearestActor(r){let b=null,bd=r;for(const a of PR.actors){const d=dist(a.pos,goose.pos);if(d<bd){bd=d;b=a;}}return b;}
/* ---------- fighting (in jail) ----------
   Click to peck (3 quick pecks = a wing smash), sprint into them for a body slam, hold C to block, F (hiss) to stagger.
   They wind up before they swing ("!"): back off, or hit them during the wind-up for a counter. Knock them out and they leave you alone. */
const FIGHT={a:null,lastHit:-9,combo:0,slamT:0,hissT:0};
function fightStats(a){if(a===PR.tank)return {hp:150,dmg:15,spd:3.3};if(a.leader)return {hp:95,dmg:12,spd:3.4};return {hp:55,dmg:9,spd:3.4};}
function fightStart(a,why){if(a.guard||(!G.prison&&!a.club&&!a.town))return;if(FIGHT.a&&FIGHT.a!==a&&FIGHT.a.fight&&FIGHT.a.fight.st!=='down')FIGHT.a.fight=null;const s=fightStats(a);a.fight={hp:s.hp,max:s.hp,dmg:s.dmg,spd:s.spd,st:'approach',t:0,why};FIGHT.a=a;FIGHT.combo=0;a.state='fight';a.path=[];
 sayText(a,pick(a===PR.tank?['Oh, you wanna GO?','Finally.','I’ve been waiting for this, fish.']:a.town?['Oh, you want to go, goose?','That’s IT. Put ’em up.','I took a self-defense class. Online.']:['You picked the wrong goose. Wait.','Let’s dance, feathers.','Oh, it’s ON.']),true);
 toast(`<em>Fight!</em>${relabel('<span class="kbd">Click</span>')} peck · 3 fast pecks = wing smash · sprint into them = body slam · hold ${relabel('<span class="kbd">C</span>')} to block · ${relabel('<span class="kbd">F</span>')} hiss to stagger. Watch for the “!”`);}
function fightEnd(a){if(!a||!a.fight)return;a.fight=null;a.state='go';if(FIGHT.a===a)FIGHT.a=null;if(a.town){a.town=false;if(a.h){a.h.g.rotation.x=0;a.h.g.rotation.z=0;}a.state='route';return;}if(!a.club&&G.prison){const s=spotFor(a,G.prison.period||'free');planTo(a,s[0],s[1]);}if(a.mesh){a.mesh.g.rotation.x=0;a.mesh.g.rotation.z=0;}}
function fightHit(a,dmg,kb,label){const F=a.fight;if(!F||F.st==='down')return;let d=dmg*(typeof skillMul==='function'?skillMul('strength'):1);let counter=false;if(F.st==='wind'){d*=1.5;counter=true;}F.hp-=d;
 const ang=Math.atan2(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z);a.pos.x+=Math.sin(ang)*kb;a.pos.z+=Math.cos(ang)*kb;collide(a.pos,.3,0);puff(V(a.pos.x,.5,a.pos.z),counter?6:3,0xe9e3d6);
 sTone(a.pos,counter?300:420,140,.12,'square',.12);sNoise(a.pos,{len:.08,type:'bandpass',f:900,vol:.25,a:.002});G.shake=Math.max(G.shake||0,counter?.25:.1);if(typeof skillXP==='function')skillXP('strength',counter?3:1.5);
 if(counter)sayText(a,'OOF!',true);
 if(F.hp<=0){F.st='down';F.t=6;F.hp=0;fightWin(a);return;}F.st='stagger';F.t=counter?.8:.35;}
function fightWin(a){const P=G.prison;FIGHT.a=null;sTone(null,500,900,.3,'triangle',.12);if(a.club){sayText(a,pick(['…I yield.','Ow. OW.','Okay, you win!']),true);return;}
 if(a.town){const an=Math.atan2(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z);const k=5;a.fight=null;FIGHT.a=null;a.town=false;if(a.h){a.h.g.rotation.x=0;a.h.g.rotation.z=0;}if(!ragdollNPC(a,Math.sin(an)*k,3,Math.cos(an)*k))flopStart(a,Math.sin(an),Math.cos(an),6);
  const cash=Math.round(rand(4,18));addCash(cash,`${a.name} dropped it in the scuffle`);qev('brawl',{id:a.id});chaos(14,`Knocked out ${a.name} in a street fight`,a.pos);a.annoy=0;setTimeout(()=>sayText(a,pick(['…I’m gonna lie here a minute.','Beaten up. By a goose.','Nobody saw that. Right? RIGHT?']),true),1500);
  for(const b of NPCS)if(b!==a&&b.active!==false&&dist(b.pos,goose.pos)<14&&b.sayCD<=0){sayText(b,pick(['OH MY GOD.','Somebody call someone!','Did that goose just—','I’m filming this.']));break;}return;}
 if(a===PR.tank){P.tank=1;complete('standup');sayText(a,'…Okay. OKAY. Respect, goose. Respect.',true);toast('<em>Knocked out Tank.</em>Nobody in the yard will bother you now.');}
 else if(a.gang){P.rep[a.gang]=Math.max(P.rep[a.gang]||0,1);sayText(a,pick(['…Turf toll’s waived. For you.','Okay, okay! You win!','I’m just gonna lie here a minute.']),true);P.bread+=2;toast(`<em>You won.</em>+2 bread from their pocket. The ${GANGS[a.gang].name} will think twice.`);}
 else{sayText(a,pick(['Ow.','Fine! FINE.','Uncle! Uncle!']),true);P.bread+=1;toast('<em>You won.</em>+1 bread.');}
 for(const b of PR.inmates)if(b!==a&&dist(b.pos,goose.pos)<10&&b.sayCD<=0)sayText(b,pick(['OHHH!','Did you see that?!','The goose can FIGHT.','New fish has hands. Wings. Whatever.']));}
function fightLose(a){const P=G.prison;FIGHT.a=null;if(a.town){sayText(a,pick(['Stay out of trouble, bird.','That’s what I thought.','Go back to your pond.']),true);const an=Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z);goose.push.set(Math.sin(an)*6,0,Math.cos(an)*6);goose.vy=3;goose.air=true;toast('<em>You lost the fight.</em>Rest up. Block (C) when you see the “!”.','bad');fightEnd(a);return;}if(a.club){sayText(a,'Stay down, goose.',true);const an=Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z);goose.push.set(Math.sin(an)*5,0,Math.cos(an)*5);a.fight=null;if(!a.tav)toast('<em>You lost.</em>Vinnie keeps the entry fee.','bad');return;}const take=Math.min(P.bread,a===PR.tank?6:2);P.bread-=take;sayText(a,a===PR.tank?'Stay down, fish.':'Pay up next time.',true);toast(`<em>You lost the fight.</em>${take?`They took ${take} bread. `:''}Rest up, then try again. Block (C) when you see the “!”.`,'bad');
 const ang=Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z);goose.push.set(Math.sin(ang)*6,0,Math.cos(ang)*6);goose.vy=3;goose.air=true;a.fight=null;fightEnd(a);}
function fightActor(a,dt){const F=a.fight,gd=dist(a.pos,goose.pos);F.t-=dt;const face=Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z);
 if(F.st==='down'){a.spd=0;if(F.t<=0)fightEnd(a);return;}
 if(G.cut>0||goose.rag){a.spd=0;return;}
 a.rot+=clamp(angD(a.rot,face),-8*dt,8*dt);
 if(F.st==='stagger'){a.spd=0;if(F.t<=0){F.st='approach';}return;}
 if(F.st==='approach'){if(gd>1.05){F.stk=(F.lastD!==undefined&&gd>F.lastD-dt*.4)?(F.stk||0)+dt:0;F.lastD=gd;if(F.stk>.8&&!F.plan&&!a.club){F.plan=true;planTo(a,goose.pos.x-PX,goose.pos.z-PZ);}if(F.plan&&a.path.length>1){aWalk(a,F.spd,dt);}else{F.plan=false;a.path=[[goose.pos.x-(a.ox??PX),goose.pos.z-(a.oz??PZ)]];aWalk(a,F.spd,dt);}}else{a.spd=0;F.st='wind';F.t=a===PR.tank?.6:.5;a.bubbleT=0;sayText(a,'!',true);sTone(a.pos,180,240,.15,'sawtooth',.05);}if(gd>16)fightEnd(a);return;}
 if(F.st==='wind'){a.spd=0;if(F.t<=0){const front=Math.abs(angD(a.rot,face))<.9;if(gd<1.55&&front&&!goose.air){const blk=goose.crouch;hurtGoose(F.dmg*(blk?.3:1),'fight');goose.push.set(Math.sin(a.rot)*(blk?2:5),0,Math.cos(a.rot)*(blk?2:5));sNoise(goose.pos,{len:.1,type:'bandpass',f:blk?2400:700,vol:.35,a:.002});if(blk)toast('<em>Blocked.</em>');if(typeof skillXP==='function')skillXP('toughness',1);}
   else{sNoise(a.pos,{len:.12,type:'highpass',f:3000,vol:.12});}F.st='recover';F.t=rand(.9,1.5)*(a===PR.tank?.85:1);F.lunge=.18;}return;}
 if(F.st==='recover'){F.lunge=Math.max(0,(F.lunge||0)-dt);if(gd<.9){const ang=Math.atan2(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z);a.pos.x+=Math.sin(ang)*dt*1.5;a.pos.z+=Math.cos(ang)*dt*1.5;}if(F.t<=0)F.st='approach';}}
function fightPose(a){const F=a.fight,m=a.mesh;if(!F){m.g.rotation.x=0;m.g.rotation.z=0;return;}
 if(F.st==='down'){m.g.rotation.z=1.45;m.g.position.y+=.12;return;}m.g.rotation.z=F.st==='stagger'?Math.sin(G.t*40)*.18:0;m.g.rotation.x=F.st==='wind'?-.35-Math.sin(G.t*30)*.05:F.lunge>0?.45:0;}
// the goose's side
function fightPeck(){const club=ringFoe();const town=!G.prison&&!club&&FIGHT.a&&FIGHT.a.town&&FIGHT.a.fight;if(!G.prison&&!club&&!town)return false;const f=fwd();let tgt=null,bd=1.75;
 const cand=FIGHT.a?[FIGHT.a]:G.prison?PR.actors:club?[club]:[];for(const a of cand){if(a.fight&&a.fight.st==='down')continue;const dx=a.pos.x-goose.pos.x,dz=a.pos.z-goose.pos.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*f.x+dz*f.z)/(d||1)>.35){bd=d;tgt=a;}}
 if(!tgt)return false;if(G.t-FIGHT.lastHit<.3)return true;goose.peckT=.3;sPeck(goose.pos);
 if(tgt.guard){if(!tgt.perim)caughtInPrison(tgt,'Assaulting a guard');return true;}
 if(!tgt.fight)fightStart(tgt,'you started it');
 FIGHT.combo=G.t-FIGHT.lastHit<.75?FIGHT.combo+1:1;FIGHT.lastHit=G.t;
 if(FIGHT.combo>=3){FIGHT.combo=0;fightHit(tgt,20,.9,'smash');goose.flapT=.4;toast('<em>Wing smash!</em>');}else fightHit(tgt,8,.25,'peck');return true;}
function fightUpdate(dt){const a=FIGHT.a;fightUI(a);if(!a||!a.fight)return;const F=a.fight;
 if((!G.prison&&!a.club&&!a.town)||(G.cut>0&&!a.town)){fightEnd(a);return;}
 // body slam: sprint into them
 FIGHT.slamT-=dt;if(FIGHT.slamT<=0&&Math.abs(goose.speed)>4.3&&F.st!=='down'&&dist(a.pos,goose.pos)<1.1){FIGHT.slamT=1.1;fightHit(a,16,1.2,'slam');toast('<em>Body slam!</em>');}
 // losing
 if(HP.v<22&&F.st!=='down'){fightLose(a);return;}
 // a guard who sees it breaks it up
 if(G.prison)for(const g of PR.guards){if(g.perim||g===PR.warden||g.state==='chase')continue;if(dist(g.pos,goose.pos)<11&&Math.random()<dt*.5){g.state='chase';g.alert=8;sayText(g,'HEY! Break it up!',true);}}}
function fightHiss(){const a=FIGHT.a;if(!a||!a.fight||a.fight.st==='down'||G.t<FIGHT.hissT||dist(a.pos,goose.pos)>3)return false;FIGHT.hissT=G.t+4;a.fight.st='stagger';a.fight.t=.9;sayText(a,'*flinches*',true);return true;}
function fightUI(a){let e=$('fightbar');if(!e){e=document.createElement('div');e.id='fightbar';e.style.cssText='position:fixed;left:50%;top:116px;transform:translateX(-50%);width:min(360px,80vw);padding:6px 12px 8px;border-radius:10px;background:rgba(18,20,26,.85);color:#fff;font:800 13px Inter,Arial;z-index:41;display:none;text-align:center';e.innerHTML='<div></div><div style="height:7px;border-radius:4px;background:rgba(255,255,255,.15);margin-top:5px;overflow:hidden"><i style="display:block;height:100%;background:#e0484b;width:100%"></i></div>';document.body.appendChild(e);}
 if(!a||!a.fight){e.style.display='none';return;}const F=a.fight;e.style.display='block';e.firstChild.textContent=`${a.name}${a.gang?' · '+GANGS[a.gang].name:''}${F.st==='wind'?'  !':''}${F.st==='down'?'  (down)':''}`;e.querySelector('i').style.width=Math.max(0,F.hp/F.max*100)+'%';}
/* ---------- brawling in town ----------
   Peck someone. Tough types (ballers, Randy, farmers, firefighters, cooks, joggers) put their fists up right away;
   most others do after a second peck, and the rest run and call it in. Same moves as in jail. Win and they drop some cash. */
const TOUGH=new Set(['baller','trailer','farmer','firefighter','cook','jogger','acofficer']);
function brawlTarget(){const f=fwd();let b=null,bd=1.7;for(const n of NPCS){if(n.active===false||n.rag||n.sit||n.role==='kid'||n.role==='animal'||n.state==='hurt')continue;const dx=n.pos.x-goose.pos.x,dz=n.pos.z-goose.pos.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*f.x+dz*f.z)/(d||1)>.35){bd=d;b=n;}}return b;}
function brawlPeck(){if(G.prison||INSIDE||DRV.car)return false;const n=FIGHT.a&&FIGHT.a.town&&FIGHT.a.fight&&FIGHT.a.fight.st!=='down'?FIGHT.a:brawlTarget();if(!n)return false;
 if(n.fight)return null;// handled by fightPeck
 n.brawlN=(G.t-(n.brawlT||-99)<12?(n.brawlN||0):0)+1;n.brawlT=G.t;
 const fights=TOUGH.has(n.role)||(n.brawlN>=2&&hrand(n.pos.x|0,n.id.length,7)<.7)||n.annoy>8;if(fights)detPeckNPC(n);
 if(!fights)return false;
 n.town=true;n.ox=0;n.oz=0;fightStart(n,'town');const s2=TOUGH.has(n.role)?{hp:85,dmg:11,spd:3.8}:{hp:60,dmg:9,spd:3.5};Object.assign(n.fight,{hp:s2.hp,max:s2.hp,dmg:s2.dmg,spd:s2.spd});
 chaos(8,`Started a fight with ${n.name}`,n.pos);return null;}
function brawlNPC(n,dt){const F=n.fight,gd=dist(n.pos,goose.pos);F.t-=dt;const face=Math.atan2(goose.pos.x-n.pos.x,goose.pos.z-n.pos.z);n.mode='idle';n.spd=0;
 if(F.st==='down'){if(F.t<=0)fightEnd(n);return;}if(G.cut>0||goose.rag||DRV.car||INSIDE){if(DRV.car||INSIDE||gd>25)fightEnd(n);return;}
 n.rot+=clamp(angD(n.rot,face),-8*dt,8*dt);
 if(F.st==='stagger'){if(F.t<=0)F.st='approach';return;}
 if(F.st==='approach'){if(gd>1.05){walk(n,goose.pos.x,goose.pos.z,F.spd,dt);n.mode='walk';n.rot=face;}else{F.st='wind';F.t=.5;sayText(n,'!',true);sTone(n.pos,180,240,.15,'sawtooth',.05);}if(gd>18){sayText(n,pick(['Yeah, you better run!','Chicken.','And STAY gone.']),true);fightEnd(n);}return;}
 if(F.st==='wind'){if(F.t<=0){const front=Math.abs(angD(n.rot,face))<.9;if(gd<1.55&&front&&!goose.air){const blk=goose.crouch;hurtGoose(F.dmg*(blk?.3:1),'fight');goose.push.set(Math.sin(n.rot)*(blk?2:5),0,Math.cos(n.rot)*(blk?2:5));sNoise(goose.pos,{len:.1,type:'bandpass',f:blk?2400:700,vol:.35,a:.002});if(blk)toast('<em>Blocked.</em>');skXP('toughness',1);}
   F.st='recover';F.t=rand(.9,1.5);F.lunge=.2;}return;}
 if(F.st==='recover'){F.lunge=Math.max(0,(F.lunge||0)-dt);if(F.t<=0)F.st='approach';}}
function brawlPose(n){const F=n.fight;if(!F||F.st==='down')return;const A=n.h.arms;if(!A||!A[0])return;
 for(let i=0;i<2;i++){const a=A[i];a.sh.rotation.x=-1.25;a.sh.rotation.z=(i?-1:1)*.15;if(a.el)a.el.rotation.x=-1.4;}
 if(F.st==='wind'){A[0].sh.rotation.x=-.3;A[0].sh.rotation.z=.6;n.h.g.rotation.x=-.08;}else if(F.lunge>0){A[0].sh.rotation.x=-1.6;if(A[0].el)A[0].el.rotation.x=-.1;n.h.g.rotation.x=.12;}else n.h.g.rotation.x=0;
 if(F.st==='stagger')n.h.g.rotation.z=Math.sin(G.t*40)*.06;else n.h.g.rotation.z=0;}
// talking prefers the people who matter (gang leaders, Weasel, Moses…) over whoever happens to be standing closest
function talkTarget(){let b=null,bd=4.2;for(const a of PR.actors){if(!(a.leader||a.role))continue;const d=dist(a.pos,goose.pos);if(d<bd){bd=d;b=a;}}return b||nearestActor(3);}
function prisonTalk(){const P=G.prison,a=talkTarget();if(!a){toast('<em>Nobody here.</em>Walk up to someone and press T.');return;}a.rot=Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z);
 if(a===PR.weasel)return weaselShop(a);
 if(a===PR.moses)return showDlg('Moses',mosesTip(),P.inv.phone?[['Use the smuggled phone',prisonUse]]:[]);
 if(a===PR.hoot){const can=P.sentence-P.served>4;return showDlg('Prof. Hoot','For six bread, I file a motion. Four hours off your sentence. Motions are my passion.',can?[['Pay 6 bread',()=>{if(P.bread<6){sayText(a,'No bread, no motion. Hoo.',true);return;}P.bread-=6;P.sentence-=4;sTone(null,500,800,.2,'sine',.2);toast('<em>Motion granted.</em>4 hours off your sentence.');sayText(a,'Motion granted! I love the law.',true);}]]:[]);}
 if(a===PR.chef){const per=P.period;const meal=['breakfast','lunch','dinner'].includes(per);return showDlg('Chef Hamhock',meal?'You wanna help in my kitchen? Fine. Here. Don’t tell the warden.':'Kitchen’s closed. Come back at mealtime.',meal&&!P.mealBread[P.day+per]?[['Take the bread roll',()=>{P.mealBread[P.day+per]=1;P.bread++;toast('<em>+1 bread</em>Kitchen perks.');}],['Swipe a snack while he isn’t looking',()=>{if(Math.random()<.5){P.inv.snack=(P.inv.snack||0)+1;toast('<em>Got it.</em>One contraband snack.');}else{sayText(a,'HEY. I SAW THAT.',true);addTime(1,'Stealing from the kitchen');}}]]:[]);}
 if(a===PR.polly)return showDlg('Polly','SQUAWK! Pretty bird! Polly sees everything! Polly tells the guards everything! SQUAWK!',[]);
 if(a===PR.tank)return tankTalk(a);
 if(a.guard){if(a===PR.warden)return showDlg('Warden Grimsby','This is a correctional facility, not a petting zoo. Serve your time quietly and you’ll be out before you know it. Cause trouble and I’ll make it longer.',[]);return showDlg(a.name,pick(['Move along, inmate.','I’ve got my eye on you, goose.','Keep it moving.']),[]);}
 if(a.gang){const gg=GANGS[a.gang];if(!a.leader)return showDlg(a.name+' · '+gg.name,P.gang===a.gang?'You’re family. Talk to '+gg.leader.name+' if you need somethin’.':pick(a.lines),[[`“Take me to ${gg.leader.name}.”`,()=>{gg.leader.rot=Math.atan2(goose.pos.x-gg.leader.pos.x,goose.pos.z-gg.leader.pos.z);sayText(a,`Boss. Fish wants a word.`,true);sayText(gg.leader,'Let him through.',true);const f=Math.atan2(gg.leader.pos.x-goose.pos.x,gg.leader.pos.z-goose.pos.z);goose.pos.set(gg.leader.pos.x-Math.sin(f)*1.4,0,gg.leader.pos.z-Math.cos(f)*1.4);goose.h=f;setTimeout(()=>gangTalk(gg.leader,gg),400);}]]);return gangTalk(a,gg);}
 sayText(a,pick(a.lines||['…']),true);}
function mosesTip(){const P=G.prison,left=Math.max(0,P.sentence-P.served);const T=[`You’ve got about ${Math.ceil(left)} hours left. Or you could leave early. I’m not saying. I’m just saying.`];
 if(!P.inv.spoon)T.push('A spoon and a lot of patience. That poster’s been on our wall a long time. Weasel sells spoons.');else T.push('Dig behind the poster. Click at the wall, over and over. The guards don’t check during the day.');
 if(!P.inv.cutters)T.push('The yard fence on the east side is soft. Wire cutters would do it. Then there’s the drain pipe in the outer wall.');
 T.push('The laundry truck comes through the south gate around 9:30 and leaves around 10:15. Folks have been known to hide in the bin by the dock (V).');
 T.push('Join a gang. The yard is a lonely place alone.');if(P.tank<1)T.push('Tank will come for your bread. Stand up to him. Honk in his face.');return pick(T);}
function weaselShop(a){const P=G.prison;const opts=PRSHOP.map(([id,nm,price,desc])=>[`${nm} — ${price} bread${P.inv[id]&&id!=='snack'?' (have it)':''}`,()=>{if(P.inv[id]&&id!=='snack'&&id!=='cap'&&id!=='phone'){sayText(a,'You already got one, fish.',true);return;}if(P.bread<price){sayText(a,'Come back with bread.',true);return;}P.bread-=price;P.inv[id]=(P.inv[id]||0)+1;if(id==='cap'){P.inv.cap=0;P.capT=90;}if(id==='schedule'){P.inv.schedule=0;setTimeout(()=>showDlg('Laundry truck schedule','ARRIVES 9:30 AM · LOADS AT THE DOCK BY THE LAUNDRY · LEAVES 10:15 AM THROUGH THE SOUTH GATE. (Somebody scribbled: “the blue bin by the dock fits a goose.”)',[]),60);}sTone(null,700,900,.1,'square',.12);toast(`<em>${esc(nm)}</em>${esc(desc)}`);
  if(dist(PR.polly.pos,goose.pos)<9){sayText(PR.polly,'SQUAWK! CONTRABAND! CONTRABAND!',true);const g=nearestGuard();if(g){g.state='chase';g.alert=8;sayText(g,'What’s this about contraband?!',true);}}}]);
 showDlg('Weasel · the fixer',`Psst. You need somethin’? I can get you things. You got ${P.bread} bread.`,opts);}
function tankTalk(a){const P=G.prison;if(P.tank>=1)return showDlg('Tank','…We good, goose. We good.',[]);
 showDlg('Tank','New fish. Your bread. Hand it over.',[['Hand it over',()=>{P.bread-=Math.min(P.bread,12);P.tank=.5;sayText(a,'Smart fish.',true);}],['Fight him',()=>{setTimeout(()=>fightStart(a,'tank'),60);}],['Honk in his face (honk 3 times, fast)',()=>{P.tankFight={t:5,n:0};sayText(a,'Oh, you wanna go?',true);toast('<em>Standoff!</em>HONK (Q) three times before he loses patience.');}]]);}
function gangTalk(a,gg){const P=G.prison;const k=a.gang;if(P.gang===k)return showDlg(a.name+' · '+gg.name,'Family. Need anything? We got your back in the yard. Here, your cut.',P.favor['cut'+P.day+k]?[]:[['Take your cut (+2 bread)',()=>{P.favor['cut'+P.day+k]=1;P.bread+=2;}]]);
 const f=gg.favor;const done=favorDone(k);if(done)return showDlg(a.name+' · '+gg.name,'You came through. You want in?',[['Join the '+gg.name,()=>joinGang(k)],['Maybe later',()=>{}]]);
 const opts=[];if(f==='snack'&&P.inv.snack)opts.push(['Hand over a contraband snack',()=>{P.inv.snack--;P.favor[k]=1;sayText(a,'Ooh. The good stuff.',true);setTimeout(()=>gangTalk(a,gg),50);}]);
 if(f==='acorns'&&goose.holding&&goose.holding.kind==='acorn')opts.push(['Hand over this acorn',()=>{const o=goose.holding;dropHeld(true);o.gone=true;o.mesh.visible=false;P.favor.acornN=(P.favor.acornN||0)+1;if(P.favor.acornN>=3)P.favor[k]=1;sayText(a,P.favor[k]?'Three! Beautiful. Pure profit.':`That’s ${P.favor.acornN}. Keep ’em coming.`,true);}]);
 showDlg(a.name+' · '+gg.name,(P.rep[k]<0?'You got some nerve comin’ over here. ':'')+gg.favorText+favorProgress(k),opts);}
function favorProgress(k){const P=G.prison;if(k==='mob')return ` (${P.favor.guardHonks||0}/3)`;if(k==='squirrels')return ` (${P.favor.acornN||0}/3)`;return '';}
function favorDone(k){return !!G.prison.favor[k];}
function joinGang(k){const P=G.prison;const old=P.gang;if(old){P.rep[old]=-2;}P.gang=k;P.rep[k]=5;SAVE.equip.gangband=true;GZ.bandM&&GZ.bandM.color.copy(col(GANGS[k].col));applyLook();sFanfare();banner('JOINED',GANGS[k].name,'They’ll have your back in the yard.');sayText(GANGS[k].leader,GANGS[k].joinLine,true);complete('ganged');if(!SAVE.found.includes('bandana'))SAVE.found.push('bandana');persist();}
function nearestGuard(){let b=null,bd=1e9;for(const g of PR.guards){if(g===PR.warden)continue;const d=dist(g.pos,goose.pos);if(d<bd){bd=d;b=g;}}return b;}
/* ---------- honks, pecks, sits ---------- */
function prisonHonk(){const P=G.prison;if(P.tankFight&&dist(PR.tank.pos,goose.pos)<4){P.tankFight.n++;if(P.tankFight.n>=3){P.tankFight=null;P.tank=1;sayText(PR.tank,'…Okay. OKAY. Respect, goose. Respect.',true);complete('standup');P.rep.pandas++;P.rep.mob++;}}
 for(const a of PR.actors){const d=dist(a.pos,goose.pos);if(d>7)continue;if(a.guard){if(a===PR.warden)continue;if(P.period==='rec'&&!P.favor.mob&&d<6){P.favor.guardHonks=(P.favor.guardHonks||0)+1;if(P.favor.guardHonks>=3){P.favor.mob=1;toast('<em>The Mob noticed.</em>Talk to Don Quackleone.');}}
   a.annoy=(a.annoy||0)+1;if(a.annoy>=4&&P.capT<=0){a.annoy=0;sayText(a,'That’s it. Back to your cell!',true);a.state='chase';a.alert=6;}else sayText(a,pick(['Knock it off.','Inmate! Quiet!','Do NOT honk at me.']));}
  else if(a.gang&&a.gang!==P.gang&&d<5){P.rep[a.gang]=Math.max(-5,P.rep[a.gang]-1);sayText(a,pick(['Watch it.','You honkin’ at ME?','Big mistake, fish.']));}}}
function prisonPeck(){const P=G.prison,x=goose.pos.x-PX,z=goose.pos.z-PZ;
 if(Math.abs(x-(MYCELL.x+.9))<1.3&&z<-44.4&&z>-46){if(!P.inv.spoon){toast('<em>Hmm.</em>The wall behind the poster sounds hollow. You’d need something to dig with. (Weasel sells spoons.)');return true;}
  if(P.dig>=100){tunnelOut();return true;}P.dig=Math.min(100,P.dig+2.5);PR.poster.rotation.z=.6;PR.hole.visible=true;PR.hole.scale.setScalar(Math.max(.05,P.dig/100));sNoise(goose.pos,{len:.12,type:'highpass',f:2400,vol:.25});goose.peckT=.3;if(P.dig>=100)toast('<em>Breakthrough!</em>Peck the hole again to crawl through.');else if(P.dig%20<2.5)toast(`<em>Digging</em>Tunnel ${Math.round(P.dig)}%`);
  for(const g of PR.guards){if(dist(g.pos,goose.pos)<6&&P.capT<=0&&Math.random()<.25){sayText(g,'What was that noise?',true);g.state='inspect';g.alert=4;}}return true;}
 if(P.period==='work'&&PR.fold.some(f=>Math.hypot(f.x-x,f.z-z)<2.2)){P.folds++;goose.peckT=.25;sTone(goose.pos,300,340,.05,'triangle',.08);if(P.folds%6===0){if(P.foldBread<6){P.foldBread++;P.bread++;toast('<em>+1 bread</em>Six shirts folded.');}else toast('<em>Daily cap.</em>The laundry boss only pays 6 bread a day.');}return true;}
 if(Math.abs(x-40)<1.4&&z>20&&z<28&&PR.soft&&PR.soft.c.h>0){if(!P.inv.cutters){toast('<em>Soft spot.</em>This fence is rusty. Wire cutters would make short work of it.');return true;}PR.soft.c.h=-1;PR.soft.m.visible=false;sNoise(goose.pos,{len:.5,type:'highpass',f:3000,vol:.4});toast('<em>Snip.</em>The fence is open. Now get to the drain pipe in the east wall. Watch the searchlights.');P.inv.cutters=0;return true;}
 return false;}
function tunnelOut(){const P=G.prison;G.cut=1;const f=$('fade');f.style.opacity=1;setTimeout(()=>{goose.pos.set(PX+MYCELL.x+.9,0,PZ-57);goose.h=Math.PI;P.escape={kind:'tunnel'};toast('<em>Outside the wall!</em>Run for the tree line before the searchlights find you.');f.style.opacity=0;},500);}
function prisonUse(){const P=G.prison;if(P.inv.phone){P.inv.phone--;P.phoneT=60;sayText(PR.moses,'…Did you just call a turtle?',true);toast('<em>Ring ring.</em>Sheldon, Rocco and Duncan are causing a scene at the front gate. Guards are busy for a minute.');return true;}return false;}
function prisonV(){const P=G.prison,x=goose.pos.x-PX,z=goose.pos.z-PZ;if(P.inBin){P.inBin=false;goose.pos.set(PX+PR.bin.x+1.2,0,PZ+PR.bin.z);toast('Climbed out of the laundry bin.');return true;}
 if(Math.hypot(x-PR.bin.x,z-PR.bin.z)<2){P.inBin=true;toast('<em>Hidden in the laundry bin.</em>Wait for the truck. Press V to climb out.');return true;}return false;}
function prisonInBed(){const P=G.prison;return P&&Math.hypot(goose.pos.x-PX-MYCELL.bed.x,goose.pos.z-PZ-MYCELL.bed.z)<1.4;}
function addTime(h,why){const P=G.prison;P.sentence+=h;toast(`<em>+${h}h sentence</em>${esc(why)}`,'bad');sTone(null,300,200,.3,'square',.15);}
function caughtInPrison(g,why){const P=G.prison;if(G.cut>0)return;G.cut=1.2;const f=$('fade');f.style.opacity=1;sayText(g,'Back to your cell, goose!',true);P.strikes++;
 const h=P.escape?4:2;setTimeout(()=>{if(goose.holding)dropHeld(true);addTime(h,why||'Out of bounds');if(P.escape){if(P.escape.kind==='tunnel'){P.dig=0;PR.hole.visible=false;PR.poster.rotation.z=0;P.inv.spoon=0;toast('<em>Tunnel found.</em>They filled it in and took your spoon.','bad');}P.escape=null;}
  P.inBin=false;goose.pos.set(PX+MYCELL.x+.6,0,PZ+MYCELL.z+.3);goose.speed=0;goose.push.set(0,0,0);P.lockT=1.2;P.alarm=0;for(const a of PR.guards){a.state='idle';a.alert=0;a.path=[];}f.style.opacity=0;banner('SOLITARY','Locked in your cell','For a while. Think about what you did.');},600);}

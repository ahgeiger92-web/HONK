/* =====================================================================
   WESTHAVEN COUNTY ANIMAL DETENTION CENTER  (a separate map, far away)
   ===================================================================== */
const PX=1000,PZ=0;
const PR={built:false,actors:[],guards:[],inmates:[],cellDoors:[],roofs:[],lights:[],acorns:[],objs:[]};
const PZONES={cellblock:[-55,-12,-46,-8],mess:[-6,22,-46,-24],laundry:[28,56,-46,-24],yard:[-6,40,-6,40],admin:[-55,-25,20,46],walls:[-62,62,-52,52]};
const inZ=(z,x,y)=>{const r=PZONES[z];return x>r[0]&&x<r[1]&&y>r[2]&&y<r[3];};
const CELLW=5;const cellX=i=>-54+CELLW*i+CELLW/2;// 8 cells per row, centers
const CELLS=[];for(let i=0;i<8;i++){CELLS.push({x:cellX(i),z:-43.5,row:'n',i,front:-41,door:null});CELLS.push({x:cellX(i),z:-10.5,row:'s',i,front:-13,door:null});}
const MYCELL=CELLS[6];// north row, 4th cell
const GANGS={pandas:{name:'Trash Pandas',col:0x8d939a,turf:[32,6],leader:null,rep:0,favor:'snack',favorText:'Bring us a contraband snack from the kitchen. Or buy one from Weasel. We do not ask questions.',joinLine:'You’re a Panda now. Nobody touches a Panda.'},
 mob:{name:'Mallard Mob',col:0x2f8a4a,turf:[2,33],leader:null,rep:0,favor:'honkguard',favorText:'Show us some nerve. Honk at a guard three times during rec. Don’t get caught.',joinLine:'Welcome to the Mob, cousin. Family looks after family.'},
 squirrels:{name:'Squirrel Syndicate',col:0xa84a1e,turf:[-1,4],leader:null,rep:0,favor:'acorns',favorText:'Business is nuts. Bring me three acorns from under the old oak. Carry ’em one at a time and talk to me.',joinLine:'You’re in the Syndicate. We’ll put you on the nut ledger.'},
 possums:{name:'Possum Posse',col:0x6a3a8a,turf:[31,33],leader:null,rep:0,favor:'playdead',favorText:'Prove you’re one of us. Play dead (sit with Z) right next to a guard for six seconds. It’s an art.',joinLine:'*plays dead in approval* …You’re Posse now.'}};
const PRSHOP=[['spoon','A spoon',6,'Dig. Slowly. Behind the poster in your cell.'],['cutters','Wire cutters',12,'There’s a soft spot in the yard fence on the east side. Then the drain pipe.'],['snack','Contraband snack',2,'Panda currency.'],['cap','Guard’s cap',9,'Guards ignore you for a minute and a half.'],['phone','Smuggled phone',14,'Call in your friends from town. Guards will be busy for a while.'],['schedule','Laundry truck schedule',3,'Information is also contraband.']];
function pp(x,z){return V(PX+x,0,PZ+z);}
function pIn(z){return inZ(z,goose.pos.x-PX,goose.pos.z-PZ);}
/* ---------- critters ---------- */
function critter(sp){const g=new THREE.Group();const fur=M(sp.c,{roughness:.95}),bel=M(sp.belly||sp.c,{roughness:.95}),dk=M(sp.dark||0x1a1a1a,{roughness:.9}),or=M(0xf07a1a,{roughness:.8});const s=sp.s||1;const legs=[];let head;
 if(sp.bird){const b=sph(.24,fur,0,.42,0,g,14,10);b.scale.set(.85,.8,1.25);const jb=cyl(.235,.235,.14,or,0,.42,0,g,14);jb.scale.set(.9,1,1.3);jb.rotation.x=Math.PI/2;
  head=new THREE.Group();head.position.set(0,.78,.18);g.add(head);cyl(.06,.08,.3,fur,0,-.14,-.02,head,8);sph(.12,sp.headC?M(sp.headC,{roughness:.6}):fur,0,0,0,head,12,10);const bill=box(.09,.05,.17,M(sp.bill||0xf2b134),0,-.02,.13,head);if(sp.hook){bill.scale.set(1,1.6,.8);}sph(.02,dk,.07,.03,.06,head,6,6);sph(.02,dk,-.07,.03,.06,head,6,6);
  for(const x of [-.08,.08]){const l=new THREE.Group();l.position.set(x,.24,0);g.add(l);cyl(.018,.018,.24,M(sp.bill||0xf2b134),0,-.12,0,l,5);box(.08,.02,.1,M(sp.bill||0xf2b134),0,-.24,.04,l);legs.push(l);}
  for(const x of [-1,1]){const w=sph(.15,fur,x*.2,.46,-.03,g,10,8);w.scale.set(.35,.7,1.2);}}
 else if(sp.shell){const sh=mesh(new THREE.SphereGeometry(.42,16,10,0,Math.PI*2,0,Math.PI/2),M(0x5a6b3a,{roughness:.7}),0,.18,0,g);sh.scale.set(1,.75,1.2);const rim=cyl(.43,.43,.08,or,0,.2,0,g,16);rim.scale.z=1.2;
  head=new THREE.Group();head.position.set(0,.28,.55);g.add(head);sph(.12,fur,0,0,0,head,10,8);sph(.02,dk,.06,.04,.09,head,6,6);sph(.02,dk,-.06,.04,.09,head,6,6);
  for(const [x,z] of [[-.3,.3],[.3,.3],[-.3,-.3],[.3,-.3]]){const l=new THREE.Group();l.position.set(x,.16,z);g.add(l);cyl(.07,.07,.16,fur,0,-.08,0,l,6);legs.push(l);}}
 else{const L=sp.long||1;const b=sph(.22,fur,0,.36,0,g,14,10);b.scale.set(sp.wide||.9,.85,1.35*L);const jb=cyl(.2,.2,.2*L,or,0,.36,-.02,g,14);jb.scale.set((sp.wide||.9)*1.05,1,.95);jb.rotation.x=Math.PI/2;
  const be=sph(.15,bel,0,.3,.05,g,10,8);be.scale.set(.9,.6,1.3*L);
  head=new THREE.Group();head.position.set(0,.5,.3*L+.06);g.add(head);sph(.15,fur,0,0,0,head,12,10);const sn=cone(.08,sp.snout||.16,M(sp.snoutC||sp.c),0,-.03,.15,head,8);sn.rotation.x=Math.PI/2;sph(.025,dk,0,-.03,.15+(sp.snout||.16)/2,head,6,6);
  if(sp.mask){const m=box(.27,.07,.05,M(sp.mask),0,.03,.12,head);}for(const x of [-.06,.06])sph(.022,M(0x0d0d0d),x,.04,.13,head,6,6);
  for(const x of [-1,1]){const e=sp.floppy?box(.07,.14,.04,dk,x*.13,-.02,0,head):cone(.05,sp.ear||.1,sp.earC?M(sp.earC):fur,x*.09,.13,-.02,head,6);if(sp.floppy)e.rotation.z=x*.3;else e.rotation.z=-.25*x;}
  for(const [x,z] of [[-.12,.18*L],[.12,.18*L],[-.12,-.18*L],[.12,-.18*L]]){const l=new THREE.Group();l.position.set(x,.24,z);g.add(l);cyl(.04,.035,.24,sp.legC?M(sp.legC):fur,0,-.12,0,l,6);legs.push(l);}
  if(sp.tail==='ringed'){for(let i=0;i<5;i++){const t=cyl(.05,.05,.09,i%2?dk:fur,0,.36+i*.02,-.32*L-i*.08,g,8);t.rotation.x=1.2;}}
  else if(sp.tail==='bushy'){const t=sph(.13,fur,0,.6,-.32*L,g,10,8);t.scale.set(.8,1.8,.7);t.rotation.x=-.3;}
  else if(sp.tail==='thin'){const t=cyl(.02,.012,.4,M(sp.tailC||0xe8b0b0),0,.32,-.45*L,g,5);t.rotation.x=1.3;}
  else if(sp.tail==='curly'){const t=mesh(new THREE.TorusGeometry(.05,.015,5,10,4.5),fur,0,.42,-.33*L,g);}
  else if(sp.tail==='stub'){sph(.05,fur,0,.42,-.31*L,g,6,6);}}
 mergeKids(g);mergeKids(head);const band=new THREE.Group();head.add(band);band.visible=false;g.scale.setScalar(s);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return {g,legs,head,band};}
function mergeKids(grp){const by=new Map();const kids=grp.children.filter(o=>o.isMesh);for(const o of kids){o.updateMatrix();let g=o.geometry.clone();g.applyMatrix4(o.matrix);if(g.index)g=g.toNonIndexed();if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));const k=o.material.uuid;if(!by.has(k))by.set(k,{mat:o.material,geos:[]});by.get(k).geos.push(g);grp.remove(o);}
 for(const {mat,geos} of by.values()){let n=0;for(const g of geos)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;for(const g of geos){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('uv',new THREE.BufferAttribute(U,2));bg.computeBoundingSphere();const m=new THREE.Mesh(bg,mat);m.castShadow=true;m.receiveShadow=true;grp.add(m);}}
function setBandana(a,hex){const b=a.mesh.band;b.clear();if(!hex){b.visible=false;return;}const t=mesh(new THREE.TorusGeometry(.14,.03,6,14),M(hex,{roughness:.8}),0,-.08,0,b,false);t.rotation.x=Math.PI/2+.25;b.visible=true;}
const SPEC={raccoon:{c:0x8d939a,belly:0xb8bcc0,mask:0x1a1a1a,tail:'ringed',ear:.1,snoutC:0xe8e8e8},duck:{c:0xf2efe6,headC:0x1f6e43,bill:0xf2b134,bird:true},squirrel:{c:0xa8582a,belly:0xe8c9a0,tail:'bushy',ear:.12,snout:.1,s:.85},possum:{c:0xb8b8b0,belly:0xe8e8e0,earC:0x222222,snoutC:0xf0c0c8,tail:'thin',snout:.2,long:1.15},
 ferret:{c:0xd8c8a8,mask:0x5a4a3a,long:1.6,wide:.7,tail:'thin',tailC:0xc8b898,snout:.11},tortoise:{c:0x8a8a5a,shell:true,s:1.1},bulldog:{c:0xc8a070,belly:0xf0e0c8,floppy:true,dark:0x6a4a3a,wide:1.25,snout:.06,tail:'stub',s:1.35},parrot:{c:0x2ecc40,headC:0xe74c3c,bill:0x333333,bird:true,hook:true,s:.85},rabbit:{c:0xd8d0c4,belly:0xf4f0ea,ear:.24,earC:0xe8c0c0,tail:'stub',snout:.07,snoutC:0xe8c0c0,s:.85},skunk:{c:0x1a1a1a,belly:0xf4f4f4,mask:0xf4f4f4,tail:'bushy',ear:.08,snout:.12,s:.9},beaver:{c:0x7a5230,belly:0x9a7250,tail:'stub',ear:.06,snout:.08,wide:1.1,s:1.05},chicken:{c:0xf6f4ee,headC:0xf6f4ee,bill:0xf2b134,bird:true,s:.85},fox:{c:0xd2691e,belly:0xf4ead8,tail:'bushy',ear:.14,snout:.2,s:.95},pig:{c:0xf0b8b0,snout:.05,snoutC:0xe8a0a0,floppy:true,dark:0xe0a0a0,tail:'curly',wide:1.15,s:1.25},owl:{c:0x8a6a4a,headC:0x9a7a5a,bill:0x3a3a3a,bird:true,s:1.05}};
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
function pActor(o){const a=Object.assign({pos:pp(o.at[0],o.at[1]),rot:rand(0,6),spd:0,sayCD:0,bubbleT:0,h2:o.guard?1.9:1.1,path:[],wait:0,state:'idle',t:0},o);
 if(o.guard){a.h=makeHuman(o.look);a.h.g.position.copy(a.pos);}else{a.mesh=critter(SPEC[o.sp]);scene.add(a.mesh.g);a.mesh.g.position.copy(a.pos);if(o.gang)setBandana(a,GANGS[o.gang].col);}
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
 const gl={skin:0xe0b18f,shirt:0x56606b,pants:0x2b3138,cap:0x2b3138,badge:true,shoes:0x111111};
 const guards=[['Officer Pruitt',[-33,-27],[[-50,-27],[-16,-27]]],['Officer Mendez',[8,-18],[[0,-18],[24,-18],[50,-18],[24,-18]]],['Officer Kowal',[17,18],[[2,2],[34,2],[34,36],[2,36]]],['Sgt. Boone',[46,46],[[44,45],[20,45],[20,46],[44,45]]]];
 guards.forEach(([nm,at,patrol],i)=>pActor({id:'guard'+i,name:nm,guard:true,look:Object.assign({},gl,{skin:[0xe0b18f,0xb57d55,0xf0c9a8,0x8a5a3c][i]}),at,patrol,pi:0,vidx:i+2,vrate:[1,.9,1.1,.85][i],lines:['Move along, inmate.','Keep it moving.','Don’t make me write you up.']}));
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
 pts.push([x,z]);a.path=pts;}
function aWalk(a,sp,dt){if(!a.path.length){a.spd=0;return true;}const [tx,tz]=a.path[0];const dx=PX+tx-a.pos.x,dz=PZ+tz-a.pos.z,d=Math.hypot(dx,dz);if(d<.35){a.path.shift();if(!a.path.length){a.spd=0;return true;}return false;}
 const want=Math.atan2(dx,dz);a.rot+=clamp(angD(a.rot,want),-7*dt,7*dt);const s=Math.min(sp,d/dt);a.pos.x+=Math.sin(a.rot)*s*dt;a.pos.z+=Math.cos(a.rot)*s*dt;collide(a.pos,a.guard?.3:.25,0);a.spd=s;return false;}
/* ---------- where everyone wants to be ---------- */
function spotFor(a,period){const i=PR.inmates.indexOf(a);
 if(period==='lockdown'||period==='wake'){const c=CELLS[a.cell];return [c.x+(a===PR.moses?-1.2:rand(-1.6,1.6)),c.z+rand(-1.2,1.2)];}
 if(a===PR.chef)return [rand(2,14),-44.6];
 if(period==='breakfast'||period==='lunch'||period==='dinner'){const t=PR.tables[i%PR.tables.length];return [t.x+rand(-2.2,2.2),t.z+(i%2?1.2:-1.2)];}
 if(period==='rec'){if(a.gang){const t=GANGS[a.gang].turf;const r=a.leader?2:5.5;return [clamp(t[0]+rand(-r,r),-4,38),clamp(t[1]+rand(-r,r),-4,38)];}if(a===PR.weasel)return [38,-3];if(a===PR.tank)return [8+rand(-2,2),24+rand(-2,2)];if(a===PR.polly)return [20+rand(-6,6),12+rand(-6,6)];if(a===PR.moses)return [12,38];return [rand(2,36),rand(2,36)];}
 if(period==='work'){if(a===PR.weasel)return [52,-30];if(i%3===0)return [PR.fold[i%2].x+rand(-1,1),-35.4];return [rand(-50,-18),rand(-36,-18)];}
 if(a===PR.weasel)return [-17,-37];if(a===PR.hoot)return [-52,-20];return [rand(-50,-18),rand(-37,-17)];}
/* ---------- state ---------- */
function prisonState(){return G.prison;}
function enterPrison(reason){if(G.prison)return;showLoader('WESTHAVEN COUNTY ANIMAL DETENTION CENTER',reason==='busted'?'Booked by Westhaven PD':'Transferred by Animal Control',()=>enterPrisonNow(reason));}
function enterPrisonNow(reason){buildPrison();if(DRV.car)exitCar();if(goose.holding)dropHeld(true);
 for(const r of RESP.slice()){if(r.car!==DRV.car)scene.remove(r.car.g);for(const m of r.crew)scene.remove(m.h.g);}RESP.length=0;HELI.on=false;HELI.g.visible=false;HELI.spot.intensity=0;HELI.cone.visible=false;
 if(DALE.active){DALE.active=false;DALE.h.g.visible=false;DALE.cmode='leave';}for(const f of FRIENDS)f.follow=false;
 const lvl=G.level;const sentence=Math.round(16+Math.max(0,lvl-4)*3+(reason==='busted'?2:0));
 G.prison={reason,sentence,served:0,bread:2,inv:{},rep:{pandas:0,mob:0,squirrels:0,possums:0},gang:null,period:null,lastT:G.time,dig:0,folds:0,foldBread:0,day:0,strikes:0,lockT:0,alarm:0,capT:0,phoneT:0,favor:{},tank:0,inBin:false,escape:null,mealBread:{},seen:false,townEquip:Object.assign({},SAVE.equip),townMenace:G.menace};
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
function leavePrisonNow(how){const P=G.prison;if(!P)return;G.prison=null;$('mapwrap').classList.remove('prison');closeDlg();
 for(const o of PR.acorns)if(!o.gone){o.gone=true;o.mesh.visible=false;}if(goose.holding)dropHeld(true);
 SAVE.equip=P.townEquip;if(how==='escape'){for(const w of WARD)if(w.slot==='body')delete SAVE.equip[w.id];SAVE.equip.jumpsuit=true;}applyLook();
 if(how==='escape'){goose.pos.set(-60,0,114);goose.h=Math.PI;G.menace=135;G.lastChaos=G.t;complete('shawshank');post('Channel 5 News','BREAKING: The Westhaven goose has ESCAPED from County Animal Detention. Police say it is “wearing a little orange jumpsuit.”');}
 else{goose.pos.set(ACHQ.x,0,ACHQ.z+11);goose.h=0;G.menace=0;complete('timeserved');post('County Animal Control','Goose released after serving its sentence. It looked us dead in the eye the whole time.');}
 goose.speed=0;goose.push.set(0,0,0);goose.sit=false;goose.sleep=false;goose.air=false;goose.vy=0;cam.yaw=0;G.level=levelOf(G.menace);G.cut=0;}
/* ---------- loading screen ---------- */
const TIPS=['Bread is the currency inside. Work the laundry, do favors, win at cards.','Weasel can get you things. Polly the parrot tells the guards everything.','The jumpsuit keeps your wings tucked. One hop is all you get.','Join a gang and they’ll have your back in the yard.','Prof. Hoot is a terrible owl but a decent lawyer.','The laundry truck leaves through the south gate every morning.','Sleep in your bunk at night (Z) and the hours fly by.'];
function showLoader(title,sub,mid){const L=$('loader');$('ltitle').textContent=title;$('lsub').textContent=sub;$('ltip').textContent=pick(TIPS);L.classList.add('show');const bar=$('lbar');bar.style.width='0%';G.loading=true;let p=0;
 const step=()=>{p+=rand(6,16);bar.style.width=Math.min(100,p)+'%';if(p>=50&&mid){const f=mid;mid=null;try{f();}catch(e){console.error(e);}}if(p<100)setTimeout(step,rand(90,200));else setTimeout(()=>{L.classList.remove('show');G.loading=false;},350);};setTimeout(step,250);}
/* ---------- dialog ---------- */
let DLG=null;function showDlg(who,text,opts){DLG={opts:opts||[]};$('pdname').textContent=who;$('pdtext').textContent=text;$('pdopts').innerHTML=(opts||[]).map((o,i)=>`<button data-i="${i}"><b>${i+1}</b>${esc(o[0])}</button>`).join('')+`<button data-i="x" class="dx"><b>Esc</b>Leave</button>`;$('pdlg').classList.add('show');G.dlg=true;for(const k in keys)keys[k]=false;}
function closeDlg(){DLG=null;$('pdlg').classList.remove('show');G.dlg=false;}
function dlgPick(i){if(!DLG)return;const o=DLG.opts[i-1];if(!o)return;closeDlg();o[1]();}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#pdopts button');if(!b)return;const i=b.dataset.i;if(i==='x')closeDlg();else dlgPick(+i+1);});
/* ---------- talking (T) ---------- */
function nearestActor(r){let b=null,bd=r;for(const a of PR.actors){const d=dist(a.pos,goose.pos);if(d<bd){bd=d;b=a;}}return b;}
function prisonTalk(){const P=G.prison,a=nearestActor(3);if(!a){toast('<em>Nobody here.</em>Walk up to someone and press T.');return;}a.rot=Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z);
 if(a===PR.weasel)return weaselShop(a);
 if(a===PR.moses)return showDlg('Moses',mosesTip(),P.inv.phone?[['Use the smuggled phone',prisonUse]]:[]);
 if(a===PR.hoot){const can=P.sentence-P.served>4;return showDlg('Prof. Hoot','For six bread, I file a motion. Four hours off your sentence. Motions are my passion.',can?[['Pay 6 bread',()=>{if(P.bread<6){sayText(a,'No bread, no motion. Hoo.',true);return;}P.bread-=6;P.sentence-=4;sTone(null,500,800,.2,'sine',.2);toast('<em>Motion granted.</em>4 hours off your sentence.');sayText(a,'Motion granted! I love the law.',true);}]]:[]);}
 if(a===PR.chef){const per=P.period;const meal=['breakfast','lunch','dinner'].includes(per);return showDlg('Chef Hamhock',meal?'You wanna help in my kitchen? Fine. Here. Don’t tell the warden.':'Kitchen’s closed. Come back at mealtime.',meal&&!P.mealBread[P.day+per]?[['Take the bread roll',()=>{P.mealBread[P.day+per]=1;P.bread++;toast('<em>+1 bread</em>Kitchen perks.');}],['Swipe a snack while he isn’t looking',()=>{if(Math.random()<.5){P.inv.snack=(P.inv.snack||0)+1;toast('<em>Got it.</em>One contraband snack.');}else{sayText(a,'HEY. I SAW THAT.',true);addTime(1,'Stealing from the kitchen');}}]]:[]);}
 if(a===PR.polly)return showDlg('Polly','SQUAWK! Pretty bird! Polly sees everything! Polly tells the guards everything! SQUAWK!',[]);
 if(a===PR.tank)return tankTalk(a);
 if(a.guard){if(a===PR.warden)return showDlg('Warden Grimsby','This is a correctional facility, not a petting zoo. Serve your time quietly and you’ll be out before you know it. Cause trouble and I’ll make it longer.',[]);return showDlg(a.name,pick(['Move along, inmate.','I’ve got my eye on you, goose.','Keep it moving.']),[]);}
 if(a.gang){const gg=GANGS[a.gang];if(!a.leader)return showDlg(a.name+' · '+gg.name,P.gang===a.gang?'You’re family. Talk to '+gg.leader.name+' if you need somethin’.':pick(a.lines),[]);return gangTalk(a,gg);}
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
 showDlg('Tank','New fish. Your bread. Hand it over.',[['Hand it over',()=>{P.bread=0;P.tank=.5;sayText(a,'Smart fish.',true);}],['Honk in his face (honk 3 times, fast)',()=>{P.tankFight={t:5,n:0};sayText(a,'Oh, you wanna go?',true);toast('<em>Standoff!</em>HONK (Q) three times before he loses patience.');}]]);}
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
 if(P.period==='work'&&PR.fold.some(f=>Math.hypot(f.x-x,f.z-z)<2.2)){P.folds++;goose.peckT=.25;sTone(goose.pos,300,340,.05,'triangle',.08);if(P.folds%6===0){if(P.foldBread<6){P.foldBread++;P.bread++;toast('<em>+1 bread</em>Folded six shirts. Riveting.');}else toast('<em>Daily cap.</em>The laundry boss only pays 6 bread a day.');}return true;}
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
/* ---------- the big update ---------- */
function prisonUpdate(dt){const P=G.prison;const t=G.time;const per=pPeriod(t);const dh=((t-P.lastT)+24)%24;P.lastT=t;if(dh<2){P.served+=dh;}
 if(per!==P.period){const prev=P.period;P.period=per;if(prev){banner('COUNTY DETENTION',PNAMES[per],PANN[per]);sTone(null,660,660,.18,'sine',.12);setTimeout(()=>sTone(null,520,520,.3,'sine',.12),220);}if(per==='wake'){P.day++;P.foldBread=0;spawnAcorns();}
  for(const a of PR.inmates){a.state='go';const s=spotFor(a,per);if(per==='lockdown'&&dist(a.pos,goose.pos)>14){a.pos.set(PX+s[0],0,PZ+s[1]);a.path=[];}else planTo(a,s[0],s[1]);}}
 if(P.served>=P.sentence&&!P.leaving){P.leaving=true;banner('TIME SERVED','You’re free to go','The guards walk you to the gate.');setTimeout(()=>leavePrison('release'),1500);return;}
 const x=goose.pos.x-PX,z=goose.pos.z-PZ;const area=pArea(x,z);
 // doors
 const lock=per==='lockdown'||P.lockT>0;if(P.lockT>0)P.lockT=Math.max(0,P.lockT-dt/20);
 for(const c of CELLS){const want=lock?0:1;if(c===MYCELL&&P.lockT>0)c.door.want=0;else c.door.want=want;if(c.door.open!==c.door.want){c.door.open=approach(c.door.open,c.door.want,dt*1.2);if(c.door.open===c.door.want)sNoise(pp(c.x,c.front),{len:.4,type:'lowpass',f:500,vol:.35});}
  c.door.g.position.x=PX+c.x+c.door.open*1.3;c.door.c.h=c.door.open>.6?-1:3.4;}
 PR.ygate.open=approach(PR.ygate.open,per==='rec'?1:0,dt);PR.ygate.g.position.x=PX+16+PR.ygate.open*3.8;PR.ygate.c.h=PR.ygate.open>.7?-1:40;
 // laundry truck
 truckUpdate(dt,t);
 // roofs: hide the one you're under
 for(const r of PR.roofs)r.m.visible=!(x>r.x0-.5&&x<r.x1+.5&&z>r.z0-.5&&z<r.z1+.5);
 // searchlights
 const night=t<6.5||t>19;for(const s of PR.search){s.a+=dt*.35;const R=night?26:22;const cx=s.tx*.72,cz=s.tz*.72;s.x=cx+Math.cos(s.a)*R*.6+Math.sin(s.a*.7)*8;s.z=cz+Math.sin(s.a*1.3)*R*.5;s.m.position.set(PX+s.x,.06,PZ+s.z);s.m.material.opacity=night?.38:.16;}
 // where is the goose allowed?
 const ok=allowed(per);const inMine=area==='cell'+CELLS.indexOf(MYCELL);let legal=ok.includes(area)||(area.startsWith('cell')&&area!=='cellblock'&&ok.includes('cellblock'))||(inMine&&true)||(area==='court'&&per!=='lockdown');
 if(area==='nomans'||area==='outside'||area==='admin')legal=false;if(P.inBin)legal=true;
 P.capT=Math.max(0,P.capT-dt);P.phoneT=Math.max(0,P.phoneT-dt);if(P.tankFight){P.tankFight.t-=dt;if(P.tankFight.t<=0){P.tankFight=null;P.bread=Math.max(0,P.bread-3);goose.push.set(Math.sin(PR.tank.rot)*6,0,Math.cos(PR.tank.rot)*6);sayText(PR.tank,'Too slow, fish. I’ll take that bread.',true);}}
 // searchlight spotting
 if(area==='nomans'||area==='outside'){for(const s of PR.search){if(Math.hypot(s.x-x,s.z-z)<3.6&&P.alarm<=0){P.alarm=12;toast('<em>SPOTTED!</em>The searchlight found you. RUN.','bad');for(const g of PR.guards)if(g!==PR.warden){g.state='chase';g.alert=12;}}}}
 if(P.alarm>0){P.alarm-=dt;PR.alarmL.intensity=Math.sin(G.t*10)>0?3:0;if(AC&&G.t>(P.sirT||0)){P.sirT=G.t+.5;sTone(null,P.sirHi?880:660,P.sirHi?660:880,.45,'sawtooth',.05);P.sirHi=!P.sirHi;}}else PR.alarmL.intensity=0;
 // escapes
 if(P.escape&&P.escape.kind==='tunnel'&&(Math.abs(x)>76||Math.abs(z)>76)){P.escape=null;escaped('tunnel');return;}
 if(P.inBin){}else if(area==='outside'&&!P.escape){P.escape={kind:'pipe'};}
 if(Math.hypot(x-PR.drain.x,z-PR.drain.z)<1.3&&!PR.soft.m.visible){goose.pos.set(PX+66,0,PZ+30);P.escape={kind:'pipe'};toast('<em>Through the pipe!</em>Now get to the tree line.');}
 if(!P.inBin&&P.escape&&P.escape.kind==='pipe'&&(Math.abs(x)>80||Math.abs(z)>80)){P.escape=null;escaped('pipe');return;}
 if(P.inBin&&!PR.truck.took){goose.pos.set(PX+PR.bin.x,.4,PZ+PR.bin.z);goose.speed=0;goose.sit=true;}
 // actors
 for(const a of PR.actors)actorUpdate(a,dt,per,legal,area);
 PR.cullT=(PR.cullT||0)-dt;if(PR.cullT<=0){PR.cullT=.4;for(const a of PR.actors){const o=a.guard?a.h.g:a.mesh.g;const far=dist(a.pos,camera.position)>55;if(o._far!==far){o._far=far;o.traverse(q=>q.layers.set(far?1:0));}}}
 // gang shakedowns in the yard
 if(per==='rec'&&area==='yard'){for(const k in GANGS){const gg=GANGS[k];if(P.gang===k||P.rep[k]>=0)continue;if(Math.hypot(x-gg.turf[0],z-gg.turf[1])<7){const m=PR.inmates.filter(a=>a.gang===k).sort((p,q)=>dist(p.pos,goose.pos)-dist(q.pos,goose.pos))[0];if(m&&m.state!=='shake'){m.state='shake';m.t=6;sayText(m,'Turf toll, fish!',true);}}}}
 // play dead favor
 if(!P.favor.possums&&goose.sit&&!goose.sleep){const g=nearestGuard();if(g&&dist(g.pos,goose.pos)<5){P.favor.deadT=(P.favor.deadT||0)+dt;if(P.favor.deadT>6){P.favor.possums=1;toast('<em>Convincing.</em>The Possum Posse saw that. Talk to Dead-Eye.');}}else P.favor.deadT=0;}
 // wings tucked, stamina, etc.
 if(goose.pos.y>3.6&&!goose.onCar)goose.vy=Math.min(goose.vy,0);}
function escaped(kind){const P=G.prison;banner('ESCAPED','You did it',kind==='laundry'?'Out the front gate in a pile of towels.':kind==='tunnel'?'Through the tunnel and into the woods.':'Through the drain and into the woods.');sFanfare();P.leaving=true;setTimeout(()=>leavePrison('escape'),1600);}
function truckUpdate(dt,t){const T=PR.truck,P=G.prison;if(!T)return;const c=T.c;const arrive=t>=9.5&&t<10.25;
 if(T.state==='away'&&arrive){T.state='in';T.pos.set(PX+45,0,PZ+110);c.g.visible=true;}
 const tgtIn=pp(46,-17),out=pp(45,115);
 if(T.state==='in'){PR.gate.open=approach(PR.gate.open,1,dt*.5);const d=dist(T.pos,tgtIn);if(d>.5){const a=Math.atan2(tgtIn.x-T.pos.x,tgtIn.z-T.pos.z);T.hd=a;const s=Math.min(6,d);T.pos.x+=Math.sin(a)*s*dt;T.pos.z+=Math.cos(a)*s*dt;}else{T.hd=Math.PI;if(!arrive)T.state='leave';}}
 if(T.state==='leave'){const d=dist(T.pos,out);if(P.inBin&&!T.took){T.took=true;}const a=Math.atan2(out.x-T.pos.x,out.z-T.pos.z);T.hd=a;T.pos.x+=Math.sin(a)*Math.min(7,d)*dt;T.pos.z+=Math.cos(a)*Math.min(7,d)*dt;if(T.took&&T.pos.z-PZ>60){T.took=false;P.inBin=false;escaped('laundry');}if(d<1){T.state='away';c.g.visible=false;}}
 if(T.state!=='in'&&T.state!=='leave')PR.gate.open=approach(PR.gate.open,0,dt*.5);
 PR.gate.m.position.x=PX+45+PR.gate.open*9.5;PR.gate.c.h=PR.gate.open>.8?-1:40;c.g.position.copy(T.pos);c.g.rotation.y=T.hd;c.pos=T.pos;
 if(P.inBin&&T.state==='leave'&&!T.took){T.took=true;}if(P.inBin&&T.took){goose.pos.copy(T.pos).add(V(0,1.2,0));}}
function actorUpdate(a,dt,per,legal,area){const P=G.prison;a.sayCD-=dt;a.t-=dt;let mode='idle';
 if(a.guard){const busy=P.phoneT>0&&a!==PR.warden;const disg=P.capT>0;const gd=dist(a.pos,goose.pos);
  if(busy){if(!a.path.length||a.state!=='gate'){a.state='gate';planTo(a,-20+rand(-3,3),30+rand(-3,3));}aWalk(a,3.6,dt);}
  else if(a.state==='chase'){a.alert-=dt;const vis=!P.inBin;if(vis){a.path=[[goose.pos.x-PX,goose.pos.z-PZ]];aWalk(a,4.5,dt);if(gd<1.1&&!goose.air){caughtInPrison(a,P.escape?'Escape attempt':'Out of bounds');}}if(a.alert<=0||(legal&&P.alarm<=0&&gd>4)){a.state='idle';a.path=[];sayText(a,legal?'Hmph. Stay where you belong.':'Lost him.',true);}if(a.sayCD<=0&&Math.random()<dt*.6){sayText(a,pick(['STOP RIGHT THERE!','Inmate! Freeze!','Get back here, goose!']));}}
  else if(a.state==='inspect'){a.alert-=dt;a.path=[[MYCELL.x,-39]];aWalk(a,2.4,dt);if(a.alert<=0)a.state='idle';}
  else{if(!legal&&!disg&&gd<13&&!goose.hidden){a.state='chase';a.alert=8;sayText(a,'HEY! Where do you think you’re going?!',true);}
   else if(a.wait>0){a.wait-=dt;a.spd=0;}else{if(!a.path.length){a.pi=(a.pi+1)%a.patrol.length;const p=a.patrol[a.pi];planTo(a,p[0],p[1]);}if(aWalk(a,1.3,dt))a.wait=rand(2,5);}}
  a.h.g.position.set(a.pos.x,Math.max(0,surfaceY(a.pos.x,a.pos.z,.1)),a.pos.z);a.h.g.rotation.y=a.rot;animHuman(a.h,dt,a.spd>.2?'walk':'idle',a.spd,G.t);return;}
 // inmates
 if(a.state==='shake'){const gd=dist(a.pos,goose.pos);a.path=[[goose.pos.x-PX,goose.pos.z-PZ]];aWalk(a,3.4,dt);
  if(P.gang){const mine=PR.inmates.find(b=>b.gang===P.gang&&dist(b.pos,a.pos)<6);if(mine){a.state='go';const s=spotFor(a,per);planTo(a,s[0],s[1]);sayText(mine,'Back off. The goose is with us.',true);puff(a.pos,4,0xa8906a);}}
  if(gd<.9&&a.state==='shake'){P.bread=Math.max(0,P.bread-1);goose.push.set(Math.sin(a.rot)*5,0,Math.cos(a.rot)*5);sayText(a,'That’s the turf toll. Now scram.',true);a.state='go';const s=spotFor(a,per);planTo(a,s[0],s[1]);}if(a.t<=0){a.state='go';const s=spotFor(a,per);planTo(a,s[0],s[1]);}}
 else if(a===PR.tank&&per==='rec'&&P.tank===0&&!P.tankFight&&!DLG){const gd=dist(a.pos,goose.pos);if(area==='yard'&&gd<14){a.path=[[goose.pos.x-PX,goose.pos.z-PZ]];aWalk(a,2.6,dt);if(gd<2.2){a.spd=0;tankTalk(a);}}else if(aWalk(a,1.2,dt)){a.wait=rand(2,5);}}
 else{if(a.wait>0){a.wait-=dt;a.spd=0;}else if(aWalk(a,a===PR.moses?1.1:a.path.length>1?2.8:1.5,dt)){if(per!=='lockdown'&&per!=='wake'&&!['breakfast','lunch','dinner'].includes(per)&&Math.random()<.5){const s=spotFor(a,per);planTo(a,s[0],s[1]);a.wait=rand(3,9);}else a.wait=rand(5,12);}}
 if(a.sayCD<=0&&dist(a.pos,goose.pos)<5&&Math.random()<dt*.15)sayText(a,pick(a.lines));
 // look at the goose when close
 const gd=dist(a.pos,goose.pos);if(gd<4&&a.spd<.1)a.rot+=clamp(angD(a.rot,Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z)),-3*dt,3*dt);
 const m=a.mesh;m.g.position.set(a.pos.x,Math.max(0,surfaceY(a.pos.x,a.pos.z,.1)),a.pos.z);m.g.rotation.y=a.rot;const sw=Math.sin(G.t*a.spd*7)*.6*Math.min(1,a.spd);m.legs.forEach((l,i)=>l.rotation.x=(i%2?sw:-sw)*(m.legs.length===2?1:(i<2?1:-1)));m.g.position.y+=Math.abs(Math.sin(G.t*a.spd*7))*.04*Math.min(1,a.spd);m.head.rotation.x=a.spd<.1&&per.match(/fast|lunch|dinner/)?.3+Math.sin(G.t*3+a.cell)*.15:0;}
function spawnAcorns(){for(const o of PR.acorns)if(!o.gone&&!o.heldBy){o.gone=true;o.mesh.visible=false;}PR.acorns=PR.acorns.filter(o=>!o.gone);for(let i=PR.acorns.length;i<5;i++){const a=rand(0,6.28),r=rand(1.2,3.2);const o=addObj('acorn','Acorn',PX-1+Math.cos(a)*r,0,PZ+3+Math.sin(a)*r,'none',{});PR.acorns.push(o);}}
function prisonHud(){const P=G.prison;const left=Math.max(0,P.sentence-P.served);$('lvname').textContent='INMATE · '+(P.gang?GANGS[P.gang].name:'New fish');pips.forEach(p=>p.className='pip');$('mbar').firstChild.style.width=clamp(P.served/P.sentence*100,0,100)+'%';
 const per=P.period||pPeriod(G.time);const inv=Object.entries(P.inv).filter(([k,v])=>v>0).map(([k])=>PRSHOP.find(s=>s[0]===k)[1]).join(', ');
 $('status').textContent=`${PNAMES[per]} · Bread: ${P.bread} · ${Math.floor(left)}h ${Math.round((left%1)*60)}m left`+(inv?` · Have: ${inv}`:'')+(P.dig>0&&P.dig<100?` · Tunnel ${Math.round(P.dig)}%`:'')+(P.capT>0?' · Disguised':'')+(P.inBin?' · Hiding in the laundry bin':'');
 $('day').textContent='COUNTY DETENTION · '+PNAMES[per];}

function prisonPrompt(){const P=G.prison,x=goose.pos.x-PX,z=goose.pos.z-PZ;if(P.inBin)return '<span class="kbd">V</span> Climb out of the laundry bin';
 const a=nearestActor(2.6);if(a)return `<span class="kbd">T</span> Talk to ${esc(a.name)}`;
 if(Math.abs(x-(MYCELL.x+.9))<1.3&&z<-44.4&&z>-46)return P.inv.spoon?(P.dig>=100?'<span class="kbd">Click</span> Crawl into the tunnel':'<span class="kbd">Click</span> Dig behind the poster'):'The wall behind the poster sounds hollow…';
 if(prisonInBed()&&!goose.sit)return 'Your bunk. <span class="kbd">Z</span> sleep (time passes faster)';
 if(Math.hypot(x-PR.bin.x,z-PR.bin.z)<2)return '<span class="kbd">V</span> Hide in the laundry bin';
 if(P.period==='work'&&PR.fold.some(f=>Math.hypot(f.x-x,f.z-z)<2.2))return '<span class="kbd">Click</span> Fold laundry (bread every 6)';
 if(Math.abs(x-40)<1.6&&z>20&&z<28&&PR.soft.c.h>0)return P.inv.cutters?'<span class="kbd">Click</span> Cut the fence':'This section of fence is rusty…';
 if(Math.hypot(x-PR.drain.x,z-PR.drain.z)<3)return 'The drain pipe. Squeeze through!';return null;}
function drawPrisonMap(){const W=380,c=W/2,k=G.bigMap?2.4:3.4;mg.clearRect(0,0,W,W);mg.save();mg.beginPath();mg.arc(c,c,c,0,7);mg.clip();mg.fillStyle='#3a4a2a';mg.fillRect(0,0,W,W);
 const gx=goose.pos.x-PX,gz=goose.pos.z-PZ;mg.drawImage(PR.mapBase,300+gx*4-c/k*4,300+gz*4-c/k*4,W/k*4,W/k*4,0,0,W,W);const P2=(x,z)=>[c+(x-goose.pos.x)*k,c+(z-goose.pos.z)*k];
 for(const s of PR.search){const [px,pz]=P2(PX+s.x,PZ+s.z);mg.fillStyle='rgba(255,246,208,.35)';mg.beginPath();mg.arc(px,pz,3.4*k,0,7);mg.fill();}
 const sc=G.bigMap?.55:1;for(const a of PR.actors){if(PR_HELP.has(a)||a.leader)continue;const [px,pz]=P2(a.pos.x,a.pos.z);mg.fillStyle=a.guard?'#e74c3c':a.gang?'#'+GANGS[a.gang].col.toString(16).padStart(6,'0'):'#d8d2c6';mg.beginPath();mg.arc(px,pz,(a.guard?5:3.5)*sc,0,7);mg.fill();}
 for(const a of PR.actors){let b=PR_HELP.get(a);if(!b&&a.leader)b=['★','#'+GANGS[a.gang].col.toString(16).padStart(6,'0')];if(!b)continue;const [px,pz]=P2(a.pos.x,a.pos.z);mapBadge(px,pz,b[0],b[1]);}
 mg.save();mg.translate(c,c);mg.rotate(-goose.h+Math.PI);mg.fillStyle='#ff8a1f';mg.beginPath();mg.moveTo(0,-9);mg.lineTo(6,6);mg.lineTo(-6,6);mg.fill();mg.restore();mg.restore();}

let PR_HELP=new Map();function prHelpers(){PR_HELP=new Map([[PR.weasel,['$','#f2c230']],[PR.moses,['?','#2ec4b6']],[PR.hoot,['§','#9b59b6']],[PR.chef,['B','#e67e22']],[PR.tank,['!','#c0392b']],[PR.polly,['!','#c0392b']]]);}
function mapBadge(px,pz,ch,colr){const r=G.bigMap?8:11;mg.fillStyle=colr;mg.strokeStyle='#111';mg.lineWidth=2.5;mg.beginPath();mg.arc(px,pz,r,0,7);mg.fill();mg.stroke();mg.fillStyle='#fff';mg.font=`900 ${r*1.35|0}px Inter, Arial`;mg.textAlign='center';mg.textBaseline='middle';mg.fillText(ch,px,pz+1);mg.textBaseline='alphabetic';}

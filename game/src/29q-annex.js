/* ---------- the east annex (ANX, past the old east wall): Holloway Dairy and its herd, Pike's Landing (boat launch, dock,
   two more boats), a tot lot and a skate park on the south bank; Shady Acres trailer park and Eastlawn Cemetery on the north bank.
   Two gravel lanes come in from the east road (ANXL). Static people behind counters are in ANXT (T to talk, open 7 to 8). ---------- */
const ANXL=[[153.6,256,-80,-74],[211,215,36,71.5],[220,224,-74,-50],[232,250,185.4,188.2]];/* (12-12) the farm lane is a street now (z75); the landing's spur runs up to it; the dairy's apron meets the z180 street */
const ANXT=[];const ANXSTONES=[];const ANXPLOTS=[];/* empty plots in the new section (row 5, west of the path) for funerals (29s) */
{const bg=dist2('annex');
 const gmat=hex=>new THREE.MeshStandardMaterial({map:TX.concrete,roughness:1,color:col(hex)}),flat=hex=>new THREE.MeshStandardMaterial({color:col(hex),roughness:1});
 const gravel=gmat(0xb3a58a),conc=gmat(0xd9d6cf),win=M(0x6f8fa8,{roughness:.2,metalness:.3}),wood=M(0x8a6a48,{roughness:.9}),iron=M(0x22262a,{metalness:.5,roughness:.5});
 for(const [x0,x1,z0,z1] of ANXL)strip(x0,x1,z0,z1,.014,gravel,4);
 const sign=(x,z,rot,text,bgc,fg,w)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;bg.add(g);for(const s of [-1,1])box(.12,2.4,.12,wood,s*(w/2-.2),1.2,0,g);
  const t=signTex(text,bgc,fg,1024,170,`900 ${text.length>22?54:text.length>16?70:96}px Impact, Arial`);mesh(new THREE.PlaneGeometry(w,w*170/1024),new THREE.MeshStandardMaterial({map:t,roughness:.7,side:THREE.DoubleSide}),0,1.9,.08,g,false);
  const c=addCol(x-.3,x+.3,z-.3,z+.3,2.4);c.noStand=true;};
 const lamp=(x,z)=>{cyl(.06,.08,3.1,iron,x,1.55,z,scene,8);cyl(.16,.12,.12,iron,x,3.14,z,scene,8);const bulb=sph(.17,bulbM.clone(),x,3.33,z,scene,10,8);cone(.24,.2,iron,x,3.58,z,scene,8);
  LAMPS.b.push({m:bulb,th:.24+rand(0,.3),fl:0});const c=addCol(x-.09,x+.09,z-.09,z+.09,3.2);c.noStand=true;};
 const person=(id,name,title,look,x,z,face,cx,cz,dlg)=>{const h=makeHuman(look);h.g.position.set(x,0,z);h.g.rotation.y=face;ANXT.push({id,name,title,vh:h,x,z,face,cx,cz,dlg,h2:1.85,sayCD:0,bubbleT:0,pos:V(x,0,z)});};
 /* ---- Holloway Dairy: pasture west, yard east ---- */
 const DZ=DAIRY_DZ,P=[186,226,70+DZ,140+DZ];strip(P[0],P[1],P[2],P[3],.006,flat(0x6f8f3a),4);
 {const fm=M(0xe9e3d6,{roughness:.8});const gap=(x,z)=>z>P[3]-1&&x>P[1]-9&&x<P[1]-4;
  for(let x=P[0];x<=P[1];x+=3)for(const z of [P[2],P[3]])if(!gap(x,z))box(.14,1.2,.14,fm,x,.6,z,bg);for(let z=P[2];z<=P[3];z+=3)for(const x of [P[0],P[1]])box(.14,1.2,.14,fm,x,.6,z,bg);
  for(const y of [.5,1]){box(P[1]-P[0],.1,.06,fm,(P[0]+P[1])/2,y,P[2],bg);box(P[1]-9-P[0],.1,.06,fm,(P[0]+P[1]-9)/2,y,P[3],bg);box(4,.1,.06,fm,P[1]-2,y,P[3],bg);for(const x of [P[0],P[1]])box(.06,.1,P[3]-P[2],fm,x,y,(P[2]+P[3])/2,bg);}
  addCol(P[0],P[1],P[2]-.1,P[2]+.1,1.2);addCol(P[0],P[1]-9,P[3]-.1,P[3]+.1,1.2);addCol(P[1]-4,P[1],P[3]-.1,P[3]+.1,1.2);addCol(P[0]-.1,P[0]+.1,P[2],P[3],1.2);addCol(P[1]-.1,P[1]+.1,P[2],P[3],1.2);occupy(P[0]-1,P[1]+1,P[2]-1,P[3]+1);
  for(let i=0;i<4;i++)box(1.3,1,1.6,M(0xd8b860,{roughness:1}),190+i*2.2,.5,136+DZ,bg);
  const tr=box(3.2,.7,1,M(0x8a8f94,{metalness:.5,roughness:.5}),206,.35,96+DZ,bg);addCol(204.4,207.6,95.5+DZ,96.5+DZ,.7);}/* the water trough */
 strip(230,262,68+DZ,144+DZ,.012,gravel,5);
 bldg(bg,236,246,128+DZ,138+DZ,6,0xf1ece0,{map:TX.siding,shop:false,front:'w',windows:true});gable(bg,236,246,128+DZ,138+DZ,6.5,3,0x4a4f56);
 /* the farmhouse's front door (it had none): a stoop, a door with a light, a little gabled hood, a path to the yard's gravel */
 {const g=new THREE.Group();g.position.set(236,0,133+DZ);g.rotation.y=-Math.PI/2;bg.add(g);const wh=M(0xf4f2ec);box(1.5,2.6,.1,wh,0,1.3,.02,g);box(1.1,2.2,.08,M(0x2f4a35,{roughness:.6}),0,1.1,.08,g);box(.6,.5,.03,sharedWin,0,1.75,.13,g,false);sph(.045,M(0xc9a24c,{metalness:.8,roughness:.3}),.38,1.05,.14,g,8,6);
  box(2.2,.3,1.4,M(0xb8b2a6,{roughness:.95}),0,.15,.7,g);box(2.4,.12,1.5,M(0x4a4f56),0,3.05,.72,g);for(const s of [-1,1]){box(.1,.1,1.3,wh,s*.95,2.9,.7,g);const b=box(.08,.5,.08,wh,s*.95,2.65,1.3,g);b.rotation.x=.6;}}
 bldg(bg,244,258,104+DZ,120+DZ,7,0xa3322a,{map:TX.siding,shop:false,sign:'HOLLOWAY DAIRY',signBg:'#f4f1ea',signFg:'#a3322a',front:'w',signY:5.5,label:'DAIRY'});gable(bg,244,258,104+DZ,120+DZ,7.5,4.5,0x5a4038);
 {const g=new THREE.Group();g.position.set(244,0,112+DZ);g.rotation.y=-Math.PI/2;bg.add(g);box(4.6,4.2,.12,M(0xf4f1ea),0,2.1,.1,g);for(const s of [-1,1]){const b=box(.18,6.1,.14,M(0xa3322a),0,2.1,.2,g);b.rotation.z=s*.83;}}
 bldg(bg,232,242,96+DZ,102+DZ,4,0xe9e4d8,{map:TX.concrete,shop:false,front:'w',sign:'MILK ROOM',signBg:'#f4f1ea',signFg:'#2f4a6a',signY:3.2});
 for(const [x,z] of [[251,95.5+DZ],[256.6,95.5+DZ]]){cyl(2.4,2.4,14,M(0xb8bcc0,{metalness:.5,roughness:.4}),x,7,z,bg,18);mesh(new THREE.SphereGeometry(2.4,18,8,0,Math.PI*2,0,Math.PI/2),M(0x9aa0a6,{metalness:.6}),x,14,z,bg);addCol(x-2.3,x+2.3,z-2.3,z+2.3,15);occupy(x-3,x+3,z-3,z+3);}
 {const rm=M(0x6a6e72,{metalness:.4,roughness:.6});for(let x=233;x<=258;x+=6.25)for(const z of [76+DZ,92+DZ]){box(.25,3.6,.25,wood,x,1.8,z,bg);addCol(x-.15,x+.15,z-.15,z+.15,3.6).noStand=true;}
  for(const s of [-1,1]){const r=box(27,.12,9.2,rm,245.5,4.2,84+DZ+s*4.2,bg);r.rotation.x=-s*.2;}box(25,.6,1,M(0x7a7f84),245.5,.3,84+DZ,bg);addCol(233,258,83.5+DZ,84.5+DZ,.6);occupy(232,259,75+DZ,93+DZ);}/* the free-stall shed and its feed bunk */
 for(let i=0;i<6;i++){const b=cyl(.8,.8,1.2,M(0xd2b060,{roughness:1}),234+(i%3)*1.9,.8,110+DZ+Math.floor(i/3)*2.2,bg,14);b.rotation.z=Math.PI/2;}addCol(233,240,109+DZ,114+DZ,1.6);
 lamp(229,104+DZ);lamp(229,124+DZ);
 sign(181,67.5+DZ,Math.PI/2,'HOLLOWAY DAIRY · FRESH MILK','#f4f1ea','#a3322a',4.2);
 person('dolores','Dolores','Holloway Dairy',{skin:0xe2b08c,shirt:0x6a8fb0,pants:0x3a4a6a,hair:0x9a9590,glasses:0x333333},231,99+DZ,-Math.PI/2,229.4,99+DZ,'dairy');
 /* ---- the herd: clones of the town's cows, with their own pen ---- */
 if(COWS.length){const src=COWS[0],hi=src.g.children.indexOf(src.hd),li=src.legs.map(l=>src.g.children.indexOf(l));
  for(let i=0;i<5;i++){const g=src.g.clone();scene.add(g);const pos=V(rand(P[0]+3,P[1]-3),0,rand(P[2]+3,P[3]-3));g.position.copy(pos);
   COWS.push({g,hd:g.children[hi],legs:li.map(k=>g.children[k]),pos,rot:rand(0,6),tgt:null,t:rand(0,5),name:'Cow',h2:1.6,sayCD:0,bubbleT:0,flee:0,pen:[P[0]+.5,P[1]-.5,P[2]+.5,P[3]-.5]});}}
 /* ---- Pike's Landing: gravel lot, a ramp down the bank, a dock, a shack ---- */
 strip(196,228,20,36,.016,gravel,5);
 {const n=24,g=new THREE.PlaneGeometry(6,1,1,n);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const z=14+p.getZ(i)*16;p.setZ(i,z);p.setX(i,p.getX(i)+213);p.setY(i,Math.max(rvH(213,z),-2.7)+.05);}
  g.computeVertexNormals();scaleUV(g,1.5,4);const m=mesh(g,new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xc4c0b6)}),0,0,0,scene,false);m.receiveShadow=true;}
 /* the dock floats a hand above the water on piles you can see, and a gangway runs up the bank */
 {const nk=bg.children.length;const dx=219,z0=3,z1=11,y=WL(dx)+.45,dk=M(0x9a7a52,{roughness:.9});box(1.8,.12,z1-z0,dk,dx,y,(z0+z1)/2,bg);for(let i=0;i<Math.round((z1-z0)/.5);i++)box(1.82,.01,.03,M(0x6e5538,{roughness:.9}),dx,y+.065,z0+.5*i+.25,bg);
  for(let z=z0+.3;z<=z1;z+=2.4)for(const s of [-1,1]){const yb=WL(dx)-2.2;cyl(.11,.11,y+.55-yb,wood,dx+s*.97,(y+.55+yb)/2,z,bg,8);}
  {const g0=new THREE.Group();g0.position.set(dx,(y+.06)/2,z1+.9);g0.rotation.x=-Math.atan2(.06-y,1.9);bg.add(g0);box(1.2,.08,Math.hypot(1.9,.06-y),dk,0,0,0,g0);for(const s of [-1,1])box(.05,.05,Math.hypot(1.9,.06-y),M(0x6e5538),s*.58,.2,0,g0);}
  PLAT.push({x0:dx-.9,x1:dx+.9,z0,z1,y:y+.06});for(const z of [z0+.4,z0+5.4])cyl(.1,.1,.25,M(0x3a3a3a),dx+.7,y+.18,z,bg,8);
  for(let i=nk;i<bg.children.length;i++)bg.children[i].traverse(o=>rvKeep(o));/* it stands in the river on purpose */}
 bldg(bg,200,205,23.5,28.5,3,0x5f8496,{map:TX.siding,shop:false,front:'e'});gable(bg,200,205,23.5,28.5,3.5,1.4,0x3a3f45);
 sign(208,37,0,'PIKE’S LANDING · BOAT LAUNCH','#24445a','#f2ead8',4.6);sign(209.5,21.4,Math.PI,'NO WAKE · NO GEESE (UNENFORCED)','#f4f1ea','#24445a',3.6);
 lamp(198,35);lamp(226,21);
 person('ned','Ned','Pike’s Landing',{skin:0xc78f6a,shirt:0x4f6b3a,pants:0x5a4a3a,hair:0x5a3a2a,cap:0xc0392b},206,26,Math.PI/2,207.4,26,'landing');
 {const r=makeRowboat();r.g.traverse(o=>{if(o.isMesh&&o.material.color&&o.material.color.getHex()===col(0x8a5a32).getHex()){o.material=o.material.clone();o.material.color.set(col(0x3f7a4a));}});VEH2.row2=vehPark(r,215.5,6,Math.PI,true);
  const s=makeSpeedboat();s.g.traverse(o=>{if(o.isMesh&&o.material.color&&o.material.color.getHex()===col(0x1f4f8a).getHex()){o.material=o.material.clone();o.material.color.set(col(0xb8322a));}});VEH2.speed2=vehPark(s,222.5,4,Math.PI,true);}
 /* ---- tot lot ---- */
 strip(184,197,22,45,.018,flat(0x7a4a3a),3);
 {const pm=M(0xd84b3a,{roughness:.5}),pb=M(0x2c5fa8,{roughness:.5}),yl=M(0xf2c230,{roughness:.5});
  for(const z of [26,31]){box(.12,2.6,.12,pm,186,1.3,z,bg);box(.12,2.6,.12,pm,190,1.3,z,bg);}box(4.2,.14,.14,pm,188,2.6,26,bg);box(4.2,.14,.14,pm,188,2.6,31,bg);
  for(const x of [187,189])for(const z of [26,31]){box(.03,1.9,.03,M(0x777777),x,1.6,z,bg);box(.5,.06,.22,M(0x222222),x,.65,z,bg);}addCol(185.9,190.1,25.9,26.1,2.6).noStand=true;addCol(185.9,190.1,30.9,31.1,2.6).noStand=true;
  box(1.4,2,1.4,pb,193,1,37,bg);const sl=box(1,.1,4,yl,193,1,40.4,bg);sl.rotation.x=-.45;addCol(192.3,193.7,36.3,37.7,2);
  box(3.6,.3,3.6,M(0x9a8a6a),188,.15,41,bg);strip(186.4,189.6,39.4,42.6,.31,flat(0xe2cfa0),2);addCol(186.2,189.8,39.2,42.8,.3);
  cyl(.06,.06,.5,M(0x888888),194,.25,28,bg,6);const sr=sph(.35,yl,194,.75,28,bg,10,8);sr.scale.set(1,.8,1.5);bench(191,44,Math.PI);}
 /* ---- skate park: a pad, two quarter pipes, a box and a rail ---- */
 strip(231,259,21,47,.02,conc,6);
 {const R=2.2,W=22,z0=23,sk=M(0xc9c6bf,{roughness:.9}),qp=(xa,dir)=>{const s=new THREE.Shape();s.moveTo(0,0);s.lineTo(R+.6,0);s.lineTo(R+.6,R);s.lineTo(R,R);for(let i=12;i>=0;i--){const u=R*i/12;s.lineTo(u,R-Math.sqrt(R*R-u*u));}
   const g=new THREE.ExtrudeGeometry(s,{depth:W,bevelEnabled:false});scaleUV(g,.25,.25);const m=mesh(g,sk,xa,0,dir>0?z0:z0+W,scene);m.rotation.y=dir>0?0:Math.PI;
   const x0=dir>0?xa:xa-R-.6,x1=dir>0?xa+R+.6:xa;const c=addCol(x0,x1,z0,z0+W,R);c.top=(x,z)=>{const u=Math.min(R,dir>0?x-xa:xa-x);return u<=0?0:u>=R?R:R-Math.sqrt(R*R-u*u);};
   box(.06,.06,W,iron,dir>0?xa+R:xa-R,R+.03,z0+W/2,scene);};
  qp(234.8,-1);qp(255.2,1);box(6,.55,3,sk,245,.275,38,bg);addCol(242,248,36.5,39.5,.55);box(10,.05,.05,iron,245,.58,29,bg);for(const x of [240.5,249.5])box(.06,.55,.06,iron,x,.28,29,bg);addCol(240,250,28.9,29.1,.6).noStand=true;
  sign(245,48.2,0,'EASTLAWN SKATE PARK','#2b2b2b','#f2c230',4.6);lamp(231,48);}
 /* ---- Shady Acres: trailers both sides of the north lane ---- */
 const trailer=(x,z,face,hex,i)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=face;bg.add(g);const R=k=>hrand(x,z,k+i);
  box(4,2.6,12,M(hex,{roughness:.7}),0,1.75,0,g);box(4.04,.25,12.04,M([0x8a3a2a,0x2f5a7a,0x6a7a3a,0x7a5a2a][i%4]),0,2.25,0,g);box(4.14,.14,12.14,M(0xb0b4b8,{metalness:.4,roughness:.5}),0,3.1,0,g);box(3.9,.45,11.9,M(0x6a6660),0,.22,0,g);
  for(const s of [-1,1])for(const wz of [-4,-.5,3.8])box(.05,.8,1.4,win,s*2.01,2.05,wz,g,false);box(.05,1.9,.9,M(0x6a4a32),2.02,1.45,2,g);box(1,.42,1,M(0x8a8680),2.55,.21,2,g);
  if(R(1)<.5){const d=sph(.4,M(0xd8d8d8),-1.2,3.5,-4,g,10,6);d.scale.set(1,.35,1);d.rotation.z=.6;}
  if(R(2)<.55)for(const k of [0,1]){const f=new THREE.Group();f.position.set(3.4,0,-2-k*.8);g.add(f);cyl(.015,.015,.7,M(0x333333),0,.35,0,f,4);const b=sph(.16,M(0xf08cb0),0,.8,0,f,8,6);b.scale.set(1,.8,1.6);cyl(.03,.03,.35,M(0xf08cb0),0,1.02,.18,f,5);}
  if(R(3)<.5)for(const k of [0,1]){box(.5,.06,.5,M(0x3a8a6a),3.3,.42,4+k*.8,g);box(.5,.5,.06,M(0x3a8a6a),3.3,.65,4.25+k*.8,g);}
  if(R(4)<.35){cyl(.3,.25,.4,M(0x222222),3.1,.75,-4.6,g,10);cyl(.03,.03,.55,M(0x222222),3.1,.28,-4.6,g,5);}
  const hx=face===0||Math.abs(face-Math.PI)<.1?2:6,hz=hx===2?6:2;addCol(x-hx,x+hx,z-hz,z+hz,3.2);proxy(x-hx,x+hx,z-hz,z+hz,3.2);occupy(x-hx-.5,x+hx+3.5,z-hz-.5,z+hz+.5);};
 const tc=[0xe9e2cf,0xd8e0e4,0xe6d8b0,0xc8d8c0,0xf0e6dc,0xd0c8d8];let ti=0;
 for(const x of [190,201,212,223,234,245,255])trailer(x,-93,0,tc[ti%6],ti++);
 for(const x of [190,201,234,245,255])trailer(x,-61,0,tc[ti%6],ti++);
 bldg(bg,215,227,-66,-58,3.2,0xd8c9a0,{map:TX.siding,shop:false,front:'n',sign:'OFFICE',signBg:'#f4f1ea',signFg:'#5a3a2a',signY:2.6});
 sign(181,-84,Math.PI/2,'SHADY ACRES · MOBILE HOME COMMUNITY','#3a5a3a','#f2ead8',4.6);sign(186,-71,Math.PI/2,'5 MPH · THIS MEANS YOU, KEVIN','#f4f1ea','#7a2a22',3.4);
 ctree(228.5,-99,1.2);lamp(195,-82);lamp(228,-71.5);lamp(250,-82);
 person('darlene','Darlene','Shady Acres Office',{skin:0xe8c0a0,shirt:0xb05a8a,pants:0x3a3a5a,hair:0xd8b060,glasses:0x8a2a6a},221,-67.6,Math.PI,221,-69.2,'office');
 /* ---- Eastlawn Cemetery: iron fence, a gate to the lane, rows of stones, a mausoleum ---- */
 const C=[190,254,-50,-24];strip(C[0],C[1],C[2],C[3],.007,flat(0x587a40),4);strip(220,224,C[2],C[3]-1,.016,gravel,4);
 {const run=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/2.4));for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n);box(.1,1.6,.1,iron,x,.8,z,bg);cone(.06,.18,iron,x,1.68,z,bg,5);}
   for(const y of [.35,1.35])box(x1===x0?.05:L,.05,z1===z0?.05:L,iron,(x0+x1)/2,y,(z0+z1)/2,bg);addCol(Math.min(x0,x1)-.06,Math.max(x0,x1)+.06,Math.min(z0,z1)-.06,Math.max(z0,z1)+.06,1.6).noStand=true;};
  run(C[0],C[2],219.5,C[2]);run(224.5,C[2],C[1],C[2]);run(C[0],C[3],C[1],C[3]);run(C[0],C[2],C[0],C[3]);run(C[1],C[2],C[1],C[3]);
  for(const x of [219.3,224.7]){box(.4,2.4,.4,M(0x8a8680),x,1.2,C[2],bg);sph(.26,M(0x8a8680),x,2.55,C[2],bg,10,8);}box(5.4,.12,.12,iron,222,2.3,C[2],bg);occupy(C[0]-1,C[1]+1,C[2]-1,C[3]+1);}
 {const og=new THREE.BoxGeometry(.4,1.8,.4),otg=new THREE.ConeGeometry(.3,.4,4),mg=new THREE.BoxGeometry(.9,.05,1.8),mm=flat(0x4f6e38),sg=new THREE.BoxGeometry(.7,.8,.16),tg=new THREE.CylinderGeometry(.35,.35,.16,14,1,false,0,Math.PI).rotateX(Math.PI/2).rotateZ(Math.PI/2),sm=new THREE.MeshStandardMaterial({roughness:.95}),gc=[0xd2d0ca,0xc4c6c4,0xdcd6cc,0xb4b6b8,0xd0cabe];
  const EP=[['HAROLD PENNYWHISTLE','1931 – 2004','HE TOLD YOU SO.'],['EDNA RUTH MILLER','1922 – 1999','BELOVED. MOSTLY.'],['GERALD OKAFOR','1940 – 2011','HE FED THE DUCKS. NEVER THE GEESE. A WISE MAN.'],['DONALD “DON” FISH','1938 – 2016','HE RETURNED HIS SHOPPING CART. WE WILL NOT SEE HIS LIKE AGAIN.'],
   ['WALTER P. HOGAN SR.','1919 – 1990','CAUGHT A PIKE OFF THE DAM IN ’61. ASK ANYBODY.'],['BEVERLY & RON TATE','1944 – 2018 · 1941 – 2003','TOGETHER AGAIN. RON HAS QUESTIONS.'],['MAYOR ALBERT FINCH','1902 – 1977','HE PROMISED A SECOND BRIDGE.'],['A GOOSE','? – 1987','HONK.']];
  let e=0;for(let r=0;r<5;r++){const z=C[2]+4+r*4.4;for(let x=C[0]+3;x<=C[1]-3;x+=3.3){if(Math.abs(x-222)<3.5)continue;if(x>237&&z>C[3]-10)continue;if(r===4&&x<218){ANXPLOTS.push({x,z});continue;}const k=Math.floor(hrand(x,z,1)*gc.length),sx=.85+hrand(x,z,2)*.4,sy=.8+hrand(x,z,3)*.5,ry=(hrand(x,z,4)-.5)*.08;
    if(hrand(x,z,5)<.18){inst('anxObel',og,sm,x,.9,z,0,ry,0,1,1,1,gc[k]);inst('anxObelT',otg,sm,x,1.99,z,0,Math.PI/4,0,1,1,1,gc[k]);addCol(x-.25,x+.25,z-.25,z+.25,1.8).noStand=true;}
    else{inst('anxStone',sg,sm,x,.4*sy,z,.03,ry,0,sx,sy,1,gc[k]);inst('anxStoneT',tg,sm,x,.8*sy,z,.03,ry,0,sx,sy*.7,1,gc[k]);addCol(x-.36*sx,x+.36*sx,z-.1,z+.1,.95*sy).noStand=true;
     inst('anxMound',mg,mm,x,.03,z+1.1,0,ry,0,1,1,1);if(r===0&&e<EP.length&&x>195)ANXSTONES.push({x,z,ep:EP[e++]});}}}
  buildInst();}
 {const mx=244.5,mz=-30;bldg(bg,mx-4,mx+4,mz-3.5,mz+3.5,3.6,0xb8b4aa,{map:TX.concrete,shop:false,front:'n',sign:'FINCH',signBg:'#b8b4aa',signFg:'#3a3a3a',signY:3});
  for(const s of [-1,1])cyl(.22,.22,3.2,M(0xd8d4ca),mx+s*1.6,1.6,mz-3.9,bg,12);box(4,.3,1.2,M(0xd8d4ca),mx,3.35,mz-3.9,bg);}
 for(const [x,z] of [[194,-27],[214,-27.5],[236,-47],[252,-46]])ctree(x,z,1.1);
 sign(226.5,-73.2,0,'EASTLAWN CEMETERY · EST. 1888','#2a2f2a','#e8e2d0',4.2);lamp(219,-52);lamp(225,-52);
 person('mort','Mort','Eastlawn Cemetery',{skin:0xd8b8a0,shirt:0x4a4a3a,pants:0x3a3a32,hair:0xe0e0e0,cap:0x3a3a32},226.8,-52.5,Math.PI,226.8,-54,'cemetery');
 BIG.push({x:248,z:100+DAIRY_DZ,name:'DAIRY'},{x:212,z:28,name:'LANDING'},{x:245,z:34,name:'SKATE PARK'},{x:222,z:-80,name:'SHADY ACRES'},{x:222,z:-37,name:'CEMETERY'});
 mergeStatic(bg);}
/* ---- the counters: open 7 to 8, T to talk ---- */
function anxOpen(){return G.time>=7&&G.time<20;}
function anxNear(){const g=goose.pos;for(const k of ANXT)if(Math.hypot(g.x-k.cx,g.z-k.cz)<2.4)return k;return null;}
function anxStone(){const g=goose.pos;for(const s of ANXSTONES)if(Math.hypot(g.x-s.x,g.z-(s.z+.9))<1.5)return s;return null;}
const ANXHELLO={dairy:['That’s Bessie. That’s Bessie. That one’s also Bessie. Saves time.','Milk’s cold, the cows are warm, and you are standing in something.'],
 landing:['Launch is free. Parking is free. Ned is five dollars.','River’s up. Fish are down. Same as always.'],
 office:['Lot rent’s due on the first. You don’t have a lot. Rent’s still due on the first.','It says Shady Acres. There’s one tree. It’s on Lot 9. Lot 9 charges admission.'],
 cemetery:['Keep off the grass. Most of them won’t mind. Some of them will.','Forty years I’ve mowed this place. Nobody’s complained. Nobody here complains.']};
const ANXSHOP={dairy:k=>[[`A glass of milk (${priceOf(2)} cash)`,()=>{if(!spendCash(2,'Milk'))return;LF.hunger=Math.min(100,LF.hunger+20);showDlg(k.name,'Dolores pours it into a pie tin so you can reach. It is the best milk you have ever had. It is the only milk you have ever had. +20 food.',[]);}],
  ['Ask about the herd',()=>showDlg(k.name,'Twelve head. Holsteins. They give milk, they give manure, and they give the goose a wide berth, if they’ve got any sense. They don’t.',[])]],
 landing:k=>[[`Pay Ned (${priceOf(5)} cash)`,()=>{if(!spendCash(5,'Ned'))return;buff('relaxed',180,true);showDlg(k.name,'Ned pockets it. “Pleasure doing business.” Nothing else happens. Ned looks happier. Somehow, so do you.',[]);}],
  ['Ask about the boats',()=>showDlg(k.name,'The green one’s the club rowboat. The red one belongs to a dentist. The dentist is in Cabo. Keys are in it. I didn’t say that. Bridges are too low to get under, so you’re stuck between them. Like the rest of us.',[])]],
 office:k=>[['Ask about vacancies',()=>showDlg(k.name,'We had one. Then the Pruitts’ nephew came back. We always have one, and then the Pruitts’ nephew comes back.',[])],
  ['Ask about the flamingos',()=>showDlg(k.name,'They’re decorative. They’re load-bearing. Don’t touch the flamingos.',[])]],
 cemetery:k=>[['Ask about the stones',()=>showDlg(k.name,'Front row’s the old families. Read ’em if you like. They can’t stop you. I could. I won’t.',[])],
  ['Ask about the mausoleum',()=>showDlg(k.name,'That’s the Finches. Mayor Finch promised a second bridge. He’s in there. The bridge isn’t.',[])]]};
function anxDlg(k){if(!anxOpen()){showDlg(k.title,k.dlg==='cemetery'?'The gate is open. Mort isn’t. The stones are still talking, in their way.':'Nobody’s here. A note says BACK AT 7. The note is weighed down with a rock that has a smaller note on it.',[]);return;}
 const h=pick(ANXHELLO[k.dlg]);sayText(k,h,true);showDlg(`${k.name} · ${k.title}`,h,[...ANXSHOP[k.dlg](k),['Never mind',()=>{}]]);}
function anxReadStone(s){const [n,d,t]=s.ep;showDlg('A headstone',`${n}\n${d}\n“${t}”`,[['Pay respects',()=>{toast(n==='A GOOSE'?'<em>…</em>You stand there for a long while. Nobody says anything. That’s right.':'<em>Respects paid.</em>You bow your head. Your head was already pretty low.');if(n==='A GOOSE')buff('zen',240,true);}],['Leave',()=>{}]]);}
{const _lt=lifeTalk;lifeTalk=function(){if(!INSIDE&&!G.prison&&!DRV.car){const k=anxNear();if(k){anxDlg(k);return true;}const s=anxStone();if(s){anxReadStone(s);return true;}}return _lt.apply(this,arguments);};
 const _lp=lifePrompt;lifePrompt=function(){const r=_lp.apply(this,arguments);if(r)return r;if(INSIDE||G.prison||DRV.car)return null;const k=anxNear();if(k)return `<span class="kbd">T</span> ${k.title}${anxOpen()||k.dlg==='cemetery'?'':' (closed)'}`;return anxStone()?'<span class="kbd">T</span> Read the headstone':null;};}
DET.tick.push(dt=>{if(INSIDE||G.prison)return;const open=anxOpen();for(const k of ANXT){k.vh.g.visible=open;if(!open)continue;const d=Math.hypot(goose.pos.x-k.x,goose.pos.z-k.z);if(d>40)continue;let want=k.face;if(d<9)want=Math.atan2(goose.pos.x-k.x,goose.pos.z-k.z);let dr=want-k.vh.g.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));k.vh.g.rotation.y+=dr*Math.min(1,dt*3);}});
/* ---- a few people who live out here ---- */
{const W=[['ax1','Tanner','skater',{skin:0xe0b090,shirt:0x2b2b2b,pants:0x5a6a8a,hair:0x6a4a2a,cap:0xc0392b},[[234.5,25],[256,25],[256,45],[234.5,45]],2.3],
  ['ax2','Jade','skater',{skin:0x8d5a3b,shirt:0x7a3ab0,pants:0x222222,hair:0x111111,pony:true},[[250,44],[238,30],[252,26],[236,42]],2.1],
  ['ax3','Earlene','resident',{skin:0xe8c0a0,shirt:0xe0a040,pants:0x6a5a8a,hair:0xc8c8c8},[[196,-72],[250,-72],[250,-82],[196,-82]],.9],
  ['ax4','Big Lou','resident',{skin:0xc78f6a,shirt:0xf4f4f4,pants:0x3a4a6a,hair:0x3a2a1a,cap:0x2f4a3a},[[206,-84],[240,-70],[184,-77]],1.1]];
 for(const [id,name,role,look,pts,sp] of W){addNPC(id,name,'neighbor',look,pts.map((p,i)=>[p[0],p[1],i%2?rand(2,6):0]),{speed:sp,run:Math.max(3.2,sp+1.4),tol:6,h2:1.85});const n=NPCS[NPCS.length-1];if(!n.lines)n.lines={};n.extra=true;n.walker=role;n.h.g.position.copy(n.pos);}}
/* ---- the minimap ---- */
{const g=base.getContext('2d'),k=MAPK,o=MAPO*MAPK,X=v=>o+v*k,R=(x0,x1,z0,z1,c)=>{g.fillStyle=c;g.fillRect(X(x0),X(z0),(x1-x0)*k,(z1-z0)*k);};
 R(186,226,70+DAIRY_DZ,140+DAIRY_DZ,'#4a6a3a');R(230,262,68+DAIRY_DZ,144+DAIRY_DZ,'#9d927c');for(const [x0,x1,z0,z1] of ANXL)R(x0,x1,z0,z1,'#a89a80');R(196,228,20,36,'#a89a80');R(231,259,21,47,'#b8b4ac');R(184,197,22,45,'#7a4a3a');
 R(190,254,-50,-24,'#345a2c');g.fillStyle='#8a8a86';for(let x=193;x<252;x+=3.3)for(let z=-46;z<-27;z+=4.4)if(Math.abs(x-222)>3.5)g.fillRect(X(x),X(z),.8*k,.6*k);
 for(const [x0,x1,z0,z1] of [[236,246,128+DAIRY_DZ,138+DAIRY_DZ],[244,258,104+DAIRY_DZ,120+DAIRY_DZ],[232,242,96+DAIRY_DZ,102+DAIRY_DZ],[200,205,23.5,28.5],[215,227,-66,-58],[240.5,248.5,-33.5,-26.5]])R(x0,x1,z0,z1,'#c9c2b2');
 for(const x of [190,201,212,223,234,245,255])R(x-2,x+2,-99,-87,'#d8d0bc');for(const x of [190,201,234,245,255])R(x-2,x+2,-67,-55,'#d8d0bc');R(218.2,219.8,3,12.8,'#9a7a52');}

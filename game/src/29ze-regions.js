/* ---------- the highways, East Haven and Calder City ----------
   The north road (z -120) runs out of town both ways (HWY, 01). Drive or walk past |x| > HWY.x1 and a loading screen
   takes you to the place at the end of it. Each place is its own space, far from town (like the prison and the interiors),
   built the first time you go: East Haven at x +2600 (the rich rival town, east), Calder City at x -2600 (the big city, west).
   Both keep the highway's z, so the road you came in on carries on. A car comes with you; the Westhaven police don't.
   G.region is worked out from where the goose is ('east', 'west' or null); everything here keys off that.
   Each place's people are switched off while you're somewhere else. */
const RGDEF={
 east:{id:'east',name:'EAST HAVEN',sub:'A private community. Est. 1891. Rivals of Westhaven since 1892.',ox:2600,oz:HWY.z,b:{x0:-120,x1:120,z0:-100,z1:100},ent:-1,
  tips:['East Haven has a lake. It is four feet bigger than Lake Westhaven. They had it measured. Twice.','The Haven Cup sits on the country club terrace. East Haven has won it 41 years running.','Luxury cars in East Haven driveways. The chop shop back home pays more for those.','The gate guard waves everyone through. He has been asked to stop.','Haven Patrol is private security. They can’t arrest you. They can write you a very strongly worded letter.']},
 west:{id:'west',name:'CALDER CITY',sub:'Population 2.4 million. None of them have heard of Westhaven.',ox:-2600,oz:HWY.z,b:{x0:-120,x1:120,z0:-110,z1:340},ent:1,
  tips:['Calder City traffic stops for nobody. Except a goose. Apparently.','Sal sells hot dogs on the plaza. He has opinions about bread.','Nobody in Calder City has heard of Westhaven. Some of them have heard of geese.','The subway has been closed since 2009. There is a sign.','Calder Tower is the tallest building in the state. The doorman will tell you.']}};
const RGN={going:false,built:{},ppl:{east:[],west:[]},maps:{},last:null,mats:[],traf:[],cup:null};
function rgOf(x){return x>2000?'east':x<-2000?'west':null;}
Object.defineProperty(G,'region',{get:()=>rgOf(goose.pos.x),configurable:true});
SPEC.swan={c:0xf6f4ee,headC:0xf6f4ee,bill:0xe8742a,bird:true,s:1.15};
/* ---------- the highway out of town (both directions) ---------- */
{const bg=new THREE.Group();scene.add(bg);const z=HWY.z,y0=.03;
 const line=M(0xf2f0e8,{roughness:.8}),yel=M(0xe8c040,{roughness:.8}),grav=new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0xa89c84),roughness:1}),postM=M(0x6a6a6a,{metalness:.4,roughness:.5});
 const pl=(x0,x1,z0,z1,y,m,uvs)=>{const w=x1-x0,d=z1-z0,g=new THREE.PlaneGeometry(w,d);if(uvs)scaleUV(g,w/uvs,d/uvs);const p=mesh(g,m,(x0+x1)/2,y,(z0+z1)/2,bg,false);p.rotation.x=-Math.PI/2;return p;};
 for(const s of [1,-1]){const a=OX+3.5,b=398,x0=s>0?a:-b,x1=s>0?b:-a;
  pl(x0,x1,z-RW/2,z+RW/2,y0,asph,8);pl(x0,x1,z-RW/2-1.8,z-RW/2,y0-.005,grav,4);pl(x0,x1,z+RW/2,z+RW/2+1.8,y0-.005,grav,4);
  pl(x0,x1,z-RW/2+.22,z-RW/2+.36,y0+.004,line);pl(x0,x1,z+RW/2-.36,z+RW/2-.22,y0+.004,line);
  for(let x=EDGE_X+4;x<b;x+=9)pl(s*x-1.6,s*x+1.6,z-.07,z+.07,y0+.004,yel);
  // guard rail posts on the outside of the shoulder, past the edge of town
  const gap=(x,sz)=>s>0&&sz>0&&x>PIT.gate[0]-1&&x<PIT.gate[1]+1;/* the gravel pit's gate (29zx) */
  for(let x=EDGE_X+6;x<b;x+=4)for(const sz of [-1,1])if(!gap(x,sz))box(.1,.7,.1,postM,s*x,.35,z+sz*(RW/2+2.1),bg);
  const rm=M(0xb8bcc0,{metalness:.6,roughness:.4}),rail=(a0,a1,sz)=>box(a1-a0,.22,.06,rm,s*(a0+a1)/2,.62,z+sz*(RW/2+2.16),bg);
  for(const sz of [-1,1]){if(s>0&&sz>0){rail(EDGE_X+6,PIT.gate[0]-1,sz);rail(PIT.gate[1]+1,b,sz);}else rail(EDGE_X+6,b,sz);}}
 // big green signs: one per direction, over the shoulder, facing the traffic leaving town
 const green=(x,zz,face,l1,l2)=>{const g=new THREE.Group();g.position.set(x,0,zz);g.rotation.y=face;bg.add(g);for(const s of [-1,1])box(.18,4.6,.18,postM,s*2.2,2.3,0,g);
  const t=ctex(512,192,(c,w,h)=>{c.fillStyle='#1f6b3a';c.fillRect(0,0,w,h);c.strokeStyle='#f2f2ee';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#f2f2ee';c.textAlign='center';c.font='bold 62px Inter, Arial';c.fillText(l1,w/2,84);c.font='bold 40px Inter, Arial';c.fillText(l2,w/2,150);},false);
  const m=new THREE.MeshStandardMaterial({map:t,roughness:.6});mesh(new THREE.PlaneGeometry(5.4,2),m,0,4.4,.1,g,false);const bk=mesh(new THREE.PlaneGeometry(5.4,2),M(0x6a6a6a),0,4.4,-.1,g,false);bk.rotation.y=Math.PI;};
 green(EDGE_X+30,z+RW/2+3.2,-Math.PI/2,'EAST HAVEN','NEXT EXIT · 2 MI');green(-EDGE_X-30,z-RW/2-3.2,Math.PI/2,'CALDER CITY','ALL OF IT · 9 MI');
 // town-line signs: leaving reads one way, coming home the other
 PL.post(EDGE_X+12,z-RW/2-3,'LEAVING WESTHAVEN · COME BACK',3.4,'#f6efe0','#3a5a2a',Math.PI/2);
 PL.post(-EDGE_X-12,z+RW/2+3,'LEAVING WESTHAVEN · COME BACK',3.4,'#f6efe0','#3a5a2a',Math.PI/2);
 PL.post(HWY.x1-30,z-RW/2-3,'EAST HAVEN · NO GEESE BEYOND THIS POINT (ORD. 14-B)',4.2,'#1a2a4a','#f2e6c8',Math.PI/2);
 PL.post(-HWY.x1+30,z+RW/2+3,'CALDER CITY LIMITS · CITY OF 2.4 MILLION',4.2,'#f6efe0','#2a3440',Math.PI/2);
 // a billboard East Haven paid for, on Westhaven's side of the line
 {const x=EDGE_X+70,zz=z-RW/2-9,g=new THREE.Group();g.position.set(x,0,zz);g.rotation.y=-Math.PI/2+.35;bg.add(g);for(const s of [-1,1])box(.3,6,.3,M(0x5a4a3a),s*3.6,3,0,g);
  const t=ctex(512,224,(c,w,h)=>{c.fillStyle='#f4efe2';c.fillRect(0,0,w,h);c.fillStyle='#1a2a4a';c.fillRect(0,0,w,46);c.fillStyle='#d8b860';c.font='bold 26px Georgia, serif';c.textAlign='center';c.fillText('EAST HAVEN',w/2,32);c.fillStyle='#1a2a4a';c.font='italic bold 40px Georgia, serif';c.fillText('We’re not Westhaven.',w/2,112);c.font='24px Georgia, serif';c.fillText('You can tell by the lawns.',w/2,160);c.fillText('Exit 2 · Residents & staff only',w/2,198);},false);
  mesh(new THREE.PlaneGeometry(8.2,3.6),new THREE.MeshStandardMaterial({map:t,roughness:.7}),0,5.4,.16,g,false);box(8.4,3.8,.25,M(0x3a3a3a),0,5.4,0,g);}
 // and Calder's, on the west road
 {const x=-EDGE_X-75,zz=z+RW/2+9,g=new THREE.Group();g.position.set(x,0,zz);g.rotation.y=Math.PI/2+.35;bg.add(g);for(const s of [-1,1])box(.3,6,.3,M(0x4a4a4a,{metalness:.5}),s*3.6,3,0,g);
  const t=ctex(512,224,(c,w,h)=>{c.fillStyle='#14161a';c.fillRect(0,0,w,h);c.fillStyle='#f2c230';c.font='900 58px Inter, Arial';c.textAlign='center';c.fillText('CALDER CITY',w/2,92);c.fillStyle='#fff';c.font='bold 30px Inter, Arial';c.fillText('IT’S BIGGER.',w/2,146);c.font='20px Inter, Arial';c.fillStyle='#aab';c.fillText('Calder Tourism Board · 9 miles · bring a coat',w/2,196);},false);
  mesh(new THREE.PlaneGeometry(8.2,3.6),new THREE.MeshStandardMaterial({map:t,roughness:.7}),0,5.4,.16,g,false);box(8.4,3.8,.25,M(0x2a2a2a),0,5.4,0,g);}
 mergeStatic(bg);}
/* the edge of town is a wall (02): cut a gap in it for the road, and clear the tree trunks out of the way */
{const a=HWY.z-6.5,b=HWY.z+6.5;for(const c of CL.slice()){if(c.z1<a||c.z0>b||c.x1<EDGE_X-1&&c.x0>-EDGE_X+1)continue;
  if(c.h>=80){if(c.z0<a&&c.z1>b){const z1=c.z1;c.z1=a;addCol(c.x0,c.x1,b,z1,c.h).noStand=true;}else if(c.z0>=a)c.z0=b;else c.z1=a;}
  else if(onHwy((c.x0+c.x1)/2,(c.z0+c.z1)/2,3))c.h=-1;}CLG.dirty=true;}
/* the highway on the minimap: a grey stub off each end of the north road */
{const g=base.getContext('2d'),k=MAPK,o=MAPO*MAPK,X=v=>o+v*k;g.fillStyle='#6b6f75';g.fillRect(X(OX),X(HWY.z-RW/2),(400-OX)*k,RW*k);g.fillRect(X(-400),X(HWY.z-RW/2),(400-OX)*k,RW*k);}

/* ---------- building kit (local coordinates around the place's origin) ---------- */
function rgKit(D,bg){const X=x=>D.ox+x,Z=z=>D.oz+z,MP=RGN.maps[D.id]={r:[],t:[],o:[]};
 const K={D,X,Z,MP,bg,
  pl:(x0,x1,z0,z1,y,m,uvs)=>{const w=x1-x0,d=z1-z0,g=new THREE.PlaneGeometry(w,d);if(uvs)scaleUV(g,w/uvs,d/uvs);const p=mesh(g,m,X((x0+x1)/2),y,Z((z0+z1)/2),bg,false);p.rotation.x=-Math.PI/2;return p;},
  disc:(x,z,r,y,m,seg=40)=>{const p=mesh(new THREE.CircleGeometry(r,seg),m,X(x),y,Z(z),bg,false);p.rotation.x=-Math.PI/2;return p;},
  bx:(w,h,d,m,x,y,z,p)=>box(w,h,d,m,X(x),y,Z(z),p||bg),
  cy:(rt,rb,h,m,x,y,z,seg)=>cyl(rt,rb,h,m,X(x),y,Z(z),bg,seg),
  sp:(r,m,x,y,z,sx=1,sy=1,sz=1)=>{const s=mesh(new THREE.SphereGeometry(r,14,10),m,X(x),y,Z(z),bg);s.scale.set(sx,sy,sz);return s;},
  col:(x0,x1,z0,z1,h=6)=>addCol(X(x0),X(x1),Z(z0),Z(z1),h),
  mr:(x0,z0,x1,z1,c)=>MP.r.push([x0,z0,x1,z1,c]),me:(x,z,rx,rz,c)=>MP.o.push([x,z,rx,rz,c]),ml:(x,z,t,c)=>MP.t.push([x,z,t,c||'#fff']),
  grp:(x,z,rot)=>{const g=new THREE.Group();g.position.set(X(x),0,Z(z));g.rotation.y=rot||0;bg.add(g);return g;},
  // a flat sign plane (both faces) in a group, centred at (0,y,0), facing +z
  sign:(g,txt,w,h,bgc,fg,y,font,zf=.06)=>{const t=signTex(txt,bgc,fg,1024,Math.round(1024*h/w),font||`bold ${Math.min(Math.round(1024*h/w*.62),txt.length>24?50:txt.length>14?70:96)}px Inter, Arial`);const m=new THREE.MeshStandardMaterial({map:t,roughness:.6});
   mesh(new THREE.PlaneGeometry(w,h),m,0,y,zf,g,false);const b=mesh(new THREE.PlaneGeometry(w,h),m,0,y,-zf,g,false);b.rotation.y=Math.PI;},
  post:(x,z,rot,txt,w,bgc,fg)=>{const g=K.grp(x,z,rot);for(const s of [-1,1])box(.12,2.2,.12,M(0x2a2a2a),s*(w/2-.1),1.1,0,g);K.sign(g,txt,w,w*.2,bgc,fg,1.8);K.col(x-.3,x+.3,z-.3,z+.3,2.2);return g;}};
 return K;}

/* ---------- East Haven ---------- */
function rgBuildEast(){const D=RGDEF.east,bg=new THREE.Group();scene.add(bg);const K=rgKit(D,bg),{X,Z,pl,disc,bx,cy,sp,col:cl,mr,me,ml,grp,sign,post}=K;
 const lawn=new THREE.MeshStandardMaterial({map:TX.grass,color:col(0xd6f0b0),roughness:.95}),stripe=new THREE.MeshStandardMaterial({map:TX.grass,color:col(0xb8dc90),roughness:.95});
 const stone=new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0xf4ecd8),roughness:.8}),pave=new THREE.MeshStandardMaterial({map:TX.brick,color:col(0xe8d8c0),roughness:.85}),cream=wallMat(0xf2ead8,TX.concrete);
 const white=M(0xf8f6f0,{roughness:.6}),navy=M(0x1a2a4a,{roughness:.6}),gold=M(0xd8b860,{metalness:.7,roughness:.3}),hedge=new THREE.MeshStandardMaterial({map:TX.leaves,color:col(0x9ac078),roughness:.9}),slate=M(0x4a5560,{roughness:.7}),glass=M(0x2a3a44,{roughness:.15,metalness:.4}),black=M(0x1a1a1a,{roughness:.5}),cop=M(0x5a9a8a,{roughness:.6,metalness:.3});
 // ground: a big lawn, mowed in stripes inside the hedge
 {const g=new THREE.PlaneGeometry(560,560);scaleUV(g,110,110);const m=mesh(g,lawn,X(0),0,Z(0),bg,false);m.rotation.x=-Math.PI/2;}
 for(let x=-118;x<118;x+=12)pl(x,x+6,-98,98,.004,stripe,6);
 // the hedge wall round it all, with a gap for the road in
 const hw=(x0,x1,z0,z1)=>{bx(x1-x0,3.2,z1-z0,hedge,(x0+x1)/2,1.6,(z0+z1)/2);cl(x0,x1,z0,z1,3.2);};
 hw(-122,122,-102,-99);hw(-122,122,99,102);hw(119,122,-99,99);hw(-122,-119,-99,-8);hw(-122,-119,8,99);
 mr(-122,-102,122,102,'#6f9a4c');mr(-119,-99,119,99,'#86b25c');
 // roads: the boulevard (in from the highway), the roundabout, Pembroke Lane north–south, Vanderhaven Row along the south
 pl(-190,-6,-7,7,.02,asph,8);pl(16,110,-7,7,.02,asph,8);disc(0,0,17,.02,asph,48);pl(-5,5,-96,-14,.02,asph,8);pl(-5,5,14,96,.02,asph,8);pl(-112,112,59,69,.02,asph,8);
 mr(-122,-7,-6,7,'#5f6268');mr(6,-7,110,7,'#5f6268');me(0,0,17,17,'#5f6268');mr(-5,-96,5,96,'#5f6268');mr(-112,59,112,69,'#5f6268');
 // pale paving either side of the boulevard and the lane
 for(const s of [-1,1]){pl(-112,-6,s>0?7:-10,s>0?10:-7,.025,pave,3);pl(17,110,s>0?7:-10,s>0?10:-7,.025,pave,3);pl(s>0?5:-8,s>0?8:-5,-96,-17,.025,pave,3);pl(s>0?5:-8,s>0?8:-5,17,96,.025,pave,3);}
 // the median: clipped hedges and lollipop trees, lamp posts, all the way in
 const trunk=M(0x6a5038,{roughness:.9}),ball=new THREE.MeshStandardMaterial({map:TX.leaves,color:col(0x8ab868),roughness:.9});
 for(const [a,b] of [[-94,-22],[22,104]]){pl(a,b,-1.6,1.6,.03,lawn,4);bx(b-a,.7,1.2,hedge,(a+b)/2,.35,0);for(let x=a+6;x<b-2;x+=12){cy(.12,.16,2.4,trunk,x,1.2,0,6);sp(1.3,ball,x,3.1,0);}}
 const lamp=(x,z)=>{cy(.07,.1,4,black,x,2,z,8);sp(.28,M(0xfff4d8,{emi:0xffe0a0,emissiveIntensity:.8}),x,4.2,z);cy(.2,.06,.25,black,x,4.5,z,8);};
 for(let x=-104;x<=104;x+=16){if(Math.abs(x)<20)continue;lamp(x,-8.6);lamp(x,8.6);}
 // the gatehouse: a booth on the median, two booms (up), a stone arch over the road
 {const g=grp(-100,0);box(2.6,2.6,2.6,white,0,1.3,0,g);box(3.1,.3,3.1,cop,0,2.75,0,g);mesh(new THREE.ConeGeometry(2.1,1,4),cop,0,3.4,0,g).rotation.y=Math.PI/4;box(2.62,1,1.8,glass,0,1.6,0,g);
  for(const s of [-1,1]){const p=box(.3,1.1,.3,M(0xd8d2c6),0,.55,s*2,g);const arm=box(.12,5,.12,M(0xe8433a),0,3.4,s*2,g);arm.rotation.x=s*-.12;}cl(-101.5,-98.5,-1.5,1.5,2.6);
  for(const s of [-1,1]){bx(1.6,7,1.6,stone,-112,3.5,s*9);bx(2,.4,2,stone,-112,7.2,s*9);sp(.5,gold,-112,7.8,s*9);cl(-112.8,-111.2,s*9-.8,s*9+.8,7);}
  const a=grp(-112,0,Math.PI/2);box(19.6,1.6,.6,stone,0,6.6,0,a);sign(a,'EAST HAVEN',10,1.2,'#1a2a4a','#d8b860',6.6,'bold 110px Georgia, serif',.32);
  const a2=grp(-112.01,0,Math.PI/2);sign(a2,'A PRIVATE COMMUNITY · EST. 1891',7,.42,'#f4ecd8','#1a2a4a',5.55,'bold 64px Georgia, serif',.33);}
 post(-150,-9.5,Math.PI/2,'RESIDENTS & STAFF ONLY',3.6,'#1a2a4a','#f2e6c8');post(-140,9.5,Math.PI/2,'SPEED LIMIT 15 · STRICTLY ENFORCED · BY US',4.4,'#f8f6f0','#1a1a1a');
 ml(-112,-12,'GATE','#f2e6c8');
 // the roundabout: a tiered fountain with a gilded swan on top. The Founder.
 {disc(0,0,9,.035,lawn,40);cy(6,6.2,.8,stone,0,.4,0,32);disc(0,0,5.7,.82,waterM,32);cy(.7,1,2.6,stone,0,1.6,0,12);cy(3,2.6,.35,stone,0,2.9,0,24);disc(0,0,2.8,3.1,waterM,24);cy(.4,.55,1.4,stone,0,3.7,0,10);cy(1.4,1.2,.25,stone,0,4.45,0,18);
  sp(.8,gold,0,5.3,0,1,.7,1.5);const nk=cy(.16,.22,1.4,gold,0,6.1,.75,8);nk.rotation.x=-.35;sp(.3,gold,0,6.85,1.1,1,1,1.3);cy(.02,.1,.4,gold,0,6.8,1.45,6).rotation.x=Math.PI/2;
  for(const s of [-1,1]){const w=sp(.9,gold,s*.7,5.6,-.2,.25,.6,1.3);w.rotation.z=s*.5;}cl(-6.2,6.2,-6.2,6.2,.8);
  const p=grp(0,-8.6,Math.PI);box(1.6,.9,.2,stone,0,.45,0,p);sign(p,'THE FOUNDER · A SWAN · 1891',1.5,.3,'#d8b860','#1a2a4a',.6,'bold 60px Georgia, serif',.11);
  me(0,0,9,9,'#86b25c');me(0,0,6,6,'#7fb6c8');ml(0,0,'THE FOUNDER','#1a2a4a');}
 // the rivalry banner, strung across the boulevard
 {const z0=-9.6,z1=9.6,x=-52;for(const z of [z0,z1])cy(.12,.14,7,black,x,3.5,z,8);const g=grp(x,0,Math.PI/2);
  const t=ctex(1024,160,(c,w,h)=>{c.fillStyle='#1a2a4a';c.fillRect(0,0,w,h);c.fillStyle='#d8b860';c.font='bold 70px Georgia, serif';c.textAlign='center';c.fillText('EAST HAVEN 41 · WESTHAVEN 0',w/2,78);c.font='italic 36px Georgia, serif';c.fillStyle='#f4ecd8';c.fillText('The Thanksgiving Classic · Since 1983 · Not Close',w/2,130);},false);
  const m=new THREE.MeshStandardMaterial({map:t,roughness:.8,side:THREE.DoubleSide});mesh(new THREE.PlaneGeometry(14,2.2),m,0,5.6,0,g,false);}
 // shopfronts: cream stone, gold letters, striped awnings (north side of the boulevard)
 const shop=(x0,x1,z0,z1,face,name,aw,h=8.5)=>{const w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2;bx(w,h,d,cream,cx,h/2,cz);bx(w+.4,.5,d+.4,stone,cx,h+.25,cz);bx(w+.2,.35,d+.2,stone,cx,h*.52,cz);
  const fz=face>0?z1:z0,s=face,g=grp(cx,fz+s*.02,s>0?0:Math.PI);
  box(w-2,2.6,.1,glass,0,1.9,0,g);for(let i=-1;i<=1;i+=2)box(.25,3.2,.2,gold,i*(w/2-1),1.6,.06,g);box(1.6,2.6,.12,M(0x2a1a10),0,1.3,.04,g);
  sign(g,name,w*.8,.9,'#1a2a4a','#d8b860',3.7,'bold 64px Georgia, serif',.12);
  const am=new THREE.MeshStandardMaterial({map:ctex(64,64,(c,w2,h2)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#f4ecd8':aw;c.fillRect(i*8,0,8,h2);}},true),roughness:.85});
  const a=box(w-1,.08,1.8,am,0,4.5,.9,g);a.rotation.x=.32;for(let i=0;i<2;i++)box(w*.36,1.4,.06,glass,(i?1:-1)*w*.24,6.3,.06,g);
  cl(x0,x1,z0,z1,h);mr(x0,z0,x1,z1,'#efe6d2');};
 shop(-98,-82,-26,-10,1,'MAISON OLIVIER','#1a2a4a');shop(-80,-64,-26,-10,1,'BRIOCHE & FILS','#c0392b');shop(-62,-46,-26,-10,1,'PEMBROKE FINE JEWELERS','#2a5a3a');shop(-44,-30,-26,-10,1,'THE GILDED PAW','#8a4ad0');shop(-28,-14,-24,-10,1,'SAILCLOTH & CO.','#2a6a9a',7.5);
 post(-66.5,-8.4,0,'BREAD FROM $14',2.2,'#f4ecd8','#c0392b');
 ml(-56,-18,'BOUTIQUES','#1a2a4a');
 // Town Hall (columns, a pediment, a green dome) and the café, south side
 {const x0=-98,x1=-64,z0=11,z1=28;bx(34,10,17,stone,-81,5,19.5);bx(35,.6,18,stone,-81,10.3,19.5);cy(4.5,4.5,3,cream,-81,12,22,24);const dm=mesh(new THREE.SphereGeometry(4.6,24,12,0,Math.PI*2,0,Math.PI/2),cop,X(-81),13.5,Z(22),bg);sp(.4,gold,-81,18.4,22);
  for(let i=0;i<6;i++)cy(.45,.5,7.5,white,-92+i*4.4,4.35,10.6,14);bx(26,.6,3,white,-81,8.4,10.6);const pd=mesh(new THREE.CylinderGeometry(2.2,2.2,26,3),white,X(-81),9.4,Z(10.6),bg);pd.rotation.set(0,0,Math.PI/2);pd.scale.set(1,1,.5);
  bx(28,.4,4,stone,-81,.2,9.3);const g=grp(-81,9.08,Math.PI);sign(g,'EAST HAVEN TOWN HALL',12,.5,'#f4ecd8','#1a2a4a',8.4,'bold 70px Georgia, serif',.03);cl(x0,x1,z0,z1,10);mr(x0,z0,x1,z1,'#f4ecd8');ml(-81,20,'TOWN HALL','#1a2a4a');}
 {bx(18,6,12,cream,-50,3,22);bx(18.4,.4,12.4,stone,-50,6.2,22);const g=grp(-50,15.98,Math.PI);box(16,2.4,.1,glass,0,1.7,0,g);sign(g,'LE PETIT CAFÉ',9,.8,'#f4ecd8','#2a5a3a',4.4,'italic bold 80px Georgia, serif',.06);cl(-59,-41,16,28,6);mr(-59,16,-41,28,'#efe6d2');
  for(const x of [-56,-50,-44]){cy(.5,.5,.06,white,x,.75,13,16);cy(.04,.04,.75,black,x,.38,13,6);cy(.03,.03,2.3,white,x,1.4,13,6);mesh(new THREE.ConeGeometry(1.4,.6,8),M(0x2a5a3a),X(x),2.5,Z(13),bg);for(const s of [-1,1])bx(.4,.9,.4,black,x+s*.8,.45,13);}}
 {bx(14,9,14,stone,-21,4.5,19);for(let i=0;i<4;i++)cy(.35,.4,6,white,-26+i*3.4,3,11.8,12);const g=grp(-21,11.98,Math.PI);sign(g,'HAVEN TRUST · PRIVATE BANKING',8,.6,'#1a2a4a','#d8b860',6.8,'bold 58px Georgia, serif',.06);cl(-28,-14,12,26,9);mr(-28,12,-14,26,'#efe6d2');}
 // Lake East Haven (four feet bigger than Lake Westhaven), a boathouse, a dock, a sailboat that never leaves
 {const L={x:-60,z:-66,rx:44,rz:22};WATERS.push({x:X(L.x),z:Z(L.z),rx:L.rx,rz:L.rz});const w=disc(L.x,L.z,1,.04,waterM,64);w.scale.set(L.rx,L.rz,1);const r=mesh(new THREE.RingGeometry(.98,1.05,64),stone,X(L.x),.035,Z(L.z),bg,false);r.rotation.x=-Math.PI/2;r.scale.set(L.rx,L.rz,1);
  me(L.x,L.z,L.rx,L.rz,'#7fb6c8');ml(L.x,L.z,'LAKE EAST HAVEN','#1a2a4a');
  post(-60,-41,0,'LAKE EAST HAVEN · 4 FT LARGER THAN LAKE WESTHAVEN',5,'#1a2a4a','#f2e6c8');
  bx(10,5,7,white,-98,2.5,-80);mesh(new THREE.ConeGeometry(7,2.6,4),slate,X(-98),6.3,Z(-80),bg).rotation.y=Math.PI/4;cl(-103,-93,-83.5,-76.5,5);mr(-103,-83.5,-93,-76.5,'#f4ecd8');
  pl(-93,-80,-79,-77,.25,M(0x9a7a5a,{roughness:.9}),2);for(let x=-92;x<=-80;x+=3)for(const z of [-79,-77])cy(.1,.1,.6,M(0x6a5038),x,.1,z,6);
  const b=grp(-48,-70,.6);box(1.6,.5,5,white,0,.3,0,b);box(1.55,.12,4.6,M(0x9a7a5a),0,.58,0,b);box(.1,7,.1,M(0xd8d2c6),0,3.9,.2,b);const sl=mesh(new THREE.ConeGeometry(1.6,6,3),M(0xf4f4ee,{side:THREE.DoubleSide}),0,3.8,1.2,b);sl.scale.set(.05,1,1);
  for(const [x,z] of [[-70,-60],[-40,-76],[-58,-80]])wildActor({id:'amb',name:'Swan',sp:'swan',at:[X(x),Z(z)],r:6,amb:true,h2:.9});}
 // the country club, its terrace, the green, a tennis court
 {const x0=18,x1=82,z0=-48,z1=-22;bx(64,9,26,white,50,4.5,-35);bx(65,.6,27,stone,50,9.3,-35);const rf=mesh(new THREE.CylinderGeometry(.1,14,4,4),M(0x2a4a3a,{roughness:.7}),X(50),11.6,Z(-35),bg);rf.rotation.y=Math.PI/4;rf.scale.set(2.3,1,.95);
  for(let i=0;i<8;i++)cy(.45,.5,8,white,30+i*5.7,4,-21.2,14);bx(44,.7,3,white,50,8.3,-21.2);
  for(let i=0;i<10;i++){const x=22+i*6;bx(3,3.2,.1,glass,x,3,-21.95);bx(3,3,.1,glass,x,6.6,-21.95);}
  const g=grp(50,-21.9);sign(g,'THE EAST HAVEN COUNTRY CLUB',16,1,'#1a2a4a','#d8b860',9.2,'bold 76px Georgia, serif',.95);
  cl(x0,x1,z0,z1,9);mr(x0,z0,x1,z1,'#f8f6f0');ml(50,-35,'COUNTRY CLUB','#1a2a4a');
  // terrace: flagstones, tables, the Haven Cup on its plinth
  pl(28,72,-21,-12,.04,pave,3);for(const x of [32,40,60,68]){cy(.6,.6,.06,white,x,.78,-16,16);cy(.05,.05,.78,black,x,.39,-16,6);cy(.03,.03,2.2,white,x,1.3,-16,6);mesh(new THREE.ConeGeometry(1.5,.5,8),M(0xf4ecd8),X(x),2.4,Z(-16),bg);}
  cy(.5,.6,1.1,stone,50,.55,-15,12);cl(49.4,50.6,-15.6,-14.4,1.1);
  post(50,-11.2,0,'MEMBERS ONLY · NO GEESE (THIS MEANS YOU)',4.2,'#f8f6f0','#1a2a4a');
  // the green: lighter, flatter, a flag, a bunker, a golf cart that is not for you
  const gm=new THREE.MeshStandardMaterial({map:TX.grass,color:col(0xc8f098),roughness:.8});pl(16,116,-96,-56,.03,gm,3);const sd=disc(60,-78,1,.045,M(0xe8dcb0,{roughness:1}),24);sd.scale.set(6,3.5,1);
  disc(92,-74,.11,.05,black,10);cy(.02,.02,2.4,white,92,1.2,-74,6);const fg=grp(92,-74);const fl=box(.9,.55,.02,M(0xc0392b,{side:THREE.DoubleSide}),.45,2.1,0,fg);
  mr(16,-96,116,-56,'#a6d27a');me(60,-78,6,3.5,'#e8dcb0');ml(70,-62,'THE GREEN','#1a2a4a');
  // tennis
  pl(88,116,-50,-24,.035,M(0x3a7a5a,{roughness:.8}));for(const [a,b,c,d] of [[88,116,-50,-49.8],[88,116,-24.2,-24],[88,88.2,-50,-24],[115.8,116,-50,-24],[88,116,-37.1,-36.9]])pl(a,b,c,d,.04,white);bx(28,1,.05,M(0x222222),102,.5,-37);mr(88,-50,116,-24,'#3a7a5a');}
 // mansions: columns, a pediment, wings, gate pillars, a hedge, a pool out back, a car you can't afford in the drive
 const RN=['Pembroke','Vanderhaven','Ashcombe','Whitmore','Thistlewood','Carrington','Ellsworth','Fairbanks'];
 const mansion=(cx,cz,face,i)=>{const fz=cz+face*11,bz=cz-face*2,tint=[0xf4ecd8,0xf8f6f0,0xe8dcc8,0xf2e2d0][i%4],wm=wallMat(tint,TX.concrete),roof=[slate,M(0x3a3a3a,{roughness:.7}),M(0x6a4a3a,{roughness:.8})][i%3];
  bx(20,9,12,wm,cx,4.5,bz);for(const s of [-1,1]){bx(8,6.5,10,wm,cx+s*13,3.25,bz+face*.5);const r2=mesh(new THREE.CylinderGeometry(.1,6.2,2.4,4),roof,X(cx+s*13),7.7,Z(bz+face*.5),bg);r2.rotation.y=Math.PI/4;r2.scale.set(1,1,.82);}
  const r=mesh(new THREE.CylinderGeometry(.1,12.5,3.6,4),roof,X(cx),10.8,Z(bz),bg);r.rotation.y=Math.PI/4;r.scale.set(1.15,1,.7);
  for(let k=0;k<4;k++)cy(.32,.36,7,white,cx-4.5+k*3,3.5,bz+face*7.2,12);bx(11,.6,1.2,white,cx,7.3,bz+face*7.2);const pd=mesh(new THREE.CylinderGeometry(1.4,1.4,11,3),white,X(cx),8.1,Z(bz+face*7.2),bg);pd.rotation.set(0,0,Math.PI/2);pd.scale.set(1,1,.5);
  const g=grp(cx,bz+face*6.02,face>0?0:Math.PI);box(1.8,3,.1,M(0x1a2a4a),0,1.5,0,g);
  for(let k=-3;k<=3;k++){if(!k)continue;box(1.2,1.8,.08,glass,k*2.6,2.2,0,g);box(1.2,1.8,.08,glass,k*2.6,6.3,0,g);box(1.5,.15,.2,white,k*2.6,1.2,.05,g);}
  cl(cx-17,cx+17,bz-6,bz+6,9);for(const s of [-1,1]){bx(1.2,1.6,1.2,stone,cx+s*3.4,.8,fz);sp(.4,stone,cx+s*3.4,1.9,fz);cl(cx+s*3.4-.6,cx+s*3.4+.6,fz-.6,fz+.6,1.6);}
  for(const s of [-1,1]){bx(14,1.3,.9,hedge,cx+s*11,.65,fz);cl(cx+s*11-7,cx+s*11+7,fz-.45,fz+.45,1.3);}
  pl(cx-1.6,cx+1.6,Math.min(fz,bz+face*6),Math.max(fz,bz+face*6),.03,pave,3);
  // the pool, behind
  const pz=bz-face*10;pl(cx-6,cx+6,pz-3,pz+3,.035,stone,3);pl(cx-5,cx+5,pz-2.2,pz+2.2,.045,M(0x5ac8e8,{roughness:.1,emi:0x0a3a4a,emissiveIntensity:.3}));
  for(const s of [-1,1]){cy(.12,.16,2,trunk,cx+s*9,1,fz-face*2,6);mesh(new THREE.ConeGeometry(1,2.6,10),hedge,X(cx+s*9),3,Z(fz-face*2),bg);}
  mr(cx-17,bz-6,cx+17,bz+6,'#efe6d2');mr(cx-6,pz-2.2,cx+6,pz+2.2,'#7fd0e8');ml(cx,bz+1,RN[i].toUpperCase(),'#1a2a4a');
  const c=addParked(X(cx+6),Z(fz-face*3.2),face>0?Math.PI/2:-Math.PI/2,i%3===1?'limo':i%3===2?'suv':'sports',[0x1a1a1a,0xf2f2ee,0x7b1e1e,0x1e2a3a,0xc0c4c8,0x2a4a3a,0xd8b860,0x3a2a4a][i],{label:'the '+RN[i]+'s’ '+(i%3===1?'limousine':i%3===2?'Range Royce':'roadster'),lux:i%3===1?1400:i%3===2?1100:1250});RGN.cars=(RGN.cars||[]).concat(c);};
 mansion(-80,44,1,0);mansion(-36,44,1,1);mansion(40,44,1,2);mansion(84,44,1,3);mansion(-80,84,-1,4);mansion(-36,84,-1,5);mansion(40,84,-1,6);mansion(84,84,-1,7);
 ml(0,64,'VANDERHAVEN ROW','#f2e6c8');ml(0,-60,'PEMBROKE LANE','#f2e6c8');
 // a Haven Patrol golf cart, parked
 {const g=grp(12,-12,.4);box(1.3,.5,2.3,white,0,.55,0,g);box(1.25,.06,1.6,M(0x1a2a4a),0,1.85,-.1,g);for(const s of [-1,1])box(.05,1.1,.05,black,s*.6,1.3,.6,g);sign(g,'HAVEN PATROL',1.2,.22,'#1a2a4a','#d8b860',.62,'bold 60px Inter, Arial',1.17);for(const [a,b] of [[-.62,.75],[.62,.75],[-.62,-.75],[.62,-.75]]){const w=box(.12,.36,.36,black,a,.2,b,g);}}
 mergeStatic(bg);
 // the Haven Cup: on its plinth on the terrace. Bring it home to Westhaven.
 if(!SAVE.havenCup){RGN.cup=addObj('trophy','The Haven Cup',X(50),1.12,Z(-15),'eh_chad',{val:400,rotY:0});RGN.cup.mesh.scale.setScalar(1.6);}
 // loot that belongs to people who won't notice
 addObj('jewelry','A tennis bracelet (diamond)',X(-56),.82,Z(13.2),'eh_bitsy',{val:180});addObj('vase','A Ming-ish vase',X(-33),.05,Z(50.6),'eh_chad',{val:120});addObj('painting','A small Monet (probably)',X(37),.05,Z(50.6),'eh_chad',{val:220});addObj('goldbar','A gold doorstop',X(87),.05,Z(50.6),'eh_chad',{val:150});
 // the people
 const L=[['eh_reggie','Reginald',{skin:0xc89a78,shirt:0x1a2a4a,pants:0x1a2a4a,hair:0x8a8a8a,hairStyle:'bald',mustache:0x8a8a8a,cap:0x1a2a4a},[[-100,2.2,1e9]]],
  ['eh_chad','Chadwick Pembroke III',{skin:0xf0d0b0,shirt:0xf4c0c8,pants:0xe8dcb8,hair:0xd8b870,jacket:0x1a2a4a,shoes:0x6a3a1a},[[-90,9,6],[-30,9,5],[-12,-9,8],[-70,-9,6]]],
  ['eh_bitsy','Bitsy Vanderhaven',{skin:0xf2d0b5,shirt:0xf8f8f8,pants:0xf8f8f8,shorts:true,hair:0xe8c880,hairStyle:'bob',sunglasses:true},[[96,-22,10],[108,-22,8],[60,-14,12]]],
  ['eh_pierre','Pierre',{skin:0xe8c0a0,shirt:0xf8f8f8,pants:0x2a2a2a,hair:0x2a1a12,mustache:0x2a1a12,apron:0xf4f4f0},[[-72,-8.8,1e9,0]]],
  ['eh_trent','Officer Trent · Haven Patrol',{skin:0xd8a880,shirt:0xf8f8f8,pants:0x1a2a4a,hair:0x6a4a2a,cap:0x1a2a4a,sunglasses:true},[[12,-9,8],[-100,9,6],[-6,57,7],[100,57,6],[10,9,5]]],
  ['eh_sloane','Sloane',{skin:0xf2d0b5,shirt:0x2ad0b0,pants:0x1a1a1a,hair:0x2a1a12,hairStyle:'long',sunglasses:true},[[-110,61,1],[110,61,1],[110,67,1],[-110,67,1]]],
  ['eh_thurston','Thurston',{skin:0xf0c8a8,shirt:0xf4e04a,pants:0xe8e0d0,hair:0xb8b8b8,cap:0xf8f8f8},[[88,-72,10],[60,-66,12],[40,-84,9]]],
  ['eh_greta','Greta',{skin:0xe8c4a8,shirt:0x6a7a8a,pants:0x3a3a3a,hair:0x8a6a4a,bun:true},[[-30,-40,9],[-82,-40,10],[-60,-36,8]]]];
 for(const [id,name,look,r] of L){addNPC(id,name,'neighbor',look,r,{speed:id==='eh_sloane'?2.6:1.05,run:3.6,tol:id==='eh_trent'?4:7,h2:1.85});const n=NPCS[NPCS.length-1];n.extra=true;n.rgn='east';n.h.g.position.copy(n.pos);RGN.ppl.east.push(n);}
 Object.assign(CHAT,{
  eh_reggie:{t:'Reginald · East Haven gate',first:`Name?|*You honk.*|I don’t see a “Honk” on the list.|*He waves you through anyway.*|I wave everyone through. I’ve been asked to stop. I haven’t.`,
   amb:[`East Haven, est. 1891. Westhaven, est. 1892. They copied us. They copied the name.`,`I’ve worked this gate thirty years. I’ve stopped one car. It was mine. I was late.`,`If anyone asks, I checked your papers. You had lovely papers.`,`They pay me to look stern. I’m looking stern now. Can you tell.`],lines:{near:[`Lovely day for it.`,`Welcome to East Haven. Please don’t.`]}},
  eh_chad:{t:'Chadwick Pembroke III · HOA President',first:`Oh. Oh, no.|Is that a Westhaven goose? On the boulevard?|I’m the president of the Homeowners’ Association. I’ve read about you. In the minutes.|Ordinance 14-B. No geese. It passed unanimously. You were the reason.`,
   amb:[`Westhaven’s water tower is visible from my tennis court. I’ve asked them to move it.`,`We’ve won the Thanksgiving Classic forty-one years running. Their kicker is a dentist.`,`Our lake is four feet bigger than theirs. We had a man measure it. Then a second man.`,`The Haven Cup has never left East Haven. It never will. Why are you looking at it like that.`,`My great-grandfather founded East Haven. His swan is on the fountain. The swan is also named Chadwick.`],lines:{near:[`Shoo. Shoo, I said.`,`I’m writing this down.`],stolen:[`That belongs to the Association!`,`TRENT. TRENT, IT’S TAKING THINGS.`]}},
  eh_bitsy:{t:'Bitsy Vanderhaven',first:`Oh my god, a goose.|Is it a rescue? Is it a breed? Is it hypoallergenic?|I’ll take two.`,
   amb:[`I lost a tennis bracelet at the café. I bought another one. It’s fine.`,`I drove through Westhaven once. On purpose. For a dare.`,`Our pro used to coach in Westhaven. He doesn’t talk about it.`,`The club does a bread service. Fourteen dollars a slice. It’s a sourdough. It has a name. The name is Gerard.`],lines:{near:[`Hi, goose!`,`Don’t touch my racquet. It’s a whole thing.`]}},
  eh_pierre:{t:'Pierre · Brioche & Fils',first:`Bonjour.|You are looking at my bread.|Everyone in East Haven looks at my bread. Nobody in East Haven eats bread.|They buy it for the bag.`,
   amb:[`A baguette is fourteen dollars. The bag is free. People pay for the bag.`,`In Westhaven, I hear, they throw bread to ducks. To DUCKS. Mon dieu.`,`I am not French. I am from Calder City. Don’t tell them.`,`The croissant is laminated eighty-one times. I counted. I had time.`],lines:{near:[`Not the window. Please.`,`Bonjour, goose.`]}},
  eh_trent:{t:'Officer Trent · Haven Patrol',first:`Haven Patrol. Private security.|I can’t arrest you. I want to be clear about that up front. It’s a liability thing.|What I can do is write you a very strongly worded letter.|I’ve written four this morning. Two to Westhaven.`,
   amb:[`The Westhaven police can’t come in here. Jurisdiction. They tried once. We had them towed.`,`I applied to the real police. In Westhaven. They said I was overqualified. I think they were being nice.`,`My golf cart goes eleven miles an hour. Downhill.`,`If you take the Haven Cup, I will be very, very disappointed.`],lines:{near:[`Move along. Please. If you want.`,`I’m watching you. Professionally.`],stolen:[`Sir. Ma’am. Goose. Put it down.`,`That’s going in the letter.`]}},
  eh_sloane:{t:'Sloane',first:`*Sloane jogs in place.*|Can’t stop. Heart rate.|*She jogs off. She comes back.*|Are you from Westhaven? You have a Westhaven look. It’s the posture.`,
   amb:[`Twelve laps of Vanderhaven Row is a 5K. I do eighteen. Nobody asked me to.`,`I’ve never been to Westhaven. I’ve seen it from the highway. It was fine. It looked fine.`],lines:{near:[`On your left!`,`Can’t stop!`]}},
  eh_thurston:{t:'Thurston',first:`Shh. I’m putting.|*He misses.*|That’s your fault. You honked in my backswing. You honked in my soul.`,
   amb:[`I’ve been a member for fifty years. I have never once made par. It’s about the walk.`,`Westhaven has a mini golf. Mini. They think it counts.`,`The fourteenth hole has a goose problem. Had. We had a goose problem. Some of us still do.`],lines:{near:[`Fore. That means you.`,`Off the green, please.`]}},
  eh_greta:{t:'Greta · a nanny',first:`I look after the Ashcombe twins. They’re at polo. They’re four.|*She sits back.*|This is my one hour. Don’t ruin it.`,
   amb:[`I live in Westhaven. Don’t tell anyone here. They think I live in the gatehouse.`,`The swans here have a nicer pond than I have an apartment.`,`If you’re going to take something, take the cup. They’ll lose their minds. I’d love that.`],lines:{near:[`Hello, goose from home.`,`Shh. My hour.`]}}});
 for(const n of RGN.ppl.east){const C=CHAT[n.id];n.lines=n.lines||{};for(const k in C.lines)n.lines[k]=(n.lines[k]||[]).concat(C.lines[k]);if(!n.lines.first)n.lines.first=[C.first.split('|')[0]];}}

/* ---------- Calder City ---------- */
/* ---------- an airliner: nose to +z, wheels at y 0 ---------- */
const AIRLIV=[[0x1a3a7a,0xc0392b,'CALDER AIR'],[0x0a7a7a,0xf2c230,'PELICAN PACIFIC'],[0xe8731a,0x1a1a1a,'BUDGETWING'],[0x1a3a7a,0xc0392b,'CALDER AIR']];
function airliner(li){const [a,b]=AIRLIV[li%AIRLIV.length],g=new THREE.Group(),W=M(0xf4f4f2,{roughness:.4}),A=M(a,{roughness:.45}),B=M(b),dk=M(0x1a2430,{roughness:.2}),gr=M(0x8a8e94,{metalness:.6,roughness:.35}),y=3.3;
 const f=cyl(1.9,1.9,26,W,0,y,0,g,18);f.rotation.x=Math.PI/2;const n=sp0(1.9,W,0,y,13,g);n.scale.set(1,1,1.7);
 const t=cyl(.5,1.9,8,W,0,y+.55,-17,g,18);t.rotation.x=-Math.PI/2;t.scale.set(1,1,1);
 for(const s of [-1,1]){box(.05,.32,24,dk,s*1.88,y+.55,0,g);box(.05,.5,26,A,s*1.85,y-.5,0,g);
  const w=box(13,.32,4.2,W,s*7.6,y-1,.5,g);w.rotation.y=s*.32;w.rotation.z=s*-.06;const e=cyl(.85,.85,3.2,gr,s*5.6,y-2,2.2,g,14);e.rotation.x=Math.PI/2;cyl(.6,.6,.1,dk,s*5.6,y-2,3.82,g,14).rotation.x=Math.PI/2;
  const h=box(4.6,.22,2,W,s*2.6,y+.9,-18.6,g);h.rotation.y=s*.3;cyl(.12,.12,y-1.2,gr,s*2.4,(y-1.2)/2,-.5,g,6);cyl(.55,.55,.5,dk,s*2.4,.55,-.5,g,12).rotation.z=Math.PI/2;}
 const fin=box(.3,5.6,4.4,A,0,y+4,-17.8,g);fin.rotation.x=-.42;box(.32,1,3,B,0,y+5.2,-18.6,g).rotation.x=-.42;
 box(2.2,.5,1.2,dk,0,y+.9,14.6,g).rotation.x=.5;cyl(.1,.1,y-1.4,gr,0,(y-1.4)/2,10,g,6);cyl(.45,.45,.4,dk,0,.45,10,g,10).rotation.z=Math.PI/2;
 const nav=[sp0(.18,M(0xff2020,{emi:0xff2020,emissiveIntensity:2}),-13.4,y-.8,-1.8,g),sp0(.18,M(0x20ff40,{emi:0x20ff40,emissiveIntensity:2}),13.4,y-.8,-1.8,g)];g.userData.nav=nav;
 return g;}
function sp0(r,m,x,y,z,p){return mesh(new THREE.SphereGeometry(r,14,10),m,x,y,z,p);}
function rgBuildWest(){const D=RGDEF.west,bg=new THREE.Group();scene.add(bg);const K=rgKit(D,bg),{X,Z,pl,disc,bx,cy,sp,col:cl,mr,me,ml,grp,sign,post}=K;
 const conc=new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0xc8c4bc),roughness:.95}),walk=new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0xd8d4cc),roughness:.9}),black=M(0x1a1a1a,{roughness:.5}),white=M(0xf2f2ee),yel=M(0xe8c040),glass=M(0x2a3a44,{roughness:.15,metalness:.4});
 {const g=new THREE.PlaneGeometry(560,560);scaleUV(g,140,140);const m=mesh(g,conc,X(0),0,Z(0),bg,false);m.rotation.x=-Math.PI/2;}
 mr(-125,-115,125,115,'#8a8a8a');
 // the grid: five streets each way, 12 m of road, 4 m of sidewalk
 const S=[-90,-45,0,45,90];
 for(const c of S){pl(-120,c===0?190:120,c-6,c+6,.02,asph,8);pl(c-6,c+6,-110,110,.021,asph,8);mr(-120,c-6,120,c+6,'#4a4c50');mr(c-6,-110,c+6,110,'#4a4c50');
  for(let t=-116;t<116;t+=6){pl(t,t+3,c-.06,c+.06,.026,yel);pl(c-.06,c+.06,t,t+3,.026,yel);}}
 mr(120,-6,200,6,'#4a4c50');pl(120,190,-7.5,-6,.022,conc);pl(120,190,6,7.5,.022,conc);
 // crosswalks
 for(const a of S)for(const b of S)for(let i=-5;i<=5;i+=1.4){pl(a+7,a+9.5,b+i-.3,b+i+.3,.03,white);pl(a+i-.3,a+i+.3,b+7,b+9.5,.03,white);}
  // blocks. Calder was built by five cities that never spoke to each other: New York up the north side, Chicago down the middle, LA and San Francisco along the south.
  /* facades: a map and a lit-window emissive map drawn on the same grid. One copy of a texture covers mw × mh metres. */
  const FAC={},dim=(c,x,y,w,h,a=.4)=>{c.fillStyle=`rgba(0,0,0,${Math.random()*a})`;c.fillRect(x,y,w,h);},
   gl=(c,x,y,w,h,a,b)=>{const g=c.createLinearGradient(x,y,x+w*.6,y+h);g.addColorStop(0,b||'#5a6a7a');g.addColorStop(1,a||'#1e2832');c.fillStyle=g;c.fillRect(x,y,w,h);};
  const fac=(id,o)=>{const cells=[],W=256,H=512,cw=W/o.c,rh=H/o.r;
   const t=ctex(W,H,(c,w,h)=>{c.fillStyle=o.bg;c.fillRect(0,0,w,h);o.pre&&o.pre(c,w,h,cw,rh);for(let r=0;r<o.r;r++)for(let k=0;k<o.c;k++){const [l,tp,rr,b]=o.in,q=[k*cw+l*cw,r*rh+tp*rh,cw*(1-l-rr),rh*(1-tp-b)];cells.push([q,Math.random()<(o.on||.45)]);o.win(c,...q);}
    o.post&&o.post(c,w,h,cw,rh);c.fillStyle=o.bg;c.fillRect(0,h-3,3,3);});
   const tn=ctex(W,H,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);let n=0;for(const [q,on] of cells)if(on){c.fillStyle=['#ffe0a0','#fff0c8','#d8e8ff','#ffd890'][n++%4];if(o.lit)o.lit(c,...q);else c.fillRect(...q);}});
   FAC[id]={mw:o.mw,mh:o.mh,m:(o.tints||[0xffffff]).map(tc=>{const m=new THREE.MeshStandardMaterial({map:t,color:col(tc),roughness:o.ro||.85,metalness:o.me||0,emissiveMap:tn,emissive:col(0xffffff),emissiveIntensity:0});RGN.mats.push(m);return m;})};};
  const arch=(c,x,y,w,h)=>{c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y+w*.6);c.lineTo(x+w/2,y);c.lineTo(x+w,y+w*.6);c.lineTo(x+w,y+h);c.fill();};
  fac('deco',{bg:'#d8cdb4',c:4,r:8,mw:8,mh:28,in:[.3,.14,.3,.22],tints:[0xffffff,0xe8e0d0,0xf2dcc0],
   pre:(c,w,h,cw)=>{for(let k=0;k<=4;k++){c.fillStyle='#ece3ce';c.fillRect(k*cw-7,0,14,h);c.fillStyle='#b8ab92';c.fillRect(k*cw+7,0,2,h);}},
   win:(c,x,y,w,h)=>{gl(c,x,y,w,h);c.fillStyle='#8a7a5a';c.fillRect(x,y+h,w,h*.2);dim(c,x,y,w,h);}});
  fac('glass',{bg:'#3a5068',c:4,r:6,mw:12,mh:24,in:[.03,.04,.03,.08],tints:[0xffffff,0xc0dcf0,0xc8f0e0,0x98a8b8],ro:.15,me:.5,on:.4,
   win:(c,x,y,w,h)=>{gl(c,x,y,w,h,'#1a3048','#7a9ab8');c.fillStyle='rgba(255,255,255,.08)';c.fillRect(x,y,w*.3,h);dim(c,x,y,w,h,.25);}});
  fac('steel',{bg:'#3a3d44',c:5,r:9,mw:10,mh:30,in:[.08,.1,.08,.12],tints:[0xffffff,0xd8c8a8,0xb0b0b8],ro:.4,me:.6,
   win:(c,x,y,w,h)=>{gl(c,x,y,w,h,'#22201a','#6a6250');dim(c,x,y,w,h,.3);},post:(c,w,h,cw)=>{c.fillStyle='#50535a';for(let k=1;k<5;k++)c.fillRect(k*cw-2,0,4,h);}});
  fac('brick',{bg:'#9a5a46',c:4,r:4,mw:12,mh:14,in:[.22,.2,.22,.3],tints:[0xffffff,0xd8b8a8,0xc89070,0xb0a8a0],
   pre:(c,w,h)=>{c.fillStyle='rgba(0,0,0,.12)';for(let y=0;y<h;y+=6){c.fillRect(0,y,w,1);for(let x=(y/6%2)*8;x<w;x+=16)c.fillRect(x,y,1,6);}},
   win:(c,x,y,w,h)=>{c.fillStyle='#c8bca8';c.fillRect(x-5,y-10,w+10,6);c.fillStyle='#e8e4da';c.fillRect(x-3,y-3,w+6,h+6);gl(c,x,y,w,h);c.fillStyle='#e8e4da';c.fillRect(x,y+h*.5-1.5,w,3);c.fillRect(x+w/2-1.5,y,3,h);dim(c,x,y,w,h);}});
  fac('brown',{bg:'#6e4c3a',c:3,r:4,mw:7.5,mh:13,in:[.25,.18,.25,.3],tints:[0xffffff,0xe0c8b8,0xc8b0a0,0xa89080],
   win:(c,x,y,w,h)=>{c.fillStyle='#4a3428';c.fillRect(x-4,y-4,w+8,h+8);gl(c,x,y,w,h);c.fillStyle='#b8a088';c.fillRect(x-7,y-12,w+14,8);c.fillRect(x-4,y+h+3,w+8,4);c.fillStyle='#e8e0d0';c.fillRect(x,y+h*.45,w,3);dim(c,x,y,w,h);}});
  fac('goth',{bg:'#e4d8c0',c:4,r:8,mw:8,mh:28,in:[.3,.16,.3,.16],tints:[0xffffff,0xf0e0c8],
   pre:(c,w,h,cw)=>{for(let k=0;k<=4;k++){c.fillStyle='#f4ead6';c.fillRect(k*cw-5,0,10,h);c.fillStyle='#c8b898';c.fillRect(k*cw+5,0,2,h);}},
   win:(c,x,y,w,h)=>{c.fillStyle='#2a3038';arch(c,x,y,w,h);dim(c,x,y,w,h,.25);},lit:arch});
  fac('mod',{bg:'#ecebe6',c:6,r:8,mw:12,mh:28,in:[.02,.32,.02,.22],tints:[0xffffff,0xe4e8f0,0xf0ece0],ro:.6,
   win:(c,x,y,w,h)=>{gl(c,x,y,w,h,'#1a2630','#5a7488');dim(c,x,y,w,h,.2);}});
  fac('stucco',{bg:'#ead6b8',c:3,r:4,mw:10,mh:13,in:[.3,.25,.3,.3],tints:[0xffffff,0xf8e0d0,0xf4f4e4,0xe8c8a8],ro:.95,
   pre:(c,w,h)=>{for(let i=0;i<900;i++){c.fillStyle=Math.random()<.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.07)';c.fillRect(Math.random()*w,Math.random()*h,3,3);}},
   win:(c,x,y,w,h)=>{c.fillStyle='#5a3a24';c.fillRect(x-3,y-3,w+6,h+6);gl(c,x,y,w,h);dim(c,x,y,w,h);}});
  fac('clap',{bg:'#f4f2ec',c:2,r:2,mw:5,mh:7,in:[.28,.2,.28,.3],tints:[0xa8d8c8,0xf4b8c4,0xf4e0a0,0xb8c8f4,0xd8b8ec,0xc8e8b0],ro:.9,
   pre:(c,w,h)=>{c.fillStyle='rgba(0,0,0,.14)';for(let y=0;y<h;y+=10)c.fillRect(0,y,w,2);},
   win:(c,x,y,w,h)=>{c.fillStyle='#fbfbf8';c.fillRect(x-9,y-16,w+18,8);c.fillRect(x-6,y-6,w+12,h+12);gl(c,x,y,w,h);c.fillStyle='#fbfbf8';c.fillRect(x,y+h*.4,w,4);dim(c,x,y,w,h);}});
  /* a box (or a prism/cylinder) wearing a facade; windows line up floor to floor because v starts at the ground */
  const fb=(w,h,d,F,ti,x,y0,z)=>{const f=FAC[F],g=new THREE.BoxGeometry(w,h,d),P=g.attributes.position,U=g.attributes.uv;
   for(let i=0;i<U.count;i++){const fi=i>>2;if(fi===2||fi===3)U.setXY(i,.004,.004);else U.setXY(i,(fi<2?P.getZ(i)+d/2:P.getX(i)+w/2)/f.mw,(P.getY(i)+h/2+y0)/f.mh);}
   return mesh(g,f.m[ti%f.m.length],X(x),y0+h/2,Z(z),bg);};
  const fc=(rb,rt,h,F,ti,x,y0,z,seg=24)=>{const f=FAC[F],g=new THREE.CylinderGeometry(rt,rb,h,seg,1,true);if(seg===4)g.rotateY(Math.PI/4);const U=g.attributes.uv;
   let n=Math.max(1,Math.round(2*Math.PI*rb/f.mw));if(seg===4)n=Math.max(4,Math.round(n/4)*4);for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)*n,(U.getY(i)*h+y0)/f.mh);
   return mesh(g,f.m[ti%f.m.length],X(x),y0+h/2,Z(z),bg);};
  /* a hip roof (square frustum stretched to w × d) */
  const hip=(w,d,h,m,x,y,z,top=.12)=>{const g=new THREE.CylinderGeometry(top*Math.SQRT1_2,Math.SQRT1_2,1,4,1);g.rotateY(Math.PI/4);g.scale(w,h,d);return mesh(g,m,X(x),y+h/2,Z(z),bg);};
  const stone=M(0xd8ccb4),darkM=M(0x2a2c30,{metalness:.5,roughness:.45}),silver=M(0xc8ccd4,{metalness:.8,roughness:.25}),roofM=M(0x5a5e64),tile=M(0xb0502e,{roughness:.85}),
   slate=M(0x4a4e58,{roughness:.8}),wood=M(0x7a5a3e,{roughness:.9}),cream=M(0xf4f0e6);
  const SHOPS=['DELI','PIZZA $1','NAILS','BAGELS','PHARMACY','DRY CLEANING','PHONES','COFFEE','BODEGA','DUMPLINGS','SHOES','LAUNDROMAT','BANK','HOT YOGA','KEYS CUT','CASH 4 GOLD'];let si=0;
  const store=(x,z,face,w)=>{const g=grp(x,z,face);box(w,2.8,.12,glass,0,1.6,0,g);const n=SHOPS[si++%SHOPS.length];sign(g,n,w*.9,.7,['#c0392b','#1a1a1a','#2a5a9a','#2a6a3a','#e8a33a'][si%5],'#fff',3.4,'bold 90px Inter, Arial',.08);};
  const shops=([ax,bx2,az,bz])=>{const cx=(ax+bx2)/2,w=Math.min(10,bx2-ax-2);store(cx,bz+.02,0,w);store(cx,az-.02,Math.PI,w);};
  const palm=(x,z,h)=>{cy(.16,.26,h,M(0x8a7458,{roughness:.95}),x,h/2,z,7);const g=grp(x,z,Math.random()*6);for(let k=0;k<8;k++){const a=k*Math.PI/4,m=box(.55,.05,3,M(0x3a7a3a,{roughness:.8}),Math.sin(a)*1.3,h-.2,Math.cos(a)*1.3,g);m.rotation.order='YXZ';m.rotation.set(-.45,a,0);}cl(x-.3,x+.3,z-.3,z+.3,h);};
  const blk=(i,j)=>[S[i-1]+10,S[i]-10,S[j-1]+10,S[j]-10];
  // —— New York ——
  /* brownstones (1,1): two rows back to back, stoops, cornices */
  {const [ax,bx2,az,bz]=blk(1,1),n=5,w=(bx2-ax)/n,dep=(bz-az)/2;
   for(const s of [-1,1]){const fz=s<0?az:bz;for(let k=0;k<n;k++){const x=ax+w*(k+.5),h=11+(k*2+(s>0?1:0))%3*1.2;fb(w-.04,h,dep,'brown',k+(s>0?1:0),x,0,fz-s*dep/2);
     bx(w+.1,.7,.9,stone,x,h-.35,fz+s*.35);bx(w+.1,.25,.4,stone,x,4.2,fz+s*.2);const sx=x-w*.25;for(let q=0;q<4;q++)bx(1.6,(q+1)*.38,.5,M(0x5e4030),sx,(q+1)*.19,fz+s*(.5*(3-q)+.25));
     bx(1.1,2.3,.12,M(0x3a2418),sx,1.52+1.15,fz+s*.06);cl(sx-.8,sx+.8,s<0?fz-2:fz,s<0?fz:fz+2,1.5);}
    cl(ax,bx2,s<0?az:bz-dep,s<0?az+dep:bz,14);}mr(ax,az,bx2,bz,'#a88070');}
  /* lofts (2,1): brick, fire escapes, a water tower on every roof */
  {const [ax,bx2,az,bz]=blk(2,1),mx=(ax+bx2)/2;[[ax,mx,24,0],[mx,bx2,30,2]].forEach(([x0,x1,h,ti])=>{const x=(x0+x1)/2,w=x1-x0;fb(w-.1,h,bz-az,'brick',ti,x,0,(az+bz)/2);bx(w,.8,bz-az+.2,M(0x7a4a3a),x,h+.4,(az+bz)/2);
    for(const s of [-1,1]){const fz=s<0?az:bz;for(let y=4.5;y<h-1;y+=3.5){bx(5,.1,1.2,darkM,x,y,fz+s*.6);bx(5,.9,.05,darkM,x,y+.45,fz+s*1.2);if(y+3.5<h-1)bg.attach(spanSeg(X(x-2),y+.1,Z(fz+s*.9),X(x+2),y+3.5,Z(fz+s*.9),.05,darkM));}}
    const tx=x+(ti?-2:2),tz=(az+bz)/2+3;for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])cy(.08,.08,3,wood,tx+a*1.1,h+1.5,tz+b*1.1,5);cy(1.6,1.6,3.2,wood,tx,h+4.6,tz,14);cy(.05,1.75,1.4,M(0x5a4a3a),tx,h+6.9,tz,14);
    cl(x0,x1,az,bz,h);});shops(blk(2,1));mr(ax,az,bx2,bz,'#a86a56');}
  // —— New York, the deco ones ——
  /* (3,1): a setback tower with a crown of steel rings and a needle */
  const deco=(Bk,ti,hs,crown)=>{const [ax,bx2,az,bz]=Bk,cx=(ax+bx2)/2,cz=(az+bz)/2;let y=0,w=bx2-ax,d=bz-az;
   for(const h of hs){fb(w,h,d,'deco',ti,cx,y,cz);bx(w+.4,.7,d+.4,stone,cx,y+h-.35,cz);y+=h;w-=5;d-=5;}
   if(crown==='rings'){for(let k=0;k<6;k++){const r=(w+5)/2*(1-k*.15);cy(r,r+.4,3,silver,cx,y+1.5+k*3,cz,12);}cy(.04,.45,16,silver,cx,y+18+8,cz,8);}
   else{bx(w,4,d,stone,cx,y+2,cz);cy(1.6,2,8,stone,cx,y+8,cz,8);cy(.6,1,8,silver,cx,y+16,cz,8);cy(.05,.3,10,silver,cx,y+25,cz,6);}
   cl(ax,bx2,az,bz,hs[0]);let yy=hs[0],ww=bx2-ax-5;for(const h of hs.slice(1)){cl(cx-ww/2,cx+ww/2,cz-ww/2,cz+ww/2,yy+h);yy+=h;ww-=5;}
   mr(ax,az,bx2,bz,'#c8bca4');shops(Bk);};
  deco(blk(3,1),0,[36,30,22,14],'rings');
  /* (1,2): the wedding cake, with a mast for airships that never came */
  deco(blk(1,2),2,[22,46,18,10],'mast');
  // —— Chicago ——
  /* (4,1): a gothic tower with a crown of flying buttresses. The newspaper left in 1998. */
  {const [ax,bx2,az,bz]=blk(4,1),cx=(ax+bx2)/2,cz=(az+bz)/2,y=58;fb(25,y,25,'goth',0,cx,0,cz);bx(25.4,.8,25.4,stone,cx,y-.4,cz);fb(17,10,17,'goth',1,cx,y,cz);
   fc(6.4,6.4,12,'goth',0,cx,y+10,cz,8);cy(6.9,6.9,.8,stone,cx,y+22.4,cz,8);cy(.1,6.6,9,stone,cx,y+27.3,cz,8);
   for(let k=0;k<8;k++){const a=k*Math.PI/4+Math.PI/8,px=cx+Math.cos(a)*9.6,pz=cz+Math.sin(a)*9.6;cy(.05,.7,7,stone,px,y+10+3.5,pz,6);
    bg.attach(spanSeg(X(px),y+12,Z(pz),X(cx+Math.cos(a)*6.4),y+20,Z(cz+Math.sin(a)*6.4),.25,stone));}
   cl(ax,bx2,az,bz,y+10);mr(ax,az,bx2,bz,'#e4d8c0');ml(cx,cz,'THE TRIBUNAL','#222');}
  /* (4,2): two round towers. Parking on the bottom floors, balconies all the way up. */
  {const [ax,bx2,az,bz]=blk(4,2),cz=(az+bz)/2;for(const [x,H] of [[ax+6.3,62],[bx2-6.3,62]]){cy(3,3,H,M(0xb8b4ac),x,H/2,cz,16);fc(5.2,5.2,H-12,'glass',1,x,12,cz,18);
    for(let y=0;y<12;y+=2.4)cy(5.9,5.9,.4,M(0xc8c4bc),x,y+.2,cz,20);for(let y=12;y<H;y+=3)cy(6.1,6.1,.3,cream,x,y+.15,cz,20);cy(6.3,6.3,.8,M(0xc8c4bc),x,H+.4,cz,20);cl(x-6,x+6,cz-6,cz+6,H);}
   mr(ax,az,bx2,bz,'#c8c4bc');}
  /* (4,3): tapered, black, braced with giant X's. Two antennas. */
  {const [ax,bx2,az,bz]=blk(4,3),cx=(ax+bx2)/2,cz=(az+bz)/2,H=110,s0=22,s1=13;fc(s0*Math.SQRT1_2,s1*Math.SQRT1_2,H,'steel',2,cx,0,cz,4);bx(s1,.8,s1,darkM,cx,H+.4,cz);bx(8,4,8,darkM,cx,H+2,cz);
   for(const s of [-1,1])cy(.25,.6,40,darkM,cx+s*3,H+20,cz,8);
   const half=y=>(s0+(s1-s0)*y/H)/2+.2,n=3;for(const [nx,nz] of [[1,0],[-1,0],[0,1],[0,-1]])for(let k=0;k<n;k++){const y0=H*k/n,y1=H*(k+1)/n,P=(s,y)=>{const h=half(y);return [X(cx+nx*h-nz*s*h),y,Z(cz+nz*h+nx*s*h)];};
    bg.attach(spanSeg(...P(-1,y0),...P(1,y1),.35,darkM));bg.attach(spanSeg(...P(1,y0),...P(-1,y1),.35,darkM));bg.attach(spanSeg(...P(-1,y1),...P(1,y1),.3,darkM));}
   cl(cx-11,cx+11,cz-11,cz+11,40);cl(cx-8,cx+8,cz-8,cz+8,H);mr(ax,az,bx2,bz,'#3a3c42');}
  // —— San Francisco ——
  /* (2,3): a white pyramid. Nobody likes it, and then everybody does. */
  {const [ax,bx2,az,bz]=blk(2,3),cx=(ax+bx2)/2,cz=(az+bz)/2,H=92,s0=22;fc(s0*Math.SQRT1_2,1.4,H,'mod',0,cx,0,cz,4);cy(.05,1.4,22,cream,cx,H+11,cz,4).rotation.y=Math.PI/4;
   for(const s of [-1,1])fb(5,26,6,'mod',0,cx+s*(s0/2*(1-62/H)+1),50,cz);cl(cx-11,cx+11,cz-11,cz+11,30);cl(cx-6,cx+6,cz-6,cz+6,H);mr(ax,az,bx2,bz,'#e8e8e4');}
  /* (4,4): painted ladies, gables and bay windows */
  {const [ax,bx2,az,bz]=blk(4,4),n=5,w=(bx2-ax)/n,dep=(bz-az)/2;
   for(const s of [-1,1]){const fz=s<0?az:bz;for(let k=0;k<n;k++){const x=ax+w*(k+.5),h=9.5+(k%2)*1.2,ti=k*2+(s>0?1:0);fb(w-.06,h,dep,'clap',ti,x,0,fz-s*dep/2);
     fb(2.6,6,1,'clap',ti,x+w*.12,2.6,fz+s*.5);bx(2.8,.2,1.2,cream,x+w*.12,8.7,fz+s*.55);
     const r=w/1.732,g=new THREE.CylinderGeometry(r,r,dep,3);g.rotateX(-Math.PI/2);g.scale(1,.7,1);mesh(g,slate,X(x),h+.35*r,Z(fz-s*dep/2),bg);
     for(let q=0;q<3;q++)bx(1.5,(q+1)*.3,.45,cream,x-w*.28,(q+1)*.15,fz+s*(.45*(2-q)+.22));}
    cl(ax,bx2,s<0?az:bz-dep,s<0?az+dep:bz,13);}mr(ax,az,bx2,bz,'#d8b8c8');ml((ax+bx2)/2,(az+bz)/2,'PAINTED LADIES','#222');}
  // —— Los Angeles ——
  /* (1,4): Spanish revival: stucco, red tile, a bell tower with no bell */
  {const [ax,bx2,az,bz]=blk(1,4),cx=(ax+bx2)/2,cz=(az+bz)/2;for(const s of [-1,1]){const z=s<0?az+4.5:bz-4.5;fb(25,8,9,'stucco',s>0?1:0,cx,0,z);hip(26,10,3.2,tile,cx,8,z,.3);cl(ax,bx2,z-4.5,z+4.5,11);
    const fz=s<0?az:bz;for(let k=0;k<=7;k++)cy(.22,.26,3.4,cream,ax+.3+k*24.4/7,1.7,fz+s*2.2,8);bx(25.4,.5,.5,cream,cx,3.6,fz+s*2.2);bx(25.4,.3,2.6,tile,cx,4,fz+s*1.1);}
   fb(5,22,5,'stucco',2,cx+5,0,cz);hip(6.4,6.4,4,tile,cx+5,22,cz,.02);for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])bx(.6,3.4,.6,M(0xead6b8),cx+5+a*2.2,19.6,cz+b*2.2);
   cl(cx+2.5,cx+7.5,cz-2.5,cz+2.5,26);disc(cx-5,cz,2,.4,waterM,18);cy(2.3,2.4,.5,M(0x3a7aa8),cx-5,.25,cz,18);mr(ax,az,bx2,bz,'#e8c8a8');ml(cx,cz,'MISSION REVIVAL','#222');}
  /* (2,4): the round tower that looks like a stack of records */
  {const [ax,bx2,az,bz]=blk(2,4),cx=(ax+bx2)/2,cz=(az+bz)/2,H=40;fc(7.8,7.8,H,'glass',3,cx,0,cz,24);for(let y=3;y<=H;y+=3)cy(9,9,.3,cream,cx,y,cz,28);
   cy(7.9,7.9,.5,cream,cx,H+.25,cz,24);cy(3,3.4,4,cream,cx,H+2.5,cz,16);cy(.08,.35,16,silver,cx,H+12.5,cz,6);sp(.4,M(0xff3020,{emi:0xff3020,emissiveIntensity:2}),cx,H+20.8,cz);
   for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])fb(5,7,5,'stucco',3,cx+a*10,0,cz+b*10);cl(cx-8,cx+8,cz-8,cz+8,H);mr(ax,az,bx2,bz,'#e8e4dc');ml(cx,cz,'RECORDS','#222');}
  /* (3,4): a glass cylinder with a crown that lights up at night */
  {const [ax,bx2,az,bz]=blk(3,4),cx=(ax+bx2)/2,cz=(az+bz)/2;fb(25,6,25,'stucco',1,cx,0,cz);fc(9,9,66,'glass',2,cx,6,cz,28);fc(7.4,7.4,8,'glass',2,cx,72,cz,24);fc(6,6,6,'glass',2,cx,80,cz,20);
   const cm=new THREE.MeshStandardMaterial({color:col(0xd8e8f0),roughness:.15,emissive:col(0xc8f0ff),emissiveIntensity:0});RGN.mats.push(cm);cy(4.6,5.8,4,cm,cx,88,cz,20);cy(.1,.5,8,silver,cx,94,cz,6);
   for(const y of [72,80,86])cy(y===72?9.2:y===80?7.6:6.2,y===72?9.2:y===80?7.6:6.2,.6,silver,cx,y,cz,28);cl(ax,bx2,az,bz,6);cl(cx-9,cx+9,cz-9,cz+9,90);mr(ax,az,bx2,bz,'#7a9ab8');shops(blk(3,4));}
  /* palms down the south sidewalks */
  for(let x=-114;x<=40;x+=10){if(S.some(c=>Math.abs(x-c)<8))continue;for(const z of [S[3]+8,S[4]+8,S[4]-8])palm(x,z,9+((x*7)%5+5)%5*.8);}
  // —— Chicago, downtown ——
  /* (3,3): two glass slabs and a bare plaza with one sculpture nobody understands */
  {const [ax,bx2,az,bz]=blk(3,3);[[ax+2,ax+12,az,az+10,74,0],[ax+15,bx2,az+8,bz,96,3]].forEach(([x0,x1,z0,z1,h,ti])=>{const cx=(x0+x1)/2,cz=(z0+z1)/2;fb(x1-x0,h,z1-z0,'glass',ti,cx,0,cz);bx(x1-x0+.2,1.2,z1-z0+.2,darkM,cx,h+.6,cz);bx((x1-x0)*.5,3,(z1-z0)*.5,darkM,cx,h+2.7,cz);cl(x0,x1,z0,z1,h);});
   const sx=ax+6,sz=bz-6;bx(1.6,.6,1.6,stone,sx,.3,sz);for(let k=0;k<5;k++)bg.attach(spanSeg(X(sx+Math.cos(k*1.3)*.6),.6,Z(sz+Math.sin(k*1.3)*.6),X(sx+Math.cos(k*2.1)*2),5.5,Z(sz+Math.sin(k*2.1)*2),.18,M(0xc0392b,{roughness:.5})));cl(sx-.8,sx+.8,sz-.8,sz+.8,4);
   mr(ax,az,bx2,bz,'#8aa0b4');}
  for(const [i,j,t,c] of [[1,1,'BROWNSTONES','#fff'],[2,1,'THE LOFTS','#fff'],[3,1,'THE SPIRE','#222'],[1,2,'THE AMBASSADOR','#222'],[4,2,'THE COBS','#222'],[4,3,'THE X','#fff'],[2,3,'THE PYRAMID','#222'],[3,3,'ONE CALDER','#fff'],[3,4,'THE LANTERN','#fff']]){const [ax,bx2,az,bz]=blk(i,j);ml((ax+bx2)/2,(az+bz)/2,t,c);}
  /* the edge of town: a wall of towers, every one a different idea */
  const STY=['glass','deco','steel','mod','glass','goth','steel','brick'];let tq=0;
  const tw=(x0,x1,z0,z1,h)=>{const k=tq++,F=STY[k%STY.length],cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0,c=k%4;if(F==='brick')h=Math.min(h,34);fb(w,h,d,F,k,cx,0,cz);let top=h,ww=w,dd=d;
   if(c===1&&w>7&&d>7){ww=w-3;dd=d-3;fb(ww,h*.25,dd,F,k,cx,h,cz);top+=h*.25;}bx(ww+.2,.6,dd+.2,roofM,cx,top+.3,cz);
   if(c===2)hip(ww-.5,dd-.5,7,darkM,cx,top+.6,cz,.05);else if(c===3)cy(.06,.4,12,silver,cx,top+6.6,cz,6);else if(c===0)bx(ww*.4,4,dd*.4,roofM,cx,top+2.6,cz);
   cl(x0,x1,z0,z1,top);mr(x0,z0,x1,z1,'#b8b4ac');};
  for(let i=0;i<S.length+1;i++)for(let j=0;j<S.length+1;j++){const ax=i?S[i-1]+10:-118,bx2=i<S.length?S[i]-10:118,az=j?S[j-1]+10:-108,bz=j<S.length?S[j]-10:108;if(bx2-ax<6||bz-az<6)continue;
   pl(ax-4,bx2+4,az-4,bz+4,.035,walk,3);const edge=i===0||j===0||i===S.length||j===S.length;if(!edge)continue;
   const W=bx2-ax,Dd=bz-az,nx=W>12?Math.max(1,Math.round(W/9)):1,nz=Dd>12?Math.max(1,Math.round(Dd/9)):1,seed=(i*7+j*13)%11;
   for(let a=0;a<nx;a++)for(let b=0;b<nz;b++)tw(ax+W*a/nx+(a?.3:0),ax+W*(a+1)/nx,az+Dd*b/nz+(b?.3:0),az+Dd*(b+1)/nz,44+((seed+a*5+b*3+tq)%8)*8);}
  // —— the L: an elevated train over the avenue, Chicago-style. It goes back and forth. That's the route. ——
  {const ax=S[3];bx(5,.7,224,darkM,ax,7.6,0);for(const s of [-1,1]){bx(.25,1.3,224,darkM,ax+s*2.4,8.3,0);bx(.12,.16,224,silver,ax+s*.75,8.05,0);}
   for(let z=-108;z<=108;z+=12){if(S.some(c=>Math.abs(z-c)<7.5))continue;cy(.32,.38,7.3,darkM,ax,3.65,z,8);bx(4.6,.5,.5,darkM,ax,7.1,z);cl(ax-.4,ax+.4,z-.4,z+.4,7.3);}
   for(const s of [-1,1]){bx(2.4,.3,18,stone,ax+s*3.7,7.65,22);bx(2.6,.15,18,M(0x2a5a3a),ax+s*3.7,10.6,22);for(const z of [14,22,30])cy(.08,.08,2.9,M(0x2a5a3a),ax+s*4.7,9.1,z,6);
    const g=grp(ax+s*4.95,22,s>0?Math.PI/2:-Math.PI/2);sign(g,'BROAD ST · THE L · SOUTHBOUND, ALSO NORTHBOUND',4,.5,'#2a5a3a','#fff',9.6,'bold 50px Inter, Arial',.06);}
   const g=new THREE.Group();const car=M(0xb8bcc2,{metalness:.7,roughness:.35}),band=M(0x1a2430,{roughness:.2,metalness:.3}),red=M(0xc0392b);
   for(let k=0;k<4;k++){const z=(k-1.5)*12.6;box(2.8,3,12,car,0,9.8,z,g);box(2.84,.9,11,band,0,10.3,z,g);box(2.86,.25,12,red,0,8.9,z,g);}
   g.position.set(X(ax),0,Z(22));scene.add(g);RGN.L={g,z:22,si:0,wait:6,stops:[78,22,-78,22]};mr(ax-2.5,-112,ax+2.5,112,'#5a5c60');ml(ax,-97,'THE L','#fff');}
 // Calder Plaza: paving, a fountain, benches, a giant screen, Sal’s cart, pigeons
 {const ax=S[1]+10,bx2=S[2]-10,az=S[1]+10,bz=S[2]-10,cx=(ax+bx2)/2,cz=(az+bz)/2;pl(ax,bx2,az,bz,.04,new THREE.MeshStandardMaterial({map:TX.brick,color:col(0xc8b8a8),roughness:.9}),3);mr(ax,az,bx2,bz,'#c8b8a8');ml(cx,cz+7,'PLAZA','#222');
  cy(4,4.2,.7,conc,cx,.35,cz,28);disc(cx,cz,3.7,.72,waterM,28);cy(.4,.6,2.4,conc,cx,1.5,cz,10);sp(.6,M(0xc8d8e8,{roughness:.2,metalness:.5}),cx,3,cz);cl(cx-4,cx+4,cz-4,cz+4,.7);me(cx,cz,4,4,'#7fb6c8');
  for(const [x,z,r] of [[cx-8,cz,Math.PI/2],[cx+8,cz,-Math.PI/2],[cx,cz-8,0],[cx,cz+8,Math.PI]]){const g=grp(x,z,r);box(2.2,.1,.6,M(0x6a4a30),0,.5,0,g);box(2.2,.5,.08,M(0x6a4a30),0,.85,-.3,g);for(const s of [-1,1])box(.08,.5,.5,black,s*1,.25,0,g);}
  // the cart
  {const g=grp(cx+5,cz+5,.3);box(1.8,1,1,M(0xc8ccd0,{metalness:.6,roughness:.3}),0,.9,0,g);cy(.04,.04,1.6,M(0x888888),X(cx+5),2.2,Z(cz+5),6);const u=mesh(new THREE.ConeGeometry(1.4,.6,8),M(0xe8433a),X(cx+5),3.1,Z(cz+5),bg);
   for(const s of [-1,1]){const w=cy(.3,.3,.1,black,cx+5+s*.6,.3,cz+5.5,12);w.rotation.x=Math.PI/2;}sign(g,'SAL’S DOGS · $4',1.7,.32,'#f2c230','#c0392b',1.2,'bold 80px Inter, Arial',.52);cl(cx+4,cx+6,cz+4.4,cz+5.6,1.2);}
  for(let k=0;k<6;k++)wildActor({id:'amb',name:'Pigeon',sp:'pigeon',at:[X(cx+rand(-9,9)),Z(cz+rand(-9,9))],r:5,amb:true,h2:.6});
  // the screen on the tower across the street
  {const g=grp(S[1]-10-4.05,cz,-Math.PI/2);const t=ctex(512,288,(c,w,h)=>{const gr=c.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#1a1040');gr.addColorStop(1,'#8a1a6a');c.fillStyle=gr;c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='900 52px Inter, Arial';c.textAlign='center';c.fillText('WESTHAVEN?',w/2,110);c.font='bold 34px Inter, Arial';c.fillText('NEVER HEARD OF IT.',w/2,160);c.font='20px Inter, Arial';c.fillStyle='#f2c230';c.fillText('— Calder Tourism Board',w/2,220);},false);
   mesh(new THREE.PlaneGeometry(14,8),new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:col(0xffffff),emissiveIntensity:.9}),0,16,-4.2,g,false).rotation.y=Math.PI;}}
 // Mercer Park: grass, trees, a path, a statue of a man nobody can name
 {const ax=S[0]+10,bx2=S[1]-10,az=S[2]+10,bz=S[3]-10,cx=(ax+bx2)/2,cz=(az+bz)/2;pl(ax,bx2,az,bz,.04,new THREE.MeshStandardMaterial({map:TX.grass,roughness:.95}),6);mr(ax,az,bx2,bz,'#6f9a4c');ml(cx,cz,'MERCER PARK','#fff');
  pl(cx-1.2,cx+1.2,az,bz,.05,walk,3);for(const [x,z] of [[ax+5,az+5],[bx2-5,az+5],[ax+5,bz-5],[bx2-5,bz-5],[ax+5,cz],[bx2-5,cz]]){cy(.18,.25,3,M(0x5a4030),x,1.5,z,6);sp(2.2,new THREE.MeshStandardMaterial({map:TX.leaves,roughness:.9}),x,4.2,z);cl(x-.3,x+.3,z-.3,z+.3,3);}
  bx(2,2,2,conc,cx,1,cz);cy(.35,.45,2.2,M(0x5a7a6a,{metalness:.5,roughness:.5}),cx,3.1,cz,10);sp(.35,M(0x5a7a6a,{metalness:.5,roughness:.5}),cx,4.5,cz);cl(cx-1,cx+1,cz-1,cz+1,2);
  const g=grp(cx,cz+1.02);sign(g,'A MAN · 1904 · WE THINK',1.6,.3,'#3a3a3a','#e8dcc0',1.2,'bold 70px Georgia, serif',.01);}
 // Calder Tower: the tallest building in the state, with a light on top that blinks for planes
 {const ax=S[2]+10,bx2=S[3]-10,az=S[1]+10,bz=S[2]-10,cx=(ax+bx2)/2,cz=(az+bz)/2,u=(bx2-ax)/3,H=[[70,100,62],[104,130,118],[84,130,92]];/* nine black tubes bundled together, all different heights */
  for(let a=0;a<3;a++)for(let b=0;b<3;b++){const h=H[b][a],x=ax+u*(a+.5),z=az+u*(b+.5);fb(u+.02,h,u+.02,'steel',0,x,0,z);bx(u,.8,u,darkM,x,h+.4,z);cl(x-u/2,x+u/2,z-u/2,z+u/2,h);}
  for(const b of [1,2]){const x=cx,z=az+u*(b+.5);bx(4,5,4,darkM,x,132.5,z);cy(.25,.55,32,silver,x,151,z,8);}
  RGN.blink=sp(.6,M(0xff2a1a,{emi:0xff2a1a,emissiveIntensity:2}),cx,167.4,az+u*1.5);mr(ax,az,bx2,bz,'#3a3c42');ml(cx,cz-6,'CALDER TOWER','#fff');
  const e=grp(cx,az-.05,Math.PI);box(8,4,.1,glass,0,2,0,e);sign(e,'CALDER TOWER · 2 CALDER PLAZA',8,.7,'#1a1a1a','#d8b860',4.6,'bold 60px Inter, Arial',.06);}
 // the subway: stairs down to a gate that has been shut since 2009
 {const x=S[2]+8,z=S[3]-14;const g=grp(x,z);for(const s of [-1,1])box(.08,1,3.4,M(0x2a5a3a),s*1,1,0,g);box(2.1,.1,3.4,M(0x2a2a2a),0,.06,0,g);for(const s of [-1,1])sp(.18,M(0x3aa05a,{emi:0x2a8a4a,emissiveIntensity:1}),s*1,1.8,1.6);
  box(2,1.6,.08,M(0x3a3a3a,{metalness:.6}),0,.8,-1.6,g);sign(g,'SUBWAY · SERVICE SUSPENDED SINCE 2009',2.4,.3,'#1a1a1a','#fff',2.2,'bold 50px Inter, Arial',1.75);cl(x-1.1,x+1.1,z-1.8,z+1.8,1.2);}
 // the theatre marquee
 {const x=S[3]+18,z=S[1]-9.9;const g=grp(x,z,0);box(10,1.6,2.4,M(0x2a1a1a),0,5,1.2,g);const t=ctex(512,96,(c,w,h)=>{c.fillStyle='#f8f0d8';c.fillRect(0,0,w,h);c.fillStyle='#1a1a1a';c.font='bold 30px Inter, Arial';c.textAlign='center';c.fillText('THE GRAND · NOW PLAYING: GEESE (2026)',w/2,40);c.fillStyle='#c0392b';c.fillText('SOLD OUT · NO REFUNDS · NO GEESE',w/2,80);},false);
  mesh(new THREE.PlaneGeometry(9.6,1.3),new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:col(0xffffff),emissiveIntensity:.6}),0,5,2.42,g,false);for(let k=-4;k<=4;k++)sp(.1,M(0xfff0b0,{emi:0xffd870,emissiveIntensity:1.5}),x-k*1.1,4.15,z+2.4);}
 // the way in: the expressway becomes Broad Street. A sign, and Calder’s idea of a welcome.
 post(150,-8.5,-Math.PI/2,'WELCOME TO CALDER CITY · KEEP MOVING',4,'#2a3440','#fff');post(140,8.5,-Math.PI/2,'NO HONKING · $350 FINE',2.8,'#fff','#c0392b');
 ml(160,-12,'EXPRESSWAY','#ddd');ml(0,-3,'BROAD ST','#ddd');
 // —— Calder International Airport: south of the city, down Plaza Avenue ——
 {const grass=new THREE.MeshStandardMaterial({map:TX.grass,color:col(0xb8c890),roughness:.95}),tarmac=new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0x9a9890),roughness:.9}),RZ=300,RX0=-112,RX1=112;
  pl(-300,300,108.5,420,.012,grass,8);mr(-125,110,125,340,'#7f9a5c');
  // the road out of town, the drop-off loop, the car park
  pl(-6,6,110,166,.02,asph,8);pl(-72,72,156,166,.021,asph,8);pl(-72,72,166,170,.03,walk,3);mr(-6,110,6,166,'#4a4c50');mr(-72,156,72,166,'#4a4c50');
  for(let z=113;z<156;z+=6)pl(-.06,.06,z,z+3,.026,yel);
  pl(74,122,114,166,.021,asph,8);mr(74,114,122,166,'#55575c');ml(98,140,'PARKING','#ddd');for(let x=76;x<122;x+=3.2)for(const z of [118,130,142,154])pl(x-.06,x+.06,z,z+5,.026,white);
  {const PC=[0x7b1e1e,0x8d99a6,0x1a1a1a,0xe3e3df,0x2a4a8a,0xf2c230,0x23402e,0x8d99a6];let n=0;for(const z of [120.5,132.5,144.5,156.5])for(let k=0;k<4;k++){if((n*5)%3===0){n++;continue;}const c=makeCar(n%3?'sedan':'suv',PC[n%PC.length]);c.g.position.set(X(77.6+k*3.2*(1+n%3)),0,Z(z));c.g.rotation.y=z%24<12?0:Math.PI;bg.add(c.g);cl(76+k*3.2*(1+n%3),79.2+k*3.2*(1+n%3),z-2.3,z+2.3,1.5);n++;}}
  post(9,116,0,'CALDER INTERNATIONAL ✈ AIRPORT',3.6,'#1a4a8a','#fff');
  // the terminal: a long glass box, a roof that sticks out, a canopy over the kerb
  {const x0=-66,x1=58,z0=176,z1=200,cx=(x0+x1)/2,cz=(z0+z1)/2;fb(x1-x0,13,z1-z0,'glass',1,cx,0,cz);bx(x1-x0+8,1,z1-z0+10,cream,cx,13.5,cz);bx(x1-x0+8.4,.4,z1-z0+10.4,silver,cx,13.1,cz);
   {const v=new THREE.CylinderGeometry(24,24,x1-x0+6,28,1,true,-.62,1.24);v.rotateX(-Math.PI/2);v.rotateY(Math.PI/2);mesh(v,M(0xf4f0e6,{side:THREE.DoubleSide}),X(cx),14-24*Math.cos(.62),Z(cz),bg);}
   bx(x1-x0,.4,7,cream,cx,6,z0-3.5);for(let x=x0+4;x<x1;x+=12)cy(.25,.25,6,silver,x,3,z0-6.6,8);
   const s=grp(cx,z0-.08,Math.PI);sign(s,'CALDER INTERNATIONAL',22,2.2,'#1a4a8a','#fff',10.2,'900 120px Inter, Arial',.3);
   const d=grp(cx,z0-.04,Math.PI);box(5,3.2,.1,glass,0,1.6,0,d);sign(d,'DEPARTURES · ALL GEESE MUST BE TICKETED',5,.45,'#1a1a1a','#f2c230',3.6,'bold 54px Inter, Arial',.06);
   cl(x0,x1,z0,z1,13);mr(x0,z0,x1,z1,'#c8d4e0');ml(cx,cz,'TERMINAL','#1a2a3a');
   // the ticket counter, outside, because the doors don’t open for geese
   {const g=grp(0,173.2);box(6,1.1,.9,M(0x1a4a8a),0,.55,0,g);box(6.2,.08,1.1,silver,0,1.14,0,g);sign(g,'CALDER AIR · TICKETS',4,.5,'#c0392b','#fff',2.6,'bold 70px Inter, Arial',-.2);
    cy(.06,.06,2,silver,X(-2.8),1.9,Z(173.4),6);cy(.06,.06,2,silver,X(2.8),1.9,Z(173.4),6);cl(-3,3,172.7,173.7,1.2);}
   // jet bridges out to the gates
   for(const gx of [-40,-6,28])bx(3,3,12,M(0xb8bcc0,{metalness:.5,roughness:.4}),gx-4,4.5,z1+6);}
  // the apron, the taxiway, the runway
  pl(-90,90,200,250,.02,tarmac,6);mr(-90,200,90,250,'#a8a49c');pl(-118,118,258,266,.021,asph,8);mr(-118,258,118,266,'#4a4c50');
  for(const x of [-100,0,100])pl(x-5,x+5,250,RZ-12,.021,asph,8),mr(x-5,250,x+5,RZ-12,'#4a4c50');
  for(let x=-116;x<116;x+=4)pl(x,x+2,261.9,262.1,.027,yel);
  pl(-118,118,RZ-12,RZ+12,.022,asph,8);mr(-118,RZ-12,118,RZ+12,'#3a3c40');ml(0,RZ+16,'RUNWAY 9/27','#fff');
  for(let x=-96;x<96;x+=10)pl(x,x+5,RZ-.25,RZ+.25,.028,white);
  for(const s of [-1,1]){pl(-118,118,RZ+s*11.2-.15,RZ+s*11.2+.15,.028,white);for(let k=-4;k<=4;k++)if(k)pl(s*107-3,s*107+3,RZ+k*2.1-.45,RZ+k*2.1+.45,.028,white);
   const t=ctex(256,128,(c,w,h)=>{c.fillStyle='rgba(0,0,0,0)';c.clearRect(0,0,w,h);c.fillStyle='#fff';c.font='900 110px Inter, Arial';c.textAlign='center';c.fillText(s<0?'09':'27',w/2,104);},false);
   const m=pl(s*98-5,s*98+5,RZ-5,RZ+5,.029,new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.8}));m.rotation.z=s<0?-Math.PI/2:Math.PI/2;
   for(let x=-116;x<=116;x+=16)sp(.18,M(0xfff0c0,{emi:0xffe0a0,emissiveIntensity:1.2}),x,.2,RZ+s*12.6);}
  for(let k=-5;k<=5;k++){sp(.2,M(0x40ff60,{emi:0x30ff50,emissiveIntensity:1.5}),-117.5,.2,RZ+k*2.2);sp(.2,M(0xff3020,{emi:0xff3020,emissiveIntensity:1.5}),117.5,.2,RZ+k*2.2);}
  // the tower
  {const x=92,z=222;cy(2.2,2.8,30,cream,x,15,z,16);cy(4.4,3.2,1.4,cream,x,30.7,z,16);const gm=new THREE.MeshStandardMaterial({color:col(0x6a9ab8),roughness:.1,metalness:.4,emissive:col(0x9ad0ff),emissiveIntensity:0});RGN.mats.push(gm);
   cy(4.6,4.2,4,gm,x,33.4,z,16);cy(5,5,.6,darkM,x,35.7,z,16);cy(.06,.15,6,silver,x,39,z,6);sp(.25,M(0xff2a1a,{emi:0xff2a1a,emissiveIntensity:2}),x,42.1,z);cl(x-2.8,x+2.8,z-2.8,z+2.8,36);mr(x-3,z-3,x+3,z+3,'#e8e4dc');ml(x,z-6,'TOWER','#222');}
  // the hangar, a Quonset hut for planes
  {const x0=-118,x1=-82,cz=226,r=15,g=new THREE.CylinderGeometry(r,r,x1-x0,20,1,true,-Math.PI/2,Math.PI);g.rotateX(-Math.PI/2);g.rotateY(Math.PI/2);
   mesh(g,M(0xa8acb0,{metalness:.6,roughness:.45,side:THREE.DoubleSide}),X((x0+x1)/2),0,Z(cz),bg);const bk=new THREE.CircleGeometry(r,20,0,Math.PI);const b=mesh(bk,M(0x8a8e92,{side:THREE.DoubleSide}),X(x0),0,Z(cz),bg);b.rotation.y=Math.PI/2;
   pl(x0,x1,cz-r,cz+r,.022,M(0x3a3a3a),4);cl(x0,x1,cz-r-.3,cz-r+.6,8);cl(x0,x1,cz+r-.6,cz+r+.3,8);cl(x0-.3,x0+.6,cz-r,cz+r,12);
   const s=grp(x1+.05,cz,Math.PI/2);sign(s,'HANGAR 2 · HANGAR 1 IS A PARKING LOT NOW',14,1.2,'#1a1a1a','#f2c230',r-2.2,'bold 60px Inter, Arial',.02);
   mr(x0,cz-r,x1,cz+r,'#a8acb0');ml((x0+x1)/2,cz,'HANGAR','#222');}
  // a windsock
  {const x=104,z=RZ-20;cy(.08,.1,7,M(0xdddddd),x,3.5,z,6);const s=new THREE.CylinderGeometry(.35,.6,2.6,10,1,true);s.rotateZ(Math.PI/2);mesh(s,M(0xff7a1a,{side:THREE.DoubleSide}),X(x+1.4),6.7,Z(z),bg);}
  // the planes at the gates, nose in
  [[-40,0],[-6,1],[28,2]].forEach(([gx,li])=>{const g=airliner(li);g.position.set(X(gx),0,Z(228));g.rotation.y=Math.PI;bg.add(g);cl(gx-1.9,gx+1.9,213,243,5);cl(gx-13,gx+13,226,231,2.2);mr(gx-2,213,gx+2,243,'#f4f4f4');mr(gx-13,227,gx+13,231,'#f4f4f4');
   for(let k=0;k<3;k++){box(1.4,.8,2,M(0x5a6a7a),X(gx+5),.6,Z(214+k*2.4),bg);}});
  ml(-6,208,'GATES 1–3','#222');
  // the one that flies
  {const g=airliner(3);scene.add(g);g.rotation.order='YXZ';RGN.air={g,st:'hold',t:6,x:RX0+4,y:0,v:0,h:1,RZ,RX0,RX1,turn:0};g.position.set(X(RGN.air.x),0,Z(RZ));g.rotation.y=Math.PI/2;}}
 // streetlights (cobra-head) along Broad Street
 for(let x=-110;x<=110;x+=22)for(const s of [-1,1]){cy(.1,.14,7,M(0x6a6e74,{metalness:.5}),x,3.5,s*10.5,8);const a=bx(.2,.2,2.4,M(0x6a6e74,{metalness:.5}),x,7,s*9.4);bx(.5,.18,.8,M(0xfff0c0,{emi:0xffe0a0,emissiveIntensity:.6}),x,6.85,s*8.4);}
 mergeStatic(bg);
 // traffic: cabs and cars on loops down Broad Street and the avenues. They stop for a goose and lean on the horn.
 const C=[0xf2c230,0xf2c230,0xf2c230,0x1a1a1a,0x8d99a6,0x7b1e1e,0xe3e3df,0x23402e,0xf2c230,0x2a4a8a];
 const lanes=[];for(const c of S){lanes.push({ax:'x',c:c+3,dir:1},{ax:'x',c:c-3,dir:-1},{ax:'z',c:c-3,dir:1},{ax:'z',c:c+3,dir:-1});}
 for(let i=0;i<14;i++){const L=lanes[(i*7)%lanes.length],c=makeCar(i%3===2?'suv':'sedan',C[i%C.length]);c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(c.g);
  RGN.traf.push({g:c.g,L,t:rand(-110,110),v:0,vmax:rand(9,13),honk:0});}
 // the people
 const P=[['cc_sal','Sal',{skin:0xd8a880,shirt:0xf8f8f8,pants:0x3a3a3a,hair:0x2a2a2a,hairStyle:'bald',mustache:0x2a2a2a,apron:0xf4f4f0,cap:0xc0392b},[[S[1]+10+12.5+5.6,S[1]+10+12.5+3.6,1e9,Math.PI]]],
  ['cc_preston','Preston',{skin:0xf0d0b0,shirt:0xe8e8f0,pants:0x2a2a3a,hair:0x3a2a1a,jacket:0x2a2a3a,tie:0x8a1a2a},[[-100,-38,1],[100,-38,1],[100,-52,1],[-100,-52,1]]],
  ['cc_gail','Gail',{skin:0xf2d0b5,shirt:0xe8a33a,pants:0x4a6a8a,hair:0xc8a070,hairStyle:'curly',glasses:0x333333,cap:0x2a6a9a},[[S[1]+16,S[1]+16,10],[S[2]-14,S[2]-16,12],[28,-8.5,9]]],
  ['cc_marcus','Marcus',{skin:0x6a4a30,shirt:0x3a3a3a,pants:0x2a2a2a,hair:0x1a1a1a,cap:0x1a1a1a},[[S[2]-16,S[2]-10.5,1e9,0]]],
  ['cc_delgado','Officer Delgado',{skin:0xc89a70,shirt:0x2a3a5a,pants:0x1a2a4a,hair:0x1a1a1a,cap:0x1a2a4a,mustache:0x1a1a1a},[[-10,-9,6],[10,9,6],[60,9,8],[60,-9,5]]],
  ['cc_fitz','Fitz',{skin:0xe8c0a0,shirt:0x7a1a2a,pants:0x1a1a1a,hair:0x9a9a9a,hat:0x7a1a2a,jacket:0x7a1a2a},[[S[2]+10+12.5,S[1]+9,1e9,Math.PI]]],
  ['cc_kenzie','Kenzie',{skin:0xf2d0b5,shirt:0xf0a0c8,pants:0xe8e8e8,hair:0xf2e0b0,hairStyle:'long',sunglasses:true},[[S[1]+14,S[2]-14,8],[S[1]+28,S[2]-12,8],[S[2]-14,S[2]-30,8]]],
  ['cc_ruth','Ruth',{skin:0xe8c4a8,shirt:0x8a6a9a,pants:0x4a4a4a,hair:0xd8d8d8,bun:true,glasses:0x444444},[[S[1]+10+12.5,S[1]+10+12.5-8,1e9,0,'sit',.5]]],
  ['cc_mime','A mime',{skin:0xf8f8f8,shirt:0xf8f8f8,pants:0x1a1a1a,hair:0x1a1a1a,cap:0x1a1a1a},[[S[2]-12,S[1]+12,1e9]]]];
 P.push(['cc_brenda','Brenda',{skin:0xe8c0a0,shirt:0xf4f4f0,pants:0x1a3a7a,hair:0x8a5a2a,bun:true,jacket:0x1a3a7a,tie:0xc0392b},[[0,174.4,1e9,Math.PI]]],
  ['cc_pruitt','Officer Pruitt',{skin:0x8a6040,shirt:0x9ab8d8,pants:0x1a2a4a,hair:0x1a1a1a,cap:0x1a2a4a},[[9,170.5,1e9,Math.PI]]],
  ['cc_doug','Doug',{skin:0xf0c8a8,shirt:0xe8d870,pants:0xc8b890,hair:0x9a7a5a,cap:0x2a6a3a,sunglasses:true},[[-34,168.6,6],[-12,168.6,9],[-26,168.6,4]]]);
 for(const [id,name,look,r] of P){const seat=r[0][4]==='sit';addNPC(id,name,'neighbor',look,r,{speed:id==='cc_preston'?1.9:1.2,run:3.8,tol:7,h2:1.85,sit:seat,sitRot:seat?r[0][3]:0});const n=NPCS[NPCS.length-1];n.extra=true;n.rgn='west';n.h.g.position.copy(n.pos);RGN.ppl.west.push(n);}
 Object.assign(CHAT,{
  cc_brenda:{t:'Brenda · Calder Air',first:`Next.|*She looks over the counter. Then down.*|Tickets are at the counter. You’re at the counter. Go ahead.`,
   amb:[`Nineteen years. One goose before you. He wanted Toledo.`,`We don’t fly to Westhaven. Nobody flies to Westhaven.`],lines:{near:[`Next.`,`Boarding passes out, please.`]}},
  cc_pruitt:{t:'Officer Pruitt · Airport Security',first:`Sir. Ma’am. Bird.|*He looks at a laminated card.*|There’s nothing on here about geese. There’s a section on liquids.|Are you a liquid?|*You honk.*|I’ll allow it.`,
   amb:[`I’ve confiscated eleven thousand water bottles. I have never confiscated a goose. Don’t make me start.`,`Shoes off. You don’t have shoes. Feet off. No. Forget it.`,`The body scanner can’t see you. That’s a you problem or a scanner problem. I’m writing it down.`],lines:{near:[`Keep the line moving.`,`No honking in the screening area.`]}},
  cc_doug:{t:'Doug · Delayed',first:`Four hours. They said four hours.|*He shows you his phone. It says DELAYED.*|I was supposed to be in East Haven for a regatta. I don’t know what a regatta is. My boss said go.|You want a pretzel? I bought nine.`,
   amb:[`Gate 2. No, gate 3. No. They moved it again.`,`I have been to this airport more than my own house this year.`,`The man at the counter told me to “sit tight.” I have been sitting tight since Tuesday.`],lines:{near:[`Is that my flight? That’s not my flight.`,`Four hours.`]}},
  cc_sal:{t:'Sal · Sal’s Dogs',first:`Dog? Four bucks.|*You honk.*|No bread. I don’t do bread. A hot dog bun is not bread. It’s a bun. Big difference. Legally.|You want one or not.`,
   amb:[`Thirty-one years on this corner. I seen everything. I seen a goose before. It was you? No. It was bigger.`,`Westhaven? Is that the one with the lake? Everybody’s got a lake.`,`The mime owes me eleven dollars. He says nothing about it. Obviously.`],lines:{near:[`Dogs! Four bucks!`,`Hey, no feathers in the relish.`]}},
  cc_preston:{t:'Preston',first:`—no, SELL. Sell it. I don’t care what it is.|*He looks at you.*|I’m going to have to call you back. There’s a goose.|*He doesn’t call them back.*`,
   amb:[`I’ve been on this call since 2019.`,`Time is money. I don’t have time to explain why.`,`Westhaven? We bought it. Or we sold it. One of those.`],lines:{near:[`Out of the way!`,`I’m on a call!`]}},
  cc_gail:{t:'Gail · visiting',first:`Oh thank god. Do you know where Calder Tower is?|*You point with your whole head.*|That way? You’re a doll.|I’m from Westhaven! Oh my gosh. Are YOU from Westhaven? You have a Westhaven look.`,
   amb:[`Everyone here walks so fast. I said “good morning” to a man and he said “no.”`,`I’ve been looking for the Tower for two days. I can see it. I can’t get to it.`,`Back home I know everybody. Here I know you. That’s nice.`],lines:{near:[`Is this the way to the Tower?`,`Hi, sweetie!`]}},
  cc_marcus:{t:'Marcus · busker',first:`*Marcus plays something on the saxophone that sounds like rain on a car.*|Thanks for listening. Most people don’t.|You want a request? I know one song. It’s this one.`,
   amb:[`Played in a band once. We opened for a band that opened for a band you’ve heard of.`,`City’s loud. You learn to play louder or play better. I play louder.`],lines:{near:[`Tips appreciated. Bread accepted.`,`This one’s for the goose.`]}},
  cc_delgado:{t:'Officer Delgado · CCPD',first:`I don’t do geese.|Geese are Parks Department.|I do theft, traffic, and that guy. *He points at the mime.*|Unless you’re a theft. Are you a theft.`,
   amb:[`I heard Westhaven has one cop and a guy with a net.`,`Eleven million calls a year. Nine of them are about pigeons. The pigeons are fine.`,`Don’t honk. There’s a fine. I don’t enforce it. But there’s a fine.`],lines:{near:[`Move along.`,`I see you.`]}},
  cc_fitz:{t:'Fitz · doorman, Calder Tower',first:`Good afternoon. Calder Tower. Tallest building in the state.|*You start to go in.*|Residents only. And their guests. And their guests’ guests, on Tuesdays.|Today is not Tuesday.`,
   amb:[`One hundred and thirty metres. Plus the antenna. Plus the light. I count the light.`,`I hold the door four thousand times a day. Nobody has ever held it for me.`,`East Haven? Old money. Here it’s new money. You can tell by the noise.`],lines:{near:[`Good afternoon.`,`Not Tuesday.`]}},
  cc_kenzie:{t:'Kenzie · content creator',first:`Oh my god. Oh my GOD. A goose in Calder Plaza?|Okay okay okay. Don’t move. Just — be yourself.|*You honk at the phone.*|That’s content. That’s so content.`,
   amb:[`I have 2.4 million followers. That’s the whole city. I think it’s the whole city.`,`Can you do a sad face? Geese don’t have sad faces. Okay. Do the other face.`],lines:{near:[`Wait, do that again!`,`Hi, guys, it’s me and a goose!`]}},
  cc_ruth:{t:'Ruth',first:`*Ruth throws a crumb to a pigeon.*|You’re a big pigeon.|*She throws you a crumb.*|There. Now we’re friends. I have forty-three friends. They’re all pigeons.`,
   amb:[`I’ve sat on this bench since 1979. They moved the bench twice. I moved with it.`,`Sal gives me the ends of the buns. Don’t tell him I told you. He thinks it’s a secret. Everybody knows.`],lines:{near:[`There you are, big pigeon.`,`Come have a crumb.`]}},
  cc_mime:{t:'A mime',first:`*The mime is trapped in a box.*|*You honk.*|*The mime is now trapped in a smaller box.*`,
   amb:[`*The mime pretends to walk against the wind. There is wind. It isn’t pretending.*`,`*The mime holds up a sign. It says “SAL, I’LL PAY YOU FRIDAY.”*`],lines:{near:[`…`,`*a silent scream*`]}}});
 for(const n of RGN.ppl.west){const C=CHAT[n.id];n.lines=n.lines||{};for(const k in C.lines)n.lines[k]=(n.lines[k]||[]).concat(C.lines[k]);if(!n.lines.first)n.lines.first=[C.first.split('|')[0]];}}

/* addNPC takes route points in world space: the builders above give local ones, so this wraps addNPC while a place is being built */
function rgBuild(id){if(RGN.built[id])return;RGN.built[id]=true;const D=RGDEF[id];const _a=addNPC;
 addNPC=function(nid,name,role,look,route,o){return _a.call(this,nid,name,role,look,route.map(p=>{const q=p.slice();q[0]=D.ox+p[0];q[1]=D.oz+p[1];return q;}),o);};
 try{id==='east'?rgBuildEast():rgBuildWest();}finally{addNPC=_a;}
 for(const n of RGN.ppl[id]){n.active=false;n.h.g.visible=false;}}

/* ---------- going and coming back ---------- */
function rgGo(id,back){if(RGN.going||G.prison||INSIDE)return;RGN.going=true;G.cut=Math.max(G.cut,1.2);const D=RGDEF[id];
 showLoader(back?'WESTHAVEN':D.name,back?'Population 2,140. Give or take a goose.':D.sub,()=>{try{if(!back)rgBuild(id);rgMove(id,back);}finally{RGN.going=false;}});
 $('ltip').textContent=back?pick(['Welcome home. Nobody noticed you were gone.','The Westhaven police can see you again.','The nest is where you left it.']):pick(D.tips);}
function rgMove(id,back){const D=RGDEF[id],c=DRV.car,p=c?c.pos:goose.pos,dz=clamp(p.z-(back?D.oz:HWY.z),-5,5);
 /* lanes: the highway's are 1.75 m off the middle, East Haven's boulevard 3.5 (a median and a gatehouse in between), Broad Street 3 */
 const lane=back?1.75:id==='east'?3.5:3,lz=Math.abs(dz)<.6?0:Math.sign(dz)*lane;
 const tx=back?(id==='east'?HWY.x1-8:-HWY.x1+8):D.ox+(id==='east'?-150:150),tz=(back?HWY.z:D.oz)+lz;const ox=tx-p.x,oz=tz-p.z;
 if(c){c.pos.x+=ox;c.pos.z+=oz;c.g.position.copy(c.pos);}goose.pos.x+=ox;goose.pos.z+=oz;
 cam.pos.x+=ox;cam.pos.z+=oz;camera.position.x+=ox;camera.position.z+=oz;
 if(!back){for(const r of RESP)if(r.kind==='police'||r.kind==='fed')r.state='leave';HELI.on=false;HELI.g.visible=false;HELI.spot.intensity=0;HELI.cone.visible=false;
  if(DALE.active){DALE.active=false;DALE.h.g.visible=false;DALE.cmode='leave';}for(const f of FRIENDS)f.follow=false;for(const n of NPCS)if(['chase','film','escort','follow'].includes(n.state))toRoute(n);
  banner('NOW ENTERING',D.name,D.sub);if(G.level>=3)setTimeout(()=>toast('<em>The Westhaven police stop at the county line.</em>They have a sign about it. Your wanted level is waiting for you back home.'),2600);
  if(id==='east'&&!SAVE.rgSeen_e){SAVE.rgSeen_e=1;post('East Haven HOA','A goose has been sighted on the boulevard. Residents are asked to remain calm and keep their lawns where they are.');}
  if(id==='west'&&!SAVE.rgSeen_w){SAVE.rgSeen_w=1;post('Calder Tourism Board','A goose from somewhere called “Westhaven” has entered the city. We have not heard of it. Welcome!');}}
 else{banner('WELCOME BACK','WESTHAVEN','Population 2,140. Give or take a goose.');rgCupHome();}}
/* the Haven Cup comes home */
function rgCupHome(){const o=RGN.cup;if(!o||SAVE.havenCup||(goose.holding!==o&&!(RGN.cupCar&&RGN.cupCar===DRV.car)))return;SAVE.havenCup='home';persist();
 setTimeout(()=>{banner('THE HAVEN CUP','Comes home','For the first time since 1983.');sFanfare();addBread(60,'The Haven Cup comes home');addCash(250,'Westhaven Booster Club');
  post('Channel 5 News','The Haven Cup has been sighted in Westhaven for the first time since 1983. The Westhaven Booster Club is “not asking questions.” East Haven has issued a statement. The statement is a scream.');
  post('East Haven HOA','The Haven Cup has been taken. We know who did it. We are writing a letter.');},2200);}

/* ---------- each frame: the trigger at the end of the road, people on and off, traffic, the lights ---------- */
DET.tick.push(dt=>{if(!G.started||G.cut>0&&!DRV.car||RGN.going)return;const p=DRV.car?DRV.car.pos:goose.pos,R=rgOf(p.x);
 if(!R&&!G.prison&&!INSIDE&&Math.abs(p.z-HWY.z)<7){if(p.x>HWY.x1)rgGo('east');else if(p.x<-HWY.x1)rgGo('west');}
 else if(R==='east'&&p.x<RGDEF.east.ox-168)rgGo('east',true);
 else if(R==='west'&&p.x>RGDEF.west.ox+168)rgGo('west',true);});
DET.tick.push(dt=>{const R=G.region;if(R!==RGN.last){for(const k in RGN.ppl)for(const n of RGN.ppl[k]){const on=k===R;n.active=on;n.h.g.visible=on;if(!on&&n.bub)n.bubbleT=0;}RGN.last=R;}
 if(R==='west'){const nk=G.time<5.5||G.time>20.5?1:G.time<7?(7-G.time)/1.5:G.time>19?(G.time-19)/1.5:0;for(const m of RGN.mats)m.emissiveIntensity=nk*.9;if(RGN.blink)RGN.blink.visible=Math.sin(G.t*3)>0;
  const D=RGDEF.west,gp=DRV.car?DRV.car.pos:goose.pos;
  for(const c of RGN.traf){const L=c.L,ahead=L.ax==='x'?(gp.x-D.ox-c.t)*L.dir:(gp.z-D.oz-c.t)*L.dir,lat=L.ax==='x'?Math.abs(gp.z-D.oz-L.c):Math.abs(gp.x-D.ox-L.c);
   let want=c.vmax;if(ahead>0&&ahead<9&&lat<2.6){want=0;if(c.v<1&&c.honk<=0){c.honk=rand(1.5,3);sTone(c.g.position,330,330,.35,'square',.12);if(Math.random()<.3)toast('<em>HOOONK.</em>Calder City honks back.');}}
   for(const o of RGN.traf){if(o===c||o.L!==L)continue;const d=(o.t-c.t)*L.dir;if(d>0&&d<8)want=Math.min(want,o.v*.8);}
   c.honk-=dt;c.v=lerp(c.v,want,1-Math.exp(-(want<c.v?5:1.2)*dt));c.t+=c.v*L.dir*dt;if(c.t>116)c.t=-116;if(c.t<-116)c.t=116;
   if(L.ax==='x'){c.g.position.set(D.ox+c.t,0,D.oz+L.c);c.g.rotation.y=L.dir>0?Math.PI/2:-Math.PI/2;}else{c.g.position.set(D.ox+L.c,0,D.oz+c.t);c.g.rotation.y=L.dir>0?0:Math.PI;}}}});
/* the L: rolls to a stop, waits, rolls on. Back and forth all day. */
DET.tick.push(dt=>{const T=RGN.L;if(!T||G.region!=='west')return;if(T.wait>0){T.wait-=dt;return;}const d=T.stops[T.si]-T.z,v=Math.min(15,Math.sqrt(2*2.5*Math.abs(d))+.4);
 T.z+=Math.sign(d)*Math.min(Math.abs(d),v*dt);if(Math.abs(d)<.05){T.wait=T.stops[T.si]===22?7:3;T.si=(T.si+1)%T.stops.length;}T.g.position.z=RGDEF.west.oz+T.z;});
/* the plane that flies: holds, rolls, climbs out, comes back, lands, turns round, taxis back to the end. It won't take off or land over a goose. */
function airGooseOn(A){const D=RGDEF.west,p=DRV.car?DRV.car.pos:goose.pos,lx=p.x-D.ox,lz=p.z-D.oz;return Math.abs(lz-A.RZ)<13&&lx>A.RX0-8&&lx<A.RX1+8?lx:null;}
DET.tick.push(dt=>{const A=RGN.air;if(!A||G.region!=='west')return;const gx=airGooseOn(A);A.t-=dt;let pitch=0;
 const turn=next=>{A.st='turn';A.turn=0;A.yaw0=A.yaw;A.next=next;A.v=0;};
 switch(A.st){
  case 'hold':A.v=0;if(A.t<=0){if(gx!==null){if(!A.said){A.said=1;toast('<em>Tower</em>“Calder 7, hold position. There is a goose on the runway.”');}A.t=3;}else{A.said=0;A.st='roll';sNoise(A.g.position,{len:5,type:'lowpass',f:220,vol:.3});}}break;
  case 'roll':if(gx!==null&&gx>A.x&&gx-A.x<150&&A.v<34){A.st='abort';toast('<em>Tower</em>“Calder 7, abort takeoff. Goose on the runway. Again.”');break;}A.v=Math.min(62,A.v+7*dt);A.x+=A.v*dt;if(A.x>20&&A.v>32)A.st='climb';break;
  case 'abort':A.v=Math.max(0,A.v-18*dt);A.x+=A.v*dt;if(A.v<=0)turn('back');break;
  case 'climb':A.v=Math.min(75,A.v+5*dt);A.x+=A.v*dt;A.y+=A.v*.24*dt;pitch=.2;if(A.x>900){A.st='away';A.t=16;A.g.visible=false;}break;
  case 'away':if(A.t<=0){A.st='final';A.x=-900;A.y=120;A.v=58;A.yaw=Math.PI/2;A.g.visible=true;}break;
  case 'final':{if(gx!==null&&A.x<-160){A.st='climb';A.y=Math.max(A.y,40);toast('<em>Tower</em>“Calder 12, go around. Goose on the runway.” The plane goes around. The goose does not.');break;}
   const td=A.RX0+30;A.x+=A.v*dt;A.y=Math.max(0,120*(td-A.x)/(td+900));pitch=-.05;if(A.x>=td){A.y=0;A.st='rollout';sNoise(A.g.position,{len:1.2,type:'bandpass',f:400,vol:.2});}break;}
  case 'rollout':{const stop=A.RX1-14;A.v=Math.max(7,A.v-(A.v*A.v)/(2*Math.max(4,stop-A.x))*dt);A.x+=A.v*dt;if(A.x>=stop)turn('back');break;}
  case 'turn':{A.turn=Math.min(1,A.turn+dt/4);A.yaw=A.yaw0+Math.PI*A.turn;if(A.turn>=1){A.yaw%=Math.PI*2;A.st=A.next;if(A.st==='hold')A.t=8;}break;}
  case 'back':if(gx!==null&&A.x-gx>0&&A.x-gx<30)break;A.x-=8*dt;if(A.x<=A.RX0+4){A.x=A.RX0+4;turn('hold');}break;}
 const D=RGDEF.west;A.g.position.set(D.ox+A.x,A.y,D.oz+A.RZ);A.g.rotation.set(-pitch,A.yaw,0);const on=Math.sin(G.t*6)>0;for(const n of A.g.userData.nav)n.visible=on;});
/* the ticket counter */
function airNear(){if(G.region!=='west'||DRV.car||G.dlg)return false;const D=RGDEF.west,lx=goose.pos.x-D.ox,lz=goose.pos.z-D.oz;return Math.abs(lx)<3.6&&lz>168&&lz<172.8;}
function airFly(){if(RGN.going)return;RGN.going=true;G.cut=Math.max(G.cut,1.2);showLoader('FLIGHT 7 · CALDER → EAST HAVEN','Pretzels were served. You ate the bag.',()=>{try{rgBuild('east');rgMove('east',false);}finally{RGN.going=false;}});
 $('ltip').textContent=pick(['You had the window seat. You were the window seat.','The man in 14C asked to be moved. He was moved.','Flight time: eleven minutes. Delay: four hours.','The safety card has a picture of a goose on it. It is not a good picture.']);}
function airTalk(){if(!airNear())return false;
 showDlg('Brenda · Calder Air',pick(['Where to? Don’t say Westhaven.','ID? No? Feathers. Sure. Fine.','I’ve been at this counter nineteen years. You’re the second goose.','Window or aisle. You’re getting the middle.']),[
  [`Flight 7 to East Haven ($${priceOf(180)})`,()=>{if(!spendCash(180)){toast('<em>Brenda</em>“That’s not enough. That’s not even a checked bag.”');return;}toast('<em>Boarding pass issued.</em>Seat 14B. The middle seat. You are a goose. It’s fine.');airFly();}],
  ['Flight 12 to Westhaven',()=>toast('<em>Cancelled.</em>Westhaven doesn’t have an airport. It has a field, a windsock and a man named Gus.')],
  [`Airport shuttle to the Westhaven exit ($${priceOf(15)})`,()=>{if(!spendCash(15)){toast('<em>Brenda</em>“Fifteen dollars. The shuttle does not take bread.”');return;}rgGo('west',true);}],
  ['Ask about the goose policy',()=>toast('<em>Brenda</em>“Birds fly free. Under their own power. Outside the aircraft. That’s the policy.”')],
  ['Leave',()=>{}]]);return true;}
{const _fi=friendInteract;friendInteract=function(){if(airTalk())return;return _fi.apply(this,arguments);};}
DET.prompt.push(()=>airNear()?'<span class="kbd">T</span> Buy a plane ticket from Brenda':null);
/* bounds: each place keeps you inside its edge, except down the road you came in on */
{const _c=collide;collide=function(p,r,y,car){_c.apply(this,arguments);const id=rgOf(p.x);if(!id)return;const D=RGDEF[id],B=D.b,lx=p.x-D.ox,lz=p.z-D.oz;
  const out=id==='east'?lx<B.x0+1:lx>B.x1-1;if(out&&Math.abs(lz)<6.5){p.z=clamp(p.z,D.oz-6,D.oz+6);p.x=clamp(p.x,D.ox-190,D.ox+190);return;}
  p.x=clamp(p.x,D.ox+B.x0+1,D.ox+B.x1-1);p.z=clamp(p.z,D.oz+B.z0+1,D.oz+B.z1-1);};}
/* the Westhaven police don't come out here */
{const _s=spawnResp;spawnResp=function(kind){if(G.region&&(kind==='police'||kind==='fed'))return null;return _s.apply(this,arguments);};}
/* saving out here puts you back at the nest; the save card says where you were */
{const _s=svSafe;svSafe=function(){return G.region?false:_s.apply(this,arguments);};const _w=svWhere;svWhere=function(){const R=G.region;return R?(R==='east'?'East Haven':'Calder City'):_w.apply(this,arguments);};}
/* the map out here: drawn from the shapes the builders recorded */
/* the map in a region: the round minimap, or (M) the same full-screen overlay Westhaven uses, drawn from the region's own rects */
function rgBox(D){const B=D.b;return [B.x0-6+(D.ent<0?-72:0),B.x1+6+(D.ent>0?72:0),B.z0-6,B.z1+6];}
function rgMap(full){const R=G.region,MP=RGN.maps[R],D=RGDEF[R];if(!MP)return;let W=380,H=380,k=3.2,cx=goose.pos.x,cz=goose.pos.z;const show=id=>!full||fmShow(id);
 if(full){[W,H]=fmWH();const dpr=Math.min(2,devicePixelRatio||1);if(mm.width!==Math.round(W*dpr)||mm.height!==Math.round(H*dpr)){mm.width=Math.round(W*dpr);mm.height=Math.round(H*dpr);}mg.setTransform(dpr,0,0,dpr,0,0);
  const [x0,x1,z0,z1]=rgBox(D);FM.base=Math.min(W/(x1-x0),H/(z1-z0))*.9;k=mapK();[cx,cz]=fmCenter();}
 const P=(x,z)=>[W/2+(D.ox+x-cx)*k,H/2+(D.oz+z-cz)*k],ground=R==='east'?'#5f8a42':'#6a6a6a';mg.clearRect(0,0,W,H);mg.save();
 if(full){const [x0,x1,z0,z1]=rgBox(D),[ax,ay]=P(x0,z0),[bx,by]=P(x1,z1);mg.fillStyle='rgba(20,24,30,.5)';mg.fillRect(0,0,W,H);mg.save();mg.shadowColor='rgba(0,0,0,.55)';mg.shadowBlur=30;mg.fillStyle=ground;mg.fillRect(ax,ay,bx-ax,by-ay);mg.restore();mg.beginPath();mg.rect(ax,ay,bx-ax,by-ay);mg.clip();}
 else{mg.beginPath();mg.arc(190,190,190,0,7);mg.clip();mg.fillStyle=ground;mg.fillRect(0,0,W,H);}
 for(const [x0,z0,x1,z1,cl] of MP.r){const [a,b]=P(x0,z0);mg.fillStyle=cl;mg.fillRect(a,b,(x1-x0)*k,(z1-z0)*k);}
 for(const [x,z,rx,rz,cl] of MP.o){const [a,b]=P(x,z);mg.fillStyle=cl;mg.beginPath();mg.ellipse(a,b,rx*k,rz*k,0,0,7);mg.fill();}
 const cnt={people:0,cars:0,places:MP.t.length};
 if(R==='west'&&show('cars'))for(const t of RGN.traf){const [a,b]=P(t.g.position.x-D.ox,t.g.position.z-D.oz),r=full?Math.max(2,k*1.2):2;mg.fillStyle='#f2c230';mg.fillRect(a-r,b-r,r*2,r*2);cnt.cars++;}
 if(R==='west'&&RGN.air&&RGN.air.g.visible&&show('cars')){const A=RGN.air,[a,b]=P(A.x,A.RZ),sc=full?Math.max(1,k*.9):1;mg.save();mg.translate(a,b);mg.rotate(Math.atan2(Math.cos(A.yaw),Math.sin(A.yaw)));mg.scale(sc,sc);mg.fillStyle='#fff';mg.strokeStyle='#111';mg.lineWidth=1/sc;mg.beginPath();mg.moveTo(9,0);mg.lineTo(-7,-1.5);mg.lineTo(-7,1.5);mg.closePath();mg.moveTo(2,-1);mg.lineTo(-2,-9);mg.lineTo(-4,-9);mg.lineTo(-3,0);mg.lineTo(-4,9);mg.lineTo(-2,9);mg.lineTo(2,1);mg.closePath();mg.fill();mg.stroke();mg.restore();}
 if(R==='west'&&RGN.L&&show('cars')){const [a,b]=P(45,RGN.L.z),hw=1.6*k,hl=25*k;mg.fillStyle='#c8ccd2';mg.fillRect(a-hw,b-hl,hw*2,hl*2);mg.fillStyle='#c0392b';mg.fillRect(a-hw,b-hl,hw*.5,hl*2);}
 if(show('places')){const fs=full?Math.round(clamp(k*3.2,11,22)):11;mg.font=`800 ${fs}px Inter, Arial`;mg.textAlign='center';for(const [x,z,t,cl] of MP.t){const [a,b]=P(x,z);mg.fillStyle='rgba(0,0,0,.45)';mg.fillText(t,a+1,b+1);mg.fillStyle=cl;mg.fillText(t,a,b);}}
 if(show('people'))for(const n of RGN.ppl[R]){const [a,b]=P(n.pos.x-D.ox,n.pos.z-D.oz);mg.fillStyle='#fff';mg.strokeStyle='#111';mg.lineWidth=1.5;mg.beginPath();mg.arc(a,b,full?4.5:3.4,0,7);mg.fill();if(full)mg.stroke();cnt.people++;}
 if(R==='east'&&RGN.cup&&!RGN.cup.gone&&!SAVE.havenCup&&goose.holding!==RGN.cup){const [a,b]=P(RGN.cup.pos.x-D.ox,RGN.cup.pos.z-D.oz);mapBadge(a,b,'★','#d8b860');}
 const [ex,ez]=P(R==='east'?-150:150,0);mapBadge(ex,ez,'W','#2f9e5a');
 const [gx,gz]=P(goose.pos.x-D.ox,goose.pos.z-D.oz),gs=full?1.6:1;mg.save();mg.translate(gx,gz);mg.rotate(-goose.h+Math.PI);mg.scale(gs,gs);mg.fillStyle='#ff8a1f';mg.strokeStyle='#111';mg.lineWidth=1.5;mg.beginPath();mg.moveTo(0,-9);mg.lineTo(6,6);mg.lineTo(-6,6);mg.closePath();mg.fill();if(full)mg.stroke();mg.restore();mg.restore();
 if(full){Object.assign(FM.cnt,cnt);const t=FMEL.querySelector('.fmt');if(t.textContent!==D.name)t.textContent=D.name;const sub=$('fmsub'),s=`Day ${G.day||1} · ${fmtTime(G.time)} · waypoints don’t work here`;if(sub._s!==s){sub._s=s;sub.textContent=s;}}}
{const _d=drawMap;drawMap=function(){const t=FMEL.querySelector('.fmt');
  if(G.region){if(G.bigMap&&!FM.on){fmSet(true);MAPV.zoom=1;MAPV.cx=null;MAPV.cz=null;fmZoomUI();}if(FM.on){rgMap(true);return;}mapResize();rgMap(false);return;}
  if(t.textContent!=='WESTHAVEN'){t.textContent='WESTHAVEN';$('fmsub')._s='';}return _d.apply(this,arguments);};}
/* the full map's "whole place" view centres on the region, and clicks there don't set a Westhaven waypoint */
{const _c=fmCenter;fmCenter=function(){if(G.region&&MAPV.cx===null){const [x0,x1,z0,z1]=rgBox(RGDEF[G.region]);return [(x0+x1)/2+RGDEF[G.region].ox-(innerWidth>900?125/FM.base:0),(z0+z1)/2+RGDEF[G.region].oz];}return _c();};}
{const _t=toggleBigMap;toggleBigMap=function(){_t.apply(this,arguments);if(G.region&&FM.on){MAPV.zoom=1;MAPV.cx=null;MAPV.cz=null;fmZoomUI();}};}
{const _w=wpSet;wpSet=function(){if(G.region)return;return _w.apply(this,arguments);};}
/* the Haven Cup rides along if you get in a car holding it, and comes back out with you */
{const _e=enterCar;enterCar=function(c){const o=goose.holding;const r=_e.apply(this,arguments);if(o&&o===RGN.cup&&DRV.car===c){o.mesh.visible=false;o.gone=true;RGN.cupCar=c;toast('<em>The Haven Cup rides shotgun.</em>Seatbelt on. It’s an heirloom.');}return r;};
 const _x=exitCar;exitCar=function(){const c=DRV.car;const r=_x.apply(this,arguments);const o=RGN.cup;if(o&&c&&RGN.cupCar===c){RGN.cupCar=null;o.gone=false;o.mesh.visible=true;o.pos.set(goose.pos.x+1.2,.3,goose.pos.z);o.vel.set(0,0,0);o.rest=false;o.mesh.position.copy(o.pos);}return r;};}
/* the helicopter doesn't cross the county line either */
DET.tick.push(()=>{if(G.region&&HELI.on){HELI.on=false;HELI.g.visible=false;HELI.spot.intensity=0;HELI.cone.visible=false;}});

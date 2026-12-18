/* ---------- Highland Hill (12-18): the player's own neighbourhood, laid out from their aerial photo ----------
   South of town, east of Club Road; High St leaves Club Road and comes into the loop at its south-west corner, the way
   High St SE does in the photo. HH, HHRD, inHH and hhRoadD are in 01-world (ground, bounds, trees, map); this file
   lays the rest. The photo's pixels map to the world through hhP (HH.s m per pixel, about 0.85 of real size).
   - Highland Hill itself: one loop of street round a big common (HH_LOOP, a closed curve through the photo's centreline).
   - Houses on both sides where the photo has them (hhSpots walks the loop): siding, grey shingle roofs with the ridge
     running back from the street, an attached front garage, porch, driveway, mailbox, some with a deck or a car.
   - The common: paths, the basketball court, the playground, the gazebo, scattered trees. Woods all round the outside.
   - A few neighbours (HHX.dyn, shown only near): two at the hoop, kids at the playground, a dog walker, a lawn mower,
     and the HOA board, which has notes. */
const HHX={dyn:null,people:[],near:false,houses:[]};
const hhP=(px,py)=>[HH.ox+px*HH.s,HH.oz+py*HH.s];
const HH_LOOP=[[90,640],[112,540],[130,500],[137,460],[144,420],[160,380],[173,345],[187,305],[205,265],[216,225],[229,185],[245,148],[262,105],[285,72],[330,62],[430,62],[540,64],[588,82],[598,155],[615,195],[626,240],[631,300],[612,350],[580,392],[555,425],[522,505],[495,590],[460,655],[420,690],[330,700],[240,690],[160,662]];
const HH_RW=3.6;
withSeed('highland-hill',()=>{const bg=new THREE.Group();scene.add(bg);const dyn=new THREE.Group();scene.add(dyn);HHX.dyn=dyn;dyn.visible=false;
 /* ---- the loop: a closed curve, sampled every ~1.5 m ---- */
 const cv=new THREE.CatmullRomCurve3(HH_LOOP.map(p=>{const [x,z]=hhP(p[0],p[1]);return new THREE.Vector3(x,0,z);}),true,'centripetal');const L=cv.getLength(),N=Math.ceil(L/1.5);
 const LP=[];for(let i=0;i<=N;i++){const p=cv.getPointAt(i/N);LP.push([p.x,p.z]);}HHX.loop=LP;
 const loopD=(x,z)=>{let b=1e9;for(let i=0;i<LP.length;i+=2)b=Math.min(b,Math.hypot(LP[i][0]-x,LP[i][1]-z));return b;};
 const inLoop=(x,z)=>{let c=false;for(let i=0,j=LP.length-1;i<LP.length;j=i++){const [xi,zi]=LP[i],[xj,zj]=LP[j];if((zi>z)!==(zj>z)&&x<(xj-xi)*(z-zi)/(zj-zi)+xi)c=!c;}return c;};
 HHX.inLoop=inLoop;HHX.loopD=loopD;
 const rt=ctex(256,512,(c,w,h)=>{c.fillStyle='#46474a';c.fillRect(0,0,w,h);for(let i=0;i<6000;i++){const v=Math.random()<.5?30:110;c.fillStyle=`rgba(${v},${v},${v+4},.16)`;c.fillRect(Math.random()*w,Math.random()*h,2,2);}
   for(let i=0;i<6;i++){c.strokeStyle='rgba(28,28,30,.22)';c.lineWidth=1.5;c.beginPath();let x=Math.random()*w,y=Math.random()*h;c.moveTo(x,y);for(let k=0;k<6;k++){x+=rand(-20,20);y+=rand(10,40);c.lineTo(x,y);}c.stroke();}
   },true);
 const roadM=new THREE.MeshStandardMaterial({map:rt,roughness:.92});
 ccRibbon(LP,HH_RW,.04,roadM,bg,14);
 /* High St from Club Road: the same street, a little narrower */
 {const P=HHRD.pts;ccRibbon(P,HHRD.hw,.036,roadM,bg,14);ccRibbon(P,HHRD.hw+1.4,.02,new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0xa89c84),roughness:1}),bg,4);}
 /* ---- where the houses go: every house where the aerial has it (photo pixels), listed clockwise from High St: up the
    west side, across the top, down the east side, back along the bottom. Each faces the nearest bit of street. ---- */
 const HH_LOTS={out:[[60,540],[75,500],[80,462],[88,425],[108,385],[122,347],[135,305],[150,267],[163,228],[178,188],[195,150],[207,110],
   [620,55],[640,105],[652,155],[670,195],[680,240],[685,300],[670,350],[635,392]],
  inn:[[165,535],[185,495],[195,455],[200,415],[215,378],[225,340],[240,300],[260,260],[270,220],[280,180],[295,145],
   [365,107],[405,107],[445,107],[487,107],[545,150],[560,190],[572,230],[578,300],[555,340],[525,372],[500,402],[482,440],[470,480],[450,515],[436,555],[420,595],
   [350,650],[305,650],[268,650],[220,630],[185,600]]};
 /* the houses from the Street View shots, in the order you meet them going round to the left (clockwise) from High St.
    'out' is the odd side (1401, then 1395 under the pin), 'inn' the even side round the common. Anything not listed is
    built from the same palette. */
 const HH_SPEC={out:[
   {num:1401,plan:'ranch',sc:0xcdbd9c,flag:'green',gs:-1,door:0x7a6a54},
   {num:1395,plan:'ranch',sc:0xc3c6c6,stone:'lime',flag:'bluegold',gs:1,door:0x2a2a2a,maple:1},
   {plan:'two',sc:0x9fabb3,stone:'lime',weep:1},{plan:'two',sc:0xa9ac96},{plan:'two',sc:0xb6b9b9},{plan:'two',sc:0x99a0a6},
   {plan:'two',sc:0x6f665a,door:0xe6c65a,tree:1,binC:2},{plan:'two',sc:0xa9a294},{plan:'two',sc:0x9a9fa3},{plan:'two',sc:0xd8cfb4},
   {plan:'two',sc:0xc8c0aa,bigTree:1}],
  inn:[
   {plan:'two',sc:0xd8c8a0,gc:0xf2f0ea,door:0xe9b8b4,rocks:1,pumpkins:1,welcome:1,gs:-1},
   {plan:'two',sc:0x3f5578,door:0x9a2a2a,gs:-1},{plan:'two',sc:0x8995a3},{plan:'two',sc:0xa4a8aa},{plan:'two',sc:0xc3c5c3},
   {plan:'two',sc:0xa3a7a5,shut:0x24303e,flag:'stripes'},{plan:'two',sc:0xc9bfa6},
   {num:1326,plan:'two',sc:0xc4bdab,gc:0xb9a88a,shut:0x1e1f22,flag:'us',binC:0,gs:1},
   {plan:'two',sc:0x9c9380,shut:0x1e1f22,rv:1},{plan:'two',sc:0xb4ad9c},
   {plan:'two',sc:0x8f9394,pavers:1,redcars:1},{plan:'two',sc:0xc2b293}]};
 const nearLP=(x,z)=>{let b=1e9,q=null;for(const p of LP){const d=Math.hypot(p[0]-x,p[1]-z);if(d<b){b=d;q=p;}}return {d:b,p:q};};
 const spots=[];for(const sd of ['out','inn'])HH_LOTS[sd].forEach((pp,i)=>{let [x,z]=hhP(pp[0],pp[1]);let n=nearLP(x,z);{const l=n.d||1;const m=2-Math.max(0,14.5-(l-2));x+=(n.p[0]-x)/l*m;z+=(n.p[1]-z)/l*m;n=nearLP(x,z);}/* the lot's centre is the footprint's, which sits 2 m behind the group's origin */
  spots.push({x,z,ry:Math.atan2(n.p[0]-x,n.p[1]-z),off:n.d,inner:sd==='inn',side:sd,i,spec:HH_SPEC[sd][i]||{},num:sd==='out'?1401-6*i:1394-Math.round(i*34/7)*2});});
 HHX.houses=spots;
 /* ---- the houses: the two plans in the Street View photos ----
    'two': the two-storey. A front-gabled main block (board-and-batten in the gable, a little window up there), a one-storey
           two-car garage stuck out in front of it with its own front gable and a louvre vent, and a porch with one white
           column in the corner between the two. Lap siding: tan, grey, navy, taupe, sage. White trim, sometimes black shutters.
    'ranch': the one-storey. A big front-gabled garage with a carriage-house door (a row of little windows across the top)
           between two stone pillars, the house behind it under a side-gabled roof, the door tucked round beside the garage.
    Both: dark shingles, a long concrete driveway straight to the street, no sidewalk, a bin or two out on the kerb. */
 const R0=Math.random;
 const SIDE=[0xd6c6a2,0xc4c6c4,0x41587a,0x7e7568,0xa3a68a,0x9a9e9f,0xcdbfa3,0xa89d8a,0xb9b9ae,0x6f7a84],ROOF=[0x2e3034,0x36383c,0x3e3f43,0x4a4744,0x2a2b2e],DOOR=[0xe6b2ae,0x8e2424,0xe6c65a,0x222326,0xf4f2ec,0x2b3d5a,0x7a1e1e];
 const trim=M(0xf6f5f0,{roughness:.6}),glass=M(0x26303a,{roughness:.12,metalness:.45}),conc=M(0xc9c4b8,{map:TX.concrete,roughness:.95}),dk=M(0x2a2a2e,{roughness:.6}),wood=M(0x8a6a4a,{roughness:.8});
 const bbT=ctex(128,128,(c,w,h)=>{c.fillStyle='#f4f4f2';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){c.fillStyle='rgba(0,0,0,.16)';c.fillRect(x,0,3,h);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(x+3,0,1,h);}},true);
 const stT=ctex(128,128,(c,w,h)=>{c.fillStyle='#8a8276';c.fillRect(0,0,w,h);for(let i=0;i<70;i++){const x=R0()*w,y=R0()*h,r=6+R0()*10;c.fillStyle=pick(['#b8a48a','#9a8a78','#c8b89c','#7a6e62','#a89884','#d0c0a8']);c.beginPath();c.ellipse(x,y,r,r*.7,R0()*3,0,6.3);c.fill();c.strokeStyle='rgba(50,45,40,.5)';c.lineWidth=1.5;c.stroke();}},true);
 const gdPlain=ctex(256,128,(c,w,h)=>{c.fillStyle='#f6f5f1';c.fillRect(0,0,w,h);for(let y=0;y<4;y++){c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,y*32,w,2);for(let x=0;x<8;x++){c.strokeStyle='rgba(120,118,110,.35)';c.lineWidth=2;c.strokeRect(x*32+4,y*32+6,24,21);}}},false);
 const gdCarr=ctex(256,128,(c,w,h)=>{c.fillStyle='#f6f5f1';c.fillRect(0,0,w,h);for(let x=0;x<4;x++){c.strokeStyle='rgba(120,118,110,.45)';c.lineWidth=3;c.strokeRect(x*64+3,3,58,h-6);for(let k=1;k<4;k++){c.fillStyle='rgba(0,0,0,.12)';c.fillRect(x*64+k*15,34,2,h-40);}
   for(let k=0;k<4;k++){c.fillStyle='#2a3038';c.fillRect(x*64+8+k*12.5,9,10,16);}c.fillStyle='#f6f5f1';c.fillRect(x*64+8,16,50,2);}},false);
 const gdMp=new THREE.MeshStandardMaterial({map:gdPlain,roughness:.55,emissive:0x2a2a28}),gdMc=new THREE.MeshStandardMaterial({map:gdCarr,roughness:.55,emissive:0x2a2a28}),stM=new THREE.MeshStandardMaterial({map:stT,roughness:1});
 const limeT=ctex(128,128,(c,w,h)=>{c.fillStyle='#b8ae9a';c.fillRect(0,0,w,h);for(let y=0,r=0;y<h;y+=16,r++)for(let x=-(r%2)*20;x<w;x+=40){c.fillStyle=pick(['#e6dfcf','#d8cfbc','#ece6d8','#d2c8b2']);c.fillRect(x+1,y+1,38,14);}},true),limeM=new THREE.MeshStandardMaterial({map:limeT,roughness:.95});
 /* a gable roof over a w-wide, d-deep block, ridge running along local z (front to back) */
 const gable=(w,d,rh,mat,cx,y0,cz,par,ov=.35)=>{const s=new THREE.Shape(),k=ov*rh/(w/2),a=w/2+ov,th=.2;s.moveTo(-a,-k);s.lineTo(0,rh);s.lineTo(a,-k);s.lineTo(a,-k+th);s.lineTo(0,rh+th);s.lineTo(-a,-k+th);s.lineTo(-a,-k);
  const g=new THREE.ExtrudeGeometry(s,{depth:d+ov*2,bevelEnabled:false});g.translate(0,0,-(d+ov*2)/2);return mesh(g,mat,cx,y0+.02,cz,par);};
 const tri=(w,rh,mat,cx,y0,z,par)=>{const s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,rh);s.lineTo(-w/2,0);return mesh(new THREE.ShapeGeometry(s),mat,cx,y0,z,par,false);};
 /* the white rake boards up the two sides of a front gable, and the band across its foot */
 const rake=(w,rh,cx,y0,z,par)=>{const a=Math.atan2(rh,w/2),l=Math.hypot(w/2,rh)+.25;for(const s of [-1,1]){const b=box(l,.24,.1,trim,cx+s*w/4,y0+rh/2,z,par,false);b.rotation.z=-s*a;}box(w+.3,.22,.12,trim,cx,y0+.05,z,par,false);};
 const win=(g,x,y,z,w,h,shut,shM,ry=0)=>{const q=new THREE.Group();q.position.set(x,y,z);q.rotation.y=ry;g.add(q);box(w+.22,h+.22,.06,trim,0,0,0,q,false);box(w,h,.08,glass,0,0,.01,q,false);box(w,.05,.11,trim,0,0,.02,q,false);
  for(let k=1;k<3;k++)box(.03,h,.1,trim,-w/2+w*k/3,0,.02,q,false);if(shut)for(const s of [-1,1])box(.36,h+.12,.05,shM,s*(w/2+.32),0,0,q,false);return q;};
 const cols=[];const colRect=(x,z,ry,lx0,lx1,lz0,lz1,h)=>{const c=Math.cos(ry),s=Math.sin(ry),n=4;for(let k=0;k<n;k++){const a=lz0+(lz1-lz0)*k/n,b=lz0+(lz1-lz0)*(k+1)/n;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;
   for(const [px,pz] of [[lx0,a],[lx1,a],[lx0,b],[lx1,b]]){const wx=x+px*c+pz*s,wz=z-px*s+pz*c;x0=Math.min(x0,wx);x1=Math.max(x1,wx);z0=Math.min(z0,wz);z1=Math.max(z1,wz);}
   const sh=Math.min(x1-x0,z1-z0)*.12;cols.push(addCol(x0+sh,x1-sh,z0+sh,z1-sh,h));}};
 const binM=[M(0xb5501e,{roughness:.6}),M(0x8a4a22,{roughness:.6}),M(0x26292c,{roughness:.6}),M(0x2f5a8a,{roughness:.6})];
 const bin=(g,x,z,m)=>{box(.6,1,.7,m,x,.5,z,g);box(.66,.06,.76,m,x,1.03,z-.02,g,false);for(const s of [-1,1])cyl(.1,.1,.06,dk,x+s*.26,.1,z-.32,g,8).rotation.z=Math.PI/2;};
 const trees=[];
 for(const S of spots){const g=new THREE.Group();g.position.set(S.x,0,S.z);g.rotation.y=S.ry;bg.add(g);
  const P=S.spec,r1=R0(),r2=R0(),r3=pick(SIDE),plan=P.plan||(r1<.28?'ranch':'two'),gs=P.gs||(r2<.5?1:-1),sc=P.sc||r3,side=M(sc,{map:TX.siding,roughness:.85}),bb=M(P.gc||sc,{map:bbT,roughness:.85}),roof=M(pick(ROOF),{map:TX.roof,roughness:.95});
  const r4=R0(),r5=pick([0x1e1f22,0x24303e,0x2a2a2a]),r6=R0(),shut=P.shut?true:P.sc?false:r4<.4,shM=M(P.shut||r5,{roughness:.6}),stone=plan==='ranch'||(P.stone?true:P.sc?false:r6<.35),stoneM=P.stone==='lime'?limeM:stM,edge=S.off-HH_RW,doorC=P.door||pick(DOOR);S.plan=plan;
  let gx,gw,gf,doorX,doorZ;
  if(plan==='two'){/* main block 8.2 wide, 9 deep, front at z=.6; garage 6 wide sticking 3.6 out in front of it on one side */
   const W=8.2,D=9,H=5.6,mf=.6;gw=6;gf=mf+3.6;gx=gs*(W/2-gw/2);
   box(W,H,D,side,0,H/2,mf-D/2,g);gable(W,D,2.6,roof,0,H,mf-D/2,g);tri(W,2.6,bb,0,H,mf+.01,g);rake(W,2.6,0,H,mf+.06,g);tri(W,2.6,side,0,H,mf-D-.01,g).rotation.y=Math.PI;
   win(g,0,H+.95,mf+.04,.7,.8,false);box(W+.1,.18,.1,trim,0,H-.05,mf+.05,g,false);for(const s of [-1,1])box(.16,H,.16,trim,s*W/2,H/2,mf+.02,g,false);
   win(g,gx,4.1,mf+.03,1.05,1.35,shut,shM);win(g,-gx*.75,4.1,mf+.03,1.05,1.35,shut,shM);
   for(const s of [-1,1]){win(g,s*(W/2+.03),4.1,mf-D*.4,.9,1.2,false,null,s*Math.PI/2);if(R0()<.6)win(g,s*(W/2+.03),1.5,mf-D*.6,.9,1.1,false,null,s*Math.PI/2);}
   const gd=6.6,gz=gf-gd/2;box(gw,3,gd,side,gx,1.5,gz,g);gable(gw,gd,1.9,roof,gx,3,gz,g,.4);tri(gw,1.9,bb,gx,3,gf+.01,g);rake(gw,1.9,gx,3,gf+.06,g);
   box(.6,.7,.05,trim,gx,3.8,gf+.04,g,false);for(let k=0;k<5;k++)box(.5,.04,.06,M(0xdedcd4),gx,3.55+k*.12,gf+.07,g,false);
   box(4.9,2.2,.08,gdMp,gx,1.1,gf+.02,g,false);box(5.2,.14,.1,trim,gx,2.27,gf+.04,g,false);for(const s of [-1,1])box(.14,2.3,.1,trim,gx+s*2.52,1.15,gf+.04,g,false);
   if(stone)for(const s of [-1,1])box(.42,.95,.22,stoneM,gx+s*2.82,.47,gf+.05,g);
   /* porch: the corner between the garage and the main block, one column, a shed roof */
   const px=-gs*(W/2-(W-gw)/2),pw=W-gw;doorX=px;doorZ=mf;
   box(pw+.1,.2,3.6,conc,px,.1,mf+1.8,g);cyl(.13,.13,2.8,trim,px-gs*(pw/2-.25),1.5,gf-.3,g,10);const pr=box(pw+.4,.14,4,roof,px,3.05,mf+1.9,g);pr.rotation.x=.12;box(pw+.3,.2,.12,trim,px,2.85,gf-.1,g,false);
   box(1.06,2.2,.06,trim,px,1.25,mf+.02,g,false);box(.92,2.05,.08,M(doorC,{roughness:.5}),px,1.2,mf+.03,g,false);sph(.04,M(0xc9a24c,{metalness:.8}),px+.32*gs,1.2,mf+.09,g,6,5);
   if(R0()<.5)win(g,px-gs*.05,1.5,mf+.03,.5,1.2,false);
   colRect(S.x,S.z,S.ry,-W/2,W/2,mf-D,mf,H+3);colRect(S.x,S.z,S.ry,gx-gw/2,gx+gw/2,gf-gd,gf,3.4);
  }else{/* ranch: house 13 wide, 10 deep, side-gabled; garage 6.6 wide with a big front gable, 2 m proud of the house */
   const W=10.4,D=10,H=3,mf=2;gw=6.2;gf=mf+2.2;gx=gs*(W/2-gw/2-.4);
   box(W,H,D,side,0,H/2,mf-D/2,g);const r=gable(D,W,2.6,roof,0,H,mf-D/2,g,.4);r.rotation.y=Math.PI/2;for(const s of [-1,1])tri(D,2.6,side,s*(W/2+.01),H,mf-D/2,g).rotation.y=s*Math.PI/2;
   const gd=7,gz=gf-gd/2;box(gw,3.2,gd,bb,gx,1.6,gz,g);gable(gw,gd,2.7,roof,gx,3.2,gz,g,.45);tri(gw,2.7,bb,gx,3.2,gf+.01,g);rake(gw,2.7,gx,3.2,gf+.06,g);
   box(5.2,2.25,.08,gdMc,gx,1.13,gf+.02,g,false);box(5.6,.16,.12,trim,gx,2.33,gf+.05,g,false);for(const s of [-1,1]){box(.16,2.4,.12,trim,gx+s*2.7,1.2,gf+.05,g,false);box(.6,1.05,.3,stoneM,gx+s*3.0,.52,gf+.05,g);box(.66,.08,.34,M(0xd0c8b8),gx+s*3.0,1.08,gf+.05,g);}
   sph(.12,M(0x3a3d40,{metalness:.4}),gx-gs*3.05,2.2,gf+.1,g,8,6);
   const px=-gs*(W/2-(W-gw-.8)/2-.4);doorX=px;doorZ=mf;
   box(1.06,2.2,.06,trim,px,1.1,mf+.02,g,false);box(.92,2.05,.08,M(doorC,{roughness:.5}),px,1.05,mf+.03,g,false);box(2.4,.15,1.6,conc,px,.08,mf+.8,g);
   win(g,px-gs*2,1.55,mf+.03,1.3,1.3,shut,shM);if(R0()<.6){const ch=box(.9,1.1,.9,trim,gs*1.2,H+2.4,mf-D/2,g);}
   colRect(S.x,S.z,S.ry,-W/2,W/2,mf-D,mf,H+2.6);colRect(S.x,S.z,S.ry,gx-gw/2,gx+gw/2,gf-gd,gf,3.6);}
  /* driveway (as wide as the garage door, straight out), the walk curving round to the door, the bins */
  const dl=edge-gf+.2;box(5.4,.05,dl,conc,gx,.03,gf+dl/2,g,false);for(let k=1;k*3<dl;k++)box(5.4,.012,.04,M(0x9a958a),gx,.062,gf+k*3,g,false);
  const wx=(gx+doorX)/2,wl=Math.abs(gx-doorX)-2.4;if(wl>0)box(wl,.05,1,conc,doorX+(gx>doorX?1:-1)*(wl/2+.4),.03,gf+.6,g,false);box(1,.05,Math.max(.5,gf+.6-doorZ-1.5),conc,doorX,.03,doorZ+1.5+(gf+.6-doorZ-1.5)/2,g,false);
  const W2L=(lx,lz)=>{const c=Math.cos(S.ry),s=Math.sin(S.ry);return [S.x+lx*c+lz*s,S.z-lx*s+lz*c];};
  const q1=R0(),q2=pick(binM),q3=R0(),q4=pick(binM),q5=R0(),q6=R0(),q7=R0();
  if(P.binC!==undefined)bin(g,gx+gs*3.3,edge-.8,binM[P.binC]);else if(!P.sc&&q1<.55){bin(g,gx+gs*3.3,edge-.8,q2);if(q3<.4)bin(g,gx+gs*4.1,edge-.8,q4);}
  if(P.tree||P.weep||P.bigTree||(!P.sc&&q5<.4)){const [x,z]=W2L(gx-gs*(P.bigTree?9:7),edge-(P.bigTree?5:3.5));trees.push({x,z,y:0,s:P.bigTree?1.15:P.weep?.6:P.tree?.42:rand(.4,.65),k:'oak',r:q6*6});}
  for(let k=0;k<3;k++){const u=R0(),v=rand(-1.6,1.6),w=rand(.35,.55),cc=pick([0x3a5a2a,0x4a6a30,0x6a2a2a,0x2e4a26]);if(u<.7)sph(w,M(cc,{roughness:.9}),doorX+v,.3,doorZ+.7,g,7,5).scale.y=.75;}
  /* the particulars */
  if(P.num){const t=ctex(128,48,(c,w,h)=>{c.fillStyle='#f6f5f0';c.fillRect(0,0,w,h);c.fillStyle='#222';c.font='bold 34px Georgia, serif';c.textAlign='center';c.fillText(String(P.num),w/2,36);},false);
   mesh(new THREE.PlaneGeometry(.62,.23),new THREE.MeshStandardMaterial({map:t,roughness:.7}),gx+gs*(plan==='ranch'?3.0:2.2),plan==='ranch'?1.65:2.6,gf+.2,g,false);}
  if(P.flag){const fx=gx-gs*(gw/2+.15),fg=new THREE.Group();fg.position.set(fx,2.1,gf+.12);g.add(fg);const pole=cyl(.025,.025,1.9,M(0xd8d8d8,{metalness:.6}),0,.75,.62,fg,6);pole.rotation.x=.7;
   const ft=ctex(96,64,(c,w,h)=>{if(P.flag==='green'){c.fillStyle='#1f5a3a';c.fillRect(0,0,w,h);c.fillStyle='#f4f2ec';c.beginPath();c.moveTo(48,10);c.lineTo(62,32);c.lineTo(48,54);c.lineTo(34,32);c.fill();}
     else if(P.flag==='bluegold'){c.fillStyle='#1c2a54';c.fillRect(0,0,w,h);c.fillStyle='#e8b923';c.fillRect(0,26,w,12);}
     else{for(let k=0;k<7;k++){c.fillStyle=k%2?'#f4f2ec':'#b22234';c.fillRect(0,k*h/7,w,h/7+1);}c.fillStyle='#2a3a6a';c.fillRect(0,0,40,h*4/7);if(P.flag==='us'){c.fillStyle='#fff';for(let a=0;a<4;a++)for(let b=0;b<5;b++)c.fillRect(4+b*7,3+a*8,2,2);}}},false);
   const fl=mesh(new THREE.PlaneGeometry(.95,.62),new THREE.MeshStandardMaterial({map:ft,side:THREE.DoubleSide,roughness:.8}),-gs*.02,1.05,1.05,fg,false);fl.rotation.y=gs*.55;fl.position.y=.95;fl.position.z=1.0;}
  if(P.maple){for(const [lx,lz,r,c] of [[gx+gs*3.6,gf+.9,.9,0x8a2a2e],[gx+gs*5.2,gf+2.6,.8,0xb8402a],[gx-gs*3.3,gf+.6,.5,0x5a3a26]]){const m=M(c,{roughness:.95,flatShading:true});for(let k=0;k<5;k++){const a2=k*1.3,rr=r*(k?.6:.75);sph(rr,m,lx+(k?Math.cos(a2)*r*.5:0),r*(k?.55:.8),lz+(k?Math.sin(a2)*r*.45:0),g,6,5);}}}
  if(P.rocks){box(2.6,.06,1.2,M(0xeeeeea,{roughness:1}),doorX,.04,doorZ+3.9,g,false);box(1.4,.06,1.6,M(0xeeeeea,{roughness:1}),gx-gs*3.4,.04,gf-.2,g,false);}
  if(P.pumpkins)for(const k of [0,1,2])sph(.16-k*.03,M(0xe07a1e,{roughness:.6}),doorX+.6+k*.3,.14,doorZ+1.9,g,8,6).scale.y=.8;
  if(P.welcome){const w=box(.3,1.1,.05,M(0x6a4a2a),doorX-.75,.55,doorZ+.25,g);w.rotation.x=-.12;}
  if(P.pavers)for(const s of [-1,1])box(.6,.06,edge-gf,M(0x8a5e4a,{roughness:.9}),gx+s*3,.035,gf+(edge-gf)/2,g,false);
  if(P.rv){const rv=new THREE.Group();rv.position.set(gx,0,gf+4.2);g.add(rv);box(2.3,2.4,5.6,M(0xf2f0ea,{roughness:.6}),0,1.6,0,rv);box(2.32,.3,5.62,M(0x2a2a2e),0,1.3,0,rv,false);box(2.32,.12,5.62,M(0xb52a2a),0,1.6,0,rv,false);
   for(const s of [-1,1])cyl(.36,.36,.25,dk,s*1.15,.36,.4,rv,12).rotation.z=Math.PI/2;box(.12,.12,1.4,dk,0,.4,3.4,rv);const [x,z]=W2L(gx,gf+4.2);addCol(x-2,x+2,z-2,z+2,2.8);}
  if(P.redcars){for(const o of [-1.4,1.4]){const [x,z]=W2L(gx+o,gf+3);(S.cars=S.cars||[]).push({x,z,hd:S.ry+Math.PI,t:'suv',c:0xa8232a});}}
  else if(!P.rv&&q7<.32){const lx=gx+(R0()<.5?-1.3:1.3),[x,z]=W2L(lx,gf+3.2);(S.cars=S.cars||[]).push({x,z,hd:S.ry+(R0()<.5?0:Math.PI)});}}
 /* ---- the common ---- */
 const pathM=new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0xd2cdc2),roughness:.95});
 const path=pts=>{const P=[];const W=pts.map(p=>hhP(p[0],p[1]));const c2=new THREE.CatmullRomCurve3(W.map(p=>new THREE.Vector3(p[0],0,p[1])),false,'centripetal');const n=Math.ceil(c2.getLength()/1.2);for(let i=0;i<=n;i++){const p=c2.getPointAt(i/n);P.push([p.x,p.z]);}ccRibbon(P,.9,.03,pathM,bg,3);return P;};
 const paths=[path([[345,112],[330,200],[300,330],[270,440],[248,560],[238,602]]),path([[248,560],[300,590],[380,596],[430,582]]),path([[430,582],[468,482],[508,382],[548,262]]),
  path([[548,262],[505,288],[478,298]]),path([[282,372],[332,386]]),path([[384,414],[440,432],[468,482]]),path([[312,526],[306,590]])];HHX.paths=paths;
 /* basketball court */
 {const [cx,cz]=hhP(357,402),ry=.26,ct=ctex(256,384,(c,w,h)=>{c.fillStyle='#9a9a94';c.fillRect(0,0,w,h);for(let i=0;i<3000;i++){c.fillStyle=`rgba(${Math.random()<.5?60:180},${Math.random()<.5?60:180},${Math.random()<.5?60:170},.12)`;c.fillRect(Math.random()*w,Math.random()*h,2,2);}
   c.strokeStyle='#f4f2ec';c.lineWidth=4;c.strokeRect(8,8,w-16,h-16);c.beginPath();c.moveTo(8,h/2);c.lineTo(w-8,h/2);c.stroke();c.beginPath();c.arc(w/2,h/2,30,0,6.3);c.stroke();
   for(const [y,d] of [[8,1],[h-8,-1]]){c.strokeRect(w/2-34,d>0?y:y-90,68,90);c.beginPath();c.arc(w/2,y+d*90,34,d>0?0:Math.PI,d>0?Math.PI:0);c.stroke();c.beginPath();c.arc(w/2,y,110,d>0?0:Math.PI,d>0?Math.PI:2*Math.PI);c.stroke();}},false);
  const cg=new THREE.PlaneGeometry(15,22);const cm=ccFlat(cg,new THREE.MeshStandardMaterial({map:ct,roughness:.9}),cx,.035,cz,bg,ry);
  const st=M(0x3a3d42,{metalness:.5,roughness:.4}),bb=M(0xf4f2ec,{roughness:.4}),rim=M(0xe0602a,{metalness:.4});HHX.hoops=[];
  for(const s of [-1,1]){const lx=0,lz=s*11.6,x=cx+lx*Math.cos(ry)+lz*Math.sin(ry),z=cz-lx*Math.sin(ry)+lz*Math.cos(ry);const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry+(s>0?Math.PI:0);bg.add(g);
   cyl(.08,.08,3.3,st,0,1.65,0,g,8);box(.08,.08,1,st,0,3.2,.5,g);box(1.8,1.05,.06,bb,0,3.35,1,g);const r=new THREE.Mesh(new THREE.TorusGeometry(.23,.02,6,16),rim);r.rotation.x=Math.PI/2;r.position.set(0,3.05,1.28);g.add(r);
   g.updateMatrixWorld(true);HHX.hoops.push(new THREE.Vector3(0,3.05,1.28).applyMatrix4(g.matrixWorld));addCol(x-.15,x+.15,z-.15,z+.15,3.4);}
  HHX.court={x:cx,z:cz,ry};}
 /* playground: wood chips, a play fort with a slide, a swing set */
 {const [cx,cz]=hhP(470,298),chip=ctex(128,128,(c,w,h)=>{c.fillStyle='#8a6a48';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=pick(['#6a4a30','#a0805a','#5a3e28','#b08a60']);c.save();c.translate(Math.random()*w,Math.random()*h);c.rotate(Math.random()*6);c.fillRect(-3,-1,6,2);c.restore();}},true);
  chip.repeat.set(3,3);ccFlat(new THREE.PlaneGeometry(10,10),new THREE.MeshStandardMaterial({map:chip,roughness:1}),cx,.03,cz,bg,.3);
  const g=new THREE.Group();g.position.set(cx,0,cz);g.rotation.y=.3;bg.add(g);const pst=M(0x2a6a3a,{roughness:.5}),red=M(0xc0392b,{roughness:.4}),yel=M(0xf2c230,{roughness:.4});
  for(const [x,z] of [[-1.2,-1.2],[1.2,-1.2],[-1.2,1.2],[1.2,1.2]])cyl(.07,.07,3.4,pst,x-1.5,1.7,z,g,8);box(2.6,.12,2.6,M(0x6a4a2a),-1.5,1.4,0,g);
  const rf=new THREE.Mesh(new THREE.ConeGeometry(2,1.1,4),red);rf.position.set(-1.5,3.9,0);rf.rotation.y=Math.PI/4;g.add(rf);
  const sl=box(.8,.06,3.2,yel,.5,.75,0,g);sl.rotation.z=-.45;sl.position.set(.95,.78,0);sl.rotation.set(0,0,-.47);
  for(const s of [-1,1]){const a=cyl(.06,.06,2.8,pst,2.6,1.3,s*1.4,g,8);a.rotation.x=s*.2;}box(.08,.08,3.2,pst,2.6,2.55,0,g);
  for(const z of [-.6,.6]){for(const dx of [-.2,.2])box(.02,1.6,.02,dk,2.6+dx,1.7,z,g,false);box(.5,.05,.2,dk,2.6,.9,z,g);}
  addCol(cx-3.2,cx+.2,cz-1.8,cz+1.8,1.5);HHX.play={x:cx,z:cz};}
 /* gazebo */
 {const [cx,cz]=hhP(312,526),g=new THREE.Group();g.position.set(cx,0,cz);bg.add(g);const wh=M(0xf4f2ec,{roughness:.6});
  cyl(3,3,.3,M(0xa08060,{roughness:.8}),0,.15,0,g,8);for(let i=0;i<8;i++){const a=i/8*Math.PI*2;cyl(.08,.08,2.6,wh,Math.cos(a)*2.8,1.6,Math.sin(a)*2.8,g,8);if(i!==2)box(2.1,.06,.06,wh,Math.cos(a+Math.PI/8)*2.6,1,Math.sin(a+Math.PI/8)*2.6,g,false).rotation.y=-(a+Math.PI/8)+Math.PI/2;}
  const rf=new THREE.Mesh(new THREE.ConeGeometry(3.6,1.6,8),M(0x55585e,{map:TX.roof,roughness:.95}));rf.position.set(0,3.7,0);g.add(rf);rf.castShadow=true;
  for(const a of [0,2.4,4.2])addCol(cx+Math.cos(a)*2.8-.15,cx+Math.cos(a)*2.8+.15,cz+Math.sin(a)*2.8-.15,cz+Math.sin(a)*2.8+.15,3);HHX.gaz={x:cx,z:cz};
  /* the HOA board next to it */
  const [bx,bz]=hhP(300,560),t=ctex(256,192,(c,w,h)=>{c.fillStyle='#3a2a1e';c.fillRect(0,0,w,h);c.fillStyle='#c8a070';c.fillRect(8,8,w-16,h-16);const note=(x,y,r,bgc,l)=>{c.save();c.translate(x,y);c.rotate(r);c.fillStyle=bgc;c.fillRect(-40,-28,80,56);c.fillStyle='#222';c.font='bold 9px Arial';c.textAlign='center';l.forEach((s,i)=>c.fillText(s,0,-14+i*11));c.restore();};
   note(56,52,-.08,'#fffbe0',['HOA NOTICE','Bins in by 8 p.m.','Geese: never.']);note(152,58,.06,'#ffd8e0',['LOST: one','garden gnome.','Last seen leaving.']);note(76,132,.05,'#e0f0ff',['Court open','dawn to dusk.','No honking.']);note(176,138,-.05,'#fffbe0',['Who keeps','ringing doorbells?','It’s a GOOSE.']);},false);
  const pb=new THREE.Group();pb.position.set(bx,0,bz);pb.rotation.y=-.6;bg.add(pb);for(const s of [-.7,.7])box(.1,1.8,.1,wood,s,.9,0,pb);mesh(new THREE.PlaneGeometry(1.6,1.2),new THREE.MeshStandardMaterial({map:t,roughness:.8}),0,1.5,.06,pb,false);box(1.7,1.3,.06,wood,0,1.5,0,pb);addCol(bx-.6,bx+.6,bz-.6,bz+.6,2);}
 /* benches along the paths */
 for(const [px,py,r] of [[318,300,1.3],[262,480,1.2],[400,592,0],[490,430,-1.2]]){const [x,z]=hhP(px,py),g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=r;bg.add(g);box(1.6,.08,.45,wood,0,.45,0,g);box(1.6,.4,.06,wood,0,.72,-.2,g);for(const s of [-.7,.7])box(.06,.45,.45,dk,s,.22,0,g);addCol(x-.8,x+.8,z-.4,z+.4,.9);}
 /* the parking lot at the top-left corner (the striped one in the Street View shot) */
 {const [x0,z0]=hhP(140,24),[x1,z1]=hhP(282,62),w=x1-x0,d=z1-z0;box(w,.05,d,roadM,(x0+x1)/2,.03,(z0+z1)/2,bg,false);
  for(let k=0;k<9;k++)box(.1,.012,4.6,M(0xf2f0ea),x0+2+k*2.8,.062,z0+2.6,bg,false);HHX.lot=[x0,x1,z0,z1];}
 /* trees in the common, then the woods outside the loop (not on the street, not in anyone's house) */
 for(const [px,py] of [[262,418],[420,168],[512,250],[532,278],[410,462],[290,596],[366,596],[440,140],[300,250],[480,560],[352,470],[520,210]]){const [x,z]=hhP(px,py);trees.push({x,z,y:0,s:rand(.8,1.25),k:Math.random()<.8?'oak':'pine',r:rand(0,6)});addCol(x-.3,x+.3,z-.3,z+.3,4).noStand=true;}
 const nearPath=(x,z,m)=>paths.some(P=>P.some(p=>Math.abs(p[0]-x)<m&&Math.abs(p[1]-z)<m));
 for(let i=0;i<5000&&trees.length<520;i++){const x=rand(HH.x0-30,HH.x1+30),z=rand(HH.z0+2,HH.z1+28);const d=loopD(x,z);if(d<HH_RW+4.5||inLoop(x,z)||hhRoadD(x,z)<HHRD.hw+4||ccRoadD(x,z)<CCRD.hw+8||inCC(x,z,4))continue;
  if(spots.some(s=>Math.hypot(s.x-x,s.z-z)<(s.inner?9:13.5)))continue;if(HHX.lot&&x>HHX.lot[0]-3&&x<HHX.lot[1]+3&&z>HHX.lot[2]-3&&z<HHX.lot[3]+3)continue;const out=!inHH(x,z,-1);trees.push({x,z,y:out?hillH(x,z)-.15:0,s:rand(1,1.7),k:Math.random()<.5?'pine':'oak',r:rand(0,6)});if(!out&&trees.length%2)addCol(x-.35,x+.35,z-.35,z+.35,4).noStand=true;}
 {const fg=new THREE.Group();scene.add(fg);ccForest(trees,fg);}
 /* signs: the stone entrance sign, a street sign at the corner */
 {const [jx,jz]=hhP(90,640),q=HHRD.pts[Math.floor(HHRD.pts.length*.45)],g=new THREE.Group();g.position.set(q[0],0,q[1]-HHRD.hw-2.6);bg.add(g);
  const t=ctex(512,160,(c,w,h)=>{c.fillStyle='#5a5148';c.fillRect(0,0,w,h);c.fillStyle='#efe6d2';c.font='bold 64px Georgia, serif';c.textAlign='center';c.fillText('Highland Hill',w/2,86);c.font='italic 24px Georgia, serif';c.fillText('a neighbourhood · est. before the goose',w/2,130);},false);
  box(4.4,1.4,.6,M(0x8a8278,{map:TX.concrete,roughness:1}),0,.7,0,g);mesh(new THREE.PlaneGeometry(4,1.25),new THREE.MeshStandardMaterial({map:t,roughness:.8}),0,.75,.31,g,false);addCol(q[0]-2.2,q[0]+2.2,q[1]-HHRD.hw-2.9,q[1]-HHRD.hw-2.3,1.5);
  const ss=new THREE.Group();ss.position.set(jx-5.5,0,jz-5.5);bg.add(ss);cyl(.04,.04,2.8,M(0x8a8f96,{metalness:.6}),0,1.4,0,ss,6);
  for(const [txt,r,y] of [['HIGHLAND HILL',0,2.75],['HIGH ST SE',Math.PI/2,2.55]]){const tt=ctex(256,48,(c,w,h)=>{c.fillStyle='#1f5a3a';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.font='bold 26px Arial';c.textAlign='center';c.fillText(txt,w/2,33);},false);const m=mesh(new THREE.BoxGeometry(1.3,.24,.03),new THREE.MeshStandardMaterial({map:tt}),0,y,0,ss,false);m.rotation.y=r;}}
 mergeStatic(bg);
 /* cars in some driveways: real parked cars, so they can be borrowed */
 for(const S of spots)for(const C of S.cars||[])addParked(C.x,C.z,C.hd,C.t||pick(['sedan','suv','pickup','sedan','van']),C.c||pick([0x8d99a6,0x7b1e1e,0x1e2a3a,0xe3e3df,0x23402e,0x4a6b8a,0x222222,0xb8b0a0]),{label:'a neighbour’s car'});
 {const [x,z]=hhP(205,40);addParked(x,z,Math.PI/2,'sedan',0x1f4fa8,{label:'a neighbour’s car'});}
 /* ---- the neighbours ---- */
 const P=(look,x,z,rot,role,lines)=>{const h=makeHuman(look);h.g.position.set(x,0,z);h.g.rotation.y=rot;dyn.add(h.g);const p={h,pos:V(x,0,z),rot,role,lines,name:'A neighbour',h2:1.9,sayCD:0,bubbleT:0,t:rand(0,6)};HHX.people.push(p);return p;};
 {const c=HHX.court,[hx,hz]=[HHX.hoops[0].x,HHX.hoops[0].z];const dx=c.x-hx,dz=c.z-hz,l=Math.hypot(dx,dz);
  for(let k=0;k<2;k++){const x=hx+dx/l*(3+k*2.2)+(k?1.2:-1),z=hz+dz/l*(3+k*2.2);const p=P(k?{skin:0x8a5a3a,shirt:0xe0484b,pants:0x2a2a3a,hair:0x1a1a1a}:{skin:0xf0c8a0,shirt:0x2a5a9a,pants:0x3a3a3a,hair:0x6a4a2a},x,z,Math.atan2(hx-x,hz-z),'hoop',['Ball’s ours. Court’s everybody’s. Not yours.','Did a goose just— okay.','Game to eleven. The goose can have winners.']);
   p.ball=sph(.12,M(0xd8662a,{roughness:.6}),x,1,z,dyn,10,8);p.ph=k*1.3;p.hx=hx;p.hz=hz;}}
 {const c=HHX.play;for(let k=0;k<2;k++){const p=P({skin:k?0xc89870:0xf0c8a0,shirt:k?0xf2c230:0x7ee06a,pants:0x2a3a6a,hair:k?0x2a1a10:0xd8c070},c.x+1.6+k*1.4,c.z+2.6-k*.4,Math.PI*.8,'kid',['A GOOSE!','Mom! MOM! There’s a goose!','Can it go down the slide?','It looked at me.']);p.h.g.scale.setScalar(.62);p.h2=1.2;p.k=k;}}
 {const W0=paths[0].concat(paths[1]),p=P({skin:0xd8a888,shirt:0x8a6aa8,pants:0x3a4a5a,hair:0x8a8a8a},W0[0][0],W0[0][1],0,'walk',['He’s friendly. Are YOU friendly?','Biscuit, no. Biscuit. BISCUIT.','We walk this loop twice a day. You weren’t on it yesterday.']);p.route=W0;p.i=0;p.dir=1;
  const d=critter(SPEC.bulldog);d.g.scale.setScalar(.55);dyn.add(d.g);p.dog=d;}
 {const S=spots.find(s=>!s.inner)||spots[0],c=Math.cos(S.ry),s=Math.sin(S.ry);const lz=S.off-HH_RW-4.5;const p=P({skin:0xc89870,shirt:0xece9e1,pants:0x4a5a3a,hair:0x3a2a1a},S.x+lz*s,S.z+lz*c,S.ry,'mow',['This lawn is the only thing I control.','Do NOT walk on the stripes.','Geese aren’t allowed on the grass. It’s in the bylaws. Article nine.']);
  p.S=S;p.mower=new THREE.Group();dyn.add(p.mower);box(.55,.3,.7,M(0xc0392b,{roughness:.5}),0,.25,0,p.mower);for(const s of [-1,1])box(.04,.7,.04,dk,s*.22,.6,-.5,p.mower);box(.5,.04,.04,dk,0,.95,-.62,p.mower);}
});
HHX.mowT=0;
/* map: one icon for the neighbourhood */
{const _b=mapIconsBuild;mapIconsBuild=function(){const f=!MAPICONS.length;_b();if(f){const [x,z]=hhP(380,380);MAPICONS.push({x,z,ic:'🏡',name:'Highland Hill'});}};}
/* every frame while you're near: the neighbours */
DET.tick.push(dt=>{const gp=DRV.car?DRV.car.pos:goose.pos,near=!INSIDE&&!G.prison&&inHH(gp.x,gp.z,60);if(HHX.dyn.visible!==near)HHX.dyn.visible=near;if(!near)return;
 for(const p of HHX.people){p.sayCD-=dt;p.t+=dt;const gd=dist(goose.pos,p.pos);let mode='idle',spd=0;
  if(p.role==='hoop'){const s=Math.abs(Math.sin(p.t*3.2+p.ph));const shoot=(p.t+p.ph*2)%7<1.1;if(shoot){const k=((p.t+p.ph*2)%7)/1.1;p.ball.position.set(lerp(p.pos.x,p.hx,k),1.9+Math.sin(k*Math.PI)*2.2+(1.05)*k,lerp(p.pos.z,p.hz,k));}else p.ball.position.set(p.pos.x+Math.sin(p.rot)*.45,.12+s*.85,p.pos.z+Math.cos(p.rot)*.45);}
  else if(p.role==='kid'){p.h.hop=Math.max(0,Math.sin(p.t*5+p.k*2))*.12;if(gd<6){p.rot=Math.atan2(goose.pos.x-p.pos.x,goose.pos.z-p.pos.z);}}
  else if(p.role==='walk'){const R=p.route;let nx=p.i+p.dir;if(nx<0||nx>=R.length){p.dir*=-1;nx=p.i+p.dir;}const tx=R[nx][0],tz=R[nx][1],dx=tx-p.pos.x,dz=tz-p.pos.z,l=Math.hypot(dx,dz);const sp=gd<2.5?0:1.1;
   if(l<.3)p.i=nx;else{p.pos.x+=dx/l*sp*dt;p.pos.z+=dz/l*sp*dt;p.rot=Math.atan2(dx,dz);}mode=sp?'walk':'idle';spd=sp;
   const d=p.dog;d.g.position.set(p.pos.x+Math.cos(p.rot)*.9,0,p.pos.z-Math.sin(p.rot)*.9);d.g.rotation.y=p.rot;if(gd<4&&!p.yap){p.yap=1;sTone(d.g.position,700,500,.12,'square',.06);setTimeout(()=>{p.yap=0;},2500);}}
  else if(p.role==='mow'){const S=p.S,c=Math.cos(S.ry),s=Math.sin(S.ry),u=Math.sin(p.t*.35)*4.5,lz=S.off-HH_RW-4.5+Math.floor((p.t*.35/Math.PI)%3)*-1.2;p.pos.set(S.x+(-4+u)*c+lz*s,0,S.z-(-4+u)*s+lz*c);
   p.rot=S.ry+Math.PI/2*(Math.cos(p.t*.35)>0?1:-1);mode='walk';spd=1;p.mower.position.set(p.pos.x+Math.sin(p.rot)*.8,0,p.pos.z+Math.cos(p.rot)*.8);p.mower.rotation.y=p.rot;
   HHX.mowT-=dt;if(HHX.mowT<0&&gd<25){HHX.mowT=.5;sNoise(p.mower.position,{len:.5,type:'lowpass',f:160,vol:.12});}}
  if(gd<3.5&&p.role!=='walk'&&p.role!=='mow'){p.rot+=clamp(angD(p.rot,Math.atan2(goose.pos.x-p.pos.x,goose.pos.z-p.pos.z)),-3*dt,3*dt);}
  if(gd<4.5&&p.sayCD<-6)sayText(p,pick(p.lines),true);
  p.h.g.position.copy(p.pos);p.h.g.rotation.y=p.rot;animHuman(p.h,dt,mode,spd,G.t);}});
DET.honk.push(()=>{if(INSIDE||!inHH(goose.pos.x,goose.pos.z,10))return;for(const p of HHX.people)if(dist(goose.pos,p.pos)<9){sayText(p,pick(['Did you just HONK at me?','Not on Highland Hill you don’t.','I’m telling the HOA.','That’s it. I’m writing a note for the board.']),true);p.sayCD=0;}
 const S=HHX.houses.find(s=>Math.hypot(s.x-goose.pos.x,s.z-goose.pos.z)<9);if(S&&(!HHX.lastHonk||G.t-HHX.lastHonk>20)){HHX.lastHonk=G.t;toast('<em>A porch light comes on.</em>Then a second one. Then a blind moves an inch. Highland Hill is watching.');}});

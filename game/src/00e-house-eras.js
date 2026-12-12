/* ---------- house eras (12-12) ----------
   Westhaven was farmland. In 1962 the Holloways sold most of it to a developer (Pinecrest Homes), who laid out the old core streets
   and filled them with one-storey ranches. The town has grown and rebuilt since, so a lot's house tells you when it was last built:
     farm     an original farmhouse the developer built around: white clapboard, steep roof, full porch, a weather vane
     ranch    the 1960s Pinecrest ranch: long and low, shallow roof, garage under the same roof, picture window, iron porch posts
     split    1970s split-level (Lakeview Drive): a two-storey wing over the garage beside a one-storey wing, earth tones
     trad     the remodels and rebuilds of the 80s and 90s: the classic styles house() always made
     trad90   1990s–2000s subdivision two-storeys (Southgate)
     modern   2010s–20s teardown replacements: flat roofs, a cantilevered upper box, big glass, wood and charcoal cladding
     modfarm  new-build "modern farmhouse" (Heron Court, built 2024 where the lake used to be): white or black board, black trim
   houseEra(x,z) picks from the neighbourhood (when it was laid out) and a hash of the lot, so a lot always gets the same house.
   house() in 01 runs the trad code for trad/trad90/farm/modfarm (with HO overrides) and HB[era] for the rest. Every era keeps the
   front wall at local z=4 and the door at local x=1.5, and the garage door (if any) over the driveway at x=-3.6. */
function houseEra(x,z){const r=hrand(x,z,77);
 if(x<0&&z<-178&&z>-222)return r<.5?'modern':r<.88?'modfarm':'trad90';
 if(x<0&&z<-128&&z>-172)return r<.62?'split':r<.78?'modern':'trad';
 if(x>150&&z>100)return r<.22?'farm':r<.8?'trad90':'modern';
 if(z>120)return r<.74?'trad90':r<.9?'modern':'modfarm';
 return r<.07?'farm':r<.6?'ranch':r<.8?'trad':'modern';}
const HO={trad:{},trad90:{twoP:.62,sty:['colonial','colonial','craftsman','cottage']},
 farm:{two:1,hip:0,rise:3.1,kind:'sid',wh:[0xf1eee6,0xf4f2ec,0xe9e2d0],roof:[0x6b2a2a,0x3b3f46,0x7a2e2b],sty:['victorian','colonial'],wide:1,nobay:1,nodorm:1,vane:1},
 modfarm:{two:1,hip:0,rise:2.8,kind:'sid',wh:[0xf4f4f0,0xf1eee6,0x2f3236],roof:[0x2a2d33],trim:[0x2a2d33],sty:['craftsman'],shut:0,wide:2,nobay:1,nodorm:1,door:[0x8a5a32,0x2a2d33,0xb07a4a]}};
const hWM=(bg,hex,map)=>bg?wallMat(hex,map):new THREE.MeshStandardMaterial({color:col(hex),map,roughness:.88});
function hNum(p,x,y,z,R,bgHex,fg){const nt=signTex(String(10+Math.floor(R(27)*190)),'#'+bgHex.toString(16).padStart(6,'0'),fg,128,64,'bold 44px Georgia, serif');mesh(new THREE.PlaneGeometry(.36,.18),new THREE.MeshStandardMaterial({map:nt,roughness:.6}),x,y,z,p,false);}
// a roll-up garage door over the driveway: panels, an optional window row
function gDoor(p,x,z,w,h,hex,win){box(w+.24,h+.12,.06,M(0xf4f2ec),x,.3+h/2+.06,z-.01,p);box(w,h,.08,M(hex,{roughness:.5}),x,.3+h/2,z+.02,p);
 for(let i=1;i<4;i++)box(w,.03,.03,M(0x000000,{roughness:.9,transparent:true,opacity:.18}),x,.3+i*h/4,z+.07,p,false);
 if(win)for(let i=0;i<4;i++)box(w/4-.12,.28,.02,win===1?sharedWin:M(0xd8dde2,{roughness:.2,metalness:.2}),x-w/2+w/8+i*w/4,.3+h*.82,z+.07,p,false);}
// a sheet of glass with a slim black frame (modern)
function hGlass(p,x,y,z,w,h,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);const f=M(0x1d1f22,{roughness:.5,metalness:.3});
 box(w,h,.05,sharedWin,0,0,0,g,false);box(w+.1,.06,.08,f,0,h/2+.03,.02,g);box(w+.1,.06,.08,f,0,-h/2-.03,.02,g);box(.06,h,.08,f,-w/2-.03,0,.02,g);box(.06,h,.08,f,w/2+.03,0,.02,g);if(w>2)box(.04,h,.07,f,0,0,.02,g,false);return g;}
const gableTop=(H,rise,half)=>(lx,lz)=>H+rise*Math.max(0,1-Math.abs(lz)/half);
const hipTop=(H,rise,hx,hz)=>(lx,lz)=>H+rise*Math.max(0,Math.min(1-Math.abs(lz)/hz,1-Math.abs(lx)/hx));
function gableRoof(p,x0,x1,y,D,rise,ov,mat){const sh=new THREE.Shape();sh.moveTo(-D/2-ov,0);sh.lineTo(D/2+ov,0);sh.lineTo(0,rise);sh.lineTo(-D/2-ov,0);const rg=new THREE.ExtrudeGeometry(sh,{depth:x1-x0,bevelEnabled:false});scaleUV(rg,.25,.25);const r=mesh(rg,mat,x0,y,0,p);r.rotation.y=Math.PI/2;return r;}
let BREEZE=null;
const HB={
 /* 1962–68 Pinecrest ranch */
 ranch(g,R,pk,bg,doorHex){const W=12,D=8,H=2.7,hip=R(2)<.45,rise=hip?1.05:1.3,ov=.9,dg=new THREE.Group();g.add(dg);
  const brick=R(4)<.35,wh=brick?pk(HSTYLE.brick,5):pk([0xbfe0cc,0xf2e2a0,0xf0c4ac,0x9fd3cf,0xf1eee6,0xd9c7a6,0xc9d6e8,0xe8e0c8],5),trimHex=pk([0xf4f2ec,0xf4f2ec,0x3a3f45],21),trim=M(trimHex);
  doorHex=pk([0x2a9d8f,0xe07a3a,0xe9c46a,0xc0392b,0x264653,0xf4f2ec,0x5a7a3a],28);const roofHex=pk([0x5a5650,0x6b6158,0x3b3f46,0x7a6a58,0x4a5866],6);
  const bgeo=new THREE.BoxGeometry(W,H,D);scaleUV(bgeo,W/(brick?2.2:3),H/(brick?2.2:3));const body=mesh(bgeo,hWM(bg,wh,brick?TX.brick:TX.siding),0,H/2+.3,0,g);
  box(W+.3,.32,D+.3,M(0x9d978b),0,.16,0,g);
  if(!brick&&R(30)<.6){const bb=new THREE.BoxGeometry(W+.06,.95,D+.06);scaleUV(bb,(W+.06)/2.2,.95/2.2);mesh(bb,hWM(bg,pk(HSTYLE.brick,31),TX.brick),0,.3+.475,0,g);}/* the brick wainscot of a 60s ranch */
  const roofM=hWM(bg,roofHex,TX.roof);let roof;
  if(hip){const cg=new THREE.ConeGeometry(Math.SQRT2,rise,4,1);cg.rotateY(Math.PI/4);roof=mesh(cg,roofM,0,H+.3+rise/2,0,g);roof.scale.set(W/2+ov,1,D/2+ov);}
  else{roof=gableRoof(g,-W/2-ov,W/2+ov,H+.3,D,rise,ov,roofM);for(const sx of [-1,1]){const sh=new THREE.Shape();sh.moveTo(-D/2,0);sh.lineTo(D/2,0);sh.lineTo(0,rise*(D/2)/(D/2+ov));sh.lineTo(-D/2,0);const e=mesh(new THREE.ExtrudeGeometry(sh,{depth:.05,bevelEnabled:false}),hWM(bg,wh,TX.siding),sx*W/2-(sx<0?0:.05),H+.3,0,dg);e.rotation.y=Math.PI/2;}}
  const fas=M(0xf6f4ee,{roughness:.7});for(const sz of [-1,1])box(W+2*ov,.24,.08,fas,0,H+.22,sz*(D/2+ov),dg);if(hip)for(const sx of [-1,1])box(.08,.24,D+2*ov,fas,sx*(W/2+ov),H+.22,0,dg);
  box(W+2*ov-.1,.04,ov,M(0xe8e4dc),0,H+.12,D/2+ov/2,dg,false);/* soffit */
  gDoor(dg,-3.6,D/2,2.9,2.15,R(32)<.5?0xf4f2ec:wh,R(33)<.4?1:0);
  framedWindow(dg,3.95,1.75,D/2+.03,3.1,1.35,{cols:3,rows:1,head:'flat',trim});/* the picture window */
  framedWindow(dg,-.6,2.15,D/2+.03,1.3,.55,{cols:2,rows:1,head:'flat',trim});
  for(const sx of [-1,1])for(const wz of [-1.8,1.8])framedWindow(dg,sx*(W/2+.03),1.9,wz,1.3,.8,{cols:2,rows:1,head:'flat',trim,ry:sx*Math.PI/2});
  {const d=panelDoor(dg,1.5,D/2+.02,.95,2.05,doorHex,{trim});d.position.y=.3;}lantern(dg,2.25,2.05,D/2+.02);hNum(dg,.75,2.35,D/2+.03,R,trimHex,trimHex===0x3a3f45?'#f4f2ec':'#2b2b2b');
  box(2.6,.28,1.5,M(0xb9b3a7),1.5,.14,D/2+.75,dg);
  const iron=M(0x1d1f22,{metalness:.5,roughness:.5});for(const px of [.45,2.55]){box(.07,H,.07,iron,px,.3+H/2,D/2+ov-.15,dg);for(let k=0;k<3;k++){const s=box(.03,.5,.03,iron,px,.9+k*.6,D/2+ov-.15,dg,false);s.rotation.z=.6*(k%2?1:-1);}}
  if(R(34)<.35){if(!BREEZE)BREEZE=ctex(128,128,(c,w,h)=>{c.fillStyle='#e9e4d8';c.fillRect(0,0,w,h);c.fillStyle='#6a665e';for(let i=0;i<2;i++)for(let j=0;j<2;j++){c.beginPath();c.arc(32+i*64,32+j*64,22,0,6.3);c.fill();c.fillStyle='#e9e4d8';c.beginPath();c.arc(32+i*64,32+j*64,9,0,6.3);c.fill();c.fillStyle='#6a665e';}});
   const bm=new THREE.MeshStandardMaterial({map:BREEZE,roughness:.95});const bx=new THREE.BoxGeometry(.2,1.8,1.5);mesh(bx,bm,.05,.3+.9,D/2+.8,dg);}/* a breeze-block screen beside the entry */
  const chX=R(9)<.5?-1.2:3.6,chH=rise+1.2;box(1.3,chH,.9,hWM(bg,0x9a5a48,TX.brick),chX,H+.3+chH/2-.35,-1.6,g);box(1.45,.12,1.05,M(0x5f5a53),chX,H+.3+chH-.3,-1.6,dg);
  if(!bg)mergeDeep(dg);
  const top=hip?hipTop(H+.3,rise,W/2+ov,D/2+ov):gableTop(H+.3,rise,D/2+ov);
  return {W,H,body,roof,cols:[[-W/2-.15,W/2+.15,-D/2-.15,D/2+.15,H+.3,top]],pl:[.2,2.8,D/2,D/2+1.5],beds:[[3.95,10,2.8]]};},

 /* 1970s split-level */
 split(g,R,pk,bg,doorHex){const W=12,D=8,H1=3.0,H2=5.2,rise=1.3,ov=.7,xs=-.6,dg=new THREE.Group();g.add(dg);
  const wh=pk([0x8a6a4a,0xc9a46a,0x9aa070,0xe3d3b0,0xb8744a,0x7a8a8a,0xd8c8a0],5),bh=pk([0x9a6a5a,0xb0705c,0x8a5a4a],31),trimHex=pk([0xf4f2ec,0xe9e2d0,0x5a4632],21),trim=M(trimHex);
  doorHex=pk([0x6b3a1e,0xc98a2a,0x4a5a2a,0x8a2a22],28);const roofHex=pk([0x5a3a2a,0x4a4038,0x6b6158,0x3b3f46],6),roofM=hWM(bg,roofHex,TX.roof);
  const Wl=xs+W/2,Wr=W/2-xs,cl=(-W/2+xs)/2,cr=(xs+W/2)/2;
  const bl=new THREE.BoxGeometry(Wl,H2,D);scaleUV(bl,Wl/3,H2/3);const body=mesh(bl,hWM(bg,wh,TX.siding),cl,H2/2+.3,0,g);
  const br=new THREE.BoxGeometry(Wr,H1,D-.8);scaleUV(br,Wr/3,H1/3);mesh(br,hWM(bg,wh,TX.siding),cr,H1/2+.3,-.4,g);
  const lb=new THREE.BoxGeometry(Wl+.06,2.6,D+.06);scaleUV(lb,(Wl+.06)/2.2,2.6/2.2);mesh(lb,hWM(bg,bh,TX.brick),cl,.3+1.3,0,g);
  const rb=new THREE.BoxGeometry(Wr+.06,1,D-.74);scaleUV(rb,(Wr+.06)/2.2,1/2.2);mesh(rb,hWM(bg,bh,TX.brick),cr,.3+.5,-.4,g);
  box(W+.3,.32,D+.3,M(0x9d978b),0,.16,0,g);
  const roof=gableRoof(g,-W/2-.4,xs+.3,H2+.3,D,rise,ov,roofM);gableRoof(g,xs-.2,W/2+.4,H1+.3,D-.8,rise,ov,roofM).position.z=-.4;
  for(const [x0,x1,h,dd,zo] of [[-W/2-.4,xs+.3,H2,D,0],[xs-.2,W/2+.4,H1,D-.8,-.4]])for(const sz of [-1,1])box(x1-x0,.22,.08,M(0xf6f4ee),(x0+x1)/2,h+.22,zo+sz*(dd/2+ov),dg);
  gDoor(dg,-3.6,D/2,2.8,2.1,pk([0xf4f2ec,0x8a6a4a,0xe3d3b0],32),0);
  framedWindow(dg,cl,4.1,D/2+.03,Wl-1.4,1.05,{cols:2,rows:1,head:'flat',trim});
  framedWindow(dg,4.1,1.95,D/2-.77,2.3,1.2,{cols:3,rows:1,head:'flat',trim,shutters:R(35)<.5?pk([0x5a4632,0x3d5a3a],36):null});
  for(const sx of [-1,1])framedWindow(dg,sx*(W/2+.03),sx<0?4.1:1.95,-1,1.2,.9,{cols:2,rows:1,trim,ry:sx*Math.PI/2});
  {const d=panelDoor(dg,1.5,D/2-.78,.95,2.05,doorHex,{trim});d.position.y=.3;}lantern(dg,2.2,2.05,D/2-.78);hNum(dg,.75,2.35,D/2-.77,R,trimHex===0x5a4632?0xe9e2d0:trimHex,'#2b2b2b');
  box(2.6,.28,2.3,M(0xb9b3a7),1.5,.14,D/2+.35,dg);
  if(!bg)mergeDeep(dg);
  return {W,H:H2,body,roof,cols:[[-W/2-.15,xs,-D/2-.15,D/2+.15,H2+.3,gableTop(H2+.3,rise,D/2+ov)],[xs,W/2+.15,-D/2-.15,D/2-.65,H1+.3,(lx,lz)=>gableTop(H1+.3,rise,(D-.8)/2+ov)(lx,lz+.4)]],pl:[.2,2.8,D/2-.8,D/2+1.5],beds:[[4.1,8,2.2]]};},

 /* 2010s–20s modern teardown replacement */
 modern(g,R,pk,bg,doorHex){const W=11.6,D=8,H1=3.2,H2=2.9,Wu=6.8,Du=7.4,xu=R(40)<.5?-2.2:2.3,zu=.55,dg=new THREE.Group();g.add(dg);
  const pal=pk([[0xf0efea,TX.concrete,0x34373b,TX.siding],[0x34373b,TX.siding,0xc8925a,TX.plank],[0xf0efea,TX.concrete,0xc8925a,TX.plank],[0xd9d6cf,TX.concrete,0x2a2d31,TX.siding]],41);
  const lo=hWM(bg,pal[0],pal[1]),up=hWM(bg,pal[2],pal[3]),wood=hWM(bg,0xc8925a,TX.plank),cope=M(0x2a2d31,{roughness:.6});
  const b1=new THREE.BoxGeometry(W,H1,D);scaleUV(b1,W/3,H1/3);const body=mesh(b1,lo,0,H1/2+.3,0,g);box(W+.2,.3,D+.2,M(0x8a8780),0,.15,0,g);
  const b2=new THREE.BoxGeometry(Wu,H2,Du);scaleUV(b2,Wu/3,H2/3);const roof=mesh(b2,up,xu,.3+H1+H2/2,zu,g);
  box(W+.1,.2,D+.1,cope,0,.3+H1+.1,0,dg);const shed=R(42)<.4;
  if(shed){const s=box(Wu+.7,.18,Du+.9,cope,xu,.3+H1+H2+.32,zu,dg);s.rotation.x=-.1;}else box(Wu+.15,.22,Du+.15,cope,xu,.3+H1+H2+.11,zu,dg);
  gDoor(dg,-3.6,D/2,2.9,2.25,0x3a3d42,2);
  if(xu>0)box(2.9,H1-.2,.05,wood,-.9,.3+(H1-.2)/2,D/2+.03,dg);else box(2,H1-.2,.05,wood,4.6,.3+(H1-.2)/2,D/2+.03,dg);
  box(1.1,2.45,.08,doorHex===undefined?wood:M(pk([0x8a5a32,0x1d1f22,0xb07a4a],28),{roughness:.5}),1.5,.3+1.225,D/2+.04,dg);box(.04,1.2,.06,M(0xc0c4c8,{metalness:.8}),1.85,1.55,D/2+.12,dg);
  hGlass(dg,2.35,.3+1.25,D/2+.03,.45,2.4);
  if(xu>0)hGlass(dg,4.35,1.75,D/2+.03,2.1,1.7);else hGlass(dg,-.6,1.75,D/2+.03,1.6,1.7);
  box(2.8,.14,1.5,cope,1.5,2.95,D/2+.75,dg);
  hGlass(dg,xu,.3+H1+H2/2,zu+Du/2+.03,Wu-1.3,H2-.6);
  for(const sx of [-1,1]){hGlass(dg,sx*(W/2+.03),2.4,-1.5,2.4,.5,sx*Math.PI/2);hGlass(dg,xu+sx*(Wu/2+.03),.3+H1+H2/2,zu-1,1.2,1.8,sx*Math.PI/2);}
  hNum(dg,.6,2.3,D/2+.06,R,pal[0]===0x34373b?0x34373b:0xf0efea,pal[0]===0x34373b?'#f4f2ec':'#2b2b2b');
  box(2.4,.28,1.4,M(0xc9c5bd),1.5,.14,D/2+.7,dg);
  for(let i=0;i<3;i++)box(.16,.16,.16,M(0xf2e6c0,{emi:0xffd48a,emissiveIntensity:.3}),3+i*1.2,.36,D/2+1.1,dg,false);/* path lights */
  if(!bg)mergeDeep(dg);
  const t1=H1+.3+.2,t2=H1+.3+H2+.22;
  return {W,H:H1+H2,body,roof,cols:[[-W/2-.1,W/2+.1,-D/2-.1,D/2+.1,t1,()=>t1],[xu-Wu/2-.08,xu+Wu/2+.08,zu-Du/2-.08,zu+Du/2+.08,t2,()=>t2]],pl:[.3,2.7,D/2,D/2+1.4],beds:[[xu>0?-1.2:4.4,6,1.6]]};}
};

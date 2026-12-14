/* ---------- the sitcom row (12-12): nine buildings that look a lot like places from television, and are legally not ----------
   Lots are held in 01zz (SITLOT) so the scenery keeps off them; the buildings go up here, after 02 and before the sidewalks
   (29v), so the front walks reach them and the map photo shows them. Interaction spots and map icons are in 29zw.
   West Road (the x−150 street's west side, facing it): Duke's (a diner in an old hardware store), Bert's Burgers with the
   funeral home next door, Monty's (big red RESTAURANT). East of the boat launch on the z75 street: Dunmore Paper Company and
   Cloud 8½. Beside the dairy: Shrewd Farms (beets, bed & breakfast). By the lake: Greendell Community College and Bluff's
   Original Frozen Banana. In Southgate one ordinary house belongs to the Dunfees, and its front step is loose. */
const TVE={sign:[]};
{const bg=dist2('sitcom'),wood=M(0x6a4a32,{roughness:.7}),iron=M(0x2a2a2e,{metalness:.5,roughness:.5}),wh=M(0xf4f2ec,{roughness:.6});
 /* a hanging or standing board with a BRANDS face, both sides; lit at night like the shop signs */
 const board=(txt,x,y,z,rot,w,g=bg)=>{const t=signTex(txt,'#1d2b44','#f6efe0',1024,170);const sm=new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:0});windowMats.push(sm);
  for(const r of [0,Math.PI]){const m=mesh(new THREE.PlaneGeometry(w,w*170/1024),sm,x+Math.sin(rot+r)*.03,y,z+Math.cos(rot+r)*.03,g,false);m.rotation.y=rot+r;}};
 const neonTex=(txt,hex,font)=>ctex(1024,200,g=>{g.fillStyle='#140c0c';g.fillRect(0,0,1024,200);g.font=font;g.textAlign='center';g.textBaseline='middle';const tw=g.measureText(txt).width;if(tw>960)g.font=font.replace(/(\d+)px/,(m,n)=>Math.floor(n*960/tw)+'px');g.shadowColor=hex;g.shadowBlur=28;g.fillStyle=hex;g.fillText(txt,512,104);g.shadowBlur=0;g.fillStyle='#fff3f0';g.globalAlpha=.55;g.fillText(txt,512,104);},false);
 const glow=(t,w,h,x,y,z,rot,g=bg)=>{const sm=new THREE.MeshStandardMaterial({map:t,roughness:.5,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.25});windowMats.push(sm);const m=mesh(new THREE.PlaneGeometry(w,h),sm,x,y,z,g,false);m.rotation.y=rot;return m;};
 const R=SITLOT;
 /* ======== West Road: four storefronts facing the x−150 street (front 'e', face at x −157.2) ======== */
 const WX0=-171,WX1=-157.2;
 /* Duke's: the old hardware store sign stays up. The small one by the door is the real name */
 bldg(bg,WX0,WX1,32,46,7.2,0xf2efe6,{map:TX.siding,sign:'WILLETT’S HARDWARE',front:'e',label:'DUKE’S DINER',fac:{st:'western',disp:'diner',win:'grid',door:'wood',doorCol:0x2a3a2a,frame:0x1f3a2a,wall:0xf2efe6,sign:'painted',fg:'#1f3a2a',sub:'EST. 1931 · NAILS · PAINT · KEYS CUT'}});
 {const g=new THREE.Group();g.position.set(WX1+.9,0,36.4);bg.add(g);box(.08,.08,1.6,iron,0,3.25,0,g);for(const s of [-.55,.55])box(.02,.35,.02,iron,0,3.05,s,g);board('DUKE’S',0,2.5,0,Math.PI/2,1.9,g);}
 glow(signTex('NO CELL PHONES','#f4f1ea','#1a1a1a',1024,170,'900 110px Impact, Arial'),1,.17,WX1+.06,1.9,37.6,Math.PI/2);
 /* Bert's Burgers: narrow, two storeys (they live upstairs), a sandwich board with the burger of the day */
 /* Bert's Burgers: a narrow Italianate two-storey, lime green with pale-yellow trim. The cornice steps up over the bay window;
    a blank blade sign, a drainpipe, a red-framed box sign with goose-neck lamps; glass door left, picture window, the flat's door right */
 {const x0=WX0,x1=WX1,z0=49,z1=57,H=9.4,cz=(z0+z1)/2,L=z1-z0,GRN=0x78d428,ylw=M(0xfbf000,{roughness:.6}),gry=M(0x9a9ca0,{metalness:.4,roughness:.5});
  const geo=new THREE.BoxGeometry(x1-x0,H,L);scaleUV(geo,L/3,H/3);mesh(geo,new THREE.MeshStandardMaterial({color:col(GRN),roughness:.85}),(x0+x1)/2,H/2,cz,bg);
  addCol(x0,x1,z0,z1,H+.5);proxy(x0,x1,z0,z1,H+.5);occupy(x0-1,x1+1,z0-1,z1+1);BLDR.push([x0,x1,z0,z1,GRN,'e','BERT’S BURGERS']);BIG.push({x:(x0+x1)/2,z:cz,name:'BERT’S BURGERS'});
  const f=new THREE.Group();f.position.set(x1,0,cz);f.rotation.y=Math.PI/2;bg.add(f);/* local x runs left to right as seen from the street, +z out */
  const B=(w,h,d,m,x,y,z=0)=>box(w,h,d,m,x,y,z+d/2,f),glass=(w,h,x,y,z=.06)=>box(w,h,.04,sharedWin,x,y,z,f,false);
  for(const x of [-3.88,3.88])B(.26,H,.14,ylw,x,H/2);/* corner pilasters */
  for(let y=4.6;y<H-.6;y+=.55)B(L-.6,.035,.03,M(0x52a018),0,y);/* the dashed siding lines */
  /* ground floor */
  B(L-.3,.35,.1,ylw,0,4.42);
  B(1.3,2.95,.06,gry,-3.05,1.48);glass(1.06,1.95,-3.05,1.05);glass(1.06,.5,-3.05,2.6);B(1.3,.06,.08,gry,-3.05,2.3);B(.25,.07,.03,M(0xf4f4f0),-3.05,1.5,.1);
  B(3.8,2.7,.06,gry,-.25,1.75);glass(3.6,2.5,-.25,1.75);B(3.8,.5,.05,M(0x9ed85a),-.25,.25);
  B(1.15,2.95,.06,ylw,2.95,1.48);B(.95,2.15,.1,M(0x714832,{roughness:.6}),2.95,1.08);for(let r=0;r<3;r++)for(const s of [-.2,.2])B(.24,.5,.04,M(0x4a2a16),2.95+s,.5+r*.68,.1);glass(.95,.48,2.95,2.55);
  /* the box sign: red frame, yellow board, burger and name, four goose-neck lamps */
  B(6.3,1.3,.22,M(0xc82f21,{roughness:.5}),-.3,3.55);{const t=signTex('BERT’S BURGERS','#fae800','#c82f21',1024,170);const sm=new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:0});windowMats.push(sm);mesh(new THREE.PlaneGeometry(5.9,.98),sm,-.3,3.55,.235,f,false);}
  for(const x of [-2.4,-1.6,1,1.8]){const a=box(.05,.05,.45,gry,x,2.86,.45,f);sph(.11,M(0xf4f4f0,{emissive:col(0xfff0c0),emissiveIntensity:.3}),x,2.8,.66,f,8,6);}
  /* upstairs: the bay on the left, the blade sign, two hooded windows on the right */
  B(3.3,.35,.6,ylw,-2.05,4.95);B(3.1,3.2,.5,M(GRN,{roughness:.85}),-2.05,6.65);B(3.3,.3,.6,ylw,-2.05,8.35);
  for(const x of [-2.8,-1.3]){B(1.15,2.5,.54,ylw,x,6.65);glass(.85,1.05,x,7.2,.56);glass(.85,1.05,x,6.05,.56);B(.85,.06,.04,ylw,x,6.62,.56);B(.7,.32,.04,M(0xf0e030),x,5.25,.52);B(.7,.3,.04,M(0xf0e030),x,8.0,.52);}
  for(const x of [-3.55,-2.05,-.55])B(.16,3.2,.56,ylw,x,6.65);
  B(.18,2.1,.7,M(0xc8ccd0,{metalness:.3,roughness:.5}),.25,6.65);
  for(const x of [1.55,3.05]){B(.95,2.3,.1,ylw,x,6.55);glass(.68,.95,x,7.05,.11);glass(.68,.95,x,6.05,.11);B(1.1,.14,.25,ylw,x,5.32);B(1.15,.22,.25,ylw,x,7.82);B(.9,.36,.12,ylw,x,8.12);for(const s of [-.5,.5])B(.12,.4,.2,ylw,x+s,7.55);}
  /* the cornice: brackets and a crown, stepped up over the bay */
  B(L-.1,.5,.7,ylw,0,H-.25);for(let x=-3.7;x<=3.71;x+=.82)B(.14,.55,.5,ylw,x,H-.75);B(4.3,1.1,.12,M(GRN,{roughness:.85}),-1.95,H+.55);B(4.5,.45,.8,ylw,-1.95,H+1.05);for(const x of [-3.9,-2.6,-1.3,0])B(.16,.6,.55,ylw,x,H+.5);
  cyl(.07,.07,H-.4,gry,-3.7,(H-.4)/2,.34,f,8);}
 {const g=new THREE.Group();g.position.set(WX1+1.6,0,52.4);g.rotation.y=Math.PI/2;bg.add(g);for(const s of [-1,1]){const l=box(.05,1.1,.05,wood,s*.4,.55,0,g);l.rotation.x=.18;const l2=box(.05,1.1,.05,wood,s*.4,.55,0,g);l2.rotation.x=-.18;}
  const cv=document.createElement('canvas');cv.width=512;cv.height=640;const t=new THREE.CanvasTexture(cv);TVE.bod={cv,t,day:-1};
  for(const s of [1,-1]){const m=mesh(new THREE.PlaneGeometry(.78,.98),new THREE.MeshStandardMaterial({map:t,roughness:.9}),0,.62,s*.1,g,false);m.rotation.x=-s*.18;if(s<0)m.rotation.y=Math.PI;}
  addCol(WX1+1.3,WX1+1.9,52,52.8,1.1).noStand=true;}
 /* the funeral home next door. Very quiet neighbours */
 bldg(bg,WX0,WX1,58,68,6.2,0x7a7468,{map:TX.brick,sign:'SO IT GOES FUNERAL HOME',front:'e',label:'FUNERAL HOME',fac:{st:'colonial',disp:'office',win:'grid',door:'double',sign:'letters',fg:'#e8e2d0',stroke:'#1a1a1a',lh:.9,glass:'curtain'}});
 glow(signTex('PRE-PLANNING SPECIALS · ASK ABOUT OUR LOYALTY CARD','#1a1a1a','#e8e2d0',1024,150,'900 64px Impact, Arial'),2.2,.32,WX1+.06,1.65,64.8,Math.PI/2);
 /* Monty's: a corner diner known mostly for the word above it */
 bldg(bg,WX0,WX1,72,86,5.4,0xe8dcc0,{map:TX.concrete,sign:'MONTY’S',front:'e',label:'MONTY’S',fac:{st:'shopfront',disp:'diner',win:'plate',door:'glass',sign:'board',neon:[['COFFEE SHOP','#ffcc66']]}});
 {const t=neonTex('RESTAURANT','#ff3a2a','900 170px Anton, Impact, Arial');glow(t,9,1.76,WX1+.35,6.4,79,Math.PI/2);glow(t,9,1.76,(WX0+WX1)/2+1,6.4,86.35,0);
  for(const z of [75,83]){box(.12,1.4,.12,iron,WX1-.2,5.9,z);}box(.12,1.4,.12,iron,(WX0+WX1)/2-3,5.9,86.1);box(.12,1.4,.12,iron,(WX0+WX1)/2+5,5.9,86.1);}
 /* ======== the z75 street, east of the boat launch ======== */
 /* Dunmore Paper Company: a regional branch in a beige box. The blinds are always half down */
 {const x0=182,x1=204,z0=50,z1=61,H=9,cx=(x0+x1)/2,W=x1-x0,D=z1-z0;
  /* one 4.8 m bay of the wall, bottom to top: beige concrete base, white ledge, grey panels, a white band, more panels, coping */
  const wt=ctex(256,480,(g,w,h)=>{const m=h/9,Y=y=>h-y*m;speckle(g,w,h,'#9a8f7e',['#847a6a','#aca190','#786e60'],7000,2);
   g.fillStyle='#7d8ca3';g.fillRect(0,Y(8.75),w,Y(3.6)-Y(8.75));g.strokeStyle='rgba(60,70,85,.55)';g.lineWidth=2;
   for(const x of [0,w/2])g.strokeRect(x+1,Y(8.75),w/2-2,Y(3.6)-Y(8.75));g.beginPath();g.moveTo(0,Y(7.1));g.lineTo(w,Y(7.1));g.stroke();
   g.strokeStyle='rgba(90,85,78,.35)';g.strokeRect(1,Y(3.4),w/2-2,Y(0)-Y(3.4));g.strokeRect(w/2+1,Y(3.4),w/2-2,Y(0)-Y(3.4));
   g.fillStyle='#f2f3f2';for(const [a,b] of [[3.4,3.6],[6.15,6.3],[8.75,9]])g.fillRect(0,Y(b),w,Y(a)-Y(b));});
  const wm=new THREE.MeshStandardMaterial({map:wt,roughness:.75}),rm=M(0x8a8c90,{roughness:.9});
  const geo=new THREE.BoxGeometry(W,H,D);scaleUV(geo,W/4.8,1);{const uv=geo.attributes.uv;for(let i=0;i<4;i++)uv.setX(i,uv.getX(i)*D/W);for(let i=4;i<8;i++)uv.setX(i,uv.getX(i)*D/W);}
  mesh(geo,wm,cx,H/2,(z0+z1)/2,bg);box(W-.2,.05,D-.2,rm,cx,H+.03,(z0+z1)/2,bg,false);
  addCol(x0,x1,z0,z1,H+.5);proxy(x0,x1,z0,z1,H+.5);occupy(x0-1,x1+1,z0-1,z1+1);BLDR.push([x0,x1,z0,z1,0xb7c0cc,'s','DUNMORE PAPER']);BIG.push({x:cx,z:(z0+z1)/2,name:'DUNMORE PAPER'});
  const wht=M(0xf2f3f2,{roughness:.6}),blu=M(0x2f86e0,{metalness:.55,roughness:.12,emissive:col(0x0a2a55),emissiveIntensity:.35}),mul=M(0x3a4048,{metalness:.5,roughness:.4}),brn=M(0x3e3028,{metalness:.4,roughness:.5});
  const f=new THREE.Group();f.position.set(cx,0,z1);bg.add(f);const B=(w,h,d,m,x,y,z=0)=>box(w,h,d,m,x,y,z+d/2,f);
  B(W+.1,.2,.18,wht,0,3.5);B(W+.1,.15,.1,wht,0,6.22);B(W+.1,.25,.14,wht,0,H-.12);
  /* the ribbon of blue windows, four panes each */
  const win=(x,w,g=f,z=0)=>{box(w+.16,2.3,.06,mul,x,4.8,z+.03,g);box(w,2.14,.04,blu,x,4.8,z+.07,g,false);box(.07,2.14,.05,mul,x,4.8,z+.09,g);box(w,.07,.05,mul,x,4.9,z+.09,g);};
  for(const x of [-8.6,-5,-1.4,2.2,5.8,9.2])win(x,1.9);
  for(const x of [-9.2,-5.6,-.8,3.4,7.8])B(.42,.42,.03,wht,x,7.75);/* the little square vents nobody can explain */
  for(const x of [-3.2,4.1]){B(.3,.22,.25,mul,x,5.95);B(.24,.08,.05,M(0xf4f0d8,{emissive:col(0xfff0c0),emissiveIntensity:.4}),x,5.83,.1);}
  /* the entrance: recessed glass, bronze frame, the street number above, a business-park plaque by the door */
  const dx=6.6;B(3.3,3.1,.03,M(0x2a2420),dx,1.55);B(3.1,2.95,.08,brn,dx,1.48,.03);box(1.3,2.25,.04,sharedWin,dx-.68,1.15,.12,f,false);box(1.3,2.25,.04,sharedWin,dx+.68,1.15,.12,f,false);
  box(2.8,.5,.04,sharedWin,dx,2.6,.12,f,false);B(2.9,.07,.04,brn,dx,2.3,.12);B(.07,2.3,.04,brn,dx,1.15,.12);for(const s of [-.18,.18])B(.04,.5,.05,M(0xc8ccd0,{metalness:.8,roughness:.2}),dx+s,1.2,.14);
  {const t=signTex('1752','#9a8f7e','#4a4642',512,170,'700 120px Arial');mesh(new THREE.PlaneGeometry(.9,.3),new THREE.MeshStandardMaterial({map:t,roughness:.8}),dx-.4,3.2,.02,f,false);}
  {const t=signTex('WESTHAVEN BUSINESS PARK','#f4f4f2','#2a3a6a',1024,300,'700 92px Arial');B(1.05,.5,.04,M(0x8a8c90),dx-2.25,2.45);mesh(new THREE.PlaneGeometry(.95,.4),new THREE.MeshStandardMaterial({map:t,roughness:.6}),dx-2.25,2.45,.05,f,false);}
  B(1.4,.06,.9,M(0xb0aca4),dx,.03,.45);cyl(.05,.05,.7,mul,-6,.35,.15,f,8);/* a standpipe */
  /* the east side: two more windows, the same blue */
  {const g=new THREE.Group();g.position.set(x1,0,(z0+z1)/2);g.rotation.y=Math.PI/2;bg.add(g);box(D+.1,.2,.18,wht,0,3.5,.09,g);box(D+.1,.15,.1,wht,0,6.22,.05,g);for(const x of [-2.6,2.2])win(x,1.9,g);}
  ctree(206.2,59.6,1.25);ctree(205.8,55.4,1.15);}
 {const lm=M(0xe8e8e0,{roughness:.8});strip(184,203,63.4,69,.012,asph,8);PLX.push([183.5,203.5,62.9,69.5]);for(let x=185;x<=202;x+=2.7)box(.12,.02,4.6,lm,x,.03,66.2,bg,false);}
 /* Cloud 8½: almost heaven. A peach stucco big box with white siding strips, a tall sided entrance tower with the blue cloud,
    metal canopies over the glass, merchandise nobody is watching out front. The Garden Center is the lower wing on the left */
 {const z0=48,z1=60,H=7.4,pch=0xeabb82,pm=M(pch,{roughness:.9}),wht=M(0xf4f4f2,{roughness:.6}),blu=M(0x1f5fc8,{roughness:.5}),dk=M(0x2a2e34,{metalness:.5,roughness:.4});
  const sid=(w,h)=>{const t=TX.siding.clone();t.needsUpdate=true;t.repeat.set(w/3,h/3);return new THREE.MeshStandardMaterial({map:t,color:col(0xeef2f6),roughness:.7});};
  const body=(x0,x1,h)=>{const geo=new THREE.BoxGeometry(x1-x0,h,z1-z0);scaleUV(geo,(x1-x0)/4,h/4);mesh(geo,pm,(x0+x1)/2,h/2,(z0+z1)/2,bg);box(x1-x0+.1,.22,z1-z0+.1,wht,(x0+x1)/2,h+.05,(z0+z1)/2,bg);
   addCol(x0,x1,z0,z1,h+.5);proxy(x0,x1,z0,z1,h+.5);};
  body(231,256,H);body(220,231,5.4);occupy(219,257,47,61);BLDR.push([220,256,z0,z1,pch,'s','CLOUD 8½']);BIG.push({x:238,z:54,name:'CLOUD 8½'});
  const glass=(x0,x1,y0,y1,z)=>{box(x1-x0,y1-y0,.05,sharedWin,(x0+x1)/2,(y0+y1)/2,z,bg,false);for(let x=x0;x<=x1+.01;x+=(x1-x0)/Math.max(1,Math.round((x1-x0)/1.6)))box(.08,y1-y0,.08,dk,x,(y0+y1)/2,z+.04,bg);box(x1-x0,.1,.1,dk,(x0+x1)/2,y1,z+.04,bg);box(x1-x0,.1,.1,dk,(x0+x1)/2,y0,z+.04,bg);};
  /* white siding strips that run up past the parapet */
  for(const [x,w] of [[233.6,1.5],[252.9,1.9]]){box(w,H+.8,.25,sid(w,H+.8),x,(H+.8)/2,z1+.12,bg);box(w+.1,.12,.35,wht,x,H+.86,z1+.12,bg);}
  /* the entrance tower and the cloud */
  {const x=244,w=9,h=10.6;box(w,h,.6,sid(w,h),x,h/2,z1+.3,bg);box(w+.15,.18,.75,wht,x,h+.05,z1+.3,bg);box(w,h-H,z1-z0-.6,pm,x,H+(h-H)/2,(z0+z1)/2,bg);
   const paint=(c,W,Hh)=>{c.clearRect(0,0,W,Hh);c.strokeStyle='#1f5fc8';c.lineWidth=46;c.lineCap='round';c.beginPath();c.moveTo(190,560);c.arc(340,500,155,Math.PI*1.12,Math.PI*1.78);c.stroke();c.beginPath();c.arc(590,360,250,Math.PI*1.08,Math.PI*2);c.lineTo(840,560);c.stroke();
    c.fillStyle='#1f5fc8';c.textAlign='center';c.font='190px Righteous, "Arial Black", Arial';c.fillText('CLOUD 8½',512,700);c.font='italic 700 86px Arial';c.fillText('Superstore',600,800);};
   const t=ctex(1024,840,paint,false);if(document.fonts)document.fonts.load('190px Righteous').then(()=>{paint(t.image.getContext('2d'),1024,840);t.needsUpdate=true;}).catch(()=>{});
   mesh(new THREE.PlaneGeometry(7.4,6.07),new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.4,roughness:.5,emissive:col(0x2a6ad8),emissiveMap:t,emissiveIntensity:.15}),x,6.95,z1+.62,bg,false);}
  /* the glass front, the doors, the canopies on their tie rods */
  glass(240,248,.1,3.2,z1+.64);box(.12,3.1,.16,dk,244,1.55,z1+.7);
  box(2.6,3.2,.1,sid(2.6,3.2),249.6,1.6,z1+.05,bg);glass(249.1,250.1,.1,2.5,z1+.11);
  for(const [x0,x1,y] of [[236.5,244.5,3.55],[243.5,251.5,3.85]]){const c=box(x1-x0,.14,3,M(0xdfe4ea,{metalness:.5,roughness:.35}),(x0+x1)/2,y,z1+1.5,bg);c.rotation.x=-.08;box(x1-x0,.18,.18,wht,(x0+x1)/2,y-.1,z1+3,bg);
   for(const x of [x0+.6,x1-.6]){const r=cyl(.035,.035,3.56,M(0xb0b6bc,{metalness:.7}),x,y+1.1,z1+1.5,bg,5);r.rotation.x=2.237;}}
  for(const x of [236.2,251.4])box(.25,.5,.15,M(0x8a9096,{metalness:.5}),x,2.4,z1+.08,bg);
  /* the right side: stone base, a screen with this week's slogan, a rail */
  box(6.2,1,.12,M(0x8a7a6a,{map:TX.concrete,roughness:.95}),253.1,.5,z1+.06,bg);
  {const t=ctex(512,300,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#5a7a9a');g.addColorStop(1,'#c86a2a');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<40;i++){c.fillStyle=['#e8701a','#c8401a','#f0b020'][i%3];c.beginPath();c.ellipse(Math.random()*w,Math.random()*h,10,5,Math.random()*3,0,7);c.fill();}
    c.fillStyle='#fff';c.font='700 34px Arial';c.textAlign='center';c.fillText('Welcome Autumn',w/2,90);c.fillText('with Falling Prices',w/2,134);c.font='700 26px Righteous, Arial';c.fillText('☁ CLOUD 8½',w/2,250);},false);
   box(3,1.85,.14,M(0x111111),253.7,3.4,z1+.1,bg);mesh(new THREE.PlaneGeometry(2.82,1.67),new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.35}),253.7,3.4,z1+.18,bg,false);}
  for(const x of [250.6,256])box(.06,1,.06,dk,x,.5,z1+1.6,bg);box(5.4,.06,.06,dk,253.3,1,z1+1.6,bg);
  /* the merchandise: blue chairs, mowers, the food drive bin, grills under covers, a chalkboard */
  for(let i=0;i<3;i++)for(let k=0;k<5;k++)box(.62,.08,.62,blu,236.2+i*.7,.3+k*.18,z1+1.1,bg);
  for(const x of [238.6,239.6]){box(.55,.32,.75,M(0xc0302a,{roughness:.5}),x,.28,z1+1.2,bg);const hd=box(.04,.9,.04,dk,x,.75,z1+1.75,bg);hd.rotation.x=-.5;}
  box(1.3,.9,.8,M(0xb8201e,{roughness:.6}),241.1,.45,z1+1.1,bg);
  for(const x of [246.2,247.5,248.8]){box(1.1,1.15,.8,M(0x1a1c1e,{roughness:.85}),x,.58,z1+1.1,bg);box(1.15,.1,.85,M(0x24272a,{roughness:.85}),x,1.2,z1+1.1,bg);}
  {const t=ctex(256,360,(c,w,h)=>{c.fillStyle='#1e2420';c.fillRect(0,0,w,h);c.strokeStyle='#8a6a3a';c.lineWidth=16;c.strokeRect(0,0,w,h);c.fillStyle='#f4f1ea';c.textAlign='center';c.font='700 46px "Permanent Marker", Arial';c.fillText('BACK',w/2,90);c.fillText('TO',w/2,145);c.fillText('SCHOOL',w/2,200);c.fillText('SAVINGS!',w/2,255);c.font='700 30px Righteous, Arial';c.fillText('☁ CLOUD 8½',w/2,320);},false);
   const ab=new THREE.Group();ab.position.set(250.2,0,61.2);bg.add(ab);for(const s of [1,-1]){const p=new THREE.Group();p.rotation.x=s*.15;if(s<0)p.rotation.y=Math.PI;ab.add(p);mesh(new THREE.PlaneGeometry(.7,1),new THREE.MeshStandardMaterial({map:t,roughness:.8}),0,.55,.04,p,false);}}
  addCol(235.8,242,60.6,61.6,1.2).noStand=true;addCol(245.6,249.4,60.6,61.6,1.3);
  /* the Garden Center wing: a stepped tower with two little windows, the services band, glass all the way along */
  {box(6,2.2,.4,pm,225.5,6.5,z1+.2,bg);box(6.1,.16,.5,wht,225.5,7.65,z1+.2,bg);for(const x of [223.6,227.4])for(const s of [-.35,.35])box(.32,.4,.05,M(0x3a3a3a),x+s,6.9,z1+.42,bg,false);
   const t=ctex(512,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#1f5fc8';c.lineWidth=14;c.lineCap='round';c.beginPath();c.arc(270,110,60,Math.PI,Math.PI*2);c.stroke();c.beginPath();c.arc(195,128,38,Math.PI,Math.PI*1.6);c.stroke();c.fillStyle='#1f5fc8';c.textAlign='center';c.font='700 62px Righteous, Arial';c.fillText('GARDEN',w/2,180);c.fillText('CENTER',w/2,240);},false);
   mesh(new THREE.PlaneGeometry(2.6,1.3),new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.4}),225.5,5.9,z1+.42,bg,false);
   const b=signTex('LAWN CARE · LANDSCAPING · FENCING · OUTDOOR FURNITURE','#efe6d8','#1a2a40',1024,90,'700 46px Arial');box(10.6,.75,.1,M(0xefe6d8),225.5,4.25,z1+.05,bg);mesh(new THREE.PlaneGeometry(10.4,.7),new THREE.MeshStandardMaterial({map:b}),225.5,4.25,z1+.11,bg,false);
   glass(220.4,230.6,.6,3.75,z1+.08);box(10.2,.55,.1,M(0x1f4a9a),225.5,.3,z1+.06,bg);}
  /* the garden yard: a gazebo, closed patio umbrellas, benches, planters. The car park starts past it */
  {const br=M(0x7a5232,{roughness:.8});for(const [x,z] of [[226.6,62.4],[229.6,62.4],[226.6,65.4],[229.6,65.4]])box(.18,2.6,.18,br,x,1.3,z,bg);const rf=cyl(.01,2.6,1.2,M(0x8a7a5a,{roughness:.7}),228.1,3.2,63.9,bg,4);rf.rotation.y=Math.PI/4;box(3.4,.15,3.4,br,228.1,2.6,63.9,bg);
   addCol(226.5,226.7,62.3,62.5,2.6);addCol(229.5,229.7,62.3,62.5,2.6);addCol(226.5,226.7,65.3,65.5,2.6);addCol(229.5,229.7,65.3,65.5,2.6);
   for(const [x,z,c] of [[221.2,62.2,0x1a9a8a],[222.6,65.8,0xf4f4f2],[224.6,62,0x1a9a8a]]){cyl(.03,.03,2.4,M(0xd8d8d8,{metalness:.6}),x,1.2,z,bg,5);cyl(.06,.32,1.6,M(c,{roughness:.7}),x,1.9,z,bg,8);}
   for(const [x,z,c] of [[221.8,64.3,0xd84a6a],[224.4,64.4,0x4a3a2a],[223,67.6,0x4a3a2a]]){box(1.6,.08,.5,M(c),x,.45,z,bg);box(1.6,.5,.06,M(c),x,.75,z-.25,bg);for(const s of [-.7,.7])box(.06,.45,.45,dk,x+s,.22,z,bg);}
   for(const x of [220.8,230.2])for(const z of [61.3,68.3]){box(.7,.55,.7,M(0x2aa89a,{roughness:.6}),x,.28,z,bg);sph(.42,M(0x3e8a2e,{roughness:.9}),x,.75,z,bg,8,6);}}
  /* the car park, a corral, a light pole, a scissor lift somebody left out */
  {const lm=M(0xe8e8e0,{roughness:.8});strip(231.5,257,61.6,69,.012,asph,8);PLX.push([231,257.5,61.1,69.5]);for(let x=233;x<=255;x+=2.7)box(.12,.02,4.6,lm,x,.03,66.4,bg,false);
   const cr=M(0xc8ccd0,{metalness:.7,roughness:.3});for(const z of [66,67.8])box(4.4,.06,.06,cr,253.6,.9,z,bg);for(const [x,z] of [[251.4,66],[255.8,66],[251.4,67.8],[255.8,67.8]])cyl(.04,.04,.9,cr,x,.45,z,bg,6);addCol(251.3,255.9,65.9,67.9,1).noStand=true;
   const pl=M(0xb8bcc0,{metalness:.6,roughness:.4});cyl(.12,.16,8,pl,232.6,4,68.4,bg,8);for(const s of [-1,1]){const a=box(1.6,.08,.08,pl,232.6+s*.8,7.9,68.4,bg);a.rotation.z=s*.12;box(.6,.12,.3,pl,232.6+s*1.6,7.95,68.4,bg);}addCol(232.4,232.8,68.2,68.6,8).noStand=true;
   const or=M(0xf06a1a,{roughness:.5});box(1.1,.35,2.3,or,236.4,.35,63.6,bg);for(let i=0;i<4;i++){const y=.7+i*.45;for(const s of [-1,1]){const r=box(.06,.06,2.3,dk,236.4+s*.45,y,63.6,bg);r.rotation.x=s*(i%2?.18:-.18);}}
   box(1.15,.12,2.4,or,236.4,2.55,63.6,bg);for(const [w,d,x,z] of [[1.15,.05,0,-1.2],[1.15,.05,0,1.2],[.05,2.4,-.57,0],[.05,2.4,.57,0]])box(w,.9,d,or,236.4+x,3.05,63.6+z,bg);addCol(235.8,237,62.4,64.8,2.6);
   addParked(242,65.2,Math.PI*.5,'suv',0xd8dadc,{label:'a silver SUV'});
   board('CLOUD 8½',223,5.2,69.6,0,3.6);for(const x of [221.3,224.7])box(.16,4.6,.16,iron,x,2.3,69.6);addCol(221.1,224.9,69.5,69.7,4.6).noStand=true;}}
 /* ======== Shrewd Farms: beets, bed & breakfast, agrotourism. The house is the colour of a long winter ======== */
 {const X0=162,X1=173,Z0=196,Z1=207;bldg(bg,X0,X1,Z0,Z1,6.4,0x5a5650,{map:TX.siding,sign:'SHREWD FARMS',front:'w',label:'SHREWD FARMS',fac:{st:'cottage',disp:'books',win:'grid',door:'wood',doorCol:0x3a2a22,sign:'board',glass:'curtain'}});
  gable(bg,X0,X1,Z0,Z1,6.9,3.2,0x3a3632);
  const gr=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:1,color:col(0xa8a090)});strip(154,X0,203.6,206.4,.013,gr,3);PLX.push([153.5,X0,203.1,206.9]);
  {const g=new THREE.Group();g.position.set(157.4,0,210);bg.add(g);for(const s of [-1.5,1.5])box(.14,2.3,.14,wood,0,1.15,s,g);board('SHREWD FARMS',0,2.05,0,-Math.PI/2,3.2,g);board('BEETS · BED & BREAKFAST · AGROTOURISM',0,1.45,0,-Math.PI/2,3.2,g);addCol(157.3,157.5,208.4,211.6,2.3).noStand=true;}
  /* the beet field: dark rows, leafy tops, red shoulders showing */
  const fg=new THREE.Group();bg.add(fg);const soil=M(0x4a3426,{roughness:1}),leaf=M(0x3f7a2e,{roughness:.8}),stem=M(0x8a1e3a,{roughness:.7}),beet=M(0x6a1028,{roughness:.6});
  for(let x=165;x<=183;x+=1.6){box(.9,.14,40,soil,x,.07,234.5,fg,false);for(let z=216;z<=253;z+=1.25){const j=hrand(x,z,3);box(.07,.32,.07,stem,x+(j-.5)*.1,.3,z,fg,false);const l=box(.34,.03,.22,leaf,x+(j-.5)*.14,.48,z,fg,false);l.rotation.y=j*3;if(j>.6)sph(.12,beet,x,.18,z+.1,fg,6,5);}}
  PLX.push([164,184,213.5,255.5]);
  /* a scarecrow in a short-sleeved mustard shirt and a tie */
  {const g=new THREE.Group();g.position.set(176,0,230);bg.add(g);box(.1,2.4,.1,wood,0,1.2,0,g);box(1.6,.08,.08,wood,0,1.75,0,g);box(.62,.7,.32,M(0xc8b060),0,1.55,0,g);box(.08,.5,.02,M(0x6a3a22),0,1.55,.17,g);sph(.22,M(0xd8c08a),0,2.1,0,g,8,6);box(.38,.12,.32,M(0x6a4a2a),0,2.3,0,g);for(const s of [-.2,.2])box(.12,.06,.02,M(0x1a1a1a),s*.5,2.14,.21,g);addCol(175.8,176.2,229.8,230.2,2).noStand=true;}
  /* the guest barn and a hand-lettered rules board */
  bldg(bg,174,184,196,204,5,0x8a2a22,{map:TX.siding,front:'w',shop:false,label:'B&B BARN'});gable(bg,174,184,196,204,5.4,2.6,0x3a2a22);
  board('B&B RULES: 1. NO 2. NO 3. THE IRRIGATION ROOM IS NOT A ROOM',X1+.6,1.5,208.4,0,2.6);for(const s of [-1.2,1.2])box(.1,1.9,.1,wood,X1+.6+s,.95,208.3);
  mergeStatic(fg);}
 /* ======== Greendell Community College, east of the lake ======== */
 {const X0=-44,X1=-16,Z0=-292,Z1=-279;bldg(bg,X0,X1,Z0,Z1,9.4,0xd8d0be,{map:TX.brick,sign:'GREENDELL COMMUNITY COLLEGE',label:'GREENDELL',fac:{st:'colonial',disp:'office',win:'grid',door:'double',sign:'letters',fg:'#1f4a2a',stroke:'#f4ead2',lh:.85,upper:'tall'}});
  /* a portico: four columns and a pediment that is mostly confidence */
  const col4=M(0xf4f2ec,{roughness:.5});const PX=[-25.2,-22.8,-20.4,-18];for(const x of PX)cyl(.3,.34,5.2,col4,x,2.6,-277.6,bg,14);box(8.8,.6,3.4,col4,-21.6,5.5,-278.2,bg);
  {const sh=new THREE.Shape();sh.moveTo(-4.6,0);sh.lineTo(4.6,0);sh.lineTo(0,1.5);sh.lineTo(-4.6,0);mesh(new THREE.ExtrudeGeometry(sh,{depth:3.4,bevelEnabled:false}),col4,-21.6,5.8,-279.9,bg);}
  for(const x of PX)addCol(x-.34,x+.34,-277.94,-277.26,5.2);
  /* paint splatter from a game of paintball that was never officially discussed */
  const sp=ctex(256,256,g=>{for(let i=0;i<14;i++){g.fillStyle=['#2c6ad0','#f2c230','#2c6ad0','#e8462a'][i%4];g.globalAlpha=.85;const x=Math.random()*256,y=Math.random()*256,r=8+Math.random()*22;g.beginPath();g.arc(x,y,r,0,7);g.fill();for(let k=0;k<6;k++){g.beginPath();g.arc(x+(Math.random()-.5)*r*3,y+(Math.random()-.5)*r*3,2+Math.random()*5,0,7);g.fill();}}},false);
  const spm=new THREE.MeshStandardMaterial({map:sp,transparent:true,roughness:.8,depthWrite:false});for(const [x,y] of [[-41,3],[-19,5.5],[-37,6.8]]){const m=mesh(new THREE.PlaneGeometry(3,3),spm,x,y,Z1+.05,bg,false);}
  /* the lawn, a walk to the trail, the founder (in bronze, sort of) and the welcome sign */
  const path=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xd8cdb8)});strip(-23,-20.2,-276,-241,.015,path,2);PLX.push([-23.5,-19.7,-276.5,-240.5]);
  {const g=new THREE.Group();g.position.set(-31,0,-268);bg.add(g);const br=M(0x7a5a2a,{metalness:.6,roughness:.4});box(1.6,1.2,1.6,M(0xb8b0a0),0,.6,0,g);box(.5,1.1,.35,br,0,1.75,0,g);sph(.22,br,0,2.5,0,g,10,8);box(1.3,.1,.1,br,.35,2.1,0,g).rotation.z=.6;addCol(-31.8,-30.2,-268.8,-267.2,1.2);
   board('OUR FOUNDER · HE MEANT WELL',0,.7,.82,0,1.4,g);}
  {const g=new THREE.Group();g.position.set(-28,0,-252);bg.add(g);for(const s of [-1.6,1.6])box(.16,1.8,.16,wood,s,.9,0,g);board('GREENDELL COMMUNITY COLLEGE',0,1.55,0,0,3.4,g);board('YOU’RE ALREADY ACCEPTED!',0,1.0,0,0,3.4,g);addCol(-29.7,-26.3,-252.1,-251.9,1.8).noStand=true;}
  /* study room G is a table on the lawn: the room was condemned */
  {const g=new THREE.Group();g.position.set(-39,0,-266);bg.add(g);box(3.4,.08,1.6,wood,0,.78,0,g);for(const [dx,dz] of [[-1.5,-.6],[1.5,-.6],[-1.5,.6],[1.5,.6]])box(.08,.78,.08,wood,dx,.39,dz,g);for(let i=0;i<7;i++){const a=i/7*Math.PI*2;box(.45,.45,.45,M(0x2c5a8a),Math.cos(a)*2.2,.23,Math.sin(a)*1.4,g);}addCol(-40.7,-37.3,-266.8,-265.2,.82);
   board('STUDY ROOM G',0,1.6,-.9,0,1.2,g);for(const s of [-.5,.5])box(.05,1.1,.05,iron,s,1.05,-.9,g);}
  for(const [x,z,s] of [[-46,-250],[-12,-254],[-47,-272],[-10,-270],[-48,-284],[-10,-286]])ctree(x,z,1.3);
  bench(-17.6,-262,-Math.PI/2);bench(-17.6,-256,-Math.PI/2);}
 /* ======== Bluff's Original Frozen Banana, on the south shore: a booth inside a banana taller than the booth.
    Plywood, faceted, a black stem on top; shutters open with the menus on them, a shaped sign, a barrel, an A-frame board ======== */
 {const cx=-88,cz=-241.5,g=new THREE.Group();g.position.set(cx,0,cz);g.rotation.y=Math.PI;bg.add(g);/* local +x: left to right as you face it, +z: out */
  const plank=M(0xa87a4a,{roughness:.8}),yl=M(0xffe014,{roughness:.55,emissive:col(0xffd000),emissiveIntensity:.2}),red=M(0xa8201a,{roughness:.6}),blk=M(0x1a1a1a,{roughness:.6}),up=new THREE.Vector3(0,1,0);
  box(6.4,.18,4.6,plank,0,.09,.4,g);for(let i=0;i<9;i++)box(.04,.005,4.6,M(0x6a4a2a),-3+i*.75,.185,.4,g,false);
  /* the banana: tapered six-sided segments up a curve that leans left at the top */
  const seg=(p0,p1,r0,r1,m)=>{const d=new THREE.Vector3().subVectors(p1,p0),L=d.length();const c=cyl(r1,r0,L,m,(p0.x+p1.x)/2,(p0.y+p1.y)/2,(p0.z+p1.z)/2,g,6);c.quaternion.setFromUnitVectors(up,d.normalize());c.scale.z=.8;return c;};
  const P=t=>new THREE.Vector3(-1.9*t*t*t+.2*t,.18+7.4*t,-.35-.25*t),R=t=>1.2*(1-.62*t*t);
  for(let i=0;i<10;i++){const t0=i/10,t1=(i+1)/10;seg(P(t0),P(t1),R(t0),R(t1),yl);}
  {const p=P(1),q=new THREE.Vector3(p.x-.55,p.y+.55,p.z);seg(p,q,.5,.36,blk);}
  /* the booth: the base, the opening (red inside), the counter, a till, the shutters folded open with the menus */
  box(2.7,1.5,1.4,yl,0,.93,.35,g);box(2.7,1.6,.9,yl,0,2.48,.6,g);
  box(2.2,1.25,.06,red,0,2.42,1.06,g,false);box(2.2,.1,.5,red,0,1.82,1.3,g);for(const x of [-1.16,1.16])box(.25,1.5,.3,yl,x,2.42,1.07,g);box(2.7,.2,.3,yl,0,3.2,1.07,g);
  box(.62,.32,.42,M(0xf0f0ee),.2,2.04,1.02,g);box(.5,.16,.3,M(0xe0e0de),.2,2.28,.95,g);box(.4,.45,.03,M(0x3a2a22),-.55,2.6,1.1,g,false);
  const menu=ctex(256,420,(c,w,h)=>{c.fillStyle='#f6d51e';c.fillRect(0,0,w,h);c.fillStyle='#fbfaf4';c.fillRect(22,14,w-44,h-28);c.strokeStyle='#2a4aa8';c.lineWidth=6;c.strokeRect(22,14,w-44,h-28);
   c.fillStyle='#2a4aa8';c.fillRect(22,14,w-44,52);c.fillStyle='#f6d51e';c.font='700 20px Arial';c.textAlign='center';c.fillText('SWEET AND',w/2,36);c.fillText('NATURAL',w/2,58);
   c.fillStyle='#c8201a';c.font='700 18px Arial';c.fillText('BLUFF’S FROZEN BANANAS',w/2,92);c.fillStyle='#2a4aa8';c.font='italic 700 22px Georgia';
   [['The Original','dipped, frozen, honest'],['Double Dipped','twice, for confidence'],['The Simple','a banana. on a stick.']].forEach(([a,b],i)=>{c.fillStyle='#2a4aa8';c.font='italic 700 22px Georgia';c.fillText(a,w/2,140+i*95);c.fillStyle='#3a3a3a';c.font='15px Arial';c.fillText(b,w/2,164+i*95);c.fillStyle='#f6d51e';c.beginPath();c.ellipse(w/2+80,150+i*95,18,7,-.6,0,7);c.fill();});},false);
  for(const s of [-1,1]){box(1.05,1.55,.06,yl,s*1.92,2.48,1.08,g);const m=mesh(new THREE.PlaneGeometry(.8,1.3),new THREE.MeshStandardMaterial({map:menu,roughness:.7}),s*1.92,2.48,1.115,g,false);}
  /* the bulbs, and two small bananas hanging in the window */
  const bulb=M(0xfffbe8,{emissive:col(0xfff0c0),emissiveIntensity:.5});for(let i=0;i<9;i++){const x=-2.3+i*.575;sph(.06,bulb,x,3.08-Math.sin(i/8*Math.PI)*.12,1.28,g,6,5);sph(.06,bulb,x*.85,1.7-Math.sin(i/8*Math.PI)*.18,1.4,g,6,5);}
  for(const x of [-.85,.85])for(let k=0;k<2;k++){const b=box(.1,.38,.1,yl,x+k*.12,2.85,1.15,g);b.rotation.z=(k?-.3:.3);}
  /* the sign: white, red edge, a point on the right */
  {const paint=(c,w,h)=>{c.clearRect(0,0,w,h);c.beginPath();c.moveTo(30,40);c.lineTo(950,20);c.lineTo(1000,240);c.lineTo(930,450);c.lineTo(50,420);c.quadraticCurveTo(10,240,30,40);c.closePath();c.fillStyle='#c8201a';c.fill();
    c.save();c.translate(512,235);c.scale(.95,.9);c.translate(-512,-235);c.fillStyle='#fbfaf4';c.fill();c.restore();
    c.textAlign='center';c.fillStyle='#e08a1c';c.font='170px "Alfa Slab One", Georgia, serif';c.fillText('BLUFF’S',560,185);
    c.fillStyle='#1a1a1a';c.font='italic 92px Lobster, Georgia, cursive';c.save();c.translate(190,320);c.rotate(-.25);c.fillText('Original',0,0);c.restore();
    c.fillStyle='#2340b8';c.font='108px "Archivo Black", "Arial Black", Arial, sans-serif';c.fillText('FROZEN',640,300);c.fillText('BANANA',640,405);
    c.strokeStyle='#1a1a1a';c.lineWidth=4;c.beginPath();c.moveTo(330,250);c.lineTo(870,245);c.lineTo(880,420);c.lineTo(330,425);c.stroke();},t=ctex(1024,470,paint,false);
   if(document.fonts)Promise.all(['170px "Alfa Slab One"','92px Lobster','112px "Archivo Black"'].map(f=>document.fonts.load(f))).then(()=>{paint(t.image.getContext('2d'),1024,470);t.needsUpdate=true;}).catch(()=>{});
   const m=mesh(new THREE.PlaneGeometry(3.6,1.65),new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.5,roughness:.6,side:THREE.DoubleSide}),.55,4.35,.75,g,false);
   const bn=new THREE.Group();bn.position.set(2.15,4.45,.85);bn.rotation.z=-.35;g.add(bn);for(let i=0;i<5;i++){const t2=i/4;sph(.13,yl,Math.sin(t2*1.6)*.25,-.35+t2*.75,0,bn,8,6).scale.set(1,1.4,1);}box(.06,.12,.06,blk,.25,.45,0,bn);}
  /* a blue barrel on the left, an A-frame menu on the right */
  {const bb=M(0x2a6ac8,{roughness:.5}),hp=M(0xb8bcc2,{metalness:.7,roughness:.35});cyl(.42,.42,1.15,bb,-2.25,.76,1.4,g,14);cyl(.46,.46,.12,bb,-2.25,.76,1.4,g,14);for(const y of [.32,.62,.9,1.2])cyl(.47,.47,.04,hp,-2.25,y,1.4,g,14);box(.42,.2,.04,M(0xc8201a),-2.25,.86,1.87,g,false);}
  {const t=ctex(400,560,(c,w,h)=>{c.fillStyle='#2a3aa0';c.fillRect(0,0,w,h);c.strokeStyle='#e8e8f0';c.lineWidth=8;c.strokeRect(10,10,w-20,h-20);c.textAlign='center';c.fillStyle='#f6d51e';c.font='700 30px Arial';c.fillText('BLUFF’S FROZEN BANANAS',w/2,56);
    c.textAlign='left';c.fillStyle='#f4f4f8';c.font='700 22px Arial';[['Original Frozen Banana','$1.00'],['Double Dipped','$1.75'],['Nuts & Sprinkles','$1.55'],['Chocolate, Twice','$1.25'],['Simple','$ .50']].forEach(([a,b],i)=>{c.fillText(a,32,120+i*48);c.textAlign='right';c.fillText(b,w-30,120+i*48);c.textAlign='left';});
    c.textAlign='center';c.fillStyle='#f6d51e';c.font='italic 700 28px Georgia';c.fillText('Make It Your Own',w/2,412);c.fillStyle='#f4f4f8';c.font='18px Arial';c.fillText('Pick a dip. Pick a topping.',w/2,446);c.fillText('Please do not ask about the walls.',w/2,476);},false);
   const ab=new THREE.Group();ab.position.set(2.55,0,1.7);ab.rotation.y=-.35;g.add(ab);const fr=M(0xd8d8dc,{metalness:.5,roughness:.4});
   for(const s of [1,-1]){const p=new THREE.Group();p.position.set(0,0,0);p.rotation.x=s*.16;if(s<0)p.rotation.y=Math.PI;ab.add(p);box(.92,1.22,.04,fr,0,.75,.02,p);mesh(new THREE.PlaneGeometry(.82,1.1),new THREE.MeshStandardMaterial({map:t,roughness:.7}),0,.78,.05,p,false);}}
  addCol(cx-1.5,cx+1.5,cz-1.35,cz+1.55,3.4);addCol(cx+1.8,cx+2.7,cz-1.85,cz-.95,1.2);addCol(cx-3,cx-2.1,cz-2.2,cz-1.2,1.3).noStand=true;PLAT.push({x0:cx-3.2,x1:cx+3.2,z0:cz-2.6,z1:cz+1.9,y:.18});TVE.banana={x:cx,z:cz-1.9};}
 /* the Sampsons: 247, the end of a row in Southgate. Peach stucco, a brown hip roof, two arched bay windows, a pink arched door,
    a garage with its gable to the street, a TV aerial on the roof. Two cars in the drive: a lilac sedan and an orange one */
 {const cx=42,cz=228.5,g=new THREE.Group();g.position.set(cx,0,cz);bg.add(g);/* face +z: local x is left to right from the street */
  const wall=M(0xe98a52,{roughness:.9}),roof=M(0x5a3412,{roughness:.85}),brn=M(0x6a3a1a,{roughness:.6}),gls=M(0x3fb0a6,{roughness:.2,metalness:.2,emissive:col(0xffd890),emissiveIntensity:0});windowMats.push(gls);
  const hip=(a,b,r)=>{const v=[[-a,0,-b],[a,0,-b],[a,0,b],[-a,0,b],[-(a-b),r,0],[a-b,r,0]],t=[[3,2,5],[3,5,4],[1,0,4],[1,4,5],[0,3,4],[2,1,5]],p=[];for(const f of t)for(const i of f)p.push(...v[i]);const ge=new THREE.BufferGeometry();ge.setAttribute('position',new THREE.Float32BufferAttribute(p,3));ge.computeVertexNormals();return ge;};
  /* the house */
  box(11,6,8,wall,-2.1,3,0,g);mesh(hip(6,4.5,2.3),roof,-2.1,6,0,g);box(12,.18,9,roof,-2.1,6,0,g);box(11.2,.25,.1,M(0xc87040),-2.1,5.75,4.05,g,false);
  box(.95,10.2,1.15,M(0xd8683e,{roughness:.9}),-8.05,5.1,-1,g);box(1.15,.2,1.35,M(0x9a5a3a),-8.05,10.25,-1,g);
  {const ir=M(0x3a3a3a,{metalness:.6});cyl(.03,.03,1.6,ir,-4.2,8.9,-.4,g,5);for(const [y,w] of [[9.3,.9],[9.55,.7],[9.75,.5]])box(w,.03,.03,ir,-4.2,y,-.4,g);box(.03,.03,.6,ir,-4.2,9.55,-.4,g);}
  const win=(x,y,w,h,n,z=4)=>{box(w+.24,h+.24,.12,brn,x,y,z+.06,g);box(w,h,.05,gls,x,y,z+.13,g,false);for(let i=1;i<n;i++)box(.07,h,.07,brn,x-w/2+i*w/n,y,z+.16,g);};
  win(-4.9,4.65,2.6,1.1,2);win(.7,4.65,2.6,1.1,2);
  /* the bay windows: arched, small panes */
  for(const x of [-5.3,1.1]){box(2.5,.2,.6,brn,x,.85,4.3,g);box(2.4,2,.5,wall,x,1.9,4.25,g);box(2.1,1.6,.05,gls,x,1.95,4.52,g,false);
   const ar=cyl(1.05,1.05,.5,wall,x,2.75,4.25,g,16);ar.geometry=new THREE.CylinderGeometry(1.05,1.05,.5,16,1,false,-Math.PI/2,Math.PI);ar.rotation.x=Math.PI/2;ar.scale.set(1,1,.42);
   const ag=mesh(new THREE.CircleGeometry(.92,16,0,Math.PI),gls,x,2.75,4.51,g,false);ag.scale.y=.4;
   for(const s of [-.7,0,.7])box(.06,1.6,.06,brn,x+s,1.95,4.55,g);box(2.1,.06,.06,brn,x,2.15,4.55,g);box(2.5,.12,.12,brn,x,3.22,4.3,g);}
  /* the arched door, pink */
  box(1.4,2.5,.12,brn,-2.1,1.25+.15,4.06,g);box(1.05,2.15,.1,M(0xd84a3a,{roughness:.6}),-2.1,1.22+.15,4.12,g);{const a=mesh(new THREE.CircleGeometry(.62,14,0,Math.PI),brn,-2.1,2.62,4.07,g,false);const a2=mesh(new THREE.CircleGeometry(.52,14,0,Math.PI),M(0xd84a3a,{roughness:.6}),-2.1,2.4,4.18,g,false);}
  sph(.05,M(0xd8c060,{metalness:.8,roughness:.3}),-1.75,1.3,4.2,g,6,5);box(2.2,.15,1.1,M(0xb8b0a4),-2.1,.08,4.6,g);
  /* the garage, gable to the street */
  box(5.8,3.3,8,wall,6.3,1.65,.4,g);{const sh=new THREE.Shape();sh.moveTo(-3.05,0);sh.lineTo(3.05,0);sh.lineTo(0,1.9);sh.closePath();const ge=new THREE.ExtrudeGeometry(sh,{depth:8,bevelEnabled:false});mesh(ge,wall,6.3,3.3,-3.6,g);}
  for(const s of [-1,1]){const r=box(3.75,.16,8.8,roof,6.3+s*1.6,4.28,.4,g);r.rotation.z=-s*.556;}
  box(4.5,2.55,.08,M(0xdc9e64,{roughness:.7}),6.3,1.3,4.42,g);for(let i=1;i<4;i++)box(4.5,.04,.04,M(0xc8925a),6.3,i*.64,4.48,g,false);box(4.8,.15,.12,brn,6.3,2.65,4.44,g);
  win(6.3,4.15,.7,.6,2,4.4);box(.2,.25,.14,M(0x3a3a3a),6.3,3.05,4.5,g);
  /* the drive and the walk, the mailbox, bushes */
  {const d=mesh(new THREE.PlaneGeometry(5.8,7.4),M(0xb0aaa0,{roughness:.95}),6.3,.014,8.1,g,false);d.rotation.x=-Math.PI/2;const w=mesh(new THREE.PlaneGeometry(1.1,1.7),M(0xc0bab0,{roughness:.95}),-2.1,.016,5.9,g,false);w.rotation.x=-Math.PI/2;const w2=mesh(new THREE.PlaneGeometry(4.8,1),M(0xc0bab0,{roughness:.95}),.9,.016,6.6,g,false);w2.rotation.x=-Math.PI/2;}
  {box(.12,1.05,.12,M(0x8a5a2a),1.9,.52,9.9,g);const mb=box(.3,.34,.55,M(0x2c5aa8,{metalness:.4,roughness:.4}),1.9,1.2,9.9,g);box(.02,.2,.05,M(0xd62828),2.06,1.32,9.8,g);
   const t=signTex('247 · THE SAMPSONS','#2c5aa8','#f4f4f0',512,90,'700 52px Arial');for(const s of [1,-1]){const m=mesh(new THREE.PlaneGeometry(.5,.09),new THREE.MeshStandardMaterial({map:t}),1.9+s*.156,1.2,9.9,g,false);m.rotation.y=s*Math.PI/2;}}
  const bm=M(0x3e8a2e,{roughness:.9});for(const [x,z,r] of [[-3.55,4.75,.45],[-.65,4.75,.45],[-7.2,4.6,.55],[-8.4,3.6,.6],[2.7,4.7,.4]]){const b=sph(r,bm,x,r*.8,z,g,8,6);b.scale.y=1.15;}
  addCol(cx-7.6,cx+9.2,cz-4,cz+4.5,6);addCol(cx-8.6,cx-7.5,cz-1.6,cz-.4,10);addCol(cx+1.75,cx+2.05,cz+9.75,cz+10.05,1.4).noStand=true;
  proxy(cx-7.6,cx+9.2,cz-4,cz+4.5,6.3);HOUSES.push({x:cx,z:cz,g,merged:true,H:6,face:1,era:'trad90',bin:[cx-.4,cz+9.6]});
  addParked(cx+4.9,cz+6.7,Math.PI,'sedan',0xc48ad8,{label:'a lilac sedan'});addParked(cx+7.6,cz+6.9,Math.PI,'suv',0xe8641e,{label:'an orange car with a roof rack'});
  TVE.sampson={x:cx,z:cz};}
 mergeStatic(bg);
 /* the Dunfee house: an ordinary 2000s two-storey in Southgate. The mailbox has the name. The front step has been loose for years */
 {let h=HOUSES.find(o=>o.x===-30&&(o.lz??o.z)===191.5);if(!h)h=HOUSES.find(o=>o.era==='trad90'&&o.z>120)||HOUSES[0];const f=h.face||1;
  const sx=h.x+1.5*f,sz=h.z+6.25*f,st=box(1.3,.12,.5,M(0xb9b3a7),sx,.06,sz);st.rotation.z=.05;st.rotation.y=.04;
  const px=h.x+2.75*f,pz=h.z+4.16*f;box(.9,.22,.03,M(0x2a2a2a),px,1.75,pz);board('THE DUNFEES',px,1.75,pz+.02*f,f>0?0:Math.PI,.8,scene);
  TVE.dunfee={h,sx,sz,cd:0,day:-1};}}
/* the burger of the day: a new pun every morning, in chalk */
const TVE_BOD=['The Brie-k Up Burger (served alone)','The Cheddar Late Than Never Burger','The Kale to the Chief Burger','The Feta Off Alone Burger','The Onion Ring My Bell Burger','The Rye of the Tiger Burger','The Havarti Like It’s 1999 Burger','The Gouda Fences Burger','The Swiss Miss-take Burger','The Leek-y Faucet Burger','The Bun Direction Burger','The Shallot Shallot Shallot Burger','The Goose Step Burger (no goose was used)','The Provolone Ranger Burger'];
function tveBod(){return TVE_BOD[((G.day||0)*5+3)%TVE_BOD.length];}
function tveBodPaint(){const B=TVE.bod;if(!B||B.day===G.day)return;B.day=G.day;const g=B.cv.getContext('2d');g.fillStyle='#1e2420';g.fillRect(0,0,512,640);g.strokeStyle='#8a6a4a';g.lineWidth=22;g.strokeRect(0,0,512,640);
 g.fillStyle='#f4f1ea';g.textAlign='center';g.font='900 50px Bangers, Impact, Arial';g.fillText('BURGER',256,90);g.fillText('OF THE DAY',256,150);g.font='600 40px Courgette, Georgia';
 const words=tveBod().split(' ');let line='',y=250;for(const w of words){const t=line?line+' '+w:w;if(g.measureText(t).width>440){g.fillText(line,256,y);y+=50;line=w;}else line=t;}g.fillText(line,256,y);g.font='700 34px Arial';g.fillText('$5 · ASK ABOUT IT',256,590);B.t.needsUpdate=true;}
/* ======== the insides ======== */
const TVE_IN={};
{const E=(x1,zc,along)=>({door:{x:x1+.6,z:zc-along*.3},out:{x:x1+2.2,z:zc-along*.3,h:Math.PI/2}}),S=(xc,z1,along)=>({door:{x:xc+along*.3,z:z1+.6},out:{x:xc+along*.3,z:z1+2.2,h:0}});
 const mk=(id,name,hours,d,hello)=>TVE_IN[id]=interior('tv_'+id,Object.assign({name,kind:'biz',hours,hello},d));
 mk('duke','Duke’s',[6,21],E(-157.2,39,14),'A long counter, mismatched mugs, pegboard where the hammers used to hang. A sign: NO CELL PHONES. Duke is behind the counter, already annoyed (T).');
 mk('bert','Bert’s Burgers',[11,21],{door:{x:-156.6,z:56.05},out:{x:-155,z:56.05,h:Math.PI/2}},'Six stools, two booths, a grill and a chalkboard. Somebody’s kid is doing homework at the end of the counter. Bert looks tired in a hopeful way (T).');
 mk('monty','Monty’s',[6,23],E(-157.2,79,14),'Booths by the window, a counter, a pie case, a framed photo of a baseball player nobody can name. Nikos is wiping the same spot (T).');
 mk('dunmore','Dunmore Paper Company',[9,17],S(193,61,22),'Grey carpet. Grey desks. One beige plant. A stapler sealed in a block of yellow gelatin. Mitch, the regional manager, is already walking toward you (T).');
 mk('cloud','Cloud 8½',[7,23],{door:{x:244,z:60.9},out:{x:244,z:62.4,h:0}},'Fluorescent light, a smell of new tyres, and every product you didn’t know they sold. Doug the store manager is guarding the returns desk (T).');}
Object.assign(ROBPAY,{tv_duke:[15,45],tv_bert:[5,20],tv_monty:[15,45],tv_dunmore:[20,60],tv_cloud:[40,110]});
Object.assign(ROBNAME,{tv_duke:'Duke’s',tv_bert:'Bert’s Burgers',tv_monty:'Monty’s',tv_dunmore:'Dunmore Paper Company',tv_cloud:'Cloud 8½'});
Object.assign(BUFFN,{enrolled:'Enrolled',nothing:'Nothing happened'});
Object.assign(BUFFTX,{enrolled:'You are a student at Greendell. You feel educated-adjacent.',nothing:'You sat in a booth and nothing happened. You feel great about it.'});
const TVF={wood:M(0x6a4a32,{roughness:.6}),dark:M(0x2a2a2e,{roughness:.6}),red:M(0xb8322a,{roughness:.5}),chrome:M(0xc8ccd0,{metalness:.7,roughness:.3}),grey:M(0x8a8c90,{roughness:.8}),shelf:M(0xe8e3d8,{roughness:.7})};
const tveStools=(I,x0,z,n,sp,hex)=>{for(let i=0;i<n;i++){const x=x0+i*sp;cyl(.06,.08,.62,TVF.chrome,I.X(x),.31,I.Z(z),I.bg,8);cyl(.24,.24,.1,M(hex,{roughness:.5}),I.X(x),.67,I.Z(z),I.bg,12);}};
const tveBooth=(I,x,z,hex)=>{const g=I.bg,s=M(hex,{roughness:.5});box(1.4,.75,.9,TVF.wood,I.X(x),.38,I.Z(z),g);for(const d of [-.85,.85]){box(1.4,.45,.5,s,I.X(x),.25,I.Z(z+d),g);box(1.4,.6,.12,s,I.X(x),.75,I.Z(z+d*1.2),g);}addCol(I.X(x)-.7,I.X(x)+.7,I.Z(z)-1.2,I.Z(z)+1.2,.8);};
const tveDesk=(I,x,z)=>{const g=I.bg;box(1.6,.75,.8,TVF.grey,I.X(x),.38,I.Z(z),g);box(.5,.36,.05,TVF.dark,I.X(x),.98,I.Z(z-.15),g);box(.56,.6,.56,M(0x3a3a3a),I.X(x),.3,I.Z(z+.75),g);box(1.7,1.3,.06,M(0x7a7a80,{roughness:.9}),I.X(x),.65,I.Z(z-.48),g);addCol(I.X(x)-.8,I.X(x)+.8,I.Z(z)-.5,I.Z(z)+.4,.8);};
/* ---- Duke's ---- */
{const I=bizRoom(TVE_IN.duke,12,9,0xe8dcc4,0x8a6a4a),g=I.bg;bizCounter(I,-1,-2.4,7,0x6a4a32);tveStools(I,-4,-1.4,6,1.25,0x2a4a3a);wallSign(I,'NO CELL PHONES · NO EXCEPTIONS · NOT EVEN YOU','#f4f1ea','#1a1a1a',3.6,-4.35,3.6,2.4);
 box(5,2,.06,M(0xc8a878,{roughness:.9}),I.X(-2.6),2.2,I.Z(-4.4),g);for(let i=0;i<14;i++)box(.08,.4+(i%3)*.15,.03,TVF.dark,I.X(-4.8+i*.33),2.4,I.Z(-4.35),g,false);/* the outlines of tools that are not there any more */
 box(1.2,.5,.6,M(0xbfe0ea,{transparent:true,opacity:.45}),I.X(1.6),1.25,I.Z(-2.4),g,false);for(let i=0;i<3;i++)cyl(.18,.18,.08,M(0xd8a060),I.X(1.25+i*.35),1.1,I.Z(-2.4),g,12);
 for(const x of [-3.2,-2.6])cyl(.12,.1,.3,M(0x1a1a1a),I.X(x),1.12,I.Z(-2.5),g,10);
 for(const [x,z] of [[-3.6,2.2],[0,2.2],[3.6,2.2]]){cyl(.5,.5,.06,TVF.wood,I.X(x),.75,I.Z(z),g,14);cyl(.06,.06,.75,TVF.dark,I.X(x),.37,I.Z(z),g,6);for(const s of [-.85,.85])box(.4,.45,.4,TVF.wood,I.X(x+s),.23,I.Z(z),g);addCol(I.X(x)-.5,I.X(x)+.5,I.Z(z)-.5,I.Z(z)+.5,.8);}
 mergeStatic(g);}
const TVE_DUKE=bizOwner('tv_duke','Duke','Duke · Duke’s',{skin:0xe8c0a0,shirt:0x3a5a8a,jacket:0x7a2a22,pants:0x3a3a4a,hair:0x3a2a1e,cap:0x1d2b44,beard:true},TVE_IN.duke,-1,-3.1,Math.PI);
TVE_DUKE.menu=()=>{const o=[],S=SAVE.tve||(SAVE.tve={});if(S.cofDay!==G.day){S.cofDay=G.day;S.cof=0;}
 o.push(bizBuy('Coffee',2,'Duke',()=>{S.cof++;if(S.cof>=4){toast('<em>Cup four.</em>Duke poured half and took the pot away. “That’s enough. Your heart is the size of a grape.”');}else spawnFood('coffee','Coffee (black, no discussion)');persist();}));
 o.push(bizBuy('A cheeseburger',5,'Duke',()=>spawnFood('sandwich','A cheeseburger, no substitutions')));
 o.push(bizBuy('Pie (whatever’s left)',3,'Duke',()=>spawnFood('cake','A slice of pie. He didn’t say what kind')));
 o.push(['Ask about the sign',()=>setTimeout(()=>showDlg('Duke','It says hardware. It was a hardware store. It was my dad’s. I’m not taking it down. Order something.',[]),60)]);
 o.push(['Ask to use the phone',()=>setTimeout(()=>showDlg('Duke','No phones. You don’t even have a phone, and somehow you’re still breaking the rule.',[]),60)]);
 o.push(['Rob the register',()=>robStore('tv_duke',TVE_DUKE)]);
 return [o,pick(['“You want coffee? It’s coffee. Don’t make a speech about it.”','“Town meeting tonight. I’m not going. I’m going.”','“No, I don’t do lattes. I do coffee. It’s brown.”','“Don’t sit there. That’s where the regulars sit. Fine. Sit there.”'])];};
/* ---- Bert's Burgers ---- */
{const I=bizRoom(TVE_IN.bert,8,9,0xd8e8d8,0x6a7a6a),g=I.bg;bizCounter(I,-.4,-2.2,5.2,0xf4f2ec);tveStools(I,-2.6,-1.2,4,1.1,0xc0392b);
 box(2.2,.95,.8,TVF.chrome,I.X(1.6),.48,I.Z(-3.8),g);box(2.1,.04,.7,M(0x1a1a1a,{roughness:.3}),I.X(1.6),.98,I.Z(-3.8),g);box(2.2,.5,.6,TVF.chrome,I.X(1.6),2.4,I.Z(-3.9),g);
 wallSign(I,'BURGER OF THE DAY · ASK','#1e2420','#f4f1ea',-1.8,-4.35,3,2.4);tveBooth(I,-2.4,2.4,0xc0392b);tveBooth(I,1.6,2.4,0xc0392b);mergeStatic(g);}
const TVE_BERT=bizOwner('tv_bert','Bert','Bert · Bert’s Burgers',{skin:0xe8c0a0,shirt:0xf4f4f0,pants:0x4a4a5a,hair:0x2a1a12,mustache:0x2a1a12,belly:.4},TVE_IN.bert,-.4,-2.9,Math.PI);
TVE_BERT.menu=()=>{const o=[];
 o.push(bizBuy(tveBod(),5,'Bert',()=>{spawnFood('sandwich',tveBod());toast('<em>Burger of the day.</em>You’re the first person to order it. Bert wrote that down somewhere.');}));
 o.push(bizBuy('Fries',2,'Bert',()=>spawnFood('chips','Fries (Bert insists they’re good)')));
 o.push(['Ask about the funeral home',()=>setTimeout(()=>showDlg('Bert','Great neighbours. Very quiet. Their business is steady. Mine is… a business.',[]),60)]);
 o.push(['Ask about the rent',()=>setTimeout(()=>showDlg('Bert','The rent is due Friday. It is always Friday. Why is it always Friday.',[]),60)]);
 o.push(['Rob the register',()=>robStore('tv_bert',TVE_BERT)]);
 return [o,pick(['“Every day a new burger. Every day nobody orders it.”','“My kids are around here somewhere. Don’t let them sell you anything.”','“The landlord came by. I hid in the walk-in. You didn’t see me.”','“It’s a pun. On the board. You get it. You don’t have to say you get it.”'])];};
/* ---- Monty's ---- */
{const I=bizRoom(TVE_IN.monty,12,9,0xf0e6d0,0x7a3a2a),g=I.bg;bizCounter(I,-1.4,-2.6,6.4,0xb8322a);tveStools(I,-4.2,-1.6,5,1.3,0xb8322a);
 for(const x of [-4.2,-1.4,1.4,4.2])tveBooth(I,x,2.6,0x8a2a22);box(1.2,.5,.6,M(0xbfe0ea,{transparent:true,opacity:.45}),I.X(3),1.25,I.Z(-2.6),g,false);
 box(.7,.9,.05,M(0x1a1a1a),I.X(4.4),2.2,I.Z(-4.42),g);box(.56,.74,.02,M(0xd8d0b8),I.X(4.4),2.2,I.Z(-4.39),g,false);/* the photo of the ballplayer */
 wallSign(I,'MONTY’S · BREAKFAST ALL DAY · NO SOUP TODAY (THERE IS SOUP)','#1a1010','#ff5a4a',-1.4,-4.35,5,2.6);mergeStatic(g);}
const TVE_NIKOS=bizOwner('tv_nikos','Nikos','Nikos · Monty’s',{skin:0xd8a888,shirt:0xf4f4f0,pants:0x2a2a2a,hair:0x8a8a8a,mustache:0x6a6a6a},TVE_IN.monty,-1.4,-3.3,Math.PI);
TVE_NIKOS.menu=()=>{const o=[];
 o.push(bizBuy('The big salad',6,'Nikos',()=>{spawnFood('apple','The big salad (it is big. it is a salad)');}));
 o.push(bizBuy('A black-and-white cookie',2,'Nikos',()=>spawnFood('wafers','A black-and-white cookie. Both halves, getting along')));
 o.push(bizBuy('Soup',3,'Nikos',()=>{spawnFood('soup','Soup');toast('<em>Soup.</em>Nobody yelled. Nobody took it back. It was almost unsettling.');}));
 o.push(['Sit in the window booth',()=>setTimeout(()=>{buff('nothing',120,true);toast('<em>The window booth.</em>You sat there for forty minutes. Nothing happened. It was the best part of your week.');},60)]);
 o.push(['Rob the register',()=>robStore('tv_monty',TVE_NIKOS)]);
 return [o,pick(['“That booth by the window? Reserved. Four people. They never order.”','“You want the big salad? It’s big. It’s a salad.”','“Coffee is fresh. It was fresh this morning. Morning is a concept.”','“Everybody comes here to talk about nothing. You don’t talk. Perfect customer.”'])];};
/* ---- Dunmore Paper Company ---- */
{const I=bizRoom(TVE_IN.dunmore,16,12,0xd8d6cc,0x5a5e66),g=I.bg;bizCounter(I,0,2,3.6,0xb8b4aa);
 for(const [x,z] of [[-5.4,-.6],[-3.2,-.6],[-5.4,2.6],[-3.2,2.6],[3.2,-.6],[5.4,-.6],[3.2,2.6]])tveDesk(I,x,z);
 /* the regional manager's office: glass on two sides, a desk, the mug */
 box(6,2.6,.08,M(0xcfe4ea,{transparent:true,opacity:.3,roughness:.1}),I.X(3.4),1.3,I.Z(-3.2),g,false);addCol(I.X(.4),I.X(6.4),I.Z(-3.25),I.Z(-3.15),2.6);
 box(2,.78,.9,TVF.wood,I.X(4.8),.39,I.Z(-4.8),g);addCol(I.X(3.8),I.X(5.8),I.Z(-5.25),I.Z(-4.35),.8);
 cyl(.07,.07,.13,M(0xf4f4f0),I.X(4.3),.85,I.Z(-4.6),g,12);{const t=signTex('WORLD’S OKAYEST BOSS','#f4f4f0','#1a1a1a',512,128,'900 52px Impact, Arial');const m=mesh(new THREE.PlaneGeometry(.13,.035),new THREE.MeshStandardMaterial({map:t}),I.X(4.3),.86,I.Z(-4.6)+.072,g,false);}
 /* the stapler in gelatin, on the desk by the window */
 box(.42,.2,.22,M(0xf2c230,{transparent:true,opacity:.6,roughness:.1}),I.X(-3.2),.88,I.Z(-.6),g,false);box(.3,.08,.08,TVF.dark,I.X(-3.2),.86,I.Z(-.6),g,false);
 cyl(.25,.2,.4,M(0xb85a3a),I.X(-7),.2,I.Z(-5),g,10);sph(.4,M(0xb8a860,{roughness:.9}),I.X(-7),.65,I.Z(-5),g,8,6);
 cyl(.18,.18,1.1,M(0xe8f4f8),I.X(-7.2),.55,I.Z(1),g,10);cyl(.16,.16,.45,M(0x9ad0f0,{transparent:true,opacity:.6}),I.X(-7.2),1.33,I.Z(1),g,10);
 wallSign(I,'PAPER IS NOT DEAD · IT IS RESTING','#f4f4f0','#1a1a1a',-3,-5.85,5,2.5);mergeStatic(g);}
const TVE_MITCH=bizOwner('tv_mitch','Mitch','Mitch · Regional Manager, Dunmore Paper',{skin:0xf0d0b0,shirt:0xe8eef4,jacket:0x2a2e36,pants:0x2a2e36,hair:0x3a2a1e},TVE_IN.dunmore,0,1.3,Math.PI);
TVE_MITCH.menu=()=>{const o=[];
 o.push(bizBuy('A ream of paper',3,'Mitch',()=>toast('<em>500 sheets.</em>You don’t need paper. Mitch made the sale anyway and rang a little bell for himself.')));
 o.push(['Ask for a job',()=>setTimeout(()=>showDlg('Mitch','You’re hired. Wait. Corporate says no animals. I’m going to fight this. I’m not going to fight this. You’re a temp.',[]),60)]);
 o.push(['Look at the stapler',()=>setTimeout(()=>showDlg('Mitch','It’s in gelatin. Nobody will say who did it. Everybody keeps looking at the same desk.',[]),60)]);
 o.push(['Ask about the mug',()=>setTimeout(()=>showDlg('Mitch','I bought it for myself. Somebody has to.',[]),60)]);
 o.push(['Rob the office',()=>robStore('tv_dunmore',TVE_MITCH)]);
 return [o,pick(['“I’m not just a boss. I’m a friend who signs your paycheque. Sometimes.”','“Paper is going to make a comeback. I can feel it.”','“That’s what — no. I won’t. Not in front of the goose.”','“Conference room in five minutes. We don’t have a conference room. Meet by the plant.”'])];};
/* ---- Cloud 8½ ---- */
{const I=bizRoom(TVE_IN.cloud,18,14,0xe8eef4,0xd8d8d0),g=I.bg;const cols=[0xc0392b,0x2c5fa8,0x2a8a5a,0xf2c230,0x7a2a8a,0xe67e22];
 for(const x of [-6,-2,2,6])for(const z of [-4.5,-1.5]){box(.6,1.9,2.4,TVF.shelf,I.X(x),.95,I.Z(z),g);addCol(I.X(x)-.3,I.X(x)+.3,I.Z(z)-1.2,I.Z(z)+1.2,1.9);for(let k=0;k<12;k++)for(const s of [-1,1])box(.18,.3,.18,M(pick(cols)),I.X(x+s*.32),.45+Math.floor(k/4)*.55,I.Z(z-1+(k%4)*.65),g);}
 for(const x of [-5,-1.5])bizCounter(I,x,3.4,2.2,0x3a7ad0);wallSign(I,'CLOUD 8½ · ALMOST HEAVEN','#3a7ad0','#ffffff',0,-6.85,6,3);wallSign(I,'AISLE 7 IS CLOSED','#f2c230','#1a1a1a',6.5,-6.85,2.6,2.2);
 for(let i=0;i<3;i++){const x=4+i*1.1;box(.7,.04,1,TVF.chrome,I.X(x),.6,I.Z(4.6),g);for(const s of [-.3,.3])box(.04,.5,.04,TVF.chrome,I.X(x+s),.3,I.Z(4.2),g);}
 mergeStatic(g);}
const TVE_DOUG=bizOwner('tv_doug','Doug','Doug · Store Manager, Cloud 8½',{skin:0xe8c8a8,shirt:0x3a7ad0,pants:0x4a4a3a,hair:0xb89a6a,glasses:0x333333},TVE_IN.cloud,-3.2,4.1,Math.PI);
TVE_DOUG.menu=()=>{const o=[];
 o.push(bizBuy('Mystery clearance item',1,'Doug',()=>{const k=pick(['chips','cereal','wafers','juice','hotsauce','donuts']);spawnFood(k,'Clearance item (marked down four times)');}));
 o.push(bizBuy('A rotisserie chicken',6,'Doug',()=>toast('<em>No.</em>Doug looked at the chicken, then at you, then put the chicken back. “I’m not doing that. Not to you.”')));
 o.push(['Ask about the name',()=>setTimeout(()=>showDlg('Doug','Cloud 9 was taken. Cloud 8 tested badly. Here we are. Almost heaven.',[]),60)]);
 o.push(['Ask for a job',()=>setTimeout(()=>showDlg('Doug','We’d love to have you. Here’s your vest. … It doesn’t go on. Nothing goes on. Okay. You can be a greeter. Don’t greet anyone.',[]),60)]);
 o.push(['Rob the store',()=>robStore('tv_cloud',TVE_DOUG)]);
 return [o,pick(['“Attention shoppers. That was me. I’m the attention.”','“We price-match. Nobody has ever asked. Please don’t ask.”','“Aisle 7 is closed. Aisle 7 is always closed. Don’t go in aisle 7.”','“Corporate sent a memo. It’s about you. It just says ‘the goose.’”'])];};
/* ---- outdoors: Dale at Shrewd Farms, the Dean at Greendell ---- */
const TVE_DALE=bizOwner('tv_dale','Dale','Dale Shrewd · Assistant to the Farm Owner',{skin:0xf0d0b0,shirt:0xc8b060,pants:0x4a3a2a,hair:0x6a4a2a,glasses:0x333333},null,160.2,201.5,-Math.PI/2);
TVE_DALE.menu=()=>{const o=[],S=SAVE.tve||(SAVE.tve={});
 o.push(bizBuy('A bag of beets',2,'Dale',()=>spawnFood('apple','A beet. Dale says it is the perfect food. It is a beet.')));
 o.push(bizBuy('A night at the B&B',9,'Dale',()=>{buff('rested',240,true);toast('<em>Shrewd Farms B&B.</em>Your room had a mattress of hay and a fire extinguisher pointed at the bed. Dale read you the rules. Breakfast was beets. You slept, technically.');}));
 o.push(['Ask for the agrotourism tour',()=>setTimeout(()=>showDlg('Dale','Station one: beets. Station two: also beets. Station three is the irrigation room, which is not a room. The tour is over. You may leave a review. Leave a good review.',[]),60)]);
 o.push(['Ask what his job is',()=>setTimeout(()=>showDlg('Dale','Assistant to the Farm Owner. Not Assistant Farm Owner. There is a difference and it matters to me.',[]),60)]);
 return [o,pick(['“Fact: geese are the most dangerous animal on this farm. I have prepared for you.”','“Bears eat beets. I have no bears. That is not an accident.”','“The B&B is rated two stars. One of them is mine.”'])];};
const TVE_DEAN=bizOwner('tv_dean','Dean Fennimore','Dean Fennimore · Greendell Community College',{skin:0xf0d0b0,shirt:0xe8d0e0,jacket:0x5a2a5a,pants:0x2a2a3a,hair:0x8a8a8a,hairStyle:'bald',glasses:0x333333},null,-24.4,-274,0);
TVE_DEAN.menu=()=>{const o=[],S=SAVE.tve||(SAVE.tve={});
 o.push(bizBuy(S.enrolled?'Re-enroll (you never left)':'Enroll',5,'The Dean',()=>{S.enrolled=1;persist();buff('enrolled',600,true);toast('<em>You’re a Greendellian.</em>Major: undeclared. Mascot: a paper bag with a face on it. You were already accepted. Everyone is.');}));
 o.push(['Ask about the paint on the walls',()=>setTimeout(()=>showDlg('Dean Fennimore','What paint? There was no paintball game. There will be no paintball game. Please stop asking about the paintball game.',[]),60)]);
 o.push(['Ask about the founder',()=>setTimeout(()=>showDlg('Dean Fennimore','A visionary. He founded the college to avoid a tax, and then forgot about it for thirty years. The statue is life-sized. He was very short.',[]),60)]);
 return [o,pick(['“Welcome, Greendellians! And geese. Greendgeese. No. I’ll workshop it.”','“We are a community. And a college. Some days more one than the other.”','“Our accreditation is pending. It has been pending since 1974.”'])];};
/* residents go to the diners for lunch and to the big box for errands */
for(const I of Object.values(TVE_IN)){const dx=I.out.x-I.door.x,dz=I.out.z-I.door.z,l=Math.hypot(dx,dz)||1;
 TWNP[I.id]={id:I.id,name:I.name,I,door:{x:I.door.x,z:I.door.z},out:{x:I.out.x,z:I.out.z},front:{x:I.out.x+dx/l*1.6,z:I.out.z+dz/l*1.6},hours:I.hours};}
TWN_EAT.push('tv_duke','tv_monty','tv_bert');TWN_SHOP.push('tv_cloud');TWN_OUT.push('tv_monty');
Object.assign(TWN_JOB,{tv_duke:'pours coffee at',tv_bert:'flips burgers at',tv_monty:'wipes counters at',tv_dunmore:'sells paper at',tv_cloud:'stocks shelves at'});
{let n=0;for(const r of TWN)if(r.arch==='worker'&&r.job&&/office|market/.test(r.job)&&n<3){r.job=['tv_dunmore','tv_cloud','tv_cloud'][n++];r.planDay=-1;}}

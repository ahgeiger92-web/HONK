/* ---------- Westhaven's landmarks (12-12) ----------
   Things you can see from far off and steer by, and the stories that go with them:
   the water tower (climb it: T at the gate), the dam's gatehouse with its lit sign, lamps along the walkway, a painted
   spillway and an overlook with coin binoculars that work; St. Brendan's bells chiming the hour (in tune);
   the motel's roadside neon, half dead, buzzing; the Mayor's Oak in the Linden Court cul-de-sac with a tire swing;
   and an RV, half sunk in Lake Westhaven, that has been there since 1997.
   Shared helpers live here too: LMSPOT (T-spots with a prompt and an action), lmTex (canvas textures repainted when
   their web font arrives), lmClear (takes the scenery trees out of a footprint), lmPlaque, LMICONS (map icons). */
const LMSPOT=[],LMICONS=[],LMTX=[],LMFAM=new Set();
function lmTex(W,H,draw,fams){const t=ctex(W,H,draw,false);for(const f of fams||[]){LMFAM.add(f);LMTX.push({t,draw,w:W,h:H,fam:f});}return t;}
function lmFontsLoad(){if(!document.fonts||!document.fonts.load)return;for(const fam of LMFAM)document.fonts.load(`40px "${fam}"`).then(()=>{for(const r of LMTX){if(r.fam!==fam)continue;const cv=r.t.image,g=cv.getContext('2d'),K=cv.width/r.w;g.setTransform(K,0,0,K,0,0);g.clearRect(0,0,r.w,r.h);r.draw(g,r.w,r.h);r.t.needsUpdate=true;}}).catch(()=>{});}
const lmNight=()=>clamp(bulbM.emissiveIntensity/3,0,1);
const lmNear=(x,z,r)=>Math.hypot(goose.pos.x-x,goose.pos.z-z)<r;
/* take scenery trees (instanced and whole) out of a rectangle, colliders and all */
function lmClear(x0,x1,z0,z1){const Z=new THREE.Matrix4().makeScale(1e-4,1e-4,1e-4);
 for(const t of ITREES){if(t.state!=='up'||t.x<x0||t.x>x1||t.z<z0||t.z>z1)continue;for(const h of t.h){const im=h.d&&h.d.im;if(!im)continue;const m=new THREE.Matrix4();im.getMatrixAt(h.i,m);Z.setPosition(new THREE.Vector3().setFromMatrixPosition(m));im.setMatrixAt(h.i,Z);im.instanceMatrix.needsUpdate=true;}if(t.c)t.c.h=0;t.state='gone';}
 for(const t of TREES){if(t.state!=='up'||t.x<x0||t.x>x1||t.z<z0||t.z>z1)continue;t.g.visible=false;if(t.c)t.c.h=0;t.state='gone';for(let i=PLAT.length-1;i>=0;i--)if(PLAT[i].tree===t.c)PLAT.splice(i,1);}}
/* a small cast plaque on a post, readable with T */
function lmPlaque(p,x,z,ry,title,text,o={}){const g=new THREE.Group();g.position.set(x,groundY(x,z),z);g.rotation.y=ry;p.add(g);const pm=M(0x2a2d30,{metalness:.5,roughness:.5});
 if(!o.wall){cyl(.05,.06,1.05,pm,0,.52,0,g,8);}const pt=lmTex(256,180,(c,w,h)=>{c.fillStyle='#3a3226';c.fillRect(0,0,w,h);c.strokeStyle='#c9a24c';c.lineWidth=8;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#e9d9a8';c.textAlign='center';
  c.font='700 22px "Cinzel", Georgia, serif';c.fillText(title.toUpperCase().slice(0,22),w/2,44);c.font='14px Georgia, serif';const words=(o.short||text).split(' ');let ln='',y=78;for(const wd of words){if(c.measureText(ln+wd).width>w-40){c.fillText(ln,w/2,y);ln='';y+=20;if(y>h-20)break;}ln+=wd+' ';}if(y<=h-20)c.fillText(ln,w/2,y);},['Cinzel']);
 const pl=mesh(new THREE.PlaneGeometry(.5,.35),new THREE.MeshStandardMaterial({map:pt,roughness:.4,metalness:.5}),0,o.wall?0:1.12,o.wall?0:.03,g,false);if(!o.wall)pl.rotation.x=-.5;
 if(!o.wall){const c=addCol(x-.08,x+.08,z-.08,z+.08,1.1);c.noStand=true;}
 LMSPOT.push({x,z,r:o.r||1.8,p:'Read the plaque',act:()=>showDlg(title,text,[['Okay',()=>{}]])});return g;}
/* T-spots: one wrap of the life prompt and the T key for all of them */
function lmSpot(){if(INSIDE||G.prison||DRV.car)return null;let b=null,bd=1e9;for(const s of LMSPOT){if(s.ok&&!s.ok())continue;const d=Math.hypot(goose.pos.x-s.x,goose.pos.z-s.z);if(d<s.r&&d<bd&&(s.y===undefined||Math.abs(goose.pos.y-s.y)<2.5)){bd=d;b=s;}}return b;}
{const _lt=lifeTalk;lifeTalk=function(){const s=lmSpot();if(s&&!npcFacing(2.2)){s.act();return true;}return _lt.apply(this,arguments);};
 const _lp=lifePrompt;lifePrompt=function(){const r=_lp.apply(this,arguments);if(r)return r;const s=lmSpot();if(!s||npcFacing(2.2))return null;return '<span class="kbd">T</span> '+(typeof s.p==='function'?s.p():s.p);};}
{const _b=mapIconsBuild;mapIconsBuild=function(){const f=!MAPICONS.length;_b();if(f)for(const e of LMICONS)MAPICONS.push(e);};}
function lmFade(fn){if(G.cut>0)return;G.cut=.7;const f=$('fade');f.style.opacity=1;setTimeout(()=>{fn();f.style.opacity=0;},300);}

/* =============================== the water tower ===============================
   Between the community center and the mall lot, up the 90 from downtown. Pale blue, WESTHAVEN on two sides, a catwalk
   you can stand on (T at the gate to climb, T by the ladder to climb down; or just jump, you are a bird). */
const WTOWER={x:100,z:-141,deck:22.6};
{const X=WTOWER.x,Z=WTOWER.z,g=new THREE.Group();scene.add(g);lmClear(X-8,X+8,Z-9,Z+9);occupy(X-7,X+7,Z-7,Z+7);
 const steel=M(0x9cbfd4,{roughness:.55,metalness:.35}),dk=M(0x5d7f94,{roughness:.6,metalness:.4}),rail=M(0x4f6a7a,{metalness:.5,roughness:.5});
 const up=new THREE.Vector3(0,1,0);const rod=(a,b,r,m)=>{const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length();const c=mesh(new THREE.CylinderGeometry(r,r,L,8),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,g);c.quaternion.setFromUnitVectors(up,d.normalize());return c;};
 const legs=[[1,1],[1,-1],[-1,1],[-1,-1]].map(([sx,sz])=>[[X+sx*3.4,0,Z+sz*3.4],[X+sx*2.5,22.2,Z+sz*2.5]]);
 for(const [a,b] of legs){rod(a,b,.32,steel);box(.9,.4,.9,M(0xb8b2a4,{roughness:.9}),a[0],.2,a[2],g);addCol(a[0]-.35,a[0]+.35,a[2]-.35,a[2]+.35,4).noStand=true;}
 const at=(l,t)=>[l[0][0]+(l[1][0]-l[0][0])*t,l[0][1]+(l[1][1]-l[0][1])*t,l[0][2]+(l[1][2]-l[0][2])*t];
 for(const [t0,t1] of [[.04,.36],[.36,.68],[.68,.97]]){for(const [i,j] of [[0,1],[1,3],[3,2],[2,0]]){rod(at(legs[i],t0),at(legs[j],t1),.07,dk);rod(at(legs[j],t0),at(legs[i],t1),.07,dk);rod(at(legs[i],t1),at(legs[j],t1),.09,steel);}}
 cyl(.55,.55,22.4,dk,X,11.2,Z,g,10);
 /* the tank: a drum with WESTHAVEN on two sides, a rounded bottom, a cone roof and a finial */
 const tt=lmTex(2048,384,(c,w,h)=>{c.fillStyle='#a9cbe0';c.fillRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<w;i+=128)c.fillRect(i,0,3,h);c.fillStyle='#8fb3c8';c.fillRect(0,h-26,w,26);c.fillRect(0,0,w,14);
  c.fillStyle='#1d3557';c.textAlign='center';c.textBaseline='middle';c.font='800 170px "Archivo Black", Impact, Arial';for(const cx of [w*.25,w*.75])c.fillText('WESTHAVEN',cx,h*.5);
  c.globalCompositeOperation='multiply';for(let i=0;i<220;i++){c.fillStyle=`rgba(120,110,90,${Math.random()*.18})`;const x=Math.random()*w;c.fillRect(x,h*.15+Math.random()*h*.7,2+Math.random()*4,10+Math.random()*60);}c.globalCompositeOperation='source-over';},['Archivo Black']);
 const tm=new THREE.MeshStandardMaterial({map:tt,roughness:.5,metalness:.25});const tank=mesh(new THREE.CylinderGeometry(5,5,6,40,1,true),tm,X,25.6,Z,g);tank.rotation.y=Math.PI/2;
 const bot=mesh(new THREE.SphereGeometry(5,32,12,0,Math.PI*2,Math.PI/2,Math.PI/2),steel,X,22.6,Z,g);bot.scale.y=.35;
 cone(5.35,2.6,steel,X,29.9,Z,g,40);mesh(new THREE.TorusGeometry(5.05,.12,6,40),dk,X,28.6,Z,g).rotation.x=Math.PI/2;
 cyl(.08,.08,1.4,dk,X,31.8,Z,g,6);const beacon=sph(.22,new THREE.MeshStandardMaterial({color:col(0xff2a1a),emissive:col(0xff2a1a),emissiveIntensity:0,roughness:.3}),X,32.6,Z,g,10,8);WTOWER.beacon=beacon;
 /* the catwalk: a grated ring, posts and two rails, and the ladder up the north-east leg */
 const grate=new THREE.MeshStandardMaterial({color:col(0x5d6a72),roughness:.7,metalness:.4,side:THREE.DoubleSide});const ring=mesh(new THREE.RingGeometry(4.9,6.3,40),grate,X,WTOWER.deck,Z,g);ring.rotation.x=-Math.PI/2;
 for(let i=0;i<28;i++){const a=i/28*Math.PI*2;cyl(.04,.04,1.05,rail,X+Math.cos(a)*6.2,WTOWER.deck+.52,Z+Math.sin(a)*6.2,g,5);}
 for(const y of [.55,1.05]){const t=mesh(new THREE.TorusGeometry(6.2,.035,5,48),rail,X,WTOWER.deck+y,Z,g);t.rotation.x=Math.PI/2;}
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2+.2;rod([X+Math.cos(a)*6.2,WTOWER.deck-.05,Z+Math.sin(a)*6.2],[X+Math.cos(a)*4.6,WTOWER.deck-2.2,Z+Math.sin(a)*4.6],.06,dk);}
 {const lx=X+4.1,lz=Z+4.1;for(const s of [-1,1])box(.06,WTOWER.deck+1,.06,rail,lx+s*.26,(WTOWER.deck+1)/2,lz-s*.26,g);for(let y=.4;y<WTOWER.deck+.8;y+=.38){const r=box(.74,.04,.04,rail,lx,y,lz,g);r.rotation.y=Math.PI/4;}
  for(let y=3;y<WTOWER.deck-1;y+=.9){const h=mesh(new THREE.TorusGeometry(.42,.025,4,14,Math.PI),rail,lx+.25,y,lz+.25,g);h.rotation.set(Math.PI/2,0,Math.PI/4+Math.PI);}}
 /* standable catwalk (four straight runs round the drum), and the drum itself */
 const D=WTOWER.deck;for(let i=0;i<24;i++){const a=i/24*Math.PI*2,cx=X+Math.cos(a)*5.45,cz=Z+Math.sin(a)*5.45;PLAT.push({x0:cx-.8,x1:cx+.8,z0:cz-.8,z1:cz+.8,y:D+.03});}
 for(const [a,b] of [[4.9,2.2],[2.2,4.9],[3.95,3.95]])addCol(X-a,X+a,Z-b,Z+b,31).noStand=true;
 /* a chain-link fence round the base, a locked gate, and the sign on it */
 const fm=new THREE.MeshStandardMaterial({map:ctex(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#b8bcc0';c.lineWidth=2.4;for(let i=-64;i<128;i+=10){c.beginPath();c.moveTo(i,0);c.lineTo(i+64,64);c.moveTo(i+64,0);c.lineTo(i,64);c.stroke();}}),transparent:true,alphaTest:.3,side:THREE.DoubleSide,roughness:.6,metalness:.5});
 const F=6.6,fp=M(0x9a9ea2,{metalness:.6,roughness:.4});
 for(const [x0,z0,x1,z1] of [[-F,-F,F,-F],[F,-F,F,F],[-F,F,-F,-F],[-F,F,-1.4,F],[1.4,F,F,F]]){const L=Math.hypot(x1-x0,z1-z0);const m=mesh(new THREE.PlaneGeometry(L,2.1),fm.clone(),X+(x0+x1)/2,1.05,Z+(z0+z1)/2,g,false);m.material.map=fm.map.clone();m.material.map.needsUpdate=true;m.material.map.repeat.set(L/1.2,1.75);m.rotation.y=Math.atan2(-(z1-z0),x1-x0);
  addCol(X+Math.min(x0,x1)-.06,X+Math.max(x0,x1)+.06,Z+Math.min(z0,z1)-.06,Z+Math.max(z0,z1)+.06,2.1);for(let t=0;t<=L+.01;t+=2.4)cyl(.04,.04,2.2,fp,X+x0+(x1-x0)*t/L,1.1,Z+z0+(z1-z0)*t/L,g,6);}
 {const gt=mesh(new THREE.PlaneGeometry(2.8,2.1),fm,X,1.05,Z+F,g,false);addCol(X-1.4,X+1.4,Z+F-.06,Z+F+.06,2.1);
  const st=signTex('AUTHORIZED PERSONNEL ONLY · NO CLIMBING','#f4f1ea','#b32020',1024,170,'900 64px Arial');mesh(new THREE.PlaneGeometry(1.5,.25),new THREE.MeshStandardMaterial({map:st,roughness:.6}),X,1.3,Z+F+.04,g,false);
  box(.4,.25,.12,M(0xc9a24c,{metalness:.8,roughness:.3}),X+.2,1,Z+F+.06,g);}
 lmPlaque(scene,X-2.4,Z+F+1.2,0,'The Westhaven Water Tower','Erected 1961. 150,000 gallons. Repainted 1988, 2004, and once in 1979 by persons unknown, who spelled it WESTHAVN. The town fixed it. Nobody ever found out who did it, though everyone knows it was the Kowalski boys.');
 mergeStatic(g);
 LMSPOT.push({x:X,z:Z+F+.7,r:1.8,p:'Climb the water tower',act:()=>lmFade(()=>{goose.pos.set(X+4.6,D+.1,Z+5.2);goose.vy=0;goose.speed=0;goose.h=Math.PI*.25;toast('<em>The water tower.</em>You went over the gate. The ladder was harder; you don’t have hands. You can see the whole town from here, and some of it can see you.');qev('wtower',{});})});
 LMSPOT.push({x:X+4.6,z:Z+5.2,y:D,r:1.6,p:'Climb back down',act:()=>lmFade(()=>{goose.pos.set(X,0,Z+F+1.4);goose.vy=0;goose.speed=0;goose.h=0;})});
 DET.tick.push(dt=>{beacon.material.emissiveIntensity=(Math.sin(G.t*3)>.6?2.2:0)*Math.max(.25,lmNight());});
 LMICONS.push({x:X,z:Z,ic:'🗼',name:'Westhaven Water Tower'});}

/* =============================== the dam ===============================
   A brick gatehouse on the south bank with WESTHAVEN DAM · 1938 on its roof (lit at night), globe lamps along the
   walkway, the spillway face painted in river stripes, and an overlook downstream with coin binoculars that work. */
{const g=new THREE.Group();scene.add(g);const zc=rivZ(DAMX),Z0=zc-16,Z1=zc+16,sp0=zc-6,sp1=zc+6;lmClear(-118,-106,13,22);
 const brick=new THREE.MeshStandardMaterial({map:TX.brick,color:col(0xb4705a),roughness:.9}),stone=M(0xd9d0bf,{roughness:.85}),slate=new THREE.MeshStandardMaterial({map:TX.roof,color:col(0x3d434a),roughness:.85});
 /* the gatehouse: square, brick, stone quoins, a hipped roof, an arched door with a 1938 keystone */
 {const x0=-114.2,x1=-109.6,z0=15.4,z1=19.8,cx=(x0+x1)/2,cz=(z0+z1)/2,H=4.6;const b=box(x1-x0,H,z1-z0,brick,cx,H/2,cz,g);b.material.map=TX.brick.clone();b.material.map.repeat.set(3.2,3.6);b.material.map.needsUpdate=true;
  for(const [sx,sz] of [[-1,-1],[1,-1],[-1,1],[1,1]])for(let y=.25;y<H;y+=.5)box(.28,.22,.28,stone,cx+sx*(x1-x0)/2,y,cz+sz*(z1-z0)/2,g);
  box(x1-x0+.4,.3,z1-z0+.4,stone,cx,H+.1,cz,g);const rf=mesh(new THREE.ConeGeometry(3.6,2.2,4),slate,cx,H+1.35,cz,g);rf.rotation.y=Math.PI/4;
  box(1.2,2.2,.1,M(0x2a3a2a,{roughness:.7}),cx,1.1,z0-.02,g);mesh(new THREE.CircleGeometry(.6,16,0,Math.PI),M(0x2a3a2a),cx,2.2,z0-.03,g,false).rotation.y=Math.PI;box(.3,.36,.12,stone,cx,2.86,z0-.04,g);
  for(const sx of [-1,1]){box(.8,1,.06,sharedWin,cx+sx*1.35,2.6,z0-.03,g,false);box(.06,1,.8,sharedWin,sx>0?x1+.03:x0-.03,2.6,cz,g,false);}
  addCol(x0,x1,z0,z1,H+.3);proxy(x0,x1,z0,z1,H+.3);
  /* the sign: letters on a steel frame on the roof ridge, facing the river and the road; they light at night */
  const st=lmTex(1024,220,(c,w,h)=>{c.clearRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';c.font='400 120px "Alfa Slab One", Impact, Arial';c.lineWidth=10;c.strokeStyle='#2a1a10';c.strokeText('WESTHAVEN DAM',w/2,h*.4);c.fillStyle='#fff3c8';c.fillText('WESTHAVEN DAM',w/2,h*.4);c.font='400 64px "Alfa Slab One", Impact, Arial';c.strokeText('· 1938 ·',w/2,h*.83);c.fillText('· 1938 ·',w/2,h*.83);},['Alfa Slab One']);
  const sm=new THREE.MeshStandardMaterial({map:st,alphaTest:.35,roughness:.5,emissive:col(0xffe8a0),emissiveMap:st,emissiveIntensity:0,side:THREE.DoubleSide});windowMats.push(sm);
  const sg=mesh(new THREE.PlaneGeometry(7,1.5),sm,cx,H+3.1,cz-.4,g,false);sg.rotation.y=Math.PI;const stl=M(0x3a3e44,{metalness:.6,roughness:.4});for(const s of [-3,-1,1,3])box(.08,1.6,.08,stl,cx+s,H+2.1,cz-.35,g);box(7,.08,.08,stl,cx,H+2.35,cz-.35,g);}
 /* globe lamps along the walkway, on both rails, every 8 m */
 {const pm=M(0x23332b,{metalness:.5,roughness:.5});for(let z=Z0+3;z<Z1-1;z+=8)for(const sx of [-1,1]){const x=DAMX+sx*1.75;cyl(.05,.07,2.2,pm,x,1.2,z,g,8);cyl(.12,.09,.1,pm,x,2.32,z,g,8);const b=sph(.18,bulbM,x,2.5,z,scene,10,8);}}
 /* the spillway face, painted: blue and white stripes, a row of fish swimming the wrong way (upstream) */
 {const pt=lmTex(1024,128,(c,w,h)=>{for(let i=0;i<16;i++){c.fillStyle=i%2?'#f2f0e8':'#2e6f9e';c.fillRect(i*w/16,0,w/16+1,h);}c.fillStyle='#e8a33a';for(let i=0;i<9;i++){const x=60+i*110,y=h*.5;c.beginPath();c.ellipse(x,y,26,12,0,0,7);c.fill();c.beginPath();c.moveTo(x+22,y);c.lineTo(x+40,y-12);c.lineTo(x+40,y+12);c.fill();}});
  const m=mesh(new THREE.PlaneGeometry(sp1-sp0,1),new THREE.MeshStandardMaterial({map:pt,roughness:.8,polygonOffset:true,polygonOffsetFactor:-2}),DAMX+1.52,-.45,(sp0+sp1)/2,g,false);m.rotation.y=Math.PI/2;
  for(const [za,zb] of [[Z0,sp0],[sp1,Z1]]){const m2=mesh(new THREE.PlaneGeometry(zb-za,.5),new THREE.MeshStandardMaterial({color:col(0x2e6f9e),roughness:.8,polygonOffset:true,polygonOffsetFactor:-2}),DAMX+1.52,-.2,(za+zb)/2,g,false);m2.rotation.y=Math.PI/2;}}
 /* the overlook: a timber deck over the bank below the dam, a rail, a plaque, the binoculars */
 {const x0=-101.4,x1=-96.4,z0=7.4,z1=10.8,wood=M(0x8a6a48,{roughness:.85});box(x1-x0,.16,z1-z0,wood,(x0+x1)/2,.2,(z0+z1)/2,g);for(const [x,z] of [[x0+.2,z0+.2],[x1-.2,z0+.2]])cyl(.12,.12,2.4,wood,x,-.9,z,g,8);
  PLAT.push({x0,x1,z0,z1,y:.28});const rl=M(0x23332b,{metalness:.5,roughness:.5});
  for(const [a,b] of [[[x0,z0],[x1,z0]],[[x0,z0],[x0,z1-1.2]],[[x1,z0],[x1,z1-1.2]]]){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),ry=Math.atan2(-(b[1]-a[1]),b[0]-a[0]);for(const y of [.75,1.25]){const r=box(L,.05,.05,rl,(a[0]+b[0])/2,y,(a[1]+b[1])/2,g);r.rotation.y=ry;}
   for(let t=0;t<=L;t+=1.25)box(.06,1.05,.06,rl,a[0]+(b[0]-a[0])*t/L,.8,a[1]+(b[1]-a[1])*t/L,g);addCol(Math.min(a[0],b[0])-.05,Math.max(a[0],b[0])+.05,Math.min(a[1],b[1])-.05,Math.max(a[1],b[1])+.05,1.3);}
  /* the binoculars: a pedestal and the big two-barrelled head, pointed at the spillway */
  const bx=-98.9,bz=8.15,bm=M(0x2f6b49,{metalness:.5,roughness:.45}),hd=new THREE.Group();hd.position.set(bx,1.25,bz);hd.rotation.y=Math.atan2(DAMX-bx,zc-bz)+Math.PI;g.add(hd);
  cyl(.1,.16,1.05,bm,bx,.8,bz,g,10);cyl(.24,.24,.06,bm,bx,.3,bz,g,12);box(.5,.34,.34,bm,0,0,0,hd);for(const s of [-1,1]){const t=cyl(.09,.11,.42,bm,s*.13,.04,.26,hd,10);t.rotation.x=Math.PI/2;cyl(.08,.08,.02,M(0x111111),s*.13,.04,.47,hd,10).rotation.x=Math.PI/2;}
  box(.3,.12,.02,M(0xc9a24c,{metalness:.8}),0,.06,-.18,hd);addCol(bx-.2,bx+.2,bz-.2,bz+.2,1.4).noStand=true;
  LMSPOT.push({x:bx,z:bz+.9,r:1.4,p:()=>LMSCOPE.on?'Stop looking':'Look through the binoculars ($1)',act:()=>{if(LMSCOPE.on){lmScopeOff();return;}if(!spendCash(1,'the binoculars')){toast('<em>$1.</em>It used to be a quarter. You don’t have a dollar either.');return;}lmScopeOn(bx,1.55,bz-.2,Math.atan2(DAMX-bx,zc-bz));}});
  lmPlaque(scene,x0+.6,z1+.4,Math.PI,'Westhaven Dam','Built 1938 by the Works Progress Administration and 140 men from three counties. 31 feet of concrete and optimism. It made the mill pond, the mill, and, by 1952, the reason the mill closed. It has never failed. Please do not jump off it. Please do not ask the man fishing below it whether he has caught anything.');}
 mergeStatic(g);LMICONS.push({x:-112,z:17.6,ic:'🏞️',name:'Westhaven Dam (1938)'});LMICONS.push({x:-98.9,z:9,ic:'🔭',name:'Dam overlook · coin binoculars'});}

/* the binoculars' view: the camera sits in the eyepieces, the mouse looks around, a round mask on the screen */
const LMSCOPE={on:false,x:0,y:0,z:0,el:null,gp:null,t:0};
function lmScopeOn(x,y,z,yaw){if(!LMSCOPE.el){const e=document.createElement('div');e.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:40;display:none;background:radial-gradient(circle at 50% 50%,transparent 0 31%,rgba(0,0,0,.6) 32.5%,#000 34%)';
  e.innerHTML='<div style="position:absolute;left:0;right:0;bottom:6%;text-align:center;color:#f3ecd8;font:600 14px Inter,Arial;text-shadow:0 1px 3px #000">Mouse to look · T to stop</div>';document.body.appendChild(e);LMSCOPE.el=e;}
 Object.assign(LMSCOPE,{on:true,x,y,z,gp:goose.pos.clone(),t:0});goose.h=yaw;cam.yaw=0;cam.pitch=.05;LMSCOPE.el.style.display='block';}
function lmScopeOff(){LMSCOPE.on=false;if(LMSCOPE.el)LMSCOPE.el.style.display='none';}
{const _cu=camUpdate;camUpdate=function(dt){_cu.apply(this,arguments);if(!LMSCOPE.on)return;LMSCOPE.t+=dt;
  if(INSIDE||G.prison||DRV.car||goose.pos.distanceTo(LMSCOPE.gp)>.8||LMSCOPE.t>40){lmScopeOff();if(LMSCOPE.t>40)toast('<em>Click.</em>The shutter comes down. That was a dollar’s worth of dam.');return;}
  const A=goose.h+cam.yaw,p=clamp(cam.pitch-.05,-.5,.6)*.7;camera.position.set(LMSCOPE.x,LMSCOPE.y,LMSCOPE.z);camera.lookAt(LMSCOPE.x+Math.sin(A)*Math.cos(p)*10,LMSCOPE.y-Math.sin(p)*10,LMSCOPE.z+Math.cos(A)*Math.cos(p)*10);
  if(Math.abs(camera.fov-13)>.01){camera.fov=13;camera.updateProjectionMatrix();}};}

/* =============================== St. Brendan's bells ===============================
   On the hour from 7 AM to 10 PM: a four-bell call (in tune: a major pentachord, bell partials at true ratios),
   then the hour struck on the big bell. The rope still swings the bell; this just keeps time. */
const LMBELL={q:[],last:-1,t:0,p:{x:-158.5,z:26.5}};
function lmBellTone(f,vol){const d=Math.hypot(goose.pos.x-LMBELL.p.x,goose.pos.z-LMBELL.p.z),v=vol*(INSIDE?.25:1)/(1+d/55);if(v<.004)return;
 for(const [r,a,len] of [[.5,.55,4.2],[1,1,3.4],[1.2,.32,2.6],[1.5,.4,2.4],[2,.5,2.2],[2.5,.18,1.6],[3,.12,1.3]])sTone(null,f*r,f*r,len,'sine',v*a);}
DET.tick.push(dt=>{if(G.prison)return;const h=Math.floor(G.time),fr=G.time-h;
 if(h!==LMBELL.last){const fresh=LMBELL.last>=0&&fr<.08;LMBELL.last=h;if(fresh&&h>=7&&h<=22&&!(dow()===0&&h>=8&&h<=11)){const q=[];[392,329.63,293.66,261.63].forEach((f,i)=>q.push([i*.9,f,.05]));const n=h%12||12;for(let i=0;i<n;i++)q.push([4.6+i*2.3,196,.09]);LMBELL.q=q;LMBELL.t=0;}}
 if(!LMBELL.q.length)return;LMBELL.t+=dt;while(LMBELL.q.length&&LMBELL.q[0][0]<=LMBELL.t){const [,f,v]=LMBELL.q.shift();lmBellTone(f,v);if(f===196)G.bellSwing=Math.max(G.bellSwing||0,.2);}});

/* =============================== the motel's neon ===============================
   A roadside sign on a steel pole at the Westhaven Inn: WESTHAVEN INN in green tube (the last N has been out since
   1994, so it says WESTHAVEN IN), NO VACANCY in red (the NO can't make up its mind), an arrow of chasing bulbs, half of
   them dead. It buzzes at night. */
const LMNEON={L:[],no:[],bulbs:[],x:146.2,z:-92.6};
function lmNeonTex(ch,colr){return lmTex(96,128,(c,w,h)=>{c.clearRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';c.font='400 104px "Righteous", Impact, Arial';c.lineJoin='round';c.shadowColor=colr;
 for(const [bl,lw,a] of [[22,9,.5],[10,5,.9]]){c.shadowBlur=bl;c.globalAlpha=a;c.strokeStyle=colr;c.lineWidth=lw;c.strokeText(ch,w/2,h/2+4);}c.globalAlpha=1;c.shadowBlur=4;c.strokeStyle='#ffffff';c.lineWidth=2;c.strokeText(ch,w/2,h/2+4);},['Righteous']);}
{const X=LMNEON.x,Z=LMNEON.z,g=new THREE.Group();g.position.set(X,0,Z);scene.add(g);const stl=M(0x3a3e44,{metalness:.6,roughness:.4}),pnl=M(0x1d2e3a,{roughness:.6}),cream=M(0xf0e6cc,{roughness:.6});
 cyl(.22,.26,9.6,stl,0,4.8,0,g,10);addCol(X-.3,X+.3,Z-.3,Z+.3,9.6).noStand=true;
 /* the board hangs off the pole toward the lot, double-faced, edged in cream, the letters on both faces */
 const BW=6.6,BH=2.1,bx=-BW/2+.2;box(BW,BH,.4,pnl,bx,8.2,0,g);box(BW+.2,.16,.5,cream,bx,8.2+BH/2+.05,0,g);box(BW+.2,.16,.5,cream,bx,8.2-BH/2-.05,0,g);
 const word='WESTHAVEN INN',dead=new Set([12]);[...word].forEach((ch,i)=>{if(ch===' ')return;const t=lmNeonTex(ch,'#7dffb0'),x=bx-BW/2+.45+i*.48;
  for(const s of [-1,1]){const m=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false});const p=mesh(new THREE.PlaneGeometry(.52,.7),m,s>0?x:-x+2*bx,8.45,s*.21,g,false);p.rotation.y=s>0?0:Math.PI;p.renderOrder=2;LMNEON.L.push({m,dead:dead.has(i),i});}});
 /* NO VACANCY on a smaller box under it */
 box(3.6,.9,.34,pnl,-2.2,6.55,0,g);['N','O',' ','V','A','C','A','N','C','Y'].forEach((ch,i)=>{if(ch===' ')return;const t=lmNeonTex(ch,'#ff3355'),x=-3.75+i*.34;for(const s of [-1,1]){const m=new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false});const p=mesh(new THREE.PlaneGeometry(.36,.5),m,s>0?x:-x-4.4,6.55,s*.18,g,false);p.rotation.y=s>0?0:Math.PI;p.renderOrder=2;(i<2?LMNEON.no:LMNEON.L).push(i<2?m:{m,dead:false,i:20+i});}});
 /* the arrow: a row of bulbs pointing down at the lot entrance, chasing (the ones that still work) */
 const bg=new THREE.SphereGeometry(.07,8,6);for(let i=0;i<14;i++){const t=i/13,x=-.6-t*2.2,y=7-t*1.6+(i>10?(i-10)*.18:0);for(const s of [-1,1]){const m=new THREE.MeshBasicMaterial({color:0xffe3a0,toneMapped:false});const b=mesh(bg,m,x,y-1.2,s*.12,g,false);LMNEON.bulbs.push({m,i,dead:hrand(i,s,7)<.45});}}
 box(2.6,.14,.14,stl,-1.8,5.2,0,g).rotation.z=.6;
 LMICONS.push({x:X-2,z:Z,ic:'🛏️',name:'Westhaven Inn (the sign)'});}
DET.tick.push(dt=>{if(INSIDE||G.prison)return;const dx=goose.pos.x-LMNEON.x,dz=goose.pos.z-LMNEON.z;if(dx*dx+dz*dz>200*200)return;const n=lmNight(),on=.3+.7*n,t=G.t;
 for(const l of LMNEON.L){const fl=l.i===5?(Math.sin(t*31)>.85||Math.sin(t*1.3)>.97?.15:1):1;l.m.opacity=l.dead?.12:on*fl;l.m.color.setScalar(l.dead?.35:1);}
 const noOn=(Math.sin(t*.7)+Math.sin(t*2.9)*.6+Math.sin(t*17)*.3)>.2;for(const m of LMNEON.no)m.opacity=noOn?on:.1;
 const k=Math.floor(t*6)%5;for(const b of LMNEON.bulbs){b.m.color.setScalar(b.dead?.15:(b.i%5===k?1.3:.55)*(.4+.6*n));}
 if(n>.5&&dx*dx+dz*dz<18*18){LMNEON.bz=(LMNEON.bz||0)-dt;if(LMNEON.bz<=0){LMNEON.bz=.55;sTone(V(LMNEON.x,6,LMNEON.z),118,121,.6,'sawtooth',.018);if(Math.random()<.08)sNoise(V(LMNEON.x,8,LMNEON.z),{len:.12,f:3000,vol:.08});}}});

/* =============================== the Mayor's Oak ===============================
   In the middle of the Linden Court cul-de-sac. Very old, very big, a tire swing, a little white fence, a plaque. */
const LMOAK={x:-126,z:97};
{const X=LMOAK.x,Z=LMOAK.z,g=new THREE.Group();scene.add(g);const bark=new THREE.MeshStandardMaterial({map:TX.bark||null,color:col(0x5a4632),roughness:1});
 const tr=cyl(.62,.95,4.4,bark,X,2.2,Z,g,12);const root=cyl(.95,1.35,.5,bark,X,.25,Z,g,12);
 const up=new THREE.Vector3(0,1,0);const limb=(a,b,r0,r1)=>{const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length();const c=mesh(new THREE.CylinderGeometry(r1,r0,L,8),bark,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,g);c.quaternion.setFromUnitVectors(up,d.normalize());};
 const B=[[4.2,3.6,.9],[5.6,3.9,2.9],[3.8,4.1,4.6],[6.4,3.4,-1.6],[4.6,4,-3.2]];
 for(const [r,y,a] of B){const ex=X+Math.cos(a)*r,ez=Z+Math.sin(a)*r;limb([X,y,Z],[ex,y+2.6,ez],.42,.2);limb([ex,y+2.6,ez],[ex+Math.cos(a+.6)*1.6,y+4.1,ez+Math.sin(a+.6)*1.6],.2,.1);}
 limb([X,4.2,Z],[X+.3,8.4,Z-.2],.55,.3);
 const leaf=[M(0x3f6a2a,{roughness:.9,flatShading:true}),M(0x4d7a32,{roughness:.9,flatShading:true}),M(0x355f26,{roughness:.9,flatShading:true})];
 for(let i=0;i<26;i++){const a=hrand(i,1,3)*6.28,r=hrand(i,2,3)*5.6,y=6.6+hrand(i,3,3)*4.2-r*.18,s=1.8+hrand(i,4,3)*1.6;const m=mesh(GEO.ico,leaf[i%3],X+Math.cos(a)*r,y,Z+Math.sin(a)*r,g);m.scale.set(s,s*.8,s);m.rotation.set(hrand(i,5,3)*3,hrand(i,6,3)*3,0);}
 addCol(X-.85,X+.85,Z-.85,Z+.85,6).noStand=true;PLAT.push({x0:X-4,x1:X+4,z0:Z-4,z1:Z+4,y:9.4});
 /* the tire swing, off the long east limb */
 {const sx=X+3.6,sz=Z+.6;const rope=cyl(.025,.025,3.7,M(0xc8b48a,{roughness:1}),sx,5.15,sz,scene,5);const tire=mesh(new THREE.TorusGeometry(.4,.14,8,18),M(0x1a1a1a,{roughness:.9}),sx,3.2,sz,scene);tire.rotation.y=.4;
  LMOAK.swing={rope,tire,sx,sz,a:0,v:0};}
 /* a white picket ring and the plaque */
 const wm=M(0xf4f2ec,{roughness:.7});for(let i=0;i<34;i++){const a=i/34*6.28;box(.07,.6,.04,wm,X+Math.cos(a)*2.6,.3,Z+Math.sin(a)*2.6,g).rotation.y=-a;}for(const y of [.22,.48]){const t=mesh(new THREE.TorusGeometry(2.6,.025,4,40),wm,X,y,Z,g);t.rotation.x=Math.PI/2;}
 lmPlaque(scene,X-1.2,Z-2.75,Math.PI,'The Mayor’s Oak','On the night of June 3, 1989, Mayor Finch drove his Buick into this tree. The tree was not hurt. The Buick was retired with honors. The Mayor was re-elected, mostly out of sympathy for the tree. It is about 240 years old and has outlived four mayors, two water towers and every attempt to pave this circle.',{r:1.6});
 mergeStatic(g);LMICONS.push({x:X,z:Z,ic:'🌳',name:'The Mayor’s Oak'});
 LMSPOT.push({x:X+3.6,z:Z+.6,r:1.3,p:'Swing on the tire swing',act:()=>{LMOAK.swing.v+=1.6;toast('<em>Whee.</em>You sit in the tire. It swings. Nobody is pushing. You honk to keep it going, which does not work, but feels like it does.');buff('zen',90,true);}});}
DET.tick.push(dt=>{const s=LMOAK.swing;if(!s||!lmNear(LMOAK.x,LMOAK.z,90))return;s.v+=(-s.a*1.6-s.v*.25)*dt;s.a+=s.v*dt;const L=3.7,ax=Math.sin(s.a)*L*.5;s.rope.position.set(s.sx+ax/2,5.15,s.sz);s.rope.rotation.z=-s.a*.5;s.tire.position.set(s.sx+ax,3.2+Math.abs(Math.sin(s.a))*.15,s.sz);});

/* =============================== the RV in the lake ===============================
   Gary Plunkett’s 1979 Winnebago, nose down in Lake Westhaven since August 1997. A sign on the shore about it. */
{const X=LAKE.x-15,Z=LAKE.z+6.5,g=new THREE.Group();g.position.set(X,wY(X,Z)-.45,Z);g.rotation.set(.24,.72,-.1);scene.add(g);
 const cream=M(0xe9e0c8,{roughness:.75}),brn=M(0x8a5a2a,{roughness:.7}),orn=M(0xd8822a,{roughness:.7}),gl=M(0x22303a,{roughness:.2,metalness:.3}),rust=M(0x7a4a2a,{roughness:1});
 box(2.5,2.7,7.2,cream,0,1.35,0,g);box(2.52,.34,7.22,brn,0,1.05,0,g);box(2.52,.16,7.22,orn,0,1.33,0,g);
 const cab=box(2.5,1.4,1.4,cream,0,.7,4.2,g);box(2.4,.7,.06,gl,0,1.1,4.92,g);box(2.5,.6,1.6,cream,0,2.45,3.8,g).rotation.x=-.3;
 for(const s of [-1,1]){for(const z of [-2.4,-.6,1.4])box(.06,.6,1.1,gl,s*1.26,1.9,z,g);}box(.06,1.7,.8,brn,1.26,1.2,.6,g);
 box(1,.45,1.1,M(0xd8d4c8),0,2.92,-1.2,g);for(let i=0;i<7;i++)box(.5,.04,.04,M(0x8a8a8a,{metalness:.6}),-.9,.4+i*.3,-3.62,g);
 cyl(.42,.42,.24,M(0x1a1a1a),0,1.6,-3.72,g,14).rotation.x=Math.PI/2;box(1.1,.32,.04,M(0xf2f2f2),0,.6,-3.62,g);
 const pt=signTex('WINNEBAGO?','#e9e0c8','#8a5a2a',512,96,'italic 900 60px Georgia, serif');const pm=mesh(new THREE.PlaneGeometry(2.2,.4),new THREE.MeshStandardMaterial({map:pt,roughness:.7}),1.27,2.3,-1,g,false);pm.rotation.y=Math.PI/2;
 for(let i=0;i<8;i++)sph(.12+hrand(i,1,9)*.12,rust,hrand(i,2,9)*2.2-1.1,.3+hrand(i,3,9)*.8,hrand(i,4,9)*6-3,g,6,5);
 g.updateMatrixWorld(true);mergeStatic(g);addCol(X-3,X+3,Z-3,Z+3,2.6).top=()=>wY(X,Z)+2.2;
 const sx=LAKE.x-15,sz=LAKE.z+LAKE.rz+1.2;PL.post(sx,sz,'PLEASE DO NOT SWIM OUT TO THE RV',3,'#f4f1ea','#7a2a12',Math.PI);
 lmPlaque(scene,sx+2.2,sz+.2,Math.PI,'The RV','In August 1997 Gary Plunkett drove his Winnebago onto Lake Westhaven to go ice fishing. It was August. Gary is fine. He lives in Calder City now and does not talk about it. The RV is still registered to him and he still gets the parking tickets.');}
LMICONS.push({x:LAKE.x-15,z:LAKE.z+6.5,ic:'🚐',name:'Gary’s RV (since 1997)'});

setTimeout(lmFontsLoad,0);

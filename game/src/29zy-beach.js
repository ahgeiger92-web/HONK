/* ---------- Westhaven Beach (12-13): the river valley just west of town, opened up (BCH in 01-world; inBch opens the terrain,
   the bounds, the walls in 02, the map and clears the trees and reeds off the north bank in 03). Sand on the north bank, down to
   the water; the swimming is the river. It is a river. The sign says so.
   Built under its own seed (withSeed) so the rest of the town builds as it did before.
   - Behind the boardwalk: The Sandbar (Dot sells hot dogs, snow cones, fries, lemonade, sunscreen, beach balls, towels),
     the restrooms (BUOYS / GULLS) and an outdoor shower (E: rinse off, hygiene up).
   - Trent the lifeguard by his tower: whistles at a goose past the buoys or one running off with somebody's towel.
   - Umbrellas, towels, chairs, coolers; sunbathers (static figures) who turn over now and then and sit up when honked at.
     Their things are OBJS (owner 'beach'): picking one up is theft (chaos once per item, Trent whistles).
   - Sandcastles by the water: walk through one and it goes flat; they are rebuilt each morning.
   - A volleyball net and a beach ball; a dock with the swan boat (a pedal boat, VEH2.swan); a buoy line; a fire pit.
   - Gulls circle. Hold food on the beach and one will, eventually, take it. ---------- */
const BEACH={people:[],castles:[],buoys:[],gulls:[],grp:null,taken:new Set(),lg:null,dot:null,gullT:20,day:-1};
function bchGH(x,z){return hillH(x,z)+rvH(x,z);}
function bchWater(x){return rivZ(x)-14.4;}
withSeed('beach',()=>{
 const bg=new THREE.Group();scene.add(bg);const dyn=new THREE.Group();scene.add(dyn);BEACH.grp=dyn;const B=BCH;
 const wd=M(0xb08a5c,{roughness:.85}),wdk=M(0x7a5a3a,{roughness:.9}),wh=M(0xf4f1ea,{roughness:.7}),rd=M(0xd8402e,{roughness:.6}),st=M(0x8a8f96,{metalness:.6,roughness:.4});
 /* the sand: a sheet that follows the ground from the back of the beach down under the water's edge, darker where it is wet */
 {const sx0=B.x0+1,sx1=B.x1+.6,NX=Math.round(sx1-sx0),NZ=56,g=new THREE.PlaneGeometry(1,1,NX,NZ);g.rotateX(-Math.PI/2);const p=g.attributes.position,uv=g.attributes.uv,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getZ(i)+.5,x=sx0+u*(sx1-sx0),zb=B.z0+1+Math.sin(x*.21)*.6,ze=rivZ(x)-11.6,z=zb+v*(ze-zb),y=bchGH(x,z)+.05;p.setX(i,x);p.setZ(i,z);p.setY(i,y);uv.setXY(i,x/4,z/4);
   const wet=ss_(bchWater(x)-6,bchWater(x)-1.5,z),edge=ss_(sx1-3,sx1,x);const k=1-wet*.28;c[i*3]=k*(1-edge*.25);c[i*3+1]=k*(1-wet*.04)*(1-edge*.1);c[i*3+2]=k*(1-wet*.02)*(1-edge*.3);}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();
  const t=ctex(256,256,(c2,w,h)=>{speckle(c2,w,h,'#ecdcb0',['#d8c494','#f6ead0','#c9b384','#b8a070','#fff6e2'],9000,2,.6);},true);
  const s=mesh(g,new THREE.MeshStandardMaterial({map:t,vertexColors:true,color:col(0xf0d498),roughness:1}),0,0,0,scene,false);s.receiveShadow=true;}
 /* the boardwalk along the back, with a step down to the sand */
 const plankT=ctex(256,64,(c,w,h)=>{c.fillStyle='#b8916a';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){c.fillStyle=y%32?'#a8825c':'#c49c74';c.fillRect(0,y,w,15);c.fillStyle='rgba(60,40,20,.5)';c.fillRect(0,y+15,w,1);}for(let i=0;i<40;i++){c.fillStyle='rgba(70,45,25,.35)';c.fillRect(Math.random()*w,Math.random()*h,2,2);}},true);
 const plank=(x0,x1,z0,z1,y,rot)=>{const geo=new THREE.BoxGeometry(x1-x0,.12,z1-z0);scaleUV(geo,(x1-x0)/4,(z1-z0)/1.2);const m=mesh(geo,new THREE.MeshStandardMaterial({map:plankT,roughness:.85}),(x0+x1)/2,y,(z0+z1)/2,bg,false);m.receiveShadow=true;return m;};
 plank(-252,B.x1+.5,-48.2,-45.4,.14);for(let x=-251;x<B.x1;x+=4)box(.14,.3,.14,wdk,x,.0,-45.3,bg,false);PLAT.push({x0:-252,x1:B.x1+.5,z0:-48.2,z1:-45.4,y:.2});
 /* the way in: the river walk ends at the town edge, a gate sign says what this is */
 {const g=new THREE.Group();g.position.set(B.x1-1.5,0,-21);g.rotation.y=Math.PI/2;bg.add(g);for(const s of [-2.6,2.6]){cyl(.14,.16,4.2,wd,s,2.1,0,g,8);}
  const t=ctex(768,256,(c,w,h)=>{c.fillStyle='#2f86c8';c.fillRect(0,0,w,h);c.fillStyle='#f4f1ea';c.fillRect(10,10,w-20,h-20);c.fillStyle='#2f86c8';c.fillRect(18,18,w-36,h-36);c.fillStyle='#ffe59a';c.textAlign='center';c.font='900 76px Righteous, Archivo Black, Arial';c.fillText('WESTHAVEN BEACH',w/2,118);
   c.fillStyle='#f4f1ea';c.font='700 34px Arial';c.fillText('IT IS A RIVER. WE ARE AWARE.',w/2,190);},false);
  mesh(new THREE.PlaneGeometry(5,1.66),new THREE.MeshStandardMaterial({map:t,roughness:.6,side:THREE.DoubleSide}),0,3.4,0,g,false);addCol(B.x1-1.8,B.x1-1.2,-23.9,-23.3,4).noStand=true;addCol(B.x1-1.8,B.x1-1.2,-18.7,-18.1,4).noStand=true;}
 /* The Sandbar: a little snack shack, striped awning, a serving window */
 {const x0=-198,x1=-188,z0=-55,z1=-49.4,cx=(x0+x1)/2;const bl=M(0x6cc0d8,{roughness:.7});box(x1-x0,3,z1-z0,bl,cx,1.5,(z0+z1)/2,bg);box(x1-x0+.6,.18,z1-z0+.9,wh,cx,3.08,(z0+z1)/2+.2,bg);
  for(const x of [x0,x1])box(.14,3,.14,wh,x,1.5,z1,bg);box(x1-x0,.14,.14,wh,cx,.07,z1+.02,bg);
  box(5.2,1.3,.05,M(0x2a2018),cx-1,1.75,z1+.03,bg,false);box(5.6,.12,.55,wh,cx-1,1.02,z1+.25,bg);/* the window and its counter */
  const aw=ctex(256,64,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?'#f4f1ea':'#e8463a';c.fillRect(i*32,0,32,h);}},false);const a=mesh(new THREE.PlaneGeometry(6,1.4),new THREE.MeshStandardMaterial({map:aw,side:THREE.DoubleSide,roughness:.8}),cx-1,2.75,z1+.6,bg,false);a.rotation.x=-.95;
  const sg=ctex(768,192,(c,w,h)=>{c.fillStyle='#f4f1ea';c.fillRect(0,0,w,h);c.fillStyle='#e8463a';c.textAlign='center';c.font='900 104px Lobster, Righteous, Arial';c.fillText('The Sandbar',w/2,128);c.fillStyle='#2f86c8';c.font='700 30px Arial';c.fillText('HOT DOGS · SNOW CONES · REGRET',w/2,176);},false);
  const sb=mesh(new THREE.PlaneGeometry(5.6,1.4),new THREE.MeshStandardMaterial({map:sg,roughness:.6}),cx,3.95,z1+.1,bg,false);box(5.8,1.5,.1,wh,cx,3.95,z1,bg);
  const mn=ctex(256,320,(c,w,h)=>{c.fillStyle='#1d2a24';c.fillRect(0,0,w,h);c.strokeStyle='#b08a5c';c.lineWidth=10;c.strokeRect(0,0,w,h);c.fillStyle='#f4f1ea';c.font='700 28px Permanent Marker, Arial';c.textAlign='left';
   ['HOT DOG ..... 3','SNOW CONE ... 2','FRIES ....... 2','LEMONADE .... 2','SUNSCREEN ... 4','BEACH BALL .. 5','TOWEL ....... 6'].forEach((l,i)=>c.fillText(l,16,48+i*38));c.fillStyle='#ffe59a';c.font='700 20px Arial';c.fillText('NO SHIRT, NO SHOES: FINE',16,312);},false);
  mesh(new THREE.PlaneGeometry(1.5,1.9),new THREE.MeshStandardMaterial({map:mn,roughness:.7}),x1-1.1,1.8,z1+.04,bg,false);
  addCol(x0,x1,z0,z1+.5,3.2);
  /* picnic tables out front */for(const [x,z] of [[-185,-41],[-185,-36.5],[-200,-41.5]]){box(1.8,.08,.75,wd,x,.78,z,bg);for(const s of [-.62,.62])box(1.8,.06,.3,wd,x,.46,z+s,bg);for(const s of [-.7,.7])box(.08,.78,.08,wdk,x+s,.39,z,bg);addCol(x-.9,x+.9,z-.8,z+.8,.8);}
  const um=cyl(.05,.05,2.5,wh,-185,1.3,-41,bg,6);cone(1.3,.45,new THREE.MeshStandardMaterial({map:aw,side:THREE.DoubleSide,roughness:.8}),-185,2.6,-41,bg,8);}
 /* restrooms and the outdoor shower */
 {const x0=-215,x1=-205,z0=-55,z1=-49.4,cx=(x0+x1)/2;box(x1-x0,2.9,z1-z0,M(0xf0ece2,{roughness:.8,map:TX.siding}),cx,1.45,(z0+z1)/2,bg);box(x1-x0+.5,.2,z1-z0+.5,M(0x2f86c8),cx,3,(z0+z1)/2,bg);
  for(const [dx,lab] of [[-2.3,'BUOYS'],[2.3,'GULLS']]){box(1,2.05,.06,M(0x2f86c8,{roughness:.6}),cx+dx,1.03,z1+.04,bg);const t=signTex(lab,'#f4f1ea','#2f86c8',512,128,'900 80px Arial');mesh(new THREE.PlaneGeometry(1.1,.28),new THREE.MeshStandardMaterial({map:t}),cx+dx,2.35,z1+.06,bg,false);}
  addCol(x0,x1,z0,z1,3.1);
  const sx=-203.4,sz=-49.6;cyl(.06,.06,2.6,st,sx,1.3,sz,bg,8);box(.5,.06,.06,st,sx,2.55,sz+.22,bg);cyl(.12,.06,.1,st,sx,2.5,sz+.45,bg,10);box(1.4,.06,1.4,M(0x8a8f96,{roughness:.4}),sx,.17,sz+.5,bg);
  LMSPOT.push({x:sx,z:sz+.6,r:1.3,p:'Rinse off',act:()=>{LF.hyg=Math.min(100,LF.hyg+35);sNoise(goose.pos,{len:1.6,type:'highpass',f:3000,vol:.25});puff(V(sx,1.2,sz+.5),6,0xcfe8f4);
   toast(pick(['<em>Rinsed.</em>The water is the temperature of a river, because it is the river, pumped up a pipe.','<em>Rinsed.</em>You shake off afterwards. Three people nearby are now also rinsed.','<em>Rinsed.</em>There is a sign: PLEASE RINSE OFF SAND. You were not sandy. You rinse anyway. Rules are rules.']));}});}
 /* the lifeguard tower */
 {const X=-222,Z=-24,g=new THREE.Group();g.position.set(X,0,Z);bg.add(g);for(const sx of [-1,1])for(const sz of [-1,1]){const l=box(.16,2.4,.16,wh,sx*1.05,1.2,sz*1.05,g);}
  box(2.8,.14,2.8,wh,0,2.45,0,g);box(2.4,1.7,2.2,M(0xd8402e,{roughness:.6}),0,3.4,-.15,g);box(2.42,.12,.1,wh,0,3.3,.97,g);box(2,.9,.06,M(0x2a2018),0,3.55,.96,g,false);
  const rf=cone(2.1,.9,wh,0,4.7,-.1,g,4);rf.rotation.y=Math.PI/4;box(2.8,.06,.06,wh,0,2.95,1.38,g);for(const sx of [-1.35,1.35])box(.06,.5,2.8,wh,sx,2.75,0,g);
  const rp=box(1,.08,3.8,wd,0,1.25,-3,g);rp.rotation.x=-.6;const tb=new THREE.Mesh(new THREE.TorusGeometry(.32,.1,8,16),M(0xf28a1a,{roughness:.5}));tb.position.set(1.22,3.3,.4);tb.rotation.y=Math.PI/2;g.add(tb);
  cyl(.04,.04,3,st,-1.2,5.6,-1.1,g,6);const fl=box(.9,.55,.03,M(0xd8402e),-.75,6.75,-1.1,g,false);
  const t=signTex('LIFEGUARD','#d8402e','#f4f1ea',512,110,'900 76px Arial');mesh(new THREE.PlaneGeometry(1.9,.4),new THREE.MeshStandardMaterial({map:t}),0,4.4,.99,g,false);
  for(const sx of [-1,1])for(const sz of [-1,1])addCol(X+sx*1.05-.12,X+sx*1.05+.12,Z+sz*1.05-.12,Z+sz*1.05+.12,2.4).noStand=true;}
 /* the rules */
 {const X=B.x1-3.5,Z=-30;for(const s of [-.8,.8])cyl(.07,.07,2,wd,X,1,Z+s,bg,6);const t=ctex(384,320,(c,w,h)=>{c.fillStyle='#f4f1ea';c.fillRect(0,0,w,h);c.fillStyle='#2f86c8';c.fillRect(0,0,w,56);c.fillStyle='#f4f1ea';c.textAlign='center';c.font='900 40px Arial';c.fillText('BEACH RULES',w/2,42);
   c.fillStyle='#1a1a1a';c.textAlign='left';c.font='600 22px Arial';['1. No glass.','2. No dogs.','3. No geese.','4. See rule 3.','5. Swim between the buoys.','6. The water is cold. It is a river.','7. Lifeguard on duty 10–6.','   Emotionally available 12–1.'].forEach((l,i)=>c.fillText(l,18,92+i*29));},false);
  const b=mesh(new THREE.PlaneGeometry(1.6,1.35),new THREE.MeshStandardMaterial({map:t,roughness:.7,side:THREE.DoubleSide}),X,1.6,Z,bg,false);b.rotation.y=-Math.PI/2;box(.06,1.45,1.7,wd,X+.05,1.6,Z,bg);
  LMSPOT.push({x:X-.9,z:Z,r:1.6,p:'Read the beach rules',act:()=>showDlg('Westhaven Beach · Rules','1. No glass. 2. No dogs. 3. No geese. 4. See rule 3. 5. Swim between the buoys. 6. The water is cold. It is a river. 7. Lifeguard on duty 10–6. Emotionally available 12–1.',[['Okay',()=>{}]])});}
 /* the dock, out into the water */
 {const X=-238,za=bchWater(X)-2.2,zb=rivZ(X)-5,rv=m=>{m.userData.rv=1;return m;};/* rv: mergeStatic otherwise drops what stands in the riverbed (01) */rv(plank(X-1,X+1,za,zb,.2));for(let z=za+.4;z<zb;z+=2.4)for(const s of [-.95,.95])rv(cyl(.09,.09,2.6,wdk,X+s,-.9,z,bg,6));for(const s of [-.95,.95])rv(box(.08,.6,zb-za,wd,X+s,.6,(za+zb)/2,bg));
  PLAT.push({x0:X-1,x1:X+1,z0:za,z1:zb,y:.26});}
 /* volleyball */
 {const X=-246,Z=-35;for(const s of [-4.6,4.6])cyl(.07,.07,2.5,wh,X+s,1.25,Z,bg,6);const nt=ctex(256,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#1a1a1a';c.lineWidth=2;for(let x=0;x<=w;x+=12){c.beginPath();c.moveTo(x,0);c.lineTo(x,h);c.stroke();}for(let y=0;y<=h;y+=12){c.beginPath();c.moveTo(0,y);c.lineTo(w,y);c.stroke();}c.fillStyle='#f4f1ea';c.fillRect(0,0,w,8);},false);
  const n=mesh(new THREE.PlaneGeometry(9.2,.9),new THREE.MeshStandardMaterial({map:nt,transparent:true,alphaTest:.3,side:THREE.DoubleSide,roughness:.8}),X,2.05,Z,bg,false);
  for(const [a,b2,c2,d] of [[X-4.5,X+4.5,Z-8,Z-7.95],[X-4.5,X+4.5,Z+7.95,Z+8],[X-4.5,X-4.45,Z-8,Z+8],[X+4.45,X+4.5,Z-8,Z+8]])box(b2-a,.02,d-c2,M(0x2f86c8),(a+b2)/2,.08,(c2+d)/2,bg,false);
  addCol(X-4.7,X-4.5,Z-.1,Z+.1,2.5).noStand=true;addCol(X+4.5,X+4.7,Z-.1,Z+.1,2.5).noStand=true;
  addObj('beachball','Beach ball',X+1.5,.3,Z+3,'beach',{rotY:0});}
 /* the fire pit, with driftwood to sit on */
 {const X=-254,Z=-22;for(let i=0;i<10;i++){const a=i/10*Math.PI*2;sph(.22,M(0x8a8a82,{roughness:.9}),X+Math.cos(a)*.9,.12,Z+Math.sin(a)*.9,bg,7,5);}box(1,.06,1,M(0x2a2420),X,.05,Z,bg,false);for(let i=0;i<3;i++){const l=cyl(.08,.08,.9,wdk,X,.18,Z,bg,6);l.rotation.z=Math.PI/2;l.rotation.y=i*1.05;}
  for(const [dx,dz,r] of [[0,2.4,0],[2.3,-.6,1.3],[-2.2,-.8,-1.2]]){const l=cyl(.24,.28,2.4,M(0xa89a84,{roughness:1}),X+dx,.24,Z+dz,bg,8);l.rotation.z=Math.PI/2;l.rotation.y=r;}addCol(X-1,X+1,Z-1,Z+1,.3).noStand=true;}
 /* trash cans and a bike rack by the boardwalk */
 for(const x of [-224,-202,-180])cyl(.32,.3,.95,M(0x2f86c8,{roughness:.6}),x,.48,-44.6,bg,10);
 /* umbrellas, towels, chairs, coolers, and the people on them */
 const stripes=(a,b)=>ctex(128,64,(c,w,h)=>{for(let i=0;i<8;i++){c.fillStyle=i%2?a:b;c.fillRect(i*16,0,16,h);}},false);
 const towelT=(a,b)=>ctex(128,64,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle=b;for(let i=0;i<4;i++)c.fillRect(0,8+i*14,w,6);c.fillStyle='#f4f1ea';c.fillRect(0,0,6,h);c.fillRect(w-6,0,6,h);},false);
 const PAL=[['#e8463a','#f4f1ea'],['#2f86c8','#f4f1ea'],['#f2c230','#e8463a'],['#3aa860','#f4f1ea'],['#a84ab8','#f2c230'],['#f28a1a','#2f86c8'],['#2a2a2a','#f2c230'],['#e86aa8','#f4f1ea']];
 const looks=[{skin:0xf0c8a0,shirt:0xe8463a,pants:0xe8463a,hair:0x8a5a2a,shorts:true,sunglasses:true},{skin:0x8a5a3a,shirt:0x8a5a3a,pants:0x2f86c8,hair:0x1a1410,shorts:true},{skin:0xe0b18f,shirt:0xf2c230,pants:0xf2c230,hair:0xd8b060,shorts:true,pony:true},
  {skin:0xf4d0b0,shirt:0xf4d0b0,pants:0x3aa860,hair:0x5a3a20,shorts:true,belly:.7},{skin:0xc08a60,shirt:0x2a2a2a,pants:0x2a2a2a,hair:0x2a1a10,shorts:true,sunglasses:true},{skin:0xf0c8a0,shirt:0xa84ab8,pants:0xa84ab8,hair:0xc84a2a,shorts:true,bun:true},
  {skin:0xe8c0a0,shirt:0xe8c0a0,pants:0xf28a1a,hair:0x9a9a9a,shorts:true,belly:.9,sunglasses:true}];
 const SPOTS=[[-249,-30,1],[-240,-26,0],[-231,-33,1],[-216,-32,0],[-209,-26,1],[-200,-31,0],[-192,-24,1],[-184,-30,0]];
 const ITEMS=[['sunscreen','Somebody’s sunscreen'],['towel','Somebody’s rolled towel'],['sandpail','A child’s sand pail'],['rubberduck','A pool duck (wrong water)'],['chips','A bag of beach chips'],['juice','Somebody’s lemonade'],['frisbee','A frisbee'],['icecream','A melting snow cone']];
 SPOTS.forEach(([x,z,lie],i)=>{const [ca,cb]=PAL[i%PAL.length],y=bchGH(x,z)+.06;
  /* umbrella */const ux=x-1.3,uz=z-.4;cyl(.04,.04,2.4,wh,ux,y+1.2,uz,bg,6).rotation.z=.12;const can=cone(1.35,.5,new THREE.MeshStandardMaterial({map:stripes(ca,cb),side:THREE.DoubleSide,roughness:.8}),ux+.14,y+2.5,uz,bg,8);can.rotation.z=.12;
  /* towel */const tw=mesh(new THREE.PlaneGeometry(.95,1.9),new THREE.MeshStandardMaterial({map:towelT(cb==='#f4f1ea'?ca:cb,ca==='#f4f1ea'?cb:'#f4f1ea'),roughness:.95}),x,y+.015,z,bg,false);tw.rotation.x=-Math.PI/2;
  /* a cooler or a chair */if(i%2){box(.6,.42,.4,M(0x2f86c8,{roughness:.5}),x+1.1,y+.21,z+.9,bg);box(.62,.08,.42,wh,x+1.1,y+.44,z+.9,bg);addCol(x+.8,x+1.4,z+.7,z+1.1,.5).noStand=true;}
  else{const ch=new THREE.Group();ch.position.set(x+1.2,y,z-.2);ch.rotation.y=.3;bg.add(ch);const fb=new THREE.MeshStandardMaterial({map:stripes(ca,'#f4f1ea'),roughness:.9,side:THREE.DoubleSide});box(.6,.04,.7,fb,0,.22,0,ch);const bk=box(.6,.7,.04,fb,0,.5,-.42,ch);bk.rotation.x=-.55;for(const s of [-.3,.3]){box(.03,.25,.03,M(0xc9ced3,{metalness:.7}),s,.11,.3,ch);box(.03,.25,.03,M(0xc9ced3,{metalness:.7}),s,.11,-.3,ch);}}
  /* a person: lying on the towel, or sitting up */
  const h=makeHuman(looks[i%looks.length]);const W=new THREE.Group();W.position.set(x,y,z);dyn.add(W);W.add(h.g);
  const P={h,W,x,z,y,lie:!!lie,face:1,flipT:rand(25,60),jolt:0};
  if(lie){h.g.rotation.x=-Math.PI/2;h.g.position.set(0,.14,.82);}else{try{animHumanBase(h,0,'sit',0,0);}catch(e){}h.g.position.set(0,-.12,.2);W.position.set(x,y,z);}
  W.rotation.y=Math.PI+rand(-.25,.25);BEACH.people.push(P);
  /* their things, on the towel's edge */const [k,nm]=ITEMS[i%ITEMS.length];const o=addObj(k,nm,x+(i%2?-.7:.75),y+.05,z+(i%3-1)*.5,'beach',{food:k==='chips'||k==='juice'||k==='icecream',rotY:rand(0,3),tint:PAL[i][0]==='#f4f1ea'?0x2f86c8:col(PAL[i][0]).getHex()});o.beach=true;});
 /* two players on the volleyball court, waiting for a ball nobody has served in an hour */
 for(const [x,z,r] of [[-246,-39.5,0],[-246,-30.5,Math.PI]]){const h=makeHuman(looks[(x+z|0)%looks.length&&r?4:1]);h.g.position.set(x,bchGH(x,z),z);h.g.rotation.y=r;dyn.add(h.g);BEACH.people.push({h,W:h.g,stand:true,x,z});}
 /* sandcastles at the water's edge */
 const sandM=new THREE.MeshStandardMaterial({color:0xd8c08c,roughness:1,flatShading:true});
 for(const x of [-250,-229,-211,-196,-186]){const z=bchWater(x)-2.6,y=bchGH(x,z),g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rand(0,6);dyn.add(g);
  box(1.3,.35,1.3,sandM,0,.17,0,g);for(const [a,b] of [[-.55,-.55],[.55,-.55],[-.55,.55],[.55,.55]]){cyl(.17,.2,.62,sandM,a,.31,b,g,8);cone(.2,.25,sandM,a,.74,b,g,8);}cyl(.28,.32,.85,sandM,0,.6,0,g,10);cone(.3,.35,sandM,0,1.2,0,g,10);
  cyl(.01,.01,.4,wh,0,1.55,0,g,4);box(.18,.12,.01,rd,.09,1.68,0,g,false);
  const moat=new THREE.Mesh(new THREE.RingGeometry(.95,1.15,20),new THREE.MeshStandardMaterial({color:0x8a7a5a,roughness:.6}));moat.rotation.x=-Math.PI/2;moat.position.y=.02;g.add(moat);
  BEACH.castles.push({g,x,z,flat:false});}
 /* the buoy line: swim between it and the sand */
 for(let x=-258;x<-188;x+=2.6){if(Math.abs(x+238)<2.2)continue;const z=rivZ(x)-3.2;const b=sph(.2,(Math.round(x/2.6)%2)?rd:wh,x,RV_UP+.1,z,dyn,10,8);BEACH.buoys.push({m:b,x,z,ph:rand(0,6)});}
 for(let x=-258;x<-190;x+=2.6){const x2=x+2.6;const z=rivZ(x)-3.2,z2=rivZ(x2)-3.2;const r=box(.03,.03,Math.hypot(2.6,z2-z),M(0xf4f1ea),(x+x2)/2,RV_UP+.05,(z+z2)/2,dyn,false);r.rotation.y=Math.atan2(2.6,z2-z);}
 /* gulls over the beach */
 const gm=M(0xf4f4f0,{roughness:.6}),gk=M(0x3a3a3a);for(let i=0;i<4;i++){const g=new THREE.Group();const b=sph(.16,gm,0,0,0,g,8,6);b.scale.set(.8,.7,1.6);const wl=box(.7,.03,.22,gm,-.38,0,0,g,false),wr=box(.7,.03,.22,gm,.38,0,0,g,false);box(.12,.03,.22,gk,-.7,0,0,wl,false);box(.12,.03,.22,gk,.7,0,0,wr,false);
  sph(.08,gm,0,.05,.24,g,6,5);cone(.03,.1,M(0xf2c230),0,.05,.34,g,5).rotation.x=Math.PI/2;dyn.add(g);BEACH.gulls.push({g,wl,wr,a:rand(0,6),r:rand(10,22),y:rand(7,11),sp:rand(.25,.45)*(i%2?1:-1),swoop:0});}
 mergeStatic(bg);});
/* the swan boat: a pedal boat shaped like a swan. You are a goose. Nobody asked how you feel about it */
function makeSwanBoat(){const g=new THREE.Group(),w=M(0xf4f4f0,{roughness:.5}),o=M(0xf28a1a,{roughness:.5}),bk=M(0x1a1a1a);
 const h=sph(1,w,0,.25,0,g,16,10);h.scale.set(.85,.42,1.35);box(1.2,.08,.9,M(0x2f86c8,{roughness:.6}),0,.52,-.15,g);box(1.1,.45,.08,M(0x2f86c8,{roughness:.6}),0,.75,-.6,g);
 for(const s of [-1,1]){const wg=sph(1,w,s*.78,.6,-.3,g,12,8);wg.scale.set(.18,.32,.85);wg.rotation.z=s*-.25;}
 const nk=new THREE.Group();nk.position.set(0,.55,1.05);g.add(nk);const n1=cyl(.13,.18,1.2,w,0,.55,0,nk,10);n1.rotation.x=-.25;const hd=sph(.2,w,0,1.15,.28,nk,10,8);hd.scale.set(.85,.85,1.15);const bl=cone(.08,.32,o,0,1.12,.55,nk,8);bl.rotation.x=Math.PI/2;
 for(const s of [-1,1])sph(.035,bk,s*.13,1.22,.4,nk,6,5);sph(.12,w,0,.6,-1.25,g,8,6).scale.set(1,1.4,1);
 return vehOpen(g,2.9,1.7,.3,'swanboat',{vmax0:3,acc0:1.4,coast:.8,boat:true,nofuel:true,label:'the swan boat',name:'Swan boat',pit:true});}
withSeed('beach-boat',()=>{VEH2.swan=vehPark(makeSwanBoat(),-236,rivZ(-236)-4.6,Math.PI*.5,true);});
/* Trent the lifeguard, at the foot of his tower; Dot outside The Sandbar */
BEACH.lg=bizOwner('bch_trent','Trent','Trent · Lifeguard, Westhaven Beach (seasonal)',{skin:0xe0b18f,shirt:0xd8402e,pants:0xd8402e,hair:0xe8c870,shorts:true,sunglasses:true,buff:true},null,-220.2,-21.6,0);
BEACH.lg.menu=()=>{const o=[];
 o.push(['Ask why there is a beach on a river',()=>setTimeout(()=>showDlg('Trent','Somebody brought sand. Then other people brought sand. Then the town put up a sign. That is how beaches work. I looked it up.',[]),60)]);
 o.push(['Ask about the buoys',()=>setTimeout(()=>showDlg('Trent','Swim between the buoys and the sand. Past the buoys, the river takes you to East Haven. Nobody wants to go to East Haven. Not even the river.',[]),60)]);
 o.push(['Ask if he has ever saved anyone',()=>setTimeout(()=>showDlg('Trent',pick(['Once. A man dropped his sandwich in. I got the sandwich. He was fine. He was standing up the whole time.','Twice, if you count a pool noodle. I count the pool noodle.','I saved a gull. It bit me. We don’t talk.']),[]),60)]);
 o.push(['Ask him to watch you swim',()=>{BEACH.watch=G.t+40;setTimeout(()=>sayText(BEACH.lg,'Okay. I’m watching. Go.',true),80);}]);
 return [o,pick(['“Between the buoys, please.”','“I am on duty. This is my on-duty face.”','“No geese. It’s rule three. Rule four is also about you.”','“If you drown, I legally have to get wet.”'])];};
BEACH.dot=bizOwner('bch_dot','Dot','Dot · The Sandbar',{skin:0xc08a60,shirt:0x6cc0d8,pants:0xf4f1ea,hair:0x2a1a10,bun:true},null,-185.6,-48.6,0);
BEACH.dot.menu=()=>{const o=[],B=(n,p,fn)=>bizBuy(n,p,'Dot',fn);
 o.push(B('Hot dog',3,()=>spawnFood('hotdog','Hot dog (boardwalk)')));o.push(B('Snow cone',2,()=>spawnFood('icecream','Snow cone (blue; the flavour is blue)')));
 o.push(B('Fries',2,()=>spawnFood('chips','Boardwalk fries')));o.push(B('Lemonade',2,()=>spawnFood('juice','Lemonade, mostly ice')));
 o.push(B('Sunscreen',4,()=>{spawnFood('sunscreen','Sunscreen (SPF 50)');toast('<em>Sunscreen.</em>You have feathers. Dot sells it to you anyway. She is not here to judge. She is here to sell sunscreen.');}));
 o.push(B('Beach ball',5,()=>spawnFood('beachball','Beach ball')));o.push(B('Towel',6,()=>spawnFood('towel','A Sandbar towel')));
 return [o,pick(['“Watch the gulls. They watch you.”','“Everything’s fried except the snow cones. Give it time.”','“We take cash, and we take it seriously.”','“Don’t feed the gulls. They’re already fed. They’re just greedy.”'])];};
LMICONS.push({x:-220,z:-34,ic:'🏖️',name:'Westhaven Beach'});
/* honk near someone lying in the sun and they sit up */
DET.honk.push(()=>{if(!inBch(goose.pos.x,goose.pos.z))return;for(const P of BEACH.people){if(P.stand||!P.lie)continue;if(Math.hypot(P.x-goose.pos.x,P.z-goose.pos.z)<5){if(P.jolt<=0&&!SAVE.det.bchJolt){SAVE.det.bchJolt=1;persist();toast('<em>Honk.</em>A man who was asleep in the sun is now awake in the sun. He looks at you like you owe him the last forty minutes.');}P.jolt=2.6;chaos(1,'Woke a sunbather',V(P.x,0,P.z));}}});
DET.tick.push(dt=>{const gp=goose.pos,here=outdoors()?inBch(gp.x,gp.z,60):(DRV.car?inBch(DRV.car.pos.x,DRV.car.pos.z,60):false);
 const day=!isNight()&&!(WX.rain>.35);BEACH.grp.visible=here||(DRV.car&&inBch(DRV.car.pos.x,DRV.car.pos.z,80));if(!BEACH.grp.visible)return;
 for(const P of BEACH.people){P.W.visible=day;if(P.stand||!P.lie)continue;P.flipT-=dt;P.jolt=Math.max(0,P.jolt-dt);
  if(P.flipT<=0){P.flipT=rand(35,70);P.face*=-1;P.h.g.rotation.x=P.face>0?-Math.PI/2:Math.PI/2;P.h.g.position.z=P.face>0?.82:-.82;P.h.g.position.y=.14;}
  if(P.face>0){const tgt=P.jolt>0?-.35:-Math.PI/2;P.h.g.rotation.x+=(tgt-P.h.g.rotation.x)*Math.min(1,dt*6);P.h.g.position.y=P.jolt>0?0:.14;P.h.g.position.z=P.jolt>0?0:.82;}}
 for(const b of BEACH.buoys){b.ph+=dt*1.7;b.m.position.y=RV_UP+.1+Math.sin(b.ph)*.05;}
 /* sandcastles: rebuilt each morning; walk through one and it is flat */
 if(G.day!==BEACH.day){BEACH.day=G.day;for(const c of BEACH.castles){c.flat=false;c.g.scale.set(1,1,1);}}
 if(!DRV.car)for(const c of BEACH.castles){if(c.flat)continue;if(Math.hypot(c.x-gp.x,c.z-gp.z)<1.1){c.flat=true;c.g.scale.set(1.25,.12,1.25);puff(V(c.x,.3,c.z),5,0xd8c08c);sNoise(V(c.x,0,c.z),{len:.4,type:'lowpass',f:500,vol:.25});chaos(1,'Flattened a sandcastle',V(c.x,0,c.z));
   toast(pick(['<em>Sandcastle.</em>It had a moat. It had a flag. It has neither now. A child down the beach saw it happen and is writing something down.','<em>Sandcastle.</em>Flat. Somebody spent an hour on that. You spent a second. That is called efficiency.','<em>Sandcastle.</em>You did not mean to. Nobody will believe that, because of the look on your face.']));}}
 else for(const c of BEACH.castles){if(c.flat)continue;const C=DRV.car;if(Math.hypot(c.x-C.pos.x,c.z-C.pos.z)<C.L/2+.6){c.flat=true;c.g.scale.set(1.25,.12,1.25);chaos(1,'Ran over a sandcastle',V(c.x,0,c.z));}}
 /* someone's things: picking them up is theft, and Trent sees it */
 const h=goose.holding;if(h&&h.beach&&!BEACH.taken.has(h)){BEACH.taken.add(h);chaos(2,'Stole '+h.name.replace(/^./,m=>m.toLowerCase())+' at the beach',gp);if(Math.hypot(BEACH.lg.pos.x-gp.x,BEACH.lg.pos.z-gp.z)<45){sTone(BEACH.lg.pos,2600,2500,.5,'square',.07);sayText(BEACH.lg,pick(['HEY. Drop that.','That isn’t yours! *tweeeet*','Sir. Sir. Goose. Sir.']),true);}}
 /* past the buoys */
 if(goose.swim&&inBch(gp.x,gp.z)&&gp.z>rivZ(gp.x)-3&&G.t>(BEACH.whCD||0)&&day){BEACH.whCD=G.t+18;sTone(BEACH.lg.pos,2600,2500,.6,'square',.07);sayText(BEACH.lg,pick(['Past the buoys! PAST THE — okay.','Between the buoys, please!','*tweeeeeet* That means you. You, the goose.']),true);}
 if(BEACH.watch&&G.t<BEACH.watch&&goose.swim&&inBch(gp.x,gp.z)&&!BEACH.watched){BEACH.watched=1;setTimeout(()=>{sayText(BEACH.lg,'That was swimming. Technically. Good job.',true);toast('<em>Trent watched you swim.</em>He gave you a thumbs up. He has a whistle in his mouth, so it’s also a tweet.');},2500);}
 /* gulls: they circle, and if you hold food on the beach long enough, one of them takes it */
 const vis=day;for(const Gl of BEACH.gulls){Gl.g.visible=vis;if(!vis)continue;Gl.a+=dt*Gl.sp;let x=-220+Math.cos(Gl.a)*Gl.r*1.6,z=-30+Math.sin(Gl.a)*Gl.r*.6,y=Gl.y+Math.sin(G.t*.7+Gl.r)*.6;
  if(Gl.swoop>0){Gl.swoop-=dt;const k=Math.sin(Math.min(1,Gl.swoop/2.4)*Math.PI);x+=(gp.x-x)*k;z+=(gp.z-z)*k;y+=(gp.y+.9-y)*k;
   if(Gl.swoop<1.25&&!Gl.took&&goose.holding&&goose.holding.food){Gl.took=1;const o=goose.holding;dropHeld(true);o.gone=true;if(o.mesh)o.mesh.visible=false;for(let k2=0;k2<3;k2++)sTone(Gl.g.position,1900-k2*120,950,.22,'sawtooth',.06,k2*.22);
    toast(pick([`<em>Gull.</em>It took ${esc(o.name.toLowerCase())}. It did not stop or look at you. That is the part that hurts.`,`<em>Gull.</em>${esc(o.name)}: gone. Up. Away. You honk at the sky. The sky does not care.`,`<em>Gull.</em>You had ${esc(o.name.toLowerCase())}. A gull has it now. Birds stealing from birds. Disgusting.`]));}}
  Gl.g.position.set(x,y,z);Gl.g.rotation.y=-Gl.a+(Gl.sp>0?0:Math.PI);const f=Math.sin(G.t*9+Gl.r)*.5;Gl.wl.rotation.z=f;Gl.wr.rotation.z=-f;}
 if(vis&&inBch(gp.x,gp.z)&&goose.holding&&goose.holding.food&&!DRV.car){BEACH.gullT-=dt;if(BEACH.gullT<=0){BEACH.gullT=rand(18,35);const Gl=pick(BEACH.gulls);Gl.swoop=2.4;Gl.took=0;}}
 else BEACH.gullT=Math.max(BEACH.gullT,8);});

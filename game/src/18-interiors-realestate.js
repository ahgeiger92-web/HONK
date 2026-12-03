/* ---------- interiors ---------- */
const INT={};const INTL=[];let INSIDE=null;
function interior(id,o){const i=INTL.length;const ox=-1000,oz=-200+i*70;const I=Object.assign({id,ox,oz,objs:[],actors:[],broken:!!SAVE.broken[id]},o);INT[id]=I;INTL.push(I);return I;}
function buildRoom(I,w,d,wallHex,floorHex,parts){const bg=new THREE.Group();scene.add(bg);const X=x=>I.ox+x,Z=z=>I.oz+z;const t=.3,h=3.2;
 const fl=new THREE.PlaneGeometry(w+6,d+6);const f=mesh(fl,new THREE.MeshStandardMaterial({color:col(0x3a4a2a),roughness:1}),X(0),-.01,Z(0),scene,false);f.rotation.x=-Math.PI/2;
 const floor=new THREE.BoxGeometry(w,.1,d);scaleUV(floor,w/2,d/2);mesh(floor,new THREE.MeshStandardMaterial({map:TX.wood||null,color:col(floorHex),roughness:.7}),X(0),.0,Z(0),bg);
 const wm=new THREE.MeshStandardMaterial({color:col(wallHex),roughness:.9});const wall=(x0,x1,z0,z1,hh=h)=>{const g=new THREE.BoxGeometry(x1-x0,hh,z1-z0);mesh(g,wm,X((x0+x1)/2),hh/2,Z((z0+z1)/2),bg);addCol(X(x0),X(x1),Z(z0),Z(z1),hh+.2);};
 wall(-w/2,w/2,-d/2-t,-d/2);wall(-w/2-t,-w/2,-d/2,d/2);wall(w/2,w/2+t,-d/2,d/2);wall(-w/2,-1.2,d/2,d/2+t);wall(1.2,w/2,d/2,d/2+t);box(2.4,.8,t,wm,X(0),h-.4,Z(d/2+t/2),bg);
 for(const p of parts||[])wall(...p);
 {const cg=new THREE.PlaneGeometry(w+.6,d+.6);const cm=mesh(cg,new THREE.MeshStandardMaterial({color:col(wallHex).lerp(col(0xffffff),.35),emissive:col(wallHex).lerp(col(0xffffff),.35),emissiveIntensity:.35,roughness:.95}),X(0),h,Z(0),bg,false);cm.rotation.x=Math.PI/2;cm.receiveShadow=false;
  for(const fx of [-w/4,w/4]){const lp=mesh(new THREE.CircleGeometry(.35,16),new THREE.MeshStandardMaterial({color:col(0xfff6e0),emissive:col(0xfff0d0),emissiveIntensity:.9}),X(fx),h-.01,Z(0),bg,false);lp.rotation.x=Math.PI/2;}}
 I.w=w;I.d=d;
 const mat=mesh(new THREE.PlaneGeometry(1.8,1),new THREE.MeshStandardMaterial({color:col(0xb84a3a),roughness:1}),X(0),.06,Z(d/2-.7),bg,false);mat.rotation.x=-Math.PI/2;
 I.exit={x:X(0),z:Z(d/2+1.1)};I.spawn={x:X(0),z:Z(d/2-1.4)};I.bg=bg;I.X=X;I.Z=Z;return bg;}
function furn(I,kind,x,z,rot=0){const bg=I.bg,X=I.X,Z=I.Z;const g=new THREE.Group();g.position.set(X(x),0,Z(z));g.rotation.y=rot;bg.add(g);let cw=1,cd=1,ch=1;
 switch(kind){
  case 'sofa':{const m=M(pick([0x7a3b3b,0x3b5a7a,0x5a6a3a,0x8a6a4a]),{roughness:.95});box(2.4,.45,.9,m,0,.35,0,g);box(2.4,.7,.25,m,0,.75,-.35,g);box(.25,.55,.9,m,-1.2,.55,0,g);box(.25,.55,.9,m,1.2,.55,0,g);cw=2.5;cd=.95;ch=.6;break;}
  case 'tvstand':{box(1.6,.55,.5,M(0x3a2a1e),0,.28,0,g);cw=1.6;cd=.5;ch=.55;break;}
  case 'table':{box(1.6,.08,1,M(0x8a6a4a),0,.78,0,g);for(const sx of [-.7,.7])for(const sz of [-.4,.4])box(.07,.78,.07,M(0x6a4a3a),sx,.39,sz,g);cw=1.6;cd=1;ch=.82;break;}
  case 'bed':{box(2,.4,2.4,M(0x6a4a3a),0,.25,0,g);box(1.9,.2,2.3,M(0xf4f1ea),0,.52,0,g);box(1.9,.08,1.5,M(pick([0x5a7a9a,0x9a5a6a,0x6a8a5a])),0,.64,.4,g);box(.8,.15,.4,M(0xffffff),-.45,.68,-.9,g);box(.8,.15,.4,M(0xffffff),.45,.68,-.9,g);box(2,1,.12,M(0x6a4a3a),0,.8,-1.2,g);cw=2;cd=2.4;ch=.62;break;}
  case 'counter':{box(3,.9,.7,M(0xe8e3d8),0,.45,0,g);box(3.04,.06,.74,M(0x3a3a3a,{roughness:.3}),0,.92,0,g);cw=3;cd=.7;ch=.95;break;}
  case 'fridge':{box(.9,2,.8,M(0xf4f4f4,{roughness:.3}),0,1,0,g);(I.fridges||(I.fridges=[])).push(g);box(.05,.5,.05,M(0x999999,{metalness:.8}),.35,1.3,.42,g);cw=.9;cd=.8;ch=2;break;}
  case 'dresser':{box(1.4,.9,.5,M(0x8a5a3a),0,.45,0,g);for(let i=0;i<3;i++)box(1.3,.2,.02,M(0x9a6a4a),0,.2+i*.27,.26,g);cw=1.4;cd=.5;ch=.92;break;}
  case 'shelf':{box(1.4,1.8,.4,M(0x7a5a3a),0,.9,0,g);for(let i=0;i<4;i++)box(1.3,.04,.36,M(0x9a7a5a),0,.3+i*.45,0,g);cw=1.4;cd=.4;ch=1.8;break;}
  case 'armchair':{const m=M(0x8a5a3a,{roughness:.95});box(1,.45,.9,m,0,.35,0,g);box(1,.7,.22,m,0,.75,-.35,g);cw=1;cd=.9;ch=.6;break;}
  case 'rack':{box(2,.06,.06,M(0x999999,{metalness:.8}),0,1.5,0,g);for(const sx of [-.95,.95])box(.05,1.5,.05,M(0x999999,{metalness:.8}),sx,.75,0,g);for(let i=0;i<7;i++){const s=box(.12,.8,.5,M(pick([0xc0392b,0x2c5fa8,0xf1c40f,0x27ae60,0x8e44ad,0xf2f2f2,0x222222])),-.75+i*.25,1.05,0,g);}cw=2;cd=.5;ch=1.6;break;}
  case 'mirror':{box(.9,1.8,.06,M(0xc8d8e0,{roughness:.02,metalness:.9}),0,1.1,0,g);box(1,1.9,.04,M(0x8a6a3a),0,1.1,-.03,g);cw=1;cd=.1;ch=2;break;}
  case 'perch':{cyl(.04,.04,1.4,M(0x6a4a3a),0,.7,0,g,6);box(.6,.05,.05,M(0x6a4a3a),0,1.4,0,g);cw=.2;cd=.2;ch=1.4;break;}
  case 'cases':{box(2.6,.9,.7,M(0x4a3a2a),0,.45,0,g);box(2.6,.3,.7,new THREE.MeshStandardMaterial({color:col(0xbfd9e6),transparent:true,opacity:.35,roughness:.05}),0,1.05,0,g);for(let i=0;i<5;i++)sph(.06,M(pick([0xd4a62a,0xc0c0c0,0xc0392b])),-1+i*.5,.95,0,g,8,6);cw=2.6;cd=.7;ch=1.2;break;}
  case 'safe':{box(.9,1,.8,M(0x3a4048,{metalness:.7,roughness:.4}),0,.5,0,g);cyl(.12,.12,.04,M(0xc0c0c0,{metalness:.9}),0,.6,.42,g,16).rotation.x=Math.PI/2;cw=.9;cd=.8;ch=1;break;}}
 if(ch>.2){const c=Math.cos(rot),s=Math.sin(rot);const hw=Math.abs(cw/2*c)+Math.abs(cd/2*s),hd=Math.abs(cw/2*s)+Math.abs(cd/2*c);addCol(X(x)-hw,X(x)+hw,Z(z)-hd,Z(z)+hd,ch);}return g;}
function loot(I,kind,name,x,y,z){const o=addObj(kind,name,I.X(x),y,I.Z(z),'none',{loot:true});I.objs.push(o);return o;}
// --- the stores ---
const PAWN=interior('pawn',{name:'Pawn & Loan',kind:'shop',door:{x:60,z:-30.4},out:{x:60,z:-28.6,h:0}});
{const I=PAWN;buildRoom(I,12,9,0x6b5a4a,0x7a6a5a);furn(I,'cases',-2,-1.5);furn(I,'cases',2.5,-1.5);furn(I,'shelf',-5,-3.5);furn(I,'shelf',-3.4,-3.9);furn(I,'shelf',4.6,-3.9);furn(I,'perch',-4.6,1.2);furn(I,'safe',5,-.5);
 loot(I,'goldbar','Gold bar (the safe was open)',5,1.05,-.5);loot(I,'conductor','Antique train hat',-5,1.25,-3.5);
 mergeStatic(I.bg);}
const THREADS=interior('threads',{name:'Feathers & Threads',kind:'shop',door:{x:84,z:-30.4},out:{x:84,z:-28.6,h:0}});
{const I=THREADS;buildRoom(I,12,9,0xe9d9e6,0xd8c8b8);furn(I,'rack',-3.5,-2);furn(I,'rack',0,-2);furn(I,'rack',3.5,-2);furn(I,'rack',-3.5,1);furn(I,'mirror',5.6,0,-Math.PI/2);furn(I,'mirror',-5.6,0,Math.PI/2);furn(I,'counter',2.5,2.8);mergeStatic(I.bg);}
// --- houses you can break into ---
const HOUSEINT=[['hendersons','The Hendersons’ house',-79,-39.5,1,{skin:0xf2d0b5,shirt:0x9b59b6,pants:0x2b2b2b,hair:0xb5651d,hairStyle:'curly'},'Mrs. Henderson'],
 ['vandermeer','The Vandermeer residence',-108,12.5,1,{skin:0xc68b59,shirt:0x2e86c1,pants:0x5a4a3a,hair:0x111111,glasses:0x222222},'Mr. Vandermeer'],
 ['mayor','The Mayor’s house',-130,-106.5,-1,{skin:0xe9b892,shirt:0xf4f4f4,jacket:0x1d2b4a,pants:0x1d2b4a,tie:0xc0392b,hair:0xc8c8c8},'Mayor Pembrooke']];
for(const [id,name,cx,cz,face,look,owner] of HOUSEINT){const wx=cx+face*-2.6,wz=cz+face*4.05;const I=interior(id,{name,kind:'house',door:{x:cx+face*1,z:cz+face*4.05},win:{x:wx,z:wz},out:{x:wx,z:cz+face*5.6,h:face>0?0:Math.PI},cx,cz,face,owner,look});
 buildRoom(I,16,11,pick([0xe8dcc8,0xdfe8e1,0xf1e6d2]),0x9a7a5a,[[-1,-.7,-5.5,1.2],[-1,-.7,3.2,5.5],[3.5,8,-.3,0]]);
 furn(I,'sofa',-4.5,2.6,Math.PI);furn(I,'tvstand',-4.5,-.6);furn(I,'armchair',-7,0,Math.PI/2);furn(I,'table',-4.5,-3.5);furn(I,'shelf',-7.3,-4.6,Math.PI/2);
 furn(I,'bed',5.5,-3.4);furn(I,'dresser',2,-5.1);furn(I,'counter',5.5,4.6,Math.PI);furn(I,'fridge',7.4,2,-Math.PI/2);furn(I,'table',4,2.2);
 loot(I,'tv','Big TV',-4.5,.56,-.6);loot(I,'trophy',id==='mayor'?'“World’s Okayest Mayor” trophy':'Bowling trophy',-7.3,1.26,-4.6);loot(I,'jewelry','Jewelry box',2,.93,-5.1);loot(I,'cake','Half a birthday cake',4,.83,2.2);loot(I,'goldfish','Goldfish (in bowl)',-4.5,.83,-3.5);loot(I,'painting',id==='mayor'?'Portrait of the Mayor':'Painting of a boat',-1.2,1.5,0);loot(I,'toaster','Toaster',5.5,.96,4.6);
 if(id==='mayor')loot(I,'goldbar','The Key to the City (it’s a gold bar)',6,.7,-3.4);
 mergeStatic(I.bg);const h=makeHuman(look);h.g.visible=false;I.home={h,pos:V(),rot:0,spd:0,name:owner,h2:1.9,sayCD:0,bubbleT:0,state:'away'};}
/* ---------- real estate ----------
   Candice Sterling (Sterling Realty) has a booth in the park. Pick a listing, she meets you there for a showing,
   you make an offer inside, and if it's accepted you close at City Hall the next day (9 AM to 5 PM) and get the keys.
   Furniture from the NESTIA catalog needs a home to go in; it moves in with you. */
const HOME={own:null};
const FO={x:NEST.x,z:NEST.z};// where the furniture layout is centred (the nest until you own a home)
const LISTINGS=[
 {id:'fixer',name:'14 Edge Road',kind:'Foreclosed fixer-upper',price:180,floor:0,cx:-142,cz:12.5,face:1,w:14,d:11,wall:0x8a8070,fl:0x5e5040,minK:.6,
  blurb:'Bank-owned. Sold as-is. “As-is” is doing a lot of work here. Roof leaks only when it rains, or is cloudy, or is about to be.'},
 {id:'cottage',name:'96 Maple Court',kind:'Starter cottage',price:450,floor:0,cx:-96,cz:-39.5,face:1,w:15,d:12,wall:0xe9dcc4,fl:0x9a7a5a,minK:.88,
  blurb:'Two rooms, one bath, a window box. The previous owner was a retired crossing guard. She left her whistle.'},
 {id:'colonial',name:'62 Elm Street',kind:'Two-storey colonial',price:950,floor:0,cx:-62,cz:-39.5,face:1,w:19,d:14,wall:0xdfe8e1,fl:0x8a6a4a,minK:.9,
  blurb:'Four rooms, a real kitchen, crown moulding. The HOA president lives three doors down. He will be thrilled.'},
 {id:'loft',name:'Westhaven Apartments, unit 4C',kind:'Downtown loft',price:1600,floor:4,door:{x:82.4,z:-93.4},out:{x:82.4,z:-91.8,h:0},w:18,d:12,wall:0x9a5a44,fl:0x6a5040,minK:.92,
  blurb:'Exposed brick, exposed ducts, exposed to the neighbours through very large windows. Fourth floor. The elevator works on weekdays.'},
 {id:'penthouse',name:'Westhaven Tower, penthouse',kind:'High-rise penthouse',price:3500,floor:22,door:{x:58.4,z:-89.4},out:{x:58.4,z:-87.8,h:0},w:24,d:16,wall:0xf2f0ea,fl:0xd8d2c6,minK:.95,
  blurb:'Top floor. Floor-to-ceiling glass on three sides. A hot tub. A view of the whole town, including your old pond, which you can now look down on.'}];
function reState(id){SAVE.re=SAVE.re||{};return SAVE.re[id]||(SAVE.re[id]={st:'sale'});}
// a few things the plain interior builder doesn't have
function decoBox(I,w,h,d,hex,x,y,z,ry,o){const m=box(w,h,d,M(hex,o||{}),I.X(x),y,I.Z(z),I.bg);if(ry)m.rotation.y=ry;return m;}
function skylineTex(night){return ctex(512,256,(g,w,h)=>{const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#7fb6e8');sky.addColorStop(1,'#d8ecf5');g.fillStyle=sky;g.fillRect(0,0,w,h);
 for(let i=0;i<34;i++){const bw=10+Math.random()*30,bh=30+Math.random()*120,x=Math.random()*w;g.fillStyle=['#8a96a3','#9fa8b2','#7d8792','#b0a89a'][i%4];g.fillRect(x,h-bh,bw,bh);g.fillStyle='rgba(255,255,230,.55)';for(let y=h-bh+6;y<h-6;y+=9)for(let xx=x+3;xx<x+bw-3;xx+=7)if(Math.random()<.5)g.fillRect(xx,y,3,4);}
 g.fillStyle='#5f8a4a';g.fillRect(0,h-18,w,18);g.fillStyle='#3e7d8a';g.beginPath();g.ellipse(w*.62,h-10,40,7,0,0,7);g.fill();},false);}
function homeWindow(I,x,y,z,w,h,ry){const t=skylineTex();const m=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}),I.X(x),y,I.Z(z),I.bg,false);m.rotation.y=ry||0;
 const fm=M(0x2b2f33,{metalness:.5,roughness:.4});const fr=box(w+.12,.08,.12,fm,I.X(x),y-h/2,I.Z(z),I.bg);fr.rotation.y=ry||0;const fr2=box(w+.12,.08,.12,fm,I.X(x),y+h/2,I.Z(z),I.bg);fr2.rotation.y=ry||0;return m;}
function homeFurn(I,L){const X=I.X,Z=I.Z,bg=I.bg,w=L.w,d=L.d;
 const rug=(x,z,rw,rd,hex)=>{const m=mesh(new THREE.PlaneGeometry(rw,rd),M(hex,{roughness:1}),X(x),.06,Z(z),bg,false);m.rotation.x=-Math.PI/2;};
 const toilet=(x,z,r)=>{const g=new THREE.Group();g.position.set(X(x),0,Z(z));g.rotation.y=r||0;bg.add(g);box(.42,.4,.55,M(0xf4f4f4,{roughness:.2}),0,.2,0,g);box(.44,.5,.18,M(0xf4f4f4,{roughness:.2}),0,.55,-.26,g);addCol(X(x)-.3,X(x)+.3,Z(z)-.35,Z(z)+.35,.5);};
 const tub=(x,z)=>{box(1.7,.55,.8,M(0xf4f4f4,{roughness:.15}),X(x),.28,Z(z),bg);box(1.5,.05,.6,M(0x9fd3e6,{roughness:.05}),X(x),.5,Z(z),bg);addCol(X(x)-.85,X(x)+.85,Z(z)-.4,Z(z)+.4,.55);};
 const plant=(x,z)=>{cyl(.18,.14,.35,M(0xb5651d),X(x),.18,Z(z),bg,10);sph(.35,M(0x3f7a3a,{roughness:.9}),X(x),.7,Z(z),bg,8,6);};
 const lamp=(x,z)=>{cyl(.03,.03,1.5,M(0x333333),X(x),.75,Z(z),bg,6);cone(.22,.25,M(0xf6e6c0,{emi:0xffe0a0,emissiveIntensity:.6}),X(x),1.55,Z(z),bg,10);};
 // kitchen and bath along the back, bedroom on the right, living room (where your catalog furniture goes) on the left
 if(L.id==='fixer'){
  rug(-3,1,3,2,0x5a4a3a);furn(I,'bed',4.4,-3.6);furn(I,'armchair',-5.6,-3.6);furn(I,'counter',-1.6,-4.9);toilet(5.8,3.8,Math.PI);
  for(const [x,z,s] of [[-2,2.5,1.6],[3,0,1.1],[-5,-1,.9]]){const m=mesh(new THREE.CircleGeometry(s,10),M(0x3a3226,{roughness:1}),X(x),.065,Z(z),bg,false);m.rotation.x=-Math.PI/2;}
  for(const [x,z] of [[-6.9,0],[6.9,-1]]){for(let k=0;k<3;k++){const b=box(.06,.18,1.6,M(0x8a6a4a),X(x),1.3+k*.3,Z(z),bg);b.rotation.x=rand(-.2,.2);}}
  cyl(.16,.13,.3,M(0x8a8f94,{metalness:.6}),X(1.2),.15,Z(-1.4),bg,10);for(let i=0;i<4;i++)decoBox(I,.5,.4,.5,0xb8945a,-4+i*.6,.2+(i%2)*.4,4.3,rand(-.3,.3));
  I.bed={x:4.4,z:-3.6};return;}
 if(L.id==='cottage'){
  rug(-3.5,.5,3.6,2.6,0x8a4a3a);furn(I,'bed',4.6,-3.8);furn(I,'dresser',2.6,-5.6);furn(I,'counter',-2,-5.4);furn(I,'fridge',-6.8,-5.2);furn(I,'armchair',-6,2.4,Math.PI/2);toilet(6.7,4.5,-Math.PI/2);tub(5.2,5.3);plant(-6.8,4.8);lamp(2,1.5);
  I.bed={x:4.6,z:-3.8};return;}
 if(L.id==='colonial'){
  rug(-4,.4,4.4,3.2,0x2f4a6a);furn(I,'bed',6.4,-4.8);furn(I,'dresser',3.6,-6.6);furn(I,'counter',-3,-6.4);furn(I,'counter',-6.2,-6.4);furn(I,'fridge',-8.6,-4.6,Math.PI/2);furn(I,'sofa',-4.2,3.6,Math.PI);furn(I,'shelf',-9,1.4,Math.PI/2);
  toilet(8.6,5.8,-Math.PI/2);tub(6.6,6.4);plant(-8.6,6.2);plant(1.6,6.2);lamp(-1.2,2.4);furn(I,'bed',6.4,.6);I.bed={x:6.4,z:-4.8};return;}
 if(L.id==='loft'){
  homeWindow(I,0,1.9,-d/2+.02,12,2.4,0);rug(-4,.6,4.5,3,0x3a3a3a);furn(I,'bed',6.6,-3.2);furn(I,'counter',2.4,-5.4);furn(I,'counter',5.6,-5.4);furn(I,'fridge',8.4,-3.6,-Math.PI/2);furn(I,'sofa',-4.2,3.6,Math.PI);
  furn(I,'shelf',-8.6,-2,Math.PI/2);plant(-8.4,5.2);plant(8.4,5);lamp(-1,2.6);for(let i=0;i<3;i++)cyl(.15,.15,.12,M(0x8a8f94,{metalness:.7}),I.X(-6+i*6),3.05,I.Z(0),bg,10);
  toilet(8.4,1.6,-Math.PI/2);I.bed={x:6.6,z:-3.2};return;}
 if(L.id==='penthouse'){
  homeWindow(I,0,1.7,-d/2+.02,22,2.8,0);homeWindow(I,-w/2+.02,1.7,0,14,2.8,Math.PI/2);homeWindow(I,w/2-.02,1.7,0,14,2.8,-Math.PI/2);
  rug(-4,.4,6,4,0xd8d2c6);furn(I,'bed',8.4,-5);furn(I,'dresser',5.4,-7.4);furn(I,'counter',-2,-7.2);furn(I,'counter',-5.2,-7.2);furn(I,'fridge',-10.6,-6.8,Math.PI/2);furn(I,'sofa',-4,4.4,Math.PI);furn(I,'sofa',-9.6,1,Math.PI/2);
  // hot tub
  {const x=8,z=3.4;cyl(1.5,1.5,.7,M(0xe8e3d8,{roughness:.4}),X(x),.35,Z(z),bg,20);const wtr=cyl(1.32,1.32,.05,new THREE.MeshStandardMaterial({color:col(0x5fc8e8),roughness:.05,emissive:col(0x1a5a7a),emissiveIntensity:.5}),X(x),.66,Z(z),bg,20);addCol(X(x)-1.4,X(x)+1.4,Z(z)-1.4,Z(z)+1.4,.7);}
  {box(3,1.05,.7,M(0x2a2a2e,{roughness:.3,metalness:.3}),X(1.5),.53,Z(-3),bg);for(let i=0;i<5;i++)cyl(.04,.04,.28,M(pick([0x2f7a3a,0x8a2a22,0xd4a62a]),{roughness:.1}),X(.6+i*.45),1.2,Z(-3),bg,8);addCol(X(0),X(3),Z(-3.35),Z(-2.65),1.05);}
  plant(-11,7);plant(11,7);plant(-11,-7.4);lamp(-1,3);toilet(11,-1.6,-Math.PI/2);I.bed={x:8.4,z:-5};return;}}
const REI={};
for(const L of LISTINGS){const door=L.door||{x:L.cx+L.face*1,z:L.cz+L.face*4.05};const out=L.out||{x:L.cx+L.face*1,z:L.cz+L.face*5.6,h:L.face>0?0:Math.PI};
 const I=interior('home_'+L.id,{name:L.name,kind:'home',door,out,listing:L,face:L.face||1});REI[L.id]=I;
 const parts=L.id==='fixer'?[[2,2.3,-5.5,1.2]]:L.id==='cottage'?[[2.4,2.7,-6,0],[4,7.5,2.6,2.9]]:L.id==='colonial'?[[2.8,3.1,-7,-.6],[2.8,3.1,1.6,7],[4.6,9.5,3.4,3.7],[-9.5,-5.6,-3,-2.7]]:L.id==='loft'?[[7.2,9,.3,.6]]:L.id==='penthouse'?[[10,12,-.6,-.3],[4.5,4.8,-8,-3.6]]:[];
 buildRoom(I,L.w,L.d,L.wall,L.fl,parts);homeFurn(I,L);
 // the living room is where catalog furniture lands: its layout spans x −8.3…0, z −3.6…4.3 around FO
 I.fo={x:I.X(L.id==='penthouse'?0:L.id==='colonial'?1.2:L.id==='loft'?.8:.9),z:I.Z(L.id==='penthouse'?.8:.2)};
 mergeStatic(I.bg);
 // the sign on the lawn
 const sx=door.x+(L.face?L.face*-3.2:-3),sz=door.z+(L.face?L.face*2.6:1.6);const sg=new THREE.Group();sg.position.set(sx,0,sz);scene.add(sg);cyl(.05,.05,1.4,M(0xf4f4f4),0,.7,0,sg,6);box(.9,.05,.05,M(0xf4f4f4),.4,1.35,0,sg);
 I.signM=new THREE.MeshStandardMaterial({roughness:.6});const sp=mesh(new THREE.PlaneGeometry(.8,.55),I.signM,.45,1.0,.03,sg,false);const sp2=mesh(new THREE.PlaneGeometry(.8,.55),I.signM,.45,1.0,-.03,sg,false);sp2.rotation.y=Math.PI;if((L.face||1)<0)sg.rotation.y=Math.PI;I.sign=sg;}
const RESIGN={};function reSignTex(k){if(RESIGN[k])return RESIGN[k];return RESIGN[k]=ctex(256,176,(g,w,h)=>{const bgc=k==='sold'?'#c0392b':k==='home'?'#2f6b49':k==='fore'?'#2b2b2b':'#f4f1ea';g.fillStyle=bgc;g.fillRect(0,0,w,h);g.fillStyle=k==='sale'?'#c0392b':'#fff';g.textAlign='center';
 g.font='900 44px Arial';g.fillText(k==='sold'?'SOLD':k==='home'?'HOME':k==='fore'?'FORECLOSED':'FOR SALE',w/2,k==='fore'?78:80);g.font='700 22px Arial';g.fillStyle=k==='sale'?'#1d2b44':'#fff';g.fillText(k==='home'?'(of a goose)':'STERLING REALTY',w/2,124);g.font='600 16px Arial';if(k!=='home')g.fillText('Sterling Realty, downtown',w/2,152);},false);}
function reSigns(){for(const L of LISTINGS){const I=REI[L.id],st=reState(L.id).st;const k=st==='own'?'home':st==='sold'||st==='pending'?'sold':L.id==='fixer'?'fore':'sale';if(I.signK!==k){I.signK=k;I.signM.map=reSignTex(k);I.signM.needsUpdate=true;}I.sign.visible=!(L.floor>0&&st!=='sale');}}
// Sterling Realty: an office downtown, between the Tower and the road. Candice works at the front desk.
const RE={x:49.8,z:-74.4,showing:null,offer:null};
{const og=new THREE.Group();scene.add(og);bldg(og,41,52,-86,-75,5.5,0xe8e2d4,{sign:'STERLING REALTY',signBg:'#1d2b44',signFg:'#f2c230',awning:0x1d2b44,label:'REALTY'});
 // a little "homes for sale" board out front
 const t=signTex('HOMES FOR SALE · WALK IN','#f2c230','#1d2b44',1024,170,'900 82px Arial');const g=new THREE.Group();g.position.set(44.5,0,-73.6);og.add(g);for(const sx of [-.55,.55])box(.06,1,.06,M(0x333333),sx,.5,0,g);mesh(new THREE.PlaneGeometry(1.4,.24),new THREE.MeshStandardMaterial({map:t}),0,.85,.04,g,false);}
const REOFFICE=interior('realty',{name:'Sterling Realty',kind:'shop',door:{x:49.8,z:-74.4},out:{x:49.8,z:-72.8,h:0}});
{const I=REOFFICE;buildRoom(I,12,9,0xefe9dc,0x8a7a6a);furn(I,'counter',0,-1.6);furn(I,'shelf',-5.4,-3.6);furn(I,'armchair',-3.6,2,Math.PI/2);furn(I,'armchair',3.6,2,-Math.PI/2);
 // the listings on the back wall, each with its price
 LISTINGS.forEach((L,i)=>{const t=ctex(256,200,(g,w,h)=>{g.fillStyle='#f4f1ea';g.fillRect(0,0,w,h);g.fillStyle=['#8a7a6a','#d8c9a8','#c7d6cc','#9a5a44','#a9b4bf'][i];g.fillRect(14,14,w-28,110);g.fillStyle='#1d2b44';g.font='800 20px Arial';g.textAlign='center';g.fillText(L.kind.toUpperCase(),w/2,150);g.font='700 30px Arial';g.fillStyle='#c0392b';g.fillText(money(L.price),w/2,186);
   g.fillStyle='#4a3a2a';if(L.floor){g.fillRect(w/2-28,30,56,90);g.fillStyle='#cfe6f0';for(let y=38;y<110;y+=14)for(let x=w/2-22;x<w/2+22;x+=14)g.fillRect(x,y,8,8);}else{g.beginPath();g.moveTo(w/2-50,70);g.lineTo(w/2,36);g.lineTo(w/2+50,70);g.fill();g.fillRect(w/2-40,70,80,46);}},false);
  const m=mesh(new THREE.PlaneGeometry(1.4,1.1),new THREE.MeshStandardMaterial({map:t,roughness:.7}),I.X(-4.2+i*2.1),1.8,I.Z(-4.33),I.bg,false);});
 cyl(.22,.18,.4,M(0xb5651d),I.X(5.3),.2,I.Z(-3.8),I.bg,10);sph(.45,M(0x3f7a3a,{roughness:.9}),I.X(5.3),.85,I.Z(-3.8),I.bg,8,6);
 cyl(.18,.18,.9,M(0xf4f4f4),I.X(-5.3),.45,I.Z(1.5),I.bg,10);cyl(.16,.16,.4,new THREE.MeshStandardMaterial({color:col(0x9fd3e6),transparent:true,opacity:.6}),I.X(-5.3),1.1,I.Z(1.5),I.bg,10);
 mergeStatic(I.bg);}
// City Hall: you can walk in now. The clerk does jury duty, taxes and house closings.
const CHI=interior('cityhall',{name:'Westhaven City Hall',kind:'shop',door:{x:132,z:-55.4},out:{x:132,z:-53.8,h:0}});
{const I=CHI;buildRoom(I,16,11,0xe8e2d4,0x9a8a7a);furn(I,'counter',-3,-2.6);furn(I,'counter',3.6,-2.6);furn(I,'shelf',-7.3,-4.6,Math.PI/2);furn(I,'shelf',7.3,-4.6,-Math.PI/2);
 for(const x of [-5,-2,2,5])furn(I,'sofa',x,2.8,Math.PI);
 const sign=(txt,x,z,w)=>{const t=signTex(txt,'#1d2b44','#f4efe4',1024,140,'800 64px Georgia');mesh(new THREE.PlaneGeometry(w,w*140/1024),new THREE.MeshStandardMaterial({map:t}),I.X(x),2.5,I.Z(z),I.bg,false);};
 sign('CLERK · JURY DUTY · TAXES',-3,-5.47,3.4);sign('TITLES & DEEDS',3.6,-5.47,2.6);
 {const t=ctex(128,160,(g,w,h)=>{g.fillStyle='#d8c9a8';g.fillRect(0,0,w,h);g.fillStyle='#e9b892';g.beginPath();g.arc(64,64,30,0,7);g.fill();g.fillStyle='#1d2b4a';g.fillRect(28,96,72,64);g.fillStyle='#c0392b';g.fillRect(60,100,8,40);g.fillStyle='#c8c8c8';g.fillRect(36,30,56,14);g.fillStyle='#222';g.font='bold 12px Georgia';g.textAlign='center';g.fillText('MAYOR PEMBROOKE',64,154);},false);
  box(1.1,1.4,.06,M(0x8a6a3a),I.X(0),2,I.Z(-5.45),I.bg);mesh(new THREE.PlaneGeometry(.95,1.2),new THREE.MeshStandardMaterial({map:t}),I.X(0),2,I.Z(-5.41),I.bg,false);}
 for(const x of [-7.4,7.4]){cyl(.03,.03,2.4,M(0xc9a03a,{metalness:.7}),I.X(x),1.2,I.Z(4.6),I.bg,6);const f=mesh(new THREE.PlaneGeometry(.9,.6),new THREE.MeshStandardMaterial({color:col(0x2c5fa8),side:THREE.DoubleSide}),I.X(x+(x<0?.45:-.45)),2.1,I.Z(4.6),I.bg,false);}
 mergeStatic(I.bg);}
const CLERK={h:makeHuman({skin:0xb57d55,shirt:0xf4f4f4,vest:0x5a4a3a,pants:0x2b2b2b,hair:0x2a1d14,glasses:0x222222,shoes:0x111111}),pos:V(CHI.X(-3),0,CHI.Z(-3.5)),rot:0,name:'Clerk Ramirez',h2:1.9,sayCD:0,bubbleT:0};
const DEEDS={h:makeHuman({skin:0xf2d0b5,shirt:0x8e44ad,pants:0x2b2b2b,hair:0xd8d8d8,hairStyle:'bob',glasses:0x9b59b6,shoes:0x111111}),pos:V(CHI.X(3.6),0,CHI.Z(-3.5)),rot:0,name:'Deeds Office',h2:1.9,sayCD:0,bubbleT:0};
for(const k of [CLERK,DEEDS]){k.h.g.position.copy(k.pos);}
const CANDICE={h:makeHuman({skin:0xf2d0b5,shirt:0xf4f4f4,jacket:0xc0392b,pants:0x2b2b2b,hair:0xe3c77a,hairStyle:'bob',shoes:0x111111}),pos:V(0,0,0),rot:0,name:'Candice Sterling',h2:1.9,sayCD:0,bubbleT:0,vkey:'grunt_f',vidx:1,voice:220};
CANDICE.h.g.position.copy(CANDICE.pos);
function candiceAt(x,z,rot){CANDICE.pos.set(x,0,z);CANDICE.rot=rot||0;CANDICE.h.g.position.copy(CANDICE.pos);CANDICE.h.g.rotation.y=CANDICE.rot;}
function candiceHome(){candiceAt(REOFFICE.X(0),REOFFICE.Z(-2.4),0);}candiceHome();
function money(n){return '$'+n.toLocaleString('en-US');}
function reTalk(){const opts=[];const own=HOME.own?LISTINGS.find(l=>l.id===HOME.own):null;
 for(const L of LISTINGS){const st=reState(L.id).st;if(st==='own'||st==='sold')continue;opts.push([`${L.kind} · ${L.name} · ${money(L.price)}${st==='pending'?' (under contract: yours)':''}`,()=>setTimeout(()=>reListing(L),60)]);}
 if(own)opts.push([`Sell ${own.name} (she’ll buy it back for ${money(Math.round(own.price*.8))})`,()=>setTimeout(()=>reSell(own),60)]);
 showDlg('Candice Sterling · Sterling Realty',own?`Mr. Goose! How’s ${own.name}? Thinking of trading up?`:'Candice Sterling, Sterling Realty. I sell homes. I have never sold one to a goose. I am very excited about it. Here’s what’s on the market.',opts);}
function reListing(L){const st=reState(L.id);const has=SAVE.cash;
 const opts=[];if(st.st==='pending')opts.push(['When’s closing?',()=>setTimeout(()=>showDlg('Candice Sterling',`Closing is at City Hall, day ${st.day}, between 9 AM and 5 PM. Bring ${money(st.offer-st.dep)}. In cash. It’s in your side quests.`,[]),60)]);
 else{opts.push([RE.showing===L.id?'Meet her there (set waypoint)':'Schedule a showing (she meets you there)',()=>{RE.showing=L.id;const I=REI[L.id];const fx=I.door.x+(I.face||1)*1.6*0+1.2,fz=I.door.z+(I.face||1)*1.3;candiceAt(fx,fz,(I.face||1)>0?Math.PI:0);wpSet(I.door.x,I.door.z,'Showing: '+L.name);toast(`<em>Showing booked.</em>Candice will meet you at ${esc(L.name)}. Walk up to the door.`);sayText(CANDICE,'See you there!',true);}]);}
 showDlg(`${L.kind} · ${L.name}`,`${L.blurb} Asking ${money(L.price)}.${L.floor?` Floor ${L.floor}.`:''} You have ${money(has)}.`,opts);}
function reOfferDlg(L){const st=reState(L.id);if(st.st==='pending')return showDlg('Candice Sterling','We’re under contract! See you at closing. Bring the money. And maybe shoes.',[]);
 if(HOME.own)return showDlg('Candice Sterling','You already own a home. Sell it first. I can buy it back: talk to me at the booth.',[]);
 const pcts=[[1,'Full asking'],[.92,'92% of asking'],[.8,'80% of asking'],[.6,'60% (a lowball)']];
 showDlg('Candice Sterling · make an offer',`Asking is ${money(L.price)}. You put 10% down today as earnest money, and pay the rest at closing. If you can’t pay at closing, you lose the deposit. Those are the rules. I don’t make them. I just enjoy them.`,
  pcts.map(([k,lab])=>{const amt=Math.round(L.price*k);return [`${lab}: ${money(amt)} (deposit ${money(Math.round(amt*.1))})`,()=>setTimeout(()=>reOffer(L,amt),60)];}));}
function reOffer(L,amt){const dep=Math.round(amt*.1);if(SAVE.cash<dep)return showDlg('Candice Sterling',`The deposit is ${money(dep)}. You have ${money(SAVE.cash)}. Let’s circle back when you’ve, um, robbed something. I didn’t say that.`,[]);
 const k=amt/L.price;const yes=k>=L.minK||(k>=L.minK-.12&&Math.random()<.5);
 if(!yes){const counter=Math.round(L.price*Math.min(1,L.minK+.03));return showDlg('Candice Sterling',`The seller${L.id==='fixer'?' (it’s a bank)':''} says no to ${money(amt)}. They’d take ${money(counter)}.`,[[`Accept ${money(counter)}`,()=>setTimeout(()=>reOffer(L,counter),60)],['Walk away',()=>{}]]);}
 SAVE.cash-=dep;const st=reState(L.id);st.st='pending';st.offer=amt;st.dep=dep;st.day=G.day+1;persist();reSigns();
 sTone(null,700,1100,.2,'triangle',.1);showDlg('Candice Sterling',`ACCEPTED! ${money(amt)} for ${L.name}. Deposit ${money(dep)} received. Closing is tomorrow (day ${st.day}) at City Hall, 9 AM to 5 PM. Bring ${money(amt-dep)}. It’s in your side quests.`,[]);
 post('Sterling Realty',`Under contract: ${L.name}. The buyer is a goose. We have confirmed this is legal.`);}
function reClosingDue(){for(const L of LISTINGS){const st=reState(L.id);if(st.st==='pending')return [L,st];}return null;}
function reClose(){const c=reClosingDue();if(!c)return false;const [L,st]=c;if(G.day<st.day||G.time<9||G.time>=17){showDlg('City Hall · title office',`Closing on ${L.name} is day ${st.day}, 9 AM to 5 PM. Come back then.`,[]);return true;}
 const due=st.offer-st.dep;showDlg('City Hall · closing',`Candice is here. So is Lionel Pemberton, Esq., who says he is “representing the pond.” 47 pages to sign. You have no thumbs. Balance due: ${money(due)}. You have ${money(SAVE.cash)}.`,
  [[`Sign everything and pay ${money(due)}`,()=>{if(SAVE.cash<due){st.st='sale';persist();reSigns();setTimeout(()=>showDlg('Candice Sterling',`You’re ${money(due-SAVE.cash)} short. The deal is off and the deposit is gone. I’m so sorry. (I’m not. It’s commission.)`,[]),60);return;}
    SAVE.cash-=due;reMoveIn(L);setTimeout(()=>showDlg('Candice Sterling',`Congratulations! ${L.name} is yours. Here are the keys. I’ll just put them on the floor. Your NESTIA furniture will be moved in.`,[]),60);}],
   ['Not today',()=>{}]]);return true;}
function reMoveIn(L){for(const l2 of LISTINGS){const s2=reState(l2.id);if(s2.st==='own')s2.st='sale';}reState(L.id).st='own';HOME.own=L.id;SAVE.home=L.id;persist();reSigns();furnRehome();
 post('Westhaven Neighbors (Admin)',`New neighbour alert: a goose has bought ${L.name}. It is moving in. With furniture. Somehow.`);toast(`<em>Home sweet home.</em>${esc(L.name)} is yours. Sleep in your bed (Z) for the best rest.`);}
function reSell(L){showDlg('Candice Sterling',`I’ll take ${L.name} off your hands for ${money(Math.round(L.price*.8))}. Your furniture goes back to the nest.`,[['Sell it',()=>{reState(L.id).st='sale';HOME.own=null;SAVE.home=null;addCash(Math.round(L.price*.8),'Sold '+L.name);persist();reSigns();furnRehome();}],['Keep it',()=>{}]]);}
// move every piece of catalog furniture to wherever home is now
function furnRehome(){const I=HOME.own?REI[HOME.own]:null;FO.x=I?I.fo.x:NEST.x;FO.z=I?I.fo.z:NEST.z;
 for(const id of Object.keys(FCOL)){for(const c of FCOL[id])c.h=-1;}for(const k of Object.keys(FURN)){const g=FURN[k];if(g&&g.isObject3D&&g.parent)g.parent.remove(g);else if(g&&g.g&&g.g.parent)g.g.parent.remove(g.g);delete FURN[k];}
 for(const k of Object.keys(FCOL)){delete FCOL[k];delete FCOL0[k];}SAVE.flay={};for(const id of SAVE.furn)buildFurn(id);persist();}
function reHomeInside(){return INSIDE&&INSIDE.kind==='home'&&HOME.own&&INSIDE===REI[HOME.own];}
function reInBed(){const I=INSIDE;return !!(reHomeInside()&&I.bed&&Math.hypot(goose.pos.x-I.X(I.bed.x),goose.pos.z-I.Z(I.bed.z))<2);}
function reCanEnter(I){const L=I.listing;if(HOME.own===L.id)return true;return RE.showing===L.id&&Math.hypot(CANDICE.pos.x-I.door.x,CANDICE.pos.z-I.door.z)<4;}
function reEnter(I){const L=I.listing;if(RE.showing===L.id){candiceAt(I.X(1.6),I.Z(L.d/2-2),Math.PI);if(L.floor)toast(`<em>Elevator.</em>${L.floor} floors. You pressed every button. Candice did not say anything. Candice’s face did.`);}}
function reExit(I){if(RE.showing===I.listing.id){RE.showing=null;candiceHome();wpClear&&wpClear(true);}}
function reUpdate(dt){reSigns();if(INSIDE===CHI)for(const k of [CLERK,DEEDS])animHuman(k.h,dt,'idle',0,G.t);CANDICE.sayCD-=dt;animHuman(CANDICE.h,dt,'idle',0,G.t);CANDICE.h.g.rotation.y=CANDICE.rot;
 if(INSIDE===REOFFICE&&!RE.showing&&dist(CANDICE.pos,goose.pos)<6&&CANDICE.sayCD<=0&&Math.random()<dt*.15){sayText(CANDICE,pick(['Every goose deserves a home.','Have you considered owning instead of trespassing?','Come in, come in. Mind the carpet. Actually, no, it’s fine.']));}}
function rePrompt(){if(INSIDE===CHI){if(dist(DEEDS.pos,goose.pos)<2.8)return '<span class="kbd">T</span> Titles & Deeds'+(reClosingDue()?' (your closing)':'');if(dist(CLERK.pos,goose.pos)<2.8)return '<span class="kbd">T</span> Clerk: jury duty, taxes';return null;}
 if(INSIDE&&INSIDE.kind==='home'){if(RE.showing===INSIDE.listing.id&&dist(CANDICE.pos,goose.pos)<3)return '<span class="kbd">T</span> Talk to Candice (make an offer)';if(reHomeInside()&&reInBed())return '<span class="kbd">Z</span> Sleep in your bed';return null;}
 if(dist(CANDICE.pos,goose.pos)<2.8)return '<span class="kbd">T</span> Talk to Candice (Sterling Realty)';
 for(const L of LISTINGS){const I=REI[L.id];if(Math.hypot(goose.pos.x-I.door.x,goose.pos.z-I.door.z)<2.4){const st=reState(L.id).st;return HOME.own===L.id?'Your front door':st==='sale'?`${esc(L.kind)}, for sale. Book a showing at Sterling Realty, downtown.`:'Sold.';}}
 const c=reClosingDue();if(c&&Math.hypot(goose.pos.x-CITYHALL.x,goose.pos.z-CITYHALL.z)<5)return '<span class="kbd">T</span> Closing on '+esc(c[0].name);return null;}
function reTalkAny(){if(INSIDE===CHI){if(dist(DEEDS.pos,goose.pos)<2.8){if(reClosingDue())return reClose();showDlg('Titles & Deeds','“Nothing on file for you. Buying a home? Sterling Realty is downtown, by the Tower. Closings happen here.”',[]);return true;}if(dist(CLERK.pos,goose.pos)<2.8){cityHallTalk();return true;}return false;}
 if(INSIDE&&INSIDE.kind==='home'){if(RE.showing===INSIDE.listing.id&&dist(CANDICE.pos,goose.pos)<3){reOfferDlg(INSIDE.listing);return true;}return false;}
 if(dist(CANDICE.pos,goose.pos)<2.8){reTalk();return true;}if(Math.hypot(goose.pos.x-CITYHALL.x,goose.pos.z-CITYHALL.z)<5&&reClosingDue())return reClose();return false;}
if(SAVE.home&&REI[SAVE.home]){HOME.own=SAVE.home;const I=REI[SAVE.home];FO.x=I.fo.x;FO.z=I.fo.z;}
// break-in marks (glass) on the real houses
const glassBroken=I=>{if(I.glass)return;const t=ctex(128,96,(g,w,h)=>{g.fillStyle='#111';g.fillRect(0,0,w,h);g.strokeStyle='#cfe6f0';g.lineWidth=3;for(let i=0;i<9;i++){g.beginPath();g.moveTo(w/2,h/2);g.lineTo(Math.random()*w,Math.random()*h);g.stroke();}},false);
 const m=mesh(new THREE.PlaneGeometry(1.5,1.25),new THREE.MeshBasicMaterial({map:t}),I.win.x,1.95,I.win.z+I.face*.06,scene,false);m.rotation.y=I.face>0?0:Math.PI;I.glass=m;};
for(const I of INTL)if(I.kind==='house'&&I.broken)glassBroken(I);
function nearDoorOf(){for(const I of INTL){const d=Math.hypot(goose.pos.x-I.door.x,goose.pos.z-I.door.z);if(d<1.5)return [I,'door'];if(I.win&&Math.hypot(goose.pos.x-I.win.x,goose.pos.z-I.win.z)<1.5)return [I,'win'];}return null;}
function shopOpen(){return G.time>=7&&G.time<21;}
function enterInterior(I,how){if(INSIDE||G.cut>0)return;G.cut=.7;const f=$('fade');f.style.opacity=1;setTimeout(()=>{enterInteriorNow(I,how);f.style.opacity=0;},300);}
function enterInteriorNow(I,how){INSIDE=I;G.inside=I.id;goose.pos.set(I.spawn.x,0,I.spawn.z);goose.h=Math.PI;goose.speed=0;goose.push.set(0,0,0);cam.yaw=0;if(DRV.car)exitCar();
 for(const n of NPCS)if(['chase','film','escort','follow'].includes(n.state))toRoute(n);
 const hm=I.home;if(hm){const night=G.time<6.5||G.time>22;const home=night||(Math.random()<.35&&SAVE.tipEmpty!==G.day);hm.state=home?(night?'sleep':'sit'):'away';hm.h.g.visible=home;if(home){if(night){hm.pos.set(I.X(5.5),.55,I.Z(-3.4));hm.rot=0;}else{hm.pos.set(I.X(-7),0,I.Z(0));hm.rot=Math.PI/2;}}
  if(how==='win'){chaos(18,`Broke into ${I.name}`,V(I.win.x,0,I.win.z));}if(hm.state==='sit'){hm.state='chase';sayText(hm,pick(['Excuse me?!','GET OUT OF MY HOUSE.','Is that a goose? In my house? Again?']),true);}}
 qev('enter',{id:I.id});if(I.kind==='gala'){galaEnter();return;}if(I.kind==='biz'){toast(`<em>${esc(I.name)}</em>${I.hello}`);if(I.onEnter)I.onEnter();return;}if(I.kind==='home'){reEnter(I);toast(`<em>${esc(I.name)}</em>${HOME.own===I.listing.id?'Home.':'Candice is waiting inside. Look around, then talk to her to make an offer.'}`);return;}toast(`<em>${esc(I.name)}</em>${I.kind==='shop'?(I===PAWN?'Talk to Vic to sell what you’re carrying.':I===BANK?'Teller on the left. Vault in the back.':I===CLUB?'Smoke, noise, and a ring. Vinnie the bookie is by the bar (T).':I===CHI?'Clerk on the left (jury duty, taxes). Titles & Deeds on the right (house closings).':I===REOFFICE?(RE.showing?'Candice is out at a showing.':'Candice is at the front desk. Talk to her (T).'):'Talk to Paulette to browse.'):hm&&hm.state==='sleep'?'Someone’s asleep. Don’t honk.':'Nobody’s home. Probably.'}`);}
function exitInterior(){const I=INSIDE;if(!I||G.cut>0)return;if(I.kind==='home')reExit(I);G.cut=.6;const f=$('fade');f.style.opacity=1;setTimeout(()=>{INSIDE=null;G.inside=null;goose.pos.set(I.out.x,0,I.out.z);goose.h=I.out.h;goose.speed=0;cam.yaw=0;if(I.home){I.home.h.g.visible=false;I.home.state='away';}f.style.opacity=0;},300);}
// shopkeepers
const VIC={h:makeHuman({skin:0xe0b18f,shirt:0x3a3a3a,pants:0x2b2b2b,hair:0x2a1d14,hairStyle:'bald',mustache:0x2a1d14,glasses:0x111111}),pos:V(PAWN.X(0),0,PAWN.Z(-2.6)),rot:0,name:'Vic',h2:1.9,sayCD:0,bubbleT:0};
const PAULETTE={h:makeHuman({skin:0xf2d0b5,shirt:0xe84393,pants:0x2b2b2b,hair:0x1a1410,bun:true,glasses:0x9b59b6}),pos:V(THREADS.X(2.5),0,THREADS.Z(3.7)),rot:Math.PI,name:'Paulette',h2:1.9,sayCD:0,bubbleT:0};
for(const k of [VIC,PAULETTE]){k.h.g.position.copy(k.pos);k.h.g.rotation.y=k.rot;}
const GERALD=(()=>{const m=critter({c:0x2c8fd8,headC:0xf2c230,bill:0x222222,bird:true,hook:true,s:.85});scene.add(m.g);const p=V(PAWN.X(-4.6),1.15,PAWN.Z(1.2));m.g.position.copy(p);m.g.rotation.y=Math.PI*.8;return {mesh:m,pos:p,rot:Math.PI*.8,name:'Gerald',h2:.8,sayCD:0,bubbleT:0,giver:true,id:'gerald'};})();
function interiorUpdate(dt){const I=INSIDE;if(!I)return;if(Math.hypot(goose.pos.x-I.exit.x,goose.pos.z-I.exit.z)<1.3){exitInterior();return;}
 for(const k of [VIC,PAULETTE])animHuman(k.h,dt,'idle',0,G.t);
 GERALD.mesh.head.rotation.y=Math.sin(G.t*.9)*.6;if(I===PAWN&&GERALD.sayCD<=0&&Math.random()<dt*.08){sayText(GERALD,pick(['Vic undercharges. Tell no one.','I have work, if you want it.','Polly’s my cousin. We don’t talk.']));}GERALD.sayCD-=dt;
 const hm=I.home;if(hm&&hm.state!=='away'){hm.sayCD-=dt;
  if(hm.state==='sleep'){hm.h.g.position.copy(hm.pos);hm.h.g.rotation.set(-Math.PI/2,0,0);if(hm.sayCD<=0){sayText(hm,'Zzz…');hm.sayCD=3;}}
  else{hm.h.g.rotation.set(0,hm.rot,0);if(hm.state==='chase'){walk(hm,goose.pos.x,goose.pos.z,3.6,dt);if(dist(hm.pos,goose.pos)<1.1){thrownOut(I,hm);return;}if(hm.sayCD<=0){sayText(hm,pick(['OUT!','SHOO!','I am calling the police! And your lawyer!','Not the TV!']));hm.sayCD=2.5;}}
   hm.pos.y=0;hm.h.g.position.copy(hm.pos);animHuman(hm.h,dt,hm.spd>.2?'walk':'idle',hm.spd,G.t);}}}
function wakeHome(why){const I=INSIDE;if(!I||!I.home||I.home.state!=='sleep')return;const hm=I.home;hm.state='chase';hm.pos.set(I.X(4),0,I.Z(-1.6));hm.h.g.rotation.set(0,0,0);sayText(hm,pick(['WHAT WAS THAT?','Who’s there?! …A GOOSE?','Honey, there’s a goose. HONEY.']),true);}
function thrownOut(I,hm){if(goose.holding)dropHeld(true);sayText(hm,'And STAY out!',true);chaos(10,`Got thrown out of ${I.name}`,V(I.door.x,0,I.door.z));exitInterior();setTimeout(()=>{goose.push.set(0,0,I.face*7);goose.vy=3;goose.air=true;},700);}

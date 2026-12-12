/* ---------- Westhaven over time (12-12) ----------
   Things that come and go: the farmers' market (Saturdays 8–1 at Holloway Dairy, by the road), seasonal decorations (pumpkins
   on porches before Halloween, wreaths and a tree for Christmas, flags around the Fourth, one lawn inflatable that
   sags all day and gets plugged back in at five), the Westhaven Mallards (a ballfield behind the community center,
   bleachers, a scoreboard that only ever says one thing; home games Friday 6–9:30 pm, lights on, they lose), and the
   town's goose-proofing, which escalates with SAVE.lmInf (29zr) through four stages and never comes down (SAVE.lmProof). */
function lmRoofAt(x,z){let t=0;for(const c of CL){if(c.h<=0)continue;if(x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1)t=Math.max(t,colTop(c,x,z));}return t;}
/* grass tufts and wildflowers (instanced, 01-world) cleared from a rectangle */
function lmClearVeg(x0,x1,z0,z1){const G2=[GEO.tuft,GEO.flower],m=new THREE.Matrix4(),v=new THREE.Vector3(),Z=new THREE.Matrix4().makeScale(0,0,0);
 for(const im of scene.children){if(!im.isInstancedMesh||!G2.includes(im.geometry))continue;let n=0;for(let i=0;i<im.count;i++){im.getMatrixAt(i,m);v.setFromMatrixPosition(m);if(v.x>x0&&v.x<x1&&v.z>z0&&v.z<z1){im.setMatrixAt(i,Z);n++;}}if(n)im.instanceMatrix.needsUpdate=true;}}
const lmHash=k=>{const s=Math.sin(k*127.1+311.7)*43758.5453;return s-Math.floor(s);};
/* a figure for a crowd or a far-off fielder: no rig, just shapes (merged with everything else) */
function lmDummy(p,x,z,shirt,o={}){const y=o.y||0,s=o.s||1,sk=M([0xf2d0b5,0xc68a5e,0x8a5a3a,0xe8b88a][Math.floor(lmHash(x*3+z)*4)]);
 if(!o.sit){cyl(.09*s,.09*s,.8*s,M(o.pants||0x2b3a55),x,y+.4*s,z,p,6);}cyl(.2*s,.17*s,.62*s,M(shirt),x,y+(o.sit?.35:1.1)*s,z,p,8);sph(.13*s,sk,x,y+(o.sit?.8:1.55)*s,z,p,8,6);
 if(o.cap)cyl(.14*s,.14*s,.07*s,M(o.cap),x,y+(o.sit?.9:1.65)*s,z,p,8);}

/* =============================== the farmers' market ===============================
   Five striped stalls on Holloway Dairy's gravel by the road (east annex), facing it, a vendor at each (they stand still, it's a market), bunting, an
   A-frame sign. T at a stall to buy. Everything is hidden the other six days. */
const LMKT={on:null,ms:[],vend:[],cols:[]};
{const g=new THREE.Group();scene.add(g);const wood=M(0x8a6a48,{roughness:.9}),post=M(0xdcd6c8),cloth=M(0xf3efe2,{roughness:1});
 const ST=[
  {n:'WEISS ORCHARD',c:'#c0392b',fr:[0xc0392b,0x7fae3a,0xe8b23a],v:{skin:0xf2d0b5,shirt:0x6a8a3a,pants:0x3a3a3a,hair:0x8a5a2a,hat:0x9a7a4a},
   say:'Apples and melons from the orchard down the road. The melons are big this year. Nobody knows why. We don’t ask.',items:[['An apple',2,'apple','Weiss apple'],['A melon',5,'melon','Weiss melon']]},
  {n:'CASTLE HONEY',c:'#e0a020',fr:[0xe0a020,0xd08a10,0xf2c84a],v:{skin:0xc68a5e,shirt:0xf2c84a,pants:0x4a3a2a,hair:0x2a1d14},
   say:'The hives are behind St. Brendan’s. The bees hear the bells every hour. They have never once complained.',items:[['Honey lemonade',3,'juice','honey lemonade'],['Honey cake',6,'cake','honey cake']]},
  {n:'HOLLOWAY DAIRY',c:'#3a7ab8',fr:[0xf4efe0,0xf2d27a,0xf4efe0],v:{skin:0xf2d0b5,shirt:0x3a7ab8,pants:0x2b2b2b,hair:0xd8d8d8,hairStyle:'bob'},
   say:'From the barn right behind me. The cows have names. All of them are Bessie. The cheese doesn’t have a name.',items:[['A wedge of cheese',4,'cheese','Holloway cheddar'],['A bottle of milk',2,'milk','Holloway milk']]},
  {n:'OLD STARTER BREAD',c:'#a8744c',fr:[0xc8925a,0xa8744c,0xd8b07a],v:{skin:0x8a5a3a,shirt:0xf4f4f4,pants:0x3a3a3a,hair:0x1a1410,apron:0xf4efe0},
   say:'The starter is forty-one years old. It has outlived two marriages. Bread for a goose? Fine. Don’t tell anyone.',items:[['A loaf of sourdough',4,'bread','sourdough'],['A baguette',5,'baguette','baguette']]},
  {n:'RHUBARB PIE',c:'#8e2a5a',fr:[0xc8925a,0x8e2a5a,0xc8925a],v:{skin:0xf2d0b5,shirt:0xc06a8a,pants:0x2b2b2b,hair:0xb8b0a0,glasses:0x222222},
   say:'It’s rhubarb. People ask about other pies. It’s rhubarb.',items:[['A rhubarb pie',8,'cake','rhubarb pie'],['A slice',3,'cake','a slice of rhubarb pie']]}];
 ST.forEach((s,i)=>{const X=234+i*4.2,Z=71.6+DAIRY_DZ,sg=new THREE.Group();sg.position.set(X,groundY(X,Z),Z);sg.rotation.y=Math.PI;g.add(sg);
  box(3.1,.07,1,wood,0,.86,.2,sg);for(const sx of [-1.4,1.4])for(const sz of [-.2,.6])cyl(.035,.035,.84,wood,sx,.42,sz,sg,6);
  box(3.12,.6,.02,cloth,0,.55,.71,sg,false);
  for(const sx of [-1.55,1.55])for(const sz of [-.65,.75])cyl(.04,.04,2.4,post,sx,1.2,sz,sg,6);
  const tx=ctex(256,128,(c,w,h)=>{for(let k=0;k<8;k++){c.fillStyle=k%2?'#f4efe2':s.c;c.fillRect(k*w/8,0,w/8,h);}});
  const can=box(3.5,.05,1.8,new THREE.MeshStandardMaterial({map:tx,roughness:.95}),0,2.42,.05,sg);can.rotation.x=-.13;
  const vt=lmTex(512,64,(c,w,h)=>{for(let k=0;k<16;k++){c.fillStyle=k%2?'#f4efe2':s.c;c.fillRect(k*w/16,0,w/16,h);}c.fillStyle='rgba(255,255,255,.92)';c.fillRect(w*.12,6,w*.76,h-12);c.fillStyle='#2a2420';c.font='400 40px "Alfa Slab One", Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s.n,w/2,h/2+2,w*.72);},['Alfa Slab One']);
  mesh(new THREE.PlaneGeometry(3.5,.44),new THREE.MeshStandardMaterial({map:vt,roughness:.9}),0,2.16,.97,sg,false);
  for(let k=0;k<3;k++){const cx=-1+k;box(.62,.2,.42,wood,cx,1,.25,sg);const fm=M(s.fr[k],{roughness:.6});for(let a=0;a<6;a++)sph(.075+lmHash(i*9+k*3+a)*.03,fm,cx-.18+(a%3)*.18,1.13,.15+Math.floor(a/3)*.18,sg,7,5);}
  const h=makeHuman(s.v);h.g.position.set(X,sg.position.y,Z+.35);h.g.rotation.y=Math.PI;h.g.visible=false;LMKT.vend.push(h);
  const c=addCol(X-1.55,X+1.55,Z-.75,Z+.7,1);c.h0=1;c.h=0;LMKT.cols.push(c);
  LMSPOT.push({x:X,z:Z-1.75,r:1.7,ok:()=>LMKT.on,p:'Buy from '+s.n.replace(/\b(\w)(\w*)/g,(m,a,b)=>a+b.toLowerCase()),act:()=>{
   showDlg(s.n.replace(/\b(\w)(\w*)/g,(m,a,b)=>a+b.toLowerCase()),'“'+s.say+'”',[...s.items.map(([l,p,k,nm])=>[l+' ($'+p+')',()=>{if(spendCash(p,s.n)){spawnFood(k,nm);toast('<em>'+esc(nm)+'.</em>Paid in cash, with a beak. The vendor counted it twice.');}}]),['Just looking',()=>{}]]);}});});
 /* bunting along the front of the stalls, and the A-frame by the road */
 const bc=[0xc0392b,0xf2c230,0x3a7ab8,0x6a8a3a,0xf4efe2],bg=new THREE.ConeGeometry(.16,.34,3);bg.rotateX(Math.PI);
 for(let x=231.9;x<=252.9;x+=.55){const m=mesh(bg,M(bc[Math.round(x/.55)%5]),x,2.72,70.5+DAIRY_DZ,g,false);m.scale.z=.2;}
 {const L=mesh(new THREE.CylinderGeometry(.008,.008,19.2,3),M(0x333333),242.4,2.9,70.5+DAIRY_DZ,g,false);L.rotation.z=Math.PI/2;}
 {const af=new THREE.Group();af.position.set(240,0,66.8+DAIRY_DZ);g.add(af);const at=lmTex(256,320,(c,w,h)=>{c.fillStyle='#2a2a2a';c.fillRect(0,0,w,h);c.strokeStyle='#8a6a48';c.lineWidth=12;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#f4efe2';c.textAlign='center';c.font='400 34px "Permanent Marker", cursive';c.fillText('FARMERS’',w/2,64);c.fillText('MARKET',w/2,104);c.font='400 22px "Permanent Marker", cursive';c.fillStyle='#f2c230';c.fillText('TODAY 8–1',w/2,150);c.fillStyle='#f4efe2';c.font='400 19px "Permanent Marker", cursive';['apples · honey','cheese · bread','pie (rhubarb)','no geese'].forEach((l,k)=>c.fillText(l,w/2,196+k*30));c.strokeStyle='#f4efe2';c.lineWidth=3;c.beginPath();c.moveTo(70,282);c.lineTo(186,282);c.stroke();},['Permanent Marker']);
  const am=new THREE.MeshStandardMaterial({map:at,roughness:.9});for(const s of [-1,1]){const sg2=new THREE.Group();sg2.rotation.y=s>0?0:Math.PI;af.add(sg2);const p=mesh(new THREE.PlaneGeometry(.62,.8),am,0,.42,.16,sg2,false);p.rotation.x=-.2;}}
 LMKT.ms=mergeStatic(g);for(const m of LMKT.ms)m.visible=false;
 LMICONS.push({x:242.4,z:72+DAIRY_DZ,ic:'🥕',name:'Farmers’ Market (Sat 8–1)'});}
function lmMktSet(on){LMKT.on=on;for(const m of LMKT.ms)m.visible=on;for(const h of LMKT.vend)h.g.visible=on;for(const c of LMKT.cols)c.h=on?c.h0:0;}
DET.tick.push(dt=>{const on=!G.prison&&dow()===6&&G.time>=8&&G.time<13;if(on!==LMKT.on)lmMktSet(on);
 if(on&&!INSIDE&&Math.hypot(goose.pos.x-242.4,goose.pos.z-72-DAIRY_DZ)<40)for(const h of LMKT.vend)animHuman(h,dt,'idle',0,G.t);});

/* =============================== the Westhaven Mallards ===============================
   A ballfield behind the community center: home plate at the south end, the outfield to the north. Mascot: a mallard.
   Not a goose. The scoreboard says the same thing it always says. Friday home games, 6–9:30 pm: the lights come on,
   a crowd fills the bleachers, the organist plays the charge, and the Mallards lose. */
const LMAL={hx:72,hz:-159,R:33,game:false,board:null,bdraw:null,key:'',crowd:[],light:null,grass:null,snd:0,told:-1};
function lmMalScore(k){return {v:5+Math.floor(lmHash(k*7.3)*11),m:lmHash(k*3.1)<.2?1:0};}
function lmMalGames(){/* Fridays so far (counting tonight once it's over) */const d=G.day,f=Math.floor((d-5+7)/7)-(dow()===5&&G.time<21.5?1:0);return Math.max(0,f);}
{lmClear(38,106,-196,-153);lmClearVeg(38,106,-194,-150);const HX=LMAL.hx,HZ=LMAL.hz,R=LMAL.R,Y=groundY(HX,HZ-14),g=new THREE.Group();g.position.y=Y;scene.add(g);
 const at=(r,a)=>[HX+r*Math.cos(a),HZ-r*Math.sin(a)];/* a: π/2 is straight out to center field; π/4 is the first-base line */
 /* grass with mowed stripes, the dirt arc, the infield grass, chalk */
 const gt=ctex(128,128,(c,w,h)=>{for(let k=0;k<8;k++){c.fillStyle=k%2?'#5f9a3c':'#6aa84a';c.fillRect(0,k*h/8,w,h/8);}});gt.repeat.set(5,5);
 const gm=new THREE.MeshStandardMaterial({map:gt,roughness:1,emissive:col(0x3a6a2a),emissiveIntensity:0});LMAL.grass=gm;
 {const m=mesh(new THREE.CircleGeometry(R+.6,40,Math.PI/4,Math.PI/2),gm,HX,.025,HZ,g,false);m.rotation.x=-Math.PI/2;}
 const dirt=new THREE.MeshStandardMaterial({color:0xb08a5e,roughness:1,emissive:col(0x6a4a2a),emissiveIntensity:0}),chalk=M(0xf4f2ec,{roughness:1});LMAL.dirt=dirt;
 {const m=mesh(new THREE.CircleGeometry(22,32,Math.PI/4,Math.PI/2),dirt,HX,.035,HZ,g,false);m.rotation.x=-Math.PI/2;}
 {const s=new THREE.Shape();const B=12.2;s.moveTo(0,1.6);s.lineTo(B*.707-1.1,B*.707);s.lineTo(0,B*1.414-1.6);s.lineTo(-B*.707+1.1,B*.707);s.closePath();const m=mesh(new THREE.ShapeGeometry(s),gm,HX,.045,HZ,g,false);m.rotation.x=-Math.PI/2;}
 {const m=mesh(new THREE.CircleGeometry(2.6,20),dirt,HX,.05,HZ,g,false);m.rotation.x=-Math.PI/2;const mm=mesh(new THREE.CircleGeometry(1.6,20),dirt,HX,.055,HZ-8.6,g,false);mm.rotation.x=-Math.PI/2;cyl(1.5,1.7,.18,dirt,HX,.1,HZ-8.6,g,16);box(.6,.03,.15,chalk,HX,.2,HZ-8.6,g,false);}
 for(const a of [Math.PI/4,Math.PI*3/4]){const [x,z]=at(R/2,a);const l=box(.08,.02,R,chalk,x,.06,z,g,false);l.rotation.y=Math.atan2(Math.cos(a),-Math.sin(a));}
 {const s=new THREE.Shape();s.moveTo(-.22,0);s.lineTo(.22,0);s.lineTo(.22,-.22);s.lineTo(0,-.44);s.lineTo(-.22,-.22);s.closePath();const m=mesh(new THREE.ShapeGeometry(s),chalk,HX,.065,HZ+.2,g,false);m.rotation.x=-Math.PI/2;}
 for(const [r,a] of [[12.2,Math.PI/4],[17.25,Math.PI/2],[12.2,Math.PI*3/4]]){const [x,z]=at(r,a);const b=box(.38,.08,.38,chalk,x,.07,z,g);b.rotation.y=Math.PI/4;}
 /* the outfield fence: green boards, a yellow cap, a few ads; foul poles */
 const fg=M(0x2f5a3a,{roughness:.8}),cap=M(0xf2c230,{roughness:.6});const AD=[['SUNNY’S DINER · PIE','#c0392b','#fff6e0'],['WESTHAVEN SAVINGS & LOAN','#1f3a5a','#f4e8c0'],['QUACK’S PHARMACY','#2a7a4a','#ffffff'],['MURPHY’S · ALES','#3a2a1a','#e8c070'],['RISE & SHINE BAKERY','#f2c230','#5a3a1a']];
 const N=18;for(let i=0;i<N;i++){const a0=Math.PI/4+i*(Math.PI/2)/N,a1=a0+(Math.PI/2)/N,am=(a0+a1)/2,[x0,z0]=at(R,a0),[x1,z1]=at(R,a1),[xm,zm]=at(R,am),L=Math.hypot(x1-x0,z1-z0)+.05,ry=Math.atan2(-(z1-z0),x1-x0)+Math.PI;
  const b=box(L,1.6,.12,fg,xm,.8,zm,g);b.rotation.y=ry;const c2=box(L,.08,.18,cap,xm,1.64,zm,g,false);c2.rotation.y=ry;const [xi,zi]=at(R-.08,am);
  if(i%4===1){const ad=AD[(i>>2)%AD.length],t=lmTex(512,96,(c,w,h)=>{c.fillStyle=ad[1];c.fillRect(0,0,w,h);c.fillStyle=ad[2];c.font='400 44px "Archivo Black", Impact, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(ad[0],w/2,h/2+2,w-30);},['Archivo Black']);const m=mesh(new THREE.PlaneGeometry(L-.1,1.2),new THREE.MeshStandardMaterial({map:t,roughness:.8}),xi,.8,zi,g,false);m.rotation.y=ry;}
  const cx0=Math.min(x0,x1),cx1=Math.max(x0,x1),cz0=Math.min(z0,z1),cz1=Math.max(z0,z1);addCol(cx0-.08,cx1+.08,cz0-.08,cz1+.08,1.7);}
 for(const a of [Math.PI/4,Math.PI*3/4]){const [x,z]=at(R+.2,a);cyl(.09,.11,9,cap,x,4.5,z,g,8);}
 /* backstop: three chain-link panels behind home */
 const fm=new THREE.MeshStandardMaterial({map:ctex(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#b8bcc0';c.lineWidth=2.4;for(let i=-64;i<128;i+=10){c.beginPath();c.moveTo(i,0);c.lineTo(i+64,64);c.moveTo(i+64,0);c.lineTo(i,64);c.stroke();}}),transparent:true,alphaTest:.3,side:THREE.DoubleSide,roughness:.6,metalness:.5});
 fm.map.repeat.set(6,4.5);const pm=M(0x9a9ea2,{metalness:.6,roughness:.4});
 for(const [x0,z0,x1,z1] of [[-4.5,5.4,4.5,5.4],[-4.5,5.4,-8.6,1.8],[4.5,5.4,8.6,1.8]]){const L=Math.hypot(x1-x0,z1-z0),m=mesh(new THREE.PlaneGeometry(L,5),fm,HX+(x0+x1)/2,2.5,HZ+(z0+z1)/2,g,false);m.rotation.y=Math.atan2(-(z1-z0),x1-x0);
  for(const [px,pz] of [[x0,z0],[x1,z1]])cyl(.06,.06,5.1,pm,HX+px,2.55,HZ+pz,g,6);box(L,.06,.06,pm,HX+(x0+x1)/2,5,HZ+(z0+z1)/2,g,false).rotation.y=m.rotation.y;
  for(let t=.25;t<=L;t+=.5){const k=t/L;const c=addCol(HX+x0+(x1-x0)*k-.3,HX+x0+(x1-x0)*k+.3,HZ+z0+(z1-z0)*k-.3,HZ+z0+(z1-z0)*k+.3,5);c.noStand=true;}}
 /* bleachers down each line, a dugout in front of each */
 const al=M(0xb8bcc0,{metalness:.7,roughness:.35}),alD=M(0x8a8e92,{metalness:.6,roughness:.5});
 for(const sd of [1,-1]){const a=sd>0?Math.PI/4:Math.PI*3/4,ux=Math.cos(a),uz=-Math.sin(a),nx=sd>0?Math.sin(a):-Math.sin(a),nz=sd>0?Math.cos(a):-Math.cos(a),ry=Math.atan2(-nx,-nz);
  /* a block that faces the field (local +z toward it), standing on a rotated footprint; its top is whatever the local shape says */
  const place=(d,o,grp)=>{grp.position.set(HX+ux*d+nx*o,0,HZ+uz*d+nz*o);grp.rotation.y=ry;g.add(grp);return grp;};
  /* rotated footprints become a grid of small boxes (one big box would shove the goose to its edge) */
  const footCol=(grp,hw,z0,z1,top)=>{const cs=Math.cos(ry),sn=Math.sin(ry);for(let lx=-hw+.4;lx<=hw-.39;lx+=.8)for(let lz=z0+.4;lz<=z1-.39;lz+=.8){const x=grp.position.x+lx*cs+lz*sn,z=grp.position.z-lx*sn+lz*cs;addCol(x-.45,x+.45,z-.45,z+.45,top(lx,lz));}};
  const bg2=place(10,5.6,new THREE.Group());
  for(let r=0;r<5;r++){box(9,.06,.34,al,0,.42+r*.42,-r*.62,bg2);box(9,.05,.3,alD,0,.2+r*.42,-r*.62+.3,bg2,false);}
  for(const x of [-4.4,0,4.4]){const s=box(.08,.08,3.6,alD,x,1.05,-1.25,bg2);s.rotation.x=-.6;cyl(.04,.04,2.6,alD,x,1.3,-2.6,bg2,6);}
  box(9,.05,.05,alD,0,2.95,-3.05,bg2,false);LMAL['bl'+sd]=bg2;
  footCol(bg2,4.5,-2.8,.4,(lx,lz)=>.45+Math.min(4,Math.max(0,Math.round(-lz/.62)))*.42);
  /* dugout: a concrete shell with a bench, between the line and the bleachers */
  const dg=place(6.2,2.4,new THREE.Group()),cm=M(0xb9b3a7,{roughness:.95});
  box(5,1.8,.15,cm,0,.9,-.9,dg);for(const x of [-2.5,2.5])box(.15,1.8,1.9,cm,x,.9,0,dg);box(5.3,.12,2.1,M(0x2f5a3a),0,1.86,0,dg);box(4.6,.1,.4,wood0(),0,.45,-.6,dg);
  footCol(dg,2.6,-1,1,()=>1.92);}
 function wood0(){return M(0x8a6a48,{roughness:.9});}
 /* light towers: four, lit on game nights */
 const lm=new THREE.MeshStandardMaterial({color:0xf4f2ec,emissive:col(0xfff4d8),emissiveIntensity:0,roughness:.4});LMAL.light=lm;
 for(const [r,a] of [[18,Math.PI*.12],[18,Math.PI*.88],[R+3,Math.PI*.36],[R+3,Math.PI*.64]]){const [x,z]=at(r,a);cyl(.16,.24,16,pm,x,8,z,g,8);const hd=new THREE.Group();hd.position.set(x,16.4,z);hd.lookAt(HX,0,HZ-14);g.add(hd);
  box(2.6,1.6,.25,M(0x5a5e62,{metalness:.5}),0,0,0,hd);for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(.7,.6,.06,lm,-.85+i*.85,-.4+j*.8,.16,hd,false);}
 /* scoreboard beyond left-center, and the sign at the gate */
 {const [x,z]=at(R+4.5,Math.PI*.6),sb=new THREE.Group();sb.position.set(x,0,z);sb.rotation.y=Math.atan2(HX-x,HZ-z);g.add(sb);
  for(const sx of [-2.6,2.6])cyl(.14,.16,5,pm,sx,2.5,-.15,sb,8);box(6.4,3.4,.3,M(0x1e3a2a),0,6.3,-.2,sb);
  LMAL.bdraw=(c,w,h)=>{const st=LMAL.st||{v:14,m:0,inn:9,rec:'1–0',live:false};c.fillStyle='#1e3a2a';c.fillRect(0,0,w,h);c.strokeStyle='#f2c230';c.lineWidth=8;c.strokeRect(6,6,w-12,h-12);
   c.textAlign='center';c.fillStyle='#f2c230';c.font='400 34px "Archivo Black", Impact, sans-serif';c.fillText('WESTHAVEN MALLARDS',w/2,52);
   c.font='400 30px "Archivo Black", Impact, sans-serif';c.fillStyle='#f4f2ec';c.textAlign='left';c.fillText('MALLARDS',40,118);c.fillText('VISITORS',40,170);c.textAlign='right';c.fillStyle='#ffb84a';c.font='400 40px "Archivo Black", Impact, sans-serif';c.fillText(String(st.m),w-40,120);c.fillText(String(st.v),w-40,172);
   c.textAlign='center';c.fillStyle='#f4f2ec';c.font='400 20px "Archivo Black", Impact, sans-serif';c.fillText((st.live?'INNING '+st.inn:'FINAL')+'  ·  SEASON '+st.rec,w/2,222);c.fillStyle='#9ac0a0';c.font='400 16px "Archivo Black", Impact, sans-serif';c.fillText(st.live?'GO MALLARDS · PLEASE':'NEXT HOME GAME FRIDAY 6 PM',w/2,250);};
  const t=lmTex(512,272,LMAL.bdraw,['Archivo Black']);LMAL.board={t};mesh(new THREE.PlaneGeometry(6,3.2),new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.35,roughness:.6}),0,6.3,-.04,sb,false);}
 {const sx=HX-20,sz=-153.6,sg=new THREE.Group();sg.position.set(sx,0,sz);g.add(sg);for(const x of [-1.5,1.5])cyl(.06,.06,2.4,pm,x,1.2,0,sg,6);
  const t=lmTex(512,300,(c,w,h)=>{c.fillStyle='#2f5a3a';c.fillRect(0,0,w,h);c.strokeStyle='#f2c230';c.lineWidth=10;c.strokeRect(8,8,w-16,h-16);
   /* the duck: a mallard, green head, white collar, brown chest. Not a goose. */
   const dx=96,dy=150;c.fillStyle='#8a6a48';c.beginPath();c.ellipse(dx,dy+30,62,36,0,0,7);c.fill();c.fillStyle='#6a4a32';c.beginPath();c.ellipse(dx+26,dy+24,30,24,0,0,7);c.fill();c.fillStyle='#f4f2ec';c.fillRect(dx+28,dy-12,26,8);c.fillStyle='#1f7a3a';c.beginPath();c.arc(dx+42,dy-34,24,0,7);c.fill();c.fillStyle='#f2c230';c.beginPath();c.moveTo(dx+62,dy-36);c.lineTo(dx+92,dy-30);c.lineTo(dx+62,dy-24);c.fill();c.fillStyle='#111';c.beginPath();c.arc(dx+48,dy-40,4,0,7);c.fill();
   c.fillStyle='#f2c230';c.textAlign='center';c.font='400 40px "Archivo Black", Impact, sans-serif';c.fillText('MALLARDS',w/2+70,92);c.font='400 20px "Archivo Black", Impact, sans-serif';c.fillStyle='#f4f2ec';c.fillText('HOME OF THE WESTHAVEN',w/2+70,52);
   c.font='16px Georgia, serif';['MASCOT: A MALLARD.','NOT A GOOSE.','PLEASE STOP ASKING.'].forEach((l,k)=>c.fillText(l,w/2+70,150+k*28));c.fillStyle='#9ac0a0';c.font='italic 15px Georgia, serif';c.fillText('Home games Fridays, 6 pm. Free. Always free.',w/2,270);},['Archivo Black']);
  mesh(new THREE.PlaneGeometry(3.2,1.9),new THREE.MeshStandardMaterial({map:t,roughness:.8,side:THREE.DoubleSide}),0,2.1,0,sg,false);const c=addCol(sx-1.6,sx+1.6,sz-.1,sz+.1,3);c.noStand=true;
  LMSPOT.push({x:sx,z:sz+1.2,r:1.8,p:'Read the sign',act:()=>{const n=lmMalGames();showDlg('Westhaven Mallards','Est. 1952. Six league titles (1953, 1953 again on appeal, and four nobody can find the paperwork for). Mascot: a mallard. Not a goose. The mascot costume is in the community center closet; it is a mallard; please stop asking. This season: 1 win (a forfeit), '+(n)+' loss'+(n===1?'':'es')+'.',[['Go Mallards',()=>{}]]);}});}
 /* crowd and players for game nights (hidden otherwise) */
 const cg=new THREE.Group();scene.add(cg);cg.position.y=Y;const MAL=0x2f7a3a,VIS=0x8a8e92;
 for(const sd of [1,-1]){const bl=LMAL['bl'+sd];bl.updateMatrixWorld(true);for(let r=0;r<5;r++)for(let i=0;i<9;i++){if(lmHash(sd*31+r*9+i)<.45)continue;const p=new THREE.Vector3(-4+i+lmHash(i+r)*.4,.46+r*.42,-r*.62).applyMatrix4(bl.matrixWorld);lmDummy(cg,p.x,p.z,lmHash(r*5+i+sd)<.5?MAL:[0xc0392b,0x3a7ab8,0xf2c230,0xe8e3d8][Math.floor(lmHash(i*r+sd)*4)],{sit:true,y:p.y-Y,cap:lmHash(i+sd*r)<.4?0x2f7a3a:0});}}
 for(const [r,a] of [[12.2,Math.PI/4+.05],[18,Math.PI/2],[12.2,Math.PI*3/4-.05],[14,Math.PI*.6],[8.6,Math.PI/2],[26,Math.PI*.3],[28,Math.PI/2],[26,Math.PI*.7]]){const [x,z]=at(r,a);lmDummy(cg,x,z,VIS,{cap:0x5a5e62,pants:0xe8e3d8});}
 lmDummy(cg,HX,HZ-1.1,MAL,{cap:0x1f3a2a,pants:0xe8e3d8});lmDummy(cg,HX+.9,HZ+.4,MAL,{cap:0x1f3a2a,pants:0xe8e3d8});lmDummy(cg,HX,HZ+1.2,0x222222,{cap:0x222222,pants:0x5a5e62});
 mergeStatic(g);LMAL.crowd=mergeStatic(cg);for(const m of LMAL.crowd)m.visible=false;
 LMICONS.push({x:HX,z:HZ-15,ic:'⚾',name:'Mallards Field'});}
function lmMalState(){const n=lmMalGames(),live=dow()===5&&G.time>=18&&G.time<21.5,k=G.day,sc=lmMalScore(k);
 if(live){const f=(G.time-18)/3.5,inn=Math.min(9,1+Math.floor(f*9));return {v:Math.round(sc.v*Math.min(1,f*1.1)),m:f>.6?sc.m:0,inn,rec:'1–'+n,live:true};}
 let dd=(dow()-5+7)%7;if(dd===0&&G.time<21.5)dd=7;const last=k-dd;const ls=lmMalScore(last);return {v:n?ls.v:0,m:n?ls.m:0,inn:9,rec:'1–'+n,live:false};}
DET.slow.push(()=>{if(G.prison)return;const st=lmMalState(),key=JSON.stringify(st);if(key!==LMAL.key){LMAL.key=key;LMAL.st=st;const t=LMAL.board.t,c=t.image.getContext('2d');c.setTransform(c.canvas.width/512,0,0,c.canvas.width/512,0,0);LMAL.bdraw(c,512,272);t.needsUpdate=true;}
 const g=st.live;if(g!==LMAL.game){LMAL.game=g;for(const m of LMAL.crowd)m.visible=g;}
 const nt=lmNight();LMAL.light.emissiveIntensity=g?2.2:0;LMAL.grass.emissiveIntensity=LMAL.dirt.emissiveIntensity=g&&nt>.2?.55:0;
 if(g&&!INSIDE&&LMAL.told!==G.day&&Math.hypot(goose.pos.x-LMAL.hx,goose.pos.z-(LMAL.hz-14))<45){LMAL.told=G.day;toast('<em>Mallards home game.</em>Inning '+st.inn+'. Mallards '+st.m+', Visitors '+st.v+'. The crowd is supportive in the way people are supportive at a funeral.');}});
/* the crowd: a murmur, the organ playing the charge now and then, a groan */
DET.tick.push(dt=>{if(!LMAL.game||INSIDE)return;const P={x:LMAL.hx,y:2,z:LMAL.hz-6},d=Math.hypot(goose.pos.x-P.x,goose.pos.z-P.z);if(d>70)return;LMAL.snd-=dt;
 if(LMAL.snd<=0){const r=Math.random();LMAL.snd=4+Math.random()*6;sNoise(P,{len:3.5,type:'bandpass',f:500+Math.random()*300,q:.8,vol:.18,a:.6});
  if(r<.3){[392,523.25,659.25,783.99,659.25,783.99].forEach((f,i)=>sTone(P,f,f,i===3||i===5?.45:.16,'triangle',.07,[0,.2,.4,.6,1.05,1.25][i]));setTimeout(()=>sNoise(P,{len:1.2,type:'bandpass',f:700,q:1,vol:.32,a:.05}),1600);}
  else if(r<.5){sNoise(P,{len:1.8,type:'lowpass',f:380,q:1.4,vol:.3,a:.2});}}});
/* pennants in downtown windows: GO MALLARDS */
{const t=lmTex(256,96,(c,w,h)=>{c.fillStyle='#2f7a3a';c.beginPath();c.moveTo(0,0);c.lineTo(w,h/2);c.lineTo(0,h);c.closePath();c.fill();c.fillStyle='#f2c230';c.fillRect(0,0,14,h);c.font='400 22px "Archivo Black", Impact, sans-serif';c.textBaseline='middle';c.fillText('GO MALLARDS',22,h/2+1);},['Archivo Black']);
 const pm=new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.4,roughness:.9,side:THREE.DoubleSide});
 for(const [x,y,z,ry] of [[44.2,2.1,-30.86,0],[56.4,2.3,-30.86,0],[69,2.1,-30.86,0],[80.4,2.2,-30.86,0],[98.5,2.2,-20.2,Math.PI],[123,2.2,-20.2,Math.PI]]){const m=mesh(new THREE.PlaneGeometry(.9,.34),pm,x,y,z,scene,false);m.rotation.set(0,ry,-.12);}}

/* =============================== the seasons ===============================
   Pumpkins on porches the week before Halloween (the carved ones light up at night); wreaths on the Main Street
   lampposts and a tree on the plaza from the start of winter to Christmas; flags on the lampposts around the Fourth.
   And one inflatable on one lawn (a ghost in fall, a snowman in winter, a bunny in spring, an eagle-adjacent bird in
   summer) that sags over the day and is plugged back in at five. */
const LMSEA={on:'',g:{},fl:null,flH:null,face:null};
{const PUMP=[],XS=[48,60,78,104,116,128,140];
 for(const h of HOUSES){if(Math.abs(h.x)>180||h.z<-200||h.z>150||!h.bin)continue;const D2=(h.bin[1]-h.z)/h.face-5.4;if(!(D2>1&&D2<12))continue;const L=(lx,lz)=>[h.x+h.face*lx,h.z+h.face*lz];
  const n=1+Math.floor(lmHash(h.x*.7+h.z)*3);for(let k=0;k<n;k++){const [x,z]=L(k===1?2.55:.45-(k===2?.45:0),D2+1.9+(k===2?.25:0));PUMP.push({x,z,s:.8+lmHash(x+z)*.5,f:h.face,lit:lmHash(x*z)<.55});}}
 /* pumpkins: ribbed bodies and stems as instances; the lit ones get a carved face (instanced too) */
 const pg=new THREE.SphereGeometry(.22,12,8);{const p=pg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(z,x);const r=1+Math.cos(a*8)*.05;p.setXYZ(i,x*r,p.getY(i)*.78,z*r);}pg.computeVertexNormals();}
 const pim=new THREE.InstancedMesh(pg,M(0xe07a1a,{roughness:.7}),PUMP.length),sim=new THREE.InstancedMesh(new THREE.CylinderGeometry(.025,.035,.1,5),M(0x4a5a2a),PUMP.length);
 const ft=ctex(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#ffd25a';c.beginPath();c.moveTo(14,24);c.lineTo(24,14);c.lineTo(28,28);c.fill();c.beginPath();c.moveTo(50,24);c.lineTo(40,14);c.lineTo(36,28);c.fill();c.beginPath();c.moveTo(12,38);c.lineTo(52,38);c.lineTo(44,52);c.lineTo(36,46);c.lineTo(28,52);c.lineTo(20,46);c.closePath();c.fill();},false);
 const fmat=new THREE.MeshStandardMaterial({map:ft,transparent:true,alphaTest:.3,emissive:col(0xffa030),emissiveMap:ft,emissiveIntensity:.2,roughness:.8});const lit=PUMP.filter(p=>p.lit);const fim=new THREE.InstancedMesh(new THREE.PlaneGeometry(.26,.2),fmat,lit.length);
 const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();let li=0;
 PUMP.forEach((p,i)=>{const y=groundY(p.x,p.z)+.28*.0+.17*p.s,ry=(p.f>0?0:Math.PI)+(lmHash(p.x)-.5)*.6;q.setFromEuler(e.set(0,ry,0));m4.compose(new THREE.Vector3(p.x,y,p.z),q,new THREE.Vector3(p.s,p.s,p.s));pim.setMatrixAt(i,m4);
  m4.compose(new THREE.Vector3(p.x,y+.2*p.s,p.z),q,new THREE.Vector3(p.s,p.s,p.s));sim.setMatrixAt(i,m4);
  if(p.lit){const fx=p.x+Math.sin(ry)*.205*p.s,fz=p.z+Math.cos(ry)*.205*p.s;m4.compose(new THREE.Vector3(fx,y+.01,fz),q,new THREE.Vector3(p.s,p.s,p.s));fim.setMatrixAt(li++,m4);}});
 for(const im of [pim,sim,fim]){im.castShadow=im!==fim;im.receiveShadow=true;im.visible=false;scene.add(im);}
 LMSEA.g.halloween=[pim,sim,fim];LMSEA.face=fmat;
 /* Christmas: a wreath on every lamppost (both sides), a tree on the plaza with lights and a star */
 const xg=new THREE.Group();scene.add(xg);const wm=M(0x2f5a2a,{roughness:.9}),bow=M(0xc0392b,{roughness:.6});
 for(const x of XS)for(const [z,s] of [[-29.75,1],[-22.25,-1]]){const w=mesh(new THREE.TorusGeometry(.32,.1,6,14),wm,x,3.1,z+s*.12,xg);const b=box(.22,.14,.04,bow,x,2.84,z+s*.24,xg,false);for(let k=0;k<6;k++){const a=k/6*Math.PI*2;sph(.04,bow,x+Math.cos(a)*.32,3.1+Math.sin(a)*.32,z+s*.2,xg,5,4);}}
 const TX=64,TZ=-82.8,TY=groundY(TX,TZ);cyl(.2,.25,.8,M(0x5a3a22),TX,TY+.4,TZ,xg,8);for(let k=0;k<4;k++)cone(2-k*.42,1.9,M(0x2a5a32,{roughness:.9}),TX,TY+1.3+k*1.15,TZ,xg,10);
 const tb=new THREE.MeshStandardMaterial({color:0xffe08a,emissive:col(0xffd060),emissiveIntensity:.3});LMSEA.tbulb=tb;const tcol=[0xff4a3a,0x4ab0ff,0xffd24a,0x6aff7a];
 const trR=y=>{let r=0;for(let j=0;j<4;j++){const c=1.3+j*1.15,R=2-j*.42;if(y>c-.95&&y<c+.95)r=Math.max(r,R*(c+.95-y)/1.9);}return r;};
 for(let k=0;k<60;k++){const t=k/60,h=t*4.6,r=trR(1+h)*.97+.03,a=t*Math.PI*11;sph(.07,k%4?new THREE.MeshStandardMaterial({color:tcol[k%4],emissive:col(tcol[k%4]),emissiveIntensity:.6}):tb,TX+Math.cos(a)*r,TY+1+h,TZ+Math.sin(a)*r,xg,6,4);}
 {const s=new THREE.Shape();for(let k=0;k<10;k++){const r=k%2?.16:.38,a=k/10*Math.PI*2+Math.PI/2;k?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r);}const st=mesh(new THREE.ExtrudeGeometry(s,{depth:.08,bevelEnabled:false}),tb,TX,TY+6.35,TZ-.04,xg,false);}
 const xc=addCol(TX-.4,TX+.4,TZ-.4,TZ+.4,6);xc.noStand=true;xc.h0=6;xc.h=0;LMSEA.xcol=xc;
 LMSEA.g.christmas=mergeStatic(xg);
 /* the Fourth: little flags on the lampposts */
 const fg=new THREE.Group();scene.add(fg);const flt=ctex(96,64,(c,w,h)=>{for(let k=0;k<7;k++){c.fillStyle=k%2?'#f4f2ec':'#b8202a';c.fillRect(0,k*h/7,w,h/7);}c.fillStyle='#1f3a6a';c.fillRect(0,0,w*.42,h*.57);c.fillStyle='#fff';for(let i=0;i<4;i++)for(let j=0;j<3;j++)c.fillRect(5+i*9,5+j*11,3,3);},false);
 const flm=new THREE.MeshStandardMaterial({map:flt,roughness:.8,side:THREE.DoubleSide});
 for(const x of XS)for(const [z,s] of [[-29.75,1],[-22.25,-1]]){const p=cyl(.012,.012,.9,M(0xc9b48a),x+.12,2.55,z,fg,4);p.rotation.z=-.5;const f=mesh(new THREE.PlaneGeometry(.5,.33),flm,x+.42,2.88,z,fg,false);f.rotation.y=Math.PI/2*0;}
 LMSEA.g.fourth=mergeStatic(fg);
 for(const k of ['christmas','fourth'])for(const m of LMSEA.g[k])m.visible=false;
 /* the inflatable: on the lawn of the house nearest the oak (they have the space, and opinions) */
 let best=null,bd=1e9;for(const h of HOUSES){if(!h.bin)continue;const d=Math.hypot(h.x-(-120),h.z-80);if(d<bd&&d>8){bd=d;best=h;}}
 if(best){const D2=(best.bin[1]-best.z)/best.face-5.4,x=best.x+best.face*5,z=best.z+best.face*(D2+3.2),ig=new THREE.Group();ig.position.set(x,groundY(x,z),z);ig.rotation.y=best.face>0?0:Math.PI;scene.add(ig);
  const body=new THREE.Group();ig.add(body);LMSEA.inf={g:ig,body,kinds:{}};
  const mk=(k,fn)=>{const kg=new THREE.Group();body.add(kg);fn(kg);kg.visible=false;LMSEA.inf.kinds[k]=kg;};
  const vinyl=c=>new THREE.MeshStandardMaterial({color:c,roughness:.35,metalness:0});
  mk('Fall',kg=>{const w=vinyl(0xf4f2ec);sph(.9,w,0,1.6,0,kg,14,10).scale.set(1,1.3,1);cone(1.1,1.6,w,0,.8,0,kg,14);for(const sx of [-.3,.3])sph(.14,vinyl(0x111111),sx,2,.82,kg,8,6);sph(.18,vinyl(0x111111),0,1.6,.86,kg,8,6).scale.set(1,1.3,.5);});
  mk('Winter',kg=>{const w=vinyl(0xf8f8f8);sph(.85,w,0,.85,0,kg,14,10);sph(.62,w,0,2.1,0,kg,14,10);sph(.45,w,0,3,0,kg,12,8);cone(.08,.5,vinyl(0xe07a1a),0,3,.62,kg,8).rotation.x=Math.PI/2;cyl(.36,.36,.5,vinyl(0x222222),0,3.55,0,kg,12);box(1.3,.18,.3,vinyl(0xc0392b),0,2.62,0,kg,false);});
  mk('Spring',kg=>{const w=vinyl(0xf2d8e8);sph(.9,w,0,1,0,kg,14,10).scale.set(1,1.1,.9);sph(.55,w,0,2.25,0,kg,12,8);for(const sx of [-.22,.22]){const e=sph(.16,w,sx,3.05,0,kg,8,6);e.scale.set(1,3.2,.6);}for(const sx of [-.18,.18])sph(.07,vinyl(0x222222),sx,2.35,.48,kg,6,4);});
  mk('Summer',kg=>{const b=vinyl(0x6a4a32),w=vinyl(0xf8f8f8);sph(.9,b,0,1.2,0,kg,14,10).scale.set(.9,1.2,.9);sph(.5,w,0,2.6,.1,kg,12,8);cone(.16,.5,vinyl(0xf2c230),0,2.55,.65,kg,8).rotation.x=Math.PI/2;for(const sx of [-1,1]){const wg=box(1.4,.9,.18,b,sx*1.1,1.7,0,kg);wg.rotation.z=sx*-.5;}box(1.2,.1,.08,vinyl(0x1f3a6a),0,.3,.92,kg,false);});
  for(const sx of [-.6,.6]){const t=cyl(.006,.006,1.6,M(0x222222),sx*1.3,.6,-.6,ig,3);t.rotation.z=sx*.8;}
  LMSPOT.push({x,z,r:2,p:'Look at the inflatable',act:()=>{const s=seasonName(),sag=LMSEA.sag||0;showDlg('A lawn inflatable',sag>.5?'It has sagged into a heap of '+(s==='Winter'?'snowman':s==='Fall'?'ghost':s==='Spring'?'bunny':'bird')+'. At five o’clock someone will come out and plug it back in, and it will rise, slowly, with great dignity, and begin sagging again.':'It is fully inflated and enormous. The fan hums. It is the proudest thing on this street and it knows it.',[['Okay',()=>{}]]);}});}}
function lmSeaKey(){const y=yday(),s=seasonName();if(y>=1&&y<=7)return 'halloween';if(y>=13&&y<=24)return 'christmas';if(y>=38&&y<=41)return 'fourth';return s;}
DET.slow.push(()=>{const k=lmSeaKey();if(k!==LMSEA.on){LMSEA.on=k;for(const n in LMSEA.g)for(const m of LMSEA.g[n])m.visible=n===k;LMSEA.xcol.h=k==='christmas'?6:0;}
 const nt=lmNight();LMSEA.face.emissiveIntensity=.2+nt*2.6;LMSEA.tbulb.emissiveIntensity=.3+nt*2;
 const I=LMSEA.inf;if(I){const s=seasonName();for(const n in I.kinds)I.kinds[n].visible=n===s;const t=G.time;/* up at 17, sags until noon, a heap until 5 */const sag=t>=17?0:t<12?(t+7)/19:1;LMSEA.sag=sag;
  I.body.scale.set(1+sag*.25,1-sag*.82,1+sag*.25);I.body.rotation.z=sag*.12;I.body.rotation.x=sag*.18;}});

/* =============================== goose-proofing ===============================
   The more trouble you cause (SAVE.lmInf), the harder Westhaven tries. Four stages, built as they arrive, never taken down:
   1 NO GEESE signs; 2 plastic owls on the Main Street roofs and a scarecrow by the bank; 3 bird spikes (rooflines, and the
   plaza benches); 4 netting over the storefronts and NEIGHBORHOOD GOOSE WATCH signs. */
if(SAVE.lmProof===undefined)SAVE.lmProof=0;
const LMPROOF={built:0,th:[40,120,260,480]};
/* the diner row, building by building (front at z −31) */
const lmRow=()=>CL.filter(c=>c.z1>-31.3&&c.z1<-30.5&&c.x0>=39&&c.x1<=88&&c.z0<-38&&c.h>4);
function lmNoGeeseTex(lines,bg,fg){return lmTex(256,320,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.lineWidth=8;c.strokeRect(8,8,w-16,h-16);c.save();c.fillStyle='#222';lmGoosePath(c,w/2-30,140,1.05);c.fill();c.restore();
 c.strokeStyle='#c0392b';c.lineWidth=16;c.beginPath();c.arc(w/2,110,80,0,7);c.stroke();c.beginPath();c.moveTo(w/2-57,53);c.lineTo(w/2+57,167);c.stroke();
 c.fillStyle=fg;c.textAlign='center';lines.forEach((l,k)=>{c.font=(k?'700 22px':'900 38px')+' "Archivo Black", Impact, Arial';c.fillText(l,w/2,236+k*32,w-30);});},['Archivo Black']);}
function lmPostSign(p,x,z,ry,tex,w=.5,h=.62){const g=new THREE.Group();g.position.set(x,groundY(x,z),z);g.rotation.y=ry;p.add(g);cyl(.03,.03,2.2,M(0x8a8e92,{metalness:.6,roughness:.4}),0,1.1,-.03,g,6);
 mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:.5,side:THREE.DoubleSide}),0,1.85,0,g,false);const c=addCol(x-.05,x+.05,z-.05,z+.05,2.2);c.noStand=true;return g;}
const LMPST=[
 ()=>{const g=new THREE.Group();scene.add(g);const T=[lmNoGeeseTex(['NO GEESE','ORDINANCE 14-B'],'#f4f2ec','#222'),lmNoGeeseTex(['NO GEESE','THIS MEANS YOU'],'#f4f2ec','#222'),lmNoGeeseTex(['NO GEESE','BEYOND THIS POINT'],'#f4f2ec','#222')];
  [[54,-20.85,Math.PI],[86,-20.85,Math.PI],[98,-20.85,Math.PI],[134,-20.85,Math.PI],[55,-76.9,0],[69.5,-76.9,0]].forEach(([x,z,ry],i)=>lmPostSign(g,x,z,ry,T[i%3]));mergeStatic(g);
  return '<em>New signs downtown.</em>NO GEESE. The council voted six to one. Nobody will say who the one was.';},
 ()=>{const g=new THREE.Group();scene.add(g);const ob=M(0x6a4a32,{roughness:.5}),ol=M(0x8a6a48,{roughness:.5}),ey=M(0xf2c230,{roughness:.3}),bk=M(0x111111);
  for(const b of lmRow())for(const f of (b.x1-b.x0>11?[.25,.75]:[.5])){const x=b.x0+(b.x1-b.x0)*f,y=colTop(b,x,-31.2);const og=new THREE.Group();og.position.set(x,y,-31.25);og.rotation.y=x>65?.5:-.4;og.scale.setScalar(1.8);g.add(og);
   sph(.17,ob,0,.2,0,og,10,8).scale.set(1,1.35,.9);sph(.13,ol,0,.47,0,og,10,8);for(const sx of [-.055,.055]){mesh(new THREE.CircleGeometry(.045,10),ey,sx,.49,.12,og,false);mesh(new THREE.CircleGeometry(.02,8),bk,sx,.49,.125,og,false);}
   for(const sx of [-.08,.08])cone(.03,.08,ob,sx,.6,0,og,4);cone(.02,.05,M(0xc9a24c),0,.44,.13,og,4).rotation.x=Math.PI/2;}
  /* the scarecrow: in the grass behind the plaza, facing the bank */
  {const x=63,z=-89.2,sg=new THREE.Group();sg.position.set(x,groundY(x,z),z);g.add(sg);const wd=M(0x8a6a48,{roughness:.9});cyl(.05,.05,2.4,wd,0,1.2,0,sg,6);box(1.6,.07,.07,wd,0,1.75,0,sg);
   box(.62,.7,.28,M(0xb8202a,{roughness:.95}),0,1.55,0,sg);for(let k=0;k<4;k++)box(.62,.04,.29,M(0x2a2a2a),0,1.28+k*.18,0,sg,false);for(const sx of [-.55,.55])box(.5,.18,.2,M(0xb8202a),sx,1.75,0,sg);
   sph(.2,M(0xe8d8a8,{roughness:1}),0,2.08,0,sg,10,8);cyl(.42,.42,.03,M(0xd8c07a),0,2.22,0,sg,14);cyl(.18,.2,.18,M(0xd8c07a),0,2.32,0,sg,12);
   for(const sx of [-.8,.8])for(let k=0;k<3;k++){const s=cyl(.008,.008,.2,M(0xe8d070),sx,1.66,-.06+k*.06,sg,3);s.rotation.z=sx*.4;}
   const st=lmTex(256,96,(c,w,h)=>{c.fillStyle='#d8c8a0';c.fillRect(0,0,w,h);c.fillStyle='#2a2420';c.font='400 30px "Permanent Marker", cursive';c.textAlign='center';c.textBaseline='middle';c.fillText('GEESE: TURN BACK',w/2,h/2,w-16);},['Permanent Marker']);
   mesh(new THREE.PlaneGeometry(.7,.26),new THREE.MeshStandardMaterial({map:st,roughness:.9,side:THREE.DoubleSide}),0,1.2,.16,sg,false);const c=addCol(x-.1,x+.1,z-.1,z+.1,2.3);c.noStand=true;}
  mergeStatic(g);return '<em>Plastic owls.</em>There are owls on the roofs of Main Street now, and a scarecrow behind the bank. Two of the owls are facing the wrong way. You checked.';},
 ()=>{const t=ctex(128,32,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#c8ccd0';c.lineWidth=2;for(let x=2;x<w;x+=6){c.beginPath();c.moveTo(x,h);c.lineTo(x-4+Math.sin(x)*3,0);c.moveTo(x,h);c.lineTo(x+4,2);c.stroke();}c.fillStyle='#9a9ea2';c.fillRect(0,h-4,w,4);});
  const sm=new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.3,side:THREE.DoubleSide,metalness:.6,roughness:.4});const g=new THREE.Group();scene.add(g);
  t.repeat.set(1,1);for(const b of lmRow())for(let x=b.x0;x<b.x1-.1;x+=2){const L=Math.min(2,b.x1-x),y=colTop(b,x+L/2,-31.2);mesh(new THREE.PlaneGeometry(L,.14),sm,x+L/2,y+.07,-31.12,g,false);}
  for(const bx of [60,68]){mesh(new THREE.PlaneGeometry(1.7,.12),sm,bx,.92,-80.32,g,false);}
  mergeStatic(g);return '<em>Bird spikes.</em>Along the rooflines on Main Street, and on the backs of the plaza benches. The benches are now for nobody.';},
 ()=>{const nt=ctex(64,64,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='rgba(40,44,40,.85)';c.lineWidth=1.6;for(let i=0;i<=w;i+=8){c.beginPath();c.moveTo(i,0);c.lineTo(i,h);c.moveTo(0,i);c.lineTo(w,i);c.stroke();}});
  const nm=new THREE.MeshStandardMaterial({map:nt,transparent:true,alphaTest:.25,side:THREE.DoubleSide,roughness:1,depthWrite:false});const g=new THREE.Group();scene.add(g);
  for(const b of lmRow()){const W=b.x1-b.x0-.2,y=colTop(b,(b.x0+b.x1)/2,-31.2)-.15;if(y<4)continue;const m=mesh(new THREE.PlaneGeometry(W,y-3.3),nm.clone(),(b.x0+b.x1)/2,3.3+(y-3.3)/2,-30.62,g,false);m.material.map=nt.clone();m.material.map.needsUpdate=true;m.material.map.repeat.set(W/.5,(y-3.3)/.5);}
  const wt=lmTex(256,320,(c,w,h)=>{c.fillStyle='#f2c230';c.fillRect(0,0,w,h);c.fillStyle='#111';c.textAlign='center';c.font='900 26px "Archivo Black", Impact, Arial';c.fillText('NEIGHBORHOOD',w/2,52,w-24);c.font='900 54px "Archivo Black", Impact, Arial';c.fillText('GOOSE',w/2,108);c.fillText('WATCH',w/2,162);
   c.beginPath();c.ellipse(w/2,226,70,34,0,0,7);c.lineWidth=8;c.stroke();c.beginPath();c.arc(w/2,226,20,0,7);c.fill();c.font='700 18px "Archivo Black", Impact, Arial';c.fillText('WE ARE WATCHING',w/2,292);},['Archivo Black']);
  for(const [x,z,ry] of [[46,-20.85,Math.PI],[112,-20.85,Math.PI],[62,-76.9,0]])lmPostSign(g,x,z,ry,wt);
  mergeStatic(g);return '<em>Goose Watch.</em>Netting over the storefronts on Main Street, and NEIGHBORHOOD GOOSE WATCH signs. Nobody has said it’s about you. Nobody has to.';}];
function lmProofUp(quiet){while(LMPROOF.built<SAVE.lmProof){const msg=LMPST[LMPROOF.built]();LMPROOF.built++;if(!quiet)toast(msg);}}
lmProofUp(true);
DET.slow.push(()=>{if(G.prison)return;let s=SAVE.lmProof;while(s<4&&SAVE.lmInf>=LMPROOF.th[s])s++;if(s>SAVE.lmProof){SAVE.lmProof=s;lmProofUp(false);}});

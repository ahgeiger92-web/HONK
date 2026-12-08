/* ---------- set dressing: every room gets dense, themed detail ----------
   Runs once, after every interior exists. sdScan() rasterises a room's own geometry into a 0.25 m grid of
   0.25 m height bands, so new things only go where nothing already is (and never in the doorway, or on people).
   A theme (SDT) picks the floor finish, a feature wall, the ceiling (beams, ducts, lights), what hangs on the walls,
   what stands against them, furniture groups for the open floor, the clutter that goes on every flat surface,
   and the room's light tint (I.amb, read by timeUpdate). Everything a room gets is merged by material. */
const SDC=.25,SDB=.25,SDN=13,SDH=3.2;
const sdBits=(b0,b1)=>{b0=Math.max(0,b0);b1=Math.min(SDN-1,b1);return b1<b0?0:((1<<(b1+1))-1)&~((1<<b0)-1);};
function sdRange(S,x0,x1,z0,z1){return [Math.max(0,Math.floor((x0+S.w/2)/SDC)),Math.min(S.nx-1,Math.floor((x1+S.w/2-1e-4)/SDC)),Math.max(0,Math.floor((z0+S.d/2)/SDC)),Math.min(S.nz-1,Math.floor((z1+S.d/2-1e-4)/SDC))];}
function sdMark(S,x0,x1,z0,z1,y0,y1,top){const [i0,i1,j0,j1]=sdRange(S,x0,x1,z0,z1);if(i0>i1||j0>j1)return;const bits=sdBits(Math.floor(y0/SDB),Math.floor(y1/SDB));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const k=j*S.nx+i;S.B[k]|=bits;if(top&&y1>S.T[k])S.T[k]=y1;}}
function sdFree(S,x0,x1,z0,z1,y0,y1){if(x0<-S.w/2-1e-3||x1>S.w/2+1e-3||z0<-S.d/2-1e-3||z1>S.d/2+1e-3)return false;const [i0,i1,j0,j1]=sdRange(S,x0,x1,z0,z1);const bits=sdBits(Math.floor(y0/SDB),Math.floor(y1/SDB));
 for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++)if(S.B[j*S.nx+i]&bits)return false;return true;}
function sdScan(I){const w=I.w,d=I.d,nx=Math.round(w/SDC),nz=Math.round(d/SDC);const S={I,w,d,nx,nz,B:new Uint16Array(nx*nz),T:new Float32Array(nx*nz),surf:[]};
 const ox=I.X(0),oz=I.Z(0),v=new THREE.Vector3();I.bg.updateMatrixWorld(true);
 // the shell's own faces lie exactly on the room's edge, so sdRange drops them; floor (<.09) and ceiling things (>2.35) are skipped
 for(const m of I.mv||[])m.g.updateMatrixWorld(true);for(const root of [I.bg,...(I.mv||[]).map(m=>m.g)])root.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.position)return;const p=o.geometry.attributes.position,ix=o.geometry.index,n=ix?ix.count:p.count,m=o.matrixWorld;
  for(let t=0;t+2<n;t+=3){let y0=99,y1=-99,x0=99,x1=-99,z0=99,z1=-99;
   for(let k=0;k<3;k++){v.fromBufferAttribute(p,ix?ix.getX(t+k):t+k).applyMatrix4(m);const x=v.x-ox,z=v.z-oz;if(v.y<y0)y0=v.y;if(v.y>y1)y1=v.y;if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}
   if(y1<.09||y0>2.35)continue;sdMark(S,x0,x1,z0,z1,y0,Math.min(y1,3.2),true);}});
 // people, animals and loose objects standing in the room; the doorway and the walk in
 for(const o of scene.children){if(o===I.bg||o.isLight||(o.isMesh&&o.geometry&&o.geometry.type==='PlaneGeometry'))continue;const x=o.position.x-ox,z=o.position.z-oz;
  if(Math.abs(x)<w/2&&Math.abs(z)<d/2)sdMark(S,x-.5,x+.5,z-.5,z+.5,0,2.3,false);}
 sdMark(S,-1.5,1.5,d/2-3.2,d/2,0,3.2,false);return S;}

/* ---------- textures ---------- */
const SDTX={},SDMM=new Map();const sdMat=(t,r=.8)=>{const k=t.uuid+r;let m=SDMM.get(k);if(!m){m=new THREE.MeshStandardMaterial({map:t,roughness:r});SDMM.set(k,m);}return m;};const sdT=(k,f)=>SDTX[k]||(SDTX[k]=f());
const SDTITLE=[['BREAD RIOT','LIVE · FRIDAY'],['THE HONKERS','ONE NIGHT ONLY'],['POND SCUM','ALL AGES'],['LOOSE GRAVEL','$5 AT THE DOOR'],['WET FEATHERS','WESTHAVEN GRANGE'],['NO THUMBS','FAREWELL TOUR'],
 ['GOOSE STEP','SAT · 9 PM'],['THE MALLARDS','REUNION SHOW'],['SQUAWK BOX','ACOUSTIC SET'],['MIGRATION','HEADING SOUTH'],['DOWN BELOW','THE BASEMENT'],['BREADCRUMBS','BRING YOUR OWN']];
function sdPoster(i){return sdT('pos'+i,()=>ctex(128,180,(g,w,h)=>{const P=[['#f2c230','#1d1916','#c0392b'],['#e8dcc0','#1d1916','#2c5fa8'],['#c0392b','#f4e8d0','#1d1916'],['#2a9d8f','#f4e8d0','#e76f51'],['#1d1916','#f2c230','#e8dcc0'],['#8e44ad','#f6d365','#1d1916'],['#f4e8d0','#2b2b2b','#d35400']][i%7];
 g.fillStyle=P[0];g.fillRect(0,0,w,h);g.fillStyle=P[2];const s=i%5;
 if(s===0){g.beginPath();g.arc(w/2,h*.4,40,0,7);g.fill();g.fillStyle=P[0];g.beginPath();g.arc(w/2,h*.4,24,0,7);g.fill();g.fillStyle=P[2];g.beginPath();g.arc(w/2,h*.4,10,0,7);g.fill();}
 else if(s===1){for(let k=0;k<7;k++)g.fillRect(0,16+k*14,w,7);}
 else if(s===2){g.beginPath();g.ellipse(w*.46,h*.5,38,20,0,0,7);g.fill();g.fillRect(w*.6,h*.2,11,50);g.beginPath();g.arc(w*.645,h*.2,12,0,7);g.fill();g.fillStyle=P[1];g.fillRect(w*.7,h*.18,16,6);}
 else if(s===3){g.beginPath();g.moveTo(w/2,14);g.lineTo(w-12,h*.64);g.lineTo(12,h*.64);g.fill();g.fillStyle=P[0];g.beginPath();g.arc(w/2,h*.46,14,0,7);g.fill();}
 else{for(let k=0;k<5;k++){g.fillStyle=k%2?P[2]:P[1];g.beginPath();g.arc(w/2,h*.42,48-k*9,0,7);g.fill();}}
 const [a,b]=SDTITLE[i%SDTITLE.length];g.fillStyle=P[1];g.textAlign='center';g.font='900 20px Impact, Arial';g.fillText(a,w/2,h*.8,w-12);g.font='bold 10px Arial';g.fillText(b,w/2,h*.9,w-12);
 g.strokeStyle=P[1];g.lineWidth=3;g.strokeRect(5,5,w-10,h-10);},false));}
function sdFlash(i){return sdT('fl'+i,()=>ctex(128,170,(g,w,h)=>{g.fillStyle='#efe4c8';g.fillRect(0,0,w,h);const C=['#c0392b','#1d1916','#2a7a4a','#2c5fa8','#e0a020'];
 for(let r=0;r<3;r++)for(let c=0;c<2;c++){const x=34+c*60,y=32+r*52,k=(i+r*2+c)%6;g.fillStyle=C[(i+r+c)%5];g.strokeStyle='#1d1916';g.lineWidth=2.5;g.beginPath();
  if(k===0){g.moveTo(x,y+14);g.bezierCurveTo(x-26,y-6,x-8,y-22,x,y-8);g.bezierCurveTo(x+8,y-22,x+26,y-6,x,y+14);}
  else if(k===1){for(let q=0;q<10;q++){const a=q*Math.PI/5-Math.PI/2,rr=q%2?8:18;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();}
  else if(k===2){g.moveTo(x-3,y-20);g.lineTo(x+3,y-20);g.lineTo(x+2,y+8);g.lineTo(x+10,y+8);g.lineTo(x+10,y+11);g.lineTo(x-10,y+11);g.lineTo(x-10,y+8);g.lineTo(x-2,y+8);g.closePath();}
  else if(k===3){g.arc(x,y,16,0,7);}
  else if(k===4){g.moveTo(x-20,y);g.quadraticCurveTo(x-6,y-16,x+4,y-4);g.lineTo(x+18,y-12);g.lineTo(x+12,y+2);g.quadraticCurveTo(x,y+14,x-20,y);}
  else{g.moveTo(x,y-18);g.lineTo(x+14,y);g.lineTo(x,y+18);g.lineTo(x-14,y);g.closePath();}
  g.fill();g.stroke();}
 g.fillStyle='#1d1916';g.font='bold 11px Georgia';g.textAlign='center';g.fillText(['FLASH · SHEET '+(i+1),'WALK-INS WELCOME','NO REFUNDS','ASK ABOUT GEESE'][i%4],w/2,h-8);},false));}
function sdBoard(kind){return sdT('bd'+kind,()=>ctex(256,150,(g,w,h)=>{
 if(kind==='white'){g.fillStyle='#f6f7f4';g.fillRect(0,0,w,h);const C=['#2c5fa8','#c0392b','#2a7a4a','#1d1916'];g.lineWidth=2.5;for(let k=0;k<9;k++){g.strokeStyle=C[k%4];g.beginPath();const x=16+Math.random()*180,y=16+Math.random()*110;g.moveTo(x,y);for(let q=0;q<5;q++)g.lineTo(x+q*12+Math.random()*6,y+Math.random()*10-5);g.stroke();}
  g.strokeStyle='#2c5fa8';g.strokeRect(150,20,80,50);g.fillStyle='#c0392b';g.font='bold 18px Arial';g.fillText('Q3: NO GEESE',20,135);}
 else if(kind==='cork'){g.fillStyle='#b8895a';g.fillRect(0,0,w,h);for(let k=0;k<400;k++){g.fillStyle=Math.random()<.5?'#a87a4c':'#c89a68';g.fillRect(Math.random()*w,Math.random()*h,2,2);}
  const C=['#f4f1e6','#f6e27a','#9ad0f0','#f4a6b8','#b8e0a0'];for(let k=0;k<11;k++){const x=8+Math.random()*200,y=6+Math.random()*96;g.fillStyle=C[k%5];g.fillRect(x,y,34+Math.random()*16,40+Math.random()*10);g.fillStyle='#555';for(let l=0;l<4;l++)g.fillRect(x+4,y+10+l*7,24,2);g.fillStyle='#c0392b';g.beginPath();g.arc(x+18,y+4,3,0,7);g.fill();}}
 else if(kind==='chalk'||kind==='diner'){g.fillStyle=kind==='chalk'?'#24302a':'#1d1916';g.fillRect(0,0,w,h);g.fillStyle=kind==='chalk'?'#f2efe4':'#f2c230';g.textAlign='left';g.font='bold 15px Georgia';
  const L=kind==='chalk'?[['SOURDOUGH','4'],['CROISSANT','3'],['BAGUETTE','5'],['CINNAMON ROLL','4'],['DAY-OLD (FOR BIRDS)','1']]:[['GLAZED','2'],['CRULLER','2'],['BOSTON CREAM','3'],['COFFEE','1'],['REFILLS','ASK']];
  g.font='bold 20px Georgia';g.fillText(kind==='chalk'?'TODAY':'MENU',14,26);g.font='14px Georgia';L.forEach(([a,b],k)=>{g.fillText(a,14,52+k*20);g.textAlign='right';g.fillText(b,w-14,52+k*20);g.textAlign='left';});}
 else if(kind==='kid'){g.fillStyle='#fffdf4';g.fillRect(0,0,w,h);const C=['#e74c3c','#f1c40f','#3498db','#2ecc71','#9b59b6'];g.lineWidth=5;for(let k=0;k<4;k++){g.strokeStyle=C[k];g.beginPath();g.arc(30+k*62,60,22,0,7);g.stroke();g.fillStyle=C[(k+2)%5];g.fillRect(14+k*62,94,34,36);g.fillStyle='#1d1916';g.font='bold 10px Arial';g.fillText(['MY DOG','A GOOSE','MOM','SUN'][k],18+k*62,146);}}
 else if(kind==='marble'){g.fillStyle='#f2f1ee';g.fillRect(0,0,w,h);g.strokeStyle='rgba(120,120,128,.55)';for(let k=0;k<9;k++){g.lineWidth=.6+Math.random()*1.6;g.beginPath();let x=Math.random()*w,y=0;g.moveTo(x,y);while(y<h){x+=Math.random()*30-15;y+=8+Math.random()*12;g.lineTo(x,y);}g.stroke();}}
 },true));}
function sdNeon(text,c){return sdT('ne'+text,()=>{const t=ctex(512,128,(g,w,h)=>{g.fillStyle='#120e14';g.fillRect(0,0,w,h);g.textAlign='center';g.textBaseline='middle';g.font='italic 900 76px "Arial Black", Arial';g.shadowColor=c;g.shadowBlur=26;g.strokeStyle=c;g.lineWidth=7;g.strokeText(text,w/2,h/2+4,w-30);g.shadowBlur=8;g.strokeStyle='#ffffff';g.lineWidth=2.5;g.strokeText(text,w/2,h/2+4,w-30);},false);return t;});}
function sdFloorTex(kind){return sdT('fl_'+kind,()=>ctex(256,256,(g,w,h)=>{
 if(kind==='concrete'){g.fillStyle='#a9a6a0';g.fillRect(0,0,w,h);for(let k=0;k<1400;k++){const v=150+Math.random()*40|0;g.fillStyle=`rgba(${v},${v-2},${v-6},.35)`;g.fillRect(Math.random()*w,Math.random()*h,3+Math.random()*10,2+Math.random()*6);}
  for(let k=0;k<6;k++){const v=125+Math.random()*30|0;g.fillStyle=`rgba(${v},${v},${v-4},.18)`;g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,30+Math.random()*50,20+Math.random()*40,Math.random()*3,0,7);g.fill();}g.fillStyle='rgba(80,78,74,.5)';g.fillRect(0,0,w,1.5);g.fillRect(0,0,1.5,h);}
 else if(kind==='checker'){for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?'#1f1f22':'#f1efe8';g.fillRect(x*64,y*64,64,64);}}
 else if(kind==='carpet'){g.fillStyle='#5a1830';g.fillRect(0,0,w,h);g.strokeStyle='#c9a24c';g.lineWidth=3;for(let y=0;y<2;y++)for(let x=0;x<2;x++){const cx=x*128+64,cy=y*128+64;g.beginPath();g.moveTo(cx,cy-40);g.lineTo(cx+40,cy);g.lineTo(cx,cy+40);g.lineTo(cx-40,cy);g.closePath();g.stroke();g.fillStyle='#1e4a5a';g.beginPath();g.arc(cx,cy,12,0,7);g.fill();g.fillStyle='#e07a3a';g.beginPath();g.arc(cx+64,cy+64,7,0,7);g.fill();}}
 else if(kind==='rug1'||kind==='rug2'||kind==='rug3'){const P={rug1:['#8a8a86','#9a9a96'],rug2:['#c9b48a','#b29a70'],rug3:['#3a5a7a','#e8dcc0']}[kind];g.fillStyle=P[0];g.fillRect(0,0,w,h);
  if(kind==='rug3'){g.strokeStyle=P[1];g.lineWidth=6;g.strokeRect(14,14,w-28,h-28);g.lineWidth=2;g.strokeRect(26,26,w-52,h-52);for(let k=0;k<4;k++){g.beginPath();g.arc(w/2,h/2,20+k*18,0,7);g.stroke();}}else for(let y=0;y<h;y+=4){g.fillStyle=y%8?P[1]:P[0];g.fillRect(0,y,w,2);}}
 },true));}
function sdWallTex(kind){return sdT('wa_'+kind,()=>ctex(256,256,(g,w,h)=>{
 if(kind==='woodslat'){for(let y=0;y<h;y+=16){const v=150+Math.random()*50|0;g.fillStyle=`rgb(${v},${v*.62|0},${v*.38|0})`;g.fillRect(0,y,w,15);g.fillStyle='rgba(60,30,10,.25)';for(let k=0;k<6;k++)g.fillRect(Math.random()*w,y+2+Math.random()*10,30+Math.random()*60,1);g.fillStyle='#3a2414';g.fillRect(0,y+15,w,1);}}
 else if(kind==='stone'){g.fillStyle='#8e8e8c';g.fillRect(0,0,w,h);for(let y=-16;y<h;y+=16)for(let x=-32;x<w;x+=32){const v=120+Math.random()*40|0;g.fillStyle=`rgb(${v},${v},${v-2})`;g.save();g.translate(x+((y/16)%2)*16,y);g.rotate(.5);g.fillRect(0,0,30,7);g.restore();}}
 else if(kind==='bamboo'){g.fillStyle='#b89a5a';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=16){g.fillStyle=x%32?'#c8aa68':'#a88a4a';g.fillRect(x+1,0,14,h);g.fillStyle='rgba(70,50,20,.5)';for(let y=(x*7)%40;y<h;y+=48)g.fillRect(x+1,y,14,3);}}
 else if(kind==='paneling'){g.fillStyle='#4a2c1a';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){g.fillStyle='#5a3620';g.fillRect(x+3,8,26,h-16);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(x,0,2,h);}}
 },true));}

/* ---------- small shared shapes ---------- */
let SDCUR=null;const _sdv=new THREE.Vector3(),_sde=new THREE.Euler();
function sdWorld(g,lx,ly,lz){SDCUR.dg.updateMatrixWorld(true);_sdv.set(lx,ly,lz).applyMatrix4(g.matrixWorld);_sde.setFromRotationMatrix(g.matrixWorld,'YXZ');return [_sdv.x,_sdv.y,_sdv.z,_sde.y];}
function sdSeat(g,lx,ly,lz,kind){if(!SDCUR)return;const [x,y,z,r]=sdWorld(g,lx,ly,lz);SDCUR.seats.push({x,y,z,rot:r,kind});}// someone can sit here, facing the group's +z
function sdSpot(g,lx,lz,ry=Math.PI){if(!SDCUR)return;const [x,,z,r]=sdWorld(g,lx,0,lz);SDCUR.spots.push({x,z,rot:r+ry});}// someone can stand here, facing the group's -z (at the thing)
const sdG=(p,x,y,z,ry=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g;};
const SDLEAF=new THREE.SphereGeometry(1,6,4);
function sdLeaf(p,x,y,z,s,rx,ry,rz,hex=0x3f7a3a){const m=mesh(SDLEAF,M(hex,{roughness:.85}),x,y,z,p,false);m.scale.set(s*.45,s*.08,s);m.rotation.set(rx,ry,rz);return m;}
function sdPot(p,x,z,r,h,hex){lathe('sdpot',[[0,0],[.8,0],[1,.92],[1.06,1],[.94,1],[.9,.96],[0,.96]],M(hex,{roughness:.5}),x,0,z,p,14).scale.set(r,h,r);cyl(r*.88,r*.88,.02,M(0x4a3426,{roughness:1}),x,h*.95,z,p,10);}
function sdPlant(p,x,z,kind,s=1){// fiddle leaf (tall), snake plant, palm, bush
 if(kind==='fig'){sdPot(p,x,z,.22*s,.42*s,pick([0xe8e4dc,0x2b2b2b,0xb5651d]));const st=M(0x5a4030);cyl(.02,.03,1.3*s,st,x,.42*s+.65*s,z,p,6);for(let k=0;k<16;k++){const a=k*2.4,y=(.7+k*.07)*s,r=(.14+.1*Math.sin(k))*s;sdLeaf(p,x+Math.cos(a)*r,y,z+Math.sin(a)*r,.17*s,.5*Math.sin(k*1.7),a,.7,pick([0x3f7a3a,0x356b31,0x4a8a42]));}}
 else if(kind==='snake'){sdPot(p,x,z,.17*s,.3*s,pick([0xf4f2ec,0x8a5a3a,0x2b2b2b]));for(let k=0;k<9;k++){const a=k*2.1,r=.05*s,m=cone(.045*s,(.6+.35*Math.sin(k*3))*s,M(k%2?0x3d6b3a:0x5a7a3a,{roughness:.8}),x+Math.cos(a)*r,.3*s+(.3+.17*Math.sin(k*3))*s,z+Math.sin(a)*r,p,4);m.rotation.set(Math.sin(a)*.18,a,Math.cos(a)*.18);m.scale.z=.35;}}
 else if(kind==='palm'){sdPot(p,x,z,.26*s,.45*s,0x8a6a3a);const tr=M(0x7a5a3a,{roughness:.9});for(let k=0;k<3;k++){const m=cyl(.035,.05,1.2*s,tr,x+(k-1)*.08,.45*s+.6*s,z+(k%2)*.06,p,6);m.rotation.z=(k-1)*.18;}
  for(let k=0;k<12;k++){const a=k*.52,y=1.55*s+(k%3)*.1;const l=sdLeaf(p,x+Math.cos(a)*.38*s,y-.08,z+Math.sin(a)*.38*s,.5*s,0,-a,.45,0x4a8a3a);l.scale.set(.09*s,.03*s,.5*s);l.rotation.set(.35,Math.PI/2-a,0);}}
 else{sdPot(p,x,z,.2*s,.32*s,pick([0xc8b8a0,0x6a8a9a]));for(let k=0;k<7;k++){const a=k*.9;sph(.13*s,M(pick([0x4a7a3a,0x5a8a42,0x3f6a34]),{roughness:.9}),x+Math.cos(a)*.1*s,.42*s+(k%3)*.08*s,z+Math.sin(a)*.1*s,p,7,5);}}}
function sdBook(p,x,y,z,ry){const g=sdG(p,x,y,z,ry);let yy=0;const n=2+Math.floor(Math.random()*3);for(let k=0;k<n;k++){const w=.18+Math.random()*.08,t=.03+Math.random()*.025;roundedBox(w,t,w*1.35,.004,M(pick([0xc0392b,0x2c5fa8,0x27ae60,0xf2c230,0x2b2b2b,0xe8dcc8,0x16a085]),{roughness:.8}),(Math.random()-.5)*.02,yy+t/2,0,g,false).rotation.y=(Math.random()-.5)*.3;yy+=t;}return g;}
const SDCL={// clutter: things that sit on a surface at height y
 books:(p,x,y,z)=>sdBook(p,x,y,z,Math.random()*3),
 vase:(p,x,y,z)=>{lathe('sdvase',[[0,0],[.05,0],[.075,.08],[.06,.17],[.035,.2],[.04,.23],[0,.23]],M(pick([0xf4f2ec,0x2c5fa8,0xc8a878,0x2b2b2b]),{roughness:.3}),x,y,z,p,12);const fc=pick([0xe8eef4,0xd8a8c8,0x9ac0e0,0xf2e2a0]);for(let k=0;k<7;k++)sph(.045,M(k<5?fc:0x5a8a42,{roughness:.9}),x+Math.cos(k*.9)*.05,y+.26+(k%2)*.03,z+Math.sin(k*.9)*.05,p,6,5);},
 bowl:(p,x,y,z)=>{lathe('sdbowl',[[0,0],[.06,0],[.12,.05],[.13,.07],[.12,.07],[.05,.015],[0,.015]],M(pick([0xf4f2ec,0x8a5a3a,0x3a5a7a]),{roughness:.3,side:2}),x,y,z,p,14);for(let k=0;k<3;k++)sph(.035,M(pick([0xd35400,0xc0392b,0xf1c40f,0x7ab04a])),x+Math.cos(k*2.1)*.04,y+.05,z+Math.sin(k*2.1)*.04,p,8,6);},
 mug:(p,x,y,z)=>{const m=M(pick([0xf4f2ec,0xc0392b,0x2c5fa8,0xf2c230]),{roughness:.4});lathe('sdmug',[[0,0],[.035,0],[.04,.09],[.034,.09],[.034,.012],[0,.012]],m,x,y,z,p,10);const t=mesh(new THREE.TorusGeometry(.022,.006,5,8,Math.PI),m,x+.04,y+.045,z,p,false);t.rotation.z=-Math.PI/2;},
 plantS:(p,x,y,z)=>{const g=sdG(p,x,y,z);sdPlant(g,0,0,'bush',.55);},
 lampT:(p,x,y,z)=>{lathe('sdlampb',[[0,0],[.07,0],[.08,.03],[.03,.06],[.05,.18],[.02,.3],[0,.3]],M(pick([0xc9a24c,0xe8e4dc,0x2b2b2b]),{metalness:.4,roughness:.4}),x,y,z,p,12);lathe('sdlamps',[[.08,0],[.14,0],[.11,.16],[.06,.16]],M(0xf6ecd4,{emi:0xffe0a0,emissiveIntensity:.5,side:2}),x,y+.26,z,p,14,false);},
 candle:(p,x,y,z)=>{for(let k=0;k<2;k++){const h=.08+k*.06;cyl(.022,.022,h,M(0xf4efe0),x+k*.06,y+h/2,z,p,8);sph(.012,M(0xffc060,{emi:0xffa030,emissiveIntensity:1.5}),x+k*.06,y+h+.015,z,p,5,4).castShadow=false;}},
 bottles:(p,x,y,z)=>{for(let k=0;k<3;k++)lathe('sdbot',[[0,0],[.035,0],[.035,.17],[.012,.24],[.012,.29],[0,.29]],M(pick([0x2e7d32,0x6d4c2f,0x9fc5d8,0xb03a2e]),{roughness:.15,metalness:.1}),x+(k-1)*.08,y,z+(k%2)*.04,p,8);},
 glasses:(p,x,y,z)=>{for(let k=0;k<2;k++)lathe('sdgls',[[0,0],[.035,0],[.035,.005],[.005,.01],[.005,.07],[.04,.09],[.045,.15],[.04,.15],[.03,.1],[0,.1]],M(0xdff0f4,{roughness:.05,metalness:.2,transparent:true,opacity:.55}),x+k*.08,y,z+k*.03,p,10,false);},
 ink:(p,x,y,z)=>{for(let k=0;k<6;k++)lathe('sdink',[[0,0],[.022,0],[.022,.07],[.01,.09],[.006,.12],[0,.12]],M([0x2c5fa8,0xc0392b,0x27ae60,0xf2c230,0x1d1916,0x8e44ad][k],{roughness:.3}),x+(k-2.5)*.055,y,z,p,8,false);},
 jars:(p,x,y,z)=>{for(let k=0;k<3;k++){lathe('sdjar',[[0,0],[.05,0],[.055,.12],[.04,.14],[.042,.17],[0,.17]],M(0xdfe9ec,{roughness:.1,transparent:true,opacity:.7}),x+(k-1)*.12,y,z,p,10,false);cyl(.03,.03,.08,M(pick([0xc0392b,0xf2c230,0x7a4a2a,0x27ae60])),x+(k-1)*.12,y+.05,z,p,8);}},
 papers:(p,x,y,z)=>{const g=sdG(p,x,y,z,Math.random()*3);for(let k=0;k<4;k++)box(.21,.004,.29,M(k%3?0xf6f6f2:0xf6e27a),(Math.random()-.5)*.04,.002+k*.005,(Math.random()-.5)*.04,g,false).rotation.y=(Math.random()-.5)*.4;},
 bread:(p,x,y,z)=>{lathe('sdbask',[[0,0],[.14,0],[.18,.08],[.17,.09],[.12,.01],[0,.01]],M(0xb08048,{roughness:1,side:2}),x,y,z,p,12);for(let k=0;k<3;k++){const b=sph(.07,M(pick([0xc8863a,0xd89a4a,0xb0702a]),{roughness:.8}),x+(k-1)*.07,y+.08,z,p,10,7);b.scale.set(1.5,.7,.8);b.rotation.y=k;}},
 cupcake:(p,x,y,z)=>{lathe('sdstand',[[0,0],[.06,0],[.02,.02],[.02,.12],[.16,.12],[.16,.135],[0,.135]],M(0xf4f2ec,{roughness:.3}),x,y,z,p,14);for(let k=0;k<4;k++){const a=k*1.57,cx=x+Math.cos(a)*.08,cz=z+Math.sin(a)*.08;cyl(.03,.024,.04,M(0xd8a868),cx,y+.155,cz,p,8);sph(.034,M(pick([0xf4a6b8,0xf6e6c0,0x8a5a3a,0x9ad0f0])),cx,y+.185,cz,p,8,6);}},
};
const SDCLUTTER=Object.keys(SDCL);

/* ---------- things hung on a wall: g is at the wall, local +z points into the room ---------- */
function sdFrame(g,x,y,w,h,tex,frameHex){box(w+.06,h+.06,.035,M(frameHex,{metalness:.2,roughness:.5}),x,y,.018,g,false);mesh(new THREE.PlaneGeometry(w,h),sdMat(tex,.7),x,y,.037,g,false);}
const SDWALL={
 gallery:{w:2,y0:1.15,y1:2.35,f:g=>{const fr=pick([0x1d1916,0xb8902a,0xf4f2ec,0x6a4a32]);const L=[[-.65,1.85,.5,.65],[0,1.95,.6,.45],[.65,1.8,.5,.65],[-.15,1.4,.4,.3],[.4,1.4,.3,.3]];for(const [x,y,w,h] of L)if(Math.random()<.9)sdFrame(g,x,y,w,h,Math.random()<.6?roomArtTex(Math.floor(Math.random()*8)):sdPoster(Math.floor(Math.random()*20)),fr);}},
 poster:{w:.7,y0:1.3,y1:2.2,f:g=>sdFrame(g,0,1.75,.52,.72,sdPoster(Math.floor(Math.random()*20)),pick([0x1d1916,0xf4f2ec,0x8a5a3a]))},
 posters:{w:2.1,y0:1.25,y1:2.3,f:g=>{for(let k=0;k<3;k++){const m=mesh(new THREE.PlaneGeometry(.55,.77),sdMat(sdPoster(Math.floor(Math.random()*30)),.85),(k-1)*.68,1.78+(Math.random()-.5)*.08,.012,g,false);m.rotation.z=(Math.random()-.5)*.06;for(const [tx,ty] of [[-.24,.35],[.24,.35]])box(.07,.02,.002,M(0xe8e4d0),(k-1)*.68+tx,1.78+ty,.014,g,false).rotation.z=.6*Math.sign(tx);}}},
 flash:{w:2.2,y0:1.15,y1:2.45,f:g=>{for(let r=0;r<2;r++)for(let k=0;k<3;k++)sdFrame(g,(k-1)*.7,1.45+r*.66,.46,.6,sdFlash(r*3+k+Math.floor(Math.random()*3)),0xb8902a);}},
 shelfW:{w:1.3,y0:1.4,y1:2.05,f:g=>{const wd=M(pick([0x6a4a32,0x2b2b2b,0xf4f2ec]),{roughness:.6});box(1.2,.04,.24,wd,0,1.5,.12,g);for(const sx of [-.45,.45])box(.03,.12,.2,M(0x2b2b2b,{metalness:.5}),sx,1.44,.1,g,false);
  sdBook(g,-.4,1.52,.12,Math.PI/2);const p2=sdG(g,0,1.52,.12);SDCL.vase(p2,0,0,0);const p3=sdG(g,.38,1.52,.12);sdPlant(p3,0,0,'bush',.45);}},
 mask:{w:1.1,y0:1.2,y1:2.25,f:g=>{for(let k=0;k<2;k++){const x=(k-.5)*.55,wd=M(pick([0x7a4a2a,0x5a3a22,0x9a6a3a]),{roughness:.8});const m=lathe('sdmask',[[0,-.32],[.11,-.3],[.15,-.1],[.14,.12],[.12,.3],[0,.32]],wd,x,1.72,.04,g,10);m.scale.z=.45;
  for(const ex of [-.055,.055]){const e=cyl(.04,.04,.03,M(0xf4e8d0),x+ex,1.82,.1,g,10);e.rotation.x=Math.PI/2;const pu=cyl(.018,.018,.032,M(0x1d1916),x+ex,1.82,.11,g,8);pu.rotation.x=Math.PI/2;}box(.16,.04,.04,M(0xf4e8d0),x,1.6,.1,g,false);box(.03,.12,.05,wd,x,1.7,.1,g,false);}}},
 neon:{w:1.5,y0:1.6,y1:2.3,f:(g,o)=>{const t=sdNeon(o.neon||'OPEN',o.neonC||'#ff4fa0');mesh(new THREE.PlaneGeometry(1.4,.35),new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:1.2}),0,1.95,.03,g,false);}},
 whiteboard:{w:1.9,y0:1.0,y1:2.15,f:g=>{sdFrame(g,0,1.6,1.7,1,sdBoard('white'),0xb8bcc0);box(1.2,.03,.08,M(0xb8bcc0,{metalness:.6}),0,1.08,.06,g,false);for(let k=0;k<3;k++)cyl(.008,.008,.12,M([0x2c5fa8,0xc0392b,0x1d1916][k]),-.3+k*.1,1.11,.06,g,6).rotation.z=Math.PI/2;}},
 menu:{w:1.5,y0:1.5,y1:2.4,f:(g,o)=>sdFrame(g,0,1.95,1.35,.8,sdBoard(o.menu||'chalk'),0x6a4a32)},
 cork:{w:1.3,y0:1.1,y1:1.95,f:g=>sdFrame(g,0,1.52,1.2,.72,sdBoard('cork'),0x8a6a4a)},
 kidart:{w:1.7,y0:1.15,y1:1.8,f:g=>{for(let k=0;k<4;k++){const m=mesh(new THREE.PlaneGeometry(.36,.27),sdMat(sdBoard('kid'),.9),(k-1.5)*.42,1.48+(k%2)*.06,.01,g,false);m.rotation.z=(Math.random()-.5)*.12;}}},
 airplants:{w:1.4,y0:1.3,y1:2.3,f:g=>{for(let k=0;k<9;k++){const x=(Math.random()-.5)*1.2,y=1.4+Math.random()*.8;for(let q=0;q<7;q++){const l=cone(.012,.16,M(0x7a9a5a,{roughness:.8}),x,y,.05,g,3);l.rotation.set(0,0,q*.9);l.translateY(.07);}}}},
 mirrorR:{w:.9,y0:1.25,y1:2.15,f:g=>{const r=mesh(new THREE.TorusGeometry(.38,.035,8,32),M(pick([0xb8902a,0x1d1916]),{metalness:.6,roughness:.3}),0,1.7,.04,g,false);mesh(new THREE.CircleGeometry(.37,32),M(0xd8e4ea,{metalness:.9,roughness:.05}),0,1.7,.035,g,false);}},
 tvW:{w:1.4,y0:1.15,y1:1.95,f:g=>{roundedBox(1.3,.74,.05,.01,M(0x18181a,{roughness:.3}),0,1.55,.03,g,false);mesh(new THREE.PlaneGeometry(1.24,.68),M(0x203040,{emi:0x2a4a6a,emissiveIntensity:.5,roughness:.2}),0,1.55,.057,g,false);}},
 pennants:{w:2.6,y0:2.0,y1:2.35,f:g=>{const C=[0xe74c3c,0xf1c40f,0x3498db,0x2ecc71,0x9b59b6];for(let k=0;k<9;k++){const x=-1.2+k*.3,y=2.3-Math.sin(k/8*Math.PI)*.12;const t=mesh(new THREE.ConeGeometry(.1,.22,3),M(C[k%5],{side:2}),x,y-.12,.03,g,false);t.rotation.z=Math.PI;t.scale.z=.1;}}},
};
/* ---------- things that stand against a wall (local +z into the room) ---------- */
function sdChairBent(p,x,z,ry,hex=0x3a2a1e){const g=sdG(p,x,0,z,ry),m=M(hex,{roughness:.5});sdSeat(g,0,.46,.03);cyl(.2,.2,.04,m,0,.46,0,g,16);for(const [lx,lz] of [[-.14,-.14],[.14,-.14],[-.14,.14],[.14,.14]]){const l=cyl(.015,.018,.46,m,lx,.23,lz,g,6);l.rotation.set(lz*.5,0,-lx*.5);}
 const b=mesh(new THREE.TorusGeometry(.18,.016,6,16,Math.PI),m,0,.7,-.17,g,false);b.scale.y=1.2;for(const sx of [-.17,.17])cyl(.015,.015,.26,m,sx,.6,-.17,g,6);return g;}
function sdStool(p,x,z,h=.75){const m=M(0x2b2b2b,{metalness:.5,roughness:.4});cyl(.17,.17,.05,M(pick([0x8a5a3a,0xc0392b,0x1d1916])),x,h,z,p,14);cyl(.025,.025,h,m,x,h/2,z,p,8);const r=mesh(new THREE.TorusGeometry(.14,.012,5,14),m,x,h*.38,z,p,false);r.rotation.x=Math.PI/2;cyl(.18,.2,.03,m,x,.015,z,p,14);}
function sdTufted(p,x,z,ry,hex=0x1d1d22){// a buttoned leather lounge chair on a chrome X frame
 const g=sdG(p,x,0,z,ry),lm=M(hex,{roughness:.35,metalness:.1}),cm=M(0xd8dce0,{metalness:.9,roughness:.2});sdSeat(g,0,.42,.05);const seat=sdG(g,0,.38,0);seat.rotation.x=-.12;roundedBox(.72,.1,.66,.04,lm,0,0,0,seat);
 const back=sdG(g,0,.42,-.32);back.rotation.x=-.3;roundedBox(.72,.62,.1,.04,lm,0,.3,0,back);for(let r=0;r<3;r++)for(let c=0;c<4;c++)sph(.012,M(0x0a0a0c),-.27+c*.18,.12+r*.16,.055,back,5,4);for(let r=0;r<2;r++)for(let c=0;c<4;c++)sph(.012,M(0x0a0a0c),-.27+c*.18,.055,-.18+r*.3,seat,5,4);
 for(const sx of [-.36,.36]){const a=box(.03,.03,.9,cm,sx,.2,0,g,false);a.rotation.x=.45;const b=box(.03,.03,.9,cm,sx,.2,0,g,false);b.rotation.x=-.45;}}
function sdEgg(p,x,z,ry,hex=0xd8402a){const g=sdG(p,x,0,z,ry),m=M(hex,{roughness:.95,side:2});const sh=mesh(new THREE.SphereGeometry(.5,18,12,Math.PI*.15,Math.PI*1.7,Math.PI*.3,Math.PI*.55),m,0,.62,0,g);sh.rotation.y=Math.PI*.5+Math.PI;sh.scale.set(1,.9,.85);
 roundedBox(.62,.12,.55,.05,m,0,.42,.05,g);const cm=M(0xd8dce0,{metalness:.9,roughness:.2});for(const [lx,lz] of [[-.3,-.25],[.3,-.25],[-.3,.3],[.3,.3]]){const l=cyl(.012,.012,.42,cm,lx,.2,lz,g,6);l.rotation.set(lz*.4,0,-lx*.4);}}
function sdOfficeChair(p,x,z,ry){const g=sdG(p,x,0,z,ry);sdSeat(g,0,.48,.02);const k=M(0x2b2b2b,{roughness:.5}),c=M(0xc0c4c8,{metalness:.8,roughness:.3});roundedBox(.5,.07,.48,.03,k,0,.48,0,g);const b=sdG(g,0,.52,-.22);b.rotation.x=-.12;roundedBox(.46,.55,.04,.03,M(0xe8e8e4,{roughness:.9}),0,.32,0,b);cyl(.025,.025,.4,c,0,.27,0,g,8);
 for(let q=0;q<5;q++){const a=q*1.2566,arm=box(.3,.025,.035,c,Math.cos(a)*.15,.06,Math.sin(a)*.15,g,false);arm.rotation.y=-a;sph(.025,k,Math.cos(a)*.29,.03,Math.sin(a)*.29,g,6,4);}}
function sdRoundTable(p,x,z,r,h,top,S,surf=true){const g=sdG(p,x,0,z);const t=cyl(r,r,.035,top,0,h,0,g,24);lathe('sdped',[[0,0],[.22,0],[.22,.03],[.04,.06],[.035,h-.04],[.08,h-.02],[0,h-.02]],M(0x2b2b2b,{metalness:.5,roughness:.4}),0,0,0,g,12);if(surf)S.surf.push({x,z,y:h+.018,r:r*.6});return g;}
function sdBoothSeat(g,x,w,hex){sdSeat(g,x-w/4,.55,.3);sdSeat(g,x+w/4,.55,.3);const m=M(hex,{roughness:.5});roundedBox(w,.14,.5,.04,m,x,.48,.25,g);box(w,.4,.45,M(0x3a2a1e),x,.21,.25,g);const n=Math.max(2,Math.round(w/.3));for(let k=0;k<n;k++)roundedBox(w/n-.02,.62,.12,.05,m,x-w/2+(k+.5)*w/n,.92,.07,g);}
const SDFLOOR={// w = along the wall, dep = out from it, h = height
 fig:{w:.8,dep:.8,h:2.0,f:g=>sdPlant(g,0,.4,'fig')},
 snake:{w:.55,dep:.55,h:1.0,f:g=>sdPlant(g,0,.28,'snake')},
 palm:{w:1,dep:1,h:2.1,f:g=>sdPlant(g,0,.5,'palm')},
 sideboard:{w:1.8,dep:.5,h:.82,col:1,f:(g,o,S,surf)=>{const wd=M(pick([0x6a4a32,0x2b2b2b,0xa07a52,0xf4f2ec]),{roughness:.55});roundedBox(1.76,.62,.46,.015,wd,0,.5,.24,g);for(let k=0;k<3;k++){roundedBox(.56,.54,.02,.008,wd,-.58+k*.58,.5,.475,g,false);cyl(.012,.012,.1,M(0xc9a24c,{metalness:.8}),-.58+k*.58,.62,.49,g,6).rotation.x=Math.PI/2;}
  for(const sx of [-.8,.8])for(const sz of [.06,.42])cyl(.02,.014,.19,M(0x2b2b2b,{metalness:.5}),sx,.095,sz,g,6);surf(0,.81,.24,1.6,.36);}},
 bookcase:{w:1.05,dep:.42,h:2.05,col:1,f:g=>{const wd=M(pick([0x5a3e2a,0x7a5a3a,0xf4f2ec]),{roughness:.6});box(1,2,.04,wd,0,1,.02,g);for(const sx of [-.48,.48])box(.04,2,.4,wd,sx,1,.2,g);for(let r=0;r<5;r++){box(.92,.03,.38,wd,0,.05+r*.48,.2,g);let x=-.44;while(x<.4){const bw=.03+Math.random()*.04,bh=.24+Math.random()*.14;if(Math.random()<.1){x+=.1;continue;}box(bw,bh,.26,M(pick([0xc0392b,0x2c5fa8,0x27ae60,0xf2c230,0x2b2b2b,0xe8dcc8,0x8e44ad]),{roughness:.8}),x+bw/2,.07+r*.48+bh/2,.2,g,false);x+=bw+.004;}}}},
 lampF:{w:.55,dep:.55,h:1.75,f:g=>{const m=M(0x2b2b2b,{metalness:.5,roughness:.4});cyl(.16,.18,.03,m,0,.015,.28,g,14);cyl(.014,.014,1.45,m,0,.74,.28,g,6);lathe('sdflsh',[[.14,0],[.22,0],[.19,.26],[.12,.26]],M(0xf6ecd4,{emi:0xffe0a0,emissiveIntensity:.6,side:2}),0,1.42,.28,g,16,false);}},
 bench:{w:2.1,dep:.48,h:.85,col:1,f:g=>{roundedBox(2,.08,.44,.02,M(pick([0xa07a52,0x6a4a32]),{roughness:.5}),0,.44,.22,g);box(1.9,.38,.4,M(0x1d1d1f),0,.2,.2,g);for(let k=0;k<3;k++){const c=roundedBox(.42,.36,.14,.06,M(pick([0xf4a6b8,0xe8e4dc,0x7a9aaa,0xd9a441]),{roughness:1}),-.6+k*.55,.64,.1+Math.random()*.05,g);c.rotation.set(-.25,(Math.random()-.5)*.4,(Math.random()-.5)*.2);}}},
 booth:{w:1.9,dep:1.55,h:1.25,col:1,f:(g,o,S,surf)=>{sdBoothSeat(g,0,1.9,o.booth||0x8a2a2a);const t=sdG(g,0,0,1.05);roundedBox(1.5,.05,.7,.02,M(o.tableTop||0x6a4a32,{roughness:.4}),0,.76,0,t);cyl(.05,.05,.74,M(0x2b2b2b,{metalness:.6}),0,.37,0,t,8);cyl(.3,.3,.03,M(0x2b2b2b,{metalness:.6}),0,.015,0,t,14);surf(0,.785,1.05,1.3,.5);}},
 cabinet:{w:1.3,dep:.55,h:.95,col:1,f:(g,o,S,surf)=>{const wd=M(pick([0xc8945a,0x8a5a3a,0x5a3e2a]),{roughness:.5});box(1.26,.86,.5,wd,0,.43,.26,g);box(1.3,.05,.55,M(0x2b2b2b,{roughness:.3}),0,.89,.27,g);for(let k=0;k<2;k++){roundedBox(.58,.36,.02,.008,wd,-.31+k*.62,.62,.52,g,false);roundedBox(.58,.36,.02,.008,wd,-.31+k*.62,.22,.52,g,false);box(.14,.02,.02,M(0x999999,{metalness:.8}),-.31+k*.62,.7,.54,g,false);}surf(0,.915,.27,1.15,.4);}},
 toolchest:{w:.85,dep:.55,h:1.05,col:1,f:(g,o,S,surf)=>{const r=M(0xb02a2a,{metalness:.4,roughness:.35});roundedBox(.8,.92,.5,.02,r,0,.54,.26,g);for(let k=0;k<6;k++){box(.74,.11,.02,r,0,.2+k*.135,.515,g,false);box(.5,.015,.015,M(0xd8dce0,{metalness:.9}),0,.25+k*.135,.53,g,false);}for(const sx of [-.32,.32])sph(.04,M(0x1d1d1f),sx,.04,.26,g,8,6);surf(0,1.0,.26,.6,.36);}},
 planter:{w:1.5,dep:.5,h:1.0,col:1,f:(g,o,S)=>{const wd=M(0xa88a62,{roughness:.6});box(1.46,.78,.46,wd,0,.39,.23,g);box(1.38,.04,.42,M(0x6a5a48),0,.6,.23,g,false);box(.02,.5,.4,wd,0,.3,.23,g,false);for(let k=0;k<6;k++)sdLeaf(g,-.6+k*.24,.86,.23+(Math.random()-.5)*.15,.2,Math.random(),Math.random()*3,.3,pick([0x3f7a3a,0x4a8a42]));for(let k=0;k<5;k++)sdBook(g,-.55+k*.06,.42,.2,Math.PI/2);}},
 barrels:{w:1.4,dep:.75,h:1.0,col:1,f:g=>{for(let k=0;k<2;k++){const x=(k-.5)*.7;lathe('sdbarrel',[[0,0],[.28,0],[.34,.45],[.28,.9],[0,.9]],M(0x7a4a2a,{roughness:.8}),x,0,.37,g,16);for(const y of [.1,.45,.8]){const r=mesh(new THREE.TorusGeometry(y===.45?.34:.3,.012,5,20),M(0x3a3a3a,{metalness:.6}),x,y,.37,g,false);r.rotation.x=Math.PI/2;}}}},
 stackchairs:{w:.6,dep:.6,h:1.4,f:g=>{for(let k=0;k<5;k++){const c=sdG(g,0,k*.09,.3);box(.44,.03,.42,M(0x8a8a8a,{metalness:.4}),0,.46,0,c,false);box(.44,.3,.03,M(0x8a8a8a,{metalness:.4}),0,.72,-.2,c,false);for(const sx of [-.2,.2])box(.02,.46,.02,M(0x555555,{metalness:.6}),sx,.23,.18,c,false);}}},
 cubbies:{w:1.7,dep:.42,h:1.25,col:1,f:g=>{const wd=M(0xd8b88a,{roughness:.6});box(1.66,1.2,.04,wd,0,.6,.02,g);for(let r=0;r<3;r++)box(1.66,.03,.4,wd,0,.02+r*.59,.2,g);for(let c=0;c<5;c++)box(.03,1.2,.4,wd,-.83+c*.415,.6,.2,g);for(let r=0;r<2;r++)for(let c=0;c<4;c++)if(Math.random()<.75)roundedBox(.26,.3,.2,.06,M(pick([0xe74c3c,0x3498db,0xf1c40f,0x2ecc71,0x9b59b6])),-.62+c*.415,.2+r*.59,.24,g);}},
 gondolaW:{w:1.7,dep:.48,h:1.95,col:1,f:g=>{const m=M(0xe8e8e4,{roughness:.5});box(1.66,1.9,.04,m,0,.95,.02,g);for(const sx of [-.82,.82])box(.04,1.9,.44,m,sx,.95,.22,g);const C=[0xc0392b,0x2c5fa8,0xf2c230,0x27ae60,0xf4f2ec,0x8e44ad,0xe67e22];
  for(let r=0;r<5;r++){box(1.6,.03,.42,m,0,.1+r*.4,.22,g);let x=-.76;while(x<.7){const bw=.1+Math.random()*.12,bh=.12+Math.random()*.16;if(Math.random()<.5)roundedBox(bw,bh,.18,.02,M(pick(C),{roughness:.6}),x+bw/2,.12+r*.4+bh/2,.24,g,false);else lathe('sdbtl2',[[0,0],[.04,0],[.045,.12],[.02,.16],[.02,.19],[0,.19]],M(pick(C),{roughness:.3}),x+.05,.115+r*.4,.24,g,8,false);x+=bw+.02;}}}},
 dispcase:{w:1.7,dep:.7,h:1.15,col:1,f:g=>{const b=M(0xf4f2ec,{roughness:.4});box(1.64,.7,.62,b,0,.35,.33,g);box(1.6,.4,.56,M(0xdff0f4,{roughness:.05,transparent:true,opacity:.35}),0,.92,.33,g,false);box(1.66,.03,.64,b,0,1.13,.33,g);for(let k=0;k<8;k++)SDCL[k%2?'bread':'cupcake'](g,-.6+(k%4)*.4,.72,.2+Math.floor(k/4)*.25);}},
 cooler:{w:.5,dep:.5,h:1.35,f:g=>{box(.34,.9,.34,M(0xe8e8e4,{roughness:.4}),0,.45,.25,g);lathe('sdjug',[[0,0],[.15,0],[.16,.3],[.06,.4],[0,.4]],M(0x9ad0f0,{roughness:.05,transparent:true,opacity:.6}),0,.9,.25,g,14,false);}},
 arcade:{w:.85,dep:.8,h:1.85,col:1,f:(g,o)=>{const c=M(pick([0x2c3e8a,0x8a2a6a,0x1d1916]),{roughness:.4});box(.72,1.1,.7,c,0,.55,.4,g);box(.72,.6,.45,c,0,1.4,.25,g);const s=mesh(new THREE.PlaneGeometry(.56,.42),M(0x1a2a4a,{emi:pick([0x4ad0ff,0xff4fa0,0x7aff6a]),emissiveIntensity:.55}),0,1.42,.48,g,false);s.rotation.x=-.2;box(.6,.04,.22,M(0x1d1916),0,1.05,.66,g,false);for(let k=0;k<3;k++)sph(.025,M([0xc0392b,0xf2c230,0x27ae60][k]),-.1+k*.1,1.08,.68,g,6,4);
  mesh(new THREE.PlaneGeometry(.66,.16),M(0xffffff,{emi:pick([0xff4fa0,0xffd040]),emissiveIntensity:.8}),0,1.78,.475,g,false);}},
 jukebox:{w:.95,dep:.65,h:1.6,col:1,f:g=>{const c=M(0x8a3a2a,{roughness:.3});box(.86,1.1,.58,c,0,.55,.3,g);const top=mesh(new THREE.CylinderGeometry(.43,.43,.58,20,1,false,0,Math.PI),c,0,1.1,.3,g);top.rotation.set(Math.PI/2,0,Math.PI/2);top.rotation.order='ZXY';
  const arch=mesh(new THREE.TorusGeometry(.36,.035,6,20,Math.PI),M(0xffc060,{emi:0xff9030,emissiveIntensity:1}),0,1.1,.6,g,false);for(let k=0;k<5;k++)box(.05,.6,.02,M(0xffffff,{emi:[0xff4f4f,0xffd040,0x4ad0ff,0x7aff6a,0xff4fa0][k],emissiveIntensity:.9}),-.24+k*.12,.6,.6,g,false);}},
 coatrack:{w:.5,dep:.5,h:1.85,f:g=>{const m=M(0x3a2a1e,{roughness:.5});cyl(.02,.025,1.75,m,0,.88,.25,g,8);for(let k=0;k<4;k++){const a=k*1.57,s=cyl(.04,.2,.03,m,0,.02,.25,g,4);s.rotation.y=a;const h=cyl(.01,.01,.18,m,Math.cos(a)*.07,1.68,.25+Math.sin(a)*.07,g,5);h.rotation.set(Math.sin(a)*.8,0,-Math.cos(a)*.8);}roundedBox(.3,.55,.12,.05,M(pick([0x8a3a2a,0x2c3e50,0xd9a441])),.12,1.35,.25,g);}},
};
/* ---------- groups for the open floor (footprint w x d, centred on 0,0) ---------- */
const SDGRP={
 lounge:{w:3.2,d:2.6,f:(g,o,S,surf)=>{mesh(new THREE.PlaneGeometry(3,2.3),sdMat(sdFloorTex(pick(['rug1','rug2','rug3'])),1),0,.065,0,g,false).rotation.x=-Math.PI/2;
  sdRoundTable(g,0,0,.42,.42,sdMat(sdBoard('marble'),.25),{surf:[]},false);surf(0,.44,0,.5,.5);
  if(o.sofa!==false&&Math.random()<.55){const s=sdG(g,0,0,-1.0);sdSeat(s,-.55,.47,.08);sdSeat(s,.55,.47,.08);const m=M(pick([0xc8c8c4,0x7a8a9a,0x8a6a4a,0x3a4a5a]),{roughness:1});roundedBox(2.2,.42,.85,.08,m,0,.26,0,s);roundedBox(2.2,.5,.22,.08,m,0,.6,-.33,s);for(const sx of [-1,1])roundedBox(.22,.56,.85,.08,m,sx*1.0,.34,0,s);for(let k=0;k<3;k++){const c=roundedBox(.42,.4,.14,.07,M(pick([0xd9a441,0x3a6a5a,0xf4a6b8,0xe8e4dc]),{roughness:1}),-.6+k*.6,.65,-.17,s);c.rotation.set(-.2,(Math.random()-.5)*.3,(Math.random()-.5)*.2);}}
  else sdTufted(g,0,-1.0,0,0x1d1d22);
  sdTufted(g,1.15,.55,-Math.PI*.7,0x1d1d22);if(Math.random()<.6)sdEgg(g,-1.15,.55,Math.PI*.7,pick([0xd8402a,0xe0a030,0x2a7a6a]));else sdTufted(g,-1.15,.55,Math.PI*.7,0x5a3a22);}},
 reading:{w:1.8,d:1.8,f:(g,o,S,surf)=>{mesh(new THREE.CircleGeometry(.85,24),sdMat(sdFloorTex(pick(['rug2','rug3'])),1),0,.065,0,g,false).rotation.x=-Math.PI/2;
  if(Math.random()<.5)sdEgg(g,0,-.15,0,pick([0xd8402a,0x2a7a6a,0xd9a441]));else sdTufted(g,0,-.15,0,pick([0x1d1d22,0x6a3a22]));
  const t=sdRoundTable(g,.62,.35,.2,.55,M(0x1d1d1f,{roughness:.3}),S,false);surf(.62,.57,.35,.2,.2);const l=sdG(g,-.6,0,-.4);SDFLOOR.lampF.f(l);}},
 cafe:{w:1.9,d:1.9,f:(g,o,S,surf)=>{sdRoundTable(g,0,0,.38,.75,M(o.tableTop||0x6a4a32,{roughness:.4}),S,false);surf(0,.77,0,.4,.4);const n=2+Math.floor(Math.random()*2);for(let k=0;k<n;k++){const a=k*Math.PI*2/n+.4;sdChairBent(g,Math.sin(a)*.62,Math.cos(a)*.62,a+Math.PI,o.chair||0x3a2a1e);}}},
 hightable:{w:1.6,d:1.6,f:(g,o,S,surf)=>{sdRoundTable(g,0,0,.34,1.05,M(o.tableTop||0x3a2a1e,{roughness:.4}),S,false);surf(0,1.07,0,.35,.35);for(const a of [.5,2.6,4.4]){sdStool(g,Math.sin(a)*.55,Math.cos(a)*.55,.72);sdSpot(g,Math.sin(a)*.62,Math.cos(a)*.62,a+Math.PI);}}},
 deskrow:{w:3.3,d:2.0,f:(g,o,S,surf)=>{const top=M(0xf4f2ec,{roughness:.4}),leg=M(0x1d1d1f,{metalness:.4});box(3,.04,.8,top,0,.74,0,g);for(const sx of [-1.45,0,1.45])for(const sz of [-.34,.34])box(.04,.72,.04,leg,sx,.36,sz,g,false);box(3,.38,.03,M(0xb8b8b0,{roughness:1}),0,.95,0,g);
  for(const side of [-1,1])for(const sx of [-.75,.75]){const s=sdG(g,sx,.76,side*.22,side>0?0:Math.PI);roundedBox(.55,.34,.03,.01,M(0xd8dce0,{metalness:.6,roughness:.3}),0,.3,-.05,s);mesh(new THREE.PlaneGeometry(.5,.29),M(0x203040,{emi:pick([0x3a6a9a,0x2a5a4a,0x5a5a8a]),emissiveIntensity:.5}),0,.3,-.033,s,false);box(.04,.14,.04,M(0xd8dce0,{metalness:.6}),0,.07,-.07,s,false);box(.38,.012,.13,M(0xe8e8e4),0,.006,.08,s,false);
   sdOfficeChair(g,sx,side*.85,side>0?Math.PI:0);if(Math.random()<.5)SDCL[pick(['mug','papers','plantS'])](g,sx+.3,.76,side*.2);}}},
 display:{w:1.8,d:1.2,f:(g,o,S,surf)=>{sdSpot(g,0,.95,Math.PI);sdSpot(g,0,-.95,0);const wd=M(pick([0xa07a52,0xf4f2ec,0x2b2b2b]),{roughness:.5});roundedBox(1.5,.06,.8,.02,wd,0,.78,0,g);box(1.4,.06,.7,wd,0,.3,0,g,false);for(const sx of [-.68,.68])for(const sz of [-.35,.35])box(.05,.78,.05,wd,sx,.39,sz,g,false);
  for(let k=0;k<4;k++)roundedBox(.3,.08+Math.random()*.06,.25,.02,M(pick([0x2c5fa8,0xc0392b,0xe8e4dc,0x27ae60,0xf2c230]),{roughness:.9}),-.5+k*.34,.86,(Math.random()-.5)*.3,g);for(let k=0;k<3;k++)roundedBox(.3,.12,.25,.03,M(pick([0x8a5a3a,0x2c3e50,0xd9a441])),-.4+k*.4,.39,0,g,false);}},
 gondola:{w:2.6,d:1.3,f:(g,o,S)=>{sdSpot(g,.4,.95,Math.PI);sdSpot(g,-.4,-.95,0);for(const r of [0,Math.PI]){const s=sdG(g,0,0,0,r);SDFLOOR.gondolaW.f(sdG(s,0,0,-.03));}}},
 roundtable:{w:3.0,d:3.0,f:(g,o,S,surf)=>{const c=mesh(new THREE.CylinderGeometry(.82,.95,.76,24,1,true),M(0xf4f1ea,{roughness:.9,side:2}),0,.38,0,g);cyl(.82,.82,.02,M(0xf4f1ea,{roughness:.9}),0,.76,0,g,24);surf(0,.77,0,.5,.5);for(let k=0;k<6;k++){const a=k*Math.PI/3;sdChairBent(g,Math.sin(a)*1.15,Math.cos(a)*1.15,a+Math.PI,0xc9a24c);}}},
 pooltable:{w:3.4,d:2.4,f:(g,o,S)=>{sdSpot(g,1.45,.3,-Math.PI/2);sdSpot(g,-.6,-.95,0);const wd=M(0x4a2a18,{roughness:.5});roundedBox(2.4,.2,1.35,.04,wd,0,.72,0,g);box(2.2,.03,1.15,M(0x1f6a3a,{roughness:1}),0,.82,0,g);for(const sx of [-1.05,1.05])for(const sz of [-.55,.55])lathe('sdpleg',[[0,0],[.08,0],[.09,.1],[.06,.3],[.08,.62],[0,.62]],wd,sx,0,sz,g,10);
  for(let k=0;k<9;k++)sph(.03,M([0xf4f2ec,0xf2c230,0x2c5fa8,0xc0392b,0x8e44ad,0xe67e22,0x27ae60,0x7a2a2a,0x1d1d1f][k]),-.3+(k%4)*.07+(k>3?.5:0),.865,(Math.floor(k/4)-.5)*.07,g,8,6);const cue=cyl(.008,.014,1.4,M(0xc8a070),.2,.88,.3,g,6);cue.rotation.set(0,.3,Math.PI/2);}},
 foldtable:{w:2.6,d:2.0,f:(g,o,S,surf)=>{box(2,.04,.75,M(0xe8e4dc,{roughness:.5}),0,.74,0,g);for(const sx of [-.9,.9])for(const sz of [-.3,.3])box(.03,.72,.03,M(0x777777,{metalness:.6}),sx,.36,sz,g,false);surf(0,.76,0,.85,.28);for(const sx of [-.55,.55])for(const sd of [-1,1]){const c=sdG(g,sx,0,sd*.62,sd>0?Math.PI:0);sdSeat(c,0,.46,.02);box(.42,.03,.4,M(0x6a6a6e,{metalness:.4}),0,.46,0,c,false);box(.42,.28,.03,M(0x6a6a6e,{metalness:.4}),0,.7,-.2,c,false);for(const lx of [-.19,.19])for(const lz of [-.18,.18])box(.02,.46,.02,M(0x555555),lx,.23,lz,c,false);}}},
 kiddesk:{w:1.1,d:1.2,f:(g,o,S,surf)=>{box(.7,.03,.5,M(0xd8b88a),0,.58,0,g);box(.66,.12,.46,M(0x3a7aba),0,.5,0,g,false);for(const sx of [-.3,.3])box(.03,.56,.44,M(0x777777,{metalness:.5}),sx,.28,0,g,false);surf(0,.6,0,.25,.15);const c=sdG(g,0,0,.45,Math.PI);sdSeat(c,0,.34,.02,'kid');box(.34,.03,.32,M(pick([0xe74c3c,0x3498db,0xf1c40f,0x2ecc71])),0,.34,0,c,false);box(.34,.24,.03,M(pick([0xe74c3c,0x3498db,0xf1c40f])),0,.55,-.15,c,false);for(const lx of [-.15,.15])for(const lz of [-.14,.14])box(.02,.34,.02,M(0x555555),lx,.17,lz,c,false);}},
 island:{w:2.0,d:1.2,f:g=>{sdSpot(g,0,.9,Math.PI);const wd=M(0xa88a62,{roughness:.6});box(1.6,.6,.6,wd,0,.3,0,g);box(1.5,.04,.5,M(0x5a4a38),0,.58,0,g,false);for(let k=0;k<4;k++){const s=sdG(g,-.55+k*.37,.6,0);sdPlant(s,0,0,k%2?'snake':'bush',.8);}}},
};
/* ---------- ceilings ---------- */
function sdCeil(S,dg,o){const {w,d}=S,X=S.I.X,Z=S.I.Z,h=SDH,top=new THREE.Group();top.position.set(X(0),0,Z(0));dg.add(top);const HM=S.I.kind==='home'&&!!S.I.listing;if(HM)S.I.sdTop=top;
 const lgrp=(x,z,kind)=>{if(!HM)return [top,x,z];const g=new THREE.Group();g.position.set(X(x),0,Z(z));scene.add(g);g.userData.mv=true;g.userData.ceil=h-.25;(S.I.mvL=S.I.mvL||[]).push({g,kind,col:null});return [g,0,0];};
 if(o.beams){const wd=M(o.beams,{roughness:.8});const along=w>=d;const L=along?d:w,n=Math.floor((along?w:d)/1.1);for(let k=0;k<=n;k++){const t=-(along?w:d)/2+(k+.5)*(along?w:d)/(n+1);if(along)box(.14,.22,L,wd,t,h-.11,0,top,false);else box(L,.22,.14,wd,0,h-.11,t,top,false);}
  for(const s of [-1,1]){if(along)box(w,.2,.22,wd,0,h-.32,s*d/4,top,false);else box(.22,.2,d,wd,s*w/4,h-.32,0,top,false);}}
 if(o.ducts){const dm=M(0xc8ccd0,{metalness:.85,roughness:.35});const z=-d/2+.9,r=.19;const du=cyl(r,r,w-.4,dm,0,h-.24,z,top,16);du.rotation.z=Math.PI/2;for(let x=-w/2+.6;x<w/2-.4;x+=1.1){const ring=mesh(new THREE.TorusGeometry(r+.005,.018,5,18),dm,x,h-.24,z,top,false);ring.rotation.y=Math.PI/2;}
  for(let k=0;k<2;k++){const x=(k?1:-1)*w/4+1;const br=cyl(.12,.12,1.1,dm,x,h-.24,z+.6,top,12);br.rotation.x=Math.PI/2;lathe('sddiff',[[0,0],[.3,0],[.28,.03],[.18,.06],[.12,.1],[0,.1]],dm,x,h-.36,z+1.15,top,18,false);cyl(.12,.12,.2,dm,x,h-.18,z+1.15,top,12);}}
 const L=o.lights,cord=M(0x1d1d1f);const hang=(x,z,len)=>cyl(.006,.006,len,cord,x,h-len/2,z,top,4);
 const pts=[];for(let i=0;i<Math.max(2,Math.round(w/2.6));i++)for(let j=0;j<Math.max(2,Math.round(d/2.6));j++){const x=-w/2+(i+.5)*w/Math.max(2,Math.round(w/2.6)),z=-d/2+(j+.5)*d/Math.max(2,Math.round(d/2.6));if(Math.abs(z)<.5&&Math.abs(Math.abs(x)-w/4)<.8)continue;pts.push([x,z]);}
 if(L==='edison'){const bm=M(0xffd890,{emi:0xffb040,emissiveIntensity:1.6});for(const [x0,z0] of pts){const [tp,x,z]=lgrp(x0,z0,'edison');const n=3+Math.floor(Math.random()*3);for(let k=0;k<n;k++){const lx=x+(Math.random()-.5)*.5,lz=z+(Math.random()-.5)*.5,len=.08+Math.random()*.16;cyl(.006,.006,len,cord,lx,h-len/2,lz,tp,4);cyl(.025,.025,.06,M(0x6a5030,{metalness:.7}),lx,h-len-.02,lz,tp,8);const b=sph(.04,bm,lx,h-len-.09,lz,tp,7,5);b.scale.y=1.3;b.castShadow=false;b.userData.glow=1;}}}
 else if(L==='lantern'){const C=[0xff9030,0x30d0c0,0xc060ff,0x60ff80,0xffd040];for(const [x,z] of pts)for(let k=0;k<2;k++){const lx=x+(k-.5)*.9,lz=z+(Math.random()-.5)*.6,len=.04+Math.random()*.08,c=pick(C);hang(lx,lz,len);const prof=pick([[[0,0],[.12,.04],[.2,.2],[.18,.38],[.08,.48],[0,.5]],[[0,0],[.16,.02],[.16,.42],[0,.44]],[[0,0],[.08,.06],[.22,.25],[.08,.44],[0,.5]]]);
  const m=lathe('sdlan'+prof.length+prof[1][0],prof,M(c,{emi:c,emissiveIntensity:.9,roughness:.9}),lx,h-len-.3,lz,top,10,false);m.scale.set(.65,.6,.65);for(let q=0;q<2;q++){const rr=mesh(new THREE.TorusGeometry(.1+q*.02,.006,4,12),M(0x5a3a1e),lx,h-len-.08-q*.12,lz,top,false);rr.rotation.x=Math.PI/2;}}}
 else if(L==='drum'){const dm=M(o.drum||pick([0xf4f2ec,0x1d1d1f,0xc8b48a]),{emi:0xffe0a0,emissiveIntensity:.35,side:2,roughness:.9});for(const [x0,z0] of pts){const [tp,x,z]=lgrp(x0,z0,'drum');cyl(.006,.006,.12,cord,x,h-.06,z,tp,4);mesh(new THREE.CylinderGeometry(.15,.15,.16,20,1,true),dm,x,h-.2,z,tp,false).userData.glow=1;const dk=mesh(new THREE.CircleGeometry(.14,20),M(0xfff4d8,{emi:0xffe8b0,emissiveIntensity:1}),x,h-.27,z,tp,false);dk.rotation.x=Math.PI/2;dk.userData.glow=1;}}
 else if(L==='linear'){const lm=M(0xffffff,{emi:0xf4f8ff,emissiveIntensity:1.3});for(let j=0;j<Math.max(2,Math.round(d/2.8));j++){const z=-d/2+(j+.5)*d/Math.max(2,Math.round(d/2.8));if(Math.abs(z)<.6)continue;for(const sx of [-1,1]){hang(sx*w/5,z,.22);}box(w*.62,.05,.12,M(0x2b2b2b),0,h-.24,z,top,false);box(w*.6,.02,.08,lm,0,h-.275,z,top,false);}}
 else if(L==='chandelier'){const gm=M(0xc9a24c,{metalness:.8,roughness:.25}),cm=M(0xeef6ff,{roughness:.05,metalness:.3,transparent:true,opacity:.8}),fm=M(0xffe0a0,{emi:0xffc060,emissiveIntensity:1.5});for(const [x,z] of pts.filter((p,i)=>i%2===0)){hang(x,z,.2);const r=mesh(new THREE.TorusGeometry(.42,.025,6,24),gm,x,h-.32,z,top,false);r.rotation.x=Math.PI/2;
  for(let k=0;k<8;k++){const a=k*Math.PI/4,cx=x+Math.cos(a)*.42,cz=z+Math.sin(a)*.42;cyl(.015,.015,.1,M(0xf4efe0),cx,h-.26,cz,top,6);sph(.02,fm,cx,h-.19,cz,top,5,4).castShadow=false;sph(.025,cm,x+Math.cos(a+.4)*.3,h-.4,z+Math.sin(a+.4)*.3,top,6,4);}cyl(.02,.02,.2,gm,x,h-.3,z,top,6);sph(.06,cm,x,h-.42,z,top,8,6);}}
 if(o.string){const bm=M(0xfff0c0,{emi:0xffd070,emissiveIntensity:1.5});for(let s=0;s<3;s++){const z0=-d/2+.2+s*d/3,z1=z0+d/3*.8;for(let k=0;k<=18;k++){const t=k/18,x=-w/2+.2+t*(w-.4),z=z0+(z1-z0)*t,y=h-.12-Math.sin(t*Math.PI)*.25;sph(.03,bm,x,y,z,top,6,5).castShadow=false;}}}
 if(o.disco){const db=mesh(new THREE.IcosahedronGeometry(.22,1),M(0xd8dce0,{metalness:1,roughness:.15,flatShading:true}),0,h-.3,-d/6,top,false);hang(0,-d/6,.1);}
}
/* ---------- the pass ---------- */
const SDT={
 home:{feat:['woodslat','stone',null,null],lights:'drum',hung:['gallery','shelfW','mirrorR','gallery','tvW','poster'],stand:['fig','sideboard','bookcase','lampF','snake','bench'],groups:['lounge','reading'],clutter:['books','vase','bowl','mug','plantS','lampT','candle'],amb:[0xfff2e0,0xcdbca4,1.55]},
 shabby:{lights:'edison',hung:['poster','gallery','posters'],stand:['snake','stackchairs','barrels','lampF'],groups:['reading'],clutter:['mug','books','bottles','papers'],amb:[0xf0e2c8,0xa89a84,1.3]},
 loft:{floor:'concrete',feat:['brick'],beams:0x6a4028,truss:1,ducts:1,lights:'edison',hung:['airplants','gallery','posters','shelfW'],stand:['fig','bookcase','sideboard','bench','lampF','snake'],groups:['lounge','reading','hightable'],clutter:['books','vase','bowl','mug','plantS','lampT','candle'],amb:[0xfff0dc,0xc0ae94,1.55]},
 modern:{feat:['woodslat'],lights:'drum',drum:0x1d1d1f,hung:['gallery','tvW','mirrorR'],stand:['bench','fig','sideboard','snake'],groups:['lounge','lounge','reading'],clutter:['books','vase','bowl','plantS','candle'],amb:[0xfff8ee,0xd8ccb8,1.65]},
 office:{floor:'concrete',ducts:1,lights:'linear',hung:['whiteboard','poster','cork','gallery'],stand:['planter','fig','cabinet','cooler','snake'],groups:['deskrow','lounge'],sofa:false,clutter:['papers','mug','plantS','books','lampT'],amb:[0xf4f6ff,0xc8c8c0,1.6]},
 pub:{feat:['paneling'],beams:0x3a2414,lights:'edison',string:1,hung:['neon','posters','mirrorR','poster','menu'],neon:'COLD BEER',neonC:'#ff5a3a',menu:'diner',stand:['booth','barrels','jukebox','booth','coatrack'],groups:['hightable','cafe','pooltable'],clutter:['bottles','glasses','candle','bowl'],amb:[0xffd8a0,0x8a6040,1.35],booth:0x5a2a1a},
 tiki:{feat:['bamboo'],beams:0x5a3a1e,lights:'lantern',disco:1,hung:['mask','posters','neon','mask'],neon:'ALOHA',neonC:'#3affd0',stand:['booth','palm','booth','arcade','palm'],groups:['cafe','cafe','hightable'],clutter:['glasses','candle','bottles'],amb:[0xe8b8ff,0x406a9a,1.35],booth:0x2a6a5a,tableTop:0x8a5a2a},
 casino:{floor:'carpet',lights:'chandelier',hung:['neon','gallery','mirrorR'],neon:'JACKPOT',neonC:'#ffd040',stand:['fig','arcade','palm','arcade'],groups:['hightable'],clutter:['glasses','candle'],amb:[0xffe0b0,0x806050,1.4]},
 gym:{floor:'concrete',feat:['brick'],beams:0x4a3020,ducts:1,lights:'edison',hung:['posters','neon','poster'],neon:'FIGHT NIGHT',neonC:'#ff3a3a',stand:['stackchairs','barrels','bench','stackchairs'],groups:['hightable'],clutter:['bottles','glasses'],amb:[0xffe8c8,0x907860,1.45]},
 gala:{lights:'chandelier',hung:['gallery','mirrorR'],stand:['palm','fig'],groups:['roundtable'],clutter:['candle','glasses','vase'],amb:[0xfff0d0,0xb09070,1.5]},
 hall:{ducts:1,lights:'linear',hung:['cork','pennants','poster','kidart'],stand:['stackchairs','cabinet','cooler','fig'],groups:['foldtable'],clutter:['papers','mug'],amb:[0xf4f6ff,0xc8c4b8,1.6]},
 mall:{ducts:1,lights:'linear',hung:['poster','neon'],neon:'SALE',neonC:'#ff4fa0',stand:['fig','palm','bench'],groups:['island'],clutter:['plantS'],amb:[0xf8f8ff,0xd0ccc0,1.6]},
 class:{lights:'linear',hung:['kidart','pennants','cork','poster','whiteboard'],stand:['cubbies','bookcase','fig'],groups:['kiddesk','kiddesk'],clutter:['papers','books','plantS'],amb:[0xfffaf0,0xd0c8b0,1.6]},
 pawn:{beams:0x4a3020,lights:'edison',hung:['posters','neon','mask','gallery','mirrorR'],neon:'WE BUY GOLD',neonC:'#ffd040',stand:['gondolaW','toolchest','cabinet','barrels','coatrack'],groups:['display'],clutter:['jars','books','lampT','bottles'],amb:[0xffe8c0,0x8a7050,1.4]},
 boutique:{feat:['woodslat'],lights:'drum',hung:['mirrorR','neon','gallery'],neon:'LOOK GOOD',neonC:'#ff7ad0',stand:['fig','bench','snake','coatrack'],groups:['display'],clutter:['vase','plantS','candle','books'],amb:[0xfff4ec,0xd8c8c0,1.6]},
 cafe:{feat:['brick'],lights:'edison',hung:['menu','shelfW','poster'],menu:'chalk',stand:['dispcase','fig','bench'],groups:['cafe','cafe'],clutter:['bread','mug','vase','cupcake'],amb:[0xfff0d8,0xc8a880,1.5]},
 diner:{floor:'checker',lights:'drum',drum:0xc0392b,hung:['menu','neon','poster'],menu:'diner',neon:'DONUTS',neonC:'#ff4fa0',stand:['booth','booth','jukebox'],groups:['cafe','hightable'],clutter:['mug','cupcake','glasses'],amb:[0xfff4ec,0xc8b8a8,1.55],booth:0xc0392b,tableTop:0xe8e4dc,chair:0xc0392b},
 pharm:{lights:'linear',hung:['poster','neon'],neon:'OPEN',neonC:'#4ad0ff',stand:['gondolaW','fig','cooler'],groups:['gondola'],clutter:['jars','papers'],amb:[0xf4f8ff,0xc8ccc8,1.65]},
 laund:{lights:'linear',hung:['poster','cork','tvW'],stand:['stackchairs','fig','cooler','arcade'],groups:['foldtable'],clutter:['papers','mug'],amb:[0xf4f8ff,0xc8ccc8,1.6]},
 tattoo:{floor:'checker',paint:0xb8262a,lights:'edison',hung:['flash','posters','flash','mirrorR','neon','shelfW'],neon:'NO REGRETS',neonC:'#ff3a5a',stand:['cabinet','toolchest','fig','cabinet'],groups:['reading'],clutter:['ink','jars','bottles','lampT'],amb:[0xfff0e0,0xa88070,1.45]},
};
const SDBROWSE=new Set(['gondolaW','bookcase','dispcase','arcade','jukebox','sideboard','cabinet','toolchest','cooler']),SDLOOK=new Set(['gallery','poster','posters','flash','menu','cork','kidart','whiteboard','neon']);
const SDMAP={hendersons:'home',vandermeer:'home',mayor:'home',home_fixer:'shabby',home_cottage:'home',home_colonial:'home',home_loft:'loft',home_penthouse:'modern',realty:'office',cityhall:'office',bank:'office',
 club:'gym',bakery:'cafe',donut:'diner',pharmacy:'pharm',laundry:'laund',salon:'tattoo',comedy:'tiki',tavern:'pub',casino:'casino',comm:'hall',mall:'mall',school:'class',gala:'gala',pawn:'pawn',threads:'boutique'};
function sdDress(I){return withSeed('dress'+I.id,()=>sdDressRaw(I));}
function sdDressRaw(I){if(I.listing&&I.listing.bare){const m=I.floorMesh&&I.floorMesh.material;if(m){m.map=sdFloorTex('concrete');m.color.set(0xffffff);m.needsUpdate=true;}return;}// the vacant lot: bare concrete, nothing else
 const th=SDT[SDMAP[I.id]||(I.kind==='home'?'home':'office')];if(!th||!I.w)return;const S=sdScan(I),{w,d}=S,X=I.X,Z=I.Z;
 const dg=new THREE.Group();scene.add(dg);I.sdg=dg;SDCUR={dg,seats:[],spots:[]};const HM=I.kind==='home'&&!!I.listing,MV=[],mvr=(g,kind,c)=>{if(HM)MV.push({g,kind,col:c||null});};/* in a home, each piece stays whole and joins build mode (29zd/29zi) *//* mergeStatic detaches I.bg once it has merged it, so this goes straight into the scene */const R=new THREE.Group();R.position.set(X(0),0,Z(0));dg.add(R);// R: room-local frame
 const surfIn=(g)=>(lx,ly,lz,sw,sd)=>{dg.updateMatrixWorld(true);// from the top, or R's matrix is still identity and the clutter lands in town
 const p=new THREE.Vector3(lx,ly,lz).applyMatrix4(g.matrixWorld);const e=new THREE.Euler().setFromRotationMatrix(g.matrixWorld);const q=Math.abs(Math.sin(e.y))>.7;S.surf.push({x:p.x-X(0),z:p.z-Z(0),y:p.y,hw:(q?sd:sw)/2,hd:(q?sw:sd)/2,g});};
 // floor finish and a feature wall
 if(th.floor&&HM&&I.floorMesh){const m=I.floorMesh.material;m.map=sdFloorTex(th.floor);m.color.set(0xffffff);m.roughness=th.floor==='concrete'?.45:.9;m.needsUpdate=true;}
 else if(th.floor){const g=new THREE.PlaneGeometry(w,d);scaleUV(g,w/(th.floor==='checker'?1.2:th.floor==='carpet'?3:4),d/(th.floor==='checker'?1.2:th.floor==='carpet'?3:4));mesh(g,new THREE.MeshStandardMaterial({map:sdFloorTex(th.floor),roughness:th.floor==='concrete'?.45:.9,metalness:th.floor==='concrete'?.05:0}),0,.057,0,R,false).rotation.x=-Math.PI/2;}
 const feat=th.feat?pick(th.feat):null;const wallPlane=(map,hex,len,x,z,ry)=>{const g=new THREE.PlaneGeometry(len,SDH);if(map)scaleUV(g,len/(map===TX.brick?2.2:1.6),SDH/(map===TX.brick?2.2:1.6));const m=mesh(g,new THREE.MeshStandardMaterial({map:map||null,color:col(hex||0xffffff),roughness:.85}),x,SDH/2,z,R,false);m.rotation.y=ry;};
I.sdFeat=feat;
 if(feat&&!HM)wallPlane(feat==='brick'?TX.brick:sdWallTex(feat),feat==='brick'?0xd8b8a8:0xffffff,w,0,-d/2+.006,0);
 if(th.paint&&HM&&I.wallMat){I.wallMat.color.copy(col(th.paint));I.wallMat.map=wallpaperTex('plain');I.wallMat.needsUpdate=true;}
 if(th.paint&&!HM){wallPlane(null,th.paint,w,0,-d/2+.006,0);wallPlane(null,th.paint,d,-w/2+.006,0,Math.PI/2);wallPlane(null,th.paint,d,w/2-.006,0,-Math.PI/2);}
 sdCeil(S,dg,th);
 // the walls: back, left, right, and the front either side of the door
 const WALLS=[{L:w,at:s=>[s,-d/2],ry:0,n:[0,1]},{L:d,at:s=>[-w/2,s],ry:Math.PI/2,n:[1,0]},{L:d,at:s=>[w/2,-s],ry:-Math.PI/2,n:[-1,0]},{L:w,at:s=>[-s,d/2],ry:Math.PI,n:[0,-1],door:1}];
 const rect=(Wd,s,a,b,dep0,dep1)=>{const [x,z]=Wd.at(s);const t=[Wd.n[1],-Wd.n[0]];// t: along the wall (rotated normal)
  const xs=[x+t[0]*a+Wd.n[0]*dep0,x+t[0]*b+Wd.n[0]*dep0,x+t[0]*a+Wd.n[0]*dep1,x+t[0]*b+Wd.n[0]*dep1],zs=[z+t[1]*a+Wd.n[1]*dep0,z+t[1]*b+Wd.n[1]*dep0,z+t[1]*a+Wd.n[1]*dep1,z+t[1]*b+Wd.n[1]*dep1];return [Math.min(...xs),Math.max(...xs),Math.min(...zs),Math.max(...zs)];};
 const place=(Wd,s,spec,dep0,dep1,y0,y1)=>{const [x0,x1,z0,z1]=rect(Wd,s,-spec.w/2,spec.w/2,dep0,dep1);if(Wd.door&&Math.abs(s)<1.8+spec.w/2)return false;if(!sdFree(S,x0,x1,z0,z1,y0,y1))return false;sdMark(S,x0,x1,z0,z1,y0,y1,false);return [x0,x1,z0,z1];};
 // standing pieces first, with gaps, so the walls don't become one long cabinet
 let si=Math.floor(Math.random()*th.stand.length);
 for(const Wd of WALLS){let s=-Wd.L/2+.5;while(s<Wd.L/2-.5){const k=th.stand[si%th.stand.length],sp=SDFLOOR[k];const r=place(Wd,s+sp.w/2,sp,.12,sp.dep+.05,0,sp.h);
  if(r){const [x,z]=Wd.at(s+sp.w/2);const g=sdG(R,x+Wd.n[0]*.04,0,z+Wd.n[1]*.04,Wd.ry);sp.f(g,th,S,surfIn(g));if(SDBROWSE.has(k))sdSpot(g,0,sp.dep+.6);const cc=sp.col?addCol(X(r[0]+.05),X(r[1]-.05),Z(r[2]+.05),Z(r[3]-.05),sp.h):null;mvr(g,'sd_'+k,cc);
   sdMark(S,r[0]-.2,r[1]+.2,r[2],r[3]+.55,0,1.2,false);si++;s+=sp.w+.6+Math.random()*1.4;}else s+=.25;}}
 // hung pieces wherever the wall is clear at their height
 let hi=Math.floor(Math.random()*th.hung.length);
 for(const Wd of WALLS){let s=-Wd.L/2+.4;while(s<Wd.L/2-.4){const k=th.hung[hi%th.hung.length],sp=SDWALL[k];const r=place(Wd,s+sp.w/2,sp,0,.3,sp.y0,sp.y1);
  if(r){const [x,z]=Wd.at(s+sp.w/2);const hg=sdG(R,x,0,z,Wd.ry);hg.userData.side=['N','W','E','S'][WALLS.indexOf(Wd)];hg.userData.wk=k;sp.f(hg,th);if(SDLOOK.has(k)&&sdFree(S,...rect(Wd,s+sp.w/2,-.3,.3,.7,1.1),0,1.8))sdSpot(hg,0,.9);hi++;s+=sp.w+.25+Math.random()*.6;}else s+=.25;}}
 // groups on the open floor: keep a walkway round each
 const area=w*d,nG=Math.max(1,Math.round(area/45));let gi=0;
 for(let tries=0;tries<120&&gi<nG;tries++){const k=th.groups[gi%th.groups.length],sp=SDGRP[k];const rot=Math.random()<.5?0:Math.PI/2,gw=rot?sp.d:sp.w,gd=rot?sp.w:sp.d;
  const x=(Math.random()-.5)*(w-gw-1),z=(Math.random()-.5)*(d-gd-1);const m=.55;if(!sdFree(S,x-gw/2-m,x+gw/2+m,z-gd/2-m,z+gd/2+m,0,2.2))continue;
  sdMark(S,x-gw/2-.3,x+gw/2+.3,z-gd/2-.3,z+gd/2+.3,0,2.2,false);const g=sdG(R,x,0,z,rot+(Math.random()<.5?0:Math.PI));sp.f(g,th,S,surfIn(g));const cc=addCol(X(x-gw/2+.25),X(x+gw/2-.25),Z(z-gd/2+.25),Z(z+gd/2-.25),.8);mvr(g,'sd_'+k,cc);gi++;}
 // clutter on every flat surface: ours, and the room's own counters and tables
 const spots=[];const ok=(x,z)=>spots.every(p=>Math.hypot(p[0]-x,p[1]-z)>.5);
 const owners=HM?[...MV,...(I.mv||[])].map(m=>{dg.updateMatrixWorld(true);m.g.updateMatrixWorld(true);return {g:m.g,b:new THREE.Box3().setFromObject(m.g)};}):[];
 const onto=(fn,x,z,g)=>{const n0=R.children.length;fn();if(!HM)return;let o=g;if(!o){const wx=X(x),wz=Z(z);const hit=owners.find(q=>wx>q.b.min.x&&wx<q.b.max.x&&wz>q.b.min.z&&wz<q.b.max.z);o=hit&&hit.g;}
  if(!o)return;dg.updateMatrixWorld(true);for(const c of R.children.slice(n0))o.attach(c);};
 for(const s of S.surf){const n=Math.max(1,Math.min(3,Math.round((s.hw||s.r||.3)*2.2)));for(let k=0;k<n;k++){const x=s.x+(s.hw!==undefined?(Math.random()-.5)*2*s.hw*.8:(Math.random()-.5)*s.r),z=s.z+(s.hd!==undefined?(Math.random()-.5)*2*s.hd*.6:(Math.random()-.5)*s.r);if(!ok(x,z))continue;spots.push([x,z]);const k2=pick(th.clutter);onto(()=>SDCL[k2](R,x,s.y,z),x,z,s.g);}}
 const {nx,nz,T,B}=S;const cand=[];for(let j=1;j<nz-1;j++)for(let i=1;i<nx-1;i++){const t=T[j*nx+i];if(t<.6||t>1.25)continue;let flat=true;for(let dj=-1;dj<=1&&flat;dj++)for(let di=-1;di<=1;di++){if(Math.abs(T[(j+dj)*nx+i+di]-t)>.025){flat=false;break;}}
  if(!flat||(B[j*nx+i]&sdBits(Math.floor((t+.06)/SDB),Math.floor((t+.4)/SDB))))continue;
  const run=(di,dj)=>{let n=0;for(let q=1;q<12;q++){const ii=i+di*q,jj=j+dj*q;if(ii<0||jj<0||ii>=nx||jj>=nz||Math.abs(T[jj*nx+ii]-t)>.025)break;n++;}return n;};if((run(1,0)+run(-1,0))*SDC>1.3&&(run(0,1)+run(0,-1))*SDC>1.3)continue;// a bed, a tub, a ring: not a table
  cand.push([-w/2+(i+.5)*SDC,t,-d/2+(j+.5)*SDC]);}
 for(let k=cand.length-1;k>0;k--){const q=Math.floor(Math.random()*(k+1));[cand[k],cand[q]]=[cand[q],cand[k]];}
 let nc=0;for(const [x,y,z] of cand){if(nc>=Math.round(area/9))break;if(!ok(x,z))continue;spots.push([x,z]);const k2=pick(th.clutter);onto(()=>SDCL[k2](R,x,y+.002,z),x,z,null);nc++;}
 I.amb=th.amb;I.seats=SDCUR.seats;I.spots=SDCUR.spots;I.sdS=S;SDCUR=null;I.sdStat={stand:si,hung:hi,groups:gi,clutter:nc,surf:S.surf.length,free:S.B.filter(b=>!(b&7)).length+'/'+S.B.length};
 if(HM){dg.updateMatrixWorld(true);for(const m of MV){scene.attach(m.g);m.g.userData.mv=true;mergeDeep(m.g);}I.mv=(I.mv||[]).concat(MV,S.I.mvL||[]);I.mvL=null;// lights stay unmerged: their glow is per mesh
  /* hung pieces: each its own piece too, kept apart (I.mvW, ids hw0…) so the house's hf ids keep their numbers; 29zj slides them along the walls */
  I.mvW=[];for(const hg of R.children.filter(c=>c.userData.side)){scene.attach(hg);hg.userData.mv=true;hg.userData.wall=1;mergeDeep(hg);I.mvW.push({g:hg,kind:'sdw_'+hg.userData.wk,col:null});}I.sdSide={};if(I.sdTop){scene.attach(I.sdTop);mergeDeep(I.sdTop);}}
 mergeDeep(dg);}
{const t0=performance.now();for(const I of INTL){try{sdDress(I);}catch(e){console.warn('set dressing',I.id,e);}}window.__sdms=performance.now()-t0;}

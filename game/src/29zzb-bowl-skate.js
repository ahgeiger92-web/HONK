/* ---------- Bowl-O-Rama & Skate (12-14) ----------
   Southgate's bowling alley, rebuilt as one hall (44 x 30 m) at SG_IN.bowl. Left: eight lanes with real pins. Each lane
   runs a little 2D physics world in lane space (u across, v down the lane from the foul line): ball and pin impulses,
   pins that wobble, tip and slide, gutters, kickbacks, the pit, a sweep bar and a pinsetter. Ten-frame scoring with the
   tenth-frame bonus balls, a monitor over every lane. Five regulars bowl their own games on lanes 1, 2, 5, 7 and 8
   (honk during their approach and it goes in the gutter). Lane 4 is broken. Lane 6 is haunted: pins fall on their own,
   and if you bowl there it sometimes helps. You bowl through Earl (MG.on 'bowl'): walk to aim, turn, click, click.
   Right: a roller rink. Bree rents skates; on the rink floor skates glide (goose.glide, see 13-goose-update: the body
   keeps its momentum). Rail with a gate, disco ball, light spots, DJ Rollo calling the skates (all, couples, reverse,
   speed), seven skaters who fall over when you hit them, Dakota who races you three laps. Lobby: Earl's shoe counter,
   Wanda's snack bar, three arcade cabinets, a claw machine. Everything is built under withSeed: the town's seeded build
   can't shift (29zu draws the old room's 2861 numbers in its place). */
const BS={I:SG_IN.bowl,lanes:[],sk:[],bow:[],mode:'all',modeT:80,race:null,game:null,cam:0,spots:[],arc:[],gin:false,rent:null};
const _bsAx=V(),BS_ZF=3,BS_LX=i=>-19.6+i*1.9,BS_RK={cx:12,cz:-4.5,ax:8.5,az:9.3,r:4.5,g0:8.6,g1:10.6};
const BS_PIN=[[0,0],[.026,0],[.04,.04],[.06,.12],[.058,.17],[.035,.24],[.022,.27],[.027,.32],[.03,.35],[.02,.375],[0,.38]];
/* the rink is a rounded rectangle: signed distance (negative inside) and a point s metres along a path inset from the rail */
function bsSd(x,z,ins=0){const R=BS_RK,ax=R.ax-ins,az=R.az-ins,r=Math.max(.6,R.r-ins);const qx=Math.abs(x-R.cx)-ax+r,qz=Math.abs(z-R.cz)-az+r;return Math.hypot(Math.max(qx,0),Math.max(qz,0))+Math.min(Math.max(qx,qz),0)-r;}
function bsPath(ins){const R=BS_RK,ax=R.ax-ins,az=R.az-ins,r=Math.max(.6,R.r-ins),lx=2*(ax-r),lz=2*(az-r);return {ax,az,r,lx,lz,P:2*lx+2*lz+2*Math.PI*r};}
function bsAt(p,s){const {ax,az,r,lx,lz,P}=p;s=((s%P)+P)%P;const cx=BS_RK.cx,cz=BS_RK.cz,q=Math.PI/2;
 const seg=[[lz/2,t=>[ax,t,0,1]],[q*r,t=>{const a=t/r;return [ax-r+Math.cos(a)*r,az-r+Math.sin(a)*r,-Math.sin(a),Math.cos(a)];}],[lx,t=>[ax-r-t,az,-1,0]],[q*r,t=>{const a=q+t/r;return [-(ax-r)+Math.cos(a)*r,az-r+Math.sin(a)*r,-Math.sin(a),Math.cos(a)];}],
  [lz,t=>[-ax,az-r-t,0,-1]],[q*r,t=>{const a=2*q+t/r;return [-(ax-r)+Math.cos(a)*r,-(az-r)+Math.sin(a)*r,-Math.sin(a),Math.cos(a)];}],[lx,t=>[-(ax-r)+t,-az,1,0]],[q*r,t=>{const a=3*q+t/r;return [ax-r+Math.cos(a)*r,-(az-r)+Math.sin(a)*r,-Math.sin(a),Math.cos(a)];}],[lz/2,t=>[ax,-(az-r)+t,0,1]]];
 for(const [L,f] of seg){if(s<=L){const [x,z,dx,dz]=f(s);return {x:cx+x,z:cz+z,dx,dz};}s-=L;}const [x,z,dx,dz]=seg[0][1](0);return {x:cx+x,z:cz+z,dx,dz};}

/* ---------- scoring ---------- */
function bsScore(r){let i=0,tot=0;const fr=[];for(let f=0;f<10&&i<r.length;f++){if(r[i]===10){if(r.length<i+3){fr.push(null);break;}tot+=10+r[i+1]+r[i+2];fr.push(tot);i++;}
  else{if(r.length<i+2){fr.push(null);break;}const s=r[i]+r[i+1];if(s===10){if(r.length<i+3){fr.push(null);break;}tot+=10+r[i+2];}else tot+=s;fr.push(tot);i+=2;}}return {fr,tot};}
function bsMarks(r){const d=x=>x===undefined?'':x===10?'X':x?String(x):'-',out=[];let i=0;
 for(let f=0;f<10&&i<r.length;f++){if(f<9){if(r[i]===10){out.push(['','X']);i++;}else{const a=r[i],b=r[i+1];out.push([d(a)==='X'?'X':a?String(a):'-',b===undefined?'':a+b===10?'/':b?String(b):'-']);i+=2;}}
  else{const [a,b,c]=r.slice(i);const m=[d(a)];if(b!==undefined)m.push(a!==10&&a+b===10?'/':d(b));if(c!==undefined)m.push(a===10&&b!==10&&b+c===10?'/':d(c));out.push(m);i=r.length;}}return out;}
function bsAdvance(gm,k){gm.rolls.push(k);
 if(gm.f<9){if(gm.b===0&&k<10){gm.b=1;return 'keep';}gm.f++;gm.b=0;if(gm.f===9)gm.r10=gm.rolls.length;return 'reset';}
 const t=gm.rolls.slice(gm.r10),[a,b]=t;if(t.length===1)return a===10?'reset':'keep';if(t.length===2){if(a===10)return b===10?'reset':'keep';return a+b===10?'reset':'done';}return 'done';}
const bsGame=nm=>({nm,rolls:[],f:0,b:0,r10:0});

/* ---------- the hall ---------- */
withSeed('bowl-skate',()=>{const I=bizRoom(BS.I,44,30,0x2a2440,0x2a2a4a),g=I.bg,X=I.X,Z=I.Z;BS.dyn=new THREE.Group();scene.add(BS.dyn);
 /* cosmic carpet everywhere the lanes and the rink aren't */
 {const t=ctex(512,512,(c,w,h)=>{c.fillStyle='#1a1638';c.fillRect(0,0,w,h);const C=['#ff5fa2','#4fd0ff','#f2c230','#7ee06a','#b07aff'];for(let i=0;i<70;i++){c.fillStyle=pick(C);const x=Math.random()*w,y=Math.random()*h,s=6+Math.random()*14,k=Math.floor(Math.random()*3);c.save();c.translate(x,y);c.rotate(Math.random()*6);
   if(k===0){c.beginPath();for(let j=0;j<10;j++){const a=j*Math.PI/5,rr=j%2?s*.45:s;c.lineTo(Math.cos(a)*rr,Math.sin(a)*rr);}c.fill();}else if(k===1){c.lineWidth=3;c.strokeStyle=c.fillStyle;c.beginPath();c.arc(0,0,s*.7,0,6.3);c.stroke();}else{c.fillRect(-s,-2,s*2,4);c.fillRect(-2,-s*.6,4,s*1.2);}c.restore();}});
  for(const [x0,x1,z0,z1] of [[-22,22,BS_ZF+4.6,15],[-4.85,22,-15,BS_ZF+4.6]]){const tt=t.clone();tt.needsUpdate=true;tt.repeat.set((x1-x0)/9,(z1-z0)/9);
   const m=mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),new THREE.MeshStandardMaterial({map:tt,roughness:.95}),X((x0+x1)/2),.056,Z((z0+z1)/2),g,false);m.rotation.x=-Math.PI/2;}
  box(17.2,.04,22.6,M(0x141224,{roughness:.6}),X(-13.45),.03,Z(-15+11.3),g,false);}
 /* lanes */
 const laneT=ctex(128,1024,(c,w,h)=>{c.fillStyle='#d8b078';c.fillRect(0,0,w,h);for(let x=0;x<w;x+=6){c.fillStyle=`rgba(${120+Math.random()*40|0},${80+Math.random()*30|0},40,.18)`;c.fillRect(x,0,1,h);}
   for(let x=0;x<w;x+=6)for(let y=0;y<h;y+=40+Math.random()*90){c.fillStyle='rgba(90,60,30,.12)';c.fillRect(x,y,6,1);}
   c.fillStyle='#5a2a1a';for(let k=0;k<7;k++){const x=w*(k+.5)/7,y=h*(1-4.6/15.8)+Math.abs(k-3)*9;c.beginPath();c.moveTo(x,y-10);c.lineTo(x-5,y+6);c.lineTo(x+5,y+6);c.fill();}
   for(let k=0;k<5;k++){c.beginPath();c.arc(w*(k+1)/6,h*(1-2.1/15.8),2.5,0,6.3);c.fill();}
   for(let r=0;r<4;r++)for(let p=0;p<=r;p++){c.beginPath();c.arc(w/2+(p-r/2)*.305/1.06*w,h*(1-(14.5+r*.264)/15.8),3,0,6.3);c.fill();}},false);
 const laneM=new THREE.MeshStandardMaterial({map:laneT,roughness:.18,metalness:.05}),apM=M(0xd8b078,{roughness:.25}),gutM=M(0x3a3a40,{roughness:.4,metalness:.3}),capM=M(0x1d1a30,{roughness:.5});
 for(let i=0;i<8;i++){const x=BS_LX(i);const lm=mesh(new THREE.PlaneGeometry(1.06,15.8),laneM,X(x),.07,Z(BS_ZF-7.9),g,false);lm.rotation.x=-Math.PI/2;
  box(1.06,.02,4.6,apM,X(x),.06,Z(BS_ZF+2.3),g,false);for(const s of [-1,1]){box(.24,.02,15.8,gutM,X(x+s*.65),.045,Z(BS_ZF-7.9),g,false);}
  for(const s of [-1,1])box(.06,.1,2.4,M(0xc8ccd0,{metalness:.7,roughness:.3}),X(x+s*.8),.1,Z(BS_ZF-14.6),g);}
 for(let i=0;i<=8;i++){const x=BS_LX(0)-.95+i*1.9;box(.36,.09,15.8,capM,X(x),.05,Z(BS_ZF-7.9),g,false);}
 box(16.2,.02,.06,M(0x8a1a1a),X(-12.95),.075,Z(BS_ZF),g,false);
 /* masking panel, pit and pinsetters */
 {const t=ctex(1024,128,(c,w,h)=>{const gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2a1650');gr.addColorStop(1,'#140c2a');c.fillStyle=gr;c.fillRect(0,0,w,h);for(let i=0;i<60;i++){c.fillStyle=`rgba(255,255,255,${.3+Math.random()*.6})`;c.fillRect(Math.random()*w,Math.random()*h,2,2);}
   c.font='900 22px Arial';c.textAlign='center';for(let i=0;i<8;i++){const x=w*(i+.5)/8;c.fillStyle=i===3?'#666':'#ffd84f';c.fillText(String(i+1),x,30);c.fillStyle=pick(['#ff5fa2','#4fd0ff','#7ee06a']);c.beginPath();c.arc(x,78,18,0,6.3);c.fill();c.fillStyle='#140c2a';c.beginPath();c.arc(x-5,72,3,0,6.3);c.arc(x+5,72,3,0,6.3);c.arc(x,84,3,0,6.3);c.fill();}},false);
  mesh(new THREE.PlaneGeometry(16.2,2.05),new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.45}),X(-12.95),2.15,Z(BS_ZF-15.95),g,false);
  box(16.2,.06,.3,M(0xfff6e0,{emissive:col(0xfff0d0),emissiveIntensity:1.2}),X(-12.95),1.1,Z(BS_ZF-15.9),g,false);
  box(16.2,1.1,1.6,M(0x0c0a14),X(-12.95),.55,Z(-14.2),g);addCol(X(-21),X(-4.9),Z(-15),Z(BS_ZF-16.25),1.3);
  box(16.2,.08,2.4,M(0x1d1a30),X(-12.95),3.15,Z(BS_ZF-15.2),g,false);}
 /* ball returns, benches, monitors */
 for(let k=0;k<4;k++){const x=(BS_LX(k*2)+BS_LX(k*2+1))/2;box(.55,.55,1.6,M(0x2a2440,{roughness:.4}),X(x),.28,Z(BS_ZF+5.3),g);roundedBox(.62,.3,.7,.12,M(0x4fd0ff,{roughness:.3}),X(x),.62,Z(BS_ZF+5.7),g);
  for(let b=0;b<3;b++)sph(.109,M(pick([0x2c5fa8,0xc0392b,0x2a8a5a,0x7a2a8a,0xf2c230,0x111111]),{roughness:.15,metalness:.1}),X(x),.66+.1,Z(BS_ZF+5.1-b*.24),g,14,10);
  addCol(X(x)-.3,X(x)+.3,Z(BS_ZF+4.5),Z(BS_ZF+6.1),.9);
  for(const dx of [-.9,.9]){box(1.6,.45,.55,M(pick([0xff5fa2,0x4fd0ff,0xf2c230]),{roughness:.5}),X(x+dx),.25,Z(BS_ZF+7.2),g);box(1.6,.5,.12,M(0x1d1a30),X(x+dx),.6,Z(BS_ZF+7.5),g);}
  addCol(X(x)-1.7,X(x)+1.7,Z(BS_ZF+6.9),Z(BS_ZF+7.6),.9);}
 for(let i=0;i<8;i++){const x=BS_LX(i),cv=document.createElement('canvas');cv.width=512;cv.height=160;const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;
  const m=mesh(new THREE.PlaneGeometry(1.7,.53),new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.8}),X(x),2.75,Z(BS_ZF+.8),g,false);box(1.8,.62,.1,M(0x111111),X(x),2.75,Z(BS_ZF+.74),g,false);
  BS.lanes.push(bsLane(i,cv,t));}
 /* Earl's shoe counter, Wanda's snack bar, Bree's skate counter (all against the front wall, owners behind them) */
 bizCounter(I,-14,12.6,5,0x4fd0ff);for(let i=0;i<24;i++)box(.34,.2,.3,M(pick([0xc0392b,0x2c5fa8,0x2a2a2a,0xf2c230,0xf4f4f0])),X(-17.2+(i%8)*.46),.4+Math.floor(i/8)*.34,Z(14.7),g);box(3.9,1.2,.4,M(0x3a2a1e),X(-15.6),.6,Z(14.75),g);
 wallSign(I,'SHOES ARE NOT OPTIONAL','#1a1530','#ff5fa2',-14,14.83,4.6,2.6,Math.PI);
 bizCounter(I,-5,12.6,4,0xff5fa2);box(1,.5,.5,M(0x88c8e8,{roughness:.15,metalness:.2}),X(-6.2),1.25,Z(12.6),g);box(.8,.4,.4,M(0xc8ccd0,{metalness:.6,roughness:.3}),X(-4.6),1.2,Z(12.6),g);
 for(let k=0;k<3;k++)cyl(.09,.08,.5,M(0x3a7ad8,{roughness:.1,transparent:true,opacity:.8}),X(-6.5+k*.3),1.5,Z(12.6),g,10);
 wallSign(I,'NACHOS · RINK DOGS · BLUE','#ff5fa2','#1a1530',-5,14.83,4.2,2.6,Math.PI);
 bizCounter(I,10,12.6,4.6,0xf2c230);for(let i=0;i<18;i++){const sx=X(8+(i%6)*.7),sy=.45+Math.floor(i/6)*.38;box(.22,.14,.3,M(0xf06aa8,{roughness:.5}),sx,sy,Z(14.7),g);}box(4.6,1.2,.4,M(0x3a2a1e),X(10),.6,Z(14.75),g);
 wallSign(I,'SKATE RENTAL · ALL SIZES (TWO)','#f2c230','#1a1530',10,14.83,4.8,2.6,Math.PI);
 wallSign(I,'BOWL-O-RAMA & SKATE','#1a1530','#4fd0ff',0,14.83,6.5,3.05,Math.PI);
 wallSign(I,'ROLLER SKATING · ALL AGES · NO GEESE (PENDING)','#1a1530','#ff5fa2',21.83,-4.5,8,2.7,-Math.PI/2);
 /* lobby tables */
 for(const [tx,tz] of [[-1,9.6],[3.5,10],[16,8.6]]){cyl(.5,.5,.05,M(0xf4f4f0,{roughness:.3}),X(tx),.75,Z(tz),g,16);cyl(.05,.05,.72,M(0xc8ccd0,{metalness:.7}),X(tx),.37,Z(tz),g,8);addCol(X(tx)-.5,X(tx)+.5,Z(tz)-.5,Z(tz)+.5,.8);
  for(const a of [0,2.1,4.2])cyl(.2,.2,.45,M(0xff5fa2,{roughness:.5}),X(tx+Math.sin(a)*.85),.23,Z(tz+Math.cos(a)*.85),g,12);}
 BS.sit=[sitHuman({skin:0xc89870,shirt:0x3a6a9a,pants:0x2a2a3a,hair:0x2a1a10},I,-1.85,9.6,Math.PI/2),sitHuman({skin:0x8a5a3a,shirt:0xf2c230,pants:0x3a3a4a,hair:0x1a1a1a},I,3.5,10.85,Math.PI),
  sitHuman({skin:0xf0c8a0,shirt:0x7a2a4a,pants:0x2a3a5a,hair:0xa06030},I,-14.95,BS_ZF+7.25,Math.PI),sitHuman({skin:0xd8a888,shirt:0x2a8a5a,pants:0x2a2a2a,hair:0x6a6a6a},I,-7.2,BS_ZF+7.25,Math.PI)];
 /* arcade cabinets and the claw */
 const cab=(x,z,name,hue)=>{const t=ctex(128,128,(c,w,h)=>{c.fillStyle='#050510';c.fillRect(0,0,w,h);c.fillStyle=hue;c.font='900 15px Arial';c.textAlign='center';c.fillText(name,w/2,22);for(let i=0;i<18;i++){c.fillStyle=pick(['#ff5fa2','#4fd0ff','#f2c230','#7ee06a']);c.fillRect(Math.random()*w,30+Math.random()*80,6,6);}c.fillStyle='#fff';c.fillText('INSERT COIN',w/2,120);},false);
  box(.8,1.9,.75,M(0x1a1638,{roughness:.5}),X(x),.95,Z(z),g);const s=mesh(new THREE.PlaneGeometry(.6,.5),new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.9}),X(x),1.42,Z(z-.38),g,false);s.rotation.y=Math.PI;s.rotation.x=.18;
  box(.8,.12,.4,M(0x2a2a2e),X(x),1.02,Z(z-.5),g);sph(.04,M(0xe0484b),X(x-.15),1.1,Z(z-.55),g,8,6);addCol(X(x)-.42,X(x)+.42,Z(z)-.6,Z(z)+.4,2);BS.arc.push({x:X(x),z:Z(z-.9),name});};
 /* the cabinets face the lobby (-z), so their screens are on the -z side */
 cab(16.4,13.9,'GOOSE PATROL','#f2c230');cab(17.4,13.9,'LANE RAIDERS','#4fd0ff');cab(18.4,13.9,'WHACK-A-MALLARD','#7ee06a');
 {const cx=20.4,cz=12.6;box(1.1,1,1.1,M(0xff5fa2,{roughness:.4}),X(cx),.5,Z(cz),g);const gl=box(1.06,1.1,1.06,new THREE.MeshStandardMaterial({color:0xcfefff,transparent:true,opacity:.22,roughness:.05}),X(cx),1.55,Z(cz),g,false);gl.renderOrder=2;
  box(1.1,.12,1.1,M(0xff5fa2),X(cx),2.15,Z(cz),g);for(let i=0;i<16;i++)sph(.09,M(pick([0x8a5a3a,0xf2c230,0x4fd0ff,0xff5fa2,0x7ee06a]),{roughness:1}),X(cx-.4+(i%4)*.26),1.1+Math.floor(i/4)*.04,Z(cz-.35+Math.floor(i/4)*.22),g,8,6);
  addCol(X(cx)-.6,X(cx)+.6,Z(cz)-.6,Z(cz)+.6,2.2);BS.claw={x:X(cx),z:Z(cz-1.1)};BS.clawArm=box(.08,.4,.08,M(0xc8ccd0,{metalness:.8}),X(cx),1.85,Z(cz),BS.dyn);}
 /* the rink: maple floor, kickboard and a neon rail, posts, the gate gap, skate benches */
 {const R=BS_RK,sh=new THREE.Shape(),ax=R.ax,az=R.az,r=R.r;sh.moveTo(-ax+r,-az);sh.lineTo(ax-r,-az);sh.quadraticCurveTo(ax,-az,ax,-az+r);sh.lineTo(ax,az-r);sh.quadraticCurveTo(ax,az,ax-r,az);sh.lineTo(-ax+r,az);sh.quadraticCurveTo(-ax,az,-ax,az-r);sh.lineTo(-ax,-az+r);sh.quadraticCurveTo(-ax,-az,-ax+r,-az);
  const fg=new THREE.ShapeGeometry(sh,12);const ft=plankTex();const fm=mesh(fg,new THREE.MeshStandardMaterial({map:ft,color:col(0xf0d0a0),roughness:.12,metalness:.05}),X(R.cx),.065,Z(R.cz),g,false);fm.rotation.x=-Math.PI/2;
  const lg=ctex(256,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.strokeStyle='#ff5fa2';c.lineWidth=10;c.beginPath();c.arc(w/2,h/2,w*.42,0,6.3);c.stroke();c.fillStyle='#4fd0ff';c.font='900 44px Arial';c.textAlign='center';c.fillText('SKATE',w/2,h/2+4);c.font='900 22px Arial';c.fillStyle='#ff5fa2';c.fillText('EST. 1979',w/2,h/2+40);},false);
  const lm=mesh(new THREE.PlaneGeometry(5,5),new THREE.MeshStandardMaterial({map:lg,transparent:true,roughness:.2}),X(R.cx),.07,Z(R.cz),g,false);lm.rotation.x=-Math.PI/2;
  const kick=M(0x3a2a6a,{roughness:.6}),neon=M(0xff5fa2,{emissive:col(0xff5fa2),emissiveIntensity:1.4,roughness:.4}),post=M(0xc8ccd0,{metalness:.7,roughness:.3}),p=bsPath(0);let pc=0;
  for(let s=0;s<p.P;s+=.5){const a=bsAt(p,s),b=bsAt(p,s+.5),mx=(a.x+b.x)/2,mz=(a.z+b.z)/2;if(mx>R.cx-R.ax+R.g0-.05&&mx<R.cx-R.ax+R.g1+.05&&mz>R.cz+R.az-.6)continue;
   const L=Math.hypot(b.x-a.x,b.z-a.z)+.02,ry=Math.atan2(b.x-a.x,b.z-a.z);const k=box(.08,.9,L,kick,X(mx),.45,Z(mz),g);k.rotation.y=ry;const n=box(.12,.07,L,neon,X(mx),1.0,Z(mz),g,false);n.rotation.y=ry;if(pc++%4===0)cyl(.03,.03,1,post,X(a.x),.5,Z(a.z),g,6);}
  for(const z of [-6,-2,2]){box(.5,.45,2.6,M(0x4fd0ff,{roughness:.5}),X(1.2),.23,Z(z),g);addCol(X(.95),X(1.45),Z(z-1.3),Z(z+1.3),.6);}
  /* disco ball and the light spots that sweep the floor */
  const mt=ctex(128,64,(c,w,h)=>{for(let x=0;x<w;x+=8)for(let y=0;y<h;y+=8){const v=150+Math.random()*105|0;c.fillStyle=`rgb(${v},${v},${v+10})`;c.fillRect(x,y,7,7);}},true);
  BS.disco=sph(.5,new THREE.MeshStandardMaterial({map:mt,metalness:.9,roughness:.15,emissive:col(0x9090a0),emissiveMap:mt,emissiveIntensity:.5}),X(R.cx),2.6,Z(R.cz),BS.dyn,20,14);cyl(.015,.015,.5,post,X(R.cx),2.95,Z(R.cz),g,6);
  for(let i=0;i<12;i++){const m=new THREE.Mesh(new THREE.CircleGeometry(.45+Math.random()*.25,18),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(X(R.cx),.08,Z(R.cz));BS.dyn.add(m);BS.spots.push({m,r:1.5+Math.random()*6,a:Math.random()*6.3,w:(.3+Math.random()*.4)*(i%2?1:-1),c:i%5});}}
 /* DJ booth between the lanes and the rink */
 {box(3.6,.35,2.6,M(0x1a1638),X(-.8),.18,Z(-11.6),g);box(3.2,1.05,.6,M(0x2a2440,{roughness:.4}),X(-.8),.88,Z(-10.5),g);addCol(X(-2.6),X(1),Z(-12.9),Z(-10.2),1.3);
  for(const dx of [-1.6,0]){cyl(.22,.22,.04,M(0x111111),X(-.8+dx+.8),1.42,Z(-10.55),g,16);}box(.5,.06,.3,M(0x333333),X(-.8),1.43,Z(-10.5),g);
  for(const dx of [-2.2,.6]){box(.6,1.1,.55,M(0x111111),X(-.8+dx),.55,Z(-13.4),g);cyl(.18,.18,.04,M(0x333333),X(-.8+dx),.75,Z(-13.12),g,14).rotation.x=Math.PI/2;}
  wallSign(I,'DJ ROLLO · REQUESTS $1 · NO POLKA','#1a1638','#4fd0ff',-.8,-14.83,4,2.4);}
 mergeStatic(g);
 /* the people */
 BS.earl=bizOwner('bs_earl','Earl','Earl · Bowl-O-Rama & Skate',{skin:0xd8a888,shirt:0x7a2a4a,pants:0x2a2a3a,hair:0x8a8a8a,glasses:0x333333},I,-14,13.6,Math.PI);
 BS.wanda=bizOwner('bs_wanda','Wanda','Wanda · Snack Bar',{skin:0xc89870,shirt:0xff5fa2,pants:0x2a2a3a,hair:0xd8c070},I,-5,13.6,Math.PI);
 BS.bree=bizOwner('bs_bree','Bree','Bree · Skate Rental',{skin:0x8a5a3a,shirt:0xf2c230,pants:0x2a3a5a,hair:0x1a1a1a},I,10,13.6,Math.PI);
 BS.rollo=bizOwner('bs_rollo','DJ Rollo','DJ Rollo · Booth',{skin:0xf0c8a0,shirt:0x4fd0ff,pants:0x1a1a1a,hair:0x3a2a1a,glasses:0x111111},I,-.8,-11.6,0);BS.rollo.h.g.position.y=.35;BS.rollo.pos.y=.35;
 const LOOK=[{skin:0xf0c8a0,shirt:0xe0484b,pants:0x2a3a5a,hair:0x6a4a2a},{skin:0x8a5a3a,shirt:0x7ee06a,pants:0x2a2a2a,hair:0x1a1a1a},{skin:0xd8a888,shirt:0xb07aff,pants:0x3a3a4a,hair:0xd8c070},{skin:0xc89870,shirt:0x4fd0ff,pants:0x1a1a3a,hair:0x2a1a10},
  {skin:0xf0c8a0,shirt:0xf2c230,pants:0x5a3a2a,hair:0xa06030},{skin:0x6a4a3a,shirt:0xff5fa2,pants:0x2a2a3a,hair:0x111111},{skin:0xe0b890,shirt:0xffffff,pants:0x2a3a6a,hair:0x8a8a8a},{skin:0xc89870,shirt:0x1a8a8a,pants:0x2a2a2a,hair:0x4a3020}];
 /* five regulars, one per working lane they've claimed */
 [['RHONDA',0],['DUANE',1],['MO',4],['KEITH',6],['TERRY',7]].forEach(([nm,li],k)=>{const L=BS.lanes[li],h=makeHuman(LOOK[k]);BS.dyn.add(h.g);const b={L,h,nm,st:'wait',t:2+k*2.3,gm:bsGame(nm),pos:V(X(L.x),0,Z(BS_ZF+4.2)),name:nm[0]+nm.slice(1).toLowerCase(),h2:1.9,sayCD:0,bubbleT:0,honk:0,skill:.4+Math.random()*.6};L.who=b;BS.bow.push(b);bsMon(L);});
 /* skaters: seven regulars and Dakota */
 const skate=h=>{for(const l of h.legs){const pl=M(0xf4f4f0,{roughness:.5});box(.13,.05,.3,pl,0,-.5,.06,l.knee);for(const z of [-.05,.17]){const w=cyl(.035,.035,.11,M(0xff5fa2),0,-.54,z,l.knee,10);w.rotation.z=Math.PI/2;}}};
 for(let k=0;k<8;k++){const dak=k===7,h=makeHuman(dak?{skin:0x8a5a3a,shirt:0x111111,pants:0x111111,hair:0xff5fa2}:LOOK[(k+3)%8]);skate(h);BS.dyn.add(h.g);
  const ins=dak?3.2:1.2+Math.random()*2.4,p=bsPath(ins);BS.sk.push({h,ins,p,s:dak?0:Math.random()*p.P,spd:dak?2.6:2.2+Math.random()*1.3,down:0,dak,pos:V(),rot:0,name:dak?'Dakota':pick(['A skater','A teenager','A man in a headband','A woman in kneepads']),h2:1.95,sayCD:0,bubbleT:0,v:2.5});}
 for(const L of BS.lanes)if(!L.who)bsMon(L);BS.dak=BS.sk[7];BS.dakSpot={x:X(BS_RK.cx-BS_RK.ax+BS_RK.g1+.9),z:Z(BS_RK.cz+BS_RK.az+1)};
});
function bsLane(i,cv,tex){const L={i,x:BS_LX(i),pins:[],ball:null,st:i===3?'broken':'ready',t:0,who:null,cv,tex,ghostT:20+Math.random()*30,before:10,helped:0};const I=BS.I;
 const pinT=bsLane.pt||(bsLane.pt=ctex(4,64,(c,w,h)=>{c.fillStyle='#f6f4ee';c.fillRect(0,0,w,h);c.fillStyle='#c0282a';c.fillRect(0,19,w,4);c.fillRect(0,25,w,3);},false));
 const pm=bsLane.pm||(bsLane.pm=new THREE.MeshStandardMaterial({map:pinT,roughness:.3}));
 for(let r=0;r<4;r++)for(let p=0;p<=r;p++){const hu=(p-r/2)*.305,hv=14.5+r*.264,m=lathe('bpin',BS_PIN,pm,0,0,0,BS.dyn,12);L.pins.push({hu,hv,u:hu,v:hv,vu:0,vv:0,down:0,gone:0,tilt:0,fa:0,spin:0,wob:0,wf:0,m});}
 L.ball={m:sph(.109,M([0x2c5fa8,0xc0392b,0x2a8a5a,0x7a2a8a,0xf2c230,0x111111,0xff5fa2,0x4fd0ff][i],{roughness:.12,metalness:.15}),0,-5,0,BS.dyn,16,12),u:0,v:0,vu:0,vv:0,on:false,gut:false,hook:0,hit:0};
 if(i===3){for(const P of L.pins)if(Math.random()<.5){P.down=1;P.tilt=Math.PI/2;P.fa=Math.random()*6.3;P.u+=rand(-.2,.2);P.v+=rand(-.3,.4);}}
 bsPinVis(L);return L;}
function bsPinVis(L){const I=BS.I;for(const P of L.pins){const m=P.m;if(P.gone){m.visible=false;continue;}m.visible=true;m.position.set(I.X(L.x+P.u),.05,I.Z(BS_ZF-P.v));
 const t=P.down?P.tilt:P.wob>0?Math.sin(G.t*22+P.hu*9)*.12*P.wob:0;if(!t){m.quaternion.set(0,0,0,1);continue;}const fa=P.down?P.fa:P.hu*7;_bsAx.set(-Math.cos(fa),0,-Math.sin(fa)).normalize();m.quaternion.setFromAxisAngle(_bsAx,t);
 if(P.down)m.position.y=.05+.06*Math.sin(P.tilt);}}
function bsMon(L){const c=L.cv.getContext('2d'),w=512,h=160;c.fillStyle='#0a0a24';c.fillRect(0,0,w,h);c.font='900 26px Arial';c.textAlign='left';c.fillStyle='#ffd84f';c.fillText('LANE '+(L.i+1),12,32);
 if(L.st==='broken'){c.fillStyle='#e0484b';c.font='900 54px Arial';c.textAlign='center';c.fillText('OUT OF ORDER',w/2,108);c.font='20px Arial';c.fillStyle='#aaa';c.fillText('since 1994 · ask Earl · don’t ask Earl',w/2,142);L.tex.needsUpdate=true;return;}
 const who=L.who==='goose'?BS.game&&BS.game.gm:L.who?L.who.gm:null;c.fillStyle='#4fd0ff';c.textAlign='right';c.fillText(L.i===5&&!who?'???':who?who.nm:'OPEN LANE',w-12,32);
 if(!who){c.fillStyle='#7a7aa0';c.font='20px Arial';c.textAlign='center';c.fillText(L.i===5?'nobody is bowling on lane six':'bowl a game: see Earl',w/2,100);L.tex.needsUpdate=true;return;}
 const mk=bsMarks(who.rolls),sc=bsScore(who.rolls);for(let f=0;f<10;f++){const x=8+f*49.6,bw=f===9?54:47;c.strokeStyle='#4a4a7a';c.lineWidth=2;c.strokeRect(x,48,bw,98);c.strokeRect(x+bw-(f===9?54:22),48,f===9?54:22,30);
  const m=mk[f]||[];c.fillStyle='#fff';c.font='900 18px Arial';c.textAlign='center';if(f<9){c.fillText(m[0]||'',x+12,72);c.fillText(m[1]||'',x+bw-11,72);}else for(let j=0;j<3;j++)c.fillText(m[j]||'',x+9+j*18,72);
  if(sc.fr[f]!=null){c.font='900 22px Arial';c.fillStyle='#ffd84f';c.fillText(String(sc.fr[f]),x+bw/2,124);}}
 L.tex.needsUpdate=true;}
/* a ball/pin or pin/pin contact: push apart, exchange an impulse along the normal, return its size */
function bsHit(a,b,ra,ma,mb,e){const du=b.u-a.u,dv=b.v-a.v,d=Math.hypot(du,dv);if(d>=ra||d<1e-6)return 0;const nu=du/d,nv=dv/d,ov=ra-d,tm=ma+mb;a.u-=nu*ov*mb/tm;a.v-=nv*ov*mb/tm;b.u+=nu*ov*ma/tm;b.v+=nv*ov*ma/tm;
 const rv=(a.vu-b.vu)*nu+(a.vv-b.vv)*nv;if(rv<=0)return 0;const j=(1+e)*rv/(1/ma+1/mb);a.vu-=j/ma*nu;a.vv-=j/ma*nv;b.vu+=j/mb*nu;b.vv+=j/mb*nv;return j;}
function bsKnock(P){if(P.down||P.gone)return;P.down=1;P.fa=Math.atan2(P.vu,P.vv)||rand(-.5,.5);P.spin=rand(-4,4);P.tilt=Math.max(P.tilt,.05);}
function bsPhys(L,h){const B=L.ball,PS=L.pins;
 if(B.on){if(B.v>5.5&&B.hook)B.vu+=B.hook*h;B.u+=B.vu*h;B.v+=B.vv*h;
  if(!B.gut&&B.v<13.7&&Math.abs(B.u)>.53){B.gut=true;sTone(null,140,90,.3,'triangle',.05);}if(B.gut){B.u=Math.sign(B.u)*.64;B.vu=0;}
  if(B.v>13.7&&Math.abs(B.u)>.86){B.u=Math.sign(B.u)*.86;B.vu*=-.4;}
  const sp=Math.hypot(B.vu,B.vv);if(sp>0){const ns=Math.max(0,sp-.1*h);B.vu*=ns/sp;B.vv*=ns/sp;}
  if(B.v>16.2){B.on=false;B.pit=1;}else if(sp<.05){B.on=false;}}
 for(let i=0;i<PS.length;i++){const P=PS[i];if(P.gone)continue;
  if(B.on&&!B.gut){const j=bsHit(B,P,P.down?.18:.169,7,1.6,.55);if(j>0){const s=j/1.6;if(!B.hit){B.hit=1;sNoise(BS.I?V(BS.I.X(L.x),.5,BS.I.Z(BS_ZF-14.5)):null,{len:.35,type:'bandpass',f:900,vol:.55});}if(s>.25)bsKnock(P);else if(s>.06){P.wob=1;P.wf=Math.random()<.4;P.vu=P.vv=0;}}}
  for(let k=i+1;k<PS.length;k++){const Q=PS[k];if(Q.gone)continue;if(!P.down&&!Q.down&&!(P.vu||P.vv||Q.vu||Q.vv))continue;const j=bsHit(P,Q,P.down||Q.down?.14:.12,1.6,1.6,.45);
   if(j>0){const s=j/1.6;if(s>.2){bsKnock(P);bsKnock(Q);if(Math.random()<.3)sTone(null,600+Math.random()*500,400,.04,'square',.02);}else if(s>.05){for(const R of [P,Q])if(!R.down){R.wob=1;R.wf=Math.random()<.35;R.vu=R.vv=0;}}}}}
 for(const P of PS){if(P.gone)continue;if(!P.down){P.vu=P.vv=0;continue;}const sp=Math.hypot(P.vu,P.vv);if(sp>0){const ns=Math.max(0,sp-1.7*h);P.vu*=ns/sp;P.vv*=ns/sp;}P.u+=P.vu*h;P.v+=P.vv*h;
  if(P.v<13.7&&Math.abs(P.u)>.6){P.u=Math.sign(P.u)*.66;P.vu=0;}if(P.v>=13.7&&Math.abs(P.u)>.9){P.u=Math.sign(P.u)*.9;P.vu*=-.5;}if(P.v>16.2)P.gone=1;}}
function bsStanding(L){return L.pins.filter(P=>!P.down&&!P.gone).length;}
function bsThrow(L,u,ang,sp,hook){const B=L.ball;Object.assign(B,{u,v:0,vu:sp*Math.sin(ang),vv:sp*Math.cos(ang),on:true,gut:false,hook:hook||0,hit:0,pit:0});L.st='roll';L.t=0;L.before=bsStanding(L);L.helped=0;
 sNoise(V(BS.I.X(L.x+u),.2,BS.I.Z(BS_ZF)),{len:.6,type:'lowpass',f:180,vol:.35});}
function bsReset(L,all){for(const P of L.pins){if(all||!P.down&&!P.gone){Object.assign(P,{u:P.hu,v:P.hv,vu:0,vv:0,down:0,gone:0,tilt:0,wob:0,wf:0});}else P.gone=1;}}
function bsLaneTick(L,dt){if(L.st==='broken')return;const I=BS.I,B=L.ball;
 /* a goose walking down the lane is a bowling ball with opinions */
 if(INSIDE===I&&!DRV.car){const gu=goose.pos.x-I.X(L.x),gv=BS_ZF-(goose.pos.z-I.oz);if(Math.abs(gu)<.9&&gv>13.2&&gv<16.3){let n=0;const f=fwd(),sp=Math.max(1.2,Math.abs(goose.speed));
  for(const P of L.pins)if(!P.down&&!P.gone&&Math.hypot(P.u-gu,P.v-gv)<.3){P.vu=f.x*sp+rand(-.4,.4);P.vv=-f.z*sp+rand(-.4,.4);bsKnock(P);n++;}
  if(n){sNoise(goose.pos,{len:.3,type:'bandpass',f:900,vol:.5});if(L.st==='ready'||L.st==='ghost'){L.st='ghost';L.t=-1.5;}if(!BS.walkCD||G.t-BS.walkCD>8){BS.walkCD=G.t;chaos(2,'Walked down a bowling lane into the pins',goose.pos);sayText(BS.earl,pick(['GET OFF THE LANE.','That is not how you bowl! That is not how ANYONE bowls!','Lane '+(L.i+1)+'! Bird on lane '+(L.i+1)+'!']),true);}}}}
 const sub=8,h=dt/sub;if(L.st==='roll'||L.st==='settle'||L.st==='ghost')for(let s=0;s<sub;s++)bsPhys(L,h);
 for(const P of L.pins){if(P.down&&P.tilt<Math.PI/2)P.tilt=Math.min(Math.PI/2,P.tilt+dt*7);if(P.down)P.fa+=P.spin*dt*Math.min(1,Math.hypot(P.vu,P.vv));
  if(P.wob>0){P.wob=Math.max(0,P.wob-dt*.8);if(P.wf&&P.wob<.35){P.wf=0;P.wob=0;P.vu=rand(-.3,.3);P.vv=rand(.1,.4);bsKnock(P);sTone(null,700,500,.05,'square',.02);}}}
 if(B.on){B.m.position.set(I.X(L.x+B.u),B.gut?.08:.159,I.Z(BS_ZF-B.v));B.m.rotation.x-=B.vv*dt/.109;}
 L.t+=dt;
 if(L.st==='roll'){if(!B.on){L.st='settle';L.t=0;B.m.position.y=-5;}else if(L.t>9){B.on=false;B.m.position.y=-5;L.st='settle';L.t=0;}}
 else if(L.st==='settle'){const mov=L.pins.some(P=>!P.gone&&P.down&&Math.hypot(P.vu,P.vv)>.03)||L.pins.some(P=>P.wf);
  if((!mov&&L.t>1.3)||L.t>4){const st=bsStanding(L);
   if(L.i===5&&L.who==='goose'&&!L.helped&&st>0&&st<4&&Math.random()<.35){L.helped=1;const P=pick(L.pins.filter(P=>!P.down&&!P.gone));P.wob=1.2;P.wf=1;L.t=1.3-2.2;sTone(V(I.X(L.x),.5,I.Z(BS_ZF-14.5)),90,60,1.4,'sine',.08);return;}
   const k=L.before-st;let nx='reset';if(L.who==='goose')nx=bsGooseRolled(L,k,st);else if(L.who&&L.who.gm)nx=bsNpcRolled(L,k,st);L.next=nx;L.st='sweep';L.t=0;}}
 else if(L.st==='ghost'){if(L.t>2.5){L.next=L.who==='goose'&&BS.game?'reset':L.who?'reset':'reset';L.st='sweep';L.t=0;}}
 else if(L.st==='sweep'){if(L.t>=.9){bsReset(L,L.next!=='keep');L.st='ready';L.t=0;B.m.position.y=-5;if(L.next==='done'&&L.who==='goose')bsGameOver();if(L.who&&L.who!=='goose'&&L.next==='done'){L.who.gm=bsGame(L.who.nm);}bsMon(L);}
  else{const sv=13.3+L.t/.9*3;for(const P of L.pins)if(P.down&&!P.gone&&P.v<sv)P.gone=1;}}
 else if(L.st==='ready'&&L.i===5&&!L.who){L.ghostT-=dt;if(L.ghostT<0){L.ghostT=25+Math.random()*30;const P=pick(L.pins.filter(P=>!P.down&&!P.gone));if(P){P.wob=1.3;P.wf=1;L.st='ghost';L.t=-3;if(INSIDE===I&&dist(goose.pos,V(I.X(L.x),0,I.Z(BS_ZF-12)))<14)sTone(V(I.X(L.x),.5,I.Z(BS_ZF-14.5)),90,55,1.8,'sine',.07);}}}
 if(L.st!=='ready'||L.pins.some(P=>P.wob>0))bsPinVis(L);}
/* the regulars: wait, walk up, throw, watch, walk back; honk at them on the way up */
function bsNpcRolled(L,k,st){const b=L.who,res=bsAdvance(b.gm,k);bsMon(L);
 if(INSIDE===BS.I&&dist(goose.pos,b.pos)<12){if(k===10&&L.before===10)sayText(b,pick(['Strike.','Yes. YES.','That’s a strike, Earl. Write it down.']),true);else if(st===0)sayText(b,pick(['Spare.','Picked it up.']),true);else if(b.honk)sayText(b,pick(['The GOOSE.','Earl, there’s a goose honking at me.','I want a re-roll. The goose.']),true);}
 b.honk=0;return res;}
function bsNpcTick(b,dt){const L=b.L,I=BS.I;b.sayCD-=dt;let mode='idle',spd=0,face=Math.PI;const z0=I.Z(BS_ZF+4.2),z1=I.Z(BS_ZF+.7);b.t-=dt;
 if(b.st==='wait'){b.pos.z=z0;face=Math.PI;if(b.t<0&&L.st==='ready'){b.st='app';b.t=1.4;}}
 else if(b.st==='app'){b.pos.z=lerp(z1,z0,Math.max(0,b.t/1.4));mode='walk';spd=2.4;if(b.t<=0){b.st='watch';const st=L.pins.filter(P=>!P.down&&!P.gone);let tu=st.length===10?.1:st.reduce((a,P)=>a+P.u,0)/Math.max(1,st.length);
   let u0=rand(-.25,.25),ang=Math.atan((tu-u0)/14.5)+rand(-.02,.02)*(1.4-b.skill),sp=rand(6,8.5);if(b.honk){u0=pick([-1,1])*rand(.3,.45);ang=Math.sign(u0)*rand(.04,.08);}
   bsThrow(L,u0,ang,sp,rand(-.05,.05));b.h.cheerT=0;}}
 else if(b.st==='watch'){b.pos.z=z1;if(L.st==='ready'){b.st='back';b.t=1.4;}}
 else if(b.st==='back'){b.pos.z=lerp(z0,z1,Math.max(0,b.t/1.4));mode='walk';spd=2;face=0;if(b.t<=0){b.st='wait';b.t=rand(3,8);}}
 b.pos.x=I.X(L.x+.25);b.h.g.position.copy(b.pos);b.rot=face;b.h.g.rotation.y=face;animHuman(b.h,dt,mode,spd,G.t);
 if(b.st==='watch'&&L.st==='roll'&&L.ball.v>13)b.h.arms[0].sh.rotation.x=-2.6;}

/* ---------- you bowl (MG.on 'bowl') ---------- */
function bsStart(li){if(MG.on){toast('<em>One thing at a time.</em>');return;}const L=BS.lanes[li];if(L.who&&L.who!=='goose'){toast('<em>Lane taken.</em>');return;}
 MG.on='bowl';const gm=bsGame('GOOSE'+(li===5?' +1':''));BS.game={L,gm,st:'aim',pow:0,pdir:1,foul:0};L.who='goose';bsReset(L,true);L.st='ready';bsPinVis(L);bsMon(L);
 goose.pos.set(BS.I.X(L.x),0,BS.I.Z(BS_ZF+3.2));goose.h=Math.PI;goose.speed=0;if(goose.skv)goose.skv.set(0,0,0);cam.yaw=0;
 toast(`<em>Lane ${li+1}.</em>${li===5?'Earl gives you lane six without looking at you. ':''}Walk up to aim, turn to angle it, ${relabel('<span class="kbd">Click</span>')} to start your swing, ${relabel('<span class="kbd">Click</span>')} again at the white line. Past it, it hooks. Somewhere.`);}
function bsEnd(msg){const S=BS.game;if(!S)return;if(msg)toast(msg);MG.on=null;mgHUD(null);S.L.who=null;BS.game=null;BS.cam=0;bsMon(S.L);}
function bsGooseRolled(L,k,st){const S=BS.game;if(!S)return 'reset';const gm=S.gm,first=gm.f<9?gm.b===0:true,res=bsAdvance(gm,k);bsMon(L);S.st='aim';
 const B=L.ball,strike=k===10&&L.before===10,spare=!strike&&st===0;
 const ln=L.helped&&k>0?' Lane six helped. Nobody touched that last pin. Earl crosses himself.':'';
 toast(strike?pick(['<em>STRIKE.</em>The hall goes quiet for a second. Then Duane claps, slowly, like it costs him.','<em>STRIKE.</em>Earl looks up from the shoe counter. Earl looks back down.','<em>STRIKE.</em>All ten. A goose. Rhonda says “huh.”'])+ln
  :spare?'<em>Spare.</em>'+pick(['You picked it up. With your face, partly.','Clean. Earl writes a slash on a napkin for some reason.'])+ln
  :B.gut?'<em>Gutter.</em>'+pick(['It went in the gutter almost immediately. Keith nods; he’s been there.','The ball took the scenic route.'])
  :k===0?'<em>Nothing.</em>The ball went between them. All of them. Somehow.'
  :`<em>${k} pin${k>1?'s':''}.</em>`+(st>=2&&first&&bsSplit(L)?' A split. Everyone looks at you. You look at the split.':'')+ln);
 if(strike||spare)sTone(goose.pos,700,1100,.25,'triangle',.08);return res;}
function bsSplit(L){const st=L.pins.filter(P=>!P.down&&!P.gone);if(st.length<2||st.some(P=>P.hv<14.6))return false;const us=st.map(P=>P.hu).sort((a,b)=>a-b);for(let i=1;i<us.length;i++)if(us[i]-us[i-1]>.31)return true;return false;}
function bsGameOver(){const S=BS.game;if(!S)return;const sc=bsScore(S.gm.rolls).tot,sv=SAVE.bowl||(SAVE.bowl={});const first=!sv.games;sv.games=(sv.games||0)+1;const best=sc>(sv.best||0);if(best)sv.best=sc;persist();
 const mk=bsMarks(S.gm.rolls).map((m,i)=>`${i+1}: ${m.filter(Boolean).join(' ')||'-'}`).join(' · ');const pay=sc>=300?300:sc>=200?40:sc>=150?15:sc>=100?5:0;bsEnd();
 if(pay)addCash(pay,sc>=300?'a perfect game':'the Tuesday league pot');buff('relaxed',120,true);
 showDlg('Bowl-O-Rama · Scorecard',`${mk}\n\nFinal: ${sc}. ${sc>=300?'A perfect game. Earl takes down the photo from ’79 and puts it back up, slightly to the left, to make room.':sc>=200?'Two hundred. The Tuesday league wants you. The Tuesday league is four men named Gary. They will not stop calling.':sc>=150?'Respectable. Rhonda asks what your average is. You do not have an average. You have a bill.':sc>=100?'A hundred and change. The bumpers were not up. Earl checks.':sc>=50?'Fine. It is a number. Earl has seen worse. Earl has seen Keith.':'Earl writes the score on a napkin, folds it, and puts it in his pocket, where it will stay.'}${pay?` +$${pay}.`:''}${best?` Your best: ${sv.best}.`:` Best: ${sv.best}.`}${first?' Your name goes on the monitor as GOOSE. Earl tried to type a shape.':''}`,
  [['Bowl another ($7)',()=>{if(spendCash(7,'Earl'))setTimeout(()=>bsStart(S.L.i),60);}]]);}
function bsClick(){const S=BS.game;if(!S)return false;const L=S.L;
 if(S.st==='aim'){if(L.st!=='ready')return true;if(goose.holding){toast('<em>Put that down.</em>One ball at a time.');return true;}S.st='power';S.pow=0;S.pdir=1;return true;}
 if(S.st==='power'){const I=BS.I,u=clamp(goose.pos.x-I.X(L.x),-.45,.45),ang=clamp(angD(Math.PI,goose.h),-.2,.2)*-1,p=S.pow,sp=2.5+Math.min(1,p/.87)*6.3;
  const hook=p>.9?(p-.9)*rand(-1,1)*14:0;bsThrow(L,u,ang,sp,hook+(L.i===5?rand(-.15,.15):0));S.st='roll';goose.peckT=.35;BS.cam=0;return true;}
 return true;}
function bsTick(dt){const S=BS.game;if(!S)return;const L=S.L,I=BS.I;
 if(INSIDE!==I||G.prison){bsEnd('<em>You left mid-game.</em>Earl finishes your frames for you. He gets a 74. He tells people it was you.');return;}
 const gu=goose.pos.x-I.X(L.x),gz=goose.pos.z-I.oz;
 if(S.st!=='roll'&&gz<BS_ZF+.25&&gz>BS_ZF-3){goose.pos.z=I.Z(BS_ZF+.3);if(!S.foul){S.foul=1;toast('<em>Foul.</em>Your foot went over the line. Earl says the line is there for a reason. The reason is you.');}}
 if(Math.abs(gu)>2.4||gz>BS_ZF+8){bsEnd('<em>You walked off.</em>Earl marks the rest of your game “goose left.”');return;}
 if(S.st==='power'){S.pow+=S.pdir*dt*1.15;if(S.pow>1){S.pow=1;S.pdir=-1;}if(S.pow<0){S.pow=0;S.pdir=1;}}
 if(S.st==='roll'&&L.st==='ready')S.st='aim';
 BS.cam=approach(BS.cam,(L.st==='roll'&&L.ball.v>2.5)||L.st==='settle'?1:0,dt*(BS.cam<.5?2.5:1.4));
 const gm=S.gm,mk=bsMarks(gm.rolls),sc=bsScore(gm.rolls);
 const cells=Array.from({length:10},(_,f)=>`<td style="border:1px solid #556;padding:1px 4px;text-align:center;min-width:${f===9?34:24}px"><div style="font-size:11px;opacity:.85">${(mk[f]||[]).filter(x=>x!=='').join(' ')||'&nbsp;'}</div><b>${sc.fr[f]!=null?sc.fr[f]:'&nbsp;'}</b></td>`).join('');
 const meter=S.st==='power'?`<div style="position:relative;height:10px;border-radius:5px;background:#333;margin-top:6px;overflow:hidden"><div style="height:10px;width:${Math.round(S.pow*100)}%;background:${S.pow>.9?'#e0484b':'#f2c230'}"></div><div style="position:absolute;left:87%;top:0;width:3px;height:10px;background:#fff"></div></div>`:'';
 mgHUD(`🎳 LANE ${L.i+1} · frame ${Math.min(10,gm.f+1)} · ball ${gm.f<9?gm.b+1:gm.rolls.length-gm.r10+1}<table style="border-collapse:collapse;margin-top:4px;font-size:12px"><tr>${cells}</tr></table>${meter}`);}
{const _u=mgUpdate;mgUpdate=function(dt){_u(dt);bsTick(dt);};const _c=mgClick;mgClick=function(){if(MG.on==='bowl')return bsClick();return _c();};
 const _p=mgPrompt;mgPrompt=function(){if(MG.on==='bowl'&&BS.game){const S=BS.game;if(S.st==='power')return '<span class="kbd">Click</span> Release! (at the white line)';if(S.st==='roll')return 'Rolling…';return BS.game.L.st==='ready'?'Walk to aim · turn · <span class="kbd">Click</span> start your swing':'The pinsetter is thinking…';}return _p();};}
{const _c=camUpdate,bc=V(),lk=V();camUpdate=function(dt){_c(dt);if(!(BS.cam>0)||!BS.game)return;const L=BS.game.L,B=L.ball,I=BS.I,v=B.on?B.v:14;
 bc.set(I.X(L.x+(B.on?B.u*.5:0)),1.05,I.Z(BS_ZF-Math.min(v,13)+2.6));const e=BS.cam*BS.cam*(3-2*BS.cam);cam.pos.lerp(bc,e*Math.min(1,dt*5));camera.position.copy(cam.pos);lk.set(I.X(L.x),.25,I.Z(BS_ZF-15));lk.lerp(goose.pos,1-e);camera.lookAt(lk);};}

/* ---------- the rink ---------- */
const BS_MODES={all:['ALL SKATE','Everybody skate. Counter-clockwise. That way. No, that way.',[0xff5fa2,0x4fd0ff,0xf2c230,0x7ee06a,0xb07aff]],couples:['COUPLES SKATE','Couples only. Hold hands. You do not have hands. You skate anyway, alone, with dignity.',[0xff5fa2,0xff3a6a,0xff9ac8,0xe0484b,0xff5fa2]],
 reverse:['REVERSE SKATE','Everybody turn around. Yes, everybody. Yes, Keith.',[0x4fd0ff,0x7ee06a,0x4fd0ff,0xb07aff,0x7ee06a]],speed:['SPEED SKATE','Speed skate. Rollo is not responsible. Rollo has never been responsible.',[0xf2c230,0xe0484b,0xffffff,0xf2c230,0xe0484b]]};
function bsSetMode(m,quiet){BS.mode=m;BS.modeT=70+Math.random()*30;const M0=BS_MODES[m];BS.spots.forEach(s=>s.m.material.color.setHex(M0[2][s.c]));
 if(!quiet&&INSIDE===BS.I){toast(`<em>DJ Rollo: “${M0[0]}.”</em>${M0[1]}`);sayText(BS.rollo,M0[0]+'!',true);}}
bsSetMode('all',true);
function bsSkTick(k,dt){const R=BS_RK,I=BS.I;const dir=BS.mode==='reverse'&&!k.dak?-1:1;k.sayCD-=dt;
 if(k.down>0){k.down-=dt;k.h.slipK=Math.min(1,(k.h.slipK||0)+dt*5);if(k.down<=0)k.h.slipK=0;animHuman(k.h,dt,k.down>0?'slip':'idle',0,G.t);return;}
 let v=k.spd*(BS.mode==='speed'?1.55:BS.mode==='couples'?.75:1);if(k.dak){v=BS.race&&BS.race.st==='go'?BS.race.dv:BS.race?0:k.spd;}
 k.v=approach(k.v,v,dt*2);if(!(k.dak&&BS.race&&BS.race.st!=='go'&&BS.race.st!=='done'))k.s+=k.v*dir*dt;
 if(k.dak&&!BS.race&&BS.dakIdle){k.pos.set(BS.dakSpot.x,0,BS.dakSpot.z);k.rot=Math.PI;k.h.g.position.set(k.pos.x,.07,k.pos.z);k.h.g.rotation.y=k.rot;animHuman(k.h,dt,'idle',0,G.t);return;}
 const a=bsAt(k.p,k.s);k.pos.set(I.X(a.x),0,I.Z(a.z));k.rot=Math.atan2(a.dx*dir,a.dz*dir);k.h.g.position.set(k.pos.x,.07,k.pos.z);k.h.g.rotation.y=k.rot;
 animHuman(k.h,dt,'walk',k.v*.32,G.t);k.h.root.rotation.z=(a.dx*a.dz===0?0:-.14)*dir;k.h.root.rotation.x=.12;
 /* bump the goose: whoever is moving faster wins, which is never the skater */
 const gd=Math.hypot(goose.pos.x-k.pos.x,goose.pos.z-k.pos.z);if(gd<.65&&INSIDE===I&&!DRV.car){const gv=goose.skv?Math.hypot(goose.skv.x,goose.skv.z):0;const rel=Math.hypot((goose.skv?goose.skv.x:0)-a.dx*dir*k.v,(goose.skv?goose.skv.z:0)-a.dz*dir*k.v);
  if(rel>2.2&&!(k.dak&&BS.race)){k.down=3+Math.random()*2;sNoise(k.pos,{len:.25,type:'lowpass',f:400,vol:.5});sayText(k,pick(['WHOA—','My knees!','Not again.','A GOOSE ON SKATES?!','This is a family rink!']),true);chaos(1,'Knocked down a roller skater',k.pos);if(goose.skv)goose.skv.multiplyScalar(.6);}
  else{const nx=(goose.pos.x-k.pos.x)/(gd||1),nz=(goose.pos.z-k.pos.z)/(gd||1);goose.pos.x+=nx*(.65-gd);goose.pos.z+=nz*(.65-gd);}}}
function bsRink(dt){const R=BS_RK,I=BS.I,g=goose;const lx=g.pos.x-I.ox,lz=g.pos.z-I.oz,sd=bsSd(lx,lz);
 const gap=lx>R.cx-R.ax+R.g0+.25&&lx<R.cx-R.ax+R.g1-.25&&lz>R.cz+R.az-1.2;
 if(!gap&&Math.abs(sd)<.34){const e=.01,nx=(bsSd(lx+e,lz)-bsSd(lx-e,lz))/(2*e),nz=(bsSd(lx,lz+e)-bsSd(lx,lz-e))/(2*e),nl=Math.hypot(nx,nz)||1,ux=nx/nl,uz=nz/nl;
  const tgt=BS.gin?-.34:.34,push=tgt-sd;g.pos.x+=ux*push;g.pos.z+=uz*push;
  if(g.skv){const vn=g.skv.x*ux+g.skv.z*uz;if(BS.gin?vn>0:vn<0){g.skv.x-=1.4*vn*ux;g.skv.z-=1.4*vn*uz;g.speed*=.55;if(Math.abs(vn)>2.2){sNoise(g.pos,{len:.15,type:'lowpass',f:300,vol:.45});if(Math.abs(vn)>4&&(!BS.bonkCD||G.t-BS.bonkCD>6)){BS.bonkCD=G.t;toast(pick(['<em>Bonk.</em>The rail wins.','<em>Bonk.</em>A child on the bench says “again.”','<em>Bonk.</em>The rail has been here since 1979. It has seen worse. Not much worse.']));}}}}}
 else if(Math.abs(sd)>.4)BS.gin=sd<0;
 g.glide=EQ('skates')&&sd<-.1&&!g.swim;
 /* the race */
 const Rc=BS.race;if(Rc){const a=Math.atan2(lz-R.cz,lx-R.cx);
  if(Rc.st==='count'){Rc.t-=dt;const s0=bsAt(Rc.gp,Rc.s0);g.pos.set(I.X(s0.x),0,I.Z(s0.z));g.h=Math.atan2(s0.dx,s0.dz);g.speed=0;if(g.skv)g.skv.set(0,0,0);Rc.la=a;
   const n=Math.ceil(Rc.t);if(n!==Rc.n){Rc.n=n;if(n>0){toast(`<em>${n}…</em>`);sTone(g.pos,440,440,.15,'square',.06);}}if(Rc.t<=0){Rc.st='go';sTone(g.pos,880,880,.3,'square',.08);toast('<em>GO.</em>Dakota is already gone.');}}
  else if(Rc.st==='go'){Rc.t+=dt;let d=a-Rc.la;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;Rc.acc+=d;Rc.la=a;
   Rc.dv=approach(Rc.dv,5.25+Math.sin(Rc.t*.7)*.35,dt*2.2);Rc.dk+=BS.dak.v*dt;const gl=Math.floor(Rc.acc/(2*Math.PI)),dl=Math.floor(Rc.dk/BS.dak.p.P);
   if(sd>.2){bsRaceEnd(false,'<em>You left the rink.</em>Dakota does one more lap anyway, slowly, looking at you the whole time.');return;}
   if(gl>=3){bsRaceEnd(true);return;}if(dl>=3){bsRaceEnd(false);return;}
   mgHUD(`🛼 RACE · you: lap ${Math.min(3,gl+1)}/3 · Dakota: lap ${Math.min(3,dl+1)}/3${gl>dl?' · <b>you’re ahead</b>':dl>gl?' · Dakota’s ahead':''}`);}}}
function bsRaceStart(){if(BS.race||MG.on){toast('<em>Not now.</em>');return;}if(!EQ('skates')){sayText(BS.dak,'You need skates. Feet are not skates. Webbed feet are extra not skates.',true);return;}
 if(BS.mode==='reverse'){sayText(BS.dak,'I don’t race in reverse. Nobody races in reverse. Ask Rollo to change it.',true);return;}if(!spendCash(5,'Dakota'))return;
 const gp=bsPath(2.2),s0=gp.lx/2+Math.PI/2*gp.r+gp.lx/2;MG.on='race';BS.race={st:'count',t:3.2,n:0,acc:0,la:0,gp,s0,dv:0,dk:0};BS.dakIdle=false;const k=BS.dak;k.s=s0*(k.p.P/gp.P);k.v=0;
 toast('<em>Three laps. Five dollars.</em>Dakota pays nothing. Dakota never pays. Counter-clockwise. Winner gets fifteen.');sayText(k,pick(['Try to keep up.','You’re a bird. I’m a legend.','No flying. I’ll know.']),true);}
function bsRaceEnd(win,msg){BS.race=null;MG.on=null;mgHUD(null);BS.dakIdle=true;const S=SAVE.bowl||(SAVE.bowl={});
 if(win){S.races=(S.races||0)+1;persist();addCash(15,'beating Dakota');chaos(1,null);toast(msg||`<em>You win.</em>Dakota says nothing for a full lap. Then: “Again.” ${S.races>1?`That’s ${S.races}. Dakota has started stretching beforehand.`:'The DJ plays a little fanfare. Rollo has a button for it. He has been waiting years.'}`);sayText(BS.dak,pick(['Again.','That was luck.','How are you that fast with no knees?']),true);sTone(goose.pos,660,990,.5,'triangle',.08);}
 else toast(msg||'<em>Dakota wins.</em>She didn’t look back once. She did look at you from the bench afterwards, for a while, just to make it clear.');}
/* skates: Bree's, or your own; rentals go back at the door */
function bsRent(){const prev=WARD.filter(w=>w.slot==='feet'&&SAVE.equip[w.id]).map(w=>w.id)[0]||null;for(const w of WARD)if(w.slot==='feet')delete SAVE.equip[w.id];SAVE.equip.skates=true;SAVE.bsRent={prev};persist();applyLook();}
function bsReturn(quiet){const R=SAVE.bsRent;if(!R)return;delete SAVE.equip.skates;if(R.prev)SAVE.equip[R.prev]=true;delete SAVE.bsRent;persist();applyLook();if(!quiet)toast('<em>Bree takes the skates back.</em>She sprays them with something. She sprays you with something too.');}

/* ---------- the owners ---------- */
BS.earl.menu=()=>{const o=[];
 o.push([`Bowl a game ($${priceOf(7)}, shoes included)`,()=>{if(spendCash(7,'Earl')){toast('<em>Shoe rental.</em>They don’t have your size. They don’t have your shape. Earl gives you two left ones and looks away.');bsStart(2);}}]);
 o.push([`Lane six, please ($${priceOf(7)})`,()=>{if(spendCash(7,'Earl')){sayText(BS.earl,'…Your funeral.',true);bsStart(5);}}]);
 o.push(['Ask about lane four',()=>toast('<em>Earl</em>“Lane four ate a ball in 1994. We don’t talk about it. The ball’s still in there. Sometimes it comes back out on lane six.”')]);
 o.push(['Ask about lane six',()=>toast('<em>Earl</em>“Pins fall on six. Nobody bowls on six. A man named Howard bowled a 299 on six in ’79 and then he just… stayed. Not dead. He lives in Calder. He just won’t come back.”')]);
 if(SAVE.bowl&&SAVE.bowl.best)o.push(['Your best score',()=>toast(`<em>Earl</em>“${SAVE.bowl.best}. It’s on a napkin in the drawer. I keep everybody’s.”`)]);
 o.push(['Rob the register',()=>robStore('sg_bowl',BS.earl)]);
 return [o,pick(['“Lane six is haunted. Lane four is just broken.”','“No birds on the lanes. That rule is new. It’s about you.”','“Perfect game here in ’79. Then they fixed the pins.”','“The rink was a parking lot. Then a pool. Then a parking lot again. Then a rink.”'])];};
BS.wanda.menu=()=>[[bizBuy('Nachos',4,'Wanda',()=>spawnFood('chips','Nachos (the cheese is a liquid)')),bizBuy('Rink dog',3,'Wanda',()=>spawnFood('hotdog','Rink dog (it has been turning since noon)')),
 bizBuy('Blue slushie',2,'Wanda',()=>{spawnFood('juice','Blue slushie (flavour: blue)');if(Math.random()<.5)setTimeout(()=>toast('<em>Brain freeze.</em>A goose brain is not large. The freeze has nowhere to go.'),1500);}),['Rob the snack bar',()=>robStore('sg_bowl',BS.wanda)]],
 pick(['“Nachos are four. Don’t ask me what’s in the cheese. I’ve asked. Nobody knows.”','“The slushie is blue. That’s the flavour. Blue.”','“Earl says no birds near the food. I say you’ve got money. Earl isn’t here.”'])];
BS.bree.menu=()=>{const o=[],own=unlockedW('skates');
 if(SAVE.bsRent)o.push(['Return the skates',()=>bsReturn()]);
 else if(!EQ('skates')){o.push(bizBuy('Rent skates',4,'Bree',()=>{bsRent();toast('<em>Skates.</em>Bree finds a pair that almost fits. On the rink you glide: you keep going where you were going. Turn early. Brake by hoping.');}));
  if(own)o.push(['Put on your own skates',()=>{for(const w of WARD)if(w.slot==='feet')delete SAVE.equip[w.id];SAVE.equip.skates=true;persist();applyLook();toast('<em>Your own skates.</em>Bree respects that. Bree says so with her eyebrows.');}]);}
 o.push(['Ask about the rink',()=>toast('<em>Bree</em>“Counter-clockwise. Rollo calls the skates. Couples skate, you need a couple. Reverse, you go the other way. Speed skate, you sign nothing, but morally you’ve signed something.”')]);
 o.push(['Ask about Dakota',()=>toast('<em>Bree</em>“Dakota races anyone for five bucks. Nobody’s beaten her since the eighth grade. She’s in the eleventh grade. It’s been a long three years for this town.”')]);
 return [o,pick(['“Skates are four. Socks are your problem.”','“We have two sizes. Neither is goose.”','“No flying on the rink. That’s a new rule. Also about you.”'])];};
BS.rollo.menu=()=>{const o=[];for(const m of ['all','couples','reverse','speed'])if(m!==BS.mode)o.push(bizBuy('Request '+BS_MODES[m][0].toLowerCase(),1,'DJ Rollo',()=>{sayText(BS.rollo,pick(['You got it, bird.','Coming up.','Rollo hears you.']),true);setTimeout(()=>bsSetMode(m),1200);}));
 o.push(bizBuy('Request a song',1,'DJ Rollo',()=>toast('<em>DJ Rollo</em>'+pick(['“This one goes out to the goose by the claw machine. It’s about a truck.”','“No polka. There’s a sign. I’ll play you something with an accordion in it though. Loophole.”','“This is a slow one. Everybody find somebody. Or a wall.”']))));
 return [o,pick(['“DJ Rollo. Thirty-one years in this booth. The booth has been moved twice. I was in it both times.”','“Requests are a dollar. Good requests are also a dollar.”','“I’ve got one record that plays backwards. I play it for reverse skate. Nobody notices.”'])];};

/* ---------- the lobby: the claw, the cabinets, Dakota ---------- */
const bsNearArc=()=>INSIDE===BS.I&&BS.arc.find(a=>Math.hypot(goose.pos.x-a.x,goose.pos.z-a.z)<1);
const bsNearClaw=()=>INSIDE===BS.I&&BS.claw&&Math.hypot(goose.pos.x-BS.claw.x,goose.pos.z-BS.claw.z)<1.1;
const bsNearDak=()=>INSIDE===BS.I&&!BS.race&&BS.dakIdle&&dist(goose.pos,BS.dak.pos)<1.8;
DET.prompt.push(()=>{if(INSIDE!==BS.I||MG.on)return null;const a=bsNearArc();if(a)return `<span class="kbd">Click</span> Play ${a.name} ($${priceOf(1)})`;if(bsNearClaw())return `<span class="kbd">Click</span> Claw machine ($${priceOf(1)})`;
 if(bsNearDak())return `<span class="kbd">Click</span> Race Dakota · 3 laps ($${priceOf(5)}, win $15)`;return null;});
DET.peck.push(()=>{if(INSIDE!==BS.I||MG.on)return false;const a=bsNearArc();
 if(a){goose.peckT=.3;if(!spendCash(1,'the machine'))return true;const sc=Math.floor(rand(0,99999)),S=SAVE.bowl||(SAVE.bowl={});S.arc=S.arc||{};const hi=sc>(S.arc[a.name]||0);if(hi){S.arc[a.name]=sc;persist();}
  sTone(goose.pos,880,220,.6,'square',.05);toast(`<em>${a.name}: ${sc.toLocaleString()}.</em>${pick(['You pecked one button the whole time. It was the right button.','Game over. The machine says CONTINUE? You do not have hands for the coin slot. You used your face.','The high score is held by “DAK”. It is always held by DAK.'])}${hi?' New personal best. You enter your initials: HNK.':''}`);return true;}
 if(bsNearClaw()){goose.peckT=.3;if(!spendCash(1,'the claw'))return true;if(BS.clawT>0)return true;BS.clawT=2.4;const win=Math.random()<1/8;sTone(goose.pos,300,500,1.2,'sawtooth',.03);
  setTimeout(()=>{if(win){const o=spawnFood('plush','A plush '+pick(['bear','duck','something green','goose (not you)','bowling pin with a face']));o.food=false;toast('<em>You won.</em>The claw actually held on. Bree claps once. A child nearby starts crying, unrelated, then related.');chaos(0,null);}
   else toast(pick(['<em>The claw opens at the top.</em>As designed.','<em>Nothing.</em>The claw has the grip strength of a polite handshake.','<em>Almost.</em>It touched a bear. The bear did not move. The bear will never move.']));},2300);return true;}
 if(bsNearDak()){goose.peckT=.3;bsRaceStart();return true;}
 return false;});
DET.honk.push(()=>{if(INSIDE!==BS.I)return;for(const b of BS.bow)if(b.st==='app'&&dist(goose.pos,b.pos)<14&&!b.honk){b.honk=1;chaos(1,'Honked a bowler into the gutter',b.pos);}
 for(const k of BS.sk)if(!k.down&&!k.dak&&dist(goose.pos,k.pos)<2.2&&Math.random()<.5){k.down=2.5;sayText(k,pick(['AAH!','Is that a GOOSE?','Oh, come ON.']),true);chaos(1,'Honked a skater off their feet',k.pos);}});

/* ---------- every frame ---------- */
BS.dakIdle=true;
DET.tick.push(dt=>{const I=BS.I,inside=INSIDE===I;
 if(SAVE.bsRent&&!inside)bsReturn(!G.started);if(!inside){if(goose.glide)goose.glide=false;if(BS.race)bsRaceEnd(false,'<em>You left the rink.</em>Dakota wins by forfeit. She’ll tell people it was a real win.');BS.cam=0;return;}
 for(const L of BS.lanes)bsLaneTick(L,dt);for(const b of BS.bow)bsNpcTick(b,dt);for(const k of BS.sk)bsSkTick(k,dt);for(const h of BS.sit)animHuman(h,dt,'sit',0,G.t);
 bsRink(dt);BS.modeT-=dt;if(BS.modeT<0&&!BS.race){const ms=['all','couples','reverse','speed','all'].filter(m=>m!==BS.mode);bsSetMode(pick(ms));}
 const R=BS_RK;BS.disco.rotation.y+=dt*.6;for(const s of BS.spots){s.a+=s.w*dt*(BS.mode==='speed'?2.2:1);s.m.position.set(I.X(R.cx+Math.cos(s.a)*s.r),.08,I.Z(R.cz+Math.sin(s.a)*s.r*1.05));}
 if(BS.clawT>0){BS.clawT-=dt;BS.clawArm.position.y=1.85-Math.sin(Math.min(1,(2.4-BS.clawT)/2.4)*Math.PI)*.6;}});

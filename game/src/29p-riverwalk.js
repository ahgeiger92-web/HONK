/* ---------- the river walk: a paver path along both banks, benches, lanterns, riverfront kiosks and the people who use them ----------
   The path cells are laid out in 01 (RWK, rwLay, rwOn) when the instanced scenery is built, so trees on it are already cleared.
   Here: re-check the cells against everything built since, build the path, then furnish it. */
const RIVERWALK={kiosks:[],benches:[],lamps:[],walkers:[]};
{const C=RWK.c,D=RWK.D,HW=RWK.HW,X=i=>RWK.X0+i,Z=(x,s,d)=>rivZ(x)+s*d;
 /* 1. anything built after the layout that sits on the path breaks it there; specks under 3 m are dropped */
 /* 0. short gaps (up to 4 m) between path runs that nothing stands in any more get paved through, so the walk doesn't stop dead in the grass */
 for(const s of [-1,1]){const a=C[s];for(let i=1;i<RWK.N;){if(a[i]!==0||a[i-1]!==1){i++;continue;}let j=i;while(j<RWK.N&&a[j]===0)j++;
  if(j<RWK.N&&a[j]===1&&j-i<=4){let ok=true;for(let k=i;k<j&&ok;k++){const x=X(k)+.5,zc=Z(x,s,D);if(Math.hypot(x-NEST.x,zc-NEST.z)<5.5)ok=false;else for(const c of CL)if(rwBlock(c,x-.5,x+.5,zc-HW,zc+HW)){ok=false;break;}}if(ok)for(let k=i;k<j;k++)a[k]=1;}i=j;}}
 for(const s of [-1,1]){const a=C[s];for(let i=0;i<RWK.N;i++){if(a[i]!==1)continue;const x=X(i)+.5,zc=Z(x,s,D);for(const c of CL)if(rwBlock(c,x-.5,x+.5,zc-HW,zc+HW)){a[i]=0;break;}}
  for(let i=0;i<RWK.N;){if(a[i]!==1){i++;continue;}let j=i;while(j<RWK.N&&a[j]===1)j++;if(j-i<3)for(let k=i;k<j;k++)a[k]=0;i=j;}}
 /* trees standing on the path go (their instances were already cleared; a few are whole groups) */
 for(let i=TREES.length-1;i>=0;i--){const t=TREES[i];if(Math.abs(t.x)<420&&rwOn(t.x,t.z,.6)){t.g.visible=false;TREES.splice(i,1);for(const c of CL)if(c.noStand&&c.h>0&&Math.abs((c.x0+c.x1)/2-t.x)<.5&&Math.abs((c.z0+c.z1)/2-t.z)<.5){c.h=0;c.h0=0;c.x0=c.x1=c.z0=c.z1=-9000;c.drowned=1;}}}
 for(let i=HEDGES.length-1;i>=0;i--){const h=HEDGES[i];if(rwOn((h.x0+h.x1)/2,(h.z0+h.z1)/2,.4)){if(h.m)h.m.visible=false;HEDGES.splice(i,1);}}
 /* other small static scenery from the world build (bushes, odd trees, planters) standing on the path is cleared too; cars and items stay */
 {const bb=new THREE.Box3(),skip=new Set([...PARKED.map(c=>c.g),...OBJS.map(o=>o.g||o.m).filter(Boolean)]);
  for(const o of [...scene.children]){if(!RV_SNAP.has(o)||o.userData.rv||o.userData.rw||skip.has(o)||o.isLight||!o.visible)continue;bb.setFromObject(o);if(!isFinite(bb.min.x))continue;
   const cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2;if(Math.abs(cx)>420||Math.max(bb.max.x-bb.min.x,bb.max.z-bb.min.z)>8||bb.min.y>1.2)continue;
   if(!rwOn(cx,cz,.3)||CHAIRS.some(c=>Math.hypot(c[0]-cx,c[1]-cz)<1))continue;o.visible=false;RIVERWALK.hid=(RIVERWALK.hid||[]);RIVERWALK.hid.push([+cx.toFixed(1),+cz.toFixed(1),o.type,o.children.length,+(bb.max.y).toFixed(1)]);
   for(const c of CL)if(c.h>0&&!c.rv&&!c.drowned&&Math.max(c.x1-c.x0,c.z1-c.z0)<=1.2&&c.x0<bb.max.x&&c.x1>bb.min.x&&c.z0<bb.max.z&&c.z1>bb.min.z){c.h=0;c.h0=0;c.x0=c.x1=c.z0=c.z1=-9000;c.drowned=1;}}}
 CLG.dirty=true;
 /* 2. the path: one ribbon per bank, warm pavers with a darker edge course */
 const pav=ctex(256,256,(g)=>{g.fillStyle='#b9ad99';g.fillRect(0,0,256,256);for(let r=0;r<8;r++)for(let c=0;c<4;c++){const o=(r%2)*32;const sh=180+((r*7+c*13)%5)*9;g.fillStyle=`rgb(${sh},${sh-10},${sh-26})`;g.fillRect(c*64+o+2,r*32+2,60,28);g.fillStyle='rgba(0,0,0,.06)';g.fillRect(c*64+o+2,r*32+26,60,4);}g.fillStyle='#9d9180';for(let r=0;r<=8;r++)g.fillRect(0,r*32-1,256,2);});
 const pm=new THREE.MeshStandardMaterial({map:pav,roughness:.95}),em=M(0x8a8173,{roughness:.9});
 const rib=(s,d0,d1,y,mat,uvs)=>{const P=[],U=[],I=[];const a=C[s];let n=0;for(let i=0;i<RWK.N;i++){if(a[i]!==1)continue;const x0=X(i),x1=x0+1;for(const [x,u] of [[x0,x0],[x1,x1]])for(const d of [d0,d1]){P.push(x,y,Z(x,s,d));U.push(u/2*uvs,(d-d0)/2*uvs);}if(s>0)I.push(n,n+1,n+2,n+1,n+3,n+2);else I.push(n,n+2,n+1,n+1,n+2,n+3);n+=4;}
  if(!n)return null;const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat);m.receiveShadow=true;m.userData.rw=1;scene.add(m);return m;};
 for(const s of [-1,1]){rib(s,D-HW,D+HW,.03,pm,1);for(const [a,b] of [[D-HW-.14,D-HW],[D+HW,D+HW+.14]])rib(s,a,b,.045,em,1);}
 /* 3. riverfront kiosks: a booth, a striped awning, a counter that faces the walk, and somebody behind it */
 const KT=[
  {id:'feed',title:'Duck Feed · $1 a bag',sign:'DUCK FEED',bg:'#f2c230',fg:'#3b2a10',aw:0xf2c230,vendor:'Marjorie',look:{skin:0xf0c9a8,shirt:0x6fa36b,pants:0x4b4f5a,hair:0xd8d8d8,bun:true,glasses:0x333333}},
  {id:'coffee',title:'Dam Good Coffee',sign:'DAM GOOD COFFEE',bg:'#3b2a20',fg:'#f3e3c8',aw:0x7a4a2c,vendor:'Theo',look:{skin:0xc68b59,shirt:0x2b2b2b,pants:0x2b3138,hair:0x1a1410,beard:true}},
  {id:'cream',title:'Riverside Creamery',sign:'RIVERSIDE CREAMERY',bg:'#f7d9e3',fg:'#b0365c',aw:0xe07a9a,vendor:'Bev',look:{skin:0x8d5a3b,shirt:0xffffff,pants:0x3a4a5a,hair:0x111111,pony:true}},
  {id:'bait',title:'Walt’s Bait & Tackle',sign:'BAIT · LIVE WORMS',bg:'#2f4a3a',fg:'#e8e2c8',aw:0x3f6b4a,vendor:'Walt',look:{skin:0xe0b18f,shirt:0x8a6a3a,pants:0x4b5236,hair:0x9a9a9a,cap:0x3f6b4a,mustache:0x9a9a9a}}];
 const lots=[];for(const s of [-1,1]){const a=C[s];for(let x=-150;x<=150;x+=2){const i=Math.floor(x-RWK.X0);if(!(a[i-2]===1&&a[i]===1&&a[i+2]===1))continue;
   const z0=Z(x,s,D+HW+.9),z1=Z(x,s,D+HW+.9+4.2),za=Math.min(z0,z1),zb=Math.max(z0,z1);let ok=true;
   for(const [px,pz] of [[x-2.6,za],[x+2.6,za],[x-2.6,zb],[x+2.6,zb],[x,(za+zb)/2]])if(onRoad(px,pz)||onWalk(px,pz)||inBridge(px,pz)||Math.abs(pz-rivZ(px))<D+HW){ok=false;break;}
   if(ok)for(const c of CL)if(c.h>.2&&!c.drowned&&c.x0<x+3.2&&c.x1>x-3.2&&c.z0<zb+.6&&c.z1>za-.6){ok=false;break;}
   if(ok)for(const r of RESV)if(x+3>r[0]&&x-3<r[1]&&zb>r[2]&&za<r[3]){ok=false;break;}
   if(ok)lots.push({x,s,za,zb});}}
 lots.sort((p,q)=>Math.abs(p.x)-Math.abs(q.x));const pickL=[];for(const l of lots){if(pickL.some(p=>Math.abs(p.x-l.x)<34))continue;pickL.push(l);if(pickL.length>=KT.length)break;}
 pickL.sort((p,q)=>p.x-q.x);
 const wood=M(0x8a6240,{roughness:.85}),trim=M(0xf4efe4,{roughness:.7}),dark=M(0x2c2620,{roughness:.9});
 pickL.forEach((l,k)=>{const T=KT[k],s=l.s,x=l.x,zf=s<0?l.zb:l.za,zbk=s<0?l.za:l.zb,zc=(l.za+l.zb)/2,face=s<0?0:Math.PI,f=-s;/* f: +1 the counter faces +z */
  const g=new THREE.Group();g.position.set(x,0,zc);g.rotation.y=face;scene.add(g);g.userData.rw=1;
  box(4.4,.25,3.4,trim,0,.12,0,g);box(4.4,2.3,.12,wood,0,1.35,-1.6,g);box(.12,2.3,3.2,wood,-2.14,1.35,0,g);box(.12,2.3,3.2,wood,2.14,1.35,0,g);
  box(4.4,1.05,.12,wood,0,.75,1.6,g);box(4.7,.08,.7,trim,0,1.32,1.75,g);box(4.6,.18,3.6,dark,0,2.55,0,g);
  for(let j=0;j<6;j++){const st=box(4.6/6,.05,1.4,M(j%2?0xffffff:T.aw,{roughness:.8}),-2.3+4.6/12+j*4.6/6,2.45,2.25,g);st.rotation.x=.38;}
  const sg=new THREE.Mesh(new THREE.PlaneGeometry(4,.7),new THREE.MeshStandardMaterial({map:signTex(T.sign,T.bg,T.fg,1024,180,'900 104px Inter, Arial'),roughness:.7}));sg.position.set(0,3.05,1.62);g.add(sg);box(4.2,.8,.08,dark,0,3.05,1.56,g);
  if(T.id==='coffee'){cyl(.12,.12,.3,M(0xf4efe4),.9,1.52,1.75,g,10);cyl(.1,.1,.24,M(0xf4efe4),1.25,1.48,1.7,g,10);}
  if(T.id==='cream'){for(const [dx,c] of [[-1,0xf7d9e3],[-.6,0xf3e3b0],[-.2,0x7a4a2c]])sph(.13,M(c),dx,1.5,1.75,g,10,8);}
  if(T.id==='feed'){for(const dx of [-1.2,-.8,-.4])box(.28,.36,.18,M(0xc8a66a),dx,1.54,1.72,g);}
  if(T.id==='bait'){box(.9,.5,.6,M(0x3c6fb0),1.2,1.61,1.6,g);box(.5,.08,.5,M(0xffffff),-1.1,1.4,1.75,g);}
  /* collider: the booth body; the counter front is solid too */
  const hw=2.3,hd=1.75;addCol(x-hw,x+hw,zc-hd,zc+hd,2.7).noStand=false;occupy(x-hw-.3,x+hw+.3,zc-hd-.3,zc+hd+.3);
  const v=makeHuman(T.look);v.g.position.set(x,0,zc+f*.55);v.g.rotation.y=face;
  const K={...T,x,z:zc,s,cx:x,cz:zc+f*(hd+.9),face,vh:v,name:T.vendor,pos:V(x,0,zc+f*.55),h2:1.9,sayCD:0,bubbleT:0};RIVERWALK.kiosks.push(K);});
 /* 4. benches on the landward side, lanterns on the river side; nothing in front of a kiosk */
 const nearK=(x,s)=>RIVERWALK.kiosks.some(k=>k.s===s&&Math.abs(k.x-x)<6);
 const freeAt=(x0,x1,z0,z1)=>{for(const [px,pz] of [[x0,z0],[x1,z0],[x0,z1],[x1,z1]])if(onRoad(px,pz)||onWalk(px,pz)||inBridge(px,pz))return false;for(const c of CL)if(c.h>.15&&!c.drowned&&c.x0<x1&&c.x1>x0&&c.z0<z1&&c.z1>z0)return false;return true;};
 for(const s of [-1,1]){const a=C[s];let lastB=-1e9,lastL=-1e9;for(let i=2;i<RWK.N-2;i++){if(a[i]!==1||a[i-2]!==1||a[i+2]!==1)continue;const x=X(i)+.5;
   if(x-lastB>=24&&!nearK(x,s)){const zb=Z(x,s,D+HW+.75);if(freeAt(x-1.1,x+1.1,zb-.45,zb+.45)&&!BENCHSPOTS.some(q=>Math.hypot(q.x-x,q.z-zb)<6)){/* not right beside a bench that's already there (Ed's) */const r=s<0?0:Math.PI;bench(x,zb,r);BENCHSPOTS.push({x,z:zb,r});RIVERWALK.benches.push({x,z:zb});lastB=x;}}
   if(x-lastL>=19&&Math.abs(x-lastB)>4&&!nearK(x,s)){const zl=Z(x,s,D-HW-.35);if(freeAt(x-.2,x+.2,zl-.2,zl+.2)){
     const post=cyl(.06,.08,3.1,M(0x23332b,{metalness:.5,roughness:.5}),x,1.55,zl,scene,8);post.userData.rw=1;cyl(.16,.12,.12,M(0x23332b,{metalness:.5}),x,3.14,zl,scene,8);
     const bulb=sph(.17,bulbM.clone(),x,3.33,zl,scene,10,8);cone(.24,.2,M(0x23332b,{metalness:.5}),x,3.58,zl,scene,8);
     LAMPS.b.push({m:bulb,th:.24+rand(0,.3),fl:0});const lc=addCol(x-.09,x+.09,zl-.09,zl+.09,3.2);lc.noStand=true;RIVERWALK.lamps.push({x,z:zl});lastL=x;}}}}
}
/* the kiosks: open 8 to 7, closed with a sign otherwise */
function rwKiosk(){const g=goose.pos;for(const k of RIVERWALK.kiosks)if(Math.hypot(g.x-k.cx,g.z-k.cz)<2.4)return k;return null;}
function rwOpen(){return G.time>=8&&G.time<19;}
const RWSHOP={
 feed:k=>[`Duck feed (${priceOf(1)} cash · 3 bread)`,()=>{if(!spendCash(1,'Duck feed'))return;addBread(3,'',true);showDlg(k.name,'A paper bag of duck feed. Marjorie taps the sign: DO NOT FEED THE GEESE. You read it upside down, where it says nothing at all. +3 bread.',[]);}],
 coffee:k=>[`Large drip (${priceOf(3)} cash)`,()=>{if(!spendCash(3,'Coffee'))return;LF.energy=Math.min(100,LF.energy+30);showDlg(k.name,'Theo writes HONK on the cup without asking. He has never been more sure of a name. You knock it over and drink it off the path. +30 energy.',[]);}],
 cream:k=>[`One scoop, in a cup (${priceOf(4)} cash)`,()=>{if(!spendCash(4,'Ice cream'))return;LF.hunger=Math.min(100,LF.hunger+18);buff('relaxed',240,true);showDlg(k.name,'Butter pecan. Bev sets it on the ground for you without being asked, which is the nicest thing anyone has done for you this week. +18 food.',[]);}],
 bait:k=>[`A carton of nightcrawlers (${priceOf(2)} cash)`,()=>{if(!spendCash(2,'Worms'))return;LF.hunger=Math.min(100,LF.hunger+12);showDlg(k.name,'Walt says these are for fish. You are not a fish. Walt watches you eat all of them. Walt has seen worse, mostly from Kevin. +12 food.',[]);}]};
const RWHELLO={feed:['Bag of feed for the ducks? Not for you. For the ducks.','The ducks like the cracked corn. You look like you’d like anything.'],coffee:['Drip, cold brew, or the one that keeps the dam running?','We open at eight because the dam opens at eight. It doesn’t. It’s a dam.'],cream:['Twelve flavors. Eleven if Kevin came by.','Cone or cup? Cup. Right. No thumbs. Cup.'],bait:['Live worms, cold soda, lies about fish.','Caught a pike off the dam in ’98. Thirty inches. Ask anybody. Don’t ask Marjorie.']};
function rwKioskDlg(k){if(!rwOpen()){showDlg(k.title,'The shutter is down. A sign in the window says BACK IN 5 MIN. The sign is sun-bleached.',[]);return;}
 sayText(k,pick(RWHELLO[k.id]),true);showDlg(`${k.name} · ${k.title}`,pick(RWHELLO[k.id]),[RWSHOP[k.id](k),['Just looking',()=>{}]]);}
{const _lt=lifeTalk;lifeTalk=function(){if(!INSIDE&&!G.prison&&!DRV.car){const k=rwKiosk();if(k){rwKioskDlg(k);return true;}}return _lt.apply(this,arguments);};
 const _lp=lifePrompt;lifePrompt=function(){const r=_lp.apply(this,arguments);if(r)return r;if(INSIDE||G.prison||DRV.car)return null;const k=rwKiosk();return k?`<span class="kbd">T</span> ${k.title}${rwOpen()?'':' (closed)'}`:null;};}
/* vendors glance at the goose; at night the booth is empty */
DET.tick.push(dt=>{if(INSIDE||G.prison)return;const open=rwOpen();for(const k of RIVERWALK.kiosks){k.vh.g.visible=open;if(!open)continue;const d=Math.hypot(goose.pos.x-k.x,goose.pos.z-k.z);let want=k.face;if(d<9)want=Math.atan2(goose.pos.x-k.x,goose.pos.z-k.z);let dr=want-k.vh.g.rotation.y;dr=Math.atan2(Math.sin(dr),Math.cos(dr));k.vh.g.rotation.y+=dr*Math.min(1,dt*3);}});
/* the people who walk the river every day, rain or shine (mostly shine) */
{const pts=s=>{const a=RWK.c[s],out=[];for(let i=0;i<RWK.N;i+=11){const x=RWK.X0+i+.5;if(Math.abs(x)>140||a[i]!==1)continue;out.push([x,rivZ(x)+s*(RWK.D+(s<0?-.35:.35)),0]);}return out;};
 const N=pts(-1),S=pts(1);
 if(N.length>4&&S.length>4){const loop=[...N,...S.reverse()];
  const W=[['rw1','Brenda','power walker',{skin:0xe8b996,shirt:0xe0457b,pants:0x2b2b44,hair:0xc9a26b,pony:true,cap:0xffffff},1.75],
   ['rw2','Raymond','retired',{skin:0x8d5a3b,shirt:0x6f8fb0,pants:0x8a7a5a,hair:0xcfcfcf,cap:0x2f4a3a,glasses:0x222222},1.0],
   ['rw3','Priti','jogger',{skin:0xb07a52,shirt:0x30a070,pants:0x222222,hair:0x111111,pony:true},2.4]];
  W.forEach(([id,name,role,look,sp],j)=>{const off=Math.floor(loop.length*j/W.length);const r=loop.slice(off).concat(loop.slice(0,off)).map((p,i)=>[p[0],p[1],i%9===0?rand(3,8):0]);
   addNPC(id,name,'neighbor',look,r,{speed:sp,run:Math.max(3.2,sp+1.4),tol:6,h2:1.85});const n=NPCS[NPCS.length-1];if(!n.lines)n.lines={};n.extra=true;n.walker=role;n.h.g.position.copy(n.pos);RIVERWALK.walkers.push(n);});}}
/* the minimap: the walk as a pale line along each bank, the kiosks as dots */
{const g=base.getContext('2d'),k=MAPK,o=MAPO*MAPK,X=v=>o+v*k;g.save();g.strokeStyle='#d8cdb6';g.lineWidth=2.6*k;g.lineCap='round';
 for(const s of [-1,1]){const a=RWK.c[s];g.beginPath();let on=false;for(let i=0;i<=RWK.N;i++){const x=RWK.X0+i;if(i<RWK.N&&a[i]===1){const z=rivZ(x)+s*RWK.D;if(!on){g.moveTo(X(x),X(z));on=true;}else g.lineTo(X(x+1),X(rivZ(x+1)+s*RWK.D));}else on=false;}g.stroke();}
 for(const q of RIVERWALK.kiosks){g.fillStyle='#e8a33d';g.beginPath();g.arc(X(q.x),X(q.z),2.4*k,0,Math.PI*2);g.fill();}g.restore();}

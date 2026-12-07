/* ---------- main loop ---------- */
applyLook();renderObj();loadGooseModel();loadHumanModels();
let last=performance.now();
/* ---------- road graph for emergency vehicles ---------- */
const NAV=(()=>{const nodes=[],adj=[];const find=(x,z)=>{for(let i=0;i<nodes.length;i++){if(Math.abs(nodes[i].x-x)<2.6&&Math.abs(nodes[i].z-z)<2.6)return i;}nodes.push({x,z});adj.push([]);return nodes.length-1;};
 const link=(a,b)=>{if(a===b)return;if(!adj[a].includes(b))adj[a].push(b);if(!adj[b].includes(a))adj[b].push(a);};
 const line=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/4));let prev=find(x0,z0);for(let i=1;i<=n;i++){const k=find(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n);link(prev,k);prev=k;}};
 line(-RX,-RZ,RX,-RZ);line(RX,-RZ,RX,RZ);line(RX,RZ,-RX,RZ);line(-RX,RZ,-RX,-RZ);
 for(const s of RSEG){if(s[0]==='h')line(s[2],s[1],s[3],s[1]);else line(s[1],s[2],s[1],s[3]);}
 // stitch crossings that did not land on a shared sample
 for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){if(Math.hypot(nodes[i].x-nodes[j].x,nodes[i].z-nodes[j].z)<4.2&&!adj[i].includes(j)&&onRoad((nodes[i].x+nodes[j].x)/2,(nodes[i].z+nodes[j].z)/2))link(i,j);}
 const N=nodes.length,cache=new Map();
 function near(x,z){let b=0,bd=1e9;for(let i=0;i<N;i++){const d=(nodes[i].x-x)**2+(nodes[i].z-z)**2;if(d<bd){bd=d;b=i;}}return b;}
 function distFrom(t){const c=cache.get(t);if(c&&G.t-c.t<2)return c.d;const d=new Float32Array(N).fill(1e9),done=new Uint8Array(N);d[t]=0;
  for(let it=0;it<N;it++){let u=-1,ud=1e9;for(let i=0;i<N;i++)if(!done[i]&&d[i]<ud){ud=d[i];u=i;}if(u<0)break;done[u]=1;for(const v of adj[u]){const w=ud+Math.hypot(nodes[u].x-nodes[v].x,nodes[u].z-nodes[v].z);if(w<d[v])d[v]=w;}}
  if(cache.size>12)cache.clear();cache.set(t,{d,t:G.t});return d;}
 return {nodes,adj,near,distFrom};})();
/* ---------- traffic on the road network ----------
   Town traffic drives the NAV road graph and picks a turn at every junction, so nobody does the same lap forever.
   Busy junctions get traffic lights, the rest get stop signs. (The armored truck still does its one loop. It's policy.) */
const TR=(()=>{const N=NAV.nodes,A=NAV.adj,jOf=new Int16Array(N.length).fill(-1),J=[];
 N.forEach((n,i)=>{if(A[i].length<3)return;let k=J.findIndex(j=>Math.hypot(j.x-n.x,j.z-n.z)<7);if(k<0){k=J.length;J.push({x:n.x,z:n.z,ns:[],arms:[]});}J[k].ns.push(i);jOf[i]=k;});
 for(const j of J){for(const i of j.ns)for(const v of A[i])if(jOf[v]<0){const dx=N[v].x-j.x,dz=N[v].z-j.z,l=Math.hypot(dx,dz)||1;j.arms.push({x:dx/l,z:dz/l});}
  const nearTown=Math.hypot(j.x,j.z)<75;j.kind=j.arms.length>=4||nearTown?'light':'stop';j.t=rand(0,25);}
 return {J,jOf};})();
const LMAT={r:M(0xff2a20,{emi:0xff2a20,emissiveIntensity:2.2}),y:M(0xffb020,{emi:0xffb020,emissiveIntensity:2.2}),g:M(0x30ff70,{emi:0x30ff70,emissiveIntensity:2.2})};
// light cycle (25 s): x green 0–9, x yellow 9–11.5, all red 11.5–12.5, z green 12.5–21.5, z yellow 21.5–24, all red 24–25
function lightFor(j,axis){const t=j.t%25,x=axis==='x';if(t<9)return x?'g':'r';if(t<11.5)return x?'y':'r';if(t<12.5)return 'r';if(t<21.5)return x?'r':'g';if(t<24)return x?'r':'y';return 'r';}
(()=>{const poleM=M(0x3a3f45,{metalness:.5,roughness:.5}),headM=M(0x1d2024,{roughness:.6});
 const stopT=ctex(256,256,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,256,256);g.fillStyle='#c0392b';g.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;g.lineTo(128+118*Math.cos(a),128+118*Math.sin(a));}g.fill();g.fillStyle='#fff';g.font='900 74px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('STOP',128,132);},false);
 const stopM=new THREE.MeshStandardMaterial({map:stopT,roughness:.6});const lensGeo=new THREE.CircleGeometry(.12,14),lensM=M(0x141414,{roughness:.3});const backM=M(0x9aa0a6,{metalness:.4});
 for(const j of TR.J){j.heads=[];
  if(j.kind==='light'){/* span-wire signals: a pole on two opposite corners, a sagging wire across the junction, four heads hanging
    over the middle (one for each way in). One corner is in the road → a single pole with a mast arm out to the middle instead. */
   const C=[[1,1],[-1,-1],[1,-1],[-1,1]].map(([a,b])=>({x:j.x+a*3.95,z:j.z+b*3.95})).map(p=>onRoad(p.x,p.z)?null:p);
   let P=C[0]&&C[1]?[C[0],C[1]]:C[2]&&C[3]?[C[2],C[3]]:[C.find(Boolean)].filter(Boolean);
   for(const p of P){cyl(.1,.14,7.2,poleM,p.x,3.6,p.z,scene,8);cyl(.16,.16,.5,poleM,p.x,.25,p.z,scene,8);addCol(p.x-.16,p.x+.16,p.z-.16,p.z+.16,7.2);}
   const hy=6.1,cx=j.x,cz=j.z;
   if(P.length===2)for(const p of P){const n=4;let px=p.x,py=6.9,pz=p.z;for(let i=1;i<=n;i++){const f=i/n,x=p.x+(cx-p.x)*f,z=p.z+(cz-p.z)*f,y=6.9-(6.9-hy-.25)*Math.sin(f*Math.PI/2);spanSeg(px,py,pz,x,y,z,.016,poleM);px=x;py=y;pz=z;}}
   else if(P.length===1){const p=P[0];spanSeg(p.x,6.4,p.z,cx,6.4,cz,.07,poleM);spanSeg(p.x,7.1,p.z,(p.x+cx)/2,6.42,(p.z+cz)/2,.02,poleM);}
   if(P.length){const hang=new THREE.Group();hang.position.set(cx,hy,cz);scene.add(hang);cyl(.03,.03,P.length===1?.3:.35,poleM,0,.1,0,hang,6);
    for(const [axis,ry] of [['x',Math.PI/2],['x',-Math.PI/2],['z',0],['z',Math.PI]]){const h=new THREE.Group();hang.add(h);h.rotation.y=ry;h.translateZ(.2);h.position.y=-.55;
     box(.36,1.02,.3,headM,0,0,0,h);box(.5,1.16,.03,headM,0,0,-.13,h);/* backplate */
     for(const y of [.3,0,-.3]){mesh(lensGeo,lensM,0,y,.151,h,false);box(.26,.03,.16,headM,0,y+.13,.23,h);}/* dark lenses and their visors */
     const lamp=mesh(new THREE.SphereGeometry(.11,10,8),LMAT.r,0,.3,.14,h,false);j.heads.push({axis,lamp,st:''});}}}
  else for(const u of j.arms){const rx=u.z,rz=-u.x;const px=j.x+u.x*6.2+rx*3.85,pz=j.z+u.z*6.2+rz*3.85;/* at the curb edge of the sidewalk, like the lamps, not in the walking line */if(onRoad(px,pz))continue;const g=new THREE.Group();g.position.set(px,0,pz);g.rotation.y=Math.atan2(u.x,u.z);scene.add(g);addKnock(addCol(px-.1,px+.1,pz-.1,pz+.1,2.3),{x:px,z:pz,group:g,what:'a stop sign'});
   cyl(.04,.04,2.3,poleM,0,1.15,0,g,6);/* the octagon's corners match the painted one, so STOP reads level; both faces sit in front of the pole */const og=new THREE.CircleGeometry(.38,8,Math.PI/8);mesh(og,stopM,0,2.2,.07,g,false);const bk=mesh(og,backM,0,2.2,.055,g,false);bk.rotation.y=Math.PI;}}
 // a few speed limit signs on the long roads
 const slT=ctex(200,260,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,200,260);g.strokeStyle='#111';g.lineWidth=8;g.strokeRect(8,8,184,244);g.fillStyle='#111';g.textAlign='center';g.font='900 30px Arial';g.fillText('SPEED',100,48);g.fillText('LIMIT',100,82);g.font='900 92px Arial';g.fillText('25',100,160);g.font='700 17px Arial';g.fillText('GEESE: PLEASE',100,212);g.fillText('DON’T',100,234);},false);
 const slM=new THREE.MeshStandardMaterial({map:slT,roughness:.6});
 for(let [x,z,ry] of [[0,-31,0],[0,31,Math.PI],[-41,0,Math.PI/2],[41,0,-Math.PI/2],[110,-123,0],[-110,123,Math.PI],[-153,60,Math.PI/2],[153,-10,-Math.PI/2],[60,-73,0]]){const cs=curbSnap(x,z);x=cs.x;z=cs.z;if(onRoad(x,z))continue;const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);cyl(.04,.04,2.2,poleM,0,1.1,0,g,6);addKnock(addCol(x-.1,x+.1,z-.1,z+.1,2.2),{x,z,group:g,what:'a speed limit sign'});mesh(new THREE.PlaneGeometry(.55,.72),slM,0,2.1,.07,g,false);mesh(new THREE.PlaneGeometry(.55,.72),backM,0,2.1,.055,g,false).rotation.y=Math.PI;}})();
/* one straight piece of wire or arm between two points */
function spanSeg(x0,y0,z0,x1,y1,z1,r,mat){const dx=x1-x0,dy=y1-y0,dz=z1-z0,L=Math.hypot(dx,dy,dz);const m=mesh(new THREE.CylinderGeometry(r,r,L,5),mat,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,scene,false);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(dx/L,dy/L,dz/L));return m;}
/* the point moved across to the curb edge of the sidewalk (3.85 m off the centre line) of the nearest street, ring or outer */
function curbSnap(x,z){let best=null,bd=1e9;const L=RSEG.map(s=>s.slice());for(const v of [-RZ,RZ])L.push(['h',v,-RX,RX]);for(const v of [-RX,RX])L.push(['v',v,-RZ,RZ]);
 for(const s of L){const along=s[0]==='h'?x:z,off=s[0]==='h'?z-s[1]:x-s[1];if(along<s[2]-1||along>s[3]+1)continue;if(Math.abs(off)<bd){bd=Math.abs(off);best=[s,off];}}
 if(!best||bd>9)return {x,z};const [s,off]=best,o=(off<0?-1:1)*3.85;return s[0]==='h'?{x,z:s[1]+o}:{x:s[1]+o,z};}
function trafLights(dt){for(const j of TR.J){if(j.kind!=='light')continue;j.t+=dt;for(const h of j.heads){const st=lightFor(j,h.axis);if(st===h.st)continue;h.st=st;h.lamp.material=LMAT[st];h.lamp.position.y=st==='r'?.3:st==='y'?0:-.3;}}}
function trafLane(i,d1,d2,out){const n=NAV.nodes[i];let rx=-d1.z,rz=d1.x;if(d2){const r2x=-d2.z,r2z=d2.x;let ax=rx+r2x,az=rz+r2z;const l=Math.hypot(ax,az);if(l>.2){ax/=l;az/=l;const k=Math.max(.6,ax*rx+az*rz);rx=ax/k;rz=az/k;}}out.x=n.x+rx*1.75;out.z=n.z+rz*1.75;return out;}
function trafDir(a,b){const A=NAV.nodes[a],B=NAV.nodes[b],dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz)||1;return {x:dx/l,z:dz/l};}
function trafPick(b,from){const o=NAV.adj[b].filter(v=>v!==from);return o.length?pick(o):from;}
function trafPlace(c,used){const N=NAV.nodes;for(let tries=0;tries<200;tries++){const a=Math.floor(Math.random()*N.length);if(NAV.adj[a].length!==2||TR.jOf[a]>=0)continue;const n=N[a];if(Math.abs(n.x)>600)continue;if(used.some(u=>Math.hypot(u.x-n.x,u.z-n.z)<18))continue;
  const b=pick(NAV.adj[a]);c.tr={path:[a,b]};while(c.tr.path.length<7)c.tr.path.push(trafPick(c.tr.path[c.tr.path.length-1],c.tr.path[c.tr.path.length-2]));
  const d=trafDir(a,b),p=trafLane(a,d,null,{});c.pos.set(p.x,0,p.z);c.hd=Math.atan2(d.x,d.z);c.dir={x:d.x,z:d.z};c.g.position.copy(c.pos);c.g.rotation.y=c.hd;used.push(n);return;}}
function trafInit(){if(TR.ready)return;TR.ready=true;const used=[];for(const c of cars){if(c.armor||c.stolen)continue;c.lane=null;trafPlace(c,used);}}
const _tA={},_tB={};
// returns the speed cap from lights and stop signs for this car
function trafControl(c,dt){const P=c.tr.path,N=NAV.nodes;let jk=-1,dist=0,prev=c.pos;for(let k=1;k<P.length&&dist<26;k++){const n=N[P[k]];dist+=Math.hypot(n.x-prev.x,n.z-prev.z);prev=n;if(TR.jOf[P[k]]>=0){jk=TR.jOf[P[k]];break;}}
 if(c.trJ!==undefined&&c.trJ!==jk){const o=TR.J[c.trJ];if(Math.hypot(o.x-c.pos.x,o.z-c.pos.z)>9){c.trJ=undefined;c.stopDone=-1;c.stopW=0;}}
 if(jk<0)return 1e9;const j=TR.J[jk],dj=Math.hypot(j.x-c.pos.x,j.z-c.pos.z);if(dj<6.2){c.trJ=jk;return 1e9;}if(c.trJ===jk)return 1e9;
 const sd=dj-7.4;const axis=Math.abs(j.x-c.pos.x)>Math.abs(j.z-c.pos.z)?'x':'z';
 if(j.kind==='light'){const st=lightFor(j,axis);if(st==='g'||(st==='y'&&sd<2.5))return 1e9;return Math.max(0,sd*1.5);}
 if(c.stopDone===jk)return 1e9;if(sd<1.4&&c.v<.5){c.stopW=(c.stopW||0)+dt;if(c.stopW>1){c.stopDone=jk;c.trJ=jk;}}return Math.max(0,sd*1.5);}
function trafMove(c,tv,dt){const P=c.tr.path,N=NAV.nodes;const d1=trafDir(P[0],P[1]),d2=trafDir(P[1],P[2]);trafLane(P[1],d1,d2,_tA);
 let dT=Math.hypot(_tA.x-c.pos.x,_tA.z-c.pos.z);const ahead=(_tA.x-c.pos.x)*d1.x+(_tA.z-c.pos.z)*d1.z;
 if(dT<3.2||ahead<.4){P.shift();P.push(trafPick(P[P.length-1],P[P.length-2]));return trafMove(c,tv,0)||0;}
 const turn=1-(d1.x*d2.x+d1.z*d2.z);if(turn>.25&&dT<12)tv=Math.min(tv,turn>1.2?3.2:4.8);
 let ax=_tA.x,az=_tA.z;if(dT<7){const d3=trafDir(P[2],P[3]);trafLane(P[2],d2,d3,_tB);const k=(7-dT)/7*.5;ax+=(_tB.x-ax)*k;az+=(_tB.z-az)*k;}
 c.v=approach(c.v,tv,(tv<c.v?14:3.5)*dt);if(c.hd===undefined)c.hd=Math.atan2(d1.x,d1.z);
 const want=Math.atan2(ax-c.pos.x,az-c.pos.z);c.hd+=clamp(angD(c.hd,want)*3,-2.4,2.4)*dt*clamp(c.v/3,.3,1);
 c.pullT=Math.max(0,(c.pullT||0)-dt);const po=approach(c.off||0,c.pullT>0?1.5:0,1.6*dt);const dOff=po-(c.off||0);c.off=po;
 const fx=Math.sin(c.hd),fz=Math.cos(c.hd);c.pos.x+=fx*c.v*dt-fz*dOff;c.pos.z+=fz*c.v*dt+fx*dOff;c.dir={x:fx,z:fz};c.g.position.copy(c.pos);c.g.rotation.y=c.hd;return 0;}
/* ---------- cows ---------- */
function cowsUpdate(dt){for(const c of COWS){if(dist(c.pos,camera.position)>140&&c.flee<=0)continue;c.t-=dt;let sp=0;const gd=dist(c.pos,goose.pos);
 if(gd<4.5&&!DRV.car&&!goose.crouch){c.flee=2.5;if(G.t>(c.mooCD||0)){c.mooCD=G.t+4;sTone(c.pos,140,95,.9,'sawtooth',.12);c.sayCD=0;sayText(c,pick(['MOOO.','Moo?!','*disapproving moo*']),true);chaos(2,'Spooked a cow',c.pos);}}
 if(DRV.car&&dist(c.pos,DRV.car.pos)<7)c.flee=2;
 if(c.flee>0){c.flee-=dt;const a=Math.atan2(c.pos.x-goose.pos.x,c.pos.z-goose.pos.z);c.rot+=clamp(angD(c.rot,a),-4*dt,4*dt);sp=3.2;}
 else{if(!c.tgt||c.t<=0){c.tgt={x:rand(c.pen[0]+2.5,c.pen[1]-2.5),z:rand(c.pen[2]+2.5,c.pen[3]-2.5)};c.t=rand(6,14);}if(Math.hypot(c.tgt.x-c.pos.x,c.tgt.z-c.pos.z)>1.2&&c.t<10){c.rot+=clamp(angD(c.rot,Math.atan2(c.tgt.x-c.pos.x,c.tgt.z-c.pos.z)),-1.5*dt,1.5*dt);sp=.8;}}
 c.pos.x+=Math.sin(c.rot)*sp*dt;c.pos.z+=Math.cos(c.rot)*sp*dt;c.pos.x=clamp(c.pos.x,c.pen[0],c.pen[1]);c.pos.z=clamp(c.pos.z,c.pen[2],c.pen[3]);collide(c.pos,.6,0);
 c.g.position.set(c.pos.x,0,c.pos.z);c.g.rotation.y=c.rot;c.hd.rotation.x=sp<.1?.5+Math.sin(G.t*2+c.t)*.1:0;c.sv=(c.sv||0)+(sp-(c.sv||0))*Math.min(1,dt*4);const sw=cowStride(c,dt,c.sv);c.legs.forEach((l,i)=>l.rotation.x=(i===0||i===3?sw:-sw));}}
/* a stride cycle that advances with distance walked (about 1.2 m a stride), so a change of pace never jerks the legs */
function cowStride(c,dt,sp){c.ph=((c.ph||0)+dt*sp*5.2/(1+sp*.15))%(Math.PI*2);return Math.sin(c.ph)*Math.min(.42,.3+sp*.04)*Math.min(1,sp*1.5);}
/* ---------- distance culling (keeps far props out of the draw list) ---------- */
let cullT=0;function farCull(dt){cullT-=dt;if(cullT>0)return;cullT=.4;const cp=camera.position;const set=(g,far)=>{if(g._far===far)return;g._far=far;g.traverse(o=>o.layers.set(far?1:0));};
 for(const c of PARKED)if(c!==DRV.car)set(c.g,Math.hypot(c.pos.x-cp.x,c.pos.z-cp.z)>150);for(const c of cars)set(c.g,Math.hypot(c.pos.x-cp.x,c.pos.z-cp.z)>170);
 for(const n of NPCS)set(n.h.g,Math.hypot(n.pos.x-cp.x,n.pos.z-cp.z)>110);for(const c of COWS)set(c.g,Math.hypot(c.pos.x-cp.x,c.pos.z-cp.z)>130);
 for(const h of HOUSES)if(!h.merged)set(h.g,Math.hypot(h.x-cp.x,h.z-cp.z)>190);}

/* =====================================================================
   WESTHAVEN COUNTY ANIMAL DETENTION CENTER  (a separate map, far away)
   ===================================================================== */
const PX=1000,PZ=0;
const PR={built:false,actors:[],guards:[],inmates:[],cellDoors:[],roofs:[],lights:[],acorns:[],objs:[]};
const PZONES={cellblock:[-55,-12,-46,-8],mess:[-6,22,-46,-24],laundry:[28,56,-46,-24],yard:[-6,40,-6,40],admin:[-55,-25,20,46],walls:[-62,62,-52,52]};
const inZ=(z,x,y)=>{const r=PZONES[z];return x>r[0]&&x<r[1]&&y>r[2]&&y<r[3];};
const CELLW=5;const cellX=i=>-54+CELLW*i+CELLW/2;// 8 cells per row, centers
const CELLS=[];for(let i=0;i<8;i++){CELLS.push({x:cellX(i),z:-43.5,row:'n',i,front:-41,door:null});CELLS.push({x:cellX(i),z:-10.5,row:'s',i,front:-13,door:null});}
const MYCELL=CELLS[6];// north row, 4th cell
const GANGS={pandas:{name:'Trash Pandas',col:0x8d939a,turf:[32,6],leader:null,rep:0,favor:'snack',favorText:'Bring us a contraband snack from the kitchen. Or buy one from Weasel. We do not ask questions.',joinLine:'You’re a Panda now. Nobody touches a Panda.'},
 mob:{name:'Mallard Mob',col:0x2f8a4a,turf:[2,33],leader:null,rep:0,favor:'honkguard',favorText:'Show us some nerve. Honk at a guard three times during rec. Don’t get caught.',joinLine:'Welcome to the Mob, cousin. Family looks after family.'},
 squirrels:{name:'Squirrel Syndicate',col:0xa84a1e,turf:[-1,4],leader:null,rep:0,favor:'acorns',favorText:'Business is nuts. Bring me three acorns from under the old oak. Carry ’em one at a time and talk to me.',joinLine:'You’re in the Syndicate. We’ll put you on the nut ledger.'},
 possums:{name:'Possum Posse',col:0x6a3a8a,turf:[31,33],leader:null,rep:0,favor:'playdead',favorText:'Prove you’re one of us. Play dead (sit with Z) right next to a guard for six seconds. It’s an art.',joinLine:'*plays dead in approval* …You’re Posse now.'}};
const PRSHOP=[['spoon','A spoon',6,'Dig. Slowly. Behind the poster in your cell.'],['cutters','Wire cutters',12,'There’s a soft spot in the yard fence on the east side. Then the drain pipe.'],['snack','Contraband snack',2,'Panda currency.'],['cap','Guard’s cap',9,'Guards ignore you for a minute and a half.'],['phone','Smuggled phone',14,'Call in your friends from town. Guards will be busy for a while.'],['schedule','Laundry truck schedule',3,'Information is also contraband.']];
function pp(x,z){return V(PX+x,0,PZ+z);}
function pIn(z){return inZ(z,goose.pos.x-PX,goose.pos.z-PZ);}
/* ---------- critters ----------
   A small rig: g → body (the torso; tail, wings hang off it) and g → neck → head (ears hang off the head). Each leg is a hip
   group (legs[i]; callers may still swing its rotation.x) with a lower leg group (leg.userData.lo) at the knee. critterAnim
   (15b) walks, breathes and emotes it. Parts are merged per group, so it stays a handful of draw calls. */
function critter(sp){const g=new THREE.Group();const fur=M(sp.c,{roughness:.95}),bel=M(sp.belly||sp.c,{roughness:.95}),dk=M(sp.dark||0x1a1a1a,{roughness:.9}),or=M(0xf07a1a,{roughness:.8});const s=sp.s||1;const legs=[],ears=[],wings=[];let head,body,neck,tail=null,kind,sn=null,mk=null,bl=null;
 const grp=(par,x,y,z)=>{const o=new THREE.Group();o.position.set(x,y,z);par.add(o);return o;};
 // a leg: hip at (x,y,z), upper part u long, lower part to the ground; the paw/foot is on the lower group
 const leg=(x,y,z,r,u,mat,foot)=>{const l=grp(g,x,y,z);cyl(r,r*.92,u+.02,mat,0,-u/2,0,l,6);const lo=grp(l,0,-u,0);const d=y-u;cyl(r*.92,r*.8,d,mat,0,-d/2,0,lo,6);if(foot)foot(lo,d);l.userData.lo=lo;l.userData.len=y;legs.push(l);return l;};
 if(sp.bird){kind='bird';body=grp(g,0,.42,0);const b=sph(.24,fur,0,0,0,body,14,10);b.scale.set(.85,.8,1.25);if(sp.jail){const jb=cyl(.235,.235,.14,or,0,0,0,body,14);jb.scale.set(.9,1,1.3);jb.rotation.x=Math.PI/2;}
  neck=grp(g,0,.62,.14);head=grp(neck,0,.16,.04);cyl(.06,.08,.3,fur,0,-.14,-.02,head,8);sph(.12,sp.headC?M(sp.headC,{roughness:.6}):fur,0,0,0,head,12,10);const bill=box(.09,.05,.17,M(sp.bill||0xf2b134),0,-.02,.13,head);bl=bill;if(sp.hook){bill.scale.set(1,1.6,.8);}sph(.02,dk,.07,.03,.06,head,6,6);sph(.02,dk,-.07,.03,.06,head,6,6);
  const bm=M(sp.bill||0xf2b134);for(const x of [-.08,.08])leg(x,.24,0,.018,.1,bm,(lo,d)=>box(.08,.02,.1,bm,0,-d,.04,lo));
  for(const x of [-1,1]){const w=grp(body,x*.17,.06,.05);const m=sph(.15,fur,x*.03,-.02,-.08,w,10,8);m.scale.set(.35,.7,1.2);w.userData.s=x;wings.push(w);}
  tail=grp(body,0,.02,-.26);const tm=cone(.09,.16,fur,0,0,-.06,tail,6);tm.rotation.x=-Math.PI/2-.3;tm.scale.set(1,.35,1);}
 else if(sp.shell){kind='shell';body=grp(g,0,.18,0);const sh=mesh(new THREE.SphereGeometry(.42,16,10,0,Math.PI*2,0,Math.PI/2),M(0x5a6b3a,{roughness:.7}),0,0,0,body);sh.scale.set(1,.75,1.2);const rim=cyl(.43,.43,.08,M(0x4a5230,{roughness:.8}),0,.02,0,body,16);rim.scale.z=1.2;
  neck=grp(g,0,.24,.42);cyl(.07,.08,.2,fur,0,0,.02,neck,8).rotation.x=Math.PI/2;head=grp(neck,0,.04,.13);sph(.12,fur,0,0,0,head,10,8);sph(.02,dk,.06,.04,.09,head,6,6);sph(.02,dk,-.06,.04,.09,head,6,6);
  for(const [x,z] of [[-.3,.3],[.3,.3],[-.3,-.3],[.3,-.3]])leg(x,.16,z,.07,.07,fur);
  tail=grp(body,0,.02,-.5);cone(.04,.12,fur,0,0,-.04,tail,5).rotation.x=-Math.PI/2;}
 else{kind='quad';const L=sp.long||1;body=grp(g,0,.36,0);const b=sph(.22,fur,0,0,0,body,14,10);b.scale.set(sp.wide||.9,.85,1.35*L);if(sp.jail){const jb=cyl(.2,.2,.2*L,or,0,0,-.02,body,14);jb.scale.set((sp.wide||.9)*1.05,1,.95);jb.rotation.x=Math.PI/2;}
  const be=sph(.15,bel,0,-.06,.05,body,10,8);be.scale.set(.9,.6,1.3*L);
  neck=grp(g,0,.42,.3*L-.04);head=grp(neck,0,.08,.1);sph(.15,fur,0,0,0,head,12,10);sn=cone(.08,sp.snout||.16,M(sp.snoutC||sp.c),0,-.03,.15,head,8);sn.rotation.x=Math.PI/2;sph(.025,dk,0,-.03,.15+(sp.snout||.16)/2,head,6,6);
  if(sp.mask){mk=box(.27,.07,.05,M(sp.mask),0,.03,.12,head);}for(const x of [-.06,.06])sph(.022,M(0x0d0d0d),x,.04,.13,head,6,6);
  for(const x of [-1,1]){const eg=grp(head,x*(sp.floppy?.13:.09),sp.floppy?.04:.1,-.02);const e=sp.floppy?box(.07,.14,.04,dk,0,-.06,0,eg):cone(.05,sp.ear||.1,sp.earC?M(sp.earC):fur,0,(sp.ear||.1)/2-.02,0,eg,6);eg.rotation.z=sp.floppy?x*.3:-.25*x;eg.userData.s=x;eg.userData.z0=eg.rotation.z;ears.push(eg);}
  const lc=sp.legC?M(sp.legC):fur,paw=(lo,d)=>{const p=sph(.045,lc,0,-d+.02,.02,lo,6,5);p.scale.set(1,.55,1.3);};
  for(const [x,z] of [[-.12,.18*L],[.12,.18*L],[-.12,-.18*L],[.12,-.18*L]])leg(x,.24,z,.04,.12,lc,paw);
  tail=grp(body,0,.04,-.3*L);const t2=grp(tail,0,0,-.1);tail.userData.t2=t2;
  if(sp.tail==='ringed'){for(let i=0;i<5;i++){const t=cyl(.05,.05,.09,i%2?dk:fur,0,-.02*i,-.06-i*.07,i<2?tail:t2,8);if(i>=2)t.position.z+=.1;t.rotation.x=1.2;}}
  else if(sp.tail==='bushy'){const t=sph(.13,fur,0,.16,-.04,t2,10,8);t.scale.set(.8,1.8,.7);t.rotation.x=-.3;cyl(.05,.06,.14,fur,0,.04,-.04,tail,6).rotation.x=.6;}
  else if(sp.tail==='thin'){const t=cyl(.02,.016,.2,M(sp.tailC||0xe8b0b0),0,-.02,-.08,tail,5);t.rotation.x=1.3;const u=cyl(.016,.012,.2,M(sp.tailC||0xe8b0b0),0,-.02,-.06,t2,5);u.rotation.x=1.3;}
  else if(sp.tail==='curly'){mesh(new THREE.TorusGeometry(.05,.015,5,10,4.5),fur,0,.06,-.03,tail);}
  else if(sp.tail==='stub'){sph(.05,fur,0,.04,0,tail,6,6);}}
 const spn0=sp.name||Object.keys(SPEC).find(k=>SPEC[k]===sp)||Object.keys(SPEC).find(k=>SPEC[k].c===sp.c&&!!SPEC[k].bird===!!sp.bird)||'';
 critterDetail(spn0,sp,{g,body,head,neck,tail,legs,ears,wings,fur,bel,dk,sn,mk,bl,kind});
 for(const o of [body,head,tail,tail&&tail.userData.t2,...ears,...wings,neck,...legs,...legs.map(l=>l.userData.lo)])if(o)mergeKids(o);
 const band=new THREE.Group();head.add(band);band.visible=false;g.scale.setScalar(s);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});
 const spn=sp.name||Object.keys(SPEC).find(k=>SPEC[k]===sp)||Object.keys(SPEC).find(k=>SPEC[k].c===sp.c&&!!SPEC[k].bird===!!sp.bird)||'';
 const m={g,legs,head,band,body,neck,tail,ears,wings,kind,sp,spn,ph:Math.random()*6,seed:Math.random()};m.rest={neck:neck.position.clone(),body:body.position.clone()};CRITS.add(m);return m;}
/* what makes each animal look like its animal, on top of the shared rig (one body, one head, four legs or two):
   horns, patches, snouts that aren't cones, stripes where a mask was wrong, tails that are paddles, faces that are discs */
function critterDetail(nm,sp,R){const {body,head,neck,tail,legs,ears,fur,bel,dk,sn,mk,bl}=R,t2=tail&&tail.userData.t2,L=sp.long||1;
 const mat=c=>M(c,{roughness:.85}),cream=mat(0xe8dcc0),pink=mat(0xf0a8a8),white=mat(0xf6f4ee),black=mat(0x151515),red=mat(0xc8302a);
 const drop=o=>{if(o&&o.parent)o.parent.remove(o);};const flat=(r,m,x,y,z,par,sx,sy,sz)=>{const o=sph(r,m,x,y,z,par,10,8);o.scale.set(sx,sy,sz);return o;};
 const horn=(x,c,len,out,back)=>{const h=cone(.03,len,mat(c),x,.12,-.01,head,6);h.rotation.set(-back,0,-Math.sign(x)*out);h.position.y+=len/2*.8;return h;};
 switch(nm){
  case 'cow':{drop(mk);drop(sn);box(.2,.12,.1,pink,0,-.05,.17,head);for(const x of [-.04,.04])sph(.014,black,x,-.04,.225,head,5,4);
   horn(-.09,0xe8dcc0,.09,.9,.1);horn(.09,0xe8dcc0,.09,.9,.1);
   for(const [x,y,z,r] of [[.16,.06,.1,.09],[-.17,.02,-.12,.1],[.12,.12,-.2,.08],[-.1,.14,.16,.07],[.05,-.02,-.3,.07]])flat(r,black,x,y,z*L,body,.45,.9,1.2);
   flat(.08,pink,0,-.17,-.16*L,body,1,.7,1);for(const [x,z] of [[-.03,-.13],[.03,-.13],[-.03,-.19],[.03,-.19]])cyl(.011,.011,.05,pink,x,-.22,z*L,body,5);
   flat(.06,black,0,.06,.05,head,1.4,.9,1);break;}
  case 'deer':{flat(.05,white,0,.05,-.02,tail,1,1.2,.8);const ant=mat(0x8a7454);for(const x of [-1,1]){const a=cyl(.012,.016,.18,ant,x*.06,.2,-.02,head,5);a.rotation.z=-x*.35;
    const b=cyl(.01,.012,.1,ant,x*.13,.3,.0,head,5);b.rotation.set(.5,0,-x*.9);const c=cyl(.01,.012,.09,ant,x*.1,.29,-.04,head,5);c.rotation.set(-.4,0,x*.2);}
   flat(.06,white,0,-.08,.05,head,1,.6,1.3);break;}
  case 'goat':{horn(-.06,0x9a8a70,.13,.25,.9);horn(.06,0x9a8a70,.13,.25,.9);const bd=cone(.03,.1,mat(0xd8d2c4),0,-.13,.15,head,6);bd.rotation.x=Math.PI;break;}
  case 'pig':{drop(sn);const d=cyl(.07,.075,.07,pink,0,-.03,.17,head,12);d.rotation.x=Math.PI/2;for(const x of [-.025,.025])sph(.014,mat(0x8a4a4a),x,-.03,.205,head,5,4);break;}
  case 'bulldog':{for(const x of [-1,1])flat(.06,fur,x*.06,-.08,.13,head,1,1,.9);for(const x of [-.03,.03])box(.015,.03,.01,white,x,-.06,.19,head);
   const c=mesh(new THREE.TorusGeometry(.11,.02,5,14),red,0,-.02,.02,neck,false);c.rotation.x=Math.PI/2+.4;sph(.022,mat(0xf2c230),0,-.07,.12,neck,6,5);break;}
  case 'cat':{for(const x of [-1,1])for(const a of [-.15,0,.15]){const w=box(.12,.004,.004,mat(0xf4f4f0),x*.09,-.04+a*.15,.16,head);w.rotation.z=x*a;}sph(.018,pink,0,-.01,.2,head,6,5);break;}
  case 'fox':{if(t2)flat(.07,white,0,.34,-.08,t2,1,1.3,1);flat(.08,white,0,-.07,.08,head,1.2,.6,1.2);for(const e of ears)sph(.03,black,0,.1,0,e,6,5);break;}
  case 'rabbit':{drop(sn);sph(.02,pink,0,-.01,.15,head,6,5);if(tail)flat(.07,white,0,.05,-.02,tail,1,1,1);for(const x of [-.02,.02])box(.016,.035,.008,white,x,-.06,.13,head);break;}
  case 'skunk':{drop(mk);box(.07,.02,.62*L,white,0,.2,-.02,body);box(.05,.02,.2,white,0,.12,.02,head).rotation.x=-.5;if(t2)flat(.05,white,0,.18,0,t2,.6,1.7,.6);break;}
  case 'beaver':{if(tail){tail.clear();const p=box(.17,.035,.3,mat(0x3a2a1e),0,-.12,-.12,tail);p.rotation.x=.35;}for(const x of [-.018,.018])box(.03,.05,.01,mat(0xf0e0a0),x,-.09,.2,head);
   for(const e of ears)e.scale.set(1,.5,1);break;}
  case 'frog':{for(const e of ears)e.visible=false;if(tail)tail.visible=false;drop(sn);
   for(const x of [-1,1]){sph(.06,fur,x*.08,.1,.06,head,10,8);sph(.035,mat(0xf2e070),x*.09,.12,.1,head,8,6);sph(.022,black,x*.095,.125,.125,head,6,5);}
   box(.2,.006,.01,mat(0x2a4a20),0,-.04,.14,head);flat(.15,bel,0,-.05,.04,head,1.15,.5,1);break;}
  case 'raccoon':{for(const x of [-1,1])flat(.035,white,x*.06,.08,.12,head,1.3,.6,.6);break;}
  case 'rat':case 'possum':{for(const e of ears)e.scale.set(1.3,.7,1.3);break;}
  case 'duck':{if(bl){bl.scale.set(1.5,.55,1.1);bl.position.y=-.035;}const r=mesh(new THREE.TorusGeometry(.065,.014,5,12),white,0,0,0,neck,false);r.rotation.x=Math.PI/2;r.position.y=.02;
   flat(.17,mat(0x7a4a2a),0,.0,.17,body,.95,.85,.7);const c=cone(.04,.09,mat(0x1a1a1a),0,.1,-.08,tail,6);c.rotation.x=-.4;break;}
  case 'chicken':{for(let i=0;i<3;i++)sph(.03,red,0,.1+(i===1?.02:0),.02-i*.035,head,6,5);flat(.03,red,0,-.08,.1,head,.6,1.3,.6);
   for(let i=0;i<4;i++){const f=cone(.05,.2,fur,0,.06+i*.02,-.06,tail,5);f.rotation.x=-.6-i*.25;}break;}
  case 'owl':{if(bl){bl.scale.set(.6,.9,.45);bl.position.z=.12;}const d=mesh(new THREE.CircleGeometry(.11,16),mat(0xd8c8a8),0,.01,.105,head,false);
   for(const x of [-1,1]){mesh(new THREE.CircleGeometry(.045,14),mat(0xf2c230),x*.05,.03,.112,head,false);mesh(new THREE.CircleGeometry(.024,10),black,x*.05,.03,.114,head,false);const tuft=cone(.03,.09,fur,x*.08,.13,-.01,head,5);tuft.rotation.z=-x*.3;}
   head.scale.set(1.25,1.15,1.1);break;}
  case 'penguin':{flat(.2,white,0,-.02,.08,body,.75,.9,.6);mesh(new THREE.CircleGeometry(.06,12),white,.0,-.0,.12,head,false);break;}
  case 'pigeon':{const r=mesh(new THREE.TorusGeometry(.075,.025,6,12),mat(0x4a8a7a),0,0,0,neck,false);r.rotation.x=Math.PI/2;r.position.y=.0;break;}
  case 'bat':{if(bl)bl.scale.set(.5,.6,.4);for(const x of [-1,1]){const e=cone(.035,.12,fur,x*.06,.13,0,head,5);e.rotation.z=-x*.25;}for(const x of [-.02,.02])box(.008,.025,.008,white,x,-.06,.12,head);break;}
  case 'parrot':{for(let i=0;i<3;i++){const f=box(.05,.012,.34,i===1?mat(sp.headC||0xe74c3c):fur,(i-1)*.035,-.02-i*.01,-.18,tail);f.rotation.x=.55;}break;}
 }}
function mergeKids(grp){const by=new Map();const kids=grp.children.filter(o=>o.isMesh);for(const o of kids){o.updateMatrix();let g=o.geometry.clone();g.applyMatrix4(o.matrix);if(g.index)g=g.toNonIndexed();if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));const k=o.material.uuid;if(!by.has(k))by.set(k,{mat:o.material,geos:[]});by.get(k).geos.push(g);grp.remove(o);}
 for(const {mat,geos} of by.values()){let n=0;for(const g of geos)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;for(const g of geos){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('uv',new THREE.BufferAttribute(U,2));bg.computeBoundingSphere();const m=new THREE.Mesh(bg,mat);m.castShadow=true;m.receiveShadow=true;grp.add(m);}}
function setBandana(a,hex){const b=a.mesh.band;b.clear();if(!hex){b.visible=false;return;}const t=mesh(new THREE.TorusGeometry(.14,.03,6,14),M(hex,{roughness:.8}),0,-.08,0,b,false);t.rotation.x=Math.PI/2+.25;b.visible=true;}
const SPEC={raccoon:{c:0x8d939a,belly:0xb8bcc0,mask:0x1a1a1a,tail:'ringed',ear:.1,snoutC:0xe8e8e8},duck:{c:0xf2efe6,headC:0x1f6e43,bill:0xf2b134,bird:true},squirrel:{c:0xa8582a,belly:0xe8c9a0,tail:'bushy',ear:.12,snout:.1,s:.85},possum:{c:0xb8b8b0,belly:0xe8e8e0,earC:0x222222,snoutC:0xf0c0c8,tail:'thin',snout:.2,long:1.15},
 ferret:{c:0xd8c8a8,mask:0x5a4a3a,long:1.6,wide:.7,tail:'thin',tailC:0xc8b898,snout:.11},tortoise:{c:0x8a8a5a,shell:true,s:1.1},bulldog:{c:0xc8a070,belly:0xf0e0c8,floppy:true,dark:0x6a4a3a,wide:1.25,snout:.06,tail:'stub',s:1.35},parrot:{c:0x2ecc40,headC:0xe74c3c,bill:0x333333,bird:true,hook:true,s:.85},rabbit:{c:0xd8d0c4,belly:0xf4f0ea,ear:.24,earC:0xe8c0c0,tail:'stub',snout:.07,snoutC:0xe8c0c0,s:.85},skunk:{c:0x1a1a1a,belly:0xf4f4f4,mask:0xf4f4f4,tail:'bushy',ear:.08,snout:.12,s:.9},beaver:{c:0x7a5230,belly:0x9a7250,tail:'stub',ear:.06,snout:.08,wide:1.1,s:1.05},chicken:{c:0xf6f4ee,headC:0xf6f4ee,bill:0xf2b134,bird:true,s:.85},fox:{c:0xd2691e,belly:0xf4ead8,tail:'bushy',ear:.14,snout:.2,s:.95},pig:{c:0xf0b8b0,snout:.05,snoutC:0xe8a0a0,floppy:true,dark:0xe0a0a0,tail:'curly',wide:1.15,s:1.25},owl:{c:0x8a6a4a,headC:0x9a7a5a,bill:0x3a3a3a,bird:true,s:1.05}};

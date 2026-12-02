/* ---------- greater Westhaven: districts ---------- */
function mergeStatic(grp){grp.updateMatrixWorld(true);const by=new Map();
 grp.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();if(!g.attributes.uv){g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));}
  const k=o.material.uuid;if(!by.has(k))by.set(k,{mat:o.material,geos:[],cast:o.castShadow});by.get(k).geos.push(g);});
 const out=[];for(const {mat,geos,cast} of by.values()){let n=0;for(const g of geos)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
  for(const g of geos){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;g.dispose();}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('uv',new THREE.BufferAttribute(U,2));bg.computeBoundingSphere();
  const m=new THREE.Mesh(bg,mat);m.castShadow=cast;m.receiveShadow=true;scene.add(m);out.push(m);}
 grp.parent&&grp.parent.remove(grp);return out;}
const proxyM=new THREE.MeshBasicMaterial({visible:false});
function proxy(x0,x1,z0,z1,h){const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,h,z1-z0),proxyM);m.position.set((x0+x1)/2,h/2,(z0+z1)/2);m.updateMatrixWorld();scene.add(m);blockers.push(m);return m;}
const WALLM={};function wallMat(hex,map,rep){const k=hex+'|'+(map?map.uuid:'');if(!WALLM[k])WALLM[k]=new THREE.MeshStandardMaterial({color:col(hex),map:map||null,roughness:.9});return WALLM[k];}
const BIG=[];// named landmark buildings for the map
const BLDR=[];
function bldg(bg,x0,x1,z0,z1,h,hex,o={}){const w=x1-x0,d=z1-z0;const map=o.map===undefined?TX.brick:o.map;const geo=new THREE.BoxGeometry(w,h,d);if(map)scaleUV(geo,Math.max(w,d)/(o.rep||4),h/(o.rep||4));
 const mat=o.mat||wallMat(hex,map);const b=mesh(geo,mat,(x0+x1)/2,h/2,(z0+z1)/2,bg);
 box(w+.3,.5,d+.3,M(o.trim||0x6d6a64),(x0+x1)/2,h+.25,(z0+z1)/2,bg);
 const c=addCol(x0,x1,z0,z1,h+.5);proxy(x0,x1,z0,z1,h+.5);occupy(x0-1,x1+1,z0-1,z1+1);BLDR.push([x0,x1,z0,z1,o.mapCol||hex]);
 const f=o.front||'s';const fx=f==='e'?x1:f==='w'?x0:(x0+x1)/2,fz=f==='s'?z1:f==='n'?z0:(z0+z1)/2;const along=f==='s'||f==='n'?w:d;const rot=f==='s'?0:f==='n'?Math.PI:f==='e'?Math.PI/2:-Math.PI/2;
 const fg=new THREE.Group();fg.position.set(fx,0,fz);fg.rotation.y=rot;bg.add(fg);
 if(o.shop!==false){box(along*.8,1.8,.1,sharedWin,0,1.7,.05,fg);box(1.4,2.4,.12,M(0x2b2f33),along*.3,1.2,.07,fg);if(o.awning)box(along*.84,.12,1.4,M(o.awning),0,3,.7,fg);}
 if(o.windows){const rows=Math.floor((h-2)/3.2);for(let r=0;r<rows;r++)for(let i=0;i<Math.floor(along/3.2);i++)box(1.6,1.6,.08,sharedWin,-along/2+1.6+i*3.2,3.6+r*3.2,.04,fg,false);}
 if(o.sign){const t=signTex(o.sign,o.signBg||'#1d2b44',o.signFg||'#f6efe0',1024,170,`900 ${o.sign.length>16?70:100}px Impact, Arial`);const sm=new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:0});windowMats.push(sm);const sw=Math.min(along*.9,o.sign.length*1.2+3);mesh(new THREE.PlaneGeometry(sw,sw*170/1024),sm,0,o.signY||Math.min(h-.6,4.2),.12,fg,false);
  BIG.push({x:(x0+x1)/2,z:(z0+z1)/2,name:o.label||o.sign});}
 return b;}
function gable(bg,x0,x1,z0,z1,y,rise,hex){const w=x1-x0,d=z1-z0;const sh=new THREE.Shape();sh.moveTo(-d/2-.4,0);sh.lineTo(d/2+.4,0);sh.lineTo(0,rise);sh.lineTo(-d/2-.4,0);const g=new THREE.ExtrudeGeometry(sh,{depth:w+.6,bevelEnabled:false});scaleUV(g,.25,.25);const m=mesh(g,wallMat(hex,TX.roof),x0-.3,y,(z0+z1)/2,bg);m.rotation.y=Math.PI/2;}
const DIST={};const dist2=n=>{const g=new THREE.Group();scene.add(g);DIST[n]=g;return g;};
// ---- roads ----
{const conc=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xffffff)});
 for(const r of RRECT)strip(r.x0,r.x1,r.z0,r.z1,.011,asph,8);
 for(const p of [[39.5,41.5,-29.5,-22.5],[32.5,39.5,-31.5,-29.5],[39.5,41.5,-31.5,-29.5],[-41.5,-39.5,-29.5,-22.5],[-41.5,-39.5,22.5,29.5]])strip(p[0],p[1],p[2],p[3],0,asph,8,.112);
 const yel=M(0xe8c547,{roughness:.6});const dash=new THREE.PlaneGeometry(.14,2.2);const pts=[];
 const nearX=(x,z)=>RSEG.some(s=>s[0]==='v'&&Math.abs(x-s[1])<6&&z>s[2]-4&&z<s[3]+4)||(Math.abs(x)<RX+6&&Math.abs(z)<RZ+6&&(Math.abs(Math.abs(x)-RX)<6));
 const nearZ=(x,z)=>RSEG.some(s=>s[0]==='h'&&Math.abs(z-s[1])<6&&x>s[2]-4&&x<s[3]+4)||(Math.abs(x)<RX+6&&Math.abs(z)<RZ+6&&(Math.abs(Math.abs(z)-RZ)<6));
 for(const s of RSEG){if(s[0]==='h'){for(let x=s[2]+6;x<=s[3]-6;x+=5)if(!nearX(x,s[1])&&!(Math.abs(x)<RX+4&&Math.abs(s[1])<=RZ))pts.push([x,s[1],Math.PI/2]);}else{for(let z=s[2]+6;z<=s[3]-6;z+=5)if(!nearZ(s[1],z)&&!(Math.abs(z)<RZ+4&&Math.abs(s[1])<=RX))pts.push([s[1],z,0]);}}
 const im=new THREE.InstancedMesh(dash,yel,pts.length);const o=new THREE.Object3D();pts.forEach((p,i)=>{o.position.set(p[0],.022,p[1]);o.rotation.set(-Math.PI/2,0,p[2]);o.updateMatrix();im.setMatrixAt(i,o.matrix);});scene.add(im);
 // street lamps along the new roads
 const lp=new THREE.CylinderGeometry(.07,.1,5.5,6),lb=new THREE.SphereGeometry(.2,8,6);const pm=M(0x2d3136,{metalness:.6,roughness:.4});
 for(const s of RSEG){const L=s[0]==='h'?s[3]-s[2]:s[3]-s[2];for(let t=20;t<L-10;t+=34){const a=s[2]+t;let x,z;if(s[0]==='h'){x=a;z=s[1]+(s[1]>0?-5:5);}else{x=s[1]+(s[1]>0?-5:5);z=a;}if(onNewRoad(x,z,.5)||occupied(x,z,.5)||(Math.abs(x)<RX+8&&Math.abs(z)<RZ+8))continue;inst('lpole',lp,pm,x,2.75,z);inst('lbulb',lb,bulbM,x,5.5,z);addCol(x-.12,x+.12,z-.12,z+.12,5).noStand=true;}}
}
// ---- downtown ----
{const bg=dist2('downtown');
 bldg(bg,41,51,-43,-31,6,0xd8c3a5,{sign:"SUNNY'S DINER",signBg:'#c0392b',awning:0xc0392b});
 bldg(bg,52,62,-43,-31,5,0xb79a7d,{sign:'PAWN & LOAN',signBg:'#1b1b1b',signFg:'#f2c230',awning:0x2a2a2a});
 bldg(bg,63,75,-43,-31,6,0xc2c7cc,{map:TX.siding,sign:'WESTHAVEN CYCLES',signBg:'#e67e22',awning:0xe67e22,label:'CYCLES'});
 bldg(bg,76,86,-43,-31,5,0xcdb7a0,{sign:'BARBER',signBg:'#f6f6f6',signFg:'#c0392b',awning:0x2c5fa8});
 strip(40,86,-66,-48,.013,asph,8);
 bldg(bg,44,62,-112,-90,22,0x8b939b,{map:TX.office,rep:8,shop:false,windows:false,sign:'MAPLE TOWER',signY:5,label:'TOWER'});
 bldg(bg,68,86,-112,-94,15,0xa2876c,{windows:true,sign:'HARBOR APARTMENTS',signY:4.5,label:'APTS'});
 strip(44,86,-88,-76,.014,new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xd8cdb8)}),2);
 bldg(bg,96,118,-52,-37,7,0x3a4a66,{map:TX.concrete,sign:'WESTHAVEN POLICE',signBg:'#1d2b4a',label:'POLICE'});
 bldg(bg,122,144,-52,-37,8,0xa33a2e,{sign:'WESTHAVEN FIRE DEPT.',signBg:'#c0201e',signFg:'#f2d27a',label:'FIRE DEPT'});
 for(let i=0;i<3;i++)box(5.4,5,.12,M(0xe9e3d6),125.5+i*7,2.6,-36.9,bg);
 strip(95,145,-37,-29.5,.013,asph,8);
 bldg(bg,100,140,-66,-56,9,0xd8d2c6,{map:TX.concrete,sign:'CITY HALL',signBg:'#f4f1ea',signFg:'#1d2b44',label:'CITY HALL'});
 for(let i=0;i<6;i++)cyl(.45,.5,8.4,M(0xf4f1ea),104+i*6.4,4.2,-55,bg,10);
 // gas station
 const cp=new THREE.Group();bg.add(cp);box(24,.6,14,M(0xf6f6f6),110,5.2,-92,cp);box(24.2,.9,.2,M(0xc0201e),110,5,-85,cp);for(const x of [100,110,120])for(const z of [-96,-88])box(.4,5,.4,M(0xd8d8d8),x,2.5,z,cp);
 PLAT.push({x0:98,x1:122,z0:-99,z1:-85,y:5.5});for(const x of [104,110,116]){box(.8,1.6,.6,M(0xc0201e),x,.8,-92,cp);addCol(x-.4,x+.4,-92.3,-91.7,1.6);}
 strip(96,124,-112,-76,.013,asph,8);
 bldg(bg,126,146,-112,-98,4.5,0xf2f2f2,{map:TX.siding,sign:'GAS-N-GO',signBg:'#c0201e',label:'GAS-N-GO'});
 bldg(bg,126,146,-94,-78,6,0xe9d9b8,{map:TX.siding,front:'w',sign:'WESTHAVEN INN',signBg:'#2c5f3a',label:'MOTEL'});
 mergeStatic(bg);}
// ---- Maple Heights (NW) and the west side ----
const HC2=[[0xe8dcc8,0x4a3f36,0x2f4a6a],[0xc8d6e0,0x3c434d,0x7a2e2b],[0xf1e6d2,0x5a4a3c,0x2d5d3c],[0xd9c9b8,0x463d36,0x6e2f4f],[0xdfe8e1,0x3d4a44,0x8c6b2a],[0xf3d9c4,0x584340,0x234a3c],[0xd0cfc9,0x3b4048,0x7b3d2b]];
{const bg=dist2('maple');let i=0;
 for(const x of [-62,-79,-96,-113,-130]){house(x,-39.5,1,...HC2[i++%7],bg);house(x,-106.5,-1,...HC2[i++%7],bg);}
 for(const x of [-74,-91,-108,-125,-142]){house(x,-12.5,-1,...HC2[i++%7],bg);house(x,12.5,1,...HC2[i++%7],bg);}
 bldg(bg,-132,-92,-86,-66,7,0xb06a52,{sign:'WESTHAVEN ELEMENTARY',front:'s',label:'SCHOOL'});
 strip(-88,-64,-90,-60,.013,new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xc9b08a)}),3);
 // playground
 const pm=M(0xd84b3a,{roughness:.5}),pb=M(0x2c5fa8,{roughness:.5});for(const z of [-84,-78]){box(.12,2.6,.12,pm,-84,1.3,z,bg);box(.12,2.6,.12,pm,-80,1.3,z,bg);}box(4.2,.14,.14,pm,-82,2.6,-84,bg);box(4.2,.14,.14,pm,-82,2.6,-78,bg);
 box(1.2,2,1.2,pb,-72,1,-70,bg);const sl=box(1,.1,4,M(0xf2c230),-72,1,-67.4,bg);sl.rotation.x=-.45;addCol(-72.6,-71.4,-70.6,-69.4,2);occupy(-90,-64,-90,-60);
 mergeStatic(bg);}
// ---- farm (SW) ----
const COWS=[];
{const bg=dist2('farm');house(-80,39.5,-1,0xf3efe4,0x5a3a2a,0x8a2a22,bg);house(-136,39.5,-1,0xe9dcc6,0x4a4f56,0x2f4a6a,bg);
 bldg(bg,-122,-100,50,66,7,0xa3322a,{map:TX.siding,shop:false,sign:'MILLER FARM',signBg:'#f4f1ea',signFg:'#a3322a',front:'e',signY:5.5,label:'FARM'});gable(bg,-122,-100,50,66,7.5,4.5,0x5a4038);
 box(.2,5,7,M(0xf4f1ea),-99.9,2.5,58,bg);
 const sil=cyl(3,3,15,M(0xb8bcc0,{metalness:.5,roughness:.4}),-94,7.5,54,bg,18);const dome=mesh(new THREE.SphereGeometry(3,18,8,0,Math.PI*2,0,Math.PI/2),M(0x9aa0a6,{metalness:.6}),-94,15,54,bg);addCol(-97,-91,51,57,15.6).noStand=false;occupy(-98,-90,50,58);
 // pasture fence
 const fm=M(0xe9e3d6,{roughness:.8});const F=[-142,-68,80,114];
 for(let x=F[0];x<=F[1];x+=3){for(const z of [F[2],F[3]]){box(.14,1.2,.14,fm,x,.6,z,bg);}}for(let z=F[2];z<=F[3];z+=3){for(const x of [F[0],F[1]])box(.14,1.2,.14,fm,x,.6,z,bg);}
 for(const z of [F[2],F[3]])for(const y of [.5,1]){box(F[1]-F[0],.1,.06,fm,(F[0]+F[1])/2,y,z,bg);}for(const x of [F[0],F[1]])for(const y of [.5,1]){box(.06,.1,F[3]-F[2],fm,x,y,(F[2]+F[3])/2,bg);}
 addCol(F[0],F[1],F[2]-.1,F[2]+.1,1.2);addCol(F[0],F[1],F[3]-.1,F[3]+.1,1.2);addCol(F[0]-.1,F[0]+.1,F[2],F[3],1.2);addCol(F[1]-.1,F[1]+.1,F[2],F[3],1.2);occupy(F[0]-1,F[1]+1,F[2]-1,F[3]+1);
 strip(F[0],F[1],F[2],F[3],.006,new THREE.MeshStandardMaterial({color:col(0x6f8f3a),roughness:1}),4);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(1.3,1,1.6,M(0xd8b860,{roughness:1}),-134+i*6,.5,104+j*3,bg);
 mergeStatic(bg);
 for(let i=0;i<7;i++){const g=new THREE.Group();const w=M(0xf6f4ee,{roughness:.9}),bk=M(0x1c1c1c,{roughness:.9}),pk=M(0xe8a0a0,{roughness:.8});const body=box(.9,.8,1.7,w,0,1.05,0,g);box(.92,.5,.6,bk,0,1.15,.2,g);box(.6,.5,.5,bk,0,1.35,-.4,g);
  const hd=new THREE.Group();hd.position.set(0,1.35,.95);g.add(hd);box(.45,.45,.6,w,0,0,.05,hd);box(.38,.25,.2,pk,0,-.12,.38,hd);for(const s of [-1,1]){box(.18,.06,.06,w,s*.3,.15,0,hd);cone(.03,.15,M(0xe9e3d6),s*.14,.32,-.05,hd,6);}
  const legs=[];for(const [x,z] of [[-.3,.6],[.3,.6],[-.3,-.6],[.3,-.6]]){const l=new THREE.Group();l.position.set(x,.65,z);g.add(l);box(.16,.65,.16,w,0,-.32,0,l);legs.push(l);}
  scene.add(g);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});const cw={g,hd,legs,pos:V(rand(-136,-74),0,rand(84,110)),rot:rand(0,6),tgt:null,t:rand(0,5),name:'Cow',h2:1.6,sayCD:0,bubbleT:0,flee:0};g.position.copy(cw.pos);COWS.push(cw);}}
// ---- south: Animal Control HQ, trailer park, self storage ----
const ACHQ={x:-32,z:97};
{const bg=dist2('south');
 bldg(bg,-46,-18,88,104,6,0xe6e6e0,{map:TX.concrete,sign:'COUNTY ANIMAL CONTROL',signBg:'#f4f4f4',signFg:'#1a1a1a',front:'s',label:'ANIMAL CONTROL'});
 strip(-52,-10,104,118,.013,asph,8);
 const fm=M(0x9aa0a6,{metalness:.6,roughness:.4});const fenceRun=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);for(let t=0;t<=L;t+=3){const x=x0+(x1-x0)*t/L,z=z0+(z1-z0)*t/L;cyl(.05,.05,2.4,fm,x,1.2,z,bg,6);}const p=mesh(new THREE.PlaneGeometry(L,2.2),new THREE.MeshStandardMaterial({color:col(0xb8bec4),transparent:true,opacity:.35,side:THREE.DoubleSide,metalness:.5}),(x0+x1)/2,1.2,(z0+z1)/2,bg,false);p.rotation.y=Math.atan2(-(z1-z0),x1-x0);
  addCol(Math.min(x0,x1)-.08,Math.max(x0,x1)+.08,Math.min(z0,z1)-.08,Math.max(z0,z1)+.08,2.4).noStand=true;};
 fenceRun(-54,84,-54,116);fenceRun(-54,84,-8,84);fenceRun(-8,84,-8,116);fenceRun(-54,116,-38,116);fenceRun(-24,116,-8,116);
 // trailer park
 const tc=[0xf2efe6,0xd9e6ee,0xe8dcc8,0xc9d8cf,0xf3d9c4,0xe0e0e0];let k=0;
 for(let x=8;x<=74;x+=13)for(const z of [86,104]){const c2=tc[k++%tc.length];bldg(bg,x,x+4,z,z+11,3,c2,{map:TX.siding,shop:false,trim:0x9a9a9a});box(1,2,.1,M(0x7a5c3a),x+4.05,1,z+5,bg).rotation.y=Math.PI/2;}
 BIG.push({x:41,z:99,name:'TRAILER PARK'});
 for(let x=12;x<60;x+=8){bldg(bg,x,x+7,58,70,3,0xd6d1c6,{map:TX.concrete,shop:false,trim:0x8a8a8a});box(5,2.4,.1,M(0xe67e22,{roughness:.5}),x+3.5,1.2,70.06,bg);}
 BIG.push({x:36,z:64,name:'STORAGE'});
 mergeStatic(bg);}
// ---- east: burger barn, warehouses, junkyard ----
{const bg=dist2('east');
 bldg(bg,70,84,-16,-2,4.5,0xe9b44c,{map:TX.siding,front:'e',sign:'BURGER BARN',signBg:'#8a2a22',signFg:'#f9d65c',awning:0x8a2a22,label:'BURGERS'});
 strip(64,87,2,26,.013,asph,8);
 // basketball court
 strip(68,84,34,50,.013,new THREE.MeshStandardMaterial({color:col(0x3f6e8a),roughness:.9}),4);for(const z of [34.6,49.4]){box(.15,3,.15,M(0x555555),76,1.5,z,bg);box(1.8,1.1,.08,M(0xf4f4f4),76,3.3,z+(z<40?.3:-.3),bg);}occupy(67,85,33,51);
 bldg(bg,100,140,-18,10,9,0x8a8f94,{map:TX.concrete,rep:6,shop:false,sign:'WESTHAVEN SHIPPING CO.',signBg:'#2b3a4a',front:'w',signY:7,label:'WAREHOUSE'});
 for(let i=0;i<3;i++)box(.12,5,4.4,M(0x6b7178),99.9,2.5,-12+i*8,bg);
 bldg(bg,100,126,20,48,8,0x9c8a72,{map:TX.concrete,rep:6,shop:false,front:'w',sign:'COLD STORAGE',signBg:'#1d3b5a',signY:6.5,label:'COLD STORAGE'});
 // junkyard
 const jm=[0x7a3b2b,0x4a5a6a,0x6a6a3a,0x5a4a5a,0x8a6a3a];for(let i=0;i<14;i++){const x=rand(130,144),z=rand(24,68),n=1+Math.floor(Math.random()*3);for(let j=0;j<n;j++){const b=box(1.8,.9,4,M(pick(jm),{roughness:.8,metalness:.3}),x+rand(-.3,.3),.45+j*.92,z+rand(-.3,.3),bg);b.rotation.y=rand(-.4,.4);}addCol(x-1.1,x+1.1,z-2.1,z+2.1,n*.92);}
 const jf=M(0x6b5a4a,{roughness:.9});box(.2,2.6,48,jf,128,1.3,46,bg);addCol(127.9,128.1,22,40,2.6);addCol(127.9,128.1,46,70,2.6);BIG.push({x:137,z:46,name:'JUNKYARD'});occupy(127,147,20,71);
 // radio tower
 for(let i=0;i<10;i++){const s=1-i/12;box(.12,3,.12,M(0xc0201e),118+(-1.2*s),1.5+i*3,100+(-1.2*s),bg);box(.12,3,.12,M(0xf4f4f4),118+1.2*s,1.5+i*3,100-1.2*s,bg);box(.12,3,.12,M(0xc0201e),118-1.2*s,1.5+i*3,100+1.2*s,bg);box(.12,3,.12,M(0xf4f4f4),118+1.2*s,1.5+i*3,100+1.2*s,bg);}
 addCol(116.6,119.4,98.6,101.4,30).noStand=true;occupy(115,121,97,103);
 mergeStatic(bg);}
// ---- scenery: forests, border, invisible edge ----
occupy(40,86,-66,-48);occupy(44,86,-88,-76);occupy(95,145,-37,-29.5);occupy(96,124,-112,-76);occupy(64,87,2,26);occupy(-54,-8,84,118);occupy(6,80,84,116);occupy(10,62,56,72);
{let n=0;for(let i=0;i<2600&&n<330;i++){const x=rand(-EDGE_X,EDGE_X),z=rand(-EDGE_Z,EDGE_Z);if(onNewRoad(x,z,4)||occupied(x,z,3))continue;if(Math.abs(x)<RX+30&&Math.abs(z)<RZ+30)continue;tree(x,z,rand(.9,1.6),false);n++;}
 for(let i=0;i<420;i++){const side=i%4;let x,z;const d=rand(2,26);if(side===0){x=rand(-EDGE_X-26,EDGE_X+26);z=-EDGE_Z-d;}else if(side===1){x=rand(-EDGE_X-26,EDGE_X+26);z=EDGE_Z+d;}else if(side===2){z=rand(-EDGE_Z,EDGE_Z);x=-EDGE_X-d;}else{z=rand(-EDGE_Z,EDGE_Z);x=EDGE_X+d;}tree(x,z,rand(1.3,2.2),false);}
 for(const [x0,x1,z0,z1] of [[-EDGE_X-6,-EDGE_X,-EDGE_Z-6,EDGE_Z+6],[EDGE_X,EDGE_X+6,-EDGE_Z-6,EDGE_Z+6],[-EDGE_X-6,EDGE_X+6,-EDGE_Z-6,-EDGE_Z],[-EDGE_X-6,EDGE_X+6,EDGE_Z,EDGE_Z+6]]){const c=addCol(x0,x1,z0,z1,80);c.noStand=true;}}

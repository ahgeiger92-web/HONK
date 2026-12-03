/* =====================================================================
   THE GOOSE'S BODY · a real goose, not a duck. Long S-neck, flat wedge
   head running straight into a deep salmon bill, pale blue eye in an
   orange ring, webbed feet with three knuckled toes, claws and a hind
   toe. Built in the figurine demo's units, then fitted onto the Blender
   goose's skeleton so every clip (walk, run, flap, honk, peck), every hat
   and every garment keeps working. The Blender body is retired.
   ===================================================================== */
const GFIG={on:!/[?&]oldgoose/.test(location.search)};
GFIG.atlas=(()=>{const C=128,cv=document.createElement('canvas');cv.width=cv.height=C*2;const g=cv.getContext('2d');let sd=7;const rn=()=>(sd=sd*16807%2147483647)/2147483647,rr=(a,b)=>a+rn()*(b-a);
 const cell=(i,fn)=>{g.save();g.translate((i%2)*C,Math.floor(i/2)*C);g.beginPath();g.rect(0,0,C,C);g.clip();fn(g);g.restore();};
 const shade=(c,a,b)=>{const gr=c.createLinearGradient(0,0,0,C);gr.addColorStop(0,a);gr.addColorStop(1,b);c.fillStyle=gr;c.fillRect(0,0,C,C);};
 const noise=(c,lo,hi,n)=>{for(let k=0;k<n;k++){const v=Math.floor(rr(lo,hi));c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(rn()*C,rn()*C,1,1);}};
 cell(0,c=>{shade(c,'#fff','#ecebe8');noise(c,232,252,300);});
 cell(1,c=>{shade(c,'#fff','#f1efea');noise(c,238,252,250);c.lineWidth=1.4;// feathers: rows of soft scallops
  for(let y=-8;y<C+12;y+=11)for(let x=(y/11%2)*7-14;x<C+14;x+=14){c.strokeStyle=`rgba(150,140,128,${rr(.18,.32)})`;c.beginPath();c.arc(x,y,7,Math.PI*.15,Math.PI*.85);c.stroke();}});
 cell(2,c=>{shade(c,'#fff','#f3f1ec');noise(c,238,252,200);c.lineWidth=1.6;// the neck: feathers in vertical furrows
  for(let x=4;x<C;x+=8){c.strokeStyle=`rgba(140,130,120,${rr(.16,.3)})`;c.beginPath();c.moveTo(x,0);for(let y=0;y<=C;y+=10)c.lineTo(x+Math.sin(y*.14+x)*1.6,y);c.stroke();}});
 cell(3,c=>{c.fillStyle='#fff';c.fillRect(0,0,C,C);});
 const t=new THREE.CanvasTexture(cv);t.encoding=THREE.sRGBEncoding;t.anisotropy=4;return t;})();
/* demo bones: 0 root, 1 body, 2 lower neck, 3 upper neck, 4 head, 5/6 wing L/R, 7/8 leg L/R, 9 lower bill, 10/11 foot L/R, 12 tail, 13/14 wing tip L/R */
function gooseFigGeo(){const P=[],N=[],U=[],Cc=[],B=[],IF=[],IP=[],IO=[];let base=0,fine=false;
 const REG=i=>({x:(i%2)*.5+.01,y:Math.floor(i/2)*.5+.01,w:.48});const CELL={8:0,9:1,10:2,11:3};
 const FEATH=new Set([0xf8f5ef,0xe4e0d8,0xc9c5bd]);
 function add(geo,mat,bone,hex,reg){if(mat)geo.applyMatrix4(mat);const pa=geo.attributes.position,na=geo.attributes.normal,ua=geo.attributes.uv,r=REG(CELL[reg]||0),c=col(hex),tint=FEATH.has(hex);
  for(let k=0;k<pa.count;k++){const x=pa.getX(k),y=pa.getY(k),z=pa.getZ(k);P.push(x,y,z);N.push(na.getX(k),na.getY(k),na.getZ(k));U.push(r.x+(ua?ua.getX(k):.5)*r.w,1-(r.y+r.w)+(ua?ua.getY(k):.5)*r.w);Cc.push(c.r,c.g,c.b);
   B.push(typeof bone==='function'?bone(x,y,z):[bone,bone,0]);}
  const L=tint?IF:IP,n0=L.length;if(geo.index)for(let k=0;k<geo.index.count;k++)L.push(base+geo.index.getX(k));else for(let k=0;k<pa.count;k++)L.push(base+k);if(!fine)for(let k=n0;k<L.length;k++)IO.push(L[k]);base+=pa.count;geo.dispose();}
 const M4=(x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(sx,sy,sz));
 const BILL=0xec6e3c,LOWB=0xd25d36,W=0xf8f5ef,WG=0xe4e0d8,PRI=0xc9c5bd,OR=0xf08a2a,WEB=0xe2762a,CLAW=0x3b2e28,ss=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
 const up=new THREE.Vector3(0,1,0);
 const between=(a,b,r1,r2,seg=8,hs=1)=>{const d=new THREE.Vector3().subVectors(b,a),L=d.length(),g=new THREE.CylinderGeometry(r2,r1,L,seg,hs);g.applyMatrix4(new THREE.Matrix4().compose(a.clone().addScaledVector(d,.5),new THREE.Quaternion().setFromUnitVectors(up,d.normalize()),new THREE.Vector3(1,1,1)));return g;};
 const wedge=(len,w0,h0,w1,h1,droop,dy=0)=>{const g=new THREE.BoxGeometry(1,1,1,2,2,6),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getZ(i)+.5,w=w0+(w1-w0)*t,h=h0+(h1-h0)*t;p.setXYZ(i,p.getX(i)*w,p.getY(i)*h-droop*t*t-dy*t,t*len);}g.computeVertexNormals();return g;};
 // body: deep breast carried high, a slight paunch, a short up-tilted tail
 add(new THREE.SphereGeometry(.3,28,18),M4(0,.52,0,.82,.78,1.5,-.14),1,W,9);
 add(new THREE.SphereGeometry(.25,22,14),M4(0,.5,.2,.86,.98,1.05),1,W,9);
 add(new THREE.SphereGeometry(.22,20,12),M4(0,.38,-.04,.84,.72,1.3),1,W,9);
 add(new THREE.ConeGeometry(.13,.26,12),M4(0,.6,-.47,1,1,.55,-Math.PI/2+.62),12,W,9);
 // folded wings; the long grey primaries cross over the tail
 for(const [s,b,bt] of [[-1,5,13],[1,6,14]]){add(new THREE.SphereGeometry(.25,20,12),M4(.2*s,.6,-.06,.3,.56,1.5,.08),b,WG,9);
  add(new THREE.ConeGeometry(.065,.36,8),M4(.12*s,.64,-.5,.5,1,1,-Math.PI/2+.22,0,-s*.2),bt,PRI,9);}
 // the neck: one tube over three bones, thick where it meets the breast
 const prof=[new THREE.Vector2(0,-.02)];for(let i=0;i<=22;i++){const t=i/22;prof.push(new THREE.Vector2(.112-.05*Math.pow(t,.7),t*.64));}prof.push(new THREE.Vector2(0,.65));
 add(new THREE.LatheGeometry(prof,16),M4(0,.6,.3),(x,y)=>y<.91?[2,3,ss((y-.8)/.2)]:[3,4,ss((y-1.15)/.12)],W,10);
 // head: long and flat-topped; the forehead runs straight into the bill (a duck has a domed head and a step down to a flat bill)
 const hy=1.24,hz=.3;
 add(new THREE.SphereGeometry(.08,22,14),M4(0,hy+.022,hz,.82,.78,1.45),4,W,9);
 add(new THREE.SphereGeometry(.062,16,10),M4(0,hy+.006,hz+.07,.86,.82,1.15),4,W,9);
 add(wedge(.17,.058,.076,.03,.028,.004,.05),M4(0,hy+.002,hz+.1),4,BILL,8);
 fine=true;add(new THREE.SphereGeometry(.017,10,8),M4(0,hy-.044,hz+.268,1,.75,1.1),4,0xf3d6cb,8);
 for(const s of [-1,1]){add(new THREE.SphereGeometry(.007,8,6),M4(.017*s,hy+.014,hz+.175,.6,.8,1.6),4,0x5a2a22,8);
  add(wedge(.16,.03,.006,.016,.004,0,.035),M4(.016*s,hy-.03,hz+.1),4,0x5a3a33,8);}
 fine=false;add(wedge(.155,.05,.026,.024,.014,0,.02),M4(0,hy-.045,hz+.105),9,LOWB,8);fine=true;
 // pale blue eye in an orange ring
 for(const s of [-1,1]){const ex=.057*s,ey=hy+.032,ez=hz+.03;add(new THREE.SphereGeometry(.016,12,10),M4(ex,ey,ez,.55,1,1),4,0x9cc0e6,11);
  const ring=new THREE.TorusGeometry(.0165,.0042,6,16);ring.applyMatrix4(M4(ex+.002*s,ey,ez,1,1,1,0,Math.PI/2));add(ring,null,4,0xe9843a,11);
  add(new THREE.SphereGeometry(.0075,8,6),M4(ex+.006*s,ey,ez+.002),4,0x111316,11);add(new THREE.SphereGeometry(.003,6,4),M4(ex+.009*s,ey+.006,ez+.006),4,0xffffff,11);}
 fine=false;
 // legs: long, under the middle of the body; webbed feet built toe by toe
 for(const [s,lb,fb] of [[-1,7,10],[1,8,11]]){const fx=.105*s,fz=.06;
  add(between(new THREE.Vector3(fx,.4,.04),new THREE.Vector3(fx,.07,fz),.032,.026,10,10),null,lb,OR,8);
  add(new THREE.SphereGeometry(.032,10,8),M4(fx,.065,fz),fb,OR,8);
  const A=new THREE.Vector3(fx,.032,fz);
  const toes=[-.6,0,.6].map(a=>{const L=a?.19:.21,an=a+s*.05;return [Math.sin(an)*L,Math.cos(an)*L];});
  const sh=new THREE.Shape();sh.moveTo(Math.sin(-.75)*.035,Math.cos(-.75)*.035-.012);
  toes.forEach((t,i)=>{sh.lineTo(t[0]*.96,t[1]*.96);if(i<2){const n=toes[i+1],mx=(t[0]+n[0])/2*.74,mz=(t[1]+n[1])/2*.74;sh.quadraticCurveTo(mx,mz,n[0]*.96,n[1]*.96);}});
  sh.lineTo(Math.sin(.75)*.035,Math.cos(.75)*.035-.012);sh.lineTo(Math.sin(-.75)*.035,Math.cos(-.75)*.035-.012);
  const wg=new THREE.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:false,curveSegments:6});wg.applyMatrix4(M4(fx,.02,fz,1,1,1,Math.PI/2));add(wg,null,fb,WEB,8);
  for(const [tx,tz] of toes){const tip=new THREE.Vector3(fx+tx,.022,fz+tz),mid=A.clone().lerp(tip,.52);mid.y+=.006;
   add(between(A,mid,.022,.017),null,fb,OR,8);add(between(mid,tip,.017,.012),null,fb,OR,8);add(new THREE.SphereGeometry(.019,8,6),M4(mid.x,mid.y,mid.z),fb,OR,8);
   fine=true;const cd=tip.clone().sub(mid).normalize(),cl=new THREE.ConeGeometry(.011,.034,6);cl.applyMatrix4(new THREE.Matrix4().compose(tip.clone().addScaledVector(cd,.014),new THREE.Quaternion().setFromUnitVectors(up,cd.clone().setY(cd.y-.45).normalize()),new THREE.Vector3(1,1,1)));add(cl,null,fb,CLAW,8);fine=false;}
  const ht=new THREE.ConeGeometry(.013,.06,6);ht.applyMatrix4(M4(fx,.035,fz-.04,1,1,1,-Math.PI/2-.4));add(ht,null,fb,OR,8);}
 return {P,N,U,Cc,B,IF,IP,IO};}
/* fit it onto the Blender skeleton: scale down, then move each part so its joint lands on the matching bone */
function gooseFigure(orig){if(!GFIG.on||!orig.length)return;const sm=orig[0],sk=sm.skeleton,bi=n=>sk.bones.findIndex(b=>b.name===n);
 if(['Body','Neck','NeckUpper','Head','Jaw','WingL','WingR','WingTipL','WingTipR','Tail','LegL','LegR','ShinL','ShinR','FootL','FootR'].some(n=>bi(n)<0))return;
 // the bones' rest positions, in the goose group's space
 GZ.g.updateMatrixWorld(true);
 // bind space → sm local is bindMatrix⁻¹; sm local → world is matrixWorld; then world → goose group
 const bindToG=new THREE.Matrix4().copy(GZ.g.matrixWorld).invert().multiply(sm.matrixWorld).multiply(new THREE.Matrix4().copy(sm.bindMatrix).invert());
 const J=n=>{const m=new THREE.Matrix4().copy(sk.boneInverses[bi(n)]).invert();return new THREE.Vector3().setFromMatrixPosition(m).applyMatrix4(bindToG);};
 const SC=.78,V3=(x,y,z)=>new THREE.Vector3(x,y,z),off=(glb,demo)=>J(glb).sub(demo.clone().multiplyScalar(SC));
 const oBody=off('Body',V3(0,.5,0)),oN1=off('Neck',V3(0,.6,.3)),oN2=off('NeckUpper',V3(0,.91,.3)),oHead=off('Head',V3(0,1.24,.3)),oFL=off('FootL',V3(-.105,.065,.06)),oFR=off('FootR',V3(.105,.065,.06));
 const MAP={0:['Root',new THREE.Vector3()],1:['Body',oBody],2:['Neck',oN1],3:['NeckUpper',oN2],4:['Head',oHead],5:['WingL',oBody],6:['WingR',oBody],7:['LegL',oFL],8:['LegR',oFR],9:['Jaw',oHead],10:['FootL',oFL],11:['FootR',oFR],12:['Tail',oBody],13:['WingTipL',oBody],14:['WingTipR',oBody]};
 if(bi('Root')<0)MAP[0][0]='Body';
 const knee=(J('ShinL').y+J('LegL').y)/2,kneeS=(J('LegL').y-J('ShinL').y)*.6;
 const d=gooseFigGeo(),n=d.B.length,pos=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),o=new THREE.Vector3();
 for(let i=0;i<n;i++){const [b0,b1,w]=d.B[i];o.copy(MAP[b0][1]).multiplyScalar(1-w).addScaledVector(MAP[b1][1],w);
  const x=d.P[i*3]*SC+o.x,y=d.P[i*3+1]*SC+o.y,z=d.P[i*3+2]*SC+o.z;pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;
  if(b0===7||b0===8){const L=b0===7?'L':'R',t=Math.min(1,Math.max(0,(knee+kneeS/2-y)/kneeS)),ww=t*t*(3-2*t);si[i*4]=bi('Leg'+L);si[i*4+1]=bi('Shin'+L);sw[i*4]=1-ww;sw[i*4+1]=ww;}
  else{si[i*4]=bi(MAP[b0][0]);si[i*4+1]=bi(MAP[b1][0]);sw[i*4]=1-w;sw[i*4+1]=w;}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(d.N,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(d.U,2));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(d.Cc,3));geo.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
 // into the skinned mesh's own space, so it binds exactly like the Blender body did
 const gToLocal=new THREE.Matrix4().copy(sm.matrixWorld).invert().multiply(GZ.g.matrixWorld);geo.applyMatrix4(gToLocal);
 const part=idx=>{const g=new THREE.BufferGeometry();for(const k of ['position','normal','uv','color','skinIndex','skinWeight'])g.setAttribute(k,geo.attributes[k]);g.setIndex(idx);g.computeBoundingSphere();return g;};
 const fM=new THREE.MeshStandardMaterial({map:GFIG.atlas,vertexColors:true,roughness:.85,skinning:true}),pM=new THREE.MeshStandardMaterial({map:GFIG.atlas,vertexColors:true,roughness:.5,skinning:true});
 const mk=(g,mat)=>{const m=new THREE.SkinnedMesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;sm.parent.add(m);m.position.copy(sm.position);m.quaternion.copy(sm.quaternion);m.scale.copy(sm.scale);m.bind(sk,sm.bindMatrix);return m;};
 const mf=mk(part(d.IF),fM),mp=mk(part(d.IP),pM);
 // the ink: an inside-out copy pushed out along the normals (object space here is scaled, so the push is divided back out)
 const ws=new THREE.Vector3().setFromMatrixScale(sm.matrixWorld).x||1;
 const oM=new THREE.MeshBasicMaterial({color:0x1d1916,side:THREE.BackSide,skinning:true,fog:true});oM.visible=!!S.cel;
 oM.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nfloat oDist=-(modelViewMatrix*vec4(transformed,1.)).z;transformed+=normal*clamp(oDist*.0018,.006,.04)/${ws.toFixed(4)};`);};
 const ol=new THREE.SkinnedMesh(part(d.IO),oM);ol.castShadow=ol.receiveShadow=false;ol.frustumCulled=false;ol.userData.noRefl=true;mf.add(ol);ol.bind(sk,mf.bindMatrix);GFIG.outM=oM;
 for(const m of orig)if(m.parent)m.parent.remove(m);
 GFIG.mf=mf;GFIG.mp=mp;GLB.feather=[fM];GLB.base=[new THREE.Color(1,1,1)];}

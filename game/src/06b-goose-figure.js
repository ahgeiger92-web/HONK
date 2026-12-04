/* =====================================================================
   THE GOOSE'S BODY, take three · modelled on a white Embden goose.
   A deep, heavy breast carried high, a paunch that hangs between the
   legs, a thick neck that grows out of the chest in one smooth S, a
   small rounded head and a deep orange wedge of a bill with a pale nail.
   Built directly around the Blender skeleton's joints (bind pose, goose
   space) and skinned by position, so nothing is offset from its bone
   and the neck can't kink off the body. The wings are separate: a real
   rig of shoulder, arm and hand with every flight feather its own
   piece, so they can fold flat along the back or flare out wide.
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

/* skinned body: everything but the wings. Positions are in goose space at bind pose; weights come from where each vertex is */
function gooseFigGeo(J){const P=[],N=[],U=[],Cc=[],B=[],IF=[],IP=[],IO=[];let base=0,fine=false;
 const REG=i=>({x:(i%2)*.5+.01,y:Math.floor(i/2)*.5+.01,w:.48});const CELL={8:0,9:1,10:2,11:3};
 const FEATH=new Set([0xf8f5ef,0xeeebe5]);const ss=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
 const v3=(x,y,z)=>new THREE.Vector3(x,y,z),up=v3(0,1,0);
 const nk=J('Neck'),nu=J('NeckUpper'),hd=J('Head'),tl=J('Tail'),bd=J('Body');
 // body weights: Body, with the rump and tail blending into Tail
 const wBody=(x,y,z)=>{const t=ss((tl.z+.13-z)/.16);return t>0?['Body','Tail',t]:['Body','Body',0];};
 function add(geo,mat,wfn,hex,reg){if(mat)geo.applyMatrix4(mat);const pa=geo.attributes.position,na=geo.attributes.normal,ua=geo.attributes.uv,r=REG(CELL[reg]||0),c=col(hex),tint=FEATH.has(hex);
  for(let k=0;k<pa.count;k++){const x=pa.getX(k),y=pa.getY(k),z=pa.getZ(k);P.push(x,y,z);N.push(na.getX(k),na.getY(k),na.getZ(k));U.push(r.x+(ua?ua.getX(k):.5)*r.w,1-(r.y+r.w)+(ua?ua.getY(k):.5)*r.w);Cc.push(c.r,c.g,c.b);
   B.push(typeof wfn==='function'?wfn(x,y,z):[wfn,wfn,0]);}
  const L=tint?IF:IP,n0=L.length;if(geo.index)for(let k=0;k<geo.index.count;k++)L.push(base+geo.index.getX(k));else for(let k=0;k<pa.count;k++)L.push(base+k);if(!fine)for(let k=n0;k<L.length;k++)IO.push(L[k]);base+=pa.count;geo.dispose();}
 const M4=(x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>new THREE.Matrix4().compose(v3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),v3(sx,sy,sz));
 const BILL=0xf2762a,LOWB=0xe0652a,NAIL=0xf6c9a8,W=0xf8f5ef,W2=0xeeebe5,OR=0xf27a2e,WEB=0xe86a26,CLAW=0x5a3a2a;
 const between=(a,b,r1,r2,seg=10,hs=1)=>{const d=new THREE.Vector3().subVectors(b,a),L=d.length(),g=new THREE.CylinderGeometry(r2,r1,L,seg,hs);g.applyMatrix4(new THREE.Matrix4().compose(a.clone().addScaledVector(d,.5),new THREE.Quaternion().setFromUnitVectors(up,d.normalize()),v3(1,1,1)));return g;};
 const wedge=(len,w0,h0,w1,h1,droop,dy=0)=>{const g=new THREE.BoxGeometry(1,1,1,3,3,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getZ(i)+.5,w=w0+(w1-w0)*t,h=h0+(h1-h0)*t;const x=p.getX(i),y=p.getY(i);
   // round the section so it reads as a bill, not a box
   const rx=x*w*(1-.25*Math.abs(y*2)),ry=y*h*(1-.15*Math.abs(x*2));p.setXYZ(i,rx,ry-droop*t*t-dy*t,t*len);}g.computeVertexNormals();return g;};
 // --- body. Centre a little behind the Body joint; the whole thing pitched nose-up like a goose standing tall
 const by=bd.y+.03,bz=bd.z-.06;
 add(new THREE.SphereGeometry(1,30,20),M4(0,by,bz,.175,.165,.33,-.2),wBody,W,9);
 // the breast: deep and forward, the widest part of the bird
 add(new THREE.SphereGeometry(1,26,18),M4(0,by+.015,bz+.17,.165,.175,.17,-.15),wBody,W,9);
 // the paunch that hangs low between the legs
 add(new THREE.SphereGeometry(1,22,14),M4(0,by-.1,bz+.03,.148,.1,.22,-.05),wBody,W,9);
 // the rump and the short upturned tail
 add(new THREE.SphereGeometry(1,20,14),M4(0,by+.045,bz-.22,.13,.11,.15,-.35),wBody,W,9);
 add(new THREE.SphereGeometry(1,16,10),M4(0,by+.1,bz-.36,.095,.04,.11,-.55),wBody,W2,9);
 add(new THREE.SphereGeometry(1,14,8),M4(0,by+.11,bz-.43,.075,.028,.12,-.45),wBody,W2,9);
 // --- the neck: one tube along a smooth S through the neck joints, thick where it leaves the chest
 const pts=[v3(0,by+.02,bz+.2),v3(0,(by+nk.y)/2+.04,nk.z+.0),v3(0,nk.y+.08,nk.z+.02),v3(0,(nk.y+nu.y)/2+.04,(nk.z+nu.z)/2-.025),v3(0,nu.y+.01,nu.z-.01),v3(0,(nu.y+hd.y)/2,(nu.z+hd.z)/2+.005),v3(0,hd.y-.01,hd.z+.0)];
 const rad=[.125,.1,.083,.068,.06,.056,.055];const curve=new THREE.CatmullRomCurve3(pts,false,'centripetal');
 GFIG.neck={curve,rad};const anchorsU=[[0,'Body'],[.3,'Neck'],[.66,'NeckUpper'],[1,'Head']];
 const wNeck=u=>{for(let k=0;k<anchorsU.length-1;k++){const [a,na]=anchorsU[k],[b,nb]=anchorsU[k+1];if(u<=b)return [na,nb,ss((u-a)/(b-a))];}return ['Head','Head',0];};
 {const RS=44,SD=18,pos=[],uv=[],idx=[],wts=[];const fr=curve.computeFrenetFrames(RS,false);
  for(let i=0;i<=RS;i++){const u=i/RS,c=curve.getPointAt(u),f=u*(rad.length-1),k=Math.min(rad.length-2,Math.floor(f)),r=rad[k]+(rad[k+1]-rad[k])*ss(f-k);
   // keep the tube's sides facing left and right so the seam sits at the back of the neck
   const T=curve.getTangentAt(u),Sd=v3(1,0,0),Nn=new THREE.Vector3().crossVectors(T,Sd).normalize();
   for(let j=0;j<=SD;j++){const a=j/SD*Math.PI*2,ca=Math.cos(a),sa=Math.sin(a);const sx=r*.88,sy=r*1.06;pos.push(c.x+Sd.x*ca*sx+Nn.x*sa*sy,c.y+Sd.y*ca*sx+Nn.y*sa*sy,c.z+Sd.z*ca*sx+Nn.z*sa*sy);uv.push(j/SD,u);wts.push(wNeck(u));}}
  for(let i=0;i<RS;i++)for(let j=0;j<SD;j++){const a=i*(SD+1)+j,b=a+SD+1;idx.push(a,a+1,b,b,a+1,b+1);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  let wi=0;add(g,null,()=>wts[wi++],W,10);}
 // --- head: small and round, forehead sloping into the bill
 const hc=v3(0,hd.y+.02,hd.z+.03);
 add(new THREE.SphereGeometry(1,24,16),M4(hc.x,hc.y,hc.z,.058,.064,.082),'Head',W,9);
 add(new THREE.SphereGeometry(1,18,12),M4(0,hc.y-.012,hc.z+.045,.05,.05,.06),'Head',W,9);
 // the bill: deep at the base, a gentle droop, a pale nail at the tip
 const bz0=hc.z+.075,byy=hc.y-.012;
 add(wedge(.115,.058,.052,.03,.022,.006,.018),M4(0,byy+.004,bz0),'Head',BILL,8);
 fine=true;add(new THREE.SphereGeometry(1,10,8),M4(0,byy-.014,bz0+.112,.017,.011,.016),'Head',NAIL,8);
 for(const s of [-1,1])add(new THREE.SphereGeometry(1,8,6),M4(.013*s,byy+.012,bz0+.045,.004,.006,.011),'Head',0x6a2a1e,8);
 fine=false;add(wedge(.1,.048,.02,.026,.012,0,.012),M4(0,byy-.022,bz0+.004),'Jaw',LOWB,8);
 fine=true;add(new THREE.BoxGeometry(.05,.004,.1),M4(0,byy-.011,bz0+.05),'Head',0x8a3a22,8);// the dark line where the halves meet
 // eyes: blue, ringed orange, set high and forward
 for(const s of [-1,1]){const ex=.047*s,ey=hc.y+.016,ez=hc.z+.028;add(new THREE.SphereGeometry(.0145,12,10),M4(ex,ey,ez,.6,1,1),'Head',0x8db4e0,11);
  const ring=new THREE.TorusGeometry(.0152,.004,6,16);ring.applyMatrix4(M4(ex+.002*s,ey,ez,1,1,1,0,Math.PI/2));add(ring,null,'Head',0xf08a3a,11);
  add(new THREE.SphereGeometry(.0068,8,6),M4(ex+.0055*s,ey,ez+.002),'Head',0x111316,11);add(new THREE.SphereGeometry(.0026,6,4),M4(ex+.0085*s,ey+.005,ez+.006),'Head',0xffffff,11);}
 fine=false;
 // --- legs: sturdy orange shanks out of the belly feathers; big webbed feet
 for(const s of [-1,1]){const L=s<0?'L':'R',lg=J('Leg'+L),sh=J('Shin'+L),ft=J('Foot'+L);const fx=lg.x,fz=ft.z;
  const knee=(lg.y+sh.y)/2,kS=(lg.y-sh.y)*.7;const wLeg=(x,y)=>{const t=ss((knee+kS/2-y)/kS);return ['Leg'+L,'Shin'+L,t];};
  add(between(v3(fx,lg.y+.02,lg.z),v3(fx,ft.y+.03,fz),.034,.027,10,10),null,wLeg,OR,8);
  add(new THREE.SphereGeometry(.033,10,8),M4(fx,ft.y+.025,fz),'Foot'+L,OR,8);
  const A=v3(fx,.03,fz);const toes=[-.62,0,.62].map(a=>{const Ln=a?.2:.22,an=a+s*.06;return [Math.sin(an)*Ln,Math.cos(an)*Ln];});
  const shp=new THREE.Shape();shp.moveTo(Math.sin(-.75)*.04,Math.cos(-.75)*.04-.014);
  toes.forEach((t,i)=>{shp.lineTo(t[0]*.96,t[1]*.96);if(i<2){const n=toes[i+1],mx=(t[0]+n[0])/2*.72,mz=(t[1]+n[1])/2*.72;shp.quadraticCurveTo(mx,mz,n[0]*.96,n[1]*.96);}});
  shp.lineTo(Math.sin(.75)*.04,Math.cos(.75)*.04-.014);shp.lineTo(Math.sin(-.75)*.04,Math.cos(-.75)*.04-.014);
  const wg=new THREE.ExtrudeGeometry(shp,{depth:.013,bevelEnabled:false,curveSegments:6});wg.applyMatrix4(M4(fx,.017,fz,1,1,1,Math.PI/2));add(wg,null,'Foot'+L,WEB,8);
  for(const [tx,tz] of toes){const tip=v3(fx+tx,.02,fz+tz),mid=A.clone().lerp(tip,.5);mid.y+=.007;
   add(between(A,mid,.024,.018),null,'Foot'+L,OR,8);add(between(mid,tip,.018,.013),null,'Foot'+L,OR,8);add(new THREE.SphereGeometry(.02,8,6),M4(mid.x,mid.y,mid.z),'Foot'+L,OR,8);
   fine=true;const cd=tip.clone().sub(mid).normalize(),cl=new THREE.ConeGeometry(.012,.036,6);cl.applyMatrix4(new THREE.Matrix4().compose(tip.clone().addScaledVector(cd,.015),new THREE.Quaternion().setFromUnitVectors(up,cd.clone().setY(cd.y-.45).normalize()),v3(1,1,1)));add(cl,null,'Foot'+L,CLAW,8);fine=false;}
  const ht=new THREE.ConeGeometry(.014,.06,6);ht.applyMatrix4(M4(fx,.034,fz-.045,1,1,1,-Math.PI/2-.4));add(ht,null,'Foot'+L,OR,8);}
 return {P,N,U,Cc,B,IF,IP,IO};}
/* a flight feather: white vane, a pale rachis, soft grey edge, a few barb lines */
GFIG.featherTex=(kind)=>ctex(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);const pr=kind==='p';g.beginPath();g.moveTo(2,h/2);
 if(pr){g.quadraticCurveTo(w*.3,4,w*.7,8);g.quadraticCurveTo(w*.97,12,w-2,h/2-2);g.quadraticCurveTo(w*.9,h-16,w*.6,h-14);g.quadraticCurveTo(w*.3,h-6,2,h/2);}
 else{g.quadraticCurveTo(w*.15,3,w*.6,3);g.quadraticCurveTo(w-2,4,w-2,h/2);g.quadraticCurveTo(w-2,h-4,w*.6,h-3);g.quadraticCurveTo(w*.15,h-3,2,h/2);}
 g.closePath();const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#ffffff');gr.addColorStop(.5,'#f6f4ef');gr.addColorStop(1,'#e6e2da');g.fillStyle=gr;g.fill();
 g.save();g.clip();g.strokeStyle='rgba(150,140,128,.22)';g.lineWidth=1;for(let x=10;x<w;x+=9){g.beginPath();g.moveTo(x,h/2);g.lineTo(x+14,3);g.moveTo(x,h/2);g.lineTo(x+14,h-3);g.stroke();}g.restore();
 g.strokeStyle='rgba(150,142,132,.55)';g.lineWidth=1.5;g.stroke();g.strokeStyle='rgba(225,220,210,1)';g.lineWidth=2.5;g.beginPath();g.moveTo(0,h/2);g.lineTo(w*.92,h/2-1);g.stroke();},false);
/* the wings: shoulder → arm → hand, built in "spread" layout (span along +x, leading edge +z, top +y). Folding and flaring is done by gooseWingPose. */
function gooseWings(anchor,J){const W={sides:[]};const fT=GFIG.featherTex('p'),sT=GFIG.featherTex('s');
 const mk=(t)=>new THREE.MeshStandardMaterial({map:t,color:0xffffff,roughness:.9,side:THREE.DoubleSide,alphaTest:.45,transparent:false,emissive:0x3a3a3a,emissiveMap:t});
 const pM=mk(fT),sM=mk(sT),cM=new THREE.MeshStandardMaterial({map:GFIG.atlas,color:0xffffff,roughness:.85});W.mats=[pM,sM,cM];
 const plane=new THREE.PlaneGeometry(1,1);plane.translate(.5,0,0);plane.rotateX(-Math.PI/2);// base at the origin, pointing +x, lying flat
 const body=J('Body'),nk=J('Neck');
 for(const s of [-1,1]){const S={s,feathers:[]};const mir=new THREE.Group();mir.scale.x=s;anchor.add(mir);const sh=new THREE.Group();sh.position.set(.15,body.y+.16,nk.z-.09);S.sh0=sh.position.clone();mir.add(sh);S.sh=sh;
  const arm=new THREE.Group();sh.add(arm);S.arm=arm;const hand=new THREE.Group();hand.position.x=.2;arm.add(hand);S.hand=hand;
  // the fleshy leading edge and the covert blanket over arm and hand
  const ce=new THREE.Mesh(new THREE.SphereGeometry(1,18,10),cM);ce.position.set(.1,.0,.005);ce.scale.set(.12,.024,.06);arm.add(ce);
  const ch=new THREE.Mesh(new THREE.SphereGeometry(1,14,8),cM);ch.position.set(.06,0,-.0);ch.scale.set(.085,.018,.04);hand.add(ch);
  const feather=(par,x,z,len,wid,ang,mat,y,group)=>{const piv=new THREE.Group();piv.position.set(x,y,z);par.add(piv);const m=new THREE.Mesh(plane,mat);m.scale.set(len,1,wid);m.castShadow=true;piv.add(m);const f={piv,ang,group,i:S.feathers.length,y};S.feathers.push(f);return f;};
  // primaries: ten, fanned from the hand like fingers; the longest are the middle ones
  for(let i=0;i<10;i++){const t=i/9;const len=.27+.07*Math.sin(t*Math.PI*.9)-.02*t;feather(hand,.015+t*.12,-.012+t*.004,len,.05-.01*t,{fold:-.02-.012*(9-i),open:-1.05+1.15*t},pM,.004+.0016*i,'p');}
  // secondaries along the arm's trailing edge, pointing back
  for(let i=0;i<11;i++){const t=i/10;feather(arm,.012+t*.19,-.025,.2-.03*t,.058,{fold:-.32-.05*t,open:-1.62+.12*t},sM,.002+.0012*i,'s');}
  // three tertials by the body, and two rows of coverts over the bases
  for(let i=0;i<3;i++)feather(arm,-.01+i*.012,-.02,.19-.02*i,.06,{fold:-.22-.05*i,open:-2.05+.12*i},sM,.0015*i,'t');
  for(let r=0;r<2;r++)for(let i=0;i<9;i++){const t=i/8;feather(r?hand:arm,r?.01+t*.12:.02+t*.18,r?-.03:-.035,r?.11:.1-.01*r,.05,{fold:-.4,open:-1.5+(r?.5*t:.15*t)},sM,.03+.002*i+.006*r,'c');}
  W.sides.push(S);}
 return W;}
/* folded ↔ open. k: 0 folded, 1 open. raise: wing angle above level (radians). fan: feather splay 0..1. bend: hand bend at the wrist */
function gooseWingPose(W,k,raise,fan,bend,sweep,twist){if(!W)return;const qF=GFIG.qFold||(GFIG.qFold=(()=>{const X=new THREE.Vector3(0,-.18,-1).normalize(),Y=new THREE.Vector3(1,.55,0).normalize(),Z=new THREE.Vector3().crossVectors(X,Y).normalize();Y.crossVectors(Z,X).normalize();return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X,Y,Z));})());
 const qO=new THREE.Quaternion().setFromEuler(new THREE.Euler(twist||0,sweep||0,raise,'YZX'));
 for(const S of W.sides){S.sh.quaternion.copy(qF).slerp(qO,k);S.sh.position.copy(S.sh0);S.sh.position.x+=.012*(1-k);S.sh.position.y+=.012*(1-k);S.hand.rotation.set(0,(1-k)*.15,bend*k);
  for(const f of S.feathers){const a=f.ang.fold+(f.ang.open-f.ang.fold)*Math.min(1,k*fan);f.piv.rotation.y=-a;f.piv.position.y=f.y*(1-k*.6)+(1-k)*.006*(f.group==='p'?2:1);}}}
/* fit it onto the Blender skeleton: build in goose space from the bind-pose joints, then bind */
function gooseFigure(orig){if(!GFIG.on||!orig.length)return;const sm=orig[0],sk=sm.skeleton,bi=n=>sk.bones.findIndex(b=>b.name===n);
 if(['Body','Neck','NeckUpper','Head','Jaw','Tail','LegL','LegR','ShinL','ShinR','FootL','FootR'].some(n=>bi(n)<0))return;
 GZ.g.updateMatrixWorld(true);
 const bindToG=new THREE.Matrix4().copy(GZ.g.matrixWorld).invert().multiply(sm.matrixWorld).multiply(new THREE.Matrix4().copy(sm.bindMatrix).invert());
 const JM=n=>new THREE.Matrix4().multiplyMatrices(bindToG,new THREE.Matrix4().copy(sk.boneInverses[bi(n)]).invert());
 const J=n=>new THREE.Vector3().setFromMatrixPosition(JM(n));
 const d=gooseFigGeo(J),n=d.B.length,pos=new Float32Array(d.P),si=new Uint16Array(n*4),sw=new Float32Array(n*4);
 for(let i=0;i<n;i++){const [b0,b1,w]=d.B[i];si[i*4]=bi(b0);si[i*4+1]=bi(b1);sw[i*4]=1-w;sw[i*4+1]=w;}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(d.N,3));geo.setAttribute('uv',new THREE.Float32BufferAttribute(d.U,2));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(d.Cc,3));geo.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));
 const gToLocal=new THREE.Matrix4().copy(sm.matrixWorld).invert().multiply(GZ.g.matrixWorld);geo.applyMatrix4(gToLocal);
 const part=idx=>{const g=new THREE.BufferGeometry();for(const k of ['position','normal','uv','color','skinIndex','skinWeight'])g.setAttribute(k,geo.attributes[k]);g.setIndex(idx);g.computeBoundingSphere();return g;};
 const fM=new THREE.MeshStandardMaterial({map:GFIG.atlas,vertexColors:true,roughness:.85,skinning:true}),pM=new THREE.MeshStandardMaterial({map:GFIG.atlas,vertexColors:true,roughness:.5,skinning:true});
 const mk=(g,mat)=>{const m=new THREE.SkinnedMesh(g,mat);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;sm.parent.add(m);m.position.copy(sm.position);m.quaternion.copy(sm.quaternion);m.scale.copy(sm.scale);m.bind(sk,sm.bindMatrix);return m;};
 const mf=mk(part(d.IF),fM),mp=mk(part(d.IP),pM);
 const ws=new THREE.Vector3().setFromMatrixScale(sm.matrixWorld).x||1;
 const oM=new THREE.MeshBasicMaterial({color:0x1d1916,side:THREE.BackSide,skinning:true,fog:true});oM.visible=!!S.cel;
 oM.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\nfloat oDist=-(modelViewMatrix*vec4(transformed,1.)).z;transformed+=normal*clamp(oDist*.0018,.006,.04)/${ws.toFixed(4)};`);};
 const ol=new THREE.SkinnedMesh(part(d.IO),oM);ol.castShadow=ol.receiveShadow=false;ol.frustumCulled=false;ol.userData.noRefl=true;mf.add(ol);ol.bind(sk,mf.bindMatrix);GFIG.outM=oM;
 for(const m of orig)if(m.parent)m.parent.remove(m);
 // wings ride on the Body bone; an anchor undoes the bone's bind transform so they can be placed in goose space
 const bodyB=sk.bones[bi('Body')],anc=new THREE.Object3D();anc.matrixAutoUpdate=false;anc.matrix.copy(JM('Body')).invert();bodyB.add(anc);
 GFIG.wings=gooseWings(anc,J);gooseWingPose(GFIG.wings,0,0,0,0,0);GFIG.J=J;GFIG.JM=JM;
 GFIG.mf=mf;GFIG.mp=mp;GLB.feather=[fM,...GFIG.wings.mats];GLB.base=GLB.feather.map(()=>new THREE.Color(1,1,1));}

/* neckwear rides the new neck: an anchor at the base of the neck, its y along the neck, sized to it */
{const _w=glbWear;glbWear=function(bones){_w.apply(this,arguments);try{if(!GFIG.neck||!GFIG.JM||!bones.Neck)return;const {curve,rad}=GFIG.neck,u=.3,p=curve.getPointAt(u),t=curve.getTangentAt(u),r=rad[1]+(rad[2]-rad[1])*.2;
 const a=new THREE.Object3D();a.matrixAutoUpdate=false;a.matrix.copy(GFIG.JM('Neck')).invert().multiply(new THREE.Matrix4().compose(p,new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),t),new THREE.Vector3(1,1,1)));bones.Neck.add(a);
 const old=GLB.neckA;GLB.neckA=a;const Z={bowtie:r+.008,bandana:r*.55};
 if(old)for(const c of [...old.children]){a.add(c);c.position.set(0,0,Z[Object.keys(GZ.acc).find(k=>GZ.acc[k]===c)]||0);c.scale.setScalar(r/.09);}}catch(e){console.error('neckwear',e);}};}

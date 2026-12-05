/* =====================================================================
   FIGURINE PEOPLE + CEL SHADING
   Cel: three's standard lighting is patched once, so every material in town gets hard bands of light and crisp-edged
   shadows. No material is swapped. Settings → Cel shading turns it off (each material's program cache key includes the flag).
   Figurines: each procedural person's body is ONE smooth skinned mesh, bound to the same joint groups makeHuman always
   had (root, hips, knees, shoulders, elbows, hands, head), so animation, ragdolls and held props work unchanged.
   Limbs are one continuous skin shared across knee and elbow, so joints bend instead of hinging. Faces, fabric,
   denim and hair strands are painted into one shared 1024² sheet. Small accessories (glasses, ties, badges, vests…)
   are still built by makeHuman and merged per joint as before.
   ===================================================================== */
if(S.cel===undefined)S.cel=true;
const CELSRC={p:THREE.ShaderChunk.lights_physical_pars_fragment,b:THREE.ShaderChunk.lights_fragment_begin,e:THREE.ShaderChunk.lights_fragment_end};
function celChunks(on){const C=THREE.ShaderChunk;
 C.lights_physical_pars_fragment=on?CELSRC.p.replace(/(float dotNL = saturate\( dot\( geometry\.normal, directLight\.direction \) \);)/,'$1\n\tdotNL = .5*smoothstep(.04,.1,dotNL)+.5*smoothstep(.38,.45,dotNL);'):CELSRC.p;
 C.lights_fragment_begin=on?CELSRC.b.replace('? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;',
  '? smoothstep(.4,.6,getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )) : 1.0;'):CELSRC.b;
 // the sky's soft all-round fill and glossy reflections would wash the bands out: keep about half the fill, flatten the gloss
 C.lights_fragment_end=on?CELSRC.e+'\nreflectedLight.indirectDiffuse*=.52;reflectedLight.indirectSpecular*=.25;reflectedLight.directSpecular*=.3;':CELSRC.e;}
celChunks(S.cel);
{const _k=THREE.Material.prototype.customProgramCacheKey;THREE.Material.prototype.customProgramCacheKey=function(){return _k.call(this)+(S.cel?'|cel':'');};}

const FIG={on:!/[?&]oldpeople/.test(location.search),ow:.013,shirtCells:new Map(),nextShirt:11};
/* ---------- the shared paint sheet: 4×4 cells, mostly greyscale so each vertex's colour tints it ---------- */
FIG.cv=document.createElement('canvas');FIG.cv.width=FIG.cv.height=1024;
{const g=FIG.cv.getContext('2d'),C=256;let sd=91;const rn=()=>(sd=sd*16807%2147483647)/2147483647,rr=(a,b)=>a+rn()*(b-a);
 const cell=(i,f)=>{const x=(i%4)*C,y=Math.floor(i/4)*C;g.save();g.translate(x,y);g.beginPath();g.rect(0,0,C,C);g.clip();f(g);g.restore();};
 const noise=(c,a,b,n)=>{for(let k=0;k<n;k++){const v=Math.floor(rr(a,b));c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(rn()*C,rn()*C,rr(1,3),rr(1,3));}};
 const shade=(c,t,b)=>{const gr=c.createLinearGradient(0,0,0,C);gr.addColorStop(0,t);gr.addColorStop(1,b);c.fillStyle=gr;c.fillRect(0,0,C,C);};
 FIG.cell=cell;
 cell(0,c=>{shade(c,'#fff','#f1ede8');noise(c,236,252,900);});
 // faces, painted where the head sphere's front is (u = .25 → x 64). Eyes at y≈118, brows ≈100, mouth ≈160.
 const face=kind=>c=>{shade(c,'#fff','#f4efe9');noise(c,238,252,700);const cx=64,ey=118;c.save();c.translate(cx,132);c.scale(1.3,1.3);c.translate(-cx,-132);
  c.fillStyle='rgba(235,140,140,.33)';for(const s of [-1,1]){c.beginPath();c.ellipse(cx+s*25,142,9,5,0,0,7);c.fill();}
  c.lineCap='round';c.strokeStyle='#2e2622';
  const eye=(s,rx,ry,lid)=>{c.fillStyle='#fbfbfb';c.beginPath();c.ellipse(cx+s*15,ey,rx+2,ry+2,0,0,7);c.fill();c.fillStyle='#2a2320';c.beginPath();c.ellipse(cx+s*15,ey+1,rx*.6,ry*.75,0,0,7);c.fill();c.fillStyle='#fff';c.fillRect(cx+s*15+1,ey-2,2,2);
   if(lid){c.fillStyle='#efe6df';c.fillRect(cx+s*15-rx-3,ey-ry-3,2*rx+6,ry*lid+2);c.lineWidth=2;c.beginPath();c.moveTo(cx+s*15-rx-2,ey-ry-1+ry*lid);c.lineTo(cx+s*15+rx+2,ey-ry-1+ry*lid);c.stroke();}};
  const brow=(s,y0,y1,w=3)=>{c.lineWidth=w;c.beginPath();c.moveTo(cx+s*7,y0);c.lineTo(cx+s*23,y1);c.stroke();};
  if(kind==='grump'){eye(-1,5,5,.9);eye(1,5,5,.9);brow(-1,101,97,3.4);brow(1,101,97,3.4);c.lineWidth=2.6;c.beginPath();c.arc(cx,168,9,Math.PI*1.15,Math.PI*1.85);c.stroke();}
  if(kind==='grump2'){eye(-1,4,5,.7);eye(1,4,5,.7);brow(-1,99,101,4);brow(1,99,101,4);c.lineWidth=2.6;c.beginPath();c.moveTo(cx-9,161);c.lineTo(cx+9,162);c.stroke();}
  if(kind==='neutral'){eye(-1,5,5,.4);eye(1,5,5,.4);brow(-1,99,98,2.6);brow(1,99,98,2.6);c.lineWidth=2.4;c.beginPath();c.moveTo(cx-8,160);c.lineTo(cx+8,160);c.stroke();}
  if(kind==='smile'){eye(-1,5,4);eye(1,5,4);brow(-1,98,95,2.6);brow(1,98,95,2.6);c.lineWidth=2.6;c.beginPath();c.arc(cx,152,10,Math.PI*.18,Math.PI*.82);c.stroke();}
  if(kind==='alarm'){eye(-1,6,7);eye(1,6,7);c.lineWidth=3;for(const s of [-1,1]){c.beginPath();c.arc(cx+s*15,ey-7,9,Math.PI*1.15,Math.PI*1.85);c.stroke();}c.fillStyle='#4a2a26';c.beginPath();c.ellipse(cx,162,6,8,0,0,7);c.fill();}c.restore();};
 cell(1,face('grump'));cell(2,face('grump2'));cell(3,face('neutral'));cell(4,face('smile'));cell(5,face('alarm'));
 cell(6,c=>{shade(c,'#e6e2dc','#fbfbfa');noise(c,215,250,2600);c.strokeStyle='rgba(120,110,100,.25)';c.lineWidth=2;
  for(let k=0;k<9;k++){const x=rr(0,C);c.beginPath();c.moveTo(x,rr(150,200));c.quadraticCurveTo(x+rr(-20,20),rr(200,230),x+rr(-10,10),C);c.stroke();}
  c.fillStyle='rgba(90,80,70,.3)';c.fillRect(0,C-12,C,12);});
 cell(7,c=>{shade(c,'#ebe8e4','#dcd8d2');for(let k=0;k<1400;k++){const v=Math.floor(rr(200,245));c.fillStyle=`rgb(${v},${v},${v})`;c.fillRect(rn()*C,rn()*C,1,rr(3,9));}c.fillStyle='rgba(70,60,55,.3)';c.fillRect(C*.5-1,0,2,C);});
 cell(8,c=>{shade(c,'#f6f6f6','#bdbab5');c.lineWidth=1.6;for(let k=0;k<260;k++){const x=rr(0,C),v=Math.floor(rr(120,215));c.strokeStyle=`rgb(${v},${v},${v})`;c.beginPath();c.moveTo(x,rr(-10,40));c.quadraticCurveTo(x+rr(-14,14),rr(80,150),x+rr(-8,8),rr(170,C));c.stroke();}});
 cell(9,c=>{shade(c,'#fafafa','#e2e2e2');noise(c,225,250,600);});
 cell(10,c=>{shade(c,'#fff','#ecebe8');noise(c,232,252,600);});}
FIG.tex=new THREE.CanvasTexture(FIG.cv);FIG.tex.encoding=THREE.sRGBEncoding;FIG.tex.anisotropy=4;
FIG.reg=i=>({x:(i%4)*.25+.006,y:Math.floor(i/4)*.25+.006,w:.238});
// patterned shirts (plaid, florals, the T-Bone tank) get their own cell, drawn from their texture
function figShirtCell(tex){if(FIG.shirtCells.has(tex))return FIG.shirtCells.get(tex);if(FIG.nextShirt>15||!tex.image)return -1;const i=FIG.nextShirt++;
 FIG.cell(i,c=>{const im=tex.image;for(let x=0;x<256;x+=im.width)for(let y=0;y<256;y+=im.height)c.drawImage(im,x,y);});FIG.tex.needsUpdate=true;FIG.shirtCells.set(tex,i);return i;}
FIG.mat=new THREE.MeshStandardMaterial({map:FIG.tex,vertexColors:true,roughness:.75,metalness:0,skinning:true});
FIG.outM=new THREE.MeshBasicMaterial({color:0x1d1916,side:THREE.BackSide,skinning:true,fog:true});FIG.outM.visible=S.cel;
// the ink line keeps roughly the same width on screen: thicker the further away a person is
FIG.outM.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloat oDist=-(modelViewMatrix*vec4(transformed,1.)).z;transformed+=normal*clamp(oDist*.0026,.011,.06);');};
FIG.faceCells={grump:[1,2],neutral:[3,3],smile:[4,4],alarm:[5,5]};

/* builds the body geometry in the rig's own rest space (the group g, before its scale) */
function figBuild(o,R){const P=[],N=[],U=[],Cc=[],SI=[],SW=[],I=[],IO=[];let base=0,fine=false;const T=THREE,_v=new T.Vector3(),_n=new T.Vector3(),_c=new T.Color(),_m3=new T.Matrix3();
 let faceStart=-1,faceCount=0,faceUV=null;
 function add(geo,mat,bone,hex,reg,opt={}){if(geo.index&&opt.dbl){}if(mat)geo.applyMatrix4(mat);const pa=geo.attributes.position,na=geo.attributes.normal,ua=geo.attributes.uv,r=FIG.reg(reg);_c.set(hex).convertSRGBToLinear();
  if(opt.face){faceStart=base;faceCount=pa.count;faceUV=new Float32Array(pa.count*2);}
  for(let k=0;k<pa.count;k++){const x=pa.getX(k),y=pa.getY(k),z=pa.getZ(k);P.push(x,y,z);N.push(na.getX(k),na.getY(k),na.getZ(k));const u=ua?ua.getX(k):.5,v=ua?ua.getY(k):.5;U.push(r.x+u*r.w,1-(r.y+r.w)+v*r.w);if(opt.face){faceUV[k*2]=u;faceUV[k*2+1]=v;}Cc.push(_c.r,_c.g,_c.b);
   const bb=typeof bone==='function'?bone(y):bone,b=typeof bb==='number'?[bb,bb,0]:bb[2]===undefined?bb:(()=>{const [b1,b2,jy,w=.1]=bb,t=Math.min(1,Math.max(0,(jy+w/2-y)/w));return [b1,b2,t*t*(3-2*t)];})();SI.push(b[0],b[1],0,0);SW.push(1-b[2],b[2],0,0);}
  const n0=I.length;if(geo.index)for(let k=0;k<geo.index.count;k++)I.push(base+geo.index.getX(k));else for(let k=0;k<pa.count;k++)I.push(base+k);
  if(opt.dbl){const m=I.length;for(let k=n0;k<m;k+=3)I.push(I[k],I[k+2],I[k+1]);}
  if(!fine&&!opt.fine)for(let k=n0;k<I.length;k++)IO.push(I[k]);base+=pa.count;geo.dispose();}
 const MX=(par,x=0,y=0,z=0,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),new T.Vector3(sx,sy,sz));return par?m.premultiply(par):m;};
 const Tr=(x,y,z,s=1)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(s,s,s));
 const lathe=(pts,seg)=>new T.LatheGeometry(pts.map(p=>new T.Vector2(p[1],p[0])),seg);// pts: [y, r]
 const {hipY,bT,bA,bL,zs,TP,tr,waistR,shoulderX,B,hipX}=R;
 const skin=o.skin,shirtC=o.shirt??0xdddddd,pantsC=o.pants??0x333333,shoeC=o.shoes||0x2a2522,hairC=o.hair||0x3a2a1e;
 let shirtReg=6,shirtHex=shirtC;if(o.shirtMap){const c=figShirtCell(o.shirtMap);if(c>=0){shirtReg=c;shirtHex=0xffffff;}}
 // bones: 0 root, 1 hip L, 2 knee L, 3 hip R, 4 knee R, 5 sh L, 6 el L, 7 hand L, 8 sh R, 9 el R, 10 hand R, 11 head, 12 chest, 13 neck, 14 ankle L, 15 ankle R
 // ---- legs: one tube from hip to ankle; the knee is shared between thigh and shin ----
 const LEG=[[-.9,0],[-.885,.074],[-.8,.078],[-.7,.084],[-.6,.09],[-.53,.093],[-.5,.095],[-.48,.096],[-.46,.098],[-.44,.1],[-.42,.102],[-.4,.104],[-.37,.107],[-.3,.112],[-.15,.118],[0,.122],[.05,.105],[.075,0]];
 for(const [i,s] of [[0,-1],[1,1]]){const hx=hipX*s,hipM=Tr(hx,hipY,0),kneeM=Tr(hx,hipY-.46,0),bh=1+i*2,bk=2+i*2,ba=14+i,aY=hipY-.46-.37,J=y=>y>hipY-.68?[bh,bk,hipY-.46]:[bk,ba,aY+.02,.08];
  const sc=p=>[p[0],p[1]*bL];
  if(o.shorts){add(lathe(LEG.filter(p=>p[0]>=-.34).map(sc).map(p=>[p[0],p[1]*1.06]).concat([]).map((p,k,a)=>k===0?[p[0],0]:p),20),hipM,J,pantsC,7);
   add(lathe(LEG.filter(p=>p[0]<=-.28).concat([[-.27,0]]).map(sc),20),hipM,J,skin,0);}
  else add(lathe(LEG.map(sc),20),hipM,J,pantsC,7);
  // shoes, as the game always had them: sole, rounded toe, heel; boots a shaft, sneakers a toe cap
  const shoeType=R.shoeType,solC=shoeType==='sneaker'?0xf2f0ea:shoeType==='boot'?0x2a1c12:0x1b1714,sth=shoeType==='boot'?.045:shoeType==='sneaker'?.04:.028;
  add(roundBox(.15,sth,.3,.014,[4,1,8]),MX(kneeM,0,-.475+sth/2,.06),ba,solC,10);
  add(new T.SphereGeometry(.077,18,12),MX(kneeM,0,-.44+sth,.085,1,.62,1.95),ba,shoeC,9);
  add(new T.CylinderGeometry(.07,.074,.1,18),MX(kneeM,0,-.42+sth,-.045),ba,shoeC,9);
  if(shoeType==='boot')add(new T.CylinderGeometry(.083,.08,.17,18),MX(kneeM,0,-.355,-.01),ba,shoeC,9);
  if(shoeType==='sneaker')add(new T.SphereGeometry(.078,14,8),MX(kneeM,0,-.452+sth,.17,.98,.45,.9),ba,solC,10);}
 // ---- torso: the same profile the game's people always had, smooth now ----
 const TB=[12,0,hipY+.2,.16];
 const tl=(y0,k)=>new T.LatheGeometry(TP.filter(p=>p[1]>=y0-1e-6).map(p=>new T.Vector2(tr(p[0],p[1])*k,p[1])),28);
 add(new T.CylinderGeometry(waistR,waistR+.012,.2,28),MX(null,0,hipY+.02,0,1,1,zs+.02),0,pantsC,7);
 if(o.crop){add(tl(-.29,.96),MX(null,0,hipY+.33,0,1,1,zs-.02),TB,skin,0);add(tl(-.1,1.02),MX(null,0,hipY+.33,0,1,1,zs),TB,shirtHex,shirtReg);}
 else add(tl(-.29,1),MX(null,0,hipY+.33,0,1,1,zs),TB,shirtHex,shirtReg);
 if(o.jacket)add(new T.CylinderGeometry(tr(.24,.17)+.018,waistR+.016,.58,28,1,true,.5,Math.PI*2-1),MX(null,0,hipY+.33,0,1,1,zs+.04),TB,o.jacket,6,{dbl:true});
 const nk=Math.max(1,bT*.95);add(new T.CylinderGeometry(.058*nk,.066*nk,.12,16),MX(null,0,hipY+.66,0),[13,12,hipY+.62,.06],skin,0);
 // ---- arms: one tube shoulder to wrist; sleeves are a slightly bigger tube over the top ----
 const ARM=[[-.6,0],[-.585,.05],[-.52,.053],[-.45,.057],[-.38,.06],[-.35,.061],[-.33,.062],[-.31,.063],[-.29,.064],[-.27,.066],[-.24,.068],[-.15,.07],[-.05,.073],[0,.074],[.03,.06],[.045,0]];
 const sleeveC=o.tank?skin:o.jacket?o.jacket:(o.sleeve||shirtC),sleeveReg=o.tank?0:(o.shirtMap&&!o.sleeve&&!o.jacket?shirtReg:6),sleeveHex=o.shirtMap&&!o.sleeve&&!o.jacket&&shirtReg!==6?0xffffff:sleeveC;
 for(const [i,s] of [[0,-1],[1,1]]){const shM=Tr(shoulderX*s,hipY+.56,0),elM=Tr(shoulderX*s,hipY+.25,0),handM=Tr(shoulderX*s,hipY-.04,0),bs=5+i*3,be=6+i*3,bh=7+i*3,J=[bs,be,hipY+.25];
  const sc=k=>p=>[p[0],p[1]*bA*k];
  if(o.tank)add(lathe(ARM.map(sc(1)),18),shM,J,skin,0);
  else if(o.short){add(lathe(ARM.filter(p=>p[0]>=-.3).map(sc(1.07)).map((p,k)=>k===0?[p[0],0]:p),18),shM,J,sleeveHex,sleeveReg);add(lathe(ARM.filter(p=>p[0]<=-.26).concat([[-.25,0]]).map(sc(.97)),18),shM,J,skin,0);}
  else add(lathe(ARM.map(sc(1)),18),shM,J,sleeveHex,sleeveReg);
  // mitten hand with a thumb (humans have those; it's very unfair)
  add(roundBox(.082*Math.max(1,bA*.9),.112,.062,.027,[3,4,3]),MX(handM,0,-.055,0),bh,skin,0);
  add(roundBox(.03,.06,.032,.013,[2,3,2]),MX(handM,-s*.04,-.03,.035,1,1,1,0,0,s*.35),bh,skin,0);}
 // ---- head (the head group is scaled 1.3; everything here is in head space) ----
 const HM=Tr(0,hipY+.8,0,1.3),H=11;
 add(new T.SphereGeometry(.118,28,20),MX(HM,0,0,0,.92,1.08,1),H,skin,R.faceCell,{face:true});
 add(new T.SphereGeometry(.027,12,8),MX(HM,0,-.012,.118,.85,1.15,1.2),H,skin,0,{fine:true});
 for(const s of [-1,1])add(new T.SphereGeometry(.03,10,8),MX(HM,s*.106,-.005,-.005,.45,1,.75),H,skin,0,{fine:true});
 const st=o.hairStyle||'short';
 if(st==='bald')add(new T.CylinderGeometry(.122,.118,.07,22,1,true,Math.PI*.55,Math.PI*.9),MX(HM,0,-.005,0),H,o.hair||0xdddddd,8,{dbl:true});
 else if(!o.cap||st!=='short'){add(new T.SphereGeometry(.126,24,12,0,Math.PI*2,0,Math.PI*.5),MX(HM,0,.015,-.012,1,1,1,-.3),H,hairC,8);}
 if(st==='curly'){for(let i=0;i<11;i++){const a=i/11*Math.PI*2;add(new T.SphereGeometry(.05,10,8),MX(HM,Math.cos(a)*.1,.06+Math.sin(i*2.1)*.02,Math.sin(a)*.09-.02),H,hairC,8);}add(new T.SphereGeometry(.07,12,8),MX(HM,0,.11,-.02),H,hairC,8);}
 if(st==='mullet'){add(roundBox(.2,.26,.07,.03,[3,4,2]),MX(HM,0,-.12,-.1),H,hairC,8);add(roundBox(.22,.09,.08,.03,[3,2,2]),MX(HM,0,-.26,-.11),H,hairC,8);}
 if(st==='long'){add(roundBox(.23,.44,.06,.025,[3,6,2]),MX(HM,0,-.17,-.1),H,hairC,8);for(const s of [-1,1])add(roundBox(.045,.3,.07,.02,[2,4,2]),MX(HM,.11*s,-.12,-.03),H,hairC,8);}
 if(st==='bob'){add(new T.SphereGeometry(.137,22,12,Math.PI/2+.8,Math.PI*2-1.6,0,Math.PI*.7),MX(HM,0,.005,-.01),H,hairC,8);add(new T.SphereGeometry(.075,14,8),MX(HM,0,.095,.02,1.5,.5,1.2),H,hairC,8);}
 if(o.bun)add(new T.SphereGeometry(.06,12,8),MX(HM,0,.04,-.12),H,hairC,8);
 if(o.pony)add(new T.CylinderGeometry(.035,.02,.25,12),MX(HM,0,-.05,-.14,1,1,1,.4),H,hairC,8);
 if(o.beard)add(new T.SphereGeometry(.1,16,12),MX(HM,0,-.07,.03,.95,.78,.9),H,hairC,8);
 if(o.mustache)add(roundBox(.1,.03,.032,.012,[3,2,2]),MX(HM,0,-.036,.114),H,o.mustache,8,{fine:true});
 if(o.cap){add(new T.SphereGeometry(.13,22,10,0,Math.PI*2,0,Math.PI*.5),MX(HM,0,.03,0),H,o.cap,10);add(roundBox(.18,.02,.13,.008,[3,1,3]),MX(HM,0,.035,o.capBack?-.17:.17),H,o.cap,10);if(o.capLogo)add(new T.BoxGeometry(.05,.03,.01),MX(HM,0,.08,.122),H,0xffffff,10,{fine:true});}
 const T3=THREE,geo=new T3.BufferGeometry();geo.setAttribute('position',new T3.Float32BufferAttribute(P,3));geo.setAttribute('normal',new T3.Float32BufferAttribute(N,3));geo.setAttribute('uv',new T3.Float32BufferAttribute(U,2));geo.setAttribute('color',new T3.Float32BufferAttribute(Cc,3));
 geo.setAttribute('skinIndex',new T3.Uint16BufferAttribute(SI,4));geo.setAttribute('skinWeight',new T3.Float32BufferAttribute(SW,4));geo.setIndex(I);geo.computeBoundingSphere();geo.boundingSphere.radius+=.9;
 const og=new T3.BufferGeometry();for(const k of ['position','normal','uv','color','skinIndex','skinWeight'])og.setAttribute(k,geo.attributes[k]);og.setIndex(IO);og.boundingSphere=geo.boundingSphere;
 return {geo,og,faceStart,faceCount,faceUV};}

/* called at the end of makeHuman: build, bind to the joint groups, add the ink outline */
function figAttach(h,o,R){const f=figBuild(o,R),g=h.g;
 const bones=[h.root,h.legs[0].hip,h.legs[0].knee,h.legs[1].hip,h.legs[1].knee,h.arms[0].sh,h.arms[0].el,h.arms[0].hand,h.arms[1].sh,h.arms[1].el,h.arms[1].hand,h.head,h.chest,h.neck,h.legs[0].foot,h.legs[1].foot];
 const m=new THREE.SkinnedMesh(f.geo,FIG.mat);m.castShadow=true;m.receiveShadow=true;m.userData.proc=true;m.userData.fig=true;g.add(m);
 g.updateMatrixWorld(true);const sk=new THREE.Skeleton(bones);m.bind(sk,m.matrixWorld);
 const ol=new THREE.SkinnedMesh(f.og,FIG.outM);ol.userData.proc=true;ol.userData.figOutline=true;ol.castShadow=false;ol.receiveShadow=false;m.add(ol);ol.bind(sk,m.bindMatrix);
 h.fig={m,ol,geo:f.geo,faceStart:f.faceStart,faceCount:f.faceCount,faceUV:f.faceUV,face:R.faceCell,base:R.faceCell};}
// swap the painted face (e.g. to alarmed while running from a goose)
function figFace(h,cell){const F=h&&h.fig;if(!F||F.face===cell||F.faceStart<0)return;F.face=cell;const r=FIG.reg(cell),ua=F.geo.attributes.uv,a=ua.array;
 for(let k=0;k<F.faceCount;k++){a[(F.faceStart+k)*2]=r.x+F.faceUV[k*2]*r.w;a[(F.faceStart+k)*2+1]=1-(r.y+r.w)+F.faceUV[k*2+1]*r.w;}ua.needsUpdate=true;}
function setCel(on){S.cel=on;celChunks(on);FIG.outM.visible=on;if(typeof GFIG!=='undefined'&&GFIG.outM)GFIG.outM.visible=on;scene.traverse(o=>{if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])m.needsUpdate=true;});persist();}
/* the ink pass: the scene renders into a target with a depth texture, then one full-screen pass draws a line
   wherever the depth folds or jumps. Planes are flat in 1/z, so the 4-tap Laplacian of 1/z is ~0 on any wall,
   road or roof and spikes at silhouettes and creases. Everything gets an outline: buildings, cars, trees, the goose. */
const INK={rt:null,q:null,w:0,h:0};
function inkInit(){const sh=new THREE.ShaderMaterial({uniforms:{tC:{value:null},tD:{value:null},px:{value:new THREE.Vector2()},nf:{value:new THREE.Vector2(.1,420)},ink:{value:new THREE.Color(0x1d1916)},k:{value:1}},
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D tC,tD;uniform vec2 px,nf;uniform vec3 ink;uniform float k;varying vec2 vU;
float iz(vec2 u){float d=texture2D(tD,u).x;float z=nf.x*nf.y/(nf.y-d*(nf.y-nf.x));return 1./z;}
void main(){vec4 c=texture2D(tC,vU);float c0=iz(vU);
 float l=iz(vU-vec2(px.x,0.)),r=iz(vU+vec2(px.x,0.)),u=iz(vU+vec2(0.,px.y)),d=iz(vU-vec2(0.,px.y));
 float lap=abs(l+r+u+d-4.*c0)/max(c0,1e-4);
 float jump=max(max(abs(l-c0),abs(r-c0)),max(abs(u-c0),abs(d-c0)))/max(c0,1e-4);
 float e=max(smoothstep(.015,.05,lap),smoothstep(.06,.16,jump));
 float z=1./max(max(c0,max(max(l,r),max(u,d))),1e-4);e*=1.-smoothstep(90.,230.,z);
 gl_FragColor=vec4(mix(c.rgb,ink,e*.9*k),1.);}`,depthTest:false,depthWrite:false});
 INK.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),sh);INK.q.frustumCulled=false;INK.sc=new THREE.Scene();INK.sc.add(INK.q);INK.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);}
function inkSize(){const v=renderer.getDrawingBufferSize(new THREE.Vector2());if(INK.rt&&INK.w===v.x&&INK.h===v.y)return;INK.w=v.x;INK.h=v.y;if(INK.rt){INK.rt.depthTexture.dispose();INK.rt.dispose();}
 INK.rt=new THREE.WebGLRenderTarget(v.x,v.y,{depthBuffer:true,stencilBuffer:true});INK.rt.texture.encoding=THREE.sRGBEncoding;INK.rt.depthTexture=new THREE.DepthTexture(v.x,v.y);INK.rt.depthTexture.format=THREE.DepthStencilFormat;INK.rt.depthTexture.type=THREE.UnsignedInt248Type;// the stencil keeps the goose's reflection on the water
 const s=Math.max(1,renderer.getPixelRatio()*.8);INK.q.material.uniforms.px.value.set(s/v.x,s/v.y);}
function inkRender(scene,camera){if(!S.cel){renderer.render(scene,camera);return;}if(!INK.q)inkInit();inkSize();const U=INK.q.material.uniforms;
 U.tC.value=INK.rt.texture;U.tD.value=INK.rt.depthTexture;U.nf.value.set(camera.near,camera.far);
 renderer.setRenderTarget(INK.rt);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(INK.sc,INK.cam);}

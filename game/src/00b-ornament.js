/* =====================================================================
   ORNAMENT · the shapes that make a town look built rather than stacked:
   turned posts and balusters, moulding profiles run along an edge,
   cornices with dentils and brackets, framed windows with muntins, sills
   and pediments, panelled doors, scalloped awnings, rounded boxes.
   Everything lands in a parent group in its local space and uses cached
   materials, so the merge passes fold it into a handful of draw calls.
   ===================================================================== */
const ORN={geo:new Map()};
// lathe a profile [[r,y],...] round the y axis (cached by key)
function ornLathe(key,prof,seg=10){let g=ORN.geo.get(key);if(!g){g=new THREE.LatheGeometry(prof.map(p=>new THREE.Vector2(p[0],p[1])),seg);ORN.geo.set(key,g);}return g;}
function lathe(key,prof,mat,x,y,z,p,seg=10,cast=true){return mesh(ornLathe(key+'|'+seg,prof,seg),mat,x,y,z,p,cast);}
// a porch column: square plinth, a ring, tapered shaft, a necking ring, a capital block
function turnedPost(h,r,mat,x,z,p){const s=r/.08;
 box(.24*s,.18,.24*s,mat,x,.09,z,p);
 lathe('post',[[0,0],[.1,0],[.1,.05],[.085,.07],[.075,.12],[.068,.5],[.06,.9],[.058,.93],[.075,.95],[.075,.98],[.062,1],[0,1]],mat,x,.18,z,p,10).scale.set(s,h-.36,s);
 box(.22*s,.18,.22*s,mat,x,h-.09,z,p);}
// a baluster railing between two points (local x,z), height h
function railing(x0,z0,x1,z1,h,mat,p,sp=.16){const L=Math.hypot(x1-x0,z1-z0),a=Math.atan2(x1-x0,z1-z0),g=new THREE.Group();g.position.set(x0,0,z0);g.rotation.y=a;p.add(g);
 box(.1,.07,L,mat,0,h,L/2,g);box(.08,.06,L,mat,0,.12,L/2,g);
 const n=Math.max(1,Math.floor(L/sp));for(let i=1;i<n;i++)lathe('bal',[[0,0],[.025,0],[.025,.06],[.018,.1],[.03,.32],[.016,.56],[.024,.6],[.024,.64],[0,.64]],mat,0,.15,i*L/n,g,6,false).scale.y=(h-.18)/.64;
 return g;}
// a moulding: a 2D profile [[out,up],...] (out = away from the wall) swept along local x, length L, centred
function moulding(prof,L,mat,x,y,z,p,ry=0){const sh=new THREE.Shape();sh.moveTo(0,prof[0][1]);for(const q of prof)sh.lineTo(q[0],q[1]);sh.lineTo(0,prof[prof.length-1][1]);sh.lineTo(0,prof[0][1]);
 const g=new THREE.ExtrudeGeometry(sh,{depth:L,bevelEnabled:false,curveSegments:4});g.translate(0,0,-L/2);g.rotateY(Math.PI/2);// profile now in (z,y), run along x
 const m=mesh(g,mat,x,y,z,p);m.rotation.y=ry;return m;}
const PROF={
 crown:[[0,0],[.04,0],[.05,.03],[.09,.08],[.14,.11],[.18,.13],[.2,.15],[.2,.19],[.22,.19],[.22,.23],[0,.23]],
 base:[[0,0],[.03,0],[.03,.08],[.02,.1],[.02,.13],[0,.14]],
 chair:[[0,0],[.015,0],[.03,.02],[.03,.04],[.015,.06],[0,.06]],
 cornice:[[0,0],[.12,0],[.12,.06],[.2,.12],[.32,.2],[.42,.24],[.48,.3],[.48,.38],[.56,.38],[.56,.46],[0,.46]],
 band:[[0,0],[.06,0],[.06,.04],[.1,.06],[.1,.12],[.06,.14],[0,.14]],
 sill:[[0,0],[.06,0],[.08,.02],[.08,.05],[.12,.07],[.12,.09],[0,.09]]};
// a row of dentils under a cornice
function dentils(L,mat,x,y,z,p,ry=0,sz=.09){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);const n=Math.floor(L/(sz*2));for(let i=0;i<n;i++)box(sz,sz*1.2,sz,mat,-L/2+sz+i*sz*2,0,sz/2,g,false);return g;}
// an S-curve bracket (corbel), depth d, height h, thickness t, facing +z
function bracket(d,h,t,mat,x,y,z,p,ry=0){const sh=new THREE.Shape();sh.moveTo(0,0);sh.lineTo(0,h);sh.lineTo(d,h);sh.bezierCurveTo(d,h*.55,d*.2,h*.7,d*.25,h*.25);sh.quadraticCurveTo(d*.25,0,0,0);
 const g=new THREE.ExtrudeGeometry(sh,{depth:t,bevelEnabled:false,curveSegments:6});g.translate(0,0,-t/2);g.rotateY(-Math.PI/2);const m=mesh(g,mat,x,y-h,z,p);m.rotation.y=ry;return m;}
// a rounded box: a rounded rectangle extruded with a bevel (no hard block edges)
function roundedBox(w,h,d,r,mat,x,y,z,p,cast=true){const k=[w,h,d,r].map(v=>v.toFixed(3)).join(',');let g=ORN.geo.get('rb'+k);
 if(!g){const rr=Math.min(r,w/2-.001,h/2-.001,d/2-.001);// a rectangle shrunk by rr, then bevelled back out by rr: soft edges all round
  const s2=new THREE.Shape(),x0=-w/2+rr,x1=w/2-rr,y0=-h/2+rr,y1=h/2-rr;s2.moveTo(x0,-h/2+rr);s2.lineTo(x1,-h/2+rr);s2.lineTo(x1,h/2-rr);s2.lineTo(x0,h/2-rr);s2.lineTo(x0,-h/2+rr);
  g=new THREE.ExtrudeGeometry(s2,{depth:Math.max(.001,d-2*rr),bevelEnabled:true,bevelThickness:rr,bevelSize:rr,bevelSegments:3,curveSegments:4});g.translate(0,0,-(d-2*rr)/2);g.computeVertexNormals();ORN.geo.set('rb'+k,g);}
 return mesh(g,mat,x,y,z,p,cast);}
// a framed window on a wall facing +z: casing, sill with apron, muntin grid, optional head (flat, cornice, pediment, arch, keystone)
function framedWindow(p,x,y,z,w,h,o={}){const trim=o.trim||M(0xf4f2ec),g=new THREE.Group();g.position.set(x,y,z);if(o.ry)g.rotation.y=o.ry;p.add(g);
 box(w,h,.06,o.glass||sharedWin,0,0,.0,g,false);
 const c=.09;box(w+2*c,c,.08,trim,0,h/2+c/2,.04,g);box(c,h,.08,trim,-w/2-c/2,0,.04,g);box(c,h,.08,trim,w/2+c/2,0,.04,g);
 moulding(PROF.sill,w+.36,trim,0,-h/2-.09,.02,g);box(w+.1,.12,.04,trim,0,-h/2-.15,.02,g,false);
 const cols=o.cols||2,rows=o.rows||2,mu=.035;for(let i=1;i<cols;i++)box(mu,h,.05,trim,-w/2+i*w/cols,0,.04,g,false);for(let j=1;j<rows;j++)box(w,mu,.05,trim,0,-h/2+j*h/rows,.04,g,false);
 const hd=o.head||'flat';
 if(hd==='cornice'){moulding(PROF.band,w+.42,trim,0,h/2+c,.02,g);}
 else if(hd==='pediment'){const sh=new THREE.Shape(),hw=w/2+.24;sh.moveTo(-hw,0);sh.lineTo(hw,0);sh.lineTo(0,.34);sh.lineTo(-hw,0);const eg=new THREE.ExtrudeGeometry(sh,{depth:.12,bevelEnabled:false});mesh(eg,trim,0,h/2+c,.0,g);box(w+.5,.06,.16,trim,0,h/2+c+.02,.06,g);}
 else if(hd==='arch'){const ag=new THREE.TorusGeometry(w/2+c/2,c/2+.01,4,16,Math.PI);mesh(ag,trim,0,h/2,.04,g);const sg=new THREE.CircleGeometry(w/2,16,0,Math.PI);mesh(sg,o.glass||sharedWin,0,h/2,.0,g,false);for(let i=1;i<3;i++){const sp=box(mu,w/2,.05,trim,0,h/2+w/4,.04,g,false);sp.rotation.z=(i-1.5)*1.1;sp.position.x=Math.sin(-sp.rotation.z)*w/4;sp.position.y=h/2+Math.cos(sp.rotation.z)*w/4;}}
 else if(hd==='keystone'){box(w+.36,.16,.1,trim,0,h/2+c+.08,.05,g);const ks=box(.2,.28,.14,trim,0,h/2+c+.12,.08,g);ks.scale.x=1;}
 else box(w+.3,.1,.1,trim,0,h/2+c+.05,.05,g);
 if(o.shutters){const sm=M(o.shutters);for(const s of [-1,1]){const sh=box(w*.48,h+.04,.05,sm,s*(w/2+c+w*.26),0,.03,g);for(let k=0;k<Math.floor(h/.11);k++)box(w*.4,.025,.03,sm,s*(w/2+c+w*.26),-h/2+.08+k*.11,.065,g,false);}}
 if(o.box){const bm=M(o.box);box(w+.2,.22,.24,bm,0,-h/2-.32,.14,g);for(let k=0;k<6;k++){const fx=-w/2+k*(w/5);sph(.07+hrand(x+k,y,z)*.04,M([0xe8445a,0xf2c230,0xf4f4f4,0xe46fa1,0x9b59b6][k%5]),fx,-h/2-.16,.16,g,6,5);}box(w+.1,.06,.2,M(0x4f8a34),0,-h/2-.2,.14,g,false);}
 return g;}
// a panelled front door with a frame, optional transom and sidelights, facing +z
function panelDoor(p,x,z,w,h,col,o={}){const g=new THREE.Group();g.position.set(x,0,z);if(o.ry)g.rotation.y=o.ry;p.add(g);const dm=M(col,{roughness:.55}),trim=o.trim||M(0xf4f2ec);
 box(w,h,.08,dm,0,h/2,0,g);for(const sy of [.28,.62])for(const sx of [-1,1])roundedBox(w*.34,h*(sy<.5?.36:.26),.04,.012,dm,sx*w*.21,h*sy+(sy<.5?.02:.04),.05,g,false);
 sph(.045,M(0xc9a24c,{metalness:.8,roughness:.3}),w*.36,h*.47,.08,g,8,6);box(.06,.14,.02,M(0xc9a24c,{metalness:.8,roughness:.3}),w*.36,h*.47,.05,g,false);
 const c=.12;box(c,h+c,.12,trim,-w/2-c/2,(h+c)/2,.02,g);box(c,h+c,.12,trim,w/2+c/2,(h+c)/2,.02,g);
 if(o.transom){box(w,.34,.05,sharedWin,0,h+c+.17,0,g,false);box(w+2*c,c,.12,trim,0,h+c/2,.02,g);box(w+2*c,c,.12,trim,0,h+c*1.5+.34,.02,g);box(c,.34,.12,trim,-w/2-c/2,h+c+.17,.02,g);box(c,.34,.12,trim,w/2+c/2,h+c+.17,.02,g);moulding(PROF.band,w+.5,trim,0,h+2*c+.34,0,g);}
 else{moulding(PROF.band,w+.5,trim,0,h+c,0,g);}
 if(o.sidelights)for(const s of [-1,1]){box(.3,h*.82,.05,sharedWin,s*(w/2+c+.15),h*.55,0,g,false);box(.08,h+c,.12,trim,s*(w/2+c+.34),(h+c)/2,.02,g);}
 return g;}
// a striped awning with a scalloped valance, sloping out from the wall (facing +z)
const AWNT={};function awningMat(a,b){const k=a+b;return AWNT[k]||(AWNT[k]=new THREE.MeshStandardMaterial({map:ctex(128,64,(g,w,h)=>{for(let i=0;i<8;i++){g.fillStyle=i%2?b:a;g.fillRect(i*16,0,16,h);}g.fillStyle='rgba(0,0,0,.08)';g.fillRect(0,h-6,w,6);}),roughness:.85,side:THREE.DoubleSide}));}
function awning(p,x,y,z,w,d,a,b){const g=new THREE.Group();g.position.set(x,y,z);p.add(g);const m=awningMat(a,b);
 const pl=mesh(scaleUV(new THREE.PlaneGeometry(w,Math.hypot(d,.5)),w/1.6,1),m,0,-.25,d/2,g);pl.rotation.x=-Math.PI/2+Math.atan2(.5,d);
 const n=Math.max(3,Math.round(w/.32)),sc=new THREE.Shape();sc.moveTo(-w/2,0);for(let i=0;i<n;i++){const x0=-w/2+i*w/n,x1=x0+w/n;sc.quadraticCurveTo((x0+x1)/2,-.42,x1,0);}sc.lineTo(-w/2,0);
 const vm=m,vg=new THREE.ShapeGeometry(sc,4);
 {const uv=vg.attributes.uv,pp=vg.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(pp.getX(i)+w/2)/1.6,1+pp.getY(i)*2);}mesh(vg,vm,0,-.5,d,g,false);
 for(const s of [-1,1]){const r=cyl(.015,.015,Math.hypot(d,.5),M(0x2b2b2b,{metalness:.6}),s*w/2,-.25,d/2,g,5);r.rotation.x=Math.PI/2-Math.atan2(.5,d);}
 return g;}
// a wall lantern by a door
function lantern(p,x,y,z,ry=0){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);const bm=M(0x1d1f22,{metalness:.6,roughness:.4});
 box(.1,.22,.04,bm,0,0,0,g);box(.04,.04,.14,bm,0,.05,.08,g);lathe('lant',[[0,0],[.06,0],[.07,.02],[.07,.2],[.09,.22],[.02,.3],[0,.32]],bm,0,-.12,.18,g,6);
 const gl=cyl(.055,.055,.16,M(0xfff1c8,{emi:0xffd88a,emissiveIntensity:.35}),0,-.02,.18,g,6);gl.castShadow=false;return g;}
// merge every mesh under grp (nested groups too) into one mesh per material, in grp's own space
function mergeDeep(grp){grp.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(grp.matrixWorld).invert(),by=new Map(),dead=[],m4=new THREE.Matrix4();
 grp.traverse(o=>{if(!o.isMesh||o===grp||o.userData.keep)return;m4.multiplyMatrices(inv,o.matrixWorld);let g=o.geometry.clone();g.applyMatrix4(m4);if(g.index)g=g.toNonIndexed();if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
  const k=o.material.uuid+(o.castShadow?'c':'');if(!by.has(k))by.set(k,{mat:o.material,geos:[],cast:o.castShadow});by.get(k).geos.push(g);dead.push(o);});
 for(const o of dead)o.parent.remove(o);for(const c of [...grp.children])if(c.isGroup&&!c.children.length)grp.remove(c);
 for(const {mat,geos,cast} of by.values()){let n=0;for(const g of geos)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
  for(const g of geos){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;g.dispose();}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('uv',new THREE.BufferAttribute(U,2));bg.computeBoundingSphere();
  const m=new THREE.Mesh(bg,mat);m.castShadow=cast;m.receiveShadow=true;grp.add(m);}
 return grp;}
// a cast-iron street-lamp post: a flared base, a fluted collar, a slim shaft, a finial collar
function lampPostGeo(){return ornLathe('lpost',[[0,0],[.22,0],[.22,.12],[.18,.16],[.18,.42],[.14,.48],[.12,.6],[.1,.62],[.1,.7],[.12,.74],[.085,.82],[.08,1.6],[.095,1.64],[.095,1.7],[.075,1.76],[.07,5.2],[.09,5.24],[.09,5.32],[.06,5.38],[.05,5.5],[0,5.5]],10);}
// the lantern hood over a bulb
function lampHoodGeo(){return ornLathe('lhood',[[0,0],[.26,0],[.26,.03],[.18,.12],[.06,.2],[.04,.28],[.06,.3],[0,.34]],10);}

/* ---------- hills, part 2: knoll clean-up and Terrace Row ----------
   Knolls (KNOLLS, 01) shape the ground mesh and groundY. Here: grass, flowers and other ground clutter that was laid
   flat before is lifted onto them, and each knoll gets a sloped collider so NPCs and traffic walk around it while
   the goose (whose height follows surfaceY) walks over it.
   Terrace Row: three stepped terraces cut into the hills past the north edge (TERR and the hill cut-out are in 01), each a metre above the last,
   with fieldstone retaining walls, steps, railings and a house on each level. Foot access only. The houses are
   scenery (not in HOUSES, so no bins, fires or residents), but you can stand on every porch and every wall. */
/* lift flat ground clutter onto the knolls */
{const m4=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();
 const inK=(x,z)=>KNOLLS.some(k=>Math.abs(x-k[0])<k[2]&&Math.abs(z-k[1])<k[2]);
 scene.traverse(o=>{if(!o.isInstancedMesh)return;let ch=false;const inv=new THREE.Matrix4().copy(o.matrixWorld).invert();
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.decompose(p,q,s);const w=p.clone().applyMatrix4(o.matrixWorld);if(w.y>.6||!inK(w.x,w.z))continue;const h=knollH(w.x,w.z);if(h<.01)continue;
   w.y+=h;w.applyMatrix4(inv);m4.compose(w,q,s);o.setMatrixAt(i,m4);ch=true;}
  if(ch)o.instanceMatrix.needsUpdate=true;});
 for(const o of scene.children){if(!(o.isMesh||o.isGroup)||o===undefined)continue;const x=o.position.x,z=o.position.z;if(o.position.y>.6||!inK(x,z))continue;
  const b=new THREE.Box3().setFromObject(o);if(!isFinite(b.min.x)||b.max.x-b.min.x>6||b.max.z-b.min.z>6)continue;o.position.y+=knollH(x,z);}
 for(const k of KNOLLS){const c=addCol(k[0]-k[2],k[0]+k[2],k[1]-k[2],k[1]+k[2],k[3]);c.top=(x,z)=>knollH(x,z);c.noShadow=true;}}
/* ---------- Terrace Row ---------- */
// rows climb north toward the town's edge; zf is a row's front (south) edge, where its retaining wall faces the row below
function terrY(x,z){if(x<TERR.x0||x>TERR.x1||z<TERR.back)return 0;let y=0;for(const [zf,l] of TERR.rows)if(z<=zf)y=l;return y;}
{const _g=groundY;groundY=function(x,z){const t=terrY(x,z);if(!t)return _g(x,z);const g=_g(x,z);return t>g?t:g;};}
const terrHouseAt=(x,z)=>TERR.rows.some(([zf])=>x>TERR.hx-6&&x<TERR.hx+6&&z<zf-2.2&&z>zf-13);
/* trees, bushes and grass already standing here: lifted onto their terrace, or removed where a wall, a step or a house now is */
{const m4=new THREE.Matrix4(),p=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0);
 const nearWall=(x,z)=>TERR.rows.some(([zf])=>Math.abs(z-zf)<1.2)||(x>TERR.stairX-2&&x<TERR.stairX+2&&TERR.rows.some(([zf])=>z>zf-.5&&z<zf+2.8));
 scene.traverse(o=>{if(!o.isInstancedMesh)return;let ch=false;const inv=new THREE.Matrix4().copy(o.matrixWorld).invert();
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,m4);m4.decompose(p,q,s);const w=p.clone().applyMatrix4(o.matrixWorld);if(w.y>6)continue;const x=w.x,z=w.z;
   if(x<TERR.x0-.8||x>TERR.x1+.8||z<TERR.back-.8||z>TERR.rows[0][0]+2.8)continue;
   if(nearWall(x,z)||terrHouseAt(x,z)||Math.abs(x-TERR.x0)<.8||Math.abs(x-TERR.x1)<.8){o.setMatrixAt(i,zero);ch=true;continue;}
   const h=terrY(x,z);if(!h)continue;w.y+=h;w.applyMatrix4(inv);m4.compose(w,q,s);o.setMatrixAt(i,m4);ch=true;}
  if(ch)o.instanceMatrix.needsUpdate=true;});
 for(const c of CL)if(c.x0>=TERR.x0&&c.x1<=TERR.x1&&c.z0>=TERR.back&&c.z1<=TERR.rows[0][0]&&!c.terr){const h=terrY((c.x0+c.x1)/2,(c.z0+c.z1)/2);if(h){c.h+=h;if(c.top){const t=c.top;c.top=(x,z)=>t(x,z)+h;}}}
 const bb=new THREE.Box3(),gone=[];
 for(const o of scene.children.slice()){if(!(o.isMesh||o.isGroup)||o.isInstancedMesh)continue;bb.setFromObject(o);if(!isFinite(bb.min.x)||bb.max.x-bb.min.x>6||bb.max.z-bb.min.z>6||bb.min.y>1.2)continue;
  if(bb.max.x<TERR.x0-.5||bb.min.x>TERR.x1+.5||bb.max.z<TERR.back||bb.min.z>TERR.rows[0][0]+2.8)continue;
  const cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2;
  const straddle=TERR.rows.some(([zf])=>bb.min.z<zf+.6&&bb.max.z>zf-.6)||bb.min.x<TERR.x0+.3||bb.max.x>TERR.x1-.3||terrHouseAt(cx,cz)||(Math.abs(cx-TERR.stairX)<2.2&&TERR.rows.some(([zf])=>cz>zf-1&&cz<zf+2.8));
  if(straddle){o.visible=false;gone.push(bb.clone());continue;}const h=terrY(cx,cz);if(h)o.position.y+=h;}
 for(let i=CL.length-1;i>=0;i--){const c=CL[i];if(gone.some(b=>c.x0>=b.min.x-.2&&c.x1<=b.max.x+.2&&c.z0>=b.min.z-.2&&c.z1<=b.max.z+.2))CL.splice(i,1);}}
/* open the north edge barrier across the terraces' width, and fence the cut's sides and back instead */
{const i=CL.findIndex(c=>c.x0===NWX.x1&&c.z1===-EDGE_N&&c.h===80);if(i>=0){const c=CL[i];CL.splice(i,1);for(const [a,b] of [[c.x0,TERR.x0],[TERR.x1,c.x1]]){const k=addCol(a,b,c.z0,c.z1,80);k.noStand=true;}}
 for(const [x0,x1,z0,z1] of [[TERR.x0-1,TERR.x0,TERR.back-1,-EDGE_N],[TERR.x1,TERR.x1+1,TERR.back-1,-EDGE_N],[TERR.x0-1,TERR.x1+1,TERR.back-1,TERR.back]]){const k=addCol(x0,x1,z0,z1,80);k.noStand=true;}}
{const g=new THREE.Group();scene.add(g);
 const stoneTex=ctex(128,128,(c,w,h)=>{c.fillStyle='#8d8578';c.fillRect(0,0,w,h);let y=0;while(y<h){const rh=14+Math.random()*12;let x=-Math.random()*20;while(x<w){const rw=18+Math.random()*26,v=120+Math.random()*60|0;
   c.fillStyle=`rgb(${v},${v-6|0},${v-16|0})`;c.beginPath();c.roundRect?c.roundRect(x+1.5,y+1.5,rw-3,rh-3,4):c.rect(x+1.5,y+1.5,rw-3,rh-3);c.fill();x+=rw;}y+=rh;}});
 const stoneM=new THREE.MeshStandardMaterial({map:stoneTex,roughness:.95}),capM=new THREE.MeshStandardMaterial({color:col(0xb9b1a2),roughness:.85}),
  grassM=new THREE.MeshStandardMaterial({map:TX.grass,color:col(0xb8d89a),roughness:1}),stepM=new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0xd8d2c6),roughness:.9}),
  railM=new THREE.MeshStandardMaterial({color:col(0x2d3238),roughness:.5,metalness:.4}),pathM=new THREE.MeshStandardMaterial({color:col(0xc9bfa8),roughness:.95});
 const W=TERR.x1-TERR.x0,CX=(TERR.x0+TERR.x1)/2;
 for(const [zf,l] of TERR.rows){
  // the terrace: a stone box from its front wall back to the town's edge, a lawn on top; higher rows sit on the lower ones
  const d=zf-TERR.back,geo=new THREE.BoxGeometry(W,l,d);scaleUV(geo,W/3,l/1.5);
  const box=mesh(geo,[stoneM,stoneM,grassM,stoneM,stoneM,stoneM],CX,l/2,(zf+TERR.back)/2,g);box.receiveShadow=true;
  mesh(new THREE.BoxGeometry(W+.3,.12,.5),capM,CX,l+.06,zf-.25,g);// coping on the wall top
  const c=addCol(TERR.x0,TERR.x1,TERR.back,zf,l);c.terr=l;
  // railing along the wall edge, with a gap for the steps
  for(let x=TERR.x0+.4;x<=TERR.x1-.3;x+=1.6){if(Math.abs(x-TERR.stairX)<1.6)continue;mesh(new THREE.BoxGeometry(.05,.9,.05),railM,x,l+.55,zf-.35,g,false);}
  for(const [a,b] of [[TERR.x0+.3,TERR.stairX-1.5],[TERR.stairX+1.5,TERR.x1-.3]])mesh(new THREE.BoxGeometry(b-a,.05,.05),railM,(a+b)/2,l+1,zf-.35,g,false);
  // steps up to this level from the one below: 4 risers of .25, in front of the wall
  for(let i=0;i<4;i++){const top=l-1+(i+1)*.25,zs=zf+2-i*.5;mesh(new THREE.BoxGeometry(2.6,top,.5),stepM,TERR.stairX,top/2,zs-.25,g);addCol(TERR.stairX-1.3,TERR.stairX+1.3,zs-.5,zs,top);}
  // a gravel path from the steps along the row to the house
  {const a=TERR.hx,b=TERR.stairX;mesh(new THREE.BoxGeometry(Math.abs(b-a),.04,1.4),pathM,(a+b)/2,l+.02,zf-2.1,g,false);}
  // the house, facing downhill: built by house() into a raised group, its colliders lifted with it
  const hg=new THREE.Group();hg.position.y=l;scene.add(hg);const n0=CL.length,nh=HOUSES.length,nb=blockers.length;
  {const y0=HYARD;HYARD=0;house(TERR.hx,zf-8.4,1,0xffffff,0x555555,0x3a5a7a,hg);HYARD=y0;}
  for(let i=n0;i<CL.length;i++){const k=CL[i];k.h+=l;if(k.top){const t=k.top;k.top=(x,z)=>t(x,z)+l;}}
  HOUSES.splice(nh);for(let i=nb;i<blockers.length;i++){const b=blockers[i];if(b.parent===scene&&b.position)b.position.y+=l;}
  mergeStatic(hg);}
 // a sign at the bottom of the steps
 {const zf=TERR.rows[0][0],sg=new THREE.Group();sg.position.set(TERR.stairX-2.6,0,zf+3);scene.add(sg);mesh(new THREE.BoxGeometry(.1,1.5,.1),railM,0,.75,0,sg);
  const t=ctex(256,128,(c,w,h)=>{c.fillStyle='#f4efe4';c.fillRect(0,0,w,h);c.strokeStyle='#2d3238';c.lineWidth=6;c.strokeRect(3,3,w-6,h-6);c.fillStyle='#2d3238';c.textAlign='center';c.font='900 34px Inter, Arial';c.fillText('TERRACE ROW',w/2,50);c.font='600 17px Inter, Arial';c.fillText('Foot access only. Mind the steps.',w/2,82);c.fillText('All 8 of them.',w/2,106);},false);
  mesh(new THREE.PlaneGeometry(1.4,.7),new THREE.MeshStandardMaterial({map:t,roughness:.8,side:THREE.DoubleSide}),0,1.45,0,sg);addCol(sg.position.x-.1,sg.position.x+.1,sg.position.z-.1,sg.position.z+.1,1.5);}
}
/* the map gets the terraces and their houses */
{const gx=base.getContext('2d'),k=MAPK,o=MAPO*MAPK,X=x=>o+x*k;for(const [zf,l] of TERR.rows){gx.fillStyle=['#4a6a3c','#527444','#5a7e4c'][l-1];gx.fillRect(X(TERR.x0),X(TERR.back),(TERR.x1-TERR.x0)*k,(zf-TERR.back)*k);}
 gx.fillStyle='#c9c2b2';for(const [zf] of TERR.rows)gx.fillRect(X(TERR.hx-5),X(zf-12.4),10*k,8*k);gx.font='bold 18px Inter, Arial';gx.fillStyle='rgba(255,255,255,.85)';gx.textAlign='center';gx.fillText('TERRACE ROW',X(TERR.hx+4),X(-164));
 for(const q of KNOLLS){gx.fillStyle='rgba(90,130,70,.55)';gx.beginPath();gx.arc(X(q[0]),X(q[1]),q[2]*.8*k,0,7);gx.fill();}}

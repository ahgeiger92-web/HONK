/* ---------- sidewalks along the outer streets (SIDEW and onSide in 01) ----------
   Built late, once everything else stands, so a cell under a porch, wall or other big thing is left out instead of running under it. ---------- */
/* a wall that only reaches the back half-metre of the strip (a shop face set at the building line) leaves the walk running up to it;
   a bike rack or a bench stands on the walk rather than cutting it */
function swBlocked(x,z,h){const hx=h?.5:.4,hz=h?.4:.5;for(const c of CL)if(c.h>.3&&!c.drowned&&!c.noStand&&Math.max(c.x1-c.x0,c.z1-c.z0)>1.2&&(c.x1-c.x0)*(c.z1-c.z0)>1.1&&c.x0<x+hx&&c.x1>x-hx&&c.z0<z+hz&&c.z1>z-hz)return true;return false;}
 /* sidewalks (SIDEW, 01): walked in 1 m cells, cut at crossings, bridges, water and the ring; runs merged into one mesh */
{const g=new THREE.Group();scene.add(g);const swm=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xffffff)});const curbM=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.9,color:col(0xe4e0d6)}),gutM=new THREE.MeshStandardMaterial({color:col(0x3a3936),roughness:1});
  for(const r of SIDEW){const L=r.h?r.x1-r.x0:r.z1-r.z0,n=Math.round(L);let st=-1;const at=i=>r.h?[r.x0+i+.5,(r.z0+r.z1)/2]:[(r.x0+r.x1)/2,r.z0+i+.5];
   const flush=(i0,i1)=>{if(i1<=i0)return;let geo;if(r.h){geo=new THREE.BoxGeometry(i1-i0,.1,r.z1-r.z0);scaleUV(geo,(i1-i0)/2,1);mesh(geo,swm,r.x0+(i0+i1)/2,.05,(r.z0+r.z1)/2,g,false);}else{geo=new THREE.BoxGeometry(r.x1-r.x0,.1,i1-i0);scaleUV(geo,1,(i1-i0)/2);mesh(geo,swm,(r.x0+r.x1)/2,.05,r.z0+(i0+i1)/2,g,false);}
    /* the curb: a raised lip on the road side, with a dark gutter line at its foot */
    const cl=i1-i0,cz=r.e+r.sd*.09,gz=r.e-r.sd*.05;if(r.h){mesh(new THREE.BoxGeometry(cl,.2,.18),curbM,r.x0+(i0+i1)/2,.1,cz,g,false);mesh(new THREE.BoxGeometry(cl,.012,.1),gutM,r.x0+(i0+i1)/2,.006,gz,g,false);}else{mesh(new THREE.BoxGeometry(.18,.2,cl),curbM,cz,.1,r.z0+(i0+i1)/2,g,false);mesh(new THREE.BoxGeometry(.1,.012,cl),gutM,gz,.006,r.z0+(i0+i1)/2,g,false);}};
   for(let i=0;i<=n;i++){const ok=i<n&&sideCellOk(...at(i))&&!swBlocked(...at(i),r.h);if(ok&&st<0)st=i;else if(!ok&&st>=0){flush(st,i);st=-1;}}}
  for(const m of g.children)m.receiveShadow=true;mergeDeep(g);}
/* front walks: no business fronts onto grass. Every building with a front (BLDR) gets paving from its face out to whatever is
   paved already (a street sidewalk, the ring, a lot): a 2.6 m strip along the whole face, and past that a walk from the door.
   They go in FRONTW (01), so groundY and onPave know them, and scenery (tufts, flowers, bushes) standing on them is cleared. */
{const m=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xf2eee6)}),g=new THREE.Group();scene.add(g);
 const paved=(x,z)=>onPave(x,z)||onRoad(x,z)||onPaved(x,z)||rvWet(x,z);
 const slab=(x0,x1,z0,z1)=>{if(x1-x0<.2||z1-z0<.2)return;FRONTW.push({x0,x1,z0,z1});const geo=new THREE.BoxGeometry(x1-x0,.098,z1-z0);scaleUV(geo,(x1-x0)/2,(z1-z0)/2);mesh(geo,m,(x0+x1)/2,.049,(z0+z1)/2,g,false);};
 for(const b of BLDR){const [x0,x1,z0,z1,,f,lab]=b;if(!f||!lab||Math.abs(x0)>200||Math.abs(x1)>200||/FARM|DAIRY|MILK/.test(lab))continue;
  const s=f==='s'||f==='n',along=s?x1-x0:z1-z0,sg=f==='s'||f==='e'?1:-1,face=f==='s'?z1:f==='n'?z0:f==='e'?x1:x0,c=s?(x0+x1)/2:(z0+z1)/2;
  const door=c+(f==='s'||f==='w'?1:-1)*along*.3,P=(a,t)=>s?[a,face+sg*t]:[face+sg*t,a];
  /* how far out the paving starts: at the door, and along the face */
  let gap;for(gap=.3;gap<36;gap+=.25)if(paved(...P(door,gap)))break;if(gap>=36||gap<.8)continue;
  const R=(a0,a1,t0,t1)=>{const [ax,az]=P(a0,t0),[bx,bz]=P(a1,t1);slab(Math.min(ax,bx),Math.max(ax,bx),Math.min(az,bz),Math.max(az,bz));};
  const st=gap<=6?gap:2.6;R(c-along/2,c+along/2,0,st);/* a short gap is paved edge to edge, loading docks included */
  if(gap>st+.2&&lab!=='TAVERN')R(door-1.1,door+1.1,st,gap);}/* the tavern is built by hand: it has its own walk at its own door */
 for(const o of g.children)o.receiveShadow=true;mergeDeep(g);
 const veg=new Set(Object.values(GEO));for(const im of scene.children){if(!im.isInstancedMesh||!veg.has(im.geometry))continue;const mt=new THREE.Matrix4();let ch=false;for(let i=0;i<im.count;i++){im.getMatrixAt(i,mt);const x=mt.elements[12],y=mt.elements[13],z=mt.elements[14];if(y<4&&y>-1&&inFW(x,z)){mt.makeScale(1e-4,1e-4,1e-4).setPosition(x,-60,z);im.setMatrixAt(i,mt);ch=true;}}if(ch)im.instanceMatrix.needsUpdate=true;}}

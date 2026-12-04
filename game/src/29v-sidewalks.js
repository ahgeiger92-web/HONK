/* ---------- sidewalks along the outer streets (SIDEW and onSide in 01) ----------
   Built late, once everything else stands, so a cell under a porch, wall or other big thing is left out instead of running under it. ---------- */
function swBlocked(x,z,h){const hx=h?.5:1,hz=h?1:.5;for(const c of CL)if(c.h>.3&&!c.drowned&&!c.noStand&&Math.max(c.x1-c.x0,c.z1-c.z0)>1.2&&c.x0<x+hx&&c.x1>x-hx&&c.z0<z+hz&&c.z1>z-hz)return true;return false;}
 /* sidewalks (SIDEW, 01): walked in 1 m cells, cut at crossings, bridges, water and the ring; runs merged into one mesh */
{const g=new THREE.Group();scene.add(g);const swm=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xffffff)});const curbM=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.9,color:col(0xe4e0d6)}),gutM=new THREE.MeshStandardMaterial({color:col(0x3a3936),roughness:1});
  for(const r of SIDEW){const L=r.h?r.x1-r.x0:r.z1-r.z0,n=Math.round(L);let st=-1;const at=i=>r.h?[r.x0+i+.5,(r.z0+r.z1)/2]:[(r.x0+r.x1)/2,r.z0+i+.5];
   const flush=(i0,i1)=>{if(i1<=i0)return;let geo;if(r.h){geo=new THREE.BoxGeometry(i1-i0,.1,r.z1-r.z0);scaleUV(geo,(i1-i0)/2,1);mesh(geo,swm,r.x0+(i0+i1)/2,.05,(r.z0+r.z1)/2,g,false);}else{geo=new THREE.BoxGeometry(r.x1-r.x0,.1,i1-i0);scaleUV(geo,1,(i1-i0)/2);mesh(geo,swm,(r.x0+r.x1)/2,.05,r.z0+(i0+i1)/2,g,false);}
    /* the curb: a raised lip on the road side, with a dark gutter line at its foot */
    const cl=i1-i0,cz=r.e+r.sd*.09,gz=r.e-r.sd*.05;if(r.h){mesh(new THREE.BoxGeometry(cl,.2,.18),curbM,r.x0+(i0+i1)/2,.1,cz,g,false);mesh(new THREE.BoxGeometry(cl,.012,.1),gutM,r.x0+(i0+i1)/2,.006,gz,g,false);}else{mesh(new THREE.BoxGeometry(.18,.2,cl),curbM,cz,.1,r.z0+(i0+i1)/2,g,false);mesh(new THREE.BoxGeometry(.1,.012,cl),gutM,gz,.006,r.z0+(i0+i1)/2,g,false);}};
   for(let i=0;i<=n;i++){const ok=i<n&&sideCellOk(...at(i))&&!swBlocked(...at(i),r.h);if(ok&&st<0)st=i;else if(!ok&&st>=0){flush(st,i);st=-1;}}}
  for(const m of g.children)m.receiveShadow=true;mergeDeep(g);}

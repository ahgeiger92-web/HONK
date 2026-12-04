/* ---------- the river, part 2 (town rebuild stage 1) ----------
   01-world.js cuts the channel, builds the water, the dam and the bridges. This pass runs once the whole town is built:
   - clears what was built on what is now the riverbed (scene meshes from the static town, colliders, ledges, hedges, park trees),
   - moves loose objects and NPC waypoints that ended up in the water onto the nearest bank,
   - teaches walkers to cross the river on a bridge (walk() picks the nearest bridge when the target is on the other bank),
   - keeps the white water under the dam moving. */
function rvSide(x,z){return z<rivZ(x)?-1:1;}
function rvBank(x,z){const s=rvSide(x,z);return rivZ(x)+s*17;}
{let n=0;const b=new THREE.Box3(),v=new THREE.Vector3();
 /* actors are not scenery: traffic cars, people and loose items start at the origin (mid-river) before their first update */
 const actor=new Set([...ALLCARS(),...PARKED,...cars].map(c=>c&&c.g).concat(NPCS.map(p=>p.h&&p.h.g),OBJS.map(o=>o.g||o.mesh||o.m)).filter(Boolean));
 const look=(o,par)=>{if(o.userData.rv||o.isInstancedMesh||o.isCamera||actor.has(o))return;
  if(o.isLight){if(!o.isPointLight&&!o.isSpotLight)return;o.getWorldPosition(v);if(Math.abs(v.x)<420&&rvWet(v.x,v.z)){par.remove(o);n++;}return;}
  b.setFromObject(o);if(b.isEmpty()){for(const c of [...o.children])look(c,o);return;}
  const w=b.max.x-b.min.x,d=b.max.z-b.min.z,cx=(b.min.x+b.max.x)/2,cz=(b.min.z+b.max.z)/2;if(Math.abs(cx)>420||Math.abs(cz)>420)return;
  if(w>50||d>50){if(!o.isMesh)for(const c of [...o.children])look(c,o);return;}
  if(rvWet(cx,cz)){par.remove(o);n++;}};
 for(const o of [...scene.children])if(RV_SNAP.has(o))look(o,scene);
 /* colliders: anything standing in the riverbed, and the trees on the cleared lots */
 let nc=0;for(const c of CL){if(c.rv||c.x1-c.x0>60||c.z1-c.z0>60||Math.abs(c.x0)>420)continue;const cx=(c.x0+c.x1)/2,cz=(c.z0+c.z1)/2;
  if(rvWet(cx,cz)||(c.noStand&&c.x1-c.x0<1.6&&rvClear(cx,cz))){c.h=0;c.h0=0;c.x0=c.x1=c.z0=c.z1=-9000;c.drowned=1;nc++;}}
 CLG.dirty=true;
 for(let i=PLAT.length-1;i>=0;i--){const p=PLAT[i];if(rvWet((p.x0+p.x1)/2,(p.z0+p.z1)/2))PLAT.splice(i,1);}
 for(let i=HEDGES.length-1;i>=0;i--){const h=HEDGES[i];if(rvWet((h.x0+h.x1)/2,(h.z0+h.z1)/2))HEDGES.splice(i,1);}
 for(let i=TREES.length-1;i>=0;i--){const t=TREES[i];if(rvWet(t.x,t.z)){t.g.visible=false;TREES.splice(i,1);}}
 for(const o of OBJS){if(o.pos&&Math.abs(o.pos.x)<420&&rvWet(o.pos.x,o.pos.z)){o.pos.z=rvBank(o.pos.x,o.pos.z);if(o.mesh)o.mesh.position.copy(o.pos);}}
 /* NPC routes: a stop in the water moves to the bank on the same side */
 const fix=w=>{if(Array.isArray(w)&&typeof w[0]==='number'&&typeof w[1]==='number'&&Math.abs(w[0])<420&&rvWet(w[0],w[1]))w[1]=rvBank(w[0],w[1]);};
 for(const p of NPCS){if(Array.isArray(p.route))p.route.forEach(fix);if(p.routes)for(const k in p.routes)if(Array.isArray(p.routes[k]))p.routes[k].forEach(fix);
  if(p.pos&&Math.abs(p.pos.x)<420&&rvWet(p.pos.x,p.pos.z))p.pos.z=rvBank(p.pos.x,p.pos.z);}
 RVKEEP.stats={meshes:n,cols:nc};}
/* crossing: a walker whose target is on the other bank heads for the nearest bridge, crosses it, then carries on */
{const _w=walk;walk=function(n,tx,tz,spd,dt){
  if(n.swims||Math.abs(n.pos.x)>420||Math.abs(tx)>420||Math.abs(tz)>420)return _w.call(this,n,tx,tz,spd,dt);
  if(rvWet(tx,tz)){tz=rvBank(tx,tz);}
  const on=inBridge(n.pos.x,n.pos.z),tb=inBridge(tx,tz),sT=rvSide(tx,tz);
  if(on&&!tb){const ez=sT<0?on.z0-.9:on.z1+.9;if(rvSide(n.pos.x,n.pos.z)!==sT||Math.abs(n.pos.z-rivZ(n.pos.x))<16.5){const ex=clamp(n.pos.x,on.x0+.7,on.x1-.7);_w.call(this,n,ex,ez,spd,dt);return false;}}
  else if(!on&&!tb&&rvSide(n.pos.x,n.pos.z)!==sT){let best=null,bd=1e9;for(const b of BRIDGES){const d=Math.abs(b.c-n.pos.x)+Math.abs(b.c-tx);if(d<bd){bd=d;best=b;}}
   if(best){const sN=rvSide(n.pos.x,n.pos.z),ex=n.pos.x<best.c?best.x0+.7:best.x1-.7,ez=sN<0?best.z0+.6:best.z1-.6;_w.call(this,n,ex,ez,spd,dt);return false;}}
  return _w.call(this,n,tx,tz,spd,dt);};}
/* white water under the dam */
{const foam=[];scene.traverse(o=>{if(o.userData&&o.userData.foam!==undefined)foam.push(o);});
 DET.tick.push(dt=>{if(INSIDE||G.prison)return;const t=G.t;for(const f of foam){const k=.5+.5*Math.sin(t*2.3+f.userData.foam);f.material.opacity=.55;f.scale.setScalar(.85+.3*k);f.position.x+=dt*.6;if(f.position.x>DAMX+9)f.position.x=DAMX+2.4;}});}
/* cameras that lost their buildings to the river get a pole */
for(const c of CAMS){if(c.id!==6&&c.id!==7)continue;const back=-.22;const px=c.x-Math.sin(c.yaw)*back*-1,pz=c.z-Math.cos(c.yaw)*back*-1;const top=c.y+.05,base=inBridge(px,pz)?.1:0;cyl(.05,.06,top-base,M(0x5d646b,{metalness:.5,roughness:.5}),px,base+(top-base)/2,pz,scene,8);addCol(px-.08,px+.08,pz-.08,pz+.08,top);}

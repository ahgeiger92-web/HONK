/* ---------- MODELS · what the Story Tree's model studio made, worn by the game ----------
   game/models.js sets window.HONK_MODELS (the studio's Export, or ask Claude to send the models to the game):
     {goose:EDIT, people:{npcId:EDIT}, animals:{wildId:EDIT}, props:{key:{name,price,desc,adds:[ADD]}}}
     EDIT = {edits:{KEY:{p:[x,y,z],r:[x,y,z],s:[x,y,z],c:'#rrggbb',h:true}}, adds:[ADD]}
     ADD  = {prim,parent:KEY|'',p,r,s,c,rough,metal}  (a unit primitive: box, sphere, cylinder, cone, torus, capsule, wedge, plane)
   KEY is a node's path from the model's root, child indices joined with '/' ('' is the root itself). Both sides count every child,
   so the path the studio saw in its copy (mdGlb below exports the live model, nothing left out) is the path the game has.
   An edit's p/r/s are the node's own local values. A colour edit gives that mesh its own material first, so a recoloured hat
   on one person doesn't recolour everyone wearing the same paint sheet.
   Studio props show up in the NESTIA catalog on a page of their own, and land in the nest like the rest of the furniture.
   window.HONK_MODEL is what the studio drives through a frame: list() and glb(kind,id). ---------- */
const MD={on:!!window.HONK_MODELS,t:0};
function mdPath(root,key){let o=root;if(key)for(const i of String(key).split('/')){o=o&&o.children[+i];}return o||null;}
function mdGeo(prim){switch(prim){
 case 'sphere':return new THREE.SphereGeometry(.5,20,14);
 case 'cylinder':return new THREE.CylinderGeometry(.5,.5,1,20);
 case 'cone':return new THREE.ConeGeometry(.5,1,20);
 case 'torus':return new THREE.TorusGeometry(.4,.1,10,28);
 case 'capsule':{const pts=[];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI/2;pts.push(new THREE.Vector2(Math.cos(a)*.5,-.25+Math.sin(a)*.25));}for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;pts.push(new THREE.Vector2(Math.cos(a)*.5,.25+Math.sin(a)*.25));}return new THREE.LatheGeometry(pts,20);}
 case 'wedge':{const s=new THREE.Shape();s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(-.5,.5);s.closePath();const g=new THREE.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g;}
 case 'plane':return new THREE.PlaneGeometry(1,1);
 default:return new THREE.BoxGeometry(1,1,1);}}
function mdAdd(par,a){const m=new THREE.Mesh(mdGeo(a.prim),new THREE.MeshStandardMaterial({color:col(parseInt(String(a.c||'#cccccc').slice(1),16)),roughness:a.rough==null?.7:a.rough,metalness:a.metal||0,side:a.prim==='plane'?THREE.DoubleSide:THREE.FrontSide}));
 if(a.p)m.position.fromArray(a.p);if(a.r)m.rotation.set(a.r[0],a.r[1],a.r[2]);if(a.s)m.scale.fromArray(a.s);m.castShadow=true;m.receiveShadow=true;m.userData.mdAdd=1;par.add(m);return m;}
function mdApply(root,E){if(!root||!E||root.userData.mdDone===E)return;root.userData.mdDone=E;
 for(const k in E.edits||{}){const o=mdPath(root,k),e=E.edits[k];if(!o)continue;if(e.p)o.position.fromArray(e.p);if(e.r)o.rotation.set(e.r[0],e.r[1],e.r[2]);if(e.s)o.scale.fromArray(e.s);if(e.h)o.visible=false;
  if(e.c&&o.material){const c=parseInt(e.c.slice(1),16);o.material=Array.isArray(o.material)?o.material.map(m=>{m=m.clone();m.color&&m.color.set(c);return m;}):(()=>{const m=o.material.clone();m.color&&m.color.set(c);return m;})();}}
 for(const a of E.adds||[]){const par=mdPath(root,a.parent||'');if(par)mdAdd(par,a);}}
/* the goose, everyone with a name, the named animals: put on what the studio made, and again whenever a figure is rebuilt */
function mdTick(dt){if(!MD.on)return;MD.t-=dt;if(MD.t>0)return;MD.t=2;const H=window.HONK_MODELS;
 if(H.goose&&GLB.ok&&GLB.root)mdApply(GLB.root,H.goose);
 if(H.people)for(const n of NPCS)if(n.h&&n.h.g&&H.people[n.id])mdApply(n.h.g,H.people[n.id]);
 if(H.animals)for(const a of WILD)if(a.mesh&&a.mesh.g&&H.animals[a.id])mdApply(a.mesh.g,H.animals[a.id]);}
/* studio props in the NESTIA catalog: their own spread at the back, a little side view drawn from their parts */
if(window.HONK_MODELS&&HONK_MODELS.props){const PR=HONK_MODELS.props;
 for(const k in PR){const p=PR[k];if(!p||!(p.adds||[]).length)continue;const id='md_'+k;CATALOG.push([id,p.name||k,Math.max(1,Math.round(p.price||20)),p.desc||'Designed in Westhaven. Assembled by someone.']);
  /* the drawing: each part's box seen from the front, painted its colour */
  let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const bb=p.adds.map(a=>{const s=a.s||[1,1,1],q=a.p||[0,0,0];const r={x:q[0]-Math.abs(s[0])/2,y:q[1]-Math.abs(s[1])/2,w:Math.abs(s[0]),h:Math.abs(s[1]),c:a.c||'#ccc',round:/sphere|cylinder|capsule|torus/.test(a.prim)};x0=Math.min(x0,r.x);x1=Math.max(x1,r.x+r.w);y0=Math.min(y0,r.y);y1=Math.max(y1,r.y+r.h);return r;});
  const sc=Math.min(100/Math.max(.01,x1-x0),74/Math.max(.01,y1-y0)),ox=60-(x0+x1)/2*sc,oy=84;
  MAGART[id]=bb.map(r=>`<rect x="${(ox+r.x*sc).toFixed(1)}" y="${(oy-(r.y-y0+r.h)*sc).toFixed(1)}" width="${(r.w*sc).toFixed(1)}" height="${(r.h*sc).toFixed(1)}" rx="${r.round?(Math.min(r.w,r.h)*sc/2).toFixed(1):1}" fill="${esc(r.c)}" stroke="#222" stroke-width="1.2"/>`).join('');}
 const _mp=MAGPAGES;const ids=CATALOG.filter(c=>c[0].startsWith('md_'));
 if(ids.length){const extra=[];for(let i=0;i<ids.length;i+=4)extra.push({left:{h:'Studio Exclusives',sub:'Made by hand. Not ours. Not a goose’s either.',items:ids.slice(i,i+2)},right:{h:'Limited Run',sub:'One of one. Unless you order two.',items:ids.slice(i+2,i+4)}});
  MAGPAGES=()=>_mp().concat(extra.map(sp=>({left:{...sp.left,items:sp.left.items.slice()},right:{...sp.right,items:sp.right.items.slice()}})));}}
/* a studio prop arrives in the living room like any piece of furniture: the parts, a collider round them */
function mdFurn(id,g){const p=(window.HONK_MODELS&&HONK_MODELS.props||{})[id.slice(3)];if(!p)return;const h=new THREE.Group();h.position.set(NX(-3.2),0,NZ(.6));g.add(h);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,top=0;
 for(const a of p.adds||[]){mdAdd(h,a);const s=a.s||[1,1,1],q=a.p||[0,0,0];x0=Math.min(x0,q[0]-Math.abs(s[0])/2);x1=Math.max(x1,q[0]+Math.abs(s[0])/2);z0=Math.min(z0,q[2]-Math.abs(s[2])/2);z1=Math.max(z1,q[2]+Math.abs(s[2])/2);top=Math.max(top,q[1]+Math.abs(s[1])/2);}
 if(x1>x0&&top>.25)addCol(NX(-3.2)+x0,NX(-3.2)+x1,NZ(.6)+z0,NZ(.6)+z1,top);}
/* for the studio, through a frame: who's in town, and any of them (or the goose) exported whole as a GLB */
function mdRoot(kind,id){return kind==='goose'?GLB.root:kind==='animal'?(WILDID[id]&&WILDID[id].mesh.g):((NPCS.find(n=>n.id===id)||{}).h||{}).g;}
window.HONK_MODEL={
 list:()=>({goose:!!(GLB.ok&&GLB.root),people:NPCS.filter(n=>n.id&&n.name&&n.h&&n.h.g).map(n=>({id:n.id,name:n.name,role:n.role||''})),animals:WILD.filter(a=>!a.amb&&a.id&&a.mesh&&a.mesh.g).map(a=>({id:a.id,name:a.name,sp:a.sp}))}),
 /* which of these paths don't lead anywhere in the game: [[key,type]] in, the ones that miss out */
 check:(kind,id,keys)=>{const g=mdRoot(kind,id);return g?keys.filter(([k,t])=>{const o=mdPath(g,k);return !o||(t==='m'&&!o.isMesh);}):keys;},
 glb:async(kind,id)=>{if(!THREE.GLTFExporter)await new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/exporters/GLTFExporter.js';s.onload=res;s.onerror=rej;document.head.appendChild(s);});
  const g=mdRoot(kind,id);if(!g)throw new Error('not found');
  /* undo the studio's own changes first? No: the studio edits on top of what the game shows, so export as it stands. Outlines
     (back faces) can't be said in glTF: they go out named, and the studio hides them. Nothing is dropped, so paths match. */
  const ren=[];g.traverse(o=>{if(o.isMesh&&(o.userData.figOutline||o.material&&o.material.side===THREE.BackSide&&!o.isSkinnedMesh)){ren.push([o,o.name]);o.name='__outline';}if(o.isMesh&&o.userData.mdAdd){ren.push([o,o.name]);o.name='__studio';}});
  /* glTF can't say 'hidden' either (the hats and sunglasses not being worn): each node carries only its own path k (the loader wraps a mesh of several materials in a new group, so the studio can't count children) and hid:1, and its own userData comes back after */
  /* the figurine rig's joints have no names of their own: lend them some for the trip, so the studio can say Head instead of group */
  const h=kind==='person'?((NPCS.find(n=>n.id===id)||{}).h||{}):null;if(h&&h.legs&&h.arms){const nm=[[h.root,'Hips'],[h.chest,'Chest'],[h.neck,'Neck'],[h.head,'Head'],[h.fig&&h.fig.m,'Body']];
   [['L',0],['R',1]].forEach(([sd,i])=>{const l=h.legs[i],a=h.arms[i];nm.push([l.hip,'Hip'+sd],[l.knee,'Knee'+sd],[l.foot,'Foot'+sd],[a.sh,'Shoulder'+sd],[a.el,'Elbow'+sd],[a.hand,'Hand'+sd]);});
   for(const [o,n] of nm)if(o&&!o.name){ren.push([o,'']);o.name=n;}}
  const ud=[];(function w(o,k){ud.push([o,o.userData]);o.userData=o.visible?{k}:{k,hid:1};o.children.forEach((c,i)=>w(c,k?k+'/'+i:String(i)));})(g,'');
  const par=g.parent,pos=g.position.clone(),rot=g.rotation.clone(),scl=g.scale.clone();if(par)par.remove(g);g.position.set(0,0,0);g.rotation.set(0,0,0);if(kind==='goose')g.scale.set(1,1,1);g.updateMatrixWorld(true);
  try{return await new Promise(r=>new THREE.GLTFExporter().parse(g,r,{binary:true,onlyVisible:false}));}
  finally{if(par)par.add(g);g.position.copy(pos);g.rotation.copy(rot);g.scale.copy(scl);for(const [o,n] of ren)o.name=n;for(const [o,u] of ud)o.userData=u;}}};

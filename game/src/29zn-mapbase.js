/* ---------- the map is a photograph ----------
   The minimap and big map used to be drawn by hand (14-camera-hud-map.js), and every time the town changed the map didn't.
   Now, the first time a map is drawn, the town is rendered straight down onto the base canvas (x,z −300…300, MAPK px a metre)
   in 4×4 tiles through the main canvas, at noon, with no fog, sky, people, animals or cars. Labels and the orange
   enterable-building marks (mapMarkInteriors) go on top as before. Whatever is built, moved or knocked down is on the map. */
function mapBasePhoto(){const g=base.getContext('2d'),k=MAPK,span=MAPO*2,T=4,tm=span/T,px=Math.round(tm*k);
 const keep=[],hide=o=>{if(o&&o.visible){keep.push(o);o.visible=false;}};
 /* everything that moves: people (skinned), the goose, animals, cars */
 for(const o of scene.children){let sk=false;o.traverse(q=>{if(q.isSkinnedMesh)sk=true;});if(sk)hide(o);}
 const lists=[typeof cars!=='undefined'?cars:[],typeof PARKED!=='undefined'?PARKED:[],typeof WILD!=='undefined'?WILD.map(a=>a.mesh):[],typeof COWS!=='undefined'?COWS:[],typeof CRITS!=='undefined'?[...CRITS]:[]];
 for(const L of lists)for(const a of L){try{hide(a&&(a.g||a.mesh&&a.mesh.g||a.isObject3D&&a));}catch(e){}}
 hide(sky);
 const fog=scene.fog,lay=[];scene.fog=null;const sz=renderer.getSize(new THREE.Vector2()),pr=renderer.getPixelRatio(),sI=sun.intensity,sP=sun.position.clone(),sT=sun.target.position.clone(),hI=hemi.intensity,hc=hemi.color.clone(),hg=hemi.groundColor.clone(),exp=renderer.toneMappingExposure,sh=renderer.shadowMap.autoUpdate;
 scene.traverse(o=>{if(o.layers.mask===2){lay.push(o);o.layers.set(0);}});/* far-culled things come back for the picture */
 try{renderer.setPixelRatio(1);renderer.setSize(px,px,false);sun.intensity=2.4;hemi.intensity=.75;hemi.color.set(0xcfe3ff);hemi.groundColor.set(0x6b6a4a);renderer.toneMappingExposure=1.05;
  const cam=new THREE.OrthographicCamera(-tm/2,tm/2,tm/2,-tm/2,1,140);cam.up.set(0,0,-1);
  for(let i=0;i<T;i++)for(let j=0;j<Math.ceil((MAPO+MAPZ)/tm);j++){const cx=-MAPO+(i+.5)*tm,cz=-MAPO+(j+.5)*tm;cam.position.set(cx,90,cz);cam.lookAt(cx,0,cz);cam.updateProjectionMatrix();
   sun.position.set(cx+30,120,cz+45);sun.target.position.set(cx,0,cz);sun.target.updateMatrixWorld();renderer.shadowMap.needsUpdate=true;
   renderer.render(scene,cam);g.drawImage(renderer.domElement,0,0,px,px,i*px,j*px,px,px);}}
 catch(e){console.warn('map photo',e);}
 finally{renderer.setPixelRatio(pr);renderer.setSize(sz.x,sz.y,false);scene.fog=fog;sun.intensity=sI;sun.position.copy(sP);sun.target.position.copy(sT);hemi.intensity=hI;hemi.color.copy(hc);hemi.groundColor.copy(hg);renderer.toneMappingExposure=exp;
  for(const o of keep)o.visible=true;for(const o of lay)o.layers.set(1);}
 /* soften it a touch so the marks and labels read, then the names */
 g.fillStyle='rgba(20,28,18,.12)';g.fillRect(0,0,base.width,base.height);
 const X=x=>MAPO*k+x*k;g.font='bold 20px Inter, Arial';g.textAlign='center';g.lineWidth=4;g.strokeStyle='rgba(0,0,0,.55)';g.fillStyle='rgba(255,255,255,.92)';
 const lab=(t,x,z)=>{g.strokeText(t,X(x),X(z)+7);g.fillText(t,X(x),X(z)+7);};
 /* outside the town and the annex: dimmed, as the old map had it (the mountains are scenery, not places) */
 {/* a dim layer with the places cut out of it (destination-out, so overlapping places don't cancel each other as evenodd did) */
  const d=document.createElement('canvas');d.width=base.width;d.height=base.height;const q=d.getContext('2d');q.fillStyle='rgba(28,44,24,.62)';q.fillRect(0,0,d.width,d.height);q.globalCompositeOperation='destination-out';q.fillStyle='#000';
  const R=(x0,x1,z0,z1)=>q.fillRect(X(x0),X(z0),(x1-x0)*k,(z1-z0)*k);R(-EDGE_X,EDGE_X,-EDGE_N,EDGE_Z);R(ANX.x0,ANX.x1,ANX.z0,ANX.z1);R(NWX.x0,NWX.x1,NWX.z0,NWX.z1);R(PIT.x0,PIT.x1,PIT.z0,PIT.z1);R(BCH.x0,BCH.x1,BCH.z0,BCH.z1);R(CC.x0,CC.x1,CC.z0,CC.z1);R(HH.x0,HH.x1,HH.z0,HH.z1);
  q.lineWidth=(CCRD.hw*2+4)*k;q.lineJoin=q.lineCap='round';q.strokeStyle='#000';q.beginPath();CCRD.pts.forEach(([x,z],i)=>i?q.lineTo(X(x),X(z)):q.moveTo(X(x),X(z)));q.stroke();q.beginPath();HHRD.pts.forEach(([x,z],i)=>i?q.lineTo(X(x),X(z)):q.moveTo(X(x),X(z)));q.stroke();g.drawImage(d,0,0);}
 /* (12-11) names are icons now, drawn live on top of the map (29zp), not baked into the picture */}
{const _mm=mapMarkInteriors;let shot=false;mapMarkInteriors=function(){if(!shot){shot=true;mapBasePhoto();G.mapMarked=0;}return _mm();};}

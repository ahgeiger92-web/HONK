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
  for(let i=0;i<T;i++)for(let j=0;j<T;j++){const cx=-MAPO+(i+.5)*tm,cz=-MAPO+(j+.5)*tm;cam.position.set(cx,90,cz);cam.lookAt(cx,0,cz);cam.updateProjectionMatrix();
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
 g.save();g.beginPath();g.rect(0,0,base.width,base.height);g.rect(X(-EDGE_X),X(-EDGE_N),EDGE_X*2*k,(EDGE_N+EDGE_Z)*k);g.rect(X(ANX.x0),X(ANX.z0),(ANX.x1-ANX.x0)*k,(ANX.z1-ANX.z0)*k);g.rect(X(NWX.x0),X(NWX.z0),(NWX.x1-NWX.x0)*k,(NWX.z1-NWX.z0)*k);g.fillStyle='rgba(28,44,24,.62)';g.fill('evenodd');g.restore();
 /* each name fits its building: a narrow shop gets a smaller name, never one that runs into the next */
 const seen=new Set();for(const b of BIG){if(!b.name||seen.has(b.name))continue;seen.add(b.name);const r=BLDR.find(q=>b.x>q[0]-.5&&b.x<q[1]+.5&&b.z>q[2]-.5&&b.z<q[3]+.5);
  if(r&&INTL.some(I=>I.door&&I.door.x>r[0]-2.5&&I.door.x<r[1]+2.5&&I.door.z>r[2]-2.5&&I.door.z<r[3]+2.5))continue;/* enterable: painted orange and named by the places layer */
  let fs=20;if(r){const w=(r[1]-r[0])*k*.96;g.font=`bold ${fs}px Inter, Arial`;while(fs>9&&g.measureText(b.name).width>w){fs--;g.font=`bold ${fs}px Inter, Arial`;}}
  g.font=`bold ${fs}px Inter, Arial`;lab(b.name,b.x,b.z);}
 g.font='bold 20px Inter, Arial';
 lab('LAKE WESTHAVEN',LAKE.x,LAKE.z);lab('TRAIL',-14,-181);}
{const _mm=mapMarkInteriors;let shot=false;mapMarkInteriors=function(){if(!shot){shot=true;mapBasePhoto();G.mapMarked=0;}return _mm();};}

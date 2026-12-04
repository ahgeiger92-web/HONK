/* ---------- full-screen map ----------
   M (or `) opens a full-screen map over a blurred game. Drag to pan, scroll or +/− to zoom toward the cursor,
   click to set a waypoint, right-click to clear it, M or Esc to close. The legend on the left doubles as a set
   of filters (remembered per browser). The prison keeps its old round map. The same minimap canvas is moved
   into the overlay while it is open, so every helper that draws with mg (badges, quests, route) still works. */
const FM={on:false,base:1,drag:null,hover:null,cnt:{},off:{}};
const FMLAY=[
 ['route','Waypoint and route','#4fc3ff','⌖'],
 ['missions','Mission targets','#ff8a1f','▲'],
 ['quests','Side quests, jobs, errands','#f2c230','!'],
 ['friends','Friends and helpers','#2f9e5a','♥'],
 ['places','Place names','#d98c3a','A'],
 ['people','People','#ffffff','•'],
 ['animals','Animals','#ff4b3e','•'],
 ['cars','Traffic','#e8e4d8','▬'],
 ['crime','Your recent crimes','#ff3b30','✕']];
try{Object.assign(FM.off,JSON.parse(localStorage.getItem('honk.mapf')||'{}'));}catch(e){}
const FMB={x0:-EDGE_X-14,x1:ANX.x1+14,z0:Math.min(-EDGE_N-14,TERR.back-6),z1:EDGE_Z+14};
const FMEL=(()=>{const d=document.createElement('div');d.id='fmap';d.innerHTML=
 '<div id="fmleg"><div class="fmt">WESTHAVEN</div><div id="fmsub"></div><div id="fmrows"></div><div class="fmall"><button data-a="1">Show all</button><button data-a="0">Hide all</button></div></div>'+
 '<div id="fmzoom"><button data-z="in" title="Zoom in">+</button><button data-z="out" title="Zoom out">−</button><button data-z="c" title="Back to the goose">⌖</button><button data-z="all" title="Whole town">▢</button><span></span></div>'+
 '<div id="fmtip"></div><div id="fmhint"><b>Drag</b> move · <b>Scroll</b> zoom · <b>Click</b> waypoint · <b>Right-click</b> clear · <b>M</b> / <b>Esc</b> close</div>';
 document.body.appendChild(d);
 const st=document.createElement('style');st.textContent=
 '#fmap{display:none;position:fixed;inset:0;z-index:30;background:rgba(10,14,18,.38);backdrop-filter:blur(9px) saturate(.8);-webkit-backdrop-filter:blur(9px) saturate(.8);font-family:Inter,Arial,sans-serif;color:#fff}'+
 '#fmap canvas.fmc{position:absolute;inset:0;width:100vw!important;height:100vh!important;border-radius:0;cursor:grab}'+
 '#fmap canvas.fmc.grab{cursor:grabbing}'+
 '#fmleg{position:absolute;left:18px;top:18px;width:236px;max-height:calc(100vh - 80px);overflow:auto;padding:14px 12px;border-radius:14px;background:rgba(14,18,22,.82);border:1px solid rgba(255,255,255,.14);box-shadow:0 8px 30px rgba(0,0,0,.4)}'+
 '#fmleg .fmt{font:900 20px Inter,Arial;letter-spacing:.14em}#fmsub{font:600 12px Inter,Arial;opacity:.7;margin:2px 0 10px}'+
 '#fmrows button{display:flex;width:100%;align-items:center;gap:9px;padding:6px 6px;margin:1px 0;border:0;border-radius:8px;background:transparent;color:#fff;font:600 13px Inter,Arial;text-align:left;cursor:pointer}'+
 '#fmrows button:hover{background:rgba(255,255,255,.08)}#fmrows button.off{opacity:.38}#fmrows button.off i{filter:grayscale(1)}'+
 '#fmrows i{flex:none;display:inline-flex;align-items:center;justify-content:center;width:20px;height:20px;border-radius:50%;border:2px solid #111;font-style:normal;font-weight:900;font-size:11px;color:#111}'+
 '#fmrows em{margin-left:auto;font-style:normal;opacity:.6;font-size:12px}'+
 '.fmall{display:flex;gap:6px;margin-top:8px}.fmall button,#fmzoom button{border:1px solid rgba(255,255,255,.22);background:rgba(20,24,28,.85);color:#fff;border-radius:9px;cursor:pointer}'+
 '.fmall button{flex:1;padding:6px;font:700 12px Inter,Arial}'+
 '#fmzoom{position:absolute;right:18px;top:18px;display:flex;flex-direction:column;gap:6px;align-items:center}#fmzoom button{width:40px;height:40px;font:800 20px Inter,Arial}#fmzoom span{font:700 11px Inter,Arial;text-shadow:0 1px 3px #000}'+
 '#fmtip{position:absolute;display:none;pointer-events:none;padding:5px 9px;border-radius:8px;background:rgba(10,12,14,.92);font:700 12px Inter,Arial;white-space:nowrap;transform:translate(14px,-50%)}'+
 '#fmhint{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);padding:7px 14px;border-radius:20px;background:rgba(14,18,22,.8);font:500 12px Inter,Arial;white-space:nowrap}'+
 'body.fmopen #sbobj{visibility:hidden}'+
 '@media (max-width:700px){#fmleg{width:180px;font-size:12px}#fmhint{display:none}}';
 document.head.appendChild(st);return d;})();
function fmRows(){$('fmrows').innerHTML=FMLAY.map(([id,t,c,ch])=>`<button data-l="${id}" class="${FM.off[id]?'off':''}"><i style="background:${c}">${ch}</i>${t}<em>${FM.cnt[id]??''}</em></button>`).join('');}
function fmSave(){try{localStorage.setItem('honk.mapf',JSON.stringify(FM.off));}catch(e){}}
FMEL.addEventListener('click',e=>{const b=e.target.closest('[data-l]');if(b){FM.off[b.dataset.l]=!FM.off[b.dataset.l];fmSave();fmRows();return;}const a=e.target.closest('[data-a]');if(a){for(const [id] of FMLAY)FM.off[id]=a.dataset.a==='0';fmSave();fmRows();}});
function fmShow(id){return !FM.off[id];}
function fmWH(){return [innerWidth,innerHeight];}
function fmCenter(){if(MAPV.cx!==null)return [MAPV.cx,MAPV.cz];return MAPV.zoom<=1.01?[(FMB.x0+FMB.x1)/2-(innerWidth>900?125/FM.base:0),(FMB.z0+FMB.z1)/2]:[goose.pos.x,goose.pos.z];}
function fmSet(on){const wrap=$('mapwrap');if(on===FM.on)return;FM.on=on;document.body.classList.toggle('fmopen',on);
 if(on){FMEL.insertBefore(mm,FMEL.firstChild);mm.classList.add('fmc');wrap.style.display='none';FMEL.style.display='block';MAPV.zoom=2.2;MAPV.cx=goose.pos.x;MAPV.cz=goose.pos.z;fmRows();}
 else{wrap.insertBefore(mm,wrap.firstChild);mm.classList.remove('fmc','grab');wrap.style.display='';FMEL.style.display='none';$('fmtip').style.display='none';FM.drag=null;mm.width=mm.height=380;}}
{const _t=toggleBigMap;toggleBigMap=function(){_t.apply(this,arguments);fmSet(G.bigMap&&!G.prison);if(FM.on)$('mapwrap').classList.remove('big');};}
{const _k=mapK;mapK=function(){return FM.on?FM.base*MAPV.zoom:_k();};}
{const _c=mapCenter;mapCenter=function(){return FM.on?fmCenter():_c();};}
{const _d=drawMap;drawMap=function(){if(FM.on){if(G.prison||!G.bigMap){fmSet(false);if(G.bigMap)$('mapwrap').classList.add('big');}else return fmapDraw();}return _d.apply(this,arguments);};}
{const _b=mapBadge;mapBadge=function(px,pz,ch,c){if(!FM.on)return _b(px,pz,ch,c);if(!fmShow('quests'))return;FM.cnt.quests=(FM.cnt.quests||0)+1;const r=11;mg.fillStyle=c;mg.strokeStyle='#111';mg.lineWidth=2.5;mg.beginPath();mg.arc(px,pz,r,0,7);mg.fill();mg.stroke();mg.fillStyle='#fff';mg.font=`900 ${r*1.35|0}px Inter, Arial`;mg.textAlign='center';mg.textBaseline='middle';mg.fillText(ch,px,pz+1);mg.textBaseline='alphabetic';};}
// zoom toward a screen point (mapZoom works in the old 380px space, so the point is passed as an offset from its centre)
function fmZoom(f,mx,my){const [W,H]=fmWH();if(MAPV.cx===null){const [cx,cz]=fmCenter();MAPV.cx=cx;MAPV.cz=cz;}mapZoom(f,mx===undefined?undefined:190+(mx-W/2),my===undefined?undefined:190+(my-H/2));if(MAPV.zoom<=1.01){MAPV.cx=null;MAPV.cz=null;}fmZoomUI();}
function fmZoomUI(){FMEL.querySelector('#fmzoom span').textContent=MAPV.zoom.toFixed(1)+'×';}
function fmWorld(mx,my){const [W,H]=fmWH(),k=mapK(),[cx,cz]=fmCenter();return [cx+(mx-W/2)/k,cz+(my-H/2)/k];}
FMEL.addEventListener('mousedown',e=>{if(e.target.closest('#fmzoom')){e.stopPropagation();e.preventDefault();const z=e.target.closest('[data-z]');if(!z)return;const v=z.dataset.z;
  if(v==='in')fmZoom(1.5);else if(v==='out')fmZoom(1/1.5);else if(v==='c'){MAPV.zoom=Math.max(2.2,MAPV.zoom);MAPV.cx=goose.pos.x;MAPV.cz=goose.pos.z;fmZoomUI();}else{MAPV.zoom=1;MAPV.cx=null;MAPV.cz=null;fmZoomUI();}return;}
 if(e.target!==mm)return;e.preventDefault();e.stopPropagation();if(e.button===2){wpClear(true);return;}if(e.button!==0)return;const [cx,cz]=fmCenter();FM.drag={x:e.clientX,y:e.clientY,cx,cz,moved:false};},true);
FMEL.addEventListener('wheel',e=>{if(e.target!==mm)return;e.preventDefault();e.stopPropagation();fmZoom(e.deltaY<0?1.25:1/1.25,e.clientX,e.clientY);},{capture:true,passive:false});
FMEL.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('mousemove',e=>{if(!FM.on)return;const D=FM.drag;FM.mx=e.clientX;FM.my=e.clientY;if(!D)return;const dx=e.clientX-D.x,dy=e.clientY-D.y;if(Math.hypot(dx,dy)>5)D.moved=true;if(D.moved){mm.classList.add('grab');const k=mapK();MAPV.cx=D.cx-dx/k;MAPV.cz=D.cz-dy/k;}});
addEventListener('mouseup',e=>{const D=FM.drag;if(!D||!FM.on)return;FM.drag=null;mm.classList.remove('grab');if(!D.moved&&e.button===0){const [x,z]=fmWorld(e.clientX,e.clientY);wpSet(x,z,FM.hover&&!S.dev?FM.hover.t:'Map waypoint');}});
addEventListener('keydown',e=>{if(!FM.on)return;if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();toggleBigMap();}},true);
addEventListener('resize',()=>{if(FM.on)fmapDraw();});
// mission targets: the same list the old map marked
function fmMissions(mark){const todo=MISSIONS.filter(m=>!SAVE.done.includes(m.id)).slice(0,3).map(m=>m.id);
 for(const id of todo){if(id==='grid'){for(const cm of CAMS)if(!cm.broken)mark(cm.x,cm.z,'Security camera');continue;}if(id==='gang'){for(const f of FRIENDS)if(!f.follow)mark(f.pos.x,f.pos.z,f.name);continue;}
  const P=id==='timber'||id==='paint'||id==='geyser'?{x:161,z:85}:id==='megaphone'?{x:-4,z:-19.6}:missionPos(id);const m=MISSIONS.find(m=>m.id===id);if(P)mark(P.x,P.z,m&&m.name||'Mission');}}
function fmapDraw(){const [W,H]=fmWH(),dpr=Math.min(2,devicePixelRatio||1);if(mm.width!==Math.round(W*dpr)||mm.height!==Math.round(H*dpr)){mm.width=Math.round(W*dpr);mm.height=Math.round(H*dpr);}
 mg.setTransform(dpr,0,0,dpr,0,0);mapMarkInteriors();
 FM.base=Math.min(W/(FMB.x1-FMB.x0),H/(FMB.z1-FMB.z0))*.94;const k=mapK();
 // keep at least part of the town on screen
 if(MAPV.cx!==null){MAPV.cx=clamp(MAPV.cx,FMB.x0,FMB.x1);MAPV.cz=clamp(MAPV.cz,FMB.z0,FMB.z1);}
 const [CX,CZ]=fmCenter();const P2=(x,z)=>[W/2+(x-CX)*k,H/2+(z-CZ)*k];
 mg.clearRect(0,0,W,H);mg.fillStyle='rgba(30,46,26,.55)';mg.fillRect(0,0,W,H);mg.imageSmoothingQuality='high';
 {const [ax,ay]=P2(FMB.x0,FMB.z0),[bx,by]=P2(FMB.x1,FMB.z1);mg.save();mg.shadowColor='rgba(0,0,0,.55)';mg.shadowBlur=30;mg.fillStyle='#2c4426';mg.fillRect(ax,ay,bx-ax,by-ay);mg.restore();
  const s=MAPK,sx=(FMB.x0+MAPO)*s,sy=(FMB.z0+MAPO)*s;mg.drawImage(base,sx,sy,(FMB.x1-FMB.x0)*s,(FMB.z1-FMB.z0)*s,ax,ay,bx-ax,by-ay);}
 const cnt=FM.cnt={};const inc=id=>cnt[id]=(cnt[id]||0)+1;const hov=[];const near=(x,z,t,r=12)=>{hov.push([x,z,t,r]);};
 const dot=(x,z,r,f,ring)=>{const [px,pz]=P2(x,z);if(px<-10||px>W+10||pz<-10||pz>H+10)return;mg.fillStyle=f;mg.beginPath();mg.arc(px,pz,r,0,7);mg.fill();if(ring){mg.strokeStyle=ring;mg.lineWidth=1.5;mg.stroke();}};
 const rs=clamp(.6+MAPV.zoom*.25,.8,2.2);
 if(fmShow('cars'))for(const car of cars){const [px,pz]=P2(car.pos.x,car.pos.z);mg.save();mg.translate(px,pz);mg.rotate(-Math.atan2(car.dir.x,car.dir.z));mg.fillStyle='#e8e4d8';mg.strokeStyle='rgba(0,0,0,.5)';mg.lineWidth=1;const w=Math.max(3,(car.W||1.9)*k),l=Math.max(6,car.L*k);mg.fillRect(-w/2,-l/2,w,l);mg.strokeRect(-w/2,-l/2,w,l);mg.restore();inc('cars');near(car.pos.x,car.pos.z,car.label||'A car',8);}
 if(fmShow('places')){mg.textAlign='center';const fs=clamp(8+MAPV.zoom*1.6,10,15);mg.font=`700 ${fs}px Inter, Arial`;for(const I of INTL){if(!I.door||I.door.x<-500)continue;if(I.kind==='home'&&MAPV.zoom<2.6)continue;const [px,pz]=P2(I.door.x,I.door.z+(I.face||1)*-4);if(px<-60||px>W+60||pz<-20||pz>H+20)continue;
  const st=I.kind==='home'?reState(I.listing.id).st:null;const t=I.kind==='home'?`${I.listing.kind}${st==='own'?' (yours)':st==='sale'?' · '+money(I.listing.price):''}`:I.name;mg.lineWidth=3;mg.strokeStyle='rgba(0,0,0,.75)';mg.strokeText(t,px,pz);mg.fillStyle=I.kind==='home'?'#ffd58a':'#fff';mg.fillText(t,px,pz);inc('places');near(I.door.x,I.door.z,I.name||t,16);}}
 if(fmShow('crime'))detMapDraw(P2);if(fmShow('crime'))cnt.crime=(D10.log||[]).filter(e=>e.x!==undefined).slice(-30).length;
 if(fmShow('route'))wpDraw(P2);if(WP.on)inc('route');
 for(const n of NPCS){if(n.active===false)continue;const an=n.role==='animal';if(!fmShow(an?'animals':'people'))continue;const c=an?'#ff4b3e':n.state==='chase'||n.state==='escort'?'#ff6a4d':n.annoy>2?'#ffb357':'#ffffff';dot(n.pos.x,n.pos.z,2.6*rs,c,'rgba(0,0,0,.6)');inc(an?'animals':'people');near(n.pos.x,n.pos.z,(n.name||'Someone')+(n.state==='chase'?' (chasing you)':n.annoy>2?' (annoyed)':''),9);}
 if(fmShow('animals')){dot(DOG.pos.x,DOG.pos.z,2.4*rs,'#c98b4a','rgba(0,0,0,.6)');inc('animals');near(DOG.pos.x,DOG.pos.z,'Biscuit',9);}
 dot(NEST.x,NEST.z,4*rs,'#e9d29a','#5a4520');near(NEST.x,NEST.z,'Your nest',12);
 FM.cnt.quests=0;mapQuests((x,z)=>{const p=P2(x,z);near(x,z,'Quest or job',12);return p;});cnt.quests=FM.cnt.quests;FM.cnt=cnt;
 if(fmShow('friends')){const b=(x,z,ch,c,t)=>{const [px,pz]=P2(x,z);mg.fillStyle=c;mg.strokeStyle='#111';mg.lineWidth=2.5;mg.beginPath();mg.arc(px,pz,11,0,7);mg.fill();mg.stroke();mg.fillStyle='#fff';mg.font='900 14px Inter, Arial';mg.textAlign='center';mg.textBaseline='middle';mg.fillText(ch,px,pz+1);mg.textBaseline='alphabetic';inc('friends');near(x,z,t,13);};
  if(FRANK.active!==false)b(FRANK.pos.x,FRANK.pos.z,'?','#2ec4b6','Frank: mission hints');for(const f of FRIENDS)b(f.pos.x,f.pos.z,'♥','#27ae60',f.name+' (friend)');b(REOFFICE.door.x,REOFFICE.door.z-5,'⌂','#2f6b49','Sterling Realty');if(HOME.own){const d=REI[HOME.own].door;b(d.x,d.z,'★','#e7a64a','Your house');}}
 if(fmShow('missions'))fmMissions((x,z,t)=>{const [px,pz]=P2(x,z);mg.fillStyle='#ff8a1f';mg.strokeStyle='#3a1a00';mg.lineWidth=2;mg.beginPath();mg.moveTo(px,pz-18);mg.lineTo(px+10,pz-3);mg.lineTo(px-10,pz-3);mg.closePath();mg.fill();mg.stroke();inc('missions');near(x,z-1,t,14);});
 // the goose
 {const gp=DRV.car?DRV.car.pos:goose.pos;let [gx,gz]=P2(gp.x,gp.z);const pul=(G.t*1.3)%1;mg.strokeStyle=`rgba(255,138,31,${1-pul})`;mg.lineWidth=3;mg.beginPath();mg.arc(gx,gz,12+pul*22,0,7);mg.stroke();
  const off=gx<20||gx>W-20||gz<20||gz>H-20;gx=clamp(gx,20,W-20);gz=clamp(gz,20,H-20);mg.save();mg.translate(gx,gz);if(off)mg.scale(.8,.8);mg.rotate(-(DRV.car?DRV.car.hd:goose.h)+Math.PI);mg.fillStyle='#fff';mg.strokeStyle='#ff8a1f';mg.lineWidth=3;mg.beginPath();mg.moveTo(0,-15);mg.lineTo(10,11);mg.lineTo(0,6);mg.lineTo(-10,11);mg.closePath();mg.fill();mg.stroke();mg.restore();near(gp.x,gp.z,'You',14);}
 // compass
 mg.fillStyle='rgba(14,18,22,.8)';mg.beginPath();mg.arc(W-38,H-70,20,0,7);mg.fill();mg.fillStyle='#fff';mg.font='800 15px Inter, Arial';mg.textAlign='center';mg.textBaseline='middle';mg.fillText('N',W-38,H-71);mg.textBaseline='alphabetic';
 // hover tooltip
 const tip=$('fmtip');FM.hover=null;if(FM.mx!==undefined&&!FM.drag){let best=null,bd=1e9;for(const [x,z,t,r] of hov){const [px,pz]=P2(x,z),d=Math.hypot(px-FM.mx,pz-FM.my);if(d<r&&d<bd){bd=d;best=t;}}
  if(best){FM.hover={t:best};tip.style.display='block';tip.style.left=FM.mx+'px';tip.style.top=FM.my+'px';if(tip._t!==best){tip._t=best;tip.textContent=best;}}else tip.style.display='none';}
 const sub=$('fmsub'),s=`Day ${G.day||1} · ${fmtTime(G.time)}`;if(sub._s!==s){sub._s=s;sub.textContent=s;}
 if(!FM.rowT||G.t-FM.rowT>.5){FM.rowT=G.t;for(const b of FMEL.querySelectorAll('#fmrows button')){const em=b.querySelector('em'),v=FM.off[b.dataset.l]?'':String(cnt[b.dataset.l]||0);if(em.textContent!==v)em.textContent=v;}}
 fmZoomUI();}

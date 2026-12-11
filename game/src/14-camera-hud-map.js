/* ---------- camera ---------- */
const cam={yaw:0,pitch:.34,lastMouse:-9,pos:V(0,30,40)};const ray=new THREE.Raycaster();
/* ---------- aiming: hold right mouse for an over-the-shoulder view with a crosshair ----------
   The crosshair point comes from marching the camera's centre ray through the collision world (CL boxes, people, cars).
   While holding something, the launch angle is solved so the throw lands on the crosshair, and the arc is previewed. */
const AIM={k:0,fwd:V(0,0,1),pt:V(),sol:null,dots:null,ring:null,N:48};
const _aD=new THREE.Vector3(),_aP=new THREE.Vector3(),_aL=new THREE.Vector3(),_aS=new THREE.Vector3(),_aV=new THREE.Vector3();
function aimActive(){return !!(G.aim||keys.KeyH)&&!FB.on&&!WR.on&&G.started&&!DRV.car&&!goose.rag&&!G.paused&&!G.dlg&&!G.tab&&!(G.cut>0)&&!goose.sleep;}
function aimSolid(p){if(p.y<=groundY(p.x,p.z))return true;for(const c of CL){if(c.h<=0||p.x<c.x0||p.x>c.x1||p.z<c.z0||p.z>c.z1)continue;if(p.y<colTop(c,p.x,p.z))return true;}return false;}
function aimWho(p){for(const n of NPCS){if(n.active===false)continue;if(Math.hypot(n.pos.x-p.x,n.pos.z-p.z)<.45&&p.y>n.pos.y&&p.y<n.pos.y+(n.h2||1.85))return n;}return null;}
function aimThrowSpeed(o){const k=(EQ('sweatband')?1.9:1)/(1+Math.max(0,o.mass-.4)*.35),fris=o.kind==='frisbee';
 const sp=(fris?12:7.5)*k+Math.max(0,goose.speed)*.7,vy=(fris?2.2:3.4)*Math.min(1.2,k+.2)+(goose.air?1:0);return {S:Math.hypot(sp,vy)*(fris?1:1.6),fris};}
// same integration as objUpdate's thrown branch. Returns closest approach to the target; fills the preview if asked.
function aimSim(L,vx,vy,vz,fris,tgt,rec,flat){const p=_aS.copy(L),v=_aV.set(vx,vy,vz),dt=1/60;let best=1e9,who=null,n=0;
 for(let i=0;i<200;i++){if(fris&&p.y>.08){v.y-=(v.y>0?10:3.2)*dt;v.y=Math.max(v.y,-1.6);v.x*=Math.exp(-.25*dt);v.z*=Math.exp(-.25*dt);v.y+=18*dt;}
  v.y-=18*dt;p.addScaledVector(v,dt);const d=p.distanceTo(tgt);if(d<best)best=d;
  if(rec){if(i%3===0&&n<AIM.N)AIM.dots.geometry.attributes.position.setXYZ(n++,p.x,p.y,p.z);if(v.length()>2.5&&(who=aimWho(p)))break;if(aimSolid(p))break;}
  else if(p.y<=groundY(p.x,p.z))break;}
 if(rec){AIM.land.copy(p);AIM.who=who;AIM.n=n;}return flat?Math.hypot(p.x-tgt.x,p.z-tgt.z):best;}
function aimInit(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(AIM.N*3),3));
 AIM.dots=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.09,transparent:true,opacity:.85,depthWrite:false}));AIM.dots.frustumCulled=false;scene.add(AIM.dots);
 AIM.ring=new THREE.Mesh(new THREE.RingGeometry(.22,.32,28),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));AIM.ring.rotation.x=-Math.PI/2;scene.add(AIM.ring);AIM.land=V();}
function aimUpdate(){const on=AIM.k>.6&&aimActive(),xh=$('xhair');xh.classList.toggle('hidden',!on);$('lock').style.visibility=on?'hidden':'';
 if(!AIM.dots)aimInit();AIM.dots.visible=AIM.ring.visible=false;AIM.sol=null;if(!on)return;
 camera.getWorldDirection(_aD);const P=AIM.pt.copy(camera.position);let who=null,hit=false;
 const s0=Math.max(.6,camera.position.distanceTo(goose.pos)-.4);const sh=Math.sin(goose.h),ch=Math.cos(goose.h);for(let s=s0;s<45;s+=.3){P.copy(camera.position).addScaledVector(_aD,s);if((P.x-goose.pos.x)*sh+(P.z-goose.pos.z)*ch<.4)continue;if(aimSolid(P)){hit=true;break;}if((who=aimWho(P)))break;}
 const o=goose.holding;let far=false;
 if(o&&!o.worn){const {S,fris}=aimThrowSpeed(o),t=billTip(),f=fwd(),L=_aL.set(t.x+f.x*.2,Math.max(t.y-.1,.5),t.z+f.z*.2);
  const dx=P.x-L.x,dz=P.z-L.z,dh=Math.hypot(dx,dz)||1,ux=dx/dh,uz=dz/dh,flat=P.y<groundY(P.x,P.z)+.25;let best=null;
  for(let th=-.4;th<=1.3;th+=.05){const e=aimSim(L,ux*S*Math.cos(th),S*Math.sin(th),uz*S*Math.cos(th),fris,P,false,flat);if(!best||e<best.e-.05)best={e,th};if(e<.25)break;}
  for(let th=best.th-.045;th<=best.th+.045;th+=.009){const e=aimSim(L,ux*S*Math.cos(th),S*Math.sin(th),uz*S*Math.cos(th),fris,P,false,flat);if(e<best.e)best={e,th};}
  const c=Math.cos(best.th);AIM.sol={o,vx:ux*S*c,vy:S*Math.sin(best.th),vz:uz*S*c};far=best.e>1.2;
  aimSim(L,AIM.sol.vx,AIM.sol.vy,AIM.sol.vz,fris,P,true);const pa=AIM.dots.geometry.attributes.position;for(let i=AIM.n;i<AIM.N;i++)pa.setXYZ(i,AIM.land.x,AIM.land.y,AIM.land.z);pa.needsUpdate=true;
  AIM.dots.visible=true;AIM.ring.visible=true;AIM.ring.position.set(AIM.land.x,Math.max(groundY(AIM.land.x,AIM.land.z),AIM.land.y)+.03,AIM.land.z);if(AIM.who)who=AIM.who;}
 xh.classList.toggle('on',!!who);xh.classList.toggle('far',far||(!hit&&!who&&!o));AIM.target=who;}
function camUpdate(dt){const aimOn=aimActive();if(aimOn&&dt>0){goose.h+=cam.yaw;cam.yaw=0;}else cam.pitch=Math.max(cam.pitch,-.15);
 AIM.k=approach(AIM.k,aimOn?1:0,dt*6);
 if(!aimOn&&G.t-cam.lastMouse>2.5&&Math.abs(goose.speed)>.5)cam.yaw*=Math.exp(-1.6*dt);
 const dc=DRV.car;const a=(dc?dc.hd:goose.h)+cam.yaw+Math.PI;const tgt=dc?V(dc.pos.x,1.3,dc.pos.z):V(goose.pos.x,goose.pos.y+.75*Math.max(1,modv('gsize')*.8),goose.pos.z);const dd=dc?(dc.type==='bus'?14:9.5):S.dist*(goose.inStore?.7:1)*Math.max(1,modv('gsize')*.75);if(dc&&G.t-cam.lastMouse>1.5)cam.yaw*=Math.exp(-3*dt);
 const want=V(tgt.x+Math.sin(a)*Math.cos(cam.pitch)*dd,tgt.y+Math.sin(cam.pitch)*dd+.4,tgt.z+Math.cos(a)*Math.cos(cam.pitch)*dd);
 const dir=want.clone().sub(tgt);const len=dir.length();dir.normalize();ray.set(tgt,dir);ray.far=len;const hit=ray.intersectObjects(blockers,false);if(hit.length)want.copy(tgt).addScaledVector(dir,Math.max(.6,hit[0].distance-.35));
 want.y=Math.max(want.y,groundY(want.x,want.z)+.3);
 if(INSIDE&&INSIDE.w&&!dc){const I=INSIDE;want.x=clamp(want.x,I.X(-I.w/2+.35),I.X(I.w/2-.35));want.z=clamp(want.z,I.Z(-I.d/2+.35),I.Z(I.d/2+.2));want.y=Math.min(want.y,2.85);}
 // over-the-shoulder: pivot just above the goose's right shoulder, camera 2.3 m behind it along the aim direction
 let look=tgt;const e=AIM.k*AIM.k*(3-2*AIM.k);
 if(e>0&&!dc){const A=goose.h+cam.yaw,ap=cam.pitch-.25,cp=Math.cos(ap);AIM.fwd.set(Math.sin(A)*cp,-Math.sin(ap),Math.cos(A)*cp);
  const piv=V(goose.pos.x-Math.cos(A)*.55,goose.pos.y+.95,goose.pos.z+Math.sin(A)*.55),aw=piv.clone().addScaledVector(AIM.fwd,-2.3);
  const d2=aw.clone().sub(piv),l2=d2.length();d2.normalize();ray.set(piv,d2);ray.far=l2;const h2=ray.intersectObjects(blockers,false);if(h2.length)aw.copy(piv).addScaledVector(d2,Math.max(.3,h2[0].distance-.25));
  aw.y=Math.max(aw.y,groundY(aw.x,aw.z)+.2);want.lerp(aw,e);look=tgt.clone().lerp(piv.addScaledVector(AIM.fwd,20),e);}
 cam.pos.lerp(want,1-Math.exp(-(aimOn&&AIM.k>=1?40:e>0?16:9)*dt));camera.position.copy(cam.pos);if(G.shake>0){G.shake-=dt;camera.position.x+=rand(-1,1)*G.shake*.4;camera.position.y+=rand(-1,1)*G.shake*.4;}camera.lookAt(look);
 const fov=55-14*e;if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}
 aimUpdate();}
let menuA=0;function menuCam(dt){menuA+=dt*.05;const r=48;camera.position.set(Math.sin(menuA)*r,24,Math.cos(menuA)*r);camera.lookAt(0,0,0);}

/* ---------- time of day ---------- */
const DAY={top:new THREE.Color(0x4f86d0),bot:new THREE.Color(0xdbe7ee)},DUSK={top:new THREE.Color(0x3b5a9a),bot:new THREE.Color(0xf2a86a)},NIGHT={top:new THREE.Color(0x070d1c),bot:new THREE.Color(0x1a2436)};
const _c1=new THREE.Color(),_c2=new THREE.Color();
function fmtTime(t){const h=Math.floor(t)%24,m=Math.floor((t%1)*60);return `${(h%12)||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`;}
/* ---------- time speed: 1 game minute = 2 real seconds at 1x; 2x, 3x and 5x like the Sims ---------- */
const TSPEEDS=[1,2,3,120];/* the last one is fast-forward: 1 game hour per real second */G.speed=1;
function setSpeed(v){v=TSPEEDS.includes(v)?v:1;if(v===G.speed)return;G.speed=v;tspeedUI();sTone(null,500+v*80,600+v*90,.06,'triangle',.06);}
function speedStep(d){const i=TSPEEDS.indexOf(G.speed);setSpeed(TSPEEDS[clamp(i+d,0,TSPEEDS.length-1)]);}
function tspeedUI(){let e=$('tspeed');if(!e){e=document.createElement('div');e.id='tspeed';$('clock').appendChild(e);const st=document.createElement('style');st.textContent=`#clock{flex-wrap:wrap;row-gap:6px}#tspeed{flex-basis:100%;display:flex;gap:4px;align-items:center}#tspeed button{flex:1;min-height:0;padding:3px 0;border-radius:6px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#f3ece0;font:800 12px Inter,Arial;cursor:pointer;pointer-events:auto}#tspeed button.on{background:#f2c230;color:#1a1a1a;border-color:#f2c230}#tspeed small{font:700 10px Inter,Arial;color:var(--dim);margin-right:2px}`;document.head.appendChild(st);
  e.addEventListener('mousedown',ev=>{ev.stopPropagation();const b=ev.target.closest('[data-sp]');if(b)setSpeed(+b.dataset.sp);});}
 e.innerHTML=`<small>SPEED</small>`+TSPEEDS.map(v=>`<button data-sp="${v}" class="${v===G.speed?'on':''}" title="${v>3?'Fast forward: 1 game hour per second':v+'× speed'}">${v>3?'▶▶▶▶':'▶'.repeat(v)}</button>`).join('');}
function timeUpdate(dt){if(!G._tsui&&$('clock')){G._tsui=1;tspeedUI();}if(!TSPEEDS.includes(G.speed))G.speed=1;if(!isFinite(G.time))G.time=7.5;const rate=G.speed/(120*modv('dayLen'));G.hourRate=rate;G.time=(G.time+dt*rate)%24;const t=G.time;const ang=(t-6)/12*Math.PI;const el=Math.sin(ang);
 const day=clamp(el*2.2+.15,0,1),dusk=clamp(1-Math.abs(el)*3.2,0,1)*(el>-.25?1:0);
 _c1.copy(NIGHT.top).lerp(DAY.top,day).lerp(DUSK.top,dusk*.6);_c2.copy(NIGHT.bot).lerp(DAY.bot,day).lerp(DUSK.bot,dusk*.75);skyU.top.value.copy(_c1);skyU.bot.value.copy(_c2);scene.fog.color.copy(_c2).convertSRGBToLinear();
 const sd=el>-.05?V(-Math.cos(ang),Math.max(el,.06),.45).normalize():V(.3,.8,-.4).normalize();skyU.sunDir.value.copy(sd);
 sun.color.copy(col(0x9fb4e8)).lerp(col(0xffc58a),clamp(day*2,0,1)).lerp(col(0xfff3e0),clamp(el*2,0,1));sun.intensity=el>-.05?.3+2.3*day:.28;
 hemi.color.copy(col(0x8fb0ff)).lerp(col(0xcfe3ff),day);hemi.groundColor.copy(col(0x1a1c22)).lerp(col(0x6b6a4a),day);hemi.intensity=.22+.5*day;if(INSIDE&&INSIDE.w){const A=INSIDE.amb||[0xfff2e0,0xcdbca4,1.55];hemi.color.copy(col(A[0]));hemi.groundColor.copy(col(A[1]));hemi.intensity=A[2];sun.intensity=0;}// rooms have their own lamps and no sun (it leaked through the shell in stripes): lit evenly, day or night
 sun.position.set(goose.pos.x+sd.x*80,sd.y*80,goose.pos.z+sd.z*80);sun.target.position.copy(goose.pos);
 const night=1-day;for(const m of windowMats)m.emissiveIntensity=night*(m.map===TX.office?.9:.8);bulbM.emissiveIntensity=night*3;for(const l of lampLights)l.intensity=night*1.6;detLamps(night);
 renderer.toneMappingExposure=1.05+night*.25;sky.position.copy(camera.position);
 $('time').textContent=fmtTime(t);$('day').textContent=(goose.sleep?'SLEEPING · ':'')+(G.prison?'':dowName()+' · ')+(G.prison?'COUNTY DETENTION · '+PNAMES[pPeriod(t)]:(t<5||t>=21?'NIGHT':t<8?'MORNING':t<17?wxWord():(WX.kind==='clear'?'EVENING':wxWord())));}

/* ---------- HUD ---------- */
const MAPK=4,MAPO=300;const mm=$('minimap'),mg=mm.getContext('2d');const base=document.createElement('canvas');base.width=base.height=MAPO*2*MAPK;
{const g=base.getContext('2d'),k=MAPK,o=MAPO*MAPK;const X=x=>o+x*k;g.fillStyle='#3d5a32';g.fillRect(0,0,base.width,base.height);g.fillStyle='#2c4426';g.fillRect(X(-EDGE_X-30),X(-EDGE_N-30),(EDGE_X+30)*2*k,(EDGE_N+EDGE_Z+60)*k);g.fillStyle='#2c4426';g.fillRect(X(ANX.x0),X(ANX.z0-30),(ANX.x1+30-ANX.x0)*k,(ANX.z1+60-ANX.z0)*k);g.fillStyle='#3d5a32';g.fillRect(X(-EDGE_X),X(-EDGE_N),EDGE_X*2*k,(EDGE_N+EDGE_Z)*k);g.fillRect(X(ANX.x0-1),X(ANX.z0),(ANX.x1-ANX.x0+1)*k,(ANX.z1-ANX.z0)*k);g.fillStyle='#53524e';for(const r of RRECT)g.fillRect(X(r.x0),X(r.z0),(r.x1-r.x0)*k,(r.z1-r.z0)*k);g.fillStyle='#53524e';g.fillRect(X(-126),X(93.5),64*k,7*k);g.beginPath();g.arc(X(-126),X(97),8.5*k,0,7);g.fill();g.fillStyle='#b9b2a4';for(const b of BLDR)g.fillRect(X(b[0]),X(b[2]),(b[1]-b[0])*k,(b[3]-b[2])*k);g.fillStyle='#c9c2b2';for(const h of HOUSES)if(h.merged)g.fillRect(X(h.x-5),X(h.z-4),10*k,8*k);
 g.fillStyle='#53524e';g.fillRect(X(-RX-RW/2),X(-RZ-RW/2),(2*RX+RW)*k,(2*RZ+RW)*k);g.fillStyle='#3d5a32';g.fillRect(X(-RX+RW/2),X(-RZ+RW/2),(2*RX-RW)*k,(2*RZ-RW)*k);
 g.fillStyle='#53524e';g.fillRect(X(31.5),X(32),18.5*k,20*k);
 g.strokeStyle='#a08a62';g.lineWidth=2*k;g.beginPath();TRAIL.forEach(([x,z],i)=>i?g.lineTo(X(x),X(z)):g.moveTo(X(x),X(z)));g.stroke();
 g.fillStyle='#3e7d8a';for(const P of WATERS){g.beginPath();g.ellipse(X(P.x),X(P.z),P.rx*k,P.rz*k,0,0,7);g.fill();}
 /* the river, its bridges and the dam */
 g.fillStyle='#3e7d8a';g.beginPath();for(let x=-EDGE_X-30;x<=ANX.x1+30;x+=4)g.lineTo(X(x),X(rivZ(x)-13.6));for(let x=ANX.x1+30;x>=-EDGE_X-30;x-=4)g.lineTo(X(x),X(rivZ(x)+13.6));g.closePath();g.fill();
 g.fillStyle='#53524e';for(const b of BRIDGES)g.fillRect(X(b.x0),X(b.z0),(b.x1-b.x0)*k,(b.z1-b.z0)*k);g.fillStyle='#d8d2c6';g.fillRect(X(DAMX-1.5),X(rivZ(DAMX)-15),3*k,30*k);
 g.fillStyle='#53524e';g.fillRect(X(108),X(-153.6),62*k,30*k);g.fillStyle='#b9b2a4';for(const [x0,x1,z0,z1] of [[10,40,-150,-136],[58,92,-152,-132],[108,170,-186,-154]])g.fillRect(X(x0),X(z0),(x1-x0)*k,(z1-z0)*k);
 g.fillStyle='#c9c2b2';for(const x of NHX)g.fillRect(X(x-5),X(NHZ-4),10*k,8*k);for(const x of SHX)g.fillRect(X(x-5),X(SHZ-4),10*k,8*k);
 g.fillStyle='#b08560';g.fillRect(X(8),X(37),22*k,14*k);g.fillStyle='#9a6a4a';g.fillRect(X(-13),X(37.5),10*k,8*k);g.fillStyle='#b9b2a4';g.fillRect(X(-172),X(22),12*k,9*k);g.fillRect(X(-160),X(25),3*k,3*k);g.fillStyle='#b33a2e';g.fillRect(X(166),X(80),6*k,6*k);g.fillStyle='#8a96a3';g.fillRect(X(156),X(30),14*k,14*k);g.fillStyle='#b9b2a4';g.fillRect(X(-103.5),X(12.5),8*k,7*k);
 g.fillStyle='#2f4a28';for(const h of HEDGES)g.fillRect(X(h.x0),X(h.z0),(h.x1-h.x0)*k,(h.z1-h.z0)*k);
 g.font='bold 20px Inter, Arial';g.fillStyle='rgba(255,255,255,.8)';g.textAlign='center';for(const b of BIG)g.fillText(b.name,X(b.x),X(b.z)+7);g.fillText('MARKET',X(19),X(44.5));g.fillText('TAVERN',X(-8),X(42));g.fillText('CHURCH',X(-164),X(27));g.fillText('HARDWARE',X(53),X(21));g.fillText('OFFICE',X(53),X(1));g.fillText('POND',X(POND.x),X(POND.z)+14);g.fillText('LAKE WESTHAVEN',X(LAKE.x),X(LAKE.z)+7);g.fillText('TRAIL',X(-44),X(-133));g.fillText('GARDEN CTR',X(25),X(-142));g.fillText('COMMUNITY CTR',X(75),X(-141));g.fillText('MALL',X(139),X(-169));g.fillText('SCHOOL',X(-112),X(-75));}
/* ---------- waypoints and road directions ----------
   Click the big map to set a waypoint (right-click or K clears it), or use "Set waypoint" in the Missions / Side quests
   tabs. The route follows the road graph (NAV) and is drawn on both maps, with distance and the next turn under the minimap. */
const WP={on:false,x:0,z:0,label:'',route:[],len:0,t:0,beam:null};
function wpSet(x,z,label){WP.on=true;WP.x=x;WP.z=z;WP.label=label||'Waypoint';WP.t=0;wpRoute();
 if(!WP.beam){const m=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,70,10,1,true),new THREE.MeshBasicMaterial({color:0x4fc3ff,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=3;scene.add(m);WP.beam=m;}
 WP.beam.visible=true;WP.beam.position.set(x,35,z);toast(`<em>Waypoint set</em>${esc(WP.label)} · ${Math.round(WP.len)} m`);sTone(null,660,990,.12,'sine',.08);}
function wpClear(say){if(!WP.on)return;WP.on=false;WP.route=[];if(WP.beam)WP.beam.visible=false;$('wphud').style.display='none';if(say)toast('<em>Waypoint cleared.</em>');}
function wpRoute(){const g=goose.pos,straight=Math.hypot(WP.x-g.x,WP.z-g.z);let pts=[{x:g.x,z:g.z}];
 if(straight>22&&!G.prison&&!INSIDE){const N=NAV.nodes,s=NAV.near(g.x,g.z),t=NAV.near(WP.x,WP.z),d=NAV.distFrom(t);let cur=s;const seen=new Set([s]);pts.push(N[s]);
  for(let i=0;i<600&&cur!==t;i++){let best=-1,bd=d[cur];for(const v of NAV.adj[cur])if(d[v]<bd&&!seen.has(v)){bd=d[v];best=v;}if(best<0)break;seen.add(best);cur=best;pts.push(N[best]);}}
 pts.push({x:WP.x,z:WP.z});
 // drop zig-zag samples that sit on a straight line
 const out=[pts[0]];for(let i=1;i<pts.length-1;i++){const a=out[out.length-1],b=pts[i],c=pts[i+1];const cr=(b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x);if(Math.abs(cr)>.6)out.push(b);}out.push(pts[pts.length-1]);
 WP.route=out;WP.len=0;for(let i=1;i<out.length;i++)WP.len+=Math.hypot(out[i].x-out[i-1].x,out[i].z-out[i-1].z);}
function wpTurn(){const r=WP.route;let acc=0;for(let i=1;i<r.length-1;i++){const a=r[i-1],b=r[i],c=r[i+1];acc+=Math.hypot(b.x-a.x,b.z-a.z);
  const ax=b.x-a.x,az=b.z-a.z,bx=c.x-b.x,bz=c.z-b.z,la=Math.hypot(ax,az)||1,lb=Math.hypot(bx,bz)||1,cos=(ax*bx+az*bz)/(la*lb);if(cos<.75){const cr=ax*bz-az*bx;return `${cos<-.5?'Turn around':cr>0?'Turn right':'Turn left'} in ${Math.max(5,Math.round(acc/5)*5)} m`;}}
 return 'Straight on';}
function wpUpdate(dt){const h=$('wphud');if(!WP.on||!G.started){if(h)h.style.display='none';return;}WP.t-=dt;if(WP.t<=0){WP.t=.5;wpRoute();}
 const d=Math.hypot(WP.x-goose.pos.x,WP.z-goose.pos.z);if(d<6&&!G.prison){toast(`<em>You have arrived.</em>${esc(WP.label)}`);wpClear();return;}
 WP.beam.material.opacity=clamp(d/60,.08,.32);h.style.display='block';h.innerHTML=`<b>${esc(WP.label)}</b> · ${Math.round(WP.len)} m<br>${wpTurn()}`;}
function wpDraw(P2){if(!WP.on)return;const r=WP.route;if(r.length>1){mg.lineJoin=mg.lineCap='round';for(const [w,c] of [[G.bigMap?7:9,'rgba(10,30,50,.85)'],[G.bigMap?4:5,'#4fc3ff']]){mg.lineWidth=w;mg.strokeStyle=c;mg.beginPath();r.forEach((p,i)=>{const [x,y]=P2(p.x,p.z);i?mg.lineTo(x,y):mg.moveTo(x,y);});mg.stroke();}}
 const [px,py]=P2(WP.x,WP.z);mg.fillStyle='#4fc3ff';mg.strokeStyle='#0a1e32';mg.lineWidth=2.5;mg.beginPath();mg.moveTo(px,py);mg.arc(px,py-13,8,Math.PI*.8,Math.PI*2.2);mg.closePath();mg.fill();mg.stroke();mg.fillStyle='#0a1e32';mg.beginPath();mg.arc(px,py-13,3,0,7);mg.fill();}
// where each mission happens (for the "Set waypoint" buttons)
function missionPos(id){const P={sandwich:()=>ED.pos,home:()=>({x:-24,z:-34}),grocery:()=>({x:19,z:36}),traffic:()=>({x:0,z:-RZ}),dog:()=>DOG.pos,hat:()=>GARY.pos,order:()=>({x:-4,z:-11}),duet:()=>STAGE,rails:()=>({x:TRAIN.cx,z:TRAIN.cz}),conductor:()=>({x:TRAIN.cx,z:TRAIN.cz}),
 burrito:()=>({x:26.7,z:-36.9}),bell:()=>({x:-156.5,z:26.5}),line:()=>({x:-156.5,z:26.5}),viral:()=>TYLER.pos,timber:()=>({x:161,z:85}),paint:()=>({x:51,z:17}),geyser:()=>({x:51,z:17}),megaphone:()=>({x:-4,z:-12}),slip:()=>({x:25,z:34.6}),mail:()=>ROSA.pos,pressure:()=>({x:40,z:40}),mistaken:()=>DUNCAN.pos};
 const f=P[id];if(!f)return null;const p=f();return p?{x:p.x,z:p.z}:null;}
function questGiverPos(g){if(g==='gerald')return {x:PAWN.door.x,z:PAWN.door.z};const a=WILDID[g]||FRIENDS.find(f=>f.id===g);if(a&&a.door)return {x:a.door.x,z:a.door.z};return a&&a.pos?{x:a.pos.x,z:a.pos.z}:null;}
function toggleBigMap(){G.bigMap=!G.bigMap;MAPV.zoom=1;MAPV.cx=null;MAPV.cz=null;MAPV.drag=null;mapZoomUI();$('mapwrap').classList.toggle('big',G.bigMap);updLegend();if(G.bigMap)unlockPointer();else canvas.focus();}
const mapLocal=e=>{const r=mm.getBoundingClientRect();return [(e.clientX-r.left)/r.width*380,(e.clientY-r.top)/r.height*380,380/r.width];};
mm.addEventListener('mousedown',e=>{if(!G.bigMap||G.prison||G.region)return;e.preventDefault();e.stopPropagation();if(e.button===2){wpClear(true);return;}const [lx,ly]=mapLocal(e);if(Math.hypot(lx-190,ly-190)>190)return;const [cx,cz]=mapCenter();MAPV.drag={x:e.clientX,y:e.clientY,lx,ly,cx,cz,moved:false};mm.style.cursor='grabbing';});
addEventListener('mousemove',e=>{const D=MAPV.drag;if(!D||!G.bigMap)return;const [,,sc]=mapLocal(e);const dx=(e.clientX-D.x)*sc,dy=(e.clientY-D.y)*sc;if(Math.hypot(dx,dy)>5)D.moved=true;if(D.moved){const k=mapK();MAPV.cx=D.cx-dx/k;MAPV.cz=D.cz-dy/k;}});
addEventListener('mouseup',e=>{const D=MAPV.drag;if(!D)return;MAPV.drag=null;mm.style.cursor='';if(!D.moved&&G.bigMap&&e.button===0){const k=mapK(),[cx,cz]=[D.cx,D.cz];wpSet(cx+(D.lx-190)/k,cz+(D.ly-190)/k,'Map waypoint');}});
mm.addEventListener('wheel',e=>{if(!G.bigMap||G.prison||G.region)return;e.preventDefault();const [lx,ly]=mapLocal(e);mapZoom(e.deltaY<0?1.25:1/1.25,lx,ly);},{passive:false});
mm.addEventListener('contextmenu',e=>e.preventDefault());
function updLegend(){const b=(ch,c,t)=>`<span><i style="background:${c}">${ch}</i>${t}</span>`;$('maplegend').innerHTML=G.prison?
 b('$','#f2c230','Weasel: can get you things')+b('?','#2ec4b6','Moses: escape tips')+b('§','#9b59b6','Prof. Hoot: cuts your sentence')+b('B','#e67e22','Chef: bread at mealtimes')+b('★','#8d939a','Gang leaders: favors, join up')+b('!','#c0392b','Tank and Polly: trouble')+'<span><i style="background:#e74c3c;border-radius:50%"></i>Guards</span>':
 b('!','#f2c230','Side quest available (press T)')+b('✓','#27ae60','Quest done: collect your bread')+b('$','#c9a03a','Pawn & Loan: sell stuff (for cash), Gerald’s jobs')+b('¢','#2c5fa8','Westhaven Savings & Loan')+b('W','#e84393','Feathers & Threads: clothes')+b('N','#8a5a3a','Bev: nest upgrades')+'<span><i style="background:#d98c3a;border:1px solid #fff3d6"></i>Buildings you can go into</span>'+b('⌂','#2f6b49','Sterling Realty: homes for sale')+b('?','#2ec4b6','Frank: mission hints')+b('♥','#2f9e5a','Friends: press T to hang out')+'<span><i style="background:#ff8a1f;clip-path:polygon(50% 0,100% 100%,0 100%)"></i>Mission targets</span><span style="opacity:.8">Scroll or +/− to zoom · drag to move · click to set a waypoint</span>';}
function mapResize(){const r=mm.getBoundingClientRect().width,want=Math.round(Math.max(190,r)*Math.min(2,devicePixelRatio||1));if(r>0&&Math.abs(mm.width-want)>2){mm.width=mm.height=want;}mg.setTransform(mm.width/380,0,0,mm.width/380,0,0);}
/* buildings you can walk into get a warm colour on the map (shops, the bank, break-in houses, homes for sale) */
function mapMarkInteriors(){if(G.mapMarked)return;G.mapMarked=1;const g=base.getContext('2d'),k=MAPK,o=MAPO*MAPK;const X=x=>o+x*k;
 const paint=(x0,x1,z0,z1,home)=>{g.fillStyle=home?'#e7a64a':'#d98c3a';g.fillRect(X(x0),X(z0),(x1-x0)*k,(z1-z0)*k);g.strokeStyle='#fff3d6';g.lineWidth=3;g.strokeRect(X(x0)+1.5,X(z0)+1.5,(x1-x0)*k-3,(z1-z0)*k-3);};
 for(const I of INTL){const d=I.door;if(!d)continue;const b=BLDR.find(b=>d.x>b[0]-2.5&&d.x<b[1]+2.5&&d.z>b[2]-2.5&&d.z<b[3]+2.5);
  if(b)paint(b[0],b[1],b[2],b[3],I.kind==='home');else{const h=HOUSES.find(h=>Math.abs(h.x-d.x)<6&&Math.abs(h.z-d.z)<7);if(h)paint(h.x-5,h.x+5,h.z-4,h.z+4,I.kind==='home');}}
 g.font='bold 20px Inter, Arial';g.fillStyle='rgba(255,255,255,.9)';g.textAlign='center';g.fillText('REALTY',X(46.5),X(-80.5)+7);g.fillStyle='#ffb347';for(const L of [LOTS.used,LOTS.new,PGAR]){g.fillStyle=L===PGAR?'#8a8478':'#7a7a76';g.fillRect(X(L.x0),X(L.z0),(L.x1-L.x0)*k,(L.z1-L.z0)*k);}g.fillStyle='#ffb347';g.fillText('CHOP SHOP',X(134),X(43.5)+7);g.fillText('USED CARS',X(107),X(90)+7);g.fillText('PICKLEBALL',X(-163),X(41)+7);g.fillText('MINI GOLF',X((GOLF.x0+GOLF.x1)/2),X((GOLF.z0+GOLF.z1)/2)+7);g.fillText('HOOPS',X(76),X(42)+7);g.fillText('MOTORS',X(134),X(88)+7);g.fillText('PARKING',X(134),X(109.5)+7);g.fillText('FEATHER CLUB (8PM–4AM)',X(120),X(2)+7);g.fillStyle='rgba(255,255,255,.9)';
 for(const p of POOLS){g.fillStyle='#3fb6d8';g.fillRect(X(p.x0),X(p.z0),(p.x1-p.x0)*k,(p.z1-p.z0)*k);}for(const q of GARAGES){g.fillStyle='#8a8478';g.fillRect(X(q.x0),X(q.z0),(q.x1-q.x0)*k,(q.z1-q.z0)*k);}}
/* big map zoom & pan: wheel or +/- buttons zoom (towards the cursor), drag to pan, ⌖ recentres on the goose */
const MAPV={zoom:1,cx:null,cz:null,drag:null};
function mapK(){return G.bigMap?.95*MAPV.zoom:EQ('binoculars')?1.6:3.2;}
function mapCenter(){return G.bigMap&&MAPV.cx!==null?[MAPV.cx,MAPV.cz]:[goose.pos.x,goose.pos.z];}
function mapZoom(f,lx,ly){const k0=mapK(),[cx,cz]=mapCenter();const z=clamp(MAPV.zoom*f,1,9);if(z===MAPV.zoom)return;const wx=cx+((lx??190)-190)/k0,wz=cz+((ly??190)-190)/k0;MAPV.zoom=z;const k1=mapK();MAPV.cx=wx-((lx??190)-190)/k1;MAPV.cz=wz-((ly??190)-190)/k1;if(z===1){MAPV.cx=null;MAPV.cz=null;}mapZoomUI();}
function mapZoomUI(){let e=$('mapzoom');if(!e){e=document.createElement('div');e.id='mapzoom';e.innerHTML='<button data-z="in" title="Zoom in">+</button><button data-z="out" title="Zoom out">−</button><button data-z="c" title="Back to the goose">⌖</button><span></span>';$('mapwrap').appendChild(e);
  const st=document.createElement('style');st.textContent='#mapzoom{display:none;position:absolute;right:16px;top:16px;flex-direction:column;gap:6px;align-items:center}#mapwrap.big #mapzoom{display:flex}#mapzoom button{width:38px;height:38px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(20,24,28,.85);color:#fff;font:800 20px Inter,Arial;cursor:pointer;pointer-events:auto}#mapzoom span{font:700 11px Inter,Arial;color:#ddd;text-shadow:0 1px 3px #000}';document.head.appendChild(st);
  e.addEventListener('mousedown',ev=>{ev.stopPropagation();const b=ev.target.closest('[data-z]');if(!b)return;ev.preventDefault();const z=b.dataset.z;if(z==='in')mapZoom(1.5);else if(z==='out')mapZoom(1/1.5);else{MAPV.cx=null;MAPV.cz=null;MAPV.zoom=1;mapZoomUI();}});}
 e.querySelector('span').textContent=MAPV.zoom.toFixed(1)+'×';}
function drawMap(){mapResize();if(G.prison){drawPrisonMap();return;}mapMarkInteriors();const W=380,c=W/2,k=mapK(),[MCX,MCZ]=mapCenter();mg.clearRect(0,0,W,W);mg.imageSmoothingQuality='high';mg.save();mg.beginPath();mg.arc(c,c,c,0,7);mg.clip();
 mg.drawImage(base,(MCX+MAPO)*MAPK-c/k*MAPK,(MCZ+MAPO)*MAPK-c/k*MAPK,W/k*MAPK,W/k*MAPK,0,0,W,W);
 const P2=(x,z)=>[c+(x-MCX)*k,c+(z-MCZ)*k];
 const dot=(x,z,r,f)=>{const [px,pz]=P2(x,z);mg.fillStyle=f;mg.beginPath();mg.arc(px,pz,r*(G.bigMap?.4:1),0,7);mg.fill();};
 for(const car of cars){const [px,pz]=P2(car.pos.x,car.pos.z);mg.save();mg.translate(px,pz);mg.rotate(-Math.atan2(car.dir.x,car.dir.z));mg.fillStyle='#e8e4d8';mg.fillRect(-4,-car.L*k/2,8,car.L*k);mg.restore();}
 const mark=(x,z,t)=>{const [px,pz]=P2(x,z);mg.fillStyle='#ff8a1f';mg.beginPath();mg.moveTo(px,pz-14);mg.lineTo(px+8,pz-2);mg.lineTo(px-8,pz-2);mg.fill();};
 const todo=MISSIONS.filter(m=>!SAVE.done.includes(m.id)).slice(0,3).map(m=>m.id);
 if(todo.includes('sandwich'))mark(ED.pos.x,ED.pos.z);if(todo.includes('home'))mark(-24,-34);if(todo.includes('grocery'))mark(19,36);if(todo.includes('traffic'))mark(0,-RZ);if(todo.includes('dog'))mark(DOG.pos.x,DOG.pos.z);if(todo.includes('hat'))mark(GARY.pos.x,GARY.pos.z);
 if(todo.includes('order'))mark(-4,-11);if(todo.includes('duet'))mark(STAGE.x,STAGE.z);if(todo.includes('rails')||todo.includes('conductor'))mark(TRAIN.cx,TRAIN.cz);if(todo.includes('burrito'))mark(26.7,-36.9);if(todo.includes('bell')||todo.includes('line'))mark(-156.5,26.5);if(todo.includes('grid'))for(const cm of CAMS)if(!cm.broken)mark(cm.x,cm.z);if(todo.includes('viral'))mark(TYLER.pos.x,TYLER.pos.z);
 if(todo.includes('timber')||todo.includes('paint')||todo.includes('geyser'))mark(161,85);if(todo.includes('megaphone'))mark(-4,-19.6);if(todo.includes('slip'))mark(25,34.6);if(todo.includes('mail'))mark(ROSA.pos.x,ROSA.pos.z);if(todo.includes('pressure'))mark(40,40);if(todo.includes('gang'))for(const f of FRIENDS)if(!f.follow)mark(f.pos.x,f.pos.z);if(todo.includes('mistaken'))mark(DUNCAN.pos.x,DUNCAN.pos.z);
 dot(NEST.x,NEST.z,7,'#e9d29a');
 mapQuests(P2);if(FRANK.active!==false){const [fx,fz]=P2(FRANK.pos.x,FRANK.pos.z);mapBadge(fx,fz,'?','#2ec4b6');}for(const f of FRIENDS){const [fx,fz]=P2(f.pos.x,f.pos.z);mapBadge(fx,fz,'♥','#27ae60');}{const [qx,qz]=P2(REOFFICE.door.x,REOFFICE.door.z-5);mapBadge(qx,qz,'⌂','#2f6b49');}if(HOME.own){const d=REI[HOME.own].door,[hx,hz]=P2(d.x,d.z);mapBadge(hx,hz,'★','#e7a64a');}
 for(const n of NPCS){if(n.active===false)continue;dot(n.pos.x,n.pos.z,6,n.role==='animal'?'#ff4b3e':n.state==='chase'||n.state==='escort'?'#ff6a4d':n.annoy>2?'#ffb357':'#ffffff');}
 dot(DOG.pos.x,DOG.pos.z,4.5,'#c98b4a');if(G.bigMap)detMapDraw(P2);wpDraw(P2);
 if(G.bigMap&&MAPV.zoom>=2.2){mg.font=`700 ${Math.min(13,6+MAPV.zoom)}px Inter, Arial`;mg.textAlign='center';for(const I of INTL){if(!I.door||I.door.x<-500)continue;if(I.kind==='shop'&&I!==REOFFICE)continue;const [px,pz]=P2(I.door.x,I.door.z+(I.face||1)*-4);if(px<-40||px>420||pz<-20||pz>400)continue;const st=I.kind==='home'?reState(I.listing.id).st:null;const t=I.kind==='home'?`${I.listing.kind}${st==='own'?' (yours)':st==='sale'?' · '+money(I.listing.price):''}`:I.name;mg.lineWidth=3;mg.strokeStyle='rgba(0,0,0,.75)';mg.strokeText(t,px,pz);mg.fillStyle=I.kind==='home'?'#ffd58a':'#fff';mg.fillText(t,px,pz);}}
 {const gp=DRV.car?DRV.car.pos:goose.pos;let [gx,gz]=P2(gp.x,gp.z);const off=Math.hypot(gx-c,gz-c),lim=c-16;if(off>lim){gx=c+(gx-c)/off*lim;gz=c+(gz-c)/off*lim;}MAPV.gOff=off>lim;mg.save();mg.translate(gx,gz);if(MAPV.gOff)mg.scale(.75,.75);}mg.rotate(-(DRV.car?DRV.car.hd:goose.h)+Math.PI);mg.fillStyle='#fff';mg.strokeStyle='#ff8a1f';mg.lineWidth=3;mg.beginPath();mg.moveTo(0,-13);mg.lineTo(9,10);mg.lineTo(0,5);mg.lineTo(-9,10);mg.closePath();mg.fill();mg.stroke();mg.restore();
 mg.restore();mg.strokeStyle='rgba(255,255,255,.25)';mg.lineWidth=3;mg.beginPath();mg.arc(c,c,c-1.5,0,7);mg.stroke();
 mg.fillStyle='rgba(255,255,255,.8)';mg.font='bold 22px Inter, Arial';mg.textAlign='center';mg.fillText('N',c,26);}
const pips=[...document.querySelectorAll('.pip')];
function progressText(id){switch(id){
 case 'honk':{const left=Math.max(0,120-(G.t-P.honkT));return P.honkSet.size?`${P.honkSet.size}/5 people · ${Math.ceil(left)}s left`:'0/5 people';}
 case 'home':return `${Math.min(3,P.home.size)}/3 decorations in your nest`;
 case 'grocery':return `${P.groc.size}/4 products`;
 case 'traffic':return `${P.traffic}/4 cars stopped`;
 case 'dog':return P.dogOn?`Biscuit is chasing you: ${Math.min(10,P.dogT).toFixed(1)}s / 10s`:'Biscuit walks the park loop with Priya';
 case 'hat':return NAMES.hat.heldBy===goose?'Got it. Get to your nest!':'Gary patrols the north sidewalk with binoculars';
 case 'sandwich':return OBJS[0].heldBy===goose?'Got it. Get to your nest!':'Ed is on his bench by the river';
 case 'pressure':return `${Math.min(4,P.tires)}/4 tires popped`;
 case 'timber':return `${Math.min(3,P.trees)}/3 trees`+(goose.holding&&goose.holding.kind==='chainsaw'?' · click near a tree':' · chainsaw is at the construction site');
 case 'alarm':return 'Fell a tree onto a car, or land on a parked one';
 case 'megaphone':return `Best so far: ${P.megaBest}/6 people`;
 case 'slip':return `${P.slipped.size}/3 people slipped`;
 case 'geyser':return `${P.soaked.size}/3 people soaked`;
 case 'paint':return `${Math.min(40,P.prints)}/40 footprints`;
 case 'mail':return OBJS.find(o=>o.kind==='mailbag').heldBy===goose?'Got it. Get to your nest!':'Rosa walks the outer sidewalks';
 case 'gang':return `${P.gang}/3 friends with you`;
 case 'shawshank':return G.prison?'Tunnel, fence, or laundry truck':'Get busted first (police, or Animal Control at level 5+)';
 case 'timeserved':return G.prison?`${Math.max(0,Math.ceil(G.prison.sentence-G.prison.served))}h left`:'Get busted first';
 case 'ganged':return G.prison?(G.prison.gang?'Done':'Talk to a gang leader in the yard'):'Only in County Animal Detention';
 case 'standup':return G.prison?'Tank finds new fish during rec':'Only in County Animal Detention';
 case 'fivealarm':return `${FIRES.length}/3 fires burning right now`;
 case 'codethree':return RESP.length?'Responders are in town. Wait until they get out of the vehicle.':'Cause an emergency first';
 case 'mostwanted':return `Now: level ${G.level} of 8`;
 case 'gtg':return DALE.active&&DALE.cmode!=='patrol'&&TRUCK.g.visible?(DRV.car===TRUCK?'You have the truck!':'Chad’s truck is parked nearby. Press V next to it.'):'Animal Control comes at menace level 4 (or 3 if Linda calls)';
 case 'joyride':return `${Math.min(3,DRV.stolen.size)}/3 vehicles stolen`;
 case 'airmail':return `${P.beaned.size}/3 people beaned`;
 case 'fetch':return `${Math.min(3,P.fetches)}/3 fetches · the frisbee is by the pond`;
 case 'order':return G.meeting?`Meeting in session! ${P.disrupt}/3 disruptions`:'HOA meeting: noon to 1:30 PM by the HOA table';
 case 'duet':return G.karaoke?`T-Bone is on stage! ${P.duet}/3 honks`:'Sets at 10 AM and 6 PM, Murphy’s Tavern';
 case 'rails':return "Earl's train runs in the Whitakers' front yard";
 case 'conductor':return NAMES.ehat.heldBy===goose?'Got it. Get to your nest!':'Earl wears it on his porch. Jump for it.';
 case 'grid':return `${P.cams.size}/4 cameras broken`;
 case 'burrito':return OBJS.find(o=>o.kind==='burrito').heldBy===goose?(P.burritoSeen?'You were seen. Drop it and try again.':'Unseen so far. Get to your nest!'):"On Gary's porch table";
 case 'bell':return `${P.bells}/3 rings`;
 case 'line':return OBJS.find(o=>o.kind==='wafers').heldBy===goose?'Got it. Get to your nest. Fast.':'On the table outside St. Brendan’s';
 case 'viral':return `Britt has ${G.followers.toLocaleString()} followers`;
 case 'mistaken':return DUNCAN.follow?'Duncan is with you. Now get Animal Control after you (level 4).':'Bring Duncan along first (T near him in the pond)';
 case 'legend':return P.legendArmed?`Cool off: ${LEVELS[G.level][1]} → Local Pest`:`Reach level 5 · now level ${G.level}`;}return '';}
let objHTML='';
function renderObj(){const list=(G.prison?MISSIONS.filter(m=>PRM.includes(m.id)):MISSIONS).filter(m=>!SAVE.done.includes(m.id)).slice(0,3);const h=list.length?'<h4>OBJECTIVES</h4>'+list.map(m=>`<div class="m"><b>${esc(m.name)}</b><span>${esc(progressText(m.id))}</span></div>`).join(''):'<h4>ALL MISSIONS DONE</h4><div class="m"><span>Westhaven will never recover. Keep going anyway.</span></div>';if(h!==objHTML){objHTML=h;$('obj').innerHTML=h;}}
let hudT=0;
function hudUpdate(dt){const lv=G.level;$('lvname').textContent=LEVELS[lv][1];pips.forEach((p,i)=>{p.className='pip'+(i<lv?(lv>=4?' on hot':' on'):'');});$('pips').classList.toggle('alarm',lv>=6);
 const next=LEVELS[Math.min(LEVELS.length-1,lv+1)][0],prev=LEVELS[lv][0];$('mbar').firstChild.style.width=(lv>=LEVELS.length-1?100:(G.menace-prev)/(next-prev)*100)+'%';$('stam').firstChild.style.width=goose.stam+'%';
 let st='';if(DRV.car)st=`Driving ${carLabel(DRV.car)} · ${Math.round(Math.abs(DRV.car.sp)*2.237)} mph`;else if(goose.jet||(EQ('jetpack')&&goose.air))st=`Jetpack fuel: ${Math.max(0,goose.fuel||0).toFixed(1)}s`;else if(goose.paint&&goose.paint.t>0)st='Painted feet. Go make a mess.';else if(RESP.some(r=>r.kind==='fed'&&r.state!=='leave'))st='Federal agents are hunting you. Get in the pond.';else if(RESP.some(r=>r.kind==='police'&&r.state!=='leave'))st='Police pursuit! Lose them, or hide until things cool down.';else if(DALE.active&&DALE.cmode!=='leave'&&DALE.cmode!=='patrol')st='Animal Control is after you. Swim or hide.';else if(goose.swim)st='Swimming. The town forgets faster.';else if(goose.hidden)st=typeof FLOCK!=='undefined'&&FLOCK.hid?'Hidden in the flock. One of several geese.':'Hidden in the hedge.';else if(goose.sleep)st='Asleep in the nest.';else if(goose.inStore)st='Inside Westhaven Market.';else if(goose.tired)st='Out of breath.';$('status').textContent=st;
 if(G.prison)prisonHud();$('breadn').textContent=SAVE.bread;$('cashn').textContent='$'+SAVE.cash;lifeHud();
 hudT-=dt;if(hudT<=0){hudT=.25;renderObj();}
 // prompt
 let pr='';const fr=DRV.car?null:(FRIENDS.find(f=>dist(f.pos,goose.pos)<2.8)||(biscuitNear()?DOG:null));const sc=DRV.car?null:(goose.holding?null:nearestStealable());
 if(DRV.car)pr='<span class="kbd">W/S</span> Drive &nbsp; <span class="kbd">A/D</span> Steer &nbsp; <span class="kbd">Space</span> Brake &nbsp; <span class="kbd">Q</span> Horn &nbsp; <span class="kbd">V</span> Get out'+spHint(DRV.car);
 else if(sc&&!fr)pr=`<span class="kbd">V</span> Steal ${esc(carLabel(sc))}`;
 else 
if(fr)pr=`<span class="kbd">T</span> ${fr.follow?'Tell '+esc(fr.name)+' to stay':'Hang out with '+esc(fr.name)}`;
 else if(FRANK.active!==false&&FRANK.sit&&dist(FRANK.pos,goose.pos)<2.6&&!goose.holding)pr='<span class="kbd">T</span> Sit with Frank';
 else if(!goose.holding&&Math.hypot(CHURCH.rope.x-goose.pos.x,CHURCH.rope.z-goose.pos.z)<1.4)pr='<span class="kbd">Click</span> Pull the bell rope';
 else if(goose.holding){const h=goose.holding;const tip=h.kind==='chainsaw'?(nearestTree(2.2)?'Cut down this tree':'Rev it (find a tree or a tire)'):h.kind==='megaphone'?'MEGA-HONK':h.kind==='wrench'?(HYD.some(q=>Math.hypot(q.x-goose.pos.x,q.z-goose.pos.z)<1.8)?'Open the hydrant':'Find a fire hydrant'):'';
  const lab=tip||itemLabel(h);pr=`<span class="kbd">Click</span> ${esc(lab)} &nbsp; `+(lab!=='Throw it'?'<span class="kbd">X</span> Throw &nbsp; ':'')+`<span class="kbd">E</span> Drop`+(h.food?` &nbsp; <span class="kbd">R</span> Eat`:'');}
 else if(nearWheel(goose.pos.x+fwd().x*.7,goose.pos.z+fwd().z*.7))pr='<span class="kbd">Click</span> Peck the tire';
 else{const o=grabTarget();if(o)pr=o.mass>2?(o.kind==='trashcan'?'Sprint into it or <span class="kbd">Click</span> peck to knock it over':`${esc(o.name)}: too heavy for a goose`):`<span class="kbd">E</span> Grab ${esc(o.name)}`;
  else if(NAMES.hat.heldBy===GARY&&dist(GARY.pos,goose.pos)<1.8)pr='<span class="kbd">Space</span> jump, then <span class="kbd">E</span> to snatch the hat';
  else if(Math.hypot(goose.pos.x-NEST.x,goose.pos.z-NEST.z)<1.6&&!goose.sit)pr='Your nest. <span class="kbd">Z</span> sit down and sleep';}
 if(G.prison)pr=prisonPrompt();else{const tp=detPrompt()||sbPrompt()||moneyPrompt()||lifePrompt()||townPrompt()||sbPromptLow()||twnPrompt();if(tp)pr=tp;}
 const pe=$('prompt');if(pr){pr=relabel(pr);if(pe._pr!==pr){pe._pr=pr;pe.innerHTML=pr;}pe.classList.remove('hidden');}else pe.classList.add('hidden');
 if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').classList.remove('show');}
 drawMap();}

/* ---------- tab panel ---------- */
let tabSel='missions';
const RES=[['gary','Gary Pritchard','Neighborhood Watch Captain','Retired claims adjuster. Keeps a spreadsheet of disturbances and 14 security cameras. A goose stole his breakfast burrito in 2019.','Hates you'],
 ['barbara','Linda McGillicuddy','HOA President','Has a binder for everything, including Acceptable Decorative Lawn Animal Standards (47 pages).','Wants you banned'],
 ['todd','Todd “T-Bone” Henderson','Failed Local Celebrity','Briefly famous in 1998. Runs karaoke at Murphy’s Tavern and sells hot sauce from his garage.','Wants to make you a star'],
 ['hank','Dennis Kowalski','Hardware Store Owner','Third-generation hardware man. Six identical flannel shirts. Distrusts cordless leaf blowers.','Likes you. Hates when you touch the merchandise'],
 ['tyler','Brittany “Britt” Wallace','Social Media Influencer','Suburban lifestyle curator with 1,842 followers (some of them real). You are her problematic little brand ambassador.','Wants to film you'],
 ['frank','Frank Dombrowski','Retired School Janitor','37 years of spotting trouble early. Sits on his bench with a thermos. Press T to sit with him.','Secretly on your side'],
 ['bixby','Kevin Bixby','The Town’s Only IT Guy','Temporary contract since 2017. Maintains every camera in town and fixes things by restarting them.','Wants to explain you'],
 ['doris','Marlene Whitaker','Retired Teacher','Believes in the stern talking-to. Bets with Earl on how long Gary keeps his temper.','Amused, until you take Gerald'],
 ['earl','Earl Whitaker','Retired Electrician','Fifteen years on a toy train that has never finished a full lap.','Amused, until you take the hat'],
 ['patrick','Father Patrick O’Malley','Overworked Priest','Leaky roof, thermostat arguments, a parking-lot committee since 2014. Calls you “the feathered test of patience.”','Forgives almost anything'],
 ['dale','Chadwick “Chad” Reynolds','Animal Control Officer','Seventeen years, never lost an animal. Owns a laminated flowchart for dogs and a handwritten one for squirrels.','Wants to capture you']];
const WHERE={patrol:'Patrolling the north sidewalk',meet:'At the HOA meeting (park)',home:'At home',rounds:'Doing HOA rounds',table:'At the HOA table',garage:'Selling hot sauce in his driveway',set:'On stage at Murphy’s',recruit:'Wandering, looking for talent',yard:'At the hardware yard',karaoke:'At Murphy’s Tavern',content:'Making content in the park',bench:'On his bench',commute:'Walking to the office',work:'In the office',porch:'On the porch',church:'At St. Brendan’s'};
function renderTab(){$('mlist').innerHTML=MISSIONS.map(m=>{const w=WARD.find(x=>x.id===m.reward);const done=SAVE.done.includes(m.id);const wp=!done&&missionPos(m.id);return `<div class="mi${done?' done':''}"><h4>${esc(m.name)}</h4><p>${esc(m.desc)}</p><div class="rw">${done?'':esc(progressText(m.id))+' · '}Reward: ${esc(w.name)}</div>${wp?`<button class="btn" style="margin-top:8px;padding:6px 12px;min-height:0" data-wpm="${m.id}">Set waypoint</button>`:''}</div>`;}).join('');
 $('mlist').onclick=e=>{const b=e.target.closest('[data-wpm]');if(!b)return;const m=MISSIONS.find(x=>x.id===b.dataset.wpm),p=missionPos(m.id);if(p){wpSet(p.x,p.z,m.name);toggleTab();}};
 const n=SAVE.done.length;
 const wb=w=>{const un=unlockedW(w.id);const m=MISSIONS.find(m=>m.reward===w.id);const fd=FOUND.find(f=>f[0]===w.id);return `<button class="wi${SAVE.equip[w.id]?' on':''}" data-w="${w.id}" ${un?'':'disabled'}><b>${esc(w.name)}</b><small>${un?esc(w.fx)+(SAVE.equip[w.id]?' · Wearing':''):m?'Mission: '+esc(m.name):'Lost & Found: '+esc(fd?fd[4]:'somewhere in town')}</small></button>`;};
 const cnt=WARD.filter(w=>unlockedW(w.id)).length;
 $('wgrid').innerHTML=`<button class="wi on" data-open="1" style="grid-column:1/-1"><b>Open the dressing room (O)</b><small>See it on him before you commit. Save outfits.</small></button><p class="note" style="grid-column:1/-1;margin:0">${cnt} of ${WARD.length} items unlocked. One item per slot; bonuses stack across slots.</p>`+SLOTS.map(([sl,lab])=>`<h4 style="grid-column:1/-1;margin:10px 0 0;font-size:12px;letter-spacing:.06em;color:var(--bill2)">${lab.toUpperCase()}</h4>`+WARD.filter(w=>w.slot===sl).map(wb).join('')).join('')
  +'<h4 style="grid-column:1/-1;margin:10px 0 0;font-size:12px;letter-spacing:.06em;color:var(--bill2)">FEATHERS & HONK</h4>'
  +FEATHER_OPTS.map(f=>`<button class="wi${SAVE.feather===f[0]?' on':''}" data-f="${f[0]}" ${fOwn(f)?'':'disabled'}><b>${esc(f[1])}</b><small>${fOwn(f)?'Feathers':f[3]?'Dye job at '+f[3]:'Finish '+f[2]+' missions'}</small></button>`).join('')
  +HONK_OPTS.map(f=>`<button class="wi${SAVE.honk===f[0]?' on':''}" data-h="${f[0]}" ${n>=f[2]?'':'disabled'}><b>${esc(f[1])}</b><small>${n>=f[2]?'Honk sound':'Finish '+f[2]+' missions'}</small></button>`).join('');
 $('reslist').innerHTML=RES.map(([id,nm,role,bio,rel])=>{const n=NPCS.find(q=>q.id===id);const where=n.id==='dale'?(n.active?'In town. Hunting you.':'Waiting for a call'):n.active===false?'Indoors':(WHERE[n.blockKey]||'Around town');const mood=n.enc>=3||n.annoy>3?'Remembers you. Not fondly.':n.met?'Has met you':'Hasn’t met you yet';return `<div class="mi"><h4>${esc(nm)}</h4><p><b>${esc(role)}.</b> ${esc(bio)}</p><div class="rw">${esc(rel)} · ${esc(mood)} · Now: ${esc(where)}</div></div>`;}).join('');
 renderQuestTab();renderLifeTab();renderSBTab();
 $('posts').innerHTML=POSTS.length?POSTS.map(p=>`<div class="post"><b>${esc(p.author)}</b><time>${esc(p.tm)}</time><p>${esc(p.text)}</p></div>`).join(''):'<p class="note">Nothing yet. The neighbors have not noticed you. Yet.</p>';}
$('wgrid').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.open){toggleTab();setTimeout(()=>wrOpen(INSIDE===THREADS),30);return;}if(b.dataset.w){const w=WARD.find(x=>x.id===b.dataset.w);const on=!SAVE.equip[w.id];for(const x of WARD)if(x.slot===w.slot)delete SAVE.equip[x.id];if(on)SAVE.equip[w.id]=true;}if(b.dataset.f)SAVE.feather=b.dataset.f;if(b.dataset.h){SAVE.honk=b.dataset.h;initAudio();sHonk(.25,.5);}persist();applyLook();renderTab();});
$('tabbtns').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tabSel=b.dataset.t;for(const x of $('tabbtns').children)x.classList.toggle('on',x===b);for(const id of ['missions','quests','life','wardrobe','res','feedp','stats'])$('t-'+id).classList.toggle('hidden',id!==tabSel);if(tabSel==='stats')detStats();});
function toggleTab(){if(G.paused)return;G.tab=!G.tab;muteLoops();$('tabp').classList.toggle('hidden',!G.tab);if(G.tab){renderTab();if(tabSel==='stats')detStats();unlockPointer();}for(const k in keys)keys[k]=false;}
function muteLoops(){if(AC)for(const k in LOOPS)setLoop(k,0);}
function setPause(p){G.paused=p;if(p)muteLoops();$('pause').classList.toggle('hidden',!p);if(p){unlockPointer();for(const k in keys)keys[k]=false;}else canvas.focus();}

/* ---------- settings ---------- */
function syncSettings(){$('sSens').value=S.sens;$('oSens').textContent=(+S.sens).toFixed(1);$('sDist').value=S.dist;$('oDist').textContent=(+S.dist).toFixed(1);$('sVol').value=S.vol;$('oVol').textContent=Math.round(S.vol*100);$('sInv').checked=S.inv;$('sShadow').checked=S.shadow;$('sHi').checked=S.hi;if(master)master.gain.value=S.vol;sun.castShadow=S.shadow;persist();}
$('sSens').oninput=e=>{S.sens=+e.target.value;syncSettings();};$('sDist').oninput=e=>{S.dist=+e.target.value;syncSettings();};$('sVol').oninput=e=>{S.vol=+e.target.value;syncSettings();};
$('sInv').onchange=e=>{S.inv=e.target.checked;syncSettings();};$('sShadow').onchange=e=>{S.shadow=e.target.checked;syncSettings();applyGfx();};$('sHi').onchange=e=>{S.hi=e.target.checked;syncSettings();resize();};
/* graphics quality: render scale, shadows and draw distance */
function applyGfx(){const q=S.gfx,sh=S.shadow&&q!=='low';if(renderer.shadowMap.enabled!==sh||sun.castShadow!==sh){renderer.shadowMap.enabled=sh;sun.castShadow=sh;scene.traverse(o=>{if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.needsUpdate=true;}});}
 renderer.shadowMap.type=q==='high'?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;const ms=q==='high'?(S.hi?4096:2048):1024;if(sun.shadow.mapSize.x!==ms){sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
 camera.far=q==='low'?220:q==='medium'?320:420;camera.updateProjectionMatrix();sky.scale.setScalar(Math.min(1,camera.far*.85/320));// the dome must sit inside the far plane or Low gets a black sky
 if(scene.fog){scene.fog.near=q==='low'?50:q==='medium'?70:80;scene.fog.far=q==='low'?170:q==='medium'?240:300;}resize();$('sGfx')&&($('sGfx').value=q);persist();}
{const box=$('settings');const l=document.createElement('label');l.innerHTML='Graphics<select id="sGfx" style="margin-left:auto;background:#222;color:#fff;border:1px solid #555;border-radius:6px;padding:3px 6px"><option value="low">Low (old laptops)</option><option value="medium">Medium</option><option value="high">High</option></select>';box.insertBefore(l,box.querySelector('label.chk'));
 const f=document.createElement('label');f.className='chk';f.innerHTML='Show FPS<input type="checkbox" id="sFps">';box.appendChild(f);const g=document.createElement('p');g.className='note';g.style.cssText='margin:6px 0 0;font-size:11px;opacity:.75';g.textContent='Graphics card in use: '+GPU.name+(GPU.soft?' (software: no GPU! Turn on hardware acceleration in your browser.)':'');box.appendChild(g);
 $('sGfx').value=S.gfx;$('sGfx').onchange=e=>{S.gfx=e.target.value;S.gfxSet=true;applyGfx();toast(`<em>Graphics: ${S.gfx}.</em>`);};$('sFps').checked=!!S.fps;$('sFps').onchange=e=>{S.fps=e.target.checked;persist();};}
const FPSM={t:0,n:0,v:60,el:null,low:0};
function fpsTick(dt){FPSM.t+=dt;FPSM.n++;if(FPSM.t>=.5){FPSM.v=FPSM.n/FPSM.t;FPSM.t=0;FPSM.n=0;
  if(G.started&&!G.paused&&!S.gfxSet&&S.gfx!=='low'){FPSM.low=FPSM.v<24?FPSM.low+.5:0;if(FPSM.low>=8&&!G.fpsTip){G.fpsTip=1;toast(`<em>Running slow (${Math.round(FPSM.v)} FPS).</em>Press Esc and set Graphics to ${S.gfx==='high'?'Medium':'Low'} in Settings.`,'bad');}}}
 if(!FPSM.el){FPSM.el=document.createElement('div');FPSM.el.style.cssText='position:fixed;left:50%;bottom:6px;transform:translateX(-50%);font:700 11px Inter,Arial;color:#9f9;background:rgba(0,0,0,.5);padding:2px 6px;border-radius:5px;z-index:60;pointer-events:none';document.body.appendChild(FPSM.el);}
 FPSM.el.style.display=S.fps?'block':'none';if(S.fps)FPSM.el.textContent=Math.round(FPSM.v)+' FPS · '+S.gfx;}
applyGfx();
syncSettings();
$('bResume').onclick=()=>setPause(false);
$('bRestart').onclick=()=>{location.hash='';location.reload();};
$('bKeys').onclick=keysOpen;$('bKeysBack').onclick=()=>{KEYREB.on=null;$('keysp').classList.add('hidden');};$('bKeysReset').onclick=()=>{KEYB=Object.assign({},KEYDEF);keyRev();try{localStorage.removeItem('honk-keys');}catch(e){}$('keysmsg').textContent='Back to the defaults.';keysUI();relabelStatic();};relabelStatic();
$('bSet1').onclick=()=>{$('pause').classList.remove('hidden');$('bResume').textContent='Back';G.paused=true;};
$('bNew').onclick=()=>{initAudio();$('menu').classList.add('hidden');$('hud').classList.remove('hidden');$('bResume').textContent='Resume';$('pause').classList.add('hidden');G.paused=false;G.started=true;G.t=0;cam.pos.set(goose.pos.x-8,4,goose.pos.z);canvas.focus();
 setTimeout(()=>toast('<em>Westhaven</em>Your nest is on the south bank of the river.'),600);setTimeout(()=>d1Start(),2600);};
$('bResume').addEventListener('click',()=>{if(!G.started){$('pause').classList.add('hidden');G.paused=false;}});


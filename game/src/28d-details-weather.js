/* ---------- little details, part 3: weather and time ----------
   (Rain puddles that dry slowly are in part 1.) Hooks: peck() calls detPeck() before its other checks fall through,
   the lamp code calls detLamps(night), doHonk scales its scare radius by fogMuffle(), and the umbrella loop skips n.umbGone.
   This file: steal umbrellas, a wet goose drips on floors indoors, fog muffles honks, streetlights come on one by one at
   dusk, Sunday morning bells, rent notices on the first of the month, a birthday party nobody is watching, a full moon
   (and Count Flapula's reaction), and one snow day a winter where the kids build a snow-goose. */
const MONTH=8;// days. Westhaven months are short.
const isFirstOfMonth=()=>((G.day||1)-1)%MONTH===0;
const moonPhase=()=>(((G.day||1)+3)%MONTH)/MONTH;// .5 = full
const isFullMoon=()=>Math.abs(moonPhase()-.5)<.07;
const isNight=()=>G.time>=19.6||G.time<5.4;

// --- umbrellas: peck someone holding one and it's yours
DET.peck.push(()=>{if(goose.holding||INSIDE||DRV.car)return false;const f=fwd();const n=NPCS.find(q=>{if(q.active===false||!q.umb||!q.umb.visible||q.umbGone)return false;const dx=q.pos.x-goose.pos.x,dz=q.pos.z-goose.pos.z,d=Math.hypot(dx,dz);return d<1.6&&(dx*f.x+dz*f.z)/(d||1)>.35;});if(!n)return false;goose.peckT=.3;n.umbGone=G.day||1;n.umb.visible=false;
 const o=addObj('umbrella',`${n.name}'s umbrella`,goose.pos.x,1,goose.pos.z,null,{rotY:0});o.heldBy=goose;o.rest=false;goose.holding=o;sPop();
 chaos(5,`Stole ${n.name}'s umbrella`,goose.pos);setTimeout(()=>sayText(n,pick(['My UMBRELLA.','It’s RAINING.','You don’t even have hands!','That was a gift.']),true),500);
 if(!SAVE.det.umb){SAVE.det.umb=1;persist();setTimeout(()=>toast('<em>Umbrella.</em>You are dry. You have never once been dry. This is strange.'),1200);}return true;});
DET.slow.push(()=>{if(WX.rain>.2)return;for(const n of NPCS)if(n.umbGone&&n.umbGone<(G.day||1))n.umbGone=0;});// they buy a new one

// --- wet goose indoors: drips on the floor, and somebody sighs
DET.wet=0;const DRIPS=[];{const dm=new THREE.MeshBasicMaterial({color:0x2a3440,transparent:true,opacity:.35,depthWrite:false});const dg=new THREE.CircleGeometry(.09,10);dg.rotateX(-Math.PI/2);
 for(let i=0;i<40;i++){const m=new THREE.Mesh(dg,dm);m.visible=false;m.renderOrder=2;scene.add(m);DRIPS.push(m);}}
DET.tick.push(dt=>{const g=goose;if(g.swim||(WX.rain>.3&&outdoors()))DET.wet=1;else DET.wet=Math.max(0,DET.wet-dt/70);
 if(INSIDE&&DET.wet>.15){DET.dripT=(DET.dripT||0)-dt*(Math.abs(g.speed)>.3?1:.25);if(DET.dripT<=0){DET.dripT=.55;const m=DRIPS[DET.dripI=((DET.dripI||0)+1)%DRIPS.length];m.position.set(g.pos.x+rand(-.15,.15),g.pos.y+.012,g.pos.z+rand(-.15,.15));m.scale.setScalar(rand(.7,1.4));m.visible=true;}
  if(DET.dripRoom!==INSIDE.id){DET.dripRoom=INSIDE.id;if(!SAVE.det.drip||Math.random()<.25){SAVE.det.drip=1;persist();toast('<em>Drip. Drip.</em>You are tracking pond water across the floor. Somewhere, Frank sighs.');}}}
 if(!INSIDE){if(DET.dripRoom)for(const m of DRIPS)m.visible=false;DET.dripRoom=null;}});

// --- fog muffles honks
function fogMuffle(){return INSIDE||G.prison?1:1-.42*clamp((WX.fog-.3)/.6,0,1);}
DET.honk.push(()=>{if(fogMuffle()<.8&&!SAVE.det.fogHonk){SAVE.det.fogHonk=1;persist();toast('<em>Fog.</em>The honk goes about four feet and gives up.');}});

// --- streetlights come on one at a time at dusk (and flicker a little first)
const LAMPS={b:[],on:[]};{let i=0;scene.traverse(o=>{if(o.isMesh&&o.material===bulbM){o.material=bulbM.clone();LAMPS.b.push({m:o,th:.22+(i++)*.055+rand(0,.03),fl:0});}});}
function detLamps(night){for(const L of LAMPS.b){const want=night>L.th;if(want&&!L.lit){L.lit=true;L.fl=rand(.6,1.4);}else if(!want&&L.lit&&night<L.th-.05)L.lit=false;let k=L.lit?1:0;if(L.fl>0){L.fl-=1/60;k=Math.random()<.45?0:.7;}L.m.material.emissiveIntensity=k*night*3;}
 bulbM.emissiveIntensity=night>.62?night*3:0;// the instanced ones out on the new roads come on last, together
 lampLights.forEach((l,i)=>{const L=LAMPS.b[i*2];l.intensity=(L?L.m.material.emissiveIntensity/3:night)*1.6;});}

// --- Sunday morning: the bells, and the town sleeps in
DET.slow.push(()=>{if(dow()!==0||G.prison)return;const h=Math.floor(G.time);if(G.time>=7.95&&G.time<11.2&&G.time-h<.06&&DET.sunBell!==G.day*100+h){DET.sunBell=G.day*100+h;G.bellSwing=.35;const p=V(-158.5,0,26.5);
  if(!playFile('bell',p,.7)){for(const [f,v] of [[196,.3],[392,.18],[587,.1]])sTone(null,f,f*.995,3,'sine',v*(INSIDE?.4:1));}
  if(h===8&&!INSIDE)toast('<em>Sunday.</em>The streets are empty. Everyone is at church, or pretending to be.');}});
const sundayQuiet=n=>dow()===0&&G.time>=7.5&&G.time<11&&!n.sched&&n.role!=='police'&&n.role!=='animal'&&!n.isFriend&&n.state==='route'&&!G.prison;
DET.slow.push(()=>{const cp=camera.position;for(const n of NPCS){if(n.active===false||!n.h)continue;const far=Math.hypot(n.pos.x-cp.x,n.pos.z-cp.z)>45;if(!far)continue;
 const q=sundayQuiet(n);if(q&&!n.sunHid&&n.h.g.visible!==false){n.sunHid=true;n.h.g.visible=false;}else if(!q&&n.sunHid){n.sunHid=false;n.h.g.visible=true;}}});

// --- the first of the month: rent notices on doors
const NOTICES=[];{const tex=ctex(128,170,(g)=>{g.fillStyle='#fbfbf4';g.fillRect(0,0,128,170);g.fillStyle='#b0261f';g.font='900 18px Arial';g.textAlign='center';g.fillText('NOTICE',64,26);g.fillStyle='#333';g.font='11px Arial';
  ['RENT IS DUE.','Addressed to:','"OCCUPANT"','','Westhaven','Property Mgmt.'].forEach((t,i)=>g.fillText(t,64,52+i*17));},false);const nm=new THREE.MeshStandardMaterial({map:tex,roughness:.9});const ng=new THREE.PlaneGeometry(.26,.34);
 for(const h of HOUSES.filter((h,i)=>i%2===0).slice(0,14)){const m=new THREE.Mesh(ng,nm);const s=h.face>0?1:-1;m.position.set(h.x+1.5*s,1.5,h.z+s*4.115);m.rotation.y=s>0?0:Math.PI;m.rotation.z=rand(-.08,.08);m.visible=false;scene.add(m);NOTICES.push(m);}}
DET.slow.push(()=>{const on=isFirstOfMonth()&&!G.prison;for(const m of NOTICES)m.visible=on;if(on&&DET.rentDay!==G.day&&!INSIDE&&G.time>7){DET.rentDay=G.day;toast('<em>First of the month.</em>Rent notices are taped to half the doors in town. Not yours. You live in a nest.');}});
DET.peck.push(()=>{if(!isFirstOfMonth())return false;const f=fwd(),bx=goose.pos.x+f.x*.6,bz=goose.pos.z+f.z*.6;const m=NOTICES.find(q=>Math.hypot(q.position.x-bx,q.position.z-bz)<.7);if(!m)return false;goose.peckT=.3;
 toast(pick(['<em>NOTICE.</em>Rent is due. It is addressed to “Occupant.” You are, technically, an occupant.','<em>NOTICE.</em>Late fee: $50. Second late fee: $50. Third late fee: “we will talk.”','<em>NOTICE.</em>“Pets are not permitted.” You are not a pet. Nobody has been able to prove otherwise.']));return true;});

// --- a birthday party on a random porch on Wednesdays. Balloons, a cake, nobody watching.
const BDAY={g:new THREE.Group(),bal:[]};scene.add(BDAY.g);BDAY.g.visible=false;
{const tbl=M(0xf2f2f2,{roughness:.8});box(1,.06,.7,tbl,0,.72,0,BDAY.g);for(const [x,z] of [[-.42,-.28],[.42,-.28],[-.42,.28],[.42,.28]])box(.05,.72,.05,tbl,x,.36,z,BDAY.g);
 [0xe74c3c,0x3498db,0xf1c40f,0x9b59b6,0x2ecc71].forEach((c,i)=>{const b=sph(.2,M(c,{roughness:.35}),.45-i*.2,2.1+(i%2)*.25,-.32,BDAY.g,12,10);b.scale.y=1.2;cyl(.004,.004,1.4,M(0xdddddd),.45-i*.2,1.4+(i%2)*.12,-.32,BDAY.g,3);BDAY.bal.push(b);});}
const CAKE=addObj('cake','A birthday cake',0,-50,0,null,{food:true,rotY:0});CAKE.gone=true;CAKE.mesh.visible=false;
DET.slow.push(()=>{const want=dow()===3&&G.time>10&&G.time<20&&!G.prison;if(want&&BDAY.day!==G.day){BDAY.day=G.day;const hs=HOUSES.filter(h=>Math.abs(h.x)<150&&Math.abs(h.z)<120);const h=hs[(G.day*7)%hs.length];const s=h.face>0?1:-1;
  BDAY.x=h.x-1.2*s;BDAY.z=h.z+s*6.2;BDAY.g.position.set(BDAY.x,0,BDAY.z);BDAY.g.rotation.y=s>0?0:Math.PI;BDAY.g.visible=true;
  CAKE.gone=false;CAKE.respawn=0;CAKE.mesh.visible=true;CAKE.home.set(BDAY.x,.75,BDAY.z);CAKE.pos.copy(CAKE.home);CAKE.rest=true;CAKE.vel.set(0,0,0);BDAY.toasted=false;}
 if(!want&&BDAY.g.visible){BDAY.g.visible=false;if(!CAKE.heldBy){CAKE.gone=true;CAKE.mesh.visible=false;}}
 if(CAKE.gone)CAKE.respawn=0;
 if(BDAY.g.visible&&!BDAY.toasted&&dist(goose.pos,BDAY)<14){BDAY.toasted=true;toast('<em>Happy birthday.</em>Somebody’s. There’s a cake on a table. Nobody is watching the cake.');}});
DET.tick.push(dt=>{if(!BDAY.g.visible)return;BDAY.bal.forEach((b,i)=>{b.position.x+=Math.sin(G.t*1.3+i)*.0015;b.rotation.z=Math.sin(G.t*.9+i*2)*.08;});});

// --- the moon (and on a full moon, Count Flapula)
const MOONC=document.createElement('canvas');MOONC.width=MOONC.height=128;const MOONT=new THREE.CanvasTexture(MOONC);MOONT.colorSpace=THREE.SRGBColorSpace;
const MOON=new THREE.Sprite(new THREE.SpriteMaterial({map:MOONT,fog:false,depthWrite:false,transparent:true}));MOON.visible=false;MOON.renderOrder=-.5;scene.add(MOON);
function moonDraw(off){const g=MOONC.getContext('2d');g.clearRect(0,0,128,128);g.globalCompositeOperation='source-over';const glow=g.createRadialGradient(64,64,30,64,64,62);glow.addColorStop(0,'rgba(240,236,220,.22)');glow.addColorStop(1,'rgba(240,236,220,0)');
 g.fillStyle=glow;g.fillRect(0,0,128,128);g.fillStyle='#f3efe0';g.beginPath();g.arc(64,64,34,0,7);g.fill();g.fillStyle='rgba(190,186,170,.5)';for(const [x,y,r] of [[52,54,7],[74,70,9],[60,80,5],[78,48,4]]){g.beginPath();g.arc(x,y,r,0,7);g.fill();}
 if(Math.abs(off)>.07){g.globalCompositeOperation='destination-out';g.beginPath();g.arc(64+off*72,64,36,0,7);g.fill();g.globalCompositeOperation='source-over';}MOONT.needsUpdate=true;}
DET.anim.push(()=>{const on=isNight()&&outdoors()&&WX.cover<.95&&WX.rain<.5;MOON.visible=on;if(!on)return;const c=camera.position;const d=new THREE.Vector3(-.55,.42,-.72).normalize();const R=Math.min(280,camera.far*.75),k=R/280;
 MOON.position.set(c.x+d.x*R,c.y+d.y*R,c.z+d.z*R);MOON.scale.setScalar(36*k*(isFullMoon()?1.2:1));const off=Math.round((moonPhase()-.5)*2*8)/8;if(off!==DET.moonOff){DET.moonOff=off;moonDraw(off);}});
const FLAPULA_FULL=['THE MOON. IT IS FULL. AS AM I. OF DREAD.','Bleh. BLEH. Tonight I say it twice.','Do you feel it, goose? The night… it CALLS.','I have been waiting twenty-eight days for this. Do not ruin it.','Behold. My cape. In the moonlight. Behold it.'];
DET.slow.push(()=>{if(!isFullMoon()||!isNight()||G.prison)return;if(DET.moonToast!==G.day&&outdoors()&&G.time>=19.6){DET.moonToast=G.day;toast('<em>Full moon.</em>Count Flapula has been looking forward to this all month.');}
 const F=WILDID.flapula;if(!F||G.t<(DET.flapT||0)||dist(F.pos,goose.pos)>12)return;DET.flapT=G.t+rand(7,11);F.sayCD=0;sayText(F,pick(FLAPULA_FULL),true);sTone(F.pos,180,90,.6,'sawtooth',.05);});

// --- snow day: once a winter, the kids build a snow-goose in the park
DET.slow.push(()=>{if(G.prison||WX.cover<.45||G.time<9||G.time>16)return;const key=Math.floor(((G.day||1)-1)/YEAR)+'-'+seasonI();if(SAVE.det.snowDay===key)return;SAVE.det.snowDay=key;persist();
 const spots=[[-6,8],[8,-9],[-14,-6],[12,7]];const [x,z]=spots.find(([x,z])=>onWalkOrLawn(x,z)&&!SNOWG.some(s=>Math.hypot(s.x-x,s.z-z)<2))||spots[0];
 SNOWG.push({x,z,stage:3,g:snowGoose(x,z,3),kids:true});for(const k of NPCS.filter(n=>n.role==='kid'&&n.active!==false)){k.pos.set(x+rand(-2,2),0,z+rand(1.2,2.2));k.sayCD=0;}
 toast('<em>Snow day.</em>School’s closed. The kids built a snow-goose in the park. It’s a good likeness. Better than the posters.');
 const kid=NPCS.find(n=>n.role==='kid'&&n.active!==false);if(kid)setTimeout(()=>sayText(kid,pick(['It’s YOU!','We made you!','Do you like it? Say you like it.']),true),1500);});

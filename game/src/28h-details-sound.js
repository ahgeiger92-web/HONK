/* ---------- little details, part 7: what the town sounds like ----------
   Footsteps by surface (asphalt, wood floors, snow, puddles, car roofs), car radios leaking out of passing cars, a dog
   answering your honk, porch wind chimes, the church organist practising on weekday afternoons, a honk that goes
   hoarse if you spam it, doors that creak, crickets that stop when you get close, kids honking back, and gulls over
   the lake. Hooks: stepSound asks surfStep first; doHonk's radius and sHonk's pitch read DET.hoarse. */
const D7=SAVE.det;const far2=(p,r)=>Math.hypot(goose.pos.x-p.x,goose.pos.z-p.z)>r;

// --- footsteps by surface
function surfStep(v,run,side){const g=goose,p=g.pos;let k=null;
 if(p.y>.45&&PLAT.some(q=>q.car&&p.x>q.x0&&p.x<q.x1&&p.z>q.z0&&p.z<q.z1&&Math.abs(q.y-p.y)<.15))k='metal';
 else if(INSIDE)k='wood';else if(g.inStore||p.y>.5)return false;
 else if(WX.cover>.3&&!onRoad(p.x,p.z))k='snow';
 else if((WX.wet||0)>.4&&(onWalk(p.x,p.z)||onRoad(p.x,p.z)))k='wet';
 else if(onRoad(p.x,p.z))k='road';else return false;
 if(k==='metal'){sTone(p,rand(820,980),640,.07,'square',.05*v);sNoise(p,{len:.05,type:'bandpass',f:3200,q:2,vol:.18*v,a:.002});}
 else if(k==='wood'){sTone(p,rand(150,200)+(side?12:0),110,.08,'sine',.16*v);sNoise(p,{len:.05,type:'lowpass',f:900,vol:.22*v,a:.003});}
 else if(k==='snow'){sNoise(p,{len:run?.1:.14,type:'highpass',f:rand(1800,2600),vol:.2*v,a:.01});sNoise(p,{len:.1,type:'lowpass',f:420,vol:.16*v,a:.005});}
 else if(k==='wet'){sNoise(p,{len:.11,type:'bandpass',f:rand(1100,1700),q:.6,vol:.28*v,a:.003});sNoise(p,{len:.04,type:'highpass',f:4200,vol:.12*v,a:.002});}
 else{sNoise(p,{len:.05,type:'bandpass',f:rand(650,900)+(side?60:0),q:1,vol:.3*v,a:.003});sNoise(p,{len:.03,type:'highpass',f:3800,vol:.06*v,a:.002});}
 DET.surf=k;return true;}

// --- car radios: some cars have something on, and it leaks out when they pass
const CARRAD=['thump','twang','talk','thump','classic'];
DET.tick.push(dt=>{if(!outdoors()||!AC)return;DET.crT=(DET.crT||0)-dt;if(DET.crT>0)return;DET.crT=.25;let best=null,bd=11;
 for(const c of cars){if(!c.g||c.g.visible===false||c.parked||c.exploded)continue;if(c.radioK===undefined)c.radioK=Math.random()<.45?pick(CARRAD):null;if(!c.radioK)continue;const d=Math.hypot(c.pos.x-goose.pos.x,c.pos.z-goose.pos.z);if(d<bd){bd=d;best=c;}}
 if(!best)return;const p=best.pos,b=(DET.crB=(DET.crB||0)+1),v=.5*(1-bd/11);
 if(best.radioK==='thump'){sTone(p,62,48,.22,'sine',.5*v);if(b%2)sNoise(p,{len:.04,type:'highpass',f:6000,vol:.05*v});}
 else if(best.radioK==='twang'){sTone(p,[196,247,294,247][b%4],[196,247,294,247][b%4]*.98,.22,'triangle',.12*v);}
 else if(best.radioK==='classic'){sTone(p,[110,110,147,131][b%4],98,.2,'sawtooth',.06*v);sNoise(p,{len:.05,type:'bandpass',f:2200,vol:.06*v});}
 else sNoise(p,{len:.2,type:'bandpass',f:rand(350,700),q:3,vol:.16*v,a:.02});});

// --- somebody's dog answers; the kids honk back
DET.honk.push(()=>{if(!outdoors())return;const t=G.t;
 if(t>(DET.dogCD||0)){DET.dogCD=t+6;const dogs=[DOG,PICK].filter(d=>d&&d.pos&&(!d.g||d.g.visible!==false));let best=null,bd=40;for(const d of dogs){const dd=dist(d.pos,goose.pos);if(dd<bd){bd=dd;best=d;}}
  if(best){const p=best.pos.clone();setTimeout(()=>sBark(p),650);setTimeout(()=>sBark(p),1000);if(!D7.dogAns){D7.dogAns=1;setTimeout(()=>toast(`<em>${best.name||'Pickles'}</em>Answers. You have started something.`),1200);}}
  else if(Math.random()<.3){const a=rand(0,6.28),p=V(goose.pos.x+Math.sin(a)*60,0,goose.pos.z+Math.cos(a)*60);setTimeout(()=>{if(!playFile('bark',p,.25,1.1))sTone(p,560,300,.1,'sawtooth',.05);},900);}}
 if(t>(DET.kidCD||0)){const kid=NPCS.find(n=>n.role==='kid'&&n.active!==false&&!n.sleep&&n.state!=='flee'&&n.h&&dist(n.pos,goose.pos)<15);if(kid){DET.kidCD=t+8;
  setTimeout(()=>{if(kid.active===false)return;kid.sayCD=0;sayText(kid,pick(['HONK!','honk honk!','HOOOONK','HONK! (hops)']),true);sTone(kid.pos,720,560,.2,'square',.1);sTone(kid.pos,760,600,.16,'square',.08,.24);
   const ad=NPCS.find(n=>n.role!=='kid'&&n.role!=='animal'&&n.active!==false&&n.state==='route'&&n.h&&dist(n.pos,kid.pos)<10);if(ad&&Math.random()<.5)setTimeout(()=>{ad.sayCD=0;sayText(ad,pick(['Don’t encourage it.','Please don’t honk at the goose.','We don’t honk back, sweetie.']),true);},900);},700);}}});

// --- a honk goes hoarse if you overdo it
DET.honk.push(()=>{DET.hoarse=Math.min(1,(DET.hoarse||0)+.11);if(DET.hoarse>.65&&!DET.hoarseSaid){DET.hoarseSaid=1;toast('<em>Honk</em>Your honk is going. Maybe drink some pond.');}
 if(DET.hoarse>.4&&AC)sNoise(goose.pos,{len:.28,type:'bandpass',f:900,q:1.5,vol:.18*DET.hoarse,a:.02});});
DET.tick.push(dt=>{if(DET.hoarse>0){DET.hoarse=Math.max(0,DET.hoarse-dt*(goose.inWater||inPond(goose.pos.x,goose.pos.z)?.12:.025));if(DET.hoarse<.2)DET.hoarseSaid=0;}});
const hoarseRate=()=>1-.18*(DET.hoarse||0);

// --- doors creak (the bank oils its hinges; of course it does)
DET.tick.push(()=>{if(INSIDE===DET.lastIn)return;const I=INSIDE||DET.lastIn;DET.lastIn=INSIDE;if(!I||!AC||I===BANK)return;const f=280+hrand(I.id.length,I.id.charCodeAt(0),3)*260;
 sTone(goose.pos,f,f*1.6,.45,'sawtooth',.035);sTone(goose.pos,f*1.5,f*.9,.3,'square',.02,.35);});

// --- porch wind chimes
const CHIMES=[];{const hs=HROWS.flatMap(r=>r.hs).filter((h,i)=>i%7===2).slice(0,4);for(const h of hs){const p=porchOf(h),s=sideOf(h);const g=new THREE.Group();g.position.set(p.x-.9,2.35,p.z-s*.35);scene.add(g);
 cyl(.11,.11,.015,M(0x8a6a4a),0,0,0,g,10);const rods=[];for(let i=0;i<5;i++){const a=i/5*6.28;const r=new THREE.Group();r.position.set(Math.sin(a)*.08,-.01,Math.cos(a)*.08);g.add(r);cyl(.008,.008,.22+i*.04,M(0xc8ccd0,{metalness:.9,roughness:.25}),0,-(.11+i*.02),0,r,5);rods.push(r);}
 CHIMES.push({g,rods,x:g.position.x,z:g.position.z,t:rand(0,3),notes:[1046,1175,1319,1568,1760].map(f=>f*(.9+hrand(h.x,h.z,5)*.2))});}}
DET.tick.push(dt=>{if(!outdoors())return;const wind=.25+(WX.rain||0)*.6+(WX.fog?0:.1);for(const C of CHIMES){const d=Math.hypot(goose.pos.x-C.x,goose.pos.z-C.z);if(d>30)continue;
 C.rods.forEach((r,i)=>{r.rotation.x=Math.sin(G.t*(1.6+i*.3)+i)*.25*wind;r.rotation.z=Math.cos(G.t*(1.3+i*.2)+i*2)*.2*wind;});
 C.t-=dt*(d<1.6?6:1);if(C.t<=0&&AC){C.t=rand(.6,2.6)/wind;const n=d<1.6?3:1;for(let k=0;k<n;k++)sTone(V(C.x,2,C.z),pick(C.notes),pick(C.notes)*1.002,1.6,'sine',.05,k*.12);}}});

// --- the organist practises weekday afternoons; one hymn, since 1987
const HYMN=[[262,330,392],[220,262,330],[175,220,262],[196,247,294],[262,330,392],[175,220,262],[196,247,294],[262,330,392]];const CHP={x:CHURCH.door[0],z:CHURCH.door[1]};
DET.tick.push(dt=>{const d=dow();if(!outdoors()||d<1||d>5||G.time<15||G.time>=17||!AC){return;}const dd=Math.hypot(goose.pos.x-CHP.x,goose.pos.z-CHP.z);if(dd>48)return;
 DET.orgT=(DET.orgT||0)-dt;if(DET.orgT>0)return;const i=(DET.orgI=(DET.orgI||0)+1)%HYMN.length;const wrong=Math.random()<.12;DET.orgT=wrong?2.6:1.5;const p=V(CHP.x,3,CHP.z-4);
 HYMN[i].forEach((f,k)=>{const ff=wrong&&k===1?f*1.06:f;sTone(p,ff,ff,1.4,'triangle',.07);sTone(p,ff*2,ff*2,1.4,'square',.012);});sTone(p,HYMN[i][0]/2,HYMN[i][0]/2,1.4,'sine',.08);
 if(dd<26&&!D7.organ){D7.organ=1;persist();toast('<em>Westhaven Community Church</em>The organist is practising. It is the same hymn. It is always the same hymn.');}});

// --- crickets at night, which stop when you get close
const CRICK=[];{let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<300&&CRICK.length<40;i++){const x=-150+r()*300,z=-180+r()*310;if(onWalk(x,z)||onRoad(x,z)||WATERS.some(W=>((x-W.x)/(W.rx||W.r||10))**2+((z-W.z)/(W.rz||W.r||10))**2<1.3))continue;CRICK.push({x,z,t:r()*2,quiet:0,f:4200+r()*900});}}
DET.tick.push(dt=>{if(!outdoors()||!isNight()||!AC||(WX.rain||0)>.5||WX.cover>.3)return;for(const C of CRICK){const d=Math.hypot(goose.pos.x-C.x,goose.pos.z-C.z);if(d>28)continue;if(d<6){C.quiet=4;continue;}
 if(C.quiet>0){C.quiet-=dt;continue;}C.t-=dt;if(C.t<=0){C.t=rand(.7,1.4);const p=V(C.x,.2,C.z);for(let k=0;k<3;k++)sTone(p,C.f,C.f*1.01,.04,'sine',.04,k*.07);}}});

// --- gulls over the lake
const GULLS=[];{const wm=M(0xf4f4f0,{roughness:.8}),gm=M(0x9aa0a6,{roughness:.8});for(let i=0;i<4;i++){const g=new THREE.Group();scene.add(g);sph(.16,wm,0,0,0,g,8,6).scale.set(1,.8,2);sph(.08,wm,0,.06,.26,g,6,5);cone(.025,.08,M(0xe8b040),0,.06,.36,g,5).rotation.x=Math.PI/2;
 const wl=new THREE.Group(),wr=new THREE.Group();g.add(wl,wr);box(.6,.02,.22,gm,-.3,0,0,wl);box(.6,.02,.22,gm,.3,0,0,wr);GULLS.push({g,wl,wr,a:i*1.6,r:12+i*4,y:7+i*1.5,sp:.25+i*.05,swoop:0});}}
DET.tick.push(dt=>{const d=Math.hypot(goose.pos.x-LAKE.x,goose.pos.z-LAKE.z);const vis=outdoors()&&d<140&&!isNight();for(const Gl of GULLS){Gl.g.visible=vis;if(!vis)continue;Gl.a+=dt*Gl.sp;
 let x=LAKE.x+Math.cos(Gl.a)*Gl.r*1.6,z=LAKE.z+Math.sin(Gl.a)*Gl.r*.7,y=Gl.y+Math.sin(G.t*.7+Gl.r)*.6;if(Gl.swoop>0){Gl.swoop-=dt;const k=Math.sin(Math.min(1,Gl.swoop/3)*Math.PI);x+=(goose.pos.x-x)*k*.9;z+=(goose.pos.z-z)*k*.9;y+=(1.6-y)*k;}
 Gl.g.position.set(x,y,z);Gl.g.rotation.y=-Gl.a+(Gl.sp>0?0:Math.PI);const f=Math.sin(G.t*9+Gl.r)*.5;Gl.wl.rotation.z=f;Gl.wr.rotation.z=-f;}
 if(!vis||!AC)return;DET.gullT=(DET.gullT||rand(3,7))-dt;if(DET.gullT<=0&&d<70){DET.gullT=rand(3,8);const Gl=pick(GULLS);for(let k=0;k<3;k++)sTone(Gl.g.position,1900-k*120,950,.22,'sawtooth',.05,k*.26);}
 const food=goose.holding&&goose.holding.food;if(food&&d<45&&G.t>(DET.gullSw||0)){DET.gullSw=G.t+25;const Gl=pick(GULLS);Gl.swoop=3;for(let k=0;k<4;k++)sTone(Gl.g.position,2100,1100,.18,'sawtooth',.06,k*.2);
  if(!D7.gull){D7.gull=1;persist();toast('<em>Seagull</em>It looks at your food. Seagulls have no rules. You respect that.');}}});

/* ---------- little details, part 4: the town's own life ----------
   Hooks: detNPC runs DET.npc (kids chasing the ice cream truck), useItem opens packages via openPackage.
   This file: a delivery van that drops packages on porches (steal them, open them), Rosa skipping the house with the
   dog (Pickles), lawns that grow all week and get mowed on Saturday, raccoons on bin night (bin day itself and the yard
   sale live in 29-prompts-tick; this adds the raccoons and the yard-sale signs), a lost cat (posters, and the cat), the
   ice cream truck (kids chase it), the gas sign's daily price, and the market's employee of the month. Everything is placed from HOUSES at load, so new houses just work. */
const sideOf=h=>h.face>0?1:-1;
const porchOf=h=>({x:h.x+1.5*sideOf(h),z:h.z+sideOf(h)*4.75});
function curbOf(h){const s=sideOf(h);for(let k=5;k<26;k+=.5)if(onRoad(h.x,h.z+s*k))return h.z+s*k;return null;}
const HROWS=(()=>{const rows=[];for(const h of HOUSES){if(Math.abs(h.x)>165||Math.abs(h.z)>140)continue;const c=curbOf(h);if(c===null)continue;const s=sideOf(h);
  let r=rows.find(r=>r.s===s&&Math.abs(r.curb-c)<1.5);if(!r){r={s,curb:c,hs:[]};rows.push(r);}r.hs.push(h);}
 for(const r of rows){r.hs.sort((a,b)=>a.x-b.x);r.lane=r.curb+r.s*1.75;}return rows.filter(r=>r.hs.length>=2).sort((a,b)=>b.hs.length-a.hs.length);})();
const dayOn=(d,a,b)=>dow()===d&&G.time>=a&&G.time<b;
function textPlane(w,h,cw,ch,draw,parent,x,y,z,ry,two){const t=ctex(cw,ch,draw,false);const m=new THREE.MeshStandardMaterial({map:t,roughness:.85});const out=[];for(const sd of two?[1,-1]:[1]){const p=mesh(new THREE.PlaneGeometry(w,h),m,0,0,0,parent,false);p.position.set(x,y,z+(two?.012*sd:0));p.rotation.y=ry+(sd<0?Math.PI:0);out.push(p);}return {mat:m,meshes:out};}

// --- street vehicles (the delivery van, the ice cream truck): drive a list of points, stop, wait for geese
function mkTruck(body,roof,label){const g=new THREE.Group();scene.add(g);g.visible=false;const bm=M(body,{roughness:.5});box(2,2.3,3.3,bm,0,1.45,-.5,g);box(2,1.5,1.3,bm,0,1.05,1.75,g);box(1.9,.7,.05,M(0x1d2a33,{roughness:.2,metalness:.3}),0,1.5,2.41,g);
 for(const [x,z] of [[-.95,1.5],[.95,1.5],[-.95,-1.4],[.95,-1.4]]){const w=cyl(.38,.38,.28,M(0x1a1a1a),x,.38,z,g,12);w.rotation.z=Math.PI/2;}
 if(roof)roof(g);if(label)for(const sd of [1,-1]){const t=textPlane(3,1.1,300,110,label,g,sd*1.011,1.75,-.5,sd*Math.PI/2,false);}return {g,path:[],i:0,wait:0,on:false,sp:5.5,honkCD:0};}
function truckGo(T,pts){T.path=pts;T.i=0;T.wait=0;T.on=true;T.g.visible=true;T.g.position.set(pts[0].x,0,pts[0].z);}
function truckStep(T,dt){if(!T.on)return;if(T.wait>0){T.wait-=dt;return;}const p=T.path[T.i];if(!p){T.on=false;T.g.visible=false;if(T.onEnd)T.onEnd();return;}
 const g=T.g.position,dx=p.x-g.x,dz=p.z-g.z,d=Math.hypot(dx,dz),fx=dx/(d||1),fz=dz/(d||1);const gx=goose.pos.x-g.x,gz=goose.pos.z-g.z,ahead=gx*fx+gz*fz,side=Math.abs(gx*fz-gz*fx);
 if(!INSIDE&&ahead>0&&ahead<4.6&&side<1.5){T.honkCD-=dt;if(T.honkCD<=0){T.honkCD=2.6;sTone(T.g.position,330,318,.32,'square',.1);sTone(T.g.position,262,255,.32,'square',.08,.38);}return;}
 const s=Math.min(d,T.sp*dt);g.x+=fx*s;g.z+=fz*s;if(d>.05)T.g.rotation.y=Math.atan2(fx,fz);if(d<.06){if(p.stop){T.wait=p.stop;if(p.fn)p.fn();}T.i++;}}
function rowPath(r,picks,stop,fn){const dir=r.hs[0].x<r.hs[r.hs.length-1].x?1:-1;const xs=picks.map(h=>h.x);const pts=[{x:Math.min(...xs)-30,z:r.lane}];for(const h of picks)pts.push({x:h.x,z:r.lane,stop,fn:()=>fn(h)});pts.push({x:Math.max(...xs)+30,z:r.lane});return pts;}

// --- the delivery van and porch packages
const VAN=mkTruck(0xf2efe8,null,(g)=>{g.fillStyle='#f2efe8';g.fillRect(0,0,300,110);g.fillStyle='#8a5a2b';g.fillRect(0,70,300,14);g.font='900 34px Arial';g.fillText('PARCEL-ISH',14,48);g.font='italic 15px Arial';g.fillText('We leave it somewhere.',16,104);});
const PKGS=[];for(let i=0;i<6;i++){const o=addObj('package','A package',0,-50,0,null,{});o.gone=true;o.mesh.visible=false;PKGS.push(o);}
function dropPackage(h){const o=PKGS.find(q=>q.gone&&!q.heldBy);if(!o)return;const p=porchOf(h);o.gone=false;o.respawn=0;o.mesh.visible=true;o.home.set(p.x+rand(-.3,.3),0,p.z);o.pos.copy(o.home);o.rest=true;o.vel.set(0,0,0);o.taken=false;o.opened=false;o.dropDay=G.day;}
VAN.sp=6;
DET.slow.push(()=>{if(G.prison||!HROWS.length)return;if(G.time>=10&&G.time<10.4&&dow()!==0&&DET.vanDay!==G.day){DET.vanDay=G.day;
  for(const o of PKGS)if(!o.gone&&!o.heldBy&&o.dropDay!==G.day){o.gone=true;o.mesh.visible=false;}// the owners finally came out for yesterday's
  const r=HROWS[(G.day||1)%Math.min(3,HROWS.length)];const picks=r.hs.filter((h,i)=>i%2===(G.day%2)).slice(0,4);truckGo(VAN,rowPath(r,picks,2.5,dropPackage));}
 for(const o of PKGS)if(o.heldBy===goose&&!o.taken){o.taken=true;chaos(6,'Stole a package off a porch',goose.pos);if(!SAVE.det.pkg){SAVE.det.pkg=1;persist();toast('<em>Package.</em>Peck (while holding it) to open it. You can’t. You will try anyway.');}}
 for(const o of PKGS)if(o.gone)o.respawn=0;});
const PKGIN=[['A smaller box. Inside that, a smaller box. Inside that: nothing. Someone is being messed with.',null],['A phone case for a phone nobody in Westhaven owns.',null],['Bulk birdseed. Frankly, insulting.',null],['Four loaves of bread. Finally. Someone gets it.','bread'],['A $20 gift card to the market. Basically cash.','cash'],['Socks. Six pairs. You have no feet that fit socks.',null],['A book called “Geese: Friend or Foe?” Foe. Next.',null],['Bubble wrap. You pop all of it. It takes forty minutes. Worth it.',null]];
function openPackage(o){if(o.opened)return;o.opened=true;goose.holding=null;o.heldBy=null;o.gone=true;o.mesh.visible=false;sNoise(goose.pos,{len:.35,type:'highpass',f:1400,vol:.3});puff(goose.pos,2);
 const [t,k]=pick(PKGIN);toast('<em>You opened it.</em>'+t);if(k==='bread'){SAVE.bread=(SAVE.bread||0)+4;persist();}if(k==='cash')addCash(20,'Gift card',true);}

// --- Rosa skips the house with the dog. The dog is Pickles. Pickles is small. Pickles knows.
const PICK=(()=>{const hs=HOUSES.filter(h=>h.z<-30&&h.z>-60&&curbOf(h)!==null);if(!hs.length)return null;hs.sort((a,b)=>Math.abs(a.x-12)-Math.abs(b.x-12));const h=hs[0],s=sideOf(h);
 const m=critter(SPEC.bulldog);m.g.scale.setScalar(.72);scene.add(m.g);const ax=h.x-2.2*s,az=h.z+s*6.4;const pole=cyl(.03,.03,.5,M(0x666666),ax,.25,az,scene,6);
 const sg=new THREE.Group();sg.position.set(h.x+3.6*s,0,h.z+(curbOf(h)-h.z)*.86);sg.rotation.y=s>0?0:Math.PI;scene.add(sg);cyl(.03,.03,1,M(0x6b4a2b),0,.5,0,sg,5);
 textPlane(.6,.4,180,120,(g)=>{g.fillStyle='#f4e9c9';g.fillRect(0,0,180,120);g.fillStyle='#a0261f';g.font='900 26px Arial';g.textAlign='center';g.fillText('BEWARE',90,34);g.fillText('OF DOG',90,62);g.fillStyle='#333';g.font='italic 15px Arial';g.fillText('(he is small)',90,86);g.fillText('(he knows)',90,106);},sg,0,1.05,.02,0,true);
 const P={h,m,ax,az,pos:V(ax,0,az),rot:0,barkT:0,name:'Pickles',sayCD:0,bubbleT:0,h2:.7};
 const stop=ROSA.routes&&ROSA.routes.mail?ROSA.routes.mail.reduce((b,w)=>Math.abs(w[0]-h.x)<Math.abs(b[0]-h.x)?w:b):null;if(stop&&Math.abs(stop[0]-h.x)<9)stop[2]=0;// no stop at Pickles' house
 return P;})();
DET.tick.push(dt=>{const P=PICK;if(!P||G.prison)return;const gd=dist(P.pos,goose.pos),rd=ROSA.active!==false?dist(P.pos,ROSA.pos):99;let tx=P.ax,tz=P.az,mad=false;
 if(gd<8&&outdoors()){mad=true;const a=Math.atan2(goose.pos.x-P.ax,goose.pos.z-P.az);tx=P.ax+Math.sin(a)*Math.min(2.2,gd);tz=P.az+Math.cos(a)*Math.min(2.2,gd);}else if(rd<11){mad=true;const a=Math.atan2(ROSA.pos.x-P.ax,ROSA.pos.z-P.az);tx=P.ax+Math.sin(a)*2.2;tz=P.az+Math.cos(a)*2.2;}
 P.pos.x+=(tx-P.pos.x)*Math.min(1,dt*(mad?5:1.5));P.pos.z+=(tz-P.pos.z)*Math.min(1,dt*(mad?5:1.5));const look=mad?(gd<8?goose.pos:ROSA.pos):{x:P.ax+1,z:P.az+(P.h.face>0?1:-1)};P.rot+=angD(P.rot,Math.atan2(look.x-P.pos.x,look.z-P.pos.z))*Math.min(1,dt*6);
 P.m.g.position.set(P.pos.x,mad?Math.abs(Math.sin(G.t*14))*.06:0,P.pos.z);P.m.g.rotation.y=P.rot;
 if(mad){P.barkT-=dt;if(P.barkT<=0){P.barkT=rand(.5,1.1);if(!playFile('bark',P.pos,.45,1.6))sTone(P.pos,900,600,.08,'square',.12);}}
 if(rd<10&&G.t>(DET.rosaCD||0)){DET.rosaCD=G.t+80;sayText(ROSA,pick(['Not today, Pickles.','Nope. Nope. Nope.','I will be leaving YOUR mail at the post office, sir.','We’ve talked about this, Pickles.']),true);}});

// --- lawns grow all week; Saturday morning, Hal mows them
const LAWNS=[];{const hs=HROWS.slice(0,3).flatMap(r=>r.hs.slice(0,3));const geo=new THREE.ConeGeometry(.05,1,3);geo.translate(0,.5,0);const N=hs.length*40;
 const im=new THREE.InstancedMesh(geo,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95}),N);im.frustumCulled=false;scene.add(im);let k=0;
 hs.forEach((h,li)=>{const s=sideOf(h),c=curbOf(h);const z0=h.z+s*5.4,z1=c-s*1.2;const L={h,z0,z1,x0:h.x-3.8,x1:h.x-.4,ids:[]};
  for(let i=0;i<40;i++){const u=hrand(i,li,41),v=hrand(li,i,43);L.ids.push({i:k,x:L.x0+u*(L.x1-L.x0),z:z0+v*(z1-z0),u,v,r:hrand(i,i,47)});im.setColorAt(k,col([0x5d9a3a,0x6fae45,0x4f8a34][i%3]));k++;}LAWNS.push(L);});
 LAWNS.im=im;}
const HAL={h:makeHuman({skin:0xe2a77e,shirt:0x6b8e23,pants:0x3e5f9a,cap:0xc0392b,hair:0x8a6a4a,mustache:0x8a6a4a}),mower:new THREE.Group(),name:'Hal',pos:V(),rot:0,sayCD:0,bubbleT:0,h2:1.9};
scene.add(HAL.h.g);HAL.h.g.visible=false;box(.55,.3,.7,M(0xc0392b,{roughness:.4}),0,.28,0,HAL.mower);for(const sd of [-1,1])box(.03,.03,.8,M(0x333333),sd*.22,.6,-.42,HAL.mower).rotation.x=-.6;scene.add(HAL.mower);HAL.mower.visible=false;
function lawnTick(){if(!LAWNS.length)return;const o=_o3;const sat=dow()===6;const mowT=sat?clamp((G.time-9)/3,0,1):0;const since=sat?(G.time>=12?(G.time-12)/24:7):((dow()+1)%7)+(G.time/24);const grow=clamp(since/6,0,1);
 LAWNS.forEach((L,li)=>{const cut=clamp(mowT*LAWNS.length-li,0,1);for(const q of L.ids){const isCut=sat&&q.u<cut;const hgt=isCut||(!sat&&since<.02)?.05:.05+grow*(.25+q.r*.12);o.position.set(q.x,0,q.z);o.rotation.set(0,q.r*6,0);o.scale.set(1,hgt,1);o.updateMatrix();LAWNS.im.setMatrixAt(q.i,o.matrix);}});LAWNS.im.instanceMatrix.needsUpdate=true;}
DET.slow.push(lawnTick);
DET.tick.push(dt=>{const on=dow()===6&&G.time>=9&&G.time<12&&!G.prison&&LAWNS.length;HAL.h.g.visible=HAL.mower.visible=!!on;if(!on)return;const f=clamp((G.time-9)/3,0,.9999)*LAWNS.length;const L=LAWNS[Math.floor(f)],u=f%1;
 const rows=6,ri=Math.floor(u*rows),ru=(u*rows)%1;const x=L.x0+(L.x1-L.x0)*(ri%2?1-ru:ru),z=L.z0+(L.z1-L.z0)*((ri+.5)/rows);const dir=ri%2?-1:1;HAL.mower.position.set(x+dir*.55,0,z);HAL.mower.rotation.y=dir>0?Math.PI/2:-Math.PI/2;
 HAL.pos.set(x-dir*.35,0,z);HAL.rot=dir>0?Math.PI/2:-Math.PI/2;HAL.h.g.position.copy(HAL.pos);HAL.h.g.rotation.y=HAL.rot;animHuman(HAL.h,dt,'walk',1.1,G.t);
 if(dist(HAL.pos,goose.pos)<32&&outdoors()){DET.mowT=(DET.mowT||0)-dt;if(DET.mowT<=0){DET.mowT=.42;sNoise(HAL.pos,{len:.5,type:'lowpass',f:220,vol:.12,a:.05});}}
 if(dist(HAL.pos,goose.pos)<6&&G.t>(DET.halCD||0)){DET.halCD=G.t+45;sayText(HAL,pick(['Stripes. You gotta do stripes.','Saturday’s for the lawn, buddy.','Don’t you DARE sit on it.','Six days that grass had. Six days.']),true);}});

// --- trash night: bin day is Tuesday (29-prompts-tick, BINS). That night the raccoons work the cans that are still standing.
const RACC=[0,1].map(()=>{const r=makeRaccoon();r.g.visible=false;scene.add(r.g);return {r,bin:null,flee:0,gone:false,pos:V(),name:'Raccoon',sayCD:0,bubbleT:0,h2:.6};});
DET.slow.push(()=>{const night=(dow()===2&&G.time>=20)||(dow()===3&&G.time<5);const cans=BINS.filter(o=>!o.gone&&!o.heldBy);
 RACC.forEach((R,i)=>{if(night&&!R.r.g.visible&&!R.gone&&cans.length){const b=cans[(i*3+(G.day||0))%cans.length];R.bin=b;R.pos.set(b.pos.x+rand(-.6,.6),0,b.pos.z+rand(.5,1));R.r.g.visible=true;R.flee=0;tipCan(b,rand(0,6.28));}
  if(!night||(R.bin&&R.bin.gone)){if(R.r.g.visible&&R.flee<=0)R.r.g.visible=false;if(!night)R.gone=false;}});
 if(night&&!SAVE.det.raccoon&&RACC.some(R=>R.r.g.visible&&dist(R.pos,goose.pos)<14)){SAVE.det.raccoon=1;persist();toast('<em>Trash night.</em>The raccoons have a system. You respect the system.');}});
DET.tick.push(dt=>{for(const R of RACC){if(!R.r.g.visible)continue;const g=R.r.g;const gd=dist(R.pos,goose.pos);if(gd<4.5&&!R.flee){R.flee=2.2;R.fa=Math.atan2(R.pos.x-goose.pos.x,R.pos.z-goose.pos.z);sTone(R.pos,1400,900,.12,'sawtooth',.06);}
 if(R.flee>0){R.flee-=dt;R.pos.x+=Math.sin(R.fa)*6*dt;R.pos.z+=Math.cos(R.fa)*6*dt;g.rotation.set(0,R.fa,0);if(R.flee<=0){g.visible=false;R.gone=true;}}
 else if(R.bin){g.rotation.y=Math.atan2(R.bin.pos.x-R.pos.x,R.bin.pos.z-R.pos.z);g.rotation.x=Math.sin(G.t*9+R.pos.x)*.12;}g.position.set(R.pos.x,0,R.pos.z);}});

// --- yard sale signs: Friday and Saturday, hand-lettered, pointing at Marlene's sale (29-prompts-tick, SALEPOS)
const YSIGNS=[];function ysignsBuild(){YSIGNS.built=true;const pts=[[-RX-RW/2-1.8,22],[-20,RZ+RW/2+1.8],[-RX-RW/2-1.8,-6],[-62,30.6]];for(const [x,z] of pts){if(!onWalk(x,z)&&!(Math.abs(z-30.6)<.1))continue;const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);g.visible=false;
  const a=Math.atan2(SALEPOS.x-x,SALEPOS.z-z);cyl(.025,.025,1,M(0x6b4a2b),0,.5,0,g,5);
  textPlane(.7,.36,200,100,(c)=>{c.fillStyle=pick(['#ffe36e','#ff9fb3','#9fe0ff']);c.fillRect(0,0,200,100);c.fillStyle='#222';c.font='900 30px Arial';c.textAlign='center';c.fillText('YARD SALE',100,40);c.font='700 20px Arial';c.fillText('SAT 8–2  ➜',100,76);},g,0,1.05,.02,0,true);
  g.rotation.y=a-Math.PI/2;YSIGNS.push(g);}}
DET.slow.push(()=>{if(!YSIGNS.built)ysignsBuild();const on=(dow()===5||(dow()===6&&G.time<14))&&!G.prison;for(const g of YSIGNS)g.visible=on;});

// --- the lost cat: posters go up on day two; find Waffles, walk him home
const WAFF={c:null,state:'lost',pos:V(),rot:0,name:'Waffles',sayCD:0,bubbleT:0,h2:.6,spots:[[-118,-44],[88,62],[-58,96],[62,-60]]};
{const hs=HROWS.length?HROWS[Math.min(2,HROWS.length-1)].hs:[];WAFF.home=hs.length?hs[Math.floor(hs.length/2)]:null;}
const WPOST=[];if(WAFF.home){const tex=(g)=>{g.fillStyle='#fffdf5';g.fillRect(0,0,180,240);g.fillStyle='#222';g.textAlign='center';g.font='900 30px Arial';g.fillText('LOST CAT',90,36);g.fillStyle='#e8952a';g.beginPath();g.ellipse(90,95,40,32,0,0,7);g.fill();
  g.beginPath();g.moveTo(62,72);g.lineTo(66,48);g.lineTo(80,66);g.fill();g.beginPath();g.moveTo(118,72);g.lineTo(114,48);g.lineTo(100,66);g.fill();g.fillStyle='#222';g.fillRect(74,88,8,3);g.fillRect(98,88,8,3);
  g.font='900 22px Arial';g.fillText('WAFFLES',90,152);g.font='13px Arial';['Orange. Judgmental.','Answers to nothing.','Will NOT come if called.','REWARD. Please.'].forEach((t,i)=>g.fillText(t,90,174+i*16));};
 const h=WAFF.home,s=sideOf(h),E=RX+RW/2+1.8,T=RZ+RW/2+1.8;const spots=[[h.x+3.6*s,curbOf(h)-s*.9,1],[-E,-4],[8,T],[E,4],[-8,-T]];
 for(const [x,z,own] of spots){if(!own&&!onWalk(x,z))continue;const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);g.visible=false;cyl(.03,.03,1.7,M(0x6b4a2b),0,.85,0,g,5);textPlane(.42,.56,180,240,tex,g,0,1.35,.04,0,true);g.rotation.y=rand(0,6.28);WPOST.push(g);}}
DET.slow.push(()=>{if(!WAFF.home||SAVE.det.waffles||G.prison)return;const show=(G.day||1)>=2;for(const g of WPOST)g.visible=show;if(!show)return;
 if(!WAFF.c){WAFF.c=critter(Object.assign({},SPEC.cat,{c:0xe8952a,belly:0xf3c88a}));scene.add(WAFF.c.g);WAFF.c.g.scale.setScalar(.9);const sp=WAFF.spots[(SAVE.det.wSeed=SAVE.det.wSeed??Math.floor(Math.random()*4))%4];WAFF.pos.set(sp[0],0,sp[1]);WAFF.c.g.position.copy(WAFF.pos);}
 if(DET.wPosterT!==G.day&&dist(goose.pos,WPOST[0]?WPOST[0].position:{x:9e9,z:0})<6){DET.wPosterT=G.day;toast('<em>LOST CAT.</em>Waffles. Orange. Judgmental. Reward. The owner’s lawn has a sign that says WAFFLES COME HOME.');}
 if(WAFF.state==='lost'&&dist(WAFF.pos,goose.pos)<3&&outdoors()){WAFF.state='follow';sayText(WAFF,'…mrrp.',true);toast('<em>Waffles.</em>The cat from the posters. He has decided, on his own terms, to follow you. Walk him home.');}
 const hp=porchOf(WAFF.home);if(WAFF.state==='follow'&&Math.hypot(WAFF.pos.x-hp.x,WAFF.pos.z-hp.z)<7){WAFF.state='home';SAVE.det.waffles=1;persist();for(const g of WPOST)g.visible=false;addCash(25,'Reward: Waffles is home');
  setTimeout(()=>toast('<em>Waffles is home.</em>He walks in like nothing happened. He does not thank you. He does not thank anyone.'),600);WAFF.c.g.visible=false;}});
DET.tick.push(dt=>{const W=WAFF;if(!W.c||W.state==='home')return;let sp=0;if(W.state==='follow'){const a=goose.h+Math.PI-.9,tx=goose.pos.x+Math.sin(a)*1.6,tz=goose.pos.z+Math.cos(a)*1.6;const d=Math.hypot(tx-W.pos.x,tz-W.pos.z);
  if(d>25){if(G.t>(DET.wWaitCD||0)){DET.wWaitCD=G.t+20;sayText(W,'*sits down*',true);}}else if(d>.5){sp=Math.min(d*2,4.2);W.rot=Math.atan2(tx-W.pos.x,tz-W.pos.z);W.pos.x+=Math.sin(W.rot)*sp*dt;W.pos.z+=Math.cos(W.rot)*sp*dt;}}
 W.c.g.position.set(W.pos.x,0,W.pos.z);W.c.g.rotation.y=W.rot;if(W.c.legs)W.c.legs.forEach((l,i)=>{l.rotation.x=sp?Math.sin(G.t*14+i*Math.PI)*.5:0;});});

// --- ice cream truck (not in winter, not in the rain). The kids hear it from anywhere.
const ICE=mkTruck(0xf8f4f0,(g)=>{const c=cone(.5,1.1,M(0xd8a55a),0,3.1,-.6,g,10);c.rotation.x=Math.PI;sph(.48,M(0xf4b6c8,{roughness:.5}),0,3.75,-.6,g,12,10);},(g)=>{g.fillStyle='#f8f4f0';g.fillRect(0,0,300,110);g.fillStyle='#f4b6c8';g.fillRect(0,0,300,18);g.fillStyle='#7ac1f0';g.fillRect(0,92,300,18);g.fillStyle='#d0402a';g.font='900 30px Arial';g.fillText('MR. SCOOPS',16,60);g.fillStyle='#333';g.font='italic 14px Arial';g.fillText('do not chase the truck',18,84);});
ICE.sp=3.4;const JINGLE=[[523,.18],[659,.18],[784,.18],[659,.18],[523,.18],[587,.36],[494,.18],[587,.18],[698,.18],[587,.18],[523,.42]];
DET.slow.push(()=>{if(G.prison||!HROWS.length)return;if(G.time>=14&&G.time<14.3&&seasonName()!=='Winter'&&WX.rain<.2&&DET.iceDay!==G.day){DET.iceDay=G.day;const r=HROWS[Math.min(1,HROWS.length-1)];const picks=[r.hs[0],r.hs[Math.floor(r.hs.length/2)],r.hs[r.hs.length-1]];truckGo(ICE,rowPath(r,picks,9,()=>{}));}
 if(ICE.on&&AC&&dist(ICE.g.position,goose.pos)<70&&G.t>(DET.jingT||0)){DET.jingT=G.t+5.2;let t=0;for(const [f,l] of JINGLE){sTone(ICE.g.position,f,f,l*.9,'triangle',.07,t);t+=l;}}});
DET.npc.push((n,dt)=>{if(!ICE.on||n.role!=='kid'||n.state!=='route'||INSIDE)return;const tp=ICE.g.position,d=Math.hypot(tp.x-n.pos.x,tp.z-n.pos.z);if(d>65)return;if(n._dp)n.pos.copy(n._dp);
 if(d>2.8){walk(n,tp.x+(n.id.length%2?1.6:-1.6),tp.z+(n.id.length%3)*.6-.6,(n.run||3)*1.05,dt);n.mode='walk';n.spd=n.run||3;}else{n.mode='idle';n.spd=0;}
 if(G.t>(n.iceCD||0)){n.iceCD=G.t+25;sayText(n,pick(['ICE CREAM!','MR. SCOOPS!','Wait! WAIT!','I have a dollar! I have A DOLLAR!']),true);}});
DET.peck.push(()=>{if(!ICE.on||ICE.wait<=0||dist(ICE.g.position,goose.pos)>3.4||goose.holding)return false;goose.peckT=.3;
 if((SAVE.cash||0)<3){toast('<em>Mr. Scoops.</em>It’s $3. You have bread. They don’t take bread.');return true;}addCash(-3,'',true);const o=addObj('icecream','Ice cream cone',goose.pos.x,1,goose.pos.z,null,{food:true});o.heldBy=goose;o.rest=false;goose.holding=o;sPop();toast('<em>-$3</em>One cone. The driver doesn’t ask questions. The driver has seen things.');return true;});
DET.tick.push(dt=>{truckStep(VAN,dt);truckStep(ICE,dt);});

// --- the gas station sign, and the market's employee of the month
const GASS={};{const g=new THREE.Group();g.position.set(97,0,-77.5);scene.add(g);cyl(.08,.08,4.2,M(0x9a9a9a),0,2.1,0,g,8);GASS.t=textPlane(1.8,1.6,240,214,()=>{},g,0,4.4,.08,0,true);}
function gasDraw(){const day=G.day||1,r=hrand(day,7,77);const base=3.19+Math.round(r*90)/100;const t=ctex(240,214,(g)=>{g.fillStyle='#c0201e';g.fillRect(0,0,240,214);g.fillStyle='#fff';g.font='900 30px Arial';g.textAlign='center';g.fillText('GAS-N-GO',120,38);g.fillStyle='#111';g.fillRect(12,52,216,150);g.textAlign='left';g.font='700 19px Arial';g.fillStyle='#ffd23a';
 const rows=[['REG',base.toFixed(2)],['PLUS',(base+.3).toFixed(2)],['DIESEL',(base+.62).toFixed(2)],['BREAD',r>.85?'ASK':'NO']];rows.forEach(([a,b],i)=>{g.fillText(a,24,84+i*34);g.textAlign='right';g.fillText(b+(b.includes('.')?'⁹':''),216,84+i*34);g.textAlign='left';});},false);
 if(GASS.t.mat.map)GASS.t.mat.map.dispose();GASS.t.mat.map=t;GASS.t.mat.needsUpdate=true;}
const EOTM=['Deb','Kyle','Deb','Kyle (again)','Marcus','The self-checkout','Deb','Kyle (on probation)'];const EOTMB={};{const g=new THREE.Group();g.position.set(11,1.95,36.93);g.rotation.y=Math.PI;scene.add(g);box(1.3,1.6,.05,M(0x6b4a2b),0,0,-.03,g);EOTMB.t=textPlane(1.15,1.45,170,214,()=>{},g,0,0,.01,0,false);}
function eotmDraw(){const m=Math.floor(((G.day||1)-1)/MONTH);const name=EOTM[m%EOTM.length];const t=ctex(170,214,(g)=>{g.fillStyle='#f6f1e2';g.fillRect(0,0,170,214);g.fillStyle='#234a35';g.textAlign='center';g.font='900 15px Arial';g.fillText('EMPLOYEE',85,22);g.fillText('OF THE MONTH',85,40);
 g.fillStyle='#d9d2bd';g.fillRect(35,52,100,110);if(name.startsWith('The self')){g.fillStyle='#555';g.fillRect(55,70,60,80);g.fillStyle='#7ac1f0';g.fillRect(62,78,46,30);}else{g.fillStyle=['#e0b18f','#b57d55','#f0c9a8'][m%3];g.beginPath();g.arc(85,98,26,0,7);g.fill();g.fillRect(55,124,60,38);g.fillStyle='#222';g.fillRect(74,92,5,5);g.fillRect(91,92,5,5);g.fillRect(77,108,16,2);}
 g.fillStyle='#222';g.font='700 15px Arial';g.fillText(name,85,184);g.font='italic 11px Arial';g.fillText(name.startsWith('Kyle')?'“I’m trying.”':'Thank you for your service.',85,202);},false);if(EOTMB.t.mat.map)EOTMB.t.mat.map.dispose();EOTMB.t.mat.map=t;EOTMB.t.mat.needsUpdate=true;}
DET.slow.push(()=>{if(DET.gasDay!==G.day){DET.gasDay=G.day;gasDraw();eotmDraw();}});

/* ---------- little details, part 6: indoors ----------
   Fridges light up when you open them, Channel 5's anchor describes you on the news, wall clocks keep the game's
   time, bathroom doors stay locked (doorknobs; no thumbs), ceiling fans blow your feathers off, the mall fountain
   takes wishes (and gives up its coins), Room 4 has a hamster, the community board keeps count of the days since the
   last goose incident, the bank pen is on a chain, and the mall music changes genre every hour.
   Hooks: DET.prompt (asked before the town prompts), DET.peck, DET.tick. */
DET.prompt=[];function detPrompt(){if(G.prison||DRV.car)return null;for(const f of DET.prompt){const r=f();if(r)return r;}return null;}
const D6=SAVE.det;const inRoom=I=>INSIDE===I;
const near2=(x,z,r)=>Math.hypot(goose.pos.x-x,goose.pos.z-z)<r;
const worldOf=(g,lx,ly,lz)=>{g.updateMatrixWorld(true);return new THREE.Vector3(lx,ly,lz).applyMatrix4(g.matrixWorld);};

// --- fridges: peck the door; it opens, the light comes on, and you see what they have
const FRIDGEIN=ctex(64,128,(g)=>{g.fillStyle='#eef6ff';g.fillRect(0,0,64,128);g.fillStyle='#c8d6e4';for(const y of [34,66,98])g.fillRect(2,y,60,3);g.fillStyle='#e8c34a';g.fillRect(8,20,8,14);g.fillStyle='#c04a3a';g.beginPath();g.arc(42,58,6,0,7);g.fill();
 g.fillStyle='#f4f4ee';g.fillRect(30,82,18,16);g.fillStyle='#7ab04a';g.fillRect(10,110,22,12);},false);
const FRIDGES=[];const FRIDGEM=new THREE.MeshStandardMaterial({map:FRIDGEIN,emissive:col(0xffffff),emissiveMap:FRIDGEIN,emissiveIntensity:1.1});
const SPILLM=new THREE.MeshBasicMaterial({color:0xdfeeff,transparent:true,opacity:.28,depthWrite:false,blending:THREE.AdditiveBlending});
for(const I of INTL)for(const g of I.fridges||[]){const p=g.children[1];if(p)p.visible=false;const inner=mesh(new THREE.PlaneGeometry(.8,1.86),FRIDGEM,0,1,.405,g,false);inner.visible=false;
 const hinge=new THREE.Group();hinge.position.set(-.45,0,.425);g.add(hinge);const dm=M(0xf0f0f0,{roughness:.3});box(.9,2,.05,dm,.45,1,.025,hinge);box(.05,.5,.05,M(0x999999,{metalness:.8}),.8,1.3,.075,hinge);
 const spill=mesh(new THREE.PlaneGeometry(1.4,1.6),SPILLM,0,.02,1.2,g,false);spill.rotation.x=-Math.PI/2;spill.visible=false;FRIDGES.push({I,g,inner,hinge,spill,open:0,t:0,a:0});}
const FRIDGEFOUND=['Mustard. A single grape. Someone’s hope.','Eleven condiments and nothing to put them on.','A labelled shelf: “DAD’S. DO NOT.”','Leftover lasagna, dated last week. It knows.','A lime. Just the one. Thriving.','Bread. Cold bread. Still bread.','Baking soda, for the smell. It has lost.','A birthday cake with one slice gone. They know who.'];
function fridgeNear(){if(!INSIDE)return null;for(const F of FRIDGES){if(F.I!==INSIDE)continue;const w=worldOf(F.g,0,0,.9);if(near2(w.x,w.z,1.1))return F;}return null;}
DET.prompt.push(()=>{if(goose.holding)return null;const F=fridgeNear();return F?`<span class="kbd">Click</span> ${F.open?'Close':'Open'} the fridge`:null;});
DET.peck.push(()=>{const F=fridgeNear();if(!F||goose.holding)return false;goose.peckT=.25;F.open=F.open?0:1;F.t=0;sNoise(goose.pos,{len:.18,type:'lowpass',f:700,vol:.25});
 if(F.open){sTone(goose.pos,58,60,1.6,'sine',.05);const food=FRIDGEFOUND[Math.floor(Math.random()*FRIDGEFOUND.length)];toast(`<em>Fridge</em>${food}`);if(/Bread/.test(food)&&!F.bread){F.bread=1;SAVE.bread=(SAVE.bread||0)+1;}}return true;});
DET.tick.push(dt=>{for(const F of FRIDGES){if(F.I!==INSIDE&&!F.a)continue;if(F.open){F.t+=dt;if(F.t>6)F.open=0;}F.a+=((F.open?1.9:0)-F.a)*Math.min(1,dt*7);if(F.a<.01&&!F.open)F.a=0;
 F.hinge.rotation.y=-F.a;const lit=F.a>.25;F.inner.visible=F.a>0;F.spill.visible=lit;F.spill.material.opacity=.28*Math.min(1,F.a);}});

// --- Channel 5: the anchor describes you
const ANCHOR='Dana Pratt';
function anchorLine(){const t=(LEVELS[G.level|0]||LEVELS[0])[1];const o=VIBEID==='naked'?'wearing nothing, as usual':`dressed, in what witnesses call “${VIBE.name.toLowerCase()}”`;
 const h=goose.holding?`, carrying ${lowFirst(goose.holding.name.replace(/^(A|An|The) /,'a '))}`:'';const w=(D5&&D5.chalk&&D5.chalk.length)?' It was recently GOOSED. It got up.':'';
 return `${ANCHOR}, Channel 5: “Police are looking for a goose. White, about knee-height, ${o}${h}. Residents describe it as ‘${t.toLowerCase()}.’${w} Do not approach it. It will approach you.”`;}
function tvNews(){const p=POSTS.slice(0,3);showDlg('Channel 5 · Local News',anchorLine()+'\n\n'+(p.length?p.map(x=>`${x.author}: ${x.text}`).join('\n'):'No other stories tonight.'),[]);}
const tvNear=()=>INSIDE&&!goose.holding?OBJS.find(o=>o.kind==='tv'&&!o.gone&&!o.heldBy&&near2(o.pos.x,o.pos.z,1.5)):null;
DET.prompt.push(()=>tvNear()?'<span class="kbd">Click</span> Watch the news &nbsp; <span class="kbd">E</span> Grab the TV':null);
DET.peck.push(()=>{if(!tvNear())return false;goose.peckT=.25;tvNews();return true;});

// --- wall clocks (they keep the game's time; the classroom's runs five minutes fast, on purpose)
const CLOCKT=ctex(128,128,(g)=>{g.fillStyle='#fbfaf4';g.beginPath();g.arc(64,64,62,0,7);g.fill();g.strokeStyle='#222';g.lineWidth=5;g.stroke();g.fillStyle='#222';g.font='700 15px Arial';g.textAlign='center';g.textBaseline='middle';
 for(let i=1;i<=12;i++){const a=i/12*Math.PI*2;g.fillText(String(i),64+Math.sin(a)*48,64-Math.cos(a)*48);}},false);
const CLOCKS=[];const clockFace=new THREE.MeshStandardMaterial({map:CLOCKT,roughness:.7}),handM=M(0x1a1a1a);
function addClock(I,x,y,z,ry,fast){const g=new THREE.Group();g.position.set(I.X(x),y,I.Z(z));g.rotation.y=ry;scene.add(g);mesh(new THREE.CircleGeometry(.3,28),clockFace,0,0,.01,g,false);const rim=cyl(.32,.32,.04,M(0x3a2a1e),0,0,-.005,g,28);rim.rotation.x=Math.PI/2;
 const hh=new THREE.Group(),mh=new THREE.Group();hh.position.z=mh.position.z=.02;g.add(hh,mh);box(.025,.15,.01,handM,0,.07,0,hh);box(.016,.23,.01,handM,0,.11,.005,mh);CLOCKS.push({I,g,hh,mh,fast:fast||0});}
for(const I of INTL)if(I.kind==='house'&&I.X)addClock(I,-3,2.3,-5.33,0);
addClock(CLASS,4.5,1.95,-5.33,0,5/60);addClock(BANK,-3,2.4,-4.83,0);addClock(COMM,-6,2.5,-5.83,0);addClock(MALLI,-7,2.7,-7.83,0);
DET.tick.push(()=>{for(const C of CLOCKS){if(C.I!==INSIDE)continue;const t=(G.time+C.fast)%24;C.hh.rotation.z=-(t%12)/12*Math.PI*2;C.mh.rotation.z=-(t%1)*Math.PI*2;}});

// --- bathroom doors: always locked, always a doorknob
const BATHS=[];function addBath(I,x,z,ry,label){const g=new THREE.Group();g.position.set(I.X(x),0,I.Z(z));g.rotation.y=ry;scene.add(g);box(.96,2.06,.05,M(0x6a4a32,{roughness:.7}),0,1.03,0,g);const k=sph(.04,M(0xc8b070,{metalness:.8,roughness:.3}),.36,1,.05,g,10,8);
 if(label)textPlane(.4,.14,128,44,(c)=>{c.fillStyle='#2a5aa0';c.fillRect(0,0,128,44);c.fillStyle='#fff';c.font='900 22px Arial';c.textAlign='center';c.fillText(label,64,30);},g,0,1.75,.03,0,false);
 BATHS.push({I,g,x:0,z:0,n:0,w:worldOf(g,0,0,.7)});}
for(const I of INTL)if(I.kind==='house'&&I.X)addBath(I,-7.93,3.6,Math.PI/2);
addBath(MALLI,8,-7.93,0,'RESTROOM');addBath(COMM,6,-5.93,0,'RESTROOM');
const BATHLINE=['It’s locked. Also it’s a doorknob. You have no thumbs. Both of these are problems.','OCCUPIED! (A long pause.) Is that a goose?','Someone inside says “Just a minute.” It has been more than a minute.','You honk at the door. The door does not honk back.','Locked. You peck the knob. The knob wins.'];
const bathNear=()=>INSIDE?BATHS.find(B=>B.I===INSIDE&&near2(B.w.x,B.w.z,1.1)):null;
DET.prompt.push(()=>!goose.holding&&bathNear()?'<span class="kbd">Click</span> Try the bathroom door':null);
DET.peck.push(()=>{const B=bathNear();if(!B||goose.holding)return false;goose.peckT=.25;for(let i=0;i<3;i++)setTimeout(()=>sNoise(B.w,{len:.07,type:'lowpass',f:500,vol:.35}),i*140);toast(`<em>Bathroom</em>${BATHLINE[B.n++%BATHLINE.length]}`);return true;});

// --- ceiling fans in the houses and the tavern: stand under one and lose feathers
const FANS=[];function addFan(I,x,z){const g=new THREE.Group();g.position.set(I.X(x),3.02,I.Z(z));scene.add(g);cyl(.02,.02,.16,M(0x555555),0,.1,0,g,6);cyl(.12,.1,.12,M(0xd8d2c0),0,0,0,g,12);const r=new THREE.Group();g.add(r);
 for(let i=0;i<4;i++){const b=box(.7,.015,.16,M(0x8a6a4a),.42,-.03,0,r);const p=new THREE.Group();p.rotation.y=i*Math.PI/2;r.remove(b);p.add(b);r.add(p);}FANS.push({I,g,r,x:I.X(x),z:I.Z(z),t:0});}
for(const I of INTL)if(I.kind==='house'&&I.X)addFan(I,-4.5,0);addFan(TAVERN,0,0);
DET.tick.push(dt=>{for(const F of FANS){if(F.I!==INSIDE)continue;F.r.rotation.y+=dt*7;if(near2(F.x,F.z,1.4)&&!goose.sit){F.t-=dt;if(F.t<=0){F.t=.9;dropFeathers(1);if(!D6.fan){D6.fan=1;persist();toast('<em>Ceiling fan</em>It’s doing something to your feathers. You let it.');}}}}});

// --- the mall fountain: toss a dollar and wish, or rob it
const FOUNT={x:MALLI.X(0),z:MALLI.Z(-1)};
const WISHES=['You wish for bread. The fountain is not a bakery.','You wish for thumbs. The fountain considers it. No.','You wish that Gary would stop writing in his notebook. Somewhere, Gary writes faster.','You wish for nothing. You get it. Efficient.','You wish to be a swan. The fountain says you’re fine as you are. The fountain is lying.','You wish for the pretzel place to be open. It is not. It never is.'];
const fountNear=()=>inRoom(MALLI)&&near2(FOUNT.x,FOUNT.z,2.7)&&!goose.holding;
DET.prompt.push(()=>fountNear()?(D6.fDay!==G.day?'<span class="kbd">Click</span> Fish the coins out of the fountain':'<span class="kbd">Click</span> Toss a dollar in and wish'):null);
DET.peck.push(()=>{if(!fountNear())return false;goose.peckT=.3;sNoise(goose.pos,{len:.3,type:'bandpass',f:1800,vol:.3});
 if(D6.fDay!==G.day){D6.fDay=G.day;const n=2+Math.floor(Math.random()*5);addCash(n,'Fountain');chaos(4,'Robbed the wishing fountain',goose.pos);toast(`<em>Fountain</em>$${n} in wishes. Some of them were for you. Not in a good way.`);persist();return true;}
 if((SAVE.cash||0)<1){toast('<em>Fountain</em>No coins. No pockets, either. You look at the water for a while.');return true;}
 addCash(-1,'A wish',true);sTone(goose.pos,1800,1500,.08,'sine',.08);if(Math.random()<.17){SAVE.bread=(SAVE.bread||0)+1;toast('<em>Fountain</em>You wish for bread. A pretzel crumb lands near you. Close enough. (+1 bread)');}else toast(`<em>Fountain</em>${pick(WISHES)}`);return true;});

// --- Room 4's class hamster
const HAM={x:CLASS.X(4.2),z:CLASS.Z(-4.2),g:new THREE.Group(),wheel:new THREE.Group(),h:null,run:1,boost:0};
{const g=HAM.g;g.position.set(HAM.x,.82,HAM.z);scene.add(g);box(.62,.02,.36,M(0x2a7aa0),0,.01,0,g);const wm=new THREE.MeshStandardMaterial({color:0xcfd4d8,metalness:.6,roughness:.4,wireframe:true});box(.6,.36,.34,wm,0,.2,0,g);
 HAM.wheel.position.set(.14,.15,0);g.add(HAM.wheel);const t=mesh(new THREE.TorusGeometry(.12,.012,6,18),M(0xd84a3a),0,0,0,HAM.wheel,false);for(let i=0;i<3;i++){const s=box(.01,.24,.01,M(0xd84a3a),0,0,0,HAM.wheel);s.rotation.z=i*Math.PI/3;}
 const h=new THREE.Group();h.position.set(-.12,.05,0);g.add(h);sph(.06,M(0xd8a060,{roughness:.9}),0,0,0,h,10,8).scale.set(1.25,.85,.9);sph(.035,M(0xd8a060),.07,.015,0,h,8,6);sph(.008,M(0x111111),.1,.03,.02,h,5,4);sph(.008,M(0x111111),.1,.03,-.02,h,5,4);HAM.h=h;
 const s=new THREE.Group();s.position.set(0,.36,0);g.add(s);textPlane(.42,.14,160,52,(c)=>{c.fillStyle='#fffbe8';c.fillRect(0,0,160,52);c.fillStyle='#2a5a3a';c.font='900 17px Arial';c.textAlign='center';c.fillText('NIBBLES',80,22);c.font='11px Arial';c.fillText('Please don’t tap the cage (geese too)',80,42);},s,0,.1,.18,0,false);}
const hamNear=r=>inRoom(CLASS)&&near2(HAM.x,HAM.z,r);
DET.prompt.push(()=>!goose.holding&&hamNear(1.6)?'<span class="kbd">Click</span> Tap the cage':null);
DET.peck.push(()=>{if(!hamNear(1.6)||goose.holding)return false;goose.peckT=.25;HAM.boost=4;sTone(V(HAM.x,1,HAM.z),2600,3200,.06,'square',.04);
 toast(pick(['<em>Nibbles</em>Nibbles runs faster. Nibbles has been notified.','<em>Nibbles</em>You tap the cage. Nibbles stares. You stare. Nibbles wins.','<em>Nibbles</em>Nibbles stuffs a whole seed in each cheek, at you.']));return true;});
DET.tick.push(dt=>{if(!inRoom(CLASS))return;const watch=hamNear(2.4)&&HAM.boost<=0;HAM.boost-=dt;const sp=HAM.boost>0?16:watch?0:6;HAM.wheel.rotation.z-=dt*sp;
 if(watch){HAM.h.position.set(-.12,.05,0);HAM.h.rotation.y=Math.atan2(-(goose.pos.z-HAM.z),goose.pos.x-HAM.x);}else{HAM.h.position.set(.14,.06+Math.abs(Math.sin(G.t*sp))*.01,0);HAM.h.rotation.y=Math.PI;}});

// --- the community board: flyers, and a count of days since the last goose incident
const CBOARD={};{const g=new THREE.Group();g.position.set(COMM.X(-2),1.6,COMM.Z(-5.93));scene.add(g);box(2.2,1.3,.05,M(0x6a4a32),0,0,-.02,g);CBOARD.t=textPlane(2.1,1.2,420,240,()=>{},g,0,0,.01,0,false);CBOARD.w=worldOf(g,0,0,.8);}
function cboardFlyers(){const L=SAVE.det.log;const last=L.length?L[L.length-1].d:null;const since=last===null?(G.day||1):(G.day||1)-last;const f=[];
 if(typeof WAFF!=='undefined'&&WAFF.c&&!SAVE.det.waffles)f.push('LOST CAT: Waffles. Orange. Answers to nothing. Reward.');
 f.push('GOOSE WATCH. Meets Thursdays. Bring a broom and a sense of resignation.');f.push('FOUND: One (1) feather. Is it yours? Please come get it. Please don’t come.');
 if(D5&&D5.prem>100)f.push(`Westhaven Mutual reminds you: premiums are ${D5.prem}% of normal. Thank you, goose.`);if(SAVE.det.stolen&&SAVE.det.stolen.length)f.push(`LOST: ${plainItem(SAVE.det.stolen[SAVE.det.stolen.length-1].n)}. Last seen in a beak.`);
 f.push('BINGO Wednesday. B-12. I-19. N-HONK (that was not a call).');f.push('Lawns mowed. Saturdays. Ask for Hal. Hal will find you.');return {since,f};}
function cboardDraw(){const {since,f}=cboardFlyers();const t=ctex(420,240,(g)=>{g.fillStyle='#c09a6a';g.fillRect(0,0,420,240);for(let i=0;i<300;i++){g.fillStyle=`rgba(90,60,30,${Math.random()*.25})`;g.fillRect(Math.random()*420,Math.random()*240,2,2);}
 g.fillStyle='#fdfdf8';g.fillRect(12,12,150,110);g.fillStyle='#222';g.textAlign='center';g.font='800 12px Arial';g.fillText('DAYS SINCE LAST',87,32);g.fillText('GOOSE INCIDENT',87,48);g.font='900 52px Arial';g.fillStyle=since?'#2a6a3a':'#c0201e';g.fillText(String(since),87,104);
 const cols=['#fff6a8','#bfe3ff','#ffd0d8','#d8f5c8','#ffe2b8'];const slots=[[12,130,150,98],[176,12,112,104],[296,12,112,104],[176,124,112,104],[296,124,112,104]];
 f.slice(0,5).forEach((s,i)=>{const [x,y,w,h]=slots[i];g.fillStyle=cols[i];g.fillRect(x,y,w,h);g.fillStyle='#222';g.textAlign='left';g.font='11px Arial';wrapText(g,s,x+6,y+18,w-12,13);g.fillStyle='#c0201e';g.beginPath();g.arc(x+w/2,y+5,3,0,7);g.fill();});},false);
 if(CBOARD.t.mat.map)CBOARD.t.mat.map.dispose();CBOARD.t.mat.map=t;CBOARD.t.mat.needsUpdate=true;}
const cbNear=()=>inRoom(COMM)&&near2(CBOARD.w.x,CBOARD.w.z,1.6);
DET.prompt.push(()=>!goose.holding&&cbNear()?'<span class="kbd">Click</span> Read the community board':null);
DET.peck.push(()=>{if(!cbNear()||goose.holding)return false;goose.peckT=.25;const {since,f}=cboardFlyers();showDlg('Community board',`DAYS SINCE LAST GOOSE INCIDENT: ${since}${since?'':' (someone has crossed out a 1)'}\n\n`+f.map(s=>'• '+s).join('\n'),[]);return true;});
DET.tick.push(()=>{if(!inRoom(COMM))return;const k=(G.day||1)+':'+SAVE.det.log.length;if(CBOARD.k!==k){CBOARD.k=k;cboardDraw();}});

// --- the bank pen is on a chain
const PEN=addObj('pen','Bank pen (chained)',BANK.X(-2.1),.95,BANK.Z(-1.2),'none',{rotY:.4});PEN.anchor=V(BANK.X(-2.3),.95,BANK.Z(-1.35));
{const ch=box(.006,.006,1,M(0xb8bcc0,{metalness:.9,roughness:.3}),0,0,0,scene);ch.visible=false;PEN.chain=ch;}
DET.tick.push(()=>{const o=PEN,ch=o.chain;if(!inRoom(BANK)){ch.visible=false;return;}const a=o.anchor,p=o.mesh.position;const d=a.distanceTo(p);ch.visible=d>.03;if(ch.visible){ch.position.copy(a).add(p).multiplyScalar(.5);ch.scale.z=d;ch.lookAt(p);}
 if(o.heldBy===goose&&Math.hypot(goose.pos.x-a.x,goose.pos.z-a.z)>.95){goose.holding=null;o.heldBy=null;o.rest=false;o.vel.set(0,0,0);o.pos.set(a.x+.15,a.y,a.z+.1);o.mesh.position.copy(o.pos);
  sNoise(a,{len:.15,type:'highpass',f:3000,vol:.35});toast(pick(['<em>The pen</em>It’s chained to the counter. The bank trusts no one. Correctly.','<em>The pen</em>The chain runs out. The pen goes home. You do not get to keep the pen.']));}});

// --- the mall music: same muzak speaker, a different genre every hour
const MALLG=['smooth','jazz','classical','country','lofi','reggae','rock','metal','electro','hiphop'];
const MALLN={smooth:'smooth jazz',jazz:'jazz',classical:'Vivaldi, slowly',country:'country, for some reason',lofi:'lo-fi beats to shop to',reggae:'reggae, very quietly',rock:'classic rock, on a pan flute',metal:'heavy metal (instrumental, sad)',electro:'electronic (one oontz)',hiphop:'hip-hop (radio edit of the radio edit)'};
function mallMusic(){if(INSIDE!==MALLI||DRV.car||G.prison){if(RADIO.mallSt!==undefined){RADIO.st=RADIO.mallSt;RADIO.mallSt=undefined;RADIO.next=0;}return false;}
 const k=MALLG[((G.day||1)*7+Math.floor(G.time))%MALLG.length];const i=STATIONS.findIndex(s=>s.k===k);if(i<0)return false;if(RADIO.mallSt===undefined)RADIO.mallSt=RADIO.st;
 if(RADIO.st!==i){RADIO.st=i;RADIO.next=0;if(G.t>(D6.mallT||0)){D6.mallT=G.t+20;toast(`<em>Mall music</em>Now playing: ${MALLN[k]}.`);}}return true;}

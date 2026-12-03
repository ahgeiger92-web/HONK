/* ---------- little details, part 5: consequences that stick ----------
   What you did yesterday is still there today. The Gazette prints it (deadpan), WPUB reads out today's car alarms,
   a chalk outline marks where you got GOOSED, exploded cars leave pothole patches, burnt and felled trees grow
   saplings, smashed house windows get boarded up the next morning, repaired cars come back with a primer panel,
   the NO GEESE signs get more specific with every new kind of crime, Westhaven Mutual raises premiums every
   Monday, and Public Works pours wet concrete on Thursdays (step in it and it's permanent). */
const D5=SAVE.det;if(!D5.holes)D5.holes=[];if(!D5.chalk)D5.chalk=[];if(!D5.brk)D5.brk={};if(!D5.board)D5.board={};if(D5.prem===undefined)D5.prem=100;
const dayLog=d=>SAVE.det.log.filter(e=>e.d===d);
function decal(t,w,h,x,z,ry,parent){const m=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),0,0,0,parent||scene,false);
 m.rotation.set(-Math.PI/2,0,ry||0);m.position.set(x,groundY(x,z)+.024,z);m.renderOrder=2;return m;}
function wrapText(g,s,x,y,maxW,lh){const words=s.split(' ');let line='';for(const w of words){const t=line?line+' '+w:w;if(g.measureText(t).width>maxW&&line){g.fillText(line,x,y);y+=lh;line=w;}else line=t;}if(line){g.fillText(line,x,y);y+=lh;}return y;}

// --- the Westhaven Gazette: yesterday, in headlines
const HEADS=[[/Blew up a car/,n=>n>1?`${n} CARS EXPLODE. POLICE: “THAT IS A LOT OF CARS.”`:'CAR EXPLODES. GOOSE “IN THE AREA.”'],
 [/car alarm|tree on a car/,n=>`${n} CAR ALARM${n>1?'S':''} REPORTED. RESIDENTS “USED TO IT NOW.”`],
 [/TIMBER|chainsaw/,()=>'TREE FALLS IN PARK. SOMEONE WAS AROUND TO HEAR IT.'],
 [/fire is spreading/,()=>'FIRE. AGAIN.'],
 [/package/,n=>`PORCH PIRACY UP ${n*100}%. PARCEL-ISH: “WE LEFT THEM SOMEWHERE.”`],
 [/Smashed a window|Broke into/,()=>'PLYWOOD SALES AT RECORD HIGH.'],
 [/bank vault|armored truck/,()=>'BANK ROBBED. SUSPECT LEFT FEATHERS, NO NOTE.'],
 [/^Stole (?!a package)|Shoplifted|Walked off/,n=>`${n} ITEM${n>1?'S':''} GO MISSING. “IT HAD A BEAK,” SAYS VICTIM.`],
 [/^Hit .* with|Crashed|Rode on top|traffic stop/,()=>'GOOSE SEEN DRIVING. DMV: “WE DID NOT ISSUE THAT.”'],
 [/Pecked|fight|Knocked out|Beaned/,n=>`${n} RESIDENT${n>1?'S':''} PECKED. CITY HALL: “WE ARE AWARE OF THE PECKING.”`],
 [/HOA/,()=>'HOA MEETING ENDS EARLY, BADLY.'],
 [/fire alarm|911/,()=>'FIRE DEPT. RESPONDS TO NOTHING. “WE’LL TAKE IT,” SAYS SAL.'],
 [/hydrant/,()=>'HYDRANT OPENED. CHILDREN DELIGHTED. CITY LESS SO.'],
 [/church bell/,()=>'CHURCH BELL RINGS AT WRONG TIME. PASTOR “NOT MAD.”'],
 [/snow-goose/,()=>'SNOW SCULPTURE CALLED “SMUG” BY NEIGHBORS.'],
 [/trash can/,n=>`${n} TRASH CAN${n>1?'S':''} KNOCKED OVER. RACCOONS DENY INVOLVEMENT.`],
 [/wet concrete/,()=>'NEW SIDEWALK RUINED. ALSO IMPROVED, SAYS ONE RESIDENT.'],
 [/[Hh]onk/,()=>'NOISE COMPLAINTS UP. SOURCE: “A HONK.”']];
function headlines(d){const L=dayLog(d),out=[];for(const [re,f] of HEADS){const n=L.filter(e=>re.test(e.t)).length;if(n)out.push(f(n));}return out;}
const CLASSIFIED=['FOR SALE: Lawnmower. Barely mowed. — Hal','LOST: Dignity. Last seen near the pond. — Brad','WANTED: Someone who can tell geese apart. — Westhaven PD','FREE: Bread, slightly pecked. Do not call.','FOR SALE: Plywood. Lots of it. Ask how we got it.','SEEKING: A quiet weekend. — Everyone','LOST: One (1) umbrella. You know who you are.','FOR RENT: Garage. No geese. This is not a joke. — Pat'];
const HORO=['A stranger will offer you bread. It is a trap. Take the bread.','Mercury is in retrograde. So is Gary.','Today is a good day to honk. So was yesterday. So is every day.','Someone close to you is writing things down. Let them.','Avoid large decisions. Make several small, bad ones.','Your lucky number is one (1) loaf.','Love is in the air. So are your feathers. Stop shedding.','The stars suggest a nap. The stars are not in charge of you.'];
function gazette(){const day=G.day||1,d=day-1,h=headlines(d);const gas=(3.19+Math.round(hrand(day,7,77)*90)/100).toFixed(2);const lines=[`DAY ${d} EDITION · 50¢`,'',h[0]||'NOTHING HAPPENED YESTERDAY. EDITOR SUSPICIOUS.',''];
 for(const s of h.slice(1,4))lines.push('— '+s);if(h.length>1)lines.push('');
 const also=[];if(D5.chalk.some(c=>c.d===d))also.push('Police ask residents to stop drawing around the goose. It got up and left.');if(D5.holes.some(c=>c.d===d))also.push('Public Works “on it.” Potholes patched by Thursday, or by a Thursday.');
 if(typeof WAFF!=='undefined'&&WAFF.c)also.push(SAVE.det.waffles?'Waffles the cat home safe. Family “confused” about who brought him.':'Waffles the cat still missing. Answers to “Waffles,” and to nothing.');
 also.push(`Gas $${gas}⁹ at the Gas-N-Go. Insurance premiums at ${D5.prem}% of normal.`);lines.push('ALSO INSIDE: '+also.join(' '),'',`CLASSIFIEDS: ${CLASSIFIED[day%CLASSIFIED.length]}`,'',`HOROSCOPE (Geese, all signs): ${HORO[day%HORO.length]}`);SAVE.det.readGaz=1;return lines.join('\n');}
function readGazette(){showDlg('The Westhaven Gazette',gazette(),[]);}

// --- WPUB reads out today's damage between the posts and the weather
function detNews(){const L=dayLog(G.day||1),c=re=>L.filter(e=>re.test(e.t)).length,out=[];const a=c(/car alarm|tree on a car/),b=c(/Blew up a car/),f=c(/fire is spreading/);
 if(a)out.push(['WPUB',`Traffic: ${a} car alarm${a>1?'s':''} reported so far today. Police advise drivers to ignore them. It’s the goose.`]);
 if(b)out.push(['WPUB',`${b} vehicle${b>1?'s have':' has'} exploded today. The city reminds residents that cars are not supposed to do that.`]);
 if(f)out.push(['WPUB','The fire department asks that whoever keeps starting fires stop starting fires. They know it’s a goose. They’re asking anyway.']);
 const h=headlines((G.day||1)-1)[0];if(h)out.push(['WPUB','In this morning’s Gazette: '+h.toLowerCase().replace(/(^|\. )([a-z])/g,(m,a,b)=>a+b.toUpperCase())]);return out;}

// --- chalk outlines where the goose got GOOSED (they wash off after three days)
const CHALKT=ctex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='rgba(250,250,245,.92)';g.lineWidth=3;g.lineCap='round';g.lineJoin='round';
 g.beginPath();g.ellipse(64,78,24,16,0,0,7);g.stroke();g.beginPath();g.moveTo(84,70);g.quadraticCurveTo(104,58,100,30);g.stroke();g.beginPath();g.arc(98,24,7,0,7);g.stroke();g.beginPath();g.moveTo(104,22);g.lineTo(116,20);g.lineTo(104,27);g.stroke();
 g.beginPath();g.moveTo(52,64);g.lineTo(26,30);g.lineTo(46,58);g.stroke();g.beginPath();g.moveTo(58,92);g.lineTo(34,118);g.lineTo(56,96);g.stroke();g.beginPath();g.moveTo(66,94);g.lineTo(72,112);g.moveTo(58,93);g.lineTo(60,110);g.stroke();g.beginPath();g.moveTo(40,78);g.lineTo(26,84);g.stroke();},false);
const CHALKM=[];function chalkBuild(){for(const m of CHALKM){scene.remove(m);m.geometry.dispose();m.material.dispose();}CHALKM.length=0;const day=G.day||1;D5.chalk=D5.chalk.filter(c=>day-c.d<3);
 for(const c of D5.chalk){const m=decal(CHALKT,1.7,1.7,c.x,c.z,c.h);m.material.opacity=1-(day-c.d)*.28;CHALKM.push(m);}}
DET.tick.push(()=>{if(HP.dead&&!DET.wasDead&&outdoors()){D5.chalk.push({x:+goose.pos.x.toFixed(2),z:+goose.pos.z.toFixed(2),h:goose.h,d:G.day||1});if(D5.chalk.length>5)D5.chalk.shift();chalkBuild();persist();}DET.wasDead=HP.dead;});
DET.slow.push(()=>{if(!outdoors()||G.t<(DET.chalkCD||0)||!CHALKM.length)return;for(const c of D5.chalk){if(Math.hypot(goose.pos.x-c.x,goose.pos.z-c.z)>7)continue;
 for(const n of NPCS){if(n.active===false||n.role==='animal'||n.state!=='route'||!n.h||Math.hypot(n.pos.x-c.x,n.pos.z-c.z)>3.5)continue;DET.chalkCD=G.t+50;n.sayCD=0;
  sayText(n,pick(['This is where it happened.','They drew around it. Then it got up and left.','It was right here. It looked smug about it.','Don’t step on the goose. The drawing. Either.']),true);return;}}});

// --- exploded cars on a road leave a patch the next morning
const PATCHT=ctex(128,128,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#24252a';g.beginPath();const pts=[[14,22],[60,8],[112,18],[120,70],[100,116],[40,120],[8,84]];g.moveTo(...pts[0]);for(const p of pts.slice(1))g.lineTo(...p);g.closePath();g.fill();
 g.strokeStyle='#15161a';g.lineWidth=5;g.stroke();g.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<70;i++)g.fillRect(14+Math.random()*96,16+Math.random()*96,2,2);},false);
const HOLEM=[];function holesBuild(){for(const m of HOLEM){scene.remove(m);m.geometry.dispose();m.material.dispose();}HOLEM.length=0;const day=G.day||1;
 for(const c of D5.holes)if(c.d<day)HOLEM.push(decal(PATCHT,2.6,2.3,c.x,c.z,c.r));}
function detBoom(x,z){if(G.prison||!onRoad(x,z))return;D5.holes.push({x:+x.toFixed(2),z:+z.toFixed(2),d:G.day||1,r:+rand(0,3).toFixed(2)});if(D5.holes.length>20)D5.holes.shift();persist();}

// --- burnt and felled trees grow a sapling after two days
const SAPM=M(0x5f9a3c,{roughness:.9}),SAPT=M(0x6a4a2e,{roughness:1});
DET.slow.push(()=>{const day=G.day||1;for(const t of TREES){if(!(t.burnt||t.state==='down'||t.state==='gone'))continue;if(!t.sapD)t.sapD=day;const age=day-t.sapD;if(age<2)continue;
 if(!t.sap){const g=new THREE.Group();const o=t.burnt&&t.state==='up'?.9:.35;g.position.set(t.x+o,0,t.z+o*.6);cyl(.025,.035,.7,SAPT,0,.35,0,g,5);cone(.22,.45,SAPM,0,.72,0,g,6);cone(.16,.35,SAPM,0,.95,0,g,6);scene.add(g);t.sap=g;}
 t.sap.scale.setScalar(Math.min(1.6,.6+.25*(age-2)));}});

// --- smashed house windows: boarded up the next morning (peck the plywood three times and it gives)
const BOARDT=ctex(160,132,(g,w,h)=>{g.clearRect(0,0,w,h);const plank=(y,a)=>{g.save();g.translate(80,y);g.rotate(a);g.fillStyle='#c9a46a';g.fillRect(-82,-15,164,30);g.strokeStyle='rgba(110,75,35,.5)';g.lineWidth=1;
  for(let i=0;i<4;i++){g.beginPath();g.moveTo(-80,-10+i*7);g.bezierCurveTo(-30,-14+i*7,20,-6+i*7,80,-10+i*7);g.stroke();}g.fillStyle='#555';for(const x of [-72,72]){g.beginPath();g.arc(x,0,2.5,0,7);g.fill();}g.restore();};
 plank(24,0);plank(66,-.42);plank(108,0);g.fillStyle='rgba(190,30,30,.9)';g.font='900 26px Arial';g.textAlign='center';g.save();g.translate(80,70);g.rotate(-.42);g.fillText('NO GEESE',0,10);g.restore();},false);
const BOARDM=new THREE.MeshStandardMaterial({map:BOARDT,transparent:true,alphaTest:.4,roughness:.9});
function boardUp(I,quiet){I.boarded=true;I.broken=false;I.hits=0;delete SAVE.broken[I.id];D5.board[I.id]=1;if(!I.boards){const m=mesh(new THREE.PlaneGeometry(1.75,1.45),BOARDM,I.win.x,1.95,I.win.z+I.face*.09,scene,false);m.rotation.y=I.face>0?0:Math.PI;I.boards=m;}
 I.boards.visible=true;if(!quiet)persist();}
for(const I of INTL)if(I.win&&D5.board[I.id]&&!I.broken)boardUp(I,true);
DET.slow.push(()=>{const day=G.day||1;for(const I of INTL){if(!I.win)continue;
 if(I.broken&&I.boarded){I.boarded=false;I.boards.visible=false;delete D5.board[I.id];D5.brk[I.id]=day;toast('<em>Plywood</em>It gives. It was nailed up by someone who has never nailed.');persist();continue;}
 if(I.broken&&D5.brk[I.id]===undefined){D5.brk[I.id]=day;persist();}
 if(I.broken&&D5.brk[I.id]<day&&!(INSIDE===I))boardUp(I);}});

// --- traffic that gets fixed comes back with a mismatched primer door
const PRIMERM=M(0x8d9096,{roughness:.95});
function detPrimer(c){if(!c||c.primer||c.two||!c.W||!c.L)return;const s=Math.random()<.5?1:-1;c.primer=box(.03,.42,Math.min(1.1,c.L*.27),PRIMERM,s*(c.W/2+.012),.78,c.L*rand(-.08,.12),c.g);}

// --- the NO GEESE signs get more specific
const NOG=[[/[Hh]onk/,'NO HONKING (GEESE)'],[/Pecked/,'NO PECKING. THIS MEANS THE GOOSE.'],[/^Stole|Shoplifted/,'NO GEESE CARRYING THINGS OUT'],[/car|Drove|Crashed|traffic/,'NO GEESE IN OR ON CARS'],
 [/TIMBER|chainsaw/,'NO GEESE WITH CHAINSAWS'],[/bank vault|armored/,'NO GEESE IN THE VAULT, OR NEAR IT, OR THINKING ABOUT IT'],[/fire|Blew up/,'NO GEESE NEAR ANYTHING FLAMMABLE (EVERYTHING)'],[/window|Broke into/,'NO GEESE THROUGH WINDOWS'],
 [/Wore /,'NO GEESE IN HATS'],[/church bell/,'THE BELL IS NOT FOR GEESE'],[/wet concrete/,'NO GEESE ON FRESH CONCRETE (TOO LATE)'],[/fight|Knocked out/,'NO FIGHTING. THE GOOSE STARTED IT.']];
const NOGS=[[CHI,'— Westhaven City Council, Res. 14-G'],[BANK,'— Management. We have cameras.'],[PAWN,'— Management. We know it was you.']].map(([I,foot])=>{const g=new THREE.Group();g.position.set(I.door.x+1.35,1.55,I.door.z+.04);scene.add(g);g.visible=false;
 const t=textPlane(.62,.78,180,226,()=>{},g,0,0,0,0,false);return {g,t,foot,key:''};});
function nogLines(){const L=SAVE.det.log,first=[];for(const [re,s] of NOG){const i=L.findIndex(e=>re.test(e.t));if(i>=0)first.push([i,s]);}first.sort((a,b)=>a[0]-b[0]);return first.slice(-3).map(q=>q[1]);}
function nogDraw(S,lines){const t=ctex(180,226,(g)=>{g.fillStyle='#fbfaf6';g.fillRect(0,0,180,226);g.strokeStyle='#c0201e';g.lineWidth=7;g.strokeRect(5,5,170,216);g.fillStyle='#c0201e';g.textAlign='center';g.font='900 30px Arial';g.fillText('NO',90,44);g.fillText('GEESE',90,76);
 g.fillStyle='#222';g.font='800 12px Arial';let y=100;for(const s of lines)y=wrapText(g,s,90,y,150,15)+5;g.font='italic 10px Arial';g.fillStyle='#555';wrapText(g,S.foot,90,208,160,11);},false);
 if(S.t.mat.map)S.t.mat.map.dispose();S.t.mat.map=t;S.t.mat.needsUpdate=true;}
DET.slow.push(()=>{if(DET.nogN===SAVE.det.log.length)return;DET.nogN=SAVE.det.log.length;const on=SAVE.det.log.length>=3,lines=on?nogLines():[];const key=lines.join('|');
 for(const S of NOGS){S.g.visible=on;if(on&&S.key!==key){S.key=key;nogDraw(S,lines);}}});

// --- Westhaven Mutual: premiums go up every Monday
function insuranceMonday(){const day=G.day||1;if(dow()!==1||D5.insDay===day||day<7)return;D5.insDay=day;
 const n=SAVE.det.log.filter(e=>e.d>day-8&&/car|fire|window|Broke|TIMBER|Blew|Crashed|hydrant|trash|package/.test(e.t)).length;const pct=n?Math.min(60,3+n*2):0;D5.prem=Math.round(D5.prem*(1+pct/100));
 post('Westhaven Mutual Insurance',pct?`Premiums are up ${pct}% this week. Westhaven rates are now ${D5.prem}% of normal. Reason on file: “goose (general).”`:`Premiums are unchanged this week. We are not relieved. We are watching.`);
 if(pct)toast(`<em>Westhaven Mutual</em>Premiums up ${pct}%. The town knows why.`);persist();}

// --- Thursday: Public Works pours a sidewalk square. Step in it while it's wet and it's yours forever.
const CONC=(()=>{const C=[[30,-31.6],[46,-31.6],[70,-31.6],[24,-37.4],[-24,-31.6],[40,-75.6],[96,-73.4]];for(const [x,z] of C){let ok=true;for(const [a,b] of [[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]])if(!onWalk(x+a,z+b))ok=false;if(ok)return {x,z};}
 for(let x=20;x<120;x+=2)for(let z=-80;z<-20;z+=.4){let ok=true;for(const [a,b] of [[-.9,-.9],[.9,-.9],[-.9,.9],[.9,.9]])if(!onWalk(x+a,z+b))ok=false;if(ok)return {x,z:+z.toFixed(2)};}return null;})();
if(CONC){const y=groundY(CONC.x,CONC.z);CONC.g=new THREE.Group();scene.add(CONC.g);CONC.g.visible=false;CONC.slab=box(1.8,.02,1.8,M(0xb9b8b2,{roughness:.6}),CONC.x,y+.012,CONC.z,CONC.g);
 CONC.wet=new THREE.Group();CONC.g.add(CONC.wet);const cm=M(0xf06a1d,{roughness:.6});for(const [a,b] of [[-1.15,-1.15],[1.15,-1.15],[-1.15,1.15],[1.15,1.15]])cone(.13,.42,cm,CONC.x+a,y+.21,CONC.z+b,CONC.wet,8);
 const s=new THREE.Group();s.position.set(CONC.x+1.15,y,CONC.z-1.15);CONC.wet.add(s);textPlane(.42,.26,128,80,(g)=>{g.fillStyle='#ffd23a';g.fillRect(0,0,128,80);g.fillStyle='#111';g.textAlign='center';g.font='900 22px Arial';g.fillText('WET',64,34);g.fillText('CEMENT',64,62);},s,0,.62,.14,0,true);
 CONC.prints=[];}
const FOOTT=ctex(32,32,(g)=>{g.clearRect(0,0,32,32);g.fillStyle='rgba(70,68,62,.85)';g.beginPath();g.moveTo(16,28);g.lineTo(4,8);g.quadraticCurveTo(16,14,28,8);g.closePath();g.fill();},false);
function concPrint(dx,dz,h){const m=decal(FOOTT,.2,.2,CONC.x+dx,CONC.z+dz,h+Math.PI,CONC.g);m.position.y+=.012;CONC.prints.push(m);}
if(CONC&&D5.conc){CONC.g.visible=true;for(const p of D5.conc.p)concPrint(...p);}
const concWet=()=>{const day=G.day||1;return !!D5.conc&&(dow()===4&&G.time>=8&&D5.conc.d===day||dow()===5&&G.time<6&&D5.conc.d===day-1);};
DET.slow.push(()=>{if(!CONC)return;const day=G.day||1;if(dow()===4&&G.time>=8&&day>=4&&(!D5.conc||(!D5.conc.p.length&&D5.conc.d!==day))){if(!D5.conc)D5.conc={p:[]};D5.conc.d=day;CONC.g.visible=true;persist();}
 CONC.g.visible=!!D5.conc;const w=concWet();CONC.wet.visible=w;CONC.slab.material.color.setHex(w?0x8e8c86:0xcdccc4);});
DET.tick.push(()=>{if(!CONC||!CONC.wet.visible||!outdoors()||goose.pos.y>.4)return;const dx=goose.pos.x-CONC.x,dz=goose.pos.z-CONC.z;if(Math.abs(dx)>.86||Math.abs(dz)>.86)return;
 const P=D5.conc.p,l=P[P.length-1];if(P.length>=24||(l&&Math.hypot(l[0]-dx,l[1]-dz)<.3))return;const sd=(P.length%2?1:-1)*.07;P.push([+(dx+Math.cos(goose.h)*sd).toFixed(2),+(dz-Math.sin(goose.h)*sd).toFixed(2),+goose.h.toFixed(2)]);concPrint(...P[P.length-1]);
 if(P.length===1){chaos(3,'Walked in wet concrete',goose.pos);toast('<em>Wet cement</em>You have left your mark. Legally, it’s now a landmark.');}if(P.length%6===0)persist();});

// --- every morning
DET.slow.push(()=>{if(DET.d5Day===G.day)return;DET.d5Day=G.day;chalkBuild();holesBuild();insuranceMonday();});

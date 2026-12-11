/* ---------- Sunfield Commune (west of Lake Westhaven) ----------
   In the woods off the north road, inside PLX so the scenery leaves it alone. A geodesic dome, two teepees, a yurt,
   a bus that is not a vehicle (it is a feeling), a fire that has been going since 1983, a vegetable garden with
   sunflowers, a clothesline of tie-dye, prayer flags, an outhouse. Four people live here. T at the fire to sit. */
const CMN={x:-160,z:-204,fire:{x:-160,z:-203}};
function tieTex(){return ctex(128,128,(g,w,h)=>{const C=['#e8433a','#f39c2a','#f2d53c','#4fbf5a','#3a8ae0','#8a4ad0'];for(let r=90;r>0;r-=6){g.fillStyle=C[(r/6|0)%6];g.beginPath();for(let a=0;a<=6.3;a+=.15){const rr=r+Math.sin(a*5+r*.2)*6;g.lineTo(64+Math.cos(a)*rr,64+Math.sin(a)*rr);}g.fill();}});}
{const bg=new THREE.Group();scene.add(bg);const X=CMN.x,Z=CMN.z;
 const dirt=M(0x8a7556,{roughness:1}),wood=M(0x7a5a3a,{roughness:.85}),dark=M(0x4a3524,{roughness:.9}),canvas=M(0xe8dcc0,{roughness:.95}),felt=M(0xb89a6a,{roughness:1});
 // the path in from the north road, and a bare-earth yard
 {const p=mesh(new THREE.PlaneGeometry(2.4,70),dirt,X,.016,-160,bg,false);p.rotation.x=-Math.PI/2;const y=mesh(new THREE.CircleGeometry(9,28),dirt,X,.017,CMN.fire.z,bg,false);y.rotation.x=-Math.PI/2;}
 PL.post(X+2.6,-137,'SUNFIELD COMMUNE · EST. 1971 · ALL BEINGS WELCOME',3.8,'#4a2a10','#f2c84a');
 PL.post(X-2.6,-137.4,'GEESE: STILL BEING DISCUSSED',2.4,'#2b2b2b','#e8dcb8');
 // the geodesic dome: an icosphere, half in the ground, flat-shaded so the panels show; a round door
 {const d=mesh(new THREE.IcosahedronGeometry(4.2,2),new THREE.MeshStandardMaterial({color:col(0xe6e2d4),roughness:.7,flatShading:true}),-168,0,-218,bg);
  const st=new THREE.Mesh(new THREE.IcosahedronGeometry(4.24,2),new THREE.MeshBasicMaterial({color:col(0x6a6458),wireframe:true}));st.position.set(-168,0,-218);bg.add(st);
  box(1.3,2,.3,dark,-168,1,-213.9,bg);mesh(new THREE.CircleGeometry(.65,16,0,Math.PI),dark,-168,2,-213.74,bg,false);addCol(-171,-165,-221,-215,3.5);}
 // two teepees: canvas cones, a painted band, poles crossing out the top
 const teepee=(x,z,r,h,band)=>{const c=mesh(new THREE.ConeGeometry(r,h,12,1,true),canvas,x,h/2,z,bg);c.material.side=THREE.DoubleSide;
  const b=mesh(new THREE.CylinderGeometry(r*.62,r*.72,h*.1,12,1,true),M(band,{roughness:.9}),x,h*.32,z,bg,false);b.material.side=THREE.DoubleSide;
  for(let i=0;i<6;i++){const a=i/6*Math.PI*2,p=cyl(.04,.05,h*1.25,wood,x+Math.cos(a)*r*.42,h*.62,z+Math.sin(a)*r*.42,bg,5);p.rotation.set(Math.sin(a)*-.36,0,Math.cos(a)*.36);}
  const fl=mesh(new THREE.PlaneGeometry(.9,1.3),dark,x,.65,z+r*.84,bg,false);fl.rotation.x=-.4;addCol(x-r*.7,x+r*.7,z-r*.7,z+r*.7,h*.6);};
 teepee(-150,-211,2.3,5.2,0xc0392b);teepee(-152.5,-222,2,4.6,0x2a6a8a);
 // the yurt
 {const x=-170,z=-195;cyl(3,3,2.2,felt,x,1.1,z,bg,18);const r=mesh(new THREE.ConeGeometry(3.4,1.5,18),M(0x8a4a3a,{roughness:.9}),x,2.95,z,bg);cyl(.35,.35,.3,wood,x,3.75,z,bg,8);
  box(1,1.8,.2,M(0x2a5a8a),x+3.02,.9,z,bg).rotation.y=Math.PI/2;addCol(x-2.6,x+2.6,z-2.6,z+2.6,2.4);}
 // the bus: two-tone, painted flowers, a flat tire, and a sign in the window
 {const g=new THREE.Group();g.position.set(-150,0,-191);g.rotation.y=-.35;bg.add(g);const lo=M(0xe8a33a,{roughness:.6}),hi=M(0xf2ead8,{roughness:.6}),gl=M(0x2a3438,{roughness:.2,metalness:.3});
  box(2.1,1.1,4.8,lo,0,.95,0,g);box(2.1,1,4.8,hi,0,2,0,g);box(2.14,.55,4.2,gl,0,2.05,-.1,g);box(1.9,.55,.06,gl,0,2.05,2.41,g);
  const pM=new THREE.MeshStandardMaterial({map:ctex(128,128,(c,w,h)=>{c.fillStyle='#f2ead8';c.fillRect(0,0,w,h);c.strokeStyle='#c0392b';c.lineWidth=10;c.beginPath();c.arc(64,64,44,0,6.3);c.moveTo(64,20);c.lineTo(64,108);c.moveTo(64,64);c.lineTo(33,95);c.moveTo(64,64);c.lineTo(95,95);c.stroke();},false)});
  mesh(new THREE.CircleGeometry(.42,20),pM,0,1.15,2.41,g,false);
  const FC=[0xe8433a,0x3a8ae0,0xf2d53c,0x8a4ad0,0x4fbf5a];for(let i=0;i<9;i++){const s=i%2?1:-1,f=mesh(new THREE.CircleGeometry(rand(.18,.3),5),M(FC[i%5]),s*1.06,rand(.6,1.3),rand(-2,2),g,false);f.rotation.y=s*Math.PI/2;}
  for(const [sx,sz] of [[-1,1.5],[1,1.5],[-1,-1.6],[1,-1.6]]){const w=cyl(.4,.4,.3,M(0x1a1a1a),sx*1.02,sx<0&&sz<0?.3:.4,sz,g,12);w.rotation.z=Math.PI/2;if(sx<0&&sz<0)w.scale.set(1,1,.75);}
  {const t=signTex('NOT A VEHICLE','#f2ead8','#3a2a1a',512,128,'900 60px Inter, Arial');const s=mesh(new THREE.PlaneGeometry(.9,.22),new THREE.MeshStandardMaterial({map:t}),1.08,2.05,0,g,false);s.rotation.y=Math.PI/2;}
  g.updateMatrixWorld();const cs=Math.cos(.35),sn=Math.sin(.35);addCol(-150-1.8,-150+1.8,-191-2.6,-191+2.6,2.5);}
 // the fire: a ring of stones, logs, a flame that flickers, four log benches round it
 {const {x,z}=CMN.fire,rk=M(0x7a7870,{roughness:.9});for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const s=mesh(new THREE.DodecahedronGeometry(.22,0),rk,x+Math.cos(a)*.8,.12,z+Math.sin(a)*.8,bg);s.scale.y=.7;}
  for(let i=0;i<3;i++){const l=cyl(.08,.08,.9,dark,x,.12,z,bg,6);l.rotation.set(Math.PI/2,i*1.05,0);}
  const fm=new THREE.MeshStandardMaterial({color:col(0xffa030),emissive:col(0xff6a10),emissiveIntensity:2,transparent:true,opacity:.9});
  CMN.flame=[mesh(new THREE.ConeGeometry(.35,.9,7),fm,x,.55,z,scene,false),mesh(new THREE.ConeGeometry(.2,.6,6),fm,x+.15,.45,z-.1,scene,false)];
  CMN.seats=[];for(let i=0;i<4;i++){const a=i/4*Math.PI*2+.4,bx=x+Math.cos(a)*2.7,bz=z+Math.sin(a)*2.7;const b=cyl(.24,.24,1.6,wood,bx,.24,bz,bg,8);b.rotation.set(0,0,Math.PI/2);b.rotation.y=-a+Math.PI/2;b.rotation.order='YXZ';b.rotation.set(0,-a,Math.PI/2);CMN.seats.push({x:bx,z:bz,rot:Math.atan2(x-bx,z-bz)});}}
 // the garden: soil rows, cabbages, a scarecrow wearing a tie-dye shirt, sunflowers along the back
 {const soil=M(0x4a3626,{roughness:1}),leaf=M(0x4f8a3a,{roughness:.8});for(let i=0;i<5;i++){const z=-227.5-i*1.1;box(14,.18,.6,soil,-156,.09,z,bg,false);for(let x=-162;x<=-150;x+=1.3)mesh(new THREE.IcosahedronGeometry(.22,0),leaf,x+rand(-.2,.2),.28,z,bg,false);}
  const stem=M(0x5a8a3a),pet=M(0xf2c43a,{roughness:.7}),ctr=M(0x4a2a14);for(let x=-163;x<=-149;x+=1.4){const h=rand(2,2.8);cyl(.035,.045,h,stem,x,h/2,-233.2,bg,5);mesh(new THREE.CircleGeometry(.34,12),pet,x,h,-233.05,bg,false);mesh(new THREE.CircleGeometry(.15,10),ctr,x,h,-233.0,bg,false);}
  cyl(.05,.05,2.2,wood,-163.5,1.1,-225,bg,5);box(1.4,.06,.06,wood,-163.5,1.6,-225,bg);box(.6,.7,.25,new THREE.MeshStandardMaterial({map:tieTex()}),-163.5,1.45,-225,bg);mesh(new THREE.SphereGeometry(.2,8,6),M(0xd8c08a),-163.5,2,-225,bg);cyl(.32,.32,.05,M(0xc8a860),-163.5,2.14,-225,bg,10);}
 // clothesline of tie-dye
 {const t=new THREE.MeshStandardMaterial({map:tieTex(),side:THREE.DoubleSide,roughness:.9});for(const z of [-199,-209])cyl(.05,.05,2.2,wood,-174,1.1,z,bg,5);
  const ln=cyl(.01,.01,10,M(0xdddddd),-174,2.1,-204,bg,4);ln.rotation.x=Math.PI/2;for(let z=-207.5;z<=-200.5;z+=1.75){const s=mesh(new THREE.PlaneGeometry(.75,.85),t,-174,1.62,z,bg,false);s.rotation.y=Math.PI/2+rand(-.15,.15);}}
 // prayer flags between the dome and the near teepee
 {const FC=[0x3a6ad0,0xf2f2ee,0xd0392b,0x3aa05a,0xf2c43a];const A=[-165,3.4,-215],B=[-151,4.4,-210];for(let i=1;i<14;i++){const f=i/14,x=A[0]+(B[0]-A[0])*f,y=A[1]+(B[1]-A[1])*f-1.2*4*f*(1-f),z=A[2]+(B[2]-A[2])*f;const fl=mesh(new THREE.PlaneGeometry(.34,.42),M(FC[i%5],{side:THREE.DoubleSide}),x,y-.22,z,bg,false);fl.rotation.y=Math.atan2(B[2]-A[2],B[0]-A[0])*-1;}
  spanSeg(A[0],A[1],A[2],(A[0]+B[0])/2,(A[1]+B[1])/2-1.2,(A[2]+B[2])/2,.008,M(0x888888));spanSeg((A[0]+B[0])/2,(A[1]+B[1])/2-1.2,(A[2]+B[2])/2,B[0],B[1],B[2],.008,M(0x888888));}
 // the outhouse
 {const x=-172.5,z=-229;box(1.3,2.3,1.3,wood,x,1.15,z,bg);box(1.5,.1,1.5,dark,x,2.35,z,bg);mesh(new THREE.CircleGeometry(.12,12,0,Math.PI),M(0x1a1a1a),x+.66,1.85,z,bg,false).rotation.y=Math.PI/2;addCol(x-.65,x+.65,z-.65,z+.65,2.3);}
 mergeStatic(bg);}
/* the people */
{const tie=tieTex(),L=[['cm_moon','Moonbeam',{skin:0xe8c4a8,shirtMap:tie,pants:0x6a4a8a,hair:0xd0ccc4,hairStyle:'long'},0],
  ['cm_rainer','Rainer',{skin:0xd8a880,shirt:0x8a6a3a,pants:0x4a5a7a,hair:0x6a5a4a,hairStyle:'long',beard:true,sunglasses:true},1],
  ['cm_saffron','Saffron',{skin:0x9a6a48,shirtMap:tie,pants:0xc8a060,hair:0x2a1a12,hairStyle:'curly'},null],
  ['cm_doug','Doug',{skin:0xe8b898,shirt:0xe8e8e0,pants:0x3a4a6a,hair:0x9a9a9a,mustache:0x9a9a9a,cap:0x2a4a2a},null]];
 CMN.people=[];
 for(const [id,name,look,seat] of L){let r;if(seat!==null){const s=CMN.seats[seat];r=[[s.x,s.z,1e9,s.rot,'sit',0]];}
  else if(id==='cm_saffron')r=[[-161,-226,8],[-152,-226.4,10],[-156,-225.8,6],[-163,-223,5]];else r=[[-152,-195,9],[-166,-212,6],[-158,-200,12],[-170,-200,5]];
  addNPC(id,name,'neighbor',look,r,{speed:.9,run:3.2,tol:9,h2:1.85,sit:seat!==null,sitRot:seat!==null?r[0][3]:0});const n=NPCS[NPCS.length-1];n.extra=true;n.h.g.position.copy(n.pos);CMN.people.push(n);}
 Object.assign(CHAT,{
  cm_moon:{t:'Moonbeam · Sunfield Commune',first:`Oh. A goose.|We’ve been expecting you. We haven’t, but it felt nice to say.|Sit by the fire if you like. Nobody owns the fire.|Rainer thinks he owns the fire.`,
   amb:[`We grow everything ourselves. Except the coffee. And the bread. And most of the vegetables.`,`The town keeps sending letters about the bus. The bus is not a vehicle. The bus is a feeling.`,`I was at a very important concert in 1969. I don’t remember which one.`,`You have a lot of energy. Most of it is bad. That’s okay.`],
   lines:{near:[`Peace, little goose.`,`Mind the sunflowers. They’re listening.`],stolen:[`Nobody owns anything. But please put that back.`]}},
  cm_rainer:{t:'Rainer · Sunfield Commune',first:`*Rainer nods slowly for a long time.*|Man.|*You honk.*|Yeah. Exactly. That’s what I’ve been saying.`,
   amb:[`I play the drum. Not a drum. The drum. It’s the same drum.`,`The fire’s been going since 1983. Doug thinks it went out in ’96. Doug’s wrong.`,`Money is a construct. Can you lend me eleven dollars.`,`The geese were here first, you know. Before the HOA. Before all of it.`],
   lines:{near:[`Hey. Goose.`,`Stay a while. Or don’t. Time isn’t real.`]}},
  cm_saffron:{t:'Saffron · Sunfield Commune',first:`Hi! Don’t step on the kale.|I moved here from the city three years ago. I threw my phone in the lake. That lake.|Best decision I ever made. I still go and look at the spot sometimes.`,
   amb:[`These are heirloom tomatoes. The heir is me. I’m leaving them to me.`,`We compost everything. If you stand still long enough, I’ll compost you.`,`Do you know if the mall still sells phone chargers? Asking for nobody.`],
   lines:{near:[`Not the kale!`,`Hi, goose! Bye, goose.`]}},
  cm_doug:{t:'Doug · Sunfield Commune',first:`I’ve lived here since 1974.|I came for a weekend.|*You honk.*|That’s what I said. Nobody listened then either.`,
   amb:[`I’m the one who fixes things. Nobody else here believes in tools. They believe in vibes. Vibes don’t fix a pump.`,`The bus hasn’t run since 1981. Every spring they say this is the year. It is never the year.`,`I voted for the HOA once. Don’t tell them.`,`If you’re here for the drum circle, it starts at sundown and it does not end.`],
   lines:{near:[`Wipe your feet. We don’t have floors, but still.`,`Another one.`]}}});
 for(const n of CMN.people){const C=CHAT[n.id];n.lines=n.lines||{};for(const k in C.lines)n.lines[k]=(n.lines[k]||[]).concat(C.lines[k]);if(!n.lines.first)n.lines.first=[C.first.split('|')[0]];}}
/* the fire flickers; T at it to sit with them */
function cmnAtFire(){return !INSIDE&&!G.prison&&!DRV.car&&Math.hypot(goose.pos.x-CMN.fire.x,goose.pos.z-CMN.fire.z)<2.4;}
DET.tick.push(dt=>{if(INSIDE||G.prison||Math.abs(goose.pos.x-CMN.x)>60||Math.abs(goose.pos.z-CMN.z)>60)return;const k=1+Math.sin(G.t*13)*.12+Math.sin(G.t*7.3)*.08;CMN.flame[0].scale.set(1,k,1);CMN.flame[1].scale.set(1,2-k,1);});
{const _lt=lifeTalk;lifeTalk=function(){if(cmnAtFire()&&!npcFacing(2.4)){showDlg('The fire · Sunfield Commune','It has been going since 1983, give or take 1996. It is warm. Nobody asks you anything.',[
   ['Sit by the fire',()=>{toast('<em>Sat by the fire.</em>Moonbeam hums something. Rainer agrees with it. You feel briefly, suspiciously, at peace.');buff('zen',300,true);}],
   ['Join the drum circle',()=>{toast('<em>Drum circle.</em>You honk on the off-beat. Rainer says that’s valid. Doug leaves.');sTone(goose.pos,140,70,.12,'square',.3);buff('zen',180,true);}],['Leave',()=>{}]]);return true;}return _lt.apply(this,arguments);};
 const _lp=lifePrompt;lifePrompt=function(){const r=_lp.apply(this,arguments);if(r)return r;return cmnAtFire()&&!npcFacing(2.4)?'<span class="kbd">T</span> Sit by the fire':null;};}
/* the minimap */
{const g=base.getContext('2d'),k=MAPK,o=MAPO*MAPK,X=v=>o+v*k;g.fillStyle='#7a6a4e';g.beginPath();g.arc(X(-160),X(-206),11*k,0,6.3);g.fill();g.fillStyle='#e6e2d4';g.beginPath();g.arc(X(-168),X(-218),4*k,0,6.3);g.fill();
 g.fillStyle='#e8a33a';g.fillRect(X(-151),X(-193.5),2*k,5*k);g.fillStyle='#4a3626';g.fillRect(X(-163),X(-232),14*k,6*k);g.fillStyle='#fff';g.font=`bold ${3*k}px Arial`;g.textAlign='center';g.fillText('COMMUNE',X(-160),X(-185));}

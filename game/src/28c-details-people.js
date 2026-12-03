/* ---------- little details, part 2: people noticing things ----------
   Hooks: chaos() calls detChaos, pecking a person calls detPeckNPC, and the NPC loop calls detNPC(n,dt) between
   npcUpdate and animHuman (so a pose or a hold set here is what gets drawn).
   This file: a crime log (SAVE.det.log) that people remember (owners bring up what you stole, days later), Gary's
   notebook (steal it, peck to read), wanted posters from Public Enemy up whose sketches get worse/better with menace,
   kids pointing you out to their grown-ups, people stepping around you when you sit, joggers jogging in place at red
   lights, Brad's step count, a bystander filming any big scene, and the HOA meeting gossiping about your latest. */
if(!SAVE.det.log)SAVE.det.log=[];if(!SAVE.det.stolen)SAVE.det.stolen=[];
const clockStr=t=>{const h=Math.floor(t)%24,m=Math.floor((t%1)*60);return `${(h+11)%12+1}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`;};
const lowFirst=s=>s.charAt(0).toLowerCase()+s.slice(1);
const plainItem=s=>s.replace(/^[A-Z][A-Za-z. ]*?['’]s /,'');

// --- the log: every crime with a description, and who owned what you stole
DET.chaos.push((pts,text,pos,wit)=>{if(!text||G.prison)return;const L=SAVE.det.log;const e={t:text,d:G.day||1,h:G.time,w:wit|0};if(pos&&pos.x>-500&&pos.x<500){e.x=+pos.x.toFixed(1);e.z=+pos.z.toFixed(1);}L.push(e);if(L.length>80)L.splice(0,L.length-80);
 const o=goose.holding;if(/^Stole /.test(text)&&o&&o.owner&&o.name&&text.includes(o.name)){const S=SAVE.det.stolen;S.push({o:o.owner,n:o.name,d:G.day||1,k:0});if(S.length>40)S.shift();}});
const GRUDGE=["Day {d}. My {i}. I haven't forgotten.","I still think about my {i}.","You look like the goose that took my {i}. You ARE the goose that took my {i}.","Some of us are still waiting on a {i}.","{i}. You know what you did.","I had to get a new {i}. It's not the same."];
DET.slow.push(()=>{if(!outdoors()||G.t<(DET.grudgeCD||0))return;const day=G.day||1;
 for(const s of SAVE.det.stolen){if(s.d>=day||s.k>=2||day-s.d>12)continue;const n=NPCS.find(q=>q.id===s.o);if(!n||n.active===false||n.state!=='route'||n.sleep||dist(n.pos,goose.pos)>6)continue;
  s.k++;DET.grudgeCD=G.t+40;sayText(n,pick(GRUDGE).replace('{d}',s.d).replace('{i}',plainItem(s.n)),true);persist();return;}});

// --- Gary's notebook, on his porch table next to the burrito
const NOTEBOOK=addObj('notebook',"Gary's notebook",26.95,.86,-36.65,'gary',{rotY:.35});
function readNotebook(page=0){const L=SAVE.det.log.filter(e=>e.w>0||e.t.startsWith('Stole')),per=6,pages=Math.max(1,Math.ceil(L.length/per));page=clamp(page,0,pages-1);
 const rows=L.slice().reverse().slice(page*per,page*per+per).map(e=>`Day ${e.d}, ${clockStr(e.h)}. ${e.t}.${e.w>1?' Witnesses: '+e.w+'.':''}`);
 const head=page===0?`GOOSE: SIGHTINGS & INCIDENTS. G. Pritchard. Do not touch.\nSightings logged: ${G.garyLogs||0}. Incidents: ${L.length}.\n\n`:`(page ${page+1} of ${pages})\n\n`;
 const body=rows.length?rows.join('\n'):'Nothing yet. "It is planning something." (underlined twice)';
 const foot=page===pages-1&&L.length>3?'\n\nMargin: "Linda says I am obsessed. Linda has not seen what I have seen."':'';
 const opts=[];if(page<pages-1)opts.push(['Turn the page (with your beak)',()=>readNotebook(page+1)]);if(page>0)opts.push(['Go back a page',()=>readNotebook(page-1)]);
 showDlg("Gary's notebook",head+body+foot,opts);}
DET.slow.push(()=>{if(goose.holding===NOTEBOOK&&!DET.nbOpened){DET.nbOpened=true;if(!SAVE.det.notebook){SAVE.det.notebook=1;persist();setTimeout(()=>{toast('<em>Gary’s notebook.</em>It’s about you. All of it. Peck (while holding it) to read.');},300);}}if(goose.holding!==NOTEBOOK)DET.nbOpened=false;});

// --- wanted posters (Public Enemy No. 1 and up). The sketch changes with how wanted you are.
const POSTERS=[];
function posterTex(tier){return ctex(256,360,(g)=>{g.fillStyle='#efe3c4';g.fillRect(0,0,256,360);g.strokeStyle='#5a4a30';g.lineWidth=4;g.strokeRect(8,8,240,344);
 g.fillStyle='#2a2016';g.textAlign='center';g.font='900 46px Georgia, serif';g.fillText('WANTED',128,58);g.font='italic 700 15px Georgia, serif';g.fillText(['for questioning','for crimes','DEAD OR ALIVE (ALIVE PLEASE)','by everyone'][tier],128,80);
 g.save();g.translate(128,190);g.lineWidth=[6,4,3,3][tier];g.strokeStyle='#2a2016';g.fillStyle='#fff';g.lineCap='round';
 if(tier===0){g.beginPath();g.ellipse(0,30,62,38,0,0,7);g.fill();g.stroke();g.beginPath();g.moveTo(30,10);g.lineTo(44,-60);g.stroke();g.beginPath();g.arc(48,-66,10,0,7);g.stroke();g.beginPath();g.moveTo(56,-66);g.lineTo(74,-62);g.stroke();g.font='700 16px Georgia';g.fillStyle='#2a2016';g.fillText('(goose?)',-6,40);}
 else{const wob=tier===1?1.6:0;const W=()=>(Math.random()-.5)*wob;g.beginPath();g.moveTo(-70+W(),30);g.quadraticCurveTo(-60,-6+W(),10,4);g.quadraticCurveTo(30,-20,30,-50);g.quadraticCurveTo(30,-82,52,-82);g.quadraticCurveTo(66,-82,64,-66);g.quadraticCurveTo(44,-50,48,0);g.quadraticCurveTo(72,40,20,62);g.quadraticCurveTo(-50,70,-70+W(),30);g.fill();g.stroke();
  g.fillStyle='#e8952a';g.beginPath();g.moveTo(62,-74);g.lineTo(92,-68);g.lineTo(62,-64);g.closePath();g.fill();g.stroke();g.fillStyle='#2a2016';g.beginPath();g.arc(52,-72,3.2,0,7);g.fill();
  if(tier>=2){g.lineWidth=4;g.beginPath();g.moveTo(43,-82);g.lineTo(60,-77);g.stroke();}
  if(tier===3){g.fillStyle='#d9b23a';g.beginPath();g.moveTo(38,-86);g.lineTo(42,-106);g.lineTo(50,-92);g.lineTo(56,-108);g.lineTo(60,-92);g.lineTo(68,-104);g.lineTo(66,-84);g.closePath();g.fill();g.stroke();g.fillStyle='#111';g.fillRect(42,-78,24,8);}}
 g.restore();g.fillStyle='#2a2016';g.font='700 15px Georgia, serif';
 const lines=[['Approx. goose-shaped.','Answers to "hey".'],['ARMED WITH BREAD.','Do not approach.'],['DO NOT MAKE EYE CONTACT.','DO NOT FEED.'],['LAST SEEN: EVERYWHERE.','Considered extremely goose.']][tier];g.fillText(lines[0],128,292);g.fillText(lines[1],128,311);
 g.font='900 21px Georgia, serif';g.fillText(['REWARD: $40','REWARD: $400','REWARD: $5,000','$50,000 OR BEST OFFER'][tier],128,340);},false);}
{const poleM=M(0x3a3f45,{metalness:.4,roughness:.6});const S=RX+RW/2+1.8,T=RZ+RW/2+1.8;
 for(const [x,z,ry] of [[S,-12,-Math.PI/2],[S,12,-Math.PI/2],[-S,-12,Math.PI/2],[-S,12,Math.PI/2],[-20,T,Math.PI],[20,T,Math.PI],[-20,-T,0],[20,-T,0],[60,-T,0],[96,-T,0]]){if(!onWalk(x,z)||onRoad(x,z))continue;
  const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;g.visible=false;scene.add(g);cyl(.035,.035,2.3,poleM,0,1.15,0,g,6);
  const mat=new THREE.MeshStandardMaterial({roughness:.95});const tilt=rand(-.05,.05);for(const sd of [1,-1]){const p=mesh(new THREE.PlaneGeometry(.52,.73),mat,0,1.55,.045*sd,g,false);p.rotation.set(0,sd<0?Math.PI:0,tilt*sd);}POSTERS.push({g,mat,x,z});}}
DET.slow.push(()=>{if(G.level>=5&&!SAVE.det.posters){SAVE.det.posters=1;persist();toast('<em>Wanted posters.</em>They’re up around downtown. Someone has tried to draw you.','bad');}
 if(!SAVE.det.posters)return;const tier=clamp((G.level||0)-5,0,3);const t=Math.max(tier,SAVE.det.pTier|0);if(t!==DET.pTier){DET.pTier=t;SAVE.det.pTier=t;const tex=posterTex(t);for(const p of POSTERS){if(p.mat.map)p.mat.map.dispose();p.mat.map=tex;p.mat.needsUpdate=true;p.g.visible=true;}}});

// --- per-person: kids pointing, stepping around a sitting goose, joggers at red lights
const KIDSAY=['Mom. MOM. Goose.','Look! That’s the goose!','Is that the goose from the news?','Can we keep it?','It’s looking at me.'];
const ADULTSAY=['Don’t point, sweetie.','Don’t make eye contact.','Yes. Keep walking.','That’s not a pet, honey.','We’ve talked about the goose.'];
function detNPC(n,dt){if(n.active===false||n.rag)return;const g=goose,d=dist(n.pos,g.pos);
 if(n.role==='kid'){if(n.pointT>0){n.pointT-=dt;n.mode='point';n.spd=0;if(n._dp)n.pos.copy(n._dp);n.rot+=clamp(angD(n.rot,Math.atan2(g.pos.x-n.pos.x,g.pos.z-n.pos.z)),-6*dt,6*dt);}
  else if(n.state==='route'&&!n.sit&&d<10&&d>2&&!g.hidden&&outdoors()&&G.t>(n.pointCD||0)){n.pointCD=G.t+rand(45,80);n.pointT=2.6;sayText(n,pick(KIDSAY),true);
   const a=NPCS.find(q=>q!==n&&q.active!==false&&q.role!=='kid'&&q.role!=='animal'&&q.state==='route'&&dist(q.pos,n.pos)<9);if(a)setTimeout(()=>{if(a.active!==false)sayText(a,pick(ADULTSAY),true);},1300);}}
 if(g.sit&&outdoors()&&d<1.45&&(n.state==='route'||n.state==='idle')&&n.mode!=='sit'){const ax=n.pos.x-g.pos.x,az=n.pos.z-g.pos.z,l=Math.hypot(ax,az)||1,k=(1.45-d)*Math.min(1,dt*5);n.pos.x+=ax/l*k;n.pos.z+=az/l*k;
  if(G.t>(n.stepCD||0)){n.stepCD=G.t+30;if(Math.random()<.5)sayText(n,pick(['Excuse me.','Oh. Sorry. Sorry.','Is it allowed to sit there?','…I’ll go around.']),false);}}
 if(n.role==='jogger'&&n.state==='route'&&!INSIDE){let hold=false;if(n.spd>.5||n.jogHold){const dx=Math.sin(n.rot),dz=Math.cos(n.rot),axis=Math.abs(dx)>Math.abs(dz)?'x':'z';
   for(const j of TR.J){if(j.kind!=='light')continue;const rx=j.x-n.pos.x,rz=j.z-n.pos.z;if(Math.abs(rx)>12||Math.abs(rz)>12)continue;const ahead=axis==='x'?rx*Math.sign(dx):rz*Math.sign(dz),side=Math.abs(axis==='x'?rz:rx);
    if(ahead>4.6&&ahead<7.5&&side<9&&lightFor(j,axis)!=='g'){hold=true;break;}}}
  if(hold&&n._dp){n.pos.copy(n._dp);n.spd=2.4;n.jogHold=true;n.mode='walk';if(!n.saidLight&&dist(n.pos,g.pos)<14&&Math.random()<.3){n.saidLight=1;sayText(n,pick(['Don’t lose the heart rate. Don’t lose the heart rate.','Come ON, light.','Still counts. Still counts.']),false);}}
  else{n.jogHold=false;n.saidLight=0;}}
 for(const f of DET.npc)f(n,dt);
 if(!n._dp)n._dp=V();n._dp.copy(n.pos);}

// --- Brad's watch
function detPeckNPC(n){for(const f of DET.peckNPC)f(n);if(n.id==='kevin'){const st=3200+Math.floor((G.time||8)*780)+(G.day||1)*13;toast(`<em>Brad’s watch</em>${st.toLocaleString()} steps. Goal: 15,000. He checks it. He looks at you. He checks it again.`);setTimeout(()=>sayText(n,pick(['That pecking did NOT count as steps.','You reset my rings.','Do you know what a streak is?']),true),900);}}

// --- somebody always films it
DET.chaos.push((pts,text,pos,wit)=>{if(!pos||pts<2.5||!wit||G.prison||INSIDE)return;if(NPCS.some(n=>n.state==='film'&&n.active!==false&&dist(n.pos,pos)<30))return;
 let best=null,bd=18;for(const n of NPCS){if(n.active===false||n.isFriend||n.role==='animal'||n.role==='police'||n.role==='kid'||n.state!=='route'||n.sit||n.sleep)continue;const d=dist(n.pos,pos);if(d<bd){bd=d;best=n;}}
 if(best&&Math.random()<.65){startFilm(best);sayText(best,pick(['Oh, I’m getting this.','This is going in the group chat.','Phones out, everybody.','Nobody move. I’m vertical.','Is this live? Make it live.']),true);}});

// --- the HOA meeting talks about you
const GOSSIP=['Item one on the agenda: the goose. It {c}.','Point of order. Yesterday it {c}.','Did everyone hear? It {c}.','I am not saying it was the goose. It was the goose. It {c}.','For the minutes: the goose {c}.'];
DET.slow.push(()=>{if(!G.meeting||G.t<(DET.gossipCD||0)||dist(goose.pos,{x:-4,z:-12})>30)return;const L=SAVE.det.log;if(!L.length)return;DET.gossipCD=G.t+rand(11,17);
 const e=L.slice(-12).filter(x=>x.w>0).pop()||L[L.length-1];const who=pick([GARY,DORIS,EARL,PATRICK,BARBARA,TODD].filter(n=>n&&n.active!==false&&dist(n.pos,{x:-4,z:-12})<10));if(!who)return;
 sayText(who,pick(GOSSIP).replace('{c}',lowFirst(e.t).replace(/^stole /,'stole ')),true);
 if(Math.random()<.4){const o=pick([DORIS,EARL,GARY].filter(n=>n&&n!==who&&n.active!==false&&dist(n.pos,{x:-4,z:-12})<10));if(o)setTimeout(()=>sayText(o,pick(['Shameful.','I was THERE.','Somebody should do something.','It has lovely posture, though.','Motion to do something.']),true),2200);}});

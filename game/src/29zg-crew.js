/* =====================================================================
   THE CREW
   One big job needs specialists. Eight geese, eight breeds, eight trades. Each hangs out somewhere in town
   with an audition (a quest through the normal giver system: T to talk, the Missions tab tracks it). Pass it
   and they're in: they move to the nest and wait for the job. SAVE.crew[id]=1.
   The breeds have their own bodies (breedRig): the Toulouse is huge and low with a dewlap, the Sebastopol
   is all curls, the Ross's is tiny, the bar-headed has two bars on its head, the Canada has the chinstrap,
   the Chinese stands upright with a knob on its bill, the Egyptian has the eye patches, the snow goose has
   black wingtips and a grin.
   Custom audition types (checked here): perch (get up high), vault (the bank vault open), disguise (stand
   by Officer Dan dressed up), cams (break security cameras).
   ===================================================================== */
if(!SAVE.crew)SAVE.crew={};
const BREEDS={
 toulouse:{c:0x8a8a84,headC:0x8a8a84,bill:0xf07a1a,bird:true,s:1.45,name:'toulouse',B:{neck:1.1,neckC:0x8a8a84,body:[1.35,1,1.3],low:.08,dewlap:true,belly:0xd8d6cc}},
 sebastopol:{c:0xf6f4ee,headC:0xf6f4ee,bill:0xf07a1a,bird:true,s:1.05,name:'sebastopol',B:{neck:1.5,curls:true}},
 ross:{c:0xfafaf8,headC:0xfafaf8,bill:0xe0808a,bird:true,s:.62,name:'ross',B:{neck:1.05,tips:true,bill:[.8,1,.7]}},
 barhead:{c:0xc4c6c2,headC:0xf6f6f2,bill:0xf0a428,bird:true,s:1,name:'barhead',B:{neck:1.7,neckC:0x6a6c6a,bars:true,stripe:true}},
 canada:{c:0x7a6a58,headC:0x161616,bill:0x161616,bird:true,s:1.15,name:'canada',B:{neck:1.85,neckC:0x161616,chin:true,belly:0xd8ccb8,legs:0x222222}},
 chinese:{c:0xb89a78,headC:0xc4a684,bill:0x1a1a1a,bird:true,s:1.05,name:'chinese',B:{neck:2.1,neckC:0xd8c4a8,upright:true,knob:0x1a1a1a,stripe:true,stripeC:0x6a4a2a}},
 egyptian:{c:0xc0a07c,headC:0xd8c4a8,bill:0xe0909a,bird:true,s:.92,name:'egyptian',B:{neck:1.4,neckC:0xc8b090,patches:true,legs:0xe0909a}},
 snow:{c:0xfbfbf8,headC:0xfbfbf8,bill:0xf0909a,bird:true,s:.95,name:'snow',B:{neck:1.45,tips:true,grin:true}}};
for(const k in BREEDS){BREEDS[k].s*=1.35;SPEC['goose_'+k]=BREEDS[k];}
function breedRig(m,sp){const B=sp.B||{},hd=m.head;if(!hd)return;const L=B.neck||1;const kids=hd.children,nk=kids[0],ball=kids[1],bl=kids.find(c=>c.geometry&&c.geometry.type==='BoxGeometry');
 hd.position.y=.16+.15*(L-1);if(nk){nk.scale.set(1,L,1);nk.position.y=-.14-.11*(L-1);if(B.neckC)nk.material=M(B.neckC,{roughness:.9});}
 if(bl&&B.bill)bl.scale.set(...B.bill);else if(bl)bl.scale.set(1.15,1.1,1.25);
 const body=m.body&&m.body.children[0];if(body&&B.body){body.scale.set(.85*B.body[0],.8*B.body[1],1.25*B.body[2]);}if(B.low&&m.body)m.body.position.y-=B.low;
 if(body&&B.upright)body.rotation.x=-.42;
 const blk=M(0x161616,{roughness:.8}),wht=M(0xf8f8f4,{roughness:.8});
 if(B.belly&&m.body){const b=sph(.2,M(B.belly,{roughness:.95}),0,-.06,.04,m.body,12,8);b.scale.set(.9,.75,1.1);}
 if(B.dewlap){const d=sph(.07,M(sp.c,{roughness:.95}),0,-.1,.05,hd,8,6);d.scale.set(.7,1.3,.8);if(m.body){const p=sph(.12,M(sp.c,{roughness:.95}),0,-.16,.08,m.body,10,8);p.scale.set(1.3,.7,1.2);}}
 if(B.chin){for(const x of [-1,1]){const c=sph(.05,wht,x*.09,-.04,.01,hd,8,6);c.scale.set(.4,1,1.1);}}
 if(B.bars){for(const z of [-.02,-.075]){const b=mesh(new THREE.TorusGeometry(.115,.016,5,14,Math.PI),blk,0,.03,z,hd,false);b.rotation.y=Math.PI/2;}}
 if(B.patches){for(const x of [-1,1]){const p=sph(.032,M(0x6a3a1a,{roughness:.8}),x*.095,.03,.05,hd,8,6);p.scale.set(.5,1,1.2);}}
 if(B.knob){sph(.045,M(B.knob,{roughness:.5}),0,.06,.11,hd,8,6);}
 if(B.grin&&bl){const g=box(.092,.018,.12,blk,0,-.035,.13,hd);}
 if(B.stripe&&nk){const s=cyl(.022,.03,.3,M(B.stripeC||0x2a2a2a,{roughness:.9}),0,0,-.055,nk,6);}
 if(B.tips)for(const w of m.wings){const t=sph(.06,blk,w.userData.s*.03,-.02,-.24,w,8,6);t.scale.set(.35,.5,1.4);}
 if(B.curls&&m.body){for(let i=0;i<34;i++){const a=rand(-1.2,1.2),z=rand(-.28,.2),c=cone(.035,.13,M(0xf6f4ee,{roughness:1}),Math.sin(a)*.2,Math.cos(a)*.15+.02,z,m.body,5);c.rotation.set(rand(.6,1.6),rand(-1,1),Math.sin(a)*1.2);}for(const w of m.wings)w.rotation.z=w.userData.s*.35;}
 if(B.legs)m.g.traverse(q=>{if(q.isMesh&&q.material&&q.material.color&&q.material.color.getHex()===sp.bill&&q.parent!==hd)q.material=M(B.legs,{roughness:.8});});}
const CREWG=[
 {id:'cr_brick',name:'Brick',breed:'toulouse',trade:'The Muscle',at:[56,27],
  meet:'*A goose the size of a beanbag chair is sitting on a pallet. The pallet is creaking.*|Brick. Toulouse. I lift.|Mostly I sit. But when I lift, I lift.|You want me for something, show me you can carry your end.',
  q:{t:'Carry Your End',a:'Bring me something heavy. A grill. A pallet. Dumbbells. A goose can’t lift those alone. That’s the point.',d:'Huh. You brought friends. That’s carrying your end. I’m in.',type:'bring',p:{kinds:['grill','pallet','dumbbell','toolbox','melon'],n:1}},
  idle:['I’m resting. Between lifts. It’s been a while.','Point me at it.','I once moved a hot tub. By sitting in it until they moved it.']},
 {id:'cr_curly',name:'Curly',breed:'sebastopol',trade:'The Safecracker',at:[86,-72.6],
  meet:'*A goose made entirely of curls is pressed against the bank window, listening to it.*|Curly. Sebastopol. Don’t touch the feathers.|Every lock makes a noise when it’s wrong. I listen for the one that isn’t wrong.|There’s a vault in there. Open it. Any way you like. Then we talk.',
  q:{t:'Click',a:'Open the vault in Westhaven Savings & Loan. Rocco, your own beak, four geese on the wheel. I don’t care. I want to hear it open.',d:'*Curly closes his eyes.* That was a good door. I’m in.',type:'vault',p:{}},
  idle:['*listening to a parking meter*','Every door is a safe if you’re patient.','The feathers are natural. I’m not discussing it.']},
 {id:'cr_thimble',name:'Thimble',breed:'ross',trade:'The Small One',at:[22,51],
  meet:'*A very small goose walks out from under a shopping cart. Nobody saw her go in.*|Thimble. Ross’s goose. The small one.|I fit in places. Vents. Mail slots. Pockets.|You want me, show me you can take things. Five things. Nobody stops you.',
  q:{t:'Light Fingers',a:'Steal five things. Anything. From anyone.',d:'Five. Not bad for a big goose. I’m in. I’ll ride in your shadow.',type:'steal',p:{n:5}},
  idle:['*is somehow in your bag*','I’ve been here the whole time.','Nobody looks down. That’s the trick.']},
 {id:'cr_annie',name:'Captain Annie',breed:'barhead',trade:'The Eye in the Sky',at:[114,90],
  meet:'*A grey goose with two black bars on her head is looking up at the radio tower like she’s already been to the top.*|Captain Annie. Bar-headed. We fly over the Himalayas. On purpose.|I see everything from up there. Cops, cameras, who’s eating lunch.|Get up high. Higher than any goose has a reason to be. Then you can have my eyes.',
  q:{t:'Altitude',a:'Get up high. Twelve metres or more. A roof, a sign, a pile of something. Stand there.',d:'Good air up there. Thin. Honest. I’m in.',type:'perch',p:{y:12}},
  idle:['Clear skies. Two cops on Main. A man eating soup.','I don’t like the ground. It’s too close.','Everything looks small from up there. Especially you.']},
 {id:'cr_gordon',name:'Gordon',breed:'canada',trade:'The Wheels',at:[108,77],
  meet:'*A Canada goose is leaning on a used car with its wings folded. It has opinions about the car.*|Gordon. Canada goose. Sorry. That’s just how we say hello.|I drive. Fast. Polite. Fast.|Show me you can handle a car sideways and we’ll get along. Sorry.',
  q:{t:'Sideways, Eh',a:'Steal a car and drift. Four seconds, sideways, hold Space while you turn. Sorry. Go.',d:'Oh, that was beautiful. Sorry. I’m in. I’ll be the one with the engine running.',type:'drift',p:{t:4}},
  idle:['Sorry. Was I in your way? No? Sorry.','I’ve never been caught. I’ve been stopped. I apologised. They let me go.','Left lane is for passing. I live there.']},
 {id:'cr_vivienne',name:'Vivienne',breed:'chinese',trade:'The Face',at:[87,-26.5],
  meet:'*A tall, upright goose in the window of Feathers & Threads is posing next to a mannequin. She is a better mannequin.*|Vivienne. Chinese goose. The knob is real.|I walk into places. People let me. Confidence is a disguise.|Dress up. Then stand next to a police officer and see if he notices.',
  q:{t:'Plain Sight',a:'Wear at least two things, then stand within a few steps of Officer Dan. Six seconds. Don’t run. Don’t honk.',d:'He said “good morning, ma’am.” You’re ready. I’m in.',type:'disguise',p:{t:6}},
  idle:['Posture, darling. You walk like you stole something.','I’ve been a duchess, a dentist and a decorative fountain.','Never apologise. Gordon, take note.']},
 {id:'cr_neville',name:'Neville',breed:'egyptian',trade:'The Wire',at:[129,-57],
  meet:'*A small goose with dark patches round its eyes, like glasses, is staring at a security camera. The camera is staring back.*|Neville. Egyptian goose. Technically a shelduck. Let’s not.|Cameras, alarms, the lights. If it has a wire, I have an opinion about it.|Break three cameras. Kevin’s cameras. Prove you know they’re there.',
  q:{t:'Blind Spots',a:'Break three security cameras. Peck them, throw something, drive into the pole. Three.',d:'Three dark screens in Kevin’s office. He’s crying a bit. I’m in.',type:'cams',p:{n:3}},
  idle:['That camera has a blind spot. So does Kevin.','The alarm at the bank runs on a nine-volt battery. I find that rude.','I am technically a shelduck. I said let’s not.']},
 {id:'cr_lorraine',name:'Lorraine',breed:'snow',trade:'The Big Noise',at:[141,31],
  meet:'*A white goose with black wingtips and a grin painted on by nature is sitting on a burnt-out shopping cart.*|Lorraine. Snow goose. I’m the distraction.|When everyone looks left, you go right. I make them look left.|Set something on fire. Anything. Show me you’re not shy.',
  q:{t:'Look Left',a:'Set something on fire. Then leave. Don’t watch it. Watching it is amateur.',d:'You watched it a little. It’s fine. Everyone does. I’m in.',type:'fire',p:{}},
  idle:['Big noise, small goose.','I don’t start fires. I schedule them.','Everybody looks at a fire. That’s the whole job.']}];
const CREWID={};
for(const C of CREWG){const a=wildActor({id:C.id,name:C.name,sp:'goose_'+C.breed,at:C.at,giver:true,r:1.2,h2:C.breed==='ross'?.7:C.breed==='toulouse'?1.6:1.25});breedRig(a.mesh,BREEDS[C.breed]);a.crew2=C;CREWID[C.id]=a;WILDID[C.id]=a;
 MEET[C.id]=C.meet;const q=Object.assign({id:'q_'+C.id,g:C.id,r:20,done:()=>crewJoin(C.id)},C.q);QUESTS.push(q);(QBY[C.id]=QBY[C.id]||[]).push(q);
 if(SAVE.crew[C.id])crewHome(a,CREWG.indexOf(C));}
function crewHome(a,i){const an=i*.785+.4,r=5.2;a.home=V(NEST.x+Math.cos(an)*r,0,NEST.z+Math.sin(an)*r);a.pos.copy(a.home);a.wp=null;a.r=1;}
function crewCount(){return CREWG.filter(C=>SAVE.crew[C.id]).length;}
function crewJoin(id){if(SAVE.crew[id])return;SAVE.crew[id]=1;persist();const C=CREWG.find(c=>c.id===id),a=CREWID[id],n=crewCount();
 setTimeout(()=>{crewHome(a,CREWG.indexOf(C));banner('JOINED THE CREW',C.name+' · '+C.trade,n+' of '+CREWG.length);
  toast(`<em>${esc(C.name)} is in.</em>${n<CREWG.length?`The crew: ${n} of ${CREWG.length}. ${esc(C.name)} will wait at your nest.`:'That’s everyone. Eight geese at your nest. Somebody should say what the job is.'}`);},400);}
/* custom audition checks */
DET.slow.push(()=>{if(!G.started||G.prison)return;
 for(const q of qActive('perch'))if(goose.pos.y>=q.p.y&&!DRV.car)qProgress(q,0,1);
 for(const q of qActive('vault'))if(VAULT.open)qProgress(q,0,1);
 for(const q of qActive('disguise')){let worn=0;for(const k in (SAVE.equip||{}))if(EQ(k))worn++;const r=SAVE.q[q.id];
  if(worn>=2&&DAN.active!==false&&dist(DAN.pos,goose.pos)<4.5&&Math.abs(goose.speed||0)<3&&G.level<4)qProgress(q,.5);else if(r&&r.s==='active'&&(r.n||0)>0&&dist(DAN.pos,goose.pos)>8)r.n=0;}
 for(const q of qActive('cams')){const r=SAVE.q[q.id];const b=(typeof CAMS!=='undefined'?CAMS:[]).filter(c=>c.broken).length;if(r.base===undefined){r.base=b;persist();}if(b-r.base>0)qProgress(q,0,b-r.base);}});
/* recruited crew hang around the nest and say things */
DET.slow.push(()=>{for(const C of CREWG){if(!SAVE.crew[C.id])continue;const a=CREWID[C.id];if(a.sayCD<=0&&dist(a.pos,goose.pos)<4&&Math.random()<.08){a.sayCD=20;sayText(a,pick(C.idle),true);}}});
{const _gt=giverTalk;giverTalk=function(a){if(a&&a.crew2&&SAVE.crew[a.id]&&!questsFor(a.id).some(q=>qState(q)==='ready')){const C=a.crew2;showDlg(`${C.name} · ${C.trade}`,pick(C.idle),[['The crew',()=>setTimeout(crewRoster,60)],['Leave',()=>{}]]);return true;}return _gt.apply(this,arguments);};}
function crewRoster(){const rows=CREWG.map(C=>{const a=CREWID[C.id],q=SAVE.q['q_'+C.id];const st=SAVE.crew[C.id]?'✓ in':q&&q.s==='active'?'auditioning':q&&q.s==='ready'?'ready, go back':SAVE.met[C.id]?'met':'not met';return `${C.name} · ${C.trade} (${st})`;}).join('\n');
 showDlg(`The crew · ${crewCount()} of ${CREWG.length}`,rows+'\n\nFind them around town. They’re on the big map.',[['Close',()=>{}]]);}

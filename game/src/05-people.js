const RV_SNAP=new Set(scene.children);/* everything built so far is the static town: the river pass (29o) clears what of it now stands in the riverbed */
/* ---------- humans ---------- */
/* Each joint group's plain-coloured meshes are merged into one vertex-coloured mesh: more detail, fewer draw calls.
   Textured, double-sided, transparent, metallic or glowing parts stay separate. Props added later (hands, heads) are untouched. */
const HUMAN_VC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,flatShading:!FIG.on});
function humanMerge(g){const groups=[];g.traverse(o=>{if(!o.isMesh)groups.push(o);});
 for(const grp of groups){const kids=grp.children.filter(o=>{const m=o.material;return o.isMesh&&m&&m.isMeshStandardMaterial&&!m.map&&m.side===THREE.FrontSide&&!m.transparent&&!m.vertexColors&&m.metalness<.3&&(m.emissiveIntensity===0||m.emissive.getHex()===0)&&!o.children.length;});
  if(kids.length<2)continue;const parts=[];let n=0,cast=false;
  for(const o of kids){o.updateMatrix();let ge=o.geometry.clone().applyMatrix4(o.matrix);if(ge.index)ge=ge.toNonIndexed();const c=o.material.color,cnt=ge.attributes.position.count,ca=new Float32Array(cnt*3);for(let i=0;i<cnt;i++){ca[i*3]=c.r;ca[i*3+1]=c.g;ca[i*3+2]=c.b;}parts.push([ge,ca]);n+=cnt;cast=cast||o.castShadow;grp.remove(o);o.geometry.dispose();}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let k=0;for(const [ge,ca] of parts){P.set(ge.attributes.position.array,k*3);N.set(ge.attributes.normal.array,k*3);C.set(ca,k*3);k+=ge.attributes.position.count;ge.dispose();}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('color',new THREE.BufferAttribute(C,3));bg.computeBoundingSphere();
  const m=new THREE.Mesh(bg,HUMAN_VC);m.castShadow=cast;m.receiveShadow=true;m.userData.proc=true;grp.add(m);}}
function makeHuman(o){
 const g=new THREE.Group(),root=new THREE.Group();g.add(root);const F=FIG.on&&!o.noFig;// F: the body is a figurine (04b); only accessories are built here
 // stylised low-poly (flat-shaded, ~16–24 segments). Body shape per character:
 //   ht height · bT torso width · belly 0..1 · sh shoulder breadth · bA arm and bL leg thickness · shoeType sneaker|boot|dress
 // Unspecified townsfolk get a stable random build from their colours.
 const hs=((o.skin||0)*31+(o.shirt||o.pants||0)*17+(o.hair||0))%997/997,hr=k=>((hs*9301+k*49297)%233280)/233280;
 const B={ht:o.ht??(o.scale?1:.95+hr(1)*.12),bT:o.bT??(o.buff?1.12:o.slim?.88:.92+hr(2)*.24),belly:o.belly??(o.scale?0:Math.max(0,hr(3)*.8-.25)),sh:o.sh??1,bA:o.bA??(o.buff?1.3:o.slim?.85:1),bL:o.bL??(o.slim?.88:1)};
 const skin=M(o.skin,{roughness:.6});
 const shirt=o.shirtMap?new THREE.MeshStandardMaterial({map:o.shirtMap,roughness:.85,flatShading:true}):M(o.shirt,{roughness:.85});
 const pants=M(o.pants,{roughness:.85}),shoe=M(o.shoes||0x2a2522,{roughness:.5}),hair=M(o.hair||0x3a2a1e,{roughness:.9});
 const hipY=.9,legs=[],arms=[],bT=B.bT,bA=B.bA,bL=B.bL,zs=.64+B.belly*.1;
 const shoeType=o.shoeType||((o.shoes===0xf6f6f6||o.shoes===0xf4f4f4)?'sneaker':'dress');
 // torso profile [radius, y] around hipY+.33: waist → chest → shoulders; belly bulges the lower half, sh widens the top
 const TP=[[.19,-.29],[.196,-.2],[.2,-.1],[.214,0],[.232,.1],[.24,.17],[.234,.225],[.205,.262],[.145,.285],[.06,.295],[0,.297]];
 const tr=(r,y)=>r*bT*(y>.05?B.sh:1)+B.belly*.075*Math.exp(-Math.pow((y+.09)/.14,2));
 const waistR=tr(.19,-.29)+.005,shoulderX=Math.max(.245,tr(.234,.2)+.03);
 // legs
 for(const s of [-1,1]){const hip=new THREE.Group();hip.position.set(.1*s*Math.max(1,bT*.95),hipY,0);root.add(hip);
  const knee=new THREE.Group();knee.position.y=-.46;hip.add(knee);
  if(o.socks)cyl(.078,.078,.12,M(o.socks),0,-.31,0,knee,16);if(o.cuffs&&!o.shorts)cyl(.1*bL,.104*bL,.07,M(o.cuffs),0,-.335,0,knee,16);
  if(!F){sph(.12*bL,pants,0,-.02,0,hip,14,10);
  if(o.shorts){cyl(.125*bL,.115*bL,.3,pants,0,-.15,0,hip,16);cyl(.127*bL,.127*bL,.04,pants,0,-.285,0,hip,16);cyl(.098*bL,.088*bL,.18,skin,0,-.37,0,hip,16);}else cyl(.122*bL,.102*bL,.46,pants,0,-.23,0,hip,16);
  const leg=o.shorts?skin:pants;sph(.09*bL,leg,0,0,0,knee,14,10);cyl(.096*bL,.074*bL,.42,leg,0,-.21,0,knee,16);
  const solC=shoeType==='sneaker'?0xf2f0ea:shoeType==='boot'?0x2a1c12:0x1b1714,sth=shoeType==='boot'?.045:shoeType==='sneaker'?.04:.028;
  mesh(roundBox(.15,sth,.3,.014,[4,1,8]),M(solC,{roughness:.8}),0,-.475+sth/2,.06,knee);
  const toe=sph(.077,shoe,0,-.44+sth,.085,knee,18,12);toe.scale.set(1,.62,1.95);cyl(.07,.074,.1,shoe,0,-.42+sth,-.045,knee,18);
  if(shoeType==='boot')cyl(.083,.08,.17,shoe,0,-.355,-.01,knee,18);
  if(shoeType==='sneaker'){const c=sph(.078,M(solC,{roughness:.8}),0,-.452+sth,.17,knee,14,8);c.scale.set(.98,.45,.9);}}
  legs.push({hip,knee});}
 if(!F){const waist=cyl(waistR,waistR+.012,.2,pants,0,hipY+.02,0,root,24);waist.scale.z=zs+.02;}
 const lathe=(y0,k)=>new THREE.LatheGeometry(TP.filter(p=>p[1]>=y0-1e-6).map(p=>new THREE.Vector2(tr(p[0],p[1])*k,p[1])),24);
 if(F){}else if(o.crop){mesh(lathe(-.29,.96),skin,0,hipY+.33,0,root).scale.z=zs-.02;mesh(lathe(-.1,1.02),shirt,0,hipY+.33,0,root).scale.z=zs;}
 else{mesh(lathe(-.29,1),shirt,0,hipY+.33,0,root).scale.z=zs;}
 let sleeve=o.tank?skin:o.jacket?M(o.jacket,{roughness:.85}):o.shirtMap&&!o.sleeve?shirt:M(o.sleeve||o.shirt,{roughness:.85});
 if(o.jacket&&!F){const j=mesh(new THREE.CylinderGeometry(tr(.24,.17)+.018,waistR+.016,.58,24,1,true,.5,Math.PI*2-1),new THREE.MeshStandardMaterial({color:col(o.jacket),roughness:.85,side:THREE.DoubleSide,flatShading:true}),0,hipY+.33,0,root);j.scale.z=zs+.04;}
 if(!o.tank&&!o.crop&&!o.collarTab&&o.collar!==false){const cm=o.jacket?M(o.jacket,{roughness:.85}):shirt;const r=cyl(.074,.094,.05,cm,0,hipY+.635,0,root,16);r.scale.z=.85;
  for(const s of [-1,1]){const f=box(.075,.012,.07,cm,s*.042,hipY+.62,.08,root);f.rotation.set(.55,s*-.45,s*.3);}}
 // arms: the dome matches the arm radius (no puff); short sleeves get a hem; mitten hand with a thumb (humans have those; it's very unfair)
 for(const s of [-1,1]){const sh=new THREE.Group();sh.position.set(shoulderX*s,hipY+.56,0);root.add(sh);const el=new THREE.Group();el.position.y=-.31;sh.add(el);const hand=new THREE.Group();hand.position.y=-.29;el.add(hand);
  if(!F){sph(.074*bA,sleeve,0,0,0,sh,16,10).scale.set(1,.75,1);cyl(.074*bA,.063*bA,.33,sleeve,0,-.15,0,sh,16);
  if(o.short&&!o.tank)cyl(.073*bA,.076*bA,.04,sleeve,0,-.29,0,sh,16);
  const fore=(o.short||o.tank)?skin:sleeve;sph(.063*bA,fore,0,0,0,el,14,10);cyl(.063*bA,.05*bA,.27,fore,0,-.135,0,el,16);
  mesh(roundBox(.082*Math.max(1,bA*.9),.112,.062,.027,[3,4,3]),skin,0,-.055,0,hand);const th=mesh(roundBox(.03,.06,.032,.013,[2,3,2]),skin,-s*.04,-.03,.035,hand);th.rotation.z=s*.35;}arms.push({sh,el,hand});}
 if(!F)cyl(.058*Math.max(1,bT*.95),.066*Math.max(1,bT*.95),.12,skin,0,hipY+.66,0,root,16);
 // head (scaled 1.3 at the end; accessories scale with it)
 const head=new THREE.Group();head.position.y=hipY+.8;root.add(head);if(!F){sph(.118,skin,0,0,0,head,20,16).scale.set(.92,1.08,1);sph(.088,skin,0,-.055,.012,head,16,10).scale.set(1.05+B.belly*.12,.75,1.05);
 for(const s of [-1,1])sph(.03,skin,s*.106,-.005,-.005,head,10,8).scale.set(.45,1,.75);}
 const st=o.hairStyle||'short';if(!F){
 if(st==='bald'){mesh(new THREE.CylinderGeometry(.122,.118,.07,20,1,true,Math.PI*.55,Math.PI*.9),new THREE.MeshStandardMaterial({color:col(o.hair||0xdddddd),roughness:.9,side:THREE.DoubleSide,flatShading:true}),0,-.005,0,head);}
 else{const hc=mesh(new THREE.SphereGeometry(.126,20,10,0,Math.PI*2,0,Math.PI*.5),hair,0,.015,-.012,head);hc.rotation.x=-.2;}
 if(st==='curly'){for(let i=0;i<11;i++){const a=i/11*Math.PI*2;sph(.05,hair,Math.cos(a)*.1,.06+Math.sin(i*2.1)*.02,Math.sin(a)*.09-.02,head,10,8);}sph(.07,hair,0,.11,-.02,head,12,8);}
 if(st==='mullet'){mesh(roundBox(.2,.26,.07,.03,[3,4,2]),hair,0,-.12,-.1,head);mesh(roundBox(.22,.09,.08,.03,[3,2,2]),hair,0,-.26,-.11,head);}
 if(st==='long'){mesh(roundBox(.23,.44,.06,.025,[3,6,2]),hair,0,-.17,-.1,head);for(const s of [-1,1])mesh(roundBox(.045,.3,.07,.02,[2,4,2]),hair,.11*s,-.12,-.03,head);}
 if(st==='bob'){mesh(new THREE.SphereGeometry(.137,20,12,Math.PI/2+.8,Math.PI*2-1.6,0,Math.PI*.7),hair,0,.005,-.01,head);sph(.075,hair,0,.09,.02,head,14,8).scale.set(1.5,.55,1.2);}
 if(o.bun)sph(.06,hair,0,.04,-.12,head,12,8);if(o.pony){const p=cyl(.035,.02,.25,hair,0,-.05,-.14,head,12);p.rotation.x=.4;}
 // face: small dark eyes, heavy brows, big nose, mouth by mood ('grump' default, 'neutral', 'smile')
 {const mood=o.mood||'grump',ey=M(0x1a1a1a,{roughness:.3}),wh=M(0xf4f1ea,{roughness:.35}),brow=M(o.brows||o.hair||0x3a2a1e,{roughness:.9}),tilt=mood==='grump'?.3:mood==='smile'?-.14:.06;
  for(const s of [-1,1]){sph(.017,wh,.04*s,.017,.101,head,12,8).scale.set(1,1.1,.55);sph(.01,ey,.04*s,.015,.109,head,10,6);const b=mesh(roundBox(.05,.014,.018,.006,[2,1,1]),brow,.043*s,.05,.107,head,false);b.rotation.z=s*tilt;}
  sph(.027,skin,0,-.012,.118,head,12,8).scale.set(.85,1.15,1.2);const mm=M(0x3a2220,{roughness:.7});
  if(mood==='neutral')box(.04,.009,.012,mm,0,-.06,.106,head,false);else{const t=mesh(new THREE.TorusGeometry(.021,.0045,6,14,Math.PI),mm,0,mood==='smile'?-.05:-.068,.104,head,false);if(mood==='smile')t.rotation.z=Math.PI;}}}
 if(o.glasses){const gm=M(o.glasses,{roughness:.3});for(const s of [-1,1])mesh(new THREE.TorusGeometry(.03,.007,6,18),gm,.043*s,.02,.113,head);box(.026,.007,.007,gm,0,.025,.116,head);}
 if(o.sunglasses){const sm=M(0x0d0d0d,{roughness:.08,metalness:.6});for(const s of [-1,1])mesh(roundBox(.056,.034,.012,.008,[2,2,1]),sm,.042*s,.02,.117,head);box(.03,.008,.008,sm,0,.028,.119,head);}
 if(o.headShades){const pm=M(0xff5fa8,{roughness:.2});for(const s of [-1,1]){const b=box(.05,.03,.01,pm,.04*s,.13,.06,head);b.rotation.x=-.9;}}
 if(o.mustache&&!F)mesh(roundBox(.1,.03,.032,.012,[3,2,2]),M(o.mustache),0,-.036,.114,head);
 if(o.beard&&!F){const b=sph(.1,hair,0,-.06,.03,head,14,10);b.scale.set(.95,.8,.9);}
 if(o.cap&&!F){const c=mesh(new THREE.SphereGeometry(.13,20,10,0,Math.PI*2,0,Math.PI*.5),M(o.cap),0,.03,0,head);mesh(roundBox(.18,.02,.13,.008,[3,1,3]),M(o.cap),0,.035,o.capBack?-.17:.17,head);if(o.capLogo)box(.05,.03,.01,M(0xffffff),0,.08,.122,head);}
 head.scale.setScalar(1.3);
 // clothing on the torso surface (front z = radius × zs)
 const fz=y=>tr(.23,y)*zs+.012;
 if(o.tie)box(.05,.32,.02,M(o.tie),0,hipY+.4,fz(.1),root);
 if(o.vest){const v=cyl(tr(.245,.15)+.012,waistR+.02,.4,M(o.vest,{roughness:.6,emi:o.vest,emissiveIntensity:.15}),0,hipY+.38,0,root,24);v.scale.z=zs+.03;if(o.vestStripes)for(const y of [.3,.46]){const r=cyl(tr(.24,y-.33)+.02,tr(.24,y-.33)+.02,.035,M(0xd8dde2,{metalness:.6,roughness:.3}),0,hipY+y,0,root,24);r.scale.z=zs+.04;}}
 if(o.apron)box(.34,.6,.02,M(o.apron),0,hipY+.2,fz(-.1),root);
 if(o.suspenders){const sm=M(o.suspenders);for(const s of [-1,1]){box(.035,.52,.012,sm,.08*s,hipY+.36,fz(.05),root);box(.035,.52,.012,sm,.08*s,hipY+.36,-fz(.05),root);}}
 if(o.belt){const b=cyl(waistR+.02,waistR+.02,.05,M(0x2a1a10,{roughness:.6}),0,hipY+.1,0,root,24);b.scale.z=zs+.03;box(o.bigBuckle?.11:.06,o.bigBuckle?.075:.05,.016,M(o.belt,{metalness:.9,roughness:.25}),0,hipY+.1,(waistR+.02)*(zs+.03)+.008,root);}
 if(o.pearls){const pr=mesh(new THREE.TorusGeometry(.078,.013,8,20),M(0xf6f2ea,{roughness:.2}),0,hipY+.61,.02,root);pr.rotation.x=Math.PI/2-.3;pr.scale.y=.75;}
 if(o.collarTab){cyl(.066,.066,.035,M(0x111111),0,hipY+.66,0,root,16);box(.03,.028,.008,M(0xffffff),0,hipY+.66,.066,root);}
 if(o.lanyard){const l=mesh(new THREE.TorusGeometry(.1,.006,6,18,Math.PI),M(0x2e6fd6),0,hipY+.53,fz(.2)-.01,root);l.rotation.z=Math.PI;box(.06,.08,.006,M(0xf4f4f4),0,hipY+.42,fz(.1)+.005,root);}
 if(o.badge)box(.04,.045,.008,M(0xd4a62a,{metalness:1,roughness:.3}),.09,hipY+.48,fz(.15),root);
 // spine, neck and ankles: the chest bends over the hips, the head sits on a neck, the feet flex. Everything on the
 // upper body moves to the chest (or the neck), shoes move to the ankles. Built at rest, so nothing visibly moves.
 const chest=new THREE.Group(),neck=new THREE.Group();chest.position.y=hipY+.18;root.add(chest);neck.position.y=.44;chest.add(neck);root.updateMatrixWorld(true);
 for(const x of [...root.children])if(x!==chest&&x.isMesh&&x.position.y>hipY+.24)chest.attach(x);
 for(const ar of arms)chest.attach(ar.sh);neck.attach(head);
 for(const l of legs){const ft=new THREE.Group();ft.position.y=-.37;l.knee.add(ft);l.knee.updateMatrixWorld(true);for(const x of [...l.knee.children])if(x!==ft&&x.isMesh&&x.position.y<-.34)ft.attach(x);l.foot=ft;}
 g.scale.setScalar((o.scale||1)*B.ht);
 g.traverse(x=>{if(x.isMesh){x.castShadow=true;x.userData.proc=true;}});
 humanMerge(g);scene.add(g);const h={g,root,chest,neck,legs,arms,head,ph:Math.random()*6,slipK:0};
 if(F)figAttach(h,o,{hipY,bT,bA,bL,zs,TP,tr,waistR,shoulderX,B,hipX:.1*Math.max(1,bT*.95),shoeType,faceCell:FIG.faceCells[o.mood||'grump'][Math.floor(hs*997)%2]});
 return h;
}
function animHuman(h,dt,mode,spd,t){humanUndo(h);animHumanBase(h,dt,mode,spd,t);humanLife(h,dt,mode,spd,t);}
function animHumanBase(h,dt,mode,spd,t){
 const a=clamp(spd/1.5,0,1.7);h.ph+=dt*(spd*4.4);
 const L=h.legs,A=h.arms;h.root.rotation.x=0;h.root.rotation.z=0;h.cheerT=Math.max(0,(h.cheerT||0)-dt);
 if(mode==='slip'){const k=h.slipK||0;h.root.rotation.x=-1.45*k;h.root.position.y=.14*k;L[0].hip.rotation.x=L[1].hip.rotation.x=-.6*k;L[0].knee.rotation.x=L[1].knee.rotation.x=.3*k;for(const ar of A){ar.sh.rotation.set(-2.6*k,0,0);ar.el.rotation.x=-.2;}return;}
 if(mode==='sit'||mode==='sitwatch'){h.root.position.y=-.43;for(const l of L){l.hip.rotation.x=-1.5;l.knee.rotation.x=1.45;}for(const ar of A){ar.sh.rotation.set(-.45,0,0);ar.el.rotation.x=-.9;}return;}
 const s=Math.sin(h.ph);h.root.position.y=Math.abs(Math.cos(h.ph))*.035*a+(h.hop||0);
 L[0].hip.rotation.x=s*.55*a;L[1].hip.rotation.x=-s*.55*a;L[0].knee.rotation.x=Math.max(0,-s)*.9*a+.04;L[1].knee.rotation.x=Math.max(0,s)*.9*a+.04;
 A[0].sh.rotation.set(-s*.5*a,0,.06);A[1].sh.rotation.set(s*.5*a,0,-.06);A[0].el.rotation.x=-.25-.35*a;A[1].el.rotation.x=-.25-.35*a;
 if(mode==='idle'){const b=Math.sin(t*1.3+h.ph)*.03;A[0].sh.rotation.x=b;A[1].sh.rotation.x=-b;}
 if(mode==='shoo'){A[0].sh.rotation.set(-2.5+Math.sin(t*14)*.45,0,-.25);A[1].sh.rotation.set(-2.5+Math.cos(t*14)*.45,0,.25);A[0].el.rotation.x=-.3;A[1].el.rotation.x=-.3;}
 if(mode==='film'||mode==='point'){A[1].sh.rotation.set(-1.45,0,.05);A[1].el.rotation.x=mode==='film'?-.35:0;}
 if(mode==='binoc'){A[0].sh.rotation.set(-1.75,0,.45);A[1].sh.rotation.set(-1.75,0,-.45);A[0].el.rotation.x=-1.5;A[1].el.rotation.x=-1.5;}
 if(mode==='sing'){A[1].sh.rotation.set(-1.2,0,.25);A[1].el.rotation.x=-1.75;A[0].sh.rotation.set(-1.6-Math.sin(t*3)*.9,0,-.4);h.root.position.y=Math.abs(Math.sin(t*4.2))*.05;}
 if(mode==='selfie'){A[1].sh.rotation.set(-2.5,0,-.35);A[1].el.rotation.x=-.4;}
 if(mode==='watch'){h.root.rotation.z=Math.sin(t*2+h.ph)*.05;if((h.cheerT||0)>0){A[0].sh.rotation.set(-2.9,0,-.2);A[1].sh.rotation.set(-2.9,0,.2);}}
 if(mode==='carry'){A[0].sh.rotation.x=-.9;A[1].sh.rotation.x=-.9;A[0].el.rotation.x=-.5;A[1].el.rotation.x=-.5;}
 if(mode==='reach'){A[1].sh.rotation.set(-2.2,0,0);A[1].el.rotation.x=-.2;}
}

/* ---------- NPCs ---------- */
const LINES={
 ed:{first:['Oh. Hello there, little guy.','Hey buddy. No. This is mine.'],honk:['Easy, easy.','Why are you yelling at me?',"I'm just trying to eat."],annoyed:['Shoo. Go on.',"I'm not sharing.",'Go bother the ducks.'],stolen:["HEY! That's my LUNCH!",'Did a goose just— MY SANDWICH!','Not the turkey club!'],caught:['Got it. Gross. Still eating it.','Ha! Nice try, bird.'],giveup:['…it was a really good sandwich.','Fine. FINE. Enjoy it.'],again:['Oh no. It’s you.','Not again. Not today.'],peck:['OW! It bit me!',"That's assault! …is it? On a goose?"],back:['Okay. Backup sandwich.'],lost:["Where'd it go?"]},
 gary:{first:['Excuse me. Excuse me!',"Not now, bird. I've got a nine o'clock."],block:['MOVE. I am LATE.','Are you serious right now?','Out of my way, you feathered—'],honk:["Don't you honk at me.","I'm on a call!",'Yes, Dan, that was a goose.'],stolen:["MY HAT! That's a forty-dollar hat!",'Come back here with my hat!'],caught:['Ha! Mine. Get your own hat.'],giveup:["I don't have time for this.","I'm expensing that hat."],again:['You again?!','Every. Single. Day.'],annoyed:["I will call someone. I don't know who. But I'll call them."],peck:['AH! My good slacks!'],lost:['Where did it GO?']},
 doris:{first:["Oh! Aren't you a pretty goose!",'Well hello, sweetheart!'],honk:["My goodness, you're loud.",'Shh, shh. The neighbors.'],annoyed:['Not my hydrangeas!','Now you listen here, mister.'],stolen:['That’s Gerald! Put Gerald DOWN!',"My flamingo! I've had her since 1987!",'You bring that back this instant!'],caught:['There. Back where you belong.'],giveup:["My knees can't do this anymore."],again:["Oh, it's YOU.",'Harold! HAROLD! The goose is back!'],peck:['Ow! You little hooligan!'],lost:['Now where did that bird go…']},
 priya:{first:['Biscuit, leave it. LEAVE IT.'],honk:["Please don't do that, she'll lose her mind."],annoyed:['Can you not?','Seriously, buddy.'],dog:['BISCUIT! NO! COME BACK!','Biscuit, heel! HEEL!','She has never done this before!'],again:['Oh great. The goose.'],peck:['Hey!']},
 marcus:{first:["Sir. You can't be in here.","Ma'am? Sir? Goose. You can't be in here."],escort:["Let's go. Out.",'Store policy: no geese.','Walk with me.','And stay out.'],honk:["I'm going to need you to lower your voice."],annoyed:["Don't make me radio this in.","I didn't train for this."],again:['Not you again.','Unit two, the goose is back.'],peck:["That's assaulting an officer. A security officer. Still counts."],hiss:['Do not hiss at me.']},
 linda:{first:["Hi! We don't… sell geese?"],stolen:['I JUST stocked that!',"That's not paid for!",'Marcus! MARCUS!'],honk:['Customers in aisle— oh. Goose in aisle two.'],annoyed:['I make fourteen dollars an hour.'],caught:['Back on the shelf you go.'],giveup:["I'll just write it off as shrink."],again:["It's back. It's BACK."],peck:['Ow!'],lost:["I'm not chasing it into the parking lot."]},
 tyler:{first:['Yo. YO. Goose.'],film:['Bro is NOT stopping','Chat, are you seeing this?','Goose content goes crazy','This is going on the main account.'],honk:['LMAO','Do it again, do it again!'],annoyed:['Okay, that was actually loud.'],peck:['Bro bit me. Clip that.'],again:["It's the goose! The famous one!"]},
 dale:{spawn:['Dispatch, I have eyes on the goose.','Westhaven Animal Control. Nobody panic.'],chase:['Come here, buddy. Nice and easy.',"Don't make this weird."],caught:['Gotcha! Okay. Back to the pond with you.'],lost:["Dispatch, I've lost visual on the goose.","It's in the water. I'm not going in the water."],leave:["Alright. It's calmed down. I'm heading out."],peck:['Ow. Okay. Fair.']},
};
Object.assign(LINES,{
 gary:{first:['YOU. 2019. The burrito. I remember.','Sighting. Logging it.'],block:['Move. This is a patrol route.','I have you on camera. Fourteen cameras.'],honk:['Noted. Noted and LOGGED.',"That's going in the spreadsheet."],stolen:["MY CAP! That's evidence!",'Not again. NOT AGAIN.','My BURRITO. It is 2019 all over again.'],caught:['Recovered. Logging the recovery.'],giveup:["I'll get you on camera. You'll see."],again:["Sighting number… I've lost count.","It's back. Of course it's back."],annoyed:["I'm calling Linda.",'This is exactly what happened in 2019.'],peck:['It BIT me! Logging it!'],lost:['Where did it GO? Camera three, talk to me.']},
 barbara:{first:['Excuse me. Is this goose registered with the HOA?','That is not an approved lawn animal.'],honk:['That is a noise violation. Section 9.','I have a binder for this.'],annoyed:['I am writing this down.','Acceptable Decorative Lawn Animal Standards, page 31. You are not on it.'],stolen:['That is HOA property!','My BINDER!'],caught:['This is going in the newsletter.'],giveup:['There will be a meeting about this.'],again:['YOU. I have a file on you. A thick one.']},
 todd:{first:['Whoa. WHOA. Look at that stage presence.'],honk:["THAT'S a voice! Ever done karaoke?","I'm the entertainment director of Westhaven. Let's talk."],annoyed:["You're stealing my audience, bird."],stolen:['THE MIC! The show must go on! GIVE IT!',"That's my hot sauce! Small batch!"],caught:["And we're BACK, Westhaven!"],giveup:['…fine. Acoustic set.'],again:['My duo partner returns!'],peck:['Ow! Watch the vocal arm!'],recruit:['Picture it. Goose and T-Bone. Tuesdays.','1998, baby. I was ON the TV.','You honk, I wail. Let’s go.'],duet:["WE'RE A DUO NOW!",'THE CROWD LOVES YOU! …THE CROWD LOVES US!','HIT IT, GOOSE!']},
 hank:{first:["Well, hey there. Don't touch anything."],honk:['Easy, pal. Customers in the yard.'],stolen:["Hey! Hey! That's merchandise!",'Not the wrench. Anything but the wrench.',"That's a REAL tool. No plastic handle. Put it down."],caught:['Back on the rack. Thank you.'],giveup:['Put it on my tab, I guess.'],again:['You again. I like you. Stop touching things.'],annoyed:['Cordless leaf blowers and geese. The two great evils.'],peck:['Ow. Fair enough.']},
 tyler:{first:['OMG. Okay. Hi besties, look at this GOOSE.'],film:['Okay okay okay, this is content.','My problematic little brand ambassador!',"Like and subscribe, he's ruining my life!",'This is SO on brand.'],honk:['Do that again for the algorithm!'],annoyed:["You're ruining the lighting."],peck:["He bit me. That's engagement."],again:["He's back! Hi baby!"],stolen:['MY PHONE!'],live:["🔴 We're LIVE, besties!",'Animal control is HERE. Chat, chat, CHAT!']},
 frank:{first:['…'],honk:['Mm.'],again:['There he goes again.'],peck:['Fair.'],stolen:['Keep it.'],annoyed:['Mm-hm.']},
 bixby:{first:['Is that… is that the anomaly?'],honk:["Have you tried— no. You're a bird."],annoyed:['You are a data integrity issue.'],stolen:['MY LAPTOP! It has the goose database on it!'],caught:['Okay. Saving. Saving. Saved.'],giveup:["I'll restore from backup."],again:['Sighting confirmed. Not a glitch. NOT a glitch.'],peck:['Ow! Filing a ticket.']},
 doris:{first:['Oh, Earl, look! A goose!',"Well, aren't you handsome."],honk:['Young man, we use our INSIDE voice.'],annoyed:["That's a stern talking-to, mister. Consider yourself talked-to."],stolen:["That's Gerald! Put Gerald DOWN!","My flamingo! I've had her since 1987!"],caught:['There. Back where you belong.'],giveup:['My knees, Earl. My KNEES.'],again:["Earl, it's the goose. EARL."],peck:['Ow! Hooligan!']},
 earl:{first:['Huh. Goose.'],honk:['Five bucks says Gary hears that.'],annoyed:["Now that's just rude."],stolen:['MY CONDUCTOR HAT!',"That hat's been to Pennsylvania!"],caught:['All aboard. Hat’s back.'],giveup:['Fifteen years of trains and now this.'],again:["Marlene. It's him."],peck:['Ow!'],rails:['FIFTEEN YEARS, MARLENE!','MY TRAIN!','It was SO close this time!']},
 patrick:{first:['Ah. The feathered test of patience.'],honk:['Bless you. I think.'],annoyed:['I forgive you. Slowly.'],stolen:['That is where I draw the line.','Not the communion bread. NOT the communion bread.'],caught:['Thank you. Go in peace. Go far.'],giveup:['The Lord works in mysterious ways. So do geese.'],again:['We meet again, my feathered test.'],peck:['Ow. Forgiven. Mostly.'],bell:['That bell is for Sundays.','Please stop ringing the bell.']},
 dale:{spawn:['Chad Reynolds, Animal Control. Seventeen years. Never lost one.',"Linda called. Let's do this by the flowchart."],chase:["Easy, buddy. I've got a laminated flowchart for this.",'Step one: stay calm. Step two: …hold on.','I took a seminar on this. TWO seminars.'],caught:['Gotcha! Textbook. Back to the pond with you.'],lost:['Kevin. Pull up the cameras.','It’s in the water. The seminar did NOT cover water.'],leave:['Situation contained. Logging this as a win.'],peck:['Ow. Noted for the report.']}});
LINES.linda.first=["Hi! We don't… sell geese?"];
const SING=['♪ WESTHAVEN NIIIIGHTS ♪','♪ THIS TOWN IS MY STAAAGE ♪','♪ NINETEEN NINETY-EIGHT, BABYYY ♪','♪ HOT SAUCE AND HEARTBREAK ♪','♪ I WAS ON THE TV ONCEEE ♪'];
const FRANKSEE=['There he goes again.','Called it.',"That's the one.","He's got a plan. He's always got a plan."];
const PRM=['shawshank','timeserved','ganged','standup'];
const HINTS={shawshank:'Every wall has a weakness. Ask Moses.',timeserved:'Keep your head down. Sleep in your bunk.',ganged:'Pick a gang. Do the favor.',standup:'Tank will come for you in the yard. Honk.',fivealarm:'Tiki torches at Murphy’s. Grills tip over. Do not tell anyone I told you.',codethree:'They always leave the engine running.',mostwanted:'Steal cars. Start fires. They will send everyone. Then hide in the pond.',gtg:'Chad leaves his keys in the truck. Every time.',joyride:'Block the road. Wait for a car to stop. Then take it.',airmail:'Throw it. Press X. Aim for the people who deserve it.',fetch:'Biscuit loves a frisbee. Priya does not.',sandwich:"Ed's sandwich. Bench by the pond. He chases, but not for long.",honk:'Five people. Two minutes. Loud and close.',home:'Marlene counts her gnomes every morning. Every morning.',grocery:'The market door opens for anybody. Even you.',traffic:'Stand in the road. Let them come to you.',dog:'Biscuit. Get her going, then get in the water.',hat:"Gary's cap. He's tall. You're not. Jump.",legend:'Get famous. Then disappear.',pressure:"Tires. Parked cars don't run away.",timber:'Dennis leaves that chainsaw on the sawhorse. Every day. Every single day.',alarm:"Trees fall. Cars sit under trees. That's physics.",megaphone:"Linda's megaphone. HOA table. Wait for a crowd.",slip:'Bananas at the market. Sidewalks are busy.',geyser:'Wrench at the hardware yard. Hydrants are red.',paint:'Paint cans at the hardware yard. Knock one over.',mail:'Rosa carries the bag. Rosa also gets distracted.',gang:"Turtle by the pond. Raccoon behind the market. Duck's in the water.",mistaken:"Bring the duck when Chad comes. Chad can't tell the difference.",order:'HOA meeting at noon. Linda hates interruptions.',duet:'T-Bone sings at ten and at six. He needs a partner.',rails:"Earl's train. Front yard. Stand on the track.",conductor:"Earl's conductor hat. It's on his head. He sits a lot.",grid:"Kevin's cameras. Jump and peck.",burrito:"Gary's burrito. His porch. Stay out of his binoculars and his cameras.",bell:'The church bell. Peck the rope.',line:'Communion bread. Father Patrick will chase you for that one. Only that one.',viral:'Britt films everything. Give her something to film.'};
const GEN={first:['Huh. A goose.'],honk:['Hey!','Jeez!'],annoyed:['Go away!','Shoo!'],stolen:['HEY! Give that back!'],caught:['Got it!'],giveup:['Forget it.'],again:['That goose again!'],peck:['OW!'],lost:["Where'd it go?"],block:['Excuse me!','Move, bird!'],
 flat:['Are you KIDDING me?','Did a goose just pop my tire?!','That was a brand-new tire!'],soaked:['AHH! COLD!','My good shirt!','Who opened the hydrant?!'],slip:['WHOA—','Why is there a BANANA—','AAAH!'],
 chainsaw:['IS THAT GOOSE HOLDING A CHAINSAW?','Nope. Nope. Nope.','Somebody call SOMEBODY!'],tree:['TIMBER?!','Was that a TREE?!'],mega:['AAH!','MY EARS!','Where did it get a MEGAPHONE?'],alarm:['MY CAR!','Oh, come ON!'],
 hit:['OOF!','MY HIP!',"I'm okay! I'm— no.",'HIT BY A GOOSE. IN A CAR.'],fire:['FIRE! FIRE!','Is something burning?!','Call the fire department!'],dive:['WHOA!','IS THAT A GOOSE DRIVING?!','AAAH!','Use your BLINKER!'],roof:['Is that goose on the ROOF?','How did it get UP there?','Get down from there!','Somebody call the fire department. Or don’t.'],bonk:['OW! Who threw that?!','Did a GOOSE just throw that?!','HEY! My HEAD!','Was that a— OW!'],bell:['Is it Sunday?',"Who's ringing the church bell?",'…the goose?'],mullet:['…is that a mullet?','Business in the front…','Okay, I respect it.'],mistake:["It's the goose! …wait, that's a duck.","Is that the goose's brother?",'THE GOOSE! …no. Duck. Sorry, duck.'],wings:['Whoa! Big bird!','Okay! Okay! Backing up!'],rocco:['A RACCOON?!','Hey! That was mine!']};
Object.assign(LINES,{
 hank:{first:['Hey there, little buddy.'],stolen:["HEY! That's company property!",'Put the chainsaw DOWN. Put it DOWN.',"That's my wrench!"],caught:['Mine. Thank you.'],giveup:["I'm not paid enough for this."],again:['Not you again. Lock up the tools!'],honk:['Yeah, yeah. I hear ya.']},
 rosa:{first:['Oh! Hi, honey.'],stolen:['THE MAIL! That is a FEDERAL offense!','Give me back the mail!'],caught:['Neither rain, nor snow, nor GOOSE.'],giveup:['I will be filling out a form about this.'],again:['Not today, goose.'],honk:["Ma'am, I'm working."]},
 kevin:{first:['Morning!'],block:['Dude! On your left!','Bro, I am on PACE.'],honk:['Whoa!'],again:['The goose again? New route tomorrow.'],stolen:['My water bottle!'],giveup:['Whatever, I have another one.']},
 barbara:{first:['Excuse me. Is this goose registered with the HOA?'],honk:['That is a noise violation.'],annoyed:['I am writing this down.','That is a citation.'],stolen:['That is HOA property!','My MEGAPHONE!'],caught:['This is going in the newsletter.'],giveup:['There will be a meeting about this.'],again:['YOU. I have a file on you.']},
 mia:{first:['Mommy! A goosey!'],honk:['Hehe! Do it again!'],stolen:["HEY! That's MY BALL!",'My ice cream!'],caught:['Got it! Bad goose!'],giveup:['Mooom!'],again:['Goosey!'],peck:['Ow!']},
 dan:{first:['Sir. Sir. Goose.'],honk:['Easy there, partner.'],annoyed:['Move along now.',"Don't make me write you a ticket."],again:['We meet again, goose.'],stolen:['That is evidence! I mean, coffee!'],caught:['Thank you. Move along.'],giveup:['I need more coffee for this.'],peck:['Assaulting an officer! …with a beak.']}});
const WARN=["It's THE goose!",'Everybody hide your sandwiches!',"That's the goose from the video!",'Lock your doors, it’s the goose!'];
const NPCS=[];
function addNPC(id,name,role,look,route,o={}){const h=makeHuman(look);const p=route[0];const n=Object.assign({id,name,role,h,pos:V(p[0],0,p[1]),rot:o.rot||0,route,ri:0,waitT:p[2]||0,state:'route',stateT:0,speed:o.speed||1.35,run:o.run||3.9,tol:o.tol||5,annoy:0,met:0,enc:0,sayCD:0,bubbleT:0,lines:LINES[id],carry:null,mode:'idle',spd:0,blockT:0,noticeCD:0,seeCD:0,lostT:0,fetchCD:0,chaseT:0,target:null,h2:1.85,sit:!!o.sit,sitRot:o.sitRot},o);
 n.h.g.position.copy(n.pos);NPCS.push(n);return n;}
const HOMES={bixby:[-38.5,-36.4],whit:[-22.5,-36.4],linda:[-6.5,-36.4],frank:[9.5,-36.4],gary:[25.5,-36.4],todd:[-41.5,36.4],britt:[-25.5,36.4]};
const goHome=(d)=>[[d[0],d[1]<0?-30.6:30.6,0],[d[0],d[1],0,0,'in']];
const goOff=(x,z,via)=>[...(via||[]),[x,z,0,0,'in']];
const chair=i=>[[CHAIRS[i][0],CHAIRS[i][1],1e9,Math.PI,'sit',0]];
const AUD=[[-10.2,33.2],[-8.8,32.8],[-7.2,32.8],[-5.8,33.2]];const aud=(i,f='watch')=>[[AUD[i][0],AUD[i][1],1e9,0,f]];
const camGround=CAMDATA.map(c=>[c[1]+Math.sin(c[4])*.7,c[3]+Math.cos(c[4])*.7,3,c[4]+Math.PI]);
function addCast(id,name,role,look,sched,routes,o={}){const first=routes[sched.find(s=>!routes[s[1]].some(w=>w[4]==='in'))?.[1]||sched[0][1]];const n=addNPC(id,name,role,look,first,o);n.sched=sched;n.routes=routes;return n;}
// --- the notable residents ---
const GARY=addCast('gary','Gary','watch',{ht:1,bT:1.14,belly:.55,belt:0x8a8a8a,skin:0xe9b892,shirt:0x7c8288,short:true,pants:0xb5a27a,shorts:true,socks:0xf6f6f6,shoes:0x161616,hair:0x5a3a22,cap:0x1a1a1a,capLogo:true,glasses:0x111111,mustache:0x5a3a22,vest:0xd9f21f,vestStripes:true},
 [[7,'patrol'],[11,'meet'],[13.5,'patrol'],[21,'home']],{patrol:[[25.5,-30.6,0],[34,-30.6,5,0,'look'],[40.5,-30.6,0],[40.5,-14,5,-Math.PI/2,'look'],[40.5,-30.6,0],[12,-30.6,5,0,'look'],[-10,-30.6,5,0,'look'],[-30,-30.6,5,0,'look'],[25.5,-30.6,0]],meet:chair(0),home:goHome(HOMES.gary)},{speed:1.35,run:4,tol:3,afterMeet:'patrol'});
const BARBARA=addCast('barbara','Linda','hoa',{ht:.92,bT:.96,belly:.15,shoeType:'dress',hairStyle:'bob',skin:0xf2d0b5,shirt:0xf4f1ea,jacket:0xf0a0b8,pants:0xcbb998,shoes:0xf4f4f4,hair:0xe3c77a,glasses:0x5a1a2a,pearls:true},
 [[7,'rounds'],[11.25,'table'],[13.5,'rounds'],[17.5,'table'],[19.5,'rounds'],[21,'home']],{rounds:[[-4.6,-13,8],[-4.6,-20.5,0],[-25,-20.5,4],[-4.6,-20.5,0],[20,-20.5,4],[-4.6,-20.5,0]],table:[[-4,-12.9,1e9,0]],home:[[-4.6,-20.5,0],[-6.5,-30.6,0],[-6.5,-36.4,0,0,'in']]},{speed:1.2,run:3.2,tol:4,afterMeet:'rounds'});
const TODD=addCast('todd','T-Bone','celebrity',{bT:1.22,sh:1.12,belly:.45,bA:1.38,bL:1.12,shoeType:'boot',buff:true,bigBuckle:true,skin:0xe2a77e,shirtMap:tankTex(),tank:true,pants:0x3e5f9a,shoes:0x5a3a22,hair:0x6b3f1f,hairStyle:'mullet',sunglasses:true,mustache:0x5a3418,belt:0xd4a62a,scale:1.06},
 [[8.5,'garage'],[9.4,'set'],[11.1,'meet'],[13.5,'recruit'],[17.3,'set'],[21.5,'home']],{garage:[[-36.4,34.6,1e9,Math.PI]],set:[[STAGE.x,STAGE.z,1e9,Math.PI,'sing']],meet:chair(3),recruit:[[-20,30.6,6],[0,30.6,4],[10,21,5],[-10,21,6],[-30,21,4]],home:goHome(HOMES.todd)},{speed:1.3,run:3.8,tol:7,afterMeet:'recruit'});
const HANK=addCast('hank','Dennis','hardware',{bT:1.16,belly:.75,bA:1.15,bL:1.08,shoeType:'boot',cuffs:0x4f73a8,belt:0x9a9a9a,skin:0xe6b08e,shirtMap:plaidTex('#a3241e','#5a0f0c','#1a1a1a'),pants:0x2f4f7f,shoes:0x5a3a22,hair:0xe8e8e8,hairStyle:'bald',mustache:0xe8e8e8,suspenders:0x1e1e1e,scale:1.03},
 [[7,'yard'],[19,'karaoke'],[21,'home']],{yard:[[162,85.4,6],[166,89,6],[165.4,83.2,8,-Math.PI/2],[158,83,5],[163,91,6]],karaoke:aud(3),home:[[160,83,0],[165.5,83,0,0,'in']]},{speed:1.15,run:3.4,tol:6});
const TYLER=addCast('tyler','Britt','teen',{ht:.97,bT:.84,belly:0,bA:.82,bL:.84,mood:'smile',skin:0xf0c4a0,shirt:0xc9a0e8,crop:true,short:true,pants:0x7aa0d0,shorts:true,shoes:0xf6f6f6,hair:0xf0d58a,hairStyle:'long',headShades:true},
 [[8,'content'],[17.3,'karaoke'],[22,'home']],{content:[[14.5,12.6,10,0,'selfie'],[20,6,6],[10,-14,8,2,'selfie'],[0,12,8,3,'selfie'],[-12,-14,6,1,'selfie']],karaoke:aud(2,'selfie'),home:goHome(HOMES.britt)},{speed:1.2,run:3.6,tol:9});
const FRANK=addCast('frank','Frank','janitor',{ht:.98,bT:1.02,belly:.25,belt:0x9a9a9a,skin:0xe8b996,shirt:0x9a9a88,jacket:0x2f5fa8,pants:0x5a3e2a,hair:0xf2f2f2,mustache:0xf2f2f2},
 [[7,'bench'],[19,'home']],{bench:[[0,-21,1e9,0,'sit',0]],home:goHome(HOMES.frank)},{speed:1,run:2,tol:999});
const BIXBY=addCast('bixby','Kevin','it',{ht:1.06,bT:.84,belly:0,bA:.8,bL:.84,mood:'neutral',slim:true,belt:0x9a9a9a,skin:0xf0c9a8,shirt:0x8fb8e0,short:true,pants:0x6b4a2b,hair:0x3a2a1e,glasses:0x1a1a1a,lanyard:true},
 [[8,'commute'],[10,'rounds'],[11,'work'],[15,'rounds'],[16,'work'],[17.3,'karaoke'],[21,'home']],{commute:[[-38.5,-30.6,0],[40.5,-30.6,0],[146,-30.6,0],[154.6,37,0],[155.6,37,0,0,'in']],rounds:[...camGround,[154.6,37,0],[155.6,37,0,0,'in']],work:[[153.6,37,0],[155.6,37,0,0,'in']],karaoke:aud(1),home:goHome(HOMES.bixby)},{speed:1.25,run:3.3,tol:6});
const DORIS=addCast('doris','Marlene','neighbor',{ht:.88,bT:1.06,belly:.35,skin:0xf2d0b5,shirtMap:floralTex(),pants:0x7d5bb5,shoes:0xf4f4f4,hair:0xc8c8c8,hairStyle:'curly',glasses:0x111111},
 [[8,'porch'],[11,'meet'],[13.5,'porch'],[21,'home']],{porch:[[-23.6,-36.65,1e9,0,'sit',.27]],meet:chair(1),home:[[-22.5,-36.4,0,0,'in']]},{speed:1,run:2.4,tol:7,afterMeet:'porch'});
const EARL=addCast('earl','Earl','neighbor',{ht:.96,bT:1.06,belly:.5,shoeType:'boot',belt:0x9a9a9a,skin:0xe8b996,shirtMap:plaidTex('#3f6fa8','#d9822b','#1d2b44'),pants:0x6b4a2b,shoes:0x3a2a1e,hair:0xbdbdbd,cap:0x2a2f3a,mustache:0xbdbdbd,suspenders:0x2a2a2a},
 [[8,'porch'],[11,'meet'],[13.5,'porch'],[21,'home']],{porch:[[-21.3,-36.65,1e9,0,'sit',.27]],meet:chair(2),home:[[-22.5,-36.4,0,0,'in']]},{speed:1,run:2.6,tol:6,afterMeet:'porch'});
const PATRICK=addCast('patrick','Father Patrick','priest',{ht:1.01,bT:.98,belly:.1,mood:'neutral',skin:0xe9b892,shirt:0x161616,pants:0x161616,shoes:0x0d0d0d,hair:0x2a1d14,collarTab:true},
 [[7,'church'],[10.6,'meet'],[13.5,'church'],[21,'home']],{church:[[-156.2,26.7,6,-Math.PI/2],[-155,23.1,5],[-155.5,31,6],[-162,33.5,6],[-156.2,26.7,4,Math.PI/2]],meet:chair(4),home:[[-156.4,26.5,0],[CHURCH.door[0],CHURCH.door[1],0,0,'in']]},{speed:1.15,run:3.5,tol:99,afterMeet:'church'});
const DALE=addNPC('dale','Chad','animal',{ht:1.05,bT:1.16,sh:1.1,belly:.2,bA:1.18,bL:1.08,shoeType:'boot',belt:0x9a9a9a,skin:0xe2b08a,shirt:0xc8b48a,short:true,pants:0x4b5236,cap:0xa08a5c,badge:true},[[70,-28,0]],{speed:1.5,run:4.5,active:false,tol:99});
DALE.h.g.visible=false;
// --- everyone else in town ---
const ED=addCast('ed','Ed','bench',{skin:0xe0b18f,shirt:0xa63a2e,sleeve:0xa63a2e,pants:0x34506e,hair:0x6b4a2f,beard:true},[[7,'bench'],[19,'home']],{bench:[[9.4,-18.7,1e9,0,'sit',0]],home:goOff(62,-40,[[30.5,-3,0]])},{tol:4});
const PRIYA=addCast('priya','Priya','dogwalker',{skin:0xb57d55,shirt:0x1f7a7a,pants:0x1e1e22,hair:0x1a1410,pony:true},[[7,'walk'],[20,'home']],{walk:[[-30.5,-20.5,0],[0,-20.5,4],[30.5,-20.5,0],[30.5,20.5,0],[0,20.5,3],[-30.5,20.5,0]],home:goOff(-62,30,[[-30.5,20.5,0]])},{speed:1.3,run:4.2,tol:5});
const MARCUS=addCast('marcus','Marcus','guard',{skin:0x7a4e33,shirt:0x1c2530,pants:0x1c2530,cap:0x1c2530,vest:0xd4e021},[[7,'work'],[21,'home']],{work:[[15,34.6,5],[19,35.6,0],[19,39.5,6],[19,35.6,0],[23,34.6,5]],home:[[19,36,0],[19,44,0,0,'in']]},{speed:1.3,run:3.4,tol:4});
const LINDA=addCast('linda','Deb','grocer',{skin:0xe8b996,shirt:0xf2f2f2,pants:0x2b2b2b,hair:0x5a3418,bun:true,apron:0x2f6b49},[[7,'work'],[21,'home']],{work:[[12.5,40.6,4],[19,40.6,0],[19,44.6,0],[25,44.6,5],[19,44.6,0],[13,44.6,5],[19,44.6,0],[19,40.6,0]],home:[[19,44.6,0],[28.5,49.5,0,0,'in']]},{speed:1.2,run:3.6,tol:5});
const ROSA=addCast('rosa','Rosa','mail',{skin:0xb57d55,shirt:0x6d8fb3,pants:0x1f2f4f,cap:0x1f2f4f,hair:0x1a1410,pony:true},[[8,'mail'],[17,'home']],{mail:[[-40.5,-30.5,0],[-35.7,-30.5,2],[-19.7,-30.5,2],[-3.7,-30.5,2],[12.3,-30.5,2],[28.3,-30.5,2],[40.5,-30.5,0],[40.5,30.5,0],[-28.3,30.5,2],[-40.5,30.5,0]],home:goOff(70,-28,[[40.5,-30.5,0]])},{speed:1.4,run:3.8,tol:5});
const KEVIN=addCast('kevin','Brad','jogger',{skin:0xf0c9a8,shirt:0x24c28a,pants:0x222222,hair:0xc9a040,shoes:0xff4a4a,short:true},[[6,'jog'],[10,'home'],[17,'jog'],[19.25,'karaoke'],[21,'home']],{jog:[[40.5,-30.5,0],[40.5,30.5,0],[-40.5,30.5,0],[-40.5,-30.5,0]],karaoke:aud(0),home:goOff(70,30,[[40.5,30.5,0]])},{speed:3.3,run:4.6,tol:6});
const MIA=addCast('mia','Mia','kid',{mood:'smile',skin:0xe8b996,shirt:0xffb6c8,pants:0x5b7bd6,hair:0x5a3418,pony:true,scale:.62},[[9,'play'],[18,'home']],{play:[[2.5,-9,6],[5,-6,5],[-1,-7,6]],home:goOff(-62,32,[[-30.5,20.5,0]])},{speed:1.2,run:3.2,tol:12,h2:1.2});
const DAN=addNPC('dan','Officer Dan','police',{skin:0x8a5a3c,shirt:0x1d2b4a,pants:0x1d2b4a,cap:0x1d2b4a,shoes:0x111111,badge:true},[[42.6,-14,10],[42.6,10,10]],{speed:1.1,run:3.1,tol:6,voice:115});
// --- the rest of greater Westhaven ---
const TOWNIES=[
 ['jojo','Jo','jogger',{skin:0x8a5a3c,shirt:0xff6b6b,short:true,pants:0x222222,shorts:true,hair:0x1a1410,pony:true,shoes:0xf6f6f6},[[-145,-115.5,0],[145,-115.5,0],[145,115.5,0],[-145,115.5,0]],{speed:3.2,run:4.6,vkey:'grunt_f',vidx:2,vrate:1.1,voice:225}],
 ['margo','Margo','shopper',{skin:0xf2d0b5,shirt:0x9b59b6,pants:0x2b2b2b,hair:0xb5651d,hairStyle:'curly'},[[44,-30.3,4],[60,-30.3,6],[78,-30.3,5],[86,-30.3,0]],{vkey:'grunt_f',vidx:3,voice:230}],
 ['otis','Otis','shopper',{skin:0x6b4226,shirt:0x2e86c1,pants:0x5a4a3a,hair:0x111111,hairStyle:'bald',beard:true},[[84,-30.3,8],[48,-30.3,6]],{speed:1.1,vkey:'grunt_m',vidx:2,vrate:.85}],
 ['reyes','Officer Reyes','police',{skin:0xc68b59,shirt:0x1d2b4a,pants:0x1d2b4a,cap:0x1d2b4a,shoes:0x111111,badge:true},[[98,-28.8,8],[118,-28.8,8]],{speed:1.1,run:3.4,tol:6,vkey:'sheriff',vidx:0,voice:120}],
 ['sal','Sal','firefighter',{skin:0xe9b892,shirt:0xc9a33a,pants:0xc9a33a,cap:0xc0201e,shoes:0x111111},[[126,-29,6],[142,-29,6]],{speed:1,vkey:'grunt_m',vidx:5,vrate:.9}],
 ['dottie','Dottie','attendant',{skin:0xe8b996,shirt:0xc0201e,pants:0x2b2b2b,cap:0xc0201e,hair:0xe3c77a,pony:true},[[103,-92,6],[117,-92,6],[130,-96,0]],{vkey:'grunt_f',vidx:0,voice:235}],
 ['joe','Farmer Joe','farmer',{skin:0xe2a77e,shirtMap:plaidTex('#3f6fa8','#d9822b','#1d2b44'),pants:0x3e5f9a,suspenders:0x2a2a2a,cap:0xd9c27a,mustache:0x8a6a4a,shoes:0x5a3a22},[[-98,46,6],[-98,70,4],[-72,76,4],[-90,44,6]],{speed:1,vkey:'grunt_m',vidx:4,vrate:.8}],
 ['ms_k','Ms. Kowalski','teacher',{skin:0xf2d0b5,shirt:0x2f6b49,pants:0x4a4a4a,hair:0x6b3f1f,bun:true,glasses:0x222222},[[-110,-63,6],[-92,-63,6],[-84,-76,4]],{speed:1.1,vkey:'grunt_f',vidx:4,voice:225}],
 ['tim','Timmy','kid',{mood:'smile',skin:0xf0c9a8,shirt:0x27ae60,pants:0x2c5fa8,hair:0xc9a040,scale:.6},[[-82,-80,3],[-76,-72,2],[-86,-70,3],[-72,-66,2]],{speed:1.4,run:3.2,tol:12,h2:1.2,vkey:'grunt_kid',vidx:0,vrate:1.3,voice:340}],
 ['randy','Randy','trailer',{skin:0xe6b08e,shirt:0xf2f2f2,tank:true,pants:0x3e5f9a,hair:0x6b4a2f,hairStyle:'mullet',cap:0x2b2b2b,mustache:0x6b4a2f},[[10,100.5,8],[70,100.5,8]],{speed:.9,vkey:'grunt_m',vidx:6,vrate:.85}],
 ['brenda','Brenda','acofficer',{skin:0xb57d55,shirt:0xc8b48a,short:true,pants:0x4b5236,cap:0xa08a5c,badge:true,hair:0x1a1410,pony:true},[[-44,107,8],[-22,107,8]],{speed:1.1,tol:99,vkey:'grunt_f',vidx:1,voice:215}],
 ['gus','Gus','cook',{skin:0xe0b18f,shirt:0xf6f6f6,pants:0x2b2b2b,apron:0xf6f6f6,hair:0x2a1d14,hairStyle:'bald',mustache:0x2a1d14},[[-156,-40,6],[-156,-29,6]],{speed:1,vkey:'grunt_m',vidx:3,vrate:.9}],
 ['dre','Dre','baller',{skin:0x6b4226,shirt:0xe67e22,pants:0x2b2b2b,shorts:true,short:true,hair:0x111111,shoes:0xf6f6f6},[[72,40,3],[80,44,3],[74,46,3],[78,38,2]],{speed:1.6,run:4.2,tol:7,vkey:'grunt_m',vidx:0,vrate:1.15}],
 ['nan','Nan','dogwalker',{skin:0xf2d0b5,shirt:0xf0a0b8,pants:0xcbb998,hair:0xd8d8d8,hairStyle:'curly'},[[-140,-31,0],[-62,-31,6]],{speed:.9,vkey:'grunt_f',vidx:2,vrate:.85,voice:240}],
 ['lou','Lou','neighbor',{skin:0x8a5a3c,shirt:0x34495e,pants:0x7f8c8d,hair:0x1a1410,cap:0x34495e},[[-146,-21.5,0],[-66,-21.5,5]],{speed:1.2,vkey:'grunt_m',vidx:1,vrate:.95}]];
for(const [id,name,role,look,route,o] of TOWNIES){addNPC(id,name,role,look,route,Object.assign({tol:5},o));const n=NPCS[NPCS.length-1];if(!n.lines)n.lines={};}

for(const n of NPCS){const VK={dan:['sheriff',0,1],mia:['grunt_kid',0,1.25],doris:['grunt_f',2,.85],linda:['grunt_f',3,1],priya:['grunt_f',0,1.1],rosa:['grunt_f',1,1.05],barbara:['grunt_f',4,.95],tyler:['grunt_f',1,1.15],ed:['grunt_m',0,1.05],gary:['grunt_m',1,1.05],marcus:['grunt_m',2,.9],dale:['grunt_m',4,1],hank:['grunt_m',4,.85],kevin:['grunt_m',6,1.1],todd:['grunt_m',0,.95],frank:['grunt_m',5,.8],bixby:['grunt_m',1,1.2],earl:['grunt_m',2,.85],patrick:['grunt_m',3,1]}[n.id];if(VK){n.vkey=VK[0];n.vidx=VK[1];n.vrate=VK[2];}}
for(const n of NPCS)if(!n.voice)n.voice={doris:240,linda:225,priya:220,rosa:220,barbara:230,tyler:240,mia:330}[n.id]||130;
{const HAND=[['coffee',"Officer Dan's coffee",DAN],['icecream','Ice cream cone',MIA],['mailbag','The mailbag',ROSA],['bottle',"Brad's water bottle",KEVIN],['clipboard',"Linda's HOA binder",BARBARA],['mic',"T-Bone's microphone",TODD],['laptop',"Kevin's laptop",BIXBY]];
 for(const [k,nm,n] of HAND){const o=addObj(k,nm,n.pos.x,0,n.pos.z,n.id,{handOf:true,food:k==='icecream'});o.heldBy=n;o.rest=false;n.carry=o;}}
NAMES.ehat=addObj('conductor',"Earl's conductor hat",-21.3,0,-36.6,'earl',{headOf:'earl'});NAMES.ehat.heldBy=EARL;
{const bn=new THREE.Group();GARY.h.arms[0].hand.add(bn);for(const s of [-1,1]){const c=cyl(.03,.03,.1,M(0x161616),s*.035,.02,.06,bn,8);c.rotation.x=Math.PI/2;}
 const ph=box(.07,.14,.01,M(0xff5fa8,{roughness:.2}),0,-.02,.05,TYLER.h.arms[1].hand);ph.rotation.x=-1.2;
 cyl(.04,.04,.22,M(0xb8bec4,{metalness:.8,roughness:.3}),0,-.08,.03,FRANK.h.arms[0].hand,10);
 const pole=cyl(.02,.02,1.8,M(0x777777,{metalness:.7}),0,-.1,.7,DALE.h.arms[1].hand,6);pole.rotation.x=Math.PI/2;const ring=mesh(new THREE.TorusGeometry(.3,.02,6,20),M(0x777777),0,-.1,1.65,DALE.h.arms[1].hand);ring.rotation.y=Math.PI/2;const net=mesh(new THREE.ConeGeometry(.3,.5,12,1,true),new THREE.MeshStandardMaterial({color:col(0xdddddd),wireframe:true}),0,-.35,1.65,DALE.h.arms[1].hand,false);
 box(.08,.16,.04,M(0x111111),0,.0,0,MARCUS.h.arms[0].hand);}
NAMES.hat.heldBy=GARY;
// dog
const DOG=(()=>{const g=new THREE.Group();const fur=M(0xc98b4a,{roughness:.95}),wh=M(0xf3ead9,{roughness:.95});
 const b=sph(.2,fur,0,.32,0,g,14,10);b.scale.set(.75,.7,1.5);const bel=sph(.15,wh,0,.27,.05,g,12,8);bel.scale.set(.8,.6,1.4);
 const head=new THREE.Group();head.position.set(0,.45,.3);g.add(head);sph(.12,fur,0,0,0,head,12,10);const sn=sph(.065,wh,0,-.03,.11,head,10,8);sn.scale.z=1.4;sph(.022,M(0x111111),0,-.01,.2,head,6,6);
 for(const s of [-1,1]){const e=cone(.05,.13,fur,.07*s,.11,-.01,head,6);e.rotation.z=-.3*s;sph(.016,M(0x111111),.05*s,.03,.09,head,6,6);}
 const legs=[];for(const [x,z] of [[-.08,.18],[.08,.18],[-.08,-.18],[.08,-.18]]){const l=new THREE.Group();l.position.set(x,.22,z);g.add(l);cyl(.035,.03,.22,fur,0,-.11,0,l,6);legs.push(l);}
 const tail=cone(.04,.18,fur,0,.42,-.3,g,6);tail.rotation.x=-1;
 cyl(.075,.075,.03,M(0xc0392b),0,.42,.22,g,10);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(g);
 const leashG=new THREE.BufferGeometry().setFromPoints([V(),V()]);const leash=new THREE.Line(leashG,new THREE.LineBasicMaterial({color:0x222222}));scene.add(leash);
 return {g,head,legs,tail,leash,pos:V(-31,0,-19.3),rot:0,state:'heel',t:0,cd:0,ph:0,chaseT:0,caught:false,barkCD:0,name:'Biscuit',h2:.6,sayCD:0,bubbleT:0};})();

/* ---------- friends ---------- */
function makeTurtle(){const g=new THREE.Group();const sk=M(0x7e8f4a,{roughness:.8});const sh=mesh(new THREE.SphereGeometry(.3,18,10,0,Math.PI*2,0,Math.PI/2),M(0x5b6b2e,{roughness:.6}),0,.09,0,g);sh.scale.set(1,.62,1.25);
 const rim=cyl(.3,.3,.04,M(0x3e4a1f),0,.09,0,g,18);rim.scale.z=1.25;for(let i=0;i<5;i++){const a=i/5*6.28;const p=mesh(new THREE.CircleGeometry(.07,6),M(0x46561f),Math.cos(a)*.13,.235,Math.sin(a)*.17,g,false);p.rotation.x=-Math.PI/2+.5;}
 const head=new THREE.Group();head.position.set(0,.13,.4);g.add(head);sph(.075,sk,0,0,0,head,12,10).scale.z=1.3;for(const s of [-1,1])sph(.012,M(0x111111),.045*s,.025,.05,head,6,6);
 const legs=[];for(const [x,z] of [[-.22,.22],[.22,.22],[-.22,-.22],[.22,-.22]]){const l=new THREE.Group();l.position.set(x,.06,z);g.add(l);sph(.06,sk,0,0,0,l,8,6).scale.set(1.2,.6,1);legs.push(l);}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(g);return {g,head,legs};}
function makeRaccoon(){const g=new THREE.Group();const fur=M(0x7d7f83,{roughness:.95}),dk=M(0x2a2a2c,{roughness:.9}),wh=M(0xe9e6df,{roughness:.9});
 const b=sph(.2,fur,0,.32,0,g,14,10);b.scale.set(.85,.8,1.45);
 const head=new THREE.Group();head.position.set(0,.42,.32);g.add(head);sph(.12,fur,0,0,0,head,14,10);const wf=sph(.09,wh,0,-.02,.06,head,10,8);wf.scale.set(1.1,.8,.8);box(.2,.05,.06,dk,0,.025,.085,head);
 const sn=cone(.04,.1,wh,0,-.02,.15,head,8);sn.rotation.x=Math.PI/2;sph(.018,dk,0,-.02,.2,head,6,6);for(const s of [-1,1]){const e=cone(.045,.09,fur,.075*s,.1,-.01,head,6);sph(.014,M(0x111111),.045*s,.03,.115,head,6,6);}
 const legs=[];for(const [x,z] of [[-.09,.18],[.09,.18],[-.09,-.18],[.09,-.18]]){const l=new THREE.Group();l.position.set(x,.22,z);g.add(l);cyl(.035,.03,.22,dk,0,-.11,0,l,6);legs.push(l);}
 const tail=new THREE.Group();tail.position.set(0,.36,-.3);tail.rotation.x=-.9;g.add(tail);for(let i=0;i<5;i++)cyl(.07-i*.006,.07-i*.006,.08,i%2?dk:fur,0,i*.08,0,tail,8);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(g);return {g,head,legs,tail};}
function makeDuckF(){const g=new THREE.Group();const b=sph(.17,M(0x9a8f80,{roughness:.9}),0,.24,0,g,14,10);b.scale.set(.8,.72,1.35);sph(.12,M(0x6b3a2a,{roughness:.9}),0,.25,.14,g,10,8);
 cone(.08,.16,M(0x2a2a2a),0,.3,-.25,g,8).rotation.x=-Math.PI/2+.5;const head=new THREE.Group();head.position.set(0,.47,.2);g.add(head);sph(.085,M(0x1f6e43,{roughness:.35,metalness:.2}),0,0,0,head,12,10);
 const bl=box(.06,.02,.1,M(0xd8b02a),0,-.01,.1,head);for(const s of [-1,1])sph(.012,M(0x111111),.055*s,.02,.04,head,6,6);const ring=mesh(new THREE.TorusGeometry(.055,.012,6,14),M(0xffffff),0,.38,.17,g);ring.rotation.x=Math.PI/2;
 cyl(.05,.07,.14,M(0x9a8f80),0,.36,.17,g,8);
 const legs=[];for(const s of [-1,1]){const l=new THREE.Group();l.position.set(.06*s,.14,0);g.add(l);cyl(.015,.015,.14,M(0xf08a1c),0,-.07,0,l,6);box(.07,.01,.08,M(0xf08a1c),0,-.14,.03,l);legs.push(l);}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(g);return {g,head,legs};}
const FRIENDS=[
 {id:'turtle',name:'Sheldon',m:makeTurtle(),home:V(-4,0,-6.2),speed:1.15,swims:true,join:'*slowly nods*',stay:'*heads back to the pond*',h2:.5},
 {id:'raccoon',name:'Rocco',m:makeRaccoon(),home:V(16,0,54),speed:3.2,swims:false,join:'*chitters approvingly*',stay:'*returns to the dumpster*',h2:.7},
 {id:'duck',name:'Duncan',m:makeDuckF(),home:V(0,0,4),speed:2.7,swims:true,join:'*QUACK*',stay:'*paddles off*',h2:.6}];
for(const f of FRIENDS)Object.assign(f,{isFriend:true,pos:f.home.clone(),rot:rand(0,6),follow:false,slot:0,ph:0,spd:0,sayCD:0,bubbleT:0,wt:0,wp:null,cd:0,carryObj:null});
const [SHELDON,ROCCO,DUNCAN]=FRIENDS;


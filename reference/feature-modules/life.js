/* =====================================================================
   LIFE: being a goose who also has to do normal human things
   ===================================================================== */
if(SAVE.inwash&&SAVE.inwash.length){for(const k of SAVE.inwash)SAVE.equip[k]=true;SAVE.inwash=[];}
if(!SAVE.life)SAVE.life={hunger:80,energy:85,hyg:85};if(!SAVE.dirt)SAVE.dirt={};if(!SAVE.shrunk)SAVE.shrunk={};if(!SAVE.pinked)SAVE.pinked={};if(!SAVE.furn)SAVE.furn=[];if(!SAVE.mail)SAVE.mail=[];if(!SAVE.unpaid)SAVE.unpaid=[];if(!SAVE.inwash)SAVE.inwash=[];if(SAVE.shifts===undefined)SAVE.shifts=0;if(SAVE.lionelSue===undefined)SAVE.lionelSue=0;
const LF=SAVE.life;const BUFF={};
const BUFFN={groggy:'Groggy',rested:'Well rested',coma:'Food coma',hiccups:'Hiccups',zen:'Pigeon zen',swole:'Swole',relaxed:'Spa-relaxed',therapy:'Emotionally processed',ready:'Ready for the day',party:'Full and loved'};
function buff(k,t,quiet){BUFF[k]=Math.max(BUFF[k]||0,t);if(!quiet&&BUFFN[k])toast(`<em>${BUFFN[k]}</em>${esc(BUFFTX[k]||'')}`);}
const BUFFTX={groggy:'You slept in a pile of twigs. It shows.',rested:'Mansion sleep. You feel 10% faster.',coma:'You ate too much. You are a loaf now. No flying.',hiccups:'Stale bread. Every few seconds: hic.',zen:'You fed the pigeons. Menace cools off faster.',swole:'Stamina recovers 50% faster.',relaxed:'Mood up. Hygiene: immaculate.',therapy:'Mood up. The owl wrote “honk” 45 times.',ready:'Coffee knocked over, paper read. Mood up for the day.',party:'Mood way up.'};
const has=k=>(BUFF[k]||0)>0;
/* ---------- outfits: how people read you ---------- */
const VIBES={naked:{name:'Just a goose',price:1,attn:.85,txt:'Nobody looks twice. Some shops won’t let you in.'},formal:{name:'Old money',price:1.2,attn:.6,txt:'Security ignores you. Prices are higher, since you can clearly afford it.'},
 criminal:{name:'Known criminal',price:1,attn:1.5,txt:'Everyone watches you. Vic gives you a sympathy bump.'},vacation:{name:'Tourist',price:1.15,attn:.9,txt:'Tourist pricing. People assume you’re lost.'},
 work:{name:'On the clock',price:1,attn:.5,txt:'People assume you’re working. Nobody asks questions.'},suspect:{name:'Person of interest',price:1,attn:.75,police:1.5,txt:'Civilians ignore the mustache. Police do not.'},casual:{name:'Casual',price:1,attn:1,txt:'Normal goose behavior.'}};
const VTAG={robbermask:'criminal',tuxedo:'formal',tophat:'formal',monocle:'formal',bowtie:'formal',pocketsquare:'formal',crown:'formal',jumpsuit:'criminal',ninja:'criminal',trenchcoat:'criminal',inmatetag:'criminal',gangband:'criminal',hawaiian:'vacation',shades:'vacation',sweatband:'vacation',heartglasses:'vacation',cowboy:'vacation',hardhat:'work',vest:'work',firehelmet:'work',chef:'work',overalls:'work',conductor:'work',lanyard:'work'};
let VIBE=VIBES.casual,VIBEID='casual';
function calcVibe(){const eq=Object.keys(SAVE.equip).filter(k=>SAVE.equip[k]);const head=goose.holding&&goose.holding.worn?goose.holding:null;
 if(head&&head.kind==='cone')return 'work';if(SAVE.equip.mustache&&SAVE.equip.trenchcoat)return 'suspect';if(!eq.length&&!head)return 'naked';
 const c={};for(const k of eq){const t=VTAG[k];if(t)c[t]=(c[t]||0)+1;}let best='casual',bn=0;for(const t in c)if(c[t]>bn){bn=c[t];best=t;}return best;}
function priceMul(){return VIBE.price*(LF.hyg<30?1.25:1);}
function attnMul(){return VIBE.attn*(LF.hyg<30?1.3:1)*(has('zen')?.9:1);}
/* ---------- needs ---------- */
const FOODV={sandwich:35,burrito:40,pizza:35,hotdog:30,donuts:25,cake:45,icecream:20,roll:15,bread:25,baguette:30,cheese:20,apple:15,banana:15,melon:30,chips:15,cereal:20,soup:30,milk:10,juice:10,wafers:10,hotsauce:5,coffee:5};
const NAR={hunger:'You are hungry. You are a goose. You are also very hungry.',energy:'You are tired. You are a goose. You are also very tired.',hyg:'You smell like a pond. A bad pond. People can tell.'};
const narrated={};
function lifeEat(o){const v=FOODV[o.kind]||15;LF.hunger+=v;if(o.kind==='roll'&&Math.random()<.6){buff('hiccups',25);}
 if(o.owner&&o.owner!=='none'&&Math.random()<.5)setTimeout(()=>toast('<em>Stolen food.</em>Tastes like victory and mayonnaise.'),900);
 if(LF.hunger>115){buff('coma',30);LF.hunger=100;}LF.hunger=Math.min(110,LF.hunger);}
function moodVal(){let m=(Math.min(100,LF.hunger)+LF.energy+LF.hyg)/3;if(has('rested'))m+=10;if(has('relaxed'))m+=15;if(has('zen'))m+=12;if(has('therapy'))m+=25;if(has('ready'))m+=10;if(has('party'))m+=25;if(has('groggy'))m-=10;if(has('hiccups'))m-=5;
 const dirty=Object.keys(SAVE.equip).some(k=>SAVE.equip[k]&&(SAVE.dirt[k]||0)>=100);if(dirty)m-=8;if(SAVE.furn.includes('portrait'))m+=4;return clamp(m,0,100);}
const MOODN=m=>m>=80?'Delighted':m>=65?'Content':m>=45?'Fine. Probably.':m>=30?'Irritable':'Grumpy';
function lifeSpeedMul(){return (LF.hunger<20?.85:1)*(has('coma')?.6:1)*(LF.energy<15?.9:1)*(has('groggy')?.9:1)*(has('rested')?1.1:1)*(has('swole')?1.05:1)*(G.nodT>0?0:1);}
let lifeT=0,lastWake=false,lifeDay=null,neglectDay=-1;
function lifeTick(dt){for(const k in BUFF)if(BUFF[k]>0)BUFF[k]-=dt;
 VIBEID=calcVibe();VIBE=VIBES[VIBEID];G.attn=attnMul();
 const g=goose;const act=(g.air?1.6:1)*(Math.abs(g.speed)>4?1.4:1)*(DRV.car?.7:1);
 if(!g.sleep){LF.hunger-=dt*.16*act;LF.energy-=dt*.11*(g.air?1.5:1)*(G.time<6||G.time>22?1.3:1);}
 else{const tier=SAVE.nest+(SAVE.furn.includes('comforter')?1:0);LF.energy=Math.min(100,LF.energy+dt*(4+tier*2.2));LF.hunger-=dt*.05;}
 if(G.prison){if(['breakfast','lunch','dinner'].includes(G.prison.period)&&pIn('mess'))LF.hunger=Math.min(100,LF.hunger+dt*4);LF.hyg=Math.min(100,LF.hyg+dt*.05);}
 else{if(g.swim){LF.hyg=LF.hyg<70?LF.hyg+dt*3:LF.hyg;for(const k in SAVE.equip)if(SAVE.equip[k])SAVE.dirt[k]=(SAVE.dirt[k]||0)+dt*.5;}
  else LF.hyg-=dt*.03;if(g.hidden&&!g.swim){LF.hyg-=dt*.5;}for(const f of FIRES)if(Math.hypot(f.x-g.pos.x,f.z-g.pos.z)<5)LF.hyg-=dt*.4;}
 for(const k in SAVE.equip)if(SAVE.equip[k]&&k!=='jumpsuit'){const before=SAVE.dirt[k]||0;SAVE.dirt[k]=before+dt*.15;if(before<100&&SAVE.dirt[k]>=100){const w=WARD.find(x=>x.id===k);toast(`<em>Filthy.</em>Your ${esc(w?w.name:k)} is too dirty to work. Its bonus stopped. Do laundry.`,'bad');}}
 LF.hunger=clamp(LF.hunger,0,110);LF.energy=clamp(LF.energy,0,100);LF.hyg=clamp(LF.hyg,0,100);
 // waking up
 if(lastWake&&!g.sleep){const t=SAVE.nest+(SAVE.furn.includes('comforter')?1:0);if(t<=1&&!G.prison)buff('groggy',90);else if(t>=3)buff('rested',300);}lastWake=g.sleep;
 // narration
 for(const k of ['hunger','energy','hyg']){if(LF[k]<25&&!narrated[k]){narrated[k]=1;toast(`<em>${k==='hyg'?'Hygiene':k==='hunger'?'Hunger':'Sleep'}</em>${NAR[k]}`,'bad');}if(LF[k]>40)narrated[k]=0;}
 // effects
 if(has('hiccups')&&G.t>(G.hicT||0)){G.hicT=G.t+rand(2.5,4.5);sTone(g.pos,700,500,.08,'square',.12);g.vy=Math.max(g.vy,g.air?g.vy:1.6);if(!g.air){g.air=true;}}
 const m=moodVal();
 if(m<30&&!G.prison&&G.t>(G.grumpT||0)){G.grumpT=G.t+rand(16,28);doHonk(1);toast('<em>Grumpy.</em>You honked. You didn’t mean to. You did mean to.');}
 if(LF.energy<25&&!DRV.car&&G.t>(G.lampT||0)){G.lampT=G.t+rand(20,35);const lp=Math.random()<.6;doHonk(1);toast(lp?'<em>Tired.</em>You honked at a lamppost. It didn’t flinch.':'<em>Tired.</em>You honked at nothing. Nothing honked back.');}
 G.nodT=Math.max(0,(G.nodT||0)-dt);if(LF.energy<10&&G.t>(G.nodNext||0)&&!g.sleep){G.nodNext=G.t+rand(22,40);G.nodT=2.5;toast(DRV.car?'<em>You nodded off at the wheel.</em>Briefly. Very briefly. The car didn’t.':'<em>You nodded off.</em>Standing up. In public.','bad');if(DRV.car)DRV.car.yawV=(DRV.car.yawV||0)+rand(-1.5,1.5);}
 if(LF.hyg<30&&!G.prison&&Math.random()<dt*4)puff(V(g.pos.x+rand(-.4,.4),g.pos.y+.6,g.pos.z+rand(-.4,.4)),1,0x8ab04a);
 if(lifeDay===null)lifeDay=G.day;if(G.day!==lifeDay){lifeDay=G.day;newMorning();}
 const low=['hunger','energy','hyg'].filter(k=>LF[k]<20).length;if(low>=2&&neglectDay!==G.day){neglectDay=G.day;post('Westhaven Neighbors (Admin)',pick(['Has anyone seen the goose eat lately? Asking for a concerned neighbor.','The goose looks rough. Like, emotionally. Someone check on it. Not me.','I saw the goose asleep standing up outside the diner. Should we… do something? (No.)']));}
 lifeT-=dt;if(lifeT<=0){lifeT=5;persist();}}
/* ---------- the nest gets furniture: the NESTIA catalog ---------- */
const CATALOG=[['washer','Washer & dryer',60,'For laundry. You’re bad at it.'],['comforter','Comforter (100% synthetic, feather-free)',25,'Sleep one tier better. No geese were harmed.'],['pillows','Down pillows',30,'Plush. Luxurious. Made of… oh no.'],['table','Dining table',40,'Host dinner parties for the crew.'],['coffee','Coffee table & mug',15,'For your morning routine. You can’t drink coffee.'],['tv','TV with local news',50,'The news is always about you.'],['paper','Newspaper subscription',10,'Delivered daily. You read it upside down.'],['portrait','Family portrait',20,'It’s just you. Mood +.'],['sign','“Live, Laugh, Honk” sign',10,'Decor.'],['speaker','Smart speaker',35,'“Playing: Honk (Extended Mix).”'],['roomba','Robot vacuum',45,'It roams. You chase it. Nobody wins.']];
const FURN={};const NX=x=>NEST.x+x,NZ=z=>NEST.z+z;
function buildFurn(id){if(FURN[id])return;const g=new THREE.Group();scene.add(g);FURN[id]=g;
 if(id==='washer'){for(const [x,hx] of [[-6.2,0],[-7.4,1]]){const b=box(1,1.05,.9,M(0xf2f2f2,{roughness:.3}),NX(x),.53,NZ(3.8),g);const d=mesh(new THREE.CircleGeometry(.3,16),M(hx?0x3a3a3a:0x2a4a6a,{roughness:.05,metalness:.5}),NX(x),.55,NZ(3.34),g,false);d.rotation.y=Math.PI;addCol(NX(x)-.5,NX(x)+.5,NZ(3.35),NZ(4.25),1.05);}FURN.washerBody=g.children[0];}
 if(id==='table'){box(1.8,.08,1.1,M(0x8a6a4a),NX(-6.5),.75,NZ(-1.5),g);for(const sx of [-.8,.8])for(const sz of [-.45,.45])box(.07,.75,.07,M(0x6a4a3a),NX(-6.5+sx),.37,NZ(-1.5+sz),g);for(let i=0;i<4;i++)cyl(.16,.16,.02,M(0xf4f4f4),NX(-7.1+i*.4),.8,NZ(-1.5),g,12);addCol(NX(-7.4),NX(-5.6),NZ(-2.05),NZ(-.95),.8);}
 if(id==='coffee'){box(1,.06,.6,M(0x6a4a3a),NX(-2.2),.42,NZ(3),g);for(const sx of [-.4,.4])box(.06,.42,.5,M(0x5a3a2a),NX(-2.2+sx),.21,NZ(3),g);FURN.mug=cyl(.06,.05,.12,M(0xc0392b),NX(-2),.51,NZ(3),scene,10);addCol(NX(-2.7),NX(-1.7),NZ(2.7),NZ(3.3),.45);}
 if(id==='tv'){box(1.4,.5,.4,M(0x3a2a1e),NX(-7.6),.25,NZ(1),g);const sc=ctex(256,144,(c,w,h)=>{c.fillStyle='#1d2b4a';c.fillRect(0,0,w,h);c.fillStyle='#c0201e';c.fillRect(0,h-34,w,34);c.fillStyle='#fff';c.font='bold 22px Arial';c.fillText('BREAKING: GOOSE',10,h-10);c.font='bold 18px Arial';c.fillText('CHANNEL 5',10,26);},false);
  const t=mesh(new THREE.PlaneGeometry(1.2,.68),new THREE.MeshBasicMaterial({map:sc}),NX(-7.6),.9,NZ(.78),g,false);box(1.26,.74,.06,M(0x111111),NX(-7.6),.9,NZ(.82),g);t.rotation.y=Math.PI;addCol(NX(-8.3),NX(-6.9),NZ(.8),NZ(1.2),.5);}
 if(id==='portrait'){const t=ctex(128,160,(c,w,h)=>{c.fillStyle='#e8dcc0';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.ellipse(64,104,34,30,0,0,7);c.fill();c.fillRect(56,40,16,60);c.beginPath();c.arc(64,40,14,0,7);c.fill();c.fillStyle='#f08a1c';c.beginPath();c.moveTo(76,40);c.lineTo(92,44);c.lineTo(76,48);c.fill();c.fillStyle='#000';c.fillRect(66,35,4,4);c.font='bold 13px Georgia';c.fillText('THE FAMILY',22,150);},false);
  box(.9,1.1,.06,M(0x8a6a3a),NX(-7.5),1.2,NZ(-3.2),g);const p=mesh(new THREE.PlaneGeometry(.78,.98),new THREE.MeshStandardMaterial({map:t}),NX(-7.5),1.2,NZ(-3.16),g,false);for(const sx of [-.35,.35]){const l=box(.05,1.3,.05,M(0x6a4a3a),NX(-7.5+sx),.6,NZ(-3.3),g);l.rotation.x=-.15;}}
 if(id==='sign'){const t=signTex('LIVE · LAUGH · HONK','#f4efe4','#3a2a1e',1024,170,'italic 700 90px Georgia');box(.06,.9,.06,M(0x6a4a3a),NX(-5.5),.45,NZ(-3.6),g);mesh(new THREE.PlaneGeometry(1.6,.27),new THREE.MeshStandardMaterial({map:t}),NX(-5.5),1,NZ(-3.57),g,false);}
 if(id==='speaker'){cyl(.09,.09,.22,M(0x2a2a2e),NX(-.8),.11,NZ(-2.6),g,16);cyl(.08,.08,.01,new THREE.MeshStandardMaterial({color:col(0x2ec4ff),emissive:col(0x2ec4ff),emissiveIntensity:1}),NX(-.8),.225,NZ(-2.6),g,16);}
 if(id==='roomba'){const r=new THREE.Group();cyl(.22,.22,.08,M(0x2a2a2e,{metalness:.4}),0,.05,0,r,20);cyl(.05,.05,.02,new THREE.MeshStandardMaterial({color:col(0x2ecc40),emissive:col(0x2ecc40),emissiveIntensity:1}),0,.1,.1,r,10);r.position.set(NX(-4),0,NZ(0));scene.add(r);FURN.rb={g:r,a:0,x:-4,z:0,flee:0};}
 if(id==='paper'){}
 if(id==='comforter'){const c=mesh(new THREE.CircleGeometry(.5,20),M(0x6bcbff,{roughness:1}),NEST.x,.17,NEST.z,g,false);c.rotation.x=-Math.PI/2;}}
for(const id of SAVE.furn)buildFurn(id);
const MAILBOX=(()=>{const g=new THREE.Group();g.position.set(NX(.4),0,NZ(-3));scene.add(g);cyl(.04,.04,1,M(0x5a4a3a),0,.5,0,g,6);box(.3,.25,.45,M(0x444b55,{metalness:.5}),0,1.1,0,g);const flag=box(.03,.25,.06,M(0xc0392b),.17,1.2,.1,g);return {g,flag,x:NX(.4),z:NZ(-3)};})();
function buyFurn(id){const it=CATALOG.find(c=>c[0]===id);if(SAVE.furn.includes(id)){toast('<em>Already own it.</em>');return;}if(!spendCash(it[2],'NESTIA'))return;
 if(id==='pillows'){setTimeout(()=>{addCash(priceOf(it[2]),'Refund: pillows recalled');showDlg('Down pillows','You read the label. DOWN. Goose down. You filed a hate crime complaint with the manufacturer. The pillows were recalled nationwide. You got a full refund and a handwritten apology.',[]);buff('therapy',120,true);},500);return;}
 SAVE.furn.push(id);persist();buildFurn(id);puff(V(NEST.x-4,.5,NEST.z),10,0xe9e3d6);toast(`<em>Delivered: ${esc(it[1])}</em>${esc(it[3])}`);}
function catalogDlg(page=0){const per=7,sl=CATALOG.slice(page*per,page*per+per);const opts=sl.map(([id,nm,pr,desc])=>[SAVE.furn.includes(id)?`${nm} — owned`:`${nm} — $${priceOf(pr)} · ${desc}`,()=>buyFurn(id)]);
 if(CATALOG.length>(page+1)*per)opts.push(['More…',()=>setTimeout(()=>catalogDlg(page+1),50)]);else if(page)opts.push(['Back',()=>setTimeout(()=>catalogDlg(0),50)]);
 showDlg('NESTIA Home Catalog','Flat-pack furniture for the modern goose. Assembly required. You have no hands. Delivery is free. Cash only. We do not accept bread.',opts);}
/* ---------- mail, bills, jury duty, taxes ---------- */
function newMorning(){const L=[];if(Math.random()<.8||SAVE.nest>=2)L.push({k:'hoa',amt:8+SAVE.nest*6});if(Math.random()<.6)L.push({k:'water',amt:6});if(SAVE.convictions>0&&Math.random()<.7)L.push({k:'lionel',amt:6+SAVE.convictions*5});
 if(Math.random()<.35)L.push({k:'jury',day:G.day});if(G.day%4===3)L.push({k:'tax'});if(Math.random()<.5)L.push({k:pick(['coupon','fan','fan','catalog'])});if(SAVE.furn.includes('paper'))L.push({k:'paper'});
 SAVE.mail.push(...L);persist();if(L.length)toast(`<em>You’ve got mail.</em>${L.length} letter${L.length>1?'s':''} in your mailbox at the nest.`);
 const tubPage=SAVE.unpaid.filter(u=>u.k==='hoa').length;if(tubPage>=2&&!SAVE.lien){SAVE.lien=true;post('Westhaven HOA','We have placed a lien on the goose’s hot tub. The goose has been notified. The goose ate the notice.');}}
function mailText(m){switch(m.k){
 case 'hoa':return [`HOA VIOLATION`,`Dear Resident, your “nest” is an unpermitted structure. Also, “honking.” Fine: $${priceOf(m.amt)}.`];
 case 'water':return ['WATER BILL',`Pond usage this month: all of it. Amount due: $${priceOf(m.amt)}.`];
 case 'lionel':return ['INVOICE · PEMBERTON LAW',`For services rendered (losing). Amount due: $${m.amt}. Late fees apply. Early fees also apply.`];
 case 'jury':return ['JURY DUTY SUMMONS','You have been selected for jury duty. Report to the City Hall steps between 9 AM and noon. Failure to appear: a fine, and disappointment.'];
 case 'tax':return ['TAX NOTICE','Your annual bread taxes are due. Visit City Hall to file. Your tax preparer, Lionel Pemberton, will meet you there. He insists.'];
 case 'coupon':return ['COUPON',pick(['10% off gutter cleaning. You do not have gutters.','Buy one goose, get one goose free. Wait.','Free hearing test! (Please stop honking.)'])];
 case 'fan':return ['FAN MAIL',pick(['“You’re my hero. Please stop.” – A neighbor','“Can you honk at my ex? He lives at 14 Maple.” – Anonymous','“I drew you. It’s bad.” – Timmy, age 7'])];
 case 'catalog':return ['NESTIA CATALOG','The new NESTIA catalog has arrived. Flat-pack furniture for the modern goose.'];
 case 'paper':return ['THE WESTHAVEN GAZETTE',(POSTS.slice(-1)[0]||{text:'Nothing happened yesterday. Suspicious.'}).text.toUpperCase()];}return ['MAIL',''];}
function mailboxDlg(){const M0=SAVE.mail;if(!M0.length&&!SAVE.unpaid.length)return showDlg('Mailbox','Empty. Except for a spider. The spider is also a tenant, according to the HOA.',[['Browse the NESTIA catalog',()=>setTimeout(()=>catalogDlg(0),50)]]);
 const m=M0[0];if(!m){return unpaidDlg();}const [title,body]=mailText(m);const bill=['hoa','water','lionel'].includes(m.k);const opts=[];
 if(bill){opts.push([`Pay $${m.k==='lionel'?m.amt:priceOf(m.amt)}`,()=>{const amt=m.amt;if(m.k==='lionel'?(SAVE.cash>=amt?(SAVE.cash-=amt,true):(toast('<em>Not enough cash.</em>Lionel does not accept bread. He checked.','bad'),false)):spendCash(amt,'The billing department')){M0.shift();persist();toast('<em>Paid.</em>Responsible. Disturbing.');setTimeout(mailboxDlg,60);}}]);opts.push(['Ignore it (put it in the pile)',()=>{SAVE.unpaid.push(M0.shift());persist();setTimeout(mailboxDlg,60);}]);}
 else if(m.k==='catalog'){opts.push(['Browse',()=>{M0.shift();setTimeout(()=>catalogDlg(0),50);}]);opts.push(['Recycle it',()=>{M0.shift();setTimeout(mailboxDlg,60);}]);}
 else if(m.k==='jury'||m.k==='tax'){opts.push(['Noted',()=>{SAVE.duty=SAVE.duty||[];SAVE.duty.push(m);M0.shift();persist();setTimeout(mailboxDlg,60);}]);}
 else opts.push(['Next',()=>{if(m.k==='fan')buff('party',60,true);if(m.k==='paper')morningStep('paper');M0.shift();persist();setTimeout(mailboxDlg,60);}]);
 showDlg('Mailbox · '+title,body,opts);if(m.k==='paper'){$('pdtext').style.transform='rotate(180deg)';setTimeout(()=>$('pdtext').style.transform='',3000);}}
function unpaidDlg(){const U=SAVE.unpaid;if(!U.length)return closeDlg();const tot=U.reduce((a,u)=>a+(u.k==='lionel'?u.amt:priceOf(u.amt)),0);
 showDlg('The pile',`${U.length} unpaid bill${U.length>1?'s':''}. Total: $${tot}.${SAVE.lien?' The HOA has a lien on your hot tub.':''}`,[[`Pay everything ($${tot})`,()=>{if(SAVE.cash<tot){toast(`<em>Not enough cash.</em>You need $${tot}. ${SAVE.bread>=tot?'The HOA does not accept bread.':''}`,'bad');return;}SAVE.cash-=tot;SAVE.unpaid=[];SAVE.lien=false;persist();toast('<em>Debt free.</em>The HOA returned your hot tub. It was never gone. They just put a sign on it.');}],['Keep ignoring them',()=>{}]]);}
function cityHallTalk(){const D=SAVE.duty||[];const jury=D.find(d=>d.k==='jury'&&d.day===G.day);const tax=D.find(d=>d.k==='tax');
 if(jury&&G.time>=9&&G.time<12){D.splice(D.indexOf(jury),1);persist();return showDlg('Jury duty',pick(['You served on a jury. The defendant was a raccoon accused of trash theft. You found him guilty. Rocco has not spoken to you since.','You served on a jury. The defendant was you, in absentia. You voted guilty. It was unanimous.','You served on a jury. You honked during closing arguments. Mistrial. They paid you anyway.']),[['Collect juror pay ($15)',()=>addCash(15,'Juror pay')]]);}
 if(tax){return showDlg('Lionel Pemberton, Esq. · tax preparer',`I’ve filed your bread taxes. Good news: I found deductions. Bad news: I deducted them from you. You owe $${Math.ceil(SAVE.cash*.3)} in back taxes. On money you never had. Bread is not taxable. I checked. Twice.`,[[`Pay $${Math.ceil(SAVE.cash*.3)}`,()=>{SAVE.cash-=Math.ceil(SAVE.cash*.3);D.splice(D.indexOf(tax),1);persist();toast('<em>Taxes filed.</em>Lionel also billed you for the filing.');SAVE.mail.push({k:'lionel',amt:10});}],['Commit tax evasion',()=>{D.splice(D.indexOf(tax),1);persist();chaos(25,'Tax evasion',goose.pos);post('Internal Revenue Service','A goose has been flagged for tax evasion. We do not know how to audit a goose. We are learning.');}]]);}
 showDlg('City Hall','The clerk looks at you, then at the sign that says “NO GEESE,” then back at you. “What.”',[]);}
/* ---------- the pigeon bench ---------- */
const BENCHSPOTS=[{x:-31,z:-10,r:Math.PI/2},{x:0,z:-21,r:0},{x:60,z:-80,r:0},{x:68,z:-80,r:0},{x:-82,z:-62,r:0}];
for(const b of BENCHSPOTS.slice(2))bench(b.x,b.z,b.r);
for(const b of BENCHSPOTS){if(Math.abs(b.r)>.1)addCol(b.x-.28,b.x+.28,b.z-.95,b.z+.95,.5);else addCol(b.x-.95,b.x+.95,b.z-.28,b.z+.28,.5);}
const PIG=[];for(let i=0;i<9;i++){const m=critter(SPEC.pigeon);m.g.visible=false;scene.add(m.g);PIG.push({m,pos:V(),rot:0,t:0,tx:0,tz:0,on:false,peck:0,name:'Pigeon',h2:.5,sayCD:0,bubbleT:0});}
let BENCH=null;
function benchNear(){for(const b of BENCHSPOTS)if(Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)<1.5)return b;return null;}
function sitBench(b){BENCH=b;goose.pos.set(b.x,.5,b.z);goose.h=b.r+Math.PI;goose.sit=true;goose.sleepT=-999;goose.speed=0;toast('<em>Park bench.</em>Click to toss crumbs (1 bread each). Z to stand.');}
function pigeonsCall(x,z,n,dur){let k=0;for(const p of PIG){if(p.on&&p.t>0){p.t=Math.max(p.t,dur);continue;}if(k>=n)break;k++;const a=rand(0,6.28),r=rand(8,14);p.pos.set(x+Math.cos(a)*r,2.5,z+Math.sin(a)*r);p.on=true;p.t=dur;p.tx=x+rand(-2.2,2.2);p.tz=z+rand(-2.2,2.2);p.m.g.visible=true;}}
function tossCrumb(){const b=BENCH;const f={x:Math.sin(b.r+Math.PI),z:Math.cos(b.r+Math.PI)};goose.peckT=.3;
 if(SAVE.bread<1){toast('<em>No bread.</em>You toss an imaginary crumb. The pigeons look disappointed in you. Specifically you.');return;}
 SAVE.bread-=1;const cx=b.x+f.x*1.8,cz=b.z+f.z*1.8;puff(V(cx,.1,cz),3,0xe0b070);pigeonsCall(cx,cz,6,25);for(const p of PIG)if(p.on){p.tx=cx+rand(-1.6,1.6);p.tz=cz+rand(-1.6,1.6);}
 LF.hunger=Math.max(0,LF.hunger-3);G.crumbs=(G.crumbs||0)+1;for(const q of qActive('feed'))qProgress(q,1);
 if(G.crumbs%4===1)toast(pick(['<em>Crumb tossed.</em>Watching them eat makes you hungry. You’re also a bird.','<em>Crumb tossed.</em>A pigeon made eye contact. You understood each other.','<em>Crumb tossed.</em>One pigeon took the crumb out of your beak. Rude. Relatable.']));
 if(G.crumbs%10===0){buff('zen',240);}
 const gl=WILDID.gloria;if(gl&&dist(gl.pos,goose.pos)<30&&G.crumbs%3===0)sayText(gl,pick(['Technique: 6/10. Your wrist is stiff. You don’t have a wrist.','Lovely spread. Bit stingy on the sourdough.','That one’s my cousin Darnell. He says thanks.','8/10. Would be fed again.']),true);}
function pigeonsUpdate(dt){for(const p of PIG){if(!p.on)continue;p.t-=dt;const leaving=p.t<=0;const tx=leaving?p.pos.x+(p.pos.x-goose.pos.x):p.tx,tz=leaving?p.pos.z+(p.pos.z-goose.pos.z):p.tz;const d=Math.hypot(tx-p.pos.x,tz-p.pos.z);
  if(d>.2){const a=Math.atan2(tx-p.pos.x,tz-p.pos.z);p.rot=a;const sp=leaving||p.pos.y>.05?5:1.4;p.pos.x+=Math.sin(a)*Math.min(d,sp*dt);p.pos.z+=Math.cos(a)*Math.min(d,sp*dt);}
  p.pos.y=leaving?p.pos.y+dt*2.5:Math.max(0,p.pos.y-dt*2.2);if(!leaving&&d<.3&&Math.random()<dt*.6){p.tx+=rand(-.8,.8);p.tz+=rand(-.8,.8);}
  p.m.g.position.copy(p.pos);p.m.g.rotation.y=p.rot;p.m.head.rotation.x=p.pos.y<.05&&d<.3?.6+Math.sin(G.t*14+p.rot)*.5:0;if(leaving&&p.pos.y>12){p.on=false;p.m.g.visible=false;}}}
/* ---------- laundry ---------- */
const WASHX=['your sunglasses (they’re foggy now, permanently)','a frisbee (sparkling; you’re proud of it)','the TV remote (it changes channels by itself now)','a rubber duck (it’s thriving)','a pigeon (it’s fine; it’s furious)','a single sock (you don’t wear socks)','a dinner roll (it’s soup now)','your dignity (it shrank)','a parking ticket (still valid)','Sheldon (he asked for it)'];
const WASH={state:'idle',t:0,items:[],obj:null};
function laundryDlg(){if(WASH.state!=='idle')return showDlg('Washer & dryer',`It’s running. ${Math.ceil(WASH.t)} seconds left. It sounds like there’s a frisbee in there. There is.`,[]);
 const dirty=Object.keys(SAVE.equip).filter(k=>SAVE.equip[k]);const n=dirty.length;
 showDlg('Washer & dryer',n||goose.holding?`Load ${n?dirty.map(k=>(WARD.find(w=>w.id===k)||{name:k}).name).join(', '):''}${n&&goose.holding?' and ':''}${goose.holding?esc(goose.holding.name):''} into the washer? You have no idea what the settings mean.`:'You’re not wearing anything. You could wash yourself. You decide not to. Probably for the best.',
  n||goose.holding?[['Start a load (HOT, EXTRA SPIN, no reason)',startWash],['Never mind',()=>{}]]:[]);}
function startWash(){WASH.items=Object.keys(SAVE.equip).filter(k=>SAVE.equip[k]);SAVE.inwash=[...WASH.items];for(const k of WASH.items)delete SAVE.equip[k];applyLook();WASH.obj=goose.holding||null;if(WASH.obj){dropHeld(true);WASH.obj.gone=true;WASH.obj.mesh.visible=false;}
 WASH.extra=[];const pool=[...WASHX];for(let i=0;i<1+Math.floor(Math.random()*2);i++)WASH.extra.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);WASH.state='wash';WASH.t=25;persist();toast('<em>Washing.</em>25 seconds. Don’t open it. You’re going to open it.');}
function laundryUpdate(dt){if(WASH.state==='idle')return;WASH.t-=dt;const b=FURN.washer;if(b){b.children[0].position.x=NX(-6.2)+Math.sin(G.t*40)*.02;}if(AC&&G.t>(WASH.sT||0)&&dist(goose.pos,V(NX(-6.8),0,NZ(3.8)))<20){WASH.sT=G.t+.5;sNoise(V(NX(-6.8),.5,NZ(3.8)),{len:.4,type:'lowpass',f:220,vol:.15});}
 if(WASH.t>0)return;if(WASH.state==='wash'){WASH.state='dry';WASH.t=15;toast('<em>Drying.</em>15 seconds. It’s tumbling. Something is clanking.');return;}
 WASH.state='idle';const lines=[];for(const k of WASH.items){SAVE.dirt[k]=0;const w=WARD.find(x=>x.id===k)||{name:k,slot:''};const r=Math.random();
  if(r<.16&&w.slot==='head'&&!SAVE.shrunk[k]){SAVE.shrunk[k]=1;lines.push(`Your ${w.name} shrank. It’s a thimble now. It still works.`);}else if(r<.32&&!SAVE.pinked[k]&&(w.slot==='body'||w.slot==='neck')){SAVE.pinked[k]=1;lines.push(`Your ${w.name} is pink now. Everything is pink now.`);}else lines.push(`${w.name}: clean. Smells like a meadow. A synthetic one.`);SAVE.equip[k]=true;}
 SAVE.inwash=[];if(WASH.obj){const o=WASH.obj;o.gone=false;o.mesh.visible=true;o.name='Freshly laundered '+o.name.replace(/^Freshly laundered /,'').toLowerCase();o.pos.set(NX(-6.8),.3,NZ(2.9));o.rest=false;o.vel.set(0,2,-1.5);o.clean=true;lines.push(`${o.name}. You’re very proud of it.`);if(o.kind==='frisbee')for(const q of qActive('wash'))qProgress(q,1);}
 lines.push('You also washed: '+WASH.extra.join('; ')+'.');if(WASH.extra.some(x=>x.startsWith('a pigeon'))){pigeonsCall(NX(-6.8),NZ(3),1,3);}
 applyLook();persist();showDlg('Laundry’s done',lines.join(' '),[]);buff('ready',0,true);}
function lifeLook(){for(const k in GZ.acc){const a=GZ.acc[k];if(!a||!a.traverse)continue;a.scale&&a.scale.setScalar(SAVE.shrunk&&SAVE.shrunk[k]?.55:1);if(SAVE.pinked&&SAVE.pinked[k]&&!a.userData.pinked){a.userData.pinked=1;a.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0xff8fc4),.75);}});}}}
/* ---------- morning routine, the TV, the speaker, the roomba ---------- */
const MORNING={day:-1,done:{}};
function morningStep(k){if(MORNING.day!==G.day){MORNING.day=G.day;MORNING.done={};}MORNING.done[k]=1;if(Object.keys(MORNING.done).length>=2&&G.time<12&&!has('ready')){buff('ready',600);}}
function knockMug(){const m=FURN.mug;if(!m||m.userData.down)return false;if(Math.hypot(goose.pos.x-m.position.x,goose.pos.z-m.position.z)>1.4)return false;m.userData.down=1;m.position.y=.06;m.rotation.z=Math.PI/2;sNoise(m.position,{len:.25,type:'highpass',f:2500,vol:.4});toast('<em>Morning coffee.</em>You can’t drink coffee. You knocked it off the table instead. Refreshing.');morningStep('coffee');setTimeout(()=>{m.userData.down=0;m.position.y=.51;m.rotation.z=0;},60000);return true;}
function tvDlg(){morningStep('tv');const p=POSTS.slice(-3).reverse();showDlg('Channel 5 · Local News',p.length?p.map(x=>`${x.author}: ${x.text}`).join('  ·  '):'Tonight: a goose. More at eleven. Also at nine, ten and midnight. It’s all goose.',[]);}
function furnUpdate(dt){const rb=FURN.rb;if(rb){const gd=Math.hypot(goose.pos.x-rb.g.position.x,goose.pos.z-rb.g.position.z);if(gd<1.6){rb.flee=2;}rb.a+=dt*(rb.flee>0?2.5:.6);rb.flee-=dt;const sp=rb.flee>0?2.2:.5;rb.g.position.x+=Math.sin(rb.a)*sp*dt;rb.g.position.z+=Math.cos(rb.a*1.3)*sp*dt;rb.g.position.x=clamp(rb.g.position.x,NX(-7),NX(-1.5));rb.g.position.z=clamp(rb.g.position.z,NZ(-3),NZ(3));rb.g.rotation.y=rb.a;
  if(gd<1.6&&G.t>(G.rbT||0)){G.rbT=G.t+12;toast(pick(['<em>The Roomba.</em>You chased it. Neither of you won.','<em>The Roomba.</em>It bumped into you. You honked. It apologized, in beeps.']));}}
 if(SAVE.furn.includes('speaker')&&AC&&G.t>(G.spkT||0)&&Math.hypot(goose.pos.x-NEST.x,goose.pos.z-NEST.z)<12){G.spkT=G.t+rand(35,60);sHonk(.3,.25);toast('<em>Smart speaker</em>“Now playing: Honk (Extended Mix).”');}
 if(SAVE.nest>=3&&!SHELDON.follow){SHELDON.home.set(NX(-3.6),0,NZ(2.2));}
 if(NESTG[3]&&NESTG[3].children[1]){NESTG[3].children[0].visible=!SAVE.lien;NESTG[3].children[1].visible=!SAVE.lien;}}
/* ---------- dinner party ---------- */
const PARTY={t:0,saved:null};
function hostParty(){if(PARTY.t>0)return;if(!spend(20))return;PARTY.t=45;const crew=WILD.filter(a=>a.crew).concat(FRIENDS);PARTY.saved=crew.map(a=>[a,a.home.clone()]);
 crew.forEach((a,i)=>{const an=i/crew.length*Math.PI*2;const x=NX(-6.5)+Math.cos(an)*1.8,z=NZ(-1.5)+Math.sin(an)*1.5;a.home.set(x,0,z);a.pos.set(x+rand(-1,1),0,z+rand(-1,1));if(a.wp)a.wp={x,z};puff(V(a.pos.x,.4,a.pos.z),4,0xffffff);});
 toast('<em>Dinner party!</em>The crew showed up. Bev brought a casserole. It’s wood.');post('Westhaven Neighbors (Admin)','There is a dinner party at the goose’s nest. A cow is there. Nobody invited the cow. The cow invited itself.');for(const q of qActive('party'))qProgress(q,1);}
function partyUpdate(dt){if(PARTY.t<=0)return;PARTY.t-=dt;if(Math.random()<dt*.5){const a=pick(PARTY.saved)[0];sayText(a,pick(['*eats bread off the floor*','Pass the bread. The floor bread.','This is the best night of my life. — Pistachio','I brought wine. It’s pond water. — Bev','Moo. (Thank you for having me.)','*chitters with mouth full*']));}
 if(dist(goose.pos,V(NX(-6.5),0,NZ(-1.5)))<5){LF.hunger=Math.min(100,LF.hunger+dt*1.5);}
 if(PARTY.t<=0){for(const [a,h] of PARTY.saved)a.home.copy(h);PARTY.saved=null;buff('party',600);toast('<em>Party’s over.</em>Everyone left. The floor is spotless. They ate the floor bread.');}}
/* ---------- Burger Barn shift ---------- */
const SHIFT={on:false,t:0,served:0,scared:0,cust:null,pool:[]};
for(let i=0;i<3;i++){const h=makeHuman({skin:pick([0xf2d0b5,0xc68b59,0x8a5a3c,0xe0b18f]),shirt:pick([0x2e86c1,0xc0392b,0x27ae60,0x8e44ad,0xf1c40f]),pants:pick([0x2b2b2b,0x3e5f9a,0x5a4a3a]),hair:pick([0x1a1410,0x6b4a2f,0xb5651d,0xd8d8d8])});h.g.visible=false;SHIFT.pool.push({h,pos:V(),rot:0,spd:0,name:'Customer',h2:1.9,sayCD:0,bubbleT:0,state:'in'});}
const WINDOW={x:86.2,z:-9};
function startShift(){SHIFT.on=true;SHIFT.t=50;SHIFT.served=0;SHIFT.scared=0;goose.pos.set(84.8,0,-9);goose.h=Math.PI/2;toast('<em>Shift started.</em>Click to serve customers at the window. Do NOT honk at them. 50 seconds.');}
function shiftUpdate(dt){if(!SHIFT.on)return;SHIFT.t-=dt;
 for(const c of SHIFT.pool){if(!c.h.g.visible)continue;let tx,tz;if(c.state==='in'){tx=WINDOW.x+.6;tz=WINDOW.z;}else{tx=89;tz=-34;}walk(c,tx,tz,c.state==='flee'?4.5:2.3,dt);c.h.g.position.copy(c.pos);c.h.g.rotation.y=c.rot;animHuman(c.h,dt,c.spd>.2?'walk':'idle',c.spd,G.t);
  if(c.state==='in'&&Math.hypot(c.pos.x-tx,c.pos.z-tz)<.5){c.rot=-Math.PI/2;if(c.sayCD<=0){sayText(c,pick(['One burger please. …Is that a goose?','Can I get a… why is a goose working here?','Number 4, no pickles. Hi, goose.','Do you have anything that isn’t bread?']));c.sayCD=99;}}
  if(c.state!=='in'&&Math.hypot(c.pos.x-89,c.pos.z+34)<1.5){c.h.g.visible=false;}}
 if(!SHIFT.pool.some(c=>c.h.g.visible&&c.state==='in')&&SHIFT.t>4&&G.t>(SHIFT.next||0)){const c=SHIFT.pool.find(c=>!c.h.g.visible);if(c){c.h.g.visible=true;c.state='in';c.pos.set(88.6,0,-19);c.sayCD=0;SHIFT.next=G.t+1.5;}}
 if(SHIFT.t<=0){SHIFT.on=false;for(const c of SHIFT.pool)c.h.g.visible=false;const pay=Math.max(0,SHIFT.served*6-2);SAVE.shifts+=SHIFT.served;addCash(pay,'Paycheck');for(const q of qActive('shift'))if(SHIFT.served>=3)qProgress(q,1);
  showDlg('Gus · Burger Barn',`${SHIFT.served} served, ${SHIFT.scared} scared. ${SHIFT.scared?'You scared the customers. I’m not mad. I’m just a guy watching a goose scare customers.':'Not one honk. I’m proud of you. I don’t know why I said that.'} Paycheck: $${pay} (minus $2 for the uniform you didn’t wear). Real money. Don’t eat it.`,[]);
  if(SAVE.shifts>=10&&!SAVE.eotm){SAVE.eotm=1;post('Burger Barn','Our Employee of the Month is a goose. We were not consulted. We are proud anyway.');}}}
function shiftServe(){if(!SHIFT.on)return false;const c=SHIFT.pool.find(c=>c.h.g.visible&&c.state==='in'&&Math.hypot(c.pos.x-WINDOW.x-.6,c.pos.z-WINDOW.z)<1.2);if(!c){goose.peckT=.25;return true;}c.state='out';SHIFT.served++;sayText(c,pick(['Thanks… goose.','It’s just bread. In a bag. Fine.','Five stars.']),true);sTone(null,880,1100,.08,'sine',.1);goose.peckT=.3;return true;}
function shiftHonk(){if(!SHIFT.on)return;for(const c of SHIFT.pool)if(c.h.g.visible&&c.state==='in'&&dist(c.pos,goose.pos)<6){c.state='flee';SHIFT.scared++;sayText(c,pick(['I JUST WANTED FRIES!','NOPE.','I’m calling corporate!']),true);}}
/* ---------- the gym (Bessie spots you), the spa, therapy ---------- */
const GYM={x:-86,z:72,on:false,t:0,reps:0};{const g=new THREE.Group();g.position.set(GYM.x,0,GYM.z);scene.add(g);box(1.6,.35,.5,M(0x2a2a2a),0,.3,0,g);box(1.9,.05,.05,M(0xb8bec4,{metalness:.8}),0,1,.0,g);for(const s of [-1,1]){cyl(.25,.25,.08,M(0x111111),s*.85,1,0,g,14).rotation.z=Math.PI/2;box(.06,1,.06,M(0x555555),s*.6,.5,-.2,g);}addCol(GYM.x-.8,GYM.x+.8,GYM.z-.25,GYM.z+.25,.48);
 const t=signTex('BESSIE’S BARNYARD GYM','#2a2a2a','#f2c230',1024,150,'900 86px Impact, Arial');const p=mesh(new THREE.PlaneGeometry(3,.45),new THREE.MeshStandardMaterial({map:t}),GYM.x,1.9,GYM.z-.6,scene,false);box(.06,1.9,.06,M(0x5a4a3a),GYM.x-1.4,.95,GYM.z-.62);box(.06,1.9,.06,M(0x5a4a3a),GYM.x+1.4,.95,GYM.z-.62);}
function gymStart(){GYM.on=true;GYM.t=10;GYM.reps=0;goose.pos.set(GYM.x,0,GYM.z+.9);goose.h=Math.PI;toast('<em>Bench press.</em>Mash Space. Lifting is just flapping. 10 seconds.');const b=WILDID.bessie;if(b)sayText(b,'I’ve got you. Spiritually.',true);}
function gymFlap(){GYM.reps++;goose.wingsT=.3;sTone(null,200+GYM.reps*8,220+GYM.reps*8,.05,'triangle',.06);puff(V(goose.pos.x,1,goose.pos.z),1,0xffffff);if(GYM.reps%5===0){const b=WILDID.bessie;if(b)sayText(b,pick(['Light weight. Philosophically.','Feel the burn. The burn is a construct.','Moo! (That means “one more”.)']),true);}}
function gymUpdate(dt){if(!GYM.on)return;GYM.t-=dt;goose.speed=0;if(GYM.t<=0){GYM.on=false;LF.hunger-=12;LF.energy-=10;if(GYM.reps>=15){buff('swole',300);showDlg('Bessie','That was '+GYM.reps+' reps. You are now swole. Being swole is temporary. Like everything. Moo.',[]);}else showDlg('Bessie',`${GYM.reps} reps. That’s not lifting. That’s waving.`,[]);}}
const SPA={x:124.5,z:-86};
function spaDlg(){showDlg('The Westhaven Inn · Day Spa','Full treatment: mud bath, massage, cucumber eye mask. $30. No refunds. No bread. No geese. (They make an exception.)',[[`Treat yourself ($${priceOf(30)})`,()=>{if(!spendCash(30,'The spa'))return;const f=$('fade');f.style.opacity=1;setTimeout(()=>{f.style.opacity=0;LF.hyg=100;LF.energy=Math.min(100,LF.energy+30);LF.hunger=Math.min(100,LF.hunger+12);buff('relaxed',600,true);showDlg('Day Spa','They put cucumbers over your eyes. You ate the cucumbers. They put more cucumbers. You ate those too. You feel incredible. Hygiene: immaculate.',[]);},900);}]]);}
const THERAPY=['“I want revenge on a swan.” The owl writes something down. You lean over to see. It says “honk.”','“My lawyer keeps making my sentences longer.” “And how does that make you feel?” You honk. The owl writes “honk.”','“I think my friends are hiding something.” The owl pauses. Writes “honk.” Underlines it twice.','“I can’t do laundry.” “Nobody can, really.” He writes “honk.”','You lie on the couch and say nothing for 45 minutes. The owl says this is a breakthrough. He wrote “honk.”'];
function therapyDlg(a){showDlg('Dr. Featherstone · Licensed Therapist (Owls)','Please. Lie down. Tell me what’s been on your mind. Sessions are 20 bread. I take cash, bread, and shiny objects.',[[`Have a session (${priceOf(20)} bread)`,()=>{if(!spend(20))return;setTimeout(()=>{showDlg('Therapy',pick(THERAPY)+' “We’re out of time.”',[]);buff('therapy',900,true);},60);}]]);}
wildActor({id:'featherstone',name:'Dr. Featherstone',sp:'owl',at:[43.5,9.5],giver:true,therapist:true,r:.4,h2:1.1,bio:'Therapist. Owl. Has a fainting couch.'});WILDID.featherstone=WILD[WILD.length-1];
/* ---------- gas & the car wash ---------- */
const PUMPS=[[104,-92],[110,-92],[116,-92]];const WASHBAY={x0:97,x1:103,z0:-110,z1:-102};
{const g=new THREE.Group();scene.add(g);for(const x of [WASHBAY.x0,WASHBAY.x1])for(const z of [WASHBAY.z0,WASHBAY.z1])box(.3,4,.3,M(0x2c5fa8),x,2,z,g);box(6.3,.4,8.3,M(0x2c5fa8),100,4.1,-106,g);
 for(const s of [-1,1])for(const z of [-108,-104]){const br=cyl(.5,.5,3,M(0x3fa9f5,{roughness:1}),100+s*2.4,1.6,z,g,10);g.userData['b'+s+z]=br;}const t=signTex('SUDS-N-GO CAR WASH','#2c5fa8','#ffffff',1024,150,'900 90px Impact, Arial');mesh(new THREE.PlaneGeometry(5,.6),new THREE.MeshStandardMaterial({map:t}),100,3.6,-101.8,g,false);WASHBAY.g=g;}
function fuelInit(c){if(c.fuel===undefined)c.fuel=c.lr?100:c.parked?rand(25,90):rand(35,100);}
function carLifeUpdate(dt){const c=DRV.car;if(!c)return;fuelInit(c);if(c.two&&c.type==='bike'){c.fuel=100;}
 else{c.fuel=Math.max(0,c.fuel-dt*.32*clamp(Math.abs(c.sp)/12,.15,1.6));if(c.fuel<=0){c.sp=clamp(c.sp,-2,2);if(c.vel)c.vel.multiplyScalar(Math.exp(-1.5*dt));if(!c.emptyT||G.t>c.emptyT){c.emptyT=G.t+8;toast('<em>Out of gas.</em>You are a goose in a car with no gas. Push it to the Gas-N-Go, or steal another.','bad');}}}
 for(const [px,pz] of PUMPS)if(Math.hypot(c.pos.x-px,c.pos.z-pz)<3.8&&Math.abs(c.sp)<1&&c.fuel<99&&!c.two){if(!G.fuelMsg||G.t-G.fuelMsg>20){G.fuelMsg=G.t;toast('<em>Filling up.</em>You can’t reach the nozzle. Dottie does it for you. She doesn’t want to talk about it.');}const add=Math.min(100-c.fuel,dt*20);const cost=add/8;if(SAVE.cash>=cost){c.fuel+=add;G.fuelDebt=(G.fuelDebt||0)+cost;if(G.fuelDebt>=1){SAVE.cash-=Math.floor(G.fuelDebt);G.fuelDebt-=Math.floor(G.fuelDebt);}}else if(!G.fuelNo||G.t-G.fuelNo>15){G.fuelNo=G.t;toast('<em>Dottie</em>“We don’t take bread. It’s bread. It’s not money.”','bad');}}
 const inBay=c.pos.x>WASHBAY.x0&&c.pos.x<WASHBAY.x1&&c.pos.z>WASHBAY.z0&&c.pos.z<WASHBAY.z1;if(inBay&&!c.inBay){c.inBay=true;if(SAVE.cash>=5){SAVE.cash-=5;c.dmg=Math.max(0,(c.dmg||0)-40);for(let i=0;i<14;i++)puff(V(c.pos.x+rand(-1.5,1.5),rand(.5,2.5),c.pos.z+rand(-2,2)),1,0xbfe6ff);toast('<em>Car wash. $5.</em>You washed a car you stole. It sparkles. The owner would be proud. You stayed dry. Congratulations.');}else toast('<em>Car wash.</em>$5. You have less than that. The brushes slap the car anyway.');}if(!inBay)c.inBay=false;
 if(WASHBAY.g)for(const k in WASHBAY.g.userData)WASHBAY.g.userData[k].rotation.y+=dt*(inBay?14:2);}
/* ---------- driver's license ---------- */
function licenseHTML(){return `<div class="lic"><div class="lh">STATE OF CONFUSION · DRIVER LICENSE</div><div class="lb"><div class="lp"></div><div><b>NAME</b> Goose<br><b>HEIGHT</b> Goose<br><b>WEIGHT</b> Also goose<br><b>EYES</b> Yes<br><b>CLASS</b> All of them<br><b>RESTRICTIONS</b> Must honk<br><b>ORGAN DONOR</b> Absolutely not</div></div></div>`;}
/* ---------- the Life tab & HUD ---------- */
function lifeHud(){const bar=(id,v)=>{const e=$(id);if(e){e.style.width=clamp(v,0,100)+'%';e.style.background=v<25?'#e74c3c':v<50?'#f2c230':'#7ed97e';}};bar('n_h',LF.hunger);bar('n_e',LF.energy);bar('n_y',LF.hyg);
 const m=moodVal();const bf=Object.keys(BUFF).filter(k=>BUFF[k]>0&&BUFFN[k]).map(k=>BUFFN[k]);const c=DRV.car;
 $('moodl').textContent=`Mood: ${MOODN(m)}`+(bf.length?' · '+bf.join(', '):'');$('vibel').textContent=`Outfit: ${VIBE.name}`+(c&&!c.two?` · Fuel ${Math.round(c.fuel||0)}%`:'')+(LF.hyg<30?' · You stink':'');}
function renderLifeTab(){const m=moodVal();const dirt=Object.keys(SAVE.equip).filter(k=>SAVE.equip[k]).map(k=>{const w=WARD.find(x=>x.id===k)||{name:k};const d=Math.min(100,Math.round(SAVE.dirt[k]||0));return `${esc(w.name)}${SAVE.shrunk[k]?' (shrunk)':''}${SAVE.pinked[k]?' (pink)':''}: ${d>=100?'<b style="color:#e74c3c">FILTHY, bonus off</b>':d+'% dirty'}`;}).join('<br>')||'Nothing. You are wearing nothing. You are a goose.';
 $('lifep').innerHTML=`<div class="mi"><h4>How you’re doing</h4><p>Hunger ${Math.round(LF.hunger)} · Sleep ${Math.round(LF.energy)} · Hygiene ${Math.round(LF.hyg)} · Mood: <b>${MOODN(m)}</b> (${Math.round(m)})</p><div class="rw">Eat food (R), sleep in your nest (Z), bathe at a birdbath or the spa. Happy geese earn 25% more bread from chaos. Grumpy geese honk on their own.</div></div>
 <div class="mi"><h4>Outfit: ${esc(VIBE.name)}</h4><p>${esc(VIBE.txt)}</p><div class="rw">Prices ×${priceMul().toFixed(2)} · Attention ×${attnMul().toFixed(2)}</div></div>
 <div class="mi"><h4>Laundry</h4><p>${dirt}</p><div class="rw">${SAVE.furn.includes('washer')?'Washer is at your nest (T).':'Buy a washer & dryer from the NESTIA catalog (your mailbox).'}</div></div>
 <div class="mi"><h4>Mail & bills</h4><p>${SAVE.mail.length} unread · ${SAVE.unpaid.length} unpaid${SAVE.lien?' · LIEN ON YOUR HOT TUB':''}</p><div class="rw">Bills are paid in cash. Mailbox is next to your nest. Jury duty and taxes are handled at City Hall.</div></div>
 <div class="mi"><h4>Places to be a person</h4><p>Park benches: sit (Z) and feed pigeons (Click). Burger Barn drive-thru window: work a shift (T). Bessie’s Barnyard Gym at the farm (T). Westhaven Inn spa (T at the motel door). Dr. Featherstone, therapist, outside the office tower (T). Gas-N-Go: park at a pump to refuel. Suds-N-Go car wash: drive through.</div></div>${licenseHTML()}`;}
/* ---------- glue ---------- */
function lifeTalk(){if(INSIDE||G.prison)return false;const g=goose.pos;
 if(Math.hypot(g.x-MAILBOX.x,g.z-MAILBOX.z)<1.8){mailboxDlg();return true;}
 if(SAVE.furn.includes('washer')&&Math.hypot(g.x-NX(-6.8),g.z-NZ(3.8))<2.2){laundryDlg();return true;}
 if(SAVE.furn.includes('tv')&&Math.hypot(g.x-NX(-7.6),g.z-NZ(.6))<2){tvDlg();return true;}
 if(SAVE.furn.includes('table')&&Math.hypot(g.x-NX(-6.5),g.z-NZ(-1.5))<2.2){showDlg('Dining table','Host a dinner party for the crew? Costs 20 bread in floor bread.',[['Host a dinner party',hostParty],['Not tonight',()=>{}]]);return true;}
 if(Math.hypot(g.x-WINDOW.x,g.z-WINDOW.z)<3&&!SHIFT.on){showDlg('Gus · Burger Barn','You want a job? Okay. It’s a 50-second shift. Click to serve. Do not honk at the customers. I mean it. I can tell you’re going to.',[['Clock in',startShift],['No thanks',()=>{}]]);return true;}
 if(Math.hypot(g.x-GYM.x,g.z-GYM.z)<2.2&&!GYM.on){gymStart();return true;}
 if(Math.hypot(g.x-SPA.x,g.z-SPA.z)<2.6){spaDlg();return true;}
 if(Math.hypot(g.x-120,g.z-(-55))<5){cityHallTalk();return true;}
 return false;}
function lifePeck(){if(BENCH){tossCrumb();return true;}if(SHIFT.on&&shiftServe())return true;if(knockMug())return true;return false;}
function lifeSit(){if(BENCH){BENCH=null;goose.sit=false;goose.pos.y=.5;return true;}const b=benchNear();if(b&&!goose.air){sitBench(b);return true;}return false;}
function lifePrompt(){if(INSIDE||G.prison||DRV.car)return null;const g=goose.pos;if(BENCH)return '<span class="kbd">Click</span> Toss a crumb (1 bread) · <span class="kbd">Z</span> Stand up';if(SHIFT.on)return `<span class="kbd">Click</span> Serve · ${Math.ceil(SHIFT.t)}s left · ${SHIFT.served} served`;if(GYM.on)return `<span class="kbd">Space</span> LIFT · ${GYM.reps} reps · ${Math.ceil(GYM.t)}s`;
 if(benchNear())return '<span class="kbd">Z</span> Sit on the bench (feed pigeons)';if(Math.hypot(g.x-MAILBOX.x,g.z-MAILBOX.z)<1.8)return `<span class="kbd">T</span> Check the mail${SAVE.mail.length?` (${SAVE.mail.length} new)`:''}`;
 if(SAVE.furn.includes('washer')&&Math.hypot(g.x-NX(-6.8),g.z-NZ(3.8))<2.2)return WASH.state==='idle'?'<span class="kbd">T</span> Do laundry (badly)':`Laundry running · ${Math.ceil(WASH.t)}s`;
 if(FURN.mug&&Math.hypot(g.x-FURN.mug.position.x,g.z-FURN.mug.position.z)<1.4&&!FURN.mug.userData.down)return '<span class="kbd">Click</span> Knock your coffee off the table';
 if(SAVE.furn.includes('tv')&&Math.hypot(g.x-NX(-7.6),g.z-NZ(.6))<2)return '<span class="kbd">T</span> Watch the local news';if(SAVE.furn.includes('table')&&Math.hypot(g.x-NX(-6.5),g.z-NZ(-1.5))<2.2)return '<span class="kbd">T</span> Host a dinner party (20 bread)';
 if(Math.hypot(g.x-WINDOW.x,g.z-WINDOW.z)<3)return '<span class="kbd">T</span> Work a shift at Burger Barn';if(Math.hypot(g.x-GYM.x,g.z-GYM.z)<2.2)return '<span class="kbd">T</span> Bench press (Bessie spots you)';if(Math.hypot(g.x-SPA.x,g.z-SPA.z)<2.6)return '<span class="kbd">T</span> Day spa (30 bread)';
 if(Math.hypot(g.x-120,g.z+55)<5)return '<span class="kbd">T</span> City Hall (jury duty, taxes)';const bb=BIRDBATHS.find(b=>Math.hypot(g.x-b.x,g.z-b.z)<1.6);if(bb)return LF.hyg<95?'Hop in to take a bath':'Birdbath (you’re already clean)';return null;}
const BIRDBATHS=[{x:-28.5,z:-35.4}];
function bathTick(dt){for(const b of BIRDBATHS)if(Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)<.7&&goose.pos.y>.7){if(LF.hyg<100){LF.hyg=Math.min(100,LF.hyg+dt*25);if(Math.random()<dt*6)puff(V(b.x,1,b.z),1,0xbfe6ff);if(LF.hyg>=99&&!G.bathMsg){G.bathMsg=1;toast('<em>Bath time.</em>You used a tiny towel afterward. Nobody knows where you got it.');}}}else if(LF.hyg<90)G.bathMsg=0;}
function lifeUpdate(dt){lifeTick(dt);pigeonsUpdate(dt);laundryUpdate(dt);furnUpdate(dt);partyUpdate(dt);shiftUpdate(dt);gymUpdate(dt);carLifeUpdate(dt);bathTick(dt);if(BENCH){if(!goose.sit)BENCH=null;else{goose.pos.set(BENCH.x,.5,BENCH.z);goose.speed=0;}}}
// new quests for new things
QUESTS.push({id:'g4',g:'gloria',t:'Feed the Birds',a:'Sit on a park bench and feed my people. Fifteen crumbs. You’ll get hungry. You’re a bird too. Push through.',d:'My people are fed. You are hungry. That’s the circle of life.',type:'feed',p:{n:15},r:30},
 {id:'b3',g:'bev',t:'Housewarming',a:'Nice nest. Now act like you live there. Buy a dining table from the catalog and host a dinner party. I’ll bring a casserole.',d:'Great party. My casserole was a log. Nobody ate it. Respect.',type:'party',p:{},r:40},
 {id:'w3',g:'whiskers',t:'Employee of the Month',a:'I had a job once. Hated it. You should get one. Work a shift at Burger Barn and serve at least three people.',d:'You have a job. I feel nothing. Thank you.',type:'shift',p:{},r:35},
 {id:'p4',g:'pistachio',t:'SPIN CYCLE',a:'Put a frisbee in a washing machine. I need to know what happens. I NEED TO KNOW.',d:'IT’S CLEAN?! WHAT?! INCREDIBLE!',type:'wash',p:{},r:25});
for(const q of QUESTS.slice(-4))(QBY[q.g]=QBY[q.g]||[]).push(q);

let refuseT=0;function shopAllows(I){if(I===PAWN&&VIBEID==='naked'){if(G.t>refuseT){refuseT=G.t+6;toast('<em>Vic</em>“No shirt, no shoes, no service. You have neither. You’re a goose.” Put something on.','bad');}return false;}if(I===THREADS&&VIBEID==='naked'&&G.t>refuseT){refuseT=G.t+30;toast('<em>Paulette</em>“No shirt? That’s the whole point. Come in.”');}return true;}

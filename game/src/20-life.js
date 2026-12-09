/* ---------- outfits: how people read you ---------- */
const VIBES={naked:{name:'Unclothed',price:1,attn:.85,txt:'Nobody looks twice. Some shops won’t let you in.'},formal:{name:'Old money',price:1.2,attn:.6,txt:'Security ignores you. Prices are higher, since you can clearly afford it.'},
 criminal:{name:'Known criminal',price:1,attn:1.5,txt:'Everyone keeps an eye on you. Vic pays a little more.'},vacation:{name:'Tourist',price:1.15,attn:.9,txt:'Tourist pricing. People assume you’re lost.'},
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
const NAR={hunger:'You’re hungry. Eat something (R).',energy:'You’re exhausted. Sleep in your nest (Z).',hyg:'You smell. People nearby have noticed.'};
const narrated={};
function lifeEat(o){const v=FOODV[o.kind]||15;healGoose(v*.8);LF.hunger+=v;if(o.kind==='roll'&&Math.random()<.6){buff('hiccups',25);}
 
 if(LF.hunger>115){buff('coma',30);LF.hunger=100;}LF.hunger=Math.min(110,LF.hunger);}
function moodVal(){let m=(Math.min(100,LF.hunger)+LF.energy+LF.hyg)/3;if(has('rested'))m+=10;if(has('sleptin'))m+=5;if(has('relaxed'))m+=15;if(has('zen'))m+=12;if(has('therapy'))m+=25;if(has('ready'))m+=10;if(has('party'))m+=25;if(has('groggy'))m-=10;if(has('hiccups'))m-=5;
 const dirty=Object.keys(SAVE.equip).some(k=>SAVE.equip[k]&&(SAVE.dirt[k]||0)>=100);if(dirty)m-=8;if(SAVE.furn.includes('portrait'))m+=4;return clamp(m,0,100);}
const MOODN=m=>m>=80?'Delighted':m>=65?'Content':m>=45?'Okay':m>=30?'Irritable':'Grumpy';
function lifeSpeedMul(){return (LF.hunger<20?.85:1)*(has('coma')?.6:1)*(LF.energy<15?1-.07*modv('tiredSlow'):1)*(has('groggy')?1-.05*modv('tiredSlow'):1)*(has('sleptin')?1.04:1)*(has('rested')?1.1:1)*(has('swole')?1.05:1)*(has('caff')?1.08:1)*(G.nodT>0?Math.max(.15,1-.6*modv('tiredSlow')):1);}
let lifeT=0,lastWake=false,lifeDay=null,neglectDay=-1;
function lifeTick(dt){for(const k in BUFF)if(BUFF[k]>0)BUFF[k]-=dt;
 VIBEID=calcVibe();VIBE=VIBES[VIBEID];G.attn=attnMul();
 const g=goose;const act=(g.air?1.3:1)*(Math.abs(g.speed)>4?1.2:1)*(DRV.car?.8:1);const gh=dt*(G.hourRate??1/120);
 if(!g.sleep){LF.hunger-=gh*11*act*modv('hunger');LF.energy-=gh*4*modv('tireRate')*(g.air?1.3:1)*(G.time<6||G.time>22?1.15:1);}
 else{const tier=SAVE.nest+(SAVE.furn.includes('comforter')?1:0)+(HOME&&HOME.own?2:0);if(LF.energy>=99.5)G.sleepIn=(G.sleepIn||0)+gh;LF.energy=Math.min(100,LF.energy+gh*(11+tier*2));LF.hunger-=gh*3;}
 if(G.prison){if(['breakfast','lunch','dinner'].includes(G.prison.period)&&pIn('mess'))LF.hunger=Math.min(100,LF.hunger+dt*4);LF.hyg=Math.min(100,LF.hyg+dt*.05);}
 else{if(g.swim){LF.hyg=LF.hyg<70?LF.hyg+dt*3:LF.hyg;for(const k in SAVE.equip)if(SAVE.equip[k])SAVE.dirt[k]=(SAVE.dirt[k]||0)+gh*6;}
  else LF.hyg-=gh*.95;if(g.hidden&&!g.swim){LF.hyg-=gh*4;}for(const f of FIRES)if(Math.hypot(f.x-g.pos.x,f.z-g.pos.z)<5)LF.hyg-=gh*10;}
 for(const k in SAVE.equip)if(SAVE.equip[k]&&k!=='jumpsuit'){const before=SAVE.dirt[k]||0;SAVE.dirt[k]=before+gh*1.4;if(before<100&&SAVE.dirt[k]>=100){const w=WARD.find(x=>x.id===k);toast(`<em>Filthy.</em>Your ${esc(w?w.name:k)} is too dirty to work. Its bonus stopped. Do laundry.`,'bad');}}
 LF.hunger=clamp(LF.hunger,0,110);LF.energy=clamp(LF.energy,0,100);LF.hyg=clamp(LF.hyg,0,100);
 // waking up
 if(!lastWake&&g.sleep)G.sleepIn=0;if(lastWake&&!g.sleep&&(G.sleepIn||0)>=1){buff('sleptin',480);LF.hunger=Math.max(0,LF.hunger-4);}if(lastWake&&!g.sleep){const t=SAVE.nest+(SAVE.furn.includes('comforter')?1:0);if(t<=1&&!G.prison)buff('groggy',90);else if(t>=3)buff('rested',300);}lastWake=g.sleep;
 // narration
 for(const k of ['hunger','energy','hyg']){if(LF[k]<25&&!narrated[k]){narrated[k]=1;toast(`<em>${k==='hyg'?'Hygiene':k==='hunger'?'Hunger':'Sleep'}</em>${NAR[k]}`,'bad');}if(LF[k]>40)narrated[k]=0;}
 // effects
 if(has('hiccups')&&!g.sleep&&G.t>(G.hicT||0)){G.hicT=G.t+rand(2.5,4.5);sTone(g.pos,700,500,.08,'square',.12);g.vy=Math.max(g.vy,g.air?g.vy:1.6);if(!g.air){g.air=true;}}
 const m=moodVal();
 if(m<30&&!G.prison&&!g.sit&&!g.sleep&&G.t>(G.grumpT||0)){G.grumpT=G.t+rand(16,28);doHonk(1);toast('<em>Grumpy.</em>You honked at nobody in particular.');}
 if(LF.energy<25&&!DRV.car&&!g.sit&&!g.sleep&&modv('tiredSlow')>0&&G.t>(G.lampT||0)){G.lampT=G.t+rand(20,35);const lp=Math.random()<.6;doHonk(1);toast(lp?'<em>Tired.</em>You honked at a lamppost. It didn’t flinch.':'<em>Tired.</em>You honked at nothing. Nothing honked back.');}
 G.nodT=Math.max(0,(G.nodT||0)-dt);if(LF.energy<8&&modv('tiredSlow')>0&&G.t>(G.nodNext||0)&&!g.sleep&&!g.sit){G.nodNext=G.t+rand(45,75);G.nodT=1.5;toast(DRV.car?'<em>You nodded off at the wheel.</em>Briefly. Very briefly. The car didn’t.':'<em>You nodded off.</em>Standing up. In public.','bad');if(DRV.car)DRV.car.yawV=(DRV.car.yawV||0)+rand(-1.5,1.5);}
 if(LF.hyg<30&&!G.prison&&Math.random()<dt*2.5)stinkPuff(g);
 if(lifeDay===null)lifeDay=G.day;if(G.day!==lifeDay){lifeDay=G.day;newMorning();}
 const low=['hunger','energy','hyg'].filter(k=>LF[k]<20).length;if(low>=2&&neglectDay!==G.day){neglectDay=G.day;post('Westhaven Neighbors (Admin)',pick(['Has anyone seen the goose eat lately? Asking for a concerned neighbor.','The goose looks rough. Like, emotionally. Someone check on it. Not me.','I saw the goose asleep standing up outside the diner. Should we… do something? (No.)']));}
 lifeT-=dt;if(lifeT<=0){lifeT=5;persist();}}
/* ---------- the nest gets furniture: the NESTIA catalog ---------- */
const CATALOG=[['stove','Range & oven',55,'Four burners. Gas.'],['washer','Washer & dryer',60,'Front-load set.'],['comforter','Down-alternative comforter',25,'100% polyester fill. Sleep one tier better.'],['pillows','Luxury pillows (set of 2)',30,'100% goose down.'],['table','Dining table',40,'Seats six. For dinner parties.'],['coffee','Coffee table & mug',15,'Solid oak. Mug included.'],['tv','42-inch TV',50,'Local channels included.'],['paper','Newspaper subscription',10,'The Westhaven Gazette, delivered daily.'],['portrait','Family portrait',20,'Framed. Mood +.'],['sign','“Live, Laugh, Love” sign',10,'Wall decor.'],['speaker','Smart speaker',35,'Voice assistant.'],['roomba','Robot vacuum',45,'Self-charging.']];
const FURN={};const NX=x=>FO.x+x,NZ=z=>FO.z+z;
const FCOL={},FCOL0={};
function buildFurn(id){if(FURN[id])return;const n0=CL.length;buildFurn0(id);FCOL[id]=CL.slice(n0);FCOL0[id]=FCOL[id].map(c=>({x0:c.x0,x1:c.x1,z0:c.z0,z1:c.z1}));furnPivot(id);furnApply(id);}
function buildFurn0(id){if(FURN[id])return;const g=new THREE.Group();scene.add(g);FURN[id]=g;
 if(id.startsWith('md_')){mdFurn(id,g);return;}
 if(id==='washer'){for(const [x,hx] of [[-6.2,0],[-7.4,1]]){const b=box(1,1.05,.9,M(0xf2f2f2,{roughness:.3}),NX(x),.53,NZ(3.8),g);const d=mesh(new THREE.CircleGeometry(.3,16),M(hx?0x3a3a3a:0x2a4a6a,{roughness:.05,metalness:.5}),NX(x),.55,NZ(3.34),g,false);d.rotation.y=Math.PI;addCol(NX(x)-.5,NX(x)+.5,NZ(3.35),NZ(4.25),1.05);}FURN.washerBody=g.children[0];}
 if(id==='table'){box(1.8,.08,1.1,M(0x8a6a4a),NX(-6.5),.75,NZ(-1.5),g);for(const sx of [-.8,.8])for(const sz of [-.45,.45])box(.07,.75,.07,M(0x6a4a3a),NX(-6.5+sx),.37,NZ(-1.5+sz),g);for(let i=0;i<4;i++)cyl(.16,.16,.02,M(0xf4f4f4),NX(-7.1+i*.4),.8,NZ(-1.5),g,12);addCol(NX(-7.4),NX(-5.6),NZ(-2.05),NZ(-.95),.8);}
 if(id==='coffee'){box(1,.06,.6,M(0x6a4a3a),NX(-2.2),.42,NZ(3),g);for(const sx of [-.4,.4])box(.06,.42,.5,M(0x5a3a2a),NX(-2.2+sx),.21,NZ(3),g);FURN.mug=cyl(.06,.05,.12,M(0xc0392b),NX(-2),.51,NZ(3),scene,10);addCol(NX(-2.7),NX(-1.7),NZ(2.7),NZ(3.3),.45);}
 if(id==='tv'){box(1.4,.5,.4,M(0x3a2a1e),NX(-7.6),.25,NZ(1),g);const sc=ctex(256,144,(c,w,h)=>{c.fillStyle='#1d2b4a';c.fillRect(0,0,w,h);c.fillStyle='#c0201e';c.fillRect(0,h-34,w,34);c.fillStyle='#fff';c.font='bold 22px Arial';c.fillText('BREAKING: GOOSE',10,h-10);c.font='bold 18px Arial';c.fillText('CHANNEL 5',10,26);},false);
  const t=mesh(new THREE.PlaneGeometry(1.2,.68),new THREE.MeshBasicMaterial({map:sc}),NX(-7.6),.9,NZ(.78),g,false);box(1.26,.74,.06,M(0x111111),NX(-7.6),.9,NZ(.82),g);t.rotation.y=Math.PI;addCol(NX(-8.3),NX(-6.9),NZ(.8),NZ(1.2),.5);}
 if(id==='portrait'){const t=ctex(128,160,(c,w,h)=>{c.fillStyle='#e8dcc0';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.ellipse(64,104,34,30,0,0,7);c.fill();c.fillRect(56,40,16,60);c.beginPath();c.arc(64,40,14,0,7);c.fill();c.fillStyle='#f08a1c';c.beginPath();c.moveTo(76,40);c.lineTo(92,44);c.lineTo(76,48);c.fill();c.fillStyle='#000';c.fillRect(66,35,4,4);c.font='bold 13px Georgia';c.fillText('THE FAMILY',22,150);},false);
  box(.9,1.1,.06,M(0x8a6a3a),NX(-7.5),1.2,NZ(-3.2),g);const p=mesh(new THREE.PlaneGeometry(.78,.98),new THREE.MeshStandardMaterial({map:t}),NX(-7.5),1.2,NZ(-3.16),g,false);for(const sx of [-.35,.35]){const l=box(.05,1.3,.05,M(0x6a4a3a),NX(-7.5+sx),.6,NZ(-3.3),g);l.rotation.x=-.15;}}
 if(id==='sign'){const t=signTex('LIVE · LAUGH · LOVE','#f4efe4','#3a2a1e',1024,170,'italic 700 90px Georgia');box(.06,.9,.06,M(0x6a4a3a),NX(-5.5),.45,NZ(-3.6),g);mesh(new THREE.PlaneGeometry(1.6,.27),new THREE.MeshStandardMaterial({map:t}),NX(-5.5),1,NZ(-3.57),g,false);}
 if(id==='speaker'){cyl(.09,.09,.22,M(0x2a2a2e),NX(-.8),.11,NZ(-2.6),g,16);cyl(.08,.08,.01,new THREE.MeshStandardMaterial({color:col(0x2ec4ff),emissive:col(0x2ec4ff),emissiveIntensity:1}),NX(-.8),.225,NZ(-2.6),g,16);}
 if(id==='roomba'){const r=new THREE.Group();cyl(.22,.22,.08,M(0x2a2a2e,{metalness:.4}),0,.05,0,r,20);cyl(.05,.05,.02,new THREE.MeshStandardMaterial({color:col(0x2ecc40),emissive:col(0x2ecc40),emissiveIntensity:1}),0,.1,.1,r,10);r.position.set(NX(-4),0,NZ(0));scene.add(r);FURN.rb={g:r,a:0,x:-4,z:0,flee:0};}
 if(id==='stove'){const w=M(0xeeeeee,{roughness:.35});box(.9,.9,.7,w,NX(-4.6),.45,NZ(3.8),g);box(.9,.04,.7,M(0x1a1a1a),NX(-4.6),.92,NZ(3.8),g);for(const sx of [-.2,.2])for(const sz of [-.15,.15])cyl(.09,.09,.02,M(0x333333),NX(-4.6+sx),.95,NZ(3.8+sz),g,12);box(.6,.35,.02,M(0x111111,{roughness:.1}),NX(-4.6),.45,NZ(3.44),g);box(.9,.18,.08,w,NX(-4.6),1.0,NZ(4.12),g);addCol(NX(-5.05),NX(-4.15),NZ(3.45),NZ(4.15),.95);}
 if(id==='paper'){}
 if(id==='comforter'){const c=mesh(new THREE.CircleGeometry(.5,20),M(0x6bcbff,{roughness:1}),NEST.x,.17,NEST.z,g,false);c.rotation.x=-Math.PI/2;}}
for(const id of SAVE.furn)buildFurn(id);
const MAILBOX=(()=>{const g=new THREE.Group();g.position.set(NX(.4),0,NZ(-3));scene.add(g);cyl(.04,.04,1,M(0x5a4a3a),0,.5,0,g,6);box(.3,.25,.45,M(0x444b55,{metalness:.5}),0,1.1,0,g);const flag=box(.03,.25,.06,M(0xc0392b),.17,1.2,.1,g);addCol(NX(.4)-.2,NX(.4)+.2,NZ(-3)-.25,NZ(-3)+.25,1.3);return {g,flag,x:NX(.4),z:NZ(-3)};})();
const NOHOMEOK=['comforter','pillows','paper'];
function buyFurn(id){const it=CATALOG.find(c=>c[0]===id);if(SAVE.furn.includes(id)){toast('<em>Already own it.</em>');return false;}if(!HOME.own&&!NOHOMEOK.includes(id)){toast('<em>No house.</em>NESTIA does not deliver furniture to a pond. Buy a home first: Sterling Realty, downtown.','bad');return false;}if(!spendCash(it[2],'NESTIA'))return;
 if(id==='pillows'){setTimeout(()=>{addCash(priceOf(it[2]),'Refund: pillows recalled');showDlg('Luxury pillows','The pillows arrive. The tag reads “100% GOOSE DOWN.” You return them. You also file a formal complaint with the manufacturer. Three weeks later, they issue a nationwide recall and a written apology.',[]);buff('therapy',120,true);},500);return;}
 SAVE.furn.push(id);persist();buildFurn(id);puff(V(NEST.x-4,.5,NEST.z),10,0xe9e3d6);toast(`<em>Delivered: ${esc(it[1])}</em>${esc(it[3])}`);}
function catalogDlg(){magazineOpen();}
function catalogDlgOld(page=0){const per=7,sl=CATALOG.slice(page*per,page*per+per);const opts=sl.map(([id,nm,pr,desc])=>[SAVE.furn.includes(id)?`${nm} — owned`:`${nm} — $${priceOf(pr)} · ${desc}`,()=>buyFurn(id)]);
 if(CATALOG.length>(page+1)*per)opts.push(['More…',()=>setTimeout(()=>catalogDlg(page+1),50)]);else if(page)opts.push(['Back',()=>setTimeout(()=>catalogDlg(0),50)]);
 showDlg('NESTIA Home Catalog','Flat-pack furniture. Assembly required. Free delivery.',opts);}
/* ---------- the NESTIA catalog, in first person: an open magazine on the ground, the goose's bill in view ---------- */
const MAG={on:false,spread:0,busy:false};
const MAGART={ // little line drawings for each product (SVG, 120×90)
 stove:'<rect x="25" y="20" width="70" height="62" rx="4" fill="#eee" stroke="#333" stroke-width="2"/><rect x="25" y="16" width="70" height="8" fill="#222"/><circle cx="42" cy="12" r="5" fill="#555"/><circle cx="78" cy="12" r="5" fill="#555"/><rect x="34" y="40" width="52" height="32" rx="3" fill="#222"/><circle cx="40" cy="30" r="3" fill="#888"/><circle cx="52" cy="30" r="3" fill="#888"/><circle cx="68" cy="30" r="3" fill="#888"/><circle cx="80" cy="30" r="3" fill="#888"/>',
 washer:'<rect x="10" y="18" width="46" height="62" rx="4" fill="#f4f4f4" stroke="#333" stroke-width="2"/><circle cx="33" cy="52" r="16" fill="#2a4a6a" stroke="#999" stroke-width="3"/><rect x="64" y="18" width="46" height="62" rx="4" fill="#f4f4f4" stroke="#333" stroke-width="2"/><circle cx="87" cy="52" r="16" fill="#3a3a3a" stroke="#999" stroke-width="3"/><rect x="16" y="24" width="20" height="5" fill="#bbb"/><rect x="70" y="24" width="20" height="5" fill="#bbb"/>',
 comforter:'<path d="M12 60 Q30 30 60 42 Q90 30 108 60 L108 74 Q60 86 12 74Z" fill="#6bcbff" stroke="#2a6a9a" stroke-width="2"/><path d="M24 56 Q60 66 96 56" stroke="#2a6a9a" fill="none"/><path d="M30 66 Q60 74 90 66" stroke="#2a6a9a" fill="none"/>',
 pillows:'<rect x="14" y="34" width="44" height="30" rx="12" fill="#fff" stroke="#999" stroke-width="2"/><rect x="62" y="34" width="44" height="30" rx="12" fill="#fff" stroke="#999" stroke-width="2"/><text x="60" y="84" text-anchor="middle" font-size="9" fill="#a33" font-weight="700">100% GOOSE DOWN</text>',
 table:'<rect x="14" y="34" width="92" height="8" rx="2" fill="#8a6a4a"/><rect x="20" y="42" width="6" height="40" fill="#6a4a3a"/><rect x="94" y="42" width="6" height="40" fill="#6a4a3a"/><ellipse cx="40" cy="31" rx="9" ry="3" fill="#fff" stroke="#bbb"/><ellipse cx="62" cy="31" rx="9" ry="3" fill="#fff" stroke="#bbb"/><ellipse cx="84" cy="31" rx="9" ry="3" fill="#fff" stroke="#bbb"/>',
 coffee:'<rect x="18" y="48" width="84" height="7" rx="2" fill="#6a4a3a"/><rect x="24" y="55" width="6" height="24" fill="#5a3a2a"/><rect x="90" y="55" width="6" height="24" fill="#5a3a2a"/><rect x="66" y="32" width="14" height="16" rx="2" fill="#c0392b"/><path d="M80 36 q7 4 0 8" stroke="#c0392b" stroke-width="3" fill="none"/><path d="M70 28 q3 -6 0 -10 M76 28 q3 -6 0 -10" stroke="#aaa" fill="none"/>',
 tv:'<rect x="14" y="14" width="92" height="54" rx="3" fill="#111"/><rect x="19" y="19" width="82" height="44" fill="#1d2b4a"/><rect x="19" y="50" width="82" height="13" fill="#c0201e"/><text x="60" y="60" text-anchor="middle" font-size="8" fill="#fff" font-weight="800">BREAKING: GOOSE</text><rect x="40" y="70" width="40" height="10" fill="#3a2a1e"/>',
 paper:'<rect x="22" y="16" width="76" height="64" fill="#f4f1e8" stroke="#999"/><text x="60" y="30" text-anchor="middle" font-size="9" font-weight="800" fill="#222">WESTHAVEN GAZETTE</text><line x1="28" y1="34" x2="92" y2="34" stroke="#222"/><rect x="28" y="38" width="30" height="22" fill="#bbb"/><g stroke="#888"><line x1="62" y1="40" x2="92" y2="40"/><line x1="62" y1="46" x2="92" y2="46"/><line x1="62" y1="52" x2="92" y2="52"/><line x1="28" y1="66" x2="92" y2="66"/><line x1="28" y1="72" x2="80" y2="72"/></g>',
 portrait:'<rect x="34" y="10" width="52" height="68" fill="#8a6a3a"/><rect x="39" y="15" width="42" height="58" fill="#e8dcc0"/><ellipse cx="60" cy="58" rx="12" ry="10" fill="#fff"/><rect x="57" y="30" width="6" height="26" fill="#fff"/><circle cx="60" cy="29" r="6" fill="#fff"/><path d="M65 29 l8 2 -8 2z" fill="#f08a1c"/>',
 sign:'<rect x="10" y="30" width="100" height="26" rx="3" fill="#f4efe4" stroke="#3a2a1e" stroke-width="2"/><text x="60" y="48" text-anchor="middle" font-size="11" font-style="italic" font-family="Georgia" fill="#3a2a1e">Live · Laugh · Love</text>',
 speaker:'<rect x="46" y="22" width="28" height="56" rx="13" fill="#2a2a2e"/><ellipse cx="60" cy="24" rx="13" ry="4" fill="#2ec4ff"/><g stroke="#444"><line x1="50" y1="40" x2="70" y2="40"/><line x1="50" y1="48" x2="70" y2="48"/><line x1="50" y1="56" x2="70" y2="56"/></g>',
 roomba:'<ellipse cx="60" cy="56" rx="40" ry="14" fill="#2a2a2e"/><ellipse cx="60" cy="52" rx="40" ry="14" fill="#3a3a3e"/><circle cx="60" cy="48" r="4" fill="#2ecc40"/><path d="M96 40 q10 -10 4 -20" stroke="#999" fill="none" stroke-dasharray="3 3"/>'};
let MAGPAGES=()=>{/* 29z7 adds the studio's props at the back */const C=CATALOG,by=id=>C.find(c=>c[0]===id);return [
 {kind:'cover'},
 {left:{h:'The Kitchen',sub:'Where meals happen. Allegedly.',items:['stove','washer']},right:{h:'Rest',sub:'Sleep like a goose who owns furniture.',items:['comforter','pillows']}},
 {left:{h:'Entertaining',sub:'Host. Impress. Honk.',items:['table','coffee']},right:{h:'Stay Informed',sub:'Know what the town is saying about you.',items:['tv','paper']}},
 {left:{h:'Make It Home',sub:'Decor for the discerning bird.',items:['portrait','sign']},right:{h:'Smart Living',sub:'Machines that do things. Sometimes.',items:['speaker','roomba']}}].map(sp=>{if(sp.kind)return sp;for(const s of ['left','right'])sp[s].items=sp[s].items.map(by).filter(Boolean);return sp;});};
function magCSS(){if($('magcss'))return;const st=document.createElement('style');st.id='magcss';st.textContent=`
#mag{position:fixed;inset:0;z-index:45;display:none;align-items:center;justify-content:center;background:radial-gradient(120% 90% at 50% 40%,rgba(40,48,40,.35),rgba(8,10,8,.88));perspective:1400px;overflow:hidden}
#mag.show{display:flex}
#magbook{position:relative;width:min(1100px,94vw);aspect-ratio:1.55;transform:rotateX(24deg) translateY(-4%);transform-style:preserve-3d;transition:transform .5s;filter:drop-shadow(0 40px 50px rgba(0,0,0,.6))}
#magbook .pg{position:absolute;top:0;width:50%;height:100%;background:#fbf8f1;color:#1d1d1d;padding:3.2% 3.4%;font-family:Inter,Arial;overflow:hidden;box-sizing:border-box}
#magbook .pg.l{left:0;border-radius:6px 0 0 6px;background:linear-gradient(90deg,#fbf8f1 85%,#e7e1d2)}
#magbook .pg.r{right:0;border-radius:0 6px 6px 0;background:linear-gradient(270deg,#fbf8f1 85%,#e7e1d2)}
#magbook .pg h3{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:clamp(22px,3vw,40px);margin:0;letter-spacing:.02em;color:#c0392b}
#magbook .pg .sub{font-size:clamp(10px,1.1vw,14px);color:#666;margin:0 0 3%}
#magbook .item{display:grid;grid-template-columns:42% 1fr;gap:4%;align-items:center;margin:3% 0;padding:3%;border-radius:8px;background:#f1ece0;position:relative}
#magbook .item svg{width:100%;height:auto;background:#fff;border-radius:6px}
#magbook .item b{display:block;font-size:clamp(12px,1.3vw,17px)}
#magbook .item small{display:block;color:#555;font-size:clamp(9px,1vw,12px);margin:2px 0 6px}
#magbook .price{font-family:Anton,Impact,sans-serif;font-size:clamp(18px,2.2vw,30px);color:#1d2b44}
#magbook .buy{all:unset;cursor:pointer;display:inline-block;margin-top:4px;padding:5px 10px;border-radius:6px;background:#f08a1c;color:#1a0f02;font-weight:800;font-size:clamp(10px,1vw,13px)}
#magbook .buy:hover{background:#ffb357}
#magbook .owned{position:absolute;right:6%;top:12%;transform:rotate(-12deg);border:3px solid #2c7a3a;color:#2c7a3a;font-weight:900;padding:2px 8px;border-radius:6px;font-size:clamp(10px,1.1vw,14px);background:rgba(255,255,255,.7)}
#magbook .cover{background:linear-gradient(160deg,#f4ead8,#e8d6b8);display:flex;flex-direction:column;justify-content:space-between}
#magbook .cover h1{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:clamp(48px,8vw,110px);margin:0;line-height:.85;color:#1d2b44;letter-spacing:.03em}
#magbook .corner{position:absolute;bottom:0;width:13%;height:16%;cursor:pointer;z-index:3}
#magbook .corner.l{left:0;background:linear-gradient(45deg,#d8cfbb 50%,transparent 50%);border-radius:0 0 0 6px}
#magbook .corner.r{right:0;background:linear-gradient(-45deg,#d8cfbb 50%,transparent 50%);border-radius:0 0 6px 0}
#magbook .flip{position:absolute;top:0;width:50%;height:100%;background:#efe8d8;transform-origin:left center;left:50%;transition:transform .45s ease-in;z-index:4;border-radius:0 6px 6px 0}
#magbill{position:absolute;left:50%;bottom:-6vh;width:min(260px,30vw);transform:translateX(-50%);transition:transform .16s ease-out;pointer-events:none;z-index:6;filter:drop-shadow(0 10px 18px rgba(0,0,0,.45))}
#maghud{position:absolute;top:18px;left:50%;transform:translateX(-50%);color:#f4f1ea;font:600 13px Inter,Arial;background:rgba(10,16,20,.72);padding:8px 14px;border-radius:10px;white-space:nowrap}
#maghud b{color:#8fe07a}
#magmsg{position:absolute;top:58px;left:50%;transform:translateX(-50%);color:#ffd27a;font:700 14px Inter,Arial;text-shadow:0 2px 8px #000;min-height:18px}
.magshake{animation:magsh .3s}@keyframes magsh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
`;document.head.appendChild(st);}
function magEl(){let m=$('mag');if(m)return m;magCSS();m=document.createElement('div');m.id='mag';
 m.innerHTML=`<div id="maghud"></div><div id="magmsg"></div><div id="magbook"></div><svg id="magbill" viewBox="0 0 200 160"><path d="M100 4 C130 6 158 40 170 92 C176 118 166 150 150 160 L50 160 C34 150 24 118 30 92 C42 40 70 6 100 4Z" fill="#f08a1c"/><path d="M100 4 C118 8 132 28 140 56 L60 56 C68 28 82 8 100 4Z" fill="#ffb357" opacity=".55"/><path d="M30 104 C70 96 130 96 170 104" stroke="#c4600e" stroke-width="4" fill="none"/><ellipse cx="82" cy="40" rx="5" ry="3" fill="#8a3a06"/><ellipse cx="118" cy="40" rx="5" ry="3" fill="#8a3a06"/></svg>`;
 document.body.appendChild(m);m.addEventListener('mousedown',e=>{if(e.target===m)magClose();});
 m.addEventListener('mousemove',e=>{if(MAG.busy)return;const b=$('magbill');const dx=(e.clientX/innerWidth-.5)*50;b.style.transform=`translateX(calc(-50% + ${dx}px)) rotate(${dx*.25}deg)`;});return m;}
function magItem(it){const [id,nm,pr,desc]=it,own=SAVE.furn.includes(id);return `<div class="item" data-id="${id}"><svg viewBox="0 0 120 90">${MAGART[id]||''}</svg><div><b>${esc(nm)}</b><small>${esc(desc)}</small><span class="price">$${priceOf(pr)}</span><br>${own?'':`<button class="buy" data-id="${id}">Peck to order</button>`}</div>${own?'<span class="owned">IN YOUR NEST</span>':''}</div>`;}
function magPage(p,side){return `<div class="pg ${side}"><h3>${esc(p.h)}</h3><p class="sub">${esc(p.sub)}</p>${p.items.map(magItem).join('')}</div>`;}
function magRender(){const P=MAGPAGES(),sp=P[MAG.spread],bk=$('magbook');
 $('maghud').innerHTML=`NESTIA Home Catalog · page ${MAG.spread*2+1}–${MAG.spread*2+2} of ${P.length*2} &nbsp;·&nbsp; you have <b>$${SAVE.cash}</b> &nbsp;·&nbsp; ${relabel('<span class="kbd">A</span>')} / ${relabel('<span class="kbd">D</span>')} or click a corner to turn · <span class="kbd">Esc</span> close`;
 if(sp.kind==='cover')bk.innerHTML=`<div class="pg l" style="background:#2a2f36;color:#ddd;display:flex;align-items:flex-end"><small style="opacity:.6">Inside front cover intentionally left blank. Like your bank account.</small></div><div class="pg r cover"><div><small style="letter-spacing:.3em;font-weight:800;color:#c0392b">WESTHAVEN EDITION</small><h1>NESTIA</h1><b style="font-size:clamp(14px,1.6vw,20px)">Home. Assembled.</b></div><div style="font-size:clamp(11px,1.2vw,15px);color:#444">12 pieces for the modern nest · Free delivery · Assembly required (no thumbs? we'll manage)</div></div>`;
 else bk.innerHTML=magPage(sp.left,'l')+magPage(sp.right,'r');
 if(MAG.spread>0)bk.insertAdjacentHTML('beforeend','<div class="corner l" title="Previous page"></div>');if(MAG.spread<P.length-1)bk.insertAdjacentHTML('beforeend','<div class="corner r" title="Next page"></div>');
 bk.querySelectorAll('.corner').forEach(c=>c.onclick=()=>magTurn(c.classList.contains('r')?1:-1));
 bk.querySelectorAll('.buy').forEach(b=>b.onclick=e=>magBuy(b.dataset.id,e));}
function magTurn(d){const P=MAGPAGES(),n=clamp(MAG.spread+d,0,P.length-1);if(n===MAG.spread||MAG.busy)return;MAG.busy=true;const bk=$('magbook'),f=document.createElement('div');f.className='flip';
 if(d<0){f.style.left='0';f.style.transformOrigin='right center';f.style.borderRadius='6px 0 0 6px';}bk.appendChild(f);sNoise(goose.pos,{len:.18,type:'highpass',f:2500,vol:.12});
 requestAnimationFrame(()=>{f.style.transform=`rotateY(${d>0?-180:180}deg)`;});setTimeout(()=>{MAG.spread=n;MAG.busy=false;magRender();},450);}
function magBuy(id,e){const it=CATALOG.find(c=>c[0]===id),b=$('magbill');if(!it||MAG.busy)return;const r=e.target.getBoundingClientRect(),dx=r.left+r.width/2-innerWidth/2,dy=r.top-innerHeight*.78;
 MAG.busy=true;b.style.transform=`translate(calc(-50% + ${dx*.8}px),${dy*.55}px) rotate(${dx*.03}deg) scale(.92)`;sTone(goose.pos,700,500,.06,'square',.08);
 setTimeout(()=>{b.style.transform='translateX(-50%)';MAG.busy=false;if(!HOME.own&&!NOHOMEOK.includes(id)){$('magmsg').textContent='NESTIA does not deliver furniture to a pond. Buy a home first (Sterling Realty, downtown).';const bk=$('magbook');bk.classList.remove('magshake');void bk.offsetWidth;bk.classList.add('magshake');return;}if(SAVE.cash<priceOf(it[2])){const m=$('magmsg');m.textContent='Not enough cash. NESTIA does not accept bread.';const bk=$('magbook');bk.classList.remove('magshake');void bk.offsetWidth;bk.classList.add('magshake');return;}
  buyFurn(id);$('magmsg').textContent=id==='pillows'?'':`Ordered: ${it[1]}. It’s already ${HOME.own&&!NOHOMEOK.includes(id)?'in your living room':'at your nest'}. NESTIA is very fast.`;magRender();},170);}
function magazineOpen(){magEl();MAG.on=true;MAG.spread=0;MAG.busy=false;G.dlg=true;unlockPointer();for(const k in keys)keys[k]=false;$('magmsg').textContent='';magRender();$('mag').classList.add('show');}
function magClose(){if(!MAG.on)return;MAG.on=false;G.dlg=false;$('mag').classList.remove('show');canvas.focus();}
function magKey(code){if(!MAG.on)return false;if(code==='Escape'||code==='KeyQ'){magClose();return true;}if(code==='KeyD'||code==='ArrowRight')magTurn(1);if(code==='KeyA'||code==='ArrowLeft')magTurn(-1);return true;}
/* ---------- mail, bills, jury duty, taxes ---------- */
function newMorning(){const L=[];sbMorning(L);{const D=SAVE.duty||[];for(const d of D.filter(d=>d.k==='jury'&&d.day<G.day)){D.splice(D.indexOf(d),1);L.push({k:'juryfine',amt:12,day:d.day});}}if(Math.random()<.8||SAVE.nest>=2)L.push({k:'hoa',amt:8+SAVE.nest*6});if(Math.random()<.6)L.push({k:'water',amt:6});if(SAVE.convictions>0&&Math.random()<.7)L.push({k:'lionel',amt:6+SAVE.convictions*5});
 if(Math.random()<.35)L.push({k:'jury',day:G.day});if(G.day%4===3)L.push({k:'tax'});if(Math.random()<.5)L.push({k:pick(['coupon','fan','fan','catalog'])});if(SAVE.furn.includes('paper'))L.push({k:'paper'});
 SAVE.mail.push(...L);persist();if(L.length)toast(`<em>You’ve got mail.</em>${L.length} letter${L.length>1?'s':''} in your mailbox at the nest.`);
 const tubPage=SAVE.unpaid.filter(u=>u.k==='hoa').length;if(tubPage>=2&&!SAVE.lien){SAVE.lien=true;post('Westhaven HOA','We have placed a lien on the goose’s hot tub. The goose has been notified. The goose ate the notice.');}}
function mailText(m){const sbm=sbMail(m)||detMail(m);if(sbm)return sbm;switch(m.k){
 case 'hoa':return [`HOA VIOLATION NOTICE`,`Section 4.2: unpermitted structure (nest). Section 7.1: excessive noise. Fine: $${priceOf(m.amt)}, payable within 14 days.`];
 case 'water':return ['WESTHAVEN WATER & SEWER',`Account 0042-7731. Service address: 1 Pond Rd. Usage this period: 1,250,000 gal. Amount due: $${priceOf(m.amt)}.`];
 case 'lionel':return ['INVOICE · PEMBERTON LAW',`For legal services rendered. Amount due: $${m.amt}. Net 30.`];
 case 'jury':return ['JURY DUTY SUMMONS','You have been selected for jury duty. Report to the City Hall steps between 9 AM and noon. Failure to appear: a fine, and disappointment.'];
 case 'juryfine':return ['COUNTY CLERK · FAILURE TO APPEAR',`You were summoned for jury duty on day ${m.day} and did not appear. Fine: $${priceOf(m.amt)}. The court is disappointed, as promised.`];
 case 'tax':return ['TAX NOTICE','Your annual return is due. Visit City Hall to file. Your tax preparer, Lionel Pemberton, will meet you there.'];
 case 'coupon':return ['COUPON',pick(['10% off gutter cleaning.','Free estimate on pest removal.','Free hearing test at Westhaven Audiology.'])];
 case 'fan':return ['FAN MAIL',pick(['“You’re my hero. Please stop.” – A neighbor','“Can you honk at my ex? He lives at 14 Maple.” – Anonymous','“I drew you. It’s bad.” – Timmy, age 7'])];
 case 'catalog':return ['NESTIA CATALOG','The new NESTIA catalog has arrived.'];
 case 'paper':return ['THE WESTHAVEN GAZETTE',gazette()];}return ['MAIL',''];}
/* the mailbox: new mail, the pile, every letter you've already read, and the catalog (you keep it now) */
const CITYHALL={x:132,z:-62.2};
function mailDone(){const m=SAVE.mail.shift();if(m){SAVE.mailOld=SAVE.mailOld||[];SAVE.mailOld.unshift(Object.assign({},m,{readDay:G.day}));if(SAVE.mailOld.length>40)SAVE.mailOld.length=40;}persist();return m;}
function mailboxDlg(){const M0=SAVE.mail,old=(SAVE.mailOld||[]).length,U=SAVE.unpaid.length;const opts=[];
 if(M0.length)opts.push([`Read new mail (${M0.length})`,()=>setTimeout(mailRead,60)]);if(U)opts.push([`The pile (${U} unpaid)`,()=>setTimeout(unpaidDlg,60)]);
 if(old)opts.push([`Old mail (${old})`,()=>setTimeout(()=>mailOldDlg(0),60)]);opts.push(['Browse the NESTIA catalog',()=>setTimeout(()=>catalogDlg(0),60)]);
 showDlg('Mailbox',M0.length?`${M0.length} new letter${M0.length>1?'s':''}.`:'No new mail. Just the catalog, which you keep in here now. It’s the only thing you’ve ever kept.',opts);}
function mailOldDlg(pg){const L=SAVE.mailOld||[];const per=7,n=Math.ceil(L.length/per);pg=clamp(pg,0,Math.max(0,n-1));const opts=L.slice(pg*per,pg*per+per).map((m,i)=>{const [t]=mailText(m);return [`${t}${m.readDay?' · day '+m.readDay:''}`,()=>setTimeout(()=>{const [t2,b2]=mailText(m);showDlg('Old mail · '+t2,b2,[['Back',()=>setTimeout(()=>mailOldDlg(pg),60)]]);},60)];});
 if(pg<n-1)opts.push(['Older…',()=>setTimeout(()=>mailOldDlg(pg+1),60)]);opts.push(['Back to the mailbox',()=>setTimeout(mailboxDlg,60)]);showDlg('Old mail',L.length?`Page ${pg+1} of ${n}. You keep everything. Your nest is mostly paper now.`:'Nothing yet.',opts);}
function mailRead(){const M0=SAVE.mail;
 const m=M0[0];if(!m){return mailboxDlg();}const [title,body]=mailText(m);const bill=['hoa','water','lionel','juryfine','ticket','speedcam'].includes(m.k);const opts=[];
 if(bill){opts.push([`Pay $${m.k==='lionel'?m.amt:priceOf(m.amt)}`,()=>{const amt=m.amt;if(m.k==='lionel'?(SAVE.cash>=amt?(SAVE.cash-=amt,true):(toast('<em>Not enough cash.</em>Lionel does not accept bread. He checked.','bad'),false)):spendCash(amt,'The billing department')){mailDone();toast('<em>Paid.</em>');setTimeout(mailRead,60);}}]);opts.push(['Ignore it (put it in the pile)',()=>{SAVE.unpaid.push(M0[0]);mailDone();setTimeout(mailRead,60);}]);}
 else if(m.k==='catalog'){opts.push(['Browse',()=>{mailDone();setTimeout(()=>catalogDlg(0),50);}]);opts.push(['Keep it for later',()=>{mailDone();setTimeout(mailRead,60);}]);}
 else if(m.k==='jury'||m.k==='tax'){opts.push([m.k==='jury'?'I’ll be there (add to side quests)':'Noted (add to side quests)',()=>{SAVE.duty=SAVE.duty||[];SAVE.duty.push(m);mailDone();toast(`<em>Side quest added.</em>${m.k==='jury'?'Jury duty: City Hall steps, 9 AM to noon, today.':'File your taxes at City Hall.'} It’s in your side quests (Tab).`);setTimeout(mailRead,60);}]);}
 else opts.push(['Next',()=>{if(m.k==='fan')buff('party',60,true);if(m.cash)addCash(m.cash,'Enclosed');if(m.k==='paper')morningStep('paper');mailDone();setTimeout(mailRead,60);}]);
 showDlg('Mailbox · '+title,body,opts);if(m.k==='paper'){$('pdtext').style.transform='rotate(180deg)';setTimeout(()=>$('pdtext').style.transform='',3000);}}
function unpaidDlg(){const U=SAVE.unpaid;if(!U.length)return closeDlg();const tot=U.reduce((a,u)=>a+(u.k==='lionel'?u.amt:priceOf(u.amt)),0);
 showDlg('The pile',`${U.length} unpaid bill${U.length>1?'s':''}. Total: $${tot}.${SAVE.lien?' The HOA has a lien on your hot tub.':''}`,[[`Pay everything ($${tot})`,()=>{if(SAVE.cash<tot){toast(`<em>Not enough cash.</em>You need $${tot}. ${SAVE.bread>=tot?'The HOA does not accept bread.':''}`,'bad');return;}SAVE.cash-=tot;SAVE.unpaid=[];SAVE.lien=false;persist();toast('<em>Paid in full.</em>The HOA has released the lien on your hot tub.');}],['Keep ignoring them',()=>{}]]);}
function cityHallTalk(){const D=SAVE.duty||[];const jury=D.find(d=>d.k==='jury'&&d.day===G.day);const tax=D.find(d=>d.k==='tax');
 if(jury&&G.time>=9&&G.time<12){D.splice(D.indexOf(jury),1);persist();return showDlg('Jury duty',pick(['You served on a jury. The defendant was a raccoon accused of trash theft. You found him guilty. Rocco has not spoken to you since.','You served on a jury. The defendant was you, in absentia. You voted guilty. It was unanimous.','You served on a jury. You honked during closing arguments. Mistrial. They paid you anyway.']),[['Collect juror pay ($15)',()=>addCash(15,'Juror pay')]]);}
 if(tax){return showDlg('Lionel Pemberton, Esq. · tax preparer',`I’ve completed your return. You owe $${Math.ceil(SAVE.cash*.3)}. I also amended last year’s return. You didn’t file last year. That has been corrected, and penalized.`,[[`Pay $${Math.ceil(SAVE.cash*.3)}`,()=>{SAVE.cash-=Math.ceil(SAVE.cash*.3);D.splice(D.indexOf(tax),1);persist();toast('<em>Taxes filed.</em>Lionel also billed you for the filing.');SAVE.mail.push({k:'lionel',amt:10});}],['Commit tax evasion',()=>{D.splice(D.indexOf(tax),1);persist();chaos(25,'Tax evasion',goose.pos);post('Internal Revenue Service','The taxpayer at 1 Pond Rd, Westhaven has been selected for audit.');}]]);}
 showDlg('City Hall','The clerk looks up. “Can I help you?”',[]);}
/* ---------- the pigeon bench ---------- */
const BENCHSPOTS=[{x:0,z:-21,r:0},{x:60,z:-80,r:0},{x:68,z:-80,r:0},{x:-82,z:-62,r:0}];
for(const b of BENCHSPOTS.slice(1))bench(b.x,b.z,b.r);
for(const b of BENCHSPOTS){if(Math.abs(b.r)>.1)addCol(b.x-.28,b.x+.28,b.z-.95,b.z+.95,.5);else addCol(b.x-.95,b.x+.95,b.z-.28,b.z+.28,.5);}
const PIG=[];for(let i=0;i<9;i++){const m=critter(SPEC.pigeon);m.g.visible=false;scene.add(m.g);PIG.push({m,pos:V(),rot:0,t:0,tx:0,tz:0,on:false,peck:0,name:'Pigeon',h2:.5,sayCD:0,bubbleT:0});}
let BENCH=null;
function benchNear(){for(const b of BENCHSPOTS)if(Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)<1.5)return b;return null;}
function sitBench(b){BENCH=b;goose.pos.set(b.x,.5,b.z);goose.h=b.r+Math.PI;goose.sit=true;goose.sleepT=-999;goose.speed=0;toast('<em>Park bench.</em>Click to toss crumbs (1 bread each). Z to stand.');}
function pigeonsCall(x,z,n,dur){let k=0;for(const p of PIG){if(p.on&&p.t>0){p.t=Math.max(p.t,dur);continue;}if(k>=n)break;k++;const a=rand(0,6.28),r=rand(8,14);p.pos.set(x+Math.cos(a)*r,2.5,z+Math.sin(a)*r);p.on=true;p.t=dur;p.tx=x+rand(-2.2,2.2);p.tz=z+rand(-2.2,2.2);p.m.g.visible=true;}}
function tossCrumb(){const b=BENCH;const f={x:Math.sin(b.r+Math.PI),z:Math.cos(b.r+Math.PI)};goose.peckT=.3;
 if(SAVE.bread<1){toast('<em>No bread.</em>The pigeons wait anyway.');return;}
 SAVE.bread-=1;const cx=b.x+f.x*1.8,cz=b.z+f.z*1.8;puff(V(cx,.1,cz),3,0xe0b070);pigeonsCall(cx,cz,6,25);for(const p of PIG)if(p.on){p.tx=cx+rand(-1.6,1.6);p.tz=cz+rand(-1.6,1.6);}
 LF.hunger=Math.max(0,LF.hunger-3);G.crumbs=(G.crumbs||0)+1;for(const q of qActive('feed'))qProgress(q,1);
 if(G.crumbs%4===1)toast(pick(['<em>Crumb tossed.</em>Watching them eat is making you hungry.','<em>Crumb tossed.</em>A pigeon took it out of your beak.']));
 if(G.crumbs%10===0){buff('zen',240);}
 const gl=WILDID.gloria;if(gl&&dist(gl.pos,goose.pos)<30&&G.crumbs%3===0)sayText(gl,pick(['6/10. Too much wrist.','Lovely spread. Bit stingy on the sourdough.','That one’s my cousin Darnell. He says thanks.','8/10.']),true);}
function pigeonsUpdate(dt){for(const p of PIG){if(!p.on)continue;p.t-=dt;const leaving=p.t<=0;const tx=leaving?p.pos.x+(p.pos.x-goose.pos.x):p.tx,tz=leaving?p.pos.z+(p.pos.z-goose.pos.z):p.tz;const d=Math.hypot(tx-p.pos.x,tz-p.pos.z);
  if(d>.2){const a=Math.atan2(tx-p.pos.x,tz-p.pos.z);p.rot=a;const sp=leaving||p.pos.y>.05?5:1.4;p.pos.x+=Math.sin(a)*Math.min(d,sp*dt);p.pos.z+=Math.cos(a)*Math.min(d,sp*dt);}
  p.pos.y=leaving?p.pos.y+dt*2.5:Math.max(0,p.pos.y-dt*2.2);if(!leaving&&d<.3&&Math.random()<dt*.6){p.tx+=rand(-.8,.8);p.tz+=rand(-.8,.8);}
  p.m.g.position.copy(p.pos);p.m.g.rotation.y=p.rot;critterAnim(p.m,dt,p.pos.y>.05||d<=.2?0:1.4,{fly:p.pos.y>.05||leaving});p.m.head.rotation.x=p.pos.y<.05&&d<.3?.6+Math.sin(G.t*14+p.rot)*.5:0;if(leaving&&p.pos.y>12){p.on=false;p.m.g.visible=false;}}}
/* ---------- laundry ---------- */
const WASHX=['your sunglasses','a frisbee','the TV remote','a rubber duck','a pigeon','one sock','a dinner roll','a parking ticket','Sheldon'];
const WASH={state:'idle',t:0,items:[],obj:null};
function laundryDlg(){if(brokeDlg('washer'))return;if(WASH.state!=='idle')return showDlg('Washer & dryer',`It’s running. ${Math.ceil(WASH.t)} seconds left. It sounds like there’s a frisbee in there. There is.`,[]);
 const dirty=Object.keys(SAVE.equip).filter(k=>SAVE.equip[k]);const n=dirty.length;
 showDlg('Washer & dryer',n||goose.holding?`Load ${n?dirty.map(k=>(WARD.find(w=>w.id===k)||{name:k}).name).join(', '):''}${n&&goose.holding?' and ':''}${goose.holding?esc(goose.holding.name):''} into the washer?`:'Nothing to wash.',
  n||goose.holding?[['Start a load',startWash],['Never mind',()=>{}]]:[]);}
function startWash(){WASH.items=Object.keys(SAVE.equip).filter(k=>SAVE.equip[k]);SAVE.inwash=[...WASH.items];for(const k of WASH.items)delete SAVE.equip[k];applyLook();WASH.obj=goose.holding||null;if(WASH.obj){dropHeld(true);WASH.obj.gone=true;WASH.obj.mesh.visible=false;}
 WASH.extra=[];const pool=[...WASHX];for(let i=0;i<1+Math.floor(Math.random()*2);i++)WASH.extra.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);WASH.state='wash';WASH.t=25;persist();toast('<em>Washing.</em>Heavy Duty cycle. 25 seconds.');}
function laundryUpdate(dt){if(WASH.state==='idle')return;WASH.t-=dt;const b=FURN.washer;if(b){b.children[0].position.x=(b.children[0].userData.x0??NX(-6.2))+Math.sin(G.t*40)*.02;}if(AC&&G.t>(WASH.sT||0)&&dist(goose.pos,V(NX(-6.8),0,NZ(3.8)))<20){WASH.sT=G.t+.5;sNoise(V(NX(-6.8),.5,NZ(3.8)),{len:.4,type:'lowpass',f:220,vol:.15});}
 if(WASH.t>0)return;if(WASH.state==='wash'){WASH.state='dry';WASH.t=15;toast('<em>Drying.</em>15 seconds. Something inside is clanking.');return;}
 WASH.state='idle';const lines=[];for(const k of WASH.items){SAVE.dirt[k]=0;const w=WARD.find(x=>x.id===k)||{name:k,slot:''};const r=Math.random();
  if(r<.16&&w.slot==='head'&&!SAVE.shrunk[k]){SAVE.shrunk[k]=1;lines.push(`${w.name}: shrank.`);}else if(r<.32&&!SAVE.pinked[k]&&(w.slot==='body'||w.slot==='neck')){SAVE.pinked[k]=1;lines.push(`${w.name}: now pink.`);}else lines.push(`${w.name}: clean.`);SAVE.equip[k]=true;}
 SAVE.inwash=[];if(WASH.obj){const o=WASH.obj;o.gone=false;o.mesh.visible=true;o.name='Clean '+o.name.replace(/^Clean /,'').toLowerCase();o.pos.set(NX(-6.8),.3,NZ(2.9));o.rest=false;o.vel.set(0,2,-1.5);o.clean=true;lines.push(`${o.name}: clean.`);if(o.kind==='frisbee')for(const q of qActive('wash'))qProgress(q,1);}
 lines.push('Also in the drum: '+WASH.extra.join(', ')+'.');if(WASH.extra.some(x=>x.startsWith('a pigeon'))){pigeonsCall(NX(-6.8),NZ(3),1,3);}
 applyLook();persist();showDlg('Laundry’s done',lines.join(' '),[]);buff('ready',0,true);}
function lifeLook(){for(const k in GZ.acc){const a=GZ.acc[k];if(!a||!a.traverse)continue;a.scale&&a.scale.setScalar(SAVE.shrunk&&SAVE.shrunk[k]?.55:1);if(SAVE.pinked&&SAVE.pinked[k]&&!a.userData.pinked){a.userData.pinked=1;a.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0xff8fc4),.75);}});}}}
/* ---------- morning routine, the TV, the speaker, the roomba ---------- */
const MORNING={day:-1,done:{}};
function morningStep(k){if(MORNING.day!==G.day){MORNING.day=G.day;MORNING.done={};}MORNING.done[k]=1;if(Object.keys(MORNING.done).length>=2&&G.time<12&&!has('ready')){buff('ready',600);}}
function knockMug(){const m=FURN.mug;if(!m||m.userData.down)return false;if(Math.hypot(goose.pos.x-m.position.x,goose.pos.z-m.position.z)>1.4)return false;m.userData.down=1;m.position.y=.06;m.rotation.z=Math.PI/2;sNoise(m.position,{len:.25,type:'highpass',f:2500,vol:.4});toast('<em>Coffee.</em>You knocked it off the table.');morningStep('coffee');setTimeout(()=>{m.userData.down=0;m.position.y=.51;m.rotation.z=0;},60000);return true;}
function tvDlg(){if(brokeDlg('tv'))return;morningStep('tv');const p=POSTS.slice(-3).reverse();showDlg('Channel 5 · Local News',anchorLine()+'\n\n'+(p.length?p.map(x=>`${x.author}: ${x.text}`).join('\n'):'No other stories tonight.'),[]);}
function furnUpdate(dt){const rb=FURN.rb;if(rb){const gd=Math.hypot(goose.pos.x-rb.g.position.x,goose.pos.z-rb.g.position.z);if(gd<1.6){rb.flee=2;}rb.a+=dt*(rb.flee>0?2.5:.6);rb.flee-=dt;const sp=rb.flee>0?2.2:.5;rb.g.position.x+=Math.sin(rb.a)*sp*dt;rb.g.position.z+=Math.cos(rb.a*1.3)*sp*dt;rb.g.position.x=clamp(rb.g.position.x,NX(-7),NX(-1.5));rb.g.position.z=clamp(rb.g.position.z,NZ(-3),NZ(3));rb.g.rotation.y=rb.a;
  if(gd<1.6&&G.t>(G.rbT||0)){G.rbT=G.t+12;toast(pick(['<em>The Roomba.</em>You chased it. Neither of you won.','<em>The Roomba.</em>It bumped into you. You honked. It apologized, in beeps.']));}}
 if(SAVE.furn.includes('speaker')&&AC&&G.t>(G.spkT||0)&&Math.hypot(goose.pos.x-NEST.x,goose.pos.z-NEST.z)<12){G.spkT=G.t+rand(35,60);toast('<em>Smart speaker</em>“Sorry, I didn’t catch that.”');}
 if(SAVE.nest>=3&&!SHELDON.follow){SHELDON.home.set(NX(-3.6),0,NZ(2.2));}
 if(NESTG[3]&&NESTG[3].children[1]){NESTG[3].children[0].visible=!SAVE.lien;NESTG[3].children[1].visible=!SAVE.lien;}}
/* ---------- dinner party ---------- */
const PARTY={t:0,saved:null};
function hostParty(){if(PARTY.t>0)return;if(!spend(20))return;PARTY.t=45;const crew=WILD.filter(a=>a.crew).concat(FRIENDS);PARTY.saved=crew.map(a=>[a,a.home.clone()]);
 crew.forEach((a,i)=>{const an=i/crew.length*Math.PI*2;const x=FPX('table',-6.5,-1.5)+Math.cos(an)*1.8,z=FPZ('table',-6.5,-1.5)+Math.sin(an)*1.5;a.home.set(x,0,z);a.pos.set(x+rand(-1,1),0,z+rand(-1,1));if(a.wp)a.wp={x,z};puff(V(a.pos.x,.4,a.pos.z),4,0xffffff);});
 toast('<em>Dinner party.</em>The crew is here. Bev brought a casserole.');post('Westhaven Neighbors (Admin)','There is a dinner party at the goose’s nest. A cow is there. Nobody invited the cow. The cow invited itself.');for(const q of qActive('party'))qProgress(q,1);}
function partyUpdate(dt){if(PARTY.t<=0)return;PARTY.t-=dt;if(Math.random()<dt*.5){const a=pick(PARTY.saved)[0];sayText(a,pick(['*eats bread off the floor*','Pass the bread. The floor bread.','This is the best night of my life. — Pistachio','I brought wine. It’s pond water. — Bev','Moo. (Thank you for having me.)','*chitters with mouth full*']));}
 if(dist(goose.pos,V(FPX('table',-6.5,-1.5),0,FPZ('table',-6.5,-1.5)))<5){LF.hunger=Math.min(100,LF.hunger+dt*1.5);}
 if(PARTY.t<=0){for(const [a,h] of PARTY.saved)a.home.copy(h);PARTY.saved=null;buff('party',600);toast('<em>Party’s over.</em>Everyone went home.');}}
/* ---------- Burger Barn shift ---------- */
const SHIFT={on:false,t:0,served:0,scared:0,cust:null,pool:[]};
for(let i=0;i<3;i++){const h=makeHuman({skin:pick([0xf2d0b5,0xc68b59,0x8a5a3c,0xe0b18f]),shirt:pick([0x2e86c1,0xc0392b,0x27ae60,0x8e44ad,0xf1c40f]),pants:pick([0x2b2b2b,0x3e5f9a,0x5a4a3a]),hair:pick([0x1a1410,0x6b4a2f,0xb5651d,0xd8d8d8])});h.g.visible=false;SHIFT.pool.push({h,pos:V(),rot:0,spd:0,name:'Customer',h2:1.9,sayCD:0,bubbleT:0,state:'in'});}
const WINDOW={x:-155.8,z:-35};
function startShift(){SHIFT.on=true;SHIFT.t=50;SHIFT.served=0;SHIFT.scared=0;goose.pos.set(-157.2,0,-35);goose.h=Math.PI/2;toast('<em>Shift started.</em>Click to serve customers at the window. 50 seconds.');}
function shiftUpdate(dt){if(!SHIFT.on)return;SHIFT.t-=dt;
 for(const c of SHIFT.pool){if(!c.h.g.visible)continue;let tx,tz;if(c.state==='in'){tx=WINDOW.x+.6;tz=WINDOW.z;}else{tx=-153;tz=-60;}walk(c,tx,tz,c.state==='flee'?4.5:2.3,dt);c.h.g.position.copy(c.pos);c.h.g.rotation.y=c.rot;animHuman(c.h,dt,c.spd>.2?'walk':'idle',c.spd,G.t);
  if(c.state==='in'&&Math.hypot(c.pos.x-tx,c.pos.z-tz)<.5){c.rot=-Math.PI/2;if(c.sayCD<=0){sayText(c,pick(['Can I get a number 4, no pickles?','Just a coffee, thanks.','Two cheeseburgers and a large fry.','Is the ice cream machine working?']));c.sayCD=99;}}
  if(c.state!=='in'&&Math.hypot(c.pos.x+153,c.pos.z+60)<1.5){c.h.g.visible=false;}}
 if(!SHIFT.pool.some(c=>c.h.g.visible&&c.state==='in')&&SHIFT.t>4&&G.t>(SHIFT.next||0)){const c=SHIFT.pool.find(c=>!c.h.g.visible);if(c){c.h.g.visible=true;c.state='in';c.pos.set(-153.4,0,-45);c.sayCD=0;SHIFT.next=G.t+1.5;}}
 if(SHIFT.t<=0){SHIFT.on=false;for(const c of SHIFT.pool)c.h.g.visible=false;const pay=Math.max(0,SHIFT.served*careerRate()-2);SAVE.shifts+=SHIFT.served;addCash(pay,'Paycheck');for(const q of qActive('shift'))if(SHIFT.served>=3)qProgress(q,1);
  showDlg('Gus · Burger Barn',`${SHIFT.served} served${SHIFT.scared?`, ${SHIFT.scared} walked off`:''}. ${SHIFT.scared?'We’ve had complaints about the honking.':'Good shift.'} Here’s your pay: $${pay}. That’s after the $2 uniform deduction.`+careerReview(),[]);
  if(SAVE.shifts>=10&&!SAVE.eotm){SAVE.eotm=1;post('Burger Barn','Our Employee of the Month is a goose. We were not consulted. We are proud anyway.');}}}
function shiftServe(){if(!SHIFT.on)return false;const c=SHIFT.pool.find(c=>c.h.g.visible&&c.state==='in'&&Math.hypot(c.pos.x-WINDOW.x-.6,c.pos.z-WINDOW.z)<1.2);if(!c){goose.peckT=.25;return true;}c.state='out';SHIFT.served++;sayText(c,pick(['Thanks.','Have a good one.','Wait, I didn’t get a straw.']),true);sTone(null,880,1100,.08,'sine',.1);goose.peckT=.3;return true;}
function shiftHonk(){if(!SHIFT.on)return;for(const c of SHIFT.pool)if(c.h.g.visible&&c.state==='in'&&dist(c.pos,goose.pos)<6){c.state='flee';SHIFT.scared++;sayText(c,pick(['I JUST WANTED FRIES!','NOPE.','I’m calling corporate!']),true);}}
/* ---------- the gym (Bessie spots you), the spa, therapy ---------- */
const GYM={x:-86,z:72,on:false,t:0,reps:0};{const g=new THREE.Group();g.position.set(GYM.x,0,GYM.z);scene.add(g);box(1.6,.35,.5,M(0x2a2a2a),0,.3,0,g);box(1.9,.05,.05,M(0xb8bec4,{metalness:.8}),0,1,.0,g);for(const s of [-1,1]){cyl(.25,.25,.08,M(0x111111),s*.85,1,0,g,14).rotation.z=Math.PI/2;box(.06,1,.06,M(0x555555),s*.6,.5,-.2,g);}addCol(GYM.x-.8,GYM.x+.8,GYM.z-.25,GYM.z+.25,.48);
 const t=signTex('BESSIE’S BARNYARD GYM','#2a2a2a','#f2c230',1024,150,'900 86px Impact, Arial');const p=mesh(new THREE.PlaneGeometry(3,.45),new THREE.MeshStandardMaterial({map:t}),GYM.x,1.9,GYM.z-.6,scene,false);box(.06,1.9,.06,M(0x5a4a3a),GYM.x-1.4,.95,GYM.z-.62);box(.06,1.9,.06,M(0x5a4a3a),GYM.x+1.4,.95,GYM.z-.62);}
function gymStart(){GYM.on=true;GYM.t=10;GYM.reps=0;goose.pos.set(GYM.x,0,GYM.z+.9);goose.h=Math.PI;toast('<em>Bench press.</em>Mash Space. 10 seconds.');const b=WILDID.bessie;if(b)sayText(b,'I’ve got you. Spiritually.',true);}
function gymFlap(){GYM.reps++;skXP('strength',.7);skXP('stamina',.35);goose.wingsT=.3;sTone(null,200+GYM.reps*8,220+GYM.reps*8,.05,'triangle',.06);puff(V(goose.pos.x,1,goose.pos.z),1,0xffffff);if(GYM.reps%5===0){const b=WILDID.bessie;if(b)sayText(b,pick(['Light weight. Philosophically.','Feel the burn. The burn is a construct.','Moo! (That means “one more”.)']),true);}}
function gymUpdate(dt){if(!GYM.on)return;GYM.t-=dt;goose.speed=0;if(GYM.t<=0){GYM.on=false;LF.hunger-=12;LF.energy-=10;if(GYM.reps>=15){buff('swole',300);showDlg('Bessie','That was '+GYM.reps+' reps. You are now swole. Being swole is temporary. Like everything. Moo.',[]);}else showDlg('Bessie',`${GYM.reps} reps. That’s not lifting. That’s waving.`,[]);}}
const SPA={x:124.5,z:-86};
function spaDlg(){showDlg('The Westhaven Inn · Day Spa','Full treatment: mud bath, massage, cucumber eye mask. $30.',[[`Treat yourself ($${priceOf(30)})`,()=>{if(!spendCash(30,'The spa'))return;const f=$('fade');f.style.opacity=1;setTimeout(()=>{f.style.opacity=0;LF.hyg=100;LF.energy=Math.min(100,LF.energy+30);LF.hunger=Math.min(100,LF.hunger+12);buff('relaxed',600,true);showDlg('Day Spa','They placed cucumber slices over your eyes. You ate them. They placed two more. You ate those too. Treatment complete.',[]);},900);}]]);}
const THERAPY=['“I want revenge on a swan.” The owl writes something down. You lean over to see. It says “honk.”','“My lawyer keeps making my sentences longer.” “And how does that make you feel?” You honk. The owl writes “honk.”','“I think my friends are hiding something.” The owl pauses. Writes “honk.” Underlines it twice.','“I can’t do laundry.” “Nobody can, really.” He writes “honk.”','You lie on the couch and say nothing for 45 minutes. The owl says this is a breakthrough. He wrote “honk.”'];
function therapyDlg(a){showDlg('Dr. Featherstone · Licensed Therapist','Please. Lie down. Tell me what’s been on your mind. Sessions are 20 bread. I take cash, bread, and shiny objects.',[[`Have a session (${priceOf(20)} bread)`,()=>{if(!spend(20))return;setTimeout(()=>{showDlg('Therapy',pick(THERAPY)+' “We’re out of time.”',[]);buff('therapy',900,true);},60);}]]);}
wildActor({id:'featherstone',name:'Dr. Featherstone',sp:'owl',at:[43.5,22.4],giver:true,therapist:true,r:.4,h2:1.1,bio:'Therapist. Owl. Has a fainting couch.'});WILDID.featherstone=WILD[WILD.length-1];
/* the therapist dresses like one: a knitted cardigan, round tortoiseshell glasses, a bow tie (it read as an orange blob before) */
{const m=WILDID.featherstone.mesh,kn=M(0x6a5a8a,{roughness:1}),tr=M(0x3a2414,{roughness:.4}),bt=M(0x8a1e2a,{roughness:.6});
 const cd=mesh(new THREE.SphereGeometry(.25,18,12,0,Math.PI*2,.25,1.6),kn,0,.0,.06,m.body);cd.scale.set(.88,.82,1.02);cd.rotation.x=.35;for(const y of [.06,-.02,-.1])sph(.014,M(0xd8c8a8),0,y,.285-Math.abs(y)*.25,m.body,6,5);
 for(const x of [-1,1]){const r=mesh(new THREE.TorusGeometry(.05,.008,6,18),tr,x*.052,.03,.125,m.head,false);}box(.035,.008,.008,tr,0,.04,.126,m.head);
 for(const x of [-1,1]){const c=cone(.03,.05,bt,x*.026,-.13,.11,m.head,6);c.rotation.z=x*Math.PI/2;}sph(.012,bt,0,-.13,.11,m.head,6,5);}
/* ---------- gas & the car wash ---------- */
const PUMPS=[[104,-92],[110,-92],[116,-92]];const WASHBAY={x0:97,x1:103,z0:-110,z1:-102};
{const g=new THREE.Group();scene.add(g);for(const x of [WASHBAY.x0,WASHBAY.x1])for(const z of [WASHBAY.z0,WASHBAY.z1])box(.3,4,.3,M(0x2c5fa8),x,2,z,g);box(6.3,.4,8.3,M(0x2c5fa8),100,4.1,-106,g);
 for(const s of [-1,1])for(const z of [-108,-104]){const br=cyl(.5,.5,3,M(0x3fa9f5,{roughness:1}),100+s*2.4,1.6,z,g,10);g.userData['b'+s+z]=br;}const t=signTex('SUDS-N-GO CAR WASH','#2c5fa8','#ffffff',1024,150,'900 90px Impact, Arial');mesh(new THREE.PlaneGeometry(5,.6),new THREE.MeshStandardMaterial({map:t}),100,3.6,-101.8,g,false);WASHBAY.g=g;}
function fuelInit(c){if(c.fuel===undefined)c.fuel=c.lr?100:c.parked?rand(25,90):rand(35,100);}
function carLifeUpdate(dt){const c=DRV.car;if(!c)return;fuelInit(c);if((c.two&&c.type==='bike')||c.nofuel){c.fuel=100;}
 else{c.fuel=Math.max(0,c.fuel-dt*.32*clamp(Math.abs(c.sp)/12,.15,1.6));if(c.fuel<=0){c.sp=clamp(c.sp,-2,2);if(c.vel)c.vel.multiplyScalar(Math.exp(-1.5*dt));if(!c.emptyT||G.t>c.emptyT){c.emptyT=G.t+8;toast('<em>Out of gas.</em>Refuel at the Gas-N-Go, or find another car.','bad');}}}
 for(const [px,pz] of PUMPS)if(Math.hypot(c.pos.x-px,c.pos.z-pz)<3.8&&Math.abs(c.sp)<1&&c.fuel<99&&!c.two){if(!G.fuelMsg||G.t-G.fuelMsg>20){G.fuelMsg=G.t;toast('<em>Filling up.</em>Dottie is pumping your gas.');}const add=Math.min(100-c.fuel,dt*20);const cost=add/8;if(SAVE.cash>=cost){c.fuel+=add;G.fuelDebt=(G.fuelDebt||0)+cost;if(G.fuelDebt>=1){SAVE.cash-=Math.floor(G.fuelDebt);G.fuelDebt-=Math.floor(G.fuelDebt);}}else if(!G.fuelNo||G.t-G.fuelNo>15){G.fuelNo=G.t;toast('<em>Dottie</em>“We don’t take bread. It’s bread. It’s not money.”','bad');}}
 const inBay=c.pos.x>WASHBAY.x0&&c.pos.x<WASHBAY.x1&&c.pos.z>WASHBAY.z0&&c.pos.z<WASHBAY.z1;if(inBay&&!c.inBay){c.inBay=true;if(SAVE.biz.wash||SAVE.cash>=5){if(!SAVE.biz.wash)SAVE.cash-=5;c.dmg=Math.max(0,(c.dmg||0)-40);carRepair(c);for(let i=0;i<14;i++)puff(V(c.pos.x+rand(-1.5,1.5),rand(.5,2.5),c.pos.z+rand(-2,2)),1,0xbfe6ff);toast('<em>Car wash.</em>$5. Exterior wash.');}else toast('<em>Car wash.</em>$5. Not enough cash.');}if(!inBay)c.inBay=false;
 if(WASHBAY.g)for(const k in WASHBAY.g.userData)WASHBAY.g.userData[k].rotation.y+=dt*(inBay?14:2);}
/* ---------- driver's license ---------- */
function licenseHTML(){const photo=`<svg viewBox="0 0 70 88" width="70" height="88"><rect width="70" height="88" fill="#b9c6d2"/><path d="M8 88 C10 62 22 54 30 50 C27 40 26 30 30 22 C34 13 46 12 50 20 C52 24 52 28 50 31 L58 33 L50 37 C46 42 44 48 46 54 C56 58 62 70 62 88 Z" fill="#f4f2ec" stroke="#cfcac0"/><path d="M50 31 L60 33 L50 36 Z" fill="#e8892a"/><circle cx="44" cy="25" r="1.8" fill="#111"/></svg>`;
 return `<div class="lic"><div class="lh">WESTHAVEN DEPARTMENT OF MOTOR VEHICLES · DRIVER LICENSE</div><div class="lb"><div class="lp">${photo}</div><div><b>DL</b> G 418-226-0917<br><b>LN</b> GOOSE<br><b>FN</b> —<br><b>ADDRESS</b> 1 POND RD, WESTHAVEN<br><b>DOB</b> 04/11/2019 · <b>SEX</b> M<br><b>HGT</b> 2'-09" · <b>WGT</b> 11 LB · <b>EYES</b> BRN<br><b>CLASS</b> D · <b>END</b> M · <b>RESTR</b> B<br><b>ISS</b> 06/02/2024 · <b>EXP</b> 04/11/2029<br><b>DONOR</b> ♥</div></div><div style="font-size:10px;opacity:.6;margin-top:6px">END M: MOTORCYCLE · RESTR B: CORRECTIVE LENSES</div></div>`;}
/* ---------- the Life tab & HUD ---------- */
function lifeHud(){const bar=(id,v)=>{const e=$(id);if(e){e.style.width=clamp(v,0,100)+'%';e.style.background=v<25?'#e74c3c':v<50?'#f2c230':'#7ed97e';}};bar('n_h',LF.hunger);bar('n_e',LF.energy);bar('n_y',LF.hyg);
 const m=moodVal();const bf=Object.keys(BUFF).filter(k=>BUFF[k]>0&&BUFFN[k]).map(k=>BUFFN[k]);const c=DRV.car;
 $('moodl').textContent=`Mood: ${MOODN(m)}`+(bf.length?' · '+bf.join(', '):'');$('vibel').textContent=`Outfit: ${VIBE.name}`+(c&&!c.two?` · Fuel ${Math.round(c.fuel||0)}%`:'')+(LF.hyg<30?' · You stink':'');}
function renderLifeTab(){$('lifep').onclick=e=>{if(e.target.closest('[data-lifemag]')){toggleTab();setTimeout(()=>catalogDlg(0),60);}else if(e.target.closest('[data-lifemail]')){toggleTab();setTimeout(()=>mailOldDlg(0),60);}};const m=moodVal();const dirt=Object.keys(SAVE.equip).filter(k=>SAVE.equip[k]).map(k=>{const w=WARD.find(x=>x.id===k)||{name:k};const d=Math.min(100,Math.round(SAVE.dirt[k]||0));return `${esc(w.name)}${SAVE.shrunk[k]?' (shrunk)':''}${SAVE.pinked[k]?' (pink)':''}: ${d>=100?'<b style="color:#e74c3c">FILTHY, bonus off</b>':d+'% dirty'}`;}).join('<br>')||'Nothing equipped.';
 $('lifep').innerHTML=`<div class="mi"><h4>How you’re doing</h4><p>Hunger ${Math.round(LF.hunger)} · Sleep ${Math.round(LF.energy)} · Hygiene ${Math.round(LF.hyg)} · Mood: <b>${MOODN(m)}</b> (${Math.round(m)})</p><div class="rw">Eat food (R), sleep in your nest (Z), bathe at a birdbath or the spa. Good mood: +25% bread from chaos. Bad mood: you honk on your own.</div></div>
 <div class="mi"><h4>Outfit: ${esc(VIBE.name)}</h4><p>${esc(VIBE.txt)}</p><div class="rw">Prices ×${priceMul().toFixed(2)} · Attention ×${attnMul().toFixed(2)}</div></div>
 <div class="mi"><h4>Laundry</h4><p>${dirt}</p><div class="rw">${SAVE.furn.includes('washer')?'Washer is at your nest (T).':'Buy a washer & dryer from the NESTIA catalog (your mailbox).'}</div></div>
 <div class="mi"><h4>Mail & bills</h4><p>${SAVE.mail.length} unread · ${SAVE.unpaid.length} unpaid${SAVE.lien?' · LIEN ON YOUR HOT TUB':''}</p><div class="rw">Bills are paid in cash. Mailbox is next to your nest. Jury duty and taxes show up in your side quests and are handled at City Hall.</div><button class="btn" style="margin-top:8px;padding:6px 12px;min-height:0" data-lifemag="1">Read the NESTIA catalog</button> <button class="btn" style="margin-top:8px;padding:6px 12px;min-height:0" data-lifemail="1">Old mail (${(SAVE.mailOld||[]).length})</button></div>
 <div class="mi"><h4>Around town</h4><p>Park benches: sit (Z) and feed pigeons (Click). Burger Barn drive-thru window: work a shift (T). Bessie’s Barnyard Gym at the farm (T). Westhaven Inn spa (T at the motel door). Dr. Featherstone, therapist, outside the office tower (T). Gas-N-Go: park at a pump to refuel. Suds-N-Go car wash: drive through.</div></div>${licenseHTML()}`;}
/* ---------- glue ---------- */
function lifeTalk(){if((INSIDE&&!reHomeInside())||G.prison)return false;const g=goose.pos;
 if(Math.hypot(g.x-MAILBOX.x,g.z-MAILBOX.z)<1.8){mailboxDlg();return true;}
 if(SAVE.furn.includes('washer')&&Math.hypot(g.x-FPX('washer',-6.8,3.8),g.z-FPZ('washer',-6.8,3.8))<2.2){laundryDlg();return true;}
 if(SAVE.furn.includes('tv')&&Math.hypot(g.x-FPX('tv',-7.6,.6),g.z-FPZ('tv',-7.6,.6))<2){tvDlg();return true;}
 if(SAVE.furn.includes('table')&&Math.hypot(g.x-FPX('table',-6.5,-1.5),g.z-FPZ('table',-6.5,-1.5))<2.2){showDlg('Dining table','Host a dinner party for the crew? Costs 20 bread in floor bread.',[['Host a dinner party',hostParty],['Not tonight',()=>{}]]);return true;}
 if(Math.hypot(g.x-WINDOW.x,g.z-WINDOW.z)<3&&!SHIFT.on){{const gq=NPCS.find(n=>n.id==='gus');if(SAVE.met.gus&&gq&&qWants(gq)){giverTalk(gq);return true;}}showDlg('Gus · Burger Barn',(SAVE.met.gus?'':(SAVE.met.gus=1,scriptTx(CHAT.gus.first)+'\n\n'))+gusIntro(),[['Clock in',startShift],[DELIV.on?'(You’re already on a delivery)':'Do a delivery run ($12 + tips)',()=>{if(!DELIV.on)deliveryStart();}],['Rob the drive-thru',()=>robStore('burger',NPCS.find(n=>n.id==='gus')||{name:'Gus',pos:goose.pos})],['No thanks',()=>{}]]);return true;}
 if(Math.hypot(g.x-GYM.x,g.z-GYM.z)<2.2&&!GYM.on){gymStart();return true;}
 if(Math.hypot(g.x-SPA.x,g.z-SPA.z)<2.6){spaDlg();return true;}
 if(Math.hypot(g.x-120,g.z-(-62.2))<5){cityHallTalk();return true;}
 return false;}
function lifePeck(){if(sbPeck())return true;if(BENCH){tossCrumb();return true;}if(SHIFT.on&&shiftServe())return true;if(knockMug())return true;if(tryPickpocket())return true;return false;}
function lifeSit(){if(BENCH){BENCH=null;goose.sit=false;goose.pos.y=.5;return true;}const b=benchNear();if(b&&!goose.air){sitBench(b);return true;}return false;}
function lifePrompt(){if((INSIDE&&!reHomeInside())||G.prison||DRV.car)return null;const g=goose.pos;if(BENCH)return '<span class="kbd">Click</span> Toss a crumb (1 bread) · <span class="kbd">Z</span> Stand up';if(SHIFT.on)return `<span class="kbd">Click</span> Serve · ${Math.ceil(SHIFT.t)}s left · ${SHIFT.served} served`;if(GYM.on)return `<span class="kbd">Space</span> LIFT · ${GYM.reps} reps · ${Math.ceil(GYM.t)}s`;
 if(benchNear())return '<span class="kbd">Z</span> Sit on the bench (feed pigeons)';if(Math.hypot(g.x-MAILBOX.x,g.z-MAILBOX.z)<1.8)return `<span class="kbd">T</span> Check the mail${SAVE.mail.length?` (${SAVE.mail.length} new)`:''}`;
 if(SAVE.furn.includes('washer')&&Math.hypot(g.x-FPX('washer',-6.8,3.8),g.z-FPZ('washer',-6.8,3.8))<2.2)return WASH.state==='idle'?'<span class="kbd">T</span> Do laundry (badly)':`Laundry running · ${Math.ceil(WASH.t)}s`;
 if(FURN.mug&&Math.hypot(g.x-FURN.mug.position.x,g.z-FURN.mug.position.z)<1.4&&!FURN.mug.userData.down)return '<span class="kbd">Click</span> Knock your coffee off the table';
 if(SAVE.furn.includes('tv')&&Math.hypot(g.x-FPX('tv',-7.6,.6),g.z-FPZ('tv',-7.6,.6))<2)return '<span class="kbd">T</span> Watch the local news';if(SAVE.furn.includes('table')&&Math.hypot(g.x-FPX('table',-6.5,-1.5),g.z-FPZ('table',-6.5,-1.5))<2.2)return '<span class="kbd">T</span> Host a dinner party (20 bread)';
 if(Math.hypot(g.x-WINDOW.x,g.z-WINDOW.z)<3)return '<span class="kbd">T</span> Work a shift at Burger Barn';if(Math.hypot(g.x-GYM.x,g.z-GYM.z)<2.2)return '<span class="kbd">T</span> Bench press (Bessie spots you)';if(Math.hypot(g.x-SPA.x,g.z-SPA.z)<2.6)return '<span class="kbd">T</span> Day spa (30 bread)';
 if(Math.hypot(g.x-120,g.z+55)<5)return '<span class="kbd">T</span> City Hall (jury duty, taxes)';const bb=BIRDBATHS.find(b=>Math.hypot(g.x-b.x,g.z-b.z)<1.6);if(bb)return LF.hyg<95?'Hop in to take a bath':'Birdbath (you’re already clean)';return null;}
const BIRDBATHS=[{x:-28.5,z:-35.4}];
function bathTick(dt){for(const b of BIRDBATHS)if(Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)<.7&&goose.pos.y>.7){if(LF.hyg<100){LF.hyg=Math.min(100,LF.hyg+dt*25);if(Math.random()<dt*6)puff(V(b.x,1,b.z),1,0xbfe6ff);if(LF.hyg>=99&&!G.bathMsg){G.bathMsg=1;toast('<em>Bath.</em>You dried off with a hand towel.');}}}else if(LF.hyg<90)G.bathMsg=0;}
function lifeUpdate(dt){lifeTick(dt);pigeonsUpdate(dt);laundryUpdate(dt);furnUpdate(dt);partyUpdate(dt);shiftUpdate(dt);gymUpdate(dt);carLifeUpdate(dt);bathTick(dt);if(BENCH){if(!goose.sit)BENCH=null;else{goose.pos.set(BENCH.x,.5,BENCH.z);goose.speed=0;}}}
// new quests for new things
QUESTS.push({id:'g4',g:'gloria',t:'Feed the Birds',a:'Sit on a park bench and feed my people. Fifteen crumbs. You’ll get hungry. You’re a bird too. Push through.',d:'My people are fed. You are hungry. That’s the circle of life.',type:'feed',p:{n:15},r:30},
 {id:'b3',g:'bev',t:'Housewarming',a:'Nice nest. Now act like you live there. Buy a dining table from the catalog and host a dinner party. I’ll bring a casserole.',d:'Great party. My casserole was a log. Nobody ate it. Respect.',type:'party',p:{},r:40},
 {id:'w3',g:'whiskers',t:'Employee of the Month',a:'I had a job once. Hated it. You should get one. Work a shift at Burger Barn and serve at least three people.',d:'You have a job. I feel nothing. Thank you.',type:'shift',p:{},r:35},
 {id:'p4',g:'pistachio',t:'SPIN CYCLE',a:'Put a frisbee in a washing machine. I need to know what happens. I NEED TO KNOW.',d:'IT’S CLEAN?! WHAT?! INCREDIBLE!',type:'wash',p:{},r:25});
for(const q of QUESTS.slice(-4))(QBY[q.g]=QBY[q.g]||[]).push(q);

let refuseT=0;function shopAllows(I){if(I===PAWN&&VIBEID==='naked'){if(G.t>refuseT){refuseT=G.t+6;toast('<em>Vic</em>“No shirt, no shoes, no service.”','bad');}return false;}if(I===THREADS&&VIBEID==='naked'&&G.t>refuseT){refuseT=G.t+30;toast('<em>Paulette</em>“Come on in. We can help with that.”');}return true;}

/* =====================================================================
   REAL MONEY (not bread), PICKPOCKETING, ROBBERIES, THE BANK, AND THUMBS
   ===================================================================== */
if(SAVE.cash===undefined)SAVE.cash=0;
function addCash(n,why,quiet){n=Math.round(n);if(!n)return;SAVE.cash=Math.max(0,SAVE.cash+n);persist();const w=$('wallet');if(w){w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');}if(!quiet&&n>0)toast(`<em>+$${n}</em>${esc(why||'')}`);if(n>0){sTone(null,1200,1600,.06,'square',.06);setTimeout(()=>sTone(null,1600,2000,.06,'square',.06),70);}}
const BREADNO=['We don’t accept bread.','Cash or card only.','I can’t take that. That’s bread.','Sorry. Cash or card.'];
function spendCash(n,who){n=Math.round(n*(EQ('pocketsquare')?.85:1)*priceMul());if(SAVE.cash>=n){SAVE.cash-=n;persist();sTone(null,520,390,.12,'square',.08);return true;}
 if(SAVE.bread>=n)toast(`<em>${esc(who||'The cashier')}</em>“${pick(BREADNO)}”`,'bad');else toast(`<em>Not enough cash.</em>You need $${n}. You have $${SAVE.cash}.`,'bad');return false;}
/* ---------- thumbs ---------- */
const THUMBGAG={};function thumbs(k,txt){THUMBGAG[k]=1;}

/* low-hygiene stink: faint green wisps that rise and fade. Not feathers, so they used to read as shedding */
const STINK=[];{const sg=new THREE.SphereGeometry(.07,8,6);for(let i=0;i<14;i++){const m=new THREE.Mesh(sg,new THREE.MeshBasicMaterial({color:0x9ac25a,transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene.add(m);STINK.push({m,t:0,ph:0});}}
function stinkPuff(g){const s=STINK.find(q=>q.t<=0);if(!s)return;s.t=1.8;s.ph=rand(0,6.28);s.m.visible=true;s.m.position.set(g.pos.x+rand(-.3,.3),g.pos.y+.5,g.pos.z+rand(-.3,.3));}
function stinkTick(dt){for(const s of STINK){if(s.t<=0)continue;s.t-=dt;s.ph+=dt*3;const m=s.m;m.position.y+=dt*.45;m.position.x+=Math.sin(s.ph)*dt*.25;const k=s.t/1.8;m.material.opacity=Math.sin(k*Math.PI)*.35;m.scale.setScalar(1+(1-k)*1.6);if(s.t<=0)m.visible=false;}}

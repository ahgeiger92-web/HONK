/* =====================================================================
   REAL MONEY (not bread), PICKPOCKETING, ROBBERIES, THE BANK, AND THUMBS
   ===================================================================== */
if(SAVE.cash===undefined)SAVE.cash=0;
function addCash(n,why,quiet){n=Math.round(n);if(!n)return;SAVE.cash=Math.max(0,SAVE.cash+n);persist();const w=$('wallet');if(w){w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');}if(!quiet&&n>0)toast(`<em>+$${n}</em>${esc(why||'')}`);if(n>0){sTone(null,1200,1600,.06,'square',.06);setTimeout(()=>sTone(null,1600,2000,.06,'square',.06),70);}}
const BREADNO=['We don’t accept bread. It’s bread. It’s not money.','Is that… bread? We take cash. Bread is food.','Sir, this is a business. That is a dinner roll.','I can’t ring up bread. There’s no button for it. I checked.'];
function spendCash(n,who){n=Math.round(n*(EQ('pocketsquare')?.85:1)*priceMul());if(SAVE.cash>=n){SAVE.cash-=n;persist();sTone(null,520,390,.12,'square',.08);return true;}
 if(SAVE.bread>=n)toast(`<em>${esc(who||'The cashier')}</em>“${pick(BREADNO)}” You need $${n} in actual money.`,'bad');else toast(`<em>Not enough cash.</em>You need $${n}. You have $${SAVE.cash}. Work for it, or steal it.`,'bad');return false;}
/* ---------- thumbs ---------- */
const THUMBGAG={};function thumbs(k,txt){if(THUMBGAG[k])return;THUMBGAG[k]=1;toast(`<em>No thumbs.</em>${txt}`);}
/* ---------- pickpocketing ---------- */
function tryPickpocket(){if(goose.holding||DRV.car||G.prison||INSIDE)return false;const f=fwd();let best=null,bd=1.5;
 for(const n of NPCS){if(n.active===false||n.state==='hurt'||n.state==='chase')continue;const dx=n.pos.x-goose.pos.x,dz=n.pos.z-goose.pos.z,d=Math.hypot(dx,dz);if(d>bd)continue;if((dx*f.x+dz*f.z)/(d||1)<.3)continue;best=n;bd=d;}
 if(!best)return false;const n=best;goose.peckT=.3;
 if(n.role==='kid'){toast('<em>No.</em>That’s a child. Even you have limits.');return true;}
 if(G.t<(n.pickT||0)){sayText(n,'You already got me. I have nothing left. Except my dignity. Don’t.',true);return true;}n.pickT=G.t+150;
 const nf={x:Math.sin(n.rot),z:Math.cos(n.rot)};const behind=((goose.pos.x-n.pos.x)*nf.x+(goose.pos.z-n.pos.z)*nf.z)<-.1;
 let ch=(behind?.6:.12)+(goose.crouch?.2:0)+(n.sit?.1:0)+(VIBEID==='work'?.08:0)-(LF.hyg<30?.25:0)-(VIBEID==='criminal'?.15:0);
 if(Math.random()<ch){const cash=Math.round(rand(4,26)*(['shopper','neighbor'].includes(n.role)?1.4:1)*(n.id==='gary'||n.id==='barbara'?2:1));const o=addObj('wallet',`${n.name}’s wallet`,goose.pos.x,.5,goose.pos.z,'none',{cash,from:n.name});o.heldBy=goose;o.rest=false;goose.holding=o;sPop();
  toast('<em>Got the wallet.</em>You can’t open it. You have no thumbs. You know a raccoon who does.');chaos(4,null);for(const q of qActive('pick'))qProgress(q,1);}
 else{n.annoy+=4;n.sayCD=0;sayText(n,behind?pick(['Did that goose just… reach into my pocket?!','HEY. That’s my pocket!','Excuse me. EXCUSE me.']):pick(['I can SEE you. You’re right in front of me.','That’s not how pickpocketing works, goose.']),true);chaos(6,`Botched pickpocketing ${n.name}`,n.pos);if(!n.sit)startChase(n,'shoo');}
 return true;}
function openWallet(helper){const o=goose.holding;dropHeld(true);o.gone=true;o.mesh.visible=false;const fee=Math.round(o.cash*.2);const extra=pick(['a library card','a photo of somebody’s cat','a coupon for 10% off gutters','a receipt for one (1) banana','a punch card for Sunny’s Diner, one punch from free','a tiny picture of the Mayor','a gift card to a store that closed in 2009']);
 sayText(helper,'*opens it with his thumbs*',true);showDlg(helper.name+' · has thumbs',`${helper.name} opens the wallet. Inside: $${o.cash}, ${extra}, and lint. He keeps $${fee} as a “thumb fee.” It is non-negotiable. He has thumbs and you do not.`,[[`Take $${o.cash-fee}`,()=>addCash(o.cash-fee,'From '+o.from+'’s wallet')]]);}
/* ---------- the phone ---------- */
function vicBuyOpts(){const o=[];if(!SAVE.phone)o.push([`Buy a burner phone ($${priceOf(35)})`,()=>{if(!spendCash(35,'Vic')){return;}SAVE.phone=1;persist();toast('<em>Burner phone.</em>Press P to use it. Good luck. You have no thumbs.');}]);o.push(['Rob the register',()=>robStore('pawn',VIC)]);return o;}
function phoneUse(){if(G.prison){toast('<em>Contraband.</em>Weasel sells phones in here. Different phone.');return;}if(!SAVE.phone){toast('<em>No phone.</em>Vic at the Pawn & Loan sells burners.');return;}
 if(!SAVE.phoneUnlocked){SAVE.phoneUnlocked=1;persist();return showDlg('Your phone','You try to unlock it. Face ID does not recognize geese. You try the passcode with your beak. 1… 1… 1… 1. It works. It was 1-1-1-1. Of course it was.',[['Open contacts',()=>setTimeout(phoneUse,60)]]);}
 showDlg('Contacts','Every button is very small. You are a goose.',[
  ['Rocco (has thumbs)',()=>{ROCCO.pos.set(goose.pos.x+rand(-2,2),0,goose.pos.z+2.5);ROCCO.carryObj=null;if(!ROCCO.follow){ROCCO.follow=true;const used=FRIENDS.filter(f=>f.follow&&f!==ROCCO).map(f=>f.slot);ROCCO.slot=[0,1,2].find(s=>!used.includes(s))||0;}puff(V(ROCCO.pos.x,.4,ROCCO.pos.z),6,0x888888);sayText(ROCCO,'*chitters* (He was already here. He’s always nearby. Don’t think about it.)',true);}],
  [`Sunny’s Pizza ($${priceOf(12)})`,()=>{if(!spendCash(12,'Sunny’s Pizza'))return;toast('<em>Order placed.</em>“Pizza for… Goose? Is that a first name?” 15 seconds.');setTimeout(()=>{if(G.prison)return;const f=fwd();const o=addObj('pizza','Delivery pizza',goose.pos.x+f.x*1.5,0,goose.pos.z+f.z*1.5,'none',{food:true});o.rest=false;o.vel.set(0,2,0);toast('<em>Pizza’s here.</em>The driver left it on the ground and sprinted away. No tip. You can’t tip. No thumbs.');},15000);}],
  ['Lionel Pemberton, Esq.',()=>{const c=Math.min(5,SAVE.cash);SAVE.cash-=c;showDlg('Lionel Pemberton, Esq.','“Pemberton Law, we lose so you don’t have to— wait, that’s wrong.” You’re put on hold. The hold music is Lionel humming. 40 minutes. He hangs up on you. You were billed $5.',[]);}],
  ['Mom',()=>{buff('party',180,true);showDlg('Mom','She’s a goose. She honked. You honked. Nobody said anything else. It was really nice.',[]);}],
  ['Text Gloria',()=>{showDlg('Messages','You try to type. Every letter comes out “H.” You send “HHHHHHHH.” Gloria replies: “lol same.”',[]);}],
  ['911',()=>{chaos(15,'Prank-called 911',goose.pos);showDlg('911','You honk into the phone. “Ma’am? Ma’am, are you okay?” They trace the call. Police are on the way. To you.',[]);}]]);}
/* ---------- robbery ---------- */
const ROBBED={};const ROBPAY={pawn:[40,110],threads:[30,90],burger:[15,45],gas:[25,70],bank:[120,260]};const ROBNAME={pawn:'the Pawn & Loan',threads:'Feathers & Threads',burger:'Burger Barn',gas:'the Gas-N-Go',bank:'Westhaven Savings & Loan'};
function robStore(id,clerk){setTimeout(()=>robStoreNow(id,clerk),60);}
function robStoreNow(id,clerk){if(ROBBED[id]===G.day){showDlg(clerk.name,'We already got robbed today. By you. Come back tomorrow. Actually, don’t.',[]);return;}
 if(Math.random()<.22){ROBBED[id]=G.day;showDlg(clerk.name,pick(['No. You’re a goose. Go home.','I’m not giving money to a goose. Go home.','…No. Go home, goose.','I’m on my break. Also you’re a goose. Go home.']),[]);return;}
 const masked=EQ('robbermask');const amt=Math.round(rand(...ROBPAY[id]));ROBBED[id]=G.day;
 showDlg(clerk.name,masked?pick(['A masked… goose. Okay. Okay. Here. Please don’t honk.','I can’t identify you. You could be any goose. Take it.','I’ll tell them it was a tall man. With a beak.']):pick(['Wait, you’re the goose from the news. Fine. Here. Smile for the camera, it’s right there.','Okay. Here. The camera got a great angle of you, by the way. Really flattering.']),
  [[`Take the $${amt} (in a bag, in your beak)`,()=>{addCash(amt,'Robbed '+ROBNAME[id]);robHeat(id,masked);}]]);}
function robHeat(id,masked){const big=id==='bank';chaos(masked?35:50,`Robbed ${ROBNAME[id]}`,goose.pos);G.menace=Math.max(G.menace,masked?(big?128:96):(big?165:112));for(const q of qActive('rob'))if(!q.p.id||q.p.id===id)qProgress(q,1);
 if(!masked){toast('<em>Smile.</em>The cameras got a clear shot of your face. They know which goose.','bad');post('Westhaven PD',`${ROBNAME[id]} was robbed. Security footage shows a goose. Not “a” goose. THE goose. We have his face. It’s very clear. He looked right at the camera.`);}
 else post('Westhaven PD',`${ROBNAME[id]} was robbed by a masked suspect. Witnesses describe the suspect as “goose-shaped.” We are not ruling anything out.`);}
/* ---------- the bank ---------- */
{const bg=new THREE.Group();scene.add(bg);bldg(bg,72,86,-89,-77,7,0xd8d2c6,{map:TX.concrete,sign:'WESTHAVEN SAVINGS & LOAN',signBg:'#1d2b44',label:'BANK'});for(let i=0;i<4;i++)cyl(.35,.4,6.4,M(0xf4f1ea),73.5+i*3.4,3.2,-76.6,bg,10);mergeStatic(bg);
 try{const g=base.getContext('2d');g.fillStyle='#b9b2a4';g.fillRect((72+260)*2,(-89+260)*2,28,24);g.font='bold 11px Inter, Arial';g.fillStyle='rgba(255,255,255,.75)';g.textAlign='center';g.fillText('BANK',(79+260)*2,(-83+260)*2+4);}catch(e){}}
const ATM={x:76,z:-76.4};box(.7,1.5,.5,M(0x3a4048,{metalness:.5}),ATM.x,.75,ATM.z+.1);box(.5,.3,.02,new THREE.MeshStandardMaterial({color:col(0x2ec4ff),emissive:col(0x2ec4ff),emissiveIntensity:.6}),ATM.x,1.15,ATM.z-.16,scene,false);addCol(ATM.x-.35,ATM.x+.35,ATM.z-.15,ATM.z+.35,1.5);
const BANK=interior('bank',{name:'Westhaven Savings & Loan',kind:'shop',door:{x:83.2,z:-76.4},out:{x:83.2,z:-74.8,h:0}});
const VAULT={open:false,day:-1,crack:0,loot:[]};
{const I=BANK;buildRoom(I,14,10,0xe8e4da,0x7a6a5a);furn(I,'counter',-2.5,-1.4);furn(I,'counter',.6,-1.4);furn(I,'table',-4.5,2.6);
 const st=M(0x6f767e,{metalness:.8,roughness:.35});const X=I.X,Z=I.Z;
 box(.3,3.2,3.2,st,X(3.15),1.6,Z(-3.4),I.bg);addCol(X(3),X(3.3),Z(-5),Z(-1.8),6).noStand=true;box(1.2,3.2,.3,st,X(3.6),1.6,Z(-1.95),I.bg);addCol(X(3),X(4.2),Z(-2.1),Z(-1.8),6).noStand=true;box(1.2,3.2,.3,st,X(6.4),1.6,Z(-1.95),I.bg);addCol(X(5.8),X(7),Z(-2.1),Z(-1.8),6).noStand=true;box(4,.3,3.3,st,X(5),3.3,Z(-3.4),I.bg);
 mergeStatic(I.bg);
 const dg=new THREE.Group();dg.position.set(X(4.2),0,Z(-1.95));scene.add(dg);const dm=M(0x9aa0a6,{metalness:.9,roughness:.25});const d=cyl(1.1,1.1,.3,dm,.8,1.4,0,dg,24);d.rotation.x=Math.PI/2;cyl(.25,.25,.15,M(0x3a3a3a,{metalness:.8}),.8,1.4,-.2,dg,16).rotation.x=Math.PI/2;for(let i=0;i<3;i++){const sp=box(.9,.08,.08,M(0xc8ccd0,{metalness:.9}),.8,1.4,-.25,dg);sp.rotation.z=i*Math.PI/3;}
 VAULT.door=dg;VAULT.col=addCol(X(4.2),X(5.8),Z(-2.1),Z(-1.8),6);VAULT.col.noStand=true;VAULT.x=X(5);VAULT.z=Z(-1.4);}
const TELLER={h:makeHuman({skin:0xc68b59,shirt:0x2c5fa8,pants:0x2b2b2b,hair:0x1a1410,bun:true,glasses:0x111111}),pos:V(BANK.X(-1),0,BANK.Z(-2.7)),rot:0,name:'Gwendolyn',h2:1.9,sayCD:0,bubbleT:0};TELLER.h.g.position.copy(TELLER.pos);
function stockVault(){for(const o of VAULT.loot)if(!o.gone&&!o.heldBy){o.gone=true;o.mesh.visible=false;}VAULT.loot=[];const I=BANK;
 for(const [x,z] of [[4,-3.4],[4.9,-4.2],[5.8,-3.2]])VAULT.loot.push(addObj('moneybag','Bag of money',I.X(x),0,I.Z(z),'none',{cash:Math.round(rand(140,300))}));VAULT.loot.push(addObj('goldbar','Gold bar (bank issue)',I.X(5.6),0,I.Z(-4.5),'none',{}));}
stockVault();
function bankTalk(){const g=goose.pos;
 if(Math.hypot(g.x-VAULT.x,g.z-VAULT.z)<2.2){if(VAULT.open){showDlg('The vault','It’s open. Bags of money. You can carry one at a time. In your beak. Like a goose.',[]);return true;}
  if(VAULT.crack>0){showDlg('The vault','Rocco is working on it. Do not distract him. He is concentrating with his thumbs.',[]);return true;}
  if(ROCCO.follow&&dist(ROCCO.pos,goose.pos)<10){showDlg('The vault','A combination dial. Dials require thumbs. Rocco has thumbs. Rocco cracks his knuckles.',[['“Rocco. Do the thing.”',()=>{VAULT.crack=8;sayText(ROCCO,'*click… click… click…*',true);}]]);return true;}
  showDlg('The vault','A combination dial. Dials require thumbs. You peck it. It does nothing. You honk at it. It does nothing. You know a raccoon who has thumbs. Rocco. Call him (P), or bring him.',[]);thumbs('vault','Vaults have dials. Dials need thumbs.');return true;}
 if(dist(TELLER.pos,goose.pos)<3.2){showDlg('Gwendolyn · Teller','Welcome to Westhaven Savings & Loan. Do you have an account? You can’t open one. You’d have to sign a form. With a pen. You see the problem.',[['Make a deposit (bread)',()=>setTimeout(()=>showDlg('Gwendolyn','I can’t deposit bread. It’s bread. It’s not money. Please take it out of the deposit slot. It’s getting crumbs everywhere.',[]),60)],['Rob the teller',()=>robStore('bank',TELLER)]]);return true;}
 return false;}
function vaultUpdate(dt){if(VAULT.crack>0){VAULT.crack-=dt;if(INSIDE===BANK&&ROCCO.follow){walk(ROCCO,VAULT.x-.4,VAULT.z+.6,3,dt);}if(VAULT.crack<=0){VAULT.open=true;VAULT.day=G.day;VAULT.col.h=-1;sNoise(V(VAULT.x,1,VAULT.z),{len:1,type:'lowpass',f:300,vol:.6});sayText(ROCCO,'*cracks it* (Thumbs.)',true);toast('<em>The vault is open.</em>Grab a bag. One at a time. You only have one mouth.');robHeat('bank',EQ('robbermask'));for(const q of qActive('vault'))qProgress(q,1);}}
 if(VAULT.door)VAULT.door.rotation.y=lerp(VAULT.door.rotation.y,VAULT.open?-1.9:0,1-Math.exp(-2*dt));
 if(VAULT.open&&G.day!==VAULT.day&&INSIDE!==BANK){VAULT.open=false;VAULT.col.h=6;stockVault();}
 if(INSIDE===BANK)animHuman(TELLER.h,dt,'idle',0,G.t);
 const o=goose.holding;if(o&&o.kind==='moneybag'&&!INSIDE){const rc=ROCCO.follow&&dist(ROCCO.pos,goose.pos)<8;const fee=rc?Math.round(o.cash*.15):0;dropHeld(true);o.gone=true;o.mesh.visible=false;
  showDlg('Counting',rc?`You can’t count it. No thumbs. Rocco counts it: $${o.cash}. He takes $${fee} as a “thumb fee.”`:`You can’t count it. No thumbs. You decide it’s “a lot.” It’s $${o.cash}.`,[[`Take $${o.cash-fee}`,()=>addCash(o.cash-fee,'The bank’s money (now yours)')]]);}}
/* ---------- other registers: Burger Barn & the Gas-N-Go ---------- */
function moneyTalk(){if(G.prison)return false;const o=goose.holding;
 if(o&&o.kind==='wallet'){const lenny=WILDID.lenny;if(dist(ROCCO.pos,goose.pos)<3){openWallet(ROCCO);return true;}if(lenny&&dist(lenny.pos,goose.pos)<3){openWallet(lenny);return true;}}
 if(INSIDE)return false;
 if(Math.hypot(goose.pos.x-ATM.x,goose.pos.z-ATM.z)<1.8){showDlg('ATM','INSERT CARD. You don’t have a card. You couldn’t insert it anyway. You peck the screen. It says “PLEASE SEE A TELLER.” You are not welcome here.',[]);thumbs('atm','ATMs want cards. Cards need fingers.');return true;}
 const dot=NPCS.find(n=>n.id==='dottie');if(dot&&dot.active!==false&&dist(dot.pos,goose.pos)<2.6){showDlg('Dottie · Gas-N-Go','Pump 3 is broken. Pump 1 is also broken. What do you want.',[['Buy a hot dog ($4)',()=>{if(!spendCash(4,'Dottie'))return;const f=fwd();addObj('hotdog','Gas station hot dog',goose.pos.x+f.x,0,goose.pos.z+f.z,'none',{food:true}).rest=false;toast('<em>Gas station hot dog.</em>It has been rotating since 2019.');}],['Rob the register',()=>robStore('gas',dot)]]);return true;}
 return false;}
/* ---------- prompts & tick ---------- */
function moneyPrompt(){if(G.prison||DRV.car)return null;const o=goose.holding;const g=goose.pos;
 if(o&&o.kind==='wallet'){if(dist(ROCCO.pos,g)<3||(WILDID.lenny&&dist(WILDID.lenny.pos,g)<3))return '<span class="kbd">T</span> Have the raccoon open it (he has thumbs)';return 'A wallet. Find Rocco (he has thumbs), or call him (P)';}
 if(INSIDE===BANK){if(Math.hypot(g.x-VAULT.x,g.z-VAULT.z)<2.2)return VAULT.open?'The vault is open':'<span class="kbd">T</span> Look at the vault';if(dist(TELLER.pos,g)<3.2)return '<span class="kbd">T</span> Talk to Gwendolyn';}
 if(!INSIDE&&!o){const f=fwd();for(const n of NPCS){if(n.active===false||n.state==='chase')continue;const dx=n.pos.x-g.x,dz=n.pos.z-g.z,d=Math.hypot(dx,dz);if(d<1.5&&(dx*f.x+dz*f.z)/(d||1)>.3){const nf={x:Math.sin(n.rot),z:Math.cos(n.rot)};const behind=((g.x-n.pos.x)*nf.x+(g.z-n.pos.z)*nf.z)<-.1;return `<span class="kbd">Click</span> Pickpocket ${esc(n.name)}${behind?'':' (they can see you)'}${goose.crouch?'':' · C to sneak'}`;}}}
 if(!INSIDE&&Math.hypot(g.x-ATM.x,g.z-ATM.z)<1.8)return '<span class="kbd">T</span> Use the ATM';return null;}
function moneyUpdate(dt){vaultUpdate(dt);}
QUESTS.push({id:'l3',g:'lenny',t:'Light Fingers',a:'You want real money? Humans keep it in little leather pouches. Sneak up behind three people (C to crouch) and pick their pockets. Bring the wallets to me or Rocco. We have thumbs.',d:'Three wallets. You’re a natural. A natural what, I don’t know.',type:'pick',p:{n:3},r:40,req:'l1'},
 {id:'v3',g:'vincent',t:'The Big Score',a:'The bank. The vault. You can’t open it, you have no thumbs. Rocco can. Get a robber mask from Paulette, call Rocco (P), and crack it.',d:'The vault. You absolute legend. I did nothing and I feel incredible.',type:'vault',p:{},r:200,req:'v2'},
 {id:'pg7',g:'gerald',t:'Stick ’Em Up',a:'Vic wants to know if the competition is “robbable.” Rob any register in town. Wear a mask. Or don’t. Vic wants to see what happens.',d:'Vic is delighted. And concerned. Mostly delighted.',type:'rob',p:{},r:60,req:'pg1'});
for(const q of QUESTS.slice(-3))(QBY[q.g]=QBY[q.g]||[]).push(q);

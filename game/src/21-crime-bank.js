/* ---------- pickpocketing ---------- */
function tryPickpocket(){if(goose.holding||DRV.car||G.prison||INSIDE)return false;const f=fwd();let best=null,bd=1.5;
 for(const n of NPCS){if(n.active===false||n.state==='hurt'||n.state==='chase')continue;const dx=n.pos.x-goose.pos.x,dz=n.pos.z-goose.pos.z,d=Math.hypot(dx,dz);if(d>bd)continue;if((dx*f.x+dz*f.z)/(d||1)<.3)continue;best=n;bd=d;}
 if(!best)return false;const n=best;goose.peckT=.3;
 if(n.role==='kid'){toast('<em>No.</em>You can’t pickpocket a child.');return true;}
 if(G.t<(n.pickT||0)){sayText(n,'You already got me. I have nothing left. Except my dignity. Don’t.',true);return true;}n.pickT=G.t+150;
 const nf={x:Math.sin(n.rot),z:Math.cos(n.rot)};const behind=((goose.pos.x-n.pos.x)*nf.x+(goose.pos.z-n.pos.z)*nf.z)<-.1;
 let ch=(behind?.6:.12)+(goose.crouch?.2:0)+(n.sit?.1:0)+(VIBEID==='work'?.08:0)-(LF.hyg<30?.25:0)-(VIBEID==='criminal'?.15:0)+skLv('stealth')*.025;
 if(Math.random()<ch){skXP('stealth',4);const cash=Math.round(rand(4,26)*(['shopper','neighbor'].includes(n.role)?1.4:1)*(n.id==='gary'||n.id==='barbara'?2:1));const o=addObj('wallet',`${n.name}’s wallet`,goose.pos.x,.5,goose.pos.z,'none',{cash,from:n.name});o.heldBy=goose;o.rest=false;goose.holding=o;if(o.qid)sqGrab(o);sPop();
  toast('<em>Wallet.</em>You can’t get it open. Rocco might be able to.');chaos(4,null);for(const q of qActive('pick'))qProgress(q,1);}
 else{n.annoy+=4;n.sayCD=0;sayText(n,behind?pick(['Did that goose just… reach into my pocket?!','HEY. That’s my pocket!','Excuse me. EXCUSE me.']):pick(['I can SEE you. You’re right in front of me.','That’s not how pickpocketing works, goose.']),true);chaos(6,`Botched pickpocketing ${n.name}`,n.pos);if(!n.sit)startChase(n,'shoo');}
 return true;}
function openWallet(helper){const o=goose.holding;dropHeld(true);o.gone=true;o.mesh.visible=false;const fee=Math.round(o.cash*.2);const extra=pick(['a library card','a photo of somebody’s cat','a coupon for 10% off gutters','a receipt for one (1) banana','a punch card for Sunny’s Diner, one punch from free','a tiny picture of the Mayor','a gift card to a store that closed in 2009']);
 sayText(helper,'*opens it*',true);showDlg(helper.name,`${helper.name} opens the wallet. Inside: $${o.cash}, ${extra}, and some lint. He keeps $${fee}.`,[[`Take $${o.cash-fee}`,()=>addCash(o.cash-fee,'From '+o.from+'’s wallet')]]);}
/* ---------- the phone ---------- */
function vicBuyOpts(){const o=[];if(!SAVE.phone)o.push([`Buy a burner phone ($${priceOf(35)})`,()=>{if(!spendCash(35,'Vic')){return;}SAVE.phone=1;persist();toast('<em>Burner phone.</em>Press P to use it.');}]);o.push(['Rob the register',()=>robStore('pawn',VIC)]);return o;}
function phoneUse(){if(G.prison){toast('<em>No phone.</em>It was confiscated at intake.');return;}if(!SAVE.phone){toast('<em>No phone.</em>Vic at the Pawn & Loan sells burners.');return;}
 if(!SAVE.phoneUnlocked){SAVE.phoneUnlocked=1;persist();return showDlg('Your phone','Face ID failed. Try again. Face ID failed. Enter passcode. You enter 1-1-1-1 with your beak. It works.',[['Open contacts',()=>setTimeout(phoneUse,60)]]);}
 showDlg('Contacts','Recent calls: none.',[['Sort contacts by grudge',()=>setTimeout(grudgeDlg,60)],
  ['Rocco',()=>{ROCCO.pos.set(goose.pos.x+rand(-2,2),0,goose.pos.z+2.5);ROCCO.carryObj=null;if(!ROCCO.follow){ROCCO.follow=true;const used=FRIENDS.filter(f=>f.follow&&f!==ROCCO).map(f=>f.slot);ROCCO.slot=[0,1,2].find(s=>!used.includes(s))||0;}puff(V(ROCCO.pos.x,.4,ROCCO.pos.z),6,0x888888);sayText(ROCCO,'*chitters*',true);}],
  [`Sunny’s Pizza ($${priceOf(12)})`,()=>{if(!spendCash(12,'Sunny’s Pizza'))return;toast('<em>Order placed.</em>Estimated delivery: 15 seconds.');setTimeout(()=>{if(G.prison)return;const f=fwd();const o=addObj('pizza','Delivery pizza',goose.pos.x+f.x*1.5,0,goose.pos.z+f.z*1.5,'none',{food:true});o.rest=false;o.vel.set(0,2,0);toast('<em>Delivery.</em>The driver set it on the ground and left quickly.');},15000);}],
  ['Lionel Pemberton, Esq.',()=>{const c=Math.min(5,SAVE.cash);SAVE.cash-=c;showDlg('Lionel Pemberton, Esq.','“Pemberton Law, please hold.” You are on hold for 40 minutes. The call drops. You are billed $5 for the call.',[]);}],
  ['Mom',()=>{buff('party',180,true);showDlg('Mom','She honked. You honked. Neither of you said anything else. It was nice.',[]);}],
  ...sbContacts(),['Text Gloria',()=>{showDlg('Messages','You: hhhhhhhhhhhh\nGloria: lol same',[]);}],
  ['911',()=>{chaos(15,'Prank-called 911',goose.pos);showDlg('911','“911, what’s your emergency?” You honk. “Ma’am?” You honk again. “A unit has been dispatched to your location.”',[]);}]]);}
/* ---------- robbery ---------- */
const ROBBED={};const ROBPAY={pawn:[40,110],threads:[30,90],burger:[15,45],gas:[25,70],bank:[120,260]};const ROBNAME={pawn:'the Pawn & Loan',threads:'Feathers & Threads',burger:'Burger Barn',gas:'the Gas-N-Go',bank:'Westhaven Savings & Loan'};
function robStore(id,clerk){setTimeout(()=>robStoreNow(id,clerk),60);}
function robStoreNow(id,clerk){if(ownRob(id,clerk))return;if(ROBBED[id]===G.day){showDlg(clerk.name,'We were already robbed today. By you. We’re closed.',[]);return;}
 if(Math.random()<.22){ROBBED[id]=G.day;showDlg(clerk.name,pick(['No. You’re a goose. Go home.','I’m not giving money to a goose. Go home.','…No. Go home, goose.','I’m on my break. Also you’re a goose. Go home.']),[]);return;}
 const masked=EQ('robbermask');const amt=Math.round(rand(...ROBPAY[id]));ROBBED[id]=G.day;
 showDlg(clerk.name,masked?pick(['Okay. Okay. Take it. Please don’t hurt anyone.','Here. That’s everything in the drawer.','Take it. I’m not paid enough for this.']):pick(['You’re the one from the news. …Here. Just take it.','Okay. Here. You know there’s a camera right there, right?']),
  [[`Take the $${amt}`,()=>{addCash(amt,'Robbed '+ROBNAME[id]);robHeat(id,masked);}]]);}
function robHeat(id,masked){const big=id==='bank';chaos(masked?35:50,`Robbed ${ROBNAME[id]}`,goose.pos);G.menace=Math.max(G.menace,masked?(big?72:40):(big?110:62));for(const q of qActive('rob'))if(!q.p.id||q.p.id===id)qProgress(q,1);
 if(!masked){toast('<em>On camera.</em>Security footage got a clear look at you.','bad');post('Westhaven PD',`${ROBNAME[id]} was robbed. Security footage clearly shows the suspect. It is the goose. Anyone with information should contact Westhaven PD.`);}
 else post('Westhaven PD',`${ROBNAME[id]} was robbed by a masked suspect. Witnesses describe the suspect as approximately two feet tall.`);}
/* ---------- the bank ---------- */
{const bg=new THREE.Group();scene.add(bg);bldg(bg,72,84.4,-89,-77,7,0xd8d2c6,{map:TX.concrete,label:'BANK'});BIG.push({x:78.2,z:-83,name:'BANK'});{const cw=M(0xf4f1ea);for(let i=0;i<4;i++)cyl(.35,.4,3.55,cw,73.3+i*3.4,1.78,-76.6,bg,10);/* spaced so the door (x81.9) sits between two columns; the bank stops 2 m short of the x90 street so its sidewalk runs past */box(12.8,.9,1.0,cw,78.2,4.0,-76.6,bg);box(13.2,.22,1.25,cw,78.2,4.55,-76.6,bg);const t=signTex('WESTHAVEN SAVINGS & LOAN','#1d2b44','#f6efe0',1024,100,'900 70px Impact, Arial');mesh(new THREE.PlaneGeometry(10,.98),new THREE.MeshStandardMaterial({map:t,roughness:.6}),78.2,5.4,-76.93,bg,false);}/* the name on the wall above the portico */mergeStatic(bg);
 try{const g=base.getContext('2d');g.fillStyle='#b9b2a4';g.fillRect((72+MAPO)*MAPK,(-89+MAPO)*MAPK,12.4*MAPK,12*MAPK);g.font='bold 20px Inter, Arial';g.fillStyle='rgba(255,255,255,.8)';g.textAlign='center';g.fillText('BANK',(78.2+MAPO)*MAPK,(-83+MAPO)*MAPK+7);}catch(e){}}
const ATM={x:75,z:-76.4};box(.7,1.5,.5,M(0x3a4048,{metalness:.5}),ATM.x,.75,ATM.z+.1);box(.5,.3,.02,new THREE.MeshStandardMaterial({color:col(0x2ec4ff),emissive:col(0x2ec4ff),emissiveIntensity:.6}),ATM.x,1.15,ATM.z-.16,scene,false);addCol(ATM.x-.35,ATM.x+.35,ATM.z-.15,ATM.z+.35,1.5);
const BANK=interior('bank',{name:'Westhaven Savings & Loan',kind:'shop',door:{x:81.9,z:-76.4},out:{x:81.9,z:-74.8,h:0}});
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
 if(Math.hypot(g.x-VAULT.x,g.z-VAULT.z)<2.2){if(VAULT.open){showDlg('The vault','It’s open.',[]);return true;}
  if(VAULT.crack>0){showDlg('The vault','Rocco is working on the dial.',[]);return true;}
  if(ROCCO.follow&&dist(ROCCO.pos,goose.pos)<10){showDlg('The vault','A combination dial. Rocco cracks his knuckles.',[['“Rocco. Do the thing.”',()=>{VAULT.crack=8;sayText(ROCCO,'*click… click… click…*',true);}]]);return true;}
  showDlg('The vault','A combination dial. You grip it with your beak and turn. It moves one click, then slips back. You try again. One click. It slips back. (Rocco could do this. Call him with P.)',sbVaultOpts());return true;}
 if(dist(TELLER.pos,goose.pos)<3.2){if(SAVE.met.gwendolyn&&storyTalk('gwendolyn'))return true;if(SAVE.met.gwendolyn&&qWants(TELLER)){giverTalk(TELLER);return true;}showDlg('Gwendolyn · Teller',(SAVE.met.gwendolyn?'':(SAVE.met.gwendolyn=1,scriptTx(MEET.gwendolyn)+'\n\n'))+'Welcome to Westhaven Savings & Loan. Do you have an account with us? I’ll just need you to fill out this form, and sign here.',[['Make a deposit (bread)',()=>setTimeout(()=>showDlg('Gwendolyn','Sir, I can’t deposit bread. Please remove it from the slot.',[]),60)],['Rob the teller',()=>robStore('bank',TELLER)]]);return true;}
 return false;}
function vaultUpdate(dt){if(VAULT.crack>0){VAULT.crack-=dt;if(INSIDE===BANK&&ROCCO.follow){walk(ROCCO,VAULT.x-.4,VAULT.z+.6,3,dt);}if(VAULT.crack<=0){VAULT.open=true;VAULT.day=G.day;VAULT.col.h=-1;sNoise(V(VAULT.x,1,VAULT.z),{len:1,type:'lowpass',f:300,vol:.6});sayText(ROCCO,'*cracks it*',true);toast('<em>The vault is open.</em>You can carry one bag at a time.');robHeat('bank',EQ('robbermask'));for(const q of qActive('vault'))qProgress(q,1);}}
 if(VAULT.door)VAULT.door.rotation.y=lerp(VAULT.door.rotation.y,VAULT.open?-1.9:0,1-Math.exp(-2*dt));
 if(VAULT.open&&G.day-VAULT.day>=5&&INSIDE!==BANK){VAULT.open=false;VAULT.col.h=6;stockVault();}
 if(INSIDE===BANK)animHuman(TELLER.h,dt,'idle',0,G.t);
 const o=goose.holding;if(o&&o.kind==='moneybag'&&!INSIDE){const rc=ROCCO.follow&&dist(ROCCO.pos,goose.pos)<8;const fee=rc?Math.round(o.cash*.15):0;dropHeld(true);o.gone=true;o.mesh.visible=false;
  showDlg('Counting',rc?`Rocco counts it. $${o.cash}. He keeps $${fee}.`:`You try to count it. The bills keep sticking to your beak. You give up. It’s $${o.cash}.`,[[`Take $${o.cash-fee}`,()=>addCash(o.cash-fee,'The bank’s money (now yours)')]]);}}

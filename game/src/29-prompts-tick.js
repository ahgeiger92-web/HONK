/* ---------- prompts & tick ---------- */
function moneyPrompt(){if(G.prison||DRV.car)return null;const o=goose.holding;const g=goose.pos;
 if(o&&o.kind==='wallet'){if(dist(ROCCO.pos,g)<3||(WILDID.lenny&&dist(WILDID.lenny.pos,g)<3))return '<span class="kbd">T</span> Ask the raccoon to open it';return 'Wallet. Find Rocco, or call him (P)';}
 if(INSIDE===BANK){if(Math.hypot(g.x-VAULT.x,g.z-VAULT.z)<2.2)return VAULT.open?'The vault is open':'<span class="kbd">T</span> Look at the vault';if(dist(TELLER.pos,g)<3.2)return '<span class="kbd">T</span> Talk to Gwendolyn';}
 if(!INSIDE&&!o){const f=fwd();for(const n of NPCS){if(n.active===false||n.state==='chase')continue;const dx=n.pos.x-g.x,dz=n.pos.z-g.z,d=Math.hypot(dx,dz);if(d<1.5&&(dx*f.x+dz*f.z)/(d||1)>.3){const nf={x:Math.sin(n.rot),z:Math.cos(n.rot)};const behind=((g.x-n.pos.x)*nf.x+(g.z-n.pos.z)*nf.z)<-.1;return `<span class="kbd">Click</span> Pickpocket ${esc(n.name)}${behind?'':' (they can see you)'}${goose.crouch?'':' · C to sneak'}`;}}}
 if(!INSIDE&&Math.hypot(g.x-ATM.x,g.z-ATM.z)<1.8)return '<span class="kbd">T</span> Use the ATM';return null;}
function moneyUpdate(dt){vaultUpdate(dt);}
QUESTS.push({id:'l3',g:'lenny',t:'Light Fingers',a:'You want real money? Humans keep it in little leather pouches. Sneak up behind three people (C to crouch) and pick their pockets. Bring the wallets to me or Rocco.',d:'Three wallets. You’re a natural. A natural what, I don’t know.',type:'pick',p:{n:3},r:40,req:'l1'},
 {id:'v3',g:'vincent',t:'The Big Score',a:'The bank. The vault. You can’t open it. Rocco can. Get a robber mask from Paulette, call Rocco (P), and crack it.',d:'The vault. You absolute legend. I did nothing and I feel incredible.',type:'vault',p:{},r:200,req:'v2'},
 {id:'pg7',g:'gerald',t:'Stick ’Em Up',a:'Vic wants to know if the competition is “robbable.” Rob any register in town. Wear a mask. Or don’t. Vic wants to see what happens.',d:'Vic is delighted. And concerned. Mostly delighted.',type:'rob',p:{},r:60,req:'pg1'});
for(const q of QUESTS.slice(-3))(QBY[q.g]=QBY[q.g]||[]).push(q);

/* =====================================================================
   SANDBOX II · relationships, skills, career ladder, staged heists,
   businesses, car radio, crash debris + ragdolls, chain reactions,
   the weekly town calendar, appliance breakdowns
   ===================================================================== */
for(const [k,v] of [['rel',{}],['sk',{}],['relDay',{}],['biz',{}],['heist',{}],['chain',{}],['brk',{}],['rankI',0],['good',0],['writeups',0],['shiftsN',0]])if(SAVE[k]===undefined)SAVE[k]=v;
const DOWN=['SUN','MON','TUE','WED','THU','FRI','SAT'];const dow=()=>((G.day%7)+7)%7;const dowName=()=>DOWN[dow()];
function sbEl(id,css){let e=document.getElementById(id);if(!e){e=document.createElement('div');e.id=id;e.style.cssText=css;document.body.appendChild(e);}return e;}
function heat(){return RESP.some(r=>r.car&&r.car.g.visible&&r.state!=='leave');}
function onFoot(){return !DRV.car&&!INSIDE&&!G.prison;}

/* ---------------- skills ---------------- */
const SKN={strength:'Strength',stamina:'Stamina',toughness:'Toughness',swimming:'Swimming',stealth:'Stealth',driving:'Driving',lockpick:'Lockpicking',cooking:'Cooking',charm:'Charm'};
const SKFX={strength:'Harder hits in a fight, and heavy things in your bag slow you down less.',stamina:'Sprint longer and catch your breath faster.',toughness:'Every hit hurts a little less.',swimming:'Swim faster.',stealth:'Better pickpocketing, and people notice you a little less.',driving:'Top speed and grip improve with each level.',lockpick:'The sweet spot gets wider with each level.',cooking:'Fewer burnt meals. More recipes.',charm:'People warm up to you faster.'};
function skLv(k){return Math.min(10,Math.floor(Math.sqrt((SAVE.sk[k]||0)/10)));}
function skProg(k){const l=skLv(k);if(l>=10)return 1;const a=l*l*10,b=(l+1)*(l+1)*10;return clamp(((SAVE.sk[k]||0)-a)/(b-a),0,1);}
function skillMul(k){return 1+.06*skLv(k);}
function skillXP(k,n){skXP(k,n);}
function skXP(k,n){if(!SAVE.sk)SAVE.sk={};const a=skLv(k);SAVE.sk[k]=(SAVE.sk[k]||0)+n;const b=skLv(k);if(b>a){persist();toast(`<em>${SKN[k]}: level ${b}</em>${SKFX[k]}`);sTone(null,660,990,.25,'triangle',.1);}}

/* ---------------- relationships ---------------- */
const TIERS=[[-999,'Enemy'],[-40,'Wary'],[-10,'Stranger'],[10,'Acquaintance'],[30,'Friend'],[60,'Close friend']];
function relOf(n){return (n&&SAVE.rel[n.id])||0;}
function tierOf(v){let t=TIERS[0][1];for(const [m,nm] of TIERS)if(v>=m)t=nm;return t;}
function relAdd(n,d,quiet){if(!n||!n.id||n.role==='animal')return;const a=relOf(n),t0=tierOf(a);const dd=d>0?d*(1+.1*skLv('charm')):d;const b=clamp(a+dd,-100,100);SAVE.rel[n.id]=b;const t1=tierOf(b);if(t1!==t0&&!quiet){toast(`<em>${esc(n.name)}</em>${t0} → ${t1}`,d<0?'bad':'');persist();}}
function relHonk(n){D1F.honk=1;if(G.t>(n.honkRelT||0)){n.honkRelT=G.t+6;relAdd(n,-.6,true);}}
function relForgive(n,mode){if(mode!=='shoo')return false;const v=relOf(n);if(v<30)return false;if(Math.random()<(v>=60?.65:.3)){n.sayCD=0;sayText(n,pick(['I’m going to let that one go.','…Okay. Fine.','I didn’t see that.','We’re still friends. Barely.']),true);relAdd(n,-1,true);return true;}return false;}
function talkNPC(r=2.2){if(INSIDE||DRV.car||G.prison)return null;let b=null,bd=r;for(const n of NPCS){if(n.active===false||n.role==='animal'||n===FRANK||!n.h||!n.h.g.visible)continue;if(['chase','hurt','slip','flee','escort','film'].includes(n.state))continue;const d=dist(n.pos,goose.pos);if(d<bd){bd=d;b=n;}}return b;}
const SMALL={_:['They tell you about their gutters.','They tell you about a dream they had. It was about a boat.','They ask if you caught the game. You did not.','They mention the weather twice.','They tell you about their cousin’s divorce. You listen.','They complain about the parking on Elm.','They tell you about a sale at the hardware store.'],
 police:['He tells you about the new radar gun. It’s very accurate.','He says it’s been a quiet week. He looks at you while he says it.'],
 priest:['He asks how you’ve been. He waits for an answer.','He mentions the potluck on Sunday. He says to bring a dish.'],
 grocer:['She tells you avocados are up forty cents.','She tells you about a man who returned a rotisserie chicken.'],
 mail:['She tells you which dogs on her route bite.','She tells you about a package that has been undeliverable since March.'],
 cook:['He tells you the fryer has a personality.','He tells you about corporate.'],
 teen:['She shows you a video on her phone. It’s of you.','She says “no because literally” and doesn’t finish the sentence.'],
 kid:['They tell you a fact about sharks. It is wrong.','They ask if you can fly. You flap. They are satisfied.'],
 hoa:['She tells you about section 4.2.','She asks if you’ve read the newsletter. You have not.'],
 watch:['He tells you he’s been keeping a log. He doesn’t say of what.','He asks where you were Tuesday night.'],
 jogger:['They tell you their split times.','They jog in place the entire time.'],
 neighbor:['They tell you about the new people at the end of the street.','They ask if you’re still over by the pond.']};
const GREET={Enemy:'“What do you want.”',Wary:'“…Hi.”',Stranger:'“Oh. Hello.”',Acquaintance:'“Hey, it’s you.”',Friend:'“Hey! How are you doing?”','Close friend':'“There he is.”'};
function chatNPC(n){if(SAVE.relDay[n.id]===G.day){showDlg(n.name,'“We talked already today. I’m good.”',[]);return;}SAVE.relDay[n.id]=G.day;relAdd(n,4);skXP('charm',3);n.sayCD=0;sayText(n,pick(['Anyway.','So that’s that.','Good talking to you.']),true);showDlg(n.name,pick(SMALL[n.role]||SMALL._).concat(' You stand there and listen. At one point you honk, and it seems appropriate.'),[]);persist();}
function giftNPC(n){const o=goose.holding;if(!o)return;const mine=o.owner===n.id;const food=!!o.food;const val=mine?10:['trophy','jewelry','goldbar','painting','cake','flamingo','gnome'].includes(o.kind)?12:food?7:4;dropHeld(true);o.gone=true;o.mesh.visible=false;relAdd(n,val);skXP('charm',2);
 showDlg(n.name,mine?`“That’s mine. You took that.” They look at it for a while. “…Thank you for bringing it back.”`:pick([`They take the ${o.name.toLowerCase()}. “Oh. Thank you.”`,`“Is this for me?” It is. They don’t know what to do with it. They keep it.`,`They hold the ${o.name.toLowerCase()} for a moment. “That’s really nice of you.”`]),[]);persist();}
function favorNPC(n){if(SAVE.relDay['f'+n.id]===G.day){showDlg(n.name,'“I already helped you today.”',[]);return;}SAVE.relDay['f'+n.id]=G.day;const close=relOf(n)>=60;persist();
 const cash=(lines)=>{const c=Math.round(rand(10,30)*(close?2:1));addCash(c,`From ${n.name}`);showDlg(n.name,pick(lines),[]);};
 switch(n.role){
  case 'police':case 'acofficer':G.menace=Math.max(0,G.menace*(close?.25:.6));return showDlg(n.name,close?'He looks at you for a long time. “I didn’t see anything. Go home.”':'“I’ll tell them I lost you by the pond.”',[]);
  case 'grocer':{const f=fwd();addObj(pick(['apple','banana','cheese','sandwich','donuts']),'Day-old groceries',goose.pos.x+f.x,.3,goose.pos.z+f.z,'none',{food:true});return showDlg(n.name,'She hands you something from the day-old bin. “It’s fine. It’s fine to eat.”',[]);}
  case 'cook':LF.hunger=Math.min(100,LF.hunger+50);return showDlg(n.name,'He slides a tray across the counter. “Employee discount.”',[]);
  case 'hardware':{const any=Object.keys(SAVE.brk).some(k=>SAVE.brk[k]);for(const k in SAVE.brk)SAVE.brk[k]=0;persist();return showDlg(n.name,any?'He comes by your place with a toolbox. Everything works now. He doesn’t charge you.':'“Anything breaks at your place, you call me.”',[]);}
  case 'priest':G.menace*=.8;buff('party',120,true);return showDlg(n.name,'Confession. He listens to all of it. “That’s… a lot.” He gives you ten Hail Marys and a butterscotch.',[]);
  case 'celebrity':G.followers+=800;return showDlg(n.name,'T-Bone posts a photo with you. Caption: “my guy.” 800 new followers.',[]);
  case 'teen':G.followers+=300;return showDlg(n.name,'She films you for thirty seconds. It does numbers. 300 new followers.',[]);
  case 'mail':SAVE.tipEmpty=G.day;return showDlg(n.name,'She tells you which houses on her route are empty today. She says she’s only telling you so you can keep an eye on them.',[]);
  case 'kid':return cash(['They give you their allowance. It’s in quarters. “For bread.”']);
  default:return cash(['“Here. Don’t tell anyone.”','“Pay me back whenever.” They never mention it again.','“Get yourself something.”']);}}
function relDlg(n){const v=relOf(n),t=tierOf(v);const opts=[['Chat',()=>chatNPC(n)]];if(goose.holding&&!['wallet','moneybag'].includes(goose.holding.kind))opts.push([`Give them the ${goose.holding.name.toLowerCase()}`,()=>giftNPC(n)]);if(v>=30)opts.push(['Ask a favor',()=>favorNPC(n)]);opts.push(['Leave',()=>{}]);
 showDlg(`${n.name} · ${t}`,GREET[t],opts);}

/* ---------------- career ladder (Burger Barn) ---------------- */
const RANKS=[['Crew Member',6,0],['Crew Trainer',7,2],['Shift Lead',8,5],['Assistant Manager',10,9],['General Manager',12,14],['District Manager',15,20],['Franchise Owner',18,28]];
function careerRate(){return RANKS[SAVE.rankI][1];}
function gusIntro(){const r=RANKS[SAVE.rankI][0];return SAVE.shiftsN?`You’re on the schedule. ${r}, $${careerRate()} a customer.${SAVE.writeups?` You have ${SAVE.writeups} write-up${SAVE.writeups>1?'s':''} on file.`:''} Clock in when you’re ready.`:'You here about the job? It’s a short shift. Serve the customers at the window. Don’t honk at them. Pays cash.';}
function careerReview(){const s=SHIFT.served,sc=SHIFT.scared;SAVE.shiftsN++;let msg='';
 if(sc>0){SAVE.writeups++;
  if(SAVE.writeups>=4&&SAVE.rankI>0){SAVE.rankI--;SAVE.writeups=0;SAVE.good=RANKS[SAVE.rankI][2];msg=` That’s your fourth write-up. Per policy you’re being moved back to ${RANKS[SAVE.rankI][0]}. Sign here.`;}
  else msg=[' I have to document the honking. Verbal warning.',' I have to document the honking. Verbal warning.',' That’s your second write-up. The next one is a final written warning.',' Final written warning. I don’t make the rules. Corporate makes the rules.'][Math.min(3,SAVE.writeups)];}
 else if(s>=4){SAVE.good++;const nx=RANKS[SAVE.rankI+1];
  if(nx&&SAVE.good>=nx[2]){SAVE.rankI++;if(SAVE.writeups>0)SAVE.writeups--;msg=` I talked to corporate. You’re being promoted to ${nx[0]}. $${nx[1]} a customer, effective immediately.`;sTone(null,523,784,.4,'triangle',.12);setTimeout(()=>post('Burger Barn Westhaven',`Please join us in congratulating our newest ${nx[0]}.`),1500);
   if(nx[0]==='Franchise Owner'){SAVE.biz.burger={day:G.day,pay:0};msg+=' They’re giving you the franchise. I work for you now. I’d like to talk about my schedule.';}}
  else msg=` Good shift.${nx?` ${nx[2]-SAVE.good} more like that and we can talk about ${nx[0]}.`:''}`;}
 if(SAVE.rankI>=3){LF.hunger=Math.min(100,LF.hunger+30);msg+=' Shift meal’s on the house.';}
 persist();return msg;}

/* ---------------- businesses ---------------- */
const BIZ=[{id:'wash',name:'Spotless Car Wash',price:600,inc:[35,60],x:100,z:-106,staff:'Kenny'},{id:'gas',name:'Gas-N-Go',price:1500,inc:[80,140],x:110,z:-92,staff:'Dottie'},{id:'threads',name:'Feathers & Threads',price:2200,inc:[110,180],x:84,z:-30,staff:'Paulette'},{id:'burger',name:'Burger Barn',price:2800,inc:[150,240],x:-156,z:-35,staff:'Gus'},{id:'pawn',name:'Pawn & Loan',price:3800,inc:[180,300],x:60,z:-30,staff:'Vic'}];
function realtorDlg(){const opts=BIZ.filter(b=>!SAVE.biz[b.id]).map(b=>[`${b.name} — $${b.price.toLocaleString()} · est. $${b.inc[0]}–${b.inc[1]}/day`,()=>setTimeout(()=>contractDlg(b),60)]);
 showDlg('Sharon Pratt · Pratt Realty',opts.length?'“Commercial listings in Westhaven. Cash offers only. I’ve been told that won’t be a problem.”':'“You own everything I have listed. I’ll call you if anything comes up.”',opts);}
function buyBiz(b){const close=Math.round(b.price*.03),tot=b.price+close;if(SAVE.cash<tot){toast(`<em>Pratt Realty</em>“It has to be cash. You’re $${(tot-SAVE.cash).toLocaleString()} short.”`,'bad');return false;}SAVE.cash-=tot;SAVE.biz[b.id]={day:G.day,pay:0};persist();sTone(null,523,784,.4,'triangle',.12);
 showDlg('Pratt Realty',`Sharon watches you sign. She looks at the signature for a moment, then staples it. “Congratulations. You own ${b.name}. ${b.staff} stays on. Statements come in the mail every morning.”`,[]);setTimeout(()=>post('Westhaven Business Journal',`${b.name} has changed ownership. The new owner could not be reached for comment.`),1200);return true;}
function contractDlg(b){const close=Math.round(b.price*.03);showDlg('Purchase and sale agreement',`PROPERTY: ${b.name}, Westhaven. BUYER: GOOSE (first name not on file). PURCHASE PRICE: $${b.price.toLocaleString()}. CLOSING COSTS: $${close}. Existing staff to be retained. Possession at closing.`,[[`Sign ($${(b.price+close).toLocaleString()})`,()=>buyBiz(b)],['Not today',()=>{}]]);}
function ownRob(id,clerk){if(!SAVE.biz[id])return false;showDlg(clerk.name,'“You own this store.” You take the money out of the register anyway. It was already your money. Nothing happens.',[]);return true;}

/* ---------------- phone contacts ---------------- */
function sbContacts(){return [['Sharon Pratt (Realtor)',()=>setTimeout(realtorDlg,60)],['Westhaven Appliance Repair',()=>{const b=Object.keys(SAVE.brk).filter(k=>SAVE.brk[k]);if(!b.length)return showDlg('Westhaven Appliance Repair','“Westhaven Appliance, this is Carol.” Nothing is broken. You hang up.',[]);const cost=40*b.length;showDlg('Westhaven Appliance Repair',`“Westhaven Appliance, this is Carol.” A technician can come out today. ${b.length} appliance${b.length>1?'s':''}: $${cost}.`,[[`Book it ($${cost})`,()=>{if(!spendCash(cost,'Westhaven Appliance'))return;for(const k of b)SAVE.brk[k]=0;persist();toast('<em>Repaired.</em>The technician didn’t ask any questions.');}],['Never mind',()=>{}]]);}]];}

/* ---------------- appliances break ---------------- */
const APPN={washer:'Washer & dryer',tv:'TV',stove:'Range & oven'};
const APPERR={washer:'The display says E21. The drum won’t turn.',tv:'No signal. The power light blinks three times, then stops.',stove:'The burner clicks. It doesn’t light.',speaker:'The light ring is orange. It isn’t responding.'};
function brokeDlg(id){if(!SAVE.brk[id])return false;const nm=APPN[id];
 showDlg(nm,APPERR[id],[['Call Westhaven Appliance Repair ($45)',()=>{if(!spendCash(45,'Westhaven Appliance Repair'))return;SAVE.brk[id]=0;persist();toast('<em>Repaired.</em>The technician didn’t ask any questions.');}],['Hit it',()=>{goose.peckT=.3;sNoise(goose.pos,{len:.15,type:'lowpass',f:500,vol:.5});if(Math.random()<.35){SAVE.brk[id]=0;persist();toast('<em>It works now.</em>');}else toast(`<em>${nm}</em>Still broken.`,'bad');}],['Leave it',()=>{}]]);return true;}

/* ---------------- cooking ---------------- */
const STOVE={get x(){return FPX('stove',-4.6,3.8);},get z(){return FPZ('stove',-4.6,3.8);}};
const RECIPES=[['Toast',1,0,25,null,'Golden brown.'],['Croutons',2,1,35,null,'Crunchy. Well seasoned.'],['French toast',3,2,55,'party','Custardy in the middle.'],['Panzanella',4,4,70,'ready','A bread salad. Very fresh.'],['Bread pudding',5,6,95,'rested','Rich. Warm. You need to sit down.']];
const COOK={t:0,r:null};
function cookDlg(){if(brokeDlg('stove'))return;if(COOK.t>0)return showDlg('Range & oven',`${COOK.r[0]} is cooking. ${Math.ceil(COOK.t)} seconds.`,[]);const lv=skLv('cooking');
 const opts=RECIPES.map(r=>[lv>=r[2]?`${r[0]} · ${r[1]} bread`:`${r[0]} · requires Cooking ${r[2]}`,()=>{if(lv<r[2])return toast(`<em>${r[0]}</em>Requires Cooking ${r[2]}.`,'bad');if(SAVE.bread<r[1])return toast('<em>Not enough bread.</em>','bad');SAVE.bread-=r[1];persist();COOK.t=5;COOK.r=r;toast(`<em>${r[0]}</em>Cooking. 5 seconds.`);}]);opts.push(['Never mind',()=>{}]);
 showDlg('Range & oven',`Cooking ${lv}. ${['You can make toast. Probably.','You’re getting the hang of it.','You know your way around a pan.','You’re good at this.','You’re very good at this.'][Math.min(4,Math.floor(lv/2))]}`,opts);}
function cookUpdate(dt){if(COOK.t<=0)return;COOK.t-=dt;if(Math.random()<dt*3)puff(V(STOVE.x,1.1,STOVE.z),1,0xdddddd);if(COOK.t>0)return;const r=COOK.r,lv=skLv('cooking');const burn=Math.max(.04,.5-.05*lv+r[2]*.03);
 if(Math.random()<burn){LF.hunger=Math.min(100,LF.hunger+5);for(let i=0;i<10;i++)puff(V(STOVE.x+rand(-.5,.5),1.2+rand(0,1),STOVE.z+rand(-.5,.5)),1,0x555555);for(let i=0;i<6;i++)sTone(V(STOVE.x,1,STOVE.z),3100,3100,.18,'square',.12,i*.45);toast(`<em>Burnt.</em>The ${r[0].toLowerCase()} is black. The smoke detector is going off.`,'bad');skXP('cooking',2);}
 else{LF.hunger=Math.min(100,LF.hunger+r[3]);if(r[4])buff(r[4],r[4]==='rested'?240:180,true);toast(`<em>${r[0]}.</em>${r[5]}`);skXP('cooking',5+r[2]*2);}persist();}

/* ---------------- lockpicking ---------------- */
const LOCK={on:false};
function lockUI(){const e=sbEl('sblock','position:fixed;left:50%;bottom:110px;transform:translateX(-50%);width:340px;padding:12px 14px;border-radius:12px;background:rgba(18,20,26,.88);color:#eee;font:600 13px Inter,Arial;z-index:60;display:none;text-align:center');
 if(!LOCK.on){e.style.display='none';return;}e.style.display='block';const pins=Array.from({length:LOCK.need},(_,i)=>`<span style="display:inline-block;width:12px;height:12px;border-radius:3px;margin:0 2px;background:${i<LOCK.pins?'#7ed97e':'#444'}"></span>`).join('');
 e.innerHTML=`<div style="margin-bottom:6px">${esc(LOCK.title)} · Lockpicking ${skLv('lockpick')}</div><div style="position:relative;height:18px;background:#2a2d36;border-radius:6px;overflow:hidden"><div style="position:absolute;top:0;bottom:0;left:${(LOCK.c-LOCK.w/2)*100}%;width:${LOCK.w*100}%;background:#f2c230"></div><div style="position:absolute;top:-2px;bottom:-2px;left:${LOCK.x*100}%;width:3px;background:#fff"></div></div><div style="margin-top:7px">${pins}</div><div style="margin-top:6px;font-weight:400;color:#aaa">Space: set the pin · Esc: stop</div>`;}
function lockStart(need,title,onOk,onFail){const lv=skLv('lockpick');Object.assign(LOCK,{on:true,need,pins:0,x:0,dir:1,spd:.75+need*.06,w:.07+lv*.022,c:rand(.25,.75),fails:0,title,onOk,onFail});goose.speed=0;lockUI();}
function lockPress(){if(!LOCK.on)return false;const hit=Math.abs(LOCK.x-LOCK.c)<LOCK.w/2;
 if(hit){LOCK.pins++;sTone(null,1800,1700,.05,'square',.07);skXP('lockpick',1);if(LOCK.pins>=LOCK.need){LOCK.on=false;lockUI();skXP('lockpick',3+LOCK.need);G.cut=0;LOCK.onOk&&LOCK.onOk();return true;}LOCK.c=rand(.15,.85);}
 else{LOCK.fails++;sTone(null,300,200,.08,'square',.08);LOCK.pins=Math.max(0,LOCK.pins-1);if(LOCK.fails>=4){LOCK.on=false;lockUI();G.cut=0;toast('<em>The pin bent.</em>You’ll have to start over.','bad');skXP('lockpick',1);LOCK.onFail&&LOCK.onFail();return true;}}
 lockUI();return true;}
function lockUpdate(dt){if(!LOCK.on)return;G.cut=Math.max(G.cut,.05);goose.speed=0;LOCK.x+=LOCK.dir*LOCK.spd*dt;if(LOCK.x>1){LOCK.x=1;LOCK.dir=-1;}if(LOCK.x<0){LOCK.x=0;LOCK.dir=1;}lockUI();}
function sbVaultOpts(){if(VAULT.open||VAULT.crack>0)return [];const lv=skLv('lockpick');return [[`Work the dial yourself (Lockpicking ${lv})`,()=>setTimeout(()=>lockStart(lv>=5?5:8,'Vault dial',vaultSelf),60)]];}
function vaultSelf(){VAULT.open=true;VAULT.day=G.day;VAULT.col.h=-1;sNoise(V(VAULT.x,1,VAULT.z),{len:1,type:'lowpass',f:300,vol:.6});chaos(25,'Cracked the bank vault',goose.pos);toast('<em>The vault is open.</em>You can carry one bag at a time.');}

/* ---------------- heists ---------------- */
const HEIST={bank:{name:'The Savings & Loan',steps:['','Case the bank. Stand at the front-door camera, the teller line and the vault door for two seconds each.','Get your gear: a robber mask (Feathers & Threads) and a phone (Vic). Optional: cut the alarm power at the junction box behind the bank.','Stage a getaway car. Park any car in the marked spot outside the bank and get out.','Do the job. Open the vault and bring the money out of the bank.','Get to the drop at the north end of Pine Road in a car, with no police on you.','Done.']},
 truck:{name:'The armored truck',steps:['','Learn the route. Stay within 30 meters of the armored truck for 25 seconds.','Get something heavy: drive a pickup, van, SUV or bus.','Stop the truck. Ram it until it’s disabled.','Get the back doors open. Rocco can do it (call him with P), or pick the lock.','Get to the drop at the north end of Pine Road in a car, with no police on you.','Done.']}};
const HZ={get:{x:88,z:-71,r:4.5},drop:{x:-46,z:104,r:8},jbox:{x:80,z:-89.6}};
const HS={car:null,lastCar:null,dwell:[0,0,0],track:0};
function hst(k){return SAVE.heist[k]||0;}
function hset(k,v){SAVE.heist[k]=v;persist();if(v>=1&&v<6)toast(`<em>${HEIST[k].name}</em>${HEIST[k].steps[v]}`);}
function geraldMenu(){const b=hst('bank'),t=hst('truck');const opts=[];
 if(b===0)opts.push(['Ask about the Savings & Loan',()=>setTimeout(()=>showDlg('Gerald','“There’s a job. The Savings & Loan. Not a smash-and-grab. We plan it. You case the place, you get your gear, you stage a car out front, you do the job, you bring it to the drop. I take twenty percent.”',[['I’m in',()=>hset('bank',1)],['Not yet',()=>{}]]),60)]);
 else if(b<6)opts.push([`The Savings & Loan (step ${b} of 5)`,()=>setTimeout(()=>showDlg('Gerald',HEIST.bank.steps[b],[]),60)]);
 if(b>=6&&t===0)opts.push(['Ask about the armored truck',()=>setTimeout(()=>showDlg('Gerald','“Westhaven Armored makes the same loop every day. Two guards. They don’t get out of the truck, by policy. You learn the route, you get something heavy, you stop it, you get the back open. Same split.”',[['I’m in',()=>{hset('truck',1);armorSpawn();}],['Not yet',()=>{}]]),60)]);
 else if(t>0&&t<6)opts.push([`The armored truck (step ${t} of 5)`,()=>setTimeout(()=>showDlg('Gerald',HEIST.truck.steps[t],[]),60)]);
 opts.push(['Other work',()=>setTimeout(()=>giverTalk(GERALD),60)]);
 showDlg('Gerald','Gerald looks up from a crossword.',opts);}
function casePts(){return [[BANK.spawn.x,BANK.spawn.z-1,'Front-door camera'],[TELLER.pos.x,TELLER.pos.z+1.5,'Teller line'],[VAULT.x,VAULT.z+1.5,'Vault door']];}
const HMARK=(()=>{const mk=c=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(.25),new THREE.MeshBasicMaterial({color:c}));m.visible=false;scene.add(m);return m;};return {c:[mk(0xf2c230),mk(0xf2c230),mk(0xf2c230)],ring:(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(HZ.get.r-.35,HZ.get.r,40),new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(HZ.get.x,.06,HZ.get.z);m.visible=false;scene.add(m);return m;})(),drop:(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(HZ.drop.r-.4,HZ.drop.r,48),new THREE.MeshBasicMaterial({color:0x2ecc71,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(HZ.drop.x,.06,HZ.drop.z);m.visible=false;scene.add(m);return m;})()};})();
const JBOX=(()=>{const g=new THREE.Group();g.position.set(HZ.jbox.x,0,HZ.jbox.z);scene.add(g);box(.6,.8,.25,M(0x7a7f86,{metalness:.5,roughness:.5}),0,1.2,0,g);box(.08,1.2,.08,M(0x555555),.2,.6,.05,g);const l=box(.08,.08,.02,new THREE.MeshStandardMaterial({color:0x2ecc71,emissive:0x2ecc71,emissiveIntensity:1}),-.18,1.45,-.14,g,false);g.visible=false;return {g,l,hits:0};})();
function jboxPeck(){if(!JBOX.g.visible||dist(goose.pos,HZ.jbox)>1.4)return false;goose.peckT=.3;JBOX.hits++;sNoise(V(HZ.jbox.x,1.2,HZ.jbox.z),{len:.1,type:'highpass',f:1800,vol:.35});
 if(JBOX.hits>=3&&SAVE.heist.cut!==G.day){SAVE.heist.cut=G.day;persist();JBOX.l.material.emissive.set(0x111111);for(let i=0;i<6;i++)puff(V(HZ.jbox.x,1.3,HZ.jbox.z),1,0xffe08a);toast('<em>Alarm power cut.</em>The bank’s cameras are down until morning.');}else if(SAVE.heist.cut!==G.day)toast(`<em>Junction box</em>The cover is coming loose (${JBOX.hits}/3).`);return true;}
/* armored truck */
let ARMOR=null;
function armorSpawn(){if(ARMOR)return;const c=makeCar('van',0x4d5a4a);const t=signTex('WESTHAVEN ARMORED  ·  CASH IN TRANSIT','#2b3328','#e8e2c8',1024,120,'900 54px Arial');for(const s of [-1,1]){const p=mesh(new THREE.PlaneGeometry(4.2,.5),new THREE.MeshStandardMaterial({map:t}),s*(c.W/2+.015),1.45,-.2,c.g,false);p.rotation.y=s*Math.PI/2;}
 box(c.W*.9,.12,.12,M(0x222222),0,2.5,c.L/2-.4,c.g);scene.add(c.g);c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});
 const lane=LANES[0];Object.assign(c,{lane,s:lane.L*.55,v:6,vmax:7,hornCD:0,blocked:false,pos:V(),dir:{x:0,z:1},name:'Armored car guard',h:2.2,sayCD:0,bubbleT:0,voice:95,armor:true,dmg:0,lines:{flat:['That’s going in the report.'],block:['Please move away from the vehicle.','Sir. Move away from the truck.']}});cars.push(c);ARMOR=c;if(hst('truck')===4)SAVE.heist.truck=3;}
function armorRear(){return V(ARMOR.pos.x-ARMOR.dir.x*(ARMOR.L/2+.6),0,ARMOR.pos.z-ARMOR.dir.z*(ARMOR.L/2+.6));}
function armorOpen(){if(!ARMOR||ARMOR.opened)return;ARMOR.opened=true;const r=armorRear();for(let i=0;i<3;i++)addObj('moneybag','Bag of money',r.x+rand(-1,1),0,r.z+rand(-1,1),'none',{cash:Math.round(rand(180,320))});sNoise(r,{len:.6,type:'lowpass',f:400,vol:.6});SAVE.heist.c0truck=SAVE.cash;hset('truck',5);chaos(20,'Opened an armored truck',r);}
function heistUpdate(dt){
 const b=hst('bank'),t=hst('truck');
 if(DRV.car){HS.lastCar=DRV.car;}
 if(G.prison){if(b===4||b===5)SAVE.heist.bank=3;if(t===5)SAVE.heist.truck=4;}
 // stage 1: case
 for(let i=0;i<3;i++)HMARK.c[i].visible=false;
 if(b===1){SAVE.heist.cased=SAVE.heist.cased||[0,0,0];const P=casePts();if(INSIDE===BANK){for(let i=0;i<3;i++){const m=HMARK.c[i];if(SAVE.heist.cased[i])continue;m.visible=true;m.position.set(P[i][0],1.6+Math.sin(G.t*3)*.1,P[i][1]);m.rotation.y+=dt*2;if(Math.hypot(goose.pos.x-P[i][0],goose.pos.z-P[i][1])<1.3){HS.dwell[i]+=dt;if(HS.dwell[i]>=2){SAVE.heist.cased[i]=1;persist();toast(`<em>Noted.</em>${P[i][2]}.`);}}}}
  if(SAVE.heist.cased.every(x=>x))hset('bank',2);}
 JBOX.g.visible=b>=2&&b<=4;
 if(b===2&&SAVE.found.includes('robbermask')&&SAVE.phone)hset('bank',3);
 HMARK.ring.visible=b===3;
 if(b===3&&!DRV.car&&HS.lastCar&&Math.hypot(HS.lastCar.pos.x-HZ.get.x,HS.lastCar.pos.z-HZ.get.z)<HZ.get.r&&dist(goose.pos,HZ.get)<HZ.get.r+2){HS.car=HS.lastCar;SAVE.heist.c0bank=SAVE.cash;hset('bank',4);}
 if(b===4){if(SAVE.heist.c0bank===undefined)SAVE.heist.c0bank=SAVE.cash;if(!INSIDE&&SAVE.cash>SAVE.heist.c0bank+60&&!goose.holding)hset('bank',5);}
 HMARK.drop.visible=b===5||t===5;
 for(const k of ['bank','truck']){if(hst(k)!==5||!DRV.car)continue;if(Math.hypot(DRV.car.pos.x-HZ.drop.x,DRV.car.pos.z-HZ.drop.z)>HZ.drop.r)continue;if(heat()){if(G.t>(HS.heatMsg||0)){HS.heatMsg=G.t+6;toast('<em>Gerald</em>“Not with cops on you. Lose them first.”','bad');}continue;}heistPay(k);}
 // truck
 if(t>=1&&t<6)armorSpawn();
 if(ARMOR){ARMOR.g.visible=t>=1&&t<6;if(t===1&&dist(goose.pos,ARMOR.pos)<30){HS.track+=dt;if(HS.track>=25)hset('truck',2);}
  if(t===2&&DRV.car&&['pickup','van','suv','bus'].includes(DRV.car.type))hset('truck',3);
  if(t===3&&(ARMOR.dmg||0)>=45&&!ARMOR.dis){ARMOR.dis=true;ARMOR.stopT=1e9;ARMOR.v=0;for(let i=0;i<10;i++)puff(V(ARMOR.pos.x,1.5,ARMOR.pos.z),1,0x444444);ARMOR.sayCD=0;sayText(ARMOR,'Unit 4, we’ve been hit. Remaining in the vehicle per protocol.',true);chaos(35,'Rammed an armored truck',ARMOR.pos);hset('truck',4);}
  if(ARMOR.dis){ARMOR.stopT=1e9;if(Math.random()<dt*2)puff(V(ARMOR.pos.x+ARMOR.dir.x*ARMOR.L*.4,1.2,ARMOR.pos.z+ARMOR.dir.z*ARMOR.L*.4),1,0x555555);}
  if(t===4&&ROCCO.follow&&dist(ROCCO.pos,armorRear())<4){ROCCO.sayCD=0;sayText(ROCCO,'*opens it*',true);armorOpen();}}}
function heistPay(k){const c0=SAVE.heist['c0'+k]!==undefined?SAVE.heist['c0'+k]:SAVE.cash;const haul=Math.max(0,SAVE.cash-c0);const cut=Math.round(haul*.2);const camOff=k==='bank'&&SAVE.heist.cut!==undefined&&SAVE.heist.cut>=G.day-1;const bonus=Math.round(haul*(k==='bank'?.5:.4))+(camOff?150:0)+(k==='bank'&&DRV.car===HS.car?100:0);
 SAVE.cash=Math.max(0,SAVE.cash-cut);SAVE.heist[k]=6;persist();if(camOff)G.menace*=.5;addCash(bonus,'Envelope from Gerald',true);sTone(null,523,784,.5,'triangle',.12);
 showDlg('The drop',`Gerald is leaning on a pickup. He counts it twice. “Twenty percent. That’s the deal.” He takes $${cut}. Then he hands you an envelope. “For doing it right.” Inside: $${bonus}.${camOff?' “And the cameras were off. Nice.”':''}`,[]);
 setTimeout(()=>post('Westhaven Police Department',k==='bank'?'We are investigating a robbery at Westhaven Savings & Loan. The suspect left in a vehicle. If you have information, please call.':'An armored transport vehicle was robbed this afternoon. Both guards remained in the vehicle, per company policy. They are unharmed.'),1500);}

/* ---------------- car radio ---------------- */
const RADIO={st:1,gain:null,next:0,cap:'',capT:0,beat:0,talkI:0,on:false};
const STATIONS=[{n:'Off'},{n:'KWST 98.7 · Smooth',k:'smooth'},{n:'WHVN 1340 AM · Talk',k:'talk'},{n:'WPUB 89.1 · News',k:'news'},{n:'K-ROAD 104.1 · Country',k:'country'},{n:'WCLS 94.3 · Classical',k:'classical'},{n:'KRCK 101.5 · Classic Rock',k:'rock'},{n:'WBRD 97.3 · The Flock (Hip-Hop)',k:'hiphop'},{n:'KJAZ 88.5 · Jazz',k:'jazz'},{n:'WAVE 106.9 · Electronic',k:'electro'},{n:'KYAH 92.7 · Reggae',k:'reggae'},{n:'LOFI 77.7 · Beats to Peck To',k:'lofi'},{n:'WHNK 66.6 · Honkcore (Metal)',k:'metal'}];
const TALK=[['RON','You’re listening to Ron in the Afternoon. Lines are open.'],['CALLER','Hi Ron, long time listener. The light on Elm is still broken.'],['RON','It is. I drove through it today.'],['CALLER','Okay. That’s all I had.'],['RON','Next caller, go ahead.'],['CALLER','Yeah, I saw a goose driving a car on Pond Road.'],['RON','Okay.'],['CALLER','Was it legal?'],['RON','I don’t know. Next caller.'],['CALLER','Hi Ron. My neighbor’s sprinkler runs at two in the morning.'],['RON','That’s a lot of water.'],['CALLER','It is a lot of water.'],['RON','We’ll be right back after this from Pemberton Law.'],['AD','Arrested? Accused? Call Lionel Pemberton, Esquire. 1-800-555-0199. Results not typical.'],['RON','And we’re back. Talking about the new parking meters.'],['CALLER','I think they’re fine.'],['RON','Okay. Thanks.']];
function radioCtx(){if(!AC)return null;if(!RADIO.gain){RADIO.gain=AC.createGain();RADIO.gain.gain.value=0;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;RADIO.gain.connect(lp);lp.connect(master);}return RADIO.gain;}
function rNote(t,f,len,type,vol){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g);g.connect(RADIO.gain);o.start(t);o.stop(t+len+.05);}
function rBabble(t,n,pitch){for(let i=0;i<n;i++){const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=pitch*(1+rand(-.12,.12));f.type='bandpass';f.frequency.value=rand(600,1400);f.Q.value=2;const s=t+i*.13+rand(0,.04),l=rand(.06,.11);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.09,s+.02);g.gain.linearRampToValueAtTime(0,s+l);o.connect(f);f.connect(g);g.connect(RADIO.gain);o.start(s);o.stop(s+l+.02);}}
const mtof=m=>440*Math.pow(2,(m-69)/12);
const SMOOTH=[[50,53,57,60,64],[43,53,57,59,64],[48,52,55,59,62],[45,49,55,57,61]];const COUNTRY=[[43,55,59,62],[48,55,60,64],[50,54,57,62],[43,55,59,62]];
function radioSchedule(){const st=STATIONS[RADIO.st];const t0=Math.max(AC.currentTime+.05,RADIO.next);
 if(MUSIC[st.k]){if(RADIO.beat%28===27&&DJ[st.k]){const L=pick(DJ[st.k]);const d=radioSpeak(t0,'DJ'+st.k,L);RADIO.cap='DJ: '+L;RADIO.beat++;RADIO.next=t0+d+.4;return;}RADIO.next=t0+MUSIC[st.k](t0,RADIO.beat++);}
 else if(st.k==='smooth'){RADIO.next=t0+musSmooth(t0,RADIO.beat++);}
 else if(st.k==='country'){RADIO.next=t0+musCountry(t0,RADIO.beat++);}
 else if(st.k==='classical'){RADIO.next=t0+musClassical(t0,RADIO.beat++);}
 else if(st.k==='talk'){const L=TALK[RADIO.talkI%TALK.length];RADIO.talkI++;const d=radioSpeak(t0,L[0],L[1]);RADIO.cap=`${L[0]==='AD'?'AD':L[0]}: ${L[1]}`;RADIO.next=t0+d+.55;}
 else if(st.k==='news'){const P=POSTS.slice(-6);const items=[['WPUB','This is WPUB News. I’m Carol Ng.'],...P.map(p=>['WPUB',`${p.author} reports: ${p.text}`]),...detNews(),['WPUB','Weather: '+(typeof wxReport==='function'?wxReport():'clear tonight.')+' Traffic: delays on the ring road.']];const i=RADIO.talkI%items.length;RADIO.talkI++;let t=t0;if(i===0)t+=newsChime(t0);const L=items[i];const d=radioSpeak(t,L[0],L[1]);RADIO.cap=L[1];RADIO.next=t+d+.8;}}
function radioUpdate(dt){const on=(mallMusic()||!!DRV.car)&&!G.prison&&RADIO.st>0&&!G.paused;const e=sbEl('sbradio','position:fixed;right:18px;bottom:226px;max-width:360px;padding:8px 12px;border-radius:10px;background:rgba(18,20,26,.8);color:#eee;font:600 12px Inter,Arial;z-index:40;display:none');
 if(!DRV.car||G.prison){e.style.display='none';}else{e.style.display='block';const st=STATIONS[RADIO.st];e.innerHTML=`📻 ${esc(st.n)} <span style="color:#999;font-weight:400">· N to change</span>`+(on&&(st.k==='talk'||st.k==='news')&&RADIO.cap?`<div style="font-weight:400;margin-top:4px;color:#ddd">${esc(RADIO.cap)}</div>`:'');}
 const g=radioCtx();if(!g)return;g.gain.setTargetAtTime(on?(DRV.car?.55:.22):0,AC.currentTime,.15);if(!on){RADIO.next=0;return;}if(RADIO.next<AC.currentTime+.5)radioSchedule();}
function radioNext(){if(!DRV.car)return false;RADIO.st=(RADIO.st+1)%STATIONS.length;RADIO.next=0;RADIO.cap='';RADIO.talkI=Math.floor(rand(0,6));toast(`<em>Radio</em>${STATIONS[RADIO.st].n}`);return true;}

/* ---------------- crash debris + ragdolls ---------------- */
const DEB=[];const DGEO=[new THREE.BoxGeometry(.3,.05,.2),new THREE.BoxGeometry(.16,.04,.1),new THREE.BoxGeometry(.5,.07,.12),new THREE.BoxGeometry(.12,.03,.08)];const GLASSM=new THREE.MeshStandardMaterial({color:0xbfe3f0,transparent:true,opacity:.65,roughness:.05,metalness:.3});
function debAdd(m,pos,vel,av,life=240){m.position.copy(pos);scene.add(m);DEB.push({m,v:vel.clone(),av:av.clone(),rest:false,t:life});while(DEB.length>110){const o=DEB.shift();scene.remove(o.m);}}
function carPaint(c){if(c.paintM)return c.paintM;let mat=null;c.g.traverse(o=>{if(!mat&&o.isMesh&&o.material&&o.material.metalness>.5&&o.material.metalness<.6)mat=o.material;});return c.paintM=mat||M(0x888888);}
function detachPart(c,dx,dz,sp){const wm=new Set();for(const w of c.wheels||[])wm.add(w.m);const cand=[];for(const o of c.g.children){if(!o.isMesh||wm.has(o)||!o.visible)continue;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const r=o.geometry.boundingSphere.radius;const front=(o.position.z*Math.sign((dx*Math.sin(c.hd||0)+dz*Math.cos(c.hd||0))||1));if(r<.62)cand.push([o,front]);}
 if(!cand.length)return;cand.sort((a,b)=>b[1]-a[1]);const o=cand[Math.floor(Math.random()*Math.min(4,cand.length))][0];c.g.updateMatrixWorld(true);const wp=new THREE.Vector3(),wq=new THREE.Quaternion();o.getWorldPosition(wp);o.getWorldQuaternion(wq);c.g.remove(o);o.quaternion.copy(wq);o.castShadow=true;debAdd(o,wp,V(-dx*rand(.5,2.5)+rand(-2.5,2.5),rand(3,6)+sp*.1,-dz*rand(.5,2.5)+rand(-2.5,2.5)),V(rand(-9,9),rand(-9,9),rand(-9,9)),420);}
function wheelOff(c,dx,dz,sp){const i=c.flat.findIndex(f=>!f);if(i<0)return;const w=c.wheels[i];c.g.updateMatrixWorld(true);const nm=w.m.clone();const wp=new THREE.Vector3(),wq=new THREE.Quaternion();w.m.getWorldPosition(wp);w.m.getWorldQuaternion(wq);nm.quaternion.copy(wq);w.m.visible=false;for(const o of c.g.children)if(o!==w.m&&o.position.distanceTo(w.m.position)<.02)o.visible=false;
 debAdd(nm,wp,V(rand(-3,3)-dx*2,rand(3,5),rand(-3,3)-dz*2),V(rand(-12,12),rand(-4,4),rand(-12,12)),480);c.flat[i]=1;c.flatN=(c.flatN||0)+1;c.flatT=G.t;c.wheelOff=true;tiltCar(c);}
function crashFx(c,sp,dx,dz){if(!c||!c.g||sp<5||G.t<(c.fxCD||0)||(c.parts&&!c.two))return;c.fxCD=G.t+.3;const pm=carPaint(c);const fp=V(c.pos.x+dx*c.L*.45,.7,c.pos.z+dz*c.L*.45);const n=Math.min(9,Math.round(sp/2.5));
 for(let i=0;i<n;i++){const glass=Math.random()<.45;const m=new THREE.Mesh(DGEO[i%4],glass?GLASSM:pm);m.castShadow=!glass;debAdd(m,fp,V(-dx*rand(.5,2.5)+rand(-2.5,2.5),rand(2,5)+sp*.1,-dz*rand(.5,2.5)+rand(-2.5,2.5)),V(rand(-10,10),rand(-10,10),rand(-10,10)));}
 if(!c.two&&!c.open){const np=sp>15?2:sp>8?1:0;for(let k=0;k<np;k++)detachPart(c,dx,dz,sp);if((c.dmg||0)>140&&!c.wheelOff&&Math.random()<.6)wheelOff(c,dx,dz,sp);}}
function debUpdate(dt){if(!DEB.length)return;const dc=DRV.car&&DRV.car.v>3?DRV.car:null;
 for(let i=DEB.length-1;i>=0;i--){const d=DEB[i],m=d.m;
  if(d.rest){d.t-=dt;if(dc&&Math.abs(m.position.x-dc.pos.x)<1.4&&Math.abs(m.position.z-dc.pos.z)<1.4){d.rest=false;d.v.set(dc.dir.x*dc.v*.6+rand(-1,1),1.5+dc.v*.12,dc.dir.z*dc.v*.6+rand(-1,1));d.av.set(rand(-8,8),rand(-8,8),rand(-8,8));if(Math.random()<.3)sTone(m.position,900,600,.05,'square',.05);}if(d.t<0){scene.remove(m);DEB.splice(i,1);}continue;}
  d.v.y-=20*dt;m.position.addScaledVector(d.v,dt);m.rotation.x+=d.av.x*dt;m.rotation.y+=d.av.y*dt;m.rotation.z+=d.av.z*dt;
  if(m.position.y<.04){m.position.y=.04;if(Math.abs(d.v.y)>2.2){d.v.y*=-.3;d.v.x*=.55;d.v.z*=.55;d.av.multiplyScalar(.5);}else{d.v.set(0,0,0);d.rest=true;const q=Math.PI/2;m.rotation.x=Math.round(m.rotation.x/q)*q;m.rotation.z=Math.round(m.rotation.z/q)*q;}}}}
function flopStart(n,dx,dz,sp){n.flop={y:0,vy:Math.min(8.5,1.5+sp*.32),rx:0,rz:0,wx:rand(5,10)*(Math.random()<.5?-1:1),wz:rand(-5,5),air:true,t:0,set:0};}
function flopUpdate(dt){for(const n of HURT){const r=n.flop;if(!r)continue;r.t+=dt;const h=n.h;
 if(r.air){r.vy-=20*dt;r.y+=r.vy*dt;r.rx+=r.wx*dt;r.rz+=r.wz*dt;if(r.y<=0&&r.vy<0){r.y=0;if(r.vy<-4){r.vy*=-.32;r.wx*=.5;r.wz*=.5;sNoise(n.pos,{len:.12,type:'lowpass',f:300,vol:.3});}else{r.air=false;r.rx=Math.atan2(Math.sin(r.rx),Math.cos(r.rx));r.rz=Math.atan2(Math.sin(r.rz),Math.cos(r.rz));}}
  h.g.position.y=n.pos.y+Math.max(0,r.y);h.root.rotation.x=r.rx;h.root.rotation.z=r.rz;for(const a of h.arms){a.sh.rotation.set(Math.sin(r.t*17+a.sh.id)*2.2,0,Math.cos(r.t*13+a.sh.id)*1.3);}for(const l of h.legs)l.hip.rotation.x=Math.sin(r.t*15+l.hip.id)*1.1;}
 else{r.set=Math.min(1,r.set+dt*4);h.root.rotation.x=lerp(r.rx,-1.45,r.set);h.root.rotation.z=lerp(r.rz,0,r.set);if(r.set>=1)n.flop=null;}}}

/* ---------------- chain reactions (to-do list) ---------------- */
const CHAINS={ladder:{name:'Paint job',steps:['Knock the ladder out from under the painter.','Get the paint onto the sidewalk.','Make someone slip and drop their groceries.','Let the pigeons have the groceries.']},
 sprinkler:{name:'Sprinkler',steps:['Turn on Lou’s sprinkler.','Get someone to chase you.','Lead them through the sprinkler.','Lead a police officer through it.']},
 bins:{name:'Bin day',steps:['Wait for bin day (Tuesday).','Knock over all eight bins in one go.','Get reported to the HOA.']}};
function chSt(k){return SAVE.chain[k]||0;}
function chAdv(k,v){if(chSt(k)>=v)return;SAVE.chain[k]=v;persist();const C=CHAINS[k];sTone(null,880,1320,.18,'triangle',.08);if(v>=C.steps.length||(k==='sprinkler'&&v===3&&!SAVE.chain.sprBonus)){}toast(`<em>To do · ${C.name}</em>✓ ${C.steps[v-1]}`);if(v===C.steps.length||(k==='sprinkler'&&v===3))chDone(k,v);}
function chDone(k,v){if(k==='sprinkler'&&v===4){addBread(40,'To do: police in the sprinkler');chaos(15,null,goose.pos);return;}addBread(60,`To do: ${CHAINS[k].name}`);chaos(15,null,goose.pos);
 setTimeout(()=>{if(k==='ladder')post('Westhaven Neighbors (Admin)','Phil is fine. He would like his ladder back.');if(k==='sprinkler')post('Lou Ferraro','Whoever turned my sprinkler on, I would like a word.');if(k==='bins'){post('Westhaven HOA','Bins must be secured on collection days. A violation has been issued.');SAVE.mail.push({k:'hoa',amt:15});persist();}},1200);}
/* ladder at the house on the south row */
const LAD={x:4.2,wall:-37.35,L:3.6,walkZ:-30.25,fallT:-1,ang:-.37};
const LADG=(()=>{const g=new THREE.Group();g.position.set(LAD.x,0,LAD.wall+LAD.L*Math.sin(.37));g.rotation.x=LAD.ang;scene.add(g);const al=M(0xb8bcc2,{metalness:.6,roughness:.35});for(const s of [-.25,.25])box(.06,LAD.L,.06,al,s,LAD.L/2,0,g);for(let i=1;i<9;i++)box(.5,.04,.05,al,0,i*LAD.L/9,0,g);return g;})();
const PHIL={h:makeHuman({skin:0xe0b18f,shirt:0x3d6fb0,pants:0xcfc6ad,hair:0x6b4a2f}),name:'Phil',sayCD:0,bubbleT:0,pos:V(LAD.x,2.1,LAD.wall+.75),rot:Math.PI,h2:1.9,hang:false,dropT:0};PHIL.h.g.position.copy(PHIL.pos);PHIL.h.g.rotation.y=Math.PI;scene.add(PHIL.h.g);
const LADCAN=cyl(.13,.13,.2,M(0x4a7fc1),LAD.x+.35,2.9,LAD.wall+.35,scene,10);
const WALKER={h:makeHuman({skin:0xc68b59,shirt:0x8e44ad,pants:0x3e5f9a,hair:0x1a1410}),name:'Pat',h2:1.8,sayCD:0,bubbleT:0,pos:V(-14,0,LAD.walkZ),rot:Math.PI/2,on:false,next:0,slipT:0};WALKER.h.g.visible=false;scene.add(WALKER.h.g);
{const bag=box(.28,.32,.18,M(0xb58a5a,{roughness:1}),.32,.85,.12,WALKER.h.g);WALKER.bag=bag;}
function ladderPeck(){if(chSt('ladder')>=1||LAD.fallT>=0)return false;const bx=LADG.position.x,bz=LADG.position.z;if(Math.hypot(goose.pos.x-bx,goose.pos.z-bz)>1.5)return false;goose.peckT=.3;LAD.fallT=0;sNoise(V(bx,.3,bz),{len:.3,type:'lowpass',f:700,vol:.5});PHIL.sayCD=0;sayText(PHIL,'Whoa. Whoa. WHOA.',true);return true;}
function ladderUpdate(dt){const st=chSt('ladder');
 if(LAD.fallT>=0&&LAD.fallT<1){LAD.fallT=Math.min(1,LAD.fallT+dt*1.3);const a=LAD.ang+(-1.52-LAD.ang)*LAD.fallT*LAD.fallT;LADG.rotation.x=a;LADG.position.z=LAD.wall+LAD.L*Math.sin(-a);if(LAD.fallT>=1){sNoise(V(LAD.x,.1,LADG.position.z),{len:.4,type:'lowpass',f:500,vol:.7});chaos(10,'Knocked a ladder out from under Phil',goose.pos);
   PHIL.hang=true;PHIL.pos.set(LAD.x,2.35,LAD.wall+.3);sayText(PHIL,'I’m okay. I’m going to stay up here for a while.',true);LADCAN.visible=false;spill(LAD.x+.3,LAD.wall+.9,0x4a7fc1,.6);addObj('paintcan','Paint can',LAD.x+.5,0,LAD.wall+1.1,'none',{paint:0x4a7fc1});chAdv('ladder',1);}}
 // painter
 if(!PHIL.hang){PHIL.h.g.position.copy(PHIL.pos);animHuman(PHIL.h,dt,'idle',0,G.t);PHIL.h.arms[1].sh.rotation.set(-2.2+Math.sin(G.t*3)*.35,0,0);}
 else{PHIL.h.g.position.copy(PHIL.pos);animHuman(PHIL.h,dt,'idle',0,G.t);for(const a of PHIL.h.arms)a.sh.rotation.set(-3,0,0);for(const l of PHIL.h.legs)l.hip.rotation.x=Math.sin(G.t*2+l.hip.id)*.25;if(Math.random()<dt*.05){PHIL.sayCD=0;sayText(PHIL,pick(['Could someone get the ladder.','Hello? Ladder?','My arms are fine.']),true);}}
 // stage 2: paint on the sidewalk
 if(st===1&&PUD.some(p=>Math.abs(p.z-LAD.walkZ)<p.r*.9&&p.x>-12&&p.x<30))chAdv('ladder',2);
 // walker
 if(st>=2&&st<3){if(!WALKER.on&&G.t>WALKER.next&&!INSIDE){WALKER.on=true;WALKER.slipT=0;WALKER.pos.set(-14,0,LAD.walkZ);WALKER.h.g.visible=true;WALKER.bag.visible=true;}}
 if(WALKER.on){const W=WALKER;if(W.slipT>0){W.slipT+=dt;W.h.slipK=Math.min(1,W.slipT*5);animHuman(W.h,dt,'slip',0,G.t);if(W.slipT>3.5){W.on=false;W.h.g.visible=false;W.h.slipK=0;W.next=G.t+20;}}
  else{W.pos.x+=1.7*dt;W.h.g.position.copy(W.pos);W.h.g.rotation.y=Math.PI/2;animHuman(W.h,dt,'walk',1.7,G.t);const pd=PUD.find(p=>Math.hypot(p.x-W.pos.x,p.z-W.pos.z)<p.r*.85);
   if(pd&&chSt('ladder')===2){W.slipT=.01;W.bag.visible=false;sayText(W,'…',true);sNoise(W.pos,{len:.3,type:'lowpass',f:400,vol:.5});for(const k of ['apple','banana','bread','cheese'])addObj(k,k==='bread'?'Loaf of bread':k[0].toUpperCase()+k.slice(1),W.pos.x+rand(-.4,.8),.6,W.pos.z+rand(-.6,.6),'none',{food:true,rest:false,vel:V(rand(.5,2.5),rand(1.5,3),rand(-1.5,1.5))});chaos(12,'Pat slipped in paint',W.pos);chAdv('ladder',3);setTimeout(()=>{pigeonsCall(W.pos.x+1,W.pos.z,10,25);},1200);LAD.pigT=G.t+5;}
   if(W.pos.x>34){W.on=false;W.h.g.visible=false;W.next=G.t+15;}}}
 if(chSt('ladder')===3&&LAD.pigT&&G.t>LAD.pigT)chAdv('ladder',4);}
/* sprinkler at Lou's */
const SPR={x:-24,z:34.9,valve:{x:-20.8,z:37.0},R:3.3,on:0,a:0};
const SPRG=(()=>{const g=new THREE.Group();g.position.set(SPR.x,0,SPR.z);scene.add(g);cyl(.05,.07,.18,M(0x2e7d32),0,.09,0,g,8);const arm=new THREE.Group();arm.position.y=.18;g.add(arm);const dm=new THREE.MeshBasicMaterial({color:0xbfe6ff,transparent:true,opacity:.55,depthWrite:false});const drops=[];for(let i=0;i<14;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.05,5,4),dm);arm.add(d);drops.push(d);}arm.visible=false;
 const v=new THREE.Group();v.position.set(SPR.valve.x,0,SPR.valve.z);scene.add(v);cyl(.03,.03,.5,M(0x888888,{metalness:.7}),0,.25,0,v,6);const k=cyl(.09,.09,.03,M(0xc0392b),0,.52,0,v,10);return {g,arm,drops,k};})();
function sprPeck(){if(dist(goose.pos,SPR.valve)>1.3)return false;goose.peckT=.3;SPR.on=SPR.on>0?0:75;SPRG.arm.visible=SPR.on>0;sTone(V(SPR.valve.x,.5,SPR.valve.z),400,300,.1,'square',.05);if(SPR.on)chAdv('sprinkler',1);return true;}
function sprUpdate(dt){if(SPR.on<=0)return;SPR.on-=dt;if(SPR.on<=0){SPRG.arm.visible=false;return;}SPR.a+=dt*2.2;const ang=Math.sin(SPR.a)*1.4;SPRG.arm.rotation.y=ang;SPRG.drops.forEach((d,i)=>{const t=((i/14)+G.t*1.2)%1;const r=t*SPR.R;d.position.set(0,Math.sin(t*Math.PI)*1.3,r);});
 if(Math.random()<dt*2)ripple(SPR.x+Math.sin(ang)*SPR.R*.8,SPR.z+Math.cos(ang)*SPR.R*.8,.5);const st=chSt('sprinkler');
 if(st===1&&NPCS.some(n=>n.state==='chase'&&n.active!==false))chAdv('sprinkler',2);
 for(const n of NPCS){if(n.active===false||!n.h.g.visible)continue;if(Math.hypot(n.pos.x-SPR.x,n.pos.z-SPR.z)>SPR.R)continue;
  if(n.state==='chase'){slip(n);if((n.wetCD||0)<=0)soakNPC(n,V(SPR.x,0,SPR.z));relAdd(n,-3,true);if(chSt('sprinkler')>=2)chAdv('sprinkler',3);if(chSt('sprinkler')>=3&&(n.role==='police'||n.role==='acofficer'))chAdv('sprinkler',4);}
  else if((n.wetCD||0)<=0&&n.state!=='hurt'&&n.state!=='slip'){soakNPC(n,V(SPR.x,0,SPR.z));relAdd(n,-2,true);}}}
/* bin day */
const BINS=[];let BINDAY=-1;
function spawnBins(){clearBins();for(let i=0;i<8;i++)BINS.push(addObj('trashcan','Trash can',-30.5+i*1.0,0,-32.3,'none',{sbBin:1,rotY:0}));BINDAY=G.day;if(chSt('bins')<1)chAdv('bins',1);}
function clearBins(){for(const o of BINS){if(o.heldBy)continue;o.gone=true;o.mesh.visible=false;}BINS.length=0;}
function binsUpdate(dt){if(!BINS.length)return;let n=0,first=1e9,last=0;for(const o of BINS){if(!o.tipped)continue;n++;first=Math.min(first,o.tipAt);last=Math.max(last,o.tipAt);if(!o.casc&&G.t-o.tipAt>.16){o.casc=true;for(const p of BINS)if(!p.tipped&&Math.hypot(p.pos.x-o.pos.x,p.pos.z-o.pos.z)<1.35)tipCan(p,o.tipDir);}}
 if(n===8&&last-first<4&&chSt('bins')===1){chAdv('bins',2);G.binRepT=G.t+2.5;}if(G.binRepT&&G.t>G.binRepT){G.binRepT=0;chAdv('bins',3);}}
/* ---------------- town calendar ---------------- */
const CAL={sale:null,move:null};
const SALEPOS={x:-40,z:36.2};
function spawnSale(){if(CAL.sale)return;const g=new THREE.Group();g.position.set(SALEPOS.x,0,SALEPOS.z);scene.add(g);box(1.8,.06,.8,M(0xe8e2d0),0,.74,0,g);for(const sx of [-.8,.8])for(const sz of [-.35,.35])box(.05,.74,.05,M(0x777777,{metalness:.5}),sx,.37,sz,g);const t=signTex('YARD SALE  ·  SAT 8–2','#f4efe4','#c0392b',1024,170,'900 92px Arial');box(.06,1.2,.06,M(0x6a4a3a),1.6,.6,.6,g);mesh(new THREE.PlaneGeometry(1.4,.24),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide}),1.6,1.15,.6,g,false);
 const pool=[['lawnchair','Lawn chair',8],['gnome','Garden gnome',5],['flamingo','Plastic flamingo',4],['toaster','Toaster',10],['trophy','Bowling trophy',6],['painting','Painting of a lighthouse',12]];const items=[];pool.sort(()=>Math.random()-.5).slice(0,4).forEach((it,i)=>{const o=addObj(it[0],it[1],SALEPOS.x-.65+i*.43,.8,SALEPOS.z,'none',{sale:it[2]});items.push(o);});CAL.sale={g,items};post('Marlene','Yard sale today at my place, 8 to 2. Everything must go. Cash only.');}
function clearSale(){if(!CAL.sale)return;scene.remove(CAL.sale.g);for(const o of CAL.sale.items)if(!o.heldBy&&o.sale){o.gone=true;o.mesh.visible=false;}CAL.sale=null;}
function saleUpdate(){if(!CAL.sale)return;const o=goose.holding;if(o&&o.sale&&dist(goose.pos,SALEPOS)>7&&!o.saleWarn){o.saleWarn=true;o.sale=0;const m=NPCS.find(n=>n.id==='doris');chaos(6,`Walked off with Marlene’s ${o.name.toLowerCase()}`,goose.pos);if(m){relAdd(m,-8);m.sayCD=0;sayText(m,'That’s not free! Everything has a price on it!',true);}}}
function saleDlg(){const items=CAL.sale.items.filter(o=>o.sale&&!o.gone);const opts=items.map(o=>[`${o.name} — $${o.sale}`,()=>{if(!spendCash(o.sale,'Marlene'))return;o.sale=0;o.bought=true;toast(`<em>Bought.</em>${o.name}. Marlene puts it in a bag for you. You carry the bag in your mouth.`);const m=NPCS.find(n=>n.id==='doris');if(m)relAdd(m,3);}]);opts.push(['Just looking',()=>{}]);showDlg('Yard sale',items.length?'Everything has a little price sticker. Cash only.':'Everything’s gone.',opts);}
const FAMS=['Okafor','Lindqvist','Brennan','Nakamura','Delgado','Fitzgerald','Haddad','Kowalczyk','Abernathy','Moreau'];const CITIES=['Columbus','Tucson','Raleigh','Spokane','Tampa','Boise','Albany','Omaha'];
function moveSpot(){const ok=HOUSES.filter(h=>(Math.abs(Math.abs(h.lz??h.z)-42)<1||Math.abs(Math.abs(h.lz??h.z)-40)<1.5||Math.abs(Math.abs(h.lz??h.z)-13)<1)&&!(Math.abs(h.x-8)<3)&&!(Math.abs(h.x+24)<2&&h.z>0)&&!(Math.abs(h.x+40)<2&&h.z>0));return pick(ok);}
function moveTick(){const m=CAL.move;
 if(!m){if(Math.random()<.3){const h=moveSpot();if(!h)return;const fam=pick(FAMS);const sz=-Math.sign(h.z);const z=h.z+sz*(Math.abs(Math.abs(h.z)-13)<1?6.5:7.2);const van=makeCar('van',0xf2f2f2);const t=signTex('MOVE-IT RENTALS','#f2f2f2','#d35400',1024,120,'900 70px Arial');for(const s of [-1,1]){const p=mesh(new THREE.PlaneGeometry(3.5,.45),new THREE.MeshStandardMaterial({map:t}),s*(van.W/2+.015),1.6,-.3,van.g,false);p.rotation.y=s*Math.PI/2;}van.g.position.set(h.x+2.5,0,z);van.g.rotation.y=Math.PI/2;scene.add(van.g);
   const boxes=new THREE.Group();scene.add(boxes);for(let i=0;i<5;i++)box(rand(.4,.6),rand(.35,.5),rand(.4,.6),M(0xc8a070,{roughness:1}),h.x-1.5+rand(-.8,.8),.22+(i>2?.45:0),h.z+sz*4.8+rand(-.6,.6),boxes);
   CAL.move={h,fam,st:'out',day:G.day,van,boxes};post('Westhaven Neighbors (Admin)',`The ${fam}s are moving to ${pick(CITIES)}. The truck will be out front today.`);}return;}
 if(m.st==='out'){scene.remove(m.van.g);scene.remove(m.boxes);const sz=-Math.sign(m.h.z);const g=new THREE.Group();scene.add(g);box(.06,1,.06,M(0x6a4a3a),0,.5,0,g);const t=signTex('SOLD','#c0392b','#ffffff',512,170,'900 120px Arial');mesh(new THREE.PlaneGeometry(.8,.27),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide}),0,.9,0,g,false);g.position.set(m.h.x+2,0,m.h.z+sz*4.4);m.sold=g;m.st='empty';m.day=G.day;return;}
 if(m.st==='empty'&&G.day-m.day>=2){scene.remove(m.sold);const fam=pick(FAMS.filter(f=>f!==m.fam));const first=pick([['Erik','Sanne'],['Dev','Priya'],['Mike','Tasha'],['Hiro','Ana'],['Tom','Ruth']]);SAVE.mail.push({k:'movein',fam,first});post('Westhaven Neighbors (Admin)',`Please welcome the ${fam}s, who just moved in.`);
  const f=fwd();addObj('cake',`Casserole from the ${fam}s`,NEST.x+1.5,.3,NEST.z+1.5,'none',{food:true});CAL.move=null;}}
function calendarMorning(){const d=dow();if(d===2)spawnBins();else if(BINDAY!==G.day)clearBins();if(d===6)spawnSale();else clearSale();if(d===0)post('St. Brendan’s Parish','Sunday service at 10 AM. All are welcome.');if(d===5)post('Burger Barn Westhaven','It’s Friday. Fries are half off after 4.');moveTick();
 // reset chain props for replay
 if(chSt('ladder')>=4){LAD.fallT=-1;LADG.rotation.x=LAD.ang;LADG.position.z=LAD.wall+LAD.L*Math.sin(.37);PHIL.hang=false;PHIL.pos.set(LAD.x,2.1,LAD.wall+.75);LADCAN.visible=true;}
 if(ARMOR&&ARMOR.dis&&hst('truck')>=6){ARMOR.g.visible=false;}}

/* ---------------- mail ---------------- */
function sbMorning(L){let tot=0;const lines=[];
 for(const b of BIZ){const o=SAVE.biz[b.id];if(!o)continue;let v=Math.round(rand(...b.inc)*(dow()===6||dow()===0?1.3:1));let note='';const r=Math.random();
  if(r<.08){const f=Math.round(rand(40,90));v-=f;note=`Health inspection: fined $${f}.`;}else if(r<.14){const f=Math.round(rand(60,140));v-=f;note=`Equipment repair: $${f}.`;}else if(r<.18){v=Math.round(v*.3);note='Robbed overnight. Police have no leads.';}else if(r<.23){o.pay=(o.pay||0)+1;note=`${b.staff} asked for a raise. Payroll is up 5%.`;}
  v=Math.round(v*(1-.05*(o.pay||0)));tot+=v;lines.push(`${b.name}: ${v<0?'−':''}$${Math.abs(v)}${note?' ('+note+')':''}`);}
 if(lines.length){SAVE.cash=Math.max(0,SAVE.cash+tot);L.push({k:'biz',txt:lines.join(' · '),tot});}
 for(const id of Object.keys(APPN))if(SAVE.furn.includes(id)&&!SAVE.brk[id]&&Math.random()<.06)SAVE.brk[id]=1;
 for(const n of NPCS)if(relOf(n)>=60&&Math.random()<.12){L.push({k:'card',from:n.name,cash:Math.round(rand(15,40))});break;}
 calendarMorning();}
function sbMail(m){switch(m.k){
 case 'biz':return ['DAILY STATEMENT · OWNER COPY',`${m.txt}. Net deposited to your account: $${m.tot}.`];
 case 'card':return ['GREETING CARD',`A card from ${m.from}. It says “Thinking of you.” There is $${m.cash} inside.`];
 case 'movein':return ['A NOTE',`Hi! We’re the ${m.fam}s. We just moved in down the street. We’ve heard about you. We’re not worried. — ${m.first[0]} & ${m.first[1]}`];}return null;}

/* ---------------- talk / peck / prompt / keys ---------------- */
function sbPre(){if(LOCK.on)return true;
 if(INSIDE===PAWN&&dist(GERALD.pos,goose.pos)<2.6){geraldMenu();return true;}
 if(onFoot()){
  if(holTalk())return true;
  const nd=nearDoorOf();if(nd&&nd[1]==='door'&&nd[0].kind==='house'){const I=nd[0];showDlg(I.name,'Locked. A standard pin-tumbler deadbolt.',[[`Pick the lock (Lockpicking ${skLv('lockpick')})`,()=>setTimeout(()=>lockStart(3,'Front door',()=>{sTone(null,1200,1200,.05,'square',.1);enterInterior(I,'lock');}),60)],['Leave it',()=>{}]]);return true;}
  if(SAVE.furn.includes('stove')&&dist(goose.pos,STOVE)<1.7){cookDlg();return true;}
  if(CAL.sale&&dist(goose.pos,SALEPOS)<2){saleDlg();return true;}
  if(ARMOR&&ARMOR.dis&&!ARMOR.opened&&hst('truck')===4&&dist(goose.pos,armorRear())<2.2){if(ROCCO.follow&&dist(ROCCO.pos,goose.pos)<8){ROCCO.pos.copy(armorRear());return true;}showDlg('Armored truck','The rear doors are locked. A heavy commercial lock.',[[`Pick it (Lockpicking ${skLv('lockpick')})`,()=>setTimeout(()=>lockStart(skLv('lockpick')>=3?4:6,'Rear doors',armorOpen),60)],['Leave it',()=>{}]]);return true;}}
 return false;}
function sbTalk(){if(FRIENDS.some(f=>dist(f.pos,goose.pos)<2.8)||biscuitNear())return false;const n=talkNPC();if(!n)return false;relDlg(n);return true;}
function sbPeck(){if(DRV.car||INSIDE||G.prison)return false;return ladderPeck()||sprPeck()||jboxPeck()||wxPeck();}
function sbPrompt(){if(LOCK.on)return 'Picking the lock';if(INSIDE===PAWN&&GERALD&&dist(GERALD.pos,goose.pos)<2.6&&(hst('bank')<6||hst('truck')<6))return '<span class="kbd">T</span> Talk to Gerald';
 if(!onFoot())return null;const g=goose.pos;const wp=wxPrompt();if(wp)return wp;
 const nd=nearDoorOf();if(nd&&nd[1]==='door'&&nd[0].kind==='house')return `${esc(nd[0].name)} · <span class="kbd">T</span> Pick the lock`;
 if(SAVE.furn.includes('stove')&&dist(g,STOVE)<1.7)return COOK.t>0?`Cooking ${COOK.r[0]} · ${Math.ceil(COOK.t)}s`:'<span class="kbd">T</span> Cook';
 if(CAL.sale&&dist(g,SALEPOS)<2)return '<span class="kbd">T</span> Browse the yard sale';
 if(chSt('ladder')<1&&LAD.fallT<0&&Math.hypot(g.x-LADG.position.x,g.z-LADG.position.z)<1.5)return '<span class="kbd">Click</span> Peck the ladder';
 if(dist(g,SPR.valve)<1.3)return `<span class="kbd">Click</span> ${SPR.on>0?'Turn off':'Turn on'} the sprinkler`;
 if(JBOX.g.visible&&dist(g,HZ.jbox)<1.4)return '<span class="kbd">Click</span> Pry at the junction box';
 if(ARMOR&&ARMOR.dis&&!ARMOR.opened&&dist(g,armorRear())<2.2)return '<span class="kbd">T</span> Rear doors';
 return null;}
function sbPromptLow(){if(fbCan()&&dist(goose.pos,NEST)<6)return '<span class="kbd">B</span> Rearrange your furniture';const n=talkNPC(2);if(!n)return null;return `<span class="kbd">T</span> ${esc(n.name)} · ${tierOf(relOf(n))}`;}
function sbKey(code){if(!WR.on&&!FB.on&&(code==='KeyI'||INV.open)){if(invKey(code))return true;}if(WR.on||code==='KeyO'){if(wrKey(code))return true;}if(FB.on||code==='KeyB'){if(fbKey(code))return true;}if(LOCK.on){if(code==='Space'){lockPress();return true;}if(code==='Escape'){LOCK.on=false;lockUI();G.cut=0;return true;}if(code.startsWith('Key')||code.startsWith('Arrow'))return true;}if(code==='KeyN')return radioNext();return false;}

/* ---------------- HUD, tabs, map ---------------- */
function sbObjective(){const e=sbEl('sbobj','position:fixed;left:50%;top:66px;transform:translateX(-50%);max-width:560px;padding:7px 14px;border-radius:10px;background:rgba(18,20,26,.78);color:#f2f2f2;font:600 12px Inter,Arial;z-index:39;display:none;text-align:center');
 let k=null;for(const h of ['bank','truck'])if(hst(h)>=1&&hst(h)<6){k=h;break;}if(!G.started||G.prison||FB.on){e.style.display='none';return;}if(!k){const d=d1Text();if(d){e.style.display='block';e.innerHTML=d;}else e.style.display='none';return;}const s=hst(k);let extra='';if(k==='bank'&&s===1){const c=SAVE.heist.cased||[];extra=` (${c.filter(Boolean).length}/3)`;}if(k==='truck'&&s===1)extra=` (${Math.floor(HS.track)}/25s)`;if(k==='truck'&&s===3&&ARMOR)extra=` (${Math.min(100,Math.round((ARMOR.dmg||0)/45*100))}%)`;
 e.style.display='block';e.innerHTML=`<span style="color:#f2c230">${esc(HEIST[k].name.toUpperCase())} · ${s}/5</span> &nbsp;${esc(HEIST[k].steps[s])}${extra}`;}
function renderSBTab(){const el=$('lifep');if(!el)return;const bar=v=>`<span style="display:inline-block;width:70px;height:6px;border-radius:3px;background:#333;vertical-align:middle;margin-left:6px"><span style="display:block;height:6px;border-radius:3px;width:${Math.round(v*100)}%;background:#7ed97e"></span></span>`;
 const sk=Object.keys(SKN).map(k=>`${SKN[k]} ${skLv(k)}${bar(skProg(k))}`).join('<br>');
 const rk=RANKS[SAVE.rankI],nx=RANKS[SAVE.rankI+1];const career=SAVE.shiftsN?`${rk[0]} at Burger Barn · $${rk[1]} per customer${nx?` · Next: ${nx[0]} (${Math.max(0,nx[2]-SAVE.good)} good shifts)`:''}${SAVE.writeups?` · Write-ups on file: ${SAVE.writeups}`:''}`:'Unemployed. Gus at the Burger Barn window is hiring.';
 const ppl=NPCS.filter(n=>SAVE.rel[n.id]).sort((a,b)=>relOf(b)-relOf(a)).slice(0,10).map(n=>`${esc(n.name)}: ${tierOf(relOf(n))}`).join(' · ')||'Nobody yet. Talk to people (T).';
 const biz=BIZ.filter(b=>SAVE.biz[b.id]).map(b=>esc(b.name)).join(' · ')||'None. Call Sharon Pratt at Pratt Realty on your phone (P).';
 const wk=`${seasonName()}, day ${yday()} of ${YEAR}${holiday()?' · Today: '+HOLIN[holiday()]:''} · ${wxReport()}<br>${dowName()} · Tue: bin day · Fri: half-off fries · Sat: yard sale at Marlene’s · Sun: service at 10`;
 const todo=Object.keys(CHAINS).map(k=>{const C=CHAINS[k],s=chSt(k);const done=s>=C.steps.length||(k==='sprinkler'&&s>=3);return `<b>${esc(C.name)}</b>${done?' ✓':''}: `+C.steps.map((t,i)=>i<s?`<s>${esc(t)}</s>`:esc(t)).join(' → ');}).join('<br>');
 const brk=Object.keys(SAVE.brk).filter(k=>SAVE.brk[k]).map(k=>APPN[k]);
 el.insertAdjacentHTML('beforeend',`<div class="mi"><h4>Skills</h4><p>${sk}</p></div><div class="mi"><h4>Work</h4><p>${career}</p></div><div class="mi"><h4>People</h4><p>${ppl}</p></div><div class="mi"><h4>Businesses</h4><p>${biz}</p></div>${brk.length?`<div class="mi"><h4>Broken at home</h4><p>${esc(brk.join(', '))}. Call Westhaven Appliance Repair (P) or ask Dennis.</p></div>`:''}<div class="mi"><h4>This week</h4><p>${wk}</p></div><div class="mi"><h4>To do</h4><p>${todo}</p></div>${d1Active()&&SAVE.tut!==undefined?`<div class="mi"><h4>Day One</h4><p>Step ${SAVE.tut+1} of ${D1.length}: ${esc(D1[SAVE.tut].t)}. <a href="#" onclick="window.__skipDayOne();return false" style="color:#f2c230">Skip Day One</a></p></div>`:''}`);
 const ql=$('qlist');if(ql){const hs=['bank','truck'].filter(k=>hst(k)>0).map(k=>`<div class="mi"><h4>${esc(HEIST[k].name)}${hst(k)>=6?' · DONE':''}</h4><p>${esc(HEIST[k].steps[Math.min(6,hst(k))])}</p><div class="rw">Gerald · Pawn & Loan · Step ${Math.min(5,hst(k))} of 5</div></div>`).join('');if(hs)ql.insertAdjacentHTML('afterbegin',hs);}}
function sbMap(P2){const b=(x,z,ch,c)=>{const [px,pz]=P2(x,z);mapBadge(px,pz,ch,c);};d1Map(b);
 if(hst('bank')===3)b(HZ.get.x,HZ.get.z,'G','#f2c230');if(hst('bank')===5||hst('truck')===5)b(HZ.drop.x,HZ.drop.z,'D','#2ecc71');if(ARMOR&&ARMOR.g.visible)b(ARMOR.pos.x,ARMOR.pos.z,'▣','#4d5a4a');
 for(const z of BIZ)if(SAVE.biz[z.id])b(z.x+2,z.z+2,'★','#f2c230');if(CAL.sale)b(SALEPOS.x,SALEPOS.z,'Y','#c0392b');
 if(chSt('ladder')<4)b(LAD.x,LAD.wall+2,'✎','#8e44ad');if(chSt('sprinkler')<3)b(SPR.x,SPR.z,'✎','#8e44ad');if(BINS.length&&chSt('bins')<2)b(-27,-32,'✎','#8e44ad');}

/* ---------------- per-frame ---------------- */
function sbGreet(dt){if(!onFoot()||G.t<(G.sbGreetT||0))return;G.sbGreetT=G.t+1;for(const n of NPCS){if(n.active===false||!n.h.g.visible||n.state!=='route'||G.t<(n.greetT||0))continue;const v=relOf(n);if(Math.abs(v)<30)continue;if(dist(n.pos,goose.pos)>4.5)continue;n.greetT=G.t+90;n.sayCD=0;sayText(n,v>0?pick(['Morning.','Hey!','There he is.','Hi there.']):pick(['Keep walking.','I’m watching you.','Don’t.']),true);if(v<=-40&&Math.random()<.4)chaos(4,`${n.name} called the police on you`,n.pos);break;}}
function sbUpdate(dt){if(!G.started)return;if(G.t>(G.feedPosT||0)){G.feedPosT=G.t+.5;const m=document.getElementById('menace'),f=document.getElementById('feed');if(m&&f){const b=m.getBoundingClientRect().bottom;if(b>0)f.style.top=(b+8)+'px';}}
 if(DRV.car&&DRV.car.v>6){skXP('driving',dt*.35*(DRV.car.driftT>0?4:1));}
 lockUpdate(dt);fbUpdate(dt);d1Update();invUpdate();cookUpdate(dt);heistUpdate(dt);radioUpdate(dt);debUpdate(dt);flopUpdate(dt);ladderUpdate(dt);sprUpdate(dt);binsUpdate(dt);saleUpdate();sbGreet(dt);sbObjective();}

/* =====================================================================
   VOICES & RADIO MUSIC · procedural speech (gibberish with real
   intonation), a voice profile for every person, dialog voices,
   the radio announcer, and fuller radio arrangements
   ===================================================================== */
let NOISEB=null;function nBuf2(){if(NOISEB)return NOISEB;const n=AC.sampleRate;const b=AC.createBuffer(1,n,AC.sampleRate);const d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NOISEB=b;}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rngS(seed){let s=(seed>>>0)||1;return ()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return (s%100000)/100000;};}
const VOWF=[[730,1090],[530,1840],[270,2290],[570,840],[300,870],[660,1720],[490,1350]];
/* p: pitch Hz · v: pitch variance (low = deadpan) · r: speech rate · f: formant scale (size of the head) · br: breathiness · w: source wave */
const ROLEV={police:{p:112,v:.04,r:1,f:.95,br:.08},grocer:{p:205,v:.14,r:1.05,f:1.08},mail:{p:220,v:.12,r:1.1,f:1.1},cook:{p:100,v:.04,r:.92,f:.93,br:.15},priest:{p:122,v:.08,r:.8,f:.97},teen:{p:245,v:.3,r:1.25,f:1.12},kid:{p:330,v:.3,r:1.3,f:1.25},hoa:{p:235,v:.06,r:1.15,f:1.1},watch:{p:118,v:.05,r:.9,f:.96,br:.2},jogger:{p:180,v:.18,r:1.3,f:1.05,br:.3},neighbor:{p:150,v:.12,r:1,f:1},celebrity:{p:118,v:.3,r:1.1,f:.95},hardware:{p:104,v:.07,r:.95,f:.94},attendant:{p:196,v:.1,r:1,f:1.02,br:.35},acofficer:{p:120,v:.06,r:1.05,f:.97},guard:{p:108,v:.04,r:.95,f:.94},inmate:{p:112,v:.15,r:1.05,f:.95,br:.15}};
const CASTV={Gus:{p:98,v:.04,r:.92,f:.93,br:.15},Vic:{p:122,v:.15,r:1.28,f:1.12},Gerald:{p:86,v:.05,r:.82,f:.9,br:.32},Paulette:{p:218,v:.17,r:1.12,f:1.15},Gwendolyn:{p:228,v:.03,r:1,f:1.1},Lionel:{p:138,v:.28,r:1.32,f:1},Dottie:{p:192,v:.1,r:.95,f:1.02,br:.38},Sharon:{p:210,v:.07,r:1.08,f:1.1},Rocco:{p:560,v:.45,r:1.9,f:1.45,w:'square'},Phil:{p:116,v:.05,r:.9,f:.97},Pat:{p:190,v:.1,r:1,f:1.05},Carol:{p:184,v:.04,r:1.02,f:1.06},Ron:{p:90,v:.05,r:.9,f:.92,br:.1},Mom:{p:430,v:.2,r:1.4,f:1.3,w:'square'},Marlene:{p:225,v:.16,r:1.1,f:1.12},Linda:{p:238,v:.05,r:1.18,f:1.1},Lou:{p:104,v:.1,r:.95,f:.94,br:.2},'Dr.':{p:150,v:.05,r:.85,f:1},Weasel:{p:160,v:.2,r:1.4,f:1.15,br:.2}};
function vprof(e,pitch){if(e&&e.prof)return e.prof;let b=null;if(e){const nm=String(e.name||'').split(/[ ,·]/)[0];b=CASTV[nm]||ROLEV[e.role]||null;}const h=hashStr(String((e&&(e.id||e.name))||pitch||'x'));const j=((h%1000)/1000-.5);
 const base=b||{p:pitch||150,v:.12,r:1,f:pitch>280?1.25:pitch>190?1.1:.97};const P=Object.assign({},base,{f:(base.f||1)*(1+j*.12),p:(base.p||pitch||150)*(1+j*.07)});if(e&&typeof e==='object')e.prof=P;return P;}
/* returns the phrase duration in seconds */
function simVoice(p,pitch,e,txt,out,t0,vol0){if(!AC)return 0;const P=vprof(e,pitch);const clean=String(txt||'').replace(/\*[^*]*\*/g,'').replace(/\([^)]*\)/g,'').trim();if(!clean)return 0;
 const letters=clean.replace(/[^a-z]/gi,'').length;const syl=Math.min(18,Math.max(2,Math.round(letters/3.3)));const R=rngS(hashStr(clean)+7);const dst=out||bus(p,.95);
 const q=/\?\W*$/.test(clean),ex=/!/.test(clean)||/[A-Z]{4}/.test(clean);const sd=.1/P.r;const start=t0||AC.currentTime+.02;let t=start;const vol=(vol0||1)*(ex?.5:.36);
 const pauses=new Set();for(let i=1;i<clean.length-1;i++)if(/[,.;:—…]/.test(clean[i]))pauses.add(Math.round(i/clean.length*syl));
 for(let i=0;i<syl;i++){if(i>0&&pauses.has(i))t+=sd*1.5;const k=i/Math.max(1,syl-1);let f=P.p*(1+(R()-.5)*2*P.v)*(1-.14*k);if(q&&k>.65)f*=1+(k-.65)*1.6;if(ex)f*=1.12;const len=sd*(.7+R()*.65);const vw=VOWF[Math.floor(R()*VOWF.length)];
  if(R()<.62){const ns=AC.createBufferSource();ns.buffer=nBuf2();const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2200+R()*4200;bp.Q.value=1.3;const ng=AC.createGain();ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(vol*.45,t+.004);ng.gain.linearRampToValueAtTime(0,t+.032);ns.connect(bp);bp.connect(ng);ng.connect(dst);ns.start(t,R()*.8);ns.stop(t+.045);}
  const tv=t+.022;const o=AC.createOscillator();o.type=P.w||'sawtooth';o.frequency.setValueAtTime(f,tv);o.frequency.linearRampToValueAtTime(f*(1+(R()-.5)*P.v*1.5),tv+len);
  const g=AC.createGain();g.gain.setValueAtTime(0,tv);g.gain.linearRampToValueAtTime(vol,tv+.018);g.gain.setValueAtTime(vol,tv+len*.7);g.gain.linearRampToValueAtTime(0,tv+len);
  for(const [ff,qq,gg] of [[vw[0]*P.f,5,2.2],[vw[1]*P.f,8,1.3],[2700*P.f,9,.5]]){const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=ff;bp.Q.value=qq;const bg=AC.createGain();bg.gain.value=gg;o.connect(bp);bp.connect(bg);bg.connect(g);}
  if(P.br){const ns=AC.createBufferSource();ns.buffer=nBuf2();const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=vw[1]*P.f;bp.Q.value=3;const bg=AC.createGain();bg.gain.value=P.br*1.4;ns.connect(bp);bp.connect(bg);bg.connect(g);ns.start(tv,R()*.8);ns.stop(tv+len+.02);}
  g.connect(dst);o.start(tv);o.stop(tv+len+.03);t=tv+len+.01;}
 return t-start;}
/* dialog boxes speak the quoted part */
let DLGV=null;const DLGSKIP=/^(Your phone|Contacts|Messages|The vault|ATM|Mailbox|Range|Washer|TV|Purchase|Yard sale|Armored|Pratt Realty$|The drop|City Hall|NESTIA|Luxury|Wardrobe)/;
function dlgVoice(who,text){if(!AC||!who||DLGSKIP.test(who))return;if(DLGV){try{DLGV.gain.setTargetAtTime(0,AC.currentTime,.03);}catch(e){}DLGV=null;}const m=String(text||'').match(/“([^”]{2,})”/);if(!m)return;const nm=who.split(' · ')[0];
 let e=NPCS.find(n=>n.name===nm)||{name:nm,id:'dlg:'+nm};if(nm.startsWith('Sharon'))e={name:'Sharon',id:'sharon'};if(nm.startsWith('Lionel'))e={name:'Lionel',id:'lionel'};if(nm.startsWith('Dr.'))e={name:'Dr.',id:'owl'};
 const g=AC.createGain();g.gain.value=1;g.connect(bus(null,.8));DLGV=g;simVoice(null,150,e,m[1].slice(0,140),g);}
/* radio */
const RADIOV={RON:{name:'Ron',id:'ron'},AD:{name:'Lionel',id:'lionel'},WPUB:{name:'Carol',id:'carol'}};
function radioSpeak(t0,who,txt){const e=RADIOV[who]||{id:'caller'+(RADIO.talkI%7),name:'',prof:null};if(!RADIOV[who]){const R=rngS(hashStr(txt));e.prof={p:110+R()*130,v:.08+R()*.2,r:.9+R()*.35,f:.92+R()*.25,br:R()*.3};}return simVoice(null,150,e,txt,RADIO.gain,t0,.9);}
/* instruments */
function iEP(t,f,len,vol){const c=AC.createOscillator(),m=AC.createOscillator(),mg=AC.createGain(),g=AC.createGain();c.type='sine';m.type='sine';c.frequency.value=f;m.frequency.value=f;mg.gain.setValueAtTime(f*1.6,t);mg.gain.exponentialRampToValueAtTime(f*.05,t+.6);m.connect(mg);mg.connect(c.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0008,t+len);c.connect(g);g.connect(RADIO.gain);c.start(t);m.start(t);c.stop(t+len+.05);m.stop(t+len+.05);}
function iPluck(t,f,len,vol,type='triangle'){const o=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter();o.type=type;o.frequency.value=f;lp.type='lowpass';lp.frequency.setValueAtTime(f*8,t);lp.frequency.exponentialRampToValueAtTime(f*1.5,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(lp);lp.connect(g);g.connect(RADIO.gain);o.start(t);o.stop(t+len+.05);}
function iSteel(t,f,len,vol){const o=AC.createOscillator(),g=AC.createGain(),lf=AC.createOscillator(),lg=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f*.89,t);o.frequency.exponentialRampToValueAtTime(f,t+.18);lf.frequency.value=5.5;lg.gain.value=f*.012;lf.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.08);g.gain.setValueAtTime(vol,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len);o.connect(g);g.connect(RADIO.gain);o.start(t);lf.start(t);o.stop(t+len+.05);lf.stop(t+len+.05);}
function iKick(t,vol=.5){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);g.connect(RADIO.gain);o.start(t);o.stop(t+.25);}
function iNoise(t,f,q,len,vol,type='bandpass'){const s=AC.createBufferSource();s.buffer=nBuf2();const b=AC.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(b);b.connect(g);g.connect(RADIO.gain);s.start(t,Math.random()*.8);s.stop(t+len+.02);}
const mtof2=m=>440*Math.pow(2,(m-69)/12);
/* arrangements: each schedules one bar and returns its length */
const SM_CH=[[38,[53,57,60,64]],[43,[53,57,59,64]],[36,[52,55,59,62]],[45,[49,55,58,61]]];
function musSmooth(t0,bar){const [root,ch]=SM_CH[bar%4];const B=2.4,q=B/4,sw=q*.62;
 iEP(t0,mtof2(ch[0]),B*.9,.05);for(const m of ch.slice(1))iEP(t0,mtof2(m),B*.9,.04);if(bar%2)for(const m of ch)iEP(t0+q*1.62,mtof2(m),q*1.2,.025);
 const walk=[root,root+7,root+12,root+(bar%2?11:10)];for(let i=0;i<4;i++)iPluck(t0+i*q,mtof2(walk[i]),q*.95,.16,'triangle');
 for(let i=0;i<4;i++){iNoise(t0+i*q,6000,1,.18,.025,'highpass');iNoise(t0+i*q+sw,6000,1,.08,.016,'highpass');}iNoise(t0+q,2500,.6,.35,.035);iNoise(t0+3*q,2500,.6,.35,.035);
 const R=rngS(Math.floor(bar/8)*97+3);const motif=[0,1.62,2,3];const scale=[ch[0]+12,ch[1]+12,ch[2]+12,ch[3]+12];if(bar%8<6)for(let i=0;i<motif.length;i++)if(R()<.85)iEP(t0+motif[i]*q,mtof2(scale[Math.floor(R()*4)]),q*1.1,.045);return B;}
const CO_CH=[[43,[55,59,62]],[48,[55,60,64]],[50,[54,57,62]],[43,[55,59,62]]];
function musCountry(t0,bar){const [root,ch]=CO_CH[bar%4];const B=2.0,q=B/4;
 for(let i=0;i<4;i++){iPluck(t0+i*q,mtof2(i%2?root+7:root),q*.8,.3,'triangle');iKick(t0+i*q,i%2?.0:.28);if(i%2){iNoise(t0+i*q,1800,.8,.12,.06);for(const m of ch)iPluck(t0+i*q,mtof2(m),q*.45,.05,'square');}iNoise(t0+i*q+q/2,5000,1,.05,.02,'highpass');}
 if(bar%2===0)iSteel(t0+q*.5,mtof2(ch[2]+12),B*.7,.11);else iSteel(t0,mtof2(ch[1]+12),q*1.8,.09);return B;}
const CL_CH=[[48,[60,64,67]],[45,[57,60,64]],[41,[57,60,65]],[43,[55,59,62,65]]];
function musClassical(t0,bar){const [root,ch]=CL_CH[bar%4];const B=2.2,e=B/8;const alb=[ch[0],ch[2]||ch[1],ch[1],ch[2]||ch[1]];
 iPluck(t0,mtof2(root),B*.9,.2,'triangle');for(let i=0;i<8;i++)iPluck(t0+i*e,mtof2(alb[i%4]),e*1.6,.08,'triangle');
 const R=rngS(bar*31+5);let n=ch[ch.length-1]+12;for(let i=0;i<4;i++){n+=[-2,-1,1,2,0][Math.floor(R()*5)];iPluck(t0+i*2*e,mtof2(n),e*2.2,.13,'triangle');}return B;}
/* more stations */
let DISTC=null;function distCurve(){if(DISTC)return DISTC;const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/n*2-1;c[i]=Math.tanh(x*6);}return DISTC=c;}
function iGuitar(t,notes,len,vol){const ws=AC.createWaveShaper();ws.curve=distCurve();const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.005);g.gain.setValueAtTime(vol,t+len*.75);g.gain.linearRampToValueAtTime(0,t+len);
 ws.connect(lp);lp.connect(g);g.connect(RADIO.gain);for(const f of notes){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=rand(-8,8);const og=AC.createGain();og.gain.value=.5;o.connect(og);og.connect(ws);o.start(t);o.stop(t+len+.03);}}
function iSnare(t,vol=.18){iNoise(t,1800,.7,.16,vol);const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(140,t+.06);g.gain.setValueAtTime(vol*.6,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g);g.connect(RADIO.gain);o.start(t);o.stop(t+.1);}
function iHat(t,vol=.04,open){iNoise(t,8000,1,open?.18:.04,vol,'highpass');}
function iBass(t,f,len,vol,glide){const o=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(glide,t+len*.8);lp.type='lowpass';lp.frequency.value=420;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(lp);lp.connect(g);g.connect(RADIO.gain);o.start(t);o.stop(t+len+.05);}
function i808(t,f,len,vol){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f*2.2,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(RADIO.gain);o.start(t);o.stop(t+len+.05);}
function iLead(t,f,len,vol,type='square'){const o=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter(),lf=AC.createOscillator(),lg=AC.createGain();o.type=type;o.frequency.value=f;lf.frequency.value=5;lg.gain.value=f*.008;lf.connect(lg);lg.connect(o.frequency);lp.type='lowpass';lp.frequency.value=f*5;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.setValueAtTime(vol,t+len*.7);g.gain.linearRampToValueAtTime(0,t+len);o.connect(lp);lp.connect(g);g.connect(RADIO.gain);o.start(t);lf.start(t);o.stop(t+len+.05);lf.stop(t+len+.05);}
function iHonk(t,rate,vol){const a=SND.honk;if(!a||!a.length)return;const s2=AC.createBufferSource();s2.buffer=a[0];s2.playbackRate.value=rate;const g=AC.createGain();g.gain.value=vol;s2.connect(g);g.connect(RADIO.gain);s2.start(t);}
const ROCK_CH=[40,47,49,45];// E B C# A (I V vi IV)
function musRock(t0,bar){const B=1.9,e=B/8,r=ROCK_CH[bar%4];for(let i=0;i<8;i++){iHat(t0+i*e,.035);iGuitar(t0+i*e,[mtof2(r),mtof2(r+7),mtof2(r+12)],e*.9,.07);}iKick(t0,.45);iKick(t0+4*e,.45);iKick(t0+5*e,.3);iSnare(t0+2*e);iSnare(t0+6*e);for(let i=0;i<8;i++)iBass(t0+i*e,mtof2(r-12),e*.9,.2);
 if(bar%8>=4){const R=rngS(bar*13);for(let i=0;i<4;i++)iLead(t0+i*2*e,mtof2(r+24+[0,3,5,7,10][Math.floor(R()*5)]),e*2,.05,'sawtooth');}return B;}
const HH_CH=[[45,[57,60,64]],[41,[57,60,65]],[43,[55,59,62]],[40,[55,59,64]]];
function musHipHop(t0,bar){const B=2.6,s16=B/16,[r,ch]=HH_CH[bar%4];const kick=[0,7,10];for(const k of kick)iKick(t0+k*s16,.5);iSnare(t0+4*s16,.2);iSnare(t0+12*s16,.2);
 for(let i=0;i<16;i++){if(bar%4===3&&i>=12){iHat(t0+i*s16,.03);iHat(t0+i*s16+s16/2,.025);}else iHat(t0+i*s16+(i%2?s16*.12:0),i%2?.02:.035);}
 i808(t0,mtof2(r-12),B*.45,.4);i808(t0+10*s16,mtof2(r-12+(bar%2?3:-2)),B*.3,.35);if(bar%2===0)for(const m of ch)iEP(t0,mtof2(m),B*.8,.03);return B;}
const JZ_CH=[[50,[53,57,60,64]],[43,[53,57,59,64]],[48,[52,55,59,62]],[45,[52,55,58,61]]];// ii V I VI
function musJazz(t0,bar){const B=2.4,q=B/4,sw=q*.66,[r,ch]=JZ_CH[bar%4];const walk=[r,r+4,r+7,r+(bar%2?9:6)];for(let i=0;i<4;i++)iPluck(t0+i*q,mtof2(walk[i]-12),q*.9,.22,'triangle');
 for(let i=0;i<4;i++){iNoise(t0+i*q,7500,2,.4,.025,'highpass');if(i%2)iNoise(t0+i*q+sw,7500,2,.12,.018,'highpass');}iEP(t0+sw,mtof2(ch[0]),q*1.4,.03);for(const m of ch.slice(1))iEP(t0+sw,mtof2(m),q*1.4,.025);
 const R=rngS(Math.floor(bar/2)*53+bar);if(bar%4<3)for(let i=0;i<4;i++)if(R()<.7)iLead(t0+i*q+(R()<.5?sw:0),mtof2(ch[Math.floor(R()*4)]+12+(R()<.3?2:0)),q*.9,.045,'sawtooth');return B;}
const EL_CH=[45,41,48,43];
function musElectro(t0,bar){const B=1.875,s16=B/16,r=EL_CH[bar%4];for(let i=0;i<4;i++){iKick(t0+i*4*s16,.5);iHat(t0+i*4*s16+2*s16,.04,true);iBass(t0+i*4*s16+2*s16,mtof2(r-12),s16*1.8,.24);}if(bar%2)iSnare(t0+4*s16,.12);iSnare(t0+12*s16,.12);
 const arp=[0,7,12,15,12,7,3,7];for(let i=0;i<16;i++)iLead(t0+i*s16,mtof2(r+12+arp[i%8]),s16*.8,.03,'square');return B;}
const RG_CH=[[43,[55,59,62]],[48,[55,60,64]],[50,[54,57,62]],[48,[55,60,64]]];
function musReggae(t0,bar){const B=2.4,e=B/8,[r,ch]=RG_CH[bar%4];iKick(t0+4*e,.45);iSnare(t0+4*e,.1);for(let i=0;i<8;i++)iHat(t0+i*e,.02);
 for(const k of [1,3,5,7])for(const m of ch)iPluck(t0+k*e,mtof2(m),e*.4,.04,'square');const bl=[r,r,r+7,r+5,r+3,r,r-2,r];for(let i=0;i<8;i++)if(i!==1&&i!==5)iBass(t0+i*e,mtof2(r-12+[0,0,7,5,3,0,-2,0][i]),e*.9,.24);return B;}
const LF_CH=[[50,[53,57,60,64]],[45,[52,55,60,64]],[43,[53,57,59,64]],[48,[52,55,59,62]]];
function musLofi(t0,bar){const B=3.2,q=B/4,[r,ch]=LF_CH[bar%4];iKick(t0,.32);iKick(t0+q*2.5,.25);iSnare(t0+q,.09);iSnare(t0+q*3,.09);for(let i=0;i<8;i++)iHat(t0+i*q/2+(i%2?.04:0),.018);iNoise(t0,3000,.3,B,.006);
 for(const m of ch)iEP(t0+rand(0,.03),mtof2(m)*1.003,B*.95,.03);iPluck(t0,mtof2(r-12),B*.6,.15,'sine');return B;}
function musMetal(t0,bar){const B=1.6,s16=B/16,r=[40,40,43,38][bar%4];for(let i=0;i<16;i++){iKick(t0+i*s16,.32);if(i%4!==3)iGuitar(t0+i*s16,[mtof2(r),mtof2(r+7)],s16*.85,.08);}iSnare(t0+4*s16,.2);iSnare(t0+12*s16,.2);iHat(t0,.06,true);
 if(bar%4===3){iHonk(t0+8*s16,.8,.5);iHonk(t0+12*s16,.7,.5);}else if(bar%2)iHonk(t0+12*s16,1,.35);return B;}
const MUSIC={rock:musRock,hiphop:musHipHop,jazz:musJazz,electro:musElectro,reggae:musReggae,lofi:musLofi,metal:musMetal};
const DJ={rock:['KRCK 101.5. Classic rock. Classic. Rock. That’s all we know.','That was a song. Here’s another one. Rock on, Westhaven.'],
 hiphop:['WBRD 97.3, The Flock. Shout out to the goose on Elm Street. You know who you are.','The Flock. Westhaven’s number one hip-hop station. Westhaven’s only hip-hop station.'],
 jazz:['KJAZ 88.5. That was... something in B flat. Probably.','You’re listening to KJAZ. Please hold your applause until the end of the solo. The solo has no end.'],
 electro:['WAVE 106.9. The drop is coming. It’s always coming.','WAVE. Non-stop beats until the Mayor makes us stop.'],
 reggae:['KYAH 92.7. Irie vibes for the whole pond.','KYAH. Slow down, Westhaven. Even the goose is slowing down. No he isn’t.'],
 lofi:['LOFI 77.7. Beats to peck to. Stay hydrated.','Lo-fi beats for studying, relaxing, and committing light vandalism.'],
 metal:['WHNK 66.6. HONKCORE. TURN IT UP.','THAT WAS “TALONS OF THE POND” BY BEAKSPLITTER. NEXT UP: MORE HONKING.']};
function newsChime(t0){[[76,0],[72,.22],[79,.44]].forEach(([m,d])=>iEP(t0+d,mtof2(m),1.2,.07));return .9;}

/* =====================================================================
   WEATHER & SEASONS · rain, storms, fog, snow (and snow-geese),
   a 48-day year with four seasons, holidays
   ===================================================================== */
const YEAR=48;const SEASONS=['Fall','Winter','Spring','Summer'];
const seasonI=()=>Math.floor((((G.day-1)%YEAR)+YEAR)%YEAR/12);const seasonName=()=>SEASONS[seasonI()];const yday=()=>(((G.day-1)%YEAR)+YEAR)%YEAR+1;
const HOLI={6:'halloween',11:'thanksgiving',21:'christmas',24:'newyear',30:'regatta',40:'fourth'};const holiday=()=>HOLI[yday()]||null;
const HOLIN={halloween:'Halloween',thanksgiving:'Thanksgiving',christmas:'Christmas',newyear:'New Year’s Eve',regatta:'Westhaven Regatta',fourth:'Fourth of July'};
const WXP={Fall:[['clear',.35],['overcast',.25],['rain',.25],['storm',.05],['fog',.1]],Winter:[['clear',.25],['overcast',.25],['snow',.45],['fog',.05]],Spring:[['clear',.35],['overcast',.2],['rain',.3],['storm',.1],['fog',.05]],Summer:[['clear',.6],['overcast',.15],['rain',.1],['storm',.15]]};
const WXWORD={clear:'CLEAR',overcast:'OVERCAST',rain:'RAIN',storm:'STORMS',fog:'FOG',snow:'SNOW'};
const WX={kind:'clear',next:'clear',cloud:0,rain:0,snow:0,fog:0,cover:0,wet:0,left:240,flash:0,thunderT:0,season:-1,holi:null,lastDay:-1,fogBase:null};
function wxWord(){return WXWORD[WX.kind]||'CLEAR';}
function wxReport(){const hi={Fall:54,Winter:31,Spring:61,Summer:84}[seasonName()];const w={clear:'Clear skies',overcast:'Cloudy',rain:'Rain on and off',storm:'Thunderstorms likely',fog:'Patchy fog',snow:'Snow, accumulating'}[WX.kind];return `${w}. High of ${hi}.`;}
function wxGrip(){return 1-.22*WX.wet-.3*Math.min(1,WX.cover*1.2);}
function wxPick(){let r=Math.random();for(const [k,p] of WXP[seasonName()]){r-=p;if(r<=0)return k;}return 'clear';}
function wxSet(k,quiet){WX.kind=k;WX.left=rand(200,420);if(!quiet&&G.started&&!INSIDE&&!G.prison){const t={rain:'<em>Rain.</em>',storm:'<em>Thunderstorm.</em>',snow:'<em>Snow.</em>',fog:'<em>Fog.</em>'}[k];if(t)toast(t+({rain:'People are getting out umbrellas.',storm:'Stay away from tall things.',snow:'It’s starting to stick.',fog:'Visibility is low.'}[k]));}}
/* --- particles --- */
const RAINN=1600,SNOWN=1400,WXR=38;
const RAIN=(()=>{const g=new THREE.BufferGeometry();const a=new Float32Array(RAINN*6);for(let i=0;i<RAINN;i++){const x=rand(-WXR,WXR),y=rand(0,26),z=rand(-WXR,WXR);a.set([x,y,z,x+.04,y-.55,z],i*6);}g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xd6e4f0,transparent:true,opacity:.0,depthWrite:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m;})();
const SNOW=(()=>{const g=new THREE.BufferGeometry();const a=new Float32Array(SNOWN*3);for(let i=0;i<SNOWN;i++)a.set([rand(-WXR,WXR),rand(0,26),rand(-WXR,WXR)],i*3);g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.13,transparent:true,opacity:0,depthWrite:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m;})();
/* --- ground, foliage, snow cover --- */
const SEAS={ground:null,groundCol:null,fol:[],snowPlane:null};
function seasInit(){if(SEAS.ground!==null)return;let best=null,ba=0;scene.traverse(o=>{if(!o.isMesh||o.geometry.type!=='PlaneGeometry')return;const p=o.geometry.parameters;const a=p.width*p.height;if(a>ba&&Math.abs(o.position.x)<200){ba=a;best=o;}});SEAS.ground=best||false;
 if(best){SEAS.groundCol=best.material.color.clone();const p=best.geometry.parameters;const sp=new THREE.Mesh(new THREE.PlaneGeometry(p.width,p.height),new THREE.MeshStandardMaterial({color:0xf4f7fb,roughness:.92,transparent:true,opacity:0,depthWrite:false}));sp.rotation.x=-Math.PI/2;sp.position.set(best.position.x,best.position.y+.035,best.position.z);sp.receiveShadow=true;sp.renderOrder=1;sp.visible=false;scene.add(sp);SEAS.snowPlane=sp;}
 const seen=new Set();scene.traverse(o=>{if(!o.isMesh||Math.abs(o.position.x)>400)return;const t=o.geometry.type;if(t!=='IcosahedronGeometry'&&t!=='DodecahedronGeometry'&&t!=='ConeGeometry')return;const m=o.material;if(!m||!m.color||seen.has(m))return;const c=m.color;if(!(c.g>c.r*1.05&&c.g>c.b*1.05))return;seen.add(m);SEAS.fol.push({m,base:c.clone(),h:hashStr(m.uuid)%3});});}
const FALLC=[col(0xc2521a),col(0xd8962a),col(0x9e2a14)],SPRC=col(0x5fbf3a),BLOSS=col(0xf2b8c6),WINC=col(0x3d4a3a),SNOWC=col(0xf4f7fb);
function seasApply(dt){if(!SEAS.ground)return;const s=seasonName();const k=Math.min(1,dt*.6);
 for(const f of SEAS.fol){const tgt=f.base.clone();if(s==='Fall')tgt.lerp(FALLC[f.h],.78);else if(s==='Winter'){tgt.lerp(WINC,.5);tgt.lerp(SNOWC,Math.min(.6,WX.cover*.7));}else if(s==='Spring'){tgt.lerp(f.h===0?BLOSS:SPRC,f.h===0?.55:.35);}f.m.color.lerp(tgt,k);}
 const gc=SEAS.groundCol.clone();if(s==='Fall')gc.multiply(col(0xfff0d8));if(s==='Winter')gc.multiply(col(0xdfe6e8));if(s==='Summer')gc.multiply(col(0xfffae6));gc.multiplyScalar(1-.18*WX.wet);SEAS.ground.material.color.lerp(gc,k);
 const sp=SEAS.snowPlane;sp.visible=WX.cover>.01;sp.material.opacity=Math.min(.9,WX.cover);}
/* --- umbrellas --- */
const UMB_C=[0x1f3b73,0xb03030,0x2e2e2e,0x2f7a4a,0xd6a019,0x6b3fa0];
function umbFor(n){if(n.umb)return n.umb;const g=new THREE.Group();const c=new THREE.Mesh(new THREE.ConeGeometry(.62,.28,10,1,true),new THREE.MeshStandardMaterial({color:UMB_C[hashStr(n.id||n.name||'u')%UMB_C.length],roughness:.6,side:THREE.DoubleSide}));c.position.y=.62;c.castShadow=true;g.add(c);cyl(.012,.012,.8,M(0x222222),0,.25,0,g,5);g.position.set(.18,1.6,.08);n.h.g.add(g);g.visible=false;n.umb=g;return g;}
/* --- snow-geese --- */
const SNOWG=[];let SGBUILD=null;
function snowGoose(x,z,stage){const g=new THREE.Group();g.position.set(x,0,z);const w=M(0xf4f7fb,{roughness:.95});sph(.42,w,0,.38,0,g);if(stage>=2){sph(.3,w,0,.78,.1,g);cyl(.09,.11,.5,w,0,1.1,.2,g,8);}if(stage>=3){sph(.16,w,0,1.38,.26,g);const b=new THREE.Mesh(new THREE.ConeGeometry(.06,.22,8),M(0xe07a1f));b.rotation.x=Math.PI/2;b.position.set(0,1.36,.47);g.add(b);for(const s of [-1,1])sph(.025,M(0x111111),s*.07,1.43,.38,g);}g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(g);return g;}
function snowPeck(){if(WX.cover<.35||DRV.car||INSIDE||G.prison)return false;if(BENCH)return false;
 if(SGBUILD&&dist(goose.pos,SGBUILD)<1.6){scene.remove(SGBUILD.g);SGBUILD.stage++;SGBUILD.g=snowGoose(SGBUILD.x,SGBUILD.z,SGBUILD.stage);goose.peckT=.3;sNoise(goose.pos,{len:.2,type:'lowpass',f:900,vol:.3});
  if(SGBUILD.stage>=3){SNOWG.push(SGBUILD);SGBUILD=null;chaos(6,'Built a snow-goose',goose.pos);G.followers+=40;toast('<em>Snow-goose.</em>It looks like you. It’s a little unsettling.');const kid=NPCS.find(n=>n.role==='kid'&&n.active!==false&&dist(n.pos,goose.pos)<25);if(kid){kid.sayCD=0;sayText(kid,'Mom. Mom. Look.',true);}}else toast(`<em>Snow-goose</em>${['','Base done. Peck it again to add the body.','Body done. Peck it again for the head.'][SGBUILD.stage]}`);return true;}
 const f=fwd();const x=goose.pos.x+f.x*1.1,z=goose.pos.z+f.z*1.1;if(SNOWG.length>=8)return false;if(!onWalkOrLawn(x,z))return false;SGBUILD={x,z,stage:1,g:snowGoose(x,z,1)};goose.peckT=.3;sNoise(goose.pos,{len:.2,type:'lowpass',f:900,vol:.3});toast('<em>Snow-goose</em>You rolled a snowball. Peck it again to keep building.');return true;}
function onWalkOrLawn(x,z){return !onRoad(x,z)&&!CL.some(c=>c.h>0&&x>c.x0-.4&&x<c.x1+.4&&z>c.z0-.4&&z<c.z1+.4);}
/* --- holidays --- */
const HOL={props:[],lights:[],nestLights:0,did:{}};
function holClear(){for(const p of HOL.props)scene.remove(p);HOL.props.length=0;for(const n of NPCS)if(n.costume){(n.costume.userData.par||n.h.g).remove(n.costume);n.costume=null;}}
/* Halloween costumes: a witch hat that sits on the head (brim, band, a tip that flops over) and a ghost sheet with eye holes */
function witchHat(){const g=new THREE.Group(),blk=M(0x1c1a22,{roughness:.85}),band=M(0x7a3fb0,{roughness:.6});
 cyl(.2,.2,.016,blk,0,0,0,g,20);cyl(.105,.11,.05,band,0,.03,0,g,16);const c1=cone(.105,.2,blk,0,.15,0,g,14);const c2=cone(.06,.13,blk,0,.29,-.02,g,10);c2.rotation.x=-.5;
 const bk=box(.035,.03,.01,M(0xd8b040,{metalness:.6,roughness:.3}),0,.03,.11,g);g.traverse(o=>{o.castShadow=true;});return g;}
function ghostSheet(){const g=new THREE.Group(),w=new THREE.MeshStandardMaterial({color:col(0xf2f2f2),side:THREE.DoubleSide,roughness:.9});
 const sh=new THREE.Mesh(new THREE.CylinderGeometry(.24,.44,1.3,16,1,true),w);sh.position.y=1.05;g.add(sh);sph(.26,w,0,1.72,0,g,16,10).scale.y=1.05;
 for(const s of [-1,1]){const e=sph(.045,M(0x111111),s*.09,1.76,.235,g,8,6);e.scale.set(1,1.4,.5);}return g;}
function frontOf(h){return {x:h.x,z:h.z-Math.sign(h.z)*4.6};}
function rowHouses(){return HOUSES.filter(h=>Math.abs(Math.abs(h.lz??h.z)-42)<1.2||Math.abs(Math.abs(h.lz??h.z)-40)<1.2);}
function holSetup(){holClear();HOL.lights.length=0;const h=holiday();
 if(h==='halloween'){for(const ho of rowHouses()){const f=frontOf(ho);const g=new THREE.Group();g.position.set(f.x+1.6,0,f.z-Math.sign(ho.z)*.6);const p=sph(.24,M(0xe06a10,{roughness:.6}),0,.24,0,g);p.scale.y=.82;cyl(.03,.03,.1,M(0x4a3a1a),0,.47,0,g,5);const face=new THREE.Mesh(new THREE.PlaneGeometry(.22,.12),new THREE.MeshBasicMaterial({color:0xffc24a}));face.position.set(0,.24,-Math.sign(ho.z)*.245);face.rotation.y=ho.z>0?Math.PI:0;g.add(face);scene.add(g);HOL.props.push(g);}
  NPCS.forEach((n,i)=>{if(n.active===false||i%3||!n.h||!n.h.g)return;const hd=i%2&&n.h.head;const c=hd?witchHat():ghostSheet();if(hd){c.position.set(0,(n.h.hatY||.09)-.02,-.01);n.h.head.add(c);c.userData.par=n.h.head;}else n.h.g.add(c);n.costume=c;});post('Westhaven Neighbors (Admin)','Trick-or-treating is 6 to 8 PM. Porch light on means candy.');}
 if(h==='christmas'||yday()>=17&&yday()<=24){const cols=[0xff3b3b,0x3bff6b,0x3b8bff,0xffd23b];for(const ho of rowHouses()){const f=frontOf(ho);const g=new THREE.Group();g.position.set(f.x,3.05,f.z);const bulbs=[];for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.06,6,5),new THREE.MeshStandardMaterial({color:cols[i%4],emissive:cols[i%4],emissiveIntensity:1.4}));b.position.set(-3.9+i*.6,-Math.abs(Math.sin(i*.9))*.12,0);g.add(b);bulbs.push(b);}scene.add(g);HOL.props.push(g);HOL.lights.push({g,ho,f,bulbs,taken:false});}}
 if(h==='thanksgiving')post('Westhaven Gazette','Grocers report record turkey sales ahead of Thanksgiving.');
 if(h==='christmas')post('St. Brendan’s Parish','Christmas services at 10 AM and midnight.');
 if(h==='newyear'||h==='fourth')post('City of Westhaven',h==='fourth'?'Fireworks over the pond at 9:30 PM.':'Fireworks over the pond at midnight.');
 if(h==='regatta')post('Westhaven Yacht Club','The 41st Westhaven Regatta is today. Spectators are asked to stay out of the water.');
 if(h)setTimeout(()=>toast(`<em>${HOLIN[h]}</em>${{halloween:'Trick-or-treating tonight, 6 to 8.',thanksgiving:'Most of the town is having turkey.',christmas:'Merry Christmas.',newyear:'Fireworks at midnight.',regatta:'Boats on the pond today.',fourth:'Fireworks over the pond at 9:30.'}[h]}`),2500);}
function lightsPeck(){if(DRV.car||INSIDE)return false;for(const L of HOL.lights){if(L.taken)continue;if(Math.abs(goose.pos.x-L.f.x)<4.2&&Math.abs(goose.pos.z-L.f.z)<2.4){L.taken=true;scene.remove(L.g);goose.peckT=.3;HOL.nestLights++;SAVE.xmasLights=(SAVE.xmasLights||0)+1;nestLightsBuild();chaos(10,'Stole a strand of Christmas lights',goose.pos);toast(`<em>Christmas lights.</em>You pull down the whole strand. It’s strung around your nest now (${HOL.nestLights}).`);if(HOL.nestLights===3)setTimeout(()=>post('Westhaven Neighbors (Admin)','Several homes on our street are missing their Christmas lights. If you have information, please message me.'),1500);return true;}}return false;}
let NESTL=null;function nestLightsBuild(){if(NESTL)scene.remove(NESTL);NESTL=new THREE.Group();const n=Math.min(60,HOL.nestLights*14);const cols=[0xff3b3b,0x3bff6b,0x3b8bff,0xffd23b];for(let i=0;i<n;i++){const a=i/n*Math.PI*2*Math.max(1,HOL.nestLights/2),r=2.1+(i%14)*.02;const b=new THREE.Mesh(new THREE.SphereGeometry(.06,6,5),new THREE.MeshStandardMaterial({color:cols[i%4],emissive:cols[i%4],emissiveIntensity:1.4}));b.position.set(NEST.x+Math.cos(a)*r,.35+Math.floor(i/14)*.12,NEST.z+Math.sin(a)*r);NESTL.add(b);}scene.add(NESTL);}
/* trick-or-treat + thanksgiving dinner */
function holTalk(){const h=holiday();if(h==='halloween'&&G.time>=18&&G.time<20&&onFoot()){const nd=nearDoorOf();if(nd&&nd[1]==='door'&&nd[0].kind==='house'){const k='tt:'+nd[0].id;if(HOL.did[k]===G.day){showDlg(nd[0].name,'The porch light is off now.',[]);return true;}HOL.did[k]=G.day;const outfit=SAVE.found.includes('robbermask')&&EQ('robbermask')?'“Ooh. A burglar. Very scary.”':EQ('tuxedo')?'“Look at you. Very fancy.”':'“Great costume. What are you supposed to be?”';const f=fwd();addObj(pick(['donuts','cake']),'Fun-size candy',goose.pos.x+f.x,.4,goose.pos.z+f.z,'none',{food:true});sTone(null,880,1100,.12,'triangle',.08);showDlg(nd[0].name,`Someone opens the door with a bowl of candy. ${outfit} They drop a fun-size bar in front of you.`,[]);return true;}}return false;}
function holUpdate(dt){const h=holiday();
 if(h==='thanksgiving'&&INSIDE&&INSIDE.kind==='house'&&G.time>=16&&HOL.did['tg:'+INSIDE.id]!==G.day){HOL.did['tg:'+INSIDE.id]=G.day;showDlg(INSIDE.name,'The family is at the table. There is a turkey in the middle of it. They see you. Nobody says anything. Someone slowly covers the turkey with a napkin.',[['Leave',()=>{}]]);}
 for(const L of HOL.lights)L.bulbs.forEach((b,i)=>b.material.emissiveIntensity=(G.time>17||G.time<7)?(1+Math.sin(G.t*3+i)*.6):.3);
 if(NESTL)NESTL.children.forEach((b,i)=>b.material.emissiveIntensity=(G.time>17||G.time<7)?(1+Math.sin(G.t*2.5+i*.7)*.6):.25);
 if((h==='newyear'&&(G.time>=23.95||G.time<.6)&&yday()===24)||(h==='fourth'&&G.time>=21.5&&G.time<23)){if(Math.random()<dt*1.6)firework();}
 fwUpdate(dt);}
const FW=[];function firework(){const c=pick([0xff4040,0x40ff70,0x4080ff,0xffd040,0xff60ff,0xffffff]);const x=POND?POND.x+rand(-25,25):rand(-30,30),z=POND?POND.z+rand(-25,25):rand(-30,30),y=rand(28,40);const n=90;const g=new THREE.BufferGeometry();const a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([x,y,z],i*3);g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:c,size:1.3,transparent:true,opacity:1,depthWrite:false,blending:THREE.AdditiveBlending}));m.frustumCulled=false;scene.add(m);const v=[];for(let i=0;i<n;i++){const t=Math.random()*Math.PI*2,p=Math.acos(rand(-1,1)),s=rand(7,11);v.push([Math.sin(p)*Math.cos(t)*s,Math.cos(p)*s,Math.sin(p)*Math.sin(t)*s]);}FW.push({m,v,t:0});const d=Math.hypot(x-goose.pos.x,z-goose.pos.z);setTimeout(()=>{if(AC)sNoise(null,{len:.6,type:'lowpass',f:220,vol:Math.min(.8,30/(d+10))});},Math.min(1500,d*3));}
function fwUpdate(dt){for(let i=FW.length-1;i>=0;i--){const f=FW[i];f.t+=dt;const a=f.m.geometry.attributes.position.array;for(let j=0;j<f.v.length;j++){f.v[j][1]-=6*dt;a[j*3]+=f.v[j][0]*dt;a[j*3+1]+=f.v[j][1]*dt;a[j*3+2]+=f.v[j][2]*dt;f.v[j][0]*=.97;f.v[j][2]*=.97;}f.m.geometry.attributes.position.needsUpdate=true;f.m.material.opacity=Math.max(0,1-f.t/2.2);if(f.t>2.2){scene.remove(f.m);FW.splice(i,1);}}}
/* --- rain sound --- */
let RAINSND=null;function rainSound(v){if(!AC)return;if(!RAINSND){const s=AC.createBufferSource();s.buffer=nBuf2();s.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=2400;const g=AC.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(master);s.start();RAINSND=g;}RAINSND.gain.setTargetAtTime(v,AC.currentTime,.4);}
function thunder(){WX.flash=1;const d=rand(.4,2.5);setTimeout(()=>{if(AC)sNoise(null,{len:2.4,type:'lowpass',f:140,vol:.75});},d*1000);}
/* --- per-frame --- */
function wxUpdate(dt){if(!G.started)return;seasInit();
 if(WX.lastDay!==G.day){WX.lastDay=G.day;const si=seasonI();if(si!==WX.season){const first=WX.season<0;WX.season=si;if(!first){toast(`<em>${seasonName()}</em>${{Fall:'The leaves are turning.',Winter:'It’s getting cold.',Spring:'Everything is blooming.',Summer:'It’s going to be a hot one.'}[seasonName()]}`);post('Westhaven Gazette',`${seasonName()} is here.`);}}holSetup();}
 WX.left-=dt;if(WX.left<=0){wxSet(G.day<=1&&G.time<14?'clear':wxPick());}
 const K=WX.kind,tg={cloud:{clear:0,overcast:.7,rain:.85,storm:1,fog:.5,snow:.75}[K],rain:K==='rain'?.7:K==='storm'?1:0,snow:K==='snow'?1:0,fog:K==='fog'?1:K==='rain'||K==='storm'?.35:K==='snow'?.45:0};const r=Math.min(1,dt*.12);for(const k in tg)WX[k]+=(tg[k]-WX[k])*r;
 const outdoors=!INSIDE&&!G.prison;WX.wet=clamp(WX.wet+(WX.rain>.2?dt*.03:-dt*.006),0,1);WX.cover=clamp(WX.cover+(WX.snow>.3?dt*.006:-(seasonName()==='Winter'?.0008:.006)*dt),0,1);
 if(WX.flash>0)WX.flash=Math.max(0,WX.flash-dt*5);
 if(WX.fogBase===null)WX.fogBase={n:scene.fog.near,f:scene.fog.far};scene.fog.near=WX.fogBase.n*(1-.85*WX.fog);scene.fog.far=WX.fogBase.f*(1-.78*WX.fog);
 if(K==='storm'&&outdoors&&WX.rain>.6&&Math.random()<dt*.06)thunder();
 // particles follow the camera
 const cx=camera.position.x,cz=camera.position.z;RAIN.visible=outdoors&&WX.rain>.03;SNOW.visible=outdoors&&WX.snow>.03;
 if(RAIN.visible){RAIN.material.opacity=Math.min(.9,.95*WX.rain);const a=RAIN.geometry.attributes.position.array;const fall=26*dt;for(let i=0;i<RAINN;i++){const o=i*6;a[o+1]-=fall;a[o+4]-=fall;if(a[o+1]<0){const x=cx+rand(-WXR,WXR),z=cz+rand(-WXR,WXR),y=rand(18,26);a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=x+.04;a[o+4]=y-.55;a[o+5]=z;}else if(Math.abs(a[o]-cx)>WXR||Math.abs(a[o+2]-cz)>WXR){a[o]=cx+rand(-WXR,WXR);a[o+2]=cz+rand(-WXR,WXR);a[o+3]=a[o]+.04;a[o+5]=a[o+2];}}RAIN.geometry.attributes.position.needsUpdate=true;if(Math.random()<dt*WX.rain*6)ripple(goose.pos.x+rand(-8,8),goose.pos.z+rand(-8,8),.25);}
 if(SNOW.visible){SNOW.material.opacity=.9*WX.snow;const a=SNOW.geometry.attributes.position.array;for(let i=0;i<SNOWN;i++){const o=i*3;a[o+1]-=1.6*dt;a[o]+=Math.sin(G.t*.7+i)*.4*dt;if(a[o+1]<0||Math.abs(a[o]-cx)>WXR||Math.abs(a[o+2]-cz)>WXR){a[o]=cx+rand(-WXR,WXR);a[o+1]=rand(14,24);a[o+2]=cz+rand(-WXR,WXR);}}SNOW.geometry.attributes.position.needsUpdate=true;}
 rainSound(outdoors?Math.max(WX.rain*.35,0):(WX.rain*.08));
 seasApply(dt);
 // people
 const umb=WX.rain>.3&&outdoors;for(const n of NPCS){if(n.active===false||!n.h)continue;if(umb&&!n.umbGone&&!['police','acofficer','jogger','kid'].includes(n.role)&&n.state!=='hurt'&&n.state!=='slip'){umbFor(n).visible=true;}else if(n.umb)n.umb.visible=false;
  if((WX.wet>.3||WX.cover>.4)&&n.state==='chase'&&Math.random()<dt*.12*(WX.wet+WX.cover)){slip(n);}}
 // the goose likes rain
 if(outdoors&&WX.rain>.3&&!DRV.car){LF.hyg=Math.min(100,LF.hyg+dt*.5);}
 // snow-geese melt
 if(WX.cover<.15&&SNOWG.length){for(const s of SNOWG)scene.remove(s.g);SNOWG.length=0;if(SGBUILD){scene.remove(SGBUILD.g);SGBUILD=null;}}
 holUpdate(dt);}
function wxPeck(){return lightsPeck()||snowPeck();}
function wxPrompt(){if(!onFoot())return null;for(const L of HOL.lights)if(!L.taken&&Math.abs(goose.pos.x-L.f.x)<4.2&&Math.abs(goose.pos.z-L.f.z)<2.4)return '<span class="kbd">Click</span> Pull down the Christmas lights';if(SGBUILD&&dist(goose.pos,SGBUILD)<1.6)return '<span class="kbd">Click</span> Keep building the snow-goose';if(WX.cover>=.35&&!BENCH)return null;
 if(holiday()==='halloween'&&G.time>=18&&G.time<20){const nd=nearDoorOf();if(nd&&nd[1]==='door'&&nd[0].kind==='house')return '<span class="kbd">T</span> Trick-or-treat';}return null;}

/* sky & light: runs right after timeUpdate each frame */
function wxLight(){if(!G.started)return;const c=WX.cloud;if(c>.01){sun.intensity*=1-.65*c;hemi.intensity*=1-.25*c;skyU.top.value.lerp(col(0x8d949c),c*.7);skyU.bot.value.lerp(col(0xa9b0b6),c*.6);scene.fog.color.lerp(col(0x8d949c),c*.5);}if(WX.flash>0)hemi.intensity+=WX.flash*2.5;}

/* =====================================================================
   BUILD MODE · rearrange the nest's furniture on a grid (B near the nest)
   ===================================================================== */
const MOVABLE=['washer','table','coffee','tv','portrait','sign','speaker','stove','paper'];
const FNAME={washer:'Washer & dryer',table:'Dining table',coffee:'Coffee table',tv:'TV',portrait:'Family portrait',sign:'Wall sign',speaker:'Smart speaker',stove:'Range & oven',paper:'Newspaper stand'};
const LOTR=10;
function furnPivot(id){const g=FURN[id];if(!g||!g.isObject3D||g.userData.c0)return;const bb=new THREE.Box3().setFromObject(g);if(bb.isEmpty())return;const c=bb.getCenter(new THREE.Vector3());c.y=0;for(const ch of g.children){ch.position.sub(c);ch.userData.x0=ch.position.x;}g.position.copy(c);g.userData.c0={x:c.x,z:c.z};}
function rotXZ(dx,dz,r){for(let k=0;k<((r%4)+4)%4;k++){const t=dx;dx=dz;dz=-t;}return [dx,dz];}
function furnLay(id){if(!SAVE.flay)SAVE.flay={};const g=FURN[id];if(!g||!g.userData||!g.userData.c0)return null;return SAVE.flay[id]||{x:g.userData.c0.x,z:g.userData.c0.z,r:0};}
function furnApply(id){const g=FURN[id];const L=furnLay(id);if(!L)return;g.position.set(L.x,0,L.z);g.rotation.y=L.r*Math.PI/2;const c0=g.userData.c0;
 CLG.dirty=true;(FCOL[id]||[]).forEach((c,i)=>{const o=FCOL0[id][i];const a=rotXZ(o.x0-c0.x,o.z0-c0.z,L.r),b=rotXZ(o.x1-c0.x,o.z1-c0.z,L.r);c.x0=L.x+Math.min(a[0],b[0]);c.x1=L.x+Math.max(a[0],b[0]);c.z0=L.z+Math.min(a[1],b[1]);c.z1=L.z+Math.max(a[1],b[1]);});
 if(id==='coffee'&&FURN.mug){const p=FPP('coffee',-2,3);FURN.mug.position.x=p[0];FURN.mug.position.z=p[1];FURN.mug.rotation.y=L.r*Math.PI/2;}}
/* where an original nest-relative point of a piece of furniture is now */
function FPP(id,ax,az){const g=FURN[id];const L=furnLay(id);if(!L)return [NX(ax),NZ(az)];const c0=g.userData.c0;const d=rotXZ(NX(ax)-c0.x,NZ(az)-c0.z,L.r);return [L.x+d[0],L.z+d[1]];}
const FPX=(id,a,b)=>FPP(id,a,b)[0],FPZ=(id,a,b)=>FPP(id,a,b)[1];
/* --- mode --- */
const FB={on:false,sel:null,list:[],backup:null,grid:null,helper:null,ok:true};
function fbItems(){return MOVABLE.filter(id=>SAVE.furn.includes(id)&&FURN[id]&&FURN[id].userData.c0);}
function fbCan(){return onFoot()&&dist(goose.pos,NEST)<12&&fbItems().length>0;}
function fbEnter(){if(!fbCan())return false;FB.on=true;FB.list=fbItems();FB.backup=JSON.parse(JSON.stringify(SAVE.flay));FB.sel=FB.list[0];
 if(!FB.grid){FB.grid=new THREE.GridHelper(LOTR*2,LOTR*4,0xffffff,0xffffff);FB.grid.material.transparent=true;FB.grid.material.opacity=.4;FB.grid.material.depthWrite=false;scene.add(FB.grid);}FB.grid.position.set(FO.x,.05,FO.z);FB.grid.visible=true;
 FB.cam={pitch:cam.pitch,pos:goose.pos.clone()};goose.pos.set(FO.x,goose.pos.y,FO.z);cam.pitch=.85;fbUI();sTone(null,520,700,.12,'triangle',.08);return true;}
function fbExit(save){FB.on=false;if(!save){SAVE.flay=FB.backup;for(const id of FB.list)furnApply(id);}persist();if(FB.grid)FB.grid.visible=false;if(FB.helper){scene.remove(FB.helper);FB.helper=null;}cam.pitch=FB.cam?FB.cam.pitch:cam.pitch;G.cut=0;fbUI();if(save)toast('<em>Saved.</em>The furniture is where you put it.');}
function fbValid(id){const g=FURN[id];const L=furnLay(id);if(Math.hypot(L.x-FO.x,L.z-FO.z)>LOTR-.5)return false;if(Math.hypot(L.x-FO.x,L.z-FO.z)<2)return false;
 for(const c of FCOL[id]||[])for(const other of FB.list){if(other===id)continue;for(const d of FCOL[other]||[])if(c.x0<d.x1-.02&&c.x1>d.x0+.02&&c.z0<d.z1-.02&&c.z1>d.z0+.02)return false;}return true;}
function fbMove(dx,dz,dr){const id=FB.sel;if(!id)return;const L=Object.assign({},furnLay(id));const step=.5;L.x=Math.round((L.x+dx*step)*2)/2;L.z=Math.round((L.z+dz*step)*2)/2;L.r=((L.r+dr)%4+4)%4;SAVE.flay[id]=L;furnApply(id);sTone(null,900,880,.03,'square',.03);fbUI();}
function fbMoveTo(x,z){const id=FB.sel;if(!id)return;const L=Object.assign({},furnLay(id));L.x=Math.round(x*2)/2;L.z=Math.round(z*2)/2;SAVE.flay[id]=L;furnApply(id);fbUI();}
function fbKey(code){if(!FB.on){if(code==='KeyB'&&fbCan())return fbEnter();return false;}
 // movement is relative to the camera
 const f=V(Math.sin(cam.yaw),0,Math.cos(cam.yaw)),r=V(Math.cos(cam.yaw),0,-Math.sin(cam.yaw));const mv=(a,b)=>{const x=a*r.x+b*f.x,z=a*r.z+b*f.z;if(Math.abs(x)>Math.abs(z))fbMove(-Math.sign(x),0,0);else fbMove(0,-Math.sign(z),0);};
 if(code==='KeyW'||code==='ArrowUp')mv(0,-1);else if(code==='KeyS'||code==='ArrowDown')mv(0,1);else if(code==='KeyA'||code==='ArrowLeft')mv(-1,0);else if(code==='KeyD'||code==='ArrowRight')mv(1,0);
 else if(code==='KeyQ')fbMove(0,0,1);else if(code==='KeyE'||code==='KeyR')fbMove(0,0,-1);
 else if(code==='Tab'){const i=FB.list.indexOf(FB.sel);FB.sel=FB.list[(i+1)%FB.list.length];fbUI();}
 else if(code==='Enter'||code==='KeyB'){if(!FB.list.every(fbValid)){toast('<em>Can’t place that there.</em>Something is overlapping or outside the lot.','bad');return true;}fbExit(true);}
 else if(code==='Escape')fbExit(false);
 else if(code==='KeyX'){if(FB.sel){delete SAVE.flay[FB.sel];furnApply(FB.sel);fbUI();}}
 return true;}
function fbRay(e){const rc=canvas.getBoundingClientRect();const m=new THREE.Vector2(((e.clientX-rc.left)/rc.width)*2-1,-((e.clientY-rc.top)/rc.height)*2+1);const ray=new THREE.Raycaster();ray.setFromCamera(m,camera);return ray;}
function fbClick(e){if(!FB.on||e.button!==0)return false;const ray=fbRay(e);const objs=FB.list.map(id=>FURN[id]);const hit=ray.intersectObjects(objs,true)[0];
 if(hit){let o=hit.object;while(o&&!FB.list.some(id=>FURN[id]===o))o=o.parent;const id=FB.list.find(id=>FURN[id]===o);if(id&&id!==FB.sel){FB.sel=id;fbUI();sTone(null,700,700,.04,'triangle',.05);return true;}}
 const p=new THREE.Vector3();if(ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),p)&&Math.hypot(p.x-FO.x,p.z-FO.z)<LOTR)fbMoveTo(p.x,p.z);return true;}
function fbUI(){const e=sbEl('fbui','position:fixed;left:50%;bottom:20px;transform:translateX(-50%);padding:10px 16px;border-radius:12px;background:rgba(18,20,26,.9);color:#eee;font:600 13px Inter,Arial;z-index:61;display:none;text-align:center;max-width:640px');
 if(!FB.on){e.style.display='none';return;}e.style.display='block';const ok=FB.sel?fbValid(FB.sel):true;FB.ok=ok;
 e.innerHTML=`<div style="color:#f2c230;letter-spacing:.08em;font-size:11px">BUILD MODE</div><div style="margin:4px 0 6px">${esc(FNAME[FB.sel]||'')} ${ok?'':'<span style="color:#ff7a7a">· can’t go here</span>'}</div><div style="font-weight:400;color:#bbb;line-height:1.6"><b>Click</b> an item to select it, click the ground to move it · <b>WASD</b> nudge · <b>Q/E</b> rotate · <b>Tab</b> next item · <b>X</b> reset item · <b>Enter</b> save · <b>Esc</b> cancel</div>`;}
function fbUpdate(dt){if(!FB.on)return;G.cut=Math.max(G.cut,.05);goose.speed=0;const g=FB.sel&&FURN[FB.sel];if(!g)return;if(!FB.helper){FB.helper=new THREE.BoxHelper(g,0x7ed97e);scene.add(FB.helper);}FB.helper.setFromObject(g);FB.helper.material.color.set(FB.ok?0x7ed97e:0xff5a5a);
 cam.pitch=lerp(cam.pitch,.85,Math.min(1,dt*4));}

/* =====================================================================
   DAY ONE · the first hour introduces one system at a time
   ===================================================================== */
const D1F={honk:0,h0:null,start:null,shopNote:0};
const D1=[
 {t:'Take a walk',d:'WASD to walk, Shift to sprint. You live in a nest on the south bank of the river.',done:()=>D1F.start&&Math.hypot(goose.pos.x-D1F.start.x,goose.pos.z-D1F.start.z)>8},
 {t:'Honk at someone',d:'Q to honk. Get close enough that they take it personally.',done:()=>D1F.honk},
 {t:'Eat something',d:'You’re hungry. Pick food up with E, eat it with R. Benches, picnic tables and the market all have food.',on:()=>{LF.hunger=Math.min(LF.hunger,35);D1F.h0=LF.hunger;},done:()=>D1F.h0!==null&&LF.hunger>D1F.h0+8},
 {t:'Collect 10 bread',d:'Animals pay in bread. You get it by causing trouble.',done:()=>SAVE.bread>=10},
 {t:'Go shopping',d:'Walk into Feathers & Threads, on the east side of town, and look around.',done:()=>INSIDE&&INSIDE.kind==='shop',after:()=>toast('<em>Cash only.</em>Human stores don’t take bread. You’ll need a job.')},
 {t:'Get a job',d:'Gus at the Burger Barn drive-thru window is hiring. Press T at the window and work one shift.',done:()=>SAVE.shiftsN>=1},
 {t:'Buy a phone',d:'Vic at the Pawn & Loan sells burner phones for $35. Press T near him.',done:()=>!!SAVE.phone},
 {t:'Call Rocco',d:'Press P to use your phone. Rocco can open things you can’t.',done:()=>ROCCO.follow},
 {t:'Go to bed',d:'Walk home to your nest and press Z.',done:()=>goose.sleep}];
function d1Active(){return (SAVE.tut||0)<D1.length;}
function d1Start(){if(SAVE.tut===undefined){const veteran=(SAVE.shiftsN||0)>0||SAVE.cash>0||(SAVE.found||[]).length>4;SAVE.tut=veteran?99:0;}if(!d1Active())return;D1F.start=goose.pos.clone();const s=D1[SAVE.tut];if(s.on)s.on();toast(`<em>Day One · ${s.t}</em>${s.d}`);}
function d1Update(){if(!G.started||!d1Active()||G.prison)return;if(SAVE.tut===undefined)return;if(!D1F.start)D1F.start=goose.pos.clone();const s=D1[SAVE.tut];if(s.on&&!s._on){s._on=1;if(D1F.h0===null||SAVE.tut===2)s.on();}
 if(s.done()){if(s.after)s.after();SAVE.tut++;persist();sTone(null,700,1050,.2,'triangle',.1);if(SAVE.tut>=D1.length){d1Finish();return;}const n=D1[SAVE.tut];if(n.on){n._on=1;n.on();}setTimeout(()=>toast(`<em>Day One · ${n.t}</em>${n.d}`),s.after?2600:900);}}
function d1Finish(){toast('<em>Day One.</em>Done. Gerald at the Pawn & Loan has more work, if you want it.');setTimeout(()=>post('Westhaven Gazette','The Burger Barn on Route 9 has hired a new crew member.'),3000);}
function d1Skip(){SAVE.tut=99;persist();toast('<em>Day One</em>Skipped.');}
window.__skipDayOne=()=>{d1Skip();try{renderSBTab();}catch(e){}};
function d1Text(){if(!d1Active()||SAVE.tut===undefined)return null;const s=D1[SAVE.tut];return `<span style="color:#f2c230">DAY ONE · ${SAVE.tut+1}/${D1.length}</span> &nbsp;<b>${esc(s.t)}.</b> ${esc(s.d)}`;}
function d1Map(b){if(!d1Active()||SAVE.tut===undefined)return;const k=SAVE.tut;
 if(k===4)b(THREADS.door.x,THREADS.door.z,'!','#f2c230');
 if(k===5)b(WINDOW.x,WINDOW.z,'!','#f2c230');if(k===6)b(PAWN.door.x,PAWN.door.z,'!','#f2c230');if(k===8)b(NEST.x,NEST.z,'!','#f2c230');}

/* =====================================================================
   DRESSING ROOM · full-screen wardrobe: browse, preview on the goose,
   equip, save outfits. Doubles as the Feathers & Threads fitting room.
   ===================================================================== */
const WR={on:false,shop:false,cat:1,sel:0,yaw:0,h0:0,committed:null,light:null,drag:null,naming:-1,keep:null};
const WRCATS=[['outfits','Outfits'],['head','Head'],['eyes','Face'],['neck','Neck'],['body','Body'],['back','Back'],['feet','Feet'],['feathers','Feathers']];
const OUTNAMES=['The Commuter','The Arraignment','The Brunch','The Getaway','Business Casual','The Deposition','Sunday Best','The Alibi','The Parole Hearing','Casual Friday','The Open House','The Closing','The Character Witness','The Quarterly Review'];
function wrOutfits(){if(!SAVE.outfits)SAVE.outfits=[];return SAVE.outfits;}
function wrShopRaw(id){const s=SHOPWEAR.find(x=>x[0]===id);return s?s[1]:null;}
function wrShopPrice(id){const s=wrShopRaw(id);return s===null?null:priceOf(s);}
function wrRows(){const cat=WRCATS[WR.cat][0];
 if(cat==='outfits')return [{kind:'save',name:'Save current outfit'},...wrOutfits().map((o,i)=>({kind:'outfit',i,name:o.name,o}))];
 if(cat==='feathers')return FEATHER_OPTS.map(f=>({kind:'feather',id:f[0],name:f[1],own:fOwn(f),need:f[2]}));
 return WARD.filter(w=>w.slot===cat).map(w=>{const own=unlockedW(w.id);const price=WR.shop?wrShopPrice(w.id):null;return {kind:'item',w,id:w.id,name:w.name,own,price};}).sort((a,b)=>(b.own-a.own)||((b.price!==null)-(a.price!==null)));}
function wrHow(w){const m=MISSIONS.find(m=>m.reward===w.id);if(m)return 'Mission: '+m.name;const f=FOUND.find(f=>f[0]===w.id);if(f)return 'Lost & Found: '+f[4];if(wrShopPrice(w.id)!==null)return 'Sold at Feathers & Threads';return 'Somewhere in town';}
function wrSnapshot(){return {equip:Object.assign({},SAVE.equip),feather:SAVE.feather};}
function wrRestore(s){SAVE.equip=Object.assign({},s.equip);SAVE.feather=s.feather;applyLook();}
/* preview the highlighted row on the goose */
function wrPreview(){const r=wrRows()[WR.sel];wrRestore(WR.committed);if(!r)return;
 if(r.kind==='item'&&(r.own||r.price!==null)){for(const x of WARD)if(x.slot===r.w.slot)delete SAVE.equip[x.id];SAVE.equip[r.id]=true;applyLook();}
 else if(r.kind==='feather'&&r.own){SAVE.feather=r.id;applyLook();}
 else if(r.kind==='outfit'){SAVE.equip=Object.assign({},r.o.equip);for(const k of Object.keys(SAVE.equip))if(!unlockedW(k))delete SAVE.equip[k];SAVE.feather=r.o.feather||SAVE.feather;applyLook();}}
function wrAct(){const r=wrRows()[WR.sel];if(!r)return;
 if(r.kind==='save'){const o=wrOutfits();if(o.length>=12){toast('<em>Wardrobe</em>You can keep 12 outfits. Delete one first (X).','bad');return;}const used=new Set(o.map(x=>x.name));const nm=OUTNAMES.find(n=>!used.has(n))||('Outfit '+(o.length+1));o.push({name:nm,equip:Object.assign({},WR.committed.equip),feather:WR.committed.feather});persist();WR.sel=o.length;sTone(null,660,880,.12,'triangle',.08);wrRender();return;}
 if(r.kind==='item'){if(!r.own){if(r.price===null)return;if(!spendCash(wrShopRaw(r.id),'Paulette'))return;SAVE.found.push(r.id);qev('buy',{id:r.id});toast(`<em>Bought: ${esc(r.w.name)}</em>${esc(r.w.fx)}`);if(typeof PAULETTE!=='undefined'){PAULETTE.sayCD=0;sayText(PAULETTE,pick(['Stunning.','It suits you.','Good choice.']),true);}}
  const on=!WR.committed.equip[r.id];for(const x of WARD)if(x.slot===r.w.slot)delete WR.committed.equip[x.id];if(on)WR.committed.equip[r.id]=true;}
 else if(r.kind==='feather'){if(!r.own)return;WR.committed.feather=r.id;}
 else if(r.kind==='outfit'){const eq=Object.assign({},r.o.equip);for(const k of Object.keys(eq))if(!unlockedW(k))delete eq[k];WR.committed={equip:eq,feather:r.o.feather||WR.committed.feather};}
 wrRestore(WR.committed);persist();sTone(null,520,700,.08,'triangle',.07);wrPreview();wrRender();}
/* camera spot with room to stand back */
function wrPickHeading(){const p=goose.pos;let best=goose.h,bd=-1;for(let k=0;k<12;k++){const a=goose.h+k*Math.PI/6;let free=0;for(let d=.6;d<=2.6;d+=.4){const x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(CL.some(c=>c.h>.4&&x>c.x0-.15&&x<c.x1+.15&&z>c.z0-.15&&z<c.z1+.15))break;free=d;}if(free>bd+.01){bd=free;best=a;}if(free>=2.6)break;}return best;}
function wrCanOpen(){return G.started&&!G.paused&&!G.dlg&&!G.tab&&!DRV.car&&!G.prison&&!goose.swim&&!(G.cut>0)&&!FB.on&&!LOCK.on;}
function wrOpen(shop){if(WR.on||!wrCanOpen())return false;WR.on=true;WR.shop=!!shop;WR.cat=1;WR.sel=0;WR.yaw=0;WR.committed=wrSnapshot();standUp();
 WR.h0=wrPickHeading();goose.h=WR.h0;GZ.g.rotation.y=WR.h0;for(const k in keys)keys[k]=false;unlockPointer();
 if(!WR.light){WR.light=new THREE.PointLight(0xfff1dc,1.3,9);scene.add(WR.light);}WR.light.visible=true;
 const hud=$('hud');if(hud)hud.style.visibility='hidden';wrRender();sTone(null,440,560,.1,'triangle',.06);return true;}
function wrClose(){if(!WR.on)return;wrRestore(WR.committed);persist();WR.on=false;WR.naming=-1;camera.clearViewOffset();if(WR.light)WR.light.visible=false;const hud=$('hud');if(hud)hud.style.visibility='';const e=$('wrui');if(e)e.style.display='none';canvas.focus();}
function wrCam(dt){const t=V(goose.pos.x,goose.pos.y+.5,goose.pos.z);const f=V(Math.sin(WR.h0),0,Math.cos(WR.h0));camera.position.set(t.x+f.x*2.2,t.y+.28,t.z+f.z*2.2);camera.lookAt(t.x,t.y-.02,t.z);
 GZ.g.rotation.y=WR.h0+WR.yaw;GZ.g.position.set(goose.pos.x,goose.pos.y,goose.pos.z);if(!WR.drag)WR.yaw+=dt*.12;if(GLB.ok&&GLB.mixer)GLB.mixer.update(dt);
 WR.light.position.set(t.x+f.x*1.6+f.z*.8,t.y+1.4,t.z+f.z*1.6-f.x*.8);
 const w=innerWidth,h=innerHeight;camera.setViewOffset(w,h,-Math.min(w*.2,260),0,w,h);}
function wrKey(code){if(!WR.on){if(code==='KeyO')return wrOpen(INSIDE===THREADS);return false;}
 if(WR.naming>=0)return true;const n=wrRows().length;
 if(code==='KeyW'||code==='ArrowUp'){WR.sel=(WR.sel-1+n)%n;wrPreview();wrRender();}
 else if(code==='KeyS'||code==='ArrowDown'){WR.sel=(WR.sel+1)%n;wrPreview();wrRender();}
 else if(code==='KeyA'||code==='ArrowLeft'||code==='KeyQ'){WR.cat=(WR.cat-1+WRCATS.length)%WRCATS.length;WR.sel=0;wrPreview();wrRender();}
 else if(code==='KeyD'||code==='ArrowRight'||code==='KeyE'){WR.cat=(WR.cat+1)%WRCATS.length;WR.sel=0;wrPreview();wrRender();}
 else if(code==='Enter'||code==='Space')wrAct();
 else if(code==='KeyF'){WR.cat=0;WR.sel=0;wrAct();}
 else if(code==='KeyX'){const r=wrRows()[WR.sel];if(r&&r.kind==='outfit'){wrOutfits().splice(r.i,1);persist();WR.sel=Math.max(0,WR.sel-1);wrPreview();wrRender();}}
 else if(code==='KeyR'){const r=wrRows()[WR.sel];if(r&&r.kind==='outfit'){WR.naming=r.i;wrRender();}}
 else if(code==='Escape'||code==='KeyO'||code==='Backspace')wrClose();
 return true;}
const WRCSS=`#wrui{position:fixed;inset:0;z-index:70;pointer-events:none;font-family:Inter,system-ui,sans-serif;color:#eef1ee}
#wrui .wp{pointer-events:auto;position:absolute;left:24px;top:24px;bottom:24px;width:330px;display:flex;flex-direction:column}
#wrui .wt{margin:18px 18px 4px;font:400 34px Anton,Impact,sans-serif;letter-spacing:.02em;line-height:1}
#wrui .wsub{margin:0 18px 6px;font:700 11px Inter,sans-serif;letter-spacing:.1em;color:var(--bill2)}
#wrui .wc{display:flex;align-items:center;justify-content:space-between;margin:8px 16px 2px;font:600 13px Inter,sans-serif}
#wrui .wc b{font:400 20px Anton,Impact,sans-serif;letter-spacing:.02em;color:#fff}
#wrui .wc button{background:rgba(255,255,255,.06);border:1px solid var(--line);color:#dfe3e0;border-radius:8px;font:800 11px Inter,sans-serif;padding:3px 8px;cursor:pointer}
#wrui .wd{text-align:center;color:#7d867f;font-size:10px;letter-spacing:3px;margin-bottom:6px}
#wrui .wl{flex:1;overflow:auto;margin:0 12px;border-top:1px solid var(--line)}
#wrui .wr{display:flex;align-items:center;gap:8px;padding:8px 10px;margin:4px 0;border:1px solid transparent;border-radius:8px;background:rgba(255,255,255,.04);cursor:pointer;font:600 13.5px Inter,sans-serif}
#wrui .wr:hover{background:rgba(255,255,255,.08)}
#wrui .wr.sel{border-color:var(--bill);background:rgba(255,255,255,.1)}
#wrui .wr.lock{color:#6f7872;cursor:default;font-weight:500}
#wrui .wr .st{width:14px;color:var(--bill2)}
#wrui .wr .pr{margin-left:auto;font:700 12px Inter,sans-serif;color:#9fd49f}
#wrui .wr input{flex:1;background:rgba(0,0,0,.4);border:1px solid var(--bill);border-radius:6px;color:#fff;font:600 13.5px Inter,sans-serif;padding:2px 6px}
#wrui .wn{margin:6px 16px 0;text-align:right;color:#8a938c;font:600 11px Inter,sans-serif}
#wrui .wx{margin:10px 16px 18px;min-height:64px;border-top:1px solid var(--line);padding-top:10px;font:500 13px/1.45 Inter,sans-serif;color:#dfe3e0}
#wrui .wx em{font-style:normal;color:var(--bill2);font-weight:800}
#wrui .wh{position:absolute;right:24px;bottom:22px;display:flex;flex-direction:column;align-items:flex-end;gap:7px;padding:10px 14px;pointer-events:auto}
#wrui .wh button{background:none;border:none;color:#eef1ee;font:700 13px Inter,sans-serif;cursor:pointer;display:flex;align-items:center;gap:8px}
#wrui .wh button.dim{color:#6f7872;cursor:default}
#wrui .wtip{position:absolute;right:24px;top:22px;font:600 12px Inter,sans-serif;color:#dfe3e0;padding:6px 11px}`;
function wrRender(){let e=$('wrui');if(!e){const st=document.createElement('style');st.textContent=WRCSS;document.head.appendChild(st);e=document.createElement('div');e.id='wrui';document.body.appendChild(e);
  e.addEventListener('mousemove',ev=>{const row=ev.target.closest('.wr');if(!row||!WR.on||WR.naming>=0)return;const i=+row.dataset.i;if(i!==WR.sel&&!row.classList.contains('lock')){WR.sel=i;wrPreview();wrRender();}});
  e.addEventListener('click',ev=>{if(!WR.on)return;const b=ev.target.closest('[data-a]');if(b){const a=b.dataset.a;if(a==='prev')wrKey('KeyA');if(a==='next')wrKey('KeyD');if(a==='act')wrAct();if(a==='save')wrKey('KeyF');if(a==='back')wrClose();if(a==='del')wrKey('KeyX');if(a==='ren')wrKey('KeyR');return;}const row=ev.target.closest('.wr');if(row&&!row.classList.contains('lock')&&!ev.target.closest('input')){WR.sel=+row.dataset.i;wrPreview();wrAct();}});}
 if(!WR.on){e.style.display='none';return;}e.style.display='block';
 const rows=wrRows();WR.sel=Math.min(WR.sel,Math.max(0,rows.length-1));const cur=WR.committed;
 const isOn=r=>r.kind==='item'?!!cur.equip[r.id]:r.kind==='feather'?cur.feather===r.id:r.kind==='outfit'?JSON.stringify(Object.keys(r.o.equip).sort())===JSON.stringify(Object.keys(cur.equip).sort())&&(r.o.feather||cur.feather)===cur.feather:false;
 const list=rows.map((r,i)=>{const lock=(r.kind==='item'&&!r.own&&r.price===null)||(r.kind==='feather'&&!r.own);const nm=r.kind==='outfit'&&WR.naming===r.i?`<input id="wrname" maxlength="28" value="${esc(r.name)}">`:esc(r.name);
  return `<div class="wr${i===WR.sel?' sel':''}${lock?' lock':''}" data-i="${i}"><span class="st">${isOn(r)?'★':r.kind==='save'?'+':''}</span>${nm}${r.kind==='item'&&!r.own&&r.price!==null?`<span class="pr">$${r.price}</span>`:''}${lock?'<span class="pr" style="color:#6f7872">Locked</span>':''}</div>`;}).join('')||'<div class="wr lock">Nothing here yet.</div>';
 const r=rows[WR.sel];let desc='';
 if(r){if(r.kind==='item'){const dirty=SAVE.dirt&&SAVE.dirt[r.id];desc=`<em>${esc(r.w.name)}</em><br>${r.own||r.price!==null?esc(r.w.fx):'Not owned. '+esc(wrHow(r.w))+'.'}${dirty?'<br><span style="color:#e07a6a">Needs washing. It won’t do anything until it’s clean.</span>':''}${SAVE.shrunk&&SAVE.shrunk[r.id]?'<br>Shrank in the wash.':''}${SAVE.pinked&&SAVE.pinked[r.id]?'<br>Pink now.':''}`;}
  else if(r.kind==='feather')desc=r.own?`<em>${esc(r.name)}</em><br>Feather color.`:`<em>${esc(r.name)}</em><br>Finish ${r.need} missions to unlock.`;
  else if(r.kind==='outfit'){const it=Object.keys(r.o.equip).map(k=>(WARD.find(w=>w.id===k)||{name:k}).name);desc=`<em>${esc(r.name)}</em><br>${it.length?esc(it.join(', ')):'Nothing equipped.'}`;}
  else desc='Saves everything you’re wearing right now as an outfit you can switch back to.';}
 const ownedN=WARD.filter(w=>unlockedW(w.id)).length;
 const act=!r?'':r.kind==='save'?'Save':r.kind==='outfit'?'Wear outfit':r.kind==='item'&&!r.own&&r.price!==null?`Buy ($${r.price})`:isOn(r)?(r.kind==='item'?'Take off':'Equipped'):'Equip';
 const actDim=!r||(r.kind==='item'&&!r.own&&r.price===null)||(r.kind==='feather'&&!r.own);
 e.innerHTML=`<div class="wp panel"><div class="wt">${WR.shop?'Fitting room':'Wardrobe'}</div><div class="wsub">${WR.shop?'FEATHERS & THREADS':'TRY IT ON'}</div>
 <div class="wc"><button data-a="prev">◀ A</button><b>${WRCATS[WR.cat][1]}</b><button data-a="next">D ▶</button></div>
 <div class="wd">${WRCATS.map((c,i)=>i===WR.cat?'●':'·').join(' ')}</div>
 <div class="wl">${list}</div><div class="wn">${WR.shop?`$${SAVE.cash} cash`:`${ownedN} of ${WARD.length} items owned`}</div>
 <div class="wx">${desc}</div></div>
 <div class="wtip panel">Drag to turn</div>
 <div class="wh panel">${r&&r.kind==='outfit'?'<button data-a="ren">Rename <span class="kbd">R</span></button><button data-a="del">Delete <span class="kbd">X</span></button>':''}<button data-a="save">Save outfit <span class="kbd">F</span></button><button data-a="act" class="${actDim?'dim':''}">${act} <span class="kbd">Enter</span></button><button data-a="back">Back <span class="kbd">Esc</span></button></div>`;
 if(WR.naming>=0){const inp=$('wrname');if(inp){inp.focus();inp.select();inp.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter'||ev.key==='Escape'){if(ev.key==='Enter'&&inp.value.trim())wrOutfits()[WR.naming].name=inp.value.trim().slice(0,28);WR.naming=-1;persist();wrRender();}});}}}
/* drag to turn the goose */
canvas.addEventListener('pointerdown',e=>{if(!WR.on)return;WR.drag={x:e.clientX,yaw:WR.yaw};});
addEventListener('pointermove',e=>{if(!WR.on||!WR.drag)return;WR.yaw=WR.drag.yaw+(e.clientX-WR.drag.x)*.012;});
addEventListener('pointerup',()=>{WR.drag=null;});

/* =====================================================================
   INVENTORY · stash what you're holding, quick popup (I) to eat or
   take things back out. Saved between sessions.
   ===================================================================== */
const INV={open:false,items:[],loaded:false};
function invCap(){return EQ('backpack')?60:40;}
function invMaxMass(){return 5;}
/* the bag has no real size limit, but everything in it has weight: it slows you down, and metal things rattle */
const BAGMETAL=/^(wrench|trophy|toolbox|dumbbell|goldbar|paintcan|toaster|wateringcan|roadsign|chainsaw|soup|rake|megaphone|mic|jewelry|moneybag)$/;
function bagMass(){let m=0;for(const o of INV.items)m+=o.mass||.5;return m;}
function bagMul(){return clamp(1/(1+bagMass()*.09/skillMul('strength')),.45,1);}
function bagRattle(spd){let n=0;for(const o of INV.items)if(BAGMETAL.test(o.kind))n+=o.kind==='jewelry'||o.kind==='moneybag'?.4:1;if(!n||!AC)return;const v=Math.min(.16,.035*Math.sqrt(n))*clamp(spd/3,.5,1.4);
 for(let i=0;i<Math.min(3,Math.ceil(n));i++)sTone(goose.pos,rand(1400,3600),rand(900,2400),rand(.04,.09),Math.random()<.5?'square':'triangle',v*rand(.6,1));sNoise(goose.pos,{len:.05,type:'highpass',f:4000,vol:v*.8,a:.003});}
const BREADMEAL=2;
function breadEat(){if(SAVE.bread<BREADMEAL){toast('<em>No bread.</em>You need '+BREADMEAL+' bread for a meal.','bad');return false;}addBread(-BREADMEAL,'',true);lifeEat({kind:'bread'});goose.eatT=.6;sTone(goose.pos,300,220,.08,'triangle',.08);toast(`<em>Ate some bread.</em>${SAVE.bread} left in your bag.`);invRender();return true;}
function invRec(o){const r={kind:o.kind,name:o.name};for(const k of ['food','cash','paint','deco','product'])if(o[k]!==undefined&&o[k]!==false)r[k]=o[k];return r;}
function invLoad(){if(INV.loaded)return;INV.loaded=true;for(const r of (SAVE.inv||[])){try{const extra=Object.assign({},r);delete extra.kind;delete extra.name;const o=addObj(r.kind,r.name,goose.pos.x,-20,goose.pos.z,'none',extra);o.gone=true;o.stashed=true;o.mesh.visible=false;INV.items.push(o);}catch(e){}}}
function invSave(){SAVE.inv=INV.items.map(invRec);persist();}
function invStash(){const o=goose.holding;if(!o)return false;if(G.prison){toast('<em>Not here.</em>','bad');return false;}
 if(INV.items.length>=invCap()){toast(`<em>Bag full.</em>${invCap()} of ${invCap()}.`,'bad');return false;}
 if((o.mass||1)>invMaxMass()){toast(`<em>Too heavy.</em>The ${o.name.toLowerCase()} won’t go in your bag.`,'bad');return false;}
 goose.holding=null;o.heldBy=null;o.worn=false;o.gone=true;o.stashed=true;o.respawn=undefined;o.mesh.visible=false;INV.items.push(o);invSave();sTone(null,520,380,.08,'triangle',.07);if(!INV.open)toast(`<em>Put away.</em>${esc(o.name)}. Bag: ${bagMass().toFixed(1)} kg${bagMul()<.97?`, ${Math.round((1-bagMul())*100)}% slower`:''}. Press <span class="kbd">I</span> to open it.`);invRender();return true;}
function invTake(i,thenEat){const o=INV.items[i];if(!o)return;if(DRV.car){toast('<em>Not while driving.</em>','bad');return;}if(goose.holding&&!invStash())return;i=INV.items.indexOf(o);INV.items.splice(i,1);
 o.gone=false;o.stashed=false;o.mesh.visible=true;o.pos.copy(goose.pos);o.heldBy=goose;o.rest=false;o.worn=false;goose.holding=o;if(o.qid)sqGrab(o);sPop();invSave();if(thenEat)eat();invRender();}
function invToggle(){if(!INV.open&&!G.started)return false;INV.open=!INV.open;if(INV.open)unlockPointer();invRender();return true;}
function invKey(code){if(code==='KeyI'){if(!INV.open&&goose.holding&&!DRV.car&&!G.prison){INV.open=true;unlockPointer();invStash();invRender();return true;}return invToggle();}if(!INV.open)return false;
 if(code==='Escape'){INV.open=false;invRender();return true;}
 if(G.prison){if(code==='KeyR'){breadEat();return true;}return false;}
 if(code==='KeyE'){if(goose.holding)invStash();return true;}
 if(code==='KeyR'){breadEat();return true;}
 const m=code.match(/^Digit([1-9])$/);if(m){invTake(+m[1]-1);return true;}
 if(code==='Digit0'){invTake(9);return true;}
 return false;}
const INVCSS=`#invui{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:65;width:min(620px,92vw);padding:12px 14px 14px;display:none;font-family:Inter,system-ui,sans-serif;color:#eef1ee}
#invui .ih{display:flex;align-items:baseline;gap:10px;margin-bottom:9px}
#invui .ih b{font:400 22px Anton,Impact,sans-serif;letter-spacing:.02em}
#invui .ih span{font:700 11px Inter,sans-serif;letter-spacing:.08em;color:var(--bill2)}
#invui .ih .x{margin-left:auto;font:600 11px Inter,sans-serif;color:#9aa39c;letter-spacing:0}
#invui .ig{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;max-height:46vh;overflow-y:auto}
#invui .is{position:relative;min-height:58px;border:1px solid var(--line);border-radius:9px;background:rgba(255,255,255,.05);padding:7px 8px 6px;font:700 12.5px Inter,sans-serif;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between}
#invui .is:hover{border-color:var(--bill);background:rgba(255,255,255,.1)}
#invui .is.empty{cursor:default;color:#5f6862;font-weight:500;border-style:dashed}
#invui .is .n{position:absolute;right:6px;top:5px;font:800 10px Inter,sans-serif;color:#8a938c}
#invui .is .t{font:600 10.5px Inter,sans-serif;color:#9aa39c}
#invui .is .a{display:flex;gap:5px;margin-top:4px}
#invui .is button{background:rgba(0,0,0,.35);border:1px solid var(--line);border-radius:6px;color:#eef1ee;font:700 10.5px Inter,sans-serif;padding:2px 7px;cursor:pointer}
#invui .is button:hover{border-color:var(--bill)}
#invui .ip{margin-bottom:9px;display:flex;align-items:center;gap:8px;font:600 12.5px Inter,sans-serif;color:#dfe3e0}
#invui .ip button{background:rgba(255,255,255,.08);border:1px solid var(--bill);border-radius:8px;color:#fff;font:700 12px Inter,sans-serif;padding:4px 10px;cursor:pointer}`;
function invTag(o){if(o.kind==='wallet')return 'Wallet';if(o.kind==='moneybag')return 'Cash'+(o.cash?` · $${o.cash}`:'');if(o.food)return 'Food';if(o.deco)return 'Decoration';if(o.product)return 'Merchandise';return 'Item';}
function invRender(){let e=document.getElementById('invui');if(!e){const st=document.createElement('style');st.textContent=INVCSS;document.head.appendChild(st);e=document.createElement('div');e.id='invui';e.className='panel';document.body.appendChild(e);
  e.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.i;if(a==='take')invTake(i);if(a==='eat')invTake(i,true);if(a==='stash')invStash();if(a==='bread')breadEat();if(a==='close'){INV.open=false;invRender();}});}
 if(!INV.open){e.style.display='none';return;}e.style.display='block';if(G.prison){jailBagRender(e);return;}const cap=invCap();const h=goose.holding;
 const slots=[`<div class="is" style="border-color:#c98a3a"><span class="n">R</span><div>Bread · ${SAVE.bread}</div><div><div class="t">Emergency food · ${BREADMEAL} per meal</div><div class="a"><button data-a="bread">Eat</button></div></div></div>`];for(let i=0;i<Math.max(INV.items.length+1,7);i++){const o=INV.items[i];slots.push(o?`<div class="is" data-a="take" data-i="${i}"><span class="n">${i<9?i+1:i===9?0:''}</span><div>${esc(o.name)}</div><div><div class="t">${esc(invTag(o))}</div><div class="a"><button data-a="take" data-i="${i}">Hold</button>${o.food?`<button data-a="eat" data-i="${i}">Eat</button>`:''}</div></div></div>`:`<div class="is empty">Empty</div>`);}
 e.innerHTML=`<div class="ih"><b>Bag</b><span>${INV.items.length} ITEMS · ${bagMass().toFixed(1)} KG${bagMul()<.97?` · ${Math.round((1-bagMul())*100)}% SLOWER`:''}</span><span class="x"><span class="kbd">1</span>–<span class="kbd">${Math.min(cap,9)}</span> hold · <span class="kbd">I</span> close</span></div>${h?`<div class="ip">In your beak: <b>${esc(h.name)}</b><button data-a="stash">Put it away <span class="kbd">E</span></button></div>`:''}<div class="ig">${slots.join('')}</div>`;}
/* in jail you get a jail bag: only what you got inside. Your town bag and clothes wait at intake, and the jail bag is gone when you leave. */
const JAILITEM={spoon:'Dig behind the poster in your cell. Click the wall.',cutters:'Cut the soft spot in the east yard fence.',snack:'The Trash Pandas accept these.',phone:'Call your friends from town (talk to anyone and pick it).'};
function jailBagRender(e){const P=G.prison,its=Object.entries(P.inv).filter(([k,n])=>n>0&&JAILITEM[k]);
 const slots=[`<div class="is" style="border-color:#c98a3a"><span class="n">R</span><div>Bread · ${SAVE.bread}</div><div><div class="t">Money in here too · ${BREADMEAL} per meal</div><div class="a"><button data-a="bread">Eat</button></div></div></div>`];
 for(const [k,n] of its){const nm=(PRSHOP.find(x=>x[0]===k)||[k,k])[1];slots.push(`<div class="is"><span class="n"></span><div>${esc(nm)}${n>1?' ×'+n:''}</div><div><div class="t">${esc(JAILITEM[k])}</div></div></div>`);}
 if(!its.length)slots.push(`<div class="is"><span class="n"></span><div style="opacity:.6">Empty</div><div><div class="t">Weasel can get you things.</div></div></div>`);
 e.innerHTML=`<div class="ih"><b>Jail bag</b><span>YOUR TOWN STUFF IS AT INTAKE</span><span class="x"><span class="kbd">I</span> close</span></div><div class="ig">${slots.join('')}</div>`;}
function invUpdate(){if(!G.started)return;invLoad();if(INV.open&&WR.on){INV.open=false;invRender();}if(INV.open){const sig=(goose.holding?goose.holding.name:'')+'|'+INV.items.length+'|'+invCap()+'|'+SAVE.bread+'|'+(G.prison?JSON.stringify(G.prison.inv):'');if(sig!==INV.sig){INV.sig=sig;invRender();}}}


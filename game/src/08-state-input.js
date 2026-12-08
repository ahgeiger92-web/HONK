/* ---------- game state ---------- */
const MAXM=230;const LEVELS=[[0,'Unknown Goose'],[12,'Local Pest'],[30,'Public Nuisance'],[50,'Community Problem'],[72,'Town-Wide Menace'],[92,'Public Enemy No. 1'],[125,'Wanted Fugitive'],[160,'Federal Case'],[195,'National Emergency']];
const LVPOST_EXTRA=[['Westhaven PD','We are now actively pursuing a goose. This is not a drill. We do not have a drill for this.'],['U.S. Fish & Wildlife Service','The Federal Waterfowl Task Force has been deployed to Westhaven.'],['Channel 5 News','BREAKING: Westhaven declares a state of emergency over a single goose.']];
const LVPOST=[null,['Ed P.','Weird goose by the pond today. Kind of aggressive? Anyway.'],['Deb (Westhaven Market)','PSA: there is a goose in Westhaven. Management says "it\'s fine." It is not fine.'],['Linda McGillicuddy (HOA)','Please do NOT feed the goose. Please do not make eye contact with the goose. Binder to follow.'],['Gary Pritchard','Can the town do literally ANYTHING about the goose. Sighting log attached (47 pages).'],['Westhaven Animal Control','We are aware of the goose. — Chad']];
const G={followers:1842,day:1,started:false,paused:false,tab:false,time:7.5,menace:0,level:0,maxLevel:0,lastChaos:-99,t:0,videos:0,honks:[],rapidCD:0,lvPosted:[]};
const MISSIONS=[
 {id:'sandwich',name:'The Great Sandwich Heist',desc:"Steal Ed's sandwich from the park bench and get it back to your nest by the pond.",reward:'bowtie'},
 {id:'honk',name:'Honk If You Love Chaos',desc:'Honk at 5 different people within 2 minutes. They have to be close enough to take it personally.',reward:'cowboy'},
 {id:'home',name:'Home Invasion',desc:"Carry 3 of Marlene's garden decorations to your nest. She will want them back.",reward:'shades'},
 {id:'grocery',name:'The Grocery Incident',desc:'Walk out of Westhaven Market carrying 4 different products, one trip at a time.',reward:'backpack'},
 {id:'traffic',name:'Traffic Control',desc:'Stand in the road until 4 cars are stopped at the same time.',reward:'hardhat'},
 {id:'dog',name:'The Dog Problem',desc:"Provoke Biscuit into chasing you, then stay ahead of her for 10 seconds (or lose her in the pond).",reward:'bandana'},
 {id:'hat',name:'Hat Trick',desc:"Jump and snatch Gary's cap off his head, then bring it to your nest.",reward:'cap'},
 {id:'legend',name:'The Legend of Westhaven',desc:'Reach Public Enemy No. 1, then cool off to Local Pest without Animal Control catching you.',reward:'chain'},
 {id:'pressure',name:'Pressure Drop',desc:'Peck the tires of parked or stopped cars. Pop 4 tires.',reward:'sneakers'},
 {id:'timber',name:'Timber!',desc:"Steal Dennis's chainsaw from the Kowalski Hardware yard east of the office, then cut down 3 trees.",reward:'jetpack'},
 {id:'alarm',name:'Car Alarm Symphony',desc:'Drop a tree on a car. Or stand on one.',reward:'crown'},
 {id:'megaphone',name:'Public Address',desc:"Steal Linda's megaphone from the HOA table in the park. Honk through it at 6 people at once.",reward:'viking'},
 {id:'slip',name:'Slip ’n’ Slide',desc:'Make 3 different people slip on bananas or peels. Bananas are at the market stand. Eat one for a peel.',reward:'ninja'},
 {id:'geyser',name:'Hydrant Party',desc:"Use Dennis's wrench to open a fire hydrant and soak 3 people.",reward:'goggles'},
 {id:'paint',name:'Paint the Town',desc:'Knock over a paint can at the hardware yard, step in it, and leave 40 painted footprints.',reward:'boots'},
 {id:'mail',name:'Return to Sender',desc:"Steal Rosa's mailbag and bring it to your nest.",reward:'mustache'},
 {id:'gang',name:"The Gang's All Here",desc:'Find Sheldon the turtle (pond), Rocco the raccoon (behind the market) and Duncan the duck (in the pond). Press T to hang out with all three at once.',reward:'cape'},
 {id:'order',name:'Point of Order',desc:'The HOA meets in the park at noon. Honk, hiss, peck or spread your wings near the table 3 times, or steal Linda’s binder, to shut it down.',reward:'lanyard'},
 {id:'duet',name:'Duet',desc:"T-Bone sings at Murphy's Tavern at 10 AM and 6 PM. Get on stage and honk 3 times during his set.",reward:'mullet'},
 {id:'rails',name:'Off the Rails',desc:"Derail Earl's toy train in the Whitakers' front yard.",reward:'overalls'},
 {id:'conductor',name:"Conductor's Orders",desc:"Snatch Earl's conductor hat (jump) and bring it to your nest.",reward:'conductor'},
 {id:'grid',name:'Off the Grid',desc:"Break 4 of Kevin's security cameras. Jump and peck them.",reward:'hoodie'},
 {id:'burrito',name:'Ghost Goose',desc:"Steal Gary's breakfast burrito from his porch and get it to your nest without Gary or a camera seeing you carry it.",reward:'binoculars'},
 {id:'bell',name:'Holy Honk',desc:"Ring the bell at St. Brendan's 3 times. Peck the rope by the door.",reward:'halo'},
 {id:'line',name:'The Line',desc:'Steal the communion bread from the table outside St. Brendan’s and get it to your nest.',reward:'collar'},
 {id:'viral',name:'Brand Ambassador',desc:'Let Britt film your crimes until she hits 10,000 followers.',reward:'heartglasses'},
 {id:'airmail',name:'Air Mail',desc:'Throw things at people. Bean 3 different residents. (X throws whatever you are holding.)',reward:'sweatband'},
 {id:'fetch',name:'Good Girl',desc:'Throw a frisbee or a ball near Biscuit. Let her bring it back to you 3 times.',reward:'dogtag'},
 {id:'gtg',name:'Grand Theft Goose',desc:'When Animal Control shows up, steal Chad’s truck (V next to it).',reward:'aviators'},
 {id:'joyride',name:'Joyride',desc:'Steal 3 different vehicles. Parked cars, stopped traffic, the school bus: all fair game. Press V next to one.',reward:'leatherjacket'},
 {id:'fivealarm',name:'Five-Alarm Goose',desc:'Have 3 fires burning at once. Tiki torches at Murphy’s Tavern, knocked-over grills, or a wrecked car will do it.',reward:'firehelmet'},
 {id:'codethree',name:'Code Three',desc:'Steal a police car, an ambulance or a fire truck while its crew is busy.',reward:'sirenhat'},
 {id:'mostwanted',name:'Most Wanted',desc:'Reach menace level 8: National Emergency.',reward:'trenchcoat'},
 {id:'shawshank',name:'The Goose-shank Redemption',desc:'Break out of County Animal Detention: the tunnel, the fence and drain, or the laundry truck.',reward:'jumpsuit'},
 {id:'timeserved',name:'Time Served',desc:'Serve your full sentence at County Animal Detention.',reward:'inmatetag'},
 {id:'ganged',name:'Jumped In',desc:'Do a favor for one of the four prison gangs and join up.',reward:'gangband'},
 {id:'standup',name:'Stand Up Guy',desc:'Don’t let Tank take your bread. Honk in his face.',reward:'tattoo'},
 {id:'mistaken',name:'Mistaken Identity',desc:'Bring Duncan along when Animal Control comes for you, and let them grab the wrong bird.',reward:'tophat'},
];
const WARD=[
 {id:'cowboy',name:'Tiny cowboy hat',slot:'head',fx:'Sprint 10% faster.'},
 {id:'hardhat',name:'Construction hard hat',slot:'head',fx:'Cars and falling trees can’t knock you around.'},
 {id:'cap',name:'Baseball cap',slot:'head',fx:'Sprinting uses 25% less stamina.'},
 {id:'viking',name:'Viking helmet',slot:'head',fx:'Honks reach 50% farther.'},
 {id:'propeller',name:'Propeller beanie',slot:'head',fx:'Hold Space in the air to float down slowly.'},
 {id:'chef',name:"Chef's hat",slot:'head',fx:'Eating food gives you a 10-second speed boost.'},
 {id:'headphones',name:'Headphones',slot:'head',fx:'Stamina recovers twice as fast.'},
 {id:'tophat',name:'Top hat',slot:'head',fx:'Half the time, people film you instead of chasing you.'},
 {id:'crown',name:'Royal crown',slot:'head',fx:'Menace builds 30% faster.'},
 {id:'shades',name:'Sunglasses',slot:'eyes',fx:'Menace cools off 50% faster.'},
 {id:'ninja',name:'Ninja mask',slot:'eyes',fx:'Crouch and hold still to turn invisible.'},
 {id:'monocle',name:'Monocle',slot:'eyes',fx:'Your beak reaches 50% farther.'},
 {id:'mustache',name:'Fake mustache',slot:'eyes',fx:'Nobody recognizes you. Animal Control loses you faster.'},
 {id:'goggles',name:'Swim goggles',slot:'eyes',fx:'Swim 60% faster.'},
 {id:'bowtie',name:'Bow tie',slot:'neck',fx:'Security assumes you’re a customer.'},
 {id:'bandana',name:'Red bandana',slot:'neck',fx:'Biscuit thinks you’re friends now.'},
 {id:'chain',name:'Golden necklace',slot:'neck',fx:'Menace builds 25% faster.'},
 {id:'scarf',name:"Workman's scarf",slot:'neck',fx:'Tools work twice as fast.'},
 {id:'backpack',name:'Tiny backpack',slot:'back',fx:'Carry heavy things: toolboxes, dumbbells, watermelons.'},
 {id:'cape',name:'Superhero cape',slot:'back',fx:'Jump much higher. Hold Space to glide.'},
 {id:'jetpack',name:'Jetpack',slot:'back',fx:'Hold Space in the air to fly for 3 seconds. Refuels when you land.'},
 {id:'sneakers',name:'Tiny sneakers',slot:'feet',fx:'Walk and run 25% faster.'},
 {id:'skates',name:'Roller skates',slot:'feet',fx:'60% faster, but you turn wide.'},
 {id:'boots',name:'Rain boots',slot:'feet',fx:'Paint stays on your feet 3× longer.'},
 {id:'vest',name:'Hi-vis vest',slot:'body',fx:'Cars stop for you from farther away. Dennis thinks you work here.'},
 {id:'hawaiian',name:'Hawaiian shirt',slot:'body',fx:'People get annoyed 40% slower.'},
 {id:'mullet',name:"T-Bone's mullet",slot:'head',fx:'When you honk, people stop and stare instead of chasing you.'},
 {id:'conductor',name:'Conductor hat',slot:'head',fx:'Honking makes nearby cars stop for 5 seconds.'},
 {id:'halo',name:'Halo',slot:'head',fx:'Menace cools 25% faster.'},
 {id:'heartglasses',name:'Heart sunglasses',slot:'eyes',fx:"Britt's videos earn double followers (and double menace)."},
 {id:'lanyard',name:'Municipal lanyard',slot:'neck',fx:'Security cameras think you are staff and ignore you.'},
 {id:'collar',name:'Clerical collar',slot:'neck',fx:'People feel bad chasing you. They give up twice as fast.'},
 {id:'binoculars',name:'Tiny binoculars',slot:'neck',fx:'Your minimap zooms out to show the whole town.'},
 {id:'hoodie',name:'Hacker hoodie',slot:'body',fx:'Sneak (C) as fast as you walk.'},
 {id:'overalls',name:'Denim overalls',slot:'body',fx:'You bump into things twice as hard.'},
 {id:'aviators',name:'Aviator sunglasses',slot:'eyes',fx:'Animal Control runs 20% slower.'},
 {id:'leatherjacket',name:'Leather jacket',slot:'body',fx:'Stolen vehicles go 30% faster.'},
 {id:'snorkel',name:'Snorkel',slot:'eyes',fx:'Swim 30% faster.'},
 {id:'robbermask',name:'Robber mask',slot:'eyes',fx:'Security cameras can’t identify you during robberies.'},
 {id:'pocketsquare',name:'Pocket square',slot:'neck',fx:'Shopkeepers think you’re rich. 15% off everything.'},
 {id:'visor',name:'Visor',slot:'head',fx:'Loaves of bread you find are worth double.'},
 {id:'bikehelmet',name:'Bike helmet',slot:'head',fx:'No more wipeouts on two wheels.'},
 {id:'drivegloves',name:'Driving gloves',slot:'feet',fx:'Better grip, and drifts pay double.'},
 {id:'fannypack',name:'Fanny pack',slot:'body',fx:'Chaos pays 50% more bread.'},
 {id:'rainboots',name:'Rain boots',slot:'feet',fx:'Fire can’t push you around.'},
 {id:'tuxedo',name:'Tuxedo',slot:'body',fx:'Vic at the pawn shop pays 30% more.'},
 {id:'jumpsuit',name:'Orange jumpsuit',slot:'body',fx:'You build menace 20% faster.'},
 {id:'inmatetag',name:'Inmate ID tag',slot:'neck',fx:'Police and agents lose track of you 30% faster.'},
 {id:'gangband',name:'Gang colors',slot:'neck',fx:'Your hiss reaches twice as far.'},
 {id:'tattoo',name:'Wing tattoo',slot:'back',fx:'It says MOM. Your honks reach 25% farther.'},
 {id:'firehelmet',name:'Firefighter helmet',slot:'head',fx:'Fire can’t push you around.'},
 {id:'sirenhat',name:'Siren hat',slot:'head',fx:'A tiny flashing siren. Traffic pulls over for you from far away.'},
 {id:'trenchcoat',name:'Trench coat',slot:'body',fx:'Police and federal agents lose track of you 30% faster.'},
 {id:'sweatband',name:'Sweatband',slot:'head',fx:'Throw everything twice as far.'},
 {id:'dogtag',name:'Dog tag',slot:'neck',fx:'Biscuit never chases you, and she fetches anything you throw.'}];
const SLOTS=[['head','Head'],['eyes','Face'],['neck','Neck'],['back','Back'],['feet','Feet'],['body','Body']];
const FOUND=[['skates',169,0,94,'At the hardware yard'],['propeller',25,0,48,'On the market roof. You will need to fly.'],['chef',28.4,0,50,'Somewhere inside the market'],['headphones',-58,0,-22,'In the woods west of town'],['monocle',-6,wY(-6,2)-.15,2,'Floating in the pond'],['scarf',-30,0,46.2,'In a backyard on the south side'],['vest',57,0,22.6,'Washed up on the riverbank'],['hawaiian',34.5,0,36,'On the roof of a parked car']];
const EQ=id=>!!SAVE.equip[id]&&!(SAVE.dirt&&SAVE.dirt[id]>=100&&id!=='jumpsuit');
function unlockedW(id){const m=MISSIONS.find(m=>m.reward===id);return (m&&SAVE.done.includes(m.id))||SAVE.found.includes(id);}
const FEATHER_OPTS=[['white','Embden white',0],['grey','Greylag grey',3],['toulouse','Toulouse slate',6],['black','Dyed black',10],['pink','Flamingo pink',999,'Plume & Ink'],['teal','Mermaid teal',999,'Plume & Ink'],['gold','Gold leaf',999,'Plume & Ink']];
function fOwn(f){return (SAVE.done||[]).length>=f[2]||((SAVE.shops&&SAVE.shops.dyes)||[]).includes(f[0]);}
const HONK_OPTS=[['classic','Classic honk',0],['foghorn','Foghorn',2],['squeak','Squeaky',5],['kazoo','Kazoo',8]];
const P={fires:0,stolenCars:0,beaned:new Set(),fetches:0,disrupt:0,duet:0,cams:new Set(),bells:0,burritoSeen:false,honkSet:new Set(),honkT:0,home:new Set(),groc:new Set(),dogT:0,dogOn:false,legendArmed:false,traffic:0,tires:0,trees:0,megaBest:0,slipped:new Set(),soaked:new Set(),prints:0,gang:0};
function complete(id){if(SAVE.done.includes(id))return;SAVE.done.push(id);const m=MISSIONS.find(x=>x.id===id);const w=WARD.find(x=>x.id===m.reward);
 for(const x of WARD)if(x.slot===w.slot)delete SAVE.equip[x.id];SAVE.equip[w.id]=true;persist();applyLook();
 banner('MISSION COMPLETE',m.name,'Unlocked and equipped: '+w.name+'. Change it in Tab › Wardrobe.');sFanfare();
 const n=SAVE.done.length;for(const o of [...FEATHER_OPTS,...HONK_OPTS])if(o[2]===n&&n>0)setTimeout(()=>toast(`<em>Unlocked</em>${esc(o[1])} (Wardrobe)`),1500);renderObj();}
/* witnesses: menace only really climbs when somebody sees it. A witness is an awake person nearby who is facing the
   spot (or close enough to hear it) with no building in the way, a driver passing by, police, or a security camera. */
function losClear(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/1.5);for(let i=1;i<n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;for(const c of CL){if(c.h<1.6||c.noStand&&c.h>50)continue;if(x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1)return false;}}return true;}
function witnesses(pos){if(INSIDE)return 2;const p=pos||goose.pos;let n=0;
 for(const m of NPCS){if(m.active===false||m.distractT>0||m.role==='animal'||m.state==='hurt'||m.rag||m.sleep||m.h&&m.h.g.visible===false)continue;const dx=p.x-m.pos.x,dz=p.z-m.pos.z,d=Math.hypot(dx,dz);if(d>24)continue;
  const facing=Math.cos(angD(m.rot,Math.atan2(dx,dz)));if(d>6&&facing<.1)continue;if(d>3&&!losClear(m.pos.x,m.pos.z,p.x,p.z))continue;n++;if(n>=3)return n;}
 for(const c of cars){if(c.stolen||c.v<1||c.g.visible===false)continue;if(Math.hypot(p.x-c.pos.x,p.z-c.pos.z)<16){n++;if(n>=3)return n;}}
 for(const r of RESP){if(r.car&&r.car.g.visible&&Math.hypot(p.x-r.car.pos.x,p.z-r.car.pos.z)<35)return 3;}
 if(typeof CAMS!=='undefined')for(const c of CAMS){if(c.g&&Math.hypot(p.x-c.g.position.x,p.z-c.g.position.z)<14){n++;break;}}
 return n;}
const WITNESSK=[.12,.55,.8,1];
function chaos(pts,text,pos){if(G.prison)return;G.breadAcc=(G.breadAcc||0)+pts*.22*(EQ('fannypack')?1.5:1)*(moodVal()>70?1.25:1);qev('chaos',{pts,pos});pts*=(EQ('jumpsuit')?1.2:1)*(EQ('chain')?1.25:1)*(EQ('crown')?1.3:1);const wit=witnesses(pos);pts*=.6*WITNESSK[Math.min(3,wit)];G.lastWit=wit;G.menace=clamp(G.menace+pts,0,MAXM);detChaos(pts,text,pos,wit);
 if(text&&pos&&G.started&&BARBARA.active!==false&&BARBARA.state!=='slip'&&dist(BARBARA.pos,pos)<18&&G.t>(G.citeCD||0)){G.citeCD=G.t+14;G.cites=(G.cites||0)+1;sayText(BARBARA,`That's citation number ${G.cites}!`,true);setTimeout(()=>toast(`<em>HOA</em>Linda issued citation #${G.cites} to "the goose": ${esc(text)}`,'bad'),400);if(G.cites===3)post('Linda McGillicuddy (HOA)','Reminder that geese are NOT permitted under section 4.2 of the bylaws.');}
 if(pos&&G.level>=3&&DAN.state==='route'&&dist(DAN.pos,pos)<16){startChase(DAN,'shoo');sayText(DAN,'Sir! Stop right there!',true);}G.lastChaos=G.t;if(text)toast(`<em>+${Math.max(0,Math.round(pts*10)/10)}</em>${esc(text)}${wit?'':' · nobody saw'}`);
 if(pos&&TYLER.state==='route'&&TYLER.active!==false&&dist(TYLER.pos,pos)<18&&Math.random()<.7)startFilm(TYLER);
 if(pos&&FRANK.active!==false&&dist(FRANK.pos,pos)<22&&G.t>(G.frankCD||0)){G.frankCD=G.t+25;sayText(FRANK,pick(FRANKSEE),true);}
 if(pos&&GARY.active!==false&&!goose.hidden&&dist(GARY.pos,pos)<20)garyLog(true);}
function levelOf(m){let l=0;for(let i=0;i<LEVELS.length;i++)if(m>=LEVELS[i][0])l=i;return l;}

/* ---------- input ---------- */
const keys={};let locked=false,drag=null,qDown=-1,longDone=false;
/* ---------- rebindable keys ----------
   The game's code keeps using its default key names as action names (KeyQ = honk…). A capture-phase listener turns the
   physical key the player bound into that action name and re-dispatches the event, so every handler works unchanged.
   Number keys 1–9 (dialog choices), Esc and the arrow keys are fixed. */
const KEYACT=[['KeyW','Waddle forward'],['KeyS','Waddle back'],['KeyA','Turn left'],['KeyD','Turn right'],['ShiftLeft','Sprint'],['Space','Flap · handbrake'],
 ['KeyE','Grab / drop'],['KeyQ','Honk'],['KeyF','Hiss'],['KeyX','Throw'],['KeyH','Aim (hold)'],['KeyG','Spread wings / glide'],['KeyT','Talk'],['KeyV','Steal / leave a vehicle'],
 ['KeyC','Crouch / sneak'],['KeyR','Eat'],['KeyZ','Sit / sleep'],['KeyP','Phone'],['KeyI','Bag'],['KeyN','Car radio'],['KeyB','Build mode'],['KeyO','Dressing room'],
 ['KeyM','Big map'],['KeyL','Headlights (driving)'],['KeyK','Clear waypoint'],['Tab','Missions & tabs'],['Equal','Speed up time'],['Minus','Slow down time']];
const KEYDEF={};for(const [c] of KEYACT)KEYDEF[c]=c;
let KEYB=Object.assign({},KEYDEF);try{const s=JSON.parse(localStorage.getItem('honk-keys')||'{}');for(const a in s)if(KEYDEF[a])KEYB[a]=s[a];}catch(e){}
let KEYREV={};function keyRev(){KEYREV={};for(const a in KEYB)KEYREV[KEYB[a]]=a;}keyRev();
const KEYFIXED=/^(Digit[1-9]|Escape|Arrow(Up|Down|Left|Right))$/;
function keyName(c){if(!c)return '—';if(c.startsWith('Mouse'))return {Mouse1:'Middle mouse',Mouse3:'Mouse back',Mouse4:'Mouse forward',Mouse5:'Mouse 6',Mouse6:'Mouse 7'}[c]||c;if(c.startsWith('Key'))return c.slice(3);if(c.startsWith('Digit'))return c.slice(5);if(c.startsWith('Numpad'))return 'Num '+c.slice(6);
 return {Space:'Space',ShiftLeft:'Shift',ShiftRight:'R-Shift',ControlLeft:'Ctrl',ControlRight:'R-Ctrl',AltLeft:'Alt',AltRight:'R-Alt',Tab:'Tab',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',
  Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',Enter:'Enter',Backspace:'Bksp',CapsLock:'Caps'}[c]||c;}
function keyLogical(c){if(KEYREV[c])return KEYREV[c];if(c==='ShiftRight')return KEYB.ShiftLeft==='ShiftLeft'?'ShiftRight':null;if(c==='Backquote'&&KEYB.KeyM==='KeyM')return c;if(KEYDEF[c])return null;return c;}
const KEYREB={on:null};
function kTrans(e){if(e._honk)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
 if(e.code==='F8'&&S.dev&&!KEYREB.on)return;// Dev Mode's bug report, whatever F8 is bound to
 if(!KEYREB.on&&e.code==='Escape'&&!$('keysp').classList.contains('hidden')){e.stopImmediatePropagation();if(e.type==='keydown')$('keysp').classList.add('hidden');return;}
 if(KEYREB.on){if(e.type==='keydown'){e.preventDefault();e.stopImmediatePropagation();keyAssign(e.code);}else e.stopImmediatePropagation();return;}
 const L=keyLogical(e.code);if(L===e.code)return;e.stopImmediatePropagation();e.preventDefault();if(!L)return;
 const ne=new KeyboardEvent(e.type,{code:L,key:e.key,repeat:e.repeat,bubbles:true,cancelable:true,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey,altKey:e.altKey,metaKey:e.metaKey});ne._honk=true;(t||window).dispatchEvent(ne);}
addEventListener('keydown',kTrans,true);addEventListener('keyup',kTrans,true);
/* extra mouse buttons (middle, back, forward…) can be bound like keys. Left and right stay peck and aim. */
const MBTN=b=>b===1||b>=3;
function mTrans(e){if(!MBTN(e.button))return;const code='Mouse'+e.button;
 /* Dev Mode: the forward button always files a bug report, whatever it is bound to */
 if(e.button===4&&S.dev&&G.started&&!KEYREB.on){e.preventDefault();e.stopImmediatePropagation();if(e.type==='mousedown')devShot();return;}
 if(KEYREB.on){e.preventDefault();e.stopImmediatePropagation();if(e.type==='mousedown')keyAssign(code);return;}
 const L=KEYREV[code];if(e.button>=3||L)e.preventDefault();// don't let back/forward leave the page, or middle-click autoscroll
 if(!L||!G.started)return;e.stopImmediatePropagation();const ne=new KeyboardEvent(e.type==='mousedown'?'keydown':'keyup',{code:L,key:'',bubbles:true,cancelable:true});ne._honk=true;window.dispatchEvent(ne);}
addEventListener('mousedown',mTrans,true);addEventListener('mouseup',mTrans,true);addEventListener('auxclick',e=>{if(e.button>=3||(e.button===1&&KEYREV.Mouse1))e.preventDefault();},true);
function keyAssign(code){const a=KEYREB.on;if(code==='Escape'){KEYREB.on=null;keysUI();return;}
 if(KEYFIXED.test(code)){$('keysmsg').textContent=`${keyName(code)} is reserved (dialog choices, Esc and arrows are fixed). Pick another key.`;return;}
 const other=KEYREV[code];if(other&&other!==a)KEYB[other]=KEYB[a];KEYB[a]=code;KEYREB.on=null;keyRev();
 try{localStorage.setItem('honk-keys',JSON.stringify(KEYB));}catch(e){}$('keysmsg').textContent=other&&other!==a?`Swapped: ${KEYACT.find(x=>x[0]===other)[1]} is now ${keyName(KEYB[other])}.`:'';keysUI();relabelStatic();}
function keysUI(){const el=$('keylist');if(!el)return;el.innerHTML=KEYACT.map(([c,label])=>`<button class="wi${KEYREB.on===c?' on':''}" data-k="${c}"><b>${esc(label)}</b><small><span class="kbd">${KEYREB.on===c?'press a key…':esc(keyName(KEYB[c]))}</span>${KEYB[c]!==c?' &nbsp;(default '+esc(keyName(c))+')':''}</small></button>`).join('');
 el.querySelectorAll('button').forEach(b=>b.onclick=()=>{KEYREB.on=b.dataset.k;$('keysmsg').textContent='Press the new key or an extra mouse button: middle, back or forward (Esc cancels).';keysUI();});}
function keysOpen(){$('keysp').classList.remove('hidden');KEYREB.on=null;$('keysmsg').textContent='';keysUI();}
// key hints in prompts, toasts and the help list follow the bindings
const KEYLBL={};for(const [c] of KEYACT)KEYLBL[keyName(c)]=c;KEYLBL['Click']=null;
function relabelText(t){if(!/[A-Za-z`]/.test(t))return t;return t.split(' / ').map(s=>{const c=KEYLBL[s.trim()];return c&&KEYB[c]!==c?keyName(KEYB[c]):s;}).join(' / ');}
function relabel(html){if(!html||html.indexOf('kbd')<0)return html;let ch=false;for(const a in KEYB)if(KEYB[a]!==a){ch=true;break;}if(!ch)return html;return html.replace(/(<span class="kbd">)([^<]+)(<\/span>)/g,(m,a,t,b)=>a+relabelText(t)+b);}
function relabelStatic(){document.querySelectorAll('.controls .kbd,#hint .kbd').forEach(k=>{if(k.dataset.k===undefined)k.dataset.k=k.textContent;k.textContent=relabelText(k.dataset.k);});}
addEventListener('keydown',e=>{if(['Tab','Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(!G.started)return;if(!e.repeat&&!G.dlg&&(e.code==='Equal'||e.code==='Minus')){if(G.bigMap&&!G.prison)mapZoom(e.code==='Equal'?1.5:1/1.5);else speedStep(e.code==='Equal'?1:-1);return;}if(MAG.on){if(!e.repeat)magKey(e.code);return;}if(sbKey(e.code))return;
 if(e.code==='Tab'){toggleTab();return;}
 if(e.code==='Escape'){if(G.dlg){closeDlg();return;}if(G.tab)toggleTab();else setPause(!G.paused);return;}
 if(G.loading)return;if(G.dlg){if(/^Digit[1-9]$/.test(e.code))dlgPick(+e.code.slice(5));else if(e.code==='KeyT'&&!e.repeat)closeDlg();return;}
 if(G.paused||G.tab||e.repeat)return;keys[e.code]=true;initAudio();
 if(e.code==='KeyM'||e.code==='Backquote'){toggleBigMap();return;}
 if(e.code==='KeyK'){wpClear(true);return;}
 if(e.code==='KeyV'){stealPress();return;}
 if(DRV.car){if(spKey(e.code))return;if(e.code==='KeyQ'){gooseHorn(DRV.car);doHonk(2);}if(e.code==='KeyT')chopTalk();return;}
 const k=e.code;
 if(k==='KeyQ'){qDown=G.t;longDone=false;doHonk(1);}
 if(k==='KeyE')grabDrop();
 if(k==='KeyF')doHiss();
 if(k==='KeyR')eat();
 if(k==='KeyZ')toggleSit();
 if(k==='KeyC')goose.crouch=!goose.crouch;
 if(k==='KeyG')wingsDisplay();
 if(k==='KeyT')friendInteract();
 if(k==='KeyP')phoneUse();
 if(k==='KeyX')throwHeld();
 if(k==='Space')flap();
});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyQ')qDown=-1;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;G.aim=false;});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('contextmenu',e=>{if(G.started&&!G.paused&&!G.tab&&!e.target.closest('button,input,select,textarea,a'))e.preventDefault();});
document.addEventListener('mousedown',e=>{if(!G.started||G.paused||G.tab||DRV.car||G.bigMap||e.target.closest('button,input,select,textarea,a,#mapwrap'))return;if(e.button===2||(e.button===0&&e.ctrlKey)){G.aim=true;G.aimCtrl=e.button===0;}},true);
canvas.addEventListener('mousedown',e=>{if(!G.started||G.paused||G.tab||WR.on||(e.button===0&&e.ctrlKey))return;initAudio();canvas.focus();if(DRV.car&&locked)return;if(fbClick(e))return;
 if(e.button===2){drag={x:e.clientX,y:e.clientY,moved:true,btn:2};return;}
 if(!locked){drag={x:e.clientX,y:e.clientY,moved:false,btn:0};if(!G.lockFailed){try{const r=canvas.requestPointerLock&&canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{G.lockFailed=true;});}catch(err){G.lockFailed=true;}}return;}
 clickAct();});
function clickAct(){if(aimActive()&&goose.holding&&!goose.holding.worn)throwHeld();else peck();}
addEventListener('mouseup',e=>{if(e.button===2||(e.button===0&&G.aimCtrl)){G.aim=false;G.aimCtrl=false;}if(drag&&drag.btn===0&&!drag.moved&&!locked&&G.lockFailed&&G.started&&!G.paused&&!G.tab)clickAct();drag=null;});
document.addEventListener('pointerlockerror',()=>{G.lockFailed=true;$('hint').innerHTML='Drag with the mouse to look around · Click to peck · <span class="kbd">Tab</span> missions · <span class="kbd">Esc</span> pause';});
addEventListener('mousemove',e=>{if(!G.started||G.paused||G.tab)return;let mx=0,my=0;if(locked){mx=e.movementX;my=e.movementY;}else if(drag){mx=e.clientX-drag.x;my=e.clientY-drag.y;if(Math.abs(mx)+Math.abs(my)>2)drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;}else return;
 cam.yaw-=mx*.0026*S.sens;cam.pitch=clamp(cam.pitch+my*.0022*S.sens*(S.inv?-1:1),aimActive()?-.7:-.15,1.2);cam.lastMouse=G.t;});
canvas.addEventListener('wheel',e=>{e.preventDefault();S.dist=clamp(S.dist+Math.sign(e.deltaY)*.6,3,12);syncSettings();},{passive:false});
let wantUnlock=false;
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;$('lock').classList.toggle('hidden',!locked);$('hint').classList.toggle('hidden',locked||G.t>40);if(!locked&&G.started&&!G.paused&&!G.tab&&!wantUnlock)setPause(true);wantUnlock=false;});
function unlockPointer(){if(locked){wantUnlock=true;try{document.exitPointerLock();}catch(e){}}}


/* ---------- the story: Celestine (dialogue bible, pass 3) ----------
   Somebody keeps telling the police where the goose will be. The trail runs Corvus → Deb → a private pond →
   Gwendolyn → Sheldon (the betrayal) → Gerald (the route) → Paulette (the reason) → the drive to Port Regal →
   the gala, where you steal three pieces of evidence past security, put them on the stage and honk into the mic.
   Then credits, then Duncan gets arrested. */
if(!SAVE.story)SAVE.story={s:0};
const STO=SAVE.story;
const STEPS=[null,
 {t:'Somebody Knew',o:'Corvus the crow wants a word. He’s at the junkyard.',at:()=>WILDID.corvus&&WILDID.corvus.pos},
 {t:'Six Heads of Lettuce',o:'Ask Deb at the market about the woman who bought all the lettuce.',at:()=>NPCS.find(n=>n.id==='linda').pos},
 {t:'The Quiet Pond',o:'Deb sent her to the quietest pond in town: past the duck pond, by the hedges. Go and look.',at:()=>({x:-26,z:-12})},
 {t:'The Vault Log',o:'Ask Gwendolyn at the bank who has been asking about the vault.',at:()=>({x:BANK.door.x,z:BANK.door.z})},
 {t:'Sheldon',o:'Talk to Sheldon.',at:()=>SHELDON.pos},
 {t:'The Road to Port Regal',o:'Gerald at the Pawn & Loan knows the way to Port Regal.',at:()=>({x:PAWN.door.x,z:PAWN.door.z})},
 {t:'A Reason to Be There',o:'You can’t go to a gala looking like a goose. See Paulette at Feathers & Threads.',at:()=>({x:THREADS.door.x,z:THREADS.door.z})},
 {t:'Port Regal',o:'Drive east out of town, past the warehouse. Follow the sign to Port Regal. Wear the tuxedo.',at:()=>({x:RGL.x,z:RGL.z})},
 {t:'The Gala',o:'Steal Celestine’s evidence (the ledger, the floor plan, the receipt) and put it on the stage by the microphone. Don’t let security see you carrying it.',at:()=>null},
 {t:'The Microphone',o:'Everything is on the stage. Honk into the microphone.',at:()=>null}];
function stGo(n){STO.s=n;persist();const S=STEPS[n];if(!S)return;toast(`<em>Story: ${esc(S.t)}</em>${esc(S.o)}`);sTone(null,440,660,.25,'triangle',.12);storyWaypoint();}
function storyWaypoint(){const S=STEPS[STO.s];if(!S)return;const p=S.at();if(p&&p.x>-500)wpSet(p.x,p.z,S.t);}
function chainDlg(list,done){let i=0;const nx=()=>{if(i>=list.length){if(done)done();return;}const [w,t,opts]=list[i++];showDlg(w,t,opts||[['Continue',()=>setTimeout(nx,60)]]);};nx();}
function storyRow(){if(!STO.s||STO.s>10)return '';const S=STEPS[STO.s];const ev=STO.s===9?` (${GALA.onStage}/3 on the stage)`:'';return `<div class="mi"><h4>Story · ${esc(S.t)}</h4><p>${esc(S.o)}${ev}</p><div class="rw">Celestine${STO.sched?' · You have her security schedule':''}</div>${S.at()?'<button class="btn" style="margin-top:8px;padding:6px 12px;min-height:0" data-wps="1">Waypoint</button>':''}</div>`;}
// the sign out of town
const RGL={x:168,z:0};
{const bg=new THREE.Group();scene.add(bg);box(.15,2.6,.15,M(0x888888,{metalness:.6}),157,1.3,-5,bg);const t=signTex('PORT REGAL →','#1f5a3a','#ffffff',1024,200,'bold 110px Inter, Arial');const m=mesh(new THREE.PlaneGeometry(3,.6),new THREE.MeshStandardMaterial({map:t}),157,2.5,-4.9,bg,false);
 const t2=signTex('THE ANNUAL GALA · BLACK TIE · NO GEESE','#111111','#f2d27a',1024,140,'bold 54px Georgia, serif');const m2=mesh(new THREE.PlaneGeometry(3,.4),new THREE.MeshStandardMaterial({map:t2}),157,1.9,-4.9,bg,false);
 const r=box(18,.03,6,M(0x3a3c3e,{roughness:.95}),165,.03,0,bg,false);}
// talking: returns true if the story took over the conversation
function storyTalk(id){const s=STO.s;
 if(s===1&&id==='corvus'){chainDlg([['Corvus','Caw. Sit. Or stand. You’re a goose.'],['Corvus','Somebody has been telling the police where you’ll be. Before you get there.'],['Corvus','A woman from Port Regal has been in town. Pearls. Long car. One name: Celestine.'],['Corvus','She bought six heads of lettuce at the market.\nNobody needs six heads of lettuce.\nAsk Deb.']],()=>stGo(2));return true;}
 if(s===2&&id==='linda'){chainDlg([['Deb · Westhaven Market','Oh, her. Six heads of romaine. Cash.\nShe asked where the quietest pond in town was.'],['Deb · Westhaven Market','I told her. Past the duck pond, by the hedges.\nI thought she was a bird-watcher.'],['Deb · Westhaven Market','She signed the receipt. Nobody signs a receipt.\nIt just says “C.” With a little crown.']],()=>{stGo(3);storyProps();});return true;}
 if(s===4&&id==='gwendolyn'){chainDlg([['Gwendolyn · Teller','A woman with pearls. Celestine. One name, like a weather system.'],['Gwendolyn · Teller','She opened a safe deposit box and asked a great many questions about the vault.\nWhen it opens. Who has the combination. Whether geese are allowed in.'],['Gwendolyn · Teller','I said no. You came in anyway.'],['Gwendolyn · Teller','She left this on the counter.\n*An invitation: THE PORT REGAL GALA. Hosted by Celestine. Black tie. Absolutely no waterfowl.*\nShe also asked, very specifically, about a turtle.']],()=>stGo(5));return true;}
 if(id==='turtle'&&s===5){sheldonReveal();return true;}
 if(id==='turtle'&&STO.rej){const o=[['Forgive him after all',()=>setTimeout(()=>chainDlg([['Sheldon','Thank you.'],['Sheldon','I won’t waste the opportunity.']],()=>{STO.rej=0;persist();}),60)]];if(!STO.sched)o.unshift(['Ask for Celestine’s security schedule',()=>setTimeout(()=>chainDlg([['Sheldon','I may have kept a copy.'],['Sheldon','*He slides a folded sheet forward. It smells faintly of lettuce.*\nSecurity stands at the bar every half minute. For eight seconds. Every time.']],()=>{STO.sched=1;persist();toast('<em>Celestine’s security schedule</em>At the gala, you’ll see when security takes its break.');}),60)]);
  showDlg('Sheldon',pick(['I’m very good at waiting.','Unless you need something.','*He does not look up from the pond.*']),o);return true;}
 if(s===6&&id==='gerald'){chainDlg([['Gerald','You want to get into the city?'],['Gerald','You need a vehicle, a clean route, and a reason to be there.'],['Gerald','I can help with two of those.\nThe route: east, past the warehouse. There’s a sign. Vic put it there. Don’t ask.\nThe vehicle: anything with wheels. Not Vic’s.'],['Gerald','You’ll have to invent the reason.\nPaulette next door is good at reasons.']],()=>stGo(7));return true;}
 if(s===7&&id==='paulette'){chainDlg([['Paulette · Feathers & Threads','A gala? In Port Regal?'],['Paulette · Feathers & Threads','Then you cannot go like that.'],['Paulette · Feathers & Threads','Here. A tuxedo. On the house, because it’s for revenge, and revenge should be tailored.'],['Paulette · Feathers & Threads','If anyone asks, you are a swan. That is your reason.\nSwans are always invited.']],()=>{if(!SAVE.found.includes('tuxedo'))SAVE.found.push('tuxedo');const w=WARD.find(x=>x.id==='tuxedo');if(w){for(const x of WARD)if(x.slot===w.slot)delete SAVE.equip[x.id];SAVE.equip.tuxedo=true;}persist();applyLook();toast('<em>Tuxedo</em>You’re wearing it. You are a swan.');stGo(8);});return true;}
 return false;}
function storyProps(){if(OBJS.some(o=>o.story==='chair'))return;const o=addObj('lawnchair','A deck chair sized for a turtle',-26.5,0,-12.5,'none',{story:'chair'});}
function sheldonReveal(){const rocco=SAVE.met.crew_raccoon;
 chainDlg([['Sheldon','I told Celestine.'],['Sheldon','*Pause.*'],['Sheldon','About the vault. About the route. About when you would be there.'],['Sheldon','She paid me in lettuce. And a private pond.'],['Sheldon','It was a very nice pond.'],['Sheldon','I thought you would be angry.'],
  ...(rocco?[['Rocco','He did what?'],['Rocco','For lettuce?'],['Rocco','I have stolen entire televisions for less insulting reasons.'],['Rocco','I’m going to need a minute.']]:[]),
  ['Sheldon','*Pause.*\nAre we still friends?',[['Forgive him',()=>setTimeout(()=>chainDlg([['Sheldon','Thank you.'],['Sheldon','I won’t waste the opportunity.'],['Sheldon','Also, I should mention that Celestine has a security schedule.'],['Sheldon','I may have kept a copy.'],...(rocco?[['Rocco','You’re a better goose than I am a raccoon.'],['Rocco','That’s not a compliment. I’m an excellent raccoon.']]:[])],()=>{STO.sched=1;STO.forgave=1;persist();toast('<em>Celestine’s security schedule</em>At the gala, you’ll see when security takes its break.');stGo(6);}),60)],
   ['Don’t forgive him',()=>setTimeout(()=>chainDlg([['Sheldon','I understand.'],['Sheldon','I’ll leave you alone.'],['Sheldon','*Pause.*'],['Sheldon','Unless you need something.'],['Sheldon','I’m very good at waiting.']],()=>{STO.rej=1;SHELDON.follow=false;persist();stGo(6);}),60)]]]]);}
// the gala ballroom in Port Regal
const GALA=interior('gala',{name:'The Port Regal Gala',kind:'gala',door:{x:-5000,z:-5000},out:{x:162,z:5,h:-Math.PI/2}});
{const I=GALA;buildRoom(I,24,18,0xe8dcc0,0x3a2418);const X=I.X,Z=I.Z,bg=I.bg;
 box(9,.18,3,M(0x5a1820,{roughness:.8}),X(0),.09,Z(-7.4),bg);box(8,3,.08,M(0xf4f4f4,{roughness:.6}),X(0),2.1,Z(-8.85),bg);
 cyl(.03,.03,1.3,M(0x222222,{metalness:.8}),X(0),.85,Z(-6.6),bg,6);sph(.07,M(0x333333,{metalness:.6}),X(0),1.55,Z(-6.6),bg,8,6);I.mic={x:X(0),z:Z(-6.6)};
 for(const [x,z] of [[-7,-3],[-3,1],[4,2],[-6,4],[6,-4],[2,-2]])furn(I,'table',x,z);
 furn(I,'counter',10.6,1,Math.PI/2);furn(I,'counter',-10.6,6,Math.PI/2);
 for(let r=0;r<4;r++)for(let i=0;i<4-r;i++)for(let j=0;j<4-r;j++)cyl(.05,.03,.14,new THREE.MeshStandardMaterial({color:col(0xf2e6b0),transparent:true,opacity:.7,roughness:.1}),X(-3+(i-(3-r)/2)*.13),.92+r*.15,Z(1+(j-(3-r)/2)*.13),bg,6);
 for(const [x,z] of [[-6,-1],[6,-1]]){const ch=sph(.45,new THREE.MeshStandardMaterial({color:col(0xfff2c0),emissive:col(0xffe08a),emissiveIntensity:.9}),X(x),2.7,Z(z),bg,10,8);ch.castShadow=false;}
 const t=signTex('THE PORT REGAL GALA · HOSTED BY CELESTINE','#1a0f1a','#f2d27a',1024,120,'bold 52px Georgia, serif');mesh(new THREE.PlaneGeometry(7,.8),new THREE.MeshStandardMaterial({map:t,emissive:col(0x2a1a0a),emissiveIntensity:.4}),X(0),3.4,Z(-8.8),bg,false);
 bg.traverse(m=>{if(m.isMesh&&m.material&&m.material.isMeshStandardMaterial&&!m.material.map){const c=m.material.clone();c.emissive=c.color.clone();c.emissiveIntensity=Math.max(c.emissiveIntensity||0,.32);m.material=c;}});
 mergeStatic(bg);}
const GH=(look,x,z,rot,name)=>{const h=makeHuman(look);const a={h,pos:V(GALA.X(x),0,GALA.Z(z)),rot:rot||0,name,h2:1.9,sayCD:0,bubbleT:0,spd:0};h.g.position.copy(a.pos);h.g.rotation.y=a.rot;return a;};
const CELESTINE=GH({skin:0xf2d0b5,shirt:0x1a1a2a,pants:0x1a1a2a,hair:0xe8d8b0,bun:true,pearls:true,slim:true,shoeType:'dress',mood:'neutral'},-8,-4.8,.3,'Celestine');
const GLIONEL=GH({skin:0xe0b18f,shirt:0xf4f4f4,jacket:0x2a2a30,tie:0x7a1e2a,pants:0x2a2a30,hair:0x8a8a8a,glasses:0x111111,shoeType:'dress'},5,-5.6,-.4,'Lionel Pemberton, Esq.');
const GDAN=GH({skin:0xc68b59,shirt:0x1c2a4a,pants:0x1c2a4a,cap:0x1c2a4a,badge:true},-10,-6.5,1.2,'Officer Dan');
const GREYES=GH({skin:0xe8b996,shirt:0x1c2a4a,pants:0x1c2a4a,cap:0x1c2a4a,badge:true,pony:true},-10.2,-5,1.4,'Officer Reyes');
const GUESTS=[[-3,2.3,Math.PI],[4,3.3,Math.PI],[-6,5.3,Math.PI],[6,-2.7,Math.PI],[2,-.7,Math.PI],[-7,-1.7,Math.PI]].map(([x,z,r],i)=>GH({skin:pick([0xf2d0b5,0xe0b18f,0xc68b59,0x7a4e33]),shirt:pick([0x1a1a1a,0x5a1820,0x1f3a5a,0xf4f4f4]),pants:0x1a1a1a,hair:pick([0x2a1d14,0xd8d8d8,0x8a5a2a]),pearls:i%2===0,tie:i%2?0x111111:undefined,shoeType:'dress'},x,z,r,'Guest'));
const GUARDS=[{path:[[-9,6.5],[-9,-5],[9,-5],[9,6.5]],bar:[9.2,0]},{path:[[9,-5],[-9,-5],[-9,6.5],[9,6.5]],bar:[9.2,2.4]}].map((g,i)=>Object.assign(GH({skin:i?0x7a4e33:0xe8b996,shirt:0x111111,pants:0x111111,jacket:0x111111,sunglasses:true,ht:1.08},g.path[0][0],g.path[0][1],0,'Security'),{path:g.path,bar:g.bar,wi:1,swims:false}));
const EVID=[['clipboard','Celestine’s ledger (“Turtle: lettuce, weekly”)',-7,.86,-3],['paper','Vault floor plan (annotated, monogrammed)',-10.6,.98,6],['coupon','Receipt: six heads of romaine, signed “C.”',10.6,.98,1.6]];
Object.assign(GALA,{onStage:0,cyc:0,evo:[],caught:0});
function galaReset(){const I=GALA;for(const o of I.evo){o.gone=true;o.mesh.visible=false;if(goose.holding===o){goose.holding=null;}}I.evo=EVID.map(([k,n,x,y,z])=>{const o=loot(I,k,n,x,y,z);o.ev=1;return o;});I.onStage=0;I.cyc=0;
 GUARDS.forEach((g,i)=>{g.pos.set(I.X(g.path[0][0]),0,I.Z(g.path[0][1]));g.wi=1;});}
function galaEnter(){G.time=Math.max(G.time,20.5);if(G.time>23.5)G.time=20.5;galaReset();if(STO.s===8)stGo(9);
 if(!STO.lionelGala){STO.lionelGala=1;persist();setTimeout(()=>chainDlg([['Lionel Pemberton, Esq.','I should explain why I’m here.'],['Lionel Pemberton, Esq.','I was retained by the event organizers.'],['Lionel Pemberton, Esq.','I was not informed that you would be attending.'],['Lionel Pemberton, Esq.','I would appreciate it if you didn’t make this difficult.\n*You honk.*'],['Lionel Pemberton, Esq.','I see that request has been denied.']]),700);}
 else toast('<em>The Port Regal Gala</em>Black tie. Strings. Shrimp. Celestine by the window. Security by everything else.');}
function galaBreak(){return GALA.cyc%30>22;}
function galaUpdate(dt){const I=GALA;if(INSIDE!==I)return;I.cyc+=dt;const brk=galaBreak();
 for(const g of GUARDS){let tx,tz;if(brk){tx=I.X(g.bar[0]);tz=I.Z(g.bar[1]);}else{const p=g.path[g.wi];tx=I.X(p[0]);tz=I.Z(p[1]);if(Math.hypot(tx-g.pos.x,tz-g.pos.z)<.4)g.wi=(g.wi+1)%g.path.length;}
  const arrived=walk(g,tx,tz,brk?2.4:1.5,dt);if(brk&&arrived)g.rot=Math.PI/2;g.h.g.position.copy(g.pos);g.h.g.rotation.y=g.rot;animHuman(g.h,dt,'idle',g.spd||0,G.t);
  const h=goose.holding;if(h&&h.ev&&!brk&&STO.s===9){const dx=goose.pos.x-g.pos.x,dz=goose.pos.z-g.pos.z,d=Math.hypot(dx,dz);if(d<5&&(dx*Math.sin(g.rot)+dz*Math.cos(g.rot))/(d||1)>.35)galaCaught(g);}}
 for(const a of [CELESTINE,GLIONEL,GDAN,GREYES,...GUESTS])animHuman(a.h,dt,'idle',0,G.t);
 if(STO.s===9){let n=0;for(const o of I.evo)if(!o.gone&&!o.heldBy&&Math.hypot(o.pos.x-I.mic.x,o.pos.z-I.mic.z)<2.6)n++;if(n!==I.onStage){I.onStage=n;if(n<3)toast(`<em>On the stage</em>${n}/3. The band keeps playing. Nobody looks at the stage. Nobody ever looks at the stage.`);}if(n>=3)stGo(10);}
 if(STO.s>=9&&G.t>(I.chatT||0)){I.chatT=G.t+9;const a=pick([CELESTINE,...GUESTS,GDAN]);sayText(a,a===CELESTINE?pick(['Who let a swan in?','Don’t touch the shrimp. It’s for donors.','Lovely to see you. I don’t know who you are.']):a===GDAN?pick(['We’re just here for the shrimp.','Reyes. Reyes. The shrimp.']):pick(['Is that a swan?','Lovely tuxedo on the swan.','I heard she owns a bank. And a turtle.','Darling, the canapés.']),true);}}
function galaCaught(g){if(G.t<(GALA.caughtT||0))return;GALA.caughtT=G.t+3;GALA.caught++;sayText(g,'Sir. Madam. Bird.',true);dropHeld(true);puff(goose.pos,6);
 toast('<em>Security</em>They walk you back to the door. Politely. The evidence goes back where it was.','bad');galaReset();goose.pos.set(GALA.spawn.x,0,GALA.spawn.z);goose.h=Math.PI;}
function storyPrompt(){if(INSIDE!==GALA)return null;if(STO.s===10&&Math.hypot(goose.pos.x-GALA.mic.x,goose.pos.z-GALA.mic.z)<2.4)return '<span class="kbd">Q</span> Honk into the microphone';if(STO.s!==9)return null;
 const t=30-GALA.cyc%30;const b=galaBreak();return `Evidence on the stage: ${GALA.onStage}/3`+(STO.sched?` · Security ${b?`at the bar for ${Math.ceil(t)} s`:`on patrol, break in ${Math.ceil(t-8)} s`}`:'');}
function storyHonk(){if(STO.s===10&&INSIDE===GALA&&Math.hypot(goose.pos.x-GALA.mic.x,goose.pos.z-GALA.mic.z)<2.4){STO.s=11;persist();storyFinale();}}
function storyFinale(){const C='Celestine',L='Lionel Pemberton, Esq.',D='Officer Dan',R='Officer Reyes';sayText(CELESTINE,'What was THAT?',true);
 chainDlg([['','*Your honk comes out of every speaker in the ballroom. The strings stop. Two hundred people turn around.*'],['','*Behind the stage, the screen lights up: the floor plan. The ledger. The receipt for six heads of romaine, signed “C.” with a little crown.*'],
  [C,'Who let a swan in?'],[D,'We did. We’re here for the shrimp.'],[R,'We’re still here for the shrimp. But also this.'],
  [C,'That is a vault floor plan. Lots of people have those.'],[D,'It has your name on it.'],[C,'It has my monogram on it. That’s different.'],[R,'The ledger says “Turtle: lettuce, weekly.”'],[C,'I support local wildlife.'],
  [L,'Celestine, I must advise you not to say another word.'],[C,'You’re my lawyer.'],[L,'And that is why I’m advising you not to say another word.'],[C,'You’re supposed to defend me.'],[L,'I am. From yourself.'],
  [D,'Celestine. You’re under arrest for conspiracy, bribery of a turtle, and framing a goose.'],[C,'Bribery of a turtle isn’t a crime.'],[R,'It is now. We checked.'],
  ['','*They lead her out past the champagne tower. She does not look at you. You honk once, quietly, for yourself.*']],()=>storyCredits());}
let CRED=null;
function storyCredits(){const el=document.createElement('div');el.id='credits';el.style.cssText='position:fixed;inset:0;background:#000;color:#f2f2f2;z-index:9999;display:flex;align-items:flex-start;justify-content:center;overflow:hidden;font:16px/1.7 Inter,Arial,sans-serif;text-align:center;cursor:pointer';
 const lines=['<h1 style="font:900 44px Georgia,serif;margin:0 0 6px">HONK</h1><p style="margin:0 0 40px;opacity:.7">A Goose’s Life</p>','<b>THE GOOSE</b><br>The Goose','<b>SHELDON</b><br>Sheldon'+(STO.rej?' (unforgiven, waiting)':' (forgiven)'),'<b>ROCCO</b><br>Rocco, who has a guy','<b>DUNCAN</b><br>Duncan (a duck)','<b>BISCUIT</b><br>Biscuit, a good girl','<b>CELESTINE</b><br>Celestine','<b>LIONEL PEMBERTON, ESQ.</b><br>Lionel Pemberton, Esq.<br><small>(invoice to follow)</small>','<b>THE TOWN OF WESTHAVEN</b><br>Gus · Deb · Dennis · Dottie · Rosa · Father Patrick · Frank · Kevin · Marcus · Sal · Ms. Kowalski · Farmer Joe · Randy · T-Bone · Britt · Timmy · Mia · Brad · Jo · Priya · Nan · Margo · Otis · Dre','<b>THE SHOPS</b><br>Vic · Gerald · Paulette · Gwendolyn · Dr. Featherstone','<b>THE ANIMALS</b><br>Lord Ribbington · Corvus · Gustavo · Doreen · Henrietta · Vincent · Fernando · Cousin Lenny · Admiral Waddles · Lazarus · Count Flapula','<b>SECURITY</b><br>Security','<b>THE SHRIMP</b><br>Gone','<p style="margin-top:60px;opacity:.6">No turtles were bribed in the making of this game.<br>One was.</p>','<p style="margin-top:40px;opacity:.5;font-size:13px">Click to skip</p>'];
 el.innerHTML=`<div style="padding-top:100vh;transition:transform 28s linear;max-width:560px">${lines.map(l=>`<div style="margin:0 0 34px">${l}</div>`).join('')}</div>`;document.body.appendChild(el);closeDlg&&closeDlg();
 requestAnimationFrame(()=>requestAnimationFrame(()=>{el.firstChild.style.transform='translateY(-100%)';}));CRED={el,t:setTimeout(storyCreditsEnd,29000)};el.onclick=storyCreditsEnd;}
function storyCreditsEnd(){if(!CRED)return;clearTimeout(CRED.t);CRED.el.remove();CRED=null;STO.s=12;persist();
 if(INSIDE===GALA){INSIDE=null;G.inside=null;goose.pos.set(DUNCAN.pos.x+2,0,DUNCAN.pos.z+2.5);goose.h=Math.PI;goose.speed=0;cam.yaw=0;}G.time=8.5;
 addCash(500,'Story: Celestine is under arrest');addBread(100,'Story: the town brought bread');banner('THE END','HONK: A Goose’s Life','(Mostly.)');
 setTimeout(()=>{toast('<em>POST-CREDITS</em>The next morning, at the pond.');chainDlg([['Officer Dan','Duncan. You’re under arrest.'],['Duncan','For what?'],['Officer Dan','A series of crimes committed by a goose.'],['Duncan','But I’m a duck.'],['Officer Reyes','We’ve been over this.'],['Duncan','I really think we should check.']],()=>{toast('<em>Duncan was released before lunch.</em>Someone checked. He’s a duck.');STO.s=13;persist();});},1800);}
function storyUpdate(dt){if(!STO.s&&!G.prison&&!INSIDE&&!DRV.car&&((SAVE.convictions||0)>0||G.day>=3)&&G.t>8){stGo(1);}
 if(STO.s===3&&!STO.pondT&&!DRV.car&&Math.hypot(goose.pos.x+26,goose.pos.z+12)<3.5){storyProps();chainDlg([['','*Fresh lettuce. A deck chair sized for a turtle. An envelope addressed to SHELDON, THE POND.*'],['','*Inside, on heavy paper: “Thank you for the schedule. Enjoy the pond. — C.”*\nWhat schedule.']],()=>stGo(4));STO.pondT=1;}
 if(STO.s===8&&DRV.car&&Math.hypot(DRV.car.pos.x-RGL.x,DRV.car.pos.z-RGL.z)<9&&G.t>(STO.toldT||0)){
  if(!EQ('tuxedo')){STO.toldT=G.t+12;toast('<em>Port Regal</em>The road says BLACK TIE. You are wearing feathers. Paulette has the tuxedo.');}
  else if(G.level>=3){STO.toldT=G.t+12;toast('<em>Port Regal</em>You can’t arrive at a gala with the police behind you. Lose them first.');}
  else{STO.toldT=G.t+30;banner('PORT REGAL','The Annual Gala','Black tie. Strings. Shrimp.');enterInterior(GALA,'door');}}
 galaUpdate(dt);}


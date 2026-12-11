/* ---------- fire alarm pull stations (Sal's false alarms) ----------
   Peck a red pull station: the bell rings, a fire truck comes, the crew finds nothing, and Sal says what he thinks. */
const PULLS=[{x:127,z:-36.75,where:'the fire station'},{x:129.6,z:-61.56,y:CH_UP,f:-1,where:'City Hall'}];
{const bg=new THREE.Group();scene.add(bg);for(const P of PULLS){const y=P.y||0,f=P.f||1;box(.34,.46,.1,M(0xc0201e,{roughness:.4}),P.x,y+1.3,P.z,bg);box(.2,.06,.05,M(0xf4f4f4),P.x,y+1.26,P.z+f*.07,bg);
 const t=signTex('FIRE · PULL DOWN','#c0201e','#ffffff',512,96,'900 44px Inter, Arial');mesh(new THREE.PlaneGeometry(.34,.07),new THREE.MeshStandardMaterial({map:t}),P.x,y+1.47,P.z+f*.052,bg,false).rotation.y=f<0?Math.PI:0;}}
function nearPull(){if(INSIDE||DRV.car||G.prison)return null;return PULLS.find(P=>Math.hypot(goose.pos.x-P.x,goose.pos.z-P.z)<1.6)||null;}
function alarmPeck(){const P=nearPull();if(!P)return false;if(G.t<(G.alarmCD||0)){toast('<em>Fire alarm</em>It’s already ringing. Everyone knows.');return true;}G.alarmCD=G.t+45;
 for(let i=0;i<14;i++)setTimeout(()=>{sTone(V(P.x,1.3,P.z),1400,1350,.11,'square',.18);},i*230);chaos(6,'Pulled the fire alarm at '+P.where,goose.pos);
 for(const n of NPCS)if(n.active!==false&&dist(n.pos,goose.pos)<14&&n.state==='route'&&n.id!=='sal'){n.sayCD=0;sayText(n,pick(['Is that the fire alarm?','Again?','I smell nothing.','Is there a fire? There’s no fire.']),true);break;}
 setTimeout(()=>{const r=spawnResp('fire',{x:P.x,z:P.z+3});r.fake={x:P.x,z:P.z+3};},1600);return true;}
function alarmPrompt(){return nearPull()?'<span class="kbd">Click</span> Pull the fire alarm':null;}
// a fire truck answering a pulled alarm: drive there, look around, Sal reacts, then leave
function falseResp(r,c,dt){const A=r.fake;if(!A)return false;
 if(!r.fs){const dd=dist(c.pos,A);if(dd<(r.best||1e9)-.5){r.best=dd;r.bestT=0;}else r.bestT=(r.bestT||0)+dt;if(r.crew[0].inCar&&dd>9&&(c.stuckN||0)<2.5&&!(dd<30&&r.bestT>3)){navAI(c,A.x,A.z,15,dt);return true;}if(r.crew[0].inCar)crewOut(r);r.fs=1;r.ft=0;}
 r.ft+=dt;for(const m of r.crew){const md=dist(m.pos,A);if(md>2)crewWalk(m,A.x,A.z,3,dt);else{m.spd=0;face(m,A.x+Math.sin(G.t)*3,A.z+Math.cos(G.t)*3,dt);}animHuman(m.h,dt,md>2?'walk':'idle',m.spd,G.t);}
 if(!r.salSaid&&(r.ft>4&&r.crew.every(m=>dist(m.pos,A)<3||r.ft>14))){r.salSaid=1;salAlarm(r,A);}if(r.salSaid&&r.ft>(r.saidT||(r.saidT=r.ft+8))){r.fake=null;r.fire=null;}return true;}
function salAlarm(r,A){if(SAVE.alarmDay!==G.day){SAVE.alarmDay=G.day;SAVE.alarmN=0;}const n=++SAVE.alarmN;SAVE.alarmsAll=(SAVE.alarmsAll||0)+1;persist();
 const sal=NPCS.find(x=>x.id==='sal');let who=sal&&sal.active!==false&&dist(sal.pos,A)<35?sal:r.crew[0];if(who!==sal)who.name='Sal';
 const ORD=['','first','second','third','fourth','fifth'];const nth=n<=5?`That’s the ${ORD[n]} false alarm this week.`:`That’s false alarm number ${n} this week. I’ve started a chart.`;
 const hist=SAVE.alarmsAll<=1?'Last time it was a raccoon. The time before that, a toaster.':SAVE.alarmsAll===2?'Last time it was a goose. The time before that, a raccoon.':'Last time it was a goose. The time before that, also a goose.';
 const L=['You have got to be kidding me.',nth,hist];if(n===1)L[1]=pick(['That’s the third false alarm this week.',nth]);
 L.forEach((t,i)=>setTimeout(()=>{who.sayCD=0;sayText(who,t,true);},i*2800));
 if(dist(goose.pos,A)<25)setTimeout(()=>toast(`<em>Sal · Westhaven Fire</em>${esc(L[1])}`),400);}

/* ---------- other registers: Burger Barn & the Gas-N-Go ---------- */
function moneyTalk(){if(G.prison)return false;const o=goose.holding;
 if(o&&o.kind==='wallet'){const lenny=WILDID.lenny;if(dist(ROCCO.pos,goose.pos)<3){openWallet(ROCCO);return true;}if(lenny&&dist(lenny.pos,goose.pos)<3){openWallet(lenny);return true;}}
 if(INSIDE)return false;
 if(Math.hypot(goose.pos.x-ATM.x,goose.pos.z-ATM.z)<1.8){showDlg('ATM','PLEASE INSERT CARD. You peck the screen. PLEASE INSERT CARD. You peck it again. PLEASE SEE A TELLER.',[]);return true;}
 const dot=NPCS.find(n=>n.id==='dottie');if(dot&&dot.active!==false&&dist(dot.pos,goose.pos)<2.6){showDlg('Dottie · Gas-N-Go',SAVE.met.dottie?pick(['Pump 3 is broken. Pump 1 is also broken. What do you want.',scriptTx(CHAT.dottie.amb[0])]):(SAVE.met.dottie=1,scriptTx(CHAT.dottie.first)),[['Buy a hot dog ($4)',()=>{if(!spendCash(4,'Dottie'))return;const f=fwd();addObj('hotdog','Gas station hot dog',goose.pos.x+f.x,0,goose.pos.z+f.z,'none',{food:true}).rest=false;toast('<em>Gas station hot dog.</em>It has been rotating since 2019.');}],['Rob the register',()=>robStore('gas',dot)]]);return true;}
 return false;}

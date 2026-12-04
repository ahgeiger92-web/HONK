/* ---------- patrons: every business has people in it, and nobody wants an animal in the store ----------
   Built the first time you walk into a room (seeded by the room, so it's the same crowd every time), shown only
   while you're inside. They sit in the chairs, booths and desks the set dressing recorded (I.seats), stand at
   shelves and pictures (I.spots), queue at the counter and wander between spots.
   Strays (raccoon, squirrel, possum, pigeon) wander in now and then; the nearest patron chases them out.
   Honk in a store and someone comes for you too: they shoo you toward the door. */
const PTRN={cur:null,goT:0};
const PATN={pub:7,tiki:7,casino:8,gym:6,gala:4,hall:6,mall:8,class:9,pawn:3,boutique:4,cafe:5,diner:5,pharm:4,laund:4,tattoo:3,office:5};
const PATLINE={
 pub:['Another round.','He’s not wrong. He’s not right either.','I come here to be left alone. Together.','Is the jukebox on, or is that just Gary?'],
 tiki:['Is this a drink or a decoration?','The umbrella is load-bearing.','I asked for “less tropical.”','Is the open mic still open?'],
 casino:['I’m up. Emotionally.','This machine owes me money.','Just one more. Then one more.','Do you think the carpet sees things?'],
 gym:['Put twenty on the raccoon.','No bets on the duck. He throws fights.','Is this legal? Don’t answer that.'],
 hall:['Bingo is a contact sport.','Who took the ping-pong ball.','The minutes from last week are still being read.'],
 mall:['I’m just walking. This is exercise.','Is the pretzel place open?','The fountain is louder than it used to be.'],
 class:['Is a goose a dinosaur?','I need the bathroom.','My volcano is better.','Can we go outside?'],
 pawn:['Is this a real antique or a sad one?','He offered me nine dollars for a piano.','Does it come with the ghost?'],
 boutique:['Do they have this in beige?','Is this a shirt or a statement?','I’m just looking. Aggressively.'],
 cafe:['Is it gluten-free, or just disappointed?','They’re out of croissants. They’re always out of croissants.','I’ll just smell it.'],
 diner:['Refill. Thanks.','I’ve had six. I can see sounds.','The crullers are honest here.'],
 pharm:['I’m picking up for my mother. My mother is me.','Is it supposed to be this color?','Fourth time this week. Same cough.'],
 laund:['Somebody took one sock. One.','It’s been on spin since 2019.','This is the most relaxing place in town.'],
 tattoo:['Is it supposed to hurt this much?','I want it to say “Mom” but in a cool way.','Do you do eyebrows? On purpose?'],
 office:['I’ve been in line since Tuesday.','Take a number. The number is also in line.','They said “one more form” an hour ago.'],
 gala:['Is that the goose from the papers?','Champagne is a personality.','I bought this dress to be seen leaving.']};
const PATSEE=['Is that a goose?','Ma’am. There is a goose.','Don’t make eye contact.','Who let a goose in?','Is it a service goose?','There’s a sign. It’s a picture of you.'];
const PATSHOO=['Out! OUT!','No animals in the store!','Not again.','Shoo! Go on!','We have a sign!','Get! Get!','This is a place of business!'];
const PATGOOSE=['OUT!','Not in the store!','Get that thing out of here!','SHOO!','No geese! Read the sign!'];
const PATNAME={pub:'Regular',tiki:'Patron',casino:'Gambler',gym:'Spectator',hall:'Neighbor',mall:'Shopper',class:'Student',pawn:'Customer',boutique:'Shopper',cafe:'Customer',diner:'Regular',pharm:'Customer',laund:'Customer',tattoo:'Client',office:'Citizen',gala:'Guest'};
function patLook(kid){const L={skin:pick([0xf2d0b5,0xe0b18f,0xc68b59,0x8a5a3c,0x5a3a24,0xf4dcc8]),shirt:pick([0x2e86c1,0xc0392b,0x27ae60,0x8e44ad,0xf1c40f,0xe67e22,0x16a085,0xf4f4f4,0x2c3e50,0xd98aa8,0x6a8a5a]),
 pants:pick([0x2b2b2b,0x3e5f9a,0x5a4a3a,0x7a6a5a,0x1d2b4a,0xa88a62]),hair:pick([0x1a1410,0x6b4a2f,0xb5651d,0xd8d8d8,0x2a1d14,0xe0c070,0x8a2a1a]),hairStyle:pick(['short','short','bob','curly','long','bald','mullet']),shoes:pick([0x111111,0x5a3a22,0xf4f4f4])};
 if(Math.random()<.25)L.glasses=pick([0x222222,0x8a5a3a]);if(!kid&&Math.random()<.2)L.jacket=pick([0x2c3e50,0x5a3a22,0x1d1d1f,0x6a7a5a]);if(!kid&&Math.random()<.12)L.beard=true;if(Math.random()<.15)L.bun=true;if(!kid&&Math.random()<.1)L.cap=pick([0xc0392b,0x2c5fa8,0x1d1d1f]);return L;}
function patBuild(I,th){return withSeed('pat'+I.id,()=>{const n=PATN[th]||0,out=[];if(!n)return out;const kid=th==='class';const seats=(I.seats||[]).filter(s=>kid?s.kind==='kid':s.kind!=='kid');
 const spots=(I.spots||[]).filter(s=>Math.abs(s.x-I.X(0))<I.w/2-.3&&Math.abs(s.z-I.Z(0))<I.d/2-.3&&!(Math.abs(s.x-I.X(0))<1.5&&s.z-I.Z(0)>I.d/2-3));
 // the counter: a short queue in front of each owner or clerk in this room
 const staff=(typeof BIZOWN!=='undefined'?BIZOWN:[]).filter(a=>a.I===I);for(const a of staff){for(let q=0;q<2;q++){const d=1.3+q*.75;spots.push({x:a.pos.x+Math.sin(a.rot)*d,z:a.pos.z+Math.cos(a.rot)*d,rot:a.rot+Math.PI,queue:true});}}
 const seatShare=kid?1:/pub|tiki|diner|cafe|casino|gala|hall|office|gym/.test(th)?.6:.25;const nSeat=Math.min(seats.length,Math.round(n*seatShare));
 for(let k=seats.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[seats[k],seats[j]]=[seats[j],seats[k]];}
 for(let k=spots.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[spots[k],spots[j]]=[spots[j],spots[k]];}spots.sort((a,b)=>(b.queue?1:0)-(a.queue?1:0));
 const used=new Set();I.patSeats=seats;I.patSpots=spots;I.seatShare=seatShare;
 for(let i=0;i<n;i++){const h=makeHuman(patLook(kid));const sc=kid?.62:1;h.g.scale.multiplyScalar(sc);h.g.visible=false;
  const p={h,pos:V(),rot:0,spd:0,name:kid?'Student':PATNAME[th]||'Customer',h2:1.9*sc,sayCD:rand(3,12),bubbleT:0,sc,detT:0,stuckT:0,voice:kid?260:rand(110,190),st:'stand',t:rand(6,20),th,lines:{},ord:Math.random()};
  if(i<nSeat){const s=seats[i];p.seat=s;p.st='sit';p.pos.set(s.x,0,s.z);p.rot=s.rot;}
  else{let s=null;for(const c of spots){const k=c.x.toFixed(1)+','+c.z.toFixed(1);if(used.has(k))continue;used.add(k);s=c;break;}
   if(!s){const S=I.sdS;for(let tries=0;tries<60&&!s;tries++){const x=(Math.random()-.5)*(I.w-1.5),z=(Math.random()-.5)*(I.d-1.5);if(S&&sdFree(S,x-.3,x+.3,z-.3,z+.3,0,1.7)&&!(Math.abs(x)<1.5&&z>I.d/2-3))s={x:I.X(x),z:I.Z(z),rot:Math.random()*6.28};}}
   if(!s)s={x:I.X((Math.random()-.5)*2),z:I.Z(-I.d/4),rot:0};p.home=s;p.pos.set(s.x,0,s.z);p.rot=s.rot;p.st=s.queue?'queue':'stand';}
  out.push(p);}
 return out;});}
function patShow(I,on){for(const p of I.pat||[]){p.h.g.visible=false;if(p.bub)p.bubbleT=0;}for(const p of I.crowd||[]){p.h.g.visible=on;if(!on&&p.bub)p.bubbleT=0;}
 if(!on){for(const p of I.crowd||[])if(p.res&&p.st==='leave')twnGo(p.res,twnBlock(p.res),true);I.crowd=[];}if(I.stray)I.stray.c.g.visible=on&&I.stray.st!=='gone';}
function patPlace(p,dt,mode,spd){const g=p.h.g;g.position.set(p.pos.x,p.seat&&p.st==='sit'?p.seat.y-.46*p.sc:0,p.pos.z);g.rotation.y=p.rot;animHuman(p.h,dt,mode,spd||0,G.t);}
const patStrays=()=>['raccoon','squirrel','possum','pigeon'].filter(k=>SPEC[k]);
function patStray(I){if(!I.stray){const sp=pick(patStrays());const c=critter(specVary(SPEC[sp],sp));scene.add(c.g);I.stray={c,sp,pos:V(),rot:0,spd:0,st:'gone',t:0,detT:0,stuckT:0,swims:false};}
 const s=I.stray;s.pos.set(I.X(rand(-.6,.6)),0,I.Z(I.d/2-.4));s.rot=Math.PI;s.st='in';s.t=rand(3,5);const tg=pick([...(I.spots||[]),...(I.seats||[])])||{x:I.X(0),z:I.Z(0)};s.tx=tg.x;s.tz=tg.z;s.c.g.visible=true;return s;}
function patFree(I){return (I.crowd||[]).filter(p=>p.st==='stand'||p.st==='queue'||p.st==='sit');}
function patNearest(I,x,z){let best=null,bd=1e9;for(const p of patFree(I)){const d=Math.hypot(p.pos.x-x,p.pos.z-z)+(p.st==='sit'?3:0);if(d<bd){bd=d;best=p;}}return best;}
function patBack(p){p.st=p.seat?'sit':(p.home&&p.home.queue?'queue':'stand');if(p.seat){p.pos.set(p.seat.x,0,p.seat.z);p.rot=p.seat.rot;}}
function patTick(I,dt){const door={x:I.X(0),z:I.Z(I.d/2-.3)};
 // the stray: in, nose about, then out at a run with someone behind it
 const s=I.stray;if(s&&s.st!=='gone'){const run=s.st==='flee';const tx=run?door.x:s.tx,tz=run?door.z:s.tz;const at=walk(s,tx,tz,run?3.6:1.5,dt);s.t-=dt;
  if(!run&&(at||s.t<=0)&&!s.chaser){const c=patNearest(I,s.pos.x,s.pos.z);if(c){c.prev=c.st;c.st='chase';c.tgt=s;s.chaser=c;sayText(c,pick(PATSHOO),true);}else s.st='flee';}
  if(run&&Math.hypot(s.pos.x-door.x,s.pos.z-door.z)<.7){s.st='gone';s.c.g.visible=false;if(s.chaser){s.chaser.st='return';s.chaser.tgt=null;}s.chaser=null;PTRN.strayT=rand(35,80);}
  const sw=Math.sin(G.t*Math.max(.1,s.spd)*3.2)*.45*Math.min(1,s.spd);s.c.legs.forEach((l,i)=>l.rotation.x=(i===0||i===3?sw:-sw));s.c.g.position.set(s.pos.x,0,s.pos.z);s.c.g.rotation.y=s.rot;}
 else{PTRN.strayT-=dt;if(PTRN.strayT<=0&&patStrays().length&&I.crowd.length&&!G.dlg){patStray(I);}}
 for(const p of I.crowd.slice()){p.sayCD-=dt;
  if(p.st==='leave'){const at=walk(p,door.x,door.z,1.4,dt);patPlace(p,dt,'walk',p.spd);p.t-=dt;if(at||p.t<0||Math.hypot(p.pos.x-door.x,p.pos.z-door.z)<.6){p.h.g.visible=false;if(p.bub)p.bubbleT=0;I.crowd.splice(I.crowd.indexOf(p),1);twnGo(p.res,twnBlock(p.res),true);}continue;}
  if(p.st==='sit'){patPlace(p,dt,'sit');if(p.sayCD<=0&&Math.random()<.004)sayText(p,pick(PATLINE[p.th]||PATLINE.office));continue;}
  if(p.st==='chase'){const t=p.tgt;if(!t||t.st==='gone'){p.st='return';continue;}const d=Math.hypot(t.pos.x-p.pos.x,t.pos.z-p.pos.z);
   if(d>1.6){walk(p,t.pos.x,t.pos.z,3.2,dt);patPlace(p,dt,'walk',p.spd);}else{face(p,t.pos.x,t.pos.z,dt);patPlace(p,dt,'shoo',0);if(t.st==='in'){t.st='flee';}if(p.sayCD<=0)sayText(p,pick(PATSHOO));}continue;}
  if(p.st==='chaseG'){p.t-=dt;const d=Math.hypot(goose.pos.x-p.pos.x,goose.pos.z-p.pos.z);if(p.t<=0||INSIDE!==I){p.st='return';continue;}
   if(d>1.7){walk(p,goose.pos.x,goose.pos.z,2.9,dt);patPlace(p,dt,'walk',p.spd);}else{face(p,goose.pos.x,goose.pos.z,dt);patPlace(p,dt,'shoo',0);const a=Math.atan2(door.x-goose.pos.x,door.z-goose.pos.z);goose.push.x+=Math.sin(a)*dt*7;goose.push.z+=Math.cos(a)*dt*7;if(p.sayCD<=0)sayText(p,pick(PATGOOSE));}continue;}
  if(p.st==='return'||p.st==='go'){const t=p.st==='return'?(p.seat||p.home):p.go;if(!t){patBack(p);continue;}p.t-=dt;if(walk(p,t.x,t.z,1.3,dt)||p.t<-12){if(p.st==="go"){p.home=p.go;p.go=null;}p.pos.set(t.x,0,t.z);patBack(p);p.t=rand(10,26);if(!p.seat)p.rot=t.rot;}patPlace(p,dt,'walk',p.spd);continue;}
  // standing: face the thing, idle, now and then move on to another spot
  const want=(p.home&&p.home.rot)||p.rot;p.rot+=clamp(angD(p.rot,want),-3*dt,3*dt);patPlace(p,dt,'idle');p.t-=dt;
  if(p.sayCD<=0&&Math.random()<.003)sayText(p,pick(PATLINE[p.th]||PATLINE.office));
  if(p.t<=0&&p.st==='stand'){p.t=rand(10,26);const sp=(I.spots||[]).filter(s=>!(I.crowd.some(q=>q!==p&&Math.hypot((q.go||q.home||q.pos).x-s.x,(q.go||q.home||q.pos).z-s.z)<.8)));if(sp.length){p.go=pick(sp);p.st='go';p.t=0;}}}}
/* how full a place is by the hour: a few peaks per kind of place, never quite empty while it's open */
const PATBUSY={cafe:[[7.8,1],[12.3,.8],[15.5,.45]],diner:[[7.3,1],[12.5,.7],[20,.55]],pub:[[13,.35],[18.5,.8],[21.8,1]],tiki:[[20.5,.9],[23.3,1]],casino:[[15,.45],[22,1],[1.5,.8]],
 gym:[[20,1],[23,.8]],hall:[[10,.6],[14,1],[19,.7]],mall:[[13,.8],[16.5,1],[19.5,.5]],class:[[8,1],[12,1],[14.5,1]],pharm:[[9.5,.8],[17.5,1]],laund:[[8,.7],[18.5,1],[21,.6]],
 boutique:[[12.5,.8],[16,1]],pawn:[[11,.6],[16,1]],tattoo:[[14,.7],[18,1]],office:[[9.5,1],[13.5,.8],[15.5,.9]],gala:[[20,1]]};
function patBusy(th,t){let v=.2;for(const [h,a] of PATBUSY[th]||[[11,.7],[15,.8]]){let d=Math.abs(t-h);d=Math.min(d,24-d);v=Math.max(v,a*Math.exp(-(d*d)/4.5));}return v;}
/* who's in: the residents whose day put them here, topped up with out-of-towners to how busy it is right now */
function patArrange(I,th){const res=TWN.filter(r=>r.at===I.id);const want=Math.round((PATN[th]||0)*patBusy(th,G.time));const k=Math.max(0,Math.min(I.pat.length,want-res.length));
 const pool=[...I.pat].sort((a,b)=>a.ord-b.ord);I.crowd=pool.slice(0,k);for(const p of I.crowd){patBack(p);p.tgt=null;p.go=null;if(p.home)p.pos.set(p.home.x,0,p.home.z);}
 for(const r of res)patResAdd(I,r,false);}
function patTaken(I,s){return I.crowd.some(q=>q.seat===s||q.home===s||q.go===s);}
function patResAdd(I,r,arriving){const n=r.n,kid=r.kid,th=SDMAP[I.id];
 const p={h:n.h,res:r,pos:n.pos,rot:0,spd:0,name:n.name,h2:n.h2||1.85,sayCD:rand(4,14),bubbleT:0,sc:kid?.62:1,detT:0,stuckT:0,voice:n.voice,st:'stand',t:rand(8,20),th,lines:{}};
 const seats=(I.patSeats||[]).filter(s=>!patTaken(I,s)),spots=(I.patSpots||[]).filter(s=>!patTaken(I,s));
 let seat=null,spot=null;if(seats.length&&(kid||Math.random()<(I.seatShare||.3)))seat=pick(seats);else if(spots.length)spot=pick(spots);else if(seats.length)seat=pick(seats);
 if(!seat&&!spot)spot={x:I.X(rand(-1.5,1.5)),z:I.Z(rand(-I.d/4,I.d/6)),rot:Math.random()*6.28};
 if(seat)p.seat=seat;else p.home=spot;
 if(arriving){p.pos.set(I.X(rand(-.4,.4)),0,I.Z(I.d/2-.6));p.rot=Math.PI;p.st='return';p.t=0;}else{p.pos.set((seat||spot).x,0,(seat||spot).z);patBack(p);if(!seat)p.rot=spot.rot;}
 n.h.g.visible=true;I.crowd.push(p);return p;}
function patResArrive(I,r){if(PTRN.cur===I&&I.crowd)patResAdd(I,r,true);}
function patResLeave(I,r){const p=(I.crowd||[]).find(q=>q.res===r);if(!p){twnGo(r,twnBlock(r),true);return;}if(p.st==='chase'&&p.tgt)p.tgt.chaser=null;p.st='leave';p.t=9;p.seat=null;p.tgt=null;}
function patEnter(I){PTRN.goT=0;PTRN.strayT=rand(10,22);PTRN.seeT=1.2;twnRoomEnter(I);}
DET.tick.push(dt=>{const I=INSIDE&&INSIDE.w&&!G.prison?INSIDE:null;
 if(PTRN.cur!==I){if(PTRN.cur)patShow(PTRN.cur,false);if(I){const th=SDMAP[I.id];if(!I.pat)I.pat=patBuild(I,th);patArrange(I,th);patShow(I,true);patEnter(I);}PTRN.cur=I;}
 if(!I||!I.crowd||!I.crowd.length)return;
 if(PTRN.seeT>0){PTRN.seeT-=dt;if(PTRN.seeT<=0){const p=patNearest(I,goose.pos.x,goose.pos.z);if(p&&Math.random()<.8)sayText(p,pick(PATSEE),true);}}
 PTRN.goT=Math.max(0,PTRN.goT-dt);patTick(I,dt);});
// honk in a store and someone comes for you
DET.honk.push(()=>{const I=PTRN.cur;if(!I||!I.crowd||!I.crowd.length||G.dlg||PTRN.goT>0)return;PTRN.goT=9;
 for(const p of I.crowd)if(Math.hypot(p.pos.x-goose.pos.x,p.pos.z-goose.pos.z)<7&&p.sayCD<=1&&Math.random()<.4)sayText(p,pick(['A GOOSE!','Oh, come on.','Is it going to do that again?','Somebody call someone.']),true);
 const c=patNearest(I,goose.pos.x,goose.pos.z);if(c){c.st='chaseG';c.t=6;sayText(c,pick(PATGOOSE),true);}});

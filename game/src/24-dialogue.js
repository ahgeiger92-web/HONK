/* ---------- talking to Westhaven (dialogue bible, pass 1) ----------
   T near a townsperson: the first time plays their first-meeting scene, after that a repeat or ambient line.
   Their street reactions (honked at, robbed, seeing you again, you getting close) use the bible’s lines too.
   The crew (Sheldon, Rocco, Duncan and now Biscuit) have first meetings, repeat lines and react when you honk or steal.
   Script text: lines split on |, stage directions in *stars*. */
if(!SAVE.met)SAVE.met={};
const JAILED=()=>(SAVE.convictions||0)>0;
const CHAT={
 gus:{t:'Gus · Burger Barn',first:`You can’t come in here.|*You honk.*|I know you’re a goose. I have eyes.|We have a strict no-waterfowl policy.|It’s not personal. Last time we let one in, it took a whole tray of onion rings and bit a customer.`,
  amb:[`I used to want to be a chef. Now I make food for people who put ketchup on eggs.`,`You’re not ordering. You’re looking at the menu like you’re going to order. You don’t have money. You don’t have a wallet. You don’t even have pants.`],
  lines:{stolen:[`HEY! That’s a double cheeseburger! I just made that!`,`You can’t just take food because you have a beak!`],near:[`You’re not ordering. You’re looking at the menu like you’re going to order.`,`You don’t even have pants.`]}},
 linda:{t:'Deb · Westhaven Market',first:`Oh! Hello there.|You’re the goose everyone’s been talking about.|I hope you’re not here to cause trouble.|*You honk.*|That’s exactly what trouble would say.`,
  amb:[`Welcome to Westhaven Market. Produce is on your left. Dairy is in the back. The security cameras are mostly decorative.|I probably shouldn’t have told you that.`],
  lines:{stolen:[`Put that back. I saw you.`,`I don’t know how you got it under your wing, but I saw you.`],near:[`Produce on your left. Dairy in the back. Cameras are mostly decorative.`,`I probably shouldn’t have told you that.`]}},
 hank:{t:'Dennis · Kowalski Hardware',first:`Can I help you find something?|*You honk.*|We don’t carry birdseed.|Try the feed store.`,
  amb:[`People buy a drill and suddenly think they’re contractors.|Then they come back because they drilled through a water pipe.`],
  lines:{near:[`Careful with those. That’s a reciprocating saw. It’s not a toy.`],stolen:[`I feel like I’m being ignored.`,`That’s a reciprocating saw. It’s not a toy!`]}},
 dottie:{t:'Dottie · Gas-N-Go',first:`Welcome to Gas-N-Go.|Pump six is broken. The bathroom is worse. The coffee is technically coffee.|What can I do for you?|*You honk.*|We don’t accept honks as payment.`,
  amb:[`The chips are two for one. The beef jerky is buy one, get one. The hot dogs are a gamble. I personally wouldn’t.`],
  lines:{annoyed:[`Well, that’s happening.`,`I’m going to need you to stop. Or at least do it outside.`],honk:[`We don’t accept honks as payment.`],near:[`The hot dogs are a gamble. I personally wouldn’t.`]}},
 rosa:{t:'Rosa · Mail carrier',first:`Well, hello.|You must be the goose.|I’ve heard about you from the whole route.|Mostly from people who don’t want to admit they left their trash cans open.`,
  amb:[`You know, you’re not supposed to follow the mail carrier.|It’s unsettling. Especially when you walk behind me without making a sound.`],
  lines:{stolen:[`Excuse me. That is someone’s private correspondence.`,`You can steal a sandwich. You can steal a garden hose. But mail? That’s a federal matter.`],near:[`You’re not supposed to follow the mail carrier. It’s unsettling.`]}},
 patrick:{t:'Father Patrick',first:`Good afternoon.|You look like you’ve had a difficult journey.|*You honk.*|I see.|Well, there’s a pew inside if you’d like to sit.|Though I suspect you won’t.`,
  amb:[`If you need help, you can simply ask.`,`Don’t let it go to your head.`],
  lines:{honk:[`A powerful contribution. Not quite the hymn we were expecting, but we’ll work with it.`],stolen:[`I would prefer that you didn’t. The collection is for people who need help.`,`If you need help, you can simply ask.`]}},
 frank:{t:'Frank · Janitor',first:`No.|*You honk.*|Whatever you’re planning. No.|I just cleaned this floor.`,
  amb:[`People think cleaning is easy.|Then they leave a birthday party in a room with glitter.`],
  lines:{annoyed:[`I knew this would happen.`,`I had a feeling when I woke up. I should have called in sick.`],first:[`No.`,`Whatever you’re planning. No.`]}},
 bixby:{t:'Kevin · IT',first:`Oh. Hi.|Are you... supposed to be here?|*You honk.*|Okay. That’s fine.|I’m just going to keep working.`,
  amb:[`Have you tried turning it off and on again?|No, not you. The printer.`,`Please don’t touch that. That’s the server.|Well, technically it’s a desktop computer acting as a server.|But it’s very important.`],
  lines:{near:[`Please don’t touch that. That’s the server.`,`Well, technically it’s a desktop computer acting as a server.`],first:[`Oh. Hi. Are you... supposed to be here?`]}},
 marcus:{t:'Marcus · Security',first:`Halt.|This area is restricted.|*You honk.*|I need you to identify yourself.|*You honk again.*|That is not an acceptable form of identification.`,
  amb:[`I saw that.|I want it understood that I saw that.|I’m not necessarily going to stop you.|But I saw it.`],
  lines:{honk:[`That is not an acceptable form of identification.`],first:[`Halt. This area is restricted.`],again:[`I saw that. I want it understood that I saw that.`]}},
 sal:{t:'Sal · Westhaven Fire',first:`Hey there.|You lost?|*You honk.*|No? Just wandering around?|Well, stay away from the trucks.`,
  amb:[`That’s the third false alarm this week.|Last time it was a raccoon. The time before that, it was a toaster.`],
  lines:{alarm:[`You have got to be kidding me.`,`That’s the third false alarm this week.`,`Last time it was a raccoon. The time before that, a toaster.`],first:[`Hey there. You lost?`],near:[`Stay away from the trucks.`]}},
 ms_k:{t:'Ms. Kowalski',first:`Hello there.|Are you supposed to be on school property?|*You honk.*|I see.|Well, let’s keep our beak to ourselves, shall we?`,
  amb:[`Class, we have a visitor.|Please don’t feed it. And please don’t name it.|We had a situation last year.`],
  lines:{honk:[`Let’s keep our beak to ourselves, shall we?`],first:[`Are you supposed to be on school property?`]}},
 joe:{t:'Farmer Joe',first:`You lost?|*You honk.*|Well, don’t go near the chickens.|They’ve had a rough week.`,
  amb:[`People think farming is peaceful.|Those people have never tried to move a pig.`,`I told you. You see that one? That’s Henrietta.|She’s got a temper.`],
  lines:{first:[`You lost? Don’t go near the chickens.`],annoyed:[`I told you. That’s Henrietta. She’s got a temper.`],again:[`They’ve had a rough week. Don’t make it worse.`]}},
 randy:{t:'Randy · Trailer park',first:`Well, I’ll be.|A goose.|Haven’t seen one of those around here since the incident.|*You honk.*|No, not that incident.|The other one.`,
  amb:[`Watch your step. That pile is important.|I don’t know what it is yet, but it’s important.`],
  lines:{first:[`Well, I’ll be. A goose.`],honk:[`No, not that incident. The other one.`]}},
 todd:{t:'T-Bone',first:`Whoa, whoa, whoa!|Everybody stay calm.|Is that the goose?|The goose from the news?|I love your work.|*You honk.*|And I love that you’re staying in character.`,
  amb:[`You want a picture?|Of course you do. Everybody wants a picture with T-Bone.|That’s why I charge.`],
  lines:{first:[`Is that the goose? The goose from the news? I love your work.`],honk:[`And I love that you’re staying in character.`]}},
 tyler:{t:'Britt',first:`No way.|You’re the goose.|My friend said you were fake.|I’m going to get so many views.`,
  amb:[`Do it again.|No, louder.|Wait. I wasn’t recording.`],
  lines:{honk:[`Do it again. No, louder.`,`Wait. I wasn’t recording.`],first:[`No way. You’re the goose. My friend said you were fake.`]}},
 tim:{t:'Timmy',first:`MOM!|THERE'S A GOOSE!|Can I keep it?`,
  amb:[`It talked! I knew animals could talk.|Dad says they can’t, but Dad also thinks the moon is following the car.`],
  lines:{first:[`MOM! THERE'S A GOOSE!`,`Can I keep it?`],honk:[`It talked! I knew animals could talk.`,`Dad says they can’t, but Dad also thinks the moon is following the car.`]}},
 mia:{t:'Mia',first:`You’re not supposed to feed geese bread.|It makes them sick.|I learned that at school.|*You honk.*|You probably already knew that.`,
  amb:[`I think you’re trying to tell me something.|Or you’re just a goose.|It’s hard to know.`],
  lines:{honk:[`I think you’re trying to tell me something. Or you’re just a goose.`,`It’s hard to know.`]}},
 kevin:{t:'Brad',first:`Whoa!|Watch where you’re going!|I’m on a timed run.`,
  amb:[`Seriously? I’ve got a personal best on the line.|Do you know how long it takes to get into a rhythm?`],
  lines:{block:[`Seriously? I’ve got a personal best on the line.`,`Do you know how long it takes to get into a rhythm?`],first:[`Whoa! Watch where you’re going! I’m on a timed run.`]}},
 jojo:{t:'Jo',first:`Hey, little guy.|You out for a run too?|*You honk.*|Nice pace.|A little aggressive, but nice pace.`,
  amb:[`Don’t mind Brad.|He thinks every run is the Olympics.|Last week he tried to overtake a stroller.`],
  lines:{first:[`Hey, little guy. You out for a run too?`],honk:[`Nice pace. A little aggressive, but nice pace.`],brad:[`Don’t mind Brad. He thinks every run is the Olympics.`,`Last week Brad tried to overtake a stroller.`]}},
 priya:{t:'Priya · Dog walker',first:`Oh, hello.|Are you friendly?|*You honk.*|That’s not a yes.`,
  amb:[`Easy, everyone.|No chasing the goose.|And no eating things off the ground.|I’m looking at you, Pickles.`],
  lines:{near:[`Easy, everyone. No chasing the goose.`,`And no eating things off the ground. I’m looking at you, Pickles.`],honk:[`That’s not a yes.`]}},
 nan:{t:'Nan',first:`Well, aren’t you a sight.|You look like trouble.|*You honk.*|That’s what I thought.`,
  amb:[`Don’t shout at me.|I’m old, not deaf.`],
  lines:{honk:[`Don’t shout at me. I’m old, not deaf.`],first:[`Well, aren’t you a sight. You look like trouble.`]}},
 margo:{t:'Margo',first:`Oh, hello.|Are you someone’s pet?|*You honk.*|No? Well, that’s probably for the best.`,
  amb:[`Eggs, flour, something for the cat... eggs, flour...`],
  lines:{stolen:[`Excuse me! I need those apples! I was making a pie!`,`You can’t just take someone’s pie ingredients!`],first:[`Oh, hello. Are you someone’s pet?`]}},
 otis:{t:'Otis',first:`Morning.|*You honk.*|Yep.|*Long pause.*|That’s a goose.`,
  amb:[`You’re in the way.|*Pause.*|I can wait.`],
  lines:{block:[`You’re in the way.`,`...I can wait.`],honk:[`Yep.`,`...That’s a goose.`]}},
 dre:{t:'Dre',first:`Yo!|You play?|*You honk.*|I respect the confidence.|You got a name?|*You honk.*|I’ll call you Goose.`,
  amb:[`Hey! That’s out of bounds!|You can’t just run onto the court!|Actually, you can. You’re a goose.`],
  lines:{first:[`Yo! You play?`],annoyed:[`Hey! That’s out of bounds!`,`You can’t just run onto the court! ...Actually, you can. You’re a goose.`]}},
 gary:{t:'Gary · Neighborhood Watch'},barbara:{t:'Linda · HOA'},doris:{t:'Marlene'},earl:{t:'Earl'},ed:{t:'Ed'},dan:{t:'Officer Dan'},reyes:{t:'Officer Reyes'},brenda:{t:'Brenda · Animal Control'},lou:{t:'Lou'}};
// the shops and offices
const MEET={
 vic:`Welcome to Vic’s Pawn & Loan.|We buy, sell, trade, and occasionally ask where you got something.|*You honk.*|You looking to buy or sell?|Actually, never mind. I don’t think we have a system for geese.`,
 gerald:`Vic says you’re useful.|I don’t know if that’s true yet.|But I like to give people a chance.|*You honk.*|Good. You don’t talk too much.`,
 paulette:`Oh, my.|Look at you.|Such a strong natural silhouette.|A little rough around the edges, perhaps.|But there’s potential.`,
 gwendolyn:`Good afternoon. Welcome to Westhaven Savings.|How may I help you?|*You honk.*|I’m sorry, I didn’t quite catch that.|*You honk louder.*|I’m still not able to process that.`,
 featherstone:`Come in.|Take a seat.|*You stand in the middle of the room.*|Or don’t.|I’m not here to judge your seating preferences.`,
 ribbington:`Ah. A visitor.|You may address me as Lord Ribbington.|*You honk.*|Yes, I know. It is a great deal of title for such a small creature.|But nobility is not measured in inches.`,
 corvus:`You’re the goose.|I’ve heard things.|Most of them are true.|The rest are better.`,
 gustavo:`Psst. Goose.|You look like someone who appreciates a bargain.|I have bargains.|Some are even legal.`,
 doreen:`Oh, hello.|Please don’t startle me.|*You honk.*|That was a little startling.`,
 henrietta:`Who are you?|*You honk.*|I know what you are.|I’ve seen your type.|Stay away from my eggs.`,
 vincent:`Well, well.|The famous goose.|I’ve been meaning to meet you.|Not for any particular reason.|I just enjoy meeting interesting people.`,
 fernando:`Ah! A fellow outsider.|People judge us too quickly.|They see the feathers. They see the stripes.|They make assumptions.|*You honk.*|Exactly.`,
 lenny:`Hey! Goose!|You know Rocco?|*You honk.*|That’s my cousin.|Well, probably.|Our families don’t really keep records.`,
 waddles:`ATTENTION!|Identify your vessel.|*You honk.*|A goose.|Unconventional.|But not entirely without merit.`,
 lazarus:`Oh.|You’re alive.|That’s nice.|I’m trying not to be.`,
 flapula:`Who dares enter my domain?|*You honk.*|A goose?|How unexpected.|How... damp.`};
const GIVAMB={gerald:[`Need a favor? I don’t ask what people do with the things I find. And they don’t ask where I find them.`],
 corvus:[`People talk. They think birds aren’t listening. Birds are listening.`,`Especially when people are talking about birds.`],gustavo:[`You are now part of a very exclusive delivery network. There are three of us. And one of us is a cat.`],
 henrietta:[`I don’t trust ducks. I don’t trust geese.`,`And I definitely don’t trust anyone who says they’re just here to look.`],ribbington:[`You shall be remembered in my court. Which currently consists of me.`],
 waddles:[`Your service will be entered into the record. The record is a napkin. But it is official.`],flapula:[`I shall remember this favor. Unless I forget. Which is entirely possible.`],
 lazarus:[`I shall return to my natural state. *He lies down.* Goodbye.`],vincent:[`If anyone asks, we never met.`],fernando:[`Earthy. Bold. Unforgettable. Much like myself.`],lenny:[`If Rocco asks, I never saw you.`],doreen:[`They’re very sweet. And very hungry.`],
 featherstone:[`I hear a lot of frustration. Possibly some unresolved anger.`,`Or you just want me to open the door.`]};
// the crew
const CREWTX={
 turtle:{first:()=>(JAILED()?`Oh. You’re back.|I heard you were getting out today. I would have come to the gate, but it takes me a while to get places.`:`Oh. You’re here.|I heard you were coming by. I would have come to meet you, but it takes me a while to get places.`)+`|I brought you something.|*He slides a single lettuce leaf forward.*|It’s not much. But it’s fresh. I checked.|*You honk.*|`+(JAILED()?`Yes. I heard about the prison thing. Terrible business.`:`Yes. I heard about the trouble in town. Terrible business.`)+`|Anyway. Welcome home.`,
  again:[`Hello again.`,`I was just thinking about you. Not in a strange way.`,`Well. Not an especially strange way.`],honk:[`That’s a good point.`,`I don’t know what the point was, but it sounded convincing.`],
  steal:[`You know, technically, taking something that doesn’t belong to you is stealing.`,`*Pause.* I suppose you already know that.`],
  odd:[`People are always asking how things happened.`,`Usually, the answer is that somebody knew something they shouldn’t have.`,`I find it’s best not to ask too many questions.`]},
 raccoon:{first:()=>`Well, look what the pond dragged in.|The famous goose. The criminal. The legend. The cautionary tale.|I thought you’d be taller.|*You honk.*|Don’t take it personally. I thought the same thing about the mayor.|Name’s Rocco. I acquire things.|Legally? Depends on the thing.`,
  again:[`You need something? I have a guy.`,`I always have a guy. Sometimes the guy is me.`],honk:[`Third, I don’t appreciate the tone.`,`I have a guy for that.`],
  steal:[`Okay, first of all, I was holding it for someone.`,`Second, that someone was me.`,`Legally? Depends on the thing.`]},
 duck:{first:()=>`Oh, hey! You’re the goose!|`+(JAILED()?`I thought you were in jail.|*You honk.*|You were? Wow. That must have been awful.`:`I heard you were in big trouble.|*You honk.*|You are? Wow. That must be awful.`)+`|I’m Duncan, by the way.|People keep saying we look alike.|I don’t see it. You’re much more... goose-shaped.`,
  again:[`Hey, brother!`,`Right. Sorry. Not brothers. It’s just easier than explaining it to people.`],honk:[`Right. Sorry. Not brothers.`,`*QUACK*`],
  steal:[`Are we allowed to do that?`,`Oh, okay. So it’s one of those things where we’re not allowed, but we’re doing it anyway.`]},
 biscuit:{first:()=>`GOOSE!|`+(JAILED()?`You’re back!|I knew you’d come back.|I smelled you yesterday.|You smell different. More... prison.`:`You’re here!|I knew you’d come.|I smelled you yesterday.|You smell like pond. I love pond.`)+`|*Priya sighs and unclips the leash.* "Fine. She’s on your crew now. Bring her back by dinner."`,
  again:[`Are we doing something?`,`I like doing things.`,`Especially if there’s food after.`],honk:[`WOOF!`,`Are we doing something?`],
  steal:[`Good find.`,`Is it for us? ...I knew it.`]}};
function scriptTx(s){return s.split('|').join('\n');}
const CHATT={};
for(const n of NPCS){const C=CHAT[n.id];if(!C||!C.lines)continue;n.lines=n.lines||{};for(const k in C.lines)n.lines[k]=(n.lines[k]||[]).concat(C.lines[k]);if(!n.lines.first)n.lines.first=[C.first.split('|')[0]];}
function npcFacing(r){const f=fwd();let b=null,bd=r;for(const n of NPCS){if(n.active===false||n.rag||!CHAT[n.id]||['chase','escort','film','retrieve'].includes(n.state))continue;const dx=n.pos.x-goose.pos.x,dz=n.pos.z-goose.pos.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*f.x+dz*f.z)/(d||1)>.2){bd=d;b=n;}}return b;}
function npcChat(){if(INSIDE||DRV.car||G.prison)return false;const n=npcFacing(2.4);if(!n)return false;for(const f of [...FRIENDS,DOG])if(dist(f.pos,goose.pos)<dist(n.pos,goose.pos))return false;
 const C=CHAT[n.id];n.rot=Math.atan2(goose.pos.x-n.pos.x,goose.pos.z-n.pos.z);if(qDeliver(n))return true;
 if(C.first&&!SAVE.met[n.id]){SAVE.met[n.id]=1;persist();sayText(n,C.first.split('|')[0],true);showDlg(C.t,scriptTx(C.first),[]);return true;}
 if(storyTalk(n.id))return true;if(qWants(n)){giverTalk(n);return true;}
 const pool=(C.amb||[]).concat((n.lines&&n.lines.again)||[]).concat((n.lines&&n.lines.first)||[]);const line=pick(pool.length?pool:['Huh. A goose.']);sayText(n,line.split('|')[0],true);showDlg(C.t,scriptTx(line),[]);return true;}
function npcChatPrompt(){if(INSIDE||DRV.car||G.prison)return null;const n=npcFacing(2.4);if(!n)return null;const qs=questsFor(n.id);return `<span class="kbd">T</span> Talk to ${esc(n.name)}${!SAVE.met[n.id]?' (first time)':qs.some(q=>qState(q)==='ready')?' (quest done!)':qs.some(q=>qState(q)==='avail')?' (has a job)':''}`;}
function meetFirst(id,title,then){if(SAVE.met[id]||!MEET[id])return false;SAVE.met[id]=1;persist();showDlg(title,scriptTx(MEET[id]),then?[['Go on',()=>setTimeout(then,60)]]:[]);return true;}
// street reactions that need their own triggers: getting close, the market door, the vault, Brad nearby
const NEAR={};let chatT=0;
function chatUpdate(dt){chatT-=dt;if(chatT>0||G.prison)return;chatT=.5;
 if(!INSIDE&&!DRV.car)for(const n of NPCS){if(n.active===false||!n.lines||!n.lines.near||n.state!=='route'||n.sayCD>0)continue;if(dist(n.pos,goose.pos)<2.6&&G.t>(NEAR[n.id]||0)){NEAR[n.id]=G.t+150;say(n,'near',true);break;}}
 const jo=NPCS.find(n=>n.id==='jojo'),br=NPCS.find(n=>n.id==='kevin');if(jo&&br&&jo.active!==false&&dist(jo.pos,goose.pos)<6&&dist(br.pos,jo.pos)<14&&G.t>(NEAR.brad||0)){NEAR.brad=G.t+200;say(jo,'brad',true);}
 if(INSIDE===BANK&&Math.hypot(goose.pos.x-VAULT.x,goose.pos.z-VAULT.z)<3.5&&!VAULT.open&&G.t>(NEAR.vault||0)){NEAR.vault=G.t+60;sayText(TELLER,pick(['That area is restricted. Please step away from the door.','I’m going to ask you one more time.']),true);}
 if(INSIDE===THREADS&&dist(PAULETTE.pos,goose.pos)<5&&G.t>(NEAR.pau||0)&&Math.random()<.2){NEAR.pau=G.t+120;sayText(PAULETTE,pick(['Please don’t touch the merchandise with your beak. I just steamed that.','Such a strong natural silhouette.']),true);}
 // the crew: Sheldon says something odd now and then
 if(SHELDON.follow&&SHELDON.sayCD<=0&&G.t>(NEAR.shel||0)&&Math.random()<.02){NEAR.shel=G.t+600;sayText(SHELDON,pick(CREWTX.turtle.odd),true);}}
function crewSee(k){const C=[...FRIENDS.filter(f=>f.follow).map(f=>[f,CREWTX[f.id]]),...(DOG.follow?[[DOG,CREWTX.biscuit]]:[])];if(!C.length||G.t<(NEAR.crew||0))return;if(k==='honk'&&Math.random()<.6)return;NEAR.crew=G.t+(k==='honk'?14:5);const [f,T]=pick(C);if(T&&T[k])sayText(f,pick(T[k]),true);}
function crewMeet(f,id,then){if(SAVE.met['crew_'+id])return false;SAVE.met['crew_'+id]=1;persist();const T=CREWTX[id];showDlg(f.name,scriptTx(T.first()),[['Hang out',()=>then(true)],['Later',()=>then(false)]]);return true;}
// Lionel at the gate, the first time you get out
function lionelRelease(){if(SAVE.met.lionel){lionelOffer();return;}SAVE.met.lionel=1;persist();showDlg('Lionel Pemberton, Esq.',scriptTx(`Ah! There you are.|My client. My friend. My greatest professional disappointment.|We lost, but we lost together.|*You honk.*|Yes. A moving moment.|Now, before we become emotional, I have prepared your final invoice.|*He presents an enormous bill.*|I accept cash, check, or a series of increasingly valuable favors.`),[['Take the invoice',()=>{setTimeout(lionelOffer,1500);return toast('<em>Final invoice: Lionel Pemberton, Esq.</em>$4,880. Itemized. Line one: “Sighing.”');}],['Honk',()=>sayText(goose,'HONK',true)]]);}
// Biscuit on the crew: follows like the others when you ask her to
DOG.follow=false;
function biscuitNear(){return !INSIDE&&!G.prison&&(DOG.follow||(PRIYA.active!==false&&['heel','return'].includes(DOG.state)))&&dist(DOG.pos,goose.pos)<2.8;}
function biscuitToggle(){const d=DOG;if(!SAVE.met.crew_biscuit){crewMeet(d,'biscuit',on=>{SAVE.biscuitCrew=1;persist();if(on)biscuitFollow(true);});return;}if(!G.crewSkip&&(qWants(d)||qDeliver(d))){giverTalk(d);return;}biscuitFollow(!d.follow);}
function biscuitFollow(on){const d=DOG;d.follow=on;if(on){d.state='crew';d.leash.visible=false;if(PRIYA.active!==false)setTimeout(()=>sayText(PRIYA,pick(['Biscuit! …Fine. Bring her back by dinner.','She’ll come back. She always comes back. Eventually.']),true),900);sayText(d,pick(CREWTX.biscuit.again),true);toast('<em>Friend</em>Biscuit is hanging out with you.');sTone(null,600,900,.12,'sine',.15);sBark(d.pos);}else{d.state='return';sayText(d,'*trots back to Priya, looking back twice*',true);}}


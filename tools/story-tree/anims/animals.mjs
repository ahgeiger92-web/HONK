/* The game's animal walks and moods (game/src/15b-animal-motion.js) plus some keyed animal clips, as Story Tree animations (rig:'animal').
   node tools/story-tree/anims/animals.mjs > tools/story-tree/anims/animals.json
   Walks set walk.speed (m/s for an animal the size of a fox) and walk.mood; the game's own motion makes the gait.
   Clips are keys on top of the animal standing (speed 0). a.species is the animal the studio shows it on. */
import crypto from 'node:crypto';
const id=n=>'gn'+crypto.createHash('md5').update('animal:'+n).digest('hex').slice(0,7);
const W0={k:0,raise:0,fan:1,bend:0,sweep:0,twist:0},pose=(b,l,f)=>({b:b||{},w:{L:{...W0},R:{...W0}},lift:l||0,fwd:f||0});
const out=[];
const walk=(k,name,species,speed,mood,note)=>out.push({id:id('walk:'+k),anim:true,rig:'animal',name,species,len:2,loop:true,walk:{speed,mood},note,keys:[{t:0,ease:'smooth',p:pose()}]});
walk('walk','Walk','fox',1,'calm','The game walks every four-legged animal like this at a slow pace: hind, fore, hind, fore.');
walk('trot','Trot','bulldog',2.5,'calm','Faster than about 1.8 m/s they trot, in diagonal pairs.');
walk('run','Run (bound)','squirrel',5,'calm','Faster than about 4 m/s small animals bound: both back feet, then both front.');
walk('scared','Scared run','raccoon',4,'scared','Fleeing animals run like this: tail tucked, ears flat, low.');
walk('happy','Happy trot','bulldog',2,'happy','Tail up and wagging. Pistachio trots like this.');
walk('angry','Angry stalk','cat',1,'angry','Head low, ears back, tail lashing. Prison inmates when they fight or shake you down.');
walk('curious','Curious','fox',.6,'curious','Ears up, head up and tilted. Quest-givers when the goose comes near.');
walk('sad','Sad','possum',.6,'sad','Head and tail down.');
walk('waddle','Waddle','duck',.6,'calm','Birds waddle, rolling over the standing foot.');
walk('pigeon','Pigeon strut','pigeon',.8,'calm','Pigeons, chickens and crows hold their heads still and then jerk them forward.');
walk('idle','Standing','deer',0,'calm','Breathing. In the game they also sniff, look round, scratch and flick an ear now and then.');
const clip=(k,name,species,len,keys,note)=>out.push({id:id('clip:'+k),anim:true,rig:'animal',name,species,len,loop:false,walk:{speed:0,mood:'calm'},note,keys:keys.map(([t,b,l,f])=>({t,ease:'smooth',p:pose(b,l,f)}))});
clip('startle','Startle','squirrel',1,[[0,{}],[.12,{Body:[-12,0,0],Neck:[-25,0,0],Head:[-10,0,0],Tail:[-40,0,0],EarL:[-20,0,0],EarR:[-20,0,0]},.05],[.6,{Body:[-6,0,0],Neck:[-15,0,0],Tail:[-30,0,0]},.01],[1,{}]],'The game does a smaller version of this when the goose scares wildlife.');
clip('hiss','Hiss','cat',1.6,[[0,{}],[.25,{Body:[0,0,0],Neck:[20,0,0],Head:[-25,0,0],EarL:[-70,0,-10],EarR:[-70,0,-10],Tail:[-50,0,0],TailTip:[-30,0,0],LegFL:[-10,0,0],LegFR:[-10,0,0]},.05],[1.2,{Neck:[18,0,0],Head:[-25,0,0],EarL:[-70,0,-10],EarR:[-70,0,-10],Tail:[-50,0,0],TailTip:[-30,0,0],LegFL:[-10,0,0],LegFR:[-10,0,0]},.05],[1.6,{}]],'Back up, ears flat, mouth open.');
clip('beg','Beg','bulldog',1.6,[[0,{}],[.4,{Body:[-50,0,0],LegFL:[-80,0,0],LegFR:[-80,0,0],KneeFL:[90,0,0],KneeFR:[90,0,0],Neck:[-40,0,0],Head:[10,0,0]},.04],[1.2,{Body:[-50,0,0],LegFL:[-80,0,0],LegFR:[-80,0,0],KneeFL:[90,0,0],KneeFR:[90,0,0],Neck:[-40,0,0],Head:[10,0,25]},.04],[1.6,{}]],'For bread.');
clip('sit','Sit','fox',1.4,[[0,{}],[.5,{Body:[-30,0,0],LegHL:[-50,0,0],LegHR:[-50,0,0],KneeHL:[-60,0,0],KneeHR:[-60,0,0],LegFL:[-15,0,0],LegFR:[-15,0,0],Neck:[-20,0,0],Tail:[30,0,0]},-.02],[1.4,{Body:[-30,0,0],LegHL:[-50,0,0],LegHR:[-50,0,0],KneeHL:[-60,0,0],KneeHR:[-60,0,0],LegFL:[-15,0,0],LegFR:[-15,0,0],Neck:[-20,0,0],Tail:[30,0,0]},-.02]],'Sits down and stays.');
clip('shake','Shake off','bulldog',1.2,[[0,{}],[.15,{Body:[0,0,15],Neck:[0,20,-15],EarL:[0,0,30],EarR:[0,0,-20]}],[.3,{Body:[0,0,-15],Neck:[0,-20,15],EarL:[0,0,-20],EarR:[0,0,30]}],[.45,{Body:[0,0,15],Neck:[0,20,-15],EarL:[0,0,30],EarR:[0,0,-20]}],[.6,{Body:[0,0,-15],Neck:[0,-20,15],EarL:[0,0,-20],EarR:[0,0,30]}],[.75,{Body:[0,0,10],Neck:[0,12,-10]}],[.9,{Body:[0,0,-6],Tail:[0,20,0]}],[1.2,{}]],'After the lake, or the sprinkler.');
clip('sniff','Sniff the air','raccoon',1.6,[[0,{}],[.4,{Neck:[-35,0,0],Head:[-20,0,0],Body:[-6,0,0]},.01],[.8,{Neck:[-35,15,0],Head:[-22,0,0],Body:[-6,0,0]},.01],[1.2,{Neck:[-30,-15,0],Head:[-20,0,0],Body:[-6,0,0]},.01],[1.6,{}]],'Something smells of bread.');
clip('bow','Play bow','fox',1.4,[[0,{}],[.35,{Body:[22,0,0],LegFL:[-55,0,0],LegFR:[-55,0,0],KneeFL:[40,0,0],KneeFR:[40,0,0],Neck:[-30,0,0],Tail:[-40,15,0]},-.03],[.9,{Body:[22,0,0],LegFL:[-55,0,0],LegFR:[-55,0,0],KneeFL:[40,0,0],KneeFR:[40,0,0],Neck:[-30,0,0],Tail:[-40,-15,0]},-.03],[1.4,{}]],'Front down, back up: play with me.');
clip('tilt','Head tilt','bulldog',1.4,[[0,{}],[.3,{Head:[0,0,28],EarL:[-20,0,0]}],[1,{Head:[0,0,28],EarL:[-20,0,0]}],[1.4,{}]],'Huh?');
clip('flap','Wing flap','duck',1.2,[[0,{}],[.15,{Body:[-15,0,0],WingL:[0,0,80],WingR:[0,0,80],Neck:[-10,0,0]},.02],[.3,{Body:[-15,0,0],WingL:[0,0,20],WingR:[0,0,20]},.02],[.45,{Body:[-15,0,0],WingL:[0,0,80],WingR:[0,0,80]},.02],[.6,{Body:[-15,0,0],WingL:[0,0,20],WingR:[0,0,20]},.02],[.8,{Body:[-10,0,0],WingL:[0,0,60],WingR:[0,0,60]},.01],[1.2,{}]],'Stretches and shakes out its wings.');
clip('peck','Peck','chicken',1,[[0,{}],[.25,{Neck:[60,0,0],Head:[20,0,0],Body:[15,0,0]}],[.35,{Neck:[30,0,0],Body:[8,0,0]}],[.5,{Neck:[60,0,0],Head:[20,0,0],Body:[15,0,0]}],[.7,{Neck:[0,15,0]}],[1,{}]],'Crumbs.');
console.log(JSON.stringify(out));

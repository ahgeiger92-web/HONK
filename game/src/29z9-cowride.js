/* ---------- riding a cow ----------
   V next to a cow climbs on (sneak up with C, or it bolts). W walks, Shift gallops, A and D turn, Space jumps: a
   galloping cow clears the pasture fence, or you can walk it out the gate at the north-east corner. V gets off.
   A cow left outside the pasture grazes where it was left and walks itself home once you're well away. The ridden
   cow is taken out of cowsUpdate for the ride, so its pen never pulls it back. */
const RIDE={c:null,vy:0,y:0,sp:0,out:false,yell:0};
const COWHOME=[186.5,225.5,70.5,139.5];
const cowInPen=(x,z)=>x>COWHOME[0]&&x<COWHOME[1]&&z>COWHOME[2]&&z<COWHOME[3];
function cowNear(){let b=null,bd=3;for(const c of COWS){if(c.homing||c.g.visible===false)continue;const d=Math.hypot(c.pos.x-goose.pos.x,c.pos.z-goose.pos.z);if(d<bd){bd=d;b=c;}}return b;}
function cowMount(c){if(goose.holding)dropHeld(true);standUp();Object.assign(RIDE,{c,vy:0,y:0,sp:0,out:!cowInPen(c.pos.x,c.pos.z),yell:0});if(!c.pen0)c.pen0=c.pen;c.flee=0;c.tgt=null;
 goose.speed=0;goose.air=false;goose.vy=0;sTone(c.pos,140,110,.6,'sawtooth',.1);c.sayCD=0;sayText(c,pick(['Moo?','…moo.','*the moo of a cow reconsidering its whole day*']),true);
 toast('<em>You are on a cow.</em>W walks. Shift gallops. A and D turn. Space jumps (gallop at the fence). V gets off.');}
function cowDismount(quiet){const c=RIDE.c;if(!c)return;RIDE.c=null;const sx=Math.cos(c.rot),sz=-Math.sin(c.rot);
 goose.pos.set(c.pos.x+sx*1.1,Math.max(0,groundY(c.pos.x,c.pos.z))+.9,c.pos.z+sz*1.1);collide(goose.pos,.32,0);goose.sit=false;goose.air=true;goose.vy=1;goose.speed=0;
 c.g.position.y=0;c.g.rotation.x=0;
 if(cowInPen(c.pos.x,c.pos.z)){c.pen=c.pen0||COWHOME;c.freed=0;}
 else{c.pen=[c.pos.x-6,c.pos.x+6,c.pos.z-6,c.pos.z+6];if(!c.loose)c.freed=1;}
 if(!quiet){sayText(c,pick(['Moo.','*a moo that means "we’re done here"*','MOO.']),true);}}
function cowRideUpdate(dt){const c=RIDE.c,k=keys,g=goose,input=!(G.cut>0);
 const fw=input&&(k.KeyW||k.ArrowUp),bk=input&&(k.KeyS||k.ArrowDown),turn=input?((k.KeyA||k.ArrowLeft?1:0)-(k.KeyD||k.ArrowRight?1:0)):0,run=input&&(k.ShiftLeft||k.ShiftRight)&&fw;
 const tgt=fw?(run?7.5:2.4):bk?-1:0;RIDE.sp=approach(RIDE.sp,tgt,(Math.abs(tgt)>Math.abs(RIDE.sp)?3.2:6)*dt);
 c.rot+=turn*(Math.abs(RIDE.sp)>4?1.5:1.9)*dt;
 if(input&&k.Space&&RIDE.y<=0&&RIDE.vy<=0){RIDE.vy=Math.abs(RIDE.sp)>4?6.4:4;sTone(c.pos,160,120,.4,'sawtooth',.08);}
 const ox=c.pos.x,oz=c.pos.z;c.pos.x+=Math.sin(c.rot)*RIDE.sp*dt;c.pos.z+=Math.cos(c.rot)*RIDE.sp*dt;
 RIDE.vy-=16*dt;RIDE.y+=RIDE.vy*dt;if(RIDE.y<=0){if(RIDE.vy<-5){sNoise(c.pos,{len:.2,type:'lowpass',f:200,vol:.3});G.shake=Math.max(G.shake||0,.15);}RIDE.y=0;RIDE.vy=0;}
 const bx=c.pos.x,bz=c.pos.z;collide(c.pos,.7,RIDE.y);if(Math.hypot(c.pos.x-bx,c.pos.z-bz)>.02&&Math.abs(RIDE.sp)>3)RIDE.sp*=.6;
 let gy=groundY(c.pos.x,c.pos.z);if(gy<-.25){c.pos.x=ox;c.pos.z=oz;RIDE.sp=0;gy=groundY(ox,oz);if(G.t>(c.mooCD||0)){c.mooCD=G.t+4;c.sayCD=0;sayText(c,'Moo. (The cow does not do water.)',true);}}
 const base=Math.max(0,gy);c.g.position.set(c.pos.x,base+RIDE.y,c.pos.z);c.g.rotation.y=c.rot;c.g.rotation.x=RIDE.y>0?clamp(-RIDE.vy*.045,-.25,.25):0;
 const sp=Math.abs(RIDE.sp);if(RIDE.y>0)c.legs.forEach((l,i)=>l.rotation.x=i<2?-.7:.7);else{const sw=Math.sin(G.t*(3+sp*1.3))*.5*Math.min(1,sp);c.legs.forEach((l,i)=>l.rotation.x=(i===0||i===3?sw:-sw));}
 c.hd.rotation.x=sp>4?-.15:0;
 g.pos.set(c.pos.x-Math.sin(c.rot)*.15,base+RIDE.y+1.3+(sp>4&&RIDE.y<=0?Math.abs(Math.sin(G.t*(3+sp*1.3)))*.08:0),c.pos.z-Math.cos(c.rot)*.15);g.h=c.rot;g.sit=true;g.sleep=false;g.speed=0;g.air=false;g.vy=0;g.swim=false;
 g.peckT=Math.max(0,g.peckT-dt);g.honkT=Math.max(0,g.honkT-dt);g.hissT=Math.max(0,g.hissT-dt);g.flapT=Math.max(0,g.flapT-dt);g.eatT=Math.max(0,g.eatT-dt);
 if(!RIDE.out&&!cowInPen(c.pos.x,c.pos.z)){RIDE.out=true;chaos(8,'Broke a cow out of Holloway Dairy',c.pos);post('Westhaven Neighbors (Admin)','A goose is riding one of Dolores’s cows down the road. Not walking it. Riding it. Dolores says it’s fine. Dolores is lying.');}
 if(sp>4&&G.t>RIDE.yell){const n=NPCS.find(n=>n.active!==false&&!n.inCar&&!n.rag&&Math.hypot(n.pos.x-c.pos.x,n.pos.z-c.pos.z)<6);
  if(n){RIDE.yell=G.t+6;n.sayCD=0;sayText(n,pick(['Is that a goose on a COW?','Ma’am, that is a cow.','I’m calling someone. I don’t know who.','Not again.','Yeehaw, I guess?']),true);chaos(2,`Galloped a cow past ${n.name}`,c.pos);}}}
{const _g=gooseUpdate;gooseUpdate=function(dt){if(RIDE.c){if(goose.rag||DRV.car||INSIDE||G.prison)cowDismount(true);else return cowRideUpdate(dt);}return _g.apply(this,arguments);};}
{const _c=cowsUpdate;cowsUpdate=function(dt){const r=RIDE.c,i=r?COWS.indexOf(r):-1;if(i>=0)COWS.splice(i,1);try{_c(dt);}finally{if(i>=0)COWS.splice(i,0,r);}
  // a cow left out wanders where it was left; once you're far off it's back in the pasture, as if it always was
  for(const c of COWS)if(c.freed&&c!==r&&Math.hypot(goose.pos.x-c.pos.x,goose.pos.z-c.pos.z)>70){c.pos.set(rand(195,215),0,rand(80,130));c.g.position.copy(c.pos);c.pen=c.pen0||COWHOME;c.freed=0;}};}
{const _s=stealPress;stealPress=function(){if(RIDE.c){cowDismount();return;}
  if(!goose.rag&&onFoot()&&!LOCK.on){const c=cowNear(),car=nearestStealable();if(c&&!(car&&dist(car.pos,goose.pos)<dist(c.pos,goose.pos))){cowMount(c);return;}}return _s.apply(this,arguments);};}
DET.prompt.push(()=>{if(RIDE.c)return '<span class="kbd">Shift</span> Gallop &nbsp; <span class="kbd">Space</span> Jump &nbsp; <span class="kbd">V</span> Get off';if(goose.holding&&goose.holding.mass>=1)return null;const c=cowNear();return c&&!INSIDE?'<span class="kbd">V</span> Ride the cow':null;});

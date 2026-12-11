/* =====================================================================
   ANIMAL CONTROL IS ALWAYS OUT
   Chad patrols Westhaven on foot all day (cmode 'patrol'), chasing the town's strays: pigeons, squirrels, rabbits,
   cats, goats (WILD entries with amb:true). He runs one down, it goes in the van (hidden, home after 3–5 minutes),
   and Animal Control posts about it now and then. When the goose's menace reaches level 4 (3 if Linda called)
   he drops everything and the old chase takes over (spawnDale: truck, lines, Grand Theft Goose). When the chase
   ends he walks back to the truck as before, and a minute later he is out on patrol again.
   ===================================================================== */
const ACP={offT:0,n:0};
const ACLINES=['Here, kitty. County business.','Step one: approach calmly. Step two: also calmly.','Squirrel. Squirrel. Not the goose. Squirrel.','You are not in trouble. You are in a net.','Seventeen years. Never lost one.','That one looked at me funny.'];
const ACPOST={pigeon:['Pigeon detained on Main Street. It had a whole crumb.','Pigeon in custody. It will not say who sent it.'],squirrel:['Squirrel apprehended. Released to a different tree. It is furious.','Squirrel caught. Nuts confiscated as evidence.'],
 rabbit:['Rabbit caught in a front yard. It was eating the front yard.','Rabbit in custody. Very soft. Still a suspect.'],cat:['Cat returned to an owner who says it is not their cat. It is their cat.','Cat detained. It did not care.'],goat:['Goat on the loose. Goat no longer on the loose.','Goat recovered. It had eaten a parking ticket.']};
function acTown(){return !G.prison&&(INSIDE||(Math.abs(goose.pos.x)<300&&goose.pos.z>-300&&goose.pos.z<250));}
function acPick(n){let best=null,bd=1e9;for(const a of WILD){if(!a.amb||a.caught||(a.skipT&&G.t<a.skipT))continue;if(inPond(a.pos.x,a.pos.z,1))continue;
  const d=dist(n.pos,a.pos)+Math.random()*25;if(d<bd&&d<160){bd=d;best=a;}}return best;}
function acRelease(a){a.caught=0;a.pos.copy(a.home);a.mesh.g.position.copy(a.home);a.mesh.g.visible=true;}
function acPatrol(n,dt,gd){
 const lv=G.level;if(lv>=4||(lv>=3&&G.chadCalled)){n.acT=null;n.active=false;spawnDale();return;}// the goose: the old chase, from the truck
 if(n.acWait>0){n.acWait-=dt;n.mode='idle';n.spd=0;return;}// paperwork
 let a=n.acT;if(!a||a.caught){a=n.acT=acPick(n);n.acTT=0;}
 if(!a){if(walk(n,ACHQ.x,115.6,n.speed,dt))n.mode='idle';return;}
 n.acTT=(n.acTT||0)+dt;if(n.acTT>45){a.skipT=G.t+240;n.acT=null;return;}// couldn't get to it: try another
 const d=dist(n.pos,a.pos);const w=d<14?a.pos:acStep(n,a.pos);walk(n,w.x,w.z,d<9?n.run*.85:n.speed*1.3,dt);n.mode='walk';
 if(n.sayCD<=0&&gd<25&&Math.random()<dt*.12)sayText(n,pick(ACLINES),false);
 if(d<1.15){a.caught=G.t+rand(180,300);a.mesh.g.visible=false;n.acT=null;n.mode='reach';n.acWait=rand(10,30);ACP.n++;
  if(gd<30)sayText(n,pick(['Got one.','Gotcha. Nice and easy.','In you go.','That’s one for the flowchart.']),true);
  if(ACP.n%3===1)post('Westhaven Animal Control',pick(ACPOST[a.sp]||['Animal detained.']));}}
/* the long way round: along the road graph (15's NAV, the cars' one) toward the node nearest the target, then straight in */
function acStep(n,t){const D=NAV.distFrom(NAV.near(t.x,t.z));let c=n.acN;if(c==null||Math.hypot(NAV.nodes[c].x-n.pos.x,NAV.nodes[c].z-n.pos.z)<1.6||n.acNT>12){const cn=NAV.near(n.pos.x,n.pos.z);
  c=cn;if(Math.hypot(NAV.nodes[cn].x-n.pos.x,NAV.nodes[cn].z-n.pos.z)<1.6){for(const v of NAV.adj[cn])if(D[v]<D[c])c=v;}n.acN=c;n.acNT=0;}
 n.acNT=(n.acNT||0)+1/60;const nd=NAV.nodes[c];if(D[c]<8)return t;return nd;}
{const _d=dale;dale=function(n,dt,gd){if(n.cmode==='patrol')return acPatrol(n,dt,gd);return _d.apply(this,arguments);};}
/* back on patrol a minute after the chase ends (or he loses his truck); never in prison or another county */
DET.tick.push(dt=>{if(!G.started)return;
 for(const a of WILD)if(a.caught&&G.t>a.caught)acRelease(a);
 if(DALE.active){ACP.offT=0;return;}if(!acTown())return;ACP.offT+=dt;if(ACP.offT<60&&G.t>90)return;
 const t=TRUCK.g.visible?TRUCK.pos:{x:ACHQ.x,z:115.6};/* the sidewalk in front of HQ (12-11: the yard wall is gone) */DALE.pos.set(t.x+1.6,0,t.z);DALE.active=true;DALE.h.g.visible=true;DALE.state='hunt';DALE.cmode='patrol';DALE.leaveT=0;DALE.acT=null;ACP.offT=0;});

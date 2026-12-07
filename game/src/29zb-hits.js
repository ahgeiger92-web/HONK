/* ---------- getting hit by something thrown ----------
   bonk (09) used to be words only. Now where it lands matters (the head is the top fifth of them) and so does how
   hard (mass × speed): the head snaps back and a hand goes to it, or they double over; they stagger along the line
   of the throw; something heavy enough, or hard enough to the head, puts them on the ground (blastNPC's ragdoll). */
HCLIPS.headhit=[[0,{}],[.06,{Head:[-40,0,10],Chest:[-18,0,0],ArmL:[-30,0,20],ArmR:[-30,0,-20]}],[.28,{Head:[-18,0,5],Chest:[-10,0,0],ArmR:[-150,0,-20],ElbowR:[-115,0,0],ArmL:[-25,0,20]}],[.95,{Head:[14,0,0],Chest:[8,0,0],ArmR:[-150,0,-20],ElbowR:[-118,0,0]}],[1.6,{}]];
HCLIPS.bodyhit=[[0,{}],[.08,{Chest:[32,0,0],Head:[14,0,0],ArmL:[-40,0,15],ArmR:[-40,0,-15],ElbowL:[-60,0,0],ElbowR:[-60,0,0],ThighL:[-10,0,0],ThighR:[-10,0,0],KneeL:[18,0,0],KneeR:[18,0,0]},-.06],[.5,{Chest:[22,0,0],Head:[10,0,0],ArmL:[-35,0,15],ArmR:[-35,0,-15],ElbowL:[-60,0,0],ElbowR:[-60,0,0],KneeL:[12,0,0],KneeR:[12,0,0]},-.04],[1.15,{}]];
{const _b=bonk;bonk=function(n,o){_b.apply(this,arguments);if(!n||!o||n.rag||n.active===false||n.inCar)return;
  const v=o.vel,sp=Math.hypot(v.x,v.z)||1,hard=(o.mass||.3)*Math.hypot(v.x,v.y,v.z),head=o.pos.y>(n.h2||1.85)*.8;
  sTone(n.pos,head?180:120,head?90:70,.1,'square',.25);
  if(n.h)humanReact(n.h,head?'headhit':'bodyhit','angry',10);
  if(!n.sit)n.knock={x:v.x/sp,z:v.z/sp,v:clamp(hard*(head?.45:.35),.7,3.4),t:.45};
  if(n.role!=='kid'&&(hard>=7||head&&hard>=4.5)&&!n.sit)blastNPC(n,o.pos.x-v.x*.2,o.pos.z-v.z*.2,Math.min(9,hard*.9),`Knocked ${n.name} flat with ${o.name.replace(/^(.*?)'s /,'')}`);};}
{const _u=npcUpdate;npcUpdate=function(n,dt){_u.apply(this,arguments);const k=n.knock;if(!k)return;if(n.rag||n.active===false||n.sit){n.knock=null;return;}
  const f=Math.max(0,k.t/.45);n.pos.x+=k.x*k.v*f*2*dt;n.pos.z+=k.z*k.v*f*2*dt;collide(n.pos,.3,0);k.t-=dt;if(k.t<=0)n.knock=null;};}

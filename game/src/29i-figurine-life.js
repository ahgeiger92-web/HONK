/* =====================================================================
   FIGURINE LIFE · the sidewalk crowd, faces that react, the cel toggle
   ===================================================================== */
/* faces: alarmed while running from you, hurt or chasing; back to their usual face afterwards */
{let ft=0;DET.tick.push(dt=>{ft-=dt;if(ft>0)return;ft=.25;for(const n of NPCS){const h=n.h;if(!h||!h.fig)continue;
 const alarm=n.rag||n.state==='flee'||n.state==='hurt'||n.state==='chase'||(n.reactT||0)>0;figFace(h,alarm?5:h.fig.base);}});}
/* Settings → Cel shading */
{const el=$('sCel');if(el){el.checked=S.cel;el.onchange=e=>setCel(e.target.checked);}}
/* the crowd: ordinary Westhaven, dressed at random, walking the sidewalks. Nobody here has a quest. They have errands. */
const CROWD=[];
{let sd=20251203;const rn=()=>(sd=sd*16807%2147483647)/2147483647,pk=a=>a[Math.floor(rn()*a.length)],rr=(a,b)=>a+rn()*(b-a);
 const PALC={skin:[0xf3d3b8,0xf2d0b5,0xe8b996,0xe0b18f,0xc98d62,0xb57d55,0x8d5a3b,0x6b4226,0x5e3a26],
  shirt:[0xd94f3d,0x3f7fbf,0x4f9a62,0xf2c230,0x8a5bb0,0xf28c28,0xf4f4f4,0x2f3a48,0xe46fa1,0x2bb3a0,0xb5651d,0x7f8c8d,0x9fbdd1,0xc0392b],
  pants:[0x2c4a7a,0x3a3a3a,0x7a5a3a,0x5a6b4a,0x8a8a86,0x23324d,0xcbb998,0x2b2b2b],hair:[0x2a1d14,0x5a3418,0xc9a040,0x8a8a86,0xd8d8d8,0x9a3b1a,0x111111,0x6b4a2f,0xe3c77a],
  shoes:[0x2a2522,0xf6f6f6,0x7a4a2a,0xd94f3d,0x2b3138,0x111111],jacket:[0x2f3a48,0x7a5a3a,0x4a5236,0x8e2b2b,0x1d2b44,0xc8b48a]};
 const NAMES=['Deb','Phil','Marisol','Ken','Trudy','Raj','Bev','Hector','Lorna','Stu','Ingrid','Marv','Wendell','Paula','Cliff','Yolanda','Gord','Bettina','Luis','Fran','Norm','Agnes'];
 const LOOP=[[40.5,-30.5,0],[40.5,30.5,0],[-40.5,30.5,0],[-40.5,-30.5,0]];
 const ROUTES=[LOOP,[...LOOP].reverse(),LOOP.slice(2).concat(LOOP.slice(0,2)),[...LOOP].reverse().slice(1).concat([[...LOOP].reverse()[0]]),
  [[44,-30.3,3],[86,-30.3,4]],[[86,-30.3,2],[44,-30.3,5]],[[98,-28.8,3],[118,-28.8,3]],[[-140,-31,4],[-62,-31,2]],[[-66,-21.5,3],[-146,-21.5,3]],
  [[40.5,-30.5,2],[86,-30.3,4],[40.5,-30.5,0],[40.5,30.5,0]],[[-40.5,-30.5,0],[-62,-31,3],[-40.5,-30.5,0],[-40.5,30.5,2]]];
 for(let i=0;i<20;i++){const kid=rn()<.12,fem=rn()<.5;
  const st=pk(['short','short','short','bob','bald','curly','long','mullet']),look={skin:pk(PALC.skin),shirt:pk(PALC.shirt),pants:pk(PALC.pants),shoes:pk(PALC.shoes),hair:pk(PALC.hair),
   hairStyle:st==='bald'&&kid?'short':st,mood:pk(['grump','grump','neutral','neutral','smile'])};
  if(rn()<.25)look.short=true;if(rn()<.1&&!kid)look.shorts=true;if(rn()<.18)look.cap=pk(PALC.shirt);if(rn()<.16)look.glasses=pk([0x222222,0x8a5a2a,0xb0b0b0]);
  if(rn()<.14&&!kid)look.jacket=pk(PALC.jacket);if(!kid&&!fem&&rn()<.18)look.beard=true;if(!kid&&!fem&&rn()<.15)look.mustache=look.hair;
  if(fem&&rn()<.3)look[rn()<.5?'bun':'pony']=true;if(rn()<.1&&!kid)look.tie=pk([0x8e2b2b,0x1d2b44,0x4f9a62]);
  if(kid)look.scale=rr(.58,.66);
  const r=ROUTES[i%ROUTES.length].map(p=>[p[0]+rr(-.4,.4),p[1]+rr(-.4,.4),p[2]+(p[2]?rr(0,3):0)]);
  addNPC('px'+i,NAMES[i%NAMES.length],kid?'kid':'neighbor',look,r,{speed:kid?rr(1.1,1.5):rr(.9,1.3),run:kid?3.2:rr(3.2,4),tol:rr(4,7),h2:kid?1.2:1.85,
   vkey:kid?'grunt_kid':fem?'grunt_f':'grunt_m',vidx:Math.floor(rn()*(fem?5:7)),vrate:rr(.85,1.15),voice:kid?330:fem?rr(210,240):rr(110,140)});
  const n=NPCS[NPCS.length-1];if(!n.lines)n.lines={};n.extra=true;
  {const k=Math.floor(rn()*r.length),q=r[k],q2=r[(k+1)%r.length],t=rn();n.pos.set(q[0]+(q2[0]-q[0])*t,0,q[1]+(q2[1]-q[1])*t);n.ri=(k+1)%r.length;n.waitT=0;n.h.g.position.copy(n.pos);}if(kid)n.h2=1.2;CROWD.push(n);}}

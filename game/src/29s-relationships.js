/* ---------- open world, part 2: residents have each other, and things happen to them ----------
   SAVE.lv.c: couples between residents ('a-b' by resident index): married (seeded from households), dating, engaged.
   Every morning (lvDay) the town moves on: someone starts seeing someone, couples go on dates (both to the same
   bar or club that evening), get engaged, marry two days later on the riverside lawn by Pike's Landing, or split up.
   Off-screen relatives die (deadpan, of old age) and are buried at Eastlawn the next morning: the family and their
   friends stand at a new headstone in the new section (ANXPLOTS) you can read afterwards. Promotions and babies
   go in the Gazette. Events change residents' plans for the day (twnPlan wrapper), so you can go and watch.
   The goose: be there quietly for 45 s and they remember you came; cause chaos there and they remember that.
   Ruin two dates and the couple splits, and both of them know why. */
if(!SAVE.lv)SAVE.lv={c:{},ev:[],day:0,mv:{},st:[],baby:{},n:0};
const LV=SAVE.lv;
const lvKey=(a,b)=>a.i<b.i?a.i+'-'+b.i:b.i+'-'+a.i;
const lvR=i=>TWN.find(r=>r.i===+i);
const LVAD=TWN.filter(r=>!r.kid);
const LVWED={x:220,z:45};
if(!LV.init){LV.init=1;withSeed('lv-init',()=>{const byH=new Map();for(const r of LVAD){if(!byH.has(r.home))byH.set(r.home,[]);byH.get(r.home).push(r);}
 for(const L of byH.values())if(L.length>=2&&Math.random()<.8)LV.c[lvKey(L[0],L[1])]={s:'married',d:0};});}
for(const i in LV.mv){const r=lvR(i),h=TWN.find(q=>q.home.i===LV.mv[i]);if(r&&h)r.home=h.home;}
function lvCouple(r){for(const k in LV.c){const [a,b]=k.split('-').map(Number);if(a===r.i||b===r.i)return {o:lvR(a===r.i?b:a),c:LV.c[k],k};}return null;}
function lvNews(t){post('Westhaven Neighbors (Admin)',t);}
/* who goes to what */
function lvWho(e){if(e.k==='date')return [e.a,e.b];if(e.k==='wedding')return e.who;if(e.k==='funeral')return e.who;return [];}
function lvSpot(e,j){if(e.k==='wedding'){if(j<2)return [LVWED.x-.6+j*1.2,LVWED.z+1.3];const k=j-2,row=Math.floor(k/6);return [LVWED.x-4+(k%6)*1.6,LVWED.z+3.4+row*1.6];}
 if(e.k==='funeral'){const P=ANXPLOTS[e.plot%ANXPLOTS.length];return [P.x-2.2+(j%5)*1.1,P.z+2.4+Math.floor(j/5)*1.2];}return null;}
{const _tp=twnPlan;twnPlan=function(r){const fresh=r.planDay!==G.day;const P=_tp.apply(this,arguments);if(!fresh)return P;
  for(const e of LV.ev){if(e.d!==G.day)continue;const W=lvWho(e),j=W.indexOf(r.i);if(j<0)continue;
   const at=t=>{let b=P[0];for(const q of P)if(q[0]<=t)b=q;return b;};const resume=at(e.t1).slice(1);
   for(let i=P.length-1;i>=0;i--)if(P[i][0]>=e.t0-.8&&P[i][0]<e.t1)P.splice(i,1);
   if(e.k==='date')P.push([e.t0-.6,'go',e.place]);else{const key='lv'+e.id+'_'+r.i,s=lvSpot(e,j);TWN_STROLL[key]=[[s[0],s[1],1e6]];P.push([e.t0-.8,'stroll',key]);}
   P.push([e.t1,...resume]);P.sort((a,b)=>a[0]-b[0]);}
  return r.plan=P;};}
/* the morning roll */
const LVREL=[['Great-uncle','Grandpa','Uncle','Cousin'],['Great-aunt','Grandma','Aunt','Cousin']],LVFIRST=[['Reginald','Eustace','Thaddeus','Cornelius','Mortimer','Clement'],['Mildred','Bernice','Opal','Hazel','Agatha','Ida']],
 LVFROM=['of Duluth','of Tucson','of Sheboygan','who sold insurance','who once shook hands with a weatherman','who had a boat','of no fixed address'],
 LVEP=['HE KEPT THE RECEIPTS.','SHE WAS RIGHT ABOUT THE GUTTERS.','GONE FISHING. FOR GOOD.','HE NEVER LIKED GEESE. THIS IS NOT RELATED.','BELOVED. PUNCTUAL. LOUD.','SHE LEFT THE PORCH LIGHT ON.','HE SAID HE’D BE RIGHT BACK.','SHE WON THE CHILI COOK-OFF. TWICE. DISPUTED.'];
function lvDay(){const d=G.day||1;if(LV.day===d)return;LV.day=d;
 withSeed('lv'+d,()=>{const R=Math.random;
  for(const e of LV.ev){if(e.d>=d||e.done)continue;e.done=1;
   if(e.k==='wedding'){const c=LV.c[e.key];if(c){c.s='married';const a=lvR(e.a),b=lvR(e.b);
     if(a&&b&&a.home!==b.home){const na=TWN.filter(q=>q.home===a.home).length,nb=TWN.filter(q=>q.home===b.home).length;const mv=na<=nb?a:b,to=mv===a?b:a;mv.home=to.home;LV.mv[mv.i]=to.home.i;}
     twnNews(`${a.full} and ${b.full} were married by the river at Pike’s Landing. ${e.goose==='ruined'?'A goose was there. It is all anyone is talking about. The vows were not heard.':e.goose==='came'?'A goose attended, stood near the back and was, for once, no trouble.':'The weather held.'}`);}}
   if(e.k==='funeral')twnNews(`${e.name}, ${e.rel} of the ${plural_(e.fam)}, was laid to rest at Eastlawn. ${e.goose==='ruined'?'A goose honked during the eulogy. It was the only part anyone remembers.':e.goose==='came'?'A goose attended. It bowed its head. It always does, but still.':'It was a nice service.'}`);
   if(e.k==='date'){const c=LV.c[e.key];if(c&&e.goose==='ruined')c.bad=(c.bad||0)+1;}}
  LV.ev=LV.ev.filter(e=>e.d>=d-1);
  const busy=new Set();for(const e of LV.ev)if(e.d>d)for(const i of lvWho(e))busy.add(i);
  for(const k of Object.keys(LV.c)){const c=LV.c[k];if(c.s==='married'||c.s==='engaged')continue;const [a,b]=k.split('-').map(lvR);if(!a||!b){delete LV.c[k];continue;}
   if((c.bad||0)>=2||R()<.06){delete LV.c[k];if((c.bad||0)>=2){for(const r of [a,b])remember(r.n,-10,'ruined us');lvNews(`${a.first} and ${b.first} have broken up. Both of them have said, separately, the word “goose.”`);}
     else lvNews(`${a.first} and ${b.first} are “taking some time.” ${a.first} is taking it at the tavern.`);continue;}
   if(d-c.d>=3&&R()<.3&&!LV.ev.some(e=>e.k==='wedding'&&e.d===d+2)){c.s='engaged';c.w=d+2;const who=[a.i,b.i];for(const r of [a,b])for(const p of r.pals)if(!p.kid&&!who.includes(p.i)&&who.length<14)who.push(p.i);
     LV.ev.push({id:++LV.n,k:'wedding',d:d+2,t0:15,t1:17,a:a.i,b:b.i,key:k,who});lvNews(`${a.first} and ${b.first} are ENGAGED. The wedding is the day after tomorrow, 3 PM, on the lawn by Pike’s Landing. Everyone is invited. Everyone.`);continue;}
   if(R()<.6&&!busy.has(a.i)&&!busy.has(b.i)){const place=pick(TWN_OUT.filter(id=>TWNP[id]&&twnOpenAt(id,19.5)))||'tavern';LV.ev.push({id:++LV.n,k:'date',d:d+1,t0:19,t1:21.5,a:a.i,b:b.i,key:k,place});}}
  const single=LVAD.filter(r=>!lvCouple(r));const dating=Object.values(LV.c).filter(c=>c.s==='dating').length;
  if(dating<3&&single.length>1&&R()<.5){const a=pick(single),L=single.filter(r=>r!==a&&r.home!==a.home);if(L.length){const b=pick(L);LV.c[lvKey(a,b)]={s:'dating',d};
    lvNews(pick([`Spotted: ${a.first} and ${b.first} sharing one basket of fries. We’re not saying anything. We’re saying something.`,`${a.first} was seen holding a door for ${b.first} for a full eleven seconds. Developing.`,`Is ${a.first} seeing ${b.first}? ${a.first} says no. ${b.first} says “no” with a different face.`]));}}
  if(R()<.18&&!LV.ev.some(e=>e.k==='funeral'&&!e.done)&&LV.st.length<ANXPLOTS.length){const r=pick(LVAD),fam=TWN.filter(q=>q.home===r.home);const sx=R()<.5?0:1,name=`${pick(LVFIRST[sx])} ${r.home.last}`,rel=pick(LVREL[sx]),from=pick(LVFROM);const b=1918+Math.floor(R()*24);
   const plot=LV.st.length;LV.st.push({plot,name:name.toUpperCase(),dates:`${b} – ${b+78+Math.floor(R()*16)}`,ep:pick(LVEP)});lvStone(LV.st[plot]);
   const who=fam.map(q=>q.i);for(const p of r.pals)if(!p.kid&&!who.includes(p.i)&&who.length<10)who.push(p.i);
   LV.ev.push({id:++LV.n,k:'funeral',d:d+1,t0:10,t1:11.5,plot,name,rel:rel.toLowerCase(),fam:r.home.last,who});twnNews(`${rel} ${name}, ${from}, has died, of being 9${Math.floor(R()*7)}. The service is tomorrow at 10 AM at Eastlawn Cemetery. The family asks for no flowers and no geese.`);}
  if(R()<.25){const r=pick(LVAD.filter(q=>q.job&&TWNP[q.job]));if(r){const P=TWNP[r.job];twnNews(pick([`${r.full} has been promoted to assistant manager at ${P.name}. ${cap_(P.name)} has never had a manager. ${r.first} is assisting no one, with authority.`,`${r.full} is Employee of the Month at ${P.name}. It is the third time. There are two employees.`,`${r.full} got a raise at ${P.name}. A small one. ${r.first} has already told everyone.`]));}}
  {const M=Object.keys(LV.c).filter(k=>LV.c[k].s==='married');if(M.length&&R()<.06){const [a,b]=pick(M).split('-').map(lvR);if(a&&b&&!LV.baby[a.home.i]){const nm=pick(['Gerald','Bev','Pip','Duncan','Opal','Ruth','Theo','Marjorie','Walt','Hank']);LV.baby[a.home.i]={n:nm,d};
    twnNews(`${a.first} and ${b.first} ${a.home.last} welcomed a baby, ${nm}, 7 lb 2 oz. ${nm==='Gerald'?'Not that Gerald. A different Gerald. Smaller.':'Mother and baby are doing well. The father is doing his best.'}`);}}}
 });persist();}
DET.slow.push(()=>{if(!G.prison)lvDay();});
/* headstones in the new section */
function lvStone(s){const P=ANXPLOTS[s.plot%ANXPLOTS.length];if(!P)return;const m=M(0xd6d2ca,{roughness:.95});const g=new THREE.Group();g.position.set(P.x,0,P.z);scene.add(g);
 box(.75,.85,.18,m,0,.425,0,g);const t=cyl(.375,.375,.18,m,0,.85,0,g,14);t.rotation.x=Math.PI/2;t.scale.set(1,1,.75);const fl=sph(.16,M(0xd84b6a),.25,.08,.5,g,8,6);fl.scale.y=.5;
 box(.9,.05,1.8,M(0x6a5038,{roughness:1}),0,.03,1.1,g);addCol(P.x-.38,P.x+.38,P.z-.1,P.z+.1,.95).noStand=true;ANXSTONES.push({x:P.x,z:P.z,ep:[s.name,s.dates,s.ep]});}
for(const s of LV.st)lvStone(s);
/* props: the wedding arch and chairs, the funeral canopy */
const LVP={wed:new THREE.Group(),fun:new THREE.Group()};scene.add(LVP.wed,LVP.fun);LVP.wed.visible=LVP.fun.visible=false;
{const g=LVP.wed,w=M(0xf4f2ec,{roughness:.6}),fl=[M(0xf2a6b8),M(0xf4f2ec),M(0xe8c86a)];g.position.set(LVWED.x,0,LVWED.z);
 for(const s of [-1,1])box(.12,2.4,.12,w,s*1.1,1.2,-.4,g);const ar=mesh(new THREE.TorusGeometry(1.1,.07,8,20,Math.PI),w,0,2.4,-.4,g);
 for(let i=0;i<9;i++){const a=i/8*Math.PI;sph(.14,fl[i%3],Math.cos(a)*1.1,2.4+Math.sin(a)*1.1,-.4,g,8,6);}
 for(let row=0;row<2;row++)for(let k=0;k<6;k++){const x=-4+k*1.6,z=3.4+row*1.6;box(.45,.06,.45,w,x,.45,z+.25,g);box(.45,.5,.05,w,x,.7,z+.48,g);for(const [dx,dz] of [[-.2,.05],[.2,.05],[-.2,.45],[.2,.45]])box(.04,.45,.04,w,x+dx,.22,z+dz,g);}
 box(.6,1.1,.5,M(0x8a6a48),0,.55,-1.2,g);}
{const g=LVP.fun,c=M(0x2f4a3a,{roughness:.9}),p=M(0x8a8680);for(const [x,z] of [[-2.6,1.2],[2.6,1.2],[-2.6,4.2],[2.6,4.2]])cyl(.05,.05,2.4,p,x,1.2,z,g,6);box(5.6,.08,3.4,c,0,2.42,2.7,g);
 for(const s of [-1,1]){const v=box(5.6,.35,.04,c,0,2.25,2.7+s*1.7,g);}}
/* the goose at an event */
function lvActive(){const t=G.time;for(const e of LV.ev){if(e.d!==G.day||t<e.t0-.1||t>e.t1)continue;let x,z;
  if(e.k==='wedding'){x=LVWED.x;z=LVWED.z+2;}else if(e.k==='funeral'){const P=ANXPLOTS[e.plot%ANXPLOTS.length];x=P.x;z=P.z+2;}else{const a=lvR(e.a);if(!a)continue;if(INSIDE&&INSIDE.id===e.place&&a.at===e.place){x=goose.pos.x;z=goose.pos.z;}else if(a.n.h.g.visible){x=a.n.pos.x;z=a.n.pos.z;}else continue;}
  return {e,x,z};}return null;}
{const _ch=chaos;chaos=function(pts,text,pos){const r=_ch.apply(this,arguments);const A=lvActive();if(A&&!A.e.goose&&pos&&Math.hypot(pos.x-A.x,pos.z-A.z)<(A.e.k==='date'?10:18)){const e=A.e;e.goose='ruined';
   const what=e.k==='wedding'?'ruined our wedding':e.k==='funeral'?`honked at ${e.name}’s funeral`:'ruined our date';for(const i of lvWho(e)){const q=lvR(i);if(q)remember(q.n,e.k==='date'?-12:-20,what);}
   toast(e.k==='wedding'?'<em>Speak now.</em>You did. Loudly. Nobody will forget this wedding, which was not the plan.':e.k==='funeral'?'<em>At a funeral.</em>The minister stops. Everyone turns. Great. Now you’re the eulogy.':'<em>Date night.</em>It was going well. It is not going well now.','bad');persist();}return r;};}
DET.tick.push(dt=>{const d=G.day,t=G.time;LVP.wed.visible=LV.ev.some(e=>e.k==='wedding'&&e.d===d&&t>11&&t<18);
 const f=LV.ev.find(e=>e.k==='funeral'&&e.d===d&&t>8&&t<12.5);LVP.fun.visible=!!f;if(f){const P=ANXPLOTS[f.plot%ANXPLOTS.length];LVP.fun.position.set(P.x,0,P.z);}
 const A=lvActive();if(!A||A.e.goose||A.e.k==='date'||G.prison||INSIDE)return;if(Math.hypot(goose.pos.x-A.x,goose.pos.z-A.z)>14)return;const e=A.e;e.att=(e.att||0)+dt;
 if(e.att>=45){e.goose='came';for(const i of lvWho(e)){const q=lvR(i);if(q)remember(q.n,6,null,e.k==='wedding'?'came to our wedding':`came to ${e.name}’s funeral`);}
  toast(e.k==='wedding'?'<em>You came.</em>You stood at the back and didn’t eat the cake. They noticed. They’ll remember.':'<em>You came.</em>You stood with the family and didn’t honk. It meant more than it should have.');persist();}});
/* the prompt line says who they're with */
{const _tw=twnWhat;twnWhat=function(r){const s=_tw.apply(this,arguments);const C=lvCouple(r);if(!C||!C.o)return s;const o=C.o.first,c=C.c;
  const tag=c.s==='married'?`married to ${o}`:c.s==='engaged'?`engaged to ${o} (wedding ${c.w===G.day?'today':c.w===G.day+1?'tomorrow':'soon'})`:`seeing ${o}`;const b=LV.baby[r.home.i];return `${s} · ${tag}${b&&c.s==='married'?` · new baby (${b.n})`:''}`;};}

/* ---------- the living town, stage 3: word gets around ----------
   When you do something to a resident, it becomes a rumor (SAVE.rum). Residents who are in the same place
   (the tavern, the laundromat, the same house at night) pass it on, and close contacts (household, coworkers,
   a couple of friends each: r.pals) hear about it on the phone in the evening. Hearing it moves how they feel
   about you, a bit, and they'll bring it up.
   Consequences: someone you hurt avoids the place it happened for two days; run someone over and they call in
   sick tomorrow; rob a store while someone's on shift and they may be let go, and somebody else gets the job.
   It all goes in the Gazette (TOWN NOTES). */
for(const [k,v] of [['rum',[]],['twnJob',{}],['twnSick',{}],['twnNews',[]],['twnFire',{}],['twnHire',[]],['twnCF',{}]])if(SAVE[k]===undefined)SAVE[k]=v;
for(const r of TWN){r.pals=new Set();r.wasWorker=r.arch==='worker'||r.arch==='owl';}
withSeed('twn-pals',()=>{for(const a of TWN)for(const b of TWN){if(a!==b&&(a.home===b.home||(a.job&&a.job===b.job)))a.pals.add(b);}
 for(const a of TWN)for(let k=0;k<2;k++){const b=pick(TWN);if(b!==a){a.pals.add(b);b.pals.add(a);}}});
function twnNews(t){SAVE.twnNews.push({d:G.day,t});if(SAVE.twnNews.length>40)SAVE.twnNews.shift();post('Westhaven Gazette',t);persist();}
{const _gz=gazette;gazette=function(){const s=_gz();const d=(G.day||1)-1;const N=SAVE.twnNews.filter(x=>x.d===d).map(x=>x.t);return N.length?s.replace('ALSO INSIDE:','TOWN NOTES: '+N.join(' ')+'\n\nALSO INSIDE:'):s;};}
/* rumors */
const RUMW=[[/ran me over|knocked me flat/,12],[/robbed us/,10],[/got me fired/,10],[/took my/,5],[/soaked|bit me/,3],[/honked at me/,2]];
function twnThird(r,t){const P=TWNP[r.job];return t.replace(/\bus at work\b/,P?P.name:'the place they work').replace(/\bmy\b/g,r.first+'’s').replace(/\bme\b/g,r.first);}
function twnPlaceNear(r){if(r.at&&r.at!=='home')return r.at;const n=r.n;let b=null,bd=25;for(const id in TWNP){const P=TWNP[id];const d=Math.hypot(P.front.x-n.pos.x,P.front.z-n.pos.z);if(d<bd){bd=d;b=id;}}return b;}
function twnRumor(r,s,text,w){SAVE.rum.push({s,w,t:twnThird(r,text),src:r.i,d:G.day,k:[r.i]});if(SAVE.rum.length>14)SAVE.rum.shift();persist();}
function twnLearn(r,R,teller){if(R.k.includes(r.i))return;R.k.push(r.i);if(r.i===R.src)return;const n=r.n,cur=relOf(n);let d=R.s*R.w*.35;if(d<0&&cur+d<-45)d=Math.min(0,-45-cur);relAdd(n,d,true);
 const m=SAVE.mem[n.id]||(SAVE.mem[n.id]={});m.heard=R.t;m.heardS=R.s;m.heardD=G.day;m.heardFrom=teller?teller.first:'Someone';}
const RUMSEEN={},rumKey=r=>{const m=SAVE.mem[r.n.id];return m?(m.bad||'')+m.badD+'|'+(m.good||'')+m.goodD:'|';};for(const r of TWN)RUMSEEN[r.i]=rumKey(r);
{let rt=0,st=0,lastDay=G.day,phoned=-1;DET.tick.push(dt=>{if(G.prison||!G.started)return;rt-=dt;st-=dt;
 if(rt<=0){rt=1;// new memories become rumors
  for(const r of TWN){const m=SAVE.mem[r.n.id];if(!m)continue;const key=rumKey(r);const old=RUMSEEN[r.i]||'|';RUMSEEN[r.i]=key;if(old===key)continue;
   const [ob,og]=old.split('|');
   if(m.bad&&m.badD===G.day&&(m.bad+m.badD)!==ob){m.badAt=twnPlaceNear(r);const w=(RUMW.find(([re])=>re.test(m.bad))||[0,3])[1];twnRumor(r,-1,m.bad,w);}
   if(m.good&&m.goodD===G.day&&(m.good+m.goodD)!==og&&!/gutters/.test(m.good))twnRumor(r,1,m.good,6);
   if(relOf(r.n)>=60&&!SAVE.twnCF[r.i]){SAVE.twnCF[r.i]=1;twnNews(pick([`${r.full} says the goose is “honestly, a good listener.”`,`${r.full} and the goose are, quote, “close.” Neighbors have questions.`,`${r.full} reports a friendship with a goose. “It brings me things,” ${r.first} says.`]));}}}
 if(st<=0){st=4;// people in the same place talk
  const live=SAVE.rum.filter(R=>G.day-R.d<=3);if(live.length){const grp={};for(const r of TWN){if(!r.at)continue;const k=r.at==='home'?'h'+r.home.i:r.at;(grp[k]=grp[k]||[]).push(r);}
   for(const k in grp){const g=grp[k];if(g.length<2)continue;for(const R of live){const know=g.filter(r=>R.k.includes(r.i));if(!know.length)continue;for(const r of g)if(!R.k.includes(r.i)&&Math.random()<(k==='tavern'?.8:.4))twnLearn(r,R,pick(know));}}}}
 // the evening phone calls
 if(G.time>=20.5&&phoned!==G.day){phoned=G.day;for(const R of SAVE.rum){if(G.day-R.d>2||R.w<8)continue;R.ph=R.ph||[];for(const i of [...R.k]){if(R.ph.includes(i))continue;const r=TWN[i];if(r)for(const q of r.pals)if(!R.k.includes(q.i)&&Math.random()<.35){twnLearn(q,R,r);R.ph.push(q.i);}}}persist();}/* only the big stuff, and only from people who heard it in person */
 // a new day: firings and hirings
 if(G.day!==lastDay){lastDay=G.day;twnNewDay();}});}
/* honking at people indoors counts as something to talk about */
DET.honk.push(()=>{const I=PTRN.cur;if(!I||!I.crowd)return;for(const p of I.crowd){if(!p.res||Math.hypot(p.pos.x-goose.pos.x,p.pos.z-goose.pos.z)>5)continue;const m=SAVE.mem[p.res.n.id]||(SAVE.mem[p.res.n.id]={});if(!m.bad||G.day-m.badD>2){m.bad=`honked at me in ${I.name}`;m.badD=G.day;}}});
/* robbing a store with someone on shift */
{const _rh=robHeat;robHeat=function(id,masked){for(const r of TWN)if(r.job===id&&r.at===id&&hrand(G.day,r.i,31)<.5)SAVE.twnFire[r.i]=G.day;return _rh.call(this,id,masked);};}
function twnNewDay(){
 for(const i in SAVE.twnFire){const d=SAVE.twnFire[i];if(d>=G.day)continue;delete SAVE.twnFire[i];const r=TWN[i];if(!r||!r.job)continue;const P=TWNP[r.job];
  SAVE.twnJob[r.i]='none';r.planDay=-1;remember(r.n,-20,'got me fired');SAVE.twnHire.push({id:r.job,d:G.day+1,not:r.i});
  twnNews(`${P?P.name:'A local business'} lets ${r.full} go. “There was a goose,” says management. “There’s always a goose.”`);}
 const hired=new Set();SAVE.twnHire=SAVE.twnHire.filter(h=>{if(h.d>G.day)return true;const C=TWN.filter(r=>!r.kid&&r.i!==h.not&&!hired.has(r.i)&&(SAVE.twnJob[r.i]==='none'||(SAVE.twnJob[r.i]===undefined&&!r.job&&r.arch==='retiree')));if(!C.length)return false;
  const c=C[Math.floor(hrand(G.day,h.d+SAVE.twnHire.indexOf(h),57)*C.length)];hired.add(c.i);SAVE.twnJob[c.i]=h.id;c.planDay=-1;const P=TWNP[h.id];
  twnNews(`${P?P.name:'A local business'} welcomes new hire ${c.full}. “I’ve met the goose,” ${c.first} says. “We’re fine.”`);return false;});
 persist();}
/* plans: job changes, sick days, and staying away from where it happened */
{const _tp=twnPlan;twnPlan=function(r){if(r.planDay===G.day)return r.plan;
 const j=SAVE.twnJob[r.i];if(j!==undefined){if(j==='none'){r.job=null;r.between=true;if(r.arch!=='kid')r.arch='retiree';}else{r.job=j;r.between=false;r.arch='worker';}}
 const m=SAVE.mem[r.n.id]||{};
 if(!r.kid&&/ran me over|knocked me flat/.test(m.bad||'')&&G.day-m.badD===1){r.planDay=G.day;r.sick=true;r.plan=[[0,'home']];
  if(!SAVE.twnSick[r.i+':'+G.day]){SAVE.twnSick[r.i+':'+G.day]=1;twnNews(`${r.full} calls in sick. “It was a goose,” ${r.first} tells the Gazette. “I’m not going into it.”`);}return r.plan;}
 r.sick=false;const P=_tp(r);
 if(m.badAt&&G.day-m.badD<=2)for(const b of P)if(b[1]==='go'&&b[2]===m.badAt&&b[2]!==r.job){b[1]='stroll';b[2]=pick(['pond','ring']);}
 if(r.between){const b=P.find(b=>b[1]==='go'&&b[0]>9&&b[0]<12);if(b)b[2]='cityhall';}
 return P;};}
{const _tw=twnWhat;twnWhat=function(r){const s=_tw(r);if(r.sick)return 'home sick · '+s.replace(/^retired\. Very\. · /,'');if(r.between)return s.replace(/^retired\. Very\./,'between jobs (thanks to the goose)');return s;};}
/* overheard */
const RUMSAY={bad:[t=>`Is that the goose that ${t}?`,t=>`That’s the one. It ${t}.`,(t,f)=>`${f} told me you ${t.replace(/^/,'')}.`,t=>`I heard you ${t}.`],good:[(t,f)=>`${f} says you’re alright.`,t=>`I heard you ${t}. That’s nice.`]};
function rumLine(n){const m=memOf(n);if(!m.heard||G.day-m.heardD>4)return null;return pick(RUMSAY[m.heardS<0?'bad':'good'])(m.heard,m.heardFrom||'Someone');}
{let gt=0;DET.tick.push(dt=>{gt-=dt;if(gt>0||G.prison||INSIDE||!G.started||G.dlg)return;gt=.5;
 for(const r of TWN){const n=r.n;if(n.active===false||n.state!=='route'||n.sit)continue;if(Math.hypot(n.pos.x-goose.pos.x,n.pos.z-goose.pos.z)>6||G.t<(n.memT||0))continue;
  const t=tierOf(relOf(n));if(t!=='Stranger')continue;const L=rumLine(n);if(!L)continue;n.memT=G.t+rand(25,45);sayText(n,L,true);n.state='react';n.stateT=1.5;}});}
/* in a room: whoever's heard something whispers it to the table */
{let lastI=null,wt=0;DET.tick.push(dt=>{const I=PTRN.cur;if(I!==lastI){lastI=I;wt=2.6;return;}if(!I||wt<=0)return;wt-=dt;if(wt>0)return;
 const k=(I.crowd||[]).filter(p=>p.res&&rumLine(p.res.n)&&['sit','stand','queue'].includes(p.st));if(k.length){const p=pick(k);sayText(p,rumLine(p.res.n),true);}});}

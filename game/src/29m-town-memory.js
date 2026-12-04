/* ---------- the living town, stage 2: people remember ----------
   Everyone already has a score with the goose (SAVE.rel, relAdd, tiers in 29). This adds what they remember:
   the worst and the best thing you've done to them (SAVE.mem[id] = {bad, good}), more things that count,
   and residents acting on it: enemies confront you by name and sometimes come for you, the wary cross the street,
   friends say hello, close friends slip you bread. At work, a resident who can't stand you throws you out.
   A store you robbed on camera bars its door for two days. */
for(const [k,v] of [['mem',{}],['barred',{}],['twnGift',{}]])if(SAVE[k]===undefined)SAVE[k]=v;
function memOf(n){return (n&&SAVE.mem[n.id])||{};}
function remember(n,d,bad,good){if(!n||!n.id||n.role==='animal')return;relAdd(n,d,true);const m=SAVE.mem[n.id]||(SAVE.mem[n.id]={});
 if(bad){m.bad=bad;m.badD=G.day;}if(good){m.good=good;m.goodD=G.day;}persist();}
const twnRes=n=>n&&n.res?TWN.find(r=>r.n===n):null;
/* the things that count */
{const _kn=knockNPC;knockNPC=function(n,...a){const m=SAVE.mem[n.id]||(SAVE.mem[n.id]={});m.bad=DRV.car?'ran me over':'knocked me flat';m.badD=G.day;return _kn.call(this,n,...a);};}
{const _sk=soakNPC;soakNPC=function(n,...a){if((n.wetCD||0)<=0&&n.role!=='animal'){const m=SAVE.mem[n.id]||(SAVE.mem[n.id]={});if(!m.bad||m.badD!==G.day)m.bad='soaked me',m.badD=G.day;}return _sk.call(this,n,...a);};}
{const _sc=startChase;startChase=function(n,mode,obj){if(mode==='retrieve'&&obj&&obj.name&&n.active!==false&&n.role!=='animal'){const m=SAVE.mem[n.id]||(SAVE.mem[n.id]={});m.bad=`took my ${obj.name.replace(/^(the|a|an)\s+/i,'').replace(/^[^’']+[’']s\s+/,'').toLowerCase()}`;m.badD=G.day;relAdd(n,-3,true);}return _sc.call(this,n,mode,obj);};}
DET.peckNPC.push(n=>{if(n.role!=='animal')remember(n,-2,'bit me');});
{const _gf=giftNPC;giftNPC=function(n){const o=goose.holding;if(o){const mine=o.owner===n.id,nm=o.name.replace(/^(the|a|an)\s+/i,'').toLowerCase();const m=SAVE.mem[n.id]||(SAVE.mem[n.id]={});m.good=mine?`brought back my ${nm.replace(/^[^’']+[’']s\s+/,'')}`:`gave me ${/^[aeiou]/.test(nm)?'an':'a'} ${nm}`;m.goodD=G.day;if(mine&&m.bad&&m.bad.startsWith('took my'))m.bad=null;}return _gf.call(this,n);};}
{const _ch=chatNPC;chatNPC=function(n){const m=SAVE.mem[n.id]||(SAVE.mem[n.id]={});if(!m.good)m.good='listened to me talk about gutters';return _ch.call(this,n);};}
/* robbing a store: the people who work there remember; on camera, the door is barred for two days */
{const _rh=robHeat;robHeat=function(id,masked){for(const r of TWN)if(r.job===id)remember(r.n,masked?-8:-25,masked?'robbed us at work. Probably':'robbed us at work');if(!masked&&TWNP[id]&&TWNP[id].I&&TWNP[id].I.kind==='biz')SAVE.barred[id]=G.day;return _rh.call(this,id,masked);};}
{const _bd=bizDoor;bizDoor=function(I){const d=SAVE.barred[I.id];if(d!==undefined&&G.day-d<2&&bizOpen(I)){const own=BIZOWN.find(a=>a.I===I);
  showDlg(I.name,`The door won’t open. ${own?esc(own.name)+' has':'Someone has'} wedged a chair under the handle. There’s a sign in the window: NO GEESE. It’s a drawing of you. It’s a good likeness.`,
   [[`Slide $40 under the door (an apology)`,()=>{if(!spendCash(40,I.name))return;delete SAVE.barred[I.id];persist();toast(`<em>${esc(I.name)}</em>The chair scrapes. The door opens about an inch. Then all the way.`);}],['Leave',()=>{}]]);return;}
 return _bd.call(this,I);};}
/* how they say it */
const MEMSAY={
 Enemy:[b=>`You. You ${b}.`,b=>`That’s the goose that ${b}.`,b=>`I haven’t forgotten. You ${b}.`,()=>'Oh, it’s YOU.',()=>'Don’t. Just don’t.'],
 Wary:[b=>`Stay over there. You ${b}.`,()=>'I’m just going to… walk over here.',()=>'Nope.',b=>`Last time you ${b}.`],
 Acquaintance:[()=>'Oh hey, goose.',()=>'Morning.',()=>'Hey, it’s you.'],
 Friend:[g=>`Hey! You ${g}. Still thinking about it.`,()=>'Goose! Hey!',()=>'There’s my guy.',g=>`Remember when you ${g}? Good times.`],
 'Close friend':[()=>'GOOSE!',g=>`You ${g}. Nobody does that anymore.`,()=>'My favorite goose. Don’t tell the ducks.']};
const MEMGIFT=['Saw this and thought of you.','Here. I had extra.','For you. Don’t make it weird.','It’s just bread. It’s not a big deal. It’s a big deal.'];
const MEMOUT=['Not you. OUT.','We are NOT doing this again. Out.','You’re not welcome here. Out!','Oh no. No no no. Out.'];
function memLine(n,tier){const m=memOf(n),L=MEMSAY[tier];if(!L)return null;const f=pick(L);const b=m.bad||(m.heardS<0&&m.heard)||'did the thing',g=m.good||(m.heardS>0&&m.heard)||'said hi once';return f(tier==='Enemy'||tier==='Wary'?b:g);}
/* on the street */
{let mt=0;DET.tick.push(dt=>{mt-=dt;if(mt>0||G.prison||INSIDE||!G.started||G.dlg)return;mt=.3;
 for(const r of TWN){const n=r.n;if(n.active===false||n.state!=='route'||n.sit||goose.hidden)continue;const d=Math.hypot(n.pos.x-goose.pos.x,n.pos.z-goose.pos.z);if(d>7||G.t<(n.memT||0))continue;
  const v=relOf(n),tier=tierOf(v);if(tier==='Stranger'){if(!memOf(n).heard)n.memT=G.t+20;continue;}/* strangers who've heard something: 29n */n.memT=G.t+rand(22,40);const line=memLine(n,tier);
  if(tier==='Enemy'){sayText(n,line,true);if(d<5&&Math.random()<.4)startChase(n,'shoo');else{n.state='react';n.stateT=2.2;}}
  else if(tier==='Wary'){sayText(n,line,true);n.state='flee';n.stateT=1.2;}
  else if(tier==='Acquaintance'){if(Math.random()<.5)sayText(n,line);}
  else{sayText(n,line,true);n.state='react';n.stateT=1.6;
   if(tier==='Close friend'&&SAVE.twnGift[n.id]!==G.day&&d<4){SAVE.twnGift[n.id]=G.day;setTimeout(()=>{sayText(n,pick(MEMGIFT),true);addBread(rand(1,3)|0||1,`From ${n.name}`);},1400);}}}});}
/* indoors: the patrons who know you react when you walk in; staff who can't stand you throw you out */
function twnRoomEnter(I){const res=(I.crowd||[]).filter(p=>p.res);if(!res.length)return;let worst=null,wv=1e9,best=null,bv=-1e9;
 for(const p of res){const v=relOf(p.res.n)+(p.res.job===I.id?-15:0);if(v<wv){wv=v;worst=p;}if(v>bv){bv=v;best=p;}}
 const wt=tierOf(relOf(worst.res.n));
 if(wt==='Enemy'||(worst.res.job===I.id&&wt==='Wary')){PTRN.seeT=0;setTimeout(()=>{if(PTRN.cur!==I||!I.crowd.includes(worst))return;sayText(worst,pick(MEMOUT),true);worst.st='chaseG';worst.t=8;PTRN.goT=9;},900);return;}
 const bt=tierOf(relOf(best.res.n));if(bt==='Friend'||bt==='Close friend'){PTRN.seeT=0;setTimeout(()=>{if(PTRN.cur===I)sayText(best,memLine(best.res.n,bt),true);},900);}}
/* T works on the residents in a room too */
{const _tk=talkNPC;talkNPC=function(r=2.2){if(INSIDE&&!G.prison&&PTRN.cur&&PTRN.cur.crowd){let b=null,bd=r;for(const p of PTRN.cur.crowd){if(!p.res||!['sit','stand','queue'].includes(p.st))continue;const d=Math.hypot(p.pos.x-goose.pos.x,p.pos.z-goose.pos.z);if(d<bd){bd=d;b=p;}}if(b){b.res.n.bubbleT=0;return b.res.n;}}return _tk(r);};}
/* the prompt line: who they are, what they think of you, and why */
function twnOpinion(r){const n=r.n,v=relOf(n);if(!v&&!SAVE.mem[n.id])return '';const t=tierOf(v),m=memOf(n);const why=(t==='Enemy'||t==='Wary')?m.bad:(t==='Friend'||t==='Close friend')?m.good:null;const w=why&&why.replace(/\bmy\b/g,'their').replace(/\bme\b/g,'them').replace(/\bus\b/g,'them');return ` · ${t}${w?` (you ${w})`:''}`;}

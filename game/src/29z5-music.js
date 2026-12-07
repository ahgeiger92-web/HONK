/* ---------- music ----------
   Three moods, each an <audio> element streamed from music/ (not decoded into memory):
   wander  Bent-Note Blues and both Lopsided Bounces, shuffled, one after another, while you walk around;
   chase   Nimble Chase, looped, while police or feds are after you (or the traffic cop is pursuing);
   jail    Uneasy Toy Groove, looped, for the whole sentence.
   Moods crossfade. The wander track pauses where it was and resumes after a chase. Chase music hangs on for
   6 seconds after the last cop gives up, so it doesn't flicker. The car radio (or mall muzak) replaces the
   wander music while it plays. Volume: Settings > Music, times the master volume. Quieter in the pause menu. */
const MUSX={wander:['bent-note-blues','lopsided-bounce','lopsided-bounce-2','waddle-shuffle','breadcrumb-rag','pond-scum-swing','honk-tonk-stroll'],chase:['nimble-chase','wing-it'],jail:['uneasy-toy-groove']};
/* waddle-shuffle, breadcrumb-rag, pond-scum-swing, honk-tonk-stroll and wing-it are written by tools/music-gen.py (swung bass,
   piano, brushes and a clarinet / muted trumpet / vibes / bassoon lead), to sit with the others. Chases alternate their two. */
const MUZ={el:{},vol:{},cur:'wander',order:[],oi:0,chaseT:-99,lastChase:-99,ok:false,blocked:false};
if(S.mus===undefined)S.mus=.55;
function musEl(k){if(MUZ.el[k])return MUZ.el[k];const a=new Audio();a.preload=k==='wander'?'auto':'none';a.volume=0;MUZ.vol[k]=0;
 if(k==='wander'){MUZ.order=MUSX.wander.slice().sort(()=>Math.random()-.5);a.src='music/'+MUZ.order[0]+'.mp3';
  a.addEventListener('ended',()=>{MUZ.oi=(MUZ.oi+1)%MUZ.order.length;if(!MUZ.oi){const last=MUZ.order[MUZ.order.length-1];do MUZ.order.sort(()=>Math.random()-.5);while(MUZ.order.length>1&&MUZ.order[0]===last);}a.src='music/'+MUZ.order[MUZ.oi]+'.mp3';a.play().catch(()=>{});});}
 else{a.src='music/'+MUSX[k][0]+'.mp3';a.loop=true;}
 a.addEventListener('error',()=>{a.dataset.bad=1;});MUZ.el[k]=a;return a;}
function musMood(){if(G.prison)return 'jail';
 const cops=RESP.some(r=>(r.kind==='police'||r.kind==='fed')&&r.car&&r.car.g.visible&&r.state!=='leave')||(typeof TCOP!=='undefined'&&TCOP.st==='pursue');
 if(cops)MUZ.lastChase=G.t;return G.t-MUZ.lastChase<6&&MUZ.lastChase>0?'chase':'wander';}
function musTick(dt){if(!MUZ.ok)return;const mood=musMood();
 if(mood!==MUZ.cur){if(mood==='chase'&&G.t-MUZ.chaseT>40){const c=musEl('chase');if(MUZ.el.chase&&MUZ.chaseN!==undefined){MUZ.chaseN=(MUZ.chaseN+1)%MUSX.chase.length;c.src='music/'+MUSX.chase[MUZ.chaseN]+'.mp3';}MUZ.chaseN=MUZ.chaseN||0;try{c.currentTime=0;}catch(e){}}MUZ.cur=mood;}
 if(mood==='chase')MUZ.chaseT=G.t;
 const radio=(DRV.car||(typeof mallMusic==='function'&&mallMusic()))&&!G.prison&&RADIO.st>0;
 const base=(S.vol??.8)*(S.mus??.55)*(G.paused?.35:1)*(document.hidden?0:1);
 for(const k of ['wander','chase','jail']){const want=k===mood&&!(k==='wander'&&radio)?base:0;if(!want&&!MUZ.el[k])continue;const a=musEl(k);if(a.dataset.bad)continue;
  const v=MUZ.vol[k],nv=v<want?Math.min(want,v+dt*.45):Math.max(want,v-dt*.6);MUZ.vol[k]=nv;a.volume=clamp(nv,0,1);
  if(nv>0.001&&a.paused)a.play().catch(()=>{});else if(nv<=0.001&&!a.paused)a.pause();}}
/* start on the first gesture (browsers block autoplay), then tick on a timer so it runs on the title screen and in menus */
{const go=()=>{if(MUZ.ok)return;MUZ.ok=true;musEl('wander');};for(const ev of ['pointerdown','keydown'])document.addEventListener(ev,go,{capture:true});
 let last=performance.now();setInterval(()=>{const n=performance.now();musTick(Math.min(.5,(n-last)/1000));last=n;},100);}
/* the Music slider sits under Volume */
{const v=$('sVol');const lab=v&&v.closest('label');if(lab&&!$('sMus')){const l=document.createElement('label');l.innerHTML='Music<input type="range" id="sMus" min="0" max="1" step="0.05"><output id="oMus"></output>';lab.after(l);
  const sm=$('sMus'),om=$('oMus'),show=()=>{sm.value=S.mus;om.textContent=Math.round(S.mus*100);};show();sm.oninput=e=>{S.mus=+e.target.value;show();persist();};
  {const _s=syncSettings;syncSettings=function(){_s.apply(this,arguments);show();};}}}

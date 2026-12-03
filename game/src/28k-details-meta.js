/* ---------- little details, part 10: the game around the game ----------
   Loading tips with an attitude, a goose that blinks at you from the pause menu, your famous crimes on the big map,
   a Stats tab, deadpan achievements, end credits starring everyone you annoyed, the save is named after your menace
   title (and so is the browser tab), phone contacts sorted by grudge, a horoscope in the Gazette (see 28f), and
   quitting: "The goose will remember this." */
const D10=SAVE.det;if(!D10.st)D10.st={honk:0,peck:0,steps:0,dist:0,goosed:0,busted:0,cars:0};if(!D10.ach)D10.ach=[];
const titleNow=()=>(LEVELS[G.level|0]||LEVELS[0])[1];

// --- loading tips (the prison loader and the town share them)
TIPS.push('Tip: The residents of Westhaven are people. Just a reminder.','Tip: You could try not doing that.','Tip: Bread is not a personality. It’s close, though.','Tip: Honking at someone does not count as talking to them. They checked.',
 'Tip: Most problems can be solved by walking away. You have never tried this.','Tip: Gary is writing this down.','Tip: The pond is free. Everything else, you stole.','Tip: There is no tip. There is only the goose.');
{const n=$('loadnote');if(n&&/Loading/.test(n.textContent))n.textContent='Loading the town… '+pick(TIPS.slice(-8));}

// --- the save is named after you; so is the browser tab
{const t=D10.lastTitle;if(t&&(D10.log||[]).length){const p=document.createElement('p');p.className='note';p.id='savename';p.style.marginTop='4px';p.textContent=`Save file: “${t}” · Day ${D10.lastDay||1}. It’s been waiting.`;const r=$('bNew');if(r&&r.parentNode)r.parentNode.after(p);}}
DET.slow.push(()=>{const t=titleNow();if(D10.lastTitle!==t||D10.lastDay!==G.day){D10.lastTitle=t;D10.lastDay=G.day||1;}const dt=`HONK · ${t}`;if(document.title!==dt)document.title=dt;});

// --- counters for the Stats tab
DET.honk.push(()=>{D10.st.honk++;});DET.peck.unshift(()=>{D10.st.peck++;return false;});DET.step.push(()=>{D10.st.steps++;});
DET.tick.push(dt=>{const s=D10.st;if(DET.lp&&outdoors()){const d=Math.hypot(goose.pos.x-DET.lp.x,goose.pos.z-DET.lp.z);if(d<3)s.dist+=d;}DET.lp=DET.lp||V();DET.lp.copy(goose.pos);
 if(HP.dead&&!DET.m10dead)s.goosed++;DET.m10dead=HP.dead;if(G.prison&&!DET.m10pr)s.busted++;DET.m10pr=!!G.prison;if(DRV.car&&DRV.car!==DET.m10car)s.cars++;DET.m10car=DRV.car||null;
 if(outdoors()&&!DRV.car&&Math.abs(goose.speed||0)<.1)DET.idleT=(DET.idleT||0)+dt;else DET.idleT=0;});

// --- achievements (they come with no reward, on purpose)
const ACH10=[['walk','Locomotion','You walked. Most geese do.',()=>D10.st.steps>=1],['honk100','Honk Enthusiast','One hundred honks. Please stop.',()=>D10.st.honk>=100],
 ['idle','Did Nothing For A Minute','A personal best.',()=>(DET.idleT||0)>=60],['goosed3','Slow Learner','GOOSED three times.',()=>D10.st.goosed>=3],
 ['gazette','Informed Citizen','You read the Gazette. You were in it.',()=>!!D10.readGaz],['prem','Uninsurable','Westhaven Mutual sends its regards.',()=>(D10.prem||100)>=150],
 ['pause','Took A Break','Good for you. The town didn’t.',()=>!!D10.pausedLong],['chalk','Outlined','There’s a drawing of you on the ground. It’s not flattering.',()=>(D10.chalk||[]).length>0],
 ['ticket','Scofflaw','Got a parking ticket in a car that isn’t yours.',()=>(D10.tickets||[]).length>0],['rival','Diplomacy','The Canada goose left. Eventually.',()=>(D10.rivalWins||0)>0],
 ['shiny','Patron of the Arts','Three things in Rocco’s collection.',()=>(D10.shiny||0)>=3],['mile','Long Walk','A mile, on foot. On those feet.',()=>D10.st.dist>=1609]];
DET.slow.push(()=>{for(const [id,n,d,f] of ACH10){if(D10.ach.includes(id))continue;let ok=false;try{ok=f();}catch(e){}if(!ok)continue;D10.ach.push(id);persist();toast(`<em>Achievement: ${n}</em>${d}`);sTone(null,880,880,.12,'sine',.06);sTone(null,1320,1320,.2,'sine',.05,.12);break;}});

// --- the Stats tab
{const b=document.createElement('button');b.dataset.t='stats';b.textContent='Stats';$('tabbtns').appendChild(b);const d=document.createElement('div');d.id='t-stats';d.className='hidden';d.innerHTML='<div class="mlist" id="statsl"></div>';$('t-feedp').after(d);}
function detStats(){const s=D10.st,L=D10.log||[];const c=re=>L.filter(e=>re.test(e.t)).length;const row=(a,b)=>`<div class="mi"><h4>${esc(a)}</h4><p>${esc(String(b))}</p></div>`;
 const rows=[['Days in Westhaven',G.day||1],['Current title',titleNow()],['Honks',s.honk],['Pecks',s.peck],['Steps',s.steps.toLocaleString()],['Distance waddled',`${(s.dist/1609).toFixed(2)} miles`],
  ['Crimes on record',L.length],['Things stolen',c(/^Stole|Shoplifted|Walked off/)],['Cars driven',s.cars],['Cars exploded',c(/Blew up a car/)],['Car alarms',c(/car alarm/)],['Times GOOSED',s.goosed],['Times arrested',s.busted],
  ['Insurance premiums',`${D10.prem||100}% of normal`],['Rocco’s collection',`${(D10.shiny||0)} donated`],['Achievements',`${D10.ach.length} of ${ACH10.length}`+(D10.ach.length?': '+ACH10.filter(a=>D10.ach.includes(a[0])).map(a=>a[1]).join(', '):'')]];
 $('statsl').innerHTML=rows.map(r=>row(...r)).join('')+'<p class="note">These numbers are true. Gary has the same ones.</p>';}

// --- famous crimes on the big map
function detMapDraw(P2){const L=(D10.log||[]).filter(e=>e.x!==undefined).slice(-30);if(!L.length)return;mg.save();mg.lineWidth=2.5;mg.strokeStyle='#ff3b30';
 for(const e of L){const [x,y]=P2(e.x,e.z);mg.beginPath();mg.moveTo(x-4,y-4);mg.lineTo(x+4,y+4);mg.moveTo(x+4,y-4);mg.lineTo(x-4,y+4);mg.stroke();}
 const big=L.slice().sort((a,b)=>(b.w||0)-(a.w||0)).slice(0,4);mg.font='700 11px Inter, Arial';mg.textAlign='left';for(const e of big){const [x,y]=P2(e.x,e.z);const t=`Day ${e.d}: ${e.t}`;mg.lineWidth=3;mg.strokeStyle='rgba(0,0,0,.8)';mg.strokeText(t,x+7,y+4);mg.fillStyle='#ffb0aa';mg.fillText(t,x+7,y+4);}
 mg.restore();}

// --- the pause menu: a goose that blinks at you; credits; quit
{const st=document.createElement('style');st.textContent=`#pgoose{display:flex;align-items:center;gap:14px;margin:-4px 0 14px}#pgoose svg{width:64px;height:64px;flex:none}#pgoose .eye{animation:pgblink 4.2s infinite;transform-origin:41px 22px}
 @keyframes pgblink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}#pgoose .hd{animation:pgtilt 7s infinite;transform-origin:32px 56px}@keyframes pgtilt{0%,70%,100%{transform:rotate(0)}78%,90%{transform:rotate(-9deg)}}
 #pgoose p{margin:0;color:#9a968c;font-size:14px}#creditsov{position:fixed;inset:0;background:#0b0c10;z-index:60;overflow:hidden;color:#eee;font:15px Inter,Arial;cursor:pointer}#creditsov .roll{position:absolute;left:0;right:0;text-align:center;animation:credroll 46s linear forwards}
 @keyframes credroll{from{transform:translateY(100vh)}to{transform:translateY(-100%)}}#creditsov h2{font:900 40px Georgia,serif;margin:0 0 8px}#creditsov .r{margin:5px 0}#creditsov .r b{color:#ffd58a;font-weight:700}#creditsov .r span{color:#9a968c}
 #quitov{position:fixed;inset:0;background:#000;z-index:70;display:flex;align-items:center;justify-content:center;color:#eee;font:italic 28px Georgia,serif;opacity:0;transition:opacity .8s}`;document.head.appendChild(st);
 const card=$('pause').querySelector('.card');const d=document.createElement('div');d.id='pgoose';d.innerHTML='<svg viewBox="0 0 64 64"><g class="hd"><path d="M22 60 C20 44 26 34 30 28 C33 22 30 14 38 12 C46 10 50 16 48 22 C46 28 40 30 38 38 C36 46 40 52 42 60 Z" fill="#f4f1e8" stroke="#ccc6b6" stroke-width="1.5"/><path d="M47 17 L59 20 L47 23 Z" fill="#f08a1c"/><ellipse class="eye" cx="41" cy="18" rx="2.2" ry="2.4" fill="#111"/></g></svg><p id="pgline"></p>';
 card.insertBefore(d,card.children[1]);const row=card.querySelector('.row');const bc=document.createElement('button');bc.className='btn';bc.textContent='Credits';bc.onclick=rollCredits;row.appendChild(bc);
 const bq=document.createElement('button');bq.className='btn';bq.textContent='Quit to title';bq.onclick=quitGame;row.appendChild(bq);}
const PGL=['The goose is waiting.','The goose is not paused. The goose is never paused.','The goose blinked. You saw it.','Take your time. The goose has all of it.','Paused. Westhaven exhales.'];
{let was=false,t0=0;setInterval(()=>{const p=!!G.paused&&G.started;if(p&&!was){$('pgline').textContent=PGL[Math.floor(Math.random()*PGL.length)];t0=performance.now();}if(p&&performance.now()-t0>60000&&!D10.pausedLong){D10.pausedLong=1;persist();}was=p;},500);}
function rollCredits(){const L=D10.log||[];const ppl=NPCS.filter(n=>n.name&&n.role!=='animal'&&n.h).map(n=>({n,k:L.filter(e=>e.t.includes(n.name)).length+(D10.stolen||[]).filter(s=>s.o===n.id).length})).sort((a,b)=>b.k-a.k);
 const what=k=>k>=6?'Would like a word':k>=3?'Holds a grudge':k>=1?'Annoyed':'Was there';const rows=ppl.map(({n,k})=>`<div class="r"><b>${esc(n.name)}</b> <span>· ${esc(n.role)} · ${what(k)}${k?` (${k})`:''}</span></div>`).join('');
 const o=document.createElement('div');o.id='creditsov';o.innerHTML=`<div class="roll"><h2>HONK</h2><p style="color:#9a968c;margin:0 0 40px">A Goose’s Life</p><p style="margin:0 0 30px">Starring<br><b style="font-size:22px;color:#fff">The Goose</b><br><span style="color:#9a968c">as themselves</span></p>
  <p style="margin:0 0 14px;color:#9a968c">and the residents of Westhaven, in order of how annoyed they are</p>${rows}<p style="margin:40px 0 6px">Ducks · Duncan, and two unnamed ducks who did not want credit</p><p style="margin:0 0 6px">Turtle · Sheldon (arrived late)</p><p style="margin:0 0 6px">Collection curator · Rocco</p>
  <p style="margin:40px 0 0;color:#9a968c">No geese were harmed in the making of this town.<br>Several people were.</p><p style="margin:60px 0 200px">— The Town of Westhaven</p></div>`;o.onclick=()=>o.remove();document.body.appendChild(o);setTimeout(()=>o.remove(),47000);}
function quitGame(){persist();const o=document.createElement('div');o.id='quitov';o.textContent='The goose will remember this.';document.body.appendChild(o);requestAnimationFrame(()=>o.style.opacity=1);setTimeout(()=>{location.hash='';location.reload();},2600);}
{let hid=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hid=performance.now();else if(hid&&performance.now()-hid>60000&&G.started&&!G.prison)setTimeout(()=>toast('<em>Welcome back.</em>The goose remembered.'),400);});}

// --- phone contacts, sorted by grudge
function grudgeDlg(){const L=D10.log||[];const ppl=NPCS.filter(n=>n.name&&n.role!=='animal'&&n.h).map(n=>({n,k:L.filter(e=>e.t.includes(n.name)).length+(D10.stolen||[]).filter(s=>s.o===n.id).length})).filter(x=>x.k>0).sort((a,b)=>b.k-a.k).slice(0,10);
 const tag=k=>k>=6?'(Blocked you)':k>=3?'(Will not pick up)':'(Wary)';const body=ppl.length?ppl.map(({n,k})=>`${n.name} ${tag(k)} · ${k} incident${k>1?'s':''}`).join('\n'):'Nobody has a grudge against you. Yet. The phone seems disappointed.';
 showDlg('Contacts · sorted by grudge',body,[['Back',()=>setTimeout(phoneUse,60)]]);}

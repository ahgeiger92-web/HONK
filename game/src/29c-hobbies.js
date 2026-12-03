/* =====================================================================
   HOBBIES · stations you buy as decor in build mode (29b). Each has a skill
   (levels 0-10 through skXP, shown in the Life tab with the others).
   - Easel: painting. Abstract. Bad, then less bad. Neighbours buy them.
   - Grill: cooking. Hold any food and click: it becomes bread. Everything does.
   - Planter box: gardening. Plant, water, wait; when it's ripe you eat it.
   - Guitar: it honks. Good players get tips; bad ones get complaints.
   ===================================================================== */
Object.assign(SKN,{painting:'Painting',gardening:'Gardening',guitar:'Guitar'});
Object.assign(SKFX,{painting:'Your paintings sell for more. Critics are slightly less cruel.',gardening:'Plants grow faster and you get more out of them.',guitar:'More notes land. Tips get bigger. Complaints get fewer.'});
if(!SAVE.hob)SAVE.hob={art:0,plots:{},sold:0,best:0};
const HOB={act:null};
const gameH=()=>(G.day||1)*24+(G.time||0);
function hobStation(k){return decorNear(k,1.5);}
/* --- painting --- */
const ARTN1=['Untitled','Study','Composition','Self-Portrait','Landscape','Nocturne','Still Life','Portrait of Gary'],ARTN2=['in Pond Green','with Bread','No. ','(Angry)','at Dusk','in Honk Major','Without Thumbs','#'];
const ARTCRIT=[['“It’s a mess.” · The Westhaven Gazette','“Is it upside down? Does it matter?” · a neighbour','“My kid could do this. My kid did do this, actually. It looks the same.” · Brad'],
 ['“There’s something there. Possibly a duck.” · The Westhaven Gazette','“I hung it in the garage.” · Dennis','“Bold. Wet. Still wet.” · Linda'],
 ['“Unsettling in the way the best art is.” · The Westhaven Gazette','“I can’t stop looking at it. Please take it back.” · Gary','“The goose has a voice. It is loud. It is in oils.” · Port Regal Review']];
function artTex(id){const ex=DMESH[id];if(!ex||!ex.canvas)return null;if(!ex.cv){const c=document.createElement('canvas');c.width=256;c.height=200;ex.cv=c;ex.ctx=c.getContext('2d');ex.tex=new THREE.CanvasTexture(c);ex.canvas.material=new THREE.MeshStandardMaterial({map:ex.tex,roughness:.9});}return ex;}
function artClear(ex){const g=ex.ctx;g.fillStyle='#faf6ea';g.fillRect(0,0,256,200);ex.tex.needsUpdate=true;}
function artStroke(ex,lv){const g=ex.ctx;const pal=['#d63a2f','#2f6bd6','#f2c230','#3f8f3a','#ff6fa8','#1a1a1a','#ff8a1f','#5ad1ff'];g.strokeStyle=pick(pal);g.lineCap='round';g.lineWidth=rand(4,18)*(1-lv*.04);g.globalAlpha=.7+lv*.03;g.beginPath();
 const x=rand(10,246),y=rand(10,190);g.moveTo(x,y);if(lv>=4&&Math.random()<.5){g.arc(x,y,rand(8,40),0,6.3);}else g.bezierCurveTo(rand(0,256),rand(0,200),rand(0,256),rand(0,200),rand(0,256),rand(0,200));g.stroke();g.globalAlpha=1;ex.tex.needsUpdate=true;}
function paintStart(d){const ex=artTex(d.id);if(!ex)return;artClear(ex);HOB.act={k:'painting',t:5,dec:d,ex,st:0};toast('<em>Painting</em>You hold the brush in your beak. This is already a statement.');}
function paintEnd(a){const lv=skLv('painting');skXP('painting',6);SAVE.hob.art++;const n=SAVE.hob.art;const t1=pick(ARTN1),t2=pick(ARTN2);const title=t2.endsWith(' ')||t2==='#'?`${t1} ${t2.trim()}${n}`:`${t1} ${t2}`;
 const tier=lv>=6?2:lv>=3?1:0;const crit=pick(ARTCRIT[tier]);const val=lv<2?0:2+lv*2+Math.floor(Math.random()*lv);
 if(val){const who=(pick(NPCS.filter(q=>q.active!==false&&q.role!=='kid'&&q.name))||{}).name||'A neighbour';addBread(val,'Painting sold',true);SAVE.hob.sold++;SAVE.hob.best=Math.max(SAVE.hob.best,val);showDlg(`“${title}”`,`${crit}\n\n${who} bought it for ${val} bread. They said it was “for the guest room.” Nobody stays in the guest room.`,[]);}
 else showDlg(`“${title}”`,`${crit}\n\nNobody wants to buy it yet. Gloria offered to take it off your hands. For free. You said no. You’re keeping it. (Painting goes up with practice.)`,[]);persist();}
/* --- cooking on the grill: everything becomes bread --- */
function grillStart(d){const o=goose.holding;if(!o||!o.food){toast('<em>Grill</em>You grill nothing for a while. It’s very relaxing. Hold some food and click the grill.');skXP('cooking',.3);return;}
 goose.holding=null;o.heldBy=null;o.gone=true;o.mesh.visible=false;o.respawn=G.t+40;HOB.act={k:'cooking',t:3.5,dec:d,what:o.name||o.kind};sNoise(goose.pos,{len:3,type:'highpass',f:2500,vol:.12,a:.2});}
function grillEnd(a){const lv=skLv('cooking');skXP('cooking',3);const n=1+Math.floor(lv/3)+(Math.random()<lv*.05?2:0);addBread(n,'Grilled',true);
 const nm=String(a.what),poss=/^[A-Z][a-z]+['’]s /.test(nm),w=poss?nm:(/^[aeiou]/i.test(nm)?'an ':'a ')+nm.toLowerCase();toast(`<em>Grilled.</em>You put ${esc(w)} on the grill. It became ${n>1?n+' pieces of bread':'bread'}. Everything becomes bread. Nobody knows why.`);}
/* --- gardening --- */
const PLANTS=[['tomatoes',0xd63a2f],['lettuce',0x7ed957],['sunflowers',0xf2c230],['zucchini',0x3f8f3a],['petunias',0xff6fa8]];
function plot(d){return SAVE.hob.plots[d.id]||null;}
function plotStage(p){if(!p)return -1;const per=8/(1+.12*skLv('gardening'))*(p.w?.7:1);return Math.min(3,Math.floor((gameH()-p.t0)/per));}
function plotDraw(d){const ex=DMESH[d.id];if(!ex||!ex.crop)return;const p=plot(d);const st=plotStage(p);if(ex.st===st&&ex.kind===(p&&p.k))return;ex.st=st;ex.kind=p&&p.k;while(ex.crop.children.length)ex.crop.remove(ex.crop.children[0]);if(st<0)return;
 const c=(PLANTS.find(q=>q[0]===p.k)||PLANTS[0])[1];for(let i=0;i<4;i++){const x=-.42+i*.28;const h=[.08,.22,.38,.42][st];cyl(.015,.02,h,M(0x3f8f3a),x,h/2,0,ex.crop,5);if(st>=1){const l=sph(.05+st*.03,M(0x4f9f3a),x,h*.8,0,ex.crop,6,4);l.scale.y=.5;}if(st>=3)for(let j=0;j<3;j++)sph(.045,M(c),x+rand(-.07,.07),h*.7+rand(0,.12),rand(-.07,.07),ex.crop,6,4);}}
function gardenClick(d){const p=plot(d);const st=plotStage(p);const lv=skLv('gardening');
 if(!p){const k=pick(PLANTS)[0];SAVE.hob.plots[d.id]={k,t0:gameH(),w:0};skXP('gardening',1);toast(`<em>Planted.</em>${k[0].toUpperCase()+k.slice(1)}. You pushed the seeds in with your beak. Ready in about a day. Click again to water.`);}
 else if(st<3){if(!p.w){p.w=1;skXP('gardening',1.5);for(let i=0;i<4;i++)puff(V(goose.pos.x+rand(-.3,.3),.6,goose.pos.z+rand(-.3,.3)),1,0xbfe6ff);toast('<em>Watered.</em>You carried water over in your mouth. Most of it arrived.');}else toast(`<em>Growing.</em>The ${p.k} are ${['seeds','sprouts','leafy','almost there'][Math.max(0,st)]}. Watched pots, etc.`);}
 else{delete SAVE.hob.plots[d.id];skXP('gardening',5);LF.hunger=Math.min(110,LF.hunger+25);const extra=lv>=3?1+Math.floor(lv/3):0;if(extra)addBread(extra,'Garden',true);goose.eatT=1;
  toast(`<em>Harvest.</em>You grew ${p.k} with care, patience and water carried in your mouth. Then you ate them. All of them. Standing right there.${extra?` (Somehow there’s also ${extra} bread.)`:''}`);}
 plotDraw(d);persist();}
/* --- guitar --- */
const PENTA=[262,294,330,392,440,523,587,659];
function guitarStart(d){HOB.act={k:'guitar',t:6,dec:d,nt:0,hits:0,n:0};toast('<em>Guitar</em>You can’t hold a pick. You honk at the strings and hope.');}
function guitarNote(a){const lv=skLv('guitar');a.n++;const good=Math.random()<.25+lv*.07;if(good){a.hits++;{const f=pick(PENTA);sTone(goose.pos,f,f*.98,.35,'triangle',.09);}}else{sHonk(rand(.08,.14),.25);goose.honkT=.15;}}
function guitarEnd(a){const lv=skLv('guitar');skXP('guitar',4);const q=a.hits/Math.max(1,a.n);const night=G.time<7||G.time>22;
 const ppl=NPCS.filter(n=>n.active!==false&&n.role!=='kid'&&n.name&&dist(n.pos,goose.pos)<16);
 if(q>=.6&&ppl.length&&!night){const tip=1+Math.floor(lv/2)+Math.floor(Math.random()*2);addBread(tip,'Tips',true);const n=pick(ppl);sayText(n,pick(['That was… actually nice?','Encore! Wait, no. Fine. Encore.','Is that “Wonderwall”?']),true);relAdd(n,1,true);toast(`<em>Guitar</em>${a.hits} of ${a.n} notes landed. ${esc(n.name)} tossed ${tip} bread into the stand.`);}
 else if(ppl.length){const n=pick(ppl);sayText(n,pick(night?['IT IS MIDNIGHT.','Some of us have work tomorrow.','Is that a goose with a guitar? At this hour?']:['Please learn a second song.','Was that a song or a complaint?','My ears.']),true);relAdd(n,-.5,true);if(night)chaos(1,'Played guitar at night',goose.pos);toast(`<em>Guitar</em>${a.hits} of ${a.n} notes landed. The rest were honks. ${esc(n.name)} noticed.`);}
 else toast(`<em>Guitar</em>${a.hits} of ${a.n} notes landed. Nobody heard. That’s probably best.`);}
/* --- shared --- */
const HOBK={easel:['painting','Paint',paintStart],grill:['cooking','Grill something',grillStart],planter:['gardening','',gardenClick],guitar:['guitar','Play the guitar',guitarStart]};
function hobNear(){const d=decorFocus();return d&&HOBK[d.k]?{k:d.k,d}:null;}
DET.prompt.push(()=>{if(HOB.act||FB.on||INSIDE&&!reHomeInside())return null;const h=hobNear();if(!h)return null;if(h.k==='grill')return goose.holding&&goose.holding.food?'<span class="kbd">Click</span> Grill it (it’ll become bread)':'<span class="kbd">Click</span> Grill (hold some food first)';
 if(h.k==='planter'){const p=plot(h.d),st=plotStage(p);return `<span class="kbd">Click</span> ${!p?'Plant something':st>=3?'Harvest (eat it)':p.w?'Check on the plants':'Water the plants'}`;}
 if(goose.holding)return null;return `<span class="kbd">Click</span> ${HOBK[h.k][1]} · ${SKN[HOBK[h.k][0]]} ${skLv(HOBK[h.k][0])}`;});
DET.peck.push(()=>{if(HOB.act||FB.on)return false;const h=hobNear();if(!h)return false;if(goose.holding&&h.k!=='grill'&&h.k!=='planter')return false;goose.peckT=.25;HOBK[h.k][2](h.d);return true;});
DET.tick.push(dt=>{if(!G.started)return;for(const d of SAVE.decor)if(d.k==='planter')plotDraw(d);const a=HOB.act;if(!a)return;
 if(FB.on||G.prison||!FURN[a.dec.id]){HOB.act=null;return;}goose.eatT=Math.max(goose.eatT,.15);goose.speed=0;a.t-=dt;
 if(a.k==='painting'){a.st-=dt;if(a.st<=0){a.st=.18;artStroke(a.ex,skLv('painting'));goose.peckT=.12;}}
 if(a.k==='cooking'&&Math.random()<dt*8){const g=FURN[a.dec.id].position;puff(V(g.x+rand(-.2,.2),1,g.z+rand(-.2,.2)),1,0x9a9a9a);}
 if(a.k==='guitar'){a.nt-=dt;if(a.nt<=0){a.nt=.45;guitarNote(a);}}
 if(a.t<=0){HOB.act=null;({painting:paintEnd,cooking:grillEnd,guitar:guitarEnd})[a.k](a);}});

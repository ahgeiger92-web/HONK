/* ---------- Westhaven's walls and streets (12-12) ----------
   Art: the "Greetings from Westhaven" postcard mural on the side of Feathers & Threads (facing the 90), ghost signs on
   old brick, the commune's painted rocks and bottle peace sign, and graffiti that answers what you've been doing
   (SAVE.lmInf, infamy: it rises with chaos and fades a little each day; tags go up at night, the town paints them over
   by day, and the painted-over patches stay).
   Streets: plaques, a bulletin board on Main Street with new flyers every day, a pair of sneakers on a power line,
   a bike frame locked to a post (the rest of the bike left years ago), a fish mailbox, memorial plaques on the river walk
   benches, Main Street itself (acorn lampposts with banners and hanging baskets, string lights across the street,
   painted crosswalks at the 90), painted utility boxes and hydrants, and manhole covers with the town seal. */
if(SAVE.lmInf===undefined)SAVE.lmInf=0;
DET.chaos.push(pts=>{if(pts>0)SAVE.lmInf=Math.min(2000,SAVE.lmInf+pts);});
/* a flat painting on a wall (or the ground): w×h, facing ry */
function lmWall(tex,x,y,z,w,h,ry,o={}){const m=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,transparent:o.tr!==false,opacity:o.op||1,roughness:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2-(o.off||0)}),x,y,z,o.p||scene,false);m.rotation.y=ry;if(o.flat){m.rotation.set(-Math.PI/2,0,ry);}m.renderOrder=1;return m;}
/* the goose as a stencil: body, neck, head, bill, one leg */
function lmGoosePath(c,x,y,s){c.beginPath();c.ellipse(x,y,46*s,26*s,-.12,0,7);c.moveTo(x+30*s,y-12*s);c.quadraticCurveTo(x+52*s,y-40*s,x+44*s,y-74*s);c.lineTo(x+56*s,y-82*s);c.lineTo(x+82*s,y-76*s);c.lineTo(x+60*s,y-70*s);c.quadraticCurveTo(x+66*s,y-40*s,x+44*s,y-8*s);c.closePath();
 c.moveTo(x-46*s,y-6*s);c.lineTo(x-70*s,y-20*s);c.lineTo(x-44*s,y+8*s);c.closePath();c.rect(x-4*s,y+20*s,6*s,26*s);c.rect(x-12*s,y+44*s,22*s,5*s);}

/* =============================== Greetings from Westhaven ===============================
   Big postcard letters, each one a little window onto the town (the dam, the lake, the water tower, cows, the church,
   the river, the diner, the trail, the bridge). Painted on the east wall of Feathers & Threads, over the bricks. */
{const W=2048,H=1280,scenes=[
  (c,w,h)=>{c.fillStyle='#7fb7e0';c.fillRect(0,0,w,h);c.fillStyle='#d8d0bf';c.fillRect(0,h*.45,w,h*.2);c.fillStyle='#2e6f9e';c.fillRect(0,h*.65,w,h*.35);c.fillStyle='#f2f0e8';for(let i=0;i<6;i++)c.fillRect(i*w/6,h*.62,w/12,h*.06);},
  (c,w,h)=>{c.fillStyle='#f2b36a';c.fillRect(0,0,w,h);c.fillStyle='#4f8a3a';c.fillRect(0,h*.5,w,h*.5);c.fillStyle='#3a8ac0';c.beginPath();c.ellipse(w/2,h*.72,w*.42,h*.15,0,0,7);c.fill();},
  (c,w,h)=>{c.fillStyle='#bfe0f2';c.fillRect(0,0,w,h);c.fillStyle='#9cbfd4';c.fillRect(w*.25,h*.2,w*.5,h*.25);c.beginPath();c.moveTo(w*.22,h*.2);c.lineTo(w*.5,h*.06);c.lineTo(w*.78,h*.2);c.fill();c.strokeStyle='#5d7f94';c.lineWidth=w*.04;for(const x of [.3,.7]){c.beginPath();c.moveTo(w*x,h*.45);c.lineTo(w*(x+(x<.5?-.08:.08)),h);c.stroke();}},
  (c,w,h)=>{c.fillStyle='#9fd0f0';c.fillRect(0,0,w,h);c.fillStyle='#6aa84f';c.fillRect(0,h*.55,w,h*.45);for(const [x,y] of [[.3,.66],[.68,.8]]){c.fillStyle='#fff';c.fillRect(w*x-w*.14,h*y-h*.06,w*.28,h*.1);c.fillStyle='#222';c.fillRect(w*x-w*.05,h*y-h*.05,w*.07,h*.05);c.fillRect(w*x+w*.14,h*y-h*.09,w*.06,h*.06);}},
  (c,w,h)=>{c.fillStyle='#f6d9a8';c.fillRect(0,0,w,h);c.fillStyle='#b9b2a4';c.fillRect(w*.35,h*.3,w*.3,h*.7);c.beginPath();c.moveTo(w*.32,h*.32);c.lineTo(w*.5,h*.05);c.lineTo(w*.68,h*.32);c.fill();c.fillStyle='#c0392b';c.fillRect(w*.45,h*.6,w*.1,h*.2);},
  (c,w,h)=>{c.fillStyle='#ffd6a0';c.fillRect(0,0,w,h);c.fillStyle='#2e6f9e';for(let i=0;i<5;i++){c.beginPath();c.ellipse(w/2,h*(.2+i*.2),w*.7,h*.06,0,0,7);c.fill();}},
  (c,w,h)=>{c.fillStyle='#c0392b';c.fillRect(0,0,w,h);c.fillStyle='#fff6e0';c.font=`700 ${w*.3}px "Pacifico", cursive`;c.textAlign='center';c.fillText('pie',w/2,h*.55);c.fillStyle='#f2c230';c.beginPath();c.arc(w/2,h*.78,w*.18,Math.PI,0);c.fill();},
  (c,w,h)=>{c.fillStyle='#cfe8c0';c.fillRect(0,0,w,h);c.fillStyle='#2f6b2a';for(let i=0;i<7;i++){const x=(i*.17+.05)*w,y=h*(.25+(i%3)*.12);c.beginPath();c.moveTo(x,y-h*.2);c.lineTo(x-w*.08,y+h*.12);c.lineTo(x+w*.08,y+h*.12);c.fill();}c.fillStyle='#c9a26a';c.fillRect(w*.42,h*.5,w*.16,h*.5);},
  (c,w,h)=>{c.fillStyle='#e8a33a';c.fillRect(0,0,w,h);c.fillStyle='#8a6a48';c.fillRect(0,h*.45,w,h*.1);for(let i=0;i<5;i++)c.fillRect(w*(.1+i*.2),h*.55,w*.04,h*.2);c.fillStyle='#2e6f9e';c.fillRect(0,h*.75,w,h*.25);}];
 const draw=(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#f7e7c6');g.addColorStop(1,'#efc98a');c.fillStyle=g;c.fillRect(0,0,w,h);
  /* sunburst behind */c.save();c.translate(w/2,h*.55);for(let i=0;i<36;i++){c.fillStyle=i%2?'rgba(255,255,255,.18)':'rgba(232,163,58,.18)';c.beginPath();c.moveTo(0,0);c.arc(0,0,w,i/36*6.283,(i+1)/36*6.283);c.fill();}c.restore();
  c.fillStyle='#1d3557';c.font=`400 ${h*.12}px "Pacifico", cursive`;c.textAlign='left';c.fillText('Greetings from',w*.07,h*.2);
  /* the big letters: each one clipped onto its own little scene */
  const word='WESTHAVEN',fs=h*.5,y0=h*.78;c.font=`400 ${fs}px "Alfa Slab One", Impact, Arial`;const tw=c.measureText(word).width,sc=Math.min(1,(w*.9)/tw);const lw=[...word].map(ch=>c.measureText(ch).width*sc);let x=(w-lw.reduce((a,b)=>a+b,0))/2;
  [...word].forEach((ch,i)=>{const lc=document.createElement('canvas');lc.width=Math.ceil(lw[i]+20);lc.height=Math.ceil(fs*1.1);const l=lc.getContext('2d');scenes[i](l,lc.width,lc.height);l.globalCompositeOperation='destination-in';l.font=`400 ${fs*sc}px "Alfa Slab One", Impact, Arial`;l.textBaseline='alphabetic';l.fillText(ch,10,fs*.95);
   c.save();c.font=`400 ${fs*sc}px "Alfa Slab One", Impact, Arial`;c.lineWidth=fs*.06;c.strokeStyle='#1d3557';c.lineJoin='round';c.strokeText(ch,x,y0+6);c.fillStyle='#1d3557';c.fillText(ch,x+fs*.03,y0+fs*.03);c.drawImage(lc,x-10,y0-fs*.95);c.lineWidth=fs*.02;c.strokeStyle='#fff6e0';c.strokeText(ch,x,y0);c.restore();x+=lw[i];});
  c.fillStyle='#1d3557';c.font=`700 ${h*.045}px "Archivo Black", Arial`;c.textAlign='center';c.fillText('ON THE RIVER · SINCE 1888 · PIE AVAILABLE',w/2,h*.93);
  /* painted on brick: mortar lines show through, the paint has weathered at the edges */
  c.globalCompositeOperation='multiply';c.strokeStyle='rgba(120,90,70,.35)';c.lineWidth=3;const bh=h/26;for(let r=0;r<26;r++){c.beginPath();c.moveTo(0,r*bh);c.lineTo(w,r*bh);c.stroke();for(let x2=(r%2)*bh;x2<w;x2+=bh*2.1){c.beginPath();c.moveTo(x2,r*bh);c.lineTo(x2,(r+1)*bh);c.stroke();}}
  c.globalCompositeOperation='destination-out';for(let i=0;i<1400;i++){const e=Math.random()<.5,px=e?(Math.random()<.5?Math.random()*40:w-Math.random()*40):Math.random()*w,py=e?Math.random()*h:(Math.random()<.5?Math.random()*30:h-Math.random()*30);c.globalAlpha=Math.random()*.8;c.fillRect(px,py,4+Math.random()*14,2+Math.random()*6);}c.globalAlpha=1;c.globalCompositeOperation='source-over';};
 const t=lmTex(W,H,draw,['Pacifico','Alfa Slab One','Archivo Black']);
 const bk=new THREE.MeshStandardMaterial({map:TX.brick.clone(),color:col(0xa86a52),roughness:.9});bk.map.repeat.set(3,2);bk.map.needsUpdate=true;
 const back=mesh(new THREE.PlaneGeometry(11.4,7.4),bk,86.02,4.9,-37,scene,false);back.rotation.y=Math.PI/2;
 lmWall(t,86.05,4.9,-37,10.8,6.75,Math.PI/2,{off:1});LMICONS.push({x:86,z:-37,ic:'🖼️',name:'“Greetings from Westhaven” mural'});}

/* =============================== ghost signs ===============================
   Old paint on old brick, faded nearly to nothing. */
for(const [x,y,z,w,h,ry,lines,fg,bg,face] of [
 [52.03,4.3,-80.5,8,3.4,Math.PI/2,['DR. PELL’S TONIC','FOR WHAT AILS YOU (MOST THINGS)'],'#f4efe2','#3a2a5a','Alfa Slab One'],
 [144.03,5.2,-44.5,11,3,Math.PI/2,['WESTHAVEN VOLUNTEER','HOSE CO. No. 1 · 1911'],'#f4efe2','#7a2a22','Alfa Slab One'],
 [121.97,5.6,-44.5,11,2.6,-Math.PI/2,['DRINK CRESTVIEW COLA','5¢ · ICE COLD · 5¢'],'#fff6e0','#a8231a','Lobster'],
 [-2.97,4.8,42,6.6,2.6,Math.PI/2,['MURPHY’S · ALES & LAGERS','SINCE THE DAY IT WAS LEGAL'],'#f4efe2','#2a4a2a','Alfa Slab One']]){
 fcdPainted(scene,lines,face,fg,bg,x,y,z,w,h,ry,.75,.48);}

/* =============================== the commune's art ===============================
   Painted rocks lining the path in, a peace sign of half-buried bottles, and a bottle tree that clinks in the wind. */
{const g=new THREE.Group();scene.add(g);const rockT=[0,1,2,3,4,5].map(k=>ctex(64,64,(c,w,h)=>{const C=['#e8433a','#f39c2a','#f2d53c','#4fbf5a','#3a8ae0','#8a4ad0','#f4f1ea'];c.fillStyle=C[k];c.fillRect(0,0,w,h);
  for(let i=0;i<14;i++){c.fillStyle=C[(k+1+i%5)%7];c.beginPath();c.arc(hrand(k,i,1)*w,hrand(k,i,2)*h,3+hrand(k,i,3)*6,0,7);c.fill();}c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();for(let a=0;a<7;a+=.4)c.lineTo(32+Math.cos(a)*a*3,32+Math.sin(a)*a*3);c.stroke();},false));
 const rm=rockT.map(t=>new THREE.MeshStandardMaterial({map:t,roughness:.6,flatShading:true}));const rg=new THREE.DodecahedronGeometry(.22,0);
 for(let z=-139;z>-192;z-=2.2)for(const s of [-1,1]){const i=Math.floor(hrand(z,s,4)*6),r=mesh(rg,rm[i],CMN.x+s*(1.6+hrand(z,s,5)*.3),.1,z+hrand(z,s,6),g);r.scale.set(1,.55,1.2);r.rotation.y=hrand(z,s,7)*3;}
 /* the bottle peace sign, at the yard's edge */
 const bx=-147.5,bz=-201.5,bot=[M(0x2f7a3a,{roughness:.15,metalness:.1,transparent:true,opacity:.8}),M(0x7a4a1a,{roughness:.15,transparent:true,opacity:.8}),M(0x3a6aa8,{roughness:.15,transparent:true,opacity:.8})],bg2=new THREE.CylinderGeometry(.07,.08,.28,8);
 const put=(x,z,i)=>{mesh(bg2,bot[i%3],x,.1,z,g);cyl(.03,.035,.07,bot[i%3],x,.27,z,g,6);};
 for(let i=0;i<30;i++){const a=i/30*6.283;put(bx+Math.cos(a)*1.7,bz+Math.sin(a)*1.7,i);}for(let i=-5;i<=5;i++)put(bx,bz+i*.32,i+9);for(let i=1;i<=5;i++)for(const s of [-1,1])put(bx+s*i*.24,bz+i*.24,i+3);
 PL.post(bx,bz-2.6,'PEACE (AND QUIET)',2.2,'#3a2410','#f2c84a');
 /* the bottle tree: a dead sapling with bottles on every twig */
 {const tx=-146,tz=-213,tm=M(0x6a5034,{roughness:1});cyl(.09,.14,2.6,tm,tx,1.3,tz,g,6);for(let i=0;i<9;i++){const a=i*.7,h=1+i*.18,ex=tx+Math.cos(a)*.6,ez=tz+Math.sin(a)*.6;const b=cyl(.025,.035,.75,tm,(tx+ex)/2,h+.2,(tz+ez)/2,g,4);b.rotation.set(Math.sin(a)*.9,0,-Math.cos(a)*.9);
  const bb=mesh(bg2,bot[i%3],ex,h+.3,ez,g);bb.rotation.z=Math.PI;}addCol(tx-.2,tx+.2,tz-.2,tz+.2,2.6).noStand=true;}
 mergeStatic(g);}

/* =============================== graffiti that answers you ===============================
   Sixteen walls. The number of tags the town tolerates follows your infamy; new ones go up at night, and every day
   somebody paints a few over in almost the right colour (the patch stays). */
const LMGRAF={spots:[],tex:[]};
{const F='Permanent Marker',mk=(fn)=>lmTex(512,320,(c,w,h)=>{c.clearRect(0,0,w,h);fn(c,w,h);c.globalCompositeOperation='destination-out';for(let i=0;i<180;i++){c.globalAlpha=Math.random()*.6;c.fillRect(Math.random()*w,Math.random()*h,2+Math.random()*6,1+Math.random()*3);}c.globalCompositeOperation='source-over';c.globalAlpha=1;},[F]);
 const drip=(c,x,y,col2)=>{c.fillStyle=col2;for(let i=0;i<6;i++){const dx=x+hrand(x,i,1)*160-80;c.fillRect(dx,y,3,10+hrand(x,i,2)*40);}};
 const txt=(c,w,h,t,col2,sz,rot=-.06)=>{c.save();c.translate(w/2,h/2);c.rotate(rot);c.font=`400 ${sz}px "${F}", cursive`;{const tw=c.measureText(t).width;sz*=Math.min(2.2,w*.92/tw);c.font=`400 ${sz}px "${F}", cursive`;}c.textAlign='center';c.textBaseline='middle';c.lineWidth=sz*.12;c.strokeStyle='rgba(20,20,20,.85)';c.strokeText(t,0,0);c.fillStyle=col2;c.fillText(t,0,0);c.restore();};
 LMGRAF.tex=[
  mk((c,w,h)=>{c.fillStyle='rgba(15,15,15,.92)';lmGoosePath(c,w*.42,h*.6,2.2);c.fill('evenodd');drip(c,w*.45,h*.72,'rgba(15,15,15,.7)');c.font=`400 46px "${F}"`;c.fillText('honk.',w*.68,h*.86);}),
  mk((c,w,h)=>{txt(c,w,h,'THE GOOSE KNOWS','#e8433a',62);drip(c,w*.5,h*.62,'rgba(232,67,58,.8)');}),
  mk((c,w,h)=>{txt(c,w,h,'HONK IF YOU’RE GUILTY','#f2d53c',48,.04);}),
  mk((c,w,h)=>{c.save();c.translate(w/2,h/2);c.rotate(.05);c.fillStyle='#efe6cf';c.fillRect(-120,-140,240,280);c.fillStyle='#2a2a2a';c.textAlign='center';c.font='900 40px Georgia, serif';c.fillText('WANTED',0,-98);
   c.strokeStyle='#2a2a2a';c.lineWidth=3;c.strokeRect(-80,-78,160,110);c.fillStyle='#2a2a2a';lmGoosePath(c,-10,-20,.75);c.fill('evenodd');c.font='700 16px Georgia, serif';c.fillText('FOR EVERYTHING',0,58);c.font='italic 15px Georgia, serif';c.fillText('Reward: one (1) bread',0,82);c.fillText('Do not approach. It will approach you.',0,104);c.restore();}),
  mk((c,w,h)=>{txt(c,w,h,'GOOSE WAS HERE','#4fd0ff',64,-.1);c.font=`400 30px "${F}"`;c.fillStyle='#fff';c.fillText('(still is)',w*.62,h*.8);}),
  mk((c,w,h)=>{c.fillStyle='rgba(15,15,15,.92)';lmGoosePath(c,w*.4,h*.68,1.9);c.fill('evenodd');c.fillStyle='#f2c230';c.beginPath();const x=w*.4+88,y=h*.68-176;c.moveTo(x-30,y);c.lineTo(x-34,y-34);c.lineTo(x-14,y-16);c.lineTo(x,y-40);c.lineTo(x+14,y-16);c.lineTo(x+34,y-34);c.lineTo(x+30,y);c.closePath();c.fill();}),
  mk((c,w,h)=>{c.strokeStyle='#e8433a';c.lineWidth=10;c.beginPath();c.ellipse(w/2,h*.42,90,46,0,0,7);c.stroke();c.fillStyle='#e8433a';c.beginPath();c.arc(w/2,h*.42,26,0,7);c.fill();txt(c,w,h*1.62,'WE SEE YOU','#ffffff',30,0);}),
  mk((c,w,h)=>{txt(c,w,h,'FREE THE GOOSE','#7dff8a',60,.07);})];
 const patchM=new THREE.MeshStandardMaterial({color:col(0x9a958a),transparent:true,opacity:.5,roughness:.95,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
 for(const [x,y,z,ry] of [[46,2.2,-43.03,Math.PI],[57,2.4,-43.03,Math.PI],[69,2.2,-43.03,Math.PI],[81,2.3,-43.03,Math.PI],[95.97,2.2,-41,-Math.PI/2],[121.97,2,-49,-Math.PI/2],
  [106,2.2,21.97,Math.PI],[119,2.4,21.97,Math.PI],[-47,2.2,55.97,Math.PI],[-38,2.4,55.97,Math.PI],[15.5,2.1,56.97,Math.PI],[30,2.2,56.97,Math.PI],[47,2.2,56.97,Math.PI],[165,2.4,-72.03,Math.PI],[52,2.2,-89.97,0],[76,2.2,-93.97,0]]){
  const tag=lmWall(LMGRAF.tex[0],x,y,z,3.2,2,ry,{off:2});tag.visible=false;const pt=mesh(new THREE.PlaneGeometry(3.6,2.3),patchM,x,y,z,scene,false);pt.rotation.y=ry;pt.visible=false;
  LMGRAF.spots.push({tag,pt,st:0});}
 const sv=SAVE.lmGraf||[];LMGRAF.spots.forEach((s,i)=>lmGrafSet(s,sv[i]?sv[i][0]:0,sv[i]?sv[i][1]:i));}
function lmGrafSet(s,st,k){s.st=st;s.k=k;s.tag.visible=st===1;s.pt.visible=st===2;if(st===1)s.tag.material.map=LMGRAF.tex[k%LMGRAF.tex.length];}
function lmGrafSave(){SAVE.lmGraf=LMGRAF.spots.map(s=>[s.st,s.k]);}
DET.slow.push(()=>{if(G.prison)return;if(LMGRAF.day!==G.day){if(LMGRAF.day!==undefined)SAVE.lmInf*=.85;LMGRAF.day=G.day;}
 const want=Math.min(LMGRAF.spots.length,Math.floor(SAVE.lmInf/30)),on=LMGRAF.spots.filter(s=>s.st===1),h=G.time;const k=Math.floor(G.time*4);if(LMGRAF.k===k)return;LMGRAF.k=k;
 if((h>=21||h<5)&&on.length<want&&Math.random()<.35){const free=LMGRAF.spots.filter(s=>s.st!==1&&Math.hypot(s.tag.position.x-goose.pos.x,s.tag.position.z-goose.pos.z)>25);if(free.length){const s=pick(free);let t=Math.floor(Math.random()*LMGRAF.tex.length);if(t===7&&!SAVE.jailed&&!(SAVE.stats&&SAVE.stats.jail))t=1;lmGrafSet(s,1,t);lmGrafSave();}}
 if(h>=9&&h<17&&on.length&&(on.length>want||Math.random()<.18)){const s=on.find(s=>Math.hypot(s.tag.position.x-goose.pos.x,s.tag.position.z-goose.pos.z)>20);if(s){lmGrafSet(s,2,s.k);lmGrafSave();}}});

/* =============================== plaques ===============================
   History, such as it is. T to read. */
lmPlaque(scene,40,-20.1,Math.PI,'Historical Marker','On this spot, on April 11, 1974, nothing happened. The Westhaven Historical Society felt it should be recognized, as it is typical of the town.',{short:'On this spot, on April 11, 1974, nothing happened.'});
lmPlaque(scene,110,-20.1,Math.PI,'The Great Pickle Flood','On August 9, 1957, a Hollander Foods truck overturned at this corner, releasing 11,000 gallons of brine and an uncounted number of pickles onto Main Street. The street smelled of dill until Christmas. Some say on hot days it still does. They are right.');
lmPlaque(scene,-154.6,23.4,Math.PI/2,'St. Brendan’s','Built 1897. The bell was cast in 1902 and recast in 1903, after the first one cracked during its dedication, during the hymn, during the high note. It rings the hours from seven until ten. It is in tune. The organist is working on it.');
lmPlaque(scene,104,-63.4,Math.PI,'Westhaven','Founded in 1888 by a wagon party on its way to somewhere better. They stopped for one night because of the river. They are still here. So are their descendants, who also mean to leave.');
lmPlaque(scene,-142.2,-73,-Math.PI/2,'Westhaven Elementary','Home of the 1971 county spelling champion, Dorothy Haas, who went on to the state final and was eliminated on the word WESTHAVEN. She spelled it correctly. The judges were from out of town.');
lmPlaque(scene,38.6,-30.8,0,'Sunny’s Diner','Pie has been served on this site every day since 1962, except for eleven days in 1979, which the family does not discuss and the town does not forget.');

/* =============================== the bulletin board ===============================
   Cork, on two posts, on Main Street by the river walk. New flyers every morning (and one about you, if you’ve earned it). */
const LMFLY=['LOST CAT · answers to “Mister Pickles” · does not answer · $20 REWARD','GARAGE SALE Sat · everything must go · including Gary','PIANO LESSONS · patient teacher · very patient · ask about the 1998 recital','BAND PRACTICE IN MY GARAGE · we are called LOAM · please stop calling the police',
 'FOUND: one (1) left boot · call if it’s yours or if you have the other one','LAWN MOWED · $15 · I am eleven','YOGA BY THE DAM · Tuesdays · bring a mat and a strong stomach','WESTHAVEN MALLARDS · home game Friday 7 PM · come watch us lose',
 'CHURCH BAKE SALE · Sunday after service · the lemon bars are Doris’s · avoid','ROOM FOR RENT · quiet · no geese','HAVE YOU SEEN MY CANOE? · green · last seen going over the dam','BOOK CLUB · this month: the same book as last month · nobody finished it',
 'FARMERS’ MARKET · Saturdays 8–1 · the plaza by the bank','TOWN MEETING · re: the second bridge · bring a chair, it will be long','FREE KITTENS · they are actually free · they will not leave','LEARN ACCORDION · why not · seriously, why not',
 'MISSING: garden gnome “Herbert” · if you have him please send a postcard · from somewhere nice','KARATE FOR SENIORS · Thursdays · our sensei is 91 · do not test him','TUBA FOR SALE · barely played · I have neighbours','WANTED: a reason · call Phil',
 'TRIVIA NIGHT · The Honk Hole · teams of 4 · Phil’s team always wins · Phil is the host','CAR WASH · Saturday · by the fire dept · they will spray you too, free'];
const LMBOARD={x:64,z:-20.1,tex:null,day:-1};
{const X=LMBOARD.x,Z=LMBOARD.z,g=new THREE.Group();g.position.set(X,0,Z);g.rotation.y=Math.PI;scene.add(g);const wd=M(0x5a3e28,{roughness:.85});
 for(const s of [-1,1])box(.12,2.3,.12,wd,s*1.05,1.15,0,g);box(2.3,.14,.3,wd,0,2.3,.02,g);box(2.14,1.3,.06,M(0x6a4a2e),0,1.55,0,g);
 const c=document.createElement('canvas');c.width=1024;c.height=620;LMBOARD.cv=c;const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;LMBOARD.tex=t;
 mesh(new THREE.PlaneGeometry(2.04,1.22),new THREE.MeshStandardMaterial({map:t,roughness:.9}),0,1.55,.04,g,false);addCol(X-1.15,X+1.15,Z-.12,Z+.12,2.3).noStand=true;
 const ts=signTex('COMMUNITY BOARD','#5a3e28','#f4efe2',512,64,'700 40px Georgia, serif');mesh(new THREE.PlaneGeometry(1.4,.18),new THREE.MeshStandardMaterial({map:ts}),0,2.3,.18,g,false);
 LMSPOT.push({x:X,z:Z-.9,r:1.8,p:'Read the community board',act:()=>{const f=lmFlyers();showDlg('Community board · Main Street',f.map(s=>'· '+esc(s)).join('<br>'),[['Okay',()=>{}]]);}});}
function lmFlyers(){const d=G.day,L=LMFLY.slice(),out=[];for(let i=0;i<5;i++){const j=Math.floor(hrand(d,i,11)*L.length);out.push(L.splice(j,1)[0]);}if(SAVE.lmInf>60)out.unshift('HAVE YOU SEEN THIS GOOSE? · large · white-ish · will take your sandwich · call the police, then call your mother');return out;}
function lmBoardDraw(){const c=LMBOARD.cv.getContext('2d'),W=1024,H=620;c.fillStyle='#b08a5a';c.fillRect(0,0,W,H);for(let i=0;i<3000;i++){c.fillStyle=`rgba(${80+Math.random()*60},${50+Math.random()*40},20,.25)`;c.fillRect(Math.random()*W,Math.random()*H,3,3);}
 const f=lmFlyers(),cols=['#f4f1ea','#fff2a8','#ffd0d8','#d0f0ff','#e0ffd0','#f4f1ea'];f.forEach((s,i)=>{const x=40+(i%3)*325+hrand(G.day,i,3)*20,y=30+Math.floor(i/3)*295+hrand(G.day,i,4)*20,w=280,h=260;c.save();c.translate(x+w/2,y+h/2);c.rotate((hrand(G.day,i,5)-.5)*.12);
  c.fillStyle=cols[i%cols.length];c.fillRect(-w/2,-h/2,w,h);c.fillStyle='#c0392b';c.beginPath();c.arc(0,-h/2+12,8,0,7);c.fill();c.fillStyle='#222';c.textAlign='center';const parts=s.split(' · ');c.font='900 30px Georgia, serif';
  let yy=-h/2+56;const wrap=(t,fs,lh)=>{c.font=fs;const ws=t.split(' ');let ln='';for(const w2 of ws){if(c.measureText(ln+w2).width>w-30){c.fillText(ln,0,yy);yy+=lh;ln='';}ln+=w2+' ';}c.fillText(ln,0,yy);yy+=lh;};
  wrap(parts[0],'900 28px Georgia, serif',32);for(const p of parts.slice(1))wrap(p,'18px Georgia, serif',23);if(i===0&&SAVE.lmInf>60){c.fillStyle='#222';lmGoosePath(c,0,h/2-60,.45);c.fill('evenodd');}
  for(let k=-4;k<=4;k++){c.strokeStyle='#999';c.beginPath();c.moveTo(k*28,h/2-20);c.lineTo(k*28,h/2);c.stroke();}c.restore();});LMBOARD.tex.needsUpdate=true;LMBOARD.day=G.day;}
DET.slow.push(()=>{if(LMBOARD.day!==G.day||(SAVE.lmInf>60)!==LMBOARD.inf){LMBOARD.inf=SAVE.lmInf>60;lmBoardDraw();}});

/* =============================== small things ===============================
   Sneakers over a wire on the 26, a bike frame locked to a post on Main Street, a fish mailbox on Lakeview Drive. */
{const poles=[];scene.traverse(o=>{if(o.isInstancedMesh&&o.geometry.parameters&&o.geometry.parameters.height===8.4&&o.geometry.parameters.radiusTop===.13){const m=new THREE.Matrix4(),p=new THREE.Vector3();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);p.setFromMatrixPosition(m);poles.push([p.x,p.z]);}}});
 let best=null,bd=1e9;for(const a of poles)for(const b of poles){if(a===b||Math.abs(a[1]-b[1])>.1||b[0]<=a[0]||b[0]-a[0]>32)continue;const d=Math.hypot((a[0]+b[0])/2+99,a[1]-29.85);if(d<bd){bd=d;best=[a,b];}}
 if(best){const x=(best[0][0]+best[1][0])/2,z=best[0][1],y=7.94-.55,lace=M(0xf4f4f4,{roughness:.9});const shoe=(dx,dy,c)=>{const s=new THREE.Group();s.position.set(x+dx,y-dy,z);s.rotation.set(0,dx*3,.5*dx);scene.add(s);
   box(.12,.1,.3,M(c,{roughness:.7}),0,0,0,s);box(.13,.04,.31,M(0xf2f2f2),0,-.06,0,s);box(.11,.06,.12,M(c),0,.07,-.06,s);};
  cyl(.006,.006,.5,lace,x-.06,y-.22,z,scene,4);cyl(.006,.006,.36,lace,x+.06,y-.16,z,scene,4);shoe(-.06,.5,0xc0392b);shoe(.07,.36,0xc0392b);}}
{const x=66.5,z=-20.95,g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const pm=M(0x2d3136,{metalness:.6,roughness:.4}),fr=M(0x2a6ad0,{metalness:.4,roughness:.4}),rs=M(0x8a5a2a,{roughness:1});
 cyl(.04,.04,2.6,pm,0,1.3,0,g,8);const ps=signTex('2 HR PARKING','#f4f4f4','#b32020',256,256,'900 48px Arial');mesh(new THREE.PlaneGeometry(.32,.32),new THREE.MeshStandardMaterial({map:ps,roughness:.6}),0,2.35,.05,g,false);
 const bf=new THREE.Group();bf.position.set(.18,0,0);bf.rotation.set(0,Math.PI/2,-.12);g.add(bf);const tube=(a,b,m)=>{const d=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=d.length();const c=mesh(new THREE.CylinderGeometry(.022,.022,L,6),m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,bf);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());};
 const B=[0,.32,-.42],C=[0,.95,-.2],H=[0,.92,.42],S=[0,.32,.5];tube(B,C,fr);tube(C,H,fr);tube(H,B,fr);tube(B,[0,.33,-.95],fr);tube(C,[0,.33,-.95],fr);tube(H,[0,.35,.55],fr);
 for(let i=0;i<6;i++)sph(.03,rs,0,.4+hrand(i,1,2)*.5,-.3+hrand(i,2,2)*.6,bf,5,4);
 const lk=mesh(new THREE.TorusGeometry(.09,.018,6,14,Math.PI),M(0x1a1a1a,{metalness:.6}),.08,.55,0,g);lk.rotation.y=Math.PI/2;box(.22,.05,.05,M(0x1a1a1a,{metalness:.6}),.08,.48,0,g);
 addCol(x-.1,x+.35,z-.55,z+.55,1).noStand=true;mergeStatic(g);}
{const x=-69,z=-145.6,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.PI;scene.add(g);const fm=M(0x5ab0c8,{roughness:.45,metalness:.2}),fin=M(0xe8a33a,{roughness:.5});
 cyl(.05,.05,1,M(0x6a4a2e),0,.5,0,g,8);const body=sph(.28,fm,0,1.12,0,g,14,10);body.scale.set(.6,.75,1.4);const tl=cone(.24,.36,fin,0,1.12,-.5,g,4);tl.rotation.x=-Math.PI/2;tl.scale.set(.3,1,1);
 for(const s of [-1,1]){sph(.05,M(0xffffff),s*.15,1.22,.28,g,8,6);sph(.025,M(0x111111),s*.17,1.22,.31,g,6,4);}const mo=mesh(new THREE.TorusGeometry(.06,.02,6,12),M(0xc0392b),0,1.08,.4,g);
 box(.02,.26,.1,fin,0,1.42,0,g);box(.03,.22,.03,M(0xc0392b),.18,1.25,-.1,g);addCol(x-.2,x+.2,z-.4,z+.4,1.4).noStand=true;mergeStatic(g);
 LMSPOT.push({x,z:z-.8,r:1.4,p:'Look at the fish mailbox',act:()=>toast('<em>A mailbox shaped like a fish.</em>The mail goes in its mouth. Today there is a postcard in there from Herbert, a garden gnome, who is in Florida.')});}

/* =============================== the river walk benches remember people ===============================*/
{const words=['For Doris, who hated it here, and stayed anyway','In memory of Walt Brenner · he fed the ducks too much','For Ruth & Abe Stern · 61 years on this river','Earl “Pops” Duval · gone fishing · caught nothing',
 'For Marjorie, who sat here every Sunday and judged everyone','Harold Kim · 1931–2019 · he would have wanted a better bench','For Sal’s mother · she always had a sandwich','In loving memory of nobody in particular · donated by the Lions Club',
 'For Pearl · she saw the goose first','Bernice Okafor · she knew everyone’s business · now this is hers','For the Thursday Walkers · 1988–2016 · we kept walking','Lt. Gus Wendt · Westhaven Fire · he got the cat down'];
 const pm=new THREE.MeshStandardMaterial({color:col(0xc9a24c),metalness:.8,roughness:.35});const B=(RIVERWALK.benches||[]);
 B.forEach((b,i)=>{const s=BENCHSPOTS.find(q=>Math.abs(q.x-b.x)<.01&&Math.abs(q.z-b.z)<.01),r=s?s.r:0,w=words[i%words.length],cr=Math.cos(r),sr=Math.sin(r);
  const p=box(.34,.06,.012,pm,b.x+sr*-.26,.72,b.z+cr*-.26,scene,false);p.rotation.set(-.25,r,0,'YXZ');
  LMSPOT.push({x:b.x+sr*.6,z:b.z+cr*.6,r:1.2,p:'Read the bench plaque',act:()=>toast(`<em>A little brass plate.</em>“${esc(w)}.”`)});});}

/* =============================== Main Street ===============================
   The 26 between the 36 and the 150. Acorn lampposts both sides with WESTHAVEN banners and two hanging baskets each,
   strings of bulbs zig-zagging across the street between them, and painted crosswalks at the 90. */
{const g=new THREE.Group();scene.add(g);const pm=M(0x1f2a24,{metalness:.55,roughness:.45}),glob=new THREE.MeshStandardMaterial({color:col(0xfff4d8),emissive:col(0xffe0a0),emissiveIntensity:0,roughness:.3,transparent:true,opacity:.92});windowMats.push(glob);
 const XS=[48,60,78,104,116,128,140],ZN=-29.75,ZS=-22.25,tops=[];
 const bannerT=[0,1].map(k=>lmTex(128,320,(c,w,h)=>{c.fillStyle=k?'#1d3557':'#efe3c6';c.fillRect(0,0,w,h);c.fillStyle=k?'#efe3c6':'#1d3557';c.textAlign='center';c.font='400 26px "Alfa Slab One", Impact';c.save();c.translate(w/2,h*.62);c.rotate(-Math.PI/2);c.fillText('WESTHAVEN',0,9);c.restore();
  c.font='700 16px Georgia, serif';c.fillText('EST.',w/2,h*.12);c.fillText('1888',w/2,h*.19);c.strokeStyle=k?'#efe3c6':'#1d3557';c.lineWidth=4;c.beginPath();for(let x=10;x<w-10;x+=4)c.lineTo(x,h*.92+Math.sin(x*.15)*5);c.stroke();},['Alfa Slab One']));
 const flower=[M(0xe84a6a),M(0xf2c230),M(0xffffff),M(0xc04ad0),M(0xff7a2a)],moss=M(0x3f6a2a,{roughness:.9}),basket=M(0x6a4a2e,{roughness:.95});
 const post=(x,z,i)=>{lmPost(x,z);const s=z<-26?1:-1;/* banner on the street side, two baskets on arms */
  const b=mesh(new THREE.PlaneGeometry(.5,1.25),new THREE.MeshStandardMaterial({map:bannerT[i%2],roughness:.85,side:THREE.DoubleSide}),x+.3,3.05,z,g,false);b.rotation.y=Math.PI/2;box(.04,.04,.7,pm,x+.3,3.7,z,g).rotation.y=Math.PI/2;box(.7,.04,.04,pm,x+.18,3.7,z,g);
  for(const d of [-1,1]){box(.04,.04,.75,pm,x,3.45,z+d*.38,g);cyl(.006,.006,.35,pm,x,3.27,z+d*.72,g,4);const bk=mesh(new THREE.SphereGeometry(.26,10,6,0,6.3,Math.PI/2,Math.PI/2),basket,x,3.1,z+d*.72,g);mesh(new THREE.CircleGeometry(.25,10),moss,x,3.1,z+d*.72,g).rotation.x=-Math.PI/2;
   for(let k=0;k<9;k++){const a=k*.7,r=.06+hrand(x+d,k,1)*.2;sph(.06,flower[(k+i)%5],x+Math.cos(a)*r,3.13+hrand(x,k,2)*.08,z+d*.72+Math.sin(a)*r,g,5,4);}
   for(let k=0;k<5;k++){const a=k*1.3;const v=cyl(.015,.01,.35,moss,x+Math.cos(a)*.22,2.92,z+d*.72+Math.sin(a)*.22,g,4);}}};
 function lmPost(x,z){const k=lmPost.n=(lmPost.n||0)+1;cyl(.09,.13,3.9,pm,x,1.95,z,g,10);cyl(.17,.2,.5,pm,x,.25,z,g,10);for(const y of [1,2.6])mesh(new THREE.TorusGeometry(.11,.025,5,12),pm,x,y,z,g).rotation.x=Math.PI/2;
  cyl(.12,.16,.16,pm,x,3.97,z,g,10);const gl=sph(.26,glob,x,4.25,z,g,12,10);gl.scale.y=1.3;cone(.2,.2,pm,x,4.65,z,g,10);sph(.04,pm,x,4.78,z,g,6,4);addCol(x-.14,x+.14,z-.14,z+.14,4).noStand=true;tops.push([x,4.45,z]);}
 XS.forEach((x,i)=>{post(x,ZN,i);post(x,ZS,i+1);});
 /* string lights: north post i to south post i+1, south post i to north post i+1, sagging, a bulb every 0.7 m */
 const wire=M(0x1a1a1a),bl=[];const span=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[2]-a[2]),n=Math.max(4,Math.round(L/2)),sag=.7;let pv=a;
  for(let i=1;i<=n;i++){const f=i/n,P=[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f-sag*4*f*(1-f),a[2]+(b[2]-a[2])*f];const d=new THREE.Vector3(P[0]-pv[0],P[1]-pv[1],P[2]-pv[2]),l=d.length();const c=mesh(new THREE.CylinderGeometry(.01,.01,l,4),wire,(P[0]+pv[0])/2,(P[1]+pv[1])/2,(P[2]+pv[2])/2,g,false);c.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());pv=P;}
  const nb=Math.round(L/.7);for(let i=1;i<nb;i++){const f=i/nb;bl.push([a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f-sag*4*f*(1-f)-.07,a[2]+(b[2]-a[2])*f]);}};
 for(let i=0;i+1<XS.length;i++){if((XS[i]<90)!==(XS[i+1]<90))continue;const N=t=>tops[t*2],Sx=t=>tops[t*2+1];span(N(i),Sx(i+1));span(Sx(i),N(i+1));}
 for(let i=0;i<XS.length;i++)span(tops[i*2],tops[i*2+1]);
 {const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.055,6,4),bulbM,bl.length),o=new THREE.Object3D();bl.forEach((p,i)=>{o.position.set(p[0],p[1],p[2]);o.updateMatrix();im.setMatrixAt(i,o.matrix);});im.frustumCulled=false;scene.add(im);}
 /* painted crosswalks at the 90: river-blue bars between cream ones, a wavy line through them */
 const cwT=ctex(256,512,(c,w,h)=>{c.fillStyle='#2e6f9e';c.fillRect(0,0,w,h);c.fillStyle='#f2ead2';for(let i=0;i<8;i++)c.fillRect(0,i*h/8+h/32,w,h/16);c.strokeStyle='#e8a33a';c.lineWidth=12;c.beginPath();for(let y=0;y<=h;y+=8)c.lineTo(w/2+Math.sin(y*.05)*w*.3,y);c.stroke();},false);
 const cwM=new THREE.MeshStandardMaterial({map:cwT,roughness:.75,polygonOffset:true,polygonOffsetFactor:-4});
 for(const [x,z,w,d,r] of [[84.3,-26,3,7,0],[95.7,-26,3,7,0],[90,-32.2,3,7,Math.PI/2],[90,-19.8,3,7,Math.PI/2]]){const m=mesh(new THREE.PlaneGeometry(w,d),cwM,x,.03,z,g,false);m.rotation.set(-Math.PI/2,0,r);m.receiveShadow=true;}
 mergeStatic(g);LMICONS.push({x:63,z:-26,ic:'💡',name:'Main Street'});}

/* =============================== painted utility boxes, hydrants, manholes ===============================*/
{const scenes=[['#2e6f9e','fish'],['#f2c230','sunflowers'],['#6aa84f','cow'],['#e8a33a','sunset'],['#8fc0d8','heron'],['#c0392b','pie']];
 const T=scenes.map(([bg,k])=>ctex(256,256,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);
  if(k==='fish'){c.fillStyle='#f2a33a';for(let i=0;i<5;i++){const x=40+i*45,y=60+(i%2)*90;c.beginPath();c.ellipse(x,y,30,14,0,0,7);c.fill();c.beginPath();c.moveTo(x-26,y);c.lineTo(x-46,y-14);c.lineTo(x-46,y+14);c.fill();}c.strokeStyle='#bfe0f2';c.lineWidth=5;for(let y=30;y<h;y+=50){c.beginPath();for(let x=0;x<w;x+=6)c.lineTo(x,y+Math.sin(x*.06)*8);c.stroke();}}
  if(k==='sunflowers'){for(let i=0;i<4;i++){const x=40+i*60,y=80+(i%2)*50;c.fillStyle='#3f7a2a';c.fillRect(x-3,y,6,h-y);c.fillStyle='#f29a1a';for(let a=0;a<6.3;a+=.5){c.beginPath();c.ellipse(x+Math.cos(a)*22,y+Math.sin(a)*22,12,6,a,0,7);c.fill();}c.fillStyle='#5a3a1a';c.beginPath();c.arc(x,y,14,0,7);c.fill();}}
  if(k==='cow'){c.fillStyle='#fff';c.fillRect(50,90,150,80);c.fillRect(190,70,50,50);c.fillStyle='#222';c.fillRect(80,100,40,30);c.fillRect(150,140,30,25);for(const x of [60,90,160,185])c.fillRect(x,170,12,40);c.fillStyle='#f2a0a0';c.fillRect(215,100,26,18);}
  if(k==='sunset'){c.fillStyle='#ffd06a';c.beginPath();c.arc(w/2,h*.6,60,Math.PI,0);c.fill();c.fillStyle='#2e6f9e';c.fillRect(0,h*.6,w,h*.4);c.fillStyle='#d9d0bf';c.fillRect(0,h*.55,w*.4,h*.06);}
  if(k==='heron'){c.strokeStyle='#4a5a6a';c.lineWidth=8;c.beginPath();c.moveTo(130,200);c.lineTo(130,140);c.moveTo(140,200);c.lineTo(138,140);c.stroke();c.fillStyle='#6a7a8a';c.beginPath();c.ellipse(140,120,40,22,-.3,0,7);c.fill();c.lineWidth=7;c.beginPath();c.moveTo(165,105);c.quadraticCurveTo(190,70,170,50);c.stroke();c.fillStyle='#e8a33a';c.beginPath();c.moveTo(170,48);c.lineTo(205,52);c.lineTo(172,56);c.fill();}
  if(k==='pie'){c.fillStyle='#e8c07a';c.beginPath();c.arc(w/2,h/2+20,80,Math.PI,0);c.fill();c.fillStyle='#8a2a2a';c.fillRect(w/2-80,h/2+18,160,14);c.fillStyle='#fff6e0';c.font='700 34px "Pacifico", cursive';c.textAlign='center';c.fillText('pie',w/2,70);}
  c.fillStyle='rgba(255,255,255,.75)';c.font='12px Arial';c.textAlign='right';c.fillText('WESTHAVEN ARTS · 2014',w-8,h-8);},false));
 const gm=M(0x4a5a4a,{roughness:.6,metalness:.4});
 [[46,-20.95],[82,-20.95],[98,-20.95],[136,-20.95],[-38.6,-20.9],[40.9,30.2]].forEach(([x,z],i)=>{const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const mm=new THREE.MeshStandardMaterial({map:T[i%T.length],roughness:.55,metalness:.15});
  box(.95,1.15,.5,mm,0,.6,0,g);box(1,.06,.55,gm,0,1.2,0,g);box(1,.06,.55,gm,0,.03,0,g);addCol(x-.5,x+.5,z-.27,z+.27,1.2);});
 /* hydrants, painted by the high school art club: a ladybug, a firefighter, the flag, a mallard */
 const HP=[['ladybug','#c8231b'],['fireman','#2a4a8a'],['stripes','#f4f4f4'],['mallard','#2a6a3a']];
 const HT=HP.map(([k,bg])=>ctex(128,64,(c,w,h)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);if(k==='ladybug'){c.fillStyle='#111';for(let i=0;i<10;i++){c.beginPath();c.arc(hrand(i,1,3)*w,hrand(i,2,3)*h*.7+8,5,0,7);c.fill();}c.fillRect(0,0,w,10);}
  if(k==='fireman'){c.fillStyle='#f2c230';c.fillRect(0,h*.55,w,6);c.fillStyle='#f0c8a0';c.fillRect(0,h*.15,w,h*.2);c.fillStyle='#111';for(const x of [.2,.7]){c.fillRect(w*x,h*.2,5,5);c.fillRect(w*x+14,h*.2,5,5);}}
  if(k==='stripes'){for(let i=0;i<7;i++){c.fillStyle=i%2?'#f4f4f4':'#b22234';c.fillRect(0,i*h/7,w,h/7+1);}c.fillStyle='#3c3b6e';c.fillRect(0,0,w*.3,h*.3);}
  if(k==='mallard'){c.fillStyle='#2a8a4a';c.fillRect(0,0,w,h*.3);c.fillStyle='#fff';c.fillRect(0,h*.3,w,4);c.fillStyle='#7a5a3a';c.fillRect(0,h*.34,w,h*.66);c.fillStyle='#f2c230';c.fillRect(w*.1,h*.18,12,6);c.fillRect(w*.6,h*.18,12,6);}},false));
 [[59.5,-20.9],[121.5,-20.9],[93.9,-36],[-35,-20.9]].forEach(([x,z],i)=>{const r=new THREE.MeshStandardMaterial({map:HT[i],roughness:.5,metalness:.15}),hg=new THREE.Group();hg.position.set(x,0,z);scene.add(hg);
  lathe('hydP',[[0,0],[.2,0],[.2,.06],[.16,.09],[.15,.12],[.13,.14],[.13,.5],[.16,.52],[.16,.56],[.13,.6],[.12,.66],[.08,.74],[.04,.76],[.04,.8],[.06,.82],[0,.84]],r,0,0,0,hg,14);
  for(const s of [-1,1]){const n=cyl(.055,.055,.12,r,s*.15,.42,0,hg,10);n.rotation.z=Math.PI/2;cyl(.07,.07,.04,M(0xb5b9bd,{metalness:.7,roughness:.35}),s*.22,.42,0,hg,6).rotation.z=Math.PI/2;}
  addCol(x-.18,x+.18,z-.18,z+.18,.8);HYD.push({x,z,on:0,sndT:0});});
 /* manhole covers: cast iron, the town seal (the river and the dam), CITY OF WESTHAVEN · 1888 round the rim */
 const mt=lmTex(256,256,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='#3a3a3a';c.beginPath();c.arc(w/2,h/2,126,0,7);c.fill();c.strokeStyle='#5a5a5a';c.lineWidth=8;c.beginPath();c.arc(w/2,h/2,120,0,7);c.stroke();c.beginPath();c.arc(w/2,h/2,78,0,7);c.stroke();
  c.fillStyle='#6a6a6a';c.font='700 19px "Cinzel", Georgia';c.textAlign='center';const s='CITY OF WESTHAVEN · 1888 · ';for(let i=0;i<s.length;i++){c.save();c.translate(w/2,h/2);c.rotate(i/s.length*6.283);c.fillText(s[i],0,-92);c.restore();}
  c.fillStyle='#626262';c.fillRect(w/2-55,h/2-8,110,16);for(let i=0;i<5;i++)c.fillRect(w/2-50+i*24,h/2+8,8,14);c.strokeStyle='#626262';c.lineWidth=5;for(let y of [h/2+34,h/2+48]){c.beginPath();for(let x=w/2-55;x<=w/2+55;x+=5)c.lineTo(x,y+Math.sin(x*.18)*4);c.stroke();}
  c.fillStyle='#626262';for(let a=0;a<6.28;a+=.52){c.beginPath();c.arc(w/2+Math.cos(a)*60,h/2-34+Math.sin(a)*14,3,0,7);c.fill();}},['Cinzel']);
 const mm=new THREE.MeshStandardMaterial({map:mt,transparent:true,alphaTest:.3,roughness:.6,metalness:.5,polygonOffset:true,polygonOffsetFactor:-4});
 for(const [x,z] of [[52,-24.4],[70,-27.6],[112,-24.4],[134,-27.6],[90,-48],[90,-82],[91.6,-104],[-60,-24.4],[18,27.6],[-60,60],[0,100]]){const m=mesh(new THREE.CircleGeometry(.62,24),mm,x,.028,z,scene,false);m.rotation.x=-Math.PI/2;m.receiveShadow=true;}}

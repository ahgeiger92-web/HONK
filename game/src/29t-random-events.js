/* ---------- open world, part 3: things just happen ----------
   Every couple of game hours in the daytime there's a chance something turns up somewhere in town (REV.cur):
   a cow loose from Holloway Dairy (honk at it and it heads home; Dolores pays), a kid's lemonade stand in front of
   their house (T to buy; any chaos next to it and the kid and their parents remember), a burst water main (stand in
   it: free shower), a taco truck (T to buy), or a hot-air balloon drifting over. Each one is posted to the
   neighbours' group and gets a ! on the map. Nothing here is saved; events end when their time is up. */
const REV={cur:null,next:0};
const revNow=()=>(G.day||1)*24+G.time;
const revG={stand:new THREE.Group(),gey:new THREE.Group(),truck:new THREE.Group(),bal:new THREE.Group()};
for(const k in revG){scene.add(revG[k]);revG[k].visible=false;}
/* the props, built once and moved where they're needed */
{const g=revG.stand,w=M(0xe9d8a6,{roughness:.8});box(1.6,.08,.7,w,0,.78,0,g);for(const [x,z] of [[-.7,-.28],[.7,-.28],[-.7,.28],[.7,.28]])box(.06,.78,.06,w,x,.39,z,g);
 cyl(.1,.09,.28,M(0xf2e14a,{roughness:.2,transparent:true,opacity:.8}),-.3,.96,0,g,10);for(let i=0;i<3;i++)cyl(.04,.035,.12,M(0xf4f4f4),.15+i*.14,.88,.1,g,8);
 const t=signTex('LEMONADE $1','#f4f1ea','#d8402a',1024,170,'900 110px Impact, Arial');const s=mesh(new THREE.PlaneGeometry(1.5,.25),new THREE.MeshStandardMaterial({map:t,roughness:.8,side:THREE.DoubleSide}),0,.6,.36,g,false);
 const kid=makeHuman({skin:0xe0b18f,shirt:0xf2c230,pants:0x2c5fa8,hair:0x6a4a2a,scale:.6});scene.remove(kid.g);kid.g.position.set(0,0,-.75);g.add(kid.g);revG.stand.kid=kid;}
{const g=revG.gey,wm=new THREE.MeshStandardMaterial({color:col(0xcfe6f0),transparent:true,opacity:.55,roughness:.1});const jet=cyl(.18,.35,1,wm,0,.5,0,g,10);g.jet=jet;
 const pd=mesh(new THREE.CircleGeometry(3.2,24),new THREE.MeshStandardMaterial({color:col(0x5a7a8a),transparent:true,opacity:.55,roughness:.05}),0,.03,0,g,false);pd.rotation.x=-Math.PI/2;
 for(const [x,z] of [[-1.6,1.2],[1.6,-1.2]]){cone(.25,.7,M(0xf27a1a),x,.35,z,g,10);box(.36,.06,.36,M(0x222222),x,.03,z,g);}g.drops=[];for(let i=0;i<14;i++){const d=sph(.07,wm,0,0,0,g,6,4);g.drops.push({m:d,a:rand(0,6.28),t:rand(0,1)});}}
{const g=revG.truck,v=makeCar('van',0xf2c230);g.add(v.g);g.van=v;const t=signTex('TACOS · EVERY DAY IS TUESDAY','#1d1f22','#f2c230',1024,170,'900 64px Impact, Arial');
 for(const s of [-1,1]){const p=mesh(new THREE.PlaneGeometry(3.6,.6),new THREE.MeshStandardMaterial({map:t,roughness:.7}),s*(v.W/2+.02),1.95,0,g,false);p.rotation.y=s*Math.PI/2;}
 const aw=box(.08,.06,2.4,M(0xd8402a),v.W/2+.6,2.2,0,g);aw.rotation.z=-.35;const ven=makeHuman({skin:0xc68b59,shirt:0xf4f4f4,pants:0x2b2b2b,hair:0x111111,cap:0xd8402a});scene.remove(ven.g);ven.g.position.set(v.W/2-.5,.2,0);ven.g.rotation.y=Math.PI/2;g.add(ven.g);}
{const g=revG.bal,cv=ctex(256,128,(c,w,h)=>{const C=['#d8402a','#f2c230','#2c5fa8','#f4f1ea'];for(let i=0;i<8;i++){c.fillStyle=C[i%4];c.fillRect(i*w/8,0,w/8+1,h);}},false);
 const env=mesh(new THREE.SphereGeometry(5,20,14),new THREE.MeshStandardMaterial({map:cv,roughness:.7}),0,8,0,g);env.scale.y=1.2;box(1.6,1,1.6,M(0x8a5a32,{roughness:.9}),0,0,0,g);
 for(const [x,z] of [[-.75,-.75],[.75,-.75],[-.75,.75],[.75,.75]]){const r=cyl(.02,.02,3.4,M(0x333333),x*1.6,2.1,z*1.6,g,4);r.rotation.z=x*.3;r.rotation.x=-z*.3;}}
/* where things can happen: road nodes in town, away from the goose */
function revSpot(min=30){const N=NAV.nodes.filter(p=>Math.abs(p.x)<140&&p.z>-120&&p.z<120&&!inBridge(p.x,p.z)&&Math.hypot(p.x-goose.pos.x,p.z-goose.pos.z)>min);return N.length?pick(N):null;}
const REVKINDS={
 cow:{h:[8,18],go(){const s=revSpot(25);if(!s||!COWS.length)return null;const src=COWS[0],hi=src.g.children.indexOf(src.hd),li=src.legs.map(l=>src.g.children.indexOf(l));const g=src.g.clone();scene.add(g);
   const c={g,hd:g.children[hi],legs:li.map(k=>g.children[k]),pos:V(s.x+4,0,s.z+4),rot:rand(0,6),tgt:null,t:2,name:'Loose cow',h2:1.6,sayCD:0,bubbleT:0,flee:0,pen:[-EDGE_X,ANX.x1,-EDGE_N,EDGE_Z],loose:true};g.position.copy(c.pos);COWS.push(c);
   post('Westhaven Neighbors (Admin)','There is a COW on the road. One of the Holloway cows. Dolores says honk at it and it’ll go home. Dolores says that about her husband, too.');return {k:'cow',x:c.pos.x,z:c.pos.z,c,len:4};},
  tick(e,dt){const c=e.c;e.x=c.pos.x;e.z=c.pos.z;if(!c.homing)return;const P=[186.5,225.5,70.5+DAIRY_DZ,139.5+DAIRY_DZ];c.tgt={x:206,z:105+DAIRY_DZ};c.t=5;
   if(Math.hypot(goose.pos.x-c.pos.x,goose.pos.z-c.pos.z)>70&&!(c.pos.x>P[0]&&c.pos.x<P[1]&&c.pos.z>P[2]&&c.pos.z<P[3])){c.pos.set(rand(195,215),0,rand(80,130));c.g.position.copy(c.pos);}
   else{const a=Math.atan2(206-c.pos.x,105-c.pos.z);c.rot=a;c.pos.x+=Math.sin(a)*1.8*dt;c.pos.z+=Math.cos(a)*1.8*dt;}
   if(c.pos.x>P[0]&&c.pos.x<P[1]&&c.pos.z>P[2]&&c.pos.z<P[3]){c.pen=P;c.loose=false;c.homing=false;addCash(10,'Dolores: the cow');toast('<em>Home.</em>The cow is back in the pasture. Dolores left $10 under a rock for you. She knew you’d find it. You did.');e.done=true;}},
  honk(e){const c=e.c;if(!c.homing&&Math.hypot(goose.pos.x-c.pos.x,goose.pos.z-c.pos.z)<9){c.homing=true;sayText(c,'MOO.',true);toast('<em>Moo.</em>The cow looks at you, sighs and turns for home. It knows the way. It always knew the way.');}},
  end(e){if(e.c.loose){const i=COWS.indexOf(e.c);if(i>=0)COWS.splice(i,1);scene.remove(e.c.g);}}},
 lemonade:{h:[12,18],go(){const H=pick(RHOMES.filter(H=>H.fam.some(r=>r.kid)&&Math.hypot(H.x-goose.pos.x,H.z-goose.pos.z)>25));if(!H)return null;const kid=H.fam.find(r=>r.kid);
   const x=H.h.front.x+2.4,z=H.h.front.z-H.f*.6;const g=revG.stand;g.position.set(x,0,z);g.rotation.y=H.f>0?0:Math.PI;g.visible=true;
   post('Westhaven Neighbors (Admin)',`${kid.first} ${H.last} (age 8) has opened a lemonade stand outside ${H.addr}. $1. ${kid.first} has a cash box and a business plan. Please be kind. Please buy lemonade.`);
   return {k:'lemonade',x,z,H,kid,len:2.5,col:addCol(x-.85,x+.85,z-.4,z+.4,.85)};},
  tick(e){const k=revG.stand.kid;animHuman(k,1/60,'idle',0,G.t);},
  end(e){revG.stand.visible=false;e.col.h=-1;}},
 geyser:{h:[0,24],go(){const s=revSpot(30);if(!s)return null;const g=revG.gey;g.position.set(s.x,0,s.z);g.visible=true;
   post('Westhaven Neighbors (Admin)','Water main break on the road. Public Works is “on it.” Public Works is at the diner. Kids, please stop running through it. Kevin, you are 41.');return {k:'geyser',x:s.x,z:s.z,len:1.5};},
  tick(e,dt){const g=revG.gey;g.jet.scale.set(1,3+Math.sin(G.t*9)*.6,1);g.jet.position.y=g.jet.scale.y/2;for(const d of g.drops){d.t+=dt*.9;if(d.t>1){d.t=0;d.a=rand(0,6.28);}const r=d.t*2.6;d.m.position.set(Math.cos(d.a)*r,3.6*Math.sin(d.t*Math.PI)+.2,Math.sin(d.a)*r);}
   if(Math.hypot(goose.pos.x-e.x,goose.pos.z-e.z)<2.2&&!INSIDE&&!DRV.car){LF.hyg=Math.min(100,LF.hyg+dt*10);if(!e.wet){e.wet=1;toast('<em>Free shower.</em>Municipal water, high pressure, no charge. Best day of your life, possibly.');}}},
  end(){revG.gey.visible=false;}},
 tacos:{h:[11,19],go(){const S=[[52,-16],[58,28],[-52,16]].filter(([x,z])=>Math.hypot(x-goose.pos.x,z-goose.pos.z)>20);if(!S.length)return null;const [x,z]=pick(S);const g=revG.truck;g.position.set(x,0,z);g.rotation.y=0;g.visible=true;const v=g.van;
   post('Westhaven Neighbors (Admin)','The taco truck is back!! Everyone pretend to be cool about it.');return {k:'tacos',x,z,len:2.5,col:addCol(x-v.W/2-.1,x+v.W/2+.1,z-v.L/2-.1,z+v.L/2+.1,2.4),cx:x+v.W/2+1.2,cz:z};},
  end(e){revG.truck.visible=false;e.col.h=-1;}},
 balloon:{h:[7,19],go(){const z=rand(-80,80);const g=revG.bal;g.position.set(-260,70,z);g.visible=true;post('Westhaven Neighbors (Admin)','Is that a hot-air balloon? Who is in the hot-air balloon? Why is the hot-air balloon waving?');return {k:'balloon',x:-260,z,len:2,noMap:false};},
  tick(e,dt){const g=revG.bal;g.position.x+=dt*2.4;g.position.y=70+Math.sin(G.t*.2)*4;e.x=g.position.x;if(g.position.x>260)e.done=true;},end(){revG.bal.visible=false;}}};
function revStart(k){const K=REVKINDS[k];const e=K.go();if(!e)return null;e.until=revNow()+e.len;REV.cur=e;return e;}
function revEnd(){const e=REV.cur;if(!e)return;const K=REVKINDS[e.k];if(K.end)K.end(e);REV.cur=null;}
DET.tick.push(dt=>{if(G.prison)return;const e=REV.cur,now=revNow();
 if(e){const K=REVKINDS[e.k];if(K.tick)K.tick(e,dt);if(e.done||now>e.until&&(e.k!=='cow'||Math.hypot(goose.pos.x-e.x,goose.pos.z-e.z)>60))revEnd();return;}
 if(!REV.next)REV.next=now+rand(.5,1.5);if(now<REV.next||INSIDE)return;REV.next=now+rand(1.5,3);if(Math.random()>.65)return;
 const L=Object.keys(REVKINDS).filter(k=>G.time>=REVKINDS[k].h[0]&&G.time<REVKINDS[k].h[1]);if(L.length)revStart(pick(L));});
{const _dh=doHonk;doHonk=function(){const r=_dh.apply(this,arguments);const e=REV.cur;if(e&&REVKINDS[e.k].honk)REVKINDS[e.k].honk(e);return r;};}
{const _ch=chaos;chaos=function(pts,text,pos){const r=_ch.apply(this,arguments);const e=REV.cur;if(e&&e.k==='lemonade'&&!e.ruined&&pos&&Math.hypot(pos.x-e.x,pos.z-e.z)<5){e.ruined=true;
   remember(e.kid.n,-15,'wrecked my lemonade stand');for(const r of e.H.fam)if(!r.kid)remember(r.n,-8,'wrecked our kid’s lemonade stand');
   toast('<em>The stand.</em>It was a small business. It was a dream. It was mostly sugar. It is on the lawn now.','bad');e.until=revNow()+.1;}return r;};}
/* T to buy */
function revShop(){const e=REV.cur;if(!e||INSIDE||DRV.car||G.prison)return null;if(e.k==='lemonade'&&!e.ruined&&Math.hypot(goose.pos.x-e.x,goose.pos.z-(e.z))<2.2)return e;if(e.k==='tacos'&&Math.hypot(goose.pos.x-e.cx,goose.pos.z-e.cz)<2.4)return e;return null;}
{const _lt=lifeTalk;lifeTalk=function(){const e=revShop();if(e){if(e.k==='lemonade')showDlg(`${e.kid.first} · Lemonade`,'“It’s one dollar. It’s fresh. I squoze it myself. Squeezed. I squoze it.”',[[`Buy a cup (${priceOf(1)} cash)`,()=>{if(!spendCash(1,'Lemonade'))return;LF.hunger=Math.min(100,LF.hunger+10);remember(e.kid.n,5,null,'bought my lemonade');showDlg(`${e.kid.first} · Lemonade`,`${e.kid.first} pours it into a saucer for you without being asked. It is mostly sugar. It is perfect. +10 food.`,[]);}],['No thanks',()=>{}]]);
   else showDlg('Taco truck','“Three tacos, five bucks. I don’t make the rules. I do make the tacos.”',[[`Three tacos (${priceOf(5)} cash)`,()=>{if(!spendCash(5,'Tacos'))return;LF.hunger=Math.min(100,LF.hunger+25);showDlg('Taco truck','He hands them down to you on a paper plate. You eat the plate too. Nobody comments. +25 food.',[]);}],['Just looking',()=>{}]]);return true;}return _lt.apply(this,arguments);};
 const _lp=lifePrompt;lifePrompt=function(){const r=_lp.apply(this,arguments);if(r)return r;const e=revShop();return e?(e.k==='lemonade'?`<span class="kbd">T</span> ${esc(e.kid.first)}’s lemonade stand`:'<span class="kbd">T</span> Taco truck'):null;};}
{const _mq=mapQuests;mapQuests=function(P2){_mq.apply(this,arguments);const e=REV.cur;if(e&&e.k!=='balloon'){const [x,z]=P2(e.x,e.z);mapBadge(x,z,'!','#e8a33d');}};}

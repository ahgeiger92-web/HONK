/* =====================================================================
   ICE CREAM TRUCK · Dot drives Westhaven Soft Serve around a traffic
   lane, playing the song. Every so often she pulls over and serves.
   On foot: T at the window to buy. Steal it: E plays the song, and
   anyone nearby who hears it comes up and pays you. Nobody asks why
   a goose is running the truck.
   ===================================================================== */
const ICET={truck:null,songT:0,note:0,phase:'drive',t:0,sold:new Map()};
const ICETSONG=[[659,.16],[784,.16],[880,.16],[784,.16],[659,.24],[523,.16],[587,.16],[659,.32],[0,.18],[784,.16],[880,.16],[988,.16],[880,.16],[784,.24],[659,.16],[587,.16],[523,.36]];
function iceMenuTex(){return ctex(256,256,(g,w,h)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);g.strokeStyle='#d2477f';g.lineWidth=10;g.strokeRect(5,5,w-10,h-10);
 g.fillStyle='#d2477f';g.font='900 30px Arial';g.textAlign='center';g.fillText('TREATS',w/2,40);
 const cone=(x,y,c)=>{g.fillStyle='#d8a55a';g.beginPath();g.moveTo(x-14,y);g.lineTo(x+14,y);g.lineTo(x,y+38);g.fill();g.fillStyle=c;g.beginPath();g.arc(x,y-6,16,0,7);g.fill();};
 const pop=(x,y,c)=>{g.fillStyle='#c8a070';g.fillRect(x-3,y+22,6,18);g.fillStyle=c;g.beginPath();g.roundRect?g.roundRect(x-12,y-18,24,42,10):g.rect(x-12,y-18,24,42);g.fill();};
 cone(52,86,'#f7a1c4');cone(128,86,'#fff4dc');pop(204,84,'#e84a3a');pop(52,180,'#5ab0e8');cone(128,176,'#7a4a2a');pop(204,180,'#f2c230');
 g.fillStyle='#2b2b2b';g.font='700 18px Arial';for(const [x,y,t] of [[52,140,'$2'],[128,140,'$2'],[204,140,'$1'],[52,236,'$1'],[128,236,'$2'],[204,236,'$1']])g.fillText(t,x,y);});}
function iceMake(){const c=makeCar('van',0xf7f2e6);const L=c.L,W=c.W,g=c.g;
 const cream=M(0xf7f2e6,{roughness:.4,metalness:.15}),pink=M(0xf39ac0,{roughness:.5}),mint=M(0x9fe0c8,{roughness:.5}),dk=M(0x2b2b2b),chrome=M(0xd8d8d8,{metalness:.9,roughness:.25}),gl=M(0x16222b,{roughness:.05,metalness:.7}),lit=M(0xfff4d6,{emi:0xffe9b0,emissiveIntensity:.35,roughness:.6});
 // a step van, not a bus: hide the van's long body and window strip, then build a short cab, a tall box and a hood
 c.body.visible=false;const gp=c.parts.find(p=>p.n==='glass');if(gp)for(const m of gp.ms)m.visible=false;
 g.children.forEach(o=>{if(o.isMesh&&Math.abs(o.position.y-1.1)<.01&&Math.abs(o.position.z+.6)<.01)o.visible=false;});// the van's orange stripe
 const zc=.95;// where the cab meets the box
 const skirt=mesh(roundBox(W-.02,.72,L,.1,[4,2,12]),cream,0,.72,0,g);
 const box_=mesh(roundBox(W+.04,1.75,L/2+zc,.14,[6,6,10]),cream,0,1.95,(-L/2+zc)/2,g);c.body2=box_;
 mesh(roundBox(W,.5,.75,.12,[4,3,4]),cream,0,2.55,zc+.3,g);// the bulge over the cab
 const cabL=1.25,cz=zc+cabL/2;mesh(roundBox(W-.02,1.15,cabL,.12,[4,4,4]),cream,0,1.62,cz,g);
 mesh(roundBox(W-.1,.48,L/2-zc-cabL+.1,.12,[4,3,3]),cream,0,1.3,(zc+cabL+L/2)/2,g);// short hood
 const ws=box(W*.84,.72,.05,gl,0,1.8,zc+cabL+.005,g);ws.rotation.x=-.14;const sw=[];for(const s of [-1,1])sw.push(box(.04,.55,.8,gl,s*(W/2-.0),1.86,cz+.05,g));
 if(gp){gp.ms=[ws,...sw];}
 // trim: pink and mint bands, chrome rub rail
 for(const s of [-1,1]){box(.03,.22,L/2+zc-.2,pink,s*(W/2+.03),1.3,(-L/2+zc)/2,g,false);box(.03,.08,L/2+zc-.2,mint,s*(W/2+.032),1.47,(-L/2+zc)/2,g,false);box(.03,.05,L-.3,chrome,s*(W/2+.0),.95,0,g,false);
  // the serving window: frame, dark opening, a slid-back pane, a counter and the awning
  const wz=-.75;box(.04,.95,1.75,M(0xd2477f),s*(W/2+.03),2.0,wz,g,false);box(.05,.82,1.6,dk,s*(W/2+.035),2.0,wz,g,false);box(.06,.8,.75,lit,s*(W/2+.04),2.0,wz-.38,g,false);
  box(.32,.05,1.7,chrome,s*(W/2+.17),1.56,wz,g,false);
  const aw=box(.7,.04,2.0,pink,s*(W/2+.33),2.62,wz,g,false);aw.rotation.z=s*-.28;for(let k=0;k<5;k++){const sc=box(.03,.12,.38,k%2?pink:M(0xffffff),s*(W/2+.66),2.46,wz-.8+k*.4,g,false);}
  // menus with pictures either side of the window
  for(const mz of [-2.15,.55]){const mt=new THREE.MeshStandardMaterial({map:iceMenuTex(),roughness:.7});const mp=mesh(new THREE.PlaneGeometry(.78,.78),mt,s*(W/2+.045),1.95,mz,g,false);mp.rotation.y=s*Math.PI/2;}
  const t=signTex('WESTHAVEN SOFT SERVE','#f7f2e6','#d2477f',1024,140,'900 74px Arial');const p=mesh(new THREE.PlaneGeometry(3.4,.4),new THREE.MeshStandardMaterial({map:t,roughness:.6}),s*(W/2+.045),2.66,(-L/2+zc)/2+.1,g,false);p.rotation.y=s*Math.PI/2;
  // round headlights and a mirror on a stalk
  const hl=cyl(.13,.13,.05,M(0xffffff,{emi:0xfff6d8,emissiveIntensity:.6}),s*(W/2-.32),1.2,L/2-.02,g,12);hl.rotation.x=Math.PI/2;}
 // back: the sign every ice cream truck has
 {const t=signTex('STOP · CHILDREN','#c0392b','#ffffff',512,128,'900 64px Arial');const p=mesh(new THREE.PlaneGeometry(1.4,.35),new THREE.MeshStandardMaterial({map:t,roughness:.6}),0,2.4,-L/2-.03,g,false);p.rotation.y=Math.PI;
  const r=mesh(new THREE.PlaneGeometry(1.2,.9),new THREE.MeshStandardMaterial({map:iceMenuTex(),roughness:.7}),0,1.7,-L/2-.03,g,false);r.rotation.y=Math.PI;}
 box(W*.55,.28,.05,chrome,0,1.15,L/2+.0,g,false);// grille
 // the speaker and the giant cone on the roof
 c.roofY=2.85;const spk=cone(.12,.3,chrome,0,c.roofY+.08,zc+.5,g,10);spk.rotation.x=-Math.PI/2;
 const cn=cone(.34,1.0,M(0xd8a55a,{roughness:.8}),0,c.roofY+.55,-.9,g,14);cn.rotation.x=Math.PI;sph(.4,M(0xf7a1c4,{roughness:.55}),0,c.roofY+1.12,-.9,g,14,10);sph(.26,M(0xf7a1c4,{roughness:.55}),0,c.roofY+1.45,-.9,g,12,8);sph(.12,M(0xc0392b),0,c.roofY+1.72,-.9,g,10,8);
 c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(c.g);
 const lane=LANES[2]||LANES[0];Object.assign(c,{lane,s:lane.L*.3,v:5,vmax:6.5,hornCD:0,blocked:false,pos:V(),dir:{x:0,z:1},name:'Dot',h:1.6,sayCD:0,bubbleT:0,voice:170,ice:true,stock:24,jingle:false,label:'the ice cream truck',
  lines:{flat:['My TIRE. I have a schedule.','That tire was holding a lot of ice cream.'],block:['Ice cream coming through!','Sweetie, move.','The song means MOVE, goose.']}});
 cars.push(c);return c;}
ICET.truck=iceMake();
function icePlay(pos,vol){const [f,d]=ICETSONG[ICET.note%ICETSONG.length];ICET.note++;if(f&&AC)sTone(pos,f,f*1.001,d*.9,'triangle',vol);return d;}
/* buying, on foot */
function iceNear(){const c=ICET.truck;if(!c||DRV.car||c.stolen||c===DRV.car||c.g.visible===false)return false;return dist(c.pos,goose.pos)<c.L/2+2.2&&ICET.phase==='serve'&&!isNight();}
function iceTalk(){if(!iceNear())return false;const c=ICET.truck;
 showDlg('Dot · Westhaven Soft Serve',c.stock>0?pick(['What’ll it be, hon? Don’t say bread.','A goose. At the window. Sure. Why not.','I’ve served worse. Mostly teenagers.']):'Sold out, hon. Some goose bought it all.',
  c.stock>0?[[`Soft serve cone ($${priceOf(2)})`,()=>{if(!spendCash(2)){sayText(c,'That’s not enough money, hon. That’s a feather.',true);return;}c.stock--;const f=fwd();const o=addObj('icecream','Soft serve (yours)',goose.pos.x+f.x*.7,0,goose.pos.z+f.z*.7,'none',{food:true});o.rest=true;toast('<em>Soft serve.</em>Dot hands it down. You don’t have hands. It’s on the ground now. Still counts.');}],
   [`The Goose-Sized Sundae ($${priceOf(6)})`,()=>{if(!spendCash(6)){sayText(c,'Six dollars, hon. In money.',true);return;}c.stock=Math.max(0,c.stock-3);LF.hunger=Math.min(100,LF.hunger+35);sNoise(goose.pos,{len:.4,type:'bandpass',f:900,vol:.2});toast('<em>Sundae.</em>Three scoops, sprinkles, a cherry. Gone in four bites. Brain freeze in five.');if(typeof buff==='function')try{buff('sugar',240);}catch(e){}}],
   ['Just play the song again',()=>{ICET.note=0;toast('<em>Dot</em>“The song is free. Everything else costs money.”');}],
   ['Leave',()=>{}]]:[['Leave',()=>{}]]);return true;}
{const _fi=friendInteract;friendInteract=function(){if(iceTalk())return;return _fi.apply(this,arguments);};}
DET.prompt.push(()=>iceNear()?'<span class="kbd">T</span> Buy ice cream from Dot':null);
/* the truck's day: drive and play, pull over and serve, repeat. At night it drives home quietly. */
DET.tick.push(dt=>{const c=ICET.truck;if(!c||G.prison||INSIDE)return;const mine=c===DRV.car;const night=isNight();if(ICET.phase!=='serve')ICET.called=false;
 if(c.stolen||mine)c.hold=false;if(!c.stolen&&!mine){ICET.t+=dt;if(ICET.phase==='drive'&&ICET.t>45&&!night){ICET.phase='serve';ICET.t=0;}else if(ICET.phase==='serve'){c.hold=true;if(ICET.t>20){ICET.phase='drive';ICET.t=0;c.hold=false;}
   if(!ICET.called){ICET.called=true;for(const n of NPCS){if(n.active===false||n.role==='animal'||n.sit||n.state!=='route')continue;if(dist(n.pos,c.pos)<16&&Math.random()<.5){sayText(n,pick(n.role==='kid'?['ICE CREAM!!','MOM. MOM. ICE CREAM.','I want the blue one!']:['Oh, the ice cream truck.','I shouldn’t. (I will.)','Is that song getting longer?']),true);}}}}}
 // the song: louder up close, only while driving (AI) or when you switch it on
 const play=night?false:mine?c.jingle:(c.stolen?false:ICET.phase==='drive'||ICET.t<3);const d=dist(c.pos,goose.pos);
 if(play&&d<60){ICET.songT-=dt;if(ICET.songT<=0)ICET.songT=icePlay(c.pos,.05*clamp(1-d/60,.15,1)*(mine?1.6:1));}
 // running it yourself: E plays the song; anyone who hears it while you're stopped comes up and pays
 if(mine&&c.jingle&&Math.abs(c.sp||0)<1&&c.stock>0&&G.t>(ICET.saleT||0)){ICET.saleT=G.t+2.4;let b=null,bd=16;for(const n of NPCS){if(n.active===false||n.role==='animal'||n.sit||n.state==='hurt'||n.state==='flee'||n.rag)continue;const dd=dist(n.pos,c.pos);if(dd<bd&&(ICET.sold.get(n)||-1e9)<G.t-90){bd=dd;b=n;}}
  if(b){ICET.sold.set(b,G.t);c.stock--;const pay=b.role==='kid'?4:3;addCash(pay,'Sold ice cream');relAdd(b,2,true);sayText(b,pick(b.role==='kid'?['A GOOSE IS SELLING ICE CREAM!','Can I have two? I have four dollars.','Best day ever.']:['I’m not going to ask.','One cone, please. Don’t look at me like that.','Is this… licensed?','Keep the change. Please leave.']),true);sNoise(c.pos,{len:.1,type:'highpass',f:3500,vol:.12});
   if(!SAVE.det.iceBiz){SAVE.det.iceBiz=1;persist();toast('<em>Small business owner.</em>You are now selling ice cream. Nobody has asked to see a permit. Nobody wants to be the one.');}
   if(c.stock<=0)toast('<em>Sold out.</em>Twenty-four cones. A goose sold every one.');}}});
{const _k=spKey;spKey=function(code){const c=DRV.car;if(c&&c.ice&&code==='KeyE'){c.jingle=!c.jingle;ICET.note=0;ICET.songT=0;toast(c.jingle?'<em>The song.</em>Stop somewhere. People will come. They always come.':'<em>Song off.</em>The silence is somehow worse.');return true;}return _k.apply(this,arguments);};}
{const _h=spHint2;spHint2=function(c){if(c&&c.ice)return ` &nbsp; <span class="kbd">E</span> ${c.jingle?'Song off':'Play the song'} · ${c.stock} cones`;return _h.apply(this,arguments);};}

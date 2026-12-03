/* =====================================================================
   ICET CREAM TRUCK · Dot drives Westhaven Soft Serve around a traffic
   lane, playing the song. Every so often she pulls over and serves.
   On foot: T at the window to buy. Steal it: E plays the song, and
   anyone nearby who hears it comes up and pays you. Nobody asks why
   a goose is running the truck.
   ===================================================================== */
const ICET={truck:null,songT:0,note:0,phase:'drive',t:0,sold:new Map()};
const ICETSONG=[[659,.16],[784,.16],[880,.16],[784,.16],[659,.24],[523,.16],[587,.16],[659,.32],[0,.18],[784,.16],[880,.16],[988,.16],[880,.16],[784,.24],[659,.16],[587,.16],[523,.36]];
function iceMake(){const c=makeCar('van',0xf7f2e6);const pink=M(0xf39ac0,{roughness:.6}),mint=M(0x9fe0c8,{roughness:.6}),dk=M(0x2b2b2b);
 for(const s of [-1,1]){box(.03,.22,c.L*.92,pink,s*(c.W/2+.012),1.0,0,c.g,false);box(.03,.1,c.L*.92,mint,s*(c.W/2+.013),1.17,0,c.g,false);
  box(.03,.55,1.1,dk,s*(c.W/2+.01),1.6,-.3,c.g,false);// serving window
  const aw=box(.5,.04,1.3,pink,s*(c.W/2+.22),1.95,-.3,c.g,false);aw.rotation.z=s*-.35;
  const t=signTex('WESTHAVEN SOFT SERVE','#f7f2e6','#d2477f',1024,140,'900 74px Arial');const p=mesh(new THREE.PlaneGeometry(2.6,.36),new THREE.MeshStandardMaterial({map:t,roughness:.6}),s*(c.W/2+.02),2.2,.2,c.g,false);p.rotation.y=s*Math.PI/2;}
 // the giant cone on the roof
 const cn=cone(.32,.9,M(0xd8a55a,{roughness:.8}),0,c.roofY+.5,.4,c.g,14);cn.rotation.x=Math.PI;sph(.36,M(0xf7a1c4,{roughness:.55}),0,c.roofY+1.05,.4,c.g,14,10);sph(.12,M(0xc0392b),0,c.roofY+1.42,.4,c.g,10,8);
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
   if(!ICET.called){ICET.called=true;for(const n of NPCS){if(n.active===false||n.role==='animal'||n.sit||n.state!=='route')continue;if(dist(n.pos,c.pos)<16&&Math.random()<.5){sayText(n,pick(n.role==='kid'?['ICET CREAM!!','MOM. MOM. ICET CREAM.','I want the blue one!']:['Oh, the ice cream truck.','I shouldn’t. (I will.)','Is that song getting longer?']),true);}}}}}
 // the song: louder up close, only while driving (AI) or when you switch it on
 const play=night?false:mine?c.jingle:(c.stolen?false:ICET.phase==='drive'||ICET.t<3);const d=dist(c.pos,goose.pos);
 if(play&&d<60){ICET.songT-=dt;if(ICET.songT<=0)ICET.songT=icePlay(c.pos,.05*clamp(1-d/60,.15,1)*(mine?1.6:1));}
 // running it yourself: E plays the song; anyone who hears it while you're stopped comes up and pays
 if(mine&&c.jingle&&Math.abs(c.sp||0)<1&&c.stock>0&&G.t>(ICET.saleT||0)){ICET.saleT=G.t+2.4;let b=null,bd=16;for(const n of NPCS){if(n.active===false||n.role==='animal'||n.sit||n.state==='hurt'||n.state==='flee'||n.rag)continue;const dd=dist(n.pos,c.pos);if(dd<bd&&(ICET.sold.get(n)||-1e9)<G.t-90){bd=dd;b=n;}}
  if(b){ICET.sold.set(b,G.t);c.stock--;const pay=b.role==='kid'?4:3;addCash(pay,'Sold ice cream');relAdd(b,2,true);sayText(b,pick(b.role==='kid'?['A GOOSE IS SELLING ICET CREAM!','Can I have two? I have four dollars.','Best day ever.']:['I’m not going to ask.','One cone, please. Don’t look at me like that.','Is this… licensed?','Keep the change. Please leave.']),true);sNoise(c.pos,{len:.1,type:'highpass',f:3500,vol:.12});
   if(!SAVE.det.iceBiz){SAVE.det.iceBiz=1;persist();toast('<em>Small business owner.</em>You are now selling ice cream. Nobody has asked to see a permit. Nobody wants to be the one.');}
   if(c.stock<=0)toast('<em>Sold out.</em>Twenty-four cones. A goose sold every one.');}}});
{const _k=spKey;spKey=function(code){const c=DRV.car;if(c&&c.ice&&code==='KeyE'){c.jingle=!c.jingle;ICET.note=0;ICET.songT=0;toast(c.jingle?'<em>The song.</em>Stop somewhere. People will come. They always come.':'<em>Song off.</em>The silence is somehow worse.');return true;}return _k.apply(this,arguments);};}
{const _h=spHint2;spHint2=function(c){if(c&&c.ice)return ` &nbsp; <span class="kbd">E</span> ${c.jingle?'Song off':'Play the song'} · ${c.stock} cones`;return _h.apply(this,arguments);};}

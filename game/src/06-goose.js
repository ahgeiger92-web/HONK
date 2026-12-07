/* ---------- the goose ---------- */
const featherM=new THREE.MeshStandardMaterial({map:TX.feather,color:col(0xffffff),roughness:.92});TX.feather.repeat.set(2,2);
const wingM=new THREE.MeshStandardMaterial({map:TX.feather,color:col(0xf1efe8),roughness:.92});
const billM=M(0xf08a1c,{roughness:.45}),footM=M(0xf28c24,{roughness:.6});
const FEATHERS={pink:[0xf6a5c8,0xe58ab0],teal:[0x6fd0c8,0x4aa8a2],gold:[0xe8c25a,0xc9a03a],white:[0xffffff,0xf1efe8],grey:[0x9b948a,0x7d766c],toulouse:[0x7f7a72,0x5b554c],black:[0x2a2a2e,0x1c1c20]};
const GZ=(()=>{const g=new THREE.Group();scene.add(g);
 const body=new THREE.Group();body.position.y=.44;g.add(body);
 const torso=sph(.3,featherM,0,0,0,body,26,18);torso.scale.set(.78,.78,1.5);
 const belly=sph(.25,featherM,0,-.1,.1,body,20,14);belly.scale.set(.8,.72,1.25);
 const tail=cone(.15,.32,featherM,0,.05,-.5,body,12);tail.rotation.x=-Math.PI/2+.45;tail.scale.z=.6;
 const wings=[];for(const s of [-1,1]){const p=new THREE.Group();p.position.set(.19*s,.1,.22);body.add(p);const w=sph(.24,wingM,0,0,-.28,p,18,12);w.scale.set(.32,.62,1.45);w.rotation.x=.12;const tip=cone(.07,.3,wingM,0,.02,-.68,p,8);tip.rotation.x=-Math.PI/2+.2;tip.scale.x=.5;wings.push(p);}
 const neckBase=V(0,.14,.36);const neck=[];for(let i=0;i<16;i++){neck.push(sph(lerp(.098,.056,i/15),featherM,0,0,0,body,14,10));}
 const head=new THREE.Group();body.add(head);
 const hs=sph(.088,featherM,0,0,0,head,18,14);hs.scale.set(.9,.95,1.25);
 const ub=cone(.042,.17,billM,0,-.005,.16,head,12);ub.rotation.x=Math.PI/2;ub.scale.y=1;ub.scale.x=1;ub.scale.z=.7;
 const lowB=new THREE.Group();lowB.position.set(0,-.025,.08);head.add(lowB);const lb=cone(.03,.13,billM,0,0,.065,lowB,10);lb.rotation.x=Math.PI/2;lb.scale.z=.5;
 sph(.022,billM,0,.012,.085,head,8,6);
 for(const s of [-1,1]){sph(.017,M(0x101418,{roughness:.15}),.058*s,.03,.045,head,10,8);sph(.005,M(0xffffff,{emi:0xffffff}),.068*s,.04,.055,head,4,4);}
 const legs=[];for(const s of [-1,1]){const l=new THREE.Group();l.position.set(.1*s,.32,.02);g.add(l);cyl(.024,.02,.3,footM,0,-.15,0,l,8);
  const fs=new THREE.Shape();fs.moveTo(0,-.02);fs.lineTo(-.075,.14);fs.quadraticCurveTo(0,.12,.075,.14);fs.lineTo(0,-.02);const fg=new THREE.ShapeGeometry(fs);const f=mesh(fg,new THREE.MeshStandardMaterial({color:col(0xf28c24),roughness:.6,side:THREE.DoubleSide}),0,-.3,0,l);f.rotation.x=Math.PI/2;legs.push(l);}
 // accessories
 const acc={};const A=(id,obj)=>{acc[id]=obj;obj.visible=false;};
 {const h=new THREE.Group();head.add(h);h.position.set(0,.08,-.01);const br=cyl(.13,.13,.012,M(0x8b5a2b,{roughness:.8}),0,0,0,h,18);br.scale.z=.8;cyl(.06,.075,.08,M(0x8b5a2b),0,.045,0,h,14);cyl(.077,.077,.015,M(0x3a2414),0,.01,0,h,14);A('cowboy',h);}
 {const h=new THREE.Group();head.add(h);h.position.set(0,.065,0);mesh(new THREE.SphereGeometry(.095,16,10,0,Math.PI*2,0,Math.PI/2),M(0xf5c518,{roughness:.4}),0,0,0,h);const br=cyl(.12,.12,.012,M(0xf5c518),0,0,.01,h,18);br.scale.x=.85;A('hardhat',h);}
 {const h=new THREE.Group();head.add(h);h.position.set(0,.055,0);mesh(new THREE.SphereGeometry(.092,16,10,0,Math.PI*2,0,Math.PI/2),M(0x1e4fa3),0,0,0,h);box(.1,.012,.1,M(0x1e4fa3),0,0,.1,h);A('cap',h);}
 {const h=new THREE.Group();head.add(h);h.position.set(0,.035,.06);for(const s of [-1,1]){const l=box(.05,.035,.012,M(0x0a0a0a,{roughness:.1,metalness:.5}),.055*s,0,0,h);l.rotation.y=.5*s;}box(.04,.008,.008,M(0x111111),0,.005,.012,h);A('shades',h);}
 {const h=new THREE.Group();body.add(h);h.position.set(0,.06,.44);for(const s of [-1,1]){const c=cone(.04,.08,M(0xb3121f),.04*s,0,0,h,8);c.rotation.z=Math.PI/2*s;}sph(.018,M(0xb3121f),0,0,0,h,8,6);A('bowtie',h);}
 {const h=new THREE.Group();body.add(h);h.position.set(0,.12,.38);const c=cone(.12,.16,M(0xc0201e,{roughness:.8}),0,-.04,.04,h,10);c.rotation.x=Math.PI+.4;A('bandana',h);}
 {const h=new THREE.Group();body.add(h);h.position.set(0,.13,.36);const t=mesh(new THREE.TorusGeometry(.105,.012,6,24),M(0xd4a62a,{metalness:1,roughness:.25}),0,0,0,h);t.rotation.x=Math.PI/2+.5;A('chain',h);}
 {const h=new THREE.Group();body.add(h);h.position.set(0,.22,-.1);box(.22,.2,.16,M(0x2d6b4f,{roughness:.8}),0,0,0,h);box(.18,.08,.03,M(0x24563f),0,-.04,-.09,h);A('backpack',h);}
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 return {g,body,torso,wings,neck,neckBase,head,lowB,legs,acc,hc:V(0,.56,.5),hyaw:0,hpitch:0};})();
{const Z=GZ;const A=(id,parent,fn)=>{const h=new THREE.Group();parent.add(h);fn(h);h.traverse(o=>{if(o.isMesh)o.castShadow=true;});h.visible=false;Z.acc[id]=h;return h;};
 const half=(r,mat,h,y=0)=>mesh(new THREE.SphereGeometry(r,16,10,0,Math.PI*2,0,Math.PI/2),mat,0,y,0,h);
 A('viking',Z.head,h=>{h.position.set(0,.045,0);half(.095,M(0x8d9399,{metalness:.7,roughness:.35}),h);for(const s of [-1,1]){const c=cone(.025,.12,M(0xf1e7cf),.1*s,.06,0,h,8);c.rotation.z=-.9*s;}});
 A('propeller',Z.head,h=>{h.position.set(0,.055,0);half(.093,M(0xd93838),h);cyl(.007,.007,.06,M(0x222222),0,.11,0,h,6);const pr=new THREE.Group();pr.position.y=.14;h.add(pr);box(.24,.006,.035,M(0xf5c518),0,0,0,pr);box(.035,.006,.24,M(0x2e6fd6),0,0,0,pr);Z.prop=pr;});
 A('chef',Z.head,h=>{h.position.set(0,.06,0);cyl(.08,.075,.1,M(0xffffff),0,.05,0,h,14);const t=sph(.1,M(0xffffff),0,.13,0,h,12,10);t.scale.y=.65;});
 A('headphones',Z.head,h=>{mesh(new THREE.TorusGeometry(.098,.011,6,20,Math.PI),M(0x222222),0,0,0,h);for(const s of [-1,1]){const c=cyl(.035,.035,.03,M(0xc0201e),.098*s,0,0,h,12);c.rotation.z=Math.PI/2;}});
 A('tophat',Z.head,h=>{h.position.set(0,.07,0);cyl(.12,.12,.01,M(0x151515),0,0,0,h,18);cyl(.07,.07,.17,M(0x151515),0,.09,0,h,16);cyl(.072,.072,.025,M(0x8b1a1a),0,.02,0,h,16);});
 A('crown',Z.head,h=>{h.position.set(0,.065,0);const gold=M(0xd4a62a,{metalness:1,roughness:.25});mesh(new THREE.CylinderGeometry(.07,.065,.05,16,1,true),gold,0,.02,0,h);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;cone(.015,.045,gold,Math.cos(a)*.068,.065,Math.sin(a)*.068,h,6);}sph(.012,M(0xc0202a),0,.02,.07,h,6,6);});
 A('ninja',Z.head,h=>{const b=cyl(.094,.094,.045,M(0x111111),0,.03,0,h,18);b.scale.z=1.25;for(const s of [-1,1]){const t=box(.015,.08,.012,M(0x111111),.025*s,.01,-.12,h);t.rotation.z=.4*s;}});
 A('monocle',Z.head,h=>{const t=mesh(new THREE.TorusGeometry(.024,.004,6,16),M(0xd4a62a,{metalness:1,roughness:.3}),.06,.03,.045,h);t.rotation.y=Math.PI/2;const c=cyl(.002,.002,.12,M(0xd4a62a),.065,-.03,.03,h,4);});
 A('mustache',Z.head,h=>{for(const s of [-1,1]){const m=box(.055,.016,.02,M(0x2a1a10),.028*s,-.02,.11,h);m.rotation.z=-.45*s;}});
 A('goggles',Z.head,h=>{for(const s of [-1,1]){const g=cyl(.026,.026,.02,M(0x6b4a2b),.064*s,.035,.045,h,12);g.rotation.z=Math.PI/2;const l=cyl(.02,.02,.024,M(0x9fd3e6,{roughness:.05,metalness:.5}),.066*s,.035,.045,h,12);l.rotation.z=Math.PI/2;}const band=cyl(.09,.09,.016,M(0x6b4a2b),0,.035,-.01,h,16);band.scale.z=1.2;});
 A('scarf',Z.body,h=>{h.position.set(0,.15,.36);const t=mesh(new THREE.TorusGeometry(.1,.035,8,20),M(0x2f6fb3,{roughness:.9}),0,0,0,h);t.rotation.x=Math.PI/2+.5;box(.06,.18,.02,M(0x2f6fb3),.06,-.09,.08,h);});
 A('cape',Z.body,h=>{h.position.set(0,.18,.25);const c=mesh(new THREE.PlaneGeometry(.46,.75,1,4),new THREE.MeshStandardMaterial({color:col(0xc0201e),side:THREE.DoubleSide,roughness:.7}),0,0,-.36,h);c.rotation.x=-1.3;Z.cape=c;});
 A('jetpack',Z.body,h=>{h.position.set(0,.27,-.12);Z.flames=[];for(const s of [-1,1]){cyl(.055,.055,.24,M(0x9aa0a6,{metalness:.8,roughness:.3}),.065*s,0,0,h,12);cone(.055,.07,M(0xc0201e),.065*s,.155,0,h,12);const fl=cone(.045,.24,new THREE.MeshBasicMaterial({color:0xffa030,transparent:true,opacity:.85}),.065*s,-.24,0,h,8);fl.rotation.x=Math.PI;fl.visible=false;fl.castShadow=false;Z.flames.push(fl);}});
 const shell=(color,tex)=>{const m=new THREE.MeshStandardMaterial({color:col(color),roughness:.8,map:tex||null,side:THREE.DoubleSide});const s=mesh(new THREE.SphereGeometry(.31,20,12,0,Math.PI*2,Math.PI*.3,Math.PI*.42),m,0,0,0,Z.body);s.scale.set(.8,.8,1.5);s.visible=false;return s;};
 Z.acc.vest=shell(0xd9f21f);Z.acc.vest.material.emissive=col(0x6a7a00);
 Z.acc.hawaiian=shell(0xffffff,ctex(256,128,(g,w,hh)=>{g.fillStyle='#1f8aa8';g.fillRect(0,0,w,hh);for(let i=0;i<26;i++){const x=Math.random()*w,y=Math.random()*hh;g.fillStyle=pick(['#ff6f59','#ffd23f','#ffffff','#ff9ec4']);for(let k=0;k<5;k++){g.beginPath();g.ellipse(x+Math.cos(k*1.26)*6,y+Math.sin(k*1.26)*6,6,3,k*1.26,0,7);g.fill();}g.fillStyle='#ffd23f';g.beginPath();g.arc(x,y,3,0,7);g.fill();}}));
 A('mullet',Z.head,h=>{mesh(new THREE.SphereGeometry(.1,16,10,0,Math.PI*2,0,Math.PI*.55),M(0x6b3f1f,{roughness:.9}),0,.01,-.01,h);box(.12,.16,.05,M(0x6b3f1f),0,-.07,-.09,h);});
 A('conductor',Z.head,h=>{h.position.set(0,.06,0);const f=new THREE.MeshStandardMaterial({map:ctex(64,32,(c,w,hh)=>{c.fillStyle='#24345c';c.fillRect(0,0,w,hh);c.fillStyle='#dfe6f2';for(let x=0;x<w;x+=8)c.fillRect(x,0,3,hh);},true),roughness:.8});cyl(.085,.09,.08,f,0,.04,0,h,16);box(.12,.01,.07,M(0x1a1a1a),0,.005,.1,h);});
 A('halo',Z.head,h=>{const t=mesh(new THREE.TorusGeometry(.08,.012,8,24),new THREE.MeshStandardMaterial({color:col(0xffe08a),emissive:col(0xffd25a),emissiveIntensity:1.2}),0,.2,0,h,false);t.rotation.x=Math.PI/2;Z.haloM=t;});
 A('heartglasses',Z.head,h=>{h.position.set(0,.035,.06);for(const s of [-1,1]){const l=cyl(.028,.028,.012,M(0xff4f8b,{roughness:.2}),.055*s,0,0,h,3);l.rotation.set(Math.PI/2,0,Math.PI);l.rotation.y=.5*s;}});
 A('lanyard',Z.body,h=>{h.position.set(0,.12,.38);const t=mesh(new THREE.TorusGeometry(.1,.006,4,20),M(0x2e6fd6),0,0,0,h);t.rotation.x=Math.PI/2+.5;box(.06,.08,.006,M(0xf4f4f4),0,-.1,.08,h);});
 A('collar',Z.body,h=>{h.position.set(0,.14,.36);const t=mesh(new THREE.TorusGeometry(.085,.018,6,20),M(0x111111),0,0,0,h);t.rotation.x=Math.PI/2+.5;box(.03,.025,.01,M(0xffffff),0,-.005,.09,h);});
 A('binoculars',Z.body,h=>{h.position.set(0,.02,.47);for(const s of [-1,1]){const c=cyl(.025,.025,.08,M(0x161616),s*.03,0,0,h,8);c.rotation.x=Math.PI/2;}});
 A('sweatband',Z.head,h=>{const t=cyl(.093,.093,.03,M(0xf4f4f4),0,.03,0,h,18);t.scale.z=1.2;cyl(.0935,.0935,.008,M(0xd62828),0,.03,0,h,18).scale.z=1.21;});
 A('dogtag',Z.body,h=>{h.position.set(0,.12,.38);const t=mesh(new THREE.TorusGeometry(.1,.005,4,20),M(0xb8bec4,{metalness:.9}),0,0,0,h);t.rotation.x=Math.PI/2+.5;box(.035,.05,.005,M(0xb8bec4,{metalness:.9,roughness:.3}),0,-.1,.08,h);});
 A('aviators',Z.head,h=>{h.position.set(0,.035,.06);for(const s of [-1,1]){const l=sph(.028,M(0x2a1a0a,{roughness:.05,metalness:.6}),.056*s,0,0,h,10,8);l.scale.set(1,1.2,.35);l.rotation.y=.5*s;}box(.05,.006,.006,M(0xd4a62a,{metalness:1}),0,.018,.014,h);});
 Z.acc.leatherjacket=shell(0x1d1d1f);Z.acc.leatherjacket.material.roughness=.35;
 A('firehelmet',Z.head,h=>{h.position.set(0,.05,-.01);mesh(new THREE.SphereGeometry(.1,16,10,0,Math.PI*2,0,Math.PI/2),M(0xc0201e,{roughness:.35}),0,0,0,h);const b=cyl(.13,.13,.01,M(0xc0201e),0,0,-.03,h,16);b.scale.z=1.25;box(.05,.06,.01,M(0xd4a62a,{metalness:1}),0,.06,.095,h);});
 A('sirenhat',Z.head,h=>{h.position.set(0,.09,0);cyl(.05,.05,.03,M(0x222222),0,0,0,h,12);Z.sirenL=[sph(.035,new THREE.MeshStandardMaterial({color:col(0xff2020),emissive:col(0xff2020),emissiveIntensity:1}),-.025,.04,0,h,8,6),sph(.035,new THREE.MeshStandardMaterial({color:col(0x2060ff),emissive:col(0x2060ff),emissiveIntensity:1}),.025,.04,0,h,8,6)];});
 Z.acc.trenchcoat=shell(0xb59a6a);Z.acc.jumpsuit=shell(0xf07a1a);Z.acc.tuxedo=shell(0x18181c);
 A('snorkel',Z.head,h=>{const mk=box(.17,.06,.03,new THREE.MeshStandardMaterial({color:col(0x9fd3e6),roughness:.05,transparent:true,opacity:.6}),0,.035,.06,h);box(.18,.07,.02,M(0xff8a1f),0,.035,.05,h);const t=cyl(.012,.012,.22,M(0xff8a1f),.09,.12,.0,h,6);box(.02,.02,.06,M(0x222222),.09,.23,.02,h);});
 A('robbermask',Z.head,h=>{const mm=M(0x111111,{roughness:.8});const b=box(.2,.05,.04,mm,0,.035,.055,h);for(const sx of [-1,1]){const t=box(.02,.04,.12,mm,sx*.1,.035,0,h);}for(const sx of [-1,1]){const tail=box(.02,.05,.1,mm,sx*.04,.03,-.1,h);tail.rotation.y=sx*.4;}});
 A('pocketsquare',Z.body,h=>{h.position.set(.1,.06,.4);const q=box(.06,.06,.01,M(0xe84393,{roughness:.6}),0,0,0,h);q.rotation.z=.78;});
 A('visor',Z.head,h=>{h.position.set(0,.06,0);const b=mesh(new THREE.TorusGeometry(.085,.012,5,20),M(0xffffff),0,0,0,h);b.rotation.x=Math.PI/2;const bill=box(.15,.008,.09,new THREE.MeshStandardMaterial({color:col(0x27ae60),transparent:true,opacity:.75}),0,0,.1,h);});
 A('bikehelmet',Z.head,h=>{h.position.set(0,.05,0);mesh(new THREE.SphereGeometry(.105,16,8,0,Math.PI*2,0,Math.PI/2),M(0x2c5fa8,{roughness:.35}),0,0,0,h);for(const x of [-.03,.03])box(.012,.02,.2,M(0xf2f2f2),x,.09,0,h);});
 A('fannypack',Z.body,h=>{h.position.set(0,-.02,.33);box(.16,.08,.06,M(0x8e44ad,{roughness:.6}),0,0,0,h);box(.17,.012,.065,M(0x111111),0,.035,0,h);const st=mesh(new THREE.TorusGeometry(.2,.008,4,24),M(0x111111),0,0,-.12,h);st.rotation.x=Math.PI/2;});
 A('inmatetag',Z.body,h=>{h.position.set(0,.12,.38);const t=mesh(new THREE.TorusGeometry(.1,.005,4,20),M(0xb8bec4,{metalness:.9}),0,0,0,h);t.rotation.x=Math.PI/2+.5;const tt=ctex(64,40,(c,w,hh)=>{c.fillStyle='#f4f4f4';c.fillRect(0,0,w,hh);c.fillStyle='#111';c.font='900 20px Impact, Arial';c.textAlign='center';c.fillText('4417',w/2,28);},false);mesh(new THREE.PlaneGeometry(.09,.055),new THREE.MeshStandardMaterial({map:tt}),0,-.1,.06,h,false).rotation.x=-.4;});
 A('gangband',Z.body,h=>{h.position.set(0,.14,.36);Z.bandM=new THREE.MeshStandardMaterial({color:col(0x2f8a4a),roughness:.8});const t=mesh(new THREE.TorusGeometry(.088,.026,6,18),Z.bandM,0,0,0,h);t.rotation.x=Math.PI/2+.5;const k2=cone(.05,.1,Z.bandM,0,-.07,.07,h,4);k2.rotation.x=Math.PI;});
 A('tattoo',Z.body,h=>{h.position.set(0,.05,0);const hm=M(0xd0203a,{roughness:.6});for(const sx of [-1,1]){const hg=new THREE.Group();hg.position.set(sx*.245,.02,.0);hg.rotation.y=sx*Math.PI/2;h.add(hg);sph(.025,hm,-.017,.012,0,hg,8,6).scale.z=.3;sph(.025,hm,.017,.012,0,hg,8,6).scale.z=.3;const c2=cone(.035,.045,hm,0,-.018,0,hg,4);c2.rotation.z=Math.PI;c2.scale.z=.3;}});
 Z.acc.hoodie=shell(0x6b6f78);Z.acc.overalls=shell(0x3e5f9a);
 const feet=(id,fn)=>{const a=[];for(const l of Z.legs){const h=new THREE.Group();h.userData.acc=true;l.add(h);fn(h);h.visible=false;a.push(h);}Z.acc[id]={set visible(v){a.forEach(x=>x.visible=v);}};};
 feet('sneakers',h=>{box(.11,.06,.17,M(0xf4f4f4,{roughness:.6}),0,-.285,.05,h);box(.112,.02,.172,M(0xd62828),0,-.3,.05,h);});
 feet('skates',h=>{box(.1,.1,.16,M(0xf06aa8,{roughness:.5}),0,-.26,.04,h);for(const z of [-.03,.11]){const w=cyl(.03,.03,.09,M(0xffe14d),0,-.32,z,h,10);w.rotation.z=Math.PI/2;}});
 feet('drivegloves',h=>{box(.11,.05,.16,M(0x2a2a2a,{roughness:.7}),0,-.29,.05,h);for(const x of [-.03,.03])cyl(.008,.008,.11,M(0x8a6a4a),x,-.265,.05,h,4).rotation.x=Math.PI/2;});
 feet('rainboots',h=>{cyl(.045,.05,.16,M(0x2c5fa8,{roughness:.3}),0,-.21,0,h,10);box(.1,.05,.15,M(0x2c5fa8,{roughness:.3}),0,-.28,.04,h);});
 feet('boots',h=>{cyl(.045,.05,.16,M(0xf5c518,{roughness:.4}),0,-.21,0,h,10);box(.1,.05,.15,M(0xf5c518,{roughness:.4}),0,-.28,.04,h);});
}
/* ---------- rigged goose model (goose.glb) ---------- */
const GLB={ok:false,k:.36};
function glbPlay(n){if(GLB.cur===n)return;const a=GLB.actions[n];if(!a)return;a.reset();a.setEffectiveWeight(1);a.fadeIn(.18).play();if(GLB.cur&&GLB.actions[GLB.cur])GLB.actions[GLB.cur].fadeOut(.18);GLB.cur=n;}
/* ---------- character models from Blender (blender/honk_characters.py → tools/pack_humans.py → humans-model.js) ----------
   A model replaces the procedural body of the NPC with the same id. Its skeleton names match the rig groups below; the
   game moves its own joints to the model's rest positions, then binds the skinned mesh to them, so animHuman, ragdolls
   and hand props keep working unchanged. NPCs without a model stay procedural. */
const HUMANGLB={};
function humanRigMap(h){return {root:h.root,head:h.head,hip_0:h.legs[0].hip,knee_0:h.legs[0].knee,hip_1:h.legs[1].hip,knee_1:h.legs[1].knee,
 sh_0:h.arms[0].sh,el_0:h.arms[0].el,hand_0:h.arms[0].hand,sh_1:h.arms[1].sh,el_1:h.arms[1].el,hand_1:h.arms[1].hand};}
function loadHumanModels(){const src=window.HONK_HUMANS;if(!THREE.GLTFLoader||!src)return;
 for(const id in src){try{const bin=atob(src[id]),u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);
  new THREE.GLTFLoader().parse(u8.buffer,'',gltf=>{HUMANGLB[id]=gltf;for(const n of NPCS)if(n.id===id)applyHumanModel(n);},e=>console.warn('character model',id,e));}catch(e){console.warn('character model',id,e);}}}
function applyHumanModel(n){const gltf=HUMANGLB[n.id],h=n.h;if(!gltf||!h||h.glb)return;
 if(n.rag||n.ragBlend){setTimeout(()=>applyHumanModel(n),500);return;}
 let skel=null;const meshes=[];gltf.scene.traverse(o=>{if(o.isSkinnedMesh){meshes.push(o);skel=skel||o.skeleton;}});if(!skel)return;
 gltf.scene.updateMatrixWorld(true);const wp={};for(const b of skel.bones)wp[b.name]=new THREE.Vector3().setFromMatrixPosition(b.matrixWorld);
 const map=humanRigMap(h);if(skel.bones.some(b=>!map[b.name]||!wp[b.name])){console.warn('character model',n.id,'has unexpected bones');return;}
 // drop the procedural body (props added later, like hats and binoculars, aren't tagged and stay)
 const old=[];h.g.traverse(o=>{if(o.isMesh&&o.userData.proc)old.push(o);});for(const o of old){o.parent.remove(o);}
 // rest pose: joints at the model's bone positions, no rotation; then bind
 const all=Object.values(map),saved=all.map(o=>[o.position.clone(),o.quaternion.clone()]),gs=[h.g.position.clone(),h.g.quaternion.clone(),h.g.scale.clone()];
 h.g.position.set(0,0,0);h.g.quaternion.identity();h.g.scale.set(1,1,1);h.head.scale.set(1,1,1);
 // parents first; chest, neck and ankles aren't in the model's skeleton, so they stay where they are, unturned
 for(const b of [h.chest,h.neck,...h.legs.map(l=>l.foot)])if(b)b.quaternion.identity();
 h.g.updateMatrixWorld(true);// the joints are placed from world positions, so the whole body has to be at the origin first, matrices too
 for(const k of ['root','hip_0','knee_0','hip_1','knee_1','sh_0','el_0','hand_0','sh_1','el_1','hand_1','head']){const o=map[k];o.quaternion.identity();if(k==='root'){o.position.set(0,0,0);continue;}o.parent.updateMatrixWorld(true);o.position.copy(o.parent.worldToLocal(wp[k].clone()));}
 h.g.updateMatrixWorld(true);const sk=new THREE.Skeleton(skel.bones.map(b=>map[b.name]));
 for(const m of meshes){m.parent.remove(m);m.position.set(0,0,0);m.quaternion.identity();m.scale.set(1,1,1);h.g.add(m);m.updateMatrixWorld(true);m.bind(sk,m.matrixWorld);
  m.castShadow=m.receiveShadow=true;m.frustumCulled=false;if(h.g._far)m.layers.set(1);}
 // keep the new rest positions; restore only the animated rotations
 all.forEach((o,i)=>{o.quaternion.copy(saved[i][1]);});map.root.position.y=saved[0][0].y;h.g.position.copy(gs[0]);h.g.quaternion.copy(gs[1]);
 let faceted=false;gltf.scene.traverse(o=>{if(o.userData&&o.userData.honk_style==='faceted')faceted=true;});
 for(const m of meshes)for(const mt of Array.isArray(m.material)?m.material:[m.material]){if(faceted)mt.flatShading=true;
  if(mt.map&&/palette/.test(mt.name||'')){mt.map.magFilter=mt.map.minFilter=THREE.NearestFilter;mt.map.generateMipmaps=false;mt.map.needsUpdate=true;}mt.needsUpdate=true;}
 h.glb=true;h.stiffSpine=true;h.hatY=.15;}/* the model's torso is skinned to the root alone: bending the chest would pull the arms off it */
/* ---------- clothes that fit the goose ----------
   Body clothes and shoes are cut from the goose's own mesh: take the triangles of the right bones, push them out a little,
   colour them, and skin them to the same skeleton. They bend with the goose and can't clip through it. */
function glbGarment(sm,bones,off,colorFn,matOpts){const g=sm.geometry,P=g.attributes.position,Nn=g.attributes.normal,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,sk=sm.skeleton;
 const bodyI=sk.bones.findIndex(b=>b.name==='Body'),inv=new THREE.Matrix4().multiplyMatrices(sk.boneInverses[bodyI],sm.bindMatrix);
 const dom=i=>{let bi=0,bw=0;for(let k=0;k<4;k++){const w=sw.array[i*4+k];if(w>bw){bw=w;bi=si.array[i*4+k];}}return sk.bones[bi].name;};
 const parts=[];sm.parent.traverse(o=>{if(o.isSkinnedMesh&&!o.userData.noRefl&&o.geometry.attributes.position===P)parts.push(o);});
 // smooth normals by position, so pushing out keeps the shell closed (the goose is flat-shaded: every corner has its own normal)
 if(!GLB.smoothN){const key=i=>Math.round(P.getX(i)*500)+','+Math.round(P.getY(i)*500)+','+Math.round(P.getZ(i)*500);const acc=new Map();for(let i=0;i<P.count;i++){const k=key(i);const a=acc.get(k)||[0,0,0];a[0]+=Nn.getX(i);a[1]+=Nn.getY(i);a[2]+=Nn.getZ(i);acc.set(k,a);}
  GLB.smoothN=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const a=acc.get(key(i)),l=Math.hypot(a[0],a[1],a[2])||1;GLB.smoothN[i*3]=a[0]/l;GLB.smoothN[i*3+1]=a[1]/l;GLB.smoothN[i*3+2]=a[2]/l;}}const SN=GLB.smoothN;
 const pos=[],nor=[],sI=[],sW=[],colA=[];const v=new THREE.Vector3(),n=new THREE.Vector3(),c=new THREE.Color();const vb=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
 for(const part of parts){const idx=part.geometry.index;const cnt=idx?idx.count:P.count;for(let t=0;t<cnt;t+=3){const ids=[0,1,2].map(k=>idx?idx.getX(t+k):t+k);if(!ids.every(i=>bones.includes(dom(i))))continue;
  ids.forEach((i,k)=>vb[k].fromBufferAttribute(P,i).applyMatrix4(inv));const cx=(vb[0].x+vb[1].x+vb[2].x)/3,cy=(vb[0].y+vb[1].y+vb[2].y)/3,cz=(vb[0].z+vb[1].z+vb[2].z)/3;
  const hex=colorFn(cx,cy,cz,dom(ids[0]));if(hex===null)continue;c.setHex(hex).convertSRGBToLinear();
  for(const i of ids){n.set(SN[i*3],SN[i*3+1],SN[i*3+2]);v.fromBufferAttribute(P,i).addScaledVector(n,off);n.fromBufferAttribute(Nn,i);pos.push(v.x,v.y,v.z);nor.push(n.x,n.y,n.z);for(let k=0;k<4;k++){sI.push(si.array[i*4+k]);sW.push(sw.array[i*4+k]);}colA.push(c.r,c.g,c.b);}}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(colA,3));
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(sI,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sW,4));
 const mat=new THREE.MeshStandardMaterial(Object.assign({vertexColors:true,flatShading:true,roughness:.8},matOpts||{}));const m=new THREE.SkinnedMesh(geo,mat);m.castShadow=true;m.receiveShadow=true;m.frustumCulled=false;
 sm.parent.add(m);m.position.copy(sm.position);m.quaternion.copy(sm.quaternion);m.scale.copy(sm.scale);m.bind(sk,sm.bindMatrix);m.visible=false;return m;}
const hash3=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-Math.floor(s);};
function glbWear(bones){let sm=GFIG.mf||null;if(!sm)GLB.root.traverse(o=>{if(o.isSkinnedMesh&&!sm)sm=o;});if(!sm)return;const Z=GZ;
 const TORSO=['Body','WingL','WingR'],O=GFIG.on?.06:.03;
 const swap=(id,m)=>{const old=Z.acc[id];if(old&&old.isObject3D&&old.parent)old.parent.remove(old);Z.acc[id]=m;};
 swap('vest',glbGarment(sm,['Body'],O,(x,y,z)=>0xd9f21f,{emissive:col(0x3a4400)}));
 swap('hawaiian',glbGarment(sm,TORSO,O,(x,y,z)=>{const h=hash3(Math.floor(x*7),Math.floor(y*7),Math.floor(z*7));return h>.86?0xff6f59:h>.74?0xffd23f:h>.66?0xffffff:0x1f8aa8;}));
 swap('leatherjacket',glbGarment(sm,TORSO,O,(x,y,z)=>Math.abs(x)<.035&&z>.4?0xb8bec4:0x1d1d1f,{roughness:.35}));
 swap('trenchcoat',glbGarment(sm,[...TORSO,'Tail'],O,(x,y,z)=>0xa88a58));
 swap('jumpsuit',glbGarment(sm,[...TORSO,'Tail','LegL','LegR'],O,(x,y,z)=>0xf07a1a));
 swap('tuxedo',glbGarment(sm,[...TORSO,'Tail'],O,(x,y,z)=>{if(z>.45&&Math.abs(x)<.26&&y>-.35){if(Math.abs(x)<.03&&(Math.abs(y-.1)<.035||Math.abs(y+.1)<.035))return 0x111111;return 0xf4f4f4;}return 0x18181c;}));
 swap('hoodie',glbGarment(sm,[...TORSO,'Neck'],O,(x,y,z)=>z>.4&&y<-.05&&y>-.4&&Math.abs(x)<.3?0x585c64:0x6b6f78));
 swap('overalls',glbGarment(sm,['Body','LegL','LegR'],O,(x,y,z,b)=>b!=='Body'||y<.05?0x3e5f9a:null));
 {const ov=Z.acc.overalls,h=new THREE.Group();GLB.bodyA.add(h);const dm=M(0x3e5f9a,{roughness:.85});for(const sx of [-1,1]){const st=mesh(new THREE.TorusGeometry(.25,.016,4,18,Math.PI),dm,sx*.09,.0,-.01,h,false);st.rotation.y=Math.PI/2;st.scale.set(1,1,1.45);sph(.018,M(0xd4a62a,{metalness:.8,roughness:.3}),sx*.09,.03,.35,h,6,5);}h.visible=false;Z.acc.overalls={set visible(v){ov.visible=v;h.visible=v;},get visible(){return ov.visible;}};}
 // shoes: the goose's own feet, a size up
 const FEET=['FootL','FootR'];
 const shoe=(id,bs,off,fn,o)=>{const m=glbGarment(sm,bs,off,fn,o);swap(id,m);};
 // in body-bone units the feet sit at y ≈ -1.05 … -0.96; below -1.02 is the sole
 shoe('sneakers',FEET,.045,(x,y,z)=>y<-1.075?0xd62828:0xf4f4f4,{roughness:.6});
 shoe('skates',FEET,.05,(x,y,z)=>y<-1.075?0x222222:0xf06aa8,{roughness:.5});
 shoe('drivegloves',FEET,.035,(x,y,z)=>0x2a2a2a,{roughness:.7});
 shoe('rainboots',[...FEET,'ShinL','ShinR'],.05,(x,y,z)=>y<-1.075?0x1c3f7a:0x2c5fa8,{roughness:.3});
 shoe('boots',[...FEET,'ShinL','ShinR'],.05,(x,y,z)=>y<-1.075?0x9a7a10:0xf5c518,{roughness:.4});
 // skate wheels ride on the foot bones
 const wheels=[];for(const fb of ['FootL','FootR']){const a=new THREE.Object3D();bones[fb].add(a);a.scale.setScalar(1/GLB.k);for(const z of [-.02,.11]){const w=cyl(.026,.026,.07,M(0xffe14d),0,-.03,z,a,10);w.rotation.z=Math.PI/2;}a.visible=false;wheels.push(a);}
 const sk=Z.acc.skates;Z.acc.skates={set visible(v){sk.visible=v;wheels.forEach(w=>w.visible=v);},get visible(){return sk.visible;}};
 // neck things sit on the neck, not floating in front of the chest
 const neckA=new THREE.Object3D();neckA.position.set(0,.36,0);neckA.scale.setScalar(1/GLB.k);bones.Neck.add(neckA);GLB.neckA=neckA;
 const NECK={bowtie:[0,-.02,.1],bandana:[0,0,.05],chain:[0,-.01,0],scarf:[0,0,0],lanyard:[0,-.005,0],collar:[0,.005,0],dogtag:[0,-.005,0],inmatetag:[0,-.005,0],gangband:[0,0,0]};
 for(const id in NECK){const h=Z.acc[id];if(!h||!h.isObject3D)continue;neckA.add(h);h.position.set(...NECK[id]);h.scale.setScalar(1.05);}
 // chest and back items, measured against the real body (Body bone origin, metres; top of the back ≈ +0.24, chest ≈ +0.36)
 const BODY={pocketsquare:[[.1,.06,.32],[0,0,0]],binoculars:[[0,-.02,.37],[0,0,0]],fannypack:[[0,-.13,.27],[0,0,0]],backpack:[[0,.25,-.1],[-.35,0,0]],jetpack:[[0,.3,-.16],[.55,0,0]],tattoo:[[0,.02,-.02],[0,0,0]]};
 for(const id in BODY){const h=Z.acc[id];if(!h||!h.isObject3D)continue;GLB.bodyA.add(h);h.position.set(...BODY[id][0]);h.rotation.set(...BODY[id][1]);}
 {const fp=Z.acc.fannypack;if(fp&&fp.isObject3D)fp.children.forEach(c=>{if(c.geometry&&c.geometry.type==='TorusGeometry')c.visible=false;});}
 {const bp=Z.acc.backpack;if(bp&&bp.isObject3D){bp.children.forEach(c=>c.visible=false);box(.21,.09,.24,M(0x2d6b4f,{roughness:.8}),0,0,0,bp);box(.17,.06,.03,M(0x24563f),0,.01,-.13,bp);for(const s of [-1,1]){const st=mesh(new THREE.TorusGeometry(.2,.012,4,16,Math.PI*.9),M(0x1d4434),s*.08,-.03,.02,bp,false);st.rotation.set(0,Math.PI/2,Math.PI*1.05);}}}
 {const tt=Z.acc.tattoo;if(tt&&tt.isObject3D)tt.children.forEach((hg,i)=>{if(hg.position)hg.position.x=Math.sign(hg.position.x||1)*.29;});}
 // cape: a cloth draped over the back from the neck, hanging off the tail
 {const old=Z.acc.cape;if(old&&old.parent)old.parent.remove(old);const h=new THREE.Group();GLB.bodyA.add(h);h.position.set(0,.21,.12);
  const geo=new THREE.CylinderGeometry(.255,.3,.6,16,6,true,-Math.PI*.42,Math.PI*.84);geo.rotateX(Math.PI/2);geo.translate(0,-.06,-.29);
  const c=mesh(geo,new THREE.MeshStandardMaterial({color:col(0xc0201e),side:THREE.DoubleSide,roughness:.7,flatShading:true}),0,0,0,h);c.rotation.x=0;h.visible=false;Z.acc.cape=h;Z.cape=null;Z.capeG=c;}
}
function loadGooseModel(){if(!THREE.GLTFLoader||!window.GOOSE_GLB)return;try{const bin=atob(window.GOOSE_GLB);const u8=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u8[i]=bin.charCodeAt(i);new THREE.GLTFLoader().parse(u8.buffer,'',gltf=>{try{
 const root=gltf.scene;root.scale.setScalar(GLB.k);const bones={},mats=[];root.traverse(o=>{if(o.isBone)bones[o.name]=o;if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;mats.push(o.material);}});
 if(!bones.Head||!bones.Body)return;
 GLB.feather=[mats[0],mats[3],mats[4]].filter(Boolean);GLB.base=GLB.feather.map(m=>m.color.clone());
 GZ.g.add(root);GLB.root=root;GLB.bones=bones;GLB.mixer=new THREE.AnimationMixer(root);GLB.actions={};for(const c of gltf.animations)GLB.actions[c.name]=GLB.mixer.clipAction(c);
 const mk=(bone,x,y,z)=>{const a=new THREE.Object3D();a.position.set(x,y,z);a.scale.setScalar(1/GLB.k);bone.add(a);return a;};
 GLB.headA=mk(bones.Head,0,GFIG.on?.012:.04,.02);GLB.bodyA=mk(bones.Body,0,0,0);GLB.billA=mk(bones.Bill||bones.Head,0,0,.12);GLB.footA=[mk(bones.FootL,0,.68,-.05),mk(bones.FootR,0,.68,-.05)];
 for(const v of Object.values(GZ.acc)){if(v&&v.isObject3D){if(v.parent===GZ.head)GLB.headA.add(v);else if(v.parent===GZ.body)GLB.bodyA.add(v);}}
 GZ.legs.forEach((l,i)=>{[...l.children].filter(c=>c.userData.acc).forEach(c=>GLB.footA[i].add(c));});
 const orig=[];root.traverse(o=>{if(o.isSkinnedMesh)orig.push(o);});
 try{gooseFigure(orig);}catch(e){console.error('gooseFigure',e);}
 try{glbWear(bones);}catch(e){console.error('glbWear',e);}
 GZ.body.traverse(o=>{if(o.isMesh)o.visible=false;});GZ.legs.forEach(l=>l.traverse(o=>{if(o.isMesh)o.visible=false;}));
 GLB.ok=true;glbPlay('Idle');applyLook();}catch(e){console.warn('goose model',e);}},()=>{});}catch(e){}}
function applyLook(){featherM.color=col(FEATHERS[SAVE.feather][0]);wingM.color=col(FEATHERS[SAVE.feather][1]);if(GLB.ok)GLB.feather.forEach((m,i)=>m.color.copy(GLB.base[i]).multiply(col(FEATHERS[SAVE.feather][i===0?0:1])));for(const k in GZ.acc)GZ.acc[k].visible=!!SAVE.equip[k];if(typeof lifeLook==='function')lifeLook();}

const goose={pos:V(NEST.x+1.3,0,NEST.z),h:Math.PI/2,speed:0,vy:0,air:false,flaps:0,stam:100,tired:false,holding:null,crouch:false,sit:false,sleep:false,swim:false,hidden:false,inStore:false,push:V(),peckT:0,honkT:0,hissT:0,eatT:0,flapT:0,idleT:0,idle:null,idleT2:0,ph:0,storeT:0,bumpT:0,lastSwim:false,stunT:0};


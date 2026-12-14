/* ---------- interactive objects ---------- */
const OBJS=[];
function objMesh(kind,f={}){const g=new THREE.Group();let r=.15,h=.2,mass=.5;const sk=M(0xf0c8a0);
 switch(kind){
 case 'sandwich':{const br=M(0xdcb878,{roughness:.9});box(.28,.045,.19,br,0,.022,0,g);box(.3,.02,.21,M(0x6cb043),0,.055,0,g);box(.26,.02,.17,M(0xc9473a),0,.075,0,g);box(.27,.02,.18,M(0xe8c56a),0,.093,0,g);box(.28,.045,.19,br,0,.125,0,g);h=.15;r=.17;mass=.3;break;}
 case 'hat':{const f=M(0x1a1a1a,{roughness:.8});mesh(new THREE.SphereGeometry(.125,16,10,0,Math.PI*2,0,Math.PI/2),f,0,0,0,g);box(.17,.015,.13,f,0,.005,.15,g);box(.06,.04,.01,M(0xf2f2f2),0,.06,.118,g);h=.13;r=.17;mass=.3;break;}
 case 'conductor':{const f=new THREE.MeshStandardMaterial({map:ctex(64,32,(c,w,hh)=>{c.fillStyle='#24345c';c.fillRect(0,0,w,hh);c.fillStyle='#dfe6f2';for(let x=0;x<w;x+=8)c.fillRect(x,0,3,hh);},true),roughness:.8});cyl(.12,.125,.1,f,0,.05,0,g,16);box(.16,.012,.1,M(0x1a1a1a),0,.01,.14,g);h=.12;r=.15;mass=.3;break;}
 case 'mic':{cyl(.018,.014,.18,M(0x222222,{metalness:.6}),0,.09,0,g,8);sph(.035,M(0x888888,{metalness:.8,roughness:.4}),0,.2,0,g,10,8);h=.24;r=.06;mass=.3;break;}
 case 'burrito':{const b=cyl(.05,.05,.24,M(0xe9d29a,{roughness:.9}),0,.05,0,g,10);b.rotation.z=Math.PI/2;cyl(.052,.052,.08,M(0xcfd6dc,{metalness:.8,roughness:.3}),.09,.05,0,g,10).rotation.z=Math.PI/2;h=.1;r=.14;mass=.3;break;}
 case 'wafers':{box(.2,.06,.14,M(0xf4f1ea),0,.03,0,g);box(.06,.004,.06,M(0xd4a62a,{metalness:1}),0,.062,0,g);h=.07;r=.12;mass=.2;break;}
 case 'hotsauce':{cyl(.03,.03,.14,M(0xc0201e,{roughness:.2}),0,.07,0,g,10);cyl(.012,.02,.05,M(0xc0201e),0,.165,0,g,8);cyl(.04,.04,.06,M(0x111111),0,.07,0,g,10);h=.2;r=.05;mass=.2;break;}
 case 'roll':sph(.06,M(0xc99a5a,{roughness:.9}),0,.05,0,g,10,8).scale.y=.75;h=.09;r=.07;mass=.1;break;
 case 'laptop':box(.3,.03,.22,M(0x3a3d42,{metalness:.6,roughness:.4}),0,.015,0,g);h=.03;r=.18;mass=1;break;
 case 'gnome':{cyl(.1,.13,.24,M(0x2f5fa8),0,.12,0,g);sph(.065,sk,0,.29,.01,g);const b=cone(.07,.15,M(0xf4f4f4),0,.22,.045,g);b.rotation.x=Math.PI;cone(.085,.24,M(0xc0392b),0,.44,0,g);sph(.02,M(0xe08070),0,.29,.07,g);h=.56;r=.14;mass=1.4;break;}
 case 'flamingo':{const p=M(0xf28cb1,{roughness:.6});const b=sph(.13,p,0,.56,0,g);b.scale.set(.8,.7,1.4);const n=cyl(.024,.024,.32,p,0,.76,.13,g);n.rotation.x=-.3;sph(.05,p,0,.93,.18,g);const bk=cone(.02,.09,M(0x222222),0,.91,.25,g);bk.rotation.x=Math.PI/2+.4;for(const s of [-1,1])cyl(.01,.01,.48,M(0x333333),s*.03,.24,0,g,5);h=.98;r=.18;mass=.7;break;}
 case 'mug':{const cm=M([0xf2f2f2,0xc0392b,0x2c5fa8,0xf2c230][Math.floor(Math.random()*4)],{roughness:.3});lathe('mug',[[0,0],[.038,0],[.042,.005],[.045,.1],[.04,.1],[.037,.012],[0,.012]],cm,0,0,0,g,14);const t=mesh(new THREE.TorusGeometry(.03,.009,6,12,Math.PI*1.2),cm,.045,.05,0,g);t.rotation.z=-Math.PI*.6;h=.1;r=.08;mass=.3;break;}
 case 'paper':{const p=cyl(.05,.05,.32,M(0xe6e1d3),0,.05,0,g);p.rotation.z=Math.PI/2;const b=cyl(.053,.053,.04,M(0x2a5db0),0,.05,0,g);b.rotation.z=Math.PI/2;h=.1;r=.17;mass=.3;break;}
 case 'ball':{const t=ctex(128,64,(c,w,hh)=>{c.fillStyle='#f7f7f7';c.fillRect(0,0,w,hh);c.fillStyle='#111';for(let i=0;i<8;i++){c.beginPath();c.arc(i*16+8,(i%2)*28+18,7,0,7);c.fill();}},false);sph(.11,new THREE.MeshStandardMaterial({map:t,roughness:.5}),0,.11,0,g);h=.22;r=.13;mass=.4;break;}
 case 'cone':{const o=M(0xf05a18,{roughness:.6});lathe('tcone',[[0,0],[.15,0],[.15,.04],[.13,.05],[.1,.2],[.03,.5],[.02,.52],[0,.52]],o,0,.03,0,g,16);roundedBox(.36,.04,.36,.012,M(0x2a2a2a),0,.02,0,g);lathe('tband',[[.105,0],[.08,.14],[0,.14]],M(0xf4f4f4,{roughness:.4}),0,.24,0,g,16);h=.55;r=.17;mass=1.2;break;}
 case 'trashcan':{const mm=M(0x45574a,{roughness:.55,metalness:.4});lathe('tcan',[[0,0],[.26,0],[.27,.02],[.27,.12],[.285,.14],[.28,.16],[.29,.4],[.305,.42],[.3,.44],[.31,.7],[.325,.72],[.32,.74],[.33,.92],[.34,.95],[0,.95]],mm,0,0,0,g,16);lathe('tlid',[[0,0],[.35,0],[.35,.03],[.3,.07],[.18,.1],[0,.11]],mm,0,.95,0,g,16);lathe('tknob',[[0,0],[.03,0],[.03,.05],[.05,.07],[.04,.09],[0,.09]],mm,0,1.05,0,g,8);h=1;r=.32;mass=20;break;}
 case 'wallet':{box(.16,.03,.11,M(0x5a3a22,{roughness:.6}),0,.02,0,g);box(.15,.005,.1,M(0x7a5a3a),0,.037,0,g);h=.05;r=.1;mass=.2;break;}
 case 'moneybag':{const b=sph(.2,M(0xc8b48a,{roughness:1}),0,.2,0,g,12,10);b.scale.set(1,1.1,1);cyl(.06,.09,.08,M(0xb8a47a),0,.42,0,g,10);const t=ctex(64,64,(c,w,hh)=>{c.fillStyle='#c8b48a';c.fillRect(0,0,w,hh);c.fillStyle='#2a6a2a';c.font='900 44px Arial';c.textAlign='center';c.fillText('$',w/2,48);},false);mesh(new THREE.PlaneGeometry(.18,.18),new THREE.MeshStandardMaterial({map:t,transparent:true}),0,.22,.205,g,false);h=.46;r=.22;mass=1.5;break;}
 case 'tv':{box(.95,.58,.07,M(0x111111,{roughness:.2}),0,.36,0,g);box(.86,.5,.01,M(0x223344,{roughness:.05,metalness:.4,emi:0x334455,emissiveIntensity:.4}),0,.36,.04,g);box(.3,.06,.18,M(0x222222),0,.03,0,g);h=.66;r=.5;mass=1.9;break;}
 case 'trophy':{const gd=M(0xd4a62a,{metalness:1,roughness:.25});roundedBox(.17,.06,.17,.01,M(0x3a2a1e),0,.03,0,g);lathe('troph',[[0,0],[.05,0],[.05,.015],[.02,.03],[.015,.09],[.03,.11],[.02,.13],[.03,.14],[.085,.18],[.1,.28],[.095,.29],[0,.2]],gd,0,.06,0,g,16);for(const sx of [-1,1]){const hh=mesh(new THREE.TorusGeometry(.045,.01,5,12,Math.PI),gd,sx*.1,.27,0,g);hh.rotation.z=sx>0?-Math.PI/2:Math.PI/2;}h=.36;r=.12;mass=.8;break;}
 case 'goldfish':{const b=sph(.16,new THREE.MeshStandardMaterial({color:col(0xbfe3f0),transparent:true,opacity:.45,roughness:.02}),0,.16,0,g,16,12);const f=sph(.04,M(0xf28c24),0,.13,0,g,8,6);f.scale.set(.6,1,1.4);h=.32;r=.17;mass=1;break;}
 case 'cake':{cyl(.2,.2,.14,M(0xf4e8d8),0,.07,0,g,20);cyl(.205,.205,.03,M(0xe84393),0,.15,0,g,20);for(let i=0;i<4;i++)cyl(.008,.008,.07,M(0x6bcbff),Math.cos(i*1.6)*.1,.2,Math.sin(i*1.6)*.1,g,4);h=.22;r=.21;mass=.8;break;}
 case 'jewelry':{box(.24,.12,.16,M(0x6a2a4a,{roughness:.5}),0,.06,0,g);box(.24,.03,.16,M(0x7a3a5a),0,.135,0,g);sph(.025,M(0xd4a62a,{metalness:1}),.06,.16,0,g,8,6);sph(.02,M(0x6bcbff,{metalness:.5,roughness:.1}),-.04,.155,.02,g,8,6);h=.16;r=.14;mass=.4;break;}
 case 'painting':{box(.9,.65,.05,M(0x8a6a3a),0,.33,0,g);box(.8,.55,.01,M(pick([0x3a6a9a,0x8a3a3a,0x4a7a4a])),0,.33,.03,g);h=.65;r=.45;mass=1;break;}
 case 'toaster':{box(.26,.18,.15,M(0xc8ccd0,{metalness:.8,roughness:.25}),0,.09,0,g);box(.18,.01,.03,M(0x222222),0,.18,-.03,g);box(.18,.01,.03,M(0x222222),0,.18,.03,g);h=.19;r=.15;mass=.9;break;}
 case 'goldbar':{const b=box(.24,.07,.11,M(0xd4a62a,{metalness:1,roughness:.2}),0,.035,0,g);h=.08;r=.13;mass=1.2;break;}
 case 'acorn':{const a=sph(.06,M(0x8a5a2a,{roughness:.6}),0,.06,0,g,10,8);a.scale.y=1.2;const cp=mesh(new THREE.SphereGeometry(.065,10,6,0,Math.PI*2,0,Math.PI/2),M(0x5a3a1a,{roughness:.9}),0,.1,0,g);h=.15;r=.07;mass=.1;break;}
 case 'trash':{const k=Math.floor(Math.random()*4);
  if(k===0){const c=cyl(.033,.033,.11,M(pick([0xc0392b,0xb8bec4,0x2e86c1,0x27ae60]),{metalness:.7,roughness:.35}),0,.035,0,g,10);c.rotation.z=Math.PI/2;c.rotation.y=rand(0,3);cyl(.034,.034,.012,M(0xd8dde2,{metalness:.8}),0,.035,.0,g,10).rotation.z=Math.PI/2;}
  else if(k===1){const m=mesh(new THREE.DodecahedronGeometry(.06,0),M(0xe8e4da,{roughness:1}),0,.05,0,g);m.scale.set(1.1,.75,.9);m.rotation.set(rand(0,3),rand(0,3),0);}
  else if(k===2){const m=box(.13,.012,.08,M(pick([0xf39c12,0xe84393,0x8e44ad,0xd35400]),{roughness:.4,metalness:.2}),0,.01,0,g);m.rotation.set(rand(-.2,.2),rand(0,3),rand(-.2,.2));}
  else{const b=cyl(.03,.03,.16,new THREE.MeshStandardMaterial({color:col(0x2f7a3a),roughness:.15,transparent:true,opacity:.85}),0,.03,0,g,8);b.rotation.z=Math.PI/2;b.rotation.y=rand(0,3);}
  h=.1;r=.08;mass=.1;break;}
 case 'apple':{sph(.055,M(0xb8231f,{roughness:.4}),0,.055,0,g,12,10);h=.11;r=.07;mass=.2;break;}
 case 'cereal':box(.2,.3,.07,M(0xf1c40f),0,.15,0,g);h=.3;r=.13;mass=.4;break;
 case 'soup':cyl(.045,.045,.11,M(0xc0392b,{metalness:.4,roughness:.4}),0,.055,0,g);h=.11;r=.07;mass=.4;break;
 case 'chips':box(.22,.28,.08,M(0x2e86c1,{roughness:.3,metalness:.3}),0,.14,0,g);h=.28;r=.13;mass=.2;break;
 case 'bread':{const b=box(.28,.13,.14,M(0xc8924e),0,.065,0,g);h=.13;r=.15;mass=.4;break;}
 case 'milk':{const wm=M(0xf4f4f4),bl=M(0x2e86c1);box(.09,.18,.09,wm,0,.09,0,g);box(.092,.05,.092,bl,0,.12,0,g);const sh=new THREE.Shape();sh.moveTo(-.045,0);sh.lineTo(.045,0);sh.lineTo(0,.045);sh.lineTo(-.045,0);const gg=new THREE.ExtrudeGeometry(sh,{depth:.09,bevelEnabled:false});gg.translate(0,0,-.045);mesh(gg,wm,0,.18,0,g);box(.012,.03,.09,wm,0,.235,0,g);h=.25;r=.08;mass=1;break;}
 case 'baguette':{const b=cyl(.04,.04,.62,M(0xd2a05c),0,.04,0,g,10);b.rotation.z=Math.PI/2;h=.08;r=.3;mass=.3;break;}
 case 'cheese':cyl(.13,.13,.08,M(0xf3c94b,{roughness:.6}),0,.04,0,g,18);h=.08;r=.14;mass=.9;break;
 case 'juice':{lathe('jug',[[0,0],[.045,0],[.05,.01],[.05,.15],[.04,.19],[.02,.21],[.018,.24],[0,.24]],M(0xf39c12,{roughness:.2}),0,0,0,g,12);cyl(.022,.022,.03,M(0x27ae60),0,.25,0,g,10);cyl(.051,.051,.07,M(0xffffff),0,.09,0,g,12);h=.27;r=.07;mass=.8;break;}
 case 'donuts':box(.25,.08,.25,M(0xf7a1c4),0,.04,0,g);h=.08;r=.16;mass=.4;break;
 case 'melon':{const m=sph(.18,M(0x2e6b2f,{roughness:.5}),0,.18,0,g);m.scale.z=1.3;h=.36;r=.22;mass=5;break;}
 case 'chainsaw':{box(.14,.16,.32,M(0xe8641c,{roughness:.5}),0,.09,0,g);box(.04,.06,.5,M(0xb8bec4,{metalness:.8,roughness:.3}),0,.08,.4,g);box(.1,.05,.12,M(0x222222),0,.19,-.08,g);h=.2;r=.3;mass=1.8;break;}
 case 'wrench':{box(.035,.025,.3,M(0x9aa0a6,{metalness:.8,roughness:.3}),0,.015,0,g);box(.09,.025,.05,M(0x9aa0a6,{metalness:.8,roughness:.3}),0,.015,.16,g);h=.03;r=.17;mass=.6;break;}
 case 'paddle':{const pd=pbPaddle(0x2f6f9a,g);pd.rotation.x=-Math.PI/2;pd.position.y=.03;h=.05;r=.22;mass=.4;break;}
 case 'wheeliebin':{const mm=M(0x2f6b3a,{roughness:.6}),dk=M(0x1d2a20,{roughness:.7});const b=roundedBox(.58,.95,.66,.06,mm,0,.52,0,g);const sh=new THREE.Shape();sh.moveTo(-.34,0);sh.lineTo(.36,0);sh.lineTo(.36,.04);sh.quadraticCurveTo(0,.09,-.34,.05);sh.lineTo(-.34,0);const lg=new THREE.ExtrudeGeometry(sh,{depth:.64,bevelEnabled:false});lg.translate(0,0,-.32);lg.rotateY(Math.PI/2);mesh(lg,mm,0,.99,-.02,g);box(.5,.06,.06,dk,0,.98,-.38,g);roundedBox(.48,.08,.08,.03,dk,0,.88,-.37,g);for(let k=0;k<3;k++)box(.46,.03,.01,dk,0,.35+k*.18,.335,g,false);for(const s of [-1,1]){const w=cyl(.1,.1,.06,dk,s*.27,.1,-.3,g,14);w.rotation.z=Math.PI/2;cyl(.04,.04,.07,M(0x888888),s*.27,.1,-.3,g,8).rotation.z=Math.PI/2;}h=1.05;r=.4;mass=18;break;}
 case 'crate':{const w=M(0xb08850,{roughness:.9});box(.7,.6,.7,w,0,.3,0,g);for(const y of [.12,.48])box(.72,.07,.72,M(0x8a6a3c,{roughness:.9}),0,y,0,g);h=.62;r=.42;mass=15;break;}
 case 'pallet':{const w=M(0xc2a070,{roughness:.95});for(const z of [-.42,0,.42])box(1.1,.04,.16,w,0,.13,z,g);for(const x of [-.45,0,.45])box(.12,.1,1,w,x,.05,0,g);h=.15;r=.55;mass=8;break;}
 case 'toolbox':{box(.42,.2,.2,M(0xc0392b,{roughness:.5,metalness:.3}),0,.1,0,g);box(.2,.04,.03,M(0x222222),0,.23,0,g);h=.25;r=.24;mass=4;break;}
 case 'paintcan':{const tn=M(0xdedede,{metalness:.5,roughness:.4});lathe('pcan',[[0,0],[.088,0],[.09,.005],[.09,.155],[.094,.16],[.094,.168],[0,.168]],tn,0,0,0,g,16);cyl(.0915,.0915,.08,M(f.paint||0xcc3333),0,.08,0,g,16);const hd=mesh(new THREE.TorusGeometry(.09,.005,4,16,Math.PI),M(0x888888,{metalness:.8}),0,.16,0,g);hd.rotation.y=Math.PI/2;h=.17;r=.11;mass=1.2;break;}
 case 'megaphone':{const c=cone(.1,.28,M(0xf2f2f2,{roughness:.4}),0,.11,.08,g,16);c.rotation.x=-Math.PI/2;cyl(.102,.102,.03,M(0xc0392b),0,.11,.21,g,16).rotation.x=Math.PI/2;box(.04,.12,.05,M(0x222222),0,.05,-.02,g);h=.22;r=.17;mass=.8;break;}
 case 'banana':case 'peel':{const b=mesh(new THREE.TorusGeometry(.08,.022,6,10,Math.PI*.65),M(kind==='peel'?0xd9c24a:0xf2d03b,{roughness:.6}),0,.03,0,g);b.rotation.x=-Math.PI/2;if(kind==='peel'){b.scale.set(1.2,1.2,.35);for(const s of [-1,1]){const l=box(.03,.008,.09,M(0xd9c24a),s*.04,.01,.07,g);l.rotation.y=s*.5;}}h=.05;r=.1;mass=.2;break;}
 case 'beachball':{const t=ctex(128,64,(c,w,hh)=>{const C=['#e8463a','#f7f7f2','#f2c230','#f7f7f2','#2f86e0','#f7f7f2'];for(let i=0;i<6;i++){c.fillStyle=C[i];c.fillRect(i*w/6,0,w/6+1,hh);}c.fillStyle='#f7f7f2';c.fillRect(0,0,w,6);c.fillRect(0,hh-6,w,6);},false);sph(.22,new THREE.MeshStandardMaterial({map:t,roughness:.35}),0,.22,0,g,16,12);h=.44;r=.24;mass=.15;break;}
 case 'towel':{const c=f.tint||0x2f86e0;cyl(.09,.09,.5,M(c,{roughness:.95}),0,.09,0,g,12).rotation.z=Math.PI/2;for(const x of [-.12,.12])cyl(.092,.092,.05,M(0xf7f7f2,{roughness:.95}),x,.09,0,g,12).rotation.z=Math.PI/2;h=.18;r=.26;mass=.4;break;}
 case 'golfclub':{cyl(.012,.012,1,M(0x9aa2aa,{metalness:.7,roughness:.3}),0,.03,0,g,6).rotation.z=Math.PI/2;box(.1,.05,.04,M(0x3a3a3a,{metalness:.6,roughness:.35}),.52,.03,.01,g);cyl(.018,.018,.26,M(0x1a1a1a,{roughness:.8}),-.4,.03,0,g,6).rotation.z=Math.PI/2;h=.08;r=.5;mass=.4;break;}
 case 'plush':{const c=f.tint||0x8a5a3a,m=M(c,{roughness:1});sph(.1,m,0,.1,0,g,12,10).scale.set(1,1.05,.9);sph(.075,m,0,.23,0,g,12,10);for(const x of [-.05,.05]){sph(.028,m,x,.29,0,g,8,6);sph(.012,M(0x111111),x*.6,.24,.065,g,6,5);}sph(.018,M(0x222222),0,.22,.075,g,6,5);h=.32;r=.12;mass=.2;break;}
 case 'golfball':sph(.045,M(0xf7f7f2,{roughness:.35}),0,.045,0,g,10,8);h=.09;r=.05;mass=.05;break;
 case 'sunscreen':box(.07,.16,.04,M(0xf28a1a,{roughness:.4}),0,.08,0,g);cyl(.018,.018,.04,M(0xf7f7f2),0,.18,0,g,8);h=.2;r=.06;mass=.15;break;
 case 'sandpail':{const p=cyl(.1,.075,.15,M(f.tint||0xe8463a,{roughness:.5,side:THREE.DoubleSide}),0,.075,0,g,14);const hd=new THREE.Mesh(new THREE.TorusGeometry(.1,.008,4,16,Math.PI),M(0xf7f7f2));hd.position.y=.15;g.add(hd);const sh=box(.04,.012,.2,M(0x2f86e0),.12,.02,0,g);sh.rotation.y=.4;h=.2;r=.12;mass=.3;break;}
 case 'frisbee':cyl(.13,.12,.025,M(0xf06a1f,{roughness:.4}),0,.013,0,g,18);h=.03;r=.14;mass=.2;break;
 case 'rubberduck':{sph(.06,M(0xf5d21f,{roughness:.3}),0,.06,0,g,12,10);sph(.04,M(0xf5d21f,{roughness:.3}),0,.12,.04,g,10,8);const b=cone(.015,.04,M(0xf08a1c),0,.115,.085,g,6);b.rotation.x=Math.PI/2;h=.16;r=.08;mass=.1;break;}
 case 'wateringcan':{const gm=M(0x3f8f5a,{metalness:.4,roughness:.4});lathe('wcan',[[0,0],[.1,0],[.11,.01],[.11,.16],[.09,.2],[.05,.22],[0,.22]],gm,0,0,0,g,16);const sp=cyl(.014,.03,.3,gm,0,.15,.17,g,8);sp.rotation.x=-.95;const rose=lathe('rose',[[0,0],[.016,0],[.04,.04],[0,.045]],gm,0,.27,.3,g,10);rose.rotation.x=-.95;const hd=mesh(new THREE.TorusGeometry(.1,.014,6,14,Math.PI),gm,0,.2,-.02,g);hd.rotation.y=Math.PI/2;h=.3;r=.16;mass=.9;break;}
 case 'rake':{const st=cyl(.015,.015,1.2,M(0x9b7448),0,.03,0,g,6);st.rotation.x=Math.PI/2;box(.36,.03,.05,M(0x777777,{metalness:.6}),0,.03,.62,g);h=.06;r=.4;mass=.9;break;}
 case 'birdhouse':{const wd=M(0xb98a52,{roughness:.85});const sh=new THREE.Shape();sh.moveTo(-.11,0);sh.lineTo(.11,0);sh.lineTo(.11,.2);sh.lineTo(0,.3);sh.lineTo(-.11,.2);sh.lineTo(-.11,0);const bg2=new THREE.ExtrudeGeometry(sh,{depth:.2,bevelEnabled:false});bg2.translate(0,0,-.1);mesh(bg2,wd,0,0,0,g);for(const s of [-1,1]){const r2=box(.17,.015,.26,M(0x8a3a2a),s*.065,.255,0,g);r2.rotation.z=-s*.75;}cyl(.035,.035,.01,M(0x222222),0,.15,.101,g,12).rotation.x=Math.PI/2;cyl(.007,.007,.07,M(0x6a4a2a),0,.09,.13,g,5).rotation.x=Math.PI/2;h=.34;r=.15;mass=.7;break;}
 case 'pizza':box(.38,.05,.38,M(0xcfa77a,{roughness:.9}),0,.025,0,g);h=.05;r=.22;mass=.5;break;
 case 'lawnchair':{const al=M(0xc9ced3,{metalness:.7,roughness:.3}),wb=M(0x2a8a6a,{roughness:.8});box(.5,.04,.45,wb,0,.35,0,g);const bk=box(.5,.55,.04,wb,0,.62,-.24,g);bk.rotation.x=-.25;for(const s of [-1,1])for(const t of [-1,1])box(.03,.35,.03,al,s*.23,.17,t*.2,g);h=.85;r=.32;mass=1.8;break;}
 case 'wetfloor':{for(const s of [-1,1]){const pl=box(.3,.6,.02,M(0xf2c418,{roughness:.5}),0,.3,s*.08,g);pl.rotation.x=s*.25;}h=.6;r=.18;mass=.8;break;}
 case 'basket':box(.4,.2,.28,M(0xc0392b,{roughness:.6}),0,.1,0,g);h=.2;r=.22;mass=.6;break;
 case 'dumbbell':{const b=cyl(.02,.02,.4,M(0x777777,{metalness:.8}),0,.08,0,g,8);b.rotation.z=Math.PI/2;for(const s of [-1,1]){const d=cyl(.08,.08,.06,M(0x222222),s*.15,.08,0,g,14);d.rotation.z=Math.PI/2;}h=.16;r=.22;mass=4;break;}
 case 'skateboard':{box(.2,.025,.75,M(0x2b2b2b),0,.08,0,g);for(const s of [-1,1])for(const t of [-1,1]){const w=cyl(.03,.03,.03,M(0xf2f2f2),s*.08,.03,t*.27,g,8);w.rotation.z=Math.PI/2;}h=.1;r=.38;mass=1;break;}
 case 'hotdog':{const b=cyl(.035,.035,.2,M(0xd9a35c),0,.035,0,g,8);b.rotation.x=Math.PI/2;const sg=cyl(.022,.022,.24,M(0xa8432a),0,.06,0,g,8);sg.rotation.x=Math.PI/2;h=.08;r=.13;mass=.2;break;}
 case 'grill':{const bk=M(0x1a1a1a,{roughness:.5,metalness:.4});const b=mesh(new THREE.SphereGeometry(.3,16,10,0,Math.PI*2,Math.PI/2,Math.PI/2),bk,0,.75,0,g);mesh(new THREE.SphereGeometry(.3,16,10,0,Math.PI*2,0,Math.PI/2),bk,0,.75,0,g).rotation.x=-.5;for(let i=0;i<3;i++){const a=i/3*Math.PI*2;const l=cyl(.02,.02,.75,bk,Math.cos(a)*.22,.37,Math.sin(a)*.22,g,6);l.rotation.set(Math.sin(a)*.25,0,-Math.cos(a)*.25);}sph(.12,M(0xff5a1a,{emi:0xff3a00,emissiveIntensity:1.2}),0,.72,0,g,8,6);h=1;r=.34;mass=7;break;}
 case 'torch':{cyl(.02,.025,1.2,M(0x9b7448),0,.6,0,g,6);cyl(.05,.035,.14,M(0x6b4a2b),0,1.25,0,g,8);const fl=cone(.06,.2,new THREE.MeshBasicMaterial({color:0xffa030}),0,1.42,0,g,8);fl.castShadow=false;h=1.5;r=.08;mass=.6;break;}
 case 'roadsign':{const pl=box(.6,.5,.03,M(0xf07a1a,{roughness:.5}),0,.55,0,g);for(const s of [-1,1]){const l=box(.04,.6,.04,M(0x333333),s*.25,.3,-.05,g);l.rotation.x=.2;}h=.8;r=.32;mass=1.5;break;}
 case 'coffee':{lathe('cup',[[0,0],[.033,0],[.042,.12],[0,.12]],M(0xf4f4f4),0,0,0,g,12);lathe('sleeve',[[.036,0],[.041,.055],[0,.055]],M(0x7a5232),0,.04,0,g,12);lathe('lid',[[0,0],[.045,0],[.046,.01],[.04,.018],[.035,.03],[0,.03]],M(0x222222),0,.12,0,g,12);h=.15;r=.06;mass=.2;break;}
 case 'icecream':{const c=cone(.035,.12,M(0xd8a55a),0,.06,0,g,10);c.rotation.x=Math.PI;sph(.045,M(0xf7a1c4,{roughness:.6}),0,.14,0,g,10,8);h=.18;r=.06;mass=.1;break;}
 case 'mailbag':{box(.36,.28,.13,M(0x6b4a2b,{roughness:.85}),0,.14,0,g);box(.37,.1,.14,M(0x5a3c22),0,.25,0,g);h=.3;r=.21;mass=1.8;break;}
 case 'bottle':{lathe('btl',[[0,0],[.034,0],[.037,.01],[.037,.13],[.03,.16],[.014,.19],[.013,.23],[.016,.235],[0,.24]],M(0x3a8ed6,{roughness:.1,transparent:true,opacity:.8}),0,0,0,g,12);cyl(.017,.017,.02,M(0xf4f4f4),0,.24,0,g,8);h=.25;r=.05;mass=.3;break;}
 case 'package':{const c=M(0xb98a55,{roughness:.9});box(.42,.3,.34,c,0,.15,0,g);box(.43,.05,.08,M(0xd9c7a0,{roughness:.6}),0,.3,0,g);box(.08,.302,.345,M(0xd9c7a0,{roughness:.6}),0,.15,0,g);h=.3;r=.26;mass=.9;break;}
 case 'umbrella':{const c=new THREE.Mesh(new THREE.ConeGeometry(.42,.2,10,1,true),new THREE.MeshStandardMaterial({color:col(pick([0x1f3b73,0xb03030,0x2f7a4a,0xd6a019])),roughness:.6,side:THREE.DoubleSide}));c.position.y=.62;g.add(c);cyl(.01,.01,.62,M(0x222222),0,.31,0,g,5);h=.7;r=.3;mass=.4;break;}
 case 'notebook':box(.16,.03,.22,M(0x4a3426,{roughness:.8}),0,.015,0,g);box(.145,.026,.21,M(0xf3eddc),.01,.016,0,g);box(.01,.032,.2,M(0xb03a2e),-.07,.016,0,g);h=.04;r=.13;mass=.2;break;
 case 'pen':{const b=cyl(.012,.012,.16,M(0x1a2a5a,{roughness:.4}),0,.012,0,g,6);b.rotation.z=Math.PI/2;cyl(.013,.013,.03,M(0xc8ccd0,{metalness:.8}),.08,.012,0,g,6).rotation.z=Math.PI/2;h=.03;r=.1;mass=.05;break;}
 case 'clipboard':box(.26,.06,.32,M(0xd94f7c,{roughness:.5}),0,.03,0,g);box(.22,.04,.3,M(0xf8f8f8),.01,.03,0,g);h=.06;r=.18;mass=.6;break;
 }
 g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});scene.add(g);return {g,r,h,mass};}
function addObj(kind,name,x,y,z,owner,f={}){const m=objMesh(kind,f);const o=Object.assign({kind,name,mesh:m.g,r:m.r,h:m.h,mass:m.mass,pos:V(x,y,z),vel:V(),spin:0,rotY:f.rotY||rand(-.4,.4),home:V(x,y,z),homeRot:f.rotY||0,rest:true,heldBy:null,owner,gone:false,tipped:false,tip:0,food:false,deco:false,product:false},f);m.g.position.copy(o.pos);OBJS.push(o);return o;}
const NAMES={};
addObj('sandwich',"Ed's turkey club",9.4,.48,-2.5,'ed',{food:true});
NAMES.hat=addObj('hat',"Gary's cap",24,0,-36,'gary',{headOf:'gary'});
addObj('gnome','Gerald the gnome',-27,0,-34.2,'doris',{deco:true});
addObj('gnome','Gnome Bernard',-23.2,0,-33.3,'doris',{deco:true,rotY:.4});
addObj('gnome','Gnome Lorraine',-21,0,-34.6,'doris',{deco:true,rotY:-.3});
addObj('flamingo','Pink flamingo',-19.4,0,-34,'doris',{deco:true,rotY:.8});
addObj('mug',"Marlene's coffee",-20.8,.86,-36.4,'doris',{});
addObj('paper','Newspaper',-5.2,0,-35,'none',{rotY:1.2});addObj('paper','Newspaper',10.8,0,-35.4,'none',{rotY:.4});addObj('paper',"Gary's newspaper",27,0,-35.2,'gary',{rotY:-.6});
addObj('ball',"Mia's soccer ball",2,0,-8,'mia',{});
addObj('cone','Traffic cone',43.5,0,-5,'none',{});addObj('cone','Traffic cone',43.9,0,-3.6,'none',{});
for(const p of [[-12,-32.2],[4,-32.2],[20,-32.2],[21,-9],[-24.5,12]])addObj('trashcan','Trash can',p[0],0,p[1],'none',{});
for(let i=0;i<4;i++)addObj('apple','Apple',24+i*.28-.4,.9,34.3+(i%2)*.2,'linda',{food:true});
[['cereal','Corn flakes',11,.57,42.15],['soup','Tomato soup',12.6,1.02,42.15],['chips','Potato chips',14.2,.57,42.15],['bread','Sourdough loaf',15.3,1.02,42.15],
 ['milk','Milk',23,.57,42.15],['baguette','Baguette',24.6,1.02,42.15],['cheese','Wheel of cheese',26.2,.57,42.15],['juice','Orange juice',27.4,1.02,42.15],
 ['donuts','Box of donuts',12.2,.57,46.65],['melon','Watermelon',25,.12,46.65]].forEach(p=>addObj(p[0],p[1],p[2],p[3],p[4],'linda',{product:true,food:['bread','baguette','cheese','donuts','chips'].includes(p[0]),rotY:0}));

addObj('chainsaw','Chainsaw',50,.82,17,'hank',{tool:true,rotY:.3});
addObj('wrench','Wrench',52.6,.82,17,'hank',{tool:true,rotY:1.2});
addObj('toolbox','Toolbox',161.4,0,86.4,'hank',{});
addObj('paintcan','Red paint',165,0,88,'hank',{paint:0xd63a2f});addObj('paintcan','Blue paint',165.6,0,88.5,'hank',{paint:0x2e6fd6});addObj('paintcan','Yellow paint',166.2,0,88,'hank',{paint:0xf2c418});
addObj('roadsign','Road work sign',155.6,0,80.6,'hank',{});
addObj('megaphone',"Linda's megaphone",-3.4,.79,-19.6,'barbara',{tool:true,rotY:.4});
addObj('hotdog','Hot dog',-4.5,.79,-19.7,'barbara',{food:true});
for(let i=0;i<3;i++)addObj('banana','Banana',25+i*.22,.9,34.75,'linda',{food:true,slippery:true});
addObj('grill',"T-Bone's grill",-38.2,0,33.2,'todd',{});addObj('grill','Park grill',-24,0,-12,'none',{});addObj('grill',"Gary's grill",29.2,0,-34,'gary',{});
for(const x of [-12.6,-3.4])addObj('torch','Tiki torch',x,0,34.8,'todd',{tool:true});addObj('torch','Tiki torch',-38.6,0,35.6,'todd',{tool:true});
addObj('frisbee','Frisbee',-9,0,-10,'none',{});addObj('frisbee','Frisbee',22,0,16,'none',{});addObj('rubberduck','Rubber duck',-22.6,.29,-36.9,'doris',{});
addObj('wateringcan','Watering can',-26.2,0,-36.3,'doris',{});addObj('rake','Rake',-29.6,0,-36.6,'doris',{});addObj('birdhouse','Birdhouse',-17.6,0,-35.7,'doris',{deco:true});
addObj('pizza','Pizza box',22.6,.29,-36.7,'gary',{food:true});addObj('lawnchair','Lawn chair',-34.4,0,35.6,'todd',{});
addObj('burrito',"Gary's breakfast burrito",26.7,.84,-36.9,'gary',{food:true});
for(let i=0;i<3;i++)addObj('hotsauce',"T-Bone's hot sauce",-36.65+i*.25,.82,33.6,'todd',{food:true});
addObj('wafers','Communion bread',-43.6,.78,-2.7,'patrick',{food:true});
addObj('wetfloor','Wet floor sign',18.6,0,41.4,'linda',{});addObj('basket','Shopping basket',13.6,0,38.7,'linda',{});
addObj('dumbbell',"Brad's dumbbell",-41.4,0,-35.2,'kevin',{});addObj('skateboard','Skateboard',16.4,0,12.5,'none',{rotY:1.4});

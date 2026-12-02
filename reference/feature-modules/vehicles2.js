/* ---------- two-wheelers & more parked vehicles ---------- */
function makeBike(type,hex){const g=new THREE.Group();g.rotation.order='YXZ';const paint=M(hex,{roughness:.3,metalness:.55}),dark=M(0x161616,{roughness:.8}),chrome=M(0xd0d0d0,{metalness:.9,roughness:.25});const wheels=[];
 const moto=type==='moto',moped=type==='moped';const wr=moto?.34:moped?.25:.34,wt=moto?.13:moped?.1:.04,L=moto?2.1:moped?1.7:1.75,W=moto?.8:moped?.7:.55;
 for(const f of [-1,1]){const w=cyl(wr,wr,wt,dark,0,wr,f*L*.36,g,18);w.rotation.z=Math.PI/2;wheels.push({m:w,lx:0,lz:f*L*.36});if(type==='bike'){const t=mesh(new THREE.TorusGeometry(wr-.02,.025,6,20),chrome,0,wr,f*L*.36,g);t.rotation.y=Math.PI/2;}}
 if(moto){const tk=box(.34,.26,.6,paint,0,.92,.25,g);tk.rotation.x=-.12;box(.3,.12,.7,dark,0,.86,-.3,g);box(.26,.36,.5,M(0x3a3a3a,{metalness:.6}),0,.55,0,g);const fk=box(.06,.7,.06,chrome,0,.68,.78,g);fk.rotation.x=.35;box(.7,.05,.05,chrome,0,1.08,.62,g);sph(.1,M(0xffffff,{emi:0xfff6d8,emissiveIntensity:.6}),0,.95,.9,g,10,8);box(.3,.14,.5,paint,0,.62,-.75,g);cyl(.05,.05,.7,chrome,.2,.42,-.45,g,8).rotation.x=Math.PI/2;}
 else if(moped){box(.5,.5,.6,paint,0,.55,-.35,g);box(.32,.1,.55,dark,0,.84,-.35,g);const sh=box(.5,.75,.1,paint,0,.72,.45,g);sh.rotation.x=-.2;box(.3,.1,.5,paint,0,.32,.1,g);box(.6,.05,.05,chrome,0,1.12,.48,g);sph(.08,M(0xffffff,{emi:0xfff6d8,emissiveIntensity:.6}),0,1.02,.56,g,10,8);box(.34,.22,.32,M(0x2a2a2a),0,.62,-.85,g);}
 else{const tube=(x0,y0,z0,x1,y1,z1)=>{const l=Math.hypot(x1-x0,y1-y0,z1-z0);const t=cyl(.025,.025,l,paint,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,g,6);t.lookAt(g.position.clone().add(V(x1,y1,z1)));t.rotateX(Math.PI/2);};
  tube(0,wr,-L*.36,0,.85,-.15);tube(0,wr,-L*.36,0,.42,0);tube(0,.42,0,0,.85,-.15);tube(0,.42,0,0,.9,.5);tube(0,.85,-.15,0,.9,.5);tube(0,.9,.5,0,wr,L*.36);
  box(.14,.05,.26,dark,0,.9,-.18,g);box(.55,.03,.03,M(0x333333),0,1.05,.55,g);if(Math.random()<.6){const bk=box(.3,.18,.25,M(0xc9a86a,{roughness:.9}),0,.98,.75,g);}}
 const roofY=(moto?.86:moped?.84:.9)+.62;
 return {g,L,W,wheels,roofY,type,flat:[0,0,0,0],flatN:0,alarmT:0,two:true};}
function addParked(x,z,hd,type,hex,extra){const c=type==='police'||type==='fire'||type==='ambulance'?vehicleFor(type):makeCar(type,hex);
 if(c.lr){c.lr.emissiveIntensity=.2;c.lb.emissiveIntensity=.2;}c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});c.g.position.set(x,0,z);c.g.rotation.y=hd;scene.add(c.g);
 PARKED.push(Object.assign(c,{pos:V(x,0,z),parked:true,v:0,sp:0,hd,name:c.lr?c.name:'Car alarm',h:1.6,sayCD:0,bubbleT:0,lines:{},dir:{x:Math.sin(hd),z:Math.cos(hd)}},extra||{}));parkCar(c);return c;}
{// downtown
 for(let i=0;i<4;i++)addParked(64.6+i*2.6,-29.95,0,'moto',[0xc0392b,0x111111,0x2c5fa8,0xe67e22][i],{label:'a motorcycle'});
 const lotC=[0x9a2b2b,0x2c3e50,0xc9c9c4,0x3d5a3a,0x1f4e79,0x7a5c3a];for(let i=0;i<5;i++)addParked(44+i*8.5,-60+(i%2)*6,i%2?0:Math.PI,pick(['sedan','suv','sedan','pickup']),lotC[i]);
 addParked(102,-33,Math.PI/2,'police',0,{label:'a police cruiser'});addParked(112,-33,Math.PI/2,'police',0,{label:'a police cruiser'});
 addParked(132.5,-33,0,'fire',0,{label:'the fire truck'});addParked(139.5,-33.5,0,'ambulance',0,{label:'an ambulance'});
 addParked(104,-96,0,'sedan',0x6b6f74);addParked(116,-89,Math.PI,'suv',0x23402e);
 addParked(122,-82,Math.PI/2,'sedan',0xd9822b);addParked(122,-90,Math.PI/2,'pickup',0x4a4f56);
 // burger barn lot
 for(let i=0;i<3;i++)addParked(68+i*6,6,0,pick(['sedan','suv']),pick(lotC));for(let i=0;i<3;i++)addParked(80+i*1.6,20,Math.PI,'moped',[0x7fd1c7,0xf2b8c6,0xf2d27a][i],{label:'a moped'});
 // houses: driveways (x-3.6,z+7 for face 1; x+3.6,z-7 for face -1)
 const hv=[[-62,-39.5,1,'sedan',0x8d99a6],[-96,-39.5,1,'suv',0x7b1e1e],[-79,-106.5,-1,'pickup',0xe3e3df],[-113,-106.5,-1,'bike',0x2c5fa8],[-91,-12.5,-1,'sedan',0x1e2a3a],[-125,12.5,1,'moped',0xc0392b],[-74,12.5,1,'suv',0x2f4a28],[-142,-12.5,-1,'bike',0xe67e22],[-80,39.5,-1,'pickup',0xa3322a]];
 for(const [x,z,f,t,h] of hv)addParked(x+(f>0?-3.6:3.6),z+(f>0?7:-7),f>0?0:Math.PI,t,h,t==='bike'?{label:'a bicycle'}:t==='moped'?{label:'a moped'}:{});
 // school bikes
 for(let i=0;i<4;i++)addParked(-120+i*1.4,-63.5,0,'bike',[0xc0392b,0x27ae60,0x2c5fa8,0xf1c40f][i],{label:'a bicycle'});
 // trailer park, animal control, warehouse
 addParked(14,100.5,Math.PI/2,'pickup',0x6b4a2b);addParked(40,100.5,Math.PI/2,'moped',0x9b59b6,{label:'a moped'});addParked(60,100.5,-Math.PI/2,'bike',0x16a085,{label:'a bicycle'});
 for(const x of [-46,-38]){const c=addParked(x,110,0,'pickup',0xf4f4f4,{label:'an Animal Control truck'});const t=signTex('ANIMAL CONTROL','#f4f4f4','#1a1a1a',1024,150,'900 96px Impact, Arial');for(const s of [-1,1]){const p=mesh(new THREE.PlaneGeometry(2.6,.4),new THREE.MeshStandardMaterial({map:t}),s*(c.W/2+.01),.7,-.2,c.g,false);p.rotation.y=s*Math.PI/2;}}
 addParked(96.5,-6,0,'van',0xf2f2f0);addParked(96.5,32,Math.PI,'van',0xd9d9d0);
 addParked(-110,46,Math.PI/2,'pickup',0xa33a2e);
 // ring-side bikes
 addParked(-1.5,33.8,Math.PI/2,'bike',0xc0392b,{label:'a bicycle'});addParked(28,34,Math.PI/2,'moped',0x7fd1c7,{label:'a moped'});}
function wipeout(c,dx,dz){const s=Math.abs(c.sp);if(!playFile('crash',c.pos,.7))sCrash(c.pos);exitCar();c.g.rotation.z=1.25;goose.push.set(-dx*Math.min(6,s*.4),0,-dz*Math.min(6,s*.4));goose.vy=4;goose.air=true;goose.pos.y=.6;G.shake=.4;chaos(10,'Wiped out on '+carLabel(c),c.pos);toast('<em>Wipeout!</em>Two wheels, one goose, zero balance.','bad');}

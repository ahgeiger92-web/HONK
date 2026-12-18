/* ---------- Westhaven Hills Country Club (12-13): out past the south edge, at the end of Club Road ----------
   CC (the club's ground), CCRD (the road) and ccZone/ccClamp (bounds) are in 01-world. The town's ground mesh stops at z 400, so
   the club lays its own from there south, with the same hills formula (hillH flattens the club and the road through anxOut).
   - Club Road: from the x -60 street at z 240, out through a gap in the south wall and a valley in the hills, ~330 m to the gate.
   - The gate: Desmond in the gatehouse and a boom arm that comes down for cars that aren't members or guests (on foot, you
     walk under it). Driving through it at speed breaks it.
   - The clubhouse: portico, terrace, The Grill Room inside (interior 'ccgrill', Lloyd at the bar, member prices for members).
   - Nine holes (CCH): tees, striped fairways, greens with flags and cups, bunkers, three ponds (WATERS, so they're swimmable;
     Reginald the club swan lives on the big one), cart paths. Golf is a minigame (MG.on 'cc', CCG): pay Chip at the pro shop,
     turn to aim, click to start the swing and click to hit. The club is picked for you by distance; the ball flies, bounces and
     rolls by lie (tee, fairway, rough, sand, green; water and out of bounds are a stroke and a drop). You're walked to your
     ball unless you're in a cart, in which case you drive there. A ball cam follows long shots. The range uses the same swing.
   - Pool (POOLS, so you swim), two tennis courts with a rally going, the driving range with a ball picker, the putting green,
     a cart barn with golf carts (pit:true, so taking one isn't theft), a parking lot of luxury cars (they are theft).
   - Members on the terrace, by the pool, on the course. Honk at a golfer and he shanks it. */
const CCG={on:false,mode:null,h:0,strokes:0,card:[],ball:null,v:V(),st:'idle',pow:0,pdir:1,aim:null,lie:'tee',last:null,walkT:0,cam:0,balls:0,best:0,lastD:0,mat:null,vmax:40,pen:0};
const CCX={grp:null,people:[],golfers:[],swan:null,arm:null,armA:0,tennis:null,picker:null,flags:[],win:[],lamps:[],ponds:[],shown:false,honkCD:0};
function ccS(){return SAVE.cc||(SAVE.cc={});}
/* the nine holes: tee, green, par, fairway half-width, name and a line for the tee plaque */
const CCH=[
 {t:[-12,640],g:[-150,646],par:4,hw:11,n:'The Welcome',d:'Straightaway. The terrace is watching.'},
 {t:[-178,660],g:[-200,762],par:3,hw:8,n:'Founder’s Regret',d:'He wanted a lake here. He got a bunker.'},
 {t:[-196,790],g:[-70,832],par:4,hw:11,n:'The Long Way',d:'There is a short way. It is not allowed.'},
 {t:[-40,840],g:[92,826],par:4,hw:11,n:'The Back Nine',d:'There is no back nine. This is what they call it.'},
 {t:[104,800],g:[96,706],par:3,hw:8,n:'The Overlook',d:'You can see the range from here. The range can see you.'},
 {t:[80,688],g:[-56,700],par:4,hw:11,n:'The Intersection',d:'Crosses the 9th. Yield to whoever is richer.'},
 {t:[-84,712],g:[-150,736],par:3,hw:6,n:'Reginald’s Pond',d:'Over the pond. Reginald is the swan. He is a member.'},
 {t:[-150,768],g:[-28,780],par:4,hw:10,n:'Assessment',d:'Named for the property tax. Play it angry.'},
 {t:[4,770],g:[26,654],par:4,hw:10,n:'The Terrace',d:'Finish in front of everyone. They will clap if you are a member.'}];
const CCP=[{x:-118,z:726,rx:13,rz:8},{x:44,z:736,rx:16,rz:9,fountain:true},{x:-48,z:808,rx:9,rz:5}];
for(const H of CCH){const dx=H.g[0]-H.t[0],dz=H.g[1]-H.t[1];H.len=Math.hypot(dx,dz);H.dx=dx/H.len;H.dz=dz/H.len;H.px=-H.dz;H.pz=H.dx;H.gr=H.par===3?8:9.5;
 const o=hrand(H.t[0],H.g[1],7)-.5;H.cup=[H.g[0]+H.px*o*H.gr*.9,H.g[1]+H.pz*o*H.gr*.9];H.a=[H.t[0]+H.dx*16,H.t[1]+H.dz*16];H.b=[H.g[0]-H.dx*(H.gr-1),H.g[1]-H.dz*(H.gr-1)];
 const sd=hrand(H.g[0],H.t[1],3)<.5?1:-1;H.bunk=[{x:H.g[0]+H.px*(H.gr+3.6)*sd,z:H.g[1]+H.pz*(H.gr+3.6)*sd,rx:4.4,rz:2.6},{x:H.t[0]+H.dx*H.len*.6-H.px*H.hw*.75*sd,z:H.t[1]+H.dz*H.len*.6-H.pz*H.hw*.75*sd,rx:5.2,rz:3}];
 if(H.par===3)H.bunk[1]={x:H.g[0]-H.dx*(H.gr+3.2)-H.px*5*sd,z:H.g[1]-H.dz*(H.gr+3.2)-H.pz*5*sd,rx:3.6,rz:2.2};
 for(const b of H.bunk)b.r=Math.atan2(H.dx,H.dz);}
/* the cart path: out from the cart barn, round the course and back */
CCX.path=(()=>{const W=[[46,600],[10,622],[-60,626],[-160,628],[-210,652],[-216,780],[-190,848],[-60,850],[60,850],[112,842],[114,760],[112,690],[60,672],[0,676],[5,640],[10,622]],P=[];
 for(let i=0;i<W.length-1;i++){const a=W[i],b=W[i+1],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let k=0;k<n;k++)P.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);}P.push(W[W.length-1]);return P;})();
const CCRANGE={x0:118,x1:188,z0:604,z1:858,matZ:612};
/* fairway half-width along it, s 0..1 */
function ccFwW(H,s){return H.hw*(.62+.38*Math.sin(Math.PI*clamp(s,0,1)));}
function ccLie(x,z){if(!inCC(x,z,-.5))return 'ob';if(x>CCRANGE.x0-1&&z>CCRANGE.z0-4)return 'ob';
 for(const P of CCP){const a=(x-P.x)/P.rx,b=(z-P.z)/P.rz;if(a*a+b*b<1)return 'water';}
 for(const H of CCH){const gd=Math.hypot(x-H.g[0],z-H.g[1]);if(gd<H.gr)return 'green';if(gd<H.gr+1.4)return 'fringe';
  for(const b of H.bunk){const c=Math.cos(b.r),s=Math.sin(b.r),lx=(x-b.x)*c-(z-b.z)*s,lz=(x-b.x)*s+(z-b.z)*c;if((lx/b.rx)**2+(lz/b.rz)**2<1)return 'sand';}
  const tx=x-H.t[0],tz=z-H.t[1],al=tx*H.dx+tz*H.dz,ac=tx*H.px+tz*H.pz;if(al>-4.5&&al<4.5&&Math.abs(ac)<3.5)return 'tee';
  const ax=H.b[0]-H.a[0],az=H.b[1]-H.a[1],L=Math.hypot(ax,az),s=((x-H.a[0])*ax+(z-H.a[1])*az)/(L*L);if(s>-.02&&s<1.02){const qx=H.a[0]+ax*s,qz=H.a[1]+az*s;if(Math.hypot(x-qx,z-qz)<ccFwW(H,s))return 'fairway';}}
 return 'rough';}
function ccRibbon(P,hw,y,mat,par,vs=1){const n=P.length,pos=new Float32Array(n*6),uv=new Float32Array(n*4),idx=[];let acc=0;
 for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)];let tx=b[0]-a[0],tz=b[1]-a[1];const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const w=typeof hw==='function'?hw(i/(n-1)):hw;
  if(i)acc+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);pos.set([P[i][0]-tz*w,y,P[i][1]+tx*w,P[i][0]+tz*w,y,P[i][1]-tx*w],i*6);uv.set([0,acc/vs,1,acc/vs],i*4);
  if(i<n-1){const k=i*2;idx.push(k,k+2,k+1,k+1,k+2,k+3);}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
 const m=mesh(g,mat,0,0,0,par,false);m.receiveShadow=true;return m;}
function ccPoly(a,b,n){const P=[];for(let i=0;i<=n;i++){const t=i/n;P.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}return P;}
function ccFlat(geo,mat,x,y,z,par,ry=0){const m=mesh(geo,mat,x,y,z,par,false);m.rotation.order='YXZ';m.rotation.set(-Math.PI/2,ry,0);m.receiveShadow=true;return m;}
/* trees: two instanced meshes per kind (trunks, crowns), so a few hundred cost a handful of draw calls */
function ccForest(list,par){const kinds={oak:[],pine:[]};for(const t of list)kinds[t.k].push(t);const d=new THREE.Object3D(),c=new THREE.Color();
 const trunkG=new THREE.CylinderGeometry(.16,.26,2.4,6).translate(0,1.2,0),oakG=new THREE.IcosahedronGeometry(1.9,1).translate(0,3.6,0),pineG=new THREE.ConeGeometry(1.7,5.2,7).translate(0,4.2,0);
 const trunkM=M(0x5a4230,{roughness:1}),leafM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true});
 for(const [k,L] of Object.entries(kinds)){if(!L.length)continue;const tr=new THREE.InstancedMesh(trunkG,trunkM,L.length),cr=new THREE.InstancedMesh(k==='oak'?oakG:pineG,leafM,L.length);
  L.forEach((t,i)=>{d.position.set(t.x,t.y,t.z);d.rotation.set(0,t.r,0);d.scale.set(t.s*(k==='oak'?1:.9),t.s*(k==='oak'?1:1.15),t.s*(k==='oak'?1:.9));d.updateMatrix();tr.setMatrixAt(i,d.matrix);
   d.scale.set(t.s*(k==='oak'?1.05+.2*Math.sin(t.r*3):1),t.s*(k==='oak'?.9:1.1),t.s*(k==='oak'?1.05:1));d.updateMatrix();cr.setMatrixAt(i,d.matrix);
   c.setHSL(k==='oak'?.26+.05*Math.sin(t.r*5):.34,k==='oak'?.45:.4,k==='oak'?.17+.04*Math.cos(t.r*7):.12);cr.setColorAt(i,c);});
  tr.castShadow=cr.castShadow=true;tr.receiveShadow=cr.receiveShadow=true;par.add(tr);par.add(cr);}}
withSeed('country-club',()=>{
 const bg=new THREE.Group();scene.add(bg);const dyn=new THREE.Group();scene.add(dyn);CCX.grp=dyn;
 const wh=M(0xf4f1ea,{roughness:.6}),stone=M(0xb8ae9c,{roughness:.95}),dkG=M(0x1f4a34,{roughness:.6}),brass=M(0xc8a44a,{metalness:.7,roughness:.35}),steel=M(0x8a8f96,{metalness:.6,roughness:.4}),blk=M(0x1a1a1a,{roughness:.5});
 const sand=M(0xd8c48a,{roughness:1}),conc=M(0xd6d0c2,{roughness:.95}),dkWood=M(0x5a3a24,{roughness:.8});
 /* ---- the ground south of the town's mesh: same hills, same lawn colours; the club's own grass a deeper, mown green ---- */
 {const x0=-400,x1=400,z0=396,z1=1012,NX=200,NZ=154,g=new THREE.PlaneGeometry(1,1,NX,NZ);g.rotateX(-Math.PI/2);const p=g.attributes.position,uv=g.attributes.uv,c=new Float32Array(p.count*3);
  for(let i=0;i<p.count;i++){const x=x0+(p.getX(i)+.5)*(x1-x0),z=z0+(p.getZ(i)+.5)*(z1-z0),h=hillH(x,z);p.setXYZ(i,x,h,z);uv.setXY(i,x/5,-z/5);
   const t=.5+.5*Math.sin(x*.045+Math.sin(z*.038)*2.2)*Math.sin(z*.051-x*.019),u=.5+.5*Math.sin(x*.13+z*.11),k=.86+t*.2+u*.05,y=h>0?Math.min(1,h/25):0;
   let r=k*(1.02-t*.08)*(1-y*.12),gg=k*(1-y*.04),b=k*(.9+t*.06)*(1-y*.1);const m=inCC(x,z,-3)?1:0;r*=1-m*.16;gg*=1-m*.02;b*=1-m*.26;c[i*3]=r;c[i*3+1]=gg;c[i*3+2]=b;}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();const gr=mesh(g,new THREE.MeshStandardMaterial({map:TX.grass,roughness:1,vertexColors:true}),0,0,0,scene,false);gr.receiveShadow=true;}
 /* far mountains round the club (the town's ring stops short of here) */
 {const mtM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true});const cx=-20,cz=690;
  for(let i=0;i<9;i++){const a=-.25+i/8*(Math.PI+.5),r=360+Math.sin(i*2.3)*40,x=cx+Math.cos(a)*r,z=cz+Math.sin(a)*r;if(z<520)continue;const ht=55+((i*37)%5)*14,rad=80+((i*53)%4)*18;
   const cg=new THREE.ConeGeometry(1,1,14,6).toNonIndexed(),q=cg.attributes.position,cc=new Float32Array(q.count*3);
   for(let j=0;j<q.count;j++){const X=q.getX(j),Y=q.getY(j)+.5,Z=q.getZ(j),an=Math.atan2(Z,X),n=1+.22*Math.sin(an*3+i)+.1*Math.sin(an*7+i*2);q.setXYZ(j,Math.cos(an)*Math.hypot(X,Z)*n*rad,Y*ht,Math.sin(an)*Math.hypot(X,Z)*n*rad);
    const sn=ht>90&&Y>.74?1:0,sh=.92+.16*Math.sin(an*5+Y*6);cc[j*3]=sn?.93:.42*sh;cc[j*3+1]=sn?.93:.49*sh;cc[j*3+2]=sn?.93:.46*sh;}
   cg.setAttribute('color',new THREE.BufferAttribute(cc,3));cg.computeVertexNormals();mesh(cg,mtM,x,-8,z,scene,false).rotation.y=i*1.3;}}
 /* ---- Club Road: asphalt with a double yellow and white edges, gravel shoulders, reflector posts, signs ---- */
 {const rt=ctex(256,512,(c,w,h)=>{c.fillStyle='#4b4b4e';c.fillRect(0,0,w,h);for(let i=0;i<5000;i++){c.fillStyle=`rgba(${Math.random()<.5?20:120},${Math.random()<.5?20:120},${Math.random()<.5?24:124},.18)`;c.fillRect(Math.random()*w,Math.random()*h,2,2);}
   c.fillStyle='#ecebe4';c.fillRect(10,0,8,h);c.fillRect(w-18,0,8,h);c.fillStyle='#e8c040';c.fillRect(w/2-12,0,7,h);c.fillRect(w/2+5,0,7,h);},true);
  const P=CCRD.pts.filter(p=>p[1]>243.6);P.unshift([P[0][0],243.6]);
  ccRibbon(P,CCRD.hw,.035,new THREE.MeshStandardMaterial({map:rt,roughness:.92}),bg,12);
  const P2=P.filter(p=>p[1]>EDGE_Z+.5);ccRibbon(P2,CCRD.hw+1.6,.018,new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0xa89c84),roughness:1}),bg,4);
  const post=M(0xf4f1ea,{roughness:.6}),refl=M(0xe8a020,{emissive:col(0x8a5a10),emissiveIntensity:.4});let acc=0;
  for(let i=1;i<CCRD.pts.length;i++){const a=CCRD.pts[i-1],b=CCRD.pts[i];acc+=Math.hypot(b[0]-a[0],b[1]-a[1]);if(b[1]<EDGE_Z+8||b[1]>CC.z0-4||acc<14)continue;acc=0;const tx=(b[0]-a[0]),tz=(b[1]-a[1]),l=Math.hypot(tx,tz);
   for(const s of [-1,1]){const x=b[0]-tz/l*(CCRD.hw+2.1)*s,z=b[1]+tx/l*(CCRD.hw+2.1)*s;box(.12,.9,.12,post,x,.45,z,bg,false);box(.13,.12,.13,refl,x,.78,z,bg,false);}}
  const sign=(x,z,ry,l1,l2,bgc,fg)=>{const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;bg.add(g);for(const s of [-1.05,1.05])cyl(.05,.05,2.6,steel,s,1.3,0,g,6);
   const t=ctex(512,256,(c,w,h)=>{c.fillStyle=bgc;c.fillRect(0,0,w,h);c.strokeStyle=fg;c.lineWidth=8;c.strokeRect(10,10,w-20,h-20);c.fillStyle=fg;c.textAlign='center';c.font='900 58px Arial';c.fillText(l1,w/2,104);c.font='700 34px Arial';c.fillText(l2,w/2,176);},false);
   mesh(new THREE.PlaneGeometry(2.6,1.3),new THREE.MeshStandardMaterial({map:t,roughness:.6,side:THREE.DoubleSide}),0,2.3,0,g,false);addCol(x-.25,x+.25,z-.25,z+.25,3).noStand=true;};
  sign(-53.2,250,0,'COUNTRY CLUB ↓','WESTHAVEN HILLS · 0.2 MI','#1f5a3a','#f4f1ea');
  sign(-66.6,300,Math.PI,'SLOW','GOLF CARTS. ALSO, US.','#f2c230','#1a1a1a');
  {const q=CCRD.pts[Math.floor(CCRD.pts.length*.55)];sign(q[0]+CCRD.hw+3,q[1],Math.PI,'GOOSE CROSSING?','WE HOPE NOT','#f2c230','#1a1a1a');}
  sign(-37.8,484,0,'PRIVATE','MEMBERS & GUESTS ONLY','#f4f1ea','#1f4a34');}
 /* trees: the valley sides along the road, the hills round the club, and between the holes */
 {const L=[];const ok=(x,z)=>{if(inCC(x,z,4)&&ccLie(x,z)!=='rough')return false;return true;};
  for(let i=0;i<1400&&L.length<260;i++){const x=rand(-200,160),z=rand(282,500),s=rand(1,1.6),k=rand()<.45?'pine':'oak',r=rand(0,6);const d=ccRoadD(x,z);if(d<CCRD.hw+9||d>75||inCC(x,z,6)||inHH(x,z,3)||hhRoadD(x,z)<HHRD.hw+7||rand()>ss_(8,40,d)+.15)continue;L.push({x,z,y:hillH(x,z)-.15,s,k,r});}
  for(let i=0;i<1600&&L.length<520;i++){const x=rand(CC.x0-70,CC.x1+70),z=rand(CC.z0-30,CC.z1+70),s=rand(1.1,1.8),k=rand()<.55?'pine':'oak',r=rand(0,6);if(inCC(x,z,5)||ccRoadD(x,z)<CCRD.hw+8)continue;L.push({x,z,y:hillH(x,z)-.15,s,k,r});}
  const keep=[[-232,-120,496,624],[-120,120,496,630],[CCRANGE.x0-4,CCRANGE.x1+2,CCRANGE.z0-6,CCRANGE.z1+2]];
  for(let i=0;i<2600&&L.length<700;i++){const x=rand(CC.x0+3,CC.x1-3),z=rand(CC.z0+3,CC.z1-3),s=rand(.9,1.5),k=rand()<.35?'pine':'oak',r=rand(0,6);if(keep.some(b=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3]))continue;
   let near=false;for(let a=0;a<6&&!near;a++){const qx=x+Math.cos(a)*7,qz=z+Math.sin(a)*7;const l=ccLie(qx,qz);if(l!=='rough'&&l!=='ob')near=true;}if(near||ccLie(x,z)!=='rough')continue;
   if(CCX.path&&CCX.path.some(p=>Math.hypot(p[0]-x,p[1]-z)<4))continue;L.push({x,z,y:0,s,k,r});if(L.length%3===0)addCol(x-.3*s,x+.3*s,z-.3*s,z+.3*s,4).noStand=true;}
  ccForest(L,scene);}
 /* ---- the gate: stone pillars and wall, brass letters, Desmond's gatehouse, the boom arm ---- */
 {const gx=CC.gx;for(const s of [-1,1]){const x=gx+s*6.4;box(1.4,3,1.4,stone,x,1.5,497,bg);box(1.7,.3,1.7,stone,x,3.15,497,bg);sph(.45,stone,x,3.6,497,bg,10,8);addCol(x-.7,x+.7,496.3,497.7,3.6).noStand=true;}
  for(const [a,b] of [[CC.x0,gx-7.1],[gx+7.1,CC.x1]]){box(b-a,1.2,.7,stone,(a+b)/2,.6,496.6,bg);box(b-a,.12,.86,M(0xc8bea8),(a+b)/2,1.25,496.6,bg,false);}
  for(const [a,b] of [[CC.z0,CC.z1]])for(const x of [CC.x0+.4,CC.x1-.4]){box(.7,1.2,b-a,stone,x,.6,(a+b)/2,bg);}
  box(CC.x1-CC.x0,1.2,.7,stone,(CC.x0+CC.x1)/2,.6,CC.z1-.4,bg);
  const t=ctex(1024,200,(c,w,h)=>{c.fillStyle='#b8ae9c';c.fillRect(0,0,w,h);c.fillStyle='#8a6a2a';c.textAlign='center';c.font='700 74px Georgia, serif';c.fillText('WESTHAVEN HILLS',w/2,92);c.font='italic 40px Georgia, serif';c.fillText('Country Club · Est. 1994 · Not East Haven',w/2,160);},false);
  box(9,1.8,.6,stone,gx-16,1.6,495.6,bg);mesh(new THREE.PlaneGeometry(8.6,1.68),new THREE.MeshStandardMaterial({map:t,roughness:.7}),gx-16,1.6,495.28,bg,false).rotation.y=Math.PI;addCol(gx-20.5,gx-11.5,495.3,495.9,2.6).noStand=true;
  /* the gatehouse, east of the road */
  {const x0=gx+4.8,x1=gx+8.4,z0=500.5,z1=504.5;box(x1-x0,2.6,z1-z0,wh,(x0+x1)/2,1.3,(z0+z1)/2,bg);for(const z of [z0+.6,z1-.6])box(.05,1,1.1,M(0x9cc4d8,{roughness:.1,metalness:.3}),x0-.01,1.7,z,bg,false);
   const r=cone(3.2,1.3,dkG,(x0+x1)/2,3.25,(z0+z1)/2,bg,4);r.rotation.y=Math.PI/4;r.scale.set(.85,1,1.05);addCol(x0,x1,z0,z1,2.6);}
  const piv=new THREE.Group();piv.position.set(gx+4.2,.95,503);dyn.add(piv);box(.5,1,.5,M(0xe8c040),gx+4.2,.5,503,bg);
  const arm=new THREE.Group();piv.add(arm);for(let i=0;i<8;i++)box(1,.12,.12,i%2?M(0xd8402e):wh,-.5-i,0,0,arm,false);CCX.arm=piv;}
 /* ---- the drive, the roundabout and its fountain, the parking lot ---- */
 {const as=new THREE.MeshStandardMaterial({map:TX.asphalt,roughness:.92});const gx=CC.gx;
  const dr=new THREE.PlaneGeometry(7,40);scaleUV(dr,7/8,40/8);ccFlat(dr,as,gx,.034,514,bg);
  const ring=new THREE.RingGeometry(7,15,56);ccFlat(ring,as,gx,.034,548,bg);
  const st=new THREE.PlaneGeometry(26,8);scaleUV(st,26/8,1);ccFlat(st,as,gx+23,.034,546,bg);
  const lot=new THREE.PlaneGeometry(78,46);scaleUV(lot,78/8,46/8);ccFlat(lot,as,47,.032,534,bg);
  const ln=M(0xf4f1ea,{roughness:.8});for(const zr of [518,548])for(let x=12;x<=84;x+=3.4)box(.12,.01,5.4,ln,x,.045,zr,bg,false);
  for(const [x,z] of [[10,514],[84,514],[10,556],[84,556]])box(.3,.2,.3,stone,x,.1,z,bg,false);
  /* the fountain */
  box(.01,.01,.01,stone,gx,0,548,bg,false);const bas=cyl(4.2,4.4,.6,stone,gx,.3,548,bg,24);const wtr=mesh(new THREE.CircleGeometry(3.9,28),waterM,gx,.52,548,bg,false);wtr.rotation.x=-Math.PI/2;
  cyl(.5,.7,1.6,stone,gx,1.1,548,bg,12);cyl(1.4,1.1,.25,stone,gx,1.95,548,bg,16);addCol(gx-4.3,gx+4.3,543.7,552.3,.6).noStand=true;
  const jet=cyl(.06,.22,1.6,new THREE.MeshStandardMaterial({color:0xdff2ff,transparent:true,opacity:.55,roughness:.1}),gx,2.85,548,dyn,8);CCX.jet=jet;
  /* flags on the island */
  for(const s of [-1,1]){const x=gx+s*2.2;cyl(.05,.06,7,wh,x,3.5,553,bg,6);}
  for(const [s,hex] of [[-1,0x1f4a34],[1,0xf4f1ea]]){const fl=mesh(new THREE.PlaneGeometry(1.5,.9),new THREE.MeshStandardMaterial({color:hex,side:THREE.DoubleSide,roughness:.7}),gx+s*2.2+.78,6.4,553,dyn,false);CCX.flags.push({m:fl,ph:s});}
  /* lamps along the drive */
  for(const z of [506,522,538])for(const s of [-1,1]){const x=gx+s*5;cyl(.07,.09,3.6,blk,x,1.8,z,bg,6);const l=sph(.22,new THREE.MeshStandardMaterial({color:0xfff2d0,emissive:col(0xffd890),emissiveIntensity:.2}),x,3.75,z,bg,10,8);CCX.lamps.push(l);}}
 /* ---- the clubhouse: two storeys of white clapboard, green shutters, a hip roof with a cupola, the portico, the terrace ---- */
 {const x0=-62,x1=2,z0=574,z1=604,cx=(x0+x1)/2,cz=(z0+z1)/2,H=8;
  const clap=ctex(256,256,(c,w,h)=>{c.fillStyle='#f2efe6';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){c.fillStyle='rgba(120,110,90,.22)';c.fillRect(0,y+13,w,3);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(0,y,w,2);}},true);
  const wm=new THREE.MeshStandardMaterial({map:clap,roughness:.8});const bx=new THREE.BoxGeometry(x1-x0,H,z1-z0);scaleUV(bx,(x1-x0)/4,H/4);mesh(bx,wm,cx,H/2+.6,cz,bg);box(x1-x0+.4,.6,z1-z0+.4,stone,cx,.3,cz,bg);
  box(x1-x0+.5,.35,z1-z0+.5,wh,cx,H+.6,cz,bg);addCol(x0,x1,z0,z1,H+.6);
  /* the hip roof */
  {const o=.9,ax=x0-o,bx2=x1+o,az=z0-o,bz=z1+o,yy=H+.75,ry=yy+6.5,rx0=ax+(bz-az)/2,rx1=bx2-(bz-az)/2,zc=(az+bz)/2;
   const v=[ax,yy,az, bx2,yy,az, rx1,ry,zc, ax,yy,az, rx1,ry,zc, rx0,ry,zc, bx2,yy,bz, ax,yy,bz, rx0,ry,zc, bx2,yy,bz, rx0,ry,zc, rx1,ry,zc, ax,yy,bz, ax,yy,az, rx0,ry,zc, bx2,yy,az, bx2,yy,bz, rx1,ry,zc];
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(v),3));g.computeVertexNormals();mesh(g,M(0x4a5560,{roughness:.8,side:THREE.DoubleSide}),0,0,0,bg);
   box(3.2,2.4,3.2,wh,cx,ry+.9,zc,bg);const cap=cone(2.6,1.8,M(0x6aa08a,{roughness:.6}),cx,ry+3,zc,bg,4);cap.rotation.y=Math.PI/4;cyl(.04,.04,1.6,blk,cx,ry+4.4,zc,bg,4);box(1.1,.08,.08,blk,cx,ry+4.9,zc,bg,false);
   for(const s of [-1,1])box(1.2,3.6,1.2,M(0x9a5a4a),cx+s*14,ry+.6,zc,bg);}
  /* windows: tall panes with shutters, two rows, both long sides; they glow at night */
  const glass=new THREE.MeshStandardMaterial({color:0x2a3a44,roughness:.15,metalness:.4,emissive:col(0xffd9a0),emissiveIntensity:0});CCX.win.push(glass);
  for(const [z,s] of [[z0-.02,-1],[z1+.02,1]])for(let x=x0+4;x<=x1-4;x+=4.5){if(z<cz&&Math.abs(x-(-30))<7)continue;for(const y of [2.6,6.2]){const w=box(1.3,2.1,.06,glass,x,y,z,bg,false);box(1.5,.12,.12,wh,x,y-1.12,z+s*.04,bg,false);for(const q of [-1,1])box(.5,2.1,.05,dkG,x+q*.95,y,z+s*.05,bg,false);}
   if(z>cz){const a=box(1.7,.06,1.1,M(0x1f5a3a,{roughness:.8}),x,3.95,z+.55,bg,false);a.rotation.x=.35;}}
  /* the portico: six columns, a pediment, steps up to the door */
  {const px0=-40,px1=-20,pz=566;for(let i=0;i<6;i++){const x=px0+.8+i*(px1-px0-1.6)/5;cyl(.38,.44,7.2,wh,x,4,pz+.8,bg,14);box(.9,.3,.9,wh,x,.45,pz+.8,bg);box(.95,.3,.95,wh,x,7.7,pz+.8,bg);addCol(x-.4,x+.4,pz+.4,pz+1.2,7.6).noStand=true;}
   box(px1-px0+.6,1,8.6,wh,(px0+px1)/2,8.3,pz+3.8,bg);
   const tri=new THREE.Shape([new THREE.Vector2(-10.3,0),new THREE.Vector2(10.3,0),new THREE.Vector2(0,3.2)]);const pg=new THREE.ExtrudeGeometry(tri,{depth:.6,bevelEnabled:false});mesh(pg,wh,(px0+px1)/2,8.8,pz-.5,bg);
   const pt=ctex(512,96,(c,w,h)=>{c.fillStyle='#f4f1ea';c.fillRect(0,0,w,h);c.fillStyle='#8a6a2a';c.textAlign='center';c.font='700 56px Georgia, serif';c.fillText('MCMXCIV',w/2,70);},false);mesh(new THREE.PlaneGeometry(4.4,.82),new THREE.MeshStandardMaterial({map:pt}),(px0+px1)/2,9.8,pz-.52,bg,false).rotation.y=Math.PI;
   box(px1-px0,.3,8,stone,(px0+px1)/2,.15,pz+4,bg);box(px1-px0,.15,1.2,stone,(px0+px1)/2,.075,pz-.6,bg);PLAT.push({x0:px0,x1:px1,z0:pz,z1:pz+8,y:.3});PLAT.push({x0:px0,x1:px1,z0:pz-1.2,z1:pz,y:.15});
   box(3.2,4.2,.12,dkG,-30,2.6,z0-.05,bg,false);box(3.6,.3,.2,wh,-30,4.85,z0-.08,bg,false);for(const s of [-.5,.5])sph(.07,brass,-30+s,2.4,z0-.14,bg,8,6);
   for(const s of [-1,1]){cyl(.45,.35,.9,stone,-30+s*3.2,.75,567.6,bg,12);sph(.6,M(0x3f7a3a),-30+s*3.2,1.5,567.6,bg,10,8);}
   /* the valet podium */
   box(.7,1.1,.5,dkWood,-17.5,.55,565.5,bg);box(.8,.08,.6,brass,-17.5,1.12,565.5,bg,false);}
  /* the terrace: a stone deck on the south side, a balustrade, tables under green umbrellas */
  {const tz0=z1,tz1=z1+12,tx0=-58,tx1=-2;box(tx1-tx0,.45,tz1-tz0,stone,(tx0+tx1)/2,.225,(tz0+tz1)/2,bg);PLAT.push({x0:tx0,x1:tx1,z0:tz0,z1:tz1,y:.45});box(10,.22,1.2,stone,-30,.11,tz1+.6,bg);PLAT.push({x0:-35,x1:-25,z0:tz1,z1:tz1+1.2,y:.22});
   for(const [a,b] of [[tx0,-35],[-25,tx1]]){for(let x=a+.3;x<b;x+=.6)cyl(.07,.1,.7,wh,x,.8,tz1-.2,bg,6);box(b-a,.12,.32,wh,(a+b)/2,1.2,tz1-.2,bg);addCol(a,b,tz1-.4,tz1,1.25).noStand=true;}
   for(const x of [tx0,tx1]){for(let z=tz0+.3;z<tz1;z+=.6)cyl(.07,.1,.7,wh,x,.8,z,bg,6);box(.32,.12,tz1-tz0,wh,x,1.2,(tz0+tz1)/2,bg);}
   CCX.tables=[];for(let i=0;i<6;i++){const x=tx0+6+i*9,z=tz0+6+(i%2)*1.5;cyl(.5,.5,.06,wh,x,1.2,z,bg,16);cyl(.06,.06,.75,blk,x,.82,z,bg,6);cyl(.05,.05,2.6,wh,x,1.75,z,bg,6);
    const u=cone(2.2,.9,M(0x1f5a3a,{roughness:.8}),x,3.1,z,bg,8);u.castShadow=true;for(const a of [0,2.1,4.2]){const cx2=x+Math.cos(a)*.95,cz2=z+Math.sin(a)*.95;box(.46,.05,.46,wh,cx2,.92,cz2,bg);box(.46,.5,.05,wh,cx2+Math.cos(a)*.21,1.17,cz2+Math.sin(a)*.21,bg).rotation.y=-a+Math.PI/2;}
    addCol(x-.5,x+.5,z-.5,z+.5,1.25).noStand=true;CCX.tables.push({x,z});}}}
 /* ---- the course: cart path, tee boxes, striped fairways, greens with flags, bunkers, ponds ---- */
 {const stripe=ctex(64,256,(c,w,h)=>{c.fillStyle='#3f8f2c';c.fillRect(0,0,w,h);c.fillStyle='#347f24';c.fillRect(0,0,w,h/2);for(let i=0;i<400;i++){c.fillStyle='rgba(40,80,30,.12)';c.fillRect(Math.random()*w,Math.random()*h,1,2);}},true);
  const fwM=new THREE.MeshStandardMaterial({map:stripe,roughness:.95}),grM=M(0x2f8a2a,{roughness:.9}),frM=M(0x3a7a28,{roughness:.95}),teeM=M(0x3a8a2c,{roughness:.95}),cupM=M(0x111111),pole=M(0xf4f1ea,{roughness:.5});
  ccRibbon(CCX.path,1.4,.022,conc,bg,3);
  CCH.forEach((H,i)=>{const n=24,P=[];for(let k=0;k<=n;k++){const t=k/n;P.push([H.a[0]+(H.b[0]-H.a[0])*t,H.a[1]+(H.b[1]-H.a[1])*t]);}
   if(H.par!==3||H.hw>7)ccRibbon(P,s=>ccFwW(H,s),.02,fwM,bg,14);
   const ry=Math.atan2(H.dx,H.dz);const tb=new THREE.PlaneGeometry(7,9);ccFlat(tb,teeM,H.t[0],.03,H.t[1],bg,ry);
   for(const s of [-1,1])sph(.14,i%2?M(0x2f6ad8):M(0xd8402e),H.t[0]+H.px*2.6*s+H.dx*2,.12,H.t[1]+H.pz*2.6*s+H.dz*2,bg,8,6);
   ccFlat(new THREE.CircleGeometry(H.gr+1.4,40),frM,H.g[0],.026,H.g[1],bg);ccFlat(new THREE.CircleGeometry(H.gr,40),grM,H.g[0],.032,H.g[1],bg);
   ccFlat(new THREE.CircleGeometry(.11,14),cupM,H.cup[0],.036,H.cup[1],bg);cyl(.016,.016,2.3,pole,H.cup[0],1.15,H.cup[1],bg,5);
   const ft=ctex(128,96,(c,w,h)=>{c.fillStyle=['#d8402e','#f2c230','#2f6ad8'][i%3];c.fillRect(0,0,w,h);c.fillStyle='#fff';c.textAlign='center';c.font='900 70px Arial';c.fillText(String(i+1),w/2,74);},false);
   const fl=mesh(new THREE.PlaneGeometry(.62,.46),new THREE.MeshStandardMaterial({map:ft,side:THREE.DoubleSide,roughness:.7}),H.cup[0]+.31,2.05,H.cup[1],dyn,false);CCX.flags.push({m:fl,ph:i,pole:true,x:H.cup[0]});
   for(const b of H.bunk){const g=new THREE.CircleGeometry(1,28);const m=ccFlat(g,sand,b.x,.029,b.z,bg,b.r);m.scale.set(b.rx,b.rz,1);const r=ccFlat(new THREE.RingGeometry(1,1.08,28),frM,b.x,.028,b.z,bg,b.r);r.scale.set(b.rx,b.rz,1);}
   /* the tee plaque */
   const t=ctex(512,256,(c,w,h)=>{c.fillStyle='#1f4a34';c.fillRect(0,0,w,h);c.strokeStyle='#c8a44a';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#f4f1ea';c.textAlign='center';c.font='900 52px Georgia, serif';c.fillText(`HOLE ${i+1} · PAR ${H.par}`,w/2,70);
    c.font='italic 38px Georgia, serif';c.fillStyle='#e8d8a0';c.fillText(H.n+' · '+Math.round(H.len)+' m',w/2,128);c.font='26px Georgia, serif';c.fillStyle='#f4f1ea';const words=H.d.split(' ');let line='',y=178;for(const wd of words){if(c.measureText(line+wd).width>440){c.fillText(line,w/2,y);line='';y+=32;}line+=wd+' ';}c.fillText(line,w/2,y);},false);
   const px=H.t[0]-H.dx*6+H.px*4,pz=H.t[1]-H.dz*6+H.pz*4;const sg=mesh(new THREE.PlaneGeometry(1.3,.65),new THREE.MeshStandardMaterial({map:t,roughness:.7,side:THREE.DoubleSide}),px,.9,pz,bg,false);sg.rotation.y=ry+Math.PI;sg.rotation.x=0;
   box(1.4,.08,.08,dkWood,px,.55,pz,bg,false).rotation.y=ry;for(const s of [-.55,.55])box(.07,.6,.07,dkWood,px+Math.cos(ry)*s,.3,pz-Math.sin(ry)*s,bg,false);
   box(.5,.9,.4,dkG,H.t[0]-H.dx*4-H.px*4.2,.45,H.t[1]-H.dz*4-H.pz*4.2,bg);/* a ball washer */
   H.plaque={x:px,z:pz};});
  /* the ponds: water you can swim in (WATERS), a stone edge, reeds; a fountain in the big one */
  for(const P of CCP){WATERS.push({x:P.x,z:P.z,rx:P.rx,rz:P.rz});const w=mesh(new THREE.CircleGeometry(1,48),waterM,P.x,.04,P.z,bg,false);w.rotation.x=-Math.PI/2;w.scale.set(P.rx,P.rz,1);
   const r=mesh(new THREE.RingGeometry(.98,1.06,48),stone,P.x,.036,P.z,bg,false);r.rotation.x=-Math.PI/2;r.scale.set(P.rx,P.rz,1);
   for(let k=0;k<14;k++){const a=rand(0,6.28),x=P.x+Math.cos(a)*P.rx*1.04,z=P.z+Math.sin(a)*P.rz*1.04;for(let q=0;q<4;q++)cyl(.02,.03,rand(.6,1.1),M(0x5a7a3a),x+rand(-.3,.3),.4,z+rand(-.3,.3),bg,4);}
   if(P.fountain){const j=cyl(.08,.4,3.2,new THREE.MeshStandardMaterial({color:0xe8f6ff,transparent:true,opacity:.5,roughness:.1}),P.x,1.6,P.z,dyn,8);CCX.jet2=j;}}
  /* the putting green by the clubhouse, four little flags */
  {const x=-90,z=590;ccFlat(new THREE.CircleGeometry(10.4,40),frM,x,.026,z,bg);ccFlat(new THREE.CircleGeometry(9,40),grM,x,.032,z,bg);for(const [a,b] of [[-4,-3],[3,-4],[5,3],[-3,5]]){ccFlat(new THREE.CircleGeometry(.11,14),cupM,x+a,.036,z+b,bg);cyl(.012,.012,.6,pole,x+a,.3,z+b,bg,4);box(.18,.12,.01,M(0xf2c230),x+a+.09,.55,z+b,bg,false);}}}
 /* ---- the pool: deck, water (POOLS: the goose swims), lane lines, loungers, a lifeguard chair nobody sits in ---- */
 {const x0=-163,x1=-137,z0=533,z1=547,cx=(x0+x1)/2,cz=(z0+z1)/2;const deck=new THREE.PlaneGeometry(46,38);scaleUV(deck,46/3,38/3);ccFlat(deck,new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0xeae4d6),roughness:.9}),cx,.03,cz-1,bg);
  box(x1-x0+1,.16,z1-z0+1,wh,cx,.08,cz,bg,false);const pw=mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),new THREE.MeshStandardMaterial({color:0x1a8ec0,roughness:.1,metalness:.1,transparent:true,opacity:.9}),cx,.17,cz,bg,false);pw.rotation.x=-Math.PI/2;
  for(let z=z0+2.33;z<z1-1;z+=2.33)box(x1-x0-1,.01,.08,M(0xf4f1ea),cx,.175,z,bg,false);
  POOLS.push({x0,x1,z0,z1,cx,cz,fx0:x0-3,fx1:x1+3,fz0:z0-3,fz1:z1+3});
  CCX.lounge=[];for(let i=0;i<7;i++){const x=x0+2+i*3.6,z=z0-4.4;box(.75,.25,1.9,wh,x,.3,z,bg);const b=box(.75,.08,.7,wh,x,.62,z-.85,bg);b.rotation.x=-.7;box(.7,.04,1.6,M([0x2f86c8,0xf2c230,0xd8402e][i%3]),x,.45,z+.1,bg,false);CCX.lounge.push({x,z});addCol(x-.4,x+.4,z-1,z+1,.5).noStand=true;}
  for(const x of [x0+5,x0+14,x0+23]){cyl(.05,.05,2.6,wh,x+1.8,1.3,z0-6.5,bg,6);cone(1.8,.7,M(0xf4f1ea),x+1.8,2.7,z0-6.5,bg,10);}
  {const x=x1+2.2,z=cz;for(const s of [-.4,.4])for(const q of [-.4,.4])cyl(.04,.04,2.4,wh,x+s,1.2,z+q,bg,6);box(.9,.08,.9,wh,x,2.4,z,bg);box(.9,.7,.06,wh,x,2.8,z+.42,bg);addCol(x-.5,x+.5,z-.5,z+.5,2.6).noStand=true;}
  const t=ctex(768,160,(c,w,h)=>{c.fillStyle='#f4f1ea';c.fillRect(0,0,w,h);c.fillStyle='#1f4a34';c.textAlign='center';c.font='900 52px Arial';c.fillText('NO RUNNING · NO DIVING · NO GEESE',w/2,70);c.font='italic 34px Georgia, serif';c.fillText('Lifeguard on duty: no. Members swim at their own risk.',w/2,128);},false);
  const sg=mesh(new THREE.PlaneGeometry(3.6,.75),new THREE.MeshStandardMaterial({map:t,roughness:.7,side:THREE.DoubleSide}),cx,1.6,z0-9.6,bg,false);for(const s of [-1.7,1.7])cyl(.04,.04,1.9,steel,cx+s,.95,z0-9.6,bg,6);
  /* a low white fence round the deck, open on the clubhouse side */
  for(const [a,b,z] of [[x0-9,x1+9,z1+9.5]])for(let x=a;x<b;x+=1.2)box(.06,.9,.06,wh,x,.45,z,bg,false);box(x1-x0+18,.06,.06,wh,cx,.85,z1+9.5,bg,false);}
 /* ---- tennis: two courts inside a green fence; a rally is always going on court one ---- */
 {const cs=[-213,-195],z=540;const fence=new THREE.MeshStandardMaterial({color:0x2f5a3a,transparent:true,opacity:.45,side:THREE.DoubleSide,roughness:.9});
  const surf=M(0x3a7a5a,{roughness:.9}),line=M(0xf4f1ea,{roughness:.8});const pad=new THREE.PlaneGeometry(40,38);ccFlat(pad,M(0x6a4a3a,{roughness:.95}),-204,.025,z,bg);
  for(const x of cs){ccFlat(new THREE.PlaneGeometry(11,24),surf,x,.03,z,bg);for(const [w,d,dx,dz] of [[11,.08,0,-12],[11,.08,0,12],[.08,24,-5.5,0],[.08,24,5.5,0],[.08,24,-4.1,0],[.08,24,4.1,0],[8.2,.08,0,-6.4],[8.2,.08,0,6.4],[.08,12.8,0,0]])box(w,.01,d,line,x+dx,.036,z+dz,bg,false);
   box(12,.9,.03,M(0x1a1a1a,{transparent:true,opacity:.55}),x,.5,z,bg,false);box(12,.06,.05,line,x,.95,z,bg,false);for(const s of [-6,6])cyl(.04,.04,1.05,steel,x+s,.52,z,bg,6);}
  for(const [w,d,x,zz,ry] of [[40,.05,-204,z-19,0],[40,.05,-204,z+19,0],[.05,38,-224,z,0],[.05,38,-184,z,0]]){const f=mesh(new THREE.PlaneGeometry(Math.max(w,d),3.6),fence,x,1.8,zz,bg,false);if(d>w)f.rotation.y=Math.PI/2;}
  for(let x=-224;x<=-184;x+=4)for(const zz of [z-19,z+19])cyl(.05,.05,3.7,steel,x,1.85,zz,bg,6);for(let zz=z-19;zz<=z+19;zz+=4)for(const x of [-224,-184])cyl(.05,.05,3.7,steel,x,1.85,zz,bg,6);
  addCol(-224.2,-183.8,z-19.2,z-18.8,3.6).noStand=true;addCol(-224.2,-209,z+18.8,z+19.2,3.6).noStand=true;addCol(-199,-183.8,z+18.8,z+19.2,3.6).noStand=true;addCol(-224.2,-223.8,z-19,z+19,3.6).noStand=true;addCol(-184.2,-183.8,z-19,z+19,3.6).noStand=true;
  const ball=sph(.07,M(0xd8f040,{roughness:.6}),cs[0],1,z,dyn,8,6);CCX.tennis={ball,x:cs[0],z,t:0,dir:1};}
 /* ---- the pro shop, the cart barn ---- */
 {const x0=18,x1=34,z0=574,z1=586;box(x1-x0,3.4,z1-z0,wh,(x0+x1)/2,1.7,(z0+z1)/2,bg);const r=cone(11,1.8,dkG,(x0+x1)/2,4.3,(z0+z1)/2,bg,4);r.rotation.y=Math.PI/4;r.scale.set(.75,1,.56);addCol(x0,x1,z0,z1,3.4);
  box(4,1.6,.06,M(0x9cc4d8,{roughness:.1,metalness:.3}),26,1.9,z0-.03,bg,false);const a=box(5,.06,1.4,M(0x1f5a3a),26,3,z0-.6,bg,false);a.rotation.x=-.3;box(4.4,.1,.6,wh,26,1.05,z0-.3,bg);
  const t=ctex(512,128,(c,w,h)=>{c.fillStyle='#1f4a34';c.fillRect(0,0,w,h);c.fillStyle='#e8d8a0';c.textAlign='center';c.font='700 64px Georgia, serif';c.fillText('PRO SHOP',w/2,86);},false);mesh(new THREE.PlaneGeometry(3,.75),new THREE.MeshStandardMaterial({map:t}),26,3.45,z0-.04,bg,false).rotation.y=Math.PI;
  /* cart barn: an open shed, carts out front */
  const bx0=40,bx1=72,bz0=580,bz1=596;box(bx1-bx0,.25,bz1-bz0,conc,(bx0+bx1)/2,.12,(bz0+bz1)/2,bg);for(let x=bx0;x<=bx1;x+=8)for(const z of [bz0,bz1])cyl(.15,.15,3.4,wh,x,1.7,z,bg,6);box(bx1-bx0+1,.3,bz1-bz0+1,wh,(bx0+bx1)/2,3.5,(bz0+bz1)/2,bg);
  box(bx1-bx0,2.6,.15,wh,(bx0+bx1)/2,1.4,bz1,bg);addCol(bx0,bx1,bz1-.2,bz1+.2,3);
  const t2=ctex(512,96,(c,w,h)=>{c.fillStyle='#f4f1ea';c.fillRect(0,0,w,h);c.fillStyle='#1f4a34';c.textAlign='center';c.font='900 52px Arial';c.fillText('CART BARN · RETURN CARTS HERE',w/2,66);},false);mesh(new THREE.PlaneGeometry(6,1.1),new THREE.MeshStandardMaterial({map:t2,side:THREE.DoubleSide}),(bx0+bx1)/2,3.2,bz0-.55,bg,false);}
 /* ---- the driving range: mats, yardage boards, the net ---- */
 {const R=CCRANGE;ccFlat(new THREE.PlaneGeometry(R.x1-R.x0-2,8),M(0x6a9a4a,{roughness:1}),(R.x0+R.x1)/2,.024,R.matZ-1,bg);CCX.mats=[];
  for(let x=R.x0+6;x<R.x1-3;x+=6.5){ccFlat(new THREE.PlaneGeometry(1.6,2.2),M(0x3a8a3a,{roughness:1}),x,.03,R.matZ,bg);box(.5,.35,.5,M(0x1a5a2a),x+1.4,.18,R.matZ-1,bg);CCX.mats.push({x,z:R.matZ});}
  for(const [d,tx] of [[50,'50'],[100,'100'],[150,'150'],[200,'200']]){const z=R.matZ+d,x=(R.x0+R.x1)/2;const t=ctex(256,128,(c,w,h)=>{c.fillStyle='#f4f1ea';c.fillRect(0,0,w,h);c.fillStyle='#d8402e';c.textAlign='center';c.font='900 96px Arial';c.fillText(tx,w/2,100);},false);
   const sg=mesh(new THREE.PlaneGeometry(3,1.5),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide}),x,1.6,z,bg,false);sg.rotation.y=Math.PI;for(const s of [-1.3,1.3])cyl(.05,.05,1.6,wh,x+s,.8,z,bg,6);ccFlat(new THREE.RingGeometry(5,5.6,32),M(0xf4f1ea),x+(d%100?-14:14),.03,z,bg);}
  const net=new THREE.MeshStandardMaterial({color:0x2a3a2a,transparent:true,opacity:.28,side:THREE.DoubleSide});for(let z=R.z0;z<=R.z1;z+=24)cyl(.12,.15,12,steel,R.x0-1,6,z,bg,6);
  const nm=mesh(new THREE.PlaneGeometry(R.z1-R.z0,11),net,R.x0-1,6,(R.z0+R.z1)/2,bg,false);nm.rotation.y=Math.PI/2;addCol(R.x0-1.3,R.x0-.7,R.z0+8,R.z1,12).noStand=true;
  const pk=new THREE.Group();pk.position.set(140,0,R.matZ+120);dyn.add(pk);box(1.4,.6,2.2,M(0xe8c040),0,.55,0,pk);for(const [x,z] of [[-.6,-.8],[.6,-.8],[-.6,.8],[.6,.8]])cyl(.06,.06,1.2,blk,x,1.3,z,pk,4);box(1.4,.06,2.2,blk,0,1.9,0,pk);box(2.6,.3,.6,steel,0,.2,1.5,pk);CCX.picker={g:pk,dir:1};}

 mergeStatic(bg);
});

/* ---------- the people: staff (bizOwner, T to talk) and members (scenery that talks back) ---------- */
const CC_LOOKS=[{skin:0xf0d2b8,shirt:0xf4c6d0,pants:0xd8c8a0,hair:0x8a6a4a,cap:0xf4f1ea},{skin:0xd8a882,shirt:0x9ac8e8,pants:0x2a3a5a,hair:0x2a2a2a,glasses:true},
 {skin:0xf2d6c0,shirt:0xf4f1ea,pants:0x1f4a34,hair:0xd8c090,pony:true,collar:true},{skin:0xb07850,shirt:0xb8e0b0,pants:0xe8e0c8,hair:0x1a1a1a,cap:0x1f4a34},
 {skin:0xf0d0b4,shirt:0xf2e070,pants:0x6a7a8a,hair:0xb8b8b8,belly:true},{skin:0xe8c4a4,shirt:0x2a4a7a,pants:0xf4f1ea,hair:0x6a3a2a,bun:true,sunglasses:true}];
function ccPerson(look,x,z,rot,pose,lines,y=0){const h=makeHuman(look);const W=new THREE.Group();W.position.set(x,y,z);W.rotation.y=rot;CCX.grp.add(W);W.add(h.g);
 if(pose==='sit'){try{animHumanBase(h,0,'sit',0,0);}catch(e){}h.g.position.set(0,.34,.1);}else if(pose==='lie'){h.g.rotation.x=-Math.PI/2;h.g.position.set(0,.62,.82);}
 const P={h,W,x,z,rot,pose,lines:lines||[],sayCD:0,bubbleT:0,pos:V(x,y,z),name:'A member',h2:pose==='stand'?1.9:1.3,voice:150};CCX.people.push(P);return P;}
withSeed('cc-people',()=>{
 const T=['“Is that a guest?”','“Somebody’s goose is on the terrace.”','“I’ll have what he’s having. No — the other he.”','“We had a goose problem in ’09. We had a committee about it.”','“Don’t make eye contact. It’s not a member.”','“The crab cakes are not what they were.”'];
 CCX.tables.forEach((t,i)=>{if(i===3)return;ccPerson(CC_LOOKS[i%6],t.x+Math.cos(i*1.7)*.95,t.z+Math.sin(i*1.7)*.95,-i*1.7-Math.PI/2,'sit',T,.45);});
 const Pl=['“Could you not.”','“This is the members’ end of the pool. Both ends are.”','“I can feel you looking at my towel.”'];
 for(const i of [1,3,5]){const L=CCX.lounge[i];ccPerson(CC_LOOKS[(i+2)%6],L.x,L.z,Math.PI,'lie',Pl);}
 for(const [x,z,r] of [[-94,586,.6],[-85,594,-2.4]]){const P=ccPerson(CC_LOOKS[(((x|0)%6)+6)%6],x,z,r,'stand',['“It breaks left. Everything here breaks left.”','“Shh. I’m reading the green.”','“Are you a caddie? You’d be a bad caddie.”']);P.putter=true;}
 /* golfers: three groups on the course, each with a club and a cart */
 const G=[[3,-1.4],[5,-1.4],[7,-1.4]];for(const [hi] of G){const H=CCH[hi],ry=Math.atan2(H.dx,H.dz);
  for(let k=0;k<2;k++){const x=H.t[0]-H.px*1.1+(k?-H.dx*3+H.px*4:0),z=H.t[1]-H.pz*1.1+(k?-H.dz*3+H.pz*4:0);
   const P=ccPerson(CC_LOOKS[(hi+k)%6],x,z,k?ry+Math.PI/2+1.2:ry+Math.PI/2,'stand',['“Fore! — oh. It’s a goose.”','“Do you mind? I’m addressing the ball.”','“That’s a two-stroke penalty for you. Existing.”','“My handicap is eleven. Yours is being a goose.”']);
   const club=new THREE.Group();club.position.set(0,1.05,.25);P.W.add(club);cyl(.012,.012,1.05,M(0x9aa2aa,{metalness:.7,roughness:.3}),0,-.52,0,club,5);box(.1,.05,.06,M(0x2a2a2a,{metalness:.6}),.03,-1.05,0,club,false);
   P.club=club;P.golfer=true;P.hole=hi;P.swT=k?99:rand(4,12);P.sw=0;CCX.golfers.push(P);}}
 /* tennis */
 const Tn=CCX.tennis;Tn.p=[ccPerson(CC_LOOKS[2],Tn.x,Tn.z-11,0,'stand',['“Out!”','“Let.”','“Do you mind? We’re at deuce.”']),ccPerson(CC_LOOKS[1],Tn.x,Tn.z+11,Math.PI,'stand',['“That was in.”','“Is that your goose?”'])];
 for(const P of Tn.p){const r=new THREE.Group();r.position.set(.35,1.05,.2);P.W.add(r);cyl(.015,.015,.4,blk0(),0,-.2,0,r,5);const hd=mesh(new THREE.TorusGeometry(.13,.015,6,14),M(0xd8402e),0,-.5,0,r,false);}
});
function blk0(){return M(0x1a1a1a,{roughness:.5});}
/* the staff */
const CC_DES=bizOwner('cc_desmond','Desmond','Desmond · Gatehouse, Westhaven Hills Country Club',{skin:0x8a5a3a,shirt:0x1f4a34,pants:0x2a2a2a,hair:0x1a1a1a,cap:0x1f4a34,tie:0xc8a44a},null,CC.gx+6.6,499.8,Math.PI);
CC_DES.menu=()=>{const S=ccS(),o=[];const mem=S.member,gst=S.guest===G.day;
 if(!mem){o.push(bizBuy('Apply for membership',400,'Desmond',()=>{S.member=1;persist();chaos(0,null);toast('<em>Member.</em>Desmond hands you a member’s pin. You have nowhere to put it. He pins it to you. It hurts a little.');}));
  if(!gst)o.push(['“I’m a guest of the Whitcombes.”',()=>{S.guest=G.day;persist();setTimeout(()=>showDlg('Desmond','He looks at his clipboard. Every name on it is Whitcombe. “…Go ahead.” The arm goes up for you today.',[]),60);}]);}
 o.push(['Ask about the club',()=>setTimeout(()=>showDlg('Desmond','Nine holes, a pool, two tennis courts, a range, and the Grill Room. Founded in 1994 by people who were not allowed into the East Haven club. They have not let anyone in since. Except you, if you pay.',[]),60)]);
 o.push(['Ask about East Haven',()=>setTimeout(()=>showDlg('Desmond','“The Haven Cup. They’ve won it every year. We don’t talk about it.” He talks about it for six minutes. There was a putt in 1996.',[]),60)]);
 return [o,mem?pick(['“Good afternoon, member.”','“Welcome back, sir. Madam. Goose.”']):gst?'“Enjoy your visit. Wipe your feet. You have feet, right?”':pick(['“Members and guests only.”','“Are you lost? You look lost. You look like a goose.”','“The arm only goes up for members. You can walk under it. Please don’t.”'])];};
const CC_CHIP=bizOwner('cc_chip','Chip','Chip · Head Professional, Westhaven Hills',{skin:0xe8b890,shirt:0xf2e070,pants:0x2a3a5a,hair:0xc8a060,cap:0xf4f1ea,sunglasses:true},null,26,572.2,Math.PI);
CC_CHIP.menu=()=>{const S=ccS(),o=[],mem=S.member;
 const fee=mem?0:40;if(fee)o.push(bizBuy('Play nine holes (guest greens fee)',fee,'Chip',()=>setTimeout(()=>ccgStart('round'),60)));else o.push(['Play nine holes (members play free)',()=>setTimeout(()=>ccgStart('round'),60)]);
 o.push(bizBuy('A bucket of range balls',4,'Chip',()=>setTimeout(()=>ccgStart('range'),60)));
 if((S.lessons||0)<3)o.push(bizBuy('A golf lesson',35,'Chip',()=>{S.lessons=(S.lessons||0)+1;persist();toast(`<em>Lesson ${S.lessons}.</em>${['Chip says to keep your head down. Your head is on a neck. He adjusts the advice.','Chip says “smooth is fast.” Your swing meter will move a little slower.','Chip says there’s nothing more he can teach you. He means it as a compliment. Probably.'][S.lessons-1]}`);}));
 o.push(bizBuy('A sleeve of golf balls',6,'Chip',()=>spawnFood('golfball','A sleeve of golf balls (one ball)')));
 o.push(bizBuy('A 7-iron',30,'Chip',()=>spawnFood('golfclub','A 7-iron')));
 o.push(['Ask for a tip',()=>setTimeout(()=>showDlg('Chip','“Turn to aim. Click to start the swing, click again at the sweet spot, the little white line. Too hard and it goes left. Or right. It goes somewhere.” He pauses. “You can drive a cart to your ball. Members do.”',[]),60)]);
 o.push(['Rob the pro shop register',()=>robStore('ccpro',CC_CHIP)]);
 return [o,pick(['“Tee times are whenever. Nobody plays. It’s a status thing.”','“Your stance is… you don’t have a stance.”','“Best round this year was a 34. Mine. I’m the pro.”'])];};
const CC_TOPHER=bizOwner('cc_topher','Topher','Topher · Valet',{skin:0xf0d0b0,shirt:0xf4f1ea,pants:0x1a1a1a,hair:0x6a4a2a,tie:0x1f4a34},null,-16.6,565.2,Math.PI);
CC_TOPHER.menu=()=>{const o=[];o.push(bizBuy('Valet your car (tip)',5,'Topher',()=>toast('<em>Valeted.</em>Topher gets in, adjusts the mirrors, gets out. “Parked.” It is exactly where it was.')));
 o.push(['Ask where the cars are',()=>setTimeout(()=>showDlg('Topher','“Members’ cars are in the lot. Don’t touch them. They’re worth more than me.” He means it literally. The man at the salvage yard in town would agree.',[]),60)]);
 return [o,pick(['“Keys? You don’t have keys. You don’t have hands.”','“Nice… car? Is it a car?”','“I’ve parked eleven Bentwoods today. That’s not a real brand, I just call them that.”'])];};
/* The Grill Room: bar, fireplace, leather chairs, the trophies they do have */
const CCGRILL=interior('ccgrill',{name:'The Grill Room',kind:'biz',hours:[7,23],door:{x:-30,z:573.3},out:{x:-30,z:571.6,h:Math.PI},
 hello:'Dark wood, green leather, a fireplace in a room that doesn’t need one. A portrait of the founder watches you. Lloyd is at the bar (T).'});
Object.assign(ROBPAY,{ccgrill:[60,180],ccpro:[30,90]});Object.assign(ROBNAME,{ccgrill:'the Grill Room',ccpro:'the Westhaven Hills pro shop'});
withSeed('cc-grill',()=>{const I=bizRoom(CCGRILL,18,12,0x2f4a3a,0x5a3a26),g=I.bg;const wood=M(0x4a2a18,{roughness:.6}),brass=M(0xc8a44a,{metalness:.7,roughness:.35});
 bizCounter(I,2,-3.8,8,0x4a2a18);box(8.2,.06,.08,brass,I.X(2),.2,I.Z(-3.4),g,false);
 box(8,2.4,.4,wood,I.X(2),1.6,I.Z(-5.75),g);for(let i=0;i<22;i++){const x=-1.6+i*.34,c=[0x6a3a1a,0x2a5a2a,0xc8a060,0x8a1a1a,0xe8e0c8][i%5];cyl(.05,.05,.32,M(c,{roughness:.2,metalness:.1}),I.X(x),1.98+(i%2)*.9-(i%2?.9:0),I.Z(-5.5),g,6);cyl(.05,.05,.3,M(c,{roughness:.2}),I.X(x+.1),1.08+1.2,I.Z(-5.5),g,6);}
 for(let i=0;i<5;i++){const x=-1+i*1.4;cyl(.2,.2,.06,M(0x2a4a2a),I.X(x),.78,I.Z(-2.9),g,10);cyl(.04,.04,.74,brass,I.X(x),.38,I.Z(-2.9),g,6);}
 box(.6,2.2,2.6,M(0x8a8070,{roughness:.95}),I.X(-8.7),1.1,I.Z(0),g);box(.2,.9,1.3,M(0x1a1410),I.X(-8.42),.6,I.Z(0),g,false);const fire=box(.1,.5,1,new THREE.MeshStandardMaterial({color:0xff9a3a,emissive:col(0xff6a1a),emissiveIntensity:1.4}),I.X(-8.36),.4,I.Z(0),g,false);fire.userData.mv=1;CCX.fire=fire;addCol(I.X(-9),I.X(-8.3),I.Z(-1.3),I.Z(1.3),2.2);
 furn(I,'armchair',-6.6,-1.6,Math.PI/2);furn(I,'armchair',-6.6,1.6,Math.PI/2);furn(I,'table',-5,0,0);furn(I,'sofa',-3,4.6,Math.PI);furn(I,'table',3.6,1.6,0);furn(I,'table',6.2,3.6,0);furn(I,'cases',8.2,-2,-Math.PI/2);
 const board=(text,lines,x,z,ry,w=2.4,h=1.6)=>{const t=ctex(512,Math.round(512*h/w),(c,W,H)=>{c.fillStyle='#3a2414';c.fillRect(0,0,W,H);c.strokeStyle='#c8a44a';c.lineWidth=10;c.strokeRect(10,10,W-20,H-20);c.fillStyle='#e8d090';c.textAlign='center';c.font='700 36px Georgia, serif';c.fillText(text,W/2,60);c.font='24px Georgia, serif';lines.forEach((l,i)=>c.fillText(l,W/2,104+i*30));},false);
  const m=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,roughness:.6}),I.X(x),1.9,I.Z(z),g,false);m.rotation.y=ry;return m;};
 board('CLUB CHAMPIONS',['1995 R. Whitcombe','1996 R. Whitcombe','1997–2019 R. Whitcombe','2020 (cancelled)','2021–2023 R. Whitcombe','2024 under review','2025 R. Whitcombe'],8.88,1.8,-Math.PI/2,2.2,2.2);
 board('THE HAVEN CUP',['Westhaven Hills vs. East Haven','Runners-up: 1994–2025','“Next year.”'],-2.5,-5.9,0,2.4,1.3);
 board('ARTICLE 9',['No geese.','(See also Article 9a: no geese.)'],5.2,5.92,Math.PI,1.6,.9);
 {const t=ctex(256,320,(c,W,H)=>{c.fillStyle='#2a1a10';c.fillRect(0,0,W,H);c.fillStyle='#6a5a4a';c.fillRect(20,20,W-40,H-40);c.fillStyle='#e8c4a4';c.beginPath();c.ellipse(W/2,130,46,58,0,0,7);c.fill();c.fillStyle='#2a3a2a';c.fillRect(70,190,116,110);c.fillStyle='#c8a44a';c.font='bold 16px Georgia, serif';c.textAlign='center';c.fillText('H. WHITCOMBE III, FOUNDER',W/2,H-30);},false);
  const m=mesh(new THREE.PlaneGeometry(1.4,1.75),new THREE.MeshStandardMaterial({map:t,roughness:.6}),I.X(-8.38),2.2,I.Z(0),g,false);m.rotation.y=Math.PI/2;}
 for(let i=0;i<5;i++){const x=6.9+i*.32;cyl(.08,.05,.22,brass,I.X(8.3),1.25+(i%2)*.0,I.Z(-3+i*.4),g,8);}
 mergeStatic(g);
 for(const [x,z,r,l] of [[-6.6,-1.6,Math.PI/2,0],[-6.6,1.6,Math.PI/2,4],[3.6,2.5,Math.PI,5]]){const P=ccPerson(CC_LOOKS[l],I.X(x),I.Z(z),r,'sit',['“Lloyd. Lloyd. There’s a goose.”','“Is it a member? Ask if it’s a member.”','“I was told there would be no geese. There’s an article.”'],.02);CCX.grp.remove(P.W);scene.add(P.W);P.inside=true;}});
const CC_LLOYD=bizOwner('cc_lloyd','Lloyd','Lloyd · The Grill Room',{skin:0xd8b090,shirt:0xf4f1ea,pants:0x1a1a1a,hair:0xd8d8d8,tie:0x1a1a1a},CCGRILL,2,-4.6,Math.PI);
CC_LLOYD.menu=()=>{const S=ccS(),mem=S.member||S.guest===G.day,k=mem?1:2,o=[];
 const item=(n,p,kind,nm)=>o.push(bizBuy(n+(mem?'':' (guest price)'),p*k,'Lloyd',()=>spawnFood(kind,nm)));
 item('Club soda with lime',3,'juice','Club soda with lime');item('A half & half (tea, lemonade)',4,'juice','A half & half');item('A club sandwich',11,'sandwich','A club sandwich (it’s a sandwich)');item('Shrimp cocktail',14,'soup','Shrimp cocktail (seven shrimp)');item('The wedge',12,'soup','The wedge (a quarter of a lettuce)');
 o.push(['“Put it on my tab.”',()=>toast('<em>No tab.</em>Lloyd checks. You don’t have a tab. You have a bill. It is also not here.')]);
 o.push(['Rob the register',()=>robStore('ccgrill',CC_LLOYD)]);
 return [o,mem?pick(['“The usual?” You have never been here. “The usual.”','“Member. Welcome.” He says it like a diagnosis.']):pick(['“Members and guests. You are… neither. Guest prices, then.”','“We had a goose in 2009. We had a committee.”'])];};
/* golf carts: six in the barn, one by each group out on the course. Club carts; taking one isn't theft */
withSeed('cc-carts',()=>{let n=0;const park=(x,z,hd)=>{const c=vehPark(makeGolfCart(),x,z,hd);c.pit=true;c.label='a club golf cart';VEH2['ccCart'+(n++)]=c;return c;};
 for(let i=0;i<6;i++)park(44+i*4.4,586,Math.PI);
 for(const P of CCX.golfers)if(P.swT<99){const H=CCH[P.hole];park(H.t[0]+H.px*7-H.dx*2,H.t[1]+H.pz*7-H.dz*2,Math.atan2(H.dx,H.dz));}});
/* the members' lot: luxury cars, worth more to the salvage yard in town than anything else in Westhaven */
withSeed('cc-cars',()=>{const T=[['sports',1300],['suv',950],['sedan',850],['limo',1500],['sports',1300],['sedan',850]],C=[0x111111,0xc8ccd2,0xf4f4f0,0x1f4a34,0x5a1a24,0x1a2a4a];
 for(const zr of [518,548])for(let i=0;i<21;i++){if(rand()<.45)continue;const x=12+1.7+i*3.4;const [ty,v]=pick(T);addParked(x,zr,zr<530?Math.PI:0,ty,pick(C),{label:'a member’s '+(ty==='suv'?'SUV':ty==='limo'?'town car':ty==='sports'?'sports car':'sedan'),lux:v});}});
LMICONS.push({x:-30,z:590,ic:'⛳',name:'Westhaven Hills Country Club'},{x:-150,z:540,ic:'🏊',name:'Club pool'},{x:-204,z:540,ic:'🎾',name:'Tennis'},{x:152,z:640,ic:'🏌️',name:'Driving range'},{x:-60,z:300,ic:'🛣️',name:'Club Road'});

/* ---------- golf (MG.on 'cc'): nine holes, or a bucket at the range ---------- */
{CCG.ball=sph(.06,M(0xf7f7f2,{roughness:.35}),0,-5,0,scene,10,8);const al=new THREE.Mesh(new THREE.BoxGeometry(.06,.02,1),new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:.85}));al.geometry.translate(0,0,.5);scene.add(al);al.visible=false;CCG.aim=al;
 const mk=new THREE.Mesh(new THREE.RingGeometry(.5,.8,20),new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:.7,side:THREE.DoubleSide}));mk.rotation.x=-Math.PI/2;mk.visible=false;scene.add(mk);CCG.mark=mk;}
function ccgPin(){if(CCG.mode==='range')return [CCG.mat.x,CCG.mat.z+200];return CCH[CCG.h].cup;}
function ccgClub(){const b=CCG.ball.position,[px,pz]=ccgPin(),d=Math.hypot(px-b.x,pz-b.z);CCG.dist=d;
 if(CCG.mode==='range'){CCG.vmax=47;CCG.club='Driver';return;}
 const H=CCH[CCG.h],gd=Math.hypot(b.x-H.g[0],b.z-H.g[1]);if(CCG.lie==='green'||((CCG.lie==='fringe'||CCG.lie==='fairway')&&gd<H.gr+4)){CCG.vmax=0;CCG.club='Putter';return;}
 const v=Math.sqrt(Math.max(4,d*(d<45?.5:d<90?.84:.86))/.0859);CCG.vmax=clamp(v,9,47);CCG.club=CCG.vmax>41?'Driver':CCG.vmax>34?'5-iron':CCG.vmax>26?'8-iron':CCG.vmax>16?'Wedge':'Chip';}
function ccgPlaceGoose(){const b=CCG.ball.position,[px,pz]=ccgPin(),h=Math.atan2(px-b.x,pz-b.z);goose.h=h;goose.pos.set(b.x-Math.sin(h)*.85,0,b.z-Math.cos(h)*.85);goose.speed=0;cam.yaw=0;}
function ccgReady(){CCG.lie=CCG.mode==='range'?'tee':ccLie(CCG.ball.position.x,CCG.ball.position.z);if(CCG.lie==='ob'||CCG.lie==='water')CCG.lie='rough';ccgClub();CCG.st='aim';CCG.cam=0;}
function ccgStart(mode){if(DRV.car)exitCar();MG.on='cc';CCG.mode=mode;CCG.card=[];CCG.h=0;CCG.pen=0;
 if(mode==='round'){toast('<em>Nine holes.</em>Chip drives you to the first tee in a cart. It takes eleven seconds. He talks the whole time. Turn to aim, '+relabel('<span class="kbd">Click</span>')+' to swing, '+relabel('<span class="kbd">Click</span>')+' at the white line. Par 33.');ccgTee();}
 else{CCG.balls=12;CCG.best=0;CCG.wind={a:rand(0,Math.PI*2),s:Math.round(rand(0,3))};CCG.mat=pick(CCX.mats);toast('<em>A bucket of balls.</em>Twelve. Turn to aim, '+relabel('<span class="kbd">Click</span>')+' to swing, '+relabel('<span class="kbd">Click</span>')+' at the white line. Hit the yellow cart for no reason.');ccgRangeBall();}}
function ccgTee(){const H=CCH[CCG.h];CCG.strokes=0;CCG.wind={a:rand(0,Math.PI*2),s:Math.round(rand(0,4))};CCG.ball.position.set(H.t[0]+H.dx*1.2,.06,H.t[1]+H.dz*1.2);CCG.v.set(0,0,0);ccgReady();CCG.lie='tee';ccgClub();ccgPlaceGoose();
 if(CCG.h>0)toast(`<em>Hole ${CCG.h+1} · ${H.n}.</em>Par ${H.par}. ${Math.round(H.len)} m. ${H.d}`);}
function ccgRangeBall(){const m=CCG.mat;CCG.ball.position.set(m.x,.06,m.z+.4);CCG.v.set(0,0,0);ccgReady();ccgPlaceGoose();}
function ccgEnd(msg){if(msg)toast(msg);MG.on=null;mgHUD(null);CCG.st='idle';CCG.ball.position.y=-5;CCG.aim.visible=false;CCG.mark.visible=false;CCG.cam=0;}
function ccgClick(){if(MG.on!=='cc')return false;const b=CCG.ball.position;
 if(CCG.st==='aim'){if(DRV.car)return true;if(Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)>1.8){toast('<em>Get closer to your ball.</em>');return true;}CCG.st='swing';CCG.pow=0;CCG.pdir=1;return true;}
 if(CCG.st==='swing'){const p=CCG.pow;let f=fwd();if(p>.9&&CCG.vmax>0){const e=(p-.9)*rand(-1,1)*2.4;const c=Math.cos(e),s=Math.sin(e);f={x:f.x*c+f.z*s,z:-f.x*s+f.z*c};}
  CCG.last={x:b.x,z:b.z};CCG.strokes++;goose.peckT=.3;CCG.from={x:b.x,z:b.z};
  if(CCG.vmax===0){const sp=.4+p*9.2;CCG.v.set(f.x*sp,0,f.z*sp);CCG.st='roll';sTone(b,520,440,.05,'triangle',.1);}
  else{const k=CCG.lie==='rough'?.84:CCG.lie==='sand'?.62:1,sp=CCG.vmax*Math.min(1,p/.87)*k,a=CCG.lie==='sand'?.75:.5;CCG.v.set(f.x*Math.cos(a)*sp,Math.sin(a)*sp,f.z*Math.cos(a)*sp);CCG.st='fly';
   sNoise(b,{len:.08,type:'highpass',f:2200,vol:.5});}
  return true;}
 return true;}
const CC_FRIC={green:1.15,fringe:2.4,fairway:2.8,tee:2.8,rough:6.5,sand:16};
function ccgPenalty(why){CCG.strokes++;if(why==='water')sSplash(CCG.ball.position);toast(why==='water'?'<em>Splash.</em>One-stroke penalty. You drop where you hit from. Reginald saw.':'<em>Out of bounds.</em>One-stroke penalty. The ball is someone else’s problem now.');
 CCG.ball.position.set(CCG.last.x,.06,CCG.last.z);CCG.v.set(0,0,0);CCG.st='walk';CCG.walkT=.9;ccgMax();}
function ccgMax(){if(CCG.mode!=='round')return;const H=CCH[CCG.h];if(CCG.strokes<H.par+5)return;CCG.strokes=H.par+5;CCG.card.push(CCG.strokes);CCG.st='sunk';CCG.nextT=2.2;CCG.ball.position.y=-5;toast('<em>You pick up.</em>Club rules: nobody takes more than '+(H.par+5)+' on a hole. The rule was written in 1996, for a Mr. Pellingham. It is now for you.');}
function ccgStopped(){const b=CCG.ball.position;
 if(CCG.mode==='range'){const d=Math.hypot(b.x-CCG.mat.x,b.z-CCG.mat.z);CCG.lastD=d;CCG.best=Math.max(CCG.best,d);CCG.balls--;
  toast(`<em>${Math.round(d)} m.</em>${d>200?'A member at the next mat lowers his sunglasses.':d>150?'Respectable. For anyone. For a goose, alarming.':d>80?'Fine. It went forward.':d>20?'It went. Mostly sideways.':'It fell off the tee. The ball, not you.'}`);
  if(CCG.balls<=0){const s=ccS();if(CCG.best>(s.range||0)){s.range=Math.round(CCG.best);persist();}setTimeout(()=>ccgEnd(`<em>Bucket empty.</em>Longest: ${Math.round(CCG.best)} m. Club record for a goose: ${ccS().range} m.`),900);CCG.st='rest';return;}
  CCG.st='rest';CCG.walkT=1;return;}
 const H=CCH[CCG.h],cd=Math.hypot(b.x-H.cup[0],b.z-H.cup[1]);
 if(ccLie(b.x,b.z)==='green'&&cd<1){CCG.strokes++;toast('<em>Gimme.</em>A member nearby says “that’s good.” It is not his call. You take it.');ccgSunk();return;}
 CCG.st='walk';CCG.walkT=1.1;ccgMax();}
function ccgSunk(){const H=CCH[CCG.h],s=CCG.strokes,d=s-H.par;CCG.card.push(s);CCG.st='sunk';CCG.nextT=1.8;CCG.ball.position.y=-5;sTone(goose.pos,800,1200,.2,'triangle',.1);
 toast(`<em>${s===1?'HOLE IN ONE.':d<=-2?'Eagle.':d===-1?'Birdie.':d===0?'Par.':d===1?'Bogey.':d===2?'Double bogey.':'Done.'}</em>${s} stroke${s>1?'s':''} on the ${CCG.h+1}${['st','nd','rd'][CCG.h]||'th'}.${s===1?' Somebody in the Grill Room drops a glass.':''}`);if(s===1)chaos(0,null);}
function ccgNext(){CCG.h++;if(CCG.h<CCH.length){ccgTee();return;}
 const tot=CCG.card.reduce((a,b)=>a+b,0),par=CCH.reduce((a,H)=>a+H.par,0),S=ccS();const first=!S.rounds;S.rounds=(S.rounds||0)+1;if(!S.best||tot<S.best)S.best=tot;persist();
 const rows=CCH.map((H,i)=>`${i+1}: ${CCG.card[i]} (par ${H.par})`).join(' · ');ccgEnd();
 const pay=tot<=par?50:tot<=par+9?15:0;if(pay)addCash(pay,'side bets on the terrace');
 showDlg('Westhaven Hills · Scorecard',`${rows}\n\nTotal ${tot}, par ${par} (${tot-par>=0?'+':''}${tot-par}). ${tot<par?'Under par. The Grill Room goes quiet. Somebody calls East Haven.':tot===par?'Even par. A member asks if you have a handicap. You are a goose; that is the handicap.':tot<=par+9?'Respectable. The members will say otherwise.':'The members saw. They will discuss it at the next committee meeting.'}${pay?` +$${pay} from side bets on the terrace.`:''} Best: ${S.best}.${first?' Your name goes up on a board. A small one. In the hallway.':''}`,[['Play again',()=>setTimeout(()=>ccgStart('round'),60)]]);}
function ccgUpdate(dt){
 for(const F of CCX.flags){F.m.rotation.y=Math.sin(G.t*2+F.ph)*.35;}
 if(MG.on!=='cc'){CCG.aim.visible=false;CCG.mark.visible=false;if(CCG.ball.position.y>-1&&CCG.st!=='idle')CCG.ball.position.y=-5;return;}
 if(INSIDE||G.prison){ccgEnd();return;}
 const b=CCG.ball.position,S=ccS();
 if(CCG.st==='swing'){const sp=1.15*Math.pow(.86,S.lessons||0);CCG.pow+=CCG.pdir*dt*sp;if(CCG.pow>1){CCG.pow=1;CCG.pdir=-1;}if(CCG.pow<0){CCG.pow=0;CCG.pdir=1;}}
 CCG.aim.visible=CCG.st==='aim'||CCG.st==='swing';if(CCG.aim.visible){CCG.aim.position.set(b.x,.07,b.z);CCG.aim.rotation.y=goose.h;CCG.aim.scale.z=CCG.vmax===0?(CCG.st==='swing'?1+CCG.pow*12:3):(CCG.st==='swing'?2+CCG.pow*14:5);}
 if(CCG.st==='fly'){const v=CCG.v;for(let s=0;s<6;s++){const h=dt/6;v.y-=9.8*h;v.multiplyScalar(1-.08*h);if(CCG.wind&&b.y>.5){v.x+=Math.sin(CCG.wind.a)*CCG.wind.s*h*.55;v.z+=Math.cos(CCG.wind.a)*CCG.wind.s*h*.55;}b.x+=v.x*h;b.y+=v.y*h;b.z+=v.z*h;
   if(b.y<=.06){const L=CCG.mode==='range'?'fairway':ccLie(b.x,b.z);if(L==='water'||L==='ob'){ccgPenalty(L);return;}b.y=.06;
    if(v.y<-2.5){v.y=-v.y*(L==='sand'?.04:L==='green'?.28:.33);const k=L==='sand'?.12:L==='rough'?.32:L==='green'?.55:.45;v.x*=k;v.z*=k;sTone(b,300,260,.03,'square',.03);}else{v.y=0;CCG.st='roll';break;}}}
  if(CCG.mode==='range'&&CCX.picker&&Math.hypot(b.x-CCX.picker.g.position.x,b.z-CCX.picker.g.position.z)<2&&b.y<2.2&&!CCG.hitPk){CCG.hitPk=1;sTone(b,900,700,.08,'square',.1);toast('<em>Clank.</em>You hit the ball picker. He didn’t flinch. He has been hit four thousand times.');}}
 else if(CCG.st==='roll'){const v=CCG.v;for(let s=0;s<4;s++){const h=dt/4;b.x+=v.x*h;b.z+=v.z*h;const L=CCG.mode==='range'?'fairway':ccLie(b.x,b.z);if(L==='water'||L==='ob'){ccgPenalty(L);return;}
   if(CCG.mode==='round'&&L==='green'){const H=CCH[CCG.h],cd=Math.hypot(b.x-H.cup[0],b.z-H.cup[1]);if(cd<.13&&Math.hypot(v.x,v.z)<2.6){ccgSunk();return;}}
   const sp=Math.hypot(v.x,v.z),nv=Math.max(0,sp-h*(CC_FRIC[L]||3));if(sp>0){v.x*=nv/sp;v.z*=nv/sp;}if(nv<.04){CCG.st='rest';ccgStopped();return;}}}
 else if(CCG.st==='walk'||CCG.st==='rest'){CCG.walkT-=dt;
  if(CCG.st==='rest'&&CCG.mode==='range'&&CCG.walkT<=0&&CCG.balls>0){CCG.hitPk=0;ccgRangeBall();}
  if(CCG.st==='walk'){if(DRV.car){if(Math.hypot(DRV.car.pos.x-b.x,DRV.car.pos.z-b.z)<4)CCG.walkT=Math.max(CCG.walkT,.01);}
   else if(Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)<2.2){ccgReady();}
   else if(CCG.walkT<=0&&!CCG.drove){const f=$('fade');if(f)f.style.opacity=1;CCG.walkT=99;setTimeout(()=>{ccgPlaceGoose();ccgReady();if(f)f.style.opacity=0;},280);}}}
 else if(CCG.st==='sunk'){CCG.nextT-=dt;if(CCG.nextT<=0){ccgNext();return;}}
 if(CCG.st==='aim'&&!DRV.car&&Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)>60){ccgEnd('<em>You walked off the course.</em>The scorecard blows into a pond.');return;}
 CCG.mark.visible=CCG.st==='walk'||CCG.st==='rest';if(CCG.mark.visible){CCG.mark.position.set(b.x,.08,b.z);CCG.mark.scale.setScalar(1+.15*Math.sin(G.t*6));}
 const far=Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)>7;CCG.cam=approach(CCG.cam,(CCG.st==='fly'||CCG.st==='roll')&&far?1:0,dt*(CCG.cam<.5?3:1.6));
 const pin=ccgPin(),dd=Math.hypot(pin[0]-b.x,pin[1]-b.z),tot=CCG.card.reduce((a,c)=>a+c,0);
 const W=CCG.wind||{a:0,s:0},wind=W.s?` · wind ${W.s} <span style="display:inline-block;transform:rotate(${Math.round((goose.h-W.a)*180/Math.PI)}deg)">↑</span>`:' · no wind';
 const meter=CCG.st==='swing'?`<div style="position:relative;height:10px;border-radius:5px;background:#333;margin-top:6px;overflow:hidden"><div style="height:10px;width:${Math.round(CCG.pow*100)}%;background:${CCG.pow>.9?'#e0484b':'#f2c230'}"></div><div style="position:absolute;left:87%;top:0;width:3px;height:10px;background:#fff"></div></div>`:'';
 if(CCG.mode==='range')mgHUD(`🏌️ RANGE · ${CCG.balls} balls left · last ${Math.round(CCG.lastD)} m · best ${Math.round(CCG.best)} m${wind}${meter}`);
 else{const H=CCH[CCG.h];mgHUD(`⛳ HOLE ${CCG.h+1}/9 · par ${H.par} · ${Math.round(dd)} m to the pin · stroke ${CCG.strokes+(CCG.st==='aim'||CCG.st==='swing'?1:0)} · ${CCG.club||''} · ${({tee:'tee',fairway:'fairway',rough:'rough',sand:'bunker',green:'green',fringe:'fringe'})[CCG.lie]||''} · total ${tot}${wind}${meter}`);}}
{const _u=mgUpdate;mgUpdate=function(dt){_u(dt);ccgUpdate(dt);};const _c=mgClick;mgClick=function(){if(MG.on==='cc')return ccgClick();return _c();};
 const _p=mgPrompt;mgPrompt=function(){if(MG.on==='cc'){if(CCG.st==='swing')return '<span class="kbd">Click</span> Hit! (at the white line)';if(CCG.st==='walk')return DRV.car?'Drive to your ball (the yellow ring)':'Walking to your ball…';if(CCG.st==='aim')return DRV.car?'Get out at your ball':`Turn to aim · <span class="kbd">Click</span> swing · ${CCG.club}`;return null;}return _p();};}
/* the ball cam: long shots are followed from behind and above */
{const _c=camUpdate,bc=V(),lk=V();camUpdate=function(dt){_c(dt);if(!(CCG.cam>0)||MG.on!=='cc')return;const b=CCG.ball.position,v=CCG.v,sp=Math.hypot(v.x,v.z)||1,dx=v.x/sp,dz=v.z/sp;
 bc.set(b.x-dx*9,Math.max(b.y+4,3.5),b.z-dz*9);const e=CCG.cam*CCG.cam*(3-2*CCG.cam);cam.pos.lerp(bc,e*Math.min(1,dt*6));camera.position.copy(cam.pos);lk.copy(goose.pos).lerp(b,e);camera.lookAt(lk);};}

/* ---------- the club, every frame it's near ---------- */
DET.tick.push(dt=>{const gp=DRV.car?DRV.car.pos:goose.pos,near=!INSIDE&&!G.prison&&gp.z>420&&Math.abs(gp.x)<500;
 if(CCX.grp.visible!==near)CCX.grp.visible=near;
 const night=isNight();for(const m of CCX.win)m.emissiveIntensity=night?.9:0;
 /* the gate arm: up for members, guests and anyone leaving; down for everyone else in a car */
 {const S=ccS(),c=DRV.car,ok=S.member||S.guest===G.day;let up=false;
  if(c){const dx=c.pos.x-(CC.gx),dz=c.pos.z-503;if(Math.abs(dx)<8&&dz>-16&&dz<14){if(dz>0||ok||CCX.armBroke===G.day)up=true;
    else if(dz>-3.2&&dz<0&&c.sp>0){const v=Math.abs(c.sp);if(v>7&&CCX.armBroke!==G.day){CCX.armBroke=G.day;CCX.arm.visible=false;chaos(2,'Drove through the country club gate arm',c.pos);sTone(c.pos,300,120,.3,'square',.15);toast('<em>Snap.</em>The gate arm is now two gate arms. Desmond writes something down.');}
     else if(CCX.armBroke!==G.day){c.pos.z=503-3.2;c.sp=0;c.v=0;if(G.t>(CCX.armT||0)){CCX.armT=G.t+6;sayText(CC_DES,pick(['“Members and guests only.”','“Sir. Madam. Goose. The arm is down.”','“Are you a member? You are not a member.”']),true);}}}}}
  if(CCX.armBroke!==G.day&&!CCX.arm.visible)CCX.arm.visible=true;CCX.armA=approach(CCX.armA,up?1.35:0,dt*1.6);CCX.arm.rotation.z=-CCX.armA;}
 if(!near)return;
 const t=G.t;if(CCX.jet)CCX.jet.scale.y=1+.08*Math.sin(t*9);if(CCX.jet2)CCX.jet2.scale.y=1+.1*Math.sin(t*7);for(const l of CCX.lamps)l.material.emissiveIntensity=night?1.6:.2;
 /* members: idle, and turn to look at the goose when it's close */
 for(const P of CCX.people){if(P.inside)continue;const d=Math.hypot(goose.pos.x-P.x,goose.pos.z-P.z);P.sayCD=Math.max(0,P.sayCD-dt);
  if(P.pose==='stand'&&!P.golfer&&d<40)animHumanBase(P.h,dt,'idle',0,t);
  if(d<4.5&&!DRV.car&&P.lines.length&&P.sayCD<=0&&rand()<dt*.6){P.pos.set(P.x,P.pose==='stand'?0:.45,P.z);sayText(P,pick(P.lines));P.sayCD=9;}}
 /* golfers swing every so often; a ball goes down the fairway */
 for(const P of CCX.golfers){if(P.swT>=99)continue;P.swT-=dt;if(P.swT<=0&&P.sw<=0){P.sw=1.6;P.shank=0;}
  if(P.sw>0){P.sw-=dt;const k=1.6-P.sw;P.club.rotation.z=k<.9?-2.3*Math.sin(k/.9*Math.PI/2):-2.3+4.6*Math.min(1,(k-.9)/.2);
   if(k>=1.1&&!P.hit){P.hit=1;const H=CCH[P.hole];sNoise(P.pos,{len:.06,type:'highpass',f:2400,vol:.3});const b=sph(.07,M(0xf7f7f2),P.x+H.dx*.6,.1,P.z+H.dz*.6,CCX.grp,8,6);
    let dx=H.dx,dz=H.dz;if(P.shank){const a=(rand()<.5?1:-1)*1.1;dx=H.dx*Math.cos(a)+H.dz*Math.sin(a);dz=-H.dx*Math.sin(a)+H.dz*Math.cos(a);}
    CCX.fly=CCX.fly||[];CCX.fly.push({m:b,x:b.position.x,z:b.position.z,dx,dz,d:P.shank?rand(25,45):rand(90,150),t:0,T:3.2});}
   if(P.sw<=0){P.hit=0;P.club.rotation.z=0;P.swT=rand(9,18);}}}
 if(CCX.fly)for(let i=CCX.fly.length-1;i>=0;i--){const F=CCX.fly[i];F.t+=dt;const u=Math.min(1,F.t/F.T);F.m.position.set(F.x+F.dx*F.d*u,.1+Math.sin(u*Math.PI)*F.d*.22,F.z+F.dz*F.d*u);if(F.t>F.T+20){CCX.grp.remove(F.m);CCX.fly.splice(i,1);}}
 /* tennis: the rally, unless a goose is in the way */
 {const T=CCX.tennis;if(T&&T.p){if((T.stop||0)>0)T.stop-=dt;else{T.t+=dt/1.25;if(T.t>=1){T.t=0;T.dir*=-1;T.x0=T.x1||T.x;T.x1=T.x+rand(-3.6,3.6);sTone(T.ball.position,420,380,.03,'square',.04);}
   const a=T.dir>0?T.p[0]:T.p[1],c=T.dir>0?T.p[1]:T.p[0],u=T.t,x0=T.x0||T.x,x1=T.x1||T.x;const bx=x0+(x1-x0)*u,bz=a.z+(c.z-a.z)*u;T.ball.position.set(bx,1+Math.sin(u*Math.PI)*2.1,bz);
   for(const P of T.p){const tx=P===c?x1:P.W.position.x;P.W.position.x=approach(P.W.position.x,tx,dt*4);animHumanBase(P.h,dt,Math.abs(P.W.position.x-tx)>.1?'walk':'idle',Math.abs(P.W.position.x-tx)>.1?3:0,t);}
   if(!DRV.car&&Math.hypot(goose.pos.x-bx,goose.pos.z-bz)<1.1&&T.ball.position.y<1.9){T.stop=4;if(!SAVE.det.ccTennis){SAVE.det.ccTennis=1;persist();toast('<em>Fifteen–goose.</em>The ball hits you. Both players agree it was out. You were out.');}sayText(T.p[0],'“Let.”',true);}}}}
 /* the ball picker on the range */
 if(CCX.picker){const P=CCX.picker,g=P.g;g.position.x+=P.dir*dt*2.2;if(g.position.x>182||g.position.x<124){P.dir*=-1;g.rotation.y=P.dir>0?Math.PI/2:-Math.PI/2;}else g.rotation.y=P.dir>0?Math.PI/2:-Math.PI/2;}
 /* Reginald, the club swan */
 {const R=CCX.swan;if(R){const P=CCP[1],d=Math.hypot(goose.pos.x-R.pos.x,goose.pos.z-R.pos.z);
  if(d<9&&!DRV.car){const a=Math.atan2(goose.pos.x-R.pos.x,goose.pos.z-R.pos.z);R.pos.x+=Math.sin(a)*dt*1.4;R.pos.z+=Math.cos(a)*dt*1.4;R.g.rotation.y=a;
   if(R.sayCD<=0){sayText(R,pick(['HSSSSSSS.','HSSS. (Member.)','HHHSSSS!']),true);R.sayCD=6;sNoise(R.pos,{len:.6,type:'bandpass',f:1800,vol:.25});}
   if(d<1.3){goose.pos.x+=Math.sin(a)*dt*4;goose.pos.z+=Math.cos(a)*dt*4;if(!SAVE.det.ccSwan){SAVE.det.ccSwan=1;persist();toast('<em>Reginald.</em>The club swan. He has been a member since 2003. You have not. He would like you to leave his pond, his lawn, and possibly the county.');}}}
  else{R.a+=dt*.12;const tx=P.x+Math.cos(R.a)*P.rx*.6,tz=P.z+Math.sin(R.a)*P.rz*.6;const a=Math.atan2(tx-R.pos.x,tz-R.pos.z);R.pos.x+=Math.sin(a)*dt*.8;R.pos.z+=Math.cos(a)*dt*.8;R.g.rotation.y=a;}
  if(!inPond(R.pos.x,R.pos.z,.95)){const a=Math.atan2(P.x-R.pos.x,P.z-R.pos.z);R.pos.x+=Math.sin(a)*dt*2;R.pos.z+=Math.cos(a)*dt*2;}
  R.sayCD=Math.max(0,R.sayCD-dt);R.g.position.set(R.pos.x,-.05+Math.sin(t*1.3)*.02,R.pos.z);}}
});
withSeed('cc-swan',()=>{const P=CCP[1];const m=critter(specVary(SPEC.swan,'swan'));m.g.scale.setScalar(1.1);CCX.grp.add(m.g);CCX.swan={g:m.g,pos:V(P.x+4,0,P.z),a:0,sayCD:0,bubbleT:0,name:'Reginald',h2:1.1,voice:300};});
/* honking at the club */
DET.honk.push(()=>{const gp=goose.pos;if(!(gp.z>480&&Math.abs(gp.x)<300))return;
 for(const P of CCX.golfers){if(P.swT>=99)continue;const d=Math.hypot(P.x-gp.x,P.z-gp.z);if(d>14)continue;
  if(P.sw>.5&&!P.hit){P.shank=1;sayText(P,pick(['“FORE— no. NO.”','“Did you just— in my backswing?”','“That’s in the pond. That is IN the pond.”']),true);chaos(1,'Honked in a member’s backswing',P.pos);if(!SAVE.det.ccShank){SAVE.det.ccShank=1;persist();toast('<em>Shanked.</em>You honked mid-backswing. The ball went sideways into the trees. He is looking at you like you owe him a ball. You do.');}}
  else if(G.t>CCX.honkCD){CCX.honkCD=G.t+20;sayText(P,pick(['“Some of us are trying to play golf.”','“Quiet on the tee, please.” You are not on the tee. You are a goose.']),true);}}
 const T=CCX.tennis;if(T&&Math.hypot(T.x-gp.x,T.z-gp.z)<22){T.stop=3.5;sayText(T.p[1],pick(['“…Let.”','“Do you MIND.”']),true);}
 for(const P of CCX.people){if(P.golfer||P.inside)continue;const d=Math.hypot(P.x-gp.x,P.z-gp.z);if(d<7&&G.t>CCX.honkCD){CCX.honkCD=G.t+12;P.pos.set(P.x,.45,P.z);sayText(P,pick(['“Good LORD.”','“Lloyd! LLOYD!”','“There’s an article about this. Article nine.”']),true);chaos(1,'Honked at the country club',P.pos);break;}}
 if(CCX.swan&&Math.hypot(CCX.swan.pos.x-gp.x,CCX.swan.pos.z-gp.z)<16){CCX.swan.sayCD=0;sayText(CCX.swan,'HSSSSSSSSSSSS.',true);toast('<em>Reginald hisses back.</em>It is, honestly, a better honk than yours.');}});

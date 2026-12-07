/* ---------- Stor-Mor Self Storage (dev report 12-07): the fenced lot south of the Shady Acres lane, where the knoll was
   (claimed with occupy() in 02 so the trees skip it). Three rows of six units, doors facing north. Peck a padlock four
   times and the door rolls up. What is inside is a roll of the dice: cash, things to carry off, or just information.
   It is a crime (chaos, so witnesses matter). Opened units are locked again the next morning, with new stuff. ---------- */
const SSU=[];const SSUL={x0:156.5,x1:178,z0:-108.6,z1:-82.4,day:-1};
{const g=new THREE.Group(),gs=new THREE.Group();scene.add(g);scene.add(gs);
 const dtex=ctex(64,128,(c,w,h)=>{c.fillStyle='#d9692b';c.fillRect(0,0,w,h);for(let y=0;y<h;y+=8){c.fillStyle='rgba(0,0,0,.24)';c.fillRect(0,y,w,2);c.fillStyle='rgba(255,255,255,.14)';c.fillRect(0,y+3,w,1);}});
 const wallM=M(0xcfcac0,{map:TX.concrete,roughness:.95}),roofM=M(0x8f969c,{metalness:.4,roughness:.6}),trimM=M(0x6a6f74,{metalness:.4,roughness:.5}),lockM=M(0xb8b8b0,{metalness:.8,roughness:.3}),
  darkM=M(0x16171a,{roughness:1}),cardM=M(0xb08a5a,{roughness:.95}),postM=M(0x8a8f94,{metalness:.5,roughness:.5}),meshM=new THREE.MeshStandardMaterial({color:col(0x9aa0a6),metalness:.4,roughness:.6,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false});
 strip(SSUL.x0,SSUL.x1,SSUL.z0,SSUL.z1,.012,new THREE.MeshStandardMaterial({map:TX.concrete,roughness:1,color:col(0x9a9890)}),6);
 /* the rows: back wall at zb, 3.5 m deep, doors on the north face */
 [-92,-100,-108].forEach((zb,ri)=>{const zf=zb+3.5,x0=158,x1=177,h=2.8,row=String.fromCharCode(65+ri);
  box(x1-x0,h,3.5,wallM,(x0+x1)/2,h/2,zb+1.75,gs);box(x1-x0+.4,.14,4.1,roofM,(x0+x1)/2,h+.07,zb+1.75,gs);
  addCol(x0,x1,zb,zf,h+.2);BLDR.push([x0,x1,zb,zf,0xcfcac0]);
  for(let i=0;i<6;i++){const cx=x0+1.58+i*3.17,id=row+(i+1);
   box(.12,2.4,.08,trimM,cx-1.26,1.2,zf+.04,gs);box(.12,2.4,.08,trimM,cx+1.26,1.2,zf+.04,gs);box(2.64,.14,.08,trimM,cx,2.35,zf+.04,gs);
   mesh(new THREE.PlaneGeometry(.4,.2),new THREE.MeshStandardMaterial({map:signTex(id,'#f4f1ea','#222',128,64,'900 44px Inter, Arial')}),cx,2.58,zf+.05,gs,false);
   const door=mesh(new THREE.PlaneGeometry(2.4,2.2),new THREE.MeshStandardMaterial({map:dtex,roughness:.6,metalness:.3}),cx,1.1,zf+.03,g,false);
   const inner=mesh(new THREE.PlaneGeometry(2.4,2.2),darkM,cx,1.1,zf+.015,g,false);inner.visible=false;
   const lock=box(.09,.12,.05,lockM,cx,.16,zf+.06,g,false);
   const stuff=[];for(let k=0;k<3;k++){const s=.4+Math.random()*.35,b=box(s,s*.8,s,cardM,cx+(k-1)*.75+rand(-.1,.1),s*.4+(k===1&&Math.random()<.5?s*.8:0),zf+.25,g,false);b.rotation.y=rand(-.3,.3);b.visible=false;stuff.push(b);}
   SSU.push({id,x:cx,z:zf,door,inner,lock,stuff,hits:0,open:false,k:0});}});
 /* chain-link fence with a gate gap on the lane, posts every 2.5 m */
 const fence=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/2.5));for(let i=0;i<=n;i++)cyl(.04,.04,2,postM,lerp(x0,x1,i/n),1,lerp(z0,z1,i/n),gs,6);
  const p=mesh(new THREE.PlaneGeometry(L,1.9),meshM,(x0+x1)/2,.98,(z0+z1)/2,gs,false);p.rotation.y=-Math.atan2(z1-z0,x1-x0);box(L,.05,.05,postM,(x0+x1)/2,1.97,(z0+z1)/2,gs,false).rotation.y=p.rotation.y;
  addCol(Math.min(x0,x1)-.06,Math.max(x0,x1)+.06,Math.min(z0,z1)-.06,Math.max(z0,z1)+.06,2);};
 const L=SSUL;fence(L.x0,L.z1,164.5,L.z1);fence(169.5,L.z1,L.x1,L.z1);fence(L.x0,L.z0,L.x1,L.z0);fence(L.x0,L.z0,L.x0,L.z1);fence(L.x1,L.z0,L.x1,L.z1);
 /* the gate sign, over the gap */
 for(const x of [164.4,169.6])box(.16,3.4,.16,postM,x,1.7,L.z1,gs);
 mesh(new THREE.PlaneGeometry(5.2,.86),new THREE.MeshStandardMaterial({map:signTex('STOR-MOR SELF STORAGE','#1d3b5a','#f2c230',1024,170,'900 80px Impact, Arial'),side:THREE.DoubleSide}),167,3.05,L.z1,gs,false);
 mesh(new THREE.PlaneGeometry(3.6,.34),new THREE.MeshStandardMaterial({map:signTex('YOUR STUFF. LATER.','#f4f1ea','#1d3b5a',1024,100,'900 64px Impact, Arial'),side:THREE.DoubleSide}),167,2.45,L.z1,gs,false);
 mergeStatic(gs);}
/* what is behind the door: [what you see, objects to drop [kind,name], cash range, weight] */
const SSUBOX=[
 ['Forty-one identical lamps. None of them work. All of them are labeled KEEP.'],
 ['A rowing machine with a sweater on it.'],
 ['Christmas decorations. All of them. Every Christmas.'],
 ['Boxes labeled MISC. Inside each one, smaller boxes labeled MISC.',[['package','A box labeled MISC']]],
 ['A canoe. No paddle. A note taped to the canoe: “I KNOW.”'],
 ['A shoebox of cash labeled TAXES?',null,[40,140]],
 ['Someone’s entire 1987.',[['tv','A TV from 1987'],['skateboard','A skateboard from 1987']]],
 ['A single chair, facing the door. You do not stay long.',[['lawnchair','The chair']]],
 ['Tools. A lot of tools, very organized, never used.',[['toolbox','A toolbox, never opened'],['wrench','A wrench, never used']]],
 ['Oil paintings of the same dog. The dog is wearing a different hat in each one.',[['painting','A portrait of a dog in a hat']]],
 ['Trophies. Second place, second place, second place, participant.',[['trophy','A second-place trophy']]],
 ['Garden gnomes, facing the wall. Two of them are holding hands.',[['gnome','A garden gnome']]],
 ['Exercise equipment, still in the boxes. Several years of boxes.',[['dumbbell','A dumbbell, still shiny']]],
 ['A safe. Open. Inside, a smaller safe, also open. Inside that, cash.',null,[80,220],.4],
 ['Jewelry, in a tackle box.',[['jewelry','Jewelry from a tackle box']],null,.6],
 ['A pallet of toasters. Nobody needs this many toasters. Somebody did.',[['toaster','A spare toaster']]],
 ['A lawn chair and a mini fridge. Someone has been living here. Someone is not here now.',[['lawnchair','A lived-in lawn chair']]],
 ['Rubber ducks. Thousands. They look at you.',[['rubberduck','A rubber duck']]],
 ['A laptop and a business plan for a restaurant called GOOSE. You take it personally.',[['laptop','A laptop with a business plan on it']]],
 ['A gold bar in a sock.',[['goldbar','A gold bar (sock included)']],null,.15],
 ['Nothing. Swept. A receipt on the floor says the rent is paid through 2031.'],
];
function ssuPose(u){u.door.scale.y=Math.max(.04,1-u.k);u.door.position.y=2.2-1.1*u.door.scale.y;u.inner.visible=u.k>.02;for(const s of u.stuff)s.visible=u.k>.5;u.lock.visible=!u.open;}
/* new day, new locks: units opened on an earlier day close again */
function ssuSync(){if(SSUL.day===G.day)return;SSUL.day=G.day;const O=SAVE.ssu&&SAVE.ssu.day===G.day?SAVE.ssu.open:[];for(const u of SSU){u.open=O.includes(u.id);u.hits=0;u.k=u.open?1:0;if(!u.open)u.seen=null;ssuPose(u);}}
function ssuNear(){if(INSIDE||DRV.car||G.prison)return null;const p=goose.pos;if(p.x<SSUL.x0||p.x>SSUL.x1||p.z<SSUL.z0||p.z>SSUL.z1)return null;
 let b=null,bd=1.6;for(const u of SSU){const d=Math.hypot(p.x-u.x,p.z-(u.z+.6));if(d<bd){bd=d;b=u;}}return b;}
function ssuPrompt(){ssuSync();const u=ssuNear();if(!u)return null;return u.open?`Unit ${u.id}. ${u.seen?esc(u.seen):'Open.'}`:`<span class="kbd">Click</span> Peck the padlock on unit ${u.id}`+(u.hits?` (${u.hits}/4)`:'');}
function ssuPeck(){const u=ssuNear();if(!u)return false;ssuSync();if(u.open){toast(`<em>Unit ${u.id}</em>${esc(u.seen||'Already open.')}`);return true;}
 goose.peckT=.3;u.hits++;const at=V(u.x,.2,u.z+.3);sTone(at,1900,1500,.05,'square',.16);sNoise(at,{len:.07,f:4200,vol:.22});
 if(u.hits<4){if(u.hits===1&&!SAVE.ssuAll)toast('<em>Padlock</em>It’s a good padlock. You are a determined goose.');return true;}
 u.open=true;if(!SAVE.ssu||SAVE.ssu.day!==G.day)SAVE.ssu={day:G.day,open:[]};SAVE.ssu.open.push(u.id);SAVE.ssuAll=(SAVE.ssuAll||0)+1;persist();
 sNoise(V(u.x,1.2,u.z+.3),{len:.9,type:'bandpass',f:700,q:.9,vol:.32});
 const t0=performance.now(),roll=()=>{u.k=Math.min(1,(performance.now()-t0)/700);ssuPose(u);if(u.k<1)requestAnimationFrame(roll);};roll();
 chaos(14,'Broke into storage unit '+u.id,goose.pos);ssuLoot(u);return true;}
function ssuLoot(u){let tot=0;for(const b of SSUBOX)tot+=b[3]||1;let r=Math.random()*tot,B=SSUBOX[0];for(const b of SSUBOX){r-=b[3]||1;if(r<=0){B=b;break;}}
 u.seen=B[0];setTimeout(()=>{toast(`<em>Unit ${u.id}</em>${esc(B[0])}`);
  if(B[2])addCash(Math.round(rand(B[2][0],B[2][1])),'Storage unit '+u.id);
  if(B[1])B[1].forEach(([kind,name],i)=>{try{const o=addObj(kind,name,u.x+(i-(B[1].length-1)/2)*.8,0,u.z+.9,'none');o.rest=false;}catch(e){}});},750);}

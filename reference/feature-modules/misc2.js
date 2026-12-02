/* ---------- road graph for emergency vehicles ---------- */
const NAV=(()=>{const nodes=[],adj=[];const find=(x,z)=>{for(let i=0;i<nodes.length;i++){if(Math.abs(nodes[i].x-x)<2.6&&Math.abs(nodes[i].z-z)<2.6)return i;}nodes.push({x,z});adj.push([]);return nodes.length-1;};
 const link=(a,b)=>{if(a===b)return;if(!adj[a].includes(b))adj[a].push(b);if(!adj[b].includes(a))adj[b].push(a);};
 const line=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.max(1,Math.round(L/4));let prev=find(x0,z0);for(let i=1;i<=n;i++){const k=find(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n);link(prev,k);prev=k;}};
 line(-RX,-RZ,RX,-RZ);line(RX,-RZ,RX,RZ);line(RX,RZ,-RX,RZ);line(-RX,RZ,-RX,-RZ);
 for(const s of RSEG){if(s[0]==='h')line(s[2],s[1],s[3],s[1]);else line(s[1],s[2],s[1],s[3]);}
 // stitch crossings that did not land on a shared sample
 for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){if(Math.hypot(nodes[i].x-nodes[j].x,nodes[i].z-nodes[j].z)<4.2&&!adj[i].includes(j)&&onRoad((nodes[i].x+nodes[j].x)/2,(nodes[i].z+nodes[j].z)/2))link(i,j);}
 const N=nodes.length,cache=new Map();
 function near(x,z){let b=0,bd=1e9;for(let i=0;i<N;i++){const d=(nodes[i].x-x)**2+(nodes[i].z-z)**2;if(d<bd){bd=d;b=i;}}return b;}
 function distFrom(t){const c=cache.get(t);if(c&&G.t-c.t<2)return c.d;const d=new Float32Array(N).fill(1e9),done=new Uint8Array(N);d[t]=0;
  for(let it=0;it<N;it++){let u=-1,ud=1e9;for(let i=0;i<N;i++)if(!done[i]&&d[i]<ud){ud=d[i];u=i;}if(u<0)break;done[u]=1;for(const v of adj[u]){const w=ud+Math.hypot(nodes[u].x-nodes[v].x,nodes[u].z-nodes[v].z);if(w<d[v])d[v]=w;}}
  if(cache.size>12)cache.clear();cache.set(t,{d,t:G.t});return d;}
 return {nodes,adj,near,distFrom};})();
/* ---------- cows ---------- */
function cowsUpdate(dt){for(const c of COWS){if(dist(c.pos,camera.position)>140&&c.flee<=0)continue;c.t-=dt;let sp=0;const gd=dist(c.pos,goose.pos);
 if(gd<4.5&&!DRV.car){c.flee=2.5;if(G.t>(c.mooCD||0)){c.mooCD=G.t+4;sTone(c.pos,140,95,.9,'sawtooth',.12);c.sayCD=0;sayText(c,pick(['MOOO.','Moo?!','*disapproving moo*']),true);chaos(2,'Spooked a cow',c.pos);}}
 if(DRV.car&&dist(c.pos,DRV.car.pos)<7)c.flee=2;
 if(c.flee>0){c.flee-=dt;const a=Math.atan2(c.pos.x-goose.pos.x,c.pos.z-goose.pos.z);c.rot+=clamp(angD(c.rot,a),-4*dt,4*dt);sp=3.2;}
 else{if(!c.tgt||c.t<=0){c.tgt={x:rand(-138,-72),z:rand(84,110)};c.t=rand(6,14);}if(Math.hypot(c.tgt.x-c.pos.x,c.tgt.z-c.pos.z)>1.2&&c.t<10){c.rot+=clamp(angD(c.rot,Math.atan2(c.tgt.x-c.pos.x,c.tgt.z-c.pos.z)),-1.5*dt,1.5*dt);sp=.8;}}
 c.pos.x+=Math.sin(c.rot)*sp*dt;c.pos.z+=Math.cos(c.rot)*sp*dt;c.pos.x=clamp(c.pos.x,-140.5,-69.5);c.pos.z=clamp(c.pos.z,81.5,112.5);collide(c.pos,.6,0);
 c.g.position.set(c.pos.x,0,c.pos.z);c.g.rotation.y=c.rot;c.hd.rotation.x=sp<.1?.5+Math.sin(G.t*2+c.t)*.1:0;const sw=Math.sin(G.t*sp*3.2)*.45*Math.min(1,sp);c.legs.forEach((l,i)=>l.rotation.x=(i===0||i===3?sw:-sw));}}
/* ---------- distance culling (keeps far props out of the draw list) ---------- */
let cullT=0;function farCull(dt){cullT-=dt;if(cullT>0)return;cullT=.4;const cp=camera.position;const set=(g,far)=>{if(g._far===far)return;g._far=far;g.traverse(o=>o.layers.set(far?1:0));};
 for(const c of PARKED)if(c!==DRV.car)set(c.g,Math.hypot(c.pos.x-cp.x,c.pos.z-cp.z)>150);for(const c of cars)set(c.g,Math.hypot(c.pos.x-cp.x,c.pos.z-cp.z)>170);
 for(const n of NPCS)set(n.h.g,Math.hypot(n.pos.x-cp.x,n.pos.z-cp.z)>110);for(const c of COWS)set(c.g,Math.hypot(c.pos.x-cp.x,c.pos.z-cp.z)>130);
 for(const h of HOUSES)if(!h.merged)set(h.g,Math.hypot(h.x-cp.x,h.z-cp.z)>190);}

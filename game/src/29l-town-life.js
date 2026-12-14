/* ---------- the living town, stage 1: residents with homes, jobs and a day ----------
   Forty ordinary Westhaven residents (the sidewalk crowd from 29i plus twenty more). Each one has a house, a household,
   a job and a plan for the day, regenerated every morning from a seed (so Tuesday is the same Tuesday on every load):
   work, lunch, errands, an evening out, home. They walk the sidewalks between places (TWN path: the NAV road graph,
   offset onto the sidewalk) and disappear through doors. Inside a business they're the patrons you see (29k).
   Anyone the goose can't see just gets where they're going; nobody walks to the mall in real time unwatched. */
const TWN=[],TWNP={};
const TWN_FIRST=['Trudy','Phil','Marisol','Ken','Raj','Bev','Hector','Lorna','Stu','Ingrid','Marv','Paula','Cliff','Yolanda','Gord','Bettina','Luis','Fran','Norm','Agnes','Dot','Vern','Shirley','Rudy','Connie','Walt','Imelda','Barry','June','Otto','Pam','Dwight','Gloria','Sid','Rhonda','Mo','Edna','Clyde','Tamsin','Hal','Nadia','Boyd'];
const TWN_KID=['Kayden','Ollie','Bea','Jojo','Tess','Milo','Pip','Zara','Arlo','Wren'];
const TWN_LAST=['Bellweather','Okafor','Pruitt','Haskins','Delgado','Ferraro','Lindqvist','Mbeki','Sorensen','Tamura','Kowalczyk','Abernathy','Nguyen','Rasmussen','Pembrook','Castellano','Whitlock','Dunmore','Halvorsen','Ozturk','Bristow','Achebe','Fairweather','Mulroney','Szabo','Quintero','Ashby','Vance','Oyelaran'];
const TWN_STREET={'-41.5':'Pond Lane','41.5':'Pond Lane','-39.5':'Maple Street','-106.5':'Hollow Road','-12.5':'Birch Row','12.5':'Birch Row','39.5':'Cedar Lane','-136.0':'Lakeview Drive','-164.0':'Lakeview Drive','-188.5':'Heron Court','-211.5':'Heron Court','168.5':'Larkspur Avenue','191.5':'Larkspur Avenue','228.5':'Thistle Lane','251.5':'Thistle Lane','116.5':'Pasture Lane','139.5':'Pasture Lane'};
const TWN_JOB={bakery:'bakes at',donut:'works the counter at',pharmacy:'counts pills at',laundry:'folds at',salon:'cuts hair at',pawn:'appraises at',threads:'folds sweaters at',bank:'is a teller at',realty:'sells houses at',cityhall:'files things at',mall:'works at',comm:'runs bingo at',office:'does something with spreadsheets at',market:'stocks shelves at',hardware:'works at',tavern:'pours at',casino:'deals cards at'};
const TWN_JOBS=['bakery','donut','pharmacy','laundry','salon','pawn','threads','bank','realty','cityhall','mall','comm','office','office','office','market','market','hardware','tavern','casino'];
const TWN_EAT=['bakery','donut','tavern','market'],TWN_SHOP=['pharmacy','laundry','salon','pawn','threads','bank','mall','market','hardware','cityhall','donut'],TWN_OUT=['tavern','casino','comedy','comm','tavern'];
const TWN_STROLL={pond:[[-30.5,-20.5,6],[0,-20.5,10],[30.5,-20.5,4],[30.5,20.5,6],[0,20.5,12],[-30.5,20.5,4]],ring:[[40.5,-30.5,0],[40.5,30.5,5],[-40.5,30.5,0],[-40.5,-30.5,5]],
 play:[[2.5,-9,6],[5,-6,5],[-1,-7,6],[3,-12,4]],west:[[-140,-31,4],[-100,-31,8],[-62,-31,2],[-100,-31,6]],east:[[44,-30.3,3],[60,-30.3,6],[86,-30.3,4],[60,-30.3,5]]};
/* places: every enterable business, plus three doors that just swallow people (the office, the market, the hardware store) */
{for(const I of INTL){if(!I.door||!/biz|shop|club/.test(I.kind)||I.id==='gala')continue;const dx=I.out.x-I.door.x,dz=I.out.z-I.door.z,l=Math.hypot(dx,dz)||1;
  TWNP[I.id]={id:I.id,name:I.name,I,door:{x:I.door.x,z:I.door.z},out:{x:I.out.x,z:I.out.z},front:{x:I.out.x+dx/l*1.6,z:I.out.z+dz/l*1.6},hours:I.hours};}
 TWNP.office={id:'office',name:'the office building',door:{x:155.6,z:37},out:{x:154.4,z:37},front:{x:154.4,z:39}};
 TWNP.market={id:'market',name:'Westhaven Market',door:{x:19,z:44},out:{x:19,z:42},front:{x:19,z:40.6}};
 TWNP.hardware={id:'hardware',name:'Kowalski Hardware',door:{x:165.5,z:83},out:{x:162,z:83},front:{x:160,z:83}};}
function twnOpenAt(id,h){const P=TWNP[id];if(!P||!P.hours)return !!P;const [a,b]=P.hours;h=((h%24)+24)%24;return a<b?h>=a&&h<b-.25:h>=a||h<b-.25;}
/* sidewalk routes: the road graph, corners only, pushed 4.6 m off the centre line onto the sidewalk */
const TWND=new Map();
function twnDist(t){let d=TWND.get(t);if(d)return d;const N=NAV.nodes.length;d=new Float32Array(N).fill(1e9);const done=new Uint8Array(N);d[t]=0;
 for(let it=0;it<N;it++){let u=-1,ud=1e9;for(let i=0;i<N;i++)if(!done[i]&&d[i]<ud){ud=d[i];u=i;}if(u<0)break;done[u]=1;for(const v of NAV.adj[u]){const w=ud+Math.hypot(NAV.nodes[u].x-NAV.nodes[v].x,NAV.nodes[u].z-NAV.nodes[v].z);if(w<d[v])d[v]=w;}}
 TWND.set(t,d);return d;}
function twnPath(ax,az,bx,bz){const N=NAV.nodes,s=NAV.near(ax,az),t=NAV.near(bx,bz);if(s===t||Math.hypot(ax-bx,az-bz)<14)return [];const d=twnDist(t);const L=[s];let c=s;
 for(let k=0;k<800&&c!==t;k++){let b=-1,bd=d[c];for(const v of NAV.adj[c])if(d[v]<bd){bd=d[v];b=v;}if(b<0)break;L.push(b);c=b;}
 const P=[];for(let i=0;i<L.length;i++){const p=N[L[i]];if(i>0&&i<L.length-1){const a=N[L[i-1]],q=N[L[i+1]];if(Math.abs((p.x-a.x)*(q.z-p.z)-(p.z-a.z)*(q.x-p.x))<.5)continue;}P.push(p);}
 const sx=Math.sign(ax-N[s].x)||1,sz=Math.sign(az-N[s].z)||1;return P.map(p=>[p.x+sx*4.6,p.z+sz*4.6,0]);}
/* the residents */
{withSeed('westhaven-residents',()=>{
 const homes=HOUSES.map((h,i)=>{const D2=Math.abs((h.bin&&h.bin.z!==undefined?h.bin.z:h.z+h.face*9.4)-h.z)-5.4;const st=TWN_STREET[(h.lz??h.z).toFixed(1)]||'Old Mill Road';return {i,x:h.x,z:h.z,face:h.face,door:{x:h.x,z:h.z+h.face*(D2+.9)},front:{x:h.x,z:h.z+h.face*(D2+5)},street:st,last:TWN_LAST[i%TWN_LAST.length]};});
 const byStreet={};for(const h of homes){(byStreet[h.street]=byStreet[h.street]||[]).push(h);}for(const k in byStreet)byStreet[k].sort((a,b)=>a.x-b.x).forEach((h,j)=>h.no=10+j*2+(h.face>0?1:0));
 const people=[...CROWD];
 for(let i=0;i<32;i++){const kid=Math.random()<.18;const L=patLook(kid);if(kid)L.scale=.6+Math.random()*.06;L.mood=pick(['grump','neutral','neutral','smile']);
  const n=addNPC('rz'+i,'Resident',kid?'kid':'neighbor',L,[[0,0,0]],{speed:kid?rand(1.1,1.5):rand(1.05,1.4),run:kid?3.2:rand(3.2,4),tol:rand(4,7),h2:kid?1.2:1.85,
   vkey:kid?'grunt_kid':pick(['grunt_f','grunt_m']),vidx:Math.floor(Math.random()*5),vrate:rand(.85,1.15),voice:kid?330:rand(110,235)});n.lines={};n.extra=true;people.push(n);}
 let fi=0,ki=0;
 people.forEach((n,i)=>{const kid=n.role==='kid'||(n.h2||1.85)<1.5;const home=homes[Math.floor(i*homes.length/people.length)%homes.length];/* (12-12) spread across the whole town, Southgate and Heron Court included */
  const arch=kid?'kid':i%10===3?'owl':i%10===6||i%10===8?'retiree':'worker';
  const first=kid?TWN_KID[ki++%TWN_KID.length]:TWN_FIRST[fi++%TWN_FIRST.length];
  n.name=first;n.sched=null;n.res=true;n.speed=Math.max(n.speed,1.15);
  const job=arch==='worker'?TWN_JOBS[(i*7+3)%TWN_JOBS.length]:arch==='owl'?pick(['tavern','casino']):null;
  TWN.push({n,i,kid,arch,first,full:first+' '+home.last,home,job,at:null,dest:null,blk:null,plan:null,planDay:-1});});
});}
function twnPlan(r){if(r.planDay===G.day)return r.plan;r.planDay=G.day;const wk=dow()===0||dow()===6;
 r.plan=withSeed('twn'+r.i+':'+G.day,()=>{const R=Math.random,p=(list,h)=>{const L=list.filter(id=>twnOpenAt(id,h));return L.length?pick(L):null;};
  if(r.kid)return wk?[[0,'home'],[9.5+R(),'stroll','play'],[12,'eat',p(TWN_EAT,12.2)],[13+R(),'stroll',pick(['play','pond'])],[17.5+R(),'home']]
   :[[0,'home'],[7.3+R()*.4,'go','school'],[15,'stroll','play'],[17.4+R(),'home']];
  if(r.arch==='retiree'){const P=[[0,'home'],[8+R(),'stroll',pick(['pond','ring'])],[10+R(),'go',p(TWN_SHOP,10.5)],[12+R()*.5,'go',p(TWN_EAT,12.3)],[13.6,'go',R()<.6?'comm':p(TWN_SHOP,14)],[16,'stroll','pond'],[17.6+R()*.4,'home']];if(R()<.35)P.push([19+R(),'go',p(TWN_OUT,19.5)],[21.4,'home']);return P;}
  if(r.arch==='owl')return [[0,'go',r.job],[2.3+R()*.4,'home'],[13+R(),'go',p(TWN_EAT,13.5)],[14.2,'go',p(TWN_SHOP,14.5)],[15.8,'stroll',pick(['ring','east'])],[16.8+R()*.4,'go',r.job]];
  if(wk)return [[0,'home'],[9.5+R(),'stroll',pick(['pond','ring','west','east'])],[11.3+R()*.5,'go',p(TWN_SHOP,11.5)],[12.8,'go',p(TWN_EAT,13)],[14.3,'stroll',pick(['pond','ring'])],[16.5,'go',p(TWN_SHOP,17)],[19+R(),'go',p(TWN_OUT,19.5)],[22.3+R(),'home']];
  const s=7+R()*1.3,sh=R()<.55,P=[[0,'home'],[s,'go',r.job],[11.8+R()*.6,'go',p(TWN_EAT,12.3)],[13.1+R()*.3,'go',r.job],[17+R()*.5,sh?'go':'stroll',sh?p(TWN_SHOP,17.3):pick(['pond','ring','east'])]];
  if(R()<.5)P.push([18.4+R(),'go',p(TWN_OUT,19)],[21.6+R()*1.2,'home']);else P.push([18.6+R(),'home']);return P;});
 return r.plan;}
function twnBlock(r){const P=twnPlan(r),t=G.time;let b=P[0],k=0;for(let i=0;i<P.length;i++)if(t>=P[i][0]){b=P[i];k=i;}return {key:G.day+':'+k,kind:b[1],place:b[2]};}
// where a block sends someone: a door (in) or a sidewalk loop
function twnTarget(r,b){if(b.kind==='home')return {in:true,id:'home',door:r.home.door,front:r.home.front};
 if(b.kind==='stroll'){const L=TWN_STROLL[b.place]||TWN_STROLL.pond;return {loop:L.map(p=>[p[0]+rand(-.5,.5),p[1]+rand(-.5,.5),p[2]?p[2]+rand(0,4):0])};}
 const P=TWNP[b.place];if(!P||!twnOpenAt(P.id,G.time))return {in:true,id:'home',door:r.home.door,front:r.home.front};return {in:true,id:P.id,door:P.door,front:P.front,P};}
function twnAt(r){return r.at==='home'?{door:r.home.door,out:r.home.front,front:r.home.front}:TWNP[r.at];}
const twnSeen=(x,z)=>!G.prison&&!INSIDE&&Math.hypot(goose.pos.x-x,goose.pos.z-z)<80;
function twnArrive(r,T){const n=r.n;n.pos.set(T.door.x,0,T.door.z);setInside(n,true);r.at=T.id;r.dest=null;if(T.P&&T.P.I&&typeof patResArrive==='function')patResArrive(T.P.I,r);}
/* start the next block: step out of wherever they are, then walk (or, unwatched, just be there) */
function twnGo(r,b,force){const n=r.n,T=twnTarget(r,b);r.blk=b.key;r.wrapped=false;
 if(r.at&&r.at===T.id&&T.in)return;// already there (lunch at work, etc.)
 if(r.at&&!force){const P=TWNP[r.at];if(P&&P.I&&PTRN.cur===P.I&&typeof patResLeave==='function'){patResLeave(P.I,r);return;}}// they walk to the door first
 if(r.at){const A=twnAt(r);n.pos.set(A.out.x,0,A.out.z);setInside(n,false);r.at=null;}
 if(n.insideHome)setInside(n,false);
 r.dest=T;const sx=n.pos.x,sz=n.pos.z;
 if(T.in){if(!twnSeen(sx,sz)&&!twnSeen(T.front.x,T.front.z)){twnArrive(r,T);return;}
  n.route=[...twnPath(sx,sz,T.front.x,T.front.z),[T.front.x,T.front.z,0],[T.door.x,T.door.z,0,0,'in']];}
 else{const L=T.loop;if(!twnSeen(sx,sz)&&!twnSeen(L[0][0],L[0][1])){n.pos.set(L[0][0],0,L[0][1]);n.route=L;n.ri=1%L.length;n.waitT=0;r.loop0=0;n.h.g.position.copy(n.pos);return;}
  const pre=twnPath(sx,sz,L[0][0],L[0][1]);n.route=[...pre,...L];r.loop0=pre.length;}
 n.ri=0;n.waitT=0;if(n.state!=='hurt'&&n.state!=='slip'&&!n.rag)n.state='route';}
function twnInit(){for(const r of TWN){const b=twnBlock(r),T=twnTarget(r,b);r.blk=b.key;const n=r.n;
  if(T.in){n.pos.set(T.door.x,0,T.door.z);setInside(n,true);r.at=T.id;r.dest=null;}
  else{const L=T.loop,k=Math.floor(Math.random()*L.length);n.route=L;n.ri=(k+1)%L.length;n.waitT=0;r.loop0=0;r.at=null;r.dest=T;if(n.insideHome)setInside(n,false);n.pos.set(L[k][0],0,L[k][1]);n.h.g.position.copy(n.pos);}}}
withSeed('twn-init',twnInit);
const TWNS={t:0};
DET.tick.push(dt=>{if(G.prison)return;TWNS.t-=dt;if(TWNS.t>0)return;TWNS.t=.4;
 for(const r of TWN){const n=r.n,b=twnBlock(r);
  // a business closing on someone sends them home
  if(r.at&&r.at!=='home'&&!twnOpenAt(r.at,G.time)&&b.kind!=='home'){twnGo(r,{key:r.blk,kind:'home'});continue;}
  if(b.key!==r.blk){twnGo(r,b);continue;}
  const T=r.dest;if(!T||r.at)continue;
  if(T.in){if(n.insideHome){twnArrive(r,T);continue;}// they walked through the door
   if(n.state==='route'&&!twnSeen(n.pos.x,n.pos.z)&&!twnSeen(T.front.x,T.front.z))twnArrive(r,T);}// out of sight: they get there
  else if(T.loop&&r.loop0>0){if(n.ri>=r.loop0)r.wrapped=true;else if(r.wrapped)n.ri=r.loop0;}}});// the walk there is not part of the loop
/* who is that? stand next to anyone and the prompt line tells you */
function twnWhat(r){const H=r.home,addr=`lives at ${H.no} ${H.street}`;if(r.kid)return `goes to Westhaven Elementary · ${addr}`;if(r.arch==='retiree')return `retired. Very. · ${addr}`;
 const P=TWNP[r.job];if(r.arch==='owl')return `${TWN_JOB[r.job]||'works at'} ${P?P.name:'somewhere'}, nights · ${addr}`;return `${TWN_JOB[r.job]||'works at'} ${P?P.name:'somewhere'} · ${addr}`;}
function twnPrompt(){if(G.prison)return null;let best=null,bd=2.4;
 if(INSIDE){for(const p of (PTRN.cur&&PTRN.cur.crowd)||[]){if(!p.res)continue;const d=Math.hypot(p.pos.x-goose.pos.x,p.pos.z-goose.pos.z);if(d<bd){bd=d;best=p.res;}}}
 else for(const r of TWN){const n=r.n;if(n.active===false)continue;const d=Math.hypot(n.pos.x-goose.pos.x,n.pos.z-goose.pos.z);if(d<bd){bd=d;best=r;}}
 return best?`<b>${esc(best.full)}</b> · ${esc(twnWhat(best)+twnOpinion(best))}`:null;}

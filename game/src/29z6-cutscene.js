/* =====================================================================
   CUTSCENES · hidden-camera set pieces, written and filmed in the Story Tree.
   A cutscene (window.HONK_CUTS, from game/cutscenes.js) is a cast on marks, a list of beats (lines, pauses,
   walks, animations, honks, someone noticing the camera) and one or more camera spots. Each spot has a
   take: the camera as a person held it (handheld drift, snap zooms that overshoot, late pans), recorded at
   30 fps, or, with no take, an automatic operator who follows whoever is talking. An edit list cuts between
   spots. While it plays the world holds still, the HUD goes, anyone else near the set steps out of it.
   The camera operator can be part of the scene (op.seen): then the cast can stare into the lens, put a
   hand over it, shove it, chase him off or knock it over, and he shows up in the other spots' shots.
   Filming: the Story Tree loads this game in a frame (?film) and drives window.HONK_CUT.
   Format (shared with tools/story-tree/cutscene.js):
   {id,name,loc:{x,z,name},hour,r,cast:[{key,name,x,z,rot}],beats:[{id,k,who,text,dur,anim,to:{x,z},run,style,mood,at,kind,with}],
    op:{seen,shake,react},spots:[{id,name,x,y,z,yaw,pitch,fov}],takes:{spot:[{id,frames:[x,y,z,yaw,pitch,roll,fov,focus,…]}]},
    keep:{spot:takeId},edit:[{t,spot}],post:{…},trigger:{type,r,x,z,text,q,need:[{q,s}]},once,anims:{id:{rig,len,keys}}}
   cast keys: 'goose', an NPC id, 'a:<species>' (a stand-in animal), 'w:<wild id>' (a named animal).
   ===================================================================== */
const CSN={on:false,film:/[?&]film\b/.test(location.search),cut:null,tl:null,t:0,play:false,spd:1,mode:'play',acts:{},ops:{},auto:{},rec:null,live:null,
 mouse:{x:0,y:0,in:false},keys:{},fx:{hand:0},save:null,end:null,cb:null,seen:{}};
const CS_FPS=30,CS_F=8,CS_D=Math.PI/180;
const csWords=s=>String(s||'').trim().split(/\s+/).filter(Boolean).length;
function csLineDur(b){return b.dur>0?+b.dur:Math.max(1.5,csWords(b.text)*.32+.9);}
/* studio animations carried in the cutscene: person keys become clips the people code already plays */
function csClipLen(c){return c&&c.length?c[c.length-1][0]:0;}
function csAnim(id){const A=CSN.cut&&CSN.cut.anims&&CSN.cut.anims[id];return A||null;}
function csPersonClip(name){if(HCLIPS[name])return HCLIPS[name];const A=csAnim(name);if(!A||!A.keys)return null;
 if(!A._c)A._c=A.keys.map(k=>[k.t,(k.p&&k.p.b)||{},(k.p&&k.p.lift)||0]);return A._c;}
// a studio pose at time t: per-joint degrees, lift, fwd (linear between keys, smoothstep eased)
function csPoseAt(A,t){const K=A.keys||[];if(!K.length)return {b:{},lift:0,fwd:0};if(A.loop&&A.len>0)t=((t%A.len)+A.len)%A.len;
 let i=0;while(i<K.length-1&&K[i+1].t<=t)i++;const a=K[i],b=K[Math.min(i+1,K.length-1)];let u=b.t>a.t?clamp((t-a.t)/(b.t-a.t),0,1):0;if((a.ease||'smooth')==='smooth')u=u*u*(3-2*u);else if(a.ease==='snap')u=u<1?0:1;
 const pa=a.p||{},pb=b.p||{},o={b:{},lift:lerp(pa.lift||0,pb.lift||0,u),fwd:lerp(pa.fwd||0,pb.fwd||0,u)};const ids=new Set([...Object.keys(pa.b||{}),...Object.keys(pb.b||{})]);
 for(const id of ids){const x=(pa.b||{})[id]||[0,0,0],y=(pb.b||{})[id]||[0,0,0];o.b[id]=[lerp(x[0],y[0],u),lerp(x[1],y[1],u),lerp(x[2],y[2],u)];}return o;}

/* ---------- the timeline: beats in order (a beat "with" the last starts when it does), or, when every beat
   has its own start time t (the Story Tree's lanes), at those times ---------- */
function csSpotAt(t){const C=CSN.cut,E=(C.edit||[]).slice().sort((a,b)=>a.t-b.t);let s=(C.spots[0]||{}).id;for(const e of E)if(e.t<=t+1e-6)s=e.spot;return C.spots.find(x=>x.id===s)||C.spots[0];}
function csCompile(C){const T={beats:[],paths:{},len:0};const pos={};
 for(const c of C.cast||[])pos[c.key]={x:+c.x||0,z:+c.z||0,rot:(+c.rot||0)*CS_D};
 for(const k in pos)T.paths[k]=[{t0:0,t1:0,x0:pos[k].x,z0:pos[k].z,x1:pos[k].x,z1:pos[k].z,face:pos[k].rot}];
 let cur=0,last=0;const B=C.beats||[],lanes=B.length&&B.every(b=>b.t!=null);
 for(const b of lanes?B.slice().sort((a,b)=>a.t-b.t):B){const st=lanes?Math.max(0,+b.t):b.with?last:cur;let d=.5;const P=pos[b.who];
  if(b.k==='line')d=csLineDur(b);else if(b.k==='pause')d=b.dur>0?+b.dur:1;else if(b.k==='honk')d=b.dur>0?+b.dur:.7;else if(b.k==='face')d=b.dur>0?+b.dur:.5;else if(b.k==='mark')d=.01;
  else if(b.k==='anim'){const c=csPersonClip(b.anim),A=csAnim(b.anim);d=b.dur>0?+b.dur:c?csClipLen(c):A?A.len||1.5:1.5;}
  else if(b.k==='walk'&&P&&b.to){const D=Math.hypot(b.to.x-P.x,b.to.z-P.z);let v=b.run?3.4:(b.who==='goose'?1.6:1.35);d=Math.max(.4,D/v);if(b.dur>0){d=+b.dur;v=D/d;}
   const f=D>.05?Math.atan2(b.to.x-P.x,b.to.z-P.z):P.rot;T.paths[b.who].push({t0:st,t1:st+d,x0:P.x,z0:P.z,x1:b.to.x,z1:b.to.z,face:f,v,lin:!!b.lin});P.x=b.to.x;P.z=b.to.z;P.rot=f;}
  else if(b.k==='bother'&&P){const S=csSpotOf(b,st);const kind=b.kind||'stare';
   if(kind!=='stare'&&S){const near=kind==='hand'?.75:kind==='shove'?.85:kind==='knock'?.8:kind==='chase'?1.1:1.4;const dx=S.x-P.x,dz=S.z-P.z,D=Math.hypot(dx,dz)||1;
    const tx=S.x-dx/D*near,tz=S.z-dz/D*near,walk=Math.max(0,D-near),v=kind==='chase'?3.6:1.5,wd=walk/v,f=Math.atan2(dx,dz);
    T.paths[b.who].push({t0:st,t1:st+wd,x0:P.x,z0:P.z,x1:tx,z1:tz,face:f,v});P.x=tx;P.z=tz;P.rot=f;b._contact=st+wd;
    d=wd+(b.dur>0?+b.dur:kind==='chase'?3:kind==='knock'?2.5:1.8);
    if(kind==='chase'){const cx=S.x+dx/D*8,cz=S.z+dz/D*8;T.paths[b.who].push({t0:st+wd,t1:st+d,x0:tx,z0:tz,x1:cx,z1:cz,face:f,v:3.6});P.x=cx;P.z=cz;}}
   else{b._contact=st;d=b.dur>0?+b.dur:2.5;if(S){const f=Math.atan2(S.x-P.x,S.z-P.z);T.paths[b.who].push({t0:st,t1:st+.4,x0:P.x,z0:P.z,x1:P.x,z1:P.z,face:f,v:0});P.rot=f;}}
   b._spot=S&&S.id;}
  if(b.k==='face'&&P){let f=P.rot;if(b.at==='camera'){const S=csSpotOf(b,st);if(S)f=Math.atan2(S.x-P.x,S.z-P.z);}else if(pos[b.at])f=Math.atan2(pos[b.at].x-P.x,pos[b.at].z-P.z);
   T.paths[b.who].push({t0:st,t1:st+d,x0:P.x,z0:P.z,x1:P.x,z1:P.z,face:f,v:0});P.rot=f;}
  T.beats.push({b,t0:st,t1:st+d});last=st;cur=Math.max(cur,st+d);}
 T.len=Math.max(cur+.6,1);return T;}
function csSpotOf(b,t){const C=CSN.cut;if(b.spot){const s=C.spots.find(x=>x.id===b.spot);if(s)return s;}return C.spots.length?csSpotAt(t):csAutoSpot();}
function csAutoSpot(){const C=CSN.cut;if(C._auto)return C._auto;let x=0,z=0,n=0;for(const c of C.cast||[]){x+=+c.x||0;z+=+c.z||0;n++;}if(!n&&C.loc){x=C.loc.x;z=C.loc.z;n=1;}x/=n||1;z/=n||1;
 const sx=x+5,sz=z+5;return C._auto={id:'_auto',name:'Hidden camera',x:sx,y:groundY(sx,sz)+1.55,z:sz,yaw:Math.atan2(x-sx,z-sz),pitch:-.06,fov:38};}
// where an actor is at t: position, heading, speed
function csPathAt(key,t){const R=CSN.pre;if(R&&R.key===key&&!CSN.play)return R;const P=CSN.tl.paths[key];if(!P)return null;let x=P[0].x0,z=P[0].z0,f=P[0].face,v=0;
 for(const s of P){if(t<s.t0)break;const u=s.t1>s.t0?clamp((t-s.t0)/(s.t1-s.t0),0,1):1;const e=u*u*(3-2*u)*.25+u*.75;
  const w=s.lin?u:e;x=lerp(s.x0,s.x1,w);z=lerp(s.z0,s.z1,w);if(s.v>0&&u<1){v=s.lin?s.v:s.v*(u<.08?u/.08:u>.92?(1-u)/.08:1);}
  const turn=s.v>0?1:clamp((t-s.t0)/.4,0,1);f=f+csAng(s.face-f)*turn;}
 return {x,z,f,v};}
function csAng(a){while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;}
function csBeatsAt(t){return CSN.tl.beats.filter(x=>t>=x.t0&&t<x.t1);}
/* + marks (k:'mark'): dropped while acting a take. Each one says how they walk from there (style) and a feeling (emo):
   people walk it (CSEMOW) and show it once (CSEMOC), animals take it as their mood, the goose hisses, honks, flaps or pecks. */
const CSEMOW={happy:'happy',sad:'sad',angry:'angry',annoyed:'annoyed',scared:'scared',nervous:'nervous',proud:'proud',excited:'bouncy',friendly:'calm'};
const CSEMOC={happy:'laugh',sad:'sigh',angry:'fist',annoyed:'facepalm',scared:'cower',surprised:'startle',confused:'shrug',excited:'cheer',proud:'fistpump',friendly:'wave',nervous:'lookaround'};
const CSAMO={happy:'happy',excited:'happy',angry:'angry',annoyed:'angry',scared:'scared',surprised:'scared',nervous:'scared',curious:'curious',confused:'curious',sad:'sad',calm:'calm'};
function csMarkAt(key,t){let m=null;for(const x of CSN.tl.beats)if(x.b.k==='mark'&&x.b.who===key&&x.t0<=t+1e-6&&(!m||x.t0>=m.t0))m=x;return m;}
// true once, as the playhead passes a mark (not when it is scrubbed back over it)
function csMarkFire(a,mk,t){const id=mk?mk.b.id||String(mk.t0):null;if(id===a._mk)return false;a._mk=id;return !!(mk&&CSN.play&&t-mk.t0<.25);}

/* ---------- actors ---------- */
function csActor(c){const k=c.key;let a={key:k,name:c.name||k};
 if(k==='goose'){a.kind='goose';}
 else if(k.startsWith('a:')){const sp=k.slice(2);if(!SPEC[sp])return null;a.kind='animal';a.m=critter(SPEC[sp]);scene.add(a.m.g);a.temp=true;}
 else if(k.startsWith('w:')){const w=(typeof WILDID!=='undefined'&&WILDID[k.slice(2)])||WILD.find(x=>x.id===k.slice(2));if(!w||!w.mesh)return null;a.kind='animal';a.m=w.mesh;a.w=w;}
 else{const n=NPCS.find(x=>x.id===k);if(!n)return null;a.kind='person';a.n=n;a.h=n.h;}
 return a;}
function csHeadPos(a,o){o=o||new THREE.Vector3();(a.kind==='goose'?GZ.g:a.kind==='person'?a.h.g:a.m.g).updateMatrixWorld(true);if(a.kind==='goose'){const b=GLB.bones&&GLB.bones.Head;if(b)b.getWorldPosition(o);else o.set(goose.pos.x,goose.pos.y+.75,goose.pos.z);}
 else if(a.kind==='person'){const g=a.h.g;o.set(g.position.x,g.position.y+((a.n&&a.n.h2)||1.8)*.9*(g.scale.y||1),g.position.z);}else{(a.m.head||a.m.g).getWorldPosition(o);}return o;}
function csPose(a,t,dt){const P=csPathAt(a.key,t);if(!P)return;const y=groundY(P.x,P.z);
 const act=csBeatsAt(t).filter(x=>x.b.who===a.key);
 if(a.kind==='goose'){goose.pos.set(P.x,y,P.z);goose.h=P.f;goose.speed=P.v;goose.honkT=Math.max(0,(goose.honkT||0)-dt);
  for(const x of act)if(x.b.k==='honk'&&!x._h){x._h=1;goose.honkT=.32;try{if(!CSN.film||CSN.play)sHonk(.3,.5);}catch(e){}}
  for(const k of ['hissT','flapT','peckT'])goose[k]=Math.max(0,(goose[k]||0)-dt);
  const mk=csMarkAt(a.key,t),ms=mk&&mk.b.style;goose.crouch=ms==='sneak';if(ms==='strut'||(mk&&mk.b.emo==='smug'))G.proudT=G.t+.4;
  if(csMarkFire(a,mk,t)){const e=mk.b.emo,snd=!CSN.film||CSN.play;
   if(e==='angry'){goose.hissT=1.1;if(snd)try{sNoise(goose.pos,{len:.9,type:'highpass',f:3200,vol:.3});}catch(x){}}
   else if(e==='happy'){goose.honkT=.32;goose.flapT=.5;if(snd)try{sHonk(.3,.5);}catch(x){}}
   else if(e==='excited'){goose.honkT=.32;goose.flapT=1.2;if(snd)try{sHonk(.25,.5);setTimeout(()=>sHonk(.25,.5),300);}catch(x){}}
   else if(e==='scared'){goose.flapT=.7;goose.idle='shake';}
   else if(e==='curious'){goose.peckT=.3;}}
  goose.sit=false;goose.swim=false;goose.air=false;gooseAnim(dt);if(!GLB.ok)detPostAnim(dt);
  const an=act.find(x=>x.b.k==='anim'&&csAnim(x.b.anim));if(an){const A=csAnim(an.b.anim),p=csPoseAt(A,t-an.t0);for(const id in p.b){const e=p.b[id];ganRot(id,1,0,0,e[0]*CS_D);ganRot(id,0,1,0,e[1]*CS_D);ganRot(id,0,0,1,e[2]*CS_D);}ganEnd();
   GZ.g.position.y+=p.lift;GZ.g.position.x+=Math.sin(P.f)*p.fwd;GZ.g.position.z+=Math.cos(P.f)*p.fwd;}
  return;}
 if(a.kind==='person'){const h=a.h;h.g.visible=true;h.g.position.set(P.x,y,P.z);h.g.rotation.y=P.f;
  const st=act.find(x=>x.b.k==='walk'&&x.b.style),mk=csMarkAt(a.key,t);h.mood=st?st.b.style:mk&&mk.b.style?mk.b.style:mk&&CSEMOW[mk.b.emo]?CSEMOW[mk.b.emo]:(a.mood||null);csMarkFire(a,mk,t);
  for(const x of act)if(x.b.k==='walk'&&x.b.mood)a.mood=x.b.mood;
  const an=act.find(x=>(x.b.k==='anim'||x.b.k==='line'||x.b.k==='bother')&&csBotherClip(x));
  if(an){const nm=csBotherClip(an),c=csPersonClip(nm),lt=t-an.t0-(an.b.k==='bother'?Math.max(0,(an.b._contact||an.t0)-an.t0):0);if(c&&lt>=0&&lt<csClipLen(c))h.react={n:nm,c,t:Math.max(0,lt-dt),len:csClipLen(c)};else h.react=null;}
  else{const nm=mk&&CSEMOC[mk.b.emo],c=nm&&HCLIPS[nm],lt=mk?t-mk.t0:0;if(c&&lt>=0&&lt<csClipLen(c))h.react={n:nm,c,t:Math.max(0,lt-dt),len:csClipLen(c)};else h.react=null;}
  const stare=act.find(x=>x.b.k==='bother');if(stare&&CSN.cam){const hp=csHeadPos(a);h.lookAt=CSN.cam.position.clone();void hp;}
  animHuman(h,Math.max(dt,1e-4),P.v>.1?'walk':'idle',P.v,t);
  if(stare){const q=h.head;q.rotation.x+=-.12;}
  return;}
 // animals
 const m=a.m;m.g.visible=true;m.g.position.set(P.x,y,P.z);m.g.rotation.y=P.f;
 /* a named animal's own position decides its render layer (wildUpdate hides it past 85 m), so move that too */
 if(a.w){a.w.pos.set(P.x,y,P.z);a.w.flee=0;if(m.g._far!==false){m.g._far=false;m.g.traverse(q=>q.layers.set(0));}}const md=act.find(x=>x.b.mood);if(md)a.mood=md.b.mood;
 {const mk=csMarkAt(a.key,t);if(mk&&mk.b.emo)a.mood=CSAMO[mk.b.emo]||a.mood;if(csMarkFire(a,mk,t)){const r={angry:'angry',happy:'happy',excited:'happy',scared:'startle',surprised:'startle'}[mk.b.emo];if(r)try{critterReact(m,r);}catch(x){}}}
 for(const x of act)if(x.b.k==='anim'&&['startle','happy','angry'].includes(x.b.anim)&&!x._r){x._r=1;critterReact(m,x.b.anim);}
 critterAnim(m,Math.max(dt,1e-4),P.v,{mood:a.mood||'calm'});
 const an=act.find(x=>x.b.k==='anim'&&csAnim(x.b.anim));
 if(an){const A=csAnim(an.b.anim),p=csPoseAt(A,t-an.t0),J=csAnimalJoints(m);if(!m._hr&&m.head)m._hr=m.head.rotation.clone();if(m.head&&m._hr)m.head.rotation.copy(m._hr);
  for(const id in p.b){const o=J[id];if(!o)continue;const e=p.b[id],s=/R$/.test(id)?-1:1;o.rotation.x+=e[0]*CS_D;o.rotation.y+=e[1]*CS_D*s;o.rotation.z+=e[2]*CS_D*s;}
  m.g.position.y+=p.lift;}}
function csBotherClip(x){const b=x.b;if(b.k==='bother'){return {hand:'point',shove:'outrage',chase:'fist',knock:'stomp',approach:null,stare:null}[b.kind||'stare']||b.anim||null;}return b.anim||null;}
function csAnimalJoints(m){if(m._J)return m._J;const J={Body:m.body,Neck:m.neck,Head:m.head,Tail:m.tail,TailTip:m.tail&&m.tail.userData.t2,Animal:m.g};
 for(const e of m.ears)J[e.userData.s>0?'EarL':'EarR']=e;for(const w of m.wings)J[w.userData.s>0?'WingL':'WingR']=w;
 const LN=m.legs.length===2?null:['FR','FL','HR','HL'];m.legs.forEach((l,i)=>{const n=LN?LN[i]:(l.position.x>0?'L':'R');J['Leg'+n]=l;if(l.userData.lo)J['Knee'+n]=l.userData.lo;});return m._J=J;}

/* ---------- the camera operator ----------
   A frame is [x,y,z,yaw,pitch,roll,fov,focus]. yaw 0 looks along +z, pitch + looks up. */
function csOpNew(S,seed){return {x:S.x,y:S.y,z:S.z,tx:S.x,ty:S.y,tz:S.z,yaw:S.yaw||0,pitch:S.pitch||0,vy:0,vp:0,dy:S.yaw||0,dp:S.pitch||0,fov:S.fov||40,vf:0,fovT:S.fov||40,focus:6,vfo:0,
 track:null,jolt:0,seed:seed||1,t:0,walk:0};}
function csNoise(t,s){return Math.sin(t*1.13+s)*.5+Math.sin(t*2.31+s*1.7)*.3+Math.sin(t*4.07+s*2.3)*.15+Math.sin(t*7.9+s*3.1)*.05;}
function csOpStep(o,dt,inp,C){const op=C.op||{},shake=op.shake!=null?+op.shake:.5,react=op.react!=null?+op.react:.5;o.t+=dt;
 // where it wants to point
 if(o.track){const a=CSN.acts[o.track];if(a){const hp=csHeadPos(a);const dx=hp.x-o.x,dy=hp.y-.12-o.y,dz=hp.z-o.z;o.dy=Math.atan2(dx,dz)+(inp.mx||0)*.12*(o.fov/40);o.dp=Math.atan2(dy,Math.hypot(dx,dz))-(inp.my||0)*.08*(o.fov/40);
   if(inp.autoZoom){const D=Math.hypot(dx,dy,dz);o.fovT=clamp(2*Math.atan(1.6/D)/CS_D,14,50);}}}
 else{const dz=.16,r=(v)=>Math.sign(v)*Math.max(0,Math.abs(v)-dz)/(1-dz);const rate=1.6*Math.sqrt(o.fov/40);o.dy-=r(inp.mx||0)*rate*dt;o.dp-=r(inp.my||0)*rate*.7*dt;}
 o.dp=clamp(o.dp,-1.2,1.2);
 // a person's arms: an underdamped spring (it overshoots a little and settles), quicker for a nervous operator
 const f=1.1+react*2.2,k=(2*Math.PI*f)**2,c=2*.55*2*Math.PI*f;const ey=csAng(o.dy-o.yaw);o.vy+=(k*ey-c*o.vy)*dt;o.yaw+=o.vy*dt;o.vp+=(k*(o.dp-o.pitch)-c*o.vp)*dt;o.pitch+=o.vp*dt;
 // zoom: a snap that overshoots
 const fk=(2*Math.PI*2.6)**2,fc=2*.42*2*Math.PI*2.6;o.vf+=(fk*(o.fovT-o.fov)-fc*o.vf)*dt;o.fov=clamp(o.fov+o.vf*dt,6,80);
 // walking about
 if(inp.wx||inp.wz){const s=1.2*dt,cy=Math.cos(o.yaw),sy=Math.sin(o.yaw);o.tx+=(sy*inp.wz+cy*inp.wx*-1)*s;o.tz+=(cy*inp.wz-sy*inp.wx*-1)*s;o.walk=Math.min(1,o.walk+dt*3);}else o.walk=Math.max(0,o.walk-dt*3);
 o.x+=(o.tx-o.x)*Math.min(1,dt*4);o.z+=(o.tz-o.z)*Math.min(1,dt*4);o.y+=((groundY(o.x,o.z)+1.55+(o.ty-groundY(o.tx,o.tz)-1.55))-o.y)*Math.min(1,dt*4);
 // focus: whoever is tracked, else the nearest cast member near the middle of the frame
 let fd=o.track&&CSN.acts[o.track]?csHeadPos(CSN.acts[o.track]).distanceTo(new THREE.Vector3(o.x,o.y,o.z)):null;
 if(fd==null){let best=1e9;const fw=new THREE.Vector3(Math.sin(o.yaw)*Math.cos(o.pitch),Math.sin(o.pitch),Math.cos(o.yaw)*Math.cos(o.pitch));for(const key in CSN.acts){const p=csHeadPos(CSN.acts[key]).sub(new THREE.Vector3(o.x,o.y,o.z));const D=p.length(),ang=Math.acos(clamp(p.dot(fw)/(D||1),-1,1));if(ang<o.fov*CS_D*.45&&ang*3+D*.02<best){best=ang*3+D*.02;fd=D;}}if(fd==null)fd=12;}
 const ff=(2*Math.PI*1.8)**2;o.vfo+=(ff*(fd-o.focus)-2*.5*2*Math.PI*1.8*o.vfo)*dt;o.focus=Math.max(.3,o.focus+o.vfo*dt);
 o.jolt=Math.max(0,o.jolt-dt*2.2);
 // the hands: slow drift and breathing, more on a long lens, a shiver after a snap
 const A=shake*(.006+.004*Math.sqrt(40/o.fov))+o.jolt*.01*shake,t=o.t,s=o.seed;const wb=o.walk*.012;
 return [o.x+csNoise(t*.7,s+9)*.01*shake,o.y+csNoise(t*.6,s+4)*.008*shake+Math.abs(Math.sin(t*7))*wb,o.z+csNoise(t*.65,s+2)*.01*shake,
  o.yaw+csNoise(t,s)*A+csNoise(t*9,s+5)*o.jolt*.004,o.pitch+csNoise(t*.9,s+1)*A*.8+csNoise(t*9.4,s+7)*o.jolt*.004,csNoise(t*.5,s+3)*A*.9+Math.sin(t*3.5)*wb*.4,o.fov,o.focus];}
// the automatic operator: follows whoever is talking or moving, snaps in a little on a new speaker
function csAutoTake(S,len,C){const o=csOpNew(S,S.id.length*1.7),out=[];const N=Math.ceil(len*CS_FPS)+1;let who=null;
 for(let i=0;i<N;i++){const t=i/CS_FPS;csPoseAll(t,i?1/CS_FPS:0,true);const live=csBeatsAt(t).filter(x=>x.b.who&&CSN.acts[x.b.who]);const pick=(live.find(x=>x.b.k==='line')||live.find(x=>x.b.k!=='pause')||{}).b;
  const w=pick?pick.who:who||(C.cast[0]&&C.cast[0].key);if(w!==who&&CSN.acts[w]){who=w;o.track=w;o.jolt=1;}const r=csOpStep(o,1/CS_FPS,{autoZoom:true},C);for(const v of r)out.push(+v.toFixed(4));}
 return out;}
function csFrameAt(F,t){const n=F.length/CS_F;if(!n)return null;const u=clamp(t*CS_FPS,0,n-1),i=Math.floor(u),j=Math.min(n-1,i+1),e=u-i,o=[];
 for(let k=0;k<CS_F;k++){const a=F[i*CS_F+k],b=F[j*CS_F+k];o.push(k===3?a+csAng(b-a)*e:lerp(a,b,e));}return o;}
function csTake(spot){const C=CSN.cut,L=(C.takes||{})[spot.id]||[],id=(C.keep||{})[spot.id];const T=L.find(x=>x.id===id)||L[L.length-1];if(T&&T.frames&&T.frames.length)return T.frames;
 if(!CSN.auto[spot.id])CSN.auto[spot.id]=csAutoTake(spot,CSN.tl.len,C);return CSN.auto[spot.id];}

/* ---------- the operator in the scene (op.seen) and what the cast does to his camera ---------- */
function csOpBody(S){let o=CSN.ops[S.id];if(o)return o;const h=makeHuman({ht:1.78,bT:.5,shirt:0x3a4a3e,pants:0x2a2a30,skin:0xd9a37a,hair:0x3a2a1a,hat:'cap'});scene.add(h.g);
 const cam=new THREE.Group(),box=new THREE.Mesh(new THREE.BoxGeometry(.14,.16,.34),new THREE.MeshStandardMaterial({color:0x1d1f22,roughness:.5})),lens=new THREE.Mesh(new THREE.CylinderGeometry(.05,.055,.12,14),new THREE.MeshStandardMaterial({color:0x111111,roughness:.3}));
 lens.rotation.x=Math.PI/2;lens.position.z=.22;cam.add(box,lens);const red=new THREE.Mesh(new THREE.SphereGeometry(.012,6,4),new THREE.MeshBasicMaterial({color:0xff2a2a}));red.position.set(.05,.07,.1);cam.add(red);
 scene.add(cam);return CSN.ops[S.id]={h,cam};}
function csBotherFX(t,spotId,fr){const C=CSN.cut;if(!(C.op&&C.op.seen))return 0;let hand=0;
 for(const x of CSN.tl.beats){const b=x.b;if(b.k!=='bother'||b._spot!==spotId||t<(b._contact||x.t0))continue;const tc=b._contact||x.t0,u=t-tc,end=x.t1-tc;
  if(b.kind==='hand'){hand=Math.max(hand,clamp(u/.35,0,1)*clamp((end-u)/.4,0,1));}
  if(b.kind==='shove'&&u<1.6){const e=Math.exp(-u*3.2);fr[3]+=Math.sin(u*14)*.22*e;fr[4]+=-.12*e+Math.sin(u*11)*.06*e;fr[5]+=.3*e*Math.sin(u*9+1);const back=clamp(u/.25,0,1)*.55;fr[0]-=Math.sin(fr[3])*back;fr[2]-=Math.cos(fr[3])*back;}
  if(b.kind==='chase'&&u<end+.5){const k=clamp(u/.3,0,1),run=Math.min(u,end)*3.3;const a=CSN.acts[b.who];let ay=fr[3];if(a){const hp=csHeadPos(a);ay=Math.atan2(hp.x-fr[0],hp.z-fr[2]);}
   fr[0]-=Math.sin(ay)*run;fr[2]-=Math.cos(ay)*run;fr[3]=ay+Math.sin(u*5)*.35*k+Math.sin(u*13)*.08*k;fr[4]+=Math.sin(u*10)*.08*k-.05;fr[5]+=Math.sin(u*6.5)*.25*k;fr[1]+=Math.abs(Math.sin(u*9))*.05*k;fr[6]=Math.max(fr[6],46);}
  if(b.kind==='knock'){const k=clamp(u/.55,0,1),e=k*k;const bounce=u>.55&&u<.9?Math.sin((u-.55)/.35*Math.PI)*.05:0;const gy=groundY(fr[0],fr[2]);fr[1]=lerp(fr[1],gy+.12+bounce,e);fr[5]=lerp(fr[5],1.45,e)+Math.sin(u*22)*.05*(1-k);fr[4]=lerp(fr[4],-.05,e);fr[6]=lerp(fr[6],34,e);}}
 return hand;}
function csKnocked(t,spotId){for(const x of CSN.tl.beats){const b=x.b;if(b.k==='bother'&&b._spot===spotId&&(b.kind==='knock'||b.kind==='chase')&&t>=(b._contact||x.t0))return b.kind;}return null;}
function csOpsPose(t,dt,active){const C=CSN.cut;const seen=C.op&&C.op.seen;
 for(const S of C.spots){const o=CSN.ops[S.id];if(!seen){if(o){o.h.g.visible=false;o.cam.visible=false;}continue;}
  const B=csOpBody(S),F=S.id===(CSN.rec&&CSN.rec.spot)&&CSN.live?CSN.live.last:csFrameAt(csTake(S),t);if(!F)continue;const fr=F.slice();csBotherFX(t,S.id,fr);
  const kn=csKnocked(t,S.id);const yaw=fr[3],fx=Math.sin(yaw),fz=Math.cos(yaw),gx=fr[0]-fx*.32,gz=fr[2]-fz*.32;
  B.h.g.visible=S.id!==active||!!kn;B.h.g.position.set(gx,groundY(gx,gz),gz);B.h.g.rotation.y=yaw+(kn==='chase'?Math.PI:0);
  animHuman(B.h,Math.max(dt,1e-4),kn==='chase'?'walk':'idle',kn==='chase'?3.3:0,t);
  if(kn!=='chase'){for(const ar of B.h.arms){ar.sh.rotation.x=-1.25;ar.sh.rotation.z=0;ar.el.rotation.x=-1.2;}}
  B.cam.visible=S.id!==active;B.cam.position.set(fr[0],fr[1]-.02,fr[2]);B.cam.rotation.set(0,0,0);B.cam.rotateY(yaw);B.cam.rotateX(-fr[4]);B.cam.rotateZ(fr[5]);}}

/* ---------- running it ---------- */
function csPoseAll(t,dt,quiet){for(const k in CSN.acts)csPose(CSN.acts[k],t,dt);}
function csHideOthers(on){const C=CSN.cut,R=C.r||38,cx=C.loc?C.loc.x:0,cz=C.loc?C.loc.z:0,keep=new Set(Object.values(CSN.acts).map(a=>a.n||a.w).filter(Boolean));
 if(on){CSN.hid=[];for(const n of NPCS){if(keep.has(n)||!n.h.g.visible)continue;if(Math.hypot(n.pos.x-cx,n.pos.z-cz)<R){n.h.g.visible=false;CSN.hid.push(n.h.g);}}
  for(const w of WILD){if(keep.has(w)||!w.mesh||!w.mesh.g.visible)continue;if(Math.hypot(w.pos.x-cx,w.pos.z-cz)<R){w.mesh.g.visible=false;CSN.hid.push(w.mesh.g);}}
  if(!Object.values(CSN.acts).some(a=>a.kind==='goose')){CSN.hid.push(GZ.g);GZ.g.visible=false;}}
 else{for(const g of CSN.hid||[])g.visible=true;CSN.hid=[];}}
function csLoad(C){csStop(true);CSN.cut=C;C.spots=C.spots||[];C.cast=C.cast||[];C.beats=C.beats||[];C.takes=C.takes||{};C.keep=C.keep||{};C.edit=C.edit||[];C._auto=null;
 for(const b of C.beats)delete b._h;CSN.auto={};CSN.acts={};
 for(const c of C.cast){const a=csActor(c);if(a)CSN.acts[c.key]=a;}
 CSN.tl=csCompile(C);csPathLines();return CSN.tl.len;}
function csBegin(C,mode){if(C)csLoad(C);const c=CSN.cut;if(!c)return;CSN.on=true;CSN.mode=mode||'play';CSN.t=0;CSN.play=true;
 CSN.save={gp:goose.pos.clone(),gh:goose.h,time:G.time,fov:camera.fov,paused:G.paused};
 if(c.hour!=null&&c.hour!==''){G.time=+c.hour;try{timeUpdate(0);wxLight();}catch(e){}}
 csHideOthers(true);document.body.classList.add('csn');csSub(null);if(CSN.mode==='play'){G.paused=true;CSN.scoutOn=false;}else csPathLines();
 csPoseAll(0,0);}
function csStop(silent){if(!CSN.on&&!CSN.cut)return;const C=CSN.cut;if(CSN.on){csHideOthers(false);document.body.classList.remove('csn');csSub(null);CSN.fx.hand=0;
  for(const k in CSN.acts){const a=CSN.acts[k];if(a.temp){scene.remove(a.m.g);}else if(a.n){a.n.h.g.position.copy(a.n.pos);a.n.h.g.rotation.y=a.n.rot;a.n.h.react=null;a.n.h.mood=null;}else if(a.w){a.w.mesh.g.position.copy(a.w.pos);a.w.mesh.g.rotation.y=a.w.rot||0;}}
  for(const k in CSN.ops){scene.remove(CSN.ops[k].h.g);scene.remove(CSN.ops[k].cam);}CSN.ops={};CSN.on=false;csPathLines();CSN.act=null;
  const S=CSN.save||{};if(S.gp&&(CSN.mode!=='play'||!CSN.acts.goose)){goose.pos.copy(S.gp);goose.h=S.gh;}goose.speed=0;if(S.time!=null&&C&&C.hour!=null&&C.hour!==''){G.time=S.time;try{timeUpdate(0);}catch(e){}}
  camera.fov=S.fov||camera.fov;camera.updateProjectionMatrix();if(CSN.mode==='play')G.paused=!!S.paused&&false;}
 CSN.on=false;CSN.play=false;CSN.rec=null;CSN.live=null;if(!silent&&CSN.end){const f=CSN.end;CSN.end=null;f();}}
/* ---------- the cut room's tiles: every camera's view at the playhead, small, into canvases the Story Tree hands over.
   Two a frame, in turn. Each is drawn into a corner of the game's own canvas (so it keeps the colour and tone mapping)
   and copied out before the real frame is drawn over it. ---------- */
function csTilesDraw(){const L=CSN.tiles,C=CSN.cut;if(!L||!L.length||!C)return;const W=320,H=180,pr=renderer.getPixelRatio(),dom=renderer.domElement;
 if(!CSN.tcam){CSN.tcam=new THREE.PerspectiveCamera(40,W/H,.1,1500);CSN.tci=0;}const cam=CSN.tcam,sz=new THREE.Vector2();renderer.getSize(sz);if(sz.x<W||sz.y<H)return;
 renderer.setScissorTest(true);renderer.setViewport(0,0,W,H);renderer.setScissor(0,0,W,H);
 for(let k=0;k<Math.min(L.length,2);k++){const T=L[CSN.tci++%L.length],S=C.spots.find(s=>s.id===T.spot);if(!S||!T.cv||!T.cv.isConnected)continue;
  const fr=(csFrameAt(csTake(S),CSN.t)||[S.x,S.y,S.z,S.yaw||0,S.pitch||0,0,S.fov||40,6]).slice();csBotherFX(CSN.t,S.id,fr);
  cam.position.set(fr[0],fr[1],fr[2]);const d=new THREE.Vector3(Math.sin(fr[3])*Math.cos(fr[4]),Math.sin(fr[4]),Math.cos(fr[3])*Math.cos(fr[4]));cam.up.set(0,1,0);cam.lookAt(cam.position.clone().add(d));cam.rotateZ(fr[5]);
  if(Math.abs(cam.fov-fr[6])>.01){cam.fov=fr[6];cam.updateProjectionMatrix();}sky.position.copy(cam.position);
  try{renderer.render(scene,cam);const x=T.cv.getContext('2d');x.drawImage(dom,0,dom.height-H*pr,W*pr,H*pr,0,0,T.cv.width,T.cv.height);}catch(e){}}
 renderer.setScissorTest(false);renderer.setViewport(0,0,sz.x,sz.y);sky.position.copy(camera.position);}
function csCamApply(fr){camera.position.set(fr[0],fr[1],fr[2]);const d=new THREE.Vector3(Math.sin(fr[3])*Math.cos(fr[4]),Math.sin(fr[4]),Math.cos(fr[3])*Math.cos(fr[4]));
 camera.up.set(0,1,0);camera.lookAt(camera.position.clone().add(d));camera.rotateZ(fr[5]);if(Math.abs(camera.fov-fr[6])>.01){camera.fov=fr[6];camera.updateProjectionMatrix();}CSN.focus=fr[7];}
/* ---------- the Story Tree's scout view: a crane over the set to block it from. Right-drag turns it,
   middle-drag (or shift) slides it, the wheel brings it in, WASD moves it. Acting: you walk one of the cast
   with WASD (Shift runs) while the rest of the scene plays; the path comes back as points. ---------- */
function csScoutFr(dt){const s=CSN.scout;const a=CSN.act&&CSN.acts[CSN.act.key];
 if(a){const P=csPathAt(CSN.act.key,CSN.t)||{x:s.x,z:s.z};s.x+=(P.x-s.x)*Math.min(1,dt*5);s.z+=(P.z-s.z)*Math.min(1,dt*5);}
 else{const K=CSN.keys,f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0),r=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),v=s.dist*.9*dt*(K.ShiftLeft?2.5:1);
  s.x+=(Math.sin(s.yaw)*f-Math.cos(s.yaw)*r)*v;s.z+=(Math.cos(s.yaw)*f+Math.sin(s.yaw)*r)*v;}
 const gy=groundY(s.x,s.z),cp=Math.cos(s.pitch),px=s.x-Math.sin(s.yaw)*cp*s.dist,pz=s.z-Math.cos(s.yaw)*cp*s.dist,py=gy+1+Math.sin(s.pitch)*s.dist;
 return [px,Math.max(py,groundY(px,pz)+.6),pz,s.yaw,-s.pitch,0,50,s.dist];}
function csScoutInit(){const C=CSN.cut;let x=0,z=0,n=0;for(const c of C.cast||[]){x+=+c.x||0;z+=+c.z||0;n++;}if(!n&&C.loc){x=+C.loc.x;z=+C.loc.z;n=1;}
 CSN.scout={x:x/(n||1),z:z/(n||1),dist:16,yaw:Math.PI*.8,pitch:.75};}
function csMoveYaw(){return CSN.chase?CSN.chase.yaw:CSN.scout?CSN.scout.yaw:0;}
// WASD relative to the camera, Shift runs: turns A (x,z,f,v) and returns its speed this frame
function csSteer(A,dt){const K=CSN.keys,y=csMoveYaw(),f=(K.KeyW||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0),r=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),run=!!(K.ShiftLeft||K.ShiftRight);
 /* riding behind someone: the game's own controls (A/D turn, W walks, S backs up), the camera follows behind */
 if(CSN.chase){const tn=-r;A.turn=tn;if(tn)A.f+=tn*(A.key==='goose'?2.7:2.2)*dt;const vt=f>0?(run?3.4:A.key==='goose'?1.6:1.35):f<0?-.7:0;A.v+=(vt-A.v)*Math.min(1,dt*8);return run;}
 let mx=Math.sin(y)*f-Math.cos(y)*r,mz=Math.cos(y)*f+Math.sin(y)*r;const m=Math.hypot(mx,mz);const vt=m?(run?3.4:A.key==='goose'?1.6:1.35):0;
 A.v+=(vt-A.v)*Math.min(1,dt*8);if(m){mx/=m;mz/=m;const fa=Math.atan2(mx,mz);A.f+=csAng(fa-A.f)*Math.min(1,dt*10);}return run;}
// before a take: walk them to where they start (the position stands in for their path until play, a seek or the take)
function csPreStep(dt){const c=CSN.chase;if(!c)return;const K=CSN.keys,mv=K.KeyW||K.KeyA||K.KeyS||K.KeyD||K.ArrowUp||K.ArrowDown||K.ArrowLeft||K.ArrowRight;
 if(!CSN.pre){if(!mv)return;const P=csPathAt(c.key,CSN.t);if(!P)return;CSN.pre={key:c.key,x:P.x,z:P.z,f:P.f,v:0};}
 const R=CSN.pre;csSteer(R,dt);R.x+=Math.sin(R.f)*R.v*dt;R.z+=Math.cos(R.f)*R.v*dt;}
function csActMark(){const A=CSN.act;if(!A)return false;A.marks.push({t:+CSN.t.toFixed(2),x:+A.x.toFixed(2),z:+A.z.toFixed(2)});CSN.flash={n:A.marks.length,until:performance.now()+900};
 if(CSN.pl){const ring=new THREE.Mesh(new THREE.RingGeometry(.25,.42,20),new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false,transparent:true,opacity:.9,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(A.x,groundY(A.x,A.z)+.07,A.z);ring.renderOrder=6;CSN.pl.add(ring);}
 try{sTone(null,880,1320,.08,'sine',.12);}catch(e){}return true;}
function csActStep(dt){const A=CSN.act,P=CSN.tl.paths[A.key];if(!P)return;const run=csSteer(A,dt);
 const st=dt*CSN.spd,x1=A.x+Math.sin(A.f)*A.v*st,z1=A.z+Math.cos(A.f)*A.v*st,t0=CSN.t-st;
 P.push({t0,t1:CSN.t,x0:A.x,z0:A.z,x1,z1,face:A.f,v:Math.abs(A.v)>.15?Math.abs(A.v):0,lin:true});A.x=x1;A.z=z1;
 if(CSN.t-A.lt>=.1){A.pts.push({t:+CSN.t.toFixed(2),x:+x1.toFixed(2),z:+z1.toFixed(2),r:run?1:0});A.lt=CSN.t;}}
function csActStart(key,cb){if(!CSN.cut||!CSN.acts[key])return false;if(!CSN.on)csBegin(null,'film');csLiveOff();if(!CSN.scout)csScoutInit();CSN.scoutOn=!CSN.chase;
 const t=CSN.t,P=CSN.tl.paths[key],at=csPathAt(key,t);CSN.pre=null;CSN.tl.paths[key]=P.filter((s,i)=>i===0||s.t0<t);
 if(t<=.01)CSN.tl.paths[key]=[{t0:0,t1:0,x0:at.x,z0:at.z,x1:at.x,z1:at.z,face:at.f}];
 for(const x of CSN.tl.beats){x._h=0;x._r=0;}for(const k in CSN.acts)CSN.acts[k]._mk=undefined;
 CSN.act={key,cb,x:at.x,z:at.z,f:at.f,v:0,lt:t,t0:t,marks:[],start:{x:+at.x.toFixed(2),z:+at.z.toFixed(2),rot:+(at.f/CS_D).toFixed(1)},pts:[{t:+t.toFixed(2),x:+at.x.toFixed(2),z:+at.z.toFixed(2)}]};CSN.play=true;document.body.classList.add('csfilm');return true;}
function csActStop(){const A=CSN.act;if(!A)return null;CSN.act=null;CSN.play=false;if(!CSN.live)document.body.classList.remove('csfilm');A.pts.push({t:+CSN.t.toFixed(2),x:+A.x.toFixed(2),z:+A.z.toFixed(2)});const r={key:A.key,t0:A.t0,pts:A.pts,marks:A.marks,start:A.start};if(A.cb)try{A.cb(r);}catch(e){}return r;}
/* ---------- the gameplay view: the camera rides behind one of the cast the way the game's camera rides behind
   the goose, and swings round to follow where they head. Left- or right-drag looks around, the wheel brings it in. ---------- */
function csChaseSet(key){if(!key){CSN.chase=null;CSN.pre=null;return;}if(CSN.chase&&CSN.chase.key===key)return;CSN.pre=null;const P=CSN.tl&&csPathAt(key,CSN.t);
 CSN.chase={key,yaw:P?P.f:0,pitch:.3,dist:key==='goose'?5.5:7,free:0};}
function csChaseFr(dt){const c=CSN.chase,A=CSN.act,P=A&&A.key===c.key?A:csPathAt(c.key,CSN.t);if(!P)return null;c.free=Math.max(0,c.free-dt);
 if((Math.abs(P.v)>.3||P.turn)&&c.free<=0)c.yaw+=csAng(P.f-c.yaw)*Math.min(1,dt*(P.turn&&Math.abs(P.v)<.3?4:2.4));
 const a=CSN.acts[c.key],h=a&&a.kind==='person'?1.45:a&&a.kind==='goose'?.75:.55,gy=groundY(P.x,P.z);
 const cp=Math.cos(c.pitch),px=P.x-Math.sin(c.yaw)*cp*c.dist,pz=P.z-Math.cos(c.yaw)*cp*c.dist,py=Math.max(gy+h+Math.sin(c.pitch)*c.dist,groundY(px,pz)+.5);
 return {pos:[px,py,pz],look:[P.x,gy+h,P.z]};}
// a top-down picture of the set for placing cameras: {url, x0,x1,z0,z1} (x right, z down)
function csTopShot(x,z,half){const w=renderer.domElement.width,hh=renderer.domElement.height,asp=w/hh,hw=half*Math.max(1,asp),hz=hw/asp;
 const o=new THREE.OrthographicCamera(-hw,hw,hz,-hz,1,600);o.position.set(x,250,z);o.up.set(0,0,-1);o.lookAt(x,0,z);o.updateProjectionMatrix();o.updateMatrixWorld();
 const fog=scene.fog,plv=CSN.pl&&CSN.pl.visible;scene.fog=null;const cams=[];if(CSN.pl){CSN.pl.visible=true;CSN.pl.traverse(o=>{if(o.userData.cam&&o.visible){o.visible=false;cams.push(o);}});}let url=null;
 try{renderer.render(scene,o);url=renderer.domElement.toDataURL('image/jpeg',.85);}catch(e){}scene.fog=fog;for(const o of cams)o.visible=true;if(CSN.pl)CSN.pl.visible=plv;
 return {url,x0:x-hw,x1:x+hw,z0:z-hz,z1:z+hz};}
const CSPC=[0xf2c230,0x5ab0ff,0xff6b8a,0x6ee7a0,0xc084fc,0xff9f43,0x9ae6ff,0xe5e7eb];
function csPathLines(){if(CSN.pl){scene.remove(CSN.pl);CSN.pl.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose();});CSN.pl=null;}
 const C=CSN.cut;if(!C||!CSN.tl||!CSN.on)return;const g=new THREE.Group();let i=0;
 for(const c of C.cast){const P=CSN.tl.paths[c.key];const col=CSPC[i++%CSPC.length];if(!P)continue;const pts=[];
  for(const s of P){if(!pts.length)pts.push(new THREE.Vector3(s.x0,groundY(s.x0,s.z0)+.06,s.z0));if(Math.hypot(s.x1-s.x0,s.z1-s.z0)>.01)pts.push(new THREE.Vector3(s.x1,groundY(s.x1,s.z1)+.06,s.z1));}
  const mat=new THREE.LineBasicMaterial({color:col,depthTest:false,transparent:true,opacity:.9});if(pts.length>1)g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts),mat));
  const ring=new THREE.Mesh(new THREE.RingGeometry(.35,.5,24),new THREE.MeshBasicMaterial({color:col,depthTest:false,transparent:true,opacity:.85,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.copy(pts[0]);ring.renderOrder=5;g.add(ring);
  if(pts.length>1){const e=new THREE.Mesh(ring.geometry.clone(),new THREE.MeshBasicMaterial({color:col,depthTest:false,transparent:true,opacity:.4,side:THREE.DoubleSide}));e.rotation.x=-Math.PI/2;e.position.copy(pts[pts.length-1]);g.add(e);}}
 for(const x of CSN.tl.beats){if(x.b.k!=='mark'||x.t0<.02)continue;const P=csPathAt(x.b.who,x.t0);if(!P)continue;const d=new THREE.Mesh(new THREE.OctahedronGeometry(.22),new THREE.MeshBasicMaterial({color:0xffffff,depthTest:false,transparent:true,opacity:.85}));d.position.set(P.x,groundY(P.x,P.z)+.45,P.z);g.add(d);}
 for(const S of C.spots){const m=new THREE.Mesh(new THREE.ConeGeometry(.3,.6,4),new THREE.MeshBasicMaterial({color:0xe2456b,depthTest:false,transparent:true,opacity:.9}));m.geometry.rotateX(Math.PI/2);m.position.set(S.x,S.y,S.z);m.rotation.y=S.yaw||0;m.userData.cam=1;g.add(m);}
 g.traverse(o=>{o.renderOrder=5;});scene.add(g);CSN.pl=g;g.visible=!!CSN.scoutOn;}
function csFrame(dt){const C=CSN.cut;if(!C)return;const live=CSN.live;
 if(CSN.play){CSN.t+=dt*CSN.spd;CSN.pre=null;}else if(CSN.walk&&!CSN.act&&!live)csPreStep(dt);
 if(CSN.act&&CSN.play)csActStep(dt);
 let len=CSN.tl.len;if(CSN.act)len=CSN.tl.len=Math.max(len,CSN.t+2);if(CSN.t>=len){if(CSN.rec)csRecStop();if(CSN.mode==='play'){csStop();return;}CSN.t=len;CSN.play=false;}
 const t=CSN.t;G.t+=CSN.play?dt:0;
 csPoseAll(t,CSN.play||CSN.pre?dt:0);
 const S=live?C.spots.find(s=>s.id===live.spot)||csAutoSpot():(C.spots.length?csSpotAt(t):csAutoSpot());let fr;const ch=!live&&!!CSN.chase,sc=CSN.scoutOn&&!live&&!ch;if(CSN.pl)CSN.pl.visible=sc||ch;let chv=null;
 if(ch){chv=csChaseFr(dt);fr=chv?[chv.pos[0],chv.pos[1],chv.pos[2],0,0,0,55,CSN.chase.dist]:[S.x,S.y,S.z,S.yaw,S.pitch,0,S.fov||40,6];}
 else if(sc){if(!CSN.scout)csScoutInit();fr=csScoutFr(dt);}
 else if(live){const m=CSN.mouse,inp={mx:m.in?m.x:0,my:m.in?m.y:0,wx:(CSN.keys.KeyD?1:0)-(CSN.keys.KeyA?1:0),wz:(CSN.keys.KeyW?1:0)-(CSN.keys.KeyS?1:0)};
  fr=csOpStep(live.o,dt,inp,C);live.last=fr;if(CSN.rec&&CSN.play){while(CSN.rec.n<=t*CS_FPS){CSN.rec.frames.push(...fr.map(v=>+v.toFixed(4)));CSN.rec.n++;}}}
 else fr=csFrameAt(csTake(S),t)||[S.x,S.y,S.z,S.yaw,S.pitch,0,S.fov||40,6];
 fr=fr.slice();CSN.fx.hand=sc||ch?0:csBotherFX(t,S.id,fr);csOpsPose(t,CSN.play?dt:0,sc||ch?null:S.id);
 if(ch&&chv){camera.position.set(...chv.pos);camera.up.set(0,1,0);camera.lookAt(...chv.look);if(camera.fov!==55){camera.fov=55;camera.updateProjectionMatrix();}CSN.focus=CSN.chase.dist;}
 else if(sc){camera.position.set(fr[0],fr[1],fr[2]);const s=CSN.scout;camera.up.set(0,1,0);camera.lookAt(s.x,groundY(s.x,s.z)+1,s.z);if(camera.fov!==50){camera.fov=50;camera.updateProjectionMatrix();}CSN.focus=s.dist;}else csCamApply(fr);CSN.cam=camera;CSN.fr=fr;
 csSubAt(t);if(CSN.tiles&&CSN.tiles.length&&!live)csTilesDraw();
 for(const k in CSN.acts){const a=CSN.acts[k];if(a.kind==='person'){}}
 if(CSN.film)csHud();if(CSN.cb)try{CSN.cb({t,len,play:CSN.play,rec:!!CSN.rec,act:!!CSN.act,spot:S.id,fov:fr[6],track:live&&live.o.track})}catch(e){}}
/* subtitles, documentary style */
function csSub(b){const el=$('csub');if(!el)return;if(!b){el.classList.remove('on');el.dataset.id='';return;}const sid=b.id+'|'+(b.text||'');if(el.dataset.id===sid)return;el.dataset.id=sid;
 const nm=(CSN.cut.cast.find(c=>c.key===b.who)||{}).name||(b.who==='goose'?'The goose':b.who||'');el.innerHTML='';const n=document.createElement('b');n.textContent=nm;const s=document.createElement('span');s.textContent=b.text||'';el.append(n,s);el.classList.add('on');}
function csSubAt(t){const L=csBeatsAt(t).find(x=>x.b.k==='line');csSub(L?Object.assign({id:L.b.id||String(L.t0)},L.b):null);}
{const d=document.createElement('div');d.id='csub';document.body.appendChild(d);const h=document.createElement('div');h.id='cshud';document.body.appendChild(h);
 const st=document.createElement('style');st.textContent='#csub{position:fixed;left:50%;bottom:12vh;transform:translateX(-50%);max-width:min(760px,80vw);text-align:center;color:#fff;font:600 19px/1.35 Inter,Arial;text-shadow:0 2px 6px #000,0 0 2px #000;opacity:0;transition:opacity .25s;pointer-events:none;z-index:16}#csub.on{opacity:1}#csub b{display:block;font-size:12px;letter-spacing:.25em;text-transform:uppercase;color:#f2c230;margin-bottom:2px}'
 +'body.csn #hud,body.csn #bubbles,body.csn #dlgbars,body.csn #feed{opacity:0!important;pointer-events:none}#cshud{position:fixed;inset:0;pointer-events:none;z-index:17;display:none;font:700 12px/1.3 Inter,Arial;color:#fff;text-shadow:0 1px 3px #000}body.csn.csfilm #cshud{display:block}'
 +'#cshud .rec{position:absolute;left:18px;top:14px;letter-spacing:.12em}#cshud .rec i{display:inline-block;width:10px;height:10px;border-radius:50%;background:#ff3030;margin-right:7px;vertical-align:-1px;animation:csb 1s steps(2) infinite}@keyframes csb{50%{opacity:.15}}'
 +'#cshud .mm{position:absolute;right:18px;top:14px;text-align:right}#cshud .ret{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px;border:1.5px solid rgba(255,255,255,.55);border-radius:50%}#cshud .dz{position:absolute;left:50%;top:50%;width:32vw;height:32vh;transform:translate(-50%,-50%);border:1px dashed rgba(255,255,255,.18);border-radius:12px}'
 +'#cshud .trk{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);color:#f2c230}#cshud .flash{position:absolute;left:50%;top:22%;transform:translateX(-50%);font-size:26px;color:#fff;background:#0008;border-radius:10px;padding:6px 16px}';document.head.appendChild(st);}
function csHud(){const el=$('cshud');if(!el)return;const fr=CSN.fr||[],mm=fr[6]?Math.round(12/Math.tan(fr[6]*CS_D/2)):0,L=CSN.live;
 const A=CSN.act,fl=CSN.flash&&performance.now()<CSN.flash.until?CSN.flash.n:0;
 const s=`${CSN.rec?'<div class="rec"><i></i>REC '+CSN.t.toFixed(1)+'s</div>':''}${A?'<div class="rec"><i></i>REC '+esc((CSN.acts[A.key]||{}).name||'')+' · '+CSN.t.toFixed(1)+'s · + marks a spot ('+A.marks.length+') · Space stops</div>':''}${fl?'<div class="flash">+ Spot '+fl+'</div>':''}${L?'<div class="dz"></div><div class="ret"></div>':''}${A?'':`<div class="mm">${mm} mm · focus ${(fr[7]||0).toFixed(1)} m</div>`}${L&&L.o.track?'<div class="trk">Following '+esc((CSN.acts[L.o.track]||{}).name||'')+' · click again to let go</div>':''}`;
 if(el._s!==s){el._s=s;el.innerHTML=s;}}

/* ---------- filming: the operator is you ---------- */
function csLive(spotId){const C=CSN.cut;const S=C.spots.find(s=>s.id===spotId)||C.spots[0];if(!S)return false;CSN.live={spot:S.id,o:csOpNew(S,Math.random()*9),last:null};document.body.classList.add('csfilm');return true;}
function csLiveOff(){CSN.live=null;document.body.classList.remove('csfilm');}
function csRec(spotId){if(!CSN.cut)return false;if(!CSN.on)csBegin(null,'film');if(!csLive(spotId))return false;CSN.t=0;for(const b of CSN.cut.beats){delete b._h;}csPoseAll(0,0);
 for(const x of CSN.tl.beats){x._h=0;x._r=0;}CSN.rec={spot:CSN.live.spot,frames:[],n:0};CSN.play=true;return true;}
function csRecStop(){const r=CSN.rec;if(!r)return null;CSN.rec=null;CSN.play=false;const C=CSN.cut;const take={id:'tk'+Date.now().toString(36),at:Date.now(),frames:r.frames,len:+(r.n/CS_FPS).toFixed(2)};
 (C.takes[r.spot]=C.takes[r.spot]||[]).push(take);C.keep[r.spot]=take.id;if(CSN.onTake)try{CSN.onTake(r.spot,take)}catch(e){}return {spot:r.spot,take};}
function csPick(cx,cy){let best=null,bd=1e9;for(const k in CSN.acts){const p=csHeadPos(CSN.acts[k]).project(camera);if(p.z>1)continue;const sx=(p.x+1)/2*innerWidth,sy=(1-p.y)/2*innerHeight,d=Math.hypot(sx-cx,sy-cy);if(d<bd&&d<110){bd=d;best=k;}}return best;}
addEventListener('mousemove',e=>{if(!CSN.on)return;const D=CSN.drag,s=CSN.scout;
 if(D&&D.ch&&CSN.chase){const c=CSN.chase,dx=e.clientX-D.x,dy=e.clientY-D.y;D.x=e.clientX;D.y=e.clientY;c.yaw-=dx*.006;c.pitch=clamp(c.pitch+dy*.004,-.1,1.3);c.free=2.5;}
 else if(D&&s){const dx=e.clientX-D.x,dy=e.clientY-D.y;D.x=e.clientX;D.y=e.clientY;
  if(D.pan){const k=s.dist*.0016;s.x+=(Math.cos(s.yaw)*dx+Math.sin(s.yaw)*dy)*k;s.z+=(-Math.sin(s.yaw)*dx+Math.cos(s.yaw)*dy)*k;}else{s.yaw-=dx*.006;s.pitch=clamp(s.pitch+dy*.005,.05,1.45);}}CSN.mouse.x=clamp(e.clientX/innerWidth*2-1,-1,1);CSN.mouse.y=clamp(e.clientY/innerHeight*2-1,-1,1);CSN.mouse.in=true;},true);
addEventListener('mouseup',()=>{CSN.drag=null;},true);addEventListener('mouseleave',()=>{CSN.mouse.in=false;});document.addEventListener('mouseleave',()=>{CSN.mouse.in=false;});
for(const ev of ['mousedown','mouseup','click','auxclick','contextmenu','wheel','keyup','keydown'])addEventListener(ev,e=>{if(!CSN.on)return;
 if(e.target&&e.target.closest&&e.target.closest('input,textarea,select,button'))return;
 if(ev==='keydown'||ev==='keyup'){CSN.keys[e.code]=ev==='keydown';
  if(ev==='keydown'&&CSN.mode==='play'&&(e.code==='Escape'||e.code==='Enter'||e.code==='Space')){csSkip();}
  if(ev==='keydown'&&CSN.film&&CSN.act&&!e.repeat&&(e.code==='NumpadAdd'||e.key==='+'||e.code==='Equal')){csActMark();if(CSN.onKey)CSN.onKey('mark');}
  if(ev==='keydown'&&CSN.film&&e.code==='Space'&&!e.repeat&&CSN.act){csActStop();if(CSN.onKey)CSN.onKey('space');}
  else if(ev==='keydown'&&CSN.film&&e.code==='Space'&&!e.repeat){if(CSN.rec)csRecStop();else if(CSN.live)csRec(CSN.live.spot);if(CSN.onKey)CSN.onKey('space');}
  if(ev==='keydown'&&CSN.film&&/^Digit[1-9]$/.test(e.code)&&CSN.onKey)CSN.onKey(e.code);}
 if(ev==='mousedown'&&CSN.placeCb&&e.button===0){const r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight*2-1)),camera);const h=r.intersectObjects(scene.children,true).find(x=>x.object.isMesh&&x.object.visible&&!x.object.isSkinnedMesh);const f=CSN.placeCb;CSN.placeCb=null;document.body.classList.remove('csplace');if(h)try{f({x:+h.point.x.toFixed(2),y:+h.point.y.toFixed(2),z:+h.point.z.toFixed(2)});}catch(x){}e.stopImmediatePropagation();e.preventDefault();return;}
 if(CSN.chase&&!CSN.live){const c=CSN.chase;
  if(ev==='mousedown'&&!CSN.placeCb)CSN.drag={x:e.clientX,y:e.clientY,ch:true};
  if(ev==='wheel')c.dist=clamp(c.dist*(e.deltaY<0?1/1.12:1.12),2.5,30);}
 else if(CSN.scoutOn&&!CSN.live&&CSN.scout){const s=CSN.scout;
  if(ev==='mousedown'&&(e.button===2||e.button===1||(e.button===0&&!CSN.placeCb)))CSN.drag={x:e.clientX,y:e.clientY,pan:e.button===1||e.shiftKey};
  if(ev==='wheel')s.dist=clamp(s.dist*(e.deltaY<0?1/1.15:1.15),3,90);}
 if(ev==='mousedown'&&CSN.live&&e.button===0){const k=csPick(e.clientX,e.clientY);const o=CSN.live.o;if(!k||k===o.track)o.track=null;else{o.track=k;o.jolt=.6;}}
 if(ev==='wheel'&&CSN.live){const o=CSN.live.o;o.fovT=clamp(o.fovT*(e.deltaY<0?1/1.42:1.42),7,62);o.jolt=Math.max(o.jolt,.7);}
 e.stopImmediatePropagation();if(ev!=='keyup'&&ev!=='mouseup')e.preventDefault();},{capture:true,passive:false});
function csSkip(){if(CSN.mode!=='play'||!CSN.on)return;const f=$('fade');if(f){f.style.opacity=1;setTimeout(()=>{csStop();f.style.opacity=0;},250);}else csStop();}

/* ---------- playing them in the game ---------- */
function csCuts(){return (window.HONK_CUTS||[]).filter(c=>c&&c.beats&&c.beats.length);}
/* trigger.need: [{q, s}] from the Story Tree (the quest cards upstream of the cutscene). s 'active' = taken and not yet
   handed in ('active' or 'ready'), 'done' = handed in. A cutscene plays only while all of them hold. */
function csNeedOk(C){const N=(C.trigger&&C.trigger.need)||[];return N.every(n=>{const r=SAVE.q&&SAVE.q[n.q],s=r?r.s:'';return n.s==='done'?s==='done':s==='active'||s==='ready';});}
function csFresh(C){return !(C.once!==false&&(SAVE.cutsSeen||[]).includes(C.id))&&csNeedOk(C);}
/* trigger types qstart / qdone (trigger.q): watch that quest's state and queue the cutscene when it changes; it plays
   once the conversation that started or finished the quest closes. The first look only notes the states. */
function csQuestWatch(){const Q=SAVE.q||{},now={};let any=false;
 for(const C of csCuts()){const T=C.trigger||{};if((T.type==='qstart'||T.type==='qdone')&&T.q){const r=Q[T.q];now[T.q]=r?r.s:'';any=true;}}
 if(!any)return;const L=CSN.qs;CSN.qs=now;if(!L||CSN.qsSave!==SAVE){CSN.qsSave=SAVE;return;}
 for(const C of csCuts()){const T=C.trigger||{};if(!T.q||(T.type!=='qstart'&&T.type!=='qdone'))continue;const was=L[T.q]||'',is=now[T.q]||'';if(was===is)continue;
  const on=x=>x==='active'||x==='ready',hit=T.type==='qstart'?on(is)&&!on(was)&&was!=='done':is==='done';
  if(hit&&!CSN.queued&&csFresh(C))CSN.queued=C;}}
function csPlay(C,done){if(CSN.on||!C)return false;const seen=SAVE.cutsSeen||(SAVE.cutsSeen=[]);if(!seen.includes(C.id))seen.push(C.id);try{persist();}catch(e){}
 const f=$('fade');const go=()=>{csBegin(JSON.parse(JSON.stringify(C)),'play');CSN.end=()=>{if(done)done();};if(f)f.style.opacity=0;};if(f){f.style.opacity=1;setTimeout(go,300);}else go();return true;}
function csCheck(dt){if(CSN.on||CSN.film||!G.started||G.paused||G.dlg||G.prison||INSIDE||DRV.car||goose.rag)return;CSN.ck=(CSN.ck||0)-dt;if(CSN.ck>0)return;CSN.ck=.4;
 for(const C of csCuts()){const T=C.trigger||{};if(T.type!=='enter')continue;if(!csFresh(C))continue;const x=T.x!=null?T.x:C.loc&&C.loc.x,z=T.z!=null?T.z:C.loc&&C.loc.z;if(x==null)continue;
  if(Math.hypot(goose.pos.x-x,goose.pos.z-z)<(T.r||6)){csPlay(C);return;}}}
// a cutscene that follows a line of dialogue plays once that conversation closes
{const _st=sayText;sayText=function(e,txt,force){const r=_st.apply(this,arguments);try{if(txt&&!CSN.on)for(const C of csCuts()){const T=C.trigger||{};if(T.type==='line'&&T.text&&String(txt).includes(T.text)&&csFresh(C))CSN.queued=C;}}catch(x){}return r;};}
{const _sd=showDlg;showDlg=function(who,text){const r=_sd.apply(this,arguments);try{if(text&&!CSN.on)for(const C of csCuts()){const T=C.trigger||{};if(T.type==='line'&&T.text&&String(text).includes(T.text)&&csFresh(C))CSN.queued=C;}}catch(x){}return r;};}
function csTick(dt){if(!CSN.film)csQuestWatch();if(CSN.queued&&!G.dlg&&!CSN.on){const C=CSN.queued;CSN.queued=null;csPlay(C);return;}csCheck(dt);}
// Dev Mode: Ctrl+Shift+C lists the cutscenes to play
document.addEventListener('keydown',e=>{if(!(S.dev&&e.ctrlKey&&e.shiftKey&&e.code==='KeyC'))return;e.preventDefault();const L=csCuts();if(!L.length){toast('<em>No cutscenes yet</em>Write one in the Story Tree, then export it to game/cutscenes.js.');return;}
 const n=prompt('Play which cutscene?\n'+L.map((c,i)=>(i+1)+'. '+c.name).join('\n'),'1');const C=L[(+n||0)-1];if(C)csPlay(C);});

/* ---------- the Story Tree's handle on all this (?film) ---------- */
window.HONK_CUT={
 ready:()=>!!(G&&GLB&&(GLB.ok||G.t>2||performance.now()>12000)),
 catalog:()=>({npcs:NPCS.filter(n=>n.name&&n.id).map(n=>({id:n.id,name:n.name,x:+n.pos.x.toFixed(1),z:+n.pos.z.toFixed(1)})),species:Object.keys(SPEC),
  wild:WILD.filter(w=>w.id&&w.name&&!w.amb).map(w=>({id:w.id,name:w.name,sp:w.sp})),clips:Object.keys(HCLIPS),walks:Object.keys(HWALKS),moods:Object.keys(AMOOD)}),
 load:C=>csLoad(JSON.parse(JSON.stringify(C))),
 begin:()=>csBegin(null,'film'),end:()=>{csLiveOff();csStop(true);},
 play:t=>{if(!CSN.on)csBegin(null,'film');if(t!=null)CSN.t=t;for(const x of CSN.tl.beats){x._h=0;x._r=0;}CSN.play=true;},pause:()=>{CSN.play=false;if(CSN.rec)return csRecStop();return null;},
 seek:t=>{if(!CSN.on)csBegin(null,'film');CSN.t=clamp(t,0,CSN.tl.len);CSN.play=false;CSN.pre=null;},
 time:()=>CSN.t,len:()=>CSN.tl?CSN.tl.len:0,timeline:()=>CSN.tl?CSN.tl.beats.map(x=>({id:x.b.id,k:x.b.k,who:x.b.who,t0:x.t0,t1:x.t1})):[],
 live:spot=>{if(!CSN.on)csBegin(null,'film');return csLive(spot);},liveOff:csLiveOff,
 rec:spot=>csRec(spot),stop:()=>csRecStop(),
 cam:()=>{const fr=CSN.fr||[];return fr.length?{x:+fr[0].toFixed(2),y:+fr[1].toFixed(2),z:+fr[2].toFixed(2),yaw:+fr[3].toFixed(3),pitch:+fr[4].toFixed(3),fov:+fr[6].toFixed(1)}:null;},
 setCut:patch=>{if(!CSN.cut)return;Object.assign(CSN.cut,JSON.parse(JSON.stringify(patch)));if(patch.cast)CSN.pre=null;if(patch.spots||patch.op||patch.cast||patch.beats){CSN.auto={};CSN.cut._auto=null;CSN.tl=csCompile(CSN.cut);csPathLines();}},
 speed:v=>{CSN.spd=v;},tiles:L=>{CSN.tiles=(L||[]).map(x=>({spot:x.spot,cv:x.cv}));CSN.tci=0;},on:f=>{CSN.cb=f;},onTake:f=>{CSN.onTake=f;},onKey:f=>{CSN.onKey=f;},
 scout:on=>{CSN.scoutOn=!!on;if(on&&!CSN.scout&&CSN.cut)csScoutInit();if(on)csLiveOff();},scoutTo:(x,z,d)=>{if(!CSN.cut)return;if(!CSN.scout)csScoutInit();CSN.scout.x=x;CSN.scout.z=z;if(d)CSN.scout.dist=d;},
 act:(key,cb)=>csActStart(key,cb),actStop:()=>csActStop(),acting:()=>!!CSN.act,mark:()=>csActMark(),
 chase:key=>{if(!CSN.on&&CSN.cut)csBegin(null,'film');csChaseSet(key);if(key){CSN.scoutOn=false;csLiveOff();}},walk:on=>{CSN.walk=!!on;if(!on)CSN.pre=null;},
 pre:()=>CSN.pre?{x:+CSN.pre.x.toFixed(2),z:+CSN.pre.z.toFixed(2),rot:+(CSN.pre.f/CS_D).toFixed(1)}:null,
 top:(x,z,half)=>csTopShot(x,z,half),
 at:(key,t)=>{const P=CSN.tl&&csPathAt(key,t);return P?{x:+P.x.toFixed(2),z:+P.z.toFixed(2),rot:+(P.f/CS_D).toFixed(1)}:null;},
 ground:(x,z)=>groundY(x,z),place:cb=>{CSN.placeCb=cb;document.body.classList.toggle('csplace',!!cb);},goose:()=>({x:+goose.pos.x.toFixed(2),z:+goose.pos.z.toFixed(2)}),
 shot:()=>{try{renderer.render(scene,camera);return renderer.domElement.toDataURL('image/jpeg',.8);}catch(e){return null;}}};
if(CSN.film){document.body.classList.add('csfilm-page');const boot=()=>{if(!G||G.started)return;$('menu').classList.add('hidden');const p=$('pause');if(p)p.classList.add('hidden');G.paused=false;G.started=true;G.t=0;};
 const st=document.createElement('style');st.textContent='body.csfilm-page #menu,body.csfilm-page #pause,body.csfilm-page #hud,body.csfilm-page #devbadge{display:none!important}body.csplace,body.csplace canvas{cursor:crosshair!important}';document.head.appendChild(st);
 setTimeout(boot,0);setInterval(()=>{if(!G.started)boot();},500);persist=function(){};}

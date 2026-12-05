/* ---------- ambient birds ---------- */
const BIRDS=[];
for(let i=0;i<7;i++){const g=new THREE.Group();const m=M(pick([0x777a80,0x8a8d93,0x5e6167]),{roughness:.9});const b=sph(.08,m,0,.1,0,g,8,6);b.scale.set(.8,.8,1.4);sph(.045,m,0,.17,.08,g,8,6);const bk=cone(.012,.04,M(0x333333),0,.165,.13,g,4);bk.rotation.x=Math.PI/2;const wl=box(.02,.05,.14,m,.07,.12,-.02,g);const wr=box(.02,.05,.14,m,-.07,.12,-.02,g);scene.add(g);
 const p={g,wl,wr,pos:V(rand(-25,25),0,rand(-18,18)),rot:rand(0,6),state:'ground',t:rand(0,3),vel:V()};if(inPond(p.pos.x,p.pos.z,1.3))p.pos.x+=25;BIRDS.push(p);}
const DUCKS=[];
for(let i=0;i<3;i++){const g=new THREE.Group();const b=sph(.16,M(0x6b5a45,{roughness:.9}),0,.06,0,g,10,8);b.scale.set(.8,.6,1.3);sph(.07,M(i?0x2f6b3b:0x6b5a45),0,.2,.15,g,8,6);const bk=box(.05,.02,.08,M(0xd8a32a),0,.19,.24,g);scene.add(g);DUCKS.push({g,a:rand(0,6),r:rand(.35,.7),sp:rand(.05,.1),flee:0});}

/* ---------- particles ---------- */
const FEATH=[];{const fg=new THREE.PlaneGeometry(.08,.16);for(let i=0;i<30;i++){const m=new THREE.Mesh(fg,new THREE.MeshStandardMaterial({color:col(0xf7f5ee),side:THREE.DoubleSide,roughness:1}));m.visible=false;scene.add(m);FEATH.push({m,vel:V(),t:0});}}
function puff(p,n=6,c){if(c===undefined)n=Math.round(n*modv('feathers'));if(n<=0)return;let k=0;for(const f of FEATH){if(f.t>0)continue;f.t=rand(1.5,2.5);f.m.visible=true;f.m.position.set(p.x,p.y+.5,p.z);f.vel.set(rand(-1.5,1.5),rand(1,2.5),rand(-1.5,1.5));if(c!==undefined)f.m.material.color.setHex(c);else f.m.material.color.copy(featherM.color);if(++k>=n)break;}}
const RIPS=[];{const rg=new THREE.RingGeometry(.85,1,32);for(let i=0;i<10;i++){const m=new THREE.Mesh(rg,new THREE.MeshBasicMaterial({color:0xdfeef0,transparent:true,opacity:0,depthWrite:false}));m.rotation.x=-Math.PI/2;scene.add(m);RIPS.push({m,t:0});}}
function ripple(x,z,s=1){const r=RIPS.find(q=>q.t<=0);if(!r)return;r.t=1.4;r.s=s;r.m.position.set(x,.06,z);}

/* ---------- audio ---------- */
let AC=null,master,wet,noiseBuf;
function initAudio(){if(AC){if(AC.state==='suspended')AC.resume();return;}try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){return;}loadSounds();
 master=AC.createGain();master.gain.value=S.vol;master.connect(AC.destination);
 noiseBuf=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
 const conv=AC.createConvolver();const ir=AC.createBuffer(2,AC.sampleRate*1.6,AC.sampleRate);for(let c=0;c<2;c++){const x=ir.getChannelData(c);for(let i=0;i<x.length;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/x.length,3);}conv.buffer=ir;
 wet=AC.createGain();wet.gain.value=0;wet.connect(conv);conv.connect(master);
 const wind=AC.createBufferSource();wind.buffer=noiseBuf;wind.loop=true;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=380;const wg=AC.createGain();wg.gain.value=.035;wind.connect(lp);lp.connect(wg);wg.connect(master);wind.start();}
function bus(pos,vol=1){const g=AC.createGain();let v=vol,pan=0;if(pos){const dx=pos.x-goose.pos.x,dz=pos.z-goose.pos.z,d=Math.hypot(dx,dz);v*=1/(1+d*d*.012);if(d>60)v=0;const ca=Math.atan2(camera.position.x-goose.pos.x,camera.position.z-goose.pos.z);const ang=Math.atan2(dx,dz);pan=-Math.sin(angD(ca+Math.PI,ang));}g.gain.value=v;
 if(AC.createStereoPanner){const p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1)*.8;g.connect(p);p.connect(master);p.connect(wet);}else{g.connect(master);g.connect(wet);}return g;}
function env(g,t,a,peak,hold,rel){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+a);g.gain.setValueAtTime(peak,t+a+hold);g.gain.exponentialRampToValueAtTime(.0001,t+a+hold+rel);}
const HONKV={classic:1,foghorn:.55,squeak:1.7,kazoo:1.25};
function sHonk(len=.3,vol=.6){if(!AC)return;{const v=SAVE.honk;const key=v==='squeak'?'honk_baby':(len>.4?'honk_long':'honk');const rate=(v==='foghorn'?.62:v==='kazoo'?1.3:1)*hoarseRate();if(playFile(key,null,vol*1.5,rate*rand(.96,1.04)))return;}const t=AC.currentTime,f=320*HONKV[SAVE.honk]*rand(.96,1.04)*hoarseRate();const out=bus(null,vol);const g=AC.createGain();env(g,t,.02,1,len,.12);
 for(const [type,mul,dt] of [['sawtooth',1,0],['square',1.005,3]]){const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f*1.2*mul,t);o.frequency.exponentialRampToValueAtTime(f*mul,t+.06);o.frequency.linearRampToValueAtTime(f*.82*mul,t+len+.1);o.detune.value=dt;
  for(const [fq,q,gn] of [[900,2,1],[2500,4,.5]]){const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=fq*(SAVE.honk==='foghorn'?.6:1);bp.Q.value=q;const gg=AC.createGain();gg.gain.value=gn;o.connect(bp);bp.connect(gg);gg.connect(g);}o.start(t);o.stop(t+len+.3);}
 g.connect(out);}
function sNoise(pos,{len=.5,type='highpass',f=2500,q=.7,vol=.4,a=.03}={}){if(!AC)return;const t=AC.currentTime;const s=AC.createBufferSource();s.buffer=noiseBuf;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();env(g,t,a,vol,len*.3,len*.7);s.connect(fl);fl.connect(g);g.connect(bus(pos));s.start(t,Math.random());s.stop(t+len+.2);}
function sTone(pos,f0,f1,len,type='sine',vol=.3,delay=0){if(!AC)return;const t=AC.currentTime+delay;const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+len);const g=AC.createGain();env(g,t,.01,vol,len*.4,len*.6);o.connect(g);g.connect(bus(pos));o.start(t);o.stop(t+len+.1);}
const sHiss=()=>{if(!playFile('hiss',null,1))sNoise(null,{len:.7,f:3000,vol:.35,a:.08});};
const sSplash=p=>{if(!playFile('splash',p,.8))sNoise(p,{len:.45,type:'lowpass',f:1200,vol:.5});};
const sFlap=()=>sNoise(null,{len:.18,type:'bandpass',f:700,q:1,vol:.25});
const sPeck=p=>sTone(p,1100,260,.06,'triangle',.35);
const sBark=p=>{if(playFile('bark',p,.9))return;sTone(p,620,260,.12,'sawtooth',.28);sNoise(p,{len:.12,type:'bandpass',f:900,q:2,vol:.3});};
const sHorn=p=>{if(playFile('carhorn',p,.8))return;sTone(p,392,380,.45,'square',.13);sTone(p,494,480,.45,'square',.11);};
const sCrash=p=>{sNoise(p,{len:.6,type:'bandpass',f:1800,q:.6,vol:.55});sTone(p,300,120,.3,'triangle',.3);};
const SND={};
async function loadSounds(){try{const r=await fetch('sounds/manifest.json');if(!r.ok)return;const m=await r.json();for(const [k,files] of Object.entries(m)){SND[k]=[];for(const f of [].concat(files)){try{const ab=await (await fetch('sounds/'+encodeURI(f))).arrayBuffer();SND[k].push(await AC.decodeAudioData(ab));}catch(e){}}}for(const k of ['engine','steps_hard','steps_grass','chainsaw_idle'])startLoop(k);}catch(e){}}
const LOOPS={};
function startLoop(k){const a=SND[k];if(!AC||!a||!a.length||LOOPS[k])return;const s=AC.createBufferSource();s.buffer=a[0];s.loop=true;const g=AC.createGain();g.gain.value=0;s.connect(g);g.connect(master);s.start();LOOPS[k]={s,g};}
function setLoop(k,v,rate){const L=LOOPS[k];if(!L)return;L.g.gain.setTargetAtTime(v,AC.currentTime,.08);if(rate)L.s.playbackRate.setTargetAtTime(rate,AC.currentTime,.2);}
function playFile(k,pos,vol=1,rate=1,idx){const a=SND[k];if(!AC||!a||!a.length)return false;const s=AC.createBufferSource();s.buffer=idx===undefined?pick(a):a[idx%a.length];s.playbackRate.value=rate;const g=AC.createGain();g.gain.value=vol;s.connect(g);g.connect(bus(pos));s.start();return true;}
const ANGRY=new Set(['stolen','annoyed','block','chainsaw','mega','alarm','rails','flat','soaked','peck','dog','escort','tree','slip']);
/* grunts: rotate through the clips, never the same one twice running, a little pitch wobble, and not a wall of them */
const GRUNT={last:{},hist:{},t:-9};
function gruntPlay(k,p,vol,rate){const a=SND[k];if(!AC||!a||!a.length)return false;const now=AC.currentTime;if(now-GRUNT.t<1.1)return true;
 const h=GRUNT.hist[k]||(GRUNT.hist[k]=[]);const opts=a.map((_,i)=>i).filter(i=>!h.includes(i));const i=opts.length?pick(opts):Math.floor(Math.random()*a.length);h.push(i);while(h.length>Math.min(3,a.length-1))h.shift();
 GRUNT.t=now;return playFile(k,p,vol*rand(.8,1),rate*rand(.9,1.1),i);}
function sVoice(p,pitch,n=2,e,txt){if(!AC)return;if(e&&txt&&!e.vkey&&e.id!=='dan'&&e.id!=='frank'&&simVoice(p,pitch,e,txt))return;if(e&&txt&&txt.length>24&&e.id!=='dan'&&e.id!=='frank'){const angry=ANGRY.has(e._k)||/!.*!|[A-Z]{5}/.test(txt);if(playFile(angry?'talk_angry':'talk',p,.85,(e.vrate||1)*rand(.95,1.06)))return;}if(e&&e.vkey&&(SND[e.vkey]||[]).length>1&&Math.random()<.55&&simVoice(p,pitch,e,txt||'hm'))return;if(e&&e.vkey&&gruntPlay(e.vkey,p,.95,e.vrate||1))return;const kind=pitch>280?'kid':pitch>190?'f':'m';if(gruntPlay('grunt_'+kind,p,.9,1))return;
 for(let i=0;i<n;i++){const t=AC.currentTime+i*.19;const o=AC.createOscillator();o.type='sawtooth';const f=pitch*rand(.85,1.15);o.frequency.setValueAtTime(f*1.2,t);o.frequency.exponentialRampToValueAtTime(f*.7,t+.16);
  const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=pitch*rand(3.5,5.5);bp.Q.value=2.2;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1500;const g=AC.createGain();env(g,t,.025,.28,.05,.12);
  o.connect(bp);bp.connect(lp);lp.connect(g);g.connect(bus(p));o.start(t);o.stop(t+.3);}}
function sMega(){if(!AC)return;if(SND.honk_long&&SND.honk_long.length){const t=AC.currentTime;const src=AC.createBufferSource();src.buffer=SND.honk_long[0];src.playbackRate.value=SAVE.honk==='foghorn'?.62:SAVE.honk==='squeak'?1.6:.92;const ws=AC.createWaveShaper();const c=new Float32Array(512);for(let i=0;i<512;i++){const x=i/256-1;c[i]=Math.tanh(x*8);}ws.curve=c;const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=500;const g=AC.createGain();g.gain.value=.55;src.connect(hp);hp.connect(ws);ws.connect(g);g.connect(bus(null,1));src.start(t+.15);sTone(null,2600,2900,.2,'sine',.07);return;}sTone(null,2600,2900,.25,'sine',.08);const t=AC.currentTime;const ws=AC.createWaveShaper();const c=new Float32Array(256);for(let i=0;i<256;i++){const x=i/128-1;c[i]=Math.tanh(x*6);}ws.curve=c;
 const out=bus(null,1);const g=AC.createGain();env(g,t+.1,.02,.6,.9,.2);ws.connect(g);g.connect(out);const f=300*HONKV[SAVE.honk];for(const ty of ['sawtooth','square']){const o=AC.createOscillator();o.type=ty;o.frequency.setValueAtTime(f*1.2,t+.1);o.frequency.linearRampToValueAtTime(f*.8,t+1.1);const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=1200;bp.Q.value=1;o.connect(bp);bp.connect(ws);o.start(t+.1);o.stop(t+1.3);}}
function sChainsaw(len=1.4){if(!AC)return;if(playFile(len>1?'chainsaw':'chainsaw_rev',goose.pos,1))return;const t=AC.currentTime;const o=AC.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(70,t);o.frequency.linearRampToValueAtTime(140,t+.3);o.frequency.setValueAtTime(140,t+len-.2);o.frequency.linearRampToValueAtTime(80,t+len);
 const lfo=AC.createOscillator();lfo.frequency.value=32;const lg=AC.createGain();lg.gain.value=14;lfo.connect(lg);lg.connect(o.frequency);const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.8;const g=AC.createGain();env(g,t,.05,.35,len-.25,.2);o.connect(bp);bp.connect(g);g.connect(bus(goose.pos));o.start(t);lfo.start(t);o.stop(t+len+.1);lfo.stop(t+len+.1);sNoise(goose.pos,{len,type:'bandpass',f:3000,q:.7,vol:.15});}
function sAlarm(p){for(let i=0;i<14;i++){sTone(p,i%2?880:660,i%2?880:660,.22,'square',.07,i*.42);}}
function sPopTire(p){if(playFile('pop',p,1))return;sNoise(p,{len:.15,type:'lowpass',f:3000,vol:.8,a:.002});sNoise(p,{len:1.4,type:'highpass',f:4000,vol:.2});}
function sTimber(p){if(playFile('treefall',p,1))return;sTone(p,90,60,1.2,'sawtooth',.15);setTimeout(()=>{sNoise(p,{len:1,type:'lowpass',f:500,vol:.9});sTone(p,80,40,.6,'triangle',.5);},900);}
const sChirp=p=>{for(let i=0;i<3;i++)sTone(p,rand(3000,4200),rand(4200,5200),.07,'sine',.05,i*.1);};
const sFanfare=()=>{[523,659,784,1046].forEach((f,i)=>sTone(null,f,f,.35,'triangle',.18,i*.12));};
const sPop=()=>sTone(null,500,900,.08,'sine',.2);

/* ---------- UI helpers ---------- */
const ENTS=[];
function sayText(e,txt,force){if(!txt||(!force&&e.sayCD>0))return;e.sayCD=2.2;e.bubbleT=Math.max(2.6,txt.length*.06);if(!e.bub){e.bub=document.createElement('div');e.bub.className='bub';e.bub.innerHTML='<b></b><span></span>';$('bubbles').appendChild(e.bub);ENTS.push(e);}
 e.bub.firstChild.textContent=e.name||'';e.bub.lastChild.textContent=txt;e.bub.style.display='block';if(e.pos&&!e.isFriend&&e!==DOG)sVoice(e.pos,e.voice||140,clamp(Math.round(txt.length/16),1,3),e,txt);e._k=null;}
function say(e,k,force){e._k=k;const a=(e.lines&&e.lines[k])||(e.isFriend||e.parked||e.lane||e.tr?null:GEN[k]);if(a&&a.length){const cd=e.sayCD;sayText(e,pick(a),force);if(force||!(cd>0))humanSay(e,k);}}
const _p=V();
function updBubbles(dt){for(const e of ENTS){if(e.bubbleT<=0){e.bub.style.display='none';continue;}e.bubbleT-=dt;const p=e.pos;_p.set(p.x,(p.y||0)+(e.h2||e.h||1.8)+.45,p.z);const dd=camera.position.distanceTo(_p);_p.project(camera);if(_p.z>1||dd>55||Math.abs(_p.x)>1.1||Math.abs(_p.y)>1.1){e.bub.style.display='none';continue;}e.bub.style.display='block';e.bub.style.left=((_p.x+1)/2*innerWidth)+'px';e.bub.style.top=((1-_p.y)/2*innerHeight)+'px';e.bub.style.opacity=clamp(e.bubbleT*2,0,1)*clamp(1.6-dd/40,.3,1);}}
function toast(html,cls=''){const post=cls==='post';const f=$(post?'chatfeed':'feed');const d=document.createElement('div');d.className='toast panel '+cls;d.innerHTML=relabel(html);if(post)f.append(d);else f.prepend(d);while(f.children.length>(post?2:4))(post?f.firstChild:f.lastChild).remove();setTimeout(()=>d.remove(),cls==='post'?5000:4200);}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let bannerT=0;function banner(small,title,sub){$('bsmall').textContent=small;$('btitle').textContent=title;$('bsub').textContent=sub||'';$('banner').classList.add('show');bannerT=4;}
const POSTS=[];
function post(author,text,force){const tm=fmtTime(G.time);POSTS.unshift({author,text,tm});if(POSTS.length>40)POSTS.pop();
 // still saved to the Neighborhood feed tab; only shown in the corner when it matters
 const aboutGoose=/goose|bird|honk|feather|waterfowl/i.test(author+' '+text);if(!force&&aboutGoose&&G.level<3)return;
 if(!force&&G.level<3){if(G.t<(G.postCD||0))return;G.postCD=G.t+25;}toast(`<em>${esc(author)}</em>${esc(text)}`,'post');}


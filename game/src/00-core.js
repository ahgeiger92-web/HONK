(()=>{
'use strict';
/* the town and every room are built from a fixed seed, so a layout is the same on every load; 30-health hands Math.random back for play */
function seededRand(key){let h=1779033703^String(key).length;for(const ch of String(key)){h=Math.imul(h^ch.charCodeAt(0),3432918353);h=h<<13|h>>>19;}let s=h>>>0;return ()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function withSeed(key,fn){const r=Math.random;Math.random=seededRand(key);try{return fn();}finally{Math.random=r;}}
const TRUE_RANDOM=Math.random;Math.random=seededRand('westhaven');
const $=id=>document.getElementById(id);
function fail(m){let e=$('err');if(!e){e=document.createElement('div');e.id='err';document.body.appendChild(e);}e.textContent='Something went wrong in the game: '+m;}
if(typeof THREE==='undefined'){$('loadnote').textContent='The 3D engine could not load. Check your connection and reload the page.';$('bNew').disabled=true;return;}
window.addEventListener('error',e=>fail(e.message));

/* ---------- helpers ---------- */
const rand=(a,b)=>a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const angD=(a,b)=>{let d=(b-a)%(Math.PI*2);if(d>Math.PI)d-=Math.PI*2;if(d<-Math.PI)d+=Math.PI*2;return d;};
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const col=h=>new THREE.Color(h).convertSRGBToLinear();
const approach=(v,t,s)=>v<t?Math.min(t,v+s):Math.max(t,v-s);

/* ---------- settings & save ---------- */
const S={sens:1,dist:6,vol:0.8,inv:false,shadow:true,hi:true,gfx:null,fps:false};
let SAVE={done:[],found:[],equip:{},feather:'white',honk:'classic'};
try{const s=JSON.parse(localStorage.getItem('honk-save')||'null');if(s)SAVE=Object.assign(SAVE,s);if(!Array.isArray(SAVE.found))SAVE.found=[];const st=JSON.parse(localStorage.getItem('honk-settings')||'null');if(st)Object.assign(S,st);}catch(e){}
/* mods: player-tunable rules. Defaults are what the game was tuned for. */
const MODDEF={tiredSlow:1,tireRate:1,feathers:.35,gsize:1,gspeed:1,grav:1,flap:1,dmg:1,hunger:1,honk:1,honkBlast:0,confetti:0,menace:1,cops:1,wspd:1,bigHead:1,carSpeed:1,fuel:0,carFrag:1,prices:1,bread:1,cash:1,skill:1,weather:0,clock:0,dayLen:1,ragdoll:0,unlocked:.1};
function modv(k){const m=SAVE.mods;return m&&m[k]!=null?m[k]:MODDEF[k];}
function persist(){try{localStorage.setItem('honk-save',JSON.stringify(SAVE));localStorage.setItem('honk-settings',JSON.stringify(S));}catch(e){}}

/* ---------- renderer ---------- */
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(55,1,0.1,420);
/* which GPU the browser gave us; software rendering means "Low" by default */
const GPU=(()=>{try{const gl=renderer.getContext();const d=gl.getExtension('WEBGL_debug_renderer_info');const n=d?gl.getParameter(d.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);const soft=/swiftshader|llvmpipe|software|basic render/i.test(n);const integ=/intel|uhd|iris|hd graphics|vega [0-9]? ?graphics|radeon\(tm\) graphics|mali|adreno|apple m/i.test(n);return {name:String(n||'unknown').replace(/ANGLE \((.*)\)/,'$1').slice(0,90),soft,integ};}catch(e){return {name:'unknown',soft:false,integ:false};}})();
if(!S.gfx)S.gfx=GPU.soft?'low':GPU.integ?'medium':'high';
function gfxScale(){return S.gfx==='low'?.6:S.gfx==='medium'?.85:1;}
function resize(){const base=S.gfx==='high'?Math.min(Math.max(devicePixelRatio||1,S.hi?1.5:1),S.hi?2:1):Math.min(devicePixelRatio||1,1)*gfxScale();renderer.setPixelRatio(base);renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
const maxAniso=renderer.capabilities.getMaxAnisotropy();

/* ---------- textures ---------- */
function ctex(w,h,fn,wrap=true){const K=S.hi&&w*h>=128*128?2:1;const c=document.createElement('canvas');c.width=w*K;c.height=h*K;const g=c.getContext('2d');g._k=K;if(K>1)g.scale(K,K);fn(g,w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=maxAniso;if(wrap)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function speckle(g,w,h,base,cols,n,smax=3,alpha=.5){const k=g._k||1;n*=k*k;g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.globalAlpha=Math.random()*alpha;g.fillStyle=cols[i%cols.length];const s=(1+Math.random()*smax)/k;g.fillRect(Math.random()*w,Math.random()*h,s,s);}g.globalAlpha=1;}
const TX={
 grass:ctex(512,512,(g,w,h)=>{speckle(g,w,h,'#5c8a3a',['#4c772f','#6d9a45','#7aa64e','#446c29','#88aa58'],9000,3);g.lineWidth=1;for(let i=0;i<6000;i++){g.strokeStyle=pick(['#527d33','#76a24a','#3e6526','#91b360']);g.globalAlpha=.45;const x=Math.random()*w,y=Math.random()*h;g.beginPath();g.moveTo(x,y);g.lineTo(x+rand(-2,2),y-rand(3,8));g.stroke();}g.globalAlpha=1;}),
 asphalt:ctex(512,512,(g,w,h)=>{speckle(g,w,h,'#3c3e41',['#2e3033','#4a4c50','#57595d','#27282a'],18000,2,.6);g.globalAlpha=.08;for(let i=0;i<18;i++){g.fillStyle='#000';g.beginPath();g.ellipse(Math.random()*w,Math.random()*h,rand(20,70),rand(8,30),Math.random()*3,0,7);g.fill();}g.globalAlpha=1;}),
 concrete:ctex(256,256,(g,w,h)=>{speckle(g,w,h,'#bcb7ac',['#aaa598','#c8c3b8','#9e998e'],5000,2);g.strokeStyle='rgba(70,65,60,.35)';g.lineWidth=3;g.strokeRect(0,0,w,h);}),
 siding:ctex(256,256,(g,w,h)=>{g.fillStyle='#f4f4f2';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16){const gr=g.createLinearGradient(0,y,0,y+16);gr.addColorStop(0,'rgba(0,0,0,.18)');gr.addColorStop(.25,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(255,255,255,.05)');g.fillStyle=gr;g.fillRect(0,y,w,16);}speckle(g,0,0,'',[''],0);}),
 roof:ctex(256,256,(g,w,h)=>{g.fillStyle='#8a8a8a';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=14){for(let x=-(y/14%2)*16;x<w;x+=32){g.fillStyle=`rgba(${rand(90,140)|0},${rand(90,140)|0},${rand(90,140)|0},.5)`;g.fillRect(x+1,y+1,30,12);}g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,y+12,w,2);}}),
 brick:ctex(256,256,(g,w,h)=>{g.fillStyle='#d8d2c6';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=16)for(let x=-(y/16%2)*24;x<w;x+=48){g.fillStyle=`hsl(${rand(8,18)},${rand(35,50)}%,${rand(32,42)}%)`;g.fillRect(x+2,y+2,44,12);}}),
 tile:ctex(256,256,(g,w,h)=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)%2?'#e9e6df':'#dcd8cf';g.fillRect(x*64,y*64,64,64);}g.strokeStyle='rgba(0,0,0,.12)';for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*64,0);g.lineTo(i*64,h);g.moveTo(0,i*64);g.lineTo(w,i*64);g.stroke();}}),
 feather:ctex(256,256,(g,w,h)=>{g.fillStyle='#f6f4ee';g.fillRect(0,0,w,h);for(let y=0;y<h+16;y+=11)for(let x=-(y/11%2)*9;x<w+18;x+=18){g.strokeStyle='rgba(150,140,125,.28)';g.lineWidth=1.4;g.beginPath();g.arc(x,y,9,0.15*Math.PI,0.85*Math.PI);g.stroke();g.strokeStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(x,y-2,7,0.25*Math.PI,0.75*Math.PI);g.stroke();}}),
 leaves:ctex(256,256,(g,w,h)=>{speckle(g,w,h,'#3f6b2a',['#2f5520','#55853a','#6a9a46','#264617'],7000,5,.8);}),
 water:ctex(256,256,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<260;i++){const x=Math.random()*w,y=Math.random()*h,r=rand(6,26);const gr=g.createRadialGradient(x,y,0,x,y,r);const v=Math.random()<.5?255:0;gr.addColorStop(0,`rgba(${v},${v},${v},.22)`);gr.addColorStop(1,'rgba(128,128,128,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);}}),
 office:ctex(256,512,(g,w,h)=>{g.fillStyle='#5d6670';g.fillRect(0,0,w,h);for(let y=8;y<h;y+=36)for(let x=8;x<w;x+=31){const lit=Math.random()<.45;g.fillStyle=lit?'#e9d9a6':'#20303e';g.fillRect(x,y,24,26);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x,y,24,6);}}),
};
/* normal maps from texture brightness: mortar lines, siding laps, shingles, road grain catch the sun */
const NMAP=new Map();
function normalFrom(tex,str,invert){const src=tex.image,w=src.width,h=src.height,d=src.getContext('2d').getImageData(0,0,w,h).data,H=new Float32Array(w*h);
 for(let i=0;i<w*h;i++){const l=(d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11)/255;H[i]=invert?1-l:l;}
 const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),o=g.createImageData(w,h),od=o.data,at=(x,y)=>H[((y+h)%h)*w+((x+w)%w)];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(at(x+1,y-1)+2*at(x+1,y)+at(x+1,y+1))-(at(x-1,y-1)+2*at(x-1,y)+at(x-1,y+1)),dy=(at(x-1,y+1)+2*at(x,y+1)+at(x+1,y+1))-(at(x-1,y-1)+2*at(x,y-1)+at(x+1,y-1));
  let nx=-dx*str,ny=dy*str,nz=1;const l=Math.hypot(nx,ny,nz);const i=(y*w+x)*4;od[i]=(nx/l*.5+.5)*255;od[i+1]=(ny/l*.5+.5)*255;od[i+2]=(nz/l*.5+.5)*255;od[i+3]=255;}
 g.putImageData(o,0,0);const t=new THREE.CanvasTexture(c);t.anisotropy=maxAniso;t.wrapS=t.wrapT=THREE.RepeatWrapping;return t;}
function applyNormalMaps(){if(!S.hi)return;const spec=[['brick',2.2,true,.9],['siding',3,false,.8],['roof',2.4,false,.9],['asphalt',1.4,false,.55],['concrete',1.2,false,.5],['tile',1.5,false,.4],['grass',1.1,false,.45]];
 for(const [k,str,inv,sc] of spec){if(TX[k])NMAP.set(TX[k].image,{t:normalFrom(TX[k],str,inv),sc});}
 const seen=new Set();scene.traverse(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material]){if(!m||seen.has(m)||!m.map||m.normalMap)continue;seen.add(m);const e=NMAP.get(m.map.image);if(e){m.normalMap=e.t;m.normalScale.set(e.sc,e.sc);m.needsUpdate=true;}}});}
const winTex=ctex(64,64,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#9fb6c4');gr.addColorStop(.5,'#3d5566');gr.addColorStop(1,'#22313b');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#f2f0ea';g.fillRect(0,0,w,4);g.fillRect(0,h-4,w,4);g.fillRect(0,0,4,h);g.fillRect(w-4,0,4,h);g.fillRect(w/2-2,0,4,h);g.fillRect(0,h/2-2,w,4);},false);
function plaidTex(a,b,c){return ctex(128,128,(g,w,h)=>{g.fillStyle=a;g.fillRect(0,0,w,h);g.globalAlpha=.55;g.fillStyle=b;for(let i=0;i<w;i+=32){g.fillRect(i,0,12,h);g.fillRect(0,i,w,12);}g.globalAlpha=.8;g.fillStyle=c;for(let i=0;i<w;i+=32){g.fillRect(i+20,0,3,h);g.fillRect(0,i+20,w,3);}g.globalAlpha=1;});}
function floralTex(){return ctex(128,128,(g,w,h)=>{g.fillStyle='#f3efe6';g.fillRect(0,0,w,h);for(let i=0;i<40;i++){const x=Math.random()*w,y=Math.random()*h;g.fillStyle=pick(['#9b6fd1','#e07aa8','#6aa0d8','#f2b84b']);for(let k=0;k<5;k++){g.beginPath();g.arc(x+Math.cos(k*1.26)*4,y+Math.sin(k*1.26)*4,3,0,7);g.fill();}g.fillStyle='#5f9e5a';g.fillRect(x+4,y+2,5,2);}});}
function tankTex(){const t=ctex(256,128,(g,w,h)=>{g.fillStyle='#1d1d1f';g.fillRect(0,0,w,h);g.fillStyle='#e8a33a';g.font='900 40px Impact, Arial';g.textAlign='center';g.fillText('T-BONE',w/2,52);g.beginPath();g.moveTo(w/2+6,62);g.lineTo(w/2-14,96);g.lineTo(w/2,96);g.lineTo(w/2-8,122);g.lineTo(w/2+16,84);g.lineTo(w/2+2,84);g.closePath();g.fill();});t.offset.x=.5;return t;}
/* a lettered sign shows its paint from behind, not its words backwards */
const SIGNBK={};function signBack(m){const mat=m.material,bg=mat.map.signBg;mat.side=THREE.FrontSide;const k=bg+'|'+mat.roughness;const bm=SIGNBK[k]||(SIGNBK[k]=new THREE.MeshStandardMaterial({color:new THREE.Color(bg).multiplyScalar(.8),roughness:mat.roughness,side:THREE.BackSide}));const b=new THREE.Mesh(m.geometry,bm);b.receiveShadow=true;m.add(b);return b;}
function signTex(text,bg,fg,w=1024,h=160,font='bold 96px Inter, Arial'){/* a business with a brand (00c-brands) gets its own face, board and logo */const bt=brandTex(text,bg,fg,w,h);if(bt)return bt;const t=ctex(w,h,(g)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=font;/* a long name shrinks to fit its board instead of running off both ends */const tw=g.measureText(text).width,mw=w*.93;if(tw>mw)g.font=font.replace(/(\d+(?:\.\d+)?)px/,(m,n)=>Math.floor(n*mw/tw)+'px');g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+4);},false);t.signBg=bg;return t;}
function scaleUV(geo,sx,sy){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*sx,uv.getY(i)*sy);uv.needsUpdate=true;return geo;}

/* ---------- materials & mesh helpers ---------- */
const MC={};
function M(hex,o={}){const k=hex+'|'+JSON.stringify(o);if(MC[k])return MC[k];const p=Object.assign({roughness:.8,metalness:0},o);delete p.emi;const m=new THREE.MeshStandardMaterial(p);m.color=col(hex);if(o.emi!==undefined){m.emissive=col(o.emi);m.emissiveIntensity=o.emissiveIntensity||1;}return MC[k]=m;}
function mesh(geo,mat,x=0,y=0,z=0,parent=scene,cast=true){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);if(mat&&mat.side===THREE.DoubleSide&&mat.map&&mat.map.signBg)signBack(m);return m;}
const box=(w,h,d,mat,x,y,z,p,c)=>mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,p,c);
const cyl=(rt,rb,h,mat,x,y,z,p,seg=14)=>mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat,x,y,z,p);
const sph=(r,mat,x,y,z,p,ws=16,hs=12)=>mesh(new THREE.SphereGeometry(r,ws,hs),mat,x,y,z,p);
const cone=(r,h,mat,x,y,z,p,seg=14)=>mesh(new THREE.ConeGeometry(r,h,seg),mat,x,y,z,p);

/* ---------- instancing ---------- */
const INST={};const _o3=new THREE.Object3D();
function inst(key,geo,mat,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,color){if(!INST[key])INST[key]={geo,mat,list:[]};_o3.position.set(x,y,z);_o3.rotation.set(rx,ry,rz);_o3.scale.set(sx,sy,sz);_o3.updateMatrix();INST[key].list.push({m:_o3.matrix.clone(),c:color});return {d:INST[key],i:INST[key].list.length-1};}
function buildInst(){for(const k in INST){const d=INST[k];if(d.im)continue;const im=new THREE.InstancedMesh(d.geo,d.mat,d.list.length);d.im=im;d.list.forEach((e,i)=>{im.setMatrixAt(i,e.m);if(e.c!==undefined)im.setColorAt(i,col(e.c));});im.castShadow=true;im.receiveShadow=true;im.frustumCulled=false;if(im.instanceColor)im.instanceColor.needsUpdate=true;scene.add(im);}}
const GEO={ico:new THREE.IcosahedronGeometry(1,1),trunk:new THREE.CylinderGeometry(.16,.24,2.6,8),reed:new THREE.CylinderGeometry(.015,.02,1,5),tail:new THREE.CylinderGeometry(.035,.035,.22,6),rock:new THREE.DodecahedronGeometry(1,0),box:new THREE.BoxGeometry(1,1,1),cyl:new THREE.CylinderGeometry(1,1,1,10)};

/* ---------- lighting & sky ---------- */
const hemi=new THREE.HemisphereLight(0xffffff,0xffffff,.6);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.castShadow=true;sun.shadow.mapSize.set(S.hi?4096:2048,S.hi?4096:2048);
Object.assign(sun.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:1,far:220});sun.shadow.bias=-.0004;sun.shadow.normalBias=.04;
scene.add(sun,sun.target);
const skyU={top:{value:new THREE.Color(0x4f86d0)},bot:{value:new THREE.Color(0xdbe7ee)},sunDir:{value:V(0,1,0)},sunCol:{value:new THREE.Color(0xfff2d6)}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(320,32,16),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 vp;void main(){vp=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
 fragmentShader:'uniform vec3 top;uniform vec3 bot;uniform vec3 sunDir;uniform vec3 sunCol;varying vec3 vp;void main(){float h=clamp(vp.y*1.4+0.08,0.0,1.0);vec3 c=mix(bot,top,pow(h,0.6));float s=max(dot(normalize(vp),normalize(sunDir)),0.0);c+=sunCol*(pow(s,600.0)*1.5+pow(s,8.0)*0.18);gl_FragColor=vec4(c,1.0);}'}));
sky.renderOrder=-1;scene.add(sky);
scene.fog=new THREE.Fog(0xdbe7ee,80,300);
// environment map for reflections
{const pm=new THREE.PMREMGenerator(renderer);const es=new THREE.Scene();es.add(sky.clone());scene.environment=pm.fromScene(es,0.04).texture;}


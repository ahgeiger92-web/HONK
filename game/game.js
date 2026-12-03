(()=>{
'use strict';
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
function signTex(text,bg,fg,w=1024,h=160,font='bold 96px Inter, Arial'){return ctex(w,h,(g)=>{g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=fg;g.font=font;g.textAlign='center';g.textBaseline='middle';g.fillText(text,w/2,h/2+4);},false);}
function scaleUV(geo,sx,sy){const uv=geo.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*sx,uv.getY(i)*sy);uv.needsUpdate=true;return geo;}

/* ---------- materials & mesh helpers ---------- */
const MC={};
function M(hex,o={}){const k=hex+'|'+JSON.stringify(o);if(MC[k])return MC[k];const p=Object.assign({roughness:.8,metalness:0},o);delete p.emi;const m=new THREE.MeshStandardMaterial(p);m.color=col(hex);if(o.emi!==undefined){m.emissive=col(o.emi);m.emissiveIntensity=o.emissiveIntensity||1;}return MC[k]=m;}
function mesh(geo,mat,x=0,y=0,z=0,parent=scene,cast=true){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m;}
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

/* ---------- world layout ---------- */
const RX=36,RZ=26,RW=7;
const POND={x:-6,z:2,rx:10,rz:6.5};
const NEST={x:POND.x-POND.rx-2.3,z:POND.z};
const STORE={x0:8,x1:30,z0:37,z1:51};
const CL=[];const blockers=[];
function addCol(x0,x1,z0,z1,h=10){const c={x0,x1,z0,z1,h};CL.push(c);return c;}
function addKnock(c,info){c.knock=info;c.h0=c.h;c.noStand=true;return c;}
const inRect=(x,z,hx,hz)=>Math.abs(x)<hx&&Math.abs(z)<hz;
function inPond(x,z,m=1){const a=(x-POND.x)/POND.rx,b=(z-POND.z)/POND.rz;return a*a+b*b<m;}
function onRing(x,z){return inRect(x,z,RX+RW/2,RZ+RW/2)&&!inRect(x,z,RX-RW/2,RZ-RW/2);}
/* ---------- greater Westhaven road network ---------- */
const OX=150,OZ=120,EDGE_X=OX+26,EDGE_Z=OZ+26;
const RSEG=[['h',-OZ,-OX,OX],['h',OZ,-OX,OX],['v',-OX,-OZ,OZ],['v',OX,-OZ,OZ],['h',-26,36,OX],['h',-26,-OX,-36],['h',26,-OX,-36],['v',36,-OZ,-26],['v',-60,26,OZ],['h',-70,36,OX],['v',90,-OZ,OZ],['h',75,-60,OX]];
const RRECT=RSEG.map(s=>s[0]==='h'?{x0:s[2]-RW/2,x1:s[3]+RW/2,z0:s[1]-RW/2,z1:s[1]+RW/2}:{x0:s[1]-RW/2,x1:s[1]+RW/2,z0:s[2]-RW/2,z1:s[3]+RW/2});
function onNewRoad(x,z,m=0){for(const r of RRECT)if(x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m)return true;return false;}
const OCC=[];function occupy(x0,x1,z0,z1){OCC.push({x0,x1,z0,z1});}
function occupied(x,z,m=0){for(const r of OCC)if(x>r.x0-m&&x<r.x1+m&&z>r.z0-m&&z<r.z1+m)return true;return false;}
// the original town block counts as occupied for scenery
occupy(-62,64,-48,54);

function onRoad(x,z){return onRing(x,z)||onNewRoad(x,z);}
function onWalk(x,z){return (inRect(x,z,RX+RW/2+2,RZ+RW/2+2)&&!inRect(x,z,RX+RW/2,RZ+RW/2))||(inRect(x,z,RX-RW/2,RZ-RW/2)&&!inRect(x,z,RX-RW/2-2,RZ-RW/2-2));}
function inStore(x,z){return x>STORE.x0+.2&&x<STORE.x1-.2&&z>STORE.z0+.2&&z<STORE.z1-.2;}
function groundY(x,z){if(inPond(x,z,.93))return -.3;if(onWalk(x,z))return .1;return 0;}
const HEDGES=[];const PLAT=[];
function colTop(c,x,z){return c.top?c.top(x,z):c.h;}
function surfaceY(x,z,y){let g=groundY(x,z);for(const c of CL){if(c.h<=0||c.noStand)continue;if(x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1){const t=colTop(c,x,z);if(y>=t-.4&&t>g)g=t;}}for(const p of PLAT){if(x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1&&y>=p.y-.4&&p.y>g)g=p.y;}return g;}

// ground
// ground: flat where people play, rolling hills past the edge of town; lawn colour varies in soft patches
function hillH(x,z){const out=Math.max(Math.abs(x)-(EDGE_X+14),Math.abs(z)-(EDGE_Z+14),0);if(out<=0)return 0;
 const n=.5+.5*Math.sin(x*.021+Math.cos(z*.017)*1.7)*Math.cos(z*.024-x*.008),m=.5+.5*Math.sin(x*.055+z*.031)*Math.sin(z*.06-x*.02);
 return (1-Math.exp(-out/38))*(9+26*n)+m*Math.min(out,40)*.08;}
{const N=220,g=new THREE.PlaneGeometry(800,800,N,N);g.rotateX(-Math.PI/2);scaleUV(g,160,160);const p=g.attributes.position,c=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),h=hillH(x,z);p.setY(i,h);
  const t=.5+.5*Math.sin(x*.045+Math.sin(z*.038)*2.2)*Math.sin(z*.051-x*.019),u=.5+.5*Math.sin(x*.13+z*.11);
  const k=.86+t*.2+u*.05,y=h>0?Math.min(1,h/25):0;c[i*3]=k*(1.02-t*.08)*(1-y*.12);c[i*3+1]=k*(1-y*.04);c[i*3+2]=k*(.9+t*.06)*(1-y*.1);}
 g.setAttribute('color',new THREE.BufferAttribute(c,3));g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({map:TX.grass,roughness:1,vertexColors:true});const gr=mesh(g,m,0,0,0,scene,false);gr.receiveShadow=true;
 // far mountains: big flat-shaded cones, mostly swallowed by fog so they read as silhouettes
 // far mountains: noisy, ridged cones with snow on the tall ones; fog turns them into layered silhouettes
 const mtM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true}),rock=[[.37,.45,.41],[.42,.49,.46],[.47,.52,.5]];
 for(let i=0;i<26;i++){const a=i/26*Math.PI*2+Math.sin(i*7.3)*.1,r=335+Math.sin(i*3.1)*35,ht=38+((i*37)%6)*13,rad=65+((i*53)%5)*16;
  const cg=new THREE.ConeGeometry(1,1,14,7).toNonIndexed(),q=cg.attributes.position,cc=new Float32Array(q.count*3),base=rock[i%3];
  for(let j=0;j<q.count;j++){const x=q.getX(j),y=q.getY(j)+.5,z=q.getZ(j),an=Math.atan2(z,x);const n=1+.22*Math.sin(an*3+i)+.12*Math.sin(an*7+i*2)+.08*Math.sin(y*9+an*5);
   const top=Math.pow(1-y,1.15);q.setXYZ(j,Math.cos(an)*Math.hypot(x,z)*n*rad*(i%2?1.25:1),(y*(1+.1*Math.sin(an*4+i)))*ht,Math.sin(an)*Math.hypot(x,z)*n*rad);
   const snow=ht>80&&y>.72?1:0,sh=.92+.16*Math.sin(an*5+y*6);for(let c=0;c<3;c++)cc[j*3+c]=snow?.93:base[c]*sh*(1-top*.05);}
  cg.setAttribute('color',new THREE.BufferAttribute(cc,3));cg.computeVertexNormals();const mt=mesh(cg,mtM,Math.cos(a)*r,-8,Math.sin(a)*r,scene,false);mt.rotation.y=i*1.7;mt.receiveShadow=false;mt.castShadow=false;}}

// roads
const asph=new THREE.MeshStandardMaterial({map:TX.asphalt,roughness:.92,color:col(0xffffff)});
function strip(x0,x1,z0,z1,y,mat,uvs,h){const w=x1-x0,d=z1-z0;let m;if(h){const g=new THREE.BoxGeometry(w,h,d);scaleUV(g,w/uvs,d/uvs);m=mesh(g,mat,(x0+x1)/2,h/2,(z0+z1)/2,scene,false);}else{const g=new THREE.PlaneGeometry(w,d);scaleUV(g,w/uvs,d/uvs);m=mesh(g,mat,(x0+x1)/2,y,(z0+z1)/2,scene,false);m.rotation.x=-Math.PI/2;}return m;}
{const o=RW/2;strip(-RX-o,RX+o,-RZ-o,-RZ+o,.012,asph,8);strip(-RX-o,RX+o,RZ-o,RZ+o,.012,asph,8);strip(-RX-o,-RX+o,-RZ+o,RZ-o,.012,asph,8);strip(RX-o,RX+o,-RZ+o,RZ-o,.012,asph,8);
 const conc=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xffffff)});
 const A=RX+o,B=RZ+o,a=RX-o,b=RZ-o;
 strip(-A-2,A+2,-B-2,-B,0,conc,2,.1);strip(-A-2,A+2,B,B+2,0,conc,2,.1);strip(-A-2,-A,-B,B,0,conc,2,.1);strip(A,A+2,-B,B,0,conc,2,.1);
 strip(-a,a,-b,-b+2,0,conc,2,.1);strip(-a,a,b-2,b,0,conc,2,.1);strip(-a,-a+2,-b+2,b-2,0,conc,2,.1);strip(a-2,a,-b+2,b-2,0,conc,2,.1);
 // park paths
 const path=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xd8cdb8)});
 strip(10,a-2,-3.9,-2.1,.015,path,2);
 strip(-a+2,NEST.x+2,2.1,3.9,.015,path,2);
 // lot
 strip(31.5,52,32,52,.012,asph,8);strip(41.5,46,-9,9,.014,conc,2);strip(8,31.5,31.5,37,.014,conc,2);
}
// road markings
{const yel=M(0xe8c547,{roughness:.6}),wht=M(0xf2f2ee,{roughness:.6});
 const dash=new THREE.PlaneGeometry(.14,1.8);const pts=[];
 for(let x=-RX+4;x<=RX-4;x+=4){pts.push([x,-RZ,Math.PI/2]);pts.push([x,RZ,Math.PI/2]);}
 for(let z=-RZ+4;z<=RZ-4;z+=4){pts.push([-RX,z,0]);pts.push([RX,z,0]);}
 const im=new THREE.InstancedMesh(dash,yel,pts.length);const o=new THREE.Object3D();
 pts.forEach((p,i)=>{o.position.set(p[0],.02,p[1]);o.rotation.set(-Math.PI/2,0,p[2]);o.updateMatrix();im.setMatrixAt(i,o.matrix);});scene.add(im);
 // crosswalks
 const cw=[];for(let i=0;i<9;i++){const off=-RW/2+.55+i*.74;cw.push([24,-RZ+off,1]);cw.push([-24,RZ+off,1]);cw.push([RX+off,0,0]);}
 const zg=new THREE.PlaneGeometry(.42,2.8);const im2=new THREE.InstancedMesh(zg,wht,cw.length);
 cw.forEach((p,i)=>{o.position.set(p[0],.02,p[1]);o.rotation.set(-Math.PI/2,0,p[2]?Math.PI/2:0);o.updateMatrix();im2.setMatrixAt(i,o.matrix);});scene.add(im2);
}

/* ---------- houses ---------- */
const windowMats=[];
function winMat(){const m=new THREE.MeshStandardMaterial({map:winTex,roughness:.15,metalness:.3,emissive:col(0xffd48a),emissiveIntensity:0});windowMats.push(m);return m;}
const sharedWin=winMat();
const HOUSES=[];
/* house styles: chosen from a hash of the lot position so a lot always looks the same.
   ranch or two-storey, gable or hip roof, siding / brick / stucco, small stoop or full-width porch, flower beds and bushes. */
const HSTYLE={sid:[0x9fbdd1,0xcfd9a8,0xead48c,0xa8c4a2,0xd8ae84,0xb9c6cf,0xf1eee6,0x96bab1,0xdcb3a9,0x8c9a72,0xe6e0cf,0xc3a3c4,0x7f9fb8],brick:[0xc98a74,0xb0705c,0xd4a088,0x9a6a5a],stucco:[0xe8d6b0,0xdcc29a,0xf0e2c8,0xd9c9b2,0xe9c9a8],
 roof:[0x3b3f46,0x5a3a2a,0x7a2e2b,0x2f4a3a,0x4a5866,0x6b6158,0x2a2d33,0x8a5a3a],shut:[0x2c3a46,0x3d5a3a,0x6b2a2a,0x1f2a36,0xf4f2ec,0x5a4632]};
function hrand(a,b,k){const v=Math.sin(a*12.9898+b*78.233+k*37.719)*43758.5453;return v-Math.floor(v);}
GEO.flower=new THREE.IcosahedronGeometry(1,0);GEO.tuft=new THREE.ConeGeometry(1,1,4,1);GEO.pine=new THREE.ConeGeometry(1,1.6,9,1);
const flowerM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7}),bushM=new THREE.MeshStandardMaterial({map:TX.leaves,color:0xffffff,roughness:.95}),tuftM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95,flatShading:true});
const FLOWERC=[0xf2f2f2,0xf6d14a,0xb06ad6,0xf07aa6,0xe84a3c,0xf29a3a,0x7a9ef2];
// flowers: on a green stem, never on pavement
function paved(x,z){return onRoad(x,z)||onWalk(x,z)||onNewRoad(x,z,2.4);}
function flowerAt(x,z,n,spread,seed){for(let i=0;i<n;i++){const r=hrand(x+i,z,seed);const s=.05+r*.04;const fx=x+(hrand(x,z+i,seed+1)-.5)*spread,fz=z+(hrand(z,x+i,seed+2)-.5)*spread*.6,fy=.14+r*.12;if(paved(fx,fz))continue;
 inst('flower',GEO.flower,flowerM,fx,fy,fz,r*3,0,0,s,s*.7,s,FLOWERC[Math.floor(hrand(i,seed,x)*FLOWERC.length)]);inst('tuft',GEO.tuft,tuftM,fx,fy/2,fz,0,r*3,0,.012,fy,.012,0x4f8a34);
 if(r>.5)inst('tuft',GEO.tuft,tuftM,fx+.03,fy*.3,fz,0,r*5,.9,.03,.08,.015,0x5d9a3a);}}
function bushAt(x,z,s,seed){const greens=[0x9fd07a,0x7fb35e,0xb6d88a,0x6f9e52];for(let i=0;i<3;i++){const r=(.45+hrand(x,z,seed+i)*.3)*s;inst('bush',GEO.ico,bushM,x+(hrand(i,x,seed)-.5)*.6*s,r*.75,z+(hrand(z,i,seed)-.5)*.5*s,i,i*2,0,r,r*.8,r,greens[(seed+i)%greens.length]);}}
function house(cx,cz,face,wallHex,roofHex,doorHex,bg){
 const R=k=>hrand(cx,cz,k),pk=(a,k)=>a[Math.floor(R(k)*a.length)];
 const g=new THREE.Group();g.position.set(cx,0,cz);g.rotation.y=face>0?0:Math.PI;(bg||scene).add(g);
 const W=10,D=8,two=R(1)<.38,H=two?5.9:3.2,hip=R(2)<.35,rise=hip?2.1+R(3)*.7:(two?1.9+R(3)*1.1:2+R(3)*1.5),wide=R(8)<.4;
 const kind=R(4)<.55?'sid':R(4)<.8?'brick':'stucco',wh=pk(HSTYLE[kind],5),map=kind==='sid'?TX.siding:kind==='brick'?TX.brick:TX.concrete,rep=kind==='brick'?2.2:3;
 roofHex=pk(HSTYLE.roof,6);const shutC=kind==='sid'&&wh===0xf1eee6?pk([0x2c3a46,0x1f2a36,0x3d5a3a],7):pk(HSTYLE.shut,7);
 const wall=bg?wallMat(wh,map):new THREE.MeshStandardMaterial({color:col(wh),map,roughness:.88});
 const bgeo=new THREE.BoxGeometry(W,H,D);scaleUV(bgeo,W/rep,H/rep);const body=mesh(bgeo,wall,0,H/2+.3,0,g);
 box(W+.3,.32,D+.3,M(kind==='brick'?0x6a5a52:0x9d978b),0,.16,0,g);
 const roofM=bg?wallMat(roofHex,TX.roof):new THREE.MeshStandardMaterial({color:col(roofHex),map:TX.roof,roughness:.9});let roof;
 if(hip){const cg=new THREE.ConeGeometry(Math.SQRT2,rise,4,1);cg.rotateY(Math.PI/4);roof=mesh(cg,roofM,0,H+.3+rise/2,0,g);roof.scale.set(W/2+.6,1,D/2+.6);}
 else{const sh=new THREE.Shape();sh.moveTo(-D/2-.6,0);sh.lineTo(D/2+.6,0);sh.lineTo(0,rise);sh.lineTo(-D/2-.6,0);const rg=new THREE.ExtrudeGeometry(sh,{depth:W+.8,bevelEnabled:false});scaleUV(rg,.25,.25);roof=mesh(rg,roofM,-(W+.8)/2,H+.3,0,g);roof.rotation.y=Math.PI/2;}
 const chH=rise+1.1,chX=R(9)<.5?-3:3.2;box(.9,chH,.9,M(kind==='brick'?0x7a4a3a:0x8a4b3a),chX,H+.3+chH/2-.3,-1.2,g);
 const trim=M(0xf4f2ec);
 box(1.1,2.15,.1,M(doorHex),1.5,1.38,D/2+.05,g);box(1.3,.12,.14,trim,1.5,2.5,D/2+.05,g);
 for(const wx of [-2.6,4]){box(1.5,1.25,.08,sharedWin,wx,1.95,D/2+.04,g);box(1.7,.12,.14,trim,wx,1.28,D/2+.06,g);box(.45,1.35,.06,M(shutC),wx-1,1.95,D/2+.05,g);box(.45,1.35,.06,M(shutC),wx+1,1.95,D/2+.05,g);}
 for(const wz of [-1.8,1.8]){box(.08,1.2,1.3,sharedWin,W/2+.04,1.95,wz,g);box(.08,1.2,1.3,sharedWin,-W/2-.04,1.95,wz,g);}
 if(two){for(const wx of [-2.6,1.5,4]){box(1.3,1.15,.08,sharedWin,wx,4.6,D/2+.04,g);box(1.5,.12,.14,trim,wx,3.98,D/2+.06,g);}for(const wz of [-1.8,1.8])for(const sx of [-1,1])box(.08,1.1,1.2,sharedWin,sx*(W/2+.04),4.6,wz,g);}
 const pz=wide?D/2+1.1:D/2+.9;
 if(wide){box(8.6,.28,2.2,M(0xb9b3a7),.3,.14,pz,g);for(const px of [-3.8,-1.1,2,4.4])cyl(.08,.08,2.6,trim,px,1.6,D/2+2,g);box(9,.14,2.5,M(roofHex),.3,2.95,D/2+1.15,g);
  for(const s of [-1,1])box(s<0?2.3:1.9,.08,.06,trim,s<0?-2.45:3.2,.95,D/2+2.02,g);}
 else{box(3.6,.28,1.8,M(0xb9b3a7),1.5,.14,pz,g);for(const px of [0,3])cyl(.07,.07,2.6,trim,px,1.6,D/2+1.7,g);box(3.8,.14,2,M(roofHex),1.5,2.95,D/2+.95,g);}
 {const dg=new THREE.Group();g.add(dg);const fas=M(0xf6f4ee,{roughness:.7}),gut=M(0xdedbd3,{roughness:.6}),dm=M(doorHex);
  for(const sx of [-1,1])for(const sz of [-1,1])box(.2,H,.2,trim,sx*W/2,H/2+.3,sz*D/2,dg);
  for(const wx of [-2.6,4]){box(1.7,.14,.16,trim,wx,2.64,D/2+.06,dg);for(const s of [-1,1])box(.1,1.3,.1,trim,wx+s*.8,1.95,D/2+.06,dg);}
  for(const sx of [-1,1])for(const wz of [-1.8,1.8]){box(.16,.12,1.55,trim,sx*(W/2+.06),1.29,wz,dg);box(.14,.12,1.5,trim,sx*(W/2+.06),2.6,wz,dg);}
  for(const sz of [-1,1]){box(W+.8,.2,.07,fas,0,H+.26,sz*(D/2+.63),dg);box(W+.8,.1,.12,gut,0,H+.18,sz*(D/2+.72),dg);}
  if(hip){for(const sx of [-1,1])box(.07,.2,D+1.2,fas,sx*(W/2+.63),H+.26,0,dg);}
  else{const sl=Math.atan2(rise,D/2+.6),rl=Math.hypot(D/2+.6,rise)-.15;for(const sz of [-1,1])for(const ex of [-1,1]){const r=box(.1,.18,rl,fas,ex*(W/2+.42),H+.3+rise/2+.05,sz*(D/2+.6)/2,dg);r.rotation.x=sz*sl;}}
  box(1.12,.16,1.12,M(0x5f5a53,{roughness:.9}),chX,H+.3+chH-.22,-1.2,dg);
  for(const s of [-1,1]){box(.1,2.25,.16,trim,1.5+s*.62,1.4,D/2+.06,dg);for(const y of [.92,1.78])box(.36,.56,.04,dm,1.5+s*.22,y,D/2+.115,dg);}
  sph(.05,M(0xc9a24c,{metalness:.8,roughness:.3}),1.88,1.36,D/2+.15,dg,10,8);
  box(1.6,.15,.4,M(0xb9b3a7),1.5,.075,D/2+(wide?2.42:2),dg);
  if(!wide)for(const bx of [-2.6,4.4])box(bx<0?2.6:1.6,.1,.75,M(0x4a3426,{roughness:1}),bx,.05,D/2+.5,dg);
  if(!bg)mergeKids(dg);}
 // flowers and bushes (instanced; world position of a local point is cx+face*lx, cz+face*lz)
 const L=(lx,lz)=>[cx+face*lx,cz+face*lz];
 if(!wide){for(const bx of [-2.6,4.4]){const [x,z]=L(bx,D/2+.5);flowerAt(x,z,bx<0?11:7,bx<0?2.2:1.3,Math.floor(R(10)*99));}}
 for(const [lx,lz] of [[-W/2-.6,D/2-.4],[W/2+.6,D/2-.4],[-W/2-.6,-D/2+.8]]){if(R(11+lx)<.75){const [x,z]=L(lx,lz);bushAt(x,z,1+R(12)*.5,Math.floor(R(13+lz)*40));}}
 const drv=new THREE.PlaneGeometry(3,6);const dm=mesh(drv,M(R(14)<.3?0x8a8172:0xa9a397,{roughness:.95}),-3.6,.012,D/2+3,g,false);dm.rotation.x=-Math.PI/2;
 const wk=new THREE.PlaneGeometry(1.1,4.3);const wm=mesh(wk,M(0xb9b3a7,{roughness:.95}),1.5,.012,D/2+3.95,g,false);wm.rotation.x=-Math.PI/2;
 cyl(.04,.04,1.1,M(0x3a3a3a),4.3,.55,D/2+5.5,g);box(.24,.26,.48,M(pk([0x2b2b2b,0x2c4a6a,0x8a2a22,0x2f4a35],15),{metalness:.5,roughness:.4}),4.3,1.18,D/2+5.5,g);
 {const hc=addCol(cx-W/2-.15,cx+W/2+.15,cz-D/2-.15,cz+D/2+.15,H+.3);hc.top=hip?(x,z)=>H+.3+rise*Math.max(0,Math.min(1-Math.abs(z-cz)/(D/2+.6),1-Math.abs(x-cx)/(W/2+.6))):(x,z)=>H+.3+rise*Math.max(0,1-Math.abs(z-cz)/(D/2+.6));}
 if(wide)PLAT.push({x0:cx+face*.3-4.3,x1:cx+face*.3+4.3,z0:cz+face*pz-1.1,z1:cz+face*pz+1.1,y:.28});
 else PLAT.push({x0:cx+face*1.5-1.8,x1:cx+face*1.5+1.8,z0:cz+face*(D/2+.9)-.9,z1:cz+face*(D/2+.9)+.9,y:.28});
 if(bg){proxy(cx-W/2,cx+W/2,cz-D/2,cz+D/2,H+.3);occupy(cx-6,cx+6,cz-5,cz+5);occupy(cx-5,cx+5,cz+face*4,cz+face*11);}else blockers.push(body,roof);HOUSES.push({x:cx,z:cz,g,merged:!!bg,H,face});
 return g;
}
const NHX=[-40,-24,-8,8,24],NHZ=-41.5,SHX=[-40,-24],SHZ=41.5;
const hcols=[[0xdfe6ea,0x4a4f56,0x7a2e2b],[0xf0e3c8,0x5a4a3c,0x2f4a6a],[0xc9d8cf,0x3d4a44,0x8c6b2a],[0xe9e4db,0x55453a,0x2d5d3c],[0xbfcfdc,0x3c434d,0x6e2f4f],[0xeed9d0,0x584340,0x2a4458],[0xdcd6c3,0x4e4a42,0x7b3d2b],[0xd5dee6,0x3b4048,0x234a3c]];
NHX.forEach((x,i)=>house(x,NHZ,1,...hcols[i]));
SHX.forEach((x,i)=>house(x,SHZ,-1,...hcols[i+5]));

/* ---------- fences, hedges, trees, props ---------- */
function fenceLine(x0,z0,x1,z1,h=1){const len=Math.hypot(x1-x0,z1-z0),n=Math.floor(len/.18),segL=2.7,ns=Math.max(1,Math.round(len/segL));const pg=new THREE.BoxGeometry(.09,h,.04);const im=new THREE.InstancedMesh(pg,M(0xf3f1ea),n);const o=new THREE.Object3D();const ang=Math.atan2(x1-x0,z1-z0);
 const rim=new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.08,1),M(0xf3f1ea),ns);const D={im},R={im:rim};const segs=[...Array(ns)].map(()=>[]);
 for(let i=0;i<n;i++){const t=(i+.5)/n;o.position.set(lerp(x0,x1,t),h/2,lerp(z0,z1,t));o.rotation.set(0,ang+Math.PI/2,0);o.scale.set(1,1,1);o.updateMatrix();im.setMatrixAt(i,o.matrix);segs[Math.min(ns-1,Math.floor(t*ns))].push({d:D,i});}im.castShadow=true;scene.add(im);
 for(let k=0;k<ns;k++){const ta=k/ns,tb=(k+1)/ns,tm=(ta+tb)/2;o.position.set(lerp(x0,x1,tm),h*.7,lerp(z0,z1,tm));o.rotation.set(0,ang,0);o.scale.set(1,1,len/ns);o.updateMatrix();rim.setMatrixAt(k,o.matrix);segs[k].push({d:R,i:k});
  const ax=lerp(x0,x1,ta),az=lerp(z0,z1,ta),bx=lerp(x0,x1,tb),bz=lerp(z0,z1,tb);addKnock(addCol(Math.min(ax,bx)-.08,Math.max(ax,bx)+.08,Math.min(az,bz)-.08,Math.max(az,bz)+.08,h),{x:lerp(x0,x1,tm),z:lerp(z0,z1,tm),inst:segs[k],what:'a picket fence',spread:true});}
 scene.add(rim);}
fenceLine(-46,-47,30,-47);fenceLine(-46,47,-1,47);
for(const x of [-32,-16,0,16])fenceLine(x,-46.9,x,-38);
for(const x of [-32,-16])fenceLine(x,46.9,x,38);
const leafM=new THREE.MeshStandardMaterial({map:TX.leaves,roughness:.95,color:col(0xffffff)});
function hedge(x0,x1,z0,z1){const w=x1-x0,d=z1-z0;const g=new THREE.BoxGeometry(w,1.05,d);scaleUV(g,w/1.5,1);const m=mesh(g,leafM,(x0+x1)/2,.52,(z0+z1)/2);
 for(let i=0;i<Math.max(2,(w*d)/1.2);i++){const r=rand(.35,.55);inst('hb',GEO.ico,leafM,rand(x0+.3,x1-.3),rand(.8,1.05),rand(z0+.2,z1-.2),rand(0,3),rand(0,3),0,r,r,r);}
 HEDGES.push({x0,x1,z0,z1});}
hedge(-23,-19.5,7.5,9.2);hedge(19,25,-14,-12.6);hedge(-35,-27,33.2,34.6);hedge(-14,-12.6,-37,-32.4);hedge(26,29,9,12.5);
{const cg=new THREE.IcosahedronGeometry(1,2),p=cg.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const n=1+.13*Math.sin(v.x*5.1+v.y*2.3)*Math.cos(v.z*4.7-v.x*1.3)+.07*Math.sin(v.y*9.3+v.z*7.1);p.setXYZ(i,v.x*n,v.y*n*.92,v.z*n);cg.attributes.normal.setXYZ(i,v.x,v.y,v.z);}cg.attributes.normal.needsUpdate=true;GEO.canopy=cg;}
const trunkM=M(0x5b4636,{roughness:.95});const TREES=[];
const canopyMs=[0x3f6d2c,0x4c7a33,0x355f26,0x5a8a3c].map(c=>new THREE.MeshStandardMaterial({map:TX.leaves,color:col(c|0x101010),roughness:.95}));
// tree species: leafy (most), pine, birch, and the odd early-autumn one. y0 lifts trees onto the hills.
const pineM=new THREE.MeshStandardMaterial({map:TX.leaves,color:col(0x3e6b46),roughness:.95,flatShading:true}),birchM=M(0xe9e5dc,{roughness:.8}),birchLeafM=new THREE.MeshStandardMaterial({map:TX.leaves,color:col(0xb8d878),roughness:.95});
const autumnMs=[0xd9a441,0xc4682e].map(c=>new THREE.MeshStandardMaterial({map:TX.leaves,color:col(c),roughness:.95}));
function tree(x,z,s=1,collide=true,y0=0){const r=Math.random();
 if(r<.24){inst('ptrunk',GEO.trunk,trunkM,x,y0+1.1*s,z,0,0,0,s*.7,s*.85,s*.7);const tiers=3+(Math.random()<.4?1:0);for(let i=0;i<tiers;i++){const k=(1.15-i*.22)*s;inst('pine',GEO.pine,pineM,x,y0+(2.1+i*1.05)*s,z,0,rand(0,3),0,k*1.5,k*1.25,k*1.5);}}
 else if(r<.36){inst('btrunk',GEO.trunk,birchM,x,y0+1.5*s,z,0,0,0,s*.6,s*1.15,s*.6);for(let i=0;i<3;i++){const q=rand(.9,1.25)*s;inst(y0?'bcanH':'bcan',y0?GEO.ico:GEO.canopy,birchLeafM,x+rand(-.5,.5)*s,y0+(3.3+rand(0,1.2))*s,z+rand(-.5,.5)*s,rand(0,3),rand(0,3),0,q*.85,q*1.1,q*.85);}}
 else{inst('trunk',GEO.trunk,trunkM,x,y0+1.3*s,z,0,0,0,s,s,s);const au=Math.random()<.07,ci=Math.floor(Math.random()*canopyMs.length);
  for(let i=0;i<3;i++){const q=rand(1.25,1.75)*s;inst((au?'au'+(ci%2):'can'+ci)+(y0?'H':''),y0?GEO.ico:GEO.canopy,au?autumnMs[ci%2]:canopyMs[ci],x+rand(-.7,.7)*s,y0+(2.9+rand(0,1.4))*s,z+rand(-.7,.7)*s,rand(0,3),rand(0,3),0,q,q*rand(.8,1),q);}}
 if(collide||(Math.abs(x)<EDGE_X+7&&Math.abs(z)<EDGE_Z+7)){const c=addCol(x-.3*s,x+.3*s,z-.3*s,z+.3*s,4+y0);c.noStand=true;}}
function ctree(x,z,s=1){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const tr=mesh(GEO.trunk,trunkM,0,1.3*s,0,g);tr.scale.setScalar(s);
 const cm=pick(canopyMs);for(let i=0;i<4;i++){const r=rand(1.1,1.6)*s;const m=mesh(GEO.canopy,cm,rand(-.7,.7)*s,(2.9+rand(0,1.4))*s,rand(-.7,.7)*s,g);m.scale.set(r,r*rand(.8,1),r);m.rotation.set(rand(0,3),rand(0,3),0);}
 const c=addCol(x-.3*s,x+.3*s,z-.3*s,z+.3*s,4);c.noStand=true;PLAT.push({x0:x-1,x1:x+1,z0:z-1,z1:z+1,y:4.8*s,tree:c});const stump=cyl(.24*s,.27*s,.4*s,trunkM,x,.2*s,z);stump.visible=false;
 TREES.push({g,x,z,s,c,stump,state:'up',t:0,cols:[]});}
[[18,-16],[24,-6],[16,8],[22,16],[-26,-14],[-28,6],[-20,14],[2,-14],[-10,-16],[26,18],[-2,16],[6,14],[-30,-2],[14,-12],[-14,14.5]].forEach(p=>ctree(p[0],p[1],rand(.9,1.25)));
for(const x of [-46,-32,-1,13,30])ctree(x+rand(-.5,.5),-33.2+rand(-.2,.2),rand(.8,1));
for(let x=52;x<64;x+=4)tree(x,rand(32,52),rand(.9,1.2));
// street lamps
const bulbM=new THREE.MeshStandardMaterial({color:col(0xfff3d0),emissive:col(0xffe2a0),emissiveIntensity:0});
const lampLights=[];
[[-20,-30.6],[20,-30.6],[-20,30.6],[3,30.6],[-31,0],[31,0],[40.8,-14],[40.8,14]].forEach((p,i)=>{const pole=cyl(.07,.1,5.5,M(0x2d3136,{metalness:.6,roughness:.4}),p[0],2.75,p[1]);const arm=box(1.2,.08,.08,M(0x2d3136),p[0]+(p[0]>0?-.5:.5)*(Math.abs(p[0])>30?1:0),5.4,p[1]+(Math.abs(p[0])>30?0:(p[1]<0?.5:-.5)));arm.rotation.y=Math.abs(p[0])>30?0:Math.PI/2;const b=sph(.18,bulbM,arm.position.x+(Math.abs(p[0])>30?(p[0]>0?-.5:.5):0),5.25,arm.position.z+(Math.abs(p[0])>30?0:(p[1]<0?.5:-.5)));b.castShadow=false;addKnock(addCol(p[0]-.13,p[0]+.13,p[1]-.13,p[1]+.13,5.5),{x:p[0],z:p[1],meshes:[pole,arm,b],what:'a street lamp'});
 if(i%2===0){const l=new THREE.PointLight(0xffd9a0,0,22,1.6);l.position.copy(b.position);l.position.y-=.3;scene.add(l);lampLights.push(l);}});
// bench
function bench(x,z,rot){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);const wood=M(0x7a5232,{roughness:.8}),iron=M(0x222222,{metalness:.6,roughness:.5});
 for(let i=0;i<3;i++)box(1.9,.05,.13,wood,0,.45,-.16+i*.16,g);for(let i=0;i<2;i++)box(1.9,.12,.04,wood,0,.65+i*.18,-.3,g);
 for(const sx of [-.8,.8]){box(.06,.45,.5,iron,sx,.225,-.05,g);box(.06,.6,.05,iron,sx,.7,-.32,g);}
 const cw=Math.abs(Math.cos(rot))*.95+Math.abs(Math.sin(rot))*.3,cd=Math.abs(Math.sin(rot))*.95+Math.abs(Math.cos(rot))*.3;addKnock(addCol(x-cw,x+cw,z-cd,z+cd,.5),{x,z,group:g,what:'a bench'});return g;}
bench(9.4,-3,-Math.PI/2);
bench(-31,-10,Math.PI/2);bench(0,-21,0);
// pond
const waterM=new THREE.MeshStandardMaterial({color:col(0x2e5a5c),roughness:.06,metalness:.15,transparent:true,opacity:.9,bumpMap:TX.water,bumpScale:.06,envMapIntensity:1.3});
{const g=new THREE.CircleGeometry(1,72);const w=mesh(g,waterM,POND.x,.04,POND.z,scene,false);w.rotation.x=-Math.PI/2;w.scale.set(POND.rx,POND.rz,1);TX.water.repeat.set(3,3);
 const bank=new THREE.RingGeometry(.98,1.09,72);const b=mesh(bank,M(0x6d5b43,{roughness:1}),POND.x,.03,POND.z,scene,false);b.rotation.x=-Math.PI/2;b.scale.set(POND.rx,POND.rz,1);
 for(let i=0;i<46;i++){const a=rand(0,Math.PI*2),k=rand(1.0,1.12);if(Math.cos(a)<-.85&&Math.abs(Math.sin(a))<.3)continue;const x=POND.x+Math.cos(a)*POND.rx*k,z=POND.z+Math.sin(a)*POND.rz*k;
  if(Math.random()<.5){const r=rand(.15,.4);inst('rock',GEO.rock,M(0x8b8a82,{roughness:.9}),x,.05,z,rand(0,3),rand(0,3),0,r,r*.6,r);}else{for(let j=0;j<3;j++){const h=rand(.8,1.5);inst('reed',GEO.reed,M(0x5f7a3a),x+rand(-.2,.2),h/2,z+rand(-.2,.2),rand(-.08,.08),0,rand(-.08,.08),1,h,1);}inst('tail',GEO.tail,M(0x5b3a22),x,1.1,z);}}
 for(let i=0;i<10;i++){const a=rand(0,6.28),k=rand(.3,.85);const lp=mesh(new THREE.CircleGeometry(rand(.25,.4),12,.4,5.5),M(0x4f7d35,{roughness:.7}),POND.x+Math.cos(a)*POND.rx*k,.05,POND.z+Math.sin(a)*POND.rz*k,scene,false);lp.rotation.x=-Math.PI/2;}
}
// nest
{const n=mesh(new THREE.TorusGeometry(.5,.2,10,24),M(0x8a6a3e,{roughness:1}),NEST.x,.15,NEST.z);n.rotation.x=-Math.PI/2;n.scale.z=.6;
 for(let i=0;i<30;i++)inst('straw',GEO.box,M(0xffffff,{roughness:1}),NEST.x+rand(-.6,.6),rand(.14,.24),NEST.z+rand(-.6,.6),rand(-.3,.3),rand(0,3),rand(-.3,.3),.4,.02,.03,pick([0xc9a96a,0xa58450,0xd8bd7f]));
 const inner=mesh(new THREE.CircleGeometry(.45,20),M(0x6d5434,{roughness:1}),NEST.x,.06,NEST.z,scene,false);inner.rotation.x=-Math.PI/2;}
// skate ledge + birdbath + playground-ish
box(4,.45,.6,M(0xa7a39a),15,.225,13.5);addCol(13,17,13.2,13.8,.45);
{const bb=cyl(.12,.18,.8,M(0xb8b2a6),-28.5,.4,-35.4);cyl(.4,.25,.12,M(0xb8b2a6),-28.5,.84,-35.4);addCol(-28.8,-28.2,-35.7,-35.1,.92);}
// Whitaker porch: two chairs and a side table
function porchChair(x,z,rot=0,y=.28){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;scene.add(g);const w=M(0xf4f2ec);box(.6,.06,.55,w,0,.42,0,g);box(.6,.6,.06,w,0,.72,-.27,g);for(const a of [[-.27,-.24],[.27,-.24],[-.27,.24],[.27,.24]])box(.05,.42,.05,w,a[0],.21,a[1],g);}
porchChair(-23.6,-36.7);porchChair(-21.3,-36.7);box(.4,.04,.4,M(0xf4f2ec),-20.8,.83,-36.4);box(.05,.55,.05,M(0xf4f2ec),-20.8,.55,-36.4);
// Gary's porch table
box(.45,.04,.45,M(0x6b4a2b),26.7,.82,-36.9);addCol(26.47,26.93,-37.13,-36.67,.84);addCol(-21.0,-20.6,-36.6,-36.2,.85);box(.05,.54,.05,M(0x6b4a2b),26.7,.55,-36.9);

/* ---------- office ---------- */
{const W=14,H=14;const om=new THREE.MeshStandardMaterial({map:TX.office,emissiveMap:TX.office,emissive:col(0xffe2a8),emissiveIntensity:0,roughness:.35,metalness:.3,color:col(0xffffff)});windowMats.push(om);
 const g=new THREE.BoxGeometry(W,H,W);scaleUV(g,2,2);const b=mesh(g,om,53,H/2,0);blockers.push(b);addCol(46,60,-7,7,14.6);
 box(W+.4,.6,W+.4,M(0x3b4148),53,H+.3,0);box(2.5,.2,4,M(0x3b4148),45,3.2,0);
 box(.1,2.6,2.4,M(0x1d2a33,{roughness:.05,metalness:.7}),45.95,1.3,0,scene,false);
 const st=signTex('WESTHAVEN FINANCIAL GROUP','#1f2a33','#e8e4d8',1024,120,'600 64px Inter, Arial');const sg=mesh(new THREE.PlaneGeometry(9,1.05),new THREE.MeshStandardMaterial({map:st,roughness:.5}),45.93,4.3,0,scene,false);sg.rotation.y=-Math.PI/2;
}

/* ---------- market ---------- */
const doorPanels=[];let doorCol;
{const H=4.6,brickM=new THREE.MeshStandardMaterial({map:TX.brick,roughness:.9,color:col(0xffffff)});
 const wall=(x0,x1,z0,z1)=>{const w=x1-x0,d=z1-z0;const g=new THREE.BoxGeometry(w,H,d);scaleUV(g,Math.max(w,d)/3,H/3);const m=mesh(g,brickM,(x0+x1)/2,H/2,(z0+z1)/2);blockers.push(m);addCol(x0,x1,z0,z1,4.6);return m;};
 wall(8,17,37,37.3);wall(21,30,37,37.3);wall(8,30,50.7,51);wall(8,8.3,37,51);wall(29.7,30,37,51);
 box(4,1.6,.3,brickM,19,H-.8,37.15);
 const roof=box(22.6,.4,14.6,M(0x55595e),19,H+.2,44);blockers.push(roof);PLAT.push({x0:7.7,x1:30.3,z0:36.7,z1:51.3,y:H+.4});
 // windows on front
 for(const x of [10.5,14.5,23.5,27.5]){box(3.2,2.2,.08,M(0x2a3a44,{roughness:.05,metalness:.6}),x,1.7,36.95,scene,false);}
 const sgn=signTex('WESTHAVEN MARKET','#234a35','#f5efe0');const s=mesh(new THREE.PlaneGeometry(10,1.5),new THREE.MeshStandardMaterial({map:sgn,roughness:.6}),19,3.85,36.82,scene,false);s.rotation.y=Math.PI;
 const aw=ctex(256,64,(g,w,h)=>{for(let i=0;i<16;i++){g.fillStyle=i%2?'#f2efe6':'#2f6b49';g.fillRect(i*16,0,16,h);}},true);
 for(const x of [12.5,25.5]){const a=box(7,.08,1.6,new THREE.MeshStandardMaterial({map:aw,roughness:.9}),x,3.05,36.2);a.rotation.x=-.32;}
 // doors
 const glass=new THREE.MeshStandardMaterial({color:col(0xbfd9e6),roughness:.05,metalness:.2,transparent:true,opacity:.35});
 for(const x of [18,20]){const d=box(2,2.7,.06,glass,x,1.35,37.15,scene,false);doorPanels.push({m:d,x0:x,open:x<19?-1.95:1.95});box(2,.08,.1,M(0x9aa0a6,{metalness:.8,roughness:.3}),x,2.7,37.15,doorPanels[doorPanels.length-1].m,false).position.set(0,1.35,0);}
 doorCol=addCol(17,21,37,37.3,4.6);
 // floor & interior
 const tg=new THREE.PlaneGeometry(21.4,13.4);scaleUV(tg,21.4/2,13.4/2);const fl=mesh(tg,new THREE.MeshStandardMaterial({map:TX.tile,roughness:.35,color:col(0xffffff)}),19,.02,44,scene,false);fl.rotation.x=-Math.PI/2;
 const shelfM=M(0xe4e6e8,{roughness:.5,metalness:.2});
 const shelf=(x0,z0)=>{const g=new THREE.Group();g.position.set(x0+3,0,z0+.35);scene.add(g);box(6,1.6,.05,shelfM,0,.8,.33,g);for(const y of [.1,.55,1.0,1.45])box(6,.04,.7,shelfM,0,y,0,g);for(const sx of [-3,3])box(.05,1.6,.7,shelfM,sx,.8,0,g);
  const PC=[0xc0392b,0x2e86c1,0xf1c40f,0x27ae60,0x8e44ad,0xe67e22,0xecf0f1];
  for(let i=0;i<14;i++){const by=pick([.12,1.47]);const bh=rand(.15,.3);inst('goods',GEO.box,M(0xffffff,{roughness:.6}),x0+3+rand(-2.8,2.8),by+bh/2,z0+.35+rand(-.15,.15),0,0,0,rand(.15,.3),bh,rand(.1,.2),pick(PC));}
  for(let i=0;i<10;i++){const by=pick([.57,1.02]);const bh=rand(.15,.3);inst('goods',GEO.box,M(0xffffff,{roughness:.6}),x0+3+rand(-2.8,2.8),by+bh/2,z0+.35+rand(.05,.25),0,0,0,rand(.12,.25),bh,.15,pick(PC));}
  addCol(x0,x0+6,z0,z0+.7,1.48);};
 shelf(10,42);shelf(22,42);shelf(10,46.5);shelf(22,46.5);
 box(3,1,.8,M(0x6b4f3a,{roughness:.6}),11.5,.5,39.2);box(.5,.35,.4,M(0x222222),11,1.18,39.2);addCol(10,13,38.8,39.6,1.0);
 for(const x of [12,19,26])for(const z of [40,44,48])box(1.6,.06,.5,new THREE.MeshStandardMaterial({color:col(0xffffff),emissive:col(0xfffaf0),emissiveIntensity:1.2}),x,4.35,z,scene,false);
 for(const x of [13,25]){const l=new THREE.PointLight(0xfff4e0,1.1,18,1.2);l.position.set(x,3.9,44);scene.add(l);}
 // produce stand outside
 box(2.4,.08,1,M(0x7a5232),24.5,.86,34.4);for(const a of [[-1.1,-.4],[1.1,-.4],[-1.1,.4],[1.1,.4]])box(.06,.86,.06,M(0x5a3c24),24.5+a[0],.43,34.4+a[1]);
 addCol(23.3,25.7,33.9,34.9,.9);
}
// parked cars spawned later after car builder

/* ---------- Murphy's Tavern, St. Brendan's, HOA chairs, Earl's train ---------- */
const STAGE={x:-8,z:35.9};
{const brick=new THREE.MeshStandardMaterial({map:TX.brick,roughness:.9,color:col(0xc9b0a0)});const tg=new THREE.BoxGeometry(10,4.2,8);scaleUV(tg,3,1.4);const tv=mesh(tg,brick,-8,2.1,41.5);blockers.push(tv);addCol(-13,-3,37.5,45.5,4.4).top=()=>4.62;
 box(10.4,.4,8.4,M(0x2f4a35),-8,4.4,41.5);const ts=signTex("MURPHY'S TAVERN",'#1f3a2a','#f2d27a',1024,150,'900 84px Georgia, serif');const tsg=mesh(new THREE.PlaneGeometry(6,.9),new THREE.MeshStandardMaterial({map:ts,roughness:.6,emissive:col(0x3a2a10),emissiveIntensity:.4}),-8,3.5,37.46,scene,false);tsg.rotation.y=Math.PI;
 for(const x of [-11.3,-4.7]){const w=box(2,1.4,.06,sharedWin,x,1.9,37.47,scene,false);}box(1.2,2.2,.08,M(0x2f4a35),-8,1.1,37.47);
 box(3,.3,1.6,M(0x5a3c24,{roughness:.8}),STAGE.x,.15,STAGE.z);PLAT.push({x0:-9.5,x1:-6.5,z0:35.1,z1:36.7,y:.3});
 for(const x of [-9.9,-6.1]){box(.5,1.1,.45,M(0x161616),x,.55,36.4);box(.36,.36,.02,M(0x333333),x,.75,36.17);}
 cyl(.015,.015,1.3,M(0x222222,{metalness:.6}),STAGE.x+.5,.95,35.4,scene,6);
 for(let i=0;i<11;i++){const b=sph(.06,new THREE.MeshStandardMaterial({color:col(0xfff2c0),emissive:col(pick([0xffd27a,0xff7a7a,0x7ad0ff])),emissiveIntensity:1}),-12.5+i*.9,2.9-Math.sin(i/10*Math.PI)*.35,37.3,scene,6,4);b.castShadow=false;}
 const ks=signTex('KARAOKE w/ T-BONE · 10 AM & 6 PM','#111111','#ff8a1f',1024,110,'900 56px Inter, Arial');const ksm=mesh(new THREE.PlaneGeometry(2.6,.28),new THREE.MeshBasicMaterial({map:ks}),-12.4,1.2,37.46,scene,false);ksm.rotation.y=Math.PI;
}
const CHURCH={door:[-44.9,0],rope:{x:-44.75,z:1.05}};let BELL;
{const stone=new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0xb9b2a4),roughness:.95});const ng=new THREE.BoxGeometry(12,6,9);scaleUV(ng,4,2);const nave=mesh(ng,stone,-54,3,0);blockers.push(nave);addCol(-60,-48,-4.5,4.5,6).top=(x,z)=>6+3.4*Math.max(0,1-Math.abs(z)/5.1);
 const sh=new THREE.Shape();sh.moveTo(-5.1,0);sh.lineTo(5.1,0);sh.lineTo(0,3.4);sh.lineTo(-5.1,0);const rg=new THREE.ExtrudeGeometry(sh,{depth:12.6,bevelEnabled:false});const rf=mesh(rg,new THREE.MeshStandardMaterial({map:TX.roof,color:col(0x4a4f56),roughness:.9}),-60.3,6,0);rf.rotation.y=Math.PI/2;blockers.push(rf);
 const tw=mesh(new THREE.BoxGeometry(3,10,3),stone,-46.5,5,0);blockers.push(tw);addCol(-48,-45,-1.5,1.5,10);
 for(const [x,z] of [[-47.8,-1.3],[-45.2,-1.3],[-47.8,1.3],[-45.2,1.3]])box(.3,2.6,.3,stone,x,11.3,z);box(3.2,.3,3.2,stone,-46.5,12.7,0);const sp=cone(2.2,5,new THREE.MeshStandardMaterial({color:col(0x3d434a),roughness:.8}),-46.5,15.3,0,scene,4);sp.rotation.y=Math.PI/4;
 box(.12,1.1,.12,M(0xd4a62a,{metalness:1,roughness:.3}),-46.5,18.3,0);box(.12,.12,.6,M(0xd4a62a,{metalness:1,roughness:.3}),-46.5,18.4,0);
 BELL=new THREE.Group();BELL.position.set(-46.5,11.8,0);scene.add(BELL);const bl=cone(.75,1.1,M(0xb08d3a,{metalness:.9,roughness:.35}),0,-.55,0,BELL,18);mesh(new THREE.CylinderGeometry(.78,.78,.08,18,1,true),M(0x8d6f2a,{metalness:.9}),0,-1.1,0,BELL);
 const rope=cyl(.025,.025,11.2,M(0xd8c49a,{roughness:1}),CHURCH.rope.x,5.85,CHURCH.rope.z,scene,6);
 box(.12,2.4,1.4,M(0x5a3420,{roughness:.7}),-44.98,1.2,0);
 const glass=['#c0392b','#2e6fd6','#f2c418','#27ae60','#8e44ad'];for(let i=0;i<4;i++)for(const z of [-4.53,4.53]){const t=ctex(64,128,(g,w,h)=>{for(let k=0;k<24;k++){g.fillStyle=pick(glass);g.fillRect((k%4)*16,Math.floor(k/4)*22,16,22);}g.strokeStyle='#222';g.lineWidth=3;for(let k=0;k<=4;k++){g.beginPath();g.moveTo(k*16,0);g.lineTo(k*16,h);g.stroke();}},false);const wm=mesh(new THREE.PlaneGeometry(1,2.2),new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.35,roughness:.2}),-58+i*2.6,3.2,z,scene,false);wm.rotation.y=z>0?0:Math.PI;}
 const cs=signTex("ST. BRENDAN'S",'#e8e2d4','#3a2a1e',1024,140,'700 80px Georgia, serif');const csm=mesh(new THREE.PlaneGeometry(2.6,.36),new THREE.MeshStandardMaterial({map:cs,roughness:.7}),-44.97,3.1,0,scene,false);csm.rotation.y=Math.PI/2;
 strip(-45,-41.5,-1,1,.015,new THREE.MeshStandardMaterial({map:TX.concrete,color:col(0xd8cdb8)}),2);
 box(.8,.05,.5,M(0xe8e2d4),-43.6,.75,-2.7);for(const s of [-1,1])box(.05,.75,.4,M(0x6b4a2b),-43.6+s*.35,.37,-2.7);addCol(-44.05,-43.15,-2.95,-2.45,.8);
}
const CHAIRS=[[-6,-9.8],[-4.8,-9.8],[-3.6,-9.8],[-2.4,-9.8],[-1.2,-9.8]];
for(const c of CHAIRS){const g=new THREE.Group();g.position.set(c[0],0,c[1]);g.rotation.y=Math.PI;scene.add(g);const m=M(0x8a9096,{metalness:.5,roughness:.4});box(.42,.04,.4,m,0,.45,0,g);box(.42,.4,.04,m,0,.68,-.2,g);for(const a of [[-.19,-.18],[.19,-.18],[-.19,.18],[.19,.18]])box(.03,.45,.03,m,a[0],.22,a[1],g);}
const TRAIN={cx:-26.4,cz:-34.4,rx:1.9,rz:1.1,th:0,lap0:0,state:'run',t:0,stallAt:rand(5.2,6.05),cars:[]};
{const rm=M(0x5a5a5e,{metalness:.6,roughness:.4});for(const [a,b] of [[.955,.985],[1.045,1.075]]){const r=mesh(new THREE.RingGeometry(a,b,72),rm,TRAIN.cx,.025,TRAIN.cz,scene,false);r.rotation.x=-Math.PI/2;r.scale.set(TRAIN.rx,TRAIN.rz,1);}
 const tie=new THREE.InstancedMesh(new THREE.BoxGeometry(.05,.02,.2),M(0x5b4636),48);const o=new THREE.Object3D();for(let i=0;i<48;i++){const a=i/48*Math.PI*2;o.position.set(TRAIN.cx+Math.cos(a)*TRAIN.rx,.015,TRAIN.cz+Math.sin(a)*TRAIN.rz);o.rotation.set(0,Math.atan2(-Math.sin(a)*TRAIN.rx,Math.cos(a)*TRAIN.rz)+Math.PI/2,0);o.updateMatrix();tie.setMatrixAt(i,o.matrix);}scene.add(tie);
 const mk=(i)=>{const g=new THREE.Group();scene.add(g);if(i===0){box(.18,.16,.34,M(0x1a1a1a,{metalness:.5,roughness:.4}),0,.12,0,g);box(.18,.12,.12,M(0x8b1a1a),0,.25,-.1,g);cyl(.03,.03,.1,M(0x1a1a1a),0,.25,.12,g,8);box(.19,.03,.35,M(0xd4a62a,{metalness:1}),0,.05,0,g);}else{box(.16,.13,.28,M(i===1?0xc0392b:0x27ae60,{roughness:.5}),0,.1,0,g);box(.17,.02,.29,M(0x222222),0,.04,0,g);}g.traverse(x=>{if(x.isMesh)x.castShadow=true;});return {g,tilt:0,off:0};};
 for(let i=0;i<3;i++)TRAIN.cars.push(mk(i));}
const CAMDATA=[[1,24.1,2.15,-35.75,0],[2,26.9,2.15,-35.75,-Math.PI/2],[3,28.3,1.5,-31.9,-1.94],[4,16.4,2.2,36.78,Math.PI],[5,45.85,2.3,5,-Math.PI/2],[6,-31,2.1,.3,Math.PI/2],[7,-44.9,2.6,-1.75,Math.PI/2]];
/* ---------- construction site, hydrants, HOA ---------- */
const HYD=[];
box(1,.05,.5,M(0x8b5a2b),-36.4,.78,33.6);for(const s of [-1,1])box(.05,.78,.45,M(0x5a3c24),-36.4+s*.45,.39,33.6);addCol(-36.95,-35.85,33.3,33.9,.8);
{const dirt=new THREE.MeshStandardMaterial({color:col(0x9a7b55),roughness:1,map:TX.concrete});strip(44,62,12,28,.016,dirt,3);
 const fm=new THREE.MeshStandardMaterial({color:col(0x9aa0a6),wireframe:true});
 for(const [x0,z0,x1,z1] of [[44,28,62,28],[62,12,62,28]]){const len=Math.hypot(x1-x0,z1-z0);const f=mesh(new THREE.PlaneGeometry(len,1.8,Math.round(len*4),7),fm,(x0+x1)/2,.9,(z0+z1)/2,scene,false);f.rotation.y=-Math.atan2(z1-z0,x1-x0);
  for(let t=0;t<=len;t+=3)cyl(.04,.04,1.9,M(0x8a9096,{metalness:.6}),lerp(x0,x1,t/len),.95,lerp(z0,z1,t/len),scene,6);}
 addCol(44,62,27.9,28.1,2);addCol(61.9,62.1,12,28,2);
 const wood=M(0xb98a52,{roughness:.8});for(const [x,z] of [[50,17],[52.6,17]]){box(1.2,.08,.2,wood,x,.78,z);for(const s of [-1,1])for(const t of [-1,1]){const l=box(.06,.8,.06,wood,x+s*.5,.38,z+t*.12);l.rotation.x=t*.2;}}
 for(let i=0;i<4;i++){const p=cyl(.25,.25,4,M(0x6f767d,{metalness:.5,roughness:.4}),58,.25+(i>2?.43:0),23.5+i*.52-(i>2?1.3:0),scene,14);p.rotation.x=Math.PI/2;}addCol(57.7,58.3,21.5,26,.9);
 box(1.3,2.3,1.3,M(0x2f6fb3,{roughness:.6}),45.6,1.15,26.4);box(1.35,.1,1.35,M(0xffffff),45.6,2.35,26.4);addCol(44.9,46.3,25.7,27.1,2.42);
 {const sw=new THREE.MeshStandardMaterial({map:TX.siding,color:col(0xb33a2e),roughness:.85});const sg=new THREE.BoxGeometry(6,3.4,6);scaleUV(sg,2,1.2);const shop=mesh(sg,sw,59,1.7,15);blockers.push(shop);addCol(56,62,12,18,3.65);box(6.4,.3,6.4,M(0x2b2b2b),59,3.5,15);
  box(.08,2.2,1.2,M(0x3a2a1e),55.96,1.1,15);for(const z of [13,17])box(.06,1.2,1.4,sharedWin,55.97,1.8,z);const hs=signTex('KOWALSKI HARDWARE · EST. 1957','#f4efe2','#8b1a1a',1024,120,'900 54px Georgia, serif');const hsm=mesh(new THREE.PlaneGeometry(5.4,.64),new THREE.MeshStandardMaterial({map:hs,roughness:.6}),55.94,2.9,15,scene,false);hsm.rotation.y=-Math.PI/2;}
 {const m=cyl(.55,.75,1.3,M(0xe07a1f,{roughness:.5}),47.5,1.4,24);m.rotation.z=.6;box(1.4,.7,1,M(0x444444),47.5,.35,24);addCol(46.7,48.3,23.4,24.6,1.8);}
 cyl(.18,.16,.4,M(0xe8e8e8),54,.2,22.4);
 const sgn=signTex('KOWALSKI HARDWARE · LUMBER YARD','#f2b705','#1a1a1a',1024,140,'800 52px Inter, Arial');const sg=mesh(new THREE.PlaneGeometry(4.5,.62),new THREE.MeshStandardMaterial({map:sgn,roughness:.6}),53,1.5,27.85,scene,false);sg.rotation.y=Math.PI;
 // dumpster behind the market
 box(3,1.4,1.6,M(0x2f5d3a,{roughness:.6,metalness:.3}),12,.7,53.2);box(3.1,.08,1.7,M(0x24472c),12,1.44,53.2);addCol(10.5,13.5,52.4,54,1.5);
 // hydrants
 for(const [x,z] of [[-6,-30.9],[5,30.9],[40.9,-20],[-40.9,10]]){const r=M(0xc8231b,{roughness:.45,metalness:.2});cyl(.13,.16,.55,r,x,.375,z,scene,12);sph(.13,r,x,.66,z,scene,10,8);for(const s of [-1,1]){const n=cyl(.05,.05,.16,r,x+s*.14,.45,z,scene,8);n.rotation.z=Math.PI/2;}addCol(x-.18,x+.18,z-.18,z+.18,.8);HYD.push({x,z,on:0,sndT:0});}
 // HOA table
 const tw=M(0xe9e6df);box(1.8,.05,.8,tw,-4,.76,-12);for(const s of [-1,1])for(const t of [-1,1])box(.04,.76,.04,M(0x333333),-4+s*.8,.38,-12+t*.33);addCol(-4.9,-3.1,-12.4,-11.6,.8);
 const ht=signTex('HOA MEETING · 7 PM','#ffffff','#1b3a5c',1024,150,'800 70px Inter, Arial');const hs=mesh(new THREE.PlaneGeometry(1.6,.24),new THREE.MeshStandardMaterial({map:ht,roughness:.6}),-4,.62,-11.59,scene,false);
}
/* ---------- greater Westhaven: districts ---------- */
function mergeStatic(grp){grp.updateMatrixWorld(true);const by=new Map();
 grp.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(g.index)g=g.toNonIndexed();if(!g.attributes.uv){g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));}
  const k=o.material.uuid;if(!by.has(k))by.set(k,{mat:o.material,geos:[],cast:o.castShadow});by.get(k).geos.push(g);});
 const out=[];for(const {mat,geos,cast} of by.values()){let n=0;for(const g of geos)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;
  for(const g of geos){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;g.dispose();}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('uv',new THREE.BufferAttribute(U,2));bg.computeBoundingSphere();
  const m=new THREE.Mesh(bg,mat);m.castShadow=cast;m.receiveShadow=true;scene.add(m);out.push(m);}
 grp.parent&&grp.parent.remove(grp);return out;}
const proxyM=new THREE.MeshBasicMaterial({visible:false});
function proxy(x0,x1,z0,z1,h){const m=new THREE.Mesh(new THREE.BoxGeometry(x1-x0,h,z1-z0),proxyM);m.position.set((x0+x1)/2,h/2,(z0+z1)/2);m.updateMatrixWorld();scene.add(m);blockers.push(m);return m;}
const WALLM={};function wallMat(hex,map,rep){const k=hex+'|'+(map?map.uuid:'');if(!WALLM[k])WALLM[k]=new THREE.MeshStandardMaterial({color:col(hex),map:map||null,roughness:.9});return WALLM[k];}
const BIG=[];// named landmark buildings for the map
const BLDR=[];
function bldg(bg,x0,x1,z0,z1,h,hex,o={}){const w=x1-x0,d=z1-z0;const map=o.map===undefined?TX.brick:o.map;const geo=new THREE.BoxGeometry(w,h,d);if(map)scaleUV(geo,Math.max(w,d)/(o.rep||4),h/(o.rep||4));
 const mat=o.mat||wallMat(hex,map);const b=mesh(geo,mat,(x0+x1)/2,h/2,(z0+z1)/2,bg);
 box(w+.3,.5,d+.3,M(o.trim||0x6d6a64),(x0+x1)/2,h+.25,(z0+z1)/2,bg);
 {const R=k=>hrand(x0+x1,z0+z1,k),cx=(x0+x1)/2,cz=(z0+z1)/2;box(w+.14,.6,d+.14,M(map===TX.brick?0x5a4a44:0x6a665e,{roughness:.9}),cx,.3,cz,bg);
  box(w+.5,.22,d+.5,M(o.trim||0x6d6a64),cx,h-.12,cz,bg);
  if(h>=4){const n=1+Math.floor(R(1)*3),gm=M(0xb8bcc0,{metalness:.4,roughness:.5});for(let i=0;i<n;i++){const ux=x0+1.6+R(2+i)*(w-3.2),uz=z0+1.6+R(5+i)*(d-3.2);box(1.4,.9,1.1,gm,ux,h+.95,uz,bg);box(.9,.06,.9,M(0x4a4e52),ux,h+1.43,uz,bg);}
   for(let i=0;i<2;i++)cyl(.08,.08,.7,M(0x6a6e72),x0+1+R(9+i)*(w-2),h+.85,z0+1+R(11+i)*(d-2),bg,8);
   if(h>=12&&R(13)<.85){const tx=x0+w*.72,tz=z0+d*.34,wm=M(0x8a6a4a,{roughness:.9});for(const [a,b2] of [[-1,-1],[1,-1],[-1,1],[1,1]])box(.12,1.2,.12,M(0x3a3a3a),tx+a*.85,h+1.1,tz+b2*.85,bg);cyl(1.3,1.3,2.4,wm,tx,h+2.9,tz,bg,14);cone(1.45,.9,M(0x5a4a3a),tx,h+4.55,tz,bg,14);}}}
 const c=addCol(x0,x1,z0,z1,h+.5);proxy(x0,x1,z0,z1,h+.5);occupy(x0-1,x1+1,z0-1,z1+1);BLDR.push([x0,x1,z0,z1,o.mapCol||hex]);
 const f=o.front||'s';const fx=f==='e'?x1:f==='w'?x0:(x0+x1)/2,fz=f==='s'?z1:f==='n'?z0:(z0+z1)/2;const along=f==='s'||f==='n'?w:d;const rot=f==='s'?0:f==='n'?Math.PI:f==='e'?Math.PI/2:-Math.PI/2;
 const fg=new THREE.Group();fg.position.set(fx,0,fz);fg.rotation.y=rot;bg.add(fg);
 if(map!==TX.office)for(const s of [-1,1])box(.45,h,.3,M(o.trim||0x6d6a64),s*(along/2-.2),h/2,.12,fg);
 if(o.shop!==false){box(along*.8,1.8,.1,sharedWin,0,1.7,.05,fg);box(1.4,2.4,.12,M(0x2b2f33),along*.3,1.2,.07,fg);if(o.awning)box(along*.84,.12,1.4,M(o.awning),0,3,.7,fg);}
 if(o.windows){const rows=Math.floor((h-2)/3.2);for(let r=0;r<rows;r++)for(let i=0;i<Math.floor(along/3.2);i++)box(1.6,1.6,.08,sharedWin,-along/2+1.6+i*3.2,3.6+r*3.2,.04,fg,false);}
 if(o.sign){const t=signTex(o.sign,o.signBg||'#1d2b44',o.signFg||'#f6efe0',1024,170,`900 ${o.sign.length>16?70:100}px Impact, Arial`);const sm=new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:0});windowMats.push(sm);const sw=Math.min(along*.9,o.sign.length*1.2+3);mesh(new THREE.PlaneGeometry(sw,sw*170/1024),sm,0,o.signY||Math.min(h-.6,4.2),.12,fg,false);
  BIG.push({x:(x0+x1)/2,z:(z0+z1)/2,name:o.label||o.sign});}
 return b;}
function gable(bg,x0,x1,z0,z1,y,rise,hex){const w=x1-x0,d=z1-z0;const sh=new THREE.Shape();sh.moveTo(-d/2-.4,0);sh.lineTo(d/2+.4,0);sh.lineTo(0,rise);sh.lineTo(-d/2-.4,0);const g=new THREE.ExtrudeGeometry(sh,{depth:w+.6,bevelEnabled:false});scaleUV(g,.25,.25);const m=mesh(g,wallMat(hex,TX.roof),x0-.3,y,(z0+z1)/2,bg);m.rotation.y=Math.PI/2;}
const DIST={};const dist2=n=>{const g=new THREE.Group();scene.add(g);DIST[n]=g;return g;};
// ---- roads ----
{const conc=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xffffff)});
 for(const r of RRECT)strip(r.x0,r.x1,r.z0,r.z1,.011,asph,8);
 for(const p of [[39.5,41.5,-29.5,-22.5],[32.5,39.5,-31.5,-29.5],[39.5,41.5,-31.5,-29.5],[-41.5,-39.5,-29.5,-22.5],[-41.5,-39.5,22.5,29.5]])strip(p[0],p[1],p[2],p[3],0,asph,8,.112);
 const yel=M(0xe8c547,{roughness:.6});const dash=new THREE.PlaneGeometry(.14,2.2);const pts=[];
 const nearX=(x,z)=>RSEG.some(s=>s[0]==='v'&&Math.abs(x-s[1])<6&&z>s[2]-4&&z<s[3]+4)||(Math.abs(x)<RX+6&&Math.abs(z)<RZ+6&&(Math.abs(Math.abs(x)-RX)<6));
 const nearZ=(x,z)=>RSEG.some(s=>s[0]==='h'&&Math.abs(z-s[1])<6&&x>s[2]-4&&x<s[3]+4)||(Math.abs(x)<RX+6&&Math.abs(z)<RZ+6&&(Math.abs(Math.abs(z)-RZ)<6));
 for(const s of RSEG){if(s[0]==='h'){for(let x=s[2]+6;x<=s[3]-6;x+=5)if(!nearX(x,s[1])&&!(Math.abs(x)<RX+4&&Math.abs(s[1])<=RZ))pts.push([x,s[1],Math.PI/2]);}else{for(let z=s[2]+6;z<=s[3]-6;z+=5)if(!nearZ(s[1],z)&&!(Math.abs(z)<RZ+4&&Math.abs(s[1])<=RX))pts.push([s[1],z,0]);}}
 const im=new THREE.InstancedMesh(dash,yel,pts.length);const o=new THREE.Object3D();pts.forEach((p,i)=>{o.position.set(p[0],.022,p[1]);o.rotation.set(-Math.PI/2,0,p[2]);o.updateMatrix();im.setMatrixAt(i,o.matrix);});scene.add(im);
 // street lamps along the new roads
 const lp=new THREE.CylinderGeometry(.07,.1,5.5,6),lb=new THREE.SphereGeometry(.2,8,6);const pm=M(0x2d3136,{metalness:.6,roughness:.4});
 for(const s of RSEG){const L=s[0]==='h'?s[3]-s[2]:s[3]-s[2];for(let t=20;t<L-10;t+=34){const a=s[2]+t;let x,z;if(s[0]==='h'){x=a;z=s[1]+(s[1]>0?-5:5);}else{x=s[1]+(s[1]>0?-5:5);z=a;}if(onNewRoad(x,z,.5)||occupied(x,z,.5)||(Math.abs(x)<RX+8&&Math.abs(z)<RZ+8))continue;const r1=inst('lpole',lp,pm,x,2.75,z),r2=inst('lbulb',lb,bulbM,x,5.5,z);addKnock(addCol(x-.12,x+.12,z-.12,z+.12,5),{x,z,inst:[r1,r2],what:'a street lamp'});}}
}
// ---- downtown ----
{const bg=dist2('downtown');
 bldg(bg,41,51,-43,-31,6,0xd8c3a5,{sign:"SUNNY'S DINER",signBg:'#c0392b',awning:0xc0392b});
 bldg(bg,52,62,-43,-31,5,0xb79a7d,{sign:'PAWN & LOAN',signBg:'#1b1b1b',signFg:'#f2c230',awning:0x2a2a2a});
 bldg(bg,63,75,-43,-31,6,0xc2c7cc,{map:TX.siding,sign:'WESTHAVEN CYCLES',signBg:'#e67e22',awning:0xe67e22,label:'CYCLES'});
 bldg(bg,76,86,-43,-31,5,0xe9d9e6,{sign:'FEATHERS & THREADS',signBg:'#e84393',signFg:'#ffffff',awning:0xe84393,label:'CLOTHES'});
 strip(40,86,-66,-48,.013,asph,8);
 bldg(bg,44,62,-112,-90,22,0x8b939b,{map:TX.office,rep:8,shop:false,windows:false,sign:'MAPLE TOWER',signY:5,label:'TOWER'});
 bldg(bg,68,86,-112,-94,15,0xa2876c,{windows:true,sign:'HARBOR APARTMENTS',signY:4.5,label:'APTS'});
 strip(44,86,-88,-76,.014,new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xd8cdb8)}),2);
 bldg(bg,96,118,-52,-37,7,0x3a4a66,{map:TX.concrete,sign:'WESTHAVEN POLICE',signBg:'#1d2b4a',label:'POLICE'});
 bldg(bg,122,144,-52,-37,8,0xa33a2e,{sign:'WESTHAVEN FIRE DEPT.',signBg:'#c0201e',signFg:'#f2d27a',label:'FIRE DEPT'});
 for(let i=0;i<3;i++)box(5.4,5,.12,M(0xe9e3d6),125.5+i*7,2.6,-36.9,bg);
 strip(95,145,-37,-29.5,.013,asph,8);
 bldg(bg,100,140,-66,-56,9,0xd8d2c6,{map:TX.concrete,sign:'CITY HALL',signBg:'#f4f1ea',signFg:'#1d2b44',label:'CITY HALL'});
 for(let i=0;i<6;i++)cyl(.45,.5,8.4,M(0xf4f1ea),104+i*6.4,4.2,-55,bg,10);
 // gas station
 const cp=new THREE.Group();bg.add(cp);box(24,.6,14,M(0xf6f6f6),110,5.2,-92,cp);box(24.2,.9,.2,M(0xc0201e),110,5,-85,cp);for(const x of [100,110,120])for(const z of [-96,-88])box(.4,5,.4,M(0xd8d8d8),x,2.5,z,cp);
 PLAT.push({x0:98,x1:122,z0:-99,z1:-85,y:5.5});for(const x of [104,110,116]){box(.8,1.6,.6,M(0xc0201e),x,.8,-92,cp);addCol(x-.4,x+.4,-92.3,-91.7,1.6);}
 strip(96,124,-112,-76,.013,asph,8);
 bldg(bg,126,146,-112,-98,4.5,0xf2f2f2,{map:TX.siding,sign:'GAS-N-GO',signBg:'#c0201e',label:'GAS-N-GO'});
 bldg(bg,126,146,-94,-78,6,0xe9d9b8,{map:TX.siding,front:'w',sign:'WESTHAVEN INN',signBg:'#2c5f3a',label:'MOTEL'});
 mergeStatic(bg);}
// ---- Maple Heights (NW) and the west side ----
const HC2=[[0xe8dcc8,0x4a3f36,0x2f4a6a],[0xc8d6e0,0x3c434d,0x7a2e2b],[0xf1e6d2,0x5a4a3c,0x2d5d3c],[0xd9c9b8,0x463d36,0x6e2f4f],[0xdfe8e1,0x3d4a44,0x8c6b2a],[0xf3d9c4,0x584340,0x234a3c],[0xd0cfc9,0x3b4048,0x7b3d2b]];
{const bg=dist2('maple');let i=0;
 for(const x of [-62,-79,-96,-113,-130]){house(x,-39.5,1,...HC2[i++%7],bg);house(x,-106.5,-1,...HC2[i++%7],bg);}
 for(const x of [-74,-91,-108,-125,-142]){house(x,-12.5,-1,...HC2[i++%7],bg);house(x,12.5,1,...HC2[i++%7],bg);}
 bldg(bg,-132,-92,-86,-66,7,0xb06a52,{sign:'WESTHAVEN ELEMENTARY',front:'s',label:'SCHOOL'});
 strip(-88,-64,-90,-60,.013,new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xc9b08a)}),3);
 // playground
 const pm=M(0xd84b3a,{roughness:.5}),pb=M(0x2c5fa8,{roughness:.5});for(const z of [-84,-78]){box(.12,2.6,.12,pm,-84,1.3,z,bg);box(.12,2.6,.12,pm,-80,1.3,z,bg);}box(4.2,.14,.14,pm,-82,2.6,-84,bg);box(4.2,.14,.14,pm,-82,2.6,-78,bg);
 box(1.2,2,1.2,pb,-72,1,-70,bg);const sl=box(1,.1,4,M(0xf2c230),-72,1,-67.4,bg);sl.rotation.x=-.45;addCol(-72.6,-71.4,-70.6,-69.4,2);occupy(-90,-64,-90,-60);
 mergeStatic(bg);}
// ---- farm (SW) ----
const COWS=[];
{const bg=dist2('farm');house(-80,39.5,-1,0xf3efe4,0x5a3a2a,0x8a2a22,bg);house(-136,39.5,-1,0xe9dcc6,0x4a4f56,0x2f4a6a,bg);
 bldg(bg,-122,-100,50,66,7,0xa3322a,{map:TX.siding,shop:false,sign:'MILLER FARM',signBg:'#f4f1ea',signFg:'#a3322a',front:'e',signY:5.5,label:'FARM'});gable(bg,-122,-100,50,66,7.5,4.5,0x5a4038);
 box(.2,5,7,M(0xf4f1ea),-99.9,2.5,58,bg);
 const sil=cyl(3,3,15,M(0xb8bcc0,{metalness:.5,roughness:.4}),-94,7.5,54,bg,18);const dome=mesh(new THREE.SphereGeometry(3,18,8,0,Math.PI*2,0,Math.PI/2),M(0x9aa0a6,{metalness:.6}),-94,15,54,bg);addCol(-97,-91,51,57,15.6).noStand=false;occupy(-98,-90,50,58);
 // pasture fence
 const fm=M(0xe9e3d6,{roughness:.8});const F=[-142,-68,80,114];
 for(let x=F[0];x<=F[1];x+=3){for(const z of [F[2],F[3]]){box(.14,1.2,.14,fm,x,.6,z,bg);}}for(let z=F[2];z<=F[3];z+=3){for(const x of [F[0],F[1]])box(.14,1.2,.14,fm,x,.6,z,bg);}
 for(const z of [F[2],F[3]])for(const y of [.5,1]){box(F[1]-F[0],.1,.06,fm,(F[0]+F[1])/2,y,z,bg);}for(const x of [F[0],F[1]])for(const y of [.5,1]){box(.06,.1,F[3]-F[2],fm,x,y,(F[2]+F[3])/2,bg);}
 addCol(F[0],F[1],F[2]-.1,F[2]+.1,1.2);addCol(F[0],F[1],F[3]-.1,F[3]+.1,1.2);addCol(F[0]-.1,F[0]+.1,F[2],F[3],1.2);addCol(F[1]-.1,F[1]+.1,F[2],F[3],1.2);occupy(F[0]-1,F[1]+1,F[2]-1,F[3]+1);
 strip(F[0],F[1],F[2],F[3],.006,new THREE.MeshStandardMaterial({color:col(0x6f8f3a),roughness:1}),4);
 for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(1.3,1,1.6,M(0xd8b860,{roughness:1}),-134+i*6,.5,104+j*3,bg);
 mergeStatic(bg);
 for(let i=0;i<7;i++){const g=new THREE.Group();const w=M(0xf6f4ee,{roughness:.9}),bk=M(0x1c1c1c,{roughness:.9}),pk=M(0xe8a0a0,{roughness:.8});const body=box(.9,.8,1.7,w,0,1.05,0,g);box(.92,.5,.6,bk,0,1.15,.2,g);box(.6,.5,.5,bk,0,1.35,-.4,g);
  const hd=new THREE.Group();hd.position.set(0,1.35,.95);g.add(hd);box(.45,.45,.6,w,0,0,.05,hd);box(.38,.25,.2,pk,0,-.12,.38,hd);for(const s of [-1,1]){box(.18,.06,.06,w,s*.3,.15,0,hd);cone(.03,.15,M(0xe9e3d6),s*.14,.32,-.05,hd,6);}
  const legs=[];for(const [x,z] of [[-.3,.6],[.3,.6],[-.3,-.6],[.3,-.6]]){const l=new THREE.Group();l.position.set(x,.65,z);g.add(l);box(.16,.65,.16,w,0,-.32,0,l);legs.push(l);}
  scene.add(g);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});const cw={g,hd,legs,pos:V(rand(-136,-74),0,rand(84,110)),rot:rand(0,6),tgt:null,t:rand(0,5),name:'Cow',h2:1.6,sayCD:0,bubbleT:0,flee:0};g.position.copy(cw.pos);COWS.push(cw);}}
// ---- south: Animal Control HQ, trailer park, self storage ----
const ACHQ={x:-32,z:97};
{const bg=dist2('south');
 bldg(bg,-46,-18,88,104,6,0xe6e6e0,{map:TX.concrete,sign:'COUNTY ANIMAL CONTROL',signBg:'#f4f4f4',signFg:'#1a1a1a',front:'s',label:'ANIMAL CONTROL'});
 strip(-52,-10,104,118,.013,asph,8);
 const fm=M(0x9aa0a6,{metalness:.6,roughness:.4});const fenceRun=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0);for(let t=0;t<=L;t+=3){const x=x0+(x1-x0)*t/L,z=z0+(z1-z0)*t/L;cyl(.05,.05,2.4,fm,x,1.2,z,bg,6);}const p=mesh(new THREE.PlaneGeometry(L,2.2),new THREE.MeshStandardMaterial({color:col(0xb8bec4),transparent:true,opacity:.35,side:THREE.DoubleSide,metalness:.5}),(x0+x1)/2,1.2,(z0+z1)/2,bg,false);p.rotation.y=Math.atan2(-(z1-z0),x1-x0);
  addCol(Math.min(x0,x1)-.08,Math.max(x0,x1)+.08,Math.min(z0,z1)-.08,Math.max(z0,z1)+.08,2.4).noStand=true;};
 fenceRun(-54,84,-54,116);fenceRun(-54,84,-8,84);fenceRun(-8,84,-8,116);fenceRun(-54,116,-38,116);fenceRun(-24,116,-8,116);
 // trailer park
 const tc=[0xf2efe6,0xd9e6ee,0xe8dcc8,0xc9d8cf,0xf3d9c4,0xe0e0e0];let k=0;
 for(let x=8;x<=74;x+=13)for(const z of [86,104]){const c2=tc[k++%tc.length];bldg(bg,x,x+4,z,z+11,3,c2,{map:TX.siding,shop:false,trim:0x9a9a9a});box(1,2,.1,M(0x7a5c3a),x+4.05,1,z+5,bg).rotation.y=Math.PI/2;}
 BIG.push({x:41,z:99,name:'TRAILER PARK'});
 // strip mall (was self storage): six shops, doors at x+5.6 on the south road
 {const nb=BIG.length;const SH=[['RISE & SHINE','#b5651d','#fff4dc',0xf3e3c3,0xb5651d],['HOLY DONUT','#e84393','#ffffff',0xf7c6d9,0xe84393],["QUACK'S RX",'#2e8b57','#ffffff',0xe8f0ea,0x2e8b57],['SUDS CITY','#2c5fa8','#ffffff',0xcfe3f0,0x2c5fa8],['PLUME & INK','#9b59b6','#ffffff',0x4a4a52,0x9b59b6],['THE HONK HOLE','#111111','#ff4fa8',0x4a3434,0x111111]];
  SH.forEach(([sg,sb,sf,hex,aw],i)=>{const x=12+i*8;bldg(bg,x,x+7,58,70,4,hex,{map:TX.concrete,sign:sg,signBg:sb,signFg:sf,awning:aw,trim:0x8a8a8a});});BIG.length=nb;BIG.push({x:36,z:64,name:'STRIP MALL'});}
 // The Lucky Duck casino
 bldg(bg,-54,-32,56,69,7,0x3a2350,{map:TX.concrete,sign:'THE LUCKY DUCK',signBg:'#1a0f2a',signFg:'#f2c230',awning:0xc0392b,trim:0xc9a03a,label:'CASINO'});
 for(let i=0;i<9;i++){const b=sph(.09,new THREE.MeshStandardMaterial({color:col(0xfff2c0),emissive:col(i%2?0xf2c230:0xff4fa8),emissiveIntensity:1.2}),-52+i*2.4,5.6,69.2,bg,6,4);b.castShadow=false;}
 // Feather & Torque Customs: shop building with an open service bay in front
 bldg(bg,64,84,56,62.5,5,0x5a5f66,{map:TX.concrete,shop:false,sign:'FEATHER & TORQUE CUSTOMS',signBg:'#111111',signFg:'#ff8a1f',label:'MOD SHOP',signY:4.2});
 for(const x of [68.5,79.5])box(6,3.4,.1,M(0x9aa0a6,{metalness:.5,roughness:.5}),x,1.7,62.56,bg);box(19,.06,8.4,M(0x3a3c3e,{roughness:.95}),74,.04,66.9,bg,false);
 for(const x of [66.5,81.5])box(.12,.02,8,M(0xf2c230),x,.08,66.9,bg,false);for(const x of [72,76]){box(.25,1.6,.25,M(0xf2c230,{metalness:.3}),x,.8,63.3,bg);}box(4.3,.12,.5,M(0xf2c230,{metalness:.3}),74,1.55,63.3,bg);
 occupy(63,85,62,71.5);
 // Murphy's side door (east wall), open 11 AM - 2 AM
 box(.1,2.2,1.2,M(0x2f4a35),-2.95,1.1,41.5,bg);{const t=signTex("MURPHY'S · 11 AM – 2 AM",'#1f3a2a','#f2d27a',1024,120,'900 64px Georgia, serif');const m=mesh(new THREE.PlaneGeometry(2.2,.26),new THREE.MeshStandardMaterial({map:t,emissive:col(0x3a2a10),emissiveIntensity:.4}),-2.93,2.5,41.5,bg,false);m.rotation.y=Math.PI/2;}
 BLDR.push([-13,-3,37.5,45.5,0x8a5a4a]);
 mergeStatic(bg);}
// ---- east: burger barn, warehouses, junkyard ----
{const bg=dist2('east');
 bldg(bg,70,84,-16,-2,4.5,0xe9b44c,{map:TX.siding,front:'e',sign:'BURGER BARN',signBg:'#8a2a22',signFg:'#f9d65c',awning:0x8a2a22,label:'BURGERS'});
 strip(64,87,2,26,.013,asph,8);
 // basketball court
 strip(68,84,34,50,.013,new THREE.MeshStandardMaterial({color:col(0x3f6e8a),roughness:.9}),4);for(const z of [34.6,49.4]){box(.15,3,.15,M(0x555555),76,1.5,z,bg);box(1.8,1.1,.08,M(0xf4f4f4),76,3.3,z+(z<40?.3:-.3),bg);}occupy(67,85,33,51);
 bldg(bg,100,140,-18,10,9,0x8a8f94,{map:TX.concrete,rep:6,shop:false,sign:'WESTHAVEN SHIPPING CO.',signBg:'#2b3a4a',front:'w',signY:7,label:'WAREHOUSE'});
 for(let i=0;i<3;i++)box(.12,5,4.4,M(0x6b7178),99.9,2.5,-12+i*8,bg);
 bldg(bg,100,126,20,48,8,0x9c8a72,{map:TX.concrete,rep:6,shop:false,front:'w',sign:'COLD STORAGE',signBg:'#1d3b5a',signY:6.5,label:'COLD STORAGE'});
 // junkyard
 const jm=[0x7a3b2b,0x4a5a6a,0x6a6a3a,0x5a4a5a,0x8a6a3a];for(let i=0;i<14;i++){const x=rand(130,144),z=rand(24,68),n=1+Math.floor(Math.random()*3);if(z>32&&z<56&&x<142)continue;for(let j=0;j<n;j++){const b=box(1.8,.9,4,M(pick(jm),{roughness:.8,metalness:.3}),x+rand(-.3,.3),.45+j*.92,z+rand(-.3,.3),bg);b.rotation.y=rand(-.4,.4);}addCol(x-1.1,x+1.1,z-2.1,z+2.1,n*.92);}
 const jf=M(0x6b5a4a,{roughness:.9});box(.2,2.6,12,jf,128,1.3,28,bg);box(.2,2.6,16,jf,128,1.3,62,bg);for(const z of [34,54])box(.35,3,.35,M(0x3a3a3a),128,1.5,z,bg);addCol(127.9,128.1,22,34,2.6);addCol(127.9,128.1,54,70,2.6);BIG.push({x:137,z:46,name:'JUNKYARD'});occupy(127,147,20,71);
 // radio tower
 for(let i=0;i<10;i++){const s=1-i/12;box(.12,3,.12,M(0xc0201e),118+(-1.2*s),1.5+i*3,100+(-1.2*s),bg);box(.12,3,.12,M(0xf4f4f4),118+1.2*s,1.5+i*3,100-1.2*s,bg);box(.12,3,.12,M(0xc0201e),118-1.2*s,1.5+i*3,100+1.2*s,bg);box(.12,3,.12,M(0xf4f4f4),118+1.2*s,1.5+i*3,100+1.2*s,bg);}
 addCol(116.6,119.4,98.6,101.4,30).noStand=true;occupy(115,121,97,103);
 mergeStatic(bg);}
occupy(-64,-42,-24,-10);occupy(-93,-61,-95,-69);// pickleball court and mini golf (built later)
occupy(93,149,77,119);// reserved for the car lots and the parking garage (built later)
// ---- scenery: forests, border, invisible edge ----
occupy(40,86,-66,-48);occupy(44,86,-88,-76);occupy(95,145,-37,-29.5);occupy(96,124,-112,-76);occupy(64,87,2,26);occupy(-54,-8,84,118);occupy(6,80,84,116);occupy(10,62,56,72);
{let n=0;for(let i=0;i<2600&&n<330;i++){const x=rand(-EDGE_X,EDGE_X),z=rand(-EDGE_Z,EDGE_Z);if(onNewRoad(x,z,4)||occupied(x,z,3))continue;if(Math.abs(x)<RX+30&&Math.abs(z)<RZ+30)continue;tree(x,z,rand(.9,1.6),false);n++;}
 for(let i=0;i<420;i++){const side=i%4;let x,z;const d=rand(2,26);if(side===0){x=rand(-EDGE_X-26,EDGE_X+26);z=-EDGE_Z-d;}else if(side===1){x=rand(-EDGE_X-26,EDGE_X+26);z=EDGE_Z+d;}else if(side===2){z=rand(-EDGE_Z,EDGE_Z);x=-EDGE_X-d;}else{z=rand(-EDGE_Z,EDGE_Z);x=EDGE_X+d;}tree(x,z,rand(1.3,2.2),false);}
 for(const [x0,x1,z0,z1] of [[-EDGE_X-6,-EDGE_X,-EDGE_Z-6,EDGE_Z+6],[EDGE_X,EDGE_X+6,-EDGE_Z-6,EDGE_Z+6],[-EDGE_X-6,EDGE_X+6,-EDGE_Z-6,-EDGE_Z],[-EDGE_X-6,EDGE_X+6,EDGE_Z,EDGE_Z+6]]){const c=addCol(x0,x1,z0,z1,80);c.noStand=true;}}

/* ---------- backyard pools and garages ----------
   Some houses get a pool out back (swim in it: it counts as water, cools menace, cleans you) and some get a garage
   beside them (walk or drive in to hide; police lose you faster). Spots are picked where there's room. */
const POOLS=[],GARAGES=[];
{const free=(x0,x1,z0,z1,self)=>!CL.some(c=>c.h>0&&c.x1>x0-.4&&c.x0<x1+.4&&c.z1>z0-.4&&c.z0<z1+.4)&&!HOUSES.some(h=>h!==self&&Math.abs(h.x-(x0+x1)/2)<9&&Math.abs(h.z-(z0+z1)/2)<8)&&![[x0,z0],[x1,z0],[x0,z1],[x1,z1],[(x0+x1)/2,(z0+z1)/2]].some(([x,z])=>onRoad(x,z)||onNewRoad(x,z,1.5)||inPond(x,z,1.3))&&Math.abs(x0)<EDGE_X&&Math.abs(z0)<EDGE_Z;
 const tileT=ctex(128,128,(g,w,h)=>{g.fillStyle='#3fb6d8';g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.35)';g.lineWidth=2;for(let i=0;i<=w;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,h);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(w,i);g.stroke();}g.strokeStyle='rgba(255,255,255,.25)';for(let i=0;i<6;i++){g.beginPath();g.moveTo(Math.random()*w,Math.random()*h);g.bezierCurveTo(Math.random()*w,Math.random()*h,Math.random()*w,Math.random()*h,Math.random()*w,Math.random()*h);g.stroke();}},true);
 tileT.repeat.set(2,1);const poolM=new THREE.MeshStandardMaterial({map:tileT,roughness:.08,metalness:.1,transparent:true,opacity:.92,emissive:col(0x0a3a4a),emissiveIntensity:.4});const rimM=M(0xe8e3d8,{roughness:.8}),garM=M(0xd8d2c6,{roughness:.9}),doorM=M(0x5a5f66,{metalness:.3,roughness:.6});
 let np=0,ng=0;HOUSES.forEach((h,i)=>{const fz=h.face||1;
  // pool behind the house
  if(np<8&&i%3!==2){const cx=h.x+(i%2?1.5:-1.5),cz=h.z-fz*10.5,w=6.4,d=3.6;if(free(cx-w/2-.6,cx+w/2+.6,cz-d/2-.6,cz+d/2+.6,h)){np++;const g=new THREE.Group();scene.add(g);
    const wt=mesh(new THREE.PlaneGeometry(w,d),poolM,cx,.05,cz,g,false);wt.rotation.x=-Math.PI/2;for(const [bw,bd,bx,bz] of [[w+1.2,.6,0,d/2+.3],[w+1.2,.6,0,-d/2-.3],[.6,d,w/2+.3,0],[.6,d,-w/2-.3,0]])box(bw,.14,bd,rimM,cx+bx,.07,cz+bz,g);
    for(const sx of [-.25,.25]){const r=cyl(.025,.025,1,M(0xc0c4c8,{metalness:.8}),cx+w/2-.6+sx,.5,cz+d/2+.15,g,6);}const fl=mesh(new THREE.TorusGeometry(.42,.13,8,18),M(pick([0xff6f91,0xffd23f,0x6fd3ff])),cx-1.4,.12,cz+.3,g,false);fl.rotation.x=-Math.PI/2;
    POOLS.push({x0:cx-w/2,x1:cx+w/2,z0:cz-d/2,z1:cz+d/2,cx,cz});occupy(cx-w/2-1,cx+w/2+1,cz-d/2-1,cz+d/2+1);}}
  // garage beside the house, door facing the street
  if(ng<10){for(const side of [1,-1]){const cx=h.x+side*8.2,cz=h.z+fz*.5,w=4.2,d=6.6;if(!free(cx-w/2,cx+w/2,cz-d/2,cz+d/2,h))continue;ng++;const g=new THREE.Group();scene.add(g);const H=2.9;
    // walls: back and sides; the street side is a roll-up door that's open
    const back=cz-fz*d/2;box(w,H,.2,garM,cx,H/2,back,g);addCol(cx-w/2,cx+w/2,Math.min(back,back-fz*.2),Math.max(back,back-fz*.2),H);
    for(const sx of [-1,1]){box(.2,H,d,garM,cx+sx*w/2,H/2,cz,g);addCol(cx+sx*w/2-.1,cx+sx*w/2+.1,cz-d/2,cz+d/2,H);}
    box(w+.3,.18,d+.3,M(0x5a4a44),cx,H+.09,cz,g);box(w-.3,.55,.08,doorM,cx,H-.3,cz+fz*d/2,g);box(w,.05,d,M(0x8a8478),cx,.02,cz,g);
    const t=signTex('GARAGE','#d8d2c6','#5a5f66',512,96,'800 56px Arial');mesh(new THREE.PlaneGeometry(1.4,.26),new THREE.MeshStandardMaterial({map:t}),cx,H-.75,cz+fz*(d/2+.06),g,false).rotation.y=fz>0?0:Math.PI;
    GARAGES.push({x0:cx-w/2+.2,x1:cx+w/2-.2,z0:cz-d/2+.2,z1:cz+d/2-.2,cx,cz,face:fz});occupy(cx-w/2-1,cx+w/2+1,cz-d/2-1,cz+d/2+4);break;}}});}
function inPool(x,z){for(const p of POOLS)if(x>p.x0&&x<p.x1&&z>p.z0&&z<p.z1)return p;return null;}
function inGarage(x,z){for(const g of GARAGES)if(x>g.x0&&x<g.x1&&z>g.z0&&z<g.z1)return g;return null;}
// ground cover: tall grass, wildflower patches, loose bushes, dirt patches; hill forests. All instanced.
{const inCL=(x,z,m)=>CL.some(c=>c.h>0&&x>c.x0-m&&x<c.x1+m&&z>c.z0-m&&z<c.z1+m);const nearHouse=(x,z)=>HOUSES.some(h=>Math.abs(h.x-x)<7.5&&Math.abs(h.z-z)<12);
 const ok=(x,z)=>!onNewRoad(x,z,1.5)&&!onRoad(x,z)&&!onWalk(x,z)&&!inPond(x,z,1.25)&&!inCL(x,z,.6)&&!nearHouse(x,z)&&!(x>STORE.x0-1.5&&x<STORE.x1+1.5&&z>STORE.z0-1.5&&z<STORE.z1+1.5)&&!(x>93&&x<149&&z>77&&z<119)&&!(x>-64&&x<-42&&z>-24&&z<-10)&&!(x>-93&&x<-61&&z>-95&&z<-69)&&!(x>63&&x<85&&z>62&&z<71.5)&&![...POOLS,...GARAGES].some(q=>x>q.x0-1.2&&x<q.x1+1.2&&z>q.z0-1.2&&z<q.z1+1.2);
 const tg=[0x6f9e45,0x7fae4e,0x5d8a3a,0x8fb85a,0x77a24a];let n=0;
 for(let i=0;i<12000&&n<3000;i++){const x=rand(-EDGE_X+2,EDGE_X-2),z=rand(-EDGE_Z+2,EDGE_Z-2);if(!ok(x,z))continue;n++;const c=tg[n%tg.length];
  for(let k=0;k<5;k++){const s=rand(.018,.032),h=rand(.28,.6),lx=rand(-.5,.5),lz=rand(-.5,.5);inst('tuft',GEO.tuft,tuftM,x+rand(-.12,.12),h/2,z+rand(-.12,.12),lx*.5,rand(0,3),lz*.5,s,h,s,c);}}
 let p=0;for(let i=0;i<900&&p<70;i++){const x=rand(-EDGE_X+4,EDGE_X-4),z=rand(-EDGE_Z+4,EDGE_Z-4);if(!ok(x,z)||!ok(x+1.5,z)||!ok(x-1.5,z))continue;p++;flowerAt(x,z,14+Math.floor(rand(0,14)),rand(2,3.5),p*7);}
 let b=0;for(let i=0;i<1500&&b<140;i++){const x=rand(-EDGE_X+3,EDGE_X-3),z=rand(-EDGE_Z+3,EDGE_Z-3);if(!ok(x,z))continue;b++;bushAt(x,z,rand(.8,1.4),b);}
 const dirtG=new THREE.CircleGeometry(1,10);dirtG.rotateX(-Math.PI/2);const dirtM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,map:TX.concrete});let d=0;
 for(let i=0;i<800&&d<60;i++){const x=rand(-EDGE_X+3,EDGE_X-3),z=rand(-EDGE_Z+3,EDGE_Z-3);if(!ok(x,z))continue;d++;const r=rand(.8,2.2);inst('dirt',dirtG,dirtM,x,.008+d*.0001,z,0,rand(0,6),0,r,1,r*rand(.6,1),[0x8a7a5a,0x7a6a4a,0x9a8a68][d%3]);}
 // forests on the hills
 let t=0;for(let i=0;i<4000&&t<900;i++){const x=rand(-390,390),z=rand(-390,390),h=hillH(x,z);if(h<1.2||Math.hypot(x,z)>395)continue;t++;tree(x,z,rand(1.2,2.3),false,h-.2);}}
buildInst();for(const k in INST)delete INST[k];
/* ---------- vehicles ---------- */
/* Cars are built from named parts so they can come apart (see carDamage / partOff in the physics section).
   Real parts (bumpers, mirrors, wheels, grille, lights, tailgate) are meshes. Hood, trunk and doors are "virtual":
   they're painted onto the body and only become meshes when they come off, so intact cars cost no extra draw calls. */
// box with rounded edges: segment rows are packed toward the edges, then pushed onto a radius-r rounding
function roundBox(w,h,d,r,seg){const [sx,sy,sz]=seg,ge=new THREE.BoxGeometry(w,h,d,sx,sy,sz),p=ge.attributes.position,hw=[w/2,h/2,d/2],v=[0,0,0];
 for(let i=0;i<p.count;i++){v[0]=p.getX(i);v[1]=p.getY(i);v[2]=p.getZ(i);const inner=[0,0,0];
  for(let a=0;a<3;a++){const u=v[a]/hw[a];v[a]=Math.sign(u)*(1-Math.pow(1-Math.abs(u),2.2))*hw[a];const lim=Math.max(0,hw[a]-r);inner[a]=clamp(v[a],-lim,lim);}
  const dx=v[0]-inner[0],dy=v[1]-inner[1],dz=v[2]-inner[2],l=Math.hypot(dx,dy,dz);if(l>1e-6){const k=Math.min(r,hw[0],hw[1],hw[2])/l;p.setXYZ(i,inner[0]+dx*k,inner[1]+dy*k,inner[2]+dz*k);}}
 ge.computeVertexNormals();return ge;}
const CARMAT={};function carMats(){if(!CARMAT.bump){CARMAT.bump=M(0x1c1c1e,{roughness:.55});CARMAT.hole=M(0x24221f,{roughness:.95});CARMAT.engine=M(0x3d3d3d,{roughness:.55,metalness:.5});CARMAT.crack=M(0x434c55,{roughness:.9,metalness:0});}return CARMAT;}
function makeCar(type,hex){if(type==='moto'||type==='moped'||type==='bike')return makeBike(type,hex);
 const g=new THREE.Group();const paint=M(hex,{roughness:.3,metalness:.55});const glass=M(0x16222b,{roughness:.05,metalness:.7});const dark=M(0x161616,{roughness:.85});const chrome=M(0xd0d0d0,{metalness:.9,roughness:.25});const CM=carMats();
 let L=4.5,Wd=1.85,lowH=.68,lowY=.6;const wheels=[],parts=[],glassM=[];let body,cabF,cabB;
 if(type==='suv'){L=4.8;lowH=.85;lowY=.72;}else if(type==='sports'){L=4.3;lowH=.5;lowY=.48;Wd=1.92;}else if(type==='limo'){L=7.4;lowH=.66;lowY=.58;}else if(type==='pickup'){L=5.3;lowH=.8;lowY=.7;}else if(type==='van'){L=5.6;Wd=2;}else if(type==='bus'){L=9.5;Wd=2.45;}
 const big=type==='van'||type==='bus',bus=type==='bus',top=lowY+lowH/2;
 // part(name, kind, hp, local x/z centre, local x/z half-footprint, make(), extra)
 const part=(n,k,hp,x,z,hx,hz,make,o)=>{const p=Object.assign({n,k,hp,hp0:hp,x,z,hx,hz,make,off:false},o||{});if(k!=='virt'&&make){p.m=make();p.pos0=p.m.position.clone();p.rot0=p.m.rotation.clone();}parts.push(p);return p;};
 const deco=new THREE.Group();g.add(deco);
 if(big){const H=bus?2.4:2.1,Y=bus?1.55:1.4;body=mesh(roundBox(Wd,H,L,.16,[6,6,16]),paint,0,Y,0,g);glassM.push(mesh(roundBox(Wd+.02,.6,L*.92,.05,[3,3,8]),glass,0,bus?2.1:1.9,bus?.1:-.3,g),box(Wd*.9,.9,.06,glass,0,bus?2.1:1.95,L/2+.01,g));if(bus){box(Wd+.03,.1,L,dark,0,1.3,0,g);const st=box(.05,.4,.6,M(0xc0392b),-Wd/2-.04,1.6,L/2-1.2,g);}else{box(Wd+.02,.25,L*.5,M(0xd35400),0,1.1,-.6,g);}
  cabF=L/2;cabB=-L/2;
  if(!bus)for(const s of [-1,1])part(s>0?'doorL':'doorR','virt',22,s*Wd/2,L/2-1.05,.08,.5,()=>box(.06,1.3,1,paint,s*(Wd/2+.02),1.2,L/2-1.05,g),{hole:()=>box(.04,1.2,.9,CM.hole,s*(Wd/2+.006),1.2,L/2-1.05,g)});
  for(const s of [-1,1])part('mirror'+s,'panel',8,s*(Wd/2+.12),L/2-.35,.12,.08,()=>box(.12,.22,.1,dark,s*(Wd/2+.1),1.75,L/2-.35,g));}
 else{body=mesh(roundBox(Wd,lowH,L,.13,[6,4,16]),paint,0,lowY,0,g);box(Wd-.06,.1,L-.2,dark,0,lowY-lowH/2+.03,0,deco);
  if(type==='pickup'){glassM.push(mesh(roundBox(Wd-.1,.62,1.9,.08,[4,4,6]),glass,0,top+.3,.6,g));box(Wd-.06,.06,1.8,paint,0,top+.63,.6,g);cabF=1.55;cabB=-.35;
   part('tailgate','panel',18,0,-L/2+.04,Wd/2,.08,()=>box(Wd,.4,.08,paint,0,top+.2,-L/2+.04,g),{up:1});for(const s of [-1,1])box(.08,.4,2.3,paint,s*(Wd/2-.04),top+.2,-1.25,g);}
  else{const cl=type==='suv'?3.1:type==='sports'?1.8:type==='limo'?4.6:2.4,cz=type==='suv'?-.4:type==='sports'?-.45:type==='limo'?-.5:-.25,gh=type==='suv'?.68:type==='sports'?.4:.55;glassM.push(mesh(roundBox(Wd-.14,gh,cl,.09,[4,4,8]),glass,0,top+gh/2,cz,g));mesh(roundBox(Wd-.16,.07,cl-.25,.03,[3,1,4]),paint,0,top+gh+.02,cz,g);cabF=cz+cl/2;cabB=cz-cl/2;}
  const hl=L/2-cabF-.08,hz=(cabF+L/2)/2;
  part('hood','virt',24,0,hz,Wd/2,hl/2+.05,()=>box(Wd-.04,.05,hl,paint,0,top+.02,hz,g),{up:1,hole:()=>box(Wd-.34,.07,hl-.25,CM.engine,0,top+.01,hz,g)});
  if(type==='sedan'||type==='sports'||type==='limo'){const tl=cabB+L/2-.08,tz=(cabB-L/2)/2;part('trunk','virt',22,0,tz,Wd/2,tl/2+.05,()=>box(Wd-.04,.05,tl,paint,0,top+.02,tz,g),{up:1,hole:()=>box(Wd-.34,.07,tl-.2,CM.hole,0,top+.01,tz,g)});}
  const dl=type==='pickup'?1.3:(cabF-cabB)*.72,dz=type==='pickup'?.75:(cabF+cabB)/2+.1;
  for(const s of [-1,1])part(s>0?'doorL':'doorR','virt',20,s*Wd/2,dz,.08,dl/2,()=>box(.06,lowH-.14,dl,paint,s*(Wd/2+.02),lowY+.03,dz,g),{hole:()=>box(.04,lowH-.18,dl-.1,CM.hole,s*(Wd/2+.006),lowY+.03,dz,g)});
  for(const s of [-1,1])part('mirror'+s,'panel',7,s*(Wd/2+.1),cabF-.2,.12,.06,()=>box(.16,.1,.08,paint,s*(Wd/2+.1),top+.16,cabF-.2,g));}
 const by=big?.42:lowY-lowH/2+.14,bh=big?16:11;
 part('bumperF','panel',bh,0,L/2+.06,Wd/2,.1,()=>box(Wd+.06,.22,.16,CM.bump,0,by,L/2+.07,g));
 part('bumperR','panel',bh,0,-L/2-.06,Wd/2,.1,()=>box(Wd+.06,.22,.16,CM.bump,0,by,-L/2-.07,g));
 {const archM=M(0x0e0e0e,{roughness:.9});for(const s of [-1,1])for(const f of [-1,1]){const a=mesh(new THREE.CircleGeometry(.45,18,0,Math.PI),archM,s*(Wd/2+.004),.36,f*L*.33,deco,false);a.rotation.y=s*Math.PI/2;}mergeKids(deco);}
 for(const s of [-1,1])for(const f of [-1,1]){const wx=s*(Wd/2-.08),wz=f*L*.33;const p=part('wheel'+wheels.length,'wheel',26,wx,wz,.2,.36,()=>{const w=cyl(.36,.36,.26,dark,wx,.36,wz,g,16);w.rotation.z=Math.PI/2;cyl(.2,.2,.27,chrome,0,0,0,w,10);return w;},{wi:wheels.length});wheels.push({m:p.m,lx:wx,lz:wz});}
 const hlM=M(0xffffff,{emi:0xfff6d8,emissiveIntensity:.6}),tlM=M(0x8a0d0d,{emi:0xff2020,emissiveIntensity:.5});
 const fy=bus?.9:(type==='van'?.8:lowY+.1);
 for(const s of [-1,1]){part('head'+s,'light',5,s*(Wd/2-.3),L/2,.18,.08,()=>box(.35,.15,.05,hlM,s*(Wd/2-.3),fy,L/2+.01,g,false),{shard:0xfff6d8});part('tail'+s,'light',5,s*(Wd/2-.25),-L/2,.16,.08,()=>box(.3,.15,.05,tlM,s*(Wd/2-.25),fy,-L/2-.01,g,false),{shard:0xff3030});}
 part('grille','panel',12,0,L/2,Wd*.3,.08,()=>box(Wd*.6,.2,.05,chrome,0,fy-.12,L/2+.02,g,false));
 part('glass','glass',big?22:18,0,(cabF+cabB)/2,Wd/2,(cabF-cabB)/2,null,{ms:glassM,glassMat:glass});
 g.rotation.order='YXZ';const roofY=bus?2.75:type==='van'?2.45:type==='pickup'?top+.66:type==='suv'?top+.74:top+.61;
 return {g,L,W:Wd,wheels,roofY,type,flat:[0,0,0,0],flatN:0,alarmT:0,parts,body};
}
// parked
const PARKED=[];
function parkCar(c){const cs=Math.cos(c.hd),sn=Math.sin(c.hd);let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [lx,lz] of [[-c.W/2,-c.L/2],[c.W/2,-c.L/2],[-c.W/2,c.L/2],[c.W/2,c.L/2]]){const x=c.pos.x+lx*cs+lz*sn,z=c.pos.z-lx*sn+lz*cs;x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);}
 const ax=Math.abs(cs)>.7||Math.abs(sn)>.7;const sh=ax?.15:.45;c.col=addCol(x0+sh,x1-sh,z0+sh,z1-sh,c.roofY-.2);c.plat={x0:x0+sh+.2,x1:x1-sh-.2,z0:z0+sh+.4,z1:z1-sh-.4,y:c.roofY,car:c};PLAT.push(c.plat);}
function unparkCar(c){if(c.col){c.col.h=-1;c.col=null;}if(c.plat){const i=PLAT.indexOf(c.plat);if(i>=0)PLAT.splice(i,1);c.plat=null;}}
[[34.5,36,0x8d99a6,'sedan'],[37.5,36,0x7b1e1e,'suv'],[43.5,36,0x1e2a3a,'sedan'],[37.5,46,0xe3e3df,'pickup'],[46.5,46,0x23402e,'suv'],[-43.6,-34.5,0x4a6b8a,'sedan'],[20.4,-34.5,0x222222,'suv']].forEach(p=>{const c=makeCar(p[3],p[2]);const rot=p[1]<40&&p[1]>0?0:Math.PI;c.g.position.set(p[0],0,p[1]);c.g.rotation.y=p[1]<0?0:rot;scene.add(c.g);c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});const hd=c.g.rotation.y;PARKED.push(Object.assign(c,{pos:V(p[0],0,p[1]),parked:true,v:0,hd,name:'Car alarm',h:1.6,sayCD:0,bubbleT:0,lines:{},dir:{x:Math.sin(hd),z:Math.cos(hd)}}));parkCar(c);});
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
function wipeout(c,dx,dz){const s=Math.abs(c.sp);hurtGoose(8+s*1.3,'crash');if(!playFile('crash',c.pos,.7))sCrash(c.pos);exitCar();c.g.rotation.z=1.25;goose.push.set(-dx*Math.min(6,s*.4),0,-dz*Math.min(6,s*.4));goose.vy=4;goose.air=true;goose.pos.y=.6;G.shake=.4;chaos(10,'Wiped out on '+carLabel(c),c.pos);toast('<em>Wipeout.</em>You came off the bike.','bad');gooseRagdoll(-dx*Math.min(6,s*.4)+rand(-1,1),4.5+s*.12,-dz*Math.min(6,s*.4)+rand(-1,1));}

{const wl=M(0xf2f2ee);for(let x=33;x<=50;x+=3){box(.1,.01,4.6,wl,x,.02,36,scene,false);box(.1,.01,4.6,wl,x,.02,46,scene,false);}}

// lanes
function makePath(A,B,R,rev){const segs=[];const sx=2*(A-R),sz=2*(B-R),arc=Math.PI*R/2;
 segs.push({t:'l',x:-A+R,z:-B,dx:1,dz:0,len:sx},{t:'a',cx:A-R,cz:-B+R,a0:-Math.PI/2,len:arc},{t:'l',x:A,z:-B+R,dx:0,dz:1,len:sz},{t:'a',cx:A-R,cz:B-R,a0:0,len:arc},{t:'l',x:A-R,z:B,dx:-1,dz:0,len:sx},{t:'a',cx:-A+R,cz:B-R,a0:Math.PI/2,len:arc},{t:'l',x:-A,z:B-R,dx:0,dz:-1,len:sz},{t:'a',cx:-A+R,cz:-B+R,a0:Math.PI,len:arc});
 let L=0;segs.forEach(s=>{s.s0=L;L+=s.len;});return {segs,L,R,rev};}
function pathAt(p,s,out){s=((s%p.L)+p.L)%p.L;if(p.rev)s=p.L-s;let sg=p.segs[p.segs.length-1];for(const q of p.segs){if(s<q.s0+q.len){sg=q;break;}}const d=s-sg.s0;let x,z,dx,dz;
 if(sg.t==='l'){x=sg.x+sg.dx*d;z=sg.z+sg.dz*d;dx=sg.dx;dz=sg.dz;}else{const th=sg.a0+d/p.R;x=sg.cx+p.R*Math.cos(th);z=sg.cz+p.R*Math.sin(th);dx=-Math.sin(th);dz=Math.cos(th);}
 if(p.rev){dx=-dx;dz=-dz;}out.x=x+(p.ox||0);out.z=z+(p.oz||0);out.dx=dx;out.dz=dz;return out;}
const LANES=[makePath(RX-1.75,RZ-1.75,5,false),makePath(RX+1.75,RZ+1.75,7,true)];LANES.push(makePath(OX-1.75,OZ-1.75,9,false),makePath(OX+1.75,OZ+1.75,11,true));{const a=makePath(27-1.75,22-1.75,5,false),b=makePath(27+1.75,22+1.75,7,true);a.ox=b.ox=63;a.oz=b.oz=-48;LANES.push(a,b);}
const cars=[];
const carDefs=[[0,'sedan',0x9a2b2b],[0,'suv',0x2c3e50],[0,'van',0xf2f2f0],[0,'sedan',0xc9c9c4],[0,'pickup',0x3d5a3a],[1,'bus',0xf2b705],[1,'sedan',0x1f4e79],[1,'suv',0x6b6f74],[1,'sedan',0x7a5c3a],[2,'sedan',0x8e44ad],[2,'pickup',0xc0392b],[2,'suv',0x16a085],[2,'van',0xf2f2f0],[2,'sedan',0x34495e],[3,'suv',0x2c3e50],[3,'sedan',0xd35400],[3,'pickup',0x7f8c8d],[3,'sedan',0x27ae60],[3,'bus',0xf2b705],[4,'sedan',0xbdc3c7],[4,'suv',0x5d4037],[5,'sedan',0x1abc9c],[5,'van',0xe8e8e0]];
carDefs.forEach((d,i)=>{const c=makeCar(d[1],d[2]);c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(c.g);const lane=LANES[d[0]];const same=carDefs.filter(x=>x[0]===d[0]);const idx=same.indexOf(d);
 cars.push(Object.assign(c,{lane,s:idx*lane.L/same.length,v:rand(7,9),vmax:d[1]==='bus'?7.5:rand(8.5,10),hornCD:0,blocked:false,pos:V(),dir:{x:0,z:1},name:d[1]==='bus'?'Bus driver':'Driver',h:1.6,sayCD:0,bubbleT:0,voice:120,lines:{flat:['Are you KIDDING me?','Did a goose just pop my tire?!','That was a brand-new tire!'],block:['Come ON!','Move, goose!','Is that… a goose?',"I'm gonna be late!",'Somebody move the goose!','Unbelievable.']}}));});

const ALLCARS=()=>cars.concat(PARKED,TRUCK.g.visible?[TRUCK]:[],RESP.filter(r=>r.car.g.visible).map(r=>r.car));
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
 case 'mug':{cyl(.045,.04,.1,M(0xf2f2f2,{roughness:.3}),0,.05,0,g);const t=mesh(new THREE.TorusGeometry(.03,.008,6,12),M(0xf2f2f2),.05,.05,0,g);h=.1;r=.08;mass=.3;break;}
 case 'paper':{const p=cyl(.05,.05,.32,M(0xe6e1d3),0,.05,0,g);p.rotation.z=Math.PI/2;const b=cyl(.053,.053,.04,M(0x2a5db0),0,.05,0,g);b.rotation.z=Math.PI/2;h=.1;r=.17;mass=.3;break;}
 case 'ball':{const t=ctex(128,64,(c,w,hh)=>{c.fillStyle='#f7f7f7';c.fillRect(0,0,w,hh);c.fillStyle='#111';for(let i=0;i<8;i++){c.beginPath();c.arc(i*16+8,(i%2)*28+18,7,0,7);c.fill();}},false);sph(.11,new THREE.MeshStandardMaterial({map:t,roughness:.5}),0,.11,0,g);h=.22;r=.13;mass=.4;break;}
 case 'cone':{cone(.14,.52,M(0xf05a18,{roughness:.6}),0,.27,0,g,16);box(.32,.03,.32,M(0xf05a18),0,.015,0,g);cyl(.085,.1,.08,M(0xf4f4f4),0,.3,0,g,16);h=.52;r=.16;mass=1.2;break;}
 case 'trashcan':{const mm=M(0x45574a,{roughness:.55,metalness:.4});cyl(.3,.27,.95,mm,0,.475,0,g,18);cyl(.33,.33,.06,mm,0,.98,0,g,18);cyl(.04,.04,.1,mm,0,1.04,0,g,8);h=1;r=.32;mass=20;break;}
 case 'wallet':{box(.16,.03,.11,M(0x5a3a22,{roughness:.6}),0,.02,0,g);box(.15,.005,.1,M(0x7a5a3a),0,.037,0,g);h=.05;r=.1;mass=.2;break;}
 case 'moneybag':{const b=sph(.2,M(0xc8b48a,{roughness:1}),0,.2,0,g,12,10);b.scale.set(1,1.1,1);cyl(.06,.09,.08,M(0xb8a47a),0,.42,0,g,10);const t=ctex(64,64,(c,w,hh)=>{c.fillStyle='#c8b48a';c.fillRect(0,0,w,hh);c.fillStyle='#2a6a2a';c.font='900 44px Arial';c.textAlign='center';c.fillText('$',w/2,48);},false);mesh(new THREE.PlaneGeometry(.18,.18),new THREE.MeshStandardMaterial({map:t,transparent:true}),0,.22,.205,g,false);h=.46;r=.22;mass=1.5;break;}
 case 'tv':{box(.95,.58,.07,M(0x111111,{roughness:.2}),0,.36,0,g);box(.86,.5,.01,M(0x223344,{roughness:.05,metalness:.4,emi:0x334455,emissiveIntensity:.4}),0,.36,.04,g);box(.3,.06,.18,M(0x222222),0,.03,0,g);h=.66;r=.5;mass=1.9;break;}
 case 'trophy':{const gd=M(0xd4a62a,{metalness:1,roughness:.25});box(.16,.06,.16,M(0x3a2a1e),0,.03,0,g);cyl(.02,.03,.12,gd,0,.12,0,g,8);const cup=cyl(.09,.04,.14,gd,0,.25,0,g,14);for(const sx of [-1,1]){const hh=mesh(new THREE.TorusGeometry(.04,.01,5,10),gd,sx*.1,.27,0,g);hh.rotation.y=Math.PI/2;}h=.34;r=.12;mass=.8;break;}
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
 case 'milk':box(.09,.22,.09,M(0xf4f4f4),0,.11,0,g);box(.092,.04,.092,M(0x2e86c1),0,.2,0,g);h=.24;r=.08;mass=1;break;
 case 'baguette':{const b=cyl(.04,.04,.62,M(0xd2a05c),0,.04,0,g,10);b.rotation.z=Math.PI/2;h=.08;r=.3;mass=.3;break;}
 case 'cheese':cyl(.13,.13,.08,M(0xf3c94b,{roughness:.6}),0,.04,0,g,18);h=.08;r=.14;mass=.9;break;
 case 'juice':cyl(.05,.05,.22,M(0xf39c12,{roughness:.2}),0,.11,0,g);cyl(.02,.02,.04,M(0x27ae60),0,.24,0,g);h=.26;r=.07;mass=.8;break;
 case 'donuts':box(.25,.08,.25,M(0xf7a1c4),0,.04,0,g);h=.08;r=.16;mass=.4;break;
 case 'melon':{const m=sph(.18,M(0x2e6b2f,{roughness:.5}),0,.18,0,g);m.scale.z=1.3;h=.36;r=.22;mass=5;break;}
 case 'chainsaw':{box(.14,.16,.32,M(0xe8641c,{roughness:.5}),0,.09,0,g);box(.04,.06,.5,M(0xb8bec4,{metalness:.8,roughness:.3}),0,.08,.4,g);box(.1,.05,.12,M(0x222222),0,.19,-.08,g);h=.2;r=.3;mass=1.8;break;}
 case 'wrench':{box(.035,.025,.3,M(0x9aa0a6,{metalness:.8,roughness:.3}),0,.015,0,g);box(.09,.025,.05,M(0x9aa0a6,{metalness:.8,roughness:.3}),0,.015,.16,g);h=.03;r=.17;mass=.6;break;}
 case 'toolbox':{box(.42,.2,.2,M(0xc0392b,{roughness:.5,metalness:.3}),0,.1,0,g);box(.2,.04,.03,M(0x222222),0,.23,0,g);h=.25;r=.24;mass=4;break;}
 case 'paintcan':{cyl(.09,.09,.16,M(0xdedede,{metalness:.5,roughness:.4}),0,.08,0,g,14);cyl(.092,.092,.07,M(f.paint||0xcc3333),0,.08,0,g,14);cyl(.085,.085,.01,M(0x888888,{metalness:.7}),0,.165,0,g,14);h=.17;r=.11;mass=1.2;break;}
 case 'megaphone':{const c=cone(.1,.28,M(0xf2f2f2,{roughness:.4}),0,.11,.08,g,16);c.rotation.x=-Math.PI/2;cyl(.102,.102,.03,M(0xc0392b),0,.11,.21,g,16).rotation.x=Math.PI/2;box(.04,.12,.05,M(0x222222),0,.05,-.02,g);h=.22;r=.17;mass=.8;break;}
 case 'banana':case 'peel':{const b=mesh(new THREE.TorusGeometry(.08,.022,6,10,Math.PI*.65),M(kind==='peel'?0xd9c24a:0xf2d03b,{roughness:.6}),0,.03,0,g);b.rotation.x=-Math.PI/2;if(kind==='peel'){b.scale.set(1.2,1.2,.35);for(const s of [-1,1]){const l=box(.03,.008,.09,M(0xd9c24a),s*.04,.01,.07,g);l.rotation.y=s*.5;}}h=.05;r=.1;mass=.2;break;}
 case 'frisbee':cyl(.13,.12,.025,M(0xf06a1f,{roughness:.4}),0,.013,0,g,18);h=.03;r=.14;mass=.2;break;
 case 'rubberduck':{sph(.06,M(0xf5d21f,{roughness:.3}),0,.06,0,g,12,10);sph(.04,M(0xf5d21f,{roughness:.3}),0,.12,.04,g,10,8);const b=cone(.015,.04,M(0xf08a1c),0,.115,.085,g,6);b.rotation.x=Math.PI/2;h=.16;r=.08;mass=.1;break;}
 case 'wateringcan':{cyl(.1,.11,.2,M(0x3f8f5a,{metalness:.4,roughness:.4}),0,.1,0,g,14);const sp=cyl(.015,.025,.25,M(0x3f8f5a),0,.17,.15,g,8);sp.rotation.x=-.9;h=.22;r=.15;mass=.9;break;}
 case 'rake':{const st=cyl(.015,.015,1.2,M(0x9b7448),0,.03,0,g,6);st.rotation.x=Math.PI/2;box(.36,.03,.05,M(0x777777,{metalness:.6}),0,.03,.62,g);h=.06;r=.4;mass=.9;break;}
 case 'birdhouse':{box(.22,.22,.22,M(0xb98a52),0,.11,0,g);const rf=cone(.2,.14,M(0x8a3a2a),0,.29,0,g,4);rf.rotation.y=Math.PI/4;cyl(.03,.03,.01,M(0x222222),0,.13,.111,g,8).rotation.x=Math.PI/2;h=.36;r=.15;mass=.7;break;}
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
 case 'coffee':{cyl(.04,.033,.13,M(0xf4f4f4),0,.065,0,g,10);cyl(.042,.04,.05,M(0x7a5232),0,.07,0,g,10);cyl(.043,.043,.012,M(0x222222),0,.135,0,g,10);h=.14;r=.06;mass=.2;break;}
 case 'icecream':{const c=cone(.035,.12,M(0xd8a55a),0,.06,0,g,10);c.rotation.x=Math.PI;sph(.045,M(0xf7a1c4,{roughness:.6}),0,.14,0,g,10,8);h=.18;r=.06;mass=.1;break;}
 case 'mailbag':{box(.36,.28,.13,M(0x6b4a2b,{roughness:.85}),0,.14,0,g);box(.37,.1,.14,M(0x5a3c22),0,.25,0,g);h=.3;r=.21;mass=1.8;break;}
 case 'bottle':cyl(.035,.035,.2,M(0x3a8ed6,{roughness:.1,transparent:true,opacity:.8}),0,.1,0,g,10);h=.2;r=.05;mass=.3;break;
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
addObj('toolbox','Toolbox',51.4,0,18.4,'hank',{});
addObj('paintcan','Red paint',55,0,20,'hank',{paint:0xd63a2f});addObj('paintcan','Blue paint',55.6,0,20.5,'hank',{paint:0x2e6fd6});addObj('paintcan','Yellow paint',56.2,0,20,'hank',{paint:0xf2c418});
addObj('roadsign','Road work sign',44.6,0,11.6,'hank',{});
addObj('megaphone',"Linda's megaphone",-3.4,.79,-12,'barbara',{tool:true,rotY:.4});
addObj('hotdog','Hot dog',-4.5,.79,-12.1,'barbara',{food:true});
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
/* ---------- humans ---------- */
/* Each joint group's plain-coloured meshes are merged into one vertex-coloured mesh: more detail, fewer draw calls.
   Textured, double-sided, transparent, metallic or glowing parts stay separate. Props added later (hands, heads) are untouched. */
const HUMAN_VC=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:0,flatShading:true});
function humanMerge(g){const groups=[];g.traverse(o=>{if(!o.isMesh)groups.push(o);});
 for(const grp of groups){const kids=grp.children.filter(o=>{const m=o.material;return o.isMesh&&m&&m.isMeshStandardMaterial&&!m.map&&m.side===THREE.FrontSide&&!m.transparent&&!m.vertexColors&&m.metalness<.3&&(m.emissiveIntensity===0||m.emissive.getHex()===0)&&!o.children.length;});
  if(kids.length<2)continue;const parts=[];let n=0,cast=false;
  for(const o of kids){o.updateMatrix();let ge=o.geometry.clone().applyMatrix4(o.matrix);if(ge.index)ge=ge.toNonIndexed();const c=o.material.color,cnt=ge.attributes.position.count,ca=new Float32Array(cnt*3);for(let i=0;i<cnt;i++){ca[i*3]=c.r;ca[i*3+1]=c.g;ca[i*3+2]=c.b;}parts.push([ge,ca]);n+=cnt;cast=cast||o.castShadow;grp.remove(o);o.geometry.dispose();}
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3);let k=0;for(const [ge,ca] of parts){P.set(ge.attributes.position.array,k*3);N.set(ge.attributes.normal.array,k*3);C.set(ca,k*3);k+=ge.attributes.position.count;ge.dispose();}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('color',new THREE.BufferAttribute(C,3));bg.computeBoundingSphere();
  const m=new THREE.Mesh(bg,HUMAN_VC);m.castShadow=cast;m.receiveShadow=true;m.userData.proc=true;grp.add(m);}}
function makeHuman(o){
 const g=new THREE.Group(),root=new THREE.Group();g.add(root);
 // stylised low-poly (flat-shaded, ~16–24 segments). Body shape per character:
 //   ht height · bT torso width · belly 0..1 · sh shoulder breadth · bA arm and bL leg thickness · shoeType sneaker|boot|dress
 // Unspecified townsfolk get a stable random build from their colours.
 const hs=((o.skin||0)*31+(o.shirt||o.pants||0)*17+(o.hair||0))%997/997,hr=k=>((hs*9301+k*49297)%233280)/233280;
 const B={ht:o.ht??(o.scale?1:.95+hr(1)*.12),bT:o.bT??(o.buff?1.12:o.slim?.88:.92+hr(2)*.24),belly:o.belly??(o.scale?0:Math.max(0,hr(3)*.8-.25)),sh:o.sh??1,bA:o.bA??(o.buff?1.3:o.slim?.85:1),bL:o.bL??(o.slim?.88:1)};
 const skin=M(o.skin,{roughness:.6});
 const shirt=o.shirtMap?new THREE.MeshStandardMaterial({map:o.shirtMap,roughness:.85,flatShading:true}):M(o.shirt,{roughness:.85});
 const pants=M(o.pants,{roughness:.85}),shoe=M(o.shoes||0x2a2522,{roughness:.5}),hair=M(o.hair||0x3a2a1e,{roughness:.9});
 const hipY=.9,legs=[],arms=[],bT=B.bT,bA=B.bA,bL=B.bL,zs=.64+B.belly*.1;
 const shoeType=o.shoeType||((o.shoes===0xf6f6f6||o.shoes===0xf4f4f4)?'sneaker':'dress');
 // torso profile [radius, y] around hipY+.33: waist → chest → shoulders; belly bulges the lower half, sh widens the top
 const TP=[[.19,-.29],[.196,-.2],[.2,-.1],[.214,0],[.232,.1],[.24,.17],[.234,.225],[.205,.262],[.145,.285],[.06,.295],[0,.297]];
 const tr=(r,y)=>r*bT*(y>.05?B.sh:1)+B.belly*.075*Math.exp(-Math.pow((y+.09)/.14,2));
 const waistR=tr(.19,-.29)+.005,shoulderX=Math.max(.245,tr(.234,.2)+.03);
 // legs
 for(const s of [-1,1]){const hip=new THREE.Group();hip.position.set(.1*s*Math.max(1,bT*.95),hipY,0);root.add(hip);sph(.12*bL,pants,0,-.02,0,hip,14,10);
  if(o.shorts){cyl(.125*bL,.115*bL,.3,pants,0,-.15,0,hip,16);cyl(.127*bL,.127*bL,.04,pants,0,-.285,0,hip,16);cyl(.098*bL,.088*bL,.18,skin,0,-.37,0,hip,16);}else cyl(.122*bL,.102*bL,.46,pants,0,-.23,0,hip,16);
  const knee=new THREE.Group();knee.position.y=-.46;hip.add(knee);const leg=o.shorts?skin:pants;sph(.09*bL,leg,0,0,0,knee,14,10);cyl(.096*bL,.074*bL,.42,leg,0,-.21,0,knee,16);
  if(o.socks)cyl(.078,.078,.12,M(o.socks),0,-.31,0,knee,16);if(o.cuffs&&!o.shorts)cyl(.1*bL,.104*bL,.07,M(o.cuffs),0,-.335,0,knee,16);
  // shoe: sole, rounded toe/vamp, heel counter; boots get a tall shaft, sneakers a white sole and a toe cap
  const solC=shoeType==='sneaker'?0xf2f0ea:shoeType==='boot'?0x2a1c12:0x1b1714,sth=shoeType==='boot'?.045:shoeType==='sneaker'?.04:.028;
  mesh(roundBox(.15,sth,.3,.014,[4,1,8]),M(solC,{roughness:.8}),0,-.475+sth/2,.06,knee);
  const toe=sph(.077,shoe,0,-.44+sth,.085,knee,18,12);toe.scale.set(1,.62,1.95);cyl(.07,.074,.1,shoe,0,-.42+sth,-.045,knee,18);
  if(shoeType==='boot')cyl(.083,.08,.17,shoe,0,-.355,-.01,knee,18);
  if(shoeType==='sneaker'){const c=sph(.078,M(solC,{roughness:.8}),0,-.452+sth,.17,knee,14,8);c.scale.set(.98,.45,.9);}
  legs.push({hip,knee});}
 const waist=cyl(waistR,waistR+.012,.2,pants,0,hipY+.02,0,root,24);waist.scale.z=zs+.02;
 const lathe=(y0,k)=>new THREE.LatheGeometry(TP.filter(p=>p[1]>=y0-1e-6).map(p=>new THREE.Vector2(tr(p[0],p[1])*k,p[1])),24);
 if(o.crop){mesh(lathe(-.29,.96),skin,0,hipY+.33,0,root).scale.z=zs-.02;mesh(lathe(-.1,1.02),shirt,0,hipY+.33,0,root).scale.z=zs;}
 else{mesh(lathe(-.29,1),shirt,0,hipY+.33,0,root).scale.z=zs;}
 let sleeve=o.tank?skin:o.jacket?M(o.jacket,{roughness:.85}):o.shirtMap&&!o.sleeve?shirt:M(o.sleeve||o.shirt,{roughness:.85});
 if(o.jacket){const j=mesh(new THREE.CylinderGeometry(tr(.24,.17)+.018,waistR+.016,.58,24,1,true,.5,Math.PI*2-1),new THREE.MeshStandardMaterial({color:col(o.jacket),roughness:.85,side:THREE.DoubleSide,flatShading:true}),0,hipY+.33,0,root);j.scale.z=zs+.04;}
 if(!o.tank&&!o.crop&&!o.collarTab&&o.collar!==false){const cm=o.jacket?M(o.jacket,{roughness:.85}):shirt;const r=cyl(.074,.094,.05,cm,0,hipY+.635,0,root,16);r.scale.z=.85;
  for(const s of [-1,1]){const f=box(.075,.012,.07,cm,s*.042,hipY+.62,.08,root);f.rotation.set(.55,s*-.45,s*.3);}}
 // arms: the dome matches the arm radius (no puff); short sleeves get a hem; mitten hand with a thumb (humans have those; it's very unfair)
 for(const s of [-1,1]){const sh=new THREE.Group();sh.position.set(shoulderX*s,hipY+.56,0);root.add(sh);sph(.074*bA,sleeve,0,0,0,sh,16,10).scale.set(1,.75,1);cyl(.074*bA,.063*bA,.33,sleeve,0,-.15,0,sh,16);
  if(o.short&&!o.tank)cyl(.073*bA,.076*bA,.04,sleeve,0,-.29,0,sh,16);
  const el=new THREE.Group();el.position.y=-.31;sh.add(el);const fore=(o.short||o.tank)?skin:sleeve;sph(.063*bA,fore,0,0,0,el,14,10);cyl(.063*bA,.05*bA,.27,fore,0,-.135,0,el,16);
  const hand=new THREE.Group();hand.position.y=-.29;el.add(hand);mesh(roundBox(.082*Math.max(1,bA*.9),.112,.062,.027,[3,4,3]),skin,0,-.055,0,hand);const th=mesh(roundBox(.03,.06,.032,.013,[2,3,2]),skin,-s*.04,-.03,.035,hand);th.rotation.z=s*.35;arms.push({sh,el,hand});}
 cyl(.058*Math.max(1,bT*.95),.066*Math.max(1,bT*.95),.12,skin,0,hipY+.66,0,root,16);
 // head (scaled 1.3 at the end; accessories scale with it)
 const head=new THREE.Group();head.position.y=hipY+.8;root.add(head);sph(.118,skin,0,0,0,head,20,16).scale.set(.92,1.08,1);sph(.088,skin,0,-.055,.012,head,16,10).scale.set(1.05+B.belly*.12,.75,1.05);
 for(const s of [-1,1])sph(.03,skin,s*.106,-.005,-.005,head,10,8).scale.set(.45,1,.75);
 const st=o.hairStyle||'short';
 if(st==='bald'){mesh(new THREE.CylinderGeometry(.122,.118,.07,20,1,true,Math.PI*.55,Math.PI*.9),new THREE.MeshStandardMaterial({color:col(o.hair||0xdddddd),roughness:.9,side:THREE.DoubleSide,flatShading:true}),0,-.005,0,head);}
 else{const hc=mesh(new THREE.SphereGeometry(.126,20,10,0,Math.PI*2,0,Math.PI*.5),hair,0,.015,-.012,head);hc.rotation.x=-.2;}
 if(st==='curly'){for(let i=0;i<11;i++){const a=i/11*Math.PI*2;sph(.05,hair,Math.cos(a)*.1,.06+Math.sin(i*2.1)*.02,Math.sin(a)*.09-.02,head,10,8);}sph(.07,hair,0,.11,-.02,head,12,8);}
 if(st==='mullet'){mesh(roundBox(.2,.26,.07,.03,[3,4,2]),hair,0,-.12,-.1,head);mesh(roundBox(.22,.09,.08,.03,[3,2,2]),hair,0,-.26,-.11,head);}
 if(st==='long'){mesh(roundBox(.23,.44,.06,.025,[3,6,2]),hair,0,-.17,-.1,head);for(const s of [-1,1])mesh(roundBox(.045,.3,.07,.02,[2,4,2]),hair,.11*s,-.12,-.03,head);}
 if(st==='bob'){mesh(new THREE.SphereGeometry(.137,20,12,Math.PI/2+.8,Math.PI*2-1.6,0,Math.PI*.7),hair,0,.005,-.01,head);sph(.075,hair,0,.09,.02,head,14,8).scale.set(1.5,.55,1.2);}
 if(o.bun)sph(.06,hair,0,.04,-.12,head,12,8);if(o.pony){const p=cyl(.035,.02,.25,hair,0,-.05,-.14,head,12);p.rotation.x=.4;}
 // face: small dark eyes, heavy brows, big nose, mouth by mood ('grump' default, 'neutral', 'smile')
 {const mood=o.mood||'grump',ey=M(0x1a1a1a,{roughness:.3}),wh=M(0xf4f1ea,{roughness:.35}),brow=M(o.brows||o.hair||0x3a2a1e,{roughness:.9}),tilt=mood==='grump'?.3:mood==='smile'?-.14:.06;
  for(const s of [-1,1]){sph(.017,wh,.04*s,.017,.101,head,12,8).scale.set(1,1.1,.55);sph(.01,ey,.04*s,.015,.109,head,10,6);const b=mesh(roundBox(.05,.014,.018,.006,[2,1,1]),brow,.043*s,.05,.107,head,false);b.rotation.z=s*tilt;}
  sph(.027,skin,0,-.012,.118,head,12,8).scale.set(.85,1.15,1.2);const mm=M(0x3a2220,{roughness:.7});
  if(mood==='neutral')box(.04,.009,.012,mm,0,-.06,.106,head,false);else{const t=mesh(new THREE.TorusGeometry(.021,.0045,6,14,Math.PI),mm,0,mood==='smile'?-.05:-.068,.104,head,false);if(mood==='smile')t.rotation.z=Math.PI;}}
 if(o.glasses){const gm=M(o.glasses,{roughness:.3});for(const s of [-1,1])mesh(new THREE.TorusGeometry(.03,.007,6,18),gm,.043*s,.02,.113,head);box(.026,.007,.007,gm,0,.025,.116,head);}
 if(o.sunglasses){const sm=M(0x0d0d0d,{roughness:.08,metalness:.6});for(const s of [-1,1])mesh(roundBox(.056,.034,.012,.008,[2,2,1]),sm,.042*s,.02,.117,head);box(.03,.008,.008,sm,0,.028,.119,head);}
 if(o.headShades){const pm=M(0xff5fa8,{roughness:.2});for(const s of [-1,1]){const b=box(.05,.03,.01,pm,.04*s,.13,.06,head);b.rotation.x=-.9;}}
 if(o.mustache)mesh(roundBox(.1,.03,.032,.012,[3,2,2]),M(o.mustache),0,-.036,.114,head);
 if(o.beard){const b=sph(.1,hair,0,-.06,.03,head,14,10);b.scale.set(.95,.8,.9);}
 if(o.cap){const c=mesh(new THREE.SphereGeometry(.13,20,10,0,Math.PI*2,0,Math.PI*.5),M(o.cap),0,.03,0,head);mesh(roundBox(.18,.02,.13,.008,[3,1,3]),M(o.cap),0,.035,o.capBack?-.17:.17,head);if(o.capLogo)box(.05,.03,.01,M(0xffffff),0,.08,.122,head);}
 head.scale.setScalar(1.3);
 // clothing on the torso surface (front z = radius × zs)
 const fz=y=>tr(.23,y)*zs+.012;
 if(o.tie)box(.05,.32,.02,M(o.tie),0,hipY+.4,fz(.1),root);
 if(o.vest){const v=cyl(tr(.245,.15)+.012,waistR+.02,.4,M(o.vest,{roughness:.6,emi:o.vest,emissiveIntensity:.15}),0,hipY+.38,0,root,24);v.scale.z=zs+.03;if(o.vestStripes)for(const y of [.3,.46]){const r=cyl(tr(.24,y-.33)+.02,tr(.24,y-.33)+.02,.035,M(0xd8dde2,{metalness:.6,roughness:.3}),0,hipY+y,0,root,24);r.scale.z=zs+.04;}}
 if(o.apron)box(.34,.6,.02,M(o.apron),0,hipY+.2,fz(-.1),root);
 if(o.suspenders){const sm=M(o.suspenders);for(const s of [-1,1]){box(.035,.52,.012,sm,.08*s,hipY+.36,fz(.05),root);box(.035,.52,.012,sm,.08*s,hipY+.36,-fz(.05),root);}}
 if(o.belt){const b=cyl(waistR+.02,waistR+.02,.05,M(0x2a1a10,{roughness:.6}),0,hipY+.1,0,root,24);b.scale.z=zs+.03;box(o.bigBuckle?.11:.06,o.bigBuckle?.075:.05,.016,M(o.belt,{metalness:.9,roughness:.25}),0,hipY+.1,(waistR+.02)*(zs+.03)+.008,root);}
 if(o.pearls){const pr=mesh(new THREE.TorusGeometry(.078,.013,8,20),M(0xf6f2ea,{roughness:.2}),0,hipY+.61,.02,root);pr.rotation.x=Math.PI/2-.3;pr.scale.y=.75;}
 if(o.collarTab){cyl(.066,.066,.035,M(0x111111),0,hipY+.66,0,root,16);box(.03,.028,.008,M(0xffffff),0,hipY+.66,.066,root);}
 if(o.lanyard){const l=mesh(new THREE.TorusGeometry(.1,.006,6,18,Math.PI),M(0x2e6fd6),0,hipY+.53,fz(.2)-.01,root);l.rotation.z=Math.PI;box(.06,.08,.006,M(0xf4f4f4),0,hipY+.42,fz(.1)+.005,root);}
 if(o.badge)box(.04,.045,.008,M(0xd4a62a,{metalness:1,roughness:.3}),.09,hipY+.48,fz(.15),root);
 g.scale.setScalar((o.scale||1)*B.ht);
 g.traverse(x=>{if(x.isMesh){x.castShadow=true;x.userData.proc=true;}});
 humanMerge(g);scene.add(g);return {g,root,legs,arms,head,ph:Math.random()*6,slipK:0};
}
function animHuman(h,dt,mode,spd,t){
 const a=clamp(spd/1.5,0,1.7);h.ph+=dt*(spd*4.4);
 const L=h.legs,A=h.arms;h.root.rotation.x=0;h.root.rotation.z=0;h.cheerT=Math.max(0,(h.cheerT||0)-dt);
 if(mode==='slip'){const k=h.slipK||0;h.root.rotation.x=-1.45*k;h.root.position.y=.14*k;L[0].hip.rotation.x=L[1].hip.rotation.x=-.6*k;L[0].knee.rotation.x=L[1].knee.rotation.x=.3*k;for(const ar of A){ar.sh.rotation.set(-2.6*k,0,0);ar.el.rotation.x=-.2;}return;}
 if(mode==='sit'||mode==='sitwatch'){h.root.position.y=-.43;for(const l of L){l.hip.rotation.x=-1.5;l.knee.rotation.x=1.45;}for(const ar of A){ar.sh.rotation.set(-.45,0,0);ar.el.rotation.x=-.9;}return;}
 const s=Math.sin(h.ph);h.root.position.y=Math.abs(Math.cos(h.ph))*.035*a+(h.hop||0);
 L[0].hip.rotation.x=s*.55*a;L[1].hip.rotation.x=-s*.55*a;L[0].knee.rotation.x=Math.max(0,-s)*.9*a+.04;L[1].knee.rotation.x=Math.max(0,s)*.9*a+.04;
 A[0].sh.rotation.set(-s*.5*a,0,.06);A[1].sh.rotation.set(s*.5*a,0,-.06);A[0].el.rotation.x=-.25-.35*a;A[1].el.rotation.x=-.25-.35*a;
 if(mode==='idle'){const b=Math.sin(t*1.3+h.ph)*.03;A[0].sh.rotation.x=b;A[1].sh.rotation.x=-b;}
 if(mode==='shoo'){A[0].sh.rotation.set(-2.5+Math.sin(t*14)*.45,0,-.25);A[1].sh.rotation.set(-2.5+Math.cos(t*14)*.45,0,.25);A[0].el.rotation.x=-.3;A[1].el.rotation.x=-.3;}
 if(mode==='film'||mode==='point'){A[1].sh.rotation.set(-1.45,0,.05);A[1].el.rotation.x=mode==='film'?-.35:0;}
 if(mode==='binoc'){A[0].sh.rotation.set(-1.75,0,.45);A[1].sh.rotation.set(-1.75,0,-.45);A[0].el.rotation.x=-1.5;A[1].el.rotation.x=-1.5;}
 if(mode==='sing'){A[1].sh.rotation.set(-1.2,0,.25);A[1].el.rotation.x=-1.75;A[0].sh.rotation.set(-1.6-Math.sin(t*3)*.9,0,-.4);h.root.position.y=Math.abs(Math.sin(t*4.2))*.05;}
 if(mode==='selfie'){A[1].sh.rotation.set(-2.5,0,-.35);A[1].el.rotation.x=-.4;}
 if(mode==='watch'){h.root.rotation.z=Math.sin(t*2+h.ph)*.05;if((h.cheerT||0)>0){A[0].sh.rotation.set(-2.9,0,-.2);A[1].sh.rotation.set(-2.9,0,.2);}}
 if(mode==='carry'){A[0].sh.rotation.x=-.9;A[1].sh.rotation.x=-.9;A[0].el.rotation.x=-.5;A[1].el.rotation.x=-.5;}
 if(mode==='reach'){A[1].sh.rotation.set(-2.2,0,0);A[1].el.rotation.x=-.2;}
}

/* ---------- NPCs ---------- */
const LINES={
 ed:{first:['Oh. Hello there, little guy.','Hey buddy. No. This is mine.'],honk:['Easy, easy.','Why are you yelling at me?',"I'm just trying to eat."],annoyed:['Shoo. Go on.',"I'm not sharing.",'Go bother the ducks.'],stolen:["HEY! That's my LUNCH!",'Did a goose just— MY SANDWICH!','Not the turkey club!'],caught:['Got it. Gross. Still eating it.','Ha! Nice try, bird.'],giveup:['…it was a really good sandwich.','Fine. FINE. Enjoy it.'],again:['Oh no. It’s you.','Not again. Not today.'],peck:['OW! It bit me!',"That's assault! …is it? On a goose?"],back:['Okay. Backup sandwich.'],lost:["Where'd it go?"]},
 gary:{first:['Excuse me. Excuse me!',"Not now, bird. I've got a nine o'clock."],block:['MOVE. I am LATE.','Are you serious right now?','Out of my way, you feathered—'],honk:["Don't you honk at me.","I'm on a call!",'Yes, Dan, that was a goose.'],stolen:["MY HAT! That's a forty-dollar hat!",'Come back here with my hat!'],caught:['Ha! Mine. Get your own hat.'],giveup:["I don't have time for this.","I'm expensing that hat."],again:['You again?!','Every. Single. Day.'],annoyed:["I will call someone. I don't know who. But I'll call them."],peck:['AH! My good slacks!'],lost:['Where did it GO?']},
 doris:{first:["Oh! Aren't you a pretty goose!",'Well hello, sweetheart!'],honk:["My goodness, you're loud.",'Shh, shh. The neighbors.'],annoyed:['Not my hydrangeas!','Now you listen here, mister.'],stolen:['That’s Gerald! Put Gerald DOWN!',"My flamingo! I've had her since 1987!",'You bring that back this instant!'],caught:['There. Back where you belong.'],giveup:["My knees can't do this anymore."],again:["Oh, it's YOU.",'Harold! HAROLD! The goose is back!'],peck:['Ow! You little hooligan!'],lost:['Now where did that bird go…']},
 priya:{first:['Biscuit, leave it. LEAVE IT.'],honk:["Please don't do that, she'll lose her mind."],annoyed:['Can you not?','Seriously, buddy.'],dog:['BISCUIT! NO! COME BACK!','Biscuit, heel! HEEL!','She has never done this before!'],again:['Oh great. The goose.'],peck:['Hey!']},
 marcus:{first:["Sir. You can't be in here.","Ma'am? Sir? Goose. You can't be in here."],escort:["Let's go. Out.",'Store policy: no geese.','Walk with me.','And stay out.'],honk:["I'm going to need you to lower your voice."],annoyed:["Don't make me radio this in.","I didn't train for this."],again:['Not you again.','Unit two, the goose is back.'],peck:["That's assaulting an officer. A security officer. Still counts."],hiss:['Do not hiss at me.']},
 linda:{first:["Hi! We don't… sell geese?"],stolen:['I JUST stocked that!',"That's not paid for!",'Marcus! MARCUS!'],honk:['Customers in aisle— oh. Goose in aisle two.'],annoyed:['I make fourteen dollars an hour.'],caught:['Back on the shelf you go.'],giveup:["I'll just write it off as shrink."],again:["It's back. It's BACK."],peck:['Ow!'],lost:["I'm not chasing it into the parking lot."]},
 tyler:{first:['Yo. YO. Goose.'],film:['Bro is NOT stopping','Chat, are you seeing this?','Goose content goes crazy','This is going on the main account.'],honk:['LMAO','Do it again, do it again!'],annoyed:['Okay, that was actually loud.'],peck:['Bro bit me. Clip that.'],again:["It's the goose! The famous one!"]},
 dale:{spawn:['Dispatch, I have eyes on the goose.','Westhaven Animal Control. Nobody panic.'],chase:['Come here, buddy. Nice and easy.',"Don't make this weird."],caught:['Gotcha! Okay. Back to the pond with you.'],lost:["Dispatch, I've lost visual on the goose.","It's in the water. I'm not going in the water."],leave:["Alright. It's calmed down. I'm heading out."],peck:['Ow. Okay. Fair.']},
};
Object.assign(LINES,{
 gary:{first:['YOU. 2019. The burrito. I remember.','Sighting. Logging it.'],block:['Move. This is a patrol route.','I have you on camera. Fourteen cameras.'],honk:['Noted. Noted and LOGGED.',"That's going in the spreadsheet."],stolen:["MY CAP! That's evidence!",'Not again. NOT AGAIN.','My BURRITO. It is 2019 all over again.'],caught:['Recovered. Logging the recovery.'],giveup:["I'll get you on camera. You'll see."],again:["Sighting number… I've lost count.","It's back. Of course it's back."],annoyed:["I'm calling Linda.",'This is exactly what happened in 2019.'],peck:['It BIT me! Logging it!'],lost:['Where did it GO? Camera three, talk to me.']},
 barbara:{first:['Excuse me. Is this goose registered with the HOA?','That is not an approved lawn animal.'],honk:['That is a noise violation. Section 9.','I have a binder for this.'],annoyed:['I am writing this down.','Acceptable Decorative Lawn Animal Standards, page 31. You are not on it.'],stolen:['That is HOA property!','My BINDER!'],caught:['This is going in the newsletter.'],giveup:['There will be a meeting about this.'],again:['YOU. I have a file on you. A thick one.']},
 todd:{first:['Whoa. WHOA. Look at that stage presence.'],honk:["THAT'S a voice! Ever done karaoke?","I'm the entertainment director of Westhaven. Let's talk."],annoyed:["You're stealing my audience, bird."],stolen:['THE MIC! The show must go on! GIVE IT!',"That's my hot sauce! Small batch!"],caught:["And we're BACK, Westhaven!"],giveup:['…fine. Acoustic set.'],again:['My duo partner returns!'],peck:['Ow! Watch the vocal arm!'],recruit:['Picture it. Goose and T-Bone. Tuesdays.','1998, baby. I was ON the TV.','You honk, I wail. Let’s go.'],duet:["WE'RE A DUO NOW!",'THE CROWD LOVES YOU! …THE CROWD LOVES US!','HIT IT, GOOSE!']},
 hank:{first:["Well, hey there. Don't touch anything."],honk:['Easy, pal. Customers in the yard.'],stolen:["Hey! Hey! That's merchandise!",'Not the wrench. Anything but the wrench.',"That's a REAL tool. No plastic handle. Put it down."],caught:['Back on the rack. Thank you.'],giveup:['Put it on my tab, I guess.'],again:['You again. I like you. Stop touching things.'],annoyed:['Cordless leaf blowers and geese. The two great evils.'],peck:['Ow. Fair enough.']},
 tyler:{first:['OMG. Okay. Hi besties, look at this GOOSE.'],film:['Okay okay okay, this is content.','My problematic little brand ambassador!',"Like and subscribe, he's ruining my life!",'This is SO on brand.'],honk:['Do that again for the algorithm!'],annoyed:["You're ruining the lighting."],peck:["He bit me. That's engagement."],again:["He's back! Hi baby!"],stolen:['MY PHONE!'],live:["🔴 We're LIVE, besties!",'Animal control is HERE. Chat, chat, CHAT!']},
 frank:{first:['…'],honk:['Mm.'],again:['There he goes again.'],peck:['Fair.'],stolen:['Keep it.'],annoyed:['Mm-hm.']},
 bixby:{first:['Is that… is that the anomaly?'],honk:["Have you tried— no. You're a bird."],annoyed:['You are a data integrity issue.'],stolen:['MY LAPTOP! It has the goose database on it!'],caught:['Okay. Saving. Saving. Saved.'],giveup:["I'll restore from backup."],again:['Sighting confirmed. Not a glitch. NOT a glitch.'],peck:['Ow! Filing a ticket.']},
 doris:{first:['Oh, Earl, look! A goose!',"Well, aren't you handsome."],honk:['Young man, we use our INSIDE voice.'],annoyed:["That's a stern talking-to, mister. Consider yourself talked-to."],stolen:["That's Gerald! Put Gerald DOWN!","My flamingo! I've had her since 1987!"],caught:['There. Back where you belong.'],giveup:['My knees, Earl. My KNEES.'],again:["Earl, it's the goose. EARL."],peck:['Ow! Hooligan!']},
 earl:{first:['Huh. Goose.'],honk:['Five bucks says Gary hears that.'],annoyed:["Now that's just rude."],stolen:['MY CONDUCTOR HAT!',"That hat's been to Pennsylvania!"],caught:['All aboard. Hat’s back.'],giveup:['Fifteen years of trains and now this.'],again:["Marlene. It's him."],peck:['Ow!'],rails:['FIFTEEN YEARS, MARLENE!','MY TRAIN!','It was SO close this time!']},
 patrick:{first:['Ah. The feathered test of patience.'],honk:['Bless you. I think.'],annoyed:['I forgive you. Slowly.'],stolen:['That is where I draw the line.','Not the communion bread. NOT the communion bread.'],caught:['Thank you. Go in peace. Go far.'],giveup:['The Lord works in mysterious ways. So do geese.'],again:['We meet again, my feathered test.'],peck:['Ow. Forgiven. Mostly.'],bell:['That bell is for Sundays.','Please stop ringing the bell.']},
 dale:{spawn:['Chad Reynolds, Animal Control. Seventeen years. Never lost one.',"Linda called. Let's do this by the flowchart."],chase:["Easy, buddy. I've got a laminated flowchart for this.",'Step one: stay calm. Step two: …hold on.','I took a seminar on this. TWO seminars.'],caught:['Gotcha! Textbook. Back to the pond with you.'],lost:['Kevin. Pull up the cameras.','It’s in the water. The seminar did NOT cover water.'],leave:['Situation contained. Logging this as a win.'],peck:['Ow. Noted for the report.']}});
LINES.linda.first=["Hi! We don't… sell geese?"];
const SING=['♪ WESTHAVEN NIIIIGHTS ♪','♪ THIS TOWN IS MY STAAAGE ♪','♪ NINETEEN NINETY-EIGHT, BABYYY ♪','♪ HOT SAUCE AND HEARTBREAK ♪','♪ I WAS ON THE TV ONCEEE ♪'];
const FRANKSEE=['There he goes again.','Called it.',"That's the one.","He's got a plan. He's always got a plan."];
const PRM=['shawshank','timeserved','ganged','standup'];
const HINTS={shawshank:'Every wall has a weakness. Ask Moses.',timeserved:'Keep your head down. Sleep in your bunk.',ganged:'Pick a gang. Do the favor.',standup:'Tank will come for you in the yard. Honk.',fivealarm:'Tiki torches at Murphy’s. Grills tip over. Do not tell anyone I told you.',codethree:'They always leave the engine running.',mostwanted:'Steal cars. Start fires. They will send everyone. Then hide in the pond.',gtg:'Chad leaves his keys in the truck. Every time.',joyride:'Block the road. Wait for a car to stop. Then take it.',airmail:'Throw it. Press X. Aim for the people who deserve it.',fetch:'Biscuit loves a frisbee. Priya does not.',sandwich:"Ed's sandwich. Bench by the pond. He chases, but not for long.",honk:'Five people. Two minutes. Loud and close.',home:'Marlene counts her gnomes every morning. Every morning.',grocery:'The market door opens for anybody. Even you.',traffic:'Stand in the road. Let them come to you.',dog:'Biscuit. Get her going, then get in the water.',hat:"Gary's cap. He's tall. You're not. Jump.",legend:'Get famous. Then disappear.',pressure:"Tires. Parked cars don't run away.",timber:'Dennis leaves that chainsaw on the sawhorse. Every day. Every single day.',alarm:"Trees fall. Cars sit under trees. That's physics.",megaphone:"Linda's megaphone. HOA table. Wait for a crowd.",slip:'Bananas at the market. Sidewalks are busy.',geyser:'Wrench at the hardware yard. Hydrants are red.',paint:'Paint cans at the hardware yard. Knock one over.',mail:'Rosa carries the bag. Rosa also gets distracted.',gang:"Turtle by the pond. Raccoon behind the market. Duck's in the water.",mistaken:"Bring the duck when Chad comes. Chad can't tell the difference.",order:'HOA meeting at noon. Linda hates interruptions.',duet:'T-Bone sings at ten and at six. He needs a partner.',rails:"Earl's train. Front yard. Stand on the track.",conductor:"Earl's conductor hat. It's on his head. He sits a lot.",grid:"Kevin's cameras. Jump and peck.",burrito:"Gary's burrito. His porch. Stay out of his binoculars and his cameras.",bell:'The church bell. Peck the rope.',line:'Communion bread. Father Patrick will chase you for that one. Only that one.',viral:'Britt films everything. Give her something to film.'};
const GEN={first:['Huh. A goose.'],honk:['Hey!','Jeez!'],annoyed:['Go away!','Shoo!'],stolen:['HEY! Give that back!'],caught:['Got it!'],giveup:['Forget it.'],again:['That goose again!'],peck:['OW!'],lost:["Where'd it go?"],block:['Excuse me!','Move, bird!'],
 flat:['Are you KIDDING me?','Did a goose just pop my tire?!','That was a brand-new tire!'],soaked:['AHH! COLD!','My good shirt!','Who opened the hydrant?!'],slip:['WHOA—','Why is there a BANANA—','AAAH!'],
 chainsaw:['IS THAT GOOSE HOLDING A CHAINSAW?','Nope. Nope. Nope.','Somebody call SOMEBODY!'],tree:['TIMBER?!','Was that a TREE?!'],mega:['AAH!','MY EARS!','Where did it get a MEGAPHONE?'],alarm:['MY CAR!','Oh, come ON!'],
 hit:['OOF!','MY HIP!',"I'm okay! I'm— no.",'HIT BY A GOOSE. IN A CAR.'],fire:['FIRE! FIRE!','Is something burning?!','Call the fire department!'],dive:['WHOA!','IS THAT A GOOSE DRIVING?!','AAAH!','Use your BLINKER!'],roof:['Is that goose on the ROOF?','How did it get UP there?','Get down from there!','Somebody call the fire department. Or don’t.'],bonk:['OW! Who threw that?!','Did a GOOSE just throw that?!','HEY! My HEAD!','Was that a— OW!'],bell:['Is it Sunday?',"Who's ringing the church bell?",'…the goose?'],mullet:['…is that a mullet?','Business in the front…','Okay, I respect it.'],mistake:["It's the goose! …wait, that's a duck.","Is that the goose's brother?",'THE GOOSE! …no. Duck. Sorry, duck.'],wings:['Whoa! Big bird!','Okay! Okay! Backing up!'],rocco:['A RACCOON?!','Hey! That was mine!']};
Object.assign(LINES,{
 hank:{first:['Hey there, little buddy.'],stolen:["HEY! That's company property!",'Put the chainsaw DOWN. Put it DOWN.',"That's my wrench!"],caught:['Mine. Thank you.'],giveup:["I'm not paid enough for this."],again:['Not you again. Lock up the tools!'],honk:['Yeah, yeah. I hear ya.']},
 rosa:{first:['Oh! Hi, honey.'],stolen:['THE MAIL! That is a FEDERAL offense!','Give me back the mail!'],caught:['Neither rain, nor snow, nor GOOSE.'],giveup:['I will be filling out a form about this.'],again:['Not today, goose.'],honk:["Ma'am, I'm working."]},
 kevin:{first:['Morning!'],block:['Dude! On your left!','Bro, I am on PACE.'],honk:['Whoa!'],again:['The goose again? New route tomorrow.'],stolen:['My water bottle!'],giveup:['Whatever, I have another one.']},
 barbara:{first:['Excuse me. Is this goose registered with the HOA?'],honk:['That is a noise violation.'],annoyed:['I am writing this down.','That is a citation.'],stolen:['That is HOA property!','My MEGAPHONE!'],caught:['This is going in the newsletter.'],giveup:['There will be a meeting about this.'],again:['YOU. I have a file on you.']},
 mia:{first:['Mommy! A goosey!'],honk:['Hehe! Do it again!'],stolen:["HEY! That's MY BALL!",'My ice cream!'],caught:['Got it! Bad goose!'],giveup:['Mooom!'],again:['Goosey!'],peck:['Ow!']},
 dan:{first:['Sir. Sir. Goose.'],honk:['Easy there, partner.'],annoyed:['Move along now.',"Don't make me write you a ticket."],again:['We meet again, goose.'],stolen:['That is evidence! I mean, coffee!'],caught:['Thank you. Move along.'],giveup:['I need more coffee for this.'],peck:['Assaulting an officer! …with a beak.']}});
const WARN=["It's THE goose!",'Everybody hide your sandwiches!',"That's the goose from the video!",'Lock your doors, it’s the goose!'];
const NPCS=[];
function addNPC(id,name,role,look,route,o={}){const h=makeHuman(look);const p=route[0];const n=Object.assign({id,name,role,h,pos:V(p[0],0,p[1]),rot:o.rot||0,route,ri:0,waitT:p[2]||0,state:'route',stateT:0,speed:o.speed||1.35,run:o.run||3.9,tol:o.tol||5,annoy:0,met:0,enc:0,sayCD:0,bubbleT:0,lines:LINES[id],carry:null,mode:'idle',spd:0,blockT:0,noticeCD:0,seeCD:0,lostT:0,fetchCD:0,chaseT:0,target:null,h2:1.85,sit:!!o.sit,sitRot:o.sitRot},o);
 n.h.g.position.copy(n.pos);NPCS.push(n);return n;}
const HOMES={bixby:[-38.5,-36.4],whit:[-22.5,-36.4],linda:[-6.5,-36.4],frank:[9.5,-36.4],gary:[25.5,-36.4],todd:[-41.5,36.4],britt:[-25.5,36.4]};
const goHome=(d)=>[[d[0],d[1]<0?-30.6:30.6,0],[d[0],d[1],0,0,'in']];
const goOff=(x,z,via)=>[...(via||[]),[x,z,0,0,'in']];
const chair=i=>[[CHAIRS[i][0],CHAIRS[i][1],1e9,Math.PI,'sit',0]];
const AUD=[[-10.2,33.2],[-8.8,32.8],[-7.2,32.8],[-5.8,33.2]];const aud=(i,f='watch')=>[[AUD[i][0],AUD[i][1],1e9,0,f]];
const camGround=CAMDATA.map(c=>[c[1]+Math.sin(c[4])*.7,c[3]+Math.cos(c[4])*.7,3,c[4]+Math.PI]);
function addCast(id,name,role,look,sched,routes,o={}){const first=routes[sched.find(s=>!routes[s[1]].some(w=>w[4]==='in'))?.[1]||sched[0][1]];const n=addNPC(id,name,role,look,first,o);n.sched=sched;n.routes=routes;return n;}
// --- the notable residents ---
const GARY=addCast('gary','Gary','watch',{ht:1,bT:1.14,belly:.55,belt:0x8a8a8a,skin:0xe9b892,shirt:0x7c8288,short:true,pants:0xb5a27a,shorts:true,socks:0xf6f6f6,shoes:0x161616,hair:0x5a3a22,cap:0x1a1a1a,capLogo:true,glasses:0x111111,mustache:0x5a3a22,vest:0xd9f21f,vestStripes:true},
 [[7,'patrol'],[11,'meet'],[13.5,'patrol'],[21,'home']],{patrol:[[25.5,-30.6,0],[34,-30.6,5,0,'look'],[40.5,-30.6,0],[40.5,-14,5,-Math.PI/2,'look'],[40.5,-30.6,0],[12,-30.6,5,0,'look'],[-10,-30.6,5,0,'look'],[-30,-30.6,5,0,'look'],[25.5,-30.6,0]],meet:chair(0),home:goHome(HOMES.gary)},{speed:1.35,run:4,tol:3,afterMeet:'patrol'});
const BARBARA=addCast('barbara','Linda','hoa',{ht:.92,bT:.96,belly:.15,shoeType:'dress',hairStyle:'bob',skin:0xf2d0b5,shirt:0xf4f1ea,jacket:0xf0a0b8,pants:0xcbb998,shoes:0xf4f4f4,hair:0xe3c77a,glasses:0x5a1a2a,pearls:true},
 [[7,'rounds'],[11.25,'table'],[13.5,'rounds'],[17.5,'table'],[19.5,'rounds'],[21,'home']],{rounds:[[-4.6,-13,8],[-4.6,-20.5,0],[-25,-20.5,4],[-4.6,-20.5,0],[20,-20.5,4],[-4.6,-20.5,0]],table:[[-4,-12.9,1e9,0]],home:[[-4.6,-20.5,0],[-6.5,-30.6,0],[-6.5,-36.4,0,0,'in']]},{speed:1.2,run:3.2,tol:4,afterMeet:'rounds'});
const TODD=addCast('todd','T-Bone','celebrity',{bT:1.22,sh:1.12,belly:.45,bA:1.38,bL:1.12,shoeType:'boot',buff:true,bigBuckle:true,skin:0xe2a77e,shirtMap:tankTex(),tank:true,pants:0x3e5f9a,shoes:0x5a3a22,hair:0x6b3f1f,hairStyle:'mullet',sunglasses:true,mustache:0x5a3418,belt:0xd4a62a,scale:1.06},
 [[8.5,'garage'],[9.4,'set'],[11.1,'meet'],[13.5,'recruit'],[17.3,'set'],[21.5,'home']],{garage:[[-36.4,34.6,1e9,Math.PI]],set:[[STAGE.x,STAGE.z,1e9,Math.PI,'sing']],meet:chair(3),recruit:[[-20,30.6,6],[0,30.6,4],[10,21,5],[-10,21,6],[-30,21,4]],home:goHome(HOMES.todd)},{speed:1.3,run:3.8,tol:7,afterMeet:'recruit'});
const HANK=addCast('hank','Dennis','hardware',{bT:1.16,belly:.75,bA:1.15,bL:1.08,shoeType:'boot',cuffs:0x4f73a8,belt:0x9a9a9a,skin:0xe6b08e,shirtMap:plaidTex('#a3241e','#5a0f0c','#1a1a1a'),pants:0x2f4f7f,shoes:0x5a3a22,hair:0xe8e8e8,hairStyle:'bald',mustache:0xe8e8e8,suspenders:0x1e1e1e,scale:1.03},
 [[7,'yard'],[19,'karaoke'],[21,'home']],{yard:[[52,17.4,6],[56,21,6],[55.4,15.2,8,-Math.PI/2],[48,15,5],[53,23,6]],karaoke:aud(3),home:[[50,15,0],[55.5,15,0,0,'in']]},{speed:1.15,run:3.4,tol:6});
const TYLER=addCast('tyler','Britt','teen',{ht:.97,bT:.84,belly:0,bA:.82,bL:.84,mood:'smile',skin:0xf0c4a0,shirt:0xc9a0e8,crop:true,short:true,pants:0x7aa0d0,shorts:true,shoes:0xf6f6f6,hair:0xf0d58a,hairStyle:'long',headShades:true},
 [[8,'content'],[17.3,'karaoke'],[22,'home']],{content:[[14.5,12.6,10,0,'selfie'],[20,6,6],[10,-14,8,2,'selfie'],[0,12,8,3,'selfie'],[-12,-14,6,1,'selfie']],karaoke:aud(2,'selfie'),home:goHome(HOMES.britt)},{speed:1.2,run:3.6,tol:9});
const FRANK=addCast('frank','Frank','janitor',{ht:.98,bT:1.02,belly:.25,belt:0x9a9a9a,skin:0xe8b996,shirt:0x9a9a88,jacket:0x2f5fa8,pants:0x5a3e2a,hair:0xf2f2f2,mustache:0xf2f2f2},
 [[7,'bench'],[19,'home']],{bench:[[0,-21,1e9,0,'sit',0]],home:goHome(HOMES.frank)},{speed:1,run:2,tol:999});
const BIXBY=addCast('bixby','Kevin','it',{ht:1.06,bT:.84,belly:0,bA:.8,bL:.84,mood:'neutral',slim:true,belt:0x9a9a9a,skin:0xf0c9a8,shirt:0x8fb8e0,short:true,pants:0x6b4a2b,hair:0x3a2a1e,glasses:0x1a1a1a,lanyard:true},
 [[8,'commute'],[10,'rounds'],[11,'work'],[15,'rounds'],[16,'work'],[17.3,'karaoke'],[21,'home']],{commute:[[-38.5,-30.6,0],[40.5,-30.6,0],[40.5,0,0],[45.6,0,0,0,'in']],rounds:[...camGround,[40.5,0,0],[45.6,0,0,0,'in']],work:[[42.5,0,0],[45.6,0,0,0,'in']],karaoke:aud(1),home:goHome(HOMES.bixby)},{speed:1.25,run:3.3,tol:6});
const DORIS=addCast('doris','Marlene','neighbor',{ht:.88,bT:1.06,belly:.35,skin:0xf2d0b5,shirtMap:floralTex(),pants:0x7d5bb5,shoes:0xf4f4f4,hair:0xc8c8c8,hairStyle:'curly',glasses:0x111111},
 [[8,'porch'],[11,'meet'],[13.5,'porch'],[21,'home']],{porch:[[-23.6,-36.65,1e9,0,'sit',.27]],meet:chair(1),home:[[-22.5,-36.4,0,0,'in']]},{speed:1,run:2.4,tol:7,afterMeet:'porch'});
const EARL=addCast('earl','Earl','neighbor',{ht:.96,bT:1.06,belly:.5,shoeType:'boot',belt:0x9a9a9a,skin:0xe8b996,shirtMap:plaidTex('#3f6fa8','#d9822b','#1d2b44'),pants:0x6b4a2b,shoes:0x3a2a1e,hair:0xbdbdbd,cap:0x2a2f3a,mustache:0xbdbdbd,suspenders:0x2a2a2a},
 [[8,'porch'],[11,'meet'],[13.5,'porch'],[21,'home']],{porch:[[-21.3,-36.65,1e9,0,'sit',.27]],meet:chair(2),home:[[-22.5,-36.4,0,0,'in']]},{speed:1,run:2.6,tol:6,afterMeet:'porch'});
const PATRICK=addCast('patrick','Father Patrick','priest',{ht:1.01,bT:.98,belly:.1,mood:'neutral',skin:0xe9b892,shirt:0x161616,pants:0x161616,shoes:0x0d0d0d,hair:0x2a1d14,collarTab:true},
 [[7,'church'],[10.6,'meet'],[13.5,'church'],[21,'home']],{church:[[-44.2,.2,6,-Math.PI/2],[-43,-3.4,5],[-43.5,4.5,6],[-50,7,6],[-44.2,.2,4,Math.PI/2]],meet:chair(4),home:[[-44.4,0,0],[CHURCH.door[0],CHURCH.door[1],0,0,'in']]},{speed:1.15,run:3.5,tol:99,afterMeet:'church'});
const DALE=addNPC('dale','Chad','animal',{ht:1.05,bT:1.16,sh:1.1,belly:.2,bA:1.18,bL:1.08,shoeType:'boot',belt:0x9a9a9a,skin:0xe2b08a,shirt:0xc8b48a,short:true,pants:0x4b5236,cap:0xa08a5c,badge:true},[[70,-28,0]],{speed:1.5,run:4.5,active:false,tol:99});
DALE.h.g.visible=false;
// --- everyone else in town ---
const ED=addCast('ed','Ed','bench',{skin:0xe0b18f,shirt:0xa63a2e,sleeve:0xa63a2e,pants:0x34506e,hair:0x6b4a2f,beard:true},[[7,'bench'],[19,'home']],{bench:[[9.45,-3.45,1e9,-Math.PI/2,'sit',0]],home:goOff(62,-40,[[30.5,-3,0]])},{tol:4});
const PRIYA=addCast('priya','Priya','dogwalker',{skin:0xb57d55,shirt:0x1f7a7a,pants:0x1e1e22,hair:0x1a1410,pony:true},[[7,'walk'],[20,'home']],{walk:[[-30.5,-20.5,0],[0,-20.5,4],[30.5,-20.5,0],[30.5,20.5,0],[0,20.5,3],[-30.5,20.5,0]],home:goOff(-62,30,[[-30.5,20.5,0]])},{speed:1.3,run:4.2,tol:5});
const MARCUS=addCast('marcus','Marcus','guard',{skin:0x7a4e33,shirt:0x1c2530,pants:0x1c2530,cap:0x1c2530,vest:0xd4e021},[[7,'work'],[21,'home']],{work:[[15,34.6,5],[19,35.6,0],[19,39.5,6],[19,35.6,0],[23,34.6,5]],home:[[19,36,0],[19,44,0,0,'in']]},{speed:1.3,run:3.4,tol:4});
const LINDA=addCast('linda','Deb','grocer',{skin:0xe8b996,shirt:0xf2f2f2,pants:0x2b2b2b,hair:0x5a3418,bun:true,apron:0x2f6b49},[[7,'work'],[21,'home']],{work:[[12.5,40.6,4],[19,40.6,0],[19,44.6,0],[25,44.6,5],[19,44.6,0],[13,44.6,5],[19,44.6,0],[19,40.6,0]],home:[[19,44.6,0],[28.5,49.5,0,0,'in']]},{speed:1.2,run:3.6,tol:5});
const ROSA=addCast('rosa','Rosa','mail',{skin:0xb57d55,shirt:0x6d8fb3,pants:0x1f2f4f,cap:0x1f2f4f,hair:0x1a1410,pony:true},[[8,'mail'],[17,'home']],{mail:[[-40.5,-30.5,0],[-35.7,-30.5,2],[-19.7,-30.5,2],[-3.7,-30.5,2],[12.3,-30.5,2],[28.3,-30.5,2],[40.5,-30.5,0],[40.5,30.5,0],[-28.3,30.5,2],[-40.5,30.5,0]],home:goOff(70,-28,[[40.5,-30.5,0]])},{speed:1.4,run:3.8,tol:5});
const KEVIN=addCast('kevin','Brad','jogger',{skin:0xf0c9a8,shirt:0x24c28a,pants:0x222222,hair:0xc9a040,shoes:0xff4a4a,short:true},[[6,'jog'],[10,'home'],[17,'jog'],[19.25,'karaoke'],[21,'home']],{jog:[[40.5,-30.5,0],[40.5,30.5,0],[-40.5,30.5,0],[-40.5,-30.5,0]],karaoke:aud(0),home:goOff(70,30,[[40.5,30.5,0]])},{speed:3.3,run:4.6,tol:6});
const MIA=addCast('mia','Mia','kid',{mood:'smile',skin:0xe8b996,shirt:0xffb6c8,pants:0x5b7bd6,hair:0x5a3418,pony:true,scale:.62},[[9,'play'],[18,'home']],{play:[[2.5,-9,6],[5,-6,5],[-1,-7,6]],home:goOff(-62,32,[[-30.5,20.5,0]])},{speed:1.2,run:3.2,tol:12,h2:1.2});
const DAN=addNPC('dan','Officer Dan','police',{skin:0x8a5a3c,shirt:0x1d2b4a,pants:0x1d2b4a,cap:0x1d2b4a,shoes:0x111111,badge:true},[[42.6,-14,10],[42.6,10,10]],{speed:1.1,run:3.1,tol:6,voice:115});
// --- the rest of greater Westhaven ---
const TOWNIES=[
 ['jojo','Jo','jogger',{skin:0x8a5a3c,shirt:0xff6b6b,short:true,pants:0x222222,shorts:true,hair:0x1a1410,pony:true,shoes:0xf6f6f6},[[-145,-115.5,0],[145,-115.5,0],[145,115.5,0],[-145,115.5,0]],{speed:3.2,run:4.6,vkey:'grunt_f',vidx:2,vrate:1.1,voice:225}],
 ['margo','Margo','shopper',{skin:0xf2d0b5,shirt:0x9b59b6,pants:0x2b2b2b,hair:0xb5651d,hairStyle:'curly'},[[44,-30.3,4],[60,-30.3,6],[78,-30.3,5],[86,-30.3,0]],{vkey:'grunt_f',vidx:3,voice:230}],
 ['otis','Otis','shopper',{skin:0x6b4226,shirt:0x2e86c1,pants:0x5a4a3a,hair:0x111111,hairStyle:'bald',beard:true},[[84,-30.3,8],[48,-30.3,6]],{speed:1.1,vkey:'grunt_m',vidx:2,vrate:.85}],
 ['reyes','Officer Reyes','police',{skin:0xc68b59,shirt:0x1d2b4a,pants:0x1d2b4a,cap:0x1d2b4a,shoes:0x111111,badge:true},[[98,-28.8,8],[118,-28.8,8]],{speed:1.1,run:3.4,tol:6,vkey:'sheriff',vidx:0,voice:120}],
 ['sal','Sal','firefighter',{skin:0xe9b892,shirt:0xc9a33a,pants:0xc9a33a,cap:0xc0201e,shoes:0x111111},[[126,-29,6],[142,-29,6]],{speed:1,vkey:'grunt_m',vidx:5,vrate:.9}],
 ['dottie','Dottie','attendant',{skin:0xe8b996,shirt:0xc0201e,pants:0x2b2b2b,cap:0xc0201e,hair:0xe3c77a,pony:true},[[103,-92,6],[117,-92,6],[130,-96,0]],{vkey:'grunt_f',vidx:0,voice:235}],
 ['joe','Farmer Joe','farmer',{skin:0xe2a77e,shirtMap:plaidTex('#3f6fa8','#d9822b','#1d2b44'),pants:0x3e5f9a,suspenders:0x2a2a2a,cap:0xd9c27a,mustache:0x8a6a4a,shoes:0x5a3a22},[[-98,46,6],[-98,70,4],[-72,76,4],[-90,44,6]],{speed:1,vkey:'grunt_m',vidx:4,vrate:.8}],
 ['ms_k','Ms. Kowalski','teacher',{skin:0xf2d0b5,shirt:0x2f6b49,pants:0x4a4a4a,hair:0x6b3f1f,bun:true,glasses:0x222222},[[-110,-63,6],[-92,-63,6],[-84,-76,4]],{speed:1.1,vkey:'grunt_f',vidx:4,voice:225}],
 ['tim','Timmy','kid',{mood:'smile',skin:0xf0c9a8,shirt:0x27ae60,pants:0x2c5fa8,hair:0xc9a040,scale:.6},[[-82,-80,3],[-76,-72,2],[-86,-70,3],[-72,-66,2]],{speed:1.4,run:3.2,tol:12,h2:1.2,vkey:'grunt_kid',vidx:0,vrate:1.3,voice:340}],
 ['randy','Randy','trailer',{skin:0xe6b08e,shirt:0xf2f2f2,tank:true,pants:0x3e5f9a,hair:0x6b4a2f,hairStyle:'mullet',cap:0x2b2b2b,mustache:0x6b4a2f},[[10,100.5,8],[70,100.5,8]],{speed:.9,vkey:'grunt_m',vidx:6,vrate:.85}],
 ['brenda','Brenda','acofficer',{skin:0xb57d55,shirt:0xc8b48a,short:true,pants:0x4b5236,cap:0xa08a5c,badge:true,hair:0x1a1410,pony:true},[[-44,107,8],[-22,107,8]],{speed:1.1,tol:99,vkey:'grunt_f',vidx:1,voice:215}],
 ['gus','Gus','cook',{skin:0xe0b18f,shirt:0xf6f6f6,pants:0x2b2b2b,apron:0xf6f6f6,hair:0x2a1d14,hairStyle:'bald',mustache:0x2a1d14},[[86,-14,6],[86,-3,6]],{speed:1,vkey:'grunt_m',vidx:3,vrate:.9}],
 ['dre','Dre','baller',{skin:0x6b4226,shirt:0xe67e22,pants:0x2b2b2b,shorts:true,short:true,hair:0x111111,shoes:0xf6f6f6},[[72,40,3],[80,44,3],[74,46,3],[78,38,2]],{speed:1.6,run:4.2,tol:7,vkey:'grunt_m',vidx:0,vrate:1.15}],
 ['nan','Nan','dogwalker',{skin:0xf2d0b5,shirt:0xf0a0b8,pants:0xcbb998,hair:0xd8d8d8,hairStyle:'curly'},[[-140,-31,0],[-62,-31,6]],{speed:.9,vkey:'grunt_f',vidx:2,vrate:.85,voice:240}],
 ['lou','Lou','neighbor',{skin:0x8a5a3c,shirt:0x34495e,pants:0x7f8c8d,hair:0x1a1410,cap:0x34495e},[[-146,-21.5,0],[-66,-21.5,5]],{speed:1.2,vkey:'grunt_m',vidx:1,vrate:.95}]];
for(const [id,name,role,look,route,o] of TOWNIES){addNPC(id,name,role,look,route,Object.assign({tol:5},o));const n=NPCS[NPCS.length-1];if(!n.lines)n.lines={};}

for(const n of NPCS){const VK={dan:['sheriff',0,1],mia:['grunt_kid',0,1.25],doris:['grunt_f',2,.85],linda:['grunt_f',3,1],priya:['grunt_f',0,1.1],rosa:['grunt_f',1,1.05],barbara:['grunt_f',4,.95],tyler:['grunt_f',1,1.15],ed:['grunt_m',0,1.05],gary:['grunt_m',1,1.05],marcus:['grunt_m',2,.9],dale:['grunt_m',4,1],hank:['grunt_m',4,.85],kevin:['grunt_m',6,1.1],todd:['grunt_m',0,.95],frank:['grunt_m',5,.8],bixby:['grunt_m',1,1.2],earl:['grunt_m',2,.85],patrick:['grunt_m',3,1]}[n.id];if(VK){n.vkey=VK[0];n.vidx=VK[1];n.vrate=VK[2];}}
for(const n of NPCS)if(!n.voice)n.voice={doris:240,linda:225,priya:220,rosa:220,barbara:230,tyler:240,mia:330}[n.id]||130;
{const HAND=[['coffee',"Officer Dan's coffee",DAN],['icecream','Ice cream cone',MIA],['mailbag','The mailbag',ROSA],['bottle',"Brad's water bottle",KEVIN],['clipboard',"Linda's HOA binder",BARBARA],['mic',"T-Bone's microphone",TODD],['laptop',"Kevin's laptop",BIXBY]];
 for(const [k,nm,n] of HAND){const o=addObj(k,nm,n.pos.x,0,n.pos.z,n.id,{handOf:true,food:k==='icecream'});o.heldBy=n;o.rest=false;n.carry=o;}}
NAMES.ehat=addObj('conductor',"Earl's conductor hat",-21.3,0,-36.6,'earl',{headOf:'earl'});NAMES.ehat.heldBy=EARL;
{const bn=new THREE.Group();GARY.h.arms[0].hand.add(bn);for(const s of [-1,1]){const c=cyl(.03,.03,.1,M(0x161616),s*.035,.02,.06,bn,8);c.rotation.x=Math.PI/2;}
 const ph=box(.07,.14,.01,M(0xff5fa8,{roughness:.2}),0,-.02,.05,TYLER.h.arms[1].hand);ph.rotation.x=-1.2;
 cyl(.04,.04,.22,M(0xb8bec4,{metalness:.8,roughness:.3}),0,-.08,.03,FRANK.h.arms[0].hand,10);
 const pole=cyl(.02,.02,1.8,M(0x777777,{metalness:.7}),0,-.1,.7,DALE.h.arms[1].hand,6);pole.rotation.x=Math.PI/2;const ring=mesh(new THREE.TorusGeometry(.3,.02,6,20),M(0x777777),0,-.1,1.65,DALE.h.arms[1].hand);ring.rotation.y=Math.PI/2;const net=mesh(new THREE.ConeGeometry(.3,.5,12,1,true),new THREE.MeshStandardMaterial({color:col(0xdddddd),wireframe:true}),0,-.35,1.65,DALE.h.arms[1].hand,false);
 box(.08,.16,.04,M(0x111111),0,.0,0,MARCUS.h.arms[0].hand);}
NAMES.hat.heldBy=GARY;
// dog
const DOG=(()=>{const g=new THREE.Group();const fur=M(0xc98b4a,{roughness:.95}),wh=M(0xf3ead9,{roughness:.95});
 const b=sph(.2,fur,0,.32,0,g,14,10);b.scale.set(.75,.7,1.5);const bel=sph(.15,wh,0,.27,.05,g,12,8);bel.scale.set(.8,.6,1.4);
 const head=new THREE.Group();head.position.set(0,.45,.3);g.add(head);sph(.12,fur,0,0,0,head,12,10);const sn=sph(.065,wh,0,-.03,.11,head,10,8);sn.scale.z=1.4;sph(.022,M(0x111111),0,-.01,.2,head,6,6);
 for(const s of [-1,1]){const e=cone(.05,.13,fur,.07*s,.11,-.01,head,6);e.rotation.z=-.3*s;sph(.016,M(0x111111),.05*s,.03,.09,head,6,6);}
 const legs=[];for(const [x,z] of [[-.08,.18],[.08,.18],[-.08,-.18],[.08,-.18]]){const l=new THREE.Group();l.position.set(x,.22,z);g.add(l);cyl(.035,.03,.22,fur,0,-.11,0,l,6);legs.push(l);}
 const tail=cone(.04,.18,fur,0,.42,-.3,g,6);tail.rotation.x=-1;
 cyl(.075,.075,.03,M(0xc0392b),0,.42,.22,g,10);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(g);
 const leashG=new THREE.BufferGeometry().setFromPoints([V(),V()]);const leash=new THREE.Line(leashG,new THREE.LineBasicMaterial({color:0x222222}));scene.add(leash);
 return {g,head,legs,tail,leash,pos:V(-31,0,-19.3),rot:0,state:'heel',t:0,cd:0,ph:0,chaseT:0,caught:false,barkCD:0,name:'Biscuit',h2:.6,sayCD:0,bubbleT:0};})();

/* ---------- friends ---------- */
function makeTurtle(){const g=new THREE.Group();const sk=M(0x7e8f4a,{roughness:.8});const sh=mesh(new THREE.SphereGeometry(.3,18,10,0,Math.PI*2,0,Math.PI/2),M(0x5b6b2e,{roughness:.6}),0,.09,0,g);sh.scale.set(1,.62,1.25);
 const rim=cyl(.3,.3,.04,M(0x3e4a1f),0,.09,0,g,18);rim.scale.z=1.25;for(let i=0;i<5;i++){const a=i/5*6.28;const p=mesh(new THREE.CircleGeometry(.07,6),M(0x46561f),Math.cos(a)*.13,.235,Math.sin(a)*.17,g,false);p.rotation.x=-Math.PI/2+.5;}
 const head=new THREE.Group();head.position.set(0,.13,.4);g.add(head);sph(.075,sk,0,0,0,head,12,10).scale.z=1.3;for(const s of [-1,1])sph(.012,M(0x111111),.045*s,.025,.05,head,6,6);
 const legs=[];for(const [x,z] of [[-.22,.22],[.22,.22],[-.22,-.22],[.22,-.22]]){const l=new THREE.Group();l.position.set(x,.06,z);g.add(l);sph(.06,sk,0,0,0,l,8,6).scale.set(1.2,.6,1);legs.push(l);}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(g);return {g,head,legs};}
function makeRaccoon(){const g=new THREE.Group();const fur=M(0x7d7f83,{roughness:.95}),dk=M(0x2a2a2c,{roughness:.9}),wh=M(0xe9e6df,{roughness:.9});
 const b=sph(.2,fur,0,.32,0,g,14,10);b.scale.set(.85,.8,1.45);
 const head=new THREE.Group();head.position.set(0,.42,.32);g.add(head);sph(.12,fur,0,0,0,head,14,10);const wf=sph(.09,wh,0,-.02,.06,head,10,8);wf.scale.set(1.1,.8,.8);box(.2,.05,.06,dk,0,.025,.085,head);
 const sn=cone(.04,.1,wh,0,-.02,.15,head,8);sn.rotation.x=Math.PI/2;sph(.018,dk,0,-.02,.2,head,6,6);for(const s of [-1,1]){const e=cone(.045,.09,fur,.075*s,.1,-.01,head,6);sph(.014,M(0x111111),.045*s,.03,.115,head,6,6);}
 const legs=[];for(const [x,z] of [[-.09,.18],[.09,.18],[-.09,-.18],[.09,-.18]]){const l=new THREE.Group();l.position.set(x,.22,z);g.add(l);cyl(.035,.03,.22,dk,0,-.11,0,l,6);legs.push(l);}
 const tail=new THREE.Group();tail.position.set(0,.36,-.3);tail.rotation.x=-.9;g.add(tail);for(let i=0;i<5;i++)cyl(.07-i*.006,.07-i*.006,.08,i%2?dk:fur,0,i*.08,0,tail,8);
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(g);return {g,head,legs,tail};}
function makeDuckF(){const g=new THREE.Group();const b=sph(.17,M(0x9a8f80,{roughness:.9}),0,.24,0,g,14,10);b.scale.set(.8,.72,1.35);sph(.12,M(0x6b3a2a,{roughness:.9}),0,.25,.14,g,10,8);
 cone(.08,.16,M(0x2a2a2a),0,.3,-.25,g,8).rotation.x=-Math.PI/2+.5;const head=new THREE.Group();head.position.set(0,.47,.2);g.add(head);sph(.085,M(0x1f6e43,{roughness:.35,metalness:.2}),0,0,0,head,12,10);
 const bl=box(.06,.02,.1,M(0xd8b02a),0,-.01,.1,head);for(const s of [-1,1])sph(.012,M(0x111111),.055*s,.02,.04,head,6,6);const ring=mesh(new THREE.TorusGeometry(.055,.012,6,14),M(0xffffff),0,.38,.17,g);ring.rotation.x=Math.PI/2;
 cyl(.05,.07,.14,M(0x9a8f80),0,.36,.17,g,8);
 const legs=[];for(const s of [-1,1]){const l=new THREE.Group();l.position.set(.06*s,.14,0);g.add(l);cyl(.015,.015,.14,M(0xf08a1c),0,-.07,0,l,6);box(.07,.01,.08,M(0xf08a1c),0,-.14,.03,l);legs.push(l);}
 g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(g);return {g,head,legs};}
const FRIENDS=[
 {id:'turtle',name:'Sheldon',m:makeTurtle(),home:V(-4,0,-6.2),speed:1.15,swims:true,join:'*slowly nods*',stay:'*heads back to the pond*',h2:.5},
 {id:'raccoon',name:'Rocco',m:makeRaccoon(),home:V(16,0,54),speed:3.2,swims:false,join:'*chitters approvingly*',stay:'*returns to the dumpster*',h2:.7},
 {id:'duck',name:'Duncan',m:makeDuckF(),home:V(0,0,4),speed:2.7,swims:true,join:'*QUACK*',stay:'*paddles off*',h2:.6}];
for(const f of FRIENDS)Object.assign(f,{isFriend:true,pos:f.home.clone(),rot:rand(0,6),follow:false,slot:0,ph:0,spd:0,sayCD:0,bubbleT:0,wt:0,wp:null,cd:0,carryObj:null});
const [SHELDON,ROCCO,DUNCAN]=FRIENDS;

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
 const par={root:null,head:'root',hip_0:'root',knee_0:'hip_0',hip_1:'root',knee_1:'hip_1',sh_0:'root',el_0:'sh_0',hand_0:'el_0',sh_1:'root',el_1:'sh_1',hand_1:'el_1'};
 for(const k in map){map[k].quaternion.identity();if(par[k])map[k].position.copy(wp[k]).sub(wp[par[k]]);else map[k].position.set(0,0,0);}
 h.g.updateMatrixWorld(true);const sk=new THREE.Skeleton(skel.bones.map(b=>map[b.name]));
 for(const m of meshes){m.parent.remove(m);m.position.set(0,0,0);m.quaternion.identity();m.scale.set(1,1,1);h.g.add(m);m.updateMatrixWorld(true);m.bind(sk,m.matrixWorld);
  m.castShadow=m.receiveShadow=true;m.frustumCulled=false;if(h.g._far)m.layers.set(1);}
 // keep the new rest positions; restore only the animated rotations
 all.forEach((o,i)=>{o.quaternion.copy(saved[i][1]);});map.root.position.y=saved[0][0].y;h.g.position.copy(gs[0]);h.g.quaternion.copy(gs[1]);
 let faceted=false;gltf.scene.traverse(o=>{if(o.userData&&o.userData.honk_style==='faceted')faceted=true;});
 for(const m of meshes)for(const mt of Array.isArray(m.material)?m.material:[m.material]){if(faceted)mt.flatShading=true;
  if(mt.map&&/palette/.test(mt.name||'')){mt.map.magFilter=mt.map.minFilter=THREE.NearestFilter;mt.map.generateMipmaps=false;mt.map.needsUpdate=true;}mt.needsUpdate=true;}
 h.glb=true;h.hatY=.15;}
/* ---------- clothes that fit the goose ----------
   Body clothes and shoes are cut from the goose's own mesh: take the triangles of the right bones, push them out a little,
   colour them, and skin them to the same skeleton. They bend with the goose and can't clip through it. */
function glbGarment(sm,bones,off,colorFn,matOpts){const g=sm.geometry,P=g.attributes.position,Nn=g.attributes.normal,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,sk=sm.skeleton;
 const bodyI=sk.bones.findIndex(b=>b.name==='Body'),inv=new THREE.Matrix4().multiplyMatrices(sk.boneInverses[bodyI],sm.bindMatrix);
 const dom=i=>{let bi=0,bw=0;for(let k=0;k<4;k++){const w=sw.array[i*4+k];if(w>bw){bw=w;bi=si.array[i*4+k];}}return sk.bones[bi].name;};
 const parts=[];sm.parent.traverse(o=>{if(o.isSkinnedMesh&&o.geometry.attributes.position===P)parts.push(o);});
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
function glbWear(bones){let sm=null;GLB.root.traverse(o=>{if(o.isSkinnedMesh&&!sm)sm=o;});if(!sm)return;const Z=GZ;
 const TORSO=['Body','WingL','WingR'],O=.03;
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
 shoe('sneakers',FEET,.045,(x,y,z)=>y<-1.02?0xd62828:0xf4f4f4,{roughness:.6});
 shoe('skates',FEET,.05,(x,y,z)=>y<-1.02?0x222222:0xf06aa8,{roughness:.5});
 shoe('drivegloves',FEET,.035,(x,y,z)=>0x2a2a2a,{roughness:.7});
 shoe('rainboots',[...FEET,'ShinL','ShinR'],.05,(x,y,z)=>y<-1.02?0x1c3f7a:0x2c5fa8,{roughness:.3});
 shoe('boots',[...FEET,'ShinL','ShinR'],.05,(x,y,z)=>y<-1.02?0x9a7a10:0xf5c518,{roughness:.4});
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
 GLB.headA=mk(bones.Head,0,.04,.02);GLB.bodyA=mk(bones.Body,0,0,0);GLB.billA=mk(bones.Bill||bones.Head,0,0,.12);GLB.footA=[mk(bones.FootL,0,.68,-.05),mk(bones.FootR,0,.68,-.05)];
 for(const v of Object.values(GZ.acc)){if(v&&v.isObject3D){if(v.parent===GZ.head)GLB.headA.add(v);else if(v.parent===GZ.body)GLB.bodyA.add(v);}}
 GZ.legs.forEach((l,i)=>{[...l.children].filter(c=>c.userData.acc).forEach(c=>GLB.footA[i].add(c));});
 try{glbWear(bones);}catch(e){console.error('glbWear',e);}
 GZ.body.traverse(o=>{if(o.isMesh)o.visible=false;});GZ.legs.forEach(l=>l.traverse(o=>{if(o.isMesh)o.visible=false;}));
 GLB.ok=true;glbPlay('Idle');applyLook();}catch(e){console.warn('goose model',e);}},()=>{});}catch(e){}}
function applyLook(){featherM.color=col(FEATHERS[SAVE.feather][0]);wingM.color=col(FEATHERS[SAVE.feather][1]);if(GLB.ok)GLB.feather.forEach((m,i)=>m.color.copy(GLB.base[i]).multiply(col(FEATHERS[SAVE.feather][i===0?0:1])));for(const k in GZ.acc)GZ.acc[k].visible=!!SAVE.equip[k];if(typeof lifeLook==='function')lifeLook();}

const goose={pos:V(NEST.x+1.3,0,NEST.z),h:Math.PI/2,speed:0,vy:0,air:false,flaps:0,stam:100,tired:false,holding:null,crouch:false,sit:false,sleep:false,swim:false,hidden:false,inStore:false,push:V(),peckT:0,honkT:0,hissT:0,eatT:0,flapT:0,idleT:0,idle:null,idleT2:0,ph:0,storeT:0,bumpT:0,lastSwim:false,stunT:0};

/* ---------- ambient birds ---------- */
const BIRDS=[];
for(let i=0;i<7;i++){const g=new THREE.Group();const m=M(pick([0x777a80,0x8a8d93,0x5e6167]),{roughness:.9});const b=sph(.08,m,0,.1,0,g,8,6);b.scale.set(.8,.8,1.4);sph(.045,m,0,.17,.08,g,8,6);const bk=cone(.012,.04,M(0x333333),0,.165,.13,g,4);bk.rotation.x=Math.PI/2;const wl=box(.02,.05,.14,m,.07,.12,-.02,g);const wr=box(.02,.05,.14,m,-.07,.12,-.02,g);scene.add(g);
 const p={g,wl,wr,pos:V(rand(-25,25),0,rand(-18,18)),rot:rand(0,6),state:'ground',t:rand(0,3),vel:V()};if(inPond(p.pos.x,p.pos.z,1.3))p.pos.x+=25;BIRDS.push(p);}
const DUCKS=[];
for(let i=0;i<3;i++){const g=new THREE.Group();const b=sph(.16,M(0x6b5a45,{roughness:.9}),0,.06,0,g,10,8);b.scale.set(.8,.6,1.3);sph(.07,M(i?0x2f6b3b:0x6b5a45),0,.2,.15,g,8,6);const bk=box(.05,.02,.08,M(0xd8a32a),0,.19,.24,g);scene.add(g);DUCKS.push({g,a:rand(0,6),r:rand(.35,.7),sp:rand(.05,.1),flee:0});}

/* ---------- particles ---------- */
const FEATH=[];{const fg=new THREE.PlaneGeometry(.08,.16);for(let i=0;i<30;i++){const m=new THREE.Mesh(fg,new THREE.MeshStandardMaterial({color:col(0xf7f5ee),side:THREE.DoubleSide,roughness:1}));m.visible=false;scene.add(m);FEATH.push({m,vel:V(),t:0});}}
function puff(p,n=6){let k=0;for(const f of FEATH){if(f.t>0)continue;f.t=rand(1.5,2.5);f.m.visible=true;f.m.position.set(p.x,p.y+.5,p.z);f.vel.set(rand(-1.5,1.5),rand(1,2.5),rand(-1.5,1.5));f.m.material.color.copy(featherM.color);if(++k>=n)break;}}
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
function sHonk(len=.3,vol=.6){if(!AC)return;{const v=SAVE.honk;const key=v==='squeak'?'honk_baby':(len>.4?'honk_long':'honk');const rate=v==='foghorn'?.62:v==='kazoo'?1.3:1;if(playFile(key,null,vol*1.5,rate*rand(.96,1.04)))return;}const t=AC.currentTime,f=320*HONKV[SAVE.honk]*rand(.96,1.04);const out=bus(null,vol);const g=AC.createGain();env(g,t,.02,1,len,.12);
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
function say(e,k,force){e._k=k;const a=(e.lines&&e.lines[k])||(e.isFriend||e.parked||e.lane||e.tr?null:GEN[k]);if(a&&a.length)sayText(e,pick(a),force);}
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

/* ---------- game state ---------- */
const MAXM=230;const LEVELS=[[0,'Unknown Goose'],[12,'Local Pest'],[30,'Public Nuisance'],[50,'Community Problem'],[72,'Town-Wide Menace'],[92,'Public Enemy No. 1'],[125,'Wanted Fugitive'],[160,'Federal Case'],[195,'National Emergency']];
const LVPOST_EXTRA=[['Westhaven PD','We are now actively pursuing a goose. This is not a drill. We do not have a drill for this.'],['U.S. Fish & Wildlife Service','The Federal Waterfowl Task Force has been deployed to Westhaven.'],['Channel 5 News','BREAKING: Westhaven declares a state of emergency over a single goose.']];
const LVPOST=[null,['Ed P.','Weird goose by the pond today. Kind of aggressive? Anyway.'],['Deb (Westhaven Market)','PSA: there is a goose in Westhaven. Management says "it\'s fine." It is not fine.'],['Linda McGillicuddy (HOA)','Please do NOT feed the goose. Please do not make eye contact with the goose. Binder to follow.'],['Gary Pritchard','Can the town do literally ANYTHING about the goose. Sighting log attached (47 pages).'],['Westhaven Animal Control','We are aware of the goose. — Chad']];
const G={followers:1842,day:1,started:false,paused:false,tab:false,time:7.5,menace:0,level:0,maxLevel:0,lastChaos:-99,t:0,videos:0,honks:[],rapidCD:0,lvPosted:[]};
const MISSIONS=[
 {id:'sandwich',name:'The Great Sandwich Heist',desc:"Steal Ed's sandwich from the park bench and get it back to your nest by the pond.",reward:'bowtie'},
 {id:'honk',name:'Honk If You Love Chaos',desc:'Honk at 5 different people within 2 minutes. They have to be close enough to take it personally.',reward:'cowboy'},
 {id:'home',name:'Home Invasion',desc:"Carry 3 of Marlene's garden decorations to your nest. She will want them back.",reward:'shades'},
 {id:'grocery',name:'The Grocery Incident',desc:'Walk out of Westhaven Market carrying 4 different products, one trip at a time.',reward:'backpack'},
 {id:'traffic',name:'Traffic Control',desc:'Stand in the road until 4 cars are stopped at the same time.',reward:'hardhat'},
 {id:'dog',name:'The Dog Problem',desc:"Provoke Biscuit into chasing you, then stay ahead of her for 10 seconds (or lose her in the pond).",reward:'bandana'},
 {id:'hat',name:'Hat Trick',desc:"Jump and snatch Gary's cap off his head, then bring it to your nest.",reward:'cap'},
 {id:'legend',name:'The Legend of Westhaven',desc:'Reach Public Enemy No. 1, then cool off to Local Pest without Animal Control catching you.',reward:'chain'},
 {id:'pressure',name:'Pressure Drop',desc:'Peck the tires of parked or stopped cars. Pop 4 tires.',reward:'sneakers'},
 {id:'timber',name:'Timber!',desc:"Steal Dennis's chainsaw from the Kowalski Hardware yard east of the office, then cut down 3 trees.",reward:'jetpack'},
 {id:'alarm',name:'Car Alarm Symphony',desc:'Drop a tree on a car. Or stand on one.',reward:'crown'},
 {id:'megaphone',name:'Public Address',desc:"Steal Linda's megaphone from the HOA table in the park. Honk through it at 6 people at once.",reward:'viking'},
 {id:'slip',name:'Slip ’n’ Slide',desc:'Make 3 different people slip on bananas or peels. Bananas are at the market stand. Eat one for a peel.',reward:'ninja'},
 {id:'geyser',name:'Hydrant Party',desc:"Use Dennis's wrench to open a fire hydrant and soak 3 people.",reward:'goggles'},
 {id:'paint',name:'Paint the Town',desc:'Knock over a paint can at the hardware yard, step in it, and leave 40 painted footprints.',reward:'boots'},
 {id:'mail',name:'Return to Sender',desc:"Steal Rosa's mailbag and bring it to your nest.",reward:'mustache'},
 {id:'gang',name:"The Gang's All Here",desc:'Find Sheldon the turtle (pond), Rocco the raccoon (behind the market) and Duncan the duck (in the pond). Press T to hang out with all three at once.',reward:'cape'},
 {id:'order',name:'Point of Order',desc:'The HOA meets in the park at noon. Honk, hiss, peck or spread your wings near the table 3 times, or steal Linda’s binder, to shut it down.',reward:'lanyard'},
 {id:'duet',name:'Duet',desc:"T-Bone sings at Murphy's Tavern at 10 AM and 6 PM. Get on stage and honk 3 times during his set.",reward:'mullet'},
 {id:'rails',name:'Off the Rails',desc:"Derail Earl's toy train in the Whitakers' front yard.",reward:'overalls'},
 {id:'conductor',name:"Conductor's Orders",desc:"Snatch Earl's conductor hat (jump) and bring it to your nest.",reward:'conductor'},
 {id:'grid',name:'Off the Grid',desc:"Break 4 of Kevin's security cameras. Jump and peck them.",reward:'hoodie'},
 {id:'burrito',name:'Ghost Goose',desc:"Steal Gary's breakfast burrito from his porch and get it to your nest without Gary or a camera seeing you carry it.",reward:'binoculars'},
 {id:'bell',name:'Holy Honk',desc:"Ring the bell at St. Brendan's 3 times. Peck the rope by the door.",reward:'halo'},
 {id:'line',name:'The Line',desc:'Steal the communion bread from the table outside St. Brendan’s and get it to your nest.',reward:'collar'},
 {id:'viral',name:'Brand Ambassador',desc:'Let Britt film your crimes until she hits 10,000 followers.',reward:'heartglasses'},
 {id:'airmail',name:'Air Mail',desc:'Throw things at people. Bean 3 different residents. (X throws whatever you are holding.)',reward:'sweatband'},
 {id:'fetch',name:'Good Girl',desc:'Throw a frisbee or a ball near Biscuit. Let her bring it back to you 3 times.',reward:'dogtag'},
 {id:'gtg',name:'Grand Theft Goose',desc:'When Animal Control shows up, steal Chad’s truck (V next to it).',reward:'aviators'},
 {id:'joyride',name:'Joyride',desc:'Steal 3 different vehicles. Parked cars, stopped traffic, the school bus: all fair game. Press V next to one.',reward:'leatherjacket'},
 {id:'fivealarm',name:'Five-Alarm Goose',desc:'Have 3 fires burning at once. Tiki torches at Murphy’s Tavern, knocked-over grills, or a wrecked car will do it.',reward:'firehelmet'},
 {id:'codethree',name:'Code Three',desc:'Steal a police car, an ambulance or a fire truck while its crew is busy.',reward:'sirenhat'},
 {id:'mostwanted',name:'Most Wanted',desc:'Reach menace level 8: National Emergency.',reward:'trenchcoat'},
 {id:'shawshank',name:'The Goose-shank Redemption',desc:'Break out of County Animal Detention: the tunnel, the fence and drain, or the laundry truck.',reward:'jumpsuit'},
 {id:'timeserved',name:'Time Served',desc:'Serve your full sentence at County Animal Detention.',reward:'inmatetag'},
 {id:'ganged',name:'Jumped In',desc:'Do a favor for one of the four prison gangs and join up.',reward:'gangband'},
 {id:'standup',name:'Stand Up Guy',desc:'Don’t let Tank take your bread. Honk in his face.',reward:'tattoo'},
 {id:'mistaken',name:'Mistaken Identity',desc:'Bring Duncan along when Animal Control comes for you, and let them grab the wrong bird.',reward:'tophat'},
];
const WARD=[
 {id:'cowboy',name:'Tiny cowboy hat',slot:'head',fx:'Sprint 10% faster.'},
 {id:'hardhat',name:'Construction hard hat',slot:'head',fx:'Cars and falling trees can’t knock you around.'},
 {id:'cap',name:'Baseball cap',slot:'head',fx:'Sprinting uses 25% less stamina.'},
 {id:'viking',name:'Viking helmet',slot:'head',fx:'Honks reach 50% farther.'},
 {id:'propeller',name:'Propeller beanie',slot:'head',fx:'Hold Space in the air to float down slowly.'},
 {id:'chef',name:"Chef's hat",slot:'head',fx:'Eating food gives you a 10-second speed boost.'},
 {id:'headphones',name:'Headphones',slot:'head',fx:'Stamina recovers twice as fast.'},
 {id:'tophat',name:'Top hat',slot:'head',fx:'Half the time, people film you instead of chasing you.'},
 {id:'crown',name:'Royal crown',slot:'head',fx:'Menace builds 30% faster.'},
 {id:'shades',name:'Sunglasses',slot:'eyes',fx:'Menace cools off 50% faster.'},
 {id:'ninja',name:'Ninja mask',slot:'eyes',fx:'Crouch and hold still to turn invisible.'},
 {id:'monocle',name:'Monocle',slot:'eyes',fx:'Your beak reaches 50% farther.'},
 {id:'mustache',name:'Fake mustache',slot:'eyes',fx:'Nobody recognizes you. Animal Control loses you faster.'},
 {id:'goggles',name:'Swim goggles',slot:'eyes',fx:'Swim 60% faster.'},
 {id:'bowtie',name:'Bow tie',slot:'neck',fx:'Security assumes you’re a customer.'},
 {id:'bandana',name:'Red bandana',slot:'neck',fx:'Biscuit thinks you’re friends now.'},
 {id:'chain',name:'Golden necklace',slot:'neck',fx:'Menace builds 25% faster.'},
 {id:'scarf',name:"Workman's scarf",slot:'neck',fx:'Tools work twice as fast.'},
 {id:'backpack',name:'Tiny backpack',slot:'back',fx:'Carry heavy things: toolboxes, dumbbells, watermelons.'},
 {id:'cape',name:'Superhero cape',slot:'back',fx:'Jump much higher. Hold Space to glide.'},
 {id:'jetpack',name:'Jetpack',slot:'back',fx:'Hold Space in the air to fly for 3 seconds. Refuels when you land.'},
 {id:'sneakers',name:'Tiny sneakers',slot:'feet',fx:'Walk and run 25% faster.'},
 {id:'skates',name:'Roller skates',slot:'feet',fx:'60% faster, but you turn wide.'},
 {id:'boots',name:'Rain boots',slot:'feet',fx:'Paint stays on your feet 3× longer.'},
 {id:'vest',name:'Hi-vis vest',slot:'body',fx:'Cars stop for you from farther away. Dennis thinks you work here.'},
 {id:'hawaiian',name:'Hawaiian shirt',slot:'body',fx:'People get annoyed 40% slower.'},
 {id:'mullet',name:"T-Bone's mullet",slot:'head',fx:'When you honk, people stop and stare instead of chasing you.'},
 {id:'conductor',name:'Conductor hat',slot:'head',fx:'Honking makes nearby cars stop for 5 seconds.'},
 {id:'halo',name:'Halo',slot:'head',fx:'Menace cools 25% faster.'},
 {id:'heartglasses',name:'Heart sunglasses',slot:'eyes',fx:"Britt's videos earn double followers (and double menace)."},
 {id:'lanyard',name:'Municipal lanyard',slot:'neck',fx:'Security cameras think you are staff and ignore you.'},
 {id:'collar',name:'Clerical collar',slot:'neck',fx:'People feel bad chasing you. They give up twice as fast.'},
 {id:'binoculars',name:'Tiny binoculars',slot:'neck',fx:'Your minimap zooms out to show the whole town.'},
 {id:'hoodie',name:'Hacker hoodie',slot:'body',fx:'Sneak (C) as fast as you walk.'},
 {id:'overalls',name:'Denim overalls',slot:'body',fx:'You bump into things twice as hard.'},
 {id:'aviators',name:'Aviator sunglasses',slot:'eyes',fx:'Animal Control runs 20% slower.'},
 {id:'leatherjacket',name:'Leather jacket',slot:'body',fx:'Stolen vehicles go 30% faster.'},
 {id:'snorkel',name:'Snorkel',slot:'eyes',fx:'Swim 30% faster.'},
 {id:'robbermask',name:'Robber mask',slot:'eyes',fx:'Security cameras can’t identify you during robberies.'},
 {id:'pocketsquare',name:'Pocket square',slot:'neck',fx:'Shopkeepers think you’re rich. 15% off everything.'},
 {id:'visor',name:'Visor',slot:'head',fx:'Loaves of bread you find are worth double.'},
 {id:'bikehelmet',name:'Bike helmet',slot:'head',fx:'No more wipeouts on two wheels.'},
 {id:'drivegloves',name:'Driving gloves',slot:'feet',fx:'Better grip, and drifts pay double.'},
 {id:'fannypack',name:'Fanny pack',slot:'body',fx:'Chaos pays 50% more bread.'},
 {id:'rainboots',name:'Rain boots',slot:'feet',fx:'Fire can’t push you around.'},
 {id:'tuxedo',name:'Tuxedo',slot:'body',fx:'Vic at the pawn shop pays 30% more.'},
 {id:'jumpsuit',name:'Orange jumpsuit',slot:'body',fx:'You build menace 20% faster.'},
 {id:'inmatetag',name:'Inmate ID tag',slot:'neck',fx:'Police and agents lose track of you 30% faster.'},
 {id:'gangband',name:'Gang colors',slot:'neck',fx:'Your hiss reaches twice as far.'},
 {id:'tattoo',name:'Wing tattoo',slot:'back',fx:'It says MOM. Your honks reach 25% farther.'},
 {id:'firehelmet',name:'Firefighter helmet',slot:'head',fx:'Fire can’t push you around.'},
 {id:'sirenhat',name:'Siren hat',slot:'head',fx:'A tiny flashing siren. Traffic pulls over for you from far away.'},
 {id:'trenchcoat',name:'Trench coat',slot:'body',fx:'Police and federal agents lose track of you 30% faster.'},
 {id:'sweatband',name:'Sweatband',slot:'head',fx:'Throw everything twice as far.'},
 {id:'dogtag',name:'Dog tag',slot:'neck',fx:'Biscuit never chases you, and she fetches anything you throw.'}];
const SLOTS=[['head','Head'],['eyes','Face'],['neck','Neck'],['back','Back'],['feet','Feet'],['body','Body']];
const FOUND=[['skates',59,0,26,'At the hardware yard'],['propeller',25,0,48,'On the market roof. You will need to fly.'],['chef',28.4,0,50,'Somewhere inside the market'],['headphones',-58,0,-22,'In the woods west of town'],['monocle',-6,0,2,'Floating in the pond'],['scarf',-30,0,46.2,'In a backyard on the south side'],['vest',57,0,14,'Near the porta-potty'],['hawaiian',34.5,0,36,'On the roof of a parked car']];
const EQ=id=>!!SAVE.equip[id]&&!(SAVE.dirt&&SAVE.dirt[id]>=100&&id!=='jumpsuit');
function unlockedW(id){const m=MISSIONS.find(m=>m.reward===id);return (m&&SAVE.done.includes(m.id))||SAVE.found.includes(id);}
const FEATHER_OPTS=[['white','Embden white',0],['grey','Greylag grey',3],['toulouse','Toulouse slate',6],['black','Dyed black',10],['pink','Flamingo pink',999,'Plume & Ink'],['teal','Mermaid teal',999,'Plume & Ink'],['gold','Gold leaf',999,'Plume & Ink']];
function fOwn(f){return (SAVE.done||[]).length>=f[2]||((SAVE.shops&&SAVE.shops.dyes)||[]).includes(f[0]);}
const HONK_OPTS=[['classic','Classic honk',0],['foghorn','Foghorn',2],['squeak','Squeaky',5],['kazoo','Kazoo',8]];
const P={fires:0,stolenCars:0,beaned:new Set(),fetches:0,disrupt:0,duet:0,cams:new Set(),bells:0,burritoSeen:false,honkSet:new Set(),honkT:0,home:new Set(),groc:new Set(),dogT:0,dogOn:false,legendArmed:false,traffic:0,tires:0,trees:0,megaBest:0,slipped:new Set(),soaked:new Set(),prints:0,gang:0};
function complete(id){if(SAVE.done.includes(id))return;SAVE.done.push(id);const m=MISSIONS.find(x=>x.id===id);const w=WARD.find(x=>x.id===m.reward);
 for(const x of WARD)if(x.slot===w.slot)delete SAVE.equip[x.id];SAVE.equip[w.id]=true;persist();applyLook();
 banner('MISSION COMPLETE',m.name,'Unlocked and equipped: '+w.name+'. Change it in Tab › Wardrobe.');sFanfare();
 const n=SAVE.done.length;for(const o of [...FEATHER_OPTS,...HONK_OPTS])if(o[2]===n&&n>0)setTimeout(()=>toast(`<em>Unlocked</em>${esc(o[1])} (Wardrobe)`),1500);renderObj();}
/* witnesses: menace only really climbs when somebody sees it. A witness is an awake person nearby who is facing the
   spot (or close enough to hear it) with no building in the way, a driver passing by, police, or a security camera. */
function losClear(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/1.5);for(let i=1;i<n;i++){const x=ax+(bx-ax)*i/n,z=az+(bz-az)*i/n;for(const c of CL){if(c.h<1.6||c.noStand&&c.h>50)continue;if(x>c.x0&&x<c.x1&&z>c.z0&&z<c.z1)return false;}}return true;}
function witnesses(pos){if(INSIDE)return 2;const p=pos||goose.pos;let n=0;
 for(const m of NPCS){if(m.active===false||m.role==='animal'||m.state==='hurt'||m.rag||m.sleep||m.h&&m.h.g.visible===false)continue;const dx=p.x-m.pos.x,dz=p.z-m.pos.z,d=Math.hypot(dx,dz);if(d>24)continue;
  const facing=Math.cos(angD(m.rot,Math.atan2(dx,dz)));if(d>6&&facing<.1)continue;if(d>3&&!losClear(m.pos.x,m.pos.z,p.x,p.z))continue;n++;if(n>=3)return n;}
 for(const c of cars){if(c.stolen||c.v<1||c.g.visible===false)continue;if(Math.hypot(p.x-c.pos.x,p.z-c.pos.z)<16){n++;if(n>=3)return n;}}
 for(const r of RESP){if(r.car&&r.car.g.visible&&Math.hypot(p.x-r.car.pos.x,p.z-r.car.pos.z)<35)return 3;}
 if(typeof CAMS!=='undefined')for(const c of CAMS){if(c.g&&Math.hypot(p.x-c.g.position.x,p.z-c.g.position.z)<14){n++;break;}}
 return n;}
const WITNESSK=[.12,.55,.8,1];
function chaos(pts,text,pos){if(G.prison)return;G.breadAcc=(G.breadAcc||0)+pts*.22*(EQ('fannypack')?1.5:1)*(moodVal()>70?1.25:1);qev('chaos',{pts,pos});pts*=(EQ('jumpsuit')?1.2:1)*(EQ('chain')?1.25:1)*(EQ('crown')?1.3:1);const wit=witnesses(pos);pts*=.6*WITNESSK[Math.min(3,wit)];G.lastWit=wit;G.menace=clamp(G.menace+pts,0,MAXM);
 if(text&&pos&&G.started&&BARBARA.active!==false&&BARBARA.state!=='slip'&&dist(BARBARA.pos,pos)<18&&G.t>(G.citeCD||0)){G.citeCD=G.t+14;G.cites=(G.cites||0)+1;sayText(BARBARA,`That's citation number ${G.cites}!`,true);setTimeout(()=>toast(`<em>HOA</em>Linda issued citation #${G.cites} to "the goose": ${esc(text)}`,'bad'),400);if(G.cites===3)post('Linda McGillicuddy (HOA)','Reminder that geese are NOT permitted under section 4.2 of the bylaws.');}
 if(pos&&G.level>=3&&DAN.state==='route'&&dist(DAN.pos,pos)<16){startChase(DAN,'shoo');sayText(DAN,'Sir! Stop right there!',true);}G.lastChaos=G.t;if(text)toast(`<em>+${Math.max(0,Math.round(pts*10)/10)}</em>${esc(text)}${wit?'':' · nobody saw'}`);
 if(pos&&TYLER.state==='route'&&TYLER.active!==false&&dist(TYLER.pos,pos)<18&&Math.random()<.7)startFilm(TYLER);
 if(pos&&FRANK.active!==false&&dist(FRANK.pos,pos)<22&&G.t>(G.frankCD||0)){G.frankCD=G.t+25;sayText(FRANK,pick(FRANKSEE),true);}
 if(pos&&GARY.active!==false&&!goose.hidden&&dist(GARY.pos,pos)<20)garyLog(true);}
function levelOf(m){let l=0;for(let i=0;i<LEVELS.length;i++)if(m>=LEVELS[i][0])l=i;return l;}

/* ---------- input ---------- */
const keys={};let locked=false,drag=null,qDown=-1,longDone=false;
/* ---------- rebindable keys ----------
   The game's code keeps using its default key names as action names (KeyQ = honk…). A capture-phase listener turns the
   physical key the player bound into that action name and re-dispatches the event, so every handler works unchanged.
   Number keys 1–9 (dialog choices), Esc and the arrow keys are fixed. */
const KEYACT=[['KeyW','Waddle forward'],['KeyS','Waddle back'],['KeyA','Turn left'],['KeyD','Turn right'],['ShiftLeft','Sprint'],['Space','Flap · handbrake'],
 ['KeyE','Grab / drop'],['KeyQ','Honk'],['KeyF','Hiss'],['KeyX','Throw'],['KeyH','Aim (hold)'],['KeyG','Spread wings / glide'],['KeyT','Talk'],['KeyV','Steal / leave a vehicle'],
 ['KeyC','Crouch / sneak'],['KeyR','Eat'],['KeyZ','Sit / sleep'],['KeyP','Phone'],['KeyI','Bag'],['KeyN','Car radio'],['KeyB','Build mode'],['KeyO','Dressing room'],
 ['KeyM','Big map'],['KeyK','Clear waypoint'],['Tab','Missions & tabs'],['Equal','Speed up time'],['Minus','Slow down time']];
const KEYDEF={};for(const [c] of KEYACT)KEYDEF[c]=c;
let KEYB=Object.assign({},KEYDEF);try{const s=JSON.parse(localStorage.getItem('honk-keys')||'{}');for(const a in s)if(KEYDEF[a])KEYB[a]=s[a];}catch(e){}
let KEYREV={};function keyRev(){KEYREV={};for(const a in KEYB)KEYREV[KEYB[a]]=a;}keyRev();
const KEYFIXED=/^(Digit[1-9]|Escape|Arrow(Up|Down|Left|Right))$/;
function keyName(c){if(!c)return '—';if(c.startsWith('Mouse'))return {Mouse1:'Middle mouse',Mouse3:'Mouse back',Mouse4:'Mouse forward',Mouse5:'Mouse 6',Mouse6:'Mouse 7'}[c]||c;if(c.startsWith('Key'))return c.slice(3);if(c.startsWith('Digit'))return c.slice(5);if(c.startsWith('Numpad'))return 'Num '+c.slice(6);
 return {Space:'Space',ShiftLeft:'Shift',ShiftRight:'R-Shift',ControlLeft:'Ctrl',ControlRight:'R-Ctrl',AltLeft:'Alt',AltRight:'R-Alt',Tab:'Tab',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',
  Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',Backslash:'\\',Enter:'Enter',Backspace:'Bksp',CapsLock:'Caps'}[c]||c;}
function keyLogical(c){if(KEYREV[c])return KEYREV[c];if(c==='ShiftRight')return KEYB.ShiftLeft==='ShiftLeft'?'ShiftRight':null;if(c==='Backquote'&&KEYB.KeyM==='KeyM')return c;if(KEYDEF[c])return null;return c;}
const KEYREB={on:null};
function kTrans(e){if(e._honk)return;const t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;
 if(!KEYREB.on&&e.code==='Escape'&&!$('keysp').classList.contains('hidden')){e.stopImmediatePropagation();if(e.type==='keydown')$('keysp').classList.add('hidden');return;}
 if(KEYREB.on){if(e.type==='keydown'){e.preventDefault();e.stopImmediatePropagation();keyAssign(e.code);}else e.stopImmediatePropagation();return;}
 const L=keyLogical(e.code);if(L===e.code)return;e.stopImmediatePropagation();e.preventDefault();if(!L)return;
 const ne=new KeyboardEvent(e.type,{code:L,key:e.key,repeat:e.repeat,bubbles:true,cancelable:true,shiftKey:e.shiftKey,ctrlKey:e.ctrlKey,altKey:e.altKey,metaKey:e.metaKey});ne._honk=true;(t||window).dispatchEvent(ne);}
addEventListener('keydown',kTrans,true);addEventListener('keyup',kTrans,true);
/* extra mouse buttons (middle, back, forward…) can be bound like keys. Left and right stay peck and aim. */
const MBTN=b=>b===1||b>=3;
function mTrans(e){if(!MBTN(e.button))return;const code='Mouse'+e.button;
 if(KEYREB.on){e.preventDefault();e.stopImmediatePropagation();if(e.type==='mousedown')keyAssign(code);return;}
 const L=KEYREV[code];if(e.button>=3||L)e.preventDefault();// don't let back/forward leave the page, or middle-click autoscroll
 if(!L||!G.started)return;e.stopImmediatePropagation();const ne=new KeyboardEvent(e.type==='mousedown'?'keydown':'keyup',{code:L,key:'',bubbles:true,cancelable:true});ne._honk=true;window.dispatchEvent(ne);}
addEventListener('mousedown',mTrans,true);addEventListener('mouseup',mTrans,true);addEventListener('auxclick',e=>{if(e.button>=3||(e.button===1&&KEYREV.Mouse1))e.preventDefault();},true);
function keyAssign(code){const a=KEYREB.on;if(code==='Escape'){KEYREB.on=null;keysUI();return;}
 if(KEYFIXED.test(code)){$('keysmsg').textContent=`${keyName(code)} is reserved (dialog choices, Esc and arrows are fixed). Pick another key.`;return;}
 const other=KEYREV[code];if(other&&other!==a)KEYB[other]=KEYB[a];KEYB[a]=code;KEYREB.on=null;keyRev();
 try{localStorage.setItem('honk-keys',JSON.stringify(KEYB));}catch(e){}$('keysmsg').textContent=other&&other!==a?`Swapped: ${KEYACT.find(x=>x[0]===other)[1]} is now ${keyName(KEYB[other])}.`:'';keysUI();relabelStatic();}
function keysUI(){const el=$('keylist');if(!el)return;el.innerHTML=KEYACT.map(([c,label])=>`<button class="wi${KEYREB.on===c?' on':''}" data-k="${c}"><b>${esc(label)}</b><small><span class="kbd">${KEYREB.on===c?'press a key…':esc(keyName(KEYB[c]))}</span>${KEYB[c]!==c?' &nbsp;(default '+esc(keyName(c))+')':''}</small></button>`).join('');
 el.querySelectorAll('button').forEach(b=>b.onclick=()=>{KEYREB.on=b.dataset.k;$('keysmsg').textContent='Press the new key or an extra mouse button: middle, back or forward (Esc cancels).';keysUI();});}
function keysOpen(){$('keysp').classList.remove('hidden');KEYREB.on=null;$('keysmsg').textContent='';keysUI();}
// key hints in prompts, toasts and the help list follow the bindings
const KEYLBL={};for(const [c] of KEYACT)KEYLBL[keyName(c)]=c;KEYLBL['Click']=null;
function relabelText(t){if(!/[A-Za-z`]/.test(t))return t;return t.split(' / ').map(s=>{const c=KEYLBL[s.trim()];return c&&KEYB[c]!==c?keyName(KEYB[c]):s;}).join(' / ');}
function relabel(html){if(!html||html.indexOf('kbd')<0)return html;let ch=false;for(const a in KEYB)if(KEYB[a]!==a){ch=true;break;}if(!ch)return html;return html.replace(/(<span class="kbd">)([^<]+)(<\/span>)/g,(m,a,t,b)=>a+relabelText(t)+b);}
function relabelStatic(){document.querySelectorAll('.controls .kbd,#hint .kbd').forEach(k=>{if(k.dataset.k===undefined)k.dataset.k=k.textContent;k.textContent=relabelText(k.dataset.k);});}
addEventListener('keydown',e=>{if(['Tab','Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(!G.started)return;if(!e.repeat&&!G.dlg&&(e.code==='Equal'||e.code==='Minus')){if(G.bigMap&&!G.prison)mapZoom(e.code==='Equal'?1.5:1/1.5);else speedStep(e.code==='Equal'?1:-1);return;}if(MAG.on){if(!e.repeat)magKey(e.code);return;}if(sbKey(e.code))return;
 if(e.code==='Tab'){toggleTab();return;}
 if(e.code==='Escape'){if(G.dlg){closeDlg();return;}if(G.tab)toggleTab();else setPause(!G.paused);return;}
 if(G.loading)return;if(G.dlg){if(/^Digit[1-9]$/.test(e.code))dlgPick(+e.code.slice(5));else if(e.code==='KeyT'&&!e.repeat)closeDlg();return;}
 if(G.paused||G.tab||e.repeat)return;keys[e.code]=true;initAudio();
 if(e.code==='KeyM'||e.code==='Backquote'){toggleBigMap();return;}
 if(e.code==='KeyK'){wpClear(true);return;}
 if(e.code==='KeyV'){stealPress();return;}
 if(DRV.car){if(e.code==='KeyQ'){sHorn(DRV.car.pos);doHonk(2);}if(e.code==='KeyT')chopTalk();return;}
 const k=e.code;
 if(k==='KeyQ'){qDown=G.t;longDone=false;doHonk(1);}
 if(k==='KeyE')grabDrop();
 if(k==='KeyF')doHiss();
 if(k==='KeyR')eat();
 if(k==='KeyZ')toggleSit();
 if(k==='KeyC')goose.crouch=!goose.crouch;
 if(k==='KeyG')wingsDisplay();
 if(k==='KeyT')friendInteract();
 if(k==='KeyP')phoneUse();
 if(k==='KeyX')throwHeld();
 if(k==='Space')flap();
});
addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyQ')qDown=-1;});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;G.aim=false;});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('contextmenu',e=>{if(G.started&&!G.paused&&!G.tab&&!e.target.closest('button,input,select,textarea,a'))e.preventDefault();});
document.addEventListener('mousedown',e=>{if(!G.started||G.paused||G.tab||DRV.car||G.bigMap||e.target.closest('button,input,select,textarea,a,#mapwrap'))return;if(e.button===2||(e.button===0&&e.ctrlKey)){G.aim=true;G.aimCtrl=e.button===0;}},true);
canvas.addEventListener('mousedown',e=>{if(!G.started||G.paused||G.tab||WR.on||(e.button===0&&e.ctrlKey))return;initAudio();canvas.focus();if(DRV.car&&locked)return;if(fbClick(e))return;
 if(e.button===2){drag={x:e.clientX,y:e.clientY,moved:true,btn:2};return;}
 if(!locked){drag={x:e.clientX,y:e.clientY,moved:false,btn:0};if(!G.lockFailed){try{const r=canvas.requestPointerLock&&canvas.requestPointerLock();if(r&&r.catch)r.catch(()=>{G.lockFailed=true;});}catch(err){G.lockFailed=true;}}return;}
 clickAct();});
function clickAct(){if(aimActive()&&goose.holding&&!goose.holding.worn)throwHeld();else peck();}
addEventListener('mouseup',e=>{if(e.button===2||(e.button===0&&G.aimCtrl)){G.aim=false;G.aimCtrl=false;}if(drag&&drag.btn===0&&!drag.moved&&!locked&&G.lockFailed&&G.started&&!G.paused&&!G.tab)clickAct();drag=null;});
document.addEventListener('pointerlockerror',()=>{G.lockFailed=true;$('hint').innerHTML='Drag with the mouse to look around · Click to peck · <span class="kbd">Tab</span> missions · <span class="kbd">Esc</span> pause';});
addEventListener('mousemove',e=>{if(!G.started||G.paused||G.tab)return;let mx=0,my=0;if(locked){mx=e.movementX;my=e.movementY;}else if(drag){mx=e.clientX-drag.x;my=e.clientY-drag.y;if(Math.abs(mx)+Math.abs(my)>2)drag.moved=true;drag.x=e.clientX;drag.y=e.clientY;}else return;
 cam.yaw-=mx*.0026*S.sens;cam.pitch=clamp(cam.pitch+my*.0022*S.sens*(S.inv?-1:1),aimActive()?-.7:-.15,1.2);cam.lastMouse=G.t;});
canvas.addEventListener('wheel',e=>{e.preventDefault();S.dist=clamp(S.dist+Math.sign(e.deltaY)*.6,3,12);syncSettings();},{passive:false});
let wantUnlock=false;
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===canvas;$('lock').classList.toggle('hidden',!locked);$('hint').classList.toggle('hidden',locked||G.t>40);if(!locked&&G.started&&!G.paused&&!G.tab&&!wantUnlock)setPause(true);wantUnlock=false;});
function unlockPointer(){if(locked){wantUnlock=true;try{document.exitPointerLock();}catch(e){}}}

/* ---------- goose actions ---------- */
function fwd(){return {x:Math.sin(goose.h),z:Math.cos(goose.h)};}
const billW=V();
function billTip(){GZ.g.updateMatrixWorld(true);if(GLB.ok)return billW.setFromMatrixPosition(GLB.billA.matrixWorld);return billW.set(0,-.01,.2).applyMatrix4(GZ.head.matrixWorld);}
function standUp(){goose.sit=false;goose.sleep=false;}
function doHonk(power){cmHonk();storyHonk();sqHonk();crewSee('honk');if(G.prison)prisonHonk();else{shiftHonk();const R0=[0,13,22,24,45][power]||13;qev('honk',{npcs:NPCS.filter(n=>n.active!==false&&dist(n.pos,goose.pos)<R0*.7)});const sc0=WILD.filter(a=>a.amb&&a.flee<=0&&dist(a.pos,goose.pos)<R0*.6).length;wildScare(R0*.6);if(sc0)qev('scare',{n:sc0});wakeHome();}standUp();const mega=goose.holding&&goose.holding.kind==='megaphone';if(mega)power=4;goose.honkT=power>1?.75:.32;if(mega)sMega();else sHonk(power>1?.6:.22,power>1?.7:.55);
 if(DUNCAN.follow)setTimeout(()=>{if(!playFile('quack',DUNCAN.pos,.9))sTone(DUNCAN.pos,520,380,.14,'square',.12);},300);
 const now=G.t;G.honks=G.honks.filter(t=>now-t<1.8);G.honks.push(now);if(G.honks.length>=4&&G.rapidCD<=0){power=3;G.rapidCD=5;chaos(6,'Rapid-fire honking',goose.pos);}
 const R=[0,13,22,24,45][power]*(EQ('viking')?1.5:1)*(EQ('tattoo')?1.25:1)*(LF.hunger<15?.5:1)*(G.attn||1);if(LF.hunger<15&&power===1&&G.t>(G.wheezeT||0)){G.wheezeT=G.t+15;toast('<em>Weak honk.</em>You haven’t eaten.');}let near=0,megaN=0;
 for(const n of NPCS){if(n.active===false)continue;const d=dist(n.pos,goose.pos);if(d<R){hear(n,power,d);if(power===4)megaN++;if(power===4&&d<3)blastNPC(n,goose.pos.x,goose.pos.z,5,`Honked ${n.name} clean off their feet`);if(d<7){near++;if(!SAVE.done.includes('honk')||true){if(P.honkSet.size===0)P.honkT=G.t;P.honkSet.add(n.id);}}}}
 for(const c of cars){if(dist(c.pos,goose.pos)<9&&c.v<3&&c.hornCD<=0){c.hornCD=2;setTimeout(()=>sHorn(c.pos),300);}}
 if(dist(DOG.pos,goose.pos)<R*.85)provokeDog();
 for(const b of BIRDS)if(dist(b.pos,goose.pos)<R)scare(b);
 for(const d of DUCKS)d.flee=3;
 disrupt();duetHonk();if(EQ('conductor'))for(const c of cars)if(dist(c.pos,goose.pos)<20)c.stopT=5;
 if(power===4){P.megaBest=Math.max(P.megaBest,megaN);for(const c of cars)if(dist(c.pos,goose.pos)<35&&c.hornCD<=0){c.hornCD=2;setTimeout(()=>sHorn(c.pos),rand(200,900));}if(megaN>=6)complete('megaphone');chaos(4+megaN*2,`MEGA-HONKED ${megaN} ${megaN===1?'person':'people'}`,goose.pos);}
 else if(near)chaos(power*2+near,near>1?`Honked at ${near} people`:'Honked at someone',goose.pos);
 if(goose.inStore)chaos(2,'Honked inside the grocery store',goose.pos);
 if(P.honkSet.size>=5&&G.t-P.honkT<=120)complete('honk');}
function doHiss(){standUp();goose.hissT=.9;sHiss();if((G.prison||INSIDE===CLUB||ringFoe()||(FIGHT.a&&FIGHT.a.town))&&fightHiss())return;let any=false;disrupt();
 for(const n of NPCS){if(n.active===false)continue;const d=dist(n.pos,goose.pos);if(d<4.5*(EQ('gangband')?2:1)){any=true;if(n.role==='guard'||n.role==='animal'){say(n,'hiss')||say(n,'annoyed');n.annoy+=1;}else if(n.role==='teen'){startFilm(n);}else if(n.sit){say(n,'annoyed');n.annoy+=1.5;}else{n.state='flee';n.stateT=2.5;sayText(n,pick(['Nope. Nope nope nope.','Whoa! Okay! Okay!','It hissed at me!']));n.annoy+=1;}}}
 if(dist(DOG.pos,goose.pos)<7)provokeDog();for(const b of BIRDS)if(dist(b.pos,goose.pos)<6)scare(b);
 if(any)chaos(3,'Hissed at a resident',goose.pos);}
function flap(){if(GYM.on){gymFlap();return;}if(has('coma')&&!goose.swim){if(G.t>(G.comaMsg||0)){G.comaMsg=G.t+4;toast('<em>Too full to fly.</em>Give it a minute.','bad');}return;}if(BENCH)return;standUp();if(G.prison&&(goose.air||goose.swim))return;if(!goose.air&&!goose.swim){goose.pos.y=Math.max(goose.pos.y,surfaceY(goose.pos.x,goose.pos.z,goose.pos.y+.3));goose.vy=4.3;goose.air=true;goose.flaps=1;goose.flapT=.5;sFlap();}else if(goose.air&&(goose.flaps<2||goose.stam>=12)){if(goose.flaps>=2){goose.stam-=12;goose.vy=Math.max(goose.vy,3.3);}else goose.vy=Math.max(goose.vy,3.6);goose.flaps++;goose.flapT=.5;sFlap();}else if(goose.swim){goose.flapT=.6;sFlap();ripple(goose.pos.x,goose.pos.z,1.4);sSplash(goose.pos);}}
function wingsDisplay(){if(G.t<(G.wingCD||0))return;G.wingCD=G.t+1.2;disrupt();goose.flapT=Math.max(goose.flapT,.15);sFlap();let any=0;
 for(const n of NPCS){if(n.active===false||n.role==='animal'||n.state==='slip')continue;if(dist(n.pos,goose.pos)<4.5){any++;n.annoy+=.6;say(n,'wings');if(!n.sit&&n.state!=='chase'){n.state='flee';n.stateT=1.6;}}}
 for(const b of BIRDS)if(dist(b.pos,goose.pos)<7)scare(b);if(dist(DOG.pos,goose.pos)<5)provokeDog();if(any)chaos(2+any,'Spread your wings menacingly',goose.pos);}
function friendInteract(){if(G.prison){prisonTalk();return;}if(qDeliverNear())return;if(sbPre())return;if(moneyTalk())return;if(lifeTalk())return;if(townTalk())return;if(sbTalk())return;let b=null,bd=2.8;for(const f of FRIENDS){const d=dist(f.pos,goose.pos);if(d<bd){bd=d;b=f;}}
 if(biscuitNear()&&dist(DOG.pos,goose.pos)<bd){biscuitToggle();return;}
 if(b===SHELDON&&SAVE.met.crew_turtle&&storyTalk('turtle'))return;
 if(b&&!G.crewSkip&&SAVE.met['crew_'+b.id]&&qWants(b)){giverTalk(b);return;}
 if(b&&!b.follow&&crewMeet(b,b.id,on=>{if(!on)return;const used=FRIENDS.filter(f=>f.follow).map(f=>f.slot);b.slot=[0,1,2].find(s=>!used.includes(s));b.follow=true;toast(`<em>Friend</em>${esc(b.name)} is hanging out with you.`);}))return;
 if(!b){if(FRANK.active!==false&&dist(FRANK.pos,goose.pos)<2.6)frankTalk();return;}b.follow=!b.follow;if(b===DUNCAN)playFile('quack',b.pos,.9);
 if(b.follow){const used=FRIENDS.filter(f=>f.follow&&f!==b).map(f=>f.slot);b.slot=[0,1,2].find(s=>!used.includes(s));sayText(b,SAVE.met['crew_'+b.id]&&Math.random()<.6?pick(CREWTX[b.id].again):b.join,true);toast(`<em>Friend</em>${esc(b.name)} is hanging out with you.`);sTone(null,600,900,.12,'sine',.15);}
 else{sayText(b,b.stay,true);b.carryObj=null;}}
function frankTalk(){const m=MISSIONS.find(m=>!SAVE.done.includes(m.id));sayText(FRANK,m?HINTS[m.id]||'Mm.':'Nothing left to teach you. There you go again.',true);
 if(G.frankGift!==G.day){G.frankGift=G.day;const f=fwd();setTimeout(()=>{addObj('roll','Dinner roll',goose.pos.x-f.x*.2+.3,0,goose.pos.z-f.z*.2,'none',{food:true}).rest=false;sayText(FRANK,'Here. Stale. Like me.',true);},2200);}}
function friendsUpdate(dt){let n=0;for(const f of FRIENDS){f.sayCD-=dt;f.cd-=dt;let tx,tz,sp=f.speed;
  if(f.carryObj&&f.carryObj.heldBy!==f)f.carryObj=null;
  if(f.carryObj){tx=NEST.x;tz=NEST.z;sp*=1.3;if(Math.hypot(f.pos.x-NEST.x,f.pos.z-NEST.z)<1.3){const o=f.carryObj;o.heldBy=null;o.rest=false;o.vel.set(0,1,0);f.carryObj=null;sayText(f,'*adds it to the pile*',true);}}
  else if(f.follow){n++;const inNest=goose.sit&&Math.hypot(goose.pos.x-NEST.x,goose.pos.z-NEST.z)<2;
   if(inNest){const a=f.slot*2.1+1;tx=NEST.x+Math.cos(a)*1.4;tz=NEST.z+Math.sin(a)*1.4;}else{const ang=goose.h+Math.PI+[-.7,.7,0][f.slot];const r=1.5+f.slot*.45;tx=goose.pos.x+Math.sin(ang)*r;tz=goose.pos.z+Math.cos(ang)*r;}
   if(f===DUNCAN&&DALE.active&&DALE.cmode==='hunt'&&!inStore(goose.pos.x,goose.pos.z)){const dx=DALE.pos.x-goose.pos.x,dz=DALE.pos.z-goose.pos.z,dl=Math.hypot(dx,dz)||1;tx=goose.pos.x+dx/dl*2.6;tz=goose.pos.z+dz/dl*2.6;sp*=1.4;if(f.sayCD<=0)sayText(f,pick(['*heroic quack*','*stands his ground*','*QUACK QUACK*']),true);}
   const d=Math.hypot(tx-f.pos.x,tz-f.pos.z);if(d>45){f.pos.set(tx,0,tz);}if(d>4)sp*=1.8;if(d<.6)tx=f.pos.x,tz=f.pos.z;}
  else{f.wt-=dt;if(f.wt<=0||!f.wp){f.wt=rand(3,8);const a=rand(0,6.28),r=rand(0,f.id==='duck'?3:2);f.wp={x:f.home.x+Math.cos(a)*r,z:f.home.z+Math.sin(a)*r};}tx=f.wp.x;tz=f.wp.z;sp*=.45;}
  walk(f,tx,tz,sp,dt);if(f.spd<.05&&f.follow&&!f.carryObj)face(f,goose.pos.x,goose.pos.z,dt);
  f.swim=inPond(f.pos.x,f.pos.z,.95);f.pos.y=f.swim?(f.id==='duck'?-.1:-.18):groundY(f.pos.x,f.pos.z)>0?.1:0;
  f.ph+=dt*f.spd*(f.id==='turtle'?5:9);f.m.legs.forEach((l,j)=>l.rotation.x=Math.sin(f.ph+(j%2?Math.PI:0)+(j>1?Math.PI/2:0))*.6*clamp(f.spd,0,1));
  if(f.m.tail)f.m.tail.rotation.z=Math.sin(G.t*3)*.3;if(f.id==='duck'&&f.swim&&f.spd>.2&&Math.random()<dt*2)ripple(f.pos.x,f.pos.z,.5);
  f.m.g.position.copy(f.pos);f.m.g.rotation.y=f.rot;
  if(f.follow&&!f.carryObj&&f.cd<=0&&f===ROCCO){const can=OBJS.find(o=>o.kind==='trashcan'&&!o.tipped&&dist(o.pos,f.pos)<4.5);
   if(can){tipCan(can,f.rot);sayText(f,'*rummages through the trash*',true);f.cd=10;}
   else{const v=NPCS.find(q=>q.active!==false&&q.carry&&q.state!=='slip'&&dist(q.pos,f.pos)<3.5);if(v){const o=v.carry;v.carry=null;o.heldBy=f;f.carryObj=o;say(v,'rocco',true);sayText(f,`*yoinks ${o.name}*`,true);chaos(8,`Rocco stole ${o.name}`,f.pos);f.cd=12;}}}
  if(f===SHELDON&&f.follow)for(const q of NPCS){if(q.active!==false&&(q.state==='chase'||q.state==='hunt'&&q.cmode==='hunt')&&q.state!=='slip'&&dist(q.pos,f.pos)<.65)slip(q,null);}
 }
 P.gang=n;if(n>=3)complete('gang');}
function toggleSit(){if(!G.prison&&!DRV.car&&lifeSit())return;if(goose.air||goose.swim)return;if(goose.sit){standUp();return;}goose.sit=true;goose.sleepT=0;}
function grabTarget(){const f=fwd(),tip={y:goose.pos.y+(goose.crouch?.75:.98)};const px=goose.pos.x+f.x*.55,pz=goose.pos.z+f.z*.55;let best=null,bd=1e9;
 for(const o of OBJS){if(o.gone||o.heldBy===goose||o.tipped&&o.kind!=='paintcan'||(o.heldBy&&o.heldBy.active===false))continue;const d=Math.hypot(o.pos.x-px,o.pos.z-pz)-o.r;if(d>(EQ('monocle')?1.15:.75))continue;if(o.pos.y>tip.y+.35||o.pos.y+o.h<goose.pos.y-.3)continue;if(d<bd){bd=d;best=o;}}return best;}
function grabDrop(){standUp();if(goose.holding){dropHeld(true);return;}const o=grabTarget();if(!o){goose.peckT=.25;return;}
 if(o.mass>(EQ('backpack')?5.5:2)){toast(o.kind==='trashcan'?'<em>Too heavy.</em>Try sprinting into it.':'<em>Too heavy.</em>','bad');goose.peckT=.25;return;}
 const prev=o.heldBy;if(prev&&prev.carry===o){prev.carry=null;}if(prev&&prev.isFriend)prev.carryObj=null;if(prev===DOG){DOG.carryObj=null;DOG.state='return';}o.worn=false;o.heldBy=goose;if(o.tipped){o.tipped=false;o.tip=0;}o.rest=false;goose.holding=o;if(o.qid)sqGrab(o);sPop();goose.peckT=.2;
 const owner=NPCS.find(n=>n.id===o.owner);
 if(o.product&&goose.inStore)o.fromStore=true;
 if(owner){if(prev===owner||!o.stolenOnce||dist(o.pos,o.home)<1.5){o.stolenOnce=true;const near=dist(owner.pos,goose.pos)<20;chaos(o.headOf?14:o.deco?9:o.food?8:6,`Stole ${o.name}`,goose.pos);
  owner.enc++;if((near||prev===owner)&&!(owner.id==='hank'&&EQ('vest'))){startChase(owner,'retrieve',o);say(owner,'stolen',true);crewSee('steal');}else if(owner.id==='hank'&&near)sayText(owner,'Oh, you with the crew? Go ahead, kid. Not the plastic stuff.',true);
  if(o.kind==='chainsaw')playFile('chainsaw_rev',goose.pos,.9);if(o.kind==='clipboard'&&G.meeting)adjourn();if(o.kind==='burrito'){P.burritoSeen=false;}if(o.kind==='wafers')post('Father Patrick',"To whoever took the communion bread: I forgive you. Return it anyway.");if(o.kind==='mic')post('T-Bone Henderson','Show’s on hold. A goose took the mic. Honestly? Respect.');
  if(o.kind==='mailbag')post('Rosa (USPS)','If your mail is late today, it is because a goose has it.');if(o.kind==='chainsaw')post('Dennis Kowalski','Has anyone seen my chainsaw. Not a cordless one. I would never own a cordless one.');
  if(o.headOf)post('Gary Pritchard','If anyone finds a black cap: it was taken by a goose. I have footage. Somewhere.');
  if(o.deco&&!G.gnomePost){G.gnomePost=true;post('Marlene Whitaker','Has anyone seen Gerald? He is a garden gnome. A goose took him. Earl says to stop posting.');}}}
 else chaos(1,null);}
function dropHeld(gentle){const o=goose.holding;if(!o)return;o.worn=false;goose.holding=null;o.heldBy=null;o.rest=false;const f=fwd();o.vel.set(f.x*goose.speed*.8,gentle?.5:2,f.z*goose.speed*.8);o.spin=rand(-3,3);o.dropT=G.t;}
function eat(){const o=goose.holding;if(!o){if(LF.hunger<70)breadEat();else toast('<em>Not hungry.</em>Bread is in your bag for emergencies.');return;}if(!o.food){toast('<em>Inedible.</em>','bad');return;}goose.holding=null;o.heldBy=null;o.gone=true;o.mesh.visible=false;o.respawn=G.t+40;lifeEat(o);if(EQ('chef')){G.chefT=10;toast('<em>Well fed.</em>Speed boost for 10 seconds.');}
 if(o.kind==='hotsauce'){G.fireT=6;toast('<em>Hot sauce.</em>Speed boost for 6 seconds.');}
 if(o.kind==='wafers'){sayText(PATRICK,'That is where I draw the line.',true);}
 if(o.kind==='banana'){const f=fwd();setTimeout(()=>{const pl=addObj('peel','Banana peel',goose.pos.x+f.x*.5,0,goose.pos.z+f.z*.5,'none',{slippery:true});pl.rest=true;},900);}goose.eatT=1.2;sTone(null,300,200,.1,'triangle',.2);setTimeout(()=>sTone(null,280,180,.1,'triangle',.2),250);
 chaos(4,`Ate ${o.name}. Delicious.`,goose.pos);const ow=NPCS.find(n=>n.id===o.owner);if(ow&&dist(ow.pos,goose.pos)<15){say(ow,'giveup',true);if(ow.state==='chase')toRoute(ow);}}
function wheelWorld(c,w){const r=c.g.rotation.y,cs=Math.cos(r),sn=Math.sin(r);return {x:c.pos.x+w.lx*cs+w.lz*sn,z:c.pos.z-w.lx*sn+w.lz*cs};}
function nearWheel(px,pz,rr=.75){for(const c of ALLCARS()){if(c.v>1.2||dist(c.pos,{x:px,z:pz})>4.5)continue;for(let i=0;i<c.wheels.length;i++){if(c.flat[i])continue;const w=wheelWorld(c,c.wheels[i]);if(Math.hypot(w.x-px,w.z-pz)<rr)return [c,i];}}return null;}
function popTire(c,i){c.flat[i]=1;c.flatN++;c.flatT=G.t;c.wheels[i].m.scale.x=.62;sPopTire(c.pos);tiltCar(c);chaos(9,'Popped a tire',c.pos);puff(V(c.pos.x,0,c.pos.z),3,0x222222);P.tires++;if(P.tires>=4)complete('pressure');
 if(!c.parked){c.sayCD=0;say(c,'flat',true);}else{const n=NPCS.filter(n=>n.active!==false&&n.role!=='animal').sort((a,b)=>dist(a.pos,c.pos)-dist(b.pos,c.pos))[0];if(n&&dist(n.pos,c.pos)<20)say(n,'flat',true);}if(P.tires===2)post('Westhaven Neighbors (Admin)','PSA: several flat tires reported. Witnesses describe the suspect as "a goose."');}
function tiltCar(c){const f=c.flat;c.g.rotation.z=((f[2]+f[3])-(f[0]+f[1]))*.045;c.g.rotation.x=((f[0]+f[2])-(f[1]+f[3]))*.035;c.g.position.y=-.05*c.flatN-(c.dented?.0:0);}
function useTool(){const o=goose.holding;goose.peckT=.25;const sc=EQ('scarf')?2:1;
 if(o.kind==='torch'){const f=fwd();const ax=goose.pos.x+f.x*1.2,az=goose.pos.z+f.z*1.2;const fl=nearestFlammable(ax,az,2.6);if(fl)ignite(fl.x,fl.z,fl.y,fl.t,fl.kind,true);else if(!onRoad(ax,az)&&!onWalk(ax,az)&&!inPond(ax,az,1.1))ignite(ax,az,0,null,'grass',true);else toast('<em>Nope.</em>Pavement does not burn. Try grass, a hedge, a tree, a trash can, a car or a house.');sNoise(goose.pos,{len:.4,type:'lowpass',f:900,vol:.3});return;}
 if(o.kind==='chainsaw'){const t=nearestTree(2.2);if(t){if(!G.sawing){G.sawing={t,time:0,sc};sChainsaw(1.5/sc+.1);sawReact();}return;}const f=fwd();const w=nearWheel(goose.pos.x+f.x*.8,goose.pos.z+f.z*.8,1.2);if(w){sChainsaw(.4);popTire(w[0],w[1]);return;}sChainsaw(.6);sawReact();return;}
 if(o.kind==='megaphone'){doHonk(4);return;}
 if(o.kind==='wrench'){const h=HYD.find(h=>Math.hypot(h.x-goose.pos.x,h.z-goose.pos.z)<1.8);if(h){if(h.on<=0){h.on=22;sNoise(h,{len:1.2,type:'lowpass',f:1500,vol:.6});chaos(10,'Opened a fire hydrant',goose.pos);if(!G.hydPost){G.hydPost=1;post('Westhaven Water Dept.','We are investigating an open hydrant. Reports of "a goose with a wrench" are being taken seriously.');}}}else toast('<em>Clank.</em>Wrenches open fire hydrants. Look for a red one on a sidewalk.');return;}}
function sawReact(){if(G.t<(G.sawCD||0))return;G.sawCD=G.t+4;chaos(4,'Revved a chainsaw',goose.pos);for(const n of NPCS){if(n.active===false||n.role==='animal'||n.sit)continue;if(dist(n.pos,goose.pos)<18&&n.state!=='slip'){say(n,'chainsaw',true);if(n.id==='hank'&&!EQ('vest')&&goose.holding&&goose.holding.owner==='hank')startChase(n,'retrieve',goose.holding);else{n.state='flee';n.stateT=3;}}}}
function nearestTree(r){let b=null,bd=r;for(const t of TREES){if(t.state!=='up')continue;const d=Math.hypot(t.x-goose.pos.x,t.z-goose.pos.z);if(d<bd){bd=d;b=t;}}return b;}
function peck(){if(mgClick()||bizClick())return;standUp();if(fightPeck())return;{const bp=brawlPeck();if(bp===null){fightPeck();return;}}if(G.prison&&prisonPeck())return;if(!G.prison&&lifePeck())return;if(!G.prison&&peckWindow())return;if(goose.holding){if(goose.holding.tool)useTool();else useItem();return;}goose.peckT=.3;const f=fwd();sPeck(goose.pos);disrupt();
 {const bx=goose.pos.x+f.x*.5,bz=goose.pos.z+f.z*.5,by=goose.pos.y+1;for(const c of CAMS){if(!c.broken&&Math.hypot(c.x-bx,c.z-bz)<.95&&Math.abs(c.y-by)<.85){breakCam(c);return;}}
  if(Math.hypot(CHURCH.rope.x-bx,CHURCH.rope.z-bz)<.8){ringBell();return;}
  if(TRAIN.state!=='derailed'&&TRAIN.cars.some(c=>Math.hypot(c.g.position.x-bx,c.g.position.z-bz)<.45)){derail();return;}}
 {const w=nearWheel(goose.pos.x+f.x*.7,goose.pos.z+f.z*.7);if(w){popTire(w[0],w[1]);return;}}
 for(const n of NPCS){if(n.active===false)continue;const dx=n.pos.x-goose.pos.x,dz=n.pos.z-goose.pos.z,d=Math.hypot(dx,dz);if(d<1.5&&(dx*f.x+dz*f.z)/d>.4){say(n,'peck',true);n.annoy+=2.5;n.enc++;n.hop=.12;chaos(5,`Pecked ${n.name}`,goose.pos);
   if(n===GARY&&NAMES.hat.heldBy===GARY){const o=NAMES.hat;o.heldBy=null;o.rest=false;o.vel.set(rand(-1,1),2.5,rand(-1,1));chaos(5,"Knocked off Gary's hat",goose.pos);startChase(GARY,'fetch',o);}
   else if(n.carry)dropFrom(n);
   if(n.role==='animal'){}else if(n.annoy>n.tol&&!n.sit)startChase(n,'shoo');else if(n.state==='route'&&!n.sit){n.state='react';n.stateT=1.6;}return;}}
 if(dist(DOG.pos,goose.pos)<1.4){provokeDog();return;}
 for(const o of OBJS){if(o.gone||o.heldBy)continue;const dx=o.pos.x-goose.pos.x,dz=o.pos.z-goose.pos.z,d=Math.hypot(dx,dz);if(d<o.r+.8&&(dx*f.x+dz*f.z)>0){if(o.kind==='trashcan'||o.kind==='paintcan'||o.kind==='grill')tipCan(o);else{o.rest=false;o.vel.set(f.x*2.5,1.8,f.z*2.5);o.spin=rand(-4,4);if(o.product&&o.pos.y>.3)chaos(2,`Knocked ${o.name} off the shelf`,goose.pos);}return;}}}
function tipCan(o,dir){if(o.tipped)return;if(dist(o.pos,goose.pos)<3.5)qev('tip',{});o.tipped=true;o.tipAt=G.t;o.tipDir=dir===undefined?goose.h:dir;o.rest=true;o.vel.set(0,0,0);sCrash(o.pos);
 if(o.kind==='grill'){const fx=o.pos.x+Math.sin(o.tipDir)*.9,fz=o.pos.z+Math.cos(o.tipDir)*.9;puff(V(fx,.2,fz),6,0xff7a2a);ignite(fx,fz,0,null,'grass',true);return;}
 if(o.kind==='paintcan'){spill(o.pos.x+Math.sin(o.tipDir)*.5,o.pos.z+Math.cos(o.tipDir)*.5,o.paint,1);chaos(5,`Spilled ${o.name.toLowerCase()}`,o.pos);return;}
 chaos(6,'Knocked over a trash can',o.pos);
 for(let i=0;i<3;i++){const t=addObj('trash','Garbage',o.pos.x,.3,o.pos.z,'none',{});t.rest=false;t.vel.set(Math.sin(o.tipDir)*rand(1,3)+rand(-1,1),rand(1,2),Math.cos(o.tipDir)*rand(1,3)+rand(-1,1));t.spin=rand(-5,5);}
 for(const n of NPCS)if(n.active!==false&&dist(n.pos,o.pos)<12&&n.state==='route'){n.state='react';n.stateT=1.5;sayText(n,pick(['Oh, come on.','Who knocked over the— oh.','Really?']));}}
function throwHeld(){const o=goose.holding;if(!o)return;standUp();goose.holding=null;o.heldBy=null;o.rest=false;o.worn=false;o.tipped=false;const f=fwd();const k=(EQ('sweatband')?1.9:1)/(1+Math.max(0,o.mass-.4)*.35);
 const fris=o.kind==='frisbee';const sp=(fris?12:7.5)*k+Math.max(0,goose.speed)*.7;const t=billTip();o.pos.set(t.x+f.x*.2,Math.max(t.y-.1,.5),t.z+f.z*.2);
 o.vel.set(f.x*sp,(fris?2.2:3.4)*Math.min(1.2,k+.2)+(goose.air?1:0),f.z*sp);o.spin=fris?22:rand(-9,9);o.curve=fris?rand(-.35,.35):0;if(aimActive()&&AIM.sol&&AIM.sol.o===o){o.vel.set(AIM.sol.vx,AIM.sol.vy,AIM.sol.vz);o.curve=0;o.aimed=true;}o.thrown=true;o.thrownT=0;o.hitSet=new Set();o.dropT=G.t;
 goose.peckT=.25;goose.flapT=.25;sNoise(goose.pos,{len:.2,type:'bandpass',f:fris?1400:900,q:1,vol:.3});if(fris&&!G.frisTip){G.frisTip=1;toast('<em>Tip</em>Throw a frisbee or a ball near Biscuit and she might fetch it.');}}
function bonk(n,o){if(n.role==='kid'){sayText(n,pick(['Again! Again!','Hehe! Catch!']),true);return;}n.hop=.22;if(n.carry)dropFrom(n);n.annoy+=1.5;n.sayCD=0;say(n,'bonk',true);sTone(n.pos,320,160,.12,'triangle',.3);
 if(n.state==='route'&&!n.sit){n.state='react';n.stateT=2;}if(n.id==='dale')chadShame('bonk');chaos(5,`Beaned ${n.name} with ${o.name.replace(/^(.*?)'s /,'')}`,n.pos);P.beaned.add(n.id);if(P.beaned.size>=3)complete('airmail');}
function soakNPC(n,src){n.wetCD=8;n.sayCD=0;say(n,'soaked',true);if(n.carry)dropFrom(n);if(!n.sit&&n.state!=='slip'){n.state='flee';n.stateT=2;}P.soaked.add(n.id);chaos(4,`Soaked ${n.name}`,src);if(P.soaked.size>=3)complete('geyser');}
function ahead(r,dotMin=.5){const f=fwd();return NPCS.filter(n=>{if(n.active===false)return false;const dx=n.pos.x-goose.pos.x,dz=n.pos.z-goose.pos.z,d=Math.hypot(dx,dz);return d<r&&d>.01&&(dx*f.x+dz*f.z)/d>dotMin;});}
function useItem(){const o=goose.holding;const f=fwd();const ax=goose.pos.x+f.x*1.1,az=goose.pos.z+f.z*1.1;goose.peckT=.25;
 if(o.headOf){o.worn=!o.worn;toast(o.worn?`<em>Fashion.</em>You are wearing ${esc(o.name)}.`:`<em>Fine.</em>You took off ${esc(o.name)}.`);if(o.worn){const ow=NPCS.find(n=>n.id===o.owner);if(ow&&ow.active!==false&&dist(ow.pos,goose.pos)<15)sayText(ow,pick(['Is it WEARING my hat?!','That does NOT look better on you.','Oh, come ON.']),true);chaos(3,`Wore ${o.name}`,goose.pos);}return;}
 switch(o.kind){
 case 'wateringcan':{const t=billTip();for(let k=0;k<14;k++){const i=GEY.i=(GEY.i+1)%GEY.n;GEY.life[i]=.9;GEY.pos[i*3]=t.x;GEY.pos[i*3+1]=t.y;GEY.pos[i*3+2]=t.z;GEY.vel[i].set(f.x*rand(4,6)+rand(-.7,.7),rand(.5,2.5),f.z*rand(4,6)+rand(-.7,.7));}sNoise(goose.pos,{len:.5,type:'bandpass',f:1500,q:.6,vol:.3});for(const n of ahead(3.2))if(n.wetCD<=0)soakNPC(n,goose.pos);return;}
 case 'coffee':{if(o.empty)break;o.empty=true;o.name='Empty coffee cup';spill(ax,az,0x5a3a22,.5);sNoise(goose.pos,{len:.3,type:'lowpass',f:1200,vol:.3});for(const n of ahead(2)){n.sayCD=0;sayText(n,pick(['MY SHIRT!','Is that COFFEE?!','That was a LATTE!']),true);n.hop=.15;chaos(4,`Splashed ${n.name} with coffee`,n.pos);break;}return;}
 case 'paintcan':{if((o.pours||0)>=3)break;o.pours=(o.pours||0)+1;spill(ax,az,o.paint,.75);sNoise(goose.pos,{len:.35,type:'lowpass',f:900,vol:.3});chaos(3,`Poured ${o.name.toLowerCase()}`,goose.pos);for(const n of ahead(1.8)){say(n,'soaked',true);break;}return;}
 case 'roll':case 'bread':case 'baguette':{if(o.kind==='baguette'&&o.crumbs>=3)break;o.crumbs=(o.crumbs||0)+1;for(const b of BIRDS){b.landAt={x:ax+rand(-1.2,1.2),z:az+rand(-1.2,1.2)};if(b.state==='ground'){b.state='fly';b.t=1.2;b.vel.set(rand(-1,1),2.5,rand(-1,1));}}sTone(goose.pos,900,700,.05,'sine',.1);toast('<em>Crumbs.</em>The pigeons have noticed.');chaos(1,null);if(o.kind==='roll'){goose.holding=null;o.heldBy=null;o.gone=true;o.mesh.visible=false;}if(FRANK.active!==false&&dist(FRANK.pos,goose.pos)<15)sayText(FRANK,'Good. Feed them.',true);return;}
 case 'rubberduck':{sTone(goose.pos,1300,1900,.09,'square',.12);setTimeout(()=>sTone(goose.pos,1500,2100,.09,'square',.12),130);for(const n of ahead(6,-1))if(Math.random()<.5)sayText(n,pick(['Aww.','Did it just squeak a duck?','Adorable. Still a menace.']));if(DUNCAN.follow)sayText(DUNCAN,'*offended quack*',true);return;}
 case 'mic':{sTone(null,2800,3100,.3,'sine',.08);setTimeout(()=>doHonk(2),300);if(TODD.active!==false&&dist(TODD.pos,goose.pos)<25)sayText(TODD,pick(['Hey! Mic etiquette!','…okay, that was actually good.']),true);return;}
 case 'ball':{const sp=8*(EQ('sweatband')?1.6:1);goose.holding=null;o.heldBy=null;o.rest=false;o.pos.set(goose.pos.x+f.x*.5,.15,goose.pos.z+f.z*.5);o.vel.set(f.x*sp,2,f.z*sp);o.spin=12;o.thrown=true;o.thrownT=0;o.hitSet=new Set();sTone(goose.pos,180,90,.08,'triangle',.3);if(MIA.active!==false&&dist(MIA.pos,goose.pos)<15)sayText(MIA,'GOAL!',true);return;}
 }
 throwHeld();}
function itemLabel(o){if(o.headOf)return o.worn?'Take it off':'Wear it';switch(o.kind){case 'frisbee':return 'Throw the frisbee';case 'ball':return 'Kick it';case 'wateringcan':return 'Spray water';case 'coffee':return o.empty?'Throw the cup':'Splash coffee';case 'paintcan':return (o.pours||0)<3?'Pour paint':'Throw the can';case 'roll':return 'Scatter crumbs';case 'bread':case 'baguette':return 'Scatter crumbs';case 'rubberduck':return 'Squeak it';case 'mic':return 'Honk into the mic';}return 'Throw it';}
function dogFetch(o){const d=DOG;if(PRIYA.active===false||d.state!=='heel'||d.cd>0)return;if(!(o.kind==='frisbee'||o.kind==='ball'||EQ('dogtag')))return;if(dist(d.pos,o.pos)>36||inPond(o.pos.x,o.pos.z,1))return;d.state='fetch';d.fobj=o;sBark(d.pos);sayText(d,'*ZOOMIES*',true);if(Math.random()<.6)setTimeout(()=>say(PRIYA,'dog',true),700);}
function scare(b){if(b.state==='fly')return;b.state='fly';b.t=3;b.vel.set(rand(-3,3),rand(3,4.5),rand(-3,3));sNoise(b.pos,{len:.3,type:'bandpass',f:1500,q:1,vol:.25});}
function provokeDog(){if(DOG.follow)return;if(DOG.state==='chase'||DOG.state==='fetch'||DOG.state==='bring'||DOG.cd>0)return;if(EQ('bandana')||EQ('dogtag')){if(DOG.sayCD<=0)sayText(DOG,'*happy tail wags*',true);return;}DOG.state='chase';DOG.chaseT=0;DOG.caught=false;P.dogOn=true;sBark(DOG.pos);chaos(5,'Provoked Biscuit',goose.pos);say(PRIYA,'dog',true);PRIYA.state='chaseDog';PRIYA.stateT=14;}

/* ---------- NPC brain ---------- */
function toRoute(n){n.state=n.id==='dale'?'hunt':'route';if(n.id==='dale'&&!n.cmode)n.cmode='hunt';n.h.slipK=0;restoreCarry(n);n.target=null;n.chaseT=0;n.lostT=0;}
function dropFrom(n){const o=n.carry;if(!o)return;n.carry=null;o.heldBy=null;o.rest=false;o.vel.set(rand(-1.5,1.5),2.2,rand(-1.5,1.5));o.spin=rand(-5,5);if(o.kind==='coffee')setTimeout(()=>spill(o.pos.x,o.pos.z,0x5a3a22,.45),400);if(o.kind==='icecream')setTimeout(()=>spill(o.pos.x,o.pos.z,0xf7a1c4,.3),400);}
function hear(n,power,d){relHonk(n);if(n.role==='animal'||n.state==='hurt')return;
 if(power===4){n.hop=.2;if(n.carry)dropFrom(n);n.annoy+=1.5;if(n.state==='slip')return;say(n,'mega',true);if(!n.sit&&n.role!=='guard'&&n.state!=='hunt'){n.state='flee';n.stateT=2.5;}return;}
 if(n.carry&&power>=2&&d<5)dropFrom(n);
 if(!n.met){n.met=1;say(n,'first',true);}else say(n,n.enc>=3&&Math.random()<.5?'again':'honk');
 n.annoy+=power*(d<6?1:.45)*(1+G.level*.15)*(EQ('hawaiian')?.6:1);n.noticeCD=20;
 if(n.state==='slip')return;
 if(n.state==='chase'||n.state==='fetch'||n.state==='return'||n.state==='escort'||n.state==='chaseDog')return;
 if(n.role==='janitor'||n.state==='fix'||n.state==='follow')return;
 if(d<4&&power>=2)n.hop=.15;
 if(n.role==='teen'){startFilm(n);return;}
 if(n===TODD&&G.karaoke)return;
 if(n===TODD&&!G.karaoke&&n.state==='route'){n.state='follow';n.stateT=15;say(n,'recruit',true);return;}
 if(EQ('mullet')&&n.role!=='animal'){n.state='react';n.stateT=3;say(n,'mullet');return;}
 if(n.role==='guard'&&goose.inStore){n.state='escort';return;}
 if(n.annoy>n.tol&&!n.sit&&d<14){startChase(n,'shoo');say(n,'annoyed',true);}
 else if(n.state==='route'||n.state==='react'){n.state='react';n.stateT=2;}}
function startChase(n,mode,obj){if(n.active===false||n.state==='slip'||n.state==='hurt')return;if(relForgive(n,mode))return;relAdd(n,-3,true);if(n.role==='janitor'){sayText(n,pick(['Keep it.','Mm.','You earned it.']),true);return;}if(n.role==='priest'&&!(obj&&obj.kind==='wafers')){sayText(n,pick(['I forgive you.','Go in peace. Please go.','The feathered test continues.']),true);return;}if(n===GARY&&mode==='shoo')whitakerBet();if(mode!=='fetch'&&n.role!=='kid'&&n.state!=='chase'&&Math.random()<.45)setTimeout(()=>playFile('censor',n.pos,.7),550);if(mode==='shoo'&&EQ('tophat')&&Math.random()<.5&&n.role!=='animal'){sayText(n,pick(['Look at his little HAT!','Okay that is adorable. Hold on.','Is he… dressed up?']),true);n.state='react';n.stateT=2.5;return;}n.state='chase';n.cmode=mode;n.target=obj||null;n.chaseT=0;n.lostT=0;n.sitting=false;}
function startFilm(n,live){if(n.state==='film'||n.active===false)return;n.state='film';n.stateT=live?12:7;n.live=!!live;n.filmT=0;say(n,live?'live':'film',true);}
function alertNearby(p){for(const n of NPCS){if(n.active===false||n.role==='animal')continue;if(dist(n.pos,p)<15&&n.state==='route'&&!n.sit){n.state='flee';n.stateT=2;}}}
const tmpV=V();
function walk(n,tx,tz,spd,dt){const dx=tx-n.pos.x,dz=tz-n.pos.z,d=Math.hypot(dx,dz);if(d<.2){n.spd=0;return true;}
 const want=Math.atan2(dx,dz);n.rot+=clamp(angD(n.rot,want),-8*dt,8*dt);const s=Math.min(spd,d/dt);const nx=n.pos.x+Math.sin(n.rot)*s*dt,nz=n.pos.z+Math.cos(n.rot)*s*dt;
 if(!n.swims&&inPond(nx,nz,1.05)){if(inPond(tx,tz,1.12)){n.spd=0;n.atShore=true;return false;}
  const rx=(n.pos.x-POND.x)/POND.rx,rz=(n.pos.z-POND.z)/POND.rz;let ux=-rz*POND.rx,uz=rx*POND.rz;const ul=Math.hypot(ux,uz)||1;ux/=ul;uz/=ul;if(ux*dx+uz*dz<0){ux=-ux;uz=-uz;}
  const ox=n.pos.x+ux*s*dt,oz=n.pos.z+uz*s*dt;n.rot+=clamp(angD(n.rot,Math.atan2(ux,uz)),-8*dt,8*dt);if(inPond(ox,oz,1.02)){const k=1.06/Math.sqrt(rx*rx+rz*rz);n.pos.x=POND.x+rx*POND.rx*k;n.pos.z=POND.z+rz*POND.rz*k;}else{n.pos.x=ox;n.pos.z=oz;}n.spd=s;n.atShore=false;return false;}
 n.atShore=false;n.pos.x=nx;n.pos.z=nz;collide(n.pos,.28,0);n.spd=s;return d<.35;}
function face(n,tx,tz,dt){n.rot+=clamp(angD(n.rot,Math.atan2(tx-n.pos.x,tz-n.pos.z)),-6*dt,6*dt);}
function homeOf(n){const w=n.route[0];return w;}
function curBlock(n){const t=G.time;let b=n.sched[n.sched.length-1];for(const q of n.sched)if(t>=q[0])b=q;return b;}
function scheduleCheck(n,init){if(!n.sched||n.id==='dale')return;const b=curBlock(n);let key=b[1];if(key==='meet'&&G.meetOver===G.day)key=n.afterMeet||key;if(n.id==='barbara'&&key==='table'&&G.meetOver===G.day&&G.time<13.5)key='rounds';
 const bid=b[0]+key+(key==='meet'?G.day:'');if(n.blockId===bid)return;n.blockId=bid;n.blockKey=key;const r=n.routes[key];n.route=r;n.ri=0;n.waitT=0;
 const last=r[r.length-1];if(init&&last[4]==='in'){n.pos.set(last[0],0,last[1]);setInside(n,true);return;}
 if(n.insideHome&&key!=='home'){setInside(n,false);}}
function setInside(n,v){n.insideHome=v;n.active=!v;n.h.g.visible=!v;if(v){n.state='route';if(n.bub)n.bubbleT=0;}else{n.state='route';}}
function npcUpdate(n,dt){if(n.active===false)return;
 {const w0=n.route[n.ri];n.sit=n.state==='route'&&w0&&w0[4]==='sit'&&n.waitT>0;}
 n.sayCD-=dt;n.noticeCD-=dt;n.seeCD-=dt;n.fetchCD-=dt;n.annoy=Math.max(0,n.annoy-dt*.03);n.hop=Math.max(0,(n.hop||0)-dt*.6);
 if(n.state==='hurt'){n.stateT-=dt;n.mode='slip';n.spd=0;n.h.slipK=Math.min(1,(n.h.slipK||0)+dt*5);if(n.knock&&n.knockT>0){n.knockT-=dt;n.pos.addScaledVector(n.knock,dt);n.knock.multiplyScalar(Math.exp(-3*dt));collide(n.pos,.28,0);}
  if(n.stars){n.stars.visible=true;n.h.head.getWorldPosition(n.stars.position);n.stars.position.y+=.35;n.stars.rotation.y+=dt*4;}if(n.sayCD<=0&&Math.random()<dt*.2)sayText(n,pick(['Ow…','I see birds. Goose-shaped birds.','Is it Tuesday?','I need a minute.']));
  if(n.treated||n.stateT<=0){n.treated=false;n.h.slipK=0;if(n.stars)n.stars.visible=false;HURT.delete(n);if(!n.bandage){n.bandage=mesh(new THREE.TorusGeometry(.12,.025,6,16),M(0xf4f4f4),0,.06,0,n.h.head);n.bandage.rotation.x=Math.PI/2;}sayText(n,pick(["I'm fine. I'm FINE.","Walk it off. Walking it off.",'I am filing a claim against a goose.']),true);n.annoy+=3;toRoute(n);}return;}
 if(n.state==='slip'){n.stateT-=dt;n.mode='slip';n.spd=0;n.h.slipK=n.stateT>.6?Math.min(1,(2.4-n.stateT)*6):Math.max(0,n.stateT/.6);if(n.stateT<=0){toRoute(n);}return;}
 n.slipCD=(n.slipCD||0)-dt;n.wetCD=(n.wetCD||0)-dt;n.mistCD=(n.mistCD||0)-dt;
 if(n.slipCD<=0&&!n.sit&&(n.lastSpd||0)>.3)for(const o of SLIPPY){if(o===n.target)continue;if(Math.hypot(o.pos.x-n.pos.x,o.pos.z-n.pos.z)<.42){slip(n,o);return;}}
 if(n.mistCD<=0&&n.state==='route'&&G.level>=1&&n.role!=='animal'&&dist(n.pos,DUNCAN.pos)<6&&dist(n.pos,goose.pos)>9){n.mistCD=45;say(n,'mistake',true);}
 const gd=dist(n.pos,goose.pos);const vis=!goose.hidden;n.mode='walk';n.spd=0;
 if(gd<.6&&gd>.001&&!goose.air){const k=(.6-gd)/gd;goose.pos.x+=(goose.pos.x-n.pos.x)*k;goose.pos.z+=(goose.pos.z-n.pos.z)*k;}
 if(gd<(G.level>=2?7:3)&&vis&&n.noticeCD<=0&&(n.state==='route'||n.state==='react')&&n.role!=='animal'){n.noticeCD=G.level>=2?35:120;if(!n.met){n.met=1;if(G.level>=1||n.annoy>2)say(n,'first');}else if(G.level>=2&&(n.enc>=2||n.annoy>2)&&!EQ('mustache'))say(n,'again');}
 if(gd<12&&vis&&G.level>=4&&n.seeCD<=0&&n.role!=='animal'&&n.state==='route'){n.seeCD=30;sayText(n,pick(WARN),true);alertNearby(n.pos);if(!n.sit){n.state='flee';n.stateT=2.5;}}
 n.roofCD=(n.roofCD||0)-dt;if(G.level>=1&&goose.pos.y>2.6&&gd<22&&vis&&n.roofCD<=0&&n.state==='route'&&n.role!=='animal'&&Math.random()<dt*.5){n.roofCD=40;say(n,'roof');}
 switch(n.state){
 case 'route':{const w=n.route[n.ri];
  if(n.fetchCD<=0){n.fetchCD=1.5;let f=null;for(const o of OBJS){if(o.owner!==n.id||o.gone||o.heldBy)continue;if(!o.rest&&o.vel.lengthSq()>.05)continue;if(o.headOf||(o.handOf&&dist(o.pos,n.pos)<40&&!inPond(o.pos.x,o.pos.z,1))||(dist(o.pos,o.home)>1.2&&dist(o.pos,n.pos)<40&&!inPond(o.pos.x,o.pos.z,1))){f=o;break;}}if(f){startChase(n,'fetch',f);break;}}
  if(n.waitT>0){n.waitT-=dt;n.mode='idle';const fl=w[4];
   if(fl==='sit'){n.mode='sit';n.pos.x=lerp(n.pos.x,w[0],.25);n.pos.z=lerp(n.pos.z,w[1],.25);}else if(fl==='look'){n.mode='binoc';if(n===GARY)garyWatch(dt);}else if(fl==='sing'){n.mode=n.carry&&n.carry.kind==='mic'?'sing':'idle';n.pos.x=lerp(n.pos.x,w[0],.1);n.pos.z=lerp(n.pos.z,w[1],.1);}else if(fl==='selfie')n.mode='selfie';else if(fl==='watch')n.mode='watch';
   if(w[3]!==undefined)n.rot+=angD(n.rot,w[3])*.15;if(fl==='sit'&&gd<6&&vis)face(n,goose.pos.x,goose.pos.z,dt*.2);
   if(n.waitT<=0)n.ri=(n.ri+1)%n.route.length;break;}
  // blocked by goose?
  const fx=Math.sin(n.rot),fz=Math.cos(n.rot),dx=goose.pos.x-n.pos.x,dz=goose.pos.z-n.pos.z;
  n.ignB=Math.max(0,(n.ignB||0)-dt);if(gd<1.5&&vis&&n.ignB<=0&&(dx*fx+dz*fz)/Math.max(gd,.01)>.55){n.blockT+=dt;n.mode='idle';face(n,goose.pos.x,goose.pos.z,dt);if(n.blockT>.8&&n.blockT-dt<=.8){say(n,n.lines.block?'block':'annoyed',true);chaos(3,`Blocked ${n.name}'s path`,goose.pos);}n.annoy+=dt*.35*(EQ('hawaiian')?.6:1);if(n.annoy>n.tol){startChase(n,'shoo');}
   if(n.blockT>3){n.ignB=2.5;n.blockT=0;}break;}
  n.blockT=Math.max(0,n.blockT-dt);
  const arr=walk(n,w[0],w[1],n.speed,dt)||((w[4]==='sit'||w[4]==='sing')&&Math.hypot(n.pos.x-w[0],n.pos.z-w[1])<1.3);if(arr){if(w[4]==='in'){setInside(n,true);break;}n.waitT=w[2]||0;if(!n.waitT)n.ri=(n.ri+1)%n.route.length;}n.mode='walk';
  break;}
 case 'react':n.stateT-=dt;n.mode='idle';face(n,goose.pos.x,goose.pos.z,dt);if(n.stateT<=0)toRoute(n);break;
 case 'flee':{n.stateT-=dt;const a=Math.atan2(n.pos.x-goose.pos.x,n.pos.z-goose.pos.z);walk(n,n.pos.x+Math.sin(a)*3,n.pos.z+Math.cos(a)*3,n.run*.8,dt);n.mode='walk';if(n.stateT<=0)toRoute(n);break;}
 case 'chase':{n.chaseT+=dt;const o=n.target;
  if(n.cmode==='retrieve'&&(!o||o.heldBy!==goose)){if(o&&!o.gone&&!o.heldBy){n.cmode='fetch';}else{toRoute(n);break;}}
  if(n.cmode==='fetch'){if(!o||o.gone||o.heldBy===goose){if(o&&o.heldBy===goose){n.cmode='retrieve';}else{toRoute(n);break;}}
   else{const arrived=walk(n,o.pos.x,o.pos.z,o.headOf?n.speed*1.5:n.speed*1.2,dt);n.mode='walk';if(dist(n.pos,o.pos)<.8){if(o.headOf){o.heldBy=n;o.rest=false;toRoute(n);}else if(o.handOf){o.heldBy=n;n.carry=o;o.tipped=false;toRoute(n);}else{o.heldBy=n;n.carry=o;n.state='return';say(n,'caught');}}if(n.chaseT>40)toRoute(n);break;}}
  // goose chase (retrieve or shoo)
  if(!vis||goose.swim){n.lostT+=dt;n.mode='idle';face(n,goose.pos.x,goose.pos.z,dt);if(n.lostT>2.2){say(n,goose.swim?'giveup':'lost',true);n.annoy*=.6;toRoute(n);}break;}
  n.lostT=0;
  if(n.cmode==='shoo'){if(gd>1.7)walk(n,goose.pos.x,goose.pos.z,n.run,dt);else{n.mode='shoo';face(n,goose.pos.x,goose.pos.z,dt);const a=Math.atan2(goose.pos.x-n.pos.x,goose.pos.z-n.pos.z);goose.push.x+=Math.sin(a)*dt*5;goose.push.z+=Math.cos(a)*dt*5;if(n.sayCD<=0)sayText(n,pick(['SHOO! SHOO!','Go on! Get!','Get out of here!']));}
   if(n.mode!=='shoo')n.mode='walk';if(n.chaseT>7*(EQ('collar')?.5:1)){n.annoy*=.5;toRoute(n);}break;}
  // retrieve
  walk(n,goose.pos.x,goose.pos.z,n.run,dt);n.mode='walk';
  if(gd<1.1&&goose.holding===o&&n.chaseT>.9){goose.holding=null;o.heldBy=n;n.carry=o.headOf?null:o;say(n,'caught',true);puff(goose.pos,4);const a=Math.atan2(goose.pos.x-n.pos.x,goose.pos.z-n.pos.z);goose.push.set(Math.sin(a)*4,0,Math.cos(a)*4);if(o.headOf||o.handOf)toRoute(n);else n.state='return';break;}
  if(n.chaseT>(n.id==='doris'?9:16)*(EQ('collar')?.5:1)){say(n,'giveup',true);n.annoy*=.6;toRoute(n);}
  break;}
 case 'return':{const o=n.carry;if(!o||o.heldBy!==n){n.carry=null;toRoute(n);break;}if(o.handOf){toRoute(n);break;}n.mode='carry';if(walk(n,o.home.x,o.home.z,n.speed,dt)||dist(n.pos,o.home)<1.1){o.heldBy=null;n.carry=null;o.pos.copy(o.home);o.rotY=o.homeRot;o.rest=true;o.vel.set(0,0,0);o.tipped=false;toRoute(n);}if(n.mode!=='carry')n.mode='carry';break;}
 case 'film':{n.stateT-=dt;n.mode='film';n.filmT+=dt;if(gd>7)walk(n,goose.pos.x,goose.pos.z,n.speed*1.6,dt);else if(gd<4){const a=Math.atan2(n.pos.x-goose.pos.x,n.pos.z-goose.pos.z);walk(n,n.pos.x+Math.sin(a),n.pos.z+Math.cos(a),n.speed,dt);}n.mode='film';face(n,goose.pos.x,goose.pos.z,dt);if(n.sayCD<=0&&Math.random()<dt*.4)say(n,'film');
  if(gd>30||!vis){toRoute(n);break;}
  if(n.stateT<=0){G.videos++;const gain=Math.round(rand(300,750)*(1+G.level*.5)*(n.live?1.6:1)*(EQ('heartglasses')?2:1));G.followers+=gain;const titles=['my problematic little brand ambassador 🪿','suburban lifestyle update: there is a goose','POV: you live in Westhaven','goose did WHAT at the market','day in my life (the goose ruined it)','he is SO on brand'];post('@britt.curates',(n.live?`🔴 LIVE ended: “animal control vs. my brand ambassador” · `:`posted “${pick(titles)}” · `)+`+${gain.toLocaleString()} followers (${G.followers.toLocaleString()} total)`);chaos(5*(EQ('heartglasses')?2:1),'Went viral',null);n.live=false;if(G.followers>=10000)complete('viral');toRoute(n);}break;}
 case 'escort':{n.mode='walk';if(!goose.inStore){sayText(n,'And stay out.',true);toRoute(n);n.noticeCD=10;break;}
  const sp=G.level>=3?n.run:n.run*.75;if(gd>1.3)walk(n,goose.pos.x,goose.pos.z,sp,dt);else{n.mode='carry';face(n,goose.pos.x,goose.pos.z,dt);if(n.sayCD<=0)say(n,'escort');const dx=19-goose.pos.x,dz=33-goose.pos.z,d=Math.hypot(dx,dz);goose.push.x+=dx/d*dt*9;goose.push.z+=dz/d*dt*9;}break;}
 case 'chaseDog':{n.stateT-=dt;walk(n,DOG.pos.x,DOG.pos.z,n.run*.9,dt);n.mode='walk';if(n.sayCD<=0&&Math.random()<dt)say(n,'dog');if(DOG.state==='heel'||n.stateT<=0)toRoute(n);break;}
 case 'hunt':{dale(n,dt,gd);break;}
 case 'fix':{const c=n.target;if(!c||!c.broken){toRoute(n);break;}const tx=c.x+Math.sin(c.yaw)*.7,tz=c.z+Math.cos(c.yaw)*.7;if(Math.hypot(n.pos.x-tx,n.pos.z-tz)>.4&&!n.fixing){walk(n,tx,tz,n.speed*1.3,dt);n.mode='walk';break;}n.fixing=(n.fixing||0)+dt;n.mode='reach';face(n,c.x,c.z,dt);if(n.fixing>3.5){n.fixing=0;fixCam(c);sayText(n,pick(['Have you tried turning it off and on again? …It worked.','Restarting. Restarting. Restarted.','Okay. Firmware is… fine. Probably.']),true);toRoute(n);}break;}
 case 'follow':{n.stateT-=dt;if(gd>2.6)walk(n,goose.pos.x,goose.pos.z,n.speed*1.5,dt);else{n.mode='idle';face(n,goose.pos.x,goose.pos.z,dt);}if(n.mode!=='idle')n.mode='walk';if(n.sayCD<=0&&Math.random()<dt*.6)say(n,'recruit');if(n.stateT<=0||gd>25)toRoute(n);break;}
 }
 if(n.carry){const hd=n.h.arms[1].hand;hd.updateMatrixWorld(true);}
}
function dale(n,dt,gd){n.mode='walk';if(n.cmode==='catching'){n.mode='reach';return;}
 if(n.cmode==='confused'){n.mode='idle';n.confT-=dt;if(n.confT<=0)n.cmode='hunt';return;}
 if(n.cmode==='hunt'&&DUNCAN.follow&&!inPond(DUNCAN.pos.x,DUNCAN.pos.z,1)&&dist(n.pos,DUNCAN.pos)<gd*1.15){walk(n,DUNCAN.pos.x,DUNCAN.pos.z,G.level>=5?n.run*1.1:n.run,dt);if(n.sayCD<=0&&Math.random()<dt*.4)say(n,'chase');
  if(dist(n.pos,DUNCAN.pos)<1){n.cmode='confused';n.confT=8;sayText(n,'Got— …this is a duck.',true);sayText(DUNCAN,'*indignant QUACK*',true);playFile('quack',DUNCAN.pos,1,.9);DUNCAN.pos.x+=1.5;G.menace=Math.max(0,G.menace-10);complete('mistaken');chadShame('duck');post('Westhaven Animal Control','Detained a suspect matching the goose’s description. It was a duck. He has been released. — Chad');}return;}
 if(EQ('mustache')&&gd>12&&n.cmode==='hunt'){n.lostT+=dt;n.mode='idle';if(n.lostT>1&&n.sayCD<=0)say(n,'lost');return;}
 if(G.menace<45&&n.cmode==='hunt'){n.cmode='leave';say(n,'leave',true);}
 if(n.cmode==='leave'&&G.menace>=72){n.cmode='hunt';say(n,'spawn',true);}
 if(n.cmode==='leave'){n.leaveT=(n.leaveT||0)+dt;const driven=DRV.car===TRUCK;const tk=TRUCK.g.visible?[TRUCK.pos.x,TRUCK.pos.z]:(n.truck||[70,-28]);
  if(driven){walk(n,tk[0],tk[1],n.run,dt);if(n.sayCD<=0&&Math.random()<dt)sayText(n,pick(['GIVE ME BACK MY TRUCK!','That is a MUNICIPAL VEHICLE!','This is not in the flowchart!']),true);if(n.leaveT>40){n.active=false;n.h.g.visible=false;post('Westhaven Animal Control','Our truck has been stolen. By the goose. We are walking.');}return;}
  if(walk(n,tk[0]+1.6,tk[1],n.speed*1.4,dt)||dist(n.pos,{x:tk[0],z:tk[1]})<2.6){n.active=false;n.h.g.visible=false;unparkCar(TRUCK);TRUCK.g.visible=false;}return;}
 const sp=(G.level>=5?n.run*1.1:n.run)*(n.speedUp||1)*(EQ('aviators')?.8:1);
 if(goose.swim||goose.hidden){n.lostT+=dt;if(n.lostT>1.5&&G.camSeen&&G.t-G.camSeen.t<10&&G.t>(n.camAsk||0)){n.camAsk=G.t+15;sayText(n,'Kevin. Pull up the cameras.',true);const cs=G.camSeen;setTimeout(()=>toast(`<em>Kevin (radio)</em>Camera ${cs.id} has the goose. Sending coordinates.`,'bad'),1200);n.lastSeen=V(cs.x,0,cs.z);}if(n.lostT>8&&!n.shamed){n.shamed=1;chadShame('lost');}const t=n.lastSeen||goose.pos;walk(n,t.x,t.z,n.speed,dt);if(n.atShore||dist(n.pos,t)<.5)n.mode='idle';if(n.lostT>2&&n.sayCD<=0)say(n,'lost');return;}
 n.lostT=0;n.shamed=0;n.lastSeen=goose.pos.clone();walk(n,goose.pos.x,goose.pos.z,sp,dt);if(n.sayCD<=0&&Math.random()<dt*.3)say(n,'chase');
 if(gd<1.05&&!goose.air&&!DRV.car)caught(n);}
function caught(n){n.cmode='catching';say(n,'caught',true);n.mode='reach';sTone(null,700,300,.3,'sawtooth',.2);
 const f=$('fade');f.style.opacity=1;G.cut=1.2;
 setTimeout(()=>{if(G.level>=5&&!G.prison){n.cmode='leave';n.pos.set(NEST.x+6,0,NEST.z-5);f.style.opacity=0;enterPrison('animal');return;}if(goose.holding)dropHeld(true);goose.pos.set(NEST.x+1.2,0,NEST.z);goose.h=Math.PI/2;goose.speed=0;goose.push.set(0,0,0);cam.yaw=0;G.menace=40;if(P.legendArmed){P.legendArmed=false;toast('<em>Caught.</em>The legend will have to wait. Reach level 5 again.','bad');}
  n.cmode='leave';n.pos.set(NEST.x+6,0,NEST.z-5);post('Westhaven Animal Control','Goose relocated to the pond. Again.');f.style.opacity=0;},700);}
const TRUCK=(()=>{const c=makeCar('pickup',0xf4f4f4);c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});const t=signTex('ANIMAL CONTROL','#f4f4f4','#1a1a1a',1024,150,'900 96px Impact, Arial');for(const s of [-1,1]){const p=mesh(new THREE.PlaneGeometry(3,.42),new THREE.MeshStandardMaterial({map:t,roughness:.5}),s*(c.W/2+.01),.75,0,c.g,false);p.rotation.y=s*Math.PI/2;}box(.9,.1,.2,M(0xffb000,{emi:0xff8a00,emissiveIntensity:.8}),0,c.roofY+.08,.6,c.g,false);scene.add(c.g);c.g.visible=false;return Object.assign(c,{isTruck:true,pos:V(),hd:0,parked:true,v:0,name:'Animal Control truck',h:1.6,sayCD:0,bubbleT:0,lines:{},dir:{x:0,z:1}});})();
const TRUCKSPOTS=[[44.6,-18],[-44.6,18],[-44.6,-18]];
function spawnDale(){if(DALE.active)return;const sp=TRUCKSPOTS.slice().sort((a,b)=>Math.hypot(b[0]-goose.pos.x,b[1]-goose.pos.z)-Math.hypot(a[0]-goose.pos.x,a[1]-goose.pos.z))[0];DALE.leaveT=0;if(DRV.car!==TRUCK){unparkCar(TRUCK);TRUCK.pos.set(sp[0],0,sp[1]);TRUCK.hd=0;TRUCK.dir={x:0,z:1};TRUCK.g.position.copy(TRUCK.pos);TRUCK.g.rotation.y=0;TRUCK.g.visible=true;TRUCK.parked=true;TRUCK.v=0;parkCar(TRUCK);}DALE.truck=sp;DALE.active=true;DALE.h.g.visible=true;DALE.pos.set(sp[0]+(sp[0]>0?-1.6:1.6),0,sp[1]);DALE.speedUp=1+Math.min(.25,(G.chadShame||0)*.05);DALE.state='hunt';DALE.cmode='hunt';say(DALE,'spawn',true);toast('<em>Animal Control</em>is in Westhaven. Swim or hide to lose them.','bad');}

/* ---------- dog ---------- */
function dogUpdate(dt){const d=DOG;if(PRIYA.active===false&&d.state!=='chase'&&!d.follow){d.g.visible=false;d.leash.visible=false;d.pos.copy(PRIYA.pos);return;}d.g.visible=true;d.cd-=dt;d.barkCD-=dt;let tx,tz,sp;const gd=dist(d.pos,goose.pos);
 if(d.follow){const inNest=goose.sit&&Math.hypot(goose.pos.x-NEST.x,goose.pos.z-NEST.z)<2;if(inNest){tx=NEST.x-1.4;tz=NEST.z;}else{const ang=goose.h+Math.PI+1.2;tx=goose.pos.x+Math.sin(ang)*1.9;tz=goose.pos.z+Math.cos(ang)*1.9;}const dd=Math.hypot(tx-d.pos.x,tz-d.pos.z);if(dd>45)d.pos.set(tx,0,tz);sp=dd>4?5:dd<.6?0:2.6;if(dd<.6){tx=d.pos.x;tz=d.pos.z;}if(d.sayCD!==undefined)d.sayCD-=dt;}
 else if(d.state==='heel'){const p=PRIYA.pos;const a=PRIYA.rot;tx=p.x-Math.sin(a)*1.3+Math.cos(a)*.5;tz=p.z-Math.cos(a)*1.3-Math.sin(a)*.5;sp=Math.max(PRIYA.spd*1.4,dist(d.pos,{x:tx,z:tz})*2);
  if(gd<3.2&&!goose.hidden&&d.cd<=0&&Math.random()<dt*.35)provokeDog();}
 else if(d.state==='chase'){d.chaseT+=dt;P.dogT=d.chaseT;tx=goose.pos.x;tz=goose.pos.z;sp=5.1;if(d.barkCD<=0){d.barkCD=.55;sBark(d.pos);}
  const lost=goose.swim||goose.hidden;
  if(gd<.75&&!goose.air&&!lost&&!DRV.car){d.caught=true;puff(goose.pos,6);const a=Math.atan2(goose.pos.x-d.pos.x,goose.pos.z-d.pos.z);goose.push.set(Math.sin(a)*5,0,Math.cos(a)*5);toast('<em>Got you.</em>Biscuit caught you. She is very proud.','bad');sayText(d,'WOOF!',true);endDog(false);}
  else if(d.chaseT>=10||(lost&&d.chaseT>3)){endDog(true);}}
 else if(d.state==='fetch'){const o=d.fobj;if(!o||o.gone||o.heldBy){d.state='return';tx=PRIYA.pos.x;tz=PRIYA.pos.z;sp=3.5;}else{tx=o.pos.x;tz=o.pos.z;sp=5.2;if(dist(d.pos,o.pos)<.6){o.heldBy=d;o.rest=false;o.thrown=false;d.carryObj=o;d.state='bring';}}}
 else if(d.state==='bring'){const o=d.carryObj;tx=goose.pos.x;tz=goose.pos.z;sp=4.6;if(!o||o.heldBy!==d){d.state='return';}else if(gd<1.1){o.heldBy=null;o.rest=false;o.vel.set(0,1,0);o.pos.set(goose.pos.x+Math.sin(d.rot)*.6,.3,goose.pos.z+Math.cos(d.rot)*.6);d.carryObj=null;d.state='return';d.cd=4;P.fetches=(P.fetches||0)+1;sayText(d,'*drops it at your feet* *tail wags*',true);toast(`<em>Good girl.</em>Biscuit brought it back (${Math.min(3,P.fetches)}/3).`);if(P.fetches>=3)complete('fetch');}}
 else{tx=PRIYA.pos.x;tz=PRIYA.pos.z;sp=3.5;if(dist(d.pos,PRIYA.pos)<1.8)d.state='heel';}
 if(Math.hypot(tx-d.pos.x,tz-d.pos.z)>.15){walk(d,tx,tz,sp,dt);d.ph+=dt*d.spd*9;}else d.spd=0;
 d.pos.y=groundY(d.pos.x,d.pos.z)>0?.1:0;d.g.position.copy(d.pos);d.g.rotation.y=d.rot;d.legs.forEach((l,i)=>l.rotation.x=Math.sin(d.ph+(i%2?Math.PI:0)+(i>1?Math.PI/2:0))*.7*clamp(d.spd/2,0,1));d.tail.rotation.z=Math.sin(G.t*14)*.5;
 const lp=d.leash.geometry.attributes.position;if(d.state==='heel'){PRIYA.h.arms[0].hand.updateMatrixWorld(true);const hp=V().setFromMatrixPosition(PRIYA.h.arms[0].hand.matrixWorld);lp.setXYZ(0,hp.x,hp.y,hp.z);lp.setXYZ(1,d.pos.x+Math.sin(d.rot)*.22,.42,d.pos.z+Math.cos(d.rot)*.22);d.leash.visible=true;}else d.leash.visible=false;lp.needsUpdate=true;d.leash.geometry.computeBoundingSphere();}
function endDog(ok){const d=DOG;d.state='return';d.cd=12;P.dogOn=false;if(ok){toast('<em>Escaped.</em>Biscuit has lost interest.');complete('dog');}}

/* ---------- objects update ---------- */
function restoreCarry(n){if(n.carry)return;const o=OBJS.find(o=>o.handOf&&o.owner===n.id&&o.heldBy===n);if(o)n.carry=o;}
let SLIPPY=[];
function slip(n,o){if(n.state==='slip'||n.sit)return;n.state='slip';n.stateT=2.4;n.slipCD=6;n.sayCD=0;say(n,'slip',true);if(n.carry)dropFrom(n);
 if(o){o.rest=false;o.vel.set(Math.sin(n.rot)*3,.6,Math.cos(n.rot)*3);o.spin=9;}
 sNoise(n.pos,{len:.25,type:'bandpass',f:2000,q:1,vol:.3});setTimeout(()=>sTone(n.pos,180,80,.25,'triangle',.35),350);
 chaos(8,`${n.name} slipped`+(o?' on a banana':' over Sheldon'),n.pos);P.slipped.add(n.id);if(P.slipped.size>=3)complete('slip');if(P.slipped.size===2&&!G.slipPost){G.slipPost=1;post('Westhaven Neighbors (Admin)','Why are there banana peels everywhere. Who is doing this.');}}
const _w=V();
function objUpdate(o,dt){if(o.gone){if(o.respawn&&G.t>o.respawn){o.gone=false;o.mesh.visible=true;o.pos.copy(o.home);o.rest=true;o.vel.set(0,0,0);o.respawn=0;if(o.owner==='ed'&&dist(ED.pos,goose.pos)<25)say(ED,'back',true);}return;}
 const m=o.mesh;m.visible=!(o.heldBy&&o.heldBy.active===false&&!o.heldBy.isFriend&&o.heldBy!==goose);
 if(o.heldBy===goose&&o.worn){const hA=GLB.ok?GLB.headA:GZ.head;hA.updateMatrixWorld(true);_w.set(0,.07,0).applyMatrix4(hA.matrixWorld);o.pos.copy(_w);m.position.copy(_w);m.rotation.set(GZ.hpitch,goose.h+GZ.hyaw,0,'YXZ');m.scale.setScalar(.62);return;}
 m.scale.setScalar(1);
 if(o.heldBy===goose){const t=billTip();o.pos.set(t.x,t.y-o.h*.45,t.z);m.position.copy(o.pos);m.rotation.set(0,goose.h+(o.kind==='baguette'||o.kind==='paper'?Math.PI/2:0),0);return;}
 if(o.heldBy&&(o.heldBy.isFriend||o.heldBy===DOG)){const f=o.heldBy;o.pos.set(f.pos.x+Math.sin(f.rot)*(f===DOG?.5:.38),f===DOG?.32:.2,f.pos.z+Math.cos(f.rot)*(f===DOG?.5:.38));m.position.copy(o.pos);m.rotation.set(0,f.rot,0);return;}
 if(o.heldBy){const n=o.heldBy;if(o.headOf&&n.carry!==o){n.h.head.updateMatrixWorld(true);_w.set(0,n.h.hatY||.09,-.01).applyMatrix4(n.h.head.matrixWorld);m.position.copy(_w);m.rotation.set(n.h.head.rotation.x,n.rot,0);o.pos.copy(_w);}else{n.h.arms[1].hand.updateMatrixWorld(true);_w.setFromMatrixPosition(n.h.arms[1].hand.matrixWorld);o.pos.set(_w.x,_w.y-o.h*.5,_w.z);m.position.copy(o.pos);m.rotation.set(0,n.rot,0);}return;}
 const gd=dist(o.pos,goose.pos);
 if(o.tipped){o.tip=Math.min(1,o.tip+dt*4);m.rotation.set(Math.cos(o.tipDir)*o.tip*Math.PI/2,0,-Math.sin(o.tipDir)*o.tip*Math.PI/2);m.position.set(o.pos.x,o.pos.y+o.tip*.3,o.pos.z);if(G.t-o.tipAt>90&&gd>25){o.tipped=false;o.tip=0;}return;}
 // bump from goose
 if(gd<o.r+.35&&Math.abs(goose.speed)>(o.pos.y>.3?3.5:.6)&&!goose.air){const f=fwd();if(o.kind==='trashcan'||o.kind==='paintcan'||o.kind==='grill'){if(goose.speed>4)tipCan(o);}else{o.rest=false;{const k=EQ('overalls')?2:1;o.vel.set(f.x*Math.abs(goose.speed)*1.3*k,(1.2+Math.abs(goose.speed)*.25)*k,f.z*Math.abs(goose.speed)*1.3*k);}o.spin=rand(-5,5);if(o.product&&o.pos.y>.3&&!o.knocked){o.knocked=1;chaos(2,`Knocked ${o.name} off the shelf`,goose.pos);}}}
 if(o.rest){m.position.copy(o.pos);m.rotation.set(0,o.rotY,0);return;}
 if(o.thrown){o.thrownT+=dt;const sp=o.vel.length();
  if(o.kind==='frisbee'&&o.pos.y>.08){o.vel.y-=(o.vel.y>0?10:3.2)*dt;o.vel.y=Math.max(o.vel.y,-1.6);o.vel.x*=Math.exp(-.25*dt);o.vel.z*=Math.exp(-.25*dt);const cv=o.curve||0;const vx=o.vel.x,vz=o.vel.z;o.vel.x=vx*Math.cos(cv*dt)-vz*Math.sin(cv*dt);o.vel.z=vx*Math.sin(cv*dt)+vz*Math.cos(cv*dt);o.vel.y+=18*dt;}
  if(sp>2.5){for(const n of NPCS){if(n.active===false||o.hitSet.has(n.id))continue;const h0=n.h2||1.85;if(Math.hypot(n.pos.x-o.pos.x,n.pos.z-o.pos.z)<.55&&o.pos.y>.2&&o.pos.y<h0+.1){o.hitSet.add(n.id);bonk(n,o);if((o.mass||0)>=1.2&&sp>5)blastNPC(n,o.pos.x-o.vel.x*.2,o.pos.z-o.vel.z*.2,sp*.8,`Flattened ${n.name} with ${o.name.replace(/^(.*?)'s /,'')}`);o.vel.multiplyScalar(-.3);o.vel.y=Math.abs(o.vel.y)+1;break;}}
   if(sp>4)for(const c of ALLCARS()){if(o.hitSet.has(c))continue;if(Math.hypot(c.pos.x-o.pos.x,c.pos.z-o.pos.z)<1.3&&o.pos.y<c.roofY+.3){o.hitSet.add(c);if(c.parked)carAlarm(c);else if(c.hornCD<=0){c.hornCD=2;sHorn(c.pos);say(c,'block');}sTone(c.pos,600,300,.08,'square',.2);o.vel.multiplyScalar(-.25);break;}}}}
 o.vel.y-=18*dt;o.pos.addScaledVector(o.vel,dt);const gy=inPond(o.pos.x,o.pos.z,.95)?-.05:surfaceY(o.pos.x,o.pos.z,o.pos.y);
 if(o.pos.y<=gy){o.pos.y=gy;if(o.vel.y<-2.5){o.vel.y*=-(o.kind==='ball'?.6:.25);}else o.vel.y=0;const fr=Math.exp(-(o.kind==='ball'?1.2:7)*dt);o.vel.x*=fr;o.vel.z*=fr;o.spin*=fr;
  if(inPond(o.pos.x,o.pos.z,.95)){o.vel.x+=Math.sin(G.t+o.pos.z)*.1*dt;}
  if(o.vel.lengthSq()<.004&&o.vel.y===0){o.rest=true;if(o.thrown){o.thrown=false;dogFetch(o);}}}
 collide(o.pos,o.r,o.pos.y);o.rotY+=o.spin*dt;m.position.copy(o.pos);m.rotation.set(0,o.rotY,0);}

/* ---------- town systems: schedules, meeting, karaoke, cameras, bell, train, gossip ---------- */
function chadShame(why){G.chadShame=(G.chadShame||0)+1;const k=G.chadShame;if(k===2)post('Chad Reynolds','Seventeen years. Never lost one. Reviewing the flowchart tonight.');if(k===4)post('Chad Reynolds','Attended a third seminar. I am ready this time.');if(k===6)post('Chad Reynolds','It is personal now.');}
function garyWatch(dt){G.gwT=(G.gwT||0)-dt;if(G.gwT>0)return;G.gwT=.4;const d=dist(GARY.pos,goose.pos);if(d>26||goose.hidden||(G.level<2&&d>8))return;const rel=Math.abs(angD(GARY.rot,Math.atan2(goose.pos.x-GARY.pos.x,goose.pos.z-GARY.pos.z)));if(rel<.75)garyLog(false);}
function garyLog(chaosSeen){if(G.t<(G.garyCD||0)||GARY.active===false)return;G.garyCD=G.t+35;G.garyLogs=(G.garyLogs||0)+1;const n=G.garyLogs;sayText(GARY,`Sighting #${n}. Logged.`,true);toast(`<em>Gary</em>Logged goose sighting #${n} in his spreadsheet.`,'bad');G.menace=clamp(G.menace+2,0,MAXM);
 if(goose.holding&&goose.holding.kind==='burrito')P.burritoSeen=true;
 if(n===3&&!G.lindaKnows){G.lindaKnows=true;setTimeout(()=>{sayText(GARY,"Linda? Gary. It's back.",true);post('Gary Pritchard','Goose sighting #3 logged. Spreadsheet updated. Linda has been notified.');},1500);}}
function whitakerBet(){if(DORIS.active===false||EARL.active===false||G.t<(G.betCD||0))return;if(dist(EARL.pos,GARY.pos)>45)return;G.betCD=G.t+40;sayText(EARL,'There he goes. Pay up, Marlene. Under four minutes.',true);setTimeout(()=>sayText(DORIS,"I said under FIVE, Earl.",true),1800);}
const BICKER=[["Earl, you said that last week.",'I say it every week, Marlene.'],['Five dollars says Gary blows up before lunch.','Make it ten.'],['That goose has lovely posture.','That goose has a record, Marlene.'],['The train went almost all the way around yesterday.','ALMOST, Earl.']];
function townUpdate(dt){
 // day counter
 if(G.lastTime!==undefined&&G.time<G.lastTime)G.day++;G.lastTime=G.time;
 // meeting
 G.meeting=G.time>=12&&G.time<13.5&&G.meetOver!==G.day&&BARBARA.active!==false&&BARBARA.blockKey==='table'&&dist(BARBARA.pos,{x:-4,z:-12.9})<2;
 if(G.meeting&&!G.meetAnn){G.meetAnn=G.day;toast('<em>HOA</em>The noon meeting is starting by the HOA table in the park.');}if(!G.meeting&&G.meetAnn&&G.time>13.5)G.meetAnn=0;
 // karaoke
 const wasK=G.karaoke;G.karaoke=TODD.active!==false&&TODD.blockKey==='set'&&TODD.state!=='chase'&&TODD.state!=='slip'&&dist(TODD.pos,STAGE)<1.6&&!!(TODD.carry&&TODD.carry.kind==='mic');
 if(G.karaoke&&!wasK){toast('<em>Murphy’s Tavern</em>T-Bone is on stage. Karaoke is live.');P.duet=0;}
 if(G.karaoke){G.singT=(G.singT||0)-dt;if(G.singT<=0){G.singT=rand(3.5,5);sayText(TODD,pick(SING),true);}G.beatT=(G.beatT||0)-dt;if(G.beatT<=0&&AC&&dist(goose.pos,STAGE)<45){G.beatT=.5;G.beat=((G.beat||0)+1)%16;const ch=[[110,138.6,164.8],[98,123.5,146.8],[130.8,164.8,196],[116.5,146.8,174.6]][Math.floor(G.beat/4)];const sp=V(STAGE.x,0,STAGE.z);if(G.beat%4===0)ch.forEach(f=>sTone(sp,f,f*.99,.42,'sawtooth',.05));sTone(sp,70,40,.15,'sine',.25);if(G.beat%2)sNoise(sp,{len:.08,type:'highpass',f:6000,vol:.08,a:.002});}
  for(const n of NPCS)if(n.mode==='watch'&&Math.random()<dt*.15)n.h.cheerT=1;}
 // Whitaker bickering
 if(DORIS.sit&&EARL.sit&&dist(goose.pos,DORIS.pos)<18&&G.t>(G.bickCD||0)){G.bickCD=G.t+rand(35,55);const b=pick(BICKER);sayText(DORIS,b[0],true);setTimeout(()=>sayText(EARL,b[1],true),2000);}
 // Linda calls Chad
 if(G.lindaKnows&&G.level>=3&&!G.chadCalled&&BARBARA.active!==false){G.chadCalled=true;sayText(BARBARA,'Animal Control? Linda McGillicuddy. HOA. It’s about the goose.',true);post('Linda McGillicuddy (HOA)','I have formally contacted Animal Control. Per bylaw 4.2.');}
 // Britt livestreams Chad
 if(DALE.active&&DALE.cmode==='hunt'&&TYLER.active!==false&&TYLER.state==='route'&&dist(TYLER.pos,goose.pos)<60)startFilm(TYLER,true);
 // Gary sees the burrito
 if(goose.holding&&goose.holding.kind==='burrito'&&GARY.active!==false&&!goose.hidden&&dist(GARY.pos,goose.pos)<18){const rel=Math.abs(angD(GARY.rot,Math.atan2(goose.pos.x-GARY.pos.x,goose.pos.z-GARY.pos.z)));if(rel<1&&!P.burritoSeen){P.burritoSeen=true;sayText(GARY,'MY BURRITO. IT IS 2019 ALL OVER AGAIN.',true);startChase(GARY,'retrieve',goose.holding);}}
 // Kevin fixes cameras
 if(BIXBY.state!=='fix'&&['work','rounds','commute'].includes(BIXBY.blockKey)&&G.t>(G.fixCD||0)){const c=CAMS.find(c=>c.broken&&G.t-c.brokeAt>6);if(c){G.fixCD=G.t+5;if(BIXBY.insideHome){setInside(BIXBY,false);BIXBY.pos.set(45.6,0,0);}BIXBY.state='fix';BIXBY.target=c;BIXBY.fixing=0;}}
 camsUpdate(dt);trainUpdate(dt);if(BELL)BELL.rotation.z=Math.sin(G.t*6)*Math.max(0,(G.bellSwing||0));G.bellSwing=Math.max(0,(G.bellSwing||0)-dt*.25);}
function disrupt(){if(!G.meeting||dist(goose.pos,{x:-4,z:-10.8})>8||G.t<(G.disCD||0))return;G.disCD=G.t+.8;P.disrupt++;sayText(BARBARA,pick(['ORDER! ORDER!','You are OUT of order!','This is a CLOSED session!']),true);sTone(V(-4,0,-12),300,200,.12,'square',.25);chaos(4,'Disrupted the HOA meeting',goose.pos);if(P.disrupt>=3)adjourn();}
function adjourn(){if(G.meetOver===G.day)return;G.meetOver=G.day;G.meeting=false;sayText(BARBARA,'This meeting is ADJOURNED.',true);complete('order');post('Linda McGillicuddy (HOA)','Today’s meeting was adjourned early due to a goose. Minutes to follow. They will be long.');
 for(const n of [GARY,DORIS,EARL,TODD,PATRICK,BARBARA]){n.blockId=null;if(n.active!==false&&n.state!=='slip'){n.state='flee';n.stateT=2;}}}
function duetHonk(){if(!G.karaoke||Math.hypot(goose.pos.x-STAGE.x,goose.pos.z-STAGE.z)>2.2||goose.pos.y<.15||G.t<(G.duCD||0))return;G.duCD=G.t+.7;P.duet++;say(TODD,'duet',true);for(const n of NPCS)if(n.mode==='watch'||n.mode==='selfie'&&dist(n.pos,STAGE)<8){n.h.cheerT=1.5;if(Math.random()<.5)sayText(n,pick(['WOOOO!','THE GOOSE!','ENCORE!']));}chaos(4,'Sang backup for T-Bone',goose.pos);if(P.duet>=3){complete('duet');if(!G.duoPost){G.duoPost=1;post('T-Bone Henderson','Westhaven, meet my new duo partner. GOOSE & T-BONE. Tuesdays. Murphy’s.');}}}
function ringBell(){if(G.t<(G.bellCD||0))return;G.bellCD=G.t+1;G.bellSwing=.35;P.bells++;const p=V(-46.5,0,0);if(!playFile('bell',p,1)){for(const [f,v] of [[196,.35],[392,.2],[587,.12],[784,.06]])sTone(null,f,f*.995,3.2,'sine',v);}chaos(5,'Rang the church bell',p);
 for(const n of NPCS){if(n.active===false||n.role==='animal'||n.state==='slip')continue;if(n===PATRICK)say(n,'bell',true);else if(Math.random()<.35)say(n,'bell');}if(P.bells>=3)complete('bell');if(P.bells===3)post('Father Patrick','To whoever keeps ringing the bell: it is not Sunday. I know who you are. I forgive you.');}
const CAMS=CAMDATA.map(([id,x,y,z,yaw])=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;scene.add(g);box(.05,.05,.18,M(0x8a9096),0,.06,-.1,g);const body=new THREE.Group();g.add(body);box(.12,.1,.22,M(0xeeeeee,{roughness:.4}),0,0,0,body);cyl(.035,.035,.04,M(0x111111,{roughness:.1}),0,0,.12,body,10).rotation.x=Math.PI/2;const led=sph(.012,new THREE.MeshStandardMaterial({color:col(0xff2020),emissive:col(0xff2020),emissiveIntensity:2}),.04,.035,.11,body,6,4);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return {id,x,y,z,yaw,g,body,led,broken:false,brokeAt:0};});
function breakCam(c){c.broken=true;c.brokeAt=G.t;c.body.rotation.x=.9;c.led.visible=false;puff(V(c.x,c.y-.6,c.z),5,0xffd23f);sNoise(V(c.x,0,c.z),{len:.25,type:'highpass',f:5000,vol:.4,a:.002});sTone(V(c.x,0,c.z),1200,300,.2,'square',.12);chaos(6,`Broke security camera ${c.id}`,goose.pos);P.cams.add(c.id);if(P.cams.size>=4)complete('grid');if(P.cams.size===2)post('Kevin Bixby (IT)',`Camera ${c.id} is down again. Unclear if hacked or "goose." Investigating. Restarting.`);}
function fixCam(c){c.broken=false;c.body.rotation.x=0;c.led.visible=true;}
function camsUpdate(dt){G.camT=(G.camT||0)-dt;if(G.camT>0)return;G.camT=.3;if(goose.hidden||EQ('lanyard'))return;for(const c of CAMS){if(c.broken)continue;const dx=goose.pos.x-c.x,dz=goose.pos.z-c.z,d=Math.hypot(dx,dz);if(d>15)continue;if(Math.abs(angD(c.yaw,Math.atan2(dx,dz)))>.6)continue;
  G.camSeen={x:goose.pos.x,z:goose.pos.z,t:G.t,id:c.id};c.led.material.emissiveIntensity=4;if(goose.holding&&goose.holding.kind==='burrito'&&!P.burritoSeen){P.burritoSeen=true;toast(`<em>CAM ${c.id}</em>Caught you on camera with the burrito.`,'bad');}
  if(G.level>=2&&G.t>(G.camLogCD||0)){G.camLogCD=G.t+40;G.camLogs=(G.camLogs||0)+1;toast(`<em>CAM ${c.id}</em>Kevin's goose database: sighting #${G.camLogs}`);G.menace=clamp(G.menace+1,0,MAXM);if(c.id<=3&&G.camLogs===1)setTimeout(()=>toast('<em>Fun fact</em>Two of Gary’s fourteen cameras point at his own garage.'),2500);}break;}}
function trainPos(th,k){const a=th-k*.42;return {x:TRAIN.cx+Math.cos(a)*TRAIN.rx,z:TRAIN.cz+Math.sin(a)*TRAIN.rz,r:Math.atan2(-Math.sin(a)*TRAIN.rx,Math.cos(a)*TRAIN.rz)};}
function derail(){if(TRAIN.state==='derailed')return;TRAIN.state='derailed';TRAIN.t=0;for(const c of TRAIN.cars){c.tilt=rand(.9,1.5)*(Math.random()<.5?-1:1);c.off=rand(.15,.45);}sCrash(V(TRAIN.cx,0,TRAIN.cz));chaos(8,"Derailed Earl's train",goose.pos);complete('rails');if(EARL.active!==false){say(EARL,'rails',true);setTimeout(()=>{if(DORIS.active!==false)sayText(DORIS,'Language, Earl.',true);},1800);}}
function trainUpdate(dt){const T=TRAIN;T.t+=dt;
 if(T.state==='run'){T.th+=dt*.6;if(T.th-T.lap0>T.stallAt){T.state='stall';T.t=0;if(EARL.sit)sayText(EARL,pick(['Come on… come ON.','So close. SO close.','Fifteen years, Marlene.']),true);}
  for(const c of TRAIN.cars){if(Math.hypot(c.g.position.x-goose.pos.x,c.g.position.z-goose.pos.z)<.38&&goose.pos.y<.3){derail();break;}}
  if(G.t>(T.chug||0)&&dist(goose.pos,{x:T.cx,z:T.cz})<14){T.chug=G.t+.35;sTone(V(T.cx,0,T.cz),180,120,.06,'square',.04);}}
 else if(T.state==='stall'){for(const c of TRAIN.cars){if(Math.hypot(c.g.position.x-goose.pos.x,c.g.position.z-goose.pos.z)<.38&&goose.pos.y<.3){derail();break;}}if(T.state==='stall'&&T.t>4){T.state='run';T.th=T.lap0;T.stallAt=rand(5.2,6.05);if(EARL.sit)sayText(EARL,'Okay. From the top.',true);}}
 else if(T.state==='derailed'){if(T.t>12){T.state='run';T.th=T.lap0;for(const c of T.cars){c.tilt=0;c.off=0;}if(EARL.active!==false)sayText(EARL,'Rebuilt. Again.',true);}}
 T.cars.forEach((c,i)=>{const p=trainPos(T.th,i);const ox=Math.cos(p.r)*c.off,oz=-Math.sin(p.r)*c.off;c.g.position.set(p.x+ox,.02,p.z+oz);c.g.rotation.set(0,p.r,c.tilt,'YXZ');});}
/* ---------- trees falling ---------- */
function fellTree(t,a){qev('chop',{});t.state='falling';t.fa=a;t.t=0;t.c.h=-1;{const i=PLAT.findIndex(p=>p.tree===t.c);if(i>=0)PLAT.splice(i,1);}t.stump.visible=true;sTimber(V(t.x,0,t.z));
 for(const n of NPCS){if(n.active===false||n.sit)continue;if(dist(n.pos,t)<9){say(n,'tree',true);n.state='flee';n.stateT=2.5;}}}
function treesUpdate(dt){for(const t of TREES){if(t.state!=='falling')continue;t.t+=dt;const ang=Math.min(Math.PI/2,t.t*t.t*2.4);const dx=Math.sin(t.fa),dz=Math.cos(t.fa);
  t.g.quaternion.setFromAxisAngle(V(dz,0,-dx).normalize(),ang);
  if(ang>=Math.PI/2){t.state='down';const L=5.6*t.s;puff(V(t.x+dx*L*.7,0,t.z+dz*L*.7),8,0x4c7a33);chaos(15,'TIMBER!',V(t.x,0,t.z));P.trees++;if(P.trees>=3)complete('timber');if(P.trees===1)post('Westhaven Neighbors (Admin)','Did anyone else just hear a chainsaw in the park');
   for(let k=1;k<=4;k++){const px=t.x+dx*k*1.2*t.s,pz=t.z+dz*k*1.2*t.s;t.cols.push(addCol(px-.3,px+.3,pz-.3,pz+.3,.8));if(onRoad(px,pz))t.onRoad=true;}
   if(t.onRoad)t.clearAt=G.t+60;
   for(const c of ALLCARS()){for(let k=1;k<=5;k++){const px=t.x+dx*k*1.1*t.s,pz=t.z+dz*k*1.1*t.s;if(Math.hypot(c.pos.x-px,c.pos.z-pz)<1.7){dentCar(c);break;}}}}}
 for(const t of TREES)if(t.state==='down'&&t.onRoad&&G.t>t.clearAt&&dist(goose.pos,t)>15){t.state='gone';t.g.visible=false;t.cols.forEach(c=>c.h=-1);post('Westhaven Public Works','Cleared a fallen tree from the loop road. A goose was seen nearby holding a chainsaw.');}}
function dentCar(c){if(c.dented)return;playFile('crash',c.pos,1);c.dented=true;c.g.scale.y=.86;carAlarm(c,true);chaos(12,'Dropped a tree on a car',c.pos);complete('alarm');}
function carAlarm(c,force){if(c.alarmT>0)return;c.alarmT=6;sAlarm(c.pos);if(!force)chaos(6,'Set off a car alarm',c.pos);complete('alarm');const n=NPCS.filter(n=>n.active!==false&&n.role!=='animal').sort((a,b)=>dist(a.pos,c.pos)-dist(b.pos,c.pos))[0];if(n&&dist(n.pos,c.pos)<25)say(n,'alarm',true);}
/* ---------- hydrants ---------- */
const GEY={n:260,i:0,vel:[],life:[]};
{const g=new THREE.BufferGeometry();GEY.pos=new Float32Array(GEY.n*3).fill(-50);g.setAttribute('position',new THREE.BufferAttribute(GEY.pos,3));GEY.pts=new THREE.Points(g,new THREE.PointsMaterial({color:0xd6eef7,size:.18,transparent:true,opacity:.75,depthWrite:false}));GEY.pts.frustumCulled=false;scene.add(GEY.pts);for(let i=0;i<GEY.n;i++){GEY.vel.push(V());GEY.life.push(0);}}
function hydUpdate(dt){for(const h of HYD){if(h.on<=0)continue;h.on-=dt;h.sndT-=dt;if(h.sndT<=0){h.sndT=.6;sNoise(h,{len:.7,type:'bandpass',f:900,q:.5,vol:.35});}
  for(let k=0;k<5;k++){const i=GEY.i=(GEY.i+1)%GEY.n;GEY.life[i]=1.8;GEY.pos[i*3]=h.x;GEY.pos[i*3+1]=.75;GEY.pos[i*3+2]=h.z;GEY.vel[i].set(rand(-1,1),rand(7,9.5),rand(-1,1));}
  for(const n of NPCS){if(n.active===false||n.wetCD>0)continue;if(dist(n.pos,h)<3.4)soakNPC(n,h);}
  if(dist(goose.pos,h)<.9&&goose.pos.y<.6){goose.vy=8.5;goose.air=true;goose.flaps=2;if(!G.geyTip){G.geyTip=1;toast('<em>Launched.</em>By a fire hydrant.');}}
  for(const c of cars)if(dist(c.pos,h)<4&&c.hornCD<=0){c.hornCD=3;}}
 for(let i=0;i<GEY.n;i++){if(GEY.life[i]<=0)continue;GEY.life[i]-=dt;const v=GEY.vel[i];v.y-=14*dt;GEY.pos[i*3]+=v.x*dt;GEY.pos[i*3+1]+=v.y*dt;GEY.pos[i*3+2]+=v.z*dt;if(GEY.pos[i*3+1]<.02||GEY.life[i]<=0){GEY.pos[i*3+1]=-50;GEY.life[i]=0;}}
 GEY.pts.geometry.attributes.position.needsUpdate=true;}
/* ---------- paint ---------- */
const PUD=[];
function spill(x,z,color,r=.9){const m=mesh(new THREE.CircleGeometry(r,24),M(color,{roughness:.12}),x,.024+PUD.length*.0004,z,scene,false);m.rotation.x=-Math.PI/2;m.scale.set(rand(.8,1.2),rand(.8,1.2),1);PUD.push({x,z,r,c:color,m});if(PUD.length>40){const o=PUD.shift();scene.remove(o.m);}}
const PRN=300;let prI=0;const printIM=(()=>{const fs=new THREE.Shape();fs.moveTo(0,-.02);fs.lineTo(-.075,.13);fs.quadraticCurveTo(0,.11,.075,.13);fs.lineTo(0,-.02);const g=new THREE.ShapeGeometry(fs);g.rotateX(Math.PI/2);
 const im=new THREE.InstancedMesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),PRN);const o=new THREE.Object3D();o.scale.setScalar(0);o.updateMatrix();for(let i=0;i<PRN;i++){im.setMatrixAt(i,o.matrix);im.setColorAt(i,new THREE.Color(0xffffff));}im.frustumCulled=false;scene.add(im);return im;})();
function addPrint(x,z,h,c){const o=_o3;o.position.set(x,.03,z);o.rotation.set(0,h,0);o.scale.setScalar(1);o.updateMatrix();const i=prI++%PRN;printIM.setMatrixAt(i,o.matrix);printIM.setColorAt(i,col(c));printIM.instanceMatrix.needsUpdate=true;printIM.instanceColor.needsUpdate=true;}
/* ---------- lost & found boxes ---------- */
const BOXES=FOUND.map(([id,x,y,z,hint])=>{if(id==='propeller')y=PLAT[0].y;if(id==='hawaiian')y=PARKED[0].roofY;const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);box(.5,.4,.5,M(0xb98a52,{roughness:.9}),0,.2,0,g);box(.52,.05,.16,M(0x8a6a3e),0,.41,0,g);
 const q=mesh(new THREE.TorusGeometry(.45,.035,6,28),new THREE.MeshBasicMaterial({color:0xffb357}),0,.05,0,g,false);q.rotation.x=-Math.PI/2;const qt=signTex('?','#ffb357','#1a0f02',128,128,'900 100px Inter, Arial');const qm=mesh(new THREE.PlaneGeometry(.3,.3),new THREE.MeshBasicMaterial({map:qt}),0,.85,0,g,false);
 const b={id,x,y,z,hint,g,ring:q,qm,got:SAVE.found.includes(id)};g.visible=!b.got;return b;});
function boxesUpdate(dt){for(const b of BOXES){if(b.got)continue;b.ring.scale.setScalar(1+Math.sin(G.t*4)*.08);b.qm.position.y=.85+Math.sin(G.t*2)*.08;b.qm.rotation.y+=dt*1.5;
  if(Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)<.9&&Math.abs(goose.pos.y-b.y)<.9){b.got=true;b.g.visible=false;SAVE.found.push(b.id);const w=WARD.find(x=>x.id===b.id);for(const x of WARD)if(x.slot===w.slot)delete SAVE.equip[x.id];SAVE.equip[w.id]=true;persist();applyLook();banner('LOST & FOUND',w.name,w.fx+' Equipped. Change it in Tab › Wardrobe.');sFanfare();}}}
/* ---------- injuries ---------- */
const HURT=new Set();
function knockNPC(n,dx,dz,sp,c){relAdd(n,-15);n.state='hurt';n.stateT=75;n.treated=false;n.knock=V(dx*sp*.55,0,dz*sp*.55);n.knockT=.6;n.hop=.4;n.sayCD=0;say(n,'hit',true);if(n.carry)dropFrom(n);HURT.add(n);
 hurtStars(n);if(ragdollNPC(n,dx*sp*.75,1.8+sp*.14,dz*sp*.75))n.knockT=0;else flopStart(n,dx,dz,sp);
 sTone(n.pos,180,70,.2,'triangle',.5);sNoise(n.pos,{len:.2,type:'lowpass',f:700,vol:.5});G.shake=.3;c.sp*=.8;chaos(25,`Hit ${n.name} with ${carLabel(c)}`,n.pos);if(n.id==='dale')chadShame('hit');
 if(!G.hurtPost){G.hurtPost=1;setTimeout(()=>post('Westhaven Neighbors (Admin)','Someone just got hit by a car. The driver was a goose. Please stay off the sidewalks.'),1500);}}
/* ---------- fire ---------- */
const FIRES=[];const FPN=520;
const DOT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');const gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.75)');gr.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=gr;x.fillRect(0,0,64,64);const t=new THREE.CanvasTexture(c);return t;})();
const FLAME=(()=>{const g=new THREE.BufferGeometry();const pos=new Float32Array(FPN*3).fill(-50),colA=new Float32Array(FPN*3);g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('color',new THREE.BufferAttribute(colA,3));const pts=new THREE.Points(g,new THREE.PointsMaterial({size:1.1,map:DOT,vertexColors:true,transparent:true,opacity:.95,depthWrite:false,toneMapped:false}));pts.frustumCulled=false;scene.add(pts);return {pts,pos,col:colA,vel:[...Array(FPN)].map(()=>V()),life:new Float32Array(FPN),i:0};})();
const SMOKE=(()=>{const n=220;const g=new THREE.BufferGeometry();const pos=new Float32Array(n*3).fill(-50);g.setAttribute('position',new THREE.BufferAttribute(pos,3));const pts=new THREE.Points(g,new THREE.PointsMaterial({size:2.4,map:DOT,color:0x2e2a28,transparent:true,opacity:.45,depthWrite:false}));pts.frustumCulled=false;scene.add(pts);return {n,pts,pos,vel:[...Array(n)].map(()=>V()),life:new Float32Array(n),i:0};})();
const fireLight=new THREE.PointLight(0xff7a2a,0,18,1.6);scene.add(fireLight);
// one explosion light, always in the scene (adding/removing lights recompiles every material: a big hitch)
const explLight=new THREE.PointLight(0xffb04a,0,45,1.6);scene.add(explLight);
const charM=M(0x1c1a18,{roughness:1});
const FCM=[new THREE.MeshBasicMaterial({color:0xff5a10,transparent:true,opacity:.92,toneMapped:false,depthWrite:false}),new THREE.MeshBasicMaterial({color:0xffb020,transparent:true,opacity:.9,toneMapped:false,depthWrite:false})];
const FCG=new THREE.ConeGeometry(.5,1.6,7,1,true);FCG.translate(0,.8,0);
function fireMesh(f){const g=new THREE.Group();const n=f.kind==='house'?9:f.kind==='tree'?7:f.kind==='car'?5:3;f.cones=[];for(let i=0;i<n;i++){const a=i/n*6.28+rand(-.3,.3),rr=f.r*(i===0?0:rand(.35,.85));const outer=mesh(FCG,FCM[0],Math.cos(a)*rr,0,Math.sin(a)*rr,g,false);const inner=mesh(FCG,FCM[1],0,0,0,outer,false);inner.scale.set(.55,.6,.55);outer.userData.s=rand(.7,1.3)*(f.kind==='grass'||f.kind==='trash'?.8:f.kind==='house'?1.8:1.3);outer.userData.ph=rand(0,6);f.cones.push(outer);}
 if(f.kind==='tree'){g.children.forEach((c2,i)=>{c2.position.y=rand(-1.2,.9);});}if(f.kind==='house'){g.children.forEach(c2=>{c2.position.y=rand(-1.5,.6);});}g.position.set(f.x,f.y,f.z);scene.add(g);f.mesh=g;}
function flammables(){const L=[];for(const t of TREES)if(t.state!=='gone'&&!t.burnt)L.push({x:t.x,z:t.z,y:t.state==='up'?2.6*t.s:.4,t,kind:'tree'});for(const h of HEDGES)if(!h.burnt)L.push({x:(h.x0+h.x1)/2,z:(h.z0+h.z1)/2,y:.6,t:h,kind:'hedge'});
 for(const o of OBJS)if(!o.gone&&!o.burnt&&(o.kind==='trashcan'||o.kind==='lawnchair'||o.kind==='birdhouse'||o.kind==='flamingo'||o.kind==='pizza'))L.push({x:o.pos.x,z:o.pos.z,y:.5,t:o,kind:'trash'});
 for(const c of ALLCARS())if(!c.burnt)L.push({x:c.pos.x,z:c.pos.z,y:1.1,t:c,kind:'car'});for(const h of HOUSES)if(!h.burnt)L.push({x:h.x,z:h.z,y:4.2,t:h,kind:'house'});return L;}
function nearestFlammable(x,z,r){let b=null,bd=r;for(const f of flammables()){const ext=f.kind==='house'?5.5:f.kind==='car'?2.2:f.kind==='hedge'?2:1;const d=Math.hypot(f.x-x,f.z-z)-ext;if(d<bd&&!(f.t&&f.t.burning)){bd=d;b=f;}}return b;}
const FIRELIFE={tree:45,hedge:28,trash:22,car:50,house:75,grass:18};const FIRER={tree:2.2,hedge:2,trash:1,car:2,house:5,grass:1.4};
function ignite(x,z,y,target,kind,byGoose){if(FIRES.length>=16||(target&&(target.burning||target.burnt)))return;const f={x,z,y,int:.25,t:0,life:FIRELIFE[kind]*rand(.85,1.15),r:FIRER[kind],target,kind,spreadT:2,goose:byGoose};if(target)target.burning=f;FIRES.push(f);fireMesh(f);if(kind==='car'&&target&&target.parts){carBlow(target,2,12);for(const n of NPCS)if(dist(n.pos,{x,z})<4)blastNPC(n,x,z,7,`${n.name} stood too close to a burning car`);if(!DRV.car&&!goose.rag&&dist(goose.pos,{x,z})<3){const d=dist(goose.pos,{x,z})||1;gooseRagdoll((goose.pos.x-x)/d*6,5,(goose.pos.z-z)/d*6);}}
 sNoise(V(x,0,z),{len:.8,type:'lowpass',f:700,vol:.5});P.fires++;if(byGoose)qev('fire',{kind});if(byGoose)chaos(30,kind==='car'?'Set a car on fire':kind==='house'?'Set a HOUSE on fire':'Started a fire',V(x,0,z));else chaos(6,'The fire is spreading',V(x,0,z));
 if(FIRES.length>=3)complete('fivealarm');if(!G.firePost){G.firePost=1;setTimeout(()=>post('Westhaven Fire Dept.','We are responding to a fire. Witnesses report a goose holding a tiki torch.'),1500);}}
function charTarget(f){const t=f.target;if(!t)return;t.burnt=true;t.burning=null;if(f.kind==='tree'){t.g.children.forEach((m,i)=>{if(i>0&&m.isMesh)m.material=charM;});}else if(f.kind==='car'){t.g.traverse(m=>{if(m.isMesh&&m.material!==charM)m.material=charM;});carBlow(t,1,6);}else if(f.kind==='house'&&t.merged){const hh=(t.H||3.2)+.4;box(10.4,hh,8.4,charM,t.x,hh/2+.15,t.z);post('Westhaven Fire Dept.','A house fire was contained. The homeowner says, quote, “It was the goose.”');}else if(f.kind==='house'){const seen=new Set();t.g.traverse(m=>{if(m.isMesh&&!seen.has(m.material)){seen.add(m.material);if(m.material.color)m.material.color.multiplyScalar(.22);}});post('Westhaven Fire Dept.','A house fire was contained. The homeowner says, quote, “It was the goose.” We believe them.');}else if(f.kind==='trash'&&t.mesh){t.mesh.traverse(m=>{if(m.isMesh)m.material=charM;});}}
function extinguish(f,amt){f.int-=amt;if(f.int<=0){f.out=true;}}
/* ---------- burning cars explode ----------
   A car on fire gets a 7–12 s fuse. Driving it fast burns the fuse faster, and every collision takes time off
   (a hard enough one sets it off on the spot). Then: flash, boom, every panel and wheel goes, people and the goose get
   thrown, nearby cars take damage and may catch fire, and loose debris gets shoved outward. */
const EXPL=[];
function carFuse(c,f,dt){if(c.exploded||!c.parts)return;if(c.fuse===undefined)c.fuse=rand(7,12);const sp=Math.max(c.v||0,Math.abs(c.sp||0));c.fuse-=dt*(1+sp/11);
 if(c===DRV.car&&c.fuse<4&&!c.fuseWarn){c.fuseWarn=true;toast('<em>It’s going to blow.</em>Get out of the car.','bad');}
 if(c.fuse<=0)carExplode(c,f);}
function carExplode(c,f){if(c.exploded)return;c.exploded=true;const x=c.pos.x,z=c.pos.z,dg=Math.hypot(goose.pos.x-x,goose.pos.z-z);
 G.shake=Math.max(G.shake||0,1.1*clamp(1-dg/70,.15,1));
 sNoise(c.pos,{len:1.8,type:'lowpass',f:420,vol:1,a:.002});sNoise(c.pos,{len:.45,type:'bandpass',f:1100,q:.8,vol:.7,a:.002});sTone(c.pos,95,28,1.1,'sine',.55);
 const L=explLight;L.position.set(x,2.2,z);L.intensity=30;
 for(let j=0;j<90;j++){const i2=FLAME.i=(FLAME.i+1)%FPN;FLAME.life[i2]=rand(.5,1.1);FLAME.pos[i2*3]=x+rand(-1,1);FLAME.pos[i2*3+1]=rand(.6,1.8);FLAME.pos[i2*3+2]=z+rand(-1,1);const a=rand(0,6.28),s=rand(3,9);FLAME.vel[i2].set(Math.cos(a)*s,rand(3,9),Math.sin(a)*s);FLAME.col[i2*3]=1;FLAME.col[i2*3+1]=rand(.25,.7);FLAME.col[i2*3+2]=rand(0,.1);}
 for(let j=0;j<16;j++){const i3=SMOKE.i=(SMOKE.i+1)%SMOKE.n;SMOKE.life[i3]=rand(3,5);SMOKE.pos[i3*3]=x+rand(-1.5,1.5);SMOKE.pos[i3*3+1]=rand(1,2.5);SMOKE.pos[i3*3+2]=z+rand(-1.5,1.5);SMOKE.vel[i3].set(rand(-1.5,1.5),rand(2,4),rand(-1.5,1.5));}
 // the goose was still in it
 if(DRV.car===c){exitCar();const a=rand(0,6.28);gooseRagdoll(Math.cos(a)*7,8,Math.sin(a)*7);hurtGoose(80,'boom');if(!HP.dead)toast('<em>Boom.</em>You were still in the car.','bad');}
 else if(dg<7&&!goose.rag&&!DRV.car){hurtGoose((7-dg)*13,'boom');const k=(7-dg)*1.4+3;gooseRagdoll((goose.pos.x-x)/(dg||1)*k,4+k*.4,(goose.pos.z-z)/(dg||1)*k);}
 // the car comes apart and hops
 carBlow(c,99,24);for(const p of c.parts)if(!p.off&&p.k==='wheel')partOff(c,p,rand(-4,4),rand(-4,4),24);
 c.stopT=1e9;c.v=0;c.sp=0;if(c.vel)c.vel.set(0,0,0);EXPL.push({c,L,t:0,rx:rand(-.25,.25),rz:rand(-.25,.25)});
 for(const n of NPCS){if(n.active===false)continue;const d=Math.hypot(n.pos.x-x,n.pos.z-z);if(d<8)blastNPC(n,x,z,clamp(15-d*1.5,4,13),`${n.name} got caught in a car explosion`);}
 for(const o of ALLCARS()){if(o===c||o.two||o.exploded)continue;const d=Math.hypot(o.pos.x-x,o.pos.z-z);if(d<7){carDamage(o,(o.pos.x+x)/2,(o.pos.z+z)/2,26-d*2.5,(o.pos.x-x)/(d||1)*6,(o.pos.z-z)/(d||1)*6);if(d<4.5&&!o.burning&&!o.burnt&&Math.random()<.6)ignite(o.pos.x,o.pos.z,1.1,o,'car',false);}}
 for(const d of DEBRIS){if(!d.b)continue;const p=d.m.position,dx=p.x-x,dz=p.z-z,r=Math.hypot(dx,dz);if(r>10)continue;const k=(10-r)*1.3,lv=d.b.linvel();d.b.setLinvel({x:lv.x+dx/(r||1)*k,y:lv.y+k*.8,z:lv.z+dz/(r||1)*k},true);}
 chaos(40,'Blew up a car',c.pos);
 // what's left is a burnt shell; the fire burns on a little longer without a target
 if(f){charTarget(f);f.target=null;f.life=Math.min(f.life,f.t+14);f.int=1;}}
function explUpdate(dt){for(let i=EXPL.length-1;i>=0;i--){const e=EXPL[i];e.t+=dt;const y=Math.max(0,4.2*e.t-6*e.t*e.t);e.c.g.position.y=y;if(y>0){e.c.g.rotation.x=e.rx*y;e.c.g.rotation.z=e.rz*y;}
 if(e===EXPL[EXPL.length-1])e.L.intensity=30*Math.exp(-5*e.t);if(e.t>1.4){if(EXPL.length===1)e.L.intensity=0;tiltCar(e.c);EXPL.splice(i,1);}}}
function fireUpdate(dt){let near=null,nd=1e9;explUpdate(dt);
 for(let i=FIRES.length-1;i>=0;i--){const f=FIRES[i];f.t+=dt;if(f.target&&f.target.pos){f.x=f.target.pos.x;f.z=f.target.pos.z;}if(f.kind==='car'&&f.target&&!f.out)carFuse(f.target,f,dt);
  if(!f.out)f.int=Math.min(1,f.int+dt*.22);
  for(const h of HYD)if(h.on>0&&Math.hypot(h.x-f.x,h.z-f.z)<5)extinguish(f,dt*.25);
  const fade=Math.min(1,(f.life-f.t)/4);f.mesh.position.set(f.x,f.y,f.z);for(const c2 of f.cones){const k=f.int*fade*c2.userData.s*(1+Math.sin(G.t*13+c2.userData.ph)*.18+Math.sin(G.t*29+c2.userData.ph*2)*.08);c2.scale.set(k*.9,k*(1+Math.sin(G.t*9+c2.userData.ph)*.2),k*.9);c2.rotation.y+=dt*2;}
  if(f.out||f.t>f.life){if(!f.out)charTarget(f);else if(f.target)f.target.burning=null;scene.remove(f.mesh);FIRES.splice(i,1);continue;}
  f.spreadT-=dt;if(f.spreadT<=0&&f.int>.6){f.spreadT=2.2;for(const q of flammables()){if(q.t===f.target||(q.t&&q.t.burning))continue;const reach=f.r+FIRER[q.kind]+1.4;if(Math.hypot(q.x-f.x,q.z-f.z)<reach&&Math.random()<.22){ignite(q.x,q.z,q.y,q.t,q.kind,false);break;}}}
  const k=Math.ceil(f.int*(f.kind==='house'?10:f.kind==='tree'?7:4)*dt*60/3);
  for(let j=0;j<k;j++){const i2=FLAME.i=(FLAME.i+1)%FPN;FLAME.life[i2]=rand(.4,.9);const a=rand(0,6.28),rr=Math.sqrt(Math.random())*f.r;FLAME.pos[i2*3]=f.x+Math.cos(a)*rr;FLAME.pos[i2*3+1]=f.y+(f.kind==='tree'?rand(-1,1):rand(-.1,.6));FLAME.pos[i2*3+2]=f.z+Math.sin(a)*rr;FLAME.vel[i2].set(rand(-.3,.3),rand(1.5,3),rand(-.3,.3));const c=Math.random();FLAME.col[i2*3]=1;FLAME.col[i2*3+1]=.18+c*.42;FLAME.col[i2*3+2]=c*.06;}
  if(Math.random()<dt*8*f.int){const i3=SMOKE.i=(SMOKE.i+1)%SMOKE.n;SMOKE.life[i3]=rand(2.5,4);SMOKE.pos[i3*3]=f.x+rand(-.5,.5);SMOKE.pos[i3*3+1]=f.y+1;SMOKE.pos[i3*3+2]=f.z+rand(-.5,.5);SMOKE.vel[i3].set(rand(-.3,.3)+.3,rand(1.2,2),rand(-.3,.3));}
  const dg=Math.hypot(goose.pos.x-f.x,goose.pos.z-f.z);if(dg<nd){nd=dg;near=f;}
  if(dg<f.r+.4&&goose.pos.y<f.y+2.2&&!DRV.car&&!EQ('firehelmet')&&!EQ('rainboots')){const a=Math.atan2(goose.pos.x-f.x,goose.pos.z-f.z);goose.push.set(Math.sin(a)*5,0,Math.cos(a)*5);if(G.t>(goose.burnCD||0)){goose.burnCD=G.t+.45;hurtGoose(8,'fire');}if(G.t>(G.hotCD||0)){G.hotCD=G.t+2;toast('<em>Too hot.</em>Stay back from the fire.','bad');puff(goose.pos,3,0x555555);}}
  for(const n of NPCS){if(n.active===false||n.state==='hurt'||n.state==='slip'||n.role==='fire')continue;if(Math.hypot(n.pos.x-f.x,n.pos.z-f.z)<f.r+4&&G.t>(n.fireCD||0)){n.fireCD=G.t+8;n.sayCD=0;say(n,'fire',true);if(!n.sit&&n.state!=='chase'){n.state='flee';n.stateT=3;}}}}
 for(let i=0;i<FPN;i++){if(FLAME.life[i]<=0)continue;FLAME.life[i]-=dt;const v=FLAME.vel[i];FLAME.pos[i*3]+=v.x*dt;FLAME.pos[i*3+1]+=v.y*dt;FLAME.pos[i*3+2]+=v.z*dt;FLAME.col[i*3+1]*=Math.exp(-2.2*dt);FLAME.col[i*3]*=Math.exp(-.6*dt);if(FLAME.life[i]<=0)FLAME.pos[i*3+1]=-50;}
 FLAME.pts.geometry.attributes.position.needsUpdate=true;FLAME.pts.geometry.attributes.color.needsUpdate=true;
 for(let i=0;i<SMOKE.n;i++){if(SMOKE.life[i]<=0)continue;SMOKE.life[i]-=dt;const v=SMOKE.vel[i];SMOKE.pos[i*3]+=v.x*dt;SMOKE.pos[i*3+1]+=v.y*dt;SMOKE.pos[i*3+2]+=v.z*dt;if(SMOKE.life[i]<=0)SMOKE.pos[i*3+1]=-50;}SMOKE.pts.geometry.attributes.position.needsUpdate=true;
 if(near){fireLight.position.set(near.x,near.y+1.2,near.z);fireLight.intensity=near.int*(2.2+Math.sin(G.t*23)*.4+Math.sin(G.t*7)*.3);}else fireLight.intensity=0;
 if(AC&&near&&nd<30&&G.t>(G.crackT||0)){G.crackT=G.t+rand(.05,.16);sNoise(V(near.x,0,near.z),{len:.06,type:'highpass',f:rand(1500,4000),vol:.12*near.int,a:.002});}}
/* ---------- emergency responders ---------- */
const RESP=[];
const RLOOK={police:{skin:0xe0b18f,shirt:0x1d2b4a,pants:0x1d2b4a,cap:0x1d2b4a,badge:true,shoes:0x111111},fed:{skin:0xd8a580,shirt:0xf4f4f4,jacket:0x161616,pants:0x161616,sunglasses:true,tie:0x111111,shoes:0x111111},medic:{skin:0xb57d55,shirt:0x2f6fb3,pants:0x1d2b4a,short:true,shoes:0x111111},fire:{skin:0xe9b892,shirt:0xc9a33a,pants:0xc9a33a,cap:0xc0201e,vest:0xc9a33a,vestStripes:true,shoes:0x111111}};
const RNAME={police:'Officer',fed:'Agent',medic:'Paramedic',fire:'Firefighter'};
const RLINES={police:{chase:['Stop! Police!','Suspect is a goose. Repeat, suspect is a goose.','Pull over!'],caught:['Got him! Don’t let him bite you.'],lost:['We lost visual on the goose.']},
 fed:{chase:['Federal Waterfowl Task Force! Hold it right there!','Target is honking. Proceed with caution.','Containment protocol W-7. Go, go, go!'],caught:['Target secured. Somebody get a towel.'],lost:['Target has gone dark. Check the water features.']},
 medic:{work:['Can you tell me your name?','Follow my finger. Okay. Good.','You were hit by a… goose. Sure.']},fire:{work:['Hose it down!','Who keeps STARTING these?!','Is that goose holding a torch?']}};
function vehicleFor(kind){const spec={police:['sedan',0xf2f2f2,'POLICE','#1d2b4a'],fed:['suv',0x111111,'FEDERAL WATERFOWL TASK FORCE','#d4a62a'],ambulance:['van',0xf6f6f6,'AMBULANCE','#c0201e'],fire:['van',0xc0201e,'WESTHAVEN FIRE DEPT','#f2d27a']}[kind];
 const c=makeCar(spec[0],spec[1]);c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});const t=signTex(spec[2],kind==='fire'?'#c0201e':kind==='fed'?'#111111':'#f6f6f6',spec[3],1024,130,`900 ${spec[2].length>14?46:84}px Impact, Arial`);
 for(const s2 of [-1,1]){const pl=mesh(new THREE.PlaneGeometry(Math.min(c.L*.8,3.4),.4),new THREE.MeshStandardMaterial({map:t,roughness:.5}),s2*(c.W/2+.01),kind==='fire'||kind==='ambulance'?1.1:.7,0,c.g,false);pl.rotation.y=s2*Math.PI/2;}
 if(kind==='police'){box(c.W+.02,.25,1.2,M(0x161616),0,.7,c.L/2-.6,c.g);box(c.W+.02,.25,1.2,M(0x161616),0,.7,-c.L/2+.6,c.g);}
 if(kind==='fire'){box(.25,.15,c.L*.9,M(0xc8c8c8,{metalness:.7}),.4,c.roofY+.1,0,c.g);box(.25,.15,c.L*.9,M(0xc8c8c8,{metalness:.7}),-.4,c.roofY+.1,0,c.g);for(let k=-3;k<=3;k++)box(.9,.05,.05,M(0xc8c8c8,{metalness:.7}),0,c.roofY+.18,k*.7,c.g);}
 const lr=new THREE.MeshStandardMaterial({color:col(0xff2020),emissive:col(0xff2020),emissiveIntensity:1}),lb=new THREE.MeshStandardMaterial({color:col(kind==='fire'?0xff2020:0x2060ff),emissive:col(kind==='fire'?0xff2020:0x2060ff),emissiveIntensity:1});
 box(.5,.12,.22,lr,-.3,c.roofY+.06,.2,c.g,false);box(.5,.12,.22,lb,.3,c.roofY+.06,.2,c.g,false);
 scene.add(c.g);return Object.assign(c,{lr,lb,pos:V(),hd:0,sp:0,v:0,dir:{x:0,z:1},parked:false,name:kind==='fed'?'Agent':kind==='police'?'Officer':kind==='fire'?'Firefighter':'Paramedic',h:1.6,sayCD:0,bubbleT:0,lines:{block:['Emergency vehicle! MOVE!']},resp:null});}
function lanePoint(farFrom,minD=40){const P2={x:0,z:0,dx:0,dz:0};let best=null,bs=-1e9;const cf=V();camera.getWorldDirection(cf);for(let i=0;i<120;i++){const lane=LANES[i%LANES.length];pathAt(lane,lane.L*((i*7)%120)/120,P2);const d=Math.hypot(P2.x-farFrom.x,P2.z-farFrom.z);const behind=(P2.x-camera.position.x)*cf.x+(P2.z-camera.position.z)*cf.z<0;const sc=-Math.abs(d-85)+(behind?25:0)+(d<minD?-300:0);if(sc>bs){bs=sc;best={x:P2.x,z:P2.z,hd:Math.atan2(P2.dx,P2.dz)};}}return best;}
function spawnResp(kind,target){const car=vehicleFor(kind);const sp=lanePoint(target||goose.pos);car.pos.set(sp.x,0,sp.z);car.hd=sp.hd;car.g.position.copy(car.pos);car.g.rotation.y=car.hd;const crewN=kind==='ambulance'||kind==='fire'?2:2;const crew=[];
 for(let i=0;i<crewN;i++){const lk=RLOOK[kind==='ambulance'?'medic':kind];const h=makeHuman(lk);h.g.visible=false;crew.push({h,pos:car.pos.clone(),rot:0,spd:0,inCar:true,name:RNAME[kind==='ambulance'?'medic':kind],h2:1.85,sayCD:0,bubbleT:0,vkey:kind==='fed'?'grunt_m':'grunt_m',vidx:i+3,vrate:kind==='fed'?.85:1,id:'crew',role:kind==='fire'?'fire':'crew',lines:RLINES[kind==='ambulance'?'medic':kind],catchT:0});}
 const r={kind,car,crew,state:'drive',t:0,lostT:0,lost:false,bustT:0,stuck:0};car.resp=r;RESP.push(r);toast(`<em>${kind==='police'?'Police':kind==='fed'?'Federal agents':kind==='ambulance'?'Ambulance':'Fire department'}</em>${kind==='ambulance'?'is on the way for the injured.':kind==='fire'?'is responding to the fire.':'are coming for you.'}`,'bad');return r;}
const RING=(()=>{const P2={},L=[];const ln=LANES[0];for(let s2=0;s2<ln.L;s2+=2){pathAt(ln,s2,P2);L.push({x:P2.x,z:P2.z});}return L;})();
function ringIdx(x,z){let b=0,bd=1e9;for(let i=0;i<RING.length;i++){const d=(RING[i].x-x)**2+(RING[i].z-z)**2;if(d<bd){bd=d;b=i;}}return b;}
function navAI(c,tx,tz,mx,dt){const dT=Math.hypot(tx-c.pos.x,tz-c.pos.z);const tn=NAV.near(tx,tz),cn=NAV.near(c.pos.x,c.pos.z);const T=NAV.nodes[tn],C=NAV.nodes[cn];const offT=Math.hypot(T.x-tx,T.z-tz),offC=Math.hypot(C.x-c.pos.x,C.z-c.pos.z);
 if(dT<offT+6||dT<12||cn===tn)return moveAI(c,tx,tz,mx,dt);const d=NAV.distFrom(tn);let k=cn;for(let st=0;st<3;st++){let b=k;for(const v of NAV.adj[k])if(d[v]<d[b])b=v;if(b===k)break;k=b;}if(offC>6)k=cn;const Q=NAV.nodes[k];moveAI(c,Q.x,Q.z,mx,dt);return dT;}
function moveAI(c,tx,tz,mx,dt){const dx0=tx-c.pos.x,dz0=tz-c.pos.z,d=Math.hypot(dx0,dz0);const want=Math.atan2(dx0,dz0);const diff=angD(c.hd,want);
 if(c.stuckT>0){c.stuckT-=dt;c.sp=approach(c.sp,-4,12*dt);c.hd-=Math.sign(diff||1)*1.4*dt;}
 else{const tsp=d<5?Math.min(mx,Math.max(0,d-1.5)*1.5):mx*(Math.abs(diff)>1.3?.35:Math.abs(diff)>.6?.7:1);c.sp=approach(c.sp,tsp,(tsp>c.sp?9:16)*dt);c.hd+=clamp(diff*2,-1,1)*1.9*dt*clamp(Math.abs(c.sp)/4,.3,1);}
 const dx=Math.sin(c.hd),dz=Math.cos(c.hd);const ox=c.pos.x,oz=c.pos.z;c.pos.x+=dx*c.sp*dt;c.pos.z+=dz*c.sp*dt;let hit=0;const r=c.W/2+.05;
 for(const off of [-c.L/2+r,0,c.L/2-r]){const q={x:c.pos.x+dx*off,z:c.pos.z+dz*off};const qx=q.x,qz=q.z;collide(q,r,0,c);if(inPond(q.x,q.z,1.0)){c.pos.x=ox;c.pos.z=oz;hit=1;break;}const mx2=q.x-qx,mz=q.z-qz;if(mx2||mz){c.pos.x+=mx2;c.pos.z+=mz;hit=Math.max(hit,Math.hypot(mx2,mz));}}
 for(const o of ALLCARS()){if(o===c||o.g.visible===false||((o.lane||o.tr)&&!o.stolen&&o.pullT>0))continue;const ov=carOverlap(c,o);if(ov){const ddx=ov.nx,ddz=ov.nz,dd=1,push=ov.d;c.pos.x+=ddx/dd*push*(o===DRV.car?.5:1);c.pos.z+=ddz/dd*push*(o===DRV.car?.5:1);if(o===DRV.car){o.pos.x-=ddx/dd*push*.5;o.pos.z-=ddz/dd*push*.5;}hit=Math.max(hit,push);}}
 if(Math.abs(c.sp)>2)for(const n of NPCS){if(n.active===false||n.state==='hurt'||G.t<(n.diveCD||0))continue;const rx=n.pos.x-c.pos.x,rz=n.pos.z-c.pos.z,al=rx*dx+rz*dz,lt=rx*dz-rz*dx;if(al>-c.L/2&&al<c.L/2+Math.abs(c.sp)*.4+1&&Math.abs(lt)<c.W/2+.9){n.diveCD=G.t+2.5;const sd=Math.sign(lt)||1;n.pos.x+=dz*sd*1.8;n.pos.z-=dx*sd*1.8;collide(n.pos,.28,0);n.hop=.3;say(n,'dive');}}
 const moved=Math.hypot(c.pos.x-ox,c.pos.z-oz);if(Math.abs(c.sp)>1.5&&moved<dt*.6&&c.stuckT<=0){c.stuckAcc=(c.stuckAcc||0)+dt;if(c.stuckAcc>.8){c.stuckT=1.1;c.stuckAcc=0;c.stuckN=(c.stuckN||0)+1;}}else{c.stuckAcc=0;if(moved>dt*3)c.stuckN=Math.max(0,(c.stuckN||0)-dt*.5);}
 if(hit>.02)c.sp*=.85;c.g.position.set(c.pos.x,0,c.pos.z);c.g.rotation.y=c.hd;c.dir={x:dx,z:dz};c.v=Math.abs(c.sp);return d;}
function crewOut(r){r.car.parked=true;r.car.sp=0;r.car.v=0;r.crew.forEach((m,i)=>{if(!m.inCar)return;m.inCar=false;m.h.g.visible=true;const s2=i?1:-1;m.pos.set(r.car.pos.x+Math.cos(r.car.hd)*(r.car.W/2+.6)*s2,0,r.car.pos.z-Math.sin(r.car.hd)*(r.car.W/2+.6)*s2);m.rot=r.car.hd;});}
function crewIn(r){let all=true;for(const m of r.crew){if(m.inCar)continue;if(r.lost){all=false;continue;}if(dist(m.pos,r.car.pos)<2.4){m.inCar=true;m.h.g.visible=false;}else all=false;}if(all){r.car.parked=false;r.car.stuckN=0;}return all;}
function crewWalk(m,tx,tz,sp,dt){walk(m,tx,tz,sp,dt);}
function bust(by){if(G.cut>0||G.prison)return;G.cut=1.4;sTone(null,700,300,.3,'sawtooth',.2);if(by)say(by,'caught',true);banner('BUSTED','Taken into custody','Off to County Animal Detention.');for(const r of RESP)if(r.kind==='police'||r.kind==='fed')r.state='leave';
 post('Westhaven PD','A goose was taken into custody. It has been transferred to County Animal Detention. We have no further comment.');setTimeout(()=>enterPrison('busted'),900);}
function respUpdate(dt){const lv=G.level;
 // dispatch
 const want={police:lv>=8?3:lv>=6?2:lv>=5?1:0,fed:lv>=8?2:lv>=7?1:0};
 for(const k of ['police','fed']){const have=RESP.filter(r=>r.kind===k&&r.state!=='leave').length;if(have<want[k]&&G.t>(G.dispCD||0)){G.dispCD=G.t+7;spawnResp(k);}}
 const needAmb=[...HURT].some(n=>!n.medicOn);if(needAmb&&!RESP.some(r=>r.kind==='ambulance'&&r.state!=='leave')&&G.t>(G.ambCD||0)){G.ambCD=G.t+6;const v=[...HURT][0];spawnResp('ambulance',v.pos);}
 const fire=FIRES.find(f=>f.t>5);if(fire&&!RESP.some(r=>r.kind==='fire'&&r.state!=='leave')&&G.t>(G.fireCD||0)){G.fireCD=G.t+6;spawnResp('fire',fire);}
 // siren + lights
 let loud=null,ld=1e9;for(const r of RESP){const c=r.car;const fl=Math.sin(G.t*14)>0;c.lr.emissiveIntensity=fl?2.5:.2;c.lb.emissiveIntensity=fl?.2:2.5;const d=dist(c.pos,goose.pos);if(r.state==='drive'&&c.v>3&&d<ld){ld=d;loud=r;}}
 if(loud&&AC&&G.t>(G.sirT||0)&&ld<70){G.sirT=G.t+.42;G.sirHi=!G.sirHi;const f=loud.kind==='fire'?(G.sirHi?520:390):loud.kind==='ambulance'?(G.sirHi?960:720):(G.sirHi?1050:760);sTone(loud.car.pos,f,f*1.02,.4,'square',.07);}
 for(let i=RESP.length-1;i>=0;i--){const r=RESP[i],c=r.car;r.t+=dt;
  if(c===DRV.car){r.lost=true;}
  // crew on foot update + anim
  for(const m of r.crew){m.sayCD-=dt;if(!m.inCar){m.h.g.position.set(m.pos.x,Math.max(0,surfaceY(m.pos.x,m.pos.z,.1)),m.pos.z);m.h.g.rotation.y=m.rot;}}
  if(r.state==='leave'){if(!r.lost&&!crewIn(r)){for(const m of r.crew)if(!m.inCar)crewWalk(m,c.pos.x,c.pos.z,3.5,dt);}else{if(!r.lost&&c!==DRV.car){const lp=r.exit||(r.exit=lanePoint(goose.pos,30));navAI(c,lp.x,lp.z,14,dt);}if(r.lost)for(const m of r.crew)if(!m.inCar)crewWalk(m,m.pos.x+Math.sin(m.rot)*5,m.pos.z+Math.cos(m.rot)*5,1.4,dt);
    const far=dist(c.pos,goose.pos);if((far>55&&r.t>8)||r.t>90){if(c!==DRV.car){scene.remove(c.g);}for(const m of r.crew)scene.remove(m.h.g);RESP.splice(i,1);continue;}if(r.lost&&r.t>25){for(const m of r.crew)scene.remove(m.h.g);RESP.splice(i,1);continue;}}
   for(const m of r.crew)if(!m.inCar)animHuman(m.h,dt,m.spd>.2?'walk':'idle',m.spd,G.t);continue;}
  if(r.lost){for(const m of r.crew){if(m.inCar){m.inCar=false;m.h.g.visible=true;m.pos.copy(goose.pos).add(V(1.5,0,1.5));}}r.state='leave';r.t=0;continue;}
  if(r.kind==='police'||r.kind==='fed'){const fast=r.kind==='fed'?1.15:1;const lose=(EQ('trenchcoat')?.7:1)*(EQ('inmatetag')?.7:1)/(VIBE.police||Math.max(.6,VIBE.attn));
   if((r.kind==='police'&&lv<5)||(r.kind==='fed'&&lv<7)){r.calm=(r.calm||0)+dt;if(r.calm>5){r.state='leave';r.t=0;for(const m of r.crew)sayText(m,pick(['Standing down.','We’ll get him next time.','Back to base.']),true);continue;}}else r.calm=0;
   const vis=!goose.hidden&&!(goose.swim&&!DRV.car);
   if(DRV.car){ // vehicle pursuit
    if(!crewIn(r)){for(const m of r.crew)if(!m.inCar){crewWalk(m,c.pos.x,c.pos.z,4.2,dt);animHuman(m.h,dt,'walk',m.spd,G.t);}}else{navAI(c,DRV.car.pos.x,DRV.car.pos.z,17*fast,dt);const d=dist(c.pos,DRV.car.pos);if(d<5&&Math.abs(DRV.car.sp)<1.6){r.bustT+=dt;if(r.bustT>1.6){bust(r.crew[0]);r.bustT=0;}}else r.bustT=Math.max(0,r.bustT-dt);if(r.crew[0].sayCD<=0&&d<25&&Math.random()<dt*.5){sayText(r.crew[0],pick(r.crew[0].lines.chase),true);r.crew[0].sayCD=4;}}}
   else{const d=dist(c.pos,goose.pos);if(r.crew[0].inCar&&r.crew[1].inCar&&d>9&&vis&&(c.stuckN||0)<2.5){navAI(c,goose.pos.x,goose.pos.z,16*fast,dt);}
    else{if(r.crew.some(m=>m.inCar)){if(!vis)continue;crewOut(r);}
     for(const m of r.crew){const gd=dist(m.pos,goose.pos);if(vis){m.lastSeen=goose.pos.clone();r.lostT=0;crewWalk(m,goose.pos.x,goose.pos.z,(r.kind==='fed'?4.9:4.5)*(EQ('aviators')?.9:1),dt);if(m.sayCD<=0&&Math.random()<dt*.4){sayText(m,pick(m.lines.chase));m.sayCD=4;}if(gd<1.05&&!goose.air&&!goose.swim){bust(m);}}
      else{r.lostT+=dt*(1/lose);const t2=m.lastSeen||goose.pos;crewWalk(m,t2.x,t2.z,2,dt);if(r.lostT>9){sayText(m,pick(m.lines.lost),true);r.lostT=0;r.state='regroup';}}
      animHuman(m.h,dt,m.spd>.2?'walk':'idle',m.spd,G.t);}
     if(r.state==='regroup'){if(crewIn(r))r.state='drive';else for(const m of r.crew)if(!m.inCar)crewWalk(m,c.pos.x,c.pos.z,3.5,dt);}
     if(vis&&d>26&&!r.crew.some(m=>dist(m.pos,goose.pos)<15)){r.state='regroup';}}}
   continue;}
  if(r.kind==='ambulance'){let v=r.victim;if(!v||!HURT.has(v)){v=r.victim=[...HURT].sort((a,b)=>dist(a.pos,c.pos)-dist(b.pos,c.pos))[0]||null;if(v)v.medicOn=true;}
   if(!v){if(crewIn(r)){r.state='leave';r.t=0;}else for(const m of r.crew)if(!m.inCar){crewWalk(m,c.pos.x,c.pos.z,3,dt);animHuman(m.h,dt,'walk',m.spd,G.t);}continue;}
   const d=dist(c.pos,v.pos);if(r.crew[0].inCar&&d>6&&(c.stuckN||0)<2.5){navAI(c,v.pos.x,v.pos.z,15,dt);continue;}if(r.crew[0].inCar)crewOut(r);
   for(const m of r.crew){const md=dist(m.pos,v.pos);if(md>1)crewWalk(m,v.pos.x,v.pos.z,3.2,dt);else{m.spd=0;face(m,v.pos.x,v.pos.z,dt);r.treat=(r.treat||0)+dt/r.crew.length;if(m.sayCD<=0){sayText(m,pick(m.lines.work));m.sayCD=3;}}animHuman(m.h,dt,md>1?'walk':'reach',m.spd,G.t);}
   if((r.treat||0)>3.5){r.treat=0;v.treated=true;v.medicOn=false;r.victim=null;}continue;}
  if(r.kind==='fire'){let f=r.fire;if(!f||!FIRES.includes(f)){f=r.fire=FIRES.slice().sort((a,b)=>dist(a,c.pos)-dist(b,c.pos))[0]||null;}
   if(!f){if(crewIn(r)){r.state='leave';r.t=0;sayText(r.crew[0],'All clear. Who keeps doing this?',true);}else for(const m of r.crew)if(!m.inCar){crewWalk(m,c.pos.x,c.pos.z,3,dt);animHuman(m.h,dt,'walk',m.spd,G.t);}continue;}
   const d=dist(c.pos,f);if(r.crew[0].inCar&&d>9&&(c.stuckN||0)<2.5){navAI(c,f.x,f.z,15,dt);continue;}if(r.crew[0].inCar)crewOut(r);
   for(const m of r.crew){const md=dist(m.pos,f);const stand=f.r+2.5;if(md>stand+.5){crewWalk(m,f.x,f.z,3.6,dt);animHuman(m.h,dt,'walk',m.spd,G.t);}else{m.spd=0;face(m,f.x,f.z,dt);animHuman(m.h,dt,'point',0,G.t);extinguish(f,dt*.18);if(m.sayCD<=0){sayText(m,pick(m.lines.work));m.sayCD=4;}
     m.h.arms[1].hand.updateMatrixWorld(true);const hp=V().setFromMatrixPosition(m.h.arms[1].hand.matrixWorld);for(let k=0;k<3;k++){const gi=GEY.i=(GEY.i+1)%GEY.n;GEY.life[gi]=.8;GEY.pos[gi*3]=hp.x;GEY.pos[gi*3+1]=hp.y;GEY.pos[gi*3+2]=hp.z;const ax=f.x-hp.x,az=f.z-hp.z,al=Math.hypot(ax,az)||1;GEY.vel[gi].set(ax/al*7+rand(-.6,.6),rand(2,3.5),az/al*7+rand(-.6,.6));}}}
   continue;}}}
/* ---------- helicopter ---------- */
const HELI=(()=>{const g=new THREE.Group();scene.add(g);const bodyM=new THREE.MeshStandardMaterial({color:col(0x1a2230),roughness:.4,metalness:.3});const b=sph(1,bodyM,0,0,0,g,16,12);b.scale.set(1.1,1,2.2);cyl(.2,.12,3.4,bodyM,0,.2,-3.3,g,8).rotation.x=Math.PI/2;const gl=sph(.8,M(0x16222b,{roughness:.05,metalness:.6}),0,.15,1.3,g,12,10);gl.scale.set(1,.8,1);
 const rot=new THREE.Group();rot.position.y=1.15;g.add(rot);for(let i=0;i<2;i++){const bl=box(7,.05,.3,M(0x222222),0,0,0,rot);bl.rotation.y=i*Math.PI/2;}const tr=new THREE.Group();tr.position.set(.25,.4,-4.9);g.add(tr);box(.05,1.4,.15,M(0x222222),0,0,0,tr);
 for(const s2 of [-1,1]){box(.08,.08,3,M(0x333333),s2*.8,-1.2,0,g);for(const z of [-.8,.8])box(.06,.5,.06,M(0x333333),s2*.8,-.95,z,g);}
 const spot=new THREE.SpotLight(0xffffff,0,90,.22,.5,1);scene.add(spot,spot.target);const cone2=mesh(new THREE.ConeGeometry(2.4,1,20,1,true),new THREE.MeshBasicMaterial({color:0xfff6d0,transparent:true,opacity:.08,depthWrite:false,side:THREE.DoubleSide}),0,0,0,scene,false);cone2.visible=false;
 g.visible=false;g.traverse(o=>{if(o.isMesh)o.castShadow=true;});const news=signTex('CHANNEL 5','#f6f6f6','#c0201e',512,120,'900 80px Impact, Arial');const nm=mesh(new THREE.PlaneGeometry(1.6,.4),new THREE.MeshBasicMaterial({map:news}),1.12,0,0,g,false);nm.rotation.y=Math.PI/2;
 return {g,rot,tr,spot,cone:cone2,bodyM,nm,on:false,fed:false,a:0,pos:V(0,30,0)};})();
function heliUpdate(dt){const lv=G.level;const want=lv>=6;if(want&&!HELI.on){HELI.on=true;HELI.g.visible=true;HELI.pos.set(goose.pos.x+60,30,goose.pos.z+60);toast(lv>=7?'<em>Overhead.</em>A federal helicopter is tracking you.':'<em>Overhead.</em>Channel 5 News has a helicopter on you.','bad');}
 if(!want&&HELI.on){HELI.leaving=(HELI.leaving||0)+dt;if(HELI.leaving>6){HELI.on=false;HELI.leaving=0;}}else HELI.leaving=0;
 HELI.fed=lv>=7;HELI.bodyM.color.copy(col(HELI.fed?0x1a1a1a:0xf2f2f2));HELI.nm.visible=!HELI.fed;
 if(!HELI.g.visible)return;HELI.a+=dt*.35;const tx=HELI.on?goose.pos.x+Math.cos(HELI.a)*16:goose.pos.x+90,tz=HELI.on?goose.pos.z+Math.sin(HELI.a)*16:goose.pos.z+90;HELI.pos.x=lerp(HELI.pos.x,tx,1-Math.exp(-.8*dt));HELI.pos.z=lerp(HELI.pos.z,tz,1-Math.exp(-.8*dt));HELI.pos.y=lerp(HELI.pos.y,HELI.on?22:40,dt*.5);
 HELI.g.position.copy(HELI.pos);HELI.g.rotation.y=HELI.a+Math.PI;HELI.g.rotation.z=.12;HELI.rot.rotation.y+=dt*28;HELI.tr.rotation.x+=dt*40;
 if(!HELI.on&&dist(HELI.pos,goose.pos)>80){HELI.g.visible=false;HELI.spot.intensity=0;HELI.cone.visible=false;return;}
 const night=G.time<6.5||G.time>19.5;HELI.spot.position.copy(HELI.pos);HELI.spot.target.position.copy(goose.pos);HELI.spot.intensity=HELI.on&&HELI.fed?(night?4:1.5):0;
 HELI.cone.visible=HELI.on&&HELI.fed&&night;if(HELI.cone.visible){const top=HELI.pos.clone(),bot=goose.pos.clone();const mid=top.clone().add(bot).multiplyScalar(.5);HELI.cone.position.copy(mid);HELI.cone.scale.set(1,top.distanceTo(bot),1);HELI.cone.lookAt(top);HELI.cone.rotateX(Math.PI/2);}
 if(AC&&G.t>(HELI.thT||0)&&HELI.on){HELI.thT=G.t+.11;sTone(HELI.pos,70,50,.07,'sawtooth',.06);}}
/* ---------- stealing and driving ---------- */
const DRV={car:null,cool:0,stolen:new Set()};
const DRIVERS=[0,1,2].map(i=>{const h=makeHuman([{skin:0xe0b18f,shirt:0x5b7f9e,pants:0x2b2b2b,hair:0x3a2a1e},{skin:0x8a5a3c,shirt:0xd9822b,pants:0x3e5f9a,hair:0x1a1410,bun:true},{skin:0xf0c9a8,shirt:0x6b8f4a,pants:0x4a4a4a,hair:0xc9a040,cap:0x8b1a1a}][i]);h.g.visible=false;return {h,pos:V(),rot:0,t:0,active:false,name:'Driver',h2:1.85,sayCD:0,bubbleT:0,vkey:'grunt_m',vidx:i+2,vrate:1,spd:0,id:'driver'+i};});
function ejectDriver(c){const d=DRIVERS.find(x=>!x.active);if(!d)return;const lx=c.W/2+.6;d.pos.set(c.pos.x+Math.cos(c.hd)*lx,0,c.pos.z-Math.sin(c.hd)*lx);d.rot=c.hd;d.t=14;d.car=c;d.active=true;d.h.g.visible=true;d.sayCD=0;sayText(d,pick(["HEY! That's MY car!",'Did a goose just steal my car?!','I just had it DETAILED!','GET OUT OF MY CAR!']),true);}
function driversUpdate(dt){for(const d of DRIVERS){if(!d.active)continue;d.t-=dt;d.sayCD-=dt;const c=d.car;let tx,tz,sp;if(d.t>6&&c){tx=c.pos.x;tz=c.pos.z;sp=4;if(d.sayCD<=0&&Math.random()<dt*.6)sayText(d,pick(['COME BACK HERE!','THAT IS NOT YOUR CAR!',"My insurance won't cover GEESE!"]));}else{tx=d.pos.x+Math.sin(d.rot)*5;tz=d.pos.z+Math.cos(d.rot)*5;sp=1.3;}
  const dx=tx-d.pos.x,dz=tz-d.pos.z,dd=Math.hypot(dx,dz);if(dd>1.5){d.rot+=clamp(angD(d.rot,Math.atan2(dx,dz)),-6*dt,6*dt);d.pos.x+=Math.sin(d.rot)*sp*dt;d.pos.z+=Math.cos(d.rot)*sp*dt;collide(d.pos,.28,0);d.spd=sp;}else d.spd=0;
  d.h.g.position.set(d.pos.x,groundY(d.pos.x,d.pos.z)>0?.1:0,d.pos.z);d.h.g.rotation.y=d.rot;animHuman(d.h,dt,d.spd>0?'walk':(c&&d.t>6?'shoo':'idle'),d.spd,G.t);if(d.t<=0){d.active=false;d.h.g.visible=false;}}}
function nearestStealable(){let best=null,bd=1e9;for(const c of ALLCARS()){if(c===DRV.car||c.g.visible===false||c.armor||c.exploded)continue;if(!c.parked&&!c.stolen&&c.v>1.5)continue;const rx=goose.pos.x-c.pos.x,rz=goose.pos.z-c.pos.z,al=rx*c.dir.x+rz*c.dir.z,lt=rx*c.dir.z-rz*c.dir.x;if(Math.abs(al)<c.L/2+.7&&Math.abs(lt)<c.W/2+1.1){const d=Math.hypot(rx,rz);if(d<bd){bd=d;best=c;}}}return best;}
function carLabel(c){if(c.label)return c.label;return c.isTruck?'the Animal Control truck':c.type==='bus'?'the school bus':c.type==='van'?'a delivery van':c.type==='pickup'?'a pickup truck':c.type==='suv'?'an SUV':'a sedan';}
function enterCar(c){c.vel=null;c.yawV=0;c.driftT=0;if(goose.holding)dropHeld(true);standUp();goose.air=false;goose.vy=0;DRV.car=c;c.hd=c.parked||c.stolen?c.hd??c.g.rotation.y:Math.atan2(c.dir.x,c.dir.z);if(c.hd===undefined)c.hd=c.g.rotation.y;c.sp=0;
 if(!c.parked&&!c.stolen&&!c.isTruck){c.stolen=true;ejectDriver(c);}unparkCar(c);c.parked=false;c.v=0;
 const key=c.isTruck?'truck':(c.lane||c.tr?'car'+cars.indexOf(c):'parked'+PARKED.indexOf(c));const fresh=!c.owned&&!DRV.stolen.has(key);if(!c.owned)DRV.stolen.add(key);if(fresh)qev('steal',{});
 sTone(c.pos,220,180,.1,'square',.2);setTimeout(()=>sTone(c.pos,90,140,.5,'sawtooth',.2),200);if(!c.owned)chaos(fresh?42:15,`GRAND THEFT AUTO: stole ${carLabel(c)}`,c.pos);if(c.lotModel&&!c.owned){const D=DEALER[CARMODELS.find(m=>m.id===c.lotModel).lot];sayText(D,'HEY! That’s a DISPLAY MODEL!',true);}if(c.resp){c.resp.lost=true;complete('codethree');sayText(c.resp.crew[0],pick(['Did the goose just take our—','THAT IS A GOVERNMENT VEHICLE!','…this is going to be a whole thing.']),true);}
 if(c.isTruck){complete('gtg');if(DALE.active)sayText(DALE,'THAT IS A MUNICIPAL VEHICLE!',true);if(fresh)post('Chad Reynolds','The goose has the truck. Repeat: the goose has the truck.');}
 if(DRV.stolen.size>=3)complete('joyride');if(fresh&&DRV.stolen.size===1)post('Westhaven Neighbors (Admin)','Did anyone else just see a goose driving a car?? Gary has footage.');
 if(!G.driveTip){G.driveTip=1;toast('<em>Driving</em>W/S drive · A/D steer · Space brake · Q horn · V get out');}}
/* car vs car: the real rectangles (length × width, turned the way each car faces), not a circle sized by length.
   Returns how far to push c out of o and in which direction, or null if they don't touch. */
function carHd(c){return c.hd!==undefined&&(c===DRV.car||c.resp||c.tr||c.stolen)?c.hd:Math.atan2(c.dir?c.dir.x:Math.sin(c.hd||0),c.dir?c.dir.z:Math.cos(c.hd||0));}
function carOverlap(c,o){const dx=c.pos.x-o.pos.x,dz=c.pos.z-o.pos.z;const r=(c.L+o.L)/2+.2;if(dx*dx+dz*dz>r*r)return null;
 const ha=carHd(c),hb=carHd(o);const A=[[Math.sin(ha),Math.cos(ha)],[Math.cos(ha),-Math.sin(ha)]],B=[[Math.sin(hb),Math.cos(hb)],[Math.cos(hb),-Math.sin(hb)]];const ea=[c.L/2,(c.W||1.85)/2],eb=[o.L/2,(o.W||1.85)/2];
 let best=1e9,bx=0,bz=0;for(const ax of [...A,...B]){const pa=ea[0]*Math.abs(A[0][0]*ax[0]+A[0][1]*ax[1])+ea[1]*Math.abs(A[1][0]*ax[0]+A[1][1]*ax[1]);const pb=eb[0]*Math.abs(B[0][0]*ax[0]+B[0][1]*ax[1])+eb[1]*Math.abs(B[1][0]*ax[0]+B[1][1]*ax[1]);
  const dist2=dx*ax[0]+dz*ax[1];const ov=pa+pb+.05-Math.abs(dist2);if(ov<=0)return null;if(ov<best){best=ov;const sg=dist2<0?-1:1;bx=ax[0]*sg;bz=ax[1]*sg;}}
 return {d:best,nx:bx,nz:bz};}
function exitCar(){const c=DRV.car;if(!c)return;DRV.car=null;c.parked=true;c.v=0;c.sp=0;c.dir={x:Math.sin(c.hd),z:Math.cos(c.hd)};parkCar(c);const lx=c.W/2+.8;goose.pos.set(c.pos.x+Math.cos(c.hd)*lx,0,c.pos.z-Math.sin(c.hd)*lx);goose.h=c.hd;goose.speed=0;goose.sit=false;goose.air=false;goose.vy=0;collide(goose.pos,.32,0);sTone(c.pos,220,180,.1,'square',.2);}
function driveUpdate(dt){const c=DRV.car,k=keys,input=!(G.cut>0);const fast=(EQ('leatherjacket')?1.3:1)*(1+.02*skLv('driving'))*(c.perf||1);const max=(c.type==='moto'?28:c.type==='moped'?14:c.type==='bike'?10:c.type==='bus'?14:c.type==='van'?18:c.lr?26:c.isTruck?22:c.type==='suv'?21:22)*fast;
 const thr=input&&(k.KeyW||k.ArrowUp),brk=input&&(k.KeyS||k.ArrowDown),steer=input?((k.KeyA||k.ArrowLeft?1:0)-(k.KeyD||k.ArrowRight?1:0)):0;
 if(c.flatN)c.sp=Math.min(c.sp,c.flatN>=3?2:6);
 if(!c.vel)c.vel=V(Math.sin(c.hd)*c.sp,0,Math.cos(c.hd)*c.sp);const hb=input&&k.Space;
 {const vf0=c.vel.x*Math.sin(c.hd)+c.vel.z*Math.cos(c.hd);const spd0=c.vel.length();const steerR=(c.two?2.6:1.95)*(1-.3*clamp(spd0/max,0,1))*(hb?1.2:1);c.yawV=lerp(c.yawV||0,steer*steerR*clamp(spd0/4.5,0,1)*(vf0<-.3?-1:1),1-Math.exp(-6*dt));c.hd+=c.yawV*dt;}
 const fx=Math.sin(c.hd),fz=Math.cos(c.hd);let vf=c.vel.x*fx+c.vel.z*fz,vl=c.vel.x*fz-c.vel.z*fx;
 const acc=(c.type==='moto'?15:c.lr?12:c.type==='bus'?5:c.two?6:9.5)*fast;
 if(thr){if(vf<-.5)vf+=20*dt;else vf+=acc*dt*Math.max(.12,1-Math.max(0,vf)/max);}else if(brk){if(vf>.5)vf-=21*dt;else vf=Math.max(-7,vf-7*dt);}else vf=approach(vf,0,(1.6+Math.abs(vf)*.03)*dt);
 if(c.flatN)vf=clamp(vf,-3,c.flatN>=3?2:6);if(hb)vf=approach(vf,0,2.2*dt);
 const grip=(c.two?(hb?3:12):(hb?1.5:(Math.abs(vl)>3?2.2:7.5)))*(EQ('drivegloves')?1.3:1)*(1+.03*skLv('driving'))*wxGrip();const vl0=vl;vl*=Math.exp(-grip*dt);vf+=Math.abs(vl0-vl)*.35*Math.sign(vf||1);
 c.vel.set(fx*vf+fz*vl,0,fz*vf-fx*vl);c.sp=vf;const spPre=c.sp;
 driftFx(c,vf,vl,dt);
 const dx=fx,dz=fz;const ox=c.pos.x,oz=c.pos.z;c.pos.x+=c.vel.x*dt;c.pos.z+=c.vel.z*dt;
 let hit=0,hitP=null;const r=c.W/2+.05;
 for(const off of [-c.L/2+r,0,c.L/2-r]){const q={x:c.pos.x+dx*off,z:c.pos.z+dz*off};const qx=q.x,qz=q.z;collide(q,r,0,c);let mx=q.x-qx,mz=q.z-qz;if(inPond(q.x,q.z,1.0)){c.pos.x=ox;c.pos.z=oz;hit=Math.max(hit,.5);if(Math.abs(c.sp)>3){sSplash(q);ripple(q.x,q.z,1.5);}c.sp*=-.2;break;}if(mx||mz){c.pos.x+=mx;c.pos.z+=mz;const hm=Math.hypot(mx,mz);if(hm>=hit)hitP={x:q.x-mx/hm*r,z:q.z-mz/hm*r};hit=Math.max(hit,hm);}}
 for(const o of ALLCARS()){if(o===c||o.g.visible===false)continue;const ov=carOverlap(c,o);if(ov){const ddx=ov.nx,ddz=ov.nz,d=1,push=ov.d;c.pos.x+=ddx/d*push;c.pos.z+=ddz/d*push;hit=Math.max(hit,push);if(Math.abs(c.sp)>6&&G.t>(o.bumpCD||0)){o.bumpCD=G.t+1;const imp=Math.abs(c.sp);o.dmg=(o.dmg||0)+imp*4;{const ix=(o.pos.x+c.pos.x)/2,iz=(o.pos.z+c.pos.z)/2;carDamage(o,ix,iz,imp*.9,c.vel.x,c.vel.z);carDamage(c,ix,iz,imp*.6,c.vel.x,c.vel.z);}crashFx(o,imp,ddx/d,ddz/d);crashFx(c,imp*.7,-ddx/d,-ddz/d);if(!o.parked){o.pos.x-=ddx/d*Math.min(2.5,imp*.15);o.pos.z-=ddz/d*Math.min(2.5,imp*.15);if(o.resp)o.stuckT=1.2;}if(o.g){o.g.rotation.z=rand(-.08,.08);}chaos(o.resp?20:10,o.resp?`Rammed ${o.name==='Agent'?'a federal SUV':o.name==='Officer'?'a police car':'an emergency vehicle'}`:'Smashed into another car',o.pos);if(o.dmg>120&&!o.burning&&!o.burnt)ignite(o.pos.x,o.pos.z,1.1,o,'car',true);}
   if(Math.abs(c.sp)>3){if(o.parked||o.stolen)carAlarm(o);else{o.stopT=3;if(o.hornCD<=0){o.hornCD=2;sHorn(o.pos);o.sayCD=0;say(o,'block',true);}}}}}
 if(hit>.02&&Math.max(Math.abs(c.sp),c.vel.length())>4&&G.t>DRV.cool){DRV.cool=G.t+.8;if(c.two&&Math.abs(c.sp)>7&&!EQ('bikehelmet')){wipeout(c,dx,dz);return;}if(!playFile('crash',c.pos,.8))sCrash(c.pos);if(hitP){const spd=Math.max(Math.abs(c.sp),c.vel.length());carDamage(c,hitP.x,hitP.z,spd,c.vel.x,c.vel.z);const o=carAt(hitP.x,hitP.z,c);if(o){carDamage(o,hitP.x,hitP.z,spd*.9,c.vel.x,c.vel.z);o.dmg=(o.dmg||0)+spd*4;carAlarm(o);if(o.dmg>120&&!o.burning&&!o.burnt)ignite(o.pos.x,o.pos.z,1.1,o,'car',true);}}chaos(12,`Crashed ${carLabel(c)}`,c.pos);tcopOffense('Reckless driving',60);{const sp=Math.max(Math.abs(c.sp),c.vel.length());if(sp>11)hurtGoose((sp-11)*2.4,'crash');}c.dmg=(c.dmg||0)+Math.abs(c.sp)*3;crashFx(c,Math.abs(c.sp),dx*Math.sign(c.sp||1),dz*Math.sign(c.sp||1));if(c.dmg>110&&!c.burning){ignite(c.pos.x,c.pos.z,1.1,c,'car',true);toast('<em>Your car is on fire.</em>You may want to get out (V).','bad');}c.sp*=-.25;G.shake=.35;}else if(hit>.02)c.sp*=.92;
 if(c.sp!==spPre){const kk=Math.abs(spPre)>.05?c.sp/spPre:0;c.vel.multiplyScalar(kk);if(kk<0)c.vel.multiplyScalar(1);}else if(hit>.02){c.vel.multiplyScalar(.9);}
 for(const h of HYD){if(h.on<=0&&Math.abs(c.sp)>3&&Math.hypot(h.x-c.pos.x-dx*c.L/2,h.z-c.pos.z-dz*c.L/2)<1.4){h.on=20;chaos(8,'Drove into a fire hydrant',h);}}
 if(Math.abs(c.sp)>2.5){for(const n of NPCS){if(n.active===false||G.t<(n.diveCD||0)||n.state==='hurt')continue;const rx=n.pos.x-c.pos.x,rz=n.pos.z-c.pos.z,al=(rx*dx+rz*dz)*Math.sign(c.sp),lt=rx*dz-rz*dx;
   if(Math.abs(c.sp)>7&&n.role!=='kid'&&al>-c.L/2&&al<c.L/2+.6&&Math.abs(lt)<c.W/2+.35&&!n.sit){knockNPC(n,dx*Math.sign(c.sp),dz*Math.sign(c.sp),Math.abs(c.sp),c);continue;}
   if(al>-c.L/2&&al<c.L/2+Math.abs(c.sp)*.45+1&&Math.abs(lt)<c.W/2+.9){if(Math.abs(c.sp)>7&&n.role!=='kid'){if(G.t>(n.rollT||0)){n.rollT=G.t+1.5;n.froze=Math.random()<.55;if(n.froze){n.sayCD=0;sayText(n,pick(['…oh no.','Is that a—','AAAAAA'] ),true);}}if(n.froze)continue;}n.diveCD=G.t+2.5;const sd=Math.sign(lt)||1;n.pos.x+=dz*sd*1.8;n.pos.z-=dx*sd*1.8;collide(n.pos,.28,0);n.hop=.3;if(n.carry)dropFrom(n);n.sayCD=0;say(n,'dive',true);if(!n.sit&&n.state!=='slip'){n.state='flee';n.stateT=2;}chaos(6,`${n.name} dove out of the way`,n.pos);}}
  {const rx=DOG.pos.x-c.pos.x,rz=DOG.pos.z-c.pos.z;if(Math.abs(rx*dz-rz*dx)<c.W/2+.6&&Math.abs(rx*dx+rz*dz)<c.L/2+1.5){const sd=Math.sign(rx*dz-rz*dx)||1;DOG.pos.x+=dz*sd*1.5;DOG.pos.z-=dx*sd*1.5;}}
  for(const o of OBJS){if(o.gone||o.heldBy)continue;const rx=o.pos.x-c.pos.x,rz=o.pos.z-c.pos.z;if(Math.abs(rx*dz-rz*dx)<c.W/2+.2&&Math.abs(rx*dx+rz*dz)<c.L/2+.3){if(o.kind==='trashcan'||o.kind==='paintcan'||o.kind==='grill'){tipCan(o,c.hd);}else{o.rest=false;o.vel.set(dx*Math.abs(c.sp)*.9+rand(-1,1),2+Math.abs(c.sp)*.25,dz*Math.abs(c.sp)*.9+rand(-1,1));o.spin=rand(-8,8);}}}}
 c.g.position.set(c.pos.x,0,c.pos.z);c.g.rotation.y=c.hd;c.dir={x:dx,z:dz};c.v=Math.abs(c.sp);
 if(c.two){c.lean=lerp(c.lean||0,-steer*clamp(c.sp/10,0,1)*.38,1-Math.exp(-6*dt));c.g.rotation.z=c.lean;}else if(!c.flatN){c.roll=lerp(c.roll||0,clamp(vl*.018-c.yawV*Math.abs(vf)*.004,-.09,.09),1-Math.exp(-6*dt));c.g.rotation.z=c.roll;}
 if(c.lr){const fl=Math.sin(G.t*14)>0;c.lr.emissiveIntensity=fl?2.5:.2;c.lb.emissiveIntensity=fl?.2:2.5;if(AC&&G.t>(G.mySirT||0)&&Math.abs(c.sp)>3){G.mySirT=G.t+.42;G.mySirHi=!G.mySirHi;sTone(c.pos,G.mySirHi?1000:740,G.mySirHi?1020:750,.4,'square',.05);}}
 goose.pos.set(c.pos.x+dx*.25,c.roofY-.62,c.pos.z+dz*.25);goose.h=c.hd;goose.speed=0;goose.sit=true;goose.sleep=false;goose.air=false;goose.swim=false;goose.hidden=false;goose.inStore=inStore(c.pos.x,c.pos.z);goose.push.set(0,0,0);}
function stealPress(){if(goose.rag)return;if(G.prison){prisonV();return;}if(DRV.car){exitCar();return;}const c=nearestStealable();if(c)enterCar(c);}
/* ---------- physics: Rapier, only for short-lived dynamic things (car debris now; ragdolls next) ----------
   The goose, people and traffic stay kinematic. Rapier loads in the background; until it's ready (or if the CDN
   or WASM is blocked) debris falls back to a tiny built-in integrator. Nothing simulates in prison or interiors. */
const PHYS={R:null,world:null,ready:false,fail:false,acc:0,step:1/60,kin:new Map(),syncT:0,pruneT:0,gooseB:null,gooseC:null,ms:0,lost:0,toastT:-99};
const DEBRIS=[],DBATCH=[];const DEBRIS_CAP=S.hi?150:90,DEBRIS_BODIES=S.hi?90:50;
const _phQ=new THREE.Quaternion(),_phQ2=new THREE.Quaternion(),_phA=new THREE.Vector3(),_phM=new THREE.Matrix4(),_phUp=new THREE.Vector3(0,1,0);
(function physLoad(){const url=window.RAPIER_URL||'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.21.0/dist/rapier.mjs';
 import(url).then(m=>{const R=m.default||m;return R.init().then(()=>R);}).then(R=>{PHYS.R=R;const w=new R.World({x:0,y:-12,z:0});w.timestep=PHYS.step;PHYS.world=w;
  w.createCollider(R.ColliderDesc.cuboid(600,1,600).setTranslation(0,-1,0).setFriction(.9));PHYS.ready=true;})
 .catch(e=>{PHYS.fail=true;console.warn('Physics engine unavailable, debris uses the simple fallback:',e&&e.message);});})();
// CL boxes become fixed cuboids. CL changes at runtime (trees fall, cars park/unpark, doors open), so resync often.
function physSyncStatic(){const R=PHYS.R,w=PHYS.world;for(const c of CL){if(c.x1<-500||c.x0>500)continue;const want=c.h>0;
 if(c._pc&&(!want||c._pch!==c.h)){w.removeCollider(c._pc,true);c._pc=null;}
 if(want&&!c._pc&&c.x1>c.x0&&c.z1>c.z0){c._pc=w.createCollider(R.ColliderDesc.cuboid((c.x1-c.x0)/2,c.h/2,(c.z1-c.z0)/2).setTranslation((c.x0+c.x1)/2,c.h/2,(c.z0+c.z1)/2).setFriction(.8));c._pch=c.h;}}}
// moving cars near the goose (and the goose itself) are kinematic pushers. Car boxes start 0.3 m up so cars roll over flat debris.
function physSyncKin(){const R=PHYS.R,w=PHYS.world,gp=goose.pos,seen=new Set();
 for(const c of ALLCARS()){const off=c._physOff>G.t,pc=c.col&&c.col._pc;if(pc&&pc._off!==off){pc.setEnabled(!off);pc._off=off;}
  if(c.two||c.g.visible===false||(c.parked&&c!==DRV.car)||Math.abs(c.pos.x-gp.x)>70||Math.abs(c.pos.z-gp.z)>70)continue;seen.add(c);let k=PHYS.kin.get(c);const hd=c.g.rotation.y;
  if(!k){const h=Math.max(.3,(c.roofY-.3)/2);const b=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(c.pos.x,.3+h,c.pos.z));k={b,h,col:w.createCollider(R.ColliderDesc.cuboid(c.W/2,h,c.L/2).setFriction(.6),b),x:c.pos.x,z:c.pos.z,hd};PHYS.kin.set(c,k);}
  k.px=k.x;k.pz=k.z;k.ph=k.hd;k.x=c.pos.x;k.z=c.pos.z;k.hd=hd;k.jump=Math.hypot(k.x-k.px,k.z-k.pz)>4;if(k.off!==off){k.col.setEnabled(!off);k.off=off;}}
 for(const [c,k] of PHYS.kin)if(!seen.has(c)){w.removeRigidBody(k.b);PHYS.kin.delete(c);}
 if(!PHYS.gooseB){PHYS.gooseB=w.createRigidBody(R.RigidBodyDesc.kinematicPositionBased());PHYS.gooseC=w.createCollider(R.ColliderDesc.ball(.3),PHYS.gooseB);PHYS.gx=gp.x;PHYS.gz=gp.z;PHYS.gy=gp.y;}
 PHYS.gpx=PHYS.gx;PHYS.gpz=PHYS.gz;PHYS.gpy=PHYS.gy;PHYS.gx=gp.x;PHYS.gz=gp.z;PHYS.gy=gp.y;PHYS.gooseC.setEnabled(!DRV.car&&!goose.hidden&&!goose.rag);}
function physKinStep(f){const lerpA=(a,b)=>a+angD(a,b)*f;
 for(const k of PHYS.kin.values()){const x=k.jump?k.x:lerp(k.px,k.x,f),z=k.jump?k.z:lerp(k.pz,k.z,f),h=k.jump?k.hd:lerpA(k.ph,k.hd),t={x,y:.3+k.h,z},r={x:0,y:Math.sin(h/2),z:0,w:Math.cos(h/2)};
  if(k.jump){k.b.setTranslation(t,true);k.b.setRotation(r,true);}else{k.b.setNextKinematicTranslation(t);k.b.setNextKinematicRotation(r);}}
 const gj=Math.hypot(PHYS.gx-PHYS.gpx,PHYS.gz-PHYS.gpz)>3,gt={x:gj?PHYS.gx:lerp(PHYS.gpx,PHYS.gx,f),y:(gj?PHYS.gy:lerp(PHYS.gpy,PHYS.gy,f))+.3,z:gj?PHYS.gz:lerp(PHYS.gpz,PHYS.gz,f)};
 if(gj)PHYS.gooseB.setTranslation(gt,true);else PHYS.gooseB.setNextKinematicTranslation(gt);}
function physUpdate(dt){if(G.prison||INSIDE)return;const t0=performance.now();
 if(PHYS.ready){const w=PHYS.world;PHYS.syncT-=dt;if(PHYS.syncT<=0){PHYS.syncT=.3;physSyncStatic();}physSyncKin();
  PHYS.acc=Math.min(PHYS.acc+dt,PHYS.step*4);const n=Math.floor(PHYS.acc/PHYS.step+1e-6);for(let i=0;i<n;i++){physKinStep((i+1)/n);w.step();}PHYS.acc-=n*PHYS.step;}
 if(PHYS.ready)ragUpdate(dt);debrisUpdate(dt);shardUpdate(dt);
 PHYS.pruneT-=dt;if(PHYS.pruneT<=0){PHYS.pruneT=2;debrisPrune();debrisBatch();}
 PHYS.ms=PHYS.ms*.9+(performance.now()-t0)*.1;}
/* ---------- debris ---------- */
function spawnDebris(m,o){m.traverse(x=>{x.layers.set(0);if(x.isMesh)x.castShadow=true;});m._far=false;
 const gb=m.geometry.boundingBox||(m.geometry.computeBoundingBox(),m.geometry.boundingBox),sc=m.scale;
 const hx=Math.max(.025,(gb.max.x-gb.min.x)/2*sc.x),hy=Math.max(.025,(gb.max.y-gb.min.y)/2*sc.y),hz=Math.max(.025,(gb.max.z-gb.min.z)/2*sc.z);
 const d={m,t:0,kind:o.kind||'panel',hx,hy,hz,b:null,v:V(o.v.x,o.v.y,o.v.z),w:V(o.w.x,o.w.y,o.w.z),rest:false,sink:0,still:0};
 if(PHYS.ready){const R=PHYS.R,p=m.position,q=m.quaternion;d.b=PHYS.world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x,p.y,p.z).setRotation({x:q.x,y:q.y,z:q.z,w:q.w}).setLinvel(d.v.x,d.v.y,d.v.z).setAngvel({x:d.w.x,y:d.w.y,z:d.w.z}).setLinearDamping(.12).setAngularDamping(.35).setCcdEnabled(true));
  PHYS.world.createCollider((d.kind==='wheel'?R.ColliderDesc.cylinder(hy,Math.max(hx,hz)):R.ColliderDesc.cuboid(hx,hy,hz)).setDensity(o.dens||1).setFriction(d.kind==='wheel'?1.1:.7).setRestitution(d.kind==='wheel'?.3:.1),d.b);}
 DEBRIS.push(d);debrisCap();return d;}
function debrisFreeBody(d){if(d.b){if(PHYS.world)PHYS.world.removeRigidBody(d.b);d.b=null;}d.rest=true;}
function debrisDispose(m){scene.remove(m);m.traverse(x=>{if(x.isMesh)x.geometry.dispose();});}
function debrisRemove(i){const d=DEBRIS[i];debrisFreeBody(d);debrisDispose(d.m);DEBRIS.splice(i,1);}
// fallback integrator: gravity, ground and CL contact, settles flat-ish. Good enough for a bumper.
function debrisFallback(d,dt){const p=d.m.position,q=d.m.quaternion;d.v.y-=12*dt;p.addScaledVector(d.v,dt);const wl=d.w.length();if(wl>1e-3){_phQ.setFromAxisAngle(_phA.copy(d.w).divideScalar(wl),wl*dt);q.premultiply(_phQ);}
 _phM.makeRotationFromQuaternion(q);const e=_phM.elements,ext=Math.abs(e[1])*d.hx+Math.abs(e[5])*d.hy+Math.abs(e[9])*d.hz,gy=surfaceY(p.x,p.z,p.y);
 if(p.y-ext<=gy+.002){p.y=gy+ext;if(d.v.y<0)d.v.y*=-.25;d.v.x*=.85;d.v.z*=.85;d.w.multiplyScalar(.82);
  let ax=0,best=0;for(let i=0;i<3;i++){const y=Math.abs(e[1+i*4]);if(y>best){best=y;ax=i;}}_phA.set(e[ax*4],e[ax*4+1],e[ax*4+2]);_phQ.setFromUnitVectors(_phA,_phUp.set(0,Math.sign(_phA.y)||1,0));_phQ2.copy(_phQ).multiply(q);q.slerp(_phQ2,Math.min(1,dt*5));
  if(d.v.lengthSq()<.04&&d.w.lengthSq()<.04)d.rest=true;}
 const c={x:p.x,z:p.z};collide(c,Math.min(.4,Math.max(d.hx,d.hz)),p.y);if(c.x!==p.x||c.z!==p.z){p.x=c.x;p.z=c.z;d.v.x*=-.3;d.v.z*=-.3;}}
function debrisUpdate(dt){let bodies=0;for(let i=DEBRIS.length-1;i>=0;i--){const d=DEBRIS[i];d.t+=dt;const p=d.m.position;
 if(d.b){const t=d.b.translation(),r=d.b.rotation();p.set(t.x,t.y,t.z);d.m.quaternion.set(r.x,r.y,r.z,r.w);bodies++;if(t.y<-5){debrisRemove(i);continue;}}else if(!d.rest&&!d.sink)debrisFallback(d,dt);
 if(!d.sink&&p.y<.7&&inPond(p.x,p.z,.88)){d.sink=1;debrisFreeBody(d);ripple(p.x,p.z,1.2);sSplash(p);}
 if(d.sink){p.y-=dt*.35;d.sink+=dt;if(d.sink>3.5){debrisRemove(i);continue;}}}
 // too many live bodies: oldest sleeping ones become plain meshes (and can be batched)
 if(bodies>DEBRIS_BODIES)for(const d of DEBRIS){if(bodies<=DEBRIS_BODIES)break;if(d.b&&(d.b.isSleeping()||d.t>45)){debrisFreeBody(d);bodies--;}}}
function debrisCount(){let n=DEBRIS.length;for(const b of DBATCH)n+=b.n;return n;}
function debrisCap(){while(debrisCount()>DEBRIS_CAP){if(DBATCH.length){const b=DBATCH.shift();for(const m of b.ms)debrisDispose(m);continue;}let k=DEBRIS.findIndex(d=>d.rest);if(k<0)k=0;debrisRemove(k);}}
function debrisPrune(){const gp=goose.pos;for(let i=DEBRIS.length-1;i>=0;i--){const d=DEBRIS[i];if(d.t>300&&d.rest&&Math.hypot(d.m.position.x-gp.x,d.m.position.z-gp.z)>150)debrisRemove(i);}
 for(let i=DBATCH.length-1;i>=0;i--){const b=DBATCH[i];if(G.t-b.t>300&&Math.hypot(b.x-gp.x,b.z-gp.z)>150){for(const m of b.ms)debrisDispose(m);DBATCH.splice(i,1);}}
 // traffic that has been out of sight for a while quietly gets fixed (somewhere, somehow)
 for(const c of cars)if(c.dmgT&&G.t-c.dmgT>150&&!c.burnt&&!c.burning&&Math.hypot(c.pos.x-gp.x,c.pos.z-gp.z)>90){c.dmgT=0;c.dmg=0;carRepair(c);}}
// settled pieces (no body) get merged per material so a wreck-strewn road doesn't cost a draw call per bolt
function debrisBatch(){const list=DEBRIS.filter(d=>d.rest&&!d.b&&!d.sink);if(list.length<16)return;const grp=new THREE.Group();let x=0,z=0;
 for(const d of list){x+=d.m.position.x;z+=d.m.position.z;d.m.updateMatrix();grp.add(d.m);}
 const ms=mergeStatic(grp);for(const d of list){d.m.traverse(o=>{if(o.isMesh)o.geometry.dispose();});DEBRIS.splice(DEBRIS.indexOf(d),1);}
 DBATCH.push({ms,n:list.length,t:G.t,x:x/list.length,z:z/list.length});}
/* ---------- glass shards: one instanced mesh, ring buffer; they stay on the road until reused ---------- */
const SHARD={n:320,i:0,m:null,a:[],live:0};const _phO=new THREE.Object3D(),_phC=new THREE.Color();
function shardInit(){const m=new THREE.InstancedMesh(new THREE.BoxGeometry(.07,.012,.05),M(0xffffff,{roughness:.12,metalness:.25}),SHARD.n);m.frustumCulled=false;m.castShadow=false;m.receiveShadow=false;
 _phO.position.set(0,-50,0);_phO.scale.setScalar(0);_phO.updateMatrix();for(let i=0;i<SHARD.n;i++){m.setMatrixAt(i,_phO.matrix);m.setColorAt(i,_phC.set(0xffffff));SHARD.a.push({p:V(),v:V(),r:V(),on:false,s:1});}
 m.instanceMatrix.needsUpdate=true;scene.add(m);SHARD.m=m;}
function shardBurst(x,y,z,n,hex,vx,vz,spread=1){if(!SHARD.m)shardInit();for(let k=0;k<n;k++){const i=SHARD.i;SHARD.i=(i+1)%SHARD.n;const s=SHARD.a[i];
 s.p.set(x+rand(-.25,.25)*spread,y+rand(-.1,.15),z+rand(-.25,.25)*spread);s.v.set(vx*.35+rand(-2.5,2.5),rand(1,3.5),vz*.35+rand(-2.5,2.5));s.r.set(rand(0,6),rand(0,6),rand(0,6));s.s=rand(.6,1.5);s.on=true;
 SHARD.m.setColorAt(i,_phC.set(hex).offsetHSL(0,0,rand(-.08,.12)));}SHARD.m.instanceColor.needsUpdate=true;}
function shardUpdate(dt){if(!SHARD.m)return;let ch=false;for(let i=0;i<SHARD.n;i++){const s=SHARD.a[i];if(!s.on)continue;ch=true;s.v.y-=12*dt;s.p.addScaledVector(s.v,dt);s.r.x+=s.v.z*dt*4;s.r.z+=s.v.x*dt*4;
 const gy=Math.max(0,groundY(s.p.x,s.p.z))+.008;if(s.p.y<=gy){s.p.y=gy;if(Math.abs(s.v.y)>1.5){s.v.y*=-.25;s.v.x*=.5;s.v.z*=.5;}else{s.on=false;s.r.x=0;s.r.z=0;}}
 _phO.position.copy(s.p);_phO.rotation.set(s.r.x,s.r.y,s.r.z);_phO.scale.setScalar(s.s);_phO.updateMatrix();SHARD.m.setMatrixAt(i,_phO.matrix);}if(ch)SHARD.m.instanceMatrix.needsUpdate=true;}
/* ---------- car damage ---------- */
// (wx,wz) world impact point, amt ≈ impact speed in m/s, (vx,vz) velocity the loose bits inherit. Returns parts lost.
function carDamage(c,wx,wz,amt,vx,vz){if(!c||!c.parts||c.two||amt<3)return 0;if(c.burning&&!c.exploded){c.fuse=(c.fuse===undefined?9:c.fuse)-amt*.3;if(amt>20)c.fuse=0;}const hd=c.g.rotation.y,cs=Math.cos(hd),sn=Math.sin(hd),dx=wx-c.pos.x,dz=wz-c.pos.z;
 const lx=clamp(dx*cs-dz*sn,-c.W/2-.1,c.W/2+.1),lz=clamp(dx*sn+dz*cs,-c.L/2-.15,c.L/2+.15);c.dmgT=G.t;let lost=0;
 for(const p of c.parts){if(p.off)continue;const d=Math.hypot(Math.max(0,Math.abs(lx-p.x)-p.hx),Math.max(0,Math.abs(lz-p.z)-p.hz)),wgt=clamp(1-d/1.3,0,1);if(wgt<=0)continue;p.hp-=amt*wgt*rand(.8,1.2);
  if(p.hp<=0){partOff(c,p,vx,vz,amt);lost++;}
  else if(p.m&&p.k==='panel'){const k=Math.min(.18-(p.cr||0),amt*wgt*.004);if(k>0){p.cr=(p.cr||0)+k;if(Math.abs(p.z)>c.L/2-.2)p.m.position.z-=Math.sign(p.z)*k;else p.m.position.x-=Math.sign(p.x)*k;p.m.rotation.y+=rand(-.06,.06)*wgt;p.m.rotation.x+=rand(-.05,.05)*wgt;}}}
 dentBody(c,lx,lz,amt);return lost;}
// crumple the body box: vertices near the impact get pushed toward the middle of the car
function dentBody(c,lx,lz,amt){const b=c.body;if(!b)return;const pa=b.geometry.attributes.position;if(!b.userData.p0)b.userData.p0=pa.array.slice();const p0=b.userData.p0;
 const front=Math.abs(lz)/(c.L/2)>Math.abs(lx)/(c.W/2),k=Math.min(.22,amt*.01);
 for(let i=0;i<pa.count;i++){const x=pa.getX(i),z=pa.getZ(i),d=Math.hypot(x-lx,z-lz);if(d>1.15)continue;const f=k*(1-d/1.15)*(.85+.3*((i*7919)%13)/13);
  if(front)pa.setZ(i,Math.sign(p0[i*3+2])*Math.max(Math.abs(p0[i*3+2])-.4,Math.abs(z)-f));else pa.setX(i,Math.sign(p0[i*3])*Math.max(Math.abs(p0[i*3])-.3,Math.abs(x)-f));
  if(pa.getY(i)>0)pa.setY(i,Math.max(p0[i*3+1]-.12,pa.getY(i)-f*.25));}
 pa.needsUpdate=true;b.geometry.computeVertexNormals();b.geometry.computeBoundingSphere();}
function partOff(c,p,vx,vz,amt){p.off=true;p.hp=0;const g=c.g,mine=c===DRV.car;
 if(p.k==='glass'){for(const m of p.ms){m.material=c.burnt?charM:CARMAT.crack;m.updateWorldMatrix(true,false);m.geometry.computeBoundingBox();const bb=m.geometry.boundingBox,ct=bb.getCenter(_phA).applyMatrix4(m.matrixWorld);shardBurst(ct.x,ct.y,ct.z,14,0xbfe3f2,vx,vz,2.2);}
  sNoise(c.pos,{len:.25,type:'highpass',f:3500,vol:.35});if(mine&&G.t-PHYS.toastT>15){PHYS.toastT=G.t;toast('<em>Glass everywhere.</em>You are fine. You are a goose. Geese do not need windshields.','bad');}return;}
 if(p.k==='light'){p.m.visible=false;p.m.updateWorldMatrix(true,false);_phA.setFromMatrixPosition(p.m.matrixWorld);shardBurst(_phA.x,_phA.y,_phA.z,6,p.shard,vx,vz,.6);return;}
 const m=p.k==='virt'?p.make():p.m;if(p.k==='virt'&&p.hole){p.holeM=p.hole();if(c._far)p.holeM.layers.set(1);}p.m=null;if(c.burnt)m.traverse(x=>{if(x.isMesh)x.material=charM;});
 g.updateMatrixWorld(true);scene.attach(m);
 if(p.k==='wheel'){c.lostW=c.lostW||[0,0,0,0];c.lostW[p.wi]=1;if(!c.flat[p.wi]){c.flat[p.wi]=1;c.flatN++;}c.flatT=G.t;tiltCar(c);}
 const cs=Math.cos(g.rotation.y),sn=Math.sin(g.rotation.y);let ox=p.x*cs+p.z*sn,oz=-p.x*sn+p.z*cs;const ol=Math.hypot(ox,oz)||1;ox/=ol;oz/=ol;
 const s=1.5+amt*.1,v={x:vx*.55+ox*s+rand(-1,1),y:(p.up?4.5:2)+amt*.08+rand(0,1.2),z:vz*.55+oz*s+rand(-1,1)};let w;
 if(p.k==='wheel')w={x:v.z/.36*rand(.6,1),y:rand(-1,1),z:-v.x/.36*rand(.6,1)};else{const sp=2+amt*.25;w={x:rand(-1,1)*sp,y:rand(-1,1)*sp,z:rand(-1,1)*sp};}
 c._physOff=G.t+.6;spawnDebris(m,{v,w,kind:p.k==='wheel'?'wheel':'panel',dens:p.k==='wheel'?3:1});PHYS.lost++;
 if(mine&&G.t-PHYS.toastT>15){PHYS.toastT=G.t;toast(p.k==='wheel'?'<em>A wheel has left.</em>It did not say goodbye.':'<em>Part of your car is now road.</em>You keep driving. The car keeps going. Mostly.','bad');}}
// fire or explosion: a few panels go up, the glass and lights go out
function carBlow(c,n,up=10){if(!c.parts)return;const left=c.parts.filter(p=>!p.off&&(p.k==='virt'||p.k==='glass'||p.k==='light'||(p.k==='panel'&&Math.random()<.5)));let k=0;
 for(const p of left.sort(()=>Math.random()-.5)){if(p.k==='virt'||p.k==='panel'){if(k>=n)continue;k++;}partOff(c,p,rand(-2,2),rand(-2,2),up);}if(k)G.shake=Math.max(G.shake||0,.3);}
function unflat(c){const L=c.lostW;c.flat=c.flat.map((f,i)=>L&&L[i]?1:0);c.flatN=c.flat.reduce((a,b)=>a+b,0);c.wheels.forEach((w,i)=>{if(!(L&&L[i]))w.m.scale.x=1;});tiltCar(c);}
// put a car back together (car wash, off-screen traffic). Debris already on the road stays there.
function carRepair(c){if(!c.parts||c.burnt)return 0;let n=0;for(const p of c.parts){if(!p.off&&p.hp>=p.hp0&&!p.cr)continue;if(p.off)n++;p.hp=p.hp0;
  if(p.k==='glass'){for(const m of p.ms)m.material=p.glassMat;}else if(p.k==='light'){p.m.visible=true;}
  else if(p.off){if(p.holeM){c.g.remove(p.holeM);p.holeM.geometry.dispose();p.holeM=null;}if(p.k!=='virt'){p.m=p.make();p.m.castShadow=true;if(p.k==='wheel')c.wheels[p.wi].m=p.m;}}
  else if(p.m&&p.pos0){p.m.position.copy(p.pos0);p.m.rotation.copy(p.rot0);}p.off=false;p.cr=0;}
 if(c.lostW){c.lostW=null;unflat(c);}const b=c.body;if(b&&b.userData.p0){b.geometry.attributes.position.array.set(b.userData.p0);b.geometry.attributes.position.needsUpdate=true;b.geometry.computeVertexNormals();}
 if(c._far)c.g.traverse(o=>o.layers.set(1));return n;}
// which parked car owns the collision box at (x,z)?
function carAt(x,z,not){for(const o of PARKED){const b=o.col;if(o===not||!b||b.h<=0)continue;if(x>b.x0-.35&&x<b.x1+.35&&z>b.z0-.35&&z<b.z1+.35)return o;}return null;}
/* ---------- ragdolls ----------
   Visual only: gameplay state (n.state 'hurt', HURT, paramedics, n.treated) is unchanged. A person becomes 10 bodies
   that drive the existing joint groups of makeHuman; when they stop moving they blend into the normal lying-down pose.
   Ragdoll parts don't collide with each other (collision group 2). */
const RAGS=new Set();const RAG_GROUP=(0x0002<<16)|0xfffd,RAG_MAX=8;
const _rgP=new THREE.Vector3(),_rgQ=new THREE.Quaternion(),_rgS=new THREE.Vector3(),_rgM=new THREE.Matrix4(),_rgI=new THREE.Matrix4();
// bone order: root, hipL, kneeL, hipR, kneeR, shL, elbowL, shR, elbowR, head. Parents always come first.
function ragBones(h){const L=h.legs,A=h.arms;return [h.root,L[0].hip,L[0].knee,L[1].hip,L[1].knee,A[0].sh,A[0].el,A[1].sh,A[1].el,h.head];}
// collider per bone, in the bone's own frame: [kind, a, b, c, offset x, y, z]
const RAG_SHAPE=[['box',.19,.36,.12,0,1.2,0],['cap',.17,.075,0,0,-.23,0],['cap',.16,.06,0,0,-.25,0],['cap',.17,.075,0,0,-.23,0],['cap',.16,.06,0,0,-.25,0],
 ['cap',.1,.055,0,0,-.155,0],['cap',.12,.045,0,0,-.18,0],['cap',.1,.055,0,0,-.155,0],['cap',.12,.045,0,0,-.18,0],['ball',.13,0,0,0,.02,0]];
// joints: [child, parent, type, limits]. Knees bend back (+x), elbows bend forward (-x).
const RAG_JOINT=[[1,0,'s'],[2,1,'r',[-.05,2.3]],[3,0,'s'],[4,3,'r',[-.05,2.3]],[5,0,'s'],[6,5,'r',[-2.3,.05]],[7,0,'s'],[8,7,'r',[-2.3,.05]],[9,0,'s']];
function ragdollNPC(n,vx,vy,vz){if(!PHYS.ready||n.rag||!n.h||!n.h.legs||G.prison||INSIDE)return false;
 if(RAGS.size>=RAG_MAX){const old=[...RAGS].sort((a,b)=>b.rag.t-a.rag.t)[0];ragEnd(old,true);}
 const R=PHYS.R,w=PHYS.world,h=n.h;h.g.updateMatrixWorld(true);const s=h.g.scale.x,bones=ragBones(h),bodies=[],rest=bones.map((b,i)=>i?b.position.clone():V(0,0,0));
 const sp=Math.hypot(vx,vz)||1,ax=-vz/sp,az=vx/sp,spin=Math.min(9,sp*.45);
 for(let i=0;i<bones.length;i++){bones[i].matrixWorld.decompose(_rgP,_rgQ,_rgS);const sh=RAG_SHAPE[i],k=i>=1&&i<=4?1.2:i===9?.8:1;
  const b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(_rgP.x,_rgP.y,_rgP.z).setRotation({x:_rgQ.x,y:_rgQ.y,z:_rgQ.z,w:_rgQ.w}).setLinvel(vx*k,vy*(i===9?1.1:1),vz*k).setLinearDamping(.08).setAngularDamping(.8).setCcdEnabled(i===0));
  if(i===0)b.setAngvel({x:-ax*spin,y:rand(-1.5,1.5),z:-az*spin},true);
  const cd=sh[0]==='box'?R.ColliderDesc.cuboid(sh[1]*s,sh[2]*s,sh[3]*s):sh[0]==='cap'?R.ColliderDesc.capsule(sh[1]*s,sh[2]*s):R.ColliderDesc.ball(sh[1]*s);
  w.createCollider(cd.setTranslation(sh[4]*s,sh[5]*s,sh[6]*s).setDensity(i===0?1.4:1).setFriction(.9).setRestitution(.05).setCollisionGroups(RAG_GROUP),b);bodies.push(b);}
 const joints=[];for(const [c,p,t,lim] of RAG_JOINT){const a1=bones[c].position.clone().multiplyScalar(s),a2={x:0,y:0,z:0};
  const jd=t==='s'?R.JointData.spherical({x:a1.x,y:a1.y,z:a1.z},a2):R.JointData.revolute({x:a1.x,y:a1.y,z:a1.z},a2,{x:1,y:0,z:0});
  const j=w.createImpulseJoint(jd,bodies[p],bodies[c],true);if(lim)j.setLimits(lim[0],lim[1]);joints.push(j);}
 n.rag={bodies,joints,bones,rest,t:0,still:0,s};n.ragBlend=null;n.knockT=0;RAGS.add(n);return true;}
// copy body transforms onto the bone groups (world → each bone's local, parents first)
function ragApply(n){const r=n.rag;r.bones[0].parent.updateMatrixWorld(true);
 for(let i=0;i<r.bones.length;i++){const b=r.bones[i],bd=r.bodies[i],t=bd.translation(),q=bd.rotation();_rgM.compose(_rgP.set(t.x,t.y,t.z),_rgQ.set(q.x,q.y,q.z,q.w),_rgS.setScalar(r.s));
  _rgI.copy(b.parent.matrixWorld).invert();_rgM.premultiply(_rgI);_rgM.decompose(b.position,b.quaternion,_rgS);b.updateMatrixWorld(true);}}
function ragEnd(n,blend){const r=n.rag;if(!r)return;const h=n.h;
 if(blend&&PHYS.world){const pel=r.bodies[0].translation(),hd=r.bodies[9].translation();let hx=hd.x-pel.x,hz=hd.z-pel.z;const hl=Math.hypot(hx,hz);
  if(hl>.2){hx/=hl;hz/=hl;n.rot=Math.atan2(-hx,-hz);}else{hx=-Math.sin(n.rot);hz=-Math.cos(n.rot);}
  // the lying pose has the feet at the group origin and the head toward local -z
  const p={x:pel.x-hx*.75*r.s,z:pel.z-hz*.75*r.s};collide(p,.28,0);n.pos.x=p.x;n.pos.z=p.z;n.pos.y=Math.max(0,surfaceY(p.x,p.z,.5));
  h.g.position.copy(n.pos);h.g.rotation.y=n.rot;ragApply(n);n.ragBlend={t:0,q:r.bones.map(b=>b.quaternion.clone()),p:r.bones.map(b=>b.position.clone()),rest:r.rest};}
 if(PHYS.world){for(const j of r.joints)PHYS.world.removeImpulseJoint(j,true);for(const b of r.bodies)PHYS.world.removeRigidBody(b);}
 n.rag=null;RAGS.delete(n);if(!blend){r.bones.forEach((b,i)=>{b.position.copy(r.rest[i]);b.rotation.set(0,0,0);});}}
function ragUpdate(dt){for(const n of RAGS){const r=n.rag;r.t+=dt;if(n.state!=='hurt'||n.active===false){ragEnd(n,false);continue;}
 ragApply(n);const pel=r.bodies[0].translation();n.pos.x=pel.x;n.pos.z=pel.z;if(n.stars)n.stars.visible=false;
 let mx=0;for(const b of r.bodies){const v=b.linvel();mx=Math.max(mx,v.x*v.x+v.y*v.y+v.z*v.z);}r.still=mx<.16?r.still+dt:0;
 if(pel.y<-3||r.still>.8||r.t>7)ragEnd(n,pel.y>-3);}}
// called by the NPC loop after animHuman: ease from the final ragdoll pose into the animated one
function ragBlendStep(n,dt){const B=n.ragBlend;B.t+=dt;const k=Math.min(1,B.t/.45),e=k*k*(3-2*k);const bones=ragBones(n.h);
 for(let i=0;i<bones.length;i++){const b=bones[i];_rgQ.copy(b.quaternion);b.quaternion.copy(B.q[i]).slerp(_rgQ,e);_rgP.copy(b.position);b.position.copy(B.p[i]).lerp(_rgP,e);}if(k>=1)n.ragBlend=null;}
function ragPrep(n){const B=n.ragBlend;if(!B)return;ragBones(n.h).forEach((b,i)=>{b.position.copy(B.rest[i]);b.rotation.set(0,0,0);});}
function hurtStars(n){if(n.stars)return;n.stars=new THREE.Group();for(let i=0;i<3;i++){mesh(new THREE.OctahedronGeometry(.06,0),new THREE.MeshBasicMaterial({color:0xffe14d}),Math.cos(i*2.1)*.25,0,Math.sin(i*2.1)*.25,n.stars,false);}scene.add(n.stars);}
// knocked over by something that isn't a car: explosions, heavy thrown things, very loud honks
function blastNPC(n,x,z,pw,why){if(n.active===false||n.state==='hurt'||n.role==='kid'||n.role==='animal'||n.sit||n.rag)return false;const dx=n.pos.x-x,dz=n.pos.z-z,d=Math.hypot(dx,dz)||1;
 n.state='hurt';n.stateT=60;n.treated=false;n.knockT=0;n.hop=.3;n.sayCD=0;say(n,'hit',true);if(n.carry)dropFrom(n);HURT.add(n);hurtStars(n);
 if(!ragdollNPC(n,dx/d*pw,pw*.55+1,dz/d*pw)){n.knock=V(dx/d*pw*.4,0,dz/d*pw*.4);n.knockT=.5;}
 chaos(15,why||`Knocked ${n.name} off their feet`,n.pos);if(n.id==='dale')chadShame('hit');return true;}
/* the goose: one tumbling body, wings flailing, head flopping. Then it gets up, slightly ashamed. */
function gooseRagdoll(vx,vy,vz){if(!PHYS.ready||goose.rag||G.prison||INSIDE)return false;const R=PHYS.R,w=PHYS.world,p=goose.pos,h=goose.h;
 const b=w.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(p.x,p.y+.05,p.z).setRotation({x:0,y:Math.sin(h/2),z:0,w:Math.cos(h/2)}).setLinvel(vx,vy,vz).setAngvel({x:rand(-7,7),y:rand(-4,4),z:rand(-7,7)}).setLinearDamping(.1).setAngularDamping(.6).setCcdEnabled(true));
 w.createCollider(R.ColliderDesc.cuboid(.19,.2,.3).setTranslation(0,.36,0).setFriction(.8).setRestitution(.3).setCollisionGroups(RAG_GROUP),b);
 w.createCollider(R.ColliderDesc.ball(.11).setTranslation(0,.75,.32).setDensity(.4).setCollisionGroups(RAG_GROUP),b);
 goose.rag={b,t:0,still:0};goose.vy=0;goose.push.set(0,0,0);return true;}
function gooseRagUpdate(dt){const r=goose.rag,g=goose;r.t+=dt;if(G.prison||INSIDE||!PHYS.world){gooseRagEnd(false);return;}
 const t=r.b.translation(),v=r.b.linvel();g.pos.set(t.x,t.y,t.z);g.speed=0;g.air=true;g.sit=false;
 r.still=(v.x*v.x+v.y*v.y+v.z*v.z)<.2?r.still+dt:0;if((r.still>.5&&r.t>1.6)||r.t>4.5||t.y<-3)gooseRagEnd(t.y>-3);}
function gooseRagEnd(place){const r=goose.rag;goose.rag=null;if(!r)return;
 if(place){const t=r.b.translation(),q=r.b.rotation();_rgQ.set(q.x,q.y,q.z,q.w);_rgP.set(0,0,1).applyQuaternion(_rgQ);if(Math.hypot(_rgP.x,_rgP.z)>.2)goose.h=Math.atan2(_rgP.x,_rgP.z);
  const p={x:t.x,z:t.z};collide(p,.3,0);goose.pos.set(p.x,surfaceY(p.x,p.z,t.y+.5),p.z);puff(goose.pos,6);}
 if(PHYS.world&&r.b)PHYS.world.removeRigidBody(r.b);goose.air=false;goose.vy=0;goose.speed=0;goose.push.set(0,0,0);GZ.g.rotation.set(0,goose.h,0);}
function gooseRagAnim(dt){const r=goose.rag,t=r.b.translation(),q=r.b.rotation();GZ.g.position.set(t.x,t.y,t.z);GZ.g.quaternion.set(q.x,q.y,q.z,q.w);
 if(GLB.ok){glbPlay('Flap');GLB.actions.Flap.timeScale=2.6;GLB.mixer.update(dt);GLB.root.position.y=0;GLB.root.rotation.z=0;const H=GLB.bones.Head,f=Math.max(0,1-r.t/3);if(H){H.rotation.x+=Math.sin(G.t*19)*.6*f;H.rotation.z+=Math.sin(G.t*13+1)*.5*f;}}
 else{const wv=Math.sin(G.t*30)*.6;GZ.wings[0].rotation.z=-(1.2+wv);GZ.wings[1].rotation.z=1.2+wv;}}
/* ---------- collisions ---------- */
/* collision grid: CL is scanned per 8 m cell instead of all of it every time */
const CLG={n:-1,dirty:true,cells:new Map(),big:[],stamp:0};
function clgBuild(){CLG.cells.clear();CLG.big.length=0;for(const c of CL){const ix0=Math.floor(c.x0/8),ix1=Math.floor(c.x1/8),iz0=Math.floor(c.z0/8),iz1=Math.floor(c.z1/8);if((ix1-ix0+1)*(iz1-iz0+1)>300){CLG.big.push(c);continue;}
  for(let ix=ix0;ix<=ix1;ix++)for(let iz=iz0;iz<=iz1;iz++){const k=ix*65536+iz;let a=CLG.cells.get(k);if(!a)CLG.cells.set(k,a=[]);a.push(c);}}CLG.n=CL.length;CLG.dirty=false;}
const _clq=[];
function collide(p,r,y,car){if(CLG.n!==CL.length||CLG.dirty)clgBuild();const st=++CLG.stamp;_clq.length=0;for(const c of CLG.big)_clq.push(c);
 for(let ix=Math.floor((p.x-r)/8);ix<=Math.floor((p.x+r)/8);ix++)for(let iz=Math.floor((p.z-r)/8);iz<=Math.floor((p.z+r)/8);iz++){const a=CLG.cells.get(ix*65536+iz);if(a)for(const c of a){if(c._s===st)continue;c._s=st;_clq.push(c);}}
 for(const c of _clq){if(c.h<=0)continue;const cx=clamp(p.x,c.x0,c.x1),cz=clamp(p.z,c.z0,c.z1);if(y>colTop(c,cx,cz)-.3)continue;const dx=p.x-cx,dz=p.z-cz,dd=dx*dx+dz*dz;if(dd>=r*r)continue;
 if(car&&c.knock&&Math.max(car.v||0,Math.abs(car.sp||0))>2.2){knockProp(c,car);continue;}
 if(dd>1e-8){const d=Math.sqrt(dd);p.x=cx+dx/d*r;p.z=cz+dz/d*r;}else{const l=p.x-c.x0,rr=c.x1-p.x,t=p.z-c.z0,b=c.z1-p.z,m=Math.min(l,rr,t,b);if(m===l)p.x=c.x0-r;else if(m===rr)p.x=c.x1+r;else if(m===t)p.z=c.z0-r;else p.z=c.z1+r;}}
 if(p.x<500&&p.x>-500){p.x=clamp(p.x,-EDGE_X-8,EDGE_X+8);p.z=clamp(p.z,-EDGE_Z-8,EDGE_Z+8);}}

/* ---------- knocking things over ---------- */
const KNOCKED=[];const _kq=new THREE.Quaternion(),_km=new THREE.Matrix4(),_km2=new THREE.Matrix4(),_kax=new THREE.Vector3();
function knockProp(c,car){if(c.down)return;c.down=true;c.h=-1;const K=c.knock;const sp=Math.max(car.v||0,Math.abs(car.sp||0));let dx=Math.sin(car.hd!==undefined?car.hd:Math.atan2(car.dir.x,car.dir.z)),dz=Math.cos(car.hd!==undefined?car.hd:Math.atan2(car.dir.x,car.dir.z));if((car.sp||0)<0){dx=-dx;dz=-dz;}
 const k={c,K,t:0,dx,dz,sp,back:G.t+150};
 if(K.meshes){const pv=new THREE.Group();pv.position.set(K.x,0,K.z);scene.add(pv);for(const m of K.meshes)pv.attach(m);K.group=pv;K.meshes=null;}
 if(K.group){k.q0=K.group.quaternion.clone();k.p0=K.group.position.clone();}
 if(K.inst){k.m0=K.inst.map(r=>{const m=new THREE.Matrix4();(r.d.im||r.d).getMatrixAt(r.i,m);return m;});k.rnd=K.inst.map(()=>[rand(-.6,.6),rand(.6,1.3),rand(-.5,.5)]);}
 KNOCKED.push(k);if(car.sp!==undefined)car.sp*=.86;else car.v*=.86;
 sNoise(V(K.x,1,K.z),{len:.25,type:'bandpass',f:K.what==='a picket fence'?900:1600,q:1.2,vol:.45,a:.002});if(K.what!=='a picket fence')sTone(V(K.x,1,K.z),420,160,.35,'triangle',.12);puff(V(K.x,.4,K.z),5,0xd8d2c6);
 if(car===DRV.car){chaos(K.what==='a picket fence'?2:4,'Ran over '+K.what,V(K.x,0,K.z));G.shake=Math.max(G.shake||0,.15);}}
function knockUpdate(dt){for(let i=KNOCKED.length-1;i>=0;i--){const k=KNOCKED[i],K=k.K;k.t+=dt;const f=Math.min(1,k.t/.55),ang=f*f*1.48,slide=Math.min(.9,k.t*2.2)*Math.min(1,k.sp/8);_kax.set(k.dz,0,-k.dx).normalize();_kq.setFromAxisAngle(_kax,ang);
  if(K.group&&k.t<.8){K.group.quaternion.copy(k.q0).premultiply(_kq);K.group.position.set(k.p0.x+k.dx*slide,0,k.p0.z+k.dz*slide);}
  if(K.inst&&k.t<.8){K.inst.forEach((r,j)=>{const im=r.d.im||r.d;if(!im.setMatrixAt)return;const rr=k.rnd[j];const a=K.spread?ang*rr[1]:ang;_kq.setFromAxisAngle(_kax,a);
    const sx=K.spread?rr[0]*slide:0,sz=K.spread?rr[2]*slide:0;_km.makeTranslation(-K.x,0,-K.z);_km2.makeRotationFromQuaternion(_kq).premultiply(new THREE.Matrix4().makeTranslation(K.x+k.dx*slide*(K.spread?1.4:1)+sx,0,K.z+k.dz*slide*(K.spread?1.4:1)+sz));_km2.multiply(_km).multiply(k.m0[j]);im.setMatrixAt(r.i,_km2);im.instanceMatrix.needsUpdate=true;});}
  // Public Works puts it back once you're well away
  if(G.t>k.back&&Math.hypot(goose.pos.x-K.x,goose.pos.z-K.z)>55){if(K.group){K.group.quaternion.copy(k.q0);K.group.position.copy(k.p0);}if(K.inst)K.inst.forEach((r,j)=>{const im=r.d.im||r.d;if(im.setMatrixAt){im.setMatrixAt(r.i,k.m0[j]);im.instanceMatrix.needsUpdate=true;}});k.c.h=k.c.h0;k.c.down=false;KNOCKED.splice(i,1);}}}
// cars shove loose things (trash cans, chairs, cones, groceries) out of the way
function carBumpObjs(c){const sp=Math.max(c.v||0,Math.abs(c.sp||0));if(sp<2||c.g.visible===false)return;const fx=c.dir?c.dir.x:Math.sin(c.hd),fz=c.dir?c.dir.z:Math.cos(c.hd);
 for(const o of OBJS){if(o.gone||o.heldBy||o.pos.y>1.2)continue;const rx=o.pos.x-c.pos.x,rz=o.pos.z-c.pos.z;if(Math.abs(rx)>c.L||Math.abs(rz)>c.L)continue;const al=rx*fx+rz*fz,lt=rx*fz-rz*fx;if(Math.abs(al)>c.L/2+o.r||Math.abs(lt)>c.W/2+o.r)continue;
  if(o.bumpT&&G.t<o.bumpT)continue;o.bumpT=G.t+.4;o.rest=false;const side=Math.sign(lt)||1;o.vel.set(fx*sp*.9+fz*side*sp*.35,1.5+sp*.18,fz*sp*.9-fx*side*sp*.35);o.spin=rand(-8,8);
  if((o.kind==='trashcan'||o.kind==='paintcan'||o.kind==='grill')&&!o.tipped&&typeof tipCan==='function')tipCan(o,Math.atan2(fx,fz));}}
/* ---------- goose update ---------- */
function gooseUpdate(dt){if(goose.rag){gooseRagUpdate(dt);return;}if(DRV.car){driveUpdate(dt);return;}const g=goose,k=keys;const input=!(G.cut>0)&&!(G.prison&&G.prison.inBin);
 const turn=input?((k.KeyA||k.ArrowLeft?1:0)-(k.KeyD||k.ArrowRight?1:0)):0;
 const fw=input&&(k.KeyW||k.ArrowUp),bk=input&&(k.KeyS||k.ArrowDown);
 if((turn||fw||bk)&&g.sit)standUp();
 const sprint=input&&(k.ShiftLeft||k.ShiftRight)&&fw&&!g.tired&&!g.crouch;G.chefT=Math.max(0,(G.chefT||0)-dt);
 if(sprint&&Math.abs(g.speed)>2){g.stam-=22*dt*(EQ('cap')?.75:1)*(1+bagMass()*.05)/(1+.07*skLv('stamina'));if(!g.swim)skXP('stamina',dt*.35);if(g.stam<=0){g.stam=0;g.tired=true;toast('<em>Winded.</em>Out of stamina.','bad');}}else g.stam=Math.min(100,g.stam+(g.sit?25:13)*dt*(1+.05*skLv('stamina'))*(EQ('headphones')?2:1)*(has('swole')?1.5:1)*(LF.hunger<20?.5:1));
 if(g.tired&&g.stam>30)g.tired=false;
 g.h+=turn*(g.swim?2:2.7)*dt*(EQ('skates')&&!g.swim?.6:1);
 if(locked&&fw&&!turn&&G.t-cam.lastMouse<3){const tr=cam.yaw*Math.min(1,4*dt);g.h+=tr;cam.yaw-=tr;}
 G.fireT=Math.max(0,(G.fireT||0)-dt);if(G.fireT>0&&Math.random()<dt*12)puff(V(g.pos.x+fwd().x*.6,g.pos.y+.6,g.pos.z+fwd().z*.6),1,0xff5a2a);
 const mul=bagMul()*lifeSpeedMul()*(EQ('sneakers')?1.25:1)*(EQ('skates')?1.6:1)*(G.chefT>0?1.35:1)*(G.fireT>0?1.45:1);
 let tgt=0;if(fw)tgt=(sprint?5.7*(EQ('cowboy')?1.1:1):g.crouch&&!EQ('hoodie')?1.3:2.5)*mul;if(bk)tgt=-1.1;if(g.holding&&(g.holding.mass||0)>=1&&Math.abs(g.speed)>1)skXP('strength',dt*.08);if(g.crouch&&Math.abs(g.speed)>.4&&NPCS.some(n=>n.active!==false&&dist(n.pos,g.pos)<7))skXP('stealth',dt*.15);if(g.swim){tgt*=1+.05*skLv('swimming');if(Math.abs(g.speed)>.5)skXP('swimming',dt*.2);}if(g.swim)tgt*=(sprint?.62:.8)*(EQ('goggles')?1.6:1)*(EQ('snorkel')?1.3:1)/(EQ('skates')?1.6:1);if(g.sit||g.eatT>0||G.sawing)tgt=0;
 g.speed=approach(g.speed,tgt,(Math.abs(tgt)>Math.abs(g.speed)?7:10)*dt);
 const f=fwd();g.pos.x+=(f.x*g.speed+g.push.x)*dt;g.pos.z+=(f.z*g.speed+g.push.z)*dt;g.push.multiplyScalar(Math.exp(-4*dt));
 let gy=surfaceY(g.pos.x,g.pos.z,g.pos.y);g.jet=false;g.onCar=null;
 for(const c of cars){const rx=g.pos.x-c.pos.x,rz=g.pos.z-c.pos.z,al=rx*c.dir.x+rz*c.dir.z,lt=rx*c.dir.z-rz*c.dir.x;if(Math.abs(al)<c.L/2-.15&&Math.abs(lt)<c.W/2-.05&&g.pos.y>=c.roofY-.45){g.onCar=c;if(c.roofY>gy)gy=c.roofY;g.pos.x+=c.dir.x*c.v*dt;g.pos.z+=c.dir.z*c.v*dt;}}
 if(g.onCar&&!g.air&&g.onCar.v>1){g.rideT=(g.rideT||0)+dt;if(g.rideT>.5&&!g.rideAnn){g.rideAnn=1;chaos(6,'Rode on top of a moving car',g.pos);g.onCar.sayCD=0;sayText(g.onCar,pick(['Is there a GOOSE on my roof?!','Get OFF my car!','Honey, there is a goose on the car.']),true);}}else if(!g.onCar){g.rideT=0;g.rideAnn=0;}
 if(g.air){g.vy-=14*dt;const holdS=k.Space&&input;
  if(EQ('jetpack')&&holdS&&g.fuel>0&&g.flaps>=1&&g.airT>.18){g.vy=Math.min(g.vy+30*dt,4.2);g.fuel-=dt;g.jet=true;if(Math.random()<dt*20)puff(V(g.pos.x,g.pos.y-.4,g.pos.z),1,0x888888);if(!g.jetSnd||G.t-g.jetSnd>.25){g.jetSnd=G.t;sNoise(g.pos,{len:.3,type:'lowpass',f:700,vol:.35});}}
  const glide=EQ('propeller')?-.45:EQ('cape')?-.8:-1.3;if((holdS||k.KeyG)&&g.vy<glide)g.vy=glide;g.airT=(g.airT||0)+dt;
  g.pos.y+=g.vy*dt;if(g.pos.y<=gy&&g.vy>0)g.pos.y=gy;else if(g.pos.y<=gy){g.pos.y=gy;g.air=false;g.vy=0;g.flaps=0;g.airT=0;g.fuel=3;if(gy<0){sSplash(g.pos);ripple(g.pos.x,g.pos.z,1.5);}
   const pl=PLAT.find(p=>p.car&&g.pos.x>p.x0&&g.pos.x<p.x1&&g.pos.z>p.z0&&g.pos.z<p.z1&&Math.abs(p.y-gy)<.05);if(pl)carAlarm(pl.car);}}
 else{g.fuel=3;if(g.pos.y>gy+.25){g.air=true;g.vy=0;g.airT=0;}else g.pos.y=lerp(g.pos.y,gy,1-Math.exp(-14*dt));}
 collide(g.pos,.32,g.pos.y);
 if(input&&(fw||g.air)&&!g.swim){const f2=fwd();for(const c of CL){if(c.h<=0||c.noStand)continue;const cx=clamp(g.pos.x,c.x0,c.x1),cz=clamp(g.pos.z,c.z0,c.z1);const dx=cx-g.pos.x,dz=cz-g.pos.z,d=Math.hypot(dx,dz);if(d>.42||d<1e-4||(dx*f2.x+dz*f2.z)/d<.45)continue;const t=colTop(c,cx,cz);const rise=t-g.pos.y;if(rise<=.05||rise>(g.air?1.6:.95))continue;
  g.pos.x=cx+f2.x*.3;g.pos.z=cz+f2.z*.3;g.pos.y=colTop(c,clamp(g.pos.x,c.x0,c.x1),clamp(g.pos.z,c.z0,c.z1))+.02;g.air=false;g.vy=0;g.flaps=0;g.flapT=.3;sFlap();if(t>2.8&&G.t>(G.roofTip||0)){G.roofTip=G.t+60;chaos(2,'Climbed onto a roof',g.pos);}break;}}
 const sw=(inPond(g.pos.x,g.pos.z,.93)||!!inPool(g.pos.x,g.pos.z))&&!g.air;if(sw&&!g.lastSwim){sSplash(g.pos);ripple(g.pos.x,g.pos.z,1.6);if(g.holding&&!g.holding.food){}}g.lastSwim=sw;g.swim=sw;
 if(g.swim&&Math.abs(g.speed)>.4&&Math.random()<dt*3)ripple(g.pos.x-f.x*.4,g.pos.z-f.z*.4,.7);
 g.hidden=!!INSIDE||!!inGarage(g.pos.x,g.pos.z)||HEDGES.some(h=>g.pos.x>h.x0&&g.pos.x<h.x1&&g.pos.z>h.z0&&g.pos.z<h.z1)||(EQ('ninja')&&g.crouch&&Math.abs(g.speed)<.3&&!g.air);if(HELI.on&&HELI.fed&&g.hidden&&!g.swim){g.hidden=false;if(!G.heliTip){G.heliTip=1;toast('<em>Searchlight.</em>The helicopter can see you in the hedges. Hide in the pond.','bad');}}
 // sawing
 if(G.sawing){const s=G.sawing;if(!g.holding||g.holding.kind!=='chainsaw'||Math.hypot(s.t.x-g.pos.x,s.t.z-g.pos.z)>2.6){G.sawing=null;}else{s.time+=dt*s.sc;g.peckT=.2;if(Math.random()<dt*25)puff(V(s.t.x,.6,s.t.z),1,0xd8b07a);if(s.time>1.4){fellTree(s.t,Math.atan2(s.t.x-g.pos.x,s.t.z-g.pos.z));G.sawing=null;}}}
 // paint
 if(!g.air&&!g.swim)for(const p of PUD){if(Math.hypot(p.x-g.pos.x,p.z-g.pos.z)<p.r*.9){if(!g.paint||g.paint.c!==p.c||g.paint.t<5){if(!g.paint||g.paint.t<=0)toast('<em>Paint.</em>You’re leaving footprints.');}g.paint={c:p.c,t:EQ('boots')?40:14};}}
 if(g.paint&&g.paint.t>0){g.paint.t-=dt;if(!g.air&&!g.swim&&Math.abs(g.speed)>.3){g.stepD=(g.stepD||0)+Math.abs(g.speed)*dt;if(g.stepD>.3){g.stepD=0;g.stepS=-(g.stepS||1);const f2=fwd();addPrint(g.pos.x+f2.z*.1*g.stepS,g.pos.z-f2.x*.1*g.stepS,g.h,g.paint.c);P.prints++;if(P.prints>=40)complete('paint');if(P.prints===25)post('Westhaven Neighbors (Admin)','There are little painted footprints all over the sidewalk. Webbed ones.');}}}
 g.inStore=inStore(g.pos.x,g.pos.z);
 g.peckT=Math.max(0,g.peckT-dt);g.honkT=Math.max(0,g.honkT-dt);g.hissT=Math.max(0,g.hissT-dt);g.eatT=Math.max(0,g.eatT-dt);g.flapT=Math.max(0,g.flapT-dt);
 if(qDown>=0&&!longDone&&G.t-qDown>.4){longDone=true;doHonk(2);}
 // sleep
 if(g.sit){g.sleepT=(g.sleepT||0)+dt;const inNest=Math.hypot(g.pos.x-NEST.x,g.pos.z-NEST.z)<1.6||(G.prison&&prisonInBed())||reInBed();if(inNest&&g.sleepT>3&&!g.sleep){g.sleep=true;toast(`<em>Zzz.</em>Sleeping. Speed up time with the clock buttons or ${relabel('<span class="kbd">=</span>')} / ${relabel('<span class="kbd">-</span>')}.`);}}
 // idle personality
 const moving=Math.abs(g.speed)>.2||turn||g.air;
 if(moving||g.peckT||g.honkT||g.hissT){g.idleT=0;g.idle=null;}else{g.idleT+=dt;if(!g.idle&&g.idleT>3.5&&!g.sit&&Math.random()<dt*.6){g.idle=pick(['look','preen','shake','graze','stretch','honklet']);g.idleT2=g.idle==='preen'?2.4:g.idle==='graze'?2:1.4;if(g.idle==='honklet'){sHonk(.12,.3);g.honkT=.2;}if(g.idle==='shake')puff(g.pos,2);}
  if(g.idle){g.idleT2-=dt;if(g.idleT2<=0){g.idle=null;g.idleT=rand(0,2);}}}
 // traffic blocking / store / mission checks
 const ty=G.t;
 // nest deliveries
 for(const o of OBJS){if(o.gone||o.heldBy)continue;if(Math.hypot(o.pos.x-NEST.x,o.pos.z-NEST.z)<1.5){if(o.owner==='ed'&&o.kind==='sandwich')complete('sandwich');if(o.deco&&!P.home.has(o.name)){P.home.add(o.name);toast(`<em>Nest</em>${esc(o.name)} added to your collection (${Math.min(P.home.size,3)}/3)`);if(P.home.size>=3)complete('home');}if(o===NAMES.hat)complete('hat');if(o===NAMES.ehat)complete('conductor');if(o.kind==='mailbag')complete('mail');if(o.kind==='wafers')complete('line');if(o.kind==='burrito'&&!P.burritoSeen)complete('burrito');}}
 if(g.holding){const o=g.holding;const inNest=Math.hypot(g.pos.x-NEST.x,g.pos.z-NEST.z)<1.4;if(inNest&&o===NAMES.hat)complete('hat');if(inNest&&o===NAMES.ehat)complete('conductor');if(inNest&&o.kind==='mailbag')complete('mail');if(inNest&&o.kind==='wafers')complete('line');if(inNest&&o.kind==='burrito'){if(!P.burritoSeen)complete('burrito');else if(!G.burTip){G.burTip=1;toast('<em>Seen.</em>Gary or a camera saw you with the burrito. Let him take it back, then try again.','bad');}}if(inNest&&o.owner==='ed'&&o.kind==='sandwich')complete('sandwich');
  if(o.product&&o.fromStore&&!g.inStore&&g.pos.z<36.6&&!o.outCounted){o.outCounted=true;chaos(9,`Shoplifted ${o.name}`,g.pos);if(!P.groc.has(o.name)){P.groc.add(o.name);if(P.groc.size>=4)complete('grocery');}}}
 for(const o of OBJS)if(o.kind==='burrito'&&o.rest&&!o.heldBy&&dist(o.pos,o.home)<.5){P.burritoSeen=false;G.burTip=0;}
 for(const o of OBJS)if(o.product&&o.heldBy!==goose&&o.rest&&dist(o.pos,o.home)<.5){o.outCounted=false;o.fromStore=false;o.knocked=0;}
 if(g.inStore){g.storeT+=dt;if(g.storeT>2.2&&!EQ('bowtie')&&MARCUS.state!=='escort'&&MARCUS.state!=='chase'&&MARCUS.state!=='slip'){MARCUS.state='escort';if(!MARCUS.met){MARCUS.met=1;say(MARCUS,'first',true);}else say(MARCUS,MARCUS.enc>1?'again':'first',true);MARCUS.enc++;if(LINDA.state==='route'&&dist(LINDA.pos,g.pos)<10){say(LINDA,LINDA.met?'again':'first');LINDA.met=1;}}}else g.storeT=0;
 if(AC&&wet)wet.gain.setTargetAtTime(g.inStore?.35:0,AC.currentTime,.2);}

/* footsteps on actual foot plants: the model's foot bones (or the fallback gait phase) decide when a webbed foot lands */
const STEP={feet:[{y:0,vy:0,low:9,t:0},{y:0,vy:0,low:9,t:0}],ph:0,last:0};const _stP=new THREE.Vector3();
function stepSound(side,spd){STEP.n=(STEP.n||0)+1;if(!AC)return;const g=goose,grass=!onWalk(g.pos.x,g.pos.z)&&!onRoad(g.pos.x,g.pos.z)&&!g.inStore&&!INSIDE&&g.pos.y<.5,run=spd>4;
 const v=(S.vol||.8)*clamp(spd/3.2,.35,1.2)*(g.crouch?.45:1);
 if(grass){sNoise(g.pos,{len:run?.07:.09,type:'lowpass',f:rand(500,800),vol:.22*v,a:.004});}
 else{sNoise(g.pos,{len:.045,type:'bandpass',f:rand(1100,1600)+(side?90:0),q:1.4,vol:.3*v,a:.003});sTone(g.pos,rand(150,190),90,.05,'triangle',.07*v);}
 bagRattle(spd);STEP.last=G.t;}
function stepUpdate(dt){const g=goose,spd=Math.abs(g.speed);if(!G.started||g.air||g.swim||g.sit||g.rag||DRV.car||spd<.3){for(const f of STEP.feet)f.low=9;return;}
 if(GLB.ok&&GLB.bones&&GLB.bones.FootL&&GLB.bones.FootR){GZ.g.updateMatrixWorld(true);[GLB.bones.FootL,GLB.bones.FootR].forEach((b,i)=>{const f=STEP.feet[i];_stP.setFromMatrixPosition(b.matrixWorld);const y=_stP.y-g.pos.y,vy=(y-f.y)/Math.max(dt,1e-3);
   f.low=Math.min(f.low+dt*.02,y);   // slowly-rising floor estimate
   // a foot that lifted and has come back down to the floor has landed
   if(y>f.low+.012)f.up=true;else if(f.up&&y<f.low+.005&&G.t-f.t>.12){f.up=false;f.t=G.t;stepSound(i,spd);}f.y=y;f.vy=vy;});return;}
 // fallback goose: legs swing with sin(g.ph); a foot lands at each extreme of the swing
 const k=Math.floor((g.ph-Math.PI/2)/Math.PI);if(k!==STEP.ph){STEP.ph=k;stepSound(k&1,spd);}}
function gooseAnim(dt){if(goose.rag){gooseRagAnim(dt);return;}const g=goose,Z=GZ;Z.g.position.copy(g.pos);Z.g.rotation.y=g.h;
 const spd=Math.abs(g.speed);g.ph+=dt*(spd*6.5+(g.swim?2:0));const s=Math.sin(g.ph),a=clamp(spd/2.5,0,1.5);
 let by=.44,brz=0,brx=0;
 if(g.swim){by=.18+Math.sin(G.t*2)*.015;brz=Math.sin(G.t*1.3)*.03;}else if(g.sit){by=.26;}else{by=.44+Math.abs(Math.cos(g.ph))*.035*a;brz=s*.09*a;brx=-.08*clamp(spd/5,0,1);}
 if(g.crouch&&!g.swim&&!g.sit)by-=.08;
 if(g.idle==='shake'){brz+=Math.sin(G.t*40)*.15;}
 Z.body.position.y=lerp(Z.body.position.y,by,1-Math.exp(-12*dt));Z.body.rotation.z=brz;Z.body.rotation.x=lerp(Z.body.rotation.x,brx+(g.air?-.2:0),.2);
 Z.legs[0].visible=Z.legs[1].visible=!g.sit;
 Z.legs[0].rotation.x=g.air?.6:s*.55*a+(g.swim?Math.sin(G.t*6)*.4:0);Z.legs[1].rotation.x=g.air?.6:-s*.55*a+(g.swim?-Math.sin(G.t*6)*.4:0);
 // wings
 let wo=0,wf=0;if(keys.KeyG&&!G.paused){wo=1.55;wf=0;}else if(g.flapT>0||g.air){wo=1.15;wf=g.jet?.3:1;}else if(g.hissT>0){wo=.9;}else if(spd>4.5){wo=.55;wf=.35;}else if(g.idle==='stretch'){wo=1.3;}else if(g.idle==='shake')wo=.25;
 const wv=Math.sin(G.t*24)*.55*wf;Z.wings[0].rotation.z=lerp(Z.wings[0].rotation.z,-(wo+wv),.3);Z.wings[1].rotation.z=lerp(Z.wings[1].rotation.z,wo+wv,.3);
 Z.wings[0].rotation.y=lerp(Z.wings[0].rotation.y,-wo*.3,.3);Z.wings[1].rotation.y=lerp(Z.wings[1].rotation.y,wo*.3,.3);
 // head target
 let hx=0,hy=.56,hz=.5,yaw=0,pitch=0;
 const bob=Math.sin(g.ph*2)*.03*a;hz+=bob;
 if(spd>4.5&&!g.swim){hy=.42;hz=.66;pitch=.25;}
 if(g.crouch){hy=.35;hz=.62;pitch=.2;}
 if(g.hissT>0){hy=.2;hz=.78;pitch=-.1;}
 if(g.honkT>0){hy=.68;hz=.5;pitch=-.35;}
 if(g.peckT>0){const p=Math.sin((1-g.peckT/.3)*Math.PI);hy=lerp(.5,-.15,p);hz=lerp(.5,.75,p);pitch=lerp(0,1.1,p);}
 if(g.eatT>0){hy=.2+Math.abs(Math.sin(G.t*14))*.06;hz=.7;pitch=.8;}
 if(g.idle==='graze'){hy=-.2;hz=.65;pitch=1.2+Math.sin(G.t*10)*.1;}
 if(g.idle==='preen'){hx=.18;hy=.18;hz=.05;yaw=2.3;pitch=.6;}
 if(g.idle==='look'){yaw=Math.sin(G.t*1.5)*1.1;}
 if(g.idle==='stretch'){hy=.75;hz=.5;pitch=-.5;}
 if(g.sleep){hx=.15;hy=.12;hz=-.05;yaw=2.6;pitch=.4;}else if(g.sit&&!g.idle){hy=.5;}
 if(g.holding&&g.peckT<=0&&g.eatT<=0){pitch=Math.min(pitch,.1);}
 // look at nearby people
 if(!g.idle&&g.peckT<=0&&g.honkT<=0&&!g.sleep){let best=null,bd=9;for(const n of NPCS){if(n.active===false)continue;const d=dist(n.pos,g.pos);if(d<bd){bd=d;best=n;}}if(dist(DOG.pos,g.pos)<bd)best=DOG;
  if(best){const rel=angD(g.h,Math.atan2(best.pos.x-g.pos.x,best.pos.z-g.pos.z));if(Math.abs(rel)<2)yaw=clamp(rel,-1.1,1.1);}}
 if(Math.abs(yaw)>0&&!g.idle){hx+=Math.sin(yaw)*.08;}
 Z.hc.x=lerp(Z.hc.x,hx,1-Math.exp(-14*dt));Z.hc.y=lerp(Z.hc.y,hy,1-Math.exp(-14*dt));Z.hc.z=lerp(Z.hc.z,hz,1-Math.exp(-14*dt));Z.hyaw+=angD(Z.hyaw,yaw)*(1-Math.exp(-10*dt));Z.hpitch=lerp(Z.hpitch,pitch,1-Math.exp(-12*dt));
 Z.head.position.copy(Z.hc);Z.head.rotation.set(Z.hpitch,Z.hyaw,0,'YXZ');
 Z.lowB.rotation.x=(g.honkT>0||g.hissT>0)?.45+Math.sin(G.t*50)*.05:0;
 if(Z.prop)Z.prop.rotation.y+=dt*(g.air?40:8);if(Z.capeG)Z.capeG.rotation.x=(g.air?.35:Math.min(.3,spd*.05))+Math.sin(G.t*12)*.03*(spd+(g.air?3:0));if(Z.cape)Z.cape.rotation.x=-1.3+(g.air?.5:Math.min(.6,spd*.1))+Math.sin(G.t*12)*.06*(spd+(g.air?3:0));if(Z.flames)for(const f of Z.flames){f.visible=!!g.jet;f.scale.y=rand(.7,1.3);}
 // neck bezier
 const B=Z.neckBase,H=Z.hc;const cx=H.x*.3,cy=B.y+(H.y-B.y)*.7,cz=B.z-.06+(H.z-B.z)*.05;
 for(let i=0;i<Z.neck.length;i++){const t=(i+1)/(Z.neck.length+1),u=1-t;Z.neck[i].position.set(u*u*B.x+2*u*t*cx+t*t*H.x,u*u*B.y+2*u*t*cy+t*t*H.y-.03,u*u*B.z+2*u*t*cz+t*t*H.z-.02);}
 Z.g.visible=true;
 if(GLB.ok){let st='Idle',ts=1;if(keys.KeyG&&!G.paused){st='Flap';ts=.35;}else if(g.flapT>0||g.air){st='Flap';ts=g.jet?.6:1.7;}else if(g.peckT>0||g.eatT>0||g.idle==='graze'){st='Peck';ts=2.6;}else if(g.honkT>0||g.hissT>0){st='Honk';ts=2.2;}else if(spd>4.2&&!g.swim){st='Run';ts=spd/5.7;}else if(spd>.25){st='Walk';ts=Math.max(.5,spd/2.3);}
  glbPlay(st);GLB.actions[st].timeScale=ts;GLB.mixer.update(dt);const yOff=g.swim?-.25:g.sit?-.2:g.crouch?-.07:0;GLB.root.position.y=lerp(GLB.root.position.y,yOff,.2);GLB.root.rotation.z=g.idle==='shake'?Math.sin(G.t*40)*.12:0;
  if(st!=='Peck'&&GLB.bones.Head){GLB.bones.Head.rotation.y+=Z.hyaw*.8;GLB.bones.Head.rotation.x+=Z.hpitch*.4;}}}

/* ---------- cars ---------- */
const cp={x:0,z:0,dx:0,dz:0};
/* ---------- traffic cop ----------
   Officer Friendly patrols with traffic. Speed past him (over 50 mph) or crash near him and the lights come on:
   stop the car and you get a ticket. Don't, and it becomes a real chase. */
const TCOP={car:null,st:'patrol',t:0,why:'',fine:0,stopT:0};
function tcopMake(){const c=vehicleFor('police');Object.assign(c,{v:0,vmax:9.5,hornCD:0,blocked:false,pos:V(),dir:{x:0,z:1},name:'Officer Friendly',h:1.6,sayCD:0,bubbleT:0,voice:110,lines:{block:['Move along.','Traffic division. Clear the road, please.']},label:'the traffic cop’s cruiser',tcop:true});c.lr.emissiveIntensity=.15;c.lb.emissiveIntensity=.15;cars.push(c);TCOP.car=c;}
function tcopRejoin(c){const a=NAV.near(c.pos.x,c.pos.z);const b=pick(NAV.adj[a]);c.tr={path:[a,b]};while(c.tr.path.length<7)c.tr.path.push(trafPick(c.tr.path[c.tr.path.length-1],c.tr.path[c.tr.path.length-2]));c.lr.emissiveIntensity=.15;c.lb.emissiveIntensity=.15;TCOP.st='patrol';c.copMode=false;}
function tcopOffense(why,fine){const c=TCOP.car;if(!c||TCOP.st!=='patrol'||!DRV.car||DRV.car===c||G.prison||RESP.length||c.stolen||G.t<(TCOP.cool||0))return;if(dist(c.pos,DRV.car.pos)>34)return;
 TCOP.st='pursue';TCOP.t=0;TCOP.why=why;TCOP.fine=fine;TCOP.stopT=0;c.copMode=true;c.tr=null;c.sp=c.v;c.hd=Math.atan2(c.dir.x,c.dir.z);sayText(c,'Pull over!',true);
 toast(`<em>🚨 Traffic stop.</em>${esc(why)}. Pull over: stop the car and wait. Or don’t.`,'bad');}
function tcopUpdate(c,dt){TCOP.t+=dt;const fl=Math.sin(G.t*14)>0;c.lr.emissiveIntensity=fl?3:.2;c.lb.emissiveIntensity=fl?.2:3;if(AC&&G.t>(TCOP.sirT||0)){TCOP.sirT=G.t+.55;sTone(c.pos,TCOP.hi?960:720,TCOP.hi?720:960,.5,'sawtooth',.045);TCOP.hi=!TCOP.hi;}
 const d=DRV.car;if(!d||d===c){if(!d&&TCOP.st==='pursue'){chaos(18,'Ran from a traffic stop on foot',goose.pos);toast('<em>Bailed out.</em>Officer Friendly is calling it in.','bad');}TCOP.cool=G.t+60;tcopRejoin(c);return;}
 const tx=d.pos.x-Math.sin(d.hd||0)*7,tz=d.pos.z-Math.cos(d.hd||0)*7;navAI(c,tx,tz,26,dt);
 const gap=dist(c.pos,d.pos);if(Math.abs(d.sp||0)<1&&gap<14){TCOP.stopT+=dt;if(TCOP.stopT>1.2&&TCOP.st==='pursue'){TCOP.st='talk';tcopTicket();}}else TCOP.stopT=0;
 if(TCOP.st==='pursue'&&TCOP.t>22){chaos(28,'Fled a traffic stop',d.pos);toast('<em>Fleeing a traffic stop.</em>Officer Friendly has called for backup.','bad');TCOP.cool=G.t+90;tcopRejoin(c);}}
function tcopTicket(){const c=TCOP.car,fine=TCOP.fine;sayText(c,'License and registration.',true);
 showDlg('Officer Friendly · Traffic Division',`“${TCOP.why}. That’s a $${fine} ticket. You do not have a license. Or registration. Or hands. I’m going to write it anyway.”`,[
  [`Pay the ticket ($${fine})`,()=>{if(SAVE.cash>=fine){SAVE.cash-=fine;persist();toast(`<em>Ticket paid.</em>$${fine}. Drive safe. Or at least slower.`);}else{const br=fine*2;addBread(-Math.min(SAVE.bread,br),'',true);toast(`<em>No cash.</em>He took ${Math.min(SAVE.bread,br)} bread instead. He seemed confused about it.`);}TCOP.cool=G.t+45;tcopRejoin(c);}],
  ['Honk at the officer',()=>{sayText(c,'…Okay. Step out of the vehicle.',true);chaos(30,'Honked at a police officer',goose.pos);TCOP.cool=G.t+90;tcopRejoin(c);}],
  ['Floor it',()=>{chaos(28,'Fled a traffic stop',goose.pos);toast('<em>You floored it.</em>That’s a chase now.','bad');TCOP.cool=G.t+90;tcopRejoin(c);}]]);}
function tcopWatch(dt){const c=TCOP.car,d=DRV.car;if(!c||!d||TCOP.st!=='patrol')return;const mph=Math.abs(d.sp||0)*2.237;if(mph>50&&dist(c.pos,d.pos)<28)tcopOffense(`Doing ${Math.round(mph)} in a 25`,Math.min(150,20+Math.round((mph-25)*1.5)));}
function carsUpdate(dt){let stopped=0,blockedAny=false;if(!TCOP.car)tcopMake();trafInit();tcopWatch(dt);trafLights(dt);knockUpdate(dt);for(const c of ALLCARS())carBumpObjs(c);
 for(const c of cars){c.hornCD-=dt;c.sayCD-=dt;if(c.copMode){tcopUpdate(c,dt);continue;}if(c.stolen){if(c.v<.6)stopped++;continue;}
  const ahead=c.tr?{d:1e9,o:null}:cars.filter(o=>o!==c&&o.lane===c.lane&&!o.stolen).reduce((m,o)=>{const ds=((o.s-c.s)%c.lane.L+c.lane.L)%c.lane.L;return ds<m.d?{d:ds,o}:m;},{d:1e9,o:null});
  let tv=c.vmax;if(ahead.o){const gap=ahead.d-(ahead.o.L+c.L)/2;tv=Math.min(tv,Math.max(0,(gap-2.2)*1.6));}
  c.blocked=false;c.stopT=Math.max(0,(c.stopT||0)-dt);if(c.stopT>0)tv=0;if(c.flatN){tv=Math.min(tv,c.flatN>=3?0:2.2);if(G.t-c.flatT>80&&!c.lostW)unflat(c);}
  const fx=c.dir.x,fz=c.dir.z;const chk=(p,isG)=>{const rx=p.x-c.pos.x,rz=p.z-c.pos.z;const fw=rx*fx+rz*fz,lat=Math.abs(rx*fz-rz*fx);if(fw>-.5&&fw<c.L/2+(isG&&(EQ('vest')||EQ('sirenhat'))?16:9)&&lat<1.6){tv=Math.min(tv,Math.max(0,(fw-c.L/2-1.6)*1.5));if(isG)c.blocked=true;return fw;}return null;};
  const gf=goose.pos.y<1&&!DRV.car?chk(goose.pos,true):null;if(DRV.car)chk(DRV.car.pos,true);for(const r of RESP)if(r.car.g.visible&&r.car!==DRV.car)chk(r.car.pos,false);for(const o of cars)if((o.stolen||(c.tr&&o!==c&&!o.stolen&&!(c.ghostT>0)))&&o!==DRV.car)chk(o.pos,false);if(c.tr){const tc=trafControl(c,dt);const free=tc>1e8;tv=Math.min(tv,tc);
   // two cars nosed into each other at a junction: after a while one squeezes past
   c.ghostT=Math.max(0,(c.ghostT||0)-dt);if(free&&c.v<.3&&!c.blocked&&tv<.5)c.waitT=(c.waitT||0)+dt;else c.waitT=0;if(c.waitT>5){c.waitT=0;c.ghostT=2.5;}}for(const o of PARKED)if(onRoad(o.pos.x,o.pos.z))chk(o.pos,false);if(TRUCK.g.visible&&onRoad(TRUCK.pos.x,TRUCK.pos.z)&&DRV.car!==TRUCK)chk(TRUCK.pos,false);for(const n of NPCS)if(n.active!==false)chk(n.pos,false);chk(DOG.pos,false);for(const f of FRIENDS)if(f.follow)chk(f.pos,true);
  for(const t of TREES)if(t.state==='down'&&t.onRoad){const dx=Math.sin(t.fa),dz=Math.cos(t.fa);for(let k=1;k<=5;k++)chk({x:t.x+dx*k*1.1*t.s,z:t.z+dz*k*1.1*t.s},true);}
  let yield_=false;for(const r of RESP){const rc=r.car;if(rc===c||!rc.g.visible||rc.v<2||r.state==='leave')continue;if(Math.hypot(rc.pos.x-c.pos.x,rc.pos.z-c.pos.z)<26){yield_=true;break;}}if(DRV.car&&(DRV.car.lr||EQ('sirenhat'))&&DRV.car.v>3&&Math.hypot(DRV.car.pos.x-c.pos.x,DRV.car.pos.z-c.pos.z)<26)yield_=true;if(yield_){tv=0;c.pullT=2.5;}c.pullT=Math.max(0,(c.pullT||0)-dt);c.off=approach(c.off||0,c.pullT>0?1.5:0,1.6*dt);
  if(c.tr){trafMove(c,tv,dt);}else{c.v=approach(c.v,tv,(tv<c.v?14:3.5)*dt);c.s+=c.v*dt;
  pathAt(c.lane,c.s,cp);{let px=cp.dz,pz=-cp.dx;const out=px*cp.x/RX+pz*cp.z/RZ>0;if(out!==(c.lane===LANES[1])){px=-px;pz=-pz;}cp.x+=px*(c.off||0);cp.z+=pz*(c.off||0);}c.pos.set(cp.x,0,cp.z);c.dir.x=cp.dx;c.dir.z=cp.dz;c.g.position.copy(c.pos);c.g.rotation.y=Math.atan2(cp.dx,cp.dz);}
  if(c.blocked&&!c.wasBlocked&&c.v>4.5&&G.t>(c.brakeCD||0)){c.brakeCD=G.t+5;playFile('brake',c.pos,.8);}c.wasBlocked=c.blocked;
  if(c.blocked){blockedAny=true;if(c.v<.3&&c.hornCD<=0){c.hornCD=rand(2.5,4.5);sHorn(c.pos);if(Math.random()<.6)say(c,'block');chaos(2,null,goose.pos);}}
  if(c.v<.6)stopped++;
  // bump
  if(gf!==null&&gf<c.L/2+.4&&c.v>1.5&&goose.bumpT<=0&&!goose.air&&!EQ('hardhat')){goose.bumpT=1.5;puff(goose.pos,8);const sx=goose.pos.x-c.pos.x,sz=goose.pos.z-c.pos.z;const lat=Math.sign(sx*fz-sz*fx)||1;goose.push.set(fz*lat*6+fx*3,0,-fx*lat*6+fz*3);goose.vy=3;goose.air=true;hurtGoose(10+c.v*2.2,'car');if(!playFile('crash',goose.pos,.6,1.2))sTone(goose.pos,400,200,.2,'square',.15);chaos(4,'Played chicken with traffic. Unharmed. Furious.',goose.pos);}
 }
 goose.bumpT-=dt;for(const c of ALLCARS()){c.alarmT=Math.max(0,c.alarmT-dt);if(c.parked&&c.flatN&&!c.lostW&&G.t-c.flatT>120)unflat(c);}
 P.traffic=blockedAny?stopped:0;if(blockedAny&&stopped>=4)complete('traffic');
 if(blockedAny&&stopped>=2&&!G.trafPost){G.trafPost=1;post('Westhaven Traffic Watch','Backup on the loop road. Cause: one (1) goose.');}}

/* ---------- birds/ducks ---------- */
function birdsUpdate(dt){for(const b of BIRDS){b.t-=dt;if(b.state==='ground'){if(dist(b.pos,goose.pos)<3.2&&!goose.hidden)scare(b);if(b.t<=0){b.t=rand(.4,2);b.rot+=rand(-1.5,1.5);}const hop=b.t%0.5<.1;b.pos.x+=Math.sin(b.rot)*dt*.3;b.pos.z+=Math.cos(b.rot)*dt*.3;b.g.rotation.x=hop?0:.3*Math.max(0,Math.sin(G.t*9+b.rot));b.wl.rotation.z=b.wr.rotation.z=0;}
 else{b.pos.addScaledVector(b.vel,dt);b.vel.y-=.6*dt;b.wl.rotation.z=Math.sin(G.t*40)*.9;b.wr.rotation.z=-b.wl.rotation.z;b.rot=Math.atan2(b.vel.x,b.vel.z);if(b.landAt){const dx=b.landAt.x-b.pos.x,dz=b.landAt.z-b.pos.z,dd=Math.hypot(dx,dz);b.vel.x=dx/Math.max(dd,.1)*Math.min(6,dd*2);b.vel.z=dz/Math.max(dd,.1)*Math.min(6,dd*2);b.vel.y=b.pos.y>1.2?-1.5:.5;if(dd<.3&&b.pos.y<1.5){b.pos.set(b.landAt.x,0,b.landAt.z);b.landAt=null;b.state='ground';b.t=rand(1,3);}}else if(b.t<=0){b.state='ground';b.t=1;b.pos.set(rand(-28,28),0,rand(-18,18));if(inPond(b.pos.x,b.pos.z,1.4))b.pos.x=20;}}
 b.g.position.copy(b.pos);b.g.rotation.y=b.rot;}
 if(Math.random()<dt*.25&&G.time>6&&G.time<20)sChirp(V(goose.pos.x+rand(-15,15),0,goose.pos.z+rand(-15,15)));
 for(const d of DUCKS){d.flee-=dt;const near=goose.swim&&Math.hypot(POND.x+Math.cos(d.a)*POND.rx*d.r-goose.pos.x,POND.z+Math.sin(d.a)*POND.rz*d.r-goose.pos.z)<3;d.a+=d.sp*dt*(d.flee>0||near?4:1);const x=POND.x+Math.cos(d.a)*POND.rx*d.r,z=POND.z+Math.sin(d.a)*POND.rz*d.r;d.g.position.set(x,.03+Math.sin(G.t*2+d.a)*.01,z);d.g.rotation.y=Math.atan2(-Math.sin(d.a)*POND.rx,Math.cos(d.a)*POND.rz);}}

/* ---------- camera ---------- */
const cam={yaw:0,pitch:.34,lastMouse:-9,pos:V(0,30,40)};const ray=new THREE.Raycaster();
/* ---------- aiming: hold right mouse for an over-the-shoulder view with a crosshair ----------
   The crosshair point comes from marching the camera's centre ray through the collision world (CL boxes, people, cars).
   While holding something, the launch angle is solved so the throw lands on the crosshair, and the arc is previewed. */
const AIM={k:0,fwd:V(0,0,1),pt:V(),sol:null,dots:null,ring:null,N:48};
const _aD=new THREE.Vector3(),_aP=new THREE.Vector3(),_aL=new THREE.Vector3(),_aS=new THREE.Vector3(),_aV=new THREE.Vector3();
function aimActive(){return !!(G.aim||keys.KeyH)&&!FB.on&&!WR.on&&G.started&&!DRV.car&&!goose.rag&&!G.paused&&!G.dlg&&!G.tab&&!(G.cut>0)&&!goose.sleep;}
function aimSolid(p){if(p.y<=groundY(p.x,p.z))return true;for(const c of CL){if(c.h<=0||p.x<c.x0||p.x>c.x1||p.z<c.z0||p.z>c.z1)continue;if(p.y<colTop(c,p.x,p.z))return true;}return false;}
function aimWho(p){for(const n of NPCS){if(n.active===false)continue;if(Math.hypot(n.pos.x-p.x,n.pos.z-p.z)<.45&&p.y>n.pos.y&&p.y<n.pos.y+(n.h2||1.85))return n;}return null;}
function aimThrowSpeed(o){const k=(EQ('sweatband')?1.9:1)/(1+Math.max(0,o.mass-.4)*.35),fris=o.kind==='frisbee';
 const sp=(fris?12:7.5)*k+Math.max(0,goose.speed)*.7,vy=(fris?2.2:3.4)*Math.min(1.2,k+.2)+(goose.air?1:0);return {S:Math.hypot(sp,vy)*(fris?1:1.6),fris};}
// same integration as objUpdate's thrown branch. Returns closest approach to the target; fills the preview if asked.
function aimSim(L,vx,vy,vz,fris,tgt,rec,flat){const p=_aS.copy(L),v=_aV.set(vx,vy,vz),dt=1/60;let best=1e9,who=null,n=0;
 for(let i=0;i<200;i++){if(fris&&p.y>.08){v.y-=(v.y>0?10:3.2)*dt;v.y=Math.max(v.y,-1.6);v.x*=Math.exp(-.25*dt);v.z*=Math.exp(-.25*dt);v.y+=18*dt;}
  v.y-=18*dt;p.addScaledVector(v,dt);const d=p.distanceTo(tgt);if(d<best)best=d;
  if(rec){if(i%3===0&&n<AIM.N)AIM.dots.geometry.attributes.position.setXYZ(n++,p.x,p.y,p.z);if(v.length()>2.5&&(who=aimWho(p)))break;if(aimSolid(p))break;}
  else if(p.y<=groundY(p.x,p.z))break;}
 if(rec){AIM.land.copy(p);AIM.who=who;AIM.n=n;}return flat?Math.hypot(p.x-tgt.x,p.z-tgt.z):best;}
function aimInit(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(AIM.N*3),3));
 AIM.dots=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.09,transparent:true,opacity:.85,depthWrite:false}));AIM.dots.frustumCulled=false;scene.add(AIM.dots);
 AIM.ring=new THREE.Mesh(new THREE.RingGeometry(.22,.32,28),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.8,depthWrite:false,side:THREE.DoubleSide}));AIM.ring.rotation.x=-Math.PI/2;scene.add(AIM.ring);AIM.land=V();}
function aimUpdate(){const on=AIM.k>.6&&aimActive(),xh=$('xhair');xh.classList.toggle('hidden',!on);$('lock').style.visibility=on?'hidden':'';
 if(!AIM.dots)aimInit();AIM.dots.visible=AIM.ring.visible=false;AIM.sol=null;if(!on)return;
 camera.getWorldDirection(_aD);const P=AIM.pt.copy(camera.position);let who=null,hit=false;
 const s0=Math.max(.6,camera.position.distanceTo(goose.pos)-.4);const sh=Math.sin(goose.h),ch=Math.cos(goose.h);for(let s=s0;s<45;s+=.3){P.copy(camera.position).addScaledVector(_aD,s);if((P.x-goose.pos.x)*sh+(P.z-goose.pos.z)*ch<.4)continue;if(aimSolid(P)){hit=true;break;}if((who=aimWho(P)))break;}
 const o=goose.holding;let far=false;
 if(o&&!o.worn){const {S,fris}=aimThrowSpeed(o),t=billTip(),f=fwd(),L=_aL.set(t.x+f.x*.2,Math.max(t.y-.1,.5),t.z+f.z*.2);
  const dx=P.x-L.x,dz=P.z-L.z,dh=Math.hypot(dx,dz)||1,ux=dx/dh,uz=dz/dh,flat=P.y<groundY(P.x,P.z)+.25;let best=null;
  for(let th=-.4;th<=1.3;th+=.05){const e=aimSim(L,ux*S*Math.cos(th),S*Math.sin(th),uz*S*Math.cos(th),fris,P,false,flat);if(!best||e<best.e-.05)best={e,th};if(e<.25)break;}
  for(let th=best.th-.045;th<=best.th+.045;th+=.009){const e=aimSim(L,ux*S*Math.cos(th),S*Math.sin(th),uz*S*Math.cos(th),fris,P,false,flat);if(e<best.e)best={e,th};}
  const c=Math.cos(best.th);AIM.sol={o,vx:ux*S*c,vy:S*Math.sin(best.th),vz:uz*S*c};far=best.e>1.2;
  aimSim(L,AIM.sol.vx,AIM.sol.vy,AIM.sol.vz,fris,P,true);const pa=AIM.dots.geometry.attributes.position;for(let i=AIM.n;i<AIM.N;i++)pa.setXYZ(i,AIM.land.x,AIM.land.y,AIM.land.z);pa.needsUpdate=true;
  AIM.dots.visible=true;AIM.ring.visible=true;AIM.ring.position.set(AIM.land.x,Math.max(groundY(AIM.land.x,AIM.land.z),AIM.land.y)+.03,AIM.land.z);if(AIM.who)who=AIM.who;}
 xh.classList.toggle('on',!!who);xh.classList.toggle('far',far||(!hit&&!who&&!o));AIM.target=who;}
function camUpdate(dt){const aimOn=aimActive();if(aimOn&&dt>0){goose.h+=cam.yaw;cam.yaw=0;}else cam.pitch=Math.max(cam.pitch,-.15);
 AIM.k=approach(AIM.k,aimOn?1:0,dt*6);
 if(!aimOn&&G.t-cam.lastMouse>2.5&&Math.abs(goose.speed)>.5)cam.yaw*=Math.exp(-1.6*dt);
 const dc=DRV.car;const a=(dc?dc.hd:goose.h)+cam.yaw+Math.PI;const tgt=dc?V(dc.pos.x,1.3,dc.pos.z):V(goose.pos.x,goose.pos.y+.75,goose.pos.z);const dd=dc?(dc.type==='bus'?14:9.5):S.dist*(goose.inStore?.7:1);if(dc&&G.t-cam.lastMouse>1.5)cam.yaw*=Math.exp(-3*dt);
 const want=V(tgt.x+Math.sin(a)*Math.cos(cam.pitch)*dd,tgt.y+Math.sin(cam.pitch)*dd+.4,tgt.z+Math.cos(a)*Math.cos(cam.pitch)*dd);
 const dir=want.clone().sub(tgt);const len=dir.length();dir.normalize();ray.set(tgt,dir);ray.far=len;const hit=ray.intersectObjects(blockers,false);if(hit.length)want.copy(tgt).addScaledVector(dir,Math.max(.6,hit[0].distance-.35));
 want.y=Math.max(want.y,groundY(want.x,want.z)+.3);
 if(INSIDE&&INSIDE.w&&!dc){const I=INSIDE;want.x=clamp(want.x,I.X(-I.w/2+.35),I.X(I.w/2-.35));want.z=clamp(want.z,I.Z(-I.d/2+.35),I.Z(I.d/2+.2));want.y=Math.min(want.y,2.85);}
 // over-the-shoulder: pivot just above the goose's right shoulder, camera 2.3 m behind it along the aim direction
 let look=tgt;const e=AIM.k*AIM.k*(3-2*AIM.k);
 if(e>0&&!dc){const A=goose.h+cam.yaw,ap=cam.pitch-.25,cp=Math.cos(ap);AIM.fwd.set(Math.sin(A)*cp,-Math.sin(ap),Math.cos(A)*cp);
  const piv=V(goose.pos.x-Math.cos(A)*.55,goose.pos.y+.95,goose.pos.z+Math.sin(A)*.55),aw=piv.clone().addScaledVector(AIM.fwd,-2.3);
  const d2=aw.clone().sub(piv),l2=d2.length();d2.normalize();ray.set(piv,d2);ray.far=l2;const h2=ray.intersectObjects(blockers,false);if(h2.length)aw.copy(piv).addScaledVector(d2,Math.max(.3,h2[0].distance-.25));
  aw.y=Math.max(aw.y,groundY(aw.x,aw.z)+.2);want.lerp(aw,e);look=tgt.clone().lerp(piv.addScaledVector(AIM.fwd,20),e);}
 cam.pos.lerp(want,1-Math.exp(-(aimOn&&AIM.k>=1?40:e>0?16:9)*dt));camera.position.copy(cam.pos);if(G.shake>0){G.shake-=dt;camera.position.x+=rand(-1,1)*G.shake*.4;camera.position.y+=rand(-1,1)*G.shake*.4;}camera.lookAt(look);
 const fov=55-14*e;if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}
 aimUpdate();}
let menuA=0;function menuCam(dt){menuA+=dt*.05;const r=48;camera.position.set(Math.sin(menuA)*r,24,Math.cos(menuA)*r);camera.lookAt(0,0,0);}

/* ---------- time of day ---------- */
const DAY={top:new THREE.Color(0x4f86d0),bot:new THREE.Color(0xdbe7ee)},DUSK={top:new THREE.Color(0x3b5a9a),bot:new THREE.Color(0xf2a86a)},NIGHT={top:new THREE.Color(0x070d1c),bot:new THREE.Color(0x1a2436)};
const _c1=new THREE.Color(),_c2=new THREE.Color();
function fmtTime(t){const h=Math.floor(t)%24,m=Math.floor((t%1)*60);return `${(h%12)||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`;}
/* ---------- time speed: 1 game minute = 2 real seconds at 1x; 2x, 3x and 5x like the Sims ---------- */
const TSPEEDS=[1,2,3,120];/* the last one is fast-forward: 1 game hour per real second */G.speed=1;
function setSpeed(v){v=TSPEEDS.includes(v)?v:1;if(v===G.speed)return;G.speed=v;tspeedUI();sTone(null,500+v*80,600+v*90,.06,'triangle',.06);}
function speedStep(d){const i=TSPEEDS.indexOf(G.speed);setSpeed(TSPEEDS[clamp(i+d,0,TSPEEDS.length-1)]);}
function tspeedUI(){let e=$('tspeed');if(!e){e=document.createElement('div');e.id='tspeed';$('clock').appendChild(e);const st=document.createElement('style');st.textContent=`#clock{flex-wrap:wrap;row-gap:6px}#tspeed{flex-basis:100%;display:flex;gap:4px;align-items:center}#tspeed button{flex:1;min-height:0;padding:3px 0;border-radius:6px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#f3ece0;font:800 12px Inter,Arial;cursor:pointer;pointer-events:auto}#tspeed button.on{background:#f2c230;color:#1a1a1a;border-color:#f2c230}#tspeed small{font:700 10px Inter,Arial;color:var(--dim);margin-right:2px}`;document.head.appendChild(st);
  e.addEventListener('mousedown',ev=>{ev.stopPropagation();const b=ev.target.closest('[data-sp]');if(b)setSpeed(+b.dataset.sp);});}
 e.innerHTML=`<small>SPEED</small>`+TSPEEDS.map(v=>`<button data-sp="${v}" class="${v===G.speed?'on':''}" title="${v>3?'Fast forward: 1 game hour per second':v+'× speed'}">${v>3?'▶▶▶▶':'▶'.repeat(v)}</button>`).join('');}
function timeUpdate(dt){if(!G._tsui&&$('clock')){G._tsui=1;tspeedUI();}if(!TSPEEDS.includes(G.speed))G.speed=1;if(!isFinite(G.time))G.time=7.5;const rate=G.speed/120;G.hourRate=rate;G.time=(G.time+dt*rate)%24;const t=G.time;const ang=(t-6)/12*Math.PI;const el=Math.sin(ang);
 const day=clamp(el*2.2+.15,0,1),dusk=clamp(1-Math.abs(el)*3.2,0,1)*(el>-.25?1:0);
 _c1.copy(NIGHT.top).lerp(DAY.top,day).lerp(DUSK.top,dusk*.6);_c2.copy(NIGHT.bot).lerp(DAY.bot,day).lerp(DUSK.bot,dusk*.75);skyU.top.value.copy(_c1);skyU.bot.value.copy(_c2);scene.fog.color.copy(_c2).convertSRGBToLinear();
 const sd=el>-.05?V(-Math.cos(ang),Math.max(el,.06),.45).normalize():V(.3,.8,-.4).normalize();skyU.sunDir.value.copy(sd);
 sun.color.copy(col(0x9fb4e8)).lerp(col(0xffc58a),clamp(day*2,0,1)).lerp(col(0xfff3e0),clamp(el*2,0,1));sun.intensity=el>-.05?.3+2.3*day:.28;
 hemi.color.copy(col(0x8fb0ff)).lerp(col(0xcfe3ff),day);hemi.groundColor.copy(col(0x1a1c22)).lerp(col(0x6b6a4a),day);hemi.intensity=.22+.5*day;
 sun.position.set(goose.pos.x+sd.x*80,sd.y*80,goose.pos.z+sd.z*80);sun.target.position.copy(goose.pos);
 const night=1-day;for(const m of windowMats)m.emissiveIntensity=night*(m.map===TX.office?.9:.8);bulbM.emissiveIntensity=night*3;for(const l of lampLights)l.intensity=night*1.6;
 renderer.toneMappingExposure=1.05+night*.25;sky.position.copy(camera.position);
 $('time').textContent=fmtTime(t);$('day').textContent=(goose.sleep?'SLEEPING · ':'')+(G.prison?'':dowName()+' · ')+(G.prison?'COUNTY DETENTION · '+PNAMES[pPeriod(t)]:(t<5||t>=21?'NIGHT':t<8?'MORNING':t<17?wxWord():(WX.kind==='clear'?'EVENING':wxWord())));}

/* ---------- HUD ---------- */
const MAPK=4,MAPO=230;const mm=$('minimap'),mg=mm.getContext('2d');const base=document.createElement('canvas');base.width=base.height=MAPO*2*MAPK;
{const g=base.getContext('2d'),k=MAPK,o=MAPO*MAPK;const X=x=>o+x*k;g.fillStyle='#3d5a32';g.fillRect(0,0,base.width,base.height);g.fillStyle='#2c4426';g.fillRect(X(-EDGE_X-30),X(-EDGE_Z-30),(EDGE_X+30)*2*k,(EDGE_Z+30)*2*k);g.fillStyle='#3d5a32';g.fillRect(X(-EDGE_X),X(-EDGE_Z),EDGE_X*2*k,EDGE_Z*2*k);g.fillStyle='#53524e';for(const r of RRECT)g.fillRect(X(r.x0),X(r.z0),(r.x1-r.x0)*k,(r.z1-r.z0)*k);g.fillStyle='#4a6a3a';g.fillRect(X(-142),X(80),74*k,34*k);g.fillStyle='#b9b2a4';for(const b of BLDR)g.fillRect(X(b[0]),X(b[2]),(b[1]-b[0])*k,(b[3]-b[2])*k);g.fillStyle='#c9c2b2';for(const h of HOUSES)if(h.merged)g.fillRect(X(h.x-5),X(h.z-4),10*k,8*k);
 g.fillStyle='#53524e';g.fillRect(X(-RX-RW/2),X(-RZ-RW/2),(2*RX+RW)*k,(2*RZ+RW)*k);g.fillStyle='#3d5a32';g.fillRect(X(-RX+RW/2),X(-RZ+RW/2),(2*RX-RW)*k,(2*RZ-RW)*k);
 g.fillStyle='#53524e';g.fillRect(X(31.5),X(32),18.5*k,20*k);
 g.fillStyle='#3e7d8a';g.beginPath();g.ellipse(X(POND.x),X(POND.z),POND.rx*k,POND.rz*k,0,0,7);g.fill();
 g.fillStyle='#c9c2b2';for(const x of NHX)g.fillRect(X(x-5),X(NHZ-4),10*k,8*k);for(const x of SHX)g.fillRect(X(x-5),X(SHZ-4),10*k,8*k);
 g.fillStyle='#b08560';g.fillRect(X(8),X(37),22*k,14*k);g.fillStyle='#9a6a4a';g.fillRect(X(-13),X(37.5),10*k,8*k);g.fillStyle='#b9b2a4';g.fillRect(X(-60),X(-4.5),12*k,9*k);g.fillRect(X(-48),X(-1.5),3*k,3*k);g.fillStyle='#b33a2e';g.fillRect(X(56),X(12),6*k,6*k);g.fillStyle='#8a96a3';g.fillRect(X(46),X(-7),14*k,14*k);
 g.fillStyle='#2f4a28';for(const h of HEDGES)g.fillRect(X(h.x0),X(h.z0),(h.x1-h.x0)*k,(h.z1-h.z0)*k);
 g.font='bold 20px Inter, Arial';g.fillStyle='rgba(255,255,255,.8)';g.textAlign='center';for(const b of BIG)g.fillText(b.name,X(b.x),X(b.z)+7);g.fillText('MARKET',X(19),X(44.5));g.fillText('TAVERN',X(-8),X(42));g.fillText('CHURCH',X(-54),X(1));g.fillText('HARDWARE',X(53),X(21));g.fillText('OFFICE',X(53),X(1));g.fillText('POND',X(POND.x),X(POND.z)+14);}
/* ---------- waypoints and road directions ----------
   Click the big map to set a waypoint (right-click or K clears it), or use "Set waypoint" in the Missions / Side quests
   tabs. The route follows the road graph (NAV) and is drawn on both maps, with distance and the next turn under the minimap. */
const WP={on:false,x:0,z:0,label:'',route:[],len:0,t:0,beam:null};
function wpSet(x,z,label){WP.on=true;WP.x=x;WP.z=z;WP.label=label||'Waypoint';WP.t=0;wpRoute();
 if(!WP.beam){const m=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,70,10,1,true),new THREE.MeshBasicMaterial({color:0x4fc3ff,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=3;scene.add(m);WP.beam=m;}
 WP.beam.visible=true;WP.beam.position.set(x,35,z);toast(`<em>Waypoint set</em>${esc(WP.label)} · ${Math.round(WP.len)} m`);sTone(null,660,990,.12,'sine',.08);}
function wpClear(say){if(!WP.on)return;WP.on=false;WP.route=[];if(WP.beam)WP.beam.visible=false;$('wphud').style.display='none';if(say)toast('<em>Waypoint cleared.</em>');}
function wpRoute(){const g=goose.pos,straight=Math.hypot(WP.x-g.x,WP.z-g.z);let pts=[{x:g.x,z:g.z}];
 if(straight>22&&!G.prison&&!INSIDE){const N=NAV.nodes,s=NAV.near(g.x,g.z),t=NAV.near(WP.x,WP.z),d=NAV.distFrom(t);let cur=s;const seen=new Set([s]);pts.push(N[s]);
  for(let i=0;i<600&&cur!==t;i++){let best=-1,bd=d[cur];for(const v of NAV.adj[cur])if(d[v]<bd&&!seen.has(v)){bd=d[v];best=v;}if(best<0)break;seen.add(best);cur=best;pts.push(N[best]);}}
 pts.push({x:WP.x,z:WP.z});
 // drop zig-zag samples that sit on a straight line
 const out=[pts[0]];for(let i=1;i<pts.length-1;i++){const a=out[out.length-1],b=pts[i],c=pts[i+1];const cr=(b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x);if(Math.abs(cr)>.6)out.push(b);}out.push(pts[pts.length-1]);
 WP.route=out;WP.len=0;for(let i=1;i<out.length;i++)WP.len+=Math.hypot(out[i].x-out[i-1].x,out[i].z-out[i-1].z);}
function wpTurn(){const r=WP.route;let acc=0;for(let i=1;i<r.length-1;i++){const a=r[i-1],b=r[i],c=r[i+1];acc+=Math.hypot(b.x-a.x,b.z-a.z);
  const ax=b.x-a.x,az=b.z-a.z,bx=c.x-b.x,bz=c.z-b.z,la=Math.hypot(ax,az)||1,lb=Math.hypot(bx,bz)||1,cos=(ax*bx+az*bz)/(la*lb);if(cos<.75){const cr=ax*bz-az*bx;return `${cos<-.5?'Turn around':cr>0?'Turn right':'Turn left'} in ${Math.max(5,Math.round(acc/5)*5)} m`;}}
 return 'Straight on';}
function wpUpdate(dt){const h=$('wphud');if(!WP.on||!G.started){if(h)h.style.display='none';return;}WP.t-=dt;if(WP.t<=0){WP.t=.5;wpRoute();}
 const d=Math.hypot(WP.x-goose.pos.x,WP.z-goose.pos.z);if(d<6&&!G.prison){toast(`<em>You have arrived.</em>${esc(WP.label)}`);wpClear();return;}
 WP.beam.material.opacity=clamp(d/60,.08,.32);h.style.display='block';h.innerHTML=`<b>${esc(WP.label)}</b> · ${Math.round(WP.len)} m<br>${wpTurn()}`;}
function wpDraw(P2){if(!WP.on)return;const r=WP.route;if(r.length>1){mg.lineJoin=mg.lineCap='round';for(const [w,c] of [[G.bigMap?7:9,'rgba(10,30,50,.85)'],[G.bigMap?4:5,'#4fc3ff']]){mg.lineWidth=w;mg.strokeStyle=c;mg.beginPath();r.forEach((p,i)=>{const [x,y]=P2(p.x,p.z);i?mg.lineTo(x,y):mg.moveTo(x,y);});mg.stroke();}}
 const [px,py]=P2(WP.x,WP.z);mg.fillStyle='#4fc3ff';mg.strokeStyle='#0a1e32';mg.lineWidth=2.5;mg.beginPath();mg.moveTo(px,py);mg.arc(px,py-13,8,Math.PI*.8,Math.PI*2.2);mg.closePath();mg.fill();mg.stroke();mg.fillStyle='#0a1e32';mg.beginPath();mg.arc(px,py-13,3,0,7);mg.fill();}
// where each mission happens (for the "Set waypoint" buttons)
function missionPos(id){const P={sandwich:()=>ED.pos,home:()=>({x:-24,z:-34}),grocery:()=>({x:19,z:36}),traffic:()=>({x:0,z:-RZ}),dog:()=>DOG.pos,hat:()=>GARY.pos,order:()=>({x:-4,z:-11}),duet:()=>STAGE,rails:()=>({x:TRAIN.cx,z:TRAIN.cz}),conductor:()=>({x:TRAIN.cx,z:TRAIN.cz}),
 burrito:()=>({x:26.7,z:-36.9}),bell:()=>({x:-44.5,z:0}),line:()=>({x:-44.5,z:0}),viral:()=>TYLER.pos,timber:()=>({x:51,z:17}),paint:()=>({x:51,z:17}),geyser:()=>({x:51,z:17}),megaphone:()=>({x:-4,z:-12}),slip:()=>({x:25,z:34.6}),mail:()=>ROSA.pos,pressure:()=>({x:40,z:40}),mistaken:()=>DUNCAN.pos};
 const f=P[id];if(!f)return null;const p=f();return p?{x:p.x,z:p.z}:null;}
function questGiverPos(g){if(g==='gerald')return {x:PAWN.door.x,z:PAWN.door.z};const a=WILDID[g]||FRIENDS.find(f=>f.id===g);if(a&&a.door)return {x:a.door.x,z:a.door.z};return a&&a.pos?{x:a.pos.x,z:a.pos.z}:null;}
function toggleBigMap(){G.bigMap=!G.bigMap;MAPV.zoom=1;MAPV.cx=null;MAPV.cz=null;MAPV.drag=null;mapZoomUI();$('mapwrap').classList.toggle('big',G.bigMap);updLegend();if(G.bigMap)unlockPointer();else canvas.focus();}
const mapLocal=e=>{const r=mm.getBoundingClientRect();return [(e.clientX-r.left)/r.width*380,(e.clientY-r.top)/r.height*380,380/r.width];};
mm.addEventListener('mousedown',e=>{if(!G.bigMap||G.prison)return;e.preventDefault();e.stopPropagation();if(e.button===2){wpClear(true);return;}const [lx,ly]=mapLocal(e);if(Math.hypot(lx-190,ly-190)>190)return;const [cx,cz]=mapCenter();MAPV.drag={x:e.clientX,y:e.clientY,lx,ly,cx,cz,moved:false};mm.style.cursor='grabbing';});
addEventListener('mousemove',e=>{const D=MAPV.drag;if(!D||!G.bigMap)return;const [,,sc]=mapLocal(e);const dx=(e.clientX-D.x)*sc,dy=(e.clientY-D.y)*sc;if(Math.hypot(dx,dy)>5)D.moved=true;if(D.moved){const k=mapK();MAPV.cx=D.cx-dx/k;MAPV.cz=D.cz-dy/k;}});
addEventListener('mouseup',e=>{const D=MAPV.drag;if(!D)return;MAPV.drag=null;mm.style.cursor='';if(!D.moved&&G.bigMap&&e.button===0){const k=mapK(),[cx,cz]=[D.cx,D.cz];wpSet(cx+(D.lx-190)/k,cz+(D.ly-190)/k,'Map waypoint');}});
mm.addEventListener('wheel',e=>{if(!G.bigMap||G.prison)return;e.preventDefault();const [lx,ly]=mapLocal(e);mapZoom(e.deltaY<0?1.25:1/1.25,lx,ly);},{passive:false});
mm.addEventListener('contextmenu',e=>e.preventDefault());
function updLegend(){const b=(ch,c,t)=>`<span><i style="background:${c}">${ch}</i>${t}</span>`;$('maplegend').innerHTML=G.prison?
 b('$','#f2c230','Weasel: can get you things')+b('?','#2ec4b6','Moses: escape tips')+b('§','#9b59b6','Prof. Hoot: cuts your sentence')+b('B','#e67e22','Chef: bread at mealtimes')+b('★','#8d939a','Gang leaders: favors, join up')+b('!','#c0392b','Tank and Polly: trouble')+'<span><i style="background:#e74c3c;border-radius:50%"></i>Guards</span>':
 b('!','#f2c230','Side quest available (press T)')+b('✓','#27ae60','Quest done: collect your bread')+b('$','#c9a03a','Pawn & Loan: sell stuff (for cash), Gerald’s jobs')+b('¢','#2c5fa8','Westhaven Savings & Loan')+b('W','#e84393','Feathers & Threads: clothes')+b('N','#8a5a3a','Bev: nest upgrades')+'<span><i style="background:#d98c3a;border:1px solid #fff3d6"></i>Buildings you can go into</span>'+b('⌂','#2f6b49','Sterling Realty: homes for sale')+b('?','#2ec4b6','Frank: mission hints')+b('♥','#2f9e5a','Friends: press T to hang out')+'<span><i style="background:#ff8a1f;clip-path:polygon(50% 0,100% 100%,0 100%)"></i>Mission targets</span><span style="opacity:.8">Scroll or +/− to zoom · drag to move · click to set a waypoint</span>';}
function mapResize(){const r=mm.getBoundingClientRect().width,want=Math.round(Math.max(190,r)*Math.min(2,devicePixelRatio||1));if(r>0&&Math.abs(mm.width-want)>2){mm.width=mm.height=want;}mg.setTransform(mm.width/380,0,0,mm.width/380,0,0);}
/* buildings you can walk into get a warm colour on the map (shops, the bank, break-in houses, homes for sale) */
function mapMarkInteriors(){if(G.mapMarked)return;G.mapMarked=1;const g=base.getContext('2d'),k=MAPK,o=MAPO*MAPK;const X=x=>o+x*k;
 const paint=(x0,x1,z0,z1,home)=>{g.fillStyle=home?'#e7a64a':'#d98c3a';g.fillRect(X(x0),X(z0),(x1-x0)*k,(z1-z0)*k);g.strokeStyle='#fff3d6';g.lineWidth=3;g.strokeRect(X(x0)+1.5,X(z0)+1.5,(x1-x0)*k-3,(z1-z0)*k-3);};
 for(const I of INTL){const d=I.door;if(!d)continue;const b=BLDR.find(b=>d.x>b[0]-2.5&&d.x<b[1]+2.5&&d.z>b[2]-2.5&&d.z<b[3]+2.5);
  if(b)paint(b[0],b[1],b[2],b[3],I.kind==='home');else{const h=HOUSES.find(h=>Math.abs(h.x-d.x)<6&&Math.abs(h.z-d.z)<7);if(h)paint(h.x-5,h.x+5,h.z-4,h.z+4,I.kind==='home');}}
 g.font='bold 20px Inter, Arial';g.fillStyle='rgba(255,255,255,.9)';g.textAlign='center';g.fillText('REALTY',X(46.5),X(-80.5)+7);g.fillStyle='#ffb347';for(const L of [LOTS.used,LOTS.new,PGAR]){g.fillStyle=L===PGAR?'#8a8478':'#7a7a76';g.fillRect(X(L.x0),X(L.z0),(L.x1-L.x0)*k,(L.z1-L.z0)*k);}g.fillStyle='#ffb347';g.fillText('CHOP SHOP',X(134),X(43.5)+7);g.fillText('USED CARS',X(107),X(90)+7);g.fillText('PICKLEBALL',X(-53),X(-17)+7);g.fillText('MINI GOLF',X(-77),X(-82)+7);g.fillText('HOOPS',X(76),X(42)+7);g.fillText('MOTORS',X(134),X(88)+7);g.fillText('PARKING',X(134),X(109.5)+7);g.fillText('FEATHER CLUB (8PM–4AM)',X(120),X(2)+7);g.fillStyle='rgba(255,255,255,.9)';
 for(const p of POOLS){g.fillStyle='#3fb6d8';g.fillRect(X(p.x0),X(p.z0),(p.x1-p.x0)*k,(p.z1-p.z0)*k);}for(const q of GARAGES){g.fillStyle='#8a8478';g.fillRect(X(q.x0),X(q.z0),(q.x1-q.x0)*k,(q.z1-q.z0)*k);}}
/* big map zoom & pan: wheel or +/- buttons zoom (towards the cursor), drag to pan, ⌖ recentres on the goose */
const MAPV={zoom:1,cx:null,cz:null,drag:null};
function mapK(){return G.bigMap?.95*MAPV.zoom:EQ('binoculars')?1.6:3.2;}
function mapCenter(){return G.bigMap&&MAPV.cx!==null?[MAPV.cx,MAPV.cz]:[goose.pos.x,goose.pos.z];}
function mapZoom(f,lx,ly){const k0=mapK(),[cx,cz]=mapCenter();const z=clamp(MAPV.zoom*f,1,9);if(z===MAPV.zoom)return;const wx=cx+((lx??190)-190)/k0,wz=cz+((ly??190)-190)/k0;MAPV.zoom=z;const k1=mapK();MAPV.cx=wx-((lx??190)-190)/k1;MAPV.cz=wz-((ly??190)-190)/k1;if(z===1){MAPV.cx=null;MAPV.cz=null;}mapZoomUI();}
function mapZoomUI(){let e=$('mapzoom');if(!e){e=document.createElement('div');e.id='mapzoom';e.innerHTML='<button data-z="in" title="Zoom in">+</button><button data-z="out" title="Zoom out">−</button><button data-z="c" title="Back to the goose">⌖</button><span></span>';$('mapwrap').appendChild(e);
  const st=document.createElement('style');st.textContent='#mapzoom{display:none;position:absolute;right:16px;top:16px;flex-direction:column;gap:6px;align-items:center}#mapwrap.big #mapzoom{display:flex}#mapzoom button{width:38px;height:38px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(20,24,28,.85);color:#fff;font:800 20px Inter,Arial;cursor:pointer;pointer-events:auto}#mapzoom span{font:700 11px Inter,Arial;color:#ddd;text-shadow:0 1px 3px #000}';document.head.appendChild(st);
  e.addEventListener('mousedown',ev=>{ev.stopPropagation();const b=ev.target.closest('[data-z]');if(!b)return;ev.preventDefault();const z=b.dataset.z;if(z==='in')mapZoom(1.5);else if(z==='out')mapZoom(1/1.5);else{MAPV.cx=null;MAPV.cz=null;MAPV.zoom=1;mapZoomUI();}});}
 e.querySelector('span').textContent=MAPV.zoom.toFixed(1)+'×';}
function drawMap(){mapResize();if(G.prison){drawPrisonMap();return;}mapMarkInteriors();const W=380,c=W/2,k=mapK(),[MCX,MCZ]=mapCenter();mg.clearRect(0,0,W,W);mg.imageSmoothingQuality='high';mg.save();mg.beginPath();mg.arc(c,c,c,0,7);mg.clip();
 mg.drawImage(base,(MCX+MAPO)*MAPK-c/k*MAPK,(MCZ+MAPO)*MAPK-c/k*MAPK,W/k*MAPK,W/k*MAPK,0,0,W,W);
 const P2=(x,z)=>[c+(x-MCX)*k,c+(z-MCZ)*k];
 const dot=(x,z,r,f)=>{const [px,pz]=P2(x,z);mg.fillStyle=f;mg.beginPath();mg.arc(px,pz,r*(G.bigMap?.4:1),0,7);mg.fill();};
 for(const car of cars){const [px,pz]=P2(car.pos.x,car.pos.z);mg.save();mg.translate(px,pz);mg.rotate(-Math.atan2(car.dir.x,car.dir.z));mg.fillStyle='#e8e4d8';mg.fillRect(-4,-car.L*k/2,8,car.L*k);mg.restore();}
 const mark=(x,z,t)=>{const [px,pz]=P2(x,z);mg.fillStyle='#ff8a1f';mg.beginPath();mg.moveTo(px,pz-14);mg.lineTo(px+8,pz-2);mg.lineTo(px-8,pz-2);mg.fill();};
 const todo=MISSIONS.filter(m=>!SAVE.done.includes(m.id)).slice(0,3).map(m=>m.id);
 if(todo.includes('sandwich'))mark(ED.pos.x,ED.pos.z);if(todo.includes('home'))mark(-24,-34);if(todo.includes('grocery'))mark(19,36);if(todo.includes('traffic'))mark(0,-RZ);if(todo.includes('dog'))mark(DOG.pos.x,DOG.pos.z);if(todo.includes('hat'))mark(GARY.pos.x,GARY.pos.z);
 if(todo.includes('order'))mark(-4,-11);if(todo.includes('duet'))mark(STAGE.x,STAGE.z);if(todo.includes('rails')||todo.includes('conductor'))mark(TRAIN.cx,TRAIN.cz);if(todo.includes('burrito'))mark(26.7,-36.9);if(todo.includes('bell')||todo.includes('line'))mark(-44.5,0);if(todo.includes('grid'))for(const cm of CAMS)if(!cm.broken)mark(cm.x,cm.z);if(todo.includes('viral'))mark(TYLER.pos.x,TYLER.pos.z);
 if(todo.includes('timber')||todo.includes('paint')||todo.includes('geyser'))mark(51,17);if(todo.includes('megaphone'))mark(-4,-12);if(todo.includes('slip'))mark(25,34.6);if(todo.includes('mail'))mark(ROSA.pos.x,ROSA.pos.z);if(todo.includes('pressure'))mark(40,40);if(todo.includes('gang'))for(const f of FRIENDS)if(!f.follow)mark(f.pos.x,f.pos.z);if(todo.includes('mistaken'))mark(DUNCAN.pos.x,DUNCAN.pos.z);
 dot(NEST.x,NEST.z,7,'#e9d29a');
 mapQuests(P2);if(FRANK.active!==false){const [fx,fz]=P2(FRANK.pos.x,FRANK.pos.z);mapBadge(fx,fz,'?','#2ec4b6');}for(const f of FRIENDS){const [fx,fz]=P2(f.pos.x,f.pos.z);mapBadge(fx,fz,'♥','#27ae60');}{const [qx,qz]=P2(REOFFICE.door.x,REOFFICE.door.z-5);mapBadge(qx,qz,'⌂','#2f6b49');}if(HOME.own){const d=REI[HOME.own].door,[hx,hz]=P2(d.x,d.z);mapBadge(hx,hz,'★','#e7a64a');}
 for(const n of NPCS){if(n.active===false)continue;dot(n.pos.x,n.pos.z,6,n.role==='animal'?'#ff4b3e':n.state==='chase'||n.state==='escort'?'#ff6a4d':n.annoy>2?'#ffb357':'#ffffff');}
 dot(DOG.pos.x,DOG.pos.z,4.5,'#c98b4a');wpDraw(P2);
 if(G.bigMap&&MAPV.zoom>=2.2){mg.font=`700 ${Math.min(13,6+MAPV.zoom)}px Inter, Arial`;mg.textAlign='center';for(const I of INTL){if(!I.door||I.door.x<-500)continue;if(I.kind==='shop'&&I!==REOFFICE)continue;const [px,pz]=P2(I.door.x,I.door.z+(I.face||1)*-4);if(px<-40||px>420||pz<-20||pz>400)continue;const st=I.kind==='home'?reState(I.listing.id).st:null;const t=I.kind==='home'?`${I.listing.kind}${st==='own'?' (yours)':st==='sale'?' · '+money(I.listing.price):''}`:I.name;mg.lineWidth=3;mg.strokeStyle='rgba(0,0,0,.75)';mg.strokeText(t,px,pz);mg.fillStyle=I.kind==='home'?'#ffd58a':'#fff';mg.fillText(t,px,pz);}}
 mg.save();mg.translate(c,c);mg.rotate(-goose.h+Math.PI);mg.fillStyle='#fff';mg.strokeStyle='#ff8a1f';mg.lineWidth=3;mg.beginPath();mg.moveTo(0,-13);mg.lineTo(9,10);mg.lineTo(0,5);mg.lineTo(-9,10);mg.closePath();mg.fill();mg.stroke();mg.restore();
 mg.restore();mg.strokeStyle='rgba(255,255,255,.25)';mg.lineWidth=3;mg.beginPath();mg.arc(c,c,c-1.5,0,7);mg.stroke();
 mg.fillStyle='rgba(255,255,255,.8)';mg.font='bold 22px Inter, Arial';mg.textAlign='center';mg.fillText('N',c,26);}
const pips=[...document.querySelectorAll('.pip')];
function progressText(id){switch(id){
 case 'honk':{const left=Math.max(0,120-(G.t-P.honkT));return P.honkSet.size?`${P.honkSet.size}/5 people · ${Math.ceil(left)}s left`:'0/5 people';}
 case 'home':return `${Math.min(3,P.home.size)}/3 decorations in your nest`;
 case 'grocery':return `${P.groc.size}/4 products`;
 case 'traffic':return `${P.traffic}/4 cars stopped`;
 case 'dog':return P.dogOn?`Biscuit is chasing you: ${Math.min(10,P.dogT).toFixed(1)}s / 10s`:'Biscuit walks the park loop with Priya';
 case 'hat':return NAMES.hat.heldBy===goose?'Got it. Get to your nest!':'Gary patrols the north sidewalk with binoculars';
 case 'sandwich':return OBJS[0].heldBy===goose?'Got it. Get to your nest!':'Ed is on the bench east of the pond';
 case 'pressure':return `${Math.min(4,P.tires)}/4 tires popped`;
 case 'timber':return `${Math.min(3,P.trees)}/3 trees`+(goose.holding&&goose.holding.kind==='chainsaw'?' · click near a tree':' · chainsaw is at the construction site');
 case 'alarm':return 'Fell a tree onto a car, or land on a parked one';
 case 'megaphone':return `Best so far: ${P.megaBest}/6 people`;
 case 'slip':return `${P.slipped.size}/3 people slipped`;
 case 'geyser':return `${P.soaked.size}/3 people soaked`;
 case 'paint':return `${Math.min(40,P.prints)}/40 footprints`;
 case 'mail':return OBJS.find(o=>o.kind==='mailbag').heldBy===goose?'Got it. Get to your nest!':'Rosa walks the outer sidewalks';
 case 'gang':return `${P.gang}/3 friends with you`;
 case 'shawshank':return G.prison?'Tunnel, fence, or laundry truck':'Get busted first (police, or Animal Control at level 5+)';
 case 'timeserved':return G.prison?`${Math.max(0,Math.ceil(G.prison.sentence-G.prison.served))}h left`:'Get busted first';
 case 'ganged':return G.prison?(G.prison.gang?'Done':'Talk to a gang leader in the yard'):'Only in County Animal Detention';
 case 'standup':return G.prison?'Tank finds new fish during rec':'Only in County Animal Detention';
 case 'fivealarm':return `${FIRES.length}/3 fires burning right now`;
 case 'codethree':return RESP.length?'Responders are in town. Wait until they get out of the vehicle.':'Cause an emergency first';
 case 'mostwanted':return `Now: level ${G.level} of 8`;
 case 'gtg':return DALE.active?(DRV.car===TRUCK?'You have the truck!':'Chad’s truck is parked nearby. Press V next to it.'):'Animal Control comes at menace level 4 (or 3 if Linda calls)';
 case 'joyride':return `${Math.min(3,DRV.stolen.size)}/3 vehicles stolen`;
 case 'airmail':return `${P.beaned.size}/3 people beaned`;
 case 'fetch':return `${Math.min(3,P.fetches)}/3 fetches · the frisbee is by the pond`;
 case 'order':return G.meeting?`Meeting in session! ${P.disrupt}/3 disruptions`:'HOA meeting: noon to 1:30 PM by the HOA table';
 case 'duet':return G.karaoke?`T-Bone is on stage! ${P.duet}/3 honks`:'Sets at 10 AM and 6 PM, Murphy’s Tavern';
 case 'rails':return "Earl's train runs in the Whitakers' front yard";
 case 'conductor':return NAMES.ehat.heldBy===goose?'Got it. Get to your nest!':'Earl wears it on his porch. Jump for it.';
 case 'grid':return `${P.cams.size}/4 cameras broken`;
 case 'burrito':return OBJS.find(o=>o.kind==='burrito').heldBy===goose?(P.burritoSeen?'You were seen. Drop it and try again.':'Unseen so far. Get to your nest!'):"On Gary's porch table";
 case 'bell':return `${P.bells}/3 rings`;
 case 'line':return OBJS.find(o=>o.kind==='wafers').heldBy===goose?'Got it. Get to your nest. Fast.':'On the table outside St. Brendan’s';
 case 'viral':return `Britt has ${G.followers.toLocaleString()} followers`;
 case 'mistaken':return DUNCAN.follow?'Duncan is with you. Now get Animal Control after you (level 4).':'Bring Duncan along first (T near him in the pond)';
 case 'legend':return P.legendArmed?`Cool off: ${LEVELS[G.level][1]} → Local Pest`:`Reach level 5 · now level ${G.level}`;}return '';}
let objHTML='';
function renderObj(){const list=(G.prison?MISSIONS.filter(m=>PRM.includes(m.id)):MISSIONS).filter(m=>!SAVE.done.includes(m.id)).slice(0,3);const h=list.length?'<h4>OBJECTIVES</h4>'+list.map(m=>`<div class="m"><b>${esc(m.name)}</b><span>${esc(progressText(m.id))}</span></div>`).join(''):'<h4>ALL MISSIONS DONE</h4><div class="m"><span>Westhaven will never recover. Keep going anyway.</span></div>';if(h!==objHTML){objHTML=h;$('obj').innerHTML=h;}}
let hudT=0;
function hudUpdate(dt){const lv=G.level;$('lvname').textContent=LEVELS[lv][1];pips.forEach((p,i)=>{p.className='pip'+(i<lv?(lv>=4?' on hot':' on'):'');});$('pips').classList.toggle('alarm',lv>=6);
 const next=LEVELS[Math.min(LEVELS.length-1,lv+1)][0],prev=LEVELS[lv][0];$('mbar').firstChild.style.width=(lv>=LEVELS.length-1?100:(G.menace-prev)/(next-prev)*100)+'%';$('stam').firstChild.style.width=goose.stam+'%';
 let st='';if(DRV.car)st=`Driving ${carLabel(DRV.car)} · ${Math.round(Math.abs(DRV.car.sp)*2.237)} mph`;else if(goose.jet||(EQ('jetpack')&&goose.air))st=`Jetpack fuel: ${Math.max(0,goose.fuel||0).toFixed(1)}s`;else if(goose.paint&&goose.paint.t>0)st='Painted feet. Go make a mess.';else if(RESP.some(r=>r.kind==='fed'&&r.state!=='leave'))st='Federal agents are hunting you. Get in the pond.';else if(RESP.some(r=>r.kind==='police'&&r.state!=='leave'))st='Police pursuit! Lose them, or hide until things cool down.';else if(DALE.active&&DALE.cmode!=='leave')st='Animal Control is after you. Swim or hide.';else if(goose.swim)st='Swimming. The town forgets faster.';else if(goose.hidden)st='Hidden in the hedge.';else if(goose.sleep)st='Asleep in the nest.';else if(goose.inStore)st='Inside Westhaven Market.';else if(goose.tired)st='Out of breath.';$('status').textContent=st;
 if(G.prison)prisonHud();$('breadn').textContent=SAVE.bread;$('cashn').textContent='$'+SAVE.cash;lifeHud();
 hudT-=dt;if(hudT<=0){hudT=.25;renderObj();}
 // prompt
 let pr='';const fr=DRV.car?null:(FRIENDS.find(f=>dist(f.pos,goose.pos)<2.8)||(biscuitNear()?DOG:null));const sc=DRV.car?null:(goose.holding?null:nearestStealable());
 if(DRV.car)pr='<span class="kbd">W/S</span> Drive &nbsp; <span class="kbd">A/D</span> Steer &nbsp; <span class="kbd">Space</span> Brake &nbsp; <span class="kbd">Q</span> Horn &nbsp; <span class="kbd">V</span> Get out';
 else if(sc&&!fr)pr=`<span class="kbd">V</span> Steal ${esc(carLabel(sc))}`;
 else 
if(fr)pr=`<span class="kbd">T</span> ${fr.follow?'Tell '+esc(fr.name)+' to stay':'Hang out with '+esc(fr.name)}`;
 else if(FRANK.active!==false&&FRANK.sit&&dist(FRANK.pos,goose.pos)<2.6&&!goose.holding)pr='<span class="kbd">T</span> Sit with Frank';
 else if(!goose.holding&&Math.hypot(CHURCH.rope.x-goose.pos.x,CHURCH.rope.z-goose.pos.z)<1.4)pr='<span class="kbd">Click</span> Pull the bell rope';
 else if(goose.holding){const h=goose.holding;const tip=h.kind==='chainsaw'?(nearestTree(2.2)?'Cut down this tree':'Rev it (find a tree or a tire)'):h.kind==='megaphone'?'MEGA-HONK':h.kind==='wrench'?(HYD.some(q=>Math.hypot(q.x-goose.pos.x,q.z-goose.pos.z)<1.8)?'Open the hydrant':'Find a fire hydrant'):'';
  const lab=tip||itemLabel(h);pr=`<span class="kbd">Click</span> ${esc(lab)} &nbsp; `+(lab!=='Throw it'?'<span class="kbd">X</span> Throw &nbsp; ':'')+`<span class="kbd">E</span> Drop`+(h.food?` &nbsp; <span class="kbd">R</span> Eat`:'');}
 else if(nearWheel(goose.pos.x+fwd().x*.7,goose.pos.z+fwd().z*.7))pr='<span class="kbd">Click</span> Peck the tire';
 else{const o=grabTarget();if(o)pr=o.mass>2?(o.kind==='trashcan'?'Sprint into it or <span class="kbd">Click</span> peck to knock it over':`${esc(o.name)}: too heavy for a goose`):`<span class="kbd">E</span> Grab ${esc(o.name)}`;
  else if(NAMES.hat.heldBy===GARY&&dist(GARY.pos,goose.pos)<1.8)pr='<span class="kbd">Space</span> jump, then <span class="kbd">E</span> to snatch the hat';
  else if(Math.hypot(goose.pos.x-NEST.x,goose.pos.z-NEST.z)<1.6&&!goose.sit)pr='Your nest. <span class="kbd">Z</span> sit down and sleep';}
 if(G.prison)pr=prisonPrompt();else{const tp=sbPrompt()||moneyPrompt()||lifePrompt()||townPrompt()||sbPromptLow();if(tp)pr=tp;}
 const pe=$('prompt');if(pr){pr=relabel(pr);if(pe._pr!==pr){pe._pr=pr;pe.innerHTML=pr;}pe.classList.remove('hidden');}else pe.classList.add('hidden');
 if(bannerT>0){bannerT-=dt;if(bannerT<=0)$('banner').classList.remove('show');}
 drawMap();}

/* ---------- tab panel ---------- */
let tabSel='missions';
const RES=[['gary','Gary Pritchard','Neighborhood Watch Captain','Retired claims adjuster. Keeps a spreadsheet of disturbances and 14 security cameras. A goose stole his breakfast burrito in 2019.','Hates you'],
 ['barbara','Linda McGillicuddy','HOA President','Has a binder for everything, including Acceptable Decorative Lawn Animal Standards (47 pages).','Wants you banned'],
 ['todd','Todd “T-Bone” Henderson','Failed Local Celebrity','Briefly famous in 1998. Runs karaoke at Murphy’s Tavern and sells hot sauce from his garage.','Wants to make you a star'],
 ['hank','Dennis Kowalski','Hardware Store Owner','Third-generation hardware man. Six identical flannel shirts. Distrusts cordless leaf blowers.','Likes you. Hates when you touch the merchandise'],
 ['tyler','Brittany “Britt” Wallace','Social Media Influencer','Suburban lifestyle curator with 1,842 followers (some of them real). You are her problematic little brand ambassador.','Wants to film you'],
 ['frank','Frank Dombrowski','Retired School Janitor','37 years of spotting trouble early. Sits on his bench with a thermos. Press T to sit with him.','Secretly on your side'],
 ['bixby','Kevin Bixby','The Town’s Only IT Guy','Temporary contract since 2017. Maintains every camera in town and fixes things by restarting them.','Wants to explain you'],
 ['doris','Marlene Whitaker','Retired Teacher','Believes in the stern talking-to. Bets with Earl on how long Gary keeps his temper.','Amused, until you take Gerald'],
 ['earl','Earl Whitaker','Retired Electrician','Fifteen years on a toy train that has never finished a full lap.','Amused, until you take the hat'],
 ['patrick','Father Patrick O’Malley','Overworked Priest','Leaky roof, thermostat arguments, a parking-lot committee since 2014. Calls you “the feathered test of patience.”','Forgives almost anything'],
 ['dale','Chadwick “Chad” Reynolds','Animal Control Officer','Seventeen years, never lost an animal. Owns a laminated flowchart for dogs and a handwritten one for squirrels.','Wants to capture you']];
const WHERE={patrol:'Patrolling the north sidewalk',meet:'At the HOA meeting (park)',home:'At home',rounds:'Doing HOA rounds',table:'At the HOA table',garage:'Selling hot sauce in his driveway',set:'On stage at Murphy’s',recruit:'Wandering, looking for talent',yard:'At the hardware yard',karaoke:'At Murphy’s Tavern',content:'Making content in the park',bench:'On his bench',commute:'Walking to the office',work:'In the office',porch:'On the porch',church:'At St. Brendan’s'};
function renderTab(){$('mlist').innerHTML=MISSIONS.map(m=>{const w=WARD.find(x=>x.id===m.reward);const done=SAVE.done.includes(m.id);const wp=!done&&missionPos(m.id);return `<div class="mi${done?' done':''}"><h4>${esc(m.name)}</h4><p>${esc(m.desc)}</p><div class="rw">${done?'':esc(progressText(m.id))+' · '}Reward: ${esc(w.name)}</div>${wp?`<button class="btn" style="margin-top:8px;padding:6px 12px;min-height:0" data-wpm="${m.id}">Set waypoint</button>`:''}</div>`;}).join('');
 $('mlist').onclick=e=>{const b=e.target.closest('[data-wpm]');if(!b)return;const m=MISSIONS.find(x=>x.id===b.dataset.wpm),p=missionPos(m.id);if(p){wpSet(p.x,p.z,m.name);toggleTab();}};
 const n=SAVE.done.length;
 const wb=w=>{const un=unlockedW(w.id);const m=MISSIONS.find(m=>m.reward===w.id);const fd=FOUND.find(f=>f[0]===w.id);return `<button class="wi${SAVE.equip[w.id]?' on':''}" data-w="${w.id}" ${un?'':'disabled'}><b>${esc(w.name)}</b><small>${un?esc(w.fx)+(SAVE.equip[w.id]?' · Wearing':''):m?'Mission: '+esc(m.name):'Lost & Found: '+esc(fd?fd[4]:'somewhere in town')}</small></button>`;};
 const cnt=WARD.filter(w=>unlockedW(w.id)).length;
 $('wgrid').innerHTML=`<button class="wi on" data-open="1" style="grid-column:1/-1"><b>Open the dressing room (O)</b><small>See it on him before you commit. Save outfits.</small></button><p class="note" style="grid-column:1/-1;margin:0">${cnt} of ${WARD.length} items unlocked. One item per slot; bonuses stack across slots.</p>`+SLOTS.map(([sl,lab])=>`<h4 style="grid-column:1/-1;margin:10px 0 0;font-size:12px;letter-spacing:.06em;color:var(--bill2)">${lab.toUpperCase()}</h4>`+WARD.filter(w=>w.slot===sl).map(wb).join('')).join('')
  +'<h4 style="grid-column:1/-1;margin:10px 0 0;font-size:12px;letter-spacing:.06em;color:var(--bill2)">FEATHERS & HONK</h4>'
  +FEATHER_OPTS.map(f=>`<button class="wi${SAVE.feather===f[0]?' on':''}" data-f="${f[0]}" ${fOwn(f)?'':'disabled'}><b>${esc(f[1])}</b><small>${fOwn(f)?'Feathers':f[3]?'Dye job at '+f[3]:'Finish '+f[2]+' missions'}</small></button>`).join('')
  +HONK_OPTS.map(f=>`<button class="wi${SAVE.honk===f[0]?' on':''}" data-h="${f[0]}" ${n>=f[2]?'':'disabled'}><b>${esc(f[1])}</b><small>${n>=f[2]?'Honk sound':'Finish '+f[2]+' missions'}</small></button>`).join('');
 $('reslist').innerHTML=RES.map(([id,nm,role,bio,rel])=>{const n=NPCS.find(q=>q.id===id);const where=n.id==='dale'?(n.active?'In town. Hunting you.':'Waiting for a call'):n.active===false?'Indoors':(WHERE[n.blockKey]||'Around town');const mood=n.enc>=3||n.annoy>3?'Remembers you. Not fondly.':n.met?'Has met you':'Hasn’t met you yet';return `<div class="mi"><h4>${esc(nm)}</h4><p><b>${esc(role)}.</b> ${esc(bio)}</p><div class="rw">${esc(rel)} · ${esc(mood)} · Now: ${esc(where)}</div></div>`;}).join('');
 renderQuestTab();renderLifeTab();renderSBTab();
 $('posts').innerHTML=POSTS.length?POSTS.map(p=>`<div class="post"><b>${esc(p.author)}</b><time>${esc(p.tm)}</time><p>${esc(p.text)}</p></div>`).join(''):'<p class="note">Nothing yet. The neighbors have not noticed you. Yet.</p>';}
$('wgrid').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.open){toggleTab();setTimeout(()=>wrOpen(INSIDE===THREADS),30);return;}if(b.dataset.w){const w=WARD.find(x=>x.id===b.dataset.w);const on=!SAVE.equip[w.id];for(const x of WARD)if(x.slot===w.slot)delete SAVE.equip[x.id];if(on)SAVE.equip[w.id]=true;}if(b.dataset.f)SAVE.feather=b.dataset.f;if(b.dataset.h){SAVE.honk=b.dataset.h;initAudio();sHonk(.25,.5);}persist();applyLook();renderTab();});
$('tabbtns').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;tabSel=b.dataset.t;for(const x of $('tabbtns').children)x.classList.toggle('on',x===b);for(const id of ['missions','quests','life','wardrobe','res','feedp'])$('t-'+id).classList.toggle('hidden',id!==tabSel);});
function toggleTab(){if(G.paused)return;G.tab=!G.tab;muteLoops();$('tabp').classList.toggle('hidden',!G.tab);if(G.tab){renderTab();unlockPointer();}for(const k in keys)keys[k]=false;}
function muteLoops(){if(AC)for(const k in LOOPS)setLoop(k,0);}
function setPause(p){G.paused=p;if(p)muteLoops();$('pause').classList.toggle('hidden',!p);if(p){unlockPointer();for(const k in keys)keys[k]=false;}else canvas.focus();}

/* ---------- settings ---------- */
function syncSettings(){$('sSens').value=S.sens;$('oSens').textContent=(+S.sens).toFixed(1);$('sDist').value=S.dist;$('oDist').textContent=(+S.dist).toFixed(1);$('sVol').value=S.vol;$('oVol').textContent=Math.round(S.vol*100);$('sInv').checked=S.inv;$('sShadow').checked=S.shadow;$('sHi').checked=S.hi;if(master)master.gain.value=S.vol;sun.castShadow=S.shadow;persist();}
$('sSens').oninput=e=>{S.sens=+e.target.value;syncSettings();};$('sDist').oninput=e=>{S.dist=+e.target.value;syncSettings();};$('sVol').oninput=e=>{S.vol=+e.target.value;syncSettings();};
$('sInv').onchange=e=>{S.inv=e.target.checked;syncSettings();};$('sShadow').onchange=e=>{S.shadow=e.target.checked;syncSettings();applyGfx();};$('sHi').onchange=e=>{S.hi=e.target.checked;syncSettings();resize();};
/* graphics quality: render scale, shadows and draw distance */
function applyGfx(){const q=S.gfx,sh=S.shadow&&q!=='low';if(renderer.shadowMap.enabled!==sh||sun.castShadow!==sh){renderer.shadowMap.enabled=sh;sun.castShadow=sh;scene.traverse(o=>{if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material])m.needsUpdate=true;}});}
 renderer.shadowMap.type=q==='high'?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;const ms=q==='high'?(S.hi?4096:2048):1024;if(sun.shadow.mapSize.x!==ms){sun.shadow.mapSize.set(ms,ms);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null;}}
 camera.far=q==='low'?220:q==='medium'?320:420;camera.updateProjectionMatrix();if(scene.fog){scene.fog.near=q==='low'?50:q==='medium'?70:80;scene.fog.far=q==='low'?170:q==='medium'?240:300;}resize();$('sGfx')&&($('sGfx').value=q);persist();}
{const box=$('settings');const l=document.createElement('label');l.innerHTML='Graphics<select id="sGfx" style="margin-left:auto;background:#222;color:#fff;border:1px solid #555;border-radius:6px;padding:3px 6px"><option value="low">Low (old laptops)</option><option value="medium">Medium</option><option value="high">High</option></select>';box.insertBefore(l,box.querySelector('label.chk'));
 const f=document.createElement('label');f.className='chk';f.innerHTML='Show FPS<input type="checkbox" id="sFps">';box.appendChild(f);const g=document.createElement('p');g.className='note';g.style.cssText='margin:6px 0 0;font-size:11px;opacity:.75';g.textContent='Graphics card in use: '+GPU.name+(GPU.soft?' (software: no GPU! Turn on hardware acceleration in your browser.)':'');box.appendChild(g);
 $('sGfx').value=S.gfx;$('sGfx').onchange=e=>{S.gfx=e.target.value;S.gfxSet=true;applyGfx();toast(`<em>Graphics: ${S.gfx}.</em>`);};$('sFps').checked=!!S.fps;$('sFps').onchange=e=>{S.fps=e.target.checked;persist();};}
const FPSM={t:0,n:0,v:60,el:null,low:0};
function fpsTick(dt){FPSM.t+=dt;FPSM.n++;if(FPSM.t>=.5){FPSM.v=FPSM.n/FPSM.t;FPSM.t=0;FPSM.n=0;
  if(G.started&&!G.paused&&!S.gfxSet&&S.gfx!=='low'){FPSM.low=FPSM.v<24?FPSM.low+.5:0;if(FPSM.low>=8&&!G.fpsTip){G.fpsTip=1;toast(`<em>Running slow (${Math.round(FPSM.v)} FPS).</em>Press Esc and set Graphics to ${S.gfx==='high'?'Medium':'Low'} in Settings.`,'bad');}}}
 if(!FPSM.el){FPSM.el=document.createElement('div');FPSM.el.style.cssText='position:fixed;left:50%;bottom:6px;transform:translateX(-50%);font:700 11px Inter,Arial;color:#9f9;background:rgba(0,0,0,.5);padding:2px 6px;border-radius:5px;z-index:60;pointer-events:none';document.body.appendChild(FPSM.el);}
 FPSM.el.style.display=S.fps?'block':'none';if(S.fps)FPSM.el.textContent=Math.round(FPSM.v)+' FPS · '+S.gfx;}
applyGfx();
syncSettings();
$('bResume').onclick=()=>setPause(false);
$('bRestart').onclick=()=>{location.hash='';location.reload();};
$('bKeys').onclick=keysOpen;$('bKeysBack').onclick=()=>{KEYREB.on=null;$('keysp').classList.add('hidden');};$('bKeysReset').onclick=()=>{KEYB=Object.assign({},KEYDEF);keyRev();try{localStorage.removeItem('honk-keys');}catch(e){}$('keysmsg').textContent='Back to the defaults.';keysUI();relabelStatic();};relabelStatic();
$('bSet1').onclick=()=>{$('pause').classList.remove('hidden');$('bResume').textContent='Back';G.paused=true;};
$('bNew').onclick=()=>{initAudio();$('menu').classList.add('hidden');$('hud').classList.remove('hidden');$('bResume').textContent='Resume';$('pause').classList.add('hidden');G.paused=false;G.started=true;G.t=0;cam.pos.set(goose.pos.x-8,4,goose.pos.z);canvas.focus();
 setTimeout(()=>toast('<em>Westhaven</em>Your nest is on the west bank of the pond.'),600);setTimeout(()=>d1Start(),2600);};
$('bResume').addEventListener('click',()=>{if(!G.started){$('pause').classList.add('hidden');G.paused=false;}});

/* ---------- main loop ---------- */
applyLook();renderObj();loadGooseModel();loadHumanModels();
let last=performance.now();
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
/* ---------- traffic on the road network ----------
   Town traffic drives the NAV road graph and picks a turn at every junction, so nobody does the same lap forever.
   Busy junctions get traffic lights, the rest get stop signs. (The armored truck still does its one loop. It's policy.) */
const TR=(()=>{const N=NAV.nodes,A=NAV.adj,jOf=new Int16Array(N.length).fill(-1),J=[];
 N.forEach((n,i)=>{if(A[i].length<3)return;let k=J.findIndex(j=>Math.hypot(j.x-n.x,j.z-n.z)<7);if(k<0){k=J.length;J.push({x:n.x,z:n.z,ns:[],arms:[]});}J[k].ns.push(i);jOf[i]=k;});
 for(const j of J){for(const i of j.ns)for(const v of A[i])if(jOf[v]<0){const dx=N[v].x-j.x,dz=N[v].z-j.z,l=Math.hypot(dx,dz)||1;j.arms.push({x:dx/l,z:dz/l});}
  const nearTown=Math.hypot(j.x,j.z)<75;j.kind=j.arms.length>=4||nearTown?'light':'stop';j.t=rand(0,25);}
 return {J,jOf};})();
const LMAT={r:M(0xff2a20,{emi:0xff2a20,emissiveIntensity:2.2}),y:M(0xffb020,{emi:0xffb020,emissiveIntensity:2.2}),g:M(0x30ff70,{emi:0x30ff70,emissiveIntensity:2.2})};
// light cycle (25 s): x green 0–9, x yellow 9–11.5, all red 11.5–12.5, z green 12.5–21.5, z yellow 21.5–24, all red 24–25
function lightFor(j,axis){const t=j.t%25,x=axis==='x';if(t<9)return x?'g':'r';if(t<11.5)return x?'y':'r';if(t<12.5)return 'r';if(t<21.5)return x?'r':'g';if(t<24)return x?'r':'y';return 'r';}
(()=>{const poleM=M(0x3a3f45,{metalness:.5,roughness:.5}),headM=M(0x1d2024,{roughness:.6});
 const stopT=ctex(256,256,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,256,256);g.fillStyle='#c0392b';g.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;g.lineTo(128+118*Math.cos(a),128+118*Math.sin(a));}g.fill();g.fillStyle='#fff';g.font='900 74px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('STOP',128,132);},false);
 const stopM=new THREE.MeshStandardMaterial({map:stopT,roughness:.6});const backM=M(0x9aa0a6,{metalness:.4});
 for(const j of TR.J){j.heads=[];
  if(j.kind==='light'){for(const s of [1,-1]){const px=j.x+s*5.1,pz=j.z+s*5.1;if(onRoad(px,pz))continue;const g=new THREE.Group();g.position.set(px,0,pz);scene.add(g);cyl(.07,.09,4.2,poleM,0,2.1,0,g,8);addKnock(addCol(px-.13,px+.13,pz-.13,pz+.13,4.2),{x:px,z:pz,group:g,what:'a traffic light'});
    for(const axis of ['x','z']){const h=new THREE.Group();h.position.set(axis==='x'?0:-s*.0,3.6,0);g.add(h);h.rotation.y=axis==='x'?(s>0?Math.PI/2:-Math.PI/2):(s>0?0:Math.PI);h.translateZ(.18);box(.32,.95,.26,headM,0,0,0,h);
     const lamp=mesh(new THREE.SphereGeometry(.11,10,8),LMAT.r,0,.3,.14,h,false);j.heads.push({axis,lamp,st:''});}}}
  else for(const u of j.arms){const rx=u.z,rz=-u.x;const px=j.x+u.x*6.2+rx*4.6,pz=j.z+u.z*6.2+rz*4.6;if(onRoad(px,pz))continue;const g=new THREE.Group();g.position.set(px,0,pz);g.rotation.y=Math.atan2(u.x,u.z);scene.add(g);addKnock(addCol(px-.1,px+.1,pz-.1,pz+.1,2.3),{x:px,z:pz,group:g,what:'a stop sign'});
   cyl(.04,.04,2.3,poleM,0,1.15,0,g,6);const f=mesh(new THREE.CircleGeometry(.38,8),stopM,0,2.2,.03,g,false);f.rotation.z=Math.PI/8;const bk=mesh(new THREE.CircleGeometry(.38,8),backM,0,2.2,.02,g,false);bk.rotation.y=Math.PI;bk.rotation.z=Math.PI/8;}}
 // a few speed limit signs on the long roads
 const slT=ctex(200,260,(g)=>{g.fillStyle='#fff';g.fillRect(0,0,200,260);g.strokeStyle='#111';g.lineWidth=8;g.strokeRect(8,8,184,244);g.fillStyle='#111';g.textAlign='center';g.font='900 30px Arial';g.fillText('SPEED',100,48);g.fillText('LIMIT',100,82);g.font='900 92px Arial';g.fillText('25',100,160);g.font='700 17px Arial';g.fillText('GEESE: PLEASE',100,212);g.fillText('DON’T',100,234);},false);
 const slM=new THREE.MeshStandardMaterial({map:slT,roughness:.6});
 for(const [x,z,ry] of [[0,-31,0],[0,31,Math.PI],[-41,0,Math.PI/2],[41,0,-Math.PI/2],[110,-123,0],[-110,123,Math.PI],[-153,60,Math.PI/2],[153,-10,-Math.PI/2],[60,-73,0]]){if(onRoad(x,z))continue;const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);cyl(.04,.04,2.2,poleM,0,1.1,0,g,6);addKnock(addCol(x-.1,x+.1,z-.1,z+.1,2.2),{x,z,group:g,what:'a speed limit sign'});mesh(new THREE.PlaneGeometry(.55,.72),slM,0,2.1,.03,g,false);}})();
function trafLights(dt){for(const j of TR.J){if(j.kind!=='light')continue;j.t+=dt;for(const h of j.heads){const st=lightFor(j,h.axis);if(st===h.st)continue;h.st=st;h.lamp.material=LMAT[st];h.lamp.position.y=st==='r'?.3:st==='y'?0:-.3;}}}
function trafLane(i,d1,d2,out){const n=NAV.nodes[i];let rx=-d1.z,rz=d1.x;if(d2){const r2x=-d2.z,r2z=d2.x;let ax=rx+r2x,az=rz+r2z;const l=Math.hypot(ax,az);if(l>.2){ax/=l;az/=l;const k=Math.max(.6,ax*rx+az*rz);rx=ax/k;rz=az/k;}}out.x=n.x+rx*1.75;out.z=n.z+rz*1.75;return out;}
function trafDir(a,b){const A=NAV.nodes[a],B=NAV.nodes[b],dx=B.x-A.x,dz=B.z-A.z,l=Math.hypot(dx,dz)||1;return {x:dx/l,z:dz/l};}
function trafPick(b,from){const o=NAV.adj[b].filter(v=>v!==from);return o.length?pick(o):from;}
function trafPlace(c,used){const N=NAV.nodes;for(let tries=0;tries<200;tries++){const a=Math.floor(Math.random()*N.length);if(NAV.adj[a].length!==2||TR.jOf[a]>=0)continue;const n=N[a];if(Math.abs(n.x)>600)continue;if(used.some(u=>Math.hypot(u.x-n.x,u.z-n.z)<18))continue;
  const b=pick(NAV.adj[a]);c.tr={path:[a,b]};while(c.tr.path.length<7)c.tr.path.push(trafPick(c.tr.path[c.tr.path.length-1],c.tr.path[c.tr.path.length-2]));
  const d=trafDir(a,b),p=trafLane(a,d,null,{});c.pos.set(p.x,0,p.z);c.hd=Math.atan2(d.x,d.z);c.dir={x:d.x,z:d.z};c.g.position.copy(c.pos);c.g.rotation.y=c.hd;used.push(n);return;}}
function trafInit(){if(TR.ready)return;TR.ready=true;const used=[];for(const c of cars){if(c.armor||c.stolen)continue;c.lane=null;trafPlace(c,used);}}
const _tA={},_tB={};
// returns the speed cap from lights and stop signs for this car
function trafControl(c,dt){const P=c.tr.path,N=NAV.nodes;let jk=-1,dist=0,prev=c.pos;for(let k=1;k<P.length&&dist<26;k++){const n=N[P[k]];dist+=Math.hypot(n.x-prev.x,n.z-prev.z);prev=n;if(TR.jOf[P[k]]>=0){jk=TR.jOf[P[k]];break;}}
 if(c.trJ!==undefined&&c.trJ!==jk){const o=TR.J[c.trJ];if(Math.hypot(o.x-c.pos.x,o.z-c.pos.z)>9){c.trJ=undefined;c.stopDone=-1;c.stopW=0;}}
 if(jk<0)return 1e9;const j=TR.J[jk],dj=Math.hypot(j.x-c.pos.x,j.z-c.pos.z);if(dj<6.2){c.trJ=jk;return 1e9;}if(c.trJ===jk)return 1e9;
 const sd=dj-7.4;const axis=Math.abs(j.x-c.pos.x)>Math.abs(j.z-c.pos.z)?'x':'z';
 if(j.kind==='light'){const st=lightFor(j,axis);if(st==='g'||(st==='y'&&sd<2.5))return 1e9;return Math.max(0,sd*1.5);}
 if(c.stopDone===jk)return 1e9;if(sd<1.4&&c.v<.5){c.stopW=(c.stopW||0)+dt;if(c.stopW>1){c.stopDone=jk;c.trJ=jk;}}return Math.max(0,sd*1.5);}
function trafMove(c,tv,dt){const P=c.tr.path,N=NAV.nodes;const d1=trafDir(P[0],P[1]),d2=trafDir(P[1],P[2]);trafLane(P[1],d1,d2,_tA);
 let dT=Math.hypot(_tA.x-c.pos.x,_tA.z-c.pos.z);const ahead=(_tA.x-c.pos.x)*d1.x+(_tA.z-c.pos.z)*d1.z;
 if(dT<3.2||ahead<.4){P.shift();P.push(trafPick(P[P.length-1],P[P.length-2]));return trafMove(c,tv,0)||0;}
 const turn=1-(d1.x*d2.x+d1.z*d2.z);if(turn>.25&&dT<12)tv=Math.min(tv,turn>1.2?3.2:4.8);
 let ax=_tA.x,az=_tA.z;if(dT<7){const d3=trafDir(P[2],P[3]);trafLane(P[2],d2,d3,_tB);const k=(7-dT)/7*.5;ax+=(_tB.x-ax)*k;az+=(_tB.z-az)*k;}
 c.v=approach(c.v,tv,(tv<c.v?14:3.5)*dt);if(c.hd===undefined)c.hd=Math.atan2(d1.x,d1.z);
 const want=Math.atan2(ax-c.pos.x,az-c.pos.z);c.hd+=clamp(angD(c.hd,want)*3,-2.4,2.4)*dt*clamp(c.v/3,.3,1);
 c.pullT=Math.max(0,(c.pullT||0)-dt);const po=approach(c.off||0,c.pullT>0?1.5:0,1.6*dt);const dOff=po-(c.off||0);c.off=po;
 const fx=Math.sin(c.hd),fz=Math.cos(c.hd);c.pos.x+=fx*c.v*dt-fz*dOff;c.pos.z+=fz*c.v*dt+fx*dOff;c.dir={x:fx,z:fz};c.g.position.copy(c.pos);c.g.rotation.y=c.hd;return 0;}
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

/* =====================================================================
   WESTHAVEN COUNTY ANIMAL DETENTION CENTER  (a separate map, far away)
   ===================================================================== */
const PX=1000,PZ=0;
const PR={built:false,actors:[],guards:[],inmates:[],cellDoors:[],roofs:[],lights:[],acorns:[],objs:[]};
const PZONES={cellblock:[-55,-12,-46,-8],mess:[-6,22,-46,-24],laundry:[28,56,-46,-24],yard:[-6,40,-6,40],admin:[-55,-25,20,46],walls:[-62,62,-52,52]};
const inZ=(z,x,y)=>{const r=PZONES[z];return x>r[0]&&x<r[1]&&y>r[2]&&y<r[3];};
const CELLW=5;const cellX=i=>-54+CELLW*i+CELLW/2;// 8 cells per row, centers
const CELLS=[];for(let i=0;i<8;i++){CELLS.push({x:cellX(i),z:-43.5,row:'n',i,front:-41,door:null});CELLS.push({x:cellX(i),z:-10.5,row:'s',i,front:-13,door:null});}
const MYCELL=CELLS[6];// north row, 4th cell
const GANGS={pandas:{name:'Trash Pandas',col:0x8d939a,turf:[32,6],leader:null,rep:0,favor:'snack',favorText:'Bring us a contraband snack from the kitchen. Or buy one from Weasel. We do not ask questions.',joinLine:'You’re a Panda now. Nobody touches a Panda.'},
 mob:{name:'Mallard Mob',col:0x2f8a4a,turf:[2,33],leader:null,rep:0,favor:'honkguard',favorText:'Show us some nerve. Honk at a guard three times during rec. Don’t get caught.',joinLine:'Welcome to the Mob, cousin. Family looks after family.'},
 squirrels:{name:'Squirrel Syndicate',col:0xa84a1e,turf:[-1,4],leader:null,rep:0,favor:'acorns',favorText:'Business is nuts. Bring me three acorns from under the old oak. Carry ’em one at a time and talk to me.',joinLine:'You’re in the Syndicate. We’ll put you on the nut ledger.'},
 possums:{name:'Possum Posse',col:0x6a3a8a,turf:[31,33],leader:null,rep:0,favor:'playdead',favorText:'Prove you’re one of us. Play dead (sit with Z) right next to a guard for six seconds. It’s an art.',joinLine:'*plays dead in approval* …You’re Posse now.'}};
const PRSHOP=[['spoon','A spoon',6,'Dig. Slowly. Behind the poster in your cell.'],['cutters','Wire cutters',12,'There’s a soft spot in the yard fence on the east side. Then the drain pipe.'],['snack','Contraband snack',2,'Panda currency.'],['cap','Guard’s cap',9,'Guards ignore you for a minute and a half.'],['phone','Smuggled phone',14,'Call in your friends from town. Guards will be busy for a while.'],['schedule','Laundry truck schedule',3,'Information is also contraband.']];
function pp(x,z){return V(PX+x,0,PZ+z);}
function pIn(z){return inZ(z,goose.pos.x-PX,goose.pos.z-PZ);}
/* ---------- critters ---------- */
function critter(sp){const g=new THREE.Group();const fur=M(sp.c,{roughness:.95}),bel=M(sp.belly||sp.c,{roughness:.95}),dk=M(sp.dark||0x1a1a1a,{roughness:.9}),or=M(0xf07a1a,{roughness:.8});const s=sp.s||1;const legs=[];let head;
 if(sp.bird){const b=sph(.24,fur,0,.42,0,g,14,10);b.scale.set(.85,.8,1.25);const jb=cyl(.235,.235,.14,or,0,.42,0,g,14);jb.scale.set(.9,1,1.3);jb.rotation.x=Math.PI/2;
  head=new THREE.Group();head.position.set(0,.78,.18);g.add(head);cyl(.06,.08,.3,fur,0,-.14,-.02,head,8);sph(.12,sp.headC?M(sp.headC,{roughness:.6}):fur,0,0,0,head,12,10);const bill=box(.09,.05,.17,M(sp.bill||0xf2b134),0,-.02,.13,head);if(sp.hook){bill.scale.set(1,1.6,.8);}sph(.02,dk,.07,.03,.06,head,6,6);sph(.02,dk,-.07,.03,.06,head,6,6);
  for(const x of [-.08,.08]){const l=new THREE.Group();l.position.set(x,.24,0);g.add(l);cyl(.018,.018,.24,M(sp.bill||0xf2b134),0,-.12,0,l,5);box(.08,.02,.1,M(sp.bill||0xf2b134),0,-.24,.04,l);legs.push(l);}
  for(const x of [-1,1]){const w=sph(.15,fur,x*.2,.46,-.03,g,10,8);w.scale.set(.35,.7,1.2);}}
 else if(sp.shell){const sh=mesh(new THREE.SphereGeometry(.42,16,10,0,Math.PI*2,0,Math.PI/2),M(0x5a6b3a,{roughness:.7}),0,.18,0,g);sh.scale.set(1,.75,1.2);const rim=cyl(.43,.43,.08,or,0,.2,0,g,16);rim.scale.z=1.2;
  head=new THREE.Group();head.position.set(0,.28,.55);g.add(head);sph(.12,fur,0,0,0,head,10,8);sph(.02,dk,.06,.04,.09,head,6,6);sph(.02,dk,-.06,.04,.09,head,6,6);
  for(const [x,z] of [[-.3,.3],[.3,.3],[-.3,-.3],[.3,-.3]]){const l=new THREE.Group();l.position.set(x,.16,z);g.add(l);cyl(.07,.07,.16,fur,0,-.08,0,l,6);legs.push(l);}}
 else{const L=sp.long||1;const b=sph(.22,fur,0,.36,0,g,14,10);b.scale.set(sp.wide||.9,.85,1.35*L);const jb=cyl(.2,.2,.2*L,or,0,.36,-.02,g,14);jb.scale.set((sp.wide||.9)*1.05,1,.95);jb.rotation.x=Math.PI/2;
  const be=sph(.15,bel,0,.3,.05,g,10,8);be.scale.set(.9,.6,1.3*L);
  head=new THREE.Group();head.position.set(0,.5,.3*L+.06);g.add(head);sph(.15,fur,0,0,0,head,12,10);const sn=cone(.08,sp.snout||.16,M(sp.snoutC||sp.c),0,-.03,.15,head,8);sn.rotation.x=Math.PI/2;sph(.025,dk,0,-.03,.15+(sp.snout||.16)/2,head,6,6);
  if(sp.mask){const m=box(.27,.07,.05,M(sp.mask),0,.03,.12,head);}for(const x of [-.06,.06])sph(.022,M(0x0d0d0d),x,.04,.13,head,6,6);
  for(const x of [-1,1]){const e=sp.floppy?box(.07,.14,.04,dk,x*.13,-.02,0,head):cone(.05,sp.ear||.1,sp.earC?M(sp.earC):fur,x*.09,.13,-.02,head,6);if(sp.floppy)e.rotation.z=x*.3;else e.rotation.z=-.25*x;}
  for(const [x,z] of [[-.12,.18*L],[.12,.18*L],[-.12,-.18*L],[.12,-.18*L]]){const l=new THREE.Group();l.position.set(x,.24,z);g.add(l);cyl(.04,.035,.24,sp.legC?M(sp.legC):fur,0,-.12,0,l,6);legs.push(l);}
  if(sp.tail==='ringed'){for(let i=0;i<5;i++){const t=cyl(.05,.05,.09,i%2?dk:fur,0,.36+i*.02,-.32*L-i*.08,g,8);t.rotation.x=1.2;}}
  else if(sp.tail==='bushy'){const t=sph(.13,fur,0,.6,-.32*L,g,10,8);t.scale.set(.8,1.8,.7);t.rotation.x=-.3;}
  else if(sp.tail==='thin'){const t=cyl(.02,.012,.4,M(sp.tailC||0xe8b0b0),0,.32,-.45*L,g,5);t.rotation.x=1.3;}
  else if(sp.tail==='curly'){const t=mesh(new THREE.TorusGeometry(.05,.015,5,10,4.5),fur,0,.42,-.33*L,g);}
  else if(sp.tail==='stub'){sph(.05,fur,0,.42,-.31*L,g,6,6);}}
 mergeKids(g);mergeKids(head);const band=new THREE.Group();head.add(band);band.visible=false;g.scale.setScalar(s);g.traverse(o=>{if(o.isMesh)o.castShadow=true;});return {g,legs,head,band};}
function mergeKids(grp){const by=new Map();const kids=grp.children.filter(o=>o.isMesh);for(const o of kids){o.updateMatrix();let g=o.geometry.clone();g.applyMatrix4(o.matrix);if(g.index)g=g.toNonIndexed();if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));const k=o.material.uuid;if(!by.has(k))by.set(k,{mat:o.material,geos:[]});by.get(k).geos.push(g);grp.remove(o);}
 for(const {mat,geos} of by.values()){let n=0;for(const g of geos)n+=g.attributes.position.count;const P=new Float32Array(n*3),N=new Float32Array(n*3),U=new Float32Array(n*2);let o=0;for(const g of geos){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);U.set(g.attributes.uv.array,o*2);o+=g.attributes.position.count;}
  const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(P,3));bg.setAttribute('normal',new THREE.BufferAttribute(N,3));bg.setAttribute('uv',new THREE.BufferAttribute(U,2));bg.computeBoundingSphere();const m=new THREE.Mesh(bg,mat);m.castShadow=true;m.receiveShadow=true;grp.add(m);}}
function setBandana(a,hex){const b=a.mesh.band;b.clear();if(!hex){b.visible=false;return;}const t=mesh(new THREE.TorusGeometry(.14,.03,6,14),M(hex,{roughness:.8}),0,-.08,0,b,false);t.rotation.x=Math.PI/2+.25;b.visible=true;}
const SPEC={raccoon:{c:0x8d939a,belly:0xb8bcc0,mask:0x1a1a1a,tail:'ringed',ear:.1,snoutC:0xe8e8e8},duck:{c:0xf2efe6,headC:0x1f6e43,bill:0xf2b134,bird:true},squirrel:{c:0xa8582a,belly:0xe8c9a0,tail:'bushy',ear:.12,snout:.1,s:.85},possum:{c:0xb8b8b0,belly:0xe8e8e0,earC:0x222222,snoutC:0xf0c0c8,tail:'thin',snout:.2,long:1.15},
 ferret:{c:0xd8c8a8,mask:0x5a4a3a,long:1.6,wide:.7,tail:'thin',tailC:0xc8b898,snout:.11},tortoise:{c:0x8a8a5a,shell:true,s:1.1},bulldog:{c:0xc8a070,belly:0xf0e0c8,floppy:true,dark:0x6a4a3a,wide:1.25,snout:.06,tail:'stub',s:1.35},parrot:{c:0x2ecc40,headC:0xe74c3c,bill:0x333333,bird:true,hook:true,s:.85},rabbit:{c:0xd8d0c4,belly:0xf4f0ea,ear:.24,earC:0xe8c0c0,tail:'stub',snout:.07,snoutC:0xe8c0c0,s:.85},skunk:{c:0x1a1a1a,belly:0xf4f4f4,mask:0xf4f4f4,tail:'bushy',ear:.08,snout:.12,s:.9},beaver:{c:0x7a5230,belly:0x9a7250,tail:'stub',ear:.06,snout:.08,wide:1.1,s:1.05},chicken:{c:0xf6f4ee,headC:0xf6f4ee,bill:0xf2b134,bird:true,s:.85},fox:{c:0xd2691e,belly:0xf4ead8,tail:'bushy',ear:.14,snout:.2,s:.95},pig:{c:0xf0b8b0,snout:.05,snoutC:0xe8a0a0,floppy:true,dark:0xe0a0a0,tail:'curly',wide:1.15,s:1.25},owl:{c:0x8a6a4a,headC:0x9a7a5a,bill:0x3a3a3a,bird:true,s:1.05}};
/* ---------- build the map (lazily, the first time you're sent there) ---------- */
function buildPrison(){if(PR.built)return;PR.built=true;const bg=new THREE.Group();scene.add(bg);const X=x=>PX+x,Z=z=>PZ+z;
 const bx=(w,h,d,m,x,y,z,p)=>box(w,h,d,m,X(x),y,Z(z),p||bg);const pcol=(x0,x1,z0,z1,h,ns)=>{const c=addCol(X(x0),X(x1),Z(z0),Z(z1),h);if(ns)c.noStand=true;return c;};
 const conc=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95,color:col(0xcfcac0)});const cblock=new THREE.MeshStandardMaterial({map:TX.brick,roughness:.9,color:col(0xb8b2a8)});const grey=wallMat(0xa8a49c,TX.concrete);
 {const g=new THREE.PlaneGeometry(420,420);scaleUV(g,90,90);const m=mesh(g,new THREE.MeshStandardMaterial({map:TX.grass,roughness:1,color:col(0xc8c0a0)}),X(0),0,Z(0),scene,false);m.rotation.x=-Math.PI/2;}
 strip(X(-62),X(62),Z(-52),Z(52),.008,conc,4);strip(X(-6),X(40),Z(-6),Z(40),.012,new THREE.MeshStandardMaterial({color:col(0xa8906a),roughness:1}),4);strip(X(8),X(26),Z(10),Z(26),.016,new THREE.MeshStandardMaterial({color:col(0x6a6e74),roughness:.9}),4);
 strip(X(41),X(49),Z(52),Z(140),.01,asph,8);
 // outer wall with razor wire, gate on the south side
 const wall=(x0,x1,z0,z1)=>{const w=x1-x0,d=z1-z0;const g=new THREE.BoxGeometry(w,7,d);scaleUV(g,Math.max(w,d)/4,7/4);mesh(g,grey,X((x0+x1)/2),3.5,Z((z0+z1)/2),bg);pcol(x0,x1,z0,z1,40,true);proxy(X(x0),X(x1),Z(z0),Z(z1),7);
  const coil=mesh(new THREE.CylinderGeometry(.35,.35,Math.max(w,d),10,1,true),new THREE.MeshStandardMaterial({color:col(0x9aa0a6),metalness:.8,roughness:.3,wireframe:true}),X((x0+x1)/2),7.3,Z((z0+z1)/2),bg,false);coil.rotation.set(w>d?0:Math.PI/2,0,w>d?Math.PI/2:0);};
 wall(-62,62,-52.5,-51.5);wall(-62.5,-61.5,-52,52);wall(61.5,62.5,-52,52);wall(-62,40,51.5,52.5);wall(50,62,51.5,52.5);
 const gate=box(10,6.5,.4,M(0x5a6068,{metalness:.6,roughness:.4}),X(45),3.25,Z(52),scene);PR.gate={m:gate,c:pcol(40,50,51.6,52.4,40,true),open:0};
 const drain=mesh(new THREE.CircleGeometry(.9,16),M(0x1a1a1a),X(61.4),.9,Z(30),scene,false);drain.rotation.y=-Math.PI/2;for(let i=-2;i<=2;i++){const b2=box(.06,1.7,.06,M(0x777777,{metalness:.7}),X(61.35),.9,Z(30+i*.35),scene,false);}PR.drain={x:61,z:30};
 // guard towers
 for(const [x,z] of [[-58,-48],[58,-48],[-58,48],[58,48]]){bx(3,9,3,grey,x,4.5,z);bx(4.4,2.4,4.4,M(0x3a4048),x,10.2,z);bx(4.8,.3,4.8,M(0x2a2f36),x,11.6,z);pcol(x-1.5,x+1.5,z-1.5,z+1.5,40,true);}
 // a building with an interior: walls only (merged), roof separate so it can hide when you're inside
 const room=(x0,x1,z0,z1,h,doors,name,wallM,roofHex)=>{const t=.5;const seg=(a0,a1,fixed,horiz)=>{for(const [s0,s1] of a0<a1?[[a0,a1]]:[])void 0;};
  const run=(horiz,fixed,a0,a1)=>{let cuts=doors.filter(d=>d.h===horiz&&Math.abs(d.at-fixed)<.01).sort((p,q)=>p.a0-q.a0);let s=a0;const pieces=[];for(const d of cuts){if(d.a0>s)pieces.push([s,d.a0]);s=d.a1;}if(s<a1)pieces.push([s,a1]);
   for(const [p0,p1] of pieces){if(horiz){const g=new THREE.BoxGeometry(p1-p0,h,t);scaleUV(g,(p1-p0)/3,h/3);mesh(g,wallM,X((p0+p1)/2),h/2,Z(fixed),bg);pcol(p0,p1,fixed-t/2,fixed+t/2,h+.3);proxy(X(p0),X(p1),Z(fixed-t/2),Z(fixed+t/2),h);}
    else{const g=new THREE.BoxGeometry(t,h,p1-p0);scaleUV(g,(p1-p0)/3,h/3);mesh(g,wallM,X(fixed),h/2,Z((p0+p1)/2),bg);pcol(fixed-t/2,fixed+t/2,p0,p1,h+.3);proxy(X(fixed-t/2),X(fixed+t/2),Z(p0),Z(p1),h);}}};
  run(true,z0,x0,x1);run(true,z1,x0,x1);run(false,x0,z0,z1);run(false,x1,z0,z1);
  for(const d of doors){if(d.h)bx(d.a1-d.a0,h-2.8,t,wallM,(d.a0+d.a1)/2,2.8+(h-2.8)/2,d.at);else bx(t,h-2.8,d.a1-d.a0,wallM,d.at,2.8+(h-2.8)/2,(d.a0+d.a1)/2);}
  const roof=box(x1-x0+.8,.4,z1-z0+.8,M(roofHex||0x5a5f66,{roughness:.8}),X((x0+x1)/2),h+.2,Z((z0+z1)/2),scene);PR.roofs.push({m:roof,x0,x1,z0,z1});PLAT.push({x0:X(x0),x1:X(x1),z0:Z(z0),z1:Z(z1),y:h+.4,roof:true});
  if(name){const tx=signTex(name,'#1d2b44','#f4f1ea',1024,150,`900 ${name.length>14?72:96}px Impact, Arial`);const sm=new THREE.MeshStandardMaterial({map:tx,roughness:.6});const front=doors[0];let sx,sz,ry=0;if(front.h){sx=(front.a0+front.a1)/2;sz=front.at+(front.at>(z0+z1)/2?.3:-.3);ry=front.at>(z0+z1)/2?0:Math.PI;}else{sx=front.at+(front.at>(x0+x1)/2?.3:-.3);sz=(front.a0+front.a1)/2;ry=front.at>(x0+x1)/2?Math.PI/2:-Math.PI/2;}const pl=mesh(new THREE.PlaneGeometry(Math.min(9,name.length*.6+2),1.1),sm,X(sx),h-.9,Z(sz),scene,false);pl.rotation.y=ry;}};
 room(-55,-12,-46,-8,8,[{h:false,at:-12,a0:-29.5,a1:-24.5}],'CELL BLOCK A',cblock,0x4a4f56);
 room(-6,22,-46,-24,6,[{h:true,at:-24,a0:6,a1:10}],'MESS HALL',cblock,0x5a4a44);
 room(28,56,-46,-24,6,[{h:true,at:-24,a0:30,a1:34},{h:true,at:-24,a0:42,a1:50}],'LAUNDRY',cblock,0x4a5a66);
 room(-55,-25,20,46,6,[{h:false,at:-25,a0:30,a1:34}],'ADMINISTRATION',wallMat(0xd8d2c6,TX.concrete),0x3a4048);
 // cells: bars + bunks + toilets; doors are separate so they can open
 const barM=M(0x6f767e,{metalness:.8,roughness:.35});const bunkM=M(0x8a9096,{metalness:.5}),matM=M(0x5a7a9a,{roughness:.9}),wht=M(0xf0f0ec,{roughness:.3});
 for(const c of CELLS){const x0=c.x-CELLW/2,x1=c.x+CELLW/2;const fz=c.front;const back=c.row==='n'?-46:-8;
  // side walls
  for(const sx of [x0,x1]){bx(.25,3.2,Math.abs(fz-back),cblock,sx,1.6,(fz+back)/2);pcol(sx-.12,sx+.12,Math.min(fz,back),Math.max(fz,back),3.4);}
  // bars with a 1.4m door in the middle
  for(let x=x0+.2;x<x1;x+=.25){if(Math.abs(x-c.x)<.7)continue;bx(.05,3.2,.05,barM,x,1.6,fz);}bx(CELLW,.12,.12,barM,c.x,3.15,fz);
  pcol(x0,c.x-.7,fz-.08,fz+.08,3.4);pcol(c.x+.7,x1,fz-.08,fz+.08,3.4);
  const dg=new THREE.Group();dg.position.set(X(c.x),0,Z(fz));scene.add(dg);for(let k=0;k<6;k++)box(.05,3,.05,barM,-.62+k*.25,1.5,0,dg);box(1.4,.1,.08,barM,0,2.9,0,dg);box(1.4,.1,.08,barM,0,.15,0,dg);
  c.door={g:dg,c:pcol(c.x-.7,c.x+.7,fz-.1,fz+.1,3.4),open:1,want:1};
  const bz=back+(c.row==='n'?.6:-.6);bx(2.2,.5,.9,bunkM,c.x-1,.45,bz);bx(2,.15,.8,matM,c.x-1,.75,bz);bx(2.2,.08,.9,bunkM,c.x-1,1.9,bz);bx(2,.15,.8,matM,c.x-1,2.02,bz);
  for(const px of [-2,0])for(const pz of [-.4,.4])bx(.06,2.1,.06,bunkM,c.x-1+px+(px?1.05:.05)-0,1.05,bz+pz);
  bx(.5,.45,.5,wht,c.x+1.6,.22,back+(c.row==='n'?.4:-.4));
  c.bed={x:c.x-1,z:bz};pcol(c.x-2.1,c.x+.1,bz-.45,bz+.45,.85);}
 // the poster in your cell (the tunnel is behind it)
 {const t=ctex(128,180,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#f6c36a');gr.addColorStop(1,'#e05a3a');g.fillStyle=gr;g.fillRect(0,0,w,h);g.fillStyle='#fff';g.beginPath();g.arc(64,70,30,0,7);g.fill();g.fillStyle='#2a2a2a';g.font='900 18px Impact, Arial';g.textAlign='center';g.fillText('HANG IN',64,140);g.fillText('THERE',64,162);},false);
  PR.poster=mesh(new THREE.PlaneGeometry(.9,1.25),new THREE.MeshStandardMaterial({map:t,roughness:.8}),X(MYCELL.x+.9),1.7,Z(-45.7),scene,false);PR.hole=mesh(new THREE.CircleGeometry(.42,14),M(0x0b0b0b),X(MYCELL.x+.9),.5,Z(-45.73),scene,false);PR.hole.visible=false;PR.hole.scale.setScalar(.01);}
 // dayroom tables
 for(const [x,z] of [[-44,-27],[-34,-27],[-24,-27]]){bx(2.4,.1,1.2,M(0x9aa0a6,{metalness:.5}),x,.85,z);bx(.2,.8,.2,M(0x6f767e),x,.4,z);bx(2.4,.08,.35,M(0x6f767e),x,.48,z-1);bx(2.4,.08,.35,M(0x6f767e),x,.48,z+1);pcol(x-1.2,x+1.2,z-.6,z+.6,.9);}
 {const tv=box(1.6,1,.1,M(0x111111,{roughness:.2}),X(-54.6),2.6,Z(-27),scene);tv.rotation.y=Math.PI/2;}
 // mess hall
 PR.tables=[];for(let r=0;r<3;r++)for(let k=0;k<2;k++){const x=k?16.5:-.5,z=-40+r*6;bx(5,.1,1.4,M(0x9aa0a6,{metalness:.5}),x,.85,z);bx(.3,.8,.3,M(0x6f767e),x,.4,z);bx(5,.08,.4,M(0x6f767e),x,.48,z-1.1);bx(5,.08,.4,M(0x6f767e),x,.48,z+1.1);pcol(x-2.5,x+2.5,z-.7,z+.7,.9);PR.tables.push({x,z});}
 bx(16,1.1,1.2,M(0xc8ccd0,{metalness:.6,roughness:.3}),8,.55,-43);pcol(0,16,-43.6,-42.4,1.1);
 // laundry
 for(let k=0;k<6;k++){const x=31+k*4;bx(1.8,1.8,1.4,M(0xf0f0ec,{roughness:.3}),x,.9,-45);const dr=mesh(new THREE.CircleGeometry(.45,16),M(0x2a3a4a,{roughness:.1,metalness:.5}),X(x),1,Z(-44.29),bg,false);}pcol(30,53,-46,-44.2,1.8);
 PR.fold=[];for(const x of [34,40]){bx(3,.1,1.4,M(0xd8d2c6),x,.9,-34);bx(.2,.85,.2,M(0x6f767e),x,.45,-34);pcol(x-1.5,x+1.5,-34.7,-33.3,1);PR.fold.push({x,z:-34});for(let i=0;i<3;i++)bx(.5,.08+i*.0,.5,M([0x5a7a9a,0xe8e8e8,0xf07a1a][i]),x-1+i*.9,.98,-34);}
 PR.bin={x:46,z:-27.5};{const bm=M(0x3a5a8a,{roughness:.8});bx(1.6,.9,1.2,bm,46,.55,-27.5);bx(1.5,.2,1.1,M(0xe8e8e0),46,1,-27.5);for(const sx of [-.6,.6])for(const sz of [-.4,.4])cyl(.08,.08,.1,M(0x111111),X(46+sx),.06,Z(-27.5+sz),scene,8);}
 // yard: chain-link fence with a soft spot on the east side
 const fm=M(0x9aa0a6,{metalness:.6,roughness:.4});const linkM=new THREE.MeshStandardMaterial({color:col(0xb8bec4),transparent:true,opacity:.32,side:THREE.DoubleSide,metalness:.5,depthWrite:false});
 const fence=(x0,z0,x1,z1,key)=>{const L=Math.hypot(x1-x0,z1-z0);for(let t=0;t<=L+.01;t+=3){cyl(.06,.06,4.2,fm,X(x0+(x1-x0)*t/L),2.1,Z(z0+(z1-z0)*t/L),bg,6);}const p=mesh(new THREE.PlaneGeometry(L,4),linkM,X((x0+x1)/2),2,Z((z0+z1)/2),scene,false);p.rotation.y=Math.atan2(-(z1-z0),x1-x0);
  const c=pcol(Math.min(x0,x1)-.08,Math.max(x0,x1)+.08,Math.min(z0,z1)-.08,Math.max(z0,z1)+.08,40,true);if(key)PR[key]={m:p,c};return c;};
 fence(-6,-6,14,-6);fence(18,-6,40,-6);fence(-6,-6,-6,40);fence(-6,40,40,40);fence(40,-6,40,20);fence(40,20,40,28,'soft');fence(40,28,40,40);
 {const yg=new THREE.Group();yg.position.set(X(16),0,Z(-6));scene.add(yg);box(4,4,.08,M(0x7a8088,{metalness:.6}),0,2,0,yg,false);PR.ygate={g:yg,c:pcol(14,18,-6.1,-5.9,40,true),open:0};}
 // yard props
 ctree(X(-1),Z(3),1.5);bx(.15,3.2,.15,M(0x555555),17,1.6,9.6);bx(1.8,1.1,.08,M(0xf4f4f4),17,3.4,10);
 for(let r=0;r<3;r++){bx(8,.15,.8,M(0x8a9096,{metalness:.5}),32,.4+r*.45,2+r*.9);pcol(28,36,1.6+r*.9,2.4+r*.9,.48+r*.45);}
 bx(.6,1,.6,M(0xb8bec4,{metalness:.6}),1,.5,35);{const pd=mesh(new THREE.CircleGeometry(2.6,20),new THREE.MeshStandardMaterial({color:col(0x5a7a8a),roughness:.05,metalness:.3}),X(3),.02,Z(33),scene,false);pd.rotation.x=-Math.PI/2;}
 for(const [x,z] of [[29,33],[34,33]]){bx(2.4,.1,1.4,M(0x8a6a4a),x,.8,z);bx(2.4,.08,.35,M(0x6a4a3a),x,.45,z-1);bx(2.4,.08,.35,M(0x6a4a3a),x,.45,z+1);pcol(x-1.2,x+1.2,z-.7,z+.7,.85);}
 bx(2,.4,.6,M(0x2a2a2a),8,.25,24);bx(1.6,.06,.06,M(0xb8bec4,{metalness:.8}),8,1,24);for(const s of [-1,1])cyl(.2,.2,.08,M(0x111111),X(8+s*.8),1,Z(24),scene,12).rotation.z=Math.PI/2;
 // the woods outside
 for(let i=0;i<200;i++){const a=rand(0,6.28),r=rand(80,150);tree(X(Math.cos(a)*r),Z(Math.sin(a)*r),rand(1.2,2),false);}buildInst();for(const k in INST)delete INST[k];
 const ext=[[-120,120,-122,-118],[-120,120,118,122],[-122,-118,-120,120],[118,122,-120,120]];for(const e of ext)pcol(e[0],e[1],e[2],e[3],80,true);
 mergeStatic(bg);
 // searchlights (ground circles that sweep)
 PR.search=[[-58,-48],[58,-48],[-58,48],[58,48]].map(([x,z],i)=>{const m=mesh(new THREE.CircleGeometry(3.4,24),new THREE.MeshBasicMaterial({color:0xfff6d0,transparent:true,opacity:.28,depthWrite:false}),0,.05,0,scene,false);m.rotation.x=-Math.PI/2;return {tx:x,tz:z,m,a:i*1.6,x:0,z:0};});
 PR.alarmL=new THREE.PointLight(0xff2020,0,60,1.5);PR.alarmL.position.set(X(0),12,Z(0));scene.add(PR.alarmL);
 // laundry truck
 {const c=makeCar('van',0xe8e8e0);const t=signTex('COUNTY LINENS','#e8e8e0','#2c4a7a',1024,150,'900 96px Impact, Arial');for(const s of [-1,1]){const p=mesh(new THREE.PlaneGeometry(3.4,.5),new THREE.MeshStandardMaterial({map:t}),s*(c.W/2+.01),1.4,-.3,c.g,false);p.rotation.y=s*Math.PI/2;}scene.add(c.g);c.g.visible=false;PR.truck={c,state:'away',pos:V(X(45),0,Z(120)),hd:Math.PI};}
 // the residents
 buildPrisonCast();prHelpers();
 // prison minimap
 const pc=document.createElement('canvas');pc.width=pc.height=600;const g=pc.getContext('2d'),k=4,o=300,Xm=x=>o+x*k;g.fillStyle='#4a5a3a';g.fillRect(0,0,600,600);g.fillStyle='#8f8a80';g.fillRect(Xm(-62),Xm(-52),124*k,104*k);
 g.fillStyle='#a8906a';g.fillRect(Xm(-6),Xm(-6),46*k,46*k);g.fillStyle='#5a5f66';for(const [n,r] of Object.entries(PZONES))if(n!=='yard'&&n!=='walls')g.fillRect(Xm(r[0]),Xm(r[2]),(r[1]-r[0])*k,(r[3]-r[2])*k);
 g.fillStyle='#2a2a2a';g.fillRect(Xm(-62),Xm(-52),124*k,4);g.fillRect(Xm(-62),Xm(52)-4,124*k,4);g.fillRect(Xm(-62),Xm(-52),4,104*k);g.fillRect(Xm(62)-4,Xm(-52),4,104*k);g.fillStyle='#8a5a2a';g.fillRect(Xm(40),Xm(52)-4,10*k,4);
 g.font='bold 18px Inter, Arial';g.fillStyle='rgba(255,255,255,.8)';g.textAlign='center';g.fillText('CELLS',Xm(-33),Xm(-26));g.fillText('MESS',Xm(8),Xm(-34));g.fillText('LAUNDRY',Xm(42),Xm(-34));g.fillText('YARD',Xm(17),Xm(18));g.fillText('ADMIN',Xm(-40),Xm(34));
 PR.mapBase=pc;}
/* ---------- the cast ---------- */
/* inmates all came out of the same mold; now each gets its own coat, build and one thing they wear */
function tintHex(hex,dh,ds,dl){const c=new THREE.Color(hex),o={};c.getHSL(o);c.setHSL((o.h+dh+1)%1,clamp(o.s+ds,0,1),clamp(o.l+dl,.04,.96));return c.getHex();}
const COATS={raccoon:[0x8d939a,0x6f747a,0xa9a49a,0x7d7468,0x5d6166],duck:[0xf2efe6,0x9a7a55,0x7d6248,0xe8e2d0,0x5a5048],squirrel:[0xa8582a,0x8a8a86,0x6d4a2e,0xc06a32,0x3b3330],possum:[0xb8b8b0,0x8f8f88,0xd0ccc0,0x6e6a66],rabbit:null,skunk:null,beaver:null,chicken:[0xf4f0e6,0xb5562a,0x2a2a2a,0xd9a441,0x8b4a2b],fox:[0xd9692a,0xb84a1c,0x8a8a8a,0xe0a060]};
const DUCKHEAD=[0x1f6e43,0x7d6248,0x1f6e43,0x2a2f3a,0xf2efe6];
function specVary(sp,kind){const v=Object.assign({},sp);const pal=COATS[kind];v.c=pal?pick(pal):sp.c;v.c=tintHex(v.c,rand(-.02,.02),rand(-.08,.08),rand(-.07,.07));
 if(sp.belly)v.belly=tintHex(sp.belly,0,0,rand(-.08,.05));if(kind==='duck')v.headC=pick(DUCKHEAD);
 v.s=(sp.s||1)*rand(.82,1.22);v.wide=(sp.wide||.9)*rand(.82,1.3);v.long=(sp.long||1)*rand(.9,1.15);if(sp.snout||!sp.bird)v.snout=(sp.snout||.16)*rand(.8,1.25);v.ear=(sp.ear||.1)*rand(.75,1.35);return v;}
const PACC=['beanie','beanie','headband','glasses','eyepatch','toothpick','chain','none','none','shades','scar','bowtie','cap'];
function inmateAcc(a,kind,force){const h=a.mesh.head,bird=SPEC[kind]&&SPEC[kind].bird,k=force||pick(PACC);a.acc=k;const c=pick([0xc0392b,0x2c3e50,0x27ae60,0xf39c12,0x8e44ad,0x16a085,0xd35400,0x34495e,0xecf0f1]);
 const y0=bird?.1:.13;
 if(k==='beanie'){const b=mesh(new THREE.SphereGeometry(.13,10,6,0,Math.PI*2,0,Math.PI/2),M(c,{roughness:.95}),0,y0-.02,-.01,h,false);b.scale.set(1.05,.85,1.05);cyl(.135,.135,.04,M(tintHex(c,0,0,-.1)),0,y0-.02,-.01,h,10);}
 else if(k==='cap'){cyl(.13,.13,.06,M(c),0,y0,0,h,10);box(.16,.015,.12,M(c),0,y0-.03,.13,h);}
 else if(k==='headband'){const t=mesh(new THREE.TorusGeometry(.148,.018,5,14),M(c),0,.05,0,h,false);t.rotation.x=Math.PI/2;}
 else if(k==='glasses'||k==='shades'){const m=M(k==='shades'?0x0d0d0d:0x222222);for(const x of [-.065,.065]){const r=mesh(new THREE.TorusGeometry(.035,.008,4,10),m,x,.045,.145,h,false);if(k==='shades')mesh(new THREE.CircleGeometry(.035,10),M(0x111111),x,.045,.146,h,false);}box(.05,.008,.008,m,0,.05,.147,h);}
 else if(k==='eyepatch'){box(.06,.05,.02,M(0x111111),.065,.045,.145,h);const t=mesh(new THREE.TorusGeometry(.15,.006,4,16),M(0x111111),0,.05,0,h,false);t.rotation.set(Math.PI/2-.3,0,.4);}
 else if(k==='toothpick'){const t=cyl(.006,.006,.14,M(0xe8d5a0),.04,-.06,.2,h,4);t.rotation.set(Math.PI/2,0,.5);}
 else if(k==='chain'){const t=mesh(new THREE.TorusGeometry(.13,.014,5,16),M(0xd4af37,{metalness:.8,roughness:.3}),0,-.13,.02,h,false);t.rotation.x=Math.PI/2+.4;}
 else if(k==='bowtie'){const m=M(c);for(const s of [-1,1]){const w=cone(.04,.07,m,s*.035,-.14,.1,h,4);w.rotation.z=s*Math.PI/2;}}
 else if(k==='scar'){box(.012,.09,.01,M(0xd8a0a0),-.07,.06,.14,h).rotation.z=.4;}
 else if(k==='grad'){box(.24,.02,.24,M(0x111111),0,y0+.03,0,h).rotation.y=Math.PI/4;cyl(.1,.1,.06,M(0x111111),0,y0,0,h,10);}
 else if(k==='fedora'){cyl(.2,.2,.015,M(0x3b3128),0,y0-.01,0,h,14);cyl(.11,.13,.1,M(0x3b3128),0,y0+.04,0,h,12);cyl(.131,.131,.025,M(0x111111),0,y0+.005,0,h,12);}
 else if(k==='spikes'){const t=mesh(new THREE.TorusGeometry(.14,.025,5,14),M(0x111111),0,-.13,.02,h,false);t.rotation.x=Math.PI/2+.4;for(let i=0;i<8;i++){const a2=i/8*Math.PI*2;const s=cone(.018,.05,M(0xcccccc,{metalness:.8}),Math.cos(a2)*.16,-.13+Math.sin(a2)*.05,.02+Math.sin(a2)*.15,h,5);s.rotation.set(Math.PI/2,0,-a2+Math.PI/2);}}
 else if(k==='toque'){cyl(.1,.12,.16,M(0xf4f4f4),0,y0+.06,0,h,12);sph(.12,M(0xf4f4f4),0,y0+.16,0,h,10,6).scale.set(1.1,.6,1.1);}}
// floating markers so you can find the people who matter
const PMARK={};function pMark(a,ch,colr){const t=ctex(64,64,(g)=>{g.fillStyle=colr;g.beginPath();g.arc(32,32,28,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=4;g.stroke();g.fillStyle='#fff';g.font='900 34px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(ch,32,34);},false);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,transparent:true}));s.scale.set(.42,.42,1);s.renderOrder=5;scene.add(s);PMARK[a.id]={s,a};}
function pMarkUpdate(){for(const k in PMARK){const m=PMARK[k],a=m.a;const d=dist(a.pos,goose.pos);m.s.visible=!!G.prison&&d<40;if(m.s.visible){m.s.position.set(a.pos.x,(a.mesh?a.mesh.g.scale.y:1)*1.25+.25+Math.sin(G.t*2.5)*.04,a.pos.z);const k2=clamp(d/14,.8,2.2);m.s.scale.set(.42*k2,.42*k2,1);}}}
function pActor(o){const a=Object.assign({pos:pp(o.at[0],o.at[1]),rot:rand(0,6),spd:0,sayCD:0,bubbleT:0,h2:o.guard?1.9:1.1,path:[],wait:0,state:'idle',t:0},o);
 if(o.guard){a.h=makeHuman(o.look);a.h.g.position.copy(a.pos);}else{a.mesh=critter(o.role?SPEC[o.sp]:specVary(SPEC[o.sp],o.sp));scene.add(a.mesh.g);a.mesh.g.position.copy(a.pos);if(o.gang)setBandana(a,GANGS[o.gang].col);if(!o.role&&!o.leader)inmateAcc(a,o.sp);a.pace=o.role?1:rand(.75,1.3);
  a.fav={rec:[rand(2,36),rand(2,36)],free:[rand(-50,-18),rand(-37,-17)]};}
 a.vkey=o.vkey||(o.guard?'grunt_m':null);a.vrate=o.vrate||1;a.voice=o.voice||(o.guard?120:260);PR.actors.push(a);(o.guard?PR.guards:PR.inmates).push(a);return a;}
function buildPrisonCast(){const C=i=>[CELLS[i].x,CELLS[i].z];
 const gm=(gang,sp,names,cells,lines)=>names.map((nm,i)=>{const a=pActor({id:gang+i,name:nm,sp,gang,cell:cells[i],at:C(cells[i]),lines,leader:i===0});if(i===0)GANGS[gang].leader=a;return a;});
 gm('pandas','raccoon',['Big Rico','Lil’ Mask','Scraps'],[0,1,2],['You lost, fish?','Trash is a lifestyle.','We eat what we find. And we find EVERYTHING.']);
 gm('mob','duck',['Don Quackleone','Paulie Feathers','Vinnie'],[3,5,7],['You talkin’ to me? Quack.','The Mob remembers.','Nice jumpsuit. Shame if somethin’ happened to it.']);
 gm('squirrels','squirrel',['Nutsy','Chitter','Cashew'],[8,9,10],['Every nut is accounted for.','We’re not hoarding. We’re investing.','*aggressive chittering*']);
 gm('possums','possum',['Dead-Eye','Mortimer','Grub'],[11,12,13],['Can’t catch us if we’re already dead.','*hisses lovingly*','Deal the cards, new fish.']);
 const FIRST=['Knuckles','Scooter','Lefty','Bubbles','Twitch','Moose','Sticks','Pockets','Gizmo','Biscuit','Rocco Jr.','Sal','Fingers','Tiny','Shorty','Dutch','Mugsy','Sparky','Clams','Hambone','Junebug','Ziggy','Noodle','Bruno','Pepper','Slim','Waffles','Tater','Cupcake','Ace','Dice','Lugnut','Peanut','Buster','Frankie','Muffin','Gravy','Pickles','Socks','Boots','Nacho','Turbo'];
 const GL=['Keep walkin’.','You new?','I didn’t do it. Well. I did it.','Three more days. Or years. I lost count.','Don’t eat the gray stuff.','Lights out comes fast in here.','*stares*','I’m innocent. Mostly.','Got any bread?','The guards are watching. They’re always watching.','I miss my pond.','You ever seen the outside? Me neither. Not since Tuesday.'];
 let ni=0;const occ=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];const nextCell=()=>{let best=0;for(let i=0;i<16;i++){if(i===6)continue;if(occ[i]<occ[best]||best===6)best=i;}occ[best]++;return best;};
 for(const k of ['pandas','mob','squirrels','possums'])for(let i=0;i<9;i++){const sp={pandas:'raccoon',mob:'duck',squirrels:'squirrel',possums:'possum'}[k];const c=nextCell();pActor({id:k+'x'+i,name:FIRST[ni++%FIRST.length],sp,gang:k,cell:c,at:C(c),lines:GL});}
 const LONERS=['rabbit','skunk','beaver','chicken','fox','rabbit','skunk','chicken','beaver','fox','rabbit','chicken','skunk','fox'];for(const sp of LONERS){const c=nextCell();pActor({id:'lone'+ni,name:FIRST[ni++%FIRST.length],sp,cell:c,at:C(c),lines:GL});}
 PR.moses=pActor({id:'moses',name:'Moses',sp:'tortoise',role:'lifer',cell:6,at:[MYCELL.x-1.2,MYCELL.z+.6],lines:['Been here since ’78. Slow and steady, kid.','Every wall’s got a weakness. So does every guard.']});
 PR.weasel=pActor({id:'weasel',name:'Weasel',sp:'ferret',role:'fixer',cell:4,at:C(4),lines:['Psst. You need somethin’? I can get you things.','Bread talks, fish.']});
 PR.tank=pActor({id:'tank',name:'Tank',sp:'bulldog',role:'bully',cell:14,at:C(14),lines:['Grrrr.','You’re in my sunlight.','*cracks knuckles, somehow*']});
 PR.polly=pActor({id:'polly',name:'Polly',sp:'parrot',role:'snitch',cell:15,at:C(15),lines:['SQUAWK! Pretty bird! Tells the guards EVERYTHING!','Polly wants a parole!']});
 PR.chef=pActor({id:'chef',name:'Chef Hamhock',sp:'pig',role:'cook',cell:5,at:[8,-44.5],lines:['Today’s special: gray.','Don’t ask what’s in it.']});
 PR.hoot=pActor({id:'hoot',name:'Prof. Hoot',sp:'owl',role:'lawyer',cell:7,at:C(7),lines:['Whom do you think you are talking to? I know my rights.','I passed the bar. I passed it several times, actually.']});
 inmateAcc(PR.weasel,'ferret','fedora');inmateAcc(PR.hoot,'owl','grad');inmateAcc(PR.tank,'bulldog','spikes');inmateAcc(PR.chef,'pig','toque');inmateAcc(PR.moses,'tortoise','glasses');
 pMark(PR.weasel,'$','#c9a21c');pMark(PR.moses,'?','#1f9c90');pMark(PR.hoot,'§','#8e44ad');pMark(PR.chef,'B','#d35400');pMark(PR.tank,'!','#c0392b');pMark(PR.polly,'!','#c0392b');for(const k in GANGS)if(GANGS[k].leader)pMark(GANGS[k].leader,'★','#'+GANGS[k].col.toString(16).padStart(6,'0'));
 const gl={skin:0xe0b18f,shirt:0x56606b,pants:0x2b3138,cap:0x2b3138,badge:true,shoes:0x111111};
 const guards=[['Officer Pruitt',[-33,-27],[[-50,-27],[-16,-27]]],['Officer Mendez',[8,-18],[[0,-18],[24,-18],[50,-18],[24,-18]]],['Officer Kowal',[17,18],[[2,2],[34,2],[34,36],[2,36]]],['Sgt. Boone',[46,46],[[44,45],[20,45],[20,46],[44,45]]]];
 guards.forEach(([nm,at,patrol],i)=>pActor({id:'guard'+i,name:nm,guard:true,look:Object.assign({},gl,{skin:[0xe0b18f,0xb57d55,0xf0c9a8,0x8a5a3c][i]}),at,patrol,pi:0,vidx:i+2,vrate:[1,.9,1.1,.85][i],lines:['Move along, inmate.','Keep it moving.','Don’t make me write you up.']}));
 const PER=[[-70,-60],[70,-60],[70,58],[-70,58]];
 [['Officer Dobbs',0],['Officer Reyes',2]].forEach(([nm,k],i)=>{const a=pActor({id:'perim'+i,name:nm,guard:true,look:{skin:[0xc68b59,0xf0c9a8][i],shirt:0x3d4a2a,pants:0x2b3138,cap:0x2b3138,badge:true,shoes:0x111111},at:PER[k],patrol:[0,1,2,3].map(n=>PER[(k+n)%4]),pi:0,vidx:i+4,vrate:[.95,1.05][i],perim:true,lines:['Perimeter’s clear. Probably.','I can see my car from here.','Nobody ever comes out here.']});});
 PR.warden=pActor({id:'warden',name:'Warden Grimsby',guard:true,look:{skin:0xe9b892,shirt:0xf4f4f4,jacket:0x2b2b33,pants:0x2b2b33,tie:0x7a1a1a,hair:0xc8c8c8,glasses:0x111111,shoes:0x111111},at:[-30,33],patrol:[[-30,33]],pi:0,vidx:1,vrate:.8,lines:['This is a correctional facility, not a petting zoo.']});}
/* ---------- schedule ---------- */
function pPeriod(t){if(t<6.5||t>=21.5)return 'lockdown';if(t<7)return 'wake';if(t<8)return 'breakfast';if(t<11)return 'work';if(t<12)return 'free';if(t<13)return 'lunch';if(t<16)return 'rec';if(t<18)return 'free';if(t<19)return 'dinner';return 'free';}
const PNAMES={lockdown:'LIGHTS OUT',wake:'MORNING COUNT',breakfast:'BREAKFAST',work:'WORK DETAIL',free:'FREE TIME',lunch:'LUNCH',rec:'REC TIME',dinner:'DINNER'};
const PANN={lockdown:'Lights out. All inmates in your cells.',wake:'Good morning, inmates. Cell doors opening.',breakfast:'Breakfast is served in the mess hall.',work:'Work detail. Laundry crew to the laundry.',free:'Free time in Cell Block A.',lunch:'Lunch is served.',rec:'Rec time. The yard is open.',dinner:'Dinner is served.'};
function allowed(period){const a=['cellblock','court'];if(period==='lockdown')return ['mycell'];if(period==='breakfast'||period==='lunch'||period==='dinner')a.push('mess');if(period==='work')a.push('laundry');if(period==='rec')a.push('yard');return a;}
function pArea(x,z){if(inZ('cellblock',x,z)){for(const c of CELLS)if(Math.abs(x-c.x)<CELLW/2&&(c.row==='n'?z<-41:z>-13))return 'cell'+CELLS.indexOf(c);return 'cellblock';}for(const n of ['mess','laundry','yard','admin'])if(inZ(n,x,z))return n;if(inZ('walls',x,z)){if(x>40||z>40)return 'nomans';return 'court';}return 'outside';}
/* ---------- getting around (waypoints through the doors) ---------- */
const PORT={cellblock:[[-14,-27],[-9,-27]],mess:[[8,-21],[8,-27]],laundry:[[32,-21],[32,-27]],yard:[[16,-9],[16,-2]]};
function areaOf(a){const ar=pArea(a.pos.x-PX,a.pos.z-PZ);return ar.startsWith('cell')&&ar!=='cellblock'?'cellblock':ar==='nomans'?'court':ar;}
function planTo(a,x,z){const from=areaOf(a),to=pArea(x,z);const toA=to.startsWith('cell')&&to!=='cellblock'?'cellblock':to==='nomans'?'court':to;const pts=[];
 const ar=pArea(a.pos.x-PX,a.pos.z-PZ);if(ar==='mess'&&toA!=='mess')pts.push([8,-35]);if(ar.startsWith('cell')&&ar!=='cellblock'){const c=CELLS[+ar.slice(4)];pts.push([c.x,c.row==='n'?-39.5:-14.5]);}
 if(from!==toA){if(from!=='court'&&PORT[from]){pts.push(PORT[from][1]);pts.push(PORT[from][0]);}if(toA!=='court'&&PORT[toA]){pts.push(PORT[toA][0]);pts.push(PORT[toA][1]);if(toA==='mess')pts.push([8,-35]);}}
 if(to.startsWith('cell')&&to!=='cellblock'){const c=CELLS[+to.slice(4)];pts.push([c.x,c.row==='n'?-39.5:-14.5]);}
 const j=a.guard?0:.6;a.path=pts.map(p=>[p[0]+rand(-j,j),p[1]+rand(-j,j)]);a.path.push([x,z]);}
function aWalk(a,sp,dt){if(!a.path.length){a.spd=0;return true;}const [tx,tz]=a.path[0];const dx=(a.ox??PX)+tx-a.pos.x,dz=(a.oz??PZ)+tz-a.pos.z,d=Math.hypot(dx,dz);if(d<.35){a.path.shift();if(!a.path.length){a.spd=0;return true;}return false;}
 const want=Math.atan2(dx,dz);a.rot+=clamp(angD(a.rot,want),-7*dt,7*dt);const s=Math.min(sp,d/dt);a.pos.x+=Math.sin(a.rot)*s*dt;a.pos.z+=Math.cos(a.rot)*s*dt;collide(a.pos,a.guard?.3:.25,0);a.spd=s;return false;}
/* ---------- where everyone wants to be ---------- */
function spotFor(a,period){const i=PR.inmates.indexOf(a);
 if(period==='lockdown'||period==='wake'){const c=CELLS[a.cell];return [c.x+(a===PR.moses?-1.2:rand(-1.6,1.6)),c.z+rand(-1.2,1.2)];}
 if(a===PR.chef)return [rand(2,14),-44.6];
 if(period==='breakfast'||period==='lunch'||period==='dinner'){const t=PR.tables[i%PR.tables.length];return [t.x+rand(-2.2,2.2),t.z+(i%2?1.2:-1.2)];}
 if(a.fav&&!a.role&&!a.gang&&(period==='rec'||period==='free')&&Math.random()<.6){const f=a.fav[period];return [f[0]+rand(-2.5,2.5),f[1]+rand(-2.5,2.5)];}
 if(period==='rec'){if(a.gang){const t=GANGS[a.gang].turf;const r=a.leader?2:5.5;return [clamp(t[0]+rand(-r,r),-4,38),clamp(t[1]+rand(-r,r),-4,38)];}if(a===PR.weasel)return [38,-3];if(a===PR.tank)return [8+rand(-2,2),24+rand(-2,2)];if(a===PR.polly)return [20+rand(-6,6),12+rand(-6,6)];if(a===PR.moses)return [12,38];return [rand(2,36),rand(2,36)];}
 if(period==='work'){if(a===PR.weasel)return [52,-30];if(i%3===0)return [PR.fold[i%2].x+rand(-1,1),-35.4];return [rand(-50,-18),rand(-36,-18)];}
 if(a===PR.weasel)return [-17,-37];if(a===PR.hoot)return [-52,-20];return [rand(-50,-18),rand(-37,-17)];}
/* ---------- state ---------- */
function prisonState(){return G.prison;}
function enterPrison(reason){if(G.prison)return;showLoader('WESTHAVEN COUNTY ANIMAL DETENTION CENTER',reason==='busted'?'Booked by Westhaven PD':'Transferred by Animal Control',()=>enterPrisonNow(reason));}
function enterPrisonNow(reason){buildPrison();if(DRV.car)exitCar();if(goose.holding)dropHeld(true);
 for(const r of RESP.slice()){if(r.car!==DRV.car)scene.remove(r.car.g);for(const m of r.crew)scene.remove(m.h.g);}RESP.length=0;HELI.on=false;HELI.g.visible=false;HELI.spot.intensity=0;HELI.cone.visible=false;
 if(DALE.active){DALE.active=false;DALE.h.g.visible=false;DALE.cmode='leave';}for(const f of FRIENDS)f.follow=false;
 const lvl=G.level;const base=Math.round(14+Math.max(0,lvl-4)*3+(reason==='busted'?2:0));const LH=lionelHearing(base);const sentence=base+LH.extra;SAVE.convictions++;setTimeout(()=>showDlg('Lionel Pemberton, Esq. · your lawyer',LH.text,[['Fire Lionel',()=>setTimeout(()=>showDlg('Lionel Pemberton, Esq.','You can’t fire me. I’m court-appointed. Also self-appointed. See you next time! There will be a next time.',[]),60)],['Thank Lionel',()=>sayText(PR.moses,'…Was that your lawyer? Oh, kid.',true)]]),3600);
 G.prison={reason,sentence,served:0,inv:{},rep:{pandas:0,mob:0,squirrels:0,possums:0},gang:null,period:null,lastT:G.time,dig:0,folds:0,foldBread:0,day:0,strikes:0,lockT:0,alarm:0,capT:0,phoneT:0,favor:{},tank:0,inBin:false,escape:null,mealBread:{},seen:false,townEquip:Object.assign({},SAVE.equip),townMenace:G.menace};
 // one wallet: prison bread is your bread
 Object.defineProperty(G.prison,'bread',{get:()=>SAVE.bread,set:v=>{const d=Math.round(v)-SAVE.bread;if(d)addBread(d,'',true);},enumerable:true});
 SAVE.equip={jumpsuit:true};applyLook();G.menace=0;G.level=0;
 goose.pos.set(PX+MYCELL.x+.6,0,PZ+MYCELL.z+.3);goose.h=Math.PI;goose.speed=0;goose.push.set(0,0,0);goose.vy=0;goose.air=false;goose.sit=false;goose.sleep=false;goose.swim=false;cam.yaw=0;
 for(const c of CELLS){const o=pPeriod(G.time)!=='lockdown';c.door.open=o?1:0;c.door.want=c.door.open;}
 for(const a of PR.actors){const s=PR.guards.includes(a)?a.at:spotFor(a,pPeriod(G.time));a.pos.set(PX+s[0],0,PZ+s[1]);a.path=[];a.state='idle';a.wait=rand(0,3);}
 spawnAcorns();$('mapwrap').classList.add('prison');
 banner('INMATE #'+(4400+Math.floor(Math.random()*99)),'County Animal Detention',`Sentence: ${sentence} hours. Serve it, or don’t.`);
 setTimeout(()=>{sayText(PR.moses,'New fish, huh? Name’s Moses. Press T to talk to folks in here. Bread is money. Don’t trust the parrot.',true);},1800);
 post('Westhaven PD','The goose has been transferred to County Animal Detention. Westhaven can breathe again. For now.');
 if(!SAVE.found.includes('jumpsuit_seen'))SAVE.found.push('jumpsuit_seen');persist();}
function leavePrison(how){const P=G.prison;if(!P)return;showLoader(how==='escape'?'ESCAPED':'RELEASED',how==='escape'?'Back to Westhaven. Every cop in town is looking for you.':'Time served. Westhaven, here you come.',()=>leavePrisonNow(how));}
function leavePrisonNow(how){const P=G.prison;if(!P)return;setTimeout(lionelRelease,2600);if(FIGHT.a)fightEnd(FIGHT.a);fightUI(null);qev('jailed',{});G.prison=null;$('mapwrap').classList.remove('prison');closeDlg();
 for(const o of PR.acorns)if(!o.gone){o.gone=true;o.mesh.visible=false;}if(goose.holding)dropHeld(true);
 SAVE.equip=P.townEquip;if(how==='escape'){for(const w of WARD)if(w.slot==='body')delete SAVE.equip[w.id];SAVE.equip.jumpsuit=true;}applyLook();
 if(how==='escape'){goose.pos.set(-60,0,114);goose.h=Math.PI;G.menace=135;G.lastChaos=G.t;complete('shawshank');SAVE.fugitive={jump:false,low:false};setTimeout(()=>toast('<em>You’re on the run.</em>Ditch the orange jumpsuit (Wardrobe: O) and lie low until the heat dies down. It’s in your side quests.'),2500);post('Channel 5 News','BREAKING: The Westhaven goose has ESCAPED from County Animal Detention. Police say it is “wearing a little orange jumpsuit.”');}
 else{goose.pos.set(ACHQ.x,0,ACHQ.z+11);goose.h=0;G.menace=0;complete('timeserved');post('County Animal Control','Goose released after serving its sentence. It looked us dead in the eye the whole time.');}
 goose.speed=0;goose.push.set(0,0,0);goose.sit=false;goose.sleep=false;goose.air=false;goose.vy=0;cam.yaw=0;G.level=levelOf(G.menace);G.cut=0;}
/* ---------- loading screen ---------- */
const TIPS=['Your lawyer, Lionel Pemberton, has never won a case. He’s very proud of that streak.','Every time you go back, Lionel makes your sentence longer. Try not to go back.','Bread is the currency inside. Work the laundry, do favors, win at cards.','Weasel can get you things. Polly the parrot tells the guards everything.','The jumpsuit keeps your wings tucked. One hop is all you get.','Join a gang and they’ll have your back in the yard.','Prof. Hoot is a terrible owl but a decent lawyer.','The laundry truck leaves through the south gate every morning.','Sleep in your bunk at night (Z) and the hours fly by.'];
function showLoader(title,sub,mid){const L=$('loader');$('ltitle').textContent=title;$('lsub').textContent=sub;$('ltip').textContent=pick(TIPS);L.classList.add('show');const bar=$('lbar');bar.style.width='0%';G.loading=true;let p=0;
 const step=()=>{p+=rand(6,16);bar.style.width=Math.min(100,p)+'%';if(p>=50&&mid){const f=mid;mid=null;try{f();}catch(e){console.error(e);}}if(p<100)setTimeout(step,rand(90,200));else setTimeout(()=>{L.classList.remove('show');G.loading=false;},350);};setTimeout(step,250);}
/* ---------- dialog ---------- */
let DLG=null;function showDlg(who,text,opts){dlgVoice(who,text);DLG={opts:opts||[]};$('pdname').textContent=who;$('pdtext').textContent=text;$('pdopts').innerHTML=(opts||[]).map((o,i)=>`<button data-i="${i}"><b>${i+1}</b>${esc(o[0])}</button>`).join('')+`<button data-i="x" class="dx"><b>Esc</b>Leave</button>`;$('pdlg').classList.add('show');G.dlg=true;for(const k in keys)keys[k]=false;}
function closeDlg(){DLG=null;$('pdlg').classList.remove('show');G.dlg=false;}
function dlgPick(i){if(!DLG)return;const o=DLG.opts[i-1];if(!o)return;closeDlg();o[1]();}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#pdopts button');if(!b)return;const i=b.dataset.i;if(i==='x')closeDlg();else dlgPick(+i+1);});
/* ---------- talking (T) ---------- */
function nearestActor(r){let b=null,bd=r;for(const a of PR.actors){const d=dist(a.pos,goose.pos);if(d<bd){bd=d;b=a;}}return b;}
/* ---------- fighting (in jail) ----------
   Click to peck (3 quick pecks = a wing smash), sprint into them for a body slam, hold C to block, F (hiss) to stagger.
   They wind up before they swing ("!"): back off, or hit them during the wind-up for a counter. Knock them out and they leave you alone. */
const FIGHT={a:null,lastHit:-9,combo:0,slamT:0,hissT:0};
function fightStats(a){if(a===PR.tank)return {hp:150,dmg:15,spd:3.3};if(a.leader)return {hp:95,dmg:12,spd:3.4};return {hp:55,dmg:9,spd:3.4};}
function fightStart(a,why){if(a.guard||(!G.prison&&!a.club&&!a.town))return;if(FIGHT.a&&FIGHT.a!==a&&FIGHT.a.fight&&FIGHT.a.fight.st!=='down')FIGHT.a.fight=null;const s=fightStats(a);a.fight={hp:s.hp,max:s.hp,dmg:s.dmg,spd:s.spd,st:'approach',t:0,why};FIGHT.a=a;FIGHT.combo=0;a.state='fight';a.path=[];
 sayText(a,pick(a===PR.tank?['Oh, you wanna GO?','Finally.','I’ve been waiting for this, fish.']:a.town?['Oh, you want to go, goose?','That’s IT. Put ’em up.','I took a self-defense class. Online.']:['You picked the wrong goose. Wait.','Let’s dance, feathers.','Oh, it’s ON.']),true);
 toast(`<em>Fight!</em>${relabel('<span class="kbd">Click</span>')} peck · 3 fast pecks = wing smash · sprint into them = body slam · hold ${relabel('<span class="kbd">C</span>')} to block · ${relabel('<span class="kbd">F</span>')} hiss to stagger. Watch for the “!”`);}
function fightEnd(a){if(!a||!a.fight)return;a.fight=null;a.state='go';if(FIGHT.a===a)FIGHT.a=null;if(a.town){a.town=false;if(a.h){a.h.g.rotation.x=0;a.h.g.rotation.z=0;}a.state='route';return;}if(!a.club&&G.prison){const s=spotFor(a,G.prison.period||'free');planTo(a,s[0],s[1]);}if(a.mesh){a.mesh.g.rotation.x=0;a.mesh.g.rotation.z=0;}}
function fightHit(a,dmg,kb,label){const F=a.fight;if(!F||F.st==='down')return;let d=dmg*(typeof skillMul==='function'?skillMul('strength'):1);let counter=false;if(F.st==='wind'){d*=1.5;counter=true;}F.hp-=d;
 const ang=Math.atan2(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z);a.pos.x+=Math.sin(ang)*kb;a.pos.z+=Math.cos(ang)*kb;collide(a.pos,.3,0);puff(V(a.pos.x,.5,a.pos.z),counter?6:3,0xe9e3d6);
 sTone(a.pos,counter?300:420,140,.12,'square',.12);sNoise(a.pos,{len:.08,type:'bandpass',f:900,vol:.25,a:.002});G.shake=Math.max(G.shake||0,counter?.25:.1);if(typeof skillXP==='function')skillXP('strength',counter?3:1.5);
 if(counter)sayText(a,'OOF!',true);
 if(F.hp<=0){F.st='down';F.t=6;F.hp=0;fightWin(a);return;}F.st='stagger';F.t=counter?.8:.35;}
function fightWin(a){const P=G.prison;FIGHT.a=null;sTone(null,500,900,.3,'triangle',.12);if(a.club){sayText(a,pick(['…I yield.','Ow. OW.','Okay, you win!']),true);return;}
 if(a.town){const an=Math.atan2(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z);const k=5;a.fight=null;FIGHT.a=null;a.town=false;if(a.h){a.h.g.rotation.x=0;a.h.g.rotation.z=0;}if(!ragdollNPC(a,Math.sin(an)*k,3,Math.cos(an)*k))flopStart(a,Math.sin(an),Math.cos(an),6);
  const cash=Math.round(rand(4,18));addCash(cash,`${a.name} dropped it in the scuffle`);qev('brawl',{id:a.id});chaos(14,`Knocked out ${a.name} in a street fight`,a.pos);a.annoy=0;setTimeout(()=>sayText(a,pick(['…I’m gonna lie here a minute.','Beaten up. By a goose.','Nobody saw that. Right? RIGHT?']),true),1500);
  for(const b of NPCS)if(b!==a&&b.active!==false&&dist(b.pos,goose.pos)<14&&b.sayCD<=0){sayText(b,pick(['OH MY GOD.','Somebody call someone!','Did that goose just—','I’m filming this.']));break;}return;}
 if(a===PR.tank){P.tank=1;complete('standup');sayText(a,'…Okay. OKAY. Respect, goose. Respect.',true);toast('<em>Knocked out Tank.</em>Nobody in the yard will bother you now.');}
 else if(a.gang){P.rep[a.gang]=Math.max(P.rep[a.gang]||0,1);sayText(a,pick(['…Turf toll’s waived. For you.','Okay, okay! You win!','I’m just gonna lie here a minute.']),true);P.bread+=2;toast(`<em>You won.</em>+2 bread from their pocket. The ${GANGS[a.gang].name} will think twice.`);}
 else{sayText(a,pick(['Ow.','Fine! FINE.','Uncle! Uncle!']),true);P.bread+=1;toast('<em>You won.</em>+1 bread.');}
 for(const b of PR.inmates)if(b!==a&&dist(b.pos,goose.pos)<10&&b.sayCD<=0)sayText(b,pick(['OHHH!','Did you see that?!','The goose can FIGHT.','New fish has hands. Wings. Whatever.']));}
function fightLose(a){const P=G.prison;FIGHT.a=null;if(a.town){sayText(a,pick(['Stay out of trouble, bird.','That’s what I thought.','Go back to your pond.']),true);const an=Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z);goose.push.set(Math.sin(an)*6,0,Math.cos(an)*6);goose.vy=3;goose.air=true;toast('<em>You lost the fight.</em>Rest up. Block (C) when you see the “!”.','bad');fightEnd(a);return;}if(a.club){sayText(a,'Stay down, goose.',true);const an=Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z);goose.push.set(Math.sin(an)*5,0,Math.cos(an)*5);a.fight=null;if(!a.tav)toast('<em>You lost.</em>Vinnie keeps the entry fee.','bad');return;}const take=Math.min(P.bread,a===PR.tank?6:2);P.bread-=take;sayText(a,a===PR.tank?'Stay down, fish.':'Pay up next time.',true);toast(`<em>You lost the fight.</em>${take?`They took ${take} bread. `:''}Rest up, then try again. Block (C) when you see the “!”.`,'bad');
 const ang=Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z);goose.push.set(Math.sin(ang)*6,0,Math.cos(ang)*6);goose.vy=3;goose.air=true;a.fight=null;fightEnd(a);}
function fightActor(a,dt){const F=a.fight,gd=dist(a.pos,goose.pos);F.t-=dt;const face=Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z);
 if(F.st==='down'){a.spd=0;if(F.t<=0)fightEnd(a);return;}
 if(G.cut>0||goose.rag){a.spd=0;return;}
 a.rot+=clamp(angD(a.rot,face),-8*dt,8*dt);
 if(F.st==='stagger'){a.spd=0;if(F.t<=0){F.st='approach';}return;}
 if(F.st==='approach'){if(gd>1.05){F.stk=(F.lastD!==undefined&&gd>F.lastD-dt*.4)?(F.stk||0)+dt:0;F.lastD=gd;if(F.stk>.8&&!F.plan&&!a.club){F.plan=true;planTo(a,goose.pos.x-PX,goose.pos.z-PZ);}if(F.plan&&a.path.length>1){aWalk(a,F.spd,dt);}else{F.plan=false;a.path=[[goose.pos.x-(a.ox??PX),goose.pos.z-(a.oz??PZ)]];aWalk(a,F.spd,dt);}}else{a.spd=0;F.st='wind';F.t=a===PR.tank?.6:.5;a.bubbleT=0;sayText(a,'!',true);sTone(a.pos,180,240,.15,'sawtooth',.05);}if(gd>16)fightEnd(a);return;}
 if(F.st==='wind'){a.spd=0;if(F.t<=0){const front=Math.abs(angD(a.rot,face))<.9;if(gd<1.55&&front&&!goose.air){const blk=goose.crouch;hurtGoose(F.dmg*(blk?.3:1),'fight');goose.push.set(Math.sin(a.rot)*(blk?2:5),0,Math.cos(a.rot)*(blk?2:5));sNoise(goose.pos,{len:.1,type:'bandpass',f:blk?2400:700,vol:.35,a:.002});if(blk)toast('<em>Blocked.</em>');if(typeof skillXP==='function')skillXP('toughness',1);}
   else{sNoise(a.pos,{len:.12,type:'highpass',f:3000,vol:.12});}F.st='recover';F.t=rand(.9,1.5)*(a===PR.tank?.85:1);F.lunge=.18;}return;}
 if(F.st==='recover'){F.lunge=Math.max(0,(F.lunge||0)-dt);if(gd<.9){const ang=Math.atan2(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z);a.pos.x+=Math.sin(ang)*dt*1.5;a.pos.z+=Math.cos(ang)*dt*1.5;}if(F.t<=0)F.st='approach';}}
function fightPose(a){const F=a.fight,m=a.mesh;if(!F){m.g.rotation.x=0;m.g.rotation.z=0;return;}
 if(F.st==='down'){m.g.rotation.z=1.45;m.g.position.y+=.12;return;}m.g.rotation.z=F.st==='stagger'?Math.sin(G.t*40)*.18:0;m.g.rotation.x=F.st==='wind'?-.35-Math.sin(G.t*30)*.05:F.lunge>0?.45:0;}
// the goose's side
function fightPeck(){const club=ringFoe();const town=!G.prison&&!club&&FIGHT.a&&FIGHT.a.town&&FIGHT.a.fight;if(!G.prison&&!club&&!town)return false;const f=fwd();let tgt=null,bd=1.75;
 const cand=FIGHT.a?[FIGHT.a]:G.prison?PR.actors:club?[club]:[];for(const a of cand){if(a.fight&&a.fight.st==='down')continue;const dx=a.pos.x-goose.pos.x,dz=a.pos.z-goose.pos.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*f.x+dz*f.z)/(d||1)>.35){bd=d;tgt=a;}}
 if(!tgt)return false;if(G.t-FIGHT.lastHit<.3)return true;goose.peckT=.3;sPeck(goose.pos);
 if(tgt.guard){if(!tgt.perim)caughtInPrison(tgt,'Assaulting a guard');return true;}
 if(!tgt.fight)fightStart(tgt,'you started it');
 FIGHT.combo=G.t-FIGHT.lastHit<.75?FIGHT.combo+1:1;FIGHT.lastHit=G.t;
 if(FIGHT.combo>=3){FIGHT.combo=0;fightHit(tgt,20,.9,'smash');goose.flapT=.4;toast('<em>Wing smash!</em>');}else fightHit(tgt,8,.25,'peck');return true;}
function fightUpdate(dt){const a=FIGHT.a;fightUI(a);if(!a||!a.fight)return;const F=a.fight;
 if((!G.prison&&!a.club&&!a.town)||(G.cut>0&&!a.town)){fightEnd(a);return;}
 // body slam: sprint into them
 FIGHT.slamT-=dt;if(FIGHT.slamT<=0&&Math.abs(goose.speed)>4.3&&F.st!=='down'&&dist(a.pos,goose.pos)<1.1){FIGHT.slamT=1.1;fightHit(a,16,1.2,'slam');toast('<em>Body slam!</em>');}
 // losing
 if(HP.v<22&&F.st!=='down'){fightLose(a);return;}
 // a guard who sees it breaks it up
 if(G.prison)for(const g of PR.guards){if(g.perim||g===PR.warden||g.state==='chase')continue;if(dist(g.pos,goose.pos)<11&&Math.random()<dt*.5){g.state='chase';g.alert=8;sayText(g,'HEY! Break it up!',true);}}}
function fightHiss(){const a=FIGHT.a;if(!a||!a.fight||a.fight.st==='down'||G.t<FIGHT.hissT||dist(a.pos,goose.pos)>3)return false;FIGHT.hissT=G.t+4;a.fight.st='stagger';a.fight.t=.9;sayText(a,'*flinches*',true);return true;}
function fightUI(a){let e=$('fightbar');if(!e){e=document.createElement('div');e.id='fightbar';e.style.cssText='position:fixed;left:50%;top:116px;transform:translateX(-50%);width:min(360px,80vw);padding:6px 12px 8px;border-radius:10px;background:rgba(18,20,26,.85);color:#fff;font:800 13px Inter,Arial;z-index:41;display:none;text-align:center';e.innerHTML='<div></div><div style="height:7px;border-radius:4px;background:rgba(255,255,255,.15);margin-top:5px;overflow:hidden"><i style="display:block;height:100%;background:#e0484b;width:100%"></i></div>';document.body.appendChild(e);}
 if(!a||!a.fight){e.style.display='none';return;}const F=a.fight;e.style.display='block';e.firstChild.textContent=`${a.name}${a.gang?' · '+GANGS[a.gang].name:''}${F.st==='wind'?'  !':''}${F.st==='down'?'  (down)':''}`;e.querySelector('i').style.width=Math.max(0,F.hp/F.max*100)+'%';}
/* ---------- brawling in town ----------
   Peck someone. Tough types (ballers, Randy, farmers, firefighters, cooks, joggers) put their fists up right away;
   most others do after a second peck, and the rest run and call it in. Same moves as in jail. Win and they drop some cash. */
const TOUGH=new Set(['baller','trailer','farmer','firefighter','cook','jogger','acofficer']);
function brawlTarget(){const f=fwd();let b=null,bd=1.7;for(const n of NPCS){if(n.active===false||n.rag||n.sit||n.role==='kid'||n.role==='animal'||n.state==='hurt')continue;const dx=n.pos.x-goose.pos.x,dz=n.pos.z-goose.pos.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*f.x+dz*f.z)/(d||1)>.35){bd=d;b=n;}}return b;}
function brawlPeck(){if(G.prison||INSIDE||DRV.car)return false;const n=FIGHT.a&&FIGHT.a.town&&FIGHT.a.fight&&FIGHT.a.fight.st!=='down'?FIGHT.a:brawlTarget();if(!n)return false;
 if(n.fight)return null;// handled by fightPeck
 n.brawlN=(G.t-(n.brawlT||-99)<12?(n.brawlN||0):0)+1;n.brawlT=G.t;
 const fights=TOUGH.has(n.role)||(n.brawlN>=2&&hrand(n.pos.x|0,n.id.length,7)<.7)||n.annoy>8;
 if(!fights)return false;
 n.town=true;n.ox=0;n.oz=0;fightStart(n,'town');const s2=TOUGH.has(n.role)?{hp:85,dmg:11,spd:3.8}:{hp:60,dmg:9,spd:3.5};Object.assign(n.fight,{hp:s2.hp,max:s2.hp,dmg:s2.dmg,spd:s2.spd});
 chaos(8,`Started a fight with ${n.name}`,n.pos);return null;}
function brawlNPC(n,dt){const F=n.fight,gd=dist(n.pos,goose.pos);F.t-=dt;const face=Math.atan2(goose.pos.x-n.pos.x,goose.pos.z-n.pos.z);n.mode='idle';n.spd=0;
 if(F.st==='down'){if(F.t<=0)fightEnd(n);return;}if(G.cut>0||goose.rag||DRV.car||INSIDE){if(DRV.car||INSIDE||gd>25)fightEnd(n);return;}
 n.rot+=clamp(angD(n.rot,face),-8*dt,8*dt);
 if(F.st==='stagger'){if(F.t<=0)F.st='approach';return;}
 if(F.st==='approach'){if(gd>1.05){walk(n,goose.pos.x,goose.pos.z,F.spd,dt);n.mode='walk';n.rot=face;}else{F.st='wind';F.t=.5;sayText(n,'!',true);sTone(n.pos,180,240,.15,'sawtooth',.05);}if(gd>18){sayText(n,pick(['Yeah, you better run!','Chicken.','And STAY gone.']),true);fightEnd(n);}return;}
 if(F.st==='wind'){if(F.t<=0){const front=Math.abs(angD(n.rot,face))<.9;if(gd<1.55&&front&&!goose.air){const blk=goose.crouch;hurtGoose(F.dmg*(blk?.3:1),'fight');goose.push.set(Math.sin(n.rot)*(blk?2:5),0,Math.cos(n.rot)*(blk?2:5));sNoise(goose.pos,{len:.1,type:'bandpass',f:blk?2400:700,vol:.35,a:.002});if(blk)toast('<em>Blocked.</em>');skXP('toughness',1);}
   F.st='recover';F.t=rand(.9,1.5);F.lunge=.2;}return;}
 if(F.st==='recover'){F.lunge=Math.max(0,(F.lunge||0)-dt);if(F.t<=0)F.st='approach';}}
function brawlPose(n){const F=n.fight;if(!F||F.st==='down')return;const A=n.h.arms;if(!A||!A[0])return;
 for(let i=0;i<2;i++){const a=A[i];a.sh.rotation.x=-1.25;a.sh.rotation.z=(i?-1:1)*.15;if(a.el)a.el.rotation.x=-1.4;}
 if(F.st==='wind'){A[0].sh.rotation.x=-.3;A[0].sh.rotation.z=.6;n.h.g.rotation.x=-.08;}else if(F.lunge>0){A[0].sh.rotation.x=-1.6;if(A[0].el)A[0].el.rotation.x=-.1;n.h.g.rotation.x=.12;}else n.h.g.rotation.x=0;
 if(F.st==='stagger')n.h.g.rotation.z=Math.sin(G.t*40)*.06;else n.h.g.rotation.z=0;}
// talking prefers the people who matter (gang leaders, Weasel, Moses…) over whoever happens to be standing closest
function talkTarget(){let b=null,bd=4.2;for(const a of PR.actors){if(!(a.leader||a.role))continue;const d=dist(a.pos,goose.pos);if(d<bd){bd=d;b=a;}}return b||nearestActor(3);}
function prisonTalk(){const P=G.prison,a=talkTarget();if(!a){toast('<em>Nobody here.</em>Walk up to someone and press T.');return;}a.rot=Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z);
 if(a===PR.weasel)return weaselShop(a);
 if(a===PR.moses)return showDlg('Moses',mosesTip(),P.inv.phone?[['Use the smuggled phone',prisonUse]]:[]);
 if(a===PR.hoot){const can=P.sentence-P.served>4;return showDlg('Prof. Hoot','For six bread, I file a motion. Four hours off your sentence. Motions are my passion.',can?[['Pay 6 bread',()=>{if(P.bread<6){sayText(a,'No bread, no motion. Hoo.',true);return;}P.bread-=6;P.sentence-=4;sTone(null,500,800,.2,'sine',.2);toast('<em>Motion granted.</em>4 hours off your sentence.');sayText(a,'Motion granted! I love the law.',true);}]]:[]);}
 if(a===PR.chef){const per=P.period;const meal=['breakfast','lunch','dinner'].includes(per);return showDlg('Chef Hamhock',meal?'You wanna help in my kitchen? Fine. Here. Don’t tell the warden.':'Kitchen’s closed. Come back at mealtime.',meal&&!P.mealBread[P.day+per]?[['Take the bread roll',()=>{P.mealBread[P.day+per]=1;P.bread++;toast('<em>+1 bread</em>Kitchen perks.');}],['Swipe a snack while he isn’t looking',()=>{if(Math.random()<.5){P.inv.snack=(P.inv.snack||0)+1;toast('<em>Got it.</em>One contraband snack.');}else{sayText(a,'HEY. I SAW THAT.',true);addTime(1,'Stealing from the kitchen');}}]]:[]);}
 if(a===PR.polly)return showDlg('Polly','SQUAWK! Pretty bird! Polly sees everything! Polly tells the guards everything! SQUAWK!',[]);
 if(a===PR.tank)return tankTalk(a);
 if(a.guard){if(a===PR.warden)return showDlg('Warden Grimsby','This is a correctional facility, not a petting zoo. Serve your time quietly and you’ll be out before you know it. Cause trouble and I’ll make it longer.',[]);return showDlg(a.name,pick(['Move along, inmate.','I’ve got my eye on you, goose.','Keep it moving.']),[]);}
 if(a.gang){const gg=GANGS[a.gang];if(!a.leader)return showDlg(a.name+' · '+gg.name,P.gang===a.gang?'You’re family. Talk to '+gg.leader.name+' if you need somethin’.':pick(a.lines),[[`“Take me to ${gg.leader.name}.”`,()=>{gg.leader.rot=Math.atan2(goose.pos.x-gg.leader.pos.x,goose.pos.z-gg.leader.pos.z);sayText(a,`Boss. Fish wants a word.`,true);sayText(gg.leader,'Let him through.',true);const f=Math.atan2(gg.leader.pos.x-goose.pos.x,gg.leader.pos.z-goose.pos.z);goose.pos.set(gg.leader.pos.x-Math.sin(f)*1.4,0,gg.leader.pos.z-Math.cos(f)*1.4);goose.h=f;setTimeout(()=>gangTalk(gg.leader,gg),400);}]]);return gangTalk(a,gg);}
 sayText(a,pick(a.lines||['…']),true);}
function mosesTip(){const P=G.prison,left=Math.max(0,P.sentence-P.served);const T=[`You’ve got about ${Math.ceil(left)} hours left. Or you could leave early. I’m not saying. I’m just saying.`];
 if(!P.inv.spoon)T.push('A spoon and a lot of patience. That poster’s been on our wall a long time. Weasel sells spoons.');else T.push('Dig behind the poster. Click at the wall, over and over. The guards don’t check during the day.');
 if(!P.inv.cutters)T.push('The yard fence on the east side is soft. Wire cutters would do it. Then there’s the drain pipe in the outer wall.');
 T.push('The laundry truck comes through the south gate around 9:30 and leaves around 10:15. Folks have been known to hide in the bin by the dock (V).');
 T.push('Join a gang. The yard is a lonely place alone.');if(P.tank<1)T.push('Tank will come for your bread. Stand up to him. Honk in his face.');return pick(T);}
function weaselShop(a){const P=G.prison;const opts=PRSHOP.map(([id,nm,price,desc])=>[`${nm} — ${price} bread${P.inv[id]&&id!=='snack'?' (have it)':''}`,()=>{if(P.inv[id]&&id!=='snack'&&id!=='cap'&&id!=='phone'){sayText(a,'You already got one, fish.',true);return;}if(P.bread<price){sayText(a,'Come back with bread.',true);return;}P.bread-=price;P.inv[id]=(P.inv[id]||0)+1;if(id==='cap'){P.inv.cap=0;P.capT=90;}if(id==='schedule'){P.inv.schedule=0;setTimeout(()=>showDlg('Laundry truck schedule','ARRIVES 9:30 AM · LOADS AT THE DOCK BY THE LAUNDRY · LEAVES 10:15 AM THROUGH THE SOUTH GATE. (Somebody scribbled: “the blue bin by the dock fits a goose.”)',[]),60);}sTone(null,700,900,.1,'square',.12);toast(`<em>${esc(nm)}</em>${esc(desc)}`);
  if(dist(PR.polly.pos,goose.pos)<9){sayText(PR.polly,'SQUAWK! CONTRABAND! CONTRABAND!',true);const g=nearestGuard();if(g){g.state='chase';g.alert=8;sayText(g,'What’s this about contraband?!',true);}}}]);
 showDlg('Weasel · the fixer',`Psst. You need somethin’? I can get you things. You got ${P.bread} bread.`,opts);}
function tankTalk(a){const P=G.prison;if(P.tank>=1)return showDlg('Tank','…We good, goose. We good.',[]);
 showDlg('Tank','New fish. Your bread. Hand it over.',[['Hand it over',()=>{P.bread-=Math.min(P.bread,12);P.tank=.5;sayText(a,'Smart fish.',true);}],['Fight him',()=>{setTimeout(()=>fightStart(a,'tank'),60);}],['Honk in his face (honk 3 times, fast)',()=>{P.tankFight={t:5,n:0};sayText(a,'Oh, you wanna go?',true);toast('<em>Standoff!</em>HONK (Q) three times before he loses patience.');}]]);}
function gangTalk(a,gg){const P=G.prison;const k=a.gang;if(P.gang===k)return showDlg(a.name+' · '+gg.name,'Family. Need anything? We got your back in the yard. Here, your cut.',P.favor['cut'+P.day+k]?[]:[['Take your cut (+2 bread)',()=>{P.favor['cut'+P.day+k]=1;P.bread+=2;}]]);
 const f=gg.favor;const done=favorDone(k);if(done)return showDlg(a.name+' · '+gg.name,'You came through. You want in?',[['Join the '+gg.name,()=>joinGang(k)],['Maybe later',()=>{}]]);
 const opts=[];if(f==='snack'&&P.inv.snack)opts.push(['Hand over a contraband snack',()=>{P.inv.snack--;P.favor[k]=1;sayText(a,'Ooh. The good stuff.',true);setTimeout(()=>gangTalk(a,gg),50);}]);
 if(f==='acorns'&&goose.holding&&goose.holding.kind==='acorn')opts.push(['Hand over this acorn',()=>{const o=goose.holding;dropHeld(true);o.gone=true;o.mesh.visible=false;P.favor.acornN=(P.favor.acornN||0)+1;if(P.favor.acornN>=3)P.favor[k]=1;sayText(a,P.favor[k]?'Three! Beautiful. Pure profit.':`That’s ${P.favor.acornN}. Keep ’em coming.`,true);}]);
 showDlg(a.name+' · '+gg.name,(P.rep[k]<0?'You got some nerve comin’ over here. ':'')+gg.favorText+favorProgress(k),opts);}
function favorProgress(k){const P=G.prison;if(k==='mob')return ` (${P.favor.guardHonks||0}/3)`;if(k==='squirrels')return ` (${P.favor.acornN||0}/3)`;return '';}
function favorDone(k){return !!G.prison.favor[k];}
function joinGang(k){const P=G.prison;const old=P.gang;if(old){P.rep[old]=-2;}P.gang=k;P.rep[k]=5;SAVE.equip.gangband=true;GZ.bandM&&GZ.bandM.color.copy(col(GANGS[k].col));applyLook();sFanfare();banner('JOINED',GANGS[k].name,'They’ll have your back in the yard.');sayText(GANGS[k].leader,GANGS[k].joinLine,true);complete('ganged');if(!SAVE.found.includes('bandana'))SAVE.found.push('bandana');persist();}
function nearestGuard(){let b=null,bd=1e9;for(const g of PR.guards){if(g===PR.warden)continue;const d=dist(g.pos,goose.pos);if(d<bd){bd=d;b=g;}}return b;}
/* ---------- honks, pecks, sits ---------- */
function prisonHonk(){const P=G.prison;if(P.tankFight&&dist(PR.tank.pos,goose.pos)<4){P.tankFight.n++;if(P.tankFight.n>=3){P.tankFight=null;P.tank=1;sayText(PR.tank,'…Okay. OKAY. Respect, goose. Respect.',true);complete('standup');P.rep.pandas++;P.rep.mob++;}}
 for(const a of PR.actors){const d=dist(a.pos,goose.pos);if(d>7)continue;if(a.guard){if(a===PR.warden)continue;if(P.period==='rec'&&!P.favor.mob&&d<6){P.favor.guardHonks=(P.favor.guardHonks||0)+1;if(P.favor.guardHonks>=3){P.favor.mob=1;toast('<em>The Mob noticed.</em>Talk to Don Quackleone.');}}
   a.annoy=(a.annoy||0)+1;if(a.annoy>=4&&P.capT<=0){a.annoy=0;sayText(a,'That’s it. Back to your cell!',true);a.state='chase';a.alert=6;}else sayText(a,pick(['Knock it off.','Inmate! Quiet!','Do NOT honk at me.']));}
  else if(a.gang&&a.gang!==P.gang&&d<5){P.rep[a.gang]=Math.max(-5,P.rep[a.gang]-1);sayText(a,pick(['Watch it.','You honkin’ at ME?','Big mistake, fish.']));}}}
function prisonPeck(){const P=G.prison,x=goose.pos.x-PX,z=goose.pos.z-PZ;
 if(Math.abs(x-(MYCELL.x+.9))<1.3&&z<-44.4&&z>-46){if(!P.inv.spoon){toast('<em>Hmm.</em>The wall behind the poster sounds hollow. You’d need something to dig with. (Weasel sells spoons.)');return true;}
  if(P.dig>=100){tunnelOut();return true;}P.dig=Math.min(100,P.dig+2.5);PR.poster.rotation.z=.6;PR.hole.visible=true;PR.hole.scale.setScalar(Math.max(.05,P.dig/100));sNoise(goose.pos,{len:.12,type:'highpass',f:2400,vol:.25});goose.peckT=.3;if(P.dig>=100)toast('<em>Breakthrough!</em>Peck the hole again to crawl through.');else if(P.dig%20<2.5)toast(`<em>Digging</em>Tunnel ${Math.round(P.dig)}%`);
  for(const g of PR.guards){if(dist(g.pos,goose.pos)<6&&P.capT<=0&&Math.random()<.25){sayText(g,'What was that noise?',true);g.state='inspect';g.alert=4;}}return true;}
 if(P.period==='work'&&PR.fold.some(f=>Math.hypot(f.x-x,f.z-z)<2.2)){P.folds++;goose.peckT=.25;sTone(goose.pos,300,340,.05,'triangle',.08);if(P.folds%6===0){if(P.foldBread<6){P.foldBread++;P.bread++;toast('<em>+1 bread</em>Six shirts folded.');}else toast('<em>Daily cap.</em>The laundry boss only pays 6 bread a day.');}return true;}
 if(Math.abs(x-40)<1.4&&z>20&&z<28&&PR.soft&&PR.soft.c.h>0){if(!P.inv.cutters){toast('<em>Soft spot.</em>This fence is rusty. Wire cutters would make short work of it.');return true;}PR.soft.c.h=-1;PR.soft.m.visible=false;sNoise(goose.pos,{len:.5,type:'highpass',f:3000,vol:.4});toast('<em>Snip.</em>The fence is open. Now get to the drain pipe in the east wall. Watch the searchlights.');P.inv.cutters=0;return true;}
 return false;}
function tunnelOut(){const P=G.prison;G.cut=1;const f=$('fade');f.style.opacity=1;setTimeout(()=>{goose.pos.set(PX+MYCELL.x+.9,0,PZ-57);goose.h=Math.PI;P.escape={kind:'tunnel'};toast('<em>Outside the wall!</em>Run for the tree line before the searchlights find you.');f.style.opacity=0;},500);}
function prisonUse(){const P=G.prison;if(P.inv.phone){P.inv.phone--;P.phoneT=60;sayText(PR.moses,'…Did you just call a turtle?',true);toast('<em>Ring ring.</em>Sheldon, Rocco and Duncan are causing a scene at the front gate. Guards are busy for a minute.');return true;}return false;}
function prisonV(){const P=G.prison,x=goose.pos.x-PX,z=goose.pos.z-PZ;if(P.inBin){P.inBin=false;goose.pos.set(PX+PR.bin.x+1.2,0,PZ+PR.bin.z);toast('Climbed out of the laundry bin.');return true;}
 if(Math.hypot(x-PR.bin.x,z-PR.bin.z)<2){P.inBin=true;toast('<em>Hidden in the laundry bin.</em>Wait for the truck. Press V to climb out.');return true;}return false;}
function prisonInBed(){const P=G.prison;return P&&Math.hypot(goose.pos.x-PX-MYCELL.bed.x,goose.pos.z-PZ-MYCELL.bed.z)<1.4;}
function addTime(h,why){const P=G.prison;P.sentence+=h;toast(`<em>+${h}h sentence</em>${esc(why)}`,'bad');sTone(null,300,200,.3,'square',.15);}
function caughtInPrison(g,why){const P=G.prison;if(G.cut>0)return;G.cut=1.2;const f=$('fade');f.style.opacity=1;sayText(g,'Back to your cell, goose!',true);P.strikes++;
 const h=P.escape?4:2;setTimeout(()=>{if(goose.holding)dropHeld(true);addTime(h,why||'Out of bounds');if(P.escape){if(P.escape.kind==='tunnel'){P.dig=0;PR.hole.visible=false;PR.poster.rotation.z=0;P.inv.spoon=0;toast('<em>Tunnel found.</em>They filled it in and took your spoon.','bad');}P.escape=null;}
  P.inBin=false;goose.pos.set(PX+MYCELL.x+.6,0,PZ+MYCELL.z+.3);goose.speed=0;goose.push.set(0,0,0);P.lockT=1.2;P.alarm=0;for(const a of PR.guards){a.state='idle';a.alert=0;a.path=[];}f.style.opacity=0;banner('SOLITARY','Locked in your cell','For a while. Think about what you did.');},600);}
/* ---------- the big update ---------- */
function prisonUpdate(dt){pMarkUpdate();fightUpdate(dt);const P=G.prison;const t=G.time;const per=pPeriod(t);const dh=((t-P.lastT)+24)%24;P.lastT=t;if(dh<2){P.served+=dh;}
 if(per!==P.period){const prev=P.period;P.period=per;if(prev){banner('COUNTY DETENTION',PNAMES[per],PANN[per]);sTone(null,660,660,.18,'sine',.12);setTimeout(()=>sTone(null,520,520,.3,'sine',.12),220);}if(per==='wake'){P.day++;P.foldBread=0;spawnAcorns();}
  for(const a of PR.inmates){a.state='go';const s=spotFor(a,per);if(per==='lockdown'&&dist(a.pos,goose.pos)>14){a.pos.set(PX+s[0],0,PZ+s[1]);a.path=[];}else{planTo(a,s[0],s[1]);a.wait=a.role?rand(0,3):rand(0,per==='lockdown'?6:22);}}}
 if(P.served>=P.sentence&&!P.leaving){P.leaving=true;banner('TIME SERVED','You’re free to go','The guards walk you to the gate.');setTimeout(()=>leavePrison('release'),1500);return;}
 const x=goose.pos.x-PX,z=goose.pos.z-PZ;const area=pArea(x,z);
 // doors
 const lock=per==='lockdown'||P.lockT>0;if(P.lockT>0)P.lockT=Math.max(0,P.lockT-dt/20);
 for(const c of CELLS){const want=lock?0:1;if(c===MYCELL&&P.lockT>0)c.door.want=0;else c.door.want=want;if(c.door.open!==c.door.want){c.door.open=approach(c.door.open,c.door.want,dt*1.2);if(c.door.open===c.door.want)sNoise(pp(c.x,c.front),{len:.4,type:'lowpass',f:500,vol:.35});}
  c.door.g.position.x=PX+c.x+c.door.open*1.3;c.door.c.h=c.door.open>.6?-1:3.4;}
 PR.ygate.open=approach(PR.ygate.open,per==='rec'?1:0,dt);PR.ygate.g.position.x=PX+16+PR.ygate.open*3.8;PR.ygate.c.h=PR.ygate.open>.7?-1:40;
 // laundry truck
 truckUpdate(dt,t);
 // roofs: hide the one you're under
 for(const r of PR.roofs)r.m.visible=!(x>r.x0-.5&&x<r.x1+.5&&z>r.z0-.5&&z<r.z1+.5);
 // searchlights
 const night=t<6.5||t>19;for(const s of PR.search){s.a+=dt*.35;const R=night?26:22;const out=P.escape&&!P.inBin;const cx=s.tx*(out?1.15:.72),cz=s.tz*(out?1.2:.72);s.x=cx+Math.cos(s.a)*R*.6+Math.sin(s.a*.7)*8;s.z=cz+Math.sin(s.a*1.3)*R*.5;if(s.lock>0){s.lock-=dt;s.x+=(goose.pos.x-PX-s.x)*Math.min(1,dt*6);s.z+=(goose.pos.z-PZ-s.z)*Math.min(1,dt*6);}s.m.position.set(PX+s.x,.06,PZ+s.z);s.m.material.opacity=s.lock>0?.55:night?.38:.16;}
 // where is the goose allowed?
 const ok=allowed(per);const inMine=area==='cell'+CELLS.indexOf(MYCELL);let legal=ok.includes(area)||(area.startsWith('cell')&&area!=='cellblock'&&ok.includes('cellblock'))||(inMine&&true)||(area==='court'&&per!=='lockdown');
 if(area==='nomans'||area==='outside'||area==='admin')legal=false;if(P.inBin)legal=true;
 P.capT=Math.max(0,P.capT-dt);P.phoneT=Math.max(0,P.phoneT-dt);if(P.tankFight){P.tankFight.t-=dt;if(P.tankFight.t<=0){P.tankFight=null;P.bread=Math.max(0,P.bread-3);hurtGoose(22,'fight');goose.push.set(Math.sin(PR.tank.rot)*6,0,Math.cos(PR.tank.rot)*6);sayText(PR.tank,'Too slow, fish. I’ll take that bread.',true);}}
 // searchlight spotting
 if(area==='nomans'||area==='outside'){for(const s of PR.search){if(Math.hypot(s.x-x,s.z-z)<3.6&&P.alarm<=0){P.alarm=12;s.lock=7;toast('<em>SPOTTED!</em>The searchlight is on you. The perimeter guards are coming. RUN for the trees.','bad');for(const g of PR.guards)if(g!==PR.warden){g.state='chase';g.alert=g.perim?16:12;}}}}
 if(P.alarm>0){P.alarm-=dt;PR.alarmL.intensity=Math.sin(G.t*10)>0?3:0;if(AC&&G.t>(P.sirT||0)){P.sirT=G.t+.5;sTone(null,P.sirHi?880:660,P.sirHi?660:880,.45,'sawtooth',.05);P.sirHi=!P.sirHi;}}else PR.alarmL.intensity=0;
 // escapes: show the way to the woods
 if(P.escape&&!P.inBin){const thr=P.escape.kind==='tunnel'?76:80;const ex=thr-Math.abs(x),ez=thr-Math.abs(z);const tx=ex<ez?Math.sign(x||1)*(thr+3):x,tz=ex<ez?z:Math.sign(z||1)*(thr+3);
  if(!PR.escBeam){PR.escBeam=cyl(.6,.6,30,new THREE.MeshBasicMaterial({color:0x7fffa0,transparent:true,opacity:.35,depthWrite:false}),0,15,0,scene,10);PR.escBeam.castShadow=false;}PR.escBeam.visible=true;PR.escBeam.position.set(PX+tx,15,PZ+tz);P.escD=Math.max(0,Math.min(ex,ez));}
 else if(PR.escBeam)PR.escBeam.visible=false;
 if(P.escape&&P.escape.kind==='tunnel'&&(Math.abs(x)>76||Math.abs(z)>76)){P.escape=null;escaped('tunnel');return;}
 if(P.inBin){}else if(area==='outside'&&!P.escape){P.escape={kind:'pipe'};}
 if(Math.hypot(x-PR.drain.x,z-PR.drain.z)<1.3&&!PR.soft.m.visible){goose.pos.set(PX+66,0,PZ+30);P.escape={kind:'pipe'};toast('<em>Through the pipe!</em>Now get to the tree line.');}
 if(!P.inBin&&P.escape&&P.escape.kind==='pipe'&&(Math.abs(x)>80||Math.abs(z)>80)){P.escape=null;escaped('pipe');return;}
 if(P.inBin&&!PR.truck.took){goose.pos.set(PX+PR.bin.x,.4,PZ+PR.bin.z);goose.speed=0;goose.sit=true;}
 // actors
 for(const a of PR.actors)actorUpdate(a,dt,per,legal,area);
 PR.cullT=(PR.cullT||0)-dt;if(PR.cullT<=0){PR.cullT=.4;for(const a of PR.actors){const o=a.guard?a.h.g:a.mesh.g;const far=dist(a.pos,camera.position)>55;if(o._far!==far){o._far=far;o.traverse(q=>q.layers.set(far?1:0));}}}
 // gang shakedowns in the yard
 if(per==='rec'&&area==='yard'){for(const k in GANGS){const gg=GANGS[k];if(P.gang===k||P.rep[k]>=0)continue;if(Math.hypot(x-gg.turf[0],z-gg.turf[1])<7){const m=PR.inmates.filter(a=>a.gang===k).sort((p,q)=>dist(p.pos,goose.pos)-dist(q.pos,goose.pos))[0];if(m&&m.state!=='shake'){m.state='shake';m.t=6;sayText(m,'Turf toll, fish!',true);}}}}
 // play dead favor
 if(!P.favor.possums&&goose.sit&&!goose.sleep){const g=nearestGuard();if(g&&dist(g.pos,goose.pos)<5){P.favor.deadT=(P.favor.deadT||0)+dt;if(P.favor.deadT>6){P.favor.possums=1;toast('<em>Convincing.</em>The Possum Posse saw that. Talk to Dead-Eye.');}}else P.favor.deadT=0;}
 // wings tucked, stamina, etc.
 if(goose.pos.y>3.6&&!goose.onCar)goose.vy=Math.min(goose.vy,0);}
function escaped(kind){const P=G.prison;banner('ESCAPED','You did it',kind==='laundry'?'Out the front gate in a pile of towels.':kind==='tunnel'?'Through the tunnel and into the woods.':'Through the drain and into the woods.');sFanfare();P.leaving=true;setTimeout(()=>leavePrison('escape'),1600);}
function truckUpdate(dt,t){const T=PR.truck,P=G.prison;if(!T)return;const c=T.c;const arrive=t>=9.5&&t<10.25;
 if(T.state==='away'&&arrive){T.state='in';T.pos.set(PX+45,0,PZ+110);c.g.visible=true;}
 const tgtIn=pp(46,-17),out=pp(45,115);
 if(T.state==='in'){PR.gate.open=approach(PR.gate.open,1,dt*.5);const d=dist(T.pos,tgtIn);if(d>.5){const a=Math.atan2(tgtIn.x-T.pos.x,tgtIn.z-T.pos.z);T.hd=a;const s=Math.min(6,d);T.pos.x+=Math.sin(a)*s*dt;T.pos.z+=Math.cos(a)*s*dt;}else{T.hd=Math.PI;if(!arrive)T.state='leave';}}
 if(T.state==='leave'){const d=dist(T.pos,out);if(P.inBin&&!T.took){T.took=true;}const a=Math.atan2(out.x-T.pos.x,out.z-T.pos.z);T.hd=a;T.pos.x+=Math.sin(a)*Math.min(7,d)*dt;T.pos.z+=Math.cos(a)*Math.min(7,d)*dt;if(T.took&&T.pos.z-PZ>60){T.took=false;P.inBin=false;escaped('laundry');}if(d<1){T.state='away';c.g.visible=false;}}
 if(T.state!=='in'&&T.state!=='leave')PR.gate.open=approach(PR.gate.open,0,dt*.5);
 PR.gate.m.position.x=PX+45+PR.gate.open*9.5;PR.gate.c.h=PR.gate.open>.8?-1:40;c.g.position.copy(T.pos);c.g.rotation.y=T.hd;c.pos=T.pos;
 if(P.inBin&&T.state==='leave'&&!T.took){T.took=true;}if(P.inBin&&T.took){goose.pos.copy(T.pos).add(V(0,1.2,0));}}
function actorUpdate(a,dt,per,legal,area){const P=G.prison;a.sayCD-=dt;a.t-=dt;let mode='idle';
 if(a.guard){const busy=P.phoneT>0&&a!==PR.warden;const disg=P.capT>0;const gd=dist(a.pos,goose.pos);
  if(busy){if(!a.path.length||a.state!=='gate'){a.state='gate';planTo(a,-20+rand(-3,3),30+rand(-3,3));}aWalk(a,3.6,dt);}
  else if(a.state==='chase'){a.alert-=dt;const vis=!P.inBin;if(vis){a.path=[[goose.pos.x-PX,goose.pos.z-PZ]];aWalk(a,4.5,dt);if(gd<1.1&&!goose.air){caughtInPrison(a,P.escape?'Escape attempt':'Out of bounds');}}if(a.alert<=0||(legal&&P.alarm<=0&&gd>4)){a.state='idle';a.path=[];sayText(a,legal?'Hmph. Stay where you belong.':'Lost him.',true);}if(a.sayCD<=0&&Math.random()<dt*.6){sayText(a,pick(['STOP RIGHT THERE!','Inmate! Freeze!','Get back here, goose!']));}}
  else if(a.state==='inspect'){a.alert-=dt;a.path=[[MYCELL.x,-39]];aWalk(a,2.4,dt);if(a.alert<=0)a.state='idle';}
  else{if(!legal&&!disg&&gd<13&&!goose.hidden){a.state='chase';a.alert=8;sayText(a,'HEY! Where do you think you’re going?!',true);}
   else if(a.wait>0){a.wait-=dt;a.spd=0;}else{if(!a.path.length){a.pi=(a.pi+1)%a.patrol.length;const p=a.patrol[a.pi];planTo(a,p[0],p[1]);}if(aWalk(a,1.3,dt))a.wait=rand(2,5);}}
  a.h.g.position.set(a.pos.x,Math.max(0,surfaceY(a.pos.x,a.pos.z,.1)),a.pos.z);a.h.g.rotation.y=a.rot;animHuman(a.h,dt,a.spd>.2?'walk':'idle',a.spd,G.t);return;}
 // inmates
 if(a.fight){fightActor(a,dt);}
 else if(a.state==='shake'){const gd=dist(a.pos,goose.pos);a.path=[[goose.pos.x-PX,goose.pos.z-PZ]];aWalk(a,3.4,dt);
  if(P.gang){const mine=PR.inmates.find(b=>b.gang===P.gang&&dist(b.pos,a.pos)<6);if(mine){a.state='go';const s=spotFor(a,per);planTo(a,s[0],s[1]);sayText(mine,'Back off. The goose is with us.',true);puff(a.pos,4,0xa8906a);}}
  if(gd<1.2&&a.state==='shake'){if(P.bread>=1&&FIGHT.a){P.bread-=1;sayText(a,'That’s the turf toll. Now scram.',true);a.state='go';const s=spotFor(a,per);planTo(a,s[0],s[1]);}else fightStart(a,'toll');}if(a.t<=0){a.state='go';const s=spotFor(a,per);planTo(a,s[0],s[1]);}}
 else if(a===PR.tank&&per==='rec'&&P.tank===0&&!P.tankFight&&!DLG){const gd=dist(a.pos,goose.pos);if(area==='yard'&&gd<14){a.path=[[goose.pos.x-PX,goose.pos.z-PZ]];aWalk(a,2.6,dt);if(gd<2.2){a.spd=0;tankTalk(a);}}else if(aWalk(a,1.2,dt)){a.wait=rand(2,5);}}
 else{if(a.wait>0){a.wait-=dt;a.spd=0;}else if(aWalk(a,(a===PR.moses?1.1:a.path.length>1?2.8:1.5)*(a.pace||1),dt)){if(per!=='lockdown'&&per!=='wake'&&!['breakfast','lunch','dinner'].includes(per)&&Math.random()<.5){const s=spotFor(a,per);planTo(a,s[0],s[1]);a.wait=rand(3,9);}else a.wait=rand(5,12);}}
 if(a.sayCD<=0&&dist(a.pos,goose.pos)<5&&Math.random()<dt*.15)sayText(a,pick(a.lines));
 // look at the goose when close
 const gd=dist(a.pos,goose.pos);if(gd<4&&a.spd<.1)a.rot+=clamp(angD(a.rot,Math.atan2(goose.pos.x-a.pos.x,goose.pos.z-a.pos.z)),-3*dt,3*dt);
 const m=a.mesh;m.g.position.set(a.pos.x,Math.max(0,surfaceY(a.pos.x,a.pos.z,.1)),a.pos.z);m.g.rotation.y=a.rot;const sw=Math.sin(G.t*a.spd*7)*.6*Math.min(1,a.spd);m.legs.forEach((l,i)=>l.rotation.x=(i%2?sw:-sw)*(m.legs.length===2?1:(i<2?1:-1)));m.g.position.y+=Math.abs(Math.sin(G.t*a.spd*7))*.04*Math.min(1,a.spd);m.head.rotation.x=a.spd<.1&&per.match(/fast|lunch|dinner/)?.3+Math.sin(G.t*3+a.cell)*.15:0;fightPose(a);}
function spawnAcorns(){for(const o of PR.acorns)if(!o.gone&&!o.heldBy){o.gone=true;o.mesh.visible=false;}PR.acorns=PR.acorns.filter(o=>!o.gone);for(let i=PR.acorns.length;i<5;i++){const a=rand(0,6.28),r=rand(1.2,3.2);const o=addObj('acorn','Acorn',PX-1+Math.cos(a)*r,0,PZ+3+Math.sin(a)*r,'none',{});PR.acorns.push(o);}}
function prisonHud(){const P=G.prison;const left=Math.max(0,P.sentence-P.served);$('lvname').textContent='INMATE · '+(P.gang?GANGS[P.gang].name:'New fish');pips.forEach(p=>p.className='pip');$('mbar').firstChild.style.width=clamp(P.served/P.sentence*100,0,100)+'%';
 const per=P.period||pPeriod(G.time);const inv=Object.entries(P.inv).filter(([k,v])=>v>0).map(([k])=>PRSHOP.find(s=>s[0]===k)[1]).join(', ');
 $('status').textContent=P.escape&&!P.inBin?`ESCAPE! Run for the trees (green beam): ${Math.ceil(P.escD||0)} m${P.alarm>0?' · YOU’VE BEEN SPOTTED':''}`:`${PNAMES[per]} · Bread: ${P.bread} · ${Math.floor(left)}h ${Math.round((left%1)*60)}m left`+(inv?` · Have: ${inv}`:'')+(P.dig>0&&P.dig<100?` · Tunnel ${Math.round(P.dig)}%`:'')+(P.capT>0?' · Disguised':'')+(P.inBin?' · Hiding in the laundry bin':'');
 $('day').textContent='COUNTY DETENTION · '+PNAMES[per];}

function prisonPrompt(){const P=G.prison,x=goose.pos.x-PX,z=goose.pos.z-PZ;if(P.inBin)return '<span class="kbd">V</span> Climb out of the laundry bin';
 const a=talkTarget();if(a)return `<span class="kbd">T</span> Talk to ${esc(a.name)}`;
 if(Math.abs(x-(MYCELL.x+.9))<1.3&&z<-44.4&&z>-46)return P.inv.spoon?(P.dig>=100?'<span class="kbd">Click</span> Crawl into the tunnel':'<span class="kbd">Click</span> Dig behind the poster'):'The wall behind the poster sounds hollow…';
 if(prisonInBed()&&!goose.sit)return 'Your bunk. <span class="kbd">Z</span> sleep (time passes faster)';
 if(Math.hypot(x-PR.bin.x,z-PR.bin.z)<2)return '<span class="kbd">V</span> Hide in the laundry bin';
 if(P.period==='work'&&PR.fold.some(f=>Math.hypot(f.x-x,f.z-z)<2.2))return '<span class="kbd">Click</span> Fold laundry (bread every 6)';
 if(Math.abs(x-40)<1.6&&z>20&&z<28&&PR.soft.c.h>0)return P.inv.cutters?'<span class="kbd">Click</span> Cut the fence':'This section of fence is rusty…';
 if(Math.hypot(x-PR.drain.x,z-PR.drain.z)<3)return 'The drain pipe. Squeeze through!';return null;}
function drawPrisonMap(){const W=380,c=W/2,k=G.bigMap?2.4:3.4;mg.clearRect(0,0,W,W);mg.save();mg.beginPath();mg.arc(c,c,c,0,7);mg.clip();mg.fillStyle='#3a4a2a';mg.fillRect(0,0,W,W);
 const gx=goose.pos.x-PX,gz=goose.pos.z-PZ;mg.drawImage(PR.mapBase,300+gx*4-c/k*4,300+gz*4-c/k*4,W/k*4,W/k*4,0,0,W,W);const P2=(x,z)=>[c+(x-goose.pos.x)*k,c+(z-goose.pos.z)*k];
 for(const s of PR.search){const [px,pz]=P2(PX+s.x,PZ+s.z);mg.fillStyle='rgba(255,246,208,.35)';mg.beginPath();mg.arc(px,pz,3.4*k,0,7);mg.fill();}
 const sc=G.bigMap?.55:1;for(const a of PR.actors){if(PR_HELP.has(a)||a.leader)continue;const [px,pz]=P2(a.pos.x,a.pos.z);mg.fillStyle=a.guard?'#e74c3c':a.gang?'#'+GANGS[a.gang].col.toString(16).padStart(6,'0'):'#d8d2c6';mg.beginPath();mg.arc(px,pz,(a.guard?5:3.5)*sc,0,7);mg.fill();}
 for(const a of PR.actors){let b=PR_HELP.get(a);if(!b&&a.leader)b=['★','#'+GANGS[a.gang].col.toString(16).padStart(6,'0')];if(!b)continue;const [px,pz]=P2(a.pos.x,a.pos.z);mapBadge(px,pz,b[0],b[1]);}
 mg.save();mg.translate(c,c);mg.rotate(-goose.h+Math.PI);mg.fillStyle='#ff8a1f';mg.beginPath();mg.moveTo(0,-9);mg.lineTo(6,6);mg.lineTo(-6,6);mg.fill();mg.restore();mg.restore();}

let PR_HELP=new Map();function prHelpers(){PR_HELP=new Map([[PR.weasel,['$','#f2c230']],[PR.moses,['?','#2ec4b6']],[PR.hoot,['§','#9b59b6']],[PR.chef,['B','#e67e22']],[PR.tank,['!','#c0392b']],[PR.polly,['!','#c0392b']]]);}
function mapBadge(px,pz,ch,colr){const r=G.bigMap?8:11;mg.fillStyle=colr;mg.strokeStyle='#111';mg.lineWidth=2.5;mg.beginPath();mg.arc(px,pz,r,0,7);mg.fill();mg.stroke();mg.fillStyle='#fff';mg.font=`900 ${r*1.35|0}px Inter, Arial`;mg.textAlign='center';mg.textBaseline='middle';mg.fillText(ch,px,pz+1);mg.textBaseline='alphabetic';}

/* =====================================================================
   MONEY, SHOPS, INTERIORS, THE NEST, WILDLIFE, SIDE QUESTS, THE LAWYER
   ===================================================================== */
if(SAVE.bread===undefined)SAVE.bread=0;if(!SAVE.q)SAVE.q={};if(SAVE.nest===undefined)SAVE.nest=0;if(SAVE.convictions===undefined)SAVE.convictions=0;if(!SAVE.broken)SAVE.broken={};
const VALUE={tv:45,trophy:38,goldfish:12,cake:9,jewelry:70,painting:55,toaster:14,vase:22,goldbar:150,teddy:7,laptop:28,gnome:9,flamingo:7,mic:16,megaphone:14,chainsaw:32,toolbox:18,wrench:6,skateboard:12,rubberduck:3,dumbbell:8,birdhouse:6,lawnchair:5,mailbag:20,clipboard:2,wateringcan:4,rake:4,frisbee:3,ball:3,conductor:20,hat:10,torch:6,paintcan:5,roadsign:11,basket:4};
function addBread(n,why,quiet){n=Math.round(n);if(!n)return;SAVE.bread=Math.max(0,SAVE.bread+n);persist();const w=$('wallet');if(w){w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');}if(!quiet&&n>0)toast(`<em>+${n} bread</em>${esc(why||'')}`);if(n>0)sTone(null,880,1320,.08,'triangle',.08);}
function spend(n){n=Math.round(n*(EQ('pocketsquare')?.85:1)*priceMul());if(SAVE.bread<n){toast(`<em>Not enough bread.</em>You need ${n}. You have ${SAVE.bread}.`,'bad');return false;}SAVE.bread-=n;persist();sTone(null,520,390,.12,'square',.08);return true;}
const priceOf=n=>Math.round(n*(EQ('pocketsquare')?.85:1)*priceMul());
/* ---------- bread pickups around town ---------- */
const LOAVES=[];{const lm=M(0xd9a25a,{roughness:.6}),cr=M(0xf0d0a0,{roughness:.8});let n=0;
 for(let i=0;i<900&&n<45;i++){const x=rand(-EDGE_X+6,EDGE_X-6),z=rand(-EDGE_Z+6,EDGE_Z-6);if(onRoad(x,z)||occupied(x,z,1)||inPond(x,z,2)||CL.some(c=>x>c.x0-1&&x<c.x1+1&&z>c.z0-1&&z<c.z1+1))continue;
  const g=new THREE.Group();const b=sph(.22,lm,0,0,0,g,12,8);b.scale.set(1.5,.75,.85);for(let k=-1;k<=1;k++){const s=box(.05,.03,.3,cr,k*.16,.14,0,g);s.rotation.y=.4;}mergeKids(g);g.position.set(x,.45,z);scene.add(g);
  const glow=mesh(new THREE.CircleGeometry(.6,16),new THREE.MeshBasicMaterial({color:0xffe08a,transparent:true,opacity:.35,depthWrite:false}),x,.03,z,scene,false);glow.rotation.x=-Math.PI/2;LOAVES.push({g,glow,x,z,taken:false});n++;}}
/* ---------- the nest, upgraded by Bev ---------- */
const NESTTIERS=[['Pile of Twigs',0,'It’s a start.'],['Twig Deluxe',40,'Sleep 2× faster. Fluffier. Smells like a pond.'],['Pond-View Estate',120,'A fence, a mailbox, a welcome mat. +5 bread a day. Menace cools off twice as fast while you sit in it.'],['The Nest-tate',320,'Hot tub (pond water), string lights, a flamingo. +15 bread a day.'],['Nest Mansion™',800,'Gold-plated. Satellite dish. A tiny fountain. +40 bread a day. Neighbors are furious.']];
const NESTG=[null,new THREE.Group(),new THREE.Group(),new THREE.Group(),new THREE.Group()];
{const N=NEST;for(let i=1;i<5;i++){NESTG[i].position.set(N.x,0,N.z);scene.add(NESTG[i]);NESTG[i].visible=false;}
 {const g=NESTG[1];const r=mesh(new THREE.TorusGeometry(.75,.24,10,24),M(0x9a7a4e,{roughness:1}),0,.2,0,g);r.rotation.x=-Math.PI/2;r.scale.z=.6;for(let i=0;i<10;i++){const f=sph(.12,M(0xf6f2ea,{roughness:1}),Math.cos(i*.63)*.55,.34,Math.sin(i*.63)*.55,g,8,6);}}
 {const g=NESTG[2];const fm=M(0xf4f1ea,{roughness:.8});for(let i=0;i<14;i++){const a=i/14*Math.PI*2;if(a>2.6&&a<3.7)continue;box(.08,.6,.08,fm,Math.cos(a)*2.4,.3,Math.sin(a)*2.4,g);}const rail=mesh(new THREE.TorusGeometry(2.4,.03,4,40),fm,0,.5,0,g);rail.rotation.x=Math.PI/2;
  box(1,.02,.6,M(0xb84a3a,{roughness:1}),-2.9,.02,0,g);}
 {const g=NESTG[3];const tub=cyl(.9,.8,.5,M(0xe9e3d6,{roughness:.3}),-3.6,.25,2.2,g,18);const w=cyl(.82,.82,.04,M(0x4aa8d8,{roughness:.05,metalness:.2}),-3.6,.46,2.2,g,18);
  for(let i=0;i<12;i++){const a=i/12*Math.PI*2;sph(.06,new THREE.MeshStandardMaterial({color:col([0xff6b6b,0xffd93d,0x6bcBff,0x8fe07a][i%4]),emissive:col([0xff6b6b,0xffd93d,0x6bcbff,0x8fe07a][i%4]),emissiveIntensity:.8}),Math.cos(a)*2.5,.9+Math.sin(i)*.05,Math.sin(a)*2.5,g,6,6);}
  const fl=new THREE.Group();fl.position.set(-3.6,0,-2.2);g.add(fl);cyl(.015,.015,.6,M(0x222222),0,.3,0,fl,5);const fb=sph(.16,M(0xf08aa8),0,.72,0,fl,10,8);fb.scale.set(1,.8,1.4);cyl(.03,.03,.3,M(0xf08aa8),0,.92,.15,fl,6);}
 {const g=NESTG[4];const gold=M(0xd4a62a,{metalness:1,roughness:.25});const r=mesh(new THREE.TorusGeometry(.8,.26,12,28),gold,0,.22,0,g);r.rotation.x=-Math.PI/2;r.scale.z=.6;
  cyl(.05,.05,1.6,M(0x888888,{metalness:.7}),-1.2,.8,-3.2,g,8);const dish=mesh(new THREE.SphereGeometry(.5,16,8,0,Math.PI*2,0,Math.PI/3),M(0xe8e8e8,{metalness:.5}),-1.2,1.7,-3.2,g);dish.rotation.x=-1.1;
  cyl(.5,.6,.3,M(0xd8d2c6),-4.8,.15,0,g,16);cyl(.08,.08,.6,M(0xd8d2c6),-4.8,.6,0,g,8);cyl(.25,.2,.12,M(0xd8d2c6),-4.8,.95,0,g,12);}}
function nestApply(){for(let i=1;i<5;i++)NESTG[i].visible=SAVE.nest>=i&&(i===SAVE.nest||i===2||i===3&&SAVE.nest>3);}
nestApply();
function nestIncome(){return [0,0,5,15,40][SAVE.nest];}
/* ---------- clothing for sale ---------- */
const SHOPWEAR=[['robbermask',15],['snorkel',60],['pocketsquare',80],['visor',90],['bikehelmet',70],['drivegloves',110],['fannypack',140],['rainboots',100],['tuxedo',220],['skates',150],['propeller',260],['jetpack',480],['crown',900]];
/* ---------- interiors ---------- */
const INT={};const INTL=[];let INSIDE=null;
function interior(id,o){const i=INTL.length;const ox=-1000,oz=-200+i*70;const I=Object.assign({id,ox,oz,objs:[],actors:[],broken:!!SAVE.broken[id]},o);INT[id]=I;INTL.push(I);return I;}
function buildRoom(I,w,d,wallHex,floorHex,parts){const bg=new THREE.Group();scene.add(bg);const X=x=>I.ox+x,Z=z=>I.oz+z;const t=.3,h=3.2;
 const fl=new THREE.PlaneGeometry(w+6,d+6);const f=mesh(fl,new THREE.MeshStandardMaterial({color:col(0x3a4a2a),roughness:1}),X(0),-.01,Z(0),scene,false);f.rotation.x=-Math.PI/2;
 const floor=new THREE.BoxGeometry(w,.1,d);scaleUV(floor,w/2,d/2);mesh(floor,new THREE.MeshStandardMaterial({map:TX.wood||null,color:col(floorHex),roughness:.7}),X(0),.0,Z(0),bg);
 const wm=new THREE.MeshStandardMaterial({color:col(wallHex),roughness:.9});const wall=(x0,x1,z0,z1,hh=h)=>{const g=new THREE.BoxGeometry(x1-x0,hh,z1-z0);mesh(g,wm,X((x0+x1)/2),hh/2,Z((z0+z1)/2),bg);addCol(X(x0),X(x1),Z(z0),Z(z1),hh+.2);};
 wall(-w/2,w/2,-d/2-t,-d/2);wall(-w/2-t,-w/2,-d/2,d/2);wall(w/2,w/2+t,-d/2,d/2);wall(-w/2,-1.2,d/2,d/2+t);wall(1.2,w/2,d/2,d/2+t);box(2.4,.8,t,wm,X(0),h-.4,Z(d/2+t/2),bg);
 for(const p of parts||[])wall(...p);
 {const cg=new THREE.PlaneGeometry(w+.6,d+.6);const cm=mesh(cg,new THREE.MeshStandardMaterial({color:col(wallHex).lerp(col(0xffffff),.35),emissive:col(wallHex).lerp(col(0xffffff),.35),emissiveIntensity:.35,roughness:.95}),X(0),h,Z(0),bg,false);cm.rotation.x=Math.PI/2;cm.receiveShadow=false;
  for(const fx of [-w/4,w/4]){const lp=mesh(new THREE.CircleGeometry(.35,16),new THREE.MeshStandardMaterial({color:col(0xfff6e0),emissive:col(0xfff0d0),emissiveIntensity:.9}),X(fx),h-.01,Z(0),bg,false);lp.rotation.x=Math.PI/2;}}
 I.w=w;I.d=d;
 const mat=mesh(new THREE.PlaneGeometry(1.8,1),new THREE.MeshStandardMaterial({color:col(0xb84a3a),roughness:1}),X(0),.06,Z(d/2-.7),bg,false);mat.rotation.x=-Math.PI/2;
 I.exit={x:X(0),z:Z(d/2+1.1)};I.spawn={x:X(0),z:Z(d/2-1.4)};I.bg=bg;I.X=X;I.Z=Z;return bg;}
function furn(I,kind,x,z,rot=0){const bg=I.bg,X=I.X,Z=I.Z;const g=new THREE.Group();g.position.set(X(x),0,Z(z));g.rotation.y=rot;bg.add(g);let cw=1,cd=1,ch=1;
 switch(kind){
  case 'sofa':{const m=M(pick([0x7a3b3b,0x3b5a7a,0x5a6a3a,0x8a6a4a]),{roughness:.95});box(2.4,.45,.9,m,0,.35,0,g);box(2.4,.7,.25,m,0,.75,-.35,g);box(.25,.55,.9,m,-1.2,.55,0,g);box(.25,.55,.9,m,1.2,.55,0,g);cw=2.5;cd=.95;ch=.6;break;}
  case 'tvstand':{box(1.6,.55,.5,M(0x3a2a1e),0,.28,0,g);cw=1.6;cd=.5;ch=.55;break;}
  case 'table':{box(1.6,.08,1,M(0x8a6a4a),0,.78,0,g);for(const sx of [-.7,.7])for(const sz of [-.4,.4])box(.07,.78,.07,M(0x6a4a3a),sx,.39,sz,g);cw=1.6;cd=1;ch=.82;break;}
  case 'bed':{box(2,.4,2.4,M(0x6a4a3a),0,.25,0,g);box(1.9,.2,2.3,M(0xf4f1ea),0,.52,0,g);box(1.9,.08,1.5,M(pick([0x5a7a9a,0x9a5a6a,0x6a8a5a])),0,.64,.4,g);box(.8,.15,.4,M(0xffffff),-.45,.68,-.9,g);box(.8,.15,.4,M(0xffffff),.45,.68,-.9,g);box(2,1,.12,M(0x6a4a3a),0,.8,-1.2,g);cw=2;cd=2.4;ch=.62;break;}
  case 'counter':{box(3,.9,.7,M(0xe8e3d8),0,.45,0,g);box(3.04,.06,.74,M(0x3a3a3a,{roughness:.3}),0,.92,0,g);cw=3;cd=.7;ch=.95;break;}
  case 'fridge':{box(.9,2,.8,M(0xf4f4f4,{roughness:.3}),0,1,0,g);box(.05,.5,.05,M(0x999999,{metalness:.8}),.35,1.3,.42,g);cw=.9;cd=.8;ch=2;break;}
  case 'dresser':{box(1.4,.9,.5,M(0x8a5a3a),0,.45,0,g);for(let i=0;i<3;i++)box(1.3,.2,.02,M(0x9a6a4a),0,.2+i*.27,.26,g);cw=1.4;cd=.5;ch=.92;break;}
  case 'shelf':{box(1.4,1.8,.4,M(0x7a5a3a),0,.9,0,g);for(let i=0;i<4;i++)box(1.3,.04,.36,M(0x9a7a5a),0,.3+i*.45,0,g);cw=1.4;cd=.4;ch=1.8;break;}
  case 'armchair':{const m=M(0x8a5a3a,{roughness:.95});box(1,.45,.9,m,0,.35,0,g);box(1,.7,.22,m,0,.75,-.35,g);cw=1;cd=.9;ch=.6;break;}
  case 'rack':{box(2,.06,.06,M(0x999999,{metalness:.8}),0,1.5,0,g);for(const sx of [-.95,.95])box(.05,1.5,.05,M(0x999999,{metalness:.8}),sx,.75,0,g);for(let i=0;i<7;i++){const s=box(.12,.8,.5,M(pick([0xc0392b,0x2c5fa8,0xf1c40f,0x27ae60,0x8e44ad,0xf2f2f2,0x222222])),-.75+i*.25,1.05,0,g);}cw=2;cd=.5;ch=1.6;break;}
  case 'mirror':{box(.9,1.8,.06,M(0xc8d8e0,{roughness:.02,metalness:.9}),0,1.1,0,g);box(1,1.9,.04,M(0x8a6a3a),0,1.1,-.03,g);cw=1;cd=.1;ch=2;break;}
  case 'perch':{cyl(.04,.04,1.4,M(0x6a4a3a),0,.7,0,g,6);box(.6,.05,.05,M(0x6a4a3a),0,1.4,0,g);cw=.2;cd=.2;ch=1.4;break;}
  case 'cases':{box(2.6,.9,.7,M(0x4a3a2a),0,.45,0,g);box(2.6,.3,.7,new THREE.MeshStandardMaterial({color:col(0xbfd9e6),transparent:true,opacity:.35,roughness:.05}),0,1.05,0,g);for(let i=0;i<5;i++)sph(.06,M(pick([0xd4a62a,0xc0c0c0,0xc0392b])),-1+i*.5,.95,0,g,8,6);cw=2.6;cd=.7;ch=1.2;break;}
  case 'safe':{box(.9,1,.8,M(0x3a4048,{metalness:.7,roughness:.4}),0,.5,0,g);cyl(.12,.12,.04,M(0xc0c0c0,{metalness:.9}),0,.6,.42,g,16).rotation.x=Math.PI/2;cw=.9;cd=.8;ch=1;break;}}
 if(ch>.2){const c=Math.cos(rot),s=Math.sin(rot);const hw=Math.abs(cw/2*c)+Math.abs(cd/2*s),hd=Math.abs(cw/2*s)+Math.abs(cd/2*c);addCol(X(x)-hw,X(x)+hw,Z(z)-hd,Z(z)+hd,ch);}return g;}
function loot(I,kind,name,x,y,z){const o=addObj(kind,name,I.X(x),y,I.Z(z),'none',{loot:true});I.objs.push(o);return o;}
// --- the stores ---
const PAWN=interior('pawn',{name:'Pawn & Loan',kind:'shop',door:{x:60,z:-30.4},out:{x:60,z:-28.6,h:0}});
{const I=PAWN;buildRoom(I,12,9,0x6b5a4a,0x7a6a5a);furn(I,'cases',-2,-1.5);furn(I,'cases',2.5,-1.5);furn(I,'shelf',-5,-3.5);furn(I,'shelf',-3.4,-3.9);furn(I,'shelf',4.6,-3.9);furn(I,'perch',-4.6,1.2);furn(I,'safe',5,-.5);
 loot(I,'goldbar','Gold bar (the safe was open)',5,1.05,-.5);loot(I,'conductor','Antique train hat',-5,1.25,-3.5);
 mergeStatic(I.bg);}
const THREADS=interior('threads',{name:'Feathers & Threads',kind:'shop',door:{x:84,z:-30.4},out:{x:84,z:-28.6,h:0}});
{const I=THREADS;buildRoom(I,12,9,0xe9d9e6,0xd8c8b8);furn(I,'rack',-3.5,-2);furn(I,'rack',0,-2);furn(I,'rack',3.5,-2);furn(I,'rack',-3.5,1);furn(I,'mirror',5.6,0,-Math.PI/2);furn(I,'mirror',-5.6,0,Math.PI/2);furn(I,'counter',2.5,2.8);mergeStatic(I.bg);}
// --- houses you can break into ---
const HOUSEINT=[['hendersons','The Hendersons’ house',-79,-39.5,1,{skin:0xf2d0b5,shirt:0x9b59b6,pants:0x2b2b2b,hair:0xb5651d,hairStyle:'curly'},'Mrs. Henderson'],
 ['vandermeer','The Vandermeer residence',-108,12.5,1,{skin:0xc68b59,shirt:0x2e86c1,pants:0x5a4a3a,hair:0x111111,glasses:0x222222},'Mr. Vandermeer'],
 ['mayor','The Mayor’s house',-130,-106.5,-1,{skin:0xe9b892,shirt:0xf4f4f4,jacket:0x1d2b4a,pants:0x1d2b4a,tie:0xc0392b,hair:0xc8c8c8},'Mayor Pembrooke']];
for(const [id,name,cx,cz,face,look,owner] of HOUSEINT){const wx=cx+face*-2.6,wz=cz+face*4.05;const I=interior(id,{name,kind:'house',door:{x:cx+face*1,z:cz+face*4.05},win:{x:wx,z:wz},out:{x:wx,z:cz+face*5.6,h:face>0?0:Math.PI},cx,cz,face,owner,look});
 buildRoom(I,16,11,pick([0xe8dcc8,0xdfe8e1,0xf1e6d2]),0x9a7a5a,[[-1,-.7,-5.5,1.2],[-1,-.7,3.2,5.5],[3.5,8,-.3,0]]);
 furn(I,'sofa',-4.5,2.6,Math.PI);furn(I,'tvstand',-4.5,-.6);furn(I,'armchair',-7,0,Math.PI/2);furn(I,'table',-4.5,-3.5);furn(I,'shelf',-7.3,-4.6,Math.PI/2);
 furn(I,'bed',5.5,-3.4);furn(I,'dresser',2,-5.1);furn(I,'counter',5.5,4.6,Math.PI);furn(I,'fridge',7.4,2,-Math.PI/2);furn(I,'table',4,2.2);
 loot(I,'tv','Big TV',-4.5,.56,-.6);loot(I,'trophy',id==='mayor'?'“World’s Okayest Mayor” trophy':'Bowling trophy',-7.3,1.26,-4.6);loot(I,'jewelry','Jewelry box',2,.93,-5.1);loot(I,'cake','Half a birthday cake',4,.83,2.2);loot(I,'goldfish','Goldfish (in bowl)',-4.5,.83,-3.5);loot(I,'painting',id==='mayor'?'Portrait of the Mayor':'Painting of a boat',-1.2,1.5,0);loot(I,'toaster','Toaster',5.5,.96,4.6);
 if(id==='mayor')loot(I,'goldbar','The Key to the City (it’s a gold bar)',6,.7,-3.4);
 mergeStatic(I.bg);const h=makeHuman(look);h.g.visible=false;I.home={h,pos:V(),rot:0,spd:0,name:owner,h2:1.9,sayCD:0,bubbleT:0,state:'away'};}
/* ---------- real estate ----------
   Candice Sterling (Sterling Realty) has a booth in the park. Pick a listing, she meets you there for a showing,
   you make an offer inside, and if it's accepted you close at City Hall the next day (9 AM to 5 PM) and get the keys.
   Furniture from the NESTIA catalog needs a home to go in; it moves in with you. */
const HOME={own:null};
const FO={x:NEST.x,z:NEST.z};// where the furniture layout is centred (the nest until you own a home)
const LISTINGS=[
 {id:'fixer',name:'14 Edge Road',kind:'Foreclosed fixer-upper',price:180,floor:0,cx:-142,cz:12.5,face:1,w:14,d:11,wall:0x8a8070,fl:0x5e5040,minK:.6,
  blurb:'Bank-owned. Sold as-is. “As-is” is doing a lot of work here. Roof leaks only when it rains, or is cloudy, or is about to be.'},
 {id:'cottage',name:'96 Maple Court',kind:'Starter cottage',price:450,floor:0,cx:-96,cz:-39.5,face:1,w:15,d:12,wall:0xe9dcc4,fl:0x9a7a5a,minK:.88,
  blurb:'Two rooms, one bath, a window box. The previous owner was a retired crossing guard. She left her whistle.'},
 {id:'colonial',name:'62 Elm Street',kind:'Two-storey colonial',price:950,floor:0,cx:-62,cz:-39.5,face:1,w:19,d:14,wall:0xdfe8e1,fl:0x8a6a4a,minK:.9,
  blurb:'Four rooms, a real kitchen, crown moulding. The HOA president lives three doors down. He will be thrilled.'},
 {id:'loft',name:'Westhaven Apartments, unit 4C',kind:'Downtown loft',price:1600,floor:4,door:{x:82.4,z:-93.4},out:{x:82.4,z:-91.8,h:0},w:18,d:12,wall:0x9a5a44,fl:0x6a5040,minK:.92,
  blurb:'Exposed brick, exposed ducts, exposed to the neighbours through very large windows. Fourth floor. The elevator works on weekdays.'},
 {id:'penthouse',name:'Westhaven Tower, penthouse',kind:'High-rise penthouse',price:3500,floor:22,door:{x:58.4,z:-89.4},out:{x:58.4,z:-87.8,h:0},w:24,d:16,wall:0xf2f0ea,fl:0xd8d2c6,minK:.95,
  blurb:'Top floor. Floor-to-ceiling glass on three sides. A hot tub. A view of the whole town, including your old pond, which you can now look down on.'}];
function reState(id){SAVE.re=SAVE.re||{};return SAVE.re[id]||(SAVE.re[id]={st:'sale'});}
// a few things the plain interior builder doesn't have
function decoBox(I,w,h,d,hex,x,y,z,ry,o){const m=box(w,h,d,M(hex,o||{}),I.X(x),y,I.Z(z),I.bg);if(ry)m.rotation.y=ry;return m;}
function skylineTex(night){return ctex(512,256,(g,w,h)=>{const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#7fb6e8');sky.addColorStop(1,'#d8ecf5');g.fillStyle=sky;g.fillRect(0,0,w,h);
 for(let i=0;i<34;i++){const bw=10+Math.random()*30,bh=30+Math.random()*120,x=Math.random()*w;g.fillStyle=['#8a96a3','#9fa8b2','#7d8792','#b0a89a'][i%4];g.fillRect(x,h-bh,bw,bh);g.fillStyle='rgba(255,255,230,.55)';for(let y=h-bh+6;y<h-6;y+=9)for(let xx=x+3;xx<x+bw-3;xx+=7)if(Math.random()<.5)g.fillRect(xx,y,3,4);}
 g.fillStyle='#5f8a4a';g.fillRect(0,h-18,w,18);g.fillStyle='#3e7d8a';g.beginPath();g.ellipse(w*.62,h-10,40,7,0,0,7);g.fill();},false);}
function homeWindow(I,x,y,z,w,h,ry){const t=skylineTex();const m=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}),I.X(x),y,I.Z(z),I.bg,false);m.rotation.y=ry||0;
 const fm=M(0x2b2f33,{metalness:.5,roughness:.4});const fr=box(w+.12,.08,.12,fm,I.X(x),y-h/2,I.Z(z),I.bg);fr.rotation.y=ry||0;const fr2=box(w+.12,.08,.12,fm,I.X(x),y+h/2,I.Z(z),I.bg);fr2.rotation.y=ry||0;return m;}
function homeFurn(I,L){const X=I.X,Z=I.Z,bg=I.bg,w=L.w,d=L.d;
 const rug=(x,z,rw,rd,hex)=>{const m=mesh(new THREE.PlaneGeometry(rw,rd),M(hex,{roughness:1}),X(x),.06,Z(z),bg,false);m.rotation.x=-Math.PI/2;};
 const toilet=(x,z,r)=>{const g=new THREE.Group();g.position.set(X(x),0,Z(z));g.rotation.y=r||0;bg.add(g);box(.42,.4,.55,M(0xf4f4f4,{roughness:.2}),0,.2,0,g);box(.44,.5,.18,M(0xf4f4f4,{roughness:.2}),0,.55,-.26,g);addCol(X(x)-.3,X(x)+.3,Z(z)-.35,Z(z)+.35,.5);};
 const tub=(x,z)=>{box(1.7,.55,.8,M(0xf4f4f4,{roughness:.15}),X(x),.28,Z(z),bg);box(1.5,.05,.6,M(0x9fd3e6,{roughness:.05}),X(x),.5,Z(z),bg);addCol(X(x)-.85,X(x)+.85,Z(z)-.4,Z(z)+.4,.55);};
 const plant=(x,z)=>{cyl(.18,.14,.35,M(0xb5651d),X(x),.18,Z(z),bg,10);sph(.35,M(0x3f7a3a,{roughness:.9}),X(x),.7,Z(z),bg,8,6);};
 const lamp=(x,z)=>{cyl(.03,.03,1.5,M(0x333333),X(x),.75,Z(z),bg,6);cone(.22,.25,M(0xf6e6c0,{emi:0xffe0a0,emissiveIntensity:.6}),X(x),1.55,Z(z),bg,10);};
 // kitchen and bath along the back, bedroom on the right, living room (where your catalog furniture goes) on the left
 if(L.id==='fixer'){
  rug(-3,1,3,2,0x5a4a3a);furn(I,'bed',4.4,-3.6);furn(I,'armchair',-5.6,-3.6);furn(I,'counter',-1.6,-4.9);toilet(5.8,3.8,Math.PI);
  for(const [x,z,s] of [[-2,2.5,1.6],[3,0,1.1],[-5,-1,.9]]){const m=mesh(new THREE.CircleGeometry(s,10),M(0x3a3226,{roughness:1}),X(x),.065,Z(z),bg,false);m.rotation.x=-Math.PI/2;}
  for(const [x,z] of [[-6.9,0],[6.9,-1]]){for(let k=0;k<3;k++){const b=box(.06,.18,1.6,M(0x8a6a4a),X(x),1.3+k*.3,Z(z),bg);b.rotation.x=rand(-.2,.2);}}
  cyl(.16,.13,.3,M(0x8a8f94,{metalness:.6}),X(1.2),.15,Z(-1.4),bg,10);for(let i=0;i<4;i++)decoBox(I,.5,.4,.5,0xb8945a,-4+i*.6,.2+(i%2)*.4,4.3,rand(-.3,.3));
  I.bed={x:4.4,z:-3.6};return;}
 if(L.id==='cottage'){
  rug(-3.5,.5,3.6,2.6,0x8a4a3a);furn(I,'bed',4.6,-3.8);furn(I,'dresser',2.6,-5.6);furn(I,'counter',-2,-5.4);furn(I,'fridge',-6.8,-5.2);furn(I,'armchair',-6,2.4,Math.PI/2);toilet(6.7,4.5,-Math.PI/2);tub(5.2,5.3);plant(-6.8,4.8);lamp(2,1.5);
  I.bed={x:4.6,z:-3.8};return;}
 if(L.id==='colonial'){
  rug(-4,.4,4.4,3.2,0x2f4a6a);furn(I,'bed',6.4,-4.8);furn(I,'dresser',3.6,-6.6);furn(I,'counter',-3,-6.4);furn(I,'counter',-6.2,-6.4);furn(I,'fridge',-8.6,-4.6,Math.PI/2);furn(I,'sofa',-4.2,3.6,Math.PI);furn(I,'shelf',-9,1.4,Math.PI/2);
  toilet(8.6,5.8,-Math.PI/2);tub(6.6,6.4);plant(-8.6,6.2);plant(1.6,6.2);lamp(-1.2,2.4);furn(I,'bed',6.4,.6);I.bed={x:6.4,z:-4.8};return;}
 if(L.id==='loft'){
  homeWindow(I,0,1.9,-d/2+.02,12,2.4,0);rug(-4,.6,4.5,3,0x3a3a3a);furn(I,'bed',6.6,-3.2);furn(I,'counter',2.4,-5.4);furn(I,'counter',5.6,-5.4);furn(I,'fridge',8.4,-3.6,-Math.PI/2);furn(I,'sofa',-4.2,3.6,Math.PI);
  furn(I,'shelf',-8.6,-2,Math.PI/2);plant(-8.4,5.2);plant(8.4,5);lamp(-1,2.6);for(let i=0;i<3;i++)cyl(.15,.15,.12,M(0x8a8f94,{metalness:.7}),I.X(-6+i*6),3.05,I.Z(0),bg,10);
  toilet(8.4,1.6,-Math.PI/2);I.bed={x:6.6,z:-3.2};return;}
 if(L.id==='penthouse'){
  homeWindow(I,0,1.7,-d/2+.02,22,2.8,0);homeWindow(I,-w/2+.02,1.7,0,14,2.8,Math.PI/2);homeWindow(I,w/2-.02,1.7,0,14,2.8,-Math.PI/2);
  rug(-4,.4,6,4,0xd8d2c6);furn(I,'bed',8.4,-5);furn(I,'dresser',5.4,-7.4);furn(I,'counter',-2,-7.2);furn(I,'counter',-5.2,-7.2);furn(I,'fridge',-10.6,-6.8,Math.PI/2);furn(I,'sofa',-4,4.4,Math.PI);furn(I,'sofa',-9.6,1,Math.PI/2);
  // hot tub
  {const x=8,z=3.4;cyl(1.5,1.5,.7,M(0xe8e3d8,{roughness:.4}),X(x),.35,Z(z),bg,20);const wtr=cyl(1.32,1.32,.05,new THREE.MeshStandardMaterial({color:col(0x5fc8e8),roughness:.05,emissive:col(0x1a5a7a),emissiveIntensity:.5}),X(x),.66,Z(z),bg,20);addCol(X(x)-1.4,X(x)+1.4,Z(z)-1.4,Z(z)+1.4,.7);}
  {box(3,1.05,.7,M(0x2a2a2e,{roughness:.3,metalness:.3}),X(1.5),.53,Z(-3),bg);for(let i=0;i<5;i++)cyl(.04,.04,.28,M(pick([0x2f7a3a,0x8a2a22,0xd4a62a]),{roughness:.1}),X(.6+i*.45),1.2,Z(-3),bg,8);addCol(X(0),X(3),Z(-3.35),Z(-2.65),1.05);}
  plant(-11,7);plant(11,7);plant(-11,-7.4);lamp(-1,3);toilet(11,-1.6,-Math.PI/2);I.bed={x:8.4,z:-5};return;}}
const REI={};
for(const L of LISTINGS){const door=L.door||{x:L.cx+L.face*1,z:L.cz+L.face*4.05};const out=L.out||{x:L.cx+L.face*1,z:L.cz+L.face*5.6,h:L.face>0?0:Math.PI};
 const I=interior('home_'+L.id,{name:L.name,kind:'home',door,out,listing:L,face:L.face||1});REI[L.id]=I;
 const parts=L.id==='fixer'?[[2,2.3,-5.5,1.2]]:L.id==='cottage'?[[2.4,2.7,-6,0],[4,7.5,2.6,2.9]]:L.id==='colonial'?[[2.8,3.1,-7,-.6],[2.8,3.1,1.6,7],[4.6,9.5,3.4,3.7],[-9.5,-5.6,-3,-2.7]]:L.id==='loft'?[[7.2,9,.3,.6]]:L.id==='penthouse'?[[10,12,-.6,-.3],[4.5,4.8,-8,-3.6]]:[];
 buildRoom(I,L.w,L.d,L.wall,L.fl,parts);homeFurn(I,L);
 // the living room is where catalog furniture lands: its layout spans x −8.3…0, z −3.6…4.3 around FO
 I.fo={x:I.X(L.id==='penthouse'?0:L.id==='colonial'?1.2:L.id==='loft'?.8:.9),z:I.Z(L.id==='penthouse'?.8:.2)};
 mergeStatic(I.bg);
 // the sign on the lawn
 const sx=door.x+(L.face?L.face*-3.2:-3),sz=door.z+(L.face?L.face*2.6:1.6);const sg=new THREE.Group();sg.position.set(sx,0,sz);scene.add(sg);cyl(.05,.05,1.4,M(0xf4f4f4),0,.7,0,sg,6);box(.9,.05,.05,M(0xf4f4f4),.4,1.35,0,sg);
 I.signM=new THREE.MeshStandardMaterial({roughness:.6});const sp=mesh(new THREE.PlaneGeometry(.8,.55),I.signM,.45,1.0,.03,sg,false);const sp2=mesh(new THREE.PlaneGeometry(.8,.55),I.signM,.45,1.0,-.03,sg,false);sp2.rotation.y=Math.PI;if((L.face||1)<0)sg.rotation.y=Math.PI;I.sign=sg;}
const RESIGN={};function reSignTex(k){if(RESIGN[k])return RESIGN[k];return RESIGN[k]=ctex(256,176,(g,w,h)=>{const bgc=k==='sold'?'#c0392b':k==='home'?'#2f6b49':k==='fore'?'#2b2b2b':'#f4f1ea';g.fillStyle=bgc;g.fillRect(0,0,w,h);g.fillStyle=k==='sale'?'#c0392b':'#fff';g.textAlign='center';
 g.font='900 44px Arial';g.fillText(k==='sold'?'SOLD':k==='home'?'HOME':k==='fore'?'FORECLOSED':'FOR SALE',w/2,k==='fore'?78:80);g.font='700 22px Arial';g.fillStyle=k==='sale'?'#1d2b44':'#fff';g.fillText(k==='home'?'(of a goose)':'STERLING REALTY',w/2,124);g.font='600 16px Arial';if(k!=='home')g.fillText('Sterling Realty, downtown',w/2,152);},false);}
function reSigns(){for(const L of LISTINGS){const I=REI[L.id],st=reState(L.id).st;const k=st==='own'?'home':st==='sold'||st==='pending'?'sold':L.id==='fixer'?'fore':'sale';if(I.signK!==k){I.signK=k;I.signM.map=reSignTex(k);I.signM.needsUpdate=true;}I.sign.visible=!(L.floor>0&&st!=='sale');}}
// Sterling Realty: an office downtown, between the Tower and the road. Candice works at the front desk.
const RE={x:49.8,z:-74.4,showing:null,offer:null};
{const og=new THREE.Group();scene.add(og);bldg(og,41,52,-86,-75,5.5,0xe8e2d4,{sign:'STERLING REALTY',signBg:'#1d2b44',signFg:'#f2c230',awning:0x1d2b44,label:'REALTY'});
 // a little "homes for sale" board out front
 const t=signTex('HOMES FOR SALE · WALK IN','#f2c230','#1d2b44',1024,170,'900 82px Arial');const g=new THREE.Group();g.position.set(44.5,0,-73.6);og.add(g);for(const sx of [-.55,.55])box(.06,1,.06,M(0x333333),sx,.5,0,g);mesh(new THREE.PlaneGeometry(1.4,.24),new THREE.MeshStandardMaterial({map:t}),0,.85,.04,g,false);}
const REOFFICE=interior('realty',{name:'Sterling Realty',kind:'shop',door:{x:49.8,z:-74.4},out:{x:49.8,z:-72.8,h:0}});
{const I=REOFFICE;buildRoom(I,12,9,0xefe9dc,0x8a7a6a);furn(I,'counter',0,-1.6);furn(I,'shelf',-5.4,-3.6);furn(I,'armchair',-3.6,2,Math.PI/2);furn(I,'armchair',3.6,2,-Math.PI/2);
 // the listings on the back wall, each with its price
 LISTINGS.forEach((L,i)=>{const t=ctex(256,200,(g,w,h)=>{g.fillStyle='#f4f1ea';g.fillRect(0,0,w,h);g.fillStyle=['#8a7a6a','#d8c9a8','#c7d6cc','#9a5a44','#a9b4bf'][i];g.fillRect(14,14,w-28,110);g.fillStyle='#1d2b44';g.font='800 20px Arial';g.textAlign='center';g.fillText(L.kind.toUpperCase(),w/2,150);g.font='700 30px Arial';g.fillStyle='#c0392b';g.fillText(money(L.price),w/2,186);
   g.fillStyle='#4a3a2a';if(L.floor){g.fillRect(w/2-28,30,56,90);g.fillStyle='#cfe6f0';for(let y=38;y<110;y+=14)for(let x=w/2-22;x<w/2+22;x+=14)g.fillRect(x,y,8,8);}else{g.beginPath();g.moveTo(w/2-50,70);g.lineTo(w/2,36);g.lineTo(w/2+50,70);g.fill();g.fillRect(w/2-40,70,80,46);}},false);
  const m=mesh(new THREE.PlaneGeometry(1.4,1.1),new THREE.MeshStandardMaterial({map:t,roughness:.7}),I.X(-4.2+i*2.1),1.8,I.Z(-4.33),I.bg,false);});
 cyl(.22,.18,.4,M(0xb5651d),I.X(5.3),.2,I.Z(-3.8),I.bg,10);sph(.45,M(0x3f7a3a,{roughness:.9}),I.X(5.3),.85,I.Z(-3.8),I.bg,8,6);
 cyl(.18,.18,.9,M(0xf4f4f4),I.X(-5.3),.45,I.Z(1.5),I.bg,10);cyl(.16,.16,.4,new THREE.MeshStandardMaterial({color:col(0x9fd3e6),transparent:true,opacity:.6}),I.X(-5.3),1.1,I.Z(1.5),I.bg,10);
 mergeStatic(I.bg);}
// City Hall: you can walk in now. The clerk does jury duty, taxes and house closings.
const CHI=interior('cityhall',{name:'Westhaven City Hall',kind:'shop',door:{x:132,z:-55.4},out:{x:132,z:-53.8,h:0}});
{const I=CHI;buildRoom(I,16,11,0xe8e2d4,0x9a8a7a);furn(I,'counter',-3,-2.6);furn(I,'counter',3.6,-2.6);furn(I,'shelf',-7.3,-4.6,Math.PI/2);furn(I,'shelf',7.3,-4.6,-Math.PI/2);
 for(const x of [-5,-2,2,5])furn(I,'sofa',x,2.8,Math.PI);
 const sign=(txt,x,z,w)=>{const t=signTex(txt,'#1d2b44','#f4efe4',1024,140,'800 64px Georgia');mesh(new THREE.PlaneGeometry(w,w*140/1024),new THREE.MeshStandardMaterial({map:t}),I.X(x),2.5,I.Z(z),I.bg,false);};
 sign('CLERK · JURY DUTY · TAXES',-3,-5.47,3.4);sign('TITLES & DEEDS',3.6,-5.47,2.6);
 {const t=ctex(128,160,(g,w,h)=>{g.fillStyle='#d8c9a8';g.fillRect(0,0,w,h);g.fillStyle='#e9b892';g.beginPath();g.arc(64,64,30,0,7);g.fill();g.fillStyle='#1d2b4a';g.fillRect(28,96,72,64);g.fillStyle='#c0392b';g.fillRect(60,100,8,40);g.fillStyle='#c8c8c8';g.fillRect(36,30,56,14);g.fillStyle='#222';g.font='bold 12px Georgia';g.textAlign='center';g.fillText('MAYOR PEMBROOKE',64,154);},false);
  box(1.1,1.4,.06,M(0x8a6a3a),I.X(0),2,I.Z(-5.45),I.bg);mesh(new THREE.PlaneGeometry(.95,1.2),new THREE.MeshStandardMaterial({map:t}),I.X(0),2,I.Z(-5.41),I.bg,false);}
 for(const x of [-7.4,7.4]){cyl(.03,.03,2.4,M(0xc9a03a,{metalness:.7}),I.X(x),1.2,I.Z(4.6),I.bg,6);const f=mesh(new THREE.PlaneGeometry(.9,.6),new THREE.MeshStandardMaterial({color:col(0x2c5fa8),side:THREE.DoubleSide}),I.X(x+(x<0?.45:-.45)),2.1,I.Z(4.6),I.bg,false);}
 mergeStatic(I.bg);}
const CLERK={h:makeHuman({skin:0xb57d55,shirt:0xf4f4f4,vest:0x5a4a3a,pants:0x2b2b2b,hair:0x2a1d14,glasses:0x222222,shoes:0x111111}),pos:V(CHI.X(-3),0,CHI.Z(-3.5)),rot:0,name:'Clerk Ramirez',h2:1.9,sayCD:0,bubbleT:0};
const DEEDS={h:makeHuman({skin:0xf2d0b5,shirt:0x8e44ad,pants:0x2b2b2b,hair:0xd8d8d8,hairStyle:'bob',glasses:0x9b59b6,shoes:0x111111}),pos:V(CHI.X(3.6),0,CHI.Z(-3.5)),rot:0,name:'Deeds Office',h2:1.9,sayCD:0,bubbleT:0};
for(const k of [CLERK,DEEDS]){k.h.g.position.copy(k.pos);}
const CANDICE={h:makeHuman({skin:0xf2d0b5,shirt:0xf4f4f4,jacket:0xc0392b,pants:0x2b2b2b,hair:0xe3c77a,hairStyle:'bob',shoes:0x111111}),pos:V(0,0,0),rot:0,name:'Candice Sterling',h2:1.9,sayCD:0,bubbleT:0,vkey:'grunt_f',vidx:1,voice:220};
CANDICE.h.g.position.copy(CANDICE.pos);
function candiceAt(x,z,rot){CANDICE.pos.set(x,0,z);CANDICE.rot=rot||0;CANDICE.h.g.position.copy(CANDICE.pos);CANDICE.h.g.rotation.y=CANDICE.rot;}
function candiceHome(){candiceAt(REOFFICE.X(0),REOFFICE.Z(-2.4),0);}candiceHome();
function money(n){return '$'+n.toLocaleString('en-US');}
function reTalk(){const opts=[];const own=HOME.own?LISTINGS.find(l=>l.id===HOME.own):null;
 for(const L of LISTINGS){const st=reState(L.id).st;if(st==='own'||st==='sold')continue;opts.push([`${L.kind} · ${L.name} · ${money(L.price)}${st==='pending'?' (under contract: yours)':''}`,()=>setTimeout(()=>reListing(L),60)]);}
 if(own)opts.push([`Sell ${own.name} (she’ll buy it back for ${money(Math.round(own.price*.8))})`,()=>setTimeout(()=>reSell(own),60)]);
 showDlg('Candice Sterling · Sterling Realty',own?`Mr. Goose! How’s ${own.name}? Thinking of trading up?`:'Candice Sterling, Sterling Realty. I sell homes. I have never sold one to a goose. I am very excited about it. Here’s what’s on the market.',opts);}
function reListing(L){const st=reState(L.id);const has=SAVE.cash;
 const opts=[];if(st.st==='pending')opts.push(['When’s closing?',()=>setTimeout(()=>showDlg('Candice Sterling',`Closing is at City Hall, day ${st.day}, between 9 AM and 5 PM. Bring ${money(st.offer-st.dep)}. In cash. It’s in your side quests.`,[]),60)]);
 else{opts.push([RE.showing===L.id?'Meet her there (set waypoint)':'Schedule a showing (she meets you there)',()=>{RE.showing=L.id;const I=REI[L.id];const fx=I.door.x+(I.face||1)*1.6*0+1.2,fz=I.door.z+(I.face||1)*1.3;candiceAt(fx,fz,(I.face||1)>0?Math.PI:0);wpSet(I.door.x,I.door.z,'Showing: '+L.name);toast(`<em>Showing booked.</em>Candice will meet you at ${esc(L.name)}. Walk up to the door.`);sayText(CANDICE,'See you there!',true);}]);}
 showDlg(`${L.kind} · ${L.name}`,`${L.blurb} Asking ${money(L.price)}.${L.floor?` Floor ${L.floor}.`:''} You have ${money(has)}.`,opts);}
function reOfferDlg(L){const st=reState(L.id);if(st.st==='pending')return showDlg('Candice Sterling','We’re under contract! See you at closing. Bring the money. And maybe shoes.',[]);
 if(HOME.own)return showDlg('Candice Sterling','You already own a home. Sell it first. I can buy it back: talk to me at the booth.',[]);
 const pcts=[[1,'Full asking'],[.92,'92% of asking'],[.8,'80% of asking'],[.6,'60% (a lowball)']];
 showDlg('Candice Sterling · make an offer',`Asking is ${money(L.price)}. You put 10% down today as earnest money, and pay the rest at closing. If you can’t pay at closing, you lose the deposit. Those are the rules. I don’t make them. I just enjoy them.`,
  pcts.map(([k,lab])=>{const amt=Math.round(L.price*k);return [`${lab}: ${money(amt)} (deposit ${money(Math.round(amt*.1))})`,()=>setTimeout(()=>reOffer(L,amt),60)];}));}
function reOffer(L,amt){const dep=Math.round(amt*.1);if(SAVE.cash<dep)return showDlg('Candice Sterling',`The deposit is ${money(dep)}. You have ${money(SAVE.cash)}. Let’s circle back when you’ve, um, robbed something. I didn’t say that.`,[]);
 const k=amt/L.price;const yes=k>=L.minK||(k>=L.minK-.12&&Math.random()<.5);
 if(!yes){const counter=Math.round(L.price*Math.min(1,L.minK+.03));return showDlg('Candice Sterling',`The seller${L.id==='fixer'?' (it’s a bank)':''} says no to ${money(amt)}. They’d take ${money(counter)}.`,[[`Accept ${money(counter)}`,()=>setTimeout(()=>reOffer(L,counter),60)],['Walk away',()=>{}]]);}
 SAVE.cash-=dep;const st=reState(L.id);st.st='pending';st.offer=amt;st.dep=dep;st.day=G.day+1;persist();reSigns();
 sTone(null,700,1100,.2,'triangle',.1);showDlg('Candice Sterling',`ACCEPTED! ${money(amt)} for ${L.name}. Deposit ${money(dep)} received. Closing is tomorrow (day ${st.day}) at City Hall, 9 AM to 5 PM. Bring ${money(amt-dep)}. It’s in your side quests.`,[]);
 post('Sterling Realty',`Under contract: ${L.name}. The buyer is a goose. We have confirmed this is legal.`);}
function reClosingDue(){for(const L of LISTINGS){const st=reState(L.id);if(st.st==='pending')return [L,st];}return null;}
function reClose(){const c=reClosingDue();if(!c)return false;const [L,st]=c;if(G.day<st.day||G.time<9||G.time>=17){showDlg('City Hall · title office',`Closing on ${L.name} is day ${st.day}, 9 AM to 5 PM. Come back then.`,[]);return true;}
 const due=st.offer-st.dep;showDlg('City Hall · closing',`Candice is here. So is Lionel Pemberton, Esq., who says he is “representing the pond.” 47 pages to sign. You have no thumbs. Balance due: ${money(due)}. You have ${money(SAVE.cash)}.`,
  [[`Sign everything and pay ${money(due)}`,()=>{if(SAVE.cash<due){st.st='sale';persist();reSigns();setTimeout(()=>showDlg('Candice Sterling',`You’re ${money(due-SAVE.cash)} short. The deal is off and the deposit is gone. I’m so sorry. (I’m not. It’s commission.)`,[]),60);return;}
    SAVE.cash-=due;reMoveIn(L);setTimeout(()=>showDlg('Candice Sterling',`Congratulations! ${L.name} is yours. Here are the keys. I’ll just put them on the floor. Your NESTIA furniture will be moved in.`,[]),60);}],
   ['Not today',()=>{}]]);return true;}
function reMoveIn(L){for(const l2 of LISTINGS){const s2=reState(l2.id);if(s2.st==='own')s2.st='sale';}reState(L.id).st='own';HOME.own=L.id;SAVE.home=L.id;persist();reSigns();furnRehome();
 post('Westhaven Neighbors (Admin)',`New neighbour alert: a goose has bought ${L.name}. It is moving in. With furniture. Somehow.`);toast(`<em>Home sweet home.</em>${esc(L.name)} is yours. Sleep in your bed (Z) for the best rest.`);}
function reSell(L){showDlg('Candice Sterling',`I’ll take ${L.name} off your hands for ${money(Math.round(L.price*.8))}. Your furniture goes back to the nest.`,[['Sell it',()=>{reState(L.id).st='sale';HOME.own=null;SAVE.home=null;addCash(Math.round(L.price*.8),'Sold '+L.name);persist();reSigns();furnRehome();}],['Keep it',()=>{}]]);}
// move every piece of catalog furniture to wherever home is now
function furnRehome(){const I=HOME.own?REI[HOME.own]:null;FO.x=I?I.fo.x:NEST.x;FO.z=I?I.fo.z:NEST.z;
 for(const id of Object.keys(FCOL)){for(const c of FCOL[id])c.h=-1;}for(const k of Object.keys(FURN)){const g=FURN[k];if(g&&g.isObject3D&&g.parent)g.parent.remove(g);else if(g&&g.g&&g.g.parent)g.g.parent.remove(g.g);delete FURN[k];}
 for(const k of Object.keys(FCOL)){delete FCOL[k];delete FCOL0[k];}SAVE.flay={};for(const id of SAVE.furn)buildFurn(id);persist();}
function reHomeInside(){return INSIDE&&INSIDE.kind==='home'&&HOME.own&&INSIDE===REI[HOME.own];}
function reInBed(){const I=INSIDE;return !!(reHomeInside()&&I.bed&&Math.hypot(goose.pos.x-I.X(I.bed.x),goose.pos.z-I.Z(I.bed.z))<2);}
function reCanEnter(I){const L=I.listing;if(HOME.own===L.id)return true;return RE.showing===L.id&&Math.hypot(CANDICE.pos.x-I.door.x,CANDICE.pos.z-I.door.z)<4;}
function reEnter(I){const L=I.listing;if(RE.showing===L.id){candiceAt(I.X(1.6),I.Z(L.d/2-2),Math.PI);if(L.floor)toast(`<em>Elevator.</em>${L.floor} floors. You pressed every button. Candice did not say anything. Candice’s face did.`);}}
function reExit(I){if(RE.showing===I.listing.id){RE.showing=null;candiceHome();wpClear&&wpClear(true);}}
function reUpdate(dt){reSigns();if(INSIDE===CHI)for(const k of [CLERK,DEEDS])animHuman(k.h,dt,'idle',0,G.t);CANDICE.sayCD-=dt;animHuman(CANDICE.h,dt,'idle',0,G.t);CANDICE.h.g.rotation.y=CANDICE.rot;
 if(INSIDE===REOFFICE&&!RE.showing&&dist(CANDICE.pos,goose.pos)<6&&CANDICE.sayCD<=0&&Math.random()<dt*.15){sayText(CANDICE,pick(['Every goose deserves a home.','Have you considered owning instead of trespassing?','Come in, come in. Mind the carpet. Actually, no, it’s fine.']));}}
function rePrompt(){if(INSIDE===CHI){if(dist(DEEDS.pos,goose.pos)<2.8)return '<span class="kbd">T</span> Titles & Deeds'+(reClosingDue()?' (your closing)':'');if(dist(CLERK.pos,goose.pos)<2.8)return '<span class="kbd">T</span> Clerk: jury duty, taxes';return null;}
 if(INSIDE&&INSIDE.kind==='home'){if(RE.showing===INSIDE.listing.id&&dist(CANDICE.pos,goose.pos)<3)return '<span class="kbd">T</span> Talk to Candice (make an offer)';if(reHomeInside()&&reInBed())return '<span class="kbd">Z</span> Sleep in your bed';return null;}
 if(dist(CANDICE.pos,goose.pos)<2.8)return '<span class="kbd">T</span> Talk to Candice (Sterling Realty)';
 for(const L of LISTINGS){const I=REI[L.id];if(Math.hypot(goose.pos.x-I.door.x,goose.pos.z-I.door.z)<2.4){const st=reState(L.id).st;return HOME.own===L.id?'Your front door':st==='sale'?`${esc(L.kind)}, for sale. Book a showing at Sterling Realty, downtown.`:'Sold.';}}
 const c=reClosingDue();if(c&&Math.hypot(goose.pos.x-CITYHALL.x,goose.pos.z-CITYHALL.z)<5)return '<span class="kbd">T</span> Closing on '+esc(c[0].name);return null;}
function reTalkAny(){if(INSIDE===CHI){if(dist(DEEDS.pos,goose.pos)<2.8){if(reClosingDue())return reClose();showDlg('Titles & Deeds','“Nothing on file for you. Buying a home? Sterling Realty is downtown, by the Tower. Closings happen here.”',[]);return true;}if(dist(CLERK.pos,goose.pos)<2.8){cityHallTalk();return true;}return false;}
 if(INSIDE&&INSIDE.kind==='home'){if(RE.showing===INSIDE.listing.id&&dist(CANDICE.pos,goose.pos)<3){reOfferDlg(INSIDE.listing);return true;}return false;}
 if(dist(CANDICE.pos,goose.pos)<2.8){reTalk();return true;}if(Math.hypot(goose.pos.x-CITYHALL.x,goose.pos.z-CITYHALL.z)<5&&reClosingDue())return reClose();return false;}
if(SAVE.home&&REI[SAVE.home]){HOME.own=SAVE.home;const I=REI[SAVE.home];FO.x=I.fo.x;FO.z=I.fo.z;}
// break-in marks (glass) on the real houses
const glassBroken=I=>{if(I.glass)return;const t=ctex(128,96,(g,w,h)=>{g.fillStyle='#111';g.fillRect(0,0,w,h);g.strokeStyle='#cfe6f0';g.lineWidth=3;for(let i=0;i<9;i++){g.beginPath();g.moveTo(w/2,h/2);g.lineTo(Math.random()*w,Math.random()*h);g.stroke();}},false);
 const m=mesh(new THREE.PlaneGeometry(1.5,1.25),new THREE.MeshBasicMaterial({map:t}),I.win.x,1.95,I.win.z+I.face*.06,scene,false);m.rotation.y=I.face>0?0:Math.PI;I.glass=m;};
for(const I of INTL)if(I.kind==='house'&&I.broken)glassBroken(I);
function nearDoorOf(){for(const I of INTL){const d=Math.hypot(goose.pos.x-I.door.x,goose.pos.z-I.door.z);if(d<1.5)return [I,'door'];if(I.win&&Math.hypot(goose.pos.x-I.win.x,goose.pos.z-I.win.z)<1.5)return [I,'win'];}return null;}
function shopOpen(){return G.time>=7&&G.time<21;}
function enterInterior(I,how){if(INSIDE||G.cut>0)return;G.cut=.7;const f=$('fade');f.style.opacity=1;setTimeout(()=>{enterInteriorNow(I,how);f.style.opacity=0;},300);}
function enterInteriorNow(I,how){INSIDE=I;G.inside=I.id;goose.pos.set(I.spawn.x,0,I.spawn.z);goose.h=Math.PI;goose.speed=0;goose.push.set(0,0,0);cam.yaw=0;if(DRV.car)exitCar();
 for(const n of NPCS)if(['chase','film','escort','follow'].includes(n.state))toRoute(n);
 const hm=I.home;if(hm){const night=G.time<6.5||G.time>22;const home=night||(Math.random()<.35&&SAVE.tipEmpty!==G.day);hm.state=home?(night?'sleep':'sit'):'away';hm.h.g.visible=home;if(home){if(night){hm.pos.set(I.X(5.5),.55,I.Z(-3.4));hm.rot=0;}else{hm.pos.set(I.X(-7),0,I.Z(0));hm.rot=Math.PI/2;}}
  if(how==='win'){chaos(18,`Broke into ${I.name}`,V(I.win.x,0,I.win.z));}if(hm.state==='sit'){hm.state='chase';sayText(hm,pick(['Excuse me?!','GET OUT OF MY HOUSE.','Is that a goose? In my house? Again?']),true);}}
 qev('enter',{id:I.id});if(I.kind==='gala'){galaEnter();return;}if(I.kind==='biz'){toast(`<em>${esc(I.name)}</em>${I.hello}`);return;}if(I.kind==='home'){reEnter(I);toast(`<em>${esc(I.name)}</em>${HOME.own===I.listing.id?'Home.':'Candice is waiting inside. Look around, then talk to her to make an offer.'}`);return;}toast(`<em>${esc(I.name)}</em>${I.kind==='shop'?(I===PAWN?'Talk to Vic to sell what you’re carrying.':I===BANK?'Teller on the left. Vault in the back.':I===CLUB?'Smoke, noise, and a ring. Vinnie the bookie is by the bar (T).':I===CHI?'Clerk on the left (jury duty, taxes). Titles & Deeds on the right (house closings).':I===REOFFICE?(RE.showing?'Candice is out at a showing.':'Candice is at the front desk. Talk to her (T).'):'Talk to Paulette to browse.'):hm&&hm.state==='sleep'?'Someone’s asleep. Don’t honk.':'Nobody’s home. Probably.'}`);}
function exitInterior(){const I=INSIDE;if(!I||G.cut>0)return;if(I.kind==='home')reExit(I);G.cut=.6;const f=$('fade');f.style.opacity=1;setTimeout(()=>{INSIDE=null;G.inside=null;goose.pos.set(I.out.x,0,I.out.z);goose.h=I.out.h;goose.speed=0;cam.yaw=0;if(I.home){I.home.h.g.visible=false;I.home.state='away';}f.style.opacity=0;},300);}
// shopkeepers
const VIC={h:makeHuman({skin:0xe0b18f,shirt:0x3a3a3a,pants:0x2b2b2b,hair:0x2a1d14,hairStyle:'bald',mustache:0x2a1d14,glasses:0x111111}),pos:V(PAWN.X(0),0,PAWN.Z(-2.6)),rot:0,name:'Vic',h2:1.9,sayCD:0,bubbleT:0};
const PAULETTE={h:makeHuman({skin:0xf2d0b5,shirt:0xe84393,pants:0x2b2b2b,hair:0x1a1410,bun:true,glasses:0x9b59b6}),pos:V(THREADS.X(2.5),0,THREADS.Z(3.7)),rot:Math.PI,name:'Paulette',h2:1.9,sayCD:0,bubbleT:0};
for(const k of [VIC,PAULETTE]){k.h.g.position.copy(k.pos);k.h.g.rotation.y=k.rot;}
const GERALD=(()=>{const m=critter({c:0x2c8fd8,headC:0xf2c230,bill:0x222222,bird:true,hook:true,s:.85});scene.add(m.g);const p=V(PAWN.X(-4.6),1.15,PAWN.Z(1.2));m.g.position.copy(p);m.g.rotation.y=Math.PI*.8;return {mesh:m,pos:p,rot:Math.PI*.8,name:'Gerald',h2:.8,sayCD:0,bubbleT:0,giver:true,id:'gerald'};})();
function interiorUpdate(dt){const I=INSIDE;if(!I)return;if(Math.hypot(goose.pos.x-I.exit.x,goose.pos.z-I.exit.z)<1.3){exitInterior();return;}
 for(const k of [VIC,PAULETTE])animHuman(k.h,dt,'idle',0,G.t);
 GERALD.mesh.head.rotation.y=Math.sin(G.t*.9)*.6;if(I===PAWN&&GERALD.sayCD<=0&&Math.random()<dt*.08){sayText(GERALD,pick(['Vic undercharges. Tell no one.','I have work, if you want it.','Polly’s my cousin. We don’t talk.']));}GERALD.sayCD-=dt;
 const hm=I.home;if(hm&&hm.state!=='away'){hm.sayCD-=dt;
  if(hm.state==='sleep'){hm.h.g.position.copy(hm.pos);hm.h.g.rotation.set(-Math.PI/2,0,0);if(hm.sayCD<=0){sayText(hm,'Zzz…');hm.sayCD=3;}}
  else{hm.h.g.rotation.set(0,hm.rot,0);if(hm.state==='chase'){walk(hm,goose.pos.x,goose.pos.z,3.6,dt);if(dist(hm.pos,goose.pos)<1.1){thrownOut(I,hm);return;}if(hm.sayCD<=0){sayText(hm,pick(['OUT!','SHOO!','I am calling the police! And your lawyer!','Not the TV!']));hm.sayCD=2.5;}}
   hm.pos.y=0;hm.h.g.position.copy(hm.pos);animHuman(hm.h,dt,hm.spd>.2?'walk':'idle',hm.spd,G.t);}}}
function wakeHome(why){const I=INSIDE;if(!I||!I.home||I.home.state!=='sleep')return;const hm=I.home;hm.state='chase';hm.pos.set(I.X(4),0,I.Z(-1.6));hm.h.g.rotation.set(0,0,0);sayText(hm,pick(['WHAT WAS THAT?','Who’s there?! …A GOOSE?','Honey, there’s a goose. HONEY.']),true);}
function thrownOut(I,hm){if(goose.holding)dropHeld(true);sayText(hm,'And STAY out!',true);chaos(10,`Got thrown out of ${I.name}`,V(I.door.x,0,I.door.z));exitInterior();setTimeout(()=>{goose.push.set(0,0,I.face*7);goose.vy=3;goose.air=true;},700);}
/* ---------- wildlife: the crew, quest givers and the ambient animals ---------- */
Object.assign(SPEC,{pigeon:{c:0x8a8e96,headC:0x6a7a8a,bill:0x333333,bird:true,s:.7},cat:{c:0xe0a050,belly:0xf4e0c0,ear:.12,tail:'thin',tailC:0xe0a050,snout:.06,s:.8},frog:{c:0x5aa040,belly:0xc8e080,snout:.04,ear:.02,wide:1.3,s:.65},crow:{c:0x1a1a1e,headC:0x1a1a1e,bill:0x2a2a2a,bird:true,s:.8},rat:{c:0x8a8078,belly:0xb8b0a8,ear:.1,earC:0xe8b0b0,tail:'thin',snout:.14,long:1.2,s:.6},
 deer:{c:0xb07a4a,belly:0xf0e0c8,ear:.14,tail:'stub',snout:.14,long:1.3,s:2},cow:{c:0xf6f4ee,mask:0x1a1a1a,floppy:true,dark:0x1a1a1a,snout:.08,snoutC:0xe8a0a0,wide:1.3,long:1.3,s:2.4},penguin:{c:0x1a1a1e,headC:0x1a1a1e,bill:0xf2b134,bird:true,s:1},bat:{c:0x3a2a3a,headC:0x3a2a3a,bill:0x2a1a2a,bird:true,s:.6},goat:{c:0xe8e4dc,ear:.12,snout:.12,tail:'stub',s:1.5}});
const WILD=[];
function wildActor(o){const m=critter(SPEC[o.sp]);scene.add(m.g);const a=Object.assign({mesh:m,pos:V(o.at[0],0,o.at[1]),home:V(o.at[0],0,o.at[1]),rot:rand(0,6),spd:0,sayCD:rand(0,5),bubbleT:0,h2:o.h2||.9,wp:null,wt:0,flee:0,r:o.r||3},o);m.g.position.copy(a.pos);WILD.push(a);return a;}
const CREW=[['gloria','Gloria','pigeon',[64,-82],'Downtown’s biggest gossip. Knows everyone’s business, including yours.'],['pistachio','Pistachio','squirrel',[-76,-80],'Has had eleven espressos. Today.'],['bev','Bev','beaver',[NEST.x+.6,NEST.z+3.6],'Contractor. Builds nests. Licensed in three ponds.'],['whiskers','Mr. Whiskers','cat',[42,100.5],'Cynical. Has seen things. Mostly the inside of a trailer.'],['bessie','Bessie','cow',[-82,75],'Philosophical. Stares into the middle distance professionally.']];
for(const [id,name,sp,at,bio] of CREW)wildActor({id,name,sp,at,bio,giver:true,crew:true,r:1.2,h2:sp==='cow'?2.3:1});
const GIVERS=[['ribbington','Lord Ribbington','frog',[-6,9.2]],['corvus','Corvus','crow',[137,26]],['gustavo','Gustavo','rat',[8,64]],['doreen','Doreen','deer',[-160,-96]],['henrietta','Henrietta','chicken',[-95,72]],['vincent','Vincent','fox',[122,-79]],['fernando','Fernando','skunk',[-112,-62]],['lenny','Cousin Lenny','raccoon',[66,-8]],['waddles','Admiral Waddles','penguin',[98,44]],['lazarus','Lazarus','possum',[-100,0]],['flapula','Count Flapula','bat',[-52,7.5]]];
for(const [id,name,sp,at] of GIVERS)wildActor({id,name,sp,at,giver:true,r:1.5,h2:sp==='deer'?2:1});
{const amb=[['pigeon',[[50,-30],[70,-29],[90,-29],[64,-80],[60,-78],[110,-58],[120,-58],[8,33],[14,34]]],['squirrel',[[-20,-14],[20,-15],[-30,18],[-100,-70],[-120,-50],[60,40],[-140,30]]],['rabbit',[[-90,-50],[-110,-25],[-70,25],[-130,-80],[-140,50],[100,90]]],['cat',[[-50,-33],[25,-33],[-62,30],[30,95],[110,-30]]],['goat',[[-120,90],[-90,105]]],['pigeon',[[100,-27],[130,-29],[44,-58]]]];
 for(const [sp,pts] of amb)for(const at of pts)wildActor({id:'amb',name:{pigeon:'Pigeon',squirrel:'Squirrel',rabbit:'Rabbit',cat:'Cat',goat:'Goat'}[sp],sp,at,r:sp==='pigeon'?5:7,amb:true,h2:.6});}
const WILDID={};for(const a of WILD)if(!a.amb)WILDID[a.id]=a;WILDID.gerald=GERALD;
function wildUpdate(dt){const cp=camera.position;for(const a of WILD){const dc=Math.hypot(a.pos.x-cp.x,a.pos.z-cp.z);const far=dc>85;const o=a.mesh.g;if(o._far!==far){o._far=far;o.traverse(q=>q.layers.set(far?1:0));}if(far&&a.flee<=0)continue;a.sayCD-=dt;
  const gd=dist(a.pos,goose.pos);let tx=a.home.x,tz=a.home.z,sp=0;
  if(a.flee>0){a.flee-=dt;const ang=Math.atan2(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z);tx=a.pos.x+Math.sin(ang)*4;tz=a.pos.z+Math.cos(ang)*4;sp=a.sp==='pigeon'?5:4;}
  else{a.wt-=dt;if(!a.wp||a.wt<=0){a.wt=rand(3,9);const r=Math.random()*a.r;const an=rand(0,6.28);a.wp={x:a.home.x+Math.cos(an)*r,z:a.home.z+Math.sin(an)*r};}tx=a.wp.x;tz=a.wp.z;sp=a.giver?.6:1.1;if(a.amb&&gd<2.2&&!DRV.car){a.flee=2;}}
  if(DRV.car&&dist(a.pos,DRV.car.pos)<5){a.flee=1.5;}
  const d=Math.hypot(tx-a.pos.x,tz-a.pos.z);if(d>.3&&sp>0){walk(a,tx,tz,sp,dt);}else a.spd=0;
  if(a.giver&&gd<4&&a.spd<.1)face(a,goose.pos.x,goose.pos.z,dt);
  if(Math.hypot(a.pos.x-a.home.x,a.pos.z-a.home.z)>18&&a.flee<=0){a.pos.x=lerp(a.pos.x,a.home.x,.02);a.pos.z=lerp(a.pos.z,a.home.z,.02);}
  const m=a.mesh;m.g.position.set(a.pos.x,Math.max(0,a.pos.y||0)+(a.sp==='pigeon'&&a.flee>0?1.2+Math.sin(G.t*20)*.1:0),a.pos.z);m.g.rotation.y=a.rot;const sw=Math.sin(G.t*a.spd*8)*.6*Math.min(1,a.spd);m.legs.forEach((l,i)=>l.rotation.x=(i%2?sw:-sw)*(m.legs.length===2?1:(i<2?1:-1)));
  if(a.giver&&a.sayCD<=0&&gd<5&&G.t>(a.hailT||0)&&Math.random()<dt*.5){a.hailT=G.t+180;const qs=questsFor(a.id);const avail=qs.find(q=>qState(q)==='avail');const ready=qs.find(q=>qState(q)==='ready');sayText(a,ready?'You did it! Come here, press T.':avail?pick(['Psst. I have a job for you.','Hey. You. Come here.','I need a favor.']):a.crew?pick(CREWCHAT[a.id]||['…']):GIVAMB[a.id]?pick(GIVAMB[a.id]).split('|')[0]:'…');a.sayCD=8;}}}
function wildScare(R){for(const a of WILD){if(a.giver)continue;if(dist(a.pos,goose.pos)<R)a.flee=3;}}
const CREWCHAT={gloria:['Did you hear about the Mayor’s toupee? I didn’t either. I’m starting it.','Coo. Coo. That’s gossip in pigeon.'],pistachio:['GOOSE! GOOSE! HI! HI GOOSE!','I buried a nut here. Or there. Or EVERYWHERE.'],bev:['Your nest is structurally… a choice.','I can upgrade that nest for you. Press T. Bring bread.'],whiskers:['Oh. It’s you.','I’ve been awake for nine minutes and I hate it.'],bessie:['Have you ever thought about grass? Like, really thought about it?','Moo. Which is to say: why.']};
/* ---------- side quests ---------- */
// type: bring{kinds,n} honk{who,n} tip{n} chaos{pts,rect} goto{x,z,r,drive,night,wear} drift{t} fire{kind} sell{n} enter{id} steal{n} dropAt{kinds,x,z,r} level{n}
const QUESTS=[
 // Gloria (pigeon, downtown)
 {id:'g1',g:'gloria',t:'Breaking News',a:'Coo. I need fresh gossip. Go honk at three people downtown and let me watch their faces.',d:'Their FACES. I’ll be dining out on this for weeks.',type:'honkdt',p:{n:3},r:25},
 {id:'g2',g:'gloria',t:'The Mayor’s Secret',a:'They say the Mayor keeps a secret in his house. Break in. Tell me everything. Bring me the portrait. For… research.',d:'He paints himself shirtless?! I KNEW it.',type:'bring',p:{kinds:['painting'],names:['Portrait of the Mayor'],n:1},r:80,req:'g1'},
 {id:'g3',g:'gloria',t:'Read All About It',a:'The paperboy keeps skipping my perch. Steal his mail bag. I want to read everyone’s mail. Ethically.',d:'Ooh. A coupon for gutter cleaning. Scandalous.',type:'bring',p:{kinds:['mailbag','paper'],n:1},r:35},
 // Pistachio (squirrel)
 {id:'p1',g:'pistachio',t:'Nut Emergency',a:'I LOST MY NUTS. Not those. Acorns. Actually I need you to knock over four trash cans. For nuts. Don’t ask.',d:'NUTS! NO NUTS! BUT FUN! THANK YOU!',type:'tip',p:{n:4},r:20},
 {id:'p2',g:'pistachio',t:'Speed Demon',a:'I wanna go FAST. Get on a motorcycle and ride it to the radio tower. I’ll ride on your head. Mentally.',d:'WHEEEEE (I wasn’t there)',type:'goto',p:{x:118,z:96,r:12,drive:'moto'},r:45,req:'p1'},
 {id:'p3',g:'pistachio',t:'Sideways',a:'I saw a car go SIDEWAYS once. Do that. Hold Space while you turn. Drift for three whole seconds.',d:'SIDEWAYS! You’re my HERO. My sideways hero.',type:'drift',p:{t:3},r:40},
 // Bev (beaver) - nest guy + quest
 {id:'b1',g:'bev',t:'Lumber Run',a:'I need materials. Chop down a tree with a chainsaw. Any tree. I’ll pretend I did it with my teeth.',d:'Beautiful timber. My teeth are very impressed with themselves.',type:'chop',p:{n:1},r:40},
 {id:'b2',g:'bev',t:'Permit Office',a:'City Hall denied my dam permit. Go cause some trouble on the City Hall steps. Twenty menace worth. Legally.',d:'Permit approved. They said “please make the goose stop.”',type:'chaos',p:{pts:20,rect:[96,144,-68,-50]},r:60,req:'b1'},
 // Mr. Whiskers (cat)
 {id:'w1',g:'whiskers',t:'The Red Dot',a:'Someone’s been shining a red dot in my eyes. I want revenge. Steal three garden gnomes and line them up by my trailer.',d:'…That’s a lot of gnomes. I feel nothing. Thank you.',type:'dropAt',p:{kinds:['gnome'],n:3,x:42,z:100.5,r:5},r:45},
 {id:'w2',g:'whiskers',t:'Nine Lives Insurance',a:'Go set something on fire. Not me. Something else. I need to feel alive.',d:'Smoke. Sirens. I feel 4% alive.',type:'fire',p:{},r:40,req:'w1'},
 // Bessie (cow)
 {id:'c1',g:'bessie',t:'The Grass Is Greener',a:'Is the grass greener somewhere else? Go stand on the City Hall lawn and report back. Take your time. Grass does.',d:'You say it was… green? Wow. Wow.',type:'goto',p:{x:120,z:-70,r:9},r:20},
 {id:'c2',g:'bessie',t:'Moo-ving Day',a:'I want to see the ocean. There is no ocean. Bring me a rubber duck instead. Close enough.',d:'The ocean is smaller than I imagined. And yellow.',type:'bring',p:{kinds:['rubberduck'],n:1},r:30,req:'c1'},
 // Lord Ribbington (frog, pond)
 {id:'r1',g:'ribbington',t:'Royal Decree',a:'By order of the pond, I require a crown. Or a trophy. Something shiny. Bring it to my lily pad.',d:'I am now the Bowling Champion of this pond. As foretold.',type:'bring',p:{kinds:['trophy','goldbar','crown'],n:1},r:55},
 {id:'r2',g:'ribbington',t:'Peasant Revolt',a:'The ducks have unionized. Honk at Duncan. Just to remind them who’s royalty.',d:'Excellent. Duncan has filed a grievance. It is being ignored.',type:'honkat',p:{who:['duck'],n:1},r:15},
 // Corvus (crow, junkyard)
 {id:'k1',g:'corvus',t:'Shiny Things',a:'Caw. I collect shiny objects. Bring me jewelry. You know where jewelry lives. Houses. With windows.',d:'Ooh. OOH. Caw. I will put this somewhere you will never find. (Behind the blue car.)',type:'bring',p:{kinds:['jewelry'],n:1},r:70},
 {id:'k2',g:'corvus',t:'Murder, Singular',a:'I am a murder of crows. Just one. I need my numbers to look bigger. Scare twenty pigeons into the sky.',d:'From a distance, I am now terrifying. Caw.',type:'scare',p:{n:20},r:35,req:'k1'},
 // Gustavo (rat, storage)
 {id:'s1',g:'gustavo',t:'Unit 14',a:'There is cheese in a storage unit. I can smell it. I cannot reach it. Steal a cheese from the market. Same thing.',d:'Bellissimo. Is not the storage cheese. Is better.',type:'bring',p:{kinds:['cheese'],n:1},r:30},
 {id:'s2',g:'gustavo',t:'The Big Cheese',a:'I want to be a big rat. Bring me a toaster. Big rats have toasters.',d:'I am now the biggest rat. I have a toaster. I will not use it.',type:'bring',p:{kinds:['toaster'],n:1},r:45,req:'s1'},
 // Doreen (deer)
 {id:'d1',g:'doreen',t:'Headlights',a:'Every night cars point their bright lights at me and I just… freeze. Drive past me with your lights on. Slowly. I want to get over it.',d:'I froze. But less. Progress.',type:'goto',p:{x:-160,z:-96,r:10,drive:true},r:30},
 {id:'d2',g:'doreen',t:'Forest Fire Safety',a:'Smokey is retired. Someone has to do it. Put out a fire. Or watch the fire department do it. Same badge.',d:'Only you can prevent forest fires. You did not. But you watched. Badge.',type:'fire',p:{},r:30,req:'d1'},
 // Henrietta (chicken)
 {id:'h1',g:'henrietta',t:'Why Did The Goose',a:'Cross the road. Both ends of the main street. Without getting hit. That is the joke. You ARE the joke.',d:'Why did the goose cross the road? To get 25 bread. Ha. Ha. Bawk.',type:'goto',p:{x:90,z:-118,r:8},r:25},
 {id:'h2',g:'henrietta',t:'Egg-cellent',a:'I want an egg-shaped thing. A melon. Bring me a melon and I will sit on it and see what happens.',d:'Nothing happened. Very disappointing melon.',type:'bring',p:{kinds:['melon'],n:1},r:30,req:'h1'},
 // Vincent (fox, motel)
 {id:'v1',g:'vincent',t:'The Job',a:'I’m a professional. I need a getaway driver. Steal two cars. No questions. Many questions, actually, but not now.',d:'Two cars. You have a future in this business. A short, loud future.',type:'steal',p:{n:2},r:60},
 {id:'v2',g:'vincent',t:'The Bigger Job',a:'Gold. Pawn shop. Their safe is “open.” Bring me a gold bar.',d:'We’re rich. I’m rich. You’re… involved.',type:'bring',p:{kinds:['goldbar'],n:1},r:120,req:'v1'},
 // Fernando (skunk, school)
 {id:'f1',g:'fernando',t:'Fragrance Line',a:'I am launching a cologne. Eau de Fernando. I need test subjects. Honk at the teacher and the kid.',d:'They did not even smell it. That is a good sign. Or a bad sign.',type:'honkat',p:{who:['ms_k','tim'],n:2},r:25},
 {id:'f2',g:'fernando',t:'Recess',a:'School is too quiet. Cause twenty menace at the playground.',d:'Ahh. The sweet smell of chaos. And me.',type:'chaos',p:{pts:20,rect:[-132,-60,-92,-58]},r:40,req:'f1'},
 // Cousin Lenny (raccoon, burger barn)
 {id:'l1',g:'lenny',t:'Drive-Thru',a:'I want a burger. I don’t have hands that can order. Bring me any food. Literally any food.',d:'Is this a hot dog? Is this a burger now? It is to me.',type:'bring',p:{kinds:['hotdog','pizza','burrito','sandwich','donuts','icecream','cake'],n:1},r:20},
 {id:'l2',g:'lenny',t:'Family Business',a:'Rocco says you’re good people. Knock over six trash cans. It’s a family tradition.',d:'You’re practically a raccoon. Rocco would be proud. Rocco IS proud. Rocco is behind you.',type:'tip',p:{n:6},r:35,req:'l1'},
 // Admiral Waddles (penguin)
 {id:'a1',g:'waddles',t:'Escape From Cold Storage',a:'I am an Admiral. I was in that warehouse for reasons. Bring me a fish. A goldfish is a fish.',d:'A small fish. For a small Admiral. Salute.',type:'bring',p:{kinds:['goldfish'],n:1},r:40},
 {id:'a2',g:'waddles',t:'Naval Exercise',a:'Swim the length of the pond. Admiral’s orders. I will supervise from land. I do not swim. It is complicated.',d:'Excellent form. I will be recommending you for a medal. I do not have medals.',type:'swim',p:{t:8},r:25,req:'a1'},
 // Lazarus (possum)
 {id:'z1',g:'lazarus',t:'Playing Dead',a:'I died this morning. Twice. Prove you understand: sit still on the road for five seconds. A car may come. That is the art.',d:'You lived. Amateur. I respect it.',type:'sitroad',p:{t:5},r:25},
 {id:'z2',g:'lazarus',t:'Resurrection',a:'Get arrested and come back. Nothing says “back from the dead” like a prison release.',d:'You returned. As foretold by me, just now.',type:'jailed',p:{},r:60,req:'z1'},
 // Count Flapula (bat, church)
 {id:'x1',g:'flapula',t:'Creature of the Night',a:'Bleh. Go out after dark and honk at three people. They will think it is me.',d:'They will speak of “the honking in the night” for generations. Or a day.',type:'honknight',p:{n:3},r:35},
 {id:'x2',g:'flapula',t:'Garlic Bread',a:'I am allergic to garlic. Steal every baguette from the market so no one can make garlic bread. Well. One baguette.',d:'One fewer garlic bread in the world. I can sleep. Upside down.',type:'bring',p:{kinds:['baguette'],n:1},r:30,req:'x1'},
 // Gerald (parrot in the pawn shop) - human jobs
 {id:'pg1',g:'gerald',t:'Inventory',a:'Vic needs stock. Sell him three things. Anything. Vic does not check.',d:'Three items. Vic is thrilled. You can tell because he is not.',type:'sell',p:{n:3},r:30},
 {id:'pg2',g:'gerald',t:'Insurance Fraud',a:'The Hendersons want their TV “stolen” for insurance. I misheard nothing. Break in, take the TV, sell it to Vic.',d:'The Hendersons send their thanks. Through a lawyer. Not yours, thankfully.',type:'sellkind',p:{kinds:['tv']},r:70,req:'pg1'},
 {id:'pg3',g:'gerald',t:'Formal Complaint',a:'Vic wants to file a complaint with City Hall. Bring this clipboard to the City Hall steps. I wrote it. It says “BAWK.”',d:'Filed. They stamped it. They stamp everything.',type:'dropAt',p:{kinds:['clipboard','paper'],n:1,x:120,z:-53,r:6},r:40,req:'pg1'},
 {id:'pg4',g:'gerald',t:'Repo Man',a:'A customer owes Vic money. His truck is at the trailer park. Steal it and drive it to the junkyard. Legally gray. Mostly gray.',d:'Repossessed. Vic gets a commission. You get bread. I get to say “repossessed.” Repossessed.',type:'goto',p:{x:137,z:46,r:12,drive:'pickup'},r:60,req:'pg2'},
 {id:'pg5',g:'gerald',t:'Fashion Week',a:'Paulette next door says no one wears her bow ties. Buy anything from Feathers & Threads and wear it downtown.',d:'A goose in fashion. Paulette cried. Normal crying.',type:'buy',p:{},r:30},
 {id:'pg6',g:'gerald',t:'Most Wanted',a:'Vic says the best advertising is a wanted poster. Reach menace level 6. Wanted Fugitive. For marketing.',d:'Your face is on every lamppost. Vic put a coupon on the back.',type:'level',p:{n:6},r:90,req:'pg3'}];
const QBY={};for(const q of QUESTS){(QBY[q.g]=QBY[q.g]||[]).push(q);}
function questsFor(g){return QBY[g]||[];}
function qRec(q){return SAVE.q[q.id];}
function qState(q){const r=SAVE.q[q.id];if(r)return r.s;if(q.req&&!(SAVE.q[q.req]&&SAVE.q[q.req].s==='done'))return 'locked';return 'avail';}
function qActive(type){return QUESTS.filter(q=>q.type===type&&SAVE.q[q.id]&&SAVE.q[q.id].s==='active');}
function qProgress(q,inc,set){const r=SAVE.q[q.id];if(!r||r.s!=='active')return;r.n=set!==undefined?Math.max(r.n||0,set):(r.n||0)+inc;const need=q.p.n||q.p.t||q.p.pts||1;if(r.n>=need){r.s='ready';const giver=WILDID[q.g];toast(`<em>Quest ready: ${esc(q.t)}</em>Go back to ${esc(giver?giver.name:'them')} and press T.`);sTone(null,660,990,.2,'sine',.18);}persist();}
function qev(type,d){const t=type;d=d||{};for(const q of qActive('ev'))if(q.p.ev===t&&(!q.p.id||d.id===q.p.id)&&(!q.p.min||(d.s||0)>=q.p.min)){if(q.p.sum)qProgress(q,d.s||0);else qProgress(q,1);}
 if(t==='honk'){for(const q of qActive('honkdt')){let k=0;for(const n of d.npcs)if(n.pos.z<-28&&n.pos.x>36)k++;if(k)qProgress(q,k);}for(const q of qActive('honknight')){if(G.time<6||G.time>20.5)qProgress(q,d.npcs.length);}for(const q of qActive('honkat')){let k=0;for(const id of q.p.who){if(id==='duck'){if(dist(DUNCAN.pos,goose.pos)<10)k++;}else if(d.npcs.some(n=>n.id===id)){const r=SAVE.q[q.id];r.hit=r.hit||[];if(!r.hit.includes(id)){r.hit.push(id);k++;}}}if(k)qProgress(q,k);}}
 if(t==='tip')for(const q of qActive('tip'))qProgress(q,1);
 if(t==='chaos')for(const q of qActive('chaos')){const R=q.p.rect;if(d.pos&&d.pos.x>R[0]&&d.pos.x<R[1]&&d.pos.z>R[2]&&d.pos.z<R[3])qProgress(q,d.pts);}
 if(t==='fire')for(const q of qActive('fire'))qProgress(q,1);
 if(t==='sell'){for(const q of qActive('sell'))qProgress(q,1);for(const q of qActive('sellkind'))if(q.p.kinds.includes(d.kind))qProgress(q,1);}
 if(t==='drift')for(const q of qActive('drift'))if(d.t>=q.p.t)qProgress(q,0,d.t);
 if(t==='steal')for(const q of qActive('steal'))qProgress(q,1);
 if(t==='chop')for(const q of qActive('chop'))qProgress(q,1);
 if(t==='scare')for(const q of qActive('scare'))qProgress(q,d.n);
 if(t==='jailed')for(const q of qActive('jailed'))qProgress(q,1);
 if(t==='buy')for(const q of qActive('buy'))qProgress(q,1);}
function questTick(dt){sqTick(dt);for(const q of qActive('goto')){const p=q.p;if(Math.hypot(goose.pos.x-p.x,goose.pos.z-p.z)<p.r){if(p.drive&&!(DRV.car&&(p.drive===true||DRV.car.type===p.drive||(p.drive==='pickup'&&DRV.car.type==='pickup'))))continue;qProgress(q,1);}}
 for(const q of qActive('dropAt')){const p=q.p;let k=0;for(const o of OBJS)if(!o.gone&&!o.heldBy&&p.kinds.includes(o.kind)&&(!p.names||p.names.includes(o.name))&&Math.hypot(o.pos.x-p.x,o.pos.z-p.z)<p.r)k++;if(k)qProgress(q,0,k);}
 for(const q of qActive('level'))if(G.level>=q.p.n)qProgress(q,0,q.p.n);
 for(const q of qActive('swim')){const r=SAVE.q[q.id];if(goose.swim){r.sw=(r.sw||0)+dt;if(r.sw>=q.p.t)qProgress(q,0,q.p.t);}}
 for(const q of qActive('sitroad')){const r=SAVE.q[q.id];if(goose.sit&&onRoad(goose.pos.x,goose.pos.z)){r.sr=(r.sr||0)+dt;if(r.sr>=q.p.t)qProgress(q,0,q.p.t);}else r.sr=0;}}
function giverTalk(a){if(qDeliver(a))return true;if(meetFirst(a.id,a.id==='gerald'?'Gerald':a.name,()=>giverTalk(a)))return true;if(storyTalk(a.id))return true;if(a.therapist&&!qWants(a))return therapyDlg(a);const qs=questsFor(a.id);const ready=qs.find(q=>qState(q)==='ready');const active=qs.find(q=>qState(q)==='active');const avail=qs.find(q=>qState(q)==='avail');const hold=goose.holding;
 const extra=(FRIENDS.includes(a)||a===DOG)?[[a.follow?(a===DOG?'Send her back to Priya':'Tell '+a.name+' to stay'):'Just hang out',()=>{G.crewSkip=1;setTimeout(()=>{friendInteract();G.crewSkip=0;},60);}]]:a.id==='bev'?[[`Upgrade the nest${SAVE.nest<4?` → ${NESTTIERS[SAVE.nest+1][0]} (${priceOf(NESTTIERS[SAVE.nest+1][1])} bread)`:' (it’s already a mansion)'}`,()=>nestShop(a)]]:[];
 if(ready){const human=a.id==='gerald'||a.cash;return showDlg(a.name,ready.d,[[human?`Collect $${ready.r}`:`Collect ${ready.r} bread`,()=>{SAVE.q[ready.id].s='done';if(ready.done)ready.done();if(human)addCash(ready.r,'Quest: '+ready.t);else addBread(ready.r,'Quest: '+ready.t);persist();sFanfare();const nx=qs.find(q=>qState(q)==='avail');if(nx)setTimeout(()=>giverTalk(a),80);}],...extra]);}
 if(active){if(active.type==='bring'&&hold&&active.p.kinds.includes(hold.kind)&&(!active.p.names||active.p.names.includes(hold.name)))return showDlg(a.name,'Is that… for me?',[['Hand it over',()=>{const o=goose.holding;dropHeld(true);o.gone=true;o.mesh.visible=false;{const R=SAVE.q[active.id];(R.got=R.got||[]).push(o.name);}qProgress(active,1);if(qState(active)==='ready')setTimeout(()=>giverTalk(a),80);}],...extra]);
  qSpawn(active,true);const r=SAVE.q[active.id];const need=active.p.n||active.p.t||active.p.pts||1;return showDlg(a.name+' · '+active.t,active.a+(need>1?`  (${Math.floor(r.n||0)}/${need})`:''),[['Drop this quest',()=>{delete SAVE.q[active.id];persist();}],...extra]);}
 if(avail)return showDlg(a.name+' · '+avail.t,avail.a,[[(a.id==='gerald'||a.cash)?`Accept ($${avail.r})`:`Accept (${avail.r} bread)`,()=>{SAVE.q[avail.id]={s:'active',n:0};persist();if(avail.type==='courier')setTimeout(()=>courierSpawn(avail),120);else qSpawn(avail);toast(`<em>New side quest</em>${esc(avail.t)}`);sTone(null,520,780,.15,'sine',.15);}],['Not now',()=>{a.snooze=G.t+90;}],...extra]);
 showDlg(a.name,a.crew?(a.bio+' '+pick(CREWCHAT[a.id]||[''])):GIVAMB[a.id]&&Math.random()<.6?scriptTx(pick(GIVAMB[a.id])):pick(['That’s all I’ve got. Go be a menace.','Nothing else. I’m retired now.','We’re square, goose.']),extra);}
function nestShop(a){if(SAVE.nest>=4)return showDlg('Bev · contractor','It’s a mansion. I put a fountain in a nest. I have nothing left to give.',[]);const nx=NESTTIERS[SAVE.nest+1];
 showDlg('Bev · contractor',`${nx[0]}: ${nx[2]} That’ll be ${priceOf(nx[1])} bread. Plus tax. There is no tax. I just like saying it.`,[[`Build it (${priceOf(nx[1])} bread)`,()=>{if(!spend(nx[1]))return;SAVE.nest++;persist();nestApply();puff(V(NEST.x,.5,NEST.z),14,0xc9a96a);banner('NEST UPGRADED',nx[0],nx[2]);sayText(a,'Done. Don’t look at the receipts.',true);}]]);}
function vicTalk(){if(meetFirst('vic','Vic · Pawn & Loan',vicTalk))return true;if(qWants(VIC))return giverTalk(VIC);const o=goose.holding;if(!o)return showDlg('Vic · Pawn & Loan','You want to sell something, you bring it in your mouth. Those are the rules. I made them up just now.',vicBuyOpts());if(o.kind==='wallet')return showDlg('Vic · Pawn & Loan','I don’t buy wallets. That’s a different kind of crime. Get your raccoon to open it.',[]);if(o.kind==='moneybag')return showDlg('Vic · Pawn & Loan','Is that… a bag of money? Don’t tell me. Count it outside. Not in my store.',[]);
 const v=Math.max(1,Math.round((VALUE[o.kind]||3)*(EQ('tuxedo')?1.3:1)*(VIBEID==='criminal'?1.1:1)*(o.name.includes('Mayor')||o.name.includes('Key')?1.5:1)));
 showDlg('Vic · Pawn & Loan',`${o.name}. Hm. ${pick(['I’ll give you','Best I can do is','My final offer, also my first offer:'])} $${v}. Cash. Not bread. This is a business.`,[[`Sell for $${v}`,()=>{const h=goose.holding;if(!h)return;dropHeld(true);h.gone=true;h.mesh.visible=false;addCash(v,'Sold: '+h.name);qev('sell',{kind:h.kind});}],['Keep it',()=>{}]]);}
function pauletteTalk(page=0){if(!page&&SAVE.met.paulette&&qWants(PAULETTE))return giverTalk(PAULETTE);if(!page&&meetFirst('paulette','Paulette · Feathers & Threads',()=>pauletteTalk(0)))return true;if(!page&&storyTalk('paulette'))return true;const list=SHOPWEAR.filter(([id])=>WARD.find(w=>w.id===id));const per=7;const sl=list.slice(page*per,page*per+per);
 const opts=sl.map(([id,pr])=>{const w=WARD.find(x=>x.id===id);const own=unlockedW(id);return [own?`${w.name} — owned`:`${w.name} — $${priceOf(pr)} · ${w.fx}`,()=>{if(own){toast('<em>Already yours.</em>Equip it in the Wardrobe (Tab).');return;}if(!spendCash(pr,'Paulette'))return;SAVE.found.push(id);for(const x of WARD)if(x.slot===w.slot)delete SAVE.equip[x.id];SAVE.equip[id]=true;persist();applyLook();qev('buy',{id});toast(`<em>Bought: ${esc(w.name)}</em>You’re wearing it. ${esc(w.fx)}`);sayText(PAULETTE,pick(['Stunning.','It suits you.']),true);}];});
 if(page===0)opts.push(['Rob the register',()=>robStore('threads',PAULETTE)]);if(list.length>(page+1)*per)opts.push(['More…',()=>setTimeout(()=>pauletteTalk(page+1),50)]);else if(page>0)opts.push(['Back to the start',()=>setTimeout(()=>pauletteTalk(0),50)]);
 opts.unshift(['Use the fitting room',()=>setTimeout(()=>wrOpen(true),60)]);showDlg('Paulette · Feathers & Threads',`Welcome to Feathers & Threads. Everything here has a bonus. We take cash. You have $${SAVE.cash}.`,opts);}
function townTalk(){if(bizTalkAny())return true;if(reTalkAny())return true;if(!INSIDE&&lotsTalk())return true;if(!INSIDE&&chopTalk())return true;if(mgTalk())return true;if(INSIDE===CLUB){if(dist(VINNIE.pos,goose.pos)<3){clubTalk();return true;}return false;}if(INSIDE){if(INSIDE===PAWN){if(dist(GERALD.pos,goose.pos)<2.6)return giverTalk(GERALD);if(dist(VIC.pos,goose.pos)<3)return vicTalk();}if(INSIDE===BANK&&bankTalk())return true;if(INSIDE===THREADS&&dist(PAULETTE.pos,goose.pos)<3.2)return pauletteTalk(0);return false;}
 let b=null,bd=2.6;for(const a of WILD){if(!a.giver)continue;const d=dist(a.pos,goose.pos);if(d<bd){bd=d;b=a;}}if(b){giverTalk(b);return true;}return npcChat();}
/* ---------- the incompetent lawyer ---------- */
const LIONEL_BLUNDERS=['I entered a plea of “extremely guilty.”','I called you as a character witness. Against yourself.','I objected to my own opening statement. Sustained.','I brought a duck to court as your alibi. It was a different duck. The judge noticed.','I asked the jury if they’d ever been chased by a goose. All twelve raised their hands.','I left my notes in the car. The car was towed.','I argued the case was moot. It was not moot. I looked it up afterward.','I accidentally read the prosecution’s closing argument. It was very good.','I requested a trial by combat. Request granted. You lost. You weren’t there.','I subpoenaed the pond.'];
function lionelHearing(sentence){const n=SAVE.convictions;const blunder=pick(LIONEL_BLUNDERS);const extra=3+n*4+Math.floor(Math.random()*3);return {extra,text:`Lionel Pemberton, Esq. here. Your lawyer. Court-appointed. Self-appointed, technically. Good news: we had a trial. Bad news: ${blunder} The judge gave you ${sentence} hours, and then added ${extra} more “for the lawyer.” ${n?`That’s conviction number ${n+1}. I’m getting worse at this. Statistically.`:'First offense! I’ll do better next time. I will not.'}`};}
/* ---------- glue: ticks, prompts, map, tab, drifting ---------- */
let lastDay=null;
function econTick(dt){if(G.breadAcc>=1){const n=Math.floor(G.breadAcc);G.breadAcc-=n;addBread(n,'',true);}
 if(lastDay===null)lastDay=G.day;if(G.day!==lastDay){lastDay=G.day;for(const l of LOAVES){l.taken=false;l.g.visible=true;l.glow.visible=true;}const inc=nestIncome();if(inc)addBread(inc,`${NESTTIERS[SAVE.nest][0]}: property income`);}
 for(const l of LOAVES){if(l.taken)continue;l.g.rotation.y+=dt*1.5;l.g.position.y=.45+Math.sin(G.t*2+l.x)*.08;if(!DRV.car&&Math.abs(goose.pos.x-l.x)<1.1&&Math.abs(goose.pos.z-l.z)<1.1&&goose.pos.y<1.5){l.taken=true;l.g.visible=false;l.glow.visible=false;addBread(EQ('visor')?6:3,'Found a loaf of bread');puff(V(l.x,.5,l.z),6,0xf0d090);}}}
function fugitiveTick(){const F=SAVE.fugitive;if(!F||G.prison)return;if(!F.jump&&!EQ('jumpsuit')){F.jump=true;persist();toast('<em>Jumpsuit ditched.</em>You look like a regular goose again. Nobody can tell geese apart anyway.');}
 if(!F.low&&F.jump&&G.level<=1){F.low=true;SAVE.fugitive=null;addBread(30,'Clean getaway');addCash(40,'Found in the jumpsuit pocket: someone’s commissary money');persist();banner('CLEAN GETAWAY','The heat is off','County Animal Detention has listed you as “probably a different goose.”');post('County Animal Detention','The escaped goose has not been found. We have stopped looking. It bit three of us.');}}
/* speedometer and fuel gauge while you drive */
function carHud(){let e=$('carhud');const c=DRV.car;if(!c||G.prison){if(e)e.style.display='none';return;}
 if(!e){e=document.createElement('canvas');e.id='carhud';e.width=440;e.height=250;e.style.cssText='position:fixed;left:18px;top:276px;width:220px;height:125px;z-index:30;pointer-events:none';document.body.appendChild(e);}
 e.style.display='block';const g=e.getContext('2d');const W=440,cx=150,cy=190,R=130;g.clearRect(0,0,W,250);
 g.fillStyle='rgba(18,20,26,.82)';g.beginPath();g.arc(cx,cy,R+22,Math.PI,0);g.lineTo(cx+R+22,cy+40);g.lineTo(cx-R-22,cy+40);g.closePath();g.fill();
 const mph=Math.abs(c.sp||c.v||0)*2.237,maxMph=Math.max(60,Math.ceil(((c.perf||1)*22*2.237)/20)*20+20);
 g.lineWidth=4;g.strokeStyle='rgba(255,255,255,.75)';g.fillStyle='#fff';g.font='700 18px Inter, Arial';g.textAlign='center';
 for(let v=0;v<=maxMph;v+=10){const a=Math.PI+v/maxMph*Math.PI;const r0=v%20===0?R-18:R-10;g.beginPath();g.moveTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);g.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);g.stroke();if(v%20===0)g.fillText(v,cx+Math.cos(a)*(R-38),cy+Math.sin(a)*(R-38)+6);}
 const a=Math.PI+Math.min(mph,maxMph)/maxMph*Math.PI;g.strokeStyle='#ff5a3c';g.lineWidth=6;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*(R-6),cy+Math.sin(a)*(R-6));g.stroke();g.fillStyle='#ff5a3c';g.beginPath();g.arc(cx,cy,10,0,7);g.fill();
 g.fillStyle='#fff';g.font='900 34px Inter, Arial';g.fillText(Math.round(mph),cx,cy+36);g.font='700 13px Inter, Arial';g.fillStyle='#aaa';g.fillText('MPH',cx+52,cy+34);
 // fuel
 const f=c.fuel===undefined?100:c.fuel,fx=360,fy=190,fr=60;g.fillStyle='rgba(18,20,26,.82)';g.beginPath();g.arc(fx,fy,fr+16,Math.PI,0);g.lineTo(fx+fr+16,fy+40);g.lineTo(fx-fr-16,fy+40);g.closePath();g.fill();
 g.lineWidth=12;g.strokeStyle='rgba(255,255,255,.15)';g.beginPath();g.arc(fx,fy,fr,Math.PI,0);g.stroke();g.strokeStyle=f<15?'#e0484b':f<35?'#f2c230':'#7ed97e';g.beginPath();g.arc(fx,fy,fr,Math.PI,Math.PI+f/100*Math.PI);g.stroke();
 g.fillStyle='#fff';g.font='800 20px Inter, Arial';g.fillText(Math.round(f)+'%',fx,fy-4);g.font='700 13px Inter, Arial';g.fillStyle='#aaa';g.fillText('E',fx-fr,fy+24);g.fillText('F',fx+fr,fy+24);g.fillText('⛽ FUEL',fx,fy+30);}
function interiorsTick(dt){reUpdate(dt);carHud();if(FIGHT.a&&FIGHT.a.town)fightUpdate(dt);else if(!G.prison&&!ringFoe())fightUI(null);lotsUpdate(dt);mgUpdate(dt);fugitiveTick();chopUpdate(dt);deliveryUpdate(dt);clubUpdate(dt);bizUpdate(dt);chatUpdate(dt);storyUpdate(dt);if(INSIDE){interiorUpdate(dt);return;}if(DRV.car||G.cut>0)return;const nd=nearDoorOf();if(!nd)return;const [I,k]=nd;
 if(k==='door'&&I.kind==='club'){if(clubOpen())enterInterior(I,'door');else if(G.t>(G.clubTip||0)){G.clubTip=G.t+20;toast('<em>Locked.</em>A small sign: “OPEN 8 PM – 4 AM. KNOCK TWICE. HONK ONCE.”');}}
 else if(k==='door'&&I.kind==='biz')bizDoor(I);else if(k==='door'&&I.kind==='home'){if(reCanEnter(I))enterInterior(I,'door');}else if(k==='door'&&I.kind==='shop'&&shopOpen()&&shopAllows(I))enterInterior(I,'door');else if(k==='win'&&I.broken)enterInterior(I,'win');}
function peckWindow(){if(INSIDE||DRV.car)return false;const nd=nearDoorOf();if(!nd||nd[1]!=='win'||nd[0].broken)return false;const I=nd[0];I.hits=(I.hits||0)+1;goose.peckT=.3;sNoise(V(I.win.x,1.9,I.win.z),{len:.12,type:'highpass',f:3200,vol:.3});
 if(I.hits>=3){I.broken=true;SAVE.broken[I.id]=1;persist();glassBroken(I);sNoise(V(I.win.x,1.9,I.win.z),{len:.6,type:'highpass',f:2600,vol:.7});puff(V(I.win.x,1.9,I.win.z),8,0xcfe6f0);chaos(15,`Smashed a window at ${I.name}`,V(I.win.x,0,I.win.z));toast('<em>Crash.</em>Walk through the window to get in.');}
 else toast(`<em>Tap.</em>The glass cracks (${I.hits}/3).`);return true;}
function townPrompt(){{const sp=storyPrompt();if(sp)return sp;}{const bp=bizPrompt();if(bp)return bp;}{const rp=rePrompt();if(rp)return rp;}{const mp=mgPrompt();if(mp)return mp;}if(!INSIDE){const lp=lotsPrompt();if(lp)return lp;}{const cp=chopPrompt();if(cp)return cp;}if(INSIDE===CLUB){if(CLUB.foe)return 'FIGHT! <span class="kbd">Click</span> peck · <span class="kbd">C</span> block · <span class="kbd">F</span> hiss';if(dist(VINNIE.pos,goose.pos)<3)return '<span class="kbd">T</span> Vinnie: pick a fight';return null;}if(INSIDE){if(INSIDE===PAWN){if(dist(GERALD.pos,goose.pos)<2.6)return '<span class="kbd">T</span> Talk to Gerald (he has jobs)';if(dist(VIC.pos,goose.pos)<3)return goose.holding?`<span class="kbd">T</span> Sell ${esc(goose.holding.name)} to Vic`:'<span class="kbd">T</span> Talk to Vic (bring things in your mouth to sell)';}
  if(INSIDE===THREADS&&dist(PAULETTE.pos,goose.pos)<3.2)return '<span class="kbd">T</span> Shop with Paulette';if(Math.hypot(goose.pos.x-INSIDE.exit.x,goose.pos.z-INSIDE.exit.z)<3)return 'Walk out the door to leave';return null;}
 if(!DRV.car){const nd=nearDoorOf();if(nd){const [I,k]=nd;if(k==='door')return I.kind==='shop'?(shopOpen()?null:`${esc(I.name)} is closed. Opens at 7 AM.`):`${esc(I.name)}. Locked. You peck the doorknob. It doesn’t turn. The window next to it looks breakable.`;return I.broken?'Walk through the broken window':'<span class="kbd">Click</span> Peck the window (3 times)';}
  let b=null,bd=2.6;for(const a of WILD){if(!a.giver)continue;const d=dist(a.pos,goose.pos);if(d<bd){bd=d;b=a;}}if(b){const qs=questsFor(b.id);const st=qs.find(q=>qState(q)==='ready')?' (quest done!)':qs.find(q=>qState(q)==='avail')?' (has a job)':'';return `<span class="kbd">T</span> Talk to ${esc(b.name)}${st}`;}}return npcChatPrompt();}
function mapQuests(P2){sbMap(P2);for(const a of WILD.concat([{id:'gerald',pos:V(PAWN.door.x,0,PAWN.door.z),giver:true}],BIZOWN.map(o=>({id:o.id,pos:o.door?V(o.door.x,0,o.door.z+(o.I?-1.5:0)):o.pos,giver:true})),sqMapGivers())){if(!a.giver)continue;const qs=questsFor(a.id);let b=null;if(qs.some(q=>qState(q)==='ready'))b=['✓','#27ae60'];else if(qs.some(q=>qState(q)==='avail'))b=['!','#f2c230'];else if(a.id==='bev')b=['N','#8a5a3a'];else if(a.crew)b=['♥','#2f9e5a'];if(!b)continue;const [px,pz]=P2(a.pos.x,a.pos.z);mapBadge(px,pz,b[0],b[1]);}
 {const [px,pz]=P2(PAWN.door.x-2,PAWN.door.z);mapBadge(px,pz,'$','#c9a03a');}{const [px,pz]=P2(BANK.door.x,BANK.door.z);mapBadge(px,pz,'¢','#2c5fa8');}{const [px,pz]=P2(THREADS.door.x,THREADS.door.z);mapBadge(px,pz,'W','#e84393');}
 for(const I of INTL)if(I.kind==='house'){const [px,pz]=P2(I.door.x,I.door.z);mg.fillStyle=I.broken?'#c0392b':'#f2f2f2';mg.fillRect(px-3,pz-3,6,6);}}
function renderQuestTab(){const rows=[];const nm=g=>WILDID[g]?WILDID[g].name:g;
 {const sr=storyRow();if(sr)rows.push(sr);}for(const q of QUESTS){const st=qState(q);if(st!=='active'&&st!=='ready')continue;const r=SAVE.q[q.id];const need=q.p.n||q.p.t||q.p.pts||1;const gp=questGiverPos(q.g);rows.push(`<div class="mi"><h4>${esc(q.t)}${st==='ready'?' · DONE':''}</h4><p>${esc(q.a)}</p><div class="rw">${esc(nm(q.g))} · ${st==='ready'?(WILDID[q.g]&&(WILDID[q.g].cash||q.g==='gerald')?'Go collect your cash':'Go collect your bread'):(need>1?`${Math.floor(r.n||0)}/${need} · `:'')+'Reward: '+(WILDID[q.g]&&(WILDID[q.g].cash||q.g==='gerald')?'$'+q.r:q.r+' bread')}</div>${gp?`<button class="btn" style="margin-top:8px;padding:6px 12px;min-height:0" data-wpq="${q.id}">Waypoint to ${esc(nm(q.g))}</button>`:''}</div>`);}
 for(const [i,d] of (SAVE.duty||[]).entries()){const jury=d.k==='jury';const when=jury?(d.day===G.day?(G.time<9?'today, 9 AM to noon':G.time<12?'NOW, until noon':'missed (you’ll be fined)'):'day '+d.day+', 9 AM to noon'):'any time';
  rows.push(`<div class="mi"><h4>${jury?'Jury duty':'File your taxes'}</h4><p>${jury?'Go into City Hall and talk to the clerk.':'Go into City Hall and talk to the clerk. Lionel will be there. Unfortunately.'}</p><div class="rw">From your mail · ${esc(when)}${jury?' · Pay: $15':''}</div><button class="btn" style="margin-top:8px;padding:6px 12px;min-height:0" data-wpc="${i}">Waypoint to City Hall</button></div>`);}
 if(SAVE.fugitive){const F=SAVE.fugitive;rows.push(`<div class="mi"><h4>On the run</h4><p>${F.jump?'✓ Jumpsuit ditched':'• Ditch the orange jumpsuit (Wardrobe: O, or buy clothes at Feathers & Threads). While you wear it, the heat dies down at half speed.'}<br>${G.level<=1?'✓ The heat is off':`• Lie low until your menace drops to level 1 (now level ${G.level}). Hide, swim or sleep to cool off faster.`}</p><div class="rw">Reward: 30 bread and whatever’s in the jumpsuit pocket</div></div>`);}
 {const c=reClosingDue();if(c){const [L,st]=c;rows.push(`<div class="mi"><h4>Closing: ${esc(L.name)}</h4><p>Go into City Hall, Titles & Deeds desk. Bring ${money(st.offer-st.dep)} in cash.</p><div class="rw">Sterling Realty · day ${st.day}, 9 AM to 5 PM${G.day>st.day?' (late, but they’ll still take your money)':''}</div><button class="btn" style="margin-top:8px;padding:6px 12px;min-height:0" data-wpc="x">Waypoint to City Hall</button></div>`);}}
 const done=QUESTS.filter(q=>qState(q)==='done').length;const avail=[...new Set(QUESTS.filter(q=>qState(q)==='avail').map(q=>nm(q.g)))];
 $('qlist').onclick=e=>{const c2=e.target.closest('[data-wpc]');if(c2){wpSet(CITYHALL.x,CITYHALL.z,'City Hall');toggleTab();return;}if(e.target.closest('[data-wps]')){storyWaypoint();toggleTab();return;}const b=e.target.closest('[data-wpq]');if(!b)return;const q=QUESTS.find(x=>x.id===b.dataset.wpq),p=q&&questGiverPos(q.g);if(p){wpSet(p.x,p.z,q.t);toggleTab();}};
 $('qlist').innerHTML=`<p class="note" style="margin:0 0 8px">${done} of ${QUESTS.length} side quests done · ${SAVE.bread} bread · Nest: ${NESTTIERS[SAVE.nest][0]}</p>`+(rows.join('')||'<p class="note">No side quests in progress. Animals with a gold ! on the map have jobs for you.</p>')+(avail.length?`<p class="note">Who has work: ${esc(avail.join(', '))}</p>`:'');}
const SKID=(()=>{const n=400;const m=new THREE.InstancedMesh(new THREE.PlaneGeometry(.22,.5),new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.45,depthWrite:false}),n);m.frustumCulled=false;const o=new THREE.Object3D();o.position.set(0,-50,0);o.updateMatrix();for(let i=0;i<n;i++)m.setMatrixAt(i,o.matrix);scene.add(m);return {m,o,i:0,n};})();
function driftFx(c,vf,vl,dt){const drifting=!c.two&&Math.abs(vl)>2.2&&c.vel.length()>6;
 if(drifting){c.driftT=(c.driftT||0)+dt;const rx=Math.cos(c.hd),rz=-Math.sin(c.hd),bx=-Math.sin(c.hd)*c.L*.36,bz=-Math.cos(c.hd)*c.L*.36;
  for(const s of [-1,1]){const x=c.pos.x+bx+rx*s*c.W*.4,z=c.pos.z+bz+rz*s*c.W*.4;const S=SKID;S.o.position.set(x,.025,z);S.o.rotation.set(-Math.PI/2,0,c.hd);S.o.updateMatrix();S.m.setMatrixAt(S.i,S.o.matrix);S.i=(S.i+1)%S.n;S.m.instanceMatrix.needsUpdate=true;if(Math.random()<dt*14)puff(V(x,.3,z),1,0xdedede);}
  if(AC&&G.t>(G.screechT||0)){G.screechT=G.t+.18;sNoise(c.pos,{len:.22,type:'bandpass',f:rand(1700,2300),vol:.12});}
  if(c.driftT>1&&!G.driftShown){G.driftShown=true;}if(c.driftT>.5)$('status').textContent=`DRIFT ${c.driftT.toFixed(1)}s`;}
 else if(c.driftT>0){const t=c.driftT;c.driftT=0;G.driftShown=false;if(t>1.2){const b=Math.round(t*2*(EQ('drivegloves')?2:1));chaos(Math.min(18,t*4),`Drifted for ${t.toFixed(1)} seconds`,c.pos);addBread(b,`Drift: ${t.toFixed(1)}s`);qev('drift',{t});}}}
{const t=signTex('LIONEL PEMBERTON, ESQ.  ·  CRIMINAL DEFENSE · DUI  ·  1-800-555-0199','#f2c230','#1a1a1a',1024,170,'900 46px Impact, Arial');const bb=mesh(new THREE.PlaneGeometry(9.5,1.6),new THREE.MeshStandardMaterial({map:t,roughness:.6}),57,7.4,-36.2,scene,false);for(const x of [53,61])box(.15,2.6,.15,M(0x555555),x,6.2,-36.3);}

/* =====================================================================
   LIFE: being a goose who also has to do normal human things
   ===================================================================== */
if(SAVE.inwash&&SAVE.inwash.length){for(const k of SAVE.inwash)SAVE.equip[k]=true;SAVE.inwash=[];}
if(!SAVE.life)SAVE.life={hunger:80,energy:85,hyg:85};if(!SAVE.dirt)SAVE.dirt={};if(!SAVE.shrunk)SAVE.shrunk={};if(!SAVE.pinked)SAVE.pinked={};if(!SAVE.furn)SAVE.furn=[];if(!SAVE.mail)SAVE.mail=[];if(!SAVE.unpaid)SAVE.unpaid=[];if(!SAVE.inwash)SAVE.inwash=[];if(SAVE.shifts===undefined)SAVE.shifts=0;if(SAVE.lionelSue===undefined)SAVE.lionelSue=0;
const LF=SAVE.life;const BUFF={};
const BUFFN={groggy:'Groggy',rested:'Well rested',coma:'Food coma',hiccups:'Hiccups',zen:'Pigeon zen',swole:'Swole',relaxed:'Spa-relaxed',therapy:'Emotionally processed',ready:'Ready for the day',party:'Full and loved'};
function buff(k,t,quiet){BUFF[k]=Math.max(BUFF[k]||0,t);if(!quiet&&BUFFN[k])toast(`<em>${BUFFN[k]}</em>${esc(BUFFTX[k]||'')}`);}
const BUFFTX={groggy:'Poor sleep. Moving slower.',rested:'Moving 10% faster.',coma:'Too full to fly.',hiccups:'From the stale roll.',zen:'You fed the pigeons. Menace cools off faster.',swole:'Stamina recovers 50% faster.',relaxed:'Mood up. Hygiene: immaculate.',therapy:'Mood up.',ready:'Mood up for the day.',party:'Mood way up.'};
const has=k=>(BUFF[k]||0)>0;
/* ---------- outfits: how people read you ---------- */
const VIBES={naked:{name:'Unclothed',price:1,attn:.85,txt:'Nobody looks twice. Some shops won’t let you in.'},formal:{name:'Old money',price:1.2,attn:.6,txt:'Security ignores you. Prices are higher, since you can clearly afford it.'},
 criminal:{name:'Known criminal',price:1,attn:1.5,txt:'Everyone keeps an eye on you. Vic pays a little more.'},vacation:{name:'Tourist',price:1.15,attn:.9,txt:'Tourist pricing. People assume you’re lost.'},
 work:{name:'On the clock',price:1,attn:.5,txt:'People assume you’re working. Nobody asks questions.'},suspect:{name:'Person of interest',price:1,attn:.75,police:1.5,txt:'Civilians ignore the mustache. Police do not.'},casual:{name:'Casual',price:1,attn:1,txt:'Normal goose behavior.'}};
const VTAG={robbermask:'criminal',tuxedo:'formal',tophat:'formal',monocle:'formal',bowtie:'formal',pocketsquare:'formal',crown:'formal',jumpsuit:'criminal',ninja:'criminal',trenchcoat:'criminal',inmatetag:'criminal',gangband:'criminal',hawaiian:'vacation',shades:'vacation',sweatband:'vacation',heartglasses:'vacation',cowboy:'vacation',hardhat:'work',vest:'work',firehelmet:'work',chef:'work',overalls:'work',conductor:'work',lanyard:'work'};
let VIBE=VIBES.casual,VIBEID='casual';
function calcVibe(){const eq=Object.keys(SAVE.equip).filter(k=>SAVE.equip[k]);const head=goose.holding&&goose.holding.worn?goose.holding:null;
 if(head&&head.kind==='cone')return 'work';if(SAVE.equip.mustache&&SAVE.equip.trenchcoat)return 'suspect';if(!eq.length&&!head)return 'naked';
 const c={};for(const k of eq){const t=VTAG[k];if(t)c[t]=(c[t]||0)+1;}let best='casual',bn=0;for(const t in c)if(c[t]>bn){bn=c[t];best=t;}return best;}
function priceMul(){return VIBE.price*(LF.hyg<30?1.25:1);}
function attnMul(){return VIBE.attn*(LF.hyg<30?1.3:1)*(has('zen')?.9:1);}
/* ---------- needs ---------- */
const FOODV={sandwich:35,burrito:40,pizza:35,hotdog:30,donuts:25,cake:45,icecream:20,roll:15,bread:25,baguette:30,cheese:20,apple:15,banana:15,melon:30,chips:15,cereal:20,soup:30,milk:10,juice:10,wafers:10,hotsauce:5,coffee:5};
const NAR={hunger:'You’re hungry. Eat something (R).',energy:'You’re exhausted. Sleep in your nest (Z).',hyg:'You smell. People nearby have noticed.'};
const narrated={};
function lifeEat(o){const v=FOODV[o.kind]||15;healGoose(v*.8);LF.hunger+=v;if(o.kind==='roll'&&Math.random()<.6){buff('hiccups',25);}
 
 if(LF.hunger>115){buff('coma',30);LF.hunger=100;}LF.hunger=Math.min(110,LF.hunger);}
function moodVal(){let m=(Math.min(100,LF.hunger)+LF.energy+LF.hyg)/3;if(has('rested'))m+=10;if(has('relaxed'))m+=15;if(has('zen'))m+=12;if(has('therapy'))m+=25;if(has('ready'))m+=10;if(has('party'))m+=25;if(has('groggy'))m-=10;if(has('hiccups'))m-=5;
 const dirty=Object.keys(SAVE.equip).some(k=>SAVE.equip[k]&&(SAVE.dirt[k]||0)>=100);if(dirty)m-=8;if(SAVE.furn.includes('portrait'))m+=4;return clamp(m,0,100);}
const MOODN=m=>m>=80?'Delighted':m>=65?'Content':m>=45?'Okay':m>=30?'Irritable':'Grumpy';
function lifeSpeedMul(){return (LF.hunger<20?.85:1)*(has('coma')?.6:1)*(LF.energy<15?.9:1)*(has('groggy')?.9:1)*(has('rested')?1.1:1)*(has('swole')?1.05:1)*(has('caff')?1.08:1)*(G.nodT>0?0:1);}
let lifeT=0,lastWake=false,lifeDay=null,neglectDay=-1;
function lifeTick(dt){for(const k in BUFF)if(BUFF[k]>0)BUFF[k]-=dt;
 VIBEID=calcVibe();VIBE=VIBES[VIBEID];G.attn=attnMul();
 const g=goose;const act=(g.air?1.3:1)*(Math.abs(g.speed)>4?1.2:1)*(DRV.car?.8:1);const gh=dt*(G.hourRate||1/120);
 if(!g.sleep){LF.hunger-=gh*11*act;LF.energy-=gh*6*(g.air?1.3:1)*(G.time<6||G.time>22?1.25:1);}
 else{const tier=SAVE.nest+(SAVE.furn.includes('comforter')?1:0)+(HOME&&HOME.own?2:0);LF.energy=Math.min(100,LF.energy+gh*(11+tier*2));LF.hunger-=gh*3;}
 if(G.prison){if(['breakfast','lunch','dinner'].includes(G.prison.period)&&pIn('mess'))LF.hunger=Math.min(100,LF.hunger+dt*4);LF.hyg=Math.min(100,LF.hyg+dt*.05);}
 else{if(g.swim){LF.hyg=LF.hyg<70?LF.hyg+dt*3:LF.hyg;for(const k in SAVE.equip)if(SAVE.equip[k])SAVE.dirt[k]=(SAVE.dirt[k]||0)+gh*6;}
  else LF.hyg-=gh*.95;if(g.hidden&&!g.swim){LF.hyg-=gh*4;}for(const f of FIRES)if(Math.hypot(f.x-g.pos.x,f.z-g.pos.z)<5)LF.hyg-=gh*10;}
 for(const k in SAVE.equip)if(SAVE.equip[k]&&k!=='jumpsuit'){const before=SAVE.dirt[k]||0;SAVE.dirt[k]=before+gh*1.4;if(before<100&&SAVE.dirt[k]>=100){const w=WARD.find(x=>x.id===k);toast(`<em>Filthy.</em>Your ${esc(w?w.name:k)} is too dirty to work. Its bonus stopped. Do laundry.`,'bad');}}
 LF.hunger=clamp(LF.hunger,0,110);LF.energy=clamp(LF.energy,0,100);LF.hyg=clamp(LF.hyg,0,100);
 // waking up
 if(lastWake&&!g.sleep){const t=SAVE.nest+(SAVE.furn.includes('comforter')?1:0);if(t<=1&&!G.prison)buff('groggy',90);else if(t>=3)buff('rested',300);}lastWake=g.sleep;
 // narration
 for(const k of ['hunger','energy','hyg']){if(LF[k]<25&&!narrated[k]){narrated[k]=1;toast(`<em>${k==='hyg'?'Hygiene':k==='hunger'?'Hunger':'Sleep'}</em>${NAR[k]}`,'bad');}if(LF[k]>40)narrated[k]=0;}
 // effects
 if(has('hiccups')&&G.t>(G.hicT||0)){G.hicT=G.t+rand(2.5,4.5);sTone(g.pos,700,500,.08,'square',.12);g.vy=Math.max(g.vy,g.air?g.vy:1.6);if(!g.air){g.air=true;}}
 const m=moodVal();
 if(m<30&&!G.prison&&G.t>(G.grumpT||0)){G.grumpT=G.t+rand(16,28);doHonk(1);toast('<em>Grumpy.</em>You honked at nobody in particular.');}
 if(LF.energy<25&&!DRV.car&&G.t>(G.lampT||0)){G.lampT=G.t+rand(20,35);const lp=Math.random()<.6;doHonk(1);toast(lp?'<em>Tired.</em>You honked at a lamppost. It didn’t flinch.':'<em>Tired.</em>You honked at nothing. Nothing honked back.');}
 G.nodT=Math.max(0,(G.nodT||0)-dt);if(LF.energy<10&&G.t>(G.nodNext||0)&&!g.sleep){G.nodNext=G.t+rand(22,40);G.nodT=2.5;toast(DRV.car?'<em>You nodded off at the wheel.</em>Briefly. Very briefly. The car didn’t.':'<em>You nodded off.</em>Standing up. In public.','bad');if(DRV.car)DRV.car.yawV=(DRV.car.yawV||0)+rand(-1.5,1.5);}
 if(LF.hyg<30&&!G.prison&&Math.random()<dt*4)puff(V(g.pos.x+rand(-.4,.4),g.pos.y+.6,g.pos.z+rand(-.4,.4)),1,0x8ab04a);
 if(lifeDay===null)lifeDay=G.day;if(G.day!==lifeDay){lifeDay=G.day;newMorning();}
 const low=['hunger','energy','hyg'].filter(k=>LF[k]<20).length;if(low>=2&&neglectDay!==G.day){neglectDay=G.day;post('Westhaven Neighbors (Admin)',pick(['Has anyone seen the goose eat lately? Asking for a concerned neighbor.','The goose looks rough. Like, emotionally. Someone check on it. Not me.','I saw the goose asleep standing up outside the diner. Should we… do something? (No.)']));}
 lifeT-=dt;if(lifeT<=0){lifeT=5;persist();}}
/* ---------- the nest gets furniture: the NESTIA catalog ---------- */
const CATALOG=[['stove','Range & oven',55,'Four burners. Gas.'],['washer','Washer & dryer',60,'Front-load set.'],['comforter','Down-alternative comforter',25,'100% polyester fill. Sleep one tier better.'],['pillows','Luxury pillows (set of 2)',30,'100% goose down.'],['table','Dining table',40,'Seats six. For dinner parties.'],['coffee','Coffee table & mug',15,'Solid oak. Mug included.'],['tv','42-inch TV',50,'Local channels included.'],['paper','Newspaper subscription',10,'The Westhaven Gazette, delivered daily.'],['portrait','Family portrait',20,'Framed. Mood +.'],['sign','“Live, Laugh, Love” sign',10,'Wall decor.'],['speaker','Smart speaker',35,'Voice assistant.'],['roomba','Robot vacuum',45,'Self-charging.']];
const FURN={};const NX=x=>FO.x+x,NZ=z=>FO.z+z;
const FCOL={},FCOL0={};
function buildFurn(id){if(FURN[id])return;const n0=CL.length;buildFurn0(id);FCOL[id]=CL.slice(n0);FCOL0[id]=FCOL[id].map(c=>({x0:c.x0,x1:c.x1,z0:c.z0,z1:c.z1}));furnPivot(id);furnApply(id);}
function buildFurn0(id){if(FURN[id])return;const g=new THREE.Group();scene.add(g);FURN[id]=g;
 if(id==='washer'){for(const [x,hx] of [[-6.2,0],[-7.4,1]]){const b=box(1,1.05,.9,M(0xf2f2f2,{roughness:.3}),NX(x),.53,NZ(3.8),g);const d=mesh(new THREE.CircleGeometry(.3,16),M(hx?0x3a3a3a:0x2a4a6a,{roughness:.05,metalness:.5}),NX(x),.55,NZ(3.34),g,false);d.rotation.y=Math.PI;addCol(NX(x)-.5,NX(x)+.5,NZ(3.35),NZ(4.25),1.05);}FURN.washerBody=g.children[0];}
 if(id==='table'){box(1.8,.08,1.1,M(0x8a6a4a),NX(-6.5),.75,NZ(-1.5),g);for(const sx of [-.8,.8])for(const sz of [-.45,.45])box(.07,.75,.07,M(0x6a4a3a),NX(-6.5+sx),.37,NZ(-1.5+sz),g);for(let i=0;i<4;i++)cyl(.16,.16,.02,M(0xf4f4f4),NX(-7.1+i*.4),.8,NZ(-1.5),g,12);addCol(NX(-7.4),NX(-5.6),NZ(-2.05),NZ(-.95),.8);}
 if(id==='coffee'){box(1,.06,.6,M(0x6a4a3a),NX(-2.2),.42,NZ(3),g);for(const sx of [-.4,.4])box(.06,.42,.5,M(0x5a3a2a),NX(-2.2+sx),.21,NZ(3),g);FURN.mug=cyl(.06,.05,.12,M(0xc0392b),NX(-2),.51,NZ(3),scene,10);addCol(NX(-2.7),NX(-1.7),NZ(2.7),NZ(3.3),.45);}
 if(id==='tv'){box(1.4,.5,.4,M(0x3a2a1e),NX(-7.6),.25,NZ(1),g);const sc=ctex(256,144,(c,w,h)=>{c.fillStyle='#1d2b4a';c.fillRect(0,0,w,h);c.fillStyle='#c0201e';c.fillRect(0,h-34,w,34);c.fillStyle='#fff';c.font='bold 22px Arial';c.fillText('BREAKING: GOOSE',10,h-10);c.font='bold 18px Arial';c.fillText('CHANNEL 5',10,26);},false);
  const t=mesh(new THREE.PlaneGeometry(1.2,.68),new THREE.MeshBasicMaterial({map:sc}),NX(-7.6),.9,NZ(.78),g,false);box(1.26,.74,.06,M(0x111111),NX(-7.6),.9,NZ(.82),g);t.rotation.y=Math.PI;addCol(NX(-8.3),NX(-6.9),NZ(.8),NZ(1.2),.5);}
 if(id==='portrait'){const t=ctex(128,160,(c,w,h)=>{c.fillStyle='#e8dcc0';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.beginPath();c.ellipse(64,104,34,30,0,0,7);c.fill();c.fillRect(56,40,16,60);c.beginPath();c.arc(64,40,14,0,7);c.fill();c.fillStyle='#f08a1c';c.beginPath();c.moveTo(76,40);c.lineTo(92,44);c.lineTo(76,48);c.fill();c.fillStyle='#000';c.fillRect(66,35,4,4);c.font='bold 13px Georgia';c.fillText('THE FAMILY',22,150);},false);
  box(.9,1.1,.06,M(0x8a6a3a),NX(-7.5),1.2,NZ(-3.2),g);const p=mesh(new THREE.PlaneGeometry(.78,.98),new THREE.MeshStandardMaterial({map:t}),NX(-7.5),1.2,NZ(-3.16),g,false);for(const sx of [-.35,.35]){const l=box(.05,1.3,.05,M(0x6a4a3a),NX(-7.5+sx),.6,NZ(-3.3),g);l.rotation.x=-.15;}}
 if(id==='sign'){const t=signTex('LIVE · LAUGH · LOVE','#f4efe4','#3a2a1e',1024,170,'italic 700 90px Georgia');box(.06,.9,.06,M(0x6a4a3a),NX(-5.5),.45,NZ(-3.6),g);mesh(new THREE.PlaneGeometry(1.6,.27),new THREE.MeshStandardMaterial({map:t}),NX(-5.5),1,NZ(-3.57),g,false);}
 if(id==='speaker'){cyl(.09,.09,.22,M(0x2a2a2e),NX(-.8),.11,NZ(-2.6),g,16);cyl(.08,.08,.01,new THREE.MeshStandardMaterial({color:col(0x2ec4ff),emissive:col(0x2ec4ff),emissiveIntensity:1}),NX(-.8),.225,NZ(-2.6),g,16);}
 if(id==='roomba'){const r=new THREE.Group();cyl(.22,.22,.08,M(0x2a2a2e,{metalness:.4}),0,.05,0,r,20);cyl(.05,.05,.02,new THREE.MeshStandardMaterial({color:col(0x2ecc40),emissive:col(0x2ecc40),emissiveIntensity:1}),0,.1,.1,r,10);r.position.set(NX(-4),0,NZ(0));scene.add(r);FURN.rb={g:r,a:0,x:-4,z:0,flee:0};}
 if(id==='stove'){const w=M(0xeeeeee,{roughness:.35});box(.9,.9,.7,w,NX(-4.6),.45,NZ(3.8),g);box(.9,.04,.7,M(0x1a1a1a),NX(-4.6),.92,NZ(3.8),g);for(const sx of [-.2,.2])for(const sz of [-.15,.15])cyl(.09,.09,.02,M(0x333333),NX(-4.6+sx),.95,NZ(3.8+sz),g,12);box(.6,.35,.02,M(0x111111,{roughness:.1}),NX(-4.6),.45,NZ(3.44),g);box(.9,.18,.08,w,NX(-4.6),1.0,NZ(4.12),g);addCol(NX(-5.05),NX(-4.15),NZ(3.45),NZ(4.15),.95);}
 if(id==='paper'){}
 if(id==='comforter'){const c=mesh(new THREE.CircleGeometry(.5,20),M(0x6bcbff,{roughness:1}),NEST.x,.17,NEST.z,g,false);c.rotation.x=-Math.PI/2;}}
for(const id of SAVE.furn)buildFurn(id);
const MAILBOX=(()=>{const g=new THREE.Group();g.position.set(NX(.4),0,NZ(-3));scene.add(g);cyl(.04,.04,1,M(0x5a4a3a),0,.5,0,g,6);box(.3,.25,.45,M(0x444b55,{metalness:.5}),0,1.1,0,g);const flag=box(.03,.25,.06,M(0xc0392b),.17,1.2,.1,g);return {g,flag,x:NX(.4),z:NZ(-3)};})();
const NOHOMEOK=['comforter','pillows','paper'];
function buyFurn(id){const it=CATALOG.find(c=>c[0]===id);if(SAVE.furn.includes(id)){toast('<em>Already own it.</em>');return false;}if(!HOME.own&&!NOHOMEOK.includes(id)){toast('<em>No house.</em>NESTIA does not deliver furniture to a pond. Buy a home first: Sterling Realty, downtown.','bad');return false;}if(!spendCash(it[2],'NESTIA'))return;
 if(id==='pillows'){setTimeout(()=>{addCash(priceOf(it[2]),'Refund: pillows recalled');showDlg('Luxury pillows','The pillows arrive. The tag reads “100% GOOSE DOWN.” You return them. You also file a formal complaint with the manufacturer. Three weeks later, they issue a nationwide recall and a written apology.',[]);buff('therapy',120,true);},500);return;}
 SAVE.furn.push(id);persist();buildFurn(id);puff(V(NEST.x-4,.5,NEST.z),10,0xe9e3d6);toast(`<em>Delivered: ${esc(it[1])}</em>${esc(it[3])}`);}
function catalogDlg(){magazineOpen();}
function catalogDlgOld(page=0){const per=7,sl=CATALOG.slice(page*per,page*per+per);const opts=sl.map(([id,nm,pr,desc])=>[SAVE.furn.includes(id)?`${nm} — owned`:`${nm} — $${priceOf(pr)} · ${desc}`,()=>buyFurn(id)]);
 if(CATALOG.length>(page+1)*per)opts.push(['More…',()=>setTimeout(()=>catalogDlg(page+1),50)]);else if(page)opts.push(['Back',()=>setTimeout(()=>catalogDlg(0),50)]);
 showDlg('NESTIA Home Catalog','Flat-pack furniture. Assembly required. Free delivery.',opts);}
/* ---------- the NESTIA catalog, in first person: an open magazine on the ground, the goose's bill in view ---------- */
const MAG={on:false,spread:0,busy:false};
const MAGART={ // little line drawings for each product (SVG, 120×90)
 stove:'<rect x="25" y="20" width="70" height="62" rx="4" fill="#eee" stroke="#333" stroke-width="2"/><rect x="25" y="16" width="70" height="8" fill="#222"/><circle cx="42" cy="12" r="5" fill="#555"/><circle cx="78" cy="12" r="5" fill="#555"/><rect x="34" y="40" width="52" height="32" rx="3" fill="#222"/><circle cx="40" cy="30" r="3" fill="#888"/><circle cx="52" cy="30" r="3" fill="#888"/><circle cx="68" cy="30" r="3" fill="#888"/><circle cx="80" cy="30" r="3" fill="#888"/>',
 washer:'<rect x="10" y="18" width="46" height="62" rx="4" fill="#f4f4f4" stroke="#333" stroke-width="2"/><circle cx="33" cy="52" r="16" fill="#2a4a6a" stroke="#999" stroke-width="3"/><rect x="64" y="18" width="46" height="62" rx="4" fill="#f4f4f4" stroke="#333" stroke-width="2"/><circle cx="87" cy="52" r="16" fill="#3a3a3a" stroke="#999" stroke-width="3"/><rect x="16" y="24" width="20" height="5" fill="#bbb"/><rect x="70" y="24" width="20" height="5" fill="#bbb"/>',
 comforter:'<path d="M12 60 Q30 30 60 42 Q90 30 108 60 L108 74 Q60 86 12 74Z" fill="#6bcbff" stroke="#2a6a9a" stroke-width="2"/><path d="M24 56 Q60 66 96 56" stroke="#2a6a9a" fill="none"/><path d="M30 66 Q60 74 90 66" stroke="#2a6a9a" fill="none"/>',
 pillows:'<rect x="14" y="34" width="44" height="30" rx="12" fill="#fff" stroke="#999" stroke-width="2"/><rect x="62" y="34" width="44" height="30" rx="12" fill="#fff" stroke="#999" stroke-width="2"/><text x="60" y="84" text-anchor="middle" font-size="9" fill="#a33" font-weight="700">100% GOOSE DOWN</text>',
 table:'<rect x="14" y="34" width="92" height="8" rx="2" fill="#8a6a4a"/><rect x="20" y="42" width="6" height="40" fill="#6a4a3a"/><rect x="94" y="42" width="6" height="40" fill="#6a4a3a"/><ellipse cx="40" cy="31" rx="9" ry="3" fill="#fff" stroke="#bbb"/><ellipse cx="62" cy="31" rx="9" ry="3" fill="#fff" stroke="#bbb"/><ellipse cx="84" cy="31" rx="9" ry="3" fill="#fff" stroke="#bbb"/>',
 coffee:'<rect x="18" y="48" width="84" height="7" rx="2" fill="#6a4a3a"/><rect x="24" y="55" width="6" height="24" fill="#5a3a2a"/><rect x="90" y="55" width="6" height="24" fill="#5a3a2a"/><rect x="66" y="32" width="14" height="16" rx="2" fill="#c0392b"/><path d="M80 36 q7 4 0 8" stroke="#c0392b" stroke-width="3" fill="none"/><path d="M70 28 q3 -6 0 -10 M76 28 q3 -6 0 -10" stroke="#aaa" fill="none"/>',
 tv:'<rect x="14" y="14" width="92" height="54" rx="3" fill="#111"/><rect x="19" y="19" width="82" height="44" fill="#1d2b4a"/><rect x="19" y="50" width="82" height="13" fill="#c0201e"/><text x="60" y="60" text-anchor="middle" font-size="8" fill="#fff" font-weight="800">BREAKING: GOOSE</text><rect x="40" y="70" width="40" height="10" fill="#3a2a1e"/>',
 paper:'<rect x="22" y="16" width="76" height="64" fill="#f4f1e8" stroke="#999"/><text x="60" y="30" text-anchor="middle" font-size="9" font-weight="800" fill="#222">WESTHAVEN GAZETTE</text><line x1="28" y1="34" x2="92" y2="34" stroke="#222"/><rect x="28" y="38" width="30" height="22" fill="#bbb"/><g stroke="#888"><line x1="62" y1="40" x2="92" y2="40"/><line x1="62" y1="46" x2="92" y2="46"/><line x1="62" y1="52" x2="92" y2="52"/><line x1="28" y1="66" x2="92" y2="66"/><line x1="28" y1="72" x2="80" y2="72"/></g>',
 portrait:'<rect x="34" y="10" width="52" height="68" fill="#8a6a3a"/><rect x="39" y="15" width="42" height="58" fill="#e8dcc0"/><ellipse cx="60" cy="58" rx="12" ry="10" fill="#fff"/><rect x="57" y="30" width="6" height="26" fill="#fff"/><circle cx="60" cy="29" r="6" fill="#fff"/><path d="M65 29 l8 2 -8 2z" fill="#f08a1c"/>',
 sign:'<rect x="10" y="30" width="100" height="26" rx="3" fill="#f4efe4" stroke="#3a2a1e" stroke-width="2"/><text x="60" y="48" text-anchor="middle" font-size="11" font-style="italic" font-family="Georgia" fill="#3a2a1e">Live · Laugh · Love</text>',
 speaker:'<rect x="46" y="22" width="28" height="56" rx="13" fill="#2a2a2e"/><ellipse cx="60" cy="24" rx="13" ry="4" fill="#2ec4ff"/><g stroke="#444"><line x1="50" y1="40" x2="70" y2="40"/><line x1="50" y1="48" x2="70" y2="48"/><line x1="50" y1="56" x2="70" y2="56"/></g>',
 roomba:'<ellipse cx="60" cy="56" rx="40" ry="14" fill="#2a2a2e"/><ellipse cx="60" cy="52" rx="40" ry="14" fill="#3a3a3e"/><circle cx="60" cy="48" r="4" fill="#2ecc40"/><path d="M96 40 q10 -10 4 -20" stroke="#999" fill="none" stroke-dasharray="3 3"/>'};
const MAGPAGES=()=>{const C=CATALOG,by=id=>C.find(c=>c[0]===id);return [
 {kind:'cover'},
 {left:{h:'The Kitchen',sub:'Where meals happen. Allegedly.',items:['stove','washer']},right:{h:'Rest',sub:'Sleep like a goose who owns furniture.',items:['comforter','pillows']}},
 {left:{h:'Entertaining',sub:'Host. Impress. Honk.',items:['table','coffee']},right:{h:'Stay Informed',sub:'Know what the town is saying about you.',items:['tv','paper']}},
 {left:{h:'Make It Home',sub:'Decor for the discerning bird.',items:['portrait','sign']},right:{h:'Smart Living',sub:'Machines that do things. Sometimes.',items:['speaker','roomba']}}].map(sp=>{if(sp.kind)return sp;for(const s of ['left','right'])sp[s].items=sp[s].items.map(by).filter(Boolean);return sp;});};
function magCSS(){if($('magcss'))return;const st=document.createElement('style');st.id='magcss';st.textContent=`
#mag{position:fixed;inset:0;z-index:45;display:none;align-items:center;justify-content:center;background:radial-gradient(120% 90% at 50% 40%,rgba(40,48,40,.35),rgba(8,10,8,.88));perspective:1400px;overflow:hidden}
#mag.show{display:flex}
#magbook{position:relative;width:min(1100px,94vw);aspect-ratio:1.55;transform:rotateX(24deg) translateY(-4%);transform-style:preserve-3d;transition:transform .5s;filter:drop-shadow(0 40px 50px rgba(0,0,0,.6))}
#magbook .pg{position:absolute;top:0;width:50%;height:100%;background:#fbf8f1;color:#1d1d1d;padding:3.2% 3.4%;font-family:Inter,Arial;overflow:hidden;box-sizing:border-box}
#magbook .pg.l{left:0;border-radius:6px 0 0 6px;background:linear-gradient(90deg,#fbf8f1 85%,#e7e1d2)}
#magbook .pg.r{right:0;border-radius:0 6px 6px 0;background:linear-gradient(270deg,#fbf8f1 85%,#e7e1d2)}
#magbook .pg h3{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:clamp(22px,3vw,40px);margin:0;letter-spacing:.02em;color:#c0392b}
#magbook .pg .sub{font-size:clamp(10px,1.1vw,14px);color:#666;margin:0 0 3%}
#magbook .item{display:grid;grid-template-columns:42% 1fr;gap:4%;align-items:center;margin:3% 0;padding:3%;border-radius:8px;background:#f1ece0;position:relative}
#magbook .item svg{width:100%;height:auto;background:#fff;border-radius:6px}
#magbook .item b{display:block;font-size:clamp(12px,1.3vw,17px)}
#magbook .item small{display:block;color:#555;font-size:clamp(9px,1vw,12px);margin:2px 0 6px}
#magbook .price{font-family:Anton,Impact,sans-serif;font-size:clamp(18px,2.2vw,30px);color:#1d2b44}
#magbook .buy{all:unset;cursor:pointer;display:inline-block;margin-top:4px;padding:5px 10px;border-radius:6px;background:#f08a1c;color:#1a0f02;font-weight:800;font-size:clamp(10px,1vw,13px)}
#magbook .buy:hover{background:#ffb357}
#magbook .owned{position:absolute;right:6%;top:12%;transform:rotate(-12deg);border:3px solid #2c7a3a;color:#2c7a3a;font-weight:900;padding:2px 8px;border-radius:6px;font-size:clamp(10px,1.1vw,14px);background:rgba(255,255,255,.7)}
#magbook .cover{background:linear-gradient(160deg,#f4ead8,#e8d6b8);display:flex;flex-direction:column;justify-content:space-between}
#magbook .cover h1{font-family:Anton,Impact,sans-serif;font-weight:400;font-size:clamp(48px,8vw,110px);margin:0;line-height:.85;color:#1d2b44;letter-spacing:.03em}
#magbook .corner{position:absolute;bottom:0;width:13%;height:16%;cursor:pointer;z-index:3}
#magbook .corner.l{left:0;background:linear-gradient(45deg,#d8cfbb 50%,transparent 50%);border-radius:0 0 0 6px}
#magbook .corner.r{right:0;background:linear-gradient(-45deg,#d8cfbb 50%,transparent 50%);border-radius:0 0 6px 0}
#magbook .flip{position:absolute;top:0;width:50%;height:100%;background:#efe8d8;transform-origin:left center;left:50%;transition:transform .45s ease-in;z-index:4;border-radius:0 6px 6px 0}
#magbill{position:absolute;left:50%;bottom:-6vh;width:min(260px,30vw);transform:translateX(-50%);transition:transform .16s ease-out;pointer-events:none;z-index:6;filter:drop-shadow(0 10px 18px rgba(0,0,0,.45))}
#maghud{position:absolute;top:18px;left:50%;transform:translateX(-50%);color:#f4f1ea;font:600 13px Inter,Arial;background:rgba(10,16,20,.72);padding:8px 14px;border-radius:10px;white-space:nowrap}
#maghud b{color:#8fe07a}
#magmsg{position:absolute;top:58px;left:50%;transform:translateX(-50%);color:#ffd27a;font:700 14px Inter,Arial;text-shadow:0 2px 8px #000;min-height:18px}
.magshake{animation:magsh .3s}@keyframes magsh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
`;document.head.appendChild(st);}
function magEl(){let m=$('mag');if(m)return m;magCSS();m=document.createElement('div');m.id='mag';
 m.innerHTML=`<div id="maghud"></div><div id="magmsg"></div><div id="magbook"></div><svg id="magbill" viewBox="0 0 200 160"><path d="M100 4 C130 6 158 40 170 92 C176 118 166 150 150 160 L50 160 C34 150 24 118 30 92 C42 40 70 6 100 4Z" fill="#f08a1c"/><path d="M100 4 C118 8 132 28 140 56 L60 56 C68 28 82 8 100 4Z" fill="#ffb357" opacity=".55"/><path d="M30 104 C70 96 130 96 170 104" stroke="#c4600e" stroke-width="4" fill="none"/><ellipse cx="82" cy="40" rx="5" ry="3" fill="#8a3a06"/><ellipse cx="118" cy="40" rx="5" ry="3" fill="#8a3a06"/></svg>`;
 document.body.appendChild(m);m.addEventListener('mousedown',e=>{if(e.target===m)magClose();});
 m.addEventListener('mousemove',e=>{if(MAG.busy)return;const b=$('magbill');const dx=(e.clientX/innerWidth-.5)*50;b.style.transform=`translateX(calc(-50% + ${dx}px)) rotate(${dx*.25}deg)`;});return m;}
function magItem(it){const [id,nm,pr,desc]=it,own=SAVE.furn.includes(id);return `<div class="item" data-id="${id}"><svg viewBox="0 0 120 90">${MAGART[id]||''}</svg><div><b>${esc(nm)}</b><small>${esc(desc)}</small><span class="price">$${priceOf(pr)}</span><br>${own?'':`<button class="buy" data-id="${id}">Peck to order</button>`}</div>${own?'<span class="owned">IN YOUR NEST</span>':''}</div>`;}
function magPage(p,side){return `<div class="pg ${side}"><h3>${esc(p.h)}</h3><p class="sub">${esc(p.sub)}</p>${p.items.map(magItem).join('')}</div>`;}
function magRender(){const P=MAGPAGES(),sp=P[MAG.spread],bk=$('magbook');
 $('maghud').innerHTML=`NESTIA Home Catalog · page ${MAG.spread*2+1}–${MAG.spread*2+2} of ${P.length*2} &nbsp;·&nbsp; you have <b>$${SAVE.cash}</b> &nbsp;·&nbsp; ${relabel('<span class="kbd">A</span>')} / ${relabel('<span class="kbd">D</span>')} or click a corner to turn · <span class="kbd">Esc</span> close`;
 if(sp.kind==='cover')bk.innerHTML=`<div class="pg l" style="background:#2a2f36;color:#ddd;display:flex;align-items:flex-end"><small style="opacity:.6">Inside front cover intentionally left blank. Like your bank account.</small></div><div class="pg r cover"><div><small style="letter-spacing:.3em;font-weight:800;color:#c0392b">WESTHAVEN EDITION</small><h1>NESTIA</h1><b style="font-size:clamp(14px,1.6vw,20px)">Home. Assembled.</b></div><div style="font-size:clamp(11px,1.2vw,15px);color:#444">12 pieces for the modern nest · Free delivery · Assembly required (no thumbs? we'll manage)</div></div>`;
 else bk.innerHTML=magPage(sp.left,'l')+magPage(sp.right,'r');
 if(MAG.spread>0)bk.insertAdjacentHTML('beforeend','<div class="corner l" title="Previous page"></div>');if(MAG.spread<P.length-1)bk.insertAdjacentHTML('beforeend','<div class="corner r" title="Next page"></div>');
 bk.querySelectorAll('.corner').forEach(c=>c.onclick=()=>magTurn(c.classList.contains('r')?1:-1));
 bk.querySelectorAll('.buy').forEach(b=>b.onclick=e=>magBuy(b.dataset.id,e));}
function magTurn(d){const P=MAGPAGES(),n=clamp(MAG.spread+d,0,P.length-1);if(n===MAG.spread||MAG.busy)return;MAG.busy=true;const bk=$('magbook'),f=document.createElement('div');f.className='flip';
 if(d<0){f.style.left='0';f.style.transformOrigin='right center';f.style.borderRadius='6px 0 0 6px';}bk.appendChild(f);sNoise(goose.pos,{len:.18,type:'highpass',f:2500,vol:.12});
 requestAnimationFrame(()=>{f.style.transform=`rotateY(${d>0?-180:180}deg)`;});setTimeout(()=>{MAG.spread=n;MAG.busy=false;magRender();},450);}
function magBuy(id,e){const it=CATALOG.find(c=>c[0]===id),b=$('magbill');if(!it||MAG.busy)return;const r=e.target.getBoundingClientRect(),dx=r.left+r.width/2-innerWidth/2,dy=r.top-innerHeight*.78;
 MAG.busy=true;b.style.transform=`translate(calc(-50% + ${dx*.8}px),${dy*.55}px) rotate(${dx*.03}deg) scale(.92)`;sTone(goose.pos,700,500,.06,'square',.08);
 setTimeout(()=>{b.style.transform='translateX(-50%)';MAG.busy=false;if(!HOME.own&&!NOHOMEOK.includes(id)){$('magmsg').textContent='NESTIA does not deliver furniture to a pond. Buy a home first (Sterling Realty, downtown).';const bk=$('magbook');bk.classList.remove('magshake');void bk.offsetWidth;bk.classList.add('magshake');return;}if(SAVE.cash<priceOf(it[2])){const m=$('magmsg');m.textContent='Not enough cash. NESTIA does not accept bread.';const bk=$('magbook');bk.classList.remove('magshake');void bk.offsetWidth;bk.classList.add('magshake');return;}
  buyFurn(id);$('magmsg').textContent=id==='pillows'?'':`Ordered: ${it[1]}. It’s already ${HOME.own&&!NOHOMEOK.includes(id)?'in your living room':'at your nest'}. NESTIA is very fast.`;magRender();},170);}
function magazineOpen(){magEl();MAG.on=true;MAG.spread=0;MAG.busy=false;G.dlg=true;unlockPointer();for(const k in keys)keys[k]=false;$('magmsg').textContent='';magRender();$('mag').classList.add('show');}
function magClose(){if(!MAG.on)return;MAG.on=false;G.dlg=false;$('mag').classList.remove('show');canvas.focus();}
function magKey(code){if(!MAG.on)return false;if(code==='Escape'||code==='KeyQ'){magClose();return true;}if(code==='KeyD'||code==='ArrowRight')magTurn(1);if(code==='KeyA'||code==='ArrowLeft')magTurn(-1);return true;}
/* ---------- mail, bills, jury duty, taxes ---------- */
function newMorning(){const L=[];sbMorning(L);{const D=SAVE.duty||[];for(const d of D.filter(d=>d.k==='jury'&&d.day<G.day)){D.splice(D.indexOf(d),1);L.push({k:'juryfine',amt:12,day:d.day});}}if(Math.random()<.8||SAVE.nest>=2)L.push({k:'hoa',amt:8+SAVE.nest*6});if(Math.random()<.6)L.push({k:'water',amt:6});if(SAVE.convictions>0&&Math.random()<.7)L.push({k:'lionel',amt:6+SAVE.convictions*5});
 if(Math.random()<.35)L.push({k:'jury',day:G.day});if(G.day%4===3)L.push({k:'tax'});if(Math.random()<.5)L.push({k:pick(['coupon','fan','fan','catalog'])});if(SAVE.furn.includes('paper'))L.push({k:'paper'});
 SAVE.mail.push(...L);persist();if(L.length)toast(`<em>You’ve got mail.</em>${L.length} letter${L.length>1?'s':''} in your mailbox at the nest.`);
 const tubPage=SAVE.unpaid.filter(u=>u.k==='hoa').length;if(tubPage>=2&&!SAVE.lien){SAVE.lien=true;post('Westhaven HOA','We have placed a lien on the goose’s hot tub. The goose has been notified. The goose ate the notice.');}}
function mailText(m){const sbm=sbMail(m);if(sbm)return sbm;switch(m.k){
 case 'hoa':return [`HOA VIOLATION NOTICE`,`Section 4.2: unpermitted structure (nest). Section 7.1: excessive noise. Fine: $${priceOf(m.amt)}, payable within 14 days.`];
 case 'water':return ['WESTHAVEN WATER & SEWER',`Account 0042-7731. Service address: 1 Pond Rd. Usage this period: 1,250,000 gal. Amount due: $${priceOf(m.amt)}.`];
 case 'lionel':return ['INVOICE · PEMBERTON LAW',`For legal services rendered. Amount due: $${m.amt}. Net 30.`];
 case 'jury':return ['JURY DUTY SUMMONS','You have been selected for jury duty. Report to the City Hall steps between 9 AM and noon. Failure to appear: a fine, and disappointment.'];
 case 'juryfine':return ['COUNTY CLERK · FAILURE TO APPEAR',`You were summoned for jury duty on day ${m.day} and did not appear. Fine: $${priceOf(m.amt)}. The court is disappointed, as promised.`];
 case 'tax':return ['TAX NOTICE','Your annual return is due. Visit City Hall to file. Your tax preparer, Lionel Pemberton, will meet you there.'];
 case 'coupon':return ['COUPON',pick(['10% off gutter cleaning.','Free estimate on pest removal.','Free hearing test at Westhaven Audiology.'])];
 case 'fan':return ['FAN MAIL',pick(['“You’re my hero. Please stop.” – A neighbor','“Can you honk at my ex? He lives at 14 Maple.” – Anonymous','“I drew you. It’s bad.” – Timmy, age 7'])];
 case 'catalog':return ['NESTIA CATALOG','The new NESTIA catalog has arrived.'];
 case 'paper':return ['THE WESTHAVEN GAZETTE',(POSTS.slice(-1)[0]||{text:'No news.'}).text.toUpperCase()];}return ['MAIL',''];}
/* the mailbox: new mail, the pile, every letter you've already read, and the catalog (you keep it now) */
const CITYHALL={x:132,z:-55};
function mailDone(){const m=SAVE.mail.shift();if(m){SAVE.mailOld=SAVE.mailOld||[];SAVE.mailOld.unshift(Object.assign({},m,{readDay:G.day}));if(SAVE.mailOld.length>40)SAVE.mailOld.length=40;}persist();return m;}
function mailboxDlg(){const M0=SAVE.mail,old=(SAVE.mailOld||[]).length,U=SAVE.unpaid.length;const opts=[];
 if(M0.length)opts.push([`Read new mail (${M0.length})`,()=>setTimeout(mailRead,60)]);if(U)opts.push([`The pile (${U} unpaid)`,()=>setTimeout(unpaidDlg,60)]);
 if(old)opts.push([`Old mail (${old})`,()=>setTimeout(()=>mailOldDlg(0),60)]);opts.push(['Browse the NESTIA catalog',()=>setTimeout(()=>catalogDlg(0),60)]);
 showDlg('Mailbox',M0.length?`${M0.length} new letter${M0.length>1?'s':''}.`:'No new mail. Just the catalog, which you keep in here now. It’s the only thing you’ve ever kept.',opts);}
function mailOldDlg(pg){const L=SAVE.mailOld||[];const per=7,n=Math.ceil(L.length/per);pg=clamp(pg,0,Math.max(0,n-1));const opts=L.slice(pg*per,pg*per+per).map((m,i)=>{const [t]=mailText(m);return [`${t}${m.readDay?' · day '+m.readDay:''}`,()=>setTimeout(()=>{const [t2,b2]=mailText(m);showDlg('Old mail · '+t2,b2,[['Back',()=>setTimeout(()=>mailOldDlg(pg),60)]]);},60)];});
 if(pg<n-1)opts.push(['Older…',()=>setTimeout(()=>mailOldDlg(pg+1),60)]);opts.push(['Back to the mailbox',()=>setTimeout(mailboxDlg,60)]);showDlg('Old mail',L.length?`Page ${pg+1} of ${n}. You keep everything. Your nest is mostly paper now.`:'Nothing yet.',opts);}
function mailRead(){const M0=SAVE.mail;
 const m=M0[0];if(!m){return mailboxDlg();}const [title,body]=mailText(m);const bill=['hoa','water','lionel','juryfine'].includes(m.k);const opts=[];
 if(bill){opts.push([`Pay $${m.k==='lionel'?m.amt:priceOf(m.amt)}`,()=>{const amt=m.amt;if(m.k==='lionel'?(SAVE.cash>=amt?(SAVE.cash-=amt,true):(toast('<em>Not enough cash.</em>Lionel does not accept bread. He checked.','bad'),false)):spendCash(amt,'The billing department')){mailDone();toast('<em>Paid.</em>');setTimeout(mailRead,60);}}]);opts.push(['Ignore it (put it in the pile)',()=>{SAVE.unpaid.push(M0[0]);mailDone();setTimeout(mailRead,60);}]);}
 else if(m.k==='catalog'){opts.push(['Browse',()=>{mailDone();setTimeout(()=>catalogDlg(0),50);}]);opts.push(['Keep it for later',()=>{mailDone();setTimeout(mailRead,60);}]);}
 else if(m.k==='jury'||m.k==='tax'){opts.push([m.k==='jury'?'I’ll be there (add to side quests)':'Noted (add to side quests)',()=>{SAVE.duty=SAVE.duty||[];SAVE.duty.push(m);mailDone();toast(`<em>Side quest added.</em>${m.k==='jury'?'Jury duty: City Hall steps, 9 AM to noon, today.':'File your taxes at City Hall.'} It’s in your side quests (Tab).`);setTimeout(mailRead,60);}]);}
 else opts.push(['Next',()=>{if(m.k==='fan')buff('party',60,true);if(m.cash)addCash(m.cash,'Enclosed');if(m.k==='paper')morningStep('paper');mailDone();setTimeout(mailRead,60);}]);
 showDlg('Mailbox · '+title,body,opts);if(m.k==='paper'){$('pdtext').style.transform='rotate(180deg)';setTimeout(()=>$('pdtext').style.transform='',3000);}}
function unpaidDlg(){const U=SAVE.unpaid;if(!U.length)return closeDlg();const tot=U.reduce((a,u)=>a+(u.k==='lionel'?u.amt:priceOf(u.amt)),0);
 showDlg('The pile',`${U.length} unpaid bill${U.length>1?'s':''}. Total: $${tot}.${SAVE.lien?' The HOA has a lien on your hot tub.':''}`,[[`Pay everything ($${tot})`,()=>{if(SAVE.cash<tot){toast(`<em>Not enough cash.</em>You need $${tot}. ${SAVE.bread>=tot?'The HOA does not accept bread.':''}`,'bad');return;}SAVE.cash-=tot;SAVE.unpaid=[];SAVE.lien=false;persist();toast('<em>Paid in full.</em>The HOA has released the lien on your hot tub.');}],['Keep ignoring them',()=>{}]]);}
function cityHallTalk(){const D=SAVE.duty||[];const jury=D.find(d=>d.k==='jury'&&d.day===G.day);const tax=D.find(d=>d.k==='tax');
 if(jury&&G.time>=9&&G.time<12){D.splice(D.indexOf(jury),1);persist();return showDlg('Jury duty',pick(['You served on a jury. The defendant was a raccoon accused of trash theft. You found him guilty. Rocco has not spoken to you since.','You served on a jury. The defendant was you, in absentia. You voted guilty. It was unanimous.','You served on a jury. You honked during closing arguments. Mistrial. They paid you anyway.']),[['Collect juror pay ($15)',()=>addCash(15,'Juror pay')]]);}
 if(tax){return showDlg('Lionel Pemberton, Esq. · tax preparer',`I’ve completed your return. You owe $${Math.ceil(SAVE.cash*.3)}. I also amended last year’s return. You didn’t file last year. That has been corrected, and penalized.`,[[`Pay $${Math.ceil(SAVE.cash*.3)}`,()=>{SAVE.cash-=Math.ceil(SAVE.cash*.3);D.splice(D.indexOf(tax),1);persist();toast('<em>Taxes filed.</em>Lionel also billed you for the filing.');SAVE.mail.push({k:'lionel',amt:10});}],['Commit tax evasion',()=>{D.splice(D.indexOf(tax),1);persist();chaos(25,'Tax evasion',goose.pos);post('Internal Revenue Service','The taxpayer at 1 Pond Rd, Westhaven has been selected for audit.');}]]);}
 showDlg('City Hall','The clerk looks up. “Can I help you?”',[]);}
/* ---------- the pigeon bench ---------- */
const BENCHSPOTS=[{x:-31,z:-10,r:Math.PI/2},{x:0,z:-21,r:0},{x:60,z:-80,r:0},{x:68,z:-80,r:0},{x:-82,z:-62,r:0}];
for(const b of BENCHSPOTS.slice(2))bench(b.x,b.z,b.r);
for(const b of BENCHSPOTS){if(Math.abs(b.r)>.1)addCol(b.x-.28,b.x+.28,b.z-.95,b.z+.95,.5);else addCol(b.x-.95,b.x+.95,b.z-.28,b.z+.28,.5);}
const PIG=[];for(let i=0;i<9;i++){const m=critter(SPEC.pigeon);m.g.visible=false;scene.add(m.g);PIG.push({m,pos:V(),rot:0,t:0,tx:0,tz:0,on:false,peck:0,name:'Pigeon',h2:.5,sayCD:0,bubbleT:0});}
let BENCH=null;
function benchNear(){for(const b of BENCHSPOTS)if(Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)<1.5)return b;return null;}
function sitBench(b){BENCH=b;goose.pos.set(b.x,.5,b.z);goose.h=b.r+Math.PI;goose.sit=true;goose.sleepT=-999;goose.speed=0;toast('<em>Park bench.</em>Click to toss crumbs (1 bread each). Z to stand.');}
function pigeonsCall(x,z,n,dur){let k=0;for(const p of PIG){if(p.on&&p.t>0){p.t=Math.max(p.t,dur);continue;}if(k>=n)break;k++;const a=rand(0,6.28),r=rand(8,14);p.pos.set(x+Math.cos(a)*r,2.5,z+Math.sin(a)*r);p.on=true;p.t=dur;p.tx=x+rand(-2.2,2.2);p.tz=z+rand(-2.2,2.2);p.m.g.visible=true;}}
function tossCrumb(){const b=BENCH;const f={x:Math.sin(b.r+Math.PI),z:Math.cos(b.r+Math.PI)};goose.peckT=.3;
 if(SAVE.bread<1){toast('<em>No bread.</em>The pigeons wait anyway.');return;}
 SAVE.bread-=1;const cx=b.x+f.x*1.8,cz=b.z+f.z*1.8;puff(V(cx,.1,cz),3,0xe0b070);pigeonsCall(cx,cz,6,25);for(const p of PIG)if(p.on){p.tx=cx+rand(-1.6,1.6);p.tz=cz+rand(-1.6,1.6);}
 LF.hunger=Math.max(0,LF.hunger-3);G.crumbs=(G.crumbs||0)+1;for(const q of qActive('feed'))qProgress(q,1);
 if(G.crumbs%4===1)toast(pick(['<em>Crumb tossed.</em>Watching them eat is making you hungry.','<em>Crumb tossed.</em>A pigeon took it out of your beak.']));
 if(G.crumbs%10===0){buff('zen',240);}
 const gl=WILDID.gloria;if(gl&&dist(gl.pos,goose.pos)<30&&G.crumbs%3===0)sayText(gl,pick(['6/10. Too much wrist.','Lovely spread. Bit stingy on the sourdough.','That one’s my cousin Darnell. He says thanks.','8/10.']),true);}
function pigeonsUpdate(dt){for(const p of PIG){if(!p.on)continue;p.t-=dt;const leaving=p.t<=0;const tx=leaving?p.pos.x+(p.pos.x-goose.pos.x):p.tx,tz=leaving?p.pos.z+(p.pos.z-goose.pos.z):p.tz;const d=Math.hypot(tx-p.pos.x,tz-p.pos.z);
  if(d>.2){const a=Math.atan2(tx-p.pos.x,tz-p.pos.z);p.rot=a;const sp=leaving||p.pos.y>.05?5:1.4;p.pos.x+=Math.sin(a)*Math.min(d,sp*dt);p.pos.z+=Math.cos(a)*Math.min(d,sp*dt);}
  p.pos.y=leaving?p.pos.y+dt*2.5:Math.max(0,p.pos.y-dt*2.2);if(!leaving&&d<.3&&Math.random()<dt*.6){p.tx+=rand(-.8,.8);p.tz+=rand(-.8,.8);}
  p.m.g.position.copy(p.pos);p.m.g.rotation.y=p.rot;p.m.head.rotation.x=p.pos.y<.05&&d<.3?.6+Math.sin(G.t*14+p.rot)*.5:0;if(leaving&&p.pos.y>12){p.on=false;p.m.g.visible=false;}}}
/* ---------- laundry ---------- */
const WASHX=['your sunglasses','a frisbee','the TV remote','a rubber duck','a pigeon','one sock','a dinner roll','a parking ticket','Sheldon'];
const WASH={state:'idle',t:0,items:[],obj:null};
function laundryDlg(){if(brokeDlg('washer'))return;if(WASH.state!=='idle')return showDlg('Washer & dryer',`It’s running. ${Math.ceil(WASH.t)} seconds left. It sounds like there’s a frisbee in there. There is.`,[]);
 const dirty=Object.keys(SAVE.equip).filter(k=>SAVE.equip[k]);const n=dirty.length;
 showDlg('Washer & dryer',n||goose.holding?`Load ${n?dirty.map(k=>(WARD.find(w=>w.id===k)||{name:k}).name).join(', '):''}${n&&goose.holding?' and ':''}${goose.holding?esc(goose.holding.name):''} into the washer?`:'Nothing to wash.',
  n||goose.holding?[['Start a load',startWash],['Never mind',()=>{}]]:[]);}
function startWash(){WASH.items=Object.keys(SAVE.equip).filter(k=>SAVE.equip[k]);SAVE.inwash=[...WASH.items];for(const k of WASH.items)delete SAVE.equip[k];applyLook();WASH.obj=goose.holding||null;if(WASH.obj){dropHeld(true);WASH.obj.gone=true;WASH.obj.mesh.visible=false;}
 WASH.extra=[];const pool=[...WASHX];for(let i=0;i<1+Math.floor(Math.random()*2);i++)WASH.extra.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);WASH.state='wash';WASH.t=25;persist();toast('<em>Washing.</em>Heavy Duty cycle. 25 seconds.');}
function laundryUpdate(dt){if(WASH.state==='idle')return;WASH.t-=dt;const b=FURN.washer;if(b){b.children[0].position.x=(b.children[0].userData.x0??NX(-6.2))+Math.sin(G.t*40)*.02;}if(AC&&G.t>(WASH.sT||0)&&dist(goose.pos,V(NX(-6.8),0,NZ(3.8)))<20){WASH.sT=G.t+.5;sNoise(V(NX(-6.8),.5,NZ(3.8)),{len:.4,type:'lowpass',f:220,vol:.15});}
 if(WASH.t>0)return;if(WASH.state==='wash'){WASH.state='dry';WASH.t=15;toast('<em>Drying.</em>15 seconds. Something inside is clanking.');return;}
 WASH.state='idle';const lines=[];for(const k of WASH.items){SAVE.dirt[k]=0;const w=WARD.find(x=>x.id===k)||{name:k,slot:''};const r=Math.random();
  if(r<.16&&w.slot==='head'&&!SAVE.shrunk[k]){SAVE.shrunk[k]=1;lines.push(`${w.name}: shrank.`);}else if(r<.32&&!SAVE.pinked[k]&&(w.slot==='body'||w.slot==='neck')){SAVE.pinked[k]=1;lines.push(`${w.name}: now pink.`);}else lines.push(`${w.name}: clean.`);SAVE.equip[k]=true;}
 SAVE.inwash=[];if(WASH.obj){const o=WASH.obj;o.gone=false;o.mesh.visible=true;o.name='Clean '+o.name.replace(/^Clean /,'').toLowerCase();o.pos.set(NX(-6.8),.3,NZ(2.9));o.rest=false;o.vel.set(0,2,-1.5);o.clean=true;lines.push(`${o.name}: clean.`);if(o.kind==='frisbee')for(const q of qActive('wash'))qProgress(q,1);}
 lines.push('Also in the drum: '+WASH.extra.join(', ')+'.');if(WASH.extra.some(x=>x.startsWith('a pigeon'))){pigeonsCall(NX(-6.8),NZ(3),1,3);}
 applyLook();persist();showDlg('Laundry’s done',lines.join(' '),[]);buff('ready',0,true);}
function lifeLook(){for(const k in GZ.acc){const a=GZ.acc[k];if(!a||!a.traverse)continue;a.scale&&a.scale.setScalar(SAVE.shrunk&&SAVE.shrunk[k]?.55:1);if(SAVE.pinked&&SAVE.pinked[k]&&!a.userData.pinked){a.userData.pinked=1;a.traverse(o=>{if(o.isMesh&&o.material&&o.material.color){o.material=o.material.clone();o.material.color.lerp(new THREE.Color(0xff8fc4),.75);}});}}}
/* ---------- morning routine, the TV, the speaker, the roomba ---------- */
const MORNING={day:-1,done:{}};
function morningStep(k){if(MORNING.day!==G.day){MORNING.day=G.day;MORNING.done={};}MORNING.done[k]=1;if(Object.keys(MORNING.done).length>=2&&G.time<12&&!has('ready')){buff('ready',600);}}
function knockMug(){const m=FURN.mug;if(!m||m.userData.down)return false;if(Math.hypot(goose.pos.x-m.position.x,goose.pos.z-m.position.z)>1.4)return false;m.userData.down=1;m.position.y=.06;m.rotation.z=Math.PI/2;sNoise(m.position,{len:.25,type:'highpass',f:2500,vol:.4});toast('<em>Coffee.</em>You knocked it off the table.');morningStep('coffee');setTimeout(()=>{m.userData.down=0;m.position.y=.51;m.rotation.z=0;},60000);return true;}
function tvDlg(){if(brokeDlg('tv'))return;morningStep('tv');const p=POSTS.slice(-3).reverse();showDlg('Channel 5 · Local News',p.length?p.map(x=>`${x.author}: ${x.text}`).join('  ·  '):'No new stories tonight.',[]);}
function furnUpdate(dt){const rb=FURN.rb;if(rb){const gd=Math.hypot(goose.pos.x-rb.g.position.x,goose.pos.z-rb.g.position.z);if(gd<1.6){rb.flee=2;}rb.a+=dt*(rb.flee>0?2.5:.6);rb.flee-=dt;const sp=rb.flee>0?2.2:.5;rb.g.position.x+=Math.sin(rb.a)*sp*dt;rb.g.position.z+=Math.cos(rb.a*1.3)*sp*dt;rb.g.position.x=clamp(rb.g.position.x,NX(-7),NX(-1.5));rb.g.position.z=clamp(rb.g.position.z,NZ(-3),NZ(3));rb.g.rotation.y=rb.a;
  if(gd<1.6&&G.t>(G.rbT||0)){G.rbT=G.t+12;toast(pick(['<em>The Roomba.</em>You chased it. Neither of you won.','<em>The Roomba.</em>It bumped into you. You honked. It apologized, in beeps.']));}}
 if(SAVE.furn.includes('speaker')&&AC&&G.t>(G.spkT||0)&&Math.hypot(goose.pos.x-NEST.x,goose.pos.z-NEST.z)<12){G.spkT=G.t+rand(35,60);toast('<em>Smart speaker</em>“Sorry, I didn’t catch that.”');}
 if(SAVE.nest>=3&&!SHELDON.follow){SHELDON.home.set(NX(-3.6),0,NZ(2.2));}
 if(NESTG[3]&&NESTG[3].children[1]){NESTG[3].children[0].visible=!SAVE.lien;NESTG[3].children[1].visible=!SAVE.lien;}}
/* ---------- dinner party ---------- */
const PARTY={t:0,saved:null};
function hostParty(){if(PARTY.t>0)return;if(!spend(20))return;PARTY.t=45;const crew=WILD.filter(a=>a.crew).concat(FRIENDS);PARTY.saved=crew.map(a=>[a,a.home.clone()]);
 crew.forEach((a,i)=>{const an=i/crew.length*Math.PI*2;const x=FPX('table',-6.5,-1.5)+Math.cos(an)*1.8,z=FPZ('table',-6.5,-1.5)+Math.sin(an)*1.5;a.home.set(x,0,z);a.pos.set(x+rand(-1,1),0,z+rand(-1,1));if(a.wp)a.wp={x,z};puff(V(a.pos.x,.4,a.pos.z),4,0xffffff);});
 toast('<em>Dinner party.</em>The crew is here. Bev brought a casserole.');post('Westhaven Neighbors (Admin)','There is a dinner party at the goose’s nest. A cow is there. Nobody invited the cow. The cow invited itself.');for(const q of qActive('party'))qProgress(q,1);}
function partyUpdate(dt){if(PARTY.t<=0)return;PARTY.t-=dt;if(Math.random()<dt*.5){const a=pick(PARTY.saved)[0];sayText(a,pick(['*eats bread off the floor*','Pass the bread. The floor bread.','This is the best night of my life. — Pistachio','I brought wine. It’s pond water. — Bev','Moo. (Thank you for having me.)','*chitters with mouth full*']));}
 if(dist(goose.pos,V(FPX('table',-6.5,-1.5),0,FPZ('table',-6.5,-1.5)))<5){LF.hunger=Math.min(100,LF.hunger+dt*1.5);}
 if(PARTY.t<=0){for(const [a,h] of PARTY.saved)a.home.copy(h);PARTY.saved=null;buff('party',600);toast('<em>Party’s over.</em>Everyone went home.');}}
/* ---------- Burger Barn shift ---------- */
const SHIFT={on:false,t:0,served:0,scared:0,cust:null,pool:[]};
for(let i=0;i<3;i++){const h=makeHuman({skin:pick([0xf2d0b5,0xc68b59,0x8a5a3c,0xe0b18f]),shirt:pick([0x2e86c1,0xc0392b,0x27ae60,0x8e44ad,0xf1c40f]),pants:pick([0x2b2b2b,0x3e5f9a,0x5a4a3a]),hair:pick([0x1a1410,0x6b4a2f,0xb5651d,0xd8d8d8])});h.g.visible=false;SHIFT.pool.push({h,pos:V(),rot:0,spd:0,name:'Customer',h2:1.9,sayCD:0,bubbleT:0,state:'in'});}
const WINDOW={x:86.2,z:-9};
function startShift(){SHIFT.on=true;SHIFT.t=50;SHIFT.served=0;SHIFT.scared=0;goose.pos.set(84.8,0,-9);goose.h=Math.PI/2;toast('<em>Shift started.</em>Click to serve customers at the window. 50 seconds.');}
function shiftUpdate(dt){if(!SHIFT.on)return;SHIFT.t-=dt;
 for(const c of SHIFT.pool){if(!c.h.g.visible)continue;let tx,tz;if(c.state==='in'){tx=WINDOW.x+.6;tz=WINDOW.z;}else{tx=89;tz=-34;}walk(c,tx,tz,c.state==='flee'?4.5:2.3,dt);c.h.g.position.copy(c.pos);c.h.g.rotation.y=c.rot;animHuman(c.h,dt,c.spd>.2?'walk':'idle',c.spd,G.t);
  if(c.state==='in'&&Math.hypot(c.pos.x-tx,c.pos.z-tz)<.5){c.rot=-Math.PI/2;if(c.sayCD<=0){sayText(c,pick(['Can I get a number 4, no pickles?','Just a coffee, thanks.','Two cheeseburgers and a large fry.','Is the ice cream machine working?']));c.sayCD=99;}}
  if(c.state!=='in'&&Math.hypot(c.pos.x-89,c.pos.z+34)<1.5){c.h.g.visible=false;}}
 if(!SHIFT.pool.some(c=>c.h.g.visible&&c.state==='in')&&SHIFT.t>4&&G.t>(SHIFT.next||0)){const c=SHIFT.pool.find(c=>!c.h.g.visible);if(c){c.h.g.visible=true;c.state='in';c.pos.set(88.6,0,-19);c.sayCD=0;SHIFT.next=G.t+1.5;}}
 if(SHIFT.t<=0){SHIFT.on=false;for(const c of SHIFT.pool)c.h.g.visible=false;const pay=Math.max(0,SHIFT.served*careerRate()-2);SAVE.shifts+=SHIFT.served;addCash(pay,'Paycheck');for(const q of qActive('shift'))if(SHIFT.served>=3)qProgress(q,1);
  showDlg('Gus · Burger Barn',`${SHIFT.served} served${SHIFT.scared?`, ${SHIFT.scared} walked off`:''}. ${SHIFT.scared?'We’ve had complaints about the honking.':'Good shift.'} Here’s your pay: $${pay}. That’s after the $2 uniform deduction.`+careerReview(),[]);
  if(SAVE.shifts>=10&&!SAVE.eotm){SAVE.eotm=1;post('Burger Barn','Our Employee of the Month is a goose. We were not consulted. We are proud anyway.');}}}
function shiftServe(){if(!SHIFT.on)return false;const c=SHIFT.pool.find(c=>c.h.g.visible&&c.state==='in'&&Math.hypot(c.pos.x-WINDOW.x-.6,c.pos.z-WINDOW.z)<1.2);if(!c){goose.peckT=.25;return true;}c.state='out';SHIFT.served++;sayText(c,pick(['Thanks.','Have a good one.','Wait, I didn’t get a straw.']),true);sTone(null,880,1100,.08,'sine',.1);goose.peckT=.3;return true;}
function shiftHonk(){if(!SHIFT.on)return;for(const c of SHIFT.pool)if(c.h.g.visible&&c.state==='in'&&dist(c.pos,goose.pos)<6){c.state='flee';SHIFT.scared++;sayText(c,pick(['I JUST WANTED FRIES!','NOPE.','I’m calling corporate!']),true);}}
/* ---------- the gym (Bessie spots you), the spa, therapy ---------- */
const GYM={x:-86,z:72,on:false,t:0,reps:0};{const g=new THREE.Group();g.position.set(GYM.x,0,GYM.z);scene.add(g);box(1.6,.35,.5,M(0x2a2a2a),0,.3,0,g);box(1.9,.05,.05,M(0xb8bec4,{metalness:.8}),0,1,.0,g);for(const s of [-1,1]){cyl(.25,.25,.08,M(0x111111),s*.85,1,0,g,14).rotation.z=Math.PI/2;box(.06,1,.06,M(0x555555),s*.6,.5,-.2,g);}addCol(GYM.x-.8,GYM.x+.8,GYM.z-.25,GYM.z+.25,.48);
 const t=signTex('BESSIE’S BARNYARD GYM','#2a2a2a','#f2c230',1024,150,'900 86px Impact, Arial');const p=mesh(new THREE.PlaneGeometry(3,.45),new THREE.MeshStandardMaterial({map:t}),GYM.x,1.9,GYM.z-.6,scene,false);box(.06,1.9,.06,M(0x5a4a3a),GYM.x-1.4,.95,GYM.z-.62);box(.06,1.9,.06,M(0x5a4a3a),GYM.x+1.4,.95,GYM.z-.62);}
function gymStart(){GYM.on=true;GYM.t=10;GYM.reps=0;goose.pos.set(GYM.x,0,GYM.z+.9);goose.h=Math.PI;toast('<em>Bench press.</em>Mash Space. 10 seconds.');const b=WILDID.bessie;if(b)sayText(b,'I’ve got you. Spiritually.',true);}
function gymFlap(){GYM.reps++;skXP('strength',.7);skXP('stamina',.35);goose.wingsT=.3;sTone(null,200+GYM.reps*8,220+GYM.reps*8,.05,'triangle',.06);puff(V(goose.pos.x,1,goose.pos.z),1,0xffffff);if(GYM.reps%5===0){const b=WILDID.bessie;if(b)sayText(b,pick(['Light weight. Philosophically.','Feel the burn. The burn is a construct.','Moo! (That means “one more”.)']),true);}}
function gymUpdate(dt){if(!GYM.on)return;GYM.t-=dt;goose.speed=0;if(GYM.t<=0){GYM.on=false;LF.hunger-=12;LF.energy-=10;if(GYM.reps>=15){buff('swole',300);showDlg('Bessie','That was '+GYM.reps+' reps. You are now swole. Being swole is temporary. Like everything. Moo.',[]);}else showDlg('Bessie',`${GYM.reps} reps. That’s not lifting. That’s waving.`,[]);}}
const SPA={x:124.5,z:-86};
function spaDlg(){showDlg('The Westhaven Inn · Day Spa','Full treatment: mud bath, massage, cucumber eye mask. $30.',[[`Treat yourself ($${priceOf(30)})`,()=>{if(!spendCash(30,'The spa'))return;const f=$('fade');f.style.opacity=1;setTimeout(()=>{f.style.opacity=0;LF.hyg=100;LF.energy=Math.min(100,LF.energy+30);LF.hunger=Math.min(100,LF.hunger+12);buff('relaxed',600,true);showDlg('Day Spa','They placed cucumber slices over your eyes. You ate them. They placed two more. You ate those too. Treatment complete.',[]);},900);}]]);}
const THERAPY=['“I want revenge on a swan.” The owl writes something down. You lean over to see. It says “honk.”','“My lawyer keeps making my sentences longer.” “And how does that make you feel?” You honk. The owl writes “honk.”','“I think my friends are hiding something.” The owl pauses. Writes “honk.” Underlines it twice.','“I can’t do laundry.” “Nobody can, really.” He writes “honk.”','You lie on the couch and say nothing for 45 minutes. The owl says this is a breakthrough. He wrote “honk.”'];
function therapyDlg(a){showDlg('Dr. Featherstone · Licensed Therapist','Please. Lie down. Tell me what’s been on your mind. Sessions are 20 bread. I take cash, bread, and shiny objects.',[[`Have a session (${priceOf(20)} bread)`,()=>{if(!spend(20))return;setTimeout(()=>{showDlg('Therapy',pick(THERAPY)+' “We’re out of time.”',[]);buff('therapy',900,true);},60);}]]);}
wildActor({id:'featherstone',name:'Dr. Featherstone',sp:'owl',at:[43.5,9.5],giver:true,therapist:true,r:.4,h2:1.1,bio:'Therapist. Owl. Has a fainting couch.'});WILDID.featherstone=WILD[WILD.length-1];
/* ---------- gas & the car wash ---------- */
const PUMPS=[[104,-92],[110,-92],[116,-92]];const WASHBAY={x0:97,x1:103,z0:-110,z1:-102};
{const g=new THREE.Group();scene.add(g);for(const x of [WASHBAY.x0,WASHBAY.x1])for(const z of [WASHBAY.z0,WASHBAY.z1])box(.3,4,.3,M(0x2c5fa8),x,2,z,g);box(6.3,.4,8.3,M(0x2c5fa8),100,4.1,-106,g);
 for(const s of [-1,1])for(const z of [-108,-104]){const br=cyl(.5,.5,3,M(0x3fa9f5,{roughness:1}),100+s*2.4,1.6,z,g,10);g.userData['b'+s+z]=br;}const t=signTex('SUDS-N-GO CAR WASH','#2c5fa8','#ffffff',1024,150,'900 90px Impact, Arial');mesh(new THREE.PlaneGeometry(5,.6),new THREE.MeshStandardMaterial({map:t}),100,3.6,-101.8,g,false);WASHBAY.g=g;}
function fuelInit(c){if(c.fuel===undefined)c.fuel=c.lr?100:c.parked?rand(25,90):rand(35,100);}
function carLifeUpdate(dt){const c=DRV.car;if(!c)return;fuelInit(c);if(c.two&&c.type==='bike'){c.fuel=100;}
 else{c.fuel=Math.max(0,c.fuel-dt*.32*clamp(Math.abs(c.sp)/12,.15,1.6));if(c.fuel<=0){c.sp=clamp(c.sp,-2,2);if(c.vel)c.vel.multiplyScalar(Math.exp(-1.5*dt));if(!c.emptyT||G.t>c.emptyT){c.emptyT=G.t+8;toast('<em>Out of gas.</em>Refuel at the Gas-N-Go, or find another car.','bad');}}}
 for(const [px,pz] of PUMPS)if(Math.hypot(c.pos.x-px,c.pos.z-pz)<3.8&&Math.abs(c.sp)<1&&c.fuel<99&&!c.two){if(!G.fuelMsg||G.t-G.fuelMsg>20){G.fuelMsg=G.t;toast('<em>Filling up.</em>Dottie is pumping your gas.');}const add=Math.min(100-c.fuel,dt*20);const cost=add/8;if(SAVE.cash>=cost){c.fuel+=add;G.fuelDebt=(G.fuelDebt||0)+cost;if(G.fuelDebt>=1){SAVE.cash-=Math.floor(G.fuelDebt);G.fuelDebt-=Math.floor(G.fuelDebt);}}else if(!G.fuelNo||G.t-G.fuelNo>15){G.fuelNo=G.t;toast('<em>Dottie</em>“We don’t take bread. It’s bread. It’s not money.”','bad');}}
 const inBay=c.pos.x>WASHBAY.x0&&c.pos.x<WASHBAY.x1&&c.pos.z>WASHBAY.z0&&c.pos.z<WASHBAY.z1;if(inBay&&!c.inBay){c.inBay=true;if(SAVE.biz.wash||SAVE.cash>=5){if(!SAVE.biz.wash)SAVE.cash-=5;c.dmg=Math.max(0,(c.dmg||0)-40);carRepair(c);for(let i=0;i<14;i++)puff(V(c.pos.x+rand(-1.5,1.5),rand(.5,2.5),c.pos.z+rand(-2,2)),1,0xbfe6ff);toast('<em>Car wash.</em>$5. Exterior wash.');}else toast('<em>Car wash.</em>$5. Not enough cash.');}if(!inBay)c.inBay=false;
 if(WASHBAY.g)for(const k in WASHBAY.g.userData)WASHBAY.g.userData[k].rotation.y+=dt*(inBay?14:2);}
/* ---------- driver's license ---------- */
function licenseHTML(){const photo=`<svg viewBox="0 0 70 88" width="70" height="88"><rect width="70" height="88" fill="#b9c6d2"/><path d="M8 88 C10 62 22 54 30 50 C27 40 26 30 30 22 C34 13 46 12 50 20 C52 24 52 28 50 31 L58 33 L50 37 C46 42 44 48 46 54 C56 58 62 70 62 88 Z" fill="#f4f2ec" stroke="#cfcac0"/><path d="M50 31 L60 33 L50 36 Z" fill="#e8892a"/><circle cx="44" cy="25" r="1.8" fill="#111"/></svg>`;
 return `<div class="lic"><div class="lh">WESTHAVEN DEPARTMENT OF MOTOR VEHICLES · DRIVER LICENSE</div><div class="lb"><div class="lp">${photo}</div><div><b>DL</b> G 418-226-0917<br><b>LN</b> GOOSE<br><b>FN</b> —<br><b>ADDRESS</b> 1 POND RD, WESTHAVEN<br><b>DOB</b> 04/11/2019 · <b>SEX</b> M<br><b>HGT</b> 2'-09" · <b>WGT</b> 11 LB · <b>EYES</b> BRN<br><b>CLASS</b> D · <b>END</b> M · <b>RESTR</b> B<br><b>ISS</b> 06/02/2024 · <b>EXP</b> 04/11/2029<br><b>DONOR</b> ♥</div></div><div style="font-size:10px;opacity:.6;margin-top:6px">END M: MOTORCYCLE · RESTR B: CORRECTIVE LENSES</div></div>`;}
/* ---------- the Life tab & HUD ---------- */
function lifeHud(){const bar=(id,v)=>{const e=$(id);if(e){e.style.width=clamp(v,0,100)+'%';e.style.background=v<25?'#e74c3c':v<50?'#f2c230':'#7ed97e';}};bar('n_h',LF.hunger);bar('n_e',LF.energy);bar('n_y',LF.hyg);
 const m=moodVal();const bf=Object.keys(BUFF).filter(k=>BUFF[k]>0&&BUFFN[k]).map(k=>BUFFN[k]);const c=DRV.car;
 $('moodl').textContent=`Mood: ${MOODN(m)}`+(bf.length?' · '+bf.join(', '):'');$('vibel').textContent=`Outfit: ${VIBE.name}`+(c&&!c.two?` · Fuel ${Math.round(c.fuel||0)}%`:'')+(LF.hyg<30?' · You stink':'');}
function renderLifeTab(){$('lifep').onclick=e=>{if(e.target.closest('[data-lifemag]')){toggleTab();setTimeout(()=>catalogDlg(0),60);}else if(e.target.closest('[data-lifemail]')){toggleTab();setTimeout(()=>mailOldDlg(0),60);}};const m=moodVal();const dirt=Object.keys(SAVE.equip).filter(k=>SAVE.equip[k]).map(k=>{const w=WARD.find(x=>x.id===k)||{name:k};const d=Math.min(100,Math.round(SAVE.dirt[k]||0));return `${esc(w.name)}${SAVE.shrunk[k]?' (shrunk)':''}${SAVE.pinked[k]?' (pink)':''}: ${d>=100?'<b style="color:#e74c3c">FILTHY, bonus off</b>':d+'% dirty'}`;}).join('<br>')||'Nothing equipped.';
 $('lifep').innerHTML=`<div class="mi"><h4>How you’re doing</h4><p>Hunger ${Math.round(LF.hunger)} · Sleep ${Math.round(LF.energy)} · Hygiene ${Math.round(LF.hyg)} · Mood: <b>${MOODN(m)}</b> (${Math.round(m)})</p><div class="rw">Eat food (R), sleep in your nest (Z), bathe at a birdbath or the spa. Good mood: +25% bread from chaos. Bad mood: you honk on your own.</div></div>
 <div class="mi"><h4>Outfit: ${esc(VIBE.name)}</h4><p>${esc(VIBE.txt)}</p><div class="rw">Prices ×${priceMul().toFixed(2)} · Attention ×${attnMul().toFixed(2)}</div></div>
 <div class="mi"><h4>Laundry</h4><p>${dirt}</p><div class="rw">${SAVE.furn.includes('washer')?'Washer is at your nest (T).':'Buy a washer & dryer from the NESTIA catalog (your mailbox).'}</div></div>
 <div class="mi"><h4>Mail & bills</h4><p>${SAVE.mail.length} unread · ${SAVE.unpaid.length} unpaid${SAVE.lien?' · LIEN ON YOUR HOT TUB':''}</p><div class="rw">Bills are paid in cash. Mailbox is next to your nest. Jury duty and taxes show up in your side quests and are handled at City Hall.</div><button class="btn" style="margin-top:8px;padding:6px 12px;min-height:0" data-lifemag="1">Read the NESTIA catalog</button> <button class="btn" style="margin-top:8px;padding:6px 12px;min-height:0" data-lifemail="1">Old mail (${(SAVE.mailOld||[]).length})</button></div>
 <div class="mi"><h4>Around town</h4><p>Park benches: sit (Z) and feed pigeons (Click). Burger Barn drive-thru window: work a shift (T). Bessie’s Barnyard Gym at the farm (T). Westhaven Inn spa (T at the motel door). Dr. Featherstone, therapist, outside the office tower (T). Gas-N-Go: park at a pump to refuel. Suds-N-Go car wash: drive through.</div></div>${licenseHTML()}`;}
/* ---------- glue ---------- */
function lifeTalk(){if(INSIDE||G.prison)return false;const g=goose.pos;
 if(Math.hypot(g.x-MAILBOX.x,g.z-MAILBOX.z)<1.8){mailboxDlg();return true;}
 if(SAVE.furn.includes('washer')&&Math.hypot(g.x-FPX('washer',-6.8,3.8),g.z-FPZ('washer',-6.8,3.8))<2.2){laundryDlg();return true;}
 if(SAVE.furn.includes('tv')&&Math.hypot(g.x-FPX('tv',-7.6,.6),g.z-FPZ('tv',-7.6,.6))<2){tvDlg();return true;}
 if(SAVE.furn.includes('table')&&Math.hypot(g.x-FPX('table',-6.5,-1.5),g.z-FPZ('table',-6.5,-1.5))<2.2){showDlg('Dining table','Host a dinner party for the crew? Costs 20 bread in floor bread.',[['Host a dinner party',hostParty],['Not tonight',()=>{}]]);return true;}
 if(Math.hypot(g.x-WINDOW.x,g.z-WINDOW.z)<3&&!SHIFT.on){{const gq=NPCS.find(n=>n.id==='gus');if(SAVE.met.gus&&gq&&qWants(gq)){giverTalk(gq);return true;}}showDlg('Gus · Burger Barn',(SAVE.met.gus?'':(SAVE.met.gus=1,scriptTx(CHAT.gus.first)+'\n\n'))+gusIntro(),[['Clock in',startShift],[DELIV.on?'(You’re already on a delivery)':'Do a delivery run ($12 + tips)',()=>{if(!DELIV.on)deliveryStart();}],['Rob the drive-thru',()=>robStore('burger',NPCS.find(n=>n.id==='gus')||{name:'Gus',pos:goose.pos})],['No thanks',()=>{}]]);return true;}
 if(Math.hypot(g.x-GYM.x,g.z-GYM.z)<2.2&&!GYM.on){gymStart();return true;}
 if(Math.hypot(g.x-SPA.x,g.z-SPA.z)<2.6){spaDlg();return true;}
 if(Math.hypot(g.x-120,g.z-(-55))<5){cityHallTalk();return true;}
 return false;}
function lifePeck(){if(sbPeck())return true;if(BENCH){tossCrumb();return true;}if(SHIFT.on&&shiftServe())return true;if(knockMug())return true;if(tryPickpocket())return true;return false;}
function lifeSit(){if(BENCH){BENCH=null;goose.sit=false;goose.pos.y=.5;return true;}const b=benchNear();if(b&&!goose.air){sitBench(b);return true;}return false;}
function lifePrompt(){if(INSIDE||G.prison||DRV.car)return null;const g=goose.pos;if(BENCH)return '<span class="kbd">Click</span> Toss a crumb (1 bread) · <span class="kbd">Z</span> Stand up';if(SHIFT.on)return `<span class="kbd">Click</span> Serve · ${Math.ceil(SHIFT.t)}s left · ${SHIFT.served} served`;if(GYM.on)return `<span class="kbd">Space</span> LIFT · ${GYM.reps} reps · ${Math.ceil(GYM.t)}s`;
 if(benchNear())return '<span class="kbd">Z</span> Sit on the bench (feed pigeons)';if(Math.hypot(g.x-MAILBOX.x,g.z-MAILBOX.z)<1.8)return `<span class="kbd">T</span> Check the mail${SAVE.mail.length?` (${SAVE.mail.length} new)`:''}`;
 if(SAVE.furn.includes('washer')&&Math.hypot(g.x-FPX('washer',-6.8,3.8),g.z-FPZ('washer',-6.8,3.8))<2.2)return WASH.state==='idle'?'<span class="kbd">T</span> Do laundry (badly)':`Laundry running · ${Math.ceil(WASH.t)}s`;
 if(FURN.mug&&Math.hypot(g.x-FURN.mug.position.x,g.z-FURN.mug.position.z)<1.4&&!FURN.mug.userData.down)return '<span class="kbd">Click</span> Knock your coffee off the table';
 if(SAVE.furn.includes('tv')&&Math.hypot(g.x-FPX('tv',-7.6,.6),g.z-FPZ('tv',-7.6,.6))<2)return '<span class="kbd">T</span> Watch the local news';if(SAVE.furn.includes('table')&&Math.hypot(g.x-FPX('table',-6.5,-1.5),g.z-FPZ('table',-6.5,-1.5))<2.2)return '<span class="kbd">T</span> Host a dinner party (20 bread)';
 if(Math.hypot(g.x-WINDOW.x,g.z-WINDOW.z)<3)return '<span class="kbd">T</span> Work a shift at Burger Barn';if(Math.hypot(g.x-GYM.x,g.z-GYM.z)<2.2)return '<span class="kbd">T</span> Bench press (Bessie spots you)';if(Math.hypot(g.x-SPA.x,g.z-SPA.z)<2.6)return '<span class="kbd">T</span> Day spa (30 bread)';
 if(Math.hypot(g.x-120,g.z+55)<5)return '<span class="kbd">T</span> City Hall (jury duty, taxes)';const bb=BIRDBATHS.find(b=>Math.hypot(g.x-b.x,g.z-b.z)<1.6);if(bb)return LF.hyg<95?'Hop in to take a bath':'Birdbath (you’re already clean)';return null;}
const BIRDBATHS=[{x:-28.5,z:-35.4}];
function bathTick(dt){for(const b of BIRDBATHS)if(Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)<.7&&goose.pos.y>.7){if(LF.hyg<100){LF.hyg=Math.min(100,LF.hyg+dt*25);if(Math.random()<dt*6)puff(V(b.x,1,b.z),1,0xbfe6ff);if(LF.hyg>=99&&!G.bathMsg){G.bathMsg=1;toast('<em>Bath.</em>You dried off with a hand towel.');}}}else if(LF.hyg<90)G.bathMsg=0;}
function lifeUpdate(dt){lifeTick(dt);pigeonsUpdate(dt);laundryUpdate(dt);furnUpdate(dt);partyUpdate(dt);shiftUpdate(dt);gymUpdate(dt);carLifeUpdate(dt);bathTick(dt);if(BENCH){if(!goose.sit)BENCH=null;else{goose.pos.set(BENCH.x,.5,BENCH.z);goose.speed=0;}}}
// new quests for new things
QUESTS.push({id:'g4',g:'gloria',t:'Feed the Birds',a:'Sit on a park bench and feed my people. Fifteen crumbs. You’ll get hungry. You’re a bird too. Push through.',d:'My people are fed. You are hungry. That’s the circle of life.',type:'feed',p:{n:15},r:30},
 {id:'b3',g:'bev',t:'Housewarming',a:'Nice nest. Now act like you live there. Buy a dining table from the catalog and host a dinner party. I’ll bring a casserole.',d:'Great party. My casserole was a log. Nobody ate it. Respect.',type:'party',p:{},r:40},
 {id:'w3',g:'whiskers',t:'Employee of the Month',a:'I had a job once. Hated it. You should get one. Work a shift at Burger Barn and serve at least three people.',d:'You have a job. I feel nothing. Thank you.',type:'shift',p:{},r:35},
 {id:'p4',g:'pistachio',t:'SPIN CYCLE',a:'Put a frisbee in a washing machine. I need to know what happens. I NEED TO KNOW.',d:'IT’S CLEAN?! WHAT?! INCREDIBLE!',type:'wash',p:{},r:25});
for(const q of QUESTS.slice(-4))(QBY[q.g]=QBY[q.g]||[]).push(q);

let refuseT=0;function shopAllows(I){if(I===PAWN&&VIBEID==='naked'){if(G.t>refuseT){refuseT=G.t+6;toast('<em>Vic</em>“No shirt, no shoes, no service.”','bad');}return false;}if(I===THREADS&&VIBEID==='naked'&&G.t>refuseT){refuseT=G.t+30;toast('<em>Paulette</em>“Come on in. We can help with that.”');}return true;}

/* =====================================================================
   REAL MONEY (not bread), PICKPOCKETING, ROBBERIES, THE BANK, AND THUMBS
   ===================================================================== */
if(SAVE.cash===undefined)SAVE.cash=0;
function addCash(n,why,quiet){n=Math.round(n);if(!n)return;SAVE.cash=Math.max(0,SAVE.cash+n);persist();const w=$('wallet');if(w){w.classList.remove('pop');void w.offsetWidth;w.classList.add('pop');}if(!quiet&&n>0)toast(`<em>+$${n}</em>${esc(why||'')}`);if(n>0){sTone(null,1200,1600,.06,'square',.06);setTimeout(()=>sTone(null,1600,2000,.06,'square',.06),70);}}
const BREADNO=['We don’t accept bread.','Cash or card only.','I can’t take that. That’s bread.','Sorry. Cash or card.'];
function spendCash(n,who){n=Math.round(n*(EQ('pocketsquare')?.85:1)*priceMul());if(SAVE.cash>=n){SAVE.cash-=n;persist();sTone(null,520,390,.12,'square',.08);return true;}
 if(SAVE.bread>=n)toast(`<em>${esc(who||'The cashier')}</em>“${pick(BREADNO)}”`,'bad');else toast(`<em>Not enough cash.</em>You need $${n}. You have $${SAVE.cash}.`,'bad');return false;}
/* ---------- thumbs ---------- */
const THUMBGAG={};function thumbs(k,txt){THUMBGAG[k]=1;}
/* ---------- pickpocketing ---------- */
function tryPickpocket(){if(goose.holding||DRV.car||G.prison||INSIDE)return false;const f=fwd();let best=null,bd=1.5;
 for(const n of NPCS){if(n.active===false||n.state==='hurt'||n.state==='chase')continue;const dx=n.pos.x-goose.pos.x,dz=n.pos.z-goose.pos.z,d=Math.hypot(dx,dz);if(d>bd)continue;if((dx*f.x+dz*f.z)/(d||1)<.3)continue;best=n;bd=d;}
 if(!best)return false;const n=best;goose.peckT=.3;
 if(n.role==='kid'){toast('<em>No.</em>You can’t pickpocket a child.');return true;}
 if(G.t<(n.pickT||0)){sayText(n,'You already got me. I have nothing left. Except my dignity. Don’t.',true);return true;}n.pickT=G.t+150;
 const nf={x:Math.sin(n.rot),z:Math.cos(n.rot)};const behind=((goose.pos.x-n.pos.x)*nf.x+(goose.pos.z-n.pos.z)*nf.z)<-.1;
 let ch=(behind?.6:.12)+(goose.crouch?.2:0)+(n.sit?.1:0)+(VIBEID==='work'?.08:0)-(LF.hyg<30?.25:0)-(VIBEID==='criminal'?.15:0)+skLv('stealth')*.025;
 if(Math.random()<ch){skXP('stealth',4);const cash=Math.round(rand(4,26)*(['shopper','neighbor'].includes(n.role)?1.4:1)*(n.id==='gary'||n.id==='barbara'?2:1));const o=addObj('wallet',`${n.name}’s wallet`,goose.pos.x,.5,goose.pos.z,'none',{cash,from:n.name});o.heldBy=goose;o.rest=false;goose.holding=o;if(o.qid)sqGrab(o);sPop();
  toast('<em>Wallet.</em>You can’t get it open. Rocco might be able to.');chaos(4,null);for(const q of qActive('pick'))qProgress(q,1);}
 else{n.annoy+=4;n.sayCD=0;sayText(n,behind?pick(['Did that goose just… reach into my pocket?!','HEY. That’s my pocket!','Excuse me. EXCUSE me.']):pick(['I can SEE you. You’re right in front of me.','That’s not how pickpocketing works, goose.']),true);chaos(6,`Botched pickpocketing ${n.name}`,n.pos);if(!n.sit)startChase(n,'shoo');}
 return true;}
function openWallet(helper){const o=goose.holding;dropHeld(true);o.gone=true;o.mesh.visible=false;const fee=Math.round(o.cash*.2);const extra=pick(['a library card','a photo of somebody’s cat','a coupon for 10% off gutters','a receipt for one (1) banana','a punch card for Sunny’s Diner, one punch from free','a tiny picture of the Mayor','a gift card to a store that closed in 2009']);
 sayText(helper,'*opens it*',true);showDlg(helper.name,`${helper.name} opens the wallet. Inside: $${o.cash}, ${extra}, and some lint. He keeps $${fee}.`,[[`Take $${o.cash-fee}`,()=>addCash(o.cash-fee,'From '+o.from+'’s wallet')]]);}
/* ---------- the phone ---------- */
function vicBuyOpts(){const o=[];if(!SAVE.phone)o.push([`Buy a burner phone ($${priceOf(35)})`,()=>{if(!spendCash(35,'Vic')){return;}SAVE.phone=1;persist();toast('<em>Burner phone.</em>Press P to use it.');}]);o.push(['Rob the register',()=>robStore('pawn',VIC)]);return o;}
function phoneUse(){if(G.prison){toast('<em>No phone.</em>It was confiscated at intake.');return;}if(!SAVE.phone){toast('<em>No phone.</em>Vic at the Pawn & Loan sells burners.');return;}
 if(!SAVE.phoneUnlocked){SAVE.phoneUnlocked=1;persist();return showDlg('Your phone','Face ID failed. Try again. Face ID failed. Enter passcode. You enter 1-1-1-1 with your beak. It works.',[['Open contacts',()=>setTimeout(phoneUse,60)]]);}
 showDlg('Contacts','Recent calls: none.',[
  ['Rocco',()=>{ROCCO.pos.set(goose.pos.x+rand(-2,2),0,goose.pos.z+2.5);ROCCO.carryObj=null;if(!ROCCO.follow){ROCCO.follow=true;const used=FRIENDS.filter(f=>f.follow&&f!==ROCCO).map(f=>f.slot);ROCCO.slot=[0,1,2].find(s=>!used.includes(s))||0;}puff(V(ROCCO.pos.x,.4,ROCCO.pos.z),6,0x888888);sayText(ROCCO,'*chitters*',true);}],
  [`Sunny’s Pizza ($${priceOf(12)})`,()=>{if(!spendCash(12,'Sunny’s Pizza'))return;toast('<em>Order placed.</em>Estimated delivery: 15 seconds.');setTimeout(()=>{if(G.prison)return;const f=fwd();const o=addObj('pizza','Delivery pizza',goose.pos.x+f.x*1.5,0,goose.pos.z+f.z*1.5,'none',{food:true});o.rest=false;o.vel.set(0,2,0);toast('<em>Delivery.</em>The driver set it on the ground and left quickly.');},15000);}],
  ['Lionel Pemberton, Esq.',()=>{const c=Math.min(5,SAVE.cash);SAVE.cash-=c;showDlg('Lionel Pemberton, Esq.','“Pemberton Law, please hold.” You are on hold for 40 minutes. The call drops. You are billed $5 for the call.',[]);}],
  ['Mom',()=>{buff('party',180,true);showDlg('Mom','She honked. You honked. Neither of you said anything else. It was nice.',[]);}],
  ...sbContacts(),['Text Gloria',()=>{showDlg('Messages','You: hhhhhhhhhhhh\nGloria: lol same',[]);}],
  ['911',()=>{chaos(15,'Prank-called 911',goose.pos);showDlg('911','“911, what’s your emergency?” You honk. “Ma’am?” You honk again. “A unit has been dispatched to your location.”',[]);}]]);}
/* ---------- robbery ---------- */
const ROBBED={};const ROBPAY={pawn:[40,110],threads:[30,90],burger:[15,45],gas:[25,70],bank:[120,260]};const ROBNAME={pawn:'the Pawn & Loan',threads:'Feathers & Threads',burger:'Burger Barn',gas:'the Gas-N-Go',bank:'Westhaven Savings & Loan'};
function robStore(id,clerk){setTimeout(()=>robStoreNow(id,clerk),60);}
function robStoreNow(id,clerk){if(ownRob(id,clerk))return;if(ROBBED[id]===G.day){showDlg(clerk.name,'We were already robbed today. By you. We’re closed.',[]);return;}
 if(Math.random()<.22){ROBBED[id]=G.day;showDlg(clerk.name,pick(['No. You’re a goose. Go home.','I’m not giving money to a goose. Go home.','…No. Go home, goose.','I’m on my break. Also you’re a goose. Go home.']),[]);return;}
 const masked=EQ('robbermask');const amt=Math.round(rand(...ROBPAY[id]));ROBBED[id]=G.day;
 showDlg(clerk.name,masked?pick(['Okay. Okay. Take it. Please don’t hurt anyone.','Here. That’s everything in the drawer.','Take it. I’m not paid enough for this.']):pick(['You’re the one from the news. …Here. Just take it.','Okay. Here. You know there’s a camera right there, right?']),
  [[`Take the $${amt}`,()=>{addCash(amt,'Robbed '+ROBNAME[id]);robHeat(id,masked);}]]);}
function robHeat(id,masked){const big=id==='bank';chaos(masked?35:50,`Robbed ${ROBNAME[id]}`,goose.pos);G.menace=Math.max(G.menace,masked?(big?72:40):(big?110:62));for(const q of qActive('rob'))if(!q.p.id||q.p.id===id)qProgress(q,1);
 if(!masked){toast('<em>On camera.</em>Security footage got a clear look at you.','bad');post('Westhaven PD',`${ROBNAME[id]} was robbed. Security footage clearly shows the suspect. It is the goose. Anyone with information should contact Westhaven PD.`);}
 else post('Westhaven PD',`${ROBNAME[id]} was robbed by a masked suspect. Witnesses describe the suspect as approximately two feet tall.`);}
/* ---------- the bank ---------- */
{const bg=new THREE.Group();scene.add(bg);bldg(bg,72,86,-89,-77,7,0xd8d2c6,{map:TX.concrete,sign:'WESTHAVEN SAVINGS & LOAN',signBg:'#1d2b44',label:'BANK'});for(let i=0;i<4;i++)cyl(.35,.4,6.4,M(0xf4f1ea),73.5+i*3.4,3.2,-76.6,bg,10);mergeStatic(bg);
 try{const g=base.getContext('2d');g.fillStyle='#b9b2a4';g.fillRect((72+MAPO)*MAPK,(-89+MAPO)*MAPK,14*MAPK,12*MAPK);g.font='bold 20px Inter, Arial';g.fillStyle='rgba(255,255,255,.8)';g.textAlign='center';g.fillText('BANK',(79+MAPO)*MAPK,(-83+MAPO)*MAPK+7);}catch(e){}}
const ATM={x:76,z:-76.4};box(.7,1.5,.5,M(0x3a4048,{metalness:.5}),ATM.x,.75,ATM.z+.1);box(.5,.3,.02,new THREE.MeshStandardMaterial({color:col(0x2ec4ff),emissive:col(0x2ec4ff),emissiveIntensity:.6}),ATM.x,1.15,ATM.z-.16,scene,false);addCol(ATM.x-.35,ATM.x+.35,ATM.z-.15,ATM.z+.35,1.5);
const BANK=interior('bank',{name:'Westhaven Savings & Loan',kind:'shop',door:{x:83.2,z:-76.4},out:{x:83.2,z:-74.8,h:0}});
const VAULT={open:false,day:-1,crack:0,loot:[]};
{const I=BANK;buildRoom(I,14,10,0xe8e4da,0x7a6a5a);furn(I,'counter',-2.5,-1.4);furn(I,'counter',.6,-1.4);furn(I,'table',-4.5,2.6);
 const st=M(0x6f767e,{metalness:.8,roughness:.35});const X=I.X,Z=I.Z;
 box(.3,3.2,3.2,st,X(3.15),1.6,Z(-3.4),I.bg);addCol(X(3),X(3.3),Z(-5),Z(-1.8),6).noStand=true;box(1.2,3.2,.3,st,X(3.6),1.6,Z(-1.95),I.bg);addCol(X(3),X(4.2),Z(-2.1),Z(-1.8),6).noStand=true;box(1.2,3.2,.3,st,X(6.4),1.6,Z(-1.95),I.bg);addCol(X(5.8),X(7),Z(-2.1),Z(-1.8),6).noStand=true;box(4,.3,3.3,st,X(5),3.3,Z(-3.4),I.bg);
 mergeStatic(I.bg);
 const dg=new THREE.Group();dg.position.set(X(4.2),0,Z(-1.95));scene.add(dg);const dm=M(0x9aa0a6,{metalness:.9,roughness:.25});const d=cyl(1.1,1.1,.3,dm,.8,1.4,0,dg,24);d.rotation.x=Math.PI/2;cyl(.25,.25,.15,M(0x3a3a3a,{metalness:.8}),.8,1.4,-.2,dg,16).rotation.x=Math.PI/2;for(let i=0;i<3;i++){const sp=box(.9,.08,.08,M(0xc8ccd0,{metalness:.9}),.8,1.4,-.25,dg);sp.rotation.z=i*Math.PI/3;}
 VAULT.door=dg;VAULT.col=addCol(X(4.2),X(5.8),Z(-2.1),Z(-1.8),6);VAULT.col.noStand=true;VAULT.x=X(5);VAULT.z=Z(-1.4);}
const TELLER={h:makeHuman({skin:0xc68b59,shirt:0x2c5fa8,pants:0x2b2b2b,hair:0x1a1410,bun:true,glasses:0x111111}),pos:V(BANK.X(-1),0,BANK.Z(-2.7)),rot:0,name:'Gwendolyn',h2:1.9,sayCD:0,bubbleT:0};TELLER.h.g.position.copy(TELLER.pos);
function stockVault(){for(const o of VAULT.loot)if(!o.gone&&!o.heldBy){o.gone=true;o.mesh.visible=false;}VAULT.loot=[];const I=BANK;
 for(const [x,z] of [[4,-3.4],[4.9,-4.2],[5.8,-3.2]])VAULT.loot.push(addObj('moneybag','Bag of money',I.X(x),0,I.Z(z),'none',{cash:Math.round(rand(140,300))}));VAULT.loot.push(addObj('goldbar','Gold bar (bank issue)',I.X(5.6),0,I.Z(-4.5),'none',{}));}
stockVault();
function bankTalk(){const g=goose.pos;
 if(Math.hypot(g.x-VAULT.x,g.z-VAULT.z)<2.2){if(VAULT.open){showDlg('The vault','It’s open.',[]);return true;}
  if(VAULT.crack>0){showDlg('The vault','Rocco is working on the dial.',[]);return true;}
  if(ROCCO.follow&&dist(ROCCO.pos,goose.pos)<10){showDlg('The vault','A combination dial. Rocco cracks his knuckles.',[['“Rocco. Do the thing.”',()=>{VAULT.crack=8;sayText(ROCCO,'*click… click… click…*',true);}]]);return true;}
  showDlg('The vault','A combination dial. You grip it with your beak and turn. It moves one click, then slips back. You try again. One click. It slips back. (Rocco could do this. Call him with P.)',sbVaultOpts());return true;}
 if(dist(TELLER.pos,goose.pos)<3.2){if(SAVE.met.gwendolyn&&storyTalk('gwendolyn'))return true;if(SAVE.met.gwendolyn&&qWants(TELLER)){giverTalk(TELLER);return true;}showDlg('Gwendolyn · Teller',(SAVE.met.gwendolyn?'':(SAVE.met.gwendolyn=1,scriptTx(MEET.gwendolyn)+'\n\n'))+'Welcome to Westhaven Savings & Loan. Do you have an account with us? I’ll just need you to fill out this form, and sign here.',[['Make a deposit (bread)',()=>setTimeout(()=>showDlg('Gwendolyn','Sir, I can’t deposit bread. Please remove it from the slot.',[]),60)],['Rob the teller',()=>robStore('bank',TELLER)]]);return true;}
 return false;}
function vaultUpdate(dt){if(VAULT.crack>0){VAULT.crack-=dt;if(INSIDE===BANK&&ROCCO.follow){walk(ROCCO,VAULT.x-.4,VAULT.z+.6,3,dt);}if(VAULT.crack<=0){VAULT.open=true;VAULT.day=G.day;VAULT.col.h=-1;sNoise(V(VAULT.x,1,VAULT.z),{len:1,type:'lowpass',f:300,vol:.6});sayText(ROCCO,'*cracks it*',true);toast('<em>The vault is open.</em>You can carry one bag at a time.');robHeat('bank',EQ('robbermask'));for(const q of qActive('vault'))qProgress(q,1);}}
 if(VAULT.door)VAULT.door.rotation.y=lerp(VAULT.door.rotation.y,VAULT.open?-1.9:0,1-Math.exp(-2*dt));
 if(VAULT.open&&G.day-VAULT.day>=5&&INSIDE!==BANK){VAULT.open=false;VAULT.col.h=6;stockVault();}
 if(INSIDE===BANK)animHuman(TELLER.h,dt,'idle',0,G.t);
 const o=goose.holding;if(o&&o.kind==='moneybag'&&!INSIDE){const rc=ROCCO.follow&&dist(ROCCO.pos,goose.pos)<8;const fee=rc?Math.round(o.cash*.15):0;dropHeld(true);o.gone=true;o.mesh.visible=false;
  showDlg('Counting',rc?`Rocco counts it. $${o.cash}. He keeps $${fee}.`:`You try to count it. The bills keep sticking to your beak. You give up. It’s $${o.cash}.`,[[`Take $${o.cash-fee}`,()=>addCash(o.cash-fee,'The bank’s money (now yours)')]]);}}
/* ---------- car lots and the parking garage ----------
   Honest Hank's Used Cars and Westhaven Motors (new and luxury) share the empty block in the south-east.
   Cars you buy are yours: no menace for getting in, and Dmitri won't take them. They live in the parking garage next door:
   drive in and stop to store one, or ask the attendant to bring one out. */
const CARMODELS=[
 {id:'rust',lot:'used',name:'1994 Rustbucket',type:'sedan',hex:0x8a6a4a,price:150,perf:.85,blurb:'Runs. Mostly. The radio only gets talk.'},
 {id:'scoot',lot:'used',name:'Zippy Scooter',type:'moped',hex:0x7fd1c7,price:120,perf:1,blurb:'Top speed: brisk walk.'},
 {id:'wagon',lot:'used',name:'Grandpa’s Wagon',type:'suv',hex:0xc9b48a,price:300,perf:.9,blurb:'Smells like butterscotch. Always will.'},
 {id:'work',lot:'used',name:'Work Truck',type:'pickup',hex:0xe8e8e0,price:450,perf:1,blurb:'Has a bed. For hauling. Or napping.'},
 {id:'party',lot:'used',name:'The Party Van',type:'van',hex:0x8e44ad,price:520,perf:.95,blurb:'Shag carpet. Questions not answered.'},
 {id:'comet',lot:'new',name:'Westhaven Comet',type:'sedan',hex:0x2e86c1,price:1200,perf:1.12,blurb:'Brand new. Five-star safety rating. Zero stars for goose-proofing.'},
 {id:'mallard',lot:'new',name:'Mallard SUV',type:'suv',hex:0x1f6e43,price:2100,perf:1.15,blurb:'Seats seven. Honks louder than you.'},
 {id:'thunder',lot:'new',name:'Thunderhonk 900',type:'moto',hex:0xc0392b,price:1800,perf:1.25,blurb:'Wings not included. You have your own.'},
 {id:'gt',lot:'new',name:'Gooseberry GT',type:'sports',hex:0xe84393,price:6500,perf:1.45,blurb:'0 to 60 in a honk.'},
 {id:'limo',lot:'new',name:'Swan Royale Limousine',type:'limo',hex:0x111114,price:9500,perf:1.1,blurb:'Comes with a minibar. The minibar is bread.'},
 {id:'gold',lot:'new',name:'Golden Gander',type:'sports',hex:0xd4a62a,price:22000,perf:1.62,blurb:'Solid gold paint. Not solid gold. We checked.'}];
const LOTS={used:{name:'Honest Hank’s Used Cars',x0:96,x1:118,z0:80,z1:100,sign:'HONEST HANK’S USED CARS',bg:'#c0392b',fg:'#f2c230'},new:{name:'Westhaven Motors',x0:122,x1:146,z0:80,z1:100,sign:'WESTHAVEN MOTORS',bg:'#1d2b44',fg:'#f4f4f4'}};
const PGAR={x0:122,x1:146,z0:103,z1:116,slots:[]};
{const pav=M(0x5a5a58,{roughness:.95});
 for(const k in LOTS){const L=LOTS[k];const g=new THREE.Group();scene.add(g);box(L.x1-L.x0,.04,L.z1-L.z0,pav,(L.x0+L.x1)/2,.02,(L.z0+L.z1)/2,g);
  for(let x=L.x0+3;x<L.x1-1;x+=4)box(.1,.01,4,M(0xf4f4f4),x,.05,L.z0+5,g);
  // a little office / showroom at the back, sign on a pole out front
  const ox=(L.x0+L.x1)/2,oz=L.z1-3.5;if(k==='new'){box(12,4.2,.3,new THREE.MeshStandardMaterial({color:col(0x9fd3e6),transparent:true,opacity:.35,roughness:.05,metalness:.6}),ox,2.1,oz-2.8,g);box(12.4,.3,6.4,M(0xf4f4f4),ox,4.3,oz,g);for(const sx of [-6,6])box(.3,4.2,6,M(0xf4f4f4),ox+sx,2.1,oz,g);box(12,.06,6,M(0xe8e3d8,{roughness:.2}),ox,.06,oz,g);addCol(ox-6.2,ox-5.8,oz-3,oz+3,4.2);addCol(ox+5.8,ox+6.2,oz-3,oz+3,4.2);addCol(ox-6,ox+6,oz+2.8,oz+3.2,4.2);box(12,4.2,.3,M(0xf4f4f4),ox,2.1,oz+3,g);}
  else{box(6,3,4,M(0xe8dcc0),ox,1.5,oz,g);addCol(ox-3,ox+3,oz-2,oz+2,3);for(let i=0;i<14;i++){const f=mesh(new THREE.ConeGeometry(.18,.4,3),M(pick([0xc0392b,0xf2c230,0x2e86c1,0x27ae60])),L.x0+1+i*1.5,3.4-Math.abs(i-7)*.08,L.z0+.6,g,false);f.rotation.x=Math.PI;}box(L.x1-L.x0,.02,.02,M(0x333333),ox,3.6,L.z0+.6,g);}
  for(const sx of [-1,1])cyl(.08,.08,5,M(0x666666),ox+sx*3,2.5,L.z0+1,g,8);const t=signTex(L.sign,L.bg,L.fg,1024,150,`900 ${L.sign.length>20?58:74}px Impact, Arial`);mesh(new THREE.PlaneGeometry(6.4,.94),new THREE.MeshStandardMaterial({map:t}),ox,4.6,L.z0+1.06,g,false).rotation.y=Math.PI;
  BLDR.push([L.x0,L.x1,L.z0,L.z1,0x9a9a96]);}
 // parking garage: two decks you can climb (stairs on the east side), ground level for cars
 {const g=new THREE.Group();scene.add(g);const P=PGAR,cx=(P.x0+P.x1)/2,cz=(P.z0+P.z1)/2,w=P.x1-P.x0,d=P.z1-P.z0,cm=M(0xb8b4aa,{roughness:.9});
  box(w,.05,d,M(0x6a6a66,{roughness:.95}),cx,.03,cz,g);for(const y of [3.2,6.4]){box(w,.3,d,cm,cx,y,cz,g);PLAT.push({x0:P.x0,x1:P.x1,z0:P.z0,z1:P.z1,y:y+.15});for(const zz of [P.z0+.15,P.z1-.15])box(w,1,.2,cm,cx,y+.65,zz,g);}
  for(let x=P.x0+.4;x<P.x1;x+=5.8)for(const z of [P.z0+.4,P.z1-.4]){box(.5,6.6,.5,cm,x,3.3,z,g);addCol(x-.25,x+.25,z-.25,z+.25,6.6);}
  for(let i=0;i<10;i++){const y=.3+i*.32;box(1.4,.18,.6,cm,P.x1+.9,y,P.z0+1+i*.62,g);PLAT.push({x0:P.x1+.2,x1:P.x1+1.6,z0:P.z0+.7+i*.62,z1:P.z0+1.3+i*.62,y:y+.09});}
  const t=signTex('PARKING · RESIDENTS & GEESE','#2c5fa8','#ffffff',1024,140,'900 60px Arial');mesh(new THREE.PlaneGeometry(6,.82),new THREE.MeshStandardMaterial({map:t}),cx,2.5,P.z0-.02,g,false).rotation.y=Math.PI;
  for(let i=0;i<4;i++){const sx=P.x0+3+i*5.6;P.slots.push({x:sx,z:cz+1.5,hd:0});box(.1,.01,4.6,M(0xf4f4f4),sx+2.8,.06,cz+1.5,g);}
  BLDR.push([P.x0,P.x1,P.z0,P.z1,0x8a8478]);}
 occupy(94,148,78,118);}
const DEALER={used:{h:makeHuman({skin:0xe6b08e,shirt:0xf4f4f4,jacket:0xd35400,pants:0x5a4a3a,hair:0x6b4a2f,mustache:0x6b4a2f,tie:0xf2c230,shoes:0x111111}),name:'Honest Hank',lot:'used'},
 new:{h:makeHuman({skin:0x8a5a3c,shirt:0xf4f4f4,jacket:0x1d2b44,pants:0x1d2b44,hair:0x111111,tie:0xc0392b,glasses:0x222222,shoes:0x111111}),name:'Monique (sales)',lot:'new'},
 park:{h:makeHuman({skin:0xf0c9a8,shirt:0xf2c230,pants:0x2b3138,cap:0x2b3138,hair:0x3a2a1e,shoes:0x111111}),name:'Lot attendant',lot:'park'}};
{const at={used:[107,96.5],new:[134,94],park:[147.4,104.2]};for(const k in DEALER){const D=DEALER[k];D.pos=V(at[k][0],0,at[k][1]);D.rot=Math.PI;D.h2=1.9;D.sayCD=0;D.bubbleT=0;D.h.g.position.copy(D.pos);D.h.g.rotation.y=D.rot;}}
// show cars on the lots
const LOTCARS=[];{const spots={used:[],new:[]};for(const k of ['used','new']){const L=LOTS[k];for(let i=0;i<6;i++)spots[k].push([L.x0+3+i*(k==='used'?3.6:4)-(k==='new'?0:0),L.z0+5]);}
 const by={used:0,new:0};for(const m of CARMODELS){const s=spots[m.lot][by[m.lot]++];if(!s)continue;const c=addParked(s[0],s[1],Math.PI,m.type,m.hex,{label:'the '+m.name,lotModel:m.id,perf:m.perf});LOTCARS.push(c);}}
function ownedSpawn(m,x,z,hd){const c=addParked(x,z,hd,m.type,m.hex,{label:'your '+m.name,owned:true,perf:m.perf*Math.pow(1.12,(SAVE.shops&&SAVE.shops.mods&&SAVE.shops.mods[m.id])||0),model:m.id});if(SAVE.shops&&SAVE.shops.mods)c.stage=SAVE.shops.mods[m.id]||0;c.hex=m.hex;return c;}
// cars you own come back after a reload, parked in the garage
{SAVE.cars=SAVE.cars||[];SAVE.cars.forEach((id,i)=>{const m=CARMODELS.find(q=>q.id===id);const sl=PGAR.slots[i%PGAR.slots.length];if(m)ownedSpawn(m,sl.x+(i>=4?0:0),sl.z+(i>=4?-4:0),0);});}
function dealerTalk(k){const D=DEALER[k];if(k==='park')return parkTalk();const list=CARMODELS.filter(m=>m.lot===k);
 const opts=list.map(m=>[`${m.name} · ${money(m.price)}${(SAVE.cars||[]).includes(m.id)?' (you own one)':''}`,()=>setTimeout(()=>dealerCar(k,m),60)]);
 showDlg(D.name,k==='used'?'“Honest Hank! Every car on this lot has been driven exactly once, by a little old lady, to church, in a hurricane. What’ll it be?”':'“Welcome to Westhaven Motors. Everything here is new, financing is not available, and the goose discount is zero percent.”',opts);}
function dealerCar(k,m){const D=DEALER[k];showDlg(`${D.name} · ${m.name}`,`${m.blurb} ${money(m.price)}. You have ${money(SAVE.cash)}.`,[[`Buy it (${money(m.price)})`,()=>{if(SAVE.cash<m.price){sayText(D,k==='used'?'Come back with cash, friend.':'Perhaps something more… attainable.',true);return;}SAVE.cash-=m.price;SAVE.cars=SAVE.cars||[];SAVE.cars.push(m.id);persist();
   const L=LOTS[k];const c=ownedSpawn(m,(L.x0+L.x1)/2,L.z0-2.2,Math.PI/2);sTone(null,600,900,.3,'triangle',.1);toast(`<em>It’s yours.</em>${esc(m.name)} is parked at the curb. The keys are… somewhere. Press ${relabel('<span class="kbd">V</span>')} to get in. It lives in the parking garage next door.`);
   post(k==='used'?'Honest Hank’s Used Cars':'Westhaven Motors',`SOLD: one ${m.name}, to a goose. ${k==='used'?'No refunds. Especially not to geese.':'We are as surprised as you are.'}`);}],['Just looking',()=>{}]]);}
function parkTalk(){const mine=PARKED.filter(c=>c.owned&&c.g.visible!==false);const opts=mine.map(c=>[`Bring out ${c.label.replace(/^your /,'')}`,()=>{c.pos.set(PGAR.x0-2.5,0,PGAR.z0+2);c.hd=-Math.PI/2;c.dir={x:Math.sin(c.hd),z:Math.cos(c.hd)};c.g.position.copy(c.pos);c.g.rotation.y=c.hd;parkCar(c);sayText(DEALER.park,'Right out front. Mind the curb.',true);}]);
 showDlg('Lot attendant · Parking garage',mine.length?'“Your cars are all here. Which one?” (Drive in and stop on a spot to park one.)':'“You don’t have any cars here. Westhaven Motors and Honest Hank’s are right next door.”',opts);}
function lotsUpdate(dt){for(const k in DEALER){const D=DEALER[k];if(dist(D.pos,goose.pos)<40)animHuman(D.h,dt,'idle',0,G.t);}
 const c=DRV.car;if(c&&c.owned&&Math.abs(c.sp||0)<.6&&c.pos.x>PGAR.x0&&c.pos.x<PGAR.x1&&c.pos.z>PGAR.z0&&c.pos.z<PGAR.z1&&!c.parkedToast){c.parkedToast=true;toast('<em>Parked.</em>Your car is safe in the garage. Get out with V.');}if(c&&!(c.pos.x>PGAR.x0&&c.pos.x<PGAR.x1&&c.pos.z>PGAR.z0&&c.pos.z<PGAR.z1))c.parkedToast=false;}
function lotsTalk(){for(const k in DEALER)if(dist(DEALER[k].pos,goose.pos)<2.8&&!DRV.car){dealerTalk(k);return true;}return false;}
function lotsPrompt(){for(const k in DEALER)if(dist(DEALER[k].pos,goose.pos)<2.8&&!DRV.car)return `<span class="kbd">T</span> ${esc(DEALER[k].name)}${k==='park'?': your cars':': buy a car'}`;return null;}
/* ---------- minigames: basketball, pickleball, mini golf ----------
   Basketball: talk to Dre at the court. 60 seconds, click to shoot at the hoop you're facing (aim with right mouse for a better look).
   Pickleball: talk to Pat at the court by the church. First to 7. Get to the ring where the ball lands and click to hit it back.
   Mini golf: Putt-Putt Paradise. Click to start the swing, click again to hit. Turn to aim. Three holes, par 3 each. */
const MG={on:null,t:0,score:0};
function mgHUD(html){let e=$('mghud');if(!e){e=document.createElement('div');e.id='mghud';e.style.cssText='position:fixed;left:50%;top:116px;transform:translateX(-50%);padding:8px 16px;border-radius:12px;background:rgba(18,20,26,.85);color:#fff;font:800 14px Inter,Arial;z-index:41;text-align:center;min-width:240px';document.body.appendChild(e);}
 if(!html){e.style.display='none';return;}e.style.display='block';e.innerHTML=html;}
function mgEnd(){MG.on=null;mgHUD(null);}
const BALLM=M(0xe8742a,{roughness:.6}),PBM=M(0xe8e04a,{roughness:.5}),GBM=M(0xffffff,{roughness:.3});
// ===== basketball =====
const BB={hoops:[{x:76,y:3.05,z:35.3,f:1},{x:76,y:3.05,z:48.7,f:-1}],ball:null,vel:V(),state:'held',best:0,shots:0,made:0,t:0,scored:false,rt:0};
{for(const h of BB.hoops){const r=mesh(new THREE.TorusGeometry(.24,.02,6,20),M(0xe8742a,{metalness:.5}),h.x,h.y,h.z,scene,false);r.rotation.x=Math.PI/2;const net=mesh(new THREE.CylinderGeometry(.24,.15,.4,10,2,true),new THREE.MeshBasicMaterial({color:0xffffff,wireframe:true,transparent:true,opacity:.7}),h.x,h.y-.2,h.z,scene,false);box(.05,.05,.3,M(0x555555),h.x,h.y,h.z-h.f*.33,scene);}
 BB.ball=sph(.12,BALLM,76,-5,42,scene,12,10);}
const DRE_N=()=>NPCS.find(n=>n.id==='dre');
function bbStart(){MG.on='bb';MG.t=60;MG.score=0;BB.state='held';BB.shots=0;BB.made=0;goose.pos.set(76,0,42);goose.h=0;toast(`<em>Shootaround!</em>${relabel('<span class="kbd">Click</span>')} to shoot at the hoop you’re facing. Hold right mouse to aim. Beyond 6.7 m is a three.`);}
function bbHoop(){const f=fwd();let best=BB.hoops[0],bs=-9;for(const h of BB.hoops){const dx=h.x-goose.pos.x,dz=h.z-goose.pos.z,d=Math.hypot(dx,dz);const s=(dx*f.x+dz*f.z)/(d||1);if(s>bs){bs=s;best=h;}}return best;}
function bbShoot(){if(BB.state!=='held')return;const h=bbHoop();const dx=h.x-goose.pos.x,dz=h.z-goose.pos.z,d=Math.hypot(dx,dz);const f=fwd();const facing=(dx*f.x+dz*f.z)/(d||1);
 let p=clamp(.97-d*.05+skLv('strength')*.01+(aimActive()?.12:0)-(Math.abs(goose.speed)>1?.15:0)-(facing<.85?.35:0),.08,.95);const make=Math.random()<p;
 const tx=h.x+(make?0:rand(-.45,.45)),tz=h.z+(make?0:rand(-.45,.45)),ty=h.y+.02;const T=clamp(.95+d*.06,.95,1.7);const sx=goose.pos.x,sy=goose.pos.y+.9,sz=goose.pos.z;
 BB.vel.set((tx-sx)/T,(ty-sy+.5*9.8*T*T)/T,(tz-sz)/T);BB.ball.position.set(sx,sy,sz);BB.state='fly';BB.make=make;BB.hoop=h;BB.three=d>6.7;BB.scored=false;BB.rim=false;BB.shots++;goose.peckT=.3;sTone(goose.pos,300,500,.08,'triangle',.06);}
function bbUpdate(dt){const b=BB.ball;if(MG.on!=='bb'){if(b.position.y>-1)b.position.y=-5;return;}MG.t-=dt;
 if(BB.state==='held'){const f=fwd();b.position.set(goose.pos.x+f.x*.35,goose.pos.y+.75,goose.pos.z+f.z*.35);}
 else if(BB.state==='fly'){const py=b.position.y;BB.vel.y-=9.8*dt;b.position.addScaledVector(BB.vel,dt);const h=BB.hoop;
  // judge the shot at the moment it drops through the rim's height
  if(!BB.scored&&!BB.rim&&py>h.y&&b.position.y<=h.y){const k=(py-h.y)/(py-b.position.y);const cx=b.position.x-BB.vel.x*dt*(1-k),cz=b.position.z-BB.vel.z*dt*(1-k);const r=Math.hypot(cx-h.x,cz-h.z);
   if(r<.22){BB.scored=true;BB.made++;const pts=BB.three?3:2;MG.score+=pts;sTone(h,900,1300,.15,'triangle',.08);sNoise(h,{len:.15,type:'highpass',f:5000,vol:.15});puff(V(h.x,h.y-.3,h.z),3,0xffffff);const dre=DRE_N();if(dre&&dre.sayCD<=0)sayText(dre,pick(pts===3?['FROM DOWNTOWN!','Splash!','A goose with range!']:['Bucket.','Nice.','Count it!']),true);BB.vel.x*=.15;BB.vel.z*=.15;}
   else if(r<.45){BB.rim=true;BB.vel.x=-BB.vel.x*.5+rand(-1,1);BB.vel.z=-BB.vel.z*.5+rand(-1,1);BB.vel.y=Math.abs(BB.vel.y)*.45;sTone(h,220,180,.08,'square',.05);}}
  if(b.position.y<.12){b.position.y=.12;BB.vel.y=Math.abs(BB.vel.y)*.55;BB.vel.x*=.7;BB.vel.z*=.7;sTone(b.position,120,90,.05,'sine',.08);if(Math.abs(BB.vel.y)<1){BB.state='rebound';BB.rt=.7;}}}
 else if(BB.state==='rebound'){BB.rt-=dt;if(BB.rt<=0)BB.state='held';}
 if(Math.hypot(goose.pos.x-76,goose.pos.z-42)>22){toast('<em>Left the court.</em>Shootaround over.');bbFinish();return;}
 mgHUD(`🏀 SHOOTAROUND · ${Math.max(0,Math.ceil(MG.t))} s · <span style="color:#f2c230">${MG.score} pts</span> · ${BB.made}/${BB.shots}`);
 if(MG.t<=0)bbFinish();}
function bbFinish(){const s=MG.score;mgEnd();qev('bb',{s});BB.ball.position.y=-5;const best=SAVE.bbBest||0;if(s>best)SAVE.bbBest=s;const br=Math.floor(s/3);if(br)addBread(br,'Shootaround');skXP('strength',s*.2);persist();const dre=DRE_N();
 showDlg('Dre',`“${s} points. ${s>=30?'You got a jumper on you. A jumper. On a goose.':s>=15?'Not bad, feathers.':'Keep shooting. Your form is… avian.'}” Best: ${Math.max(best,s)}.${br?` +${br} bread.`:''}`,[['Run it back',()=>setTimeout(bbStart,60)]]);}
// ===== pickleball =====
const PB={x0:-62,x1:-44,z0:-21.5,z1:-12.5,net:-53,ball:null,vel:V(),st:'idle',me:0,them:0,side:0,bounces:0,ring:null,serve:'pat',hitT:0};
{const g=new THREE.Group();scene.add(g);const P=PB,cx=(P.x0+P.x1)/2,cz=(P.z0+P.z1)/2;box(P.x1-P.x0,.04,P.z1-P.z0,M(0x3f8a6a,{roughness:.9}),cx,.02,cz,g);
 const ln=M(0xf4f4f4);for(const z of [P.z0+.3,P.z1-.3])box(P.x1-P.x0-.6,.01,.06,ln,cx,.05,z,g);for(const x of [P.x0+.3,P.x1-.3,P.net-2.1,P.net+2.1])box(.06,.01,P.z1-P.z0-.6,ln,x,.05,cz,g);box(.06,.01,P.z1-P.z0-.6,M(0xf4f4f4),cx,.05,cz,g).visible=false;
 box(.05,.9,P.z1-P.z0,new THREE.MeshBasicMaterial({color:0x111111,transparent:true,opacity:.45}),P.net,.45,cz,g);box(.07,.06,P.z1-P.z0+.2,M(0xf4f4f4),P.net,.92,cz,g);for(const z of [P.z0-.1,P.z1+.1])cyl(.04,.04,1,M(0x555555),P.net,.5,z,g,6);
 addCol(P.net-.05,P.net+.05,P.z0,P.z1,.9);const t=signTex('PICKLEBALL · TALK TO PAT','#3f8a6a','#ffffff',1024,120,'900 60px Arial');mesh(new THREE.PlaneGeometry(4,.47),new THREE.MeshStandardMaterial({map:t}),cx,1.4,P.z0-.6,g,false).rotation.y=Math.PI;cyl(.04,.04,1.6,M(0x555555),cx-1.8,.8,P.z0-.62,g,6);cyl(.04,.04,1.6,M(0x555555),cx+1.8,.8,P.z0-.62,g,6);
 PB.ball=sph(.07,PBM,cx,-5,cz,scene,10,8);PB.ring=mesh(new THREE.RingGeometry(.35,.5,20),new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:.75,side:THREE.DoubleSide}),0,.06,0,scene,false);PB.ring.rotation.x=-Math.PI/2;PB.ring.visible=false;}
const PAT={h:makeHuman({skin:0xf2d0b5,shirt:0xf4f4f4,pants:0xf4f4f4,shorts:true,short:true,hair:0xd8d8d8,hairStyle:'bob',cap:0xf4f4f4,shoes:0xf4f4f4}),pos:V(-48,0,-17),rot:-Math.PI/2,name:'Pat',h2:1.9,sayCD:0,bubbleT:0,spd:0};PAT.h.g.position.copy(PAT.pos);
function pbStart(){MG.on='pb';PB.me=0;PB.them=0;PB.serve='pat';goose.pos.set(-58,0,-17);goose.h=Math.PI/2;pbServe();toast(`<em>Pickleball!</em>First to 7. Get to the yellow ring and ${relabel('<span class="kbd">Click</span>')} to hit it back. Where you face is where it goes.`);}
function pbLaunch(fromX,fromZ,toGoose,tx,tz){const P=PB;const T=rand(1.1,1.5);PB.ball.position.set(fromX,1,fromZ);PB.vel.set((tx-fromX)/T,(0-1+.5*9.8*T*T)/T,(tz-fromZ)/T);PB.st='fly';PB.toGoose=toGoose;PB.bounces=0;PB.land={x:tx,z:tz};PB.ring.visible=toGoose;PB.ring.position.set(tx,.06,tz);}
function pbServe(){const P=PB;if(PB.serve==='pat')pbLaunch(PAT.pos.x,PAT.pos.z,true,rand(P.x0+1.5,P.net-2.5),rand(P.z0+1,P.z1-1));else pbLaunch(goose.pos.x,goose.pos.z,false,rand(P.net+2.5,P.x1-1.5),rand(P.z0+1,P.z1-1));}
function pbPoint(me){if(me)PB.me++;else PB.them++;PB.st='wait';PB.wt=1.2;PB.ring.visible=false;PB.serve=me?'me':'pat';sTone(null,me?700:300,me?1000:200,.2,'triangle',.08);sayText(PAT,me?pick(['Nice shot!','Oh, come ON.','Lucky.']):pick(['Point Pat!','Dink!','You gotta move your feet. You have feet.']),true);
 if(PB.me>=7||PB.them>=7){const won=PB.me>PB.them;mgEnd();PB.ball.position.y=-5;SAVE.pbWins=(SAVE.pbWins||0)+(won?1:0);if(won)addBread(8,'Beat Pat at pickleball');skXP('stamina',6);persist();setTimeout(()=>showDlg('Pat',won?`“${PB.me}–${PB.them}. You beat me. I’ve been playing for forty years. You’ve been alive for three.”`:`“${PB.them}–${PB.me}. Good game. You’ll get there. Watch the kitchen line.”`,[['Rematch',()=>setTimeout(pbStart,60)]]),500);}}
function pbClick(){if(MG.on!=='pb'||PB.st!=='fly'||!PB.toGoose)return false;const b=PB.ball.position;const d=Math.hypot(b.x-goose.pos.x,b.z-goose.pos.z);goose.peckT=.3;
 if(d<1.4&&b.y<1.6&&(PB.bounces>=1||b.y>.4)){const f=fwd();const aim=Math.atan2(f.x,f.z);const P=PB;let tx=goose.pos.x+Math.sin(aim)*rand(8,13),tz=goose.pos.z+Math.cos(aim)*rand(6,13)*.6;tx=Math.max(tx,P.net+1.2);
  sTone(b,600,700,.04,'square',.1);pbLaunch(b.x,b.z,false,tx,tz);skXP('stamina',.5);return true;}
 sNoise(goose.pos,{len:.1,type:'highpass',f:2000,vol:.06});return true;}
function pbUpdate(dt){if(MG.on!=='pb'){PB.ring.visible=false;if(PB.ball.position.y>-1)PB.ball.position.y=-5;animHuman(PAT.h,dt,'idle',0,G.t);return;}const P=PB,b=PB.ball.position;
 if(PB.st==='wait'){PB.wt-=dt;if(PB.wt<=0)pbServe();}
 else if(PB.st==='fly'){PB.vel.y-=9.8*dt;b.addScaledVector(PB.vel,dt);
  if(b.y<.07){b.y=.07;PB.vel.y=Math.abs(PB.vel.y)*.6;PB.vel.x*=.8;PB.vel.z*=.8;PB.bounces++;sTone(b,500,420,.03,'square',.05);
   const out=b.x<P.x0||b.x>P.x1||b.z<P.z0||b.z>P.z1;if(PB.bounces===1&&out){pbPoint(PB.toGoose);return;}if(PB.bounces>=2){pbPoint(!PB.toGoose);return;}}
  // Pat chases balls on his side
  if(!PB.toGoose){const L=PB.land;const dx=L.x-PAT.pos.x,dz=L.z-PAT.pos.z,d=Math.hypot(dx,dz);const sp=3.6;if(d>.3){PAT.pos.x+=dx/d*Math.min(d,sp*dt);PAT.pos.z+=dz/d*Math.min(d,sp*dt);PAT.spd=sp;}else PAT.spd=0;PAT.rot=Math.atan2(dx,dz);
   const bd=Math.hypot(b.x-PAT.pos.x,b.z-PAT.pos.z);if(bd<1.1&&b.y<1.5&&PB.bounces>=1){if(Math.random()<.86){pbLaunch(b.x,b.z,true,rand(P.x0+1,P.net-1.5),rand(P.z0+.8,P.z1-.8));sTone(b,620,720,.04,'square',.1);}else{PB.st='wait';PB.wt=1.2;sayText(PAT,'Whiff!',true);PB.me++;PB.serve='me';PB.ring.visible=false;if(PB.me>=7){PB.me--;pbPoint(true);}}}}}
 PAT.pos.x=clamp(PAT.pos.x,P.net+.8,P.x1+1.5);PAT.pos.z=clamp(PAT.pos.z,P.z0-1,P.z1+1);PAT.h.g.position.copy(PAT.pos);PAT.h.g.rotation.y=PAT.rot;animHuman(PAT.h,dt,PAT.spd>.3?'walk':'idle',PAT.spd,G.t);
 if(goose.pos.x>P.net-.3)goose.pos.x=P.net-.3;if(Math.hypot(goose.pos.x-(P.x0+P.x1)/2,goose.pos.z-(P.z0+P.z1)/2)>20){toast('<em>Left the court.</em>Pat wins by forfeit.');mgEnd();return;}
 mgHUD(`🏓 PICKLEBALL · You <span style="color:#f2c230">${PB.me}</span> – ${PB.them} Pat · first to 7`);}
// ===== mini golf =====
const GOLF={x0:-90,x1:-64,z0:-92,z1:-72,holes:[],h:0,strokes:0,total:[],ball:null,vel:V(),st:'idle',pow:0,pdir:1,aim:null};
{const g=new THREE.Group();scene.add(g);const G2=GOLF;const felt=M(0x2f9e4a,{roughness:1}),wall=M(0xe8e3d8,{roughness:.6});
 const lanes=[[-87.5,[[-76,-88.7,.6,1.6]]],[-82,[[-79,-83.2,.6,1.4],[-71,-82.6,.6,1.4]]],[-76.5,[]]];
 lanes.forEach(([lz,obs],i)=>{const L={z0:lz-2.2,z1:lz+2.2,x0:-88.5,x1:-66,tee:{x:-87,z:lz},cup:{x:-67.5,z:lz+(i===1?1.2:0)},obs:obs.map(([x,z,w,d])=>({x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2})),wind:i===2?{x:-76.5,z:lz,a:0}:null};G2.holes.push(L);
  box(L.x1-L.x0,.05,L.z1-L.z0,felt,(L.x0+L.x1)/2,.03,lz,g);for(const z of [L.z0-.08,L.z1+.08])box(L.x1-L.x0+.3,.25,.16,wall,(L.x0+L.x1)/2,.12,z,g);for(const x of [L.x0-.08,L.x1+.08])box(.16,.25,L.z1-L.z0,wall,x,.12,lz,g);
  for(const o of L.obs)box(o.x1-o.x0,.35,o.z1-o.z0,M(0xc0392b,{roughness:.5}),(o.x0+o.x1)/2,.18,(o.z0+o.z1)/2,g);
  const cup=mesh(new THREE.CircleGeometry(.14,16),M(0x111111),L.cup.x,.06,L.cup.z,g,false);cup.rotation.x=-Math.PI/2;cyl(.015,.015,1.2,M(0xdddddd),L.cup.x,.6,L.cup.z,g,4);const fl=mesh(new THREE.PlaneGeometry(.35,.22),new THREE.MeshStandardMaterial({color:col(0xe84393),side:THREE.DoubleSide}),L.cup.x+.18,1.08,L.cup.z,g,false);
  const tee=mesh(new THREE.PlaneGeometry(.6,.6),M(0x1f6e3a),L.tee.x,.06,L.tee.z,g,false);tee.rotation.x=-Math.PI/2;
  if(L.wind){const W=new THREE.Group();W.position.set(L.wind.x,0,L.wind.z);g.add(W);box(1.2,2.2,1.2,M(0xd8c9a8),0,1.1,1.8,W);cone(.95,.9,M(0xc0392b),0,2.65,1.8,W,4);const bl=new THREE.Group();bl.position.set(0,1.6,1.15);W.add(bl);for(let k=0;k<4;k++){const b2=box(.18,1.7,.05,M(0xf4f4f4),0,0,0,bl);b2.geometry.translate(0,.85,0);b2.rotation.z=k*Math.PI/2;}L.wind.bl=bl;}});
 const t=signTex('PUTT-PUTT PARADISE · 3 HOLES · $3','#2f9e4a','#f2c230',1024,130,'900 60px Impact, Arial');const sg=mesh(new THREE.PlaneGeometry(5,.64),new THREE.MeshStandardMaterial({map:t}),-89.4,1.6,-71.4,g,false);sg.rotation.y=Math.PI;for(const x of [-91.6,-87.2])cyl(.05,.05,1.9,M(0x555555),x,.95,-71.45,g,6);
 GOLF.ball=sph(.09,GBM,-87,-5,-87.5,scene,10,8);GOLF.sign={x:-89.4,z:-70.2};
 const al=new THREE.Mesh(new THREE.BoxGeometry(.05,.02,1),new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:.85}));al.geometry.translate(0,0,.5);scene.add(al);al.visible=false;GOLF.aim=al;}
function golfStart(){if(SAVE.cash<3){toast('<em>$3 to play.</em>Putt-Putt Paradise takes cash.','bad');return;}SAVE.cash-=3;persist();MG.on='golf';GOLF.h=0;GOLF.total=[];golfTee();toast(`<em>Putt-Putt Paradise.</em>Turn to aim. ${relabel('<span class="kbd">Click</span>')} to start your swing, ${relabel('<span class="kbd">Click</span>')} again to hit. Par 3.`);}
function golfTee(){const L=GOLF.holes[GOLF.h];GOLF.strokes=0;GOLF.st='aim';GOLF.ball.position.set(L.tee.x,.1,L.tee.z);GOLF.vel.set(0,0,0);goose.pos.set(L.tee.x-.9,0,L.tee.z);goose.h=Math.PI/2;}
function golfClick(){if(MG.on!=='golf')return false;const b=GOLF.ball.position;if(GOLF.st==='aim'){if(Math.hypot(goose.pos.x-b.x,goose.pos.z-b.z)>1.6){toast('<em>Get closer to your ball.</em>');return true;}GOLF.st='swing';GOLF.pow=0;GOLF.pdir=1;return true;}
 if(GOLF.st==='swing'){const f=fwd(),p=GOLF.pow;GOLF.vel.set(f.x*p*11,0,f.z*p*11);GOLF.st='roll';GOLF.strokes++;goose.peckT=.3;sTone(b,500,420,.05,'triangle',.1);return true;}return true;}
function golfUpdate(dt){const L=GOLF.holes[GOLF.h];for(const H of GOLF.holes)if(H.wind){H.wind.a+=dt*1.6;H.wind.bl.rotation.z=H.wind.a;}if(MG.on!=='golf'){GOLF.aim.visible=false;if(GOLF.ball.position.y>-1)GOLF.ball.position.y=-5;return;}
 const b=GOLF.ball.position;
 if(GOLF.st==='swing'){GOLF.pow+=GOLF.pdir*dt*1.1;if(GOLF.pow>1){GOLF.pow=1;GOLF.pdir=-1;}if(GOLF.pow<0){GOLF.pow=0;GOLF.pdir=1;}}
 GOLF.aim.visible=GOLF.st==='aim'||GOLF.st==='swing';if(GOLF.aim.visible){GOLF.aim.position.set(b.x,.08,b.z);GOLF.aim.rotation.y=goose.h;GOLF.aim.scale.z=GOLF.st==='swing'?.5+GOLF.pow*4:1.5;}
 if(GOLF.st==='roll'){const v=GOLF.vel;const steps=4;for(let s=0;s<steps;s++){const h2=dt/steps;b.x+=v.x*h2;b.z+=v.z*h2;
   if(b.x<L.x0+.09){b.x=L.x0+.09;v.x=Math.abs(v.x)*.75;}if(b.x>L.x1-.09){b.x=L.x1-.09;v.x=-Math.abs(v.x)*.75;}if(b.z<L.z0+.09){b.z=L.z0+.09;v.z=Math.abs(v.z)*.75;}if(b.z>L.z1-.09){b.z=L.z1-.09;v.z=-Math.abs(v.z)*.75;}
   for(const o of L.obs){if(b.x>o.x0-.09&&b.x<o.x1+.09&&b.z>o.z0-.09&&b.z<o.z1+.09){const dl=b.x-(o.x0-.09),dr=(o.x1+.09)-b.x,dt2=b.z-(o.z0-.09),db=(o.z1+.09)-b.z,m=Math.min(dl,dr,dt2,db);if(m===dl){b.x=o.x0-.09;v.x=-Math.abs(v.x)*.7;}else if(m===dr){b.x=o.x1+.09;v.x=Math.abs(v.x)*.7;}else if(m===dt2){b.z=o.z0-.09;v.z=-Math.abs(v.z)*.7;}else{b.z=o.z1+.09;v.z=Math.abs(v.z)*.7;}sTone(b,700,600,.03,'square',.04);}}
   if(L.wind&&Math.abs(b.x-L.wind.x)<.25&&Math.abs(b.z-L.wind.z)<.8){const blade=Math.abs(Math.cos(L.wind.a*2))>.82;if(blade){v.x=-v.x*.8;b.x+=v.x>0?.3:-.3;sTone(b,300,250,.05,'square',.06);}}
   const cd=Math.hypot(b.x-L.cup.x,b.z-L.cup.z);if(cd<.14&&Math.hypot(v.x,v.z)<3.2){GOLF.st='sunk';b.y=-.05;sTone(b,800,1200,.2,'triangle',.1);golfSunk();return;}}
  const sp=Math.hypot(v.x,v.z);const nv=Math.max(0,sp-dt*2.2);if(sp>0){v.x*=nv/sp;v.z*=nv/sp;}if(nv<.05){GOLF.st='aim';if(GOLF.strokes>=7){toast('<em>Seven strokes.</em>Picking it up. Writing down an 8.');GOLF.strokes=8;GOLF.st='sunk';golfSunk();}}}
 if(GOLF.st==='sunk'&&GOLF.nextT>0){GOLF.nextT-=dt;if(GOLF.nextT<=0)golfNext();}
 if(Math.hypot(goose.pos.x-(GOLF.x0+GOLF.x1)/2,goose.pos.z-(GOLF.z0+GOLF.z1)/2)>24){toast('<em>Left the course.</em>');mgEnd();return;}
 const tot=GOLF.total.reduce((a,b2)=>a+b2,0);mgHUD(`⛳ HOLE ${GOLF.h+1}/3 · par 3 · strokes ${GOLF.strokes} · total ${tot}${GOLF.st==='swing'?`<div style="height:8px;border-radius:4px;background:#333;margin-top:6px;overflow:hidden"><div style="height:8px;width:${Math.round(GOLF.pow*100)}%;background:${GOLF.pow>.8?'#e0484b':'#f2c230'}"></div></div>`:''}`);}
function golfSunk(){GOLF.total.push(GOLF.strokes);const s=GOLF.strokes;toast(`<em>${s===1?'HOLE IN ONE!':s===2?'Birdie!':s===3?'Par.':s===4?'Bogey.':'Done.'}</em>${s} stroke${s>1?'s':''}.`);if(s===1)chaos(0,null);
 GOLF.nextT=.9;}
function golfNext(){{GOLF.h++;if(GOLF.h>=GOLF.holes.length){const tot=GOLF.total.reduce((a,b)=>a+b,0);mgEnd();const best=SAVE.golfBest||99;if(tot<best)SAVE.golfBest=tot;const br=Math.max(0,12-tot);if(br)addBread(br,'Putt-Putt Paradise');persist();showDlg('Putt-Putt Paradise',`Final score: ${tot} (par 9). ${tot<=7?'Under par. The windmill respects you.':tot<=9?'Right on par.':'The windmill wins this time.'} Best: ${Math.min(best,tot)}.${br?` +${br} bread.`:''}`,[['Play again ($3)',()=>setTimeout(golfStart,60)]]);}else golfTee();}}
// ===== glue =====
function mgUpdate(dt){bbUpdate(dt);pbUpdate(dt);golfUpdate(dt);}
function mgClick(){if(MG.on==='bb'){bbShoot();return true;}if(MG.on==='pb')return pbClick();if(MG.on==='golf')return golfClick();return false;}
function mgTalk(){if(MG.on||DRV.car||INSIDE)return false;const dre=DRE_N();if(dre&&dre.active!==false&&dist(dre.pos,goose.pos)<3&&Math.hypot(goose.pos.x-76,goose.pos.z-42)<14){showDlg('Dre',(SAVE.met.dre?'':(SAVE.met.dre=1,scriptTx(CHAT.dre.first)+'\n\n'))+`“Wanna shoot around? 60 seconds. Twos and threes.” Best: ${SAVE.bbBest||0}.`,[['Shootaround',()=>setTimeout(bbStart,60)]]);return true;}
 if(BB.hoops.some(h=>Math.hypot(goose.pos.x-h.x,goose.pos.z-(h.z-h.f*.9))<2.2)){bbStart();return true;}
 if(dist(PAT.pos,goose.pos)<3){showDlg('Pat',`“Pickleball? First to seven. I’ll go easy on you.” (Pat will not go easy on you.)`,[['Play Pat',()=>setTimeout(pbStart,60)]]);return true;}
 if(Math.hypot(goose.pos.x-GOLF.sign.x,goose.pos.z-GOLF.sign.z)<3){showDlg('Putt-Putt Paradise',`Three holes, par 3 each. The third one has a windmill. $3. Best: ${SAVE.golfBest||'—'}.`,[['Play ($3)',()=>setTimeout(golfStart,60)]]);return true;}return false;}
function mgPrompt(){if(MG.on)return MG.on==='golf'?(GOLF.st==='swing'?'<span class="kbd">Click</span> Hit!':'<span class="kbd">A</span>/<span class="kbd">D</span> aim · <span class="kbd">Click</span> swing'):MG.on==='pb'?'Get to the ring · <span class="kbd">Click</span> hit':'<span class="kbd">Click</span> shoot · hold right mouse to aim';if(DRV.car||INSIDE)return null;
 const dre=DRE_N();if(dre&&dre.active!==false&&dist(dre.pos,goose.pos)<3&&Math.hypot(goose.pos.x-76,goose.pos.z-42)<14)return '<span class="kbd">T</span> Shoot around with Dre';if(BB.hoops.some(h=>Math.hypot(goose.pos.x-h.x,goose.pos.z-(h.z-h.f*.9))<2.2))return '<span class="kbd">T</span> Shootaround (60 s)';if(dist(PAT.pos,goose.pos)<3)return '<span class="kbd">T</span> Play pickleball with Pat';if(Math.hypot(goose.pos.x-GOLF.sign.x,goose.pos.z-GOLF.sign.z)<3)return '<span class="kbd">T</span> Putt-Putt Paradise ($3)';return null;}
/* ---------- more businesses ----------
   Dmitri's Auto Salvage (illegal): drive a car you stole into the bay at the junkyard and stop. He makes an offer.
   Burger Barn deliveries (legal): Gus gives you an order and an address. Get there before it's cold.
   The Feather Club (illegal): fights for money under the warehouse, after 8 PM. Talk to Vinnie to pick a fight. */
// --- chop shop ---
const CHOP={x0:130,x1:140,z0:39.5,z1:48.5,cx:135,cz:44,day:-1,n:0,cool:0};
{const g=new THREE.Group();scene.add(g);const wm=M(0x6a6e72,{metalness:.4,roughness:.6});
 box(10.4,.2,9.4,M(0x4a4a46,{roughness:.9}),CHOP.cx,.05,CHOP.cz,g);for(const z of [CHOP.z0-.2,CHOP.z1+.2]){box(10.4,3.6,.2,wm,CHOP.cx,1.8,z,g);addCol(CHOP.x0,CHOP.x1+.4,z<CHOP.cz?z-.8:z-.12,z<CHOP.cz?z+.12:z+.8,3.6);}box(.2,3.6,9.4,wm,CHOP.x1+.3,1.8,CHOP.cz,g);addCol(CHOP.x1+.2,CHOP.x1+1.4,CHOP.z0-.3,CHOP.z1+.3,3.6);
 box(10.8,.2,9.8,M(0x5a4a44),CHOP.cx,3.7,CHOP.cz,g);const t=signTex("DMITRI'S AUTO SALVAGE · NO QUESTIONS",'#2b2b2b','#f2c230',1024,140,'900 52px Impact, Arial');const sm=mesh(new THREE.PlaneGeometry(8,1.08),new THREE.MeshStandardMaterial({map:t}),CHOP.x0-.05,3.1,CHOP.cz,g,false);sm.rotation.y=-Math.PI/2;
 for(let i=0;i<3;i++){const tire=mesh(new THREE.TorusGeometry(.32,.12,6,12),M(0x1a1a1a),CHOP.x1-.4,.15+i*.24,CHOP.z0+.6,g);tire.rotation.x=Math.PI/2;}box(1.2,.9,.6,M(0xc0392b,{metalness:.4}),CHOP.x1-.6,.45,CHOP.z1-.5,g);
 const d=g;CHOP.g=d;}
const DMITRI={h:makeHuman({skin:0xe0b18f,shirt:0x3a3a3a,pants:0x2b3138,jacket:0x4a5236,hair:0x1a1410,hairStyle:'bald',beard:true,shoes:0x111111}),pos:V(CHOP.x1-1,0,CHOP.z1-1.6),rot:-Math.PI/2,name:'Dmitri',h2:1.9,sayCD:0,bubbleT:0};DMITRI.h.g.position.copy(DMITRI.pos);DMITRI.h.g.rotation.y=DMITRI.rot;
const CHOPV={sedan:180,suv:260,pickup:220,van:160,bus:150,moto:140,moped:60,bike:15};
function chopValue(c){let v=c.lr?(c.resp&&c.resp.kind==='fed'?650:450):c.isTruck?240:(CHOPV[c.type]||150);if(c.lux)v=c.lux;if(c.burnt)return 30;const P=c.parts||[];const off=P.length?P.filter(p=>p.off).length/P.length:0;v*=1-off*.6-(Math.min(c.dmg||0,150)/150)*.25;return Math.max(20,Math.round(v/5)*5);}
function chopUpdate(dt){animHuman(DMITRI.h,dt,'idle',0,G.t);const c=DRV.car;CHOP.cool-=dt;if(!c||CHOP.cool>0||G.dlg)return;const inBay=c.pos.x>CHOP.x0&&c.pos.x<CHOP.x1&&c.pos.z>CHOP.z0&&c.pos.z<CHOP.z1;if(!inBay||Math.abs(c.sp||0)>1.2)return;CHOP.cool=6;
 if(c.owned){showDlg('Dmitri · Auto Salvage','“This one has papers. Your name is on them. I don’t buy cars with papers. Bad for business.”',[]);return;}
 if(c.armor){showDlg('Dmitri · Auto Salvage','“An armored truck. In my bay. You are either very brave or very stupid. Get it out.”',[]);return;}
 if(CHOP.day!==G.day){CHOP.day=G.day;CHOP.n=0;}if(CHOP.n>=3){showDlg('Dmitri · Auto Salvage','“Three is enough for one day. The scrap guy asks questions after three.”',[]);return;}
 const v=chopValue(c);sayText(DMITRI,pick(['Nice. Very nice.','Where did you get this? Don’t answer.','Hm. I’ve seen worse.']),true);
 showDlg('Dmitri · Auto Salvage',`“${carLabel(c).replace(/^./,m=>m.toUpperCase())}. ${c.burnt?'It’s a cinder. I give you scrap price.':c.lr?'A police car? Ha! The parts are gold.':'I can move the parts.'} ${'$'+v}, cash. No questions. You get out, I make it disappear.”`,[[`Sell it for $${v}`,()=>{exitCar();c.g.visible=false;c.chopped=true;c.parked=true;c.v=0;c.sp=0;if(c.col)c.col.h=-1;c.pos.set(c.pos.x,-50,c.pos.z);CHOP.n++;addCash(v,'Dmitri: '+carLabel(c));skXP('stealth',3);
   setTimeout(()=>post('Westhaven PD','Another car reported stolen this week. Investigators believe it was taken apart “very quickly, by professionals, or a goose.”'),4000);}],['Keep it',()=>{}]]);}
function chopTalk(){if(modTalk())return true;if(!DRV.car&&dist(DMITRI.pos,goose.pos)<3){sayText(DMITRI,'Bring me a car.',true);showDlg('Dmitri · Auto Salvage','“You want to sell me a car? Bring one. Drive it into the bay here and stop. I look, I make an offer, cash. I don’t buy cars with papers, and I don’t buy armored trucks. Three a day.”',[]);return true;}const c=DRV.car;if(c&&c.pos.x>CHOP.x0-1&&c.pos.x<CHOP.x1&&c.pos.z>CHOP.z0&&c.pos.z<CHOP.z1){CHOP.cool=0;c.sp=0;if(c.vel)c.vel.set(0,0,0);chopUpdate(0);return true;}return false;}
function chopPrompt(){if(!DRV.car&&dist(DMITRI.pos,goose.pos)<3)return '<span class="kbd">T</span> Talk to Dmitri';const c=DRV.car;if(!c)return null;const inBay=c.pos.x>CHOP.x0-4&&c.pos.x<CHOP.x1&&c.pos.z>CHOP.z0-3&&c.pos.z<CHOP.z1+3;return inBay?'Pull into the bay and stop (or press <span class="kbd">T</span>). Dmitri buys stolen cars.':null;}
// --- Burger Barn delivery runs ---
const DELIV={on:false,x:0,z:0,t:0,total:0,addr:'',n:0};
function deliveryStart(){if(DELIV.on)return;const H2=HOUSES.filter(h=>{const d=Math.hypot(h.x-WINDOW.x,h.z-WINDOW.z);return d>50&&d<190;});const h=pick(H2);const fz=h.face||1;DELIV.x=h.x+fz*1;DELIV.z=h.z+fz*5.4;
 const d=Math.hypot(DELIV.x-WINDOW.x,DELIV.z-WINDOW.z);DELIV.total=DELIV.t=Math.round(25+d/7);DELIV.on=true;DELIV.addr=`${Math.round(Math.abs(h.x)+Math.abs(h.z))} ${pick(['Elm St','Maple Ct','Oak Ave','Birch Ln','Pond Rd','Edge Rd'])}`;
 wpSet(DELIV.x,DELIV.z,'Delivery: '+DELIV.addr);toast(`<em>Order up.</em>One Barn Burger to ${DELIV.addr}. You have ${DELIV.t} seconds. A car would help. Follow the waypoint.`);}
function deliveryUpdate(dt){let e=$('deliv');if(!DELIV.on){if(e)e.style.display='none';return;}if(!e){e=document.createElement('div');e.id='deliv';e.style.cssText='position:fixed;left:50%;top:116px;transform:translateX(-50%);padding:6px 14px;border-radius:10px;background:rgba(18,20,26,.85);color:#ffd58a;font:800 13px Inter,Arial;z-index:40';document.body.appendChild(e);}
 DELIV.t-=dt;e.style.display='block';const d=Math.hypot(goose.pos.x-DELIV.x,goose.pos.z-DELIV.z)-(DRV.car?2:0);e.textContent=`DELIVERY · ${DELIV.addr} · ${Math.max(0,Math.ceil(DELIV.t))} s · ${Math.round(Math.max(0,d))} m`;
 if(d<4){DELIV.on=false;wpClear(true);qev('deliver');const left=Math.max(0,DELIV.t);const tip=Math.round(left/DELIV.total*14);DELIV.n++;SAVE.delivN=(SAVE.delivN||0)+1;addCash(12+tip,`Delivery${tip?` + $${tip} tip`:''}`);skXP('driving',3);
  toast(pick(['<em>Delivered.</em>The customer stares at you. Then at the burger. Then at you. Tip included.','<em>Delivered.</em>“Is this… the goose? From the news?” Yes.','<em>Delivered.</em>Still warm. Somehow.']));return;}
 if(DELIV.t<=0){DELIV.on=false;wpClear(true);toast('<em>Too late.</em>The burger is cold. Gus will take it out of… nothing. You don’t get paid.','bad');}}
// --- The Feather Club ---
const CLUB=interior('club',{name:'The Feather Club',kind:'club',door:{x:132,z:10.4},out:{x:132,z:12,h:0}});
{const I=CLUB;buildRoom(I,18,14,0x3a3236,0x4a3a32);const rg=new THREE.Group();I.bg.add(rg);
 const mat=mesh(new THREE.PlaneGeometry(7,7),M(0xb8a888,{roughness:1}),I.X(0),.07,I.Z(-1),I.bg,false);mat.rotation.x=-Math.PI/2;
 for(const [x,z] of [[-3.5,-4.5],[3.5,-4.5],[-3.5,2.5],[3.5,2.5]])cyl(.08,.08,1.3,M(0x8a2a22),I.X(x),.65,I.Z(z),I.bg,8);
 for(const y of [.5,.9,1.2]){box(7,.04,.04,M(0xc0392b),I.X(0),y,I.Z(-4.5),I.bg);box(7,.04,.04,M(0xc0392b),I.X(0),y,I.Z(2.5),I.bg);box(.04,.04,7,M(0xc0392b),I.X(-3.5),y,I.Z(-1),I.bg);box(.04,.04,7,M(0xc0392b),I.X(3.5),y,I.Z(-1),I.bg);}
 furn(I,'counter',6,4.6,Math.PI/2);for(const x of [-7,-5,5,7])furn(I,'shelf',x,-6.6);
 const t=signTex('THE FEATHER CLUB','#1a1214','#e84393',1024,150,'900 90px Impact, Arial');mesh(new THREE.PlaneGeometry(5,.73),new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.6}),I.X(0),2.6,I.Z(-6.95),I.bg,false);
 mergeStatic(I.bg);I.crowd=[];for(let i=0;i<10;i++){const sp=pick(['raccoon','possum','squirrel','duck','fox','skunk']);const m=critter(specVary(SPEC[sp],sp));const a=i/10*Math.PI*2;m.g.position.set(I.X(Math.cos(a)*5.2),0,I.Z(-1+Math.sin(a)*4.8));m.g.rotation.y=Math.atan2(-Math.cos(a),-Math.sin(a));scene.add(m.g);I.crowd.push(m);}}
// the club's street door: a steel door on the warehouse's south wall with a neon sign over it
{const g=new THREE.Group();scene.add(g);box(1.3,2.3,.12,M(0x2b2b2e,{metalness:.5,roughness:.5}),132,1.15,10.08,g);box(.08,.08,.06,M(0xc0c0c0,{metalness:.9}),132.45,1.1,10.16,g);
 const t=signTex('THE FEATHER CLUB','#1a1214','#ff4fa8',1024,150,'900 96px Impact, Arial');const nm=new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:1.1});mesh(new THREE.PlaneGeometry(3.4,.5),nm,132,2.85,10.12,g,false);
 const hr=signTex('8 PM – 4 AM','#1a1214','#f2c230',512,100,'800 60px Arial');mesh(new THREE.PlaneGeometry(.9,.18),new THREE.MeshStandardMaterial({map:hr,emissive:col(0xffffff),emissiveMap:hr,emissiveIntensity:.8}),132,2.45,10.12,g,false);}
const VINNIE={h:makeHuman({skin:0xc68b59,shirt:0x2b2b2b,jacket:0x5a2a5a,pants:0x2b2b2b,hair:0x111111,mustache:0x111111,glasses:0x111111,shoes:0x111111}),pos:V(CLUB.X(6),0,CLUB.Z(3.2)),rot:-Math.PI/2,name:'Vinnie (bookie)',h2:1.9,sayCD:0,bubbleT:0};VINNIE.h.g.position.copy(VINNIE.pos);VINNIE.h.g.rotation.y=VINNIE.rot;
const CLUBFOES=[['Scrappy','raccoon',20,5,45,8],['Big Lenore','possum',45,10,70,10],['The Badger','badger',110,20,100,13],['Mr. Swan','swan',300,40,150,16]];
function clubOpen(){return G.time>=20||G.time<4;}
function clubTalk(){const w=SAVE.clubW||0;const opts=CLUBFOES.map(([nm,sp,purse,fee,hp,dmg],i)=>[`${nm}: entry $${fee}, purse $${purse}${i>w?' (beat '+CLUBFOES[i-1][0]+' first)':''}`,()=>{if(i>w){sayText(VINNIE,'Work your way up, champ.',true);return;}if(CLUB.foe){sayText(VINNIE,'One fight at a time.',true);return;}if(SAVE.cash<fee){sayText(VINNIE,'No entry fee, no fight.',true);return;}SAVE.cash-=fee;persist();setTimeout(()=>clubFight(i),300);}]);
 showDlg('Vinnie · bookie',`“Welcome to the Feather Club. First rule: everybody talks about it. Pick an opponent. You pay the entry, you win, you take the purse.” Record: ${SAVE.clubWins||0} wins.`,opts);}
function clubFight(i){const [nm,sp,purse,fee,hp,dmg]=CLUBFOES[i];const I=CLUB;const spec=sp==='badger'?{c:0x4a4a4a,belly:0xe8e8e8,mask:0xf4f4f4,tail:'stub',wide:1.2,s:1.1}:sp==='swan'?{c:0xf8f8f8,headC:0xf8f8f8,bill:0xe86a1a,bird:true,s:1.3}:SPEC[sp];
 const m=critter(spec);scene.add(m.g);const a={id:'club'+i,name:nm,mesh:m,pos:V(I.X(2.2),0,I.Z(-1)),rot:-Math.PI/2,spd:0,sayCD:0,bubbleT:0,h2:1.1,path:[],wait:0,state:'fight',t:0,club:true,ox:I.ox,oz:I.oz,purse,tier:i,lines:['…']};
 goose.pos.set(I.X(-2.2),0,I.Z(-1));goose.h=Math.PI/2;CLUB.foe=a;fightStart(a,'club');a.fight.hp=a.fight.max=hp;a.fight.dmg=dmg;a.fight.st='stagger';a.fight.t=1.5;sayText(VINNIE,`In this corner: ${nm}! In the other corner: a goose!`,true);sTone(null,880,880,.4,'square',.1);}
function clubEnd(won){const a=CLUB.foe;if(!a)return;CLUB.foe=null;setTimeout(()=>{scene.remove(a.mesh.g);},won?4000:1500);
 if(won){SAVE.clubWins=(SAVE.clubWins||0)+1;qev('clubwin',{s:a.tier+1});SAVE.clubW=Math.max(SAVE.clubW||0,a.tier+1);addCash(a.purse,`Feather Club purse: beat ${a.name}`);for(const m of CLUB.crowd)m.g.position.y=.25;setTimeout(()=>{for(const m of CLUB.crowd)m.g.position.y=0;},600);sayText(VINNIE,pick(['WHAT A FIGHT!','The goose! THE GOOSE!','Somebody get that bird a belt!']),true);if(a.tier===3){banner('CHAMPION','The Feather Club','You beat Mr. Swan. Nobody beats Mr. Swan.');}}
 else sayText(VINNIE,'Better luck next time, champ. House keeps the entry.',true);persist();}
function clubUpdate(dt){if(INSIDE!==CLUB)return;animHuman(VINNIE.h,dt,'idle',0,G.t);for(const m of CLUB.crowd){m.g.rotation.x=Math.sin(G.t*6+m.g.position.x)*.05;}
 const a=CLUB.foe;if(!a)return;if(a.fight)fightActor(a,dt);const m=a.mesh;m.g.position.set(a.pos.x,0,a.pos.z);m.g.rotation.y=a.rot;fightPose(a);fightUpdate(dt);
 if(!a.fight){clubEnd(false);return;}if(a.fight.st==='down'&&!a.won){a.won=true;clubEnd(true);}}
/* ---------- main street: ten more places and the people who run them ----------
   Strip mall on the south road (old self storage): Rise & Shine Bakery, Holy Donut, Quack's Pharmacy, Suds City, Plume & Ink, The Honk Hole.
   Murphy's Tavern (side door, east wall): darts and bar fights. The Lucky Duck casino (corner of the south road and the west road).
   Feather & Torque Customs (south road): drive into the bay for repairs, a respray or engine work. Two food carts on the ring sidewalks.
   Every owner is a quest giver (they pay cash), and their jobs send you to each other. */
if(!SAVE.shops)SAVE.shops={dyes:[],mods:{},cmBest:0,dartBest:0};
Object.assign(BUFFN,{caff:'Caffeinated',numb:'Painkillers'});Object.assign(BUFFTX,{caff:'Holy Donut coffee. Moving 8% faster.',numb:'Every hit hurts 40% less. You feel nothing. Emotionally, too.'});
Object.assign(ROBPAY,{bakery:[15,50],donut:[10,35],pharmacy:[40,120],laundry:[8,30],salon:[25,80],tavern:[30,90],casino:[150,420],comedy:[5,20]});
Object.assign(ROBNAME,{bakery:'Rise & Shine Bakery',donut:'Holy Donut',pharmacy:'Quack’s Pharmacy',laundry:'Suds City',salon:'Plume & Ink',tavern:'Murphy’s Tavern',casino:'The Lucky Duck',comedy:'The Honk Hole'});
const fmtH=h=>{h=((h%24)+24)%24;return h===0?'midnight':h===12?'noon':h<12?h+' AM':(h-12)+' PM';};
function bizOpen(I){const [a,b]=I.hours||[0,24];const t=G.time;return a<b?t>=a&&t<b:t>=a||t<b;}
const BIZOWN=[];
function bizOwner(id,name,title,look,I,x,z,rot,o={}){const h=makeHuman(look);const p=I?V(I.X(x),0,I.Z(z)):V(x,0,z);const a=Object.assign({id,name,title,h,pos:p,rot,h2:1.9,sayCD:0,bubbleT:0,giver:true,cash:true,I,door:I?{x:I.door.x,z:I.door.z}:null},o);h.g.position.copy(p);h.g.rotation.y=rot;BIZOWN.push(a);WILDID[id]=a;return a;}
function bizBuy(item,price,who,fn){return [`${item} ($${price})`,()=>{if(!spendCash(price,who))return;fn();}];}
function spawnFood(kind,name){const f=fwd();const o=addObj(kind,name,goose.pos.x+f.x*.9,.3,goose.pos.z+f.z*.9,'none',{food:!!FOODV[kind]});o.rest=false;return o;}
function bizRoom(I,w,d,wall,floor){buildRoom(I,w,d,wall,floor);I.deco=[];return I;}
function bizDeco(I,mesh0){I.deco.push(mesh0);return mesh0;}
function sitHuman(look,I,x,z,rot){const h=makeHuman(look);h.g.position.set(I.X(x),0,I.Z(z));h.g.rotation.y=rot;return h;}
function seatCritter(sp,I,x,z,rot,s){const m=critter(specVary(SPEC[sp],sp));m.g.position.set(I.X(x),0,I.Z(z));m.g.rotation.y=rot;if(s)m.g.scale.setScalar(s);scene.add(m.g);return m;}
function bizCounter(I,x,z,w=3,hex=0xe8e3d8){const g=I.bg;box(w,.95,.7,M(hex),I.X(x),.48,I.Z(z),g);box(w+.04,.06,.74,M(0x3a3a3a,{roughness:.3}),I.X(x),.98,I.Z(z),g);addCol(I.X(x)-w/2,I.X(x)+w/2,I.Z(z)-.35,I.Z(z)+.35,1);}
function wallSign(I,text,bg,fg,x,z,w=4,y=2.5,rot=0){const t=signTex(text,bg,fg,1024,150,'900 80px Impact, Arial');const m=mesh(new THREE.PlaneGeometry(w,w*150/1024),new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.5}),I.X(x),y,I.Z(z),I.bg,false);m.rotation.y=rot;return m;}

// ===== the six strip-mall shops (exteriors were built with the south block) =====
const MALL=[];
function mallShop(id,name,x,hours,hello,face){const I=interior(id,{name,kind:'biz',hours,door:{x:x+5.6,z:70.4},out:{x:x+5.6,z:71.3,h:0},face,hello});MALL.push(I);return I;}
const BAKERY=mallShop('bakery','Rise & Shine Bakery',12,[6,18],'Warm. Smells like bread. Bernadette is behind the counter (T).',1);
const DONUT=mallShop('donut','Holy Donut',20,[5,22],'Two police officers look up from their crullers. They look back down. Donna is at the counter (T).',2.2);
const PHARM=mallShop('pharmacy','Quack’s Pharmacy',28,[8,21],'Fluorescent lights and a faint hum. Dr. Quack is at the pharmacy counter (T).',1);
const LAUNDRY=mallShop('laundry','Suds City',36,[6,23],'Rows of washers. One is thumping. Mr. Park is at the counter (T).',2.2);
const SALON=mallShop('salon','Plume & Ink',44,[9,19],'Half salon, half tattoo parlor. Jade does both (T).',1);
const COMEDY=mallShop('comedy','The Honk Hole',52,[19,1],'A stage, a stool, a microphone and nine animals who have seen everything. Marty runs the open mic (T).',2.2);
// bakery
{const I=bizRoom(BAKERY,10,8,0xf3e3c3,0x9a7a5a);bizCounter(I,0,-1.8,4,0xf6efe0);furn(I,'shelf',-3.4,-3.6);furn(I,'shelf',3.4,-3.6);furn(I,'table',-3,1.8);
 for(let i=0;i<10;i++){const sx=i<5?-3.4:3.4;box(.36,.16,.2,M(0xc8893a),I.X(sx-.5+(i%5)*.25),.42+(i%3)*.45,I.Z(-3.55),I.bg);}
 for(let i=0;i<4;i++)sph(.16,M(pick([0xc8893a,0xe8c27a,0xf4e0c0])),I.X(-1.4+i*.9),1.1,I.Z(-1.8),I.bg,10,8);wallSign(I,'RISE & SHINE','#b5651d','#fff4dc',0,-3.95,4.2);mergeStatic(I.bg);}
const BERN=bizOwner('bern','Bernadette','Bernadette · Rise & Shine Bakery',{skin:0xf2d0b5,shirt:0xf4f1ea,pants:0x6a5a4a,hair:0xb0a090,bun:true,ht:.9,belly:.4},BAKERY,0,-2.9,0);
// donut shop (with the regulars)
{const I=bizRoom(DONUT,10,8,0xf7c6d9,0xd8d0c8);bizCounter(I,1.2,-1.8,4.4,0xf4f1ea);furn(I,'table',-3,.6);furn(I,'table',-3,2.6);furn(I,'shelf',3.6,-3.6);
 for(let i=0;i<6;i++){const d=mesh(new THREE.TorusGeometry(.1,.05,6,12),M(pick([0xe84393,0xf2c230,0x8a5a3a,0xf4f1ea])),I.X(-.4+i*.6),1.06,I.Z(-1.8),I.bg);d.rotation.x=Math.PI/2;}
 wallSign(I,'HOLY DONUT','#e84393','#ffffff',0,-3.95,4);mergeStatic(I.bg);
 DONUT.cops=[sitHuman({skin:0xe0b18f,shirt:0x1d2b4a,pants:0x1d2b4a,cap:0x1d2b4a,belly:.6,hair:0x3a2a1e,mustache:0x3a2a1e},I,-4.2,.6,Math.PI/2),sitHuman({skin:0x8d5a3b,shirt:0x1d2b4a,pants:0x1d2b4a,cap:0x1d2b4a,belly:.3,hair:0x111111},I,-1.8,2.6,-Math.PI/2)];}
const DEBBIE=bizOwner('donna','Donna','Donna · Holy Donut',{skin:0xc68b59,shirt:0xe84393,pants:0x2b2b2b,hair:0x1a1410,hairStyle:'curly'},DONUT,1.2,-2.9,0);
// pharmacy
{const I=bizRoom(PHARM,10,8,0xe8f0ea,0xcfd6d2);bizCounter(I,2.2,-2.4,3.4,0xf4f4f4);for(const x of [-3.6,-2])for(const z of [-.6,1.4])furn(I,'shelf',x,z,Math.PI/2);furn(I,'shelf',2.2,-3.6);
 const cr=new THREE.MeshStandardMaterial({color:col(0x2e8b57),emissive:col(0x2e8b57),emissiveIntensity:.8});box(.7,.22,.06,cr,I.X(2.2),2.6,I.Z(-3.9),I.bg);box(.22,.7,.06,cr,I.X(2.2),2.6,I.Z(-3.9),I.bg);wallSign(I,'PHARMACY','#2e8b57','#ffffff',-2,-3.95,3.2);mergeStatic(I.bg);}
const QUACK=bizOwner('quack','Dr. Quack','Dr. Ingrid Quack, PharmD',{skin:0xf6dcc8,shirt:0xf4f4f4,jacket:0xf4f4f4,pants:0x3a4a6a,hair:0x8a8a8a,glasses:0x111111,hairStyle:'bob'},PHARM,2.2,-3.3,0);
// laundromat
{const I=bizRoom(LAUNDRY,10,8,0xcfe3f0,0xe0e0dc);bizCounter(I,3,1.8,2.4,0xf4f4f4);
 for(let i=0;i<5;i++){const x=-4+i*1.6;box(1.1,1.1,.9,M(0xf6f6f6,{roughness:.3}),I.X(x),.55,I.Z(-3.4),I.bg);const dr=cyl(.32,.32,.06,M(0x3a4048,{metalness:.5,roughness:.3}),I.X(x),.6,I.Z(-2.93),I.bg,16);dr.rotation.x=Math.PI/2;}addCol(I.X(-4.6),I.X(2.8),I.Z(-3.9),I.Z(-2.9),1.2);
 for(let i=0;i<3;i++){const z=-1.4+i*1.4;box(.9,1,1.1,M(0xe8e8e8,{roughness:.3}),I.X(-4.4),.5,I.Z(z),I.bg);}addCol(I.X(-4.9),I.X(-3.9),I.Z(-2),I.Z(2),1.1);
 wallSign(I,'SUDS CITY','#2c5fa8','#ffffff',1.5,-3.95,3.4,2.6);mergeStatic(I.bg);}
const PARK=bizOwner('park','Mr. Park','Mr. Park · Suds City',{skin:0xe8c39e,shirt:0x2c5fa8,pants:0x2b2b2b,hair:0x111111,glasses:0x333333},LAUNDRY,3,.9,Math.PI);
// salon + tattoo parlor
{const I=bizRoom(SALON,10,8,0x2a2a2e,0x3a3a3e);furn(I,'armchair',-3,-2.6);furn(I,'mirror',-3,-3.85);furn(I,'armchair',-.6,-2.6);furn(I,'mirror',-.6,-3.85);furn(I,'bed',3.4,-1.6);furn(I,'shelf',4.3,1.6,-Math.PI/2);
 wallSign(I,'PLUME & INK','#9b59b6','#ffffff',2.6,-3.95,3.4);mergeStatic(I.bg);}
const JADE=bizOwner('jade','Jade','Jade · Plume & Ink',{skin:0xf0c8a8,shirt:0x111111,pants:0x111111,hair:0x5fc6c0,hairStyle:'long'},SALON,1.6,-1,Math.PI);
// comedy club
{const I=bizRoom(COMEDY,10,8,0x3a2a2a,0x2a1e1e);box(4,.4,1.8,M(0x5a3c24),I.X(0),.2,I.Z(-3),I.bg);PLAT.push({x0:I.X(-2),x1:I.X(2),z0:I.Z(-3.9),z1:I.Z(-2.1),y:.4});
 cyl(.015,.015,1.3,M(0x222222,{metalness:.6}),I.X(.5),1.05,I.Z(-2.6),I.bg,6);sph(.06,M(0x333333),I.X(.5),1.72,I.Z(-2.6),I.bg,8,6);cyl(.18,.22,.55,M(0x6a4a3a),I.X(-.6),.67,I.Z(-3.1),I.bg,10);
 const brick=new THREE.MeshStandardMaterial({map:TX.brick,color:col(0xb05a3a),roughness:.9});box(10,3.1,.06,brick,I.X(0),1.55,I.Z(-3.94),I.bg);wallSign(I,'THE HONK HOLE','#111111','#ff4fa8',0,-3.9,3.6,2.6);
 furn(I,'table',-3,1);furn(I,'table',2.6,1);bizCounter(I,4,2.6,1.6,0x3a2a2a);mergeStatic(I.bg);
 COMEDY.crowd=[];for(const [x,z] of [[-3.8,.2],[-2.2,.2],[-3.8,1.9],[-2.2,1.9],[1.8,.2],[3.4,.2],[1.8,1.9],[3.4,1.9],[0,2.6]])COMEDY.crowd.push(seatCritter(pick(['raccoon','possum','squirrel','duck','fox','skunk','rabbit']),I,x,z,Math.PI,.9));}
const MARTY=bizOwner('marty','Marty','Marty · The Honk Hole',{skin:0xe0b18f,shirt:0x3a2a4a,jacket:0x8a6a3a,pants:0x2b2b2b,hair:0x2a1d14,glasses:0x111111},COMEDY,4,1.7,Math.PI);

// ===== Murphy's Tavern (side door on the east wall) =====
const TAVERN=interior('tavern',{name:'Murphy’s Tavern',kind:'biz',hours:[11,2],door:{x:-2.6,z:41.5},out:{x:-1.2,z:41.5,h:Math.PI/2},face:1,hello:'Dark wood, sticky floor, a dartboard. Murphy is behind the bar (T). The regulars are… regulars.'});
{const I=bizRoom(TAVERN,14,10,0x5a3a2a,0x4a3020);bizCounter(I,-1.5,-3.2,3,0x6a4a2a);bizCounter(I,1.5,-3.2,3,0x6a4a2a);furn(I,'shelf',-2,-4.6);furn(I,'shelf',0,-4.6);furn(I,'shelf',2,-4.6);
 for(let i=0;i<9;i++)cyl(.05,.06,.3,M(pick([0x2e6b3a,0x7a4a1a,0xd4a62a])),I.X(-2.6+i*.65),1.17,I.Z(-4.55),I.bg,6);
 furn(I,'table',4.4,2.4);furn(I,'table',4.6,-1.2);furn(I,'table',-4.4,3);
 const bd=cyl(.45,.45,.06,M(0x1a1a1a),I.X(-6.92),1.6,I.Z(-.5),I.bg,20);bd.rotation.z=Math.PI/2;const r2=cyl(.3,.3,.07,M(0xc0392b),I.X(-6.9),1.6,I.Z(-.5),I.bg,20);r2.rotation.z=Math.PI/2;const r3=cyl(.06,.06,.08,M(0x27ae60),I.X(-6.88),1.6,I.Z(-.5),I.bg,12);r3.rotation.z=Math.PI/2;
 box(.04,.04,.6,M(0xf2f2f2),I.X(-4.2),.03,I.Z(-.5),I.bg,false);
 wallSign(I,'MURPHY’S','#1f3a2a','#f2d27a',0,-4.9,3.6,2.7);mergeStatic(I.bg);
 TAVERN.board={x:I.X(-6.9),z:I.Z(-.5)};
 TAVERN.pats=[['Old Tom','possum',4.4,1.6,Math.PI,40,6,10],['Knuckles','raccoon',4.6,-2,0,65,9,25],['Big Doug','beaver',-4.4,2.2,Math.PI,95,12,50]].map(([name,sp,x,z,rot,hp,dmg,bet],i)=>{const m=critter(SPEC[sp]);m.g.position.set(I.X(x),0,I.Z(z));m.g.rotation.y=rot;scene.add(m.g);return {name,sp,mesh:m,home:V(I.X(x),0,I.Z(z)),rot0:rot,hp,dmg,bet,tier:i};});}
const MURPHY=bizOwner('murphy','Murphy','Murphy · Murphy’s Tavern',{skin:0xf0c0a0,shirt:0x2f4a35,pants:0x2b2b2b,hair:0xb84a2a,beard:true,belly:.6},TAVERN,0,-4.05,0);

// ===== The Lucky Duck =====
const CASINO=interior('casino',{name:'The Lucky Duck',kind:'biz',hours:[10,4],door:{x:-36.4,z:69.4},out:{x:-36.4,z:71.2,h:0},face:1,hello:'Carpet that hides everything. Slots on the left (T). Lucky Lou deals blackjack at the table (T).'});
{const I=bizRoom(CASINO,16,12,0x3a1f4a,0x6a1a2a);
 CASINO.slots=[];for(let i=0;i<4;i++){const z=-3.6+i*2;box(.8,1.6,.7,M(0xc9a03a,{metalness:.6,roughness:.35}),I.X(-7.3),.8,I.Z(z),I.bg);const sc=new THREE.MeshStandardMaterial({color:col(0x2a2a2a),emissive:col(pick([0xff4fa8,0x4fd0ff,0xf2c230])),emissiveIntensity:.7});box(.04,.45,.5,sc,I.X(-6.88),1.15,I.Z(z),I.bg);CASINO.slots.push({x:I.X(-6.4),z:I.Z(z)});}addCol(I.X(-7.75),I.X(-6.9),I.Z(-4.1),I.Z(2.9),1.7);
 box(3.2,.12,1.6,M(0x1e6b3a,{roughness:.9}),I.X(1.5),.92,I.Z(-1.5),I.bg);box(3,.86,1.4,M(0x4a2a1a),I.X(1.5),.43,I.Z(-1.5),I.bg);addCol(I.X(-.1),I.X(3.1),I.Z(-2.3),I.Z(-.7),1);
 for(let i=0;i<5;i++)box(.18,.01,.26,M(0xf4f4f4),I.X(.6+i*.45),.99,I.Z(-1.1),I.bg,false);
 box(1.3,2.3,.1,M(0x1a0f2a),I.X(5.5),1.15,I.Z(-5.95),I.bg);wallSign(I,'PRIVATE','#1a0f2a','#c0392b',5.5,-5.9,1.2,2.55);wallSign(I,'THE LUCKY DUCK','#1a0f2a','#f2c230',-1,-5.95,5,2.6);
 furn(I,'sofa',5,3.6,Math.PI);furn(I,'counter',6.2,0,Math.PI/2);mergeStatic(I.bg);CASINO.back={x:I.X(5.5),z:I.Z(-5.2)};}
const LOU=bizOwner('luckylou','Lucky Lou','Lucky Lou · The Lucky Duck',{skin:0xe0b18f,shirt:0xf4f1ea,jacket:0x7a1a2a,pants:0x111111,hair:0x3a2a1e,mustache:0x3a2a1e,hairStyle:'bald'},CASINO,1.5,-2.75,0);

// ===== Feather & Torque Customs (outdoor bay) =====
const MODB={x0:65,x1:83,z0:62.8,z1:71.2,in:false,cool:0};
const RHONDA=bizOwner('rhonda','Rhonda','Rhonda · Feather & Torque Customs',{skin:0x8d5a3b,shirt:0x3a4a5a,pants:0x3a4a5a,hair:0x111111,cap:0xff8a1f},null,82.4,63.6,-Math.PI/2,{door:{x:74,z:66}});

// ===== food carts =====
function cartMesh(hex,umb){const g=new THREE.Group();scene.add(g);box(1.5,.85,.8,M(hex,{roughness:.5}),0,.75,0,g);box(1.56,.06,.86,M(0xd8d8d8,{metalness:.5}),0,1.2,0,g);for(const s of [-1,1])for(const t of [-1,1]){const w=cyl(.18,.18,.08,M(0x1a1a1a),s*.55,.18,t*.42,g,10);w.rotation.x=Math.PI/2;}
 cyl(.03,.03,1.4,M(0xc0c0c0,{metalness:.6}),0,1.9,0,g,6);const u=cone(1.1,.45,M(umb),0,2.65,0,g,12);u.castShadow=false;box(.08,.08,.7,M(0x888888),.85,1,0,g);return g;}
const CARTS=[{id:'esteban',name:'Esteban',title:'Esteban · Taco Cart',look:{skin:0xb07a4a,shirt:0xc0392b,pants:0x2b3138,hair:0x111111,mustache:0x111111,cap:0x27ae60},hex:0x27ae60,umb:0xf2c230,path:[[-30,30.6],[30,30.6]],sell:[['Carne asada burrito','burrito',4],['Taco plate (it’s a burrito)','burrito',3],['Chips & salsa','chips',2]]},
 {id:'ruthie',name:'Ruthie',title:'Ruthie · Famous Dogs',look:{skin:0xf2d0b5,shirt:0xf2c230,pants:0x2c5fa8,hair:0xc0392b,hairStyle:'bob'},hex:0xc0392b,umb:0xf4f1ea,path:[[40.6,-22],[40.6,22]],sell:[['Famous dog','hotdog',3],['Soda (it’s juice)','juice',2],['Ice cream sandwich','icecream',3]]}];
for(const C of CARTS){C.g=cartMesh(C.hex,C.umb);C.cx=C.path[0][0];C.cz=C.path[0][1];C.leg=1;C.wait=rand(5,20);C.hits=0;C.down=0;C.mad=0;C.hd=0;
 const o=bizOwner(C.id,C.name,C.title,C.look,null,C.cx,C.cz,0,{cart:C});C.o=o;}
function cartPos(C){const [a,b]=[C.path[0],C.path[1]];return [C.cx,C.cz];}
function cartKnock(C,why){if(C.down>0)return;C.down=90;C.mad=150;C.hits=0;C.g.rotation.z=1.35;C.g.position.y=.35;sNoise(V(C.cx,.5,C.cz),{len:.5,type:'lowpass',f:500,vol:.6});puff(V(C.cx,.6,C.cz),10,0xf0d090);
 for(let i=0;i<3;i++){const s=C.sell[i%C.sell.length];const o=addObj(s[1],s[0],C.cx+rand(-.6,.6),.6,C.cz+rand(-.6,.6),'none',{food:!!FOODV[s[1]]});o.rest=false;o.vel.set(rand(-2,2),2.5,rand(-2,2));}
 chaos(10,`Knocked over ${C.name}’s cart`,V(C.cx,0,C.cz));sayText(C.o,pick(['MY CART!','Are you KIDDING me?!','That’s my livelihood, you feathered—','Okay. Okay. Breathe, '+C.name+'.']),true);qev('cartknock',{id:C.id});}
function cartsUpdate(dt){for(const C of CARTS){const o=C.o;o.sayCD-=dt;C.mad=Math.max(0,C.mad-dt);
  if(C.down>0){C.down-=dt;if(C.down<=0){C.g.rotation.z=0;C.g.position.y=0;}animHuman(o.h,dt,'idle',0,G.t);o.h.g.position.copy(o.pos);continue;}
  const near=dist(o.pos,goose.pos)<4&&!DRV.car;let sp=0;
  if(C.wait>0||near){C.wait-=dt;}else{const t=C.path[C.leg];const dx=t[0]-C.cx,dz=t[1]-C.cz,d=Math.hypot(dx,dz);if(d<.2){C.leg=1-C.leg;C.wait=rand(15,40);}else{sp=.7;C.cx+=dx/d*sp*dt;C.cz+=dz/d*sp*dt;C.hd=Math.atan2(dx,dz);}}
  C.g.position.set(C.cx,0,C.cz);C.g.rotation.y=C.hd+Math.PI/2;
  o.pos.set(C.cx-Math.sin(C.hd)*1.1,0,C.cz-Math.cos(C.hd)*1.1);o.rot=sp?C.hd:Math.atan2(goose.pos.x-o.pos.x,goose.pos.z-o.pos.z)*(near?1:0)+(near?0:C.hd);o.h.g.position.copy(o.pos);o.h.g.rotation.y=o.rot;animHuman(o.h,dt,sp?'walk':'idle',sp,G.t);
  const c=DRV.car;if(c&&Math.hypot(c.pos.x-C.cx,c.pos.z-C.cz)<2.1&&Math.abs(c.sp||c.v||0)>3)cartKnock(C,'car');
  if(!c&&Math.hypot(goose.pos.x-C.cx,goose.pos.z-C.cz)<.9&&Math.abs(goose.speed)>4.3)cartKnock(C,'slam');
  if(o.sayCD<=0&&C.mad<=0&&dist(o.pos,goose.pos)<6&&Math.random()<dt*.15){sayText(o,C.id==='esteban'?pick(['Burritos! Tacos that are burritos!','Hey goose. You hungry? You look hungry.']):pick(['Famous dogs! Famous for being dogs!','Hot dogs, cold sodas, lukewarm ice cream!']));o.sayCD=10;}}}
function cartPeck(){if(INSIDE||DRV.car)return false;for(const C of CARTS){if(C.down>0)continue;if(Math.hypot(goose.pos.x-C.cx,goose.pos.z-C.cz)<1.5){goose.peckT=.3;sPeck(goose.pos);C.hits++;C.g.rotation.z=.12;setTimeout(()=>{if(C.down<=0)C.g.rotation.z=0;},150);if(C.hits>=3)cartKnock(C,'peck');else{sayText(C.o,pick(['Hey! Hey!','Don’t peck the cart.','That’s a commercial vehicle!']),true);C.mad=Math.max(C.mad,20);}return true;}}return false;}
function cartTalk(C){const o=C.o;if(C.down>0)return showDlg(C.title,'“You knocked it OVER. I’m not selling anything to anyone until I pick up every taco. Every. Taco.”',[]);
 const opts=C.sell.map(([nm,kind,pr])=>C.mad>0?[`${nm}: they won’t sell to you`,()=>sayText(o,'Not to YOU.',true)]:bizBuy(nm,pr,o.name,()=>{spawnFood(kind,nm);sayText(o,pick(['Enjoy.','On the house. No, it isn’t.','Careful, it’s hot. It’s not hot.']),true);qev('cartbuy',{id:C.id});}));
 opts.push(['Steal something and run',()=>{const s=pick(C.sell);spawnFood(s[1],s[0]);C.mad=Math.max(C.mad,90);chaos(5,`Stole from ${C.name}’s cart`,goose.pos);skXP('stealth',1);sayText(o,pick(['THIEF!','Did that goose just—','Put that BACK!']),true);}]);
 bizStd(o,opts,C.mad>0?'“You. I remember you.”':C.id==='esteban'?'“Burritos, tacos and chips. The tacos are burritos. Don’t ask. What can I get you?”':'“Famous dogs. Boiled to perfection. Boiled. Like they’re supposed to be. What’ll it be?”');}

// ===== owner menus =====
function bizStd(o,opts,greet){const courier=QUESTS.find(q=>q.type==='courier'&&q.g===o.id&&qState(q)==='active');
 if(courier&&!(goose.holding&&goose.holding.name===courier.p.name))opts.push([`Lost the ${courier.p.name.replace(/^.*?’s /,'')}? Get another`,()=>courierSpawn(courier)]);
 const qs=questsFor(o.id);const job=qs.some(q=>qState(q)==='avail')?' (has a job)':'';opts.push([`Got any work?${job}`,()=>setTimeout(()=>giverTalk(o),60)]);showDlg(o.title,greet,opts);}
function courierFor(o){const h=goose.holding;if(!h)return null;return QUESTS.find(q=>q.type==='courier'&&q.p.to===o.id&&qState(q)==='active'&&h.name===q.p.name)||null;}
function courierSpawn(q){const o=spawnFood(q.p.kind,q.p.name);o.food=false;o.courier=q.id;toast(`<em>${esc(q.p.name)}</em>Pick it up (<span class="kbd">E</span>) and carry it to ${esc((WILDID[q.p.to]||{}).name||'them')}. Waypoint set.`);const p=questGiverPos(q.p.to);if(p)wpSet(p.x,p.z,q.p.name);}
function bizTalk(o){const cq=courierFor(o);if(cq){const h=goose.holding;dropHeld(true);h.gone=true;h.mesh.visible=false;qProgress(cq,1);const g=WILDID[cq.g];sayText(o,'For me? Oh, it’s from '+(g?g.name:'them')+'.',true);return showDlg(o.title,pick(['“Finally. Tell them thanks. Or don’t. I’ll tell them.”','“Is it still warm? It’s not supposed to be warm. Thanks anyway.”','“A goose courier. What a time to be alive.”']),[]);}
 const qs=questsFor(o.id);if(qs.some(q=>qState(q)==='ready'))return giverTalk(o);
 const B=o.menu?o.menu():[[],'…'];bizStd(o,B[0],B[1]);}
BERN.menu=()=>[[bizBuy('A dozen loaves, wholesale',5,'Bernadette',()=>{addBread(12,'Bernadette’s wholesale bread');}),bizBuy('Croissant',2,'Bernadette',()=>spawnFood('roll','Croissant (it’s a roll)')),bizBuy('Baguette',4,'Bernadette',()=>spawnFood('baguette','Fresh baguette')),bizBuy('Birthday cake',14,'Bernadette',()=>spawnFood('cake','Birthday cake (blank: “HAPPY ___”)')),['Rob the register',()=>robStore('bakery',BERN)]],
 G.time<9?'“Morning, sweetie. Everything’s fresh. The bread, the rolls, me.”':'“Everything’s baked today. The day-old stuff goes to the pigeons. That’s where your bread comes from, by the way.”'];
DEBBIE.menu=()=>[[bizBuy('Coffee, black',3,'Donna',()=>{buff('caff',300);LF.energy=Math.min(100,LF.energy+15);qev('coffee');sayText(DEBBIE,'Careful, it’s hot. It’s actually hot.',true);}),bizBuy('Box of donuts',6,'Deb',()=>spawnFood('donuts','Box of Holy Donuts')),bizBuy('Coffee to go (to carry)',3,'Deb',()=>spawnFood('coffee','Large black coffee (to go)')),
 ['Rob the register',()=>{robStore('donut',DEBBIE);setTimeout(()=>{chaos(25,'Tried to rob a donut shop full of cops',goose.pos);G.menace=Math.max(G.menace,62);for(const h of DONUT.cops)h.g.rotation.x=-.1;toast('<em>…In front of two cops.</em>They put down their crullers. Slowly.','bad');},700);}]],
 '“What can I get you, hon? The officers are regulars. Don’t mind them. They don’t mind you. They’ve got crullers.”'];
QUACK.menu=()=>[[bizBuy('Bandages (+35 health)',8,'Dr. Quack',()=>{healGoose(35);toast('<em>Bandaged.</em>Dr. Quack wrapped you like a burrito. You look ridiculous. You feel better.');}),bizBuy('Painkillers (hurt 40% less, 3 min)',12,'Dr. Quack',()=>{buff('numb',180);qev('pharm');}),
 bizBuy('Energy tonic (+30 energy)',6,'Dr. Quack',()=>{LF.energy=Math.min(100,LF.energy+30);toast('<em>Energy tonic.</em>It tastes like a battery. It works like a battery.');}),bizBuy('Antacid (cures food coma and hiccups)',3,'Dr. Quack',()=>{BUFF.coma=0;BUFF.hiccups=0;toast('<em>Antacid.</em>Your stomach files a formal thank-you.');}),['Rob the pharmacy',()=>robStore('pharmacy',QUACK)]],
 `“Health is ${Math.round(HP.v)} out of 100. ${HP.v<50?'That’s bad. Buy something.':'Fine. For a goose.'} I’m a pharmacist, not a vet. Don’t tell anyone I sell to geese.”`];
PARK.menu=()=>[[bizBuy('Wash & dry everything you’re wearing',6,'Mr. Park',()=>{let n=0;for(const k in SAVE.dirt){if(SAVE.dirt[k]>0)n++;SAVE.dirt[k]=0;}persist();qev('wash');toast(`<em>Fresh.</em>${n?'Everything’s clean. Mr. Park folded it while you were wearing it. Somehow.':'It was already clean. He washed it anyway. He loves this.'}`);}),
 bizBuy('Climb into a dryer',2,'Mr. Park',()=>{LF.hyg=100;buff('relaxed',60);hurtGoose(4,'dryer');toast('<em>Tumble dry, low.</em>Hygiene: perfect. Dignity: gone. Mr. Park did not stop you.');}),['Rob the register (it’s quarters)',()=>robStore('laundry',PARK)]],
 '“Wash, dry, fold. I fold everything. I folded a fitted sheet once. People came from three towns to see it.”'];
const DYES=[['pink','Flamingo pink',45],['teal','Mermaid teal',45],['gold','Gold leaf',120]];
JADE.menu=()=>{const o=DYES.map(([k,nm,pr])=>SAVE.feather===k?[`${nm}: you’re wearing it`,()=>{}]:SAVE.shops.dyes.includes(k)?[`${nm}: re-dye (free, you own it)`,()=>{SAVE.feather=k;persist();applyLook();}]:bizBuy(`Dye job: ${nm}`,pr,'Jade',()=>{SAVE.shops.dyes.push(k);SAVE.feather=k;persist();applyLook();puff(V(goose.pos.x,.6,goose.pos.z),12,0xffffff);qev('dye',{id:k});toast(`<em>${nm}.</em>Jade steps back. “Iconic.” It’s in your Wardrobe now too.`);}));
 o.push(['Back to natural white (free)',()=>{SAVE.feather='white';persist();applyLook();}]);
 o.push(unlockedW('tattoo')?['Tattoo: you already have the heart',()=>{}]:bizBuy('Tattoo: heart with “MOM” (it says HONK)',60,'Jade',()=>{SAVE.found.push('tattoo');SAVE.equip.tattoo=true;persist();applyLook();qev('tattoo');toast('<em>Inked.</em>It says HONK. Jade insists it says MOM. It’s in the Wardrobe.');}));
 o.push(bizBuy('Feather trim and blow-out',15,'Jade',()=>{LF.hyg=Math.min(100,LF.hyg+25);buff('relaxed',240);}));o.push(['Rob the register',()=>robStore('salon',JADE)]);
 return [o,'“Salon on this side, tattoos on that side. Same chair. Same me. What are we doing today?”'];};
MURPHY.menu=()=>[[bizBuy('Root beer, pint',3,'Murphy',()=>{healGoose(8);LF.energy=Math.min(100,LF.energy+5);sayText(MURPHY,'On a goose. Lord help me.',true);}),bizBuy('Bar peanuts',1,'Murphy',()=>{LF.hunger=Math.min(110,LF.hunger+8);toast('<em>Bar peanuts.</em>Salty. Possibly from 1994.');}),
 bizBuy('Play darts (3 darts)',2,'Murphy',()=>setTimeout(dartsStart,80)),['Start a bar fight',()=>setTimeout(barFightDlg,60)],['Rob the register',()=>robStore('tavern',MURPHY)]],
 `“What’ll it be? Darts are two bucks. Fights are free, but you pay for what you break.”${SAVE.shops.dartBest?` Best darts: ${SAVE.shops.dartBest}.`:''}`];
LOU.menu=()=>{const back=qState(QUESTS.find(q=>q.id==='bz_c2'))==='done';const o=[[`Blackjack: $10 a hand`,()=>setTimeout(()=>bjDeal(10),60)],[`Blackjack: $50 a hand`,()=>setTimeout(()=>bjDeal(50),60)]];
 o.push(back?['The back room: $250 a hand',()=>setTimeout(()=>bjDeal(250),60)]:['The back room (members only)',()=>sayText(LOU,'Members only, kid. Bring me collateral.',true)]);o.push(['Rob the casino',()=>robStore('casino',LOU)]);
 return [o,`“Welcome to the Lucky Duck, where the duck is lucky and you are not. Blackjack pays three to two. You have $${SAVE.cash}.”`];};
MARTY.menu=()=>[[bizOpen(COMEDY)&&!COMIC.on?['Sign up for the open mic (free)',()=>setTimeout(cmStart,60)]:['Open mic: 7 PM to 1 AM',()=>{}],['Rob the register',()=>robStore('comedy',MARTY)]],
 `“Open mic. Five jokes. You say the setup, I’ll be honest, nobody listens to the setup. Honk the punchline on the beat. Laughs pay.”${SAVE.shops.cmBest?` Your best set: ${SAVE.shops.cmBest}/5.`:''}`];
RHONDA.menu=()=>[[],'“Feather & Torque Customs. Pull a car into the bay and stop: repairs, a respray, engine work. A respray on a hot car makes the cops lose track. I didn’t say that.”'];

// ===== the mod shop =====
function modTalk(){const c=DRV.car;if(c&&c.pos.x>MODB.x0&&c.pos.x<MODB.x1&&c.pos.z>MODB.z0&&c.pos.z<MODB.z1){c.sp=0;if(c.vel)c.vel.set(0,0,0);modDlg(c);return true;}if(!DRV.car&&dist(RHONDA.pos,goose.pos)<3){bizTalk(RHONDA);return true;}return false;}
function modDlg(c){if(!(G.time>=7&&G.time<20))return showDlg('Feather & Torque Customs','The roll-up door is down. A sign: “OPEN 7 AM – 8 PM. HONK FOR SERVICE.” You honk. Nothing.',[]);
 if(c.burnt)return showDlg(RHONDA.title,'“That’s not a car anymore. That’s a sculpture. Dmitri buys scrap.”',[]);
 const P=c.parts||[];const nd=P.filter(p=>p.off||p.hp<p.hp0||p.cr).length;const fix=nd||(c.dmg||0)>5?20+nd*12:0;const st=c.stage||0;const SP=[120,260,500];
 const o=[];if(fix)o.push([`Fix everything ($${fix})`,()=>{if(!spendCash(fix,'Rhonda'))return;carRepair(c);c.dmg=0;c.fuel=100;sayText(RHONDA,'Good as new. Better. I don’t do “as new.”',true);qev('mod',{k:'repair'});}]);else o.push(['Fill it up (free with a smile)',()=>{c.fuel=100;sayText(RHONDA,'Filled. You did not smile.',true);}]);
 o.push([`Respray ($40)${c.stolen||!c.owned?' · cops lose track':''}`,()=>{if(!spendCash(40,'Rhonda'))return;const hex=pick([0xc0392b,0x2c5fa8,0x27ae60,0xf2c230,0x111111,0xf4f4f4,0x8e44ad,0xe67e22,0x5fc6c0,0xf6a5c8]);const m=new THREE.MeshStandardMaterial({color:col(hex),roughness:.3,metalness:.55});c.g.traverse(q=>{if(q.isMesh&&q.material&&q.material.metalness===.55&&q.material.roughness===.3)q.material=m;});c.hex=hex;
  if(!c.owned&&G.menace>0){G.menace=Math.max(0,G.menace-30);toast('<em>Fresh paint.</em>The car you stole is now a different car. Legally, no. Practically, yes. Menace down.');}else toast('<em>Fresh paint.</em>Still smells like it.');qev('mod',{k:'paint'});}]);
 if(st<3)o.push([`Engine stage ${st+1} ($${SP[st]}) · +12% speed`,()=>{if(!spendCash(SP[st],'Rhonda'))return;c.stage=st+1;c.perf=(c.perf||1)*1.12;if(c.owned&&c.model){SAVE.shops.mods[c.model]=c.stage;persist();}sTone(c.pos,90,300,.6,'sawtooth',.12);sayText(RHONDA,pick(['Listen to that.','She purrs now. She used to cough.','I took out the governor. And the cupholder.']),true);qev('mod',{k:'engine'});}]);
 else o.push(['Engine: maxed out',()=>sayText(RHONDA,'Any more and it’s a rocket. I don’t have the license for rockets. Yet.',true)]);
 showDlg(RHONDA.title,`“${carLabel(c).replace(/^./,m=>m.toUpperCase())}. ${nd?`${nd} thing${nd>1?'s':''} wrong with it.`:'Not a scratch. Suspicious.'} Engine stage ${st}/3.${c.owned?'':' Not yours, is it. I don’t ask.'}”`,o);}
function modUpdate(dt){animHuman(RHONDA.h,dt,'idle',0,G.t);const c=DRV.car;if(!c){MODB.in=false;return;}const inBay=c.pos.x>MODB.x0&&c.pos.x<MODB.x1&&c.pos.z>MODB.z0&&c.pos.z<MODB.z1;if(!inBay){MODB.in=false;return;}
 if(!MODB.in&&Math.abs(c.sp||0)<1.2&&!G.dlg){MODB.in=true;modDlg(c);}}

// ===== darts =====
const DARTS={on:false,n:0,tot:0,t:0,x:0,y:0,amp:.6,last:''};const DART_ORDER=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
function dartsStart(){if(DARTS.on)return;DARTS.on=true;DARTS.n=3;DARTS.tot=0;DARTS.t=rand(0,9);DARTS.amp=.6;DARTS.last='';goose.pos.set(TAVERN.board.x+3,0,TAVERN.board.z);goose.h=-Math.PI/2;toast('<em>Darts.</em>Click to throw. Hold <span class="kbd">C</span> to steady your wing. Three darts.');}
function dartScore(x,y){const r=Math.hypot(x,y);if(r<.06)return 50;if(r<.14)return 25;if(r>1)return 0;const a=(Math.atan2(x,-y)/(Math.PI*2)+1+1/40)%1;const v=DART_ORDER[Math.floor(a*20)];return r>.55&&r<.63?v*3:r>.92?v*2:v;}
function dartThrow(){if(!DARTS.on||DARTS.n<=0)return false;const s=dartScore(DARTS.x,DARTS.y);DARTS.tot+=s;DARTS.n--;DARTS.last=s===50?'BULLSEYE! 50':s===25?'Outer bull, 25':s?`${s}`:'Missed the board';sNoise(goose.pos,{len:.06,type:'bandpass',f:1800,vol:.25,a:.002});goose.peckT=.3;
 if(DARTS.n<=0){const tot=DARTS.tot;DARTS.on=false;dartsHud(true);if(tot>(SAVE.shops.dartBest||0))SAVE.shops.dartBest=tot;persist();const pay=tot>=120?20:tot>=80?8:0;if(pay)addCash(pay,`Darts: ${tot} points (Murphy pays the house pot)`);toast(`<em>Darts: ${tot} points.</em>${tot>=100?'The regulars go quiet. Then they cheer.':tot>=50?'Respectable. For a goose.':'Murphy pretends not to see.'}`);qev('darts',{s:tot});skXP('strength',tot/40);setTimeout(()=>dartsHud(false),1600);}
 return true;}
function dartsUpdate(dt){if(!DARTS.on){return;}if(INSIDE!==TAVERN){DARTS.on=false;dartsHud(false);return;}DARTS.t+=dt;DARTS.amp=goose.crouch?Math.max(.26,DARTS.amp-dt*.25):Math.min(.6,DARTS.amp+dt*.4);const t=DARTS.t,A=DARTS.amp;DARTS.x=Math.sin(t*1.9)*A+Math.sin(t*4.3)*A*.25;DARTS.y=Math.cos(t*1.45)*A+Math.sin(t*3.7)*A*.25;dartsHud(true);}
function dartsHud(show){let e=$('darthud');if(!show){if(e)e.style.display='none';return;}if(!e){e=document.createElement('canvas');e.id='darthud';e.width=300;e.height=340;e.style.cssText='position:fixed;left:50%;top:50%;transform:translate(-50%,-55%);width:240px;height:272px;z-index:40;pointer-events:none';document.body.appendChild(e);}
 e.style.display='block';const g=e.getContext('2d'),c=150,R=130;g.clearRect(0,0,300,340);g.fillStyle='#111';g.beginPath();g.arc(c,c,R+8,0,7);g.fill();
 for(let i=0;i<20;i++){const a0=(i-.5)/20*Math.PI*2-Math.PI/2,a1=(i+.5)/20*Math.PI*2-Math.PI/2;for(const [r0,r1,cl] of [[.14,.55,i%2?'#f4ecd8':'#1a1a1a'],[.55,.63,i%2?'#27ae60':'#c0392b'],[.63,.92,i%2?'#f4ecd8':'#1a1a1a'],[.92,1,i%2?'#27ae60':'#c0392b']]){g.fillStyle=cl;g.beginPath();g.arc(c,c,R*r1,a0,a1);g.arc(c,c,R*r0,a1,a0,true);g.fill();}}
 g.fillStyle='#27ae60';g.beginPath();g.arc(c,c,R*.14,0,7);g.fill();g.fillStyle='#c0392b';g.beginPath();g.arc(c,c,R*.06,0,7);g.fill();
 if(DARTS.on){const x=c+DARTS.x*R,y=c+DARTS.y*R;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(x,y,10,0,7);g.moveTo(x-16,y);g.lineTo(x+16,y);g.moveTo(x,y-16);g.lineTo(x,y+16);g.stroke();}
 g.fillStyle='rgba(18,20,26,.85)';g.fillRect(20,292,260,44);g.fillStyle='#ffd58a';g.font='800 17px Inter, Arial';g.textAlign='center';g.fillText(`${DARTS.tot} pts · ${DARTS.n} dart${DARTS.n===1?'':'s'} left${DARTS.last?' · '+DARTS.last:''}`,c,320);}

// ===== bar fights =====
function barFightDlg(){if(TAVERN.foe)return;const opts=TAVERN.pats.map(P=>[`${P.name} (${P.sp}) · side bet $${P.bet}`,()=>{if(SAVE.cash<P.bet){sayText(MURPHY,'You can’t cover the bet. Sit down.',true);return;}setTimeout(()=>barFight(P),200);}]);
 showDlg(MURPHY.title,'“Pick one. Loser covers the side bet. Nobody calls the cops, because the cops are at the donut shop.”',opts);}
function barFight(P){const I=TAVERN;const a={id:'tav'+P.tier,name:P.name,mesh:P.mesh,pos:V(I.X(1.5),0,I.Z(.5)),rot:-Math.PI/2,spd:0,sayCD:0,bubbleT:0,h2:1.1,path:[],wait:0,state:'fight',t:0,club:true,tav:true,ox:I.ox,oz:I.oz,P,lines:['…']};
 goose.pos.set(I.X(-1.5),0,I.Z(.5));goose.h=Math.PI/2;TAVERN.foe=a;fightStart(a,'bar');a.fight.hp=a.fight.max=P.hp;a.fight.dmg=P.dmg;a.fight.st='stagger';a.fight.t=1.2;sayText(a,pick(['You lookin’ at my drink?','Outside. No, in here. Right here.','I’ve been waiting all week for this.']),true);sayText(MURPHY,'Not the mirror! Anything but the mirror!',true);}
function barEnd(won){const a=TAVERN.foe;if(!a)return;TAVERN.foe=null;const P=a.P;setTimeout(()=>{a.mesh.g.position.copy(P.home);a.mesh.g.rotation.set(0,P.rot0,0);},won?3500:1200);
 if(won){addCash(P.bet,`Bar fight: beat ${P.name}`);sayText(MURPHY,pick(['That’s coming out of somebody’s tab.','Somebody get Doug some ice.','The goose! Again!']),true);qev('barfight',{s:P.tier});skXP('strength',2);}
 else{const fee=Math.min(SAVE.cash,P.bet);if(fee)SAVE.cash-=fee;persist();toast(`<em>You lost the bar fight.</em>${fee?`$${fee} side bet to ${P.name}. `:''}Murphy says no hard feelings. There are hard feelings.`,'bad');}}
function tavernUpdate(dt){if(INSIDE!==TAVERN)return;for(const P of TAVERN.pats)if(!TAVERN.foe||TAVERN.foe.P!==P)P.mesh.g.rotation.x=Math.sin(G.t*1.3+P.tier)*.03;
 const a=TAVERN.foe;if(!a)return;if(a.fight)fightActor(a,dt);a.mesh.g.position.set(a.pos.x,0,a.pos.z);a.mesh.g.rotation.y=a.rot;fightPose(a);fightUpdate(dt);if(!a.fight){barEnd(false);return;}if(a.fight.st==='down'&&!a.won){a.won=true;barEnd(true);}}
function ringFoe(){return INSIDE===CLUB&&CLUB.foe?CLUB.foe:INSIDE===TAVERN&&TAVERN.foe?TAVERN.foe:null;}

// ===== casino: slots and blackjack =====
const SLOTSYM=['🍞','🦆','🍒','🔔','7','🪿'];
function slotSpin(){if(!spendCash(5,'the slot machine'))return;const r=[0,0,0].map(()=>Math.floor(Math.random()*6));const [a,b,c]=r;let win=0,line='Nothing. The machine makes a sad noise. It sounds like you.';
 if(a===b&&b===c){win=a===5?200:60;line=a===5?'THREE GEESE. JACKPOT. The machine screams. Lou looks over. Lou does not look happy.':'Three of a kind! Bells. Lights. A small amount of dignity.';}else if(a===b||b===c||a===c){win=5;line='A pair. You get your five dollars back. The machine calls this “winning.”';}
 sTone(null,300,900,.25,'square',.08);if(win){addCash(win,'Slots');qev('slots',{s:win});if(win>5)sFanfare();}
 showDlg('Slot machine · The Lucky Duck',`[ ${r.map(i=>SLOTSYM[i]).join(' | ')} ]  ${line}`,[['Spin again ($5)',()=>setTimeout(slotSpin,60)],['Walk away',()=>{}]]);}
const BJ={p:[],d:[],bet:0};const card=()=>1+Math.floor(Math.random()*13);const cName=c=>({1:'A',11:'J',12:'Q',13:'K'}[c]||String(c))+pick(['♠','♥','♦','♣']);
function bjVal(h){let s=0,a=0;for(const c of h){s+=c===1?11:Math.min(10,c);if(c===1)a++;}while(s>21&&a){s-=10;a--;}return s;}
function bjDeal(bet){if(!spendCash(bet,'Lucky Lou'))return;BJ.bet=bet;BJ.p=[card(),card()];BJ.d=[card(),card()];BJ.pn=BJ.p.map(cName);BJ.dn=BJ.d.map(cName);if(bjVal(BJ.p)===21)return bjEnd(bjVal(BJ.d)===21?'push':'bj');bjShow();}
function bjShow(){const s=bjVal(BJ.p);showDlg('Blackjack · Lucky Lou',`You: ${BJ.pn.join(' ')} (${s}). Lou shows: ${BJ.dn[0]}. Bet: $${BJ.bet}.`,[['Hit',()=>{BJ.p.push(card());BJ.pn.push(cName(BJ.p[BJ.p.length-1]));if(bjVal(BJ.p)>21)setTimeout(()=>bjEnd('bust'),60);else setTimeout(bjShow,60);}],['Stand',()=>setTimeout(bjStand,60)],...(SAVE.cash>=BJ.bet&&BJ.p.length===2?[['Double down',()=>{SAVE.cash-=BJ.bet;BJ.bet*=2;BJ.p.push(card());BJ.pn.push(cName(BJ.p[2]));setTimeout(()=>bjVal(BJ.p)>21?bjEnd('bust'):bjStand(),60);}]]:[])]);}
function bjStand(){while(bjVal(BJ.d)<17){BJ.d.push(card());BJ.dn.push(cName(BJ.d[BJ.d.length-1]));}const p=bjVal(BJ.p),d=bjVal(BJ.d);bjEnd(d>21||p>d?'win':p===d?'push':'lose');}
function bjEnd(r){const b=BJ.bet;let pay=0,line='';if(r==='bj'){pay=Math.round(b*2.5);line='Blackjack! Lou pays three to two and mutters something about geese.';}else if(r==='win'){pay=b*2;line=pick(['You win. Lou slides the chips over like they owe him money.','Winner. Lou checks under the table for a second goose.']);}else if(r==='push'){pay=b;line='Push. Nobody wins. Lou looks relieved.';}else if(r==='bust'){line='Bust. Lou sweeps your chips away with real tenderness.';}else line=pick(['House wins. The house always wins. The house is Lou.','Lou wins. He doesn’t even smile. That’s worse.']);
 if(pay){addCash(pay,'Blackjack');}if(r==='win'||r==='bj')qev('blackjack',{s:pay-b});
 showDlg('Blackjack · Lucky Lou',`You: ${BJ.pn.join(' ')} (${bjVal(BJ.p)}). Lou: ${BJ.dn.join(' ')} (${bjVal(BJ.d)}). ${line}`,[[`Deal again ($${b})`,()=>setTimeout(()=>bjDeal(b),60)],['Leave the table',()=>{}]]);}

// ===== comedy: honk the punchline on the beat =====
const JOKES=[['So a goose walks into a bar.','The bar is closed now.'],['My therapist says I have a fear of commitment.','I left her in the middle of that sentence.'],['Humans have a thing called “rent.”','You pay to live somewhere. Every month. Forever.'],['I tried to use a doorknob once.','No thumbs. The door won.'],['The Mayor says geese are a nuisance.','I say the Mayor is a nuisance. I say it to his car.'],['Animal Control caught me last week.','They caught a duck. I’m still mad about it. Not for me.'],['People ask why I chase them.','I don’t know. I didn’t choose the honk life.'],['I went to the bank for a loan.','They asked for collateral. I offered bread.']];
const COMIC={on:false,i:0,score:0,ph:'',t:0,w0:0,hit:null,jokes:[]};
function cmStart(){if(COMIC.on)return;COMIC.on=true;COMIC.i=0;COMIC.score=0;COMIC.jokes=[...JOKES].sort(()=>Math.random()-.5).slice(0,5);COMIC.ph='setup';COMIC.t=2.4;COMIC.hit=null;goose.pos.set(COMEDY.X(0),.4,COMEDY.Z(-2.9));goose.h=0;sayText(MARTY,'Next up… a goose. Be nice. Or don’t, it’s a goose.',true);}
function cmHonk(){if(!COMIC.on||COMIC.ph!=='beat'||COMIC.hit!==null)return false;const m=1-COMIC.t/1.6;COMIC.hit=m>=COMIC.w0&&m<=COMIC.w0+.16;COMIC.ph='react';COMIC.t=1.3;
 if(COMIC.hit){COMIC.score++;for(const c of COMEDY.crowd)c.g.position.y=.25;sNoise(null,{len:.9,type:'bandpass',f:900,q:.5,vol:.25,a:.05});}else sTone(null,220,160,.4,'sine',.08);return false;}
function cmUpdate(dt){if(!COMIC.on){cmHud(null);return;}if(INSIDE!==COMEDY){COMIC.on=false;cmHud(null);return;}COMIC.t-=dt;for(const c of COMEDY.crowd)c.g.position.y=Math.max(0,c.g.position.y-dt*.6);const J=COMIC.jokes[COMIC.i];
 if(COMIC.ph==='setup'){cmHud(`<div style="font-size:12px;color:#aaa">JOKE ${COMIC.i+1}/5 · laughs ${COMIC.score}</div>“${esc(J[0])}”`);if(COMIC.t<=0){COMIC.ph='beat';COMIC.t=1.6;COMIC.w0=rand(.35,.72);COMIC.hit=null;}}
 else if(COMIC.ph==='beat'){const m=1-COMIC.t/1.6;cmHud(`<div style="font-size:12px;color:#aaa">HONK THE PUNCHLINE ON THE BEAT</div><div style="position:relative;width:300px;height:16px;margin:6px auto 0;background:#333;border-radius:8px"><div style="position:absolute;left:${COMIC.w0*100}%;width:16%;top:0;bottom:0;background:#27ae60;border-radius:8px"></div><div style="position:absolute;left:calc(${m*100}% - 3px);width:6px;top:-4px;bottom:-4px;background:#fff;border-radius:3px"></div></div>`);if(COMIC.t<=0){COMIC.hit=false;COMIC.ph='react';COMIC.t=1.3;COMIC.silent=true;}}
 else if(COMIC.ph==='react'){cmHud(`“${esc(J[1])}” <div style="font-size:13px;margin-top:4px;color:${COMIC.hit?'#7ed97e':'#e0484b'}">${COMIC.hit?pick(['BIG LAUGH.','The raccoon snorts. That counts.','Applause. Real applause.']):COMIC.silent?'Crickets. An actual cricket. In the back.':pick(['Groan.','Wrong beat. Someone coughs.','A possum boos. Politely.'])}</div>`);if(COMIC.t<=0){COMIC.silent=false;COMIC.i++;if(COMIC.i>=5)cmEnd();else{COMIC.ph='setup';COMIC.t=2.4;}}}}
function cmEnd(){COMIC.on=false;cmHud(null);const s=COMIC.score;if(s>(SAVE.shops.cmBest||0))SAVE.shops.cmBest=s;persist();const pay=s*6+(s===5?30:0);if(pay)addCash(pay,`Open mic: ${s}/5 laughs, plus tips`);skXP('charm',s);qev('comedy',{s});
 sayText(MARTY,s===5?'A PERFECT SET. From a GOOSE.':s>=3?'Not bad. Come back next week.':'We’ve all been there. Not like that, though.',true);toast(`<em>Open mic: ${s}/5.</em>${s===5?'Standing ovation. The skunk is crying.':s>=3?'Solid set.':'Tough room.'}`);}
function cmHud(html){let e=$('cmhud');if(!html){if(e)e.style.display='none';return;}if(!e){e=document.createElement('div');e.id='cmhud';e.style.cssText='position:fixed;left:50%;top:116px;transform:translateX(-50%);padding:10px 18px;border-radius:12px;background:rgba(18,20,26,.88);color:#fff;font:700 16px Inter,Arial;text-align:center;max-width:460px;z-index:40';document.body.appendChild(e);}e.style.display='block';e.innerHTML=html;}

// ===== glue =====
function bizNear(){if(INSIDE){for(const o of BIZOWN)if(o.I===INSIDE&&dist(o.pos,goose.pos)<3)return o;return null;}if(DRV.car)return null;for(const o of BIZOWN)if(!o.I&&dist(o.pos,goose.pos)<(o.cart?2.4:3))return o;return null;}
function bizTalkAny(){if(INSIDE===CASINO&&!COMIC.on){for(const s of CASINO.slots)if(Math.hypot(goose.pos.x-s.x,goose.pos.z-s.z)<1.4){slotSpin();return true;}}
 if(INSIDE===TAVERN&&Math.hypot(goose.pos.x-TAVERN.board.x,goose.pos.z-TAVERN.board.z)<3.2&&!DARTS.on&&!TAVERN.foe){showDlg('Dartboard','A dartboard with a picture of the Mayor taped over it. Then someone took the Mayor off. Then put him back.',[bizBuy('Play darts (3 darts)',2,'Murphy',()=>setTimeout(dartsStart,80))]);return true;}
 const o=bizNear();if(!o)return false;if(o.cart)cartTalk(o.cart);else if(o===RHONDA)modTalk();else bizTalk(o);return true;}
function bizClick(){if(DARTS.on)return dartThrow();if(COMIC.on)return true;return cartPeck();}
function bizPrompt(){if(TAVERN.foe)return 'BAR FIGHT! <span class="kbd">Click</span> peck · <span class="kbd">C</span> block · <span class="kbd">F</span> hiss';if(DARTS.on)return '<span class="kbd">Click</span> Throw · hold <span class="kbd">C</span> to steady';if(COMIC.on)return 'Honk the punchline on the beat';
 if(INSIDE===CASINO)for(const s of CASINO.slots)if(Math.hypot(goose.pos.x-s.x,goose.pos.z-s.z)<1.4)return '<span class="kbd">T</span> Play the slots ($5)';
 if(INSIDE===TAVERN&&Math.hypot(goose.pos.x-TAVERN.board.x,goose.pos.z-TAVERN.board.z)<3.2)return '<span class="kbd">T</span> Play darts ($2)';
 if(!INSIDE&&DRV.car){const c=DRV.car;if(c.pos.x>MODB.x0-3&&c.pos.x<MODB.x1+3&&c.pos.z>MODB.z0-3&&c.pos.z<MODB.z1+4)return 'Pull into the bay and stop (or press <span class="kbd">T</span>). Rhonda fixes, paints and tunes.';return null;}
 const o=bizNear();if(o){const qs=questsFor(o.id);const cq=courierFor(o);const st=cq?' (deliver it!)':qs.some(q=>qState(q)==='ready')?' (quest done!)':qs.some(q=>qState(q)==='avail')?' (has a job)':'';return `<span class="kbd">T</span> Talk to ${esc(o.name)}${st}`;}
 if(!INSIDE){const nd=nearDoorOf();if(nd&&nd[1]==='door'&&nd[0].kind==='biz'){const I=nd[0];return bizOpen(I)?esc(I.name):`${esc(I.name)} is closed. Open ${fmtH(I.hours[0])} – ${fmtH(I.hours[1])}.`;}}return null;}
function bizDoor(I){if(bizOpen(I))enterInterior(I,'door');else if(G.t>(I.tipT||0)){I.tipT=G.t+15;toast(`<em>${esc(I.name)}: closed.</em>Open ${fmtH(I.hours[0])} – ${fmtH(I.hours[1])}.`);}}
function bizUpdate(dt){cartsUpdate(dt);modUpdate(dt);dartsUpdate(dt);cmUpdate(dt);tavernUpdate(dt);
 if(INSIDE)for(const o of BIZOWN)if(o.I===INSIDE){o.sayCD-=dt;const gd=dist(o.pos,goose.pos);if(gd<4)o.rot+=clamp(angD(o.rot,Math.atan2(goose.pos.x-o.pos.x,goose.pos.z-o.pos.z)),-3*dt,3*dt);o.h.g.rotation.y=o.rot;animHuman(o.h,dt,'idle',0,G.t);}
 if(INSIDE===DONUT)for(const h of DONUT.cops)animHuman(h,dt,'sit',0,G.t);}
function courierInit(){}

// ===== quests =====
QUESTS.push(
 {id:'bz_b1',g:'bern',t:'The Wake',a:'Murphy at the tavern ordered a rum cake. For a wake. Or a birthday. He was vague, and then he cried. Carry it over. Don’t eat it.',d:'He cried again. Good crying, I think. Here’s your cut.',type:'courier',p:{to:'murphy',kind:'cake',name:'Bernadette’s rum cake'},r:20},
 {id:'bz_b2',g:'bern',t:'Pigeon Problem',a:'The pigeons out back have unionized. Go honk at the wildlife until a dozen of them reconsider their position.',d:'They’ve dispersed. The union is in shambles. I feel terrible. Here.',type:'scare',p:{n:12},r:25,req:'bz_b1'},
 {id:'bz_b3',g:'bern',t:'Bread Wars',a:'Those food carts sell pretzels and tortillas. That’s bread that made bad choices. Knock over two carts. I don’t want to know which.',d:'I heard. Everyone heard. Have a croissant. Have money.',type:'ev',p:{ev:'cartknock',n:2},r:40,req:'bz_b2'},
 {id:'bz_d1',g:'donna',t:'Coffee Run',a:'Rhonda at the mod shop on the south road takes her coffee black, hot and delivered by a bird. Today that’s you.',d:'She texted me a thumbs up. Rhonda doesn’t text. Here.',type:'courier',p:{to:'rhonda',kind:'coffee',name:'Rhonda’s large black coffee'},r:15},
 {id:'bz_d2',g:'donna',t:'Regulars',a:'Officers Dan and Reyes haven’t been in all week. Go honk at them. Remind them we exist. Gently.',d:'They came in! Startled, but they came in. Bought six crullers.',type:'honkat',p:{who:['dan','reyes'],n:2},r:30,req:'bz_d1'},
 {id:'bz_d3',g:'donna',t:'Box Drop',a:'Buy a box of donuts and leave it on the police station steps. Anonymous. Like a guardian angel with sprinkles.',d:'They think it was the Mayor. Let them. Here’s your cut.',type:'dropAt',p:{kinds:['donuts'],n:1,x:107,z:-34.5,r:6},r:35,req:'bz_d2'},
 {id:'bz_m1',g:'murphy',t:'Last Call',a:'Someone has to throw the first punch tonight and it isn’t going to be me. Bad shoulder. Start a bar fight. Win it.',d:'Beautiful. Nothing broken. Well. Something broken. Not the mirror.',type:'ev',p:{ev:'barfight'},r:30},
 {id:'bz_m2',g:'murphy',t:'Bullseye',a:'Nobody’s scored eighty on that board in one round since 1987. It was me. Your turn. Hold C to steady.',d:'Eighty. On a Tuesday. By a goose. I need to sit down.',type:'ev',p:{ev:'darts',min:80},r:30},
 {id:'bz_m3',g:'murphy',t:'Clean Towels',a:'Take my bar towels to Mr. Park at Suds City. Don’t smell them. Don’t ask about the stain.',d:'Park says they’re the worst towels he’s ever seen. He sounded thrilled.',type:'courier',p:{to:'park',kind:'basket',name:'Murphy’s bar towels'},r:20,req:'bz_m1'},
 {id:'bz_m4',g:'murphy',t:'Competition',a:'T-Bone says nobody in this town is funny. Go up at the Honk Hole open mic and get three laughs. I just want him to stop saying it.',d:'Three laughs. T-Bone has gone quiet. Best night of my life.',type:'ev',p:{ev:'comedy',min:3},r:45,req:'bz_m2'},
 {id:'bz_r1',g:'rhonda',t:'Parts Run',a:'I lost my nine-sixteenths wrench. Bring me a wrench. Any wrench. The hardware store, the junkyard, your neighbor.',d:'That’s a thirteen-millimeter. I’ll make it work. I make everything work.',type:'bring',p:{kinds:['wrench'],n:1},r:25},
 {id:'bz_r2',g:'rhonda',t:'Burn Rubber',a:'Want to see what a car can do? Drift for three seconds straight. Handbrake is Space. I’m legally required to say don’t.',d:'Three seconds. Smoke everywhere. I didn’t see anything. Here.',type:'drift',p:{t:3},r:30,req:'bz_r1'},
 {id:'bz_r3',g:'rhonda',t:'Overflow',a:'Dmitri at the junkyard and I trade favors. Sell him a car. Any car. I didn’t say “stolen.” I said “a car.”',d:'Dmitri says thanks. He said it in a way that worried me. Here.',type:'chop',p:{n:1},r:50,req:'bz_r2'},
 {id:'bz_c1',g:'luckylou',t:'Beginner’s Luck',a:'Win one hand of blackjack at my table. I want to see if a goose counts cards. I want to see if a goose counts.',d:'You won. I’ll be watching you. Mostly your wings.',type:'ev',p:{ev:'blackjack'},r:20},
 {id:'bz_c2',g:'luckylou',t:'Collateral',a:'High rollers bring collateral. Bring me a gold bar and the back room is yours. Vic keeps one in his safe and never locks it. You didn’t hear that from me.',d:'Solid gold. Welcome to the back room. $250 a hand. Try not to cry on the felt.',type:'bring',p:{kinds:['goldbar'],n:1},r:60,req:'bz_c1'},
 {id:'bz_c3',g:'luckylou',t:'The Ringer',a:'I’ve got money on the Feather Club. Win a fight there against Big Lenore or tougher. I handle the betting. You handle the hitting.',d:'Paid out at eleven to one. You’re my favorite investment. Don’t tell my other investments.',type:'ev',p:{ev:'clubwin',min:2},r:100,req:'bz_c2'},
 {id:'bz_p1',g:'quack',t:'Prescription Pickup',a:'Bernadette at the bakery needs her back pills. They’re in this bag. Don’t open it. It’s ibuprofen, but it’s private ibuprofen.',d:'Delivered with no questions asked. HIPAA-compliant goose.',type:'courier',p:{to:'bern',kind:'paper',name:'Bernadette’s prescription bag'},r:15},
 {id:'bz_p2',g:'quack',t:'Clinical Trial',a:'I’m running a study on how much punishment a goose can take. Take sixty points of damage. Any way you like. Then come back. For science.',d:'Sixty points. Remarkable. You should be dead. I’m writing a paper.',type:'ev',p:{ev:'hurt',sum:true,n:60},r:40,req:'bz_p1'},
 {id:'bz_p3',g:'quack',t:'Sample Collection',a:'I need a bottle of the hot sauce from the market for a… medical… thing. Do not taste it. It is a controlled substance in two states.',d:'Thank you. For the paper. Not for my eggs.',type:'bring',p:{kinds:['hotsauce'],n:1},r:25,req:'bz_p2'},
 {id:'bz_k1',g:'park',t:'Fresh Towels',a:'Jade at Plume & Ink needs her salon towels. I folded them. They are the best thing I made this week. Carry them carefully.',d:'She said they were folded perfectly. I know. I know.',type:'courier',p:{to:'jade',kind:'basket',name:'Mr. Park’s folded towels'},r:15},
 {id:'bz_k2',g:'park',t:'Illegal Dumping',a:'People keep dumping trash at my door. Find three trash cans in town and knock them over. Send a message. The message is chaos.',d:'Message received. By everyone. Here.',type:'tip',p:{n:3},r:20,req:'bz_k1'},
 {id:'bz_k3',g:'park',t:'Spin Cycle',a:'The pond is the original washing machine. Go soak in it for ten seconds. You smell like a tavern.',d:'Better. You smell like a pond now. That’s your natural scent.',type:'swim',p:{t:10},r:15,req:'bz_k2'},
 {id:'bz_j1',g:'jade',t:'New Look',a:'Every goose is white or grey. Boring. Get a dye job here. Any color. I need a portfolio.',d:'Stunning. I took fourteen pictures. Here’s a model fee.',type:'ev',p:{ev:'dye'},r:30},
 {id:'bz_j2',g:'jade',t:'Muse',a:'I need inspiration. A pink lawn flamingo. Somebody’s yard has one. Liberate it.',d:'She’s perfect. I’m calling her Inspiration. Not Flamingo. Inspiration.',type:'bring',p:{kinds:['flamingo'],n:1},r:30,req:'bz_j1'},
 {id:'bz_j3',g:'jade',t:'Walking Billboard',a:'Go make eight shots at the basketball court with your new look. People will ask where you got it. Tell them Plume & Ink.',d:'Three people came in asking for “the goose.” I said I don’t do geese. I do one goose.',type:'ev',p:{ev:'bb',min:8},r:35,req:'bz_j2'},
 {id:'bz_e1',g:'esteban',t:'Queso Emergency',a:'I’m out of cheese. The market has cheese. You have a mouth. Go.',d:'Cheese. Beautiful cheese. You saved the queso.',type:'bring',p:{kinds:['cheese'],n:1},r:15},
 {id:'bz_e2',g:'esteban',t:'Catering',a:'Marty at the Honk Hole ordered a burrito for before his set. Extra hot. Deliver it.',d:'He says it’s the funniest thing on the menu. I don’t know what that means. Here.',type:'courier',p:{to:'marty',kind:'burrito',name:'Marty’s burrito (extra hot)'},r:20,req:'bz_e1'},
 {id:'bz_e3',g:'esteban',t:'Turf War',a:'Ruthie parked her hot dog cart on MY sidewalk. Tip it over. Respectfully.',d:'I heard the crash from here. I feel bad. I feel good. I feel both.',type:'ev',p:{ev:'cartknock',id:'ruthie'},r:30,req:'bz_e2'},
 {id:'bz_u1',g:'ruthie',t:'Taste Test',a:'Donna at the donut shop says donuts beat hot dogs. Take her this dog. Watch her face.',d:'She ate the whole thing? In front of the cops? I WIN.',type:'courier',p:{to:'donna',kind:'hotdog',name:'Ruthie’s Famous Dog'},r:15},
 {id:'bz_u2',g:'ruthie',t:'Payback',a:'Esteban told everyone my dogs are boiled. They ARE boiled. That’s not the POINT. Tip his cart.',d:'Tacos on the sidewalk. Justice is a dish served boiled.',type:'ev',p:{ev:'cartknock',id:'esteban'},r:30,req:'bz_u1'},
 {id:'bz_o1',g:'marty',t:'Tough Room',a:'Open mic tonight, 7 PM to 1 AM. Get two laughs. Two. My mother got two once. She was heckling.',d:'Two laughs! You’re funnier than my mother. Don’t tell her.',type:'ev',p:{ev:'comedy',min:2},r:25},
 {id:'bz_o2',g:'marty',t:'Material',a:'Comedy is observation. Go honk at Linda from the HOA and Gary from the neighborhood watch. Observe them. Write it down. You can’t write.',d:'Linda filed a complaint about you with the HOA. That’s a bit. That’s a whole bit.',type:'honkat',p:{who:['barbara','gary'],n:2},r:30,req:'bz_o1'},
 {id:'bz_o3',g:'marty',t:'Headliner',a:'Five for five. A perfect set. Do that and you headline Saturday. We don’t have Saturdays. We have a Tuesday that runs long.',d:'A perfect set. I’m putting your name on the sign. Well. “GOOSE.”',type:'ev',p:{ev:'comedy',min:5},r:60,req:'bz_o2'});
for(const q of QUESTS)if(q.id.startsWith('bz_'))(QBY[q.g]=QBY[q.g]||[]).push(q);

/* ---------- talking to Westhaven (dialogue bible, pass 1) ----------
   T near a townsperson: the first time plays their first-meeting scene, after that a repeat or ambient line.
   Their street reactions (honked at, robbed, seeing you again, you getting close) use the bible’s lines too.
   The crew (Sheldon, Rocco, Duncan and now Biscuit) have first meetings, repeat lines and react when you honk or steal.
   Script text: lines split on |, stage directions in *stars*. */
if(!SAVE.met)SAVE.met={};
const JAILED=()=>(SAVE.convictions||0)>0;
const CHAT={
 gus:{t:'Gus · Burger Barn',first:`You can’t come in here.|*You honk.*|I know you’re a goose. I have eyes.|We have a strict no-waterfowl policy.|It’s not personal. Last time we let one in, it took a whole tray of onion rings and bit a customer.`,
  amb:[`I used to want to be a chef. Now I make food for people who put ketchup on eggs.`,`You’re not ordering. You’re looking at the menu like you’re going to order. You don’t have money. You don’t have a wallet. You don’t even have pants.`],
  lines:{stolen:[`HEY! That’s a double cheeseburger! I just made that!`,`You can’t just take food because you have a beak!`],near:[`You’re not ordering. You’re looking at the menu like you’re going to order.`,`You don’t even have pants.`]}},
 linda:{t:'Deb · Westhaven Market',first:`Oh! Hello there.|You’re the goose everyone’s been talking about.|I hope you’re not here to cause trouble.|*You honk.*|That’s exactly what trouble would say.`,
  amb:[`Welcome to Westhaven Market. Produce is on your left. Dairy is in the back. The security cameras are mostly decorative.|I probably shouldn’t have told you that.`],
  lines:{stolen:[`Put that back. I saw you.`,`I don’t know how you got it under your wing, but I saw you.`],near:[`Produce on your left. Dairy in the back. Cameras are mostly decorative.`,`I probably shouldn’t have told you that.`]}},
 hank:{t:'Dennis · Kowalski Hardware',first:`Can I help you find something?|*You honk.*|We don’t carry birdseed.|Try the feed store.`,
  amb:[`People buy a drill and suddenly think they’re contractors.|Then they come back because they drilled through a water pipe.`],
  lines:{near:[`Careful with those. That’s a reciprocating saw. It’s not a toy.`],stolen:[`I feel like I’m being ignored.`,`That’s a reciprocating saw. It’s not a toy!`]}},
 dottie:{t:'Dottie · Gas-N-Go',first:`Welcome to Gas-N-Go.|Pump six is broken. The bathroom is worse. The coffee is technically coffee.|What can I do for you?|*You honk.*|We don’t accept honks as payment.`,
  amb:[`The chips are two for one. The beef jerky is buy one, get one. The hot dogs are a gamble. I personally wouldn’t.`],
  lines:{annoyed:[`Well, that’s happening.`,`I’m going to need you to stop. Or at least do it outside.`],honk:[`We don’t accept honks as payment.`],near:[`The hot dogs are a gamble. I personally wouldn’t.`]}},
 rosa:{t:'Rosa · Mail carrier',first:`Well, hello.|You must be the goose.|I’ve heard about you from the whole route.|Mostly from people who don’t want to admit they left their trash cans open.`,
  amb:[`You know, you’re not supposed to follow the mail carrier.|It’s unsettling. Especially when you walk behind me without making a sound.`],
  lines:{stolen:[`Excuse me. That is someone’s private correspondence.`,`You can steal a sandwich. You can steal a garden hose. But mail? That’s a federal matter.`],near:[`You’re not supposed to follow the mail carrier. It’s unsettling.`]}},
 patrick:{t:'Father Patrick',first:`Good afternoon.|You look like you’ve had a difficult journey.|*You honk.*|I see.|Well, there’s a pew inside if you’d like to sit.|Though I suspect you won’t.`,
  amb:[`If you need help, you can simply ask.`,`Don’t let it go to your head.`],
  lines:{honk:[`A powerful contribution. Not quite the hymn we were expecting, but we’ll work with it.`],stolen:[`I would prefer that you didn’t. The collection is for people who need help.`,`If you need help, you can simply ask.`]}},
 frank:{t:'Frank · Janitor',first:`No.|*You honk.*|Whatever you’re planning. No.|I just cleaned this floor.`,
  amb:[`People think cleaning is easy.|Then they leave a birthday party in a room with glitter.`],
  lines:{annoyed:[`I knew this would happen.`,`I had a feeling when I woke up. I should have called in sick.`],first:[`No.`,`Whatever you’re planning. No.`]}},
 bixby:{t:'Kevin · IT',first:`Oh. Hi.|Are you... supposed to be here?|*You honk.*|Okay. That’s fine.|I’m just going to keep working.`,
  amb:[`Have you tried turning it off and on again?|No, not you. The printer.`,`Please don’t touch that. That’s the server.|Well, technically it’s a desktop computer acting as a server.|But it’s very important.`],
  lines:{near:[`Please don’t touch that. That’s the server.`,`Well, technically it’s a desktop computer acting as a server.`],first:[`Oh. Hi. Are you... supposed to be here?`]}},
 marcus:{t:'Marcus · Security',first:`Halt.|This area is restricted.|*You honk.*|I need you to identify yourself.|*You honk again.*|That is not an acceptable form of identification.`,
  amb:[`I saw that.|I want it understood that I saw that.|I’m not necessarily going to stop you.|But I saw it.`],
  lines:{honk:[`That is not an acceptable form of identification.`],first:[`Halt. This area is restricted.`],again:[`I saw that. I want it understood that I saw that.`]}},
 sal:{t:'Sal · Westhaven Fire',first:`Hey there.|You lost?|*You honk.*|No? Just wandering around?|Well, stay away from the trucks.`,
  amb:[`That’s the third false alarm this week.|Last time it was a raccoon. The time before that, it was a toaster.`],
  lines:{alarm:[`You have got to be kidding me.`,`That’s the third false alarm this week.`,`Last time it was a raccoon. The time before that, a toaster.`],first:[`Hey there. You lost?`],near:[`Stay away from the trucks.`]}},
 ms_k:{t:'Ms. Kowalski',first:`Hello there.|Are you supposed to be on school property?|*You honk.*|I see.|Well, let’s keep our beak to ourselves, shall we?`,
  amb:[`Class, we have a visitor.|Please don’t feed it. And please don’t name it.|We had a situation last year.`],
  lines:{honk:[`Let’s keep our beak to ourselves, shall we?`],first:[`Are you supposed to be on school property?`]}},
 joe:{t:'Farmer Joe',first:`You lost?|*You honk.*|Well, don’t go near the chickens.|They’ve had a rough week.`,
  amb:[`People think farming is peaceful.|Those people have never tried to move a pig.`,`I told you. You see that one? That’s Henrietta.|She’s got a temper.`],
  lines:{first:[`You lost? Don’t go near the chickens.`],annoyed:[`I told you. That’s Henrietta. She’s got a temper.`],again:[`They’ve had a rough week. Don’t make it worse.`]}},
 randy:{t:'Randy · Trailer park',first:`Well, I’ll be.|A goose.|Haven’t seen one of those around here since the incident.|*You honk.*|No, not that incident.|The other one.`,
  amb:[`Watch your step. That pile is important.|I don’t know what it is yet, but it’s important.`],
  lines:{first:[`Well, I’ll be. A goose.`],honk:[`No, not that incident. The other one.`]}},
 todd:{t:'T-Bone',first:`Whoa, whoa, whoa!|Everybody stay calm.|Is that the goose?|The goose from the news?|I love your work.|*You honk.*|And I love that you’re staying in character.`,
  amb:[`You want a picture?|Of course you do. Everybody wants a picture with T-Bone.|That’s why I charge.`],
  lines:{first:[`Is that the goose? The goose from the news? I love your work.`],honk:[`And I love that you’re staying in character.`]}},
 tyler:{t:'Britt',first:`No way.|You’re the goose.|My friend said you were fake.|I’m going to get so many views.`,
  amb:[`Do it again.|No, louder.|Wait. I wasn’t recording.`],
  lines:{honk:[`Do it again. No, louder.`,`Wait. I wasn’t recording.`],first:[`No way. You’re the goose. My friend said you were fake.`]}},
 tim:{t:'Timmy',first:`MOM!|THERE'S A GOOSE!|Can I keep it?`,
  amb:[`It talked! I knew animals could talk.|Dad says they can’t, but Dad also thinks the moon is following the car.`],
  lines:{first:[`MOM! THERE'S A GOOSE!`,`Can I keep it?`],honk:[`It talked! I knew animals could talk.`,`Dad says they can’t, but Dad also thinks the moon is following the car.`]}},
 mia:{t:'Mia',first:`You’re not supposed to feed geese bread.|It makes them sick.|I learned that at school.|*You honk.*|You probably already knew that.`,
  amb:[`I think you’re trying to tell me something.|Or you’re just a goose.|It’s hard to know.`],
  lines:{honk:[`I think you’re trying to tell me something. Or you’re just a goose.`,`It’s hard to know.`]}},
 kevin:{t:'Brad',first:`Whoa!|Watch where you’re going!|I’m on a timed run.`,
  amb:[`Seriously? I’ve got a personal best on the line.|Do you know how long it takes to get into a rhythm?`],
  lines:{block:[`Seriously? I’ve got a personal best on the line.`,`Do you know how long it takes to get into a rhythm?`],first:[`Whoa! Watch where you’re going! I’m on a timed run.`]}},
 jojo:{t:'Jo',first:`Hey, little guy.|You out for a run too?|*You honk.*|Nice pace.|A little aggressive, but nice pace.`,
  amb:[`Don’t mind Brad.|He thinks every run is the Olympics.|Last week he tried to overtake a stroller.`],
  lines:{first:[`Hey, little guy. You out for a run too?`],honk:[`Nice pace. A little aggressive, but nice pace.`],brad:[`Don’t mind Brad. He thinks every run is the Olympics.`,`Last week Brad tried to overtake a stroller.`]}},
 priya:{t:'Priya · Dog walker',first:`Oh, hello.|Are you friendly?|*You honk.*|That’s not a yes.`,
  amb:[`Easy, everyone.|No chasing the goose.|And no eating things off the ground.|I’m looking at you, Pickles.`],
  lines:{near:[`Easy, everyone. No chasing the goose.`,`And no eating things off the ground. I’m looking at you, Pickles.`],honk:[`That’s not a yes.`]}},
 nan:{t:'Nan',first:`Well, aren’t you a sight.|You look like trouble.|*You honk.*|That’s what I thought.`,
  amb:[`Don’t shout at me.|I’m old, not deaf.`],
  lines:{honk:[`Don’t shout at me. I’m old, not deaf.`],first:[`Well, aren’t you a sight. You look like trouble.`]}},
 margo:{t:'Margo',first:`Oh, hello.|Are you someone’s pet?|*You honk.*|No? Well, that’s probably for the best.`,
  amb:[`Eggs, flour, something for the cat... eggs, flour...`],
  lines:{stolen:[`Excuse me! I need those apples! I was making a pie!`,`You can’t just take someone’s pie ingredients!`],first:[`Oh, hello. Are you someone’s pet?`]}},
 otis:{t:'Otis',first:`Morning.|*You honk.*|Yep.|*Long pause.*|That’s a goose.`,
  amb:[`You’re in the way.|*Pause.*|I can wait.`],
  lines:{block:[`You’re in the way.`,`...I can wait.`],honk:[`Yep.`,`...That’s a goose.`]}},
 dre:{t:'Dre',first:`Yo!|You play?|*You honk.*|I respect the confidence.|You got a name?|*You honk.*|I’ll call you Goose.`,
  amb:[`Hey! That’s out of bounds!|You can’t just run onto the court!|Actually, you can. You’re a goose.`],
  lines:{first:[`Yo! You play?`],annoyed:[`Hey! That’s out of bounds!`,`You can’t just run onto the court! ...Actually, you can. You’re a goose.`]}},
 gary:{t:'Gary · Neighborhood Watch'},barbara:{t:'Linda · HOA'},doris:{t:'Marlene'},earl:{t:'Earl'},ed:{t:'Ed'},dan:{t:'Officer Dan'},reyes:{t:'Officer Reyes'},brenda:{t:'Brenda · Animal Control'},lou:{t:'Lou'}};
// the shops and offices
const MEET={
 vic:`Welcome to Vic’s Pawn & Loan.|We buy, sell, trade, and occasionally ask where you got something.|*You honk.*|You looking to buy or sell?|Actually, never mind. I don’t think we have a system for geese.`,
 gerald:`Vic says you’re useful.|I don’t know if that’s true yet.|But I like to give people a chance.|*You honk.*|Good. You don’t talk too much.`,
 paulette:`Oh, my.|Look at you.|Such a strong natural silhouette.|A little rough around the edges, perhaps.|But there’s potential.`,
 gwendolyn:`Good afternoon. Welcome to Westhaven Savings.|How may I help you?|*You honk.*|I’m sorry, I didn’t quite catch that.|*You honk louder.*|I’m still not able to process that.`,
 featherstone:`Come in.|Take a seat.|*You stand in the middle of the room.*|Or don’t.|I’m not here to judge your seating preferences.`,
 ribbington:`Ah. A visitor.|You may address me as Lord Ribbington.|*You honk.*|Yes, I know. It is a great deal of title for such a small creature.|But nobility is not measured in inches.`,
 corvus:`You’re the goose.|I’ve heard things.|Most of them are true.|The rest are better.`,
 gustavo:`Psst. Goose.|You look like someone who appreciates a bargain.|I have bargains.|Some are even legal.`,
 doreen:`Oh, hello.|Please don’t startle me.|*You honk.*|That was a little startling.`,
 henrietta:`Who are you?|*You honk.*|I know what you are.|I’ve seen your type.|Stay away from my eggs.`,
 vincent:`Well, well.|The famous goose.|I’ve been meaning to meet you.|Not for any particular reason.|I just enjoy meeting interesting people.`,
 fernando:`Ah! A fellow outsider.|People judge us too quickly.|They see the feathers. They see the stripes.|They make assumptions.|*You honk.*|Exactly.`,
 lenny:`Hey! Goose!|You know Rocco?|*You honk.*|That’s my cousin.|Well, probably.|Our families don’t really keep records.`,
 waddles:`ATTENTION!|Identify your vessel.|*You honk.*|A goose.|Unconventional.|But not entirely without merit.`,
 lazarus:`Oh.|You’re alive.|That’s nice.|I’m trying not to be.`,
 flapula:`Who dares enter my domain?|*You honk.*|A goose?|How unexpected.|How... damp.`};
const GIVAMB={gerald:[`Need a favor? I don’t ask what people do with the things I find. And they don’t ask where I find them.`],
 corvus:[`People talk. They think birds aren’t listening. Birds are listening.`,`Especially when people are talking about birds.`],gustavo:[`You are now part of a very exclusive delivery network. There are three of us. And one of us is a cat.`],
 henrietta:[`I don’t trust ducks. I don’t trust geese.`,`And I definitely don’t trust anyone who says they’re just here to look.`],ribbington:[`You shall be remembered in my court. Which currently consists of me.`],
 waddles:[`Your service will be entered into the record. The record is a napkin. But it is official.`],flapula:[`I shall remember this favor. Unless I forget. Which is entirely possible.`],
 lazarus:[`I shall return to my natural state. *He lies down.* Goodbye.`],vincent:[`If anyone asks, we never met.`],fernando:[`Earthy. Bold. Unforgettable. Much like myself.`],lenny:[`If Rocco asks, I never saw you.`],doreen:[`They’re very sweet. And very hungry.`],
 featherstone:[`I hear a lot of frustration. Possibly some unresolved anger.`,`Or you just want me to open the door.`]};
// the crew
const CREWTX={
 turtle:{first:()=>(JAILED()?`Oh. You’re back.|I heard you were getting out today. I would have come to the gate, but it takes me a while to get places.`:`Oh. You’re here.|I heard you were coming by. I would have come to meet you, but it takes me a while to get places.`)+`|I brought you something.|*He slides a single lettuce leaf forward.*|It’s not much. But it’s fresh. I checked.|*You honk.*|`+(JAILED()?`Yes. I heard about the prison thing. Terrible business.`:`Yes. I heard about the trouble in town. Terrible business.`)+`|Anyway. Welcome home.`,
  again:[`Hello again.`,`I was just thinking about you. Not in a strange way.`,`Well. Not an especially strange way.`],honk:[`That’s a good point.`,`I don’t know what the point was, but it sounded convincing.`],
  steal:[`You know, technically, taking something that doesn’t belong to you is stealing.`,`*Pause.* I suppose you already know that.`],
  odd:[`People are always asking how things happened.`,`Usually, the answer is that somebody knew something they shouldn’t have.`,`I find it’s best not to ask too many questions.`]},
 raccoon:{first:()=>`Well, look what the pond dragged in.|The famous goose. The criminal. The legend. The cautionary tale.|I thought you’d be taller.|*You honk.*|Don’t take it personally. I thought the same thing about the mayor.|Name’s Rocco. I acquire things.|Legally? Depends on the thing.`,
  again:[`You need something? I have a guy.`,`I always have a guy. Sometimes the guy is me.`],honk:[`Third, I don’t appreciate the tone.`,`I have a guy for that.`],
  steal:[`Okay, first of all, I was holding it for someone.`,`Second, that someone was me.`,`Legally? Depends on the thing.`]},
 duck:{first:()=>`Oh, hey! You’re the goose!|`+(JAILED()?`I thought you were in jail.|*You honk.*|You were? Wow. That must have been awful.`:`I heard you were in big trouble.|*You honk.*|You are? Wow. That must be awful.`)+`|I’m Duncan, by the way.|People keep saying we look alike.|I don’t see it. You’re much more... goose-shaped.`,
  again:[`Hey, brother!`,`Right. Sorry. Not brothers. It’s just easier than explaining it to people.`],honk:[`Right. Sorry. Not brothers.`,`*QUACK*`],
  steal:[`Are we allowed to do that?`,`Oh, okay. So it’s one of those things where we’re not allowed, but we’re doing it anyway.`]},
 biscuit:{first:()=>`GOOSE!|`+(JAILED()?`You’re back!|I knew you’d come back.|I smelled you yesterday.|You smell different. More... prison.`:`You’re here!|I knew you’d come.|I smelled you yesterday.|You smell like pond. I love pond.`)+`|*Priya sighs and unclips the leash.* "Fine. She’s on your crew now. Bring her back by dinner."`,
  again:[`Are we doing something?`,`I like doing things.`,`Especially if there’s food after.`],honk:[`WOOF!`,`Are we doing something?`],
  steal:[`Good find.`,`Is it for us? ...I knew it.`]}};
function scriptTx(s){return s.split('|').join('\n');}
const CHATT={};
for(const n of NPCS){const C=CHAT[n.id];if(!C||!C.lines)continue;n.lines=n.lines||{};for(const k in C.lines)n.lines[k]=(n.lines[k]||[]).concat(C.lines[k]);if(!n.lines.first)n.lines.first=[C.first.split('|')[0]];}
function npcFacing(r){const f=fwd();let b=null,bd=r;for(const n of NPCS){if(n.active===false||n.rag||!CHAT[n.id]||['chase','escort','film','retrieve'].includes(n.state))continue;const dx=n.pos.x-goose.pos.x,dz=n.pos.z-goose.pos.z,d=Math.hypot(dx,dz);if(d<bd&&(dx*f.x+dz*f.z)/(d||1)>.2){bd=d;b=n;}}return b;}
function npcChat(){if(INSIDE||DRV.car||G.prison)return false;const n=npcFacing(2.4);if(!n)return false;for(const f of [...FRIENDS,DOG])if(dist(f.pos,goose.pos)<dist(n.pos,goose.pos))return false;
 const C=CHAT[n.id];n.rot=Math.atan2(goose.pos.x-n.pos.x,goose.pos.z-n.pos.z);if(qDeliver(n))return true;
 if(C.first&&!SAVE.met[n.id]){SAVE.met[n.id]=1;persist();sayText(n,C.first.split('|')[0],true);showDlg(C.t,scriptTx(C.first),[]);return true;}
 if(storyTalk(n.id))return true;if(qWants(n)){giverTalk(n);return true;}
 const pool=(C.amb||[]).concat((n.lines&&n.lines.again)||[]).concat((n.lines&&n.lines.first)||[]);const line=pick(pool.length?pool:['Huh. A goose.']);sayText(n,line.split('|')[0],true);showDlg(C.t,scriptTx(line),[]);return true;}
function npcChatPrompt(){if(INSIDE||DRV.car||G.prison)return null;const n=npcFacing(2.4);if(!n)return null;const qs=questsFor(n.id);return `<span class="kbd">T</span> Talk to ${esc(n.name)}${!SAVE.met[n.id]?' (first time)':qs.some(q=>qState(q)==='ready')?' (quest done!)':qs.some(q=>qState(q)==='avail')?' (has a job)':''}`;}
function meetFirst(id,title,then){if(SAVE.met[id]||!MEET[id])return false;SAVE.met[id]=1;persist();showDlg(title,scriptTx(MEET[id]),then?[['Go on',()=>setTimeout(then,60)]]:[]);return true;}
// street reactions that need their own triggers: getting close, the market door, the vault, Brad nearby
const NEAR={};let chatT=0;
function chatUpdate(dt){chatT-=dt;if(chatT>0||G.prison)return;chatT=.5;
 if(!INSIDE&&!DRV.car)for(const n of NPCS){if(n.active===false||!n.lines||!n.lines.near||n.state!=='route'||n.sayCD>0)continue;if(dist(n.pos,goose.pos)<2.6&&G.t>(NEAR[n.id]||0)){NEAR[n.id]=G.t+150;say(n,'near',true);break;}}
 const jo=NPCS.find(n=>n.id==='jojo'),br=NPCS.find(n=>n.id==='kevin');if(jo&&br&&jo.active!==false&&dist(jo.pos,goose.pos)<6&&dist(br.pos,jo.pos)<14&&G.t>(NEAR.brad||0)){NEAR.brad=G.t+200;say(jo,'brad',true);}
 if(INSIDE===BANK&&Math.hypot(goose.pos.x-VAULT.x,goose.pos.z-VAULT.z)<3.5&&!VAULT.open&&G.t>(NEAR.vault||0)){NEAR.vault=G.t+60;sayText(TELLER,pick(['That area is restricted. Please step away from the door.','I’m going to ask you one more time.']),true);}
 if(INSIDE===THREADS&&dist(PAULETTE.pos,goose.pos)<5&&G.t>(NEAR.pau||0)&&Math.random()<.2){NEAR.pau=G.t+120;sayText(PAULETTE,pick(['Please don’t touch the merchandise with your beak. I just steamed that.','Such a strong natural silhouette.']),true);}
 // the crew: Sheldon says something odd now and then
 if(SHELDON.follow&&SHELDON.sayCD<=0&&G.t>(NEAR.shel||0)&&Math.random()<.02){NEAR.shel=G.t+600;sayText(SHELDON,pick(CREWTX.turtle.odd),true);}}
function crewSee(k){const C=[...FRIENDS.filter(f=>f.follow).map(f=>[f,CREWTX[f.id]]),...(DOG.follow?[[DOG,CREWTX.biscuit]]:[])];if(!C.length||G.t<(NEAR.crew||0))return;if(k==='honk'&&Math.random()<.6)return;NEAR.crew=G.t+(k==='honk'?14:5);const [f,T]=pick(C);if(T&&T[k])sayText(f,pick(T[k]),true);}
function crewMeet(f,id,then){if(SAVE.met['crew_'+id])return false;SAVE.met['crew_'+id]=1;persist();const T=CREWTX[id];showDlg(f.name,scriptTx(T.first()),[['Hang out',()=>then(true)],['Later',()=>then(false)]]);return true;}
// Lionel at the gate, the first time you get out
function lionelRelease(){if(SAVE.met.lionel){lionelOffer();return;}SAVE.met.lionel=1;persist();showDlg('Lionel Pemberton, Esq.',scriptTx(`Ah! There you are.|My client. My friend. My greatest professional disappointment.|We lost, but we lost together.|*You honk.*|Yes. A moving moment.|Now, before we become emotional, I have prepared your final invoice.|*He presents an enormous bill.*|I accept cash, check, or a series of increasingly valuable favors.`),[['Take the invoice',()=>{setTimeout(lionelOffer,1500);return toast('<em>Final invoice: Lionel Pemberton, Esq.</em>$4,880. Itemized. Line one: “Sighing.”');}],['Honk',()=>sayText(goose,'HONK',true)]]);}
// Biscuit on the crew: follows like the others when you ask her to
DOG.follow=false;
function biscuitNear(){return !INSIDE&&!G.prison&&(DOG.follow||(PRIYA.active!==false&&['heel','return'].includes(DOG.state)))&&dist(DOG.pos,goose.pos)<2.8;}
function biscuitToggle(){const d=DOG;if(!SAVE.met.crew_biscuit){crewMeet(d,'biscuit',on=>{SAVE.biscuitCrew=1;persist();if(on)biscuitFollow(true);});return;}if(!G.crewSkip&&(qWants(d)||qDeliver(d))){giverTalk(d);return;}biscuitFollow(!d.follow);}
function biscuitFollow(on){const d=DOG;d.follow=on;if(on){d.state='crew';d.leash.visible=false;if(PRIYA.active!==false)setTimeout(()=>sayText(PRIYA,pick(['Biscuit! …Fine. Bring her back by dinner.','She’ll come back. She always comes back. Eventually.']),true),900);sayText(d,pick(CREWTX.biscuit.again),true);toast('<em>Friend</em>Biscuit is hanging out with you.');sTone(null,600,900,.12,'sine',.15);sBark(d.pos);}else{d.state='return';sayText(d,'*trots back to Priya, looking back twice*',true);}}

/* ---------- side quests from the dialogue bible (pass 2) ----------
   Townspeople, the shops, the crew, Biscuit and the animal givers each have a job.
   Mechanics reuse the quest system: bring (with an item spawned on accept), dropAt, honkat, goto, chaos,
   plus new types: clue (go look at a spot), spots (several spots), honkspot (honk at a spot), deliver (carry something to someone), grab (pick it up). */
const QL=(...a)=>a.join('\n');
const SQ=[
 // the crew (bread)
 {id:'sq_sh',g:'turtle',t:'A Private Pond',a:QL(`I have a small problem.`,`There’s a quiet spot past the pond. Very private.`,`Unfortunately, a family of ducks has moved in.`,`I don’t dislike ducks. I just don’t enjoy being watched while I eat.`,`Could you persuade them to find somewhere else?`),d:QL(`Wonderful. Peace and quiet.`,`I owe you one.`),type:'honkspot',p:{x:-26,z:-12,r:6,props:[['rubberduck','Duck (family member)',3]],reveal:'Three ducks look at you. You honk. They leave in single file, offended.'},r:30},
 {id:'sq_rc',g:'raccoon',t:'Getting the Wheels',a:QL(`We need transportation.`,`I’m not walking across town. I have standards.`,`There’s a delivery van behind the hardware store. Keys are usually in the ignition.`,`Don’t ask why. Just appreciate the local commitment to poor security.`,`Bring it to the nest.`),d:QL(`Beautiful.`,`A little dented. Smells like fertilizer. But it moves.`,`That’s more than I can say for half the people in this town.`),type:'goto',p:{x:NEST.x,z:NEST.z,r:9,drive:'van',van:{x:50,z:31.5}},r:40},
 {id:'sq_dn',g:'duck',t:'The Wrong Package',a:QL(`I accidentally picked up someone’s mail.`,`I thought it was food. It was in a brown bag.`,`Turns out it’s a legal notice. For Gary.`,`Can you get it to him before he notices?`),d:QL(`Great! Problem solved.`,`Although now I think I have someone else’s sandwich.`),type:'deliver',p:{to:'gary',spawn:[['paper','Legal notice (slightly soggy)',1,9]],got:'A legal notice. It’s damp. Why is it damp. Why is a goose giving me this.'},r:25},
 {id:'sq_bs',g:'biscuit',t:'The Missing Sausage',a:QL(`Someone took my sausage.`,`It was a really good sausage.`,`I was saving it.`,`I don’t remember where I put it. But I remember it was sausage-shaped.`),d:QL(`THERE IT IS!`,`You found it!`,`You’re my best friend.`),type:'bring',p:{spawn:[['hotdog','Biscuit’s sausage',-14,29]]},r:20},
 // townspeople (cash)
 {id:'sq_gus',g:'gus',t:'The Secret Sauce',a:QL(`I need a favor.`,`The supplier delivered the wrong sauce. Again.`,`I ordered smoky barbecue. They sent honey mustard.`,`The customers can tell. They always can.`,`There’s a delivery crate behind the restaurant. Find the right sauce and bring it back.`),d:QL(`That’s it. That’s the stuff.`,`You know, you’re not the worst employee I’ve ever had.`,`You’re not even in the top five.`),type:'bring',p:{spawn:[['hotsauce','Smoky barbecue sauce',77,-19.5]]},r:20},
 {id:'sq_deb',g:'linda',t:'The Great Produce Mix-Up',a:QL(`Someone switched all the price labels in the produce section.`,`The bananas are marked as onions. The onions are marked as pears.`,`And someone has put a price sticker on a cabbage that says “luxury item.”`,`Can you help me figure out who did it? Start out back, by the bins.`),d:QL(`Well, that explains it.`,`The new kid was practicing with the label maker.`,`He labeled himself “employee of the month.”`),type:'clue',p:{x:24,z:52,r:3,reveal:'Behind the bins: a label maker, a sheet of stickers and a name tag that says EMPLOYEE OF THE MONTH. It is handwritten. It is labeled.'},r:20},
 {id:'sq_den',g:'hank',t:'Missing Inventory',a:QL(`Somebody’s been taking tools from the outdoor display.`,`Not the expensive stuff. Just the weird stuff.`,`A plunger, three garden trowels, a box of zip ties, and a single left-handed wrench.`,`I need you to find out where it’s going.`),d:QL(`A raccoon?`,`Of course it’s a raccoon.`,`I should have known. They have the hands for it.`),type:'clue',p:{x:17.5,z:56,r:3,reveal:'Behind the market dumpster: a plunger, three trowels, zip ties and a left-handed wrench, arranged by size. A raccoon has made it into a bed.'},r:25},
 {id:'sq_dot',g:'dottie',t:'The Pump Problem',a:QL(`Pump four won’t stop clicking.`,`The repair guy says it’s a sensor problem.`,`The manager says it’s a customer problem.`,`I say it’s a pump problem.`,`Can you get the mechanic’s attention? He’s been sitting in his truck for forty minutes.`),d:QL(`Fixed already?`,`That’s nice.`,`I was starting to enjoy the clicking.`),type:'honkspot',p:{x:131,z:-115,r:6,reveal:'A man in a truck drops his sandwich, says a word Dottie would not allow, and goes to look at pump four.'},r:20},
 {id:'sq_ros',g:'rosa',t:'Wrong Address',a:QL(`I’ve got a package that keeps getting delivered to the wrong house.`,`The address is correct, but the house number has been painted over.`,`It’s Frank’s. Second blue door from the corner. Leave it on his step.`),d:QL(`There it is.`,`Thank you. That package has been on my truck for three days.`,`I was beginning to think it lived there.`),type:'dropAt',p:{kinds:['paper'],names:['Package for #14'],n:1,x:HOMES.frank[0],z:HOMES.frank[1]+1,r:4,spawn:[['paper','Package for #14',2,-28]]},r:20},
 {id:'sq_pat',g:'patrick',t:'The Missing Bell',a:QL(`Someone has taken the small bell from the church garden.`,`It isn’t valuable, but it means a great deal to the children.`,`They use it to begin the garden service.`,`Would you help me find it? Something that likes shiny things took it, I think.`),d:QL(`There it is.`,`Thank you. You’ve done a good thing today.`,`Don’t let it go to your head.`),type:'bring',p:{spawn:[['bell','The garden bell',140,31]]},r:25},
 {id:'sq_frk',g:'frank',t:'The Clogged Drain',a:QL(`The drain behind the community center is clogged.`,`Nobody knows what’s in it.`,`I pulled out a tennis ball, a toy car, and something that might have been a sandwich.`,`I need you to find the person responsible. Honk at them. Firmly.`),d:QL(`A child?`,`Of course.`,`It’s always a child.`),type:'honkat',p:{who:['tim'],n:1},r:20},
 {id:'sq_kev',g:'bixby',t:'Network Outage',a:QL(`The entire network is down.`,`I think someone unplugged the router.`,`Or the switch.`,`Or the router from the switch.`,`I don’t know anymore.`,`Can you check the equipment closet out the side of the office? There’s a cable I need reconnected.`),d:QL(`It’s back!`,`The network is back!`,`I can see the internet!`),type:'clue',p:{x:61.5,z:1,r:3,reveal:'You find the cable. You cannot plug it in. You have no thumbs. You step on it until it clicks. A light turns green. Somewhere, Kevin gasps.'},r:25},
 {id:'sq_mar',g:'marcus',t:'The Security Footage',a:QL(`I need help reviewing the security footage.`,`Something keeps moving through the strip mall lot at night.`,`The cameras only catch a blur.`,`Could be a person. Could be an animal.`,`Could be the motion sensor acting up again. Go watch the lot after dark.`),d:QL(`A shopping cart.`,`A shopping cart has been moving through the parking lot.`,`I need to reconsider my career.`),type:'clue',p:{x:36,z:76,r:6,night:true,reveal:'At night the lot is quiet. Then a shopping cart rolls past on its own, slowly, toward the casino. The lot slopes. That is the whole mystery.'},r:25},
 {id:'sq_sal',g:'sal',t:'The Garden Shed',a:QL(`There’s smoke coming out of a garden shed near the park.`,`Nobody’s hurt, but we need to get the owner out of the way.`,`Can you find him? He’s probably inside looking for the garden hose.`),d:QL(`Good work.`,`You got him out before he tried to put it out with a watering can.`,`You’d be surprised how often that happens.`),type:'honkspot',p:{x:-26,z:18,r:5,reveal:'A man comes out of the shed holding a watering can. You honk. He drops it and walks away very fast. The smoke was a toaster. Sal handles the toaster.'},r:25},
 {id:'sq_msk',g:'ms_k',t:'The Science Fair',a:QL(`One of my students has lost the centerpiece for the science fair.`,`A model of the solar system.`,`It was made from foam balls and string.`,`I suspect it has been taken by someone who thought it was a toy. Someone with a tail.`),d:QL(`You found it.`,`Wonderful.`,`Now, if you’ll excuse me, I have to explain to twenty children why the sun is not made of Styrofoam.`),type:'bring',p:{spawn:[['ball','Foam solar system (Saturn missing)',-73,-77]]},r:20},
 {id:'sq_joe',g:'joe',t:'The Fence Problem',a:QL(`Something keeps getting into the chicken run.`,`I’ve patched the fence twice.`,`Whatever it is, it’s getting smarter.`,`Find where it’s getting through. Check the far side.`),d:QL(`A fox.`,`Figures.`,`I knew it wasn’t the wind.`),type:'clue',p:{x:-125,z:47,r:3.5,reveal:'A neat hole under the fence, just fox-sized. Next to it, a tiny pile of feathers and a business card that says VINCENT.'},r:25},
 {id:'sq_ran',g:'randy',t:'The Radio Parts',a:QL(`I need a few parts for my radio.`,`The old one picked up a signal from somewhere out by the lake.`,`Could be a weather station. Could be a government thing.`,`Could be a guy with a very powerful radio.`,`Bring me a copper coil and a couple of batteries. Junkyard has both.`),d:QL(`There we go.`,`Now let’s see what the government doesn’t want me to hear.`,`*Radio static.*`,`…It’s a farm report.`),type:'bring',p:{n:2,spawn:[['wrench','Copper coil',131,39],['toolbox','Box of batteries',133,42]]},r:30},
 {id:'sq_tb',g:'todd',t:'The Publicity Stunt',a:QL(`I have a big event coming up.`,`The Westhaven Summer Showcase. At the courts.`,`I need something memorable.`,`Something people will talk about.`,`You know what I’m saying?`,`*You honk.*`,`Exactly. Chaos.`),d:QL(`That was incredible.`,`The crowd loved it.`,`I got three new followers.`),type:'chaos',p:{pts:15,rect:[64,88,30,54]},r:35},
 {id:'sq_bri',g:'tyler',t:'The Viral Clip',a:QL(`I need a video that’ll go viral.`,`Not another dance trend. Something real.`,`Marcus, the security guard, falls asleep every afternoon.`,`If you can wake him up at the right moment, I can get the shot. Honk at him.`),d:QL(`Oh my gosh.`,`It’s already getting shared.`,`Someone commented that you’re a government experiment.`),type:'honkat',p:{who:['marcus'],n:1},r:25},
 {id:'sq_tim',g:'tim',t:'The Lost Toy',a:QL(`My toy car is stuck in the drain.`,`It’s my favorite one.`,`It’s the red one. It goes really fast.`,`Can you get it? The drain by the school.`),d:QL(`YOU GOT IT!`,`You’re the best goose ever.`,`I’m going to tell everyone you’re my goose.`),type:'bring',p:{spawn:[['skateboard','Red toy car (goes really fast)',-88,-59]]},r:15},
 {id:'sq_mia',g:'mia',t:'The Garden Map',a:QL(`I made a map of the park.`,`But somebody spilled juice on it.`,`I can still see some of the landmarks: the pond, the church bell and the basketball hoop.`,`Could you help me find the missing places?`),d:QL(`That’s all of them.`,`Thank you.`,`You’re actually pretty good at this.`),type:'spots',p:{list:[[-6,-5,'The pond. It is wet. Mia will want to know.'],[-46,1.2,'The church bell rope. You do not pull it. You think about it.'],[76,46,'The basketball hoop. It has no net. Mia drew a net. Generous.']],r:3.5},r:20},
 {id:'sq_brd',g:'kevin',t:'The Fitness Tracker',a:QL(`I lost my fitness tracker.`,`It has all my data.`,`My pace, my heart rate, my elevation.`,`I need it back before my training app resets. Somewhere on my route.`),d:QL(`There it is.`,`Oh.`,`The battery’s dead.`),type:'bring',p:{spawn:[['card','Fitness tracker',41.8,-6]]},r:20},
 {id:'sq_jo',g:'jojo',t:'The Water Bottle',a:QL(`I left my water bottle somewhere on the trail.`,`It’s blue, and it has a sticker of a mountain on it.`,`Could you find it?`),d:QL(`Thanks!`,`I was getting pretty thirsty.`,`Brad says carrying water slows you down.`),type:'bring',p:{spawn:[['bottle','Blue water bottle (mountain sticker)',-139,-110]]},r:15},
 {id:'sq_pri',g:'priya',t:'The Missing Leash',a:QL(`One of the dogs got loose because the spare leash disappeared.`,`I think someone took it from the bench.`,`Can you help me find it before the next walk?`),d:QL(`Perfect.`,`Now everyone can go home safely.`,`Well, everyone except Pickles. He never wants to go home.`),type:'bring',p:{spawn:[['mailbag','Spare leash (in a bag, for some reason)',-34,-17]]},r:20},
 {id:'sq_nan',g:'nan',t:'The Garden Gnome',a:QL(`Someone stole my garden gnome.`,`His name is Harold.`,`He’s been in that garden for twenty years.`,`I don’t care who took him. I want him back. Try the cat by the trailers. The cat has a thing about gnomes.`),d:QL(`There he is.`,`Look at that face.`,`Not a thought in his little ceramic head.`),type:'bring',p:{spawn:[['gnome','Harold',45,103]]},r:25},
 {id:'sq_mar2',g:'margo',t:'The Shopping List',a:QL(`I’ve misplaced my shopping list.`,`I wrote it on the back of a receipt.`,`I remember needing eggs, flour, and something for the cat.`,`Could you help me find it? Probably in the market lot.`),d:QL(`Oh, there it is.`,`I also wrote down “buy more lists.”`,`That seems sensible.`),type:'bring',p:{spawn:[['coupon','Shopping list (on a receipt)',29,36]]},r:15},
 {id:'sq_oti',g:'otis',t:'The Cart Return',a:QL(`Someone left a shopping cart in the road.`,`Could hit a car.`,`Could hit a person.`,`Could hit another shopping cart.`,`Best move it. Main street, by the pawn shop.`),d:QL(`Good.`,`Road’s clear.`,`That’s nice.`),type:'clue',p:{x:56,z:-24,r:3,reveal:'You lean on the cart with your whole body. It rolls off the road and into a hedge. It took a while. Otis watched the whole time.'},r:15},
 {id:'sq_dre',g:'dre',t:'The Missing Ball',a:QL(`Our ball went over the fence.`,`Nobody wants to climb over because the neighbor has a dog.`,`You look like you can handle yourself.`,`Go get it.`),d:QL(`There it is.`,`Good work.`,`You ever think about trying out?`),type:'bring',p:{spawn:[['ball','Dre’s basketball',89,51]]},r:20},
 // shops and offices
 {id:'sq_vic',g:'vic',t:'The Missing Watch',a:QL(`Someone stole a watch from the display.`,`It’s not particularly valuable.`,`But it’s the principle.`,`Find it, and I’ll make it worth your while. I hear a fox at the motel likes watches.`),d:QL(`There it is.`,`Good condition, too.`,`You ever think about a career in private recovery?`),type:'bring',p:{spawn:[['jewelry','Vic’s display watch',129,-80]]},r:40},
 {id:'sq_ger',g:'gerald',t:'The Unmarked Crate',a:QL(`There’s a crate behind the old loading dock at the warehouse.`,`It needs to be moved to the junkyard before someone notices it’s there.`,`Don’t open it.`,`Actually, if you open it, don’t tell me.`),d:QL(`Excellent.`,`You didn’t look inside, did you?`,`*You honk.*`,`Good answer.`),type:'dropAt',p:{kinds:['toolbox'],names:['Unmarked crate'],n:1,x:137,z:44,r:6,spawn:[['toolbox','Unmarked crate',98,-6]]},r:45},
 {id:'sq_pau',g:'paulette',t:'The Missing Mannequin',a:QL(`Someone has taken my window mannequin.`,`It was wearing the autumn collection.`,`I cannot open the shop without it.`,`Find it, and I’ll put together something special for you.`),d:QL(`There you are!`,`Oh, the poor thing.`,`Look at the state of that outfit.`,`For you: a dye job, on the house. Gold leaf.`),type:'clue',p:{x:-43,z:71.5,r:4,reveal:'The mannequin is outside the casino, wearing the autumn collection and a visor. Someone has put it in charge of a slot machine. It is up forty dollars. Paulette’s people will collect it.'},r:30,done:()=>{SAVE.shops=SAVE.shops||{};SAVE.shops.dyes=SAVE.shops.dyes||[];if(!SAVE.shops.dyes.includes('gold'))SAVE.shops.dyes.push('gold');persist();toast('<em>Gold leaf</em>New feather dye in your wardrobe (O).');}},
 {id:'sq_gw',g:'gwendolyn',t:'The Deposit Slip',a:QL(`A customer left a deposit slip on the counter.`,`It has no account number, no name, and no amount.`,`I don’t know what I’m supposed to do with it.`,`Could you find out who it belongs to? Ask around. Older gentlemen. They love deposit slips.`),d:QL(`Oh, it’s Mr. Earl’s.`,`He wrote his name on the back.`,`Of course he did.`),type:'deliver',p:{to:'earl',spawn:[['paper','Mystery deposit slip',83.2,-73.5]],got:'That’s mine! I was going to deposit eleven dollars. I wrote my name on the back, see? Nobody ever looks at the back.'},r:25},
 {id:'sq_lio',g:'lionel',t:'A Legal Loophole',a:QL(`I need you to retrieve a document from the municipal records office in City Hall.`,`It’s a minor filing error.`,`A clerical misunderstanding.`,`A complete legal catastrophe, if the other side finds it.`,`The important thing is that nobody knows it exists. Just pick it up. I will know.`),d:QL(`Excellent.`,`You’ve done a great service to the legal profession.`,`And, more importantly, to my outstanding balance.`),type:'grab',p:{spawn:[['paper','Filing 7-B (do not file)',CHI.X(0),CHI.Z(-1)]]},r:40},
 {id:'sq_fea',g:'featherstone',t:'The Quiet Room',a:QL(`I’ve been trying to create a quiet space for my patients.`,`Unfortunately, someone keeps rearranging the furniture.`,`I suspect one of the other animals.`,`Could you help me identify the culprit? Look around the back.`),d:QL(`Interesting.`,`It was you.`,`I suppose that explains why you were so comfortable in here.`),type:'clue',p:{at:'featherstone',dx:2.5,dz:-2,r:2.5,reveal:'Goose prints on every cushion. A feather on the lamp. A dent in the armchair the exact shape of you. You don’t remember doing it. You did it.'},r:30},
 // animal givers (bread)
 {id:'sq_rib',g:'ribbington',t:'The Royal Lily Pad',a:QL(`My royal lily pad has been occupied.`,`By a common frog.`,`A perfectly ordinary frog, with no sense of ceremony.`,`I require you to restore the natural order. Honk at it.`),d:QL(`Splendid.`,`My kingdom is once again secure.`,`You shall be remembered in my court.`),type:'honkspot',p:{x:-2,z:6,r:5,reveal:'A common frog looks up from the royal lily pad. You honk. It leaves. It does not look back. Lord Ribbington pretends he did it.'},r:20},
 {id:'sq_cor',g:'corvus',t:'Shiny Business',a:QL(`I lost something.`,`Small. Shiny. Important.`,`I was carrying it, then I wasn’t.`,`Could be anywhere.`,`I suspect a squirrel. I always suspect a squirrel.`),d:QL(`There it is.`,`Excellent.`,`You have good instincts.`),type:'bring',p:{spawn:[['jewelry','Something small and shiny',-79,-83]]},r:30},
 {id:'sq_gus2',g:'gustavo',t:'The Cheese Route',a:QL(`I need a delivery.`,`Cheese. Very important cheese.`,`Don’t ask where it came from.`,`Actually, ask. It makes the story sound better.`,`Take it to Mr. Whiskers at the trailers.`),d:QL(`Beautiful.`,`You are now part of a very exclusive delivery network.`,`There are three of us. And one of us is a cat.`),type:'deliver',p:{to:'whiskers',spawn:[['cheese','Very important cheese',8,66]],got:'Cheese. From the rat. I accept. I feel nothing. Tell him I feel nothing.'},r:25},
 {id:'sq_dor',g:'doreen',t:'The Garden Visitors',a:QL(`The community garden is being trampled.`,`The flowers are damaged, and the vegetables are disappearing.`,`I don’t think anyone is doing it on purpose.`,`Could you find out what’s happening? It’s just up the path.`),d:QL(`A family of rabbits.`,`Oh, I should have known.`,`They’re very sweet. And very hungry.`),type:'clue',p:{x:-150,z:-104,r:4,reveal:'Eleven rabbits are sitting in a row eating a cabbage from both ends. They see you. They keep eating.'},r:20},
 {id:'sq_hen',g:'henrietta',t:'Egg Security',a:QL(`Someone’s been stealing eggs.`,`I know it’s happening.`,`I count them every morning.`,`Yesterday there were six. Today there are five.`,`Find the thief. It comes at night.`),d:QL(`A snake.`,`I knew it.`,`I knew it was something with no legs.`),type:'clue',p:{x:-97,z:75,r:4,night:true,reveal:'In the dark, a snake slides under the coop with an egg-shaped bulge. It sees you. It does not apologize.'},r:30},
 {id:'sq_vin',g:'vincent',t:'The Key',a:QL(`I need a key.`,`Nothing dramatic.`,`Just a key to a small storage shed.`,`The owner has misplaced it.`,`Or hidden it.`,`Or doesn’t want me to have it.`,`Details. Under a doormat at the trailers, I’m told.`),d:QL(`Wonderful.`,`You have a gift for this.`,`If anyone asks, we never met.`),type:'bring',p:{spawn:[['card','Shed key (on a big keyring)',36,95.5]]},r:30},
 {id:'sq_fer',g:'fernando',t:'The Scent of Success',a:QL(`I need to retrieve a bottle from the old garden shed by the park.`,`A special bottle.`,`A rare blend.`,`Something with character.`,`Don’t open it.`),d:QL(`Magnificent.`,`The notes are perfect.`,`Earthy. Bold. Unforgettable.`),type:'bring',p:{spawn:[['bottle','Rare blend (do not open)',-24,20]]},r:25},
 {id:'sq_len',g:'lenny',t:'Family Business',a:QL(`I need to borrow something from Rocco.`,`He says I can’t have it.`,`Which is weird, because that’s what family is for.`,`Can you get it for me? His lucky can opener. Behind the market.`),d:QL(`You got it!`,`You’re a good friend.`,`If Rocco asks, I never saw you.`),type:'bring',p:{spawn:[['wrench','Rocco’s lucky can opener',14.5,55.5]]},r:25},
 {id:'sq_wad',g:'waddles',t:'Naval Exercises',a:QL(`My patrol route has been compromised.`,`The training buoys are missing.`,`I require a reconnaissance mission.`,`Locate the buoys. Report their positions. By water.`),d:QL(`Mission accomplished.`,`Your service will be entered into the record.`,`The record is a napkin.`),type:'spots',p:{swim:true,r:2.8,list:[[-13,1,'Buoy one: a soda can. Noted.'],[1,3.5,'Buoy two: a tennis ball. Noted.'],[-6,-3.5,'Buoy three: Sheldon. He was not told he was a buoy.']]},r:25},
 {id:'sq_laz',g:'lazarus',t:'Playing Possum',a:QL(`I need help.`,`I have been pretending to be dead.`,`It was going well.`,`Then someone put my cousin in a wheelbarrow down the road.`,`I need you to get him out before they bury him. Honk at the gardener.`),d:QL(`Freedom.`,`I shall return to my natural state.`,`*He immediately lies down.*`),type:'honkspot',p:{x:-100,z:12,r:6,reveal:'You honk at the gardener. He lets go of the wheelbarrow. A possum rolls out, stands up, says “thank you,” and lies back down.'},r:20},
 {id:'sq_fla',g:'flapula',t:'The Midnight Snack',a:QL(`I require a midnight snack.`,`The pantry is empty.`,`The bats are complaining.`,`And I cannot be expected to hunt in this weather.`,`Fruit. A melon, an apple, a banana. I am not a monster.`),d:QL(`You have served me well.`,`I shall remember this favor.`,`Unless I forget.`),type:'bring',p:{kinds:['melon','apple','banana'],n:1},r:20}];
for(const q of SQ){if(q.type==='spots')q.p.n=q.p.list.length;if(q.p.spawn&&!q.p.kinds){q.p.kinds=[...new Set(q.p.spawn.map(s=>s[0]))];q.p.names=q.p.spawn.map(s=>s[1]);if(!q.p.n)q.p.n=1;}QUESTS.push(q);(QBY[q.g]=QBY[q.g]||[]).push(q);}
// who gives them: townspeople (cash), the shop people (cash), Lionel (cash, by phone), the crew and Biscuit (bread)
DOG.id='biscuit';VIC.id='vic';VIC.door=PAWN.door;PAULETTE.id='paulette';PAULETTE.door=THREADS.door;TELLER.id='gwendolyn';TELLER.door=BANK.door;
const LIONEL={id:'lionel',name:'Lionel Pemberton, Esq.',cash:true};
for(const n of NPCS)if(QBY[n.id]){WILDID[n.id]=n;n.cash=true;}
for(const q of SQ)if(q.type==='deliver'&&!WILDID[q.p.to]){const n=NPCS.find(n=>n.id===q.p.to);if(n)WILDID[n.id]=n;}
for(const a of [VIC,PAULETTE,TELLER,LIONEL])Object.assign(a,{cash:true}),WILDID[a.id]=a;
for(const f of FRIENDS)WILDID[f.id]=f;WILDID.biscuit=DOG;
function qWants(a){const qs=questsFor(a.id);if(!qs.length)return false;if(qs.some(q=>qState(q)==='ready'))return true;const h=goose.holding;
 if(h&&qs.some(q=>qState(q)==='active'&&q.type==='bring'&&q.p.kinds.includes(h.kind)&&(!q.p.names||q.p.names.includes(h.name))))return true;
 return qs.some(q=>qState(q)==='avail')&&!(a.snooze>G.t);}
function qFree(x,z){if(x<-500)return V(x,0,z);const p=V(x,0,z);for(let i=0;i<4;i++)collide(p,.45,0);return p;}
function qSpawn(q,quiet){const out=[];const P=q.p;
 for(const s of P.spawn||[]){const [k,nm,x,z]=s;const R=SAVE.q[q.id];if(R&&R.got&&R.got.includes(nm))continue;if(OBJS.some(o=>o.qid===q.id&&o.name===nm&&!o.gone))continue;const p=qFree(x,z);const o=addObj(k,nm,p.x,.4,p.z,'none',{qid:q.id});o.rest=false;out.push(o);}
 for(const [k,nm,n] of P.props||[])if(!OBJS.some(o=>o.qid===q.id&&!o.gone))for(let i=0;i<n;i++){const a=i*2.1;const p=qFree(P.x+Math.cos(a)*1.2,P.z+Math.sin(a)*1.2);const o=addObj(k,nm,p.x,.3,p.z,'none',{qid:q.id,prop:1});o.rest=false;}
 if(P.van&&!PARKED.some(c=>c.qid===q.id)){const p=qFree(P.van.x,P.van.z);addParked(p.x,p.z,0,'van',0xf2f2ee,{qid:q.id});}
 if(quiet)return;const t=qTarget(q);if(t)wpSet(t.x,t.z,t.label);}
function qTarget(q){const P=q.p;
 if(P.spawn&&P.spawn[0][2]>-500)return {x:P.spawn[0][2],z:P.spawn[0][3],label:P.spawn[0][1]};
 if(P.van)return {x:P.van.x,z:P.van.z,label:'The delivery van'};
 if(q.type==='grab')return {x:CHI.door.x,z:CHI.door.z,label:'City Hall'};
 if(q.type==='spots'){const r=SAVE.q[q.id];const i=(r&&r.n)||0;const pt=(r&&r.left?P.list.filter((_,j)=>r.left.includes(j)):P.list)[0];return pt?{x:pt[0],z:pt[1],label:q.t}:null;}
 if(P.at){const a=WILDID[P.at];return a?{x:a.pos.x+P.dx,z:a.pos.z+P.dz,label:q.t}:null;}
 if(P.x!==undefined&&(q.type==='clue'||q.type==='honkspot'))return {x:P.x,z:P.z,label:q.t};
 if(q.type==='deliver'){const p=questGiverPos(P.to);return p?{x:p.x,z:p.z,label:(WILDID[P.to]||{}).name}:null;}
 return null;}
function qReveal(q,txt){puff(goose.pos,6);sTone(null,520,880,.2,'triangle',.12);showDlg(q.t,txt,[]);}
// hand something to someone (deliver quests); called from npcChat and giverTalk
function qDeliver(a){const h=goose.holding;if(!h||!h.qid)return false;const q=QUESTS.find(q=>q.id===h.qid&&q.type==='deliver'&&q.p.to===a.id&&qState(q)==='active');if(!q)return false;
 dropHeld(true);h.gone=true;h.mesh.visible=false;qProgress(q,1);if(a.pos&&a.name)sayText(a,'For me?',true);showDlg(a.name||'',q.p.got||'Oh. Thanks.',[]);return true;}
function qDeliverNear(){const h=goose.holding;if(!h||!h.qid||DRV.car)return false;const q=QUESTS.find(q=>q.id===h.qid&&q.type==='deliver'&&qState(q)==='active');if(!q)return false;const a=WILDID[q.p.to];if(!a||!a.pos||a.active===false||dist(a.pos,goose.pos)>3)return false;return qDeliver(a);}
// checks every frame (clue / spots) and on honk (honkspot)
function sqTick(dt){if(G.prison)return;const night=G.time<5||G.time>21;
 for(const q of qActive('clue')){const P=q.p;let x=P.x,z=P.z;if(P.at){const a=WILDID[P.at];if(!a)continue;x=a.pos.x+P.dx;z=a.pos.z+P.dz;}if(DRV.car||Math.hypot(goose.pos.x-x,goose.pos.z-z)>P.r)continue;
  if(P.night&&!night){const r=SAVE.q[q.id];if(!(r.toldT>G.t)){r.toldT=G.t+30;toast(`<em>${esc(q.t)}</em>Nothing yet. Come back after dark.`);}continue;}qProgress(q,1);qReveal(q,P.reveal);}
 for(const q of qActive('spots')){const P=q.p,r=SAVE.q[q.id];r.seen=r.seen||[];for(let i=0;i<P.list.length;i++){if(r.seen.includes(i))continue;const [x,z,txt]=P.list[i];if(Math.hypot(goose.pos.x-x,goose.pos.z-z)>P.r||(P.swim&&!goose.swim)||DRV.car)continue;r.seen.push(i);r.left=P.list.map((_,j)=>j).filter(j=>!r.seen.includes(j));qProgress(q,1);toast(`<em>${esc(q.t)} (${r.seen.length}/${P.list.length})</em>${esc(txt)}`);sTone(null,660,990,.12,'sine',.12);if(qState(q)==='active'){const t=qTarget(q);if(t)wpSet(t.x,t.z,t.label);}break;}}
 for(const q of QUESTS)if(q.g==='lionel'&&qState(q)==='ready'&&!INSIDE){SAVE.q[q.id].s='done';addCash(q.r,'Quest: '+q.t);persist();sFanfare();showDlg('Lionel Pemberton, Esq. (by phone)',q.d,[]);}}
function sqHonk(){for(const q of qActive('honkspot')){const P=q.p;if(Math.hypot(goose.pos.x-P.x,goose.pos.z-P.z)>P.r)continue;
 for(const o of OBJS)if(o.qid===q.id&&o.prop&&!o.gone){puff(o.pos,4);o.gone=true;o.mesh.visible=false;}qProgress(q,1);qReveal(q,P.reveal);}}
function sqGrab(o){const q=QUESTS.find(q=>q.id===o.qid&&q.type==='grab'&&qState(q)==='active');if(q)qProgress(q,1);}
// Lionel offers his job at the prison gate (after the first release, or with the invoice)
function lionelOffer(){const q=QUESTS.find(q=>q.id==='sq_lio');if(qState(q)!=='avail')return false;showDlg('Lionel Pemberton, Esq. · '+q.t,q.a,[[`Accept ($${q.r} off your balance, paid to you)`,()=>{SAVE.q[q.id]={s:'active',n:0};persist();qSpawn(q);toast(`<em>New side quest</em>${esc(q.t)}`);}],['Not now',()=>{}]]);return true;}
// the map: show "!" and "✓" for the new givers you've met
function sqMapGivers(){const out=[];for(const id in QBY){if(!QBY[id].some(q=>q.id.startsWith('sq_')))continue;const a=WILDID[id];if(!a||id==='lionel'||(a.active===false))continue;if(!SAVE.met[id]&&!SAVE.met['crew_'+id]&&!['vic','gerald','paulette','gwendolyn','biscuit'].includes(id))continue;
 if(WILD.includes(a))continue;const p=a.door?V(a.door.x,0,a.door.z):a.pos;if(p&&p.x>-500)out.push({id,pos:p,giver:true});}return out;}

/* ---------- the story: Celestine (dialogue bible, pass 3) ----------
   Somebody keeps telling the police where the goose will be. The trail runs Corvus → Deb → a private pond →
   Gwendolyn → Sheldon (the betrayal) → Gerald (the route) → Paulette (the reason) → the drive to Port Regal →
   the gala, where you steal three pieces of evidence past security, put them on the stage and honk into the mic.
   Then credits, then Duncan gets arrested. */
if(!SAVE.story)SAVE.story={s:0};
const STO=SAVE.story;
const STEPS=[null,
 {t:'Somebody Knew',o:'Corvus the crow wants a word. He’s at the junkyard.',at:()=>WILDID.corvus&&WILDID.corvus.pos},
 {t:'Six Heads of Lettuce',o:'Ask Deb at the market about the woman who bought all the lettuce.',at:()=>NPCS.find(n=>n.id==='linda').pos},
 {t:'The Quiet Pond',o:'Deb sent her to the quietest pond in town: past the duck pond, by the hedges. Go and look.',at:()=>({x:-26,z:-12})},
 {t:'The Vault Log',o:'Ask Gwendolyn at the bank who has been asking about the vault.',at:()=>({x:BANK.door.x,z:BANK.door.z})},
 {t:'Sheldon',o:'Talk to Sheldon.',at:()=>SHELDON.pos},
 {t:'The Road to Port Regal',o:'Gerald at the Pawn & Loan knows the way to Port Regal.',at:()=>({x:PAWN.door.x,z:PAWN.door.z})},
 {t:'A Reason to Be There',o:'You can’t go to a gala looking like a goose. See Paulette at Feathers & Threads.',at:()=>({x:THREADS.door.x,z:THREADS.door.z})},
 {t:'Port Regal',o:'Drive east out of town, past the warehouse. Follow the sign to Port Regal. Wear the tuxedo.',at:()=>({x:RGL.x,z:RGL.z})},
 {t:'The Gala',o:'Steal Celestine’s evidence (the ledger, the floor plan, the receipt) and put it on the stage by the microphone. Don’t let security see you carrying it.',at:()=>null},
 {t:'The Microphone',o:'Everything is on the stage. Honk into the microphone.',at:()=>null}];
function stGo(n){STO.s=n;persist();const S=STEPS[n];if(!S)return;toast(`<em>Story: ${esc(S.t)}</em>${esc(S.o)}`);sTone(null,440,660,.25,'triangle',.12);storyWaypoint();}
function storyWaypoint(){const S=STEPS[STO.s];if(!S)return;const p=S.at();if(p&&p.x>-500)wpSet(p.x,p.z,S.t);}
function chainDlg(list,done){let i=0;const nx=()=>{if(i>=list.length){if(done)done();return;}const [w,t,opts]=list[i++];showDlg(w,t,opts||[['Continue',()=>setTimeout(nx,60)]]);};nx();}
function storyRow(){if(!STO.s||STO.s>10)return '';const S=STEPS[STO.s];const ev=STO.s===9?` (${GALA.onStage}/3 on the stage)`:'';return `<div class="mi"><h4>Story · ${esc(S.t)}</h4><p>${esc(S.o)}${ev}</p><div class="rw">Celestine${STO.sched?' · You have her security schedule':''}</div>${S.at()?'<button class="btn" style="margin-top:8px;padding:6px 12px;min-height:0" data-wps="1">Waypoint</button>':''}</div>`;}
// the sign out of town
const RGL={x:168,z:0};
{const bg=new THREE.Group();scene.add(bg);box(.15,2.6,.15,M(0x888888,{metalness:.6}),157,1.3,-5,bg);const t=signTex('PORT REGAL →','#1f5a3a','#ffffff',1024,200,'bold 110px Inter, Arial');const m=mesh(new THREE.PlaneGeometry(3,.6),new THREE.MeshStandardMaterial({map:t}),157,2.5,-4.9,bg,false);
 const t2=signTex('THE ANNUAL GALA · BLACK TIE · NO GEESE','#111111','#f2d27a',1024,140,'bold 54px Georgia, serif');const m2=mesh(new THREE.PlaneGeometry(3,.4),new THREE.MeshStandardMaterial({map:t2}),157,1.9,-4.9,bg,false);
 const r=box(18,.03,6,M(0x3a3c3e,{roughness:.95}),165,.03,0,bg,false);}
// talking: returns true if the story took over the conversation
function storyTalk(id){const s=STO.s;
 if(s===1&&id==='corvus'){chainDlg([['Corvus','Caw. Sit. Or stand. You’re a goose.'],['Corvus','Somebody has been telling the police where you’ll be. Before you get there.'],['Corvus','A woman from Port Regal has been in town. Pearls. Long car. One name: Celestine.'],['Corvus','She bought six heads of lettuce at the market.\nNobody needs six heads of lettuce.\nAsk Deb.']],()=>stGo(2));return true;}
 if(s===2&&id==='linda'){chainDlg([['Deb · Westhaven Market','Oh, her. Six heads of romaine. Cash.\nShe asked where the quietest pond in town was.'],['Deb · Westhaven Market','I told her. Past the duck pond, by the hedges.\nI thought she was a bird-watcher.'],['Deb · Westhaven Market','She signed the receipt. Nobody signs a receipt.\nIt just says “C.” With a little crown.']],()=>{stGo(3);storyProps();});return true;}
 if(s===4&&id==='gwendolyn'){chainDlg([['Gwendolyn · Teller','A woman with pearls. Celestine. One name, like a weather system.'],['Gwendolyn · Teller','She opened a safe deposit box and asked a great many questions about the vault.\nWhen it opens. Who has the combination. Whether geese are allowed in.'],['Gwendolyn · Teller','I said no. You came in anyway.'],['Gwendolyn · Teller','She left this on the counter.\n*An invitation: THE PORT REGAL GALA. Hosted by Celestine. Black tie. Absolutely no waterfowl.*\nShe also asked, very specifically, about a turtle.']],()=>stGo(5));return true;}
 if(id==='turtle'&&s===5){sheldonReveal();return true;}
 if(id==='turtle'&&STO.rej){const o=[['Forgive him after all',()=>setTimeout(()=>chainDlg([['Sheldon','Thank you.'],['Sheldon','I won’t waste the opportunity.']],()=>{STO.rej=0;persist();}),60)]];if(!STO.sched)o.unshift(['Ask for Celestine’s security schedule',()=>setTimeout(()=>chainDlg([['Sheldon','I may have kept a copy.'],['Sheldon','*He slides a folded sheet forward. It smells faintly of lettuce.*\nSecurity stands at the bar every half minute. For eight seconds. Every time.']],()=>{STO.sched=1;persist();toast('<em>Celestine’s security schedule</em>At the gala, you’ll see when security takes its break.');}),60)]);
  showDlg('Sheldon',pick(['I’m very good at waiting.','Unless you need something.','*He does not look up from the pond.*']),o);return true;}
 if(s===6&&id==='gerald'){chainDlg([['Gerald','You want to get into the city?'],['Gerald','You need a vehicle, a clean route, and a reason to be there.'],['Gerald','I can help with two of those.\nThe route: east, past the warehouse. There’s a sign. Vic put it there. Don’t ask.\nThe vehicle: anything with wheels. Not Vic’s.'],['Gerald','You’ll have to invent the reason.\nPaulette next door is good at reasons.']],()=>stGo(7));return true;}
 if(s===7&&id==='paulette'){chainDlg([['Paulette · Feathers & Threads','A gala? In Port Regal?'],['Paulette · Feathers & Threads','Then you cannot go like that.'],['Paulette · Feathers & Threads','Here. A tuxedo. On the house, because it’s for revenge, and revenge should be tailored.'],['Paulette · Feathers & Threads','If anyone asks, you are a swan. That is your reason.\nSwans are always invited.']],()=>{if(!SAVE.found.includes('tuxedo'))SAVE.found.push('tuxedo');const w=WARD.find(x=>x.id==='tuxedo');if(w){for(const x of WARD)if(x.slot===w.slot)delete SAVE.equip[x.id];SAVE.equip.tuxedo=true;}persist();applyLook();toast('<em>Tuxedo</em>You’re wearing it. You are a swan.');stGo(8);});return true;}
 return false;}
function storyProps(){if(OBJS.some(o=>o.story==='chair'))return;const o=addObj('lawnchair','A deck chair sized for a turtle',-26.5,0,-12.5,'none',{story:'chair'});}
function sheldonReveal(){const rocco=SAVE.met.crew_raccoon;
 chainDlg([['Sheldon','I told Celestine.'],['Sheldon','*Pause.*'],['Sheldon','About the vault. About the route. About when you would be there.'],['Sheldon','She paid me in lettuce. And a private pond.'],['Sheldon','It was a very nice pond.'],['Sheldon','I thought you would be angry.'],
  ...(rocco?[['Rocco','He did what?'],['Rocco','For lettuce?'],['Rocco','I have stolen entire televisions for less insulting reasons.'],['Rocco','I’m going to need a minute.']]:[]),
  ['Sheldon','*Pause.*\nAre we still friends?',[['Forgive him',()=>setTimeout(()=>chainDlg([['Sheldon','Thank you.'],['Sheldon','I won’t waste the opportunity.'],['Sheldon','Also, I should mention that Celestine has a security schedule.'],['Sheldon','I may have kept a copy.'],...(rocco?[['Rocco','You’re a better goose than I am a raccoon.'],['Rocco','That’s not a compliment. I’m an excellent raccoon.']]:[])],()=>{STO.sched=1;STO.forgave=1;persist();toast('<em>Celestine’s security schedule</em>At the gala, you’ll see when security takes its break.');stGo(6);}),60)],
   ['Don’t forgive him',()=>setTimeout(()=>chainDlg([['Sheldon','I understand.'],['Sheldon','I’ll leave you alone.'],['Sheldon','*Pause.*'],['Sheldon','Unless you need something.'],['Sheldon','I’m very good at waiting.']],()=>{STO.rej=1;SHELDON.follow=false;persist();stGo(6);}),60)]]]]);}
// the gala ballroom in Port Regal
const GALA=interior('gala',{name:'The Port Regal Gala',kind:'gala',door:{x:-5000,z:-5000},out:{x:162,z:5,h:-Math.PI/2}});
{const I=GALA;buildRoom(I,24,18,0xe8dcc0,0x3a2418);const X=I.X,Z=I.Z,bg=I.bg;
 box(9,.18,3,M(0x5a1820,{roughness:.8}),X(0),.09,Z(-7.4),bg);box(8,3,.08,M(0xf4f4f4,{roughness:.6}),X(0),2.1,Z(-8.85),bg);
 cyl(.03,.03,1.3,M(0x222222,{metalness:.8}),X(0),.85,Z(-6.6),bg,6);sph(.07,M(0x333333,{metalness:.6}),X(0),1.55,Z(-6.6),bg,8,6);I.mic={x:X(0),z:Z(-6.6)};
 for(const [x,z] of [[-7,-3],[-3,1],[4,2],[-6,4],[6,-4],[2,-2]])furn(I,'table',x,z);
 furn(I,'counter',10.6,1,Math.PI/2);furn(I,'counter',-10.6,6,Math.PI/2);
 for(let r=0;r<4;r++)for(let i=0;i<4-r;i++)for(let j=0;j<4-r;j++)cyl(.05,.03,.14,new THREE.MeshStandardMaterial({color:col(0xf2e6b0),transparent:true,opacity:.7,roughness:.1}),X(-3+(i-(3-r)/2)*.13),.92+r*.15,Z(1+(j-(3-r)/2)*.13),bg,6);
 for(const [x,z] of [[-6,-1],[6,-1]]){const ch=sph(.45,new THREE.MeshStandardMaterial({color:col(0xfff2c0),emissive:col(0xffe08a),emissiveIntensity:.9}),X(x),2.7,Z(z),bg,10,8);ch.castShadow=false;}
 const t=signTex('THE PORT REGAL GALA · HOSTED BY CELESTINE','#1a0f1a','#f2d27a',1024,120,'bold 52px Georgia, serif');mesh(new THREE.PlaneGeometry(7,.8),new THREE.MeshStandardMaterial({map:t,emissive:col(0x2a1a0a),emissiveIntensity:.4}),X(0),3.4,Z(-8.8),bg,false);
 bg.traverse(m=>{if(m.isMesh&&m.material&&m.material.isMeshStandardMaterial&&!m.material.map){const c=m.material.clone();c.emissive=c.color.clone();c.emissiveIntensity=Math.max(c.emissiveIntensity||0,.32);m.material=c;}});
 mergeStatic(bg);}
const GH=(look,x,z,rot,name)=>{const h=makeHuman(look);const a={h,pos:V(GALA.X(x),0,GALA.Z(z)),rot:rot||0,name,h2:1.9,sayCD:0,bubbleT:0,spd:0};h.g.position.copy(a.pos);h.g.rotation.y=a.rot;return a;};
const CELESTINE=GH({skin:0xf2d0b5,shirt:0x1a1a2a,pants:0x1a1a2a,hair:0xe8d8b0,bun:true,pearls:true,slim:true,shoeType:'dress',mood:'neutral'},-8,-4.8,.3,'Celestine');
const GLIONEL=GH({skin:0xe0b18f,shirt:0xf4f4f4,jacket:0x2a2a30,tie:0x7a1e2a,pants:0x2a2a30,hair:0x8a8a8a,glasses:0x111111,shoeType:'dress'},5,-5.6,-.4,'Lionel Pemberton, Esq.');
const GDAN=GH({skin:0xc68b59,shirt:0x1c2a4a,pants:0x1c2a4a,cap:0x1c2a4a,badge:true},-10,-6.5,1.2,'Officer Dan');
const GREYES=GH({skin:0xe8b996,shirt:0x1c2a4a,pants:0x1c2a4a,cap:0x1c2a4a,badge:true,pony:true},-10.2,-5,1.4,'Officer Reyes');
const GUESTS=[[-3,2.3,Math.PI],[4,3.3,Math.PI],[-6,5.3,Math.PI],[6,-2.7,Math.PI],[2,-.7,Math.PI],[-7,-1.7,Math.PI]].map(([x,z,r],i)=>GH({skin:pick([0xf2d0b5,0xe0b18f,0xc68b59,0x7a4e33]),shirt:pick([0x1a1a1a,0x5a1820,0x1f3a5a,0xf4f4f4]),pants:0x1a1a1a,hair:pick([0x2a1d14,0xd8d8d8,0x8a5a2a]),pearls:i%2===0,tie:i%2?0x111111:undefined,shoeType:'dress'},x,z,r,'Guest'));
const GUARDS=[{path:[[-9,6.5],[-9,-5],[9,-5],[9,6.5]],bar:[9.2,0]},{path:[[9,-5],[-9,-5],[-9,6.5],[9,6.5]],bar:[9.2,2.4]}].map((g,i)=>Object.assign(GH({skin:i?0x7a4e33:0xe8b996,shirt:0x111111,pants:0x111111,jacket:0x111111,sunglasses:true,ht:1.08},g.path[0][0],g.path[0][1],0,'Security'),{path:g.path,bar:g.bar,wi:1,swims:false}));
const EVID=[['clipboard','Celestine’s ledger (“Turtle: lettuce, weekly”)',-7,.86,-3],['paper','Vault floor plan (annotated, monogrammed)',-10.6,.98,6],['coupon','Receipt: six heads of romaine, signed “C.”',10.6,.98,1.6]];
Object.assign(GALA,{onStage:0,cyc:0,evo:[],caught:0});
function galaReset(){const I=GALA;for(const o of I.evo){o.gone=true;o.mesh.visible=false;if(goose.holding===o){goose.holding=null;}}I.evo=EVID.map(([k,n,x,y,z])=>{const o=loot(I,k,n,x,y,z);o.ev=1;return o;});I.onStage=0;I.cyc=0;
 GUARDS.forEach((g,i)=>{g.pos.set(I.X(g.path[0][0]),0,I.Z(g.path[0][1]));g.wi=1;});}
function galaEnter(){G.time=Math.max(G.time,20.5);if(G.time>23.5)G.time=20.5;galaReset();if(STO.s===8)stGo(9);
 if(!STO.lionelGala){STO.lionelGala=1;persist();setTimeout(()=>chainDlg([['Lionel Pemberton, Esq.','I should explain why I’m here.'],['Lionel Pemberton, Esq.','I was retained by the event organizers.'],['Lionel Pemberton, Esq.','I was not informed that you would be attending.'],['Lionel Pemberton, Esq.','I would appreciate it if you didn’t make this difficult.\n*You honk.*'],['Lionel Pemberton, Esq.','I see that request has been denied.']]),700);}
 else toast('<em>The Port Regal Gala</em>Black tie. Strings. Shrimp. Celestine by the window. Security by everything else.');}
function galaBreak(){return GALA.cyc%30>22;}
function galaUpdate(dt){const I=GALA;if(INSIDE!==I)return;I.cyc+=dt;const brk=galaBreak();
 for(const g of GUARDS){let tx,tz;if(brk){tx=I.X(g.bar[0]);tz=I.Z(g.bar[1]);}else{const p=g.path[g.wi];tx=I.X(p[0]);tz=I.Z(p[1]);if(Math.hypot(tx-g.pos.x,tz-g.pos.z)<.4)g.wi=(g.wi+1)%g.path.length;}
  const arrived=walk(g,tx,tz,brk?2.4:1.5,dt);if(brk&&arrived)g.rot=Math.PI/2;g.h.g.position.copy(g.pos);g.h.g.rotation.y=g.rot;animHuman(g.h,dt,'idle',g.spd||0,G.t);
  const h=goose.holding;if(h&&h.ev&&!brk&&STO.s===9){const dx=goose.pos.x-g.pos.x,dz=goose.pos.z-g.pos.z,d=Math.hypot(dx,dz);if(d<5&&(dx*Math.sin(g.rot)+dz*Math.cos(g.rot))/(d||1)>.35)galaCaught(g);}}
 for(const a of [CELESTINE,GLIONEL,GDAN,GREYES,...GUESTS])animHuman(a.h,dt,'idle',0,G.t);
 if(STO.s===9){let n=0;for(const o of I.evo)if(!o.gone&&!o.heldBy&&Math.hypot(o.pos.x-I.mic.x,o.pos.z-I.mic.z)<2.6)n++;if(n!==I.onStage){I.onStage=n;if(n<3)toast(`<em>On the stage</em>${n}/3. The band keeps playing. Nobody looks at the stage. Nobody ever looks at the stage.`);}if(n>=3)stGo(10);}
 if(STO.s>=9&&G.t>(I.chatT||0)){I.chatT=G.t+9;const a=pick([CELESTINE,...GUESTS,GDAN]);sayText(a,a===CELESTINE?pick(['Who let a swan in?','Don’t touch the shrimp. It’s for donors.','Lovely to see you. I don’t know who you are.']):a===GDAN?pick(['We’re just here for the shrimp.','Reyes. Reyes. The shrimp.']):pick(['Is that a swan?','Lovely tuxedo on the swan.','I heard she owns a bank. And a turtle.','Darling, the canapés.']),true);}}
function galaCaught(g){if(G.t<(GALA.caughtT||0))return;GALA.caughtT=G.t+3;GALA.caught++;sayText(g,'Sir. Madam. Bird.',true);dropHeld(true);puff(goose.pos,6);
 toast('<em>Security</em>They walk you back to the door. Politely. The evidence goes back where it was.','bad');galaReset();goose.pos.set(GALA.spawn.x,0,GALA.spawn.z);goose.h=Math.PI;}
function storyPrompt(){if(INSIDE!==GALA)return null;if(STO.s===10&&Math.hypot(goose.pos.x-GALA.mic.x,goose.pos.z-GALA.mic.z)<2.4)return '<span class="kbd">Q</span> Honk into the microphone';if(STO.s!==9)return null;
 const t=30-GALA.cyc%30;const b=galaBreak();return `Evidence on the stage: ${GALA.onStage}/3`+(STO.sched?` · Security ${b?`at the bar for ${Math.ceil(t)} s`:`on patrol, break in ${Math.ceil(t-8)} s`}`:'');}
function storyHonk(){if(STO.s===10&&INSIDE===GALA&&Math.hypot(goose.pos.x-GALA.mic.x,goose.pos.z-GALA.mic.z)<2.4){STO.s=11;persist();storyFinale();}}
function storyFinale(){const C='Celestine',L='Lionel Pemberton, Esq.',D='Officer Dan',R='Officer Reyes';sayText(CELESTINE,'What was THAT?',true);
 chainDlg([['','*Your honk comes out of every speaker in the ballroom. The strings stop. Two hundred people turn around.*'],['','*Behind the stage, the screen lights up: the floor plan. The ledger. The receipt for six heads of romaine, signed “C.” with a little crown.*'],
  [C,'Who let a swan in?'],[D,'We did. We’re here for the shrimp.'],[R,'We’re still here for the shrimp. But also this.'],
  [C,'That is a vault floor plan. Lots of people have those.'],[D,'It has your name on it.'],[C,'It has my monogram on it. That’s different.'],[R,'The ledger says “Turtle: lettuce, weekly.”'],[C,'I support local wildlife.'],
  [L,'Celestine, I must advise you not to say another word.'],[C,'You’re my lawyer.'],[L,'And that is why I’m advising you not to say another word.'],[C,'You’re supposed to defend me.'],[L,'I am. From yourself.'],
  [D,'Celestine. You’re under arrest for conspiracy, bribery of a turtle, and framing a goose.'],[C,'Bribery of a turtle isn’t a crime.'],[R,'It is now. We checked.'],
  ['','*They lead her out past the champagne tower. She does not look at you. You honk once, quietly, for yourself.*']],()=>storyCredits());}
let CRED=null;
function storyCredits(){const el=document.createElement('div');el.id='credits';el.style.cssText='position:fixed;inset:0;background:#000;color:#f2f2f2;z-index:9999;display:flex;align-items:flex-start;justify-content:center;overflow:hidden;font:16px/1.7 Inter,Arial,sans-serif;text-align:center;cursor:pointer';
 const lines=['<h1 style="font:900 44px Georgia,serif;margin:0 0 6px">HONK</h1><p style="margin:0 0 40px;opacity:.7">A Goose’s Life</p>','<b>THE GOOSE</b><br>The Goose','<b>SHELDON</b><br>Sheldon'+(STO.rej?' (unforgiven, waiting)':' (forgiven)'),'<b>ROCCO</b><br>Rocco, who has a guy','<b>DUNCAN</b><br>Duncan (a duck)','<b>BISCUIT</b><br>Biscuit, a good girl','<b>CELESTINE</b><br>Celestine','<b>LIONEL PEMBERTON, ESQ.</b><br>Lionel Pemberton, Esq.<br><small>(invoice to follow)</small>','<b>THE TOWN OF WESTHAVEN</b><br>Gus · Deb · Dennis · Dottie · Rosa · Father Patrick · Frank · Kevin · Marcus · Sal · Ms. Kowalski · Farmer Joe · Randy · T-Bone · Britt · Timmy · Mia · Brad · Jo · Priya · Nan · Margo · Otis · Dre','<b>THE SHOPS</b><br>Vic · Gerald · Paulette · Gwendolyn · Dr. Featherstone','<b>THE ANIMALS</b><br>Lord Ribbington · Corvus · Gustavo · Doreen · Henrietta · Vincent · Fernando · Cousin Lenny · Admiral Waddles · Lazarus · Count Flapula','<b>SECURITY</b><br>Security','<b>THE SHRIMP</b><br>Gone','<p style="margin-top:60px;opacity:.6">No turtles were bribed in the making of this game.<br>One was.</p>','<p style="margin-top:40px;opacity:.5;font-size:13px">Click to skip</p>'];
 el.innerHTML=`<div style="padding-top:100vh;transition:transform 28s linear;max-width:560px">${lines.map(l=>`<div style="margin:0 0 34px">${l}</div>`).join('')}</div>`;document.body.appendChild(el);closeDlg&&closeDlg();
 requestAnimationFrame(()=>requestAnimationFrame(()=>{el.firstChild.style.transform='translateY(-100%)';}));CRED={el,t:setTimeout(storyCreditsEnd,29000)};el.onclick=storyCreditsEnd;}
function storyCreditsEnd(){if(!CRED)return;clearTimeout(CRED.t);CRED.el.remove();CRED=null;STO.s=12;persist();
 if(INSIDE===GALA){INSIDE=null;G.inside=null;goose.pos.set(DUNCAN.pos.x+2,0,DUNCAN.pos.z+2.5);goose.h=Math.PI;goose.speed=0;cam.yaw=0;}G.time=8.5;
 addCash(500,'Story: Celestine is under arrest');addBread(100,'Story: the town brought bread');banner('THE END','HONK: A Goose’s Life','(Mostly.)');
 setTimeout(()=>{toast('<em>POST-CREDITS</em>The next morning, at the pond.');chainDlg([['Officer Dan','Duncan. You’re under arrest.'],['Duncan','For what?'],['Officer Dan','A series of crimes committed by a goose.'],['Duncan','But I’m a duck.'],['Officer Reyes','We’ve been over this.'],['Duncan','I really think we should check.']],()=>{toast('<em>Duncan was released before lunch.</em>Someone checked. He’s a duck.');STO.s=13;persist();});},1800);}
function storyUpdate(dt){if(!STO.s&&!G.prison&&!INSIDE&&!DRV.car&&((SAVE.convictions||0)>0||G.day>=3)&&G.t>8){stGo(1);}
 if(STO.s===3&&!STO.pondT&&!DRV.car&&Math.hypot(goose.pos.x+26,goose.pos.z+12)<3.5){storyProps();chainDlg([['','*Fresh lettuce. A deck chair sized for a turtle. An envelope addressed to SHELDON, THE POND.*'],['','*Inside, on heavy paper: “Thank you for the schedule. Enjoy the pond. — C.”*\nWhat schedule.']],()=>stGo(4));STO.pondT=1;}
 if(STO.s===8&&DRV.car&&Math.hypot(DRV.car.pos.x-RGL.x,DRV.car.pos.z-RGL.z)<9&&G.t>(STO.toldT||0)){
  if(!EQ('tuxedo')){STO.toldT=G.t+12;toast('<em>Port Regal</em>The road says BLACK TIE. You are wearing feathers. Paulette has the tuxedo.');}
  else if(G.level>=3){STO.toldT=G.t+12;toast('<em>Port Regal</em>You can’t arrive at a gala with the police behind you. Lose them first.');}
  else{STO.toldT=G.t+30;banner('PORT REGAL','The Annual Gala','Black tie. Strings. Shrimp.');enterInterior(GALA,'door');}}
 galaUpdate(dt);}

/* ---------- other registers: Burger Barn & the Gas-N-Go ---------- */
function moneyTalk(){if(G.prison)return false;const o=goose.holding;
 if(o&&o.kind==='wallet'){const lenny=WILDID.lenny;if(dist(ROCCO.pos,goose.pos)<3){openWallet(ROCCO);return true;}if(lenny&&dist(lenny.pos,goose.pos)<3){openWallet(lenny);return true;}}
 if(INSIDE)return false;
 if(Math.hypot(goose.pos.x-ATM.x,goose.pos.z-ATM.z)<1.8){showDlg('ATM','PLEASE INSERT CARD. You peck the screen. PLEASE INSERT CARD. You peck it again. PLEASE SEE A TELLER.',[]);return true;}
 const dot=NPCS.find(n=>n.id==='dottie');if(dot&&dot.active!==false&&dist(dot.pos,goose.pos)<2.6){showDlg('Dottie · Gas-N-Go',SAVE.met.dottie?pick(['Pump 3 is broken. Pump 1 is also broken. What do you want.',scriptTx(CHAT.dottie.amb[0])]):(SAVE.met.dottie=1,scriptTx(CHAT.dottie.first)),[['Buy a hot dog ($4)',()=>{if(!spendCash(4,'Dottie'))return;const f=fwd();addObj('hotdog','Gas station hot dog',goose.pos.x+f.x,0,goose.pos.z+f.z,'none',{food:true}).rest=false;toast('<em>Gas station hot dog.</em>It has been rotating since 2019.');}],['Rob the register',()=>robStore('gas',dot)]]);return true;}
 return false;}
/* ---------- prompts & tick ---------- */
function moneyPrompt(){if(G.prison||DRV.car)return null;const o=goose.holding;const g=goose.pos;
 if(o&&o.kind==='wallet'){if(dist(ROCCO.pos,g)<3||(WILDID.lenny&&dist(WILDID.lenny.pos,g)<3))return '<span class="kbd">T</span> Ask the raccoon to open it';return 'Wallet. Find Rocco, or call him (P)';}
 if(INSIDE===BANK){if(Math.hypot(g.x-VAULT.x,g.z-VAULT.z)<2.2)return VAULT.open?'The vault is open':'<span class="kbd">T</span> Look at the vault';if(dist(TELLER.pos,g)<3.2)return '<span class="kbd">T</span> Talk to Gwendolyn';}
 if(!INSIDE&&!o){const f=fwd();for(const n of NPCS){if(n.active===false||n.state==='chase')continue;const dx=n.pos.x-g.x,dz=n.pos.z-g.z,d=Math.hypot(dx,dz);if(d<1.5&&(dx*f.x+dz*f.z)/(d||1)>.3){const nf={x:Math.sin(n.rot),z:Math.cos(n.rot)};const behind=((g.x-n.pos.x)*nf.x+(g.z-n.pos.z)*nf.z)<-.1;return `<span class="kbd">Click</span> Pickpocket ${esc(n.name)}${behind?'':' (they can see you)'}${goose.crouch?'':' · C to sneak'}`;}}}
 if(!INSIDE&&Math.hypot(g.x-ATM.x,g.z-ATM.z)<1.8)return '<span class="kbd">T</span> Use the ATM';return null;}
function moneyUpdate(dt){vaultUpdate(dt);}
QUESTS.push({id:'l3',g:'lenny',t:'Light Fingers',a:'You want real money? Humans keep it in little leather pouches. Sneak up behind three people (C to crouch) and pick their pockets. Bring the wallets to me or Rocco.',d:'Three wallets. You’re a natural. A natural what, I don’t know.',type:'pick',p:{n:3},r:40,req:'l1'},
 {id:'v3',g:'vincent',t:'The Big Score',a:'The bank. The vault. You can’t open it. Rocco can. Get a robber mask from Paulette, call Rocco (P), and crack it.',d:'The vault. You absolute legend. I did nothing and I feel incredible.',type:'vault',p:{},r:200,req:'v2'},
 {id:'pg7',g:'gerald',t:'Stick ’Em Up',a:'Vic wants to know if the competition is “robbable.” Rob any register in town. Wear a mask. Or don’t. Vic wants to see what happens.',d:'Vic is delighted. And concerned. Mostly delighted.',type:'rob',p:{},r:60,req:'pg1'});
for(const q of QUESTS.slice(-3))(QBY[q.g]=QBY[q.g]||[]).push(q);

/* =====================================================================
   SANDBOX II · relationships, skills, career ladder, staged heists,
   businesses, car radio, crash debris + ragdolls, chain reactions,
   the weekly town calendar, appliance breakdowns
   ===================================================================== */
for(const [k,v] of [['rel',{}],['sk',{}],['relDay',{}],['biz',{}],['heist',{}],['chain',{}],['brk',{}],['rankI',0],['good',0],['writeups',0],['shiftsN',0]])if(SAVE[k]===undefined)SAVE[k]=v;
const DOWN=['SUN','MON','TUE','WED','THU','FRI','SAT'];const dow=()=>((G.day%7)+7)%7;const dowName=()=>DOWN[dow()];
function sbEl(id,css){let e=document.getElementById(id);if(!e){e=document.createElement('div');e.id=id;e.style.cssText=css;document.body.appendChild(e);}return e;}
function heat(){return RESP.some(r=>r.car&&r.car.g.visible&&r.state!=='leave');}
function onFoot(){return !DRV.car&&!INSIDE&&!G.prison;}

/* ---------------- skills ---------------- */
const SKN={strength:'Strength',stamina:'Stamina',toughness:'Toughness',swimming:'Swimming',stealth:'Stealth',driving:'Driving',lockpick:'Lockpicking',cooking:'Cooking',charm:'Charm'};
const SKFX={strength:'Harder hits in a fight, and heavy things in your bag slow you down less.',stamina:'Sprint longer and catch your breath faster.',toughness:'Every hit hurts a little less.',swimming:'Swim faster.',stealth:'Better pickpocketing, and people notice you a little less.',driving:'Top speed and grip improve with each level.',lockpick:'The sweet spot gets wider with each level.',cooking:'Fewer burnt meals. More recipes.',charm:'People warm up to you faster.'};
function skLv(k){return Math.min(10,Math.floor(Math.sqrt((SAVE.sk[k]||0)/10)));}
function skProg(k){const l=skLv(k);if(l>=10)return 1;const a=l*l*10,b=(l+1)*(l+1)*10;return clamp(((SAVE.sk[k]||0)-a)/(b-a),0,1);}
function skillMul(k){return 1+.06*skLv(k);}
function skillXP(k,n){skXP(k,n);}
function skXP(k,n){if(!SAVE.sk)SAVE.sk={};const a=skLv(k);SAVE.sk[k]=(SAVE.sk[k]||0)+n;const b=skLv(k);if(b>a){persist();toast(`<em>${SKN[k]}: level ${b}</em>${SKFX[k]}`);sTone(null,660,990,.25,'triangle',.1);}}

/* ---------------- relationships ---------------- */
const TIERS=[[-999,'Enemy'],[-40,'Wary'],[-10,'Stranger'],[10,'Acquaintance'],[30,'Friend'],[60,'Close friend']];
function relOf(n){return (n&&SAVE.rel[n.id])||0;}
function tierOf(v){let t=TIERS[0][1];for(const [m,nm] of TIERS)if(v>=m)t=nm;return t;}
function relAdd(n,d,quiet){if(!n||!n.id||n.role==='animal')return;const a=relOf(n),t0=tierOf(a);const dd=d>0?d*(1+.1*skLv('charm')):d;const b=clamp(a+dd,-100,100);SAVE.rel[n.id]=b;const t1=tierOf(b);if(t1!==t0&&!quiet){toast(`<em>${esc(n.name)}</em>${t0} → ${t1}`,d<0?'bad':'');persist();}}
function relHonk(n){D1F.honk=1;if(G.t>(n.honkRelT||0)){n.honkRelT=G.t+6;relAdd(n,-.6,true);}}
function relForgive(n,mode){if(mode!=='shoo')return false;const v=relOf(n);if(v<30)return false;if(Math.random()<(v>=60?.65:.3)){n.sayCD=0;sayText(n,pick(['I’m going to let that one go.','…Okay. Fine.','I didn’t see that.','We’re still friends. Barely.']),true);relAdd(n,-1,true);return true;}return false;}
function talkNPC(r=2.2){if(INSIDE||DRV.car||G.prison)return null;let b=null,bd=r;for(const n of NPCS){if(n.active===false||n.role==='animal'||n===FRANK||!n.h||!n.h.g.visible)continue;if(['chase','hurt','slip','flee','escort','film'].includes(n.state))continue;const d=dist(n.pos,goose.pos);if(d<bd){bd=d;b=n;}}return b;}
const SMALL={_:['They tell you about their gutters.','They tell you about a dream they had. It was about a boat.','They ask if you caught the game. You did not.','They mention the weather twice.','They tell you about their cousin’s divorce. You listen.','They complain about the parking on Elm.','They tell you about a sale at the hardware store.'],
 police:['He tells you about the new radar gun. It’s very accurate.','He says it’s been a quiet week. He looks at you while he says it.'],
 priest:['He asks how you’ve been. He waits for an answer.','He mentions the potluck on Sunday. He says to bring a dish.'],
 grocer:['She tells you avocados are up forty cents.','She tells you about a man who returned a rotisserie chicken.'],
 mail:['She tells you which dogs on her route bite.','She tells you about a package that has been undeliverable since March.'],
 cook:['He tells you the fryer has a personality.','He tells you about corporate.'],
 teen:['She shows you a video on her phone. It’s of you.','She says “no because literally” and doesn’t finish the sentence.'],
 kid:['They tell you a fact about sharks. It is wrong.','They ask if you can fly. You flap. They are satisfied.'],
 hoa:['She tells you about section 4.2.','She asks if you’ve read the newsletter. You have not.'],
 watch:['He tells you he’s been keeping a log. He doesn’t say of what.','He asks where you were Tuesday night.'],
 jogger:['They tell you their split times.','They jog in place the entire time.'],
 neighbor:['They tell you about the new people at the end of the street.','They ask if you’re still over by the pond.']};
const GREET={Enemy:'“What do you want.”',Wary:'“…Hi.”',Stranger:'“Oh. Hello.”',Acquaintance:'“Hey, it’s you.”',Friend:'“Hey! How are you doing?”','Close friend':'“There he is.”'};
function chatNPC(n){if(SAVE.relDay[n.id]===G.day){showDlg(n.name,'“We talked already today. I’m good.”',[]);return;}SAVE.relDay[n.id]=G.day;relAdd(n,4);skXP('charm',3);n.sayCD=0;sayText(n,pick(['Anyway.','So that’s that.','Good talking to you.']),true);showDlg(n.name,pick(SMALL[n.role]||SMALL._).concat(' You stand there and listen. At one point you honk, and it seems appropriate.'),[]);persist();}
function giftNPC(n){const o=goose.holding;if(!o)return;const mine=o.owner===n.id;const food=!!o.food;const val=mine?10:['trophy','jewelry','goldbar','painting','cake','flamingo','gnome'].includes(o.kind)?12:food?7:4;dropHeld(true);o.gone=true;o.mesh.visible=false;relAdd(n,val);skXP('charm',2);
 showDlg(n.name,mine?`“That’s mine. You took that.” They look at it for a while. “…Thank you for bringing it back.”`:pick([`They take the ${o.name.toLowerCase()}. “Oh. Thank you.”`,`“Is this for me?” It is. They don’t know what to do with it. They keep it.`,`They hold the ${o.name.toLowerCase()} for a moment. “That’s really nice of you.”`]),[]);persist();}
function favorNPC(n){if(SAVE.relDay['f'+n.id]===G.day){showDlg(n.name,'“I already helped you today.”',[]);return;}SAVE.relDay['f'+n.id]=G.day;const close=relOf(n)>=60;persist();
 const cash=(lines)=>{const c=Math.round(rand(10,30)*(close?2:1));addCash(c,`From ${n.name}`);showDlg(n.name,pick(lines),[]);};
 switch(n.role){
  case 'police':case 'acofficer':G.menace=Math.max(0,G.menace*(close?.25:.6));return showDlg(n.name,close?'He looks at you for a long time. “I didn’t see anything. Go home.”':'“I’ll tell them I lost you by the pond.”',[]);
  case 'grocer':{const f=fwd();addObj(pick(['apple','banana','cheese','sandwich','donuts']),'Day-old groceries',goose.pos.x+f.x,.3,goose.pos.z+f.z,'none',{food:true});return showDlg(n.name,'She hands you something from the day-old bin. “It’s fine. It’s fine to eat.”',[]);}
  case 'cook':LF.hunger=Math.min(100,LF.hunger+50);return showDlg(n.name,'He slides a tray across the counter. “Employee discount.”',[]);
  case 'hardware':{const any=Object.keys(SAVE.brk).some(k=>SAVE.brk[k]);for(const k in SAVE.brk)SAVE.brk[k]=0;persist();return showDlg(n.name,any?'He comes by your place with a toolbox. Everything works now. He doesn’t charge you.':'“Anything breaks at your place, you call me.”',[]);}
  case 'priest':G.menace*=.8;buff('party',120,true);return showDlg(n.name,'Confession. He listens to all of it. “That’s… a lot.” He gives you ten Hail Marys and a butterscotch.',[]);
  case 'celebrity':G.followers+=800;return showDlg(n.name,'T-Bone posts a photo with you. Caption: “my guy.” 800 new followers.',[]);
  case 'teen':G.followers+=300;return showDlg(n.name,'She films you for thirty seconds. It does numbers. 300 new followers.',[]);
  case 'mail':SAVE.tipEmpty=G.day;return showDlg(n.name,'She tells you which houses on her route are empty today. She says she’s only telling you so you can keep an eye on them.',[]);
  case 'kid':return cash(['They give you their allowance. It’s in quarters. “For bread.”']);
  default:return cash(['“Here. Don’t tell anyone.”','“Pay me back whenever.” They never mention it again.','“Get yourself something.”']);}}
function relDlg(n){const v=relOf(n),t=tierOf(v);const opts=[['Chat',()=>chatNPC(n)]];if(goose.holding&&!['wallet','moneybag'].includes(goose.holding.kind))opts.push([`Give them the ${goose.holding.name.toLowerCase()}`,()=>giftNPC(n)]);if(v>=30)opts.push(['Ask a favor',()=>favorNPC(n)]);opts.push(['Leave',()=>{}]);
 showDlg(`${n.name} · ${t}`,GREET[t],opts);}

/* ---------------- career ladder (Burger Barn) ---------------- */
const RANKS=[['Crew Member',6,0],['Crew Trainer',7,2],['Shift Lead',8,5],['Assistant Manager',10,9],['General Manager',12,14],['District Manager',15,20],['Franchise Owner',18,28]];
function careerRate(){return RANKS[SAVE.rankI][1];}
function gusIntro(){const r=RANKS[SAVE.rankI][0];return SAVE.shiftsN?`You’re on the schedule. ${r}, $${careerRate()} a customer.${SAVE.writeups?` You have ${SAVE.writeups} write-up${SAVE.writeups>1?'s':''} on file.`:''} Clock in when you’re ready.`:'You here about the job? It’s a short shift. Serve the customers at the window. Don’t honk at them. Pays cash.';}
function careerReview(){const s=SHIFT.served,sc=SHIFT.scared;SAVE.shiftsN++;let msg='';
 if(sc>0){SAVE.writeups++;
  if(SAVE.writeups>=4&&SAVE.rankI>0){SAVE.rankI--;SAVE.writeups=0;SAVE.good=RANKS[SAVE.rankI][2];msg=` That’s your fourth write-up. Per policy you’re being moved back to ${RANKS[SAVE.rankI][0]}. Sign here.`;}
  else msg=[' I have to document the honking. Verbal warning.',' I have to document the honking. Verbal warning.',' That’s your second write-up. The next one is a final written warning.',' Final written warning. I don’t make the rules. Corporate makes the rules.'][Math.min(3,SAVE.writeups)];}
 else if(s>=4){SAVE.good++;const nx=RANKS[SAVE.rankI+1];
  if(nx&&SAVE.good>=nx[2]){SAVE.rankI++;if(SAVE.writeups>0)SAVE.writeups--;msg=` I talked to corporate. You’re being promoted to ${nx[0]}. $${nx[1]} a customer, effective immediately.`;sTone(null,523,784,.4,'triangle',.12);setTimeout(()=>post('Burger Barn Westhaven',`Please join us in congratulating our newest ${nx[0]}.`),1500);
   if(nx[0]==='Franchise Owner'){SAVE.biz.burger={day:G.day,pay:0};msg+=' They’re giving you the franchise. I work for you now. I’d like to talk about my schedule.';}}
  else msg=` Good shift.${nx?` ${nx[2]-SAVE.good} more like that and we can talk about ${nx[0]}.`:''}`;}
 if(SAVE.rankI>=3){LF.hunger=Math.min(100,LF.hunger+30);msg+=' Shift meal’s on the house.';}
 persist();return msg;}

/* ---------------- businesses ---------------- */
const BIZ=[{id:'wash',name:'Spotless Car Wash',price:600,inc:[35,60],x:100,z:-106,staff:'Kenny'},{id:'gas',name:'Gas-N-Go',price:1500,inc:[80,140],x:110,z:-92,staff:'Dottie'},{id:'threads',name:'Feathers & Threads',price:2200,inc:[110,180],x:84,z:-30,staff:'Paulette'},{id:'burger',name:'Burger Barn',price:2800,inc:[150,240],x:86,z:-9,staff:'Gus'},{id:'pawn',name:'Pawn & Loan',price:3800,inc:[180,300],x:60,z:-30,staff:'Vic'}];
function realtorDlg(){const opts=BIZ.filter(b=>!SAVE.biz[b.id]).map(b=>[`${b.name} — $${b.price.toLocaleString()} · est. $${b.inc[0]}–${b.inc[1]}/day`,()=>setTimeout(()=>contractDlg(b),60)]);
 showDlg('Sharon Pratt · Pratt Realty',opts.length?'“Commercial listings in Westhaven. Cash offers only. I’ve been told that won’t be a problem.”':'“You own everything I have listed. I’ll call you if anything comes up.”',opts);}
function buyBiz(b){const close=Math.round(b.price*.03),tot=b.price+close;if(SAVE.cash<tot){toast(`<em>Pratt Realty</em>“It has to be cash. You’re $${(tot-SAVE.cash).toLocaleString()} short.”`,'bad');return false;}SAVE.cash-=tot;SAVE.biz[b.id]={day:G.day,pay:0};persist();sTone(null,523,784,.4,'triangle',.12);
 showDlg('Pratt Realty',`Sharon watches you sign. She looks at the signature for a moment, then staples it. “Congratulations. You own ${b.name}. ${b.staff} stays on. Statements come in the mail every morning.”`,[]);setTimeout(()=>post('Westhaven Business Journal',`${b.name} has changed ownership. The new owner could not be reached for comment.`),1200);return true;}
function contractDlg(b){const close=Math.round(b.price*.03);showDlg('Purchase and sale agreement',`PROPERTY: ${b.name}, Westhaven. BUYER: GOOSE (first name not on file). PURCHASE PRICE: $${b.price.toLocaleString()}. CLOSING COSTS: $${close}. Existing staff to be retained. Possession at closing.`,[[`Sign ($${(b.price+close).toLocaleString()})`,()=>buyBiz(b)],['Not today',()=>{}]]);}
function ownRob(id,clerk){if(!SAVE.biz[id])return false;showDlg(clerk.name,'“You own this store.” You take the money out of the register anyway. It was already your money. Nothing happens.',[]);return true;}

/* ---------------- phone contacts ---------------- */
function sbContacts(){return [['Sharon Pratt (Realtor)',()=>setTimeout(realtorDlg,60)],['Westhaven Appliance Repair',()=>{const b=Object.keys(SAVE.brk).filter(k=>SAVE.brk[k]);if(!b.length)return showDlg('Westhaven Appliance Repair','“Westhaven Appliance, this is Carol.” Nothing is broken. You hang up.',[]);const cost=40*b.length;showDlg('Westhaven Appliance Repair',`“Westhaven Appliance, this is Carol.” A technician can come out today. ${b.length} appliance${b.length>1?'s':''}: $${cost}.`,[[`Book it ($${cost})`,()=>{if(!spendCash(cost,'Westhaven Appliance'))return;for(const k of b)SAVE.brk[k]=0;persist();toast('<em>Repaired.</em>The technician didn’t ask any questions.');}],['Never mind',()=>{}]]);}]];}

/* ---------------- appliances break ---------------- */
const APPN={washer:'Washer & dryer',tv:'TV',stove:'Range & oven'};
const APPERR={washer:'The display says E21. The drum won’t turn.',tv:'No signal. The power light blinks three times, then stops.',stove:'The burner clicks. It doesn’t light.',speaker:'The light ring is orange. It isn’t responding.'};
function brokeDlg(id){if(!SAVE.brk[id])return false;const nm=APPN[id];
 showDlg(nm,APPERR[id],[['Call Westhaven Appliance Repair ($45)',()=>{if(!spendCash(45,'Westhaven Appliance Repair'))return;SAVE.brk[id]=0;persist();toast('<em>Repaired.</em>The technician didn’t ask any questions.');}],['Hit it',()=>{goose.peckT=.3;sNoise(goose.pos,{len:.15,type:'lowpass',f:500,vol:.5});if(Math.random()<.35){SAVE.brk[id]=0;persist();toast('<em>It works now.</em>');}else toast(`<em>${nm}</em>Still broken.`,'bad');}],['Leave it',()=>{}]]);return true;}

/* ---------------- cooking ---------------- */
const STOVE={get x(){return FPX('stove',-4.6,3.8);},get z(){return FPZ('stove',-4.6,3.8);}};
const RECIPES=[['Toast',1,0,25,null,'Golden brown.'],['Croutons',2,1,35,null,'Crunchy. Well seasoned.'],['French toast',3,2,55,'party','Custardy in the middle.'],['Panzanella',4,4,70,'ready','A bread salad. Very fresh.'],['Bread pudding',5,6,95,'rested','Rich. Warm. You need to sit down.']];
const COOK={t:0,r:null};
function cookDlg(){if(brokeDlg('stove'))return;if(COOK.t>0)return showDlg('Range & oven',`${COOK.r[0]} is cooking. ${Math.ceil(COOK.t)} seconds.`,[]);const lv=skLv('cooking');
 const opts=RECIPES.map(r=>[lv>=r[2]?`${r[0]} · ${r[1]} bread`:`${r[0]} · requires Cooking ${r[2]}`,()=>{if(lv<r[2])return toast(`<em>${r[0]}</em>Requires Cooking ${r[2]}.`,'bad');if(SAVE.bread<r[1])return toast('<em>Not enough bread.</em>','bad');SAVE.bread-=r[1];persist();COOK.t=5;COOK.r=r;toast(`<em>${r[0]}</em>Cooking. 5 seconds.`);}]);opts.push(['Never mind',()=>{}]);
 showDlg('Range & oven',`Cooking ${lv}. ${['You can make toast. Probably.','You’re getting the hang of it.','You know your way around a pan.','You’re good at this.','You’re very good at this.'][Math.min(4,Math.floor(lv/2))]}`,opts);}
function cookUpdate(dt){if(COOK.t<=0)return;COOK.t-=dt;if(Math.random()<dt*3)puff(V(STOVE.x,1.1,STOVE.z),1,0xdddddd);if(COOK.t>0)return;const r=COOK.r,lv=skLv('cooking');const burn=Math.max(.04,.5-.05*lv+r[2]*.03);
 if(Math.random()<burn){LF.hunger=Math.min(100,LF.hunger+5);for(let i=0;i<10;i++)puff(V(STOVE.x+rand(-.5,.5),1.2+rand(0,1),STOVE.z+rand(-.5,.5)),1,0x555555);for(let i=0;i<6;i++)sTone(V(STOVE.x,1,STOVE.z),3100,3100,.18,'square',.12,i*.45);toast(`<em>Burnt.</em>The ${r[0].toLowerCase()} is black. The smoke detector is going off.`,'bad');skXP('cooking',2);}
 else{LF.hunger=Math.min(100,LF.hunger+r[3]);if(r[4])buff(r[4],r[4]==='rested'?240:180,true);toast(`<em>${r[0]}.</em>${r[5]}`);skXP('cooking',5+r[2]*2);}persist();}

/* ---------------- lockpicking ---------------- */
const LOCK={on:false};
function lockUI(){const e=sbEl('sblock','position:fixed;left:50%;bottom:110px;transform:translateX(-50%);width:340px;padding:12px 14px;border-radius:12px;background:rgba(18,20,26,.88);color:#eee;font:600 13px Inter,Arial;z-index:60;display:none;text-align:center');
 if(!LOCK.on){e.style.display='none';return;}e.style.display='block';const pins=Array.from({length:LOCK.need},(_,i)=>`<span style="display:inline-block;width:12px;height:12px;border-radius:3px;margin:0 2px;background:${i<LOCK.pins?'#7ed97e':'#444'}"></span>`).join('');
 e.innerHTML=`<div style="margin-bottom:6px">${esc(LOCK.title)} · Lockpicking ${skLv('lockpick')}</div><div style="position:relative;height:18px;background:#2a2d36;border-radius:6px;overflow:hidden"><div style="position:absolute;top:0;bottom:0;left:${(LOCK.c-LOCK.w/2)*100}%;width:${LOCK.w*100}%;background:#f2c230"></div><div style="position:absolute;top:-2px;bottom:-2px;left:${LOCK.x*100}%;width:3px;background:#fff"></div></div><div style="margin-top:7px">${pins}</div><div style="margin-top:6px;font-weight:400;color:#aaa">Space: set the pin · Esc: stop</div>`;}
function lockStart(need,title,onOk,onFail){const lv=skLv('lockpick');Object.assign(LOCK,{on:true,need,pins:0,x:0,dir:1,spd:.75+need*.06,w:.07+lv*.022,c:rand(.25,.75),fails:0,title,onOk,onFail});goose.speed=0;lockUI();}
function lockPress(){if(!LOCK.on)return false;const hit=Math.abs(LOCK.x-LOCK.c)<LOCK.w/2;
 if(hit){LOCK.pins++;sTone(null,1800,1700,.05,'square',.07);skXP('lockpick',1);if(LOCK.pins>=LOCK.need){LOCK.on=false;lockUI();skXP('lockpick',3+LOCK.need);G.cut=0;LOCK.onOk&&LOCK.onOk();return true;}LOCK.c=rand(.15,.85);}
 else{LOCK.fails++;sTone(null,300,200,.08,'square',.08);LOCK.pins=Math.max(0,LOCK.pins-1);if(LOCK.fails>=4){LOCK.on=false;lockUI();G.cut=0;toast('<em>The pin bent.</em>You’ll have to start over.','bad');skXP('lockpick',1);LOCK.onFail&&LOCK.onFail();return true;}}
 lockUI();return true;}
function lockUpdate(dt){if(!LOCK.on)return;G.cut=Math.max(G.cut,.05);goose.speed=0;LOCK.x+=LOCK.dir*LOCK.spd*dt;if(LOCK.x>1){LOCK.x=1;LOCK.dir=-1;}if(LOCK.x<0){LOCK.x=0;LOCK.dir=1;}lockUI();}
function sbVaultOpts(){if(VAULT.open||VAULT.crack>0)return [];const lv=skLv('lockpick');return [[`Work the dial yourself (Lockpicking ${lv})`,()=>setTimeout(()=>lockStart(lv>=5?5:8,'Vault dial',vaultSelf),60)]];}
function vaultSelf(){VAULT.open=true;VAULT.day=G.day;VAULT.col.h=-1;sNoise(V(VAULT.x,1,VAULT.z),{len:1,type:'lowpass',f:300,vol:.6});chaos(25,'Cracked the bank vault',goose.pos);toast('<em>The vault is open.</em>You can carry one bag at a time.');}

/* ---------------- heists ---------------- */
const HEIST={bank:{name:'The Savings & Loan',steps:['','Case the bank. Stand at the front-door camera, the teller line and the vault door for two seconds each.','Get your gear: a robber mask (Feathers & Threads) and a phone (Vic). Optional: cut the alarm power at the junction box behind the bank.','Stage a getaway car. Park any car in the marked spot outside the bank and get out.','Do the job. Open the vault and bring the money out of the bank.','Get to the drop at the north end of Pine Road in a car, with no police on you.','Done.']},
 truck:{name:'The armored truck',steps:['','Learn the route. Stay within 30 meters of the armored truck for 25 seconds.','Get something heavy: drive a pickup, van, SUV or bus.','Stop the truck. Ram it until it’s disabled.','Get the back doors open. Rocco can do it (call him with P), or pick the lock.','Get to the drop at the north end of Pine Road in a car, with no police on you.','Done.']}};
const HZ={get:{x:88,z:-71,r:4.5},drop:{x:-46,z:104,r:8},jbox:{x:80,z:-89.6}};
const HS={car:null,lastCar:null,dwell:[0,0,0],track:0};
function hst(k){return SAVE.heist[k]||0;}
function hset(k,v){SAVE.heist[k]=v;persist();if(v>=1&&v<6)toast(`<em>${HEIST[k].name}</em>${HEIST[k].steps[v]}`);}
function geraldMenu(){const b=hst('bank'),t=hst('truck');const opts=[];
 if(b===0)opts.push(['Ask about the Savings & Loan',()=>setTimeout(()=>showDlg('Gerald','“There’s a job. The Savings & Loan. Not a smash-and-grab. We plan it. You case the place, you get your gear, you stage a car out front, you do the job, you bring it to the drop. I take twenty percent.”',[['I’m in',()=>hset('bank',1)],['Not yet',()=>{}]]),60)]);
 else if(b<6)opts.push([`The Savings & Loan (step ${b} of 5)`,()=>setTimeout(()=>showDlg('Gerald',HEIST.bank.steps[b],[]),60)]);
 if(b>=6&&t===0)opts.push(['Ask about the armored truck',()=>setTimeout(()=>showDlg('Gerald','“Westhaven Armored makes the same loop every day. Two guards. They don’t get out of the truck, by policy. You learn the route, you get something heavy, you stop it, you get the back open. Same split.”',[['I’m in',()=>{hset('truck',1);armorSpawn();}],['Not yet',()=>{}]]),60)]);
 else if(t>0&&t<6)opts.push([`The armored truck (step ${t} of 5)`,()=>setTimeout(()=>showDlg('Gerald',HEIST.truck.steps[t],[]),60)]);
 opts.push(['Other work',()=>setTimeout(()=>giverTalk(GERALD),60)]);
 showDlg('Gerald','Gerald looks up from a crossword.',opts);}
function casePts(){return [[BANK.spawn.x,BANK.spawn.z-1,'Front-door camera'],[TELLER.pos.x,TELLER.pos.z+1.5,'Teller line'],[VAULT.x,VAULT.z+1.5,'Vault door']];}
const HMARK=(()=>{const mk=c=>{const m=new THREE.Mesh(new THREE.OctahedronGeometry(.25),new THREE.MeshBasicMaterial({color:c}));m.visible=false;scene.add(m);return m;};return {c:[mk(0xf2c230),mk(0xf2c230),mk(0xf2c230)],ring:(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(HZ.get.r-.35,HZ.get.r,40),new THREE.MeshBasicMaterial({color:0xf2c230,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(HZ.get.x,.06,HZ.get.z);m.visible=false;scene.add(m);return m;})(),drop:(()=>{const m=new THREE.Mesh(new THREE.RingGeometry(HZ.drop.r-.4,HZ.drop.r,48),new THREE.MeshBasicMaterial({color:0x2ecc71,transparent:true,opacity:.7,side:THREE.DoubleSide,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(HZ.drop.x,.06,HZ.drop.z);m.visible=false;scene.add(m);return m;})()};})();
const JBOX=(()=>{const g=new THREE.Group();g.position.set(HZ.jbox.x,0,HZ.jbox.z);scene.add(g);box(.6,.8,.25,M(0x7a7f86,{metalness:.5,roughness:.5}),0,1.2,0,g);box(.08,1.2,.08,M(0x555555),.2,.6,.05,g);const l=box(.08,.08,.02,new THREE.MeshStandardMaterial({color:0x2ecc71,emissive:0x2ecc71,emissiveIntensity:1}),-.18,1.45,-.14,g,false);g.visible=false;return {g,l,hits:0};})();
function jboxPeck(){if(!JBOX.g.visible||dist(goose.pos,HZ.jbox)>1.4)return false;goose.peckT=.3;JBOX.hits++;sNoise(V(HZ.jbox.x,1.2,HZ.jbox.z),{len:.1,type:'highpass',f:1800,vol:.35});
 if(JBOX.hits>=3&&SAVE.heist.cut!==G.day){SAVE.heist.cut=G.day;persist();JBOX.l.material.emissive.set(0x111111);for(let i=0;i<6;i++)puff(V(HZ.jbox.x,1.3,HZ.jbox.z),1,0xffe08a);toast('<em>Alarm power cut.</em>The bank’s cameras are down until morning.');}else if(SAVE.heist.cut!==G.day)toast(`<em>Junction box</em>The cover is coming loose (${JBOX.hits}/3).`);return true;}
/* armored truck */
let ARMOR=null;
function armorSpawn(){if(ARMOR)return;const c=makeCar('van',0x4d5a4a);const t=signTex('WESTHAVEN ARMORED  ·  CASH IN TRANSIT','#2b3328','#e8e2c8',1024,120,'900 54px Arial');for(const s of [-1,1]){const p=mesh(new THREE.PlaneGeometry(4.2,.5),new THREE.MeshStandardMaterial({map:t}),s*(c.W/2+.015),1.45,-.2,c.g,false);p.rotation.y=s*Math.PI/2;}
 box(c.W*.9,.12,.12,M(0x222222),0,2.5,c.L/2-.4,c.g);scene.add(c.g);c.g.traverse(o=>{if(o.isMesh)o.castShadow=true;});
 const lane=LANES[0];Object.assign(c,{lane,s:lane.L*.55,v:6,vmax:7,hornCD:0,blocked:false,pos:V(),dir:{x:0,z:1},name:'Armored car guard',h:2.2,sayCD:0,bubbleT:0,voice:95,armor:true,dmg:0,lines:{flat:['That’s going in the report.'],block:['Please move away from the vehicle.','Sir. Move away from the truck.']}});cars.push(c);ARMOR=c;if(hst('truck')===4)SAVE.heist.truck=3;}
function armorRear(){return V(ARMOR.pos.x-ARMOR.dir.x*(ARMOR.L/2+.6),0,ARMOR.pos.z-ARMOR.dir.z*(ARMOR.L/2+.6));}
function armorOpen(){if(!ARMOR||ARMOR.opened)return;ARMOR.opened=true;const r=armorRear();for(let i=0;i<3;i++)addObj('moneybag','Bag of money',r.x+rand(-1,1),0,r.z+rand(-1,1),'none',{cash:Math.round(rand(180,320))});sNoise(r,{len:.6,type:'lowpass',f:400,vol:.6});SAVE.heist.c0truck=SAVE.cash;hset('truck',5);chaos(20,'Opened an armored truck',r);}
function heistUpdate(dt){
 const b=hst('bank'),t=hst('truck');
 if(DRV.car){HS.lastCar=DRV.car;}
 if(G.prison){if(b===4||b===5)SAVE.heist.bank=3;if(t===5)SAVE.heist.truck=4;}
 // stage 1: case
 for(let i=0;i<3;i++)HMARK.c[i].visible=false;
 if(b===1){SAVE.heist.cased=SAVE.heist.cased||[0,0,0];const P=casePts();if(INSIDE===BANK){for(let i=0;i<3;i++){const m=HMARK.c[i];if(SAVE.heist.cased[i])continue;m.visible=true;m.position.set(P[i][0],1.6+Math.sin(G.t*3)*.1,P[i][1]);m.rotation.y+=dt*2;if(Math.hypot(goose.pos.x-P[i][0],goose.pos.z-P[i][1])<1.3){HS.dwell[i]+=dt;if(HS.dwell[i]>=2){SAVE.heist.cased[i]=1;persist();toast(`<em>Noted.</em>${P[i][2]}.`);}}}}
  if(SAVE.heist.cased.every(x=>x))hset('bank',2);}
 JBOX.g.visible=b>=2&&b<=4;
 if(b===2&&SAVE.found.includes('robbermask')&&SAVE.phone)hset('bank',3);
 HMARK.ring.visible=b===3;
 if(b===3&&!DRV.car&&HS.lastCar&&Math.hypot(HS.lastCar.pos.x-HZ.get.x,HS.lastCar.pos.z-HZ.get.z)<HZ.get.r&&dist(goose.pos,HZ.get)<HZ.get.r+2){HS.car=HS.lastCar;SAVE.heist.c0bank=SAVE.cash;hset('bank',4);}
 if(b===4){if(SAVE.heist.c0bank===undefined)SAVE.heist.c0bank=SAVE.cash;if(!INSIDE&&SAVE.cash>SAVE.heist.c0bank+60&&!goose.holding)hset('bank',5);}
 HMARK.drop.visible=b===5||t===5;
 for(const k of ['bank','truck']){if(hst(k)!==5||!DRV.car)continue;if(Math.hypot(DRV.car.pos.x-HZ.drop.x,DRV.car.pos.z-HZ.drop.z)>HZ.drop.r)continue;if(heat()){if(G.t>(HS.heatMsg||0)){HS.heatMsg=G.t+6;toast('<em>Gerald</em>“Not with cops on you. Lose them first.”','bad');}continue;}heistPay(k);}
 // truck
 if(t>=1&&t<6)armorSpawn();
 if(ARMOR){ARMOR.g.visible=t>=1&&t<6;if(t===1&&dist(goose.pos,ARMOR.pos)<30){HS.track+=dt;if(HS.track>=25)hset('truck',2);}
  if(t===2&&DRV.car&&['pickup','van','suv','bus'].includes(DRV.car.type))hset('truck',3);
  if(t===3&&(ARMOR.dmg||0)>=45&&!ARMOR.dis){ARMOR.dis=true;ARMOR.stopT=1e9;ARMOR.v=0;for(let i=0;i<10;i++)puff(V(ARMOR.pos.x,1.5,ARMOR.pos.z),1,0x444444);ARMOR.sayCD=0;sayText(ARMOR,'Unit 4, we’ve been hit. Remaining in the vehicle per protocol.',true);chaos(35,'Rammed an armored truck',ARMOR.pos);hset('truck',4);}
  if(ARMOR.dis){ARMOR.stopT=1e9;if(Math.random()<dt*2)puff(V(ARMOR.pos.x+ARMOR.dir.x*ARMOR.L*.4,1.2,ARMOR.pos.z+ARMOR.dir.z*ARMOR.L*.4),1,0x555555);}
  if(t===4&&ROCCO.follow&&dist(ROCCO.pos,armorRear())<4){ROCCO.sayCD=0;sayText(ROCCO,'*opens it*',true);armorOpen();}}}
function heistPay(k){const c0=SAVE.heist['c0'+k]!==undefined?SAVE.heist['c0'+k]:SAVE.cash;const haul=Math.max(0,SAVE.cash-c0);const cut=Math.round(haul*.2);const camOff=k==='bank'&&SAVE.heist.cut!==undefined&&SAVE.heist.cut>=G.day-1;const bonus=Math.round(haul*(k==='bank'?.5:.4))+(camOff?150:0)+(k==='bank'&&DRV.car===HS.car?100:0);
 SAVE.cash=Math.max(0,SAVE.cash-cut);SAVE.heist[k]=6;persist();if(camOff)G.menace*=.5;addCash(bonus,'Envelope from Gerald',true);sTone(null,523,784,.5,'triangle',.12);
 showDlg('The drop',`Gerald is leaning on a pickup. He counts it twice. “Twenty percent. That’s the deal.” He takes $${cut}. Then he hands you an envelope. “For doing it right.” Inside: $${bonus}.${camOff?' “And the cameras were off. Nice.”':''}`,[]);
 setTimeout(()=>post('Westhaven Police Department',k==='bank'?'We are investigating a robbery at Westhaven Savings & Loan. The suspect left in a vehicle. If you have information, please call.':'An armored transport vehicle was robbed this afternoon. Both guards remained in the vehicle, per company policy. They are unharmed.'),1500);}

/* ---------------- car radio ---------------- */
const RADIO={st:1,gain:null,next:0,cap:'',capT:0,beat:0,talkI:0,on:false};
const STATIONS=[{n:'Off'},{n:'KWST 98.7 · Smooth',k:'smooth'},{n:'WHVN 1340 AM · Talk',k:'talk'},{n:'WPUB 89.1 · News',k:'news'},{n:'K-ROAD 104.1 · Country',k:'country'},{n:'WCLS 94.3 · Classical',k:'classical'},{n:'KRCK 101.5 · Classic Rock',k:'rock'},{n:'WBRD 97.3 · The Flock (Hip-Hop)',k:'hiphop'},{n:'KJAZ 88.5 · Jazz',k:'jazz'},{n:'WAVE 106.9 · Electronic',k:'electro'},{n:'KYAH 92.7 · Reggae',k:'reggae'},{n:'LOFI 77.7 · Beats to Peck To',k:'lofi'},{n:'WHNK 66.6 · Honkcore (Metal)',k:'metal'}];
const TALK=[['RON','You’re listening to Ron in the Afternoon. Lines are open.'],['CALLER','Hi Ron, long time listener. The light on Elm is still broken.'],['RON','It is. I drove through it today.'],['CALLER','Okay. That’s all I had.'],['RON','Next caller, go ahead.'],['CALLER','Yeah, I saw a goose driving a car on Pond Road.'],['RON','Okay.'],['CALLER','Was it legal?'],['RON','I don’t know. Next caller.'],['CALLER','Hi Ron. My neighbor’s sprinkler runs at two in the morning.'],['RON','That’s a lot of water.'],['CALLER','It is a lot of water.'],['RON','We’ll be right back after this from Pemberton Law.'],['AD','Arrested? Accused? Call Lionel Pemberton, Esquire. 1-800-555-0199. Results not typical.'],['RON','And we’re back. Talking about the new parking meters.'],['CALLER','I think they’re fine.'],['RON','Okay. Thanks.']];
function radioCtx(){if(!AC)return null;if(!RADIO.gain){RADIO.gain=AC.createGain();RADIO.gain.gain.value=0;const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=5200;RADIO.gain.connect(lp);lp.connect(master);}return RADIO.gain;}
function rNote(t,f,len,type,vol){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(g);g.connect(RADIO.gain);o.start(t);o.stop(t+len+.05);}
function rBabble(t,n,pitch){for(let i=0;i<n;i++){const o=AC.createOscillator(),f=AC.createBiquadFilter(),g=AC.createGain();o.type='sawtooth';o.frequency.value=pitch*(1+rand(-.12,.12));f.type='bandpass';f.frequency.value=rand(600,1400);f.Q.value=2;const s=t+i*.13+rand(0,.04),l=rand(.06,.11);g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(.09,s+.02);g.gain.linearRampToValueAtTime(0,s+l);o.connect(f);f.connect(g);g.connect(RADIO.gain);o.start(s);o.stop(s+l+.02);}}
const mtof=m=>440*Math.pow(2,(m-69)/12);
const SMOOTH=[[50,53,57,60,64],[43,53,57,59,64],[48,52,55,59,62],[45,49,55,57,61]];const COUNTRY=[[43,55,59,62],[48,55,60,64],[50,54,57,62],[43,55,59,62]];
function radioSchedule(){const st=STATIONS[RADIO.st];const t0=Math.max(AC.currentTime+.05,RADIO.next);
 if(MUSIC[st.k]){if(RADIO.beat%28===27&&DJ[st.k]){const L=pick(DJ[st.k]);const d=radioSpeak(t0,'DJ'+st.k,L);RADIO.cap='DJ: '+L;RADIO.beat++;RADIO.next=t0+d+.4;return;}RADIO.next=t0+MUSIC[st.k](t0,RADIO.beat++);}
 else if(st.k==='smooth'){RADIO.next=t0+musSmooth(t0,RADIO.beat++);}
 else if(st.k==='country'){RADIO.next=t0+musCountry(t0,RADIO.beat++);}
 else if(st.k==='classical'){RADIO.next=t0+musClassical(t0,RADIO.beat++);}
 else if(st.k==='talk'){const L=TALK[RADIO.talkI%TALK.length];RADIO.talkI++;const d=radioSpeak(t0,L[0],L[1]);RADIO.cap=`${L[0]==='AD'?'AD':L[0]}: ${L[1]}`;RADIO.next=t0+d+.55;}
 else if(st.k==='news'){const P=POSTS.slice(-6);const items=[['WPUB','This is WPUB News. I’m Carol Ng.'],...P.map(p=>['WPUB',`${p.author} reports: ${p.text}`]),['WPUB','Weather: '+(typeof wxReport==='function'?wxReport():'clear tonight.')+' Traffic: delays on the ring road.']];const i=RADIO.talkI%items.length;RADIO.talkI++;let t=t0;if(i===0)t+=newsChime(t0);const L=items[i];const d=radioSpeak(t,L[0],L[1]);RADIO.cap=L[1];RADIO.next=t+d+.8;}}
function radioUpdate(dt){const on=!!DRV.car&&!G.prison&&RADIO.st>0&&!G.paused;const e=sbEl('sbradio','position:fixed;right:18px;bottom:226px;max-width:360px;padding:8px 12px;border-radius:10px;background:rgba(18,20,26,.8);color:#eee;font:600 12px Inter,Arial;z-index:40;display:none');
 if(!DRV.car||G.prison){e.style.display='none';}else{e.style.display='block';const st=STATIONS[RADIO.st];e.innerHTML=`📻 ${esc(st.n)} <span style="color:#999;font-weight:400">· N to change</span>`+(on&&(st.k==='talk'||st.k==='news')&&RADIO.cap?`<div style="font-weight:400;margin-top:4px;color:#ddd">${esc(RADIO.cap)}</div>`:'');}
 const g=radioCtx();if(!g)return;g.gain.setTargetAtTime(on?.55:0,AC.currentTime,.15);if(!on){RADIO.next=0;return;}if(RADIO.next<AC.currentTime+.5)radioSchedule();}
function radioNext(){if(!DRV.car)return false;RADIO.st=(RADIO.st+1)%STATIONS.length;RADIO.next=0;RADIO.cap='';RADIO.talkI=Math.floor(rand(0,6));toast(`<em>Radio</em>${STATIONS[RADIO.st].n}`);return true;}

/* ---------------- crash debris + ragdolls ---------------- */
const DEB=[];const DGEO=[new THREE.BoxGeometry(.3,.05,.2),new THREE.BoxGeometry(.16,.04,.1),new THREE.BoxGeometry(.5,.07,.12),new THREE.BoxGeometry(.12,.03,.08)];const GLASSM=new THREE.MeshStandardMaterial({color:0xbfe3f0,transparent:true,opacity:.65,roughness:.05,metalness:.3});
function debAdd(m,pos,vel,av,life=240){m.position.copy(pos);scene.add(m);DEB.push({m,v:vel.clone(),av:av.clone(),rest:false,t:life});while(DEB.length>110){const o=DEB.shift();scene.remove(o.m);}}
function carPaint(c){if(c.paintM)return c.paintM;let mat=null;c.g.traverse(o=>{if(!mat&&o.isMesh&&o.material&&o.material.metalness>.5&&o.material.metalness<.6)mat=o.material;});return c.paintM=mat||M(0x888888);}
function detachPart(c,dx,dz,sp){const wm=new Set();for(const w of c.wheels||[])wm.add(w.m);const cand=[];for(const o of c.g.children){if(!o.isMesh||wm.has(o)||!o.visible)continue;if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();const r=o.geometry.boundingSphere.radius;const front=(o.position.z*Math.sign((dx*Math.sin(c.hd||0)+dz*Math.cos(c.hd||0))||1));if(r<.62)cand.push([o,front]);}
 if(!cand.length)return;cand.sort((a,b)=>b[1]-a[1]);const o=cand[Math.floor(Math.random()*Math.min(4,cand.length))][0];c.g.updateMatrixWorld(true);const wp=new THREE.Vector3(),wq=new THREE.Quaternion();o.getWorldPosition(wp);o.getWorldQuaternion(wq);c.g.remove(o);o.quaternion.copy(wq);o.castShadow=true;debAdd(o,wp,V(-dx*rand(.5,2.5)+rand(-2.5,2.5),rand(3,6)+sp*.1,-dz*rand(.5,2.5)+rand(-2.5,2.5)),V(rand(-9,9),rand(-9,9),rand(-9,9)),420);}
function wheelOff(c,dx,dz,sp){const i=c.flat.findIndex(f=>!f);if(i<0)return;const w=c.wheels[i];c.g.updateMatrixWorld(true);const nm=w.m.clone();const wp=new THREE.Vector3(),wq=new THREE.Quaternion();w.m.getWorldPosition(wp);w.m.getWorldQuaternion(wq);nm.quaternion.copy(wq);w.m.visible=false;for(const o of c.g.children)if(o!==w.m&&o.position.distanceTo(w.m.position)<.02)o.visible=false;
 debAdd(nm,wp,V(rand(-3,3)-dx*2,rand(3,5),rand(-3,3)-dz*2),V(rand(-12,12),rand(-4,4),rand(-12,12)),480);c.flat[i]=1;c.flatN=(c.flatN||0)+1;c.flatT=G.t;c.wheelOff=true;tiltCar(c);}
function crashFx(c,sp,dx,dz){if(!c||!c.g||sp<5||G.t<(c.fxCD||0)||(c.parts&&!c.two))return;c.fxCD=G.t+.3;const pm=carPaint(c);const fp=V(c.pos.x+dx*c.L*.45,.7,c.pos.z+dz*c.L*.45);const n=Math.min(9,Math.round(sp/2.5));
 for(let i=0;i<n;i++){const glass=Math.random()<.45;const m=new THREE.Mesh(DGEO[i%4],glass?GLASSM:pm);m.castShadow=!glass;debAdd(m,fp,V(-dx*rand(.5,2.5)+rand(-2.5,2.5),rand(2,5)+sp*.1,-dz*rand(.5,2.5)+rand(-2.5,2.5)),V(rand(-10,10),rand(-10,10),rand(-10,10)));}
 if(!c.two){const np=sp>15?2:sp>8?1:0;for(let k=0;k<np;k++)detachPart(c,dx,dz,sp);if((c.dmg||0)>140&&!c.wheelOff&&Math.random()<.6)wheelOff(c,dx,dz,sp);}}
function debUpdate(dt){if(!DEB.length)return;const dc=DRV.car&&DRV.car.v>3?DRV.car:null;
 for(let i=DEB.length-1;i>=0;i--){const d=DEB[i],m=d.m;
  if(d.rest){d.t-=dt;if(dc&&Math.abs(m.position.x-dc.pos.x)<1.4&&Math.abs(m.position.z-dc.pos.z)<1.4){d.rest=false;d.v.set(dc.dir.x*dc.v*.6+rand(-1,1),1.5+dc.v*.12,dc.dir.z*dc.v*.6+rand(-1,1));d.av.set(rand(-8,8),rand(-8,8),rand(-8,8));if(Math.random()<.3)sTone(m.position,900,600,.05,'square',.05);}if(d.t<0){scene.remove(m);DEB.splice(i,1);}continue;}
  d.v.y-=20*dt;m.position.addScaledVector(d.v,dt);m.rotation.x+=d.av.x*dt;m.rotation.y+=d.av.y*dt;m.rotation.z+=d.av.z*dt;
  if(m.position.y<.04){m.position.y=.04;if(Math.abs(d.v.y)>2.2){d.v.y*=-.3;d.v.x*=.55;d.v.z*=.55;d.av.multiplyScalar(.5);}else{d.v.set(0,0,0);d.rest=true;const q=Math.PI/2;m.rotation.x=Math.round(m.rotation.x/q)*q;m.rotation.z=Math.round(m.rotation.z/q)*q;}}}}
function flopStart(n,dx,dz,sp){n.flop={y:0,vy:Math.min(8.5,1.5+sp*.32),rx:0,rz:0,wx:rand(5,10)*(Math.random()<.5?-1:1),wz:rand(-5,5),air:true,t:0,set:0};}
function flopUpdate(dt){for(const n of HURT){const r=n.flop;if(!r)continue;r.t+=dt;const h=n.h;
 if(r.air){r.vy-=20*dt;r.y+=r.vy*dt;r.rx+=r.wx*dt;r.rz+=r.wz*dt;if(r.y<=0&&r.vy<0){r.y=0;if(r.vy<-4){r.vy*=-.32;r.wx*=.5;r.wz*=.5;sNoise(n.pos,{len:.12,type:'lowpass',f:300,vol:.3});}else{r.air=false;r.rx=Math.atan2(Math.sin(r.rx),Math.cos(r.rx));r.rz=Math.atan2(Math.sin(r.rz),Math.cos(r.rz));}}
  h.g.position.y=n.pos.y+Math.max(0,r.y);h.root.rotation.x=r.rx;h.root.rotation.z=r.rz;for(const a of h.arms){a.sh.rotation.set(Math.sin(r.t*17+a.sh.id)*2.2,0,Math.cos(r.t*13+a.sh.id)*1.3);}for(const l of h.legs)l.hip.rotation.x=Math.sin(r.t*15+l.hip.id)*1.1;}
 else{r.set=Math.min(1,r.set+dt*4);h.root.rotation.x=lerp(r.rx,-1.45,r.set);h.root.rotation.z=lerp(r.rz,0,r.set);if(r.set>=1)n.flop=null;}}}

/* ---------------- chain reactions (to-do list) ---------------- */
const CHAINS={ladder:{name:'Paint job',steps:['Knock the ladder out from under the painter.','Get the paint onto the sidewalk.','Make someone slip and drop their groceries.','Let the pigeons have the groceries.']},
 sprinkler:{name:'Sprinkler',steps:['Turn on Lou’s sprinkler.','Get someone to chase you.','Lead them through the sprinkler.','Lead a police officer through it.']},
 bins:{name:'Bin day',steps:['Wait for bin day (Tuesday).','Knock over all eight bins in one go.','Get reported to the HOA.']}};
function chSt(k){return SAVE.chain[k]||0;}
function chAdv(k,v){if(chSt(k)>=v)return;SAVE.chain[k]=v;persist();const C=CHAINS[k];sTone(null,880,1320,.18,'triangle',.08);if(v>=C.steps.length||(k==='sprinkler'&&v===3&&!SAVE.chain.sprBonus)){}toast(`<em>To do · ${C.name}</em>✓ ${C.steps[v-1]}`);if(v===C.steps.length||(k==='sprinkler'&&v===3))chDone(k,v);}
function chDone(k,v){if(k==='sprinkler'&&v===4){addBread(40,'To do: police in the sprinkler');chaos(15,null,goose.pos);return;}addBread(60,`To do: ${CHAINS[k].name}`);chaos(15,null,goose.pos);
 setTimeout(()=>{if(k==='ladder')post('Westhaven Neighbors (Admin)','Phil is fine. He would like his ladder back.');if(k==='sprinkler')post('Lou Ferraro','Whoever turned my sprinkler on, I would like a word.');if(k==='bins'){post('Westhaven HOA','Bins must be secured on collection days. A violation has been issued.');SAVE.mail.push({k:'hoa',amt:15});persist();}},1200);}
/* ladder at the house on the south row */
const LAD={x:4.2,wall:-37.35,L:3.6,walkZ:-30.25,fallT:-1,ang:-.37};
const LADG=(()=>{const g=new THREE.Group();g.position.set(LAD.x,0,LAD.wall+LAD.L*Math.sin(.37));g.rotation.x=LAD.ang;scene.add(g);const al=M(0xb8bcc2,{metalness:.6,roughness:.35});for(const s of [-.25,.25])box(.06,LAD.L,.06,al,s,LAD.L/2,0,g);for(let i=1;i<9;i++)box(.5,.04,.05,al,0,i*LAD.L/9,0,g);return g;})();
const PHIL={h:makeHuman({skin:0xe0b18f,shirt:0x3d6fb0,pants:0xcfc6ad,hair:0x6b4a2f}),name:'Phil',sayCD:0,bubbleT:0,pos:V(LAD.x,2.1,LAD.wall+.75),rot:Math.PI,h2:1.9,hang:false,dropT:0};PHIL.h.g.position.copy(PHIL.pos);PHIL.h.g.rotation.y=Math.PI;scene.add(PHIL.h.g);
const LADCAN=cyl(.13,.13,.2,M(0x4a7fc1),LAD.x+.35,2.9,LAD.wall+.35,scene,10);
const WALKER={h:makeHuman({skin:0xc68b59,shirt:0x8e44ad,pants:0x3e5f9a,hair:0x1a1410}),name:'Pat',h2:1.8,sayCD:0,bubbleT:0,pos:V(-14,0,LAD.walkZ),rot:Math.PI/2,on:false,next:0,slipT:0};WALKER.h.g.visible=false;scene.add(WALKER.h.g);
{const bag=box(.28,.32,.18,M(0xb58a5a,{roughness:1}),.32,.85,.12,WALKER.h.g);WALKER.bag=bag;}
function ladderPeck(){if(chSt('ladder')>=1||LAD.fallT>=0)return false;const bx=LADG.position.x,bz=LADG.position.z;if(Math.hypot(goose.pos.x-bx,goose.pos.z-bz)>1.5)return false;goose.peckT=.3;LAD.fallT=0;sNoise(V(bx,.3,bz),{len:.3,type:'lowpass',f:700,vol:.5});PHIL.sayCD=0;sayText(PHIL,'Whoa. Whoa. WHOA.',true);return true;}
function ladderUpdate(dt){const st=chSt('ladder');
 if(LAD.fallT>=0&&LAD.fallT<1){LAD.fallT=Math.min(1,LAD.fallT+dt*1.3);const a=LAD.ang+(-1.52-LAD.ang)*LAD.fallT*LAD.fallT;LADG.rotation.x=a;LADG.position.z=LAD.wall+LAD.L*Math.sin(-a);if(LAD.fallT>=1){sNoise(V(LAD.x,.1,LADG.position.z),{len:.4,type:'lowpass',f:500,vol:.7});chaos(10,'Knocked a ladder out from under Phil',goose.pos);
   PHIL.hang=true;PHIL.pos.set(LAD.x,2.35,LAD.wall+.3);sayText(PHIL,'I’m okay. I’m going to stay up here for a while.',true);LADCAN.visible=false;spill(LAD.x+.3,LAD.wall+.9,0x4a7fc1,.6);addObj('paintcan','Paint can',LAD.x+.5,0,LAD.wall+1.1,'none',{paint:0x4a7fc1});chAdv('ladder',1);}}
 // painter
 if(!PHIL.hang){PHIL.h.g.position.copy(PHIL.pos);animHuman(PHIL.h,dt,'idle',0,G.t);PHIL.h.arms[1].sh.rotation.set(-2.2+Math.sin(G.t*3)*.35,0,0);}
 else{PHIL.h.g.position.copy(PHIL.pos);animHuman(PHIL.h,dt,'idle',0,G.t);for(const a of PHIL.h.arms)a.sh.rotation.set(-3,0,0);for(const l of PHIL.h.legs)l.hip.rotation.x=Math.sin(G.t*2+l.hip.id)*.25;if(Math.random()<dt*.05){PHIL.sayCD=0;sayText(PHIL,pick(['Could someone get the ladder.','Hello? Ladder?','My arms are fine.']),true);}}
 // stage 2: paint on the sidewalk
 if(st===1&&PUD.some(p=>Math.abs(p.z-LAD.walkZ)<p.r*.9&&p.x>-12&&p.x<30))chAdv('ladder',2);
 // walker
 if(st>=2&&st<3){if(!WALKER.on&&G.t>WALKER.next&&!INSIDE){WALKER.on=true;WALKER.slipT=0;WALKER.pos.set(-14,0,LAD.walkZ);WALKER.h.g.visible=true;WALKER.bag.visible=true;}}
 if(WALKER.on){const W=WALKER;if(W.slipT>0){W.slipT+=dt;W.h.slipK=Math.min(1,W.slipT*5);animHuman(W.h,dt,'slip',0,G.t);if(W.slipT>3.5){W.on=false;W.h.g.visible=false;W.h.slipK=0;W.next=G.t+20;}}
  else{W.pos.x+=1.7*dt;W.h.g.position.copy(W.pos);W.h.g.rotation.y=Math.PI/2;animHuman(W.h,dt,'walk',1.7,G.t);const pd=PUD.find(p=>Math.hypot(p.x-W.pos.x,p.z-W.pos.z)<p.r*.85);
   if(pd&&chSt('ladder')===2){W.slipT=.01;W.bag.visible=false;sayText(W,'…',true);sNoise(W.pos,{len:.3,type:'lowpass',f:400,vol:.5});for(const k of ['apple','banana','bread','cheese'])addObj(k,k==='bread'?'Loaf of bread':k[0].toUpperCase()+k.slice(1),W.pos.x+rand(-.4,.8),.6,W.pos.z+rand(-.6,.6),'none',{food:true,rest:false,vel:V(rand(.5,2.5),rand(1.5,3),rand(-1.5,1.5))});chaos(12,'Pat slipped in paint',W.pos);chAdv('ladder',3);setTimeout(()=>{pigeonsCall(W.pos.x+1,W.pos.z,10,25);},1200);LAD.pigT=G.t+5;}
   if(W.pos.x>34){W.on=false;W.h.g.visible=false;W.next=G.t+15;}}}
 if(chSt('ladder')===3&&LAD.pigT&&G.t>LAD.pigT)chAdv('ladder',4);}
/* sprinkler at Lou's */
const SPR={x:-24,z:34.9,valve:{x:-20.8,z:37.0},R:3.3,on:0,a:0};
const SPRG=(()=>{const g=new THREE.Group();g.position.set(SPR.x,0,SPR.z);scene.add(g);cyl(.05,.07,.18,M(0x2e7d32),0,.09,0,g,8);const arm=new THREE.Group();arm.position.y=.18;g.add(arm);const dm=new THREE.MeshBasicMaterial({color:0xbfe6ff,transparent:true,opacity:.55,depthWrite:false});const drops=[];for(let i=0;i<14;i++){const d=new THREE.Mesh(new THREE.SphereGeometry(.05,5,4),dm);arm.add(d);drops.push(d);}arm.visible=false;
 const v=new THREE.Group();v.position.set(SPR.valve.x,0,SPR.valve.z);scene.add(v);cyl(.03,.03,.5,M(0x888888,{metalness:.7}),0,.25,0,v,6);const k=cyl(.09,.09,.03,M(0xc0392b),0,.52,0,v,10);return {g,arm,drops,k};})();
function sprPeck(){if(dist(goose.pos,SPR.valve)>1.3)return false;goose.peckT=.3;SPR.on=SPR.on>0?0:75;SPRG.arm.visible=SPR.on>0;sTone(V(SPR.valve.x,.5,SPR.valve.z),400,300,.1,'square',.05);if(SPR.on)chAdv('sprinkler',1);return true;}
function sprUpdate(dt){if(SPR.on<=0)return;SPR.on-=dt;if(SPR.on<=0){SPRG.arm.visible=false;return;}SPR.a+=dt*2.2;const ang=Math.sin(SPR.a)*1.4;SPRG.arm.rotation.y=ang;SPRG.drops.forEach((d,i)=>{const t=((i/14)+G.t*1.2)%1;const r=t*SPR.R;d.position.set(0,Math.sin(t*Math.PI)*1.3,r);});
 if(Math.random()<dt*2)ripple(SPR.x+Math.sin(ang)*SPR.R*.8,SPR.z+Math.cos(ang)*SPR.R*.8,.5);const st=chSt('sprinkler');
 if(st===1&&NPCS.some(n=>n.state==='chase'&&n.active!==false))chAdv('sprinkler',2);
 for(const n of NPCS){if(n.active===false||!n.h.g.visible)continue;if(Math.hypot(n.pos.x-SPR.x,n.pos.z-SPR.z)>SPR.R)continue;
  if(n.state==='chase'){slip(n);if((n.wetCD||0)<=0)soakNPC(n,V(SPR.x,0,SPR.z));relAdd(n,-3,true);if(chSt('sprinkler')>=2)chAdv('sprinkler',3);if(chSt('sprinkler')>=3&&(n.role==='police'||n.role==='acofficer'))chAdv('sprinkler',4);}
  else if((n.wetCD||0)<=0&&n.state!=='hurt'&&n.state!=='slip'){soakNPC(n,V(SPR.x,0,SPR.z));relAdd(n,-2,true);}}}
/* bin day */
const BINS=[];let BINDAY=-1;
function spawnBins(){clearBins();for(let i=0;i<8;i++)BINS.push(addObj('trashcan','Trash can',-30.5+i*1.0,0,-32.3,'none',{sbBin:1,rotY:0}));BINDAY=G.day;if(chSt('bins')<1)chAdv('bins',1);}
function clearBins(){for(const o of BINS){if(o.heldBy)continue;o.gone=true;o.mesh.visible=false;}BINS.length=0;}
function binsUpdate(dt){if(!BINS.length)return;let n=0,first=1e9,last=0;for(const o of BINS){if(!o.tipped)continue;n++;first=Math.min(first,o.tipAt);last=Math.max(last,o.tipAt);if(!o.casc&&G.t-o.tipAt>.16){o.casc=true;for(const p of BINS)if(!p.tipped&&Math.hypot(p.pos.x-o.pos.x,p.pos.z-o.pos.z)<1.35)tipCan(p,o.tipDir);}}
 if(n===8&&last-first<4&&chSt('bins')===1){chAdv('bins',2);G.binRepT=G.t+2.5;}if(G.binRepT&&G.t>G.binRepT){G.binRepT=0;chAdv('bins',3);}}
/* ---------------- town calendar ---------------- */
const CAL={sale:null,move:null};
const SALEPOS={x:-40,z:36.2};
function spawnSale(){if(CAL.sale)return;const g=new THREE.Group();g.position.set(SALEPOS.x,0,SALEPOS.z);scene.add(g);box(1.8,.06,.8,M(0xe8e2d0),0,.74,0,g);for(const sx of [-.8,.8])for(const sz of [-.35,.35])box(.05,.74,.05,M(0x777777,{metalness:.5}),sx,.37,sz,g);const t=signTex('YARD SALE  ·  SAT 8–2','#f4efe4','#c0392b',1024,170,'900 92px Arial');box(.06,1.2,.06,M(0x6a4a3a),1.6,.6,.6,g);mesh(new THREE.PlaneGeometry(1.4,.24),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide}),1.6,1.15,.6,g,false);
 const pool=[['lawnchair','Lawn chair',8],['gnome','Garden gnome',5],['flamingo','Plastic flamingo',4],['toaster','Toaster',10],['trophy','Bowling trophy',6],['painting','Painting of a lighthouse',12]];const items=[];pool.sort(()=>Math.random()-.5).slice(0,4).forEach((it,i)=>{const o=addObj(it[0],it[1],SALEPOS.x-.65+i*.43,.8,SALEPOS.z,'none',{sale:it[2]});items.push(o);});CAL.sale={g,items};post('Marlene','Yard sale today at my place, 8 to 2. Everything must go. Cash only.');}
function clearSale(){if(!CAL.sale)return;scene.remove(CAL.sale.g);for(const o of CAL.sale.items)if(!o.heldBy&&o.sale){o.gone=true;o.mesh.visible=false;}CAL.sale=null;}
function saleUpdate(){if(!CAL.sale)return;const o=goose.holding;if(o&&o.sale&&dist(goose.pos,SALEPOS)>7&&!o.saleWarn){o.saleWarn=true;o.sale=0;const m=NPCS.find(n=>n.id==='doris');chaos(6,`Walked off with Marlene’s ${o.name.toLowerCase()}`,goose.pos);if(m){relAdd(m,-8);m.sayCD=0;sayText(m,'That’s not free! Everything has a price on it!',true);}}}
function saleDlg(){const items=CAL.sale.items.filter(o=>o.sale&&!o.gone);const opts=items.map(o=>[`${o.name} — $${o.sale}`,()=>{if(!spendCash(o.sale,'Marlene'))return;o.sale=0;o.bought=true;toast(`<em>Bought.</em>${o.name}. Marlene puts it in a bag for you. You carry the bag in your mouth.`);const m=NPCS.find(n=>n.id==='doris');if(m)relAdd(m,3);}]);opts.push(['Just looking',()=>{}]);showDlg('Yard sale',items.length?'Everything has a little price sticker. Cash only.':'Everything’s gone.',opts);}
const FAMS=['Okafor','Lindqvist','Brennan','Nakamura','Delgado','Fitzgerald','Haddad','Kowalczyk','Abernathy','Moreau'];const CITIES=['Columbus','Tucson','Raleigh','Spokane','Tampa','Boise','Albany','Omaha'];
function moveSpot(){const ok=HOUSES.filter(h=>(Math.abs(Math.abs(h.z)-42)<1||Math.abs(Math.abs(h.z)-40)<1.5||Math.abs(Math.abs(h.z)-13)<1)&&!(Math.abs(h.x-8)<3)&&!(Math.abs(h.x+24)<2&&h.z>0)&&!(Math.abs(h.x+40)<2&&h.z>0));return pick(ok);}
function moveTick(){const m=CAL.move;
 if(!m){if(Math.random()<.3){const h=moveSpot();if(!h)return;const fam=pick(FAMS);const sz=-Math.sign(h.z);const z=h.z+sz*(Math.abs(Math.abs(h.z)-13)<1?6.5:7.2);const van=makeCar('van',0xf2f2f2);const t=signTex('MOVE-IT RENTALS','#f2f2f2','#d35400',1024,120,'900 70px Arial');for(const s of [-1,1]){const p=mesh(new THREE.PlaneGeometry(3.5,.45),new THREE.MeshStandardMaterial({map:t}),s*(van.W/2+.015),1.6,-.3,van.g,false);p.rotation.y=s*Math.PI/2;}van.g.position.set(h.x+2.5,0,z);van.g.rotation.y=Math.PI/2;scene.add(van.g);
   const boxes=new THREE.Group();scene.add(boxes);for(let i=0;i<5;i++)box(rand(.4,.6),rand(.35,.5),rand(.4,.6),M(0xc8a070,{roughness:1}),h.x-1.5+rand(-.8,.8),.22+(i>2?.45:0),h.z+sz*4.8+rand(-.6,.6),boxes);
   CAL.move={h,fam,st:'out',day:G.day,van,boxes};post('Westhaven Neighbors (Admin)',`The ${fam}s are moving to ${pick(CITIES)}. The truck will be out front today.`);}return;}
 if(m.st==='out'){scene.remove(m.van.g);scene.remove(m.boxes);const sz=-Math.sign(m.h.z);const g=new THREE.Group();scene.add(g);box(.06,1,.06,M(0x6a4a3a),0,.5,0,g);const t=signTex('SOLD','#c0392b','#ffffff',512,170,'900 120px Arial');mesh(new THREE.PlaneGeometry(.8,.27),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide}),0,.9,0,g,false);g.position.set(m.h.x+2,0,m.h.z+sz*4.4);m.sold=g;m.st='empty';m.day=G.day;return;}
 if(m.st==='empty'&&G.day-m.day>=2){scene.remove(m.sold);const fam=pick(FAMS.filter(f=>f!==m.fam));const first=pick([['Erik','Sanne'],['Dev','Priya'],['Mike','Tasha'],['Hiro','Ana'],['Tom','Ruth']]);SAVE.mail.push({k:'movein',fam,first});post('Westhaven Neighbors (Admin)',`Please welcome the ${fam}s, who just moved in.`);
  const f=fwd();addObj('cake',`Casserole from the ${fam}s`,NEST.x+1.5,.3,NEST.z+1.5,'none',{food:true});CAL.move=null;}}
function calendarMorning(){const d=dow();if(d===2)spawnBins();else if(BINDAY!==G.day)clearBins();if(d===6)spawnSale();else clearSale();if(d===0)post('St. Brendan’s Parish','Sunday service at 10 AM. All are welcome.');if(d===5)post('Burger Barn Westhaven','It’s Friday. Fries are half off after 4.');moveTick();
 // reset chain props for replay
 if(chSt('ladder')>=4){LAD.fallT=-1;LADG.rotation.x=LAD.ang;LADG.position.z=LAD.wall+LAD.L*Math.sin(.37);PHIL.hang=false;PHIL.pos.set(LAD.x,2.1,LAD.wall+.75);LADCAN.visible=true;}
 if(ARMOR&&ARMOR.dis&&hst('truck')>=6){ARMOR.g.visible=false;}}

/* ---------------- mail ---------------- */
function sbMorning(L){let tot=0;const lines=[];
 for(const b of BIZ){const o=SAVE.biz[b.id];if(!o)continue;let v=Math.round(rand(...b.inc)*(dow()===6||dow()===0?1.3:1));let note='';const r=Math.random();
  if(r<.08){const f=Math.round(rand(40,90));v-=f;note=`Health inspection: fined $${f}.`;}else if(r<.14){const f=Math.round(rand(60,140));v-=f;note=`Equipment repair: $${f}.`;}else if(r<.18){v=Math.round(v*.3);note='Robbed overnight. Police have no leads.';}else if(r<.23){o.pay=(o.pay||0)+1;note=`${b.staff} asked for a raise. Payroll is up 5%.`;}
  v=Math.round(v*(1-.05*(o.pay||0)));tot+=v;lines.push(`${b.name}: ${v<0?'−':''}$${Math.abs(v)}${note?' ('+note+')':''}`);}
 if(lines.length){SAVE.cash=Math.max(0,SAVE.cash+tot);L.push({k:'biz',txt:lines.join(' · '),tot});}
 for(const id of Object.keys(APPN))if(SAVE.furn.includes(id)&&!SAVE.brk[id]&&Math.random()<.06)SAVE.brk[id]=1;
 for(const n of NPCS)if(relOf(n)>=60&&Math.random()<.12){L.push({k:'card',from:n.name,cash:Math.round(rand(15,40))});break;}
 calendarMorning();}
function sbMail(m){switch(m.k){
 case 'biz':return ['DAILY STATEMENT · OWNER COPY',`${m.txt}. Net deposited to your account: $${m.tot}.`];
 case 'card':return ['GREETING CARD',`A card from ${m.from}. It says “Thinking of you.” There is $${m.cash} inside.`];
 case 'movein':return ['A NOTE',`Hi! We’re the ${m.fam}s. We just moved in down the street. We’ve heard about you. We’re not worried. — ${m.first[0]} & ${m.first[1]}`];}return null;}

/* ---------------- talk / peck / prompt / keys ---------------- */
function sbPre(){if(LOCK.on)return true;
 if(INSIDE===PAWN&&dist(GERALD.pos,goose.pos)<2.6){geraldMenu();return true;}
 if(onFoot()){
  if(holTalk())return true;
  const nd=nearDoorOf();if(nd&&nd[1]==='door'&&nd[0].kind==='house'){const I=nd[0];showDlg(I.name,'Locked. A standard pin-tumbler deadbolt.',[[`Pick the lock (Lockpicking ${skLv('lockpick')})`,()=>setTimeout(()=>lockStart(3,'Front door',()=>{sTone(null,1200,1200,.05,'square',.1);enterInterior(I,'lock');}),60)],['Leave it',()=>{}]]);return true;}
  if(SAVE.furn.includes('stove')&&dist(goose.pos,STOVE)<1.7){cookDlg();return true;}
  if(CAL.sale&&dist(goose.pos,SALEPOS)<2){saleDlg();return true;}
  if(ARMOR&&ARMOR.dis&&!ARMOR.opened&&hst('truck')===4&&dist(goose.pos,armorRear())<2.2){if(ROCCO.follow&&dist(ROCCO.pos,goose.pos)<8){ROCCO.pos.copy(armorRear());return true;}showDlg('Armored truck','The rear doors are locked. A heavy commercial lock.',[[`Pick it (Lockpicking ${skLv('lockpick')})`,()=>setTimeout(()=>lockStart(skLv('lockpick')>=3?4:6,'Rear doors',armorOpen),60)],['Leave it',()=>{}]]);return true;}}
 return false;}
function sbTalk(){if(FRIENDS.some(f=>dist(f.pos,goose.pos)<2.8)||biscuitNear())return false;const n=talkNPC();if(!n)return false;relDlg(n);return true;}
function sbPeck(){if(DRV.car||INSIDE||G.prison)return false;return ladderPeck()||sprPeck()||jboxPeck()||wxPeck();}
function sbPrompt(){if(LOCK.on)return 'Picking the lock';if(INSIDE===PAWN&&GERALD&&dist(GERALD.pos,goose.pos)<2.6&&(hst('bank')<6||hst('truck')<6))return '<span class="kbd">T</span> Talk to Gerald';
 if(!onFoot())return null;const g=goose.pos;const wp=wxPrompt();if(wp)return wp;
 const nd=nearDoorOf();if(nd&&nd[1]==='door'&&nd[0].kind==='house')return `${esc(nd[0].name)} · <span class="kbd">T</span> Pick the lock`;
 if(SAVE.furn.includes('stove')&&dist(g,STOVE)<1.7)return COOK.t>0?`Cooking ${COOK.r[0]} · ${Math.ceil(COOK.t)}s`:'<span class="kbd">T</span> Cook';
 if(CAL.sale&&dist(g,SALEPOS)<2)return '<span class="kbd">T</span> Browse the yard sale';
 if(chSt('ladder')<1&&LAD.fallT<0&&Math.hypot(g.x-LADG.position.x,g.z-LADG.position.z)<1.5)return '<span class="kbd">Click</span> Peck the ladder';
 if(dist(g,SPR.valve)<1.3)return `<span class="kbd">Click</span> ${SPR.on>0?'Turn off':'Turn on'} the sprinkler`;
 if(JBOX.g.visible&&dist(g,HZ.jbox)<1.4)return '<span class="kbd">Click</span> Pry at the junction box';
 if(ARMOR&&ARMOR.dis&&!ARMOR.opened&&dist(g,armorRear())<2.2)return '<span class="kbd">T</span> Rear doors';
 return null;}
function sbPromptLow(){if(fbCan()&&dist(goose.pos,NEST)<6)return '<span class="kbd">B</span> Rearrange your furniture';const n=talkNPC(2);if(!n)return null;return `<span class="kbd">T</span> ${esc(n.name)} · ${tierOf(relOf(n))}`;}
function sbKey(code){if(!WR.on&&!FB.on&&(code==='KeyI'||INV.open)){if(invKey(code))return true;}if(WR.on||code==='KeyO'){if(wrKey(code))return true;}if(FB.on||code==='KeyB'){if(fbKey(code))return true;}if(LOCK.on){if(code==='Space'){lockPress();return true;}if(code==='Escape'){LOCK.on=false;lockUI();G.cut=0;return true;}if(code.startsWith('Key')||code.startsWith('Arrow'))return true;}if(code==='KeyN')return radioNext();return false;}

/* ---------------- HUD, tabs, map ---------------- */
function sbObjective(){const e=sbEl('sbobj','position:fixed;left:50%;top:66px;transform:translateX(-50%);max-width:560px;padding:7px 14px;border-radius:10px;background:rgba(18,20,26,.78);color:#f2f2f2;font:600 12px Inter,Arial;z-index:39;display:none;text-align:center');
 let k=null;for(const h of ['bank','truck'])if(hst(h)>=1&&hst(h)<6){k=h;break;}if(!G.started||G.prison||FB.on){e.style.display='none';return;}if(!k){const d=d1Text();if(d){e.style.display='block';e.innerHTML=d;}else e.style.display='none';return;}const s=hst(k);let extra='';if(k==='bank'&&s===1){const c=SAVE.heist.cased||[];extra=` (${c.filter(Boolean).length}/3)`;}if(k==='truck'&&s===1)extra=` (${Math.floor(HS.track)}/25s)`;if(k==='truck'&&s===3&&ARMOR)extra=` (${Math.min(100,Math.round((ARMOR.dmg||0)/45*100))}%)`;
 e.style.display='block';e.innerHTML=`<span style="color:#f2c230">${esc(HEIST[k].name.toUpperCase())} · ${s}/5</span> &nbsp;${esc(HEIST[k].steps[s])}${extra}`;}
function renderSBTab(){const el=$('lifep');if(!el)return;const bar=v=>`<span style="display:inline-block;width:70px;height:6px;border-radius:3px;background:#333;vertical-align:middle;margin-left:6px"><span style="display:block;height:6px;border-radius:3px;width:${Math.round(v*100)}%;background:#7ed97e"></span></span>`;
 const sk=Object.keys(SKN).map(k=>`${SKN[k]} ${skLv(k)}${bar(skProg(k))}`).join('<br>');
 const rk=RANKS[SAVE.rankI],nx=RANKS[SAVE.rankI+1];const career=SAVE.shiftsN?`${rk[0]} at Burger Barn · $${rk[1]} per customer${nx?` · Next: ${nx[0]} (${Math.max(0,nx[2]-SAVE.good)} good shifts)`:''}${SAVE.writeups?` · Write-ups on file: ${SAVE.writeups}`:''}`:'Unemployed. Gus at the Burger Barn window is hiring.';
 const ppl=NPCS.filter(n=>SAVE.rel[n.id]).sort((a,b)=>relOf(b)-relOf(a)).slice(0,10).map(n=>`${esc(n.name)}: ${tierOf(relOf(n))}`).join(' · ')||'Nobody yet. Talk to people (T).';
 const biz=BIZ.filter(b=>SAVE.biz[b.id]).map(b=>esc(b.name)).join(' · ')||'None. Call Sharon Pratt at Pratt Realty on your phone (P).';
 const wk=`${seasonName()}, day ${yday()} of ${YEAR}${holiday()?' · Today: '+HOLIN[holiday()]:''} · ${wxReport()}<br>${dowName()} · Tue: bin day · Fri: half-off fries · Sat: yard sale at Marlene’s · Sun: service at 10`;
 const todo=Object.keys(CHAINS).map(k=>{const C=CHAINS[k],s=chSt(k);const done=s>=C.steps.length||(k==='sprinkler'&&s>=3);return `<b>${esc(C.name)}</b>${done?' ✓':''}: `+C.steps.map((t,i)=>i<s?`<s>${esc(t)}</s>`:esc(t)).join(' → ');}).join('<br>');
 const brk=Object.keys(SAVE.brk).filter(k=>SAVE.brk[k]).map(k=>APPN[k]);
 el.insertAdjacentHTML('beforeend',`<div class="mi"><h4>Skills</h4><p>${sk}</p></div><div class="mi"><h4>Work</h4><p>${career}</p></div><div class="mi"><h4>People</h4><p>${ppl}</p></div><div class="mi"><h4>Businesses</h4><p>${biz}</p></div>${brk.length?`<div class="mi"><h4>Broken at home</h4><p>${esc(brk.join(', '))}. Call Westhaven Appliance Repair (P) or ask Dennis.</p></div>`:''}<div class="mi"><h4>This week</h4><p>${wk}</p></div><div class="mi"><h4>To do</h4><p>${todo}</p></div>${d1Active()&&SAVE.tut!==undefined?`<div class="mi"><h4>Day One</h4><p>Step ${SAVE.tut+1} of ${D1.length}: ${esc(D1[SAVE.tut].t)}. <a href="#" onclick="window.__skipDayOne();return false" style="color:#f2c230">Skip Day One</a></p></div>`:''}`);
 const ql=$('qlist');if(ql){const hs=['bank','truck'].filter(k=>hst(k)>0).map(k=>`<div class="mi"><h4>${esc(HEIST[k].name)}${hst(k)>=6?' · DONE':''}</h4><p>${esc(HEIST[k].steps[Math.min(6,hst(k))])}</p><div class="rw">Gerald · Pawn & Loan · Step ${Math.min(5,hst(k))} of 5</div></div>`).join('');if(hs)ql.insertAdjacentHTML('afterbegin',hs);}}
function sbMap(P2){const b=(x,z,ch,c)=>{const [px,pz]=P2(x,z);mapBadge(px,pz,ch,c);};d1Map(b);
 if(hst('bank')===3)b(HZ.get.x,HZ.get.z,'G','#f2c230');if(hst('bank')===5||hst('truck')===5)b(HZ.drop.x,HZ.drop.z,'D','#2ecc71');if(ARMOR&&ARMOR.g.visible)b(ARMOR.pos.x,ARMOR.pos.z,'▣','#4d5a4a');
 for(const z of BIZ)if(SAVE.biz[z.id])b(z.x+2,z.z+2,'★','#f2c230');if(CAL.sale)b(SALEPOS.x,SALEPOS.z,'Y','#c0392b');
 if(chSt('ladder')<4)b(LAD.x,LAD.wall+2,'✎','#8e44ad');if(chSt('sprinkler')<3)b(SPR.x,SPR.z,'✎','#8e44ad');if(BINS.length&&chSt('bins')<2)b(-27,-32,'✎','#8e44ad');}

/* ---------------- per-frame ---------------- */
function sbGreet(dt){if(!onFoot()||G.t<(G.sbGreetT||0))return;G.sbGreetT=G.t+1;for(const n of NPCS){if(n.active===false||!n.h.g.visible||n.state!=='route'||G.t<(n.greetT||0))continue;const v=relOf(n);if(Math.abs(v)<30)continue;if(dist(n.pos,goose.pos)>4.5)continue;n.greetT=G.t+90;n.sayCD=0;sayText(n,v>0?pick(['Morning.','Hey!','There he is.','Hi there.']):pick(['Keep walking.','I’m watching you.','Don’t.']),true);if(v<=-40&&Math.random()<.4)chaos(4,`${n.name} called the police on you`,n.pos);break;}}
function sbUpdate(dt){if(!G.started)return;if(G.t>(G.feedPosT||0)){G.feedPosT=G.t+.5;const m=document.getElementById('menace'),f=document.getElementById('feed');if(m&&f){const b=m.getBoundingClientRect().bottom;if(b>0)f.style.top=(b+8)+'px';}}
 if(DRV.car&&DRV.car.v>6){skXP('driving',dt*.35*(DRV.car.driftT>0?4:1));}
 lockUpdate(dt);fbUpdate(dt);d1Update();invUpdate();cookUpdate(dt);heistUpdate(dt);radioUpdate(dt);debUpdate(dt);flopUpdate(dt);ladderUpdate(dt);sprUpdate(dt);binsUpdate(dt);saleUpdate();sbGreet(dt);sbObjective();}

/* =====================================================================
   VOICES & RADIO MUSIC · procedural speech (gibberish with real
   intonation), a voice profile for every person, dialog voices,
   the radio announcer, and fuller radio arrangements
   ===================================================================== */
let NOISEB=null;function nBuf2(){if(NOISEB)return NOISEB;const n=AC.sampleRate;const b=AC.createBuffer(1,n,AC.sampleRate);const d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;return NOISEB=b;}
function hashStr(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rngS(seed){let s=(seed>>>0)||1;return ()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return (s%100000)/100000;};}
const VOWF=[[730,1090],[530,1840],[270,2290],[570,840],[300,870],[660,1720],[490,1350]];
/* p: pitch Hz · v: pitch variance (low = deadpan) · r: speech rate · f: formant scale (size of the head) · br: breathiness · w: source wave */
const ROLEV={police:{p:112,v:.04,r:1,f:.95,br:.08},grocer:{p:205,v:.14,r:1.05,f:1.08},mail:{p:220,v:.12,r:1.1,f:1.1},cook:{p:100,v:.04,r:.92,f:.93,br:.15},priest:{p:122,v:.08,r:.8,f:.97},teen:{p:245,v:.3,r:1.25,f:1.12},kid:{p:330,v:.3,r:1.3,f:1.25},hoa:{p:235,v:.06,r:1.15,f:1.1},watch:{p:118,v:.05,r:.9,f:.96,br:.2},jogger:{p:180,v:.18,r:1.3,f:1.05,br:.3},neighbor:{p:150,v:.12,r:1,f:1},celebrity:{p:118,v:.3,r:1.1,f:.95},hardware:{p:104,v:.07,r:.95,f:.94},attendant:{p:196,v:.1,r:1,f:1.02,br:.35},acofficer:{p:120,v:.06,r:1.05,f:.97},guard:{p:108,v:.04,r:.95,f:.94},inmate:{p:112,v:.15,r:1.05,f:.95,br:.15}};
const CASTV={Gus:{p:98,v:.04,r:.92,f:.93,br:.15},Vic:{p:122,v:.15,r:1.28,f:1.12},Gerald:{p:86,v:.05,r:.82,f:.9,br:.32},Paulette:{p:218,v:.17,r:1.12,f:1.15},Gwendolyn:{p:228,v:.03,r:1,f:1.1},Lionel:{p:138,v:.28,r:1.32,f:1},Dottie:{p:192,v:.1,r:.95,f:1.02,br:.38},Sharon:{p:210,v:.07,r:1.08,f:1.1},Rocco:{p:560,v:.45,r:1.9,f:1.45,w:'square'},Phil:{p:116,v:.05,r:.9,f:.97},Pat:{p:190,v:.1,r:1,f:1.05},Carol:{p:184,v:.04,r:1.02,f:1.06},Ron:{p:90,v:.05,r:.9,f:.92,br:.1},Mom:{p:430,v:.2,r:1.4,f:1.3,w:'square'},Marlene:{p:225,v:.16,r:1.1,f:1.12},Linda:{p:238,v:.05,r:1.18,f:1.1},Lou:{p:104,v:.1,r:.95,f:.94,br:.2},'Dr.':{p:150,v:.05,r:.85,f:1},Weasel:{p:160,v:.2,r:1.4,f:1.15,br:.2}};
function vprof(e,pitch){if(e&&e.prof)return e.prof;let b=null;if(e){const nm=String(e.name||'').split(/[ ,·]/)[0];b=CASTV[nm]||ROLEV[e.role]||null;}const h=hashStr(String((e&&(e.id||e.name))||pitch||'x'));const j=((h%1000)/1000-.5);
 const base=b||{p:pitch||150,v:.12,r:1,f:pitch>280?1.25:pitch>190?1.1:.97};const P=Object.assign({},base,{f:(base.f||1)*(1+j*.12),p:(base.p||pitch||150)*(1+j*.07)});if(e&&typeof e==='object')e.prof=P;return P;}
/* returns the phrase duration in seconds */
function simVoice(p,pitch,e,txt,out,t0,vol0){if(!AC)return 0;const P=vprof(e,pitch);const clean=String(txt||'').replace(/\*[^*]*\*/g,'').replace(/\([^)]*\)/g,'').trim();if(!clean)return 0;
 const letters=clean.replace(/[^a-z]/gi,'').length;const syl=Math.min(18,Math.max(2,Math.round(letters/3.3)));const R=rngS(hashStr(clean)+7);const dst=out||bus(p,.95);
 const q=/\?\W*$/.test(clean),ex=/!/.test(clean)||/[A-Z]{4}/.test(clean);const sd=.1/P.r;const start=t0||AC.currentTime+.02;let t=start;const vol=(vol0||1)*(ex?.5:.36);
 const pauses=new Set();for(let i=1;i<clean.length-1;i++)if(/[,.;:—…]/.test(clean[i]))pauses.add(Math.round(i/clean.length*syl));
 for(let i=0;i<syl;i++){if(i>0&&pauses.has(i))t+=sd*1.5;const k=i/Math.max(1,syl-1);let f=P.p*(1+(R()-.5)*2*P.v)*(1-.14*k);if(q&&k>.65)f*=1+(k-.65)*1.6;if(ex)f*=1.12;const len=sd*(.7+R()*.65);const vw=VOWF[Math.floor(R()*VOWF.length)];
  if(R()<.62){const ns=AC.createBufferSource();ns.buffer=nBuf2();const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2200+R()*4200;bp.Q.value=1.3;const ng=AC.createGain();ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(vol*.45,t+.004);ng.gain.linearRampToValueAtTime(0,t+.032);ns.connect(bp);bp.connect(ng);ng.connect(dst);ns.start(t,R()*.8);ns.stop(t+.045);}
  const tv=t+.022;const o=AC.createOscillator();o.type=P.w||'sawtooth';o.frequency.setValueAtTime(f,tv);o.frequency.linearRampToValueAtTime(f*(1+(R()-.5)*P.v*1.5),tv+len);
  const g=AC.createGain();g.gain.setValueAtTime(0,tv);g.gain.linearRampToValueAtTime(vol,tv+.018);g.gain.setValueAtTime(vol,tv+len*.7);g.gain.linearRampToValueAtTime(0,tv+len);
  for(const [ff,qq,gg] of [[vw[0]*P.f,5,2.2],[vw[1]*P.f,8,1.3],[2700*P.f,9,.5]]){const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=ff;bp.Q.value=qq;const bg=AC.createGain();bg.gain.value=gg;o.connect(bp);bp.connect(bg);bg.connect(g);}
  if(P.br){const ns=AC.createBufferSource();ns.buffer=nBuf2();const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=vw[1]*P.f;bp.Q.value=3;const bg=AC.createGain();bg.gain.value=P.br*1.4;ns.connect(bp);bp.connect(bg);bg.connect(g);ns.start(tv,R()*.8);ns.stop(tv+len+.02);}
  g.connect(dst);o.start(tv);o.stop(tv+len+.03);t=tv+len+.01;}
 return t-start;}
/* dialog boxes speak the quoted part */
let DLGV=null;const DLGSKIP=/^(Your phone|Contacts|Messages|The vault|ATM|Mailbox|Range|Washer|TV|Purchase|Yard sale|Armored|Pratt Realty$|The drop|City Hall|NESTIA|Luxury|Wardrobe)/;
function dlgVoice(who,text){if(!AC||!who||DLGSKIP.test(who))return;if(DLGV){try{DLGV.gain.setTargetAtTime(0,AC.currentTime,.03);}catch(e){}DLGV=null;}const m=String(text||'').match(/“([^”]{2,})”/);if(!m)return;const nm=who.split(' · ')[0];
 let e=NPCS.find(n=>n.name===nm)||{name:nm,id:'dlg:'+nm};if(nm.startsWith('Sharon'))e={name:'Sharon',id:'sharon'};if(nm.startsWith('Lionel'))e={name:'Lionel',id:'lionel'};if(nm.startsWith('Dr.'))e={name:'Dr.',id:'owl'};
 const g=AC.createGain();g.gain.value=1;g.connect(bus(null,.8));DLGV=g;simVoice(null,150,e,m[1].slice(0,140),g);}
/* radio */
const RADIOV={RON:{name:'Ron',id:'ron'},AD:{name:'Lionel',id:'lionel'},WPUB:{name:'Carol',id:'carol'}};
function radioSpeak(t0,who,txt){const e=RADIOV[who]||{id:'caller'+(RADIO.talkI%7),name:'',prof:null};if(!RADIOV[who]){const R=rngS(hashStr(txt));e.prof={p:110+R()*130,v:.08+R()*.2,r:.9+R()*.35,f:.92+R()*.25,br:R()*.3};}return simVoice(null,150,e,txt,RADIO.gain,t0,.9);}
/* instruments */
function iEP(t,f,len,vol){const c=AC.createOscillator(),m=AC.createOscillator(),mg=AC.createGain(),g=AC.createGain();c.type='sine';m.type='sine';c.frequency.value=f;m.frequency.value=f;mg.gain.setValueAtTime(f*1.6,t);mg.gain.exponentialRampToValueAtTime(f*.05,t+.6);m.connect(mg);mg.connect(c.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0008,t+len);c.connect(g);g.connect(RADIO.gain);c.start(t);m.start(t);c.stop(t+len+.05);m.stop(t+len+.05);}
function iPluck(t,f,len,vol,type='triangle'){const o=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter();o.type=type;o.frequency.value=f;lp.type='lowpass';lp.frequency.setValueAtTime(f*8,t);lp.frequency.exponentialRampToValueAtTime(f*1.5,t+len);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(lp);lp.connect(g);g.connect(RADIO.gain);o.start(t);o.stop(t+len+.05);}
function iSteel(t,f,len,vol){const o=AC.createOscillator(),g=AC.createGain(),lf=AC.createOscillator(),lg=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f*.89,t);o.frequency.exponentialRampToValueAtTime(f,t+.18);lf.frequency.value=5.5;lg.gain.value=f*.012;lf.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.08);g.gain.setValueAtTime(vol,t+len*.6);g.gain.linearRampToValueAtTime(0,t+len);o.connect(g);g.connect(RADIO.gain);o.start(t);lf.start(t);o.stop(t+len+.05);lf.stop(t+len+.05);}
function iKick(t,vol=.5){const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.14);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g);g.connect(RADIO.gain);o.start(t);o.stop(t+.25);}
function iNoise(t,f,q,len,vol,type='bandpass'){const s=AC.createBufferSource();s.buffer=nBuf2();const b=AC.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+len);s.connect(b);b.connect(g);g.connect(RADIO.gain);s.start(t,Math.random()*.8);s.stop(t+len+.02);}
const mtof2=m=>440*Math.pow(2,(m-69)/12);
/* arrangements: each schedules one bar and returns its length */
const SM_CH=[[38,[53,57,60,64]],[43,[53,57,59,64]],[36,[52,55,59,62]],[45,[49,55,58,61]]];
function musSmooth(t0,bar){const [root,ch]=SM_CH[bar%4];const B=2.4,q=B/4,sw=q*.62;
 iEP(t0,mtof2(ch[0]),B*.9,.05);for(const m of ch.slice(1))iEP(t0,mtof2(m),B*.9,.04);if(bar%2)for(const m of ch)iEP(t0+q*1.62,mtof2(m),q*1.2,.025);
 const walk=[root,root+7,root+12,root+(bar%2?11:10)];for(let i=0;i<4;i++)iPluck(t0+i*q,mtof2(walk[i]),q*.95,.16,'triangle');
 for(let i=0;i<4;i++){iNoise(t0+i*q,6000,1,.18,.025,'highpass');iNoise(t0+i*q+sw,6000,1,.08,.016,'highpass');}iNoise(t0+q,2500,.6,.35,.035);iNoise(t0+3*q,2500,.6,.35,.035);
 const R=rngS(Math.floor(bar/8)*97+3);const motif=[0,1.62,2,3];const scale=[ch[0]+12,ch[1]+12,ch[2]+12,ch[3]+12];if(bar%8<6)for(let i=0;i<motif.length;i++)if(R()<.85)iEP(t0+motif[i]*q,mtof2(scale[Math.floor(R()*4)]),q*1.1,.045);return B;}
const CO_CH=[[43,[55,59,62]],[48,[55,60,64]],[50,[54,57,62]],[43,[55,59,62]]];
function musCountry(t0,bar){const [root,ch]=CO_CH[bar%4];const B=2.0,q=B/4;
 for(let i=0;i<4;i++){iPluck(t0+i*q,mtof2(i%2?root+7:root),q*.8,.3,'triangle');iKick(t0+i*q,i%2?.0:.28);if(i%2){iNoise(t0+i*q,1800,.8,.12,.06);for(const m of ch)iPluck(t0+i*q,mtof2(m),q*.45,.05,'square');}iNoise(t0+i*q+q/2,5000,1,.05,.02,'highpass');}
 if(bar%2===0)iSteel(t0+q*.5,mtof2(ch[2]+12),B*.7,.11);else iSteel(t0,mtof2(ch[1]+12),q*1.8,.09);return B;}
const CL_CH=[[48,[60,64,67]],[45,[57,60,64]],[41,[57,60,65]],[43,[55,59,62,65]]];
function musClassical(t0,bar){const [root,ch]=CL_CH[bar%4];const B=2.2,e=B/8;const alb=[ch[0],ch[2]||ch[1],ch[1],ch[2]||ch[1]];
 iPluck(t0,mtof2(root),B*.9,.2,'triangle');for(let i=0;i<8;i++)iPluck(t0+i*e,mtof2(alb[i%4]),e*1.6,.08,'triangle');
 const R=rngS(bar*31+5);let n=ch[ch.length-1]+12;for(let i=0;i<4;i++){n+=[-2,-1,1,2,0][Math.floor(R()*5)];iPluck(t0+i*2*e,mtof2(n),e*2.2,.13,'triangle');}return B;}
/* more stations */
let DISTC=null;function distCurve(){if(DISTC)return DISTC;const n=1024,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/n*2-1;c[i]=Math.tanh(x*6);}return DISTC=c;}
function iGuitar(t,notes,len,vol){const ws=AC.createWaveShaper();ws.curve=distCurve();const lp=AC.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2600;const g=AC.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.005);g.gain.setValueAtTime(vol,t+len*.75);g.gain.linearRampToValueAtTime(0,t+len);
 ws.connect(lp);lp.connect(g);g.connect(RADIO.gain);for(const f of notes){const o=AC.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=rand(-8,8);const og=AC.createGain();og.gain.value=.5;o.connect(og);og.connect(ws);o.start(t);o.stop(t+len+.03);}}
function iSnare(t,vol=.18){iNoise(t,1800,.7,.16,vol);const o=AC.createOscillator(),g=AC.createGain();o.frequency.setValueAtTime(220,t);o.frequency.exponentialRampToValueAtTime(140,t+.06);g.gain.setValueAtTime(vol*.6,t);g.gain.exponentialRampToValueAtTime(.001,t+.09);o.connect(g);g.connect(RADIO.gain);o.start(t);o.stop(t+.1);}
function iHat(t,vol=.04,open){iNoise(t,8000,1,open?.18:.04,vol,'highpass');}
function iBass(t,f,len,vol,glide){const o=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(glide,t+len*.8);lp.type='lowpass';lp.frequency.value=420;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(lp);lp.connect(g);g.connect(RADIO.gain);o.start(t);o.stop(t+len+.05);}
function i808(t,f,len,vol){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.setValueAtTime(f*2.2,t);o.frequency.exponentialRampToValueAtTime(f,t+.06);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g);g.connect(RADIO.gain);o.start(t);o.stop(t+len+.05);}
function iLead(t,f,len,vol,type='square'){const o=AC.createOscillator(),g=AC.createGain(),lp=AC.createBiquadFilter(),lf=AC.createOscillator(),lg=AC.createGain();o.type=type;o.frequency.value=f;lf.frequency.value=5;lg.gain.value=f*.008;lf.connect(lg);lg.connect(o.frequency);lp.type='lowpass';lp.frequency.value=f*5;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.02);g.gain.setValueAtTime(vol,t+len*.7);g.gain.linearRampToValueAtTime(0,t+len);o.connect(lp);lp.connect(g);g.connect(RADIO.gain);o.start(t);lf.start(t);o.stop(t+len+.05);lf.stop(t+len+.05);}
function iHonk(t,rate,vol){const a=SND.honk;if(!a||!a.length)return;const s2=AC.createBufferSource();s2.buffer=a[0];s2.playbackRate.value=rate;const g=AC.createGain();g.gain.value=vol;s2.connect(g);g.connect(RADIO.gain);s2.start(t);}
const ROCK_CH=[40,47,49,45];// E B C# A (I V vi IV)
function musRock(t0,bar){const B=1.9,e=B/8,r=ROCK_CH[bar%4];for(let i=0;i<8;i++){iHat(t0+i*e,.035);iGuitar(t0+i*e,[mtof2(r),mtof2(r+7),mtof2(r+12)],e*.9,.07);}iKick(t0,.45);iKick(t0+4*e,.45);iKick(t0+5*e,.3);iSnare(t0+2*e);iSnare(t0+6*e);for(let i=0;i<8;i++)iBass(t0+i*e,mtof2(r-12),e*.9,.2);
 if(bar%8>=4){const R=rngS(bar*13);for(let i=0;i<4;i++)iLead(t0+i*2*e,mtof2(r+24+[0,3,5,7,10][Math.floor(R()*5)]),e*2,.05,'sawtooth');}return B;}
const HH_CH=[[45,[57,60,64]],[41,[57,60,65]],[43,[55,59,62]],[40,[55,59,64]]];
function musHipHop(t0,bar){const B=2.6,s16=B/16,[r,ch]=HH_CH[bar%4];const kick=[0,7,10];for(const k of kick)iKick(t0+k*s16,.5);iSnare(t0+4*s16,.2);iSnare(t0+12*s16,.2);
 for(let i=0;i<16;i++){if(bar%4===3&&i>=12){iHat(t0+i*s16,.03);iHat(t0+i*s16+s16/2,.025);}else iHat(t0+i*s16+(i%2?s16*.12:0),i%2?.02:.035);}
 i808(t0,mtof2(r-12),B*.45,.4);i808(t0+10*s16,mtof2(r-12+(bar%2?3:-2)),B*.3,.35);if(bar%2===0)for(const m of ch)iEP(t0,mtof2(m),B*.8,.03);return B;}
const JZ_CH=[[50,[53,57,60,64]],[43,[53,57,59,64]],[48,[52,55,59,62]],[45,[52,55,58,61]]];// ii V I VI
function musJazz(t0,bar){const B=2.4,q=B/4,sw=q*.66,[r,ch]=JZ_CH[bar%4];const walk=[r,r+4,r+7,r+(bar%2?9:6)];for(let i=0;i<4;i++)iPluck(t0+i*q,mtof2(walk[i]-12),q*.9,.22,'triangle');
 for(let i=0;i<4;i++){iNoise(t0+i*q,7500,2,.4,.025,'highpass');if(i%2)iNoise(t0+i*q+sw,7500,2,.12,.018,'highpass');}iEP(t0+sw,mtof2(ch[0]),q*1.4,.03);for(const m of ch.slice(1))iEP(t0+sw,mtof2(m),q*1.4,.025);
 const R=rngS(Math.floor(bar/2)*53+bar);if(bar%4<3)for(let i=0;i<4;i++)if(R()<.7)iLead(t0+i*q+(R()<.5?sw:0),mtof2(ch[Math.floor(R()*4)]+12+(R()<.3?2:0)),q*.9,.045,'sawtooth');return B;}
const EL_CH=[45,41,48,43];
function musElectro(t0,bar){const B=1.875,s16=B/16,r=EL_CH[bar%4];for(let i=0;i<4;i++){iKick(t0+i*4*s16,.5);iHat(t0+i*4*s16+2*s16,.04,true);iBass(t0+i*4*s16+2*s16,mtof2(r-12),s16*1.8,.24);}if(bar%2)iSnare(t0+4*s16,.12);iSnare(t0+12*s16,.12);
 const arp=[0,7,12,15,12,7,3,7];for(let i=0;i<16;i++)iLead(t0+i*s16,mtof2(r+12+arp[i%8]),s16*.8,.03,'square');return B;}
const RG_CH=[[43,[55,59,62]],[48,[55,60,64]],[50,[54,57,62]],[48,[55,60,64]]];
function musReggae(t0,bar){const B=2.4,e=B/8,[r,ch]=RG_CH[bar%4];iKick(t0+4*e,.45);iSnare(t0+4*e,.1);for(let i=0;i<8;i++)iHat(t0+i*e,.02);
 for(const k of [1,3,5,7])for(const m of ch)iPluck(t0+k*e,mtof2(m),e*.4,.04,'square');const bl=[r,r,r+7,r+5,r+3,r,r-2,r];for(let i=0;i<8;i++)if(i!==1&&i!==5)iBass(t0+i*e,mtof2(r-12+[0,0,7,5,3,0,-2,0][i]),e*.9,.24);return B;}
const LF_CH=[[50,[53,57,60,64]],[45,[52,55,60,64]],[43,[53,57,59,64]],[48,[52,55,59,62]]];
function musLofi(t0,bar){const B=3.2,q=B/4,[r,ch]=LF_CH[bar%4];iKick(t0,.32);iKick(t0+q*2.5,.25);iSnare(t0+q,.09);iSnare(t0+q*3,.09);for(let i=0;i<8;i++)iHat(t0+i*q/2+(i%2?.04:0),.018);iNoise(t0,3000,.3,B,.006);
 for(const m of ch)iEP(t0+rand(0,.03),mtof2(m)*1.003,B*.95,.03);iPluck(t0,mtof2(r-12),B*.6,.15,'sine');return B;}
function musMetal(t0,bar){const B=1.6,s16=B/16,r=[40,40,43,38][bar%4];for(let i=0;i<16;i++){iKick(t0+i*s16,.32);if(i%4!==3)iGuitar(t0+i*s16,[mtof2(r),mtof2(r+7)],s16*.85,.08);}iSnare(t0+4*s16,.2);iSnare(t0+12*s16,.2);iHat(t0,.06,true);
 if(bar%4===3){iHonk(t0+8*s16,.8,.5);iHonk(t0+12*s16,.7,.5);}else if(bar%2)iHonk(t0+12*s16,1,.35);return B;}
const MUSIC={rock:musRock,hiphop:musHipHop,jazz:musJazz,electro:musElectro,reggae:musReggae,lofi:musLofi,metal:musMetal};
const DJ={rock:['KRCK 101.5. Classic rock. Classic. Rock. That’s all we know.','That was a song. Here’s another one. Rock on, Westhaven.'],
 hiphop:['WBRD 97.3, The Flock. Shout out to the goose on Elm Street. You know who you are.','The Flock. Westhaven’s number one hip-hop station. Westhaven’s only hip-hop station.'],
 jazz:['KJAZ 88.5. That was... something in B flat. Probably.','You’re listening to KJAZ. Please hold your applause until the end of the solo. The solo has no end.'],
 electro:['WAVE 106.9. The drop is coming. It’s always coming.','WAVE. Non-stop beats until the Mayor makes us stop.'],
 reggae:['KYAH 92.7. Irie vibes for the whole pond.','KYAH. Slow down, Westhaven. Even the goose is slowing down. No he isn’t.'],
 lofi:['LOFI 77.7. Beats to peck to. Stay hydrated.','Lo-fi beats for studying, relaxing, and committing light vandalism.'],
 metal:['WHNK 66.6. HONKCORE. TURN IT UP.','THAT WAS “TALONS OF THE POND” BY BEAKSPLITTER. NEXT UP: MORE HONKING.']};
function newsChime(t0){[[76,0],[72,.22],[79,.44]].forEach(([m,d])=>iEP(t0+d,mtof2(m),1.2,.07));return .9;}

/* =====================================================================
   WEATHER & SEASONS · rain, storms, fog, snow (and snow-geese),
   a 48-day year with four seasons, holidays
   ===================================================================== */
const YEAR=48;const SEASONS=['Fall','Winter','Spring','Summer'];
const seasonI=()=>Math.floor((((G.day-1)%YEAR)+YEAR)%YEAR/12);const seasonName=()=>SEASONS[seasonI()];const yday=()=>(((G.day-1)%YEAR)+YEAR)%YEAR+1;
const HOLI={6:'halloween',11:'thanksgiving',21:'christmas',24:'newyear',30:'regatta',40:'fourth'};const holiday=()=>HOLI[yday()]||null;
const HOLIN={halloween:'Halloween',thanksgiving:'Thanksgiving',christmas:'Christmas',newyear:'New Year’s Eve',regatta:'Westhaven Regatta',fourth:'Fourth of July'};
const WXP={Fall:[['clear',.35],['overcast',.25],['rain',.25],['storm',.05],['fog',.1]],Winter:[['clear',.25],['overcast',.25],['snow',.45],['fog',.05]],Spring:[['clear',.35],['overcast',.2],['rain',.3],['storm',.1],['fog',.05]],Summer:[['clear',.6],['overcast',.15],['rain',.1],['storm',.15]]};
const WXWORD={clear:'CLEAR',overcast:'OVERCAST',rain:'RAIN',storm:'STORMS',fog:'FOG',snow:'SNOW'};
const WX={kind:'clear',next:'clear',cloud:0,rain:0,snow:0,fog:0,cover:0,wet:0,left:240,flash:0,thunderT:0,season:-1,holi:null,lastDay:-1,fogBase:null};
function wxWord(){return WXWORD[WX.kind]||'CLEAR';}
function wxReport(){const hi={Fall:54,Winter:31,Spring:61,Summer:84}[seasonName()];const w={clear:'Clear skies',overcast:'Cloudy',rain:'Rain on and off',storm:'Thunderstorms likely',fog:'Patchy fog',snow:'Snow, accumulating'}[WX.kind];return `${w}. High of ${hi}.`;}
function wxGrip(){return 1-.22*WX.wet-.3*Math.min(1,WX.cover*1.2);}
function wxPick(){let r=Math.random();for(const [k,p] of WXP[seasonName()]){r-=p;if(r<=0)return k;}return 'clear';}
function wxSet(k,quiet){WX.kind=k;WX.left=rand(200,420);if(!quiet&&G.started&&!INSIDE&&!G.prison){const t={rain:'<em>Rain.</em>',storm:'<em>Thunderstorm.</em>',snow:'<em>Snow.</em>',fog:'<em>Fog.</em>'}[k];if(t)toast(t+({rain:'People are getting out umbrellas.',storm:'Stay away from tall things.',snow:'It’s starting to stick.',fog:'Visibility is low.'}[k]));}}
/* --- particles --- */
const RAINN=1600,SNOWN=1400,WXR=38;
const RAIN=(()=>{const g=new THREE.BufferGeometry();const a=new Float32Array(RAINN*6);for(let i=0;i<RAINN;i++){const x=rand(-WXR,WXR),y=rand(0,26),z=rand(-WXR,WXR);a.set([x,y,z,x+.04,y-.55,z],i*6);}g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:0xd6e4f0,transparent:true,opacity:.0,depthWrite:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m;})();
const SNOW=(()=>{const g=new THREE.BufferGeometry();const a=new Float32Array(SNOWN*3);for(let i=0;i<SNOWN;i++)a.set([rand(-WXR,WXR),rand(0,26),rand(-WXR,WXR)],i*3);g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.13,transparent:true,opacity:0,depthWrite:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m;})();
/* --- ground, foliage, snow cover --- */
const SEAS={ground:null,groundCol:null,fol:[],snowPlane:null};
function seasInit(){if(SEAS.ground!==null)return;let best=null,ba=0;scene.traverse(o=>{if(!o.isMesh||o.geometry.type!=='PlaneGeometry')return;const p=o.geometry.parameters;const a=p.width*p.height;if(a>ba&&Math.abs(o.position.x)<200){ba=a;best=o;}});SEAS.ground=best||false;
 if(best){SEAS.groundCol=best.material.color.clone();const p=best.geometry.parameters;const sp=new THREE.Mesh(new THREE.PlaneGeometry(p.width,p.height),new THREE.MeshStandardMaterial({color:0xf4f7fb,roughness:.92,transparent:true,opacity:0,depthWrite:false}));sp.rotation.x=-Math.PI/2;sp.position.set(best.position.x,best.position.y+.035,best.position.z);sp.receiveShadow=true;sp.renderOrder=1;sp.visible=false;scene.add(sp);SEAS.snowPlane=sp;}
 const seen=new Set();scene.traverse(o=>{if(!o.isMesh||Math.abs(o.position.x)>400)return;const t=o.geometry.type;if(t!=='IcosahedronGeometry'&&t!=='DodecahedronGeometry'&&t!=='ConeGeometry')return;const m=o.material;if(!m||!m.color||seen.has(m))return;const c=m.color;if(!(c.g>c.r*1.05&&c.g>c.b*1.05))return;seen.add(m);SEAS.fol.push({m,base:c.clone(),h:hashStr(m.uuid)%3});});}
const FALLC=[col(0xc2521a),col(0xd8962a),col(0x9e2a14)],SPRC=col(0x5fbf3a),BLOSS=col(0xf2b8c6),WINC=col(0x3d4a3a),SNOWC=col(0xf4f7fb);
function seasApply(dt){if(!SEAS.ground)return;const s=seasonName();const k=Math.min(1,dt*.6);
 for(const f of SEAS.fol){const tgt=f.base.clone();if(s==='Fall')tgt.lerp(FALLC[f.h],.78);else if(s==='Winter'){tgt.lerp(WINC,.5);tgt.lerp(SNOWC,Math.min(.6,WX.cover*.7));}else if(s==='Spring'){tgt.lerp(f.h===0?BLOSS:SPRC,f.h===0?.55:.35);}f.m.color.lerp(tgt,k);}
 const gc=SEAS.groundCol.clone();if(s==='Fall')gc.multiply(col(0xfff0d8));if(s==='Winter')gc.multiply(col(0xdfe6e8));if(s==='Summer')gc.multiply(col(0xfffae6));gc.multiplyScalar(1-.18*WX.wet);SEAS.ground.material.color.lerp(gc,k);
 const sp=SEAS.snowPlane;sp.visible=WX.cover>.01;sp.material.opacity=Math.min(.9,WX.cover);}
/* --- umbrellas --- */
const UMB_C=[0x1f3b73,0xb03030,0x2e2e2e,0x2f7a4a,0xd6a019,0x6b3fa0];
function umbFor(n){if(n.umb)return n.umb;const g=new THREE.Group();const c=new THREE.Mesh(new THREE.ConeGeometry(.62,.28,10,1,true),new THREE.MeshStandardMaterial({color:UMB_C[hashStr(n.id||n.name||'u')%UMB_C.length],roughness:.6,side:THREE.DoubleSide}));c.position.y=.62;c.castShadow=true;g.add(c);cyl(.012,.012,.8,M(0x222222),0,.25,0,g,5);g.position.set(.18,1.6,.08);n.h.g.add(g);g.visible=false;n.umb=g;return g;}
/* --- snow-geese --- */
const SNOWG=[];let SGBUILD=null;
function snowGoose(x,z,stage){const g=new THREE.Group();g.position.set(x,0,z);const w=M(0xf4f7fb,{roughness:.95});sph(.42,w,0,.38,0,g);if(stage>=2){sph(.3,w,0,.78,.1,g);cyl(.09,.11,.5,w,0,1.1,.2,g,8);}if(stage>=3){sph(.16,w,0,1.38,.26,g);const b=new THREE.Mesh(new THREE.ConeGeometry(.06,.22,8),M(0xe07a1f));b.rotation.x=Math.PI/2;b.position.set(0,1.36,.47);g.add(b);for(const s of [-1,1])sph(.025,M(0x111111),s*.07,1.43,.38,g);}g.traverse(o=>{if(o.isMesh)o.castShadow=true;});scene.add(g);return g;}
function snowPeck(){if(WX.cover<.35||DRV.car||INSIDE||G.prison)return false;if(BENCH)return false;
 if(SGBUILD&&dist(goose.pos,SGBUILD)<1.6){scene.remove(SGBUILD.g);SGBUILD.stage++;SGBUILD.g=snowGoose(SGBUILD.x,SGBUILD.z,SGBUILD.stage);goose.peckT=.3;sNoise(goose.pos,{len:.2,type:'lowpass',f:900,vol:.3});
  if(SGBUILD.stage>=3){SNOWG.push(SGBUILD);SGBUILD=null;chaos(6,'Built a snow-goose',goose.pos);G.followers+=40;toast('<em>Snow-goose.</em>It looks like you. It’s a little unsettling.');const kid=NPCS.find(n=>n.role==='kid'&&n.active!==false&&dist(n.pos,goose.pos)<25);if(kid){kid.sayCD=0;sayText(kid,'Mom. Mom. Look.',true);}}else toast(`<em>Snow-goose</em>${['','Base done. Peck it again to add the body.','Body done. Peck it again for the head.'][SGBUILD.stage]}`);return true;}
 const f=fwd();const x=goose.pos.x+f.x*1.1,z=goose.pos.z+f.z*1.1;if(SNOWG.length>=8)return false;if(!onWalkOrLawn(x,z))return false;SGBUILD={x,z,stage:1,g:snowGoose(x,z,1)};goose.peckT=.3;sNoise(goose.pos,{len:.2,type:'lowpass',f:900,vol:.3});toast('<em>Snow-goose</em>You rolled a snowball. Peck it again to keep building.');return true;}
function onWalkOrLawn(x,z){return !onRoad(x,z)&&!CL.some(c=>c.h>0&&x>c.x0-.4&&x<c.x1+.4&&z>c.z0-.4&&z<c.z1+.4);}
/* --- holidays --- */
const HOL={props:[],lights:[],nestLights:0,did:{}};
function holClear(){for(const p of HOL.props)scene.remove(p);HOL.props.length=0;for(const n of NPCS)if(n.costume){n.h.g.remove(n.costume);n.costume=null;}}
function frontOf(h){return {x:h.x,z:h.z-Math.sign(h.z)*4.6};}
function rowHouses(){return HOUSES.filter(h=>Math.abs(Math.abs(h.z)-42)<1.2||Math.abs(Math.abs(h.z)-40)<1.2);}
function holSetup(){holClear();HOL.lights.length=0;const h=holiday();
 if(h==='halloween'){for(const ho of rowHouses()){const f=frontOf(ho);const g=new THREE.Group();g.position.set(f.x+1.6,0,f.z-Math.sign(ho.z)*.6);const p=sph(.24,M(0xe06a10,{roughness:.6}),0,.24,0,g);p.scale.y=.82;cyl(.03,.03,.1,M(0x4a3a1a),0,.47,0,g,5);const face=new THREE.Mesh(new THREE.PlaneGeometry(.22,.12),new THREE.MeshBasicMaterial({color:0xffc24a}));face.position.set(0,.24,-Math.sign(ho.z)*.245);face.rotation.y=ho.z>0?Math.PI:0;g.add(face);scene.add(g);HOL.props.push(g);}
  NPCS.forEach((n,i)=>{if(n.active===false||i%3)return;const c=i%2?(()=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.26,.5,10),M(0x161616));m.position.y=2.05;return m;})():(()=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.42,1.5,12,1,true),new THREE.MeshStandardMaterial({color:0xf2f2f2,side:THREE.DoubleSide,roughness:.9}));m.position.y=1.35;return m;})();n.h.g.add(c);n.costume=c;});post('Westhaven Neighbors (Admin)','Trick-or-treating is 6 to 8 PM. Porch light on means candy.');}
 if(h==='christmas'||yday()>=17&&yday()<=24){const cols=[0xff3b3b,0x3bff6b,0x3b8bff,0xffd23b];for(const ho of rowHouses()){const f=frontOf(ho);const g=new THREE.Group();g.position.set(f.x,3.05,f.z);const bulbs=[];for(let i=0;i<14;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.06,6,5),new THREE.MeshStandardMaterial({color:cols[i%4],emissive:cols[i%4],emissiveIntensity:1.4}));b.position.set(-3.9+i*.6,-Math.abs(Math.sin(i*.9))*.12,0);g.add(b);bulbs.push(b);}scene.add(g);HOL.props.push(g);HOL.lights.push({g,ho,f,bulbs,taken:false});}}
 if(h==='thanksgiving')post('Westhaven Gazette','Grocers report record turkey sales ahead of Thanksgiving.');
 if(h==='christmas')post('St. Brendan’s Parish','Christmas services at 10 AM and midnight.');
 if(h==='newyear'||h==='fourth')post('City of Westhaven',h==='fourth'?'Fireworks over the pond at 9:30 PM.':'Fireworks over the pond at midnight.');
 if(h==='regatta')post('Westhaven Yacht Club','The 41st Westhaven Regatta is today. Spectators are asked to stay out of the water.');
 if(h)setTimeout(()=>toast(`<em>${HOLIN[h]}</em>${{halloween:'Trick-or-treating tonight, 6 to 8.',thanksgiving:'Most of the town is having turkey.',christmas:'Merry Christmas.',newyear:'Fireworks at midnight.',regatta:'Boats on the pond today.',fourth:'Fireworks over the pond at 9:30.'}[h]}`),2500);}
function lightsPeck(){if(DRV.car||INSIDE)return false;for(const L of HOL.lights){if(L.taken)continue;if(Math.abs(goose.pos.x-L.f.x)<4.2&&Math.abs(goose.pos.z-L.f.z)<2.4){L.taken=true;scene.remove(L.g);goose.peckT=.3;HOL.nestLights++;SAVE.xmasLights=(SAVE.xmasLights||0)+1;nestLightsBuild();chaos(10,'Stole a strand of Christmas lights',goose.pos);toast(`<em>Christmas lights.</em>You pull down the whole strand. It’s strung around your nest now (${HOL.nestLights}).`);if(HOL.nestLights===3)setTimeout(()=>post('Westhaven Neighbors (Admin)','Several homes on our street are missing their Christmas lights. If you have information, please message me.'),1500);return true;}}return false;}
let NESTL=null;function nestLightsBuild(){if(NESTL)scene.remove(NESTL);NESTL=new THREE.Group();const n=Math.min(60,HOL.nestLights*14);const cols=[0xff3b3b,0x3bff6b,0x3b8bff,0xffd23b];for(let i=0;i<n;i++){const a=i/n*Math.PI*2*Math.max(1,HOL.nestLights/2),r=2.1+(i%14)*.02;const b=new THREE.Mesh(new THREE.SphereGeometry(.06,6,5),new THREE.MeshStandardMaterial({color:cols[i%4],emissive:cols[i%4],emissiveIntensity:1.4}));b.position.set(NEST.x+Math.cos(a)*r,.35+Math.floor(i/14)*.12,NEST.z+Math.sin(a)*r);NESTL.add(b);}scene.add(NESTL);}
/* trick-or-treat + thanksgiving dinner */
function holTalk(){const h=holiday();if(h==='halloween'&&G.time>=18&&G.time<20&&onFoot()){const nd=nearDoorOf();if(nd&&nd[1]==='door'&&nd[0].kind==='house'){const k='tt:'+nd[0].id;if(HOL.did[k]===G.day){showDlg(nd[0].name,'The porch light is off now.',[]);return true;}HOL.did[k]=G.day;const outfit=SAVE.found.includes('robbermask')&&EQ('robbermask')?'“Ooh. A burglar. Very scary.”':EQ('tuxedo')?'“Look at you. Very fancy.”':'“Great costume. What are you supposed to be?”';const f=fwd();addObj(pick(['donuts','cake']),'Fun-size candy',goose.pos.x+f.x,.4,goose.pos.z+f.z,'none',{food:true});sTone(null,880,1100,.12,'triangle',.08);showDlg(nd[0].name,`Someone opens the door with a bowl of candy. ${outfit} They drop a fun-size bar in front of you.`,[]);return true;}}return false;}
function holUpdate(dt){const h=holiday();
 if(h==='thanksgiving'&&INSIDE&&INSIDE.kind==='house'&&G.time>=16&&HOL.did['tg:'+INSIDE.id]!==G.day){HOL.did['tg:'+INSIDE.id]=G.day;showDlg(INSIDE.name,'The family is at the table. There is a turkey in the middle of it. They see you. Nobody says anything. Someone slowly covers the turkey with a napkin.',[['Leave',()=>{}]]);}
 for(const L of HOL.lights)L.bulbs.forEach((b,i)=>b.material.emissiveIntensity=(G.time>17||G.time<7)?(1+Math.sin(G.t*3+i)*.6):.3);
 if(NESTL)NESTL.children.forEach((b,i)=>b.material.emissiveIntensity=(G.time>17||G.time<7)?(1+Math.sin(G.t*2.5+i*.7)*.6):.25);
 if((h==='newyear'&&(G.time>=23.95||G.time<.6)&&yday()===24)||(h==='fourth'&&G.time>=21.5&&G.time<23)){if(Math.random()<dt*1.6)firework();}
 fwUpdate(dt);}
const FW=[];function firework(){const c=pick([0xff4040,0x40ff70,0x4080ff,0xffd040,0xff60ff,0xffffff]);const x=POND?POND.x+rand(-25,25):rand(-30,30),z=POND?POND.z+rand(-25,25):rand(-30,30),y=rand(28,40);const n=90;const g=new THREE.BufferGeometry();const a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([x,y,z],i*3);g.setAttribute('position',new THREE.BufferAttribute(a,3));const m=new THREE.Points(g,new THREE.PointsMaterial({color:c,size:1.3,transparent:true,opacity:1,depthWrite:false,blending:THREE.AdditiveBlending}));m.frustumCulled=false;scene.add(m);const v=[];for(let i=0;i<n;i++){const t=Math.random()*Math.PI*2,p=Math.acos(rand(-1,1)),s=rand(7,11);v.push([Math.sin(p)*Math.cos(t)*s,Math.cos(p)*s,Math.sin(p)*Math.sin(t)*s]);}FW.push({m,v,t:0});const d=Math.hypot(x-goose.pos.x,z-goose.pos.z);setTimeout(()=>{if(AC)sNoise(null,{len:.6,type:'lowpass',f:220,vol:Math.min(.8,30/(d+10))});},Math.min(1500,d*3));}
function fwUpdate(dt){for(let i=FW.length-1;i>=0;i--){const f=FW[i];f.t+=dt;const a=f.m.geometry.attributes.position.array;for(let j=0;j<f.v.length;j++){f.v[j][1]-=6*dt;a[j*3]+=f.v[j][0]*dt;a[j*3+1]+=f.v[j][1]*dt;a[j*3+2]+=f.v[j][2]*dt;f.v[j][0]*=.97;f.v[j][2]*=.97;}f.m.geometry.attributes.position.needsUpdate=true;f.m.material.opacity=Math.max(0,1-f.t/2.2);if(f.t>2.2){scene.remove(f.m);FW.splice(i,1);}}}
/* --- rain sound --- */
let RAINSND=null;function rainSound(v){if(!AC)return;if(!RAINSND){const s=AC.createBufferSource();s.buffer=nBuf2();s.loop=true;const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=2400;const g=AC.createGain();g.gain.value=0;s.connect(f);f.connect(g);g.connect(master);s.start();RAINSND=g;}RAINSND.gain.setTargetAtTime(v,AC.currentTime,.4);}
function thunder(){WX.flash=1;const d=rand(.4,2.5);setTimeout(()=>{if(AC)sNoise(null,{len:2.4,type:'lowpass',f:140,vol:.75});},d*1000);}
/* --- per-frame --- */
function wxUpdate(dt){if(!G.started)return;seasInit();
 if(WX.lastDay!==G.day){WX.lastDay=G.day;const si=seasonI();if(si!==WX.season){const first=WX.season<0;WX.season=si;if(!first){toast(`<em>${seasonName()}</em>${{Fall:'The leaves are turning.',Winter:'It’s getting cold.',Spring:'Everything is blooming.',Summer:'It’s going to be a hot one.'}[seasonName()]}`);post('Westhaven Gazette',`${seasonName()} is here.`);}}holSetup();}
 WX.left-=dt;if(WX.left<=0){wxSet(G.day<=1&&G.time<14?'clear':wxPick());}
 const K=WX.kind,tg={cloud:{clear:0,overcast:.7,rain:.85,storm:1,fog:.5,snow:.75}[K],rain:K==='rain'?.7:K==='storm'?1:0,snow:K==='snow'?1:0,fog:K==='fog'?1:K==='rain'||K==='storm'?.35:K==='snow'?.45:0};const r=Math.min(1,dt*.12);for(const k in tg)WX[k]+=(tg[k]-WX[k])*r;
 const outdoors=!INSIDE&&!G.prison;WX.wet=clamp(WX.wet+(WX.rain>.2?dt*.03:-dt*.006),0,1);WX.cover=clamp(WX.cover+(WX.snow>.3?dt*.006:-(seasonName()==='Winter'?.0008:.006)*dt),0,1);
 if(WX.flash>0)WX.flash=Math.max(0,WX.flash-dt*5);
 if(WX.fogBase===null)WX.fogBase={n:scene.fog.near,f:scene.fog.far};scene.fog.near=WX.fogBase.n*(1-.85*WX.fog);scene.fog.far=WX.fogBase.f*(1-.78*WX.fog);
 if(K==='storm'&&outdoors&&WX.rain>.6&&Math.random()<dt*.06)thunder();
 // particles follow the camera
 const cx=camera.position.x,cz=camera.position.z;RAIN.visible=outdoors&&WX.rain>.03;SNOW.visible=outdoors&&WX.snow>.03;
 if(RAIN.visible){RAIN.material.opacity=Math.min(.9,.95*WX.rain);const a=RAIN.geometry.attributes.position.array;const fall=26*dt;for(let i=0;i<RAINN;i++){const o=i*6;a[o+1]-=fall;a[o+4]-=fall;if(a[o+1]<0){const x=cx+rand(-WXR,WXR),z=cz+rand(-WXR,WXR),y=rand(18,26);a[o]=x;a[o+1]=y;a[o+2]=z;a[o+3]=x+.04;a[o+4]=y-.55;a[o+5]=z;}else if(Math.abs(a[o]-cx)>WXR||Math.abs(a[o+2]-cz)>WXR){a[o]=cx+rand(-WXR,WXR);a[o+2]=cz+rand(-WXR,WXR);a[o+3]=a[o]+.04;a[o+5]=a[o+2];}}RAIN.geometry.attributes.position.needsUpdate=true;if(Math.random()<dt*WX.rain*6)ripple(goose.pos.x+rand(-8,8),goose.pos.z+rand(-8,8),.25);}
 if(SNOW.visible){SNOW.material.opacity=.9*WX.snow;const a=SNOW.geometry.attributes.position.array;for(let i=0;i<SNOWN;i++){const o=i*3;a[o+1]-=1.6*dt;a[o]+=Math.sin(G.t*.7+i)*.4*dt;if(a[o+1]<0||Math.abs(a[o]-cx)>WXR||Math.abs(a[o+2]-cz)>WXR){a[o]=cx+rand(-WXR,WXR);a[o+1]=rand(14,24);a[o+2]=cz+rand(-WXR,WXR);}}SNOW.geometry.attributes.position.needsUpdate=true;}
 rainSound(outdoors?Math.max(WX.rain*.35,0):(WX.rain*.08));
 seasApply(dt);
 // people
 const umb=WX.rain>.3&&outdoors;for(const n of NPCS){if(n.active===false||!n.h)continue;if(umb&&!['police','acofficer','jogger','kid'].includes(n.role)&&n.state!=='hurt'&&n.state!=='slip'){umbFor(n).visible=true;}else if(n.umb)n.umb.visible=false;
  if((WX.wet>.3||WX.cover>.4)&&n.state==='chase'&&Math.random()<dt*.12*(WX.wet+WX.cover)){slip(n);}}
 // the goose likes rain
 if(outdoors&&WX.rain>.3&&!DRV.car){LF.hyg=Math.min(100,LF.hyg+dt*.5);}
 // snow-geese melt
 if(WX.cover<.15&&SNOWG.length){for(const s of SNOWG)scene.remove(s.g);SNOWG.length=0;if(SGBUILD){scene.remove(SGBUILD.g);SGBUILD=null;}}
 holUpdate(dt);}
function wxPeck(){return lightsPeck()||snowPeck();}
function wxPrompt(){if(!onFoot())return null;for(const L of HOL.lights)if(!L.taken&&Math.abs(goose.pos.x-L.f.x)<4.2&&Math.abs(goose.pos.z-L.f.z)<2.4)return '<span class="kbd">Click</span> Pull down the Christmas lights';if(SGBUILD&&dist(goose.pos,SGBUILD)<1.6)return '<span class="kbd">Click</span> Keep building the snow-goose';if(WX.cover>=.35&&!BENCH)return null;
 if(holiday()==='halloween'&&G.time>=18&&G.time<20){const nd=nearDoorOf();if(nd&&nd[1]==='door'&&nd[0].kind==='house')return '<span class="kbd">T</span> Trick-or-treat';}return null;}

/* sky & light: runs right after timeUpdate each frame */
function wxLight(){if(!G.started)return;const c=WX.cloud;if(c>.01){sun.intensity*=1-.65*c;hemi.intensity*=1-.25*c;skyU.top.value.lerp(col(0x8d949c),c*.7);skyU.bot.value.lerp(col(0xa9b0b6),c*.6);scene.fog.color.lerp(col(0x8d949c),c*.5);}if(WX.flash>0)hemi.intensity+=WX.flash*2.5;}

/* =====================================================================
   BUILD MODE · rearrange the nest's furniture on a grid (B near the nest)
   ===================================================================== */
const MOVABLE=['washer','table','coffee','tv','portrait','sign','speaker','stove','paper'];
const FNAME={washer:'Washer & dryer',table:'Dining table',coffee:'Coffee table',tv:'TV',portrait:'Family portrait',sign:'Wall sign',speaker:'Smart speaker',stove:'Range & oven',paper:'Newspaper stand'};
const LOTR=10;
function furnPivot(id){const g=FURN[id];if(!g||!g.isObject3D||g.userData.c0)return;const bb=new THREE.Box3().setFromObject(g);if(bb.isEmpty())return;const c=bb.getCenter(new THREE.Vector3());c.y=0;for(const ch of g.children){ch.position.sub(c);ch.userData.x0=ch.position.x;}g.position.copy(c);g.userData.c0={x:c.x,z:c.z};}
function rotXZ(dx,dz,r){for(let k=0;k<((r%4)+4)%4;k++){const t=dx;dx=dz;dz=-t;}return [dx,dz];}
function furnLay(id){if(!SAVE.flay)SAVE.flay={};const g=FURN[id];if(!g||!g.userData||!g.userData.c0)return null;return SAVE.flay[id]||{x:g.userData.c0.x,z:g.userData.c0.z,r:0};}
function furnApply(id){const g=FURN[id];const L=furnLay(id);if(!L)return;g.position.set(L.x,0,L.z);g.rotation.y=L.r*Math.PI/2;const c0=g.userData.c0;
 CLG.dirty=true;(FCOL[id]||[]).forEach((c,i)=>{const o=FCOL0[id][i];const a=rotXZ(o.x0-c0.x,o.z0-c0.z,L.r),b=rotXZ(o.x1-c0.x,o.z1-c0.z,L.r);c.x0=L.x+Math.min(a[0],b[0]);c.x1=L.x+Math.max(a[0],b[0]);c.z0=L.z+Math.min(a[1],b[1]);c.z1=L.z+Math.max(a[1],b[1]);});
 if(id==='coffee'&&FURN.mug){const p=FPP('coffee',-2,3);FURN.mug.position.x=p[0];FURN.mug.position.z=p[1];FURN.mug.rotation.y=L.r*Math.PI/2;}}
/* where an original nest-relative point of a piece of furniture is now */
function FPP(id,ax,az){const g=FURN[id];const L=furnLay(id);if(!L)return [NX(ax),NZ(az)];const c0=g.userData.c0;const d=rotXZ(NX(ax)-c0.x,NZ(az)-c0.z,L.r);return [L.x+d[0],L.z+d[1]];}
const FPX=(id,a,b)=>FPP(id,a,b)[0],FPZ=(id,a,b)=>FPP(id,a,b)[1];
/* --- mode --- */
const FB={on:false,sel:null,list:[],backup:null,grid:null,helper:null,ok:true};
function fbItems(){return MOVABLE.filter(id=>SAVE.furn.includes(id)&&FURN[id]&&FURN[id].userData.c0);}
function fbCan(){return onFoot()&&dist(goose.pos,NEST)<12&&fbItems().length>0;}
function fbEnter(){if(!fbCan())return false;FB.on=true;FB.list=fbItems();FB.backup=JSON.parse(JSON.stringify(SAVE.flay));FB.sel=FB.list[0];
 if(!FB.grid){FB.grid=new THREE.GridHelper(LOTR*2,LOTR*4,0xffffff,0xffffff);FB.grid.material.transparent=true;FB.grid.material.opacity=.4;FB.grid.material.depthWrite=false;scene.add(FB.grid);}FB.grid.position.set(FO.x,.05,FO.z);FB.grid.visible=true;
 FB.cam={pitch:cam.pitch,pos:goose.pos.clone()};goose.pos.set(FO.x,goose.pos.y,FO.z);cam.pitch=.85;fbUI();sTone(null,520,700,.12,'triangle',.08);return true;}
function fbExit(save){FB.on=false;if(!save){SAVE.flay=FB.backup;for(const id of FB.list)furnApply(id);}persist();if(FB.grid)FB.grid.visible=false;if(FB.helper){scene.remove(FB.helper);FB.helper=null;}cam.pitch=FB.cam?FB.cam.pitch:cam.pitch;G.cut=0;fbUI();if(save)toast('<em>Saved.</em>The furniture is where you put it.');}
function fbValid(id){const g=FURN[id];const L=furnLay(id);if(Math.hypot(L.x-FO.x,L.z-FO.z)>LOTR-.5)return false;if(Math.hypot(L.x-FO.x,L.z-FO.z)<2)return false;
 for(const c of FCOL[id]||[])for(const other of FB.list){if(other===id)continue;for(const d of FCOL[other]||[])if(c.x0<d.x1-.02&&c.x1>d.x0+.02&&c.z0<d.z1-.02&&c.z1>d.z0+.02)return false;}return true;}
function fbMove(dx,dz,dr){const id=FB.sel;if(!id)return;const L=Object.assign({},furnLay(id));const step=.5;L.x=Math.round((L.x+dx*step)*2)/2;L.z=Math.round((L.z+dz*step)*2)/2;L.r=((L.r+dr)%4+4)%4;SAVE.flay[id]=L;furnApply(id);sTone(null,900,880,.03,'square',.03);fbUI();}
function fbMoveTo(x,z){const id=FB.sel;if(!id)return;const L=Object.assign({},furnLay(id));L.x=Math.round(x*2)/2;L.z=Math.round(z*2)/2;SAVE.flay[id]=L;furnApply(id);fbUI();}
function fbKey(code){if(!FB.on){if(code==='KeyB'&&fbCan())return fbEnter();return false;}
 // movement is relative to the camera
 const f=V(Math.sin(cam.yaw),0,Math.cos(cam.yaw)),r=V(Math.cos(cam.yaw),0,-Math.sin(cam.yaw));const mv=(a,b)=>{const x=a*r.x+b*f.x,z=a*r.z+b*f.z;if(Math.abs(x)>Math.abs(z))fbMove(-Math.sign(x),0,0);else fbMove(0,-Math.sign(z),0);};
 if(code==='KeyW'||code==='ArrowUp')mv(0,-1);else if(code==='KeyS'||code==='ArrowDown')mv(0,1);else if(code==='KeyA'||code==='ArrowLeft')mv(-1,0);else if(code==='KeyD'||code==='ArrowRight')mv(1,0);
 else if(code==='KeyQ')fbMove(0,0,1);else if(code==='KeyE'||code==='KeyR')fbMove(0,0,-1);
 else if(code==='Tab'){const i=FB.list.indexOf(FB.sel);FB.sel=FB.list[(i+1)%FB.list.length];fbUI();}
 else if(code==='Enter'||code==='KeyB'){if(!FB.list.every(fbValid)){toast('<em>Can’t place that there.</em>Something is overlapping or outside the lot.','bad');return true;}fbExit(true);}
 else if(code==='Escape')fbExit(false);
 else if(code==='KeyX'){if(FB.sel){delete SAVE.flay[FB.sel];furnApply(FB.sel);fbUI();}}
 return true;}
function fbRay(e){const rc=canvas.getBoundingClientRect();const m=new THREE.Vector2(((e.clientX-rc.left)/rc.width)*2-1,-((e.clientY-rc.top)/rc.height)*2+1);const ray=new THREE.Raycaster();ray.setFromCamera(m,camera);return ray;}
function fbClick(e){if(!FB.on||e.button!==0)return false;const ray=fbRay(e);const objs=FB.list.map(id=>FURN[id]);const hit=ray.intersectObjects(objs,true)[0];
 if(hit){let o=hit.object;while(o&&!FB.list.some(id=>FURN[id]===o))o=o.parent;const id=FB.list.find(id=>FURN[id]===o);if(id&&id!==FB.sel){FB.sel=id;fbUI();sTone(null,700,700,.04,'triangle',.05);return true;}}
 const p=new THREE.Vector3();if(ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),p)&&Math.hypot(p.x-FO.x,p.z-FO.z)<LOTR)fbMoveTo(p.x,p.z);return true;}
function fbUI(){const e=sbEl('fbui','position:fixed;left:50%;bottom:20px;transform:translateX(-50%);padding:10px 16px;border-radius:12px;background:rgba(18,20,26,.9);color:#eee;font:600 13px Inter,Arial;z-index:61;display:none;text-align:center;max-width:640px');
 if(!FB.on){e.style.display='none';return;}e.style.display='block';const ok=FB.sel?fbValid(FB.sel):true;FB.ok=ok;
 e.innerHTML=`<div style="color:#f2c230;letter-spacing:.08em;font-size:11px">BUILD MODE</div><div style="margin:4px 0 6px">${esc(FNAME[FB.sel]||'')} ${ok?'':'<span style="color:#ff7a7a">· can’t go here</span>'}</div><div style="font-weight:400;color:#bbb;line-height:1.6"><b>Click</b> an item to select it, click the ground to move it · <b>WASD</b> nudge · <b>Q/E</b> rotate · <b>Tab</b> next item · <b>X</b> reset item · <b>Enter</b> save · <b>Esc</b> cancel</div>`;}
function fbUpdate(dt){if(!FB.on)return;G.cut=Math.max(G.cut,.05);goose.speed=0;const g=FB.sel&&FURN[FB.sel];if(!g)return;if(!FB.helper){FB.helper=new THREE.BoxHelper(g,0x7ed97e);scene.add(FB.helper);}FB.helper.setFromObject(g);FB.helper.material.color.set(FB.ok?0x7ed97e:0xff5a5a);
 cam.pitch=lerp(cam.pitch,.85,Math.min(1,dt*4));}

/* =====================================================================
   DAY ONE · the first hour introduces one system at a time
   ===================================================================== */
const D1F={honk:0,h0:null,start:null,shopNote:0};
const D1=[
 {t:'Take a walk',d:'WASD to walk, Shift to sprint. You live in a nest on the west bank of the pond.',done:()=>D1F.start&&Math.hypot(goose.pos.x-D1F.start.x,goose.pos.z-D1F.start.z)>8},
 {t:'Honk at someone',d:'Q to honk. Get close enough that they take it personally.',done:()=>D1F.honk},
 {t:'Eat something',d:'You’re hungry. Pick food up with E, eat it with R. Benches, picnic tables and the market all have food.',on:()=>{LF.hunger=Math.min(LF.hunger,35);D1F.h0=LF.hunger;},done:()=>D1F.h0!==null&&LF.hunger>D1F.h0+8},
 {t:'Collect 10 bread',d:'Animals pay in bread. You get it by causing trouble.',done:()=>SAVE.bread>=10},
 {t:'Go shopping',d:'Walk into Feathers & Threads, on the east side of town, and look around.',done:()=>INSIDE&&INSIDE.kind==='shop',after:()=>toast('<em>Cash only.</em>Human stores don’t take bread. You’ll need a job.')},
 {t:'Get a job',d:'Gus at the Burger Barn drive-thru window is hiring. Press T at the window and work one shift.',done:()=>SAVE.shiftsN>=1},
 {t:'Buy a phone',d:'Vic at the Pawn & Loan sells burner phones for $35. Press T near him.',done:()=>!!SAVE.phone},
 {t:'Call Rocco',d:'Press P to use your phone. Rocco can open things you can’t.',done:()=>ROCCO.follow},
 {t:'Go to bed',d:'Walk home to your nest and press Z.',done:()=>goose.sleep}];
function d1Active(){return (SAVE.tut||0)<D1.length;}
function d1Start(){if(SAVE.tut===undefined){const veteran=(SAVE.shiftsN||0)>0||SAVE.cash>0||(SAVE.found||[]).length>4;SAVE.tut=veteran?99:0;}if(!d1Active())return;D1F.start=goose.pos.clone();const s=D1[SAVE.tut];if(s.on)s.on();toast(`<em>Day One · ${s.t}</em>${s.d}`);}
function d1Update(){if(!G.started||!d1Active()||G.prison)return;if(SAVE.tut===undefined)return;if(!D1F.start)D1F.start=goose.pos.clone();const s=D1[SAVE.tut];if(s.on&&!s._on){s._on=1;if(D1F.h0===null||SAVE.tut===2)s.on();}
 if(s.done()){if(s.after)s.after();SAVE.tut++;persist();sTone(null,700,1050,.2,'triangle',.1);if(SAVE.tut>=D1.length){d1Finish();return;}const n=D1[SAVE.tut];if(n.on){n._on=1;n.on();}setTimeout(()=>toast(`<em>Day One · ${n.t}</em>${n.d}`),s.after?2600:900);}}
function d1Finish(){toast('<em>Day One.</em>Done. Gerald at the Pawn & Loan has more work, if you want it.');setTimeout(()=>post('Westhaven Gazette','The Burger Barn on Route 9 has hired a new crew member.'),3000);}
function d1Skip(){SAVE.tut=99;persist();toast('<em>Day One</em>Skipped.');}
window.__skipDayOne=()=>{d1Skip();try{renderSBTab();}catch(e){}};
function d1Text(){if(!d1Active()||SAVE.tut===undefined)return null;const s=D1[SAVE.tut];return `<span style="color:#f2c230">DAY ONE · ${SAVE.tut+1}/${D1.length}</span> &nbsp;<b>${esc(s.t)}.</b> ${esc(s.d)}`;}
function d1Map(b){if(!d1Active()||SAVE.tut===undefined)return;const k=SAVE.tut;
 if(k===4)b(THREADS.door.x,THREADS.door.z,'!','#f2c230');
 if(k===5)b(WINDOW.x,WINDOW.z,'!','#f2c230');if(k===6)b(PAWN.door.x,PAWN.door.z,'!','#f2c230');if(k===8)b(NEST.x,NEST.z,'!','#f2c230');}

/* =====================================================================
   DRESSING ROOM · full-screen wardrobe: browse, preview on the goose,
   equip, save outfits. Doubles as the Feathers & Threads fitting room.
   ===================================================================== */
const WR={on:false,shop:false,cat:1,sel:0,yaw:0,h0:0,committed:null,light:null,drag:null,naming:-1,keep:null};
const WRCATS=[['outfits','Outfits'],['head','Head'],['eyes','Face'],['neck','Neck'],['body','Body'],['back','Back'],['feet','Feet'],['feathers','Feathers']];
const OUTNAMES=['The Commuter','The Arraignment','The Brunch','The Getaway','Business Casual','The Deposition','Sunday Best','The Alibi','The Parole Hearing','Casual Friday','The Open House','The Closing','The Character Witness','The Quarterly Review'];
function wrOutfits(){if(!SAVE.outfits)SAVE.outfits=[];return SAVE.outfits;}
function wrShopRaw(id){const s=SHOPWEAR.find(x=>x[0]===id);return s?s[1]:null;}
function wrShopPrice(id){const s=wrShopRaw(id);return s===null?null:priceOf(s);}
function wrRows(){const cat=WRCATS[WR.cat][0];
 if(cat==='outfits')return [{kind:'save',name:'Save current outfit'},...wrOutfits().map((o,i)=>({kind:'outfit',i,name:o.name,o}))];
 if(cat==='feathers')return FEATHER_OPTS.map(f=>({kind:'feather',id:f[0],name:f[1],own:fOwn(f),need:f[2]}));
 return WARD.filter(w=>w.slot===cat).map(w=>{const own=unlockedW(w.id);const price=WR.shop?wrShopPrice(w.id):null;return {kind:'item',w,id:w.id,name:w.name,own,price};}).sort((a,b)=>(b.own-a.own)||((b.price!==null)-(a.price!==null)));}
function wrHow(w){const m=MISSIONS.find(m=>m.reward===w.id);if(m)return 'Mission: '+m.name;const f=FOUND.find(f=>f[0]===w.id);if(f)return 'Lost & Found: '+f[4];if(wrShopPrice(w.id)!==null)return 'Sold at Feathers & Threads';return 'Somewhere in town';}
function wrSnapshot(){return {equip:Object.assign({},SAVE.equip),feather:SAVE.feather};}
function wrRestore(s){SAVE.equip=Object.assign({},s.equip);SAVE.feather=s.feather;applyLook();}
/* preview the highlighted row on the goose */
function wrPreview(){const r=wrRows()[WR.sel];wrRestore(WR.committed);if(!r)return;
 if(r.kind==='item'&&(r.own||r.price!==null)){for(const x of WARD)if(x.slot===r.w.slot)delete SAVE.equip[x.id];SAVE.equip[r.id]=true;applyLook();}
 else if(r.kind==='feather'&&r.own){SAVE.feather=r.id;applyLook();}
 else if(r.kind==='outfit'){SAVE.equip=Object.assign({},r.o.equip);for(const k of Object.keys(SAVE.equip))if(!unlockedW(k))delete SAVE.equip[k];SAVE.feather=r.o.feather||SAVE.feather;applyLook();}}
function wrAct(){const r=wrRows()[WR.sel];if(!r)return;
 if(r.kind==='save'){const o=wrOutfits();if(o.length>=12){toast('<em>Wardrobe</em>You can keep 12 outfits. Delete one first (X).','bad');return;}const used=new Set(o.map(x=>x.name));const nm=OUTNAMES.find(n=>!used.has(n))||('Outfit '+(o.length+1));o.push({name:nm,equip:Object.assign({},WR.committed.equip),feather:WR.committed.feather});persist();WR.sel=o.length;sTone(null,660,880,.12,'triangle',.08);wrRender();return;}
 if(r.kind==='item'){if(!r.own){if(r.price===null)return;if(!spendCash(wrShopRaw(r.id),'Paulette'))return;SAVE.found.push(r.id);qev('buy',{id:r.id});toast(`<em>Bought: ${esc(r.w.name)}</em>${esc(r.w.fx)}`);if(typeof PAULETTE!=='undefined'){PAULETTE.sayCD=0;sayText(PAULETTE,pick(['Stunning.','It suits you.','Good choice.']),true);}}
  const on=!WR.committed.equip[r.id];for(const x of WARD)if(x.slot===r.w.slot)delete WR.committed.equip[x.id];if(on)WR.committed.equip[r.id]=true;}
 else if(r.kind==='feather'){if(!r.own)return;WR.committed.feather=r.id;}
 else if(r.kind==='outfit'){const eq=Object.assign({},r.o.equip);for(const k of Object.keys(eq))if(!unlockedW(k))delete eq[k];WR.committed={equip:eq,feather:r.o.feather||WR.committed.feather};}
 wrRestore(WR.committed);persist();sTone(null,520,700,.08,'triangle',.07);wrPreview();wrRender();}
/* camera spot with room to stand back */
function wrPickHeading(){const p=goose.pos;let best=goose.h,bd=-1;for(let k=0;k<12;k++){const a=goose.h+k*Math.PI/6;let free=0;for(let d=.6;d<=2.6;d+=.4){const x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(CL.some(c=>c.h>.4&&x>c.x0-.15&&x<c.x1+.15&&z>c.z0-.15&&z<c.z1+.15))break;free=d;}if(free>bd+.01){bd=free;best=a;}if(free>=2.6)break;}return best;}
function wrCanOpen(){return G.started&&!G.paused&&!G.dlg&&!G.tab&&!DRV.car&&!G.prison&&!goose.swim&&!(G.cut>0)&&!FB.on&&!LOCK.on;}
function wrOpen(shop){if(WR.on||!wrCanOpen())return false;WR.on=true;WR.shop=!!shop;WR.cat=1;WR.sel=0;WR.yaw=0;WR.committed=wrSnapshot();standUp();
 WR.h0=wrPickHeading();goose.h=WR.h0;GZ.g.rotation.y=WR.h0;for(const k in keys)keys[k]=false;unlockPointer();
 if(!WR.light){WR.light=new THREE.PointLight(0xfff1dc,1.3,9);scene.add(WR.light);}WR.light.visible=true;
 const hud=$('hud');if(hud)hud.style.visibility='hidden';wrRender();sTone(null,440,560,.1,'triangle',.06);return true;}
function wrClose(){if(!WR.on)return;wrRestore(WR.committed);persist();WR.on=false;WR.naming=-1;camera.clearViewOffset();if(WR.light)WR.light.visible=false;const hud=$('hud');if(hud)hud.style.visibility='';const e=$('wrui');if(e)e.style.display='none';canvas.focus();}
function wrCam(dt){const t=V(goose.pos.x,goose.pos.y+.5,goose.pos.z);const f=V(Math.sin(WR.h0),0,Math.cos(WR.h0));camera.position.set(t.x+f.x*2.2,t.y+.28,t.z+f.z*2.2);camera.lookAt(t.x,t.y-.02,t.z);
 GZ.g.rotation.y=WR.h0+WR.yaw;GZ.g.position.set(goose.pos.x,goose.pos.y,goose.pos.z);if(!WR.drag)WR.yaw+=dt*.12;if(GLB.ok&&GLB.mixer)GLB.mixer.update(dt);
 WR.light.position.set(t.x+f.x*1.6+f.z*.8,t.y+1.4,t.z+f.z*1.6-f.x*.8);
 const w=innerWidth,h=innerHeight;camera.setViewOffset(w,h,-Math.min(w*.2,260),0,w,h);}
function wrKey(code){if(!WR.on){if(code==='KeyO')return wrOpen(INSIDE===THREADS);return false;}
 if(WR.naming>=0)return true;const n=wrRows().length;
 if(code==='KeyW'||code==='ArrowUp'){WR.sel=(WR.sel-1+n)%n;wrPreview();wrRender();}
 else if(code==='KeyS'||code==='ArrowDown'){WR.sel=(WR.sel+1)%n;wrPreview();wrRender();}
 else if(code==='KeyA'||code==='ArrowLeft'||code==='KeyQ'){WR.cat=(WR.cat-1+WRCATS.length)%WRCATS.length;WR.sel=0;wrPreview();wrRender();}
 else if(code==='KeyD'||code==='ArrowRight'||code==='KeyE'){WR.cat=(WR.cat+1)%WRCATS.length;WR.sel=0;wrPreview();wrRender();}
 else if(code==='Enter'||code==='Space')wrAct();
 else if(code==='KeyF'){WR.cat=0;WR.sel=0;wrAct();}
 else if(code==='KeyX'){const r=wrRows()[WR.sel];if(r&&r.kind==='outfit'){wrOutfits().splice(r.i,1);persist();WR.sel=Math.max(0,WR.sel-1);wrPreview();wrRender();}}
 else if(code==='KeyR'){const r=wrRows()[WR.sel];if(r&&r.kind==='outfit'){WR.naming=r.i;wrRender();}}
 else if(code==='Escape'||code==='KeyO'||code==='Backspace')wrClose();
 return true;}
const WRCSS=`#wrui{position:fixed;inset:0;z-index:70;pointer-events:none;font-family:Inter,system-ui,sans-serif;color:#eef1ee}
#wrui .wp{pointer-events:auto;position:absolute;left:24px;top:24px;bottom:24px;width:330px;display:flex;flex-direction:column}
#wrui .wt{margin:18px 18px 4px;font:400 34px Anton,Impact,sans-serif;letter-spacing:.02em;line-height:1}
#wrui .wsub{margin:0 18px 6px;font:700 11px Inter,sans-serif;letter-spacing:.1em;color:var(--bill2)}
#wrui .wc{display:flex;align-items:center;justify-content:space-between;margin:8px 16px 2px;font:600 13px Inter,sans-serif}
#wrui .wc b{font:400 20px Anton,Impact,sans-serif;letter-spacing:.02em;color:#fff}
#wrui .wc button{background:rgba(255,255,255,.06);border:1px solid var(--line);color:#dfe3e0;border-radius:8px;font:800 11px Inter,sans-serif;padding:3px 8px;cursor:pointer}
#wrui .wd{text-align:center;color:#7d867f;font-size:10px;letter-spacing:3px;margin-bottom:6px}
#wrui .wl{flex:1;overflow:auto;margin:0 12px;border-top:1px solid var(--line)}
#wrui .wr{display:flex;align-items:center;gap:8px;padding:8px 10px;margin:4px 0;border:1px solid transparent;border-radius:8px;background:rgba(255,255,255,.04);cursor:pointer;font:600 13.5px Inter,sans-serif}
#wrui .wr:hover{background:rgba(255,255,255,.08)}
#wrui .wr.sel{border-color:var(--bill);background:rgba(255,255,255,.1)}
#wrui .wr.lock{color:#6f7872;cursor:default;font-weight:500}
#wrui .wr .st{width:14px;color:var(--bill2)}
#wrui .wr .pr{margin-left:auto;font:700 12px Inter,sans-serif;color:#9fd49f}
#wrui .wr input{flex:1;background:rgba(0,0,0,.4);border:1px solid var(--bill);border-radius:6px;color:#fff;font:600 13.5px Inter,sans-serif;padding:2px 6px}
#wrui .wn{margin:6px 16px 0;text-align:right;color:#8a938c;font:600 11px Inter,sans-serif}
#wrui .wx{margin:10px 16px 18px;min-height:64px;border-top:1px solid var(--line);padding-top:10px;font:500 13px/1.45 Inter,sans-serif;color:#dfe3e0}
#wrui .wx em{font-style:normal;color:var(--bill2);font-weight:800}
#wrui .wh{position:absolute;right:24px;bottom:22px;display:flex;flex-direction:column;align-items:flex-end;gap:7px;padding:10px 14px;pointer-events:auto}
#wrui .wh button{background:none;border:none;color:#eef1ee;font:700 13px Inter,sans-serif;cursor:pointer;display:flex;align-items:center;gap:8px}
#wrui .wh button.dim{color:#6f7872;cursor:default}
#wrui .wtip{position:absolute;right:24px;top:22px;font:600 12px Inter,sans-serif;color:#dfe3e0;padding:6px 11px}`;
function wrRender(){let e=$('wrui');if(!e){const st=document.createElement('style');st.textContent=WRCSS;document.head.appendChild(st);e=document.createElement('div');e.id='wrui';document.body.appendChild(e);
  e.addEventListener('mousemove',ev=>{const row=ev.target.closest('.wr');if(!row||!WR.on||WR.naming>=0)return;const i=+row.dataset.i;if(i!==WR.sel&&!row.classList.contains('lock')){WR.sel=i;wrPreview();wrRender();}});
  e.addEventListener('click',ev=>{if(!WR.on)return;const b=ev.target.closest('[data-a]');if(b){const a=b.dataset.a;if(a==='prev')wrKey('KeyA');if(a==='next')wrKey('KeyD');if(a==='act')wrAct();if(a==='save')wrKey('KeyF');if(a==='back')wrClose();if(a==='del')wrKey('KeyX');if(a==='ren')wrKey('KeyR');return;}const row=ev.target.closest('.wr');if(row&&!row.classList.contains('lock')&&!ev.target.closest('input')){WR.sel=+row.dataset.i;wrPreview();wrAct();}});}
 if(!WR.on){e.style.display='none';return;}e.style.display='block';
 const rows=wrRows();WR.sel=Math.min(WR.sel,Math.max(0,rows.length-1));const cur=WR.committed;
 const isOn=r=>r.kind==='item'?!!cur.equip[r.id]:r.kind==='feather'?cur.feather===r.id:r.kind==='outfit'?JSON.stringify(Object.keys(r.o.equip).sort())===JSON.stringify(Object.keys(cur.equip).sort())&&(r.o.feather||cur.feather)===cur.feather:false;
 const list=rows.map((r,i)=>{const lock=(r.kind==='item'&&!r.own&&r.price===null)||(r.kind==='feather'&&!r.own);const nm=r.kind==='outfit'&&WR.naming===r.i?`<input id="wrname" maxlength="28" value="${esc(r.name)}">`:esc(r.name);
  return `<div class="wr${i===WR.sel?' sel':''}${lock?' lock':''}" data-i="${i}"><span class="st">${isOn(r)?'★':r.kind==='save'?'+':''}</span>${nm}${r.kind==='item'&&!r.own&&r.price!==null?`<span class="pr">$${r.price}</span>`:''}${lock?'<span class="pr" style="color:#6f7872">Locked</span>':''}</div>`;}).join('')||'<div class="wr lock">Nothing here yet.</div>';
 const r=rows[WR.sel];let desc='';
 if(r){if(r.kind==='item'){const dirty=SAVE.dirt&&SAVE.dirt[r.id];desc=`<em>${esc(r.w.name)}</em><br>${r.own||r.price!==null?esc(r.w.fx):'Not owned. '+esc(wrHow(r.w))+'.'}${dirty?'<br><span style="color:#e07a6a">Needs washing. It won’t do anything until it’s clean.</span>':''}${SAVE.shrunk&&SAVE.shrunk[r.id]?'<br>Shrank in the wash.':''}${SAVE.pinked&&SAVE.pinked[r.id]?'<br>Pink now.':''}`;}
  else if(r.kind==='feather')desc=r.own?`<em>${esc(r.name)}</em><br>Feather color.`:`<em>${esc(r.name)}</em><br>Finish ${r.need} missions to unlock.`;
  else if(r.kind==='outfit'){const it=Object.keys(r.o.equip).map(k=>(WARD.find(w=>w.id===k)||{name:k}).name);desc=`<em>${esc(r.name)}</em><br>${it.length?esc(it.join(', ')):'Nothing equipped.'}`;}
  else desc='Saves everything you’re wearing right now as an outfit you can switch back to.';}
 const ownedN=WARD.filter(w=>unlockedW(w.id)).length;
 const act=!r?'':r.kind==='save'?'Save':r.kind==='outfit'?'Wear outfit':r.kind==='item'&&!r.own&&r.price!==null?`Buy ($${r.price})`:isOn(r)?(r.kind==='item'?'Take off':'Equipped'):'Equip';
 const actDim=!r||(r.kind==='item'&&!r.own&&r.price===null)||(r.kind==='feather'&&!r.own);
 e.innerHTML=`<div class="wp panel"><div class="wt">${WR.shop?'Fitting room':'Wardrobe'}</div><div class="wsub">${WR.shop?'FEATHERS & THREADS':'TRY IT ON'}</div>
 <div class="wc"><button data-a="prev">◀ A</button><b>${WRCATS[WR.cat][1]}</b><button data-a="next">D ▶</button></div>
 <div class="wd">${WRCATS.map((c,i)=>i===WR.cat?'●':'·').join(' ')}</div>
 <div class="wl">${list}</div><div class="wn">${WR.shop?`$${SAVE.cash} cash`:`${ownedN} of ${WARD.length} items owned`}</div>
 <div class="wx">${desc}</div></div>
 <div class="wtip panel">Drag to turn</div>
 <div class="wh panel">${r&&r.kind==='outfit'?'<button data-a="ren">Rename <span class="kbd">R</span></button><button data-a="del">Delete <span class="kbd">X</span></button>':''}<button data-a="save">Save outfit <span class="kbd">F</span></button><button data-a="act" class="${actDim?'dim':''}">${act} <span class="kbd">Enter</span></button><button data-a="back">Back <span class="kbd">Esc</span></button></div>`;
 if(WR.naming>=0){const inp=$('wrname');if(inp){inp.focus();inp.select();inp.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter'||ev.key==='Escape'){if(ev.key==='Enter'&&inp.value.trim())wrOutfits()[WR.naming].name=inp.value.trim().slice(0,28);WR.naming=-1;persist();wrRender();}});}}}
/* drag to turn the goose */
canvas.addEventListener('pointerdown',e=>{if(!WR.on)return;WR.drag={x:e.clientX,yaw:WR.yaw};});
addEventListener('pointermove',e=>{if(!WR.on||!WR.drag)return;WR.yaw=WR.drag.yaw+(e.clientX-WR.drag.x)*.012;});
addEventListener('pointerup',()=>{WR.drag=null;});

/* =====================================================================
   INVENTORY · stash what you're holding, quick popup (I) to eat or
   take things back out. Saved between sessions.
   ===================================================================== */
const INV={open:false,items:[],loaded:false};
function invCap(){return EQ('backpack')?60:40;}
function invMaxMass(){return 5;}
/* the bag has no real size limit, but everything in it has weight: it slows you down, and metal things rattle */
const BAGMETAL=/^(wrench|trophy|toolbox|dumbbell|goldbar|paintcan|toaster|wateringcan|roadsign|chainsaw|soup|rake|megaphone|mic|jewelry|moneybag)$/;
function bagMass(){let m=0;for(const o of INV.items)m+=o.mass||.5;return m;}
function bagMul(){return clamp(1/(1+bagMass()*.09/skillMul('strength')),.45,1);}
function bagRattle(spd){let n=0;for(const o of INV.items)if(BAGMETAL.test(o.kind))n+=o.kind==='jewelry'||o.kind==='moneybag'?.4:1;if(!n||!AC)return;const v=Math.min(.16,.035*Math.sqrt(n))*clamp(spd/3,.5,1.4);
 for(let i=0;i<Math.min(3,Math.ceil(n));i++)sTone(goose.pos,rand(1400,3600),rand(900,2400),rand(.04,.09),Math.random()<.5?'square':'triangle',v*rand(.6,1));sNoise(goose.pos,{len:.05,type:'highpass',f:4000,vol:v*.8,a:.003});}
const BREADMEAL=2;
function breadEat(){if(SAVE.bread<BREADMEAL){toast('<em>No bread.</em>You need '+BREADMEAL+' bread for a meal.','bad');return false;}addBread(-BREADMEAL,'',true);lifeEat({kind:'bread'});goose.eatT=.6;sTone(goose.pos,300,220,.08,'triangle',.08);toast(`<em>Ate some bread.</em>${SAVE.bread} left in your bag.`);invRender();return true;}
function invRec(o){const r={kind:o.kind,name:o.name};for(const k of ['food','cash','paint','deco','product'])if(o[k]!==undefined&&o[k]!==false)r[k]=o[k];return r;}
function invLoad(){if(INV.loaded)return;INV.loaded=true;for(const r of (SAVE.inv||[])){try{const extra=Object.assign({},r);delete extra.kind;delete extra.name;const o=addObj(r.kind,r.name,goose.pos.x,-20,goose.pos.z,'none',extra);o.gone=true;o.stashed=true;o.mesh.visible=false;INV.items.push(o);}catch(e){}}}
function invSave(){SAVE.inv=INV.items.map(invRec);persist();}
function invStash(){const o=goose.holding;if(!o)return false;if(G.prison){toast('<em>Not here.</em>','bad');return false;}
 if(INV.items.length>=invCap()){toast(`<em>Bag full.</em>${invCap()} of ${invCap()}.`,'bad');return false;}
 if((o.mass||1)>invMaxMass()){toast(`<em>Too heavy.</em>The ${o.name.toLowerCase()} won’t go in your bag.`,'bad');return false;}
 goose.holding=null;o.heldBy=null;o.worn=false;o.gone=true;o.stashed=true;o.respawn=undefined;o.mesh.visible=false;INV.items.push(o);invSave();sTone(null,520,380,.08,'triangle',.07);if(!INV.open)toast(`<em>Put away.</em>${esc(o.name)}. Bag: ${bagMass().toFixed(1)} kg${bagMul()<.97?`, ${Math.round((1-bagMul())*100)}% slower`:''}. Press <span class="kbd">I</span> to open it.`);invRender();return true;}
function invTake(i,thenEat){const o=INV.items[i];if(!o)return;if(DRV.car){toast('<em>Not while driving.</em>','bad');return;}if(goose.holding&&!invStash())return;i=INV.items.indexOf(o);INV.items.splice(i,1);
 o.gone=false;o.stashed=false;o.mesh.visible=true;o.pos.copy(goose.pos);o.heldBy=goose;o.rest=false;o.worn=false;goose.holding=o;if(o.qid)sqGrab(o);sPop();invSave();if(thenEat)eat();invRender();}
function invToggle(){if(!INV.open&&!G.started)return false;INV.open=!INV.open;if(INV.open)unlockPointer();invRender();return true;}
function invKey(code){if(code==='KeyI'){if(!INV.open&&goose.holding&&!DRV.car&&!G.prison){INV.open=true;unlockPointer();invStash();invRender();return true;}return invToggle();}if(!INV.open)return false;
 if(code==='Escape'){INV.open=false;invRender();return true;}
 if(G.prison){if(code==='KeyR'){breadEat();return true;}return false;}
 if(code==='KeyE'){if(goose.holding)invStash();return true;}
 if(code==='KeyR'){breadEat();return true;}
 const m=code.match(/^Digit([1-9])$/);if(m){invTake(+m[1]-1);return true;}
 if(code==='Digit0'){invTake(9);return true;}
 return false;}
const INVCSS=`#invui{position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:65;width:min(620px,92vw);padding:12px 14px 14px;display:none;font-family:Inter,system-ui,sans-serif;color:#eef1ee}
#invui .ih{display:flex;align-items:baseline;gap:10px;margin-bottom:9px}
#invui .ih b{font:400 22px Anton,Impact,sans-serif;letter-spacing:.02em}
#invui .ih span{font:700 11px Inter,sans-serif;letter-spacing:.08em;color:var(--bill2)}
#invui .ih .x{margin-left:auto;font:600 11px Inter,sans-serif;color:#9aa39c;letter-spacing:0}
#invui .ig{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;max-height:46vh;overflow-y:auto}
#invui .is{position:relative;min-height:58px;border:1px solid var(--line);border-radius:9px;background:rgba(255,255,255,.05);padding:7px 8px 6px;font:700 12.5px Inter,sans-serif;cursor:pointer;display:flex;flex-direction:column;justify-content:space-between}
#invui .is:hover{border-color:var(--bill);background:rgba(255,255,255,.1)}
#invui .is.empty{cursor:default;color:#5f6862;font-weight:500;border-style:dashed}
#invui .is .n{position:absolute;right:6px;top:5px;font:800 10px Inter,sans-serif;color:#8a938c}
#invui .is .t{font:600 10.5px Inter,sans-serif;color:#9aa39c}
#invui .is .a{display:flex;gap:5px;margin-top:4px}
#invui .is button{background:rgba(0,0,0,.35);border:1px solid var(--line);border-radius:6px;color:#eef1ee;font:700 10.5px Inter,sans-serif;padding:2px 7px;cursor:pointer}
#invui .is button:hover{border-color:var(--bill)}
#invui .ip{margin-bottom:9px;display:flex;align-items:center;gap:8px;font:600 12.5px Inter,sans-serif;color:#dfe3e0}
#invui .ip button{background:rgba(255,255,255,.08);border:1px solid var(--bill);border-radius:8px;color:#fff;font:700 12px Inter,sans-serif;padding:4px 10px;cursor:pointer}`;
function invTag(o){if(o.kind==='wallet')return 'Wallet';if(o.kind==='moneybag')return 'Cash'+(o.cash?` · $${o.cash}`:'');if(o.food)return 'Food';if(o.deco)return 'Decoration';if(o.product)return 'Merchandise';return 'Item';}
function invRender(){let e=document.getElementById('invui');if(!e){const st=document.createElement('style');st.textContent=INVCSS;document.head.appendChild(st);e=document.createElement('div');e.id='invui';e.className='panel';document.body.appendChild(e);
  e.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.i;if(a==='take')invTake(i);if(a==='eat')invTake(i,true);if(a==='stash')invStash();if(a==='bread')breadEat();if(a==='close'){INV.open=false;invRender();}});}
 if(!INV.open){e.style.display='none';return;}e.style.display='block';if(G.prison){jailBagRender(e);return;}const cap=invCap();const h=goose.holding;
 const slots=[`<div class="is" style="border-color:#c98a3a"><span class="n">R</span><div>Bread · ${SAVE.bread}</div><div><div class="t">Emergency food · ${BREADMEAL} per meal</div><div class="a"><button data-a="bread">Eat</button></div></div></div>`];for(let i=0;i<Math.max(INV.items.length+1,7);i++){const o=INV.items[i];slots.push(o?`<div class="is" data-a="take" data-i="${i}"><span class="n">${i<9?i+1:i===9?0:''}</span><div>${esc(o.name)}</div><div><div class="t">${esc(invTag(o))}</div><div class="a"><button data-a="take" data-i="${i}">Hold</button>${o.food?`<button data-a="eat" data-i="${i}">Eat</button>`:''}</div></div></div>`:`<div class="is empty">Empty</div>`);}
 e.innerHTML=`<div class="ih"><b>Bag</b><span>${INV.items.length} ITEMS · ${bagMass().toFixed(1)} KG${bagMul()<.97?` · ${Math.round((1-bagMul())*100)}% SLOWER`:''}</span><span class="x"><span class="kbd">1</span>–<span class="kbd">${Math.min(cap,9)}</span> hold · <span class="kbd">I</span> close</span></div>${h?`<div class="ip">In your beak: <b>${esc(h.name)}</b><button data-a="stash">Put it away <span class="kbd">E</span></button></div>`:''}<div class="ig">${slots.join('')}</div>`;}
/* in jail you get a jail bag: only what you got inside. Your town bag and clothes wait at intake, and the jail bag is gone when you leave. */
const JAILITEM={spoon:'Dig behind the poster in your cell. Click the wall.',cutters:'Cut the soft spot in the east yard fence.',snack:'The Trash Pandas accept these.',phone:'Call your friends from town (talk to anyone and pick it).'};
function jailBagRender(e){const P=G.prison,its=Object.entries(P.inv).filter(([k,n])=>n>0&&JAILITEM[k]);
 const slots=[`<div class="is" style="border-color:#c98a3a"><span class="n">R</span><div>Bread · ${SAVE.bread}</div><div><div class="t">Money in here too · ${BREADMEAL} per meal</div><div class="a"><button data-a="bread">Eat</button></div></div></div>`];
 for(const [k,n] of its){const nm=(PRSHOP.find(x=>x[0]===k)||[k,k])[1];slots.push(`<div class="is"><span class="n"></span><div>${esc(nm)}${n>1?' ×'+n:''}</div><div><div class="t">${esc(JAILITEM[k])}</div></div></div>`);}
 if(!its.length)slots.push(`<div class="is"><span class="n"></span><div style="opacity:.6">Empty</div><div><div class="t">Weasel can get you things.</div></div></div>`);
 e.innerHTML=`<div class="ih"><b>Jail bag</b><span>YOUR TOWN STUFF IS AT INTAKE</span><span class="x"><span class="kbd">I</span> close</span></div><div class="ig">${slots.join('')}</div>`;}
function invUpdate(){if(!G.started)return;invLoad();if(INV.open&&WR.on){INV.open=false;invRender();}if(INV.open){const sig=(goose.holding?goose.holding.name:'')+'|'+INV.items.length+'|'+invCap()+'|'+SAVE.bread+'|'+(G.prison?JSON.stringify(G.prison.inv):'');if(sig!==INV.sig){INV.sig=sig;invRender();}}}

/* ---------- goose health ----------
   100 hp. Fire, cars, crashes and explosions hurt. It comes back slowly if you stay out of trouble, faster if you eat.
   At zero: GOOSED. You wake up at your nest, a vet bill lighter, and the police have lost interest. */
const HP={v:100,lastHit:-99,dead:false,deadT:0,why:''};
const GOOSEDLINES={car:['Hit by a car. The car is fine.','You lost a game of chicken. To a Buick.','Westhaven traffic: 1. Goose: 0.'],fire:['Well done. Medium-well, actually.','Turns out feathers are flammable.','You smell like a holiday dinner.'],
 boom:['You were the explosion’s closest friend.','You flew. Briefly. Not on purpose.','Somewhere, a car alarm is still going.'],crash:['Seatbelts exist. Thumbs would have helped.','You drove into something harder than you.','The airbag deployed. You do not fit an airbag.'],
 fight:['Tank sends his regards.','You honked at the wrong raccoon.','Prison is hard on a goose.'],other:['Goose down. Literally.','That’ll leave a mark.','Even geese have limits.']};
function hpEl(){let o=$('goosed');if(o)return o;const st=document.createElement('style');st.textContent=`#goosed{position:fixed;inset:0;z-index:90;display:none;align-items:center;justify-content:center;flex-direction:column;pointer-events:none;background:radial-gradient(ellipse at center,rgba(0,0,0,.05),rgba(0,0,0,.6))}
#goosed.on{display:flex}#goosed h1{font-family:Anton,Impact,sans-serif;font-size:clamp(64px,13vw,170px);color:#e0262b;letter-spacing:.04em;margin:0;text-shadow:0 4px 0 #2a0505,0 0 40px rgba(0,0,0,.7);transform:scale(1.25);opacity:0;transition:transform 1.2s cubic-bezier(.2,.8,.2,1),opacity .6s}
#goosed.in h1{transform:scale(1);opacity:1}#goosed p{color:#f3ece0;font:600 clamp(15px,1.8vw,22px) Inter,Arial;margin:6px 0 0;text-shadow:0 2px 6px #000;opacity:0;transition:opacity .8s .9s}#goosed.in p{opacity:1}
#hurtfx{position:fixed;inset:0;pointer-events:none;z-index:40;opacity:0;background:radial-gradient(ellipse at center,rgba(200,0,0,0) 45%,rgba(200,0,0,.55));transition:opacity .5s}
#hpbar i{background:#e0484b}#hpbar.low i{animation:hplow .8s infinite}@keyframes hplow{50%{opacity:.35}}
#c.goosed{filter:grayscale(.85) contrast(1.1) brightness(.85);transition:filter 1.2s}`;document.head.appendChild(st);
 o=document.createElement('div');o.id='goosed';o.innerHTML='<h1>GOOSED</h1><p id="goosedwhy"></p>';document.body.appendChild(o);const f=document.createElement('div');f.id='hurtfx';document.body.appendChild(f);return o;}
function hurtGoose(amt,why){if(HP.dead||!G.started||G.loading||amt<=0)return;amt/=skillMul('toughness');if(has('numb'))amt*=.6;qev('hurt',{s:amt});skXP('toughness',Math.min(3,amt*.12));if(EQ('hardhat'))amt*=.7;if(EQ('firehelmet')&&why==='fire')amt*=.3;if(EQ('bikehelmet')&&why==='crash')amt*=.6;
 HP.v=Math.max(0,HP.v-amt);HP.lastHit=G.t;hpEl();const f=$('hurtfx');f.style.transition='none';f.style.opacity=String(clamp(.25+amt/40,.3,1));void f.offsetWidth;f.style.transition='opacity .9s';f.style.opacity='0';
 if(amt>6)sTone(goose.pos,620,300,.12,'sawtooth',.06);if(HP.v<=0)goosed(why);}
function healGoose(n){if(HP.dead)return;HP.v=Math.min(100,HP.v+n);}
function goosed(why){HP.dead=true;HP.deadT=0;HP.why=why;const o=hpEl();$('goosedwhy').textContent=pick(GOOSEDLINES[why]||GOOSEDLINES.other);o.classList.add('on');void o.offsetWidth;o.classList.add('in');$('c').classList.add('goosed');
 if(DRV.car){const c=DRV.car;exitCar();if(!G.prison)gooseRagdoll(rand(-4,4),5,rand(-4,4));c.stopT=3;}else if(!goose.rag&&!G.prison)gooseRagdoll(rand(-2,2),2.5,rand(-2,2));
 if(goose.holding)dropHeld(true);G.cut=Math.max(G.cut||0,5.2);sTone(null,330,90,1.6,'sawtooth',.12);sTone(null,220,60,1.8,'triangle',.1,.15);SAVE.goosed=(SAVE.goosed||0)+1;}
function hpRespawn(){const o=$('goosed');o.classList.remove('in','on');$('c').classList.remove('goosed');HP.dead=false;HP.v=100;HP.lastHit=G.t;if(goose.rag)gooseRagEnd(false);
 goose.speed=0;goose.push.set(0,0,0);goose.vy=0;goose.air=false;goose.sit=false;goose.sleep=false;goose.swim=false;
 if(G.prison){const P=G.prison;goose.pos.set(PX+MYCELL.x+.6,0,PZ+MYCELL.z+.3);goose.h=Math.PI;P.served=Math.min(P.sentence,P.served);toast('<em>Infirmary.</em>The nurse is a badger. She was not gentle. You’re back in your cell.');return;}
 const bill=Math.min(SAVE.bread,Math.max(3,Math.min(60,Math.round(SAVE.bread*.1))));if(bill)addBread(-bill,'',true);
 for(const r of RESP.slice()){scene.remove(r.car.g);for(const m of r.crew)scene.remove(m.h.g);}RESP.length=0;HELI.on=false;HELI.g.visible=false;HELI.spot.intensity=0;HELI.cone.visible=false;
 if(INSIDE)exitInterior();G.menace=0;G.level=0;goose.pos.set(NEST.x+1.2,0,NEST.z);goose.h=Math.PI/2;cam.yaw=0;
 toast(`<em>Back at the nest.</em>Westhaven Animal Hospital patched you up. Vet bill: ${bill} bread. The police lost interest.`);post('Westhaven Animal Hospital','We treated a goose today. It bit the vet, the receptionist and the X-ray machine. It is doing fine.');}
function hpUpdate(dt){if(!G.started)return;hpEl();if(HP.dead){HP.deadT+=dt;if(HP.deadT>5)hpRespawn();}
 else if(G.t-HP.lastHit>6&&HP.v<100)HP.v=Math.min(100,HP.v+dt*(goose.sit||goose.sleep?6:2.5));
 const b=$('hpbar');if(b){b.firstChild.style.width=HP.v+'%';b.classList.toggle('low',HP.v<30&&!HP.dead);}}
function update(dt){G.t+=dt;G.rapidCD-=dt;hpUpdate(dt);if(G.cut>0)G.cut=Math.max(0,G.cut-dt);
 if(G.started)gooseUpdate(dt);
 gooseAnim(dt);stepUpdate(dt);
 if(G.prison){prisonUpdate(dt);}else{
 for(const n of NPCS){scheduleCheck(n,!n.blockId);if(n.fight&&n.town)brawlNPC(n,dt);else npcUpdate(n,dt);if(n.active===false)continue;n.lastSpd=n.spd;n.h.hop=n.hop;const seated=n.sit&&n.mode==='sit';const w0=n.route[n.ri];n.pos.y=seated?((w0&&w0[5])||0):Math.max(0,surfaceY(n.pos.x,n.pos.z,n.pos.y+.1));n.h.g.position.copy(n.pos);n.h.g.rotation.y=n.rot;if(n.rag)continue;ragPrep(n);animHuman(n.h,dt,n.mode,n.spd,G.t);if(n.fight&&n.town)brawlPose(n);if(n.ragBlend){ragBlendStep(n,dt);continue;}
  const gd=dist(n.pos,goose.pos);const watchR=G.level>=2||G.t-G.lastChaos<6?10+G.level*2:3.5;if(gd<watchR&&n.mode!=='sit'&&!goose.hidden){const rel=angD(n.rot,Math.atan2(goose.pos.x-n.pos.x,goose.pos.z-n.pos.z));n.h.head.rotation.y=lerp(n.h.head.rotation.y,clamp(rel,-1.1,1.1),.12);}else n.h.head.rotation.y*=.9;}
 townUpdate(dt);driversUpdate(dt);fireUpdate(dt);econTick(dt);wildUpdate(dt);questTick(dt);interiorsTick(dt);if(G.started){respUpdate(dt);heliUpdate(dt);}cowsUpdate(dt);farCull(dt);
 if(GZ.sirenL&&SAVE.equip.sirenhat){const fl=Math.sin(G.t*14)>0;GZ.sirenL[0].material.emissiveIntensity=fl?3:.2;GZ.sirenL[1].material.emissiveIntensity=fl?.2:3;}
 SLIPPY=OBJS.filter(o=>o.slippery&&!o.gone&&!o.heldBy&&o.pos.y<.25);
 dogUpdate(dt);carsUpdate(dt);birdsUpdate(dt);friendsUpdate(dt);treesUpdate(dt);hydUpdate(dt);boxesUpdate(dt);physUpdate(dt);}
 for(const o of OBJS)objUpdate(o,dt);
 lifeUpdate(dt);moneyUpdate(dt);sbUpdate(dt);wxUpdate(dt);wpUpdate(dt);
 // particles
 for(const f of FEATH){if(f.t<=0)continue;f.t-=dt;f.vel.y=Math.max(f.vel.y-3*dt,-.6);f.vel.x*=.98;f.vel.z*=.98;f.m.position.addScaledVector(f.vel,dt);f.m.rotation.set(G.t*3+f.t,G.t*2,G.t);if(f.m.position.y<.02){f.m.position.y=.02;f.vel.set(0,0,0);}if(f.t<=0)f.m.visible=false;}
 for(const r of RIPS){if(r.t<=0)continue;r.t-=dt;const k=1.4-r.t;r.m.scale.setScalar(.2+k*1.2*r.s);r.m.material.opacity=Math.max(0,r.t/1.4)*.5;}
 TX.water.offset.x+=dt*.01;TX.water.offset.y+=dt*.006;
 // doors
 let near=dist(goose.pos,{x:19,z:37})<3.5;for(const n of NPCS)if(n.active!==false&&dist(n.pos,{x:19,z:37})<3)near=true;
 for(const d of doorPanels){const tx=d.x0+(near?d.open:0);d.m.position.x=lerp(d.m.position.x,tx,1-Math.exp(-6*dt));}
 const op=Math.abs(doorPanels[0].m.position.x-doorPanels[0].x0)>1.5;doorCol.h=op?-1:8;if(near&&!G.doorWas){sTone(V(19,0,37),900,900,.05,'sine',.05);}G.doorWas=near;
 if(!G.started)return;
 if(G.prison){hudUpdate(dt);updBubbles(dt);timeUpdate(0);return;}
 // menace
 const quiet=G.t-G.lastChaos>6;if(AC&&LOOPS.engine){let best=0;for(const c of cars){const d=dist(c.pos,goose.pos);best=Math.max(best,clamp(1-d/22,0,1)*clamp(c.v/8,.25,1));}setLoop('engine',best*.55*1,.8+best*.4);
  const walking=!goose.air&&!goose.swim&&!goose.sit&&Math.abs(goose.speed)>.3;const grass=!onWalk(goose.pos.x,goose.pos.z)&&!onRoad(goose.pos.x,goose.pos.z)&&!goose.inStore&&goose.pos.y<.5;const sv=walking?clamp(Math.abs(goose.speed)/4,.25,.8):0;setLoop('steps_grass',0);setLoop('steps_hard',0);setLoop('chainsaw_idle',goose.holding&&goose.holding.kind==='chainsaw'&&!G.sawing?.45:0);}
 let decay=quiet?(1+G.level*.4)*(SAVE.nest>=2&&goose.sit&&Math.hypot(goose.pos.x-NEST.x,goose.pos.z-NEST.z)<2?2:1):0;if(goose.swim)decay+=1.8;if(goose.hidden)decay+=2.2;if(goose.sleep)decay+=3;if(DRV.car&&DRV.car.v<1&&inGarage(DRV.car.pos.x,DRV.car.pos.z))decay+=2.5;if(SAVE.fugitive&&EQ('jumpsuit'))decay*=.5;decay*=(EQ('shades')?1.5:1)*(EQ('halo')?1.25:1);G.menace=clamp(G.menace-decay*dt,0,MAXM);
 const lv=levelOf(G.menace);if(lv>G.level){toast(`<em>Menace up</em>${LEVELS[lv][1]}`,'bad');const lp=LVPOST[lv]||LVPOST_EXTRA[lv-6];if(!G.lvPosted[lv]&&lp){G.lvPosted[lv]=1;setTimeout(()=>post(lp[0],lp[1]),1200);}if(lv>=6)banner('MENACE LEVEL '+lv,LEVELS[lv][1],lv===6?'Westhaven PD is in pursuit.':lv===7?'The feds are here. And a helicopter.':'Everyone is coming. Everyone.');if(lv>=8)complete('mostwanted');}
 G.level=lv;G.maxLevel=Math.max(G.maxLevel,lv);
 if(lv>=5&&!P.legendArmed&&!SAVE.done.includes('legend')){P.legendArmed=true;banner('PUBLIC ENEMY NO. 1','The whole town knows you','Now cool off to Local Pest without getting caught.');}
 if(P.legendArmed&&lv<=1){P.legendArmed=false;complete('legend');}
 if((lv>=4||(lv>=3&&G.chadCalled))&&!DALE.active)spawnDale();
 if(P.honkSet.size&&G.t-P.honkT>120){P.honkSet.clear();}
 updBubbles(dt);hudUpdate(dt);timeUpdate(0);}
function frame(now){requestAnimationFrame(frame);const dt=Math.min(.05,(now-last)/1000);last=now;fpsTick((now-(frame.p||now))/1000||.016);frame.p=now;
 if(!G.paused&&!G.tab&&!G.dlg&&!G.loading&&!WR.on){update(dt);timeUpdate(G.started?dt:0);wxLight();}
 if(WR.on)wrCam(dt);else if(G.started)camUpdate(G.paused||G.tab?0:dt);else menuCam(dt);
 sky.position.copy(camera.position);renderer.render(scene,camera);}
applyNormalMaps();
timeUpdate(0);
$('loadnote').textContent='Desktop browser with keyboard and mouse recommended. Unlocks are saved in this browser.';
requestAnimationFrame(frame);
})();

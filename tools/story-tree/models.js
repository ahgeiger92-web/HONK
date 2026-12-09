/* Model studio: edit the game's goose, its townsfolk and its animals, and build props out of simple shapes.
   A model lives in the Story Tree's database as proj/model_<kind>_<id>:
   {model:1, name, base:{kind:'prop'|'goose'|'person'|'animal', id}, edits:{KEY:{p,r,s,c,h}}, adds:[{id,prim,parent,p,r,s,c,rough,metal,name}], price, desc}
   KEY is a node's path in the game's own model (child indices joined with '/'); the game uses the same paths (game/src/29z7-models.js).
   Townsfolk, the goose and animals come out of the game itself, loaded in a hidden frame (game/index.html?film), so every
   person in town can be opened and what the studio sees is what the game has. Props start from nothing.
   Export writes game/models.js; the game puts the edits on, and props go into the NESTIA catalog. */
(function(){
const HT=window.HT,esc=HT.esc;
const CDN3='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',EX='https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/';
const ld=src=>new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('Couldn’t load '+src));document.head.appendChild(s);});
let ready=null;function libs(){return ready||(ready=(async()=>{if(!window.THREE)await ld(CDN3);await Promise.all([['GLTFLoader','loaders'],['OrbitControls','controls'],['TransformControls','controls'],['GLTFExporter','exporters']].filter(([n])=>!THREE[n]).map(([n,d])=>ld(EX+d+'/'+n+'.js')));})());}
const PRIMS=[['box','▢ Box'],['sphere','◯ Sphere'],['cylinder','⬭ Cylinder'],['cone','△ Cone'],['torus','◎ Ring'],['capsule','💊 Capsule'],['wedge','◺ Wedge'],['plane','▱ Panel']];
const PAL=['#f4f1ea','#1a1a1a','#c0392b','#e67e22','#f2c230','#2e8b57','#2c5fa8','#9b59b6','#e84393','#8a6a4a','#5a3a2a','#9aa3ad'];
function geo(prim){const T=THREE;switch(prim){
 case 'sphere':return new T.SphereGeometry(.5,20,14);case 'cylinder':return new T.CylinderGeometry(.5,.5,1,20);case 'cone':return new T.ConeGeometry(.5,1,20);
 case 'torus':return new T.TorusGeometry(.4,.1,10,28);
 case 'capsule':{const pts=[];for(let i=0;i<=8;i++){const a=-Math.PI/2+i/8*Math.PI/2;pts.push(new T.Vector2(Math.cos(a)*.5,-.25+Math.sin(a)*.25));}for(let i=0;i<=8;i++){const a=i/8*Math.PI/2;pts.push(new T.Vector2(Math.cos(a)*.5,.25+Math.sin(a)*.25));}return new T.LatheGeometry(pts,20);}
 case 'wedge':{const s=new T.Shape();s.moveTo(-.5,-.5);s.lineTo(.5,-.5);s.lineTo(-.5,.5);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:1,bevelEnabled:false});g.translate(0,0,-.5);return g;}
 case 'plane':return new T.PlaneGeometry(1,1);default:return new T.BoxGeometry(1,1,1);}}
const r3=v=>v.map(x=>+x.toFixed(4));
const hex=c=>'#'+c.getHexString();

/* ---------- the game, in a hidden frame, as the source of every model that isn't a prop ---------- */
const GF={fr:null,p:null};
function game(){return GF.p||(GF.p=new Promise((res,rej)=>{const f=document.createElement('iframe');f.style.cssText='position:fixed;left:-4000px;top:0;width:640px;height:400px;border:0';f.src='game/index.html?film';document.body.appendChild(f);GF.fr=f;const t0=performance.now();
 const chk=()=>{let w=null;try{w=f.contentWindow;}catch(e){}if(w&&w.HONK_MODEL&&w.HONK_CUT&&w.HONK_CUT.ready()){res(w);return;}if(performance.now()-t0>90000){GF.p=null;f.remove();rej(new Error('The town didn’t load.'));return;}setTimeout(chk,500);};chk();}));}

/* ---------- state ---------- */
const S={el:null,M:null,id:null,base:null,orig:new Map(),addObj:new Map(),sel:null,undo:[],redo:[],list:null,snap:false,space:'local',busy:false};
const models=()=>HT.P.models||(HT.P.models={});
/* every node the game sent carries its path in the game (userData.k); a node the loader made up (the pieces of a mesh with several materials) goes by its parent's */
function keyOf(o){if(!S.base)return null;if(o===S.base)return '';for(let x=o;x&&x!==S.hold;x=x.parent){if(x.userData.addId)return null;if(x.userData.k!=null)return x.userData.k;}return null;}
/* what a colour goes on: the mesh itself, or the made-up pieces of a mesh of several materials */
function colMeshes(o){if(o.material&&o.material.color)return [o];return o.children.filter(c=>c.isMesh&&!c.userData.addId&&(c.userData.k==null||c.userData.k===o.userData.k)&&c.material&&c.material.color);}
function nodeAt(k){return !k?S.base:(S.byKey&&S.byKey.get(k))||null;}
function nameOf(o){if(o.userData.addId){const a=S.M.adds.find(a=>a.id===o.userData.addId);return (a&&a.name)||PRIMS.find(p=>p[0]===(a&&a.prim))?.[1].slice(2)||'Part';}return o.name&&!/^(mesh|object|node|group)(_?\d+)*(_instance_\d+)?$/i.test(o.name)?o.name:(o.isMesh?'piece':'group');}
const visibleNode=o=>o.name!=='__outline'&&o.name!=='__studio';

/* ---------- open, build, rebuild ---------- */
async function open(){await libs();if(!S.el)mk();S.el.classList.add('on');resize();libDraw();if(!S.M)pickProp();}
function close(){if(S.el)S.el.classList.remove('on');}
function mk(){const o=document.createElement('div');o.className='qp ms';o.innerHTML=`<style>
.ms .body{display:flex;min-height:0;flex:1}.ms .lib{width:220px;border-right:1px solid #333a44;overflow:auto;padding:10px;font-size:13px}.ms .lib h4{margin:12px 0 4px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#8b919a}
.ms .lib button.it{display:block;width:100%;text-align:left;background:#22272e;border:1px solid #333a44;color:#e9e6df;border-radius:6px;padding:5px 8px;margin:2px 0;cursor:pointer;font:inherit}.ms .lib button.it:hover{border-color:#ffd84d}.ms .lib button.it.on{border-color:#ffd84d;background:#3a3522}.ms .lib button.it small{color:#8b919a;margin-left:4px}
.ms .vp{flex:1;position:relative;min-width:0}.ms canvas{display:block;width:100%;height:100%}.ms .tb{position:absolute;left:8px;top:8px;display:flex;flex-wrap:wrap;gap:4px;max-width:calc(100% - 16px)}.ms .tb button{background:rgba(20,24,28,.85);border:1px solid #3a424c;color:#e9e6df;border-radius:6px;padding:4px 8px;font:600 12px Inter,Arial;cursor:pointer}.ms .tb button.on{background:#ffd84d;color:#111;border-color:#ffd84d}.ms .tb .sep{width:8px}
.ms .vp .msg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#c9ced6;font:600 15px Inter,Arial;pointer-events:none;text-align:center;padding:20px}.ms .vp .keys{position:absolute;left:8px;bottom:6px;color:#8b919a;font:500 11px Inter,Arial;pointer-events:none}
.ms .side{width:290px;border-left:1px solid #333a44;display:flex;flex-direction:column;min-height:0}.ms .tree{flex:1;overflow:auto;padding:8px;font:12px Inter,Arial;border-bottom:1px solid #333a44;min-height:120px}.ms .tree div{padding:2px 4px;border-radius:4px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ms .tree div:hover{background:#2a3038}.ms .tree div.on{background:#ffd84d;color:#111}.ms .tree div.add{color:#8fd06a}.ms .tree div.on.add{color:#111}.ms .tree div.ed::after{content:' ✎';color:#ffd84d}.ms .tree div.hid{opacity:.45}
.ms .insp{padding:10px;overflow:auto;max-height:52%;font-size:12px}.ms .insp .mrow{display:flex;align-items:center;gap:4px;margin:4px 0;justify-content:flex-start;flex-wrap:nowrap}.ms .insp .mrow>span{width:56px;flex:none;color:#8b919a}.ms .insp input[type=number]{width:62px;min-width:0;flex:1;background:#15181c;border:1px solid #333a44;color:#e9e6df;border-radius:4px;padding:3px}.ms .insp input[type=text],.ms .insp textarea{width:100%;background:#15181c;border:1px solid #333a44;color:#e9e6df;border-radius:4px;padding:4px}
.ms .msw{display:flex;flex-wrap:wrap;gap:3px;margin:4px 0;width:auto;height:auto;border-radius:0;background:none}.ms .msw i{width:18px;height:18px;border-radius:4px;border:1px solid #0006;cursor:pointer}
</style><header><b>🧱 Models</b><input id="msName" placeholder="Name" style="margin-left:10px;width:200px"><span class="hint" id="msSt" style="margin-left:8px"></span><span style="flex:1"></span>
<button class="b" data-m="undo" title="Ctrl+Z">↶</button><button class="b" data-m="redo" title="Ctrl+Y">↷</button><button class="b" data-m="glb" title="Download this model as a .glb file">⬇ .glb</button><button class="b y" data-m="export" title="Every edited model and prop, for the game">⬇ Export models.js</button><button class="b" data-m="close">Close</button></header>
<div class="body"><div class="lib"></div><div class="vp"><canvas></canvas><div class="tb"></div><div class="msg"></div><div class="keys">Click a part to select it · W move · E turn · R size · Q select · Del delete · Ctrl+D copy · M mirror · ↑ parent · F frame</div></div>
<div class="side"><div class="tree"></div><div class="insp"></div></div></div>`;document.body.appendChild(o);S.el=o;
 const T=THREE,cv=o.querySelector('canvas');const rd=new T.WebGLRenderer({canvas:cv,antialias:true});rd.setPixelRatio(Math.min(2,devicePixelRatio));rd.outputEncoding=T.sRGBEncoding;rd.shadowMap.enabled=true;rd.setClearColor(0x2a2f35);
 const sc=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.01,200);cam.position.set(2.2,1.8,3.2);
 sc.add(new T.HemisphereLight(0xdfe9ff,0x5a5040,.8));const sun=new T.DirectionalLight(0xfff3e0,1.05);sun.position.set(3,6,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);const sh=sun.shadow.camera;sh.left=sh.bottom=-3;sh.right=sh.top=3;sc.add(sun);const fill=new T.DirectionalLight(0xbfd4ff,.35);fill.position.set(-3,2,-2);sc.add(fill);
 const fl=new T.Mesh(new T.CircleGeometry(4,48),new T.MeshStandardMaterial({color:0x4a5560,roughness:1}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;sc.add(fl);const grid=new T.GridHelper(8,32,0x6a7480,0x3e4650);grid.position.y=.002;sc.add(grid);
 const ctl=new T.OrbitControls(cam,cv);ctl.enableDamping=true;ctl.target.set(0,.8,0);
 const tc=new T.TransformControls(cam,cv);tc.setSize(.8);tc.setSpace('local');sc.add(tc);tc.addEventListener('dragging-changed',e=>{ctl.enabled=!e.value;if(e.value)S.drag0=JSON.stringify(S.M);else{if(S.drag0&&S.drag0!==JSON.stringify(S.M)){S.undo.push(S.drag0);S.redo.length=0;save();}S.drag0=null;insp();treeDraw();}});
 tc.addEventListener('objectChange',()=>{const o2=S.sel;if(o2)record(o2);insp(true);});
 const hold=new T.Group();sc.add(hold);const box=new T.BoxHelper(undefined,0xffd84d);box.visible=false;sc.add(box);
 Object.assign(S,{rd,sc,cam,ctl,tc,hold,box,cv});
 const loop=()=>{if(S.el.classList.contains('on')){ctl.update();if(S.sel&&box.visible)box.setFromObject(S.sel);rd.render(sc,cam);}requestAnimationFrame(loop);};loop();
 addEventListener('resize',resize);
 /* toolbar */
 const tb=o.querySelector('.tb');tb.innerHTML=`<button data-t="select" title="Q">Select</button><button data-t="translate" class="on" title="W">Move</button><button data-t="rotate" title="E">Turn</button><button data-t="scale" title="R">Size</button><button data-m="space" title="Gizmo along the part's own axes or the world's">Local</button><button data-m="snap" title="Steps of 5 cm, 15° and 10%">Snap</button><span class="sep"></span>`+PRIMS.map(([k,n])=>`<button data-add="${k}">${n}</button>`).join('')+`<span class="sep"></span><button data-m="dup" title="Ctrl+D">Copy</button><button data-m="mirror" title="M: a copy on the other side">Mirror</button><button data-m="del" title="Delete">Delete</button><button data-m="frame" title="F">Frame</button>`;
 /* picking */
 const ray=new T.Raycaster(),mv=new T.Vector2();let down=null;
 cv.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
 cv.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>4||tc.dragging)return;down=null;const r=cv.getBoundingClientRect();mv.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mv,cam);
  const hits=ray.intersectObjects(hold.children,true).filter(h=>h.object.isMesh&&h.object.visible&&visibleNode(h.object)&&isShown(h.object));select(hits.length?hits[0].object:null);});
 o.addEventListener('click',onClick);o.addEventListener('input',onInput);o.addEventListener('change',onChange);
 document.addEventListener('keydown',onKey,true);}
function isUnder(o,p){for(let x=o.parent;x;x=x.parent)if(x===p)return true;return false;}
function isShown(o){while(o){if(!o.visible)return false;o=o.parent;}return true;}
function resize(){if(!S.rd)return;const v=S.el.querySelector('.vp'),w=v.clientWidth,h=v.clientHeight;if(!w||!h)return;S.rd.setSize(w,h,false);S.cam.aspect=w/h;S.cam.updateProjectionMatrix();}
function msg(t){S.el.querySelector('.vp .msg').textContent=t||'';}
function status(t){S.el.querySelector('#msSt').textContent=t||'';}

/* ---------- library ---------- */
async function libDraw(){const L=S.el.querySelector('.lib'),Ms=models(),props=Object.entries(Ms).filter(([,m])=>m.base.kind==='prop'),edited=Object.entries(Ms).filter(([,m])=>m.base.kind!=='prop');
 const it=(id,label,sub,on)=>`<button class="it${on?' on':''}" data-open="${esc(id)}">${esc(label)}${sub?`<small>${esc(sub)}</small>`:''}</button>`;
 let h=`<h4>Props</h4><button class="it" data-m="newprop">＋ New prop</button>`+props.map(([id,m])=>it(id,m.name||'Prop','',S.id===id)).join('');
 if(edited.length)h+=`<h4>Edited</h4>`+edited.map(([id,m])=>it(id,m.name||m.base.id,m.base.kind,S.id===id)).join('');
 h+=`<h4>From the game</h4>`;
 if(!S.list)h+=`<button class="it" data-m="town">Load the town’s models…</button><p class="hint">The goose, everyone in town and the animals come out of the game itself. It takes a little while the first time.</p>`;
 else{const q=(S.q||'').toLowerCase();h+=`<input id="msQ" placeholder="Find someone…" value="${esc(S.q||'')}" style="width:100%;margin:4px 0">`;
  if(S.list.goose&&(!q||'goose'.includes(q)))h+=it('goose:goose','The goose','',S.id==='model_goose_goose');
  h+=S.list.people.filter(p=>!q||p.name.toLowerCase().includes(q)).map(p=>it('person:'+p.id,p.name,p.role,S.id==='model_person_'+p.id)).join('');
  h+=`<h4>Animals</h4>`+S.list.animals.filter(a=>!q||a.name.toLowerCase().includes(q)).map(a=>it('animal:'+a.id,a.name,a.sp,S.id==='model_animal_'+a.id)).join('');}
 const sc=L.scrollTop;L.innerHTML=h;L.scrollTop=sc;}
async function town(){if(S.list)return;const L=S.el.querySelector('.lib');status('Loading the town…');msg('Loading the town… (the game is starting in the background)');try{const w=await game();S.list=w.HONK_MODEL.list();status('');msg(S.M?'':'Pick someone on the left.');libDraw();}catch(e){status('');msg('The town didn’t load. Try again.');}}

/* ---------- loading a model ---------- */
function pickProp(){const first=Object.entries(models()).find(([,m])=>m.base.kind==='prop');if(first)load(first[0]);else newProp();}
function newProp(){const id='model_prop_'+HT.uid('p');models()[id]={model:1,name:'New prop',base:{kind:'prop',id},edits:{},adds:[{id:HT.uid('a'),prim:'box',parent:'',p:[0,.5,0],r:[0,0,0],s:[1,1,1],c:'#c9a46a'}],price:20,desc:''};HT.commit(id);load(id);}
async function load(id,kindId){if(S.busy)return;let M=models()[id];
 if(!M&&kindId){const [kind,bid]=kindId.split(':');id='model_'+kind+'_'+bid;M=models()[id];if(!M){const nm=kind==='goose'?'The goose':((S.list&&(S.list[kind==='person'?'people':'animals']||[]).find(x=>x.id===bid))||{}).name||bid;M={model:1,name:nm,base:{kind,id:bid},edits:{},adds:[]};}}
 if(!M)return;S.busy=true;S.tc.detach();S.box.visible=false;S.sel=null;S.hold.clear();S.orig.clear();S.addObj.clear();S.undo=[];S.redo=[];S.id=id;S.M=JSON.parse(JSON.stringify(M));
 S.el.querySelector('#msName').value=S.M.name||'';libDraw();
 try{if(M.base.kind==='prop'){S.base=new THREE.Group();msg('');}
  else{msg('Loading '+(S.M.name||'')+'…');const w=await game();const ab=await w.HONK_MODEL.glb(M.base.kind,M.base.id);const u8=new Uint8Array(ab).slice();
   const gl=await new Promise((res,rej)=>new THREE.GLTFLoader().parse(u8.buffer,'',res,rej));S.base=gl.scene.children[0]||gl.scene;gl.scene.remove(S.base);msg('');}
  S.base.traverse(o=>{S.orig.set(o,{p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone(),c:o.material&&!Array.isArray(o.material)&&o.material.color?o.material.color.clone():null,v:o.visible&&!o.userData.hid});if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}if(!visibleNode(o))o.visible=false;
   if(o.isMesh&&o.material&&!Array.isArray(o.material))o.material=o.material.clone();});
  S.byKey=new Map();S.base.traverse(o=>{const k=o.userData.k;if(k&&!S.byKey.has(k))S.byKey.set(k,o);});S.hold.add(S.base);/* stand it on the floor and fit the view */const bb=new THREE.Box3().setFromObject(S.base);if(isFinite(bb.min.y))S.hold.position.y=-Math.min(0,bb.min.y);rebuild();frame();}
 catch(e){msg('Couldn’t load that model.');}
 S.busy=false;treeDraw();insp();}
/* put the base back as loaded, then lay the edits and the added parts on */
function rebuild(){const M=S.M;for(const [o,v] of S.orig){o.position.copy(v.p);o.quaternion.copy(v.q);o.scale.copy(v.s);if(v.c&&o.material&&o.material.color)o.material.color.copy(v.c);o.visible=visibleNode(o)&&v.v;}
 for(const k in M.edits){const o=nodeAt(k),e=M.edits[k];if(!o)continue;if(e.p)o.position.fromArray(e.p);if(e.r)o.rotation.set(e.r[0],e.r[1],e.r[2]);if(e.s)o.scale.fromArray(e.s);if(e.c)for(const m of colMeshes(o))m.material.color.set(e.c);if(e.h)o.visible=false;}
 const keep=new Set(M.adds.map(a=>a.id));for(const [id,o] of S.addObj)if(!keep.has(id)){o.parent&&o.parent.remove(o);S.addObj.delete(id);}
 for(const a of M.adds){let o=S.addObj.get(a.id);const par=nodeAt(a.parent||'')||S.base;if(!o||o.userData.prim!==a.prim){if(o)o.parent.remove(o);o=new THREE.Mesh(geo(a.prim),new THREE.MeshStandardMaterial({side:a.prim==='plane'?THREE.DoubleSide:THREE.FrontSide}));o.castShadow=o.receiveShadow=true;o.userData.addId=a.id;o.userData.prim=a.prim;S.addObj.set(a.id,o);}
  if(o.parent!==par)par.add(o);o.position.fromArray(a.p||[0,0,0]);const r=a.r||[0,0,0];o.rotation.set(r[0],r[1],r[2]);o.scale.fromArray(a.s||[1,1,1]);o.material.color.set(a.c||'#cccccc');o.material.roughness=a.rough==null?.7:a.rough;o.material.metalness=a.metal||0;o.visible=!a.h;}
 if(S.sel&&!S.sel.parent)S.sel=null;if(S.sel)S.tc.attach(S.sel);else S.tc.detach();S.box.visible=!!S.sel;}
function frame(){const o=S.sel||S.hold;const bb=new THREE.Box3().setFromObject(o);if(!isFinite(bb.min.x)){S.ctl.target.set(0,.5,0);return;}const c=bb.getCenter(new THREE.Vector3()),r=Math.max(.25,bb.getSize(new THREE.Vector3()).length()*.6);
 const d=S.cam.position.clone().sub(S.ctl.target).normalize();S.ctl.target.copy(c);S.cam.position.copy(c).addScaledVector(d,r/Math.tan(S.cam.fov*Math.PI/360));}

/* ---------- editing ---------- */
function addOf(o){return o&&o.userData.addId?S.M.adds.find(a=>a.id===o.userData.addId):null;}
/* write the selected thing's transform into the model: an added part keeps its own values, a game part gets an edit */
function record(o){const a=addOf(o);if(a){a.p=r3(o.position.toArray());a.r=r3([o.rotation.x,o.rotation.y,o.rotation.z]);a.s=r3(o.scale.toArray());return;}
 const k=keyOf(o);if(k==null||k==='')return;const e=S.M.edits[k]||(S.M.edits[k]={});e.p=r3(o.position.toArray());e.r=r3([o.rotation.x,o.rotation.y,o.rotation.z]);e.s=r3(o.scale.toArray());}
function change(fn){S.undo.push(JSON.stringify(S.M));if(S.undo.length>100)S.undo.shift();S.redo.length=0;fn();rebuild();save();treeDraw();insp();}
let saveT=0;function save(){clearTimeout(saveT);status('Unsaved');saveT=setTimeout(()=>{models()[S.id]=JSON.parse(JSON.stringify(S.M));HT.commit(S.id);status('Saved');libDraw();},500);}
function select(o){if(o&&!o.userData.addId&&o!==S.base){/* a made-up piece selects the part it belongs to */let x=o;while(x&&x!==S.base&&(x.userData.k==null||x.parent&&x.parent.userData.k===x.userData.k))x=x.parent;o=x;}if(o&&o===S.base&&S.M.base.kind!=='prop'){o=null;}S.sel=o||null;if(o){S.tc.attach(o);S.box.visible=true;}else{S.tc.detach();S.box.visible=false;}if(S.mode==='select')S.tc.detach();treeDraw();insp();}
function addPrim(prim){const sel=S.sel,a0=addOf(sel);/* a new part goes on whatever is selected: on its part of the body, or beside another added part */
 const parKey=a0?a0.parent:(sel?keyOf(sel):'');const par=nodeAt(parKey||'')||S.base;
 const bb=new THREE.Box3().setFromObject(sel||S.hold);let wc;if(isFinite(bb.min.x)){wc=bb.getCenter(new THREE.Vector3());if(sel)wc.y=bb.max.y+.12;}else{wc=sel?sel.getWorldPosition(new THREE.Vector3()):new THREE.Vector3(0,.5,0);if(sel)wc.y+=.12;}
 const lp=par.worldToLocal(wc.clone());const ws=new THREE.Vector3();par.getWorldScale(ws);const s=(S.M.base.kind==='prop'?.3:.12)/Math.max(1e-3,ws.x);
 const a={id:HT.uid('a'),prim,parent:parKey||'',p:r3(lp.toArray()),r:[0,0,0],s:r3([s,s,s]),c:PAL[(S.M.adds.length+3)%PAL.length]};
 change(()=>S.M.adds.push(a));select(S.addObj.get(a.id));}
function dup(mirror){const a=addOf(S.sel);if(!a){status(mirror?'Mirror works on added parts':'Copy works on added parts');return;}const b=JSON.parse(JSON.stringify(a));b.id=HT.uid('a');
 if(mirror){b.p[0]=-b.p[0];b.r=[b.r[0],-b.r[1],-b.r[2]];/* mirrored across the model's middle: the part's parent is mirrored too if it has an L/R twin */const pn=nodeAt(a.parent||'');if(pn&&/L$|R$|_L$|_R$/.test(pn.name)){const tw=S.base.getObjectByName(pn.name.replace(/L$/,'§').replace(/R$/,'L').replace(/§$/,'R'));if(tw){b.parent=keyOf(tw);}}}
 else{b.p[0]+=.15;}change(()=>S.M.adds.push(b));select(S.addObj.get(b.id));}
function del(){const a=addOf(S.sel);if(a){change(()=>{S.M.adds=S.M.adds.filter(x=>x.id!==a.id);});select(null);return;}const k=S.sel?keyOf(S.sel):null;if(k){change(()=>{const e=S.M.edits[k]||(S.M.edits[k]={});e.h=true;});select(null);status('Hidden. Show it again from the list on the right.');}}
function undo(){if(!S.undo.length)return;S.redo.push(JSON.stringify(S.M));S.M=JSON.parse(S.undo.pop());rebuild();save();treeDraw();insp();}
function redo(){if(!S.redo.length)return;S.undo.push(JSON.stringify(S.M));S.M=JSON.parse(S.redo.pop());rebuild();save();treeDraw();insp();}
function setMode(m){S.mode=m;S.el.querySelectorAll('.tb [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t===m));if(m==='select')S.tc.detach();else{S.tc.setMode(m);if(S.sel)S.tc.attach(S.sel);}}

/* ---------- the parts list and the inspector ---------- */
function treeDraw(){const T=S.el.querySelector('.tree');if(!S.base){T.innerHTML='';return;}const rows=[];
 const walk=(o,d)=>{if(o!==S.base&&!visibleNode(o))return;const a=addOf(o),k=a?null:keyOf(o),ed=k&&S.M.edits[k],hid=a?a.h:ed&&ed.h;
  if(o!==S.base||S.M.base.kind==='prop')rows.push(`<div class="${S.sel===o?'on ':''}${a?'add ':''}${ed?'ed ':''}${hid?'hid':''}" data-node="${a?'@'+a.id:k}" style="padding-left:${4+d*12}px">${a?'＋ ':o.isMesh?`<i style="display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:4px;background:${o.material&&o.material.color?hex(o.material.color):'#888'}"></i>`:'▸ '}${esc(o===S.base?'(whole prop)':nameOf(o))}${hid?' (hidden)':o.userData.hid?' (not worn)':''}</div>`);
  if(o.userData.hid&&!(S.sel&&(S.sel===o||isUnder(S.sel,o))))return;for(const c of o.children)walk(c,d+1);};walk(S.base,0);T.innerHTML=rows.join('')||'<p class="hint">Nothing yet. Add a shape from the toolbar.</p>';}
function insp(quick){const I=S.el.querySelector('.insp'),o=S.sel;if(!S.M){I.innerHTML='';return;}
 if(!o){I.innerHTML=S.M.base.kind==='prop'?`<div class="mrow"><span>Price</span><input type="number" id="msPrice" value="${S.M.price||20}" min="1"></div><div class="hint" style="margin:6px 0 2px">Catalog blurb</div><textarea id="msDesc" rows="3" placeholder="Solid oak. Mostly.">${esc(S.M.desc||'')}</textarea><p class="hint">Props go in the NESTIA catalog once you export them. Click a part to change it.</p><button class="b" data-m="delprop">Delete this prop</button>`
  :`<p class="hint">Click a part of ${esc(S.M.name||'the model')} to move, turn, resize, recolour or hide it. Add shapes from the toolbar: a hat goes on the head if the head is selected.</p>${Object.keys(S.M.edits).length||S.M.adds.length?'<button class="b" data-m="resetall">Undo every change to this model</button>':''}`;return;}
 const a=addOf(o),k=a?null:keyOf(o),deg=x=>+(x*180/Math.PI).toFixed(1);
 if(quick&&I.querySelector('[data-v="p0"]')){const set=(n,v)=>{const e=I.querySelector(`[data-v="${n}"]`);if(e&&document.activeElement!==e)e.value=v;};[0,1,2].forEach(i=>{set('p'+i,+o.position.getComponent(i).toFixed(3));set('r'+i,deg(['x','y','z'].map(c=>o.rotation[c])[i]));set('s'+i,+o.scale.getComponent(i).toFixed(3));});return;}
 const cm=colMeshes(o),c=cm.length?hex(cm[0].material.color):null;const row=(lab,pre,vals,st)=>`<div class="mrow"><span>${lab}</span>${vals.map((v,i)=>`<input type="number" step="${st}" data-v="${pre}${i}" value="${v}">`).join('')}</div>`;
 I.innerHTML=`<b>${esc(nameOf(o))}</b> <span class="hint">${a?'added part':'from the game'}</span>
 ${a?`<div class="mrow"><span>Name</span><input type="text" id="msPart" value="${esc(a.name||'')}" placeholder="${esc(nameOf(o))}"></div><div class="mrow"><span>Shape</span><select id="msPrim">${PRIMS.map(([p,n])=>`<option value="${p}"${p===a.prim?' selected':''}>${n}</option>`).join('')}</select></div>`:''}
 ${row('Position','p',[0,1,2].map(i=>+o.position.getComponent(i).toFixed(3)),.01)}${row('Turn °','r',[o.rotation.x,o.rotation.y,o.rotation.z].map(deg),5)}${row('Size','s',[0,1,2].map(i=>+o.scale.getComponent(i).toFixed(3)),.05)}
 ${o.isSkinnedMesh&&!a?'<p class="hint">This is the whole body, painted as one piece: a colour would tint all of it. Dress it by selecting a joint (Head, HandL…) and adding shapes.</p>':''}${c&&!(o.isSkinnedMesh&&!a)?`<div class="mrow"><span>Colour</span><input type="color" id="msCol" value="${c}"></div><div class="msw">${PAL.map(p=>`<i data-col="${p}" style="background:${p}"></i>`).join('')}</div>`:''}
 ${a?`<div class="mrow"><span>Shine</span><input type="range" id="msRough" min="0" max="1" step=".05" value="${1-(a.rough==null?.7:a.rough)}"></div><div class="mrow"><span>Metal</span><input type="range" id="msMetal" min="0" max="1" step=".05" value="${a.metal||0}"></div>`:''}
 ${!a&&S.M.base.kind!=='prop'&&!o.isMesh?'<p class="hint">The game moves its joints when it walks or sits, so a turn here can be undone in the game. Size sticks, and shapes added to it go where it goes.</p>':''}<div class="mrow" style="margin-top:8px">${o.parent&&o.parent!==S.base&&o.parent!==S.hold?'<button class="b" data-m="parent">↑ Select what it’s on</button>':''}${!a&&k&&S.M.edits[k]?'<button class="b" data-m="reset">Undo changes</button>':''}${!a&&k&&S.M.edits[k]&&S.M.edits[k].h?'<button class="b" data-m="show">Show</button>':''}</div>`;}

/* ---------- events ---------- */
function onClick(e){const t=e.target;const b=t.closest('[data-m],[data-t],[data-add],[data-open],[data-node],[data-col]');if(!b)return;
 if(b.dataset.t)return setMode(b.dataset.t);if(b.dataset.add)return addPrim(b.dataset.add);
 if(b.dataset.open){const v=b.dataset.open;return v.includes(':')?load(null,v):load(v);}
 if(b.dataset.col){const o=S.sel;if(!o)return;return setColor(o,b.dataset.col);}
 if(b.dataset.node!=null){const v=b.dataset.node;return select(v.startsWith('@')?S.addObj.get(v.slice(1)):nodeAt(v));}
 const m=b.dataset.m;
 if(m==='close')close();else if(m==='newprop')newProp();else if(m==='town')town();else if(m==='undo')undo();else if(m==='redo')redo();else if(m==='dup')dup(false);else if(m==='mirror')dup(true);else if(m==='del')del();else if(m==='frame')frame();
 else if(m==='space'){S.space=S.space==='local'?'world':'local';S.tc.setSpace(S.space);b.textContent=S.space==='local'?'Local':'World';}
 else if(m==='snap'){S.snap=!S.snap;b.classList.toggle('on',S.snap);S.tc.setTranslationSnap(S.snap?.05:null);S.tc.setRotationSnap(S.snap?Math.PI/12:null);S.tc.setScaleSnap(S.snap?.1:null);}
 else if(m==='parent'&&S.sel)select(S.sel.parent===S.base&&S.M.base.kind!=='prop'?null:S.sel.parent);
 else if(m==='reset'&&S.sel){const k=keyOf(S.sel);change(()=>delete S.M.edits[k]);}
 else if(m==='show'&&S.sel){const k=keyOf(S.sel);change(()=>{delete S.M.edits[k].h;});}
 else if(m==='resetall'){change(()=>{S.M.edits={};S.M.adds=[];});}
 else if(m==='delprop'){if(!confirm('Delete '+(S.M.name||'this prop')+'? The catalog won’t miss it.'))return;clearTimeout(saveT);HT.delModel(S.id);S.id=null;S.M=null;S.base=null;S.hold.clear();S.tc.detach();S.box.visible=false;S.sel=null;treeDraw();insp();pickProp();}
 else if(m==='glb')downloadGlb();else if(m==='export')exportJs();}
function setColor(o,c){const a=addOf(o);change(()=>{if(a)a.c=c;else{const k=keyOf(o);if(k==null)return;(S.M.edits[k]||(S.M.edits[k]={})).c=c;}});}
function onInput(e){const t=e.target;if(t.id==='msQ'){S.q=t.value;const c=t.selectionStart;libDraw();const n=S.el.querySelector('#msQ');if(n){n.focus();n.setSelectionRange(c,c);}return;}
 if(t.id==='msName'){S.M.name=t.value;save();return;}if(t.id==='msDesc'){S.M.desc=t.value;save();return;}if(t.id==='msPrice'){S.M.price=Math.max(1,+t.value||1);save();return;}
 if(t.id==='msPart'){const a=addOf(S.sel);if(a){a.name=t.value;save();treeDraw();}return;}
 const v=t.dataset.v;if(v&&S.sel){const o=S.sel,i=+v[1],x=+t.value;if(!isFinite(x))return;if(v[0]==='p')o.position.setComponent(i,x);else if(v[0]==='s')o.scale.setComponent(i,x||.001);else{const r=[o.rotation.x,o.rotation.y,o.rotation.z];r[i]=x*Math.PI/180;o.rotation.set(r[0],r[1],r[2]);}
  if(!S.typing){S.undo.push(JSON.stringify(S.M));S.redo.length=0;S.typing=true;}record(o);save();}}
function onChange(e){const t=e.target;S.typing=false;if(t.id==='msCol'&&S.sel)setColor(S.sel,t.value);
 if(t.id==='msPrim'){const a=addOf(S.sel);if(a){change(()=>a.prim=t.value);select(S.addObj.get(a.id));}}
 if(t.id==='msRough'||t.id==='msMetal'){const a=addOf(S.sel);if(a)change(()=>{if(t.id==='msRough')a.rough=+(1-t.value).toFixed(2);else a.metal=+t.value;});}
 if(t.dataset.v)treeDraw();}
function onKey(e){if(!S.el||!S.el.classList.contains('on'))return;const tag=(document.activeElement&&document.activeElement.tagName)||'';if(/INPUT|TEXTAREA|SELECT/.test(tag))return;
 const k=e.key.toLowerCase(),ctrl=e.ctrlKey||e.metaKey;let hit=true;
 if(ctrl&&k==='z')e.shiftKey?redo():undo();else if(ctrl&&k==='y')redo();else if(ctrl&&k==='d')dup(false);
 else if(k==='w')setMode('translate');else if(k==='e')setMode('rotate');else if(k==='r')setMode('scale');else if(k==='q')setMode('select');
 else if(k==='delete'||k==='backspace')del();else if(k==='m')dup(true);else if(k==='f')frame();else if(k==='arrowup'&&S.sel&&S.sel.parent&&S.sel.parent!==S.hold)select(S.sel.parent);
 else if(k==='escape')S.sel?select(null):close();else hit=false;if(hit){e.preventDefault();e.stopPropagation();}}

/* ---------- out: a .glb of what's on screen, and models.js for the game ---------- */
async function downloadGlb(){if(!S.base)return;S.tc.detach();S.box.visible=false;const hid=[];S.base.traverse(o=>{if(!visibleNode(o)&&o.parent){hid.push([o,o.parent]);}});hid.forEach(([o,p])=>p.remove(o));
 try{const bin=await new Promise(r=>new THREE.GLTFExporter().parse(S.base,r,{binary:true}));const nm=(S.M.name||'model').replace(/[^\w-]+/g,'-').toLowerCase()+'.glb';await save2(nm,new Uint8Array(bin),'model/gltf-binary');}
 finally{hid.forEach(([o,p])=>p.add(o));if(S.sel){S.tc.attach(S.sel);S.box.visible=true;}}}
function gameModels(){const out={goose:null,people:{},animals:{},props:{}};for(const [id,m] of Object.entries(models())){const strip=x=>x.map(a=>{const b={prim:a.prim,parent:a.parent||'',p:a.p,r:a.r,s:a.s,c:a.c};if(a.rough!=null)b.rough=a.rough;if(a.metal)b.metal=a.metal;return b;}).filter((a,i)=>!x[i].h);
  const E={edits:m.edits||{},adds:strip(m.adds||[])};if(!Object.keys(E.edits).length&&!E.adds.length)continue;
  if(m.base.kind==='goose')out.goose=E;else if(m.base.kind==='person')out.people[m.base.id]=E;else if(m.base.kind==='animal')out.animals[m.base.id]=E;
  else out.props[id.replace(/^model_prop_/,'')]={name:m.name||'Prop',price:m.price||20,desc:m.desc||'',adds:E.adds};}return out;}
async function exportJs(){const s='/* What the Story Tree’s model studio made (🧱 Models → Export models.js). Replace the whole file. */\nwindow.HONK_MODELS='+JSON.stringify(gameModels())+';\n';await save2('models.js',s,'text/javascript');}
async function save2(name,data,type){try{const d=await window.claude.use('downloads');if(d){await d.save({filename:name,data});status('Saved '+name);return;}}catch(e){if(e&&e.code==='not_granted'){status('Download declined');return;}}
 const u=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),2000);status('Saved '+name);}
window.ModelStudio={_s:S,open,close,refresh:()=>{if(S.el&&S.el.classList.contains('on')&&S.id){const M=models()[S.id];if(M){S.M=JSON.parse(JSON.stringify(M));rebuild();treeDraw();insp();}libDraw();}},gameModels};
})();

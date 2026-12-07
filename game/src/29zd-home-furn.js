/* ---------- moving the furniture that came with the house ----------
   homeFurn's furn() pieces (bed, armchairs, dressers, counters, fridges, sofas, tables) are kept whole (18 tags them,
   02's mergeStatic leaves them out of the merge). In the home you own they join build mode (B) as ids hf0, hf1, … next to
   anything you bought: same keys, same save (SAVE.flay), so they stay where you put them. Inside a home, a piece just has
   to stay in the room and off the other pieces (the lot-radius rule is for the nest). Plumbing stays where it is. */
const HFN={bed:'Bed',armchair:'Armchair',dresser:'Dresser',counter:'Kitchen counter',fridge:'Fridge',sofa:'Sofa',table:'Table',desk:'Desk',bookcase:'Bookcase',chair:'Chair',stool:'Stool',tv:'TV',nightstand:'Nightstand',piano:'Piano',hottub:'Hot tub'};
const HF={I:null,ids:[]};
function hfUnregister(){for(const id of HF.ids){delete FURN[id];delete FCOL[id];delete FCOL0[id];}HF.ids=[];HF.I=null;}
function hfRegister(){hfUnregister();const I=HOME.own?REI[HOME.own]:null;if(!I||!I.mv)return;HF.I=I;
 I.mv.forEach((m,i)=>{const id='hf'+i,g=m.g;FURN[id]=g;g.userData.c0=g.userData.c0||{x:g.position.x,z:g.position.z};g.userData.r0=g.userData.r0??g.rotation.y;g.userData.hf=m;
  FCOL[id]=m.col?[m.col]:[];FCOL0[id]=FCOL[id].map(c=>({x0:c.x0,x1:c.x1,z0:c.z0,z1:c.z1}));FNAME[id]=(HFN[m.kind]||m.kind[0].toUpperCase()+m.kind.slice(1))+' (came with the place)';HF.ids.push(id);
  if(SAVE.flay&&SAVE.flay[id])furnApply(id);});}
/* a house piece keeps its built-in turn on top of the quarter turns; the bed you sleep in is wherever the bed is */
{const _fa=furnApply;furnApply=function(id){_fa.apply(this,arguments);const g=FURN[id];if(!g||!g.userData.hf)return;g.rotation.y+=g.userData.r0;
  const m=g.userData.hf,I=HF.I;if(I&&m.kind==='bed'){I.bed={x:g.position.x-I.X(0),z:g.position.z-I.Z(0)};}};}
{const _fi=fbItems;fbItems=function(){const a=_fi();return reHomeInside()?a.concat(HF.ids.filter(id=>FURN[id])):a;};}
{const _fv=fbValid;fbValid=function(id){if(!reHomeInside())return _fv(id);const I=INSIDE,hw=I.w/2-.15,hd=I.d/2-.15,cx=I.X(0),cz=I.Z(0);
  const g=FURN[id];if(!g)return true;const L=furnLay(id);if(!L||Math.abs(L.x-cx)>hw||Math.abs(L.z-cz)>hd)return false;
  for(const c of FCOL[id]||[]){if(c.x0<cx-hw||c.x1>cx+hw||c.z0<cz-hd||c.z1>cz+hd)return false;
   for(const other of FB.list){if(other===id)continue;for(const d of FCOL[other]||[])if(c.x0<d.x1-.02&&c.x1>d.x0+.02&&c.z0<d.z1-.02&&c.z1>d.z0+.02)return false;}}return true;};}
/* in a home, clicking the floor moves the piece anywhere in the room, not just near the middle */
{const _fc=fbClick;fbClick=function(e){if(!FB.on||e.button!==0||!reHomeInside())return _fc.apply(this,arguments);const ray=fbRay(e);const hit=ray.intersectObjects(FB.list.map(id=>FURN[id]).filter(Boolean),true)[0];
  if(hit){let o=hit.object;while(o&&!FB.list.some(id=>FURN[id]===o))o=o.parent;const id=FB.list.find(id=>FURN[id]===o);if(id&&id!==FB.sel){FB.sel=id;fbUI();sTone(null,700,700,.04,'triangle',.05);return true;}}
  const p=new THREE.Vector3(),I=INSIDE;if(ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),p)&&Math.abs(p.x-I.X(0))<I.w/2&&Math.abs(p.z-I.Z(0))<I.d/2)fbMoveTo(p.x,p.z);return true;};}
/* moving house: the old home's pieces stay where they were left; the new home's join */
{const _fr=furnRehome;furnRehome=function(){hfUnregister();_fr.apply(this,arguments);hfRegister();};}
hfRegister();

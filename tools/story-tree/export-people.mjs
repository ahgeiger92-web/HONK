/* Export a few of the game's figurine people for the people studio (tools/story-tree/people-model.js).
   Run after changing the people's rig or bodies:
     python3 dev/build-dev.py
     node tools/story-tree/export-people.mjs path/to/three-0.128.0/examples/js/exporters/GLTFExporter.js
   Each person is exported at rest, joints named the way the studio and the game's clips name them:
   Root Chest Neck Head, ArmL ElbowL HandL, ArmR ElbowR HandR, ThighL KneeL FootL, ThighR KneeR FootR (L/R are their own). */
import { chromium } from 'playwright';import path from 'node:path';import fs from 'node:fs';
const EXP=process.argv[2];if(!EXP||!fs.existsSync(EXP)){console.error('Pass the path to GLTFExporter.js (three r128).');process.exit(1);}
const WHO=['ed','linda','earl','priya','marcus','tyler'];
const b=await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:800,height:500}});
await p.goto('file://'+path.resolve('dev/index.html'));await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(500);
await p.addScriptTag({path:EXP});
const out=await p.evaluate(async WHO=>{const H=window.__honk,THREE=H.THREE,res={},names={};const seen=new Set();/* the paint sheet goes out as a JPEG: a fifth of the size */
 H.NPCS.forEach(n=>n.h&&n.h.g.traverse(o=>{const m=o.material;if(m&&m.map&&!seen.has(m.map)){seen.add(m.map);m.map.format=THREE.RGBFormat;}}));
 const pick=WHO.map(id=>H.NPCS.find(n=>n.id===id)).filter(n=>n&&n.h&&n.h.fig&&!n.h.glb);
 for(const n of H.NPCS){if(pick.length>=5)break;if(n.h&&n.h.fig&&!n.h.glb&&!pick.includes(n)&&n.role!=='kid'&&n.role!=='animal')pick.push(n);}
 for(const n of pick.slice(0,5)){const h=n.h,g=h.g;if(h._d){for(let i=0;i<h._d.length;i+=3)h._d[i][h._d[i+1]]-=h._d[i+2];h._d=null;}
  const J={Root:h.root,Chest:h.chest,Neck:h.neck,Head:h.head,ArmL:h.arms[1].sh,ElbowL:h.arms[1].el,HandL:h.arms[1].hand,ArmR:h.arms[0].sh,ElbowR:h.arms[0].el,HandR:h.arms[0].hand,
   ThighL:h.legs[1].hip,KneeL:h.legs[1].knee,FootL:h.legs[1].foot,ThighR:h.legs[0].hip,KneeR:h.legs[0].knee,FootR:h.legs[0].foot};
  for(const k in J){J[k].name=k;J[k].rotation.set(0,0,0);}h.root.position.set(0,0,0);
  const drop=[];g.traverse(o=>{if(o.isMesh&&(o.userData.figOutline||!o.visible||o.material&&o.material.side===THREE.BackSide&&!o.isSkinnedMesh))drop.push(o);if(o.isSprite)drop.push(o);});drop.forEach(o=>o.parent.remove(o));
  const par=g.parent,pos=g.position.clone(),rot=g.rotation.clone();par.remove(g);g.position.set(0,0,0);g.rotation.set(0,0,0);g.updateMatrixWorld(true);
  const bin=await new Promise(r=>new THREE.GLTFExporter().parse(g,r,{binary:true}));par.add(g);g.position.copy(pos);g.rotation.copy(rot);
  let s='';const u8=new Uint8Array(bin);for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));res[n.id]=btoa(s);names[n.id]=n.name;}
 return {res,names};},WHO);
fs.writeFileSync('tools/story-tree/people-model.js',"/* townsfolk from the game, exported at rest with named joints (tools/story-tree/export-people.mjs) */window.PEOPLE_STUDIO_GLB="+JSON.stringify(out.res)+";window.PEOPLE_STUDIO_NAMES="+JSON.stringify(out.names)+";\n");
console.log('wrote tools/story-tree/people-model.js',Object.entries(out.names).map(([k,v])=>k+':'+v).join(', '),Math.round(JSON.stringify(out.res).length/1024)+' KB');await b.close();

/* Re-export the game's goose for the Goose studio (tools/story-tree/goose-model.js).
   Run after changing the goose's model or wing rig:
     python3 dev/build-dev.py
     node tools/story-tree/export-goose.mjs path/to/three-0.128.0/examples/js/exporters/GLTFExporter.js
   (GLTFExporter.js comes from the three@0.128.0 npm package: `npm pack three@0.128.0`.)
   The export is the goose at the start of its Idle clip with every accessory hidden. The wing rig keeps its
   node names (WingSh_L/R, WingHand_L/R, Feather_L/R_i) and each feather's fold/open/y/group as extras, so the studio
   can pose it with the same maths as gooseWingPose. */
import { chromium } from 'playwright';import path from 'node:path';import fs from 'node:fs';
const EXP=process.argv[2];if(!EXP||!fs.existsSync(EXP)){console.error('Pass the path to GLTFExporter.js (three r128).');process.exit(1);}
const b=await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:800,height:500}});
await p.goto('file://'+path.resolve('dev/index.html'));await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(500);
await p.addScriptTag({path:EXP});
const b64=await p.evaluate(async()=>{const H=window.__honk,THREE=H.THREE,GLB=H.GLB,W=H.GFIG.wings;
 for(const k in H.GZ.acc)if(H.GZ.acc[k])H.GZ.acc[k].visible=false;
 GLB.mixer.stopAllAction();GLB.cur=null;GLB.actions.Idle.reset().play();GLB.mixer.update(0);GLB.mixer.stopAllAction();GLB.root.position.set(0,0,0);GLB.root.rotation.set(0,0,0);
 for(const S of W.sides){const sd=S.s>0?'L':'R';S.sh.name='WingSh_'+sd;S.arm.name='WingArm_'+sd;S.hand.name='WingHand_'+sd;S.sh.parent.name='WingMir_'+sd;S.sh.userData.sh0=S.sh0.toArray();
  S.feathers.forEach((f,i)=>{f.piv.name='Feather_'+sd+'_'+i;f.piv.userData={fold:f.ang.fold,open:f.ang.open,y:f.y,group:f.group};});}
 W.sides[0].sh.parent.parent.name='WingAnchor';
 const drop=[];GLB.root.traverse(o=>{if(o.isMesh&&(!o.visible||o.material&&o.material.side===THREE.BackSide))drop.push(o);});drop.forEach(o=>o.parent.remove(o));
 const empty=[];GLB.root.traverse(o=>{if(!o.isBone&&!o.isMesh&&o.children.length===0)empty.push(o);});empty.forEach(o=>o.parent.remove(o));
 GLB.root.parent.remove(GLB.root);GLB.root.scale.setScalar(1);
 const out=await new Promise(res=>new THREE.GLTFExporter().parse(GLB.root,res,{binary:true,onlyVisible:true}));
 let s='';const u8=new Uint8Array(out);for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s);});
fs.writeFileSync('tools/story-tree/goose-model.js',"/* the game's goose, exported whole (body, skeleton, wing rig) */window.GOOSE_STUDIO_GLB=\""+b64+"\";\n");
console.log('wrote tools/story-tree/goose-model.js',Math.round(b64.length/1024)+' KB');await b.close();

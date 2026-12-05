/* Export the game's animals for the studio (tools/story-tree/animals-model.js), and the game's animal motion code
   (game/src/15b-animal-motion.js) wrapped for the studio (tools/story-tree/animal-motion.js), so both play the same way.
     python3 dev/build-dev.py
     node tools/story-tree/export-animals.mjs path/to/three-0.128.0/examples/js/exporters/GLTFExporter.js
   Joints are named Animal (the whole thing), Body, Neck, Head, Tail, TailTip, EarL/EarR, WingL/WingR, and per leg
   Leg<FL|FR|HL|HR> (birds: LegL/LegR) with Knee<same> below it. L/R are the animal's own. */
import { chromium } from 'playwright';import path from 'node:path';import fs from 'node:fs';
const EXP=process.argv[2];if(!EXP||!fs.existsSync(EXP)){console.error('Pass the path to GLTFExporter.js (three r128).');process.exit(1);}
const WHO=['raccoon','fox','cat','bulldog','squirrel','rabbit','possum','skunk','deer','goat','pigeon','duck','chicken','crow','tortoise'];
const b=await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p=await b.newPage({viewport:{width:800,height:500}});
await p.goto('file://'+path.resolve('dev/index.html'));await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(500);
await p.addScriptTag({path:EXP});
const res=await p.evaluate(async WHO=>{const H=window.__honk,THREE=H.THREE,out={};
 for(const sp of WHO){const m=H.critter(H.SPEC[sp]);const g=m.g;
  g.name='Animal';g.userData={kind:m.kind,spn:sp,sp:{bill:H.SPEC[sp].bill||0,hook:!!H.SPEC[sp].hook},scale:g.scale.x};m.body.name='Body';m.neck.name='Neck';m.head.name='Head';
  if(m.tail){m.tail.name='Tail';const t2=m.tail.userData.t2;m.tail.userData={};if(t2)t2.name='TailTip';}
  for(const e of m.ears){e.name=e.userData.s>0?'EarL':'EarR';}for(const w of m.wings)w.name=w.userData.s>0?'WingL':'WingR';
  const LN=m.legs.length===2?['L','R']:['FR','FL','HR','HL'];// legs are built at x −,+ (front), then −,+ (hind); +x is the animal's left
  m.legs.forEach((l,i)=>{const n=m.legs.length===2?(l.position.x>0?'L':'R'):LN[i];l.name='Leg'+n;const lo=l.userData.lo;l.userData={len:l.userData.len};if(lo)lo.name='Knee'+n;});
  m.band.parent.remove(m.band);g.parent&&g.parent.remove(g);
  const bin=await new Promise(r=>new THREE.GLTFExporter().parse(g,r,{binary:true}));let s='';const u8=new Uint8Array(bin);for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));out[sp]=btoa(s);}
 return out;},WHO);
fs.writeFileSync('tools/story-tree/animals-model.js',"/* the game's animals (tools/story-tree/export-animals.mjs) */window.ANIMALS_STUDIO_GLB="+JSON.stringify(res)+";\n");
const src=fs.readFileSync('game/src/15b-animal-motion.js','utf8');
fs.writeFileSync('tools/story-tree/animal-motion.js',"/* game/src/15b-animal-motion.js, wrapped for the studio by tools/story-tree/export-animals.mjs. Don't edit: edit the game's file and re-export. */\nwindow.ANIMAL_MOTION=(function(){const G={t:0},camera={position:{x:0,y:0,z:0}};\n"+src+"\nreturn {critterAnim,critterReact,AMOOD,G};})();\n");
console.log('wrote animals-model.js',Object.keys(res).length,'animals',Math.round(JSON.stringify(res).length/1024)+' KB, and animal-motion.js');await b.close();

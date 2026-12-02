// render the goose wearing a set of items, from several angles, on a plain backdrop
import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1200,height:600}});
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const sets=JSON.parse(process.argv[2]);const out=process.argv[3]||'wear';const anim=process.argv[4]||'';
for(let si=0;si<sets.length;si++){
 await p.evaluate(([items,anim])=>{const H=window.__honk,g=H.goose;for(const id of ['hud','tut','banner','mapwrap','chatfeed','feed'])document.getElementById(id)?.classList.add('hidden');
  H.SAVE.equip={};for(const it of items)H.SAVE.equip[it]=true;H.applyLook();g.pos.set(4,0,-60);g.h=0;g.speed=anim==='walk'?2.5:0;H.step(anim==='walk'?20:5,1/60);},[sets[si],anim]);
 const shots=[];
 for(const [yaw,dist,hgt] of [[Math.PI/2,1.6,.55],[Math.PI,1.7,.6],[0,1.6,.7],[Math.PI*0.75,1.5,1.0]]){
  const img=await p.evaluate(([yaw,dist,hgt,anim])=>{const H=window.__honk,g=H.goose,c=H.camera;if(anim==='walk'){g.speed=2.5;H.step(1,1/60);}c.position.set(g.pos.x+Math.sin(g.h+yaw)*dist,hgt,g.pos.z+Math.cos(g.h+yaw)*dist);c.lookAt(g.pos.x,.42,g.pos.z);c.fov=40;c.updateProjectionMatrix();H.scene.updateMatrixWorld();H.renderer.render(H.scene,c);return H.renderer.domElement.toDataURL('image/jpeg',.8);},[yaw,dist,hgt,anim]);
  shots.push(img);}
 await p.evaluate(()=>{});const html=`<body style="margin:0;background:#222;display:grid;grid-template-columns:1fr 1fr;width:1200px">${shots.map(s=>`<img src="${s}" style="width:600px;height:300px;object-fit:cover">`).join('')}<div style="position:absolute;left:8px;top:6px;color:#fff;font:16px Arial">${sets[si].join(', ')}</div></body>`;
 const q=await b.newPage({viewport:{width:1200,height:600}});await q.setContent(html);await q.waitForTimeout(200);await q.screenshot({path:`${out}${si}.png`});await q.close();}
await b.close();

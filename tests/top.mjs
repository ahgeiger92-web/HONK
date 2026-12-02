import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const out=process.argv[2]||'top.png',half=+(process.argv[3]||70),cx=+(process.argv[4]||0),cz=+(process.argv[5]||0);
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:1000}});
const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n')[1]));
await p.goto(URL);await p.waitForTimeout(2500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(500);
await p.evaluate(([half,cx,cz])=>{const H=window.__honk;document.getElementById('hud').style.display='none';H.G.time=13;H.step(2,1/30);H.G.paused=true;
 const cam=new THREE.OrthographicCamera(-half,half,half,-half,1,500);cam.position.set(cx,200,cz);cam.up.set(0,0,-1);cam.lookAt(cx,0,cz);H.scene.fog=null;
 const loop=()=>{H.renderer.render(H.scene,cam);requestAnimationFrame(loop);};
 // grid labels
 const c=document.createElement('canvas');c.width=c.height=1000;c.style.cssText='position:fixed;left:0;top:0;z-index:99;pointer-events:none';document.body.appendChild(c);const g=c.getContext('2d');g.font='12px monospace';g.fillStyle='#f0f';g.strokeStyle='rgba(255,0,255,.35)';
 const step=half>100?20:10;for(let v=-400;v<=400;v+=step){const px=(v-cx+half)/(2*half)*1000,pz=(v-cz+half)/(2*half)*1000;g.beginPath();g.moveTo(px,0);g.lineTo(px,1000);g.moveTo(0,pz);g.lineTo(1000,pz);g.stroke();g.fillText(v,px+2,12);g.fillText(v,2,pz-2);}
 const orig=H.renderer.render.bind(H.renderer);H.renderer.render=(s)=>orig(s,cam);},[half,cx,cz]);
await p.waitForTimeout(2500);await p.screenshot({path:out});console.log(errs.join('\n'));await b.close();

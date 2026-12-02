import { chromium } from 'playwright';
import path from 'node:path';
const URL='file://'+path.resolve(process.cwd(),'dev/index.html');
const b = await chromium.launch({args:['--allow-file-access-from-files','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const p = await b.newPage({viewport:{width:1000,height:560}});
await p.goto(URL);await p.waitForTimeout(1500);await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(1500);await p.click('#bNew',{timeout:120000});await p.waitForTimeout(300);
const shots=JSON.parse(process.argv[2]);
for(const [name,code] of shots){await p.evaluate(code);await p.waitForTimeout(1200);await p.evaluate(()=>{for(const id of ['hud','tut','banner'])document.getElementById(id)?.classList.add('hidden');document.querySelectorAll('.toast,#toasts>*').forEach(e=>e.remove());});await p.screenshot({path:name});}
await b.close();

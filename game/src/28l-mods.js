/* =====================================================================
   MODS · rule tweaks the player controls (pause menu). Values live in
   SAVE.mods; MODDEF / modv() are in 00-core so anything can read them.
   ===================================================================== */
const PCT=v=>Math.round(v*100)+'%',MUL=v=>(Math.round(v*100)/100)+'×',ONOFF=v=>v?'On':'Off';
const MODUI=[
 ['#','The goose'],
 ['gsize','Goose size',.4,3,.1,v=>v<.7?'Pocket goose':v>2.2?'Kaiju':MUL(v)],
 ['gspeed','Waddle speed',.5,3,.25,MUL],
 ['grav','Gravity',.2,1.5,.1,v=>v<=.3?'Moon':v<1?PCT(v):v===1?'Earth':PCT(v)],
 ['flap','Flap power',.5,3,.25,MUL],
 ['dmg','Damage you take',0,3,.25,v=>v===0?'Invincible':MUL(v)],
 ['hunger','How fast you get hungry',0,3,.25,v=>v===0?'Never':MUL(v)],
 ['tiredSlow','Tiredness slowdown',0,2,.25,v=>v===0?'Off':v<1?'Gentle':v===1?'Normal':v<2?'Heavy':'Brutal'],
 ['tireRate','How fast you get sleepy',.25,2,.25,v=>v+'×'],
 ['feathers','Feather shedding',0,1.5,.05,v=>v===0?'None':Math.round(v*100)+'%'],
 ['#','The honk'],
 ['honk','Honk range',.5,3,.25,MUL],
 ['honkBlast','Honks knock people over',0,1,1,ONOFF],
 ['confetti','Confetti honks',0,1,1,ONOFF],
 ['#','The town'],
 ['menace','Menace from chaos',0,3,.25,v=>v===0?'Nobody cares':MUL(v)],
 ['cops','Police response',0,3,.5,v=>v===0?'No police':MUL(v)],
 ['wspd','Town speed (not you)',.25,3,.25,v=>v<1?'Slow-mo '+MUL(v):MUL(v)],
 ['bigHead','Head size (everyone else)',1,3,.25,v=>v===1?'Normal':MUL(v)],
 ['ragdoll','Floppy townsfolk',0,1,1,ONOFF],
 ['#','Cars'],
 ['unlocked','Unlocked parked cars',0,1,.05,v=>v===1?'All of them':v===0?'None':PCT(v)],
 ['carSpeed','Your top speed',.5,2.5,.25,MUL],
 ['carFrag','Car fragility',.25,4,.25,v=>v>=3?'Made of foil':MUL(v)],
 ['fuel','Unlimited fuel',0,1,1,ONOFF],
 ['#','Money'],
 ['prices','Prices',0,3,.25,v=>v===0?'Everything is free':MUL(v)],
 ['bread','Bread you earn',.5,5,.5,MUL],
 ['cash','Cash you earn',.5,5,.5,MUL],
 ['skill','Skill XP',.5,5,.5,MUL],
 ['#','The world'],
 ['weather','Weather',0,6,1,v=>['Natural','Always clear','Always overcast','Always rain','Always storms','Always snow','Always fog'][v]],
 ['clock','Time of day',0,4,1,v=>['Natural','Stuck at morning','Stuck at noon','Stuck at sunset','Stuck at midnight'][v]],
 ['dayLen','Day length',.25,4,.25,v=>v===1?'Normal':v<1?MUL(1/v)+' shorter':MUL(v)+' longer']];
function modsUI(){const host=$('settings');if(!host||$('modsp'))return;const d=document.createElement('div');d.className='set';d.id='modsp';d.style.marginTop='16px';
 d.innerHTML='<h3>MODS</h3><p style="opacity:.7;font-size:12px;margin:0 0 6px">They’re cheats. Nobody is checking.</p>'+MODUI.map(([k,l,a,b,st])=>k==='#'?`<h4 style="margin:12px 0 4px;opacity:.8">${l}</h4>`:`<label>${l}<input type="range" data-mod="${k}" min="${a}" max="${b}" step="${st}"><output data-modo="${k}"></output></label>`).join('')+'<div class="row" style="margin-top:8px"><button class="btn" id="bModsReset">Reset mods</button></div>';
 host.after(d);
 const sync=()=>{for(const [k,,,,,f] of MODUI){if(k==='#')continue;const i=d.querySelector(`[data-mod="${k}"]`);i.value=modv(k);d.querySelector(`[data-modo="${k}"]`).textContent=f(+i.value);}};
 d.addEventListener('input',e=>{const k=e.target.dataset.mod;if(!k)return;if(!SAVE.mods)SAVE.mods={};SAVE.mods[k]=+e.target.value;persist();sync();});
 $('bModsReset').onclick=()=>{SAVE.mods={};persist();sync();};sync();}
modsUI();

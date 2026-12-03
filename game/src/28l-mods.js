/* =====================================================================
   MODS · rule tweaks the player controls (pause menu). Values live in
   SAVE.mods; MODDEF / modv() are in 00-core so anything can read them.
   ===================================================================== */
const MODUI=[
 ['tiredSlow','Tiredness slowdown',0,2,.25,v=>v===0?'Off':v<1?'Gentle':v===1?'Normal':v<2?'Heavy':'Brutal'],
 ['tireRate','How fast you get sleepy',.25,2,.25,v=>v+'×'],
 ['feathers','Feather shedding',0,1.5,.05,v=>v===0?'None':Math.round(v*100)+'%']];
function modsUI(){const host=$('settings');if(!host||$('modsp'))return;const d=document.createElement('div');d.className='set';d.id='modsp';d.style.marginTop='16px';
 d.innerHTML='<h3>MODS</h3>'+MODUI.map(([k,l,a,b,st])=>`<label>${l}<input type="range" data-mod="${k}" min="${a}" max="${b}" step="${st}"><output data-modo="${k}"></output></label>`).join('')+'<div class="row" style="margin-top:8px"><button class="btn" id="bModsReset">Reset mods</button></div>';
 host.after(d);
 const sync=()=>{for(const [k,,,,,f] of MODUI){const i=d.querySelector(`[data-mod="${k}"]`);i.value=modv(k);d.querySelector(`[data-modo="${k}"]`).textContent=f(+i.value);}};
 d.addEventListener('input',e=>{const k=e.target.dataset.mod;if(!k)return;if(!SAVE.mods)SAVE.mods={};SAVE.mods[k]=+e.target.value;persist();sync();});
 $('bModsReset').onclick=()=>{SAVE.mods={};persist();sync();};sync();}
modsUI();

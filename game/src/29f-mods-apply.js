/* =====================================================================
   MODS, the runtime half. The panel (28l-mods) writes SAVE.mods; the
   simple multipliers are read in place with modv() (gravity, flap, honk
   range, hunger, police, car speed, day length, camera). Everything that
   needs a wrapper or a per-frame nudge lives here.
   ===================================================================== */
{const _ls=lifeSpeedMul;lifeSpeedMul=function(){return _ls.apply(this,arguments)*modv('gspeed');};}
{const _hg=hurtGoose;hurtGoose=function(amt,why){const m=modv('dmg');if(m<=0)return;return _hg.call(this,amt*m,why);};}
{const _ch=chaos;chaos=function(pts,text,pos){const m=modv('menace');if(m<=0)return;return _ch.call(this,pts*m,text,pos);};}
{const _pm=priceMul;priceMul=function(){return _pm.apply(this,arguments)*modv('prices');};}
{const _ab=addBread;addBread=function(n,why,quiet){if(n>0)n*=modv('bread');return _ab.call(this,n,why,quiet);};}
{const _ac=addCash;addCash=function(n,why,quiet){if(n>0)n*=modv('cash');return _ac.call(this,n,why,quiet);};}
{const _sx=skXP;skXP=function(k,n){if(n>0)n*=modv('skill');return _sx.call(this,k,n);};}
{const _cd=carDamage;carDamage=function(c,wx,wz,amt,vx,vz){return _cd.call(this,c,wx,wz,amt*modv('carFrag'),vx,vz);};}
{const _wm=worldMul;worldMul=function(){return _wm.apply(this,arguments)*modv('wspd');};}
{const _cl=carLifeUpdate;carLifeUpdate=function(dt){const r=_cl.apply(this,arguments);if(modv('fuel')&&DRV.car)DRV.car.fuel=100;return r;};}
{const _kn=knockNPC;knockNPC=function(n,dx,dz,sp,c){const r=_kn.apply(this,arguments);if(modv('ragdoll')&&!n.rag)ragdollNPC(n,dx*sp*.9,sp*.5+3,dz*sp*.9);return r;};}
/* honks: knock people flat, or throw confetti */
{const _dh=doHonk;doHonk=function(power){const r=_dh.apply(this,arguments);if(G.prison||INSIDE)return r;const p=goose.pos;
 if(modv('honkBlast')){const R=(power>=3?9:6)*modv('honk');let n0=0;for(const n of NPCS){if(n.active===false)continue;if(dist(n.pos,p)<R&&blastNPC(n,p.x,p.z,power>=3?9:6,`Honked ${n.name} clean off their feet`))n0++;}if(n0&&modv('ragdoll'))for(const n of NPCS)if(n.state==='hurt'&&!n.rag&&dist(n.pos,p)<R)ragdollNPC(n,(n.pos.x-p.x)*2,5,(n.pos.z-p.z)*2);}
 if(modv('confetti')){const C=[0xff4d6d,0xffd23f,0x3bceac,0x5e60ce,0xff8c42,0xffffff];for(let i=0;i<6;i++)puff(V(p.x+rand(-.3,.3),p.y+.9+rand(0,.4),p.z+rand(-.3,.3)),3,pick(C));}
 return r;};}
/* goose size, big heads, weather and the clock: nudged every frame */
const MODS2={hs:1,wx:-1};
{const _wp=wxPick;wxPick=function(){const w=modv('weather');return w?['','clear','overcast','rain','storm','snow','fog'][w]:_wp.apply(this,arguments);};}
DET.tick.push(dt=>{const s=modv('gsize');if(GZ&&GZ.g&&Math.abs(GZ.g.scale.x-s)>1e-3)GZ.g.scale.setScalar(s);
 const w=modv('weather');if(w&&!G.prison){const k=['','clear','overcast','rain','storm','snow','fog'][w];if(WX.kind!==k)wxSet(k,true);WX.left=999;}else if(MODS2.wx&&!w){WX.left=Math.min(WX.left,30);}MODS2.wx=w;
 const ck=modv('clock');if(ck&&!G.prison){G.time=[0,9,12.5,19.2,23.8][ck];G.lastTime=G.time;}});
DET.slow.push(()=>{const h=modv('bigHead');if(h===MODS2.hs)return;MODS2.hs=h;for(const n of NPCS){const hd=n.h&&n.h.head;if(!hd)continue;if(hd.userData.s0===undefined)hd.userData.s0=hd.scale.x;hd.scale.setScalar(hd.userData.s0*h);}});

/* =====================================================================
   DIALOGUE CAMERA · talking to someone with a mission or a task frames a
   two-shot over the goose's shoulder, with letterbox bars and the speaker's
   name. Moving the mouse looks around a little. The world is paused while a
   dialog is open, so the shot is set from where everyone is standing.
   ===================================================================== */
const DCAM={on:false,k:0,a:null,mx:0,my:0,side:1,name:''};
{const d=document.createElement('div');d.id='dlgbars';d.innerHTML='<div class="dbt"><span id="dbname"></span></div><div class="dbb"></div>';document.body.appendChild(d);
 const st=document.createElement('style');st.textContent='#dlgbars{position:fixed;inset:0;pointer-events:none;z-index:15}#dlgbars>div{position:absolute;left:0;right:0;height:0;background:#000;transition:height .45s ease}#dlgbars .dbt{top:0;display:flex;align-items:flex-end;justify-content:center}#dlgbars .dbb{bottom:0}#dlgbars.on>div{height:9vh}#dbname{color:#f2c230;font:800 13px Inter,Arial;letter-spacing:.3em;text-transform:uppercase;padding-bottom:10px;opacity:0;transition:opacity .4s .25s}#dlgbars.on #dbname{opacity:.9}#hud{transition:opacity .35s}body.dcam #hud{opacity:0;pointer-events:none}body.dcam #pdlg{bottom:calc(9vh + 14px);left:max(16px,3vw);transform:none;width:min(440px,46vw)}';document.head.appendChild(st);}
/* who is speaking: the closest character with that name */
function dcamActor(who){if(!who||DRV.car)return null;const nm=String(who).toLowerCase();let b=null,bd=6;
 const look=(a,kind)=>{if(!a||!a.pos||a.active===false)return;const n=String(a.name||'').toLowerCase();if(!n||!(n===nm||nm.startsWith(n+' ')||nm.startsWith(n+',')))return;const d=Math.hypot(a.pos.x-goose.pos.x,a.pos.z-goose.pos.z);if(d<bd){bd=d;b={a,kind};}};
 for(const n of NPCS)look(n,'human');for(const f of FRIENDS)look(f,'friend');for(const w of WILD)look(w,'wild');if(G.prison&&PR.inmates)for(const a of PR.inmates)look(a,'wild');return b;}
function dcamHead(s){const a=s.a;if(s.kind==='human'&&a.h&&a.h.head){const v=new THREE.Vector3();a.h.head.getWorldPosition(v);return v;}return V(a.pos.x,(a.pos.y||0)+(a.h2||.6),a.pos.z);}
function dcamStart(who,opts){const s=dcamActor(who);if(!s||!(opts&&opts.length))return;DCAM.on=true;DCAM.a=s;DCAM.mx=DCAM.my=0;
 // face each other (the world is paused, so set the meshes directly)
 const dx=s.a.pos.x-goose.pos.x,dz=s.a.pos.z-goose.pos.z;goose.h=Math.atan2(dx,dz);if(GZ&&GZ.g)GZ.g.rotation.y=goose.h;const back=Math.atan2(-dx,-dz);
 if(s.kind==='human'){s.a.rot=back;if(s.a.h&&s.a.h.g)s.a.h.g.rotation.y=back;}else if(s.kind==='friend'){s.a.rot=back;if(s.a.m&&s.a.m.g)s.a.m.g.rotation.y=back;}else{s.a.rot=back;if(s.a.mesh&&s.a.mesh.g)s.a.mesh.g.rotation.y=back;}
 // pick the shoulder with a clear view
 DCAM.side=1;for(const sd of [1,-1]){const p=dcamShot(sd).pos;const t=dcamHead(s);const dir=p.clone().sub(t);const len=dir.length();dir.normalize();ray.set(t,dir);ray.far=len;if(!ray.intersectObjects(blockers,false).length){DCAM.side=sd;break;}}
 $('dbname').textContent=String(who);$('dlgbars').classList.add('on');document.body.classList.add('dcam');}
function dcamShot(side){const s=DCAM.a;const N=dcamHead(s);const Gp=V(goose.pos.x,goose.pos.y+.65,goose.pos.z);const d=V(N.x-Gp.x,0,N.z-Gp.z);const dist2=Math.max(.8,d.length());d.normalize();const sv=V(d.z,0,-d.x).multiplyScalar(side);
 const mid=Gp.clone().lerp(N,.5);const hy=Math.max(Gp.y,N.y);const tall=Math.max(0,N.y-Gp.y);
 const pos=mid.clone().addScaledVector(sv,1.05+dist2*.35+tall*.45).addScaledVector(d,-1.9-dist2*.4-tall*.7);pos.y=hy+.35;
 const look=Gp.clone().lerp(N,.55);look.y=Gp.y+(N.y-Gp.y)*.5-.2+tall*.15;return {pos,look,sv};}
function dcamEnd(){DCAM.on=false;$('dlgbars').classList.remove('on');document.body.classList.remove('dcam');}
{const _sd=showDlg;showDlg=function(who,text,opts){const r=_sd.apply(this,arguments);if(!DCAM.on)dcamStart(who,opts);else if(DCAM.on&&String(who)!==$('dbname').textContent){const s=dcamActor(who);if(s&&opts&&opts.length){DCAM.a=s;$('dbname').textContent=String(who);}}return r;};
 const _cd=closeDlg;closeDlg=function(){const r=_cd.apply(this,arguments);dcamEnd();return r;};}
/* a little look-around with the mouse (no pointer lock while the dialog is up) */
addEventListener('mousemove',e=>{if(!DCAM.on)return;DCAM.mx=clamp(e.clientX/innerWidth*2-1,-1,1);DCAM.my=clamp(e.clientY/innerHeight*2-1,-1,1);});
{const _cu=camUpdate;camUpdate=function(dt){_cu(dt);if(DCAM.on&&!G.dlg)dcamEnd();DCAM.k=approach(DCAM.k,DCAM.on?1:0,(dt||1/60)*2.4);if(DCAM.k<=0||!DCAM.a)return;
 if(DCAM.on&&DCAM.a.kind==='human'&&DCAM.a.a.h&&dt>0&&!DCAM.a.a.rag){const a=DCAM.a.a;animHuman(a.h,dt,a.sit&&a.mode==='sit'?'sit':'idle',0,G.t);}
 const e=DCAM.k*DCAM.k*(3-2*DCAM.k);const sh=dcamShot(DCAM.side);
 const look=sh.look.clone().addScaledVector(sh.sv,DCAM.mx*.5*DCAM.side).add(V(0,-DCAM.my*.3,0));
 {const fw=look.clone().sub(sh.pos);const rt=V(-fw.z,0,fw.x).normalize();look.addScaledVector(rt,-.22*fw.length());}
 const base=V(goose.pos.x,goose.pos.y+.75,goose.pos.z);camera.position.lerp(sh.pos,e);camera.lookAt(base.lerp(look,e));
 const fov=55-8*e;if(Math.abs(camera.fov-fov)>.01){camera.fov=fov;camera.updateProjectionMatrix();}
 if(!DCAM.on&&DCAM.k<=0)DCAM.a=null;};}

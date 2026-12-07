/* =====================================================================
   CUTSCENE LOOK · a nice camera: depth of field from the lens (focal length from the zoom, the f-stop
   you pick, focus from the operator), then a grade, vignette, film grain and letterbox. Only while a
   cutscene runs; it reads the ink pass's depth so the outlines stay. post = {dof, fstop, grade,
   contrast, sat, warmth, vignette, grain, letterbox, off}. A hand over the lens darkens and blurs it.
   ===================================================================== */
const CSP_DEF={dof:true,fstop:2.8,grade:'warm',contrast:1.06,sat:.96,warmth:0,vignette:.35,grain:.18,letterbox:true};
const CSPG={neutral:[1,1,1,0],warm:[1.05,1,.92,.02],cool:[.93,1,1.07,0],faded:[1,1,1,.07],bleach:[1,1,1,0],golden:[1.09,1,.85,.03],night:[.85,.95,1.12,0]};
const CSPR={q:null,rt:null,rtD:null,w:0,h:0};
function cspInit(){const sh=new THREE.ShaderMaterial({uniforms:{tC:{value:null},tD:{value:null},nf:{value:new THREE.Vector2(.1,420)},res:{value:new THREE.Vector2(1,1)},
  focus:{value:6},coc:{value:0},maxR:{value:12},dof:{value:1},tint:{value:new THREE.Vector3(1,1,1)},lift:{value:0},con:{value:1},sat:{value:1},bleach:{value:0},vig:{value:.35},grain:{value:.2},t:{value:0},bar:{value:0},hand:{value:0}},
  vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D tC,tD;uniform vec2 nf,res;uniform float focus,coc,maxR,dof,lift,con,sat,bleach,vig,grain,t,bar,hand;uniform vec3 tint;varying vec2 vU;
float lz(vec2 u){float d=texture2D(tD,u).x;return nf.x*nf.y/(nf.y-d*(nf.y-nf.x));}
float cc(float z){return min(maxR,coc*abs(z-focus)/max(z,.05))+hand*maxR*1.4;}
float hsh(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec3 c=texture2D(tC,vU).rgb;
 if(dof>.5){float z0=lz(vU),r0=cc(z0);if(r0>.6){vec3 acc=c;float wt=1.;for(int i=1;i<40;i++){float fi=float(i),r=sqrt(fi/40.)*maxR*1.4,a=fi*2.39996;
   vec2 o=vec2(cos(a),sin(a))*r/res;vec2 u=vU+o;float zs=lz(u),rs=cc(zs);float w=smoothstep(r-1.5,r+.5,min(rs,r0+2.*step(zs,z0)*rs));acc+=texture2D(tC,u).rgb*w;wt+=w;}c=acc/wt;}}
 c=pow(max(c,0.),vec3(1.));float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,sat);c=(c-.5)*con+.5;c=c*tint+lift;
 if(bleach>0.){float L=dot(c,vec3(.299,.587,.114));c=mix(c,mix(vec3(L),c,.6)*1.05,bleach);}
 vec2 q=vU-.5;q.x*=res.x/res.y;c*=1.-vig*smoothstep(.35,1.05,length(q)*1.05);
 if(hand>0.){float h=hand*(.55+.45*smoothstep(.9,0.,length(q)));c=mix(c,vec3(.16,.08,.05)+c*.12,h);}
 c+=(hsh(vU*res+t*61.)-.5)*grain*.12;
 if(vU.y<bar||vU.y>1.-bar)c=vec3(0.);
 gl_FragColor=vec4(clamp(c,0.,1.),1.);}`,depthTest:false,depthWrite:false});
 CSPR.q=new THREE.Mesh(new THREE.PlaneGeometry(2,2),sh);CSPR.q.frustumCulled=false;CSPR.sc=new THREE.Scene();CSPR.sc.add(CSPR.q);CSPR.cam=new THREE.OrthographicCamera(-1,1,1,-1,0,1);}
function cspSize(){const v=renderer.getDrawingBufferSize(new THREE.Vector2());if(CSPR.rt&&CSPR.w===v.x&&CSPR.h===v.y)return v;CSPR.w=v.x;CSPR.h=v.y;
 if(CSPR.rt){CSPR.rt.dispose();CSPR.rtD.depthTexture.dispose();CSPR.rtD.dispose();}
 CSPR.rt=new THREE.WebGLRenderTarget(v.x,v.y,{depthBuffer:false});
 CSPR.rtD=new THREE.WebGLRenderTarget(v.x,v.y,{depthBuffer:true});CSPR.rtD.texture.encoding=THREE.sRGBEncoding;CSPR.rtD.depthTexture=new THREE.DepthTexture(v.x,v.y);CSPR.rtD.depthTexture.type=THREE.UnsignedIntType;return v;}
function csRender(sc,cam){const P=Object.assign({},CSP_DEF,(CSN.cut&&CSN.cut.post)||{});if(P.off){inkRender(sc,cam);return;}
 if(!CSPR.q)cspInit();const v=cspSize();let col,dep;
 if(S.cel){if(!INK.q)inkInit();inkSize();const U=INK.q.material.uniforms;U.tC.value=INK.rt.texture;U.tD.value=INK.rt.depthTexture;U.nf.value.set(cam.near,cam.far);
  renderer.setRenderTarget(INK.rt);renderer.render(sc,cam);renderer.setRenderTarget(CSPR.rt);renderer.render(INK.sc,INK.cam);col=CSPR.rt.texture;dep=INK.rt.depthTexture;}
 else{renderer.setRenderTarget(CSPR.rtD);renderer.render(sc,cam);col=CSPR.rtD.texture;dep=CSPR.rtD.depthTexture;}
 renderer.setRenderTarget(null);const U=CSPR.q.material.uniforms;U.tC.value=col;U.tD.value=dep;U.nf.value.set(cam.near,cam.far);U.res.value.set(v.x,v.y);
 // thin lens: blur diameter (in pixels) = f² / (N (s − f)) · |z − s| / z, on a 24 mm tall sensor
 const fmm=12/Math.tan(cam.fov*Math.PI/360),f=fmm/1000,s=Math.max(.3,CSN.focus||6),N=Math.max(1,+P.fstop||2.8);
 U.focus.value=s;U.coc.value=(f*f/(N*Math.max(.01,s-f)))/.024*v.y*.5;U.maxR.value=Math.min(18,v.y/1080*14+2);U.dof.value=P.dof?1:0;
 const g=CSPG[P.grade]||CSPG.neutral,w=+P.warmth||0;U.tint.value.set(g[0]*(1+w*.06),g[1],g[2]*(1-w*.06));U.lift.value=g[3];U.con.value=+P.contrast||1;U.sat.value=P.sat!=null?+P.sat:1;U.bleach.value=P.grade==='bleach'?.6:0;
 U.vig.value=+P.vignette||0;U.grain.value=+P.grain||0;U.t.value=(CSN.t||0)%10;U.hand.value=CSN.fx.hand||0;
 const asp=v.x/v.y;U.bar.value=P.letterbox&&asp<2.39?(1-asp/2.39)/2:0;
 renderer.render(CSPR.sc,CSPR.cam);}

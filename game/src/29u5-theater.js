/* ---------- The Royale: a picture palace on the z−70 road (part of the old lot behind Main Street) ----------
   Outside: a fan crest with the name in red neon, a white soffit canopy with bulbs, marquee boards with red and black letters,
   green and red neon trim, THEATRE in neon on the two corners, chevron panels, poster cases either side of the doors.
   Inside: a lobby with a concession counter (Opal sells tickets and popcorn) and a small auditorium. Buy a ticket and the
   film plays on the screen: two hours of the day go by in about forty seconds, and you leave better for it. Probably. */
const TH_FILMS=[
 {t:'BREAD: A LOVE STORY',g:'Romance',sc:'kitchen',cap:['A loaf.','It is lonely.','A goose arrives.','They look at each other for a long time.','The goose eats the loaf.','THE END'],rev:'Critics called it “short” and “mostly bread.” You cried at the part with the bread.'},
 {t:'THE LONG HONK',g:'Western',sc:'desert',cap:['High noon.','Two geese.','One honks.','The other honks back.','Nobody was hurt. They just stood there until it got dark.','THE END'],rev:'The longest honk in cinema history. Your ears are still ringing. Worth it.'},
 {t:'PARKING LOT 4: THE RECKONING',g:'Thriller',sc:'lot',cap:['Previously: a car parked.','Now: it leaves.','…','Another car parks.','The cycle continues.','THE END'],rev:'You have not seen the first three. You did not need to.'},
 {t:'ATTACK OF THE 50 FT DUCK',g:'Horror',sc:'city',cap:['The city sleeps.','A duck. Fifty feet tall.','It does not attack.','It floats around for a bit.','The mayor issues a statement.','THE END'],rev:'The title is misleading. The duck was very calm. So are you, now.'},
 {t:'SWANS ARE NOT YOUR FRIENDS',g:'Documentary',sc:'lake',cap:['This is a swan.','It looks nice.','It is not nice.','We asked it for comment.','It hissed.','THE END'],rev:'Important. Upsetting. You knew all of it already.'}];
const TH_LEN=40;/* seconds of real time a feature runs; two hours of game time go by */
const thFilm=()=>TH_FILMS[((G.day||1)-1)%TH_FILMS.length];
const ROYALE=interior('theater',{name:'The Royale',kind:'biz',hours:[12,1],door:{x:76,z:-63.1},out:{x:76,z:-64.6,h:Math.PI},
 hello:'Red carpet, gold rope, the smell of butter from 1974. Opal is at the counter (T).'});
Object.assign(ROBPAY,{theater:[20,70]});Object.assign(ROBNAME,{theater:'The Royale'});
Object.assign(BUFFN,{cinema:'Moved by cinema'});Object.assign(BUFFTX,{cinema:'You saw a film. You have opinions now. A little happier.'});
const TH={on:false,t:0,f:null,seat:null,crowd:[],draw:0,cv:null,tex:null};
/* the canvas that draws the film: a scene for the film's setting, a slow camera drift, a caption in white */
function thFrame(){const c=TH.cv,g=c.getContext('2d'),W=c.width,H=c.height,f=TH.f||thFilm(),t=TH.on?TH.t:0,k=Math.min(f.cap.length-1,Math.floor(t/TH_LEN*f.cap.length));
 g.fillStyle='#000';g.fillRect(0,0,W,H);
 if(!TH.on){g.fillStyle='#1a1216';g.fillRect(0,0,W,H);g.fillStyle='#c9a24c';g.font='bold 34px Georgia, serif';g.textAlign='center';g.fillText('THE ROYALE',W/2,H/2-14);g.fillStyle='#e9e2d0';g.font='18px Georgia, serif';g.fillText('Please do not honk during the feature.',W/2,H/2+20);return;}
 const end=k===f.cap.length-1,dx=Math.sin(t*.4)*8;
 if(!end){const sky={kitchen:['#e8d9b8','#c9a77a'],desert:['#f2b25a','#d9783a'],lot:['#7c8790','#4a5258'],city:['#10142a','#2a2050'],lake:['#9cc4e0','#5a8aa8']}[f.sc];
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,sky[0]);gr.addColorStop(1,sky[1]);g.fillStyle=gr;g.fillRect(0,0,W,H);
  const gy=H*.72;g.fillStyle={kitchen:'#8a5a3a',desert:'#c9893e',lot:'#3a3a3c',city:'#0a0a12',lake:'#3a6a8a'}[f.sc];g.fillRect(0,gy,W,H-gy);
  if(f.sc==='desert'){g.fillStyle='#ffe9a0';g.beginPath();g.arc(W*.5,gy-60,26,0,7);g.fill();}
  if(f.sc==='city'){g.fillStyle='#05050a';for(let i=0;i<9;i++){const bw=40+(i*37)%30,bh=50+(i*53)%90;g.fillRect(i*58-10+dx*.3,gy-bh,bw,bh);}g.fillStyle='#f6e08a';for(let i=0;i<30;i++)g.fillRect((i*71)%W+dx*.3,gy-20-(i*29)%110,4,5);}
  if(f.sc==='lot'){g.strokeStyle='#e8e4d8';g.lineWidth=3;for(let i=0;i<8;i++){g.beginPath();g.moveTo(i*70+dx,gy+4);g.lineTo(i*70-30+dx,H);g.stroke();}}
  if(f.sc==='kitchen'){g.fillStyle='#6a4a30';g.fillRect(W*.2+dx,gy-8,W*.6,10);}
  if(f.sc==='lake'){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=2;for(let i=0;i<6;i++){g.beginPath();g.moveTo(40+i*80+dx,gy+20+(i%3)*14);g.lineTo(80+i*80+dx,gy+20+(i%3)*14);g.stroke();}}
  /* the cast, in silhouette, by setting and shot */
  const sil=(x,y,s,kind)=>{g.save();g.translate(x,y);g.scale(s,s);g.fillStyle='#111';
   if(kind==='loaf'){g.fillStyle='#b5793a';g.beginPath();g.ellipse(0,-14,34,16,0,Math.PI,0);g.fill();g.fillRect(-34,-14,68,14);}
   else if(kind==='car'){g.fillRect(-50,-26,100,18);g.fillRect(-28,-42,56,18);g.beginPath();g.arc(-30,-6,9,0,7);g.arc(30,-6,9,0,7);g.fill();}
   else{const swan=kind==='swan',duck=kind==='duck';g.fillStyle=swan?'#f4f4f4':duck?'#e8c040':'#111';g.beginPath();g.ellipse(0,-22,26,15,0,0,7);g.fill();g.lineWidth=swan?7:8;g.strokeStyle=g.fillStyle;g.beginPath();g.moveTo(14,-28);g.quadraticCurveTo(swan?34:24,swan?-60:-50,swan?18:26,swan?-70:-58);g.stroke();g.beginPath();g.arc(swan?18:26,swan?-72:-60,8,0,7);g.fill();g.fillStyle='#e07a1a';g.beginPath();g.moveTo((swan?18:26)+6,(swan?-74:-62));g.lineTo((swan?18:26)+20,(swan?-71:-59));g.lineTo((swan?18:26)+6,(swan?-68:-56));g.fill();}
   g.restore();};
  const gy2=gy+6;
  if(f.sc==='kitchen'){if(k<4)sil(W*.5+dx,gy-6,1,'loaf');if(k>=2)sil(W*.25+dx+(k>=4?40:0),gy2,1,'goose');}
  else if(f.sc==='desert'){sil(W*.22+dx,gy2,1,'goose');if(k>=1){g.save();g.translate(W*.78+dx,0);g.scale(-1,1);sil(0,gy2,1,'goose');g.restore();}if(k===2||k===3){g.fillStyle='#fff';g.font='bold 40px Impact, Arial';g.textAlign='center';g.fillText('HONK',k===2?W*.3:W*.7,gy-90);}}
  else if(f.sc==='lot'){if(k===0||k===3||k===4)sil(W*.5+dx,gy2+20,1,'car');if(k===1)sil(W*.5+dx+t*6%200,gy2+20,1,'car');}
  else if(f.sc==='city'){if(k>=1){g.save();g.globalAlpha=.95;sil(W*.55+dx*2,gy+30,3.4,'duck');g.restore();}}
  else if(f.sc==='lake'){sil(W*.5+dx,gy2+8,1.4,'swan');if(k===4){g.fillStyle='#fff';g.font='italic bold 34px Georgia, serif';g.textAlign='center';g.fillText('hssssss',W*.72,gy-80);}}
  /* film grain and a flicker */
  g.fillStyle=`rgba(255,255,255,${.03+Math.random()*.04})`;g.fillRect(0,0,W,H);g.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<40;i++)g.fillRect(Math.random()*W,Math.random()*H,1.5,1.5);}
 g.textAlign='center';g.fillStyle=end?'#e9e2d0':'#fff';g.font=end?'bold 46px Georgia, serif':'bold 22px Georgia, serif';g.shadowColor='#000';g.shadowBlur=6;
 if(t<3){g.fillStyle='#000';g.fillRect(0,0,W,H);g.fillStyle='#c9a24c';g.font='bold 34px Georgia, serif';g.fillText(f.t,W/2,H/2);g.fillStyle='#e9e2d0';g.font='16px Georgia, serif';g.fillText('A Westhaven Picture · '+f.g,W/2,H/2+28);}
 else g.fillText(f.cap[k],W/2,end?H/2+14:H-22);g.shadowBlur=0;}
/* ---- outside ---- */
{const bg=new THREE.Group();scene.add(bg);const X0=66,X1=86,Z0=-62.5,Z1=-48.5,CX=76;
 bldg(bg,X0,X1,Z0,Z1,8,0xb8a07c,{map:TX.brick,shop:false,windows:false,label:'THEATER',front:'n'});BIG.push({x:CX,z:-55.5,name:'THE ROYALE'});
 const lit=(hex,i=1.6)=>new THREE.MeshStandardMaterial({color:col(hex),emissive:col(hex),emissiveIntensity:i,roughness:.4});
 const red=lit(0xff2a2a,2),grn=lit(0x29e07a,1.8),wht=M(0xf4f1ea,{roughness:.6}),gold=M(0xc9a24c,{metalness:.6,roughness:.35}),dk=M(0x1d1f22,{roughness:.5});
 const F=-1;/* the front looks toward −z */const fz=d=>Z0+F*d;
 /* a cream stucco face over the brick, with a dark base and two pilasters */
 box(20.4,8,.2,M(0xe9dfc8,{roughness:.85}),CX,4,fz(.1),bg);box(20.6,.5,.3,dk,CX,.25,fz(.15),bg);
 for(const sx of [-1,1]){box(1.2,8.4,.4,M(0xd8cbb0),CX+sx*9.6,4.2,fz(.2),bg);}
 /* the doors: a band of dark glass, brass push bars, a gold transom */
 box(9,2.7,.1,dk,CX,1.35,fz(.22),bg);for(let i=0;i<4;i++){mesh(new THREE.PlaneGeometry(1.9,2.3),sharedWin,CX-3.3+i*2.2,1.3,fz(.28),bg,false).rotation.y=Math.PI;box(.9,.06,.06,gold,CX-3.3+i*2.2,1.15,fz(.32),bg,false);}
 box(9.2,.35,.12,gold,CX,2.85,fz(.24),bg);
 /* poster cases either side, lit, with this week's films */
 const poster=i=>{const f=TH_FILMS[i];const t=ctex(128,192,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,['#2a1a3a','#7a2a1a','#1a2a3a','#0a1a10','#1a3a4a'][i]);gr.addColorStop(1,'#050505');g.fillStyle=gr;g.fillRect(0,0,w,h);
   g.fillStyle='#f4d27a';g.font='bold 15px Georgia, serif';g.textAlign='center';const ws=f.t.split(/[ :]+/);let y=34;let ln='';for(const wd of ws){if(g.measureText(ln+' '+wd).width>110){g.fillText(ln.trim(),w/2,y);y+=18;ln='';}ln+=' '+wd;}g.fillText(ln.trim(),w/2,y);
   g.fillStyle='#e9e2d0';g.font='italic 10px Georgia, serif';g.fillText(f.g.toUpperCase(),w/2,h-36);g.fillText('“'+['It is bread.','Loud.','It parks.','Calm, actually.','Hiss.'][i]+'”',w/2,h-20);
   g.fillStyle='rgba(255,255,255,.15)';g.beginPath();g.arc(w/2,h*.55,30,0,7);g.fill();},false);
  return new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.55,roughness:.3});};
 [[CX-7.2,0],[CX-5.5,1],[CX+5.5,3],[CX+7.2,4]].forEach(([x,i])=>{box(1.5,2.3,.16,gold,x,1.55,fz(.28),bg);mesh(new THREE.PlaneGeometry(1.3,2.05),poster(i),x,1.55,fz(.37),bg,false).rotation.y=Math.PI;});
 /* the soffit canopy over the sidewalk: white, flat, rows of bulbs under it */
 const CD=3.6,CY=3.4;box(17,.5,CD,wht,CX,CY+.25,fz(CD/2+.2),bg);
 {const bm=lit(0xfff1c4,1.4),geo=new THREE.SphereGeometry(.07,8,6);const pts=[];for(let i=0;i<14;i++)for(let j=0;j<3;j++)pts.push([CX-7.8+i*1.2,fz(.9+j*1.1)]);const im=new THREE.InstancedMesh(geo,bm,pts.length);const o=new THREE.Object3D();pts.forEach((p,k)=>{o.position.set(p[0],CY-.05,p[1]);o.updateMatrix();im.setMatrixAt(k,o.matrix);});bg.add(im);}
 /* the marquee: white boards on the front and the two angled ends, red and black letters, neon above and below */
 const board=(lines,w)=>{const t=ctex(1024,Math.round(1024*1.5/w),(g,W,H)=>{g.fillStyle='#f6f4ee';g.fillRect(0,0,W,H);g.strokeStyle='#d8d4c8';for(let y=H/lines.length;y<H;y+=H/lines.length){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}
   lines.forEach((l,i)=>{g.fillStyle=l[1];let fs=Math.floor(H/lines.length*.74);g.font=`900 ${fs}px Impact, 'Arial Narrow', Arial`;while(g.measureText(l[0]).width>W*.94&&fs>8){fs--;g.font=`900 ${fs}px Impact, 'Arial Narrow', Arial`;}g.textAlign='center';g.textBaseline='middle';g.fillText(l[0],W/2,(i+.55)*H/lines.length);});},false);
  return new THREE.MeshStandardMaterial({map:t,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:.35,roughness:.5});};
 const MY=CY+1.25,MH=1.5;/* boards are MH tall */const front=fz(CD+.25);
 box(13,MH+.2,.3,dk,CX,MY,front+.0,bg);mesh(new THREE.PlaneGeometry(12.6,MH),board([['NOW SHOWING','#c0201e'],[TH_FILMS[0].t+' · '+TH_FILMS[1].t,'#1a1a1a'],['LATE SHOW: '+TH_FILMS[4].t,'#c0201e']],12.6),CX,MY,front-.16,bg,false).rotation.y=Math.PI;
 for(const y of [MY+MH/2+.14,MY-MH/2-.14])box(13.2,.08,.08,y>MY?red:grn,CX,y,front-.18,bg,false);
 for(const sx of [-1,1]){const g=new THREE.Group();g.position.set(CX+sx*7.6,MY,fz(CD/2+.6));g.rotation.y=Math.PI+sx*-.62;bg.add(g);
  box(3.4,MH+.2,.3,dk,0,0,0,g);mesh(new THREE.PlaneGeometry(3.1,MH),board(sx<0?[['MATINEES','#c0201e'],['DAILY','#1a1a1a'],['NOON','#c0201e']]:[['NO HONKING','#c0201e'],['DURING','#1a1a1a'],['FEATURE','#c0201e']],3.1),0,0,.16,g,false);
  for(const y of [MH/2+.14,-MH/2-.14])box(3.6,.08,.08,y>0?red:grn,0,y,.18,g,false);
  /* THEATRE in red neon letters standing on the corner */
  const tt=ctex(512,96,(g2,W,H)=>{g2.clearRect(0,0,W,H);g2.font="900 78px Impact, 'Arial Narrow', Arial";g2.textAlign='center';g2.textBaseline='middle';g2.shadowColor='#ff2a2a';g2.shadowBlur=14;g2.fillStyle='#ff4a3a';g2.fillText('THEATRE',W/2,H/2+4);},false);
  const tm=new THREE.MeshStandardMaterial({map:tt,transparent:true,alphaTest:.2,emissive:col(0xff3a2a),emissiveMap:tt,emissiveIntensity:2,side:THREE.DoubleSide});
  box(3.2,.08,.25,dk,0,MH/2+.2,0,g);mesh(new THREE.PlaneGeometry(3.3,.62),tm,0,MH/2+.56,.02,g,false);}
 /* the crest: a fan sunburst in blue and gold above the canopy, the name across it in red neon */
 {const ft=ctex(512,256,(g,W,H)=>{g.clearRect(0,0,W,H);const cx=W/2,cy=H;g.save();g.beginPath();g.arc(cx,cy,H-2,Math.PI,0);g.closePath();g.clip();
   for(let i=0;i<14;i++){const a0=Math.PI+i*Math.PI/14,a1=a0+Math.PI/14;g.fillStyle=i%2?'#1d4f8a':'#2c6cb0';g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,H,a0,a1);g.closePath();g.fill();}
   g.strokeStyle='#d8b04a';g.lineWidth=7;for(const r of [H-6,H*.42]){g.beginPath();g.arc(cx,cy,r,Math.PI,0);g.stroke();}g.lineWidth=3;for(let i=0;i<=14;i++){const a=Math.PI+i*Math.PI/14;g.beginPath();g.moveTo(cx+Math.cos(a)*H*.42,cy+Math.sin(a)*H*.42);g.lineTo(cx+Math.cos(a)*H,cy+Math.sin(a)*H);g.stroke();}
   g.fillStyle='#d8b04a';g.beginPath();g.arc(cx,cy,H*.42,Math.PI,0);g.fill();g.restore();},false);
  const fm=new THREE.MeshStandardMaterial({map:ft,transparent:true,alphaTest:.3,roughness:.5,emissive:col(0x4a7ac0),emissiveMap:ft,emissiveIntensity:.25,side:THREE.DoubleSide});
  const fan=mesh(new THREE.PlaneGeometry(9,4.5),fm,CX,MY+MH/2+.35+2.25,fz(.35),bg,false);fan.rotation.y=Math.PI;
  const nt=ctex(512,128,(g,W,H)=>{g.clearRect(0,0,W,H);g.font="900 96px 'Arial Narrow', Impact, Arial";g.textAlign='center';g.textBaseline='middle';g.shadowColor='#ff2020';g.shadowBlur=18;g.fillStyle='#ff3a30';g.fillText('ROYALE',W/2,H/2+6);g.shadowBlur=0;g.strokeStyle='#ffd0c8';g.lineWidth=2;g.strokeText('ROYALE',W/2,H/2+6);},false);
  const nm=mesh(new THREE.PlaneGeometry(6.4,1.6),new THREE.MeshStandardMaterial({map:nt,transparent:true,alphaTest:.2,emissive:col(0xff3a2a),emissiveMap:nt,emissiveIntensity:2.2,side:THREE.DoubleSide}),CX,MY+MH/2+1.75,fz(.5),bg,false);nm.rotation.y=Math.PI;
  /* green neon outlining the fan */const arc=new THREE.Mesh(new THREE.TorusGeometry(4.45,.05,6,40,Math.PI),grn);arc.position.set(CX,MY+MH/2+.35,fz(.42));bg.add(arc);}
 /* chevron panels on the pilasters, gold and green */
 {const ct=ctex(64,256,(g,W,H)=>{g.fillStyle='#16382a';g.fillRect(0,0,W,H);g.strokeStyle='#d8b04a';g.lineWidth=5;for(let y=-20;y<H+20;y+=26){g.beginPath();g.moveTo(4,y+16);g.lineTo(W/2,y);g.lineTo(W-4,y+16);g.stroke();}},false);
  const cm=new THREE.MeshStandardMaterial({map:ct,roughness:.5,emissive:col(0xffffff),emissiveMap:ct,emissiveIntensity:.15});for(const sx of [-1,1]){const p=mesh(new THREE.PlaneGeometry(.9,3.4),cm,CX+sx*9.6,CY+2.7,fz(.42),bg,false);p.rotation.y=Math.PI;box(.12,3.6,.08,red,CX+sx*9.6,CY+2.7,fz(.45),bg,false);}}
 /* a little ticket booth by the left doors */
 {const bx=CX-3.8,bz=fz(1.1);box(1.5,1.1,1.2,M(0x7a1a1a,{roughness:.5}),bx,.55,bz,bg);box(1.6,.08,1.3,gold,bx,1.12,bz,bg);mesh(new THREE.PlaneGeometry(1.3,.9),sharedWin,bx,1.6,bz-.6,bg,false).rotation.y=Math.PI;box(1.6,.12,1.3,M(0x7a1a1a),bx,2.1,bz,bg);
  const tk=signTex('TICKETS','#7a1a1a','#f4d27a',512,110,'900 80px Impact, Arial');mesh(new THREE.PlaneGeometry(1.3,.28),new THREE.MeshStandardMaterial({map:tk,emissive:col(0xffffff),emissiveMap:tk,emissiveIntensity:.5}),bx,2.3,bz-.61,bg,false).rotation.y=Math.PI;addCol(bx-.75,bx+.75,bz-.6,bz+.6,2.2);}
 /* a red carpet out to the curb, on brass stanchions with a rope */
 strip(CX-1.1,CX+1.1,-66.4,Z0,.106,M(0x8a1a1e,{roughness:1}),2);
 for(const sx of [-1,1])for(const z of [-64.2,-65.8]){cyl(.04,.06,.95,gold,CX+sx*1.5,.48,z,bg,8);sph(.07,gold,CX+sx*1.5,.98,z,bg,8,6);}
 for(const sx of [-1,1]){const r=cyl(.025,.025,1.6,M(0x8a1a1e),CX+sx*1.5,.82,-65,bg,6);r.rotation.x=Math.PI/2;}
 for(const m of bg.children)if(m.isMesh)m.receiveShadow=true;}
/* ---- inside: lobby by the door, auditorium toward the screen ---- */
{const I=bizRoom(ROYALE,14,20,0x5a1a22,0x3a1a1a),g=I.bg;
 const velvet=M(0x7a1a22,{roughness:.95}),gold=M(0xc9a24c,{metalness:.6,roughness:.35}),dk=M(0x1a1416,{roughness:.8});
 /* carpet, a velvet curtain either side of the screen, the screen itself (a canvas the projector draws on) */
 box(13.6,.02,19.6,M(0x6a1a20,{roughness:1}),I.X(0),.06,I.Z(0),g,false);
 TH.cv=document.createElement('canvas');TH.cv.width=512;TH.cv.height=224;TH.tex=new THREE.CanvasTexture(TH.cv);if(THREE.SRGBColorSpace)TH.tex.colorSpace=THREE.SRGBColorSpace;
 thFrame();TH.tex.needsUpdate=true;
 box(8.2,2.5,.1,dk,I.X(0),1.62,I.Z(-9.8),g);mesh(new THREE.PlaneGeometry(7.6,2.2),new THREE.MeshBasicMaterial({map:TH.tex}),I.X(0),1.62,I.Z(-9.72),g,false);
 for(const sx of [-1,1]){for(let i=0;i<5;i++)cyl(.18,.18,2.75,velvet,I.X(sx*(4.3+i*.32)),1.38,I.Z(-9.6),g,8);box(2.2,.3,.3,gold,I.X(sx*5),2.8,I.Z(-9.6),g);}
 box(10,.4,.4,velvet,I.X(0),2.85,I.Z(-9.6),g);box(9,.4,.9,M(0x3a2a24),I.X(0),.2,I.Z(-9.2),g);/* a low stage */
 /* seats: five rows of red seats with an aisle up the middle */
 const seatAt=[];for(let r=0;r<5;r++)for(const sx of [-1,1])for(let c=0;c<4;c++){const x=sx*(1.4+c*.85),z=-5.4+r*1.6,y=r*.0;box(.7,.45,.6,velvet,I.X(x),.32,I.Z(z),g);box(.7,.7,.12,velvet,I.X(x),.75,I.Z(z+.3),g);box(.08,.5,.6,dk,I.X(x-.39),.3,I.Z(z),g);seatAt.push([x,z]);}
 for(let r=0;r<5;r++)for(const sx of [-1,1])addCol(I.X(sx*1.05),I.X(sx*4.25),I.Z(-5.7+r*1.6),I.Z(-5.05+r*1.6),.5);
 /* the audience: whoever came */
 for(const [x,z] of seatAt){if(hrand(x*7,z*3,4)<.55)continue;const c=seatCritter(pick(['raccoon','possum','squirrel','duck','rabbit','fox','skunk']),I,x,z,Math.PI,.62);c.g.position.y=.42;TH.crowd.push(c);}
 /* the lobby: concession counter with a popcorn machine, a rope line, posters */
 box(4.2,1,.8,M(0x7a1a1a,{roughness:.5}),I.X(4.4),.5,I.Z(6.2),g);box(4.3,.08,.9,gold,I.X(4.4),1.04,I.Z(6.2),g);addCol(I.X(2.3),I.X(6.5),I.Z(5.8),I.Z(6.6),1.1);
 {const pm=box(.8,1,.6,M(0xc0201e,{roughness:.4}),I.X(5.6),1.58,I.Z(6.2),g);box(.7,.7,.5,sharedWin,I.X(5.6),1.6,I.Z(5.88),g,false);for(let i=0;i<10;i++)sph(.05,M(0xf6e7a8),I.X(5.4+(i%4)*.12),1.32+Math.floor(i/4)*.08,I.Z(6.0),g,6,4);}
 wallSign(I,'CONCESSIONS','#7a1a1a','#f4d27a',4.4,7.85,3.4,2.4,Math.PI);
 for(const sx of [-1,1])for(const z of [3.2,5.2]){cyl(.04,.06,.95,gold,I.X(sx*1.6),.48,I.Z(z),g,8);sph(.07,gold,I.X(sx*1.6),.98,I.Z(z),g,8,6);}
 TH.seat={x:I.X(0),z:I.Z(-1.2)};}
const OPAL=bizOwner('opal','Opal','Opal · The Royale',{skin:0xd9a37a,shirt:0x7a1a22,jacket:0x1a1416,pants:0x1a1416,hair:0xb8b4ac,bun:true,glasses:0x8a6a3a},ROYALE,4.4,7.1,Math.PI);
OPAL.menu=()=>{const f=thFilm(),o=[];
 if(bizOpen(ROYALE)&&!TH.on)o.push(bizBuy(`A ticket: ${f.t}`,8,'Opal',()=>setTimeout(thStart,60)));
 o.push(bizBuy('Popcorn (large, mostly butter)',4,'Opal',()=>spawnFood('chips','Popcorn (large, mostly butter)')));
 o.push(['What’s playing this week?',()=>setTimeout(()=>showDlg('Opal · The Royale',`“Today: ${f.t}. ${f.g}. Tomorrow something else. We get one print of each and we play it until it breaks.”`,[]),60)]);
 o.push(['Rob the register',()=>robStore('theater',OPAL)]);
 return [o,TH.on?'“Shh. It’s on.”':pick(['“One adult? One… goose. I’ll allow it. No honking during the feature.”','“The Royale has been here since 1931. The popcorn has been here since 1974.”','“We have the only screen in Westhaven. It is also the only screen in Westhaven.”'])];};
function thStart(){if(TH.on)return;TH.on=true;TH.t=0;TH.f=thFilm();TH.honks=0;goose.pos.set(TH.seat.x,0,TH.seat.z);goose.h=Math.PI;goose.speed=0;cam.yaw=0;
 toast(`<em>${esc(TH.f.t)}</em>Sit tight. Walk away and you miss the end.`);}
function thStop(why){TH.on=false;thFrame();TH.tex.needsUpdate=true;if(why)toast(why);}
function thUpdate(dt){if(INSIDE!==ROYALE){if(TH.on)thStop();return;}
 for(const c of TH.crowd){critterAnim(c,dt,0,{mood:'calm'});c.g.position.y=Math.max(.42,c.g.position.y-dt*.5);}
 TH.draw-=dt;if(!TH.on){if(TH.draw<0){TH.draw=1;}return;}
 TH.t+=dt;G.time=(G.time+dt*(2/TH_LEN))%24;
 if(Math.hypot(goose.pos.x-TH.seat.x,goose.pos.z-TH.seat.z)>2.2){thStop('<em>You walked out.</em>Opal noted it. Opal notes everything.');return;}
 if(TH.draw<0){TH.draw=.08;thFrame();TH.tex.needsUpdate=true;}
 const f=TH.f,k=Math.floor(TH.t/TH_LEN*f.cap.length);if(k!==TH.k){TH.k=k;if(k>0&&Math.random()<.6)for(const c of TH.crowd)if(Math.random()<.5)c.g.position.y=.55;}
 if(TH.t>=TH_LEN){const f2=TH.f;thStop();buff('cinema',240);buff('relaxed',90,true);if(typeof healGoose==='function')healGoose(10);
  SAVE.films=SAVE.films||[];if(!SAVE.films.includes(f2.t))SAVE.films.push(f2.t);persist();
  toast(`<em>${esc(f2.t)} ★★★${SAVE.films.length>=5?'★':'☆'}☆</em>${esc(f2.rev)}${SAVE.films.length===TH_FILMS.length?' That’s every film on the bill. You are a cinephile now. Insufferable.':''}`);sayText(OPAL,pick(['Did you like it? Don’t tell me. I’ve seen it nine hundred times.','Mind the popcorn on the way out.','Same time tomorrow. Different film. Same popcorn.']),true);}}
{const _bu=bizUpdate;bizUpdate=function(dt){_bu(dt);thUpdate(dt);};}

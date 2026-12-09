/* ---------- facades: no two businesses on a street alike. bldg(...,{fac:{...}}) hands the front of a building to fcdBuild, which
   lays on a style (victorian, deco, mid-century, modern, western false front, colonial, dive bar, cottage, painted shopfront,
   plain box), its own door and windows, a window display painted for the trade behind the glass, neon in the window, and the
   kind of sign the trade would hang (a board, loose letters, a neon tube, a 1960s pylon, letters on the roof, paint on the wall,
   an old ghost ad on a side wall). fcdSite builds a lot under construction.
   Everything is in the front group's frame: x along the face (-L/2..L/2), +z out to the street, y up, the door at x=dx. ---------- */
const FCDT={};function fcdTex(k,w,h,fn,wrap=false){return FCDT[k]||(FCDT[k]=ctex(w,h,fn,wrap));}
const FCDM={};function fcdMat(k,mk){return FCDM[k]||(FCDM[k]=mk());}
/* wall finishes the stock textures don't have */
const FCDW={
 stucco:()=>fcdTex('w_stucco',256,256,(g,w,h)=>{speckle(g,w,h,'#e9e4da',['#d8d2c6','#f4f0e8','#cfc8bb'],7000,2,.6);},true),
 stone:()=>fcdTex('w_stone',256,256,(g,w,h)=>{g.fillStyle='#8a8478';g.fillRect(0,0,w,h);let y=0;while(y<h){const rh=18+Math.random()*22;let x=-Math.random()*40;while(x<w){const rw=30+Math.random()*50;const v=150+Math.random()*60|0;g.fillStyle=`rgb(${v},${v-6|0},${v-16|0})`;g.fillRect(x+2,y+2,rw-4,rh-4);x+=rw;}y+=rh;}},true),
 block:()=>fcdTex('w_block',256,256,(g,w,h)=>{g.fillStyle='#8d8d88';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=32)for(let x=-(y/32%2)*32;x<w;x+=64){const v=165+Math.random()*25|0;g.fillStyle=`rgb(${v},${v},${v-4})`;g.fillRect(x+2,y+2,60,28);}},true),
 batten:()=>fcdTex('w_batten',256,256,(g,w,h)=>{g.fillStyle='#f0ece4';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=32){g.fillStyle='rgba(0,0,0,.12)';g.fillRect(x,0,3,h);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+6,0,4,h);g.fillStyle='rgba(0,0,0,.08)';g.fillRect(x+10,0,2,h);}},true),
 tile:()=>fcdTex('w_tile',256,256,(g,w,h)=>{for(let y=0;y<8;y++)for(let x=0;x<8;x++){const v=225+Math.random()*25|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x*32,y*32,32,32);}g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=2;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(i*32,0);g.lineTo(i*32,h);g.moveTo(0,i*32);g.lineTo(w,i*32);g.stroke();}},true),
 shingle:()=>fcdTex('w_shingle',256,256,(g,w,h)=>{g.fillStyle='#5a4a40';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=20)for(let x=-(y/20%2)*16;x<w;x+=32){const v=80+Math.random()*40|0;g.fillStyle=`rgb(${v},${v*.8|0},${v*.7|0})`;g.fillRect(x+1,y,30,18);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x+1,y+16,30,3);}},true),
 chevron:()=>fcdTex('w_chev',256,64,(g,w,h)=>{g.fillStyle='#f3e9d6';g.fillRect(0,0,w,h);g.strokeStyle='#1f6f6a';g.lineWidth=7;for(let r=0;r<2;r++){g.beginPath();for(let x=0;x<=w;x+=32)g.lineTo(x,(x/32%2?14:42)+r*10);g.stroke();}g.fillStyle='#c9a24c';g.fillRect(0,0,w,6);g.fillRect(0,h-6,w,6);},true),
 enamel:()=>fcdTex('w_enamel',256,64,(g,w,h)=>{const cs=['#2c8c8a','#f2c230','#e8eef0','#e05a3a'];for(let i=0;i<8;i++){g.fillStyle=cs[i%4];g.fillRect(i*32,0,32,h);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(i*32+3,3,26,8);}},true)};
/* what's behind the glass, painted for the trade: a lit room, the goods, a reflection across the pane */
function fcdDisp(kind){return fcdTex('d_'+kind,512,256,(g,W,H)=>{
 const room=(wall,floor)=>{g.fillStyle=wall;g.fillRect(0,0,W,H);g.fillStyle=floor;g.fillRect(0,H*.78,W,H*.22);for(let i=0;i<3;i++){const gr=g.createRadialGradient(W*(.2+i*.3),0,4,W*(.2+i*.3),0,H*.7);gr.addColorStop(0,'rgba(255,240,200,.35)');gr.addColorStop(1,'rgba(255,240,200,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);}};
 const R=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);},C=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill();},E=(x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,7);g.fill();};
 const shelves=(y0,n,gap,c='#6a4a30')=>{for(let i=0;i<n;i++)R(10,y0+i*gap,W-20,5,c);};
 const pal=['#c0392b','#2c5fa8','#f2c230','#2e8b57','#9b59b6','#e67e22','#ecf0f1','#e84393'];
 switch(kind){
  case 'diner':room('#f3e6c8','#222');for(let x=0;x<W;x+=24)for(let y=H*.78;y<H;y+=12)R(x+((y/12|0)%2)*12,y,12,12,'#eee');R(0,H*.5,W,H*.08,'#c0392b');R(0,H*.58,W,H*.2,'#d8dde2');for(let i=0;i<7;i++){const x=40+i*68;R(x-2,H*.62,4,H*.16,'#aab');E(x,H*.62,16,6,'#c0392b');}for(let i=0;i<3;i++){E(120+i*120,H*.46,22,7,'#d9a066');R(98+i*120,H*.41,44,4,'rgba(255,255,255,.5)');}for(let i=0;i<4;i++){R(60+i*120,0,3,H*.16,'#333');g.fillStyle='#c0392b';g.beginPath();g.moveTo(44+i*120,H*.22);g.lineTo(78+i*120,H*.22);g.lineTo(61+i*120,H*.14);g.fill();}R(W*.62,H*.14,W*.3,H*.18,'#2a2a2a');g.fillStyle='#f2c230';g.font='bold 22px Arial';g.fillText('PIE · COFFEE · PIE',W*.64,H*.26);break;
  case 'pawn':room('#4a3a2e','#2a2018');shelves(H*.42,2,H*.2);for(let i=0;i<4;i++){const x=60+i*110,y=H*.12;R(x-3,y,6,46,'#3a2a1e');C(x,y+58,16,['#c97a2a','#1d1d1d','#a33a2e','#d9a066'][i]);C(x,y+80,21,['#c97a2a','#1d1d1d','#a33a2e','#d9a066'][i]);C(x,y+74,6,'#111');}for(let i=0;i<4;i++){R(30+i*120,H*.5,70,40,'#1d1f22');R(36+i*120,H*.52,58,30,['#3d7ab8','#7fb0d8','#2a4a6a','#9fd3ff'][i]);}R(20,H*.8,W-40,H*.14,'rgba(200,220,230,.5)');for(let i=0;i<30;i++)C(40+i*15,H*.87,3,i%3?'#f2c230':'#ddd');break;
  case 'bikes':room('#e8e2d6','#9a948a');for(let i=0;i<3;i++){const x=90+i*150,y=H*.66;g.strokeStyle='#222';g.lineWidth=6;for(const s of [-1,1]){g.beginPath();g.arc(x+s*40,y,30,0,7);g.stroke();}g.strokeStyle=['#e67e22','#2c5fa8','#2e8b57'][i];g.lineWidth=7;g.beginPath();g.moveTo(x-40,y);g.lineTo(x-8,y-42);g.lineTo(x+30,y-42);g.lineTo(x+40,y);g.moveTo(x-8,y-42);g.lineTo(x,y);g.lineTo(x+30,y-42);g.stroke();}shelves(H*.2,1,0);for(let i=0;i<7;i++){g.fillStyle=pal[i];g.beginPath();g.arc(50+i*66,H*.19,20,Math.PI,0);g.fill();}break;
  case 'clothes':room('#f4e6ee','#d8c8c0');R(20,H*.18,W-40,5,'#888');for(let i=0;i<16;i++)R(30+i*29,H*.2,22,60+(i%3)*10,pal[(i*3)%8]);for(let i=0;i<3;i++){const x=110+i*150;R(x-2,H*.62,4,H*.24,'#555');E(x,H*.24,13,16,'#e8d8c8');g.fillStyle=['#e84393','#2c8c8a','#f2c230'][i];g.beginPath();g.moveTo(x-22,H*.32);g.lineTo(x+22,H*.32);g.lineTo(x+40,H*.68);g.lineTo(x-40,H*.68);g.fill();E(x,H*.86,26,6,'#555');}break;
  case 'bakery':room('#f2dcc0','#a8744c');shelves(H*.25,3,H*.2,'#8a5a32');for(let r=0;r<3;r++)for(let i=0;i<9;i++){E(40+i*52,H*.21+r*H*.2,20,10,['#c98a4a','#b5651d','#e0b070'][r]);g.strokeStyle='rgba(255,240,210,.7)';g.lineWidth=2;g.beginPath();g.moveTo(32+i*52,H*.2+r*H*.2);g.lineTo(48+i*52,H*.2+r*H*.2);g.stroke();}R(W/2-50,H*.8,100,6,'#ddd');R(W/2-40,H*.68,80,24,'#fff6f0');R(W/2-28,H*.58,56,20,'#fff6f0');R(W/2-16,H*.5,32,16,'#fff6f0');for(const y of [.68,.58,.5])R(W/2-40,H*y,80,3,'#f7a8c4');break;
  case 'donut':room('#ffe0ec','#e0c0cc');R(W*.25,H*.06,W*.5,H*.2,'#2a2a2a');for(let i=0;i<4;i++)R(W*.28,H*.1+i*10,W*(.2+i%2*.15),3,'#f2c230');for(let r=0;r<3;r++){R(30,H*.42+r*H*.16,W-60,4,'#bbb');for(let i=0;i<10;i++){const x=55+i*45,y=H*.37+r*H*.16;C(x,y,14,'#d9a066');C(x,y-1,12,pal[(i+r*3)%8]);C(x,y,4,'#ffe0ec');}}break;
  case 'rx':room('#eef4ef','#c8d0c8');R(W*.3,H*.05,W*.4,H*.12,'#2e8b57');g.fillStyle='#fff';g.font='bold 24px Arial';g.textAlign='center';g.fillText('PHARMACY',W/2,H*.14);for(let s=0;s<2;s++){const x0=20+s*260;R(x0,H*.25,230,H*.55,'#dfe6e0');for(let r=0;r<4;r++){R(x0,H*.32+r*H*.13,230,3,'#999');for(let i=0;i<14;i++)R(x0+4+i*16,H*.24+r*H*.13,12,H*.08,pal[(i+r)%8]);}}break;
  case 'laundry':room('#dfeaf2','#9fb0bc');g.strokeStyle='rgba(0,0,0,.12)';for(let x=0;x<W;x+=24){g.beginPath();g.moveTo(x,0);g.lineTo(x,H*.78);g.stroke();}for(let r=0;r<2;r++)for(let i=0;i<6;i++){const x=20+i*80,y=r?H*.48:H*.12;R(x,y,70,H*.3,'#f4f6f8');R(x,y,70,6,'#cfd6dc');C(x+35,y+H*.16,22,'#33475a');C(x+35,y+H*.16,15,r?'#5fa8d8':'#7a8a96');}for(let i=0;i<4;i++)R(60+i*120,H*.84,40,20,'#e8732a');break;
  case 'books':room('#3a2a20','#2a1d14');for(let s=0;s<4;s++){R(0,H*.1+s*H*.18,W,4,'#5a3a22');for(let x=4;x<W-10;){const bw=6+Math.random()*10,bh=H*(.1+Math.random()*.05);R(x,H*.1+s*H*.18-bh,bw,bh,pal[Math.random()*8|0]);x+=bw+1;}}const gr=g.createRadialGradient(W*.75,H*.6,4,W*.75,H*.6,90);gr.addColorStop(0,'rgba(255,210,120,.55)');gr.addColorStop(1,'rgba(255,210,120,0)');g.fillStyle=gr;g.fillRect(0,0,W,H);R(W*.2,H*.78,W*.6,8,'#6a4a30');for(let i=0;i<5;i++)R(W*.3+i*6,H*.78-12-i*9,60-i*6,9,pal[(i*5)%8]);break;
  case 'bar':room('#1a1214','#0d0a0b');R(0,H*.15,W,H*.4,'#2a2224');for(let s=0;s<2;s++){R(0,H*.32+s*H*.2,W,4,'#5a3a22');for(let i=0;i<26;i++){const x=8+i*19,bh=30+(i%4)*8;R(x,H*.32+s*H*.2-bh,8,bh,['#a86a1a','#2f6a3a','#d8c8a0','#7a1a1a'][i%4]);R(x+2,H*.32+s*H*.2-bh+4,2,bh-8,'rgba(255,255,255,.35)');}}R(W*.62,H*.05,W*.3,H*.2,'#1f3fa0');for(let i=0;i<3;i++)R(W*.65,H*.09+i*9,W*.22,4,'#fff');const gb=g.createRadialGradient(W*.3,H*.7,4,W*.3,H*.7,110);gb.addColorStop(0,'rgba(80,220,120,.35)');gb.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gb;g.fillRect(0,0,W,H);break;
  case 'realty':room('#f2efe8','#b8ae9e');for(let r=0;r<2;r++)for(let i=0;i<4;i++){const x=30+i*120,y=H*.12+r*H*.36;R(x,y,100,H*.3,'#3a2a1e');R(x+5,y+5,90,H*.3-10,'#cfe3f0');g.fillStyle=pal[(i+r*4)%8];g.fillRect(x+30,y+H*.14,40,H*.12);g.fillStyle='#5a3a2a';g.beginPath();g.moveTo(x+24,y+H*.15);g.lineTo(x+50,y+H*.06);g.lineTo(x+76,y+H*.15);g.fill();if((i+r)%3===0){g.save();g.translate(x+50,y+H*.15);g.rotate(-.4);R(-50,-8,100,16,'#c0392b');g.fillStyle='#fff';g.font='bold 13px Arial';g.textAlign='center';g.fillText('SOLD',0,5);g.restore();}}break;
  case 'plywood':g.fillStyle='#c8a26a';g.fillRect(0,0,W,H);for(let i=0;i<40;i++){g.strokeStyle=`rgba(120,80,40,${.1+Math.random()*.2})`;g.lineWidth=1+Math.random()*2;g.beginPath();const y=Math.random()*H;g.moveTo(0,y);g.bezierCurveTo(W*.3,y+10,W*.6,y-10,W,y+4);g.stroke();}R(W/2-2,0,4,H,'rgba(90,60,30,.6)');g.fillStyle='rgba(30,30,30,.75)';g.font='900 30px Impact, Arial';g.textAlign='center';g.fillText('POST NO BILLS',W*.3,H*.55);R(W*.62,H*.25,W*.22,H*.4,'#f4efe2');g.fillStyle='#c0392b';g.font='900 18px Impact, Arial';g.fillText('LOST GOOSE?',W*.73,H*.38);g.fillStyle='#333';g.font='12px Arial';g.fillText('no. he is fine.',W*.73,H*.5);return;
  case 'school':room('#f4ecd6','#b8a888');R(0,H*.06,W,H*.08,'#2e8b57');for(let i=0;i<13;i++){g.fillStyle='#fff';g.font='bold 22px Arial';g.textAlign='center';g.fillText('ABCDEFGHIJKLM'[i],20+i*37,H*.12+8);}
   for(let i=0;i<7;i++){const x=24+i*68,y=H*.22+(i%2)*14;R(x,y,54,44,'#fff');g.strokeStyle=pal[i%8];g.lineWidth=4;g.beginPath();g.arc(x+27,y+20,10,0,7);g.stroke();R(x+8,y+34,38,4,pal[(i+3)%8]);}
   for(let i=0;i<9;i++){C(30+i*54,H*.62,13,'#c0392b');R(28+i*54,H*.62-20,4,8,'#3a2a1e');E(36+i*54,H*.62-16,6,3,'#2e8b57');}break;
  case 'office':room('#e4e6e2','#8a8e8a');R(W*.08,H*.1,W*.3,H*.36,'#a8744c');for(let i=0;i<10;i++)R(W*.1+(i%4)*34,H*.13+(i/4|0)*30,26,22,['#fff','#f2e28a','#f2b8c8','#bfe0f2'][i%4]);
   R(W*.5,H*.5,W*.42,H*.28,'#5a5e64');R(W*.5,H*.48,W*.42,8,'#8a8e94');C(W*.6,H*.36,14,'#3a3e44');R(W*.85,H*.32,18,H*.46,'#2e6a3a');E(W*.86,H*.3,26,30,'#3f8a4a');break;
  case 'animal':room('#e8ecef','#9aa4a8');for(let r=0;r<2;r++)for(let i=0;i<5;i++){const x=20+i*96,y=H*.12+r*H*.33;R(x,y,86,H*.3,'#cfd6da');g.strokeStyle='#7a8488';g.lineWidth=3;for(let k=0;k<7;k++){g.beginPath();g.moveTo(x+6+k*12,y);g.lineTo(x+6+k*12,y+H*.3);g.stroke();}
    if((i+r)%3!==2){const cx=x+43,cy=y+H*.22;E(cx,cy,18,12,['#8a5a32','#f2f2f2','#2a2a2a','#d8a060'][(i+r)%4]);C(cx+14,cy-10,9,['#8a5a32','#f2f2f2','#2a2a2a','#d8a060'][(i+r)%4]);}}break;
  case 'gym':room('#d8c8a8','#c8944c');for(let x=0;x<W;x+=40)R(x,H*.78,2,H*.22,'rgba(0,0,0,.15)');R(W*.42,H*.1,W*.16,H*.12,'#fff');R(W*.47,H*.2,W*.06,4,'#e05a2a');
   for(let i=0;i<12;i++){R(20+i*40,H*.6,26,4,'#5a6470');R(22+i*40,H*.6,3,H*.18,'#5a6470');R(42+i*40,H*.6,3,H*.18,'#5a6470');}R(W*.1,H*.3,W*.2,H*.16,'#2c5fa8');g.fillStyle='#fff';g.font='bold 18px Arial';g.textAlign='center';g.fillText('BINGO THURS',W*.2,H*.4);break;
  case 'mall':room('#f2ede4','#d8d0c4');for(let i=0;i<4;i++){const x=10+i*126;R(x,H*.1,112,H*.6,['#2c5fa8','#c0392b','#2e8b57','#9b59b6'][i]);R(x+8,H*.2,96,H*.5,'#f4f1ea');for(let k=0;k<5;k++)R(x+14+k*18,H*.4,12,H*.26,pal[(i+k)%8]);}
   R(W*.38,H*.02,W*.24,H*.1,'#f2c230');g.fillStyle='#1a1a1a';g.font='bold 20px Arial';g.textAlign='center';g.fillText('SALE · SALE · SALE',W*.5,H*.09);break;
  default:room('#ece6da','#a8a094');shelves(H*.3,3,H*.18);for(let r=0;r<3;r++)for(let i=0;i<16;i++)R(16+i*30,H*.3+r*H*.18-22,22,22,pal[(i+r)%8]);}
 /* the glass: sky at the top, a diagonal sheen, a darker sill */
 const sk=g.createLinearGradient(0,0,0,H*.4);sk.addColorStop(0,'rgba(200,225,245,.35)');sk.addColorStop(1,'rgba(200,225,245,0)');g.fillStyle=sk;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(255,255,255,.12)';for(const [a,b] of [[.15,.1],[.32,.05],[.7,.08]]){g.beginPath();g.moveTo(W*a,0);g.lineTo(W*(a+b),0);g.lineTo(W*(a+b-.25),H);g.lineTo(W*(a-.25),H);g.fill();}
 g.fillStyle='rgba(0,0,0,.18)';g.fillRect(0,H-8,W,8);});}
function fcdDispMat(kind){return fcdMat('dm_'+kind,()=>{const t=fcdDisp(kind),m=new THREE.MeshStandardMaterial({map:t,roughness:.2,metalness:.1,emissive:col(0xfff2d8),emissiveMap:t,emissiveIntensity:0});windowMats.push(m);return m;});}
/* upstairs glass: curtains, blinds, or a dark room */
function fcdUpGlass(kind){return fcdMat('ug_'+kind,()=>{const t=fcdTex('ug_'+kind,64,96,(g,w,h)=>{const gr=g.createLinearGradient(0,0,w,h);gr.addColorStop(0,'#9fb6c4');gr.addColorStop(.55,'#3d5566');gr.addColorStop(1,'#22313b');g.fillStyle=gr;g.fillRect(0,0,w,h);
  if(kind==='curtain'){for(const s of [0,1]){g.fillStyle=s?'#c0705a':'#c0705a';g.beginPath();g.moveTo(s?w:0,0);g.lineTo(s?w-22:22,0);g.quadraticCurveTo(s?w-10:10,h*.5,s?w-16:16,h);g.lineTo(s?w:0,h);g.fill();}g.fillStyle='rgba(0,0,0,.15)';for(let i=0;i<5;i++)g.fillRect(3+i*4,0,1,h);}
  else if(kind==='blinds'){g.fillStyle='rgba(235,230,215,.85)';for(let y=0;y<h*.6;y+=5)g.fillRect(0,y,w,3.4);}
  g.fillStyle='rgba(255,255,255,.18)';g.beginPath();g.moveTo(w*.2,0);g.lineTo(w*.45,0);g.lineTo(w*.1,h);g.lineTo(0,h);g.fill();});const m=new THREE.MeshStandardMaterial({map:t,roughness:.15,metalness:.3,emissive:col(0xffd48a),emissiveMap:t,emissiveIntensity:0});windowMats.push(m);return m;});}
/* glowing text on a transparent board: neon (always on), or plain lettering (lit at night) */
function fcdTextTex(text,face,colr,opt={}){const k='tt|'+text+'|'+face+'|'+colr+'|'+(opt.neon?1:0)+'|'+(opt.stroke||'');if(FCDT[k])return FCDT[k];
 const fam=brandFam(face),wt=(face.match(/^(\d+)\s/)||[])[1]||'400',W=1024,H=opt.H||200;
 const draw=(g)=>{g.clearRect(0,0,W,H);let fs=H*.62;g.font=`${wt} ${fs}px "${fam}", Impact, Arial`;const tw=g.measureText(text).width;if(tw>W*.9){fs*=W*.9/tw;g.font=`${wt} ${fs}px "${fam}", Impact, Arial`;}g.textAlign='center';g.textBaseline='middle';
  if(opt.neon){g.lineJoin='round';g.shadowColor=colr;for(const [bl,lw,a] of [[30,10,.5],[14,6,.9]]){g.shadowBlur=bl;g.globalAlpha=a;g.strokeStyle=colr;g.lineWidth=lw;g.strokeText(text,W/2,H/2);}g.globalAlpha=1;g.shadowBlur=6;g.strokeStyle='#ffffff';g.lineWidth=2.5;g.strokeText(text,W/2,H/2);g.shadowBlur=0;}
  else{if(opt.stroke){g.lineWidth=fs*.08;g.strokeStyle=opt.stroke;g.strokeText(text,W/2,H/2);}g.fillStyle=colr;g.fillText(text,W/2,H/2);}};
 const t=ctex(W,H,draw,false);BRTX.push({t,draw,w:W,h:H,fam});return FCDT[k]=t;}
function fcdNeon(p,text,face,colr,x,y,z,w,ry=0){const t=fcdTextTex(text,face,colr,{neon:true}),hh=w*200/1024;const m=mesh(new THREE.PlaneGeometry(w,hh),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,toneMapped:false}),x,y,z,p,false);m.rotation.y=ry;m.renderOrder=2;return m;}
/* loose letters on the wall: a lit face with a shadow copy behind it */
function fcdLetters(p,text,face,colr,x,y,z,w,o={}){const t=fcdTextTex(text,face,colr,{stroke:o.stroke}),hh=w*200/1024,geo=new THREE.PlaneGeometry(w,hh);
 const sm=new THREE.MeshStandardMaterial({map:t,alphaTest:.4,roughness:.5,metalness:o.metal?.6:0,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:0});windowMats.push(sm);
 const sh=mesh(geo,new THREE.MeshBasicMaterial({map:t,color:0x000000,transparent:true,opacity:.35,depthWrite:false}),x+.05,y-.05,z,p,false);const f=mesh(geo,sm,x,y,z+.06,p,false);return f;}
/* a painted sign, worn by weather */
function fcdPaintTex(lines,face,fg,bg,W=1024,H=400,wear=.25){const k='pt|'+lines.join('/')+'|'+face+fg+bg+W+H;if(FCDT[k])return FCDT[k];const fam=brandFam(face),wt=(face.match(/^(\d+)\s/)||[])[1]||'400';
 const draw=(g)=>{g.clearRect(0,0,W,H);if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H);g.strokeStyle=fg;g.lineWidth=8;g.strokeRect(14,14,W-28,H-28);}const n=lines.length;
  lines.forEach((ln,i)=>{let fs=H/(n+.6)*(i===0?1.05:.8);g.font=`${wt} ${fs}px "${fam}", Impact, Arial`;const tw=g.measureText(ln).width;if(tw>W*.86){fs*=W*.86/tw;g.font=`${wt} ${fs}px "${fam}", Impact, Arial`;}g.fillStyle=i%2&&bg?fg:fg;g.textAlign='center';g.textBaseline='middle';g.fillText(ln,W/2,H*(i+.8)/(n+.6));});
  g.globalCompositeOperation='destination-out';for(let i=0;i<2600*wear;i++){g.globalAlpha=Math.random()*.7;g.fillRect(Math.random()*W,Math.random()*H,2+Math.random()*14,1+Math.random()*4);}g.globalCompositeOperation='source-over';g.globalAlpha=1;};
 const t=ctex(W,H,draw,false);BRTX.push({t,draw,w:W,h:H,fam});return FCDT[k]=t;}
function fcdPainted(p,lines,face,fg,bg,x,y,z,w,h,ry=0,wear=.25,op=.9){const t=fcdPaintTex(lines,face,fg,bg,1024,Math.round(1024*h/w),wear);const m=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,opacity:op,roughness:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),x,y,z,p,false);m.rotation.y=ry;return m;}
/* the 1960s pylon: a tall two-faced sign on arms off the front, letters stacked, bulbs round the edge, a star on top */
function fcdPylon(p,text,b,x,y0,y1,o={}){const g=new THREE.Group();g.position.set(x,0,0);p.add(g);const H=y1-y0,D=o.d||1.15,T=.3,zc=.35+D/2;
 const letters=[...text];const draw=(c)=>{const W=256,HH=1024;c.fillStyle=b.bg;c.fillRect(0,0,W,HH);c.strokeStyle=b.ac||b.fg;c.lineWidth=10;c.strokeRect(22,22,W-44,HH-44);
  for(let i=0;i<22;i++)for(const s of [0,1]){c.fillStyle='#fff6c8';c.beginPath();c.arc(s?W-11:11,20+i*(HH-40)/21,6,0,7);c.fill();}
  const fam=brandFam(b.f),n=letters.length,cell=(HH-120)/n;let fs=Math.min(cell*.86,W*.72);c.font=`900 ${fs}px "${fam}", Impact, Arial`;c.textAlign='center';c.textBaseline='middle';c.fillStyle=b.fg;letters.forEach((L,i)=>{c.fillText(L,W/2,60+cell*(i+.5));});};
 const t=ctex(256,1024,draw,false);BRTX.push({t,draw,w:256,h:1024,fam:brandFam(b.f)});
 const sm=new THREE.MeshStandardMaterial({map:t,roughness:.5,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:0});windowMats.push(sm);const fm=M(parseInt((b.ac||b.fg).slice(1),16),{metalness:.4,roughness:.4});
 box(T,H,D,fm,0,y0+H/2,zc,g);for(const s of [-1,1]){const pl=mesh(new THREE.PlaneGeometry(D*.96,H*.98),sm,s*(T/2+.01),y0+H/2,zc,g,false);pl.rotation.y=s*Math.PI/2;}
 const iron=M(0x2a2d32,{metalness:.6,roughness:.4});for(const yy of [y0+.4,y1-.6])box(.08,.12,.4,iron,0,yy,.2,g);
 const st=new THREE.Shape();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?.22:.55;st[i?'lineTo':'moveTo'](Math.cos(a)*r,-Math.sin(a)*r);}st.closePath();
 const sg=mesh(new THREE.ExtrudeGeometry(st,{depth:.12,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:col(0xf2c230),emissive:col(0xf2c230),emissiveIntensity:.25,roughness:.4}),0,y1+.65,zc,g);sg.rotation.y=Math.PI/2;box(.06,.4,.06,iron,0,y1+.15,zc,g);return g;}
/* a storefront door of a given kind, centred at x, facing +z */
function fcdDoor(p,kind,x,F,tr){const H=2.3;
 if(kind==='double'){const fm=M(F.metal||0x2a2d32,{metalness:.5,roughness:.4});for(const s of [-1,1]){box(.84,H,.06,sharedWin,x+s*.44,H/2,.03,p,false);box(.05,H,.08,fm,x+s*.86,H/2,.05,p);box(.05,H,.08,fm,x+s*.02,H/2,.05,p);box(.5,.05,.05,M(0xc9a24c,{metalness:.8,roughness:.3}),x+s*.4,1.05,.1,p,false);}box(1.8,.08,.1,fm,x,H,.05,p);box(1.8,.08,.1,fm,x,.04,.05,p);if(F.transom!==false)box(1.7,.4,.05,sharedWin,x,H+.3,.03,p,false);return;}
 if(kind==='glass'){const fm=M(F.metal||0xb8bcc0,{metalness:.7,roughness:.3});box(1.05,H,.05,sharedWin,x,H/2,.03,p,false);box(1.15,.12,.08,fm,x,H,.05,p);box(1.15,.18,.08,fm,x,.09,.05,p);for(const s of [-1,1])box(.06,H,.08,fm,x+s*.55,H/2,.05,p);box(.04,.6,.05,fm,x+.4,1.1,.1,p,false);return;}
 if(kind==='steel'){box(1.05,H,.08,M(0x3a3e44,{metalness:.5,roughness:.5}),x,H/2,.04,p);const pw=mesh(new THREE.CircleGeometry(.14,16),sharedWin,x,1.6,.09,p,false);box(.3,.05,.06,M(0xb8bcc0,{metalness:.8}),x+.32,1.0,.1,p,false);return;}
 if(kind==='arched'){panelDoor(p,x,.02,1.0,H,F.doorCol||0x3a2a1e,{trim:tr});const ag=new THREE.CircleGeometry(.62,16,0,Math.PI);mesh(ag,sharedWin,x,H+.12,.04,p,false);const tg=new THREE.TorusGeometry(.66,.06,4,16,Math.PI);mesh(tg,tr,x,H+.12,.06,p);return;}
 /* wood: a painted panel door with a glass light */
 panelDoor(p,x,.02,1.0,H,F.doorCol||0x2f4a35,{trim:tr,transom:F.transom!==false});box(.6,.8,.03,sharedWin,x,1.65,.1,p,false);}
/* the ground floor: piers, display windows (by kind), risers, the door */
function fcdStorefront(fg,L,dx,F,P,tr){const pw=P.pw||.45,dw=F.door==='double'?1.9:1.2,gt=P.gt||2.75,kick=P.kick||.5,fz=P.fz||0;const disp=fcdDispMat(F.disp||'shop');
 const zones=[[-L/2+pw,dx-dw/2-.12],[dx+dw/2+.12,L/2-pw]].filter(z=>z[1]-z[0]>.55);
 const frame=P.frame||tr,riser=P.riser||tr;
 zones.forEach(([a,b],zi)=>{const zw=b-a,cx=(a+b)/2;
  if(F.win==='bay'&&zi===0){const bw=zw*.62,bd=.55,sh=gt-kick,cy=kick+sh/2;box(bw,sh,.05,disp,cx,cy,bd,fg,false);const sw=Math.hypot((zw-bw)/2,bd);for(const s of [-1,1]){const sp=box(sw,sh,.05,disp,cx+s*(bw/2+(zw-bw)/4),cy,bd/2,fg,false);sp.rotation.y=-s*Math.atan2(bd,(zw-bw)/2);}
   box(zw+.1,kick,bd+.1,riser,cx,kick/2,bd/2,fg);box(zw+.2,.14,bd+.25,frame,cx,gt+.07,bd/2+.05,fg);for(const s of [-1,1])box(.06,sh,.06,frame,cx+s*bw/2,cy,bd+.03,fg);for(let i=1;i<3;i++)box(.04,sh,.05,frame,cx-bw/2+i*bw/3,cy,bd+.04,fg,false);return;}
  if(F.win==='blocks'){const t=fcdTex('glassblock',128,128,(g,w,h)=>{g.fillStyle='#bcd2dc';g.fillRect(0,0,w,h);for(let y=0;y<4;y++)for(let x=0;x<4;x++){const gr=g.createRadialGradient(x*32+16,y*32+16,2,x*32+16,y*32+16,18);gr.addColorStop(0,'#eaf6fa');gr.addColorStop(1,'#8fb0c0');g.fillStyle=gr;g.fillRect(x*32+2,y*32+2,28,28);}},true);
   const bm=fcdMat('gbm',()=>{const m=new THREE.MeshStandardMaterial({map:t,roughness:.3,emissive:col(0xffb070),emissiveMap:t,emissiveIntensity:0});windowMats.push(m);return m;});const bh=1.3,ww=Math.min(zw-.4,2.4);const geo=scaleUV(new THREE.PlaneGeometry(ww,bh),ww/.6,bh/.6);mesh(geo,bm,cx,1.75,.02,fg,false);box(ww+.16,.1,.12,frame,cx,1.05,.06,fg);return;}
  if(F.win==='arched'){const n=Math.max(1,Math.round(zw/1.5)),aw=zw/n-.35,ah=gt-kick-aw/2;for(let i=0;i<n;i++){const ax=a+(i+.5)*zw/n;box(aw,ah,.04,disp,ax,kick+ah/2,.02,fg,false);mesh(new THREE.CircleGeometry(aw/2,16,0,Math.PI),disp,ax,kick+ah,.02,fg,false);mesh(new THREE.TorusGeometry(aw/2+.05,.06,4,16,Math.PI),frame,ax,kick+ah,.06,fg);for(const s of [-1,1])box(.1,ah,.1,frame,ax+s*(aw/2+.05),kick+ah/2,.05,fg);box(.18,.3,.14,frame,ax,kick+ah+aw/2+.12,.07,fg);}box(zw+.1,kick,.12,riser,cx,kick/2,.06,fg);return;}
  /* plate (one big pane, a centre mullion when wide) or grid (divided lights) */
  const sh=gt-kick,cy=kick+sh/2;box(zw,sh,.04,disp,cx,cy,.02+fz,fg,false);box(zw+.1,kick,.12,riser,cx,kick/2,.06+fz,fg);
  const fw=F.win==='grid'?.07:.06;box(zw+.08,fw,.09,frame,cx,gt,.05+fz,fg);box(zw+.08,fw,.09,frame,cx,kick,.05+fz,fg);for(const s of [-1,1])box(fw,sh,.09,frame,cx+s*zw/2,cy,.05+fz,fg);
  if(F.win==='grid'){const cols=Math.max(2,Math.round(zw/.7));for(let i=1;i<cols;i++)box(.04,sh,.06,frame,a+i*zw/cols,cy,.05+fz,fg,false);box(zw,.04,.06,frame,cx,kick+sh*.7,.05+fz,fg,false);}
  else if(zw>3.2)box(.06,sh,.08,frame,cx,cy,.05+fz,fg);
  if(P.transom){box(zw,.38,.04,sharedWin,cx,gt+.25,.02,fg,false);box(zw+.08,.06,.08,frame,cx,gt+.46,.05,fg);}});
 fcdDoor(fg,F.door||'glass',dx,F,tr);
 /* neon in the windows */
 (F.neon||[]).forEach(([t,c,face],i)=>{const z=zones[i%zones.length];if(!z)return;const cx=(z[0]+z[1])/2+(i>=zones.length?.6:0)*(i%2?1:-1);fcdNeon(fg,t,face||'Righteous',c,cx,1.9-(i>=zones.length?.5:0),.07+(F.win==='bay'&&i%zones.length===0?.55:0),Math.min(1.5,(z[1]-z[0])*.7));});
 return zones;}
/* upper floors: windows per floor */
function fcdUpper(fg,L,h,F,tr,y0){const ug=fcdUpGlass(F.glass||'curtain'),k=F.upper||'sash';if(k==='none')return;
 for(let y=y0;y+2.2<h-.5;y+=3.1){if(k==='ribbon'){const w=L-1.4;box(w,1.15,.04,ug,0,y+1.1,.02,fg,false);box(w+.12,.08,.1,tr,0,y+.52,.05,fg);box(w+.12,.08,.1,tr,0,y+1.68,.05,fg);const n=Math.round(w/1.3);for(let i=0;i<=n;i++)box(.05,1.15,.08,tr,-w/2+i*w/n,y+1.1,.05,fg,false);continue;}
  const n=Math.max(1,Math.floor((L-1)/(k==='tall'?1.9:2.5))),sp=(L-1)/n;
  for(let i=0;i<n;i++){const x=-L/2+.5+sp*(i+.5);
   if(k==='tall'){box(.95,2.2,.04,ug,x,y+1.2,.02,fg,false);box(.95,.06,.06,tr,x,y+1.6,.05,fg,false);box(1.05,.4,.06,fcdMat('spandrel'+F.ac,()=>M(F.ac||0x1f6f6a)),x,y-.05,.03,fg);}
   else framedWindow(fg,x,y+1.15,.04,1.1,1.6,{head:k==='arched'?'arch':(F.head||'cornice'),trim:tr,cols:2,rows:F.rows||2,glass:ug,shutters:F.shutters,box:F.flower&&i%2===0?0x6a4a30:0});}}}
/* the crown of each style, and anything that style hangs on the front */
function fcdBuild(fg,F,L,h,dx,dep,o,tr0){
 const b=BRANDS[o.sign]||{f:'Anton',bg:o.signBg||'#1d2b44',fg:o.signFg||'#f6efe0'};const st=F.st||'plain';
 const tr=F.trim?M(F.trim,{roughness:.6}):tr0,ac=F.ac||0xc9a24c;let sfH=F.sfH||3.15;const P={frame:tr,riser:tr};
 const wallFace=(map,hex,x,y,w,hh,rep=2,z=.015)=>mesh(scaleUV(new THREE.PlaneGeometry(w,hh),w/rep,hh/rep),fcdMat('wf'+hex+map,()=>new THREE.MeshStandardMaterial({color:col(hex),map:FCDW[map](),roughness:.9})),x,y,z,fg);
 let signY=sfH+.5,signW=Math.min(L*.8,(o.sign||'').length*.55+2);
 switch(st){
  case 'victorian':{P.frame=M(F.frame||0x1f3a2a,{roughness:.5});P.riser=P.frame;P.transom=true;P.gt=2.6;
   for(const x of [-L/2+.22,L/2-.22]){cyl(.16,.16,sfH,P.frame,x,sfH/2,.18,fg,10);box(.44,.28,.44,P.frame,x,sfH-.1,.18,fg);box(.4,.3,.4,P.frame,x,.15,.18,fg);}
   box(L+.2,.95,.14,P.frame,0,sfH+.45,.08,fg);moulding(PROF.cornice,L+.5,P.frame,0,sfH+.9,.06,fg);signY=sfH+.45;signW=Math.min(L-1.2,signW);
   fcdUpper(fg,L,h,{...F,upper:F.upper||'arched'},tr,sfH+1.3);
   moulding(PROF.cornice,L+.6,tr,0,h-.55,0,fg);dentils(L+.3,tr,0,h-.67,0,fg);const nb=Math.max(3,Math.round(L/1.6));for(let i=0;i<=nb;i++)bracket(.45,.6,.16,tr,-L/2+.2+i*(L-.4)/nb,h-.55,0,fg);
   {const pw=Math.min(4.4,L*.45),sh=new THREE.Shape();sh.moveTo(-pw/2,0);sh.lineTo(pw/2,0);sh.lineTo(pw/2,.5);sh.quadraticCurveTo(0,1.6,-pw/2,.5);sh.closePath();mesh(new THREE.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false}),tr,0,h-.1,-.15,fg);
    fcdPainted(fg,[F.date||'1894'],'Cinzel',F.dateFg||'#3a2a1e',null,0,h+.55,.17,1.4,.5,0,0,1);for(const x of [-L/2+.2,L/2-.2,-pw/2,pw/2]){box(.3,.5,.3,tr,x,h+.15,0,fg);sph(.17,tr,x,h+.55,0,fg,10,8);}}
   break;}
  case 'deco':{P.frame=M(0x2a2d32,{metalness:.6,roughness:.35});P.riser=M(0x1d1f22,{roughness:.3,metalness:.3});
   box(L+.3,.22,1.1,M(0xc9cdd2,{metalness:.7,roughness:.3}),0,sfH+.05,.55,fg);box(L+.3,.1,.06,M(ac),0,sfH-.08,1.1,fg);
   const nf=Math.max(3,Math.round(L/2.4));for(let i=0;i<=nf;i++){const x=-L/2+.2+i*(L-.4)/nf;box(.28,h-sfH+.9,.3,tr,x,sfH+(h-sfH+.9)/2,.12,fg);}
   {const ug=fcdUpGlass(F.glass||'blinds'),sp=M(ac);for(let y=sfH+1.1;y+2.2<h-.9;y+=3.1)for(let i=0;i<nf;i++){const x=-L/2+.2+(i+.5)*(L-.4)/nf,ww=Math.min(1.3,(L-.4)/nf-.6);box(ww,2.2,.04,ug,x,y+1.2,.02,fg,false);box(ww,.06,.06,tr,x,y+1.6,.05,fg,false);box(ww+.1,.4,.06,sp,x,y-.05,.03,fg);}}
   const fr=scaleUV(new THREE.BoxGeometry(L+.2,.7,.08),(L+.2)/2.6,1);mesh(fr,fcdMat('chev',()=>new THREE.MeshStandardMaterial({map:FCDW.chevron(),roughness:.6})),0,h-.75,.05,fg);
   for(const [w,hh] of [[L*.56,.7],[L*.34,1.4],[L*.14,2.2]]){box(w,hh,.5,tr,0,h+hh/2,-.1,fg);box(w+.1,.1,.56,M(ac),0,h+hh,-.1,fg);}
   signY=sfH+.75;break;}
  case 'mid':{P.frame=M(0xc0c4c8,{metalness:.7,roughness:.3});P.riser=fcdMat('stoneM',()=>new THREE.MeshStandardMaterial({map:FCDW.stone(),roughness:.95}));P.gt=2.9;P.kick=.35;
   box(L+.6,.2,1.9,M(0xf4f2ec),.0,sfH+.12,.95,fg);for(let i=0;i<Math.floor(L/1.4);i++)mesh(new THREE.CircleGeometry(.08,10),fcdMat('dl',()=>{const m=new THREE.MeshStandardMaterial({color:col(0xffffff),emissive:col(0xfff2c8),emissiveIntensity:0});windowMats.push(m);return m;}),-L/2+.7+i*1.4,sfH+.01,1.2,fg,false).rotation.x=Math.PI/2;
   box(L+.8,.3,.7,M(0xf4f2ec),0,h-.05,.2,fg);mesh(scaleUV(new THREE.BoxGeometry(1.2,h,.16),1.2/1.5,h/1.5),P.riser,-L/2+.6,h/2,.04,fg);
   if(F.band!==false){const bw=L-1.4;mesh(scaleUV(new THREE.PlaneGeometry(bw,h-sfH-.6),bw/1.2,1),fcdMat('enam'+F.ac,()=>new THREE.MeshStandardMaterial({map:FCDW.enamel(),roughness:.35,metalness:.2})),.6,sfH+.25+(h-sfH-.6)/2,.02,fg,false);}
   signY=sfH+.8;break;}
  case 'modern':{P.frame=M(0x2a2d32,{metalness:.6,roughness:.35});P.riser=P.frame;P.gt=3.0;P.kick=.15;P.pw=.25;
   box(L,1.0,.14,M(0x3a3e44,{metalness:.5,roughness:.4}),0,sfH+.55,.07,fg);box(L+.1,.12,.2,M(0x2a2d32,{metalness:.6}),0,h+.06,0,fg);
   {const sx=L/2-1.1;for(let i=0;i<9;i++)box(.08,h-sfH-1.2,.08,M(0xa8744c,{roughness:.7}),sx-.8+i*.2,sfH+1.1+(h-sfH-1.2)/2,.05,fg);}
   fcdUpper(fg,L,h,{...F,upper:F.upper||'ribbon',glass:'blinds'},P.frame,sfH+1.1);signY=sfH+.55;break;}
  case 'western':{P.frame=M(F.frame||0x5a3a22,{roughness:.8});P.riser=P.frame;
   const ff=new THREE.Shape(),top=h+2.4,hw=L/2+.1;ff.moveTo(-hw,h-1);ff.lineTo(hw,h-1);ff.lineTo(hw,top-.8);ff.lineTo(hw-1,top-.8);ff.lineTo(hw-1,top-.3);ff.lineTo(1.4,top-.3);ff.quadraticCurveTo(0,top+.7,-1.4,top-.3);ff.lineTo(-hw+1,top-.3);ff.lineTo(-hw+1,top-.8);ff.lineTo(-hw,top-.8);ff.closePath();
   {const eg=new THREE.ExtrudeGeometry(ff,{depth:.2,bevelEnabled:false});const pa=eg.attributes.position,uv=eg.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,pa.getX(i)/1.5,pa.getY(i)/1.5);mesh(eg,fcdMat('battenM'+(F.wall||0),()=>new THREE.MeshStandardMaterial({color:col(F.wall||0xe9dcc0),map:FCDW.batten(),roughness:.9})),0,0,-.05,fg);}
   box(L+.4,.12,.3,P.frame,0,h+1.55,.12,fg);
   {const pr=mesh(new THREE.PlaneGeometry(L+.2,1.9),fcdMat('porch',()=>new THREE.MeshStandardMaterial({map:FCDW.shingle(),roughness:.9,side:THREE.DoubleSide})),0,sfH+.35,.85,fg);pr.rotation.x=-Math.PI/2+.35;box(L+.2,.12,.12,P.frame,0,sfH+.05,1.75,fg);
    for(let i=0;i<=Math.round(L/2.5);i++){const x=-L/2+.2+i*(L-.4)/Math.round(L/2.5),br=box(.1,.1,1.9,P.frame,x,sfH-.25,.85,fg);br.rotation.x=-.55;}}
   signY=h+.8;signW=Math.min(L-1.2,signW+1);break;}
  case 'colonial':{P.frame=M(0xf4f2ec);P.riser=P.frame;F={...F,win:'grid'};
   for(const x of [-L/2,L/2])for(let y=.3;y<h-.6;y+=.62)box(.5+(Math.round(y/.62)%2)*.25,.5,.1,M(0xd8d2c6,{roughness:.8}),x+(x<0?.25:-.25)+(Math.round(y/.62)%2?(x<0?.12:-.12):0),y+.25,.05,fg);
   {const pm=M(0xf4f2ec);for(const s of [-1,1])box(.22,2.9,.16,pm,dx+s*.78,1.45,.1,fg);const sh=new THREE.Shape();sh.moveTo(-1.05,0);sh.lineTo(1.05,0);sh.lineTo(0,.6);sh.closePath();mesh(new THREE.ExtrudeGeometry(sh,{depth:.18,bevelEnabled:false}),pm,dx,3.0,.02,fg);box(2.2,.14,.24,pm,dx,2.95,.1,fg);}
   fcdUpper(fg,L,h,{...F,upper:'sash',head:'keystone',shutters:0x1d2b44,rows:3},M(0xf4f2ec),sfH+.9);moulding(PROF.cornice,L+.4,M(0xf4f2ec),0,h-.5,0,fg);dentils(L+.2,M(0xf4f2ec),0,h-.6,0,fg);
   signY=sfH+.6;break;}
  case 'dive':{P.frame=M(0x1d1f22,{metalness:.4});P.riser=P.frame;F={...F,win:'blocks',door:'steel'};
   const lm=M(0x1d1f22,{metalness:.6,roughness:.4});for(const s of [-1,1]){const x=s*L*.28;box(.05,.05,.7,lm,x,sfH+1.45,.35,fg);cone(.18,.22,lm,x,sfH+1.35,.7,fg,10);}
   signY=sfH+.7;break;}
  case 'cottage':{P.frame=M(F.frame||0xf4f2ec);P.riser=M(F.riser||0x6a4a30);F={...F,win:F.win||'grid'};
   {const pr=mesh(scaleUV(new THREE.PlaneGeometry(L+.3,1.5),(L+.3)/2,1),fcdMat('pent',()=>new THREE.MeshStandardMaterial({map:FCDW.shingle(),roughness:.9,side:THREE.DoubleSide})),0,sfH+.32,.62,fg);pr.rotation.x=-Math.PI/2+.62;box(L+.3,.1,.12,P.frame,0,sfH-.12,1.17,fg);}
   for(const s of [-1,1]){const z=s<0?0:1;}signY=sfH+1.35;signW=Math.min(L-1.4,signW);
   {const ax=-L/2-.2,ag=new THREE.Group();ag.position.set(dx-1.6,0,1.6);ag.rotation.y=.3;fg.add(ag);for(const s of [-1,1]){const pnl=box(.6,.9,.04,M(0x2a2a2a),0,.45,s*.18,ag);pnl.rotation.x=s*.2;}
    fcdPainted(ag,['TODAY:','CRUMBS'],'Kaushan Script','#ffffff',null,0,.5,.225,.5,.5,0,.05,1);}
   break;}
  case 'shopfront':{P.frame=M(F.frame||0x2a3a5a,{roughness:.5});P.riser=P.frame;P.transom=true;
   for(const x of [-L/2+.25,L/2-.25]){box(.42,sfH+.9,.22,P.frame,x,(sfH+.9)/2,.1,fg);bracket(.32,.55,.3,P.frame,x,sfH+.95,.2,fg);}
   box(L-.5,.85,.1,P.frame,0,sfH+.5,.08,fg);moulding(PROF.cornice,L+.3,P.frame,0,sfH+.95,.05,fg);signY=sfH+.5;signW=Math.min(L-1.4,signW);
   fcdUpper(fg,L,h,{...F,upper:'sash',head:'pediment'},tr,sfH+1.4);moulding(PROF.crown,L+.3,tr,0,h-.3,0,fg);break;}
  case 'box':{P.frame=M(0xb8bcc0,{metalness:.6,roughness:.35});P.riser=fcdMat('tileM',()=>new THREE.MeshStandardMaterial({map:FCDW.tile(),roughness:.4}));P.gt=2.9;P.kick=.4;
   {const bw=L;mesh(scaleUV(new THREE.PlaneGeometry(bw,.8),bw/1.2,1),fcdMat('enam2',()=>new THREE.MeshStandardMaterial({map:FCDW.enamel(),roughness:.35})),0,sfH+.45,.03,fg,false);}box(L+.2,.14,.25,M(0xe9e4da),0,h-.05,.05,fg);signY=-1;break;}
  /* civic: a stone portico on the door (columns, a frieze with the name cut in it, a pediment), steps, pilasters, tall windows */
  case 'civic':{P.frame=M(0xe9e4d8,{roughness:.6});P.riser=P.frame;P.transom=true;const st2=M(0xe9e4d8,{roughness:.7});
   for(let i=0;i<=Math.round(L/3.2);i++){const x=-L/2+.25+i*(L-.5)/Math.round(L/3.2),y0=i===0||i===Math.round(L/3.2)?0:sfH+.15;box(.5,h-1.1-y0,.16,st2,x,y0+(h-1.1-y0)/2,.08,fg);}box(L,.3,.2,st2,0,sfH+.1,.1,fg);
   box(L+.3,.5,.3,st2,0,.25,.12,fg);moulding(PROF.cornice,L+.6,st2,0,h-.55,0,fg);dentils(L+.3,st2,0,h-.67,0,fg);
   fcdUpper(fg,L,h,{...F,upper:'tall',ac:F.ac||0xd8d2c6},st2,sfH+.9);
   const pw=Math.min(7,L*.45),ch=Math.min(h-1.6,5.4),pz=2.1,px=Math.max(-L/2+pw/2,Math.min(L/2-pw/2,dx));
   for(let k=0;k<3;k++)box(pw+.8-k*.3,.16,pz+.6-k*.35,st2,px,.08+k*.16,(pz+.6-k*.35)/2,fg);
   for(let i=0;i<4;i++){const x=px-pw/2+.35+i*(pw-.7)/3;cyl(.24,.28,ch-.5,st2,x,.48+(ch-.5)/2,pz-.2,fg,14);box(.62,.16,.62,st2,x,.56,pz-.2,fg);box(.66,.18,.66,st2,x,ch-.02,pz-.2,fg);}
   box(pw+.3,.8,pz+.2,st2,px,ch+.48,pz/2-.05,fg);
   fcdPainted(fg,[F.text||o.sign||''],'Cinzel',F.fg||'#3a3226',null,px,ch+.48,pz+.09,pw-.3,.62,0,.05,1);
   {const sh=new THREE.Shape();sh.moveTo(-pw/2-.15,0);sh.lineTo(pw/2+.15,0);sh.lineTo(0,1.25);sh.closePath();mesh(new THREE.ExtrudeGeometry(sh,{depth:pz+.2,bevelEnabled:false}),st2,px,ch+.88,-.15,fg);}
   if(F.flag){const fx=px+pw/2+1.4,pm=M(0xd8dce0,{metalness:.7,roughness:.3});cyl(.05,.07,8,pm,fx,4,pz+1.2,fg,8);sph(.1,M(0xc9a24c,{metalness:.8}),fx,8.05,pz+1.2,fg,8,6);
    const ft=fcdTex('flag',128,80,(g,w,hh)=>{for(let i=0;i<7;i++){g.fillStyle=i%2?'#f4f4f4':'#b22234';g.fillRect(0,i*hh/7,w,hh/7+1);}g.fillStyle='#3c3b6e';g.fillRect(0,0,w*.42,hh*.57);});
    const fl=mesh(new THREE.PlaneGeometry(1.5,.95),new THREE.MeshStandardMaterial({map:ft,side:THREE.DoubleSide,roughness:.8}),fx+.78,7.4,pz+1.2,fg,false);}
   signY=-1;break;}
  /* brutal: 1970s board-formed concrete, deep fins, slot windows, a heavy canopy over the door, a lamp by it */
  case 'brutal':{const cm=fcdMat('brut',()=>new THREE.MeshStandardMaterial({color:col(0xb8b4aa),map:FCDW.block(),roughness:.95}));P.frame=M(0x2a2d32,{metalness:.5,roughness:.4});P.riser=cm;P.gt=2.6;
   const nf=Math.max(3,Math.round(L/1.7));for(let i=0;i<=nf;i++){const x=-L/2+.2+i*(L-.4)/nf;mesh(scaleUV(new THREE.BoxGeometry(.3,h-sfH-.3,.75),.3,(h-sfH)/1.5),cm,x,sfH+.3+(h-sfH-.3)/2,.37,fg);}
   for(let y=sfH+1.2;y+1.2<h-.4;y+=2.6)box(L-.6,.55,.04,fcdUpGlass('blinds'),0,y+.4,.02,fg,false);
   mesh(scaleUV(new THREE.BoxGeometry(L+.4,1.15,.9),(L+.4)/1.5,1),cm,0,sfH+.22,.45,fg);
   {const cw=Math.min(5,L*.35),cx=Math.max(-L/2+cw/2,Math.min(L/2-cw/2,dx));mesh(scaleUV(new THREE.BoxGeometry(cw,.45,2.6),cw/1.5,1),cm,cx,2.95,1.3,fg);for(const s2 of [-1,1])mesh(scaleUV(new THREE.BoxGeometry(.4,2.75,.4),1,2),cm,cx+s2*(cw/2-.3),1.37,2.35,fg);
    if(F.lamp){cyl(.05,.05,.6,M(0x2a2d32),cx+cw/2-.3,3.45,2.35,fg,6);const lm=new THREE.MeshStandardMaterial({color:col(F.lamp),emissive:col(F.lamp),emissiveIntensity:.6,roughness:.3});sph(.24,lm,cx+cw/2-.3,3.85,2.35,fg,12,10);}}
   box(L+.3,.3,.4,cm,0,h-.15,.1,fg);signY=sfH+.22;break;}
  /* firehouse: brick, stone arches over the engine bays (F.bays [x,w,h] in the face's frame), a date stone, a bell */
  case 'firehouse':{const sm=M(0xe4dccb,{roughness:.8});P.frame=M(0x5a1a14);P.riser=P.frame;
   for(const [bx,bw,bh] of F.bays||[]){const r=bw/2+.1;mesh(new THREE.TorusGeometry(r,.22,6,20,Math.PI),sm,bx,bh,.1,fg).scale.set(1,.45,1);box(.3,.3,.3,sm,bx,bh+r*.45+.05,.12,fg);for(const s2 of [-1,1])box(.42,bh,.22,sm,bx+s2*(bw/2+.25),bh/2,.08,fg);}
   moulding(PROF.cornice,L+.5,sm,0,h-.5,0,fg);dentils(L+.2,sm,0,h-.62,0,fg);
   fcdPainted(fg,[F.date||'1924'],'Cinzel','#5a1a14',null,0,h+.4,.12,1.4,.5,0,0,1);{const pw=3.6,sh=new THREE.Shape();sh.moveTo(-pw/2,0);sh.lineTo(pw/2,0);sh.lineTo(pw/2,.45);sh.quadraticCurveTo(0,1.35,-pw/2,.45);sh.closePath();mesh(new THREE.ExtrudeGeometry(sh,{depth:.3,bevelEnabled:false}),sm,0,h-.1,-.15,fg);}
   {const bel=M(0xc9a24c,{metalness:.8,roughness:.3}),bx=L/2-1.6;for(const s2 of [-1,1])box(.12,1.4,.12,sm,bx+s2*.6,h+.7,-.2,fg);box(1.4,.14,.2,sm,bx,h+1.45,-.2,fg);const bc=cone(.32,.5,bel,bx,h+1.05,-.2,fg,14);}
   signY=F.signY||h-1.55;break;}
  default:{P.transom=true;}
 }
 if(F.noFront){if(F.door!=='none')fcdDoor(fg,F.door||'wood',dx,F,tr);}else fcdStorefront(fg,L,dx,F,P,tr);
 if(F.awning)awning(fg,0,sfH+(st==='victorian'?-.05:.05),.12,L*.82,1.3,'#'+F.awning.toString(16).padStart(6,'0'),F.awning2||'#f4f2ec');
 /* the sign */
 const sk=F.sign||'board',sw=Math.min(signW,L*.86);
 if(o.sign&&sk==='board'&&signY>0){const t=signTex(o.sign,o.signBg||'#1d2b44',o.signFg||'#f6efe0',1024,170);const sm=new THREE.MeshStandardMaterial({map:t,roughness:.6,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:0});windowMats.push(sm);mesh(new THREE.PlaneGeometry(sw,sw*170/1024),sm,0,signY,st==='victorian'||st==='shopfront'?.15:.1,fg,false);}
 if(o.sign&&sk==='letters')fcdLetters(fg,brandText(b,F.text||o.sign),b.f,F.fg||b.fg,0,signY,st==='deco'?.32:st==='modern'?.16:st==='brutal'?.92:.05,Math.min(L*.84,F.lw||sw*1.1,(F.lh||1)*5.12),{metal:F.lmetal,stroke:F.stroke});
 if(o.sign&&sk==='neon'){const nw=Math.min(L*.84,F.lw||sw*1.15,(F.lh||1.1)*5.12),nz=st==='deco'?.34:.16;if(F.backer!==false)box(nw*.97,nw*200/1024*.82,.06,fcdMat('nbk',()=>M(0x141416,{roughness:.6})),0,signY,nz-.05,fg);else box(nw*.9,.08,.1,M(0x1d1f22),0,signY-.25,nz-.08,fg);fcdNeon(fg,brandText(b,F.text||o.sign),b.f,F.fg||b.fg,0,signY,nz,nw);}
 if(o.sign&&sk==='roof'){const rw=Math.min(L*.95,F.lw||L*.9),rh=rw*200/1024;const stl=M(0x5a5e64,{metalness:.6,roughness:.45});for(let i=0;i<=4;i++){const x=-rw/2+i*rw/4;box(.08,rh+.5,.08,stl,x,h+(rh+.5)/2,-.9,fg);const br=box(.06,.06,1.1,stl,x,h+.4,-1.3,fg);br.rotation.x=-.6;}box(rw,.08,.08,stl,0,h+.3,-.85,fg);fcdLetters(fg,brandText(b,F.text||o.sign),b.f,F.fg||b.fg,0,h+.35+rh/2,-.95,rw,{stroke:'#1d1f22'});}
 if(o.sign&&sk==='painted')fcdPainted(fg,[brandText(b,F.text||o.sign)].concat(F.sub?[F.sub]:[]),b.f,F.fg||b.fg,F.pbg||null,0,signY,st==='western'?.18:.03,Math.min(L*.84,sw*1.15),F.sub?1.3:.9,0,.18,1);
 if(F.pylon)fcdPylon(fg,F.pylon,b,-L/2+.45,sfH+.4,Math.max(h+2.4,7.2));
 if(F.ghost){const gs=F.ghost,s=gs.side||-1,gw=Math.min(dep-1.2,gs.w||8),gy=gs.y||h-2.2,gh=gs.h||2.6;fcdPainted(fg,gs.lines,gs.face||'Alfa Slab One',gs.fg||'#f4efe2',gs.bg||'#7a2a22',s*(L/2+.012),gy,-dep/2,gw,gh,s*Math.PI/2,.5,.72);}
 if(F.bars){const bm=M(0x1d1f22,{metalness:.6,roughness:.4});for(let x=-L/2+.6;x<L/2-.5;x+=.16){if(Math.abs(x-dx)<.75)continue;box(.025,(P.gt||2.75)-.6,.025,bm,x,.55+((P.gt||2.75)-.6)/2,.14,fg,false);}}
 return sfH;}
/* a lot under construction: slab, a two-storey steel frame, block walls going up, scaffold and debris netting on the street
   side, a chain-link fence (open at the gate), a dumpster, a toilet, pallets, cones, and a tower crane over it all */
function fcdSite(bg,x0,x1,z0,z1,o={}){const cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,d=z1-z0,fz=z1,gx=cx+w*.18;occupy(x0-1,x1+1,z0-1,z1+1);BLDR.push([x0,x1,z0,z1,0x9a958a,'s',o.label||'SITE']);
 const steel=M(0x8a3a22,{metalness:.5,roughness:.5}),gal=M(0xa8acb0,{metalness:.6,roughness:.4}),conc=new THREE.MeshStandardMaterial({map:TX.concrete,roughness:.95});
 box(w-1,.25,d-1.6,conc,cx,.125,cz-.4,bg);
 const nx=3,nz=3;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const x=x0+1+i*(w-2)/(nx-1),z=z0+1+j*(d-2.8)/(nz-1);box(.22,7.2,.22,steel,x,3.6,z,bg);addCol(x-.15,x+.15,z-.15,z+.15,7.2);}
 for(const y of [3.6,7.2]){for(let j=0;j<nz;j++){const z=z0+1+j*(d-2.8)/(nz-1);box(w-2,.3,.16,steel,cx,y,z,bg);}for(let i=0;i<nx;i++){const x=x0+1+i*(w-2)/(nx-1);box(.16,.3,d-2.8,steel,x,y,z0+1+(d-2.8)/2,bg);}}
 {const bm=new THREE.MeshStandardMaterial({color:col(0xffffff),map:FCDW.block(),roughness:.95});const g1=scaleUV(new THREE.BoxGeometry(.25,2.2,d-2.8),(d-2.8)/1.6,2.2/1.6);mesh(g1,bm,x0+1,1.1,z0+1+(d-2.8)/2,bg);const g2=scaleUV(new THREE.BoxGeometry(w*.55,1.4,.25),w*.55/1.6,1.4/1.6);mesh(g2,bm,x0+1+w*.27,.7,z0+1,bg);addCol(x0+.85,x0+1.15,z0+1,z1-1.8,2.2);}
 {const sz=z1-1.2,sm=M(0xd8a030,{metalness:.4,roughness:.5}),pm=M(0x9a7a4a,{roughness:.9});for(let i=0;i<=4;i++){const x=x0+.7+i*(w-1.4)/4;for(const dz of [0,.9])box(.06,6.6,.06,gal,x,3.3,sz+dz-.45,bg);}
  for(const y of [2.1,4.2,6.3]){box(w-1.2,.06,1,pm,cx,y,sz,bg);for(const dz of [-.45,.45])box(w-1.2,.05,.05,sm,cx,y+.9,sz+dz,bg);}
  const net=new THREE.MeshStandardMaterial({color:col(0x2f7a4a),transparent:true,opacity:.55,side:THREE.DoubleSide,roughness:.9,depthWrite:false});mesh(new THREE.PlaneGeometry(w-1.2,3.2),net,cx,5.2,sz+.5,bg,false);}
 {const fm=fcdMat('chain',()=>new THREE.MeshStandardMaterial({map:fcdTex('chainlink',64,64,(g,ww,hh)=>{g.clearRect(0,0,ww,hh);g.strokeStyle='#b8bcc0';g.lineWidth=2;for(let i=-64;i<128;i+=12){g.beginPath();g.moveTo(i,0);g.lineTo(i+64,64);g.moveTo(i+64,0);g.lineTo(i,64);g.stroke();}},true),transparent:true,alphaTest:.3,side:THREE.DoubleSide,metalness:.5,roughness:.4}));
  const seg=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),g2=scaleUV(new THREE.PlaneGeometry(L,1.9),L/1.2,1.9/1.2);const m=mesh(g2,fm,(ax+bx)/2,.95,(az+bz)/2,bg,false);m.rotation.y=-Math.atan2(bz-az,bx-ax);for(let t=0;t<=L;t+=2.4)cyl(.03,.03,2,gal,ax+(bx-ax)*t/L,1,az+(bz-az)*t/L,bg,6);addCol(Math.min(ax,bx)-.05,Math.max(ax,bx)+.05,Math.min(az,bz)-.05,Math.max(az,bz)+.05,2);};
  seg(x0,fz,gx-1.6,fz);seg(gx+1.6,fz,x1,fz);seg(x0,z0,x0,fz);seg(x1,z0,x1,fz);
  fcdPainted(bg,['COMING SOON',o.coming||'MORE STRIP MALL'],'Anton','#ffffff','#c0392b',x0+w*.27,1.15,fz+.04,3.2,1.2,0,.05,1);
  fcdPainted(bg,['HARD HAT AREA','GEESE INCLUDED'],'Archivo Black','#1a1a1a','#f2c230',x1-1.6,1.2,fz+.04,1.8,.7,0,.05,1);}
 {const dm=M(0x2f6a3a,{roughness:.7});box(1.8,1.1,3.2,dm,x1-1.6,.55,z0+2.4,bg);addCol(x1-2.5,x1-.7,z0+.8,z0+4,1.1);for(let i=0;i<5;i++)box(.1,.1,2.6,M(0x8a6a4a),x1-1.6+(i-2)*.25,1.15,z0+2.4,bg).rotation.x=(i-2)*.06;}
 {const tm=M(0x2c5fa8,{roughness:.6});box(1.1,2.2,1.1,tm,x0+1.4,1.1,z0+3.2,bg);box(1.15,.12,1.15,M(0xe9e4da),x0+1.4,2.25,z0+3.2,bg);addCol(x0+.85,x0+1.95,z0+2.65,z0+3.75,2.3);}
 {const pm=M(0x9a7a4a,{roughness:.9}),bm=new THREE.MeshStandardMaterial({color:col(0xffffff),map:FCDW.block(),roughness:.95});box(1.2,.14,1.2,pm,cx+1,.07,cz+1,bg);box(1.1,.8,1.1,bm,cx+1,.55,cz+1,bg);addCol(cx+.4,cx+1.6,cz+.4,cz+1.6,1);}
 {const cm=M(0xff7a1a,{roughness:.6});for(let i=0;i<4;i++){cone(.16,.5,cm,gx-1.2+i*.8,.25,fz+.6,bg,10);}}
 /* a tower crane: a lattice mast, a slewing deck, the jib out over the street and the counter-jib with its weights */
 {const cr=new THREE.Group();cr.position.set(x0+2.4,0,z0+1.6);bg.add(cr);const ym=M(0xf2c230,{metalness:.4,roughness:.5}),lat=fcdMat('latt',()=>new THREE.MeshStandardMaterial({color:col(0xf2c230),map:fcdTex('lattice',64,64,(g,ww,hh)=>{g.clearRect(0,0,ww,hh);g.strokeStyle='#fff';g.lineWidth=5;g.strokeRect(2,2,ww-4,hh-4);g.beginPath();g.moveTo(0,0);g.lineTo(ww,hh);g.stroke();},true),transparent:true,alphaTest:.4,side:THREE.DoubleSide,metalness:.4,roughness:.5}));
  const MH=22;const mg=scaleUV(new THREE.BoxGeometry(1.2,MH,1.2),1,MH/1.2);mesh(mg,lat,0,MH/2,0,cr,false);addCol(x0+1.8,x0+3,z0+1,z0+2.2,MH);box(1.6,.6,1.6,ym,0,MH+.3,0,cr);box(1.2,1.2,1,M(0xe9e4da),.6,MH+1.2,.9,cr);
  const jl=w+12;const jg=scaleUV(new THREE.BoxGeometry(.9,.9,jl),1,jl/.9);mesh(jg,lat,0,MH+1.1,jl/2-1,cr,false);const cj=scaleUV(new THREE.BoxGeometry(.9,.6,7),1,7/.9);mesh(cj,lat,0,MH+1,-4.5,cr,false);
  box(1.4,1.6,1.6,conc,0,MH+.3,-7,cr);cone(.5,3.2,lat,0,MH+3.2,0,cr,4);
  const tz=jl*.55;box(.7,.4,.9,ym,0,MH+.5,tz,cr);cyl(.02,.02,MH-6,M(0x2a2a2a),0,(MH+6)/2,tz,cr,4);box(.5,.35,.3,ym,0,6,tz,cr);}
 BIG.push({x:cx,z:cz,name:o.label||'CONSTRUCTION'});}

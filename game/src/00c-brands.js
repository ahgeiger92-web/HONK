/* ---------- store signs with personality: every business gets its own typeface, its own kind of board and a little logo.
   signTex (00-core) hands any text listed in BRANDS to brandTex, which paints the sign on a canvas: the board (flat, rounded,
   neon tube, marquee bulbs, painted planks, chalkboard, art-deco, hazard stencil, ribbon, sunburst...), a logo drawn with canvas
   paths in a badge, then the name in the brand's face, shrunk to fit. The faces come from Google Fonts (the link is in
   index.html); a sign painted before its face has loaded is painted again once it arrives (brandFontsLoad). ---------- */
const LOGOS={
 sun:(g,x,y,r,c)=>{g.fillStyle=c.ac;for(let i=0;i<12;i++){const a=i*Math.PI/6;g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(-r*.13,-r*.62);g.lineTo(0,-r);g.lineTo(r*.13,-r*.62);g.fill();g.restore();}g.beginPath();g.arc(x,y,r*.55,0,7);g.fill();},
 rise:(g,x,y,r,c)=>{g.save();g.beginPath();g.rect(x-r,y-r,2*r,r*1.15);g.clip();g.fillStyle=c.ac;g.beginPath();g.arc(x,y+r*.15,r*.55,0,7);g.fill();for(let i=0;i<7;i++){const a=Math.PI+i*Math.PI/6;g.lineWidth=r*.1;g.strokeStyle=c.ac;g.beginPath();g.moveTo(x+Math.cos(a)*r*.7,y+r*.15+Math.sin(a)*r*.7);g.lineTo(x+Math.cos(a)*r,y+r*.15+Math.sin(a)*r);g.stroke();}g.restore();g.fillStyle=c.fg;g.fillRect(x-r,y+r*.15,2*r,r*.08);g.fillRect(x-r*.6,y+r*.35,r*1.2,r*.07);},
 donut:(g,x,y,r,c)=>{g.fillStyle='#d9a066';g.beginPath();g.arc(x,y,r*.92,0,7);g.arc(x,y,r*.32,0,7,true);g.fill();g.fillStyle=c.ac;g.beginPath();for(let i=0;i<=24;i++){const a=i/24*Math.PI*2,rr=r*(.78+Math.sin(i*2.3)*.06);g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.arc(x,y,r*.38,0,7,true);g.fill();const sp=['#fff','#7ad0ff','#f2c230','#6fd18a'];for(let i=0;i<14;i++){const a=i*2.4,d=r*(.48+(i%3)*.1);g.save();g.translate(x+Math.cos(a)*d,y+Math.sin(a)*d);g.rotate(a*3);g.fillStyle=sp[i%4];g.fillRect(-r*.08,-r*.025,r*.16,r*.05);g.restore();}},
 cross:(g,x,y,r,c)=>{g.fillStyle=c.ac;const a=r*.32;g.fillRect(x-a,y-r*.9,2*a,r*1.8);g.fillRect(x-r*.9,y-a,r*1.8,2*a);},
 pill:(g,x,y,r,c)=>{g.save();g.translate(x,y);g.rotate(-.7);g.fillStyle='#fff';g.beginPath();g.arc(0,-r*.35,r*.42,Math.PI,0);g.lineTo(r*.42,0);g.lineTo(-r*.42,0);g.fill();g.fillStyle=c.ac;g.beginPath();g.arc(0,r*.35,r*.42,0,Math.PI);g.lineTo(-r*.42,0);g.lineTo(r*.42,0);g.fill();g.restore();},
 bubbles:(g,x,y,r,c)=>{g.strokeStyle=c.fg;g.lineWidth=r*.09;for(const [dx,dy,s] of [[-.3,.2,.5],[.35,-.25,.38],[.3,.5,.25],[-.4,-.55,.2]]){g.beginPath();g.arc(x+dx*r,y+dy*r,s*r,0,7);g.stroke();g.fillStyle='rgba(255,255,255,.5)';g.beginPath();g.arc(x+dx*r-s*r*.35,y+dy*r-s*r*.35,s*r*.18,0,7);g.fill();}},
 quill:(g,x,y,r,c)=>{g.save();g.translate(x,y);g.rotate(.6);g.fillStyle=c.fg;g.beginPath();g.moveTo(0,r);g.quadraticCurveTo(-r*.55,-r*.1,0,-r);g.quadraticCurveTo(r*.45,-r*.1,0,r);g.fill();g.strokeStyle=c.bg;g.lineWidth=r*.06;g.beginPath();g.moveTo(0,r);g.lineTo(0,-r*.8);g.stroke();for(let i=0;i<5;i++){g.beginPath();g.moveTo(0,-r*.5+i*r*.25);g.lineTo(-r*.25,-r*.65+i*r*.25);g.stroke();}g.restore();g.fillStyle=c.ac;g.beginPath();g.arc(x-r*.55,y+r*.75,r*.15,0,7);g.fill();},
 mic:(g,x,y,r,c)=>{g.fillStyle=c.fg;g.beginPath();g.ellipse(x,y-r*.35,r*.32,r*.45,0,0,7);g.fill();g.strokeStyle=c.fg;g.lineWidth=r*.1;g.beginPath();g.arc(x,y-r*.2,r*.5,0,Math.PI);g.stroke();g.fillRect(x-r*.05,y+r*.3,r*.1,r*.45);g.fillRect(x-r*.35,y+r*.72,r*.7,r*.1);g.fillStyle=c.ac;for(let i=0;i<3;i++)g.fillRect(x-r*.25,y-r*.55+i*r*.18,r*.5,r*.05);},
 balls:(g,x,y,r,c)=>{g.fillStyle=c.ac;for(const [dx,dy] of [[-.45,.35],[.45,.35],[0,-.4]]){g.beginPath();g.arc(x+dx*r,y+dy*r,r*.38,0,7);g.fill();}g.strokeStyle=c.ac;g.lineWidth=r*.08;g.beginPath();g.moveTo(x,y-r*.78);g.lineTo(x,y-r);g.stroke();},
 wheel:(g,x,y,r,c)=>{g.strokeStyle=c.fg;g.lineWidth=r*.12;g.beginPath();g.arc(x,y,r*.85,0,7);g.stroke();g.lineWidth=r*.04;for(let i=0;i<16;i++){const a=i*Math.PI/8;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*r*.8,y+Math.sin(a)*r*.8);g.stroke();}g.fillStyle=c.ac;g.beginPath();g.arc(x,y,r*.16,0,7);g.fill();},
 spool:(g,x,y,r,c)=>{g.fillStyle='#c9a26a';g.fillRect(x-r*.6,y-r*.85,r*1.2,r*.22);g.fillRect(x-r*.6,y+r*.63,r*1.2,r*.22);g.fillStyle=c.ac;g.fillRect(x-r*.45,y-r*.63,r*.9,r*1.26);g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=r*.04;for(let i=0;i<7;i++){g.beginPath();g.moveTo(x-r*.45,y-r*.55+i*r*.19);g.lineTo(x+r*.45,y-r*.48+i*r*.19);g.stroke();}g.strokeStyle=c.fg;g.lineWidth=r*.05;g.beginPath();g.moveTo(x+r*.45,y);g.bezierCurveTo(x+r*.9,y+r*.2,x+r*.7,y+r*.9,x+r*1.05,y+r*.95);g.stroke();},
 tower:(g,x,y,r,c)=>{g.fillStyle=c.fg;g.fillRect(x-r*.3,y-r*.95,r*.6,r*1.9);g.fillRect(x-r*.75,y-r*.2,r*.4,r*1.15);g.fillRect(x+r*.4,y-r*.45,r*.38,r*1.4);g.fillStyle=c.ac;for(let i=0;i<6;i++)for(let j=0;j<2;j++)g.fillRect(x-r*.2+j*r*.22,y-r*.8+i*r*.28,r*.12,r*.14);},
 anchor:(g,x,y,r,c)=>{g.strokeStyle=c.ac;g.lineWidth=r*.13;g.lineCap='round';g.beginPath();g.arc(x,y-r*.72,r*.17,0,7);g.moveTo(x,y-r*.55);g.lineTo(x,y+r*.8);g.moveTo(x-r*.4,y-r*.3);g.lineTo(x+r*.4,y-r*.3);g.moveTo(x-r*.75,y+r*.25);g.quadraticCurveTo(x-r*.7,y+r*.85,x,y+r*.82);g.quadraticCurveTo(x+r*.7,y+r*.85,x+r*.75,y+r*.25);g.stroke();g.lineCap='butt';},
 badge:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();for(let i=0;i<14;i++){const a=-Math.PI/2+i*Math.PI/7,rr=i%2?r*.62:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.fill();g.fillStyle=c.bg;g.beginPath();g.arc(x,y,r*.42,0,7);g.fill();g.fillStyle=c.ac;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.13:r*.32;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.fill();},
 maltese:(g,x,y,r,c)=>{g.fillStyle=c.ac;for(let i=0;i<4;i++){g.save();g.translate(x,y);g.rotate(i*Math.PI/2);g.beginPath();g.moveTo(0,0);g.lineTo(-r*.55,-r);g.quadraticCurveTo(0,-r*.75,r*.55,-r);g.closePath();g.fill();g.restore();}g.fillStyle=c.fg;g.beginPath();g.arc(x,y,r*.3,0,7);g.fill();g.fillStyle=c.ac;g.beginPath();g.moveTo(x,y-r*.22);g.quadraticCurveTo(x+r*.22,y,x,y+r*.22);g.quadraticCurveTo(x-r*.22,y,x,y-r*.22);g.fill();},
 pump:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.fillRect(x-r*.55,y-r*.85,r*.8,r*1.7);g.fillStyle=c.fg;g.fillRect(x-r*.42,y-r*.7,r*.54,r*.4);g.strokeStyle=c.ac;g.lineWidth=r*.1;g.beginPath();g.moveTo(x+r*.25,y-r*.4);g.lineTo(x+r*.6,y-r*.4);g.lineTo(x+r*.6,y+r*.4);g.quadraticCurveTo(x+r*.6,y+r*.65,x+r*.8,y+r*.6);g.stroke();},
 key:(g,x,y,r,c)=>{g.strokeStyle=c.ac;g.lineWidth=r*.16;g.beginPath();g.arc(x-r*.45,y,r*.35,0,7);g.moveTo(x-r*.1,y);g.lineTo(x+r*.9,y);g.moveTo(x+r*.55,y);g.lineTo(x+r*.55,y+r*.3);g.moveTo(x+r*.8,y);g.lineTo(x+r*.8,y+r*.25);g.stroke();},
 moon:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.arc(x,y,r*.8,0,7);g.fill();g.fillStyle=c.bg;g.beginPath();g.arc(x+r*.35,y-r*.25,r*.7,0,7);g.fill();g.fillStyle=c.ac;for(const [dx,dy,s] of [[.55,.45,.12],[.2,.75,.07],[.75,.05,.08]]){g.beginPath();g.arc(x+dx*r,y+dy*r,s*r,0,7);g.fill();}},
 apple:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.moveTo(x,y-r*.45);g.bezierCurveTo(x+r*.95,y-r*.95,x+r*1.05,y+r*.55,x+r*.2,y+r*.85);g.quadraticCurveTo(x,y+r*.75,x-r*.2,y+r*.85);g.bezierCurveTo(x-r*1.05,y+r*.55,x-r*.95,y-r*.95,x,y-r*.45);g.fill();g.fillStyle='#3d7a3a';g.beginPath();g.ellipse(x+r*.25,y-r*.75,r*.28,r*.12,-.5,0,7);g.fill();g.strokeStyle='#5a3a20';g.lineWidth=r*.08;g.beginPath();g.moveTo(x,y-r*.45);g.lineTo(x+r*.05,y-r*.8);g.stroke();},
 barn:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.moveTo(x-r*.85,y+r*.85);g.lineTo(x-r*.85,y-r*.15);g.lineTo(x-r*.45,y-r*.75);g.lineTo(x+r*.45,y-r*.75);g.lineTo(x+r*.85,y-r*.15);g.lineTo(x+r*.85,y+r*.85);g.fill();g.strokeStyle=c.fg;g.lineWidth=r*.07;g.strokeRect(x-r*.35,y+r*.05,r*.7,r*.8);g.beginPath();g.moveTo(x-r*.35,y+r*.05);g.lineTo(x+r*.35,y+r*.85);g.moveTo(x+r*.35,y+r*.05);g.lineTo(x-r*.35,y+r*.85);g.stroke();g.fillStyle=c.fg;g.fillRect(x-r*.15,y-r*.55,r*.3,r*.3);},
 paw:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.ellipse(x,y+r*.3,r*.45,r*.38,0,0,7);g.fill();for(const [dx,dy] of [[-.62,-.15],[-.25,-.6],[.25,-.6],[.62,-.15]]){g.beginPath();g.ellipse(x+dx*r,y+dy*r,r*.17,r*.23,dx*.6,0,7);g.fill();}},
 duck:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.ellipse(x,y+r*.3,r*.75,r*.42,0,0,7);g.fill();g.beginPath();g.arc(x+r*.38,y-r*.3,r*.33,0,7);g.fill();g.fillStyle='#ff8a1f';g.beginPath();g.moveTo(x+r*.65,y-r*.35);g.lineTo(x+r*1,y-r*.22);g.lineTo(x+r*.65,y-r*.15);g.fill();g.fillStyle=c.bg;g.beginPath();g.arc(x+r*.45,y-r*.38,r*.07,0,7);g.fill();g.strokeStyle=c.bg;g.lineWidth=r*.05;g.beginPath();g.moveTo(x-r*.45,y+r*.25);g.quadraticCurveTo(x-r*.05,y+r*.05,x+r*.2,y+r*.35);g.stroke();},
 wrench:(g,x,y,r,c)=>{g.save();g.translate(x,y);g.rotate(-.78);g.fillStyle=c.ac;g.fillRect(-r*.12,-r*.5,r*.24,r*1.4);g.beginPath();g.arc(0,-r*.62,r*.36,0,7);g.fill();g.fillStyle=c.bg;g.fillRect(-r*.13,-r*1.05,r*.26,r*.45);g.restore();},
 burger:(g,x,y,r,c)=>{g.fillStyle='#e0a040';g.beginPath();g.arc(x,y-r*.1,r*.85,Math.PI,0);g.fill();g.fillStyle='#fff3c0';for(let i=0;i<6;i++){g.beginPath();g.ellipse(x-r*.5+i*r*.2,y-r*.5+(i%2)*r*.12,r*.05,r*.03,.4,0,7);g.fill();}g.fillStyle='#6fbf4a';g.fillRect(x-r*.9,y-r*.1,r*1.8,r*.16);g.fillStyle='#f2c230';g.fillRect(x-r*.85,y+r*.06,r*1.7,r*.12);g.fillStyle='#6a3a1e';g.fillRect(x-r*.85,y+r*.18,r*1.7,r*.26);g.fillStyle='#e0a040';g.beginPath();g.moveTo(x-r*.85,y+r*.44);g.lineTo(x+r*.85,y+r*.44);g.quadraticCurveTo(x+r*.85,y+r*.8,x,y+r*.8);g.quadraticCurveTo(x-r*.85,y+r*.8,x-r*.85,y+r*.44);g.fill();},
 crate:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.fillRect(x-r*.8,y-r*.7,r*1.6,r*1.4);g.strokeStyle=c.bg;g.lineWidth=r*.1;g.strokeRect(x-r*.8,y-r*.7,r*1.6,r*1.4);g.beginPath();g.moveTo(x-r*.8,y-r*.7);g.lineTo(x+r*.8,y+r*.7);g.moveTo(x+r*.8,y-r*.7);g.lineTo(x-r*.8,y+r*.7);g.stroke();},
 flake:(g,x,y,r,c)=>{g.strokeStyle=c.ac;g.lineWidth=r*.1;g.lineCap='round';for(let i=0;i<6;i++){g.save();g.translate(x,y);g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-r*.9);g.moveTo(0,-r*.55);g.lineTo(-r*.22,-r*.75);g.moveTo(0,-r*.55);g.lineTo(r*.22,-r*.75);g.stroke();g.restore();}g.lineCap='butt';},
 house:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.moveTo(x-r*.9,y-r*.05);g.lineTo(x,y-r*.85);g.lineTo(x+r*.9,y-r*.05);g.fill();g.fillRect(x-r*.65,y-r*.1,r*1.3,r*.9);g.fillStyle=c.bg;g.fillRect(x-r*.15,y+r*.25,r*.3,r*.55);g.fillRect(x+r*.3,y+r*.05,r*.22,r*.2);},
 column:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.moveTo(x-r*.95,y-r*.45);g.lineTo(x,y-r*.95);g.lineTo(x+r*.95,y-r*.45);g.fill();g.fillRect(x-r*.85,y+r*.65,r*1.7,r*.2);for(let i=0;i<4;i++)g.fillRect(x-r*.7+i*r*.42,y-r*.35,r*.2,r*.95);},
 leaf:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.moveTo(x-r*.7,y+r*.75);g.bezierCurveTo(x-r*.9,y-r*.4,x+r*.2,y-r*.9,x+r*.85,y-r*.85);g.bezierCurveTo(x+r*.8,y-r*.1,x+r*.2,y+r*.7,x-r*.7,y+r*.75);g.fill();g.strokeStyle=c.bg;g.lineWidth=r*.06;g.beginPath();g.moveTo(x-r*.7,y+r*.75);g.quadraticCurveTo(x,y,x+r*.75,y-r*.75);g.stroke();},
 people:(g,x,y,r,c)=>{for(const [dx,s,col] of [[-.5,.8,c.ac],[.5,.8,c.ac],[0,1,c.fg]]){g.fillStyle=col;g.beginPath();g.arc(x+dx*r,y-r*.35*s,r*.22*s,0,7);g.fill();g.beginPath();g.arc(x+dx*r,y+r*.55,r*.42*s,Math.PI,0);g.fill();}},
 bag:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.moveTo(x-r*.7,y-r*.35);g.lineTo(x+r*.7,y-r*.35);g.lineTo(x+r*.8,y+r*.85);g.lineTo(x-r*.8,y+r*.85);g.fill();g.strokeStyle=c.fg;g.lineWidth=r*.1;g.beginPath();g.arc(x,y-r*.35,r*.35,Math.PI,0);g.stroke();},
 bottle:(g,x,y,r,c)=>{g.fillStyle='#ffffff';g.beginPath();g.moveTo(x-r*.18,y-r*.9);g.lineTo(x+r*.18,y-r*.9);g.lineTo(x+r*.18,y-r*.5);g.quadraticCurveTo(x+r*.5,y-r*.3,x+r*.5,y);g.lineTo(x+r*.5,y+r*.9);g.lineTo(x-r*.5,y+r*.9);g.lineTo(x-r*.5,y);g.quadraticCurveTo(x-r*.5,y-r*.3,x-r*.18,y-r*.5);g.fill();g.fillStyle=c.ac;g.fillRect(x-r*.5,y+r*.15,r,r*.4);g.fillRect(x-r*.2,y-r*.98,r*.4,r*.12);},
 cup:(g,x,y,r,c)=>{g.fillStyle=c.fg;g.beginPath();g.moveTo(x-r*.6,y-r*.25);g.lineTo(x+r*.45,y-r*.25);g.lineTo(x+r*.35,y+r*.75);g.lineTo(x-r*.5,y+r*.75);g.fill();g.strokeStyle=c.fg;g.lineWidth=r*.1;g.beginPath();g.arc(x+r*.5,y+r*.2,r*.22,-Math.PI/2,Math.PI/2);g.stroke();g.strokeStyle=c.ac;g.lineWidth=r*.07;for(const dx of [-.3,0,.25]){g.beginPath();g.moveTo(x+dx*r,y-r*.4);g.bezierCurveTo(x+dx*r-r*.15,y-r*.6,x+dx*r+r*.15,y-r*.7,x+dx*r,y-r*.95);g.stroke();}},
 cone:(g,x,y,r,c)=>{g.fillStyle='#d9a066';g.beginPath();g.moveTo(x-r*.42,y-r*.05);g.lineTo(x+r*.42,y-r*.05);g.lineTo(x,y+r*.95);g.fill();g.strokeStyle='#a8743c';g.lineWidth=r*.04;for(let i=0;i<3;i++){g.beginPath();g.moveTo(x-r*.35+i*r*.25,y);g.lineTo(x+r*.1+i*r*.1,y+r*.6);g.stroke();}g.fillStyle=c.ac;g.beginPath();g.arc(x,y-r*.3,r*.45,0,7);g.fill();g.fillStyle='#fff6f0';g.beginPath();g.arc(x-r*.05,y-r*.72,r*.3,0,7);g.fill();g.fillStyle='#c0392b';g.beginPath();g.arc(x+r*.08,y-r*.98,r*.1,0,7);g.fill();},
 swirl:(g,x,y,r,c)=>{g.fillStyle='#d9a066';g.beginPath();g.moveTo(x-r*.38,y+r*.1);g.lineTo(x+r*.38,y+r*.1);g.lineTo(x,y+r*.98);g.fill();g.fillStyle=c.ac;for(let i=0;i<4;i++){const w=r*(.5-i*.1);g.beginPath();g.ellipse(x,y-i*r*.24,w,r*.15,0,0,7);g.fill();}g.beginPath();g.moveTo(x-r*.1,y-r*.8);g.quadraticCurveTo(x,y-r*1.05,x+r*.1,y-r*.85);g.fill();},
 clover:(g,x,y,r,c)=>{g.fillStyle=c.ac;for(let i=0;i<3;i++){const a=-Math.PI/2+i*Math.PI*2/3;g.save();g.translate(x+Math.cos(a)*r*.38,y-r*.1+Math.sin(a)*r*.38);g.rotate(a+Math.PI/2);g.beginPath();g.arc(-r*.17,0,r*.24,0,7);g.arc(r*.17,0,r*.24,0,7);g.moveTo(-r*.4,0);g.lineTo(0,r*.38);g.lineTo(r*.4,0);g.fill();g.restore();}g.strokeStyle=c.ac;g.lineWidth=r*.1;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+r*.1,y+r*.6,x+r*.35,y+r*.9);g.stroke();},
 basket:(g,x,y,r,c)=>{g.strokeStyle=c.fg;g.lineWidth=r*.1;g.beginPath();g.arc(x,y-r*.05,r*.55,Math.PI,0);g.stroke();g.fillStyle=c.ac;g.beginPath();g.moveTo(x-r*.85,y-r*.05);g.lineTo(x+r*.85,y-r*.05);g.lineTo(x+r*.6,y+r*.8);g.lineTo(x-r*.6,y+r*.8);g.fill();g.strokeStyle=c.bg;g.lineWidth=r*.05;for(let i=1;i<4;i++){g.beginPath();g.moveTo(x-r*.85+i*r*.42,y-r*.05);g.lineTo(x-r*.6+i*r*.3,y+r*.8);g.stroke();}g.fillStyle='#c0392b';g.beginPath();g.arc(x-r*.3,y-r*.2,r*.2,0,7);g.fill();g.fillStyle='#6fbf4a';g.beginPath();g.arc(x+r*.2,y-r*.22,r*.18,0,7);g.fill();},
 hammer:(g,x,y,r,c)=>{g.save();g.translate(x,y);g.rotate(-.6);g.fillStyle='#b5824a';g.fillRect(-r*.1,-r*.4,r*.2,r*1.35);g.fillStyle=c.ac;g.fillRect(-r*.6,-r*.75,r*1.1,r*.38);g.beginPath();g.moveTo(r*.5,-r*.75);g.quadraticCurveTo(r*.85,-r*.7,r*.9,-r*.4);g.lineTo(r*.5,-r*.37);g.fill();g.restore();},
 car:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.moveTo(x-r*.95,y+r*.35);g.lineTo(x-r*.95,y);g.lineTo(x-r*.55,y-r*.05);g.lineTo(x-r*.3,y-r*.45);g.lineTo(x+r*.35,y-r*.45);g.lineTo(x+r*.6,y-r*.05);g.lineTo(x+r*.95,y);g.lineTo(x+r*.95,y+r*.35);g.fill();g.fillStyle=c.bg;g.fillRect(x-r*.22,y-r*.35,r*.24,r*.28);g.fillRect(x+r*.08,y-r*.35,r*.24,r*.28);for(const dx of [-.5,.5]){g.fillStyle=c.fg;g.beginPath();g.arc(x+dx*r,y+r*.38,r*.2,0,7);g.fill();}},
 star:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.4:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.fill();},
 feather:(g,x,y,r,c)=>{g.save();g.translate(x,y);g.rotate(.5);g.fillStyle=c.ac;g.beginPath();g.moveTo(0,r);g.bezierCurveTo(-r*.6,r*.2,-r*.35,-r*.6,0,-r);g.bezierCurveTo(r*.35,-r*.6,r*.6,r*.2,0,r);g.fill();g.strokeStyle=c.bg;g.lineWidth=r*.05;g.beginPath();g.moveTo(0,r*1.05);g.lineTo(0,-r*.9);for(let i=0;i<5;i++){g.moveTo(0,r*.6-i*r*.33);g.lineTo(r*.28*(i%2?1:-1),r*.4-i*r*.33);}g.stroke();g.restore();},
 dove:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.moveTo(x-r*.9,y+r*.2);g.quadraticCurveTo(x-r*.2,y-r*.1,x+r*.2,y+r*.1);g.quadraticCurveTo(x+r*.5,y-r*.25,x+r*.85,y-r*.15);g.quadraticCurveTo(x+r*.55,y+r*.1,x+r*.45,y+r*.4);g.quadraticCurveTo(x,y+r*.55,x-r*.9,y+r*.2);g.fill();g.beginPath();g.moveTo(x-r*.15,y+r*.05);g.quadraticCurveTo(x-r*.3,y-r*.7,x+r*.25,y-r*.9);g.quadraticCurveTo(x+r*.05,y-r*.4,x+r*.15,y+r*.05);g.fill();},
 truck:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.fillRect(x-r*.95,y-r*.55,r*1.2,r*.95);g.beginPath();g.moveTo(x+r*.3,y-r*.25);g.lineTo(x+r*.7,y-r*.25);g.lineTo(x+r*.95,y+r*.1);g.lineTo(x+r*.95,y+r*.4);g.lineTo(x+r*.3,y+r*.4);g.fill();g.fillStyle=c.fg;for(const dx of [-.6,.6]){g.beginPath();g.arc(x+dx*r,y+r*.48,r*.18,0,7);g.fill();}},
 drop:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.moveTo(x,y-r*.95);g.bezierCurveTo(x+r*.2,y-r*.5,x+r*.7,y,x+r*.6,y+r*.4);g.arc(x,y+r*.35,r*.6,0,Math.PI);g.bezierCurveTo(x-r*.7,y,x-r*.2,y-r*.5,x,y-r*.95);g.fill();g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.ellipse(x-r*.25,y+r*.25,r*.1,r*.2,.4,0,7);g.fill();},
 taco:(g,x,y,r,c)=>{g.fillStyle='#6fbf4a';g.beginPath();g.arc(x,y+r*.25,r*.82,Math.PI,0);g.fill();g.fillStyle='#c0392b';for(let i=0;i<4;i++){g.beginPath();g.arc(x-r*.5+i*r*.33,y-r*.25,r*.13,0,7);g.fill();}g.fillStyle=c.ac;g.beginPath();g.arc(x,y+r*.35,r*.85,Math.PI,0);g.lineTo(x+r*.65,y+r*.35);g.arc(x,y+r*.35,r*.65,0,Math.PI,true);g.fill();},
 lock:(g,x,y,r,c)=>{g.strokeStyle=c.fg;g.lineWidth=r*.16;g.beginPath();g.arc(x,y-r*.2,r*.38,Math.PI,0);g.lineTo(x+r*.38,y+r*.05);g.moveTo(x-r*.38,y+r*.05);g.lineTo(x-r*.38,y-r*.2);g.stroke();g.fillStyle=c.ac;g.fillRect(x-r*.62,y,r*1.24,r*.85);g.fillStyle=c.bg;g.beginPath();g.arc(x,y+r*.35,r*.12,0,7);g.fill();g.fillRect(x-r*.05,y+r*.35,r*.1,r*.28);},
 trailer:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.moveTo(x-r*.9,y+r*.45);g.lineTo(x-r*.9,y-r*.25);g.quadraticCurveTo(x-r*.9,y-r*.5,x-r*.6,y-r*.5);g.lineTo(x+r*.7,y-r*.5);g.quadraticCurveTo(x+r*.9,y-r*.5,x+r*.9,y-r*.25);g.lineTo(x+r*.9,y+r*.45);g.fill();g.fillStyle=c.bg;g.fillRect(x-r*.6,y-r*.25,r*.4,r*.28);g.fillRect(x+r*.15,y-r*.25,r*.4,r*.55);g.fillStyle=c.fg;g.beginPath();g.arc(x-r*.3,y+r*.5,r*.17,0,7);g.fill();},
 fish:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.ellipse(x-r*.1,y,r*.65,r*.35,0,0,7);g.fill();g.beginPath();g.moveTo(x+r*.45,y);g.lineTo(x+r*.95,y-r*.4);g.lineTo(x+r*.95,y+r*.4);g.fill();g.fillStyle=c.bg;g.beginPath();g.arc(x-r*.45,y-r*.08,r*.07,0,7);g.fill();g.strokeStyle=c.fg;g.lineWidth=r*.05;g.beginPath();g.moveTo(x-r*.7,y-r*.95);g.lineTo(x-r*.7,y-r*.55);g.arc(x-r*.55,y-r*.55,r*.15,Math.PI,0,true);g.stroke();},
 grain:(g,x,y,r,c)=>{g.strokeStyle=c.ac;g.lineWidth=r*.08;g.beginPath();g.moveTo(x,y+r*.95);g.lineTo(x,y-r*.6);g.stroke();g.fillStyle=c.ac;for(let i=0;i<4;i++)for(const s of [-1,1]){g.beginPath();g.ellipse(x+s*r*.17,y-r*.5+i*r*.3,r*.12,r*.2,s*.5,0,7);g.fill();}g.beginPath();g.ellipse(x,y-r*.82,r*.1,r*.18,0,0,7);g.fill();},
 mill:(g,x,y,r,c)=>{g.strokeStyle=c.ac;g.lineWidth=r*.1;g.beginPath();g.arc(x,y,r*.8,0,7);g.arc(x,y,r*.2,0,7);g.stroke();for(let i=0;i<8;i++){const a=i*Math.PI/4;g.beginPath();g.moveTo(x+Math.cos(a)*r*.2,y+Math.sin(a)*r*.2);g.lineTo(x+Math.cos(a)*r*.95,y+Math.sin(a)*r*.95);g.stroke();}},
 helmet:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.arc(x,y+r*.2,r*.75,Math.PI,0);g.lineTo(x+r*.95,y+r*.35);g.lineTo(x-r*.95,y+r*.35);g.fill();g.fillStyle=c.fg;g.beginPath();g.moveTo(x,y-r*.75);g.lineTo(x+r*.25,y-r*.15);g.lineTo(x-r*.25,y-r*.15);g.fill();g.fillRect(x-r*.95,y+r*.35,r*1.9,r*.15);},
 dumbbell:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.fillRect(x-r*.6,y-r*.08,r*1.2,r*.16);for(const s of [-1,1]){g.fillRect(x+s*r*.6-r*.12,y-r*.45,r*.24,r*.9);g.fillRect(x+s*r*.85-r*.08,y-r*.3,r*.16,r*.6);}},
 pin:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.arc(x,y-r*.25,r*.55,Math.PI*.85,Math.PI*.15);g.lineTo(x,y+r*.95);g.fill();g.fillStyle=c.bg;g.beginPath();g.arc(x,y-r*.25,r*.22,0,7);g.fill();},
 tv:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.fillRect(x-r*.85,y-r*.45,r*1.7,r*1.2);g.fillStyle=c.bg;g.fillRect(x-r*.7,y-r*.32,r*1.15,r*.92);g.strokeStyle=c.ac;g.lineWidth=r*.07;g.beginPath();g.moveTo(x-r*.35,y-r*.95);g.lineTo(x,y-r*.5);g.lineTo(x+r*.35,y-r*.95);g.stroke();},
 coins:(g,x,y,r,c)=>{for(let i=0;i<4;i++){g.fillStyle=c.ac;g.beginPath();g.ellipse(x-r*.2,y+r*.6-i*r*.28,r*.55,r*.2,0,0,7);g.fill();g.strokeStyle=c.bg;g.lineWidth=r*.04;g.stroke();}g.fillStyle=c.ac;g.beginPath();g.arc(x+r*.5,y-r*.35,r*.42,0,7);g.fill();g.fillStyle=c.bg;g.font=`900 ${r*.55}px Arial`;g.textAlign='center';g.textBaseline='middle';g.fillText('$',x+r*.5,y-r*.32);},
 church:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.fillRect(x-r*.1,y-r*.95,r*.2,r*.55);g.fillRect(x-r*.3,y-r*.8,r*.6,r*.16);g.beginPath();g.moveTo(x-r*.7,y-r*.1);g.lineTo(x,y-r*.5);g.lineTo(x+r*.7,y-r*.1);g.fill();g.fillRect(x-r*.55,y-r*.12,r*1.1,r*1);g.fillStyle=c.bg;g.beginPath();g.arc(x,y+r*.45,r*.2,Math.PI,0);g.lineTo(x+r*.2,y+r*.88);g.lineTo(x-r*.2,y+r*.88);g.fill();},
 tag:(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.moveTo(x-r*.9,y-r*.2);g.lineTo(x-r*.4,y-r*.7);g.lineTo(x+r*.9,y-r*.7);g.lineTo(x+r*.9,y+r*.3);g.lineTo(x-r*.4,y+r*.3);g.closePath();g.fill();g.fillStyle=c.bg;g.beginPath();g.arc(x-r*.45,y-r*.2,r*.1,0,7);g.fill();}
};
/* a brand: f = the face (a Google Fonts family, with weight), b = the board, logo, ac = the logo's accent; bg/fg override the
   caller's colours; up = upper-case the name; ls = letter spacing in px; logo2 = repeat the logo on the right */
const BRANDS={
 "SUNNY'S DINER":{f:'Pacifico',b:'retro',logo:'sun',bg:'#c0392b',fg:'#fff6e0',ac:'#f2c230'},
 'PAWN & LOAN':{f:'Bowlby One SC',b:'double',logo:'balls',bg:'#1b1b1b',fg:'#f2c230',ac:'#d4af37',blade:{s:'circle',n:'PAWN'}},
 'WESTHAVEN CYCLES':{f:'Racing Sans One',b:'speed',logo:'wheel',bg:'#e67e22',fg:'#ffffff',ac:'#1d1f22',blade:{s:'circle',n:'CYCLES'}},
 'FEATHERS & THREADS':{f:'Great Vibes',b:'round',logo:'spool',bg:'#e84393',fg:'#ffffff',ac:'#7a2a5a',sz:1.15},
 'MAPLE TOWER':{f:'300 Josefin Sans',b:'flat',logo:'tower',bg:'#1d2b44',fg:'#e9eef5',ac:'#c9a24c',ls:10,up:true},
 'HARBOR APARTMENTS':{f:'Playfair Display',b:'double',logo:'anchor',bg:'#1f3a5f',fg:'#f4ecd8',ac:'#c9a24c'},
 'WESTHAVEN POLICE':{f:'Black Ops One',b:'flat',logo:'badge',logo2:true,bg:'#1d2b4a',fg:'#ffffff',ac:'#d4af37'},
 'WESTHAVEN FIRE DEPT.':{f:'Holtwood One SC',b:'double',logo:'maltese',logo2:true,bg:'#c0201e',fg:'#f2d27a',ac:'#f2d27a'},
 'GAS-N-GO':{f:'Bungee',b:'stripe',logo:'pump',bg:'#c0201e',fg:'#ffffff',ac:'#f2c230'},
 'WESTHAVEN INN':{f:'Monoton',b:'neon',logo:'moon',bg:'#14241a',fg:'#7dffb0',ac:'#f2c230',sz:.9},
 'WESTHAVEN ELEMENTARY':{f:'Chewy',b:'chalk',logo:'apple',bg:'#2f4a3a',fg:'#fdfbe8',ac:'#e0443a'},
 'MILLER FARM':{f:'Rye',b:'plank',logo:'barn',bg:'#f4f1ea',fg:'#7a1e18',ac:'#a3322a'},
 'WESTHAVEN GENERAL':{f:'Oswald',b:'flat',logo:'cross',bg:'#1f4a7a',fg:'#ffffff',ac:'#e8433a'},
 'PAWSITIVE PET SUPPLY':{f:'Fredoka',b:'round',logo:'paw',bg:'#2a8a7a',fg:'#ffffff',ac:'#f2c230'},
 'WESTHAVEN TAX & NOTARY':{f:'Playfair Display',b:'flat',logo:'coins',bg:'#f4f1ea',fg:'#1f3a2a',ac:'#a8892c'},
 'TWICE OWNED THRIFT':{f:'Shrikhand',b:'retro',logo:'tag',bg:'#7a3a6a',fg:'#ffe9c8',ac:'#f29a3a'},
 'COUNTY ANIMAL CONTROL':{f:'Archivo Black',b:'flat',logo:'paw',bg:'#f4f4f4',fg:'#1a1a1a',ac:'#e67e22'},
 'ANIMAL CONTROL':{f:'Archivo Black',b:'flat',logo:'paw',bg:'#f4f4f4',fg:'#1a1a1a',ac:'#e67e22'},
 'THE LUCKY DUCK':{f:'Shrikhand',b:'marquee',logo:'duck',logo2:true,bg:'#1a0f2a',fg:'#f2c230',ac:'#f2c230'},
 'FEATHER & TORQUE CUSTOMS':{f:'Saira Stencil One',b:'hazard',logo:'wrench',bg:'#111111',fg:'#ff8a1f',ac:'#ff8a1f'},
 'BURGER BARN':{f:'Luckiest Guy',b:'round',logo:'burger',bg:'#8a2a22',fg:'#f9d65c',ac:'#f9d65c'},
 'WESTHAVEN SHIPPING CO.':{f:'Staatliches',b:'stencil',logo:'crate',bg:'#2b3a4a',fg:'#e9e4d8',ac:'#c9a24c',ls:6},
 'COLD STORAGE':{f:'Orbitron',b:'flat',logo:'flake',bg:'#1d3b5a',fg:'#dff3ff',ac:'#8fd3ff',ls:4},
 'STERLING REALTY':{f:'Cinzel',b:'deco',logo:'house',bg:'#1d2b44',fg:'#f2c230',ac:'#f2c230'},
 'WESTHAVEN SAVINGS & LOAN':{f:'600 Cormorant Garamond',b:'deco',logo:'column',bg:'#1d2b44',fg:'#f6efe0',ac:'#c9a24c',up:true},
 'GREENLEAF GARDENS':{f:'Courgette',b:'round',logo:'leaf',bg:'#2f5a2a',fg:'#f4f1dc',ac:'#8fd06a'},
 'COMMUNITY CENTER':{f:'Fredoka',b:'round',logo:'people',bg:'#5a3a2a',fg:'#fff3e0',ac:'#f2a23a'},
 'WESTHAVEN MALL':{f:'Lobster',b:'ribbon',logo:'bag',bg:'#7a2a4a',fg:'#ffffff',ac:'#f7c6d9'},
 'HOLLOWAY DAIRY':{f:'Ultra',b:'plank',logo:'bottle',bg:'#f4f1ea',fg:'#a3322a',ac:'#2f6ab0'},
 'MILK ROOM':{f:'Special Elite',b:'flat',logo:'bottle',bg:'#f4f1ea',fg:'#2f4a6a',ac:'#2f4a6a'},
 'FINCH':{f:'Cormorant Garamond',b:'double',logo:'dove',bg:'#b8b4aa',fg:'#2a2a2a',ac:'#f4f2ec',ls:8,up:true},
 'OFFICE':{f:'Patua One',b:'flat',logo:'key',bg:'#f4f1ea',fg:'#5a3a2a',ac:'#5a3a2a'},
 'RISE & SHINE':{f:'Kaushan Script',b:'retro',logo:'rise',bg:'#b5651d',fg:'#fff4dc',ac:'#ffd36a'},
 'HOLY DONUT':{f:'Sigmar One',b:'round',logo:'donut',bg:'#e84393',fg:'#ffffff',ac:'#ffb3d1',blade:{s:'circle',n:'DONUTS'}},
 "QUACK'S RX":{f:'Oswald',b:'flat',logo:'cross',bg:'#2e8b57',fg:'#ffffff',ac:'#ffffff',ls:3,blade:{s:'rect',n:'PHARMACY'}},
 'SUDS CITY':{f:'Righteous',b:'wave',logo:'bubbles',bg:'#2c5fa8',fg:'#ffffff',ac:'#9fd3ff'},
 'PLUME & INK':{f:'Abril Fatface',b:'deco',logo:'quill',bg:'#4a2a5a',fg:'#f4e8ff',ac:'#c79bff',blade:{s:'shield',n:'Plume & Ink'}},
 'THE HONK HOLE':{f:'Permanent Marker',b:'neon',logo:'mic',bg:'#111111',fg:'#ff4fa8',ac:'#7ad0ff'},
 "MURPHY'S TAVERN":{f:'Uncial Antiqua',b:'plank',logo:'clover',bg:'#1f3a2a',fg:'#f2d27a',ac:'#6fbf4a',blade:{s:'shield',n:"Murphy's"}},
 'WESTHAVEN MARKET':{f:'Alfa Slab One',b:'stripe',logo:'basket',bg:'#234a35',fg:'#f5efe0',ac:'#f2c230'},
 'THE FEATHER CLUB':{f:'Monoton',b:'neon',logo:'feather',bg:'#1a1214',fg:'#ff4fa8',ac:'#ff4fa8',sz:.85},
 'HONEST HANK’S USED CARS':{f:'Bangers',b:'marquee',logo:'star',logo2:true,bg:'#c0392b',fg:'#f2c230',ac:'#ffffff'},
 'WESTHAVEN MOTORS':{f:'Michroma',b:'flat',logo:'car',bg:'#1d2b44',fg:'#e9eef5',ac:'#9fb6d6',ls:4},
 'DUCK FEED':{f:'Chewy',b:'plank',logo:'grain',bg:'#f2c230',fg:'#3b2a10',ac:'#8a5a1a'},
 'DAM GOOD COFFEE':{f:'Yeseva One',b:'chalk',logo:'cup',bg:'#3b2a20',fg:'#f3e3c8',ac:'#d9a066'},
 'RIVERSIDE CREAMERY':{f:'Pacifico',b:'round',logo:'cone',bg:'#f7d9e3',fg:'#b0365c',ac:'#f7a8c4'},
 'BAIT · LIVE WORMS':{f:'Rye',b:'plank',logo:'fish',bg:'#2f4a3a',fg:'#e8e2c8',ac:'#9ec6a0'},
 'WESTHAVEN SOFT SERVE':{f:'Fredoka',b:'round',logo:'swirl',bg:'#ffffff',fg:'#2c5fa8',ac:'#f7a8c4'},
 'SUDS-N-GO CAR WASH':{f:'Bungee',b:'wave',logo:'drop',bg:'#1f6fb5',fg:'#ffffff',ac:'#9fd3ff'},
 'STOR-MOR SELF STORAGE':{f:'Anton',b:'stripe',logo:'lock',bg:'#1d2b44',fg:'#ffffff',ac:'#e8732a'},
 'MOVE-IT RENTALS':{f:'Russo One',b:'speed',logo:'truck',bg:'#e8732a',fg:'#ffffff',ac:'#1d1f22'},
 'WILLOW BEND MOBILE HOME PARK':{f:'Satisfy',b:'round',logo:'trailer',bg:'#3d5a3a',fg:'#fdf6e0',ac:'#d8c38a'},
 "DMITRI'S AUTO SALVAGE · NO QUESTIONS":{f:'Special Elite',b:'hazard',logo:'wrench',bg:'#2a2620',fg:'#e9d9a8',ac:'#f2c230'},
 'TACOS · EVERY DAY IS TUESDAY':{f:'Sigmar One',b:'stripe',logo:'taco',bg:'#c0392b',fg:'#fff3c0',ac:'#f2c230'},
 'KOWALSKI HARDWARE · EST. 1957':{f:'Alfa Slab One',b:'double',logo:'hammer',bg:'#b0251c',fg:'#ffffff',ac:'#c0c4c8'},
 'KOWALSKI HARDWARE · LUMBER YARD':{f:'Alfa Slab One',b:'plank',logo:'hammer',bg:'#b0251c',fg:'#ffffff',ac:'#c0c4c8'},
 'BESSIE’S BARNYARD GYM':{f:'Bowlby One SC',b:'hazard',logo:'dumbbell',bg:'#2a2a2a',fg:'#f2c230',ac:'#f2c230'},
 'CITY HALL':{f:'Cinzel',b:'flat',logo:null,bg:'#f4f1ea',fg:'#1d2b44',ls:8},
 "ST. BRENDAN'S":{f:'Uncial Antiqua',b:'double',logo:'church',bg:'#3a2e4a',fg:'#f4ecd8',ac:'#d4af37'},
 'WESTHAVEN FINANCIAL GROUP':{f:'500 Cormorant Garamond',b:'flat',logo:'coins',bg:'#1b2a22',fg:'#e9dcb8',ac:'#c9a24c',up:true,ls:4},
 'COUNTY LINENS':{f:'Comfortaa',b:'round',logo:'bubbles',bg:'#e8eef4',fg:'#2c4a6a',ac:'#2c4a6a'},
 'CHANNEL 5':{f:'Russo One',b:'flat',logo:'tv',bg:'#c0201e',fg:'#ffffff',ac:'#ffffff'},
 'WESTHAVEN MILL · POWER 1911':{f:'Holtwood One SC',b:'plank',logo:'mill',bg:'#5a3a2a',fg:'#f2e6c8',ac:'#f2e6c8'},
 'LIONEL PEMBERTON, ESQ.  ·  CRIMINAL DEFENSE · DUI  ·  1-800-555-0199':{f:'Playfair Display',b:'flat',logo:null,bg:'#f2d27a',fg:'#1a1a1a',ac:'#1a1a1a'},
 'WE TAKE IT ALL · 555-0142':{f:'Bangers',b:'flat',logo:'tag',bg:'#f2c230',fg:'#1a1a1a',ac:'#c0392b'},
 'WESTHAVEN SANITATION':{f:'Staatliches',b:'flat',logo:'truck',bg:'#2f6a3a',fg:'#ffffff',ac:'#ffffff',ls:4},
 'WESTHAVEN ARMORED  ·  CASH IN TRANSIT':{f:'Black Ops One',b:'flat',logo:'lock',bg:'#2a3a2a',fg:'#e9e4d8',ac:'#c9a24c'},
 'YOUR STUFF. LATER.':{f:'Permanent Marker',b:'flat',logo:null,bg:'#e8732a',fg:'#ffffff'},
 /* (12-12) Southgate and the east side */
 'BOWL-O-RAMA':{f:'Monoton',b:'neon',logo:'balls',bg:'#1a1530',fg:'#ff5fa2',ac:'#4fd0ff'},
 'FIORE’S PIZZA':{f:'Lobster',b:'stripe',logo:'star',bg:'#1f6a3a',fg:'#ffffff',ac:'#c0392b'},
 'THE CLIP JOINT':{f:'Racing Sans One',b:'retro',logo:'swirl',bg:'#c0392b',fg:'#ffffff',ac:'#2c5fa8'},
 'BOOKS & CRANNIES':{f:'Playfair Display',b:'plank',logo:'quill',bg:'#4a2a5a',fg:'#f4ead2',ac:'#e0b860'},
 'SECOND SPIN RECORDS':{f:'Righteous',b:'round',logo:'swirl',bg:'#222222',fg:'#f2c230',ac:'#ff5fa2'},
 'GOLDEN WOK':{f:'Uncial Antiqua',b:'double',logo:'sun',bg:'#a3201e',fg:'#f2c230',ac:'#f2c230'},
 'LUCILLE’S 24-HR DINER':{f:'Pacifico',b:'neon',logo:'cup',bg:'#1d2b44',fg:'#ff8a5a',ac:'#6fd3ff'},
 'TRI-COUNTY FEED & SEED':{f:'Rye',b:'plank',logo:'grain',bg:'#6a3a22',fg:'#f4e4b8',ac:'#e0b860'},
 'VIDEO VAULT':{f:'Orbitron',b:'speed',logo:'tv',bg:'#2a1a5a',fg:'#ffde3a',ac:'#ff3a6a'},
 'SLEEPY PINES MOTEL':{f:'Kaushan Script',b:'neon',logo:'moon',bg:'#1f3a2a',fg:'#ffd27a',ac:'#7affb0'},
 'SOUTHGATE DENTAL':{f:'Comfortaa',b:'round',logo:'drop',bg:'#e9f4f6',fg:'#1f6a8a',ac:'#6fc8e0'},
 'QUIK PRINT & SHIP':{f:'Anton',b:'flat',logo:'crate',bg:'#1f4a8a',fg:'#ffffff',ac:'#f2c230'},
 'PRIMROSE INSURANCE':{f:'Cormorant Garamond',b:'flat',logo:'leaf',bg:'#f4f1ea',fg:'#7a2a4a',ac:'#c06a8a'},
 'KWIK KEYS':{f:'Bungee',b:'hazard',logo:'key',bg:'#f2c230',fg:'#1d1f22',ac:'#1d1f22'},
 'WANDA’S FABRICS':{f:'Courgette',b:'ribbon',logo:'spool',bg:'#e88aa8',fg:'#ffffff',ac:'#7a2a4a'}
};
const BRTX=[];/* painted branded signs, painted again when their faces load */
function brandFam(f){return f.replace(/^\d+\s+/,'');}
/* script faces read in title case, never shouted; Monoton's own space is a hairline, so it gets three */
function brandText(b,text){let t=b.up?text.toUpperCase():/^(Pacifico|Great Vibes|Satisfy|Courgette|Kaushan Script|Lobster)$/.test(brandFam(b.f))?text.toLowerCase().replace(/(^|[\s·\-&])(\p{L})/gu,(m,a,l)=>a+l.toUpperCase()):text;if(brandFam(b.f)==='Monoton')t=t.replace(/ /g,'   ');return t;}
function brandPaint(g,w,h,text,b,bg,fg){
 const c={bg:b.bg||bg,fg:b.fg||fg,ac:b.ac||b.fg||fg};const k=h/170;const rr=(x,y,ww,hh,r)=>{g.beginPath();g.moveTo(x+r,y);g.arcTo(x+ww,y,x+ww,y+hh,r);g.arcTo(x+ww,y+hh,x,y+hh,r);g.arcTo(x,y+hh,x,y,r);g.arcTo(x,y,x+ww,y,r);g.closePath();};
 const dark=s=>{const n=parseInt(s.slice(1),16);return `rgb(${(n>>16)*.55|0},${(n>>8&255)*.55|0},${(n&255)*.55|0})`;};
 g.save();g.fillStyle=c.bg;g.fillRect(0,0,w,h);let pad=h*.1;
 switch(b.b){
  case 'round':g.fillStyle=dark(c.bg);g.fillRect(0,0,w,h);g.fillStyle=c.bg;rr(h*.05,h*.06,w-h*.1,h*.88,h*.4);g.fill();g.strokeStyle=c.ac;g.lineWidth=4*k;rr(h*.11,h*.12,w-h*.22,h*.76,h*.34);g.stroke();pad=h*.22;break;
  case 'double':g.strokeStyle=c.ac;g.lineWidth=7*k;g.strokeRect(9*k,9*k,w-18*k,h-18*k);g.lineWidth=2.5*k;g.strokeRect(22*k,22*k,w-44*k,h-44*k);pad=h*.2;break;
  case 'neon':{g.fillStyle=c.bg;g.fillRect(0,0,w,h);g.fillStyle='rgba(255,255,255,.035)';for(let y=0;y<h;y+=6*k)g.fillRect(0,y,w,2*k);g.shadowColor=c.ac;g.shadowBlur=14*k;g.strokeStyle=c.ac;g.lineWidth=4*k;rr(14*k,14*k,w-28*k,h-28*k,22*k);g.stroke();g.shadowBlur=0;pad=h*.2;break;}
  case 'marquee':{g.fillStyle=dark(c.bg);g.fillRect(0,0,w,h);g.fillStyle=c.bg;g.fillRect(16*k,16*k,w-32*k,h-32*k);const n=Math.round(w/(30*k));for(let i=0;i<n;i++)for(const y of [8*k,h-8*k]){g.fillStyle=i%2?'#fff2c0':c.ac;g.beginPath();g.arc((i+.5)*w/n,y,5.5*k,0,7);g.fill();}for(let j=1;j<4;j++)for(const x of [8*k,w-8*k]){g.fillStyle='#fff2c0';g.beginPath();g.arc(x,j*h/4,5.5*k,0,7);g.fill();}pad=h*.2;break;}
  case 'plank':{const n=3;for(let i=0;i<n;i++){g.fillStyle=i%2?c.bg:dark(c.bg).replace('rgb','rgba').replace(')',',.12)');g.fillRect(0,i*h/n,w,h/n);}g.globalAlpha=.18;g.strokeStyle=dark(c.bg);g.lineWidth=2*k;for(let i=0;i<14;i++){const y=(i*37%170)*k;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(w*.3,y+6*k,w*.6,y-6*k,w,y+3*k);g.stroke();}g.globalAlpha=1;g.fillStyle=dark(c.bg);for(let i=1;i<n;i++)g.fillRect(0,i*h/n-1.5*k,w,3*k);for(const x of [18*k,w-18*k])for(let i=0;i<n;i++){g.beginPath();g.arc(x,(i+.5)*h/n,4*k,0,7);g.fill();}pad=h*.12;break;}
  case 'chalk':{g.fillStyle='#8a5a32';g.fillRect(0,0,w,h);g.fillStyle=c.bg;g.fillRect(10*k,10*k,w-20*k,h-20*k);g.globalAlpha=.06;g.fillStyle='#fff';for(let i=0;i<60;i++)g.fillRect((i*97%1000)/1000*w,(i*53%170)*k,30*k,2*k);g.globalAlpha=1;pad=h*.16;break;}
  case 'deco':{g.strokeStyle=c.ac;g.lineWidth=3*k;g.strokeRect(10*k,10*k,w-20*k,h-20*k);for(const s of [0,1]){const x=s?w-10*k:10*k;for(let i=1;i<=4;i++){g.beginPath();g.arc(x,h/2,i*14*k,s?Math.PI/2:-Math.PI/2,s?Math.PI*1.5:Math.PI/2);g.stroke();}}g.fillStyle=c.ac;for(const x of [w*.5])g.fillRect(x-40*k,14*k,80*k,3*k);pad=h*.18;break;}
  case 'stripe':{g.fillStyle=c.ac;g.fillRect(0,h-22*k,w,22*k);g.fillStyle=c.bg;for(let x=0;x<w;x+=36*k){g.beginPath();g.moveTo(x,h-22*k);g.lineTo(x+18*k,h-22*k);g.lineTo(x+8*k,h);g.lineTo(x-10*k,h);g.fill();}g.fillStyle=c.ac;g.fillRect(0,0,w,6*k);pad=h*.1;break;}
  case 'hazard':{for(const s of [0,1]){g.save();g.beginPath();g.rect(s?w-34*k:0,0,34*k,h);g.clip();for(let y=-h;y<h*2;y+=28*k){g.fillStyle=c.ac;g.beginPath();g.moveTo(s?w-34*k:0,y);g.lineTo(s?w:34*k,y-34*k);g.lineTo(s?w:34*k,y-20*k);g.lineTo(s?w-34*k:0,y+14*k);g.fill();}g.restore();}pad=h*.12;g.translate(0,0);break;}
  case 'stencil':{g.strokeStyle=c.fg;g.globalAlpha=.4;g.lineWidth=3*k;g.setLineDash([16*k,9*k]);g.strokeRect(12*k,12*k,w-24*k,h-24*k);g.setLineDash([]);g.globalAlpha=1;pad=h*.18;break;}
  case 'ribbon':{g.fillStyle=dark(c.bg);g.fillRect(0,0,w,h);g.fillStyle=c.bg;g.beginPath();g.moveTo(0,h*.12);g.lineTo(w,h*.12);g.lineTo(w-34*k,h*.5);g.lineTo(w,h*.88);g.lineTo(0,h*.88);g.lineTo(34*k,h*.5);g.fill();g.strokeStyle=c.ac;g.lineWidth=3*k;g.beginPath();g.moveTo(40*k,h*.2);g.lineTo(w-40*k,h*.2);g.moveTo(40*k,h*.8);g.lineTo(w-40*k,h*.8);g.stroke();pad=h*.2;break;}
  case 'retro':{g.save();g.globalAlpha=.16;g.fillStyle=c.ac;for(let i=0;i<18;i++){const a=i*Math.PI/9;g.beginPath();g.moveTo(h*.62,h/2);g.lineTo(h*.62+Math.cos(a)*w,h/2+Math.sin(a)*w);g.lineTo(h*.62+Math.cos(a+.09)*w,h/2+Math.sin(a+.09)*w);g.fill();}g.restore();g.fillStyle=c.ac;g.fillRect(0,0,w,7*k);g.fillRect(0,h-7*k,w,7*k);pad=h*.12;break;}
  case 'speed':{g.fillStyle=c.ac;g.globalAlpha=.85;for(let i=0;i<3;i++){g.fillRect(w-(260-i*40)*k,h*.25+i*h*.2,(220-i*50)*k,7*k);}g.globalAlpha=1;g.save();g.transform(1,0,-.18,1,h*.09,0);g.strokeStyle=c.ac;g.lineWidth=5*k;g.strokeRect(14*k,12*k,w-28*k,h-24*k);g.restore();pad=h*.12;break;}
  case 'wave':{g.fillStyle=c.ac;g.globalAlpha=.35;for(let j=0;j<2;j++){g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=8*k)g.lineTo(x,h-(14+j*10)*k-Math.sin(x/(40*k)+j)*6*k);g.lineTo(w,h);g.fill();}g.globalAlpha=1;pad=h*.12;break;}
  default:g.strokeStyle=c.ac;g.globalAlpha=.6;g.lineWidth=3*k;g.strokeRect(12*k,12*k,w-24*k,h-24*k);g.globalAlpha=1;pad=h*.14;
 }
 /* the logo in a badge at the left (and the right, for logo2), then the name centred in what is left */
 const lr=b.logo?(h/2-pad)*.95:0,lx=pad+lr*1.15;let x0=pad*1.2,x1=w-pad*1.2;
 if(b.logo&&LOGOS[b.logo]){const L=(x)=>{if(b.b!=='neon'&&b.b!=='chalk'){g.fillStyle='rgba(0,0,0,.14)';g.beginPath();g.arc(x,h/2,lr*1.12,0,7);g.fill();}g.save();if(b.b==='neon'){g.shadowColor=c.ac;g.shadowBlur=10*k;}LOGOS[b.logo](g,x,h/2,lr*.88,c);g.restore();};L(lx);x0=lx+lr*1.35;if(b.logo2){L(w-lx);x1=w-lx-lr*1.35;}}
 if(b.b==='hazard'){x0=Math.max(x0,44*k);x1=Math.min(x1,w-44*k);}
 /* script faces read in title case, never shouted; Monoton's own space is a hairline, so it gets three */
 const t=brandText(b,text);const fam=brandFam(b.f),wt=(b.f.match(/^(\d+)\s/)||[])[1]||'400';let fs=h*.56*(b.sz||1);const ls=(b.ls||0)*k;
 const setF=()=>{g.font=`${wt} ${fs}px "${fam}", Impact, Arial`;if('letterSpacing' in g)g.letterSpacing=ls+'px';};setF();
 const mw=(x1-x0)*.96;let tw=g.measureText(t).width;if(tw>mw){fs*=mw/tw;setF();}
 g.textAlign='center';g.textBaseline='middle';const cx=(x0+x1)/2,cy=h/2+fs*.04;
 if(b.b==='neon'){g.shadowColor=c.fg;g.shadowBlur=16*k;g.fillStyle=c.fg;g.fillText(t,cx,cy);g.shadowBlur=4*k;g.fillStyle='#ffffff';g.globalAlpha=.55;g.fillText(t,cx,cy);g.globalAlpha=1;g.shadowBlur=0;}
 else{if(b.b!=='chalk'){g.fillStyle='rgba(0,0,0,.28)';g.fillText(t,cx+2.5*k,cy+3*k);}g.fillStyle=c.fg;if(b.b==='chalk')g.globalAlpha=.92;g.fillText(t,cx,cy);g.globalAlpha=1;}
 if('letterSpacing' in g)g.letterSpacing='0px';g.restore();}
function brandTex(text,bg,fg,w,h){const b=BRANDS[text];if(!b)return null;const draw=(g)=>brandPaint(g,w,h,text,b,bg,fg);const t=ctex(w,h,draw,false);t.signBg=b.bg||bg;BRTX.push({t,draw,w,h,fam:brandFam(b.f)});return t;}
/* a blade sign: the board that hangs off a bracket square to the street. A cut-out shape (circle, oval, shield, arch, rect),
   transparent outside it, the logo big in the middle and a short name under it */
function brandBladeTex(text){const b=BRANDS[text];if(!b||!b.blade)return null;const W=512,H=512;
 const draw=(g)=>{const c={bg:b.bg,fg:b.fg,ac:b.ac||b.fg},S=b.blade.s,neon=b.b==='neon';
  const path=(m)=>{g.beginPath();const x0=m,x1=W-m,y0=m,y1=H-m;if(S==='circle')g.arc(W/2,H/2,W/2-m,0,7);else if(S==='oval')g.ellipse(W/2,H/2,W*.4-m,H/2-m,0,0,7);
   else if(S==='shield'){g.moveTo(x0,y0);g.lineTo(x1,y0);g.lineTo(x1,H*.55);g.quadraticCurveTo(x1,H*.85,W/2,y1);g.quadraticCurveTo(x0,H*.85,x0,H*.55);g.closePath();}
   else if(S==='arch'){g.moveTo(x0,y1);g.lineTo(x0,H*.4);g.arc(W/2,H*.4,W/2-m,Math.PI,0);g.lineTo(x1,y1);g.closePath();}
   else{const r=40;g.moveTo(x0+r,y0);g.arcTo(x1,y0,x1,y1,r);g.arcTo(x1,y1,x0,y1,r);g.arcTo(x0,y1,x0,y0,r);g.arcTo(x0,y0,x1,y0,r);g.closePath();}};
  g.clearRect(0,0,W,H);path(4);g.fillStyle=neon?'#151515':c.ac;g.fill();path(22);g.fillStyle=c.bg;g.fill();path(36);g.strokeStyle=c.ac;g.globalAlpha=.7;g.lineWidth=5;g.stroke();g.globalAlpha=1;
  g.save();if(neon){g.shadowColor=c.ac;g.shadowBlur=18;}const ly=S==='shield'?H*.36:S==='arch'?H*.42:H*.38;LOGOS[b.logo](g,W/2,ly,W*.25,c);g.restore();
  const t=brandText(b,b.blade.n),fam=brandFam(b.f),wt=(b.f.match(/^(\d+)\s/)||[])[1]||'400';let fs=H*.18;const mw=W*(S==='circle'||S==='oval'||S==='shield'?.56:.74);
  g.font=`${wt} ${fs}px "${fam}", Impact, Arial`;const tw=g.measureText(t).width;if(tw>mw){fs*=mw/tw;g.font=`${wt} ${fs}px "${fam}", Impact, Arial`;}
  g.textAlign='center';g.textBaseline='middle';const ty=S==='shield'?H*.66:S==='arch'?H*.74:H*.71;
  if(neon){g.shadowColor=c.fg;g.shadowBlur=16;}else{g.fillStyle='rgba(0,0,0,.3)';g.fillText(t,W/2+3,ty+3);}g.fillStyle=c.fg;g.fillText(t,W/2,ty);g.shadowBlur=0;};
 const t=ctex(W,H,draw,false);BRTX.push({t,draw,w:W,h:H,fam:brandFam(b.f)});return t;}
/* hang one: (x,y,z) is the top of the bracket where it meets the wall, rot turns the outward direction from +z; the board is
   0.95 m, two-sided (two planes back to back, so neither side reads mirrored), on an iron arm with a scroll brace */
function bladeSign(par,text,x,y,z,rot,o={}){const t=brandBladeTex(text);if(!t)return null;const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=rot;par.add(g);
 const iron=M(0x22252a,{metalness:.6,roughness:.45}),L=o.reach||1.5,S=o.size||.95;
 box(.06,.5,.2,iron,0,-.12,.03,g);box(.05,.05,L,iron,0,0,L/2,g);sph(.05,iron,0,0,L+.02,g,8,6);
 const br=box(.035,.035,Math.hypot(.45,.42),iron,0,-.225,.21,g);br.rotation.x=-Math.atan2(.45,.42);/* a corner brace, clear of the board */
 const zc=L-S/2-.08;for(const dz of [-S*.36,S*.36])box(.02,.14,.02,iron,0,-.08,zc+dz,g);
 const sm=new THREE.MeshStandardMaterial({map:t,roughness:.6,alphaTest:.5,emissive:col(0xffffff),emissiveMap:t,emissiveIntensity:0});windowMats.push(sm);
 const pg=new THREE.PlaneGeometry(S,S);for(const sd of [-1,1]){const m=mesh(pg,sm,sd*.012,-.16-S/2,zc,g,false);m.rotation.y=sd*Math.PI/2;}
 return g;}
/* the faces load from Google Fonts after the town is built: when each arrives, the signs that use it are painted again */
function brandFontsLoad(){if(!document.fonts||!document.fonts.load)return;const fams=[...new Set(Object.values(BRANDS).map(b=>brandFam(b.f)))];
 for(const fam of fams){document.fonts.load(`40px "${fam}"`).then(()=>{for(const r of BRTX){if(r.fam!==fam)continue;const cv=r.t.image,g=cv.getContext('2d'),K=cv.width/r.w;g.setTransform(K,0,0,K,0,0);g.clearRect(0,0,r.w,r.h);r.draw(g);r.t.needsUpdate=true;}}).catch(()=>{});}}
setTimeout(brandFontsLoad,0);

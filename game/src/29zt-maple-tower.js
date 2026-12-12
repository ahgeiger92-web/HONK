/* ---------- Maple Tower, modern (12-12) ----------
   The tower (02: x 44…62, z −112…−90, 25.4 m, front west) gets a contemporary facade over its dark core: floor-to-ceiling
   glass bays that reflect the sky, projecting dark slabs with glass railings, light grey panel strips, warm wood slats
   between the bays, white corner fins, and a glass lobby with a fascia for the sign. Lit apartments glow at night
   (some of the glass is in windowMats). Balconies are PLATs; the corner fins collide. */
{const X0=44,X1=62,Z0=-112,Z1=-90,LOB=4.3,F0=5.8,FH=3.2,NF=6,TOP=F0+NF*FH,g=new THREE.Group();scene.add(g);
 const dark=M(0x5f666e,{roughness:.5,metalness:.15}),slab=M(0xa9b0b7,{roughness:.6,emi:0x3a3f45,emissiveIntensity:.6}),fin=M(0xf1f1ef,{roughness:.5}),wood=M(0xc8783a,{roughness:.6}),woodB=M(0x7a4a26,{roughness:.8}),rail=M(0x2a2e33,{metalness:.6,roughness:.35});
 const pt=ctex(128,128,(c,w,h)=>{c.fillStyle='#dde0e3';c.fillRect(0,0,w,h);c.fillStyle='#c3c8cd';c.fillRect(0,0,w,3);c.fillRect(0,0,3,h);c.fillStyle='rgba(255,255,255,.18)';c.fillRect(3,3,w-3,8);});
 const panel=new THREE.MeshStandardMaterial({map:pt,roughness:.55,metalness:.1});
 const glass=new THREE.MeshStandardMaterial({color:0xb4d0e2,metalness:.6,roughness:.04,envMapIntensity:1.8,emissive:col(0x4f7896),emissiveIntensity:.6});
 const glassC=new THREE.MeshStandardMaterial({color:0xd8dcd6,metalness:.35,roughness:.2,envMapIntensity:1.2,emissive:col(0x6a747c),emissiveIntensity:.5});/* curtains drawn */
 const glassL=new THREE.MeshStandardMaterial({color:0xa8c4d6,metalness:.55,roughness:.06,envMapIntensity:1.6,emissive:col(0xffd9a0),emissiveIntensity:0});windowMats.push(glassL);
 const railG=new THREE.MeshStandardMaterial({color:0xcfe4ea,metalness:.3,roughness:.08,transparent:true,opacity:.32,depthWrite:false,side:THREE.DoubleSide});
 const H=(a,b)=>{const s=Math.sin(a*91.7+b*37.3)*43758.55;return s-Math.floor(s);};
 const FACES=[{cx:X0,cz:(Z0+Z1)/2,ry:-Math.PI/2,L:Z1-Z0,front:true},{cx:X1,cz:(Z0+Z1)/2,ry:Math.PI/2,L:Z1-Z0},{cx:(X0+X1)/2,cz:Z0,ry:Math.PI,L:X1-X0},{cx:(X0+X1)/2,cz:Z1,ry:0,L:X1-X0}];
 FACES.forEach((F,fi)=>{const fg=new THREE.Group();fg.position.set(F.cx,0,F.cz);fg.rotation.y=F.ry;g.add(fg);const cs=Math.cos(F.ry),sn=Math.sin(F.ry);
  const W=(lx,lz)=>[F.cx+lx*cs+lz*sn,F.cz-lx*sn+lz*cs];
  const rect=(lx0,lx1,lz0,lz1)=>{const a=W(lx0,lz0),b=W(lx1,lz1);return [Math.min(a[0],b[0]),Math.max(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[1],b[1])];};
  const L=F.L,A=L-1.2,G=3.6,S=1,n=L>20?4:3,P=(A-n*G-(n-1)*S)/2;
  /* white corner fins, full height */
  for(const s of [-1,1]){box(.6,TOP+.9,.9,fin,s*(L/2-.3),(TOP+.9)/2,.45,fg);const r=rect(s*(L/2-.3)-.3,s*(L/2-.3)+.3,0,.9);addCol(r[0],r[1],r[2],r[3],TOP+.9);}
  /* the lobby: a glass storefront, a kick plate, mullions; a gap for the door on the front */
  const door=F.front?[-1.9,1.9]:null;
  for(let x=-A/2;x<A/2-.01;x+=1.5){const x1=Math.min(A/2,x+1.5);if(door&&x1>door[0]&&x<door[1])continue;const w=x1-x;mesh(new THREE.PlaneGeometry(w,LOB-.35),glassL,(x+x1)/2,.35+(LOB-.35)/2,.04,fg,false);box(.08,LOB,.14,rail,x,LOB/2,.07,fg);}
  box(A,.35,.14,dark,0,.175,.07,fg);box(A,.14,.2,dark,0,LOB,.1,fg);
  /* the fascia band between the lobby and the first floor (the sign sits on it, out front) */
  box(A,F0-LOB-.14,F.front?.04:.24,dark,0,(LOB+F0)/2,F.front?.02:.12,fg);
  /* bays across the face */
  let x=-A/2;const cols=[];
  cols.push(['P',x,x+P]);x+=P;for(let i=0;i<n;i++){cols.push(['G',x,x+G]);x+=G;if(i<n-1){cols.push(['S',x,x+S]);x+=S;}}cols.push(['P',x,x+P]);
  for(const [t,a,b] of cols){const cx=(a+b)/2,w=b-a,hgt=TOP-F0;
   if(t==='P'){const gm=new THREE.BoxGeometry(w,hgt,.22);scaleUV(gm,w/1.5,hgt/1.6);mesh(gm,panel,cx,F0+hgt/2,.11,fg);}
   if(t==='S'){box(w,hgt,.2,woodB,cx,F0+hgt/2,.1,fg,false);for(let k=0;k<5;k++)box(.1,hgt,.14,wood,a+.1+k*(w-.2)/4,F0+hgt/2,.27,fg);for(let k=0;k<=NF;k++)box(w,.3,.5,slab,cx,F0+k*FH,.25,fg);}
   if(t==='G'){for(let k=0;k<=NF;k++)box(w+.1,.3,1.15,slab,cx,F0+k*FH,.575,fg);
    for(let k=0;k<NF;k++){const y=F0+k*FH,h2=H(fi*10+k,cx);const gm=h2<.4?glassL:h2<.62?glassC:glass;
     for(const s of [-1,1])box(.12,FH,1.15,slab,cx+s*(w/2-.06),y+FH/2,.575,fg);
     mesh(new THREE.PlaneGeometry(w-.24,FH-.3),gm,cx,y+FH/2,.06,fg,false);
     for(let m=1;m<3;m++)box(.06,FH-.3,.08,rail,a+m*w/3,y+FH/2,.1,fg,false);
     mesh(new THREE.PlaneGeometry(w-.24,1),railG,cx,y+.15+.5,1.1,fg,false);box(w-.24,.05,.06,rail,cx,y+1.15,1.1,fg,false);
     const r=rect(a+.06,b-.06,.1,1.15);PLAT.push({x0:r[0],x1:r[1],z0:r[2],z1:r[3],y:y+.15});}}}});
 mergeStatic(g);}

/* ---------- map icons (12-11) ----------
   Places on the minimap and the big map are icons, not names: a round white badge with an emoji, ringed orange for places
   you can walk into, dark for the rest. The big map names a place when you hover its icon (the tooltip in 29y). Icons are
   collected once (MAPICONS): every interior's door (in a building with one interior, the icon sits on the building),
   every BIG sign that isn't one of those, and a few outdoor places. mapIconFor() picks the emoji from the name. */
const MAPICON_RULES=[[/HOSPITAL|GENERAL/,'🏥'],[/ANIMAL CONTROL/,'🐾'],[/PET/,'🦴'],[/TAX|NOTARY/,'🧾'],[/THRIFT/,'🏷️'],[/DINER/,'🍳'],[/PAWN/,'💰'],
 [/CYCLE/,'🚲'],[/CLOTHES|THREADS/,'👕'],[/TOWER|APTS|PENTHOUSE/,'🏢'],[/POLICE/,'🚓'],[/FIRE/,'🚒'],[/CITY HALL/,'🏛️'],[/GAS/,'⛽'],[/MOTEL|INN\b/,'🛏️'],
 [/SCHOOL|ELEMENTARY/,'🏫'],[/TRAILER|SHADY ACRES/,'🚐'],[/CASINO|LUCKY DUCK/,'🎰'],[/MOD SHOP|CHOP/,'🔧'],[/BURGER/,'🍔'],[/SELF STORAGE/,'🔐'],[/COLD STORAGE/,'🧊'],
 [/WAREHOUSE/,'📦'],[/JUNK/,'♻️'],[/REALTY/,'🏡'],[/BANK|SAVINGS/,'🏦'],[/GARDEN/,'🌱'],[/COMMUNITY/,'🎲'],[/STRIP MALL|\bMALL\b/,'🛍️'],[/DAIRY|MILK/,'🐄'],
 [/OFFICE/,'💼'],[/FINCH/,'🕊️'],[/LANDING|BOAT/,'⚓'],[/SKATE/,'🛹'],[/CEMETERY/,'🪦'],[/ROYALE|THEAT/,'🎬'],[/FEATHER CLUB/,'🪩'],[/BAKERY/,'🥐'],[/DONUT/,'🍩'],
 [/PHARMACY/,'💊'],[/SUDS|LAUNDR/,'🧺'],[/PLUME|INK/,'✒️'],[/HONK HOLE|TAVERN|BAR\b/,'🍺'],[/HOUSE|RESIDENCE/,'🏠']];
function mapIconFor(n){n=(n||'').toUpperCase();for(const [r,e] of MAPICON_RULES)if(r.test(n))return e;return '🏪';}
const MAPICONS=[];
function mapIconsBuild(){if(MAPICONS.length)return;
 const rectOf=(x,z,m)=>BLDR.find(q=>x>q[0]-m&&x<q[1]+m&&z>q[2]-m&&z<q[3]+m);const tc=s=>s.toLowerCase().replace(/(^|[\s\-&·])\w/g,c=>c.toUpperCase());
 const ins=INTL.filter(I=>I.kind!=='home'&&I.door&&I.door.x>-500),used=new Set(),per=new Map();
 for(const I of ins){const r=rectOf(I.door.x,I.door.z,2.5);I._mr=r;if(r)per.set(r,(per.get(r)||0)+1);}
 for(const I of ins){const r=I._mr;let x=I.door.x,z=I.door.z;
  if(r){used.add(r);if(per.get(r)===1){x=(r[0]+r[1])/2;z=(r[2]+r[3])/2;}else{/* several shops in one building: each icon just inside its own door */const cx=(r[0]+r[1])/2,cz=(r[2]+r[3])/2,dx=cx-x,dz=cz-z,l=Math.hypot(dx,dz)||1,s=Math.min(4,l);x+=dx/l*s;z+=dz/l*s;}}
  MAPICONS.push({x,z,ic:mapIconFor(I.name+' '+(r?r[6]||'':'')),name:I.name,enter:true});}
 const seen=new Set();for(const b of BIG){if(!b.name||seen.has(b.name))continue;seen.add(b.name);const r=rectOf(b.x,b.z,.5);if(r&&used.has(r))continue;
  MAPICONS.push({x:r?(r[0]+r[1])/2:b.x,z:r?(r[2]+r[3])/2:b.z,ic:mapIconFor(b.name),name:tc(b.name)});}
 const gx=(GOLF.x0+GOLF.x1)/2,gz=(GOLF.z0+GOLF.z1)/2,T=TRAIL[Math.floor(TRAIL.length*.55)];
 for(const [x,z,ic,name] of [[LAKE.x,LAKE.z,'🌊','Lake Westhaven'],[T[0],T[1],'🥾','Westhaven Nature Trail'],[CMN.x,CMN.z,'☮️','Sunfield Commune'],[gx,gz,'⛳','Putt-Putt Paradise'],
  [-163,41,'🏓','Pickleball courts'],[76,42,'🏀','Basketball court'],[134,43.5,'🔧','Chop shop'],[107,90,'🚗','Used cars'],[134,88,'🚘','Motors'],[134,109.5,'🅿️','Parking garage'],
  [19,44,'🛒','Westhaven Market'],[-164,27,'⛪','St. Brendan’s'],[163,89,'🔨','Kowalski Hardware']])MAPICONS.push({x,z,ic,name});}
/* draw icons (MAPICONS, or a given list) at radius r px; hov(e) is called for each one drawn (the big map's tooltips) */
function mapIconsDraw(P2,r,list,hov){if(!list)mapIconsBuild();const L=list||MAPICONS,cw=mg.canvas.width,ch=mg.canvas.height;
 mg.save();mg.textAlign='center';mg.textBaseline='middle';mg.font=`${Math.round(r*1.2)}px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif`;
 for(const e of L){const [px,pz]=P2(e.x,e.z);if(px<-r||pz<-r||px>cw+r||pz>ch+r)continue;
  mg.fillStyle='rgba(255,252,244,.97)';mg.strokeStyle=e.enter?'#d9762a':e.home?'#e7a64a':'#2a2f35';mg.lineWidth=Math.max(2,r*.2);
  mg.shadowColor='rgba(0,0,0,.45)';mg.shadowBlur=4;mg.beginPath();mg.arc(px,pz,r,0,7);mg.fill();mg.shadowBlur=0;mg.stroke();mg.fillStyle='#222';mg.fillText(e.ic,px,pz+r*.07);if(hov)hov(e);}
 mg.restore();}

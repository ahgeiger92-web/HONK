// --- the rest of greater Westhaven ---
const TOWNIES=[
 ['jojo','Jo','jogger',{skin:0x8a5a3c,shirt:0xff6b6b,short:true,pants:0x222222,shorts:true,hair:0x1a1410,pony:true,shoes:0xf6f6f6},[[-145,-115.5,0],[145,-115.5,0],[145,115.5,0],[-145,115.5,0]],{speed:3.2,run:4.6,vkey:'grunt_f',vidx:2,vrate:1.1,voice:225}],
 ['margo','Margo','shopper',{skin:0xf2d0b5,shirt:0x9b59b6,pants:0x2b2b2b,hair:0xb5651d,hairStyle:'curly'},[[44,-30.3,4],[60,-30.3,6],[78,-30.3,5],[86,-30.3,0]],{vkey:'grunt_f',vidx:3,voice:230}],
 ['otis','Otis','shopper',{skin:0x6b4226,shirt:0x2e86c1,pants:0x5a4a3a,hair:0x111111,hairStyle:'bald',beard:true},[[84,-30.3,8],[48,-30.3,6]],{speed:1.1,vkey:'grunt_m',vidx:2,vrate:.85}],
 ['reyes','Officer Reyes','police',{skin:0xc68b59,shirt:0x1d2b4a,pants:0x1d2b4a,cap:0x1d2b4a,shoes:0x111111,badge:true},[[98,-28.8,8],[118,-28.8,8]],{speed:1.1,run:3.4,tol:6,vkey:'sheriff',vidx:0,voice:120}],
 ['sal','Sal','firefighter',{skin:0xe9b892,shirt:0xc9a33a,pants:0xc9a33a,cap:0xc0201e,shoes:0x111111},[[126,-29,6],[142,-29,6]],{speed:1,vkey:'grunt_m',vidx:5,vrate:.9}],
 ['dottie','Dottie','attendant',{skin:0xe8b996,shirt:0xc0201e,pants:0x2b2b2b,cap:0xc0201e,hair:0xe3c77a,pony:true},[[103,-92,6],[117,-92,6],[130,-96,0]],{vkey:'grunt_f',vidx:0,voice:235}],
 ['joe','Farmer Joe','farmer',{skin:0xe2a77e,shirtMap:plaidTex('#3f6fa8','#d9822b','#1d2b44'),pants:0x3e5f9a,suspenders:0x2a2a2a,cap:0xd9c27a,mustache:0x8a6a4a,shoes:0x5a3a22},[[-98,46,6],[-98,70,4],[-72,76,4],[-90,44,6]],{speed:1,vkey:'grunt_m',vidx:4,vrate:.8}],
 ['ms_k','Ms. Kowalski','teacher',{skin:0xf2d0b5,shirt:0x2f6b49,pants:0x4a4a4a,hair:0x6b3f1f,bun:true,glasses:0x222222},[[-110,-63,6],[-92,-63,6],[-84,-76,4]],{speed:1.1,vkey:'grunt_f',vidx:4,voice:225}],
 ['tim','Timmy','kid',{skin:0xf0c9a8,shirt:0x27ae60,pants:0x2c5fa8,hair:0xc9a040,scale:.6},[[-82,-80,3],[-76,-72,2],[-86,-70,3],[-72,-66,2]],{speed:1.4,run:3.2,tol:12,h2:1.2,vkey:'grunt_kid',vidx:0,vrate:1.3,voice:340}],
 ['randy','Randy','trailer',{skin:0xe6b08e,shirt:0xf2f2f2,tank:true,pants:0x3e5f9a,hair:0x6b4a2f,hairStyle:'mullet',cap:0x2b2b2b,mustache:0x6b4a2f},[[10,100.5,8],[70,100.5,8]],{speed:.9,vkey:'grunt_m',vidx:6,vrate:.85}],
 ['brenda','Brenda','acofficer',{skin:0xb57d55,shirt:0xc8b48a,short:true,pants:0x4b5236,cap:0xa08a5c,badge:true,hair:0x1a1410,pony:true},[[-44,107,8],[-22,107,8]],{speed:1.1,tol:99,vkey:'grunt_f',vidx:1,voice:215}],
 ['gus','Gus','cook',{skin:0xe0b18f,shirt:0xf6f6f6,pants:0x2b2b2b,apron:0xf6f6f6,hair:0x2a1d14,hairStyle:'bald',mustache:0x2a1d14},[[86,-14,6],[86,-3,6]],{speed:1,vkey:'grunt_m',vidx:3,vrate:.9}],
 ['dre','Dre','baller',{skin:0x6b4226,shirt:0xe67e22,pants:0x2b2b2b,shorts:true,short:true,hair:0x111111,shoes:0xf6f6f6},[[72,40,3],[80,44,3],[74,46,3],[78,38,2]],{speed:1.6,run:4.2,tol:7,vkey:'grunt_m',vidx:0,vrate:1.15}],
 ['nan','Nan','dogwalker',{skin:0xf2d0b5,shirt:0xf0a0b8,pants:0xcbb998,hair:0xd8d8d8,hairStyle:'curly'},[[-140,-31,0],[-62,-31,6]],{speed:.9,vkey:'grunt_f',vidx:2,vrate:.85,voice:240}],
 ['lou','Lou','neighbor',{skin:0x8a5a3c,shirt:0x34495e,pants:0x7f8c8d,hair:0x1a1410,cap:0x34495e},[[-146,-21.5,0],[-66,-21.5,5]],{speed:1.2,vkey:'grunt_m',vidx:1,vrate:.95}]];
for(const [id,name,role,look,route,o] of TOWNIES){addNPC(id,name,role,look,route,Object.assign({tol:5},o));const n=NPCS[NPCS.length-1];if(!n.lines)n.lines={};}

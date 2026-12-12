/* ---------- the sitcom lots (12-12): ground held for 29u9-sitcom before the scenery pass in 02, so no tree grows through
   a diner. The buildings themselves go up in 29u9 (after 02, before the sidewalks in 29v). Their signs are in BRANDS. ---------- */
const SITLOT={west:[-172,-156,30,88],dunmore:[178,208,47,70],cloud:[217,258,47,70],shrewd:[156,186,190,262],greendell:[-50,-8,-296,-250],banana:[-92,-84,-245,-238],sampson:[32.5,51.5,223.5,240]};
for(const r of Object.values(SITLOT))occupy(r[0],r[1],r[2],r[3]);
LOGOS.cloud=(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();for(const [dx,dy,s] of [[-.45,.15,.4],[0,-.15,.5],[.45,.15,.38]]){g.moveTo(x+dx*r+s*r,y+dy*r);g.arc(x+dx*r,y+dy*r,s*r,0,7);}g.fill();g.fillRect(x-r*.85,y+r*.15,r*1.7,r*.4);};
LOGOS.banana=(g,x,y,r,c)=>{g.fillStyle=c.ac;g.beginPath();g.moveTo(x-r*.85,y-r*.35);g.quadraticCurveTo(x-r*.2,y+r*.95,x+r*.85,y-r*.2);g.quadraticCurveTo(x-r*.1,y+r*.45,x-r*.85,y-r*.35);g.fill();g.fillStyle='#5a3a1a';g.fillRect(x-r*.95,y-r*.45,r*.18,r*.18);};
Object.assign(BRANDS,{
 'WILLETT’S HARDWARE':{f:'Rye',b:'plank',logo:'hammer',bg:'#1f3a2a',fg:'#f2e6c8',ac:'#c9a24c'},
 'DUKE’S':{f:'Playfair Display',b:'plank',logo:'cup',bg:'#f4ead2',fg:'#1a1a1a',ac:'#7a2a1a'},
 'BERT’S BURGERS':{f:'Alfa Slab One',b:'flat',logo:'burger',bg:'#fae800',fg:'#c82f21',ac:'#c82f21'},
 'SO IT GOES FUNERAL HOME':{f:'Cormorant Garamond',b:'flat',logo:'dove',bg:'#1a1a1a',fg:'#e8e2d0',ac:'#e8e2d0'},
 'MONTY’S':{f:'Oswald',b:'flat',logo:'cup',bg:'#1a1010',fg:'#ffffff',ac:'#ff3a3a'},
 'DUNMORE PAPER COMPANY':{f:'Playfair Display',b:'flat',logo:null,bg:'#f4f4f0',fg:'#1a1a1a'},
 'CLOUD 8½':{f:'Comfortaa',b:'round',logo:'cloud',bg:'#3a7ad0',fg:'#ffffff',ac:'#ffffff'},
 'SHREWD FARMS':{f:'Rye',b:'plank',logo:'barn',bg:'#3a2a22',fg:'#f2e6c8',ac:'#a3203a'},
 'GREENDELL COMMUNITY COLLEGE':{f:'Playfair Display',b:'flat',logo:'column',bg:'#1f4a2a',fg:'#f4ead2',ac:'#e0b860'},
 'BLUFF’S ORIGINAL FROZEN BANANA':{f:'Lobster',b:'stripe',logo:'banana',bg:'#f2d23a',fg:'#2a5aa8',ac:'#7a4a22'}});

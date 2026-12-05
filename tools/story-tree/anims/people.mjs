/* The game's people clips and walk styles (game/src/05c-people-motion.js) as Story Tree animations (rig:'person').
   node tools/story-tree/anims/people.mjs > tools/story-tree/anims/people.json */
import fs from 'node:fs';import crypto from 'node:crypto';
const src=fs.readFileSync('game/src/05c-people-motion.js','utf8');const a=src.indexOf('const HWALK0'),b=src.indexOf('const HD=');
const {HWALK0,HWALKS,HCLIPS,HSAY}=new Function(src.slice(a,b)+';return {HWALK0,HWALKS,HCLIPS,HSAY};')();
const id=n=>'gp'+crypto.createHash('md5').update('person:'+n).digest('hex').slice(0,7);
const W0={k:0,raise:0,fan:1,bend:0,sweep:0,twist:0},pose=(b,l)=>({b,w:{L:{...W0},R:{...W0}},lift:l||0,fwd:0});
const NAME={startle:'Startled',recoil:'Recoil',fist:'Shake a fist',facepalm:'Facepalm',shrug:'Shrug',outrage:'Outraged',point:'Point and yell',cower:'Cower',laugh:'Laugh',cheer:'Cheer',sigh:'Give up',ouch:'Ouch (pecked)',fistpump:'Got it!',wave:'Wave',stomp:'Stomp',lookaround:'Look around'};
const when=k=>Object.entries(HSAY).filter(([,v])=>(Array.isArray(v)?v[0]:v)===k).map(([s])=>s);
const out=[];
for(const k in HCLIPS){const c=HCLIPS[k],w=when(k);out.push({id:id('clip:'+k),anim:true,rig:'person',clip:k,name:NAME[k]||k,len:c[c.length-1][0],loop:false,
 note:w.length?`The game plays this when someone says a “${w.join('”, “')}” line.`:'',keys:c.map(([t,b,l])=>({t,ease:'smooth',p:pose(JSON.parse(JSON.stringify(b)),l)}))});}
for(const k in HWALKS){const mood=['scared','angry','annoyed','sad','happy','sneaky'].includes(k);out.push({id:id('walk:'+k),anim:true,rig:'person',name:(mood?'Walk, '+k:k[0].toUpperCase()+k.slice(1)+' walk'),len:2.2,loop:true,
 walk:{...HWALK0,...HWALKS[k],mood:k},note:mood?`The game switches anyone to this while they’re ${k}.`:`Some townsfolk walk like this all the time.`,keys:[{t:0,ease:'smooth',p:pose({})}]});}
console.log(JSON.stringify(out));

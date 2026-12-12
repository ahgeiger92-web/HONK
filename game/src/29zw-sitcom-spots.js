/* ---------- the sitcom row, part two (12-12): things to do at the places 29u9 built, their map icons, and the small
   running gags (the burger of the day board, the Dunfees' loose step, the Cloud 8½ PA). ---------- */
LMSPOT.push(
 {x:TVE.banana.x,z:TVE.banana.z,r:2.2,p:'Peck the walls of the banana stand',act:()=>{const S=SAVE.tve||(SAVE.tve={});
  if(S.banDay===G.day){toast('<em>The banana stand.</em>You pecked the walls again. Nothing. Whatever was in there, you already took it today.');return;}
  S.banDay=G.day;persist();sPeck(goose.pos);addCash(Math.round(rand(15,45)),'There was money in the walls of the banana stand. Somebody should have mentioned that.');}},
 {x:TVE.banana.x+2.2,z:TVE.banana.z,r:1.6,p:'Read the sign in the window',act:()=>showDlg('Bluff’s Original Frozen Banana','CLOSED. BACK IN A MINUTE. (The sign has been up since 2003.)',[['Okay',()=>{}]])},
 {x:-157.2+1.4,z:63,r:1.8,p:'Knock at the funeral home',act:()=>toast('<em>So It Goes Funeral Home.</em>A man in a black suit opened the door, looked at you, checked a clipboard, said “Not yet,” and closed the door.')},
 {x:-39,z:-264.6,r:2.2,p:'Sit at Study Room G',act:()=>toast('<em>Study Room G.</em>Seven chairs around one table, outdoors, because the room was condemned. You sat down. A group project formed around you. You are now the leader. Nobody knows why.')},
 {x:TVE.dunfee.sx,z:TVE.dunfee.sz+(TVE.dunfee.h.face||1)*.9,r:1.4,p:'Fix the loose step',act:()=>toast('<em>The Dunfees’ front step.</em>You don’t have thumbs. The step stays loose. Someone in that house has been meaning to fix it for eleven years. It’s a tradition now.')});
MAPICON_RULES.unshift([/DUKE/,'☕'],[/BERT’S/,'🍔'],[/FUNERAL/,'⚱️'],[/MONTY/,'🍽️'],[/DUNMORE/,'📄'],[/CLOUD 8/,'🛒'],[/SHREWD/,'🌱'],[/GREENDELL/,'🎓']);
LMICONS.push({x:TVE.sampson.x,z:TVE.sampson.z,ic:'🍩',name:'The Sampsons’'});
LMICONS.push({x:TVE.banana.x,z:TVE.banana.z,ic:'🍌',name:'Bluff’s Original Frozen Banana'});
{const PA=['Attention shoppers: there is a goose in aisle 4. Please do not engage the goose.','Attention shoppers: aisle 7 remains closed. Do not ask why.','Attention shoppers: we are out of carts. Someone took all the carts. We are not accusing anyone.','Would the owner of a goose please come to the front desk. Never mind. It is the goose.','Attention shoppers: our price-match guarantee is in effect. Please do not test it.'];
 let paT=25,stepOn=false;
 DET.tick.push(dt=>{if(!G.started)return;tveBodPaint();
  if(INSIDE===TVE_IN.cloud){paT-=dt;if(paT<=0){paT=rand(35,70);toast('<em>Cloud 8½ PA.</em>'+pick(PA));}}else paT=Math.min(paT,25);
  const D=TVE.dunfee;if(!D||INSIDE||G.prison)return;const on=Math.abs(goose.pos.x-D.sx)<.7&&Math.abs(goose.pos.z-D.sz)<.35&&goose.pos.y<.6;
  if(on&&!stepOn){sTone(goose.pos,170,90,.14,'triangle',.4);sNoise(goose.pos,{len:.18,type:'lowpass',f:500,vol:.35});
   if(D.day!==G.day){D.day=G.day;toast('<em>Clunk.</em>The front step at the Dunfees’ is loose. It has been loose since they moved in. Everyone in the house steps over it without thinking.');}}
  stepOn=on;});}

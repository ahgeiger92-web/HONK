/* ---------- store shop panel ----------
   Any dialog with two or more priced options (a shop counter, a food cart, the garage, the prison weasel) is drawn as a
   shop: a row of cards with a picture, the name, what it does and the price, greyed out when you can't afford it, with
   your money in the corner. Everything else in the dialog stays as buttons underneath. It's the same dialog (the same
   options, number keys and Esc), only drawn differently.
   Buying an ordinary item keeps the shop open (the cards refresh) so you can buy another; anything that starts an
   activity or takes you somewhere (SHUGO) closes it the old way. If the goose ends up elsewhere anyway, it closes. */
const SHUPRICE=[/\s*\(\s*\$\s?([\d,]+(?:\.\d+)?)([^)]*)\)/,/\s*\(\s*([\d,]+)\s*(cash|bread)([^)]*)\)/i,/\s*[—–:]\s*\$\s?([\d,]+)\s*(?:(bread))?(.*)$/i,/\s*[—–:]\s*([\d,]+)\s*(bread|cash)(.*)$/i];
const SHUSKIP=/^(pay |collect |sell |call westhaven)/i;
const SHUGO=/play|dart|flight|shuttle|spin|deal|blackjack|\bbet\b|session|treat yourself|climb|sign up|book|ride|tattoo|trim|blow-out|wash & dry|build it|buy it|respray|engine|fix everything|room|night/i;
const SHUEMO=[['dozen loaves|loaves|bread',  '🍞'],['croissant','🥐'],['baguette','🥖'],['cake','🎂'],['donut','🍩'],['coffee|drip|latte|espresso','☕'],
 ['bandage','🩹'],['painkiller|antacid|aspirin|pill','💊'],['tonic|potion','🧪'],['wash|dryer|laundry','🧺'],['tattoo','🖋️'],['feather trim|blow-out|dye|pink|teal|gold leaf','🪶'],
 ['root beer|beer|pint','🍺'],['peanut','🥜'],['dart','🎯'],['hot dog','🌭'],['burrito','🌯'],['taco','🌮'],['salsa|chips','🌶️'],['soda|juice','🧃'],['lemonade','🍋'],
 ['ice cream sandwich|sundae','🍨'],['soft serve|cone|scoop|ice cream','🍦'],['pizza','🍕'],['burger','🍔'],['fries','🍟'],['phone','📱'],['milk','🥛'],['nightcrawler|worm|bait','🪱'],
 ['duck feed|seed|feed','🌾'],['flight|plane','✈️'],['shuttle|bus','🚐'],['ticket','🎟️'],['spa|treat yourself','🧖'],['session|therapy','🛋️'],['cup','🥤'],['respray|paint','🎨'],
 ['engine','⚙️'],['fix|repair|wrench','🔧'],['blackjack|deal|card','🃏'],['slot|spin','🎰'],['mask','🥷'],['snorkel','🤿'],['visor|cap','🧢'],['helmet','⛑️'],['glove','🧤'],
 ['fanny|bag|purse','👝'],['boots','🥾'],['tux','🤵'],['skates','🛼'],['propeller','🚁'],['crown','👑'],['jetpack','🚀'],['pocket square','🎀'],['hat','🎩'],['fish','🐟'],
 ['flower|bouquet|rose','💐'],['spoon','🥄'],['cutter','✂️'],['snack','🍫'],['sandwich','🥪'],['soup','🍲'],['salad','🥗'],['bagel','🥯'],['dumpling','🥟'],['nail','💅'],
 ['key','🔑'],['gold','🪙'],['shoe|sneaker','👟'],['yoga','🧘'],['gas|fuel','⛽'],['car|truck','🚗'],['room|night|bed|book it','🛏️'],['ned','🤝'],['wine','🍷'],['cheese','🧀'],
 ['apple|fruit','🍎'],['egg','🥚'],['pie','🥧'],['cookie','🍪'],['candy|lollipop','🍭'],['water','💧'],['tea','🍵'],['newspaper|paper|magazine','📰'],['book','📕'],['ball','⚽'],
 ['umbrella','☂️'],['lottery|scratch','🎟️'],['balloon','🎈'],['map','🗺️'],['camera','📷'],['plant|fern','🪴'],['grill|bbq','🍖'],['sushi','🍣'],['noodle|ramen','🍜'],['steak','🥩']];
function shuEmoji(n){const s=n.toLowerCase();for(const [k,e] of SHUEMO)if(new RegExp(k).test(s))return e;return '🛍️';}
function shuParse(label){const L=String(label);for(const re of SHUPRICE){const m=L.match(re);if(!m)continue;const n=+String(m[1]).replace(/,/g,'');if(!isFinite(n))continue;
  const unit=/bread/i.test(m[2]||'')?'bread':'cash';let name=L.replace(m[0],'').trim(),sub=String(m.slice(2).filter(x=>x&&!/^(cash|bread)$/i.test(x)).join(' ')).replace(/^[\s·,:-]+/,'').trim();
  const p=name.match(/\s*\(([^)]*)\)\s*$/);if(p&&name.length>p[0].length){sub=(p[1]+(sub?' · '+sub:'')).trim();name=name.replace(p[0],'').trim();}
  return {name,sub,n,unit};}return null;}
function shuBread(){return G.prison?(G.prison.bread|0):(SAVE.bread|0);}
function shuCan(it){return it.unit==='bread'?shuBread()>=it.n:(SAVE.cash|0)>=it.n;}
function shuHTML(D){const S=D.shop;return `<div class="shugrid">${S.items.map((it,i)=>{if(!it)return '';const can=shuCan(it);return `<button data-i="${i}" class="shucard${can?'':' poor'}" title="${esc(D.opts[i][0])}">${i<9?`<b>${i+1}</b>`:''}<span class="ic">${shuEmoji(it.name+' '+it.sub)}</span><span class="nm">${esc(it.name)}</span>${it.sub?`<span class="sub">${esc(it.sub)}</span>`:''}<span class="pr">${it.unit==='bread'?it.n+' bread':'$'+it.n.toLocaleString()}</span></button>`;}).join('')}</div>
 <div class="shurow">${D.opts.map((o,i)=>S.items[i]?'':`<button data-i="${i}">${i<9?`<b>${i+1}</b>`:''}${esc(o[0])}</button>`).join('')}<button data-i="x" class="dx"><b>Esc</b>Leave</button></div>`;}
function shuWallet(){const w=$('shuw');if(!w)return;const br=DLG&&DLG.shop&&DLG.shop.items.some(x=>x&&x.unit==='bread');w.textContent=G.prison&&br?`You have ${shuBread()} bread`:`You have ${money(SAVE.cash|0)}${br||SAVE.bread?` · ${shuBread()} bread`:''}`;}
function shuDraw(){if(!DLG||!DLG.shop)return;$('pdopts').innerHTML=shuHTML(DLG);shuWallet();}
{const st=document.createElement('style');st.textContent=`#pdlg.shop{width:min(900px,96vw);bottom:90px}
#pdlg.shop #pdtext{font-size:13px;opacity:.85;margin-bottom:8px}
#shuw{float:right;color:#8fe07a;font:700 13px Inter,Arial;margin-left:10px}
#pdlg:not(.shop) #shuw{display:none}
#pdopts .shugrid{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 6px;scrollbar-width:thin}
#pdopts button.shucard{flex:0 0 118px;flex-direction:column;align-items:center;gap:3px;padding:10px 6px 8px;border-radius:12px;background:rgba(255,255,255,.06);border:2px solid rgba(255,255,255,.08);position:relative;text-align:center;box-sizing:border-box}
#pdopts button.shucard:hover{background:rgba(242,194,48,.14);border-color:#f2c230}
#pdopts button.shucard b{position:absolute;left:6px;top:6px;min-width:14px;font-size:11px;padding:0 4px}
#pdopts .shucard .ic{font-size:40px;line-height:52px;height:52px}
#pdopts .shucard .nm{font:600 12px Inter,Arial;line-height:1.2;min-height:29px;display:flex;align-items:center}
#pdopts .shucard .sub{font:400 10.5px Inter,Arial;line-height:1.2;opacity:.7}
#pdopts .shucard .pr{font:700 13px Inter,Arial;color:#8fe07a;margin-top:auto}
#pdopts .shucard.poor{opacity:.45}#pdopts .shucard.poor .pr{color:#e07a7a}
#pdopts .shucard.bought{animation:shub .5s}@keyframes shub{0%{transform:scale(1)}40%{transform:scale(1.08);border-color:#8fe07a}100%{transform:scale(1)}}
#pdopts .shurow{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}`;document.head.appendChild(st);
 const w=document.createElement('span');w.id='shuw';const nm=$('pdname');if(nm&&nm.parentNode)nm.parentNode.insertBefore(w,nm);}
{const _sd=showDlg;showDlg=function(who,text,opts){const r=_sd.apply(this,arguments);const pd=$('pdlg');
  try{let items=null;if(DLG&&Array.isArray(DLG.opts)&&DLG.opts.length>=2){const it=DLG.opts.map(o=>o&&typeof o[0]==='string'&&!SHUSKIP.test(o[0])?shuParse(o[0]):null);if(it.filter(Boolean).length>=2)items=it;}
   if(items){DLG.shop={items};pd.classList.add('shop');shuDraw();}else pd.classList.remove('shop');}catch(e){pd.classList.remove('shop');console.warn('shop ui',e);}
  return r;};}
{const _dp=dlgPick;dlgPick=function(i){const D=DLG,it=D&&D.shop&&D.shop.items[i-1],o=D&&D.opts[i-1];if(!it||!o||SHUGO.test(o[0]))return _dp.apply(this,arguments);
  const p0={x:goose.pos.x,z:goose.pos.z},in0=INSIDE,pr0=!!G.prison,c0=SAVE.cash,b0=shuBread();
  try{o[1]();}catch(e){console.warn(e);}
  if(DLG!==D)return;// the purchase opened something else
  if(SAVE.cash<c0||shuBread()<b0){shuDraw();const c=$('pdopts').querySelector(`.shucard[data-i="${i-1}"]`);if(c)c.classList.add('bought');}else shuDraw();
  setTimeout(()=>{if(DLG===D&&(INSIDE!==in0||!!G.prison!==pr0||Math.hypot(goose.pos.x-p0.x,goose.pos.z-p0.z)>3))closeDlg();},700);};}

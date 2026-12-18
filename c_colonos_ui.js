// Colonos 2D (COU): la mesa sobre el marco común M2D (arriba: gestos, chat y menú como en los demás juegos). El tablero vive en CO2 (c_colonos2d.js).
// Sin pestañas: rivales con su etiqueta (puntos, cartas, desarrollo, medallas), tus 5 montones, la bandeja (camino, poblado, ciudad, carta) y un botón principal
// que siempre está en el mismo lugar (Tirar → Terminar; Poner cuando eliges un lugar). Comercio en un tapete; con 7, descarte a la vez. Animaciones en COFX.
(function(){
const D=window.COLD;if(!D||typeof GM==='undefined'||!GM.colonos||!window.M2D||!window.CO2){console.warn('Colonos UI: falta c_colonos.js, c_colonos2d.js o c_mesa2d.js');return}
const b0=GM.colonos.body,ico=n=>window.UI&&UI.ico?UI.ico(n):'',RN=['Madera','Ladrillo','Lana','Trigo','Mineral'];
const CBG=['#D6E6C6','#F1CDB6','#EDF4DB','#F6E3AE','#DCE0E7'],CBD=['#4C7A40','#B0552F','#8DB35A','#C9962C','#6E7684'],DOT=['#3F6E35','#B0552F','#F1EDE2','#E0AE3E','#6E7684'];
const DEVN={k:'Caballero',v:'Punto',c:'Caminos',a:'Abundancia',m:'Monopolio'},DEVT={k:'Mueve el ladrón y roba una carta.',v:'Un punto secreto.',c:'Pon 2 caminos gratis.',a:'Toma 2 cartas del banco.',m:'Todos te dan un recurso.'};
const DEVC={k:'#8C3B2E',v:'#C9962C',c:'#2E6E73',a:'#3D7A47',m:'#5E4A8C'};
let matM=0,matS=0,on=false,t0=0,sel=null,gh=null,mat=null,dis=null,pk=null,finX=false,lastSt='',lastTc=-1;
const active=()=>typeof S!='undefined'&&!!S&&!!V&&V.game==='colonos'&&!!V.G&&(V.G.phase==='play'||V.G.phase==='final');
const nm=k=>k===V.me?'Tú':esc(((V.G.players[k])||{}).name||'?'),pc=k=>D.PCOL[k%D.PCOL.length],tot=a=>a?a.reduce((s,x)=>s+x,0):0;
const has=(r,c)=>!!r&&c.every((x,i)=>r[i]>=x);
// ---------- dibujos chicos ----------
// íconos ilustrados (modelos/colonos/iconos, de la hoja del usuario): recursos, piezas, ladrón y carta
const ICO=n=>`modelos/colonos/iconos/${n}.webp`,RIMG=['madera','ladrillo','lana','trigo','mineral'];
function rico(r,s,op){return `<img class="co-ri" src="${ICO(RIMG[r])}" alt="" draggable="false" style="${s?`width:${s}px;height:${s}px;`:''}${op!=null?`opacity:${op}`:''}">`}
const sim=r=>ilu()?`<img class="co-tsim co-tsc" src="modelos/colonos/cartas/chica/${RIMG[r]}.webp" alt="" draggable="false">`:`<img class="co-tsim" src="${ICO(RIMG[r])}" alt="" draggable="false">`;   // símbolo de recurso de los tratos: carta ilustrada en 3D, ícono en 2D
const carta=(r,n,cls)=>`<span class="co-cd ${cls||''}">${sim(r)}${n!=null?`<b>${n}</b>`:''}</span>`;
const PZS={c:'<line x1="-8" y1="6" x2="8" y2="-6" stroke="var(--pd)" stroke-width="7" stroke-linecap="round"/><line x1="-8" y1="6" x2="8" y2="-6" stroke="var(--pc)" stroke-width="4.4" stroke-linecap="round"/>',
 p:'<path d="M-8 7V-2l8-7 8 7V7Z" fill="var(--pc)" stroke="var(--pd)" stroke-width="1.6" stroke-linejoin="round"/>',
 u:'<path d="M-11 8V-2l5.5-5.5 5.5 5.5v-1h2v-7l4.5-3.5 4.5 3.5V8Z" fill="var(--pc)" stroke="var(--pd)" stroke-width="1.6" stroke-linejoin="round"/>',
 d:'<rect x="-6.5" y="-9" width="13" height="18" rx="2.4" fill="#8C3B2E" stroke="#F1E4CC" stroke-width="1.3"/><circle r="3.4" fill="none" stroke="#F1E4CC" stroke-width="1.1" opacity=".75"/>'};
const pzs=(w,k)=>w!=='d'&&w in{c:1,p:1,u:1,b:1}&&window.CO2&&CO2.pzSvg?CO2.pzSvg(w,k>=0?k:me()):`<img class="co-pz" src="${w!=='d'&&w in{c:1,p:1,u:1}?ICO('pz_'+w+'_'+((k>=0?k:me())%6+6)%6):ICO('carta')}" alt="" draggable="false">`;   // poblado, ciudad y camino: las piezas de la mesa con el color de quien las tiene (blender/colonos_iconos_piezas.py)
const medal=t=>`<i class="co-md" title="${t=='lr'?'Ruta más larga':'Ejército más grande'}">${t=='lr'?'<svg viewBox="0 0 24 24"><path d="M5 19L19 5" stroke="#5A3A0E" stroke-width="3" stroke-linecap="round"/></svg>':'<svg viewBox="0 0 24 24"><path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z" fill="none" stroke="#5A3A0E" stroke-width="2.4"/></svg>'}</i>`;
const CART='modelos/colonos/cartas/',devIlu=(c,gr)=>iluD()&&DEVC[c]?` ilu" style="--img:url(${CART}${gr?'':'chica/'}dev_${c}.webp?v=2);`:'" style="';   // ilustradas con el marco de las de recurso (blender/colonos_cartas_dev.py); chica/ en la mano
const devCard=(c,n,cls,on)=>`<button class="co-dv ${cls||''}${devIlu(c)}--dc:${DEVC[c]}" ${on?`onclick="COU.dev('${c}')"`:'tabindex="-1"'} aria-label="${DEVN[c]}"><span>${DEVN[c]}</span>${n>1?`<b>${n}</b>`:''}</button>`;
const die=v=>`<i class="co-die" data-v="${v}">${'<u></u>'.repeat(v)}</i>`;
// ---------- quién y qué ----------
const BD=()=>window.COB?COB():CO2,der=()=>window.CO3&&CO3.usa()!=null?(CO3.usa()&&window.MCAM?MCAM.boton(CO3.top,'CO3.arriba()'):''):'',vista=()=>window.CO3?`<div class="ui-row"><span>Vista</span>${calSeg()}</div>`:'';   // la calidad vive en el menú
const nav=()=>(V.G.ex||[]).includes('nav'),G=()=>V.G,me=()=>V.me,act=()=>V.G.actor,mine=()=>V.G.phase==='play'&&act()===me()&&me()>=0;
function spots(){const g=G(),k=me();if(!mine())return null;const st=g.st;
 if(st=='setup')return g.sv<0?{w:'p',L:D.spots(g,k,'p')}:{w:'c',L:D.spots(g,k,'c')};
 if(st=='roads')return {w:'c',L:D.spots(g,k,'c')};
 if(st=='robber')return {w:'h',L:g.hx.map((x,i)=>i).filter(i=>i!==g.rob&&D.land(g.hx[i].t)||nav()&&i!==g.pir&&g.hx[i].t===D.MAR)};   // Navegantes: también el pirata
 if(st=='main'&&sel=='m')return mvDe==null?{w:'m',L:D.movB(g,k)}:{w:'b',L:D.dstB(g,k,mvDe)};
 if((st=='main'||st=='sbp')&&sel)return {w:sel,L:D.spots(g,k,sel)};return null}
let mvDe=null,oro=null;   // mvDe: barco elegido para mover · oro: lo que eliges del oro
const ghW=sp=>sp?sp.w:null;
function canB(w){const g=G(),k=me();if(!mine()||(g.st!='main'&&g.st!='sbp'))return false;const r=g.res[k];
 if(w=='d')return g.deck>0&&has(r,D.COST.d);return has(r,D.COST[w])&&D.spots(g,k,w).length>0}
// ---------- piezas de la pantalla ----------
function tag(k){const g=G(),P=(V.players||[])[k]||{},n=g.nres[k],hl=g.o.hl,o=myOffer(),turn=act()===k&&g.phase==='play';
 const st=o?(o.si.includes(k)?'si':o.no.includes(k)?'no':''):'',steal=mine()&&g.st=='steal'&&(g.cand||[]).includes(k);
 return `<div class="co-tag${turn?' on':''}${st?' '+st:''}${steal?' pick':''}${P.out?' out':''}" data-seat="${k}" style="--c:${pc(k)}" onclick="COU.seat(${k})">
 <span class="co-pt">${M2D.retrato(k)}<em style="background:${pc(k)}" class="${k%D.PCOL.length==2?'cl':''}">${g.vp[k]}</em></span>
 <span class="co-tx"><b>${nm(k)}</b><span class="co-ns"><i class="co-nc${n>hl?' al':''}">${n}</i><i class="co-nd">${g.ndev[k]}</i>${g.kn[k]?`<i class="co-nk">${g.kn[k]}</i>`:''}${g.lr===k?medal('lr'):''}${g.ga===k?medal('ga'):''}</span></span>
 ${st=='si'?`<span class="co-ok">${CHK}</span>`:''}</div>`}
// cartas ilustradas (Blender) solo en 3D con calidad Completo
const CIMG=['madera','ladrillo','lana','trigo','mineral'],iluD=()=>!/[?&]co=plano/.test(location.search),ilu=()=>iluD()&&!!(window.CO3&&CO3.usa());   // recursos ilustrados solo en 3D; desarrollo en ambos.   // cartas ilustradas en 2D y 3D (?co=plano: las de antes)
function mano(){const g=G(),k=me(),r=g.res[k]||[0,0,0,0,0],dv=g.dev[k]||[],m=mat,d=dis;
 const piles=r.map((n,i)=>{const used=(m?m.give[i]:0)+(d?d[i]:0),left=n-used;
  return `<button class="co-pile${left?'':' z'}${ilu()?' ilu':''}" data-pile="${i}" style="--bg:${CBG[i]};--bd:${CBD[i]};--i:${i}${ilu()?`;--img:url(modelos/colonos/cartas/chica/${CIMG[i]}.webp)`:''}" onclick="COU.pile(${i})" aria-label="${RN[i]}: ${left}">${rico(i)}<b>${left}</b></button>`}).join('');
 const grp={};dv.forEach(x=>{const nw=x.t===g.tc&&x.c!='v';const key=x.c+(nw?'n':'');grp[key]=(grp[key]||0)+1});
 const devs=Object.keys(grp).sort().map(key=>devCard(key[0],grp[key],key[1]?'nuevo':'',true)).join('');
 return `<div class="co-mano"><span class="co-yo" style="--c:${pc(k)}"><span class="co-pt co-meta" style="--c:${pc(k)};--p:${Math.min(1,g.vp[k]/((g.o&&g.o.pts)||10))}" aria-label="Tus puntos: ${g.vp[k]} de ${(g.o&&g.o.pts)||10}">${M2D.retrato(k)}<em style="background:${pc(k)}" class="${k%D.PCOL.length==2?'cl':''}">${g.vp[k]}</em></span>${g.lr===k?medal('lr'):''}${g.ga===k?medal('ga'):''}${g.kn[k]?`<i class="co-nk">${g.kn[k]}</i>`:''}</span><div class="co-piles">${piles}</div>${devs?`<div class="co-devs">${devs}</div>`:''}</div>`}
let ve=null,veT=0;   // ve: botón que no alcanza y se tocó: muestra su costo un momento
function veCosto(w){ve=w;clearTimeout(veT);veT=setTimeout(()=>{ve=null;rr()},1800);rr()}
function tray(){const g=G(),k=me(),r=g.res[k]||[0,0,0,0,0],lf=D.left(g,k);
 return `<div class="co-tray">`+(nav()?['c','b','p','u','d']:['c','p','u','d']).map((w,j)=>{const cost=D.COST[w],h=r.slice();const dots=cost.map((x,i)=>Array(x).fill(i)).flat().map(i=>{const ok=h[i]-->0;return rico(i,0,ok?null:.3)}).join('');
  const ok=canB(w);
  return `<button class="co-tb${sel===w?' on':''}${ok?' si':' no'}${ve===w?' ve':''}" style="--d:${80+j*50}ms" onclick="COU.tray('${w}')" aria-label="${{c:'Camino',b:'Barco',p:'Poblado',u:'Ciudad',d:'Carta'}[w]}" ${ok||sel===w?'':'aria-disabled="true"'}>${pzs(w,k)}<span class="co-cost">${dots}</span></button>`}).join('')+'</div>'}
// tirada automática: si no hay carta que jugar antes de tirar, tira sola tras un momento (una vez por turno)
let autoTc=-1;function autoT(g){if(autoTc===g.tc)return;const k=me(),x=(g.dev[k]||[]).some(d=>d.c!='v'&&d.t!==g.tc);if(x&&!g.played)return;autoTc=g.tc;setTimeout(()=>{const h=G();if(h&&h.tc===g.tc&&h.st=='roll'&&mine())COU.a({t:'roll'})},700)}
function myOffer(){const g=G();return (g.offers||[]).find(o=>o.from===me())}
// el botón principal y lo que va junto (comerciar, deshacer, cancelar)
function acciones(){const g=G(),k=me(),st=g.st,sp=spots();let main='',sec='';
 if(g.phase!=='play'||k<0)return '';
 if(gh)main=`<button class="ui-btn co-main go" onclick="COU.ok()">${CHK}${gh.w=='h'?'Mover':'Poner'}</button>`;
 else if(mine()&&st=='roll'&&(autoT(g),1))main=`<button class="ui-btn co-main go" onclick="COU.a({t:'roll'})">${dieI()}Tirar</button>`;
 else if(mine()&&st=='main')main=`<button class="ui-btn co-main" onclick="COU.fin()">Terminar</button>`;
 else if(mine()&&st=='sbp')main=`<button class="ui-btn co-main" onclick="COU.a({t:'end'})">Listo</button>`;
 else if(mine()&&st=='roads')main=`<button class="ui-btn co-main sec" onclick="COU.a({t:'skip'})">Saltar</button>`;
 else main=`<span class="co-main co-esp" style="--c:${pc(act())}"><i></i>${act()===k?'Tú':nm(act())}</span>`;
 if(sel||gh)sec+=`<button class="ui-rb" onclick="COU.cancel()" aria-label="Cancelar">${ico('x')}</button>`;
 if(mine()&&st=='main'&&nav()&&(sel=='m'||D.movB(g,k).length))sec+=`<button class="ui-rb${sel=='m'?' on':''}" onclick="COU.mover()" aria-label="Mover barco">${MOV}</button>`;
 if(g.undo&&!gh)sec+=`<button class="ui-rb" onclick="COU.a({t:'undo'})" aria-label="Deshacer">${UNDO}</button>`;
 const T=g.turn,canTr=st=='main'&&!g.out[k];
 if(canTr)sec+=`<button class="ui-rb${mat?' on':''}" onclick="COU.mat()" aria-label="Comerciar">${SWAP}</button>`;
 return `<div class="co-acc">${sec}${main}</div>`}
const CHK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
const SWAP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h13l-3-3M18 8l-3 3M19 16H6l3 3M6 16l3-3"/></svg>';
const MOV='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15h12l-2 4H5zM9 15V5l5 8H9M16 8h5M18.5 5.5L21 8l-2.5 2.5"/></svg>';
const UNDO='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6L4 11l5 5M4 11h10a5 5 0 0 1 0 10h-3"/></svg>';
const dieI=()=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="4" width="16" height="16" rx="4"/><circle cx="9" cy="9" r="1.3" fill="currentColor"/><circle cx="15" cy="15" r="1.3" fill="currentColor"/><circle cx="15" cy="9" r="1.3" fill="currentColor"/><circle cx="9" cy="15" r="1.3" fill="currentColor"/></svg>';
// la frase de ayuda solo cuando hay que elegir algo en el tablero
function hint(){const g=G(),st=g.st,k=me();if(g.phase!=='play')return '';
 if(st=='discard'&&g.dis&&g.dis[k]==null)return 'Esperando descartes';
 if(st=='oro'&&(!g.oro||g.oro[k]==null))return 'Eligen su oro';
 if(!mine())return '';
 if(st=='setup')return gh?'':g.sv<0?'Pon tu poblado':'Pon tu camino';
 if(st=='robber')return gh?'':nav()?'Mueve el ladrón o el pirata':'Mueve el ladrón';if(st=='steal')return mine()?'':'Elige a quién robar';if(st=='roads')return gh?'':'Camino gratis';
 if(sel=='m'&&!gh)return mvDe==null?'Elige qué barco mueves':'Elige a dónde va';
 if(sel&&!gh)return {c:'Elige dónde va el camino',b:'Elige dónde va el barco',p:'Elige dónde va el poblado',u:'Elige qué poblado crece'}[sel]||'';return ''}
// últimas jugadas como íconos (arriba, sin registro que abrir)
function tira(){const g=G(),L=(g.log||[]).filter(x=>['tira','pone','compra','juega','roba','trato','banco','ladron'].includes(x.t)).slice(-5);
 const ic=x=>x.t=='tira'?`<b>${x.s}</b>`:x.t=='pone'?pzs(x.w,x.k):x.t=='compra'?pzs('d',x.k):x.t=='juega'?`<i class="co-mj" style="--dc:${DEVC[x.c]}"></i>`:x.t=='roba'||x.t=='ladron'?'<i class="co-mr"></i>':x.t=='trato'||x.t=='banco'?SWAP:'';
 if(!g.dice||!g.dice[0])return '';const t=L.filter(x=>x.t=='tira').pop();
 return `<div class="ui-pill co-strip"${t?` style="--c:${pc(t.k)}"`:''}><span class="co-dice">${die(g.dice[0])}${die(g.dice[1])}</span></div>`}
// ---------- capas: oferta para ti, tapete de comercio, descarte, carta, final ----------
// comercio: siempre "Das" y luego "Recibes", con las mismas palabras en todas las tarjetas
const FLE='<span class="co-ar" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M14 7l5 5-5 5"/></svg></span>',PTS='<span class="co-pts"><i></i><i></i><i></i></span>';
const lado=(l,a)=>`<div class="co-ld"><small>${l}</small>${lista(a)}</div>`;
function ofertas(){const g=G(),k=me(),T=g.turn;if(g.st!='main'||k<0)return '';
 const L=(g.offers||[]).filter(o=>o.from!==k&&((o.from===T&&(o.to<0||o.to===k)&&!o.si.includes(k)&&!o.no.includes(k))||(o.from!==T&&T===k)));
 if(!L.length){const y=(g.offers||[]).find(o=>o.from===T&&o.from!==k&&o.si.includes(k));   // ya dijiste que sí: esperas a que elija
  return y?`<div class="co-mio ui-pill" style="--c:${pc(y.from)}"><span class="co-ofq">${M2D.retrato(y.from)}</span>${lista(y.want)}${FLE}${lista(y.give)}${PTS}<button class="ui-rb" onclick="COU.a({t:'reject',id:${y.id}})" aria-label="Retirar">${ico('x')}</button></div>`:''}
 const o=L[0],can=has(g.res[k],o.want);
 return `<div class="co-of ui-card" style="--c:${pc(o.from)}"><span class="co-ofq">${M2D.retrato(o.from)}</span><div class="co-ofr">${lado('Das',o.want)}${FLE}${lado('Recibes',o.give)}</div>
 <div class="co-ofb"><button class="ui-rb" onclick="COU.a({t:'reject',id:${o.id}})" aria-label="No">${ico('x')}</button><button class="ui-btn" ${can?'':'disabled'} onclick="COU.a({t:'accept',id:${o.id}})">${CHK}Aceptar</button></div></div>`}
// tu oferta abierta: cada jugador con su respuesta; tocar a quien aceptó cierra el trato
function mio(){const o=myOffer(),g=G(),k=me();if(!o||mat)return '';
 const qs=o.to>=0?[o.to]:g.players.map((_,j)=>j).filter(j=>j!==k&&!g.out[j]);
 const q=qs.map((j,n)=>{const s=o.si.includes(j)?'si':o.no.includes(j)?'no':'';
  return `<button class="co-q ${s}" style="--c:${pc(j)};--d:${n*70}ms" ${s=='si'?`onclick="COU.a({t:'close',id:${o.id},k:${j}})"`:'disabled'} aria-label="${nm(j)}"><span class="co-qp">${M2D.retrato(j,'',s=='si'?'feliz':s=='no'?'triste':'')}<i>${s=='si'?CHK:s=='no'?ico('x'):PTS}</i></span><small>${s=='si'?'Cambiar':nm(j)}</small></button>`}).join('');
 return `<div class="co-mat co-esp2 ui-card"><div class="co-ofr">${lado('Das',o.give)}${FLE}${lado('Recibes',o.want)}</div><div class="co-qs">${q}</div>
 <div class="co-mb"><button class="ui-btn sec" onclick="COU.edita()">Editar</button><button class="ui-rb" onclick="COU.a({t:'cancel',id:${o.id}})" aria-label="Quitar oferta">${ico('x')}</button></div></div>`}
const lista=a=>`<span class="co-ls">${a.map((n,i)=>n?carta(i,n,'s'):'').join('')}</span>`;
// el tapete, en dos modos (en tu turno): con Jugadores (tocar suma, "−" resta) o con el Banco (uno que das, uno que recibes, a tu tasa)
// símbolos sueltos que flotan: en 3D las cartas ilustradas de la mano, en 2D los íconos del tablero
const BANK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9.5L12 4l9 5.5M5.5 10v8M10 10v8M14 10v8M18.5 10v8M3.5 20.5h17"/></svg>';
const FLU=b=>`<div class="co-flu" aria-hidden="true"><span class="dn"><i></i><i></i><i></i></span>${b?`<em>${BANK}</em>`:'<em class="sw">'+SWAP+'</em>'}<span class="up"><i></i><i></i><i></i></span></div>`;
function tapete(){if(!mat)return '';const g=G(),k=me(),T=g.turn,yo=T===k,bk=yo&&mat.b,R=g.rates||[4,4,4,4,4],r=g.res[k]||[0,0,0,0,0],B=g.bank||[19,19,19,19,19],gv=mat.give,wt=mat.want;
 if(!yo)mat.b=false;const bi=gv.findIndex(x=>x>0),bj=wt.findIndex(x=>x>0);
 const ok=bk?bi>=0&&bj>=0&&bi!==bj&&r[bi]>=R[bi]&&B[bj]>0:tot(gv)&&tot(wt)&&!gv.some((x,i)=>x&&wt[i]);
 const it=(i,n,f,off,j,x,q)=>`<button class="co-ch${n?' on':''}" style="--j:${j}" onclick="COU.${f}(${i},1)" ${off?'disabled':''} aria-label="${RN[i]}"><span class="co-tfl">${sim(i)}</span>${x||''}${q!=null?(r[i]?`<b class="q">${q}</b>`:''):n&&!bk?`<b>${n}</b>`:''}${n&&!bk?`<i onclick="event.stopPropagation();COU.${f}(${i},-1)">−</i>`:''}</button>`;
 const das=bk?gv.map((n,i)=>it(i,n,'bg',r[i]<R[i],i+5,`<small${R[i]<4?' class="pt"':''}>${R[i]}</small>`,r[i]-n)):gv.map((n,i)=>it(i,n,'mg',!r[i],i+5,'',r[i]-n)),
  rec=bk?wt.map((n,i)=>it(i,n,'bw',!B[i]||i===bi,i)):wt.map((n,i)=>it(i,n,'mw',0,i));
 return `<div class="co-mat ui-card${matS?' sale':''}${bk?' bk':''}">
 ${yo?`<div class="ui-seg co-modo" role="tablist"><button class="${bk?'':'on'}" onclick="COU.modo(0)">Jugadores</button><button class="${bk?'on':''}" onclick="COU.modo(1)">Banco</button></div>`:''}
 <div class="co-mr1 co-rec" data-k="r${bk?'b':'j'}">${rec.join('')}</div>
 ${FLU(bk)}
 <div class="co-mr1 co-das" data-k="d${bk?'b':'j'}">${das.join('')}</div>
 <div class="co-mb">${bk?`<button class="ui-btn" ${ok?'':'disabled'} onclick="COU.banco(${bi},${bj})">Cambiar</button>`
  :`<button class="ui-btn" ${ok?'':'disabled'} onclick="COU.ofrece()">${yo?'Ofrecer':'Ofrecer a '+nm(T)}</button>`}
 <button class="ui-rb" onclick="COU.mat(0)" aria-label="Cerrar">${ico('x')}</button></div></div>`}
function descarte(){const g=G(),k=me();if(g.st!='discard'||!g.dis||g.dis[k]==null)return '';if(!dis)dis=[0,0,0,0,0];const n=g.dis[k],t=tot(dis);
 return `<div class="co-dis ui-card"><div class="co-dt"><svg class="co-ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="v" cx="18" cy="18" r="15" style="stroke-dasharray:${(t/n*94.2).toFixed(1)} 94.2"/></svg><b>${t}/${n}</b></div>
 <div class="co-ls">${dis.map((x,i)=>x?`<button class="co-ch" style="--bg:${CBG[i]};--bd:${CBD[i]}" onclick="COU.dd(${i})">${rico(i)}<b>${x}</b></button>`:'').join('')||'<span class="co-sub">Toca tus cartas</span>'}</div>
 <button class="ui-btn" ${t===n?'':'disabled'} onclick="COU.a({t:'discard',r:COU.dis})">Descartar</button></div>`}
// oro: eliges los recursos (1 por poblado, 2 por ciudad junto al oro); toca de nuevo uno elegido para quitarlo
function oroC(){const g=G(),k=me();if(g.st!='oro'||!g.oro||g.oro[k]==null)return '';if(!oro)oro=[0,0,0,0,0];const n=Math.min(g.oro[k],tot(g.bank)),t=tot(oro);
 return `<div class="co-dis co-oro ui-card"><div class="co-dt"><svg class="co-ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15"/><circle class="v" cx="18" cy="18" r="15" style="stroke-dasharray:${(n?t/n*94.2:0).toFixed(1)} 94.2"/></svg><b>${t}/${n}</b></div>
 <div class="co-ls">${[0,1,2,3,4].map(i=>`<button class="co-ch" style="--bg:${CBG[i]};--bd:${CBD[i]}" ${oro[i]||(t<n&&g.bank[i]>oro[i])?'':'disabled'} onclick="COU.og(${i})" aria-label="${RN[i]}">${rico(i)}${oro[i]?`<b>${oro[i]}</b>`:''}</button>`).join('')}</div>
 <button class="ui-btn" ${t===n?'':'disabled'} onclick="COU.a({t:'oro',r:COU.oro})">Tomar</button></div>`}
// a quién robar: tarjeta al centro con un botón por rival (antes solo se iluminaban sus etiquetas y parecía que el juego seguía)
function robo(){const g=G();if(!mine()||g.st!='steal')return '';
 return `<div class="co-dvs co-robo ui-card"><p><b>¿A quién le robas?</b></p><div class="co-mb">${(g.cand||[]).map(j=>`<button class="ui-btn" style="box-shadow:inset 4px 0 0 ${pc(j)}" onclick="COU.seat(${j})">${nm(j)}</button>`).join('')}</div></div>`}
function cartaSheet(){if(!pk)return '';const g=G(),k=me(),c=pk.c,x=(g.dev[k]||[]).find(d=>d.c===c&&d.t!==g.tc),canP=c!='v'&&x&&!g.played&&mine()&&(g.st=='roll'||g.st=='main');
 const need=c=='a'?2:c=='m'?1:0,ready=pk.r.length===need;
 const por=c=='v'||canP||!mine()?'':!x?'Se juega desde tu siguiente turno.':g.played?'Ya jugaste una carta este turno.':'';   // por qué no aparece Jugar
 return `<div class="ui-scrim" onclick="COU.dev(null)"></div><div class="co-dvs ui-card"><div class="co-dvb${devIlu(c,1)}--dc:${DEVC[c]}"><span>${DEVN[c]}</span></div><p>${DEVT[c]}</p>${por?`<p><b>${por}</b></p>`:''}
 ${canP&&need?`<div class="co-ls">${[0,1,2,3,4].map(i=>`<button class="co-ch${pk.r.includes(i)?' on':''}" style="--bg:${CBG[i]};--bd:${CBD[i]}" onclick="COU.pr(${i})">${rico(i)}${pk.r.filter(r=>r===i).length>1?'<b>2</b>':''}</button>`).join('')}</div>`:''}
 <div class="co-mb"><button class="ui-btn sec" onclick="COU.dev(null)">Cerrar</button>${canP?`<button class="ui-btn" ${ready?'':'disabled'} onclick="COU.juega()">Jugar</button>`:''}</div></div>`}
// Navegantes: punto por isla descubierta (G.xp)
const ISL='<svg class="co-isl" viewBox="0 0 20 20" aria-label="Islas"><circle cx="10" cy="10" r="9.5" fill="#3B8C9A"/><polygon points="10,4 15.2,7 15.2,13 10,16 4.8,13 4.8,7" fill="#8DB35A"/><polygon points="10,4 15.2,7 10,10 4.8,7" fill="#A9C877"/></svg>';
function final(){const g=G(),w=g.win,ks=g.players.map((p,k)=>k).sort((a,b)=>g.vp[b]-g.vp[a]),mx=Math.max(1,...g.stats.dice);
 const src=k=>{let p=0,u=0;g.vt.forEach((t,v)=>{if(g.vo[v]===k){if(t=='p')p++;if(t=='u')u++}});const pv=(g.dev[k]||[]).filter(c=>c.c=='v').length;
  return [[pzs('p',k),p],[pzs('u',k),u*2],[medal('lr'),g.lr===k?2:0],[medal('ga'),g.ga===k?2:0],[devCard('v',1,'mini'),pv],[ISL,g.xp?g.xp[k]||0:0]].filter(x=>x[1]).map(x=>`<span>${x[0]}<b>${x[1]}</b></span>`).join('')};
 return `<div class="co-fin ui-card${finX?' min':''}">${w>=0?M2D.retrato(w,'big','feliz'):''}<h2>${w>=0?(w===me()?'Ganaste':nm(w)+' gana'):'Fin de la partida'}</h2>
 <div class="co-ft">${ks.map((k,j)=>`<div class="${k===w?'w':''}" style="--d:${200+j*80}ms"><span class="co-pt">${M2D.retrato(k,'',k===w?'feliz':'')}<em style="background:${pc(k)}" class="${k%D.PCOL.length==2?'cl':''}">${g.vp[k]}</em></span><b>${nm(k)}</b><span class="co-src">${src(k)}</span></div>`).join('')}</div>
 <div class="co-dch">${g.stats.dice.slice(2).map((n,i)=>`<span style="--h:${(n/mx*100).toFixed(0)}%;--d:${400+i*40}ms" class="${i+2==7?'s':''}"><i></i><b>${i+2}</b><em>${n}</em></span>`).join('')}</div>
 <div class="co-mb"><button class="ui-btn sec" onclick="COU.finX()">${finX?'Ver resumen':'Ver la isla'}</button><button class="ui-btn" onclick="send({t:'reset'})">Nueva partida</button><button class="ui-btn sec" onclick="leave()">Salir</button></div></div>`}
// ---------- la mesa ----------
function mesa(){const g=G(),k=me(),n=g.players.length,ks=[];
 if(k>=0)for(let j=1;j<n;j++)ks.push((k+j)%n);else for(let j=0;j<n;j++)ks.push(j);
 if(g.phase==='final')return M2D.mesa({cls:'co2d fin',estilo:edl(),top:tira(),der:der(),capa:`<div class="co-ui">${final()}</div>`,rules:GM.colonos.rules,menu:vista()});
 const h=hint(),sp=spots();
 const capa=`<div class="co-ui${sp?' pick':''}"><div class="co-riv">${ks.map((x,j)=>`<div class="co-in" style="--d:${j*60}ms">${tag(x)}</div>`).join('')}</div>
 ${k>=0?mano()+`<div class="co-der">${tray()}${acciones()}</div>`:''}
 ${h?`<div class="co-hint ui-pill" role="status">${h}</div>`:''}${ofertas()}${mio()}${tapete()}${descarte()}${oroC()}${cartaSheet()}${robo()}</div>`;
 return M2D.mesa({cls:'co2d',estilo:edl(),top:tira(),der:der(),capa,rules:GM.colonos.rules,menu:vista()})}
// vista del tablero: 2D (Ligero), Medio (kit) o Alto (isla horneada)
const calSeg=()=>{const q=CO3.usa()?coCal():'2d';return `<div class="ui-dim co-cal" role="group" aria-label="Vista del tablero">${[['2d','2D'],['medio','Medio'],['alto','Alto'],['ultra','Ultra']].map(([k,t])=>`<button type="button" class="${q===k?'on':''}" aria-pressed="${q===k}" onclick="CO3.cal('${k}')">${t}</button>`).join('')}</div>`};
const edl=()=>`--edl:-${Math.min(9e4,Date.now()-t0)}ms`;
// el hueco del tablero: lo que no tapan la barra de arriba, los rivales, tu mano y la bandeja
function encaja(){const q=s=>document.querySelector('#app .co2d '+s),R=s=>{const e=q(s);return e?e.getBoundingClientRect():null};
 const top=R('.m2d-top'),riv=R('.co-riv'),man=R('.co-mano'),der=R('.co-der'),W=innerWidth,H=Math.max(innerHeight,(q('')||{}).clientHeight||0),land=W>H*1.15;let i={t:top?top.bottom:0,r:8,b:8,l:8};
 if(land){   // tres huecos posibles (mano y bandeja a todo lo alto, abajo, o solo los lados): el que deja la isla más grande
  const lr=riv?riv.right+4:8,ml=man?man.right+4:8,dl=der?W-der.left+4:8,mt=man?H-man.top+4:8,dt=der?H-der.top+4:8,AR=1.3,t=i.t;
  const op=[{t,l:Math.max(lr,ml),r:dl,b:8},{t,l:lr,r:8,b:Math.max(mt,dt)},{t,l:lr,r:dl,b:mt}],k=o=>Math.min((W-o.l-o.r)/AR,H-o.t-o.b);i=op.reduce((x,o)=>k(o)>k(x)?o:x)}
 else{if(riv&&riv.height)i.t=Math.max(i.t,riv.bottom);const b=[man,der].filter(Boolean).map(r=>r.top);if(b.length)i.b=Math.max(8,H-Math.min(...b))}
 if(G().phase==='final'&&!finX){const f=R('.co-fin');if(f){if(land)i.r=Math.max(i.r,W-f.left);else i.b=Math.max(i.b,H-f.top)}}
 if(window.CO3&&CO3.usa()){const ob=[riv,man,der,G().phase==='final'&&!finX?R('.co-fin'):null].filter(r=>r&&r.width&&r.height).map(r=>[r.left-4,r.top-4,r.right+4,r.bottom+4].map(Math.round));
  return BD().fit({t:Math.round(top?top.bottom:0),r:6,b:6,l:6,ob})}
 BD().fit({t:Math.round(i.t),r:Math.round(i.r),b:Math.round(i.b),l:Math.round(i.l)})}
// ---------- acciones ----------
const rr=()=>{if(typeof render=='function')render()},tick=()=>{if(window.COSND)COSND.p('toque');else if(typeof sfx=='function')sfx('tick')};
CO2.onTap=(w,id)=>{const sp=spots();if(!sp||sp.w!==w)return;if(sel=='m'&&mvDe==null){mvDe=id;tick();rr();return}if(gh&&gh.at===id){COU.ok();return}gh={w:w=='h'?'h':sel=='m'?'m':G().st=='setup'?(G().sv<0?'p':'c'):G().st=='roads'?'c':sel,at:id};tick();rr()};
const COU=window.COU={rico,pzs,ilu,iluD,CIMG,
 async a(m){tick();const ok=await send(m);if(m.t=='discard'&&ok)dis=null;if(m.t=='oro'&&ok)oro=null;return ok},
 ok(){if(!gh)return;const x=gh;gh=null;if(x.w=='h')COU.a({t:'robber',h:x.at});else if(x.w=='m'){COU.a({t:'mover',de:mvDe,at:x.at});mvDe=null;sel=null}else{COU.a({t:'build',w:x.w,at:x.at});if(G().st!='roads'&&G().st!='setup')sel=null}},
 cancel(){sel=null;gh=null;mvDe=null;tick();rr()},
 mover(){if(sel=='m'){sel=null;mvDe=null}else{sel='m';mvDe=null;mat=null;const L=D.movB(G(),me());if(L.length==1)mvDe=L[0]}gh=null;tick();rr()},
 og(i){const g=G(),k=me();if(!oro||!g.oro||g.oro[k]==null)return;const n=Math.min(g.oro[k],tot(g.bank));if(tot(oro)<n&&g.bank[i]>oro[i])oro[i]++;else if(oro[i])oro[i]--;tick();rr()},
 get oro(){return oro},
 tray(w){if(w=='d'){if(canB('d'))COU.a({t:'buy'});else{(window.COSND?COSND.p('error'):typeof sfx=='function'&&sfx('bad'));veCosto(w)}return}
  if(sel===w){sel=null;gh=null}else if(canB(w)){sel=w;gh=null;mat=null}else{(window.COSND?COSND.p('error'):typeof sfx=='function'&&sfx('bad'));veCosto(w);return}tick();rr()},
 fin(){sel=null;gh=null;mat=null;COU.a({t:'end'})},
 seat(k){const g=G();if(mine()&&g.st=='steal'&&(g.cand||[]).includes(k)){COU.a({t:'steal',v:k});return}
  const o=myOffer();if(o&&o.si.includes(k)){COU.a({t:'close',id:o.id,k});mat=null;return}},
 pile(i){const g=G(),k=me(),r=g.res[k];if(!r)return;
  if(dis&&g.st=='discard'&&g.dis&&g.dis[k]!=null){if(r[i]-dis[i]>0&&tot(dis)<g.dis[k]){dis[i]++;tick();rr()}return}
  if(mat&&mat.b){COU.bg(i,1);return}
  if(mat){if(r[i]-mat.give[i]>0){mat.give[i]++;mat.want[i]=0;tick();rr()}return}
  if(g.st=='main'&&!gh){COU.mat();if(mat&&mat.b){COU.bg(i,1);return}if(mat&&r[i]>0){mat.give[i]=1;mat.want[i]=0;rr()}}},
 dd(i){if(dis&&dis[i]>0){dis[i]--;tick();rr()}},
 get dis(){return dis},
 // el tapete: si te falta una sola carta para algo, ya la pide
 mat(v){if(v===0||(v==null&&mat)){if(!mat||matS)return;const m0=mat;matS=1;tick();rr();setTimeout(()=>{matS=0;if(mat===m0)mat=null;rr()},180);return}   // sale animado
  const g=G(),r=g.res[me()]||[0,0,0,0,0];matS=0;mat={give:[0,0,0,0,0],want:[0,0,0,0,0],b:matM&&g.turn===me()};sel=null;gh=null;
  for(const w of ['p','u','c','d']){const c=D.COST[w],miss=c.map((x,i)=>Math.max(0,x-r[i]));if(tot(miss)===1){mat.want=miss;break}}tick();rr()},
 mg(i,d){if(!mat)return;const r=G().res[me()]||[0,0,0,0,0];mat.give[i]=Math.max(0,Math.min(r[i],mat.give[i]+d));if(mat.give[i])mat.want[i]=0;tick();rr()},
 mw(i,d){if(!mat)return;mat.want[i]=Math.max(0,Math.min(9,mat.want[i]+d));if(mat.want[i])mat.give[i]=0;tick();rr()},
 // banco: una sola carta por lado; el tapete se queda abierto para cambiar otra vez
 bg(i){if(!mat)return;const g=G(),R=g.rates||[4,4,4,4,4],r=g.res[me()]||[0,0,0,0,0];if(r[i]<R[i])return;const on=mat.give[i]>0;mat.give=[0,0,0,0,0];if(!on){mat.give[i]=R[i];mat.want[i]=0}tick();rr()},
 bw(i){if(!mat)return;const on=mat.want[i]>0;mat.want=[0,0,0,0,0];if(!on)mat.want[i]=1;tick();rr()},
 modo(b){if(!mat)return;matM=b?1:0;const w=mat.want;mat.b=!!b;mat.give=[0,0,0,0,0];if(b&&!(tot(w)===1))mat.want=[0,0,0,0,0];tick();rr()},
 banco(a,b){COU.a({t:'bank',give:a,get:b});if(mat){mat.give=[0,0,0,0,0];mat.want=[0,0,0,0,0]}},
 ofrece(){const m={t:'offer',give:mat.give.slice(),want:mat.want.slice(),to:-1},o=myOffer();mat=null;if(o)COU.a({t:'cancel',id:o.id});COU.a(m)},
 edita(){const o=myOffer();if(!o)return;mat={give:o.give.slice(),want:o.want.slice()};sel=null;gh=null;COU.a({t:'cancel',id:o.id});tick();rr()},
 dev(c){pk=c?{c,r:[]}:null;tick();rr()},
 pr(i){if(!pk)return;const need=pk.c=='a'?2:1;if(pk.r.length>=need)pk.r=need==1?[i]:[pk.r[1],i];else pk.r.push(i);tick();rr()},
 juega(){const c=pk.c,m={t:'play',c};if(c=='a')m.r=pk.r.slice();if(c=='m')m.r=pk.r[0];pk=null;COU.a(m)},
 finX(){finX=!finX;tick();rr()}};
// ---------- enganche con game.js ----------
GM.colonos.body=function(){if(!active())return b0();try{
  const g=G();if(!on){on=true;t0=Date.now();finX=false;BD().show(true)}
  const key=g.st+'|'+g.tc;if(key!==lastSt){lastSt=key;gh=null;if(g.st!='main'&&g.st!='sbp')sel=null;if(g.st!='discard')dis=null;if(g.st!='oro')oro=null;if(g.st!='main')mat=null;mvDe=null;if(sel=='m')sel=null}
  if(sel&&sel!='m'&&!canB(sel))sel=null;if(sel=='m'&&mvDe==null&&!D.movB(g,me()).length)sel=null;pk=pk&&(g.dev[me()]||[]).some(d=>d.c===pk.c)?pk:null;
  return mesa()}catch(e){console.warn('Colonos UI:',e);return b0()}};
GM.colonos.after=function(){if(!active()){off();return}const g=G(),sp=spots();
 BD().sync(g,me(),{spots:sp,ghost:gh,col:pc(Math.max(0,me()))});requestAnimationFrame(encaja);
 document.documentElement.classList.add('coui');if(window.COFX)COFX.after(g,me());const mi=mine();if(mi&&COU._mi===false&&window.COSND)setTimeout(()=>COSND.p('turno'),250);COU._mi=mi;if(window.COSND)COSND.amb(true)};
function off(){if(!on)return;on=false;sel=gh=mat=dis=pk=null;lastSt="";BD().show(false);document.documentElement.classList.remove('coui');if(window.COFX)COFX.reset();if(window.COSND)COSND.amb(false)}
setInterval(()=>{if(on&&!active())off()},400);
let rz=0;addEventListener('resize',()=>{if(!on)return;clearTimeout(rz);rz=setTimeout(()=>{if(active())rr()},120)});
})();

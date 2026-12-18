// Colonos 2D (COFX): lo que pasa en la mesa se ve, no se lee. Lee las jugadas nuevas del registro (G.log) y las pasa en orden, una por una:
// dados que caen y su suma, terrenos que pagan, cartas que viajan del terreno a la pieza y a quien cobra, robo boca abajo, tratos, cartas que crecen
// al jugarse y un globito con ícono sobre quien jugó. Los turnos de los bots se ven como una serie de pasos cortos. Solo transform/opacity (WAAPI).
(function(){
const D=window.COLD;if(!D||!window.CO2)return;
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches,EZ='cubic-bezier(.3,1.4,.5,1)',EZF='cubic-bezier(.45,.05,.35,1)';
const CBG=['#D6E6C6','#F1CDB6','#EDF4DB','#F6E3AE','#DCE0E7'],CBD=['#4C7A40','#B0552F','#8DB35A','#C9962C','#6E7684'];
const DEVN={k:'Caballero',v:'Punto',c:'Caminos',a:'Abundancia',m:'Monopolio'},DEVC={k:'#8C3B2E',v:'#C9962C',c:'#2E6E73',a:'#3D7A47',m:'#5E4A8C'};
let lay,lastN=-1,cola=[],corre=false,free={k:-1,n:0},G=null,ME=-1;
const pc=k=>D.PCOL[k%D.PCOL.length],sfx_=k=>{if(typeof sfx=='function')try{sfx(k)}catch(e){}};
function capa(){if(!lay){lay=document.createElement('div');lay.id='cofx';lay.className='co-fxl';document.body.appendChild(lay)}return lay}
// dónde está cada quien en pantalla: tus montones, la etiqueta de un rival o el centro del tablero
const ctr=el=>{if(!el)return null;const r=el.getBoundingClientRect();return r.width?{x:r.left+r.width/2,y:r.top+r.height/2}:null};
const BD=()=>window.COB?COB():CO2;
const seat=(k,c)=>{const B=BD(),s=B.seat&&B.seat(k,c);return s||ctr(document.querySelector(`#app .co2d [data-seat="${k}"]`))||B.mid()};
const pile=r=>ctr(document.querySelector(`#app .co2d [data-pile="${r}"]`))||ctr(document.querySelector('#app .co2d .co-piles'))||BD().mid();
const quien=(k,r)=>k===ME&&r!=null?pile(r):k===ME?ctr(document.querySelector('#app .co2d .co-piles'))||BD().mid():seat(k);
const ricon=r=>window.COU&&COU.rico?COU.rico(r):'';
const ILU=()=>window.COU&&COU.ilu&&COU.ilu(),CART='modelos/colonos/cartas/',SND=(k,o)=>{if(window.COSND)COSND.p(k,o);else sfx_(k=='voltea'||k=='paga'||k=='carta'?'card':'go')};
function cardEl(r){const e=document.createElement('div');e.className='co-fc';
 if(r==null||r<0?COU.iluD():ILU()){e.classList.add('ilu');e.style.setProperty('--img',`url(${CART}chica/${r==null||r<0?'dev_dorso':COU.CIMG[r]}.webp)`);return e}
 if(r==null||r<0)e.classList.add('bk');else{e.style.setProperty('--bg',CBG[r]);e.style.setProperty('--bd',CBD[r]);e.innerHTML=ricon(r)}return e}
// una carta que viaja de a (por b, si hay) a c
function vuela(r,a,b,c,dl,dur){if(!a||!c)return;const e=cardEl(r);capa().appendChild(e);dur=RM?10:dur||900;
 const T=(p,s)=>`translate(${p.x.toFixed(0)}px,${p.y.toFixed(0)}px) translate(-50%,-50%) scale(${s})`,K=b?[
  {transform:T(a,.3),opacity:0},{transform:T(a,1.15),opacity:1,offset:.12},{transform:T(b,1),opacity:1,offset:.45},{transform:T(b,1),opacity:1,offset:.55},{transform:T(c,.7),opacity:.9,offset:.92},{transform:T(c,.5),opacity:0}]:[
  {transform:T(a,.4),opacity:0},{transform:T(a,1.1),opacity:1,offset:.15},{transform:T(c,.75),opacity:.95,offset:.9},{transform:T(c,.5),opacity:0}];
 const an=e.animate(K,{duration:dur,delay:dl||0,easing:EZF,fill:'both'});an.onfinish=()=>e.remove();setTimeout(()=>e.remove(),(dl||0)+dur+400)}
// los dados ruedan al centro del tablero, la suma salta encima
function dados(a,b,s,k){const B=BD(),p3=B.dados?B.dados(a,b,k):null;if(p3){const e=document.createElement("div");e.className="co-dados co-d3";e.innerHTML=`<b class="${s==7?"s7":""}">${s}</b>`;e.style.left=p3.x+"px";e.style.top=p3.y+"px";SND("dados");setTimeout(()=>{capa().appendChild(e);if(s==7)SND("siete")},620);setTimeout(()=>{e.classList.add("sale");setTimeout(()=>e.remove(),400)},1700);return}
 const c=B.mid(),e=document.createElement("div");e.className="co-dados";
 const die=v=>`<i class="co-die" data-v="${v}">${'<u></u>'.repeat(v)}</i>`;e.innerHTML=`${die(a)}${die(b)}<b class="${s==7?'s7':''}">${s}</b>`;capa().appendChild(e);
 e.style.left=c.x+'px';e.style.top=c.y+'px';if(!RM){[...e.querySelectorAll('.co-die')].forEach((d,i)=>d.animate([{transform:`translate(${140+i*30}px,${90-i*40}px) rotate(${-320+i*90}deg)`,opacity:0},{opacity:1,offset:.2},{transform:'none',opacity:1}],{duration:620+i*90,easing:EZ,fill:'both'}))}
 SND('dados');if(s==7)setTimeout(()=>SND('siete'),560);setTimeout(()=>{e.classList.add('sale');setTimeout(()=>e.remove(),400)},1500)}
// globito con ícono sobre quien jugó
function globo(k,html){if(k===ME&&k>=0)return;const p=seat(k,1);if(!p)return;const e=document.createElement('div');e.className='co-bub';e.style.setProperty('--c',pc(k));e.innerHTML=html;
 capa().appendChild(e);e.style.left=p.x+'px';e.style.top=(p.y-26)+'px';setTimeout(()=>e.remove(),1500)}
// carta de desarrollo que se voltea: sale de a (de espaldas y chica), crece al centro mostrando su cara, espera y se va a b (o se desvanece)
function carta(c,a,b,hold){const m=BD().mid();a=a||m;hold=hold||900;if(RM||!COU.iluD())return grande(c);
 const w=document.createElement('div');w.className='co-fl';const e=document.createElement('div');e.className='co-big ilu';e.style.setProperty('--dc',DEVC[c]);
 e.innerHTML=`<i class="f" style="--img:url(${CART}dev_${c}.webp?v=2)"></i><i class="b" style="--img:url(${CART}dev_dorso.webp)"></i><span>${DEVN[c]}</span>`;w.appendChild(e);capa().appendChild(w);
 const T=(p,s)=>`translate(${p.x.toFixed(0)}px,${p.y.toFixed(0)}px) translate(-50%,-50%) scale(${s})`,d1=520,tot=d1+hold+(b?520:300);
 const K=[{transform:T(a,.22),opacity:0,offset:0},{transform:T(a,.3),opacity:1,offset:.04},{transform:T(m,1.06),offset:d1/tot*.85},{transform:T(m,1),offset:d1/tot},{transform:T(m,1),opacity:1,offset:(d1+hold)/tot}];
 K.push(b?{transform:T(b,.24),opacity:.9,offset:.96}:{transform:T(m,.85),opacity:0,offset:1});if(b)K.push({transform:T(b,.2),opacity:0,offset:1});
 w.animate(K,{duration:tot,easing:'cubic-bezier(.45,.05,.35,1)',fill:'both'});
 e.animate([{transform:'rotateY(180deg)'},{transform:'rotateY(180deg)',offset:.25},{transform:'rotateY(-12deg)',offset:.8},{transform:'rotateY(0)'}],{duration:d1+80,easing:'ease-out',fill:'both'});
 setTimeout(()=>SND('voltea'),d1*.45);setTimeout(()=>w.remove(),tot+100)}
function grande(c){const m=BD().mid(),e=document.createElement('div');e.className='co-big';e.style.setProperty('--dc',DEVC[c]);e.innerHTML=`<span>${DEVN[c]}</span>`;
 capa().appendChild(e);e.style.left=m.x+'px';e.style.top=m.y+'px';sfx_('go');setTimeout(()=>{e.classList.add('sale');setTimeout(()=>e.remove(),350)},1250)}
const bco=r=>BD().banco?BD().banco(r):null;   // el montón del banco en la mesa 3D (CO3B)
const pz=(w,k)=>window.COU&&COU.pzs?COU.pzs(w,k):'';
// aro de polvo donde algo cae (solo 2D: el 3D hace el suyo) y destello donde se cruzan las cartas de un trato
const es2d=()=>BD()===CO2;
const REAC=(k,c,ms)=>{if(es2d()){if(window.M2D)M2D.reac(k,c,ms)}else if(window.CO3&&CO3.reac)CO3.reac(k,c)};
function aro(p,cls,dl,c){if(!p||RM)return;setTimeout(()=>{const e=document.createElement('div');e.className=cls;if(c)e.style.setProperty('--c',c);e.style.left=p.x+'px';e.style.top=p.y+'px';capa().appendChild(e);setTimeout(()=>e.remove(),900)},dl||0)}
const entre=(a,b)=>a&&b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2-24}:BD().mid();
// ---------- cada jugada ----------
function paso(x,Gn,fast){const k=x.k,g=D.geo(Gn.hx),sp=fast?.55:1;
 if(x.t=='tira'){free={k:-1,n:0};dados(Gn.dice[0]&&x.n===lastTira(Gn)?Gn.dice[0]:Math.min(6,x.s-1),Gn.dice[0]&&x.n===lastTira(Gn)?Gn.dice[1]:1,x.s,k);
  setTimeout(()=>{BD().roll(x.s);if(x.s==7){if(window.M2D||window.CO3)Gn.players.forEach((p,j)=>{if(j!==ME)REAC(j,'sorpresa')});return}
   if(x.n!==lastTira(Gn)||!Gn.got)return;let dl=0,nc=0;
   Object.keys(Gn.got).forEach(kk=>{const j=+kk,got=Gn.got[kk];got.forEach((n,r)=>{if(!n)return;
    const src=[];Gn.hx.forEach((h,hi)=>{if(h.n===x.s&&h.t===r&&hi!==Gn.rob)g.H[hi].v.forEach(v=>{if(Gn.vo[v]===j)src.push([hi,v,Gn.vt[v]=='u'?2:1])})});
    let i=0;for(const[hi,v,m]of src)for(let q=0;q<m&&i<n;q++,i++){vuela(r,BD().pos('h',hi),BD().pos('v',v),quien(j,r),dl,1050);if(j===ME){const c=nc++;setTimeout(()=>SND('cobra',{i:c}),dl+900)}dl+=70}})});   // tu cosecha sube de tono carta por carta
    if(dl)setTimeout(()=>SND('carta'),380)},700);return 1700*sp}
 if(x.t=='pone'){const at=x.w=='c'||x.w=='b'?BD().pos('e',x.at):BD().pos('v',x.at),pago=Gn.stats.dice.some(n=>n)&&!(free.k===k&&x.w=='c'&&free.n>0&&free.n--);
  if(pago){const c=D.COST[x.w];let dl=0;c.forEach((n,r)=>{for(let q=0;q<n;q++){vuela(k===ME?r:-1,quien(k,r),bco(r)?at:null,bco(r)||at,dl,bco(r)?900:620);dl+=70}})}
  if(es2d())aro(at,'co-puff',x.w=='c'||x.w=='b'?220:330,pc(k));globo(k,pz(x.w,k));if(es2d())setTimeout(()=>SND(x.w=='c'?'camino':x.w=='u'?'ciudad':'poblado'),x.w=='c'?200:300);/* en 3D suena cuando cae (CO3) */return 600*sp}
 if(x.t=='compra'){const m=BD().mid(),mz=BD().mazo&&BD().mazo()||m;let dl=0;D.COST.d.forEach((n,r)=>{if(n){vuela(k===ME?r:-1,quien(k,r),null,bco(r)||mz,dl,560);dl+=70}});SND('paga');
   const nv=k===ME&&!fast?((Gn.dev[ME]||[]).slice(-1)[0]||{}).c:null;   // la tuya se voltea al centro antes de irse a tu mano; la de otro va de espaldas a su lugar
   if(nv){setTimeout(()=>carta(nv,mz,ctr(document.querySelector('#app .co2d .co-devs'))||quien(ME),700),300);return 2000*sp}
   setTimeout(()=>{vuela(-1,mz,null,seat(k),0,620);SND('carta')},260);globo(k,pz('d',k));return 700*sp}
 if(x.t=='juega'){if(x.c=='c'){free={k,n:2}}if(k===ME)carta(x.c,ctr(document.querySelector('#app .co2d .co-devs'))||BD().mid(),null,900);else carta(x.c,seat(k),null,1100);SND('juega_'+x.c);globo(k,`<i class="co-mj" style="--dc:${DEVC[x.c]}"></i>`);
  if(x.c=='m'&&Gn.mono&&Gn.mono.k===k){setTimeout(()=>Gn.players.forEach((p,j)=>{if(j!==k)vuela(Gn.mono.r,quien(j,Gn.mono.r),null,quien(k,Gn.mono.r),j*90,720)}),900)}
  return 1500*sp}
 if(x.t=='ladron'){if(es2d()&&Gn.rob>=0)aro(BD().pos('h',Gn.rob),'co-puff big',380);globo(k,'<i class="co-mr"></i>');SND('ladron');return 700*sp}
 if(x.t=='roba'){const sl=Gn.sl&&Gn.sl.n===x.n?Gn.sl:null,r=sl&&sl.r!=null?sl.r:null;
  vuela(r!=null&&(ME===k||ME===x.v)?r:-1,quien(x.v,ME===x.v?r:null),null,quien(k,ME===k?r:null),0,820);{REAC(x.v,'enojo');if(k!==ME)REAC(k,'feliz')}
  SND('roba');return 950*sp}
 if(x.t=='trato'){const m=entre(quien(k),quien(x.v));let dl=0,d2=0;(x.give||[]).forEach((n,r)=>{for(let q=0;q<n;q++){vuela(r,quien(k,r),m,quien(x.v,r),dl,1100);dl+=80}});   // las dos manos se encuentran en medio, destellan y se cruzan
  (x.want||[]).forEach((n,r)=>{for(let q=0;q<n;q++){vuela(r,quien(x.v,r),m,quien(k,r),d2,1100);d2+=80}});dl=Math.max(dl,d2);aro(m,'co-swap',520+dl/2);setTimeout(()=>SND('trato'),520);{REAC(k,'feliz');REAC(x.v,'feliz')}
  SND('carta');return (900+dl)*sp}
 if(x.t=='banco'){const m=BD().mid();let dl=0;for(let q=0;q<x.k;q++){vuela(x.give,quien(k,x.give),null,bco(x.give)||m,dl,560);dl+=60}aro(bco(x.give)||m,'co-swap',dl+480);vuela(x.get,bco(x.get)||m,null,quien(k,x.get),dl+520,700);SND('paga');setTimeout(()=>SND('trato'),dl+480);
  globo(k,`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h13l-3-3M18 8l-3 3M19 16H6l3 3M6 16l3-3"/></svg>`);return (800+dl)*sp}
 if(x.t=='descarta'){const m=BD().mid();for(let q=0;q<x.n;q++)vuela(-1,quien(k),null,m,q*60,560);SND('paga');return 400*sp}
 if(x.t=='ruta'||x.t=='ejercito'){if(!es2d()&&BD().destello)BD().destello(k,x.t);globo(k,`<i class="co-md big"></i>`);SND('medalla');if(k!==ME)REAC(k,'feliz');return 900*sp}
 if(x.t=='mueve'){SND('zarpa');if(es2d())aro(BD().pos('e',x.at),'co-puff',300);return 700*sp}   // Navegantes
 if(x.t=='pirata'){setTimeout(()=>SND('pirata'),300);if(es2d())aro(BD().pos('h',x.h),'co-puff big',300);globo(k,'<i class="co-mr"></i>');return 900*sp}
 if(x.t=='niebla'){SND('niebla');aro(BD().pos('h',x.h),'co-puff big',es2d()?200:550);return 1300*sp}   // pausa: la bruma sube y la loseta cae (CO3 retile)
 if(x.t=='isla'){setTimeout(()=>SND('isla'),300);aro(BD().pos('v',x.at),'co-puff big',250);globo(k,'<i class="co-md big"></i>');if(k!==ME)REAC(k,'feliz');return 1000*sp}
 if(x.t=='oro'){const src=[];Gn.hx.forEach((h,hi)=>{if(h.t===D.ORO&&g.H[hi].v.some(v=>Gn.vo[v]===k))src.push(hi)});let dl=0;   // las pepitas salen del río de oro
  (x.r||[]).forEach((n,r)=>{for(let q=0;q<n;q++){const hi=src.length?src[(dl/90|0)%src.length]:-1;vuela(k===ME?r:-1,hi>=0?BD().pos('h',hi):bco(r)||BD().mid(),null,quien(k,r),dl,1000);dl+=90}});SND('oro');if(k===ME)setTimeout(()=>SND('cobra'),dl+850);return (700+dl)*sp}
 if(x.t=='gana'){SND('gana');REAC(k,'feliz',5000);Gn.players.forEach((p,j)=>{if(j!==k)REAC(j,'triste')});if(!es2d()&&BD().gana)BD().gana(k);return 400}
 return 0}
const lastTira=Gn=>{const L=(Gn.log||[]).filter(x=>x.t=='tira');return L.length?L[L.length-1].n:-1};
function sigue(){if(!cola.length){corre=false;return}corre=true;const[x,Gn]=cola.shift(),fast=cola.length>3;let ms=0;try{ms=paso(x,Gn,fast)}catch(e){console.warn('Colonos FX:',e)}
 setTimeout(sigue,Math.max(60,ms))}
window.COFX={
 after(Gn,me){G=Gn;ME=me;const L=Gn.log||[],top=L.length?L[L.length-1].n:0;
  if(lastN<0){lastN=top;return}if(top<lastN){lastN=top;return}   // partida nueva
  const nw=L.filter(x=>x.n>lastN);lastN=top;if(!nw.length)return;
  if(cola.length>12)cola=cola.slice(-4);nw.forEach(x=>cola.push([x,Gn]));if(!corre)sigue()},
 reset(){lastN=-1;cola=[];if(lay)lay.innerHTML=''}};
})();

// Colonos: registro en GM.colonos (lobby y reglas). Datos y reglas de lugar en colonos_data.js (window.COLD); servidor en g_colonos.js.
// La mesa 2D la dibujan c_colonos2d.js (CO2: tablero), c_colonos_ui.js (COU: tus cartas, bandeja, botón, rivales) y c_colonos_fx.js (COFX: animaciones).
(function(){
const D=window.COLD;if(!D||typeof GM==='undefined'){console.warn('Colonos: falta colonos_data.js');return}
const rules=`<details><summary>Reglas</summary>Funda poblados en la isla, cosecha madera, ladrillo, lana, trigo y mineral, y comercia. Gana quien llegue a los puntos de la sala en su turno.
<br>Camino: madera + ladrillo · Poblado (1 punto): madera + ladrillo + lana + trigo · Ciudad (2 puntos, cosecha doble): 2 trigo + 3 mineral · Carta: lana + trigo + mineral.
<br>Al inicio cada quien pone dos poblados con su camino (ida y vuelta); el segundo cobra una carta de cada terreno que toca.
<br>Con 7: quien tenga más de 7 cartas descarta la mitad; quien tiró mueve el ladrón (ese terreno no cosecha) y roba una carta a alguien de ahí.
<br>Banco 4:1; con puerto 3:1, o 2:1 del recurso del puerto. Solo se comercia con quien tiene el turno.
<br>Ruta más larga (5+ caminos seguidos) y Ejército más grande (3+ caballeros) dan 2 puntos. Con 5 o 6 jugadores la isla es más grande y, al terminar cada turno, los demás pueden construir.</details>`;
// mapa de la sala: miniatura de cada escenario (la forma de colonos_data.js) y «?» con una línea
const MAPAS=[['base','La isla de siempre.'],['islas','Barcos entre islas; cada isla nueva da un punto.'],['niebla','Media isla tapada: se descubre al llegar con caminos o barcos.']];
const TC=['#4C7A40','#B0552F','#8DB35A','#D9B44A','#7C7F86','#D8C08C'];
function mini(k){const S=D.ESC[k],L=S.mapa||S.forma.map(([q,r])=>[q,r,'C']),P=L.map(([q,r,c],i)=>[Math.sqrt(3)*(q+r/2),1.5*r,c,i]),xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs)-1,y0=Math.min(...ys)-1.1,w=Math.max(...xs)-x0+1,h=Math.max(...ys)-y0+1.1;
 const hx=(x,y)=>[0,1,2,3,4,5].map(j=>{const a=(60*j-90)*Math.PI/180;return (x+Math.cos(a)*.96).toFixed(2)+','+(y+Math.sin(a)*.96).toFixed(2)}).join(' ');
 return `<svg viewBox="${x0.toFixed(2)} ${y0.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)}" aria-hidden="true"><rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="1.2" fill="#3B8C9A"/>`+P.filter(p=>p[2]!='~').map(([x,y,c,i])=>`<polygon points="${hx(x,y)}" fill="${c=='?'?'#CFD3D6':TC[(i*7+3)%6]}"/>`).join('')+'</svg>'}
const elige=(o,host)=>{const cur=o.esc&&D.ESC[o.esc]?(D.ESC[o.esc].par&&!MAPAS.some(m=>m[0]==o.esc)?D.ESC[o.esc].par:o.esc):'base';
 return `<div class="top">Mapa</div><div class="co-esc">`+MAPAS.map(([k,d])=>{const S=D.ESC[k],on=cur==k||(k=='base'&&cur=='grande');
  return `<div class="co-esc-c${on?' on':''}"><button class="co-esc-b"${host?` onclick="send({t:'opts',o:{esc:'${k}',pts:${S.pts||10}}})"`:' disabled'} aria-pressed="${on}">${mini(k)}<span>${S.nm}</span></button>`
   +`<button class="co-esc-q" onclick="this.parentNode.classList.toggle('ab')" aria-label="Qué es ${S.nm}">?</button><small>${d}</small></div>`}).join('')+'</div>'};
function lobby(host){const o=V.opts||{},row=(k,n,L,f)=>`<div class="top">${n}: <b>${f(o[k])}</b></div>`+(host?L.map(v=>`<button class="b g sm2${o[k]===v?' on':''}" onclick="send({t:'opts',o:{${k}:${JSON.stringify(v)}}})">${f(v)}</button>`).join(''):'');
 const pl=[8,10,12];if(o.pts&&!pl.includes(o.pts)){pl.push(o.pts);pl.sort((a,b)=>a-b)}
 return `<div class="box"><b>Reglas de esta sala</b><br>`+elige(o,host)+row('pts','Puntos para ganar',pl,v=>v)+row('fijo','Isla',[false,true],v=>v?'Fija (primera partida)':'Al azar')
  +row('hl','Con 7 descartan con más de',[7,8,9],v=>v+' cartas')+row('n','Jugadores en la mesa',[3,4,5,6],v=>v)+`<div class="top">Los bots llenan los lugares vacíos.</div></div>`
  +(host?`<button class="b" onclick="send({t:'start'})">Empezar partida</button><div class="top">5 o 6 jugadores usan la isla grande.</div>`:'')}
const body=()=>`<div class="box"><b>Colonos</b><p>Cargando la mesa…</p></div>`;
GM.colonos={name:'Colonos',emoji:'',max:6,rules,lobby,body,face:()=>({h:''})};
})();

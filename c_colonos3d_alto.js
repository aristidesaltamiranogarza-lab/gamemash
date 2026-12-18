// c_colonos3d_alto.js — CO3A: isla Alta de Colonos (calidad Completo; blender/colonos_g5.py → modelos/colonos/alto/<tipo>.glb).
// Cada tipo: la loseta con textura horneada y sus piezas (pinos, ovejas, rocas...) como InstancedMesh, una malla por tipo para todas sus losetas.
// CO3A.pon(IS,G,cb) cambia las losetas en su lugar (o baja lo que falta y llama cb); CO3A.sync(IS) sigue a las losetas que se levantan.
// ?co=codigo o ?co=kit lo apagan.
(function(){
if(typeof THREE==='undefined')return;
const V='2',KX=.97,OFF=/[?&]co=(codigo|kit)\b/.test(location.search);
const T0={},P={};   // T0['tipo:v'] = [{geo,mat,L:Matrix4}] ; P['tipo:v'] = promesa
// G7: alto/var.json dice cuántas variantes hay (<tipo>.glb es la 1, <tipo>_2.glb la 2...); vecinas del mismo tipo no repiten variante y los tipos sin forma con rumbo giran de 60 en 60
let NV=null;const GIRA={bosque:1,pasto:1,campo:1,desierto:1};
const nv=()=>NV||(NV=fetch('modelos/colonos/alto/var.json?v='+V).then(r=>r.ok?r.json():{}).catch(()=>({})));
function reparte(G,ns){const H=COLD.geo(G.hx).H,v=[],r=[];G.hx.forEach((h,i)=>{const t=COLD.TER[h.t];if(!t)return;const n=Math.max(1,ns[t]|0),q=(h.q*73856093^h.r*19349663)>>>0,usa={};
  H[i].nb.forEach(b=>{if(b>=0&&b<i&&COLD.TER[G.hx[b].t]===t)usa[v[b]]=1});let el=1+q%n;for(let k=0;k<n;k++){const c=1+(q+k)%n;if(!usa[c]){el=c;break}}v[i]=el;r[i]=GIRA[t]?(q>>>4)%6:0});return {v,r}}
const on=()=>!OFF&&window.coCal&&coCal()!=='medio'&&!!window.CGLB;
// La orilla de todas las losetas está a la misma altura en Blender (.125): se alinean todas igual (REF), no por su centro (el monte quedaba .1 más abajo).
// La ficha del número se apoya en lo más alto del terreno bajo ella (r<RF) y baja con un pie hasta lo más hondo, para no quedar enterrada.
const REF=.165,RF=.3,CLARO={bosque:.52};
// La misma pieza en otra variante (misma geometría y material) se junta en una sola InstancedMesh: menos dibujos por cuadro
const GQ=[],MQ=new Map(),igual=(a,b)=>{const ka=Object.keys(a.attributes);if(ka.length!==Object.keys(b.attributes).length||!!a.index!==!!b.index)return false;
 const eq=(x,y)=>{if(!y||x.length!==y.length)return false;for(let i=0;i<x.length;i++)if(x[i]!==y[i])return false;return true};
 return ka.every(k=>eq(a.attributes[k].array,b.attributes[k]&&b.attributes[k].array))&&(!a.index||eq(a.index.array,b.index.array))};
function canon(o){const m=o.material;if(!m.map){const mk=[m.name,m.type,m.color&&m.color.getHex(),m.roughness,m.metalness,m.specularIntensity,m.vertexColors,m.transparent].join('|'),c=MQ.get(mk);if(c)o.material=c;else MQ.set(mk,m)}
 const n=o.geometry.attributes.position.count,g=GQ.find(q=>q.attributes.position.count===n&&igual(q,o.geometry));if(g)o.geometry=g;else GQ.push(o.geometry)}
function lee(tipo,gl){gl.scene.updateMatrixWorld(true);let ter=null;const ms=[];gl.scene.traverse(o=>{if(o.isMesh){if(o.name===tipo||(o.parent&&o.parent.name===tipo&&!ter))ter=o;ms.push(o)}});
 if(!ter)return null;
 const p=ter.geometry.attributes.position,v=new THREE.Vector3();let hi=-1e9,lo=1e9;
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(ter.matrixWorld);if(v.x*v.x+v.z*v.z<RF*RF/(KX*KX)){hi=Math.max(hi,v.y);lo=Math.min(lo,v.y)}}
 const Y=window.CO3K?CO3K.TOP:.29,dy=Y-REF,B=new THREE.Matrix4().makeTranslation(0,dy,0).multiply(new THREE.Matrix4().makeScale(KX,1,KX));
 const por=new Map(),w=new THREE.Vector3();ms.forEach(o=>{if(o!==ter&&CLARO[tipo]){w.setFromMatrixPosition(o.matrixWorld);if(w.x*w.x+w.z*w.z<CLARO[tipo]**2)return}   // árboles que taparían la ficha
 canon(o);const k=o.geometry.uuid+'|'+o.material.uuid;let e=por.get(k);if(!e)por.set(k,e={geo:o.geometry,mat:o.material,L:[],nm:o.name+" "+(o.geometry.name||"")});e.L.push(B.clone().multiply(o.matrixWorld))});
 const r=[...por.values()];r.top=(hi>-1e9?hi:REF)+dy;r.bot=(lo<1e9?lo:REF)+dy;return r}
function baja(key){const [tipo,v]=key.split(':');return P[key]||(P[key]=CGLB.cargador().then(Ld=>Ld.loadAsync('modelos/colonos/alto/'+tipo+(v>1?'_'+v:'')+'.glb?v='+V)).then(gl=>{const r=lee(tipo,gl);if(r)T0[key]=r;return !!r})
 .catch(e=>{console.warn('Colonos alto '+key+':',e);delete P[key];return false}))}   // el fallo no se guarda: la siguiente vuelta lo pide otra vez
// red mala en el celular: si algo no bajó, se vuelve a intentar (2.5 s, 5 s, ... hasta 6 veces); antes se quedaba sin losetas hasta recargar
let RE=0;const otra=(r,cb)=>{if(!cb)return;if(r.every(Boolean)){RE=0;cb()}else if(RE<6)setTimeout(cb,2500*++RE)};
let D0=null;
const FLOTA=.08;   // la ficha flota sobre lo más alto del terreno (sin pie); su sombra la despega
function disco(top){   // tapa gruesa de r .3 cuya cara queda .02+FLOTA sobre top
 const ps=[],c=new THREE.Color('#E8D9BB'),cap=new THREE.CylinderGeometry(RF,RF,.04,28).toNonIndexed();cap.translate(0,top+FLOTA,0);ps.push(cap);
 const g=new THREE.BufferGeometry(),A=k=>{const a=[];ps.forEach(q=>a.push(...q.attributes[k].array));return new THREE.Float32BufferAttribute(a,q0(k))},q0=k=>ps[0].attributes[k].itemSize;
 g.setAttribute('position',A('position'));g.setAttribute('normal',A('normal'));g.setAttribute('uv',A('uv'));
 const n=g.attributes.position.count,col=new Float32Array(n*3);for(let i=0;i<n;i++){col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b}g.setAttribute('color',new THREE.BufferAttribute(col,3));ps.forEach(q=>q.dispose());return g}
// celular: solo lo alto proyecta sombra en vivo (árboles, edificios, ovejas); matas, trigo y rocas ya traen su AO horneado en la loseta. Era ~1.1M triángulos en la pasada de sombra: tirones al animar
const MOVC=matchMedia('(pointer:coarse)').matches,SOMB=/pino|arbol|oveja|horno|mina|molino|aserradero|cactus|^(cerro|monte|pasto|bosque|campo|desierto) /;
const M=new THREE.Matrix4(),M2=new THREE.Matrix4(),C=new THREE.Color();
const TA=t=>t!==6&&t!==8&&COLD.TER[t];   // mar y niebla (Navegantes) no tienen loseta Alta
function pon(IS,G,cb){if(!on()||!IS||!G||IS.alto)return false;const claves=()=>{const {v,r}=reparte(G,NV.j),key=i=>COLD.TER[G.hx[i].t]+':'+v[i];return {v,r,key,falta:[...new Set(G.hx.map((h,i)=>TA(h.t)&&key(i)).filter(Boolean))].filter(t=>!T0[t])}};
 if(!(NV&&NV.ok)){nv().then(j=>{NV={ok:1,j};return Promise.all(claves().falta.map(baja))}).then(r=>otra(r,cb));return false}
 const {r,key,falta}=claves();
 if(falta.length){Promise.all(falta.map(baja)).then(r=>otra(r,cb));return false}
 const lista={},giro=new Map();   // por tipo y variante: losetas; giro de cada loseta
 IS.tierra.forEach((T,i)=>{const h=G.hx[i],k=T&&h&&TA(h.t)&&key(i);if(k){(lista[k]||(lista[k]=[])).push(T);giro.set(T,new THREE.Matrix4().makeRotationY(r[i]*Math.PI/3))}});
 const im=[],grp=new Map();   // ovejas, horno, mina y desierto quedan solos: c_colonos3d_vida.js los anima por loseta
 Object.keys(lista).forEach(k=>{const Ts=lista[k];T0[k].forEach(e=>{const gk=/oveja|horno|mina|^desierto/.test(e.nm||'')?{}:e.geo.uuid+'|'+e.mat.uuid;let g=grp.get(gk);if(!g)grp.set(gk,g={e,seg:[],n:0});
  g.seg.push({Ts,R:Ts.map(T=>giro.get(T)),L:e.L,a:g.n});g.n+=Ts.length*e.L.length})});
 grp.forEach(({e,seg,n})=>{const m=new THREE.InstancedMesh(e.geo,e.mat,n);m.castShadow=!MOVC||SOMB.test(e.nm||'');m.receiveShadow=true;m.frustumCulled=false;
  m.userData.e=e;m.userData.seg=seg;m.userData.Ts=seg[0].Ts;m.userData.R=seg[0].R;for(let j=0;j<n;j++)m.setColorAt(j,C.setScalar(1));IS.g.add(m);im.push(m)});
 IS.tierra.forEach(T=>{if(!T||!TA(G.hx[IS.tierra.indexOf(T)].t))return;const m=T.g.children[0],h=G.hx[IS.tierra.indexOf(T)];   // la niebla se queda de código
  m.geometry.dispose();const e0=T0[key(IS.tierra.indexOf(T))];m.geometry=h&&h.n?disco(e0.top):new THREE.BufferGeometry();T.top=e0.top+.02+FLOTA;m.castShadow=true;
  if(T.g.children[1]){T.g.children[1].scale.setScalar(.82);T.g.children[1].position.y=T.g.children[1].userData.y1=T.top+.001}
  const km=T.mat,ref=[];im.forEach(x=>x.userData.seg.forEach(q=>{const j=q.Ts.indexOf(T);if(j>=0)ref.push([x,q.a+j*q.L.length,q.L.length])}));
  T.mat={k:km,color:{setScalar(v){km.color.setScalar(v);C.setScalar(v);ref.forEach(([x,a,n])=>{for(let j=a;j<a+n;j++)x.setColorAt(j,C);x.instanceColor.needsUpdate=true})}}}});
 IS.alto=im;sync(IS);if(window.CO3V)CO3V.pon(IS);if(window.CO3L)CO3L.pon(IS,G);return true}
function sync(IS){if(!IS||!IS.alto)return;IS.alto.forEach(m=>{m.userData.seg.forEach(({Ts,R,L,a})=>{const n=L.length;Ts.forEach((T,t)=>{T.g.updateMatrix();M2.multiplyMatrices(T.g.matrix,R[t]);for(let j=0;j<n;j++)m.setMatrixAt(a+t*n+j,M.multiplyMatrices(M2,L[j]))})});m.instanceMatrix.needsUpdate=true})}
// LOD (c_lod.js): de lejos, cada adorno con ~1/4 de sus triángulos (error 2.5%) (mismo look: solo otro índice). Eran 60% de la GPU de la isla y de su sombra.
// lod(IS,on) cada cuadro: cambia cuando toca o cuando llega un índice simple; true si cambió algo (repintar sombra)
const RX=new WeakMap();let nuevo=false;   // por posición (las copias del viento la comparten): F el índice original, L el simple
function lod(IS,on){if(!window.LOD||!IS||!IS.alto)return false;if(on===IS.lodOn&&!nuevo)return false;IS.lodOn=on;nuevo=false;let ya=false;
 IS.alto.forEach(m=>{const g=m.geometry,p=g.attributes.position;if(!p)return;let x=RX.get(p);if(!x){RX.set(p,x={F:g.index,L:null});LOD.pide(g,{r:.2,e:.025}).then(ix=>{x.L=ix;if(ix)nuevo=true})}
  const ix=on&&x.L?x.L:x.F;if(g.index!==ix){g.setIndex(ix);ya=true}});return ya}
window.CO3A={on,pon,sync,baja,lod};
})();

// c_colonos3d.js — CO3: Colonos en 3D. La isla (CO3K) sobre su mesa rectangular dentro de la casa (FONDO), con los rivales sentados en los lados
// largos y la cabecera (MPJ, con sus cartas reales en las manos); tú eres la cámara, en el lado corto de enfrente. Misma API que CO2 (c_colonos2d.js):
// COU y COFX la usan sin saber cuál es (COB()). Pellizco o rueda acercan, arrastrar mueve (no gira), Arriba = vista desde arriba (MCAM.boton).
// Tirada: los dados salen del lugar de quien tira y se quedan en el fieltro; los terrenos que pagan (y sus piezas) se levantan y los demás se apagan.
// 2D/3D: co3Toggle() (se guarda en co_3d). Sin WebGL se queda el 2D. Extra: seat(k,cabeza) → dónde está un rival en pantalla; dados(a,b,k).
(function(){
if(typeof THREE==='undefined'||!window.COLD||!window.CO3K||!window.CO2){console.warn('Colonos 3D: falta Three.js, colonos_data.js, c_colonos3d_kit.js o c_colonos2d.js');return}
const D=COLD,K=CO3K,v3=(x,y,z)=>new THREE.Vector3(x,y,z),HS=.62,YT=K.TOP*HS,EL=.86,ELA=1.48,KMAX=3.2,PI=Math.PI,DS=.34;
const RMo=()=>typeof RM!=='undefined'?!!RM:matchMedia('(prefers-reduced-motion:reduce)').matches;
const lsG=k=>{try{return localStorage.getItem(k)}catch(e){return null}},lsS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
const pc=k=>D.PCOL[k%D.PCOL.length],CS=()=>(window.MESA&&MESA.CASA_S)||2.74,sfx_=k=>{if(typeof sfx=='function')try{sfx(k)}catch(e){}},snd=(k,o)=>{if(window.COSND)COSND.p(k,o);else sfx_('tick')};   // sonido justo cuando cae (COSND)
const ALTO=()=>!!window.coCal&&coCal()!=='medio'&&!RMo();   // en Alto la cámara tiene peso: resorte, inercia al soltar, pulso de mano y sacudida al caer algo
let sala0=null,quiere=lsG('co_3d')!=='0',ok=true,ready=false,shown=false,R,SC,CA,root,cv,shR=false,fz=0,W=0,H=0,sun,lastNow=0;
let IS=null,mesa=null,tbl=null,bkey='',G0=null,me0=-1,ins={t:0,r:0,b:0,l:0},spots=null,spKey='',spG=null,dirty=4,rollT=-1e9,rollS=0,arr=false;
let islaN='',orb=false,rob=null,robAt=-1,pir=null,pirAt=-1,hx=5,hz=6,BOX=[],BOXI=[],drag=null,pinch=null,pzN=0,szOk=false;
const piezas=new Map(),anim=[],dados=[],ptr=new Map(),ray=new THREE.Raycaster(),P2=new THREE.Vector2(),PL=new THREE.Plane(v3(0,1,0),-YT),TMP=v3(0,0,0),QT=new THREE.Quaternion();
const VW={x:0,z:0,k:1,e:EL,a:0},VT={x:0,z:0,k:1,e:EL,a:0},FC={k:'',d:16,ox:0,oy:0},VV={x:0,z:0,k:0,e:0,a:0},IN={x:0,z:0,e:0,a:0,on:false},SH={t:0,amp:0};let lastV=null;
const MS={peg:new THREE.MeshBasicMaterial({color:'#FDF6E9',transparent:true,opacity:.88,depthWrite:false}),on:new THREE.MeshBasicMaterial({color:'#C2512A'})},GH=new Map();
const ghost=m=>{let g=GH.get(m);if(!g){g=m.clone();g.transparent=true;g.opacity=.6;g.depthWrite=false;GH.set(m,g)}return g};
// grado cálido como colonos_gen.py: cielo tibio y menor, sol más cálido y fuerte, relleno frío débil (más contraste)
const GR={cielo:0xf6e4cc,h:.8,sol:0xffd9a8,s:3.2,f:.3};
// ---------- escena ----------
function init(){if(ready)return ok;ready=true;
 try{const r0=window.FONDO?FONDO.R('colonos'):null;shR=!!r0;R=r0||new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){console.warn('Colonos 3D:',e);return ok=false}
 if(!shR){R.setPixelRatio(Math.min(devicePixelRatio||1,1.5));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.autoClear=false}
 SC=new THREE.Scene();CA=new THREE.PerspectiveCamera(34,1,.12,160);SC.add(CA);
 const hl=new THREE.HemisphereLight(GR.cielo,0x2e2014,GR.h);SC.add(hl);
 sun=new THREE.DirectionalLight(GR.sol,GR.s);sun.position.set(-9,8,6);sun.castShadow=true;shSz();sun.shadow.bias=-.0006;sun.shadow.normalBias=.02;SC.add(sun);SC.add(sun.target);
 const fill=new THREE.DirectionalLight(0xc4d4ee,GR.f);fill.position.set(7,6,-5);SC.add(fill);[hl,sun,fill].forEach(l=>l.layers.enableAll());
 root=document.createElement('div');root.id='co3root';root.className='co3-capa';root.setAttribute('aria-hidden','true');document.body.appendChild(root);cv=R.domElement;if(!shR)root.appendChild(cv);
 root.addEventListener('pointerdown',down);addEventListener('pointermove',move);addEventListener('pointerup',up);addEventListener('pointercancel',up);root.addEventListener('contextmenu',e=>e.preventDefault());
 root.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.clientX,e.clientY,VT.k*Math.exp(-e.deltaY*.0016))},{passive:false});
 if(window.CO3G)CO3G.carga().then(ok=>{if(ok)kit()});requestAnimationFrame(loop);return true}
const nSeats=()=>{const n=G0?G0.players.length:4;return me0>=0?n-1:n};
const seatDe=k=>{const n=G0.players.length;return me0>=0?((k-me0)%n+n)%n:k+1};   // 0 = tú (sin personaje)
const wx=p=>(p.x-IS.c[0])*HS,wz=p=>(p.y-IS.c[1])*HS;
function arma(G){const nav=(G.ex||[]).includes('nav'),key=G.hx.map(h=>h.q+','+h.r+(nav?'':','+h.t+','+h.n)).join(';')+(nav?G.esc:'')+'|'+G.ports.map(p=>p.e+':'+p.r).join(',')+'|'+nSeats();if(key===bkey)return;bkey=key;islaN=key;orb=false;
 if(window.MPJ)MPJ.suelta();if(tbl){SC.remove(tbl);if(IS)IS.tierra.forEach(T=>T&&T.g.children[0].geometry.dispose())}
 tbl=new THREE.Group();SC.add(tbl);IS=K.isla(G);IS.g.scale.setScalar(HS);tbl.add(IS.g);IS.tierra.forEach(T=>{if(T){T.x0=T.g.position.x;T.base=1}});if(window.CO3A){const re=()=>{if(IS&&G0&&CO3A.pon(IS,G0,re))dirty=4};CO3A.pon(IS,G,re)}
 const ax=Math.max(...IS.box.map(p=>Math.abs(p[0])))*HS,az=Math.max(...IS.box.map(p=>Math.abs(p[1])))*HS;hx=Math.max(4.2,ax+.75);hz=Math.max(hx+1,az+1.5);
 mesa=K.mesa(hx,hz,nSeats());tbl.add(mesa.g);if(window.CO3T)CO3T.pon(IS,mesa,G,()=>{dirty=4});if(window.CO3B)CO3B.pon(IS,hz,HS);
 BOXI=[];IS.box.forEach(p=>BOXI.push(v3(p[0]*HS,0,p[1]*HS),v3(p[0]*HS,YT+.25,p[1]*HS)));casaModo();
 const sc=sun.shadow.camera,m=Math.max(ax,az)+1.1;   // solo la isla con su marco y puertos: más resolución útil (A8)
 Object.assign(sc,{left:-m,right:m,top:m,bottom:-m,near:1,far:60});sc.updateProjectionMatrix();
 piezas.forEach(p=>p.parent&&p.parent.remove(p));piezas.clear();rob=null;robAt=-1;spKey='';spG=null;dados.length=0;anim.forEach(a=>{const o=a.o;if(a.ty=='isla'||a.ty=='onda'){o.position.y=0;o.scale.y=1}if(a.ty=='ficha'){o.visible=true;o.position.y=o.userData.y1??a.y1}});anim.length=0;pzN=0;FC.k=FD.k='';dirty=6;
 VT.x=VT.z=VT.a=0;VT.k=1;Object.assign(VW,VT)}
// k: tamaño de las personas (el de la casa)
function casaModo(){if(!mesa)return;mesa.escala((fz||CS())*((window.FONDO&&FONDO.MII)||1));
 BOX=BOXI;FC.k=FD.k='';dirty=4}
// ---------- cámara: encaja la isla en el hueco que deja la interfaz ----------
const FD={k:'',m:new Map()};
function fit(e,ya){ya=ya||0;const key=W+'x'+H+'|'+ins.t+','+ins.r+','+ins.b+','+ins.l+'|'+e.toFixed(3)+'|'+ya.toFixed(3)+'|'+bkey.length+'|'+(ins.ok||'');if(FC.k===key)return FC;
 const aw=Math.max(80,W-ins.l-ins.r),ah=Math.max(80,H-ins.t-ins.b),fx=ins.l+aw/2,fy=ins.t+ah/2;CA.aspect=W/Math.max(1,H);CA.clearViewOffset();
 // la distancia no depende del giro (la mayor de 12 giros): girar ya no acerca y aleja la isla
 const ext=(y,d)=>{CA.position.set(Math.sin(y)*Math.cos(e)*d,Math.sin(e)*d,Math.cos(y)*Math.cos(e)*d);CA.lookAt(0,0,0);CA.updateMatrixWorld();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;BOX.forEach(p=>{TMP.copy(p).project(CA);x0=Math.min(x0,TMP.x);x1=Math.max(x1,TMP.x);y0=Math.min(y0,TMP.y);y1=Math.max(y1,TMP.y)});return [x0,x1,y0,y1]};
 // la distancia solo depende de la inclinación: se calcula en una rejilla de e (paso .02) y se interpola. Antes eran 72 proyecciones de la isla en cada cuadro al girar o inclinar: tirones al mover la cámara
 const DK=key.split('|').filter((_,i)=>i!=2&&i!=3).join('|');if(FD.k!==DK){FD.k=DK;FD.m.clear()}
 const dE=E=>{const q=Math.round(E*50);let v=FD.m.get(q);if(v==null){v=0;const e1=q/50,ex=(y,dd)=>{CA.position.set(Math.sin(y)*Math.cos(e1)*dd,Math.sin(e1)*dd,Math.cos(y)*Math.cos(e1)*dd);CA.lookAt(0,0,0);CA.updateMatrixWorld();let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;BOX.forEach(p=>{TMP.copy(p).project(CA);x0=Math.min(x0,TMP.x);x1=Math.max(x1,TMP.x);y0=Math.min(y0,TMP.y);y1=Math.max(y1,TMP.y)});return [x0,x1,y0,y1]};
  for(const j of (G0&&(G0.ex||[]).includes('nav')?[0,6]:[0,1,2,3,4,5,6,7,8,9,10,11])){let dj=16;   /* Navegantes: tablero largo, solo de frente */for(let it=0;it<6;it++){const b=ex(j*PI/6,dj);dj*=Math.max((b[1]-b[0])*W/2/aw,(b[3]-b[2])*H/2/ah)*1.02}v=Math.max(v,dj)}FD.m.set(q,v)}return v};
 const e0=Math.floor(e*50)/50,fr=(e-e0)*50;let d=dE(e0)*(1-fr)+(fr>1e-6?dE(e0+.02)*fr:0),cx=0,cy=0;
 {const b=ext(ya,d);cx=(b[0]+b[1])/2;cy=(b[2]+b[3])/2}
 let ox=fx-(W/2+cx*W/2),oy=fy-(H/2-cy*H/2);if(ins.ob&&ins.ob.length){const r=libraRef(key.split('|').filter((_,i)=>i!=2&&i!=3).join('|'));if(r){d/=r.s;const c=caja(proy(e,ya,d));ox=r.X-c.mx;oy=r.Y-c.my}}
 return Object.assign(FC,{k:key,d,ox,oy})}
// con paneles: la isla tan grande como quepa sin que su tierra quede bajo un panel (el agua de la orilla sí puede)
const LR={k:'',r:null};
function libraRef(k){if(LR.k===k)return LR.r;LR.k=k;let d=16;for(let it=0;it<7;it++){const b=caja(proy(EL,0,d));d*=Math.max(b.w/Math.max(80,W-ins.l-ins.r),b.h/Math.max(80,H-ins.t-ins.b))*1.02}
 const fx=ins.l+(W-ins.l-ins.r)/2,fy=ins.t+(H-ins.t-ins.b)/2;LR.r=libra(EL,0,d,fx,fy);return LR.r}
function proy(e,ya,d){CA.position.set(Math.sin(ya)*Math.cos(e)*d,Math.sin(e)*d,Math.cos(ya)*Math.cos(e)*d);CA.lookAt(0,0,0);CA.updateMatrixWorld();return BOX.map(p=>{TMP.copy(p).project(CA);return [(TMP.x+1)/2*W,(1-TMP.y)/2*H]})}
function caja(P){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;P.forEach(p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])});return {mx:(x0+x1)/2,my:(y0+y1)/2,w:x1-x0,h:y1-y0}}
function casco(P){P=P.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),lo=[],up=[];
 for(const p of P){while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],p)<=0)lo.pop();lo.push(p)}
 for(let i=P.length-1;i>=0;i--){const p=P[i];while(up.length>1&&cr(up[up.length-2],up[up.length-1],p)<=0)up.pop();up.push(p)}lo.pop();up.pop();return lo.concat(up)}
function libra(e,ya,d,fx,fy){const P=proy(e,ya,d),b=caja(P),Q=casco(P).map(p=>[p[0]-b.mx,p[1]-b.my]),A=[ins.l,ins.t,W-ins.r,H-ins.b],OB=ins.ob;
 const den=(h,x,y)=>h.every((a,i)=>{const c=h[(i+1)%h.length];return (c[0]-a[0])*(y-a[1])-(c[1]-a[1])*(x-a[0])>=0});
 const choca=(s,X,Y)=>{const h=Q.map(p=>[X+p[0]*s*.9,Y+p[1]*s*.9]);return OB.some(r=>h.some((a,i)=>{const c=h[(i+1)%h.length];for(let k=0;k<8;k++){const x=a[0]+(c[0]-a[0])*k/8,y=a[1]+(c[1]-a[1])*k/8;if(x>r[0]&&x<r[2]&&y>r[1]&&y<r[3])return true}return false})||[[r[0],r[1]],[r[2],r[1]],[r[0],r[3]],[r[2],r[3]]].some(c=>den(h,c[0],c[1])))};
 for(let s=1.08;s>=.55;s-=.02){const hw=b.w*s*.47,hh=b.h*s*.47,xa=A[0]+hw,xb=A[2]-hw,ya0=A[1]+hh,yb=A[3]-hh;if(xa>xb+1||ya0>yb+1)continue;let mejor=null,dm=1e9;
  for(let i=0;i<=10;i++)for(let j=0;j<=8;j++){const X=xa+(xb-xa)*i/10,Y=ya0+(yb-ya0)*j/8,dd=(X-fx)**2+(Y-fy)**2;if(dd<dm&&!choca(s,X,Y)){dm=dd;mejor=[X,Y]}}
  if(mejor){const d2=d/s,c=caja(proy(e,ya,d2));return {d:d2,ox:mejor[0]-c.mx,oy:mejor[1]-c.my,s,X:mejor[0],Y:mejor[1]}}}
 return null}
function place(v){const ya=v.a||0,f=fit(v.e,ya),d=f.d/v.k;CA.position.set(v.x+Math.sin(ya)*Math.cos(v.e)*d,Math.sin(v.e)*d,v.z+Math.cos(ya)*Math.cos(v.e)*d);CA.lookAt(v.x,0,v.z);CA.setViewOffset(W,H,-f.ox,-f.oy,W,H);CA.updateMatrixWorld()}
function camStep(dt,now){const CH=['x','z','k','e','a'],al=ALTO(),ag=drag||pinch;if(orb){if(ag||(G0&&G0.phase!=='final'))orb=false;else VT.a+=dt*1.4e-4}   // gana: vuelta completa en ~45 s
 if(al){if(IN.on&&!ag){const f=Math.exp(-dt/300);['x','z','a','e'].forEach(c=>{VT[c]+=IN[c]*dt;IN[c]*=f});VT.e=Math.max(.6,Math.min(ELA,VT.e));clampT();if(Math.abs(IN.a)+Math.abs(IN.e)+Math.abs(IN.x)+Math.abs(IN.z)<3e-5)IN.on=false}
  const w=ag?.03:.0115,z=ag?.92:.82;let t=dt;while(t>0){const h=Math.min(t,16);t-=h;CH.forEach(c=>{VV[c]+=(w*w*(VT[c]-VW[c])-2*z*w*VV[c])*h;VW[c]+=VV[c]*h})}}   // resorte con un poco de rebote
 else{const a=ag?1:1-Math.exp(-dt/110);CH.forEach(c=>{VW[c]+=(VT[c]-VW[c])*a;VV[c]=0})}
 place(VW);if(al)vida(now);if(now<vHasta)dirty=Math.max(dirty,1)}
// pulso de mano (muy leve) y sacudida corta cuando algo cae en la mesa
function vida(now){const s=SH.amp*Math.max(0,1-(now-SH.t)/420);CA.rotateX(Math.sin(now*.00071)*.0016+Math.sin(now*.0019)*.0006+(s?Math.sin(now*.085)*s:0));CA.rotateY(Math.sin(now*.00053+1)*.002+(s?Math.cos(now*.11)*s*.6:0));CA.updateMatrixWorld()}
// cambio 2D/3D: el plano es la isla vista desde arriba; la cámara baja desde ahí (Medio rápido, Alto con resorte, Ultra gira, cae de lejos, ola y sacudida)
let vHasta=0;const UL=()=>!!window.coUltra&&coUltra(),VAH=()=>Math.round(VW.a/(2*PI))*2*PI;
function vuelo(){if(RMo())return;const cu=document.getElementById('cort');if(cu&&cu.classList.contains('on')&&!cu.classList.contains('sale')){const a0=VAH();Object.assign(VW,{x:0,z:0,k:1,e:ELA,a:a0});Object.assign(VT,VW);['x','z','k','e','a'].forEach(c=>VV[c]=0);dirty=Math.max(dirty,6);const t0=performance.now(),w=()=>{if(!shown)return;if(cu.classList.contains('on')&&!cu.classList.contains('sale')&&performance.now()-t0<4000)return requestAnimationFrame(w);vuelo0()};return requestAnimationFrame(w)}vuelo0()}
function vuelo0(){const u=UL(),al=ALTO(),a0=VAH();VT.k=1;VT.x=VT.z=0;VT.a=a0;VT.e=arr?ELA:EL;IN.on=false;Object.assign(VW,{x:0,z:0,k:1,e:ELA,a:a0});['x','z','k','e','a'].forEach(c=>VV[c]=0);
 if(al){VW.k=u?.7:.86;VW.a=a0+(u?-1.25:-.3);VV.e=u?.0006:0}const now=performance.now();vHasta=now+(u?1500:al?1000:450);dirty=Math.max(dirty,6);
 if(u){if(IS&&IS.tierra){const L=IS.tierra.filter(T=>T&&!anim.some(a=>a.o===T.g)).map(T=>({T,d:Math.hypot(T.g.position.x,T.g.position.z)}));L.forEach(o=>anim.push({ty:'onda',o:o.T.g,t0:now+380+o.d*55,dur:520}))}setTimeout(()=>{if(shown)sacude(.009)},560)}}
function sacude(a){if(!ALTO())return;const now=performance.now();SH.amp=Math.max(a,SH.amp*Math.max(0,1-(now-SH.t)/420));SH.t=now}
function mide(){const t=performance.now(),v={t,x:VT.x,z:VT.z,a:VT.a,e:VT.e};if(lastV){const dt=t-lastV.t;if(dt<4)return;['x','z','a','e'].forEach(c=>{IN[c]=IN[c]*.4+.6*(VT[c]-lastV[c])/dt})}lastV=v}
function suelo(x,y,v){place(v);P2.set(x/W*2-1,-(y/H)*2+1);ray.setFromCamera(P2,CA);const p=ray.ray.intersectPlane(PL,v3(0,0,0));place(VW);return p}
function scr(p){TMP.copy(p).project(CA);return {x:(TMP.x+1)/2*W,y:(1-TMP.y)/2*H}}
function clampT(){const m=1-1/VT.k,mx=hx*m,mz=hz*.85*m;VT.x=Math.max(-mx,Math.min(mx,VT.x));VT.z=Math.max(-mz,Math.min(mz,VT.z))}
function zoomAt(x,y,k1){if(!shown||!IS)return;k1=Math.max(1,Math.min(KMAX,k1));if(Math.abs(k1-VT.k)<1e-4)return;const v0=Object.assign({},VT),a=suelo(x,y,v0);VT.k=k1;const b=suelo(x,y,VT);
 if(a&&b){VT.x+=a.x-b.x;VT.z+=a.z-b.z}clampT();if(k1===1){VT.x=VT.z=0}}
function down(e){if(!shown||!IS)return;ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});if(window.TOQ)TOQ.pon(e);try{root.setPointerCapture(e.pointerId)}catch(_){}IN.on=false;IN.x=IN.z=IN.a=IN.e=0;lastV=null;
 if(ptr.size==1){Object.assign(VW,VT);drag={x:e.clientX,y:e.clientY,v:Object.assign({},VT),p:suelo(e.clientX,e.clientY,VT),mv:false,dedo:e.pointerType==='touch',orb:e.button===1||e.button===2||e.shiftKey||e.altKey}}   // botón derecho/medio o Mayús: girar con cualquier zoom
 if(ptr.size==2){const[a,b]=[...ptr.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y)||1,g:Math.atan2(b.y-a.y,b.x-a.x),mx:(a.x+b.x)/2,my:(a.y+b.y)/2,ang:0,dd:0,dy:0,mv:0,modo:null,rot:false};drag=null}}
// el dedo se aplica en loop() una vez por cuadro, donde iba a esa hora (c_toque.js): sin esto en el iPhone la cámara avanzaba a saltos
let tq=false;function move(e){if(!ptr.has(e.pointerId))return;if(!window.TOQ){ptr.set(e.pointerId,{x:e.clientX,y:e.clientY});return mueve()}TOQ.pon(e);tq=true}
function toques(now){if(!tq)return;ptr.forEach((_,id)=>{const p=TOQ.en(id,now);if(p)ptr.set(id,p)});mueve();tq=ptr.size>0&&TOQ.falta(now)}
function mueve(){const q0=ptr.values().next().value;if(!q0)return;
 if(pinch&&ptr.size>=2){pellizco(...ptr.values());return}
 if(drag){const dx=q0.x-drag.x,dy=q0.y-drag.y;if(!drag.mv&&Math.hypot(dx,dy)>(drag.dedo?14:8))drag.mv=true;   // el dedo tiembla más que el mouse
  if(drag.mv&&(drag.orb||VT.k<=1.001)){VT.a=drag.v.a-dx*.009;VT.e=Math.max(.6,Math.min(ELA,drag.v.e+dy*.004));mide()}   // sin zoom (o botón derecho): girar e inclinar
  else if(drag.mv&&drag.p){const q=suelo(q0.x,q0.y,drag.v);if(q){VT.x=drag.v.x-(q.x-drag.p.x);VT.z=drag.v.z-(q.z-drag.p.z);clampT();mide()}}}}
// dos dedos, paso a paso: primero se decide el gesto (como en un mapa) para que no se mezclen.
// Subirlos o bajarlos juntos, lado a lado, inclina; si no, pellizcar acerca, moverlos juntos arrastra y girarlos gira
// (el giro solo empieza pasado un ángulo claro, así acercar no tuerce la mesa). El punto entre los dedos se queda bajo los dedos.
function pellizco(a,b){const P=pinch,d=Math.hypot(a.x-b.x,a.y-b.y)||1,g=Math.atan2(b.y-a.y,b.x-a.x),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,
  dg=((g-P.g+3*PI)%(2*PI))-PI,dd=Math.log(d/P.d),ddy=my-P.my;P.ang+=dg;
 if(!P.modo){P.dd+=dd;P.dy+=ddy;P.mv+=Math.hypot(mx-P.mx,ddy);
  if(Math.abs(P.dy)>22&&Math.abs(P.dd)<.1&&Math.abs(P.ang)<.14&&Math.abs(a.x-b.x)>Math.abs(a.y-b.y)*1.2)P.modo='inc';
  else if(Math.abs(P.dd)>.05||Math.abs(P.ang)>.14||P.mv>24)P.modo='mapa'}
 if(P.modo=='inc')VT.e=Math.max(.6,Math.min(ELA,VT.e+ddy*.005));
 else if(P.modo=='mapa'){if(!P.rot&&Math.abs(P.ang)>.26)P.rot=true;const g0=suelo(P.mx,P.my,VT);VT.k=Math.max(1,Math.min(KMAX,VT.k*Math.exp(dd)));if(P.rot)VT.a+=dg;   // como Google Maps: el tablero gira con los dedos
  const g1=suelo(mx,my,VT);if(g0&&g1){VT.x+=g0.x-g1.x;VT.z+=g0.z-g1.z}clampT();if(VT.k<=1.001){VT.k=1;VT.x=VT.z=0}}
 P.d=d;P.g=g;P.mx=mx;P.my=my;if(P.modo)mide()}
function up(e){if(!ptr.has(e.pointerId))return;if(window.TOQ){const f=TOQ.fin(e.pointerId);if(f&&(drag||pinch)){ptr.set(e.pointerId,f);mueve()}TOQ.quita(e.pointerId)}ptr.delete(e.pointerId);
 if(ptr.size==1&&pinch){const[q]=[...ptr.values()];drag={x:q.x,y:q.y,v:Object.assign({},VT),p:suelo(q.x,q.y,VT),mv:true,dedo:true,orb:false}}   // al soltar un dedo, el otro sigue desde donde está, sin saltar
 if(ptr.size<2)pinch=null;if(!ptr.size){const fr=lastV&&performance.now()-lastV.t<90;IN.on=fr&&ALTO();if(IN.on){const L=.004;IN.a=Math.max(-L,Math.min(L,IN.a));IN.e=Math.max(-L/2,Math.min(L/2,IN.e))}}if(!ptr.size&&drag){const d=drag;drag=null;if(!d.mv)tap(e.clientX,e.clientY,d.dedo)}}
// tocar cerca de un lugar válido lo elige: el más cercano en pantalla (los puntitos flotan sobre la esquina)
function spotW(w,id){const g=D.geo(G0.hx),e='cbm'.includes(w),p=w=='h'?g.H[id]:e?g.E[id]:g.V[id];return p&&v3(wx(p),w=='b'||w=='m'||w=='h'&&G0.hx[id].t===D.MAR?YW:w=='h'||e?YT:YT+.22,wz(p))}
function pxHex(){const a=scr(v3(0,YT,0)),b=scr(v3(HS,YT,0));return Math.hypot(a.x-b.x,a.y-b.y)||1}
function tap(x,y,dedo){if(!spots||!G0||!IS)return;let best=-1,bd=1e9;spots.L.forEach(id=>{const p=spotW(spots.w,id);if(!p)return;const s=scr(p),d=Math.hypot(s.x-x,s.y-y);if(d<bd){bd=d;best=id}});
 const lim=Math.max(dedo?44:30,pxHex()*(spots.w=='h'?.95:.55));if(best>=0&&bd<=lim&&CO2.onTap)CO2.onTap(spots.w,best)}
// ---------- piezas: caminos, poblados, ciudades y ladrón; lo nuevo cae ----------
function cae(p,dl,w,st){if(RMo())return;const t0=performance.now()+(dl||0),s=p.scale.clone();
 if(w==='c'){p.scale.x=.001;const m=p.position.clone();if(st){p.position.x=st.x;p.position.z=st.z}anim.push({ty:'crece',o:p,t0,dur:260,s,pol:1,a:st,m});return}   // el camino crece desde el extremo que ya era tuyo
 if(w==='uc'){p.scale.setScalar(.001);anim.push({ty:'brota',o:p,t0:t0+170,dur:560,s,pol:1});return}   // la ciudad brota donde se hundió el poblado
 const y1=p.position.y;p.position.y=y1+1.6;anim.push({ty:'cae',o:p,t0,dur:680,y0:y1+1.6,y1,s,pol:1,w})}   // poblado y ciudad caen, se aplastan y rebotan
// barco y pirata navegan: giran hacia donde van, se mecen y llegan con el giro final (r1); r0 = giro de salida
function navega(o,a,b,r1,r0){for(let q=anim.length-1;q>=0;q--)if(anim[q].o===o)anim.splice(q,1);r0=r0??o.rotation.y;const nr=(r,t)=>{while(r-t>PI/2)r-=PI;while(t-r>PI/2)r+=PI;return r};r1=nr(r1,r0);o.rotation.y=r0;o.position.copy(a);anim.push({ty:'navega',o,t0:performance.now(),dur:Math.min(1400,700+a.distanceTo(b)*160),a,b,r0,r1})}
// polvo al asentar: un aro que se abre y bolitas que salen rodando
function polvo(x,z,r){if(RMo()||!tbl)return;const m=new THREE.Mesh(CO3.GR||(CO3.GR=new THREE.RingGeometry(.72,1,36)),new THREE.MeshBasicMaterial({color:'#F4E6CC',transparent:true,opacity:.5,depthWrite:false}));
 m.rotation.x=-PI/2;m.position.set(x,YT+.015,z);m.scale.setScalar(.05);tbl.add(m);const sp=[];
 for(let i=0;i<7;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:luz(),color:'#E2D0AE',transparent:true,opacity:.7,depthWrite:false})),an=i/7*PI*2+Math.random()*.6;s.userData={dx:Math.cos(an),dz:Math.sin(an),v:.55+Math.random()*.45};s.position.set(x,YT+.04,z);s.scale.setScalar(.06);tbl.add(s);sp.push(s)}
 anim.push({ty:'polvo',o:m,t0:performance.now(),dur:600,r,sp,x,z,fin:()=>{[m,...sp].forEach(o=>{tbl&&tbl.remove(o);o.material.dispose()})}})}
// el camino más largo de k (vértices en orden) para que el destello lo recorra
function ruta(G,k,g){let best=[];const used=new Set(),path=[],go=v=>{path.push(v);if(path.length>best.length)best=path.slice();
 if(path.length<2||!(G.vo[v]>=0&&G.vo[v]!==k))for(const e of g.V[v].e){if(G.eo[e]!==k||used.has(e))continue;const E=g.E[e];used.add(e);go(E.v[0]===v?E.v[1]:E.v[0]);used.delete(e)}path.pop()};
 const ends=new Set();G.eo.forEach((o,e)=>{if(o===k)g.E[e].v.forEach(v=>ends.add(v))});ends.forEach(go);return best}
// ruta más larga: una luz recorre los caminos; ejército: se enciende sobre cada pieza tuya, una tras otra (900 ms)
function destello(k,t){if(!G0||!IS||RMo()||!tbl)return;const G=G0,g=D.geo(G.hx);let p=[];
 if(t==='ruta')p=ruta(G,k,g).map(v=>v3(wx(g.V[v]),YT+.14,wz(g.V[v])));else{G.vo.forEach((o,v)=>{if(o===k)p.push(v3(wx(g.V[v]),YT+.32*HS,wz(g.V[v])))});p.sort((a,b)=>Math.atan2(a.z,a.x)-Math.atan2(b.z,b.x))}
 if(p.length<(t==='ruta'?2:1))return;const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:luz(),color:'#FFE0A6',blending:THREE.AdditiveBlending,transparent:true,opacity:0,depthWrite:false}));sp.scale.setScalar(.01);tbl.add(sp);
 anim.push({ty:'dest',o:sp,t0:performance.now(),dur:900,p,c:t==='ruta',fin:()=>{tbl&&tbl.remove(sp);sp.material.dispose()}})}
// A5: la isla sale del mar en espiral desde el centro (35 ms entre losetas), caen las fichas de número y al final los puertos. Una vez por partida.
function sale(G){const k='co_isla',q=/[?&]isla\b/.test(location.search);let ya='';try{ya=sessionStorage.getItem(k)}catch(e){}
 if(RMo()||!IS||(!q&&(ya===islaN||G.vo.some(v=>v>=0)||(G.stats&&G.stats.dice||[]).some(n=>n))))return;try{sessionStorage.setItem(k,islaN)}catch(e){}
 const g=D.geo(G.hx),L=[];IS.tierra.forEach((T,i)=>{if(T){const h=g.H[i],x=h.x-IS.c[0],z=h.y-IS.c[1];L.push({T,d:Math.round(Math.hypot(x,z)/1.6),a:(Math.atan2(z,x)+2*PI)%(2*PI)})}});
 L.sort((p,q)=>p.d-q.d||p.a-q.a);const t0=performance.now()+250;
 L.forEach((o,j)=>{const T=o.T;T.g.position.y=-.7;anim.push({ty:'isla',o:T.g,t0:t0+j*35,dur:560});
  const n=T.g.children[1];if(n&&n.isMesh&&n.geometry.type==='CircleGeometry'){n.visible=false;n.userData.y1=n.userData.y1??n.position.y;anim.push({ty:'ficha',o:n,t0:t0+L.length*35+260+j*35,dur:420,y1:n.userData.y1})}});
 const tp=t0+L.length*70+700;if(window.CO3PU&&CO3PU.entra)CO3PU.entra(tp,90);
 const pu=()=>IS&&IS.tablero&&IS.tablero.getObjectByName&&IS.tablero.getObjectByName('tb_puertos'),p0=pu();if(p0)p0.visible=false;
 setTimeout(()=>{const o=pu();
  if(o&&!RMo()){o.userData.y1=o.userData.y1??o.position.y;anim.push({ty:'ficha',o,t0:performance.now(),dur:520,y1:o.userData.y1,alt:.9})}snd('poblado')},Math.max(0,tp-performance.now()));
 setTimeout(()=>snd('camino'),250);dirty=6}
// A6: las piezas del ganador saltan en ola (dos pasadas) y la cámara gira despacio
function gana(k){if(!G0||!tbl||RMo())return;orb=true;const L=[];piezas.forEach(p=>{if(p.userData.k===k)L.push(p)});L.sort((a,b)=>Math.atan2(a.position.z,a.position.x)-Math.atan2(b.position.z,b.position.x));
 const t0=performance.now();[0,1500].forEach(w=>L.forEach((p,j)=>anim.push({ty:'brinco',o:p,t0:t0+w+j*70,dur:520,s:p.scale.clone()})))}
function tiembla(i){const T=IS&&IS.tierra[i];if(!T||RMo())return;anim.push({ty:'tile',o:T.g,t0:performance.now(),dur:460,x0:T.x0})}
const fantasma=m=>{m.traverse(o=>{if(o.isMesh){o.material=ghost(o.material);o.castShadow=false}});return m};
const nP=()=>window.CO3P&&CO3P.ok&&CO3P.on()?1:0,pzN0=(w,c)=>(nP()&&CO3P.pieza(w,c))||K.pieza(w,c);   // piezas nuevas (CO3P) o las del kit
// Navegantes: la loseta cuyo terreno cambió (niebla que se voltea, o partida nueva con la misma forma) se cambia sola, cayendo
function retile(G){if(!IS)return;let n=0;G.hx.forEach((h,i)=>{const T=IS.tierra[i];if(T?T.t===h.t&&T.n===h.n:h.t===D.MAR)return;
 if(T){if(T.niebla&&window.CO3N)CO3N.vete(T.g);else{IS.g.remove(T.g);T.g.children[0].geometry.dispose()}}const N=h.t===D.MAR?null:K.terreno(h,i);IS.tierra[i]=N;n++;if(!N)return;N.t=h.t;N.n=h.n;
 const p=D.geo(G.hx).H[i];N.g.position.set(p.x-IS.c[0],0,p.y-IS.c[1]);N.x0=N.g.position.x;N.base=1;IS.g.add(N.g);
 cae(N.g,550,'h');const fn=N.g.children[1];if(fn&&fn.isMesh&&fn.geometry.type==='CircleGeometry'&&!RMo()){fn.userData.y1=fn.userData.y1??fn.position.y;fn.visible=false;anim.push({ty:'ficha',o:fn,t0:performance.now()+1000,dur:420,y1:fn.userData.y1,fin(){fn.visible=true}})}});
 if(n&&window.CO3A){const re=()=>{if(IS&&G0&&CO3A.pon(IS,G0,re))dirty=4};CO3A.pon(IS,G,re)}if(n)dirty=4}
const YW=.125*HS;   // el agua (Z_AGUA de la isla): ahí flotan barcos y pirata
function pzSync(G,me){const g=D.geo(G.hx),vivo=new Set(),nuevas=pzN++>0;if((G.ex||[]).includes('nav'))retile(G);
 if(window.CO3P&&!CO3P.ok&&CO3P.on()){const pr=CO3P.baja();if(pr&&!pr._co){pr._co=1;pr.then(ok=>{if(ok&&G0&&IS){pzSync(G0,me0);spKey='';dirty=4}})}}   // las piezas de Blender llegan después: se cambian en su lugar
 G.eo.forEach((k,e)=>{if(k<0)return;const key='e'+e;vivo.add(key);let p=piezas.get(key);const p0=p;if(p&&p.userData.k===k&&p.userData.n===nP()&&p.userData.w===G.et[e])return;if(p)tbl.remove(p);
  const E=g.E[e],A=g.V[E.v[0]],B=g.V[E.v[1]],bt=G.et[e]=='b',own=v=>G.vo[v]===k||g.V[v].e.some(e2=>e2!==e&&G.eo[e2]===k),st=own(E.v[1])&&!own(E.v[0])?B:A;p=bt?K.piezaB(pc(k)):pzN0('c',pc(k));p.scale.setScalar(HS);p.position.set(wx(E),bt?YW:YT,wz(E));p.rotation.y=-Math.atan2(B.y-A.y,B.x-A.x);
  p.userData={k,e,n:nP(),w:G.et[e]};tbl.add(p);piezas.set(key,p);if(nuevas&&!(p0&&p0.userData.k===k))bt?((mv=>mv&&g.E[mv.de]&&!RMo()?navega(p,v3(wx(g.E[mv.de]),YW,wz(g.E[mv.de])),p.position.clone(),p.rotation.y,-Math.atan2(g.V[g.E[mv.de].v[1]].y-g.V[g.E[mv.de].v[0]].y,g.V[g.E[mv.de].v[1]].x-g.V[g.E[mv.de].v[0]].x)):cae(p,0,'b'))((G.log||[]).slice(-4).find(x=>x.t=='mueve'&&x.at===e))):cae(p,0,'c',v3(wx(st),YT,wz(st)))});
 G.vo.forEach((k,v)=>{if(k<0)return;const key='v'+v,t=G.vt[v]=='u'?'u':'p';vivo.add(key);let p=piezas.get(key);const p0=p;if(p&&p.userData.k===k&&p.userData.t===t&&p.userData.n===nP())return;
  const sube=nuevas&&p0&&p0.userData.k===k&&p0.userData.t==='p'&&t==='u'&&!RMo();if(p){if(sube){const o=p0;anim.push({ty:'hunde',o,t0:performance.now(),dur:240,s0:o.scale.clone(),y0:o.position.y,fin:()=>tbl&&tbl.remove(o)})}else tbl.remove(p)}   // el poblado se hunde
  p=pzN0(t,pc(k));p.scale.setScalar(HS*(t=='u'&&!nP()?1.05:1));p.position.set(wx(g.V[v]),YT,wz(g.V[v]));p.rotation.y=((v*37)%11-5)*.035;p.userData={k,t,v,n:nP()};tbl.add(p);piezas.set(key,p);if(sube)cae(p,0,'uc');else if(nuevas&&!(p0&&p0.userData.k===k&&p0.userData.t===t))cae(p)});
 piezas.forEach((p,key)=>{if(!vivo.has(key)){tbl.remove(p);piezas.delete(key)}});
 if(G.rob>=0&&G.hx[G.rob]){const h=g.H[G.rob],x=wx(h)+(G.hx[G.rob].n?-.5*HS:0),z=wz(h);if(!rob){rob=K.ladron();rob.scale.setScalar(HS);tbl.add(rob);robAt=-1}
  if(robAt!==G.rob){if(robAt>=0&&!RMo()){for(let q=anim.length-1;q>=0;q--)if(anim[q].o===rob)anim.splice(q,1);anim.push({ty:'salta',o:rob,t0:performance.now(),dur:980,a:rob.position.clone(),b:v3(x,YT,z),s:v3(HS,HS,HS),r0:rob.rotation.y,pol:1,h:G.rob})}else rob.position.set(x,YT,z);robAt=G.rob}rob.visible=true}
 else if(rob)rob.visible=false;
 if(G.pir>=0&&G.hx[G.pir]){const h=g.H[G.pir];if(!pir){pir=K.pirata();pir.scale.setScalar(HS);tbl.add(pir);pirAt=-1}
  if(pirAt!==G.pir){const b=v3(wx(h),YW,wz(h));if(pirAt>=0&&!RMo())navega(pir,pir.position.clone(),b,-Math.atan2(b.z-pir.position.z,b.x-pir.position.x));else pir.position.copy(b);pirAt=G.pir}pir.visible=true}
 else if(pir)pir.visible=false;
 IS.tierra.forEach((T,i)=>{if(T){T.base=i===G.rob?.75:1;if(!rollS)T.mat.color.setScalar(T.base)}});
 // tus números: borde de tu color sobre la cara de la ficha (dos con ciudad); va encima, el terreno no lo tapa
 const ring=G.hx.map(()=>0),col=pc(Math.max(0,me));if(me>=0)G.vo.forEach((k,v)=>{if(k===me)g.V[v].h.forEach(h=>ring[h]=Math.max(ring[h],G.vt[v]=='u'?2:1))});
 IS.tierra.forEach((T,i)=>{if(!T||!G.hx[i].n)return;let a=T.aro;const n=ring[i];if(!n){if(a)a.visible=false;return}
  if(!a){a=T.aro=new THREE.Group();const R=IS.alto?.3:.34;[[R*.86,R*.985],[R*.73,R*.8]].forEach(([r0,r1])=>{const m=new THREE.Mesh(new THREE.RingGeometry(r0,r1,48),new THREE.MeshBasicMaterial({color:col}));m.rotation.x=-PI/2;a.add(m)});T.g.add(a)}
  a.position.y=(T.top||K.TOP)+.003;
  a.visible=true;a.children.forEach((m,j)=>{m.material.color.set(col);m.visible=j<n})})}
// ---------- lugares válidos: pegs que se levantan (esquinas con sus puntitos) y la pieza fantasma ----------
function spSync(G,me,o){const sp=o.spots&&o.spots.L&&o.spots.L.length?o.spots:null,gh=o.ghost&&o.ghost.at!=null?o.ghost:null;spots=sp;
 const base=sp?sp.w+':'+sp.L.join(','):'',key=base+'|'+(gh?gh.w+gh.at:'');if(key===spKey)return;const nuevo=!spKey.startsWith(base+'|')||!base;spKey=key;
 if(spG)tbl.remove(spG);spG=null;if(!sp)return;spG=new THREE.Group();tbl.add(spG);const g=D.geo(G.hx),now=performance.now();
 sp.L.forEach((id,j)=>{const on=!!gh&&gh.at===id;let m;
  if(sp.w=='h'){const h=g.H[id];m=new THREE.Mesh(CO3.GA||(CO3.GA=new THREE.RingGeometry(.52*HS,.64*HS,40)),on?MS.on:MS.peg);m.rotation.x=-PI/2;m.position.set(wx(h),(G.hx[id].t===D.MAR?YW:YT)+.02,wz(h));if(!on)m.userData.ola=Math.hypot(wx(h),wz(h))}
  else if('cbm'.includes(sp.w)){const E=g.E[id],A=g.V[E.v[0]],B=g.V[E.v[1]];m=K.pieza('c','#FDF6E9');m.material=on?MS.on:MS.peg;m.castShadow=false;m.scale.set(HS*1.08,HS*.5,HS*1.25);m.position.set(wx(E),(sp.w=='c'?YT:YW)+.012,wz(E));m.rotation.y=-Math.atan2(B.y-A.y,B.x-A.x);if(!on)m.userData.ola=Math.hypot(wx(E),wz(E))}
  else{if(on)return;const V=g.V[id];m=new THREE.Sprite(new THREE.SpriteMaterial({map:luz(),transparent:true,depthTest:false,depthWrite:false}));m.renderOrder=5;m.scale.setScalar(.3);m.position.set(wx(V),YT+.14,wz(V));m.userData.ola=Math.hypot(wx(V),wz(V))}
  m.userData.s0=m.scale.clone();spG.add(m);if(nuevo&&!RMo()){const s=m.scale.clone();m.scale.multiplyScalar(.01);anim.push({ty:'sube',o:m,t0:now+Math.min(j*25,400),dur:280,s})}});
 if(gh){let m;
  if(gh.w=='b'||gh.w=='m'){const E=g.E[gh.at],A=g.V[E.v[0]],B=g.V[E.v[1]];m=K.piezaB(pc(me));m.scale.setScalar(HS);m.position.set(wx(E),YW,wz(E));m.rotation.y=-Math.atan2(B.y-A.y,B.x-A.x)}
  else if(gh.w=='c'){const E=g.E[gh.at],A=g.V[E.v[0]],B=g.V[E.v[1]];m=pzN0('c',pc(me));m.scale.setScalar(HS);m.position.set(wx(E),YT,wz(E));m.rotation.y=-Math.atan2(B.y-A.y,B.x-A.x)}
  else if(gh.w=='p'||gh.w=='u'){const V=g.V[gh.at];m=pzN0(gh.w,pc(me));m.scale.setScalar(HS*1.1);m.position.set(wx(V),YT,wz(V))}
  else if(gh.w=='h'&&G.hx[gh.at].t===D.MAR){const h=g.H[gh.at];m=K.pirata();m.scale.setScalar(HS);m.position.set(wx(h),YW,wz(h))}
  else if(gh.w=='h'){const h=g.H[gh.at];m=K.ladron();m.scale.setScalar(HS);m.position.set(wx(h)+(G.hx[gh.at].n?-.5*HS:0),YT,wz(h))}
  if(m){fantasma(m);if(gh.w!='h')m.userData.bob=m.position.y;spG.add(m)}}
 dirty=3}
// lugares de poblado/ciudad: punto suave sin número; una ola sale del centro y los enciende al pasar
let LUZ=null;function luz(){if(LUZ)return LUZ;const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,0,32,32,32);
 r.addColorStop(0,'rgba(255,248,232,1)');r.addColorStop(.32,'rgba(255,244,222,.95)');r.addColorStop(.45,'rgba(255,236,205,.45)');r.addColorStop(1,'rgba(255,230,190,0)');x.fillStyle=r;x.fillRect(0,0,64,64);
 LUZ=new THREE.CanvasTexture(c);LUZ.colorSpace=THREE.SRGBColorSpace;return LUZ}
function ola(now){if(!spG||!spots)return;const sp=spots.w!='h'&&spots.w!='c';const RM=RMo(),dm=Math.max(hx,hz)*HS||3;
 spG.children.forEach(m=>{if(m.userData.bob!=null){m.position.y=m.userData.bob+(RM?.05:.07+.045*Math.sin(now*.005));return}const d=m.userData.ola;if(d==null||anim.some(a=>a.o===m))return;let a=0;if(!RM){const w=((now/2200-d/dm*.55)%1+1)%1;a=w<.3?Math.sin(w/.3*PI):0}
  if(sp){m.material.opacity=.55+.45*a;m.scale.setScalar(.3*(1+.45*a))}else m.scale.copy(m.userData.s0).multiplyScalar(1+(spots.w=='c'?.25:.1)*a)})}
// ---------- personajes ----------
function gente(){if(!window.MPJ||!mesa||!G0)return;const P=(typeof V!='undefined'&&V&&V.players)||[],n=G0.players.length,L=[];
 for(let k=0;k<n;k++){const i=seatDe(k);if(i)L.push({i,k,cod:(P[k]&&P[k].av)||MPJ.codigo(P[k]&&P[k].name)})}
 if(MPJ.sync(mesa,L,{dorso:K.dorso(),listo:()=>{if(shown&&G0)gente()}}))L.forEach(x=>MPJ.cartas(x.i,(G0.nres&&G0.nres[x.k])||0));dirty=4}
// ---------- dados: salen del lugar de quien tira y se quedan en el fieltro ----------
function tira(a,b,k){if(!IS||!mesa)return null;const i=seatDe(k),A=i?mesa.asiento(i):null,now=performance.now();let p0,p1,ox;
 if(!A){p0=v3(hx*.25,5,hz+3.5);p1=v3(hx*.55,0,hz-.7);ox=v3(.26,0,0)}
 else if(A.ry===0){p0=v3(0,3.6,A.pos.z*.85);p1=v3(.3,0,-hz+.7);ox=v3(.26,0,0)}
 else{const sx=Math.sign(A.pos.x);p0=v3(A.pos.x*.85,3.6,A.pos.z);p1=v3(sx*(hx-.42),0,A.pos.z);ox=v3(0,0,.26)}
 while(dados.length<2){const m=K.dado();m.scale.setScalar(DS);m.visible=false;tbl.add(m);dados.push(m)}
 [a,b].forEach((v,j)=>{const m=dados[j],q1=K.arriba(v,Math.random()*PI*2),s=j?1:-1;for(let q=anim.length-1;q>=0;q--)if(anim[q].o===m)anim.splice(q,1);m.visible=true;
  const e0=p0.clone().addScaledVector(ox,s),e1=p1.clone().addScaledVector(ox,s);e1.y=DS/2;
  if(RMo()){m.position.copy(e1);m.quaternion.copy(q1);return}
  anim.push({ty:'dado',o:m,t0:now+j*70,dur:820,a:e0,b:e1,q1,ax:v3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),sp:9+Math.random()*5});m.position.copy(e0)});
 dirty=4;return scr(v3(p1.x,.9,p1.z))}
// ---------- animaciones de cada cuadro ----------
const oBack=u=>1+2.7*Math.pow(u-1,3)+1.7*Math.pow(u-1,2),alto=u=>u<.72?1-(u/.72)*(u/.72):.12*Math.sin((u-.72)/.28*PI);
function step(now){if(window.CO3J)CO3J.step(now);for(let i=anim.length-1;i>=0;i--){const a=anim[i],u=Math.min(1,(now-a.t0)/a.dur);if(u<0)continue;const o=a.o;
  if(a.ty=='cae'){if(u<.48){const q=u/.48;o.position.y=a.y1+(a.y0-a.y1)*(1-q*q);o.scale.set(a.s.x*.9,a.s.y*1.12,a.s.z*.9)}
   else{if(a.pol){a.pol=0;o.position.y=a.y1;if(a.w==='h'){polvo(o.position.x,o.position.z,.7);sacude(.008);snd('ciudad')}else if(a.w!=='p'){polvo(o.position.x,o.position.z,.42);sacude(.005);snd(a.w==='u'?'ciudad':a.w==='b'?'barco':'poblado')}}const q=(u-.48)/.52,b=Math.exp(-q*4.5)*Math.cos(q*PI*3);o.scale.set(a.s.x*(1+.15*b),a.s.y*(1-.24*b),a.s.z*(1+.15*b))}}
  else if(a.ty=='crece'){const f=Math.max(.001,oBack(u));o.scale.x=a.s.x*f;if(a.a){o.position.x=a.a.x+(a.m.x-a.a.x)*f;o.position.z=a.a.z+(a.m.z-a.a.z)*f}o.position.y=YT+Math.sin(PI*Math.min(1,u*1.2))*.04;
   if(a.pol&&u>.8){a.pol=0;const x=a.a?2*a.m.x-a.a.x:o.position.x,z=a.a?2*a.m.z-a.a.z:o.position.z;polvo(x,z,.2);snd('camino')}}   // polvo pequeño en la punta
  else if(a.ty=='onda'){o.position.y=.16*Math.sin(PI*u);o.scale.y=1+.12*Math.sin(PI*u)}
  else if(a.ty=='isla'){o.position.y=-.7*(1-oBack(u));o.scale.y=1+.1*Math.sin(PI*Math.min(1,u*1.6))}
  else if(a.ty=='ficha'){a.y1=o.userData.y1??a.y1;o.visible=true;const h=a.alt||.9;if(u<.55){const q=u/.55;o.position.y=a.y1+h*(1-q*q)}else{const q=(u-.55)/.45;o.position.y=a.y1+Math.abs(Math.sin(q*PI*2))*.08*h*Math.exp(-q*3)}}
  else if(a.ty=='brinco'){const q=Math.sin(PI*u);o.position.y=YT+.45*HS*q;o.scale.set(a.s.x*(1-.06*q),a.s.y*(1+.1*q),a.s.z*(1-.06*q));}
  else if(a.ty=='hunde'){const e=u*u;o.position.y=a.y0-.25*HS*e;o.scale.copy(a.s0).multiplyScalar(Math.max(.01,1-.6*e))}
  else if(a.ty=='brota'){if(a.pol){a.pol=0;polvo(o.position.x,o.position.z,.45);sacude(.004);snd('ciudad')}const q=Math.max(.001,oBack(Math.min(1,u/.6))),w=u>.6?(u-.6)/.4:0,b=w?Math.exp(-w*4)*Math.cos(w*PI*2.5):0;o.scale.set(a.s.x*q*(1+.12*b),a.s.y*q*(1-.18*b),a.s.z*q*(1+.12*b))}
  else if(a.ty=='dest'){const n=a.p.length;if(a.c){const f=u*(n-1),i=Math.min(n-2,Math.floor(f));o.position.lerpVectors(a.p[i],a.p[i+1],f-i);o.material.opacity=.9*Math.min(1,u*8,(1-u)*8);o.scale.setScalar(.6)}
   else{const f=u*n,i=Math.min(n-1,Math.floor(f)),q=Math.sin(PI*(f-i));o.position.copy(a.p[i]);o.material.opacity=.9*q;o.scale.setScalar(.3+.45*q)}}
  else if(a.ty=='polvo'){const e=1-Math.pow(1-u,3);o.scale.setScalar(.05+a.r*e);o.material.opacity=.5*(1-u);a.sp.forEach(s=>{const d=s.userData,f=a.r*.95*e*d.v;s.position.set(a.x+d.dx*f,YT+.04+.16*Math.sin(PI*Math.min(1,u*1.25))*d.v,a.z+d.dz*f);s.scale.setScalar(.06+.13*e);s.material.opacity=.7*(1-u)})}
  else if(a.ty=='tile')o.position.x=a.x0+Math.sin(u*PI*6)*.045*(1-u);
  else if(a.ty=='sube')o.scale.copy(a.s).multiplyScalar(Math.max(.01,oBack(u)));
  else if(a.ty=='salta'){const q=Math.min(1,u/.66),sq=q*q*(3-2*q);o.position.lerpVectors(a.a,a.b,sq);o.position.y=YT+Math.sin(PI*q)*1.35;o.rotation.y=a.r0+sq*PI*2;   // el ladrón brinca girando y cae pesado
   if(u<.66)o.scale.set(a.s.x*.93,a.s.y*1.09,a.s.z*.93);else{if(a.pol){a.pol=0;polvo(a.b.x,a.b.z,.75);sacude(.011);snd('dado_cae',{v:1.4});tiembla(a.h)}const w=(u-.66)/.34,b=Math.exp(-w*4)*Math.cos(w*PI*2.5);o.scale.set(a.s.x*(1+.18*b),a.s.y*(1-.26*b),a.s.z*(1+.18*b))}}
  else if(a.ty=='navega'){const sq=u*u*(3-2*u);o.position.lerpVectors(a.a,a.b,sq);o.position.y=YW+Math.sin(PI*u)*.05+Math.sin(u*PI*5)*.012*(1-u);o.rotation.y=a.r0+(a.r1-a.r0)*Math.min(1,sq*1.5);o.rotation.z=Math.sin(PI*u)*.1*Math.sin(u*PI*3);if(u>=1){o.position.copy(a.b);o.rotation.z=0;o.rotation.y=a.r1}}
  else if(a.ty=='dado'){const f=Math.min(1,u/.78);o.position.lerpVectors(a.a,a.b,1-Math.pow(1-f,1.6));o.position.y=u<.78?a.b.y+(a.a.y-a.b.y)*(1-f)*(1-f)+Math.sin(PI*f)*1.2:a.b.y+Math.abs(Math.sin((u-.78)/.22*PI))*.12;
   o.quaternion.copy(a.q1).multiply(QT.setFromAxisAngle(a.ax,Math.pow(1-u,1.5)*a.sp))}
  if(u>=1){if(a.s&&a.ty!='sube')o.scale.copy(a.s);if(a.ty=='isla'||a.ty=='onda'){o.position.y=0;o.scale.y=1}if(a.ty=='ficha')o.position.y=a.y1;if(a.ty=='brinco')o.position.y=YT;if(a.ty=='crece'){o.position.y=YT;if(a.m){o.position.x=a.m.x;o.position.z=a.m.z}}if(a.ty=='salta')o.rotation.y=a.r0;if(a.fin)a.fin();anim.splice(i,1)}}
 if(!rollS||!G0)return;const tr=now-rollT,env=tr<0?0:tr<260?tr/260:tr<1900?1:tr<2300?1-(tr-1900)/400:0,lift=.06*(tr<0?0:tr<300?oBack(tr/300):tr<1900?1:tr<2300?Math.max(0,1-(tr-1900)/260)+(tr>2160?Math.sin((tr-2160)/140*PI)*.18*(2300-tr)/140:0):0),g=D.geo(G0.hx),up=new Set();
 IS.tierra.forEach((T,i)=>{if(!T)return;const h=G0.hx[i],hit=h.n===rollS&&D.prod(h.t),rb=i===G0.rob;T.g.position.y=hit&&!rb?lift:0;
  T.g.position.x=T.x0+(hit&&rb&&tr<800?Math.sin(tr*.06)*.05*(1-tr/800):0);T.mat.color.setScalar(T.base*(hit?1:rollS==7?1-.15*Math.sin(PI*Math.min(1,Math.max(0,tr)/600)):1-.42*env));if(hit&&!rb){g.H[i].v.forEach(v=>up.add('v'+v));g.H[i].e.forEach(e=>up.add('e'+e))}});if(window.CO3A)CO3A.sync(IS);
 piezas.forEach((p,key)=>{if(!anim.some(a=>a.o===p))p.position.y=YT+(up.has(key)?lift*HS:0)});if(rob&&!anim.some(a=>a.o===rob))rob.position.y=YT;
 if(tr>2400){rollS=0;IS.tierra.forEach(T=>{if(T){T.mat.color.setScalar(T.base);T.g.position.y=0;T.g.position.x=T.x0}});if(window.CO3A)CO3A.sync(IS);piezas.forEach(p=>p.position.y=YT)}}
// U4.1: sombra 2048 solo en Ultra de escritorio (c_movil.js topa el celular en 1024); Alto 1024 con el encuadre de A8
function shSz(){if(!sun)return;const n=window.coUltra&&coUltra()&&!matchMedia('(pointer:coarse)').matches?2048:1024;if(sun.shadow.mapSize.x===n)return;sun.shadow.mapSize.setScalar(n);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}dirty=Math.max(dirty,2)}
addEventListener('co-cal',shSz);
// Ultra que no aguanta: 4 s seguidos con menos de 50 FPS activos → Alto en esta partida (no se guarda)
// sombra al animar: la isla Alta son ~700k triángulos; volver a pintar su sombra cada cuadro trababa el celular. Mientras algo se mueve, a 10/s en celular y 25/s en PC; al terminar, una vez más
let shT=0,shF=0;const SHI=matchMedia('(pointer:coarse)').matches?100:40;
let gT=0,gN=0;function guarda(now){if(now-gT<1000)return;gT=now;if(!window.FPS||!FPS.lento||coCal()!=='ultra'){gN=0;return}gN=FPS.lento()?gN+1:0;if(gN<4)return;gN=0;window.coBaja=true;dispatchEvent(new Event('co-cal'));if(window.h3toast)h3toast('Calidad: Alto');if(typeof render=='function')render()}
function loop(now){requestAnimationFrame(loop);const dt=Math.min(100,now-(lastNow||now));lastNow=now;if(!shown||!IS)return;toques(now);guarda(now);
 const hc=document.documentElement.classList;if(shR&&cv.parentNode!==root){if(hc.contains('h3on')||hc.contains('sala3d'))return;root.prepend(cv);szOk=false}
 if(innerWidth!==W||Math.max(innerHeight,root&&root.clientHeight||0)!==H||!szOk){W=innerWidth;H=Math.max(innerHeight,root&&root.clientHeight||0);R.setSize(W,H,false);szOk=true;FC.k=FD.k=''}
 camStep(dt,now);if(IS.alto&&window.CO3A&&CO3A.lod&&CO3A.lod(IS,!(window.CO3Z&&CO3Z.on)&&H*VW.k<(IS.lodOn?1300:1150)))dirty=Math.max(dirty,2);if(window.CO3Z&&CO3Z.on){CO3Z.paso(dt,now);dirty=Math.max(dirty,1)}step(now);if(window.CO3T&&CO3T.paso)CO3T.paso(now);if(window.CO3N)CO3N.paso(now);ola(now);if(window.CO3PU)CO3PU.paso(CA,H,VW.k);if(window.MPJ&&MPJ.on&&G0){MPJ.paso(now,G0.phase=='play'&&G0.actor>=0?seatDe(G0.actor):-1);MPJ.fin(G0.phase=='final'&&G0.win>=0?seatDe(G0.win):-1)}
 const RT=Math.max(hx,hz)+.6,fs=shR&&window.FONDO?FONDO.pinta(R,CA,'colonos',{r:RT,rt:RT/CS(),pr:1.25}):0;if(fs!==fz){fz=fs;casaModo()}
 if(!fs){R.setRenderTarget(null);R.autoClear=false;R.clear()}else if(window.CO3X&&CO3X.on()){const c=scr(v3(0,YT,0)),e=scr(v3(hx,YT,0));CO3X.fondo(R,c.x/W,1-c.y/H,Math.hypot(e.x-c.x,e.y-c.y)/H)}
 const au=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;const mv=rollS||anim.some(a=>a.ty!=='polvo'&&a.ty!=='dest');if(dirty>0||mv&&now-shT>=SHI){R.shadowMap.needsUpdate=true;shT=now;if(dirty>0)dirty--}if(mv)shF=1;else if(shF){shF=0;dirty=Math.max(dirty,1)}
 if(window.CO3P&&CO3P.lote)CO3P.lote(SC);
 if(window.CO3O)CO3O.paso(tbl,piezas,rob,YT,ALTO());const tmA=window.CO3X?CO3X.tono(R):R.toneMapping;R.render(SC,CA);R.toneMapping=tmA;R.shadowMap.autoUpdate=au}
// ---------- API (la de CO2) ----------
// el kit de Blender (CO3G) llega después: cambia la geometría de cada loseta en su lugar
function kit(){if(!IS||IS.alto||!G0||!window.CO3G)return;IS.tierra.forEach((T,i)=>{const h=G0.hx[i],g=T&&h&&CO3G.geo(h.t,h.n);if(!g)return;const m=T.g.children[0];m.geometry.dispose();m.geometry=g});dirty=4}
const CO3=window.CO3={
 usa:()=>{const c=typeof V!='undefined'&&V&&V.code;if(c&&c!==sala0){sala0=c;quiere=!(lsG('casa_3d')==='0'||window.CALIDAD==='ligero')}return quiere&&ok},   // cada sala nueva sigue a la casa (plano 2D → 2D)
 show(on){if(on&&!init()){CO2.show(true);return}if(!root||on===shown)return;shown=on;
  if(on){root.classList.remove('sale','xf');root.classList.add('on');root.style.display='';szOk=false;dirty=6;vuelo()}
  else{root.classList.add('sale');root.classList.remove('on');if(window.MPJ)MPJ.suelta();setTimeout(()=>{if(!shown)root.style.display='none'},380);arr=false;VT.e=EL}},
 sync(G,me,o){if(!init())return CO2.sync(G,me,o);G0=G;me0=me;if(!W){W=innerWidth;H=innerHeight}const nu=bkey;arma(G);pzSync(G,me);if(bkey!==nu)sale(G);if(window.CO3B)CO3B.sync(G);spSync(G,me,o||{});if(window.CO3PU)CO3PU.pon(IS,G,me);gente();place(VW);dirty=Math.max(dirty,2)},
 fit(i){const ok=(i.ob||[]).map(r=>r.join(',')).join('|');if(i.t===ins.t&&i.r===ins.r&&i.b===ins.b&&i.l===ins.l&&ok===ins.ok)return;ins=i;ins.ok=ok;FC.k=FD.k=''},
 cal(q){const a=coCal();if(q!=='2d'){lsS('co_cal',q);if(q==='ultra'){window.coBaja=false;if(window.FPS&&FPS.lentoCero)FPS.lentoCero()}if((a==='medio')!==(q==='medio'))bkey='';if(a!==q)dispatchEvent(new Event('co-cal'))}if((q==='2d')===CO3.usa())return co3Toggle();if(G0)CO3.sync(G0,me0);if(shown&&q!=="2d"&&a!==q)vuelo();if(typeof render=='function')render()},
 pos(t,id){if(!G0||!IS)return null;const g=D.geo(G0.hx),p=t=='h'?g.H[id]:t=='e'?g.E[id]:g.V[id];return p?scr(v3(wx(p),YT,wz(p))):null},
 mid(){return IS?scr(v3(0,YT,0)):CO2.mid()},
 banco(r){const p=IS&&window.CO3B&&CO3B.pos(r);return p?scr(p):null},mazo(){return this.banco('d')},
 roll(s){if(!IS)return;rollS=s;rollT=performance.now();if(window.CO3J)CO3J.cosecha(IS,G0,s)},
 dados:tira,destello,gana,
 // dónde está un rival en pantalla: sus manos (cartas) o sobre su cabeza (globito); null si no se ve
 seat(k,cab){if(!G0||!window.MPJ||!MPJ.on)return null;const i=seatDe(k);if(!i)return null;const p=cab?MPJ.arriba(i):MPJ.mano(i);if(!p)return null;const s=scr(p);return s.x>8&&s.x<W-8&&s.y>8&&s.y<H-8?s:null},
 // reacción del personaje de k (las mismas caras que M2D.reac): feliz festeja, el resto voltea al centro
 reac(k,c){if(!G0||!window.MPJ||!MPJ.on||!mesa)return;const i=seatDe(k);if(!i)return;if(c==='feliz')MPJ.festeja(i);else{MPJ.mira(i,v3(0,0,0),1400);if(c==='enojo')MPJ.estira(i,v3(0,0,0))}},
 reset(){VT.k=1;VT.x=VT.z=VT.a=0;VT.e=arr?ELA:EL;IN.on=false},
 arriba(){arr=!arr;VT.e=arr?ELA:EL;document.querySelectorAll('.co2d .gj-arr').forEach(b=>{b.classList.toggle('on',arr);b.setAttribute('aria-pressed',arr)})},
 get top(){return arr},
 get zoom(){return VT.k},
 get _(){return {SC,CA,IS,R,YT,hx,hz}}};
// Medio | Alto | Ultra (Alto + vida: COLONOS_ULTRA.md). ?cal=… manda sin guardar; Ultra solo se elige solo en escritorio; coBaja = bajó a Alto por FPS en esta partida
const CALQ=(location.search.match(/[?&]cal=(medio|alto|ultra)\b/)||[])[1],MOVC=matchMedia('(pointer:coarse)').matches;
window.coCal=()=>{const q=CALQ||lsG('co_cal'),r=q==='medio'||q==='alto'||q==='ultra'?q:(window.CALIDAD==='completo'?(MOVC?'alto':'ultra'):'medio');return r==='ultra'&&window.coBaja?'alto':r};
window.coUltra=()=>coCal()==='ultra'&&!RMo();
window.COB=()=>CO3.usa()?CO3:CO2;
let cambia=0;const capa=d=>document.querySelector(d?'.co3-capa':'.co2d-capa');
window.co3Toggle=()=>{if(cambia)return;const a=CO3.usa();cambia=1;{cambia=0;quiere=!a;lsS('co_3d',quiere?'1':'0');const sa=capa(a);if(sa)sa.classList.add(a?'xs3':'xs2');(a?CO3:CO2).show(false);const b=CO3.usa();(b?CO3:CO2).show(true);const en=capa(b);if(en)en.classList.add('xf');if(sa)setTimeout(()=>sa.classList.remove('xs2','xs3'),420);if(typeof render=='function')render()}};
})();

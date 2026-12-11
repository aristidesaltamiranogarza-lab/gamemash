// c_avatar.js — AV: personaje chibi personalizable (modelos/personaje/chibi.glb, un solo GLB con todas las piezas).
// Usa el cargador de CGLB (GLTF + meshopt) y SkeletonUtils. Cada personaje es un clon con sus propios materiales de color.
//   AV.crear('s1p3c1b2n1a2d3-2051').then(p=>escena.add(p));   AV.pose(p,'PistolaSien');   AV.agarre(p,'D',1);   AV.sentar(p,true);   AV.quita(p);
// Código: s cuerpo (1 H, 2 M), p pelo 1–7, c cejas, b boca, n nariz, a arriba (1 manga larga, 2 sudadera, 3 camisa, 4 crupier,
// 5 playera, 6 chamarra, 7 vestido solo M), d abajo (1 pantalón, 2 short, 3 falda solo M, 4 cargo), o ojos 1–5; tras el guion, índices base 36
// en las paletas: pelo, piel, arriba, abajo. Lo que venga mal se cambia por el valor por defecto.
(function(){
const URL_GLB=new URL('modelos/personaje/chibi.glb?v=16',location.href).href;
// animaciones de cuerpo completo (blender/anim_retarget.py, Universal Animation Library CC0): Quieto y Camina se mezclan por código
// encima de la pose (CAPA); si no carga, se usa el respiro y el paso hechos a mano
const URL_ANIM=new URL('modelos/personaje/anim.glb?v=3',location.href).href,CAPA=['Quieto','Camina','Trota','Sentarse','Sentado','Levantarse'];   // ?v: subir al cambiar el GLB (se guarda en caché un año)
const PAL={
 pelo:['#1f1a17','#3b2a20','#5a3b26','#86593a','#b8864f','#d9b06a','#9c4a2a','#8a8580'],
 piel:['#f6dcc6','#efc9a8','#e3b48c','#d19c72','#b97f56','#9a6442','#7a4c32','#5a3624'],
 ropa:['#c8643c','#d9a441','#7d8a4a','#8fae8b','#2f6f73','#2e3f5c','#7a2f3a','#efe3cf','#3a3634','#d9a3a0']
};
const LET='spcbnado',MAX={s:2,p:8,c:3,b:3,n:3,a:7,d:4,o:5};   // o: forma de ojos (AVCARA.FORMAS)
   // a4 = atuendo de crupier (camisa, chaleco vino y moño; solo para los crupieres)
// lo que ofrece Mi personaje por cuerpo (falda y vestido solo M); MANGA: qué mangas lleva cada prenda de arriba
const OPC={a:{1:[1,5,2,3,6],2:[1,5,2,3,6,7]},d:{1:[1,4,2],2:[1,4,2,3]}},MANGA={1:1,2:2,3:1,4:1,5:5,6:6,7:5};
const permite=(k,v,s)=>(k==='a'&&v===4)||OPC[k][s].includes(v);
const DEF={s:1,p:1,c:1,b:1,n:1,a:1,d:1,o:1,col:[1,1,0,5]};
const NCOL=[PAL.pelo.length,PAL.piel.length,PAL.ropa.length,PAL.ropa.length];
const RANURA=['av_pelo','av_piel','av_arriba','av_abajo'];
const DEDOS=/^(dedos\d|pulgar\d)_([ID])\./;

function leer(cod){const o={...DEF,col:DEF.col.slice()};const [a,b]=String(cod||'').split('-');
 for(const m of (a||'').matchAll(/([scpbnado])(\d)/g)){const v=+m[2];if(v>=1&&v<=MAX[m[1]])o[m[1]]=v}
 [...(b||'')].slice(0,4).forEach((ch,i)=>{const v=parseInt(ch,36);if(v>=0&&v<NCOL[i])o.col[i]=v});
 for(const k of 'ad')if(!permite(k,o[k],o.s))o[k]=1;
 return o}
function codificar(o){o=leer(Object.keys(MAX).map(k=>k+(o&&o[k])).join('')+'-'+((o&&o.col)||[]).map(v=>(+v).toString(36)).join(''));
 return [...LET].map(k=>k+o[k]).join('')+'-'+o.col.map(v=>v.toString(36)).join('')}
function azar(s){const r=n=>1+(Math.random()*n|0),u=l=>l[Math.random()*l.length|0];s=s||r(2);
 const o={s,p:r(7),c:r(3),b:r(3),n:r(3),o:r(5),a:u(OPC.a[s]),d:u(OPC.d[s]),col:NCOL.map(n=>Math.random()*n|0)};return codificar(o)}

// ---------- carga única ----------
let baseP=null,alto=2.6;
function listo(){return baseP||(baseP=Promise.all([CGLB.cargador(),CGLB.mod('utils/SkeletonUtils.js')]).then(([L,SU])=>Promise.all([new Promise((ok,mal)=>L.load(URL_GLB,ok,null,mal)),new Promise(ok=>L.load(URL_ANIM,ok,null,e=>{console.warn('[AV] sin anim.glb',e);ok(null)}))]).then(([g,an])=>{if(an)g.animations=g.animations.concat(an.animations.filter(c=>CAPA.includes(c.name)));for(const c of g.animations)c.tracks=c.tracks.filter(t=>!/^falda/.test(t.name));   // la falda la mueve AVFALDA (c_av_falda.js), no los clips
return {g,SU}})).then(({g,SU})=>{
 const clips={};
 for(const c of g.animations){let tr;
  if(/^(Agarre|Amartilla)_[ID]$/.test(c.name)){const l=c.name.slice(-1);tr=c.tracks.filter(t=>{const m=t.name.match(DEDOS);return m&&m[2]===l})}
  else tr=c.tracks.filter(t=>!DEDOS.test(t.name));   // las poses no mueven los dedos (eso es del agarre)
  clips[c.name]=new THREE.AnimationClip(c.name,c.duration,tr)}
 g.scene.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true}});
 const bb=new THREE.Box3();g.scene.updateMatrixWorld(true);   // alto en reposo (nombres y globitos arriba de la cabeza): base y peinados, ya con el skin
 const PZ=/^(Base|Pelo_\d)$/;g.scene.traverse(o=>{if(o.isMesh&&(PZ.test(o.name)||PZ.test(o.parent&&o.parent.name||'')))bb.expandByObject(o)});
 alto=isFinite(bb.max.y)?bb.max.y:alto;
 return {escena:g.scene,clips,SU}}).catch(e=>{baseP=null;console.warn('[AV] no cargó el personaje',e);throw e}))}

// ---------- piezas y colores ----------
function aplica(p,cod){const u=p.userData.av,o=leer(cod),M=o.s===2?'_M':'',vest=o.a===7;u.o=o;u.cod=codificar(o);
 const ver={['Pelo_'+o.p]:1,['Cejas_'+o.c]:1,['Boca_'+o.b]:1,['Nariz_'+o.n]:1,['Arriba_'+o.a+M]:1,['Mangas_'+MANGA[o.a]+M]:1,['Cuerpo'+M]:1};
 if(!vest)ver['Abajo_'+o.d+M]=1;   // el vestido va solo, con las piernas
 if(vest||o.d===2||o.d===3)ver['Piernas'+M]=1;
 for(const [n,obj] of u.piezas)obj.visible=!!ver[n];
 if(u.cara&&window.AVCARA)AVCARA.forma(p);
 RANURA.forEach((r,i)=>{const m=u.mat[r];if(m)m.color.set(i<2?PAL[i?'piel':'pelo'][o.col[i]]:PAL.ropa[o.col[i]])});
 return p}

function crearYa(cod){if(!base)return null;const {escena,clips,SU}=base;
 const p=SU.clone(escena);p.name='Personaje';
 {const sk=[],C=new THREE.Matrix4(),T=new THREE.Matrix4();p.traverse(o=>{if(!o.isSkinnedMesh)return;const s=o.skeleton;   // SkeletonUtils da un esqueleto por pieza: si sus huesos son los mismos y solo cambia la pose de enlace (bind·C), la pieza usa el de otra con bindMatrix=C·bind: los huesos se calculan y su textura se sube una vez por personaje, no ~17
  const q=sk.find(t=>{if(t.bones.length!==s.bones.length||!t.bones.every((b,i)=>b===s.bones[i]))return false;C.copy(t.boneInverses[0]).invert().multiply(s.boneInverses[0]);return s.boneInverses.every((m,i)=>T.multiplyMatrices(t.boneInverses[i],C).elements.every((v,k)=>Math.abs(v-m.elements[k])<1e-5))});
  if(q){o.bindMatrix.premultiply(C);o.skeleton=q}else sk.push(s)})}
 const u=p.userData.av={piezas:new Map(),mat:{},acc:{},obj:null,vel:4,hasta:0};
 p.traverse(o=>{if(/^(Pelo|Cejas|Boca|Nariz|Arriba|Abajo|Mangas|Piernas|Cuerpo)/.test(o.name)&&o.parent&&o.parent.name==='Rig')u.piezas.set(o.name,o);
  if(o.isMesh){const cl=m=>{if(!RANURA.includes(m.name))return m;return u.mat[m.name]||(u.mat[m.name]=m.clone())};
   o.material=Array.isArray(o.material)?o.material.map(cl):cl(o.material)}});
 const pis=p.getObjectByName('Rig_Pistola');if(pis)pis.visible=false;u.pistola=pis;
 u.mixer=new THREE.AnimationMixer(p);
 for(const l of 'ID'){const a=u.mixer.clipAction(clips['Agarre_'+l]);a.play();a.paused=true;a.time=0;a.dedo=1;u.acc['Agarre_'+l]=a}
 if(clips.Amartilla_D){const a=u.mixer.clipAction(clips.Amartilla_D);a.play();a.paused=true;a.time=clips.Amartilla_D.duration*.999;a.setEffectiveWeight(0);a.dedo=1;u.acc.Amartilla_D=a}
 u.capa=capa(p,clips);aplica(p,cod);if(window.AVCARA)AVCARA.pon(p,escena);pose(p,'Reposo',0);return p}
// capa(p,clips): por clip de CAPA, {d: duración, h: [hueso, interpolante, es posición]} con los huesos de HM (dedos fuera)
function capa(p,clips){const o={};for(const n of CAPA){const c=clips[n];if(!c)return null;const h=[];
  for(const t of c.tracks){const [nb,pr]=t.name.split('.');if(!HM.includes(nb)||(pr!=='quaternion'&&!(pr==='position'&&nb==='cadera')))continue;
   const b=p.getObjectByName(nb);if(b)h.push([b,t.createInterpolant(),pr==='position'])}
  o[n]={d:c.duration,h}}return o}
const qc=new THREE.Quaternion(),vc=new THREE.Vector3();
// mezcla el clip n al tiempo t con peso w sobre lo que dejó el mixer
// rel: la cadera se mueve al frente/atrás lo que le falta para llegar al final del clip (Sentarse/Levantarse: el último cuadro es donde queda);
// la altura no: el clip baja 0.30 a su silla, pero en asientos de 0.6 la cadera sentada queda a la altura de parado. f: filtro de huesos
function capaPon(u,n,t,w,rel,f){if(w<.002)return;const c=u.capa[n];t=((t%c.d)+c.d)%c.d;
 for(const [b,it,ps] of c.h){if(f&&!f(b.name))continue;const v=it.evaluate(t);
  if(!ps)b.quaternion.slerp(qc.fromArray(v),w);else if(!rel)b.position.lerp(vc.fromArray(v),w);
  else{vc.fromArray(v);const e=it.evaluate(c.d);vc.x-=e[0];vc.y=0;vc.z-=e[2];b.position.addScaledVector(vc,w)}}}
// sentado con los clips: quieto en el primer cuadro de 'Sentado' (no se anima cada cuadro); en la mesa (pose que no es Reposo) solo las piernas,
// para que las manos sigan con las cartas. u.tran: Sentarse o Levantarse en curso (AV.sentar(p,si,true)).
const PIER=n=>/^(muslo|pierna|pie)_/.test(n);
function sit(u,dt){const C=u.capa,tr=u.tran;
 if(tr){tr.t+=dt;const d=C[tr.n].d;if(tr.t<d){capaPon(u,tr.n,tr.t,Math.min(1,tr.t/.15,tr.n==='Levantarse'?(d-tr.t)/.15:1),true);return}u.tran=null}
 if(u.sentado)capaPon(u,'Sentado',0,1,true,u.nomPose==='Reposo'?null:PIER)}
let base=null;
function crear(cod){return listo().then(b=>{base=b;return crearYa(cod)})}

// ---------- animación ----------
const vivos=new Set();let raf=0,t0=0;
// sentado: después de cada cuadro del mixer dobla muslos (90° al frente) y rodillas (90° atrás) sobre la pose
const QS=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),-Math.PI/2),QR=QS.clone().invert();
// el mixer solo escribe un hueso si su valor cambió: antes de cada vuelta se deshacen los giros por código de la anterior (u.toc)
function upd(p,dt){const u=p.userData.av;if(u.cara)AVCARA.upd(p,u,dt);if(u.toc)for(const [b,q] of u.toc)b.quaternion.copy(q);if(u.tocP)u.tocP[0].position.copy(u.tocP[1]);
 pesa(u,dt);u.mixer.update(dt);const m=u.mov,ob=quieto(u)?Math.max(0,1-(m&&m.dn||0)):0;
 u.ti=(u.ti||Math.random()*30)+dt;u.idl=(u.idl||0)+(ob-(u.idl||0))*Math.min(1,dt*6);
 const un=u.unos&&u.unos.length;
 if(!u.sentado&&!u.tran&&!u.mov&&!u.ges&&!un&&u.idl<.002){u.toc=null;if(window.AVFALDA)AVFALDA.upd(p,u);if(u.post)u.post(dt);return}
 if(!u.toc){u.toc=new Map();for(const n of HM){const b=p.getObjectByName(n);if(b)u.toc.set(b,new THREE.Quaternion())}}
 for(const [b,q] of u.toc)q.copy(b.quaternion);
 if(u.capa){if(!u.tocP){const b=p.getObjectByName('cadera');u.tocP=b&&[b,new THREE.Vector3()]}if(u.tocP)u.tocP[1].copy(u.tocP[0].position)}
 if(u.capa&&u.capa.Sentado)sit(u,dt);else if(u.sentado)for(const l of 'ID'){const m=u.hueso['muslo_'+l],r=u.hueso['pierna_'+l];if(m)m.quaternion.multiply(QR);if(r)r.quaternion.multiply(QS)}
 if(u.mov||u.idl>=.002)mov(p,u);if(u.ges)ges(p,u);if(un&&window.AVG)AVG.upd(p,u,dt);if(window.AVFALDA)AVFALDA.upd(p,u);if(u.post)u.post(dt)}
// parado en 'Reposo' (sin sentar ni bailar) respira: pecho y hombros suben, se mece un poco, ladea la cabeza y de vez en cuando voltea;
// Los brazos se acercan al cuerpo (la pose de Blender los trae abiertos 24°), un poco al frente y con el codo flojo; eso se queda
// al caminar y el resto se apaga (u.idl, 0–1, con fundido, solo baja al sentarse o bailar). Cada personaje con su propia fase.
// RP (AV.RP para probar): radianes que cierra el brazo, que lo lleva al frente y que dobla el codo.
const RP={abre:.2,frente:.08,codo:.2};
// AV.calma(p,si): en vez del clip 'Quieto' (inquieto, se encorva) solo esta respiración por código; para vitrinas como Mi personaje
function calma(p,si){const u=p&&p.userData.av;if(u)u.calma=si!==false}
const quieto=u=>!u.sentado&&!u.emo&&u.nomPose==='Reposo';
// caminar, saludar y bailar, también por código después del mixer. m: w 0–1 qué tanto camina, ph fase del paso, sal 0–1 saludo
// (mano derecha), dn 0–1 baile, disco (🕺; si no, 💃), bt fase del baile, t ms. Cada hueso gira sobre los ejes del personaje
// (X de lado, hacia su izquierda; Y arriba; Z al frente) vistos desde su padre en la pose de reposo.
const HM=['columna','cadera','cabeza','hombro_I','hombro_D','muslo_I','muslo_D','pierna_I','pierna_D','brazo_I','brazo_D','antebrazo_I','antebrazo_D','mano_I','mano_D','pie_I','pie_D'],
 EJ=[new THREE.Vector3(1,0,0),new THREE.Vector3(0,1,0),new THREE.Vector3(0,0,1)],qa=new THREE.Quaternion(),qb=new THREE.Quaternion();
function ejes(p){const h={};p.updateMatrixWorld(true);p.getWorldQuaternion(qb).invert();
 for(const n of HM){const b=p.getObjectByName(n);if(!b||!b.parent)continue;b.parent.getWorldQuaternion(qa).premultiply(qb).invert();h[n]={b,e:EJ.map(v=>v.clone().applyQuaternion(qa))}}
 return h}
function gira(h,n,i,a){const x=h[n];if(x&&a)x.b.quaternion.premultiply(qa.setFromAxisAngle(x.e[i],a))}
function mov(p,u){const m=u.mov||{},h=u.ej||(u.ej=ejes(p)),S=Math.sin,w0=m.w||0,ph=m.ph||0,C=u.capa,w=C?0:w0,dn=m.dn||0,bt=m.bt||0,sal=(m.sal||0)*(1-dn),dc=!!m.disco;
 if(C){const k=u.tran?0:u.idl||0;capaPon(u,'Quieto',u.ti,u.calma?0:k*(1-w0));const tr=m.tr||0;capaPon(u,'Camina',ph/(2*Math.PI)*C.Camina.d,w0*(1-tr));capaPon(u,'Trota',ph/(2*Math.PI)*C.Trota.d,w0*tr)}   // m.tr 0–1: trote (la casa va a 5.2/s: con Camina patinan los pies)   // clips primero; saludo y baile van encima
 gira(h,'columna',0,.08*w);gira(h,'cadera',2,S(bt)*(dc?.06:.14)*dn);gira(h,'cadera',1,S(bt/2)*(dc?.5:.3)*dn);
 for(const [l,s] of [['I',1],['D',-1]]){
  let q=s*S(ph)*.5*w,k=Math.max(0,s*Math.cos(ph))*.7*w;   // muslo al frente y rodilla doblada mientras la pierna avanza
  if(dn){const up=Math.max(0,s*S(bt))*(dc?.7:.45)*dn;q+=up;k+=up*1.3}   // pasito: sube una rodilla y luego la otra
  gira(h,'muslo_'+l,0,-q);gira(h,'pierna_'+l,0,k);
  let ax=s*S(ph)*.35*w,az=0,fx=-.15*w,fz=0;   // el brazo se mece al revés que su pierna
  if(l==='D'&&sal){az-=2.5*sal;ax-=.3*sal;fz-=(.25+.35*S((m.t||0)/85))*sal}
  if(dn){if(!dc){az+=s*(2.6+.15*S(bt*2+s))*dn;fz+=s*.5*dn}
   else if(l==='D'){const ar=S(bt)>0;az-=(ar?2.7:.8)*dn;ax-=(ar?.3:.5)*dn}   // de disco: señala arriba y abajo
   else{az+=1*dn;fz-=1.7*dn}}   // la otra mano en la cintura
  gira(h,'brazo_'+l,0,ax);gira(h,'brazo_'+l,2,az);gira(h,'antebrazo_'+l,0,fx);gira(h,'antebrazo_'+l,2,fz)}
 const k=u.idl||0;if(C&&!u.calma){const gl=S(u.ti*Math.PI*2/11.3+2);gira(h,'cabeza',1,.28*gl*gl*gl*k*Math.max(0,1-2*w0));return}   // de vez en cuando voltea
 if(k<.002)return;const T=u.ti*Math.PI*2,br=S(T/3.4),sw=S(T/7.1+1),gl=S(T/11.3+2),kb=k*Math.max(0,1-2*w);
 gira(h,'columna',0,-.025*br*kb);gira(h,'columna',2,.03*sw*kb);
 gira(h,'cabeza',2,(.04*S(T/5.3+.7)-.025*sw)*kb);gira(h,'cabeza',0,.025*br*kb);gira(h,'cabeza',1,.28*gl*gl*gl*kb);
 for(const [l,s] of [['I',1],['D',-1]]){gira(h,'hombro_'+l,2,s*.015*(br+1)*kb);
  gira(h,'brazo_'+l,2,-s*(RP.abre*k-.012*br*kb));gira(h,'brazo_'+l,0,.035*S(T/3.4+s*.8)*kb-RP.frente*k);gira(h,'antebrazo_'+l,0,-(RP.codo*k+.04*br*kb))}}
function mueve(p,m){const u=p&&p.userData.av;if(!u)return;const on=!!m&&((m.w||0)>.01||(m.sal||0)>.01||(m.dn||0)>.01);
 if(!on&&!u.mov)return;u.mov=on?m:null;despierta(p,on?150:40)}
// gestos por código encima de la pose (c_mesa_pj.js); se llama cada cuadro mientras duren, null los quita. g: cy voltea la cabeza
// (+ hacia su izquierda), cx la agacha (+ abajo), est 0–1 estira el brazo derecho al frente, col inclina el torso al frente, gy lo gira (+ a su izquierda), mano 0–1 levanta la mano derecha, arr 0–1 los dos brazos arriba.
// cartas 0–1: las dos manos juntas frente al pecho (sostiene el abanico); cede ante los demás gestos de ese brazo.
// GE (AV.GE para probar): por gesto y lado, radianes [brazo X, brazo Z, antebrazo X, antebrazo Z] desde 'AgarreFrente' sentado; C inclina el torso.
const GE={cartas:{I:[-2.5,-2.375,1.5,0],D:[0,.25,0,0]},est:{D:[-.5,.25,0,0],C:.25},mano:{D:[-2,.625,0,0]},arr:{D:[-2,.625,0,0],I:[-.125,2,0,0]},ret:{D:[-.4,0,-.35,0]}};
function gesto(p,g){const u=p&&p.userData.av;if(!u||(!g&&!u.ges))return;u.ges=g||null;u.hasta=Math.max(u.hasta,performance.now()+150);vivos.add(p);if(!raf){t0=performance.now();raf=requestAnimationFrame(paso)}}
function ges(p,u){const g=u.ges,h=u.ej||(u.ej=ejes(p));gira(h,'cabeza',1,g.cy||0);gira(h,'cabeza',0,g.cx||0);let col=0;
 for(const n in GE)if(GE[n].C&&g[n])col+=GE[n].C*g[n];gira(h,'columna',0,col+(g.col||0));gira(h,'columna',1,g.gy||0);
 for(const l of 'ID'){let o=0;for(const n in GE)if(n!=='cartas'&&GE[n][l])o+=g[n]||0;const r=[0,0,0,0];
  for(const n in GE){const v=GE[n][l];let w=g[n]||0;if(n==='cartas')w*=Math.max(0,1-o);if(w&&v)for(let j=0;j<4;j++)r[j]+=v[j]*w}
  gira(h,'brazo_'+l,0,r[0]);gira(h,'brazo_'+l,2,r[1]);gira(h,'antebrazo_'+l,0,r[2]);gira(h,'antebrazo_'+l,2,r[3])}}
function sentar(p,si,anim){const u=p.userData.av;if(!u)return;u.sentado=!!si;const C=u.capa,nt=si?'Sentarse':'Levantarse';u.tran=anim&&C&&C[nt]?{n:nt,t:0}:null;if(si&&!u.hueso){u.hueso={};for(const n of ['muslo_D','muslo_I','pierna_D','pierna_I'])u.hueso[n]=p.getObjectByName(n)}despierta(p,u.tran?C[nt].d*1000+60:40)}
function despierta(p,ms){const u=p.userData.av;upd(p,0);u.hasta=Math.max(u.hasta,performance.now()+ms);vivos.add(p);if(!raf){t0=performance.now();raf=requestAnimationFrame(paso)}}
function paso(t){const dt=Math.min(.1,(t-t0)/1000);t0=t;
 for(const p of vivos){const u=p.userData.av;   // dormido con ojos vivos (u.solo): solo parpadea y mira
  if(u.solo){if(t<u.hasta)u.solo=false;else{AVCARA.upd(p,u,dt);continue}}
  upd(p,dt);if(t>u.hasta&&!quieto(u)&&u.idl<.002){if(u.cara)u.solo=true;else vivos.delete(p)}}
 raf=vivos.size?requestAnimationFrame(paso):0}
// poses por pesos: u.obj (acción → peso meta, suman 1); cada cuadro los pesos van hacia la meta a razón de u.vel por segundo
// (fade en segundos) y, si suman menos de 1, se reparten para no caer a la pose de descanso. Las de dedos (a.dedo) van aparte.
function accion(u,c,rep){let a=u.acc[c.name];if(!a){a=u.acc[c.name]=u.mixer.clipAction(c);if(rep)a.setLoop(THREE.LoopRepeat,Infinity);else{a.setLoop(THREE.LoopOnce,1);a.clampWhenFinished=true}}
 if(!a.isScheduled()){a.reset().play();a.setEffectiveWeight(0)}return a}
function pesa(u,dt){const o=u.obj;if(!o)return;for(const [a] of o)if(!a.isScheduled()){a.reset().play();a.setEffectiveWeight(0)}
 const k=dt*u.vel;let tot=0;const on=[];
 for(const n in u.acc){const a=u.acc[n];if(a.dedo||!a.isScheduled())continue;const m=o.get(a)||0,w=a.getEffectiveWeight(),d=m-w;
  const nw=Math.abs(d)<=k?m:w+Math.sign(d)*k;if(nw<=0&&m<=0){a.stop();continue}a.setEffectiveWeight(nw);tot+=nw;on.push(a)}
 if(tot>0&&tot<.999)for(const a of on)a.setEffectiveWeight(a.getEffectiveWeight()/tot)}
// mezcla(p,{ApuntaI:.3,ApuntaC:.7},fade): varias poses a la vez (usa la variante del peinado si existe); quita el baile
function mezcla(p,pesos,fade=.25){const u=p&&p.userData.av;if(!u||!base)return;const obj=new Map();let tot=0,top=null,tw=0;
 for(const nom in pesos){const w=+pesos[nom]||0;if(w<=0)continue;const c=base.clips[nom+'_'+u.o.p]||base.clips[nom];if(!c){console.warn('[AV] sin pose',nom);continue}
  obj.set(accion(u,c),w);tot+=w;if(w>tw){tw=w;top=nom}}
 if(!tot)return;for(const [a,w] of obj)obj.set(a,w/tot);
 if(u.emo){u.emo=null;u.hasta=0}u.obj=obj;u.mez=pesos;u.nomPose=top;u.vel=fade>0?1/fade:0;
 if(fade<=0)for(const n in u.acc){const a=u.acc[n];if(a.dedo)continue;const w=obj.get(a)||0;if(w)a.setEffectiveWeight(w);else a.stop()}
 despierta(p,Math.max(0,fade)*1000+80)}
// pose: 'Reposo', 'AgarreFrente', 'ManoCabeza', 'PistolaSien', y las de la Ruleta (poses_ruleta.py)
function pose(p,nom,fade=.25){const u=p&&p.userData.av;if(!u||!base)return;if(u.nomPose===nom&&!u.emo&&u.obj&&u.obj.size===1)return;mezcla(p,{[nom]:1},fade)}
// baile en bucle ('Capoeira', 'Twerk'; blender/emotes.py) encima de la pose; AV.emote(p,null) regresa a la pose.
// Da false si el GLB no lo trae. Los clips cierran en bucle sin brinco; entrar y salir es con fundido.
function emote(p,nom,fade=.3){const u=p&&p.userData.av;if(!u||!base)return false;fade=Math.max(.02,fade);const c=nom?base.clips[nom]:null;if(nom&&!c)return false;
 const ya=u.emo;if((ya?ya.getClip():null)===c)return !!c;u.vel=1/fade;
 if(c){const a=accion(u,c,true);if(!ya)u.objPose=u.obj;u.obj=new Map([[a,1]]);u.emo=a;u.hasta=Infinity;despierta(p,0)}
 else{u.emo=null;u.obj=u.objPose||null;u.hasta=0;despierta(p,fade*1000+80)}
 return !!c}
const dur=nom=>{const c=base&&base.clips[nom];return c?c.duration:0};
// agarre de la mano lado 'I' o 'D', t de 0 (relajada) a 1 (cerrada)
function agarre(p,lado,t){const u=p.userData.av;if(!u)return;const a=u.acc['Agarre_'+(lado==='I'?'I':'D')];
 a.time=Math.max(0,Math.min(1,+t||0))*a.getClip().duration*.999;despierta(p,40)}
// pulgar derecho hacia el martillo (Amartilla_D), t de 0 a 1; se mezcla con el agarre (a 1 queda ~98 % en el martillo)
function amartilla(p,t){const u=p&&p.userData.av,a=u&&u.acc.Amartilla_D;if(!a)return;t=Math.max(0,Math.min(1,+t||0));a.setEffectiveWeight(t/(1.02-t));despierta(p,40)}
// post(p,fn): fn(dt) corre cada cuadro después de poses y gestos (el ragdoll pone ahí los huesos); null lo quita
function post(p,fn){const u=p&&p.userData.av;if(!u)return;u.post=fn||null;u.hasta=fn?Infinity:0;despierta(p,40)}
function sien(p,lado){const u=p.userData.av;if(!u)return null;const n='Sien_'+(lado==='I'?'I':'D');return p.getObjectByName(n+'_'+u.o.p)||p.getObjectByName(n)}
function pistola(p,si){const u=p.userData.av;if(u&&u.pistola)u.pistola.visible=!!si}
function cambiar(p,cod){const u=p.userData.av;if(!u)return p;const pelo=u.o.p;aplica(p,cod);
 if(u.o.p!==pelo&&u.mez){const mz=u.mez,em=u.emo&&u.emo.getClip().name;u.emo=null;u.obj=null;u.hasta=0;
  for(const k in u.acc)if(!u.acc[k].dedo)u.acc[k].stop();mezcla(p,mz,0);if(em)emote(p,em,0)}   // la pose depende del peinado
 return p}
function quita(p){const u=p&&p.userData.av;if(!u)return;vivos.delete(p);u.mixer.stopAllAction();u.mixer.uncacheRoot(p);
 for(const k in u.mat)u.mat[k].dispose();if(p.parent)p.parent.remove(p);p.userData.av=null}

// encoge(p,k): escala el personaje k veces alrededor de su cadera (sentado no se hunde ni flota); llamar después de ponerle posición
function encoge(p,k){if(!p||k===1)return;p.updateMatrixWorld(true);const a=p.getObjectByName('muslo_D'),b=p.getObjectByName('muslo_I');if(!a||!b){p.scale.multiplyScalar(k);return}
 const V=THREE.Vector3,h=a.getWorldPosition(new V()).add(b.getWorldPosition(new V())).multiplyScalar(.5);p.worldToLocal(h);
 p.position.add(h.multiplyScalar(p.scale.x*(1-k)).applyQuaternion(p.quaternion));p.scale.multiplyScalar(k)}
// asienta(p,y): sube o baja a p para que sus nalgas toquen un asiento a la altura y (mundo). Sentado, lo más bajo queda NALGA abajo
// de la articulación de la cadera (medido en Blender con chibi.glb v15, todas las prendas); la escala sale de la distancia entre muslos (.19).
const NALGA=.15;
function asienta(p,y){if(!p)return;p.updateWorldMatrix(true,true);const a=p.getObjectByName('muslo_D'),b=p.getObjectByName('muslo_I');if(!a||!b)return;
 const V=THREE.Vector3,A=a.getWorldPosition(new V()),B=b.getWorldPosition(new V()),d=y-((A.y+B.y)/2-NALGA*A.distanceTo(B)/.19),w=p.getWorldPosition(new V());
 w.y+=d;if(p.parent)p.parent.worldToLocal(w);p.position.copy(w)}
// AV.cara(p,{mira,emo,cam}): ojos vivos (c_av_cara.js)
function cara(p,o){const u=p&&p.userData.av;if(!u||!u.cara)return;AVCARA.cara(p,o);if(!vivos.has(p))despierta(p,0)}
window.AV={vivo:(p,ms)=>{if(p&&p.userData.av)despierta(p,ms)},cara,encoge,asienta,calma,K:.8,PAL,OPC,permite,RP,GE,gesto,mezcla,amartilla,post,leer,codificar,azar,listo:()=>listo().then(b=>{base=b;return b}),crear,crearYa,ya:()=>!!base,cambiar,pose,emote,dur,sentar,mueve,agarre,sien,pistola,quita,
 get codigoDef(){return codificar(DEF)},get alto(){return alto},
 // código propio guardado en localStorage (cont_av); si no hay, uno al azar que se queda
 mio(nuevo){let c=null;try{if(nuevo){const v=codificar(leer(nuevo)),cambia=localStorage.getItem('cont_av')!==v;localStorage.setItem('cont_av',v);if(cambia)setTimeout(()=>dispatchEvent(new Event('av-mio')))}c=localStorage.getItem('cont_av')}catch(e){}
  if(!c){c=azar();try{localStorage.setItem('cont_av',c)}catch(e){}}return codificar(leer(c))}};
})();

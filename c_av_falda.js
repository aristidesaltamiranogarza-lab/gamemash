// c_av_falda.js — AVFALDA: falda y vestido con huesos (chibi.glb v16; rig.py "falda y vestido sentados", ANIMACION.md lote 3).
// 3 anillos de 8 huesos (falda_k bajo la blusa, faldab_k a media falda, faldac_k en la rodilla; k=0 frente, sube hacia +x).
// Cada hueso gira sobre el eje X de la cadera (adelante/atrás). Caminando solo faldab sigue al muslo; al sentarse (muslo
// pasado de 35°) todo va hacia los valores que aprobó el usuario en blender/falda_panel.py. Se llama al final de upd() de c_avatar.js.
(function(){
const N=8,ZK=[0,1,2,3,4,3,2,1];                 // zona de cada k: frente, diagonal, lado, diagonal atrás, atrás
// sentada, por zona: [arriba, medio, rodilla, largo] (grados; + adelante, rodilla + hacia abajo; largo = escala de faldab)
const SV={falda:[[63.8,-3.93,3.99,.7],[67,-7.53,-2.16,.75],[50.3,0,0,.97],[-26,0,0,.6],[-9,0,0,.6]],
 vestido:[[52.3,-9.12,3.99,.7],[53.4,-7.17,.78,.75],[50.3,0,0,.97],[-18.9,22,-24.7,.6],[-6.48,14.4,1.83,.6]]};
const CF=[1,.9,.6,-.3,-.1],A0=35,A1=80,D=Math.PI/180;
const X=new THREE.Vector3(1,0,0),FW=new THREE.Vector3(0,0,1),DN=new THREE.Vector3(0,-1,0);
const rot=m=>{const q=new THREE.Quaternion();m.decompose(new THREE.Vector3(),q,new THREE.Vector3());return q};   // sin la escala del personaje
const v1=new THREE.Vector3(),v2=new THREE.Vector3(),q1=new THREE.Quaternion(),q2=new THREE.Quaternion(),m1=new THREE.Matrix4();
function prep(p,u){const f={b:[],pz:[]};let sk=null;
 p.traverse(o=>{if(o.isSkinnedMesh&&!sk&&o.skeleton.getBoneByName('falda_0'))sk=o.skeleton;if(o.isMesh&&/^(Abajo_3|Arriba_7)/.test(o.name))f.pz.push(o)});
 if(!sk)return null;
 const bind=n=>{const i=sk.bones.findIndex(b=>b.name===n);return i<0?null:m1.copy(sk.boneInverses[i]).invert().clone()};
 const cb=bind('cadera');f.cad=sk.getBoneByName('cadera');f.cq=rot(cb);
 for(const l of 'ID'){const a=bind('muslo_'+l),b=bind('pierna_'+l);if(!a||!b)return null;
  f['m'+l]=sk.getBoneByName('muslo_'+l);f['p'+l]=sk.getBoneByName('pierna_'+l)}
 for(let k=0;k<N;k++)for(const nm of ['falda_','faldab_','faldac_']){const b=sk.getBoneByName(nm+k),bm=bind(nm+k);if(!b||!bm)return null;
  const ax=X.clone().applyQuaternion(rot(bm).invert()).normalize();   // eje X de la cadera en el marco del hueso
  const pm=bind(b.parent.name);   // reposo local = el de las matrices de reposo (no lo que haya dejado un clip)
  f.b.push({b,k,nm,q0:rot(pm.invert().multiply(bm)),ax})}
 return f}
// cuánto se fue el muslo al frente (+) o atrás (-), en grados, medido en el marco de reposo de la cadera
function pitch(f,l){f['m'+l].getWorldPosition(v1);f['p'+l].getWorldPosition(v2);v2.sub(v1);
 f.cad.getWorldQuaternion(q1);v2.applyQuaternion(q1.invert()).applyQuaternion(f.cq).normalize();
 return Math.atan2(v2.dot(FW),v2.dot(DN))/D}
function upd(p,u){if(u.fal===undefined)u.fal=prep(p,u);const f=u.fal;if(!f)return;
 const pz=f.pz.find(o=>o.visible);if(!pz){if(f.on){for(const e of f.b){e.b.quaternion.copy(e.q0);e.b.scale.set(1,1,1)}f.on=0}return}
 f.on=1;const V=SV[/^Arriba_7/.test(pz.name)?'vestido':'falda'],AI=pitch(f,'I'),AD=pitch(f,'D');
 for(const e of f.b){const k=e.k,x=Math.sin(2*Math.PI*k/N),z=ZK[k];
  const A=x>.1?AI:x<-.1?AD:(z===0?Math.max(AI,AD):Math.min(AI,AD));
  const w=Math.min(1,Math.max(0,(A-A0)/(A1-A0))),s=V[z];
  const T=CF[z]*Math.max(0,A)-CF[4-z]*Math.max(0,-A);
  const ang=e.nm==='falda_'?-w*s[0]:e.nm==='faldab_'?-(w*s[1]+(1-w)*T):w*s[2];
  e.b.quaternion.copy(e.q0).multiply(q2.setFromAxisAngle(e.ax,ang*D));
  if(e.nm==='faldab_')e.b.scale.set(1,1+w*(s[3]-1),1)}}
window.AVFALDA={upd,SV};
})();

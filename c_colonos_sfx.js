// El motor (grabaciones, síntesis, fondo) vive en c_snd.js (SND); aquí solo el catálogo de Colonos.
// c_colonos_sfx.js — COSND: el sonido de Colonos. Cada jugada suena distinto: dados que traquetean y caen, madera al poner, carta que se voltea,
// cosecha que sube de tono carta por carta, ladrón, robo, trato, medallas y fanfarria. Si existe modelos/colonos/sonidos/<nombre>.mp3 (listado en
// modelos/colonos/sonidos/lista.json, ver SONIDOS_COLONOS.md) se usa la grabación; si no, se sintetiza aquí mismo con WebAudio (sin archivos).
// API: COSND.p(nombre, {i, v}) — i: índice en una serie (sube el tono), v: volumen 0..1. Respeta mute de game.js.
(function(){
const {sopla,tono,madera,marimba,PENTA}=SND.h;
const SINT={
 dados(t){for(let i=0;i<7;i++){const ti=t+i*.045+Math.random()*.03;sopla(ti,.03,2600+Math.random()*1800,4,'bandpass',.35);tono(ti,900+Math.random()*700,.03,.05,'triangle')}},
 dado_cae(t,o){madera(t,240+Math.random()*60,.55*(o.v||1));sopla(t,.04,3200,3,'bandpass',.2)},

 siete(t){tono(t,[220,150],.5,.25,'triangle');tono(t+.09,[207,140],.5,.18,'triangle')},
 camino(t){madera(t,330,.5);madera(t+.07,300,.3)},
 poblado(t){madera(t,220,.65);sopla(t+.02,.12,[900,500],1,'lowpass',.25)},
 ciudad(t){madera(t,170,.75);madera(t+.11,200,.5);sopla(t+.03,.18,[700,300],1,'lowpass',.3)},
 carta(t){sopla(t,.12,[1800,5200],1.4,'bandpass',.32)},
 voltea(t){sopla(t,.06,[2500,6000],1.2,'bandpass',.4);sopla(t+.05,.04,4000,3,'highpass',.2)},
 paga(t){for(let i=0;i<3;i++)sopla(t+i*.07,.1,[1500,4200],1.3,'bandpass',.25)},
 cobra(t,o){const i=o.i||0;sopla(t,.08,[2000,5000],1.4,'bandpass',.18);marimba(t+.02,PENTA[Math.min(PENTA.length-1,i)],.16,.45)},
 turno(t){marimba(t,293.66,.22,.5);marimba(t+.13,392,.2,.6)},
 ladron(t){tono(t,[130,70],.35,.5,'sine');sopla(t,.25,[600,200],1,'lowpass',.35);tono(t+.15,[311,293],.6,.1,'triangle');tono(t+.15,[466,440],.6,.07,'triangle')},
 roba(t){sopla(t,.18,[5000,1200],1.2,'bandpass',.35);tono(t+.08,[700,420],.18,.08,'triangle')},
 trato(t){sopla(t,.12,[1800,4500],1.3,'bandpass',.25);marimba(t+.1,659.25,.2,.4);marimba(t+.2,830.6,.2,.5)},
 medalla(t){[1046.5,1318.5,1568].forEach((f,i)=>tono(t+i*.06,f,1.1,.12,'sine',[[2.76,.2],[5.4,.06]]))},
 juega_k(t){sopla(t,.35,[2500,9000],.7,'highpass',.3);tono(t+.02,1280,.9,.1,'sine',[[1.51,.6],[2.33,.3]])},
 juega_c(t){madera(t,330,.5);madera(t+.14,300,.5)},
 juega_a(t){marimba(t,659.25,.2,.4);marimba(t+.09,880,.2,.45);marimba(t+.18,1318.5,.18,.6)},
 juega_m(t){for(let i=0;i<5;i++)tono(t+i*.07,2400+Math.random()*600,.18,.06,'sine',[[1.7,.5]])},
 juega_v(t){this.medalla(t)},
 toque(t){sopla(t,.025,3800,3,'bandpass',.16)},
 error(t){madera(t,150,.35);madera(t+.09,130,.3)},
 barco(t){madera(t,190,.6);sopla(t+.03,.2,[700,300],1,'lowpass',.22)},
 zarpa(t){sopla(t,.5,[400,1400],.8,'bandpass',.25);sopla(t+.2,.3,[1200,500],1,'lowpass',.18)},
 niebla(t){sopla(t,1.2,[300,1500],.6,'bandpass',.12)},
 isla(t){tono(t,880,1,.12,'sine',[[2.76,.2]]);tono(t+.35,880,1,.09,'sine',[[2.76,.2]])},
 pirata(t){madera(t,140,.7);tono(t+.1,[110,80],.4,.25,'sine')},
 oro(t){for(let i=0;i<4;i++)tono(t+i*.06+Math.random()*.02,3000+Math.random()*900,.15,.06,'sine',[[1.6,.4]])},
 gana(t){[523.25,659.25,783.99,1046.5].forEach((f,i)=>marimba(t+i*.12,f,.24,.6));[523.25,659.25,783.99].forEach(f=>tono(t+.55,f,1.6,.1,'triangle'))}};
// cobra: la grabación también sube de tono carta por carta; el mar de fondo es sonidos/mar.mp3
window.COSND=SND.crea('modelos/colonos/sonidos/',SINT,{amb:'mar',ambVol:.09,pre(n,o){if(n==='cobra'&&o.i)o.r=Math.pow(2,[0,2,4,7,9,12,14,16,19,21][Math.min(9,o.i)]/12)}});
})();

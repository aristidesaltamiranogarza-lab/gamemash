# Animación del personaje

Meta: animaciones como de juego bien hecho (quieto, caminar, sentarse, brincar, cartas, repartir, pistola a la sien, cargar al gato).

## Cómo se trabaja (acordado con el usuario, 25 nov 2026)
1. **Movimientos de cuerpo completo (quieto, caminar, correr, brincar, sentarse): nunca a mano.** Se toman del Universal Animation Library de Quaternius (CC0) y se pasan al Rig con `blender/anim_retarget.py`.
2. **Poses propias del juego (cartas, repartir, pistola, gato): por objetivos de la mano (IK) y empties**, no por ángulos a ojo. Accesorios pegados a la mano (Rig_Agarre, Sien_I/D ya existen).
3. **Revisar siempre con imágenes antes de enseñar**: `look` del MCP de Blender en modo `frames` (8 cuadros de lado, y 4 de frente y 3/4). Arreglar y volver a ver.
4. **Por etapas**: primero 3–5 poses clave para que el usuario las apruebe (barato cambiar), después tiempos y pulido.
5. Encima, por código en c_avatar.js: mezclas suaves, voltear la cabeza; nada de topes por juego.

## Escala (decidida)
- Chibi: 2.5 de alto en su .blend × AV.K 0.8 = **2.0** en el juego (hasta el pelo). Cadera 0.82, rodilla 0.45, tobillo 0.12 (unidades del .blend).
- Sillas de **mesa de juego: 0.95** (banco alto, pies en el aro). **Asientos de descanso (bancas, sillones, mecedoras, confidentes, sillas sueltas): 0.6**, pies colgando un poco. Pies planos solo con 0.27 (descartado: muebles de muñecas). Ya cambiados en los scripts de casona/barrio (falta hornear).

## Archivos
- Escena del personaje: **`C:\Users\aris1\OneDrive\Documentos\Untitled.blend`** (escena Chibi; objetos Rig, Frente, Ropa_n, Peinado_n, Rig_Pistola). Abrir con Blender 5.2. El MCP de Blender se conecta ahí (si dice addon viejo: `uvx mcp-for-blender install-addon`, reactivar el addon y Start MCP Server).
- Paquete: `blender/anim_src/Universal Animation Library[Standard]/Unreal-Godot/UAL1_Standard.glb` (sin root motion; `_RM` lo trae). No se sube (está en .gitignore); si falta, el usuario lo tiene en Descargas (`Universal Animation Library[Standard].zip`).
  Clips útiles: Idle_Loop, Walk_Loop, Walk_Formal_Loop, Jog_Fwd_Loop, Sprint_Loop, Jump_Start/Loop/Land, Sitting_Enter / Sitting_Idle_Loop / Sitting_Exit / Sitting_Talking_Loop, Idle_Talking_Loop, PickUp_Table, Interact, Pistol_*, Dance_Loop, Hit_*, Death01, Crouch_*.
- `blender/anim_retarget.py`: con la escena Chibi abierta, vía MCP:
  `exec(open(r'C:/Users/aris1/code/Continental/blender/anim_retarget.py', encoding='utf-8').read(), {'PRM': {'ABRE': 18.0}})`
  (para revisar sin exportar: `{'EXPORTA': False, 'VER': 'Camina', 'ABRE': 18.0}` y luego `look` frames con Rig_Pistola oculto; al final quitar la acción del Rig y volver a mostrar Rig_Pistola).
  - `K['CLIPS']`: nombre en el juego → clip del paquete. Agregar uno = una línea.
  - Método: cada hueso copia el giro en el mundo del suyo, medido desde el reposo; brazos/piernas se alinean antes a la dirección de reposo del maniquí (el chibi está en A abierta 24°). Cadera sube y baja a escala de la pierna.
  - Ajustes: `PESO` {'columna': .5, 'cabeza': .35} (cabeza grande: inclinarla parece mirar al piso), `ABRE` 18° (los brazos no cruzan la panza; el default del archivo es 10, usar 18).
  - Exporta `modelos/personaje/anim.glb` (~72 KB, solo huesos y las acciones nuevas vía pistas NLA). No toca chibi.glb ni la cadena rig.py → crupier.py → crupier_juntar.js.
- `c_avatar.js`: carga anim.glb junto con chibi.glb (`URL_ANIM ?v=1`, subir al reexportar; `CAPA=['Quieto','Camina']`). `capa()` arma interpolantes por hueso de HM (sin dedos), `capaPon()` mezcla encima del mixer al inicio de `mov()`: Quieto con peso idl·(1−w), Camina con peso w y tiempo = ph/2π ciclos (misma cadencia que antes). Saludo y baile por código van encima. Si anim.glb no carga, queda el paso/respiro a mano. HM ahora incluye manos y pies; la posición de la cadera se guarda/restaura (u.tocP).

## Hecho
- [x] Asientos de descanso a 0.6 (commit d3227b2).
- [x] Quieto y Camina en el juego (commit 64ddbdc). Revisado en Blender; en el juego solo por datos (sin probar en teléfono).
- [x] Sentarse, Sentado, Levantarse y Trota (anim.glb ?v=2). `AV.sentar(p,si,anim)`: anim=true (asientos de la casa, c_casa_sentar.js) toca Sentarse/Levantarse; la cadera solo se desliza al frente/atrás (el clip baja 0.30 a su silla; en asientos de 0.6 la cadera sentada queda a la altura de parado). Sentado es el primer cuadro, quieto (el loop solo mueve 2–3°; así no se anima cada cuadro). En la mesa (pose que no es Reposo) solo las piernas, las manos siguen con las cartas. Reemplaza el doblez por código (queda si no carga anim.glb).
- [x] Levantarse sin salto: SENT.paso deja `a.lev` y walk (c_casa3d.js) desliza el grupo del asiento al frente (1.2) durante el clip, con suavizado.
- [x] Quitado el sube/baja por código de c_casa3d.js cuando hay clips (doble con la cadera del clip).

- [x] Gestos de Mixamo (8 dic): `K['GESTOS']` en anim_retarget.py → anim_gestos.glb (`SOLO:'gestos'` lo rehace solo a él; corre sin abrir Blender: `blender.exe -b <Untitled.blend> --python-expr "exec(...{'PRM':{'ABRE':18.0,'SOLO':'gestos'}})"`). En el juego `AVG.pon(p,'Saluda',{loop,fade,desde,hasta,queda,fin})`.

## Siguiente
- [ ] Revisar en teléfono: sentarse/levantarse en asientos de la casa y el trote al caminar (solo revisado en Blender y por datos).
- [ ] Brincar.
- [ ] Trota (Jog_Fwd_Loop) ya está en anim.glb y `AV.mueve({tr:1})` lo usa, pero en la casa se probó y no gustó (se ve corriendo): la casa camina con Camina a `ph+=mv*3.1`. Si los pies patinan, mejor bajar la velocidad de la casa que trotar.
- [ ] Poses del juego por IK: cartas en la mano, repartir, pistola a la sien (ya hay PistolaSien en rig.py), cargar al gato (falló antes por poner ángulos a ojo).

## Sentarse bien (10 dic 2026) — estándar en la silla de la mesa de juego
Hecho y subido:
- [x] Lote 1 (8de9aeb): rig.py corta anillos de cadera y rodilla (`K['SIENTA_Z']`, `anillos()`) en pantalón, short y piernas (el pantalón H no tenía vértices entre 0.90 y 0.54) y `sienta_pesos()`: al frente el pliegue va en la articulación (CADERA 0.82), atrás la nalga sigue a la cadera hasta 0.10 abajo y pasa al muslo a 0.26 (`K['SIENTA_NALGA']`). `FALDA_Z` ahora (0.82, 0.72): arriba de la articulación la falda se volteaba como aro. chibi.glb v15 (cadena rig.py → crupier.py exportar → `node blender/crupier_juntar.js <carpeta con @gltf-transform>`; las dependencias se instalan con npm en una carpeta temporal).
- [x] Lote 2 (fe48d9c): `AV.asienta(p,y)` (c_avatar.js) pone las nalgas a la altura y; sentado lo más bajo queda `NALGA` 0.15 bajo la articulación (escala por distancia entre muslos / .19). Usado en c_mesa_pj.js (`COJIN` -.645 = cojín -.635 menos 1 cm) y c_casa_sentar.js (h del cojín). Medido en /prueba: jeans 0.6 cm y short 1.1 cm dentro del cojín. Asientos de la casa sin medir en el juego.
Probado y descartado: tela simulada (se arrugaba) y forma 'sentada' por reglas proyectada a las piernas (al usuario no le gustó: falda plana como charola, paralela a la silla y despegada del torso).
Siguiente (lote 3, decidido): faldas y vestido "a la Animal Crossing": 8 huesos de falda alrededor, cabeza de cada uno en el anillo de la falda justo bajo el cinto (bisagra tipo paraguas), la cintura 100% cadera y la playera la traslapa. En c_avatar.js cada hueso sigue a los muslos según su ángulo: frente hasta apoyarse sobre los muslos (carpa de 60–75°, nunca plana), lados 60–70% del frente, atrás casi nada (cuelga tras la nalga hasta el asiento). Pesos: 2 huesos más cercanos por ángulo, de cadera a hueso en un solo anillo bajo el cinto. Riesgo: estiramiento en las esquinas frente/lado y pellizco del doblez (falda de doble capa).
Primero una PRUEBA en Blender sin tocar chibi.glb: posar sentada y hoja de fotos (3/4, lado, arriba) junto a la falda parada; el usuario la aprueba antes de meterla al pipeline. Medir: traslape playera/falda ≥1 cm, frente 0.5–1.5 cm sobre los muslos, nada bajo el asiento, en sentado, Sentarse/Levantarse, caminar y bailes.
- [~] Prueba del lote 3 (10 dic, `blender/falda_prueba.py`, falda Abajo_3_M; falta vestido Arriba_7_M): medido, el muslo sentado sube a ~0.93 (sobre el cinto de la falda), así que el frente pide ~86°, no 60–75°. Lo que salió: 2×8 huesos. `falda_k` bisagra 0.97 (bajo la blusa), solo al sentarse (zona muerta: nada hasta 35° de muslo); `faldab_k` bisagra 0.90, siguen al muslo siempre (caminar, bailes). Todos giran sobre el eje X de la cadera (adelante/atrás), NO hacia afuera: hacia afuera salía el disco/charola. Factores por azimut CF=1, .9, .6, −.3 (diag. atrás se echa hacia atrás), −.1; atrás se acorta (escala) para no bajar del asiento. Bug viejo: la cintura de la falda tenía 40% de pierna (pesos automáticos) y asomaba como solapa bajo la blusa; ahora va 100% cadera. Medido: sentada −0.3 cm en 2 vértices; caminar y bailes ≤1.4 cm salvo Capoeira y Footwork de piso (~6 cm). Falta: aprobación del usuario a la hoja, vestido, meterlo a rig.py y el conductor en c_avatar.js.
- [x] Valores aprobados por el usuario (10 dic, panel en vivo `blender/falda_panel.py` sobre la copia `blender/falda_vivo.blend`; el tercer anillo `faldac_k` en la rodilla ~0.65). Sentada, grados sobre el eje X de la cadera (+ adelante; rodilla + hacia abajo) y largo = escala Y de faldab; los mismos valores están en INI del panel:
  - Falda: frente 63.8/−3.93/3.99/0.7 · diagonal 67/−7.53/−2.16/0.75 · lado 50.3/0/0/0.97 · diag. atrás −26/0/0/0.6 · atrás −9/0/0/0.6
  - Vestido: frente 52.3/−9.12/3.99/0.7 · diagonal 53.4/−7.17/0.78/0.75 · lado 50.3/0/0/0.97 · diag. atrás −18.9/22/−24.7/0.6 · atrás −6.48/14.4/1.83/0.6
- [x] En el juego (chibi.glb v16, c_av_falda.js AVFALDA; los clips ya no tocan los huesos falda*). Antes: rig.py (24 huesos falda/faldab/faldac, pesos de `pesar()` en falda_prueba.py, cintura de la falda 100% cadera) → exportar chibi.glb; c_avatar.js: faldab sigue al muslo siempre (CF=1,.9,.6,−.3,−.1), al sentarse mezcla hacia estos valores; revisar en /prueba.
Herramientas de revisión: Untitled.blend tiene la acción Sentado en el Rig (las de anim.glb importadas son empties); para probar chibi.glb final se importa en Untitled.blend y se copian las matrices de mundo de cada hueso del Rig en Sentado (pose por matrices, no por rotación local).

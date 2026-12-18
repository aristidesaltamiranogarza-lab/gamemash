# Colonos: Navegantes (expansión de barcos e islas)

Nombre: **Navegantes**. Arte, piezas y escenarios propios.

## Meta
Que salir al mar se sienta como una aventura: zarpar, descubrir una isla tapada y ganar el punto por llegar primero. Momento estrella: la loseta de niebla que se voltea.

## Hecho (ya existe en la base)
- Terrenos mar (6) y oro (7) en `colonos_data.js`; el tablero es una lista de hexágonos, así que un escenario es solo datos.
- Ganchos de expansión en `g_colonos.js` (`MODS`, `hk`, `G.ex`) y piezas extensibles en `PZ`.
- Agua viva en 3D (`c_colonos3d_agua.js`), puertos, FX y sonido desde el registro (COFX/COSND), bot y pruebas.

## Reglas
- **Barco** (madera + lana) en una orilla con mar; sale de tu poblado o ciudad, o sigue tu línea de barcos. Una vez por turno puedes mover el barco de la punta abierta (no el que hiciste ese turno).
- **Ruta más larga**: caminos y barcos cuentan juntos; se pasa de uno a otro solo en un poblado o una ciudad tuyos.
- **Islas**: el primer poblado de cada jugador en una isla nueva da 1 punto extra (ficha en la mesa).
- **Oro**: produce 1 (o 2 con ciudad) del recurso que elijas.
- **Pirata**: con el 7 se elige mover el ladrón o el pirata; el pirata en el mar bloquea los barcos de sus orillas y roba igual.
- **Niebla**: hexágonos tapados; al poner un barco o un camino junto a uno, se voltea (terreno y número al azar de su reserva) y quien lo descubre gana 1 recurso de ese terreno.
- Escenarios: **Islas nuevas** y **Niebla**, cada uno en 3–4 y 5–6, con puntos para ganar propios. Tableros anchos (bien en 21:9 horizontal).

## Pasos
| # | Paso | Esfuerzo | Necesita |
|---|------|----------|----------|
| 1 | Reglas en `g_colonos_nav.js` (barco, mover, pirata, oro, islas, niebla, ruta mixta), escenarios en `colonos_data.js`, bot que explora, pruebas en `tests/colonos.js` | medium | nada |
| 2 | 2D: tablero de forma libre, barcos, pirata, oro, niebla tapada (`colonos_plano.py` para el plano nuevo) y botones de barco/mover | medium | paso 1 |
| 3 | 3D: agua dentro del tablero entre islas, marco horneado que sigue la forma, barcos/pirata/oro/niebla en la mesa; medir en Medio y Ultra | **high** | paso 1; avisar antes |
| 4 | Piezas en Blender: barco por color, pirata, loseta de oro, loseta de niebla (QA y LOD) | medium | capturas para aprobar |
| 5 | Jugadas: zarpar, voltear niebla (pausa y caída, nivel Mérida), pirata, oro, punto de isla; sonidos con encargo en `SONIDOS_COLONOS.md` | medium | sonidos de ElevenLabs/freesound |
| 6 | Sala: elegir escenario con miniatura y «?»; resumen final con islas descubiertas | low | pasos 1–5 |

## Puntos débiles y herramientas
- Sonido (olas, vela, campana): ElevenLabs o freesound, con encargo escrito.
- Estética del barco y la niebla: capturas y aprobación del usuario; referencias si las trae (ChatGPT).
- Android: el tablero crece a ~40–50 hexágonos; medir en el teléfono antes de cerrar el paso 3.

## Siguiente
Navegantes terminado (pasos 1–6). Pendientes: ver en partida real la niebla que se abre al revelar; medir Medio en Android.

## Registro
- 16 dic 2026: plan escrito.
- 16 dic 2026: paso 1 hecho. g_colonos_nav.js (módulo nav: barco, mover, pirata, oro con capa 'oro', islas G.xp, niebla G.nb), escenarios islas/islas6/niebla/niebla6 en colonos_data.js (mapa de letras; par elige el de 5–6), bot explora con un campo de valor por mar; pruebas en tests/colonos.js. Para el cliente: acciones {t:'build',w:'b'}, {t:'mover',de,at}, {t:'robber',h:mar}, {t:'oro',r}; registro niebla {h,ter,num,r}, isla, pirata, mueve, oro; G.nb llega como cuántas quedan.
- 16 dic 2026: paso 2 hecho. CO2: tablero vectorial de forma libre (sin losetas de mar), niebla coT8, barcos (BOTE) en las orillas, pirata en su mar, la niebla que se voltea no mueve la cámara. UI: Barco en la bandeja, botón Mover barco (elige barco y destino), ladrón o pirata con el 7, tarjeta del oro. D.abiB/movB/dstB compartidos. Pendiente: plano horneado para estas formas cuando exista su marco 3D (paso 3) y animaciones (paso 5). Probar: /prueba?g=colonos&n=4&fase=main&esc=islas|niebla (&rob=1 para el pirata).
- 16 dic 2026: paso 3 hecho. CO3 arma Navegantes: sin losetas de mar, niebla de código (TC[8] y nubes), barco y pirata de código a nivel del agua (YW), al voltear niebla solo cambia esa loseta (retile + cae), cámara de frente en la mesa larga. CO3A salta mar y niebla. Agua viva por isla (D.costas, dist a la isla más cercana). Marcos horneados tablero_islas/islas6/niebla/niebla6 (forma.js con islas, colonos_tablero.py con agua y paredes por isla; ~6 min los 4). Medido (render directo, pane oculto): islas Ultra 16.4 ms vs base 18.1; Medio 12.5 vs 6.9; niebla6 Ultra 20.5, Medio 14.2.
- 16 dic 2026: paso 4, barco y pirata. blender/colonos_nav_piezas.py (`-- vista` capturas, `-- exportar` → modelos/colonos/nav.glb, cuantizado): barco con casita de popa del poblado, franjas, cofa, timón, farol, vela con franja del jugador; pirata con dos mástiles y velas negras con franja roja. CO3P.pieza('b') y CO3P.pirata() (LOD _l en Alto; Medio sigue de código). Loseta de oro: ya estaba (alto/oro.glb). Aprobado por el usuario.
- 18 dic 2026: paso 4 cerrado. La niebla ya no es loseta: c_colonos3d_niebla.js (CO3N), volumétrica en tiempo real (raymarching con ruido Perlin-Worley 3D, un banco continuo entre hex vecinos, lomas bajas sin repetir, se sube y se abre al revelar). Ultra 36 pasos con sombra propia (72 FPS en la laptop), Alto 16, Medio 8; ?u=noniebla vuelve a las nubes de código. Tableros de Navegantes horneados de nuevo con marco de bandeja (rectángulo redondo).
- 18 dic 2026: paso 5 hecho. Sonidos de ElevenLabs (camino, barco, zarpa, niebla, isla, pirata, oro). CO3: el barco movido navega de su orilla a la nueva (navega(): gira, se mece), el pirata navega entre mares, la niebla se abre y tras una pausa la loseta cae con peso (polvo, sacudida) y luego su número. COFX: oro vuela del hex de oro a la mano, punto de isla con medalla y reacción, soplos en 2D.
- 18 dic 2026: paso 6 hecho. Sala: «Mapa» con miniatura de cada escenario (Isla, Islas nuevas, Niebla; la forma sale de colonos_data.js) y «?» de una línea; elegirlo pone los puntos del mapa. Resumen final: puntos por isla descubierta (G.xp) con su ícono.

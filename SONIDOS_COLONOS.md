# Sonidos de Colonos — encargo para un generador de efectos

Hoy el juego ya suena: c_colonos_sfx.js (COSND) sintetiza cada efecto. Con grabaciones de verdad se siente mucho mejor.
Generarlas con un generador de efectos de sonido (por ejemplo ElevenLabs Sound Effects); los textos de abajo van en inglés porque así salen mejor.

## Cómo entregarlas
- Formato: MP3 mono 44.1 kHz, 128 kbps. Sin silencio al inicio (el golpe en el primer milisegundo), cola corta, pico a −3 dB.
- Nada de música ni voces, salvo donde se pide. Que suenen cálidos y de madera: mesa de juego, no videojuego de arcade.
- Nombre del archivo = la clave de la tabla. Si hay variantes: `poblado_1.mp3`, `poblado_2.mp3`…
- Mandarlas en un zip. Aquí van a `modelos/colonos/sonidos/` y se listan en `lista.json`, por ejemplo
  `{"dados":"dados.mp3","poblado":["poblado_1.mp3","poblado_2.mp3"]}`. Lo que no esté en la lista se sigue sintetizando.

## La lista (en orden de importancia)
| Clave | Cuándo suena | Duración | Variantes | Texto para el generador |
|---|---|---|---|---|
| dados | Tiras los dados | 0.7 s | 2 | Two wooden dice shaken briefly in a cupped hand, then released and rolling onto a wooden table, close-up, dry, no reverb |
| dado_cae | Cada dado toca la mesa | 0.25 s | 3 | Single small wooden die landing on a thick wooden tabletop, one short knock with a tiny bounce |
| poblado | Pones un poblado | 0.4 s | 2 | Small wooden game piece placed firmly on a wooden board game, satisfying soft knock, close-up |
| ciudad | Pones una ciudad | 0.5 s | 2 | Heavier wooden game piece set down on a board with a solid double knock, warm and satisfying |
| camino | Pones un camino | 0.35 s | 2 | Thin wooden stick laid down on a wooden game board, light click and short slide |
| carta | Una carta va o viene | 0.25 s | 3 | Single playing card flicked and sliding across a felt table, soft swish |
| voltea | Se voltea una carta de desarrollo | 0.3 s | 2 | Thick cardboard card flipped over quickly, crisp snap and short whoosh |
| cobra | Te llega una carta de la cosecha (sube de tono sola) | 0.4 s | 1 | Soft wooden marimba single note with a faint card swish, gentle and rewarding |
| paga | Pagas al banco | 0.5 s | 2 | Small stack of cards tossed onto a wooden table, quick shuffle swish |
| turno | Empieza tu turno | 0.8 s | 1 | Two gentle ascending wooden marimba notes, warm, friendly cue |
| siete | Sale 7 (ladrón) | 0.8 s | 1 | Low ominous wooden thump followed by a short descending minor two-note cello pluck |
| ladron | Se mueve el ladrón | 0.7 s | 2 | Heavy hooded figure piece hopping and landing with a deep thud on a wooden board, slight dust |
| roba | Te roban o robas una carta | 0.4 s | 1 | Quick sneaky card snatch, fast swish pulling away |
| trato | Se cierra un trato | 0.7 s | 1 | Two cards exchanged with a swish followed by a warm short two-note marimba resolve |
| juega_k | Juegas Caballero | 0.9 s | 1 | Short sword drawn from a leather scabbard, clean metallic ring, no battle sounds |
| juega_m | Juegas Monopolio | 0.8 s | 1 | Handful of old brass coins sliding into a small pile, brief jingle |
| juega_a | Juegas Abundancia | 0.8 s | 1 | Woven basket set down with wheat rustle and a soft bright three-note marimba flourish |
| juega_c | Juegas Construir caminos | 0.7 s | 1 | Two wooden planks laid down on gravel one after the other, light hammer tap |
| juega_v | Sale un punto de victoria | 1 s | 1 | Small church bell single soft strike far away, warm, short tail |
| medalla | Ganas ruta más larga o ejército más grande | 1.2 s | 1 | Bright small brass medal clink followed by a sparkling short three-note chime, celebratory but short |
| error | Algo no se puede | 0.3 s | 1 | Soft muted double wooden knock, gentle negative cue |
| gana | Alguien gana | 3 s | 1 | Short joyful folk fanfare on marimba, acoustic guitar strum and soft hand percussion, ends on a warm major chord |

## Navegantes y camino (hechos 18 dic 2026, ElevenLabs sfx v3)
Ya en lista.json. barco y pirata suenan al caer en 3D (c_colonos3d.js); zarpa, niebla, isla, pirata y oro desde el registro (c_colonos_fx.js). niebla va a −9 dB.
| Clave | Cuándo suena | Duración | Variantes | Texto para el generador |
|---|---|---|---|---|
| camino | Pones un camino | 0.35 s | 2 | Thin wooden stick laid down on a wooden game board, light click and short slide |
| barco | Pones un barco | 0.5 s | 2 | Small wooden toy boat set down on a wooden board game, hollow wooden knock with a faint water lap, close-up |
| zarpa | Mueves un barco | 0.8 s | 2 | Small sailing boat gliding a short distance, one canvas sail flap and a gentle water swish against a wooden hull |
| niebla | Se revela un hex de niebla | 1.5 s | 1 | Soft airy whoosh of mist parting and lifting, gentle breathy wind swell rising then fading, subtle, no chimes |
| isla | Descubres una isla nueva (punto) | 1.2 s | 1 | Distant ship bell, two soft strikes over calm sea, warm discovery cue, short tail |
| pirata | Se mueve el pirata | 0.8 s | 1 | Heavy wooden ship piece thudding onto a wooden board, creak of old timber and a short low rope groan |
| oro | Cobras del río de oro | 0.5 s | 2 | A few small gold nuggets dropped into a wooden bowl, bright short clinks, close-up |

## Ambiente (opcional, después)
| Clave | Duración | Texto |
|---|---|---|
| mar | 30 s en bucle | Gentle sea waves on a small island shore with distant seagulls, calm, seamless loop |

# Prueba del lote 3 de sentarse (ANIMACION.md): falda con 2x8 huesos sobre una COPIA de Untitled.blend, sin tocar chibi.glb.
# Arriba falda_k (bisagra HZ=0.97, bajo la blusa; solo al sentarse, zona muerta A0) y abajo faldab_k (bisagra HB=0.90; sigue a los muslos siempre).
# Uso: blender -b copia.blend --python blender/falda_prueba.py -- medir|hoja|diag [Pieza]   (env CF=1,0.9,0.6,-0.3,-0.1 EXP=1 NOBLUSA=1 NOFADE=1 OUT=carpeta)
import bpy, math, sys, os
from mathutils import Vector as V, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
ARG = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else ['medir']
MODO = ARG[0]; PIEZA = ARG[1] if len(ARG) > 1 else 'Abajo_3_M'
OUT = os.environ.get('OUT', os.path.join(os.environ.get('TEMP', '.'), 'falda'))
os.makedirs(OUT, exist_ok=True)
HZ = float(os.environ.get('HZ', '0.97')); HB = float(os.environ.get('HB', '0.90')); HC = float(os.environ.get('HC', '0.65')); N = 8; HEM = 0.52
CF = [1.0, 0.9, 0.65, 0.35, 0.12]          # factor por azimut: frente, diagonal, lado, diag. atras, atras
rig = bpy.data.objects['Rig']; sc = [s for s in bpy.data.scenes if rig.name in s.objects][0]
bpy.context.window.scene = sc
falda = bpy.data.objects[PIEZA]
VEST = PIEZA.startswith('Arriba')
VIS = (['Cojin', 'cam'] + [x for x in os.environ.get('SOLO','').split(',') if x]) if os.environ.get('SOLO') else ['Cojin', 'cam', 'Base', 'Cuerpo_M', 'Pelo_1', 'Cejas_1', 'Boca_1', 'Nariz_1', 'Mangas_1_M', 'Piernas_M', PIEZA] + ([] if VEST else ['Arriba_3_M'])
for o in sc.objects:
    if o.type in ('MESH', 'CURVE', 'EMPTY', 'ARMATURE') and o != rig: o.hide_render = o.name not in VIS
me = falda.data
RM = me if (VEST or PIEZA == 'Abajo_3_M') else bpy.data.objects['Abajo_3_M'].data   # huesos: de la falda si la pieza no es falda ni vestido
def ring(z, phi):     # punto del anillo de la falda (malla en reposo) mas cercano a z en direccion phi (0 = frente -y)
    d = V((math.sin(phi), -math.cos(phi), 0))
    best = max((v.co for v in RM.vertices if abs(v.co.z - z) < 0.03), key=lambda c: V((c.x, c.y, 0)).normalized().dot(d) + 0*c.z)
    return best
# --- huesos
bpy.context.view_layer.objects.active = rig
for o in bpy.context.selected_objects: o.select_set(False)
rig.select_set(True); bpy.ops.object.mode_set(mode='EDIT')
eb = rig.data.edit_bones
for k in range(N):
    phi = 2 * math.pi * k / N
    h = ring(HZ, phi); t = ring(HEM if not VEST else 0.50, phi)
    m = ring(HB, phi); out = V((math.sin(phi), -math.cos(phi), 0))
    b = eb.new('falda_%d' % k); b.head = h; b.tail = m; b.parent = eb['cadera']; b.align_roll(out)
    q = ring(HC, phi)
    c = eb.new('faldab_%d' % k); c.head = m; c.tail = q; c.parent = b; c.align_roll(out)
    d = eb.new('faldac_%d' % k); d.head = q; d.tail = t; d.parent = c; d.align_roll(out)   # rodilla: dobla hacia abajo al sentarse
bpy.ops.object.mode_set(mode='OBJECT')
# --- pesos: arriba del anillo, como estaba (sin muslos); del anillo hacia abajo, 2 huesos por azimut
def pesar(ob, z_hi, z_lo, solo_cadera=False, vest=None):
    vest = VEST if vest is None else vest
    gi = {g.index: g for g in ob.vertex_groups}
    G = [ob.vertex_groups.new(name='falda_%d' % k) for k in range(N)]
    GB = [ob.vertex_groups.new(name='faldab_%d' % k) for k in range(N)]
    GC = [ob.vertex_groups.new(name='faldac_%d' % k) for k in range(N)]
    cad = ob.vertex_groups.get('cadera') or ob.vertex_groups.new(name='cadera')
    for v in ob.data.vertices:
        z = v.co.z
        if z >= z_hi:
            if vest and not solo_cadera:   # vestido: el cuerpo se queda como estaba, sin muslos ni piernas
                w = {gi[g.group].name: g.weight for g in v.groups if not gi[g.group].name.startswith(('muslo', 'pierna'))}; tot = sum(w.values())
                for g in list(v.groups): gi[g.group].remove([v.index])
                if tot < 1e-4: w, tot = {'cadera': 1.0}, 1.0
                for n, x in w.items(): ob.vertex_groups[n].add([v.index], x / tot, 'REPLACE')
            elif not solo_cadera:   # la cintura de la falda: toda con la cadera (los pesos automaticos le daban pierna)
                for g in list(v.groups): gi[g.group].remove([v.index])
                cad.add([v.index], 1.0, 'REPLACE')
            continue
        t = 1.0 if z <= z_lo else (z_hi - z) / (z_hi - z_lo)
        if solo_cadera:   # la parte de columna se queda; solo lo de cadera pasa a los huesos
            wc = next((g.weight for g in v.groups if gi[g.group].name == 'cadera'), 0.0)
            if wc < 1e-4: continue
            cad.add([v.index], wc * (1 - t), 'REPLACE') if wc * (1 - t) > 1e-4 else cad.remove([v.index])
            phi = math.atan2(v.co.x, -v.co.y) % (2 * math.pi); s = phi / (2 * math.pi / N); k0 = int(s) % N; f = s - int(s)
            G[k0].add([v.index], wc * t * (1 - f), 'REPLACE'); G[(k0 + 1) % N].add([v.index], wc * t * f, 'REPLACE'); continue
        viejo = {gi[g.group].name: g.weight for g in v.groups if not gi[g.group].name.startswith(('muslo', 'pierna'))}
        for g in list(v.groups): gi[g.group].remove([v.index])
        tot = sum(viejo.values()) or 1.0
        for n, w in viejo.items():
            if w * (1 - t) > 1e-4: ob.vertex_groups[n].add([v.index], w / tot * (1 - t), 'REPLACE')
        if not viejo and t < 1: cad.add([v.index], 1 - t, 'REPLACE')
        phi = math.atan2(v.co.x, -v.co.y) % (2 * math.pi); s = phi / (2 * math.pi / N); k0 = int(s) % N; f = s - int(s)
        GG = GC if z <= HC + 0.005 else GB if z <= HB + 0.005 else G
        GG[k0].add([v.index], t * (1 - f), 'REPLACE'); GG[(k0 + 1) % N].add([v.index], t * f, 'REPLACE')
if not os.environ.get('NOPESO'): pesar(falda, HZ + 0.03, HZ - 0.005)
def cintura(ob, z0=1.08, z1=0.96):
    # el ruedo de la blusa va con la cadera (la columna se desvanece hacia abajo): la falda no se asoma
    gi = {g.index: g.name for g in ob.vertex_groups}; col = ob.vertex_groups.get('columna'); cad = ob.vertex_groups.get('cadera') or ob.vertex_groups.new(name='cadera')
    if not col: return
    for v in ob.data.vertices:
        if v.co.z >= z0: continue
        w = {gi[g.group]: g.weight for g in v.groups}; c = w.get('columna', 0)
        if c <= 0: continue
        u = max(0.0, min(1.0, (v.co.z - z1) / (z0 - z1))); u = u * u * (3 - 2 * u); nc = c * u
        cad.add([v.index], w.get('cadera', 0) + c - nc, 'REPLACE')
        col.add([v.index], nc, 'REPLACE') if nc > 1e-4 else col.remove([v.index])
if not os.environ.get('NOFADE'): cintura(bpy.data.objects['Arriba_3_M'])
if MODO == 'armar': pesar(bpy.data.objects['Arriba_7_M'], 0.995, HZ - 0.005, vest=True)   # el vestido tambien, con los mismos huesos
if not VEST and not os.environ.get('NOBLUSA'): pesar(bpy.data.objects['Arriba_3_M'], HZ + float(os.environ.get('BZ', '0.09')), HZ - 0.005, True)
# --- conductor (lo que ira en c_avatar.js): angulo por hueso desde el giro de cada muslo respecto a la cadera
pb = rig.pose.bones
for k in range(N): pb['falda_%d' % k].rotation_mode = pb['faldab_%d' % k].rotation_mode = pb['faldac_%d' % k].rotation_mode = 'QUATERNION'
def pitch(lado):      # cuanto se fue el muslo al frente (+) o atras (-), en grados, en el espacio de la cadera
    c = pb['cadera'].matrix.to_3x3(); m = pb['muslo_' + lado]
    t = c.inverted() @ (m.tail - m.head).normalized()       # en cadera: -z abajo? cadera apunta +z (arriba)
    # cadera: y local = arriba del cuerpo; ejes de pose de hueso: y a lo largo. usar mundo del rig con la rotacion de cadera
    return t
EXP = float(os.environ.get('EXP', '2'))
CK = [float(x) for x in os.environ.get('CK', '0.85,0.8,0.45,0,0').split(',')]   # doblez en la rodilla al sentarse
CF = [float(x) for x in os.environ.get('CF', '1,0.95,0.85,0.35,0').split(',')]   # frente..atras: cuanto sigue al muslo
def conducir(F=0.95, seat=None, rep=False):
    # cada hueso gira sobre el eje X de la cadera (adelante/atras), como las piernas: la falda las acompana sin abrirse en disco
    C = pb['cadera'].matrix.to_3x3(); R0 = rig.data.bones['cadera'].matrix_local.to_3x3()
    def loc(v): return R0 @ (C.inverted() @ v)
    P = {}
    for lado in ('I', 'D'):
        m = pb['muslo_' + lado]; t = loc((m.tail - m.head).normalized()); P[lado] = math.degrees(math.atan2(-t.y, -t.z))
    out = []
    for k in range(N):
        phi = 2 * math.pi * k / N; x = math.sin(phi); az = min(k, N - k)
        if x > 0.1: A = P['I']
        elif x < -0.1: A = P['D']
        else: A = max(P['I'], P['D']) if az == 0 else min(P['I'], P['D'])
        A0 = float(os.environ.get('A0', '35')); cur = lambda u: 86.0 * (max(0.0, u - A0) / (86.0 - A0)) ** EXP   # poco al caminar, todo al sentarse
        a = (CF[az] * cur(max(0.0, A)) - CF[4 - az] * cur(max(0.0, -A))) * F
        T = (CF[az] * max(0.0, A) - CF[4 - az] * max(0.0, -A))      # total: sigue al muslo
        a = max(-88.0, min(88.0, a)); T = max(-88.0, min(88.0, T))
        kk = CK[az] * cur(max(0.0, A)) * F
        for nb, ang in (('falda_%d' % k, a), ('faldab_%d' % k, T - a), ('faldac_%d' % k, -kk)):
            b = pb[nb]; ax = rig.data.bones[nb].matrix_local.to_3x3().inverted() @ V((1, 0, 0))
            b.rotation_quaternion = Quaternion(ax, math.radians(-ang)); b.scale = (1, 1, 1)
        out.append((round(a), round(T - a), round(kk)))
    bpy.context.view_layer.update()
    if seat is not None and os.environ.get('CORTA', '1') == '1':   # sentada: el frente se acorta hasta la rodilla (sin pico)
        for k in range(N):
            if min(k, N - k) > 2: continue
            b = pb['faldab_%d' % k]; x = math.sin(2 * math.pi * k / N)
            kn = rig.matrix_world @ pb['pierna_' + ('I' if x >= 0 else 'D')].head
            h = rig.matrix_world @ b.head; t = rig.matrix_world @ pb['faldac_%d' % k].tail
            L = (t - h).length; want = abs(h.y - kn.y) + float(os.environ.get('PASA', '0.07'))
            if L > 1e-3 and want < L: b.scale = (1, max(0.3, want / L), 1)
        bpy.context.view_layer.update()
    if seat is not None:
        for k in range(N):
            if min(k, N - k) < 2: continue   # el frente cuelga delante del cojin
            b = pb['faldab_%d' % k]; hz = (rig.matrix_world @ b.head).z; tz = (rig.matrix_world @ pb['faldac_%d' % k].tail).z
            if tz < seat + 0.05 and hz - tz > 1e-3:
                b.scale = (1, max(0.3, (hz - seat - 0.05) / (hz - tz)), 1)
        bpy.context.view_layer.update()
    if rep: print('angulos', out, 'pitch I %.0f D %.0f' % (P['I'], P['D']))
    return out
IDX = {}
def apoyar(holg=0.005):
    # sentada: cada panel del frente baja hasta casi tocar los muslos (no flota) y el de abajo sigue la pendiente del muslo
    dg = bpy.context.evaluated_depsgraph_get()
    lo = bpy.data.objects['Piernas_M']; e = lo.evaluated_get(dg); m = e.to_mesh()
    bvh = BVHTree.FromPolygons([lo.matrix_world @ v.co for v in m.vertices], [tuple(p.vertices) for p in m.polygons]); e.to_mesh_clear()
    if not IDX:
        gi = {g.index: g.name for g in falda.vertex_groups}
        for k in range(N):
            ns = ('falda_%d' % k, 'faldab_%d' % k, 'faldac_%d' % k)
            IDX[k] = [v.index for v in me.vertices if v.co.z < HB + 0.01 and sum(g.weight for g in v.groups if gi[g.group] in ns) >= 0.5]
    def holgura_k(k):
        dg = bpy.context.evaluated_depsgraph_get(); e = falda.evaluated_get(dg); mm = e.to_mesh(); M = falda.matrix_world; w = 9
        for i in IDX[k]:
            p = M @ mm.vertices[i].co; loc, nor, _, _ = bvh.find_nearest(p, 0.3)
            if loc is not None: w = min(w, (p - loc).dot(nor))
        e.to_mesh_clear(); return w
    def pon(nb, ang):
        b = pb[nb]; ax = rig.data.bones[nb].matrix_local.to_3x3().inverted() @ V((1, 0, 0))
        b.rotation_quaternion = Quaternion(ax, math.radians(-ang)); bpy.context.view_layer.update()
    res = {}
    for k in (0, 1, 7, 2, 6):
        a0 = None
        for a in range(10, 90, 2):
            pon('falda_%d' % k, a); pon('faldab_%d' % k, 0)
            if holgura_k(k) >= holg: a0 = a; break
        a0 = a0 or 88; pon('falda_%d' % k, a0); b0 = 0
        for b in range(-2, -50, -2):
            pon('faldab_%d' % k, b)
            if holgura_k(k) < holg: break
            b0 = b
        pon('faldab_%d' % k, b0); res[k] = (a0, b0)
    print('APOYO', res)
def medir(tag, seat=None):
    dg = bpy.context.evaluated_depsgraph_get()
    def malla(n):
        o = bpy.data.objects[n]; e = o.evaluated_get(dg); m = e.to_mesh()
        vs = [o.matrix_world @ v.co for v in m.vertices]; ps = [tuple(p.vertices) for p in m.polygons]; e.to_mesh_clear(); return vs, ps
    lv, lp = malla('Piernas_M'); bvh = BVHTree.FromPolygons(lv, lp)
    fv, _ = malla(PIEZA)
    if not VEST:
        bv, bp = malla('Arriba_3_M'); bb = BVHTree.FromPolygons(bv, bp); afu = 0
        for i, p in enumerate(fv):
            if me.vertices[i].co.z > 0.92:
                loc, nor, idx, d = bb.find_nearest(p, 0.1)
                if loc is not None and (p - loc).dot(nor) > 0.002: afu += 1
        nb = sum(1 for p in bv if (lambda r: r[0] is not None and (p - r[0]).dot(r[1]) < 0)(bvh.find_nearest(p, 0.2)))
        print('   blusa: falda asoma %d, piernas atraviesan blusa %d' % (afu, nb))
    W = [max((g.weight for g in v.groups if falda.vertex_groups[g.group].name.startswith('falda')), default=0) for v in me.vertices]
    peor = 9; n_in = 0
    for i, p in enumerate(fv):
        if me.vertices[i].co.z > HZ + 0.01: continue
        loc, nor, idx, d = bvh.find_nearest(p, 0.2)
        if loc is None: continue
        s = (p - loc).dot(nor)
        if s < 0.0:
            n_in += 1
            if DIAG: c=me.vertices[i].co; print('  in az%.0f z%.2f s%.1f'%(math.degrees(math.atan2(c.x,-c.y)),c.z,s*100))
        peor = min(peor, s)
    zmin = min(p.z for p in fv)
    print('%s: holgura min %.1f cm, dentro %d, ruedo z %.3f%s' % (tag, peor * 100, n_in, zmin, '' if seat is None else ' asiento %.3f' % seat))
rig.animation_data_create()
def accion(n, f):
    for b in pb:   # lo que la accion no tiene llaves no se queda de la anterior
        b.location = (0, 0, 0); b.rotation_quaternion = (1, 0, 0, 0); b.rotation_euler = (0, 0, 0); b.scale = (1, 1, 1)
    a = bpy.data.actions[n]; rig.animation_data.action = a
    try: rig.animation_data.action_slot = rig.animation_data.action_suitable_slots[0]
    except Exception: pass
    sc.frame_set(f); bpy.context.view_layer.update()
SEAT = lambda: (rig.matrix_world @ pb['cadera'].head).z - 0.15
DIAG = MODO=='diag'
if MODO == 'armar':   # copia para el panel en vivo (blender/falda_panel.py): huesos y pesos en falda y vestido, sentada, con cojin
    accion('Sentado', 1); conducir(1.0, SEAT())
    seat = SEAT(); c = rig.matrix_world @ pb['cadera'].head
    bpy.ops.mesh.primitive_cube_add(size=1, location=(c.x, c.y - 0.05, seat - 0.04)); coj = bpy.context.active_object
    coj.scale = (0.62, 0.6, 0.08); coj.name = 'Cojin'
    mt = bpy.data.materials.new('cojin'); mt.diffuse_color = (0.25, 0.2, 0.17, 1); coj.data.materials.append(mt)
    for o in sc.objects:
        if o.type == 'MESH': o.hide_set(o.name not in VIS + ['Arriba_3_M'])
    bpy.ops.wm.save_as_mainfile(filepath=os.environ['VIVO'], copy=True); print('VIVO', os.environ['VIVO']); raise SystemExit

if MODO == 'brim':
    accion('Quieto', 1); conducir(1.0, rep=True); dg = bpy.context.evaluated_depsgraph_get(); e = falda.evaluated_get(dg); m = e.to_mesh()
    Mc = pb['cadera'].matrix @ rig.data.bones['cadera'].matrix_local.inverted()
    gi = {g.index: g.name for g in falda.vertex_groups}
    L = sorted(((m.vertices[i].co - Mc @ v.co).length, i) for i, v in enumerate(falda.data.vertices) if v.co.z > 0.93)[-6:]
    for d, i in L:
        v = falda.data.vertices[i]; print('BR %.3f z%.3f r(%.3f,%.3f)' % (d, v.co.z, v.co.x, v.co.y), {gi[g.group]: round(g.weight, 2) for g in v.groups})
if MODO == 'dump':
    import json
    accion('Quieto', 1); dg = bpy.context.evaluated_depsgraph_get(); o = falda; e = o.evaluated_get(dg); m = e.to_mesh()
    json.dump([[tuple(v.co), tuple(w.co)] for v, w in zip(m.vertices, o.data.vertices)], open(os.path.join(OUT, 'dump_%s.json' % os.environ.get('TAG','x')), 'w'))
    print('mods', [(md.type, getattr(md,'use_bone_envelopes',None), getattr(md,'use_deform_preserve_volume',None)) for md in o.modifiers])
if MODO == 'ang':
    for n,f in (('Quieto',1),('Camina',7),('Camina',20)):
        accion(n,f); conducir(1.0, rep=True)
    bpy.context.view_layer.update(); o=bpy.data.objects['Arriba_3_M']; dg=bpy.context.evaluated_depsgraph_get()
    accion('Quieto',1); [setattr(pb['falda_%d'%k],'rotation_quaternion',(1,0,0,0)) for k in range(N)]; bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get()
    e=o.evaluated_get(dg); m=e.to_mesh(); print('ident max mov', max(((o.matrix_world@v.co)-(o.matrix_world@w.co)).length for v,w in zip(m.vertices,o.data.vertices) if w.co.z<0.95))
if MODO == 'diag':
    accion('Sentado', 1); conducir(1.0, SEAT(), rep=True); medir('Sentado', SEAT())
if MODO == 'medir':
    accion('Sentado', 1)
    for F in (1.0,):
        conducir(F, SEAT(), rep=True); medir('Sentado F%.2f' % F, SEAT())
    for n in ('Sentarse', 'Levantarse', 'Camina', 'Quieto', 'HipHop', 'Macarena', 'House', 'Capoeira', 'Footwork', 'Clasico'):
        a = bpy.data.actions[n]; f0, f1 = a.frame_range
        for f in [f0 + (f1 - f0) * i / 5 for i in range(6)]:
            accion(n, int(f)); sentado = n in ('Sentarse', 'Levantarse')
            conducir(1.0, SEAT() if sentado else None); medir('%s f%d' % (n, f))
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'falda_%s.blend' % PIEZA), copy=True)
def holgura():
    dg = bpy.context.evaluated_depsgraph_get()
    def malla(n):
        o = bpy.data.objects[n]; e = o.evaluated_get(dg); m = e.to_mesh()
        vs = [o.matrix_world @ v.co for v in m.vertices]; ps = [tuple(p.vertices) for p in m.polygons]; e.to_mesh_clear(); return vs, ps
    lv, lp = malla('Piernas_M'); bvh = BVHTree.FromPolygons(lv, lp); fv, _ = malla(PIEZA); m = 9
    for i, p in enumerate(fv):
        if me.vertices[i].co.z > HZ + 0.01: continue
        loc, nor, idx, d = bvh.find_nearest(p, 0.2)
        if loc is not None: m = min(m, (p - loc).dot(nor))
    return m
if MODO == 'hoja':
    import numpy as np
    accion('Sentado', 1)
    mejor = None
    for F in [1.0]:
        conducir(F, SEAT()); os.environ.get('APOYA') and apoyar(); h = holgura(); print('F %.3f holgura %.1f cm' % (F, h * 100))
        if h >= 0.007 and mejor is None: mejor = F
    F = mejor or 1.0; print('ELEGIDO F', F)
    seat = SEAT(); cx = rig.matrix_world.translation.x
    cy = (rig.matrix_world @ pb['cadera'].head).y
    bpy.ops.mesh.primitive_cube_add(size=1, location=(cx, cy - 0.05, seat - 0.04)); coj = bpy.context.active_object
    coj.scale = (0.62, 0.6, 0.08); coj.name = 'Cojin'
    mt = bpy.data.materials.new('cojin'); mt.diffuse_color = (0.25, 0.2, 0.17, 1); coj.data.materials.append(mt)
    r = sc.render; r.resolution_x = r.resolution_y = 520; r.resolution_percentage = 100; r.film_transparent = False
    try: sc.render.engine = 'BLENDER_WORKBENCH'
    except TypeError as e: print(e)
    print('ENGINE', sc.render.engine); sc.display.render_aa = 'FXAA'
    sh = sc.display.shading; sh.light = 'STUDIO'; sh.color_type = 'MATERIAL'; sh.show_cavity = True; sh.show_shadows = False
    sc.world and setattr(sc.world, 'color', (0.9, 0.9, 0.88))
    cam = bpy.data.cameras.new('c'); co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co; cam.lens = 60
    def foto(nombre, d, tz):
        T = V((cx, cy - 0.05, tz)); dv = V(d).normalized(); co.location = T + dv * 2.6
        co.rotation_euler = (-dv).to_track_quat('-Z', 'Y').to_euler()
        r.filepath = os.path.join(OUT, nombre + '.png'); bpy.ops.render.render(write_still=True); return r.filepath
    vistas = [('tq', (0.75, -1, 0.35)), ('lado', (1, 0, 0.08)), ('arriba', (0.35, -0.7, 1.3)), ('frente', (0, -1, 0.15))]
    fotos = []
    for n, d in vistas: fotos.append(foto('sent_' + n, d, seat + 0.35))
    coj.hide_render = True
    accion('Quieto', 1)
    for k in range(N): pb['falda_%d' % k].rotation_quaternion = (1, 0, 0, 0); pb['falda_%d' % k].scale = (1, 1, 1)
    bpy.context.view_layer.update(); cy = (rig.matrix_world @ pb['cadera'].head).y
    accion('Camina', 7); os.environ.get('NOCOND') or conducir(F)
    fotos.append(foto('cam_tq', (0.75, -1, 0.35), 0.95)); fotos.append(foto('cam_lado', (1, 0, 0.08), 0.95))
    accion('Quieto', 1); os.environ.get('NOCOND') or conducir(F)
    fotos.append(foto('par_tq', (0.75, -1, 0.35), 0.95))
    accion('Sentado', 1); conducir(F, SEAT()); os.environ.get('APOYA') and apoyar(); coj.hide_render = False; cy = (rig.matrix_world @ pb['cadera'].head).y
    fotos.append(foto('sent_atras', (0.8, 1, 0.3), SEAT() + 0.35))
    W = 520; hoja = np.ones((2 * W, 4 * W, 4), np.float32)
    for i, f in enumerate(fotos):
        im = bpy.data.images.load(f); a = np.array(im.pixels[:], np.float32).reshape(W, W, 4)
        fila = 1 - i // 4; col = i % 4; hoja[fila * W:(fila + 1) * W, col * W:(col + 1) * W] = a
    out = bpy.data.images.new('hoja', 4 * W, 2 * W); out.pixels = hoja.ravel(); out.filepath_raw = os.path.join(OUT, 'hoja_%s.png' % PIEZA); out.file_format = 'PNG'; out.save()
    print('HOJA', out.filepath_raw)

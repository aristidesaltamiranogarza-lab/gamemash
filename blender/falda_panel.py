# Panel "Falda" en la barra lateral (N) del visor 3D: deslizadores que doblan en vivo la falda y el vestido sentados
# (huesos falda_k / faldab_k / faldac_k de blender/falda_prueba.py). Abrir la copia preparada, nunca Untitled.blend:
#   blender.exe blender/falda_vivo.blend --python blender/falda_panel.py
# Arriba = bisagra bajo la blusa (+ adelante), Medio = a media falda (+ adelante, - hacia el muslo),
# Rodilla = doblez a la altura de la rodilla (+ hacia abajo), Largo = acorta la falda desde media falda.
# Falda y vestido tienen cada uno sus valores. "Copiar valores" (los de las dos) deja los numeros en el portapapeles para pasarlos al juego.
import bpy, math
from mathutils import Vector as V, Quaternion, Euler

ZONAS = [('frente', 'Frente', (0,)), ('diag', 'Diagonal', (1, 7)), ('lado', 'Lado', (2, 6)),
         ('diag_at', 'Diagonal atras', (3, 5)), ('atras', 'Atras', (4,))]
# valores de inicio por pieza y zona: arriba, medio, rodilla, largo (los que dejo el usuario el 10 dic)
INI = {'falda': [(63.75, -3.93, 3.99, 0.7), (66.96, -7.53, -2.16, 0.75), (50.35, 0, 0, 0.97), (-26, 0, 0, 0.6), (-9, 0, 0, 0.6)],
       'vestido': [(52.3, -9.12, 3.99, 0.7), (53.4, -7.17, 0.78, 0.75), (50.3, 0, 0, 0.97), (-18.9, 22, -24.4, 0.6), (-6.48, 14.4, 1.83, 0.6)]}
def pz(s): return s.fp_pieza.lower()
PARAM = [('arriba', 'Arriba', -40, 90), ('medio', 'Medio', -80, 60), ('rodilla', 'Rodilla', -40, 90), ('largo', 'Largo', 0.3, 1.3)]

def gira(rig, nb, ang):
    b = rig.pose.bones.get(nb)
    if not b: return
    b.rotation_mode = 'QUATERNION'
    ax = rig.data.bones[nb].matrix_local.to_3x3().inverted() @ V((1, 0, 0))   # eje X de la cadera (adelante/atras)
    b.rotation_quaternion = Quaternion(ax, math.radians(ang))

def aplica(self=None, ctx=None):
    s = (ctx or bpy.context).scene; rig = bpy.data.objects.get('Rig')
    if not rig: return
    for z, _, ks in ZONAS:
        g = lambda p: getattr(s, 'fp_%s_%s_%s' % (pz(s), z, p))
        for k in ks:
            gira(rig, 'falda_%d' % k, -g('arriba')); gira(rig, 'faldab_%d' % k, -g('medio')); gira(rig, 'faldac_%d' % k, g('rodilla'))
            b = rig.pose.bones.get('faldab_%d' % k)
            if b: b.scale = (1, g('largo'), 1)
    ves = s.fp_pieza == 'VESTIDO'
    for n, ver in (('Abajo_3_M', not ves), ('Arriba_3_M', not ves), ('Arriba_7_M', ves), ('Cojin', s.fp_cojin)):
        o = bpy.data.objects.get(n)
        if o: o.hide_set(not ver); o.hide_render = not ver
    rig.update_tag(); (ctx or bpy.context).view_layer.update()

def texto(s):
    out = []
    for q in ('falda', 'vestido'):
        out.append('pieza ' + q)
        for z, et, _ in ZONAS:
            out.append('%s: ' % et + ', '.join('%s %.3g' % (p, getattr(s, 'fp_%s_%s_%s' % (q, z, p))) for p, *_ in PARAM))
    return '\n'.join(out)

class FP_OT_copiar(bpy.types.Operator):
    bl_idname = 'fp.copiar'; bl_label = 'Copiar valores'
    def execute(self, ctx):
        t = texto(ctx.scene); ctx.window_manager.clipboard = t; print(t); self.report({'INFO'}, 'Copiado'); return {'FINISHED'}

class FP_OT_reset(bpy.types.Operator):
    bl_idname = 'fp.reset'; bl_label = 'Volver a los de inicio (esta pieza)'
    def execute(self, ctx):
        q = pz(ctx.scene)
        for (z, _, ks), vals in zip(ZONAS, INI[q]):
            for p, v in zip(('arriba', 'medio', 'rodilla', 'largo'), vals): setattr(ctx.scene, 'fp_%s_%s_%s' % (q, z, p), v)
        return {'FINISHED'}

class FP_PT_falda(bpy.types.Panel):
    bl_label = 'Falda sentada'; bl_space_type = 'VIEW_3D'; bl_region_type = 'UI'; bl_category = 'Falda'
    def draw(self, ctx):
        s = ctx.scene; L = self.layout
        r = L.row(); r.prop(s, 'fp_pieza', expand=True); L.prop(s, 'fp_cojin')
        for z, et, _ in ZONAS:
            c = L.box().column(align=True); c.label(text=et)
            for p, *_ in PARAM: c.prop(s, 'fp_%s_%s_%s' % (pz(s), z, p))
        L.operator('fp.copiar', icon='COPYDOWN'); L.operator('fp.reset')

for q in INI:
    for (z, et, ks), vals in zip(ZONAS, INI[q]):
        for (p, pe, mn, mx), d in zip(PARAM, vals):
            setattr(bpy.types.Scene, 'fp_%s_%s_%s' % (q, z, p), bpy.props.FloatProperty(name=pe, default=d, min=mn, max=mx, update=aplica))
bpy.types.Scene.fp_pieza = bpy.props.EnumProperty(items=[('FALDA', 'Falda', ''), ('VESTIDO', 'Vestido', '')], update=aplica)
bpy.types.Scene.fp_cojin = bpy.props.BoolProperty(name='Cojin', default=True, update=aplica)
for c in (FP_OT_copiar, FP_OT_reset, FP_PT_falda):
    if hasattr(bpy.types, c.__name__): bpy.utils.unregister_class(getattr(bpy.types, c.__name__))
    bpy.utils.register_class(c)

def arranque():
    aplica()
    rig = bpy.data.objects.get('Rig')
    for w in bpy.context.window_manager.windows:
        for a in w.screen.areas:
            if a.type != 'VIEW_3D': continue
            sp = a.spaces.active; sp.show_region_ui = True; sp.shading.type = 'SOLID'; sp.shading.color_type = 'MATERIAL'
            if rig:
                r3 = sp.region_3d; r3.view_perspective = 'PERSP'
                r3.view_location = rig.matrix_world @ rig.pose.bones['cadera'].head + V((0, -0.1, 0.05))
                r3.view_distance = 2.4; r3.view_rotation = Euler((math.radians(78), 0, math.radians(38))).to_quaternion()
            for rg in a.regions:
                if rg.type == 'UI':
                    try: rg.active_panel_category = 'Falda'
                    except Exception: pass
    return None
bpy.app.timers.register(arranque, first_interval=0.5)

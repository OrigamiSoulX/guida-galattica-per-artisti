"""Il bar dell'alveare in 3D, tutto costruito da codice (Blender 5.x, solo CPU).

    python scena_v1.py --out CARTELLA [--cosa scena,pose,banco] [--scala 1.0] [--campioni 16]

Con Blender installato:  blender -b --factory-startup --python scena_v1.py -- --out CARTELLA
Con il modulo:           pip install bpy  (poi il primo comando)

La regola che evita gli errori dell'IA: stanza, personaggi e camere sono oggetti veri.
Il barista ha sempre quattro braccia, le pose cambiano solo braccia e viso, e prima di
disegnare un controllo cerca le compenetrazioni.
"""
import argparse
import json
import math
import random
import sys
from pathlib import Path

import bpy
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

S = 5.4          # lato della stanza in metri
H = 4.7          # altezza dei muri
LARGO, ALTO = 768, 1376
RNG = random.Random(7)

# Luci colorate "da fumetto": posizione, colore, raggio, forza.
LUCI = [
    ((3.3, 4.7, 3.7), '#ffab3d', 3.6, 0.95),   # insegna
    ((4.7, 2.9, 4.0), '#ff4fd0', 3.0, 0.75),   # tubo rosa
    ((4.8, 0.9, 3.5), '#35e8d0', 3.0, 0.70),   # tubo verde acqua
    ((4.0, 3.5, 3.1), '#ffd08a', 2.6, 0.80),   # lampadina
    ((4.0, 1.3, 2.9), '#ffd08a', 2.6, 0.70),   # lampadina
    ((1.2, 3.9, 1.4), '#58cfff', 1.8, 0.45),   # acqua del delfino
]
SOLE = Vector((-0.45, -0.72, 0.62)).normalized()


def lineare(hexcolor):
    def c(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    h = hexcolor.lstrip('#')
    return tuple(c(int(h[i:i + 2], 16)) for i in (0, 2, 4)) + (1.0,)


# ------------------------------------------------------------------ materiali
_MAT = {}


def mat(colore, luce=False, grana=0.10, alfa=1.0):
    """Colore a tinte piatte (cel): ombra a gradini, ombra di contatto, riflessi colorati."""
    chiave = (colore, luce, grana, alfa)
    if chiave in _MAT:
        return _MAT[chiave]
    m = bpy.data.materials.new(f'cel_{colore}_{int(luce)}_{alfa}')
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    N, L = nt.nodes.new, nt.links.new
    fuori = N('ShaderNodeOutputMaterial')
    em = N('ShaderNodeEmission')
    base = lineare(colore)

    def vm(op, a, b=None):
        n = N('ShaderNodeVectorMath')
        n.operation = op
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (tuple, list, Vector)):
                n.inputs[i].default_value = tuple(v)[:3]
            else:
                L(v, n.inputs[i])
        return n

    def mat_(op, a, b=None, clamp=False):
        n = N('ShaderNodeMath')
        n.operation = op
        n.use_clamp = clamp
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                L(v, n.inputs[i])
        return n

    def gradini(valore, passi):
        r = N('ShaderNodeValToRGB')
        r.color_ramp.interpolation = 'CONSTANT'
        el = r.color_ramp.elements
        el[0].position, el[0].color = passi[0][0], (passi[0][1],) * 3 + (1,)
        el[1].position, el[1].color = passi[1][0], (passi[1][1],) * 3 + (1,)
        for pos, v in passi[2:]:
            e = el.new(pos)
            e.color = (v,) * 3 + (1,)
        L(valore, r.inputs['Fac'])
        return r.outputs['Color']

    if luce:
        em.inputs['Color'].default_value = base
        em.inputs['Strength'].default_value = 1.35
    else:
        geo = N('ShaderNodeNewGeometry')
        ndl = vm('DOT_PRODUCT', geo.outputs['Normal'], SOLE)
        m01 = mat_('ADD', mat_('MULTIPLY', ndl.outputs['Value'], 0.5).outputs[0], 0.5)
        ombra = gradini(m01.outputs[0], [(0.0, 0.30), (0.42, 0.50), (0.66, 0.74)])
        ao = N('ShaderNodeAmbientOcclusion')
        ao.samples = 8
        ao.inputs['Distance'].default_value = 0.55
        aof = mat_('ADD', mat_('MULTIPLY', ao.outputs['AO'], 0.62).outputs[0], 0.38)
        # le ombre virano al viola, come nel disegno di riferimento
        tinta = vm('MULTIPLY', ombra, (0.92, 0.88, 1.05))
        somma = vm('SCALE', tinta.outputs[0])
        L(aof.outputs[0], somma.inputs['Scale'])
        totale = somma.outputs[0]
        for pos, col, raggio, forza in LUCI:
            d = vm('SUBTRACT', pos, geo.outputs['Position'])
            dist = vm('LENGTH', d.outputs[0])
            dirn = vm('NORMALIZE', d.outputs[0])
            faccia = vm('DOT_PRODUCT', geo.outputs['Normal'], dirn.outputs[0])
            vicino = mat_('SUBTRACT', 1.0, mat_('DIVIDE', dist.outputs['Value'], raggio).outputs[0], clamp=True)
            quanto = mat_('MULTIPLY', vicino.outputs[0], vicino.outputs[0])
            lato = gradini(faccia.outputs['Value'], [(0.0, 0.0), (0.05, 0.6), (0.5, 1.0)])
            v = vm('SCALE', tuple(c * forza * 2.0 for c in lineare(col)[:3]))
            L(mat_('MULTIPLY', quanto.outputs[0], lato).outputs[0], v.inputs['Scale'])
            totale = vm('ADD', totale, v.outputs[0]).outputs[0]
        colorato = vm('MULTIPLY', base[:3], totale)
        # grana da pennello
        rumore = N('ShaderNodeTexNoise')
        rumore.inputs['Scale'].default_value = 5.0
        rumore.inputs['Detail'].default_value = 5.0
        L(geo.outputs['Position'], rumore.inputs['Vector'])
        g = mat_('ADD', mat_('MULTIPLY', mat_('SUBTRACT', rumore.outputs['Fac'], 0.5).outputs[0], grana * 4).outputs[0], 1.0)
        finale = vm('SCALE', colorato.outputs[0])
        L(g.outputs[0], finale.inputs['Scale'])
        L(finale.outputs[0], em.inputs['Color'])

    if alfa < 1.0:
        tr = N('ShaderNodeBsdfTransparent')
        mix = N('ShaderNodeMixShader')
        mix.inputs['Fac'].default_value = alfa
        L(tr.outputs[0], mix.inputs[1])
        L(em.outputs[0], mix.inputs[2])
        L(mix.outputs[0], fuori.inputs['Surface'])
    else:
        L(em.outputs[0], fuori.inputs['Surface'])
    _MAT[chiave] = m
    return m


# ------------------------------------------------------------------ geometria
SENZA_INCHIOSTRO = ('d_lente', 'd_ponte', 'neon_', 'lucina_', 'stella_', 'cel_')


def _collega(o, gruppo):
    bpy.context.scene.collection.objects.link(o)
    if o.name.startswith(SENZA_INCHIOSTRO):
        c = bpy.data.collections.get('senza_inchiostro') or bpy.data.collections.new('senza_inchiostro')
        if c.name not in bpy.context.scene.collection.children:
            bpy.context.scene.collection.children.link(c)
        c.objects.link(o)
    o['gruppo'] = gruppo
    return o


def _oggetto(nome, verts, facce, materiale, gruppo, liscio=False):
    me = bpy.data.meshes.new(nome)
    me.from_pydata(verts, [], facce)
    me.materials.append(materiale)
    if liscio:
        for p in me.polygons:
            p.use_smooth = True
    me.update()
    return _collega(bpy.data.objects.new(nome, me), gruppo)


def box(nome, centro, dim, materiale, gruppo='arredi', smusso=0.015, rot=(0, 0, 0)):
    x, y, z = (d / 2 for d in dim)
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    o = _oggetto(nome, v, f, materiale, gruppo)
    o.location = centro
    o.rotation_euler = rot
    if smusso:
        b = o.modifiers.new('smusso', 'BEVEL')
        b.width = min(smusso, min(dim) * 0.3)
        b.segments = 2
    return o


def rivoluzione(nome, profilo, centro, materiale, gruppo='arredi', lati=20, asse='z', liscio=True):
    """Solido di rivoluzione da un profilo [(raggio, altezza), ...]."""
    v, f = [], []
    for r, h in profilo:
        for i in range(lati):
            a = 2 * math.pi * i / lati
            p = (r * math.cos(a), r * math.sin(a), h)
            if asse == 'y':
                p = (p[0], -p[2], p[1])
            elif asse == 'x':
                p = (-p[2], p[0], p[1])
            v.append(p)
    for k in range(len(profilo) - 1):
        for i in range(lati):
            j = (i + 1) % lati
            f.append((k * lati + i, k * lati + j, (k + 1) * lati + j, (k + 1) * lati + i))
    f.append(tuple(reversed(range(lati))))
    f.append(tuple((len(profilo) - 1) * lati + i for i in range(lati)))
    o = _oggetto(nome, v, f, materiale, gruppo, liscio)
    o.location = centro
    return o


def cil(nome, base, r, h, materiale, gruppo='arredi', lati=20, asse='z', r2=None):
    r2 = r if r2 is None else r2
    return rivoluzione(nome, [(r, 0), (r2, h)], base, materiale, gruppo, lati, asse, liscio=False)


def palla(nome, centro, raggi, materiale, gruppo='arredi', lati=24, anelli=14, rot=(0, 0, 0)):
    if isinstance(raggi, (int, float)):
        raggi = (raggi,) * 3
    v, f = [], []
    for k in range(anelli + 1):
        t = math.pi * k / anelli
        for i in range(lati):
            a = 2 * math.pi * i / lati
            v.append((raggi[0] * math.sin(t) * math.cos(a), raggi[1] * math.sin(t) * math.sin(a), -raggi[2] * math.cos(t)))
    for k in range(anelli):
        for i in range(lati):
            j = (i + 1) % lati
            f.append((k * lati + i, k * lati + j, (k + 1) * lati + j, (k + 1) * lati + i))
    o = _oggetto(nome, v, f, materiale, gruppo, liscio=True)
    o.location = centro
    o.rotation_euler = rot
    return o


def tubo(nome, punti, raggi, materiale, gruppo='arredi', lati=12, passi=8):
    if nome.startswith('b_'):
        lati, passi = max(lati * 2, 20), max(passi, 10)
    """Tubo morbido (Catmull-Rom) con raggio che cambia lungo il percorso, punte arrotondate."""
    P = [Vector(p) for p in punti]
    if isinstance(raggi, (int, float)):
        raggi = [raggi] * len(P)
    ext = [P[0] * 2 - P[1]] + P + [P[-1] * 2 - P[-2]]
    C, R = [], []
    for s in range(len(P) - 1):
        p0, p1, p2, p3 = ext[s:s + 4]
        for i in range(passi + (1 if s == len(P) - 2 else 0)):
            t = i / passi
            C.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
            R.append(raggi[s] + (raggi[s + 1] - raggi[s]) * t)
    T = [(C[min(i + 1, len(C) - 1)] - C[max(i - 1, 0)]).normalized() for i in range(len(C))]
    n = T[0].orthogonal().normalized()
    anelli = []
    for i in range(len(C)):
        n = (n - T[i] * n.dot(T[i])).normalized()
        anelli.append((C[i], T[i], n.copy(), R[i]))
    # calotte
    def calotta(c, t, nn, r, verso):
        return [(c + t * (verso * r * math.sin(a)), t, nn, r * math.cos(a)) for a in (0.5, 1.0, 1.45)]
    c0, t0, n0, r0 = anelli[0]
    c1, t1, n1, r1 = anelli[-1]
    anelli = list(reversed(calotta(c0, t0, n0, r0, -1))) + anelli + calotta(c1, t1, n1, r1, 1)
    v, f = [], []
    for c, t, nn, r in anelli:
        bn = t.cross(nn)
        for i in range(lati):
            a = 2 * math.pi * i / lati
            v.append(c + (nn * math.cos(a) + bn * math.sin(a)) * r)
    for k in range(len(anelli) - 1):
        for i in range(lati):
            j = (i + 1) % lati
            f.append((k * lati + i, k * lati + j, (k + 1) * lati + j, (k + 1) * lati + i))
    f.append(tuple(reversed(range(lati))))
    f.append(tuple((len(anelli) - 1) * lati + i for i in range(lati)))
    return _oggetto(nome, v, f, materiale, gruppo, liscio=True)


def fondi(oggetti, nome, voxel=0.018):
    """Unisce più forme dello stesso materiale in una pelle sola, senza cuciture né compenetrazioni."""
    bpy.context.view_layer.update()
    verts, facce, base = [], [], 0
    for o in oggetti:
        mw = o.matrix_world
        verts += [mw @ v.co for v in o.data.vertices]
        facce += [tuple(base + i for i in p.vertices) for p in o.data.polygons]
        base += len(o.data.vertices)
    materiale, gruppo = oggetti[0].data.materials[0], oggetti[0]['gruppo']
    for o in oggetti:
        bpy.data.objects.remove(o)
    u = _oggetto(nome, verts, facce, materiale, gruppo, liscio=True)
    r = u.modifiers.new('pelle', 'REMESH')
    r.mode = 'VOXEL'
    r.voxel_size = voxel
    r.use_smooth_shade = True
    s = u.modifiers.new('liscia', 'SMOOTH')
    s.factor = 0.6
    s.iterations = 12
    return u


# ------------------------------------------------------------------ stanza
def stanza():
    box('soletta', (S / 2, S / 2, -0.2), (S, S, 0.24), mat('#3a2f4a'), 'stanza')
    n, lato = 9, S / 9
    for i in range(n):
        for j in range(n):
            c = '#cfc4a8' if (i + j) % 2 else '#332a3e'
            box(f'piastrella_{i}_{j}', ((i + .5) * lato, (j + .5) * lato, -0.04), (lato - .006, lato - .006, 0.08), mat(c, grana=0.16), 'stanza', 0.004)
    muro_l, muro_r = mat('#4d6a70', grana=0.22), mat('#5a5f7a', grana=0.22)
    box('muro_sinistro', (S / 2 + .1, S + .1, H / 2 - .16), (S + .2, .2, H + .32), muro_l, 'stanza', 0.03)
    box('muro_destro', (S + .1, S / 2, H / 2 - .16), (.2, S, H + .32), muro_r, 'stanza', 0.03)
    box('cornice_l', (S / 2 + .1, S + .1, H + .07), (S + .3, .28, .12), mat('#2c2438'), 'stanza')
    box('cornice_r', (S + .1, S / 2 - .02, H + .07), (.28, S + .02, .12), mat('#2c2438'), 'stanza')
    for y in (0.0, 1.8, 3.6):
        box(f'lesena_{y}', (S - .015, y + .06, H / 2), (.03, .1, H), mat('#474b63'), 'stanza', 0.005)


def libreria():
    g, legno = 'books', mat('#7a4a2c', grana=0.25)
    x0, x1, y0, y1 = 0.1, 1.55, S - 0.45, S - 0.01
    for x in (x0, x1):
        box(f'lib_fianco_{x}', (x, (y0 + y1) / 2, 1.6), (.09, y1 - y0, 3.2), legno, g)
    box('lib_schiena', ((x0 + x1) / 2, y1 - .02, 1.6), (x1 - x0, .04, 3.2), mat('#3d2417'), g)
    ripiani = [0.08, 0.72, 1.38, 2.04, 2.68, 3.2]
    for z in ripiani:
        box(f'lib_ripiano_{z}', ((x0 + x1) / 2, (y0 + y1) / 2, z), (x1 - x0 + .12, y1 - y0 + .03, .07), legno, g)
    colori = ['#c94f4f', '#d9963a', '#4f8f6b', '#4a6fb0', '#8c5aa8', '#d8cda8', '#b8603a']
    for z in ripiani[:-1]:
        x = x0 + .09
        while x < x1 - .14:
            w, h = RNG.uniform(.05, .11), RNG.uniform(.34, .53)
            if RNG.random() < 0.09:
                rivoluzione(f'lib_vaso_{z}_{x:.2f}', [(.05, 0), (.1, .08), (.09, .2), (.04, .26), (.055, .3)], (x + .1, y0 + .18, z + .035), mat('#3f9c95'), g)
                x += .23
                continue
            box(f'libro_{z}_{x:.2f}', (x + w / 2, y0 + .19, z + .035 + h / 2), (w - .008, .3, h), mat(RNG.choice(colori)), g, 0.01)
            x += w
    palla('teschio_alieno', (0.55, y0 + .2, 3.42), (.17, .16, .2), mat('#cfd8b0'), g)
    for dx in (-.07, .07):
        palla(f'teschio_occhio_{dx}', (0.55 + dx, y0 + .06, 3.44), (.045, .03, .06), mat('#1b1424'), g)


def bacheca():
    g, y = 'history', S - 0.03
    box('bacheca_telaio', (2.55, y, 2.22), (1.5, .07, 1.42), mat('#6b3f27'), g)
    box('bacheca_sughero', (2.55, y - .035, 2.22), (1.36, .02, 1.28), mat('#b98653', grana=0.35), g, 0.004)
    carte = ['#efe6cc', '#e8d46a', '#f0a9bd', '#a9d8e8', '#efe6cc', '#cfe3b0']
    posti = [(-.44, .36), (-.02, .42), (.42, .33), (-.4, -.08), (.05, -.02), (.45, -.14), (-.3, -.44), (.22, -.45)]
    for i, (dx, dz) in enumerate(posti):
        w, h = RNG.uniform(.24, .34), RNG.uniform(.26, .36)
        a = RNG.uniform(-.14, .14)
        box(f'foglio_{i}', (2.55 + dx, y - .055, 2.22 + dz), (w, .008, h), mat(carte[i % len(carte)]), g, 0, (0, a, 0))
        if i % 2 == 0:
            palla(f'foto_testa_{i}', (2.55 + dx, y - .066, 2.22 + dz + .02), (w * .2, .006, h * .26), mat('#5b7a5a'), g)
        else:
            for k in range(3):
                box(f'riga_{i}_{k}', (2.55 + dx, y - .065, 2.22 + dz + .06 - k * .07), (w * .65, .004, .014), mat('#544a5e'), g, 0, (0, a, 0))
        palla(f'puntina_{i}', (2.55 + dx, y - .075, 2.22 + dz + h / 2 - .04), .022, mat('#e0483c'), g)


def pannello():
    g, met = 'you', mat('#7f9aa0', grana=0.2)
    y = S - 0.26
    box('pan_base', (4.15, y, .55), (1.0, .46, 1.1), met, g, 0.04)
    box('pan_piano', (4.15, y - .12, 1.19), (1.06, .62, .1), mat('#95b0b4'), g, 0.02, (math.radians(16), 0, 0))
    box('pan_testa', (4.15, S - .15, 1.78), (.94, .28, .98), met, g, 0.05)
    fronte = S - .30
    for i, (x, z, r) in enumerate([(3.9, 1.98, .17), (3.86, 1.56, .12), (4.16, 1.56, .12)]):
        cil(f'quadrante_{i}', (x, fronte, z), r, .03, mat('#2c2438'), g, 24, 'y')
        cil(f'vetro_{i}', (x, fronte - .03, z), r * .78, .012, mat(['#8cf27a', '#ffd04a', '#ff6fb1'][i], luce=True), g, 24, 'y')
        box(f'lancetta_{i}', (x + r * .2, fronte - .05, z + r * .2), (.018, .01, r * .9), mat('#1b1424'), g, 0, (0, .75, 0))
    for k in range(4):
        box(f'barra_{k}', (4.34 + k * .075, fronte - .01, 2.06), (.055, .02, .24), mat(['#ff5a4e', '#ffb03a', '#f6e14d', '#63e07a'][k], luce=True), g)
    for i in range(3):
        for k in range(4):
            box(f'tasto_{i}_{k}', (3.93 + k * .15, y - .34 + i * .1, 1.19 + i * .03), (.1, .07, .06), mat(['#ff5a4e', '#35e8d0', '#f6e14d', '#b477ff'][(i + k) % 4], luce=True), g, 0.012, (math.radians(16), 0, 0))
    for k, z in enumerate((.35, .5, .65)):
        box(f'griglia_{k}', (4.15, y - .235, z), (.6, .015, .05), mat('#2c2438'), g, 0)
    for k, c in enumerate(['#35e8d0', '#ff4fd0', '#f6b23a']):
        x = 3.95 + k * .2
        tubo(f'cavo_su_{k}', [(x, S - .12, 2.22), (x, S - .12, 2.7 + k * .12), (x + .35, S - .08, 3.05 + k * .12), (x + .9, S - .06, 3.1 + k * .1)], .045, mat(c), 'stanza')


def insegna():
    g = 'hive'
    y = S - 0.06
    box('insegna_sfondo', (3.0, y, 3.72), (1.55, .06, 1.02), mat('#3a1f26'), g, 0.03)
    r = 0.165
    ambra = mat('#ffc04a', luce=True)
    centri = [(c * r * 1.5, f * r * 1.732 + (r * .866 if c % 2 else 0)) for c in range(-2, 3) for f in (-1, 0, 1) if not (c % 2 and f == 1)]
    for i, (dx, dz) in enumerate(centri):
        cil(f'cel_{i}', (3.0 + dx, y - .03, 3.72 + dz), r * .74, .006, mat('#8a4a16', luce=True), g, 6, 'y')
        pts = [(3.0 + dx + r * .9 * math.cos(math.pi / 3 * k), y - .06, 3.72 + dz + r * .9 * math.sin(math.pi / 3 * k)) for k in range(7)]
        for k in range(6):
            tubo(f'neon_{i}_{k}', [pts[k], pts[k + 1]], .017, ambra, g, 8, 1)


def oblo():
    x, y, z = S - .02, 4.45, 2.72
    pts = [(x - .08, y + .62 * math.cos(a / 20 * 2 * math.pi), z + .62 * math.sin(a / 20 * 2 * math.pi)) for a in range(21)]
    tubo('oblo_telaio', pts, .09, mat('#a7adc2'), 'stanza', 12, 3)
    cil('oblo_cielo', (x, y, z), .58, .03, mat('#141a3c', luce=True), 'stanza', 40, 'x')
    palla('pianeta', (x - .05, y - .05, z + .02), (.02, .27, .27), mat('#e59a5c', luce=True), 'stanza')
    anello = [(x - .09, y - .05 + .46 * math.cos(a / 24 * 2 * math.pi), z + .02 + .11 * math.sin(a / 24 * 2 * math.pi) + .12 * math.cos(a / 24 * 2 * math.pi)) for a in range(25)]
    tubo('pianeta_anello', anello, .018, mat('#f3d9a0', luce=True), 'stanza', 6, 2)
    for i in range(14):
        palla(f'stella_{i}', (x - .045, y + RNG.uniform(-.4, .4), z + RNG.uniform(-.4, .4)), .011, mat('#ffffff', luce=True), 'stanza', 8, 6)
    for i in range(8):
        a = i / 8 * 2 * math.pi
        palla(f'bullone_{i}', (x - .17, y + .62 * math.cos(a), z + .62 * math.sin(a)), .03, mat('#3b4058'), 'stanza', 8, 6)


def neon_e_lampade():
    tubo('neon_rosa', [(S - .08, 3.55, 3.78), (S - .08, 1.95, 4.22)], .055, mat('#ff6ad8', luce=True), 'stanza')
    tubo('neon_acqua', [(S - .08, 1.55, 3.5), (S - .08, .15, 3.95)], .055, mat('#4dfbe2', luce=True), 'stanza')
    for i, (x, y, z) in enumerate([(4.0, 3.75, 3.35), (4.0, 0.62, 3.2)]):
        tubo(f'filo_{i}', [(x, y, H + .6), (x, y, z + .2)], .012, mat('#1b1424'), 'stanza', 6, 1)
        cil(f'portalampada_{i}', (x, y, z + .1), .06, .12, mat('#b88a3c'), 'stanza')
        palla(f'lampadina_{i}', (x, y, z), (.1, .1, .13), mat('#ffe9b0', luce=True), 'stanza')
    for k, (c, z) in enumerate([('#2c2438', 4.45), ('#8a3f8f', 4.3), ('#2f6f66', 4.16)]):
        tubo(f'fascio_{k}', [(S - .07, S - .1, z), (S - .14, 3.7, z - .25), (S - .07, 2.3, z + .05), (S - .08, 1.2, z - .1), (S - .07, .1, z + .1)], .035, mat(c), 'stanza')


def bancone():
    g, legno = 'bancone', mat('#6e452f', grana=0.3)
    box('banco_corpo', (4.08, 2.25, .5), (.62, 3.4, 1.0), legno, g, 0.03)
    for k in range(4):
        y = .98 + k * .84
        box(f'banco_pannello_{k}', (3.755, y, .53), (.03, .68, .66), mat('#8a5a39', grana=0.3), g, 0.012)
        box(f'banco_pannello_in_{k}', (3.738, y, .53), (.02, .5, .48), mat('#5d3826'), g, 0.008)
    box('banco_piano', (4.05, 2.25, 1.06), (1.0, 3.66, .12), mat('#a9713f', grana=0.35), g, 0.035)
    ottone = mat('#d9a441', grana=0.2)
    tubo('corrimano_alto', [(3.5, .48, 1.0), (3.5, 4.02, 1.0)], .035, ottone, g)
    tubo('poggiapiedi', [(3.55, .5, .24), (3.55, 4.0, .24)], .04, ottone, g)
    for k in range(5):
        y = .6 + k * .83
        tubo(f'staffa_{k}', [(3.77, y, .24), (3.55, y, .24)], .022, ottone, g, 8, 1)
        tubo(f'staffa_alta_{k}', [(3.6, y, 1.0), (3.5, y, 1.0)], .022, ottone, g, 8, 1)


def registratore():
    g, ott = 'download', mat('#a98b4a', grana=0.3)
    y = 3.55
    box('cassa_base', (3.98, y, 1.2), (.46, .56, .17), ott, g, 0.04)
    box('cassa_tasti_piano', (3.94, y, 1.33), (.34, .48, .08), mat('#c2a35c'), g, 0.02, (0, math.radians(-14), 0))
    box('cassa_dorso', (4.1, y, 1.47), (.18, .5, .36), ott, g, 0.05)
    box('cassa_display', (4.0, y, 1.55), (.02, .34, .14), mat('#c8f29a', luce=True), g, 0.006)
    for i in range(3):
        for k in range(4):
            cil(f'cassa_tasto_{i}_{k}', (3.82 + i * .08, y - .16 + k * .105, 1.34 + i * .022), .028, .045, mat('#2c2438' if (i + k) % 3 else '#e8dcc0'), g, 10)


def oggetti_banco():
    g = 'bancone'
    rivoluzione('boccale', [(.085, 0), (.085, .2), (.095, .21)], (3.82, 1.2, 1.125), mat('#cfd6e6'), g)
    tubo('boccale_manico', [(3.82, 1.11, 1.29), (3.82, 1.05, 1.24), (3.82, 1.11, 1.17)], .018, mat('#cfd6e6'), g, 8, 4)
    box('cassetta', (4.2, .85, 1.26), (.34, .3, .28), mat('#7d6e52', grana=0.3), g, 0.04)
    box('cassetta_fessura', (4.025, .85, 1.3), (.015, .18, .03), mat('#1b1424'), g, 0)


def bottiglie():
    g = 'stanza'
    for z in (1.62, 2.3, 2.98):
        box(f'mensola_{z}', (S - .13, 2.05, z), (.26, 3.2, .07), mat('#5d3b28', grana=0.3), g)
        y = .62
        while y < 3.5:
            c = RNG.choice(['#5dff9a', '#ffb03a', '#ff6fb1', '#62c8ff', '#c58bff', '#f6e14d'])
            forma = RNG.randrange(3)
            if forma == 0:
                prof = [(.07, 0), (.085, .22), (.03, .3), (.028, .42), (.04, .43)]
            elif forma == 1:
                prof = [(.04, 0), (.12, .09), (.1, .2), (.03, .27), (.03, .36), (.045, .38)]
            else:
                prof = [(.11, 0), (.03, .3), (.03, .4), (.045, .42)]
            rivoluzione(f'bottiglia_{z}_{y:.2f}', prof, (S - .14, y, z + .036), mat(c if not 1.6 < y < 3.0 else '#3f5566', luce=RNG.random() < 0.3 and not 1.6 < y < 3.0), g, 14, liscio=False)
            y += RNG.uniform(.27, .34)
    for z in (1.62, 2.98):
        for y in (.75, 3.35):
            box(f'staffa_m_{z}_{y}', (S - .09, y, z - .12), (.16, .05, .18), mat('#2c2438'), g)


def sgabelli():
    for i, (y, c) in enumerate(zip((1.0, 1.85, 2.7, 3.55), ['#8c3b6a', '#3f6d6a', '#6a6a3c', '#3c4a78'])):
        x = 2.98 + RNG.uniform(-.06, .06)
        rivoluzione(f'sgabello_seduta_{i}', [(.17, 0), (.23, .03), (.23, .09), (.16, .12)], (x, y, .72), mat(c, grana=0.3), 'sgabelli')
        cil(f'sgabello_gambo_{i}', (x, y, .05), .04, .68, mat('#8c8fa8'), 'sgabelli')
        cil(f'sgabello_piede_{i}', (x, y, 0), .2, .05, mat('#565a74'), 'sgabelli')
        pts = [(x + .14 * math.cos(a / 12 * 2 * math.pi), y + .14 * math.sin(a / 12 * 2 * math.pi), .28) for a in range(13)]
        tubo(f'sgabello_anello_{i}', pts, .018, mat('#8c8fa8'), 'sgabelli', 6, 2)


def tappeto_e_gatto():
    box('tappeto', (1.85, 1.6, .012), (1.9, 1.5, .016), mat('#8a3d35', grana=0.3), 'stanza', 0.004)
    box('tappeto_bordo', (1.85, 1.6, .022), (1.66, 1.26, .006), mat('#c8893e', grana=0.3), 'stanza', 0)
    box('tappeto_centro', (1.85, 1.6, .028), (1.46, 1.06, .006), mat('#6e3550', grana=0.35), 'stanza', 0)
    box('tappeto_rombo', (1.85, 1.6, .033), (.62, .62, .004), mat('#c8893e'), 'stanza', 0, (0, 0, math.radians(45)))
    pelo = mat('#c9823f', grana=0.35)
    parti = [palla('g_corpo', (1.95, 1.45, .17), (.34, .24, .16), pelo, 'gatto', rot=(0, 0, -.7)),
             palla('g_testa', (1.68, 1.55, .19), (.15, .14, .13), pelo, 'gatto'),
             palla('g_anca', (2.14, 1.33, .15), (.19, .18, .14), pelo, 'gatto')]
    for dy in (-.07, .08):
        parti.append(rivoluzione(f'g_orecchio_{dy}', [(.055, 0), (.008, .1)], (1.66, 1.55 + dy, .28), pelo, 'gatto', 8))
    for dx, dy in ((-.1, -.18), (.14, -.24), (.02, .2)):
        parti.append(palla(f'g_zampa_{dx}', (1.9 + dx, 1.42 + dy, .08), (.09, .065, .055), pelo, 'gatto'))
    fondi(parti, 'gatto', 0.014)
    tubo('g_coda', [(2.2, 1.28, .1), (2.3, 1.05, .08), (2.02, 1.02, .08), (1.8, 1.14, .08)], [.06, .055, .045, .035], pelo, 'gatto')
    for dy in (-.06, .055):  # occhi chiusi
        tubo(f'g_occhio_{dy}', [(1.545, 1.53 + dy - .03, .22), (1.535, 1.53 + dy, .205), (1.545, 1.53 + dy + .03, .22)], .007, mat('#1b1424'), 'gatto', 6, 3)


def tavolino():
    g = 'tavolo'
    cil('tavolo_piano', (1.78, 3.02, .76), .43, .07, mat('#8a5a39', grana=0.3), g, 32)
    cil('tavolo_gambo', (1.78, 3.02, .05), .05, .72, mat('#6c708a'), g)
    cil('tavolo_piede', (1.78, 3.02, 0), .25, .05, mat('#4b4f6a'), g)
    for i, (dx, dy, c) in enumerate([(-.1, .12, '#ff5a9d'), (.14, -.05, '#f6c23a')]):
        rivoluzione(f'calice_{i}', [(.06, 0), (.012, .012), (.012, .1), (.085, .2), (.09, .22)], (1.78 + dx, 3.02 + dy, .83), mat(c, luce=True), g, 16, liscio=False)
        tubo(f'cannuccia_{i}', [(1.78 + dx, 3.02 + dy, .98), (1.82 + dx, 2.99 + dy, 1.19)], .008, mat('#efe6cc'), g, 6, 1)


def avventore():
    g = 'avventore'
    x, y = 0.45, 1.2
    cil('av_seduta', (x, y, 0), .26, .48, mat('#4b3a5c'), g)
    rivoluzione('av_mantello', [(.3, .48), (.33, .75), (.27, 1.05), (.14, 1.2)], (x, y, 0), mat('#3c5540', grana=0.3), g)
    palla('av_cappuccio', (x, y, 1.38), (.25, .25, .27), mat('#344a39', grana=0.3), g)
    palla('av_volto', (x + .02, y - .14, 1.36), (.17, .15, .18), mat('#8fae5a'), g)
    for s in (-1, 1):
        tubo(f'av_braccio_{s}', [(x + .22 * s, y, 1.08), (x + .3 * s, y - .18, .85), (x + .1 * s, y - .3, .74)], [.085, .065, .045], mat('#3c5540', grana=0.3), g, 12)
    for i, (dx, dz) in enumerate([(-.07, .04), (.08, .05), (.01, -.05)]):
        palla(f'av_occhio_{i}', (x + .02 + dx, y - .285, 1.36 + dz), .033, mat('#ffe14d', luce=True), g, 10, 8)


def delfino():
    prima = set(bpy.data.objects)
    _delfino()
    cx, cy = 1.12, 4.0
    m = Matrix.Translation((cx, cy, 0)) @ Matrix.Scale(1.14, 4) @ Matrix.Translation((-cx, -cy, 0))
    for o in set(bpy.data.objects) - prima:
        o.matrix_world = m @ Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)


def _delfino():
    g = 'curio'
    cx, cy = 1.12, 4.0
    pelle, pancia = mat('#7fa9c9', grana=0.18), mat('#dbe8ee', grana=0.12)
    rivoluzione('poltrona_base', [(.3, 0), (.45, .08), (.42, .2), (.3, .24)], (cx, cy, .06), mat('#8c6a3c', grana=0.3), g)
    for k in range(5):
        a = math.radians(160 + k * 32)
        palla(f'poltrona_luce_{k}', (cx + .43 * math.cos(a), cy + .43 * math.sin(a), .17), .03, mat('#35e8d0', luce=True), g, 8, 6)
    rivoluzione('vasca_acqua', [(.3, 0), (.47, .14), (.5, .34), (.45, .5)], (cx, cy, .31), mat('#46c6ea', grana=0.2), g, 32)
    pts = [(cx + .48 * math.cos(a / 32 * 2 * math.pi), cy + .48 * math.sin(a / 32 * 2 * math.pi), .9) for a in range(33)]
    tubo('vasca_bordo', pts, .025, mat('#e8fbff'), g, 8, 2)
    # corpo: guarda verso la camera e il tavolo (direzione d)
    d = Vector((0.05, -1.0, 0)).normalized()
    lato = Vector((-d.y, d.x, 0))
    C = Vector((cx, cy, 0))
    U = Vector((0, 0, 1))

    def q(avanti, fianco, z):
        return C + d * avanti + lato * fianco + U * z

    parti = [tubo('d_corpo', [q(-.12, 0, .72), q(-.02, 0, 1.0), q(.02, 0, 1.27), q(.08, 0, 1.52)], [.24, .29, .25, .21], pelle, g, 18),
             palla('d_testa', q(.1, 0, 1.6), (.235, .235, .23), pelle, g),
             palla('d_fronte', q(.2, 0, 1.62), (.14, .14, .14), pelle, g)]
    fondi(parti, 'delfino_corpo', 0.016)
    tubo('d_muso', [q(.26, 0, 1.55), q(.44, 0, 1.52), q(.58, 0, 1.54)], [.1, .065, .045], pelle, g, 14)
    tubo('d_mandibola', [q(.27, 0, 1.47), q(.43, 0, 1.435), q(.53, 0, 1.46)], [.065, .042, .025], pancia, g, 12)
    tubo('d_sorriso', [q(.3, .112, 1.535), q(.42, .082, 1.485), q(.55, .045, 1.505)], .008, mat('#1b1424'), g, 6)
    palla('d_pancia', q(.165, 0, 1.17), (.14, .14, .26), pancia, g)
    for s in (-1, 1):
        occhio = q(.245, .165 * s, 1.67)
        palla(f'd_occhio_{s}', occhio, .048, mat('#ffffff'), g, 14, 10)
        palla(f'd_pupilla_{s}', occhio + (d * .8 + lato * .6 * s).normalized() * .038, .025, mat('#1b1424'), g, 10, 8)
        centro = occhio + (d * .8 + lato * .6 * s).normalized() * .085
        fuori = (d * .8 + lato * .6 * s).normalized()
        a1 = fuori.orthogonal().normalized()
        a2 = fuori.cross(a1)
        anello = [centro + (a1 * math.cos(k / 16 * 2 * math.pi) + a2 * math.sin(k / 16 * 2 * math.pi)) * .075 for k in range(17)]
        tubo(f'd_lente_{s}', anello, .01, mat('#d9a441'), g, 6, 2)
        tubo(f'd_pinna_{s}', [q(.03, .25 * s, 1.18), q(.12, .42 * s, 1.08), q(.27, .46 * s, 1.05)], [.085, .065, .02], pelle, g, 10)
    tubo('d_ponte', [q(.335, -.06, 1.695), q(.355, 0, 1.71), q(.335, .06, 1.695)], .009, mat('#d9a441'), g, 6, 3)
    tubo('d_dorsale', [q(-.2, 0, 1.33), q(-.34, 0, 1.5), q(-.4, 0, 1.68)], [.09, .055, .012], pelle, g, 10)


def dettagli():
    """Manifesti, pianta aliena, botte, cassa di bottiglie, luci appese: il disordine che fa bar."""
    def manifesto(nome, centro, dim, carta, figura, lungo='x'):
        x, y, z = centro
        d = (dim[0], .012, dim[1]) if lungo == 'x' else (.012, dim[0], dim[1])
        box(nome, centro, d, mat(carta, grana=0.3), 'stanza', 0)
        o = (x, y - .015, z + .05) if lungo == 'x' else (x - .015, y, z + .05)
        r = (dim[0] * .24, .008, dim[1] * .2) if lungo == 'x' else (.008, dim[0] * .24, dim[1] * .2)
        palla(f'{nome}_testa', o, r, mat(figura), 'stanza')
        for k in (-1, 1):
            oo = (x + k * dim[0] * .09, y - .026, z + .07) if lungo == 'x' else (x - .026, y + k * dim[0] * .09, z + .07)
            palla(f'{nome}_occhio_{k}', oo, (.03, .006, .045) if lungo == 'x' else (.006, .03, .045), mat('#1b1424'), 'stanza', 10, 8)
    manifesto('man_1', (0.55, S - .012, 3.95), (.6, .75), '#d9cfae', '#7fb069')
    manifesto('man_2', (1.3, S - .012, 4.2), (.45, .56), '#b9d8d0', '#b27bc0')
    manifesto('man_3', (2.2, S - .012, 1.1), (.5, .62), '#cfc7b0', '#8aa9c9')
    manifesto('man_4', (2.85, S - .012, .95), (.45, .55), '#e3d3a0', '#c98a5a')
    manifesto('man_5', (S - .012, .35, 2.4), (.45, .6), '#e0b8c4', '#6aa58c', 'y')
    # lucine appese
    cavo = [(.15, S - .05, 4.5), (1.4, S - .05, 4.3), (2.7, S - .05, 4.55), (4.0, S - .05, 4.3), (S - .1, S - .05, 4.55)]
    tubo('lucine_filo', cavo, .012, mat('#1b1424'), 'stanza', 6, 6)
    for i in range(1, 16):
        t = i / 16 * (len(cavo) - 1)
        k = min(int(t), len(cavo) - 2)
        p = Vector(cavo[k]).lerp(Vector(cavo[k + 1]), t - k)
        palla(f'lucina_{i}', p + Vector((0, -.02, -.09)), (.035, .035, .05), mat(['#ffd04a', '#ff6fb1', '#35e8d0', '#c58bff'][i % 4], luce=True), 'stanza', 8, 6)
    # botte e cassa di bottiglie davanti a destra
    rivoluzione('botte', [(.24, 0), (.32, .2), (.33, .42), (.29, .62), (.24, .74)], (4.95, .42, 0), mat('#7a4a2c', grana=0.35), 'stanza')
    for z in (.14, .56):
        pts = [(4.95 + .325 * math.cos(a / 24 * 2 * math.pi), .42 + .325 * math.sin(a / 24 * 2 * math.pi), z) for a in range(25)]
        tubo(f'botte_cerchio_{z}', pts, .022, mat('#565a74'), 'stanza', 6, 2)
    # pianta aliena in vaso
    px, py = 0.5, 4.55
    rivoluzione('vaso_pianta', [(.14, 0), (.22, .3), (.24, .34)], (px, py - .1, 0), mat('#a8553c', grana=0.3), 'stanza')
    for i in range(6):
        a = i / 6 * 2 * math.pi
        cima = (px + .3 * math.cos(a), py - .1 + .3 * math.sin(a) - .05, .75 + .15 * (i % 3))
        tubo(f'foglia_{i}', [(px, py - .1, .3), (px + .1 * math.cos(a), py - .1 + .1 * math.sin(a), .62), cima], [.05, .035, .012], mat('#4f9a6a', grana=0.3), 'stanza', 8)
        palla(f'bulbo_{i}', cima, .05, mat('#d7ff6a', luce=True), 'stanza', 10, 8)
    # cavi che penzolano sotto la soletta, come nel disegno di riferimento
    for i, (c, x0) in enumerate([('#35e8d0', .5), ('#ff4fd0', 1.1), ('#f6b23a', 1.7)]):
        tubo(f'cavo_giu_{i}', [(x0, .05, -.2), (x0 - .3, -.25, -.8 - i * .1), (x0 - .7, .0, -.55), (.0, .3 + i * .2, -.25)], .035, mat(c), 'stanza')


# ------------------------------------------------------------------ barista
BARISTA_POS = Vector((4.82, 2.3, 0))
BARISTA_SCALA = 1.12
BARISTA_GIRO = math.radians(-66)     # costruito rivolto a -Y, poi girato verso il cliente

#        gomito                 polso                  mano: direzione          tipo
POSE = {
    'idle': {
        'aL': ((.54, -.12, 1.46), (-.04, -.36, 1.53), (-1, -.1, .15), 'piatta'),
        'aR': ((-.54, -.12, 1.46), (.06, -.47, 1.64), (1, -.1, .15), 'piatta'),
        'bL': ((.52, -.2, 1.22), (.34, -.6, 1.19), (-.25, -1, -.05), 'piatta'),
        'bR': ((-.52, -.2, 1.22), (-.34, -.6, 1.19), (.25, -1, -.05), 'piatta'),
        'viso': dict(sopracciglia=(0.0, -.012), palpebre=.55, bocca=(.0, .012, .035), sguardo=(0, 0)),
    },
    'listen': {
        'aL': ((.34, -.5, 1.62), (.13, -.42, 1.96), (-.3, .1, 1), 'piatta'),
        'aR': ((-.48, -.3, 1.52), (.04, -.52, 1.55), (1, -.1, 0), 'piatta'),
        'bL': ((.52, -.2, 1.22), (.34, -.6, 1.19), (-.25, -1, -.05), 'piatta'),
        'bR': ((-.52, -.2, 1.22), (-.34, -.6, 1.19), (.25, -1, -.05), 'piatta'),
        'viso': dict(sopracciglia=(.05, .012), palpebre=.38, bocca=(.0, .004, .018), sguardo=(0, 0)),
    },
    'think': {
        'aL': ((.52, -.22, 1.52), (.15, -.52, 1.6), (-1, -.1, .1), 'presa'),
        'aR': ((-.52, -.22, 1.45), (-.13, -.54, 1.48), (1, -.1, .2), 'presa'),
        'bL': ((.52, -.2, 1.22), (.34, -.6, 1.19), (-.25, -1, -.05), 'piatta'),
        'bR': ((-.55, -.4, 1.42), (-.17, -.44, 1.9), (.7, 0, 1), 'presa'),
        'viso': dict(sopracciglia=(.03, -.03), palpebre=.45, bocca=(.012, -.006, -.004), sguardo=(.022, .024)),
    },
    'happy': {
        'aL': ((.64, -.2, 1.68), (.78, -.55, 1.93), (-.1, -1, .15), 'indica'),
        'aR': ((-.68, -.12, 1.72), (-.72, -.36, 2.14), (0, -.25, 1), 'aperta'),
        'bL': ((.52, -.2, 1.22), (.34, -.6, 1.19), (-.25, -1, -.05), 'piatta'),
        'bR': ((-.52, -.2, 1.22), (-.34, -.6, 1.19), (.25, -1, -.05), 'piatta'),
        'viso': dict(sopracciglia=(.045, .025), palpebre=.35, bocca=(.0, .06, .065), sguardo=(0, 0), denti=True),
    },
    'unsure': {
        'aL': ((.66, -.08, 1.56), (.92, -.3, 1.86), (.8, -.3, .15), 'aperta'),
        'aR': ((-.66, -.08, 1.56), (-.92, -.3, 1.86), (-.8, -.3, .15), 'aperta'),
        'bL': ((.55, -.14, 1.22), (.74, -.52, 1.36), (.6, -.7, .1), 'aperta'),
        'bR': ((-.55, -.14, 1.22), (-.74, -.52, 1.36), (-.6, -.7, .1), 'aperta'),
        'viso': dict(sopracciglia=(.065, -.005), palpebre=.42, bocca=(.02, .006, .012), sguardo=(0, .012)),
    },
    'care': {
        'aL': ((.56, -.24, 1.54), (.4, -.66, 1.66), (-.1, -1, .25), 'aperta'),
        'aR': ((-.5, -.1, 1.45), (-.2, -.34, 1.52), (.8, -.4, 0), 'piatta'),
        'bL': ((.52, -.2, 1.22), (.34, -.6, 1.19), (-.25, -1, -.05), 'piatta'),
        'bR': ((-.45, -.42, 1.3), (-.16, -.76, 1.29), (.3, -1, 0), 'presa'),
        'viso': dict(sopracciglia=(-.02, .035), palpebre=.5, bocca=(.0, .03, .04), sguardo=(0, -.008)),
    },
}


def mano(nome, polso, direzione, tipo, pelle, lato):
    """Mano con tre dita e pollice. 'lato' vale +1 a sinistra del barista, -1 a destra."""
    d = Vector(direzione).normalized()
    su = Vector((0, 0, 1))
    if abs(d.z) > 0.8:
        su = Vector((0, -1, 0))
    largo = d.cross(su).normalized()
    normale = largo.cross(d).normalized()
    p = Vector(polso)
    centro = p + d * .08
    parti = [tubo(f'{nome}_palmo', [p, centro, centro + d * .035], [.043, .058, .05], pelle, 'talk', 10, 4)]
    lungh = {'indica': (.2, .03, .03), 'aperta': (.14, .15, .135), 'piatta': (.13, .14, .125), 'presa': (.11, .115, .1)}[tipo]
    for i, (o, lung) in enumerate(zip((-.038, 0, .038), lungh)):
        base = centro + largo * o * lato + d * .03
        allarga = largo * o * lato * (1.4 if tipo == 'aperta' else .35)
        piega = -normale * (.05 if tipo == 'presa' else .012)
        if tipo == 'indica' and i:
            piega = -normale * .06
        meta = base + d * lung * .55 + allarga * .5
        punta = base + d * lung + allarga + piega
        parti.append(tubo(f'{nome}_dito_{i}', [base, meta, punta], [.026, .022, .019], pelle, 'talk', 8, 4))
    pollice = centro - largo * .045 * lato
    su_pollice = Vector((0, 0, .07)) if tipo == 'indica' else Vector((0, 0, 0))
    parti.append(tubo(f'{nome}_pollice', [pollice - d * .03, pollice - largo * .05 * lato + d * .03 + su_pollice * .6,
                                          pollice - largo * .065 * lato + d * .085 + su_pollice], [.03, .025, .02], pelle, 'talk', 8, 4))
    return fondi(parti, f'{nome}_mano', 0.009)


def barista(posa):
    """Costruisce il barista nella posa richiesta. Restituisce la lista dei suoi oggetti."""
    prima = set(bpy.data.objects)
    cfg = POSE[posa]
    g = 'talk'
    pelle = mat('#7d93bd', grana=0.07)
    pelle2 = mat('#6b7fa8', grana=0.07)
    camicia = mat('#8d7a5f', grana=0.3)
    gilet = mat('#4a3327', grana=0.45)
    scuro = mat('#1b1424')
    U = Vector((0, 0, 1))

    rivoluzione('b_gambe', [(.2, 0), (.2, .5), (.22, .98)], (0, .02, 0), mat('#3b3550'), g)
    rivoluzione('b_cintura', [(.232, .96), (.232, 1.05)], (0, .02, 0), mat('#2c2030'), g)
    box('b_fibbia', (0, -.215, 1.005), (.1, .03, .07), mat('#d9a441'), g)
    torso = tubo('b_torso', [(0, .02, 1.05), (0, .01, 1.36), (0, 0, 1.66), (0, .01, 1.82)], [.22, .23, .265, .15], camicia, g, 24)
    torso.scale.y = .82
    for s in (-1, 1):  # gilet aperto: due falde
        falda = tubo(f'b_gilet_{s}', [(.19 * s, -.035, 1.08), (.205 * s, -.04, 1.38), (.21 * s, -.03, 1.62), (.14 * s, -.01, 1.83)], [.115, .12, .145, .08], gilet, g, 14)
        falda.scale.y = 1.12
        tubo(f'b_bavero_{s}', [(.05 * s, -.215, 1.34), (.1 * s, -.238, 1.62), (.15 * s, -.17, 1.8), (.09 * s, -.1, 1.88)], [.012, .032, .045, .02], mat('#35241c'), g, 8)
        for k in range(2):
            palla(f'b_borchia_{s}_{k}', (.135 * s, -.255, 1.62 - k * .17), .018, mat('#d9d2b8'), g, 8, 6)
    for k in range(4):
        palla(f'b_bottone_{k}', (0, -.212, 1.62 - k * .13), .016, mat('#3b2c22'), g, 8, 6)
    tubo('b_strofinaccio', [(.24, -.21, 1.42), (.245, -.22, 1.7), (.225, -.08, 1.9), (.22, .13, 1.82), (.21, .2, 1.55)], [.062, .062, .065, .06, .058], mat('#ece4d0', grana=0.2), g, 10)
    for k in range(2):
        tubo(f'b_riga_{k}', [(.183, -.258 + k * .002, 1.5 + k * .05), (.3, -.262 + k * .002, 1.5 + k * .05)], .009, mat('#b8483c'), g, 6, 1)

    # testa: collo, cranio lungo, mento, naso, orecchie a punta fusi in una pelle sola
    prima_testa = set(bpy.data.objects)
    collo = tubo('b_collo', [(0, .01, 1.8), (0, -.005, 1.98), (0, -.01, 2.07)], [.085, .07, .08], pelle, g, 14)
    cranio = palla('b_cranio', (0, 0, 2.33), (.215, .2, .26), pelle, g)
    mascella = tubo('b_mascella', [(0, -.015, 2.23), (0, -.07, 2.12), (0, -.09, 2.055)], [.16, .1, .055], pelle, g, 16)
    parti = [collo, cranio, mascella]
    parti.append(tubo('b_arcata', [(-.14, -.135, 2.385), (0, -.19, 2.375), (.14, -.135, 2.385)], [.04, .045, .04], pelle, g, 10))
    for s in (-1, 1):
        parti.append(tubo(f'b_orecchio_{s}', [(.19 * s, .01, 2.27), (.31 * s, .02, 2.32), (.44 * s, .05, 2.44)], [.07, .05, .008], pelle, g, 10))
        parti.append(tubo(f'b_cresta_{s}', [(.09 * s, -.01, 2.49), (.14 * s, .05, 2.65), (.21 * s, .16, 2.73), (.29 * s, .29, 2.74)], [.085, .065, .042, .01], pelle, g, 12))
    fondi(parti, 'b_testa', 0.009)
    tubo('b_naso', [(0, -.19, 2.35), (0, -.235, 2.25), (0, -.215, 2.215)], [.022, .038, .028], pelle2, g, 10)

    viso = cfg['viso']
    sx, sz = viso['sguardo']
    alza_l, inclina = viso['sopracciglia']
    for s in (-1, 1):
        c = Vector((.085 * s, -.178, 2.315))
        palla(f'b_occhio_{s}', c, (.062, .034, .046), mat('#ffcf4a', luce=True), g, 16, 12)
        palla(f'b_pupilla_{s}', c + Vector((sx, -.033, sz)), (.017, .008, .026), scuro, g, 10, 8)
        chiusa = viso['palpebre']
        orlo = 2.315 + .046 - .092 * chiusa * .75
        tubo(f'b_palpebra_{s}', [(.15 * s, -.195, orlo + .012), (.085 * s, -.222, orlo + .02), (.022 * s, -.205, orlo + .004)], [.014, .022, .014], pelle2, g, 8)
        alza = alza_l if s > 0 else 0
        tubo(f'b_sopracciglio_{s}', [(.168 * s, -.19, 2.405 + alza * .6), (.095 * s, -.232, 2.41 + alza), (.022 * s, -.228, 2.385 + alza + inclina)], [.012, .019, .012], mat('#2e3556'), g, 8)
    storta, curva, apertura = viso['bocca']
    y_bocca = -.195
    labbra = [(-.105, y_bocca + .045, 2.15 + curva - storta), (-.05, y_bocca - .002, 2.148 + storta * .2),
              (0, y_bocca - .014, 2.14), (.05, y_bocca - .002, 2.148), (.105, y_bocca + .045, 2.15 + curva + storta)]
    if viso.get('denti'):
        tubo('b_bocca_interno', [(p[0] * .92, p[1] + .006, p[2] - .016) for p in labbra], [.008, .028, .034, .028, .008], scuro, g, 10)
        tubo('b_denti', [(p[0] * .88, p[1] - .012, p[2] - .006) for p in labbra], [.005, .013, .015, .013, .005], mat('#f4efe0'), g, 8)
    tubo('b_labbra', labbra, [.008, .014, .016, .014, .008], mat('#2e3556'), g, 10)
    tubo('b_pizzetto', [(0, -.175, 2.085), (0, -.19, 2.04), (0, -.17, 1.985)], [.028, .022, .005], mat('#2e3556'), g, 10)
    perno = Vector((0, 0, 2.0))
    ingrandisci = Matrix.Translation(perno) @ Matrix.Scale(1.3, 4) @ Matrix.Translation(-perno)
    for o in set(bpy.data.objects) - prima_testa:
        if o.name.startswith('b_collo'):
            continue
        o.matrix_world = ingrandisci @ Matrix.LocRotScale(o.location, o.rotation_euler, o.scale)
    bpy.context.view_layer.update()

    # quattro braccia: 'a' = alte, 'b' = basse; L = sinistra del barista
    attacchi = {'aL': (.24, .02, 1.75), 'aR': (-.24, .02, 1.75), 'bL': (.2, .03, 1.42), 'bR': (-.2, .03, 1.42)}
    for nome, attacco in attacchi.items():
        gomito, polso, direzione, tipo = cfg[nome]
        lato = 1 if nome.endswith('L') else -1
        s0, s1, s2 = Vector(attacco), Vector(gomito), Vector(polso)
        spalla = s0.lerp(s1, .35) + Vector((lato * .05, 0, .02))
        tubo(f'b_{nome}_manica', [s0, spalla, s1], [.095, .08, .066], camicia, g, 14)
        verso = (s2 - s1).normalized()
        tubo(f'b_{nome}_risvolto', [s1 - verso * .005, s1 + verso * .075], .072, mat('#a8957a', grana=0.3), g, 14, 2)
        tubo(f'b_{nome}_avambraccio', [s1, s1.lerp(s2, .45), s2], [.056, .05, .034], pelle, g, 12)
        mano(f'b_{nome}', polso, direzione, tipo, pelle, lato)

    if posa == 'think':
        rivoluzione('b_bicchiere', [(.055, 0), (.075, .17), (.078, .18)], (0, -.64, 1.45), mat('#dff6ff', alfa=0.75), g, 16)
        tubo('b_panno', [(-.09, -.66, 1.5), (0, -.72, 1.53), (.07, -.69, 1.47), (.08, -.66, 1.38)], [.04, .05, .045, .02], mat('#ece4d0'), g, 10)
    if posa == 'care':
        cx, cy = -.07, -.92
        rivoluzione('b_tazza', [(.075, 0), (.085, .15), (.09, .16)], (cx, cy, 1.165), mat('#e8dcc0'), g, 20)
        for k in range(3):
            x = cx - .05 + k * .05
            tubo(f'b_vapore_{k}', [(x, cy, 1.35), (x + .035, cy, 1.45), (x - .03, cy, 1.55), (x + .02, cy, 1.66)], [.012, .016, .013, .004], mat('#f4f6ff', alfa=0.5), 'vapore', 6)

    nuovi = [o for o in bpy.data.objects if o not in prima]
    mw = Matrix.Translation(BARISTA_POS) @ Matrix.Rotation(BARISTA_GIRO, 4, 'Z') @ Matrix.Translation((0, 0, -0.1)) @ Matrix.Scale(BARISTA_SCALA, 4)
    for o in nuovi:
        o.matrix_world = mw @ o.matrix_basis
    bpy.context.view_layer.update()
    return nuovi


def togli(oggetti):
    for o in oggetti:
        me = o.data
        bpy.data.objects.remove(o)
        if me.users == 0:
            bpy.data.meshes.remove(me)


# ------------------------------------------------------------------ controlli
def albero(oggetti):
    dg = bpy.context.evaluated_depsgraph_get()
    verts, facce, base = [], [], 0
    for o in oggetti:
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        verts += [ev.matrix_world @ v.co for v in me.vertices]
        facce += [tuple(base + i for i in p.vertices) for p in me.polygons]
        base += len(me.vertices)
        ev.to_mesh_clear()
    return BVHTree.FromPolygons(verts, facce)


def per_prefisso(*prefissi):
    return [o for o in bpy.context.scene.collection.all_objects if o.type == 'MESH' and o.name.startswith(prefissi)]


def controlla(posa):
    """Nessun pezzo del barista deve entrare nel banco o nei suoi oggetti, né un arredo in un altro."""
    problemi = []
    braccia = [o for o in per_prefisso('b_a', 'b_b') if o.name.startswith(('b_aL', 'b_aR', 'b_bL', 'b_bR'))]
    n = sum(1 for o in braccia if o.name.endswith('_mano'))
    if n != 4:
        problemi.append(f'mani trovate: {n}, ne servono 4')
    ostacoli = {
        'banco': per_prefisso('banco_', 'corrimano'), 'cassa': per_prefisso('cassa_'), 'cassetta': per_prefisso('cassetta'),
        'boccale': per_prefisso('boccale'), 'mensole': per_prefisso('mensola', 'bottiglia'),
    }
    for o in braccia:
        a = albero([o])
        for nome, lista in ostacoli.items():
            if lista and a.overlap(albero(lista)):
                problemi.append(f'{posa}: {o.name} entra in: {nome}')
    coppie = [('tavolo_', 'vasca_'), ('tavolo_', 'delfino'), ('sgabello_', 'banco_'), ('sgabello_', 'tavolo_'), ('lib_', 'vasca_'), ('av_', 'vasca_'), ('g_', 'sgabello_')]
    for x, y in coppie:
        a, b = per_prefisso(x), per_prefisso(y)
        if a and b and albero(a).overlap(albero(b)):
            problemi.append(f'si compenetrano: {x} e {y}')
    return problemi


# ------------------------------------------------------------------ camere e disegno
def camera(nome, posizione, bersaglio, ortografica=None, lente=50):
    c = bpy.data.cameras.new(nome)
    if ortografica:
        c.type = 'ORTHO'
        c.ortho_scale = ortografica
    else:
        c.lens = lente
    c.sensor_fit = 'VERTICAL'
    o = bpy.data.objects.new(nome, c)
    bpy.context.scene.collection.objects.link(o)
    o.location = posizione
    o.rotation_euler = (Vector(bersaglio) - Vector(posizione)).to_track_quat('-Z', 'Y').to_euler()
    return o


def camera_sala():
    elev = math.radians(37)
    d = Vector((math.cos(elev) / math.sqrt(2), math.cos(elev) / math.sqrt(2), -math.sin(elev)))
    bersaglio = Vector((2.75, 2.75, 1.62))
    return camera('sala', bersaglio - d * 22, bersaglio, ortografica=13.9)


def camera_banco():
    avanti = Vector((math.sin(BARISTA_GIRO), -math.cos(BARISTA_GIRO), 0))
    destra = Vector((-avanti.y, avanti.x, 0))
    pos = BARISTA_POS + avanti * 4.5 + destra * -.15 + Vector((0, 0, 2.32))
    bersaglio = BARISTA_POS + destra * -.2 + Vector((0, 0, 1.92))
    return camera('banco', pos, bersaglio, lente=33)


def prepara(scala, campioni):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples = campioni
    sc.cycles.use_denoising = False
    sc.cycles.max_bounces = 2
    sc.cycles.transparent_max_bounces = 8
    sc.cycles.filter_width = 1.2
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'
    sc.render.resolution_x = int(LARGO * scala)
    sc.render.resolution_y = int(ALTO * scala)
    # contorni a inchiostro
    sc.render.use_freestyle = True
    sc.render.line_thickness = 1.0
    vl = sc.view_layers[0]
    vl.use_freestyle = True
    fs = vl.freestyle_settings
    fs.crease_angle = math.radians(128)
    ls = fs.linesets[0] if fs.linesets else fs.linesets.new('inchiostro')
    ls.select_silhouette = ls.select_border = ls.select_crease = True
    ls.select_material_boundary = ls.select_external_contour = True
    if ls.linestyle is None:
        ls.linestyle = bpy.data.linestyles.new('inchiostro')
    c = bpy.data.collections.get('senza_inchiostro')
    if c:
        ls.select_by_collection = True
        ls.collection = c
        ls.collection_negation = 'EXCLUSIVE'
    ls.linestyle.color = (0.010, 0.006, 0.018)
    ls.linestyle.thickness = 2.1 * scala


def disegna(cam, file, riquadro=None):
    sc = bpy.context.scene
    sc.camera = cam
    sc.render.use_border = sc.render.use_crop_to_border = bool(riquadro)
    if riquadro:
        x0, y0, x1, y1 = riquadro  # frazioni, origine in alto a sinistra
        sc.render.border_min_x, sc.render.border_max_x = x0, x1
        sc.render.border_min_y, sc.render.border_max_y = 1 - y1, 1 - y0
    sc.render.filepath = str(file)
    bpy.ops.render.render(write_still=True)


def proietta(cam, oggetti):
    """Punti degli oggetti in coordinate immagine 0..1, origine in alto a sinistra."""
    dg = bpy.context.evaluated_depsgraph_get()
    sc = bpy.context.scene
    fuori = []
    for o in oggetti:
        ev = o.evaluated_get(dg)
        me = ev.to_mesh()
        for v in me.vertices:
            p = world_to_camera_view(sc, cam, ev.matrix_world @ v.co)
            fuori.append((p.x, 1 - p.y))
        ev.to_mesh_clear()
    return fuori


def inviluppo(punti):
    P = sorted(set((round(x, 4), round(y, 4)) for x, y in punti))

    def meta(seq):
        h = []
        for p in seq:
            while len(h) > 1 and (h[-1][0] - h[-2][0]) * (p[1] - h[-2][1]) - (h[-1][1] - h[-2][1]) * (p[0] - h[-2][0]) <= 0:
                h.pop()
            h.append(p)
        return h[:-1]
    return meta(P) + meta(reversed(P))


def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--cosa', default='scena,pose,banco')
    ap.add_argument('--scala', type=float, default=1.0)
    ap.add_argument('--campioni', type=int, default=16)
    ap.add_argument('--blend', help='salva anche il file .blend')
    a = ap.parse_args(argv)
    out = Path(a.out).resolve()
    out.mkdir(parents=True, exist_ok=True)
    cosa = set(a.cosa.split(','))

    bpy.ops.wm.read_factory_settings(use_empty=True)
    for f in (stanza, libreria, bacheca, pannello, insegna, oblo, neon_e_lampade, bancone, registratore,
              oggetti_banco, bottiglie, sgabelli, tappeto_e_gatto, tavolino, avventore, delfino, dettagli):
        f()
    prepara(a.scala, a.campioni)
    sala, banco = camera_sala(), camera_banco()
    bpy.context.view_layer.update()

    # controlli su tutte le pose e riquadro comune del barista
    problemi, punti = [], []
    for posa in POSE:
        b = barista(posa)
        problemi += controlla(posa)
        punti += proietta(sala, b)
        togli(b)
    xs, ys = [p[0] for p in punti], [p[1] for p in punti]
    riquadro = [max(0, min(xs) - .012), max(0, min(ys) - .008), min(1, max(xs) + .012), min(1, max(ys) + .008)]
    # pixel interi, così il ritaglio si sovrappone alla scena senza sbavature
    W, He = int(LARGO * a.scala), int(ALTO * a.scala)
    riquadro = [math.floor(riquadro[0] * W) / W, math.floor(riquadro[1] * He) / He,
                math.ceil(riquadro[2] * W) / W, math.ceil(riquadro[3] * He) / He]

    b = barista('idle')
    zone = {}
    for gruppo in ('books', 'history', 'you', 'hive', 'download', 'talk', 'curio'):
        oggetti = [o for o in bpy.context.scene.collection.all_objects if o.type == 'MESH' and o.get('gruppo') == gruppo]
        if gruppo == 'curio':
            oggetti = [o for o in oggetti if o.name.startswith(('d_', 'delfino', 'vasca', 'poltrona'))]
        punti_g = proietta(sala, oggetti)
        if gruppo == 'talk':  # del barista si vede solo ciò che sta sopra il banco
            limite = proietta(sala, per_prefisso('banco_piano'))
            fondo = max(y for _, y in proietta(sala, b) if y < max(p[1] for p in limite))
            punti_g = [(x, min(y, fondo)) for x, y in punti_g]
        zone[gruppo] = inviluppo(punti_g)
    (out / 'zone.json').write_text(json.dumps({'riquadro_barista': riquadro, 'zone': zone, 'problemi': problemi}, indent=1))
    print('CONTROLLI:', 'nessuna compenetrazione' if not problemi else problemi)

    if a.blend:
        bpy.ops.wm.save_as_mainfile(filepath=str(Path(a.blend).resolve()))
    if 'scena' in cosa:
        disegna(sala, out / 'sala.png')
    sgab = [o for o in bpy.context.scene.collection.all_objects if o.name.startswith('sgabello')]

    def al_banco(file):
        for o in sgab:
            o.hide_render = True
        tratto = bpy.context.scene.view_layers[0].freestyle_settings.linesets[0].linestyle
        prima_tratto = tratto.thickness
        tratto.thickness = prima_tratto * 1.6  # da vicino l'inchiostro è più spesso
        disegna(banco, file)
        tratto.thickness = prima_tratto
        for o in sgab:
            o.hide_render = False

    if 'banco' in cosa:
        al_banco(out / 'banco-idle.png')
    togli(b)
    for posa in POSE:
        if posa == 'idle' or not ({'pose', 'banco'} & cosa):
            continue
        b = barista(posa)
        if 'pose' in cosa:
            disegna(sala, out / f'posa-{posa}.png', riquadro)
        if 'banco' in cosa:
            al_banco(out / f'banco-{posa}.png')
        togli(b)


if __name__ == '__main__':
    main()

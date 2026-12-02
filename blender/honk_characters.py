"""
HONK: A Goose's Life — character builder for Blender (4.2+ / 5.x)

Builds the Westhaven cast as stylised low-poly characters, rigs them with a skeleton that matches the
game's joints, and exports one .glb per character.

HOW TO USE
  In Blender: Scripting workspace → Open this file → Run Script.
    The whole cast is built side by side so you can look at it, and every character is exported to
    EXPORT_DIR (default: a folder called "honk_characters" next to your .blend, or in your home folder).
  From a terminal (no window):
    blender -b -P honk_characters.py -- --out /path/to/folder [--only gary,todd] [--smooth]
  Then pack them for the game (from the repo root):
    python3 tools/pack_humans.py /path/to/folder game/humans-model.js

EDITING CHARACTERS
  Everything about a character lives in CAST below: body shape, colours, clothes, hair, face.
  Body:  ht (height ×), bT (torso width ×), belly (0–1), sh (shoulder breadth ×), bA / bL (arm / leg thickness ×)
  Face:  mood 'grump' | 'neutral' | 'smile', brows (colour), mustache, beard
  Hair:  hair (colour), hairStyle 'short' | 'bald' | 'curly' | 'mullet' | 'long' | 'bob', bun, pony
  Top:   shirt (colour) or shirtPattern ('plaid', [a,b,c]) / ('floral',) ; sleeves 'long' | 'short' | 'tank' | 'crop'
         print 'tbone' (chest text + bolt), jacket, vest, vestStripes, collar, collarTab, tie, apron, lanyard, badge, pearls
  Legs:  pants (colour), shorts, cuffs (colour), socks (colour), belt (buckle colour), bigBuckle, suspenders
  Feet:  shoes (colour), shoeType 'sneaker' | 'boot' | 'dress'
  Head:  cap (colour), capLogo, glasses (colour), glassesStyle 'round' | 'cat', sunglasses, headShades

THE SKELETON CONTRACT (don't rename these — the game drives them)
  root (at the feet) → hip_0 → knee_0, hip_1 → knee_1, sh_0 → el_0 → hand_0, sh_1 → el_1 → hand_1, head
  _0 is the character's right side (negative x in the game), _1 the left. The game reads each bone's rest
  position, moves its own joint to match, then binds the mesh to its joints. Bone rotations are ignored,
  so posing/rotating bones in Blender changes nothing in-game: model in the A/T-less "arms down" rest pose.
  Blender axes: Z up, the character faces -Y (the glTF exporter turns that into the game's +Z forward).
"""
import bpy, bmesh, math, os, sys
from mathutils import Vector, Matrix

# ------------------------------------------------------------------------------------------------ config
EXPORT_DIR = ""        # "" = //honk_characters (next to the .blend) or ~/honk_characters
STYLE = "faceted"      # "faceted" (low-poly look of the character sheet) or "smooth"
DECIMATE = 1.0         # faceted only: < 1 merges faces into chunkier facets (clothing edges get rougher)
PREVIEW_SPACING = 1.2  # metres between characters when built in the Blender UI

# ------------------------------------------------------------------------------------------------ cast
# Same characters as game.js (ids must match the NPC ids there).
CAST = {
 'gary':   dict(name='Gary Pritchard', ht=1.0, bT=1.14, belly=.55, skin=0xe9b892, shirt=0x7c8288, sleeves='short', collar=True,
                pants=0xb5a27a, shorts=True, socks=0xf6f6f6, shoes=0x161616, shoeType='dress', hair=0x5a3a22,
                cap=0x1a1a1a, capLogo=True, glasses=0x111111, mustache=0x5a3a22, vest=0xd9f21f, vestStripes=True, belt=0x8a8a8a),
 'barbara':dict(name='Linda McGillicuddy', ht=.92, bT=.96, belly=.15, skin=0xf2d0b5, shirt=0xf4f1ea, sleeves='long', jacket=0xf0a0b8,
                pants=0xcbb998, shoes=0xf4f4f4, shoeType='dress', hair=0xe3c77a, hairStyle='bob', glasses=0x5a1a2a, pearls=True),
 'todd':   dict(name='Todd "T-Bone" Henderson', ht=1.06, bT=1.22, sh=1.12, belly=.45, bA=1.38, bL=1.12, skin=0xe2a77e, shirt=0x161616,
                sleeves='tank', print='tbone', pants=0x3e5f9a, shoes=0x5a3a22, shoeType='boot', hair=0x6b3f1f, hairStyle='mullet',
                sunglasses=True, mustache=0x5a3418, belt=0xd4a62a, bigBuckle=True),
 'hank':   dict(name='Dennis Kowalski', ht=1.03, bT=1.16, belly=.75, bA=1.15, bL=1.08, skin=0xe6b08e, shirtPattern=('plaid',0xa3241e,0x5a0f0c,0x1a1a1a),
                sleeves='long', collar=True, pants=0x2f4f7f, cuffs=0x4f73a8, shoes=0x5a3a22, shoeType='boot', hair=0xe8e8e8, hairStyle='bald',
                mustache=0xe8e8e8, brows=0xd8d8d8, suspenders=0x1e1e1e, belt=0x9a9a9a),
 'tyler':  dict(name='Brittany "Britt" Wallace', ht=.97, bT=.84, bA=.82, bL=.84, skin=0xf0c4a0, shirt=0xc9a0e8, sleeves='crop',
                pants=0x7aa0d0, shorts=True, shoes=0xf6f6f6, shoeType='sneaker', hair=0xf0d58a, hairStyle='long', headShades=True, mood='smile'),
 'frank':  dict(name='Frank Dombrowski', ht=.98, bT=1.02, belly=.25, skin=0xe8b996, shirt=0x9a9a88, sleeves='long', collar=True, jacket=0x2f5fa8,
                pants=0x5a3e2a, hair=0xf2f2f2, mustache=0xf2f2f2, belt=0x9a9a9a),
 'bixby':  dict(name='Kevin Bixby', ht=1.06, bT=.84, bA=.8, bL=.84, skin=0xf0c9a8, shirt=0x8fb8e0, sleeves='short', collar=True,
                pants=0x6b4a2b, hair=0x3a2a1e, glasses=0x1a1a1a, lanyard=True, belt=0x9a9a9a, mood='neutral'),
 'doris':  dict(name='Marlene Whitaker', ht=.88, bT=1.06, belly=.35, skin=0xf2d0b5, shirtPattern=('floral',), sleeves='long', collar=True,
                pants=0x7d5bb5, shoes=0xf4f4f4, shoeType='sneaker', hair=0xc8c8c8, hairStyle='curly', glasses=0x111111, glassesStyle='cat'),
 'earl':   dict(name='Earl Whitaker', ht=.96, bT=1.06, belly=.5, skin=0xe8b996, shirtPattern=('plaid',0x3f6fa8,0xd9822b,0x1d2b44), sleeves='long', collar=True,
                pants=0x6b4a2b, shoes=0x3a2a1e, shoeType='boot', hair=0xbdbdbd, mustache=0xbdbdbd, suspenders=0x2a2a2a, belt=0x9a9a9a),
                # Earl's conductor hat is a separate in-game object (the goose can steal it), so no cap here.
 'patrick':dict(name="Father Patrick O'Malley", ht=1.01, bT=.98, belly=.1, skin=0xe9b892, shirt=0x161616, sleeves='long', collarTab=True,
                pants=0x161616, shoes=0x0d0d0d, shoeType='dress', hair=0x2a1d14, mood='neutral'),
 'dale':   dict(name='Chadwick "Chad" Reynolds', ht=1.05, bT=1.16, sh=1.1, belly=.2, bA=1.18, bL=1.08, skin=0xe2b08a, shirt=0xc8b48a, sleeves='short',
                collar=True, pants=0x4b5236, shoes=0x3a2a1e, shoeType='boot', cap=0xa08a5c, badge=True, belt=0x9a9a9a),
}

# ------------------------------------------------------------------------------------------------ small helpers
def lin(hexcol):
    """sRGB hex → linear RGBA (Blender material colours are linear)."""
    c = [((hexcol >> 16) & 255) / 255, ((hexcol >> 8) & 255) / 255, (hexcol & 255) / 255]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c) + (1.0,)

def srgb(hexcol):
    """sRGB hex → 0..1 sRGB triple, for painting into image pixels."""
    return (((hexcol >> 16) & 255) / 255, ((hexcol >> 8) & 255) / 255, (hexcol & 255) / 255)

class Part:
    """A piece of geometry headed for the final mesh: vertices, faces, one material, and a bone (None = auto-weighted body)."""
    def __init__(self, verts, faces, mat, bone=None, uvs=None):
        self.verts, self.faces, self.mat, self.bone, self.uvs = verts, faces, mat, bone, uvs

def bm_to_part(bm, mat, bone, matrix=None):
    if matrix is not None:
        bmesh.ops.transform(bm, matrix=matrix, verts=bm.verts)
    bm.verts.index_update()
    verts = [v.co.copy() for v in bm.verts]
    faces = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()
    return Part(verts, faces, mat, bone)

def TRS(loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1)):
    S = Matrix.Diagonal((scale[0], scale[1], scale[2], 1))
    R = (Matrix.Rotation(rot[2], 4, 'Z') @ Matrix.Rotation(rot[1], 4, 'Y') @ Matrix.Rotation(rot[0], 4, 'X'))
    return Matrix.Translation(loc) @ R @ S

def sphere(mat, bone, loc, r, scale=(1, 1, 1), seg=16, rings=10, rot=(0, 0, 0)):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    return bm_to_part(bm, mat, bone, TRS(loc, rot, scale))

def cylinder(mat, bone, loc, r1, r2, depth, seg=16, rot=(0, 0, 0), scale=(1, 1, 1), caps=True):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=caps, cap_tris=False, segments=seg, radius1=r1, radius2=r2, depth=depth)
    return bm_to_part(bm, mat, bone, TRS(loc, rot, scale))

def rbox(mat, bone, loc, size, bevel=.01, rot=(0, 0, 0), segs=2):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel > 0:
        bmesh.ops.bevel(bm, geom=list(bm.edges) + list(bm.verts), offset=min(bevel, min(size) * .45), segments=segs, affect='EDGES', profile=.5)
    return bm_to_part(bm, mat, bone, TRS(loc, rot))

def torus(mat, bone, loc, R, r, seg=24, tseg=8, arc=2 * math.pi, rot=(0, 0, 0), scale=(1, 1, 1)):
    """Torus in the XY plane (around Z). arc < 2π gives an open arc starting at +X."""
    closed = arc >= 2 * math.pi - 1e-6
    n = seg if closed else seg + 1
    verts, faces = [], []
    for i in range(n):
        a = arc * i / seg
        for j in range(tseg):
            b = 2 * math.pi * j / tseg
            verts.append(Vector(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b))))
    for i in range(seg):
        i2 = (i + 1) % n
        for j in range(tseg):
            j2 = (j + 1) % tseg
            faces.append([i * tseg + j, i2 * tseg + j, i2 * tseg + j2, i * tseg + j2])
    M = TRS(loc, rot, scale)
    return Part([M @ v for v in verts], faces, mat, bone)

def from_object(obj):
    """Evaluate an object with its modifiers and return (verts, faces) in world space."""
    dg = bpy.context.evaluated_depsgraph_get()
    ev = obj.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(ev)
    verts = [obj.matrix_world @ v.co for v in me.vertices]
    faces = [list(p.vertices) for p in me.polygons]
    bpy.data.meshes.remove(me)
    return verts, faces

# ------------------------------------------------------------------------------------------------ textures
def make_image(name, size, painter):
    img = bpy.data.images.new(name, size, size, alpha=False)
    px = [0.0] * (size * size * 4)
    painter(px, size)
    img.pixels = px
    img.file_format = 'PNG'
    img.pack()
    return img

def plaid_image(name, a, b, c):
    A, B, C = [srgb(x) for x in (a, b, c)]
    def paint(px, n):
        for y in range(n):
            for x in range(n):
                col = list(A)
                for coord in (x, y):  # broad stripes
                    if coord % 32 < 12:
                        col = [col[k] * .45 + B[k] * .55 for k in range(3)]
                for coord in (x, y):  # thin lines
                    if 20 <= coord % 32 < 23:
                        col = [col[k] * .2 + C[k] * .8 for k in range(3)]
                i = (y * n + x) * 4; px[i:i + 4] = col + [1.0]
    return make_image(name, 128, paint)

def floral_image(name):
    import random
    rnd = random.Random(7)
    base = srgb(0xf4f1ea)
    petals = [srgb(h) for h in (0xb06ad6, 0xf07aa6, 0xf6c84a, 0x6a8ef2, 0xe86a5a)]
    leaf = srgb(0x6a9a4a)
    def paint(px, n):
        for i in range(n * n):
            px[i * 4:i * 4 + 4] = list(base) + [1.0]
        def dot(cx, cy, r, col):
            for y in range(int(cy - r) - 1, int(cy + r) + 2):
                for x in range(int(cx - r) - 1, int(cx + r) + 2):
                    if (x - cx) ** 2 + (y - cy) ** 2 <= r * r:
                        i = ((y % n) * n + (x % n)) * 4; px[i:i + 3] = list(col)
        for _ in range(22):
            cx, cy, col = rnd.uniform(0, n), rnd.uniform(0, n), rnd.choice(petals)
            dot(cx + 9, cy + 6, 4, leaf)
            for k in range(5):
                a = k / 5 * 2 * math.pi
                dot(cx + math.cos(a) * 6, cy + math.sin(a) * 6, 5, col)
            dot(cx, cy, 3.5, srgb(0xf6d14a))
    return make_image(name, 128, paint)

# ------------------------------------------------------------------------------------------------ materials
def material(name, hexcol=None, rough=.8, metal=0., image=None):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
    if m.node_tree is None:
        m.use_nodes = True
    nt = m.node_tree
    bsdf = next(n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED')
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    if image is not None:
        tex = nt.nodes.new('ShaderNodeTexImage'); tex.image = image; tex.interpolation = 'Closest'
        nt.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
    else:
        bsdf.inputs['Base Color'].default_value = lin(hexcol)
    return m

# ------------------------------------------------------------------------------------------------ the character
def build_character(cid, c, offset_x=0.0):
    ht, bT, belly = c.get('ht', 1), c.get('bT', 1), c.get('belly', 0)
    sh, bA, bL = c.get('sh', 1), c.get('bA', 1), c.get('bL', 1)
    sleeves = c.get('sleeves', 'long')
    k = ht  # everything below is authored for a 1.0-height character and scaled by ht

    def P(x, y, z):  # position helper: authored units → world (with preview offset)
        return Vector((x * k + offset_x, y * k, z * k))

    # --- skeleton (game joint positions) ---
    hx = .1 * max(1, bT * .95)
    shX = max(.245, .234 * bT * sh + .03)
    J = {
        'root': P(0, 0, 0), 'head': P(0, 0, 1.70),
        'hip_0': P(-hx, 0, .90), 'knee_0': P(-hx, 0, .44), 'hip_1': P(hx, 0, .90), 'knee_1': P(hx, 0, .44),
        'sh_0': P(-shX, 0, 1.46), 'el_0': P(-shX, 0, 1.15), 'hand_0': P(-shX, 0, .86),
        'sh_1': P(shX, 0, 1.46), 'el_1': P(shX, 0, 1.15), 'hand_1': P(shX, 0, .86),
    }
    # segments used for skin weights and for deciding what a body face is (shirt, pants, skin…)
    SEG = {
        'root': (P(0, 0, .86), P(0, 0, 1.58)), 'head': (P(0, 0, 1.6), P(0, 0, 1.9)),
        'hip_0': (J['hip_0'], J['knee_0']), 'knee_0': (J['knee_0'], P(-hx, -.04, .04)),
        'hip_1': (J['hip_1'], J['knee_1']), 'knee_1': (J['knee_1'], P(hx, -.04, .04)),
        'sh_0': (J['sh_0'], J['el_0']), 'el_0': (J['el_0'], J['hand_0']), 'hand_0': (J['hand_0'], P(-shX, -.005, .74)),
        'sh_1': (J['sh_1'], J['el_1']), 'el_1': (J['el_1'], J['hand_1']), 'hand_1': (J['hand_1'], P(shX, -.005, .74)),
    }

    # --- materials ---
    mats, cols = {}, {}   # cols[key] = hex for solid colours, None for textured
    def M(key, hexcol=None, rough=.8, metal=0., image=None):
        if key not in cols:
            cols[key] = None if image is not None else hexcol
            if image is not None: mats[key] = material(f'{cid}_{key}', image=image, rough=rough)
        return key
    skin = M('skin', c['skin'], .6)
    if 'shirtPattern' in c:
        pat = c['shirtPattern']
        img = plaid_image(f'{cid}_plaid', *pat[1:]) if pat[0] == 'plaid' else floral_image(f'{cid}_floral')
        shirt = M('shirt', image=img, rough=.85)
    else:
        shirt = M('shirt', c.get('shirt', 0x888888), .85)
    sleeve = M('jacket', c['jacket'], .85) if c.get('jacket') else shirt
    pants = M('pants', c.get('pants', 0x333333), .85)
    hair = M('hair', c.get('hair', 0x3a2a1e), .9)

    parts = []

    # --- body: a skin-modifier skeleton (continuous body), subdivided, optionally decimated ---
    me = bpy.data.meshes.new(f'{cid}_bodyskel')
    pts, edges, radii = [], [], []
    def node(pos, r, parent=None):
        pts.append(pos); radii.append(r)
        if parent is not None: edges.append((parent, len(pts) - 1))
        return len(pts) - 1
    B = belly
    pel = node(P(0, 0, .93), (.19 * bT + .02 * B, .14 + .03 * B))
    wst = node(P(0, 0, 1.06), (.19 * bT + .05 * B, .135 + .09 * B), pel)
    chs = node(P(0, 0, 1.25), (.215 * bT * sh + .02 * B, .15 + .04 * B), wst)
    upc = node(P(0, 0, 1.42), (.23 * bT * sh, .135), chs)
    nk = node(P(0, 0, 1.58), (.062 * max(1, bT * .95), .062), upc)
    node(P(0, 0, 1.66), (.056, .056), nk)
    for s in (-1, 1):
        a0 = node(P(s * shX, 0, 1.45), (.075 * bA, .075 * bA), upc)
        a1 = node(P(s * shX, 0, 1.15), (.062 * bA, .062 * bA), a0)
        a2 = node(P(s * shX, 0, .87), (.047 * bA, .045 * bA), a1)
        a3 = node(P(s * shX, -.004, .81), (.042 * max(1, bA * .9), .03), a2)
        node(P(s * shX, -.006, .745), (.036 * max(1, bA * .9), .026), a3)
        t0 = node(P(s * (shX - .035), -.025, .84), (.017, .017), a2)
        node(P(s * (shX - .045), -.05, .795), (.015, .015), t0)
        l0 = node(P(s * hx, 0, .88), (.11 * bL, .11 * bL), pel)
        l1 = node(P(s * hx, 0, .46), (.078 * bL, .078 * bL), l0)
        node(P(s * hx, 0, .09), (.056 * bL, .056 * bL), l1)
    me.from_pydata(pts, edges, [])
    body = bpy.data.objects.new(f'{cid}_bodyskel', me)
    bpy.context.collection.objects.link(body)
    sk = body.modifiers.new('skin', 'SKIN'); sk.branch_smoothing = .6
    for i, r in enumerate(radii):
        sv = me.skin_vertices[0].data[i]; sv.radius = (r[0] * k, r[1] * k); sv.use_root = (i == pel)
    body.modifiers.new('subd', 'SUBSURF').levels = 2
    if STYLE == 'faceted' and DECIMATE < 1:
        dec = body.modifiers.new('dec', 'DECIMATE'); dec.ratio = DECIMATE
    bverts, bfaces = from_object(body)
    bpy.data.objects.remove(body); bpy.data.meshes.remove(me)
    # cut the body along every clothing line so colours change on a clean edge
    cuts = [.9, .98, 1.56]
    if sleeves == 'short': cuts.append(1.15)
    if sleeves == 'crop': cuts.append(1.1)
    if c.get('shorts'): cuts.append(.62)
    if c.get('socks'): cuts.append(.21)
    if c.get('cuffs') and not c.get('shorts'): cuts.append(.17)
    bm = bmesh.new()
    bvs = [bm.verts.new(v) for v in bverts]
    for f in bfaces:
        try: bm.faces.new([bvs[i] for i in f])
        except ValueError: pass
    for zc in cuts:
        geom = list(bm.verts) + list(bm.edges) + list(bm.faces)
        bmesh.ops.bisect_plane(bm, geom=geom, plane_co=(0, 0, zc * k), plane_no=(0, 0, 1))
    bm.verts.index_update()
    bverts = [v.co.copy() for v in bm.verts]
    bfaces = [[v.index for v in f.verts] for f in bm.faces]
    bm.free()

    # classify each body face by its nearest bone segment → material
    def seg_dist(p, a, b):
        ab = b - a; t = max(0, min(1, (p - a).dot(ab) / max(ab.length_squared, 1e-9)))
        return (a + ab * t - p).length
    def nearest(p):
        return min(SEG, key=lambda n: seg_dist(p, *SEG[n]))
    z = lambda v: (v.z) / k
    for f in bfaces:
        cen = sum((bverts[i] for i in f), Vector()) / len(f)
        n, zz = nearest(cen), z(cen)
        if n == 'root' or n == 'head':
            if zz > 1.56: m = skin
            elif zz < .98: m = pants
            elif sleeves == 'crop' and zz < 1.1: m = skin
            else: m = shirt
        elif n.startswith('hip'):
            m = (pants if zz > .62 else skin) if c.get('shorts') else pants
        elif n.startswith('knee'):
            if c.get('socks') and zz < .21: m = M('socks', c['socks'], .9)
            elif c.get('cuffs') and not c.get('shorts') and zz < .17: m = M('cuffs', c['cuffs'], .85)
            else: m = skin if c.get('shorts') else pants
        elif n.startswith(('sh', 'el')):
            if sleeves == 'tank': m = skin
            elif sleeves in ('short', 'crop'): m = sleeve if zz > 1.15 else skin
            else: m = sleeve if zz > .9 else skin
        else:
            m = skin
        parts.append(('body', f, m))
    body_part = Part(bverts, [f for _, f, _ in parts], None, None)
    body_part.face_mats = [m for _, _, m in parts]
    parts = [body_part]

    # torso surface radius at a given (authored) height, measured from the body we just built
    def torso_r(zz):
        rx, ry = .05, .05
        for v in bverts:
            if abs(z(v) - zz) < .025 and nearest(v) == 'root':
                rx = max(rx, abs(v.x - offset_x) / k); ry = max(ry, abs(v.y) / k)
        return rx, ry

    # the torso's real outline at a height: max radius in 10° slices, smoothed (garments are fitted to this)
    def torso_profile(zz, band=.055):
        bins = [0.] * 36
        for v in bverts:
            if abs(z(v) - zz) < band and nearest(v) == 'root':
                dx, dy = (v.x - offset_x) / k, v.y / k
                a = math.atan2(dx, dy) % (2 * math.pi); bi = int(a / (2 * math.pi) * 36) % 36
                bins[bi] = max(bins[bi], math.hypot(dx, dy))
        if not any(bins):
            rx, ry = torso_r(zz); bins = [max(rx, ry)] * 36
        for _ in range(36):   # empty slices borrow from their neighbours
            if all(bins): break
            bins = [b_ or max(bins[i - 1], bins[(i + 1) % 36]) for i, b_ in enumerate(bins)]
        sm = [max(bins[i - 1], bins[i], bins[(i + 1) % 36]) for i in range(36)]   # dilate: never cut into the body
        def prof(a):
            t = (a % (2 * math.pi)) / (2 * math.pi) * 36 - .5; i = int(math.floor(t)) % 36; f = t - math.floor(t)
            return sm[i] * (1 - f) + sm[(i + 1) % 36] * f
        return prof

    # short-sleeve hems
    if sleeves == 'short':
        for s, b in ((-1, 'sh_0'), (1, 'sh_1')):
            parts.append(cylinder(sleeve, b, P(s * shX, 0, 1.17), .067 * bA * k, .067 * bA * k, .035 * k, 20))

    # --- shoes ---
    st = c.get('shoeType', 'dress')
    shoe = M('shoe', c.get('shoes', 0x2a2522), .5)
    sole = M('sole', 0xf2f0ea if st == 'sneaker' else 0x2a1c12 if st == 'boot' else 0x1b1714, .8)
    sth = {'sneaker': .04, 'boot': .045, 'dress': .028}[st]
    for s, b in ((-1, 'knee_0'), (1, 'knee_1')):
        x = s * hx
        parts.append(rbox(sole, b, P(x, -.045, sth / 2), Vector((.15, .31, sth)) * k, .012 * k))
        parts.append(sphere(shoe, b, P(x, -.075, sth + .036), .077 * k, (1, 1.95, .62), 20, 12))
        parts.append(cylinder(shoe, b, P(x, .045, sth + .05), .072 * k, .068 * k, .1 * k, 20))
        if st == 'boot':
            parts.append(cylinder(shoe, b, P(x, .01, .16), .082 * k, .079 * k, .17 * k, 20))
        if st == 'sneaker':
            parts.append(sphere(sole, b, P(x, -.16, sth + .02), .078 * k, (.98, .9, .45), 16, 8))

    # --- clothing details on the torso ---
    def ring(mat, zz, h, pad, bone='root', seg=32):
        rx, ry = torso_r(zz)
        return cylinder(mat, bone, P(0, 0, zz), 1, 1, h * k, seg, scale=((rx + pad) * k, (ry + pad) * k, 1))
    if c.get('belt'):
        parts.append(ring(M('belt', 0x2a1a10, .6), 1.0, .05, .012))
        rx, ry = torso_r(1.0)
        big = c.get('bigBuckle')
        parts.append(rbox(M('buckle', c['belt'], .25, .9), 'root', P(0, -(ry + .02), 1.0), Vector((.11 if big else .06, .016, .075 if big else .05)) * k, .006 * k))
    def loft(mat, z0, z1, pad, arc0=0., arc=2 * math.pi, segs=32, thick=.012, bone='root'):
        """A garment shell hugging the measured torso from z0 to z1 (authored units). arc < 2π leaves the front open."""
        closed = arc >= 2 * math.pi - 1e-6
        rows, bm = [], bmesh.new()
        nz = max(2, int((z1 - z0) / .04) + 1)
        for r in range(nz):
            zz = z0 + (z1 - z0) * r / (nz - 1)
            prof = torso_profile(zz)
            row = []
            for i in range(segs if closed else segs + 1):
                a = arc0 + arc * i / segs
                rr = prof(a) + pad
                row.append(bm.verts.new(P(0, 0, 0) + Vector((rr * math.sin(a) * k, rr * math.cos(a) * k, zz * k))))
            rows.append(row)
        n = len(rows[0])
        for r in range(nz - 1):
            for i in range(segs):
                i2 = (i + 1) % n
                bm.faces.new((rows[r][i], rows[r][i2], rows[r + 1][i2], rows[r + 1][i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bmesh.ops.solidify(bm, geom=list(bm.faces), thickness=thick * k)
        return bm_to_part(bm, mat, bone)
    if c.get('vest'):
        vm = M('vest', c['vest'], .6)
        parts.append(loft(vm, 1.0, 1.44, .018))
        if c.get('vestStripes'):
            for zz in (1.15, 1.32):
                parts.append(loft(M('stripe', 0xd8dde2, .3, .6), zz - .018, zz + .018, .03, segs=36, thick=.006))
    if c.get('jacket'):
        # open-fronted: skip 70° around the front (-Y, angle π)
        parts.append(loft(sleeve, .96, 1.5, .02, arc0=math.radians(215), arc=math.radians(290)))
    if c.get('suspenders'):
        sm = M('susp', c['suspenders'], .7)
        for s in (-1, 1):
            for front in (-1, 1):
                rx, ry = torso_r(1.25)
                parts.append(rbox(sm, 'root', P(s * .08, front * (ry + .008), 1.24), Vector((.035, .012, .5)) * k, .004 * k))
    if c.get('collar', False) and sleeves not in ('tank', 'crop') and not c.get('collarTab'):
        cm = sleeve if c.get('jacket') else shirt
        parts.append(cylinder(cm, 'root', P(0, 0, 1.55), .075 * k, .09 * k, .05 * k, 20, scale=(1, .9, 1)))
        for s in (-1, 1):
            parts.append(rbox(cm, 'root', P(s * .045, -.085, 1.52), Vector((.075, .065, .012)) * k, .004 * k, rot=(math.radians(-55), s * math.radians(25), s * math.radians(-25))))
    if c.get('collarTab'):
        parts.append(cylinder(M('tabblack', 0x111111, .5), 'root', P(0, 0, 1.56), .068 * k, .068 * k, .035 * k, 20))
        parts.append(rbox(M('tabwhite', 0xffffff, .5), 'root', P(0, -.067, 1.56), Vector((.03, .008, .028)) * k, .002 * k))
    if c.get('pearls'):
        parts.append(torus(M('pearl', 0xf6f2ea, .2), 'root', P(0, -.02, 1.53), .08 * k, .013 * k, 24, 6, rot=(math.radians(-15), 0, 0), scale=(1, .85, 1)))
    if c.get('lanyard'):
        rx, ry = torso_r(1.38)
        parts.append(torus(M('lanyard', 0x2e6fd6, .6), 'root', P(0, -(ry + .006), 1.42), .1 * k, .006 * k, 20, 5, arc=math.pi, rot=(math.radians(90), math.pi, 0)))
        rx, ry = torso_r(1.3)
        parts.append(rbox(M('card', 0xf4f4f4, .5), 'root', P(0, -(ry + .01), 1.3), Vector((.06, .006, .08)) * k, .003 * k))
    if c.get('badge'):
        rx, ry = torso_r(1.38)
        parts.append(rbox(M('badge', 0xd4a62a, .3, 1.0), 'root', P(.09, -(ry + .006), 1.38), Vector((.04, .008, .045)) * k, .003 * k))
    if c.get('tie'):
        rx, ry = torso_r(1.3)
        parts.append(rbox(M('tie', c['tie'], .6), 'root', P(0, -(ry + .01), 1.3), Vector((.05, .015, .32)) * k, .006 * k))
    if c.get('apron'):
        rx, ry = torso_r(1.1)
        parts.append(rbox(M('apron', c['apron'], .8), 'root', P(0, -(ry + .01), 1.1), Vector((.34, .015, .6)) * k, .006 * k))
    if c.get('print') == 'tbone':
        rx, ry = torso_r(1.36)
        gold = M('print', 0xd4a62a, .5)
        cu = bpy.data.curves.new('tbone', 'FONT'); cu.body = 'T-BONE'; cu.size = .085 * k; cu.extrude = .003 * k
        cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
        tob = bpy.data.objects.new('tbone', cu); bpy.context.collection.objects.link(tob)
        tob.matrix_world = Matrix.Translation(P(0, -(ry + .008), 1.38)) @ Matrix.Rotation(math.radians(90), 4, 'X')
        tv, tf = from_object(tob)
        bpy.data.objects.remove(tob); bpy.data.curves.remove(cu)
        parts.append(Part(tv, tf, gold, 'root'))
        bolt = [(-.02, .09), (.03, .09), (.005, .02), (.035, .02), (-.03, -.09), (-.005, -.01), (-.035, -.01)]
        bm = bmesh.new()
        f = bm.faces.new([bm.verts.new((x, 0, y)) for x, y in bolt])
        r = bmesh.ops.extrude_face_region(bm, geom=[f])
        bmesh.ops.translate(bm, vec=(0, .004, 0), verts=[e for e in r['geom'] if isinstance(e, bmesh.types.BMVert)])
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        rx, ry = torso_r(1.2)
        parts.append(bm_to_part(bm, gold, 'root', Matrix.Translation(P(0, -(ry + .01), 1.2)) @ Matrix.Diagonal((k, k, k, 1))))

    # --- head ---
    HC = J['head']; hk = 1.3 * k
    def H(x, y, z_):  # game head-local (x right, y up, z forward) → world
        return HC + Vector((x * hk, -z_ * hk, y * hk))
    parts.append(sphere(skin, 'head', HC, .118 * hk, (.92, 1.0, 1.08), 24, 16))
    parts.append(sphere(skin, 'head', H(0, -.055, .012), .088 * hk, (1.05 + belly * .12, 1.05, .75), 20, 12))
    for s in (-1, 1):
        parts.append(sphere(skin, 'head', H(s * .106, -.005, -.005), .03 * hk, (.45, .75, 1), 12, 8))
    mood = c.get('mood', 'grump')
    white, iris = M('eyewhite', 0xf4f1ea, .35), M('iris', 0x1a1a1a, .3)
    brow = M('brow', c.get('brows', c.get('hair', 0x3a2a1e)), .9)
    tilt = {'grump': .3, 'smile': -.14, 'neutral': .06}[mood]
    for s in (-1, 1):
        parts.append(sphere(white, 'head', H(s * .04, .017, .101), .017 * hk, (1, .55, 1.1), 14, 8))
        parts.append(sphere(iris, 'head', H(s * .04, .015, .109), .01 * hk, (1, 1, 1), 10, 6))
        parts.append(rbox(brow, 'head', H(s * .043, .05, .107), Vector((.05, .018, .014)) * hk, .005 * hk, rot=(0, -s * tilt, 0)))
    parts.append(sphere(skin, 'head', H(0, -.012, .118), .027 * hk, (.85, 1.2, 1.15), 14, 10))
    mouth = M('mouth', 0x3a2220, .7)
    if mood == 'neutral':
        parts.append(rbox(mouth, 'head', H(0, -.06, .106), Vector((.04, .012, .009)) * hk, .003 * hk))
    else:
        # arc in the face plane: frown = ∩, smile = ∪
        parts.append(torus(mouth, 'head', H(0, -.05 if mood == 'smile' else -.068, .104), .021 * hk, .0048 * hk, 14, 6, arc=math.pi,
                           rot=(math.radians(90), math.pi if mood == 'smile' else 0, 0)))
    if c.get('mustache'):
        parts.append(rbox(M('mustache', c['mustache'], .9), 'head', H(0, -.036, .114), Vector((.1, .032, .03)) * hk, .012 * hk, segs=3))
    if c.get('beard'):
        parts.append(sphere(hair, 'head', H(0, -.06, .03), .1 * hk, (.95, .9, .8), 16, 10))

    # hair
    hs = c.get('hairStyle', 'short')
    def cap_shell(r, t0, t1, p0=0., p1=2 * math.pi, loc=(0, .015, -.012), tilt_x=-.2, seg=24, rings=10, mat=None):
        bm = bmesh.new(); verts = []
        for i in range(rings + 1):
            th = t0 + (t1 - t0) * i / rings
            row = []
            for j in range(seg + 1):
                ph = p0 + (p1 - p0) * j / seg
                row.append(bm.verts.new((r * math.sin(th) * math.cos(ph), r * math.sin(th) * math.sin(ph), r * math.cos(th))))
            verts.append(row)
        for i in range(rings):
            for j in range(seg):
                bm.faces.new((verts[i][j], verts[i + 1][j], verts[i + 1][j + 1], verts[i][j + 1]))
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6)
        bmesh.ops.solidify(bm, geom=list(bm.faces), thickness=-.012)
        Mx = Matrix.Translation(H(*loc)) @ Matrix.Rotation(tilt_x, 4, 'X') @ Matrix.Diagonal((hk, hk, hk, 1))
        return bm_to_part(bm, mat or hair, 'head', Mx)
    if hs == 'bald':
        parts.append(torus(hair, 'head', H(0, -.005, -.01), .118 * hk, .022 * hk, 24, 6, arc=math.radians(200), rot=(0, 0, math.radians(-10)), scale=(.95, 1, 1)))
    else:
        parts.append(cap_shell(.127, 0, math.pi * .5))
    if hs == 'curly':
        for i in range(11):
            a = i / 11 * 2 * math.pi
            parts.append(sphere(hair, 'head', H(math.cos(a) * .1, .06 + math.sin(i * 2.1) * .02, math.sin(a) * .09 - .02), .05 * hk, (1, 1, 1), 12, 8))
        parts.append(sphere(hair, 'head', H(0, .11, -.02), .07 * hk, (1, 1, 1), 14, 10))
    if hs == 'mullet':
        parts.append(rbox(hair, 'head', H(0, -.12, -.1), Vector((.2, .07, .26)) * hk, .025 * hk, segs=3))
        parts.append(rbox(hair, 'head', H(0, -.26, -.11), Vector((.22, .08, .09)) * hk, .025 * hk, segs=3))
    if hs == 'long':
        parts.append(rbox(hair, 'head', H(0, -.17, -.1), Vector((.23, .06, .44)) * hk, .022 * hk, segs=3))
        for s in (-1, 1):
            parts.append(rbox(hair, 'head', H(.11 * s, -.12, -.03), Vector((.045, .07, .3)) * hk, .018 * hk, segs=3))
    if hs == 'bob':
        parts.append(cap_shell(.138, 0, math.pi * .7, math.radians(-90) + .8, math.radians(270) - .8, loc=(0, .005, -.01), tilt_x=0))
        parts.append(sphere(hair, 'head', H(0, .09, .02), .075 * hk, (1.5, 1.2, .55), 16, 8))
    if c.get('bun'):
        parts.append(sphere(hair, 'head', H(0, .04, -.12), .06 * hk, (1, 1, 1), 14, 10))
    if c.get('pony'):
        parts.append(cylinder(hair, 'head', H(0, -.05, -.14), .035 * hk, .02 * hk, .25 * hk, 12, rot=(math.radians(-90 + 23), 0, 0)))
    if c.get('cap'):
        cm = M('cap', c['cap'], .7)
        parts.append(cap_shell(.132, 0, math.pi * .5, loc=(0, .03, 0), tilt_x=0, mat=cm))
        parts.append(rbox(cm, 'head', H(0, .035, .17), Vector((.18, .13, .02)) * hk, .008 * hk))
        if c.get('capLogo'):
            parts.append(rbox(M('logo', 0xffffff, .6), 'head', H(0, .085, .122), Vector((.05, .01, .03)) * hk, .002 * hk))
    if c.get('glasses'):
        gm = M('glasses', c['glasses'], .3)
        cat = c.get('glassesStyle') == 'cat'
        for s in (-1, 1):
            parts.append(torus(gm, 'head', H(.043 * s, .02, .113), .03 * hk, .007 * hk, 20, 6, rot=(math.radians(90), -s * (.25 if cat else 0), 0), scale=(1.15 if cat else 1, 1, .85 if cat else 1)))
        parts.append(rbox(gm, 'head', H(0, .025, .116), Vector((.026, .007, .007)) * hk, .002 * hk))
    if c.get('sunglasses'):
        sg = M('sunglasses', 0x0d0d0d, .08, .6)
        for s in (-1, 1):
            parts.append(rbox(sg, 'head', H(.042 * s, .02, .117), Vector((.056, .012, .034)) * hk, .008 * hk))
        parts.append(rbox(sg, 'head', H(0, .028, .119), Vector((.03, .008, .008)) * hk, .002 * hk))
    if c.get('headShades'):
        pm = M('headshades', 0xff5fa8, .2)
        for s in (-1, 1):
            parts.append(rbox(pm, 'head', H(.04 * s, .13, .06), Vector((.05, .01, .03)) * hk, .004 * hk, rot=(math.radians(-50), 0, 0)))

    # --- assemble one mesh with materials and UVs ---
    allv, allf, fmat, vbone = [], [], [], []
    mat_keys = list(mats.keys())
    for p in parts:
        base = len(allv)
        allv += p.verts
        vbone += [p.bone] * len(p.verts)
        for i, f in enumerate(p.faces):
            allf.append([base + j for j in f])
            fmat.append(p.face_mats[i] if p.mat is None else p.mat)
    me = bpy.data.meshes.new(f'{cid}_mesh')
    me.from_pydata([tuple(v) for v in allv], [], allf)
    me.validate()
    obj = bpy.data.objects.new(cid, me)
    bpy.context.collection.objects.link(obj)
    obj['honk_style'] = STYLE   # exported as glTF extras; the game turns on flat shading for 'faceted'
    # every solid colour becomes a 4×4 texel block in one palette texture → 1 material (+1 per patterned shirt)
    solid = [kk for kk in cols if cols[kk] is not None]
    PN = 8  # 8×8 blocks of 4 px = 32×32 image, room for 64 colours
    def pal_paint(px, n):
        for bi, kk in enumerate(solid):
            r, g, b = srgb(cols[kk]); bx, by = (bi % PN) * 4, (bi // PN) * 4
            for y in range(by, by + 4):
                for x in range(bx, bx + 4):
                    i = (y * n + x) * 4; px[i:i + 4] = [r, g, b, 1.0]
    pal = material(f'{cid}_palette', image=make_image(f'{cid}_palette', PN * 4, pal_paint), rough=.75)
    slots = [pal] + [mats[kk] for kk in cols if cols[kk] is None]
    for m_ in slots: me.materials.append(m_)
    tex_keys = [kk for kk in cols if cols[kk] is None]
    uv = me.uv_layers.new(name='UVMap')
    for poly, mk in zip(me.polygons, fmat[:len(me.polygons)]):
        poly.use_smooth = True      # shared vertices = a much smaller file; faceting is done by the game's material
        if cols[mk] is None:
            poly.material_index = 1 + tex_keys.index(mk)
            cx_ = poly.center.x - offset_x
            on_arm = abs(cx_) > shX * k - .045 * k and poly.center.z < 1.5 * k
            ax = (math.copysign(shX * k, cx_) if on_arm else 0.0)
            for li in poly.loop_indices:   # cylindrical UVs for patterns: around the body, or around each arm
                v = me.vertices[me.loops[li].vertex_index].co
                reps = 1.2 if on_arm else 3.0
                uv.data[li].uv = (math.atan2(v.x - offset_x - ax, -v.y) / (2 * math.pi) * reps, v.z * 4.0)
        else:
            poly.material_index = 0
            bi = solid.index(mk); u = ((bi % PN) * 4 + 2) / (PN * 4); v_ = ((bi // PN) * 4 + 2) / (PN * 4)  # Blender image rows start at the bottom
            for li in poly.loop_indices: uv.data[li].uv = (u, v_)

    # --- armature ---
    arm_data = bpy.data.armatures.new(f'{cid}_rig')
    arm = bpy.data.objects.new(f'{cid}_rig', arm_data)
    bpy.context.collection.objects.link(arm)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode='EDIT')
    eb = arm_data.edit_bones
    def bone(name, head, tail, parent=None):
        b = eb.new(name); b.head, b.tail = head, tail
        if parent: b.parent = eb[parent]
        return b
    bone('root', J['root'], J['root'] + Vector((0, 0, .2 * k)))
    bone('head', J['head'], J['head'] + Vector((0, 0, .2 * k)), 'root')
    for s in ('0', '1'):
        bone('hip_' + s, J['hip_' + s], J['knee_' + s], 'root')
        bone('knee_' + s, J['knee_' + s], J['knee_' + s] - Vector((0, 0, .38 * k)), 'hip_' + s)
        bone('sh_' + s, J['sh_' + s], J['el_' + s], 'root')
        bone('el_' + s, J['el_' + s], J['hand_' + s], 'sh_' + s)
        bone('hand_' + s, J['hand_' + s], J['hand_' + s] - Vector((0, 0, .12 * k)), 'el_' + s)
    bpy.ops.object.mode_set(mode='OBJECT')

    # --- skin weights: rigid parts to their bone; the body blends between its two nearest segments ---
    groups = {n: obj.vertex_groups.new(name=n) for n in SEG}
    for i, (v, b) in enumerate(zip(allv, vbone)):
        if b is not None:
            groups[b].add([i], 1.0, 'REPLACE'); continue
        d = sorted(((seg_dist(v, *SEG[n]), n) for n in SEG))
        (d0, n0), (d1, n1) = d[0], d[1]
        blend = .045 * k
        if d1 - d0 < blend and not (n0.startswith(('hip', 'knee')) and n1.startswith(('sh', 'el', 'hand'))) \
                and not (n1.startswith(('hip', 'knee')) and n0.startswith(('sh', 'el', 'hand'))):
            w1 = .5 * (1 - (d1 - d0) / blend)
            groups[n0].add([i], 1 - w1, 'REPLACE'); groups[n1].add([i], w1, 'REPLACE')
        else:
            groups[n0].add([i], 1.0, 'REPLACE')
    obj.parent = arm
    mod = obj.modifiers.new('rig', 'ARMATURE'); mod.object = arm
    return arm, obj

# ------------------------------------------------------------------------------------------------ run
def clear_scene():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    for coll in (bpy.data.meshes, bpy.data.armatures, bpy.data.materials, bpy.data.images, bpy.data.curves):
        for d in list(coll):
            if d.users == 0: coll.remove(d)

def export_glb(arm, obj, path):
    bpy.ops.object.select_all(action='DESELECT')
    arm.select_set(True); obj.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', use_selection=True, export_skins=True,
                              export_animations=False, export_yup=True, export_apply=False, export_materials='EXPORT', export_extras=True)

def main():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    out, only = EXPORT_DIR, None
    global STYLE
    for i, a in enumerate(argv):
        if a == '--out': out = argv[i + 1]
        if a == '--only': only = set(argv[i + 1].split(','))
        if a == '--smooth': STYLE = 'smooth'
    if not out:
        out = bpy.path.abspath('//honk_characters') if bpy.data.filepath else os.path.join(os.path.expanduser('~'), 'honk_characters')
    os.makedirs(out, exist_ok=True)
    if bpy.context.object and bpy.context.object.mode != 'OBJECT':
        bpy.ops.object.mode_set(mode='OBJECT')
    ids = [i for i in CAST if not only or i in only]
    background = bpy.app.background
    if background:
        clear_scene()
    built = []
    for n, cid in enumerate(ids):
        if background: clear_scene()
        arm, obj = build_character(cid, CAST[cid], 0.0)
        path = os.path.join(out, cid + '.glb')
        export_glb(arm, obj, path)
        print(f'exported {cid:8s} {len(obj.data.vertices):6d} verts {len(obj.data.polygons):6d} faces → {path}')
        if not background:
            # leave it in the scene for a look, moved into a lineup
            arm.location.x = (n - (len(ids) - 1) / 2) * PREVIEW_SPACING
            built.append((arm, obj))
    print('done:', len(ids), 'characters in', out)

if __name__ == '__main__':
    main()

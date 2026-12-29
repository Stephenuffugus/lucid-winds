# Every land piece, landmark and meteor of Deorbit, modelled by script and packed in one file.
#   blender -b -P tools/pieces.py -- art/pieces.bin [id=file.glb,most triangles ...]
# The file in the game is made with pip=<the bought moss house>,1300 ; without it pip() below is used.
# Low poly, flat faces. The soft shadow is cast here with rays and kept in the corner colours,
# so the game needs no texture and one draw for all of it.
# File: 'DEO1', u32 length of the JSON head, the head {id:[first corner, corners]}, then per corner
# 3 x i16 (place, 1/8192) + 3 x u8 (sRGB colour) + u8 (1 = it glows). Y is up, the foot is on 0.
import bpy, bmesh, sys, math, json, struct, random
from mathutils import Vector, Matrix, Euler, noise
from mathutils.bvhtree import BVHTree
from mathutils.geometry import tessellate_polygon

def hexc(h): h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
def mix(a, b, k): return tuple(x + (y - x) * k for x, y in zip(a, b))

class Piece:
    def __init__(s, seed): s.t = []; s.r = random.Random(seed)          # triangles: (corners, colour, glow)
    def tri(s, a, b, c, col, glow=0): s.t.append(((Vector(a), Vector(b), Vector(c)), col if isinstance(col, tuple) else hexc(col), glow))
    def poly(s, pts, col, glow=0):
        for i in range(1, len(pts) - 1): s.tri(pts[0], pts[i], pts[i + 1], col, glow)
    def bm(s, bm, col, m=Matrix(), glow=0, foot=True):
        bmesh.ops.triangulate(bm, faces=bm.faces[:]); bm.normal_update()
        for f in bm.faces:
            p = [m @ v.co for v in f.verts]
            if foot and max(q.z for q in p) < .012: continue             # nobody sees the underside
            n = (p[1] - p[0]).cross(p[2] - p[0]).normalized(); c = sum(p, Vector()) / 3
            k = col(c, n) if callable(col) else col; g = glow
            if isinstance(k, list): k, g = k
            s.tri(*p, k, g)
        bm.free()
    def at(s, loc, scale=(1, 1, 1), rot=(0, 0, 0)):
        if not hasattr(scale, '__len__'): scale = (scale,) * 3
        return Matrix.Translation(Vector(loc)) @ Euler(rot).to_matrix().to_4x4() @ Matrix.Diagonal((*scale, 1))
    def ball(s, loc, r, col, sub=1, rough=0, rot=None, flat=0, glow=0):
        b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=sub, radius=1)
        for v in b.verts: v.co *= 1 + s.r.uniform(-rough, rough)
        m = s.at(loc, r, rot or (s.r.random() * 6, s.r.random() * 6, s.r.random() * 6) if not hasattr(r, '__len__') else (0, 0, rot[2] if rot else 0))
        if flat is not None:
            for v in b.verts:
                w = m @ v.co
                if w.z < flat: w.z = flat; v.co = m.inverted() @ w
        s.bm(b, col, m, glow)
    def lathe(s, prof, col, n=7, loc=(0, 0, 0), rot=(0, 0, 0), sc=1, turn=0, glow=0, bend=0):
        m = s.at(loc, sc, rot); ring = []
        for r, z in prof: ring.append([m @ Vector((r * math.cos(turn + i * 2 * math.pi / n) + bend * z * z, r * math.sin(turn + i * 2 * math.pi / n), z)) for i in range(n)] if r > 1e-4 else [m @ Vector((bend * z * z, 0, z))])
        for j in range(len(ring) - 1):
            a, b = ring[j], ring[j + 1]; c = col[j] if isinstance(col, list) else col; g = glow[j] if isinstance(glow, list) else glow
            for i in range(n):
                k = (i + 1) % n
                if len(a) == 1 and len(b) == 1: continue
                if len(a) == 1: s.tri(a[0], b[k], b[i], c, g)
                elif len(b) == 1: s.tri(a[i], a[k], b[0], c, g)
                else: s.tri(a[i], a[k], b[k], c, g); s.tri(a[i], b[k], b[i], c, g)
    def skirt(s, r, h, t, col, n=6, loc=(0, 0, 0), sc=1, turn=0, tip=0):   # one tier of a pine: points out and down, notches in and up
        m = s.at(loc, sc); P = [m @ Vector((math.cos(turn + i * math.pi / n) * r * (1 if i % 2 == 0 else .66), math.sin(turn + i * math.pi / n) * r * (1 if i % 2 == 0 else .66), h + (0 if i % 2 == 0 else .05))) for i in range(2 * n)]; a, u = m @ Vector((0, 0, h + t)), m @ Vector((0, 0, h + .04))
        for i in range(2 * n): j = (i + 1) % (2 * n); s.tri(P[i], P[j], a, col[1] if i % 2 else col[2]); 
        for i in range(0, 2 * n, 2): s.tri(P[(i + 1) % (2 * n)], P[i], P[i - 1], col[0])
    def slab(s, prof, spans, col, m=Matrix()):                            # an outline in x,z drawn along y; spans: (y, scale)
        R = [[m @ Vector((x * k, y, z * k)) for x, z in prof] for y, k in spans]; n = len(prof)
        for a, b in zip(R, R[1:]):
            for i in range(n):
                j = (i + 1) % n; q = [a[i], a[j], b[j], b[i]]
                if max(p.z for p in q) < .012: continue
                c = col(i) if callable(col) else col; s.tri(q[0], q[1], q[2], c); s.tri(q[0], q[2], q[3], c)
        for ring, flip in ((R[0], True), (R[-1], False)):
            for t in tessellate_polygon([[Vector((p[0], p[1], 0)) for p in prof]]):
                p = [ring[i] for i in t]; c = col(-1) if callable(col) else col; s.tri(*(p[::-1] if flip else p), c)
    def rock(s, loc, r, col, n=11, sq=(1, 1, .8), glow=0):
        b = bmesh.new(); k = s.r.random() * 9
        for i in range(n):
            z = 1 - 2 * (i + .5) / n; a = i * 2.39996 + k; q = math.sqrt(1 - z * z); u = r * s.r.uniform(.82, 1.12)
            b.verts.new((math.cos(a) * q * u * sq[0], math.sin(a) * q * u * sq[1], max(-loc[2], z * u * sq[2])))
        o = bmesh.ops.convex_hull(b, input=b.verts[:]); dead = [e for e in o['geom_interior'] + o['geom_unused'] if isinstance(e, bmesh.types.BMVert)]
        bmesh.ops.delete(b, geom=dead, context='VERTS'); bmesh.ops.recalc_face_normals(b, faces=b.faces[:]); s.bm(b, col, s.at(loc), glow)
    def orient(s):                                                       # solid parts only: every face looks outward by its own part
        pass

# ---------- the lands ----------
def wave(p, loc=(0, 0, 0), sc=1, turn=0):                                 # a claw of water: thin back, big hollow, white all along the crest
    prof = [(-.31, 0), (-.29, .17), (-.19, .37), (-.03, .52), (.15, .54), (.28, .43), (.31, .25), (.2, .33), (.09, .37), (-.02, .31), (-.07, .19), (-.01, .07), (.13, 0)]
    c = ['#1a5fd6', '#2f8dff', '#3f9dff', '#8fdcff', '#ffffff', '#ffffff', '#ffffff', '#bdeeff', '#7fd4ff', '#45aaff', '#2f8dff', '#8ad8ff', '#1d63d8']
    p.slab(prof, [(-.2, .7), (-.07, 1), (.07, 1), (.2, .7)], lambda i: c[i] if i >= 0 else '#3d9bff', p.at(loc, sc, (0, 0, turn)))
def foam(p, spots):
    for x, y, r in spots: p.ball((x, y, r * .35), r, '#ffffff', 0 if r < .07 else 1)
def ocean1(p): wave(p, (-.02, 0, 0), 1.06); foam(p, [(.24, -.16, .08), (.27, .05, .065), (.16, .2, .06)])
def ocean2(p): wave(p, (-.06, .1, 0), .86, .2); wave(p, (.09, -.17, 0), .58, -.25); foam(p, [(.27, .14, .06)])
def ocean3(p):
    prof = [(-.1, 0), (-.05, .2), (-.13, .3), (-.31, .35), (-.33, .5), (-.17, .56), (0, .45), (.17, .56), (.33, .5), (.31, .35), (.13, .3), (.05, .2), (.1, 0)]
    p.slab(prof, [(-.07, .9), (.0, 1), (.07, .9)], lambda i: '#9adfff' if i in (4, 5, 6, 7) else '#2b6fe0', p.at((0, 0, 0), 1.0)); foam(p, [(.15, .1, .09), (-.14, .13, .08), (.04, -.16, .1), (-.17, -.08, .065)])

def pine(p, x, y, s, tiers=3, turn=0):
    p.lathe([(.07, 0), (.055, .16)], '#8a5530', 5, (x, y, 0), sc=s)
    z = [(.1, .3, .27), (.25, .235, .22), (.38, .16, .2)][3 - tiers:]; z = [(a - z[0][0] + .1, b, c) for a, b, c in z]; g = [('#0f6b3a', '#1f9a4c', '#27ad55'), ('#17803f', '#38bf5c', '#46cf66'), ('#1f9a4c', '#86e86c', '#a4f584')][3 - tiers:]
    for i, (h, r, t) in enumerate(z): p.skirt(r, h, t, g[i], 6 if i < len(z) - 1 else 5, (x, y, 0), s, turn + i * .5)
def jungle1(p): pine(p, 0, 0, 1.08)
def jungle2(p): pine(p, -.09, .06, .86, 3, .3); pine(p, .18, -.13, .6, 2)
def jungle3(p): pine(p, -.13, -.1, .74, 2, .2); pine(p, .15, -.02, .62, 2); pine(p, -.02, .18, .56, 2, .4)

def cactus(p, x, y, s, arms, flower=None):
    g = '#35b05f'; d = '#23894a'; rib = 6
    p.lathe([(.075, 0), (.09, .12), (.09, .42), (.055, .5), (0, .515)], [d, g, '#4cc673', '#4cc673'], rib, (x, y, 0), sc=s)
    for a, h, up in arms:
        m = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Scale(s, 4); w = .042
        ring = [(Vector((.06, 0, h)), Vector((0, .3, 1)).normalized()), (Vector((.17, 0, h + .01)), None), (Vector((.215, 0, h + .07)), None), (Vector((.215, 0, h + up)), None)]
        def loop(c, u, v): return [m @ (c + u * math.cos(i * 1.2566) * w * 1.15 + v * math.sin(i * 1.2566) * w * 1.15) for i in range(5)]
        X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1)); D = (Z - X).normalized()
        L = [loop(ring[0][0], Y, Z), loop(ring[1][0], Y, D), loop(ring[2][0], Y, -X), loop(ring[3][0], Y, -X)]
        for q, w2 in zip(L, L[1:]):
            for i in range(5): j = (i + 1) % 5; p.tri(q[i], q[j], w2[j], g); p.tri(q[i], w2[j], w2[i], g)
        t = m @ (ring[3][0] + Vector((0, 0, .04)))
        for i in range(5): p.tri(L[3][i], L[3][(i + 1) % 5], t, '#4cc673')
    if flower: p.lathe([(.03, .49), (.075, .55), (0, .53)], [flower, '#fff0a8'], 5, (x, y, 0), sc=s)
def desert1(p): cactus(p, 0, 0, 1.1, [(.3, .2, .2), (2.7, .13, .17)], '#ff5f8f')
def desert2(p): cactus(p, -.02, .05, 1.0, [(-.35, .22, .16), (2.2, .1, .22)]); p.rock((.17, -.19, .05), .1, '#e39a44', 9); p.rock((-.02, -.25, .03), .06, '#ffbe6a', 8)
def desert3(p): cactus(p, .09, .07, .88, [(2.3, .14, .22), (-.9, .22, .16)], '#ff5f8f'); cactus(p, -.17, -.12, .55, [(-1.2, .16, .2), (1.9, .2, .16)])

def shard(p, x, y, r, h, lean, turn, c):
    p.lathe([(r * .82, 0), (r, h * .3), (r * .92, h * .72), (0, h)], [c[0], c[1], c[2]], 5, (x, y, 0), (lean * math.sin(turn), lean * math.cos(turn), 0), turn=turn)
CR = [('#6f3fe0', '#a273ff', '#e3d0ff'), ('#8a4cf0', '#c39bff', '#f7edff'), ('#5a2fc4', '#8c5cf5', '#cfb2ff')]
def crystal1(p): shard(p, 0, 0, .125, .6, .05, .4, CR[1]); shard(p, .12, .05, .085, .4, .45, 0, CR[0]); shard(p, -.11, .07, .08, .36, .5, 2.6, CR[2]); shard(p, -.02, -.13, .075, .3, .5, 1.7, CR[0]); shard(p, .09, -.1, .05, .2, .5, .9, CR[1])
def crystal2(p): shard(p, -.06, .03, .105, .52, .16, 3, CR[0]); shard(p, .09, -.02, .11, .43, .3, .2, CR[1]); shard(p, -.05, -.15, .07, .26, .45, 1.8, CR[2]); shard(p, .02, .16, .06, .24, .4, 4.6, CR[1])
def crystal3(p):
    for i in range(5): a = i * 1.257 + .3; shard(p, .13 * math.cos(a), .13 * math.sin(a), .075, [.46, .3, .4, .26, .35][i], .32, -a, CR[i % 3])
    shard(p, 0, 0, .08, .5, 0, .3, CR[1])

def igloo(p, x, y, s, turn=0):
    c1, c2 = '#f4fdff', '#c4ecfb'
    n = 8
    for j, (a, b) in enumerate([((.265, 0), (.245, .13)), ((.245, .13), (.175, .235)), ((.175, .235), (0, .295))]): p.lathe([a, b], [c1 if j != 1 else c2], n, (x, y, 0), sc=s, turn=turn + .39)
    m = p.at((x, y, 0), s, (0, 0, turn)); d = [(-.115, 0), (-.115, .1), (-.065, .165), (.065, .165), (.115, .1), (.115, 0)]; e = [(-.065, 0), (-.065, .08), (-.035, .115), (.035, .115), (.065, .08), (.065, 0)]
    O = [m @ Vector((.31, u, v)) for u, v in d]; B = [m @ Vector((.15, u, v)) for u, v in d]; I = [m @ Vector((.31, u, v)) for u, v in e]; K = [m @ Vector((.25, u, v)) for u, v in e]
    for i in range(5):
        p.tri(B[i], O[i], O[i + 1], c2); p.tri(B[i], O[i + 1], B[i + 1], c2); p.tri(O[i], I[i], I[i + 1], c1); p.tri(O[i], I[i + 1], O[i + 1], c1); p.tri(I[i], K[i], K[i + 1], '#5aa6d8'); p.tri(I[i], K[i + 1], I[i + 1], '#5aa6d8')
    p.poly([K[i] for i in range(6)], '#1f4f86')
def berg(p, x, y, s, turn, H, ridge):
    # a wedge of ice: a long six sided foot and a broken ridge, so from straight above it is a splinter and never a circle
    foot = [(-.30, -.03), (-.13, -.15), (.14, -.12), (.31, .02), (.11, .14), (-.16, .13)]; m = p.at((x, y, 0), s, (0, 0, turn))
    B = [m @ Vector((u, v, 0)) for u, v in foot]; W = [m @ Vector((u * .86, v * .8, h)) for (u, v), h in zip(foot, (.13, .2, .15, .1, .2, .16))]; R = [m @ Vector((u, v, h * H)) for u, v, h in ridge]; n = len(R)
    for i in range(6): j = (i + 1) % 6; c = ('#3f9fdc', '#5bb6ea')[i % 2]; p.tri(B[i], B[j], W[j], c); p.tri(B[i], W[j], W[i], c)
    for q, c in (((W[0], W[1], R[0]), '#bfeeff'), ((W[1], R[1], R[0]), '#8fd9f7'), ((W[1], W[2], R[1]), '#a9e6fc'), ((W[2], R[2], R[1]), '#7fd0f4'), ((W[2], W[3], R[2]), '#bfeeff'), ((W[3], W[4], R[2]), '#ffffff'), ((W[4], R[1], R[2]), '#e6f9ff'), ((W[4], W[5], R[1]), '#ffffff'), ((W[5], R[0], R[1]), '#d6f4ff'), ((W[5], W[0], R[0]), '#ffffff')): p.tri(*q, c)
def ice1(p): berg(p, 0, 0, 1, .5, 1, [(-.12, -.01, .34), (.03, .01, .60), (.17, .02, .27)])
def ice2(p):
    p.ball((0, 0, .15), .185, '#ffffff', 1, 0, (0, 0, .3)); p.ball((0, 0, .36), .135, '#f1fbff', 1, 0, (0, 0, .9)); p.ball((0, 0, .52), .098, '#ffffff', 1, 0, (0, 0, .2))
    p.lathe([(.024, 0), (0, .12)], '#ff8a2a', 4, (.08, 0, .52), (0, math.pi / 2, 0)); p.lathe([(.105, .425), (.125, .455), (.09, .475)], '#ff5a6a', 6)
    for y in (-.036, .036): p.ball((.082, y, .555), .016, '#1c2a4a', 1, flat=None) if False else p.lathe([(.017, 0), (0, .02)], '#1c2a4a', 4, (.078, y, .553), (0, math.pi / 2, 0))
def ice3(p): berg(p, -.03, .06, .92, -.7, .8, [(-.15, 0, .52), (0, .01, .33), (.16, .02, .44)]); berg(p, .1, -.17, .5, .4, .7, [(-.1, 0, .34), (.02, 0, .5), (.15, 0, .3)]); q = (-.13, .15); p.lathe([(.012, .30), (.012, .62)], '#7a4a2c', 4, (*q, 0)); p.tri((*q, .62), (*q, .49), (q[0] + .17, q[1], .555), '#ff5a6a'); p.tri((*q, .62), (q[0] + .17, q[1], .555), (*q, .49), '#ff5a6a')

def handle(p, x, y, s, a, z0, z1, r0, out, col):
    m = Matrix.Translation((x, y, 0)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Scale(s, 4); P = [(r0, z0), (r0 + out, z0 + (z1 - z0) * .45), (r0 + out * .9, z1), (r0 - .06, z1 + .01)]; w = .03
    L = [[m @ Vector((x_ + dx * w, dy * w, z_ + dz * w)) for dx, dy, dz in ((1, -1, .4), (1, 1, .4), (-1, 1, -.4), (-1, -1, -.4))] for x_, z_ in P]
    for q, t in zip(L, L[1:]):
        for i in range(4): j = (i + 1) % 4; p.tri(q[i], q[j], t[j], col); p.tri(q[i], t[j], t[i], col)
def jar(p, x, y, s, hand=True):
    p.lathe([(.1, 0), (.215, .17), (.2, .29), (.085, .39), (.08, .45), (.14, .5), (.095, .5), (.06, .43)], ['#a8341f', '#ffd9a8', '#d8452c', '#d8452c', '#ff8a5c', '#ffb088', '#4a1410'], 7, (x, y, 0), sc=s)
    if hand:
        for a in (.45, 2.75): handle(p, x, y, s, a, .27, .42, .17, .1, '#ff8a5c')
def clay1(p): jar(p, 0, 0, 1.08)
def clay2(p):
    p.lathe([(.13, 0), (.22, .1), (.2, .19), (.215, .22), (.16, .22), (.13, .16)], ['#a8341f', '#d8452c', '#ff8a5c', '#ffb088', '#4a1410'], 7, (-.05, .04, 0)); p.lathe([(.07, .2), (.14, .29), (.075, .39), (.115, .44), (.075, .44), (.05, .38)], ['#d8452c', '#ffd9a8', '#ff8a5c', '#ffb088', '#4a1410'], 7, (-.05, .04, 0), turn=.4); p.lathe([(.05, 0), (.1, .1), (.075, .1), (.05, .05)], ['#ff8a5c', '#ffb088', '#4a1410'], 6, (.2, -.17, 0))
def clay3(p): jar(p, -.08, .06, .92, False); handle(p, -.08, .06, .92, -.7, .27, .42, .17, .1, '#ff8a5c'); p.lathe([(.06, 0), (.12, .11), (.055, .2), (.08, .235), (.05, .235), (.035, .19)], ['#a8341f', '#ff8a5c', '#d8452c', '#ffb088', '#4a1410'], 6, (.18, -.16, 0))

def blossom(p, x, y, s, puffs, lean=.1):
    p.lathe([(.075, 0), (.045, .14), (.04, .3)], '#7a4538', 5, (x, y, 0), (0, lean, 0), sc=s)
    for a, b, c, r, k in puffs: p.ball((x + a * s, y + b * s, c * s), r * s, k, 1, .05, flat=None)
P1, P2, P3 = '#ff9ccb', '#ffd6e9', '#f46fae'
def blossom1(p): blossom(p, 0, 0, 1.08, [(.0, .02, .42, .17, P1), (.15, -.05, .33, .115, P2), (-.14, -.05, .34, .125, P3), (.0, .15, .32, .1, P2)])
def blossom2(p): blossom(p, -.08, .04, .92, [(.0, 0, .47, .15, P2), (-.12, -.04, .37, .12, P1), (.1, .06, .37, .125, P3)]); blossom(p, .16, -.13, .55, [(.02, 0, .4, .18, P1)])
def blossom3(p): blossom(p, .02, .03, 1, [(-.09, 0, .42, .155, P1), (.11, .03, .37, .135, P2)], -.12); p.ball((.17, -.17, .02), (.085, .07, .035), P2); p.ball((-.18, -.13, .02), (.07, .08, .03), P1)

RK, RD, HOTC, LAVA = '#51465e', '#2c2534', '#ffb83c', '#ff6a14'
def broken(p, teeth, r0=.3, sc=1, turn=0, loc=(0, 0, 0)):                 # a crown of broken rock with fire in it
    n = len(teeth); o, t, i_ = [], [], []; m = p.at(loc, sc, (0, 0, turn))
    for i in range(n): a = i * 2 * math.pi / n; h = teeth[i]; w = .26 if h > .25 else .235; o.append(m @ Vector((math.cos(a) * r0, math.sin(a) * r0, 0))); t.append(m @ Vector((math.cos(a + .06) * w * r0 / .3, math.sin(a + .06) * w * r0 / .3, h))); i_.append(m @ Vector((math.cos(a) * .15, math.sin(a) * .15, .1)))
    for i in range(n): j = (i + 1) % n; c = '#6b5a7c' if i % 2 else '#55466a'; p.tri(o[i], o[j], t[j], c); p.tri(o[i], t[j], t[i], c); p.tri(t[i], t[j], i_[j], '#b0482a'); p.tri(t[i], i_[j], i_[i], '#d9601f')
    for i in range(n): p.tri(i_[i], i_[(i + 1) % n], m @ Vector((0, 0, .17)), HOTC if i % 2 else LAVA, 1)
def meteor1(p): broken(p, [.46, .13, .34, .12, .5, .14, .4, .1, .36, .13])
def meteor2(p): broken(p, [.12, .42, .13, .3, .1, .48, .14, .36], .27, .92, .4, (-.05, .04, 0)); p.rock((.23, -.17, .05), .09, '#6b5a7c', 9); p.rock((.05, -.28, .03), .055, LAVA, 8, glow=1)
def meteor(p):                                                            # the one that flies: a lump with three glowing craters, middle on 0
    b = bmesh.new(); bmesh.ops.create_icosphere(b, subdivisions=2, radius=1); pits = [(Vector(d).normalized(), r) for d, r in (((1, .3, .5), .52), ((-.6, .8, .3), .46), ((-.2, -.9, .5), .5), ((.1, .2, -1), .5))]
    for v in b.verts:
        d = v.co.normalized(); h = 1 + .16 * noise.noise(d * 1.7 + Vector((3, 1, 2)))
        for c, r in pits:
            a = d.angle(c)
            if a < r * .62: h *= .74
            elif a < r * 1.15: h *= 1.06
        v.co = Vector((d.x * 1.12, d.y, d.z * .95)) * h
    def col(c, n):
        d = c.normalized()
        w = min(abs(d.dot(Vector((.55, -.3, .78)).normalized()) + .12 * math.sin(d.x * 5)), abs(d.dot(Vector((-.75, .5, .42)).normalized()) + .1 * math.sin(d.y * 6 + 1)))
        if w < .1: return [hexc('#ff8420'), .42]
        if w < .2: return [hexc('#d93a0a'), .4]
        return hexc('#6d5570') if n.z > .1 else hexc('#54425c')
    s = p.at((0, 0, 0)); p.bm(b, col, s, foot=False)

# ---------- a landmark for each rival, about 1 wide and 1 tall ----------
def pip(p):
    moss = lambda c, n: hexc('#8fe05a') if n.z > .72 else hexc('#5cc048') if n.z > .3 else hexc('#8d8a80')
    p.ball((0, 0, 0), (.5, .47, .3), moss, 3, .035)
    for y in (-.17, .17): p.lathe([(.085, .16), (.075, .42), (.08, .62)], ['#b9b3a4', '#cfc9b8'], 5, (0, y, 0), turn=y * 4)
    b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.bevel(b, geom=b.edges[:], offset=.12, segments=1, affect='EDGES'); p.bm(b, lambda c, n: hexc('#8fe05a') if n.z > .6 else hexc('#c4bdac'), p.at((0, 0, .68), (.22, .58, .15), (.05, 0, .04)))
    p.ball((0, .13, .77), (.1, .12, .06), '#a5ec6a', 1)
    p.rock((.33, -.24, .22), .12, '#a39d90', 11, (.7, .8, 1.5)); p.rock((-.3, -.2, .22), .1, '#b9b3a4', 11, (.7, .8, 1.3))
    p.lathe([(.05, .15), (.035, .5)], '#7a4a2c', 5, (-.22, .27, 0))
    for x, y, z, r, k in ((-.22, .27, .58, .17, '#3fb552'), (-.1, .32, .5, .12, '#7be06a'), (-.33, .22, .48, .12, '#2fa04a')): p.ball((x, y, z), r, k, 1, .05, flat=None)
    for x, y, s in ((.3, .16, 1), (.38, .04, .7), (.2, .33, .75)): z = .3 * math.sqrt(max(0, 1 - (x / .5) ** 2 - (y / .47) ** 2)) - .02; p.lathe([(.03, 0), (.025, .1)], '#fff3dc', 5, (x, y, z), sc=s); p.lathe([(0, .09), (.085, .08), (.06, .14), (0, .165)], ['#ffe2c0', '#ff6a5a', '#ff8a70'], 7, (x, y, z), sc=s)
def cinder(p):
    n = 11; R = [(.5, 0), (.4, .16), (.29, .38), (.2, .6), (.17, .66), (.12, .6), (.09, .5)]; J = [[1 + p.r.uniform(-.09, .09) for _ in range(n)] for _ in R]
    g = [[Vector((math.cos(i * 2 * math.pi / n + j * .12) * r * J[j][i], math.sin(i * 2 * math.pi / n + j * .12) * r * J[j][i], z * (1 + (J[j][i] - 1) * .8))) for i in range(n)] for j, (r, z) in enumerate(R)]
    run = {0: 5, 1: 5, 4: 4, 7: 5, 8: 3}
    for j in range(6):
        for i in range(n):
            k = (i + 1) % n; q = (g[j][i], g[j][k], g[j + 1][k], g[j + 1][i]); hot = j >= 5 or (i in run and 5 - j < run[i] + 0 and j < 5)
            c = (HOTC if (i + j) % 2 or j >= 5 else LAVA) if hot else ['#5a2a2c', '#74332e', '#8f3c30', '#a5452f', '#c2563a'][min(j, 4)]; p.tri(q[0], q[1], q[2], c, int(hot)); p.tri(q[0], q[2], q[3], c, int(hot))
    for i in range(n): p.tri(g[6][i], g[6][(i + 1) % n], (0, 0, .53), '#fff0a0', 1)
    for x, y, z, r, k in ((.03, 0, .74, .1, '#ffcf8a'), (.1, .04, .87, .12, '#e8b8a8'), (.03, .06, 1.0, .09, '#d8c4cc')): p.ball((x, y, z), r, k, 1, .06, flat=None)
    for a, r, s in ((.4, .47, .1), (1.9, .45, .13), (3.4, .48, .09), (4.7, .45, .12)): p.rock((math.cos(a) * r, math.sin(a) * r, .04), s, '#4a2430', 11)
def boreal(p):
    IC = [('#5ab4e6', '#a6e2fa', '#ffffff'), ('#4a9fdc', '#8ad4f5', '#f1fcff'), ('#6cc4ee', '#c2effd', '#ffffff')]
    p.ball((0, 0, 0), (.5, .48, .14), lambda c, n: hexc('#ffffff') if n.z > .45 else hexc('#bfe9fb'), 2, .05)
    for i, (x, y, r, h, l, t) in enumerate([(0, 0, .15, 1.0, .03, .3), (.17, .1, .115, .72, .16, -.5), (-.17, .08, .12, .8, .14, 3.4), (.06, -.19, .11, .6, .2, 1.5), (-.12, -.17, .085, .44, .3, 2.4), (.26, -.1, .08, .42, .34, .4), (-.05, .24, .09, .5, .26, 4.6), (-.3, -.04, .07, .32, .4, 3)]):
        p.lathe([(r * .85, 0), (r, h * .3), (r * .86, h * .74), (0, h)], list(IC[i % 3]), 6, (x, y, 0), (l * math.sin(t), l * math.cos(t), 0), turn=t)
    for a, r, s in ((.9, .4, .085), (2.2, .42, .07), (5.3, .41, .08), (3.9, .43, .06)): p.ball((math.cos(a) * r, math.sin(a) * r, .1), s, '#ffffff')
def umbra(p):
    D = ['#1c1430', '#2e2150', '#4a3580']
    p.ball((0, 0, 0), (.48, .46, .16), lambda c, n: hexc(D[1]) if n.z > .5 else hexc(D[0]), 2, .08)
    # a standing crescent, open to the side, with one violet light held between its horns
    N = 14; A = []; cx, cz = 0, .58
    for i in range(N + 1): a = math.radians(48 + i * (264 / N)); w = .015 + .17 * math.sin(math.pi * i / N) ** .8; A.append((a, .4, .4 - w, .02 + .085 * math.sin(math.pi * i / N)))
    def at(a, r, y): return Vector((cx + math.cos(a) * r, y, cz + math.sin(a) * r))
    for q, t in zip(A, A[1:]):
        a = [at(q[0], q[1], 0), at(q[0], (q[1] + q[2]) / 2, -q[3]), at(q[0], q[2], 0), at(q[0], (q[1] + q[2]) / 2, q[3])]; b = [at(t[0], t[1], 0), at(t[0], (t[1] + t[2]) / 2, -t[3]), at(t[0], t[2], 0), at(t[0], (t[1] + t[2]) / 2, t[3])]
        for i, c in zip(range(4), ('#5a42a0', '#7a5ed0', '#7a5ed0', '#5a42a0')): j = (i + 1) % 4; p.tri(a[i], b[j], a[j], c); p.tri(a[i], b[i], b[j], c)
    p.ball((.1, 0, .58), .115, lambda c, n: [hexc('#e9b8ff') if n.z > .2 else hexc('#b45cff'), 1], 2, 0, flat=None)
    for a, r, h, s in ((.3, .33, .34, .08), (1.3, .34, .26, .07), (2.4, .36, .36, .085), (3.7, .37, .24, .07), (4.6, .32, .32, .08), (5.6, .36, .2, .06)): p.lathe([(s, 0), (s * .8, h * .5), (0, h)], [D[1], D[2]], 4, (math.cos(a) * r, math.sin(a) * r, .04), (-.25 * math.sin(a), .25 * math.cos(a), 0), turn=a)

LANDS = ['ocean', 'jungle', 'desert', 'crystal', 'ice', 'clay', 'blossom']; ORDER = [l + str(i) for l in LANDS for i in (1, 2, 3)] + ['meteor1', 'meteor2', 'meteor', 'pip', 'cinder', 'boreal', 'umbra']

# ---------- a bought or made model brought to the same kind of piece ----------
def load_glb(f, wide, tall, grade=None, tris=None):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=f); obs = [o for o in set(bpy.data.objects) - before if o.type == 'MESH']; p = Piece(1)
    for o in obs:
        if tris:
            n = sum(len(q.vertices) - 2 for q in o.data.polygons)
            if n > tris: d = o.modifiers.new('d', 'DECIMATE'); d.ratio = tris / n
        ob = o.evaluated_get(bpy.context.evaluated_depsgraph_get()); me = ob.to_mesh(); me.calc_loop_triangles(); uv = me.uv_layers.active; img = None
        for ms in o.material_slots:
            for nd in (ms.material.node_tree.nodes if ms.material and ms.material.use_nodes else []):
                if nd.type == 'TEX_IMAGE' and nd.image and any(l.to_socket.name == 'Base Color' for l in nd.outputs[0].links): img = nd.image
        px = list(img.pixels) if img else None; W, H = img.size if img else (0, 0)
        def tex(u, v): i = (min(H - 1, int(v % 1 * H)) * W + min(W - 1, int(u % 1 * W))) * 4; return px[i:i + 3]
        for t in me.loop_triangles:
            c = (.7, .7, .7)
            if px:
                a, b, d = [uv.data[l].uv for l in t.loops]; s = [tex(*(a * i + b * j + d * k)) for i, j, k in ((.8, .1, .1), (.1, .8, .1), (.1, .1, .8), (.34, .33, .33), (.5, .4, .1), (.1, .5, .4), (.4, .1, .5))]; c = tuple(sorted(x[k] for x in s)[3] for k in range(3))
            p.t.append((tuple(o.matrix_world @ me.vertices[i].co for i in t.vertices), c, 0))
    P = [v for t in p.t for v in t[0]]; lo = [min(v[i] for v in P) for i in range(3)]; hi = [max(v[i] for v in P) for i in range(3)]; k = min(wide / max(hi[0] - lo[0], hi[1] - lo[1]), tall / (hi[2] - lo[2])); m = Vector(((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]))
    p.t = [(tuple((v - m) * k for v in t[0]), grade(t[1]) if grade else t[1], t[2]) for t in p.t]
    for o in set(bpy.data.objects) - before: bpy.data.objects.remove(o, do_unlink=True)
    return p

def moss(p):                                                              # Pip's bought house in our own greens: grey treetops become leaves, the yellow lawn becomes moss
    o = []
    for t, c, g in p.t:
        z = sum(v.z for v in t) / 3; hi, lo = max(c), min(c); l = (c[0] + c[1] + c[2]) / 3; n = (t[1] - t[0]).cross(t[2] - t[0]).normalized(); grey = hi - lo < .16
        if z > .46 and grey: c = [x * (.75 + l) for x in hexc('#3fbf5a' if n.z < .5 else '#7fe071')]
        elif c[1] >= c[0] * .82 and hi - lo > .25: k = .62 + l * .9; c = [x * k for x in hexc('#8fe05a' if z > .1 else '#58bd4a')]
        elif grey: c = [x * (.75 + l * .9) for x in hexc('#c9c0b4')]
        elif c[0] > c[2]: c = [x * 1.25 for x in c]
        o.append((t, tuple(min(1, x) for x in c), g))
    p.t = o

def toadstools(p):                                                        # red caps on the roof: from above the house is more than a green dome
    V_, F_ = [], []
    for t, c, g in p.t: F_.append(tuple(range(len(V_), len(V_) + 3))); V_ += t
    b = BVHTree.FromPolygons(V_, F_)
    for x, y, s in ((.02, -.02, 1.5), (.2, .1, 1.05), (-.13, -.15, .95), (.1, -.2, .8)):
        h = b.ray_cast(Vector((x, y, 3)), Vector((0, 0, -1)))[0]
        if h is None: continue
        z = h.z - .02; p.lathe([(.035, 0), (.03, .1)], '#fff3dc', 5, (x, y, z), sc=s); p.lathe([(0, .08), (.1, .075), (.075, .14), (0, .17)], ['#ffe2c0', '#ff5a4a', '#ff7a62'], 7, (x, y, z), sc=s)

# ---------- the soft shadow, then the packing ----------
RAYS = [Vector((math.cos(i * 2.39996) * math.sqrt(1 - z * z), math.sin(i * 2.39996) * math.sqrt(1 - z * z), z)) for i, z in ((i, 1 - (i + .5) / 72) for i in range(72))]
SHADE = (.50, .40, .60)                                                   # shadows go to plum, never to black
def finish(p, ground=True, reach=.45, k=.7):
    V_, F_ = [], []
    for t, c, g in p.t: F_.append(tuple(range(len(V_), len(V_) + 3))); V_ += t
    b = BVHTree.FromPolygons(V_, F_); out = []; top = max(v.z for v in V_)
    for t, c, g in p.t:
        n = (t[1] - t[0]).cross(t[2] - t[0]);
        if n.length < 1e-9: continue
        n.normalize(); q = Vector((0, 0, 1)).rotation_difference(n); mid = (t[0] + t[1] + t[2]) / 3; row = []; j = 1 + p.r.uniform(-.035, .035)
        for v in t:
            o = v.lerp(mid, .12) + n * .004; hit = 0
            for r in RAYS:
                d = q @ r; h = b.ray_cast(o, d, reach); l = h[3]
                if ground and d.z < -.01 and o.z / -d.z < reach: l = min(l if l is not None else 9, o.z / -d.z); 
                if l is not None: hit += 1 - (l / reach) * .6
            a = 1 - min(1, hit / len(RAYS) * 1.25) * k
            lift = (.9 + .14 * min(1, max(0, v.z / top))) if ground else 1
            col = tuple(min(1, max(0, x * lift * j * (s + (1 - s) * a))) for x, s in zip(c, SHADE)) if not g else c
            row.append((v, col, g))
        out.append(row)
    return out

if __name__ == '__main__':
    A = sys.argv[sys.argv.index('--') + 1:]; dst = A[0]; glb = dict(a.split('=', 1) for a in A[1:] if '=' in a and not a.startswith('--')); head = {}; body = bytearray(); n = 0
    for k, name in enumerate(ORDER):
        big = name in ('pip', 'cinder', 'boreal', 'umbra')
        if name in glb: f, *o = glb[name].split(','); p = load_glb(f, *([1.0, 1.0] if big else [2.2, 2.2] if name == 'meteor' else [.6, .6]), tris=int(o[0]) if o else None)
        else: p = Piece(k + 3); globals()[name](p)
        if name == 'pip' and name in glb: moss(p); toadstools(p)
        fly = name == 'meteor'
        if fly and name in glb: h = max(v.z for t in p.t for v in t[0]) / 2; p.t = [(tuple(v - Vector((0, 0, h)) for v in t[0]), t[1], int(t[1][0] > .75 and t[1][2] < .35)) for t in p.t]
        T = finish(p, not fly, .7 if big else .45); P = [v for t in T for v, _, _ in t]
        print('PIECE %-9s %4d triangles, %.2f wide %.2f deep %.2f tall, reach %.2f' % (name, len(T), *(max(v[i] for v in P) - min(v[i] for v in P) for i in range(3)), max(math.hypot(v.x, v.y) for v in P)))
        head[name] = [n, len(T) * 3]; n += len(T) * 3
        for t in T:
            for v, c, g in t: body += struct.pack('<hhh4B', *(max(-32767, min(32767, round(x * 8192))) for x in (v.x, v.z, -v.y)), *(round(x * 255) for x in c), 1 if g else 0)
    j = json.dumps(head, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
    open(dst, 'wb').write(b'DEO1' + struct.pack('<I', len(j)) + j + bytes(body)); print('PACKED', dst, len(body) + len(j) + 8, 'bytes', n // 3, 'triangles')

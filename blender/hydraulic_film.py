# Cinematic 3D explainer "ஊசி இல்லாத syringe + அட்டை = தண்ணீரால் இயங்கும் ரோபோ கை". 10 shots, all procedural (no downloaded models). Blender Cycles.
# Run one shot:  python3 hydraulic_film.py --shot 3 [--frames 1-216] [--res 1280x720] [--samples 48] [--out frames]
# Every motion is a pure function of the frame number (handler), so frames can be rendered in any order / on several GPUs. Needs `pip install bpy`.
import bpy, bmesh, math, sys, os, time, argparse, random
from mathutils import Vector, Matrix
SHOTS = {1: 600, 2: 600, 3: 600, 4: 600, 5: 600, 6: 648, 7: 648, 8: 504, 9: 696, 10: 216}
ap = argparse.ArgumentParser(); ap.add_argument('--shot', type=int, default=1); ap.add_argument('--frames', default=''); ap.add_argument('--res', default='640x360'); ap.add_argument('--samples', type=int, default=32)
ap.add_argument('--out', default='frames'); ap.add_argument('--step', type=int, default=1)
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
SH = a.shot; NF = SHOTS[SH]; f0, f1 = [int(x) for x in a.frames.split('-')] if a.frames else (1, NF); W, H_ = [int(x) for x in a.res.split('x')]
FPS = 24; RADS = math.radians
random.seed(5)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = a.samples; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.render.use_persistent_data = True; sc.cycles.max_bounces = 8; sc.cycles.transmission_bounces = 8; sc.cycles.glossy_bounces = 4; sc.cycles.caustics_reflective = False; sc.cycles.caustics_refractive = False
sc.cycles.sample_clamp_indirect = 8; sc.render.use_motion_blur = False
try:
    pr = bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX', 'CUDA'):
        try:
            pr.compute_device_type = t; pr.get_devices(); gpus = [d for d in pr.devices if d.type != 'CPU']
            if gpus:
                for d in pr.devices: d.use = d.type != 'CPU'
                sc.cycles.device = 'GPU'; print('GPU:', t); break
        except Exception as e: print('no', t, e)
except Exception as e: print('GPU setup skipped', e)
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.render.resolution_x, sc.render.resolution_y = W, H_; sc.render.fps = FPS; sc.frame_start, sc.frame_end = 1, NF

# ---------------------------------------------------------------- helpers
def smooth(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def wp(pts, t):  # waypoints [(t, value)] with smooth ease between them
    if t <= pts[0][0]: return pts[0][1]
    for (t0, v0), (t1, v1) in zip(pts, pts[1:]):
        if t <= t1: return v0 + (v1 - v0) * smooth((t - t0) / (t1 - t0))
    return pts[-1][1]
def lerp(a_, b_, x): return a_ + (b_ - a_) * x
def cr(P, u):  # Catmull-Rom through Vectors, u in 0..1
    n = len(P) - 1; x = min(max(u, 0), 1) * n; i = min(int(x), n - 1); t = x - i
    p0, p1, p2, p3 = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, n)]
    return .5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
def newmat(name, col=(.8, .8, .8), rough=.5, metal=0., trans=0., ior=1.45, emit=None, emit_s=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal; b.inputs['IOR'].default_value = ior
    if trans: b.inputs['Transmission Weight'].default_value = trans
    if emit: b.inputs['Emission Color'].default_value = (*emit, 1); b.inputs['Emission Strength'].default_value = emit_s
    return m, nt, b
def link(o, parent=None, loc=None, rot=None):
    if parent is not None: o.parent = parent
    if loc is not None: o.location = loc
    if rot is not None: o.rotation_euler = rot
    return o
def smooth_shade(o):
    for p in o.data.polygons: p.use_smooth = True
def box(name, size, loc, mat, parent=None, bevel=.025):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = name; o.scale = size; bpy.ops.object.transform_apply(scale=True)
    if bevel: md = o.modifiers.new('b', 'BEVEL'); md.width = bevel; md.segments = 2; md.limit_method = 'ANGLE'
    o.data.materials.append(mat); return link(o, parent, loc)
def cyl_x(name, r, x0, x1, mat, verts=32, parent=None, loc=(0, 0, 0), r2=None):  # cylinder along +X spanning x0..x1, origin at x=0
    bpy.ops.mesh.primitive_cone_add(vertices=verts, radius1=r, radius2=r if r2 is None else r2, depth=x1 - x0); o = bpy.context.object; o.name = name
    o.rotation_euler = (0, math.pi / 2, 0); bpy.ops.object.transform_apply(rotation=True); o.data.transform(Matrix.Translation((.5 * (x0 + x1), 0, 0))); o.data.update()
    smooth_shade(o); o.data.materials.append(mat); return link(o, parent, loc)
def ring_x(name, r, x, mat, parent):  # thin ring (graduation mark) around the X axis
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=.007, major_segments=40, minor_segments=6); o = bpy.context.object; o.name = name
    o.rotation_euler = (0, math.pi / 2, 0); bpy.ops.object.transform_apply(rotation=True); o.data.materials.append(mat); return link(o, parent, (x, 0, 0))
def cyl_y(name, r, y0, y1, mat, loc, parent=None, verts=16):  # pin along Y
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=y1 - y0); o = bpy.context.object; o.name = name
    o.rotation_euler = (math.pi / 2, 0, 0); bpy.ops.object.transform_apply(rotation=True); o.data.transform(Matrix.Translation((0, .5 * (y0 + y1), 0))); o.data.update()
    smooth_shade(o); o.data.materials.append(mat); return link(o, parent, loc)
def empty(name, loc=(0, 0, 0), parent=None):
    bpy.ops.object.empty_add(location=(0, 0, 0)); e = bpy.context.object; e.name = name; return link(e, parent, loc)
def sphere(name, r, loc, mat, parent=None, seg=32):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, segments=seg, ring_count=seg // 2); o = bpy.context.object; o.name = name; smooth_shade(o); o.data.materials.append(mat); return link(o, parent, loc)

# ---------------------------------------------------------------- materials
def ph_material(category, tile=.6, name='ph', want=('2k', '1k')):  # Poly Haven CC0 photo-scanned textures, downloaded at render time; None if offline
    try:
        import urllib.request, json
        def get(u): return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'pdftoolsindia-render'}), timeout=25))
        lst = get('https://api.polyhaven.com/assets?t=textures&c=' + category); aid = max(lst, key=lambda k: lst[k].get('download_count', 0)); fl = get('https://api.polyhaven.com/files/' + aid)
        os.makedirs('/tmp/ph', exist_ok=True)
        def img(mapname, cs):
            for res in want:
                try:
                    u = fl[mapname][res]['jpg']['url']; p = f'/tmp/ph/{aid}_{mapname}.jpg'
                    if not os.path.exists(p): urllib.request.urlretrieve(u, p)
                    im = bpy.data.images.load(p); im.colorspace_settings.name = cs; return im
                except Exception: continue
        dif, rou, nor = img('Diffuse', 'sRGB'), img('Rough', 'Non-Color'), img('nor_gl', 'Non-Color')
        if dif is None: return None
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (tile, tile, tile); nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
        def tex(im):
            t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; t.projection = 'BOX'; t.projection_blend = .25; nt.links.new(mp.outputs['Vector'], t.inputs['Vector']); return t
        nt.links.new(tex(dif).outputs['Color'], b.inputs['Base Color'])
        if rou is not None: nt.links.new(tex(rou).outputs['Color'], b.inputs['Roughness'])
        if nor is not None:
            nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tex(nor).outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
        print('Poly Haven texture used:', aid, '(CC0)'); return m
    except Exception as e:
        print('Poly Haven texture skipped (procedural wood):', str(e)[:90]); return None
def wood_material():
    m = ph_material('wood', tile=.22, name='table')
    if m: return m
    m, nt, b = newmat('table', (.35, .2, .1), .45)
    tc = nt.nodes.new('ShaderNodeTexCoord'); wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'Y'; wv.inputs['Scale'].default_value = 3.2; wv.inputs['Distortion'].default_value = 5; wv.inputs['Detail'].default_value = 4
    cr_ = nt.nodes.new('ShaderNodeValToRGB'); cr_.color_ramp.elements[0].color = (.16, .08, .035, 1); cr_.color_ramp.elements[1].color = (.42, .25, .12, 1)
    nt.links.new(tc.outputs['Object'], wv.inputs['Vector']); nt.links.new(wv.outputs['Fac'], cr_.inputs['Fac']); nt.links.new(cr_.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .15; nt.links.new(wv.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal']); return m
def cardboard_material():
    m, nt, b = newmat('cardboard', (.6, .42, .24), .88)
    tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 14; nz.inputs['Detail'].default_value = 6
    cr_ = nt.nodes.new('ShaderNodeValToRGB'); cr_.color_ramp.elements[0].color = (.5, .34, .18, 1); cr_.color_ramp.elements[1].color = (.68, .5, .29, 1)
    wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X'; wv.inputs['Scale'].default_value = 55; wv.inputs['Distortion'].default_value = .6
    nt.links.new(tc.outputs['Object'], nz.inputs['Vector']); nt.links.new(tc.outputs['Object'], wv.inputs['Vector']); nt.links.new(nz.outputs['Fac'], cr_.inputs['Fac']); nt.links.new(cr_.outputs['Color'], b.inputs['Base Color'])
    bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .02; nt.links.new(wv.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal']); return m
M_CARD = cardboard_material()
M_GLASS = newmat('glass', (1, 1, 1), .04, 0, 1.0, 1.45)[0]
M_WATER = newmat('water', (.25, .6, 1.0), .02, 0, 1.0, 1.15, (.15, .5, 1.0), .5)[0]
M_RUBBER = newmat('rubber', (.07, .07, .08), .6, 0, 0, 1.45, (.1, .1, .11), .3)[0]
M_PLASTIC = newmat('plastic', (.93, .94, .96), .35, 0, 0, 1.45, (.9, .92, .95), .6)[0]
M_MARK = newmat('mark', (.02, .02, .02), .5)[0]
M_TUBE = newmat('tube', (.45, .8, 1.0), .08, 0, 1.0, 1.4, (.2, .55, 1.0), .35)[0]
M_SKEW = newmat('skewer', (.82, .62, .35), .7)[0]
M_BALL = newmat('ball', (.9, .1, .08), .35)[0]
M_GOLD = newmat('gold', (.9, .62, .15), .22, 1.0)[0]
M_WALL = newmat('wall', (.16, .2, .24), .9)[0]
M_ORANGE = newmat('orange', (.95, .4, .05), .4)[0]
M_WHITE = newmat('white', (.9, .9, .88), .45)[0]
M_STEEL = newmat('steel', (.75, .77, .8), .25, 1.0)[0]

# ---------------------------------------------------------------- the stage: table, back wall, lights, bokeh, camera
bpy.ops.mesh.primitive_plane_add(size=80); tbl = bpy.context.object; tbl.name = 'table'; tbl.data.materials.append(wood_material())
bpy.ops.mesh.primitive_plane_add(size=120, location=(0, 22, 0), rotation=(math.pi / 2, 0, 0)); wall = bpy.context.object; wall.data.materials.append(M_WALL)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; wt = w.node_tree; bgn = wt.nodes['Background']; bgn.inputs['Color'].default_value = (.12, .16, .22, 1); bgn.inputs['Strength'].default_value = 1.0
def look_at(o, target): o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()
def area(loc, target, size, energy, col=(1, 1, 1)):
    bpy.ops.object.light_add(type='AREA', location=loc); l = bpy.context.object; l.data.size = size; l.data.energy = energy; l.data.color = col; look_at(l, target); return l
area((-7, -9, 10), (0, 0, 1.5), 8, 2600, (1, .93, .82))       # warm key softbox
area((9, -8, 5), (0, 0, 1.5), 6, 700, (.75, .85, 1))          # cool fill
area((1, 10, 8), (0, 0, 2), 6, 1500, (1, .8, .55))            # warm rim from behind
for i in range(26):  # out-of-focus fairy lights -> cinematic bokeh
    m_, nt_, b_ = newmat(f'bk{i}', (1, .8, .5), .5, 0, 0, 1.45, (1, .72, .38), 40)
    sphere(f'bk{i}', .28, (random.uniform(-22, 22), 20, random.uniform(1.5, 12)), m_, seg=12)
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 50; cam.data.sensor_width = 36
cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = .35
FOCUS = Vector((0, 0, 1))

# ---------------------------------------------------------------- the syringe (needle-free): axis = local +X, origin = where the barrel meets the nozzle
LB, RB, ROD = 2.4, .30, 1.8
class Syringe:
    def __init__(s, name, parent=None):
        s.root = empty(name, parent=parent)
        s.barrel = cyl_x(name + '_barrel', RB, 0, LB, M_GLASS, 40, s.root); sol = s.barrel.modifiers.new('sol', 'SOLIDIFY'); sol.thickness = -.025
        cyl_x(name + '_nozzle', .15, -.32, 0, M_GLASS, 20, s.root, r2=.07)
        box(name + '_flange', (.07, .95, .3), (LB + .02, 0, 0), M_PLASTIC, s.root, .01)
        for k in range(1, 9): ring_x(f'{name}_m{k}', RB + .002, k * .26, M_MARK, s.root)
        s.water = cyl_x(name + '_water', RB - .035, 0, 1, M_WATER, 32, s.root)
        s.head = cyl_x(name + '_head', RB - .03, -.17, 0, M_RUBBER, 32, s.root)
        s.rod = cyl_x(name + '_rod', .085, 0, 1, M_PLASTIC, 16, s.root)
        s.disc = cyl_x(name + '_disc', .34, 0, .06, M_PLASTIC, 32, s.root)
        s.fill = 0.; s.wv = 1.
    def set_fill(s, f, wv=1.):  # f = fraction of the barrel filled with water (plunger head position); wv = water visibility ramp (filling animation)
        s.fill = f; xh = .1 + f * (LB - .2); ff = f * wv
        s.head.location.x = xh; s.water.location.x = 0; s.water.scale.x = max(.001, xh * wv if wv < 1 else xh); s.water.hide_render = wv <= .001
        s.rod.location.x = xh; s.rod.scale.x = ROD; s.disc.location.x = xh + ROD
    def hide(s, flag):
        s.root.hide_render = flag
        for ch in s.root.children_recursive: ch.hide_render = flag
    def tip(s):  # world-space nozzle tip and outward direction
        mw = s.root.matrix_world; return mw @ Vector((-.32, 0, 0)), (mw.to_3x3() @ Vector((-1, 0, 0))).normalized()
def place_xz(S, n_xz, to_xz, y=0., parent=None):  # put syringe root at n, axis pointing towards `to` (in the XZ plane)
    S.root.location = (n_xz[0], y, n_xz[1]); S.root.rotation_euler = (0, -math.atan2(to_xz[1] - n_xz[1], to_xz[0] - n_xz[0]), 0)

# ---------------------------------------------------------------- tubes (one flexible bezier between two nozzle tips)
class Tube:
    def __init__(s, name):
        cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .07; cu.bevel_resolution = 4; cu.resolution_u = 20; sp = cu.splines.new('BEZIER'); sp.bezier_points.add(1)
        s.obj = bpy.data.objects.new(name, cu); sc.collection.objects.link(s.obj); cu.materials.append(M_TUBE); s.cu = cu; s.sp = sp
    def pts(s, S1, S2):
        (A, dA), (B, dB) = S1.tip(), S2.tip(); d = (B - A).length; h = .35 * d + 1.0; sag = Vector((0, 0, -.18 * d))
        hA = A + dA * h + sag; hB = B + dB * h + sag
        for Hh in (hA, hB): Hh.z = max(Hh.z, .25)
        s.P = (A, hA, hB, B); return s.P
    def update(s, S1, S2, reveal=1.):
        A, hA, hB, B = s.pts(S1, S2); p0, p1 = s.sp.bezier_points
        p0.co = A; p0.handle_left_type = p0.handle_right_type = 'FREE'; p0.handle_left = A - (hA - A); p0.handle_right = hA
        p1.co = B; p1.handle_left_type = p1.handle_right_type = 'FREE'; p1.handle_left = hB; p1.handle_right = B - (hB - B)
        s.cu.bevel_factor_end = max(.001, reveal); s.obj.hide_render = reveal <= .001
    def at(s, u):
        A, hA, hB, B = s.P; v = 1 - u; return v ** 3 * A + 3 * v * v * u * hA + 3 * v * u * u * hB + u ** 3 * B

# ---------------------------------------------------------------- the robot arm rig (dimensions in "units"; 1 unit is about 4 cm of cardboard)
HX, HZ = -1.6, 2.5          # hinge
P1 = Vector((.3, .5)); AA = 1.8   # lift syringe: pivot on the base and attachment distance on the arm
L1 = 4.4; GAP_Q = Vector((L1 - 3.0, .5)); BL = .9; LJ = 1.9     # arm length, gripper syringe pivot (arm-local), lever, jaw length
def solve(lo, hi, fn, target):
    for _ in range(40):
        mid = (lo + hi) / 2
        if fn(mid) < target: lo = mid
        else: hi = mid
    return (lo + hi) / 2
def theta_of(fr): d = .1 + fr * (LB - .2) + ROD; return solve(0, RADS(85), lambda th: (Vector((HX + AA * math.cos(th), HZ + AA * math.sin(th))) - P1).length, d)
def phi_of(fr): d = .1 + fr * (LB - .2) + ROD; Gx = L1 - .05; return solve(0, RADS(65), lambda ph: (Vector((Gx + BL * math.sin(ph), BL * math.cos(ph))) - GAP_Q).length, d)

PARTS = []   # (object, rest_location, group_index) for the assembly shots
def part(o, grp): PARTS.append((o, o.location.copy(), grp)); return o
RIG = SH in (1, 4, 5, 6, 7, 9, 10)
if RIG:
    ARM = empty('arm', (HX, 0, HZ)); JAW = empty('jaw', (L1 - .05, 0, 0), ARM)
    part(box('base', (6.4, 3.4, .2), (.4, 0, .1), M_CARD, bevel=.03), 0)
    part(box('base2', (5.6, 2.8, .16), (.4, 0, .28), M_CARD, bevel=.03), 0)
    for sgn in (1, -1): part(box('tower', (.9, .14, 2.1), (-1.75 - .1, sgn * .78, 1.45), M_CARD), 1)
    part(box('brace', (.9, 1.7, .14), (-1.85, 0, 2.55 - .95 - .0), M_CARD), 1)
    for sgn in (1, -1): part(box('post', (.14, .14, .75), (.3, sgn * .56, .66), M_CARD), 2)
    part(cyl_y('pin_p1', .05, -.85, .85, M_SKEW, (P1.x, 0, P1.y)), 2)
    part(cyl_y('pin_h', .055, -1.05, 1.05, M_SKEW, (HX, 0, HZ)), 3)
    for sgn in (1, -1): part(box('bar', (L1 + .5, .14, .44), (.5 * L1 - .25 + 0, sgn * .4, 0), M_CARD, ARM), 3)
    part(cyl_y('pin_a', .05, -.6, .6, M_SKEW, (AA, 0, 0), ARM), 3)
    part(box('fjaw', (.22, 1.1, 1.9), (L1 + .15, 0, -1.05), M_CARD, ARM), 4)
    part(box('mjaw', (.22, 1.1, LJ + BL), (0, 0, -(LJ - BL) / 2), M_CARD, JAW), 4)
    part(cyl_y('pin_g', .055, -.9, .9, M_SKEW, (0, 0, 0), JAW), 4)
    part(box('qmount', (.5, .7, .5), (GAP_Q.x, 0, .3), M_CARD, ARM), 4)
    SL = Syringe('lift'); SG = Syringe('grip', ARM); D1 = Syringe('drv1'); D2 = Syringe('drv2')
    for S_ in (SL, SG, D1, D2): S_.root.hide_render = False
    D1.root.location = (1.7, -2.5, .32); D1.root.rotation_euler = (0, 0, math.pi); D2.root.location = (1.7, -3.75, .32); D2.root.rotation_euler = (0, 0, math.pi)
    T1, T2 = Tube('tube1'), Tube('tube2')
    BPOS = Vector((L1 - .21, -1.3))   # ball centre in arm-local XZ when held
    BALLR = .25
    ball = sphere('ball', BALLR, (0, 0, 0), M_BALL)
    # pedestal under the ball at rest (ball centre world):
    REST = Vector((HX + BPOS.x, 0, HZ + BPOS.y)); ped = box('pedestal', (1.1, 1.3, REST.z - BALLR - .0), (REST.x, 0, (REST.z - BALLR) / 2), M_CARD)
# ---------------------------------------------------------------- per-shot props (shots 2,3,8)
DEMO = {}
if SH in (3, 8):
    DA, DB = Syringe('dA'), Syringe('dB'); TD = Tube('tubeD')
    DA.root.location = (-4.2, 0, .32); DA.root.rotation_euler = (0, 0, math.pi); DB.root.location = (4.2, 0, .32); DB.root.rotation_euler = (0, 0, 0)
    # DA nozzle end is at x=-4.2 (axis points to -x: plunger on the left); DB axis points to +x: plunger on the right. Tube joins the two nozzles in the middle
    DA.root.location = (-1.6, 0, .32); DA.root.rotation_euler = (0, 0, math.pi); DB.root.location = (1.6, 0, .32); DB.root.rotation_euler = (0, 0, 0)
    bubbles = []
    if SH == 8:
        for i in range(5): bubbles.append(sphere(f'bub{i}', .085 + .02 * (i % 3), (0, 0, 0), newmat('bub', (1, 1, 1), .02, 0, 1.0, 1.1)[0], seg=12))
if SH == 2:
    items = []
    sheet = box('sheet', (4.2, 3.0, .07), (-6, 0, .035), M_CARD, bevel=.01); sheet.rotation_euler = (0, 0, RADS(8)); box('sheet2', (4.0, 2.9, .07), (-6, .1, .105), M_CARD, bevel=.01).rotation_euler = (0, 0, RADS(-5))
    for i in range(4):
        Sx = Syringe(f'sy{i}'); Sx.set_fill(.12 + .2 * i); Sx.root.location = (-1.6 + .15 * (i % 2), -1.6 + 1.05 * i, .32); Sx.root.rotation_euler = (0, 0, math.pi + RADS(-5 + 3.3 * i))
    # tube coil (helix)
    cu = bpy.data.curves.new('coil', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .07; cu.bevel_resolution = 4; cu.resolution_u = 12; sp = cu.splines.new('POLY'); sp.points.add(119)
    for k, pnt in enumerate(sp.points):
        ang = k * .22; rr = .85 - .0018 * k; pnt.co = (rr * math.cos(ang), rr * math.sin(ang), .08 + .16 * (ang / (2 * math.pi)), 1)
    co = bpy.data.objects.new('coil', cu); sc.collection.objects.link(co); cu.materials.append(M_TUBE); co.location = (2.2, .3, 0)
    for i in range(8):
        sk = cyl_x(f'sk{i}', .045, -1.6, 1.6, M_SKEW, 10, loc=(4.6 + random.uniform(-.05, .05), -.4 + .14 * i, .05 + (i % 2) * .07)); sk.rotation_euler = (0, 0, RADS(-6 + random.uniform(-2, 2)) + math.pi / 2 * 0)
    sk_root = None
    glue = cyl_x('glue', .36, 0, 1.3, M_WHITE, 24, loc=(6.4, .6, .36)); glue.rotation_euler = (0, -math.pi / 2, 0); glue.location = (6.4, .6, 0)
    glue.rotation_euler = (0, 0, 0); bpy.context.view_layer.update()
    bpy.ops.mesh.primitive_cylinder_add(radius=.36, depth=1.3, location=(6.4, .6, .65)); g_ = bpy.context.object; g_.data.materials.append(M_WHITE); smooth_shade(g_)
    bpy.ops.mesh.primitive_cone_add(radius1=.3, radius2=.09, depth=.4, location=(6.4, .6, 1.5)); g2 = bpy.context.object; g2.data.materials.append(M_ORANGE); smooth_shade(g2); bpy.data.objects.remove(glue)
    # scissors: two blades crossing at a pivot + two orange ring handles (lying flat)
    PV = Vector((8.2, -.1))
    for sgn in (1, -1):
        bl = box('blade', (1.9, .03, .15), (0, 0, 0), M_STEEL, bevel=.008); bl.data.transform(Matrix.Translation((.55, 0, 0))); bl.data.update(); bl.location = (PV.x, PV.y + sgn * .02, .1); bl.rotation_euler = (0, 0, RADS(sgn * 13))
        hx_ = PV + Vector((-.5 * math.cos(RADS(sgn * 9)) - .15, -.5 * math.sin(RADS(sgn * 9)))) * 1.0
        bpy.ops.mesh.primitive_torus_add(major_radius=.24, minor_radius=.05, location=(PV.x - .72 * math.cos(RADS(sgn * 13)) - .12, PV.y - .72 * math.sin(RADS(sgn * 13)) + sgn * .02, .06)); tr = bpy.context.object; tr.data.materials.append(M_ORANGE); smooth_shade(tr)
    # glass of water
    bpy.ops.mesh.primitive_cylinder_add(radius=.62, depth=1.4, location=(10, .2, .7)); gl = bpy.context.object; gl.data.materials.append(M_GLASS); md = gl.modifiers.new('s', 'SOLIDIFY'); md.thickness = -.05; smooth_shade(gl)
    bpy.ops.mesh.primitive_cylinder_add(radius=.56, depth=1.0, location=(10, .2, .55)); wg = bpy.context.object; wg.data.materials.append(M_WATER); smooth_shade(wg)
if SH == 10:
    bpy.ops.object.text_add(location=(0, -3.6, 0)); tx3 = bpy.context.object; tx3.data.body = 'pdftoolsindia.com'; tx3.data.align_x = 'CENTER'; tx3.data.extrude = .09; tx3.data.bevel_depth = .015; tx3.data.size = .62
    tx3.rotation_euler = (math.pi / 2, 0, 0); tx3.data.materials.append(M_GOLD); tx3.location = (.8, -6.2, .05)

# ---------------------------------------------------------------- the story of each shot: controls as functions of time (seconds)
TOT = .95
def controls(t):
    """returns dict: u1 (lift 0 = arm horizontal .. 1 = raised), u2 (gripper 0 open .. 1 closed), grasp (ball held), appear (assembly times), wv, reveal"""
    c = dict(u1=.85, u2=0., held=False, wv=1., rev=(1., 1.), show=None)
    if SH == 1:   # hook: lower the arm, grab the ball, lift it
        c['u1'] = wp([(0, .85), (3.2, .85), (8.2, 0), (13.5, 0), (18.5, .9), (25, .9)], t); c['u2'] = wp([(0, 0), (13.5, 0), (15.6, 1)], t); c['held'] = t >= 15.6
    elif SH == 7:  # test: each motion alone, then together, then pick the ball
        c['u1'] = wp([(0, 0), (2, 0), (6, 1), (9, 1), (13, 0), (27, 0)], t); c['u2'] = wp([(0, 0), (11, 0), (13.5, 1), (16.5, 1), (19.5, 0), (27, 0)], t)
        c['u1'] = wp([(0, 0), (2, 0), (6, 1), (9, 1), (12, 0), (20.5, 0), (23.5, .5), (27, .5)], t); c['u2'] = wp([(0, 0), (12.5, 0), (14.5, 1), (17, 1), (19.5, 0), (21, 0), (22.5, 1), (27, 1)], t); c['held'] = t >= 22.6
    elif SH == 9:  # home use: two picks
        c['u1'] = wp([(0, .7), (2, .7), (7, 0), (11, 0), (17, .9), (20, .9), (25, 0), (29, 0)], t); c['u2'] = wp([(0, 0), (11, 0), (13, 1), (20, 1), (22, 1), (25, 1), (26.2, 0), (29, 0)], t)
        c['held'] = 13 <= t < 26.1
    elif SH == 10:
        c['u1'] = wp([(0, .9), (9, .9)], t); c['u2'] = 1.; c['held'] = True
    elif SH == 4:   # assembling the frame: (group index -> appear time)
        c['u1'] = 0.; c['show'] = {0: 1.5, 1: 6.5, 2: 12, 3: 16.5, 4: 999}
    elif SH == 5:
        c['u1'] = 0.; c['show'] = {0: -9, 1: -9, 2: -9, 3: -9, 4: 2.0}
    elif SH == 6:
        c['u1'] = wp([(0, 0), (30, 0), (37, .45), (41, 0), (44, 0)], t) if False else wp([(0, 0), (22, 0), (24, .5), (26, 0)], t); c['show'] = {0: -9, 1: -9, 2: -9, 3: -9, 4: -9}
        c['wv'] = wp([(8, 0), (13, 1)], t); c['rev'] = (wp([(4.5, 0), (8, 1)], t), wp([(6, 0), (9.5, 1)], t))
    return c
def ease_out_back(x): x = min(1, max(0, x)); c1 = 1.2; return 1 + (c1 + 1) * (x - 1) ** 3 + c1 * (x - 1) ** 2

# ---------------------------------------------------------------- camera moves per shot: [(time, position, target)], Catmull-Rom with ease in/out
V = Vector
CAMS = {
    1: [(0, V((-3.4, -8, 1.9)), V((.6, -1.6, 1.0))), (9, V((3.5, -9, 2.2)), V((.4, -.5, 1.8))), (25, V((7.5, -12.5, 4.4)), V((.6, 0, 2.6)))],
    2: [(0, V((-9.5, -8.5, 2.2)), V((-5.5, 0, .3))), (12, V((-1, -8, 2.4)), V((0, 0, .3))), (25, V((7, -8.2, 2.6)), V((8.3, 0, .4)))],
    3: [(0, V((-3.8, -6.8, 1.5)), V((-2, 0, .45))), (13, V((0, -6.3, 1.2)), V((0, 0, .45))), (25, V((3.8, -6.8, 1.6)), V((2, 0, .45)))],
    4: [(0, V((-7, -11, 6)), V((0, 0, 1.2))), (13, V((2, -12, 5.2)), V((0, 0, 1.6))), (25, V((7.5, -9.5, 4)), V((0, 0, 2)))],
    5: [(0, V((5.5, -7.5, 4.3)), V((1.2, 0, 1.2))), (13, V((8.5, -5.6, 3.2)), V((3, 0, .9))), (25, V((9.5, -8.5, 3.6)), V((1.5, 0, 2)))],
    6: [(0, V((-7.5, -7.5, 3.2)), V((0, -2, .5))), (14, V((4, -10.5, 3.5)), V((.5, -1, 1.4))), (27, V((8, -11.5, 4.6)), V((.8, 0, 2.3)))],
    7: [(0, V((-1.5, -6.3, 1.6)), V((.2, -1.5, 1))), (13.5, V((4, -7.6, 2.4)), V((.6, 0, 1.8))), (27, V((8.5, -7.2, 3.8)), V((1.2, 0, 2.8)))],
    8: [(0, V((-2.2, -5.2, 1.1)), V((0, 0, .45))), (10, V((0, -4.6, 1.0)), V((0, 0, .45))), (21, V((2.4, -5.2, 1.2)), V((0, 0, .45)))],
    9: [(0, V((-8, -10, 3.2)), V((1.2, 0, 2.4))), (14, V((3, -13, 3.5)), V((1, 0, 2.6))), (29, V((9.5, -9, 4.6)), V((1, 0, 3)))],
    10: [(0, V((1.8, -15.5, 1.6)), V((.8, -6.2, .7))), (9, V((.9, -13, 1.2)), V((.8, -6.2, .72)))],
}
DUR = {k: v / FPS for k, v in SHOTS.items()}

# ---------------------------------------------------------------- the frame handler: everything is recomputed from the frame number
def update(scene, *_):
    t = (scene.frame_current - 1) / FPS; c = controls(t)
    if RIG:
        u1, u2 = c['u1'], c['u2']; fr1 = lerp(.045, .66, u1); th = theta_of(fr1); ARM.rotation_euler = (0, -th, 0)
        held = c['held']; fr2 = lerp(.74, .49, u2)
        if held: fr2 = max(fr2, .64)
        ph = phi_of(fr2); JAW.rotation_euler = (0, ph, 0)
        wv = c['wv']
        # lift syringe (pivot P1 on the base -> attached at A on the arm); driver in front holds the rest of the water
        A_ = Vector((HX + AA * math.cos(th), HZ + AA * math.sin(th))); place_xz(SL, (P1.x, P1.y), (A_.x, A_.y)); SL.set_fill(fr1, wv); D1.set_fill(max(.02, TOT - fr1), wv)
        # gripper syringe lives in arm-local space: from Q to the lever end B
        B_ = Vector((L1 - .05 + BL * math.sin(ph), BL * math.cos(ph))); SG.root.location = (GAP_Q.x, 0, GAP_Q.y); SG.root.rotation_euler = (0, -math.atan2(B_.y - GAP_Q.y, B_.x - GAP_Q.x), 0); SG.set_fill(fr2, wv); D2.set_fill(max(.02, TOT - fr2), wv)
        bpy.context.view_layer.update(); T1.update(SL, D1, c['rev'][0]); T2.update(SG, D2, c['rev'][1])
        if held:   # ball rides in the jaws (arm-local -> world)
            pos = Vector((HX, HZ)) + Vector((BPOS.x * math.cos(th) - BPOS.y * math.sin(th), BPOS.x * math.sin(th) + BPOS.y * math.cos(th))); ball.location = (pos.x, 0, pos.y)
        else: ball.location = REST
        ball.hide_render = SH in (4, 5, 6); ped.hide_render = SH in (4, 5, 6)
        # assembly choreography: parts drop in one after another
        sh = c['show']
        for o, rest, g in PARTS:
            if sh is None: o.hide_render = False; o.location = rest; continue
            t0 = sh.get(g, 0) + .45 * (sum(1 for q in PARTS[:PARTS.index((o, rest, g))] if q[2] == g))
            x = (t - t0) / .9; o.hide_render = x <= 0
            o.location = rest + Vector((0, 0, 3.6 * (1 - ease_out_back(x)))) if x < 1 else rest
        if sh is not None:
            gv = lambda g_: sh.get(g_, 0) <= t
            for S_ in (SL, SG, D1, D2): S_.hide(SH in (4, 5))
            T1.obj.hide_render = T2.obj.hide_render = T1.obj.hide_render or SH in (4, 5)
    if SH in (3, 8):
        if SH == 3:
            u = wp([(0, 0), (2, 0), (7, 1), (11, 1), (16, 0), (19, 0), (23, 1), (25, 1)], t); fa = lerp(.9, .3, u); fb = TOT - fa
            DA.set_fill(fa); DB.set_fill(fb)
        else:
            u = wp([(0, 0), (1.5, 0), (5, 1), (8, 1), (10, 0), (11, 0), (16, 1), (20, 1)], t)
            spongy = 1 if t > 11 else .55; fa = lerp(.9, .3, u); fb = .05 + (TOT - .05 - (TOT - 0.0) + (.9 - fa)) * spongy + .0
            DA.set_fill(fa); DB.set_fill(.05 + (.9 - fa) * spongy)
        bpy.context.view_layer.update(); TD.update(DA, DB)
        for i, bu in enumerate(bubbles):
            if t < 11: uu = .3 + .09 * i + .02 * math.sin(t * 2 + i); bu.scale = (1, 1, 1)
            else: uu = max(0., (.3 + .09 * i) - (t - 11) * .08 * (1 + i * .3)); bu.scale = (1, 1, 1) if uu > .02 else (.001, .001, .001)
            p_ = TD.at(uu); bu.location = p_ + Vector((0, 0, .0)); bu.hide_render = uu <= .02 and t >= 11
    # camera
    tt = min(1, t / DUR[SH]); wps = CAMS[SH]; ts = [w_[0] for w_ in wps]
    # map time to path parameter (piecewise between waypoints, smooth in/out overall)
    tcl = min(max(t, ts[0]), ts[-1]); idx = max(i for i in range(len(ts) - 1) if ts[i] <= tcl) if len(ts) > 1 else 0
    uglob = .5 - .5 * math.cos(math.pi * (tcl - ts[0]) / (ts[-1] - ts[0])) if ts[-1] > ts[0] else 0
    # use waypoint times as knots for Catmull-Rom (position and target share the same parameter)
    kn = [(w_[0] - ts[0]) / (ts[-1] - ts[0]) for w_ in wps]; uu_ = uglob
    j = max(i for i in range(len(kn) - 1) if kn[i] <= uu_ + 1e-9); loc_u = (j + (uu_ - kn[j]) / (kn[j + 1] - kn[j])) / (len(kn) - 1)
    P = cr([w_[1] for w_ in wps], loc_u); Tg = cr([w_[2] for w_ in wps], loc_u)
    sh_ = .02; cam.location = P + Vector((math.sin(t * 1.3) * sh_, math.sin(t * 1.7 + 1) * sh_, math.sin(t * 2.1 + 2) * sh_ * .6)); look_at(cam, Tg + Vector((math.sin(t * .9) * .01, 0, math.sin(t * 1.1) * .01)))
    cam.data.dof.focus_distance = max(.5, (Tg - cam.location).length)
bpy.app.handlers.frame_change_pre.append(update)

sc.render.image_settings.file_format = 'PNG'; os.makedirs(a.out, exist_ok=True)
t0 = time.time()
for f in range(f0, f1 + 1, a.step):
    sc.frame_set(f); sc.render.filepath = os.path.join(a.out, f'f{f:04d}.png'); bpy.ops.render.render(write_still=True)
    if (f - f0) % 10 == 0: print('shot', SH, 'frame', f, round(time.time() - t0), 's', flush=True)
print('done shot', SH, round(time.time() - t0), 's')

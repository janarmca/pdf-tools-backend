# Procedural 3D "Poompuhar underwater ruins" shot (brick ring well, clay pots, sand, coral, seaweed, fish, light rays, caustics). Original, code-made, Blender Cycles.
# Run: python3 poompuhar_underwater.py [--frames 1-72] [--res 540x960] [--samples 32] [--out frames]
import bpy, math, sys, os, time, argparse, random
ap = argparse.ArgumentParser(); ap.add_argument('--frames', default='1-72'); ap.add_argument('--res', default='540x960'); ap.add_argument('--samples', type=int, default=32)
ap.add_argument('--out', default='frames'); ap.add_argument('--step', type=int, default=1)
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
f0, f1 = [int(x) for x in a.frames.split('-')]; W, H = [int(x) for x in a.res.split('x')]
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = a.samples; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.render.use_persistent_data = True; sc.cycles.volume_bounces = 1; sc.cycles.max_bounces = 6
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
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.fps = 24; sc.frame_start, sc.frame_end = 1, 72
N = lambda n, t: n.new(t)
# ---- Poly Haven (CC0 = public domain, free for any use) real photo-scanned PBR textures, downloaded at render time. Falls back to the procedural material if offline.
def ph_material(category, tile=.6, desat=1.0, name='ph', want=('2k', '1k')):
    try:
        import urllib.request, json
        def get(u): return json.load(urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'pdftoolsindia-render'}), timeout=25))
        lst = get('https://api.polyhaven.com/assets?t=textures&c=' + category)
        aid = max(lst, key=lambda k: lst[k].get('download_count', 0)); fl = get('https://api.polyhaven.com/files/' + aid)
        os.makedirs('/tmp/ph', exist_ok=True)
        def img(mapname, cs):
            for res in want:
                try:
                    u = fl[mapname][res]['jpg']['url']; p = f'/tmp/ph/{aid}_{mapname}.jpg'
                    if not os.path.exists(p): urllib.request.urlretrieve(u, p)
                    im = bpy.data.images.load(p); im.colorspace_settings.name = cs; return im
                except Exception: continue
            return None
        dif, rou, nor = img('Diffuse', 'sRGB'), img('Rough', 'Non-Color'), img('nor_gl', 'Non-Color')
        if dif is None: return None
        m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
        tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (tile, tile, tile); nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
        def tex(im):
            t = nt.nodes.new('ShaderNodeTexImage'); t.image = im; t.projection = 'BOX'; t.projection_blend = .25; t.interpolation = 'Smart'; nt.links.new(mp.outputs['Vector'], t.inputs['Vector']); return t
        td = tex(dif); out = td.outputs['Color']
        if desat != 1.0:
            hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = desat; nt.links.new(out, hs.inputs['Color']); out = hs.outputs['Color']
        nt.links.new(out, b.inputs['Base Color'])
        if rou is not None: nt.links.new(tex(rou).outputs['Color'], b.inputs['Roughness'])
        if nor is not None:
            nm = nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(tex(nor).outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
        print('Poly Haven texture used:', aid, '(CC0)'); return m, nt, b
    except Exception as e:
        print('Poly Haven texture skipped (using procedural):', str(e)[:90]); return None

def newmat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True; return m, m.node_tree, m.node_tree.nodes['Principled BSDF']
def caustic(nt, bsdf, strength=1.2, scale=1.1):
    """moving light-net pattern (fake caustics) added as emission"""
    tc = N(nt.nodes, 'ShaderNodeTexCoord'); vo = N(nt.nodes, 'ShaderNodeTexVoronoi'); vo.voronoi_dimensions = '4D'; vo.feature = 'F1'; vo.inputs['Scale'].default_value = scale * 8
    d = vo.inputs['W'].driver_add('default_value').driver; d.type = 'SCRIPTED'; d.expression = 'frame / 30'
    pw = N(nt.nodes, 'ShaderNodeMath'); pw.operation = 'POWER'; pw.inputs[1].default_value = 5
    inv = N(nt.nodes, 'ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1
    mul = N(nt.nodes, 'ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = strength
    nt.links.new(tc.outputs['Object'], vo.inputs['Vector']); nt.links.new(vo.outputs['Distance'], inv.inputs[1]); nt.links.new(inv.outputs[0], pw.inputs[0]); nt.links.new(pw.outputs[0], mul.inputs[0])
    col = N(nt.nodes, 'ShaderNodeRGB'); col.outputs[0].default_value = (.7, 1, 1, 1)
    em = N(nt.nodes, 'ShaderNodeMixRGB'); em.blend_type = 'MULTIPLY'; em.inputs['Fac'].default_value = 1
    nt.links.new(mul.outputs[0], em.inputs['Color1']); nt.links.new(col.outputs[0], em.inputs['Color2'])
    nt.links.new(em.outputs['Color'], bsdf.inputs['Emission Color']); bsdf.inputs['Emission Strength'].default_value = 1
# ---------- water: world volume (blue absorption + scatter -> light rays) ----------
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; wt = w.node_tree; wt.nodes.clear()
bgn = N(wt.nodes, 'ShaderNodeBackground'); bgn.inputs['Color'].default_value = (.05, .35, .45, 1); bgn.inputs['Strength'].default_value = 2.5
wt.links.new(bgn.outputs[0], N(wt.nodes, 'ShaderNodeOutputWorld').inputs['Surface'])
# water = a bounded box (an infinite world volume would also swallow the sunlight) with blue absorption + scattering
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 4.5)); wb = bpy.context.object; wb.scale = (70, 70, 11); wb.display_type = 'WIRE'
wm_, wnt, _b = newmat('water'); [wnt.nodes.remove(n_) for n_ in list(wnt.nodes) if n_.type != 'OUTPUT_MATERIAL']
vs = N(wnt.nodes, 'ShaderNodeVolumeScatter'); vs.inputs['Density'].default_value = .045; vs.inputs['Color'].default_value = (.55, .85, .9, 1); vs.inputs['Anisotropy'].default_value = .6
va = N(wnt.nodes, 'ShaderNodeVolumeAbsorption'); va.inputs['Density'].default_value = .14; va.inputs['Color'].default_value = (.12, .55, .65, 1)
ad = N(wnt.nodes, 'ShaderNodeAddShader'); wnt.links.new(vs.outputs[0], ad.inputs[0]); wnt.links.new(va.outputs[0], ad.inputs[1]); wnt.links.new(ad.outputs[0], wnt.nodes['Material Output'].inputs['Volume'])
wb.data.materials.append(wm_)
# ---------- sand seabed ----------
bpy.ops.mesh.primitive_plane_add(size=80); sand = bpy.context.object
m = sand.modifiers.new('s', 'SUBSURF'); m.subdivision_type = 'SIMPLE'; m.levels = 7; m.render_levels = 7
t1 = bpy.data.textures.new('dunes', 'CLOUDS'); t1.noise_scale = 5; d = sand.modifiers.new('d1', 'DISPLACE'); d.texture = t1; d.strength = .5; d.mid_level = .5
t2 = bpy.data.textures.new('ripple', 'MARBLE'); t2.noise_scale = .6; t2.noise_type = 'SOFT_NOISE'; t2.turbulence = 3; t2.marble_type = 'SHARP'
d2 = sand.modifiers.new('d2', 'DISPLACE'); d2.texture = t2; d2.strength = .05; d2.mid_level = .5
mt, nt, b = newmat('sand'); b.inputs['Roughness'].default_value = .9
nz = N(nt.nodes, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 40; nz.inputs['Detail'].default_value = 8
cr = N(nt.nodes, 'ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (.55, .5, .38, 1); cr.color_ramp.elements[1].color = (.85, .8, .62, 1)
tcn = N(nt.nodes, 'ShaderNodeTexCoord'); nt.links.new(tcn.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
bp = N(nt.nodes, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .02; nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
caustic(nt, b, .9)
_ph = ph_material('sand', .5, 1.0, 'ph_sand')
if _ph: mt, nt, b = _ph; caustic(nt, b, .9)
sand.data.materials.append(mt); bpy.ops.object.shade_smooth()
# ---------- bricks: ring well with weathered, algae-covered bricks ----------
mb, nt, b = newmat('brick'); b.inputs['Roughness'].default_value = .85
nz = N(nt.nodes, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 9; nz.inputs['Detail'].default_value = 7
cr = N(nt.nodes, 'ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (.30, .09, .05, 1); cr.color_ramp.elements[1].color = (.62, .27, .14, 1)
algae = N(nt.nodes, 'ShaderNodeTexNoise'); algae.inputs['Scale'].default_value = 4; ar = N(nt.nodes, 'ShaderNodeValToRGB'); ar.color_ramp.elements[0].position = .5; ar.color_ramp.elements[0].color = (0, 0, 0, 1); ar.color_ramp.elements[1].position = .65
gm = N(nt.nodes, 'ShaderNodeMixRGB'); gm.inputs['Color2'].default_value = (.08, .22, .08, 1)
tcn = N(nt.nodes, 'ShaderNodeTexCoord')
for n_ in (nz, algae): nt.links.new(tcn.outputs['Object'], n_.inputs['Vector'])
nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(algae.outputs['Fac'], ar.inputs['Fac']); nt.links.new(cr.outputs['Color'], gm.inputs['Color1']); nt.links.new(ar.outputs['Color'], gm.inputs['Fac']); nt.links.new(gm.outputs['Color'], b.inputs['Base Color'])
bp = N(nt.nodes, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .6; bp.inputs['Distance'].default_value = .03; nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
caustic(nt, b, .5)
_ph = ph_material('brick', 2.2, 1.0, 'ph_brick')
if _ph: mb, nt, b = _ph; caustic(nt, b, .5)
def brick(loc, rot, size):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.object; o.scale = size; o.data.materials.append(mb)
    bv = o.modifiers.new('b', 'BEVEL'); bv.width = .012; bv.segments = 2
    return o
R = 1.15
for course in range(4):
    n = 26
    for i in range(n):
        if random.random() < (.0 if course < 2 else .35): continue  # upper bricks have fallen away
        ang = (i + (.5 if course % 2 else 0)) * 2 * math.pi / n + random.uniform(-.02, .02)
        brick((R * math.cos(ang), R * math.sin(ang), .11 + course * .2 + random.uniform(-.01, .01)), (random.uniform(-.04, .04), random.uniform(-.04, .04), ang + math.pi / 2 + random.uniform(-.06, .06)), (.2, .12, .09))
for i in range(14):  # fallen bricks around
    ang = random.uniform(0, 6.28); rr = random.uniform(1.5, 3.2)
    brick((rr * math.cos(ang), rr * math.sin(ang), .06), (random.uniform(-.5, .5), random.uniform(-.5, .5), random.uniform(0, 6.28)), (.2, .12, .09))
# ---------- clay pots (revolved profiles) ----------
mp_, nt, b = newmat('clay'); b.inputs['Roughness'].default_value = .8
nz = N(nt.nodes, 'ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 12; nz.inputs['Detail'].default_value = 6
cr = N(nt.nodes, 'ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (.38, .17, .09, 1); cr.color_ramp.elements[1].color = (.7, .4, .22, 1)
tcn = N(nt.nodes, 'ShaderNodeTexCoord'); nt.links.new(tcn.outputs['Object'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], b.inputs['Base Color'])
bp = N(nt.nodes, 'ShaderNodeBump'); bp.inputs['Strength'].default_value = .4; bp.inputs['Distance'].default_value = .02; nt.links.new(nz.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal']); caustic(nt, b, .4)
def pot(loc, rot, s):
    prof = [(0.01, 0), (.18, 0), (.30, .12), (.36, .3), (.30, .5), (.18, .62), (.14, .72), (.2, .78), (.19, .8), (.12, .76)]
    me = bpy.data.meshes.new('pot'); me.from_pydata([(x, 0, z) for x, z in prof], [(i, i + 1) for i in range(len(prof) - 1)], []); o = bpy.data.objects.new('pot', me); bpy.context.collection.objects.link(o)
    sw = o.modifiers.new('sw', 'SCREW'); sw.axis = 'Z'; sw.steps = 40; sw.render_steps = 40; sw.use_normal_calculate = True
    so = o.modifiers.new('so', 'SOLIDIFY'); so.thickness = .02; ss = o.modifiers.new('ss', 'SUBSURF'); ss.levels = 1; ss.render_levels = 2
    o.location = loc; o.rotation_euler = rot; o.scale = (s, s, s); o.data.materials.append(mp_); return o
pot((-1.9, -.6, .02), (1.35, .2, .5), 1.1); pot((1.9, .9, .04), (0, 0, 0), .9); pot((.4, -1.9, .1), (1.5, 0, 2.0), .8); pot((-.6, 2.0, .02), (0, .35, 1), 1.2)
for i in range(16):  # shards
    ang = random.uniform(0, 6.28); rr = random.uniform(.8, 3.4)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.12, location=(rr * math.cos(ang), rr * math.sin(ang), .02), segments=10, ring_count=6); o = bpy.context.object
    o.scale = (random.uniform(1, 1.8), random.uniform(.7, 1.3), .12); o.rotation_euler = (random.uniform(-.3, .3), random.uniform(-.3, .3), random.uniform(0, 6.28)); o.data.materials.append(mp_)
# ---------- coral + rocks (displaced spheres) ----------
def blob(loc, r, col, kind='coral'):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=5, location=loc); o = bpy.context.object
    tx = bpy.data.textures.new('c', 'VORONOI' if kind == 'coral' else 'CLOUDS'); tx.noise_scale = .35 if kind == 'coral' else .9
    dm = o.modifiers.new('d', 'DISPLACE'); dm.texture = tx; dm.strength = r * (.9 if kind == 'coral' else .5)
    mm, nt, b = newmat('m'); b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = .7 if kind == 'coral' else .95
    if kind == 'coral': b.inputs['Subsurface Weight'].default_value = .3
    caustic(nt, b, .3); o.data.materials.append(mm); bpy.ops.object.shade_smooth(); return o
for loc, r, col in [((-3.0, 1.8, .15), .5, (.85, .25, .35)), ((-3.6, 2.4, .1), .35, (.9, .5, .15)), ((3.2, -1.2, .2), .6, (.75, .3, .6)), ((3.8, -.5, .1), .35, (.9, .8, .3)), ((2.6, 2.6, .12), .4, (.9, .35, .25)), ((-2.4, -2.4, .12), .45, (.55, .75, .35))]: blob(loc, r, col)
for loc, r in [((-4.2, -1.0, .1), .9), ((4.4, 1.6, .1), 1.1), ((0, 5.2, .1), 1.4), ((-1.5, 3.8, 0), .8)]: blob(loc, r, (.32, .3, .27), 'rock')
# ---------- seaweed (waving blades) ----------
sm, nt, b = newmat('weed'); b.inputs['Base Color'].default_value = (.08, .35, .12, 1); b.inputs['Roughness'].default_value = .5; b.inputs['Subsurface Weight'].default_value = .4; caustic(nt, b, .2)
for i in range(46):
    ang = random.uniform(0, 6.28); rr = random.uniform(2.2, 5)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(rr * math.cos(ang), rr * math.sin(ang), 0), rotation=(math.pi / 2, 0, random.uniform(0, 6.28))); o = bpy.context.object
    o.scale = (.06, random.uniform(.5, 1.5), 1); o.location.z = o.scale[1] * .5
    sb = o.modifiers.new('s', 'SUBSURF'); sb.subdivision_type = 'SIMPLE'; sb.levels = 3; sb.render_levels = 3
    wv = o.modifiers.new('w', 'WAVE'); wv.use_x = True; wv.use_y = False; wv.height = .08; wv.width = .6; wv.narrowness = 1.5; wv.speed = .06; wv.time_offset = random.uniform(0, 50); wv.start_position_y = 0
    o.data.materials.append(sm)
# ---------- fish school ----------
fm, nt, b = newmat('fish'); b.inputs['Base Color'].default_value = (.85, .75, .35, 1); b.inputs['Metallic'].default_value = .6; b.inputs['Roughness'].default_value = .25
def fish(phase, rad, zc, spd):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.5, segments=16, ring_count=10); body = bpy.context.object; body.scale = (1, .28, .45)
    bpy.ops.mesh.primitive_cone_add(radius1=.32, depth=.6, location=(-.65, 0, 0), rotation=(0, math.radians(-90), 0)); tail = bpy.context.object; tail.scale = (1, 1, .25)
    for o in (body, tail): o.data.materials.append(fm)
    bpy.ops.object.empty_add(); par = bpy.context.object; body.parent = par; tail.parent = par; tail.matrix_parent_inverse = body.matrix_parent_inverse
    par.scale = (.16, .16, .16)
    for f in range(1, 74, 6):
        t = phase + f * spd; par.location = (rad * math.cos(t) + 1.0, rad * math.sin(t) - 2.0, zc + .25 * math.sin(t * 3)); par.rotation_euler = (0, 0, t + math.pi / 2)
        par.keyframe_insert('location', frame=f); par.keyframe_insert('rotation_euler', frame=f)
    return par
for i in range(18): fish(random.uniform(0, 6.28), random.uniform(2.3, 3.6), random.uniform(1.1, 2.4), .02 + random.uniform(-.003, .003))
# ---------- marine snow (particles) ----------
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -1.5, 1.6)); em = bpy.context.object; em.scale = (9, 9, 3.4); em.hide_render = False
ps = em.modifiers.new('snow', 'PARTICLE_SYSTEM').particle_system; st = ps.settings; st.count = 5000; st.frame_start = -100; st.frame_end = 1; st.lifetime = 400; st.emit_from = 'VOLUME'
st.normal_factor = 0; st.effector_weights.gravity = 0; st.brownian_factor = .03; st.render_type = 'OBJECT'; em.show_instancer_for_render = False
bpy.ops.mesh.primitive_ico_sphere_add(radius=.008, subdivisions=1, location=(0, 0, -50)); gr = bpy.context.object; gm_, nt, b = newmat('snow'); b.inputs['Base Color'].default_value = (.9, .95, .9, 1); b.inputs['Emission Color'].default_value = (.9, 1, 1, 1); b.inputs['Emission Strength'].default_value = .4; gr.data.materials.append(gm_)
st.instance_object = gr; st.particle_size = 1; st.size_random = .9
# ---------- light: sun from the surface + camera ----------
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(18), math.radians(8), math.radians(30))); sun = bpy.context.object; sun.data.energy = 9; sun.data.color = (.85, 1, 1); sun.data.angle = .012
bpy.ops.object.empty_add(location=(0, 0, .55)); tgt = bpy.context.object
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 28; cam.data.clip_end = 300; cam.data.dof.use_dof = True; cam.data.dof.focus_object = tgt; cam.data.dof.aperture_fstop = 2.8
c = cam.constraints.new('TRACK_TO'); c.target = tgt; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
for f, p in [(1, (-1.6, -6.4, 1.5)), (72, (-.6, -3.9, 1.05))]: cam.location = p; cam.keyframe_insert('location', frame=f)
sc.render.image_settings.file_format = 'PNG'; os.makedirs(a.out, exist_ok=True)
t0 = time.time()
for f in range(1, f0): sc.frame_set(f)
for f in range(f0, f1 + 1, a.step):
    sc.frame_set(f); sc.render.filepath = os.path.join(a.out, f'f{f:04d}.png'); bpy.ops.render.render(write_still=True)
    if (f - f0) % 10 == 0: print('frame', f, round(time.time() - t0), 's', flush=True)
print('done', round(time.time() - t0), 's')

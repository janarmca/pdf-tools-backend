# Procedural 3D "Chandrayaan lander touches down" shot for the Reels. Original, code-made (no downloaded models), free (Blender).
# Run:  python3 lander_scene.py [--frames 1-240] [--res 540x960] [--samples 16] [--out frames]   (needs `pip install bpy`)
import bpy, math, sys, os, time, argparse
ap = argparse.ArgumentParser(); ap.add_argument('--frames', default='1-240'); ap.add_argument('--res', default='540x960'); ap.add_argument('--samples', type=int, default=16)
ap.add_argument('--out', default='frames'); ap.add_argument('--step', type=int, default=1)
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
f0, f1 = [int(x) for x in a.frames.split('-')]; W, H = [int(x) for x in a.res.split('x')]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = a.samples; sc.cycles.use_denoising = True
sc.cycles.device = 'CPU'
try:  # use the GPU when there is one (Kaggle T4)
    pr = bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX', 'CUDA'):
        try:
            pr.compute_device_type = t; pr.get_devices()
            gpus = [d for d in pr.devices if d.type != 'CPU']
            if gpus:
                for d in pr.devices: d.use = d.type != 'CPU'
                sc.cycles.device = 'GPU'; print('GPU:', t, [d.name for d in gpus]); break
        except Exception as e: print('no', t, e)
except Exception as e: print('GPU setup skipped', e)
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.fps = 24; sc.frame_start, sc.frame_end = 1, 240
def mat(name, col, rough=.6, metal=0, emit=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    return m
# ---- space: black sky with many small stars (noise -> hard threshold) ----
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; nt = w.node_tree; nt.nodes.clear()
tc = nt.nodes.new('ShaderNodeTexCoord'); nz = nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 900; nz.inputs['Detail'].default_value = 0
cr = nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = .74; cr.color_ramp.elements[1].position = .76
bg = nt.nodes.new('ShaderNodeBackground'); bg.inputs['Strength'].default_value = 3; out = nt.nodes.new('ShaderNodeOutputWorld')
nt.links.new(tc.outputs['Generated'], nz.inputs['Vector']); nt.links.new(nz.outputs['Fac'], cr.inputs['Fac']); nt.links.new(cr.outputs['Color'], bg.inputs['Color']); nt.links.new(bg.outputs['Background'], out.inputs['Surface'])
# ---- moon ground: big soft hills + crater bowls (voronoi) ----
bpy.ops.mesh.primitive_plane_add(size=300, location=(0, 0, 0)); g = bpy.context.object
s = g.modifiers.new('s', 'SUBSURF'); s.subdivision_type = 'SIMPLE'; s.levels = 6; s.render_levels = 6
t1 = bpy.data.textures.new('hills', 'CLOUDS'); t1.noise_scale = 7; t1.noise_depth = 4
d1 = g.modifiers.new('d1', 'DISPLACE'); d1.texture = t1; d1.strength = 3.0; d1.mid_level = .5
t2 = bpy.data.textures.new('craters', 'VORONOI'); t2.noise_scale = 11; t2.distance_metric = 'DISTANCE'
d2 = g.modifiers.new('d2', 'DISPLACE'); d2.texture = t2; d2.strength = -2.2; d2.mid_level = .25
g.data.materials.append(mat('moon', (.43, .41, .38), .96)); bpy.ops.object.shade_smooth()
# flat landing pad so the lander stands level
bpy.ops.mesh.primitive_cylinder_add(radius=7, depth=.6, location=(0, 0, -.1), vertices=48); pad = bpy.context.object; pad.data.materials.append(mat('pad', (.40, .38, .35), .98)); bpy.ops.object.shade_smooth()
# ---- lander ----
bpy.ops.object.empty_add(location=(0, 0, 40)); L = bpy.context.object; L.name = 'lander'
gold = mat('gold', (.85, .62, .15), .25, .9); sil = mat('sil', (.75, .78, .82), .3, .8); blue = mat('pv', (.05, .12, .35), .2, .5)
def part(prim, loc, scale, m, rot=(0, 0, 0), **kw):
    getattr(bpy.ops.mesh, prim)(location=loc, rotation=rot, **kw); o = bpy.context.object; o.scale = scale; o.parent = L; o.data.materials.append(m); return o
part('primitive_cube_add', (0, 0, 1.6), (1.5, 1.5, .9), gold); part('primitive_cube_add', (0, 0, 2.8), (1.1, 1.1, .35), sil)
part('primitive_cube_add', (2.8, 0, 2.8), (1.3, .6, .05), blue); part('primitive_cube_add', (-2.8, 0, 2.8), (1.3, .6, .05), blue)
for sx in (1, -1):
    for sy in (1, -1):
        part('primitive_cylinder_add', (sx * 2.1, sy * 2.1, .6), (.09, .09, 1.5), sil, rot=(sy * .45, -sx * .45, 0), vertices=12)
        part('primitive_cylinder_add', (sx * 2.7, sy * 2.7, -.05), (.45, .45, .06), sil, vertices=16)
fl = part('primitive_cone_add', (0, 0, .2), (.9, .9, 2.2), mat('flame', (1, .55, .1), .5, 0, 25), rot=(math.pi, 0, 0), vertices=16)
# ---- earth (blue marble with white cloud noise) ----
bpy.ops.mesh.primitive_uv_sphere_add(radius=9, location=(-55, 120, 55), segments=48, ring_count=24); e = bpy.context.object; bpy.ops.object.shade_smooth()
em = bpy.data.materials.new('earth'); em.use_nodes = True; en = em.node_tree; b = en.nodes['Principled BSDF']; nz2 = en.nodes.new('ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 3
cr2 = en.nodes.new('ShaderNodeValToRGB'); cr2.color_ramp.elements[0].color = (.04, .22, .6, 1); cr2.color_ramp.elements[1].color = (.9, .95, 1, 1); cr2.color_ramp.elements[0].position = .45; cr2.color_ramp.elements[1].position = .62
en.links.new(nz2.outputs['Fac'], cr2.inputs['Fac']); en.links.new(cr2.outputs['Color'], b.inputs['Base Color']); en.links.new(cr2.outputs['Color'], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = .5
e.data.materials.append(em)
# ---- light + camera ----
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(78), 0, math.radians(35))); sun = bpy.context.object; sun.data.energy = 5; sun.data.angle = .01
bpy.ops.object.light_add(type='POINT', location=(0, 0, 3)); fp = bpy.context.object; fp.data.energy = 4000; fp.data.color = (1, .6, .25); fp.parent = L  # flame glow on the ground
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 35
c = cam.constraints.new('TRACK_TO'); c.target = L; c.track_axis = 'TRACK_NEGATIVE_Z'; c.up_axis = 'UP_Y'
for f, z in [(1, 40), (150, 8), (215, 1.45), (240, 1.45)]: L.location = (0, 0, z); L.keyframe_insert('location', frame=f)
for f, k in [(1, 1), (190, 1), (215, .03), (216, .001)]: fl.scale = (.9 * k, .9 * k, 2.2 * k); fl.keyframe_insert('scale', frame=f)
for f, p in [(1, (14, -26, 6)), (120, (11, -20, 5)), (240, (6, -12, 2.2))]: cam.location = p; cam.keyframe_insert('location', frame=f)
for f, k in [(1, 1), (215, 1), (222, 0)]: fp.data.energy = 4000 * k; fp.data.keyframe_insert('energy', frame=f)
sc.render.image_settings.file_format = 'PNG'; os.makedirs(a.out, exist_ok=True)
t0 = time.time()
for f in range(f0, f1 + 1, a.step):
    sc.frame_set(f); sc.render.filepath = os.path.join(a.out, f'f{f:04d}.png'); bpy.ops.render.render(write_still=True)
    if (f - f0) % 10 == 0: print('frame', f, round(time.time() - t0), 's', flush=True)
print('done', round(time.time() - t0), 's')

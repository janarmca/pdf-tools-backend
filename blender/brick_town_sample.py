# Style sample "Brick Town" (toy-brick look, like the reference Reel): a raincoat child walking on a brick baseplate. Pure Blender primitives, no downloads.
# python3 brick_town_sample.py [--frames 72] [--res 540x960] [--samples 24] [--out frames]
import bpy, math, sys, os, argparse
ap = argparse.ArgumentParser(); ap.add_argument('--frames', type=int, default=72); ap.add_argument('--res', default='540x960'); ap.add_argument('--samples', type=int, default=24); ap.add_argument('--out', default='frames')
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]); NF = a.frames; W, H = [int(x) for x in a.res.split('x')]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
sc.render.engine = 'CYCLES'; sc.cycles.samples = a.samples; sc.cycles.use_denoising = True; sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.fps = 24; sc.frame_end = NF
sc.view_settings.view_transform = 'AgX'
def mat(name, col, rough=.25, spec=.5, emit=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    if emit: b.inputs['Emission Color'].default_value = (*col, 1); b.inputs['Emission Strength'].default_value = emit
    return m
def bev(o, w=.03): m = o.modifiers.new('b', 'BEVEL'); m.width = w; m.segments = 3; return o
def cube(loc, size, m, bevel=.03):
    bpy.ops.mesh.primitive_cube_add(location=loc); o = bpy.context.object; o.scale = size; o.data.materials.append(m); bev(o, bevel); bpy.ops.object.shade_smooth(); return o
def cyl(loc, r, d, m, v=24, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(location=loc, radius=r, depth=d, vertices=v, rotation=rot); o = bpy.context.object; o.data.materials.append(m); bev(o, .02); bpy.ops.object.shade_smooth(); return o
def sph(loc, r, m, sc_=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(location=loc, radius=r, segments=32, ring_count=16); o = bpy.context.object; o.scale = sc_; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
BLUE, WHITE, GREEN, DGREEN = mat('blue', (.36, .62, .85), .3), mat('white', (.95, .95, .92), .3), mat('green', (.15, .5, .18), .3), mat('dgreen', (.07, .33, .1), .3)
RED, YEL, SKIN, NAVY, BROWN, CAR, WATER = mat('red', (.8, .05, .05), .2), mat('yel', (.95, .75, .05), .2), mat('skin', (.9, .68, .5), .3), mat('navy', (.08, .12, .3), .3), mat('brown', (.25, .13, .06), .4), mat('car', (.15, .4, .75), .15), mat('water', (.25, .55, .8), .03)
# baseplate with studs (array of one stud)
base = cube((0, 0, -.25), (14, 3, .25), BLUE, .06)
stud = cyl((-13.5, -2.5, .05), .22, .12, BLUE, 16); a1 = stud.modifiers.new('x', 'ARRAY'); a1.count = 28; a1.relative_offset_displace = (2.2, 0, 0); a2 = stud.modifiers.new('y', 'ARRAY'); a2.count = 6; a2.relative_offset_displace = (0, 2.2, 0)
# wall behind (blue studded back plate)
back = cube((0, 3.2, 4), (14, .25, 4.2), BLUE, .06)
# green lawn strip + white picket fence
cube((0, .8, .05), (14, 1.0, .08), GREEN, .04)
for i in range(-13, 14): cube((i * 1.0, 1.6, .75), (.22, .08, .75), WHITE, .03)
cube((0, 1.6, .5), (14, .06, .08), WHITE, .02); cube((0, 1.6, 1.0), (14, .06, .08), WHITE, .02)
# trees
for x in (-8, -3.5, 5, 9.5):
    cyl((x, 2.4, .8), .22, 1.6, BROWN, 12); sph((x, 2.4, 2.4), 1.05, DGREEN if x < 0 else GREEN); sph((x + .6, 2.4, 2.9), .7, GREEN)
# clouds
for x, z in ((-6, 7), (4, 6.2), (9, 7.3)):
    for dx, r in ((0, .9), (.9, 1.1), (1.9, .85), (1.0, .8)): sph((x + dx, 3.0, z + (.35 if dx == 1.0 else 0)), r, WHITE, (1, .8, .6))
# puddle + toy car
cube((1.0, -1.4, .04), (2.6, .9, .03), WATER, .04)
car = cube((-4.2, -1.3, .45), (.75, .42, .3), CAR, .1); cube((-4.3, -1.3, .8), (.42, .36, .24), CAR, .1); cyl((-4.7, -1.7, .2), .2, .12, NAVY, 16, (math.pi / 2, 0, 0)); cyl((-3.7, -1.7, .2), .2, .12, NAVY, 16, (math.pi / 2, 0, 0))
# the child (raincoat girl): pivot empty walks along +x, legs swing
bpy.ops.object.empty_add(location=(-7, -1.0, 0)); kid = bpy.context.object
def part(o): o.parent = kid; return o
def leg(x):
    bpy.ops.object.empty_add(location=(x, 0, .9)); p = bpy.context.object; p.parent = kid
    l = cube((x, 0, .45), (.17, .2, .45), NAVY, .04); l.parent = p; l.location = (0, 0, -.45); bt = cube((x, .05, .12), (.2, .28, .13), YEL, .05); bt.parent = p; bt.location = (0, .05, -.78)
    return p
L1, L2 = leg(-.2), leg(.2)
part(cube((0, 0, 1.45), (.45, .3, .55), RED, .08)); part(sph((0, 0, 2.25), .42, SKIN)); hood = part(sph((0, -.02, 2.3), .5, RED, (1, 1.05, 1.02)))
part(sph((.14, -.36, 2.28), .05, NAVY)); part(sph((-.14, -.36, 2.28), .05, NAVY)); part(cube((.52, 0, 1.5), (.13, .13, .42), RED, .05)); part(cube((-.52, 0, 1.5), (.13, .13, .42), RED, .05))
kid.rotation_euler = (0, 0, math.radians(90))
for f in range(1, NF + 1):
    t = (f - 1) / 24; kid.location = (-7 + t * 3.2, -1.0, abs(math.sin(t * 6)) * .05); kid.keyframe_insert('location', frame=f); ang = math.sin(t * 6) * .6
    L1.rotation_euler = (0, ang, 0); L2.rotation_euler = (0, -ang, 0); L1.keyframe_insert('rotation_euler', frame=f); L2.keyframe_insert('rotation_euler', frame=f)
# rain drops (blue bricks) falling, looping
import random; random.seed(3); drops = []
for i in range(90):
    d = cube((random.uniform(-9, 9), random.uniform(-2.4, 2.4), 0), (.05, .05, .2), mat('d%d' % i, (.55, .8, 1), .1) if i < 1 else BLUE, .02); x0 = random.uniform(-10, 10); y0 = random.uniform(-2.4, 2.2); ph = random.uniform(0, 1)
    for f in range(1, NF + 1): z = 8 - ((f / 14 + ph) % 1) * 8.4; d.location = (x0 - (f / 14 + ph) % 1 * .5, y0, z); d.keyframe_insert('location', frame=f)
# lights + camera
bpy.ops.object.light_add(type='AREA', location=(-4, -6, 9)); s = bpy.context.object; s.data.energy = 900; s.data.size = 8
bpy.ops.object.light_add(type='AREA', location=(6, -5, 4)); s2 = bpy.context.object; s2.data.energy = 250; s2.data.size = 6; s2.data.color = (1, .9, .8)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs['Color'].default_value = (.75, .85, .95, 1); w.node_tree.nodes['Background'].inputs['Strength'].default_value = .6
bpy.ops.object.empty_add(location=(-2, 0, 1.7)); tg = bpy.context.object
bpy.ops.object.camera_add(location=(-2, -9, 2.4)); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 50; cam.data.dof.use_dof = True; cam.data.dof.focus_object = tg; cam.data.dof.aperture_fstop = 3.5
tc = cam.constraints.new('TRACK_TO'); tc.target = tg; tc.track_axis = 'TRACK_NEGATIVE_Z'; tc.up_axis = 'UP_Y'
for f in (1, NF): tg.location = (-7 + (f - 1) / 24 * 3.2 + 0.0, 0, 1.5); tg.keyframe_insert('location', frame=f); cam.location = (-7 + (f - 1) / 24 * 3.2 + 0.0, -7.5, 2.0); cam.keyframe_insert('location', frame=f)
sc.render.image_settings.file_format = 'PNG'; os.makedirs(a.out, exist_ok=True)
import sys as _s
ONLY = [int(x) for x in os.environ.get('ONLY', '').split(',') if x]
for f in (ONLY or range(1, NF + 1)):
    sc.frame_set(f); sc.render.filepath = os.path.join(a.out, f'f{f:04d}.png'); bpy.ops.render.render(write_still=True)
print('done')

# Cinematic 3D film "ஒரு மாலை… ஒரு தனி மரம்" (lightning safety). 7 shots, all procedural (no downloaded models). Blender Cycles.
# Run one shot:  python3 storm_film.py --shot 3 [--frames 1-216] [--res 720x1280] [--samples 48] [--out frames]
# Shot lengths (24 fps): see SHOTS. Needs `pip install bpy`.
import bpy, math, sys, os, time, argparse, random
SHOTS = {1: 192, 2: 168, 3: 216, 4: 216, 5: 192, 6: 192, 7: 144}
ap = argparse.ArgumentParser(); ap.add_argument('--shot', type=int, default=1); ap.add_argument('--frames', default=''); ap.add_argument('--res', default='540x960'); ap.add_argument('--samples', type=int, default=32)
ap.add_argument('--out', default='frames'); ap.add_argument('--step', type=int, default=1)
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:])
SH = a.shot; NF = SHOTS[SH]; f0, f1 = [int(x) for x in a.frames.split('-')] if a.frames else (1, NF); W, H = [int(x) for x in a.res.split('x')]
random.seed(11)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = a.samples; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.render.use_persistent_data = True; sc.cycles.max_bounces = 6; sc.cycles.volume_bounces = 2; sc.cycles.volume_step_rate = 2.0; sc.cycles.volume_max_steps = 256
sc.render.use_motion_blur = True; sc.render.motion_blur_shutter = .4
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
sc.render.resolution_x, sc.render.resolution_y = W, H; sc.render.fps = 24; sc.frame_start, sc.frame_end = 1, NF
N = lambda n, t: n.new(t)
RADS = math.radians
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
def kf(obj, path, frame, value, idx=-1):
    if idx < 0: setattr(obj, path, value)
    else: getattr(obj, path)[idx] = value
    obj.keyframe_insert(path, frame=frame, index=idx)
# ============== SKY (physical Nishita sky) ==============
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; wt = w.node_tree; wt.nodes.clear()
sky = N(wt.nodes, 'ShaderNodeTexSky'); sky.sky_type = 'MULTIPLE_SCATTERING'; sky.sun_elevation = RADS({1: 3, 2: 5, 3: 6, 4: 3, 5: 4, 6: 6, 7: 7}[SH]); sky.sun_rotation = RADS(200); sky.air_density = 1.2
bg = N(wt.nodes, 'ShaderNodeBackground'); bg.inputs['Strength'].default_value = {1: .45, 2: .2, 3: .12, 4: .07, 5: .1, 6: .4, 7: .6}[SH]
wo = N(wt.nodes, 'ShaderNodeOutputWorld'); wt.links.new(sky.outputs['Color'], bg.inputs['Color']); wt.links.new(bg.outputs[0], wo.inputs['Surface'])
# ============== CLOUD DECK (volume) ==============
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 90)); cl = bpy.context.object; cl.scale = (900, 900, 70)
cm, ct, _ = newmat('cloud'); [ct.nodes.remove(n_) for n_ in list(ct.nodes) if n_.type != 'OUTPUT_MATERIAL']
tcn = N(ct.nodes, 'ShaderNodeTexCoord'); nz = N(ct.nodes, 'ShaderNodeTexNoise'); nz.noise_dimensions = '4D'; nz.inputs['Scale'].default_value = .012; nz.inputs['Detail'].default_value = 9; nz.inputs['Roughness'].default_value = .62
dr = nz.inputs['W'].driver_add('default_value').driver; dr.type = 'SCRIPTED'; dr.expression = 'frame / 400'
ramp = N(ct.nodes, 'ShaderNodeMapRange'); ramp.inputs['From Min'].default_value = .5; ramp.inputs['From Max'].default_value = .78; ramp.inputs['To Min'].default_value = 0; ramp.inputs['To Max'].default_value = 1
dens = N(ct.nodes, 'ShaderNodeMath'); dens.operation = 'MULTIPLY'; dens.inputs[1].default_value = .06
pv = N(ct.nodes, 'ShaderNodeVolumePrincipled'); pv.inputs['Color'].default_value = (.55, .57, .62, 1); pv.inputs['Anisotropy'].default_value = .35
cout = ct.nodes['Material Output']
ct.links.new(tcn.outputs['Object'], nz.inputs['Vector']); ct.links.new(nz.outputs['Fac'], ramp.inputs['Value']); ct.links.new(ramp.outputs['Result'], dens.inputs[0]); ct.links.new(dens.outputs[0], pv.inputs['Density']); ct.links.new(pv.outputs[0], cout.inputs['Volume'])
# storm builds shot by shot: lower "From Min" = more cloud
COVER = {1: (.62, .58), 2: (.5, .42), 3: (.44, .42), 4: (.42, .42), 5: (.42, .44), 6: (.46, .58), 7: (.6, .66)}[SH]
ramp.inputs['From Min'].default_value = COVER[0]; ramp.inputs['From Min'].keyframe_insert('default_value', frame=1); ramp.inputs['From Min'].default_value = COVER[1]; ramp.inputs['From Min'].keyframe_insert('default_value', frame=NF)
cl.data.materials.append(cm)
# ============== GROUND: wet paddy field with rows + puddles ==============
bpy.ops.mesh.primitive_plane_add(size=600); gr = bpy.context.object
m = gr.modifiers.new('s', 'SUBSURF'); m.subdivision_type = 'SIMPLE'; m.levels = 7; m.render_levels = 7
tx = bpy.data.textures.new('f', 'CLOUDS'); tx.noise_scale = 20; dd = gr.modifiers.new('d', 'DISPLACE'); dd.texture = tx; dd.strength = .35; dd.mid_level = .5
gm, gt, gb = newmat('field')
tcn = N(gt.nodes, 'ShaderNodeTexCoord'); wv = N(gt.nodes, 'ShaderNodeTexWave'); wv.wave_type = 'BANDS'; wv.bands_direction = 'X'; wv.inputs['Scale'].default_value = 5; wv.inputs['Distortion'].default_value = 2; wv.inputs['Detail'].default_value = 3
nz2 = N(gt.nodes, 'ShaderNodeTexNoise'); nz2.inputs['Scale'].default_value = 60; nz2.inputs['Detail'].default_value = 10
cr = N(gt.nodes, 'ShaderNodeValToRGB'); cr.color_ramp.elements[0].color = (.04, .16, .03, 1); cr.color_ramp.elements[1].color = (.22, .5, .1, 1)
mx = N(gt.nodes, 'ShaderNodeMath'); mx.operation = 'ADD'; gt.links.new(tcn.outputs['Object'], wv.inputs['Vector']); gt.links.new(tcn.outputs['Object'], nz2.inputs['Vector'])
gt.links.new(wv.outputs['Fac'], mx.inputs[0]); gt.links.new(nz2.outputs['Fac'], mx.inputs[1]); mm = N(gt.nodes, 'ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = .5; gt.links.new(mx.outputs[0], mm.inputs[0]); gt.links.new(mm.outputs[0], cr.inputs['Fac']); gt.links.new(cr.outputs['Color'], gb.inputs['Base Color'])
pn = N(gt.nodes, 'ShaderNodeTexNoise'); pn.inputs['Scale'].default_value = .06; pn.inputs['Detail'].default_value = 2; gt.links.new(tcn.outputs['Object'], pn.inputs['Vector'])
pr_ = N(gt.nodes, 'ShaderNodeMapRange'); pr_.inputs['From Min'].default_value = .5; pr_.inputs['From Max'].default_value = .62; pr_.inputs['To Min'].default_value = {1: .55, 2: .5, 3: .35, 4: .3, 5: .12, 6: .1, 7: .06}[SH]; pr_.inputs['To Max'].default_value = .02  # wet -> shiny puddles in the storm
gt.links.new(pn.outputs['Fac'], pr_.inputs['Value']); gt.links.new(pr_.outputs['Result'], gb.inputs['Roughness'])
bpb = N(gt.nodes, 'ShaderNodeBump'); bpb.inputs['Strength'].default_value = .5; bpb.inputs['Distance'].default_value = .05; gt.links.new(nz2.outputs['Fac'], bpb.inputs['Height']); gt.links.new(bpb.outputs['Normal'], gb.inputs['Normal'])
_ph = ph_material('grass', .3, 1.0, 'ph_grass') if 'ph_material' in globals() else None
if _ph: gm = _ph[0]
gr.data.materials.append(gm); bpy.ops.object.shade_smooth()
# ============== PALM TREE (lone, tall) ==============
PALM_H = 11.0
mb, bt, bb = newmat('bark'); bb.inputs['Roughness'].default_value = .9
bn = N(bt.nodes, 'ShaderNodeTexNoise'); bn.inputs['Scale'].default_value = 6; bn.inputs['Detail'].default_value = 8; bw = N(bt.nodes, 'ShaderNodeTexWave'); bw.wave_type = 'BANDS'; bw.bands_direction = 'Z'; bw.inputs['Scale'].default_value = 4; bw.inputs['Distortion'].default_value = 3
bc = N(bt.nodes, 'ShaderNodeTexCoord'); bt.links.new(bc.outputs['Object'], bn.inputs['Vector']); bt.links.new(bc.outputs['Object'], bw.inputs['Vector'])
bcr = N(bt.nodes, 'ShaderNodeValToRGB'); bcr.color_ramp.elements[0].color = (.07, .045, .03, 1); bcr.color_ramp.elements[1].color = (.3, .2, .12, 1); bt.links.new(bw.outputs['Fac'], bcr.inputs['Fac']); bt.links.new(bcr.outputs['Color'], bb.inputs['Base Color'])
bbp = N(bt.nodes, 'ShaderNodeBump'); bbp.inputs['Strength'].default_value = .9; bbp.inputs['Distance'].default_value = .06; bt.links.new(bw.outputs['Fac'], bbp.inputs['Height']); bt.links.new(bbp.outputs['Normal'], bb.inputs['Normal'])
bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=.55, radius2=.22, depth=PALM_H, location=(0, 0, PALM_H / 2)); trunk = bpy.context.object; trunk.data.materials.append(mb)
bpy.ops.object.shade_smooth()
mf, ft, fb = newmat('frond'); fb.inputs['Base Color'].default_value = (.06, .22, .05, 1); fb.inputs['Roughness'].default_value = .55; fb.inputs['Subsurface Weight'].default_value = .3
def frond(ang, length, droop, top):
    n = 14; verts = []; faces = []
    for i in range(n + 1):
        t = i / n; x = length * t; z = top[2] + length * (.55 * math.sin(t * 1.6) - droop * t * t); wd = .55 * math.sin(math.pi * min(1, t * 1.15) ** .7) + .02
        for sgn in (-1, 1): verts.append((top[0] + x * math.cos(ang) - sgn * wd * math.sin(ang), top[1] + x * math.sin(ang) + sgn * wd * math.cos(ang), z + sgn * wd * .25))
    for i in range(n): faces.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    me = bpy.data.meshes.new('fr'); me.from_pydata(verts, [], faces); o = bpy.data.objects.new('fr', me); bpy.context.collection.objects.link(o); o.data.materials.append(mf)
    sol = o.modifiers.new('so', 'SOLIDIFY'); sol.thickness = .02; return o
TOP = (0.45, 0, PALM_H)
fronds = [frond(i * math.pi * 2 / 14 + random.uniform(-.1, .1), random.uniform(4.2, 5.2), random.uniform(.5, 1.1), TOP) for i in range(14)]
for i in range(6):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.16, location=(TOP[0] + random.uniform(-.2, .2), random.uniform(-.2, .2), PALM_H - .25 - random.uniform(0, .2))); c = bpy.context.object; c.data.materials.append(mb)
# wind sway for the whole crown (small)
for o in fronds:
    o.rotation_mode = 'XYZ'
# ============== STONE HOUSE with warm window ==============
HX, HY = (-9, 26) if SH == 5 else ((-40, 70) if SH == 6 else (-14, 30))
ms, st_, sb = newmat('stone'); sb.inputs['Roughness'].default_value = .9
sn = N(st_.nodes, 'ShaderNodeTexNoise'); sn.inputs['Scale'].default_value = 8; sn.inputs['Detail'].default_value = 8; sv = N(st_.nodes, 'ShaderNodeTexVoronoi'); sv.inputs['Scale'].default_value = 6; sv.feature = 'F1'
sc_ = N(st_.nodes, 'ShaderNodeTexCoord'); st_.links.new(sc_.outputs['Object'], sn.inputs['Vector']); st_.links.new(sc_.outputs['Object'], sv.inputs['Vector']); scr = N(st_.nodes, 'ShaderNodeValToRGB'); scr.color_ramp.elements[0].color = (.18, .15, .12, 1); scr.color_ramp.elements[1].color = (.5, .45, .38, 1)
st_.links.new(sn.outputs['Fac'], scr.inputs['Fac']); st_.links.new(scr.outputs['Color'], sb.inputs['Base Color']); sbp = N(st_.nodes, 'ShaderNodeBump'); sbp.inputs['Strength'].default_value = .9; st_.links.new(sv.outputs['Distance'], sbp.inputs['Height']); st_.links.new(sbp.outputs['Normal'], sb.inputs['Normal'])
_ph = ph_material('brick', 1.2, .5, 'ph_wall') if 'ph_material' in globals() else None
if _ph: ms = _ph[0]
def box(loc, size, mat, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot); o = bpy.context.object; o.scale = size; o.data.materials.append(mat); return o
box((HX, HY, 1.5), (3.2, 2.4, 1.5), ms)
mr, rt, rb = newmat('roof'); rb.inputs['Base Color'].default_value = (.32, .12, .07, 1); rb.inputs['Roughness'].default_value = .75
rn = N(rt.nodes, 'ShaderNodeTexWave'); rn.wave_type = 'BANDS'; rn.bands_direction = 'Y'; rn.inputs['Scale'].default_value = 40; rc2 = N(rt.nodes, 'ShaderNodeTexCoord'); rt.links.new(rc2.outputs['Object'], rn.inputs['Vector']); rbp = N(rt.nodes, 'ShaderNodeBump'); rt.links.new(rn.outputs['Fac'], rbp.inputs['Height']); rt.links.new(rbp.outputs['Normal'], rb.inputs['Normal'])
box((HX, HY - 1.2, 3.55), (3.5, 1.5, .09), mr, (RADS(-28), 0, 0)); box((HX, HY + 1.2, 3.55), (3.5, 1.5, .09), mr, (RADS(28), 0, 0))
bpy.ops.mesh.primitive_plane_add(size=1, location=(HX + 1.2, HY - 2.42, 1.8), rotation=(math.pi / 2, 0, 0)); win = bpy.context.object; win.scale = (.55, .5, 1)
wm_, wnt, wb = newmat('window'); wb.inputs['Base Color'].default_value = (1, .7, .3, 1); wb.inputs['Emission Color'].default_value = (1, .62, .2, 1); wb.inputs['Emission Strength'].default_value = 14; win.data.materials.append(wm_)
box((HX - .8, HY - 2.43, 1.0), (.5, .02, 1.0), mb)  # door
bpy.ops.object.light_add(type='POINT', location=(HX + 1.2, HY - 3.2, 1.8)); wl = bpy.context.object; wl.data.energy = 600; wl.data.color = (1, .65, .3); wl.data.shadow_soft_size = .3
# ============== CLOCK on a post (shot 6) ==============
CX, CY = 2.6, 8.0
bpy.ops.mesh.primitive_cylinder_add(radius=.07, depth=2.6, location=(CX, CY, 1.3)); post = bpy.context.object; post.data.materials.append(mb)
bpy.ops.mesh.primitive_cylinder_add(radius=.62, depth=.1, location=(CX, CY - .08, 2.55), rotation=(math.pi / 2, 0, 0), vertices=48); face = bpy.context.object
fm, fnt, fbs = newmat('clockface'); fbs.inputs['Base Color'].default_value = (.95, .93, .86, 1); fbs.inputs['Roughness'].default_value = .4; face.data.materials.append(fm)
gld = bpy.data.materials.new('gold'); gld.use_nodes = True; gb_ = gld.node_tree.nodes['Principled BSDF']; gb_.inputs['Base Color'].default_value = (.9, .62, .15, 1); gb_.inputs['Metallic'].default_value = 1; gb_.inputs['Roughness'].default_value = .22; gb_.inputs['Emission Color'].default_value = (.9, .6, .12, 1); gb_.inputs['Emission Strength'].default_value = .6
bpy.ops.mesh.primitive_torus_add(location=(CX, CY - .12, 2.55), rotation=(math.pi / 2, 0, 0), major_radius=.63, minor_radius=.05); rim = bpy.context.object; rim.data.materials.append(gld)
def hand(length, thick):
    bpy.ops.object.empty_add(location=(CX, CY - .16, 2.55)); piv = bpy.context.object
    bpy.ops.mesh.primitive_cube_add(location=(0, 0, length / 2 - .04)); h = bpy.context.object; h.scale = (thick, .012, length / 2); h.parent = piv; h.data.materials.append(mb); return piv
hmin, hhr = hand(.52, .018), hand(.34, .03)
ticks = []
for k in range(12):
    ang = k * math.pi / 6; bpy.ops.mesh.primitive_cube_add(location=(CX + .52 * math.sin(ang), CY - .15, 2.55 + .52 * math.cos(ang))); tk = bpy.context.object; tk.scale = (.012, .01, .05 if k % 3 == 0 else .03); tk.rotation_euler = (0, -ang, 0); tk.data.materials.append(mb); ticks.append(tk)
# ============== 3D END TEXT (shot 7) ==============
bpy.ops.object.text_add(location=(0, 0, 0)); tx3 = bpy.context.object; tx3.data.body = 'pdftoolsindia.com'; tx3.data.align_x = 'CENTER'; tx3.data.extrude = .06; tx3.data.bevel_depth = .012; tx3.data.size = .4
tx3.location = (0, 12, 1.4); tx3.rotation_euler = (math.pi / 2, 0, 0); tx3.data.materials.append(gld)
# numbers for the 30-count (shot 4)
bpy.ops.object.text_add(location=(0, 0, 0)); num = bpy.context.object; num.data.body = '1'; num.data.align_x = 'CENTER'; num.data.extrude = .04; num.data.size = 1.2; num.rotation_euler = (math.pi / 2, 0, 0)
nm_, nnt, nb = newmat('num'); nb.inputs['Base Color'].default_value = (1, .75, .2, 1); nb.inputs['Emission Color'].default_value = (1, .7, .15, 1); nb.inputs['Emission Strength'].default_value = 8; num.data.materials.append(nm_)
# hide per shot
def show(o, v): o.hide_render = not v; o.hide_viewport = not v
for o in (tx3,): show(o, SH == 7)
show(num, SH == 4)
for o in [post, face, rim, hmin, hhr] + ticks: show(o, SH == 6)
# ============== LIGHTNING ==============
bm_, bnt, bbs = newmat('bolt'); [bnt.nodes.remove(n_) for n_ in list(bnt.nodes) if n_.type != 'OUTPUT_MATERIAL']
em_ = N(bnt.nodes, 'ShaderNodeEmission'); em_.inputs['Color'].default_value = (.75, .85, 1, 1); em_.inputs['Strength'].default_value = 400; bnt.links.new(em_.outputs[0], bnt.nodes['Material Output'].inputs['Surface'])
def bolt_path(p0, p1, depth=6, jag=.25):
    pts = [p0, p1]
    for d in range(depth):
        nxt = [pts[0]]
        for i in range(len(pts) - 1):
            a_, b_ = pts[i], pts[i + 1]; mid = tuple((a_[k] + b_[k]) / 2 for k in range(3)); L = math.dist(a_, b_) * jag / (1 + d * .25)
            mid = (mid[0] + random.uniform(-L, L), mid[1] + random.uniform(-L, L) * .6, mid[2]); nxt += [mid, b_]
        pts = nxt
    return pts
def make_bolt(p0, p1, f_start, flashes, radius=.09, branches=5):
    cu = bpy.data.curves.new('bolt', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = radius; cu.bevel_resolution = 2; cu.use_fill_caps = True
    main = bolt_path(p0, p1); sp = cu.splines.new('POLY'); sp.points.add(len(main) - 1)
    for i, p in enumerate(main): sp.points[i].co = (*p, 1)
    for _ in range(branches):
        k = random.randint(len(main) // 6, len(main) * 3 // 4); st0 = main[k]; en = (st0[0] + random.uniform(-9, 9), st0[1] + random.uniform(-6, 6), max(p1[2] + 3, st0[2] - random.uniform(10, 26)))
        bp = bolt_path(st0, en, 5, .28); sp2 = cu.splines.new('POLY'); sp2.points.add(len(bp) - 1)
        for i, p in enumerate(bp): sp2.points[i].co = (*p, 1)
    o = bpy.data.objects.new('bolt', cu); bpy.context.collection.objects.link(o); o.data.materials.append(bm_); cu.bevel_factor_start = 0
    kf(cu, 'bevel_factor_end', f_start, 0.0); kf(cu, 'bevel_factor_end', f_start + 5, 1.0)  # the leader grows downward
    o.hide_render = True; o.keyframe_insert('hide_render', frame=f_start - 1)
    o.hide_render = False; o.keyframe_insert('hide_render', frame=f_start)
    bpy.ops.object.light_add(type='POINT', location=((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, p1[2] + (p0[2] - p1[2]) * .55)); L = bpy.context.object; L.data.shadow_soft_size = 3; L.data.color = (.7, .8, 1)
    for f_, e_ in [(f_start - 1, 0)] + flashes + [(flashes[-1][0] + 1, 0)]: L.data.energy = e_ * .05; L.data.keyframe_insert('energy', frame=f_)
    # return-stroke flicker: bolt visible only while its flash is on
    on_frames = [f_ for f_, e_ in flashes if e_ > 0]
    last = flashes[-1][0] + 1; o.hide_render = True; o.keyframe_insert('hide_render', frame=last)
    return o, L
def sun_flash(frames_energy):  # whole scene lit by the flash
    bpy.ops.object.light_add(type='AREA', location=(0, 0, 60)); A = bpy.context.object; A.data.size = 400; A.data.color = (.7, .8, 1); A.rotation_euler = (0, 0, 0)
    A.data.energy = 0; A.data.keyframe_insert('energy', frame=1)
    for f_, e_ in frames_energy: A.data.energy = e_ * .01; A.data.keyframe_insert('energy', frame=f_)
    return A
# ============== RAIN (particles with motion blur) ==============
def rain(count, cam_loc, from_frame=-60):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(cam_loc[0], cam_loc[1] + 14, 8)); e = bpy.context.object; e.scale = (36, 40, 1); e.location.z = 17; e.hide_render = False
    p = e.modifiers.new('rain', 'PARTICLE_SYSTEM').particle_system; s = p.settings; s.count = count; s.frame_start = from_frame; s.frame_end = NF; s.lifetime = 30; s.emit_from = 'FACE'; s.normal_factor = 0; s.object_align_factor = (0, 0, 0)
    s.effector_weights.gravity = 1.0; s.render_type = 'OBJECT'; e.show_instancer_for_render = False; s.use_rotations = True; s.rotation_mode = 'VEL'; s.particle_size = 1
    bpy.ops.mesh.primitive_cylinder_add(radius=.004, depth=.9, location=(0, 0, -80), rotation=(0, math.pi / 2, 0), vertices=6); d = bpy.context.object
    dm, dnt, db = newmat('drop'); db.inputs['Base Color'].default_value = (.85, .9, 1, 1); db.inputs['Alpha'].default_value = .45; db.inputs['Emission Color'].default_value = (.8, .9, 1, 1); db.inputs['Emission Strength'].default_value = .5; d.data.materials.append(dm); s.instance_object = d
    return e
# ============== SHOT SETUP ==============
bpy.ops.object.empty_add(location=(0, 0, 5)); tgt = bpy.context.object
bpy.ops.object.camera_add(); cam = bpy.context.object; sc.camera = cam; cam.data.lens = 32; cam.data.clip_end = 2000; cam.data.dof.use_dof = True; cam.data.dof.focus_object = tgt; cam.data.dof.aperture_fstop = 2.2
tr_ = cam.constraints.new('TRACK_TO'); tr_.target = tgt; tr_.track_axis = 'TRACK_NEGATIVE_Z'; tr_.up_axis = 'UP_Y'
def cam_path(points, tpoints):
    for f_, p in points: cam.location = p; cam.keyframe_insert('location', frame=f_)
    for f_, p in tpoints: tgt.location = p; tgt.keyframe_insert('location', frame=f_)
if SH == 1:    # golden hour, calm: slow dolly in front of the lone palm
    cam_path([(1, (-16, -22, 1.3)), (NF, (-5, -19, 1.7))], [(1, (0, 0, 7)), (NF, (0, 0, 8.5))])
elif SH == 2:  # clouds gather: low crane up, then the palm; far flash, first drizzle
    cam_path([(1, (6, -16, .8)), (NF, (3, -13, 3.5))], [(1, (-4, 40, 14)), (NF, (0, 0, 9))]); rain(2500, (3, -14, 2)); sun_flash([(88, 0), (89, 4e5), (92, 1e5), (94, 3e5), (99, 0)])
    make_bolt((-70, 120, 70), (-70, 120, 0), 88, [(89, 3e7), (91, 3e6), (93, 2.6e7), (96, 1e6)], .35)
elif SH == 3:  # THE STRIKE: bolt hits the palm top
    cam_path([(1, (11, -21, 1.8)), (NF, (8, -16, 3.2))], [(1, (0, 0, 8)), (NF, (0, 0, 9.5))]); rain(14000, (9, -18, 3))
    make_bolt((6, -3, 78), (TOP[0], TOP[1], PALM_H + .3), 96, [(97, 6e8), (99, 1e8), (101, 5e8), (104, 5e7), (107, 2e8), (110, 1e7), (113, 6e7), (116, 0)], .12, 7)
    sun_flash([(95, 0), (97, 6e5), (99, 8e4), (101, 5e5), (104, 5e4), (107, 2e5), (111, 0)])
    bpy.ops.object.light_add(type='POINT', location=(TOP[0], TOP[1], PALM_H)); G = bpy.context.object; G.data.color = (1, .55, .2); G.data.shadow_soft_size = .5
    for f_, e_ in [(96, 0), (98, 4e4), (140, 1.5e4), (216, 0)]: G.data.energy = e_; G.data.keyframe_insert('energy', frame=f_)
    # sparks from the tree top
    bpy.ops.mesh.primitive_circle_add(radius=.3, fill_type='NGON', location=(TOP[0], TOP[1], PALM_H + .1)); sp = bpy.context.object; sp.hide_render = False
    ps = sp.modifiers.new('sparks', 'PARTICLE_SYSTEM').particle_system; s = ps.settings; s.count = 700; s.frame_start = 97; s.frame_end = 107; s.lifetime = 60; s.normal_factor = 5; s.factor_random = 4; s.effector_weights.gravity = .5; s.render_type = 'OBJECT'; sp.show_instancer_for_render = False
    bpy.ops.mesh.primitive_ico_sphere_add(radius=.025, subdivisions=1, location=(0, 0, -80)); sk = bpy.context.object; skm, snt, sb2 = newmat('spark'); sb2.inputs['Emission Color'].default_value = (1, .6, .15, 1); sb2.inputs['Emission Strength'].default_value = 30; sk.data.materials.append(skm); s.instance_object = sk
elif SH == 4:  # count the seconds: distant flashes + glowing numbers
    cam_path([(1, (3, -12, 1.6)), (NF, (1.2, -9.5, 1.9))], [(1, (-3, 8, 2.2)), (NF, (-2, 10, 2.6))]); rain(9000, (2, -11, 2))
    make_bolt((-50, 150, 80), (-50, 150, 0), 24, [(25, 2e8), (27, 2e7), (29, 1.5e8), (32, 0)], .45)
    sun_flash([(23, 0), (25, 3e5), (28, 3e4), (30, 1.5e5), (33, 0)])
    num.location = (-1.0, 8.5, 2.4)
    def _count(scene, *_):
        f = scene.frame_current; n = 0 if f < 30 else min(30, 1 + int((f - 30) / ((NF - 40) / 30)))
        num.data.body = str(max(1, n)); num.hide_render = n < 1
    bpy.app.handlers.frame_change_pre.append(_count)
elif SH == 5:  # shelter: rain, the lit window, wet reflections; one far flash
    cam_path([(1, (-2, 4, 1.6)), (NF, (-6.5, 16, 1.5))], [(1, (HX, HY, 2.0)), (NF, (HX, HY, 1.9))]); rain(16000, (-3, 6, 2))
    make_bolt((30, 80, 75), (30, 80, 0), 110, [(111, 1.5e8), (113, 2e7), (115, 1e8), (118, 0)], .4)
    sun_flash([(109, 0), (111, 2.5e5), (114, 3e4), (116, 1e5), (119, 0)])
elif SH == 6:  # the wait: clouds part, clock hand sweeps 30 minutes, drops thin out
    cam_path([(1, (6.5, 3.5, 1.5)), (NF, (4.5, 4.8, 1.9))], [(1, (CX, CY, 2.5)), (NF, (CX, CY, 2.6))]); rain(3500, (5, 5, 2), -60)
    hmin.rotation_euler = (0, 0, 0); hmin.keyframe_insert('rotation_euler', frame=1); hmin.rotation_euler = (0, -math.pi, 0); hmin.keyframe_insert('rotation_euler', frame=NF)
    hhr.rotation_euler = (0, 0, 0); hhr.keyframe_insert('rotation_euler', frame=1); hhr.rotation_euler = (0, -math.pi / 12, 0); hhr.keyframe_insert('rotation_euler', frame=NF)
else:          # SH == 7: sun breaks through; gold 3D web address
    cam_path([(1, (0, -2.5, 1.2)), (NF, (0, 6.4, 1.4))], [(1, (0, 12, 1.6)), (NF, (0, 12, 1.5))])
    bpy.ops.object.light_add(type='SUN', rotation=(RADS(78), 0, RADS(160))); s7 = bpy.context.object; s7.data.energy = 4; s7.data.color = (1, .85, .6)
    # god rays: a thin haze volume
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 14, 6)); hz = bpy.context.object; hz.scale = (60, 60, 14); hm, hnt, _ = newmat('haze'); [hnt.nodes.remove(n_) for n_ in list(hnt.nodes) if n_.type != 'OUTPUT_MATERIAL']
    hs = N(hnt.nodes, 'ShaderNodeVolumeScatter'); hs.inputs['Density'].default_value = .004; hs.inputs['Anisotropy'].default_value = .7; hnt.links.new(hs.outputs[0], hnt.nodes['Material Output'].inputs['Volume']); hz.data.materials.append(hm)
# subtle handheld shake: camera parented to an empty driven by sums of sines
bpy.ops.object.empty_add(location=(0, 0, 0)); shk = bpy.context.object
AMP = .05 if SH == 3 else .03
for i_, ex in enumerate(('sin(frame*.83+1)*A+sin(frame*2.1)*A*.5', 'sin(frame*.71+2)*A+sin(frame*1.9+1)*A*.5', 'sin(frame*.97+4)*A*.7+sin(frame*2.7)*A*.4')):
    d_ = shk.driver_add('location', i_).driver; d_.type = 'SCRIPTED'; v_ = d_.variables.new(); v_.name = 'A'; v_.type = 'SINGLE_PROP'
    d_.expression = ex.replace('A', repr(AMP))
cam.parent = shk
sc.render.image_settings.file_format = 'PNG'; os.makedirs(a.out, exist_ok=True)
t0 = time.time()
for f in range(1, f0): sc.frame_set(f)   # run the particle simulations up to the first frame
for f in range(f0, f1 + 1, a.step):
    sc.frame_set(f); sc.render.filepath = os.path.join(a.out, f'f{f:04d}.png'); bpy.ops.render.render(write_still=True)
    if (f - f0) % 10 == 0: print('shot', SH, 'frame', f, round(time.time() - t0), 's', flush=True)
print('done shot', SH, round(time.time() - t0), 's')

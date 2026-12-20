"""Prepare Computer.blend for the web and export Computer.glb.
Run: blender -b Computer.blend --python export.py -- <out.glb> <bake_dir>
Works on a copy; never saves the .blend."""
import bpy, math, mathutils, os, sys, json

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, BAKE_DIR = argv[0], argv[1]
os.makedirs(BAKE_DIR, exist_ok=True)
D = bpy.data
scene = bpy.context.scene
vl = bpy.context.view_layer
log = {}

def select_only(objs, active=None):
    for o in vl.objects: o.select_set(False)
    for o in objs: o.select_set(True)
    vl.objects.active = active or (objs[0] if objs else None)

# ---------- 1. clean-up ----------
tower = D.objects["Cube"]
dup = D.objects.get("Cube.003")
if dup:
    for ch in list(dup.children):
        if ch.name == "Bay3_Blank.001":          # exact duplicate of Bay3_Blank
            D.objects.remove(ch); continue
        mw = ch.matrix_world.copy(); ch.parent = tower; ch.matrix_world = mw
    D.objects.remove(dup)
for n in ["Camera", "Light", "Cylinder", "Ground", "Fill_Light", "Key_Light", "Rim_Light"]:
    o = D.objects.get(n)
    if o: D.objects.remove(o)
# make sure everything left is in an included collection
for lc in vl.layer_collection.children:
    lc.exclude = False

tower.name = "Tower"
D.objects["Cube.001"].name = "Monitor"
D.objects["Cube.002"].name = "Keyboard"
D.objects["Power_Button"].name = "Tower_PowerButton"
monitor = D.objects["Monitor"]

# curve -> mesh so the cable exports
cable = D.objects.get("Mouse_Cable")
if cable and cable.type == 'CURVE':
    select_only([cable])
    bpy.ops.object.convert(target='MESH')

# ---------- 2. bake texture x vertex-colour materials ----------
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = 4
bake_targets = {"Tower": 1024, "Monitor": 1024, "Keyboard": 1024, "Mouse_Body": 256, "Mouse_Button_L": 128, "Mouse_Button_R": 128}
for name, res in bake_targets.items():
    o = D.objects[name]
    mat = o.material_slots[0].material.copy()      # single-user, so each object bakes its own image
    mat.name = f"{name}_Mat"
    o.material_slots[0].material = mat
    nt = mat.node_tree
    img = D.images.new(f"{name}_baked", res, res, alpha=False)
    node = nt.nodes.new('ShaderNodeTexImage'); node.image = img
    for n in nt.nodes: n.select = False
    node.select = True; nt.nodes.active = node
    select_only([o])
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, margin=8, use_clear=True)
    img.filepath_raw = os.path.join(BAKE_DIR, f"{name}.png"); img.file_format = 'PNG'; img.save()
    # rebuild: baked image -> Principled base colour
    bsdf = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if bsdf is None:
        bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
        nt.links.new(bsdf.outputs['BSDF'], next(n for n in nt.nodes if n.type == 'OUTPUT_MATERIAL').inputs['Surface'])
    for n in list(nt.nodes):
        if n.type in ('MIX', 'VERTEX_COLOR', 'BSDF_DIFFUSE') or (n.type == 'TEX_IMAGE' and n.name != node.name):
            nt.nodes.remove(n)
    nt.links.new(node.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = 0.55
    log.setdefault("baked", []).append(name)

# ---------- 3. procedural (noise) materials -> flat colours ----------
for mat in D.materials:
    if not mat.use_nodes: continue
    nt = mat.node_tree
    ramp = next((n for n in nt.nodes if n.type == 'VALTORGB'), None)
    bsdf = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not ramp or not bsdf: continue
    cols = [e.color for e in ramp.color_ramp.elements]
    avg = [sum(c[i] for c in cols) / len(cols) for i in range(4)]
    for l in list(nt.links):
        if l.to_node == bsdf and l.to_socket.name in ('Base Color', 'Normal'):
            nt.links.remove(l)
    bsdf.inputs['Base Color'].default_value = avg
    log.setdefault("flattened", []).append(mat.name)

# ---------- 4. Screen plane over the CRT glass ----------
mw = monitor.matrix_world
nm = mw.to_3x3().inverted().transposed()
best = None
for p in monitor.data.polygons:
    n = (nm @ p.normal).normalized(); c = mw @ p.center
    if n.x > 0.6 and 0.40 < c.x < 0.44:
        a = p.area
        if not best or a > best[0]: best = (a, c, n)
_, pc, pn = best
def on_plane(y, z, lift=0.004):
    x = pc.x - (pn.y * (y - pc.y) + pn.z * (z - pc.z)) / pn.x
    return mathutils.Vector((x, y, z)) + pn * lift
Y0, Y1, Z0, Z1 = -0.69, 0.835, 0.355, 1.38          # dark glass, measured from a front render
# viewer's left is -Y (front faces +X), so TL = (Y0, Z1)
verts = [on_plane(Y0, Z0), on_plane(Y1, Z0), on_plane(Y1, Z1), on_plane(Y0, Z1)]
me = D.meshes.new("Screen")
me.from_pydata([tuple(v) for v in verts], [], [(0, 1, 2, 3)])
uv = me.uv_layers.new(name="UVMap")
for li, (u, v) in zip(me.polygons[0].loop_indices, [(0, 0), (1, 0), (1, 1), (0, 1)]):
    uv.data[li].uv = (u, v)
me.update()
screen = D.objects.new("Screen", me)
monitor.users_collection[0].objects.link(screen)
glass = D.materials.new("Screen_Glass"); glass.use_nodes = True
b = glass.node_tree.nodes["Principled BSDF"]
b.inputs['Base Color'].default_value = (0.012, 0.016, 0.014, 1)
b.inputs['Roughness'].default_value = 0.2
me.materials.append(glass)
if pn.dot(mathutils.Vector((1, 0, 0))) < 0: pass
log["screen_world"] = [[round(c, 4) for c in v] for v in verts]
log["screen_size"] = [round((verts[1] - verts[0]).length, 4), round((verts[3] - verts[0]).length, 4)]

# ---------- 5. power LED above the monitor's power button ----------
bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.012, depth=0.006,
                                    location=(0.471, 0.677, 0.215), rotation=(0, math.pi / 2, 0))
led = bpy.context.active_object; led.name = "Mon_PowerLED"
ledmat = D.materials.new("Mon_LED"); ledmat.use_nodes = True
lb = ledmat.node_tree.nodes["Principled BSDF"]
lb.inputs['Base Color'].default_value = (0.05, 0.12, 0.06, 1)
lb.inputs['Roughness'].default_value = 0.3
led.data.materials.append(ledmat)
for c in led.users_collection: c.objects.unlink(led)
monitor.users_collection[0].objects.link(led)

# ---------- 6. root: real-world scale, front toward +Z in glTF, floor at 0 ----------
meshes = [o for o in scene.objects if o.type == 'MESH']
dg = bpy.context.evaluated_depsgraph_get()
floor = min(min((o.evaluated_get(dg).matrix_world @ mathutils.Vector(c)).z for c in o.evaluated_get(dg).bound_box)
            for o in meshes if o.name != "Mouse_Cable")
cy = (Y0 + Y1) / 2
root = D.objects.new("Computer", None)
scene.collection.objects.link(root)
SCALE = 0.22
# parent while the root is identity, then move the root: children follow it
for o in list(scene.objects):
    if o is root or o.parent is not None: continue
    o.parent = root
    o.matrix_parent_inverse = mathutils.Matrix.Identity(4)
root.matrix_world = (mathutils.Matrix.Scale(SCALE, 4) @ mathutils.Matrix.Rotation(-math.pi / 2, 4, 'Z')
                     @ mathutils.Matrix.Translation((-pc.x, -cy, -floor)))
log["floor"] = floor; log["scale"] = SCALE

# ---------- 7. export ----------
select_only([root] + list(root.children_recursive), root)
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', use_selection=True, export_apply=True,
                          export_yup=True, export_cameras=False, export_lights=False, export_extras=True,
                          export_animations=False, export_image_format='AUTO',
                          export_vertex_color='NONE')
log["objects"] = sorted(o.name for o in root.children_recursive)
print("@@JSON@@" + json.dumps(log))

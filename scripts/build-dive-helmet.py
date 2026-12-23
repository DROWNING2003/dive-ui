import math
import os
import bpy
import bmesh

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

ROOT_DIR = os.path.abspath(".")
PBR_DIR = os.path.join(ROOT_DIR, ".upstream/pbr")

# Load PBR images once and pack them so GLB embeds full PBR textures!
def load_img(filename, colorspace="sRGB"):
    path = os.path.join(PBR_DIR, filename)
    img = bpy.data.images.load(path, check_existing=True)
    img.colorspace_settings.name = colorspace
    img.pack()
    return img

img_bronze_col = load_img("aged_bronze_albedo.jpg", "sRGB")
img_brass_col = load_img("weathered_brass_albedo.jpg", "sRGB")
img_rough = load_img("metal_roughness.jpg", "Non-Color")
img_norm = load_img("metal_normal.jpg", "Non-Color")
img_visor = load_img("visor_emissive.jpg", "sRGB")

def build_textured_metal(name, img_albedo, metallic=0.95, normal_strength=0.65, rough_bias=0.0, uv_scale=2.2):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Metallic"].default_value = metallic

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (uv_scale, uv_scale, uv_scale)
    nt.links.new(tex_coord.outputs["UV"], mapping.inputs["Vector"])

    # Base Color
    n_col = nt.nodes.new("ShaderNodeTexImage")
    n_col.image = img_albedo
    nt.links.new(mapping.outputs["Vector"], n_col.inputs["Vector"])
    nt.links.new(n_col.outputs["Color"], bsdf.inputs["Base Color"])

    # Roughness
    n_rough = nt.nodes.new("ShaderNodeTexImage")
    n_rough.image = img_rough
    nt.links.new(mapping.outputs["Vector"], n_rough.inputs["Vector"])
    if abs(rough_bias) > 1e-4:
        math_add = nt.nodes.new("ShaderNodeMath")
        math_add.operation = "ADD"
        math_add.use_clamp = True
        math_add.inputs[1].default_value = rough_bias
        nt.links.new(n_rough.outputs["Color"], math_add.inputs[0])
        nt.links.new(math_add.outputs["Value"], bsdf.inputs["Roughness"])
    else:
        nt.links.new(n_rough.outputs["Color"], bsdf.inputs["Roughness"])

    # Normal Map
    n_norm_tex = nt.nodes.new("ShaderNodeTexImage")
    n_norm_tex.image = img_norm
    nt.links.new(mapping.outputs["Vector"], n_norm_tex.inputs["Vector"])
    n_norm = nt.nodes.new("ShaderNodeNormalMap")
    n_norm.inputs["Strength"].default_value = normal_strength
    nt.links.new(n_norm_tex.outputs["Color"], n_norm.inputs["Color"])
    nt.links.new(n_norm.outputs["Normal"], bsdf.inputs["Normal"])

    return mat

mat_bronze = build_textured_metal("AgedBronze", img_bronze_col, metallic=0.94, normal_strength=0.32, rough_bias=0.01, uv_scale=1.6)
mat_brass = build_textured_metal("PolishedBrass", img_brass_col, metallic=0.96, normal_strength=0.22, rough_bias=-0.04, uv_scale=1.5)
mat_dark_metal = build_textured_metal("DarkGunmetal", img_bronze_col, metallic=0.90, normal_strength=0.35, rough_bias=0.08, uv_scale=2.0)

# Visor warm glowing chamber material (textured with soft warm amber radial gradient!)
mat_visor_glow = bpy.data.materials.new(name="VisorInnerGlow")
mat_visor_glow.use_nodes = True
nt_vg = mat_visor_glow.node_tree
bsdf_vg = next(n for n in nt_vg.nodes if n.type == "BSDF_PRINCIPLED")
tex_vg = nt_vg.nodes.new("ShaderNodeTexImage")
tex_vg.image = img_visor
nt_vg.links.new(tex_vg.outputs["Color"], bsdf_vg.inputs["Base Color"])
bsdf_vg.inputs["Roughness"].default_value = 0.35
if "Emission Color" in bsdf_vg.inputs:
    nt_vg.links.new(tex_vg.outputs["Color"], bsdf_vg.inputs["Emission Color"])
    bsdf_vg.inputs["Emission Strength"].default_value = 1.45

# Outer frosted glass material
mat_visor_glass = bpy.data.materials.new(name="VisorGlass")
mat_visor_glass.use_nodes = True
bsdf_glass = next(n for n in mat_visor_glass.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
bsdf_glass.inputs["Base Color"].default_value = (1.0, 0.96, 0.89, 1.0)
bsdf_glass.inputs["Roughness"].default_value = 0.16
bsdf_glass.inputs["Metallic"].default_value = 0.0
if "Alpha" in bsdf_glass.inputs:
    bsdf_glass.inputs["Alpha"].default_value = 0.35

# Dark reflective side porthole glass
mat_porthole = bpy.data.materials.new(name="PortholeGlass")
mat_porthole.use_nodes = True
bsdf_ph = next(n for n in mat_porthole.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
bsdf_ph.inputs["Base Color"].default_value = (0.02, 0.035, 0.045, 1.0)
bsdf_ph.inputs["Metallic"].default_value = 0.15
bsdf_ph.inputs["Roughness"].default_value = 0.06

root = bpy.data.objects.new("DiveHelmetRoot", None)
scene.collection.objects.link(root)

def finalize_mesh(obj, mat, auto_uv=True):
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)
    obj.parent = root
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bpy.ops.object.shade_smooth()
    if auto_uv:
        bpy.ops.object.mode_set(mode="EDIT")
        bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.02)
        bpy.ops.object.mode_set(mode="OBJECT")
    return obj

# Helper: superellipse rounded-rect points
def rounded_rect_pts(half_w, half_h, corner_r, steps_per_corner=12):
    pts = []
    corners = [
        (half_w - corner_r, half_h - corner_r, 0, math.pi / 2),
        (-(half_w - corner_r), half_h - corner_r, math.pi / 2, math.pi),
        (-(half_w - corner_r), -(half_h - corner_r), math.pi, 3 * math.pi / 2),
        (half_w - corner_r, -(half_h - corner_r), 3 * math.pi / 2, 2 * math.pi),
    ]
    for cx, cy, a0, a1 in corners:
        for i in range(steps_per_corner):
            a = a0 + (a1 - a0) * (i / steps_per_corner)
            pts.append((cx + corner_r * math.cos(a), cy + corner_r * math.sin(a)))
    return pts

# 1. Main Cast Bronze Dome (HelmetDome) with spherical UVs so lathe brush lines wrap horizontally!
bpy.ops.mesh.primitive_uv_sphere_add(segments=72, ring_count=48, radius=0.81, location=(0, 0, 0.17))
dome = bpy.context.active_object
dome.name = "HelmetDome"
dome.scale = (1.03, 0.99, 1.02)
finalize_mesh(dome, mat_bronze, auto_uv=False)

# Subtle equatorial cast seam band on back/sides of dome
bpy.ops.mesh.primitive_torus_add(
    major_segments=64, minor_segments=12, major_radius=0.822, minor_radius=0.014, location=(0, 0, 0.15)
)
seam = bpy.context.active_object
seam.name = "DomeWeldSeam"
seam.scale = (1.02, 0.98, 1.0)
finalize_mesh(seam, mat_bronze)

# 2. Top Forged Lifting Eye-Bolt + Stepped Boss (TopRing)
bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.19, depth=0.07, location=(0, 0, 0.98))
top_flange = bpy.context.active_object
top_flange.name = "TopLugFlange"
finalize_mesh(top_flange, mat_bronze)

bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.11, depth=0.09, location=(0, 0, 1.03))
top_neck = bpy.context.active_object
top_neck.name = "TopLugNeck"
finalize_mesh(top_neck, mat_brass)

bpy.ops.mesh.primitive_torus_add(
    major_segments=44,
    minor_segments=20,
    major_radius=0.118,
    minor_radius=0.032,
    location=(0, 0, 1.16),
    rotation=(math.radians(90), 0, 0),
)
top_ring = bpy.context.active_object
top_ring.name = "TopRing"
finalize_mesh(top_ring, mat_brass)

# 3. Deep Cast Rounded-Rectangle Front Visor Housing + Bezel + Bolts + Glowing Window
def build_visor_sleeve(name, half_w, half_h, corner_r, y_back, y_front, flare=1.06):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    pts = rounded_rect_pts(half_w, half_h, corner_r, 12)
    n = len(pts)
    back_verts = [bm.verts.new((x * flare, y_back, z * flare + 0.16)) for (x, z) in pts]
    front_verts = [bm.verts.new((x, y_front, z + 0.16)) for (x, z) in pts]
    for i in range(n):
        j = (i + 1) % n
        bm.faces.new([back_verts[i], back_verts[j], front_verts[j], front_verts[i]])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    return obj

visor_housing = build_visor_sleeve("VisorHousing", 0.48, 0.32, 0.17, y_back=-0.46, y_front=-0.86, flare=1.06)
finalize_mesh(visor_housing, mat_bronze)

def create_rounded_rect_bezel(name, half_w, half_h, corner_r, bevel_depth, y_pos, z_center=0.16):
    curve_data = bpy.data.curves.new(name=name + "_Curve", type="CURVE")
    curve_data.dimensions = "3D"
    curve_data.bevel_depth = bevel_depth
    curve_data.bevel_resolution = 12
    spline = curve_data.splines.new("POLY")
    pts = rounded_rect_pts(half_w, half_h, corner_r, 16)
    spline.points.add(len(pts) - 1)
    for i, (px, pz) in enumerate(pts):
        spline.points[i].co = (px, pz, 0.0, 1.0)
    spline.use_cyclic_u = True
    obj = bpy.data.objects.new(name, curve_data)
    scene.collection.objects.link(obj)
    obj.location = (0, y_pos, z_center)
    obj.rotation_euler = (math.radians(90), 0, 0)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target="MESH")
    return bpy.context.active_object

visor_bezel = create_rounded_rect_bezel("VisorFrame", 0.465, 0.305, 0.165, 0.062, y_pos=-0.855)
finalize_mesh(visor_bezel, mat_brass)

visor_inner = create_rounded_rect_bezel("VisorInnerRim", 0.425, 0.265, 0.135, 0.032, y_pos=-0.885)
finalize_mesh(visor_inner, mat_dark_metal)

# Curved rounded-rect VisorInnerGlow & VisorGlass panes (with planar 0..1 UVs for radial glow map!)
def build_visor_pane(name, half_w, half_h, y_pos, bulge=0.045):
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    uv_layer = bm.loops.layers.uv.new("UVMap")
    nx_seg, nz_seg = 24, 18
    grid = []
    for iz in range(nz_seg + 1):
        vz = (iz / nz_seg) * 2 - 1
        row = []
        for ix in range(nx_seg + 1):
            vx = (ix / nx_seg) * 2 - 1
            # Clamp slightly inside rounded rect
            px = vx * half_w
            pz = vz * half_h
            # Smooth pillow bulge forward (-Y)
            falloff = max(0.0, 1.0 - (vx * vx * 0.85 + vz * vz * 0.85))
            py = y_pos - bulge * falloff
            v = bm.verts.new((px, py, pz + 0.16))
            row.append((v, (ix / nx_seg, iz / nz_seg)))
        grid.append(row)
    for iz in range(nz_seg):
        for ix in range(nx_seg):
            v00, uv00 = grid[iz][ix]
            v10, uv10 = grid[iz][ix + 1]
            v11, uv11 = grid[iz + 1][ix + 1]
            v01, uv01 = grid[iz + 1][ix]
            f = bm.faces.new([v00, v10, v11, v01])
            for loop, uv in zip(f.loops, [uv00, uv10, uv11, uv01]):
                loop[uv_layer].uv = uv
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    return obj

visor_glow = build_visor_pane("VisorInnerGlow", 0.425, 0.265, y_pos=-0.84, bulge=0.038)
finalize_mesh(visor_glow, mat_visor_glow, auto_uv=False)

visor_glass = build_visor_pane("VisorGlass", 0.43, 0.27, y_pos=-0.87, bulge=0.045)
finalize_mesh(visor_glass, mat_visor_glass, auto_uv=False)

# 4. Left & Right Protruding Side Porthole Turrets (matching video silhouette!)
for side_name, x_sign in [("LeftPorthole", -1), ("RightPorthole", 1)]:
    # Protruding cylindrical brass turret housing
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=36,
        radius=0.225,
        depth=0.28,
        location=(x_sign * 0.77, -0.06, 0.14),
        rotation=(0, math.radians(90), math.radians(-x_sign * 6)),
    )
    turret = bpy.context.active_object
    turret.name = side_name + "Turret"
    finalize_mesh(turret, mat_bronze)

    # Outer brass bezel ring
    bpy.ops.mesh.primitive_torus_add(
        major_segments=36,
        minor_segments=16,
        major_radius=0.215,
        minor_radius=0.036,
        location=(x_sign * 0.90, -0.07, 0.14),
        rotation=(0, math.radians(90), math.radians(-x_sign * 6)),
    )
    p_bezel = bpy.context.active_object
    p_bezel.name = side_name + "Bezel"
    finalize_mesh(p_bezel, mat_brass)

    # Dark reflective porthole glass
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=28,
        ring_count=16,
        radius=0.20,
        location=(x_sign * 0.89, -0.07, 0.14),
    )
    p_glass = bpy.context.active_object
    p_glass.name = side_name + "Glass"
    p_glass.scale = (0.28, 1.0, 1.0)
    finalize_mesh(p_glass, mat_porthole)

# 5. Lower-Left Spitcock / Exhaust Valve Turret (prominent in video's lower-left!)
bpy.ops.mesh.primitive_cylinder_add(
    vertices=28,
    radius=0.088,
    depth=0.24,
    location=(-0.78, -0.22, -0.22),
    rotation=(math.radians(14), math.radians(-112), 0),
)
left_valve_body = bpy.context.active_object
left_valve_body.name = "LeftValveBody"
finalize_mesh(left_valve_body, mat_bronze)

bpy.ops.mesh.primitive_torus_add(
    major_segments=28,
    minor_segments=12,
    major_radius=0.088,
    minor_radius=0.022,
    location=(-0.89, -0.25, -0.27),
    rotation=(math.radians(14), math.radians(-112), 0),
)
left_valve_lip = bpy.context.active_object
left_valve_lip.name = "LeftValveLip"
finalize_mesh(left_valve_lip, mat_brass)

# 6. Lower-Right Knurled Air-Control Handwheel (with 18 real 3D fluted gear ridges!)
wheel_center = (0.93, -0.14, -0.16)
wheel_rot = (math.radians(8), math.radians(108), 0)

bpy.ops.mesh.primitive_cylinder_add(
    vertices=28,
    radius=0.058,
    depth=0.24,
    location=(0.81, -0.12, -0.12),
    rotation=wheel_rot,
)
right_stem = bpy.context.active_object
right_stem.name = "RightValveStem"
finalize_mesh(right_stem, mat_bronze)

# Build knurled wheel with actual grooved outer teeth in bmesh
knurl_mesh = bpy.data.meshes.new("RightKnurledWheel")
bm_k = bmesh.new()
teeth = 36
half_d = 0.048
top_ring_v, bot_ring_v = [], []
for i in range(teeth):
    ang = (i / teeth) * math.tau
    r = 0.138 if i % 2 == 0 else 0.123
    x, y = math.cos(ang) * r, math.sin(ang) * r
    top_ring_v.append(bm_k.verts.new((x, y, half_d)))
    bot_ring_v.append(bm_k.verts.new((x, y, -half_d)))
c_top = bm_k.verts.new((0, 0, half_d + 0.012))
c_bot = bm_k.verts.new((0, 0, -half_d - 0.012))
for i in range(teeth):
    j = (i + 1) % teeth
    bm_k.faces.new([bot_ring_v[i], bot_ring_v[j], top_ring_v[j], top_ring_v[i]])
    bm_k.faces.new([top_ring_v[i], top_ring_v[j], c_top])
    bm_k.faces.new([bot_ring_v[j], bot_ring_v[i], c_bot])
bmesh.ops.recalc_face_normals(bm_k, faces=bm_k.faces)
bm_k.to_mesh(knurl_mesh)
bm_k.free()
knurl_obj = bpy.data.objects.new("RightKnurledWheel", knurl_mesh)
scene.collection.objects.link(knurl_obj)
knurl_obj.location = wheel_center
knurl_obj.rotation_euler = wheel_rot
finalize_mesh(knurl_obj, mat_brass)

# 7. Neck Locking Ring + Saddle-Contoured Mark V Breastplate (Corselet) + Rolled Rim + Hex Studs!
bpy.ops.mesh.primitive_torus_add(
    major_segments=64,
    minor_segments=18,
    major_radius=0.60,
    minor_radius=0.068,
    location=(0, 0, -0.50),
)
neck_collar = bpy.context.active_object
neck_collar.name = "CollarNeckRing"
neck_collar.scale = (1.03, 0.99, 0.85)
finalize_mesh(neck_collar, mat_dark_metal)

# Sculpted Saddle Breastplate: flares from neck (r=0.58, z=-0.53) to outer bib,
# dipping down in front/back (cos(2*theta) -> -1 at y=-1/+1? Wait: theta=-pi/2 is front -Y:
# cos(2*(-pi/2)) = cos(-pi) = -1! So saddle_drop is deepest at front (-Y) & back (+Y), and highest at shoulders (+X/-X)!)
def saddle_point(theta, t):
    r_inner = 0.57
    r_outer = 0.80 + 0.04 * (-math.cos(2 * theta))
    r = r_inner + (r_outer - r_inner) * t
    base_z = -0.51 - 0.19 * (t ** 1.15)
    bib_drop = 0.16 * (t ** 1.35) * (0.5 - 0.5 * math.cos(2 * theta))
    x = math.cos(theta) * r * 1.03
    y = math.sin(theta) * r * 0.97
    z = base_z - bib_drop
    return (x, y, z)

bp_mesh = bpy.data.meshes.new("CollarBreastplate")
bm_bp = bmesh.new()
n_ang, n_rad = 72, 14
thickness = 0.055
top_grid, bot_grid = [], []
for ir in range(n_rad + 1):
    t = ir / n_rad
    t_row, b_row = [], []
    for ia in range(n_ang):
        th = (ia / n_ang) * math.tau
        px, py, pz = saddle_point(th, t)
        t_row.append(bm_bp.verts.new((px, py, pz)))
        b_row.append(bm_bp.verts.new((px * 0.985, py * 0.985, pz - thickness)))
    top_grid.append(t_row)
    bot_grid.append(b_row)

for ir in range(n_rad):
    for ia in range(n_ang):
        ja = (ia + 1) % n_ang
        bm_bp.faces.new([top_grid[ir][ia], top_grid[ir][ja], top_grid[ir + 1][ja], top_grid[ir + 1][ia]])
        bm_bp.faces.new([bot_grid[ir][ja], bot_grid[ir][ia], bot_grid[ir + 1][ia], bot_grid[ir + 1][ja]])

# Stitch outer & inner rims
for ia in range(n_ang):
    ja = (ia + 1) % n_ang
    bm_bp.faces.new([top_grid[n_rad][ia], top_grid[n_rad][ja], bot_grid[n_rad][ja], bot_grid[n_rad][ia]])
    bm_bp.faces.new([bot_grid[0][ia], bot_grid[0][ja], top_grid[0][ja], top_grid[0][ia]])

bmesh.ops.recalc_face_normals(bm_bp, faces=bm_bp.faces)
bm_bp.to_mesh(bp_mesh)
bm_bp.free()
bp_obj = bpy.data.objects.new("CollarBreastplate", bp_mesh)
scene.collection.objects.link(bp_obj)
finalize_mesh(bp_obj, mat_bronze)

# Raised Rolled Brass Lip along outer edge of Saddle Breastplate
rim_curve = bpy.data.curves.new("CollarRolledRim_Curve", type="CURVE")
rim_curve.dimensions = "3D"
rim_curve.bevel_depth = 0.042
rim_curve.bevel_resolution = 8
rim_spline = rim_curve.splines.new("POLY")
rim_spline.points.add(n_ang - 1)
for ia in range(n_ang):
    th = (ia / n_ang) * math.tau
    px, py, pz = saddle_point(th, 1.0)
    rim_spline.points[ia].co = (px, py, pz - 0.015, 1.0)
rim_spline.use_cyclic_u = True
rim_obj = bpy.data.objects.new("CollarRolledRim", rim_curve)
scene.collection.objects.link(rim_obj)
bpy.ops.object.select_all(action="DESELECT")
rim_obj.select_set(True)
bpy.context.view_layer.objects.active = rim_obj
bpy.ops.object.convert(target="MESH")
finalize_mesh(bpy.context.active_object, mat_brass)

# 12 Heavy Brass Hex Studs & Flange Washers along the Saddle Breastplate
for i in range(12):
    th = (i / 12.0) * math.tau + math.pi / 12.0
    px, py, pz = saddle_point(th, 0.78)
    bpy.ops.mesh.primitive_cylinder_add(
        vertices=6,
        radius=0.044,
        depth=0.055,
        location=(px, py, pz + 0.018),
        rotation=(math.radians(18 * (-math.sin(th))), math.radians(18 * math.cos(th)), th),
    )
    stud = bpy.context.active_object
    stud.name = f"BreastplateStud_{i:02d}"
    finalize_mesh(stud, mat_brass)

# Raised front shoulder lugs on upper sides of breastplate (just like the video's upturned collar corners!)
for side_name, th_lug in [("CollarWingLeft", math.radians(202)), ("CollarWingRight", math.radians(-22))]:
    px, py, pz = saddle_point(th_lug, 0.98)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.062, location=(px, py, pz + 0.035))
    wing = bpy.context.active_object
    wing.name = side_name
    wing.scale = (0.8, 1.1, 1.4)
    finalize_mesh(wing, mat_brass)

# Center assembly cleanly
root.location = (0, 0, 0.04)

# Export packed PBR GLB (before adding any preview camera/lights so GLB stays 100% clean!)
os.makedirs(os.path.join(ROOT_DIR, "public/brand"), exist_ok=True)
glb_path = os.path.join(ROOT_DIR, "public/brand/dive-helmet.glb")
bpy.ops.export_scene.gltf(
    filepath=glb_path,
    export_format="GLB",
    export_yup=True,
    export_apply=True,
    export_materials="EXPORT",
    export_image_format="JPEG",
    export_jpeg_quality=88,
)
print(f"Exported PBR GLB: {glb_path} ({os.path.getsize(glb_path)} bytes)")

# Save .blend source
blend_path = os.path.join(ROOT_DIR, "scripts/dive-helmet.blend")
bpy.ops.wm.save_as_mainfile(filepath=blend_path)

# Render a real Cycles preview shot with our HDRI to visually verify material & geometry!
world = bpy.data.worlds.new("PreviewWorld")
scene.world = world
world.use_nodes = True
wnt = world.node_tree
bg_node = next(n for n in wnt.nodes if n.type == "BACKGROUND")
env_tex = wnt.nodes.new("ShaderNodeTexEnvironment")
env_tex.image = bpy.data.images.load(os.path.join(ROOT_DIR, "public/brand/dive-env.hdr"))
wnt.links.new(env_tex.outputs["Color"], bg_node.inputs["Color"])
bg_node.inputs["Strength"].default_value = 0.55

# Dark underwater backdrop plane behind helmet for visual comparison with video
bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 3.0, 0), rotation=(math.radians(90), 0, 0))
backdrop = bpy.context.active_object
mat_bg = bpy.data.materials.new("AbyssBG")
mat_bg.use_nodes = True
bsdf_bg = next(n for n in mat_bg.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
bsdf_bg.inputs["Base Color"].default_value = (0.012, 0.025, 0.032, 1.0)
bsdf_bg.inputs["Roughness"].default_value = 0.9
backdrop.data.materials.append(mat_bg)

# Key & underwater cyan rim area lights
def add_light(name, ltype, energy, color, loc, rot=(0, 0, 0)):
    ld = bpy.data.lights.new(name, type=ltype)
    ld.energy = energy
    ld.color = color
    if ltype == "AREA":
        ld.size = 2.5
    lo = bpy.data.objects.new(name, ld)
    scene.collection.objects.link(lo)
    lo.location = loc
    lo.rotation_euler = rot

add_light("TopCausticKey", "AREA", 160, (0.82, 0.95, 1.0), (0.8, -2.2, 2.8), (math.radians(38), 0, math.radians(18)))
add_light("LeftCyanRim", "AREA", 110, (0.45, 0.85, 0.95), (-2.6, 0.4, 1.2), (math.radians(75), 0, math.radians(-105)))
add_light("WarmVisorFill", "POINT", 35, (1.0, 0.88, 0.65), (0, -1.25, 0.22))

# Slight natural tilt like the reference video
root.rotation_euler = (math.radians(4), math.radians(-4), math.radians(-8))

cam_data = bpy.data.cameras.new("PreviewCam")
cam_data.lens = 58
cam_obj = bpy.data.objects.new("PreviewCam", cam_data)
scene.collection.objects.link(cam_obj)
cam_obj.location = (0, -5.65, 0.10)
cam_obj.rotation_euler = (math.radians(90), 0, 0)
scene.camera = cam_obj

try:
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 48
    scene.cycles.use_denoising = False
except Exception:
    pass

scene.render.resolution_x = 720
scene.render.resolution_y = 540
preview_out = "/Users/drowning/.gemini/antigravity/brain/21e99473-21dc-42f4-8412-72bc39c46c86/scratch/helmet-cycles-check.png"
os.makedirs(os.path.dirname(preview_out), exist_ok=True)
scene.render.filepath = preview_out
bpy.ops.render.render(write_still=True)
print(f"Rendered Cycles check: {preview_out}")

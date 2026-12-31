"""Build downloadable reference workbenches in Blender 4.x.
Run blender -b -P modeling/export.py -- public/models
Dimensions are in metres. Interactive configurations use the same catalog dimensions.
"""
import bpy, math, sys, os
from mathutils import Vector
out=os.path.abspath(sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else 'public/models')
os.makedirs(out,exist_ok=True)

def material(name, color, metal, rough):
    m=bpy.data.materials.new(name);m.diffuse_color=(*color,1);m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Metallic'].default_value=metal;p.inputs['Roughness'].default_value=rough
    return m

def finish(obj,name,mat):
    obj.name=name;obj.data.materials.append(mat)
    return obj

def cube(name,loc,dim,mat,r=.008):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object
    o.scale=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    finish(o,name,mat)
    if r:
        mod=o.modifiers.new('Machined edges','BEVEL');mod.width=min(r,min(dim)/3);mod.segments=3
        mod=o.modifiers.new('Corner normals','WEIGHTED_NORMAL')
    return o

def cylinder(name,loc,radius,depth,mat,axis='Z'):
    rot=(0,math.pi/2,0) if axis=='X' else (math.pi/2,0,0) if axis=='Y' else (0,0,0)
    bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=radius,depth=depth,location=loc,rotation=rot)
    o=finish(bpy.context.object,name,mat)
    b=o.modifiers.new('Rounded edge','BEVEL');b.width=.003;b.segments=2
    o.modifiers.new('Normals','WEIGHTED_NORMAL')
    return o

def perforated(w,h,y,z,mat):
    # Each cell is an actual annular face with a circular opening.
    verts=[];faces=[];cols=max(2,int(w/.065));rows=max(2,int(h/.065))
    dx=w/cols;dz=h/rows
    for j in range(rows):
        for i in range(cols):
            cx=-w/2+(i+.5)*dx;cz=z+(j+.5)*dz
            base=len(verts)
            for k in range(16):
                a=2*math.pi*k/16
                co,si=math.cos(a),math.sin(a)
                f=min(dx/2/max(abs(co),1e-6),dz/2/max(abs(si),1e-6))
                verts.append((cx+co*f,y,cz+si*f))
                verts.append((cx+.008*co,y,cz+.008*si))
            for k in range(16):
                n=(k+1)%16
                faces.append((base+2*k,base+2*n,base+2*n+1,base+2*k+1))
    mesh=bpy.data.meshes.new('Perforations');mesh.from_pydata(verts,[],faces);mesh.update()
    obj=bpy.data.objects.new('Perforated back panel',mesh);bpy.context.collection.objects.link(obj);obj.data.materials.append(mat)

for name,w,d,h,mobile,station in [('fixed',1.8,.8,.9,False,False),('mobile',1.4,.7,.9,True,False),('station',2,.9,.9,False,True)]:
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    steel=material('Petrol powder-coated steel',(.035,.13,.16),.72,.32)
    dark=material('Graphite',(.025,.035,.04),.65,.38)
    chrome=material('Brushed steel',(.55,.62,.65),.9,.24)
    accent=material('Acid yellow',(.68,.89,.04),.4,.3)
    wood=material('Natural worktop',(.42,.23,.09),.08,.52)
    cube('Worktop', (0,0,h-.02),(w,d,.04),wood,.012)
    for x in (-w/2+.065,w/2-.065):
        for y in (-d/2+.06,d/2-.06):
            cube('Square tube leg',(x,y,(h-.04+.12)/2),(.065,.065,h-.04-.12),steel)
            if mobile:
                cylinder('Caster wheel',(x,y,.065),.065,.045,dark,'X')
                cylinder('Axle',(x,y,.065),.021,.055,chrome,'X')
                cube('Caster fork',(x,y,.135),(.05,.05,.08),chrome)
            else:
                cube('Foot pad',(x,y,.035),(.10,.10,.055),dark)
                cylinder('Leveling stem',(x,y,.095),.014,.08,chrome)
            cylinder('Top fastener',(x,y,h+.001),.012,.004,chrome)
    for y in (-d/2+.06,d/2-.06):
        cube('Upper longitudinal rail',(0,y,h-.09),(w-.10,.06,.09),steel)
        cube('Lower rail',(0,y,.22),(w-.14,.05,.05),steel)
    for x in (-w/2+.065,w/2-.065):
        cube('Cross rail',(x,0,h-.09),(.06,d-.10,.09),steel)
    if mobile or station:
        cube('Lower shelf',(0,0,.25),(w-.16,d-.12,.035),steel)
    if mobile or station:
        x=w/2-.30
        cube('Drawer enclosure',(x,0,h-.30),(.48,d-.13,.47),steel)
        count=2 if mobile else 1
        for n in range(count):
            z=h-.08-(n+.5)*.4/count
            cube('Drawer front',(x,-d/2+.04,z),(.445,.035,.37/count),dark)
            cube('Drawer pull',(x,-d/2+.005,z+.02),(.23,.035,.022),chrome)
    if mobile:
        cube('Side handle',(w/2+.05,0,h-.12),(.08,.28,.04),chrome)
    if station:
        for x in (-w/2+.06,w/2-.06):
            cube('Panel upright',(x,d/2+.02,h+.30),(.045,.045,.60),steel)
        perforated(w-.10,.60,d/2+.015,h,steel)
        cube('Upper shelf',(0,d/2-.10,h+.60),(w-.12,.30,.035),steel)
        cube('Light strip',(0,d/2-.12,h+.57),(w-.22,.06,.025),accent)
        cube('Cable tray',(0,d/2,h-.16),(w-.20,.10,.05),dark)
    bpy.ops.export_scene.gltf(filepath=os.path.join(out,name+'.glb'),export_format='GLB',export_apply=True)

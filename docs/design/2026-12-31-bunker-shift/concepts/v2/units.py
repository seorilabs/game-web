"""blender -b --factory-startup -P units.py -- /absolute/path/units.png"""
import bpy, bmesh, math, sys
from mathutils import Vector, Quaternion
from math import cos,sin,pi
s=bpy.context.scene
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.samples=6
s.cycles.use_denoising=False
s.cycles.max_bounces=2
s.render.resolution_x=112*8
s.render.resolution_y=112*35
s.render.resolution_percentage=100
s.render.film_transparent=True
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.render.filepath=sys.argv[-1]
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world=bpy.data.worlds.new('ambient')
s.world.color=(.29,.35,.47)
def obj(data,p):
    ob=bpy.data.objects.new(data.name,data)
    s.collection.objects.link(ob)
    ob.location=p
    return ob
cam=bpy.data.cameras.new('overhead')
cam.type='ORTHO'
cam.ortho_scale=35*3.94
cam.clip_end=400
s.camera=obj(cam,(0,-90,120))
s.camera.rotation_euler=(math.atan2(3,4),0,0)
for x,y,z,k,c in [(-5,-3,7,5.8,(1,.9,.75)),(1,5,3,5,(.62,.79,1)),(5,-4,1,1.5,(.81,.88,.99))]:
    l=bpy.data.lights.new('rim','SUN')
    l.energy=k
    l.color=c
    l.angle=.25
    obj(l,(0,0,0)).rotation_euler=Vector((-x,-y,-z)).to_track_quat('-Z','Y').to_euler()
cache={}
def shape(name,color,xyz,scale,rot=None):
    if (name,color) not in cache:
        m=bpy.data.meshes.new(name+color)
        bm=bmesh.new()
        if name=='block':
            bmesh.ops.create_cube(bm,size=2)
            bmesh.ops.bevel(bm,geom=list(bm.edges),offset=.22,segments=1,affect='EDGES')
        elif name=='ball': bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1)
        else: bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=True,segments=10,radius1=1,radius2=.04 if name=='spike' else 1,depth=2)
        bm.to_mesh(m)
        bm.free()
        mat=bpy.data.materials.get(color) or bpy.data.materials.new(color)
        mat.use_nodes=True
        bs=mat.node_tree.nodes.get('Principled BSDF')
        rgb=tuple((int(color[q:q+2],16)/255)**2.2 for q in (0,2,4))+(1,)
        bs.inputs['Base Color'].default_value=rgb
        bs.inputs['Metallic'].default_value=.38
        bs.inputs['Roughness'].default_value=.33
        if color.endswith('+'):
            bs.inputs['Emission Color'].default_value=rgb
            bs.inputs['Emission Strength'].default_value=3.4
        m.materials.append(mat)
        cache[(name,color)]=m
    o=obj(cache[(name,color)],origin+turn@Vector(xyz))
    o.rotation_mode='QUATERNION'
    o.rotation_quaternion=turn@(rot or Quaternion())
    o.scale=scale
def box(color,xyz,scale):shape('block',color,xyz,scale)
def ball(color,xyz,scale):shape('ball',color,xyz,scale)
def rod(color,a,b,r,sharp=False):
    v=Vector(b)-Vector(a)
    shape('spike' if sharp else 'rod',color,(Vector(a)+Vector(b))/2,(r,r,v.length/2),v.to_track_quat('Z','X'))
ink,metal,edge='101824','445265','9eb4c5'
def guard(k,t):
    suit=['088ca0','ef5822','7344be'][k]
    gem=['57ffff+','ffad27+','fb85ff+'][k]
    # knees, greaves, shoulder armour, double fuel tanks and shrouded power pack
    for j in [-1,1]:
        step=j*t*.36
        knee=(.13+step*.44,j*.22,.48+.11*abs(t))
        heel=(-.08+step,j*.23,.2)
        rod(ink,(0,j*.14,.92),knee,.166)
        rod(metal,knee,heel,.152)
        box(suit,knee,(.154,.144,.151))
        box(ink,(step,j*.24,.112),(.23,.155,.113))
        upper=(.023,j*.385,1.34)
        elbow=(.2 if j<0 else .45,j*.4,1.04)
        hand=(.45 if j<0 else .77,-.25 if j<0 else -.02,1.2)
        rod(ink,upper,elbow,.142)
        rod(metal,elbow,hand,.14)
        ball(ink,hand,(.16,.16,.15))
        shoulder=.27 if k==1 else (.225 if k==0 else .19)
        box(suit,upper,(.27,shoulder,shoulder))
        box(edge,(.065,j*.4,1.34+shoulder),(.046,.15,.008))
        if k==1:
            rod(ink,(-.36,j*.164,.68),(-.36,j*.164,1.69),.158)
            rod('dc4f21',(-.36,j*.164,.8),(-.36,j*.164,1.55),.17)
            ball('f9ad46',(-.36,j*.164,1.56),(.14,.14,.15))
    box(ink,(0,0,1.1),(.29,.305,.397))
    box(suit,(.16,0,1.24),(.185,.31,.224))
    if k!=1:
        box(metal,(-.28,0,1.18),(.175,.29,.31))
        box(suit,(-.4,0,1.23),(.09,.23,.23))
        box(gem,(-.45,0,1.47),(.058,.171,.023))
    ball(ink,(.125,0,1.63),(.266,.241,.25))
    ball(suit if k!=2 else metal,(.066,0,1.758),(.267,.246,.222))
    box(gem,(.348,0,1.69),(.056,.208,.052))
    box(ink,(.6,-.25,1.23),(.45,.106,.135))
    box(metal,(.69,-.255,1.32),(.299,.121,.069))
    length=[1.38,1.26,1.76][k]
    rod(ink,(.94,-.25,1.22),(length,-.25,1.22),.166 if k==1 else .06)
    rod(edge,(length-.18,-.25,1.22),(length-.04,-.25,1.22),.17 if k==1 else .083)
    if k==2:rod(gem,(.55,-.26,1.455),(.86,-.26,1.455),.075)
    if k==1:ball(gem,(length,-.25,1.22),(.079,.1,.1))
def drone(k,t):
    shell=['ae282a','ee5819','602755','973845'][k-3]
    flesh='351826'
    ivory='e4b989'
    eye='ff571f+'
    ball(flesh,(0,0,.5),(.91,.47,.37))
    for i in range(4):
        x=.22-.34*i
        ball(shell,(x,0,.6),(.345,.48-.055*i,.365-.04*i))
        if k>=5:
            rod(ivory,(x,0,.8),(x-.42,0,1.35 if k==6 else 1.12),.132,True)
    ball(flesh,(.77,0,.55),(.45,.45,.39))
    for j in [-1,1]:
        for i in range(3):
            x=.52-i*.58
            z=j*(1-2*(i%2))*t*.34
            mid=(x+z,.82*j,.65)
            end=(x+.35-i*.46+z,j*(1.17 if k>=5 else 1.06),.13+abs(z)*.5)
            rod(shell,(x,j*.28,.4),mid,.112)
            ball(ink,mid,(.129,.13,.127))
            rod(flesh,mid,end,.11,True)
        ball(shell,(.6,j*.236,.69),(.445,.243,.311))
        ball(eye,(1.14,j*.216,.683),(.115,.083,.084))
        rod(ivory,(.87,j*.382,.46),(1.55,j*.13,.326),.146,True)
        if k>=5:
            rod(shell,(.3,j*.4,.56),(.9,j*.88,1.1),.17)
            rod(ivory,(.9,j*.88,1.1),(1.62,j*.63,.5),.183,True)
        if k==6:
            for i in range(3):rod(shell,(-.1-.23*i,j*.27,.58),(-.37-.46*i,j*1.35,1.47-.13*i),.22,True)
    if k==4:rod(shell,(-.88,0,.47),(-1.78,0,.65),.195,True)
for k in range(7):
    for frame,t in enumerate((0,-1,-.24,1,.24)):
        for d in range(8):
            v=(17-k*5-frame)*3.94
            origin=Vector(((d-3.5)*3.94,v*.8,v*.6-(1.0 if k<3 else .6)))
            turn=Quaternion((0,0,1),-pi*d/4)
            (guard if k<3 else drone)(k,t)
bpy.ops.render.render(write_still=True)

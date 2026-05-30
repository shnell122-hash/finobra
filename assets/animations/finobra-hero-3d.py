"""
FinObra Hero 3D — Brutalist Industrial Animation
Custom perspective renderer: numpy + Pillow only
600×600px · 12fps · 108 frames (9s)
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import math, os

# ── Palette ──────────────────────────────────────────────────────────────────
CONCRETE = (229, 229, 229)
VOID     = (26,  26,  26)
ORANGE   = (255, 107,   0)
BLUE     = (0,   31,   63)
GREEN    = (0,  255,  102)
GREY     = (120, 120, 120)
LGREY    = (175, 175, 175)
DKGREY   = (55,  55,  55)
MGREY    = (95,  95,  95)
WHITE    = (255, 255, 255)

W, H = 600, 600
FPS  = 12
N    = 108     # 9 s × 12 fps

# ── Math helpers ─────────────────────────────────────────────────────────────
def clamp(v, lo=0., hi=1.): return float(max(lo, min(hi, float(v))))
def ease_out(t):             t=clamp(t); return 1-(1-t)**3
def ease_in_out(t):          t=clamp(t); return t*t*(3-2*t)
def lerp(a,b,t):             return a+(b-a)*clamp(t)
def lerp_i(a,b,t):           return int(round(lerp(a,b,t)))
def lerp_c(c1,c2,t):         return tuple(lerp_i(a,b,t) for a,b in zip(c1,c2))
def phase_t(t, t0, t1):      return clamp((t-t0)/max(t1-t0,1e-8))
def blend(c, bg, a):
    return tuple(int(bg[i]+(c[i]-bg[i])*a) for i in range(3))

def cam_kf_interp(fi, keyframes):
    """Smooth interpolation across camera keyframes [(frame,az,el,dist),...]"""
    if fi <= keyframes[0][0]:  return keyframes[0][1:]
    if fi >= keyframes[-1][0]: return keyframes[-1][1:]
    for i in range(len(keyframes)-1):
        f0,*v0 = keyframes[i]; f1,*v1 = keyframes[i+1]
        if f0 <= fi <= f1:
            t = ease_in_out((fi-f0)/(f1-f0))
            return [lerp(a,b,t) for a,b in zip(v0,v1)]
    return keyframes[-1][1:]

# ── Camera ────────────────────────────────────────────────────────────────────
CAM_TARGET = np.array([0., 0., 3.5])  # look at mid-building

def get_view(az_deg, el_deg, dist):
    az = math.radians(az_deg)
    el = math.radians(el_deg)
    pos = np.array([
        dist*math.cos(el)*math.cos(az),
        dist*math.cos(el)*math.sin(az),
        dist*math.sin(el)
    ]) + CAM_TARGET

    fwd = CAM_TARGET - pos
    fwd /= np.linalg.norm(fwd)

    up_hint = np.array([0.,1.,0.]) if abs(fwd[2]) > 0.98 else np.array([0.,0.,1.])
    right = np.cross(fwd, up_hint); right /= np.linalg.norm(right)
    up    = np.cross(right, fwd)

    M = np.eye(4)
    M[0,:3]=right;  M[0,3]=-np.dot(right,pos)
    M[1,:3]=up;     M[1,3]=-np.dot(up,pos)
    M[2,:3]=-fwd;   M[2,3]= np.dot(fwd,pos)
    return M, pos

def project_pts(pts3d, M, fov=55):
    """pts3d: (N,3) → screen (N,2), depths (N,), valid (N,)
    In look-at convention, forward is -Z: points in front have v[2] < 0.
    We use -v[2] for perspective divide and return positive depth."""
    p4 = np.ones((len(pts3d),4)); p4[:,:3]=pts3d
    v  = (M @ p4.T).T
    d  = v[:,2]; valid = d < -0.05          # in front of camera
    neg_d = np.where(valid, -d, 1.0)        # positive denominator
    f  = 1./math.tan(math.radians(fov/2))
    sx = np.where(valid, v[:,0]*f/neg_d, 0)
    sy = np.where(valid, v[:,1]*f/neg_d, 0)
    px = np.clip(((sx+1)*W/2).astype(int), -2000, 2000)
    py = np.clip(((1-sy)*H/2).astype(int), -2000, 2000)
    return np.stack([px,py],axis=1), neg_d, valid   # depth = positive -v[2]

def project1(pt3d, M, fov=55):
    """Single point → (screen_xy, depth) or (None, None)"""
    p4 = np.array([*pt3d,1.]); v = M@p4
    if v[2] > -0.05: return None, None      # behind or at camera
    f  = 1./math.tan(math.radians(fov/2))
    denom = -v[2]
    px = int((v[0]*f/denom+1)*W/2)
    py = int((1-v[1]*f/denom)*H/2)
    return (px,py), denom

# ── Directional light ─────────────────────────────────────────────────────────
_L = np.array([0.55,-0.30,0.78]); _L/=np.linalg.norm(_L)
_AMB, _DIF = 0.32, 0.68

def lit(base_c, n3):
    n = np.array(n3,float)
    s = clamp(_AMB + _DIF*max(0.,float(np.dot(n,_L))))
    return tuple(max(0,min(255,int(c*s))) for c in base_c)

# ── Box factory ───────────────────────────────────────────────────────────────
def make_box(cx,cy,cz, w,d,h, color, outline=VOID, alpha=1.0):
    """Return list of face dicts with per-face shaded colours."""
    if alpha < 0.01: return []
    hw,hd = w/2,d/2
    if h < 0.001: h = 0.001
    v = [
        (cx-hw,cy-hd,cz  ),(cx+hw,cy-hd,cz  ),(cx+hw,cy+hd,cz  ),(cx-hw,cy+hd,cz  ),
        (cx-hw,cy-hd,cz+h),(cx+hw,cy-hd,cz+h),(cx+hw,cy+hd,cz+h),(cx-hw,cy+hd,cz+h),
    ]
    c_top = tuple(min(255,int(c*1.18)) for c in color)
    c_fr  = color
    c_rt  = tuple(int(c*0.83) for c in color)
    c_lft = tuple(int(c*0.76) for c in color)
    c_bk  = tuple(int(c*0.62) for c in color)

    def ba(c): return blend(c, CONCRETE, alpha)
    def bo(c): return blend(c, CONCRETE, alpha)

    return [
        {'verts3d':[v[4],v[5],v[6],v[7]],'normal':(0,0,1), 'base_color':ba(c_top),'outline':bo(outline)},
        {'verts3d':[v[0],v[1],v[5],v[4]],'normal':(0,-1,0),'base_color':ba(c_fr), 'outline':bo(outline)},
        {'verts3d':[v[2],v[3],v[7],v[6]],'normal':(0,1,0), 'base_color':ba(c_bk), 'outline':bo(outline)},
        {'verts3d':[v[0],v[3],v[7],v[4]],'normal':(-1,0,0),'base_color':ba(c_lft),'outline':bo(outline)},
        {'verts3d':[v[1],v[2],v[6],v[5]],'normal':(1,0,0), 'base_color':ba(c_rt), 'outline':bo(outline)},
    ]

# ── Scene builder ─────────────────────────────────────────────────────────────
COL_XY   = [(-3.0,-3.0),(3.0,-3.0),(3.0,3.0),(-3.0,3.0)]
FLOOR_ZS = [2.5, 5.0, 7.5]

def build_scene(fi):
    t = fi/N
    faces = []

    # Ground plate
    g_a = ease_out(phase_t(t,0,0.08))
    faces += make_box(0,0,-0.35, 10.5,10.5,0.35, GREY, alpha=g_a)

    # Columns (grow up, frames 12-38)
    c_p = ease_out(phase_t(t,0.11,0.35))
    c_h = lerp(0.02, 8.2, c_p)
    for cx,cy in COL_XY:
        faces += make_box(cx,cy,0,  0.50,0.50,c_h, MGREY)
        faces += make_box(cx,cy,0,  1.25,0.15,c_h, LGREY)
        faces += make_box(cx,cy,0,  0.15,1.25,c_h, LGREY)

    # Floor plates (drop in from above, staggered)
    for idx,fz in enumerate(FLOOR_ZS):
        t0 = 0.22+idx*0.07; t1 = t0+0.11
        fp = ease_out(phase_t(t,t0,t1))
        if fp<=0: continue
        drop_z = lerp(fz+2.8, fz, fp)
        faces += make_box(0,0,drop_z, 7.6,7.6,0.18, LGREY, alpha=min(fp*2,1.))

    # Workers (rise from below floor 1, staggered start frames 45-60)
    W_DEF = [(-1.5,-1.0,2.5,0.48,1.24),
             ( 0.0, 0.0,2.5,0.50,1.32),
             ( 1.5, 1.0,2.5,0.46,1.18)]
    for wi,(wx,wy,wz,ww,wh) in enumerate(W_DEF):
        t_s=0.42+wi*0.03; t_e=t_s+0.10
        wp = ease_out(phase_t(t,t_s,t_e))
        if wp<=0: continue
        off = lerp(2.2,0,wp)
        wz2 = wz - off
        faces += make_box(wx,wy,wz2,           ww,  ww*0.88,wh,  VOID, alpha=wp)
        faces += make_box(wx,wy,wz2+wh,        ww*0.92,ww*0.82,ww*0.9,VOID, alpha=wp)
        faces += make_box(wx,wy,wz2+wh+ww*0.9, ww*1.3,ww,0.22, ORANGE, alpha=wp)

    # Scan plane marker (handled as blend pass — insert sentinel)
    sp = phase_t(t,0.54,0.70)
    if sp > 0:
        if sp < 0.5:
            sz = lerp(2.35, 5.8, ease_in_out(sp*2))
        else:
            sz = lerp(5.8, 2.35, ease_in_out((sp-0.5)*2))
        faces.append({'__scan':True,'z':sz,'alpha':min(sp*4,0.55)})

    # Pi edge node
    pi_a = ease_out(phase_t(t,0.68,0.76))
    if pi_a > 0:
        faces += make_box(4.4,4.4,9.1, 1.3,1.1,0.20, BLUE, alpha=pi_a)
        for pr in range(2):
            for pc in range(2):
                faces += make_box(3.95+pc*0.55, 4.0+pr*0.45, 9.30, 0.14,0.14,0.22, LGREY, alpha=pi_a)

    # Data packets (tiny boxes travel path)
    d_p = phase_t(t,0.68,0.82)
    PATH3D = [(0,0,4.5),(2.0,2.0,7.0),(4.4,4.4,9.3)]
    if d_p > 0:
        for pk in range(3):
            pk_del = pk*0.13
            pkt = clamp((d_p-pk_del)/max(1-pk_del,1e-6))
            if pkt<=0: continue
            segs=len(PATH3D)-1
            idx2=min(int(pkt*segs),segs-1)
            lt2=pkt*segs-idx2
            p0c=np.array(PATH3D[idx2]); p1c=np.array(PATH3D[idx2+1])
            pp=p0c+(p1c-p0c)*lt2
            faces += make_box(pp[0],pp[1],pp[2], 0.24,0.24,0.24, BLUE, alpha=1.0)

    # Compliance stamps (flat boxes)
    S_DEF = [(-4.0,-2.0,6.5, 2.4,0.14,0.90),
             ( 4.0,-2.0,6.0, 2.4,0.14,0.90),
             ( 0.0,-4.6,7.6, 3.0,0.14,0.90)]
    st_p = phase_t(t,0.78,0.88)
    for si,(_sx,_sy,_sz,_sw,_sd,_sh) in enumerate(S_DEF):
        sd2=si*0.08; spp=ease_out(clamp((st_p-sd2)/max(1-sd2,1e-6)))
        if spp<=0: continue
        gc_c = tuple(int(CONCRETE[i]*0.72+GREEN[i]*0.28) for i in range(3))
        faces += make_box(_sx,_sy,_sz, _sw*spp,_sd,_sh*spp, gc_c, outline=GREEN, alpha=spp)

    # Logo shadow (thin dark boxes on ground)
    lg_p = ease_out(phase_t(t,0.86,0.96))
    if lg_p > 0:
        faces += make_box(-1.5,-5.0,-0.33, 3.2,0.12,0.16, DKGREY, alpha=lg_p)
        faces += make_box(-3.2,-4.3,-0.33, 0.12,0.9,0.16, DKGREY, alpha=lg_p)
        faces += make_box( 1.8,-4.3,-0.33, 0.12,0.9,0.16, DKGREY, alpha=lg_p)

    return faces

# ── Font setup ────────────────────────────────────────────────────────────────
try:
    FONT_SM = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",10)
    FONT_MD = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",13)
    FONT_XL = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",44)
except Exception:
    FONT_SM=FONT_MD=FONT_XL=ImageFont.load_default()

# ── Camera keyframes ──────────────────────────────────────────────────────────
CAM_KF = [
    (0,  212, 68, 23),
    (28, 228, 42, 18),
    (58, 248, 30, 16),
    (88, 272, 27, 15),
    (108,298, 32, 17),
]

# ── Main render loop ──────────────────────────────────────────────────────────
frames = []
print(f"Rendering {N} frames …")

for fi in range(N):
    t = fi / N
    az, el, dist = cam_kf_interp(fi, CAM_KF)
    M, cam_pos   = get_view(az, el, dist)

    scene  = build_scene(fi)
    reg    = [f for f in scene if 'verts3d' in f]
    specials = [f for f in scene if '__scan' in f]

    # ── 3D render ─────────────────────────────────────────────────────────────
    img  = Image.new('RGB',(W,H),CONCRETE)
    draw = ImageDraw.Draw(img)

    # Blueprint grid
    g_a = ease_out(phase_t(t,0,0.10))
    if g_a > 0:
        gc = blend((208,208,208), CONCRETE, g_a)
        for gx in range(0,W,30): draw.line([(gx,0),(gx,H)], fill=gc, width=1)
        for gy in range(0,H,30): draw.line([(0,gy),(W,gy)], fill=gc, width=1)

    # Project + cull regular faces
    proj = []
    for face in reg:
        verts = np.array(face['verts3d'])
        center= verts.mean(axis=0)
        n     = np.array(face['normal'],float)
        if np.dot(n, cam_pos-center) <= 0: continue
        pts2d, depths, valid = project_pts(verts, M)
        if not np.all(valid): continue
        proj.append({
            'depth': depths.mean(),
            'pts2d': [tuple(p) for p in pts2d],
            'color': face['base_color'],
            'outline': face['outline'],
        })

    proj.sort(key=lambda f: -f['depth'])

    for pf in proj:
        try: draw.polygon(pf['pts2d'], fill=pf['color'], outline=pf['outline'])
        except Exception: pass

    # Brace lines (projected 2D)
    br_p = ease_out(phase_t(t,0.28,0.50))
    if br_p > 0:
        brc = blend(MGREY, CONCRETE, br_p)
        BRACES = [
            ((-3,-3,0),(3,3,2.5)),(( 3,-3,0),(-3,3,2.5)),
            ((-3,-3,2.5),(3,3,5.0)),(( 3,-3,2.5),(-3,3,5.0)),
            ((-3,-3,5.0),(3,3,7.5)),(( 3,-3,5.0),(-3,3,7.5)),
        ]
        for p0b,p1b in BRACES:
            b0,d0 = project1(p0b,M); b1,d1 = project1(p1b,M)
            if b0 and b1: draw.line([b0,b1], fill=brc, width=2)

    # Scan-plane blend pass
    for sp_m in specials:
        sz = sp_m['z']; s_a = sp_m['alpha']
        scan_layer = img.copy()
        sl_draw = ImageDraw.Draw(scan_layer)
        sc3d = [(-1.3,-0.9,sz),(1.3,-0.9,sz),(1.3,0.9,sz),(-1.3,0.9,sz)]
        sc2d=[]; ok=True
        for sc in sc3d:
            p,_ = project1(sc,M)
            if p is None: ok=False; break
            sc2d.append(p)
        if ok:
            sl_draw.polygon(sc2d, fill=ORANGE)
            # Bright scan line at bottom edge of plane
            edge = [sc2d[0], sc2d[1]]
            sl_draw.line(edge, fill=WHITE, width=3)
        img  = Image.blend(img, scan_layer, alpha=s_a)
        draw = ImageDraw.Draw(img)  # refresh draw handle

    # ── 2D Overlays ───────────────────────────────────────────────────────────

    # Tag bottom-left
    ta = ease_out(phase_t(t,0,0.10))
    if ta>0:
        draw.text((8,H-18), "FINOBRA // OBRA-01", fill=blend(VOID,CONCRETE,ta), font=FONT_SM)

    # Biometric brackets + lock
    bio_t = phase_t(t,0.54,0.70)
    if bio_t > 0:
        bk_a = ease_out(phase_t(t,0.54,0.62))
        bk_c = blend(ORANGE,CONCRETE,bk_a)
        # Project worker B bounding box extremes
        wb_pts = [(-0.35,-0.35,2.45),(0.35,0.35,4.85)]
        prj=[(project1(p,M)[0]) for p in wb_pts]
        if all(p is not None for p in prj):
            bx0,by0 = prj[0]; bx1,by1 = prj[1]
            # ensure correct order
            bx0,bx1=min(bx0,bx1),max(bx0,bx1)
            by0,by1=min(by0,by1),max(by0,by1)
            arm=16
            for (ex,ey,dx,dy) in [(bx0,by0,1,1),(bx1,by0,-1,1),(bx0,by1,1,-1),(bx1,by1,-1,-1)]:
                draw.line([(ex,ey),(ex+dx*arm,ey)],fill=bk_c,width=3)
                draw.line([(ex,ey),(ex,ey+dy*arm)],fill=bk_c,width=3)

        # Face scan lines
        fsl_a = ease_out(phase_t(t,0.59,0.64))
        if fsl_a>0:
            hp,_ = project1((0,0,4.25),M)
            if hp:
                fc = blend(ORANGE,CONCRETE,fsl_a)
                for fy in range(hp[1]-14,hp[1]+10,4):
                    draw.line([(hp[0]-16,fy),(hp[0]+16,fy)], fill=fc, width=1)

        # Lock text
        lk_a = ease_out(phase_t(t,0.64,0.70))
        if lk_a>0:
            lp,_=project1((0,0,5.4),M)
            if lp:
                draw.text((lp[0]-28,lp[1]-5),"BIOMETRIC LOCK",
                          fill=blend(ORANGE,CONCRETE,lk_a), font=FONT_SM)

    # Data path (dashed line)
    dp_t = phase_t(t,0.68,0.82)
    if dp_t>0:
        PATH3D=[(0,0,4.5),(2.0,2.0,7.0),(4.4,4.4,9.3)]
        p2ds=[project1(p,M)[0] for p in PATH3D]
        dc = blend(BLUE,CONCRETE,dp_t)
        for si in range(len(p2ds)-1):
            pa,pb=p2ds[si],p2ds[si+1]
            if pa and pb:
                dx2=pb[0]-pa[0]; dy2=pb[1]-pa[1]
                ln=math.hypot(dx2,dy2)
                if ln<1: continue
                steps=int(ln/5)
                for s in range(0,steps,2):
                    lt=s/steps; lt2=min((s+1)/steps,1)
                    draw.line([(int(pa[0]+dx2*lt),int(pa[1]+dy2*lt)),
                               (int(pa[0]+dx2*lt2),int(pa[1]+dy2*lt2))],
                               fill=dc,width=2)

    # Compliance stamp text
    STXT=[(-4.0,-2.0,6.5,"REPSE","> VALIDADO"),
          ( 4.0,-2.0,6.0,"SIROC","> ACTIVO"),
          ( 0.0,-4.6,7.6,"IMSS//SAT","COMPLIANCE OK")]
    stp=phase_t(t,0.78,0.88)
    for si,(sx3,sy3,sz3,l1,l2) in enumerate(STXT):
        sd=si*0.08; spp=ease_out(clamp((stp-sd)/max(1-sd,1e-6)))
        if spp<=0: continue
        sp2,_=project1((sx3,sy3,sz3),M)
        if sp2:
            tc=blend(VOID,CONCRETE,spp)
            draw.text((sp2[0]-20,sp2[1]-10),l1,fill=tc,font=FONT_SM)
            draw.text((sp2[0]-20,sp2[1]+1), l2,fill=tc,font=FONT_SM)

    # FINOBRA logo
    lp2=ease_out(phase_t(t,0.86,0.97))
    if lp2>0:
        ly=lerp_i(320,258,lp2)
        try:
            fw=FONT_XL.getbbox("FIN");  fin_w=fw[2]-fw[0]
            sw2=FONT_XL.getbbox("//");  sep_w=sw2[2]-sw2[0]
            ow=FONT_XL.getbbox("OBRA"); obra_w=ow[2]-ow[0]
            tot=fin_w+sep_w+obra_w; lx=W//2-tot//2
            # backing rect
            draw.rectangle([lx-10,ly-8,lx+tot+10,ly+52],fill=CONCRETE)
            mc=blend(VOID,CONCRETE,lp2); sc2=blend(ORANGE,CONCRETE,lp2)
            draw.text((lx,         ly),"FIN",  fill=mc,font=FONT_XL)
            draw.text((lx+fin_w,   ly),"//",   fill=sc2,font=FONT_XL)
            draw.text((lx+fin_w+sep_w,ly),"OBRA",fill=mc,font=FONT_XL)
            tl_a=ease_out(phase_t(t,0.90,0.97))
            draw.text((W//2-108,ly+50),"COMPLIANCE · NOMINA · FINTECH",
                      fill=blend(VOID,CONCRETE,tl_a),font=FONT_SM)
        except Exception:
            draw.text((W//2-50,ly),"FINOBRA",fill=blend(VOID,CONCRETE,lp2))

    # Progress bar
    if t>=0.68:
        bar_f=ease_out(phase_t(t,0.68,1.0))
        draw.rectangle([0,H-5,int(W*bar_f),H],fill=ORANGE)

    # Blink
    if fi%12<7 and t>0.02:
        ba2=ease_out(phase_t(t,0,0.08))
        bc2=blend(ORANGE,CONCRETE,ba2)
        draw.rectangle([8,H-13,13,H-8],fill=bc2)
        draw.text((17,H-15),"SISTEMA ACTIVO",fill=bc2,font=FONT_SM)

    # Bracket pulse orange→green
    if t>=0.64:
        pm=ease_in_out(phase_t(t,0.94,1.0))
        pc=(lerp_i(ORANGE[0],GREEN[0],pm),lerp_i(ORANGE[1],GREEN[1],pm),lerp_i(ORANGE[2],GREEN[2],pm))
        hp2,_=project1((0,0,4.3),M)
        if hp2:
            cx2,cy2=hp2; arm2=20
            for (dx3,dy3) in [(1,1),(-1,1),(1,-1),(-1,-1)]:
                ex2,ey2=cx2+dx3*arm2, cy2+dy3*arm2
                draw.line([(ex2,ey2),(ex2-dx3*9,ey2)],fill=pc,width=3)
                draw.line([(ex2,ey2),(ex2,ey2-dy3*9)],fill=pc,width=3)

    frames.append(img)
    if fi%18==0: print(f"  {fi}/{N}")

# ── Save via imageio (reliable frame count) ───────────────────────────────────
import imageio, numpy as np
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)),'finobra-hero-3d.gif')
print("Saving…")
frame_arrays = [np.array(f) for f in frames]
imageio.mimsave(OUT, frame_arrays, fps=FPS, loop=0)
sz = os.path.getsize(OUT)
print(f"Done  {OUT}")
print(f"  {len(frames)} frames · {FPS}fps · {sz/1024:.0f} KB")

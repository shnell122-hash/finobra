"""
FinObra Hero 3D v2 — Wireframe Industrial Animation
Key improvements from CAD/SVG research:
  - Pure wireframe (edge lines only, like Three.js SVGRenderer)
  - True I-beam cross-section geometry (flanges + web)
  - Glow/bloom effect for orange elements (DrawSVG-style multi-pass)
  - Dark void background for maximum contrast
  - Depth-modulated line brightness (close=bright, far=dim)
  - Progressive edge reveal (DrawSVGPlugin equivalent)
numpy + Pillow only · 600×600 · 12fps · 108 frames (9s)
"""
import numpy as np
from PIL import Image, ImageDraw, ImageFont
import math, os, imageio

# ── Palette ───────────────────────────────────────────────────────────────────
BG       = (10,  10,  10)
GRID_C   = (30,  32,  34)
STEEL    = (200, 208, 215)
STEEL_DIM= (80,  85,  90)
ORANGE   = (255, 107,   0)
BLUE_LT  = (90, 160, 255)
GREEN    = (0,  255, 102)
WHITE    = (255, 255, 255)

W, H = 600, 600
FPS  = 12
N    = 108

# ── Helpers ───────────────────────────────────────────────────────────────────
def clamp(v, lo=0., hi=1.): return float(max(lo, min(hi, float(v))))
def ease_out(t):             t=clamp(t); return 1-(1-t)**3
def ease_in_out(t):          t=clamp(t); return t*t*(3-2*t)
def lerp(a, b, t):           return a+(b-a)*clamp(t)
def lerp_i(a, b, t):         return int(round(lerp(a,b,t)))
def lerp_c(c1, c2, t):       return tuple(lerp_i(a,b,t) for a,b in zip(c1,c2))
def phase_t(t, t0, t1):      return clamp((t-t0)/max(t1-t0, 1e-8))
def blend(c, bg, a):         return tuple(int(bg[i]+(c[i]-bg[i])*a) for i in range(3))

def cam_kf(fi, kfs):
    if fi <= kfs[0][0]:  return kfs[0][1:]
    if fi >= kfs[-1][0]: return kfs[-1][1:]
    for i in range(len(kfs)-1):
        f0,*v0=kfs[i]; f1,*v1=kfs[i+1]
        if f0<=fi<=f1:
            t=ease_in_out((fi-f0)/(f1-f0))
            return [lerp(a,b,t) for a,b in zip(v0,v1)]
    return kfs[-1][1:]

# ── Camera ────────────────────────────────────────────────────────────────────
CAM_TGT = np.array([0., 0., 3.8])

def get_view(az_deg, el_deg, dist):
    az=math.radians(az_deg); el=math.radians(el_deg)
    pos=np.array([dist*math.cos(el)*math.cos(az),
                  dist*math.cos(el)*math.sin(az),
                  dist*math.sin(el)])+CAM_TGT
    fwd=CAM_TGT-pos; fwd/=np.linalg.norm(fwd)
    uh=np.array([0.,1.,0.]) if abs(fwd[2])>0.98 else np.array([0.,0.,1.])
    right=np.cross(fwd,uh); right/=np.linalg.norm(right)
    up=np.cross(right,fwd)
    M=np.eye(4)
    M[0,:3]=right;  M[0,3]=-np.dot(right,pos)
    M[1,:3]=up;     M[1,3]=-np.dot(up,pos)
    M[2,:3]=-fwd;   M[2,3]= np.dot(fwd,pos)
    return M, pos

def proj1(pt, M, fov=52):
    p4=np.array([*pt,1.]); v=M@p4
    if v[2]>-0.05: return None, None
    f=1./math.tan(math.radians(fov/2)); d=-v[2]
    return (int((v[0]*f/d+1)*W/2), int((1-v[1]*f/d)*H/2)), d

# ── Glow line (multi-pass bloom) ──────────────────────────────────────────────
def glow_line(draw, p0, p1, color, w=2, passes=4):
    """DrawSVG-equivalent: draw bloom passes then bright core."""
    if not (p0 and p1): return
    for i in range(passes):
        a = 0.05 + i * 0.07
        lw = w + (passes-i)*3
        draw.line([p0,p1], fill=blend(color,BG,a), width=max(1,lw))
    draw.line([p0,p1], fill=color, width=w)

def dim_line(draw, p0, p1, color, w=1):
    if p0 and p1: draw.line([p0,p1], fill=color, width=w)

def depth_col(base, d, near=6., far=22.):
    t = clamp((d-near)/(far-near))
    b = lerp(1.0, 0.30, t)
    return tuple(max(0,int(c*b)) for c in base)

# ── Geometry: true I-beam cross-section ───────────────────────────────────────
def ibeam_column(cx, cy, z0, z1, fw=1.30, ft=0.17, ww=0.38, wd=0.11):
    """
    Vertical I-beam column. Returns list of 3D edge pairs.
    fw=flange width, ft=flange thickness, ww=web half-width, wd=web depth.
    Cross section (H-beam viewed from end):
        ┌─────────────┐
        └──┐       ┌──┘   ← top/bottom flanges (fw wide, ft tall)
           │       │      ← web (ww*2 wide, wd deep)
        ┌──┘       └──┐
        └─────────────┘
    """
    hw = fw/2; hfd = fw/5.5; hww = ww/2; hwd = wd/2

    def ring(corners):
        return [(corners[i], corners[(i+1)%len(corners)]) for i in range(len(corners))]
    def join(a_list, b_list):
        return [(a_list[i], b_list[i]) for i in range(min(len(a_list),len(b_list)))]

    edges = []
    # For each key Z plane (bottom-of-bot-flange, top-of-bot-flange=web-start,
    #                        web-end=bot-of-top-flange, top-of-top-flange):
    zs = [z0, z0+ft, z1-ft, z1]

    for z in zs:
        # Cross-section at this Z:
        #   bot & top flange planes: full H-cross-section ring
        #   web planes: same ring
        # H-shape ring (12 points, clockwise from bottom-left):
        pts = [
            (cx-hw, cy-hfd, z), (cx-hw, cy+hfd, z),   # left flange left edge (front,back)
            (cx-hww,cy+hfd, z), (cx-hww,cy+hwd, z),   # left web junction (left)
            (cx+hww,cy+hwd, z), (cx+hww,cy+hfd, z),   # right web junction (back)
            (cx+hw, cy+hfd, z), (cx+hw, cy-hfd, z),   # right flange right edge
            (cx+hww,cy-hfd, z), (cx+hww,cy-hwd, z),   # right web junction (front)
            (cx-hww,cy-hwd, z), (cx-hww,cy-hfd, z),   # left web junction (front)
        ]
        edges += ring(pts)

    # Vertical edges: connect each cross-section vertex across Z planes
    # Compute the 12-point cross section for each of the 4 Z planes
    all_rings = []
    for z in zs:
        pts = [
            (cx-hw, cy-hfd, z),(cx-hw, cy+hfd, z),
            (cx-hww,cy+hfd, z),(cx-hww,cy+hwd, z),
            (cx+hww,cy+hwd, z),(cx+hww,cy+hfd, z),
            (cx+hw, cy+hfd, z),(cx+hw, cy-hfd, z),
            (cx+hww,cy-hfd, z),(cx+hww,cy-hwd, z),
            (cx-hww,cy-hwd, z),(cx-hww,cy-hfd, z),
        ]
        all_rings.append(pts)

    for ri in range(len(zs)-1):
        edges += join(all_rings[ri], all_rings[ri+1])

    return edges

def floor_slab(z, x0=-3.5, x1=3.5, y0=-3.5, y1=3.5, thick=0.18):
    """Thin rectangular slab at height z. Returns edge list."""
    edges = []
    for zz in [z, z+thick]:
        corners = [(x0,y0,zz),(x1,y0,zz),(x1,y1,zz),(x0,y1,zz)]
        edges += [(corners[i],corners[(i+1)%4]) for i in range(4)]
    # Verticals
    for x in [x0,x1]:
        for y in [y0,y1]:
            edges.append(((x,y,z),(x,y,z+thick)))
    # Cross lines on top (grid feel)
    cx2 = (x0+x1)/2
    cy2 = (y0+y1)/2
    edges.append(((cx2,y0,z+thick),(cx2,y1,z+thick)))
    edges.append(((x0,cy2,z+thick),(x1,cy2,z+thick)))
    return edges

def worker_wireframe(cx, cy, z_base):
    """Geometric wireframe figure. Returns edge list."""
    edges = []
    def box_edges(bx,by,bz, bw,bd,bh):
        hw,hd = bw/2,bd/2
        c=[(bx-hw,by-hd,bz),(bx+hw,by-hd,bz),(bx+hw,by+hd,bz),(bx-hw,by+hd,bz),
           (bx-hw,by-hd,bz+bh),(bx+hw,by-hd,bz+bh),(bx+hw,by+hd,bz+bh),(bx-hw,by+hd,bz+bh)]
        es=[(0,1),(1,2),(2,3),(3,0),(4,5),(5,6),(6,7),(7,4),
            (0,4),(1,5),(2,6),(3,7)]
        return [(c[i],c[j]) for i,j in es]
    edges += box_edges(cx,cy,z_base,   0.44,0.34,1.22)   # body
    edges += box_edges(cx,cy,z_base+1.22, 0.38,0.30,0.42)   # head
    # Helmet (orange later)
    hel = box_edges(cx,cy,z_base+1.64, 0.55,0.38,0.20)
    return edges, hel

def diagonal_brace(p0, p1):
    """Simple diagonal brace as a thin cylinder approximation (just the line)."""
    return [(p0, p1)]

# ── Draw a partial edge (progress 0→1, DrawSVG equivalent) ───────────────────
def partial_edge(draw, p0, p1, progress, color, w=2, is_glow=False):
    if not (p0 and p1) or progress<=0: return
    progress=clamp(progress)
    mid=(lerp_i(p0[0],p1[0],progress), lerp_i(p0[1],p1[1],progress))
    if is_glow:
        glow_line(draw, p0, mid, color, w=w, passes=3)
    else:
        draw.line([p0,mid], fill=color, width=w)

# ── Scene ─────────────────────────────────────────────────────────────────────
COL_XY = [(-3.,-3.),(3.,-3.),(3.,3.),(-3.,3.)]
FLR_Z  = [2.5, 5.0, 7.5]
CAM_KFS = [
    (0,  215, 62, 24),
    (25, 232, 40, 19),
    (55, 250, 28, 16),
    (85, 275, 25, 15),
    (108,302, 30, 17),
]

try:
    FONT_SM = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",10)
    FONT_MD = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",13)
    FONT_XL = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",44)
except Exception:
    FONT_SM=FONT_MD=FONT_XL=ImageFont.load_default()

frames=[]
print(f"Rendering {N} frames…")

for fi in range(N):
    t = fi/N
    az, el, dist = cam_kf(fi, CAM_KFS)
    M, cam_pos   = get_view(az, el, dist)

    img  = Image.new('RGB',(W,H), BG)
    draw = ImageDraw.Draw(img)

    # ── Blueprint grid (dark) ──────────────────────────────────────────────
    g_a = ease_out(phase_t(t, 0, 0.10))
    if g_a > 0:
        gc = blend(GRID_C, BG, g_a)
        for gx in range(0,W,30): draw.line([(gx,0),(gx,H)],fill=gc,width=1)
        for gy in range(0,H,30): draw.line([(0,gy),(W,gy)],fill=gc,width=1)

    # ── Ground grid (3D, projected) ────────────────────────────────────────
    gnd_a = ease_out(phase_t(t, 0, 0.12))
    if gnd_a > 0:
        gnd_c = blend((40,45,50), BG, gnd_a)
        for gx in np.arange(-5,5.1,1):
            p0,_=proj1((gx,-5,-0.05),M); p1,_=proj1((gx,5,-0.05),M)
            dim_line(draw, p0, p1, gnd_c, w=1)
        for gy in np.arange(-5,5.1,1):
            p0,_=proj1((-5,gy,-0.05),M); p1,_=proj1((5,gy,-0.05),M)
            dim_line(draw, p0, p1, gnd_c, w=1)

    # ── I-beam columns: progressive DrawSVG reveal ────────────────────────
    for ci,(cx,cy) in enumerate(COL_XY):
        c_delay = ci * 0.055
        c_t = ease_out(phase_t(t, 0.11+c_delay, 0.40+c_delay))
        if c_t <= 0: continue
        # Height grows as column "draws" itself upward
        ch = lerp(0.01, 8.3, c_t)
        col_e = ibeam_column(cx, cy, 0, ch)
        for p0_3d, p1_3d in col_e:
            s0,d0 = proj1(p0_3d,M); s1,d1 = proj1(p1_3d,M)
            if s0 and s1:
                avg_d = ((d0 or 15)+(d1 or 15))/2
                dc = depth_col(STEEL, avg_d)
                draw.line([s0,s1], fill=dc, width=2)

    # ── Floor slabs drop in ────────────────────────────────────────────────
    for fi2,fz in enumerate(FLR_Z):
        t0=0.24+fi2*0.07; t1=t0+0.12
        fp=ease_out(phase_t(t,t0,t1))
        if fp<=0: continue
        drop_z=lerp(fz+2.5, fz, fp)
        slab_e=floor_slab(drop_z)
        for p0_3d,p1_3d in slab_e:
            s0,d0=proj1(p0_3d,M); s1,d1=proj1(p1_3d,M)
            if s0 and s1:
                avg_d=((d0 or 15)+(d1 or 15))/2
                dc=depth_col(blend(STEEL,(80,90,100),0.5), avg_d)
                draw.line([s0,s1], fill=dc, width=1)

    # ── Cross-braces (appear after floor 1) ───────────────────────────────
    br_p = ease_out(phase_t(t, 0.30, 0.52))
    if br_p > 0:
        BRACES=[
            ((-3,-3,0),(3,3,2.5)), ((3,-3,0),(-3,3,2.5)),
            ((-3,-3,2.5),(3,3,5.0)),((3,-3,2.5),(-3,3,5.0)),
            ((-3,-3,5.0),(3,3,7.5)),((3,-3,5.0),(-3,3,7.5)),
        ]
        for pb0,pb1 in BRACES:
            s0,d0=proj1(pb0,M); s1,d1=proj1(pb1,M)
            if s0 and s1:
                avg_d=((d0 or 15)+(d1 or 15))/2
                dc=depth_col(blend(STEEL_DIM,BG,br_p), avg_d)
                partial_edge(draw,s0,s1,br_p,dc,w=1)

    # ── Workers (wireframe figures with orange helmets) ────────────────────
    WDEFS=[(-1.5,-1.0,2.5),(0.0,0.0,2.5),(1.5,1.0,2.5)]
    for wi,(wx,wy,wz) in enumerate(WDEFS):
        t_s=0.42+wi*0.035; t_e=t_s+0.10
        wp=ease_out(phase_t(t,t_s,t_e))
        if wp<=0: continue
        off=lerp(2.0,0,wp)
        wz2=wz-off
        body_e, hel_e = worker_wireframe(wx, wy, wz2)
        for p0_3d,p1_3d in body_e:
            s0,d0=proj1(p0_3d,M); s1,d1=proj1(p1_3d,M)
            if s0 and s1:
                dc=blend(STEEL_DIM,BG,wp)
                draw.line([s0,s1],fill=dc,width=2)
        for p0_3d,p1_3d in hel_e:
            s0,_=proj1(p0_3d,M); s1,_=proj1(p1_3d,M)
            if s0 and s1:
                draw.line([s0,s1],fill=blend(ORANGE,BG,wp*0.9),width=2)

    # ── SCAN PLANE — glow multi-pass (DrawSVG bloom equivalent) ───────────
    sp = phase_t(t, 0.54, 0.70)
    if sp > 0:
        if sp < 0.5: sz=lerp(2.35, 5.9, ease_in_out(sp*2))
        else:        sz=lerp(5.9,  2.35, ease_in_out((sp-0.5)*2))
        s_alpha = min(sp*4, 1.0)
        scan_rect=[(-1.5,-1.0,sz),(1.5,-1.0,sz),(1.5,1.0,sz),(-1.5,1.0,sz)]
        for i in range(4):
            j=(i+1)%4
            s0,_=proj1(scan_rect[i],M); s1,_=proj1(scan_rect[j],M)
            glow_line(draw, s0, s1,
                      blend(ORANGE,BG,s_alpha), w=3, passes=4)
        # Scanline fill: horizontal lines inside projected rect (approximate)
        mid_3d = [(lerp(-1.5,1.5,u), 0, sz) for u in [0.3,0.6]]
        for mpt in mid_3d:
            s0,_=proj1((-1.5,-1.0,sz),M); s1,_=proj1((1.5,1.0,sz),M)
            if s0 and s1:
                fill_c=blend(ORANGE,BG,s_alpha*0.12)
                draw.line([s0,s1],fill=fill_c,width=1)

        # Biometric brackets + face scan lines in 2D projected space
        bk_a=ease_out(phase_t(t,0.54,0.60))
        wb_pts=[(-0.28,-0.22,2.4),(0.28,0.22,4.9)]
        prj=[proj1(p,M)[0] for p in wb_pts]
        if all(p is not None for p in prj):
            bx0,by0=prj[0]; bx1,by1=prj[1]
            bx0,bx1=min(bx0,bx1),max(bx0,bx1)
            by0,by1=min(by0,by1),max(by0,by1)
            arm=14; bc=blend(ORANGE,BG,bk_a)
            for (ex,ey,dx,dy) in [(bx0,by0,1,1),(bx1,by0,-1,1),(bx0,by1,1,-1),(bx1,by1,-1,-1)]:
                glow_line(draw,(ex,ey),(ex+dx*arm,ey),bc,w=2,passes=2)
                glow_line(draw,(ex,ey),(ex,ey+dy*arm),bc,w=2,passes=2)

        # Face scan lines
        fsl_a=ease_out(phase_t(t,0.59,0.64))
        if fsl_a>0:
            hp,_=proj1((0,0,4.2),M)
            if hp:
                for fy in range(hp[1]-16,hp[1]+12,4):
                    c2=blend(ORANGE,BG,fsl_a*0.7)
                    draw.line([(hp[0]-18,fy),(hp[0]+18,fy)],fill=c2,width=1)

        # Lock text
        lk_a=ease_out(phase_t(t,0.64,0.70))
        if lk_a>0:
            lp,_=proj1((0,0,5.5),M)
            if lp:
                draw.text((lp[0]-30,lp[1]-6),"BIOMETRIC LOCK",
                          fill=blend(ORANGE,BG,lk_a),font=FONT_SM)

    # ── DATA FLOW — glowing packets along bezier path ─────────────────────
    d_p = phase_t(t, 0.68, 0.82)
    PATH3D = np.array([(0,0,4.5),(1.5,1.5,6.5),(3.5,3.5,8.5),(4.4,4.4,9.3)])
    if d_p > 0:
        # Draw path (dashed)
        n_pts=len(PATH3D)
        path_2d=[proj1(tuple(p),M)[0] for p in PATH3D]
        for si in range(n_pts-1):
            if path_2d[si] and path_2d[si+1]:
                dx2=path_2d[si+1][0]-path_2d[si][0]
                dy2=path_2d[si+1][1]-path_2d[si][1]
                ln=math.hypot(dx2,dy2)
                if ln<1: continue
                steps=int(ln/4)
                for s in range(0,steps,2):
                    lt=s/steps; lt2=min((s+1)/steps,1)
                    pc=blend(blend(BLUE_LT,BG,0.6),BG,1-d_p)
                    draw.line([(int(path_2d[si][0]+dx2*lt), int(path_2d[si][1]+dy2*lt)),
                               (int(path_2d[si][0]+dx2*lt2),int(path_2d[si][1]+dy2*lt2))],
                               fill=pc,width=1)
        # 3 glowing data packets
        for pk in range(3):
            pk_del=pk*0.12
            pkt=clamp((d_p-pk_del)/max(1-pk_del,1e-6))
            if pkt<=0: continue
            # Interpolate along PATH3D
            total_segs=len(PATH3D)-1
            raw=pkt*total_segs
            idx=min(int(raw),total_segs-1); lt2=raw-idx
            pp=tuple(PATH3D[idx]+(PATH3D[idx+1]-PATH3D[idx])*lt2)
            p2d,pd=proj1(pp,M)
            if p2d:
                d=int(max(4, 8-pd*0.3))
                # Diamond glow
                diamond=[(p2d[0],p2d[1]-d),(p2d[0]+d,p2d[1]),
                          (p2d[0],p2d[1]+d),(p2d[0]-d,p2d[1])]
                for gi in range(4):
                    gj=(gi+1)%4
                    glow_line(draw,diamond[gi],diamond[gj],BLUE_LT,w=2,passes=2)

    # ── Pi edge node ──────────────────────────────────────────────────────
    pi_a=ease_out(phase_t(t,0.68,0.76))
    if pi_a>0:
        PIC=[(3.9,3.9,9.1),(4.9,3.9,9.1),(4.9,4.9,9.1),(3.9,4.9,9.1),
             (3.9,3.9,9.35),(4.9,3.9,9.35),(4.9,4.9,9.35),(3.9,4.9,9.35)]
        PIE=[(0,1),(1,2),(2,3),(3,0),(4,5),(5,6),(6,7),(7,4),
             (0,4),(1,5),(2,6),(3,7)]
        pc=blend(BLUE_LT,BG,pi_a*0.8)
        for i,j in PIE:
            s0,_=proj1(PIC[i],M); s1,_=proj1(PIC[j],M)
            glow_line(draw,s0,s1,pc,w=2,passes=2)
        ep,_=proj1((4.4,4.4,9.44),M)
        if ep:
            draw.text((ep[0]-12,ep[1]),"EDGE",fill=blend(BLUE_LT,BG,pi_a),font=FONT_SM)

    # ── Compliance stamps (green wireframe rectangles) ────────────────────
    SDEFS=[(-4.0,-2.0,6.5,2.5,0.90,"REPSE","> VALIDADO"),
           ( 4.0,-2.0,6.0,2.5,0.90,"SIROC","> ACTIVO"),
           ( 0.0,-4.8,7.7,3.2,0.90,"IMSS//SAT","COMPLIANCE OK")]
    st_p=phase_t(t,0.78,0.88)
    for si,(_sx,_sy,_sz,_sw,_sh,l1,l2) in enumerate(SDEFS):
        sd=si*0.075; spp=ease_out(clamp((st_p-sd)/max(1-sd,1e-6)))
        if spp<=0: continue
        hw2=_sw/2*spp; hh2=_sh/2*spp
        sc=[(_sx-hw2,_sy,_sz-hh2),(_sx+hw2,_sy,_sz-hh2),
            (_sx+hw2,_sy,_sz+hh2),(_sx-hw2,_sy,_sz+hh2)]
        for i in range(4):
            j=(i+1)%4
            s0,_=proj1(sc[i],M); s1,_=proj1(sc[j],M)
            glow_line(draw,s0,s1,blend(GREEN,BG,spp),w=2,passes=2)
        ctr,_=proj1((_sx,_sy,_sz),M)
        if ctr:
            tc=blend(GREEN,BG,spp)
            draw.text((ctr[0]-18,ctr[1]-9),l1,fill=tc,font=FONT_SM)
            draw.text((ctr[0]-18,ctr[1]+1),l2,fill=tc,font=FONT_SM)

    # ── FINOBRA logo (glow on dark) ───────────────────────────────────────
    lp=ease_out(phase_t(t,0.86,0.97))
    if lp>0:
        ly=lerp_i(340,268,lp)
        try:
            fb=FONT_XL.getbbox("FIN");  fw2=fb[2]-fb[0]
            sb2=FONT_XL.getbbox("//");  sw2=sb2[2]-sb2[0]
            ob=FONT_XL.getbbox("OBRA"); ow=ob[2]-ob[0]
            tot=fw2+sw2+ow; lx=W//2-tot//2
            # Dark backing
            pad=12
            draw.rectangle([lx-pad,ly-8,lx+tot+pad,ly+54],fill=(18,18,18))
            # Glow effect: draw logo 3× larger alpha decreasing
            for ga,ofs in [(0.12,3),(0.30,1),(1.0,0)]:
                mc=blend(WHITE,BG,lp*ga); sc2=blend(ORANGE,BG,lp*ga)
                draw.text((lx-ofs,ly-ofs),"FIN", fill=mc,font=FONT_XL)
                draw.text((lx+fw2-ofs,ly-ofs),"//",fill=sc2,font=FONT_XL)
                draw.text((lx+fw2+sw2-ofs,ly-ofs),"OBRA",fill=mc,font=FONT_XL)
            tl_a=ease_out(phase_t(t,0.90,0.97))
            draw.text((W//2-112,ly+51),"COMPLIANCE · NOMINA · FINTECH",
                      fill=blend(STEEL_DIM,BG,tl_a),font=FONT_SM)
        except Exception:
            draw.text((W//2-50,ly),"FINOBRA",fill=blend(WHITE,BG,lp))

    # ── Progress bar (orange glow) ────────────────────────────────────────
    if t>=0.68:
        bar_p=ease_out(phase_t(t,0.68,1.0))
        bx=int(W*bar_p)
        # Glow under bar
        for bh,ba in [(8,0.08),(5,0.20),(3,0.55),(2,1.0)]:
            draw.rectangle([0,H-bh,bx,H],fill=blend(ORANGE,BG,ba))

    # ── Blink indicator ───────────────────────────────────────────────────
    if fi%12<7 and t>0.02:
        bi_a=ease_out(phase_t(t,0,0.08))
        bc2=blend(ORANGE,BG,bi_a)
        draw.rectangle([8,H-14,14,H-8],fill=bc2)
        draw.text((18,H-16),"SISTEMA ACTIVO",fill=bc2,font=FONT_SM)

    # ── Tag ───────────────────────────────────────────────────────────────
    ta=ease_out(phase_t(t,0,0.10))
    if ta>0:
        draw.text((8,H-28),"FINOBRA // OBRA-01",
                  fill=blend((60,65,70),BG,ta),font=FONT_SM)

    # ── Final bracket pulse orange→green ─────────────────────────────────
    if t>=0.64:
        pm=ease_in_out(phase_t(t,0.94,1.0))
        pc=(lerp_i(ORANGE[0],GREEN[0],pm),lerp_i(ORANGE[1],GREEN[1],pm),lerp_i(ORANGE[2],GREEN[2],pm))
        hp2,_=proj1((0,0,4.4),M)
        if hp2:
            cx2,cy2=hp2; arm2=22
            for (dx3,dy3) in [(1,1),(-1,1),(1,-1),(-1,-1)]:
                ex2,ey2=cx2+dx3*arm2,cy2+dy3*arm2
                glow_line(draw,(ex2,ey2),(ex2-dx3*10,ey2),pc,w=2,passes=2)
                glow_line(draw,(ex2,ey2),(ex2,ey2-dy3*10),pc,w=2,passes=2)

    frames.append(img)
    if fi%18==0: print(f"  {fi}/{N}")

# ── Save ──────────────────────────────────────────────────────────────────────
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'finobra-hero-3d-v2.gif')
print("Saving…")
imageio.mimsave(OUT,[np.array(f) for f in frames],fps=FPS,loop=0)
sz=os.path.getsize(OUT)
print(f"Done  {OUT}\n  {len(frames)} frames · {FPS}fps · {sz/1024:.0f} KB")

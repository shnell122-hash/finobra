"""
FinObra Hero Animation — Brutalist Industrial GIF
600×600px · 12fps · 108 frames (~9s) · Pillow only
"""
from PIL import Image, ImageDraw, ImageFont
import math, os

# ── Palette ────────────────────────────────────────────────────────────────
CONCRETE = (229, 229, 229)
GRID     = (208, 208, 208)
VOID     = (26,  26,  26)
ORANGE   = (255, 107, 0)
BLUE     = (0,   31,  63)
GREEN    = (0,   255, 102)
WHITE    = (255, 255, 255)
GREY     = (136, 136, 136)
LTGREY   = (170, 170, 170)
DKGREY   = (80,  80,  80)
SCAN_BG  = (212, 255, 232)   # approx rgba(0,255,102,0.15)

W, H     = 600, 600
FPS      = 12
N_FRAMES = 108   # 9 s × 12 fps

# ── Helpers ────────────────────────────────────────────────────────────────
def clamp(v, lo=0.0, hi=1.0):    return max(lo, min(hi, v))
def ease_out(t):                  return 1 - (1-t)**3
def ease_in_out(t):               t=clamp(t); return t*t*(3-2*t)
def phase_t(t, t0, t1):           return clamp((t-t0)/(t1-t0))

def lerp(a, b, t):                return a + (b-a)*t
def lerp_i(a, b, t):              return int(round(lerp(a, b, t)))

def blend_color(c, bg, alpha):
    """Alpha-composite c onto bg (all RGB tuples)."""
    return tuple(int(bg[i] + (c[i]-bg[i])*alpha) for i in range(3))

def rotated_rect_pts(cx, cy, w, h, deg):
    """Return 4 corners of a rectangle rotated around its center."""
    r = math.radians(deg)
    hw, hh = w/2, h/2
    corners = [(-hw,-hh),(hw,-hh),(hw,hh),(-hw,hh)]
    pts = []
    for (dx,dy) in corners:
        x = cx + dx*math.cos(r) - dy*math.sin(r)
        y = cy + dx*math.sin(r) + dy*math.cos(r)
        pts.append((x,y))
    return pts

def interp_path(pts, t):
    """Interpolate along a polyline [t=0..1]."""
    if len(pts) < 2: return pts[0]
    segs = len(pts)-1
    idx  = min(int(t*segs), segs-1)
    local_t = t*segs - idx
    p0, p1 = pts[idx], pts[idx+1]
    return (lerp(p0[0],p1[0],local_t), lerp(p0[1],p1[1],local_t))

def draw_grid(draw, alpha):
    c = blend_color(GRID, CONCRETE, alpha)
    for x in range(0, W, 30):
        draw.line([(x,0),(x,H)], fill=c, width=1)
    for y in range(0, H, 30):
        draw.line([(0,y),(W,y)], fill=c, width=1)

def draw_tag(draw, txt, x, y, fg=VOID):
    draw.text((x,y), txt, fill=fg)

def draw_bracket(draw, x0, y0, x1, y1, color, arm=16, width=3):
    """Draw 4 L-shaped corner brackets."""
    # TL
    draw.line([(x0,y0),(x0+arm,y0)], fill=color, width=width)
    draw.line([(x0,y0),(x0,y0+arm)], fill=color, width=width)
    # TR
    draw.line([(x1,y0),(x1-arm,y0)], fill=color, width=width)
    draw.line([(x1,y0),(x1,y0+arm)], fill=color, width=width)
    # BL
    draw.line([(x0,y1),(x0+arm,y1)], fill=color, width=width)
    draw.line([(x0,y1),(x0,y1-arm)], fill=color, width=width)
    # BR
    draw.line([(x1,y1),(x1-arm,y1)], fill=color, width=width)
    draw.line([(x1,y1),(x1,y1-arm)], fill=color, width=width)

def draw_worker(draw, cx, base_y, helmet_color=ORANGE, body_color=VOID, scale=1.0):
    """Geometric worker silhouette (helmet + head + body + legs)."""
    s = scale
    # Helmet (trapezoid)
    hx1,hx2 = cx - int(14*s), cx + int(14*s)
    hy_bot   = base_y - int(38*s)
    hy_top   = hy_bot  - int(8*s)
    draw.polygon([(cx-int(10*s), hy_bot),(cx+int(10*s), hy_bot),
                  (cx+int(7*s),  hy_top),(cx-int(7*s),  hy_top)],
                 fill=helmet_color)
    # Head (circle)
    hr = int(10*s)
    draw.ellipse([cx-hr, hy_bot, cx+hr, hy_bot+int(20*s)], fill=body_color)
    # Body
    bx0 = cx - int(11*s); bx1 = cx + int(11*s)
    by0 = hy_bot + int(20*s); by1 = by0 + int(28*s)
    draw.rectangle([bx0,by0,bx1,by1], fill=body_color)
    # Legs
    lw = int(8*s); lh = int(20*s)
    draw.rectangle([cx-int(11*s), by1, cx-int(3*s), by1+lh], fill=body_color)
    draw.rectangle([cx+int(3*s),  by1, cx+int(11*s),by1+lh], fill=body_color)

# ── Font setup ─────────────────────────────────────────────────────────────
try:
    FONT_SM  = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",  10)
    FONT_MD  = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf",  13)
    FONT_LG  = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",      22)
    FONT_XL  = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",      46)
    FONT_LOGO= FONT_XL
except Exception:
    FONT_SM  = ImageFont.load_default()
    FONT_MD  = FONT_SM
    FONT_LG  = FONT_SM
    FONT_XL  = FONT_SM
    FONT_LOGO= FONT_SM

# ── Structural geometry definitions ─────────────────────────────────────────
STRUCT_LINES = [
    # (x1,y1,x2,y2,  group)   group determines draw order
    (180, 500, 180, 120, 'col'),   # left column
    (420, 500, 420, 120, 'col'),   # right column
    (160, 350, 440, 350, 'beam'),  # beam 1
    (160, 250, 440, 250, 'beam'),  # beam 2
    (160, 160, 440, 160, 'beam'),  # beam 3
    (180, 500, 300, 350, 'brace'), # left brace
    (420, 500, 300, 350, 'brace'), # right brace
]

def draw_struct(draw, progress_per_line, extrude=0.0):
    """Draw structural frame with per-line draw progress and optional extrusion."""
    for idx,(x1,y1,x2,y2,_) in enumerate(STRUCT_LINES):
        p = clamp(progress_per_line[idx])
        if p <= 0: continue
        xe = lerp(x1,x2,p)
        ye = lerp(y1,y2,p)
        # Shadow (extrusion)
        if extrude > 0:
            ox,oy = int(6*extrude), int(6*extrude)
            draw.line([(x1+ox,y1+oy),(xe+ox,ye+oy)], fill=GREY, width=2)
        draw.line([(x1,y1),(xe,ye)], fill=VOID, width=4)
    # Rebar ticks on columns (when drawn)
    for idx,(x1,y1,x2,y2,grp) in enumerate(STRUCT_LINES):
        if grp != 'col': continue
        p = clamp(progress_per_line[idx])
        end_y = lerp(y1,y2,p)
        tick_y = y1 - 40
        while tick_y > end_y + 10:
            draw.line([(x1-4, tick_y),(x1+4, tick_y)], fill=VOID, width=2)
            tick_y -= 40

def draw_beam_fills(draw, alpha):
    """Column and beam fills for extrusion phase."""
    if alpha <= 0: return
    # Column fills
    for cx in (180, 420):
        c = blend_color(LTGREY, CONCRETE, alpha)
        draw.rectangle([cx-4, 120, cx+4, 500], fill=c)
    # Beam fills
    for by in (350, 250, 160):
        c = blend_color(LTGREY, CONCRETE, alpha)
        draw.rectangle([160, by-3, 440, by+3], fill=c)
    # M3 bolts at junctions
    junctions = [(180,350),(420,350),(180,250),(420,250),(180,160),(420,160),(300,350)]
    c_out = blend_color(VOID, CONCRETE, alpha)
    for jx,jy in junctions:
        draw.ellipse([jx-4,jy-4,jx+4,jy+4], outline=c_out, width=2)

# ── Main frame loop ─────────────────────────────────────────────────────────
frames = []

for fi in range(N_FRAMES):
    t = fi / N_FRAMES

    img  = Image.new('RGB', (W,H), CONCRETE)
    draw = ImageDraw.Draw(img)

    # ─────────────────────────────────────────────────────────────────────────
    # PHASE 0  (t 0.00–0.12)  Blueprint grid appears
    # ─────────────────────────────────────────────────────────────────────────
    p0 = ease_out(phase_t(t, 0.00, 0.12))
    draw_grid(draw, p0)

    # Crosshairs
    if p0 > 0:
        c = blend_color(VOID, CONCRETE, p0)
        draw.line([(300,0),(300,H)], fill=c, width=1)
        draw.line([(0,300),(W,300)], fill=c, width=1)
    # Tag
    draw.text((8, H-18), "FINOBRA // OBRA-01", fill=blend_color(VOID,CONCRETE,p0), font=FONT_SM)

    # ─────────────────────────────────────────────────────────────────────────
    # PHASE 1  (t 0.12–0.28)  Structural lines draw in
    # ─────────────────────────────────────────────────────────────────────────
    p1_raw = phase_t(t, 0.12, 0.28)
    p1     = ease_out(p1_raw)
    n_lines = len(STRUCT_LINES)
    per_line_dur = 1.0 / n_lines
    progress_per_line = []
    for idx in range(n_lines):
        line_start = idx * per_line_dur
        lp = clamp((p1_raw - line_start) / per_line_dur)
        progress_per_line.append(ease_out(lp))

    draw_struct(draw, progress_per_line, extrude=0.0)

    # ─────────────────────────────────────────────────────────────────────────
    # PHASE 2  (t 0.28–0.42)  Extrusion / 3D illusion
    # ─────────────────────────────────────────────────────────────────────────
    p2 = ease_in_out(phase_t(t, 0.28, 0.42))
    if t >= 0.28:
        draw_beam_fills(draw, p2)
        # Redraw structure on top with extrusion
        draw_struct(draw, [1.0]*n_lines, extrude=p2)

    # ─────────────────────────────────────────────────────────────────────────
    # PHASE 3  (t 0.42–0.54)  Worker silhouettes
    # ─────────────────────────────────────────────────────────────────────────
    WORKERS = [
        (200, 470, 0.42, 0.49),
        (300, 468, 0.45, 0.52),
        (415, 472, 0.48, 0.54),
    ]
    for wx,wy, t_start, t_end in WORKERS:
        pw = ease_out(phase_t(t, t_start, t_end))
        if pw > 0:
            offset_y = int(lerp(20,0,pw))
            draw_worker(draw, wx, wy+offset_y, scale=pw*0.2+0.8)

    # ─────────────────────────────────────────────────────────────────────────
    # PHASE 4  (t 0.54–0.68)  Biometric scan on Worker 2
    # ─────────────────────────────────────────────────────────────────────────
    p4 = phase_t(t, 0.54, 0.68)
    if p4 > 0:
        # Worker 2 bounding box: cx=300, base=468
        WBX0, WBY0, WBX1, WBY1 = 278, 428, 322, 472

        # Scan sweep line (oscillates y)
        sweep_t = ease_in_out(min(p4*2, 1.0))
        scan_y  = lerp_i(WBY1, WBY0, sweep_t) if p4 < 0.5 else lerp_i(WBY0, WBY1, (p4-0.5)*2)
        draw.line([(WBX0-4, scan_y),(WBX1+4, scan_y)], fill=ORANGE, width=3)

        # Corner brackets  (appear quickly)
        bk_alpha = ease_out(phase_t(t, 0.54, 0.58))
        if bk_alpha > 0:
            bc = blend_color(ORANGE, CONCRETE, bk_alpha)
            draw_bracket(draw, WBX0-4, WBY0-4, WBX1+4, WBY1+4, bc, arm=12, width=3)

        # Face scan lines (appear mid-phase)
        fsl_alpha = ease_out(phase_t(t, 0.59, 0.64))
        if fsl_alpha > 0:
            fc = blend_color(ORANGE, CONCRETE, fsl_alpha)
            # head area: ~y=430..450 at cx=300
            for fy in range(431, 452, 5):
                draw.line([(287,fy),(313,fy)], fill=fc, width=1)

        # Fingerprint dots
        fp_alpha = ease_out(phase_t(t, 0.62, 0.67))
        if fp_alpha > 0:
            fpc = blend_color(ORANGE, CONCRETE, fp_alpha)
            for fpr in range(5):
                for fpc2 in range(5):
                    fx = 289 + fpc2*7
                    fy = 455 + fpr*4
                    draw.ellipse([fx-1,fy-1,fx+1,fy+1], fill=fpc)

        # Lock-on  (last 20% of phase)
        lock_alpha = ease_out(phase_t(t, 0.64, 0.68))
        if lock_alpha > 0:
            lc = blend_color(ORANGE, CONCRETE, lock_alpha)
            draw.text((WBX0+2, WBY1+4), "LOCK", fill=lc, font=FONT_SM)

    # ─────────────────────────────────────────────────────────────────────────
    # PHASE 5  (t 0.68–0.78)  Data flow to edge node
    # ─────────────────────────────────────────────────────────────────────────
    DATA_PATH = [(300,450),(390,300),(480,160),(530,80)]

    p5 = phase_t(t, 0.68, 0.78)
    if p5 > 0:
        # Draw dashed path
        dash_len, gap_len = 6, 5
        full_pts = DATA_PATH
        acc = 0
        drawing = True
        for seg_i in range(len(full_pts)-1):
            p0c, p1c = full_pts[seg_i], full_pts[seg_i+1]
            seg_len = math.hypot(p1c[0]-p0c[0], p1c[1]-p0c[1])
            steps   = max(int(seg_len/2),1)
            for step in range(steps):
                lt  = step/steps
                lt2 = (step+1)/steps
                sx1 = lerp(p0c[0],p1c[0],lt)
                sy1 = lerp(p0c[1],p1c[1],lt)
                sx2 = lerp(p0c[0],p1c[0],lt2)
                sy2 = lerp(p0c[1],p1c[1],lt2)
                if drawing:
                    draw.line([(sx1,sy1),(sx2,sy2)], fill=BLUE, width=1)
                acc += math.hypot(sx2-sx1,sy2-sy1)
                if (acc % (dash_len+gap_len)) < dash_len:
                    drawing = True
                else:
                    drawing = False

        # Edge node icon
        en_alpha = ease_out(phase_t(t, 0.68, 0.72))
        ec = blend_color(BLUE, CONCRETE, en_alpha)
        draw.rectangle([506,56,534,84], fill=ec)
        for gr in range(2):
            for gc in range(2):
                gx,gy = 511+gc*8, 61+gr*8
                draw.ellipse([gx-1,gy-1,gx+1,gy+1], fill=blend_color(WHITE,CONCRETE,en_alpha))
        draw.text((508,86), "EDGE", fill=blend_color(BLUE,CONCRETE,en_alpha), font=FONT_SM)

        # 3 data packets travelling along path
        for pk_idx in range(3):
            pk_delay = pk_idx * 0.12
            pk_t = clamp((p5 - pk_delay) / (1.0 - pk_delay))
            if pk_t <= 0: continue
            px,py = interp_path(DATA_PATH, pk_t)
            # Main diamond
            d = 5
            draw.polygon([(px,py-d),(px+d,py),(px,py+d),(px-d,py)], fill=BLUE)
            # Trail
            for tr in range(1,3):
                tr_t = clamp(pk_t - tr*0.05)
                if tr_t <= 0: continue
                tx,ty = interp_path(DATA_PATH, tr_t)
                td = max(1, d-tr*2)
                tc = blend_color(BLUE, CONCRETE, 0.5/tr)
                draw.polygon([(tx,ty-td),(tx+td,ty),(tx,ty+td),(tx-td,ty)], fill=tc)

    # ─────────────────────────────────────────────────────────────────────────
    # PHASE 6  (t 0.78–0.86)  Compliance stamps
    # ─────────────────────────────────────────────────────────────────────────
    STAMPS = [
        (130, 140, 100, 44, -5, "REPSE",    ">> VALIDADO"),
        (455, 130, 100, 44, -4, "SIROC",    ">> ACTIVO"),
        (270,  88, 120, 40, -6, "IMSS//SAT","COMPLIANCE OK"),
    ]
    p6 = phase_t(t, 0.78, 0.86)
    if p6 > 0:
        for s_idx,(scx,scy,sw,sh,sdeg,line1,line2) in enumerate(STAMPS):
            s_delay = s_idx * 0.1
            sp = ease_out(clamp((p6 - s_delay) / (1.0 - s_delay)))
            if sp <= 0: continue
            # Scale effect
            esw = int(sw*sp); esh = int(sh*sp)
            pts = rotated_rect_pts(scx,scy,esw,esh,sdeg)
            # Fill
            fi2 = (int(229-(229-212)*sp),int(229-(229-255)*sp),int(229-(229-232)*sp))
            draw.polygon(pts, fill=fi2, outline=GREEN)
            # Text (only when large enough)
            if sp > 0.5:
                ta = sp
                tc = blend_color(VOID, CONCRETE, ta)
                draw.text((scx - int(sw*0.4*sp), scy - int(sh*0.28*sp)), line1, fill=tc, font=FONT_SM)
                draw.text((scx - int(sw*0.4*sp), scy + int(sh*0.05*sp)), line2, fill=tc, font=FONT_SM)

    # ─────────────────────────────────────────────────────────────────────────
    # PHASE 7  (t 0.86–0.94)  FINOBRA logo locks in
    # ─────────────────────────────────────────────────────────────────────────
    p7 = ease_out(phase_t(t, 0.86, 0.94))
    if p7 > 0:
        # Draw logo: "FIN" + "//" + "OBRA"
        # Measure each part to center
        try:
            fin_bb   = FONT_LOGO.getbbox("FIN")
            sep_bb   = FONT_LOGO.getbbox("//")
            obra_bb  = FONT_LOGO.getbbox("OBRA")
            logo_w   = (fin_bb[2]-fin_bb[0]) + (sep_bb[2]-sep_bb[0]) + (obra_bb[2]-obra_bb[0]) - 4
            logo_h   = max(fin_bb[3], sep_bb[3], obra_bb[3])
        except Exception:
            logo_w, logo_h = 200, 46

        lx = (W - logo_w) // 2
        ly = 270 + int((1-p7)*20)

        # White backing for legibility
        pad = 8
        bg_alpha = p7
        bg_c = blend_color(CONCRETE, CONCRETE, 1)  # solid concrete
        draw.rectangle([lx-pad, ly-pad, lx+logo_w+pad, ly+logo_h+pad], fill=bg_c)

        tc_logo = blend_color(VOID, CONCRETE, p7)
        tc_sep  = blend_color(ORANGE, CONCRETE, p7)
        try:
            fin_w = FONT_LOGO.getbbox("FIN")[2] - FONT_LOGO.getbbox("FIN")[0] - 2
            sep_w = FONT_LOGO.getbbox("//")[2]  - FONT_LOGO.getbbox("//")[0]  + 2
        except Exception:
            fin_w, sep_w = 80, 30

        draw.text((lx,           ly), "FIN",  fill=tc_logo, font=FONT_LOGO)
        draw.text((lx+fin_w,     ly), "//",   fill=tc_sep,  font=FONT_LOGO)
        draw.text((lx+fin_w+sep_w,ly),"OBRA", fill=tc_logo, font=FONT_LOGO)

        # Tagline
        tl_alpha = ease_out(phase_t(t, 0.89, 0.94))
        if tl_alpha > 0:
            tc_tl = blend_color(VOID, CONCRETE, tl_alpha)
            draw.text((W//2 - 120, ly+logo_h+10), "COMPLIANCE · NOMINA · FINTECH",
                      fill=tc_tl, font=FONT_SM)

    # ─────────────────────────────────────────────────────────────────────────
    # PHASE 8  (t 0.94–1.00)  Hold + pulse
    # ─────────────────────────────────────────────────────────────────────────
    p8 = phase_t(t, 0.94, 1.00)
    # Progress bar
    if t >= 0.94:
        bar_c = blend_color(ORANGE, CONCRETE, ease_out(p8*3))
        draw.rectangle([0, H-4, W, H], fill=bar_c)
    elif t >= 0.68:
        # Partial bar tracking data flow
        prog_bar_pct = ease_out(phase_t(t, 0.68, 0.94))
        draw.rectangle([0, H-4, int(W*prog_bar_pct), H], fill=ORANGE)

    # Blink indicator (always visible from phase 0)
    if fi % 12 < 7:  # blink ~every second
        blink_alpha = clamp(p0*2)
        bc2 = blend_color(ORANGE, CONCRETE, blink_alpha)
        draw.rectangle([8, H-10, 12, H-6], fill=bc2)
        draw.text((16, H-12), "SISTEMA ACTIVO", fill=blend_color(VOID,CONCRETE,blink_alpha), font=FONT_SM)

    # Bracket pulse on worker 2: orange → green in phase 8
    if t >= 0.64:
        pulse_mix = ease_in_out(phase_t(t, 0.94, 1.00))
        bc_pulse = (
            lerp_i(ORANGE[0], GREEN[0], pulse_mix),
            lerp_i(ORANGE[1], GREEN[1], pulse_mix),
            lerp_i(ORANGE[2], GREEN[2], pulse_mix),
        )
        WBX0, WBY0, WBX1, WBY1 = 278, 428, 322, 472
        draw_bracket(draw, WBX0-4, WBY0-4, WBX1+4, WBY1+4, bc_pulse, arm=12, width=3)

    frames.append(img)

# ── Save ────────────────────────────────────────────────────────────────────
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'finobra-hero.gif')
frames[0].save(
    OUT,
    save_all=True,
    append_images=frames[1:],
    optimize=False,
    duration=1000//FPS,
    loop=0
)
print(f"Saved {OUT}")
print(f"  {len(frames)} frames @ {FPS}fps = {len(frames)/FPS:.1f}s")

import os as _os
sz = _os.path.getsize(OUT)
print(f"  File size: {sz/1024:.1f} KB")

"""
FinObra — Manim ThreeDScene v3
Skills:
  /cad          → palette · stroke weights · blueprint grid
  /brutalist-html → CONCRETE bg · VOID lines · ORANGE · GREEN
  /design-eng   → ease_out entries · stagger · camera drift for 3D depth
  /impeccable   → fixed-frame 2D overlays on 3D scene (igloo.inc pattern)
"""
from manim import *
import numpy as np

CONCRETE   = "#E5E5E5"
VOID       = "#1A1A1A"
ORANGE     = "#FF6B00"
GREEN      = "#00FF66"
BLUE       = "#001F3F"
STEEL      = "#B0B8BF"
DARK_STEEL = "#606870"
GRID_COL   = "#CCCCCC"
FONT       = "Liberation Mono"


def ibeam3d(cx, base_y, cz, h=4.2, fw=0.75, ft=0.14, fd=0.18, wt=0.09):
    """I-beam column: 3 Prisms (bottom flange · web · top flange)"""
    web_h = h - 2 * ft
    style = dict(fill_opacity=1, stroke_color=VOID, stroke_width=1.5)

    bf = Prism([fw, ft, fd], fill_color=STEEL).move_to([cx, base_y + ft/2,      cz])
    w  = Prism([wt, web_h, fd*0.55], fill_color=DARK_STEEL).move_to([cx, base_y + ft + web_h/2, cz])
    tf = Prism([fw, ft, fd], fill_color=STEEL).move_to([cx, base_y + h - ft/2,  cz])

    for p in (bf, w, tf):
        p.set_stroke(color=VOID, width=1.5)
        p.set_fill(opacity=1)

    return VGroup(bf, w, tf)


class FinobraBeamsFlow(ThreeDScene):
    def construct(self):
        self.camera.background_color = CONCRETE

        # ── Camera: isometric 3/4 view ─────────────────────────────────────
        self.set_camera_orientation(phi=68 * DEGREES, theta=-48 * DEGREES, zoom=0.78)

        # ── 2D fixed overlays (title block) ────────────────────────────────
        title = Text("FIN//OBRA",
                     font=FONT, weight=BOLD, color=ORANGE, font_size=76)
        sub   = Text("DEL PLANO A LA OBRA VIVA",
                     font=FONT, color=VOID, font_size=18)
        tag   = Text("// OBRA_01  //  COMPLIANCE · NÓMINA · FINTECH",
                     font=FONT, color=BLUE, font_size=11)
        hdr   = VGroup(title, sub, tag).arrange(DOWN, buff=0.14, aligned_edge=LEFT)
        hdr.to_corner(UL, buff=0.38)
        rule  = Line(LEFT*0.05, RIGHT*3.8, stroke_color=VOID, stroke_width=2.5
                     ).next_to(hdr, DOWN, buff=0.12).align_to(hdr, LEFT)

        self.add_fixed_in_frame_mobjects(hdr, rule)
        self.play(FadeIn(title, shift=DOWN*0.15, run_time=0.5))
        self.play(FadeIn(sub, shift=DOWN*0.1, run_time=0.3),
                  FadeIn(tag, run_time=0.3),
                  Create(rule, run_time=0.4))
        self.wait(0.2)

        # ── Floor slab ─────────────────────────────────────────────────────
        floor = Prism([6.8, 0.22, 5.2], fill_color="#AAAAAA")
        floor.set_stroke(color=VOID, width=1.5)
        floor.set_fill(opacity=1)
        floor.move_to([0, -2.2, -0.1])

        self.play(floor.animate.set_opacity(1), run_time=0.01)
        self.add(floor)
        self.play(floor.animate.shift(ORIGIN), run_time=0.01)
        self.play(FadeIn(floor, shift=DOWN * 0.3, run_time=0.6))

        # ── I-beam columns (4 corners) ─────────────────────────────────────
        base_y = -2.1
        col_specs = [
            (-2.7, base_y, -1.9),
            ( 2.7, base_y, -1.9),
            (-2.7, base_y,  1.7),
            ( 2.7, base_y,  1.7),
        ]
        columns = [ibeam3d(*sp) for sp in col_specs]

        # Start below floor
        for col in columns:
            col.shift(DOWN * 5.5)
            self.add(col)

        self.play(
            LaggedStart(*[
                col.animate.shift(UP * 5.5).set_rate_func(rate_functions.ease_out_cubic)
                for col in columns
            ], lag_ratio=0.2, run_time=2.3),
        )

        # ── Cross-beams ────────────────────────────────────────────────────
        beam_ys = [-0.35, 1.25]
        crossbeams = VGroup()
        for by in beam_ys:
            for (bx, bz, bw, bd) in [
                (0, -1.9, 6.0, 0.16),   # front
                (0,  1.7, 6.0, 0.16),   # back
                (-2.7, -0.1, 0.16, 4.0), # left side
                ( 2.7, -0.1, 0.16, 4.0), # right side
            ]:
                cb = Prism([bw, 0.17, bd], fill_color=STEEL)
                cb.set_stroke(color=VOID, width=1.2)
                cb.set_fill(opacity=1)
                cb.move_to([bx, by, bz])
                crossbeams.add(cb)

        self.play(
            LaggedStart(*[FadeIn(cb, shift=UP*0.05) for cb in crossbeams],
                        lag_ratio=0.04, run_time=0.9),
        )

        # ── Orange flange accent lines (2D overlay) ────────────────────────
        accents = VGroup()
        for side in [-1, 1]:
            for fy in [-0.32, 1.28]:
                accents.add(Line(
                    [-3.8, fy + side*0.09, 0], [3.8, fy + side*0.09, 0],
                    stroke_color=ORANGE, stroke_width=4,
                ))
        self.add_fixed_in_frame_mobjects(accents)
        self.play(LaggedStart(*[Create(a) for a in accents],
                              lag_ratio=0.06, run_time=0.5))

        # ── Slow camera drift (reveals 3D depth) ───────────────────────────
        self.begin_ambient_camera_rotation(rate=0.04)

        # ── Data nodes (2D overlay) ────────────────────────────────────────
        node_pos = [UL*3.2, UR*3.2, DL*2.8, DR*2.8]
        nodes = VGroup()
        for pos in node_pos:
            sq  = Square(0.45, stroke_color=ORANGE, stroke_width=3.5,
                         fill_color=VOID, fill_opacity=1).move_to(pos)
            dot = Dot(point=pos, radius=0.07, color=ORANGE)
            nodes.add(VGroup(sq, dot))

        hub_circ = Circle(0.52, stroke_color=ORANGE, stroke_width=6,
                          fill_color=VOID, fill_opacity=1).move_to(ORIGIN + DOWN*0.2)
        hub_txt  = Text("HUB", font=FONT, weight=BOLD,
                        color=ORANGE, font_size=18).move_to(ORIGIN + DOWN*0.2)

        self.add_fixed_in_frame_mobjects(nodes, hub_circ, hub_txt)
        self.play(
            LaggedStart(*[FadeIn(n, scale=0.7) for n in nodes], lag_ratio=0.1, run_time=0.6),
            FadeIn(hub_circ, scale=0.7, run_time=0.4),
            FadeIn(hub_txt, run_time=0.4),
        )

        # Dashed lines + packets
        paths  = VGroup()
        for pos in node_pos:
            paths.add(DashedLine(pos, ORIGIN + DOWN*0.2,
                                 dash_length=0.17, stroke_color=BLUE,
                                 stroke_width=2.5))
        self.add_fixed_in_frame_mobjects(paths)
        self.play(LaggedStart(*[Create(p) for p in paths],
                              lag_ratio=0.1, run_time=0.6))

        for pos in node_pos:
            pkt = Square(0.16, fill_color=ORANGE, fill_opacity=1,
                         stroke_width=0).move_to(pos)
            self.add_fixed_in_frame_mobjects(pkt)
            self.play(pkt.animate.move_to(ORIGIN + DOWN*0.2).set_opacity(0),
                      run_time=0.35,
                      rate_func=rate_functions.ease_in_out_sine)

        # Hub pulse
        self.play(hub_circ.animate.set_stroke(color=WHITE, width=11).set_fill(ORANGE, 0.25),
                  run_time=0.18)
        self.play(hub_circ.animate.set_stroke(color=ORANGE, width=6).set_fill(VOID, 1),
                  run_time=0.3)

        # ── Biometric scan (2D overlay) ────────────────────────────────────
        scan = Line([-6.5, -3.8, 0], [6.5, -3.8, 0],
                    stroke_color=ORANGE, stroke_width=3.5)
        bio_lbl = Text("BIOMETRIC LOCK", font=FONT, color=ORANGE,
                       font_size=15).shift(RIGHT*2.3 + DOWN*3.5)

        brackets = VGroup(
            Line([-5.5, 2.8, 0], [-4.7, 2.8, 0], stroke_color=ORANGE, stroke_width=4),
            Line([-5.5, 2.8, 0], [-5.5, 2.0, 0], stroke_color=ORANGE, stroke_width=4),
            Line([ 5.5, 2.8, 0], [ 4.7, 2.8, 0], stroke_color=ORANGE, stroke_width=4),
            Line([ 5.5, 2.8, 0], [ 5.5, 2.0, 0], stroke_color=ORANGE, stroke_width=4),
            Line([-5.5,-2.8, 0], [-4.7,-2.8, 0], stroke_color=ORANGE, stroke_width=4),
            Line([-5.5,-2.8, 0], [-5.5,-2.0, 0], stroke_color=ORANGE, stroke_width=4),
            Line([ 5.5,-2.8, 0], [ 4.7,-2.8, 0], stroke_color=ORANGE, stroke_width=4),
            Line([ 5.5,-2.8, 0], [ 5.5,-2.0, 0], stroke_color=ORANGE, stroke_width=4),
        )
        self.add_fixed_in_frame_mobjects(scan, bio_lbl, brackets)
        self.play(FadeIn(brackets, run_time=0.3))
        self.play(
            scan.animate.shift(UP * 6.6).set_rate_func(rate_functions.linear),
            FadeIn(bio_lbl, run_time=0.2),
            run_time=1.4,
        )

        # ── Compliance stamps (2D overlay) ─────────────────────────────────
        stamp_specs = [
            ("REPSE [OK]",    LEFT*4.8 + DOWN*1.2, -5),
            ("IMSS//SAT [OK]",RIGHT*3.6 + UP*0.8,   4),
            ("SIROC [OK]",    LEFT*4.5 + UP*1.5,   -3),
        ]
        stamps = VGroup()
        for txt, pos, rot in stamp_specs:
            rect = Rectangle(width=2.9, height=0.72,
                             stroke_color=GREEN, stroke_width=5,
                             fill_color=VOID, fill_opacity=0.92).move_to(pos)
            lbl  = Text(txt, font=FONT, weight=BOLD, color=GREEN,
                        font_size=24).move_to(pos)
            grp  = VGroup(rect, lbl)
            grp.scale(0.85).rotate(np.radians(rot))
            stamps.add(grp)

        self.add_fixed_in_frame_mobjects(stamps)
        self.play(
            LaggedStart(*[
                grp.animate.scale(1/0.85).set_rate_func(rate_functions.ease_out_cubic)
                for grp in stamps
            ], lag_ratio=0.3, run_time=0.9),
        )

        # ── Status bar (2D overlay) ────────────────────────────────────────
        bar_bg  = Rectangle(width=15, height=0.5,
                            fill_color=ORANGE, fill_opacity=1,
                            stroke_width=0).to_edge(DOWN, buff=0)
        bar_txt = Text("FINOBRA  //  OBRA_01  //  SISTEMA ACTIVO",
                       font=FONT, weight=BOLD, color=VOID,
                       font_size=14).to_edge(DOWN, buff=0.18)
        self.add_fixed_in_frame_mobjects(bar_bg, bar_txt)
        self.play(FadeIn(bar_bg, bar_txt, run_time=0.35))

        self.wait(1.8)
        self.stop_ambient_camera_rotation()

"""
FinObra — Manim animation v2
Skills applied:
  /cad        → palette E5E5E5 concrete bg · 1A1A1A void · FF6B00 orange · 4-8px strokes
  /brutalist-html → blueprint grid D0D0D0, uppercase labels, geometric primitives only
  /design-eng → ease_out_cubic entries · stagger 40ms · scale 0.95→1 + opacity on reveal
  /impeccable → high contrast · no gradients · thick strokes over soft shadows
"""
from manim import *
import numpy as np

# ── Palette (from /cad + /brutalist-html skills) ───────────────────────────
CONCRETE   = "#E5E5E5"   # blueprint paper — background
VOID       = "#1A1A1A"   # structural / lines
ORANGE     = "#FF6B00"   # safety accent
BLUE       = "#001F3F"   # deep blue
GREEN      = "#00FF66"   # compliance
GRID_COL   = "#CCCCCC"   # blueprint grid (darker than concrete = visible)
WHITE      = "#FFFFFF"
DARK_FILL  = "#2C2C2C"   # dark concrete for filled elements

FONT = "Liberation Mono"


def ibeam_pts(w=0.55, h=3.0, tf=0.14, tw=0.10):
    """12-vertex I-beam cross-section — proper H profile"""
    hw, hh, htw = w/2, h/2, tw/2
    return [np.array([x, y, 0]) for x, y in [
        [-hw,  hh],      [ hw,  hh],
        [ hw,  hh-tf],   [ htw,  hh-tf],
        [ htw, -hh+tf],  [ hw,  -hh+tf],
        [ hw,  -hh],     [-hw,  -hh],
        [-hw,  -hh+tf],  [-htw, -hh+tf],
        [-htw,  hh-tf],  [-hw,   hh-tf],
    ]]


class FinobraBeamsFlow(Scene):
    def construct(self):
        self.camera.background_color = CONCRETE
        self._phase_grid_title()
        self._phase_beams()
        self._phase_dataflow()
        self._phase_stamps()
        self.wait(1.5)

    # ── Phase 1: Blueprint grid + title ────────────────────────────────────
    def _phase_grid_title(self):
        # Blueprint grid: visible darker lines on concrete
        grid = VGroup()
        for x in np.arange(-7.5, 8.0, 0.9):
            grid.add(Line([x, -4.5, 0], [x, 4.5, 0],
                          stroke_color=GRID_COL, stroke_width=1.2))
        for y in np.arange(-4.5, 5.0, 0.9):
            grid.add(Line([-7.5, y, 0], [7.5, y, 0],
                          stroke_color=GRID_COL, stroke_width=1.2))

        # Accent corner crosses — technical drawing style
        corners = [[-6.5, 3.5, 0], [6.5, 3.5, 0], [-6.5, -3.5, 0], [6.5, -3.5, 0]]
        crosses = VGroup()
        for c in corners:
            cx, cy = c[0], c[1]
            crosses.add(Line([cx-0.25, cy, 0], [cx+0.25, cy, 0],
                             stroke_color=ORANGE, stroke_width=3))
            crosses.add(Line([cx, cy-0.25, 0], [cx, cy+0.25, 0],
                             stroke_color=ORANGE, stroke_width=3))

        # Title block — top left, blueprint style
        title = Text("FINOBRA", font=FONT, weight=BOLD,
                     color=ORANGE, font_size=90)
        sub   = Text("DEL PLANO A LA OBRA VIVA", font=FONT,
                     color=VOID, font_size=20)
        tag   = Text("// CONSTRUCTION MANAGEMENT SYSTEM", font=FONT,
                     color=BLUE, font_size=14)
        hdr   = VGroup(title, sub, tag).arrange(DOWN, buff=0.15, aligned_edge=LEFT)
        hdr.to_corner(UL, buff=0.45)

        # Underline below title
        rule = Line(
            hdr.get_left() + LEFT*0.05,
            hdr.get_right() + RIGHT*0.05,
            stroke_color=VOID, stroke_width=3
        ).next_to(hdr, DOWN, buff=0.12)

        self.play(
            LaggedStart(*[Create(l) for l in grid], lag_ratio=0.004, run_time=0.8),
            FadeIn(crosses, run_time=0.5),
            run_time=0.9,
        )
        self.play(
            FadeIn(title, shift=DOWN*0.2, run_time=0.55),
        )
        self.play(
            FadeIn(sub, shift=DOWN*0.1, run_time=0.35),
            FadeIn(tag, shift=DOWN*0.1, run_time=0.35),
            Create(rule, run_time=0.4),
        )
        self.wait(0.25)

    # ── Phase 2: I-beam columns + cross-beams ──────────────────────────────
    def _phase_beams(self):
        col_xs = [-3.3, -1.1, 1.1, 3.3]

        # I-beam columns: VOID outline, WHITE fill → maximum contrast on concrete bg
        columns = VGroup()
        for cx in col_xs:
            col = Polygon(*ibeam_pts(w=0.55, h=3.2, tf=0.14, tw=0.10),
                          stroke_color=VOID,  stroke_width=3.5,
                          fill_color=WHITE,   fill_opacity=1.0,
                          ).move_to([cx, -0.5, 0])
            columns.add(col)

        # Start offscreen below — design-eng: nothing appears from nothing
        for col in columns:
            col.shift(DOWN * 6)

        # Staggered rise — ease_out_cubic per /design-eng
        self.play(
            LaggedStart(*[
                col.animate.shift(UP * 6).set_rate_func(rate_functions.ease_out_cubic)
                for col in columns
            ], lag_ratio=0.16, run_time=2.0),
        )

        # Orange flange marks — 8px accent strokes (/cad: accent = 8px)
        flanges = VGroup()
        for cx in col_xs:
            for fy in [1.1, -2.1]:
                flanges.add(Line(
                    [cx - 0.275, fy, 0], [cx + 0.275, fy, 0],
                    stroke_color=ORANGE, stroke_width=8
                ))

        # Horizontal cross-beams — VOID outline, fill slightly lighter
        crossbeams = VGroup()
        cb_ys = [0.9, -0.5, -1.9]
        for y in cb_ys:
            cb = Rectangle(width=7.2, height=0.19,
                           stroke_color=VOID, stroke_width=2.5,
                           fill_color=WHITE, fill_opacity=1.0
                           ).move_to([0, y, 0])
            crossbeams.add(cb)

        # Orange top-edge stripe on each cross-beam
        cb_accents = VGroup()
        for y in cb_ys:
            cb_accents.add(Line(
                [-3.5, y + 0.095, 0], [3.5, y + 0.095, 0],
                stroke_color=ORANGE, stroke_width=3
            ))

        # Column labels — blueprint dimension style
        labels = VGroup()
        for i, cx in enumerate(col_xs):
            lbl = Text(f"C{i+1:02d}", font=FONT, color=BLUE,
                       font_size=14).move_to([cx, -2.4, 0])
            labels.add(lbl)

        self.play(
            LaggedStart(*[GrowFromCenter(f) for f in flanges], lag_ratio=0.06, run_time=0.7),
        )
        self.play(
            LaggedStart(*[Create(cb) for cb in crossbeams], lag_ratio=0.2, run_time=0.9),
            LaggedStart(*[Create(a) for a in cb_accents], lag_ratio=0.2, run_time=0.7),
        )
        self.play(
            LaggedStart(*[FadeIn(lbl, shift=UP*0.1) for lbl in labels],
                        lag_ratio=0.1, run_time=0.5),
        )
        self.wait(0.3)

    # ── Phase 3: Data flow ──────────────────────────────────────────────────
    def _phase_dataflow(self):
        node_pos = [
            [-5.8,  2.8, 0], [ 5.8,  2.8, 0],
            [-5.8, -2.8, 0], [ 5.8, -2.8, 0],
        ]

        # Edge nodes — VOID fill with ORANGE border (high contrast)
        nodes = VGroup()
        for pos in node_pos:
            box = Square(0.50,
                         stroke_color=ORANGE, stroke_width=4,
                         fill_color=DARK_FILL, fill_opacity=1
                         ).move_to(pos)
            dot = Dot(point=pos, radius=0.07, color=ORANGE)
            tag = Text("NODE", font=FONT, color=ORANGE, font_size=13
                       ).next_to(box, DOWN, buff=0.08)
            nodes.add(VGroup(box, dot, tag))

        # Hub — large VOID circle with ORANGE ring
        hub = Circle(0.55,
                     stroke_color=ORANGE, stroke_width=7,
                     fill_color=DARK_FILL, fill_opacity=1
                     ).move_to(ORIGIN)
        hub_lbl = Text("HUB", font=FONT, weight=BOLD,
                       color=ORANGE, font_size=22).move_to(ORIGIN)

        self.play(
            LaggedStart(*[FadeIn(n, scale=0.7) for n in nodes], lag_ratio=0.1, run_time=0.7),
            FadeIn(VGroup(hub, hub_lbl), scale=0.7, run_time=0.5),
        )

        # Dashed paths node→hub
        paths = VGroup()
        for pos in node_pos:
            paths.add(DashedLine(pos, ORIGIN,
                                 dash_length=0.18, stroke_color=VOID,
                                 stroke_width=1.8))
        self.play(LaggedStart(*[Create(p) for p in paths],
                              lag_ratio=0.08, run_time=0.6))

        # Packets — filled ORANGE squares traveling to hub (ease-in-out per /design-eng)
        for pos in node_pos:
            pkt = Square(0.18,
                         fill_color=ORANGE, fill_opacity=1,
                         stroke_width=0).move_to(pos)
            self.add(pkt)
            self.play(
                pkt.animate.move_to(ORIGIN).set_opacity(0),
                run_time=0.38,
                rate_func=rate_functions.ease_in_out_sine,
            )

        # Hub receive pulse
        self.play(
            hub.animate.set_stroke(color=WHITE, width=12).set_fill(ORANGE, 0.3),
            run_time=0.18,
        )
        self.play(
            hub.animate.set_stroke(color=ORANGE, width=7).set_fill(DARK_FILL, 1),
            run_time=0.3,
        )
        self.wait(0.3)

    # ── Phase 4: Compliance stamps ──────────────────────────────────────────
    def _phase_stamps(self):
        stamp_specs = [
            ("REPSE  [OK]", [-2.5, -3.6, 0], -4),
            ("SIROC  [OK]", [ 2.5, -3.6, 0],  4),
        ]
        stamps = VGroup()
        for txt, pos, rot_deg in stamp_specs:
            rect = Rectangle(width=3.0, height=0.80,
                             stroke_color=GREEN, stroke_width=6,
                             fill_color=DARK_FILL, fill_opacity=1
                             ).move_to(pos)
            lbl  = Text(txt, font=FONT, weight=BOLD,
                        color=GREEN, font_size=28).move_to(pos)
            grp  = VGroup(rect, lbl)
            grp.scale(0.85).rotate(np.radians(rot_deg))  # /design-eng: scale 0.85→1
            stamps.add(grp)

        # Reveal: scale 0.85→1 + ease_out per /design-eng compliance stamp rule
        self.play(
            LaggedStart(*[
                AnimationGroup(
                    stamps[i].animate
                              .scale(1/0.85)
                              .rotate(np.radians(-stamp_specs[i][2]))
                              .set_rate_func(rate_functions.ease_out_cubic),
                )
                for i in range(len(stamps))
            ], lag_ratio=0.35, run_time=0.9),
        )
        self.wait(0.5)

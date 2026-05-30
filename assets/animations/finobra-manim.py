from manim import *
import numpy as np

# ── Palette ────────────────────────────────────────────────────────────────
BG             = "#0F0F0F"
CONCRETE       = "#2C2C2C"
CONCRETE_LIGHT = "#E8E8E8"
ORANGE         = "#FF6B00"
GREEN          = "#00FF66"
BONE           = "#F0EDE8"
GRID_LINE      = "#2A2A2A"


def ibeam_pts(w=0.55, h=3.2, tf=0.13, tw=0.09):
    hw, hh, htw = w/2, h/2, tw/2
    return [
        np.array([x, y, 0]) for x, y in [
            [-hw,  hh], [ hw,  hh],
            [ hw,  hh-tf], [ htw,  hh-tf],
            [ htw, -hh+tf], [ hw, -hh+tf],
            [ hw, -hh], [-hw, -hh],
            [-hw, -hh+tf], [-htw, -hh+tf],
            [-htw,  hh-tf], [-hw,  hh-tf],
        ]
    ]


class FinobraBeamsFlow(Scene):
    def construct(self):
        self.camera.background_color = BG
        self._phase_grid_title()
        beams_grp = self._phase_beams()
        self._phase_dataflow()
        self._phase_stamps()
        self.wait(1.2)

    # ── Phase 1 — Grid + title ──────────────────────────────────────────────
    def _phase_grid_title(self):
        grid = VGroup()
        for x in np.arange(-7.5, 8, 1.5):
            grid.add(Line([x, -4.5, 0], [x, 4.5, 0],
                          stroke_color=GRID_LINE, stroke_width=1.0))
        for y in np.arange(-4.5, 5, 1.5):
            grid.add(Line([-7.5, y, 0], [7.5, y, 0],
                          stroke_color=GRID_LINE, stroke_width=1.0))

        title = Text("FINOBRA", font="Liberation Mono", weight=BOLD,
                     color=ORANGE, font_size=80)
        sub   = Text("DEL PLANO A LA OBRA VIVA", font="Liberation Mono",
                     color=CONCRETE_LIGHT, font_size=22)
        hdr   = VGroup(title, sub).arrange(DOWN, buff=0.25).to_edge(UP, buff=0.35)

        self.play(
            LaggedStart(*[Create(l) for l in grid], lag_ratio=0.005, run_time=0.9),
            FadeIn(hdr, shift=DOWN*0.3, run_time=0.7),
        )
        self.wait(0.2)

    # ── Phase 2 — I-beam columns + cross-beams ──────────────────────────────
    def _phase_beams(self):
        col_xs = [-3.4, -1.1, 1.1, 3.4]
        columns = VGroup()

        for cx in col_xs:
            col = Polygon(*ibeam_pts(),
                          stroke_color=CONCRETE_LIGHT, stroke_width=2.8,
                          fill_color="#1C1C1C", fill_opacity=0.85
                          ).move_to([cx, -0.3, 0])
            columns.add(col)

        # Start offscreen below
        for col in columns:
            col.shift(DOWN * 5)

        # Staggered rise
        self.play(
            LaggedStart(*[
                col.animate.shift(UP * 5).set_rate_func(rate_functions.ease_out_cubic)
                for col in columns
            ], lag_ratio=0.18, run_time=2.2),
        )

        # Orange flange accents
        accents = VGroup()
        for cx in col_xs:
            for y in [1.27, -1.87]:
                accents.add(Line([cx-0.275, y, 0], [cx+0.275, y, 0],
                                 stroke_color=ORANGE, stroke_width=5))

        # Cross-beams
        crossbeams = VGroup()
        for y_lvl in [1.1, -0.3, -1.7]:
            cb = Rectangle(width=7.4, height=0.16,
                           stroke_color=CONCRETE_LIGHT, stroke_width=2.2,
                           fill_color="#202020", fill_opacity=0.9
                           ).move_to([0, y_lvl, 0])
            crossbeams.add(cb)
            # Orange spine on each cross-beam
            accents.add(Line([-3.6, y_lvl+0.08, 0], [3.6, y_lvl+0.08, 0],
                             stroke_color=ORANGE, stroke_width=2))

        self.play(
            LaggedStart(*[Create(cb) for cb in crossbeams], lag_ratio=0.22, run_time=1.1),
            LaggedStart(*[GrowFromCenter(a) for a in accents],
                        lag_ratio=0.04, run_time=0.9),
        )
        self.wait(0.35)
        return VGroup(columns, crossbeams, accents)

    # ── Phase 3 — Data flow ─────────────────────────────────────────────────
    def _phase_dataflow(self):
        node_pos = [
            [-5.8,  2.6, 0], [ 5.8,  2.6, 0],
            [-5.8, -3.0, 0], [ 5.8, -3.0, 0],
        ]
        hub_pos = ORIGIN

        # Nodes
        nodes = VGroup()
        for pos in node_pos:
            sq = Square(0.42, stroke_color=ORANGE, stroke_width=3,
                        fill_color="#150900", fill_opacity=1).move_to(pos)
            lbl = Text("π", font="Liberation Mono", color=ORANGE,
                       font_size=22).move_to(pos)
            tag = Text("NODE", font="Liberation Mono", color="#884400",
                       font_size=11).next_to(sq, DOWN, buff=0.08)
            nodes.add(VGroup(sq, lbl, tag))

        # Hub
        hub_ring = Circle(0.55, stroke_color=ORANGE, stroke_width=6,
                          fill_color="#120800", fill_opacity=1).move_to(hub_pos)
        hub_lbl  = Text("HUB", font="Liberation Mono", weight=BOLD,
                        color=ORANGE, font_size=22).move_to(hub_pos)

        self.play(
            LaggedStart(*[FadeIn(n, scale=0.6) for n in nodes], lag_ratio=0.12, run_time=0.75),
            FadeIn(VGroup(hub_ring, hub_lbl), scale=0.6, run_time=0.5),
        )

        # Path lines node→hub (dashed)
        path_lines = VGroup()
        for pos in node_pos:
            pl = DashedLine(pos, hub_pos, dash_length=0.15,
                            stroke_color="#553300", stroke_width=1.5)
            path_lines.add(pl)
        self.play(LaggedStart(*[Create(pl) for pl in path_lines],
                              lag_ratio=0.1, run_time=0.7))

        # Packets travel
        for pos in node_pos:
            pkt = Square(0.17, fill_color=ORANGE, fill_opacity=1,
                         stroke_width=0).move_to(pos)
            self.add(pkt)
            self.play(
                pkt.animate.move_to(hub_pos).set_opacity(0),
                run_time=0.42,
                rate_func=rate_functions.ease_in_out_sine,
            )

        # Hub pulse
        self.play(
            hub_ring.animate.set_stroke(color=BONE, width=10).set_fill(ORANGE, 0.25),
            run_time=0.22,
        )
        self.play(
            hub_ring.animate.set_stroke(color=ORANGE, width=6).set_fill("#120800", 1),
            run_time=0.35,
        )
        self.wait(0.3)

    # ── Phase 4 — Compliance stamps ─────────────────────────────────────────
    def _phase_stamps(self):
        stamp_specs = [
            ("REPSE  [OK]", [-2.3, -3.5, 0], -5),
            ("SIROC  [OK]", [ 2.3, -3.5, 0],  5),
        ]
        stamps = VGroup()
        for txt, pos, rot_deg in stamp_specs:
            rect = Rectangle(width=2.9, height=0.82,
                             stroke_color=GREEN, stroke_width=5,
                             fill_color="#001500", fill_opacity=0.92).move_to(pos)
            lbl  = Text(txt, font="Liberation Mono", weight=BOLD,
                        color=GREEN, font_size=30).move_to(pos)
            grp  = VGroup(rect, lbl).rotate(np.radians(rot_deg))
            stamps.add(grp)

        self.play(
            LaggedStart(*[
                FadeIn(s, scale=1.15, run_time=0.55)
                for s in stamps
            ], lag_ratio=0.35),
        )
        self.wait(0.4)

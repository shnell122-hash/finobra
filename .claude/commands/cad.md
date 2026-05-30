---
name: cad
description: >
  CAD, motion graphics, and technical animation for FinObra.
  Forked from earthtojake/text-to-cad — extended with brutalist GIF animation pipeline.
  Use for: STEP/CAD generation (build123d), blueprint-style GIF animations,
  technical motion graphics with the FinObra brutalist visual system.
---

# CAD + Animation — FinObra

Provenance: forked from [earthtojake/text-to-cad](https://github.com/earthtojake/text-to-cad).
Runtime source in `.cad-skill/`. Extended for FinObra with GIF animation pipeline.

## Scope

### CAD (3D geometry)
Generate parametric STEP/STL/DXF models from prose descriptions using build123d.
See `.cad-skill/SKILL.md` for the full CAD workflow (natural-language → brief → build123d → STEP → inspect → snapshot).

### Animation GIF pipeline
Generate frame-by-frame brutalist industrial GIFs using Python/Pillow.
Use when the user requests animations, motion graphics, hero GIFs, or visual assets
using the FinObra design system.

---

## Animation workflow (GIF)

### Design system (from /brutalist-html skill)
- **Palette**: `#E5E5E5` concrete · `#1A1A1A` void/lines · `#FF6B00` orange safety · `#001F3F` deep blue · `#00FF66` green compliance
- **Style**: flat, no gradients, thick strokes (4–8px), geometric primitives only
- **Typography in frames**: uppercase, no serif, tight spacing — render as pixel text or composited via Pillow ImageFont
- **Elements**: blueprint grid, thick-stroke geometry, worker silhouettes, biometric scan lines, data packets, stamp overlays

### Animation architecture
Each animation is a Python script in `assets/animations/`:

```
assets/animations/
  <name>.py        ← generator script (Pillow, frame loop)
  <name>.gif       ← output artifact
```

### Generator script template

```python
from PIL import Image, ImageDraw, ImageFont
import math, os

# ── Palette ────────────────────────────────────────────────
CONCRETE = (229, 229, 229)
VOID     = (26, 26, 26)
ORANGE   = (255, 107, 0)
BLUE     = (0, 31, 63)
GREEN    = (0, 255, 102)
WHITE    = (255, 255, 255)

W, H = 600, 600          # square by default (use 600×900 for vertical)
FPS  = 12                # 12 fps — good balance of smoothness and file size
DURATION_S = 9           # seconds
N_FRAMES = FPS * DURATION_S

def ease_out(t): return 1 - (1-t)**3
def ease_in_out(t): return t*t*(3-2*t)
def clamp(v, lo, hi): return max(lo, min(hi, v))

frames = []
for i in range(N_FRAMES):
    t = i / N_FRAMES      # 0..1 global progress
    img = Image.new('RGB', (W, H), CONCRETE)
    draw = ImageDraw.Draw(img)
    # ── draw frame content here ─────────────────────────
    frames.append(img)

OUT = os.path.join(os.path.dirname(__file__), '<name>.gif')
frames[0].save(OUT, save_all=True, append_images=frames[1:],
               optimize=False, duration=1000//FPS, loop=0)
print(f"Saved {OUT}  ({len(frames)} frames, {FPS}fps)")
```

### Required workflow

1. **Parse the animation brief** — extract: duration, mood, key beats (timeline), palette overrides, output dimensions
2. **Decompose into phases** — map narrative beats to frame ranges: `phase_start = int(t_start * N_FRAMES)`
3. **Write the generator** — use ONLY Pillow primitives (rectangle, line, ellipse, polygon, text). No external SVG libs.
4. **Run it** — `python3 assets/animations/<name>.py`
5. **Verify** — confirm the GIF exists and frame count matches: `python3 -c "from PIL import Image; g=Image.open('...gif'); print(g.n_frames)"`
6. **Commit** to the project branch and push

### Pillow drawing primitives
- `draw.line([(x1,y1),(x2,y2)], fill=COLOR, width=W)` — thick strokes
- `draw.rectangle([x,y,x2,y2], outline=COLOR, width=W)` — boxes
- `draw.ellipse([x,y,x2,y2], outline=COLOR, width=W)` — circles
- `draw.polygon([(x,y),...], fill=COLOR, outline=COLOR)` — filled shapes
- `draw.text((x,y), "TEXT", fill=COLOR)` — labels (use built-in font unless custom ttf available)

### Easing cheat-sheet
```python
# Phase progress 0→1 given global t and phase bounds [t0, t1]
def phase_t(t, t0, t1): return clamp((t-t0)/(t1-t0), 0, 1)
```

---

## Brutalist animation rules (inherit from /brutalist-html)

| Rule | Value |
|------|-------|
| No gradients | Fill with solid palette colors only |
| No anti-aliasing softness | Pillow lines are crisp by default |
| Grid background | Blueprint 30px grid in `#D0D0D0` on CONCRETE |
| Stroke weight | Construction lines: 2px · Main geometry: 4-6px · Accent: 8px |
| Worker silhouette | Hard-fill rectangles + circle for head, no curves |
| Biometric scan | Orange horizontal sweep line + corner brackets |
| Data packet | Small filled diamond or square traveling a dotted path |
| Compliance stamp | Rotated rectangle with text overlay in GREEN |
| Text labels | ALL CAPS, JetBrains Mono if available, else built-in |

---

## CAD references (inherited from earthtojake/text-to-cad)

Full workflow in `.cad-skill/SKILL.md`. Key references:
- Natural-language specs → `.cad-skill/references/natural-language-specs.md`
- build123d patterns → `.cad-skill/references/build123d-modeling.md`
- STEP generation → `.cad-skill/references/step-generation.md`
- Inspection/validation → `.cad-skill/references/inspection-and-validation.md`

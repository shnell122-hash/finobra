/** @jsxImportSource @motion-canvas/2d/lib */
/**
 * FinObra — Main Animation Scene
 *
 * Skills applied:
 *   /finobra-design  → C.void background · cream/orange/green palette · JetBrains Mono
 *   /design-eng      → easeOutCubic entries · stagger · intentional (not decorative) motion
 *   /motion-canvas   → makeScene2D · createRef · yield* composition · signals
 *   /impeccable      → hierarchy · high contrast · no decorative noise
 *
 * Phases:
 *   0 · Grid + Title reveal          (0.0 – 2.5s)
 *   1 · I-beam columns assemble      (2.5 – 6.0s)
 *   2 · Cross-beams lock in          (6.0 – 8.0s)
 *   3 · Edge nodes + data flow       (8.0 – 12.0s)
 *   4 · Compliance stamps            (12.0 – 14.5s)
 *   5 · Status bar + hold            (14.5 – 16.0s)
 */

import {makeScene2D, Rect, Line, Txt, Node, Circle} from '@motion-canvas/2d';
import {
  createRef, all, chain, waitFor, sequence,
  easeOutCubic, easeInOutSine, easeInCubic, linear,
  Vector2, Color,
} from '@motion-canvas/core';
import {C, FONT, T, SCENE, DEFAULT_IBEAM, type IBeamConfig} from '../design-system';

// ── Tuneable controls ────────────────────────────────────────────────────────
const SPEED       = 1.0;   // global speed multiplier (0.5 = half speed)
const GRID_ALPHA  = 0.18;  // blueprint grid opacity
const BEAM_COUNT  = 4;     // number of I-beam columns
const PACKET_COUNT = 4;    // data packets per node

// ── Helpers ───────────────────────────────────────────────────────────────────
const t = (sec: number) => sec / SPEED;

/** I-beam column: 3 stacked Rects (top flange · web · bottom flange) */
function IBeam({cfg = DEFAULT_IBEAM, x = 0, y = 0, strokeColor = C.void, fillColor = C.steel}:
  {cfg?: IBeamConfig; x?: number; y?: number; strokeColor?: string; fillColor?: string}) {
  const {flangeW, flangeH, webW, totalH} = cfg;
  const webH = totalH - 2 * flangeH;

  return (
    <Node x={x} y={y}>
      {/* Top flange */}
      <Rect
        width={flangeW} height={flangeH}
        y={-(totalH / 2 - flangeH / 2)}
        fill={fillColor} stroke={strokeColor} lineWidth={2}
      />
      {/* Web */}
      <Rect
        width={webW} height={webH}
        fill={C.dark_steel} stroke={strokeColor} lineWidth={2}
      />
      {/* Bottom flange */}
      <Rect
        width={flangeW} height={flangeH}
        y={totalH / 2 - flangeH / 2}
        fill={fillColor} stroke={strokeColor} lineWidth={2}
      />
    </Node>
  );
}

/** Edge node (Raspberry Pi icon abstraction): square with dot */
function EdgeNode({x = 0, y = 0, label = 'NODE'}:
  {x?: number; y?: number; label?: string}) {
  return (
    <Node x={x} y={y}>
      <Rect
        width={54} height={54}
        fill={C.mid} stroke={C.orange} lineWidth={3}
      />
      <Rect width={10} height={10} fill={C.orange} />
      <Txt
        y={38} text={label}
        fontFamily={FONT.mono} fontWeight={700} fontSize={13}
        fill={C.orange} letterSpacing={2}
      />
    </Node>
  );
}

/** Compliance stamp (rotated green rectangle + label) */
function Stamp({x = 0, y = 0, label = 'REPSE [OK]', rotation = -4}:
  {x?: number; y?: number; label?: string; rotation?: number}) {
  return (
    <Node x={x} y={y} rotation={rotation}>
      <Rect
        width={220} height={60}
        fill={C.mid} stroke={C.green} lineWidth={5}
      />
      <Txt
        text={label}
        fontFamily={FONT.mono} fontWeight={700} fontSize={22}
        fill={C.green} letterSpacing={1}
      />
    </Node>
  );
}

// ── Main Scene ────────────────────────────────────────────────────────────────
export default makeScene2D(function* (view) {
  view.fill(C.void);

  // ── Phase 0: Blueprint grid ──────────────────────────────────────────────
  const gridRef    = createRef<Node>();
  const titleRef   = createRef<Node>();
  const titleTxt   = createRef<Txt>();
  const subTxt     = createRef<Txt>();
  const tagTxt     = createRef<Txt>();
  const ruleRef    = createRef<Line>();

  // Grid
  const gridLines: Node[] = [];
  const GRID_STEP = 90;
  for (let x = -SCENE.width/2; x <= SCENE.width/2; x += GRID_STEP) {
    gridLines.push(
      <Line
        points={[new Vector2(x, -SCENE.height/2), new Vector2(x, SCENE.height/2)]}
        stroke={C.border2} lineWidth={1} opacity={GRID_ALPHA}
      />
    );
  }
  for (let y = -SCENE.height/2; y <= SCENE.height/2; y += GRID_STEP) {
    gridLines.push(
      <Line
        points={[new Vector2(-SCENE.width/2, y), new Vector2(SCENE.width/2, y)]}
        stroke={C.border2} lineWidth={1} opacity={GRID_ALPHA}
      />
    );
  }

  view.add(
    <Node ref={gridRef} opacity={0}>
      {...gridLines}
    </Node>
  );

  // Title block (top-left)
  view.add(
    <Node ref={titleRef} x={-SCENE.width/2 + 80} y={-SCENE.height/2 + 80} opacity={0}>
      <Txt
        ref={titleTxt}
        text={'FIN//OBRA'}
        fontFamily={FONT.sans} fontWeight={900} fontSize={96}
        fill={C.orange} letterSpacing={-2}
        textAlign={'left'}
        x={0} y={0}
      />
      <Txt
        ref={subTxt}
        text={'DEL PLANO A LA OBRA VIVA'}
        fontFamily={FONT.mono} fontWeight={400} fontSize={20}
        fill={C.cream} letterSpacing={4}
        textAlign={'left'}
        x={0} y={68}
      />
      <Txt
        ref={tagTxt}
        text={'// OBRA_01  ·  COMPLIANCE  ·  NÓMINA  ·  FINTECH'}
        fontFamily={FONT.mono} fontWeight={400} fontSize={13}
        fill={C.muted} letterSpacing={2}
        textAlign={'left'}
        x={0} y={96}
      />
      <Line
        ref={ruleRef}
        points={[new Vector2(0, 112), new Vector2(500, 112)]}
        stroke={C.border2} lineWidth={1.5}
        end={0}
      />
    </Node>
  );

  // Corner crosses (blueprint registration marks)
  const corners = [
    [-SCENE.width/2 + 60, -SCENE.height/2 + 60],
    [ SCENE.width/2 - 60, -SCENE.height/2 + 60],
    [-SCENE.width/2 + 60,  SCENE.height/2 - 60],
    [ SCENE.width/2 - 60,  SCENE.height/2 - 60],
  ] as const;

  const crossNodes = createRef<Node>();
  view.add(<Node ref={crossNodes} opacity={0}>
    {corners.map(([cx, cy]) => (
      <Node x={cx} y={cy}>
        <Line points={[new Vector2(-20,0), new Vector2(20,0)]}
              stroke={C.orange} lineWidth={3} />
        <Line points={[new Vector2(0,-20), new Vector2(0,20)]}
              stroke={C.orange} lineWidth={3} />
      </Node>
    ))}
  </Node>);

  // Animate Phase 0
  yield* all(
    gridRef().opacity(1, t(0.6), linear),
    chain(
      waitFor(t(0.2)),
      titleRef().opacity(1, t(0.4)),
    ),
    chain(
      waitFor(t(0.3)),
      crossNodes().opacity(1, t(0.4)),
    ),
  );
  yield* ruleRef().end(1, t(0.5), easeOutCubic);
  yield* waitFor(t(T.hold));

  // ── Phase 1: I-beam columns assemble ────────────────────────────────────
  const colXs = [-480, -160, 160, 480];
  const colRefs = colXs.map(() => createRef<Node>());
  const orangeAccents = createRef<Node>();

  // Add columns (start 400px below final position)
  colXs.forEach((cx, i) => {
    view.add(
      <Node ref={colRefs[i]} x={cx} y={400 + 50} opacity={0}>
        <IBeam cfg={{...DEFAULT_IBEAM, flangeW: 80, totalH: 300}} />
      </Node>
    );
  });

  // Orange flange accent lines overlay
  view.add(
    <Node ref={orangeAccents} opacity={0}>
      {([-130, 130] as number[]).map(fy => (
        <Line
          points={[new Vector2(-560, fy), new Vector2(560, fy)]}
          stroke={C.orange} lineWidth={5}
        />
      ))}
    </Node>
  );

  // Staggered rise: ease_out_cubic — design-eng: entries ease-out
  yield* sequence(
    t(T.staggerLg),
    ...colRefs.map(ref =>
      all(
        ref().position.y(50, t(0.7), easeOutCubic),
        ref().opacity(1, t(0.4)),
      )
    ),
  );
  yield* orangeAccents().opacity(1, t(0.4), easeOutCubic);

  // Column labels (C01–C04)
  const labelNode = createRef<Node>();
  view.add(<Node ref={labelNode} opacity={0}>
    {colXs.map((cx, i) => (
      <Txt
        x={cx} y={240}
        text={`C${String(i+1).padStart(2,'0')}`}
        fontFamily={FONT.mono} fontWeight={700} fontSize={14}
        fill={C.muted} letterSpacing={3}
      />
    ))}
  </Node>);
  yield* labelNode().opacity(1, t(0.3));
  yield* waitFor(t(T.hold));

  // ── Phase 2: Cross-beams lock in ────────────────────────────────────────
  const crossBeamYs = [-110, 80];
  const cbRefs = crossBeamYs.map(() => createRef<Rect>());
  const cbAccRefs = crossBeamYs.map(() => createRef<Line>());

  crossBeamYs.forEach((by, i) => {
    view.add(
      <Rect
        ref={cbRefs[i]}
        x={0} y={by}
        width={0} height={20}
        fill={C.dark_steel} stroke={C.cream} lineWidth={1.5}
      />
    );
    view.add(
      <Line
        ref={cbAccRefs[i]}
        points={[new Vector2(-560, by - 10), new Vector2(560, by - 10)]}
        stroke={C.orange} lineWidth={2.5}
        end={0}
      />
    );
  });

  // Cross-beams extend left-to-right (design-eng: spatial motion = ease-in-out)
  yield* sequence(
    t(0.15),
    ...cbRefs.map((ref, i) =>
      all(
        ref().width(1120, t(0.55), easeInOutSine),
        chain(
          waitFor(t(0.2)),
          cbAccRefs[i]().end(1, t(0.4), easeOutCubic),
        ),
      )
    ),
  );
  yield* waitFor(t(T.hold));

  // ── Phase 3: Edge nodes + data flow ─────────────────────────────────────
  const nodePositions = [
    new Vector2(-760,  280),
    new Vector2( 760,  280),
    new Vector2(-760, -280),
    new Vector2( 760, -280),
  ];

  const hubRef    = createRef<Node>();
  const nodeNodes = nodePositions.map(() => createRef<Node>());
  const pathLines = nodePositions.map(() => createRef<Line>());

  // Hub (center)
  view.add(
    <Node ref={hubRef} x={0} y={0} opacity={0} scale={0.7}>
      <Circle width={90} height={90} fill={C.mid} stroke={C.orange} lineWidth={6} />
      <Txt
        text={'HUB'} y={0}
        fontFamily={FONT.mono} fontWeight={700} fontSize={18}
        fill={C.orange} letterSpacing={3}
      />
    </Node>
  );

  // Edge nodes
  nodePositions.forEach((pos, i) => {
    view.add(
      <Node ref={nodeNodes[i]} x={pos.x} y={pos.y} opacity={0} scale={0.6}>
        <EdgeNode label={'NODE'} />
      </Node>
    );
    // Dashed path
    view.add(
      <Line
        ref={pathLines[i]}
        points={[pos, new Vector2(0, 0)]}
        stroke={C.border2} lineWidth={2}
        lineDash={[12, 8]}
        end={0}
      />
    );
  });

  // Reveal nodes + hub
  yield* all(
    hubRef().opacity(1, t(0.4)),
    hubRef().scale(1, t(0.5), easeOutCubic),
    sequence(
      t(T.staggerMd),
      ...nodeNodes.map(ref =>
        all(
          ref().opacity(1, t(0.35)),
          ref().scale(1, t(0.45), easeOutCubic),
        )
      ),
    ),
  );

  // Draw paths
  yield* sequence(
    t(T.staggerSm),
    ...pathLines.map(ref => ref().end(1, t(0.4), easeOutCubic)),
  );

  // Data packets travel (orange squares, ease-in-out per design-eng)
  for (let pass = 0; pass < 2; pass++) {
    const packets = nodePositions.map((pos) => {
      const pkt = createRef<Rect>();
      view.add(
        <Rect
          ref={pkt}
          x={pos.x} y={pos.y}
          width={16} height={16}
          fill={C.orange}
          opacity={1}
        />
      );
      return pkt;
    });

    yield* sequence(
      t(0.08),
      ...packets.map(pkt =>
        all(
          pkt().position(new Vector2(0, 0), t(0.45), easeInOutSine),
          chain(
            waitFor(t(0.35)),
            pkt().opacity(0, t(0.1)),
          ),
        )
      ),
    );

    // Hub pulse on receive
    yield* all(
      hubRef().scale(1.15, t(0.12), easeOutCubic),
      chain(waitFor(t(0.12)), hubRef().scale(1, t(0.2), easeOutCubic)),
    );
    if (pass === 0) yield* waitFor(t(0.3));
  }

  yield* waitFor(t(T.hold));

  // ── Phase 4: Compliance stamps ───────────────────────────────────────────
  const stampData = [
    {x: -620, y:  320, label: 'REPSE  [OK]',     rotation: -5},
    {x:  600, y: -280, label: 'IMSS//SAT  [OK]', rotation:  4},
    {x: -580, y: -280, label: 'SIROC  [OK]',     rotation: -3},
  ];
  const stampRefs = stampData.map(() => createRef<Node>());

  stampData.forEach((s, i) => {
    view.add(
      <Node ref={stampRefs[i]} x={s.x} y={s.y} scale={0.75} opacity={0}>
        <Stamp label={s.label} rotation={s.rotation} />
      </Node>
    );
  });

  // Stamps: scale 0.75→1 + opacity (design-eng: scale from below 1, ease-out)
  yield* sequence(
    t(0.3),
    ...stampRefs.map(ref =>
      all(
        ref().scale(1, t(0.4), easeOutCubic),
        ref().opacity(1, t(0.3)),
      )
    ),
  );

  yield* waitFor(t(T.holdLong));

  // ── Phase 5: Status bar ───────────────────────────────────────────────────
  const statusBarRef = createRef<Rect>();
  const statusTxtRef = createRef<Txt>();

  view.add(
    <Rect
      ref={statusBarRef}
      x={0} y={SCENE.height/2 - 28}
      width={0} height={56}
      fill={C.orange}
    >
      <Txt
        ref={statusTxtRef}
        text={'FINOBRA  //  OBRA_01  //  SISTEMA ACTIVO  //  COMPLIANCE OK'}
        fontFamily={FONT.mono} fontWeight={700} fontSize={15}
        fill={C.void} letterSpacing={3}
        opacity={0}
      />
    </Rect>
  );

  yield* statusBarRef().width(SCENE.width, t(0.5), easeOutCubic);
  yield* statusTxtRef().opacity(1, t(0.3));

  yield* waitFor(t(1.5));
});

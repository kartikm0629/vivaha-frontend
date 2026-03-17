'use client'
/**
 * MandalaBackground — Indian botanical lotus mandala.
 *
 * Design: concentric rings of elongated leaf/petal shapes radiating from
 * center, exactly like a padma (lotus) mandala or mehndi rangoli motif.
 *
 * Layer 1 (primary)  — outer & inner petal rings, rotates 80s CW
 * Layer 2 (orbit)    — mid-ring lance leaves, counter-rotates 120s
 * Layer 3 (lines)    — fine structural spokes + dots, static
 *
 * All sizing/opacity/motion live in globals.css — this file is pure SVG.
 * Anchored right-side via CSS: left: 68%, top: 50%.
 */

/** Cubic-bezier leaf path pointing outward at angle `a` from (cx,cy).
 *  r1 = inner tip radius, r2 = outer tip radius, w = max half-width */
function leaf(cx: number, cy: number, a: number, r1: number, r2: number, w: number): string {
  const px = Math.cos(a), py = Math.sin(a)    // along-leaf direction
  const qx = -Math.sin(a), qy = Math.cos(a)   // perpendicular (width)
  const len = r2 - r1

  // inner and outer tips
  const ix = cx + px * r1,        iy = cy + py * r1
  const ox = cx + px * r2,        oy = cy + py * r2

  // control points — left side
  const lc1x = cx + px*(r1+len*0.3) + qx*w,  lc1y = cy + py*(r1+len*0.3) + qy*w
  const lc2x = cx + px*(r2-len*0.15)+ qx*w,  lc2y = cy + py*(r2-len*0.15)+ qy*w

  // control points — right side (mirror)
  const rc1x = cx + px*(r1+len*0.3) - qx*w,  rc1y = cy + py*(r1+len*0.3) - qy*w
  const rc2x = cx + px*(r2-len*0.15)- qx*w,  rc2y = cy + py*(r2-len*0.15)- qy*w

  return `M ${ix} ${iy} C ${lc1x} ${lc1y} ${lc2x} ${lc2y} ${ox} ${oy} C ${rc2x} ${rc2y} ${rc1x} ${rc1y} ${ix} ${iy} Z`
}

/** Thin curved teardrop — rounder tip, used for mid-distance petals */
function teardrop(cx: number, cy: number, a: number, r1: number, r2: number, w: number): string {
  const px = Math.cos(a), py = Math.sin(a)
  const qx = -Math.sin(a), qy = Math.cos(a)
  const len = r2 - r1
  const mid = r1 + len * 0.5

  const ix  = cx + px*r1,       iy  = cy + py*r1
  const ox  = cx + px*r2,       oy  = cy + py*r2
  const lmx = cx + px*mid + qx*w, lmy = cy + py*mid + qy*w
  const rmx = cx + px*mid - qx*w, rmy = cy + py*mid - qy*w

  // Quadratic through the widest point
  return `M ${ix} ${iy} Q ${lmx} ${lmy} ${ox} ${oy} Q ${rmx} ${rmy} ${ix} ${iy} Z`
}

const CX = 500, CY = 500  // all layers use 1000×1000 viewBox with center 500,500

// ── Layer 1 — Primary lotus (rotates) ────────────────────────────────────────
function PrimaryLayer() {
  const paths: string[] = []

  // Outermost ring — 16 large elongated leaves (r 300→490, width 32)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    paths.push(leaf(CX, CY, a, 300, 490, 32))
  }

  // Second ring — 16 medium leaves offset by half step (r 210→330, width 26)
  for (let i = 0; i < 16; i++) {
    const a = ((i + 0.5) / 16) * Math.PI * 2
    paths.push(leaf(CX, CY, a, 210, 330, 26))
  }

  // Third ring — 12 inner petals (r 120→225, width 28)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    paths.push(leaf(CX, CY, a, 120, 225, 28))
  }

  // Innermost ring — 8 small rounded petals (r 55→130, width 22)
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2
    paths.push(teardrop(CX, CY, a, 55, 130, 22))
  }

  // Outer edge decorative ring — tiny arrowhead accents at r=490
  const accents: string[] = []
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2
    accents.push(leaf(CX, CY, a, 485, 498, 5))
  }

  // Center ring
  const centerPetals: string[] = []
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    centerPetals.push(teardrop(CX, CY, a, 18, 50, 8))
  }

  return (
    <svg viewBox="0 0 1000 1000" fill="none" style={{ width: '100%', height: '100%' }}>
      {/* Center dot */}
      <circle cx={CX} cy={CY} r="12" stroke="var(--accent-primary)" strokeWidth="0.6" />
      <circle cx={CX} cy={CY} r="5" fill="var(--accent-primary)" />

      {/* Inner petals */}
      {centerPetals.map((d, i) => (
        <path key={`cp${i}`} d={d} stroke="var(--accent-primary)" strokeWidth="0.5" fill="none" />
      ))}

      {/* Concentric guide circles — very thin */}
      {[55, 120, 210, 300, 490].map(r => (
        <circle key={r} cx={CX} cy={CY} r={r} stroke="var(--accent-primary)" strokeWidth="0.3" />
      ))}

      {/* Main leaf rings */}
      {paths.map((d, i) => (
        <path key={`p${i}`} d={d} stroke="var(--accent-primary)" strokeWidth="0.7" fill="none" />
      ))}

      {/* Accent ring */}
      {accents.map((d, i) => (
        <path key={`a${i}`} d={d} stroke="var(--accent-primary)" strokeWidth="0.5" fill="none" />
      ))}

      {/* Small dot accents at petal tips of outermost ring */}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2
        return (
          <circle key={`dot${i}`}
            cx={CX + Math.cos(a) * 492} cy={CY + Math.sin(a) * 492}
            r="2.5" fill="var(--accent-primary)" />
        )
      })}
    </svg>
  )
}

// ── Layer 2 — Mid orbit (counter-rotates) ────────────────────────────────────
function OrbitLayer() {
  return (
    <svg viewBox="0 0 1000 1000" fill="none" style={{ width: '100%', height: '100%' }}>
      {/* 24 lance-shaped leaves — long, very narrow */}
      {Array.from({ length: 24 }, (_, i) => {
        const a = (i / 24) * Math.PI * 2
        return (
          <path key={i}
            d={leaf(CX, CY, a, 260, 460, 14)}
            stroke="var(--accent-primary)" strokeWidth="0.5" fill="none" />
        )
      })}

      {/* 24 shorter mid leaves offset */}
      {Array.from({ length: 24 }, (_, i) => {
        const a = ((i + 0.5) / 24) * Math.PI * 2
        return (
          <path key={`m${i}`}
            d={leaf(CX, CY, a, 200, 300, 12)}
            stroke="var(--accent-primary)" strokeWidth="0.4" fill="none" />
        )
      })}

      {/* Outer ring circle */}
      <circle cx={CX} cy={CY} r="465" stroke="var(--accent-primary)" strokeWidth="0.4" />

      {/* Small diamond markers at equal intervals */}
      {Array.from({ length: 48 }, (_, i) => {
        const a = (i / 48) * Math.PI * 2
        const r = 468
        const cx2 = CX + Math.cos(a) * r
        const cy2 = CY + Math.sin(a) * r
        const s = 3
        return (
          <polygon key={`d${i}`}
            points={`${cx2},${cy2-s} ${cx2+s},${cy2} ${cx2},${cy2+s} ${cx2-s},${cy2}`}
            stroke="var(--accent-primary)" strokeWidth="0.4" fill="none" />
        )
      })}
    </svg>
  )
}

// ── Layer 3 — Fine structural lines (static) ─────────────────────────────────
function LinesLayer() {
  return (
    <svg viewBox="0 0 1000 1000" fill="none" style={{ width: '100%', height: '100%' }}>
      {/* 32 radial spokes — very thin */}
      {Array.from({ length: 32 }, (_, i) => {
        const a = (i / 32) * Math.PI * 2
        return (
          <line key={i}
            x1={CX + Math.cos(a) * 50}  y1={CY + Math.sin(a) * 50}
            x2={CX + Math.cos(a) * 490} y2={CY + Math.sin(a) * 490}
            stroke="var(--accent-primary)" strokeWidth="0.2" />
        )
      })}

      {/* Concentric rings at key radii */}
      {[50, 130, 200, 270, 350, 420, 490].map(r => (
        <circle key={r} cx={CX} cy={CY} r={r}
          stroke="var(--accent-primary)" strokeWidth="0.2" />
      ))}

      {/* Tiny dot constellation at intersection points */}
      {[200, 270, 350, 420].flatMap(r =>
        Array.from({ length: 32 }, (_, i) => {
          if (i % 2 !== 0) return null
          const a = (i / 32) * Math.PI * 2
          return (
            <circle key={`${r}-${i}`}
              cx={CX + Math.cos(a) * r} cy={CY + Math.sin(a) * r}
              r="0.9" fill="var(--accent-primary)" />
          )
        }).filter(Boolean)
      )}
    </svg>
  )
}

// ── Main export ───────────────────────────────────────────────────────────────
export function MandalaBackground() {
  return (
    <div className="mandala-background" aria-hidden="true">
      <div className="mandala-layer mandala-layer--primary mandala-rotate">
        <PrimaryLayer />
      </div>
      <div className="mandala-layer mandala-layer--orbit mandala-counter-rotate">
        <OrbitLayer />
      </div>
      <div className="mandala-layer mandala-layer--lines">
        <LinesLayer />
      </div>
    </div>
  )
}

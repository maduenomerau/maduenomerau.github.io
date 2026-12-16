"""Explanatory figures for the project pages (SVG, dark theme).
Only Manuel's own numbers or standard geometry/theory are drawn; nothing is invented.
Run: python3 tools/more_charts.py"""
import math, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'images', 'charts')
BG, TX, MU, LN = '#0B0D12', '#F4F6F8', '#8A94A3', 'rgba(255,255,255,.14)'
CY, BL, WA, GR = '#7FE3FF', '#3FA9F5', '#FF8A4C', '#7FE3A8'
MONO = 'JetBrains Mono, ui-monospace, monospace'; SANS = 'Space Grotesk, system-ui, sans-serif'

def svg(name, W, H, body, title, note):
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="{MONO}" font-size="12">',
         f'<rect width="{W}" height="{H}" fill="{BG}"/>',
         f'<text x="28" y="32" fill="{TX}" font-family="{SANS}" font-size="16" font-weight="600">{title}</text>',
         f'<text x="28" y="52" fill="{MU}">{note}</text>'] + body + ['</svg>']
    open(os.path.join(OUT, name), 'w').write('\n'.join(s))

def t(x, y, s, c=TX, a='start', sz=12, fam=MONO, w=400):
    return f'<text x="{x:.1f}" y="{y:.1f}" fill="{c}" text-anchor="{a}" font-size="{sz}" font-family="{fam}" font-weight="{w}">{s}</text>'

# ---------------------------------------------------------------- ramjet thrust build-up (report Table 4)
def ramjet_waterfall():
    W, H = 980, 440; ml, mr, mt, mb = 90, 30, 90, 70; pw, ph = W - ml - mr, H - mt - mb
    steps = [('Exit momentum flux', 1597.3, 'add'), ('Pressure thrust', 181.2, 'add'), ('Ram drag', -1470.2, 'add'),
             ('Thrust F', 308.4, 'total'), ('External drag', -79.9, 'add'), ('Net force', 228.5, 'total')]
    vmax = 1850; Y = lambda v: mt + (1 - v / vmax) * ph
    b = []
    for v in range(0, 1801, 300): b += [f'<line x1="{ml}" y1="{Y(v):.1f}" x2="{W-mr}" y2="{Y(v):.1f}" stroke="{LN}"/>', t(ml - 10, Y(v) + 4, f'{v:,}', MU, 'end')]
    b.append(t(ml - 10, mt - 18, 'N', MU, 'end'))
    slot = pw / len(steps); w = slot * .56; run = 0; prev = None
    for i, (lab, v, kind) in enumerate(steps):
        x = ml + slot * i + (slot - w) / 2
        if kind == 'total': run = v; lo, hi, col, val = 0, v, (CY if lab == 'Thrust F' else GR), v
        else:
            lo, hi = sorted([run, run + v]); col = BL if v > 0 else WA; val = v; run += v
        b.append(f'<rect x="{x:.1f}" y="{Y(hi):.1f}" width="{w:.1f}" height="{max(1.5, Y(lo)-Y(hi)):.1f}" fill="{col}"/>')
        sign = '+' if (kind != 'total' and val > 0) else ''
        b += [t(x + w / 2, Y(hi) - 8, f'{sign}{val:,.1f}', TX, 'middle', 13), t(x + w / 2, H - mb + 22, lab, MU, 'middle')]
        prev = x + w
    svg('ramjet-thrust.svg', W, H, b, 'Where the thrust comes from at φ = 0.365 (P14)',
        'Momentum balance at the nozzle exit (report Table 4), then the external drag from the Fluent drag report.')

# ---------------------------------------------------------------- NACA airfoils (exact 4-digit equations)
def naca(m, p, tt, n=160):
    up, lo, cam = [], [], []
    for i in range(n + 1):
        x = (1 - math.cos(math.pi * i / n)) / 2
        yt = 5 * tt * (0.2969 * math.sqrt(x) - 0.1260 * x - 0.3516 * x**2 + 0.2843 * x**3 - 0.1036 * x**4)
        if m and x < p: yc, dy = m / p**2 * (2 * p * x - x * x), 2 * m / p**2 * (p - x)
        elif m: yc, dy = m / (1 - p)**2 * ((1 - 2 * p) + 2 * p * x - x * x), 2 * m / (1 - p)**2 * (p - x)
        else: yc, dy = 0, 0
        th = math.atan(dy)
        up.append((x - yt * math.sin(th), yc + yt * math.cos(th))); lo.append((x + yt * math.sin(th), yc - yt * math.cos(th))); cam.append((x, yc))
    return up, lo, cam

def airfoils():
    W, H = 900, 380; x0, sc = 70, 760
    def path(pts, oy): return ' '.join(('M' if i == 0 else 'L') + f' {x0 + x*sc:.1f} {oy - y*sc:.1f}' for i, (x, y) in enumerate(pts))
    b = []
    for (m, p, th, label, a0, oy, col) in [(0.01, 0.4, 0.08, 'NACA 1408', 'α₀ = −1.10° (mfoil) · −1.04° (thin airfoil theory)', 160, CY), (0, 0, 0.08, 'NACA 0008', 'α₀ = 0° (symmetric)', 300, BL)]:
        up, lo, cam = naca(m, p, th)
        b += [f'<path d="{path(up + lo[::-1], oy)} Z" fill="{col}" fill-opacity=".12" stroke="{col}" stroke-width="1.6"/>',
              f'<line x1="{x0}" y1="{oy}" x2="{x0+sc}" y2="{oy}" stroke="{MU}" stroke-dasharray="3 5" stroke-opacity=".6"/>',
              t(x0, oy - 46, label, TX, 'start', 14, SANS, 600), t(x0 + 130, oy - 46, a0, MU, 'start', 12)]
        if m:
            b.append(f'<path d="{path(cam, oy)}" fill="none" stroke="{WA}" stroke-width="1.4" stroke-dasharray="6 4"/>')
            b += [t(x0 + 0.4 * sc, oy + 34, 'max camber 1 % at 40 % chord (camber line dashed)', WA, 'middle', 11)]
    svg('ae307-airfoils.svg', W, H, b, 'The two airfoils compared (true shape, 8 % thick)',
        'Drawn from the NACA 4-digit equations. One percent of camber is enough to move the zero-lift angle by about a degree.')

# ---------------------------------------------------------------- boundary-layer growth vs Blasius scaling
def bl_growth():
    W, H = 860, 440; ml, mr, mt, mb = 80, 130, 100, 60; pw, ph = W - ml - mr, H - mt - mb
    xmax, dmax = 24, 9
    X = lambda x: ml + x / xmax * pw; Y = lambda d: mt + (1 - d / dmax) * ph
    b = []
    for d in range(0, 10, 2): b += [f'<line x1="{ml}" y1="{Y(d):.1f}" x2="{W-mr}" y2="{Y(d):.1f}" stroke="{LN}"/>', t(ml - 10, Y(d) + 4, d, MU, 'end')]
    for x in range(0, 25, 4): b += [t(X(x), H - mb + 20, x, MU, 'middle')]
    b += [t(ml + pw / 2, H - 16, 'Distance from the leading edge [in]', MU, 'middle'), t(ml - 10, mt - 16, 'δ [mm]', MU, 'end')]
    pts = ' '.join(f'{X(x):.1f},{Y(3.06 * math.sqrt(x / 3.0)):.1f}' for x in [i * 0.25 for i in range(1, 97)])
    b += [f'<polyline points="{pts}" fill="none" stroke="{WA}" stroke-width="2" stroke-dasharray="7 5"/>',
          t(X(21.5) - 8, Y(3.06 * math.sqrt(21.5 / 3)) - 12, 'Blasius δ ∝ √x from station 1: 8.19 mm', WA, 'end')]
    for (x, d) in [(3.0, 3.06), (21.5, 6.03)]:
        b += [f'<circle cx="{X(x):.1f}" cy="{Y(d):.1f}" r="7" fill="{CY}"/>', t(X(x) + 12, Y(d) + 18, f'{d} mm measured', CY)]
    b.append(f'<line x1="{X(3):.1f}" y1="{Y(3.06):.1f}" x2="{X(21.5):.1f}" y2="{Y(6.03):.1f}" stroke="{CY}" stroke-opacity=".5"/>')
    svg('bl-growth.svg', W, H, b, 'Boundary-layer growth: measured vs. Blasius scaling',
        'Measured growth 1.97× between stations; Blasius predicts √(21.5/3.0) = 2.68×. Curve worked out from station 1.')

# ---------------------------------------------------------------- U-tube manometer reading
def utube():
    W, H = 800, 450
    b = []
    cx = 230; top, bot = 130, 370
    for xo in (cx - 40, cx + 40):
        b += [f'<rect x="{xo-9}" y="{top}" width="18" height="{bot-top}" fill="none" stroke="{TX}" stroke-opacity=".6"/>']
    b += [f'<path d="M {cx-49} {bot} A 49 49 0 0 0 {cx+49} {bot} M {cx-31} {bot} A 31 31 0 0 0 {cx+31} {bot}" fill="none" stroke="{TX}" stroke-opacity=".6"/>']
    hl, hr = 290, 210
    b += [f'<rect x="{cx-48}" y="{hl}" width="16" height="{bot-hl}" fill="{BL}" fill-opacity=".8"/>',
          f'<rect x="{cx+32}" y="{hr}" width="16" height="{bot-hr}" fill="{BL}" fill-opacity=".8"/>',
          f'<path d="M {cx-48} {bot} A 48 48 0 0 0 {cx+48} {bot} L {cx+32} {bot} A 32 32 0 0 1 {cx-32} {bot} Z" fill="{BL}" fill-opacity=".8"/>']
    for k in range(0, 13):
        y = 370 - k * 20
        b.append(f'<line x1="{cx-6}" y1="{y}" x2="{cx+6 if k % 5 == 0 else cx+2}" y2="{y}" stroke="{MU}"/>')
    b += [f'<line x1="{cx+70}" y1="{hr}" x2="{cx+70}" y2="{hl}" stroke="{CY}" stroke-width="2"/>',
          f'<line x1="{cx+60}" y1="{hr}" x2="{cx+80}" y2="{hr}" stroke="{CY}"/><line x1="{cx+60}" y1="{hl}" x2="{cx+80}" y2="{hl}" stroke="{CY}"/>',
          t(cx + 90, (hr + hl) / 2 + 4, 'Δh', CY, 'start', 14, w=500),
          t(cx - 40, top - 16, 'tap A', MU, 'middle'), t(cx + 40, top - 16, 'tap B', MU, 'middle'),
          t(cx - 40, top - 32, 'higher p', TX, 'middle', 11), t(cx + 40, top - 32, 'lower p', TX, 'middle', 11)]
    x = 420
    b += [t(x, 130, 'Δp = ρ_water · g · Δh', TX, 'start', 18, SANS, 600),
          t(x, 170, '1 division = 0.1 in H₂O = 24.9 Pa', CY, 'start', 13),
          t(x, 196, '10 divisions = 1 in H₂O = 249 Pa', MU, 'start', 12),
          t(x, 222, '1 division ≈ dynamic pressure of air at 6.4 m/s', MU, 'start', 12),
          t(x, 270, 'Higher pressure pushes its column down;', TX, 'start', 12),
          t(x, 290, 'the difference in height is the pressure', TX, 'start', 12),
          t(x, 310, 'difference between the two taps.', TX, 'start', 12)]
    svg('cascade-utube.svg', W, H, b, 'Reading the manometer board', 'Unit conversion from the 0.1 in H₂O per division scale on each tube.')

# ---------------------------------------------------------------- NACA 4412 lift slope comparison
def naca4412_slope():
    W, H = 760, 360; ml, mt, mb = 80, 80, 60; ph = H - mt - mb
    items = [('Wind tunnel', 0.095, CY), ('Thin airfoil theory (2π)', 0.1097, '#5B6472'), ('Panel code, 201 panels', 0.116, BL)]
    vmax = 0.13; Y = lambda v: mt + (1 - v / vmax) * ph
    b = [f'<line x1="{ml}" y1="{Y(0):.1f}" x2="{W-30}" y2="{Y(0):.1f}" stroke="#fff" stroke-opacity=".35"/>']
    slot = (W - ml - 30) / 3
    for i, (lab, v, c) in enumerate(items):
        x = ml + slot * i + slot * .25; w = slot * .5
        b += [f'<rect x="{x:.1f}" y="{Y(v):.1f}" width="{w:.1f}" height="{Y(0)-Y(v):.1f}" fill="{c}"/>',
              t(x + w / 2, Y(v) - 8, f'{v:.3f} /deg', TX, 'middle', 13), t(x + w / 2, H - 30, lab, MU, 'middle')]
    svg('naca4412-slope.svg', W, H, b, 'Lift-curve slope in the linear range',
        'Measured 18 % below the panel code: the boundary layer reduces the effective camber.')

# ---------------------------------------------------------------- SWT choked-throat check
def swt_choked():
    W, H = 760, 340; ml, mt, mb = 80, 80, 60; ph = H - mt - mb
    items = [('NPR 2.58 / 1.84', 2.58 / 1.84, CY), ('ṁ 0.296 / 0.211', 0.296 / 0.211, BL)]
    vmax = 1.6; Y = lambda v: mt + (1 - v / vmax) * ph
    b = [f'<line x1="{ml}" y1="{Y(1):.1f}" x2="{W-30}" y2="{Y(1):.1f}" stroke="{MU}" stroke-dasharray="4 4"/>', t(W - 34, Y(1) - 6, 'ratio = 1', MU, 'end', 11),
         f'<line x1="{ml}" y1="{Y(0):.1f}" x2="{W-30}" y2="{Y(0):.1f}" stroke="#fff" stroke-opacity=".35"/>']
    slot = (W - ml - 30) / 2
    for i, (lab, v, c) in enumerate(items):
        x = ml + slot * i + slot * .3; w = slot * .4
        b += [f'<rect x="{x:.1f}" y="{Y(v):.1f}" width="{w:.1f}" height="{Y(0)-Y(v):.1f}" fill="{c}"/>',
              t(x + w / 2, Y(v) - 8, f'{v:.3f}', TX, 'middle', 14), t(x + w / 2, H - 30, lab, MU, 'middle')]
    svg('swt-choked.svg', W, H, b, 'Choked-throat check: mass flow follows stagnation pressure',
        'Ratios between the highest and lowest run, from the measured values.')

for f in (ramjet_waterfall, airfoils, bl_growth, utube, naca4412_slope, swt_choked): f()
print('ok')

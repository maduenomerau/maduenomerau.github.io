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

# ---------------------------------------------------------------- ramjet operating map
def ramjet_map():
    W, H = 860, 330; x0, x1 = 70, 820; lo, hi = 6, 22
    X = lambda p: x0 + (p - lo) / (hi - lo) * (x1 - x0); y = 190
    b = [f'<rect x="{X(8):.1f}" y="{y-38}" width="{X(14)-X(8):.1f}" height="76" fill="{GR}" fill-opacity=".10" stroke="{GR}" stroke-opacity=".5"/>',
         f'<rect x="{X(14):.1f}" y="{y-38}" width="{X(17)-X(14):.1f}" height="76" fill="url(#hatch)" stroke="{MU}" stroke-opacity=".4" stroke-dasharray="4 4"/>',
         f'<rect x="{X(17):.1f}" y="{y-38}" width="{X(21)-X(17):.1f}" height="76" fill="{WA}" fill-opacity=".09" stroke="{WA}" stroke-opacity=".5"/>',
         f'<defs><pattern id="hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="{MU}" stroke-opacity=".35"/></pattern></defs>',
         f'<line x1="{x0}" y1="{y+60}" x2="{x1}" y2="{y+60}" stroke="{LN}"/>']
    for p in range(6, 23, 2):
        b += [f'<line x1="{X(p):.1f}" y1="{y+60}" x2="{X(p):.1f}" y2="{y+66}" stroke="{MU}"/>', t(X(p), y + 82, p, MU, 'middle')]
    b.append(t((x0 + x1) / 2, y + 108, 'Hydrogen supply pressure [MPa]', MU, 'middle'))
    for p in (8, 14):
        b += [f'<circle cx="{X(p):.1f}" cy="{y}" r="8" fill="{GR}"/>', t(X(p), y - 50, f'{p} MPa', TX, 'middle')]
    for p in (17, 20):
        b += [f'<g stroke="{WA}" stroke-width="3"><line x1="{X(p)-7:.1f}" y1="{y-7}" x2="{X(p)+7:.1f}" y2="{y+7}"/><line x1="{X(p)-7:.1f}" y1="{y+7}" x2="{X(p)+7:.1f}" y2="{y-7}"/></g>', t(X(p), y - 50, f'{p} MPa', TX, 'middle')]
    b += [t(X(11), y + 4, '+1 case between', GR, 'middle', 11),
          t(X(11), y - 78, 'STARTED · 3 cases', GR, 'middle', 11, w=500),
          t(X(15.5), y - 78, 'LIMIT', MU, 'middle', 11, w=500),
          t(X(19), y - 78, 'UNSTARTED · 2 cases', WA, 'middle', 11, w=500),
          t(X(14), y + 34, 'φ = 0.365', CY, 'middle', 12)]
    svg('ramjet-operating-map.svg', W, H, b, 'Inlet state across the fuel sweep (five Fluent cases)',
        'Started up to 14 MPa; terminal shock expelled at 17 and 20 MPa. The unstart limit lies in between.')

# ---------------------------------------------------------------- ramjet stations (schematic)
def ramjet_stations():
    W, H = 980, 520; cy = 270
    b = [f'<line x1="40" y1="{cy}" x2="940" y2="{cy}" stroke="{MU}" stroke-dasharray="6 6" stroke-opacity=".5"/>']
    # spike + centerbody (upper half drawn as axisymmetric section)
    spike = f'M 150 {cy} L 300 {cy-46} L 480 {cy-58} L 560 {cy-58} L 560 {cy} Z'
    cowl = f'M 330 {cy-118} L 620 {cy-118} L 700 {cy-104} L 780 {cy-74} L 900 {cy-112} L 900 {cy-124} L 780 {cy-88} L 700 {cy-118} L 620 {cy-132} L 330 {cy-122} Z'
    b += [f'<path d="{spike}" fill="#5B6472" stroke="{TX}" stroke-opacity=".6"/>',
          f'<g transform="translate(0 {2*cy}) scale(1 -1)"><path d="{spike}" fill="#5B6472" fill-opacity=".45" stroke="{TX}" stroke-opacity=".3"/><path d="{cowl}" fill="#5B6472" fill-opacity=".45" stroke="{TX}" stroke-opacity=".3"/></g>',
          f'<path d="{cowl}" fill="#5B6472" stroke="{TX}" stroke-opacity=".6"/>',
          ]
    # shocks
    b += [f'<line x1="150" y1="{cy}" x2="335" y2="{cy-120}" stroke="{CY}" stroke-width="2"/>',
          f'<line x1="470" y1="{cy-58}" x2="470" y2="{cy-121}" stroke="{WA}" stroke-width="3"/>']
    # fuel injection + combustion zone
    b += [f'<rect x="560" y="{cy-104}" width="150" height="104" fill="{WA}" fill-opacity=".10"/>']
    for k in range(4):
        b.append(f'<circle cx="{575 + k*12}" cy="{cy-60 + (k%2)*14}" r="3" fill="{GR}"/>')
    # station markers
    st = [(90, '0', 'Freestream', 'M 3.5, sea level'), (250, '1', 'Conical shock', 'off the spike'), (470, '2', 'Terminal shock', 'flow goes subsonic'),
          (520, '3', 'Diffuser', 'isentropic'), (635, '4', 'Combustor', 'H₂ injected and burned'), (860, '9', 'Nozzle exit', 'thrust')]
    for i, (x, n, a, d) in enumerate(st):
        yy = 100 if i % 2 == 0 else 470
        y2 = cy - 134 if i % 2 == 0 else cy + 134
        b += [f'<line x1="{x}" y1="{yy + (8 if i % 2 == 0 else -22)}" x2="{x}" y2="{y2}" stroke="{MU}" stroke-opacity=".45"/>',
              f'<rect x="{x-11}" y="{yy-14 if i % 2 == 0 else yy-14}" width="22" height="20" fill="{BG}" stroke="{CY}"/>',
              t(x, yy + 1, n, CY, 'middle', 12, w=500), t(x + 18, yy + 1, a, TX, 'start', 12), t(x + 18, yy + 17, d, MU, 'start', 11)]
    b += [f'<path d="M 40 {cy-30} l 60 0 m -8 -5 l 8 5 l -8 5" stroke="{TX}" fill="none"/>']
    svg('ramjet-stations.svg', W, H, b, 'How the engine works, and what my 1-D inlet model checks',
        'Schematic, not to scale. The 1-D model chains stations 0 → 1 → 2 → 3 and is compared with the CFD at the combustor entrance.')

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

for f in (ramjet_map, ramjet_stations, airfoils, bl_growth, utube, naca4412_slope, swt_choked): f()
print('ok')

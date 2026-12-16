"""T-34C figures for projects/t34c.html, read straight from the team's USAF Digital DATCOM output.
Run: python3 tools/t34c_charts.py path/to/T34C_Output_Data.out
(The output file itself is coursework and is not stored in this repository.)"""
import math, os, re, sys
OUT = os.path.join(os.path.dirname(__file__), '..', 'images', 'charts')
BG, TX, MU, LN = '#0B0D12', '#F4F6F8', '#8A94A3', 'rgba(255,255,255,.08)'
COL = ['#7FE3FF', '#3FA9F5', '#FF8A4C', '#7FE3A8', '#C9A7FF']
MONO = 'JetBrains Mono, ui-monospace, monospace'; SANS = 'Space Grotesk, system-ui, sans-serif'

# ---------------------------------------------------------------- DATCOM parsing
def pages(path):
    out, cur = [], []
    for l in open(path).read().replace('\r', '').split('\n'):
        if l.startswith('1') and 'AUTOMATED STABILITY' in l:
            if cur: out.append(cur)
            cur = [l]
        else: cur.append(l)
    out.append(cur); return out
def num(x):
    try: return float(x)
    except ValueError: return None
def cond(p):
    for l in p:
        m = re.match(r'^0\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)', l)
        if m: return float(m.group(1)), float(m.group(2)), float(m.group(3))
def find(P, kind, cfg, case):
    return {cond(p)[:2]: p for p in P if len(p) > 3 and kind in p[1] and p[2].strip() == cfg and p[3].strip().startswith(case + ':')}
def static(p):
    rows, on = [], False
    for l in p:
        if l.startswith('0 ALPHA'): on = True; continue
        if on:
            t = l.split()
            if l.startswith('0') and len(t) > 1: break
            if len(t) >= 7 and num(t[0]) is not None:
                rows.append(dict(a=num(t[0]), CD=num(t[1]), CL=num(t[2]), CM=num(t[3]), extra=t[7:]))
    return rows
def dynamic(p):
    rows, on = [], False
    for l in p:
        if l.strip().startswith('0   ALPHA'): on = True; continue
        if on:
            t = l.split()
            if l.startswith('0') and len(t) > 1: break
            if len(t) >= 2 and num(t[0]) is not None: rows.append(t)
    return rows
def device(p):
    i = next(j for j, l in enumerate(p) if 'DELTA' in l and 'D(CL)' in l)
    rows = []
    for l in p[i + 1:]:
        t = l.split()
        if l.startswith('0') and len(t) > 1: break
        if len(t) >= 5 and num(t[0]) is not None: rows.append(dict(d=num(t[0]), dCL=num(t[1]), dCM=num(t[2]), dCLmax=num(t[3])))
    return rows
def roll_table(p):
    i = next(j for j, l in enumerate(p) if '(CL)ROLL' in l)
    return [(num(t[0]), num(t[2])) for t in (l.split() for l in p[i + 1:i + 14]) if len(t) == 3 and num(t[0]) is not None]

# ---------------------------------------------------------------- chart
def t(x, y, s, c=TX, a='start', sz=12, fam=MONO, w=400, extra=''):
    return f'<text x="{x:.1f}" y="{y:.1f}" fill="{c}" text-anchor="{a}" font-size="{sz}" font-family="{fam}" font-weight="{w}" {extra}>{s}</text>'
def chart(name, title, note, xlab, ylab, series, xr, yr, xstep, ystep, xf='{:g}', yf='{:g}', marks=(), W=760, H=440, legend='tr'):
    ml, mr, mt, mb = 76, 26, 78, 58; pw, ph = W - ml - mr, H - mt - mb
    X = lambda v: ml + (v - xr[0]) / (xr[1] - xr[0]) * pw; Y = lambda v: mt + (1 - (v - yr[0]) / (yr[1] - yr[0])) * ph
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="{MONO}" font-size="12">', f'<rect width="{W}" height="{H}" fill="{BG}"/>',
         t(28, 32, title, TX, 'start', 16, SANS, 600), t(28, 52, note, MU)]
    v = yr[0]
    while v <= yr[1] + 1e-9:
        o += [f'<line x1="{ml}" y1="{Y(v):.1f}" x2="{W-mr}" y2="{Y(v):.1f}" stroke="#fff" stroke-opacity="{.25 if abs(v) < 1e-9 else .07}"/>', t(ml - 10, Y(v) + 4, yf.format(v), MU, 'end')]
        v += ystep
    v = xr[0]
    while v <= xr[1] + 1e-9:
        o += [f'<line x1="{X(v):.1f}" y1="{mt}" x2="{X(v):.1f}" y2="{mt+ph}" stroke="#fff" stroke-opacity="{.25 if abs(v) < 1e-9 else .07}"/>', t(X(v), mt + ph + 20, xf.format(v), MU, 'middle')]
        v += xstep
    o += [t(ml + pw / 2, H - 12, xlab, MU, 'middle'), t(18, mt + ph / 2, ylab, MU, 'middle', extra=f'transform="rotate(-90 18 {mt+ph/2})"')]
    for s in series:
        d = ' '.join(f'{"M" if k == 0 else "L"}{X(a):.1f},{Y(b):.1f}' for k, (a, b) in enumerate(s['pts']))
        o.append(f'<path d="{d}" fill="none" stroke="{s["c"]}" stroke-width="2"{" stroke-dasharray=\"6 4\"" if s.get("dash") else ""}/>')
        if not s.get('nodots'): o += [f'<circle cx="{X(a):.1f}" cy="{Y(b):.1f}" r="2.6" fill="{s["c"]}"/>' for a, b in s['pts']]
    for (a, b, label) in marks:
        o += [f'<circle cx="{X(a):.1f}" cy="{Y(b):.1f}" r="6" fill="none" stroke="{TX}" stroke-width="1.5"/>', t(X(a) + 10, Y(b) - 10, label, TX)]
    lx = W - mr - 230 if legend in ('tr', 'br') else ml + 16; ly = mt + 10 if legend in ('tr', 'tl') else mt + ph - 18 * len(series) - 4
    for k, s in enumerate(series):
        o += [f'<line x1="{lx}" y1="{ly+k*18}" x2="{lx+22}" y2="{ly+k*18}" stroke="{s["c"]}" stroke-width="2"{" stroke-dasharray=\"6 4\"" if s.get("dash") else ""}/>', t(lx + 30, ly + 4 + k * 18, s['name'], '#C9D1DA')]
    o.append('</svg>'); open(os.path.join(OUT, name), 'w').write('\n'.join(o))

# ---------------------------------------------------------------- figures
def main(path):
    P = pages(path); ALT = 2000.0; MACHS = (0.15, 0.227, 0.3)
    TOT = 'WING-BODY-VERTICAL TAIL-HORIZONTAL TAIL CONFIGURATION'
    tot = find(P, 'CHARACTERISTICS AT ANGLE', TOT, 'TOTAL')
    V = {m: cond(tot[(m, ALT)])[2] for m in MACHS}

    # drag polar and L/D
    pol, ld, best = [], [], {}
    for k, m in enumerate(MACHS):
        r = [x for x in static(tot[(m, ALT)]) if x['a'] <= 16]
        pol.append(dict(name=f'M = {m}', c=COL[k], pts=[(x['CD'], x['CL']) for x in r]))
        ld.append(dict(name=f'M = {m}', c=COL[k], pts=[(x['a'], x['CL'] / x['CD']) for x in r]))
        best[m] = max(r, key=lambda x: x['CL'] / x['CD'])
    b = best[0.15]
    chart('t34c-polar.svg', 'Drag polar, full aircraft (DATCOM)', 'Wing + body + both tails · 2,000 ft · α from −8° to 16°',
          'Drag coefficient CD', 'CL', pol, (0, 0.22), (-0.6, 1.8), 0.04, 0.3, '{:.2f}', '{:.1f}', legend='br')
    chart('t34c-ld.svg', 'Lift-to-drag ratio vs. α (DATCOM)', f'Maximum L/D ≈ {b["CL"]/b["CD"]:.1f} at α = {b["a"]:g}° (M = 0.15, 2,000 ft)',
          'Angle of attack α (deg)', 'L/D', ld, (-8, 16), (-16, 14), 4, 4, marks=[(b['a'], b['CL'] / b['CD'], f'{b["CL"]/b["CD"]:.1f}')], legend='br')

    # lift build-up by component
    cfgs = [('WING ALONE CONFIGURATION', 'Wing alone'), ('WING-BODY CONFIGURATION', 'Wing + body'),
            ('WING-BODY-HORIZONTAL TAIL CONFIGURATION', 'Wing + body + horizontal tail'), (TOT, 'Full aircraft')]
    ser = []
    for k, (cfg, lab) in enumerate(cfgs):
        r = static(find(P, 'CHARACTERISTICS AT ANGLE', cfg, 'TOTAL')[(0.15, ALT)])
        ser.append(dict(name=lab, c=COL[k], pts=[(x['a'], x['CL']) for x in r]))
    chart('t34c-buildup.svg', 'How each component adds lift (DATCOM)', 'M = 0.15 · 2,000 ft · same reference area for every configuration',
          'Angle of attack α (deg)', 'CL', ser, (-8, 24), (-0.6, 2.1), 4, 0.3, yf='{:.1f}', legend='tl')

    # ailerons: rolling moment and steady roll rate (single-degree-of-freedom roll, worked out here)
    ail = find(P, 'HIGH LIFT', 'WING PLAIN TRAILING-EDGE FLAP CONFIGURATION', 'AILERONS')
    dyn = find(P, 'DYNAMIC', TOT, 'TOTAL')
    roll, rate = [], []
    for k, m in enumerate(MACHS):
        tab = sorted(roll_table(ail[(m, ALT)]))
        roll.append(dict(name=f'M = {m}', c=COL[k], pts=tab))
        clp = next(num(r[-5]) for r in dynamic(dyn[(m, ALT)]) if num(r[0]) == 2.0)
        b_ = 27.0
        rate.append(dict(name=f'M = {m} ({V[m]:.0f} ft/s)', c=COL[k], pts=[(d, math.degrees(-c / clp * 2 * V[m] / b_)) for d, c in tab if d >= 0]))
    chart('t34c-aileron.svg', 'Aileron roll control (DATCOM)', 'Rolling moment for equal and opposite aileron deflection, 2,000 ft',
          'Left aileron δL (deg, trailing edge down +; right aileron = −δL)', 'Rolling moment coefficient', roll, (-28, 28), (-0.05, 0.05), 7, 0.01, yf='{:.2f}', legend='tl')
    chart('t34c-rollrate.svg', 'Steady roll rate from the DATCOM derivatives', 'p = −(Cl,δa · δa / Clp) · 2V / b · Clp at α = 2° · single-axis roll, worked out here',
          'Aileron deflection δa (deg)', 'Roll rate p (deg/s)', rate, (0, 28), (0, 140), 4, 20, legend='tl')

    # flaps and elevator
    fl = device(find(P, 'HIGH LIFT', 'WING SINGLE-SLOTTED FLAP CONFIGURATION', 'FLAPS')[(0.15, ALT)])
    chart('t34c-flaps.svg', 'Single-slotted flaps (DATCOM)', 'Lift increments against flap deflection · M = 0.15, 2,000 ft',
          'Flap deflection δf (deg)', 'Increment', [dict(name='ΔCL', c=COL[0], pts=[(x['d'], x['dCL']) for x in fl]),
                                                    dict(name='ΔCL,max', c=COL[2], pts=[(x['d'], x['dCLmax']) for x in fl]),
                                                    dict(name='ΔCm', c=COL[1], pts=[(x['d'], x['dCM']) for x in fl], dash=True)],
          (0, 30), (-0.3, 0.45), 5, 0.15, yf='{:.2f}', legend='tl')
    el = device(find(P, 'HIGH LIFT', 'TAIL PLAIN TRAILING-EDGE FLAP CONFIGURATION', 'TOTAL')[(0.15, ALT)])
    slope = (el[-2]['dCM'] - el[3]['dCM']) / (el[-2]['d'] - el[3]['d'])
    chart('t34c-elevator.svg', 'Elevator pitch control (DATCOM)', f'ΔCm against elevator deflection · Cm,δe ≈ {slope:.4f} /deg in the linear range',
          'Elevator deflection δe (deg)', 'ΔCm', [dict(name='ΔCm', c=COL[1], pts=[(x['d'], x['dCM']) for x in el]),
                                                    dict(name='ΔCL', c=COL[0], pts=[(x['d'], x['dCL']) for x in el], dash=True)],
          (-25, 20), (-0.45, 0.45), 5, 0.15, yf='{:.2f}', legend='tr')

    # summary numbers for the page
    st2 = next(x for x in static(tot[(0.15, ALT)]) if x['a'] == 2.0)
    first = static(tot[(0.15, ALT)])[0]['extra']
    d2 = next(r for r in dynamic(dyn[(0.15, ALT)]) if num(r[0]) == 2.0)
    d0 = dynamic(dyn[(0.15, ALT)])[0]
    cnb = [num(static(tot[(m, a)])[0]['extra'][3]) for m in MACHS for a in (2000.0, 4500.0, 7000.0)]
    print('M0.15 2000ft a=2: CLA %.3f CMA %.3f -> static margin %.1f%% c' % (num(st2['extra'][0]), num(st2['extra'][1]), -100 * num(st2['extra'][1]) / num(st2['extra'][0])))
    print('CYB %s CNB %s CLB(-8) %s' % tuple(first[2:5]))
    print('a=2: CLAD %s CMAD %s CLP %s CYP %s CNP %s CNR %s CLR %s' % tuple(d2[1:8]))
    print('CLQ %s CMQ %s (first alpha)' % (d0[1], d0[2]))
    print('Cnb range %.4f .. %.4f' % (min(cnb), max(cnb)))
    print('best L/D', {m: (round(best[m]['CL'] / best[m]['CD'], 2), best[m]['a']) for m in MACHS})
    print('roll rate at 28 deg', {r['name']: round(r['pts'][-1][1], 1) for r in rate})
    print('Cm_de', round(slope, 4))

if __name__ == '__main__':
    main(sys.argv[1])

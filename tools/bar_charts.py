"""Small bar charts for the project pages (SVG, dark theme). Values are from the project write-ups."""
import os
OUT = os.path.join(os.path.dirname(__file__), '..', 'images', 'charts')
def bars(name, title, note, items, unit='', fmt='{:+.1f}', ymin=None, ymax=None):
    W, H = 760, 380; ml, mr, mt, mb = 70, 30, 70, 56; pw, ph = W - ml - mr, H - mt - mb
    vals = [v for _, v, _ in items]; lo = min(0, min(vals)) if ymin is None else ymin; hi = max(0, max(vals)) if ymax is None else ymax
    pad = (hi - lo) * .12; lo -= pad if lo < 0 else 0; hi += pad
    Y = lambda v: mt + (1 - (v - lo) / (hi - lo)) * ph
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" font-family="JetBrains Mono, ui-monospace, monospace" font-size="12">', f'<rect width="{W}" height="{H}" fill="#0B0D12"/>',
         f'<text x="{ml}" y="30" fill="#F4F6F8" font-family="Space Grotesk, system-ui, sans-serif" font-size="16" font-weight="600">{title}</text>', f'<text x="{ml}" y="50" fill="#8A94A3">{note}</text>',
         f'<line x1="{ml}" y1="{Y(0):.1f}" x2="{W - mr}" y2="{Y(0):.1f}" stroke="#fff" stroke-opacity=".35"/>']
    n = len(items); slot = pw / n; bw = min(110, slot * .5)
    for k, (label, v, col) in enumerate(items):
        x = ml + slot * k + (slot - bw) / 2; y0, y1 = sorted([Y(0), Y(v)])
        o.append(f'<rect x="{x:.1f}" y="{y0:.1f}" width="{bw:.1f}" height="{max(1, y1 - y0):.1f}" fill="{col}"/>')
        ty = (y0 - 8) if v >= 0 else (y1 + 18)
        o.append(f'<text x="{x + bw / 2:.1f}" y="{ty:.1f}" fill="#F4F6F8" text-anchor="middle" font-size="13">{fmt.format(v)}{unit}</text>')
        o.append(f'<text x="{x + bw / 2:.1f}" y="{H - 22}" fill="#8A94A3" text-anchor="middle">{label}</text>')
    o.append('</svg>'); open(os.path.join(OUT, name), 'w').write('\n'.join(o))
C, B, W_ = '#7FE3FF', '#3FA9F5', '#FF8A4C'
bars('ramjet-forces.svg', 'Force balance at φ = 0.365', 'Thrust and net force from the CFD; external drag is their difference', [('Thrust', 308, C), ('External drag', -79.5, W_), ('Net force', 228.5, B)], ' N')
bars('mtu-mass-stiffness.svg', 'Topology-optimized part vs. the original', 'Original = 100', [('Mass, original', 100, '#5B6472'), ('Mass, optimized', 80, C), ('Stiffness, original', 100, '#5B6472'), ('Stiffness, optimized', 105, B)], '', '{:.0f}', ymin=0)
bars('t34c-clb-compare.svg', 'Clβ: hand calculation vs. DATCOM (α = 2°)', 'Negative = stable in roll', [('Hand, first pass', -0.111, '#5B6472'), ('Hand, with wing-body term', -0.226, C), ('DATCOM', -0.201, W_)], ' /rad', '{:.3f}')
bars('fsae-drag.svg', 'Drag with the floor changes', 'Before = 100', [('Before', 100, '#5B6472'), ('After floor changes', 90, C)], '', '{:.0f}', ymin=0)
print('ok')

/* Long-form content for the project pages (projects/<id>.html).
   Projects not listed here get a page built from their PORTFOLIO_DATA entry
   (summary, numbers, problem / approach / results and their figures).
   Every number below comes from Manuel's own material: the turbine poster,
   the AE 413 DATCOM input and output, and the project write-ups on the site. */
module.exports = {
  turbine: {
    role: 'Undergraduate researcher (SURF)', team: 'Mentor: Dr. Luis Ferrer-Vidal Espana-Heredia',
    sections: [
      { h: 'Why this project', p: [
        'High-pressure turbine stages run in the hottest gas in the engine, so their blade rows are cooled with air bled from the compressor. Those cooling jets interact strongly with the main gas path, and that interaction can only be modeled meaningfully once the stage aerodynamics underneath are clean.',
        'So I redesigned the second stage of a two-stage axial turbine without cooling, to build a reliable aerodynamic baseline for a later cooling-flow study. Working the base flow first isolates the true aerodynamic losses from cooling effects and gives a controlled starting point for the next phase.'] },
      { h: 'Design point', table: { head: ['Quantity', 'Value'], rows: [['Inlet total pressure', '1,480 kPa'], ['Inlet total temperature', '1,343 K'], ['Mass flow', '170 kg/s'], ['Shaft speed', '12,000 rpm'], ['Efficiency target', 'ηtt ≥ 0.87'], ['Stator exit Mach', 'M₂ = 0.95']] } },
      { h: 'Mean-line design', p: [
        'I sized the velocity triangles in an Excel mean-line model and compared swirl distributions (free vortex, controlled vortex, counter-swirl) at every station. Stage 1 reached a load factor of 1.9 and about 70 MW, but stage 2 only reached 1.03 against a 1.5 target.',
        'I tried two fixes on the mean line: a smaller mean radius (which gives negative reaction at the hub) and −220 m/s of exit counter-swirl. The second passed every check but pushed the rotor exit transonic, at a relative Mach number of 1.32.'] },
      { h: 'CFD model', figs: [{ src: 'poster/workflow-model.jpg', caption: 'Workflow and computational model: four coupled blade rows (N1-R1-N2-R2); the second-stage domains are meshed per passage with mixing-plane interfaces.' }, { src: 'turbine-workstation-cfx.jpg', photo: true, caption: 'Working setup: the Excel mean-line model, a CFX blade-to-blade velocity field and the results tables.' }],
        p: ['Geometry was built and modified in BladeGen and the passages meshed in TurboGrid. I solved the stage in ANSYS CFX as a steady, single-passage model with all four rows coupled through mixing planes (SST turbulence), then examined it in CFD-Post at hub, mid-span and tip to separate span behavior from the stage average.'] },
      { h: 'Finding the real cause', figs: [{ src: 'poster/loading-before-after.jpg', caption: 'Stator blade loading at the hub, before (original) and after (corrected). The leading-edge spike that marked positive incidence (circled) is gone; the trailing-edge angle is held fixed.' }],
        p: ['At first the second-stage rotor looked like the source of the losses: its blade loading showed a leading-edge spike. Looking at the loading across the span traced the real cause upstream. The stator was inherited and had never been realigned to the redesigned rotor, so it fed the flow at the wrong angle: a leading-edge incidence problem, strongest at the hub.',
          'The fix was a localized, span-variable correction of the stator leading-edge angle in BladeGen, largest at the hub (−24° → −35°) and zero at the tip, with the trailing-edge angle held fixed. Then I remeshed in TurboGrid and reran the stage.'] },
      { h: 'Results', figs: [{ src: 'poster/mach-field.jpg', caption: 'Blade-to-blade Mach field at the leading edge: the local acceleration stays bounded and attached after the correction.' }, { src: 'poster/velocity-vectors.jpg', caption: 'Leading-edge velocity vectors: the flow follows the surface with no reversal, so there is no separation bubble.' }],
        p: ['The leading-edge correction removed the incidence spike and cleaned up the mid-chord loading; nothing separates at any span. Stage 2 now gives a pressure ratio of 1.69 at ηtt = 0.750.',
          'The flow stays subsonic at the hub, with transonic conditions only toward mid-span and tip, as the mean line predicted. Stage work coefficient and efficiency are still below target, which points to blade turning and throat area as the remaining limits, not incidence.'],
        table: { caption: 'Stage 2 — design target vs. CFD status (preliminary)', head: ['Quantity', 'Mean line', 'CFD'], rows: [['ψ (loading)', '1.03', 'Below target, improving'], ['ηtt', '0.89', 'Below target, improving'], ['ERtt', '2.01', 'Below target'], ['Incidence', 'Aligned', 'Resolved']] } },
      { h: 'Conclusion and next steps', p: ['The inherited upstream stator, not the rotor, drove the off-design behavior; correcting it produced a clean baseline for the cooling-flow study.'], list: ['Recover the stage loading through blade turning and throat sizing.', 'Reintroduce the cooling flows and study how they interact with the main flow.'] },
      { h: 'Presented', figs: [{ src: 'turbine-poster-symposium.jpg', photo: true, tall: true, caption: 'Presenting the poster at Embry-Riddle\'s research symposium.' }, { src: 'turbine-poster.jpg', photo: true, caption: 'The poster: "Aerodynamic Redesign of the Second Stage of a Two-Stage Axial Turbine".' }],
        p: ['The work became a poster for Embry-Riddle\'s research symposium. Mentored by Dr. Luis Ferrer-Vidal Espana-Heredia and supported by ERAU\'s Office of Undergraduate Research (SURF).'] }
    ]
  },
  t34c: {
    role: 'Roll stability (lateral-directional) analysis', team: 'Team of four',
    sections: [
      { h: 'The project', figs: [{ src: 'ae413-t34c-datcom-3d.jpg', caption: 'The modified T-34C as our DATCOM input defines it: body of revolution, NACA 23016 wing with flaps and ailerons, NACA 0009 tails. Rendered from the input file.' }],
        p: ['In a team of four we analyzed the stability and control of a modified Beechcraft T-34C trainer for AE 413. My part was roll stability: if a gust or a sideslip rolls the airplane, does it roll back toward wings-level, and do our MATLAB hand calculations agree with USAF Digital DATCOM?'] },
      { h: 'The aircraft we modeled', table: { caption: 'Geometry from our DATCOM input (feet)', head: ['Component', 'Definition'], rows: [
        ['Wing', 'NACA 23016 · root chord 6.0 · tip chord 4.0 · semi-span 13.5 (span 27) · 8° leading-edge sweep · 3° dihedral · 4° incidence'],
        ['Flaps / ailerons', 'Flaps 3.2 → 9.0 ft span, chord 1.2 → 0.9 ft · ailerons 9.0 → 12.5 ft, chord 1.0 ft, ±28°'],
        ['Horizontal tail', 'NACA 0009 · chords 4.2 / 3.2 · semi-span 7.0 · 5.7° sweep · elevator 0.6 → 6.0 ft'],
        ['Vertical tail', 'NACA 0009 · chords 5.0 / 2.0 · height 6.0 · 25° sweep'],
        ['Body', 'Body of revolution, 28.72 ft long, 10 stations, maximum radius 3.0 ft'],
        ['Reference', 'S = 135 ft² · c̄ = 5.067 ft · b = 27 ft · CG at x = 9.75 ft, z = 3.7 ft · W = 4,000 lb']] } },
      { h: 'Hand calculation', p: ['I built the dihedral effect Clβ from the wing dihedral, the wing sweep and the vertical fin, using strip theory with DATCOM correction factors, in MATLAB. My estimate was −0.111 /rad, with dihedral doing about 69 % of the work.'] },
      { h: 'DATCOM', figs: [{ src: 'charts/t34c-cl-alpha.svg', caption: 'Full-aircraft lift curve from our DATCOM run at three Mach numbers (2,000 ft).' }, { src: 'charts/t34c-cm-alpha.svg', caption: 'Pitching moment about the CG: the negative slope means the airplane is statically stable in pitch.' }, { src: 'charts/t34c-clb-alpha.svg', caption: 'Clβ against angle of attack. At α = 2° DATCOM gives −0.201 /rad, stable in roll and getting more stable up to about 16°.' }],
        p: ['We ran the full configuration (wing, body, horizontal and vertical tail) at Mach 0.15, 0.227 and 0.30 and at 2,000, 4,500 and 7,000 ft, from −8° to 24° angle of attack. The charts are drawn straight from our DATCOM output.'] },
      { h: 'Where the two methods disagree', figs: [{ src: 'ae413-t34c-roll-stability-breakdown.png', caption: 'Each component\'s contribution to Clβ: our hand calculation against DATCOM.' }],
        p: ['I split DATCOM\'s answer into wing, body and tail pieces to see where the methods disagreed. The fuselage was the missing piece: DATCOM credits wing–body interference with −0.143 /rad, more than the whole wing, and our method had set it to zero.',
          'Adding that term and measuring the fin from the same reference brings my estimate to −0.226 /rad, within 13 % of DATCOM.'] }
    ]
  },
  ramjet: {
    role: 'CFD and analysis', team: 'AE 403 Jet Propulsion',
    sections: [
      { h: 'The question', p: ['How much hydrogen can a ramjet cruising at Mach 3.5 at sea level burn before the inlet unstarts, and does it still make net thrust once the drag of the whole vehicle counts?'] },
      { h: 'CFD setup', figs: [{ src: 'ae403-ramjet-mach-contour.png', caption: 'Mach number at 14 MPa fuel pressure: the conical shock off the spike, the low-speed combustor and the nozzle accelerating the exhaust.' }],
        p: ['I modeled the axisymmetric projectile in ANSYS Fluent and ran five cases of fuel pressure from 8 to 20 MPa, 105,000 iterations each. I pulled every number out of the case and data files with my own MATLAB scripts.'] },
      { h: 'Checking the CFD', p: ['To check the CFD at the combustor entrance I built a 1-D inlet model: conical shock off the spike, normal shock, then an isentropic diffuser. It landed within a few percent of the CFD.'] },
      { h: 'Results', p: ['Up to 14 MPa the engine stayed started; at 17 and 20 MPa the terminal shock was pushed out of the inlet. At an equivalence ratio of φ = 0.365 the engine makes 308 N of thrust at an Isp of 2,446 s and is still net-positive, +228.5 N, after the external drag.'],
        table: { head: ['Quantity', 'Value'], rows: [['Highest started fuel pressure', '14 MPa'], ['Unstart', '17 and 20 MPa'], ['Equivalence ratio', 'φ = 0.365'], ['Thrust', '308 N'], ['Specific impulse', '2,446 s'], ['Net force after external drag', '+228.5 N']] } },
      { h: 'What I would do next', p: ['Some hydrogen leaves the nozzle unburned, so a longer combustor or better injection is the obvious next step.'] }
    ]
  },
  fuelcell: {
    role: 'Structural Design & Analysis Engineering Intern', team: 'Additive manufacturing team',
    sections: [
      { h: 'The role', p: ['Six months in Munich as a structural design and analysis intern on MTU Aero Engines\' additive manufacturing team, designing and analyzing 3D-printed jet engine components, including parts for a hydrogen fuel cell system.', 'The parts were for next-generation propulsion, so they had to be light, stiff and printable, and survive thermal and mechanical loads at the same time.'] },
      { h: 'What I did', p: ['I modeled and validated the components with FEA in Altair HyperWorks and Abaqus under thermal and mechanical loads, then used topology optimization to take material out wherever it wasn\'t carrying load. The organic shapes that come out of that only make sense because they are 3D printed.'] },
      { h: 'Impact', p: ['One part came out 20 % lighter and 5 % stiffer. I documented the results and proposed design changes, tailored to additive manufacturing constraints, that made the parts easier to print and cut post-processing.'] },
      { h: 'On this site', p: ['The 3D scene shows the fuel cell system in an under-wing pod, the way MTU\'s Flying Fuel Cell concept places it, on a generic ATR 72-sized airframe, next to a casing lever modeled on my 3D-printed replica. It is an illustration, not MTU\'s design.'] }
    ]
  },
  fsae: {
    role: 'Aerodynamics engineer', team: 'Formula SAE team',
    sections: [
      { h: 'The goal', p: ['Make the car more aerodynamically efficient, and check the CFD against the real car instead of trusting it blindly.'] },
      { h: 'CFD and floor instrumentation', figs: [{ src: 'fsae-floor-pressure-lines.jpg', photo: true, tall: true, caption: 'Pressure lines routed and labeled on the car\'s carbon floor.' }, { src: 'fsae-pressure-tap-connector.jpg', photo: true, caption: 'The multi-port connector that gathers the floor lines.' }],
        p: ['I worked on the car\'s aerodynamics in ANSYS Fluent. To check the simulations, I installed pressure taps on the car floor, routed and labeled the lines to a multi-port connector, collected the readings and processed them in Python to compare with the CFD.'] },
      { h: 'Result', p: ['The floor changes cut drag by 10 %.'] }
    ]
  },
  cascade: {
    role: 'Designer and builder', team: 'Teaching demonstrator',
    sections: [
      { h: 'The idea', p: ['A pressure difference across a blade is what makes a turbine or a compressor work, but students usually only see it as a plot. I built manometers for a small wind tunnel so they can watch it happen: each water column shows the pressure at one point while the tunnel runs.'] },
      { h: 'The build', figs: [{ src: 'tunnel-manometer-dashboard.jpg', photo: true, caption: 'The acrylic test section with the blades, and the manometer board underneath.' }, { src: 'tunnel-manometers.jpg', photo: true, caption: 'Water U-tube manometers (0.1 in of water per division), one per pressure line.' }],
        p: ['The manometers are water U-tubes on a board under the acrylic test section, each connected by a line to a pressure tap, so the differences between the columns read directly as pressure differences across the blades.'] },
      { h: 'What students see', p: ['With the tunnel running, the columns settle at different heights: the pressure difference across the blades becomes something you can see and read, not just a curve on a slide.'] }
    ]
  }
};

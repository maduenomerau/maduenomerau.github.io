/* Content of the project pages (projects/<id>.html), one entry per project.

   Every page follows the same structure:
     header  role · tools · key metric
     s1      Problem & design requirements
     s2      Method & engineering decisions
     s3      Analysis, simulation & validation (boundary conditions, how it was checked)
     s4      Fabrication & prototyping (only where it applies)
     s5      Conclusions & next steps

   A section is a list of blocks:
     'text'                          paragraph
     { lead }                        larger opening paragraph
     { split: [paras], fig, flip }   text beside a figure
     { figs: [fig, fig] }            figure grid      { fig, wide }  one figure
     { req: [[item, target, why]] }  requirements table
     { decide: [[topic, choice, why]] } decision cards
     { bc: [[k, v]], title }         boundary-condition / test-condition card
     { check: [..], title }          "How I validated it" callout
     { stats: [[value, label]] }     big numbers
     { table: { caption, head, rows } }   { list: [..] }   { note }
   s5 is { worked, short, next, labels?, figs? }.

   Every number comes from Manuel's own material: the turbine poster, the AE 413 DATCOM
   input and output, the lab reports and the write-ups on the site. Values worked out
   from those numbers (ratios, unit conversions) are marked in the text as such. */
const P = (src, caption, more) => Object.assign({ src, caption, photo: true }, more);
const C = (src, caption, more) => Object.assign({ src, caption }, more);

module.exports = {
  /* ------------------------------------------------------------------ P-01 */
  turbine: {
    role: 'Did the stage-2 redesign myself: mean-line model, blade geometry in BladeGen, meshes in TurboGrid, the CFX setup and all post-processing.',
    team: 'Mentor: Dr. Luis Ferrer-Vidal Espana-Heredia · ERAU SURF',
    metric: ['1.69', 'stage-2 total pressure ratio in CFX after the stator fix, with no separation at any span'],
    hero: P('turbine-poster.jpg', 'The research poster: blade loading before and after the stator correction, and the CFX Mach and velocity fields.'),
    s1: [
      { lead: 'High-pressure turbine stages sit in the hottest gas in the engine, so their blades are cooled with air bled from the compressor. Those cooling jets interact strongly with the main flow, and that interaction can only be studied once the aerodynamics underneath are clean.' },
      'So the job was to redesign the second stage of a two-stage axial turbine without cooling and get a reliable aerodynamic baseline for a later cooling-flow study. Stage 1 already worked: a load factor ψ of 1.9 and about 70 MW. Stage 2 only reached ψ = 1.03 against a 1.5 target, and in CFD it fell short even of its own mean line.',
      { req: [
        ['Inlet total pressure', '1,480 kPa', 'Design point of the machine'],
        ['Inlet total temperature', '1,343 K', 'High-pressure turbine gas temperature'],
        ['Mass flow', '170 kg/s', 'Sets the annulus area and the axial velocity'],
        ['Shaft speed', '12,000 rpm', 'Fixes the blade speed U at every radius'],
        ['Stage-2 loading', 'ψ ≈ 1.5', 'Stage 2 has to carry its share of the work'],
        ['Efficiency', 'ηtt ≥ 0.87', 'Target for the stage'],
        ['Stator exit Mach', 'M₂ = 0.95', 'Keeps shock losses in the passage under control'],
        ['Cooling', 'None, on purpose', 'Separates the aerodynamic losses from cooling effects']] }
    ],
    s2: [
      { split: [
        'I sized the velocity triangles in an Excel mean-line model and compared three swirl distributions (free vortex, controlled vortex and counter-swirl) at every station before touching any 3D geometry.',
        'The mean line is where the stage-2 problem first showed up, and where the first fixes were tried.'],
        fig: P('turbine-workstation-cfx.jpg', 'Working setup: the Excel mean-line model, a CFX blade-to-blade velocity field and the results tables.') },
      { split: [
        'Geometry was built and modified in BladeGen, each passage meshed in TurboGrid, and the full four-row stage (N1, R1, N2, R2) solved in ANSYS CFX, then examined in CFD-Post at hub, mid-span and tip.'],
        fig: C('poster/workflow-model.jpg', 'Workflow and computational model: mean line → BladeGen → TurboGrid → CFX, with four coupled blade rows and the second-stage domains meshed per passage.') },
      { decide: [
        ['Fix A on the mean line', 'Smaller mean radius', 'Raises the loading, but the reaction goes negative at the hub: the rotor hub would decelerate the flow.'],
        ['Fix B on the mean line', '−220 m/s exit counter-swirl', 'Passed every mean-line check, but pushed the rotor exit transonic (relative Mach 1.32), which costs shock losses.'],
        ['CFD model', 'Steady, single passage per row, mixing planes, SST', 'Cheap enough to iterate the geometry several times. A mixing plane averages around the circumference, so it misses unsteady wake effects; fine for a baseline.'],
        ['The correction', 'Span-variable stator leading edge, trailing edge fixed', 'The trailing edge sets the exit flow angle, and with it the work the rotor sees. Changing only the leading edge removes the incidence without changing the design intent.']] }
    ],
    s3: [
      { bc: [
        ['Domains', 'N1 · R1 · N2 · R2, one passage per row'],
        ['Inlet (design point)', 'Pt 1,480 kPa · Tt 1,343 K'],
        ['Rotor speed', '12,000 rpm on R1 and R2'],
        ['Row interfaces', 'Mixing plane'],
        ['Pitch boundaries', 'Periodic (single passage)'],
        ['Turbulence model', 'SST'],
        ['Analysis type', 'Steady state']], title: 'CFX setup' },
      { split: [
        'At first the second-stage rotor looked like the source of the losses: its blade loading showed a leading-edge spike. Looking at the loading at hub, mid-span and tip instead of the stage average traced the real cause upstream.',
        'The stator N2 was inherited and had never been realigned to the redesigned rotor, so it fed the flow in at the wrong angle: a positive-incidence problem at every span, strongest at the hub.',
        'I corrected the stator leading-edge angle in BladeGen, most at the hub (−24° → −35°) and not at all at the tip, kept the trailing edge fixed, remeshed in TurboGrid and reran the stage.'],
        fig: C('poster/loading-before-after.jpg', 'Stator blade loading at the hub, before (top) and after (bottom). The leading-edge spike that marked positive incidence (circled) is gone.', { tall: true }) },
      { table: { caption: 'Stator N2 leading-edge correction', head: ['Span', 'Leading-edge angle', 'Change'], rows: [
        ['Hub', '−24° → −35°', 'Largest correction'],
        ['Mid-span', 'Graded between hub and tip', 'Smaller'],
        ['Tip', 'Unchanged', 'None'],
        ['Trailing edge, all spans', 'Unchanged', 'Held fixed on purpose']] } },
      { figs: [
        C('poster/mach-field.jpg', 'Blade-to-blade Mach field at the leading edge: the local acceleration stays bounded and the flow stays attached.'),
        C('poster/velocity-vectors.jpg', 'Leading-edge velocity vectors: the flow follows the surface with no reversal, so there is no separation bubble.')] },
      { check: [
        'Against my own mean line: every CFD result was compared with the mean-line targets for loading, efficiency and expansion ratio (table below).',
        'Span by span, not only stage averages: hub, mid-span and tip were checked separately in CFD-Post, which is how the incidence problem showed up.',
        'Physical consistency: the flow stays subsonic at the hub and goes transonic only toward mid-span and tip, as the mean line predicted.',
        'Separation: velocity vectors at the leading edge show no reversed flow at any span after the correction.'] },
      { table: { caption: 'Stage 2: design target vs. CFD status (preliminary)', head: ['Quantity', 'Mean line', 'CFD'], rows: [
        ['ψ (loading)', '1.03', 'Below target, improving'],
        ['ηtt', '0.89', 'Below target, improving'],
        ['ERtt', '2.01', 'Below target'],
        ['Incidence', 'Aligned', 'Resolved']] } },
      { stats: [['1.69', 'Stage-2 total pressure ratio'], ['0.750', 'Total-to-total efficiency'], ['−11°', 'Leading-edge change at the hub']] }
    ],
    s5: {
      worked: [
        'The diagnosis: the inherited upstream stator, not the rotor, drove the off-design behavior.',
        'The leading-edge correction removed the incidence spike and cleaned up the mid-chord loading; nothing separates at any span.',
        'The result is a clean baseline for the cooling-flow study.'],
      short: [
        'Stage loading and efficiency are still below target: ηtt = 0.750 against 0.87.',
        'With incidence fixed, the remaining limits are blade turning and throat area.',
        'Results are preliminary until the stator refinement is finished.'],
      next: [
        'Recover the stage loading through blade turning and throat sizing.',
        'Put the cooling flows back in and study how they interact with the main flow.',
        'Finish documenting the benchmark (boundary conditions, assumptions, workflow) so other students can reproduce it.'],
      after: [{ split: [
        'The work became a poster for Embry-Riddle\'s research symposium: "Aerodynamic Redesign of the Second Stage of a Two-Stage Axial Turbine".',
        'Mentored by Dr. Luis Ferrer-Vidal Espana-Heredia and supported by ERAU\'s Office of Undergraduate Research (SURF).'],
        fig: P('turbine-poster-symposium.jpg', 'Presenting the poster at Embry-Riddle\'s research symposium.', { tall: true }) }]
    }
  },

  /* ------------------------------------------------------------------ P-02 */
  fuelcell: {
    role: 'Structural design and analysis intern: FEA, topology optimization and design-for-additive-manufacturing changes on 3D-printed engine parts.',
    team: 'Additive manufacturing team · MTU Aero Engines AG, Munich',
    metric: ['−20 % / +5 %', 'mass and stiffness of one part after topology optimization, against the original design'],
    s1: [
      { lead: 'Six months, July to December 2025, on MTU Aero Engines\' additive manufacturing team in Munich, designing and analyzing 3D-printed jet engine components, including parts for a hydrogen fuel cell system.' },
      { split: [
        'These were parts for next-generation propulsion, so every one had to do three things at once: carry thermal and mechanical loads together, weigh as little as possible, and still be printable without a lot of support removal and post-processing.',
        'The specific parts, load values and materials belong to MTU, so this page describes the work and the outcome, not the hardware.'],
        fig: P('mtu-ffc-scene-render.jpg', 'From the 3D scene on my portfolio: a fuel cell powertrain in an under-wing pod, the way MTU\'s Flying Fuel Cell concept places it, on a generic airframe, next to a casing lever modeled on my 3D-printed replica. An illustration, not MTU\'s design.') },
      { req: [
        ['Loads', 'Thermal and mechanical, combined', 'Engine parts see both at the same time'],
        ['Mass', 'As low as possible', 'Flight hardware: every gram costs fuel'],
        ['Stiffness', 'Kept or improved', 'Losing stiffness to save mass is not a win'],
        ['Manufacturing', 'Printable with little post-processing', 'Support removal and machining drive cost and lead time']] }
    ],
    s2: [
      { decide: [
        ['Analysis', 'FEA in Altair HyperWorks and Abaqus', 'Both thermal and mechanical load cases on the same model.'],
        ['Shape', 'Topology optimization', 'Takes material out wherever it is not carrying load. The organic shapes that come out only make sense because the part is printed.'],
        ['Manufacturing', 'Design for additive constraints', 'An optimized shape is useless if it can\'t be printed; I proposed design changes that improved printability and cut post-processing.']] }
    ],
    s3: [
      { split: [
        'I modeled and validated the components with FEA under thermal and mechanical loads, then let the topology optimization remove material that carried no load, and compared the result with the original part.',
        'One part came out 20 % lighter and 5 % stiffer at the same time: usually you trade one for the other.'],
        fig: C('charts/mtu-mass-stiffness.svg', 'Topology-optimized part against the original (original = 100).') },
      { check: [
        'The optimized part was compared with the original design on both mass and stiffness, not on mass alone.',
        'Load cases, boundary conditions and material data are MTU\'s and are not published here.'], title: 'How it was checked' },
      { stats: [['−20 %', 'Mass'], ['+5 %', 'Stiffness'], ['6 months', 'Munich, Jul–Dec 2025']] }
    ],
    s4: [
      'Every result went with a proposal for the team: design changes, tailored to additive manufacturing constraints, that made the parts easier to print and reduced post-processing. I documented the analysis behind each change so it could be reviewed and reused.'
    ],
    s5: {
      labels: ['What worked', 'What I can\'t show', 'What I took from it'],
      worked: ['A part that is lighter and stiffer at the same time, from topology optimization.', 'Design changes that improved printability and cut post-processing.'],
      short: ['The parts, loads and materials are MTU property, so there are no part images or numbers beyond the mass and stiffness change.'],
      next: ['Design for the process from the first sketch: printability changes the shape as much as the loads do.', 'Thermal and mechanical loads have to be checked together, never one at a time.']
    }
  },

  /* ------------------------------------------------------------------ P-03 */
  /* Source: Manuel's AE 403 report "CFD Project: Axisymmetric Hydrogen-Fueled Ramjet" (Dec 2026).
     Figures are the report's own Fluent contours and MATLAB plots. */
  ramjet: {
    role: 'An individual project, start to finish: the five Fluent runs (105,000 iterations each), MATLAB code that reads the Fluent case and data files directly, the 1-D inlet analysis, and the thrust, efficiency and profile calculations.',
    metric: ['+228.5 N', 'net force on the whole vehicle at φmax = 0.365: 308.4 N of thrust, Isp 2,446 s, overall efficiency 24.3 %'],
    hero: C('ramjet/temp-p14.png', 'Static temperature at φmax (14 MPa). The air reaches about 970 K in the inlet; the flame starts at the base of the center body and forms a 3,000–3,500 K layer between the cold hydrogen core and the outer air.'),
    s1: [
      { lead: 'How much hydrogen can a ramjet cruising at Mach 3.5 at sea level burn before the inlet unstarts, and does it still make net thrust once the drag of the whole vehicle counts?' },
      'The vehicle is an axisymmetric projectile. A single 17.5° cone compresses the incoming air, a normal shock at the end of the inlet makes it subsonic, a diffuser slows it further, and hydrogen is injected at Mach 1 and 250 K at the base of the center body before the gas expands through a converging–diverging nozzle.',
      'More fuel means more heat release, but heat added to a subsonic flow raises the combustor pressure. That pushes the terminal shock upstream, and when it reaches the inlet throat it is expelled: a bow shock stands in front of the cowl, air spills around it and the engine unstarts. The job was to find that limit.',
      { req: [
        ['Flight condition', 'Mach 3.5 at sea level (101,325 Pa, 288 K)', 'Given'],
        ['Inlet', '17.5° single-cone spike + terminal normal shock', 'Sets the compression and the total-pressure loss'],
        ['Fuel', 'H₂ at Mach 1 and 250 K, 8 to 20 MPa supply', 'Supply pressure sets the fuel flow, and with it φ'],
        ['Sweep', 'At least five tests, at least one unstarted', 'The limit has to be bracketed, not guessed'],
        ['Operability', 'Inlet stays started', 'An unstarted inlet spills air and the thrust collapses'],
        ['Net force', '> 0 on the whole vehicle', 'Internal thrust alone hides the external drag'],
        ['Convergence', 'Air flow, fuel flow and drag must plateau', 'Otherwise a number is a snapshot, not a result']] }
    ],
    s2: [
      { decide: [
        ['Flow model', '2-D axisymmetric, steady, k-ω', 'The vehicle is a body of revolution, so 2-D axisymmetric captures it at a fraction of the cost of 3-D, which is what makes five runs of 105,000 iterations possible.'],
        ['Chemistry', 'Species transport, one-step H₂ + ½ O₂ → H₂O', 'Enough to place the heat release and track unburned fuel. The trade-off: no intermediate species, so ignition delay is not modeled.'],
        ['Fuel sweep', '8, 11, 14, 17 and 20 MPa', 'The fuel inlet is a velocity inlet with fixed velocity and temperature, so fuel mass flow grows linearly with pressure: an even sweep in fuel flow.'],
        ['Post-processing', 'MATLAB reading the Fluent HDF5 files', 'Face mass fluxes and mass-weighted averages computed the same way for every case. No screenshots of Fluent plots.'],
        ['Averaging', 'Last 5,000 iterations, with standard deviation', 'A mean with its scatter: the scatter itself flags the cases that are not steady.'],
        ['Independent check', '1-D inlet analysis', 'Conical shock, normal shock and isentropic diffuser, compared with the CFD where it matters most: the combustor entrance.']] }
    ],
    s3: [
      { bc: [
        ['Model', '2-D axisymmetric, steady, k-ω'],
        ['Chemistry', 'Species transport, H₂ + ½ O₂ → H₂O'],
        ['Mesh', '26,000 quadrilateral cells'],
        ['Free stream', 'p 101,325 Pa · T 288 K · U 1,215 m/s · O₂ mass fraction 0.233'],
        ['Fuel inlet', 'Velocity inlet · 1,205 m/s (M ≈ 1) · 250 K · 8–20 MPa'],
        ['Walls', 'Adiabatic, no slip'],
        ['Iterations', '105,000 per case']], title: 'Fluent setup, read from the case files' },
      { note: 'The free-stream velocity of 1,215 m/s gives M = 3.565 with Fluent\'s air properties, slightly above the nominal 3.5, so the 1-D analysis uses the same velocity to keep the comparison fair.' },
      { split: [
        'For the started tests φ grows linearly with fuel pressure: the air flow stays at about 1.21 kg/s and the fuel flow is proportional to the injection pressure.',
        'At 17 and 20 MPa the engine unstarts. The air flow drops and oscillates, so the "φ" of those two tests is not a real operating point; that is also why P20 shows a lower value than P17.',
        'With the started air flow, 17 MPa would correspond to φ = 0.443, so the unstart limit lies between φ = 0.365 and 0.443.'],
        fig: C('ramjet/phi-vs-pfuel.png', 'Equivalence ratio against fuel inlet pressure: linear while started (blue), off the line once the inlet unstarts (red).') },
      { table: { caption: 'The five tests (averages over the last 5,000 iterations)', head: ['Test', 'Fuel pressure', 'Fuel flow', 'Air flow', 'φ', 'Net force', 'Inlet'], rows: [
        ['P08', '8 MPa', '7.343 g/s', '1.2118 ± 0.0004 kg/s', '0.208', '+94.5 N', 'Started'],
        ['P11', '11 MPa', '10.097 g/s', '1.2106 ± 0.0011 kg/s', '0.287', '+167.0 N', 'Started'],
        ['P14', '14 MPa', '12.850 g/s', '1.2100 ± 0.0435 kg/s', '0.365', '+228.5 N', 'Started'],
        ['P17', '17 MPa', '15.604 g/s', '0.5629 ± 0.3719 kg/s', '(0.954)', '−40.6 N', 'Unstarted'],
        ['P20', '20 MPa', '18.357 g/s', '0.8971 ± 0.0457 kg/s', '(0.704)', '−305.8 N', 'Unstarted']] } },
      { h: 'Mach number across the sweep' },
      { figs: [
        C('ramjet/mach-p08.png', 'P08 · 8 MPa · started'),
        C('ramjet/mach-p11.png', 'P11 · 11 MPa · started'),
        C('ramjet/mach-p14.png', 'P14 · 14 MPa · started, φmax'),
        C('ramjet/mach-p17.png', 'P17 · 17 MPa · unstarted'),
        C('ramjet/mach-p20.png', 'P20 · 20 MPa · unstarted')] },
      'In the started tests the conical shock starts at the spike tip and enters the cowl, the flow stays supersonic up to the inlet throat, and the terminal shock makes it subsonic just after it. As φ rises, the supersonic region after the throat gets shorter: the terminal shock is moving upstream. In P17 and P20 a detached bow shock stands in front of the cowl and the air spills around it.',
      { h: 'Inside the engine: started (P14) vs. unstarted (P20)' },
      { figs: [
        C('ramjet/ptotal-p14.png', 'Total pressure, P14. The conical shock costs a little, the terminal shock most: the combustor sits at about 40 % of the free-stream total pressure. The red spot is the fuel jet.'),
        C('ramjet/tke-p14.png', 'Turbulent kinetic energy, P14. Highest in the shear layer of the fuel jet, where the hydrogen mixes with the air, and on the cowl wall behind the terminal shock.')] },
      { figs: [
        C('ramjet/temp-p20.png', 'Static temperature, P20: the air behind the bow shock outside the cowl is heated too.'),
        C('ramjet/ptotal-p20.png', 'Total pressure, P20: the bow shock destroys most of the total pressure of the air going into and around the cowl.'),
        C('ramjet/tke-p20.png', 'Turbulent kinetic energy, P20: a long high-k region outside the cowl, in the separated, spilled flow.')] },
      { h: 'Validation' },
      { table: { caption: 'Combustor entrance: 1-D analysis vs. CFD (mass-weighted averages)', head: ['Quantity', '1-D', 'P08', 'P11', 'P14'], rows: [
        ['Mach number', '0.260', '0.273', '0.255', '0.217'],
        ['Static pressure', '2.967 MPa', '3.060 MPa', '3.221 MPa', '3.367 MPa'],
        ['Static temperature', '1,009 K', '966 K', '967 K', '973 K'],
        ['pt / pt,∞', '0.364', '0.381', '0.398', '0.410'],
        ['Mass flow', '1.228 kg/s', '1.212 kg/s', '1.208 kg/s', '1.105 kg/s*']] } },
      { note: '* P14\'s data file was saved while the air flow was oscillating; its time average over the last 5,000 iterations is 1.210 kg/s.' },
      { check: [
        '1-D inlet model: the 17.5° cone gives a conical shock at β = 25.19° and Mach 2.787 on the cone surface; the shock enters the cowl (14.70 mm at the lip vs. a 16.2 mm lip radius), so all the air in the cowl area is captured; a normal shock and an isentropic diffuser follow. It predicts the combustor entrance within a few percent.',
        'Every difference has a physical reason: the CFD captures 98.7 % of the 1-D mass flow because of the boundary layers on the spike and cowl; it recovers more total pressure (38–41 % vs. 36.4 %) because the terminal shock is a smeared shock train, not one normal shock; and it is 30–40 K cooler because Fluent\'s cp varies with temperature (γ ≈ 1.36 at 1,000 K).',
        'Convergence: air flow, fuel flow and drag were tracked for every case. P08 and P11 plateau with a standard deviation of the air flow below 0.1 %; P14 plateaus with small oscillations (±3.6 %), a sign it sits close to the limit; P17 and P20 never settle.',
        'Fuel boundary condition: solving continuity at the fuel inlet gives R = 4,124.4 J/(kg K), a molecular weight of 2.0159 kg/kmol, the value Fluent uses for H₂. Assuming exactly sonic injection gives a value only 0.2 % lower.',
        'Mass balance: the exit mass flow is 2.7 % below air plus fuel because it was still drifting at the end of the run. That puts an uncertainty of about ±40 N on the thrust, and it is reported as such.'] },
      { figs: [
        C('ramjet/conv-p14.png', 'Convergence history of P14: air flow, fuel flow and drag coefficient plateau.'),
        C('ramjet/conv-p20.png', 'Convergence history of P20: after about 70,000 iterations the air flow drops and oscillates and the drag turns positive. That is the unstart.')] },
      { h: 'Performance at φmax' },
      { split: [
        'Thrust comes from a momentum balance between the free stream and the nozzle exit plane: exit momentum flux plus pressure thrust, minus the ram drag of the captured air, gives 308.4 N.',
        'The external drag of the cowl, nacelle and spike comes from Fluent\'s drag report, which integrates pressure and shear on every wall: CD = −0.3085, so the net axial force on the vehicle is +228.5 N. The ramjet is a net-positive thrust device; the unstarted tests are not.'],
        fig: C('charts/ramjet-thrust.svg', 'Thrust build-up at φ = 0.365, from the report\'s momentum balance and drag report.') },
      { stats: [['308.4 N', 'Thrust'], ['2,446 s', 'Specific impulse'], ['0.150 kg/(N h)', 'TSFC'], ['28.3 %', 'Thermal efficiency'], ['85.8 %', 'Propulsive efficiency'], ['24.3 %', 'Overall efficiency']] },
      { split: [
        'The profiles at φmax explain the efficiency. The total temperature reaches about three times the free-stream value in the flame zone (y ≈ 5–7 mm) but stays near 1 at the wall, where the air never burned.',
        'Halfway through the combustor there is still a lot of hydrogen on the axis (H₂ mass fraction ≈ 0.077), and at the nozzle exit there is still 0.017. The mixture is lean overall, yet some fuel leaves unburned because the combustor is too short to mix the fuel core with the air.'],
        fig: C('ramjet/profile-yh2.png', 'H₂ mass fraction across the duct at φmax: halfway through the combustor, combustor exit, nozzle throat and nozzle exit.'), flip: true },
      { figs: [
        C('ramjet/profile-ttotal.png', 'Total temperature Tt/Tt,∞: no heat added at the combustor inlet, about 3 in the flame zone after combustion.'),
        C('ramjet/profile-velocity.png', 'Axial velocity u/U∞: very low at the combustor entrance, up to 1.6 at the nozzle exit. The exhaust leaves faster than the free stream, and that is the thrust.')] }
    ],
    s5: {
      worked: [
        'The 1-D inlet analysis predicts the combustor entrance within a few percent, and every remaining difference has a physical explanation.',
        'The unstart limit is found: φmax ≈ 0.365 at 14 MPa, with the true limit between φ = 0.365 and 0.443.',
        'The engine is net-positive at φmax: +228.5 N on the whole vehicle, Isp 2,446 s.'],
      short: [
        'Hydrogen leaves the nozzle unburned (mass fraction ≈ 0.017 on the axis): the combustor is too short to mix the fuel core with the air, which caps the thermal efficiency at 28.3 %.',
        'The exit mass flow was still drifting at the end of the run, so the thrust carries about ±40 N of uncertainty.',
        'The P14 data file was saved mid-oscillation; time averages had to stand in for the snapshot.'],
      next: [
        'A longer combustor or better injection to mix and burn the fuel core.',
        'Cases between 14 and 17 MPa to pin the limit inside φ = 0.365–0.443.',
        'Run P14 longer, until the exit mass flow settles, to tighten the thrust.']
    }
  },

  /* ------------------------------------------------------------------ T-01 */
  naca4412: {
    role: 'Ran the tunnel tests and did the data reduction in MATLAB: Cp integration for lift and moment, wake momentum deficit for drag, and the comparison with a 201-panel potential-flow code.',
    team: 'AE 315L lab group',
    metric: ['1.29', 'Cl,max at 9°, where potential flow still predicted rising lift'],
    hero: P('naca4412-tunnel-render.jpg', 'The NACA 4412 in the test section, from the 3D scene on my portfolio: airfoil on its sting, pressure ports along the chord and the wake rake behind it.'),
    s1: [
      { lead: 'Measure lift, moment and drag on a NACA 4412 in the wind tunnel and find out where potential flow stops telling the truth.' },
      { req: [
        ['Model', 'NACA 4412, 6 in chord', 'Cambered airfoil with a well-known data set'],
        ['Angles', '−10° to 15°, nine angles', 'From negative lift through stall'],
        ['Surface pressure', '18 ports, pressure scanner', 'Lift and moment from the Cp distribution'],
        ['Wake', 'Pitot traverse, 41 points × 5,000 samples', 'Profile drag from the momentum deficit'],
        ['Reference', '201-panel potential-flow code', 'Isolates what viscosity does']] }
    ],
    s2: [
      { decide: [
        ['Lift and moment', 'Integrate surface Cp', 'Gives the distribution, not just a total, so you can see where the flow separates.'],
        ['Drag', 'Wake momentum deficit', 'Surface pressure misses skin friction; the wake captures the full profile drag.'],
        ['Reference', 'Inviscid panel code', 'Whatever it gets wrong is viscous, so the comparison measures the viscous effects directly.']] }
    ],
    s3: [
      { bc: [
        ['Panel code', '201 panels, inviscid, Kutta condition at the trailing edge'],
        ['Surface data', '18 ports at each of nine angles'],
        ['Wake data', '41 heights, 5,000 samples per point'],
        ['Drag uncertainty', '± 0.0007 on Cd,min']], title: 'Test and model conditions' },
      { split: [
        'The lift curve stayed linear up to about 6°, with a slope of 0.095 /deg against 0.116 /deg from the panel code. Then it stalled at Cl = 1.29 at 9°, while the code kept climbing to 2.15 at 15°.',
        'Drag bottomed out at Cd = 0.0111 ± 0.0007 at 0°. Potential flow predicts zero drag at every angle, so all of it is viscous.'],
        fig: C('ae314l-naca4412-lift-curve.png', 'Measured lift coefficient against the 201-panel potential-flow code.') },
      { table: { caption: 'Measured vs. potential flow', head: ['Quantity', 'Wind tunnel', 'Panel code'], rows: [
        ['Lift slope (linear range)', '0.095 /deg', '0.116 /deg'],
        ['Cl,max', '1.29 at 9°', 'No stall: 2.15 at 15°'],
        ['Cd,min', '0.0111 ± 0.0007 at 0°', '0 at every angle'],
        ['Best L/D', '≈ 70 at 6°', '—']] } },
      { split: ['Thin airfoil theory gives 2π per radian, 0.110 /deg. The panel code sits slightly above it because it includes thickness; the tunnel sits below both, because the real boundary layer thickens on the upper surface and takes away some of the effective camber.'],
        fig: C('charts/naca4412-slope.svg', 'Lift-curve slope in the linear range: wind tunnel, thin airfoil theory and the 201-panel code.'), flip: true },
      { check: [
        'In the linear range the measured slope sits 18 % below the panel code (0.095 vs. 0.116 /deg), the expected direction: the boundary layer reduces the effective camber, which an inviscid code can\'t see.',
        'Drag from the wake survey comes with its uncertainty (± 0.0007), so the minimum is a measured number, not a single noisy reading.'] }
    ],
    s5: {
      worked: ['A clean linear range and a clear stall at 9°.', 'Profile drag measured with a small uncertainty, and shown to be entirely viscous.'],
      short: ['With 18 ports the leading-edge suction peak is resolved only coarsely.', 'Only nine angles, so stall between 6° and 12° is sampled sparsely.'],
      next: ['More angles between 6° and 12° to pin down stall.', 'A viscous-inviscid code alongside the panel code, to separate viscous effects from tunnel effects.']
    }
  },

  /* ------------------------------------------------------------------ T-02 */
  swt: {
    role: 'Ran the blow-down tests, reduced the wall-pressure data in MATLAB with 95 % confidence intervals, and matched it with the high-speed schlieren frames.',
    team: 'AE 315L lab group',
    metric: ['≈ 0.076 m', 'downstream travel of the separation shock as the nozzle pressure ratio rose from 1.84 to 2.58'],
    hero: P('swt-schlieren-setup-crop.jpg', 'The setup: the planar nozzle with its wall pressure ports between the two schlieren mirrors, the high-speed camera, and the air supply behind.'),
    s1: [
      { lead: 'Watch how the separation shock inside an overexpanded converging–diverging nozzle moves and changes as the nozzle pressure ratio (NPR) goes up.' },
      'Below its design pressure ratio a supersonic nozzle overexpands: the flow would reach a pressure lower than the room, so a shock forms inside the nozzle and the flow separates from the wall. As NPR rises, that shock should move downstream toward the exit.',
      { req: [
        ['Nozzle', 'Planar converging–diverging, 16 wall ports', 'Wall pressure along the whole diverging section'],
        ['Runs', 'Three stagnation pressures, NPR 1.84 → 2.58', 'Enough to see the shock move'],
        ['Imaging', 'Schlieren at 25,000 fps', 'Shows the shock shape and its asymmetry'],
        ['Statistics', '95 % confidence intervals per port', 'Separates a real pressure jump from noise']] }
    ],
    s2: [
      { decide: [
        ['Averaging', 'Only the steady part of each run', 'In a blow-down tunnel the tank pressure drops during the run; including the start and end would bias the averages.'],
        ['Uncertainty', '95 % confidence interval at every port', 'A jump in wall pressure only counts as the shock if it is bigger than the scatter.'],
        ['Two views', 'Wall pressure plus schlieren', 'Pressure tells where the shock is; schlieren shows its shape and which wall it favors.']] }
    ],
    s3: [
      { bc: [
        ['NPR', '1.84 · 2.18 · 2.58'],
        ['Mass flow', '0.211 → 0.296 kg/s'],
        ['Wall ports', '16, read with a pressure scanner'],
        ['Schlieren', '25,000 frames per second']], title: 'Test conditions' },
      { fig: C('ae315l-swt-nozzle-wall-pressure.png', 'Wall static pressure along the nozzle for the three runs; the jump from the separation shock moves downstream as NPR rises.'), wide: true },
      'In every run the flow separated inside the nozzle. The separation moved downstream from ports 9–10 to ports 13–14, about 0.076 m, and the bigger shock switched from the bottom wall to the top wall between NPR 1.84 and 2.18.',
      { table: { caption: 'What changed with NPR', head: ['Quantity', 'NPR 1.84', 'NPR 2.58'], rows: [
        ['Separation location', 'Ports 9–10', 'Ports 13–14 (≈ 0.076 m downstream)'],
        ['Mass flow', '0.211 kg/s', '0.296 kg/s (+41 %)'],
        ['Larger shock on', 'Bottom wall', 'Top wall (switched by NPR 2.18)']] } },
      { check: [
        'Choked-throat check (worked out from the measured values): mass flow rose by a factor of 0.296 / 0.211 = 1.40, and NPR by 2.58 / 1.84 = 1.40. A choked throat passes mass flow in proportion to stagnation pressure, and that is exactly what the data does.',
        'The shock position from the wall-pressure jump agrees with the schlieren frames.',
        'Averages use only the steady part of each run, with 95 % confidence intervals.'] },
      { split: ['At a choked throat the mass flow depends only on the stagnation conditions: ṁ ∝ p₀ at fixed stagnation temperature. With the back pressure fixed, NPR is proportional to p₀ too.', 'So the ratio of mass flows between the highest and lowest runs should equal the ratio of NPR. It does, to the third decimal.'],
        fig: C('charts/swt-choked.svg', 'Ratio of NPR and ratio of mass flow between the 2.58 and 1.84 runs.') }
    ],
    s5: {
      worked: ['The separation shock was tracked downstream with NPR, in pressure and in schlieren.', 'Mass flow scaled with stagnation pressure, as a choked nozzle should.'],
      short: ['The flow separated inside the nozzle in every run, so there was no shock-free case to compare against.', 'Ports come in pairs along the wall, so the shock position is only resolved to the port spacing.'],
      next: ['Higher NPR to push the shock out of the nozzle.', 'Denser ports where the shock sits, and the shock angle measured from the schlieren frames.']
    }
  },

  /* ------------------------------------------------------------------ T-03 */
  mwt: {
    role: 'Reduced the six-component balance data in MATLAB: tare removal from the image and inverted runs, perturbation uncertainty, and the speed and yaw comparison.',
    team: 'AE 315L lab group',
    metric: ['1.21', 'CL at 34° with no stall: the vortex lift of a delta wing'],
    s1: [
      { lead: 'Measure all six forces and moments on a canard delta wing at high angle of attack, and see what yaw and Reynolds number do to it.' },
      { req: [
        ['Model', 'Canard delta wing on a six-component balance', 'Forces and moments together'],
        ['Angle of attack', '−4° to 34°', 'Well past where a straight wing would stall'],
        ['Speed', '75 and 100 ft/s (Re ≈ 3.8×10⁵ and 5.0×10⁵)', 'Reynolds-number sensitivity'],
        ['Yaw', '0° and 10°', 'Asymmetric flow over the two leading edges']] }
    ],
    s2: [
      { decide: [
        ['Tares', 'Image and inverted runs', 'Remove the support interference and the balance misalignment from the aerodynamic loads.'],
        ['Uncertainty', 'Perturbation method', 'Pushes each input\'s uncertainty through the full, nonlinear data reduction.'],
        ['Test matrix', 'Two speeds × two yaw angles', 'Separates the effect of Reynolds number from the effect of sideslip.']] }
    ],
    s3: [
      { bc: [
        ['Freestream', '75 and 100 ft/s'],
        ['Reynolds number', '≈ 3.8×10⁵ and 5.0×10⁵'],
        ['Yaw', '0° and 10°'],
        ['Angle of attack', '−4° to 34°']], title: 'Test conditions' },
      { split: [
        'Lift kept climbing to 34° without stalling (CL = 1.19 and 1.21 at the two speeds, 0° yaw): the leading-edge vortices of a delta wing keep generating lift where a straight wing would have stalled long before.',
        'With 10° of yaw the curve flattened to about 1.03 and the rolling moment grew, which points to one leading-edge vortex breaking down earlier than the other.'],
        fig: C('ae315l-mwt-canard-delta-lift.png', 'Lift coefficient vs. angle of attack at two speeds and two yaw angles.') },
      { table: { caption: 'Results', head: ['Quantity', 'Value'], rows: [
        ['CL at 34°, 0° yaw', '1.19 / 1.21 (two speeds)'],
        ['CL at 34°, 10° yaw', '≈ 1.03'],
        ['Best L/D', '3.16 ± 0.49 at 16°'],
        ['Reynolds-number effect', 'Small']] } },
      { check: [
        'Aerodynamic tares from the image and inverted runs were subtracted before any coefficient was computed.',
        'Every coefficient carries its propagated uncertainty (for example L/D = 3.16 ± 0.49).',
        'The two speeds give nearly the same curves, so the results are not driven by Reynolds number in this range.'] }
    ],
    s5: {
      worked: ['Vortex lift with no stall up to 34°.', 'A clear effect of yaw on lift and rolling moment.'],
      short: ['The uncertainty on L/D is about 15 %.', 'Vortex breakdown under yaw is inferred from the forces; there was no flow visualization to confirm it.'],
      next: ['Smoke or tufts to see the vortex breakdown directly.', 'Repeat runs to tighten the uncertainty on L/D.']
    }
  },

  /* ------------------------------------------------------------------ T-04 */
  cylinder: {
    role: 'Ran the tests and did the MATLAB data reduction, with uncertainty propagation.',
    team: 'AE 315L lab group',
    metric: ['1.002 ± 0.013', 'drag coefficient from a single pressure tap, within 1 % of the reference curve'],
    s1: [
      { lead: 'Get the drag of a 1.4 in cylinder from a single pressure tap and check it against the reference curve.' },
      { req: [
        ['Model', '1.4 in circular cylinder, one pressure tap', 'One sensor for the whole distribution'],
        ['Sweep', 'Rotated from −10° to 190°', 'Covers the front, the separation and the wake'],
        ['Speeds', 'Two tunnel speeds, Re ≈ 2×10⁴', 'Two independent drag estimates'],
        ['Reference', 'Standard Cd vs. Re curve', 'Known answer to check against']] }
    ],
    s2: [
      { decide: [
        ['One rotating tap', 'Instead of many fixed taps', 'Every point is read by the same tap and transducer, so there is no tap-to-tap error. The cost is time, and it assumes the flow is steady.'],
        ['Pressure-only drag', 'Integrate Cp around the surface', 'On a bluff body almost all of the drag is pressure drag; skin friction is a small part.'],
        ['Uncertainty', 'Propagated through the integration', 'A drag number is only useful with its error bar.']] }
    ],
    s3: [
      { bc: [
        ['Reynolds number', '≈ 2×10⁴'],
        ['Angular range', '−10° to 190°'],
        ['Reference flow', 'Potential flow: Cp = 1 − 4 sin²θ']], title: 'Test conditions' },
      { split: [
        'The front of the cylinder followed potential flow closely. Then the flow separated at about 65° and the back sat at a flat Cp of about −0.9: that low base pressure is where basically all the drag comes from.'],
        fig: C('ae314l-cylinder-cp-distribution.png', 'Measured Cp around the cylinder against potential flow.') },
      { table: { caption: 'Drag coefficient', head: ['Run', 'Cd', 'vs. reference'], rows: [
        ['Speed 1', '1.002 ± 0.013', 'Within 1 %'],
        ['Speed 2', '1.064 ± 0.014', 'Within 6 %']] } },
      { check: [
        'Ahead of separation the measured Cp follows potential flow, which confirms the tap, the angle reference and the dynamic pressure.',
        'Both drag values are checked against the reference Cd vs. Re curve, with their uncertainties.'] },
      { stats: [['≈ 65°', 'Separation angle'], ['≈ −0.9', 'Base pressure coefficient'], ['1 %', 'Off the reference curve']] }
    ],
    s5: {
      worked: ['A drag coefficient within 1 % of the reference from a single tap.', 'A clear picture of where bluff-body drag comes from.'],
      short: ['The second speed landed 6 % off the reference.'],
      next: ['Repeat runs at the second speed to see whether the 6 % is scatter or a real offset.']
    }
  },

  /* ------------------------------------------------------------------ T-05 */
  bl: {
    role: 'Ran the pitot traverses and wrote the MATLAB script that tare-corrects the data and builds the velocity profiles.',
    team: 'AE 315L lab group',
    metric: ['3.06 → 6.03 mm', 'boundary-layer thickness growth between 3.0 in and 21.5 in from the leading edge'],
    s1: [
      { lead: 'Measure how a laminar boundary layer grows along a flat plate and compare it with theory.' },
      { req: [
        ['Stations', '3.0 in and 21.5 in from the leading edge', 'Growth along the plate'],
        ['Resolution', '25 heights per station', 'Enough points through a layer a few millimeters thick'],
        ['Sampling', '20,000 samples per point', 'Averages out the turbulence of the tunnel'],
        ['Theory', 'Blasius (laminar) and 1/7 power law (turbulent)', 'Which one does the data follow?']] }
    ],
    s2: [
      { decide: [
        ['Probe', 'Pitot traverse', 'Direct velocity at each height.'],
        ['Data reduction', 'My own MATLAB script with tare correction', 'Every point corrected the same way before building the profiles.'],
        ['Comparison', 'Both laminar and turbulent theory', 'Lets the data decide which regime it is in.']] }
    ],
    s3: [
      { split: [
        'Between the two stations the layer grew from 3.06 mm to 6.03 mm and the wall shear dropped from 0.0815 Pa to 0.0646 Pa.',
        'Both stations stayed under Re = 5×10⁵, so the flow was still laminar, and the profiles sat closer to Blasius than to the 1/7 power law.'],
        fig: C('ae314l-boundary-layer-profile.png', 'Measured profiles against the laminar and turbulent theory curves.') },
      { table: { caption: 'Results by station', head: ['Station', 'δ', 'τw'], rows: [
        ['3.0 in', '3.06 mm', '0.0815 Pa'],
        ['21.5 in', '6.03 mm', '0.0646 Pa']] } },
      { check: [
        'Reynolds number at both stations is below 5×10⁵, so laminar flow is expected, and the profile shape agrees.',
        'The profiles are compared with both laminar and turbulent theory, not only the one we expected.'] },
      { split: ['The thickness at the two stations can also be checked against how a Blasius layer grows, δ ∝ √x. Starting from the first station, Blasius would give 8.19 mm at 21.5 in; we measured 6.03 mm.', 'The profile shape follows Blasius, but the growth rate does not: that gap is the open question of this lab (see the conclusions).'],
        fig: C('charts/bl-growth.svg', 'Measured thickness at the two stations against the Blasius √x growth worked out from the first station.'), flip: true }
    ],
    s5: {
      worked: ['Laminar profiles that follow the Blasius shape.', 'A tare-corrected, repeatable data reduction.'],
      short: ['A check worked out from these numbers: δ grew 1.97 times between the stations, while Blasius predicts √(21.5 / 3.0) = 2.68 times. The shape matches Blasius but the growth rate doesn\'t, likely because of leading-edge effects or a pressure gradient along the plate that we didn\'t measure.'],
      next: ['Measure the pressure gradient along the plate and add stations to find the effective origin of the layer.']
    }
  },

  /* ------------------------------------------------------------------ T-06 */
  cascade: {
    role: 'Built the manometer readout for a teaching wind tunnel: the board, the U-tube manometers and the pressure lines to the taps.',
    team: 'Teaching demonstrator · Embry-Riddle',
    metric: ['0.1 in H₂O', 'per division (≈ 25 Pa): small pressure differences readable by eye, with no software'],
    hero: P('tunnel-manometer-dashboard.jpg', 'The acrylic test section with the blade row, and the manometer board underneath.'),
    s1: [
      { lead: 'A pressure difference across a blade is what makes a turbine or a compressor work, but students usually only see it as a plot on a slide. The goal was to make it something they can watch happen.' },
      { req: [
        ['Readable', 'By eye, from a few steps away', 'A class stands around it, nobody sits at a computer'],
        ['Resolution', '0.1 in H₂O per division (≈ 25 Pa)', 'Low-speed tunnel: the pressure differences are small'],
        ['Layout', 'One manometer per tap, side by side', 'The pattern of heights reads as a pressure distribution'],
        ['Simplicity', 'No electronics, no software', 'Works every time, nothing to calibrate in class']] }
    ],
    s2: [
      { decide: [
        ['Instrument', 'Water U-tube manometers', 'The pressure is a column of water you can see. The trade-off: no logging, slower to read, limited range.'],
        ['Mounting', 'A board under the test section', 'The readout sits right below the blades it measures.'],
        ['Scale', '0.1 in H₂O per division', 'One division is 24.9 Pa, the dynamic pressure of air at about 6.4 m/s (unit conversion), fine enough for a low-speed tunnel.']] }
    ],
    s3: [
      { split: ['Each manometer is connected by a line to one pressure tap. With the tunnel running, the columns settle at different heights: the difference between two columns is the pressure difference between those two taps, Δp = ρ_water · g · Δh.', 'The higher pressure pushes its column down, so a student can read which side of the blade is the pressure side without any equation.'],
        fig: C('charts/cascade-utube.svg', 'How a U-tube turns a pressure difference into a height difference, with the scale of the board.') },
      { table: { caption: 'Reading the board (unit conversion)', head: ['Column difference', 'Pressure difference'], rows: [
        ['1 division (0.1 in H₂O)', '24.9 Pa'],
        ['10 divisions (1 in H₂O)', '249 Pa'],
        ['40 divisions (4 in H₂O)', '≈ 1 kPa']] } }
    ],
    s4: [
      { split: ['The manometers are clipped to a board under the test section, and the lines run from the taps through slots in the board to each tube, so the whole readout sits in one place where a class can see it.',
        'In the close-up the columns already sit at different heights: each offset is a pressure difference between two taps.'],
        fig: P('tunnel-manometers.jpg', 'Close-up: water U-tubes with 0.1 in per division scales, clipped to the board, lines fed through slots behind.') }
    ],
    s5: {
      worked: ['The pressure difference across the blades is visible with the naked eye while the tunnel runs.'],
      short: ['No recorded data: it shows the physics, it doesn\'t measure it for later.'],
      next: ['Label each column with the position of its tap, and put a printed Cp plot next to the board so students can compare.']
    }
  },

  /* ------------------------------------------------------------------ T-07 */
  /* Source: AE 314L DIY report "Measuring the Drag Reduction on a Formula 1 Rear Wing" (Section 6, Group 1,
     Dec 2026), the group's proposal, and Manuel's MATLAB data-reduction code. Figures are the report's own. */
  drs: {
    role: 'Wrote the MATLAB data reduction for the group: balance calibration, sting and gravity tares, 95 % uncertainty propagation, drag coefficients and every plot. Designed, printed and tested the wings with the team.',
    team: 'Team of five · AE 314L Section 6, Group 1',
    metric: ['−37.1 %', 'drag with the DRS flap open against closed, mean over five speeds (36.6–38.5 % at each one)'],
    hero: P('drs/tunnel-setup.jpg', 'The wing on the force-balance sting in the LB176 low-speed tunnel. The fan drive stays at or below 22 Hz for safety, which set our top speed.'),
    s1: [
      { lead: 'Formula 1\'s Drag Reduction System opens the rear-wing flap on the straights to shed drag. We designed our own experiment to measure how much: two 3D-printed rear wings, one with DRS closed and one with DRS open, on a force balance.' },
      'The rear wing makes much of the downforce a car needs for cornering and traction, but that downforce comes with drag that limits top speed. DRS manages the trade-off: on the straights the flap rotates open, reducing its angle of attack and opening the slot gap.',
      'Our hypotheses: with DRS closed the wing makes more drag (and more downforce) than with DRS open; and drag grows with V² while the drag coefficient stays about constant.',
      { req: [
        ['Models', 'Two rear wings, inverted NACA 6412 elements', 'Identical except the flap angle'],
        ['Main plane', '55 mm chord at 10° to the freestream', 'Fixed in both configurations'],
        ['Flap', '30 mm chord · 40° closed / 0° open', 'The DRS state'],
        ['Reference', 'Span 200 mm · c = 80 mm · S = 0.016 m²', 'Same area for both, so the coefficients compare directly'],
        ['Speeds', '7 to 14.64 m/s · Rec 3.7–7.8×10⁴', 'Fan limited to 22 Hz'],
        ['Loads', '≈ 1.1 N drag expected at 14 m/s', 'Checked against the balance limits in the proposal'],
        ['Statistics', '10,000 samples per point, 95 % confidence', 'Separates the DRS effect from the scatter']] }
    ],
    s2: [
      { decide: [
        ['Models', 'Two prints, only the flap angle differs', 'Every other dimension is the same, so the difference in drag is the DRS.'],
        ['Section', 'Inverted NACA 6412 for both elements', 'A cambered section at 12 % thickness: race-car-like and strong enough to print.'],
        ['Closed flap', '40° to the freestream (30° to the main plane)', 'A high-downforce setting chosen to avoid full flap stall at our low Reynolds number.'],
        ['Mounting', 'Wing inverted on the sting', 'The lift channel is calibrated in one direction, so downforce would read as positive lift.'],
        ['Reference area', 'Planform: span × reference chord', 'The standard choice for lifting surfaces, used for both configurations.'],
        ['Data reduction', 'Two tares per point', 'ΔVm = (Vm+s − Vt,m+s) − (Vs − Vt,s): the sting\'s own drag and the gravity tare are removed before converting to force.']] }
    ],
    s3: [
      { bc: [
        ['Tunnel', 'LB176 low-speed wind tunnel'],
        ['Atmosphere', 'T 294.15 K · p 102,438 Pa · ρ 1.2134 kg/m³'],
        ['Viscosity', 'μ 1.818×10⁻⁵ Pa·s (Sutherland)'],
        ['Speeds', '7 · 9 · 11 · 13 · 14.64 m/s (q 30–130 Pa)'],
        ['Reynolds number', 'Rec 3.7×10⁴ to 7.8×10⁴'],
        ['Balance', 'Drag channel, kd = −28.08 N/V'],
        ['Sampling', '10,000 samples per point']], title: 'Test conditions' },
      { split: [
        'Before any wind-on run the drag channel was calibrated with known weights: a linear fit gives kd = −28.08 N/V with R² = 1.0000.',
        'Then the sting was run alone at every speed, and each wing was run with its own gravity tare, so the model\'s drag is what remains after both tares are removed.'],
        fig: C('drs/calibration.png', 'Drag calibration curve of the force balance.') },
      { table: { caption: 'Drag at each speed (95 % uncertainty ≈ ±0.01 N)', head: ['V∞', 'Rec', 'DRS closed', 'DRS open', 'ΔD', 'Reduction'], rows: [
        ['7 m/s', '37,375', '0.304 N', '0.192 N', '0.112 N', '36.8 %'],
        ['9 m/s', '48,054', '0.520 N', '0.320 N', '0.201 N', '38.5 %'],
        ['11 m/s', '58,732', '0.796 N', '0.505 N', '0.291 N', '36.6 %'],
        ['13 m/s', '69,411', '1.111 N', '0.701 N', '0.410 N', '36.9 %'],
        ['14.64 m/s', '78,167', '1.438 N', '0.909 N', '0.528 N', '36.7 %']] } },
      { figs: [
        C('drs/drag-vs-velocity.png', 'Drag against freestream velocity: the closed wing is above the open one at every speed, and the gap grows with speed.'),
        C('drs/drag-vs-v2.png', 'Drag against V²: straight lines through the origin, slopes 0.00682 (closed) and 0.00434 N/(m/s)² (open).')] },
      'Plotted against V², both configurations fall on straight lines (R² = 0.9998 closed, 0.9995 open), and so does the difference between them: drag scales with dynamic pressure, as D = ½ρV²S·CD says it should.',
      { figs: [
        C('drs/cd-vs-re.png', 'Drag coefficient against chord Reynolds number: 0.64–0.69 closed, 0.40–0.44 open.'),
        C('drs/drag-reduction.png', 'Drag reduction from closed to open at each speed, with uncertainty.')] },
      'The drag coefficient stays nearly constant over the range: 0.640 to 0.691 closed and 0.404 to 0.437 open. The reduction is about the same at every speed, 36.6 % to 38.5 %, so it is a property of the geometry, not of the speed.',
      { check: [
        'Calibration with known weights before testing: a linear fit with R² = 1.0000.',
        'Two tares at every speed (sting alone, and the gravity tare with each model), so neither the sting nor the model\'s weight is counted as drag.',
        'Uncertainty from 10,000 samples per point at 95 % confidence, propagated through the tares: about ±0.011 N in drag and ±0.012 in CD.',
        'Physical consistency: drag against V² is linear for both wings (R² ≥ 0.9995) and CD is nearly constant, as expected in this Reynolds-number range.'] },
      { stats: [['37.1 %', 'Mean drag reduction'], ['0.670', 'Mean CD, DRS closed'], ['0.421', 'Mean CD, DRS open'], ['±0.011 N', 'Drag uncertainty (95 %)']] }
    ],
    s4: [
      { split: ['Both wings were 3D-printed in PETG at 30 % infill, with endplates holding the main plane and the flap. In the lab each one was post-processed to fit the force-balance mount before testing.'],
        fig: C('drs/wing-sections.png', 'Wing section to scale, in car orientation (mounted upside down in the tunnel): DRS closed and DRS open.') },
      { split: ['DRS closed: the flap at 40° to the freestream, close to the main plane.'], fig: P('drs/model-drs-closed.jpg', 'The DRS-closed model.') },
      { split: ['DRS open: the flap parallel to the freestream, with the slot gap open.'], fig: P('drs/model-drs-open.jpg', 'The DRS-open model.') }
    ],
    s5: {
      worked: [
        'Opening the DRS cut drag at every speed, by 36.6 % to 38.5 % (37.1 % on average).',
        'Drag scales with V² for both wings (R² ≥ 0.9995) and the drag coefficient stays nearly constant.',
        'A full data-reduction chain, from calibration to uncertainty, that the rest of the group could rerun and edit.'],
      short: [
        'Downforce was not measured: time and weather cut the lift runs, so the downforce half of the hypothesis and L/D stay untested.',
        'The fan limit (22 Hz) left five speeds up to 14.64 m/s instead of the ten planned.',
        'At Rec ≈ 10⁴–10⁵ against about 2×10⁶ on a real car there is no dynamic similarity, and without surface pressures or flow visualization the separation on the closed flap is unverified.'],
      next: [
        'Measure lift as well, to see how much downforce DRS gives up for each unit of drag it saves.',
        'Repeat runs at the low speeds, where the drag is closest to the balance resolution.',
        'Tufts or oil flow on the flap to see the separation directly.']
    }
  },

  /* ------------------------------------------------------------------ P-04 */
  t34c: {
    role: 'Roll stability: the MATLAB strip-theory estimate of Clβ, the comparison with USAF Digital DATCOM, and the component breakdown that found the gap.',
    team: 'Team of four · AE 413',
    metric: ['13 %', 'gap between my corrected hand estimate of Clβ (−0.226 /rad) and DATCOM (−0.201 /rad), down from 45 %'],
    hero: P('ae413-t34c-datcom-3d.jpg', 'The modified T-34C as our DATCOM input defines it: body of revolution, NACA 23016 wing with flaps and ailerons, NACA 0009 tails. Rendered from the input file.'),
    s1: [
      { lead: 'In a team of four we analyzed the stability and control of a modified Beechcraft T-34C trainer. My part was roll stability: if a gust or a sideslip rolls the airplane, does it roll back toward wings-level, and do our MATLAB hand calculations agree with DATCOM?' },
      'The physical requirement is a negative dihedral effect, Clβ < 0: with sideslip, the airplane has to make a rolling moment that brings the wings back to level.',
      { table: { caption: 'The aircraft we modeled (from our DATCOM input, feet)', head: ['Component', 'Definition'], rows: [
        ['Wing', 'NACA 23016 · root chord 6.0 · tip chord 4.0 · semi-span 13.5 · 8° sweep · 3° dihedral · 4° incidence'],
        ['Flaps / ailerons', 'Flaps 3.2 → 9.0 ft span · ailerons 9.0 → 12.5 ft, ±28°'],
        ['Horizontal tail', 'NACA 0009 · chords 4.2 / 3.2 · semi-span 7.0 · 5.7° sweep'],
        ['Vertical tail', 'NACA 0009 · chords 5.0 / 2.0 · height 6.0 · 25° sweep'],
        ['Body', 'Body of revolution, 28.72 ft long, maximum radius 3.0 ft'],
        ['Reference', 'S = 135 ft² · c̄ = 5.067 ft · b = 27 ft · CG x = 9.75 ft, z = 3.7 ft']] } }
    ],
    s2: [
      { decide: [
        ['Hand method', 'Strip theory with DATCOM correction factors', 'Transparent: every contribution (dihedral, sweep, fin) is a separate number you can check.'],
        ['Reference', 'USAF Digital DATCOM, full configuration', 'Wing, body, horizontal and vertical tail together, from the same geometry.'],
        ['Comparison', 'Split DATCOM into components', 'A single total only tells you that the methods disagree; the breakdown tells you where.']] }
    ],
    s3: [
      { bc: [
        ['Mach', '0.15 · 0.227 · 0.30'],
        ['Altitude', '2,000 · 4,500 · 7,000 ft'],
        ['Angle of attack', '−8° to 24°'],
        ['Configuration', 'Wing + body + horizontal + vertical tail, flaps and ailerons defined'],
        ['Reference', 'S 135 ft², c̄ 5.067 ft, b 27 ft']], title: 'DATCOM run conditions' },
      { note: 'Every DATCOM chart on this page is drawn straight from our output file. Where a number is worked out from those outputs rather than printed by DATCOM, the caption says so.' },
      { h: 'Roll stability: hand calculation vs. DATCOM (my part)' },
      { split: [
        'My first hand estimate was Clβ = −0.111 /rad, with dihedral doing about 69 % of the work. DATCOM said −0.201 /rad at α = 2°: the same sign, but almost twice as much.',
        'Splitting DATCOM\'s answer into wing, body and tail pieces found the missing piece: the fuselage. DATCOM credits wing–body interference with −0.143 /rad, more than the whole wing, and our method had set it to zero.'],
        fig: C('charts/t34c-clb-alpha.svg', 'Clβ against angle of attack from DATCOM: negative (stable in roll) across the range, −0.201 /rad at α = 2°.') },
      { split: [
        'Adding the wing–body term and measuring the fin from the same reference brings my estimate to −0.226 /rad, within 13 % of DATCOM.'],
        fig: C('charts/t34c-clb-compare.svg', 'Clβ at α = 2°: first hand estimate, corrected hand estimate, and DATCOM.'), flip: true },
      { fig: C('ae413-t34c-roll-stability-breakdown.png', 'Each component\'s contribution to Clβ: our hand calculation against DATCOM.'), wide: true },
      { check: [
        'The DATCOM charts are drawn straight from our output file, so they are the solver\'s numbers, not a re-plot of a report.',
        'Pitch stability is consistent: Cmα is negative about our CG.',
        'Component by component, every term of the hand calculation was checked against its DATCOM counterpart, which is what exposed the wing–body term.'] },
      { h: 'Roll control and roll damping' },
      'Stability says the airplane rolls back on its own; control says the pilot can roll it on purpose. With equal and opposite deflection the ailerons give a rolling-moment coefficient of 0.041 at full ±28°, almost linear up to about 10° and flattening after that. Roll damping is Clp = −0.453 /rad at α = 2°.',
      { figs: [
        C('charts/t34c-aileron.svg', 'Rolling moment against aileron deflection from the DATCOM ailerons case: nearly the same at all three Mach numbers.'),
        C('charts/t34c-rollrate.svg', 'Steady roll rate, worked out from the DATCOM derivatives: aileron moment balanced against roll damping, single-axis roll, no yaw coupling.')] },
      'Balancing the two gives the steady roll rate the ailerons can hold: about 64 deg/s at Mach 0.15 and 129 deg/s at Mach 0.30 at full deflection. Roll rate grows with airspeed because the damping term scales with pb/2V.',
      { table: { caption: 'Lateral-directional derivatives from DATCOM (M = 0.15, 2,000 ft, α = 2°, per radian)', head: ['Derivative', 'Value', 'Meaning'], rows: [
        ['Clβ', '−0.201', 'Dihedral effect: negative = stable in roll'],
        ['Clp', '−0.453', 'Roll damping: resists roll rate'],
        ['Clr', '+0.096', 'Roll due to yaw rate'],
        ['Cyβ', '−0.613', 'Side force due to sideslip'],
        ['Cnβ', '−0.0006', 'Weathercock stability: should be positive; here it is about zero'],
        ['Cnr', '−0.156', 'Yaw damping'],
        ['Cnp', '−0.029', 'Yaw due to roll rate (adverse when negative)']] } },
      { h: 'The rest of the airplane, from the same run' },
      { figs: [
        C('charts/t34c-cl-alpha.svg', 'Full-aircraft lift curve at three Mach numbers (2,000 ft).'),
        C('charts/t34c-buildup.svg', 'Lift build-up at M = 0.15: wing alone, then body, then horizontal tail, then the full aircraft.')] },
      { figs: [
        C('charts/t34c-polar.svg', 'Drag polar of the full aircraft.'),
        C('charts/t34c-ld.svg', 'Lift-to-drag ratio: a maximum of about 11.6 at α = 4° (M = 0.15).')] },
      { figs: [
        C('charts/t34c-cm-alpha.svg', 'Pitching moment about the CG: negative slope, so the airplane is statically stable in pitch.'),
        C('charts/t34c-flaps.svg', 'Single-slotted flaps: lift and maximum-lift increments, and the nose-down moment they add.'),
        C('charts/t34c-elevator.svg', 'Elevator effectiveness: about −0.027 per degree of ΔCm in the linear range.')] },
      { stats: [['≈ 11.6', 'Maximum L/D, α = 4°'], ['≈ 22 % c̄', 'Static margin at α = 2° (−Cmα / CLα)'], ['−0.027 /deg', 'Elevator Cm,δe'], ['+0.33', 'ΔCL with 30° of flap']] },
      { note: 'The static margin is worked out from DATCOM\'s Cmα and CLα; because DATCOM\'s Cmα varies with α, it ranges from about 21 % to 31 % of c̄ between 0° and 6°.' }
    ],
    s5: {
      worked: ['The airplane is stable in roll by both methods.', 'The component breakdown found exactly why the methods disagreed.'],
      short: ['The first pass missed the wing–body interference, the largest single term.', 'The fin contribution had been measured from a different reference than DATCOM\'s.', 'DATCOM gives Cnβ between −0.011 and +0.002 /rad across our conditions: as modeled, the airplane is directionally neutral to slightly unstable. Not my part of the project, but the result has to be explained.'],
      next: ['Include the fuselage terms from the start in any hand method for a low-wing airplane.', 'Apply the same component breakdown to Cnβ; the large body against the fin is the first suspect.', 'Check the roll-rate estimate with coupled roll-yaw dynamics instead of a single axis.']
    }
  },

  /* ------------------------------------------------------------------ P-05 */
  rocket: {
    role: 'Designed and modeled engine parts in Autodesk Inventor, with tolerances and design for manufacturing, and revised them through design reviews.',
    team: 'MOE team · ERAU Rocket Propulsion Lab',
    metric: ['2,200 lbf', 'liquid rocket engine, taken from CAD to static fire'],
    hero: P('rocket-engine-static-fire.jpg', 'The engine on its test stand during a static fire.'),
    s1: [
      { lead: 'The lab\'s MOE team was building a 2,200 lbf liquid rocket engine from concept all the way to flight-test preparation, and every part had to be something we could actually make.' },
      { req: [
        ['Thrust', '2,200 lbf', 'Engine requirement'],
        ['Manufacturability', 'Every part makeable with the shop\'s processes', 'A part that can\'t be made doesn\'t fly'],
        ['Fit', 'Tolerances that work in the assembly', 'Engine parts have to seal and align'],
        ['Process', 'Design reviews before release', 'Catch problems on paper, not on the stand']] }
    ],
    s2: [
      { decide: [
        ['CAD', 'Autodesk Inventor', 'The team\'s CAD tool for engine parts.'],
        ['Design for manufacturing', 'Tolerances and features chosen for how the part is made', 'Keeps parts buildable and the assembly consistent.'],
        ['Iteration', 'Revise after reviews and test data', 'Each review and each test fed changes back into the parts.']] }
    ],
    s3: [
      'Validation here was the engineering process itself: the parts went through design reviews, were changed based on feedback and test data, and the engine reached static fire.'
    ],
    s4: [
      'From CAD to hardware: the parts were made, assembled and fired on the test stand (photo at the top of this page). A static fire is the real test of whether the parts fit, seal and survive.'
    ],
    s5: {
      worked: ['The engine reached static fire.'],
      short: ['Parts had to change after reviews and testing; the first version is rarely the one that fires.'],
      next: ['Design for manufacturing from the first sketch: tolerances and process decide as much as the geometry.']
    }
  },

  /* ------------------------------------------------------------------ P-06 */
  ae307: {
    role: 'Ran mfoil in MATLAB and built the lift curves, drag polars, pressure plots and drag breakdown, with convergence checks.',
    team: 'Team of three · AE 307',
    metric: ['0.06°', 'gap between our zero-lift angle for the NACA 1408 (−1.10°) and thin airfoil theory (−1.04°)'],
    s1: [
      { lead: 'Compare a cambered NACA 1408 and a symmetric NACA 0008 from −5° to 10° at Re ≈ 3×10⁶, and check the results against theory.' },
      { split: ['The two airfoils have the same 8 % thickness; the only difference is 1 % of camber, placed at 40 % of the chord.', 'That small curvature of the mean line is enough to move the zero-lift angle by about a degree, which is what thin airfoil theory predicts and what the panel code has to reproduce.'],
        fig: C('charts/ae307-airfoils.svg', 'The NACA 1408 and NACA 0008, drawn from the NACA 4-digit equations; dashed: the camber line of the 1408.') },
      { req: [
        ['Airfoils', 'NACA 1408 vs. NACA 0008', 'Same thickness, 1 % camber against none'],
        ['Angles', '−5° to 10°', 'Through the linear range'],
        ['Reynolds number', '≈ 3×10⁶', 'Flight-like conditions'],
        ['Outputs', 'Lift curves, drag polars, pressure plots', 'Full picture of each airfoil']] }
    ],
    s2: [
      { decide: [
        ['Solver', 'mfoil (viscous/inviscid panel code, MATLAB)', 'Gives drag and boundary-layer effects that a pure panel code can\'t.'],
        ['Drag', 'Split into skin friction and pressure drag', 'Shows where each airfoil\'s drag comes from.'],
        ['Trust', 'Converged solutions only', 'A non-converged viscous solution can look plausible and be wrong.']] }
    ],
    s3: [
      { bc: [
        ['Reynolds number', '≈ 3×10⁶'],
        ['Angle of attack', '−5° to 10°'],
        ['Airfoils', 'NACA 1408, NACA 0008']], title: 'Simulation conditions' },
      { split: ['The pressure distribution shows the cambered airfoil carrying lift through its whole chord. Our zero-lift angle for the 1408 came out at −1.10°.'],
        fig: C('ae307-naca1408-pressure-distribution.png', 'Pressure distribution over the NACA 1408 from the panel code.') },
      { table: { caption: 'Zero-lift angle', head: ['Airfoil', 'mfoil', 'Thin airfoil theory'], rows: [
        ['NACA 1408', '−1.10°', '−1.04°'],
        ['NACA 0008', '0°', '0° (symmetric)']] } },
      { check: [
        'Thin airfoil theory as an independent reference: −1.04° for a 1 % camber line with maximum camber at 40 % chord, against our −1.10°.',
        'Every solution was checked for convergence before it was used.'] }
    ],
    s5: {
      worked: ['The zero-lift angle agrees with thin airfoil theory within 0.06°.', 'A complete comparison of a cambered and a symmetric airfoil.'],
      short: ['A panel code with a boundary-layer model, not experimental data.'],
      next: ['Compare against wind tunnel data for the same airfoils.']
    }
  },

  /* ------------------------------------------------------------------ P-07 */
  fsae: {
    role: 'Aerodynamics engineer: CFD of the car in ANSYS Fluent, pressure taps on the floor, Python data processing and the CFD validation.',
    team: 'Formula SAE team · Embry-Riddle',
    metric: ['−10 %', 'drag from the floor changes'],
    s1: [
      { lead: 'Make the car more aerodynamically efficient, and check the CFD against the real car instead of trusting it blindly.' },
      { req: [
        ['Drag', 'Lower, without giving up the floor\'s job', 'Drag costs straight-line speed and energy'],
        ['CFD', 'Validated on the real car', 'An unvalidated simulation is a guess'],
        ['Data', 'Processed the same way every time', 'Comparable runs, comparable conclusions']] }
    ],
    s2: [
      { decide: [
        ['Simulation', 'ANSYS Fluent', 'Full-car aerodynamics before changing any part.'],
        ['Validation', 'Pressure taps on the floor', 'The floor works in ground effect, which is exactly where CFD is hardest to trust.'],
        ['Processing', 'Python', 'Readings reduced and compared with the CFD the same way for every run.']] }
    ],
    s3: [
      { split: ['I worked on the car\'s aerodynamics in ANSYS Fluent, then compared the CFD with the pressures measured on the real floor.', 'The floor changes that came out of it cut drag by 10 %.'],
        fig: C('charts/fsae-drag.svg', 'Drag before and after the floor changes (before = 100).') },
      { check: ['Measured floor pressures, processed in Python, compared with the CFD.'] }
    ],
    s4: [
      { split: [
        'To measure the floor I installed pressure taps on the car floor and routed and labeled every line along the carbon surface. Labeling every line is what makes the data usable: each reading has to map to one point in the CFD.'],
        fig: P('fsae-floor-pressure-lines.jpg', 'Pressure lines routed and labeled on the car\'s carbon floor.', { tall: true }) },
      { split: [
        'The lines come together at a multi-port connector, so the readings from the whole floor can be collected in one place and processed in Python.'],
        fig: P('fsae-pressure-tap-connector.jpg', 'The multi-port connector that gathers the floor pressure lines.') }
    ],
    s5: {
      worked: ['The floor changes cut drag by 10 %.', 'The CFD was checked against measured floor pressures.'],
      short: [],
      next: []
    }
  }
};

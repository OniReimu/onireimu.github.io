# Decisions

- **Deliverable:** loop — 8 s seamless loop for a homepage banner; MP4 (pre-upscaled 2x) + poster PNG.
- **Budget:** 90 min (skill default; the user named none).
- **Frame:** 496x135 (first 480x135; widened so 2x = 992 px covers the site's 985 px text column). Smallest thing that must read: the maintenance unit, 21 px tall (16 % of the
  short side). Shown at 2x (960x270) in a 985 px column, at 1x centre-cropped to 360 px on phones, so every subject
  sits inside x 0.20–0.80. Locked camera, side view.
- **Input:** words only. Subject: "the last nodes" — after people are gone, a relay station still runs; beacons on
  the dead skyline still blink in sequence; one small maintenance unit keeps a terminal alive. Blue hour.
- **Planes:** sky (L 14–40, lightest band at the horizon) · far skyline (L 22–34, haze 0.6) · mid ruins (L 14–28,
  haze 0.3) · play: ground, station, terminal, unit (L 8–60; holds the lightest light: the terminal) · fore foliage
  ink (L 3–8; the darkest dark), 14 % of the frame, 2 tones.
- **Shapes:** skyline (full width, tops y .30–.58) · mid tower L (x .06–.20) · mid block + overpass R (x .70–1) ·
  ground (y .80–1) · rubble heap (x .05–.30) · station (x .50–.70, y .50–.81) · mast + dish (x .60–.66, y .14–.50)
  · roof growth · door · terminal (x .40–.445) · unit (x .34–.385, y .65–.81) · fore clumps L / R. Edges chipped on
  ruins, scalloped on growth. Skyline towers and fore clumps recur: varied per instance.
- **Forms:** skyline relief (2–3 flat values) · mid ruins flat + panels · ground plane pitch 60 to a horizon ·
  station flat with panel joints · dish dome · mast flat lattice · rubble relief · unit round (cylinder + sphere).
- **Materials:** concrete (panels, cell .09, matte) · ground moss (clumps, cell .04) · rubble (cells .05) · growth
  (clumps .035, translucent to the back light) · metal dish (gloss) · fore ink unlit.
- **Light:** key behind the scene, from the upper left (azimuth 150, elevation 18), afterglow 0xffcf9a at 0.8: rim
  on tops and left edges, fronts in shade. Fill near 0.36, far 0.5. Haze 0x35566a, 0.2 → 0.6. Lamps: terminal
  screen (cyan 0x6fd3cf, r 0.38) lands on the unit and the ground; door lamp (amber 0xf0b765, r 0.42) lands on the
  station wall and ground. Beacons on the skyline: tiny, unlit marks that blink.
- **Motion:** T = 8 s. sky: none (under the 8 % rule it is still; clouds static) · far: 4 beacons blink in sequence,
  one pass per 4 s · mid: none beyond haze (tested for boil) · play: roof growth sways in the wind (amp 2 px),
  terminal text wipes line by line over 8 s and resets at the seam, unit head tilts 2 px every 4 s, eye blinks ·
  fore: both clumps sway in the same wind (amp 3 px).
- **Palette:** navy-teal ramp (sky, ruins), concrete grey-green ramp, moss ramp, ink; accents cyan (terminal, eye,
  beacons) and amber (door lamp) only: under 1 % of the frame together.
- **Sound:** none.
- **Anchor:** none
- **Regions to check:** station wall (concrete panels, lit by the door lamp at its foot) · ground (moss, receding)
  · skyline (2–3 flat values, hazed) · rubble (irregular mass, rim-lit top) · unit (reads as a small machine at 1x).
- **Out of scope:** no characters, emblems or layouts from any existing game; no sound; no scrolling.

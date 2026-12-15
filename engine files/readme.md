# Lunar Vista: Sun and Earth visibility at the lunar south pole

NASA Space Apps Challenge 2026. A tool for comparing candidate landing sites and dates by
**when the Sun (power) and Earth (direct-to-Earth communication) are above the real terrain
horizon**. A Python engine does the physics and writes `sites.json`; the web app reads it and
computes every metric in the browser for any date range, site and mast height.

## How it works

1. **Positions.** Sun and Earth positions relative to the Moon come from the JPL DE440 ephemeris
   (SPICE, via SpiceyPy), with light-time and stellar-aberration correction (`LT+S`), rotated into
   the Moon-fixed frame `MOON_ME_DE440_ME421` with NASA's DE440 lunar orientation kernel.
2. **Local sky.** Each site gets a local east/north/up frame; positions become azimuth and elevation.
3. **Terrain horizon.** From 5 m LOLA elevation tiles (NASA PGDA), rays are cast over 360 azimuths;
   the highest terrain angle in each direction is the horizon, including lunar curvature.
4. **Visibility.** The Sun or Earth is visible when it is above the horizon at its azimuth. The Sun
   (about 0.27 deg radius) and Earth (about 0.95 deg radius) are treated as disks: we report
   "centre" visible and "any part" visible.
5. **Metrics.** Percent visible, longest darkness, longest continuous sunlight, and dated Earth windows,
   for observer heights of 2, 5, 10 and 20 m above the ground.

## Data and kernels

| Item | File | Source |
|---|---|---|
| Planetary ephemeris | `de440s.bsp` | NASA NAIF |
| Leap seconds | `naif0012.tls` | NASA NAIF |
| Lunar orientation | `moon_pa_de440_200625.bpc` | NASA NAIF |
| Lunar frame definitions | `moon_de440_200625.tf` (frame `MOON_ME_DE440_ME421`) | NASA NAIF |
| Terrain | `SiteNN_final_adj_5mpp_surf.tif` for Sites 01, 04, 06, 07, 11, 20, 23 | NASA PGDA, LRO/LOLA (Barker et al.) |

Period computed: 2026-11-15 for 730 days, every 2 hours. The terrain tiles are registered in the
DE421 Mean Earth frame; `MOON_ME_DE440_ME421` is the DE440 frame built to match it.

## Validation log

Status key: PASS = matches the expectation, OPEN = not yet resolved or not yet run.

| # | Check | Expected | Observed | Status |
|---|---|---|---|---|
| V1 | Kernel and time pipeline | Earth 356,000 to 407,000 km from the Moon; Sun about 147 to 152 million km | 2026-11-01: Earth 369,977 km, Sun 148.6 million km | PASS |
| V2 | Sun elevation range vs distance from the pole | About 1.54 deg (Moon axis tilt) + angular offset from the pole | Site 0.10 deg off pole: 1.37 to 1.66 deg. 0.22 deg off: -1.75 to +1.75 (expected 1.76). 0.47 deg off: -2.0 to +1.99 (expected 2.01). Site 07, 1.19 deg off: minimum -2.74 (expected -2.73) | PASS |
| V3 | Earth elevation range from libration | Roughly plus/minus 6.7 deg (latitude libration) | Site 04: -7.31 to +6.38 deg; example site: -6.87 to +6.19 deg | PASS (consistent, not a fit) |
| V4 | Sun's slow annual cycle | Elevation crosses zero about every 173 days (346-day cycle) | Crossings near day 100 and day 280 in the year plot; Earth cycles about every 27 days | PASS (read from the plot, not a numerical fit) |
| V5 | Local east/north/up frame | Orthonormal, right-handed, correct azimuths, works exactly at the pole | 4 unit tests | PASS |
| V6 | Horizon algorithm on synthetic terrain | Wall at known distance and height gives atan(height/distance) | Within 0.4 deg at two longitudes (checks map orientation); flat ground never above 0; an 800 m ridge 20 km away gives 1.97 deg vs 1.96 expected | PASS |
| V7 | Browser engine vs Python engine | Same numbers | On the real `sites.json`: Site 04 (2 m) Sun 95.08 vs 95.1 %, Earth 57.33 vs 57.32 %, longest dark 50 vs 50 h. Site 11 (5 m) 94.54 vs 94.54 %. Site 23 (2 m) 67.44 vs 67.43 %. Differences come from storing angles to 0.01 deg and 2 h sampling | PASS |
| V8 | Skyfield cross-check (`skyfield_check.py`) | Elevation within 0.02 deg; azimuth within 0.10 deg | Sites 04 and 23, 1,460 samples over 365 days: Sun and Earth azimuth and elevation agree to better than 0.00001 deg (PASS printed). Negative control (Moon rotation switched off): elevation errors of 22 to 27 deg and azimuth errors up to 180 deg, so the test can fail. Scope: both programs read the same kernels and share the final azimuth/elevation arithmetic (unit-tested), so this validates the SPICE pipeline (frames, time, light-time, aberration), not the kernels themselves | PASS |
| V9 | Comparison with published illumination | Mazarico et al. (2011): a point near the Shackleton rim is sunlit continuously for about 240 days per year | At 5 m: longest continuous sunlight 177 to 264 days at Sites 01, 04, 11 (table below). Same order, but our points are not their points | PASS (rough) |
| V10 | Published site ranking | Barker et al.: Site 01 has the longest continuous illumination at 5 m | Not reproduced: Site 07 is always lit, then Sites 11 and 01 | OPEN |
| V11 | Site 07 is lit 100% of 730 days | No published site is continuously lit for years | Likely a tile-cutoff artifact (see limits). `far_field.py` is written and tested on synthetic terrain | OPEN: **TODO: run it and record the result** |

### Illumination at 5 m mast, 730 days (point Sun / disk)

| Site | Name | Sun lit, centre (%) | Longest continuous sunlight, centre / any part (days) | Longest darkness, any part (h) |
|---|---|---|---|---|
| 01 | Connecting ridge | 96.0 | 206 / 264 | 86 |
| 04 | Shackleton rim | 96.6 | 177 / 232 | 50 |
| 06 | Nobile rim 1 | 72.9 | 25 / 25 | 290 |
| 07 | Peak near Shackleton | 100.0 | 730 / 730 | 0 (suspect, see V11) |
| 11 | de Gerlache rim | 94.5 | 235 / 262 | 120 |
| 20 | Leibnitz beta plateau | 80.1 | 87 / 116 | 240 |
| 23 | Malapert massif | 75.8 | 114 / 116 | 306 |

### Sensitivity results worth knowing

- **Mast height (Site 04, 1 year):** Sun lit (centre) 85.8, 95.1, 96.8, 97.2 % at 0, 2, 10, 20 m. Earth visible
  (centre) 51.2, 54.3, 65.9, 70.4 %. A 2 m mast gains about 9 points of sunlight here, and a taller mast
  mainly helps communication.
- **Window length:** Earth visibility at Site 04 (2 m) is 54.3 % over one year and 57.3 % over two. The
  Sun's value is the same (95.1 %). Earth numbers need multi-year averaging before they are quoted.
- **Disk vs point:** counting any part of the Sun's disk instead of its centre adds about 1 to 5 points.

## Known limits (please read before quoting any number)

1. **Terrain stops at the tile edge.** Each tile is 16 km wide, so a ray sees only about 6 to 9 km. Ridges
   farther away are missed, which can only make results look better than reality. Site 07 (1.2 deg from the
   pole) is the clearest suspect. The mosaic far-field test (`far_field.py`) covers only Sites 01, 04, 07 and
   11; Sites 06, 20 and 23 stay tile-limited.
2. **Sites are not vetted landing sites.** Each site is the highest interior pixel of its tile (edge pixels
   excluded). It may not be the location studied in the literature, even where the tile has the same name.
3. **Elevation error is not propagated.** The tiles come with error maps (`*_toterr.tif`) and published
   uncertainties of about 0.3 to 0.5 m RMS. Because a 2 m change in mast height moves Site 04 by about 9
   points, treat each percentage as having a band we have not yet measured.
4. **Sampling.** Positions are every 2 hours, so longest-dark and longest-lit durations are multiples of 2 h
   and brief events are missed. Angles are stored to 0.01 deg.
5. **Time span.** Two years, not the 18.6-year lunar precession cycle used for published averages.
6. **Disk handling.** The horizon is read at the disk centre's azimuth, not across the disk's width.
7. **Not modelled:** scattered light or earthshine, Earth passing in front of the Sun (eclipses), radiation
   storms, micrometeoroids, thermal conditions, and Earth's atmosphere.
8. **Reference sphere.** Heights use a 1,737.4 km sphere to match the tiles.
9. **3D view is for orientation.** Terrain there is resampled to 50 m cells, so narrow summits are smoothed;
   the Sun and Earth markers are drawn at fixed distances (only direction is to scale). All reported numbers
   come from the 5 m data.

## Reproduce

```
pip install numpy spiceypy rasterio pyproj affine skyfield pytest matplotlib
python -m pytest tests                  # 12 tests, no kernels needed
python examples/skyfield_check.py       # independent cross-check (V8)
python examples/export_sites.py         # writes data/sites.json
python examples/export_terrain.py       # writes data/terrain/ for the 3D view
python examples/far_field.py            # far-field test with the PGDA 87-90S mosaic (V11)
```
Put `sites.json` and the `terrain/` folder in the web app's `public/` folder, then `npm run dev`.

## Sources

- NASA NAIF/JPL SPICE kernels (DE440 ephemeris and lunar orientation).
- NASA PGDA, "High-Resolution LOLA Topography for Lunar South Pole Sites" and the South Pole LOLA DEM
  Mosaic (M. Barker et al.), https://pgda.gsfc.nasa.gov/products/78 and /products/81.
- Mazarico, E. et al. (2011), "Illumination conditions of the lunar polar regions using LOLA topography", Icarus.
# 🌑 Lunar Vista

**Compare lunar south pole landing sites by Sun and Earth visibility: when you can generate power, and when you can talk to Earth.**

Built for the **2026 NASA Space Apps Challenge**.

[🚀 Live demo](YOUR_NETLIFY_LINK) · [🎥 Demo video](YOUR_VIDEO_LINK) · [📄 Submission page](YOUR_SPACE_APPS_LINK)
<img width="1896" height="858" alt="image" src="https://github.com/user-attachments/assets/05eb5289-c1a0-4ed6-ad2c-5c8b41025f0c" />


---

## Table of contents

1. [The problem](#the-problem)
2. [What Lunar Vista does](#what-lunar-vista-does)
3. [Features](#features)
4. [How it works](#how-it-works)
5. [Data sources](#data-sources)
6. [Tech stack](#tech-stack)
7. [Project structure](#project-structure)
8. [Getting started](#getting-started)
9. [Validation](#validation)
10. [Known limitations and open items](#known-limitations-and-open-items)
11. [Roadmap](#roadmap)
12. [Team](#team)
13. [Acknowledgements](#acknowledgements)
14. [License](#license)

---

## The problem

The Moon's south pole is one of the most important targets for future crewed and robotic missions. It also has some of the hardest terrain to plan around:

- The Sun sits very low on the horizon, so shadows are long and sunlight is intermittent.
- Mountains and crater rims can block the Sun, and they can block the line of sight to Earth too.
- A site that looks good on a map may have long power blackouts or weeks without a direct communication link.

Mission planners need a fast way to answer two questions for any candidate site:

1. **When does this site receive sunlight for power generation?**
2. **When does this site have a direct line of sight to Earth for communication?**

## What Lunar Vista does

Lunar Vista computes the **Sun and Earth elevation angles** above the local horizon for a given south pole site over a full year, accounts for the surrounding terrain, and presents the results as interactive plots and a 3D view. Multiple sites can be compared side by side, so the trade-offs between power and communications are visible at a glance.

## Features

- 📈 **Year-long Sun and Earth elevation curves** for each site
- 🔀 **Side-by-side landing-site comparison** (power windows vs. direct-to-Earth comms windows)
- 🧊 **3D view** of the terrain and the Sun/Earth geometry
- 📊 **Uncertainty bands** on visibility estimates, so results are not presented as falsely exact
- ⚡ **Power-generation windows:** periods when the Sun is above the local horizon
- 📡 **Direct-to-Earth communication windows:** periods when Earth is above the local horizon
- 🌐 Deployed as a web app, so no installation is needed to explore results

## How it works

```
 SPICE kernels ──► Sun & Earth positions ──► Moon-fixed frame ──► Local elevation angles
 (ephemeris,        relative to the Moon       (MOON_ME_DE440_ME421)   at a site, over 1 year
  orientation,
  frame defs)                                                              │
                                                                           ▼
 Terrain data (PGDA) ──► Local horizon profile ──────────────► Visibility windows
                                                               (power / comms) + uncertainty
                                                                           │
                                                                           ▼
                                                               Web app: plots, comparison, 3D
```

1. **Ephemerides.** Using NASA's SPICE toolkit (through SpiceyPy), the pipeline loads planetary ephemerides to get the positions of the Sun and Earth relative to the Moon over time.
2. **Lunar frame.** Positions are rotated into the Moon-fixed frame `MOON_ME_DE440_ME421`, so they can be expressed relative to a surface location.
3. **Elevation angles.** For each site, the Sun and Earth elevation angles above the local horizon are computed across a full year.
4. **Terrain.** Terrain files from the PGDA (Planetary Geodesy Data Archive) provide the surrounding topography. This is used to check whether the Sun or Earth is actually visible, not just above the mathematical horizon.
5. **Windows and uncertainty.** Time spans of visibility are extracted, and uncertainty bands are attached to reflect input data limits.
6. **Visualization.** Results are served to a web app with interactive plots, site comparison, and a 3D view.

## Data sources

| Data | Used for | Source |
|---|---|---|
| `de440s` planetary ephemeris | Sun and Earth positions | NASA JPL / NAIF SPICE |
| `moon_pa_de440_200625.bpc` | Lunar orientation (principal axis) | NASA JPL / NAIF SPICE |
| `moon_de440_200625.tf` | Lunar frame definitions | NASA JPL / NAIF SPICE |
| PGDA site terrain files | Local terrain and horizon for validation sites | PGDA (Planetary Geodesy Data Archive) |

> The SPICE kernels and terrain files are large, so they are **not** committed to this repository. See [Getting started](#getting-started) for how to download them.

## Tech stack

- **Python** with **[SpiceyPy](https://github.com/AndrewAnnex/SpiceyPy)** (SPICE toolkit wrapper) for the computation pipeline
- **[ADD: NumPy / matplotlib / etc.]** for data processing
- **[ADD: your frontend framework and charting/3D library]** for the web app
- **Netlify** for deployment

## Project structure

```
.
├── data/                  # SPICE kernels and terrain files (not tracked in Git)
├── webApp/
│   └── Lunar-Vista/       # Web application source
├── scripts folder/
    └── export_sites.py
├── README.md
└── LICENSE
```

## Getting started

### Prerequisites

- Python 3.10+ (or your version)
- Node.js 18+
- Git

### 1. Clone the repository

```bash
git clone (https://github.com/Avirajengg/LunarVista.git)
cd LunarVista
```

### 2. Download the data

Create a `data/` folder and place the following files in it.

**SPICE kernels** from the [NAIF generic kernels archive](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/):

- `de440s.bsp`
- `moon_pa_de440_200625.bpc`
- `moon_de440_200625.tf`
- A leapseconds kernel (`naif*.tls`)

**Terrain files** for the validation sites from the [PGDA](https://pgda.gsfc.nasa.gov/) (see the site list in [Validation](#validation)).


### 3. Install dependencies

```bash
pip install spiceypy numpy matplotlib rasterio pyproj
```

### 4. Run the pipeline

```bash
python export_sites.py
```

This produces the elevation and visibility results used by the web app.

### 5. Run the web app locally

```bash
cd webApp/Lunar-Vista
npm install
npm run dev
```

Then open the local URL printed in the terminal.

## Validation

Results were checked against terrain data for a set of validation sites downloaded from the PGDA. The goal is to confirm that:

- Sun and Earth elevation curves behave as expected for known south pole geometry
- Terrain-based horizons produce physically sensible visibility windows
- Results are consistent with **published landing-site rankings** (comparison in progress, see below)

## Known limitations and open items

Being upfront about the gaps:

- **Far-field horizon check for Site 07** is not complete. The terrain mosaic needed was too large to download in the hackathon window, so distant terrain beyond the local file may be missing from that site's horizon.
- **Comparison with published rankings** has not been finished yet.
- Uncertainty bands reflect input data limits and do not capture every possible error source.
- Results are intended for **comparison and planning insight**, not as a replacement for mission-grade analysis.

## Roadmap

- [ ] Complete the far-field terrain check for Site 07
- [ ] Finish the comparison against published site rankings
- [ ] Add more candidate sites
- [ ] Automate data download and setup
- [ ] Add export of results (CSV / plots)
- [ ] Improve performance for larger terrain datasets
- [ ] Add tests for the pipeline

## Acknowledgements

- **NASA Space Apps Challenge** for the challenge and the open data
- **NASA JPL / NAIF** for the SPICE toolkit and kernels
- **PGDA** for planetary terrain data
- **SpiceyPy** maintainers for the Python wrapper

> Data from NASA and its partners remains subject to its own terms of use.

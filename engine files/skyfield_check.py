"""
Independent cross-check: SPICE (SpiceyPy) versus Skyfield.

Both read the SAME NASA kernels (DE440 ephemeris, DE440 lunar orientation, DE440 frame
kernel), but with different software: Skyfield computes the Sun/Earth directions and the
Moon-fixed rotation itself. Only the final azimuth/elevation arithmetic is shared, and
that is covered by unit tests. A disagreement therefore points at a frame, time or
orientation mistake in the SPICE pipeline.

Needs:  pip install skyfield     and the kernels already in data/
Run:    python skyfield_check.py [site ids ...]       (default: 04 23)
        python skyfield_check.py --control           (negative control: must report CHECK)
Expect: elevation differences well under 0.02 deg. Sun AZIMUTH can differ by up to about
        0.08 deg if the two codes evaluate the Moon's orientation at slightly different
        epochs (the Sun's light time is about 500 s and the Moon turns 0.15 deg per
        1000 s); that has almost no effect on elevation at these sites.
"""
import json
import os
import sys
from datetime import datetime, timedelta, timezone

import numpy as np
import spiceypy as spice
from skyfield.api import Loader, PlanetaryConstants
from skyfield.functions import mxv

HERE = os.path.dirname(os.path.abspath(__file__))
for p in (HERE, os.path.join(HERE, "..", "src")):
    sys.path.insert(0, p)
import ephemeris as eph

START, DAYS, STEP_H = "2026-11-15T00:00:00", 365, 6.0
EL_TOL, AZ_TOL = 0.02, 0.10          # degrees
CONTROL = "--control" in sys.argv


def main(ids):
    paths = eph.resolve_kernels()
    folder = os.path.dirname(paths[1])
    names = {k: os.path.basename(p) for k, p in zip(("lsk", "bsp", "bpc", "tf"), paths)}
    eph.load_kernels()

    load = Loader(folder, verbose=False)
    ts = load.timescale()
    de = load(names["bsp"])
    pc = PlanetaryConstants()
    pc.read_text(load(names["tf"]))
    pc.read_binary(load(names["bpc"]))
    n = int(DAYS * 24 / STEP_H)
    d0 = datetime.fromisoformat(START).replace(tzinfo=timezone.utc)
    t = ts.from_datetimes([d0 + timedelta(hours=STEP_H * k) for k in range(n)])
    ets = spice.str2et(START) + np.arange(n) * STEP_H * 3600.0     # no leap second in range
    # The DE440 lunar orientation file has several segments by date range, and Skyfield's
    # default lookup keeps only the LAST one (2426-2650). Pick the segment that covers our dates.
    code = pc._get_assignment("FRAME_" + eph.MOON_FRAME)
    frame = pc.build_frame(code)
    tmin, tmax = float(t.tdb.min()), float(t.tdb.max())
    for seg in pc._segment_list:
        if seg.body == frame._segment.body and seg.initial_jd <= tmin and tmax <= seg.final_jd:
            frame = pc.build_frame(code, _segment=seg)
            break
    else:
        raise RuntimeError("no lunar orientation segment covers these dates")
    R = frame.rotation_at(t)                                       # ICRF -> Moon-fixed, 3x3xN
    if CONTROL:     # negative control: skip the Moon's rotation; the check MUST then fail
        R = np.broadcast_to(np.eye(3)[:, :, None], R.shape)
        print("NEGATIVE CONTROL: Moon rotation switched off, expect CHECK below")

    moon = de["moon"]
    sky = {}
    for body in ("sun", "earth"):
        app = moon.at(t).observe(de[body]).apparent()
        sky[body] = mxv(R, app.position.km)                        # 3 x N, Moon-fixed, km

    sites = {s["id"]: s for s in json.load(open(os.path.join(os.path.dirname(paths[1]), "sites.json")))["sites"]} \
        if os.path.exists(os.path.join(os.path.dirname(paths[1]), "sites.json")) else {}
    fallback = {"04": (-89.7804, 203.803, 1739.1)}
    ok = True
    for sid in ids:
        if sid in sites:
            lat, lon, elev = sites[sid]["lat"], sites[sid]["lon"], sites[sid]["elev_m"] + 2.0
        elif sid in fallback:
            lat, lon, elev = fallback[sid]; elev += 2.0
        else:
            print(f"Site {sid}: not in sites.json, skipped"); continue
        east, north, up = eph.local_frame(lat, lon)
        site = eph.site_vector(lat, lon, elev)
        print(f"\nSite {sid}: lat {lat:.4f} lon {lon:.3f} height {elev:.1f} m, {n} samples over {DAYS} days")
        for body, key in (("sun", "SUN"), ("earth", "EARTH")):
            az_s, el_s = eph.vector_to_azel((sky[body].T - site), east, north, up)
            az_p, el_p = eph.body_azel(key, lat, lon, elev, ets)
            d_el = np.abs(el_s - el_p)
            d_az = np.abs((az_s - az_p + 180.0) % 360.0 - 180.0)
            good = d_el.max() < EL_TOL and d_az.max() < AZ_TOL
            ok &= good
            print(f"  {body:5s} elevation: max diff {d_el.max():.5f} deg, mean {d_el.mean():.5f} | "
                  f"azimuth: max diff {d_az.max():.5f} deg, mean {d_az.mean():.5f} -> {'PASS' if good else 'CHECK'}")
    print("\nOVERALL:", "PASS" if ok else "CHECK THE LINES MARKED CHECK")


if __name__ == "__main__":
    main([a for a in sys.argv[1:] if not a.startswith("--")] or ["04", "23"])
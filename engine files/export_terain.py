"""
Export a small terrain grid per site for the 3D view (50 m cells from the 5 m tiles).
Reads data/sites.json (for each site's location) and every *_surf.tif under data/.
Writes data/terrain/site<ID>.json  ->  copy that folder to the web app's public/terrain/.

Run:  python export_terrain.py [data_dir]
"""
import base64, glob, json, os, re, sys
import numpy as np
import rasterio
from pyproj import CRS, Transformer
from rasterio.enums import Resampling

FACTOR = 10          # 5 m pixels -> 50 m cells


def export_tile(path, site, out_dir):
    with rasterio.open(path) as ds:
        rows, cols = ds.height // FACTOR, ds.width // FACTOR
        z = ds.read(1, out_shape=(rows, cols), resampling=Resampling.average).astype("float64")
        if ds.nodata is not None:
            z[z == ds.nodata] = np.nan
        z = np.where(np.isfinite(z), z, np.nanmin(z))
        left, top, right, bottom = ds.bounds.left, ds.bounds.top, ds.bounds.right, ds.bounds.bottom
        crs = CRS.from_wkt(ds.crs.to_wkt())
        sx, sy = Transformer.from_crs(crs.geodetic_crs, crs, always_xy=True).transform(site["lon"], site["lat"])
    zmin, zmax = float(z.min()), float(z.max())
    scale = min(10.0, 32000.0 / max(zmax - zmin, 1.0))          # steps per metre, fits int16
    q = np.round((z - zmin) * scale).astype("<i2")
    out = {"n_rows": rows, "n_cols": cols, "cell_x": (right - left) / cols, "cell_y": (top - bottom) / rows,
           "left": left, "top": top, "site_x": sx, "site_y": sy, "site_z": site["elev_m"],
           "zmin": zmin, "scale": scale, "data": base64.b64encode(q.tobytes()).decode()}
    os.makedirs(out_dir, exist_ok=True)
    fn = os.path.join(out_dir, f"site{site['id']}.json")
    json.dump(out, open(fn, "w"), separators=(",", ":"))
    return fn, os.path.getsize(fn)


def main(data_dir):
    sites = {s["id"]: s for s in json.load(open(os.path.join(data_dir, "sites.json")))["sites"]}
    for path in sorted(glob.glob(os.path.join(data_dir, "**", "*_surf.tif"), recursive=True)):
        base = os.path.basename(path)
        m = re.search(r"[Ss]ite(\d+)", base)
        sid = m.group(1) if m else base.split("_")[0]
        if sid not in sites:
            print("skip (not in sites.json):", base); continue
        fn, size = export_tile(path, sites[sid], os.path.join(data_dir, "terrain"))
        print(f"Site {sid}: {fn} ({size / 1e3:.0f} kB)")


if __name__ == "__main__":
    here = os.path.dirname(os.path.abspath(__file__))
    main(sys.argv[1] if len(sys.argv) > 1 else next(d for d in (os.path.join(here, "data"), os.path.join(here, "..", "data")) if os.path.isdir(d)))
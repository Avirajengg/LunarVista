/** Horizontal unit direction in the 3D scene for a compass azimuth at a site on the south polar map.
 *  Scene axes: X = map x (easting), Z = -map y (northing), Y = up. East at longitude lon is
 *  (cos lon, -sin lon) and north is (sin lon, cos lon) in map coordinates. */
export function sceneDir(azDeg: number, lonDeg: number): [number, number] {
  const a = (azDeg * Math.PI) / 180, l = (lonDeg * Math.PI) / 180
  const mx = Math.cos(a) * Math.sin(l) + Math.sin(a) * Math.cos(l)    // map x
  const my = Math.cos(a) * Math.cos(l) - Math.sin(a) * Math.sin(l)    // map y
  return [mx, -my]
}
/** Scene position of a body at azimuth/elevation, `dist` metres from the site. */
export function skyPos(azDeg: number, elDeg: number, lonDeg: number, dist: number): [number, number, number] {
  const [x, z] = sceneDir(azDeg, lonDeg), e = (elDeg * Math.PI) / 180
  return [x * Math.cos(e) * dist, Math.sin(e) * dist, z * Math.cos(e) * dist]
}
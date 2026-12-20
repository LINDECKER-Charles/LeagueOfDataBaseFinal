// Audience beacons are never sent to a real site, whatever robots.txt says: a render check
// must not count as a visit. `/u/` is the Umami prefix, `/api/analytics/view` the in-house
// page-view beacon.
export const BEACON_PATHS = Object.freeze(['/u/', '/api/analytics/view']);

export const isBeacon = (pathname) =>
  BEACON_PATHS.some((beacon) =>
    beacon.endsWith('/') ? pathname.startsWith(beacon) : pathname === beacon);

/* ---------------------------------------------------------------- Golden hours and Relax for the lights of a room
 * A room whose Home Assistant area has a script named "… Daylight" gets it for its lights: switching a light on runs the
 * script, and a tap on a light that is on offers Off, Golden hours (the script again) and Relax (the area's scene
 * "… Relax", if there is one). The light's own area counts, not the room it is drawn in. Rooms without such a script
 * keep the plain on / off, `light_scenes: false` switches this off. */
const DAYLIGHT_RE = /(^|\s)daylight$/i, RELAX_RE = /(^|\s)relax$/i;
const areaOfEntity = (h, id) => { const r = h.entities?.[id]; return r?.area_id || h.devices?.[r?.device_id]?.area_id || null; };
/* the area of a light; a fixture or group without its own has the one of its first bulb */
function lightArea(h, id) {
  const own = areaOfEntity(h, id);
  if (own) return own;
  const m = h.states?.[id]?.attributes?.entity_id;
  return Array.isArray(m) && m.length ? areaOfEntity(h, m[0]) : null;
}
/* { area, golden: script, relax: scene | null } for a light, or null */
function lightScenesFor(cfg, h, id) {
  if (cfg?.light_scenes === false || !h?.entities || !h.states) return null;
  const area = lightArea(h, id);
  if (!area) return null;
  const find = (dom, re) => Object.keys(h.entities).sort().find((x) => domainOf(x) === dom && areaOfEntity(h, x) === area
    && h.states[x] && h.states[x].state !== 'unavailable' && re.test(String(h.states[x].attributes?.friendly_name || '').trim()));
  const golden = find('script', DAYLIGHT_RE);
  return golden ? { area, golden, relax: find('scene', RELAX_RE) || null } : null;
}

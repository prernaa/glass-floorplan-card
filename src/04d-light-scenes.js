/* ---------------------------------------------------------------- Golden hours and Relax for the lights of a room
 * A room whose Home Assistant area has a script named "… Daylight" gets two buttons in its pop-up for all its lights:
 * Golden hours (the script) and Relax (the area's scene "… Relax", if there is one). A tap on a light switches only that
 * light; the action hue_golden_hours.turn_on, where installed, brings it on at its present Golden hours level and colour.
 * The light's own area counts, not the room it is drawn in. `light_scenes: false` switches this off. */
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
  const sc = areaScenes(cfg, h, lightArea(h, id));
  return sc && inScenes(h, id, sc) ? sc : null;
}
/* A light of another brand than the Relax scene (a Govee strip in a Hue room) is not in these scenes: it keeps plain on / off */
function inScenes(h, id, sc) {
  const bulb = h.entities[id] ? id : [].concat(h.states[id]?.attributes?.entity_id ?? [])[0];
  const a = h.entities[bulb]?.platform, b = h.entities[sc.relax]?.platform;
  return !a || !b || b === 'homeassistant' || a === b;
}
/* the same for an area: the buttons in a room's pop-up */
function areaScenes(cfg, h, area) {
  if (cfg?.light_scenes === false || !area || !h?.entities || !h.states) return null;
  const find = (dom, re) => Object.keys(h.entities).sort().find((x) => domainOf(x) === dom && areaOfEntity(h, x) === area
    && h.states[x] && h.states[x].state !== 'unavailable' && re.test(String(h.states[x].attributes?.friendly_name || '').trim()));
  const golden = find('script', DAYLIGHT_RE);
  return golden ? { area, golden, relax: find('scene', RELAX_RE) || null } : null;
}

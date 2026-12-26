
/* ---------------------------------------------------------------- Lights and shades that come onto the plan by themselves
 * A light or shade (cover) added to Home Assistant shows up in the room of its area without opening the editor. Only those that are on
 * none of the floors yet: whatever is placed stays as it is, and a light removed in the editor (`auto_lights_off`) stays
 * away. No groups, hidden or diagnostic lights, none labelled hidden_floor_plan. Nothing is written to the configuration – placing the light in the editor
 * fixes its position. `auto_lights: false` switches this off. */
function autoLightsFor(cfg, floorCfg, hass) {
  const h = hass;
  if (cfg?.auto_lights === false || !h?.entities || !h.states) return [];
  const rooms = (Array.isArray(floorCfg?.rooms) ? floorCfg.rooms : []).filter((r) => r?.area && normRect(r.rect));
  if (!rooms.length) return [];
  const plans = [cfg, ...(Array.isArray(cfg.floors) ? cfg.floors : [])].filter((f) => f && typeof f === 'object');
  const known = new Set();
  for (const f of plans) {
    for (const e of Array.isArray(f.entities) ? f.entities : []) {
      const id = typeof e === 'string' ? e : e?.entity;
      if (id) known.add(id);
      for (const m of fxMembers(e) || []) known.add(m);
    }
    for (const id of [].concat(f.auto_lights_off || [])) known.add(id);
  }
  const taken = (Array.isArray(floorCfg.entities) ? floorCfg.entities : []).map((e) => normPt(e?.at)).filter(Boolean);
  const out = [];
  for (const id of Object.keys(h.states).sort()) {
    if (!['light', 'cover'].includes(domainOf(id)) || isFx(id) || known.has(id)) continue;
    const st = h.states[id], reg = h.entities[id];
    // groups: Home Assistant's own list their members, Hue rooms and zones say so
    if (!reg || reg.hidden || reg.entity_category || planHidden(h, id) || st.attributes?.is_hue_group || st.attributes?.entity_id) continue;
    const area = reg.area_id || h.devices?.[reg.device_id]?.area_id;
    const room = area && rooms.find((r) => r.area === area);
    if (!room) continue;
    const at = freeSpot(normRect(room.rect), taken);
    taken.push(at);
    out.push(domainOf(id) === 'light' ? { entity: id, at, icon: guessLampIcon(id, st) } : { entity: id, at });
  }
  return out;
}
/* the configuration of one floor with those lights added (never changes the original) */
function withAutoLights(cfg, floorCfg, hass) {
  const add = autoLightsFor(cfg, floorCfg, hass);
  return add.length ? { ...floorCfg, entities: [...(Array.isArray(floorCfg.entities) ? floorCfg.entities : []), ...add] } : floorCfg;
}

/* ---------------------------------------------------------------- Fixtures: several bulbs as one lamp
 * A light with `group: [light.b, light.c]` stands for one fixture of several bulbs (a ceiling light with three bulbs …).
 * Nothing is created in Home Assistant: the card shows a virtual light `light.gfc_fixture_<first bulb>` whose state it
 * works out from the bulbs (on = any bulb on, brightness = average of the bulbs that are on, colour of the first bulb
 * that is on) and every call to it goes to the bulbs. */
const FX_PREFIX = 'light.gfc_fixture_';
const fxId = (eid) => FX_PREFIX + String(eid).split('.').pop();
const isFx = (eid) => typeof eid === 'string' && eid.startsWith(FX_PREFIX);
/* the bulbs of an entity entry, or null when it is no fixture */
function fxMembers(e) {
  if (!e || typeof e !== 'object' || typeof e.entity !== 'string' || domainOf(e.entity) !== 'light' || !Array.isArray(e.group)) return null;
  const m = [...new Set([e.entity, ...e.group.filter((x) => typeof x === 'string' && domainOf(x) === 'light')])];
  return m.length > 1 ? m : null;
}
/* all fixtures of a card (every floor): virtual id → { members, name, icon } */
function fixturesOf(cfg) {
  const out = new Map();
  const all = [...(Array.isArray(cfg?.entities) ? cfg.entities : []), ...(Array.isArray(cfg?.floors) ? cfg.floors : []).flatMap((f) => (Array.isArray(f?.entities) ? f.entities : []))];
  for (const e of all) {
    const m = fxMembers(e);
    if (m && !out.has(fxId(e.entity))) out.set(fxId(e.entity), { members: m, name: e.name || null, icon: e.icon || null });
  }
  return out;
}
function fxState(S, id, f) {
  const ms = f.members.map((m) => S[m]).filter(Boolean);
  const live = ms.filter((s) => !unavailable(s)), on = live.filter(isOn);
  const src = on[0] || live[0] || ms[0];
  const a = src?.attributes || {};
  const bri = on.map((s) => s.attributes?.brightness).filter((v) => Number.isFinite(v));
  const modes = [...new Set(live.flatMap((s) => s.attributes?.supported_color_modes || []))];
  const first = S[f.members[0]]?.attributes?.friendly_name;
  const times = ms.map((s) => s.last_changed).filter(Boolean).sort();
  const attributes = {
    ...a, entity_id: f.members, gfc_fixture: true,
    friendly_name: f.name || (first ? `${first} +${f.members.length - 1}` : id.slice(FX_PREFIX.length).replace(/_/g, ' ')),
    supported_color_modes: modes.length ? modes : a.supported_color_modes,
    brightness: on.length ? (bri.length ? Math.round(avg(bri)) : a.brightness) : null,
  };
  if (f.icon) attributes.icon = f.icon;
  const t = times[times.length - 1] || src?.last_changed;
  return { entity_id: id, state: !ms.length || !live.length ? 'unavailable' : on.length ? 'on' : 'off', attributes, last_changed: t, last_updated: t, context: src?.context };
}
/* a toggle of a fixture switches all its bulbs the same way (not each one over) */
function fxExpand(h, fx, domain, service, data, target) {
  const map = (v) => {
    const ids = [].concat(v ?? []);
    if (!ids.some(isFx)) return v;
    return [...new Set(ids.flatMap((x) => fx.get(x)?.members || [x]))];
  };
  const all = [].concat(data?.entity_id ?? [], target?.entity_id ?? []);
  if (service === 'toggle' && all.length && all.every((x) => isFx(x))) {
    service = all.some((x) => isOn(h.states[x])) ? 'turn_off' : 'turn_on';
    if (domain === 'homeassistant') domain = 'light';
  }
  if (data?.entity_id != null) data = { ...data, entity_id: map(data.entity_id) };
  if (target?.entity_id != null) target = { ...target, entity_id: map(target.entity_id) };
  return [domain, service, data, target];
}
/* hass with the fixtures in it – the real one stays in .gfcRaw (Home Assistant's own cards get that) */
function fxHass(h, fx, cache) {
  if (!h || !fx?.size) return h;
  const states = { ...h.states };
  for (const [id, f] of fx) {
    const key = f.members.map((m) => h.states[m]);
    const c = cache.get(id);
    if (c && c.f === f && c.key.every((s, i) => s === key[i])) { states[id] = c.st; continue; }
    states[id] = fxState(h.states, id, f);
    cache.set(id, { f, key, st: states[id] });
  }
  const w = Object.create(h);
  Object.defineProperty(w, 'states', { value: states, enumerable: true });
  Object.defineProperty(w, 'gfcRaw', { value: h });
  w.callService = (domain, service, data, target, ...rest) => {
    const [d, s, dt, tg] = fxExpand(w, fx, domain, service, data, target);
    return tg !== undefined ? h.callService(d, s, dt, tg, ...rest) : h.callService(d, s, dt);
  };
  return w;
}

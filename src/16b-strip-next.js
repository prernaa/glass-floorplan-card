/* ================================================================== Light strips: when an automation turns them on next
 * `schedule: { calendar, sun | time, offset, automation }` describes the automation, the card only reads. On a day the
 * calendar covers, the strip comes on at `time` or at sunset / sunrise plus `offset` minutes, with the scene named in the
 * event's description. Of overlapping events the one with the fewest days counts, then the one that starts later. */
const NEXT_DAYS = 400, NEXT_FRESH = 15 * 60e3, DAY = 864e5;
function scheduleOf(s) {
  if (!s || typeof s !== 'object' || !/^calendar\./.test(s.calendar || '')) return null;
  // (YAML reads an unquoted 16:00 as 960)
  const tm = typeof s.time === 'number' ? s.time : ((m) => (m ? +m[1] * 60 + +m[2] : null))(/^(\d{1,2}):(\d{2})/.exec(s.time || ''));
  return { calendar: s.calendar, time: tm, sun: s.sun === 'sunrise' ? 'sunrise' : 'sunset', offset: +s.offset || 0, automation: typeof s.automation === 'string' ? s.automation : null };
}
/* the clock of a time zone (the house's, wherever the phone is) → { day: 'YYYY-MM-DD', min: minutes since midnight } */
function zoneClock(ms, tz) {
  const p = {};
  new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(ms).forEach((x) => { p[x.type] = x.value; });
  return { day: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}
const addDays = (day, n) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
/* minutes since midnight on a day → ms */
function zoneTime(day, min, tz) {
  const want = Date.parse(`${day}T00:00:00Z`) + min * 60e3;
  let ms = want;
  for (let i = 0; i < 2; i++) { const c = zoneClock(ms, tz); ms += want - (Date.parse(`${c.day}T00:00:00Z`) + c.min * 60e3); }
  return ms;
}
/* sunset / sunrise of a day at a place (NOAA's equations, good to about a minute); null where the sun stays up or down */
function sunTime(day, lat, lon, rise) {
  const R = Math.PI / 180, noon = Date.parse(`${day}T12:00:00Z`) - lon * 240e3;
  let ms = noon;
  for (let i = 0; i < 3; i++) {
    const c = (ms / DAY + 2440587.5 - 2451545) / 36525, L = (280.46646 + c * (36000.76983 + c * 0.0003032)) * R, M = (357.52911 + c * (35999.05029 - 0.0001537 * c)) * R;
    const ec = 0.016708634 - c * 0.000042037, om = (125.04 - 1934.136 * c) * R, ob = (23.4392911 - 0.0130042 * c + 0.00256 * Math.cos(om)) * R;
    const lam = L + ((1.914602 - 0.004817 * c) * Math.sin(M) + 0.019993 * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M) - 0.00569 - 0.00478 * Math.sin(om)) * R;
    const dec = Math.asin(Math.sin(ob) * Math.sin(lam)), y = Math.tan(ob / 2) ** 2;
    const eq = (4 / R) * (y * Math.sin(2 * L) - 2 * ec * Math.sin(M) + 4 * ec * y * Math.sin(M) * Math.cos(2 * L) - 0.5 * y * y * Math.sin(4 * L) - 1.25 * ec * ec * Math.sin(2 * M));
    const cos = (Math.cos(90.833 * R) - Math.sin(lat * R) * Math.sin(dec)) / (Math.cos(lat * R) * Math.cos(dec));
    if (Math.abs(cos) > 1) return null;
    ms = noon - eq * 60e3 + (rise ? -1 : 1) * (Math.acos(cos) / R) * 240e3;
  }
  return ms;
}
/* the next time after `now`: { at: ms, event } or null */
function nextOn(sch, events, now, { tz, lat, lon, sun }) {
  const evs = events.map((e) => {
    const s = e.start?.date || e.start?.dateTime || e.start, n = e.end?.date || e.end?.dateTime || e.end, all = String(s).length === 10;
    return { ...e, all, s: all ? s : Date.parse(s), n: all ? n : Date.parse(n), len: Date.parse(n) - Date.parse(s) };
  }).sort((a, b) => a.len - b.len || Date.parse(b.start?.date || b.start?.dateTime || b.start) - Date.parse(a.start?.date || a.start?.dateTime || a.start));
  if (!evs.length) return null;
  const today = zoneClock(now, tz).day;
  for (let i = 0; i <= NEXT_DAYS; i++) {
    const day = addDays(today, i), own = sch.time != null ? zoneTime(day, sch.time, tz) : lat == null ? null : sunTime(day, lat, lon, sch.sun === 'sunrise');
    if (own == null) continue;
    // (Home Assistant's own next sunset, to the second)
    const ha = sch.time == null ? Date.parse(sun?.[`next_${sch.sun === 'sunrise' ? 'rising' : 'setting'}`]) : NaN, base = Math.abs(ha - own) < 6e5 ? ha : own;
    const at = base + sch.offset * 60e3;
    if (at <= now) continue;
    const d = zoneClock(at, tz).day, event = evs.find((e) => (e.all ? e.s <= d && d < e.n : e.s <= at && at < e.n));
    if (event) return { at, event };
  }
  return null;
}

Object.assign(GlassFloorplanCard.prototype, {
  /* the calendar's events, asked for again when they are old or the calendar changed */
  _schedEvents(cal) {
    const h = this._hass, C = (this._schedCal ||= {}), c = (C[cal] ||= { at: 0, stamp: null, events: null, busy: false }), st = h.states[cal];
    const stamp = st ? `${st.state} ${st.last_updated || st.last_changed}` : '';
    if (st && h.callApi && !c.busy && (Date.now() - c.at > NEXT_FRESH || c.stamp !== stamp)) {
      Object.assign(c, { busy: true, at: Date.now(), stamp });
      const q = (ms) => encodeURIComponent(new Date(ms).toISOString());
      h.callApi('GET', `calendars/${cal}?start=${q(Date.now() - DAY)}&end=${q(Date.now() + NEXT_DAYS * DAY)}`)
        // (failed: once more in a minute)
        .then((r) => { c.events = Array.isArray(r) ? r : []; }, () => { c.at = Date.now() - NEXT_FRESH + 60e3; })
        .then(() => { c.busy = false; if (this.isConnected) this._update(true); });
    }
    return c.events;
  },
  /* what a strip that is off does next, as text: { when, scene }; null = nothing to say (yet) */
  _stripNext(e) {
    const s = e.schedule, h = this._hass;
    if (!s || !h) return null;
    if (s.automation && h.states[s.automation]?.state === 'off') return { when: t('nextPaused'), scene: '' };
    const events = this._schedEvents(s.calendar);
    if (!events) return null;
    const tz = h.config?.time_zone || Intl.DateTimeFormat().resolvedOptions().timeZone, now = Date.now(), key = `${Math.floor(now / 60e3)}`;
    let c = (this._schedNext ||= new Map()).get(e.entity);
    if (!c || c.key !== key || c.events !== events || c.s !== s) {
      c = { key, events, s, hit: nextOn(s, events, now, { tz, lat: h.config?.latitude, lon: h.config?.longitude, sun: h.states['sun.sun']?.attributes }) };
      this._schedNext.set(e.entity, c);
    }
    if (!c.hit) return { when: t('nextNone'), scene: '' };
    const { at, event } = c.hit, day = zoneClock(at, tz).day, today = zoneClock(now, tz).day;
    const d = (o) => new Date(at).toLocaleString(LOCALE, { timeZone: tz, ...o }), hm = d({ hour: 'numeric', minute: '2-digit' });
    const when = day === today ? t('today') : day === addDays(today, 1) ? t('tomorrow') : day < addDays(today, 7) ? d({ weekday: 'short' }) : d({ day: 'numeric', month: 'short' });
    // a scene that is gone (or not named): the light comes on with its last one
    const sc = this._stripScenes(e), norm = (x) => String(x ?? '').replace(/\s+/g, ' ').trim(), want = norm(event.description);
    const opt = want && (!sc.options.length || sc.options.some((o) => norm(o) === want)) ? want : sc.current;
    return { at, when: `${when} ${hm}`, scene: opt ? sceneParts(opt).name : '' };
  },
});

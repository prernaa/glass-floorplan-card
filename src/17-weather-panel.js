/* ================================================================== Today's weather on the plan: now, today's high and low
 * `weather_panel: true` (or a weather entity, or { entity }) – laid over the top left corner of the plan, in every layer
 * but the full-size views (departures).
 * It takes no room: the plan is the same in every layer. A tap opens the forecast pop-up. */
const STYLES_W = `
.wxpan { position: absolute; z-index: 7; box-sizing: border-box; display: grid; justify-items: center; min-width: 50px; padding: 7px 5px 8px; border-radius: 15px; cursor: pointer; color: var(--t1); font-variant-numeric: tabular-nums; text-align: center;
  background: linear-gradient(160deg, rgba(62, 64, 76, .42), rgba(28, 29, 36, .46)); -webkit-backdrop-filter: blur(7px) saturate(140%); backdrop-filter: blur(7px) saturate(140%); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .16), 0 4px 14px rgba(0, 0, 0, .2); transition: opacity .3s ease, visibility .3s, transform var(--sp-ms) var(--sp); }
.wxpan.pressed { transform: scale(.96); }
.wxpan .wi { display: grid; font-size: 24px; }
.wxpan b { font-size: 22px; font-weight: 500; letter-spacing: -.03em; line-height: 1.1; padding-left: .1em; }
.wxpan .hl { display: grid; margin-top: 3px; font-size: 11.5px; font-weight: 600; line-height: 1.3; white-space: nowrap; }
.wxpan .hl span:last-child { color: var(--t2); }
.lt .wxpan { background: linear-gradient(160deg, rgba(255, 255, 255, .56), rgba(255, 255, 255, .4)); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .6), 0 0 0 1px rgba(0, 0, 0, .06), 0 4px 14px rgba(30, 40, 60, .12); }
/* a phone: small; the phone layout on a wide screen (a wall display, read from across the room): large */
.wxpan.sm { min-width: 46px; }
.wxpan.sm b { font-size: 17px; }
.wxpan.sm .wi { font-size: 21px; }
.wxpan.big { min-width: 82px; padding: 9px 8px 11px; border-radius: 20px; }
.wxpan.big .wi { font-size: 36px; }
.wxpan.big b { font-size: 36px; }
.wxpan.big .hl { margin-top: 4px; font-size: 20px; line-height: 1.25; }
.wxpan.away { opacity: 0; visibility: hidden; pointer-events: none; }

/* Environment: sensors are square tiles (temperature over humidity, or a value over its name), the thermostat a round dial */
.dev.val.sens > .disc, .m .dev.val.sens > .disc { border-radius: 30%; }
.dev.val.duo { --ls: calc(max(36px, calc(48 * var(--u) * var(--mk, 1))) * var(--mz, 1)); }
.m .dev.val.duo { --ls: calc(max(33px, calc(48 * var(--u) * var(--mk, 1))) * var(--mz, 1)); }
.dev.val.duo .vt, .m .dev.val.duo .vt, .dev.val.clim .vt, .m .dev.val.clim .vt { display: grid; justify-items: center; line-height: 1.12; font-size: calc(var(--ls) * .32); letter-spacing: -.02em; }
.dev.val.duo .vt b { font-weight: 700; }
.dev.val.duo .vt .hu { color: rgb(126, 190, 255); }
.dev.val .vt em { font-style: normal; font-size: .72em; font-weight: 600; letter-spacing: 0; opacity: .72; }
.lt .dev.val.duo .vt .hu { color: rgb(20, 98, 190); }
.dev.val.clim { --ls: calc(max(46px, calc(62 * var(--u) * var(--mk, 1))) * var(--mz, 1)); }
.m .dev.val.clim { --ls: calc(max(42px, calc(62 * var(--u) * var(--mk, 1))) * var(--mz, 1)); }
.dev.val.clim .vt, .m .dev.val.clim .vt { font-size: calc(var(--ls) * .29); }
.dev.val.clim > .disc, .dev.val.clim.on > .disc { background: linear-gradient(160deg, #3a3c46, #1b1c22); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .16), 0 6px 18px rgba(0, 0, 0, .4); }
.dev.val.clim .vt, .dev.val.clim.on .vt, .lt .dev.val.clim .vt { color: #fff; }
.lt .dev.val.clim > .disc, .lt .dev.val.clim.on > .disc { background: linear-gradient(160deg, #3a3c46, #1b1c22); box-shadow: 0 5px 16px rgba(30, 40, 60, .34); }
.dev .cdial { position: absolute; left: 3%; top: 3%; width: 94%; height: 94%; transform: rotate(135deg); pointer-events: none; }
.dev .cdial circle { fill: none; stroke-width: 2.6; stroke-linecap: round; }
.dev .cdial .ct { stroke: rgba(255, 255, 255, .2); }
.dev .cdial .cs { stroke: rgb(var(--c)); }
.dev .cdial .cc { stroke: #fff; stroke-width: 4; }
.dev.val.clim .act { right: 50%; bottom: -8%; transform: translateX(50%) scale(.4); width: 32%; height: 32%; }
.dev.val.clim.on .act { transform: translateX(50%); }
.dev.val.sens:not(.duo) .vt, .m .dev.val.sens:not(.duo) .vt { font-size: calc(var(--ls) * .37); }
/* leak sensors: small, quiet until there is water */
.dev.leak { --ls: calc(max(24px, calc(34 * var(--u) * var(--mk, 1))) * var(--mz, 1)); }
.m .dev.leak { --ls: calc(max(21px, calc(34 * var(--u) * var(--mk, 1))) * var(--mz, 1)); }
.lt .dev.leak.on > .disc { background: rgb(255, 92, 70); }
.dev.leak.on > .disc { animation: leak 1.1s ease-in-out infinite; }
@keyframes leak { 50% { box-shadow: 0 0 0 calc(var(--ls) * .3) rgba(255, 92, 70, .35); } }
@media (prefers-reduced-motion: reduce) { .dev.leak.on > .disc { animation: none; } }
`;

Object.assign(GlassFloorplanCard.prototype, {
  _wxPanelHtml() {
    return `<div class="wxpan" role="button" tabindex="0" aria-label="${esc(t('weatherForecast'))}"><span class="wi"></span><b></b><div class="hl"></div></div>`;
  },
  _wireWxPanel() { if (this._wxEl) { this._press(this._wxEl, () => this._openWeather(this._wxEl)); this._updWxPanel(); } },

  _wxSync() {
    this._wxEl?.classList.toggle('away', VIEW_TYPES.includes(this._layer()?.type));
  },

  _updWxPanel() {
    const el = this._wxEl, w = this._hass?.states?.[this._M?.weather];
    if (!el) return;
    const now = w && !unavailable(w) ? num({ state: w.attributes.temperature }) : null, today = new Date().toDateString();
    const td = (this._fc.daily || []).find((d) => d.temperature != null && new Date(d.datetime).toDateString() === today);
    const key = JSON.stringify([w?.state, now, td, LANG, this._wxIcon(w?.state)]);
    if (el.dataset.k === key) return;
    el.dataset.k = key;
    const deg = (v) => `${Math.round(v)}°`;
    el.querySelector('.wi').innerHTML = icon(this._wxIcon(w?.state));
    el.querySelector('b').textContent = now != null ? deg(now) : '–';
    // the temperature now may already be past the forecast
    const vals = td ? [+td.temperature, +(td.templow ?? td.temperature), ...(now != null ? [now] : [])] : [];
    el.querySelector('.hl').innerHTML = td ? `<span title="${esc(t('wxHigh'))}">${esc(t('wxHigh')[0])} ${deg(Math.max(...vals))}</span><span title="${esc(t('wxLow'))}">${esc(t('wxLow')[0])} ${deg(Math.min(...vals))}</span>` : '';
  },

  /* left, top: the corner of the rooms on screen; the tile stands a little above it */
  _wxPlace(left, top) {
    if (!this._wxEl) return;
    const wide = window.innerWidth >= 600; // a wall display or tablet, even when the card stands in a narrow column
    const k = this._m && wide ? Math.min(1, this._root.clientWidth / 560) : 1; // the tile shrinks along with the plan
    this._wxEl.classList.toggle('sm', this._m && !wide);
    this._wxEl.classList.toggle('big', this._m && wide);
    Object.assign(this._wxEl.style, { transformOrigin: '0 0', transform: k < 1 ? `scale(${k.toFixed(3)})` : '', left: `${Math.max(4, left).toFixed(1)}px`, top: `${Math.max(2, top - 14).toFixed(1)}px` });
  },
});

/* ================================================================== Today's weather on the plan: now, today's high and low
 * `weather_panel: true` (or a weather entity, or { entity }) – laid over the top left corner of the plan, level with
 * the floor buttons, in every layer but the full-size views (departures) – on phones only, not on tablets, wall displays or computers.
 * It takes no room: the plan is the same in every layer. A tap opens the forecast pop-up. */
const STYLES_W = `
.wxpan { position: absolute; z-index: 7; box-sizing: border-box; display: grid; justify-items: center; min-width: 46px; padding: 7px 5px 8px; border-radius: 15px; cursor: pointer; color: var(--t1); font-variant-numeric: tabular-nums; text-align: center;
  background: linear-gradient(160deg, rgba(62, 64, 76, .42), rgba(28, 29, 36, .46)); -webkit-backdrop-filter: blur(7px) saturate(140%); backdrop-filter: blur(7px) saturate(140%); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .16), 0 4px 14px rgba(0, 0, 0, .2); transition: opacity .3s ease, visibility .3s, transform var(--sp-ms) var(--sp); }
.wxpan.pressed { transform: scale(.96); }
.wxpan .wi { display: grid; font-size: 21px; }
.wxpan b { font-size: 17px; font-weight: 500; letter-spacing: -.03em; line-height: 1.1; padding-left: .1em; }
.wxpan.sunny .wi { --ip: rgb(255, 204, 51); color: rgb(255, 204, 51); }
.lt .wxpan.sunny .wi { --ip: rgb(245, 176, 0); color: rgb(245, 176, 0); }
.wxpan .hl { display: grid; margin-top: 3px; font-size: 11.5px; font-weight: 600; line-height: 1.3; white-space: nowrap; }
.wxpan .hl span:last-child { color: var(--t2); }
.lt .wxpan { background: linear-gradient(160deg, rgba(255, 255, 255, .56), rgba(255, 255, 255, .4)); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .6), 0 0 0 1px rgba(0, 0, 0, .06), 0 4px 14px rgba(30, 40, 60, .12); }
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
    const phone = Math.min(window.screen.width, window.screen.height) < 600;
    this._wxEl?.classList.toggle('away', !phone || VIEW_TYPES.includes(this._layer()?.type));
    this._wxPlace();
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
    el.classList.toggle('sunny', w?.state === 'sunny');
    el.querySelector('b').textContent = now != null ? deg(now) : '–';
    // the temperature now may already be past the forecast
    const vals = td ? [+td.temperature, +(td.templow ?? td.temperature), ...(now != null ? [now] : [])] : [];
    el.querySelector('.hl').innerHTML = td ? `<span title="${esc(t('wxHigh'))}">${esc(t('wxHigh')[0])} ${deg(Math.max(...vals))}</span><span title="${esc(t('wxLow'))}">${esc(t('wxLow')[0])} ${deg(Math.min(...vals))}</span>` : '';
    this._wxPlace(); // its width may have changed
  },

  /* Level with the floor buttons, over the middle of the room in the plan's top left corner (of any floor, so it stays put
   * when the floor changes). x0, pu: the plan's origin and scale on screen. The floor buttons make way where it is tight. */
  _wxPlace(x0 = this._wxAt?.[0], pu = this._wxAt?.[1]) {
    const el = this._wxEl, fls = this.$('.fls'), M = this._M;
    if (!el || pu == null) return;
    this._wxAt = [x0, pu];
    const w = el.offsetWidth, W = this._root.clientWidth, B = M.bbox;
    const col = [...M.rooms.flatMap((r) => r.parts), ...M.ghost].filter((r) => r[0] <= B[0] + 1 && r[1] <= B[1] + 1).sort((a, b) => a[2] - b[2])[0];
    const left = Math.max(4, col ? x0 + ((col[0] + col[2]) / 2) * pu - w / 2 : x0 + B[0] * pu + 6);
    Object.assign(el.style, { left: `${left.toFixed(1)}px`, top: `${fls ? fls.offsetTop : 6}px` });
    if (!fls) return;
    const fw = fls.offsetWidth, need = el.classList.contains('away') ? 0 : left + w + 6 - (W - fw) / 2;
    fls.style.left = need > 0 ? `calc(50% + ${Math.min(need, Math.max(0, (W - fw) / 2 - 6)).toFixed(1)}px)` : '';
  },
});

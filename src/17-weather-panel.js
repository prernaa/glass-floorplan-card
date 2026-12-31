/* ================================================================== Weather panel: now, today's high and low, the next days
 * `weather_panel: true` (or a weather entity, or { entity, days }) – outside the drawn plan, with the Environment layer: next to
 * the plan or below it, wherever the plan stays larger (on a phone below). The plan keeps its size and place in the other layers. A tap opens the forecast pop-up. */
const STYLES_W = `
.wxpan { position: absolute; z-index: 7; box-sizing: border-box; padding: 14px 16px; border-radius: 22px; cursor: pointer; color: var(--t1); font-variant-numeric: tabular-nums;
  background: linear-gradient(160deg, rgba(46, 46, 54, .58), rgba(22, 23, 28, .64)); box-shadow: inset 0 0 0 1px rgba(255, 255, 255, .11), inset 0 1px 0 rgba(255, 255, 255, .07), 0 10px 28px rgba(0, 0, 0, .28); transition: opacity .3s ease, visibility .3s, transform var(--sp-ms) var(--sp); }
.wxpan.pressed { transform: scale(.985); }
.wxpan .wn { display: grid; grid-template-columns: auto auto minmax(0, 1fr); align-items: center; column-gap: 10px; }
.wxpan .wn .wi { display: grid; font-size: 38px; }
.wxpan .wn .wi .ic { stroke-width: 1.6; }
.wxpan .wn > b { font-size: 40px; font-weight: 300; letter-spacing: -.04em; line-height: 1; }
.wxpan .wn .wt { min-width: 0; font-size: 13px; font-weight: 500; line-height: 1.35; color: var(--t2); }
.wxpan .wn .wt b { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; font-weight: 600; color: var(--t1); }
.wxpan .wd { min-width: 0; }
.wxpan .wd > div { display: grid; align-items: center; font-size: 14px; font-weight: 600; }
.wxpan .wd .ic { font-size: 22px; }
.wxpan .wd .di { display: grid; justify-items: center; }
.wxpan .wd small { font-size: 10px; font-weight: 600; line-height: 1; color: var(--t2); }
.wxpan .wd .lo { color: var(--t2); font-weight: 500; }
.wxpan .wd .bar { position: relative; height: 5px; border-radius: 99px; background: rgba(255, 255, 255, .1); }
.wxpan .wd .bar i { position: absolute; top: 0; bottom: 0; border-radius: 99px; background: linear-gradient(90deg, rgb(var(--c1)), rgb(var(--c2))); }
/* next to the plan: a day per row */
.wxpan.col .wd { margin-top: 10px; }
.wxpan.col .wd > div { grid-template-columns: 46px 30px 30px minmax(0, 1fr) 30px; column-gap: 8px; height: 38px; border-top: 1px solid rgba(255, 255, 255, .08); }
.wxpan.col .wd .lo, .wxpan.col .wd .hi { text-align: right; }
/* below the plan: a day per column */
.wxpan.row { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 22px; align-items: center; }
.wxpan.row .wd { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); }
.wxpan.row .wd > div { justify-items: center; align-content: start; row-gap: 3px; font-size: 13.5px; }
.wxpan.row .wd .bar { display: none; }
.wxpan.row .wd .hi { order: 1; }
.wxpan.row .wd .lo { order: 2; }
.wxpan.row.stack { display: block; }
.wxpan.row.stack .wd { margin-top: 10px; padding-top: 9px; border-top: 1px solid rgba(255, 255, 255, .08); }
.m .wxpan { padding: 11px 13px; border-radius: 18px; }
.m .wxpan .wn .wi { font-size: 32px; }
.m .wxpan .wn > b { font-size: 34px; }
.lt .wxpan { background: linear-gradient(160deg, rgba(255, 255, 255, .88), rgba(255, 255, 255, .72)); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .06), inset 0 1px 0 #fff, 0 10px 28px rgba(30, 40, 60, .12); }
.lt .wxpan .wd .bar { background: rgba(0, 0, 0, .08); }
.lt .wxpan.col .wd > div, .lt .wxpan.row.stack .wd { border-top-color: rgba(0, 0, 0, .08); }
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
    return `<div class="wxpan" role="button" tabindex="0" aria-label="${esc(t('weatherForecast'))}"><div class="wn"><span class="wi"></span><b></b><div class="wt"><b></b><span></span></div></div><div class="wd"></div></div>`;
  },
  _wireWxPanel() { if (this._wxEl) { this._press(this._wxEl, () => this._openWeather(this._wxEl)); this._updWxPanel(); } },

  /* only with the Environment layer; without that layer it stays with all but the full-size views */
  _wxOn() {
    const type = this._layer()?.type;
    return !!this._wxEl && (this._M.layers.some((l) => l.type === 'climate') ? type === 'climate' : !VIEW_TYPES.includes(type));
  },
  _wxSync() {
    if (!this._wxEl) return;
    const on = this._wxOn();
    if (this._wxEl.classList.contains('away') !== on) return;
    this._wxEl.classList.toggle('away', !on);
    // on a phone it is part of the page's length
    if (this._m) this._layout();
  },

  /* the coming days, today first (a forecast may still begin with yesterday) */
  _wxDays() {
    const d0 = new Date();
    d0.setHours(0, 0, 0, 0);
    return (this._fc.daily || []).filter((d) => new Date(d.datetime) >= d0 && d.temperature != null).slice(0, this._M.wxPanel?.days || 7);
  },

  _updWxPanel() {
    const el = this._wxEl, w = this._hass?.states?.[this._M?.weather];
    if (!el) return;
    const days = this._wxDays(), now = w && !unavailable(w) ? num({ state: w.attributes.temperature }) : null;
    const key = JSON.stringify([w?.state, now, days, LANG, this._wxIcon(w?.state)]);
    if (el.dataset.k === key) return;
    el.dataset.k = key;
    const $ = (s) => el.querySelector(s), deg = (v) => `${Math.round(v)}°`;
    $('.wi').innerHTML = icon(this._wxIcon(w?.state));
    $('.wn > b').textContent = now != null ? deg(now) : '–';
    $('.wt b').textContent = !w || unavailable(w) ? t('offline') : tf(`wx_${w.state}`, w.state);
    // today's high and low; the temperature now may already be past the forecast
    const td = days[0] && new Date(days[0].datetime).toDateString() === new Date().toDateString() ? days[0] : null;
    const span = days.map((d) => ({ d, lo: +(d.templow ?? d.temperature), hi: +d.temperature }));
    if (td && now != null) { span[0].lo = Math.min(span[0].lo, now); span[0].hi = Math.max(span[0].hi, now); }
    $('.wt span').textContent = td ? `${t('wxHigh')} ${deg(span[0].hi)} · ${t('wxLow')} ${deg(span[0].lo)}` : days.length ? '' : t('loadingForecast');
    const lo = Math.min(...span.map((x) => x.lo)), hi = Math.max(...span.map((x) => x.hi)), all = hi - lo || 1;
    const degF = w?.attributes?.temperature_unit ? w.attributes.temperature_unit === '°F' : TEMP_F;
    $('.wd').innerHTML = span.map(({ d, lo: l, hi: h }) => {
      const name = d === td ? t('today') : new Date(d.datetime).toLocaleDateString(LOCALE, { weekday: 'short' }).replace('.', '');
      const pp = d.precipitation_probability >= 20 ? `<small>${Math.round(d.precipitation_probability)}%</small>` : '';
      return `<div><span>${esc(name)}</span><span class="di">${icon(this._wxIcon(d.condition, 12))}${pp}</span><span class="lo">${deg(l)}</span>`
        + `<span class="bar"><i style="left:${(((l - lo) / all) * 100).toFixed(1)}%;right:${(((hi - h) / all) * 100).toFixed(1)}%;--c1:${outRgb(l, degF).join(',')};--c2:${outRgb(h, degF).join(',')}"></i></span><span class="hi">${deg(h)}</span></div>`;
    }).join('');
    // the forecast came later than the plan: make room for it
    if (this._wxH != null && Math.abs(el.offsetHeight - this._wxH) > 1) this._layout();
  },

  /* its height at a width, laid out as a column or a row */
  _wxMeasure(col, w) {
    const el = this._wxEl;
    el.classList.toggle('col', col);
    el.classList.toggle('row', !col);
    el.classList.toggle('stack', !col && w < 560);
    el.style.width = `${w}px`;
    return el.offsetHeight;
  },
  /* How much room the panel takes. W × H: what there is for plan and panel (H = 0: as high as needed), extra: the width of the tiles
   * beside the plan, pu: the plan's scale without the panel → the scale with it and what it adds to width / height. */
  _wxFit({ W, H = 0, extra = 0, S, pu, phone }) {
    if (!this._wxEl) return null;
    const gap = 16, rw = Math.min(W, 760);
    if (phone) return { w: rw, h: this._wxMeasure(false, rw), gap };
    const cw = clamp(Math.round(W * 0.22), 230, 310), ch = this._wxMeasure(true, cw), rh = this._wxMeasure(false, rw);
    const fit = (dw, dh) => Math.min(pu, (W - extra - dw) / S.w, H ? (H - dh) / S.h : Infinity);
    const pc = fit(cw + gap, 0), pr = fit(0, rh + gap);
    const col = H ? pc >= pr && ch <= H : W >= 1000;
    return col ? { col, w: cw, h: ch, gap, pu: pc, addW: cw + gap, minH: ch } : { col, w: rw, h: rh, gap, pu: pr, addH: rh + gap };
  },
  _wxPlace(wx, { left, top }) {
    this._wxH = this._wxMeasure(!!wx.col, wx.w);
    Object.assign(this._wxEl.style, { left: `${left.toFixed(1)}px`, top: `${top.toFixed(1)}px` });
  },
});

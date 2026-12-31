/* ================================================================== Light strips on the plan (see 04e): button, scene menu */
Object.assign(GlassFloorplanCard.prototype, {
  _stripHtml(e, open) {
    return `${open(`lamp wide${this._M.rot ? ' up' : ''}`, 'light').replace(' style="', ` style="--w:${(e.width / this._M.D).toFixed(1)};`)}<i class="rip"></i><i class="halo"></i><i class="disc"></i>${RING}<i class="wic">${this._iconHtml(e.icon || 'strip')}</i><span class="wtx"><span><b>${esc(this._name(e))}</b><small></small></span><em hidden></em></span></button>`;
  },

  /* the scenes of a strip: { entity, options, current } – from its select entity, else the light's effects */
  _stripScenes(e) {
    const S = this._hass.states, sel = e.scene && S[e.scene], a = S[e.entity]?.attributes || {}, opt = this._stripPick?.[e.entity];
    const src = sel ? { select: e.scene, options: sel.attributes.options || [], current: unavailable(sel) ? null : sel.state } : { select: null, options: a.effect_list || [], current: a.effect || null };
    // what was just picked shows at once
    if (opt) { if (opt.until > Date.now() && src.current !== opt.option) src.current = opt.option; else delete this._stripPick[e.entity]; }
    // a state never has spaces at its ends, an option may
    src.current = src.options.find((o) => o === src.current) || src.options.find((o) => String(o).trim() === String(src.current ?? '').trim()) || null;
    return src;
  },
  _stripText(e) {
    const st = this._st(e.entity);
    if (unavailable(st)) return t('offline');
    if (!isOn(st)) return t('off');
    const cur = this._stripScenes(e).current;
    return cur ? `${t('on')} · ${sceneParts(cur).name}` : t('on');
  },
  /* the scene's own picture, or a symbol that fits its name */
  _sceneIconHtml(opt) {
    const own = this._iconHtml(sceneIcon(opt)), k = sceneKey(opt), p = Object.hasOwn(SCENE_IMAGES, k) && sceneParts(opt).group !== 'DIY' ? SCENE_IMAGES[k] : null;
    const url = p && SCENE_IMG_BASE + p[this._root.classList.contains('lt') ? 0 : 1];
    return url ? `<span class="scim"><img src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer">${own}</span>` : own;
  },
  /* a picture that does not load gives way to the symbol */
  _sceneImages(root) { root.querySelectorAll('.scim img').forEach((i) => i.addEventListener('error', () => i.remove(), { once: true })); },

  _updStripEl(e, el) {
    const on = isOn(this._st(e.entity)), cur = on ? this._stripScenes(e).current : null, ic = el.querySelector('.wic'), txt = this._stripText(e);
    const sm = el.querySelector('.wtx small'), em = el.querySelector('.wtx em'), next = txt === t('off') ? this._stripNext(e) : null;
    // off: a second line with the next time and scene
    const nx = next ? [next.when, next.scene].filter(Boolean).join(' · ') : '';
    if (em.textContent !== nx) { em.textContent = nx; em.hidden = !nx; em.parentNode.classList.toggle('two', !!nx); }
    if (sm.textContent !== txt) sm.textContent = txt;
    el.setAttribute('aria-label', `${this._name(e)}: ${txt}${next ? `. ${next.at ? t('nextOn', next.when, next.scene) : next.when}` : ''}`);
    // (light and dark theme have their own pictures)
    const want = cur ? `${this._root.classList.contains('lt') ? 'l' : 'd'} ${cur}` : '';
    if (ic.dataset.s !== want) { ic.dataset.s = want; ic.innerHTML = cur ? this._sceneIconHtml(cur) : this._iconHtml(e.icon || 'strip'); this._sceneImages(ic); }
  },

  /* tap: off / on and the scenes */
  _stripMenu(e, el) {
    if (this._menuAnchor === el && this._menu.classList.contains('open')) { this._closeMenu(); return; }
    const st = this._st(e.entity);
    if (unavailable(st)) { this._toast(t('notReachable', this._name(e))); return; }
    this._hideTip();
    const on = isOn(st), sc = this._stripScenes(e), next = on ? null : this._stripNext(e);
    this._openMenu(el, [
      { head: `${this._name(e)} · ${this._stripText(e)}` },
      ...(next ? [{ main: true, note: next.at ? t('nextOn', next.when, next.scene) : next.when }] : []),
      { label: t(on ? 'turnOff' : 'turnOn'), icon: 'power', onClick: () => this._switchLamp(e, !on) },
      ...(sc.options.length ? [{ label: t(on ? 'changeScene' : 'pickScene'), sub: sc.current ? t(on ? 'sceneNow' : 'sceneLast', sceneParts(sc.current).name) : '', iconHtml: sc.current ? this._sceneIconHtml(sc.current) : icon('sparkle'), keep: true, onClick: () => this._stripSceneMenu(e, el) }] : []),
    ]);
    this._sceneImages(this._menu);
  },
  _stripSceneMenu(e, el) {
    const sc = this._stripScenes(e), on = isOn(this._st(e.entity));
    el.classList.remove('open');
    const items = [{ label: t('back'), icon: 'back', keep: true, onClick: () => { this._menuAnchor = null; this._stripMenu(e, el); } }];
    let group = null;
    for (const o of sc.options) {
      const p = sceneParts(o);
      if (p.group !== group) { group = p.group; items.push({ head: group ? tf(`scg_${group.toLowerCase()}`, group) : t('scenes') }); }
      const act = on && o === sc.current;
      items.push({ label: p.name, iconHtml: this._sceneIconHtml(o), act, check: true, onClick: () => this._stripPickScene(e, o) });
    }
    this._openMenu(el, items);
    const m = this._menu;
    this._sceneImages(m);
    if (sc.options.length > 12) {
      const f = mk('input', 'mfind');
      f.type = 'search'; f.placeholder = t('findScene'); f.setAttribute('aria-label', t('findScene'));
      f.addEventListener('input', () => {
        const q = f.value.trim().toLowerCase();
        let head = null, any = false;
        for (const c of [...m.children]) {
          if (c.classList.contains('mh')) { if (head) head.hidden = !any; head = c; any = false; continue; }
          if (!head) continue;
          c.hidden = !!q && !c.textContent.toLowerCase().includes(q);
          any ||= !c.hidden;
        }
        if (head) head.hidden = !any;
      });
      m.firstElementChild.after(f);
    }
    m.scrollTop = 0;
  },
  /* a strip that is off is switched on first: Govee lights take a scene only a moment later */
  async _stripPickScene(e, option) {
    const on = isOn(this._st(e.entity)), sc = this._stripScenes(e), wait = on ? 0 : 3000;
    this._stripPick = { ...this._stripPick, [e.entity]: { option, until: Date.now() + wait + 6000 } };
    const token = this._stripPick[e.entity];
    try {
      if (!on) {
        this._optimistic[e.entity] = { on: true, until: Date.now() + wait + 2500 };
        this._kickOptimistic();
        if (sc.select) { await this._call('light', 'turn_on', { entity_id: e.entity }); await new Promise((r) => setTimeout(r, wait)); }
      }
      this._update(true);
      // another scene was picked, or the strip was switched off, in the meantime
      if (this._stripPick?.[e.entity] !== token) return;
      if (sc.select) await this._call('select', 'select_option', { entity_id: sc.select, option });
      else await this._call('light', 'turn_on', { entity_id: e.entity, effect: option });
      setTimeout(() => this._update(true), 6100);
    } catch (err) {
      if (this._stripPick) delete this._stripPick[e.entity];
      delete this._optimistic[e.entity];
      this._update(true);
    }
  },
});

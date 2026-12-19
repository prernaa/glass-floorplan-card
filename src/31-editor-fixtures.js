/* ================================================================== Floor plan editor: bulbs → one fixture, stray devices
 * Shift / ⌘ / Ctrl click bulbs on the plan (or "Merge with other bulbs" on a touch screen) to choose several, then
 * "Merge into one fixture": the first bulb keeps its place and gets `group: [the others]`, the others leave the plan.
 * "Split" puts them back. Nothing changes in Home Assistant. Also: devices whose area has no room on this floor
 * (a floor duplicated from another one) can be removed in one go. */

Object.assign(STR.en, {
  ed_fxPick: 'Merge bulbs into one fixture', ed_fxN: (n) => `${n} bulbs selected`, ed_fxPick1: 'Tap the other bulbs of this fixture on the plan',
  ed_fxLead: 'They become one button on the plan that switches and dims all of them together. Each bulb can still be switched on its own in the room’s pop-up. Nothing changes in Home Assistant.',
  ed_fxKeys: 'Tip: on a computer, Shift-click or ⌘-click bulbs to select several.', ed_fxMerge: 'Merge into one fixture', ed_fxCancel: 'Cancel',
  ed_fxStart: 'Merge with other bulbs', ed_fxOnlyLights: 'Only lights can be merged into a fixture.',
  ed_fxOf: (n) => `Fixture of ${n} bulbs`, ed_fxSplit: 'Split into single bulbs', ed_fxAdd: 'Add bulbs', ed_fxRemove: 'Take out',
  ed_fxMerged: (n) => `${n} bulbs merged into one fixture`, ed_fxSplitDone: (n) => `Split into ${n} bulbs`,
  ed_strays: (n) => `Remove ${n} ${pl(n, 'device', 'devices')} from other floors`,
  ed_straysHelp: 'Devices whose Home Assistant area has no room on this floor, for example after duplicating a floor.',
  ed_straysTitle: 'Remove devices from other floors?', ed_straysText: (n, a) => `${n} ${pl(n, 'device', 'devices')} on this floor belong to areas that have no room here (${a}). They are removed from this floor only. Other floors and Home Assistant stay as they are.`,
  ed_straysOk: 'Remove', ed_straysDone: (n) => `Removed ${n} ${pl(n, 'device', 'devices')}`,
  ed_areaLeft: (n, a) => `Removed ${n} ${pl(n, 'device', 'devices')} of ${a} from this room`,
});

Object.assign(GfcEditor.prototype, {
  /* the id the live card uses for a device (a fixture is a virtual light there) */
  _cid(e) { return fxMembers(e) ? fxId(e.entity) : e.entity; },
  _fxOn() { return !!(this._fxMode || this._fxSel?.size > 1); },
  _isLightEnt(i) { const e = this._c.entities[i]; return !!e && domainOf(e.entity) === 'light'; },
  _toggleFx(i) {
    if (!this._isLightEnt(i)) { this._toast(t('ed_fxOnlyLights')); return; }
    if (!this._fxSel) this._fxSel = new Set();
    if (!this._fxSel.size && this._s?.t === 'ent' && this._s.i !== i && this._isLightEnt(this._s.i)) this._fxSel.add(this._s.i);
    if (this._fxSel.has(i)) this._fxSel.delete(i); else this._fxSel.add(i);
    if (this._fxSel.size === 1 && !this._fxMode) { this._s = { t: 'ent', i: [...this._fxSel][0] }; this._fxSel.clear(); } else this._s = null;
    this._draw(); this._panel();
  },
  _startFx(i) {
    this._fxSel = new Set(i != null ? [i] : []);
    this._fxMode = true;
    this._s = null;
    this._draw(); this._panel();
  },
  _endFx(sel) {
    this._fxSel?.clear();
    this._fxMode = false;
    this._s = sel ?? null;
    this._draw(); this._panel();
  },
  /* a press on a device marker while choosing bulbs (or with shift / ⌘) */
  _fxDown(e, i) {
    if (e.shiftKey || e.metaKey || e.ctrlKey || this._fxMode) { this._toggleFx(i); return true; }
    return false;
  },
  _mergeFx() {
    const c = this._c, idx = [...this._fxSel].filter((i) => this._isLightEnt(i)).sort((a, b) => a - b);
    if (idx.length < 2) return;
    const ents = idx.map((i) => c.entities[i]), base = ents[0];
    const members = [...new Set(ents.flatMap((e) => fxMembers(e) || [e.entity]))];
    const pts = ents.map((e) => e.at).filter(Boolean);
    let keep;
    this._change(() => {
      base.group = members.filter((m) => m !== base.entity);
      if (pts.length) base.at = [r0(avg(pts.map((p) => p[0]))), r0(avg(pts.map((p) => p[1])))];
      if (!base.name) delete base.name;
      const drop = new Set(idx.slice(1));
      c.entities = c.entities.filter((_, j) => !drop.has(j));
      keep = c.entities.indexOf(base);
    });
    this._toast(t('ed_fxMerged', members.length));
    this._endFx({ t: 'ent', i: keep });
  },
  _splitFx(i) {
    const c = this._c, e = c.entities[i], m = fxMembers(e);
    if (!m) return;
    this._change(() => {
      delete e.group;
      const at = e.at || [0, 0];
      m.slice(1).forEach((id, k) => {
        if (c.entities.some((x) => x.entity === id)) return;
        const a = (2 * Math.PI * (k + 1)) / m.length;
        c.entities.push({ entity: id, at: [r0(at[0] + 40 * Math.cos(a)), r0(at[1] + 40 * Math.sin(a))], ...(e.icon ? { icon: e.icon } : {}) });
      });
    }, { keepSel: true });
    this._toast(t('ed_fxSplitDone', m.length));
  },
  _takeOutFx(i, id) {
    const c = this._c, e = c.entities[i];
    this._change(() => {
      e.group = (e.group || []).filter((x) => x !== id);
      if (!e.group.length) delete e.group;
      if (!c.entities.some((x) => x.entity === id)) c.entities.push({ entity: id, at: e.at ? [e.at[0] + 40, e.at[1]] : undefined, ...(e.icon ? { icon: e.icon } : {}) });
    }, { keepSel: true });
  },

  /* the panel while bulbs are chosen */
  _pFxPick(I) {
    const n = this._fxSel?.size || 0, c = this._c;
    I.append(this._el(`<h2>${esc(n > 1 ? t('ed_fxN', n) : t('ed_fxPick'))}</h2><p class="lead">${esc(n > 1 ? t('ed_fxLead') : t('ed_fxPick1'))}</p>`));
    if (n) {
      const chips = mk('div', 'echips');
      for (const i of this._fxSel) {
        const e = c.entities[i];
        const b = mk('button', 'echip', `${esc(e?.name || this._fname(e?.entity))}${icon('close')}`);
        b.addEventListener('click', () => this._toggleFx(i));
        chips.append(b);
      }
      I.append(chips);
    }
    const row = mk('div', 'ebtns');
    row.append(this._btn(`<span>${esc(t('ed_fxCancel'))}</span>`, '', () => this._endFx()));
    if (n > 1) row.append(this._btn(`${icon('check')}<span>${esc(t('ed_fxMerge'))}</span>`, 'primary', () => this._mergeFx()));
    I.append(row);
    if (!this._fxMode) I.append(this._el(`<p class="small">${esc(t('ed_fxKeys'))}</p>`));
  },
  /* in a light's settings: its bulbs (a fixture) or a way to merge it with others */
  _fxSection(I, i) {
    const e = this._c.entities[i], m = fxMembers(e);
    if (m) {
      I.append(this._el(`<h3>${esc(t('ed_fxOf', m.length))}</h3>`));
      const chips = mk('div', 'echips');
      m.forEach((id, k) => {
        const b = mk('button', 'echip', `${esc(this._fname(id))}${k ? icon('close') : ''}`);
        if (k) { b.title = t('ed_fxRemove'); b.addEventListener('click', () => this._takeOutFx(i, id)); } else b.disabled = true;
        chips.append(b);
      });
      I.append(chips);
      const row = mk('div', 'ebtns');
      row.append(this._btn(`${icon('plus')}<span>${esc(t('ed_fxAdd'))}</span>`, '', () => this._startFx(i)));
      row.append(this._btn(`<span>${esc(t('ed_fxSplit'))}</span>`, '', () => this._splitFx(i)));
      I.append(row);
    } else {
      const row = mk('div', 'ebtns');
      row.append(this._btn(`${icon('plus')}<span>${esc(t('ed_fxStart'))}</span>`, '', () => this._startFx(i)));
      I.append(row);
    }
  },

  /* ---------------------------------------------------------------- devices of areas that have no room on this floor */
  _strays() {
    const c = this._c, areas = new Set(c.rooms.map((r) => r.area).filter(Boolean));
    if (!areas.size) return [];
    return c.entities.filter((e) => { const a = this._areaOf(e.entity); return a && !areas.has(a); });
  },
  _removeStrays() {
    const s = this._strays(), h = this._hs() || {};
    if (!s.length) return;
    const names = [...new Set(s.map((e) => h.areas?.[this._areaOf(e.entity)]?.name || this._areaOf(e.entity)))].join(', ');
    this._confirm({ title: t('ed_straysTitle'), text: t('ed_straysText', s.length, names), ok: t('ed_straysOk'), danger: true }, () => {
      const set = new Set(s);
      this._change(() => { this._c.entities = this._c.entities.filter((e) => !set.has(e)); });
      this._toast(t('ed_straysDone', s.length));
    });
  },
  _straysSection(I) {
    const n = this._strays().length;
    if (!n) return;
    const row = mk('div', 'ebtns');
    row.append(this._delBtn(t('ed_strays', n), () => this._removeStrays(), 'none'));
    I.append(row);
    I.append(this._el(`<p class="small">${esc(t('ed_straysHelp'))}</p>`));
  },
  /* a room linked to another area: the old area's devices in it leave, unless another room here still has that area */
  _dropOldArea(room, old) {
    const c = this._c;
    if (!old || old === room.area || c.rooms.some((r) => r.area === old)) return 0;
    const inRoom = (p) => p && [room.rect, ...(room.parts || [])].some((q) => inRect(q, p));
    const before = c.entities.length;
    c.entities = c.entities.filter((e) => !(inRoom(e.at) && this._areaOf(e.entity) === old));
    return before - c.entities.length;
  },
});

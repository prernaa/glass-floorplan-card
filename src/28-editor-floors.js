/* ================================================================== Floor plan editor: floors
 * One plan per level of the home. The editor works on one floor at a time: this._c is that floor as the card sees it
 * (configForFloor), this._fls the stored floors with their own keys. Switching floors puts the floor being edited back
 * into its entry; saving builds the configuration with `floors:` again. A card with one floor has no `floors:` at all. */

Object.assign(STR.en, {
  ed_floors: 'Floors', ed_floor: 'Floor', ed_floorN: (n) => `Floor ${n}`, ed_addFloor: 'Add floor', ed_floorAdded: (n) => `${n} added – draw its rooms`,
  ed_floorLead: 'Each floor has its own rooms, windows and devices. Layers and tiles are shared by all floors.',
  ed_haFloor: 'Home Assistant floor', ed_noHaFloor: '— none —',
  ed_haFloorHelp: 'Rooms from areas then uses only the areas on this floor, and they come first in the area list. Areas of other floors (a staircase, a deck …) can still be linked to rooms here.', ed_areasOther: 'Other floors',
  ed_floorEarlier: 'Move left', ed_floorLater: 'Move right', ed_floorDelete: 'Delete floor',
  ed_floorDelTitle: 'Delete this floor?', ed_floorDelText: 'Its rooms, windows and devices on the plan are removed. The other floors stay.',
  ed_floorDeleted: 'Floor deleted', ed_floorDup: 'Duplicate floor', ed_floorCopy: (n) => `${n} (copy)`, ed_floorDuped: (n) => `${n} added`, ed_floorEdit: 'Floor settings',
});
Object.assign(STR.de, {
  ed_floors: 'Etagen', ed_floor: 'Etage', ed_floorN: (n) => `Etage ${n}`, ed_addFloor: 'Etage hinzufügen', ed_floorAdded: (n) => `${n} hinzugefügt – zeichne ihre Räume`,
  ed_floorLead: 'Jede Etage hat eigene Räume, Fenster und Geräte. Ebenen und Kacheln gelten für alle Etagen.',
  ed_haFloor: 'Etage in Home Assistant', ed_noHaFloor: '— keine —',
  ed_haFloorHelp: 'Räume aus Bereichen nutzt dann nur die Bereiche dieser Etage, und sie stehen in der Bereichsliste oben. Bereiche anderer Etagen (Treppe, Terrasse …) lassen sich hier trotzdem mit Räumen verbinden.', ed_areasOther: 'Andere Etagen',
  ed_floorEarlier: 'Nach links', ed_floorLater: 'Nach rechts', ed_floorDelete: 'Etage löschen',
  ed_floorDelTitle: 'Diese Etage löschen?', ed_floorDelText: 'Ihre Räume, Fenster und Geräte im Plan werden entfernt. Die anderen Etagen bleiben.',
  ed_floorDeleted: 'Etage gelöscht', ed_floorEdit: 'Etage einstellen',
  ed_floorDup: 'Etage duplizieren', ed_floorCopy: (n) => `${n} (Kopie)`, ed_floorDuped: (n) => `${n} hinzugefügt`,
});

const pickOwn = (c) => Object.fromEntries(FLOOR_OWN_KEYS.filter((k) => c?.[k] !== undefined).map((k) => [k, c[k]]));
const floorMeta = (f) => Object.fromEntries(FLOOR_META.filter((k) => f?.[k] !== undefined && f[k] !== '' && f[k] !== null).map((k) => [k, f[k]]));
/* the stored floors, each with every key of its own (a setting the top of the configuration gave all floors is copied
 * into each, so that it can differ per floor from now on) */
function splitFloors(cfg) {
  const fl = floorList(cfg);
  if (!fl.length) return null;
  return fl.map((f, i) => {
    const o = deep(f);
    for (const k of FLOOR_OWN_KEYS) if (o[k] === undefined && !FLOOR_PLAN_KEYS.includes(k) && cfg[k] !== undefined && (i === 0 || !FLOOR_FIRST_ONLY.includes(k))) o[k] = deep(cfg[k]);
    return o;
  });
}

Object.assign(GfcEditor.prototype, {
  /* on opening: the floors, and the configuration of the first one to edit */
  _initFloors(cfg) {
    this._fls = splitFloors(cfg);
    if (!this._fls) { this._fl = null; return cfg; }
    if (!this._fls.some((f) => f.id === this._fl)) this._fl = this._fls[0].id;
    return this._floorView(cfg, this._fl);
  },
  _floorIdx() { return this._fls ? this._fls.findIndex((f) => f.id === this._fl) : -1; },
  _floorEntry() { return this._fls?.[this._floorIdx()] || null; },
  _floorView(shared, id) {
    const f = this._fls.find((x) => x.id === id) || this._fls[0], out = { ...shared };
    delete out.floors;
    for (const k of FLOOR_OWN_KEYS) delete out[k];
    return Object.assign(out, deep(pickOwn(f)));
  },
  /* what all floors share: the edited configuration without the keys of a floor */
  _shared() {
    const c = cleanConfig(this._c);
    for (const k of FLOOR_OWN_KEYS) delete c[k];
    delete c.floors;
    return c;
  },
  /* the floor being edited back into its entry */
  _stashFloor() {
    const i = this._floorIdx();
    if (i >= 0) this._fls[i] = { ...floorMeta(this._fls[i]), ...pickOwn(cleanConfig(this._c)) };
  },
  /* the whole configuration as it would be saved now */
  _fullConfig() {
    if (!this._fls) return cleanConfig(this._c);
    const own = pickOwn(cleanConfig(this._c)), sh = this._shared();
    const floors = this._fls.map((f) => (f.id === this._fl ? { ...floorMeta(f), ...deep(own) } : { ...floorMeta(f), ...pickOwn(f) }));
    // floors right after the general keys, like rooms in a plan without floors
    const out = {};
    for (const k of ['type', 'language', 'title']) if (sh[k] !== undefined) out[k] = sh[k];
    out.floors = floors;
    for (const [k, v] of Object.entries(sh)) if (!(k in out)) out[k] = v;
    return out;
  },

  /* Home Assistant floors, lowest level first */
  _haFloors() {
    const h = this._hs() || {};
    if (h.floors && Object.keys(h.floors).length) return Object.values(h.floors).sort((a, b) => (a.level ?? 0) - (b.level ?? 0) || String(a.name).localeCompare(String(b.name), LOCALE));
    if (!this._haFloorsP && h.callWS) {
      this._haFloorsP = h.callWS({ type: 'config/floor_registry/list' }).then((l) => { this._haFloorList = l || []; if (this._s?.t === 'floor') this._panel(); }).catch(() => { this._haFloorList = []; });
    }
    return (this._haFloorList || []).slice().sort((a, b) => (a.level ?? 0) - (b.level ?? 0));
  },
  /* the floor the most linked rooms of this plan are on in Home Assistant */
  _guessHaFloor() {
    const h = this._hs() || {}, n = {};
    for (const r of this._c.rooms) { const f = r.area && h.areas?.[r.area]?.floor_id; if (f) n[f] = (n[f] || 0) + 1; }
    return Object.entries(n).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  },
  /* an area on the Home Assistant floor this floor is linked to (without a link every area counts as here) */
  _areaHere(a) {
    const fid = this._floorEntry()?.floor_id;
    return !fid || a?.floor_id === fid;
  },

  /* ---------------------------------------------------------------- the floor switch in the top bar */
  _renderFloorBar() {
    const bar = this.$('.efl');
    if (!bar) return;
    const fl = this._fls || [];
    bar.innerHTML = fl.map((f) => `<button data-fl="${esc(f.id)}" class="${f.id === this._fl ? 'act' : ''}" title="${esc(f.id === this._fl ? t('ed_floorEdit') : f.name)}"><span>${esc(f.name)}</span></button>`).join('')
      + `<button class="fladd" title="${esc(t('ed_addFloor'))}">${icon('plus')}${fl.length ? '' : `<span>${esc(t('ed_addFloor'))}</span>`}</button>`;
    bar.querySelectorAll('button[data-fl]').forEach((b) => b.addEventListener('click', () => this._switchFloor(b.dataset.fl)));
    bar.querySelector('.fladd').addEventListener('click', () => this._addFloor());
  },

  /* a floor's plan into the editor, as on opening */
  _loadFloor(cfg) {
    this._c = normEditorConfig(cfg);
    this._undo = []; this._redo = [];
    this._multi?.clear(); this._multiMode = false;
    this._s = null; this._pending = null; this._scaleCheck = null; this._pasting = false; this._measure = null;
    this._editLayer = null; this._picker = null; this._choose = null; this._tilePick = null; this._tb = null;
    this._fix = null; this._viewTouched = false; this._liveKey = null;
    this._markDone();
    this._loadUnderlay();
    if (!this._c.rooms.length) this._tool = 'sketch';
    else if (this._tool === 'sketch') this._tool = 'rooms';
    if (!this._bare()) this._autoDevices();
    this._renderFloorBar();
    this._fit(true); this._draw(); this._panel();
  },
  _switchFloor(id) {
    if (!this._fls) return;
    if (id === this._fl) { this._s = { t: 'floor' }; this._draw(); this._panel(); return; }
    this._stashFloor();
    const sh = this._shared();
    this._fl = id;
    this._loadFloor(this._floorView(sh, id));
  },
  _addFloor() {
    const used = new Set();
    if (!this._fls) {
      // the plan so far becomes the first floor (linked to the Home Assistant floor its rooms are on)
      const fid = this._guessHaFloor(), ha = this._haFloors().find((f) => f.floor_id === fid);
      this._fls = [{ id: slug(ha?.name) || 'floor_1', name: ha?.name || t('ed_floorN', 1), ...(fid ? { floor_id: fid } : {}) }];
      this._fl = this._fls[0].id;
    }
    this._stashFloor();
    for (const f of this._fls) { used.add(f.id); if (f.floor_id) used.add(`ha:${f.floor_id}`); }
    // the next Home Assistant floor not on the card yet, else "Floor n"
    const ha = this._haFloors().find((f) => !used.has(`ha:${f.floor_id}`));
    const name = ha?.name || t('ed_floorN', this._fls.length + 1);
    let id = slug(name) || `floor_${this._fls.length + 1}`;
    while (used.has(id)) id += '_';
    this._fls.push({ id, name, ...(ha ? { floor_id: ha.floor_id } : {}) });
    const sh = this._shared();
    this._fl = id;
    this._loadFloor(this._floorView(sh, id));
    this._toast(t('ed_floorAdded', name));
  },
  /* a copy of the floor being edited (rooms, windows, devices, tiles …), right after it */
  _dupFloor() {
    if (!this._fls) return;
    this._stashFloor();
    const i = this._floorIdx(), f = this._fls[i], used = new Set(this._fls.map((x) => x.id));
    const name = t('ed_floorCopy', f.name);
    let id = `${f.id}_copy`;
    while (used.has(id)) id += '_';
    this._fls.splice(i + 1, 0, { ...deep(f), id, name });
    const sh = this._shared();
    this._fl = id;
    this._loadFloor(this._floorView(sh, id));
    this._toast(t('ed_floorDuped', name));
  },
  _moveFloor(d) {
    const i = this._floorIdx(), j = i + d;
    if (i < 0 || j < 0 || j >= this._fls.length) return;
    this._stashFloor();
    [this._fls[i], this._fls[j]] = [this._fls[j], this._fls[i]];
    this._renderFloorBar(); this._panel();
  },
  _deleteFloor() {
    this._confirm({ title: t('ed_floorDelTitle'), text: t('ed_floorDelText'), ok: t('ed_floorDelete'), danger: true }, () => {
      const i = this._floorIdx(), sh = this._shared();
      this._fls.splice(i, 1);
      const next = this._fls[Math.max(0, i - 1)];
      if (this._fls.length === 1) {
        // one floor left: a plain plan again
        const own = deep(pickOwn(next));
        this._fls = null; this._fl = null;
        this._loadFloor({ ...sh, ...own });
      } else {
        this._fl = next.id;
        this._loadFloor(this._floorView(sh, next.id));
      }
      this._toast(t('ed_floorDeleted'));
    });
  },

  /* ---------------------------------------------------------------- the floor's settings */
  _pFloor(I) {
    const f = this._floorEntry(), i = this._floorIdx();
    I.append(this._el(`<h2>${esc(f.name)}</h2><p class="lead">${esc(t('ed_floorLead'))}</p>`));
    const name = this._inp(f.name, (v) => { f.name = v.trim() || f.name; I.querySelector('h2').textContent = f.name; this._renderFloorBar(); });
    I.append(this._fieldEl(t('ed_name'), name));
    const hf = this._haFloors();
    if (hf.length) {
      const sel = mk('select', 'esel2');
      sel.innerHTML = [['', t('ed_noHaFloor')], ...hf.map((x) => [x.floor_id, x.name])].map(([v, l]) => `<option value="${esc(v)}"${v === (f.floor_id || '') ? ' selected' : ''}>${esc(l)}</option>`).join('');
      sel.addEventListener('change', () => {
        const old = hf.find((x) => x.floor_id === f.floor_id)?.name;
        if (sel.value) {
          f.floor_id = sel.value;
          // named like its Home Assistant floor, unless it was called something else
          const nn = hf.find((x) => x.floor_id === sel.value)?.name;
          if (nn && (!f.name || f.name === old || /^(floor|etage) \d+$/i.test(f.name))) f.name = nn;
        } else delete f.floor_id;
        this._renderFloorBar(); this._panel();
      });
      I.append(this._fieldEl(t('ed_haFloor'), sel));
      I.append(this._el(`<p class="small">${esc(t('ed_haFloorHelp'))}</p>`));
    }
    const row = mk('div', 'ebtns');
    if (i > 0) row.append(this._btn(`${icon('chevL')}<span>${esc(t('ed_floorEarlier'))}</span>`, '', () => this._moveFloor(-1)));
    if (i < this._fls.length - 1) row.append(this._btn(`<span>${esc(t('ed_floorLater'))}</span>${icon('chevR')}`, '', () => this._moveFloor(1)));
    if (row.children.length) I.append(row);
    this._straysSection(I);
    const dup = mk('div', 'ebtns');
    dup.append(this._btn(`${icon('copy')}<span>${esc(t('ed_floorDup'))}</span>`, '', () => this._dupFloor()));
    I.append(dup);
    const del = mk('div', 'ebtns');
    del.append(this._delBtn(t('ed_floorDelete'), () => this._deleteFloor(), 'all'));
    I.append(del);
  },
});

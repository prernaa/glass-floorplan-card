/* ================================================================== Floor plan editor: several rooms at once
 * Shift / ⌘ / Ctrl click (or "Select several rooms" on a touch screen) adds rooms to a group. Dragging one of them,
 * or the arrow keys, moves the whole group with everything inside: devices, furniture, windows on its outer walls,
 * the front door, the door opener and the vacuum dock. */

Object.assign(STR.en, {
  ed_multi: 'Select several rooms', ed_multiN: (n) => `${n} rooms selected`, ed_multi1: 'Tap more rooms to add them',
  ed_multiLead: 'Drag one of them to move them all, with their devices, furniture and windows. Arrow keys nudge them (Shift for larger steps). Tap a room again to take it out.',
  ed_multiKeys: 'Tip: on a computer, Shift-click or ⌘-click rooms to select several.', ed_multiDone: 'Done',
});
Object.assign(STR.de, {
  ed_multi: 'Mehrere Räume auswählen', ed_multiN: (n) => `${n} Räume ausgewählt`, ed_multi1: 'Tippe weitere Räume an, um sie hinzuzufügen',
  ed_multiLead: 'Ziehe einen davon, um alle zu verschieben – mit Geräten, Möbeln und Fenstern. Pfeiltasten schieben sie (mit Umschalt in größeren Schritten). Tippe einen Raum erneut an, um ihn herauszunehmen.',
  ed_multiKeys: 'Tipp: am Computer Räume mit Umschalt- oder ⌘-Klick auswählen.', ed_multiDone: 'Fertig',
});

Object.assign(GfcEditor.prototype, {
  _multiOn() { return !!(this._multiMode || this._multi?.size > 1); },
  /* add a room to the group or take it out; the room selected so far starts the group */
  _toggleMulti(i) {
    if (!this._multi) this._multi = new Set();
    if (!this._multi.size && this._s?.t === 'room' && this._s.i !== i) this._multi.add(this._s.i);
    if (this._multi.has(i)) this._multi.delete(i); else this._multi.add(i);
    this._s = this._multi.size === 1 && !this._multiMode ? { t: 'room', i: [...this._multi][0] } : null;
    if (this._multi.size === 1 && !this._multiMode) this._multi.clear();
    this._draw(); this._panel();
  },
  _startMulti() {
    this._multi = new Set(this._s?.t === 'room' ? [this._s.i] : []);
    this._multiMode = true;
    this._s = null;
    this._draw(); this._panel();
  },
  _endMulti() {
    const one = this._multi?.size === 1 ? [...this._multi][0] : null;
    this._multi?.clear();
    this._multiMode = false;
    this._s = one != null ? { t: 'room', i: one } : null;
    this._draw(); this._panel();
  },
  /* a press on room i: shift / ⌘ adds or removes it, on a room of the group starts moving the group */
  _multiDown(e, i, base) {
    if (e.shiftKey || e.metaKey || e.ctrlKey) { this._toggleMulti(i); return true; }
    if (this._multiOn() && this._multi?.has(i)) { this._d = { ...base, mode: 'move-group', toggle: i, ...this._groupStart([...this._multi]) }; return true; }
    if (this._multiMode) { this._toggleMulti(i); return true; }
    return false;
  },
  /* everything that moves along with the group, as it is now */
  _groupStart(idxs) {
    const c = this._c, G = new Set(idxs);
    const rects = idxs.flatMap((i) => [c.rooms[i].rect, ...(c.rooms[i].parts || [])]);
    const inG = (p) => p && rects.some((q) => inRect(q, p));
    const onWall = (s) => {
      const q = normSeg(s);
      return q && rects.some((R) => (segH(q) && (q[1] === R[1] || q[1] === R[3]) && q[0] >= R[0] - 1 && q[2] <= R[2] + 1) || (!segH(q) && (q[0] === R[0] || q[0] === R[2]) && q[1] >= R[1] - 1 && q[3] <= R[3] + 1));
    };
    // a window between a group room and a room that stays, stays as well
    const shared = (s) => c.rooms.some((o, j) => !G.has(j) && [o.rect, ...(o.parts || [])].some((R) => segDist(R, [(s[0] + s[2]) / 2, (s[1] + s[3]) / 2]) < 1));
    return {
      group: idxs, origs: idxs.map((i) => deep(c.rooms[i])),
      ents: c.entities.map((x, j) => (inG(x.at) ? [j, [...x.at]] : null)).filter(Boolean),
      hints: (this._hints || []).filter((x) => inG(x.at)).map((x) => [x, [...x.at]]),
      wins: c.windows.map((s, j) => (onWall(s) && !shared(normSeg(s)) ? [j, deep(s)] : null)).filter(Boolean),
      door: c.door?.at && inG(c.door.at) ? [...c.door.at] : null,
      dock: c.vacuum?.dock && inG(c.vacuum.dock) ? [...c.vacuum.dock] : null,
      ent: c.entrance && onWall(c.entrance) && !shared(normSeg(c.entrance)) ? deep(c.entrance) : null,
    };
  },
  _groupApply(d, ddx, ddy) {
    const c = this._c;
    d.group.forEach((i, k) => {
      const o = d.origs[k], room = c.rooms[i];
      room.rect = [o.rect[0] + ddx, o.rect[1] + ddy, o.rect[2] + ddx, o.rect[3] + ddy];
      if (o.parts) room.parts = o.parts.map((q) => [q[0] + ddx, q[1] + ddy, q[2] + ddx, q[3] + ddy]);
      if (o.furniture) room.furniture = o.furniture.map((f) => shiftFurn(f, ddx, ddy));
    });
    for (const [j, at] of d.ents) c.entities[j].at = [r0(at[0] + ddx), r0(at[1] + ddy)];
    for (const [x, at] of d.hints) x.at = [r0(at[0] + ddx), r0(at[1] + ddy)];
    for (const [j, s] of d.wins) c.windows[j] = shiftSeg(s, ddx, ddy);
    if (d.door) c.door.at = [r0(d.door[0] + ddx), r0(d.door[1] + ddy)];
    if (d.dock) c.vacuum.dock = [r0(d.dock[0] + ddx), r0(d.dock[1] + ddy)];
    if (d.ent) c.entrance = shiftSeg(d.ent, ddx, ddy);
  },
  /* while dragging: on the grid */
  _groupMove(d, dx, dy) {
    const rd = (v) => Math.round(v / ED_GRID) * ED_GRID;
    const ddx = rd(dx), ddy = rd(dy);
    d.tap = false;
    this._groupApply(d, ddx, ddy);
    this._guides = null;
  },
  _groupNudge(dx, dy) {
    const d = this._groupStart([...this._multi]);
    this._change(() => this._groupApply(d, dx, dy), { keepSel: true, panel: false });
  },

  /* the panel while several rooms are selected */
  _pMulti(I) {
    const n = this._multi?.size || 0, c = this._c;
    I.append(this._el(`<h2>${esc(n > 1 ? t('ed_multiN', n) : t('ed_multi'))}</h2><p class="lead">${esc(n > 1 ? t('ed_multiLead') : t('ed_multi1'))}</p>`));
    if (n) {
      const chips = mk('div', 'echips');
      for (const i of this._multi) {
        const b = mk('button', 'echip', `${esc(c.rooms[i]?.name || t('ed_room'))}${icon('close')}`);
        b.addEventListener('click', () => this._toggleMulti(i));
        chips.append(b);
      }
      I.append(chips);
    }
    const row = mk('div', 'ebtns');
    row.append(this._btn(`${icon('check')}<span>${esc(t('ed_multiDone'))}</span>`, 'primary', () => this._endMulti()));
    I.append(row);
    if (!this._multiMode) I.append(this._el(`<p class="small">${esc(t('ed_multiKeys'))}</p>`));
  },
});

/* ================================================================== Floor plan editor: place of the room name, sizes
 * A room's name and icon can sit in nine places of the room (`label`); name, icon and the devices' buttons have sizes:
 * for all of them in the settings (`label_size`, `icon_size`, `button_size`), and per room / device. */

Object.assign(STR.en, {
  ed_labelPos: 'Position of name / icon', ed_labelPosHelp: 'Pick a place, or drag the name on the plan to anywhere in the room (under Devices too, where you see the lights).', ed_labelDrag: 'Drag to move the room name · tap for the room\'s settings', ed_labelPosTurned: 'The plan is turned here, and the names turn with it.',
  ed_pos: { 'top left': 'Top left', 'top center': 'Top center', 'top right': 'Top right', left: 'Left', center: 'Center', right: 'Right', 'bottom left': 'Bottom left', 'bottom center': 'Bottom center', 'bottom right': 'Bottom right' },
  ed_labelSize: 'Font size', ed_iconSize: 'Icon size', ed_buttonSize: 'Button size', ed_sizeReset: 'Back to normal', ed_sizeRoomHelp: 'For all rooms at once: Settings.',
  ed_sizes: 'Sizes', ed_allLabels: 'Room names (font size)', ed_allIcons: 'Room icons', ed_allButtons: 'Lights and devices',
  ed_sizesHelp: 'For all floors. A room with its own size keeps it; a device\'s own size is added on top. Buttons too large for their spot move apart a little.',
});
Object.assign(STR.de, {
  ed_labelPos: 'Position von Name / Symbol', ed_labelPosHelp: 'Wähle einen Platz oder ziehe den Namen auf dem Plan an eine beliebige Stelle im Raum (auch unter Geräte, wo du die Lichter siehst).', ed_labelDrag: 'Ziehen = Raumname verschieben · antippen = Einstellungen des Raums', ed_labelPosTurned: 'Der Plan ist hier gedreht, und die Namen drehen sich mit.',
  ed_pos: { 'top left': 'Oben links', 'top center': 'Oben mittig', 'top right': 'Oben rechts', left: 'Links', center: 'Mitte', right: 'Rechts', 'bottom left': 'Unten links', 'bottom center': 'Unten mittig', 'bottom right': 'Unten rechts' },
  ed_labelSize: 'Schriftgröße', ed_iconSize: 'Symbolgröße', ed_buttonSize: 'Knopfgröße', ed_sizeReset: 'Zurück auf normal', ed_sizeRoomHelp: 'Für alle Räume auf einmal: Einstellungen.',
  ed_sizes: 'Größen', ed_allLabels: 'Raumnamen (Schriftgröße)', ed_allIcons: 'Raumsymbole', ed_allButtons: 'Lichter und Geräte',
  ed_sizesHelp: 'Für alle Etagen. Ein Raum mit eigener Größe behält sie, die eines Geräts kommt zu dieser dazu. Sehr große Knöpfe, die sich verdecken würden, rücken etwas auseinander.',
});

Object.assign(GfcEditor.prototype, {
  /* a slider for a size factor in `o[key]`; the percentage beside it goes back to the usual size */
  _sizeField(I, label, o, key, dflt) {
    const box = mk('div', 'esize'), rg = mk('input', 'erange'), b = mk('button');
    rg.type = 'range'; rg.min = '50'; rg.max = '250'; rg.step = '5';
    rg.setAttribute('aria-label', label);
    b.title = t('ed_sizeReset');
    const show = () => {
      const v = Math.round(sizeOf(o[key], dflt) * 100);
      rg.value = String(v); b.textContent = `${v} %`; b.classList.toggle('own', +o[key] > 0);
    };
    let snapped = false;
    rg.addEventListener('input', () => {
      if (!snapped) { this._snap(); snapped = true; }
      const v = +rg.value / 100;
      if (v === dflt) delete o[key]; else o[key] = v;
      show(); this._draw();
    });
    rg.addEventListener('change', () => { snapped = false; });
    b.addEventListener('click', () => { if (o[key] != null) { this._change(() => { delete o[key]; }, { keepSel: true, panel: false }); show(); } });
    show();
    box.append(rg, b);
    I.append(this._fieldEl(label, box));
  },

  /* a slider for an angle in `o[key]` (degrees, 0 = upright); the number beside it turns it upright again */
  _rotField(I, o, key) {
    const box = mk('div', 'esize'), rg = mk('input', 'erange'), b = mk('button');
    rg.type = 'range'; rg.min = '-180'; rg.max = '180'; rg.step = '5';
    rg.setAttribute('aria-label', t('ed_iconRot'));
    b.title = t('ed_sizeReset');
    const show = () => { const v = rotDeg(o[key]), s = v > 180 ? v - 360 : v; rg.value = String(s); b.textContent = `${s}°`.replace('-', '−'); b.classList.toggle('own', !!s); };
    let snapped = false;
    rg.addEventListener('input', () => {
      if (!snapped) { this._snap(); snapped = true; }
      if (+rg.value) o[key] = +rg.value; else delete o[key];
      const s = +rg.value; b.textContent = `${s}°`.replace('-', '−'); b.classList.toggle('own', !!s);
      this._draw();
    });
    rg.addEventListener('change', () => { snapped = false; });
    b.addEventListener('click', () => { if (o[key] != null) { this._change(() => { delete o[key]; }, { keepSel: true, panel: false }); show(); } });
    show();
    box.append(rg, b);
    I.append(this._fieldEl(t('ed_iconRot'), box));
  },
  /* a color in `o[key]`: the usual one (`dflt`: a color, or '' with its name `auto`), the swatches or any other */
  _colorField(I, label, o, key, dflt, auto) {
    const cur = hexCol(o[key]) || dflt, row = mk('div', 'eswatch');
    const set = (v) => this._change(() => { if (v === dflt) delete o[key]; else o[key] = v; }, { keepSel: true });
    if (!dflt) {
      const b = mk('button', cur ? 'auto' : 'auto act', `<span>${esc(auto)}</span>`);
      b.addEventListener('click', () => set(''));
      row.append(b);
    }
    for (const col of ROOM_ICON_COLORS) {
      const b = mk('button', col === cur ? 'act' : '');
      b.style.background = col;
      b.setAttribute('aria-label', col);
      b.addEventListener('click', () => set(col));
      row.append(b);
    }
    const own = mk('input');
    own.type = 'color'; own.value = /^#[0-9a-f]{6}$/i.test(cur) ? cur : '#8e8e93';
    own.className = !cur || ROOM_ICON_COLORS.includes(cur) ? '' : 'act';
    own.setAttribute('aria-label', label);
    own.addEventListener('change', () => set(own.value));
    row.append(own);
    I.append(this._fieldEl(label, row));
  },

  /* where the live card shows a room's name and icon (without the line under them) */
  _labelBox(i, n) {
    if (n != null) {
      const id = this._card?._M?.rooms[i]?.id;
      return id == null ? null : this._cardBox(this._card.shadowRoot?.querySelector(`.room[data-room="${CSS.escape(id)}"] .rwm[data-n="${CSS.escape(String(n))}"]`));
    }
    const card = this._card, id = card?._M?.rooms[i]?.id, el = id != null && card.shadowRoot?.querySelector(`.room[data-room="${CSS.escape(id)}"] .rl b`)
      , mark = el && !el.textContent && el.closest('.room').querySelector('.rwm[data-n="m"]');
    if (mark) { const b = this._cardBox(mark); return b && b[3] > b[1] ? b : null; }
    if (!el) return null;
    const q = document.createRange();
    q.selectNodeContents(el);
    const b = this._cardBox(q);
    return b && b[3] > b[1] ? b : null;
  },
  /* the middle of a room's name to a point of the plan; it snaps to the middle of the room and to buttons (⌥ / Alt: freely) */
  /* the icons of a room with a place of their own ('m': the first one, beside a name) */
  _markKeys(r) {
    const both = r.icon && r.label_mode !== 'icon' && r.label_mode !== 'name' && String(r.name ?? '').trim() && roomIconStyle(this._c) === 'watermark';
    return [...(both ? ['m'] : []), ...(r.icons || []).map((_, n) => n)];
  },
  _moveLabel(i, pt, free, n) {
    const r = this._c.rooms[i], R = r.rect, B = bboxOf([R, ...(r.parts || [])]);
    const raw = [clamp(pt[0], B[0], B[2]), clamp(pt[1], B[1], B[3])], sn = free ? null : this._mkSnap(raw);
    if (sn) this._guides = { x: sn.x != null ? [sn.x] : [], y: sn.y != null ? [sn.y] : [] };
    const f = (v, a, b) => +((v - a) / (b - a)).toFixed(3);
    const at = [f(sn?.x ?? raw[0], R[0], R[2]), f(sn?.y ?? raw[1], R[1], R[3])];
    if (n == null) r.label = at; else if (n === 'm') r.icon_at = at; else if (r.icons?.[n]) r.icons[n].at = at;
  },

  /* the room's name / icon: one of nine places as seen in this view (a turned phone plan turns them), and sizes */
  _roomLabelFields(I, r) {
    const c = this._c, M = this._card?._M, dir = M?.rot || 0;
    const only = !!r.icon && (r.label_mode === 'icon' || (r.label_mode !== 'name' && !String(r.name ?? '').trim()));
    const usual = only ? 'center' : 'top left', pos = roomPos(r, only), cur = Array.isArray(r.label) ? '' : pos ? labelPosName(rotPos(pos, dir)) : usual;
    const g = mk('div', 'epos');
    for (const y of [-1, 0, 1]) for (const x of [-1, 0, 1]) {
      const n = labelPosName([x, y]), b = mk('button', n === cur ? 'act' : '');
      b.title = t('ed_pos')[n];
      b.setAttribute('aria-label', b.title);
      b.setAttribute('aria-pressed', String(n === cur));
      b.addEventListener('click', () => {
        if (n === cur) return;
        const v = labelPosName(rotPos([x, y], -dir));
        this._change(() => { if (v === usual) delete r.label; else r.label = v; }, { keepSel: true });
      });
      g.append(b);
    }
    I.append(this._fieldEl(t('ed_labelPos'), g));
    I.append(this._el(`<p class="small">${esc(t('ed_labelPosHelp'))}</p>`));
    if (dir) I.append(this._el(`<p class="small">${esc(t('ed_labelPosTurned'))}</p>`));
    if (!only) this._sizeField(I, t('ed_labelSize'), r, 'label_size', sizeOf(c.label_size));
    I.append(this._el(`<p class="small">${esc(t('ed_sizeRoomHelp'))}</p>`));
  },

  _sizeSettings(I, c) {
    I.append(this._el(`<h3>${esc(t('ed_sizes'))}</h3>`));
    this._sizeField(I, t('ed_allLabels'), c, 'label_size', 1);
    this._sizeField(I, t('ed_allIcons'), c, 'icon_size', 1);
    this._sizeField(I, t('ed_allButtons'), c, 'button_size', 1);
    I.append(this._el(`<p class="small">${esc(t('ed_sizesHelp'))}</p>`));
  },
});

/* The look of the room icons, so they are not mistaken for the round buttons of the lights and devices */
Object.assign(STR.en, {
  ed_roomIcons: 'Icons in this room', ed_iconAdd: 'Add icon', ed_iconRemove: 'Remove this icon', ed_iconRot: 'Rotation', ed_iconColor: 'Color', ed_colorAuto: 'As in settings', ed_ricGray: 'Gray', ed_iconDrag: 'Drag to move the icon · tap for its settings',
  ed_iconsHelp: 'Add as many as you like and drag each one on the plan. Added icons lie on the floor of the room, behind lights and devices. The color for all rooms: Settings.',
  ed_ricLook: 'Look of room icons', ed_ric_sign: 'Sign', ed_ric_color: 'Color', ed_ric_plain: 'Plain', ed_ric_watermark: 'Background', ed_ricColor: 'Color of room icons',
  ed_ricHelp: 'Sign: a square colored sign, so a room icon is not mistaken for a round light button. Color: only the icon is colored. Plain: white or black, as before. Background: large and gray, or in a color, on the floor of the room, behind its lights and devices.',
});
Object.assign(STR.de, {
  ed_roomIcons: 'Symbole in diesem Raum', ed_iconAdd: 'Symbol dazu', ed_iconRemove: 'Dieses Symbol entfernen', ed_iconRot: 'Drehung', ed_iconColor: 'Farbe', ed_colorAuto: 'Wie eingestellt', ed_ricGray: 'Grau', ed_iconDrag: 'Ziehen = Symbol verschieben · antippen = Einstellungen',
  ed_iconsHelp: 'Beliebig viele, jedes lässt sich auf dem Plan ziehen. Weitere Symbole liegen auf dem Boden des Raums, hinter Lichtern und Geräten. Die Farbe für alle Räume: Einstellungen.',
  ed_ricLook: 'Aussehen der Raumsymbole', ed_ric_sign: 'Schild', ed_ric_color: 'Farbig', ed_ric_plain: 'Schlicht', ed_ric_watermark: 'Hintergrund', ed_ricColor: 'Farbe der Raumsymbole',
  ed_ricHelp: 'Schild: ein eckiges farbiges Schild, damit ein Raumsymbol nicht wie ein runder Lichtknopf aussieht. Farbig: nur das Symbol ist farbig. Schlicht: weiß oder schwarz wie bisher. Hintergrund: groß und grau oder farbig auf dem Boden des Raums, hinter Lichtern und Geräten.',
});
Object.assign(GfcEditor.prototype, {
  _roomIconLook(I, c) {
    const look = roomIconStyle(c);
    I.append(this._fieldEl(t('ed_ricLook'), this._segEl(ROOM_ICON_STYLES.map((k) => [k, t(`ed_ric_${k}`)]), look, (v) => this._change(() => { if (v === ROOM_ICON_STYLES[0]) delete c.room_icon_style; else c.room_icon_style = v; }))));
    if (look === 'watermark') this._colorField(I, t('ed_ricColor'), c, 'room_icon_color', '', t('ed_ricGray'));
    else if (look !== 'plain') this._colorField(I, t('ed_ricColor'), c, 'room_icon_color', ROOM_ICON_COLORS[0]);
    I.append(this._el(`<p class="small">${esc(t('ed_ricHelp'))}</p>`));
  },
});

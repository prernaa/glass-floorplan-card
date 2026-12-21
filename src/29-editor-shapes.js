/* ================================================================== Floor plan editor: L-shaped rooms
 * A room can be made of several rectangles: draw them as rooms, then merge one into the other (its rectangle becomes
 * one of the room's `parts`, its furniture comes along). Splitting turns the parts into rooms of their own again. */

const ROOM_ICONS = ['sofa', 'bed', 'table', 'desk', 'fridge', 'bath', 'shower', 'toilet', 'washer', 'stairs', 'tv', 'book', 'coffee', 'sprout', 'car', 'home', 'sun', 'door'].filter((k) => ICONS[k]);

Object.assign(STR.en, {
  ed_theme: 'Look', ed_theme_dark: 'Dark', ed_theme_light: 'Light', ed_theme_help: 'Auto follows the dark mode of Home Assistant on each device.',
  ed_roomIcon: 'Icon', ed_roomIconHelp: 'A glass symbol above, or any Home Assistant icon such as mdi:stairs.', ed_roomShow: 'Show',
  ed_show_name: 'Name', ed_show_icon: 'Icon', ed_show_both: 'Both',
  ed_mdiIcon: 'Home Assistant icon', ed_mdiHa: 'Its own', ed_mdiHelp: 'Any icon from Home Assistant, such as mdi:dishwasher or mdi:ceiling-fan-light. Empty: the symbol above.',
  ed_shape: 'Shape', ed_shapeHelp: 'For an L-shaped room: draw the second rectangle as a room next to it, then merge it in here.',
  ed_shapeHelp2: 'This room is made of several rectangles. Split it to edit them one by one.',
  ed_merge: 'Merge another room into this', ed_mergeTap: 'Now tap the room to merge in', ed_split: 'Split into rectangles',
  ed_merged: (n) => `${n} merged in`, ed_mergeTouch: 'Only rooms that touch can be merged', ed_splitDone: (n) => `Split into ${n} rooms`,
});
Object.assign(STR.de, {
  ed_theme: 'Aussehen', ed_theme_dark: 'Dunkel', ed_theme_light: 'Hell', ed_theme_help: 'Automatisch folgt dem Dunkelmodus von Home Assistant auf jedem Gerät.',
  ed_roomIcon: 'Symbol', ed_roomIconHelp: 'Ein Glas-Symbol oben oder ein Home-Assistant-Symbol wie mdi:stairs.', ed_roomShow: 'Zeigen',
  ed_show_name: 'Name', ed_show_icon: 'Symbol', ed_show_both: 'Beides',
  ed_mdiIcon: 'Home-Assistant-Symbol', ed_mdiHa: 'Sein eigenes', ed_mdiHelp: 'Jedes Symbol aus Home Assistant, etwa mdi:dishwasher oder mdi:ceiling-fan-light. Leer: das Symbol oben.',
  ed_shape: 'Form', ed_shapeHelp: 'Für einen L-förmigen Raum: zeichne das zweite Rechteck als Raum daneben und füge es hier hinzu.',
  ed_shapeHelp2: 'Dieser Raum besteht aus mehreren Rechtecken. Teile ihn, um sie einzeln zu bearbeiten.',
  ed_merge: 'Anderen Raum hinzufügen', ed_mergeTap: 'Tippe jetzt auf den Raum, der dazukommt', ed_split: 'In Rechtecke teilen',
  ed_merged: (n) => `${n} hinzugefügt`, ed_mergeTouch: 'Nur Räume, die sich berühren, lassen sich verbinden', ed_splitDone: (n) => `In ${n} Räume geteilt`,
});

Object.assign(GfcEditor.prototype, {
  _mergeRooms(a, b) {
    const c = this._c, A = c.rooms[a], Bm = c.rooms[b];
    if (!A || !Bm) return;
    const pa = [A.rect, ...(A.parts || [])], pb = [Bm.rect, ...(Bm.parts || [])];
    // rooms are stored edge to edge: they must share a piece of wall
    const touch = (p, q) => {
      const ox = Math.min(p[2], q[2]) - Math.max(p[0], q[0]), oy = Math.min(p[3], q[3]) - Math.max(p[1], q[1]);
      return (ox >= 0 && oy > 0) || (oy >= 0 && ox > 0);
    };
    if (!pa.some((p) => pb.some((q) => touch(p, q)))) { this._toast(t('ed_mergeTouch')); this._draw(); this._panel(); return; }
    const name = Bm.name;
    this._change(() => {
      A.parts = [...(A.parts || []), ...pb];
      A.furniture = [...(A.furniture || []), ...(Bm.furniture || [])];
      if (!A.area && Bm.area) A.area = Bm.area;
      // passages between the two are inside the room now
      const inner = (s) => { const q = normSeg(s), m = q && [(q[0] + q[2]) / 2, (q[1] + q[3]) / 2]; return m && pa.some((p) => inRect(p, m, 1)) && pb.some((p) => inRect(p, m, 1)); };
      c.doors = (c.doors || []).filter((s) => !inner(s));
      c.rooms.splice(b, 1);
      this._s = { t: 'room', i: b < a ? a - 1 : a };
    }, { keepSel: true });
    this._toast(t('ed_merged', name));
  },
  _splitRoom(i) {
    const c = this._c, r = c.rooms[i];
    if (!r?.parts?.length) return;
    const n = r.parts.length + 1;
    this._change(() => {
      r.parts.forEach((q, k) => {
        const furn = (r.furniture || []).filter((f) => { const F = normFurn(f); return F && inRect(q, center(F.r)); });
        r.furniture = (r.furniture || []).filter((f) => !furn.includes(f));
        c.rooms.push({ id: this._uniqueRoomId(r.id || 'room'), name: `${r.name} ${k + 2}`, rect: q.slice(), furniture: furn, parts: [] });
      });
      r.parts = [];
    }, { keepSel: true });
    this._toast(t('ed_splitDone', n));
  },
});

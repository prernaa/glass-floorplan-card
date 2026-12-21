/* ================================================================== Floor plan editor: lining buttons up, room status
 * A dragged button snaps into line with the other buttons of the layer and with the middle of its room; guide lines
 * show where (see _mkSnap in the editor). The line under room names on the Lights layer ("3 on" / "Off") can be hidden. */

Object.assign(STR.en, {
  ed_hint_devices: 'Drag to move – lines show when a button is in line with another or centered in its room (hold Alt / ⌥ to place freely) · tap for settings',
  ed_roomLightStatus: 'Lights on / off under room names',
  ed_roomLightStatusHelp: 'On the Lights layer, each room name shows how many of its lights are on. The buttons already glow when on, so you can hide it.',
});
Object.assign(STR.de, {
  ed_hint_devices: 'Ziehen = verschieben – Linien zeigen, wenn ein Knopf mit einem anderen oder mittig im Raum steht (Alt / ⌥: frei platzieren) · antippen = Einstellungen',
  ed_roomLightStatus: 'Lichter an / aus unter Raumnamen',
  ed_roomLightStatusHelp: 'Auf der Ebene Licht zeigt jeder Raumname, wie viele seiner Lichter an sind. Die Knöpfe leuchten ohnehin, wenn sie an sind – du kannst es ausblenden.',
});

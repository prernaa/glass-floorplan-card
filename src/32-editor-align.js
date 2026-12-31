/* ================================================================== Floor plan editor: lining buttons up, room status
 * A dragged button snaps into line with the other buttons of the layer and with the middle of its room; guide lines
 * show where (see _mkSnap in the editor). The line under room names on the Lights layer ("3 on" / "Off") can be hidden. */

Object.assign(STR.en, {
  ed_hint_devices: 'Drag to move – lines show when a button is in line with another or centered in its room (hold Alt / ⌥ to place freely) · tap for settings',
  ed_wxPanel: 'Today’s weather on the plan', ed_wxPanelHelp: 'On phones, in the Environment layer: now, today’s high and low, over the top left corner of the plan. Tap it for the forecast.', ed_thermOff: 'Offer “Off” for thermostats',
  ed_roomLightStatus: 'Lights on / off under room names',
  ed_roomLightStatusHelp: 'On the Lights layer, each room name shows how many of its lights are on. The buttons already glow when on, so you can hide it.',
  ed_strip: 'Wide light strip', ed_stripWidth: 'Length (cm)', ed_stripScene: 'Scenes from', ed_stripEffects: 'The light’s own effects',
  ed_stripHelp: 'Shows on / off and the running scene. A tap offers to switch it off and to pick a scene. It may stand outside the rooms.',
  ed_lightScenes: 'Golden hours and Relax for lights',
  ed_lightScenesHelp: 'In rooms whose Home Assistant area has a “… Daylight” script, the pop-up of the room has Golden hours and Relax buttons for the whole room. Tapping a light switches only that light.',
});
Object.assign(STR.de, {
  ed_hint_devices: 'Ziehen = verschieben – Linien zeigen, wenn ein Knopf mit einem anderen oder mittig im Raum steht (Alt / ⌥: frei platzieren) · antippen = Einstellungen',
  ed_wxPanel: 'Wetter von heute auf dem Plan', ed_wxPanelHelp: 'Auf Handys, in der Klima-Ebene: jetzt, Höchst- und Tiefstwert von heute, über der linken oberen Ecke des Plans. Antippen zeigt die Vorhersage.', ed_thermOff: '„Aus“ für Thermostate anbieten',
  ed_roomLightStatus: 'Lichter an / aus unter Raumnamen',
  ed_roomLightStatusHelp: 'Auf der Ebene Licht zeigt jeder Raumname, wie viele seiner Lichter an sind. Die Knöpfe leuchten ohnehin, wenn sie an sind – du kannst es ausblenden.',
  ed_strip: 'Breite Lichtleiste', ed_stripWidth: 'Länge (cm)', ed_stripScene: 'Szenen aus', ed_stripEffects: 'Eigene Effekte des Lichts',
  ed_stripHelp: 'Zeigt an / aus und die laufende Szene. Ein Tipp bietet Ausschalten und die Szenen an. Sie darf außerhalb der Räume stehen.',
  ed_lightScenes: 'Goldene Stunden und Entspannen für Lichter',
  ed_lightScenesHelp: 'In Räumen, deren Home-Assistant-Bereich ein Skript „… Daylight“ hat, bietet das Fenster des Raums die Tasten „Goldene Stunden“ und „Entspannen“ für den ganzen Raum. Ein Tipp auf ein Licht schaltet nur dieses Licht.',
});

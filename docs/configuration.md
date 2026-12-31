# Configuration

← [Back to the README](../README.md)

Everything can be set in the floor plan editor. This page walks through it and is the reference for the YAML it writes.

## The editor step by step

1. Create a dashboard view of type **Panel** (best) or **Sections**, then add the card *Glass Floorplan Card*. It starts empty.
2. In the card editor, click **Open floor plan editor**. It shows your card live, at the size of your screen (switch between *Laptop* and *Phone* at the top). Tapping a lamp there opens its settings instead of switching it.
3. **Template**: pick one of three ways – load a picture of your floor plan (**1 · Scale**: measure one wall, **2 · Rooms**: **Find rooms automatically** or trace them), import a file from the [Claude skill](claude-skill.md), or start with one room per Home Assistant area. **Next** at the bottom of every step leads on. **Start over** (bottom left) empties everything. The editor opens again the way you left it. A template picture only shows once you choose it, and it stays in this browser.
4. **Rooms**: rooms named like an area are linked by themselves (on import and when you type a name, also across languages: *Living* ↔ *Wohnzimmer*); drag any other area onto its room. A linked room takes the area's name – rename it as you like, linking again names it again. Without a template, drag a room to move it and draw new ones on free space. While you build the plan (template, rooms, furniture, windows) devices stay hidden.
5. **Furniture**, **Windows & doors**: optional, purely for the looks. *Add typical furniture* fills empty rooms by their kind (bed, sofa and TV, kitchen, bath …). Tap a window or the front door to pick its **contact** – see [Window and door contacts](#window-and-door-contacts).
6. **Devices**: every linked area's devices are in their room already (once – what you remove stays away; lamps and the TV where a floor plan file says). Drag to move, tap for settings, drag more from the list. Under *More entities* any other entity can join a built-in layer (search, by area or label). The front door opener and doorbell are set under **Tiles**.
   In a device's settings, **Actions** sets what tapping, holding and double tapping do – the same choices as everywhere in Home Assistant (toggle, more info, open a dashboard page or website, perform any action …). Inside Home Assistant this is Home Assistant's own action editor. *Default* keeps the card's own behaviour.
7. **Layers**: switch built-in layers on or off, or create your own, e.g. *Night = Light + Shades + front door lock + window contacts*.
8. **Tiles**: weather, inside climate, front door – and **your own tiles**: a few values of your choice (the first one large, e.g. power now + energy today), **buttons** like the ones on the plan (each switches a device of your choice or runs its own action, e.g. *open a dashboard page*; a larger tile holds more buttons) or **any Home Assistant card** (camera, graph, thermostat, a card from HACS …) in a glass frame. They find a free corner of the plan like the others; drag them to place them yourself.
   The **layer card** (the overview with *Mode* and *All off*) comes in three sizes – *normal*, *small* (round buttons beside the state), *smaller* (without the strip as well) – and leaves out what does not fit; the **layer bar** is *vertical* or *horizontal*. Laptop and phone are arranged separately (*Arranging for* at the top of the list): on a phone the layer card sits below the plan and the layer bar at the bottom of the screen until you put them into the plan.
9. Click **Done**, then **Save**.

## Window and door contacts

A window or door contact shows **on its window**, not as a button: when the window is open, its sash glows orange and swings into the room (a wide window as two sashes, the front door wide open and its frame orange too). A tilted window shows its sash a little inside, parallel to the frame. The window line itself keeps showing the shutter: bright when open, a dark slat when closed. This works in every layer. Tap the window for the contact's details.

- **Automatic**: a `binary_sensor` with the device class `window`, `door`, `garage_door` or `opening`, or a handle sensor that reports `open` / `tilted` / `closed`, sits on the drawn window (or front door) nearest to it in its room. A door contact prefers the front door, a window contact a window. When the editor places the devices of your areas, it puts contacts straight onto a free window of their room.
- **By hand**: in the editor, tap a window and choose its *Contact*, or drag a contact onto another window. In a device's settings, *Assign to window / door* is *Automatic*, *On* (any entity, e.g. a sensor without a device class, onto the nearest window) or *Off* (a normal button in its layers). In YAML that is `opening: true` / `opening: false`.
- A contact in a room without a drawn window stays a button. Draw the window under **Windows & doors** and it moves there.
- **Devices that open something** can show there too (*On*): a door opener (button) swings the door open in green for a minute after it was pressed, a lock while it reports *open*, a switch (e.g. a window drive) while it is on. Like contacts they show only there, without a round button.

## Floors

A home with several levels gets one plan per floor. In the editor, click **+** in the top bar to add a floor: the plan so far becomes the first floor, and the new one starts empty at *Template*. Click a floor to edit it, click the floor you are on for its settings (name, Home Assistant floor, order, delete). Linked to a Home Assistant floor, a floor only offers that floor's areas (rooms from areas, the area chips and new devices).

On the dashboard a glass switch above the plan picks the floor; each browser remembers its choice. Layers, tiles, weather and the other settings are shared by all floors; each floor has its own rooms, windows, doors, front door, devices, template picture and tile positions. A door opener or vacuum set for the whole card belongs to the first floor.

```yaml
floors:
  - id: ground
    name: Ground floor
    floor_id: ground_floor        # optional: Home Assistant floor
    rooms: [...]
    windows: [...]
    entities: [...]
  - id: upstairs
    name: Upstairs
    rooms: [...]
layers: [...]                     # shared
```

All floors are shown at the **same scale**, one above the other: each uses the outline of all floors' rooms together, so 1 m is the same size on every floor and the stairs line up – as long as the floors are drawn in the same coordinates (start the second floor from a duplicate of the first, or trace it over the same template). `floor_scale: own` lets each floor fill the screen on its own instead.

A floor's settings (tap its name in the editor's floor bar) can **duplicate** it: the copy gets the same rooms, windows, devices and tiles, ready to change. Plan floors don't have to match Home Assistant floors: the same area can be linked to rooms on several plan floors (a staircase on two levels, for instance). Its devices are placed by themselves only once, on the first floor it was linked on; drag them onto the other floors from the device list.

## L-shaped rooms

A room can be made of several rectangles. Draw the second rectangle as a room next to it, select the first room and click **Merge another room into this**, then tap the other one: it becomes part of the room, with its furniture, and the passage between them goes away. **Split into rectangles** undoes it. On the card the room is one glass shape with one outline, one name and one pop-up.

```yaml
rooms:
  - id: living
    name: Living room
    rect: [0, 0, 600, 400]                 # the name sits in this rectangle's corner
    parts: [[0, 400, 300, 700]]            # more rectangles of the same room
```

## Several rooms at once

In the editor, Shift-click (or ⌘ / Ctrl-click) rooms to select several; on a touch screen use *Select several rooms* in the Rooms list or a room's settings, then tap the rooms. Drag one of them, or use the arrow keys (Shift for larger steps), to move them all – with their devices, furniture, windows on their outer walls and the front door. *Done* or Escape ends it.

## Room names and sizes

A room's settings have nine places for its name and icon: the corners, the sides and the center. To put them anywhere else, drag the name on the plan – with the room selected, or under *Devices*, where the lights show as well. It snaps to the middle of the room and into line with buttons (hold Alt / ⌥ to place it freely), stays inside the room and moves along when the room moves. On a plan that is turned on a phone, names you placed turn with it.

*Font size* and *Icon size* are in the room's settings, *Button size* in a light's or device's. For all of them at once, on every floor, use *Settings → Sizes*. Lights still get smaller by themselves on a crowded floor so that they don't cover each other; your size is applied on top.

Room icons are square colored signs, so they are not mistaken for the round buttons of lights and devices. *Settings → Look of room icons* changes that to a colored or a plain icon, and picks the color.

## Lights added to Home Assistant later

A light that is new in Home Assistant shows up on the plan by itself, in a free spot of the room linked to its area. It does not have to be placed in the editor, and nothing is written to the configuration. Drag it from the list in the editor to fix its position. Only lights that are on none of the floors yet are added, and no groups (Hue rooms and zones included), hidden or diagnostic lights. A light you delete in the editor stays away (`auto_lights_off` on its floor). `auto_lights: false` on the card removes *Golden hours* and *Relax*; *On*, *Off* and the slider stay.

A light or device that should never come onto the plan by itself – a camera's status LED or floodlight, say – gets the Home Assistant label `hidden_floor_plan` (on the entity or on its device). It is then left out of the lights that show up by themselves, the devices placed when a room's area is linked, and the editor's *Add all* button. It still appears in the editor's list and can be placed by hand.

## Golden hours and Relax

A room gets these when its Home Assistant area has a script whose name ends in *Daylight*, e.g. *Kitchen Daylight* (for instance one that starts the *Golden hours* scene of a Hue room):

- **Tapping the room** opens its pop-up with buttons at the top for all its lights: *Golden hours* (runs the script), *Relax* (the scene in the same area whose name ends in *Relax*; without one the button is left out) and *Off*. The brightness slider below them dims the lights that are on; with all of them off it brings the room's dimmable lights on.
- **Tapping a light** switches only that light on or off. If Home Assistant has the action `hue_golden_hours.turn_on` (a separate custom integration, not part of this card), the light comes on at the brightness and color Golden hours has for it at that time; otherwise it comes on as it was.

Nothing has to be set in the card: give another area such a script and its room gets the buttons. The light's own area in Home Assistant counts, not the room it is drawn in. A light of another brand than the room's *Relax* scene (a smart plug, a Govee strip or a Lutron light in a Hue room) only goes on and off, because the scenes don't include it. Rooms without the script have *On*, *Off* and the slider. `light_scenes: false` (*Settings → Golden hours and Relax for lights*) removes *Golden hours* and *Relax*; *On*, *Off* and the slider stay.

## Light strips: a wide button

A long light – permanent lights along the roof, an LED strip – can be a wide button with its name, *On* / *Off*, the running scene and that scene's icon. In the light's settings switch on **Wide light strip**, set its length and choose the entity that lists its scenes (a `select`, as the Govee integrations create; without one the light's own effects are used). It may stand outside the rooms, e.g. below the garden: the plan makes room for it, on every floor, so all floors keep the same scale.

A tap opens a menu: *Turn off* (or *Turn on*) and *Change scene*, with a search for long lists. A strip that is off is switched on first and gets the scene three seconds later, as Govee lights need. Govee's built-in scenes show Govee's own icons, loaded from its image server; DIY scenes, other brands and a dashboard without internet get a symbol that fits the name. A `tap_action` of its own replaces the menu.

```yaml
entities:
  - entity: light.permanent_lights
    name: Roof lights
    at: [330, 1826]
    width: 1000                      # length in cm
    scene: select.permanent_lights_scene
    schedule:                        # optional: shows when it comes on next while it is off
      calendar: calendar.festive_lights
      sun: sunset                    # or sunrise, or time: "16:00"
      offset: -60                    # minutes
      automation: automation.roof_lights_on
```

`schedule` describes an automation of yours that turns the strip on; the card only reads it and never switches anything. The strip comes on each day an event in `calendar` covers, at sunset, sunrise or `time`, plus `offset` minutes. The event's description names the scene as the `scene` entity lists it. If events overlap, the one with the fewest days counts, then the one that starts later. While the strip is off, it and its menu show the next time (in the house's time zone) and scene, *Nothing planned* if no event follows within 400 days, or *Schedule is off* if `automation` is switched off.

## Fixtures: several bulbs as one lamp

A ceiling light with three smart bulbs can be one button on the plan. In the editor, Shift-click (or ⌘ / Ctrl-click) the bulbs on the plan, or select one bulb and use *Merge with other bulbs* on a touch screen, then click **Merge into one fixture**. The first bulb keeps its place (moved to the middle of them all) and its settings. **Split into single bulbs** in its settings puts them back; *Add bulbs* and the ✕ on a bulb change it.

On the dashboard the fixture switches and dims all its bulbs together. It counts as on while any bulb is on; its brightness is the average of the bulbs that are on, and its glow takes the colour of the first bulb that is on. *All off*, modes and layers treat it like any lamp. In the room's pop-up, *Bulbs* shows each bulb on its own. Holding it opens the first bulb in Home Assistant (or its own `hold_action`). Nothing is created in Home Assistant – for a real light group, make a *Light group* helper there and place that instead.

```yaml
entities:
  - { entity: light.dining_1, group: [light.dining_2, light.dining_3], at: [420, 300], name: Dining, icon: chandelier }
```

## Devices from other floors

A floor's settings show **Remove devices from other floors** when the floor has devices whose Home Assistant area has no room on it (after duplicating a floor, for instance). It removes them from this floor only. Linking a room to another area also takes the old area's devices out of that room, unless another room on the floor still has that area.

## Modes

Give scenes or scripts the label **Dashboard mode** (or `Dashboard-Modus`) in Home Assistant. They appear under *Mode* with their name and icon. A leading number (`1 Evening`) only sets the order.

## Vacuum (Roborock)

Only the vacuum entity is needed. Status, battery, current room, cleaning mode and mop intensity are found on the same device. Rooms are cleaned with `vacuum.clean_area` using the rooms' Home Assistant areas. Without areas, the card falls back to Roborock segment ids (`roborock.get_maps` + `app_segment_clean`). The robot's room names are matched to your rooms by name, or mapped in the editor. Other brands may work for start/stop, but are not targeted yet.

## Departures (Berlin and Brandenburg)

A layer with the next trains and buses at stops nearby – a view of its own: the plan, the tiles and the layer card make way, only the layer bar stays. Each stop is a glass card with its lines in their own colours, each direction with an arrow, the next departure large and the ones after it; late ones in orange, cancelled ones struck through. Set it up in YAML:

```yaml
departures:
  stops:
    - { id: 900100003, name: Alexanderplatz, lines: [U2, U5, U8] }   # fetched by the card (public VBB interface)
    - { entity: sensor.my_stop, name: Market }                       # or a sensor of the integration below
  per: 3                     # departures per line and direction (1–5)
```

| Stop option | Meaning |
|---|---|
| `id` | VBB stop id. The card asks the public [VBB transport.rest](https://v6.vbb.transport.rest/) interface every 30 s while the layer is shown. Find ids with `https://v6.vbb.transport.rest/locations?query=…` |
| `entity` | Instead of `id`: a sensor of the integration [Berlin (BVG) and Brandenburg (VBB) transport](https://github.com/vas3k/home-assistant-berlin-transport) (attribute `departures`) – then Home Assistant fetches, not every browser |
| `name` | Name on the board |
| `lines`, `exclude` | Only these lines / not these lines, e.g. `[U2, 142]` |

The layer appears by itself; if you list your `layers`, add `departures` there.

### Live map

A second view of the same stops: the streets around them drawn like the floor plan – blocks as glass tiles, parks and water tinted, the nearby streets named – with the lines of the stops, each direction on its own side of the street, and every bus and train live on its way. Each side of a stop shows what comes next there (the arrow is the direction of travel on that side); a station under the street gets one plate with a row per direction – its arrow, where it goes and the minutes. Vehicles still out of view wait as a hint at the edge where they will come in. Tap a stop's minutes for the next three departures of every line and direction there.

```yaml
departures:
  stops:
    - { id: 900100003, name: Alexanderplatz, lines: [U2, U5] }
  map: true                  # or { radius: 300 } – metres of street around the stops that are always in view
```

| Map option | Meaning |
|---|---|
| `radius` | Metres around the stops that are always in view (default 300; a phone shows a little less) |
| `overpass` | Overpass server for the map (default `https://overpass-api.de/api/interpreter`) |
| `attribution` | Another source note than “© OpenStreetMap contributors” (only for other map data) |
| `center` | The middle of the view: `home` (Home Assistant's home location) or `[lat, lon]`; without it the middle between the stops. The stops stay in view; the map data are still asked for around the stops |

- Only stops with an `id` are on the map. `at: [lat, lon]` on a stop moves it, if the timetable's position is off.
- The map data come from [OpenStreetMap](https://www.openstreetmap.org/copyright) through the Overpass API: the browser asks once for the area around your stops (so the Overpass server sees that area) and keeps the result for 30 days. The vehicles are where the departures (every 30 s while the map is shown) say they are; the card moves them on so that each reaches the stop at its time – nothing else is fetched.
- Positions are estimated from the timetable and live delays between stops (no GPS); the subway's even more so – its line is dashed.
- The layer appears by itself; with your own `layers` list add `departures_map`.

## YAML

The editor writes everything for you. For reference, all coordinates are **centimetres**, with x to the right and y downwards. Rooms are stored edge to edge, and the card draws the wall gaps itself.

```yaml
type: custom:glass-floorplan-card
language: auto            # auto (Home Assistant's language, otherwise English) | en | de
rooms:
  - id: living
    name: Living room
    area: living_room     # Home Assistant area id (vacuum, auto placement)
    rect: [0, 320, 580, 660]    # x1, y1, x2, y2
    label: top right      # where the name / icon sits: top left (default), top center … bottom right, left, center, right,
                          # or [0.5, 0.3]: anywhere, as a share of the room's width and height (what dragging it writes)
    label_size: 1.2       # font size of this room's name (1 = normal, 0.5 – 3)
    icon_size: 1.5        # size of this room's icon
    icon: sofa            # optional: a glass symbol or mdi:… icon beside or instead of the name
    icon_rotation: 90     # turns the icon (degrees, clockwise)
    icon_color: "#7a5af0" # color of this room's icon (otherwise room_icon_color)
    icon_at: [0.5, 0.5]   # look watermark, icon and name: the icon's own place
    icons:                # more icons on the floor of the room, behind its lights and devices
      - { icon: mdi:television, at: [0.8, 0.2], size: 0.8, rotation: -90, color: "#4a9150" }
    label_mode: both      # name | icon | both (default both when an icon is set)
    furniture:
      - [70, 580, 290, 652, sofa]      # x1, y1, x2, y2, kind
      - [100, 430, 180, 520, round_table]
  - id: hallway
    name: Hall
    area: hallway
    rect: [580, 420, 1180, 560]
    helpers: [input_number.hallway_night_brightness]   # sliders in the pop-up
windows: [[100, 660, 480, 660], [0, 400, 0, 600]]     # segments on walls
doors: [[580, 460, 580, 540]]                         # passages between rooms
entrance: [1180, 450, 1180, 530]                      # front door on an outer wall
entities:
  - entity: light.living_room_ceiling
    at: [300, 470]        # position on the plan
    icon: chandelier      # glass symbol or mdi:… icon
    watt: 24              # rated power for the estimate
    size: 1.3             # a larger (or smaller) button for this device, on top of button_size
  - { entity: light.hallway_spot_1, at: [660, 490], icon: spot, beams: 3, kelvin: 3400 }
  - { entity: light.living_room_ceiling_2, at: [300, 470], plan: false }   # glow + tile, no button
  - { entity: media_player.living_room_tv, at: [210, 392] }
  - { entity: climate.living_room, at: [250, 630] }
  - { entity: sensor.kitchen_temperature, at: [120, 900] }   # its device's humidity shows with it; humidity: sensor.… picks another, false hides it
  - { entity: binary_sensor.fridge_door, at: [40, 900], kind: appliance, icon: fridge }   # puts a device on another layer: light, climate, cover, appliance, security, media
  - { entity: cover.living_room_left, at: [50, 500] }
  - { entity: binary_sensor.living_room_window, at: [15, 500] }   # a contact: shows on the nearest window of its room
  - entity: lock.front_door
    at: [1140, 490]
    tap_action: { action: toggle, confirmation: true }   # Home Assistant's action schema
    hold_action: { action: more-info }
layers:
  - type: light                          # a built-in layer …
    entities: [switch.garden_lights]     # … plus any extra entities
  - climate                              # "Environment": thermostats, temperature, humidity, air quality, leak sensors
  - cover                                # "Shades": new ones in Home Assistant come onto the plan by themselves
  - vacuum
  - appliances                           # "Electronics": TV, speakers, fridge, dishwasher, washer, smart plugs … (no "All off")
  - security                             # "Protection": contacts, locks, alarm, leak / smoke / motion sensors, cameras, the door opener
  - name: Night
    icon: moon
    show: [light, cover]                 # whole categories: light, media, appliance, security, door, climate, cover
    entities: [lock.front_door, binary_sensor.living_room_window]
door: { open: button.front_door_open, doorbell: event.front_door_doorbell, at: [1140, 490] }
vacuum:
  entity: vacuum.roborock_s8
  dock: [960, 536]
  rooms: { "Wohnzimmer": living }        # optional: robot room name → room id
weather: weather.home      # default: first weather entity; false hides the tile
weather_panel: true        # today's weather (now, high, low) over the top left corner of the plan, on phones only; or { entity: weather.home }
thermostat_off: false      # default: thermostats offer no Off; true brings it back
indoor: [sensor.kitchen_temperature]   # default: all placed climate entities; false hides the tile
tiles:                     # own tiles
  - id: energy
    name: Energy
    icon: bolt
    entities: [sensor.home_power, { entity: sensor.energy_today, name: Today }]   # the first one large
    tap_action: { action: navigate, navigation_path: /energy }
  - id: camera
    card: { type: picture-entity, entity: camera.front_door }   # any Home Assistant card
    size: [1, 2]           # width, height in tiles (a card: 2 high by default)
  - id: living
    name: Living room      # optional heading
    buttons:               # three per tile of width, one row per tile of height
      - light.living_room_ceiling
      - { entity: scene.movie_time, name: Movie, icon: tv }
      - { name: Energy, icon: bolt, tap_action: { action: navigate, navigation_path: /energy } }
    size: [1, 1]
modes_label: Dashboard mode
theme: dark                # dark (default) | light | auto (follows Home Assistant's dark mode)
light_scenes: true         # Golden hours / Relax buttons for rooms with a "… Daylight" script; false = none
room_light_status: false   # hides "3 on" / "Off" under room names on the Lights layer
room_icon_style: sign      # look of the room icons: sign (default, a square colored sign) | color (only the icon) | plain | watermark (large and gray, behind the devices)
room_icon_color: "#2a9d8f" # its color (watermark: gray without it)
label_size: 1.1            # font size of all room names; icon_size: the room icons; button_size: the lights and devices
icon_size: 1.2             # (1 = normal, 0.5 – 3; a room's own label_size / icon_size wins)
button_size: 1.2
layer_card: false          # hides the layer card (Mode / All off); weather: false and indoor: false hide those tiles
layout: auto               # auto | desktop | mobile
fit: screen                # screen (fill the visible height) | width
widgets:                   # laptop: optional fixed positions of the tiles (normally automatic)
  card: { rect: [0, 660, 580, 900], size: small }     # the layer card: normal | small | mini; a bare [x1, y1, x2, y2] is fine too
  bar: { direction: horizontal }                      # the layer bar: vertical (default) | horizontal
  energy: [580, 660, 760, 900]                        # own tiles by their id
mobile:
  rotate: auto             # auto | 0 | 90 | -90
  widgets:                 # phone: its own places, in the turned plan (the editor sets them)
    card: { place: plan, size: mini }      # below (default) | plan – a rect puts it into the plan as well
    bar: { place: plan, direction: vertical }   # bottom (default) | plan; horizontal by default
```

| Entity option | Meaning |
|---|---|
| `at` | Position in cm. Without `at`, the entity only appears in its room's pop-up (`room:` needed). |
| `room` | Room id. By default it is the room under the marker. |
| `name`, `icon` | Override the name and symbol. Symbols include `bulb`, `ceiling`, `chandelier`, `pendant`, `lamp`, `floorlamp`, `desklamp`, `strip`, `spot`, `wall`, `sprout`, `candle`, `plug`, `fan`, `lock`, `blinds`, `thermo` …, or any `mdi:` icon. |
| `watt`, `power` | Rated power (estimate × brightness) or a power sensor |
| `kelvin`, `color` | Display colour for lamps without colour information |
| `group` | Lights only: more bulbs that make one fixture with this one (see *Fixtures*) |
| `beams` | 1–6 light cones (spots) instead of a round glow |
| `width` | Lights only: a wide button of this length in cm (see *Light strips*) |
| `scene` | With `width`: the `select` entity that lists the light's scenes |
| `reach` | Glow radius in cm |
| `plan: false` | No button on the plan (glow and pop-up tile only) |
| `opening` | Window and door contacts: shown on the nearest window / front door of their room automatically. `true` puts any entity there (door opener, lock, switch …), `false` keeps it a round button. |
| `tap_action`, `hold_action`, `double_tap_action` | What tapping, holding and double tapping the button do, in [Home Assistant's action schema](https://www.home-assistant.io/dashboards/actions/): `toggle`, `more-info`, `navigate`, `url`, `perform-action`, `assist`, `fire-dom-event`, `none`, each with an optional `confirmation`. Without them: a tap switches lamps and switches, moves covers, runs scenes and opens the room for everything else; holding opens the room. A hold action also applies in the room pop-up (instead of the device page). |

| Tile option | Meaning |
|---|---|
| `id` | Name for its position under `widgets` (the editor sets it) |
| `name`, `icon` | Title and symbol. Default: the first value's name and symbol. |
| `entities` | Values: entity ids or `{ entity, name }`. The first one is shown large. A tap opens its info dialog, holding its device page. |
| `buttons` | Buttons instead of values: entity ids or `{ entity, name, icon, tap_action, hold_action, double_tap_action }` – without an entity only the action. A tap switches the device like on the plan (lamps, switches, covers, scenes …, else its info), holding opens its device page. |
| `card` | Any Home Assistant card instead of values. It keeps its own look, without its background. |
| `size` | `[width, height]` in tiles |
| `tap_action`, `hold_action`, `double_tap_action` | As for entities |

Furniture kinds: `sofa armchair bed bed_single table round_table chair desk wardrobe shelf sideboard tv counter fridge bath shower toilet sink washer plant rug stairs block`. A `tv` piece glows while a media player in the room is on.


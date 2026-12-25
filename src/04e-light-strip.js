/* ---------------------------------------------------------------- Light strips: a wide button for a long light
 * A light with `width: 700` (cm) is drawn as a wide pill instead of a round button: symbol, name and what it is doing.
 * It may stand outside the rooms (lights along the roof, below the garden …) – the plan then makes room for it.
 * `scene: select.…` is the entity that lists its scenes (Govee, WLED …). The strip shows the running scene, and a tap
 * offers to switch it off and to pick another scene. Without `scene` the light's own effects are used. */
const STRIP_H = 52;   // as high as a lamp's button (× --u)
/* the space a strip takes on the plan, in cm */
function stripRect(at, width, D, upright) {
  const l = width / 2, h = (STRIP_H / 2) * D, [dx, dy] = upright ? [h, l] : [l, h];
  return [at[0] - dx, at[1] - dy, at[0] + dx, at[1] + dy];
}
/* strips of the other floors, so that all floors keep the same outline and scale */
const stripsOf = (entityLists) => entityLists.flat().map((e) => e && typeof e === 'object' && domainOf(String(e.entity || '')) === 'light' && +e.width > 0 && e.plan !== false && normPt(e.at) ? { at: normPt(e.at), width: +e.width } : null).filter(Boolean);

/* "Scene: Christmas Eve" → { group: 'Scene', name: 'Christmas Eve' } */
function sceneParts(opt) {
  const s = String(opt ?? '').replace(/\s+/g, ' ').trim(), m = /^(DIY|Scene|Snapshot|Music):\s*(.+)$/i.exec(s);
  return m ? { group: m[1], name: m[2] } : { group: '', name: s };
}
const sceneKey = (s) => sceneParts(s).name.toLowerCase();
/* a symbol that fits the scene's name, for scenes without a picture of their own (DIY scenes, snapshots …) */
const SCENE_ICONS = [
  [/christmas tree|pine/, 'mdi:pine-tree'], [/candy cane/, 'mdi:candycane'], [/christmas bell/, 'mdi:bell'], [/gift|birthday/, 'mdi:gift'],
  [/christmas|xmas|red (white )?green|green (white |and )*red|red white gree/, 'mdi:pine-tree'], [/new year|firework|confetti/, 'mdi:firework'], [/hanukkah/, 'mdi:candelabra'],
  [/halloween/, 'mdi:halloween'], [/easter/, 'mdi:egg-easter'], [/patrick|leprechaun/, 'mdi:clover'], [/valentine|romantic|love|care|hug/, 'mdi:heart'],
  [/thanksgiving/, 'mdi:turkey'], [/mother|father|children|baby/, 'mdi:human-male-female-child'], [/diwali|candle/, 'candle'], [/sunrise|morning/, 'sunrise'], [/sunset|dusk|twilight|afternoon/, 'sunset'],
  [/snow|winter|sled/, 'snowflake'], [/fire|flame/, 'flame'], [/rain\b|downpour/, 'rain'], [/rainbow|colorful|gradient/, 'mdi:looks'], [/moon|night/, 'moon'], [/star|galaxy|universe|nebula|milky|aurora/, 'mdi:star-four-points'],
  [/mercury|venus|earth|mars|jupiter|saturn|uranus|neptune/, 'mdi:planet'], [/sea|wave|beach|shore|river|flow|sail/, 'mdi:waves'], [/flower|blossom|sunflower|spring/, 'mdi:flower'],
  [/forest|grove|wood|grass|field|leaves|fall|herbal|haystack/, 'leaf'], [/mountain|desert|cave/, 'mdi:image-filter-hdr'], [/party|danc|carnival|festival|parade|music/, 'mdi:party-popper'],
  [/game|sport|a&m/, 'mdi:trophy'], [/sun|summer|bright|warm|white/, 'sun'], [/off/, 'power'],
];
const sceneIcon = (opt) => { const k = sceneKey(opt), hit = SCENE_ICONS.find(([re]) => re.test(k)); return hit ? hit[1] : 'sparkle'; };

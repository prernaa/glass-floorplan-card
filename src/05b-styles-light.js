/* ================================================================== Light mode (theme: light, or auto with a light Home Assistant theme)
 * The same glass, frosted white on the dashboard's own background (a pale one of its own in the editor and in the departures views): text and edges turn dark, lamp light stays warm. */
const STYLES_L = `
.root.lt { --ip: rgba(28, 28, 30, .74); --t1: #1c1c1e; --t2: rgba(60, 60, 67, .66); --t3: rgba(60, 60, 67, .42); background: #e9ebf0; color: var(--t1); }
.root.lt:not(.ev):not([data-type^="departures"]) { background: none; }
.root.lt:not(.ev):not([data-type^="departures"]) .bg { display: none; }
.lt ha-icon, .lt ha-state-icon { color: rgba(28, 28, 30, .78); }
.lt .bg .g1, .lt .bg .g2 { filter: saturate(.8) brightness(1.5); opacity: calc(var(--warm) * .45); }
.lt .bg .g3 { opacity: .25; }
.lt .bg .g4 { opacity: calc(var(--day) * .35); }
.lt .bg .dots { background-image: radial-gradient(circle, rgba(0, 0, 0, .09) .8px, rgba(0, 0, 0, 0) 1.25px); }
.lt .pas { background: rgba(0, 0, 0, .07); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .04); }
.lt .win { background: rgb(110, 150, 200); box-shadow: 0 0 calc(6 * var(--u)) rgba(110, 150, 200, .35); }
.lt .win.fd { background: #6b7280; box-shadow: none; }
.lt .win.fd.open { background: rgb(var(--green)); }
.lt .win.cv::after { background: rgba(70, 74, 86, .9); box-shadow: none; }

.lt .room { background: linear-gradient(165deg, rgba(255, 255, 255, .86), rgba(255, 255, 255, .66) 55%, rgba(255, 255, 255, .6)), rgba(255, 255, 255, .4);
  box-shadow: 0 calc(8 * var(--u)) calc(26 * var(--u)) rgba(30, 40, 60, .08); }
.lt .room::after { box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .1), inset 0 1px 0 rgba(255, 255, 255, .9); }
.lt .room:hover::after { box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .16); }
.lt .room.lit { background: linear-gradient(165deg, rgba(255, 250, 240, .92), rgba(255, 244, 226, .72)), rgba(255, 255, 255, .4);
  box-shadow: 0 0 calc(26 * var(--u)) rgba(var(--lc), .22), 0 calc(8 * var(--u)) calc(26 * var(--u)) rgba(30, 40, 60, .08); }
.lt .room.lit::after { box-shadow: inset 0 0 0 1.5px rgba(var(--lc), .75); }
.lt .room.shape .rol path { stroke: rgba(0, 0, 0, .1); }
.lt .room.shape:hover .rol path { stroke: rgba(0, 0, 0, .22); }
.lt .room.sel { background: linear-gradient(165deg, rgba(var(--blue), .2), rgba(var(--blue), .08)), rgba(255, 255, 255, .8); }
.lt .room.cur { background: linear-gradient(165deg, rgba(var(--blue), .14), rgba(var(--blue), .05)), rgba(255, 255, 255, .8); }
.lt .rl b { text-shadow: none; }
.lt .fu { background: linear-gradient(165deg, rgba(0, 0, 0, .05), rgba(0, 0, 0, .03)); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .08); }
.lt .fu.rug { background: rgba(0, 0, 0, .02); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .05); }
.lt .rgl i.dl, .lt .rgl i.dl.up, .lt .rgl i.dl.r, .lt .rgl i.dl.l { opacity: .35; }

.lt .lamp .disc, .lt .dev .disc { background: rgba(255, 255, 255, .9); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .08), 0 4px 12px rgba(30, 40, 60, .16); }
.lt .lamp > .ic, .lt .dev > .ic { color: rgba(28, 28, 30, .72); }
.lt .lamp.on .disc, .lt .dev.on .disc { box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .06), 0 4px 16px rgba(var(--c), .55); }
.lt .lamp .ring circle, .lt .dev .ring circle { stroke: rgba(0, 0, 0, .12); }
.lt .dev.val.sens .disc { background: rgba(255, 255, 255, .8); }
.lt .dev .act { background: rgba(255, 255, 255, .95); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .12); }

.lt .tip { background: rgba(255, 255, 255, .94); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .06), 0 10px 28px rgba(30, 40, 60, .18); }
.lt .tabs, .lt .fls { background: linear-gradient(165deg, rgba(255, 255, 255, .85), rgba(255, 255, 255, .7));
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .07), 0 8px 26px rgba(30, 40, 60, .12); }
.lt .tabs button, .lt .fls button { color: rgba(28, 28, 30, .7); }
.lt .tabs button:not(.act):hover, .lt .fls button:not(.act):hover { background: rgba(0, 0, 0, .05); }
.lt .tabs .knob, .lt .fls button.act { background: linear-gradient(180deg, #2c2c30, #1c1c1e); box-shadow: 0 2px 10px rgba(0, 0, 0, .22); }
.lt .tabs button.act, .lt .tabs button.act ha-icon, .lt .fls button.act, .lt .fls button.act ha-icon { color: #fff; }

.lt .gcard, .lt .card, .lt .empty-plan > div { background: linear-gradient(160deg, rgba(255, 255, 255, .88), rgba(255, 255, 255, .72));
  box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .06), inset 0 1px 0 #fff, 0 calc(12 * var(--u)) calc(32 * var(--u)) rgba(30, 40, 60, .12); }
.lt .card.tap:hover { background: linear-gradient(160deg, #fff, rgba(255, 255, 255, .82)); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .1), 0 calc(12 * var(--u)) calc(32 * var(--u)) rgba(30, 40, 60, .16); }
.lt .segs i, .lt .prog { background: rgba(0, 0, 0, .09); }
.lt .gbtn.glass { background: rgba(0, 0, 0, .05); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .07); }
.lt .gbtn.glass:hover { background: rgba(0, 0, 0, .09); }
.lt .gbtn.white { background: linear-gradient(180deg, #2c2c30, #1c1c1e); color: #fff; box-shadow: 0 4px 14px rgba(0, 0, 0, .18); }

.lt .scrim { background: rgba(230, 232, 238, .3); -webkit-backdrop-filter: blur(22px) saturate(120%); backdrop-filter: blur(22px) saturate(120%); }
.lt .pshell { background: linear-gradient(165deg, rgba(255, 255, 255, .9), rgba(255, 255, 255, .76)), rgba(246, 247, 250, .6);
  box-shadow: inset 0 1px 0 #fff, 0 40px 120px rgba(30, 40, 60, .22), 0 12px 34px rgba(30, 40, 60, .14); }
.lt .pshell::before { background: linear-gradient(145deg, rgba(0, 0, 0, .08), rgba(0, 0, 0, .03)); }
.lt .lamp.wide:not(.on) > .wic, .lt .lamp.wide:not(.on) > .wtx { color: rgba(28, 28, 30, .72); }
.lt .mfind { background: rgba(236, 237, 242, .98); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .08); }
.lt .menu { background: linear-gradient(160deg, rgba(255, 255, 255, .95), rgba(246, 247, 250, .95)); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .07), 0 26px 70px rgba(30, 40, 60, .25); }
.lt .hvac { background: rgba(0, 0, 0, .06); box-shadow: none; }
.lt .hvac .knob { background: #fff; box-shadow: 0 2px 6px rgba(0, 0, 0, .12); }
.lt .room.lit .rl span { color: rgba(60, 50, 30, .72); }
.lt .slide { background: rgba(0, 0, 0, .06); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .06), inset 0 1px 2px rgba(0, 0, 0, .08); }
.lt .slide::before { background: linear-gradient(90deg, rgba(0, 0, 0, .02), rgba(0, 0, 0, .07)); }
.lt .slide .tx { background-image: linear-gradient(90deg, rgba(60, 60, 67, .5) 0%, rgba(28, 28, 30, .95) 50%, rgba(60, 60, 67, .5) 100%); }
.lt .slide .kb { background: linear-gradient(180deg, #2c2c30, #1c1c1e); color: #fff; box-shadow: 0 3px 10px rgba(0, 0, 0, .25); }
.lt .hs { background: rgba(0, 0, 0, .07); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .05); }
.lt .hs .fl { background: rgba(28, 28, 30, .82); }
.lt .hs .ic { color: rgba(255, 255, 255, .9); }
.lt .hs.bri .fl { background: rgb(var(--c)); }
.lt .hs.bri .ic { color: inherit; }
.lt .tile:not(.cov) .tb { background: rgba(0, 0, 0, .05); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .06); }
.lt.m .tabs.dock { background: linear-gradient(165deg, rgba(255, 255, 255, .9), rgba(255, 255, 255, .78)); box-shadow: inset 0 0 0 1px rgba(0, 0, 0, .07), 0 14px 40px rgba(30, 40, 60, .2); }
.lt.m .card.tap:hover { background: linear-gradient(160deg, rgba(255, 255, 255, .88), rgba(255, 255, 255, .72)); }
`;

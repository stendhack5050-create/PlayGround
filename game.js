(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const SVG_NS = "http://www.w3.org/2000/svg";
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const randomInt = (n) => Math.floor(Math.random() * n);
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SAVE_KEY = "conquer-campaign-v1";
  const MUTE_KEY = "conquer-muted-v1";

  /* ═══════════════════════════════════════════════════════════
     Houses and banners
     ═══════════════════════════════════════════════════════════ */

  const FACTIONS = {
    green: {
      id: "green",
      name: "Verdant Cross",
      short: "Verdant",
      house: "The Verdant Cross",
      color: "#3da873",
      wash: "#557b61",
      dark: "#11241a",
      light: "#9adab4",
      cardinal: "Northwest",
      motto: "Root deep. Strike true.",
      lore: "Patient keepers of the old wood, sworn to bury their dead beneath the pines they defend.",
      cardRegion: "Woodland · Northwest",
    },
    gold: {
      id: "gold",
      name: "Gilded Star",
      short: "Gilded",
      house: "The Gilded Star",
      color: "#e0b342",
      wash: "#8c794a",
      dark: "#33280e",
      light: "#f2d282",
      cardinal: "Northeast",
      motto: "We rise with the sun.",
      lore: "Coin, cavalry, and a crown of borrowed light. The Star has never lost a war it could buy.",
      cardRegion: "Plains · Northeast",
    },
    red: {
      id: "red",
      name: "Crimson Eagle",
      short: "Crimson",
      house: "The Crimson Eagle",
      color: "#d25047",
      wash: "#855952",
      dark: "#351513",
      light: "#efa49b",
      cardinal: "Southeast",
      motto: "The sky remembers every fall.",
      lore: "Hill clans and ash-priests who measure a leader by the enemies left standing. They do not kneel.",
      cardRegion: "Highlands · Southeast",
    },
    blue: {
      id: "blue",
      name: "Azure Lotus",
      short: "Azure",
      house: "The Azure Lotus",
      color: "#4788d6",
      wash: "#526f8e",
      dark: "#14273f",
      light: "#9dc7f1",
      cardinal: "Southwest",
      motto: "Still water cuts deepest.",
      lore: "Harbour lords and river wardens. Their fleets are gone, but their ledgers remember every debt.",
      cardRegion: "Coast · Southwest",
    },
  };

  const FACTION_ORDER = ["green", "gold", "red", "blue"];
  const REGION_INFO = {
    green: { name: "Verdant March", bonus: 2, home: true },
    gold: { name: "Solar Expanse", bonus: 2, home: true },
    red: { name: "Ember Wastes", bonus: 2, home: true },
    blue: { name: "Tidal Reach", bonus: 2, home: true },
    neutral: { name: "The Crownway", bonus: 3, home: false },
  };

  function flagSVG(id) {
    const open = '<svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
    if (id === "green") {
      return `${open}
        <rect width="120" height="80" fill="#2f9d63"/>
        <path d="M48 0h24v30h48v20H72v30H48V50H0V30h48Z" fill="#f3ecd9" stroke="#0c1e15" stroke-width="3" stroke-linejoin="round"/>
        <g transform="translate(60 40)">
          <circle r="23" fill="#f3ecd9" stroke="#0c1e15" stroke-width="3"/>
          <path d="M-6 -18H6L4 -8H18V8H4L6 18H-6L-4 8H-18V-8H-4Z" fill="#3a9c66" stroke="#0c1e15" stroke-width="2.4" stroke-linejoin="round"/>
          <rect x="-4.5" y="-4.5" width="9" height="9" transform="rotate(45)" fill="#0c1e15"/>
        </g>
      </svg>`;
    }
    if (id === "red") {
      return `${open}
        <rect width="120" height="80" fill="#0d0e0b"/>
        <rect y="22" width="120" height="36" fill="#d23f3d"/>
        <g transform="translate(60 40)">
          <circle r="24" fill="#f3ecd9" stroke="#0b0b09" stroke-width="3"/>
          <g transform="translate(0 1)">
            <g fill="#cc3735" stroke="#0b0b09" stroke-width="1.3" stroke-linejoin="round">
              <path d="M-4 -9C-11 -15-18 -17-23 -15-20 -10-14 -5-6 -2-12 -2-18 0-21 3-15 4-9 3-4 1Z"/>
              <path d="M4 -9C11 -15 18 -17 23 -15 20 -10 14 -5 6 -2 12 -2 18 0 21 3 15 4 9 3 4 1Z"/>
              <path d="M-4 -13C-6 -5-5 4-2 10L0 16 2 10C5 4 6 -5 4 -13Z"/>
              <path d="M-4 8L-6 17 0 13 6 17 4 8Z"/>
              <circle cy="-15" r="4.2"/>
            </g>
            <path d="M3 -17l7 2-7 2Z" fill="#e0a93b" stroke="#0b0b09" stroke-width="1"/>
            <circle cx="-1.3" cy="-16" r="1" fill="#0b0b09"/>
            <path d="M-8 -6L-15 -9M-7 -3L-13 -5M8 -6L15 -9M7 -3L13 -5" stroke="#5c1714" stroke-width=".8" fill="none" opacity=".75"/>
          </g>
        </g>
      </svg>`;
    }
    if (id === "gold") {
      return `${open}
        <rect width="120" height="80" fill="#e5ba43"/>
        <rect y="23" width="120" height="34" fill="#f3ecd9"/>
        <g transform="translate(60 40)">
          <circle r="25" fill="#f3ecd9" stroke="#9a7424" stroke-width="2.4"/>
          <g fill="#dfb13c" stroke="#8c6420" stroke-width="1.3" stroke-linejoin="round">
            <path d="M-3 -2C-12-9-23-12-35-9c7 5 15 9 25 12-12-1-22 2-30 8 12 3 25 0 37-6Z"/>
            <path d="M3 -2C12-9 23-12 35-9c-7 5-15 9-25 12 12-1 22 2 30 8-12 3-25 0-37-6Z"/>
            <polygon points="0,-18 5,-7 17,-6 8,2 11,14 0,8 -11,14 -8,2 -17,-6 -5,-7"/>
          </g>
          <circle r="4" fill="#8c6420" stroke="#f3ecd9" stroke-width="1"/>
        </g>
      </svg>`;
    }
    if (id === "blue") {
      return `${open}
        <rect width="120" height="80" fill="#3e7cc8"/>
        <rect y="23" width="120" height="34" fill="#f1ecdd"/>
        <g transform="translate(60 40)">
          <circle r="25" fill="#f1ecdd" stroke="#18385f" stroke-width="2.2"/>
          <path d="M0-21 18-11 18 11 0 21-18 11-18-11Z" fill="none" stroke="#3e7cc8" stroke-width="1.1" opacity=".55"/>
          <g fill="#3f7fca" stroke="#17365f" stroke-width="1.4" stroke-linejoin="round">
            <path d="M0-18C7-8 7 3 0 13-7 3-7-8 0-18Z"/>
            <path d="M-2 10C-12 7-18-1-18-11-10-8-4 0 0 10Z"/>
            <path d="M2 10C12 7 18-1 18-11 10-8 4 0 0 10Z"/>
            <path d="M-4 12C-13 14-16 20-10 22-4 22-1 18 0 15Z"/>
            <path d="M4 12C13 14 16 20 10 22 4 22 1 18 0 15Z"/>
          </g>
          <circle cy="2" r="3" fill="#17365f"/>
        </g>
      </svg>`;
    }
    return flagSVG("green");
  }

  function setFlag(el, id) {
    if (el) el.innerHTML = flagSVG(id);
  }

  /* ═══════════════════════════════════════════════════════════
     The Shattered Crown — a 32-province hex continent
     ═══════════════════════════════════════════════════════════ */

  const SEEDS = [
    // Verdant Cross — northwest
    { r: 0, c: 1, name: "Thornwick", region: "green", terrain: "forest" },
    { r: 0, c: 2, name: "Elderwood", region: "green", terrain: "forest" },
    { r: 1, c: 0, name: "Mossvale", region: "green", terrain: "field" },
    { r: 1, c: 1, name: "Greenhollow", region: "green", terrain: "forest" },
    { r: 2, c: 0, name: "Ravenmoor", region: "green", terrain: "mountain" },
    { r: 2, c: 1, name: "Briar Glen", region: "green", terrain: "hill" },
    // Gilded Star — northeast
    { r: 0, c: 3, name: "Sunreach", region: "gold", terrain: "field" },
    { r: 0, c: 4, name: "Dawnkeep", region: "gold", terrain: "keep" },
    { r: 1, c: 4, name: "Amberfield", region: "gold", terrain: "field" },
    { r: 1, c: 5, name: "Goldcrest", region: "gold", terrain: "hill" },
    { r: 2, c: 4, name: "Highwind", region: "gold", terrain: "mountain" },
    { r: 2, c: 5, name: "Solmere", region: "gold", terrain: "field" },
    // Azure Lotus — southwest
    { r: 3, c: 0, name: "Tidefall", region: "blue", terrain: "coast" },
    { r: 3, c: 1, name: "Saltmere", region: "blue", terrain: "coast" },
    { r: 4, c: 0, name: "Reedwater", region: "blue", terrain: "field" },
    { r: 4, c: 1, name: "Moonharbor", region: "blue", terrain: "coast" },
    { r: 5, c: 1, name: "Azureford", region: "blue", terrain: "hill" },
    { r: 5, c: 2, name: "Deepfen", region: "blue", terrain: "forest" },
    // Crimson Eagle — southeast
    { r: 3, c: 4, name: "Emberfall", region: "red", terrain: "volcano" },
    { r: 3, c: 5, name: "Cinderwatch", region: "red", terrain: "mountain" },
    { r: 4, c: 4, name: "Ashenridge", region: "red", terrain: "mountain" },
    { r: 4, c: 5, name: "Bloodstone", region: "red", terrain: "keep" },
    { r: 5, c: 3, name: "Foxfire", region: "red", terrain: "forest" },
    { r: 5, c: 4, name: "Duskvale", region: "red", terrain: "hill" },
    // The Crownway — neutral heart
    { r: 1, c: 2, name: "The Narrows", region: "neutral", terrain: "forest" },
    { r: 1, c: 3, name: "Crown Crossroads", region: "neutral", terrain: "keep" },
    { r: 2, c: 2, name: "Old Concord", region: "neutral", terrain: "field" },
    { r: 2, c: 3, name: "Kings Seat", region: "neutral", terrain: "keep" },
    { r: 3, c: 2, name: "The Pale", region: "neutral", terrain: "field" },
    { r: 3, c: 3, name: "Broken Crown", region: "neutral", terrain: "mountain" },
    { r: 4, c: 2, name: "Wayfarer's Rest", region: "neutral", terrain: "hill" },
    { r: 4, c: 3, name: "Heartland", region: "neutral", terrain: "field" },
  ];

  const HEX_R = 66;
  const HEX_W = Math.sqrt(3) * HEX_R;
  const ROW_STEP = HEX_R * 1.5;
  const MAP_W = 800;
  const MAP_H = 720;

  const MAP = SEEDS.map((s, index) => {
    const cx = 40 + HEX_W / 2 + s.c * HEX_W + (s.r % 2 ? HEX_W / 2 : 0);
    const cy = 58 + HEX_R + s.r * ROW_STEP;
    return {
      ...s,
      index,
      id: `${s.r}-${s.c}`,
      cx,
      cy,
      neighbors: [],
    };
  });
  const TERRITORY_BY_ID = new Map(MAP.map((t) => [t.id, t]));
  const TERRITORY_BY_RC = new Map(MAP.map((t) => [`${t.r},${t.c}`, t]));

  for (const t of MAP) {
    const odd = t.r % 2 === 1;
    const offsets = odd
      ? [[0, -1], [1, -1], [-1, 0], [1, 0], [0, 1], [1, 1]]
      : [[-1, -1], [0, -1], [-1, 0], [1, 0], [-1, 1], [0, 1]];
    for (const [dc, dr] of offsets) {
      const n = TERRITORY_BY_RC.get(`${t.r + dr},${t.c + dc}`);
      if (n) t.neighbors.push(n.id);
    }
  }

  function hexPoints(radius = HEX_R - 1.4) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 180) * (60 * i - 30);
      pts.push(`${(Math.cos(angle) * radius).toFixed(2)},${(Math.sin(angle) * radius).toFixed(2)}`);
    }
    return pts.join(" ");
  }

  function terrainIcon(type) {
    switch (type) {
      case "forest":
        return `<path d="M-26 38v-9m0 9-7-6m7 6 7-6m-7-3-6-5m6 5 6-5"/>
                <path d="M22 43v-8m0 8-6-5m6 5 6-5m-6-3-5-4m5 4 5-4"/>`;
      case "mountain":
        return `<path d="M-25 40l9-17 7 11 6-15 12 21Z"/><path d="M-3 34l4-6 3 5"/>`;
      case "hill":
        return `<path d="M-28 40c5-9 12-11 18-4 5-8 14-8 19 0"/><path d="M-17 33c2-3 5-4 8-2"/><path d="M24 44h8"/>`;
      case "field":
        return `<path d="M-27 43v-13m0 5-4-3m4 6 4-3m0 5v-14m0 5-4-3m4 6 4-3M23 44v-11m0 4-4-3m4 6 4-3"/>`;
      case "coast":
        return `<path d="M-30 37c4-4 8-4 12 0s8 4 12 0 8-4 12 0"/><path d="M-24 44c3-3 6-3 9 0s6 3 9 0 6-3 9 0"/>`;
      case "keep":
        return `<path d="M-6 42V25h5v-4h4v4h4v-4h4v4h5v17Z"/><path d="M1 42v-8h6v8"/><path d="M-14 43h30"/>`;
      case "volcano":
        return `<path d="M-25 43l9-19 6 8 4-5 7 16Z"/><path d="M-2 22c-3-4 3-6 1-10 5 3 7 7 3 10"/>`;
      default:
        return "";
    }
  }

  function seaDecorSVG() {
    const waves = [];
    [
      [60, 100, 42], [688, 92, 30], [736, 200, 44], [58, 250, 36], [50, 480, 50],
      [742, 482, 38], [96, 610, 34], [697, 576, 46], [44, 690, 28], [760, 680, 32],
    ].forEach(([x, y, w], i) => {
      waves.push(`<path class="sea-line" d="M${x} ${y}c${w * 0.2} -4 ${w * 0.3} -4 ${w * 0.5} 0s${w * 0.3} 4 ${w * 0.5} 0"/>`);
      if (i % 2 === 0) waves.push(`<path class="sea-line" d="M${x + 12} ${y + 8}c${w * 0.16} -3 ${w * 0.26} -3 ${w * 0.42} 0s${w * 0.26} 3 ${w * 0.42} 0" opacity=".55"/>`);
    });
    return `
      <rect width="${MAP_W}" height="${MAP_H}" fill="url(#seaGrad)"/>
      <rect width="${MAP_W}" height="${MAP_H}" fill="url(#seaGlow)"/>
      <g>
        ${waves.join("")}
        <path class="sea-route" d="M72 320C185 280 236 185 340 160s230 30 390-42"/>
        <path class="sea-route" d="M100 590C200 535 230 470 340 452s262 2 370 64"/>
        <path class="sea-route" d="M124 92c76 38 138 88 188 188s44 222 92 330" opacity=".5"/>
        <ellipse class="sea-isle" cx="92" cy="370" rx="17" ry="9" transform="rotate(-18 92 370)"/>
        <ellipse class="sea-isle" cx="706" cy="286" rx="24" ry="11" transform="rotate(22 706 286)"/>
        <ellipse class="sea-isle" cx="736" cy="600" rx="12" ry="6" transform="rotate(-14 736 600)"/>
        <path class="sea-isle" d="M52 540l13 10 19-3 7 12-23 7-20-9Z"/>
        <path class="sea-isle" d="M672 138l15-9 16 6 5 11-17 8-19-6Z"/>
        <text class="sea-label" x="104" y="214" transform="rotate(-88 104 214)">THE DROWNED COAST</text>
        <text class="sea-label" x="710" y="368" transform="rotate(84 710 368)">MARE UMBRA</text>
        <text class="map-title" x="400" y="28">THE SUNDERED REALM</text>
        <text class="map-subtitle" x="400" y="44">HOLD THE CROWNWAY · BREAK THE BANNERS</text>
      </g>
      <g class="compass" transform="translate(714 620) scale(.72)">
        <circle r="52" fill="none" stroke="currentColor" stroke-width="1"/>
        <circle r="41" fill="none" stroke="currentColor" stroke-width=".6" stroke-dasharray="2 5"/>
        <path d="M0-46 7-7 46 0 7 7 0 46-7 7-46 0-7-7Z" fill="currentColor" opacity=".55"/>
        <path d="M0-34 5-5 34 0 5 5 0 34-5 5-34 0-5-5Z" fill="#0a1410"/>
        <circle r="3.5" fill="currentColor"/>
        <text x="0" y="-59" text-anchor="middle" fill="currentColor" font-size="10" font-family="Georgia,serif">N</text>
      </g>
      <g class="compass" transform="translate(76 660) scale(.45)" opacity=".6">
        <circle r="36" fill="none" stroke="currentColor" stroke-width="1"/>
        <path d="M0-32 5-5 32 0 5 5 0 32-5 5-32 0-5-5Z" fill="currentColor" opacity=".6"/>
        <path d="M0-24 3-3 24 0 3 3 0 24-3 3-24 0-3-3Z" fill="#0a1410"/>
      </g>
    `;
  }

  function miniFlagSymbols() {
    return `
      <symbol id="mini-green" viewBox="0 0 30 20">
        <rect width="30" height="20" fill="#2f9d63"/>
        <path d="M12 0h6v6h12v8H18v6h-6v-6H0V6h12Z" fill="#f3ecd9" stroke="#0c1e15" stroke-width="1.4"/>
        <circle cx="15" cy="10" r="3.4" fill="#0c1e15"/>
      </symbol>
      <symbol id="mini-red" viewBox="0 0 30 20">
        <rect width="30" height="20" fill="#0d0e0b"/>
        <rect y="5.5" width="30" height="9" fill="#d23f3d"/>
        <circle cx="15" cy="10" r="4.2" fill="#f3ecd9" stroke="#0b0b09" stroke-width="1"/>
        <path d="M15 7.5l1 2.5h2.6l-2 1.7.7 2.5-2.3-1.5-2.3 1.5.7-2.5-2-1.7H14Z" fill="#cc3735"/>
      </symbol>
      <symbol id="mini-gold" viewBox="0 0 30 20">
        <rect width="30" height="20" fill="#e5ba43"/>
        <rect y="5.5" width="30" height="9" fill="#f3ecd9"/>
        <circle cx="15" cy="10" r="4.3" fill="#f3ecd9" stroke="#9a7424" stroke-width="1"/>
        <path d="M15 6.5l1 2.2 2.4.2-1.8 1.5.6 2.4-2.2-1.3-2.2 1.3.6-2.4-1.8-1.5 2.4-.2Z" fill="#dfb13c"/>
      </symbol>
      <symbol id="mini-blue" viewBox="0 0 30 20">
        <rect width="30" height="20" fill="#3e7cc8"/>
        <rect y="5.5" width="30" height="9" fill="#f1ecdd"/>
        <circle cx="15" cy="10" r="4.2" fill="#f1ecdd" stroke="#17365f" stroke-width="1"/>
        <path d="M15 6.3c1.3 1.6 1.3 3.5 0 5.2-1.3-1.7-1.3-3.6 0-5.2Z" fill="#3f7fca"/>
        <path d="M13 12.5c-1.8-.4-2.8-1.7-2.8-3.5 1.5.5 2.5 1.7 2.8 3.5Zm4 0c1.8-.4 2.8-1.7 2.8-3.5-1.5.5-2.5 1.7-2.8 3.5Z" fill="#3f7fca"/>
      </symbol>
      <symbol id="mini-neutral" viewBox="0 0 30 20">
        <rect width="30" height="20" fill="#a89772"/>
        <path d="M6 13V7l3 2 3-4 3 4 3-4 3 4 3-2v6Z" fill="none" stroke="#4a3c26" stroke-width="1.2"/>
        <path d="M4 15h22" stroke="#4a3c26" stroke-width="1.3"/>
        <path d="M13 3l2-2 2 2-2 2Z" fill="#4a3c26"/>
      </symbol>
    `;
  }

  function boardDefs() {
    return `
      <defs>
        <linearGradient id="seaGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#0b1917"/>
          <stop offset=".48" stop-color="#0a1513"/>
          <stop offset="1" stop-color="#07100f"/>
        </linearGradient>
        <radialGradient id="seaGlow" cx=".5" cy=".45" r=".62">
          <stop offset="0" stop-color="#3d6653" stop-opacity=".2"/>
          <stop offset=".6" stop-color="#1f3e32" stop-opacity=".06"/>
          <stop offset="1" stop-color="#000" stop-opacity=".28"/>
        </radialGradient>
        <pattern id="specks" width="21" height="21" patternUnits="userSpaceOnUse">
          <circle cx="3" cy="4" r=".8" fill="#1b2418"/>
          <circle cx="14" cy="9" r=".55" fill="#f2e6c9" opacity=".7"/>
          <circle cx="7" cy="16" r=".65" fill="#1b2418"/>
          <circle cx="19" cy="18" r=".5" fill="#1b2418"/>
        </pattern>
        <filter id="goldGlow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3.4" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        ${miniFlagSymbols()}
      </defs>
    `;
  }

  /* ═══════════════════════════════════════════════════════════
     DOM handles and board construction
     ═══════════════════════════════════════════════════════════ */

  const els = {
    menu: $("#menu"),
    game: $("#game"),
    board: $("#board"),
    factionGrid: $("#factionGrid"),
    bannerParade: $("#bannerParade"),
    selectionSeal: $("#selectionSeal"),
    selectionKicker: $("#selectionKicker"),
    selectionName: $("#selectionName"),
    selectionLore: $("#selectionLore"),
    selectionHome: $("#selectionHome"),
    startBtn: $("#startBtn"),
    resumeBtn: $("#resumeBtn"),
    howBtn: $("#howBtn"),
    menuSoundBtn: $("#menuSoundBtn"),
    playerCrest: $("#playerCrest"),
    playerFactionName: $("#playerFactionName"),
    provCount: $("#provCount"),
    armyCount: $("#armyCount"),
    enemyBar: $("#enemyBar"),
    soundBtn: $("#soundBtn"),
    pauseBtn: $("#pauseBtn"),
    turnBanner: $("#turnBanner"),
    toasts: $("#toasts"),
    dispatchText: $("#dispatchText"),
    ledgerIncome: $("#ledgerIncome"),
    ledgerHome: $("#ledgerHome"),
    ledgerCrown: $("#ledgerCrown"),
    ledgerHomeItem: $("#ledgerHomeItem"),
    ledgerCrownItem: $("#ledgerCrownItem"),
    phaseKicker: $("#phaseKicker"),
    phaseLabel: $("#phaseLabel"),
    hint: $("#hint"),
    reserveBox: $("#reserveBox"),
    poolCount: $("#poolCount"),
    autoBtn: $("#autoBtn"),
    endPhase: $("#endPhase"),
    battleModal: $("#battleModal"),
    battleTitle: $("#battleTitle"),
    battleRound: $("#battleRound"),
    attackerFlag: $("#attackerFlag"),
    defenderFlag: $("#defenderFlag"),
    attackerName: $("#attackerName"),
    defenderName: $("#defenderName"),
    attackerCount: $("#attackerCount"),
    defenderCount: $("#defenderCount"),
    attackerDice: $("#attackerDice"),
    defenderDice: $("#defenderDice"),
    battleMessage: $("#battleMessage"),
    chargeBtn: $("#chargeBtn"),
    withdrawBtn: $("#withdrawBtn"),
    helpModal: $("#helpModal"),
    pauseModal: $("#pauseModal"),
    pauseSoundBtn: $("#pauseSoundBtn"),
    resumeGameBtn: $("#resumeGameBtn"),
    pauseHelpBtn: $("#pauseHelpBtn"),
    restartBtn: $("#restartBtn"),
    resultModal: $("#resultModal"),
    resultPanel: $(".result-panel"),
    resultFlag: $("#resultFlag"),
    resultKicker: $("#resultKicker"),
    resultTitle: $("#resultTitle"),
    resultCopy: $("#resultCopy"),
    resultProvinces: $("#resultProvinces"),
    resultRound: $("#resultRound"),
    resultBattles: $("#resultBattles"),
    rematchBtn: $("#rematchBtn"),
    menuReturnBtn: $("#menuReturnBtn"),
  };

  let state = null;
  let selectedFaction = "green";
  let battle = null;
  let battleToken = 0;
  let aiToken = 0;
  let lastPool = -1;
  let helpReturn = "menu";
  let restartArmed = false;
  let restartTimer = null;

  function buildBoard() {
    els.board.innerHTML = `${boardDefs()}${seaDecorSVG()}<g id="territoryLayer"></g>`;
    const layer = $("#territoryLayer");
    const points = hexPoints();
    for (const t of MAP) {
      const g = document.createElementNS(SVG_NS, "g");
      g.setAttribute("class", "territory");
      g.setAttribute("transform", `translate(${t.cx.toFixed(2)} ${t.cy.toFixed(2)})`);
      g.setAttribute("data-id", t.id);
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("aria-label", `${t.name} province`);
      g.innerHTML = `
        <g class="tile-inner">
          <polygon class="hex-shadow" points="${points}" transform="translate(0 5)"/>
          <polygon class="land" points="${points}"/>
          <polygon class="tile-texture" points="${points}" fill="url(#specks)" opacity=".32"/>
          <g class="terrain">${terrainIcon(t.terrain)}</g>
          <polygon class="owner-ring" points="${points}"/>
          <g class="pennant" transform="translate(0 -43)">
            <use class="pennant-use" href="#mini-neutral" x="-13" y="-7" width="26" height="18"/>
          </g>
          <circle class="troop-badge" r="20.5"/>
          <text class="troop-text" x="0" y="1.5">4</text>
        </g>
      `;
      layer.appendChild(g);
    }
  }

  /* ═══════════════════════════════════════════════════════════
     Campaign state
     ═══════════════════════════════════════════════════════════ */

  function factionOf(id) {
    return FACTIONS[id] || null;
  }

  function ownedBy(faction) {
    if (!state) return [];
    return MAP.filter((t) => state.territories[t.id].owner === faction);
  }

  function armyOf(faction) {
    return ownedBy(faction).reduce((sum, t) => sum + state.territories[t.id].troops, 0);
  }

  function ownsWholeRegion(faction, region) {
    const provinces = MAP.filter((t) => t.region === region);
    return provinces.every((t) => state.territories[t.id].owner === faction);
  }

  function calcIncome(faction) {
    const count = ownedBy(faction).length;
    if (!count) return 0;
    let income = 1 + Math.floor(count / 4);
    if (ownsWholeRegion(faction, faction)) income += 2;
    if (ownsWholeRegion(faction, "neutral")) income += 3;
    return income;
  }

  function incomeBreakdown(faction) {
    const count = ownedBy(faction).length;
    const parts = [`${1 + Math.floor(count / 4)} from ${count} provinces`];
    if (ownsWholeRegion(faction, faction)) parts.push("+2 homeland");
    if (ownsWholeRegion(faction, "neutral")) parts.push("+3 Crownway");
    return parts.join(" · ");
  }

  function isAdjacent(aId, bId) {
    const t = TERRITORY_BY_ID.get(aId);
    return !!t && t.neighbors.includes(bId);
  }

  function createState(playerFaction) {
    const territories = {};
    for (const t of MAP) {
      const isHome = FACTIONS[t.region] !== undefined;
      territories[t.id] = {
        owner: isHome ? t.region : null,
        troops: isHome ? 4 : 2,
      };
    }
    return {
      playerFaction,
      turnFaction: playerFaction,
      round: 1,
      phase: "deploy",
      pool: 0,
      selected: null,
      fortifyUsed: false,
      battles: 0,
      gameOver: false,
      lastDispatch: "The Shattered Crown waits. Deploy your reserves.",
      territories,
    };
  }

  function snapshot() {
    if (!state || state.gameOver || state.phase === "ai") return null;
    return {
      v: 1,
      playerFaction: state.playerFaction,
      round: state.round,
      phase: state.phase,
      pool: state.pool,
      fortifyUsed: state.fortifyUsed,
      battles: state.battles,
      lands: MAP.map((t) => [t.id, state.territories[t.id].owner, state.territories[t.id].troops]),
    };
  }

  function saveGame() {
    const snap = snapshot();
    if (!snap) return;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(snap)); } catch (err) { /* private mode */ }
  }

  function readSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const snap = JSON.parse(raw);
      if (!snap || snap.v !== 1 || !FACTIONS[snap.playerFaction]) return null;
      if (!Array.isArray(snap.lands) || snap.lands.length !== MAP.length) return null;
      const owners = new Map(snap.lands.map(([id, owner, troops]) => [id, { owner, troops }]));
      for (const t of MAP) {
        const entry = owners.get(t.id);
        if (!entry || !Number.isFinite(entry.troops) || entry.troops < 1) return null;
        if (entry.owner !== null && !FACTIONS[entry.owner]) return null;
      }
      return snap;
    } catch (err) {
      return null;
    }
  }

  function refreshResume() {
    const snap = readSave();
    els.resumeBtn.hidden = !snap;
    return snap;
  }

  function beginHumanTurn(showBanner = true) {
    if (!state || state.gameOver) return;
    state.turnFaction = state.playerFaction;
    state.phase = "deploy";
    state.selected = null;
    state.fortifyUsed = false;
    state.pool = calcIncome(state.playerFaction);
    lastPool = -1;
    render();
    saveGame();
    if (showBanner) {
      showTurnBanner(state.playerFaction, "YOUR TURN", "YOUR TURN", `ROUND ${state.round} · ${state.pool} RESERVES`);
      Sound.turn();
    }
  }

  function startNewGame(factionId) {
    aiToken++;
    battleToken++;
    hideAllModals();
    state = createState(factionId);
    setFlag(els.playerCrest, factionId);
    els.playerFactionName.textContent = FACTIONS[factionId].name;
    els.menu.hidden = true;
    els.game.hidden = false;
    try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* ignore */ }
    buildBoard();
    beginHumanTurn(true);
    toast(`${FACTIONS[factionId].name} takes the field.`, FACTIONS[factionId].color);
  }

  function resumeGame() {
    const snap = readSave();
    if (!snap) {
      refreshResume();
      toast("No campaign found. Choose a banner.", "#d85d51");
      return;
    }
    aiToken++;
    battleToken++;
    hideAllModals();
    const territories = {};
    for (const [id, owner, troops] of snap.lands) territories[id] = { owner, troops };
    const phase = ["deploy", "attack", "fortify"].includes(snap.phase) ? snap.phase : "deploy";
    state = {
      playerFaction: snap.playerFaction,
      turnFaction: snap.playerFaction,
      round: Number.isFinite(snap.round) ? snap.round : 1,
      phase,
      pool: Number.isFinite(snap.pool) ? snap.pool : calcIncomeFor(snap.playerFaction, territories),
      selected: null,
      fortifyUsed: !!snap.fortifyUsed,
      battles: Number.isFinite(snap.battles) ? snap.battles : 0,
      gameOver: false,
      lastDispatch: "The map remembers your last orders. The war resumes.",
      territories,
    };
    setFlag(els.playerCrest, snap.playerFaction);
    els.playerFactionName.textContent = FACTIONS[snap.playerFaction].name;
    els.menu.hidden = true;
    els.game.hidden = false;
    buildBoard();
    render();
    showTurnBanner(snap.playerFaction, "CAMPAIGN RESTORED", "YOUR TURN", `ROUND ${state.round}`);
    toast("The map remembers your last orders.", FACTIONS[snap.playerFaction].color);
    Sound.turn();
  }

  function calcIncomeFor(faction, territories) {
    let count = 0;
    let home = 0;
    let neutral = 0;
    for (const t of MAP) {
      if (territories[t.id].owner === faction) {
        count++;
        if (t.region === faction) home++;
        if (t.region === "neutral") neutral++;
      }
    }
    if (!count) return 0;
    return 1 + Math.floor(count / 4) + (home === 6 ? 2 : 0) + (neutral === 8 ? 3 : 0);
  }

  /* ═══════════════════════════════════════════════════════════
     Rendering
     ═══════════════════════════════════════════════════════════ */

  function render() {
    if (!state) return;
    const player = state.playerFaction;
    const faction = FACTIONS[player];
    els.provCount.textContent = ownedBy(player).length;
    els.armyCount.textContent = armyOf(player);
    const homeHeld = MAP.filter((t) => t.region === player && state.territories[t.id].owner === player).length;
    const crownHeld = MAP.filter((t) => t.region === "neutral" && state.territories[t.id].owner === player).length;
    els.ledgerIncome.textContent = `+${calcIncome(player)}`;
    els.ledgerHome.textContent = `${homeHeld}/6`;
    els.ledgerCrown.textContent = `${crownHeld}/8`;
    els.ledgerHomeItem.classList.toggle("complete", homeHeld === 6);
    els.ledgerCrownItem.classList.toggle("complete", crownHeld === 8);
    els.dispatchText.textContent = state.lastDispatch || "The war continues.";
    renderEnemyBar();
    renderDock();
    renderTerritories();
    document.body.dataset.phase = state.phase;
    if (state.gameOver) els.endPhase.disabled = true;
  }

  function renderEnemyBar() {
    const player = state.playerFaction;
    els.enemyBar.innerHTML = FACTION_ORDER.filter((id) => id !== player).map((id) => {
      const f = FACTIONS[id];
      const count = ownedBy(id).length;
      const acting = state.phase === "ai" && state.turnFaction === id;
      return `
        <div class="enemy-chip${acting ? " acting" : ""}${count === 0 ? " fallen" : ""}" title="${f.name}" style="color:${f.color}">
          <div class="enemy-flag">${flagSVG(id)}</div>
          <div class="enemy-copy">
            <span class="enemy-name" style="color:${acting ? f.light : ""}">${f.name}</span>
            <span class="enemy-count" style="color:#eee3c8">${count}<small>PROVINCES</small></span>
          </div>
          <span class="pulse-dot" style="background:${f.color}"></span>
        </div>
      `;
    }).join("");
  }

  function renderDock() {
    if (!state) return;
    const f = FACTIONS[state.turnFaction];
    const human = state.turnFaction === state.playerFaction && state.phase !== "ai";
    const selectedT = state.selected ? TERRITORY_BY_ID.get(state.selected) : null;
    const selectedData = selectedT ? state.territories[selectedT.id] : null;

    if (state.gameOver) {
      els.phaseKicker.textContent = "CAMPAIGN ENDED";
      els.phaseLabel.textContent = "The realm is decided";
      els.hint.textContent = "The last banner stands alone.";
      els.poolCount.textContent = "0";
      els.endPhase.disabled = true;
      els.autoBtn.hidden = true;
      return;
    }

    if (state.phase === "ai") {
      els.phaseKicker.textContent = `ROUND ${state.round} · RIVAL TURN`;
      els.phaseLabel.textContent = `${f.name} moves`;
      els.hint.textContent = "The rival houses do not wait. Watch the borders.";
      els.poolCount.textContent = "0";
      els.autoBtn.hidden = true;
      els.endPhase.disabled = true;
      els.endPhase.textContent = "Rivals move…";
      return;
    }

    const phaseName = state.phase === "deploy" ? "REINFORCE" : state.phase === "attack" ? "INVADE" : "FORTIFY";
    els.phaseKicker.textContent = `ROUND ${state.round} · ${phaseName}`;
    els.poolCount.textContent = state.phase === "deploy" ? state.pool : "0";
    els.autoBtn.hidden = state.phase !== "deploy" || state.pool === 0;

    if (state.phase === "deploy") {
      els.phaseLabel.textContent = "Deploy reserves";
      if (selectedT) {
        els.hint.textContent = `${selectedT.name} · ${selectedData.troops} swords · ${state.pool} reserve${state.pool === 1 ? "" : "s"} left.`;
      } else {
        els.hint.textContent = state.pool > 0
          ? `Tap your provinces to place ${state.pool} reserve${state.pool === 1 ? "" : "s"}.`
          : "All reserves deployed. The border is waiting.";
      }
      els.endPhase.textContent = "To battle";
      els.endPhase.disabled = state.pool > 0;
    } else if (state.phase === "attack") {
      els.phaseLabel.textContent = "Choose your target";
      if (selectedT) {
        els.hint.textContent = `${selectedT.name} · ${selectedData.troops} swords — tap a burning border.`;
      } else {
        els.hint.textContent = "Tap a province with 2+ swords, then a bordering enemy.";
      }
      els.endPhase.textContent = "End attacks";
      els.endPhase.disabled = false;
    } else if (state.phase === "fortify") {
      els.phaseLabel.textContent = state.fortifyUsed ? "The line is set" : "Fortify the line";
      if (state.fortifyUsed) {
        els.hint.textContent = "One march is complete. End your turn when ready.";
      } else if (selectedT) {
        els.hint.textContent = `${selectedT.name} · choose an adjacent friendly province.`;
      } else {
        els.hint.textContent = "Move one march between adjacent provinces, or end turn.";
      }
      els.endPhase.textContent = "End turn";
      els.endPhase.disabled = false;
    }

    if (!human) {
      els.endPhase.disabled = true;
    }

    if (state.pool !== lastPool) {
      els.reserveBox.classList.remove("bump");
      void els.reserveBox.offsetWidth;
      els.reserveBox.classList.add("bump");
      lastPool = state.pool;
    }
  }

  function renderTerritories() {
    if (!state) return;
    const human = state.turnFaction === state.playerFaction && state.phase !== "ai" && !state.gameOver;
    for (const t of MAP) {
      const data = state.territories[t.id];
      const owner = data.owner ? FACTIONS[data.owner] : null;
      const g = $(`.territory[data-id="${t.id}"]`, els.board);
      if (!g) continue;

      g.style.setProperty("--wash", owner ? owner.wash : "#ac9b75");
      g.style.setProperty("--fc", owner ? owner.color : "#827052");
      g.querySelector(".troop-text").textContent = data.troops;
      const use = g.querySelector(".pennant-use");
      use.setAttribute("href", `#mini-${data.owner || "neutral"}`);

      let canAct = false;
      let attackable = false;
      let moveTarget = false;
      if (human) {
        if (state.phase === "deploy" && data.owner === state.playerFaction && state.pool > 0) canAct = true;
        if (state.phase === "attack" && data.owner === state.playerFaction && data.troops > 1) canAct = true;
        if (state.phase === "fortify" && !state.fortifyUsed && data.owner === state.playerFaction && data.troops > 1) canAct = true;
        if (state.phase === "attack" && state.selected && data.owner !== state.playerFaction && isAdjacent(state.selected, t.id)) attackable = true;
        if (state.phase === "fortify" && state.selected && data.owner === state.playerFaction && isAdjacent(state.selected, t.id)) moveTarget = true;
      }

      g.classList.toggle("can-act", canAct && state.selected !== t.id);
      g.classList.toggle("selected", state.selected === t.id);
      g.classList.toggle("attackable", attackable);
      g.classList.toggle("move-target", moveTarget);
      const label = `${t.name}. ${owner ? owner.name : "Neutral"} province. ${data.troops} swords.`;
      g.setAttribute("aria-label", label);
      g.setAttribute("aria-pressed", state.selected === t.id ? "true" : "false");
    }
  }

  function pulseTerritory(id, className = "just-hit", duration = 800) {
    const g = $(`.territory[data-id="${id}"]`, els.board);
    if (!g) return;
    g.classList.remove(className);
    void g.getBoundingClientRect();
    g.classList.add(className);
    setTimeout(() => g.classList.remove(className), duration);
  }

  /* ═══════════════════════════════════════════════════════════
     Small UI helpers
     ═══════════════════════════════════════════════════════════ */

  function toast(message, color = "#d3ad58", duration = 2600) {
    const node = document.createElement("div");
    node.className = "toast";
    node.style.setProperty("--tc", color);
    node.textContent = message;
    els.toasts.appendChild(node);
    if (state) {
      state.lastDispatch = message;
      if (els.dispatchText) els.dispatchText.textContent = message;
    }
    while (els.toasts.children.length > 3) els.toasts.firstElementChild.remove();
    setTimeout(() => {
      node.classList.add("out");
      setTimeout(() => node.remove(), 280);
    }, duration);
  }

  let bannerTimer = null;
  function showTurnBanner(factionId, kicker, title, sub) {
    const f = FACTIONS[factionId];
    els.turnBanner.innerHTML = `
      <div class="banner-flag">${flagSVG(factionId)}</div>
      <span class="banner-kicker">${kicker}</span>
      <h3>${title}</h3>
      <div class="banner-rule"></div>
      <p class="banner-sub">${sub}</p>
    `;
    els.turnBanner.classList.remove("show");
    void els.turnBanner.offsetWidth;
    els.turnBanner.classList.add("show");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => els.turnBanner.classList.remove("show"), 1750);
  }

  function hideAllModals() {
    els.battleModal.hidden = true;
    els.helpModal.hidden = true;
    els.pauseModal.hidden = true;
    els.resultModal.hidden = true;
    battle = null;
    resetRestartButton();
  }

  function resetRestartButton() {
    restartArmed = false;
    clearTimeout(restartTimer);
    els.restartBtn.textContent = "Abandon & restart";
    els.restartBtn.classList.remove("armed");
  }

  function openHelp(from = "menu") {
    helpReturn = from;
    els.helpModal.hidden = false;
  }

  function closeHelp() {
    els.helpModal.hidden = true;
    if (helpReturn === "pause") {
      els.pauseModal.hidden = false;
    }
  }

  function openPause() {
    if (!state || state.gameOver) return;
    if (state.phase === "ai") {
      toast("The rivals will not pause for you.", "#d85d51");
      return;
    }
    els.pauseModal.hidden = false;
    resetRestartButton();
    updateSoundLabels();
  }

  function closePause() {
    els.pauseModal.hidden = true;
    resetRestartButton();
  }

  /* ═══════════════════════════════════════════════════════════
     Menu
     ═══════════════════════════════════════════════════════════ */

  function buildMenu() {
    els.bannerParade.innerHTML = FACTION_ORDER.map((id) => `
      <span class="parade-pole"><span class="parade-banner">${flagSVG(id)}</span></span>
    `).join("");

    els.factionGrid.innerHTML = FACTION_ORDER.map((id) => {
      const f = FACTIONS[id];
      return `
        <button class="faction-card" type="button" role="option" data-faction="${id}" aria-selected="false">
          <span class="card-flag">${flagSVG(id)}</span>
          <span class="card-body">
            <span>
              <span class="card-name">${f.name}</span>
              <span class="card-region">${f.cardRegion}</span>
            </span>
            <span class="card-swatch" style="background:${f.color}"></span>
          </span>
        </button>
      `;
    }).join("");

    selectFaction(selectedFaction);
    refreshResume();
  }

  function selectFaction(id) {
    if (!FACTIONS[id]) return;
    selectedFaction = id;
    const f = FACTIONS[id];
    $$(".faction-card", els.factionGrid).forEach((card) => {
      card.setAttribute("aria-selected", card.dataset.faction === id ? "true" : "false");
    });
    setFlag(els.selectionSeal, id);
    els.selectionKicker.textContent = f.house.toUpperCase();
    els.selectionName.textContent = f.name;
    els.selectionLore.textContent = `${f.motto} ${f.lore}`;
    els.selectionHome.textContent = REGION_INFO[id].name;
    els.startBtn.style.setProperty("--player-color", f.color);
    if (Sound.ctx) Sound.select();
  }

  function returnToMenu() {
    aiToken++;
    battleToken++;
    hideAllModals();
    els.game.hidden = true;
    els.menu.hidden = false;
    state = null;
    refreshResume();
    if (els.menu.scrollTo) els.menu.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ═══════════════════════════════════════════════════════════
     Player actions
     ═══════════════════════════════════════════════════════════ */

  function onTerritoryTap(id) {
    if (!state || state.gameOver || state.phase === "ai") return;
    if (!els.battleModal.hidden) return;
    const t = TERRITORY_BY_ID.get(id);
    const data = state.territories[id];
    if (!t || !data) return;
    const player = state.playerFaction;

    if (state.phase === "deploy") {
      if (data.owner !== player) {
        toast("That province answers another banner.", "#d85d51");
        Sound.error();
        return;
      }
      if (state.pool <= 0) {
        toast("No reserves remain. Advance to war.", "#d3ad58");
        return;
      }
      state.selected = id;
      data.troops++;
      state.pool--;
      pulseTerritory(id, "just-captured", 450);
      Sound.deploy();
      if (state.pool === 0) toast("Reserves committed. The border is waiting.", FACTIONS[player].color);
      render();
      saveGame();
      return;
    }

    if (state.phase === "attack") {
      if (!state.selected) {
        if (data.owner !== player) {
          toast("Choose one of your own provinces first.", "#d85d51");
          Sound.error();
          return;
        }
        if (data.troops < 2) {
          toast("A lone sword cannot march. Leave at least two.", "#d85d51");
          Sound.error();
          return;
        }
        state.selected = id;
        Sound.select();
        render();
        return;
      }

      if (id === state.selected) {
        state.selected = null;
        Sound.select();
        render();
        return;
      }

      if (data.owner === player) {
        if (data.troops > 1) {
          state.selected = id;
          Sound.select();
        } else {
          toast("A lone sword cannot march. Choose another province.", "#d85d51");
          Sound.error();
        }
        render();
        return;
      }

      if (!isAdjacent(state.selected, id)) {
        toast("No shared border. Choose an adjacent province.", "#d85d51");
        Sound.error();
        return;
      }

      openBattle(state.selected, id);
      return;
    }

    if (state.phase === "fortify") {
      if (state.fortifyUsed) {
        toast("One march per turn. End your turn when ready.", "#d3ad58");
        return;
      }
      if (!state.selected) {
        if (data.owner !== player) {
          toast("Choose one of your own provinces to march from.", "#d85d51");
          Sound.error();
          return;
        }
        if (data.troops < 2) {
          toast("Leave a sword at home. Choose a province with 2+.", "#d85d51");
          Sound.error();
          return;
        }
        state.selected = id;
        Sound.select();
        render();
        return;
      }

      if (id === state.selected) {
        state.selected = null;
        Sound.select();
        render();
        return;
      }

      if (data.owner !== player) {
        toast("A fortifying march must end on friendly soil.", "#d85d51");
        Sound.error();
        return;
      }
      if (!isAdjacent(state.selected, id)) {
        toast("That province does not share a border.", "#d85d51");
        Sound.error();
        return;
      }

      const from = state.territories[state.selected];
      const moving = from.troops - 1;
      from.troops -= moving;
      data.troops += moving;
      state.selected = null;
      state.fortifyUsed = true;
      pulseTerritory(id, "just-captured");
      toast(`${moving} sword${moving === 1 ? "" : "s"} reinforced ${t.name}.`, FACTIONS[player].color);
      Sound.deploy();
      render();
      saveGame();
    }
  }

  function autoDeploy() {
    if (!state || state.phase !== "deploy" || state.pool <= 0) return;
    const player = state.playerFaction;
    const pool = ownedBy(player);
    if (!pool.length) return;
    let guard = 0;
    while (state.pool > 0 && guard < 200) {
      const border = pool.filter((t) => TERRITORY_BY_ID.get(t.id).neighbors.some((nid) => state.territories[nid].owner !== player));
      const targets = (border.length ? border : pool).slice().sort((a, b) => {
        const ta = state.territories[a.id].troops;
        const tb = state.territories[b.id].troops;
        return ta - tb || a.index - b.index;
      });
      const target = targets[0];
      state.territories[target.id].troops++;
      state.pool--;
      guard++;
    }
    lastPool = -1;
    toast("Reserves distributed to the border.", FACTIONS[player].color);
    Sound.deploy();
    render();
    saveGame();
  }

  function advancePhase() {
    if (!state || state.gameOver || state.phase === "ai") return;
    if (state.phase === "deploy") {
      if (state.pool > 0) {
        toast(`Deploy ${state.pool} more reserve${state.pool === 1 ? "" : "s"} first.`, "#d85d51");
        Sound.error();
        return;
      }
      state.phase = "attack";
      state.selected = null;
      Sound.turn();
      toast("War horns sound. Choose a border.", FACTIONS[state.playerFaction].color);
      render();
      saveGame();
      return;
    }
    if (state.phase === "attack") {
      state.phase = "fortify";
      state.selected = null;
      Sound.select();
      toast("One last order: fortify the line or end your turn.", "#d3ad58");
      render();
      saveGame();
      return;
    }
    if (state.phase === "fortify") {
      finishHumanTurn();
    }
  }

  function finishHumanTurn() {
    if (!state || state.gameOver) return;
    if (checkGameOver()) return;
    state.phase = "ai";
    state.selected = null;
    els.endPhase.disabled = true;
    render();
    Sound.endTurn();
    runOpponents();
  }

  /* ═══════════════════════════════════════════════════════════
     Dice and battles
     ═══════════════════════════════════════════════════════════ */

  const PIPS = {
    1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8],
  };

  function rollDie() {
    return 1 + randomInt(6);
  }

  function resolveRolls(aTroops, dTroops) {
    const aDice = Array.from({ length: clamp(aTroops - 1, 0, 3) }, rollDie).sort((a, b) => b - a);
    const dDice = Array.from({ length: clamp(dTroops, 0, 2) }, rollDie).sort((a, b) => b - a);
    let aLoss = 0;
    let dLoss = 0;
    for (let i = 0; i < Math.min(aDice.length, dDice.length); i++) {
      if (aDice[i] > dDice[i]) dLoss++;
      else aLoss++;
    }
    return { aDice, dDice, aLoss, dLoss };
  }

  function diceMarkup(values, slots, rolling = false) {
    let out = "";
    for (let i = 0; i < slots; i++) {
      const value = values[i];
      if (!value) {
        out += `<span class="die empty" aria-hidden="true"></span>`;
        continue;
      }
      const active = PIPS[value] || [];
      const pips = Array.from({ length: 9 }, (_, cell) => `<span class="pip${active.includes(cell) ? "" : " dim"}"></span>`).join("");
      out += `<span class="die${rolling ? " rolling" : ""}" aria-label="${value}">${pips}</span>`;
    }
    return out;
  }

  function renderDice(container, values, slots, rolling = false) {
    container.innerHTML = diceMarkup(values, slots, rolling);
  }

  function openBattle(fromId, toId) {
    if (!state || state.phase !== "attack") return;
    const from = state.territories[fromId];
    const to = state.territories[toId];
    if (!from || !to || from.owner !== state.playerFaction || to.owner === state.playerFaction) return;
    if (!isAdjacent(fromId, toId) || from.troops < 2) return;

    battleToken++;
    battle = {
      fromId,
      toId,
      round: 1,
      rolling: false,
      over: false,
      message: "The lines are drawn. Choose your moment.",
      attackerDice: [],
      defenderDice: [],
    };
    state.battles++;
    setFlag(els.attackerFlag, from.owner);
    setFlag(els.defenderFlag, to.owner || "neutral");
    els.attackerName.textContent = FACTIONS[from.owner].name;
    els.defenderName.textContent = to.owner ? FACTIONS[to.owner].name : "Neutral Crownway";
    els.battleTitle.textContent = `Battle for ${TERRITORY_BY_ID.get(toId).name}`;
    els.battleModal.hidden = false;
    Sound.clash();
    renderBattleUI();
  }

  function renderBattleUI() {
    if (!battle) return;
    const from = state.territories[battle.fromId];
    const to = state.territories[battle.toId];
    els.attackerCount.textContent = from.troops;
    els.defenderCount.textContent = to.troops;
    els.battleRound.textContent = battle.round;
    renderDice(els.attackerDice, battle.attackerDice, 3, battle.rolling);
    renderDice(els.defenderDice, battle.defenderDice, 2, battle.rolling);
    els.battleMessage.innerHTML = battle.message;
    els.chargeBtn.textContent = battle.over ? "Return to map" : battle.round === 1 ? "Charge!" : "Press on";
    els.chargeBtn.disabled = battle.rolling;
    els.withdrawBtn.hidden = battle.over;
    els.withdrawBtn.disabled = battle.rolling;
  }

  async function chargeBattle() {
    if (!battle || battle.rolling) return;
    if (battle.over) {
      closeBattle();
      return;
    }
    const token = battleToken;
    const from = state.territories[battle.fromId];
    const to = state.territories[battle.toId];
    const result = resolveRolls(from.troops, to.troops);
    battle.rolling = true;
    battle.message = "Steel meets steel…";
    renderBattleUI();

    for (let frame = 0; frame < 5; frame++) {
      const ra = Array.from({ length: result.aDice.length }, rollDie);
      const rd = Array.from({ length: result.dDice.length }, rollDie);
      renderDice(els.attackerDice, ra, 3, true);
      renderDice(els.defenderDice, rd, 2, true);
      Sound.dice();
      await wait(62);
      if (token !== battleToken || !battle) return;
    }

    from.troops = Math.max(1, from.troops - result.aLoss);
    to.troops = Math.max(0, to.troops - result.dLoss);
    battle.attackerDice = result.aDice;
    battle.defenderDice = result.dDice;
    battle.round++;
    battle.rolling = false;
    Sound.sword();

    if (to.troops <= 0) {
      const fallenName = TERRITORY_BY_ID.get(battle.toId).name;
      captureProvince(battle.fromId, battle.toId);
      battle.over = true;
      battle.message = `<strong>${fallenName} falls.</strong> Your banner is raised above the walls.`;
      Sound.capture();
    } else if (from.troops <= 1) {
      battle.over = true;
      battle.message = "<strong>Your assault is broken.</strong> One sword remains to hold the line.";
      Sound.loss();
    } else {
      const parts = [];
      parts.push(result.dLoss ? `${result.dLoss} defender${result.dLoss === 1 ? "" : "s"} fell` : "The defenders held");
      parts.push(result.aLoss ? `${result.aLoss} of your swords lost` : "not a blade lost");
      battle.message = `${parts[0]} · ${parts[1]}.`;
    }

    renderBattleUI();
    render();
  }

  function closeBattle() {
    if (!battle) return;
    const wasFinished = battle.over;
    battleToken++;
    els.battleModal.hidden = true;
    battle = null;
    if (state) state.selected = null;
    render();
    Sound.select();
    if (wasFinished) {
      if (checkGameOver()) return;
    }
    saveGame();
  }

  function captureProvince(fromId, toId) {
    if (!state) return;
    const from = state.territories[fromId];
    const to = state.territories[toId];
    if (!from || !to || from.owner === to.owner || from.troops < 2) return;
    const moving = from.troops - 1;
    const owner = from.owner;
    from.troops = 1;
    to.troops = moving;
    to.owner = owner;
    pulseTerritory(toId, "just-captured", 900);
    const name = TERRITORY_BY_ID.get(toId).name;
    toast(`${FACTIONS[owner].short} takes ${name}!`, FACTIONS[owner].color, 2400);
    Sound.capture();
  }

  /* ═══════════════════════════════════════════════════════════
     Rival houses
     ═══════════════════════════════════════════════════════════ */

  async function runOpponents() {
    if (!state || state.gameOver) return;
    const token = ++aiToken;
    const player = state.playerFaction;
    let index = (FACTION_ORDER.indexOf(player) + 1) % FACTION_ORDER.length;
    const rivals = [];
    for (let i = 0; i < FACTION_ORDER.length - 1; i++) {
      rivals.push(FACTION_ORDER[index]);
      index = (index + 1) % FACTION_ORDER.length;
    }

    for (const factionId of rivals) {
      if (token !== aiToken || !state || state.gameOver) return;
      if (ownedBy(factionId).length === 0) continue;

      state.turnFaction = factionId;
      state.phase = "ai";
      state.selected = null;
      state.pool = 0;
      render();
      showTurnBanner(factionId, "RIVAL HOUSE MOVES", FACTIONS[factionId].name.toUpperCase(), `${ownedBy(factionId).length} PROVINCES · ${armyOf(factionId)} SWORDS`);
      Sound.rival();
      await wait(880);
      if (token !== aiToken || !state || state.gameOver) return;
      await aiTurn(factionId, token);
      if (token !== aiToken || !state || state.gameOver) return;
      if (checkGameOver()) return;
      await wait(330);
    }

    if (token !== aiToken || !state || state.gameOver) return;
    state.round++;
    beginHumanTurn(true);
  }

  async function aiTurn(factionId, token) {
    state.pool = calcIncome(factionId);
    render();
    await wait(320);
    await aiDeploy(factionId, token);
    if (token !== aiToken || state.gameOver) return;
    state.pool = 0;
    render();
    await wait(260);
    await aiAttackPhase(factionId, token);
    if (token !== aiToken || state.gameOver) return;
    aiFortify(factionId);
    render();
    await wait(280);
  }

  async function aiDeploy(factionId, token) {
    let remaining = calcIncome(factionId);
    if (remaining <= 0) return;
    let placed = 0;
    while (remaining > 0) {
      if (token !== aiToken || !state || state.gameOver) return;
      const owned = ownedBy(factionId);
      if (!owned.length) return;
      const border = owned.filter((t) => TERRITORY_BY_ID.get(t.id).neighbors.some((nid) => state.territories[nid].owner !== factionId));
      const pool = border.length ? border : owned;
      pool.sort((a, b) => {
        const ta = state.territories[a.id].troops;
        const tb = state.territories[b.id].troops;
        return ta - tb + (Math.random() - 0.5) * 1.4;
      });
      const target = pool[0];
      state.territories[target.id].troops++;
      remaining--;
      placed++;
      if (placed % 2 === 0) {
        state.pool = remaining;
        render();
        pulseTerritory(target.id, "just-captured", 260);
        await wait(80);
      }
    }
    state.pool = 0;
    render();
    await wait(160);
  }

  function aiAttackOptions(factionId) {
    const options = [];
    for (const t of ownedBy(factionId)) {
      const from = state.territories[t.id];
      if (from.troops < 2) continue;
      for (const nid of t.neighbors) {
        const to = state.territories[nid];
        if (to.owner === factionId) continue;
        const enemy = to.owner ? FACTIONS[to.owner] : null;
        let score = from.troops - to.troops * 1.25 + Math.random() * 0.9;
        if (to.region === "neutral") score += 0.55;
        if (to.owner === state.playerFaction) score -= 0.2;
        if (from.troops === 2 && to.troops >= 3) score -= 2;
        if (enemy && ownedBy(enemy.id).length === 1) score += 0.8;
        options.push({ fromId: t.id, toId: nid, score, fromTroops: from.troops, toTroops: to.troops });
      }
    }
    return options.sort((a, b) => b.score - a.score);
  }

  async function aiAttackPhase(factionId, token) {
    const maxAttacks = ownedBy(factionId).length >= 12 ? 3 : 2;
    for (let i = 0; i < maxAttacks; i++) {
      if (token !== aiToken || !state || state.gameOver) return;
      const options = aiAttackOptions(factionId);
      if (!options.length) return;
      const best = options[0];
      if (best.score < -1.2 && Math.random() < 0.72) return;
      if (best.fromTroops === 2 && best.toTroops >= 3) return;
      const targetName = TERRITORY_BY_ID.get(best.toId).name;
      toast(`${FACTIONS[factionId].short} strikes ${targetName}.`, FACTIONS[factionId].color, 1700);
      pulseTerritory(best.toId, "just-hit", 450);
      await wait(340);
      if (token !== aiToken || !state || state.gameOver) return;
      await aiAssault(best.fromId, best.toId, token);
      if (state.gameOver) return;
      await wait(400);
    }
  }

  async function aiAssault(fromId, toId, token) {
    const from = state.territories[fromId];
    const to = state.territories[toId];
    if (!from || !to || from.owner === to.owner) return;
    state.battles++;
    Sound.clash();
    let rounds = 0;
    while (from.troops > 1 && to.troops > 0 && rounds < 20) {
      if (token !== aiToken || !state || state.gameOver) return;
      const result = resolveRolls(from.troops, to.troops);
      from.troops = Math.max(1, from.troops - result.aLoss);
      to.troops = Math.max(0, to.troops - result.dLoss);
      rounds++;
      if (rounds % 2 === 0) {
        render();
        pulseTerritory(toId, "just-hit", 300);
        Sound.dice();
        await wait(135);
      }
    }
    render();
    if (to.troops <= 0) {
      captureProvince(fromId, toId);
      await wait(310);
    } else {
      pulseTerritory(toId, "just-hit", 450);
    }
  }

  function aiFortify(factionId) {
    const owned = ownedBy(factionId);
    const border = owned.filter((t) => TERRITORY_BY_ID.get(t.id).neighbors.some((nid) => state.territories[nid].owner !== factionId));
    if (!border.length) return;
    for (const source of owned.slice().sort((a, b) => state.territories[b.id].troops - state.territories[a.id].troops)) {
      const sourceData = state.territories[source.id];
      if (sourceData.troops < 4) continue;
      const targets = source.neighbors
        .map((id) => TERRITORY_BY_ID.get(id))
        .filter((t) => t && border.some((b) => b.id === t.id) && state.territories[t.id].troops < 4)
        .sort((a, b) => state.territories[a.id].troops - state.territories[b.id].troops);
      if (!targets.length) continue;
      const target = targets[0];
      const moving = Math.min(3, sourceData.troops - 2);
      sourceData.troops -= moving;
      state.territories[target.id].troops += moving;
      pulseTerritory(target.id, "just-captured", 600);
      return;
    }
  }

  /* ═══════════════════════════════════════════════════════════
     Victory and defeat
     ═══════════════════════════════════════════════════════════ */

  function checkGameOver() {
    if (!state) return false;
    if (state.gameOver) return true;
    const player = state.playerFaction;
    const playerHoldings = ownedBy(player).length;
    if (playerHoldings === 0) {
      endGame(false);
      return true;
    }
    const owners = new Set(MAP.map((t) => state.territories[t.id].owner).filter(Boolean));
    if (owners.size === 1) {
      endGame(owners.has(player));
      return true;
    }
    return false;
  }

  function endGame(win) {
    if (!state || state.gameOver) return;
    state.gameOver = true;
    state.phase = "over";
    aiToken++;
    battleToken++;
    els.battleModal.hidden = true;
    battle = null;
    try { localStorage.removeItem(SAVE_KEY); } catch (err) { /* ignore */ }
    els.resultFlag.innerHTML = flagSVG(state.playerFaction);
    els.resultPanel.classList.toggle("defeat", !win);
    els.resultKicker.textContent = win ? "THE CONTINENT IS YOURS" : "YOUR BANNER HAS FALLEN";
    els.resultTitle.textContent = win ? "Victory" : "Defeat";
    els.resultCopy.textContent = win
      ? "The four roads lead to one throne. Every province flies your colours, and the Shattered Crown is whole again."
      : "Your last province is lost. The chronicles will remember the banner, but the crown belongs to another house.";
    els.resultProvinces.textContent = ownedBy(state.playerFaction).length;
    els.resultRound.textContent = state.round;
    els.resultBattles.textContent = state.battles;
    els.resultModal.hidden = false;
    render();
    if (win) {
      Sound.fanfare();
      Ember.burst(window.innerWidth / 2, window.innerHeight * 0.3, 90);
    } else {
      Sound.lament();
    }
  }

  function rematch() {
    if (!state) return;
    const faction = state.playerFaction;
    els.resultModal.hidden = true;
    startNewGame(faction);
  }

  /* ═══════════════════════════════════════════════════════════
     Sound — tiny synthesized war table
     ═══════════════════════════════════════════════════════════ */

  const Sound = {
    muted: false,
    ctx: null,
    init() {
      if (!this.ctx) {
        try {
          const Ctx = window.AudioContext || window.webkitAudioContext;
          if (!Ctx) return false;
          this.ctx = new Ctx();
        } catch (err) {
          return false;
        }
      }
      if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
      return !!this.ctx;
    },
    setMuted(muted) {
      this.muted = muted;
      try { localStorage.setItem(MUTE_KEY, muted ? "1" : "0"); } catch (err) { /* ignore */ }
      updateSoundLabels();
      if (!muted) {
        this.init();
        this.click();
      }
    },
    tone(from, to, duration, type = "sine", volume = 0.035, delay = 0) {
      if (this.muted || !this.init()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, from), now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, to), now + duration);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    },
    noise(duration = 0.1, volume = 0.03, cutoff = 1200, delay = 0) {
      if (this.muted || !this.init()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime + delay;
      const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(cutoff, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start(now);
    },
    click() { this.tone(520, 360, 0.05, "triangle", 0.025); },
    select() { this.tone(620, 620, 0.035, "sine", 0.018); },
    deploy() { this.tone(240, 360, 0.09, "triangle", 0.035); this.noise(0.05, 0.018, 700); },
    error() { this.tone(180, 120, 0.12, "sawtooth", 0.018); },
    turn() { this.tone(262, 262, 0.22, "triangle", 0.028); this.tone(392, 392, 0.28, "triangle", 0.022, 0.08); },
    rival() { this.tone(147, 147, 0.28, "sawtooth", 0.018); this.tone(196, 196, 0.34, "triangle", 0.018, 0.1); },
    clash() { this.noise(0.09, 0.035, 1700); this.tone(130, 95, 0.16, "sawtooth", 0.025); },
    dice() { this.noise(0.045, 0.022, 2400); },
    sword() { this.noise(0.1, 0.035, 1500); this.tone(320, 140, 0.1, "square", 0.014); },
    capture() {
      this.tone(196, 196, 0.4, "triangle", 0.035);
      this.tone(294, 294, 0.42, "triangle", 0.028, 0.07);
      this.tone(392, 392, 0.5, "triangle", 0.02, 0.16);
    },
    loss() { this.tone(196, 130, 0.45, "sawtooth", 0.02); },
    endTurn() { this.tone(330, 220, 0.22, "triangle", 0.02); },
    fanfare() {
      [392, 523, 659, 784, 1047].forEach((freq, i) => {
        this.tone(freq, freq, 0.55, "triangle", 0.026, i * 0.12);
        this.tone(freq / 2, freq / 2, 0.7, "sine", 0.012, i * 0.12);
      });
    },
    lament() {
      [220, 196, 165, 147].forEach((freq, i) => {
        this.tone(freq, freq * 0.97, 0.7, "sawtooth", 0.018, i * 0.22);
      });
    },
  };

  function updateSoundLabels() {
    const label = Sound.muted ? "off" : "on";
    if (els.menuSoundBtn) els.menuSoundBtn.textContent = `Sound ${label}`;
    if (els.pauseSoundBtn) els.pauseSoundBtn.textContent = `Sound: ${label}`;
    if (els.soundBtn) {
      els.soundBtn.classList.toggle("muted", Sound.muted);
      els.soundBtn.setAttribute("aria-label", Sound.muted ? "Enable sound" : "Mute sound");
      els.soundBtn.title = Sound.muted ? "Enable sound" : "Mute sound";
    }
  }

  function toggleSound() {
    Sound.setMuted(!Sound.muted);
  }

  /* ═══════════════════════════════════════════════════════════
     Embers — gold dust over the war table
     ═══════════════════════════════════════════════════════════ */

  const Ember = {
    canvas: null,
    ctx: null,
    w: 0,
    h: 0,
    dpr: 1,
    motes: [],
    burstMotes: [],
    started: false,
    init() {
      this.canvas = $("#embers");
      if (!this.canvas) return;
      this.ctx = this.canvas.getContext("2d");
      if (!this.ctx) return;
      this.resize();
      window.addEventListener("resize", () => this.resize(), { passive: true });
      this.spawn(Math.min(32, Math.round((this.w * this.h) / 28000)));
      this.started = true;
      if (!prefersReducedMotion) requestAnimationFrame(() => this.loop());
      else this.draw();
    },
    resize() {
      this.w = window.innerWidth;
      this.h = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.floor(this.w * this.dpr);
      this.canvas.height = Math.floor(this.h * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      if (!this.motes.length) this.spawn(Math.min(32, Math.round((this.w * this.h) / 28000)));
    },
    spawn(n) {
      for (let i = 0; i < n; i++) {
        this.motes.push({
          x: Math.random() * this.w,
          y: Math.random() * this.h,
          r: 0.6 + Math.random() * 1.4,
          vy: 0.08 + Math.random() * 0.22,
          drift: 0.15 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.12 + Math.random() * 0.4,
          warm: Math.random() > 0.28,
        });
      }
    },
    burst(x, y, n = 60) {
      if (prefersReducedMotion) return;
      for (let i = 0; i < n; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 4.6;
        this.burstMotes.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.8,
          life: 55 + Math.random() * 70,
          maxLife: 125,
          r: 0.8 + Math.random() * 2.2,
          warm: Math.random() > 0.15,
        });
      }
    },
    draw() {
      const ctx = this.ctx;
      if (!ctx) return;
      ctx.clearRect(0, 0, this.w, this.h);
      ctx.globalCompositeOperation = "lighter";
      const t = Date.now() * 0.001;
      for (const m of this.motes) {
        const x = m.x + Math.sin(t * m.drift + m.phase) * 9;
        ctx.beginPath();
        ctx.fillStyle = m.warm ? `rgba(234,196,112,${m.alpha})` : `rgba(196,218,197,${m.alpha * 0.6})`;
        ctx.arc(x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const p of this.burstMotes) {
        ctx.beginPath();
        ctx.fillStyle = p.warm ? `rgba(243,211,133,${clamp(p.life / p.maxLife, 0, 1)})` : `rgba(220,231,210,${clamp(p.life / p.maxLife, 0, 1) * 0.7})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    },
    loop() {
      if (!this.started) return;
      for (const m of this.motes) {
        m.y -= m.vy;
        if (m.y < -8) {
          m.y = this.h + 8;
          m.x = Math.random() * this.w;
        }
      }
      for (let i = this.burstMotes.length - 1; i >= 0; i--) {
        const p = this.burstMotes[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.055;
        p.vx *= 0.994;
        p.life--;
        if (p.life <= 0) this.burstMotes.splice(i, 1);
      }
      this.draw();
      requestAnimationFrame(() => this.loop());
    },
  };

  /* ═══════════════════════════════════════════════════════════
     Events
     ═══════════════════════════════════════════════════════════ */

  function bindEvents() {
    els.factionGrid.addEventListener("click", (event) => {
      const card = event.target.closest(".faction-card");
      if (!card) return;
      Sound.init();
      selectFaction(card.dataset.faction);
    });

    els.startBtn.addEventListener("click", () => {
      Sound.init();
      Sound.click();
      startNewGame(selectedFaction);
    });

    els.resumeBtn.addEventListener("click", () => {
      Sound.init();
      resumeGame();
    });

    els.howBtn.addEventListener("click", () => {
      Sound.init();
      openHelp("menu");
      Sound.click();
    });

    els.menuSoundBtn.addEventListener("click", () => {
      Sound.init();
      toggleSound();
    });

    els.soundBtn.addEventListener("click", () => {
      Sound.init();
      toggleSound();
    });

    els.pauseBtn.addEventListener("click", () => {
      Sound.click();
      openPause();
    });

    els.autoBtn.addEventListener("click", autoDeploy);
    els.endPhase.addEventListener("click", advancePhase);

    els.board.addEventListener("click", (event) => {
      const territory = event.target.closest(".territory");
      if (!territory) return;
      onTerritoryTap(territory.dataset.id);
    });

    els.board.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      const territory = event.target.closest(".territory");
      if (!territory) return;
      event.preventDefault();
      onTerritoryTap(territory.dataset.id);
    });

    els.chargeBtn.addEventListener("click", chargeBattle);
    els.withdrawBtn.addEventListener("click", closeBattle);
    els.battleModal.addEventListener("click", (event) => {
      if (event.target.closest("[data-close-battle]")) closeBattle();
    });

    $$("[data-close-help]").forEach((el) => el.addEventListener("click", closeHelp));
    els.pauseModal.addEventListener("click", (event) => {
      if (event.target.closest("[data-close-pause]")) closePause();
    });
    els.resumeGameBtn.addEventListener("click", closePause);
    els.pauseHelpBtn.addEventListener("click", () => {
      els.pauseModal.hidden = true;
      openHelp("pause");
    });
    els.pauseSoundBtn.addEventListener("click", () => {
      Sound.init();
      toggleSound();
    });

    els.restartBtn.addEventListener("click", () => {
      if (!state) return;
      if (!restartArmed) {
        restartArmed = true;
        els.restartBtn.textContent = "Tap again to abandon";
        els.restartBtn.classList.add("armed");
        clearTimeout(restartTimer);
        restartTimer = setTimeout(() => resetRestartButton(), 3200);
        return;
      }
      const faction = state.playerFaction;
      closePause();
      startNewGame(faction);
      toast("A new campaign begins.", FACTIONS[faction].color);
    });

    els.rematchBtn.addEventListener("click", rematch);
    els.menuReturnBtn.addEventListener("click", returnToMenu);

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (!els.battleModal.hidden) closeBattle();
      else if (!els.helpModal.hidden) closeHelp();
      else if (!els.pauseModal.hidden) closePause();
    });

    document.addEventListener("pointerdown", () => Sound.init(), { once: true });
  }

  /* ═══════════════════════════════════════════════════════════
     Boot
     ═══════════════════════════════════════════════════════════ */

  function init() {
    try {
      Sound.muted = localStorage.getItem(MUTE_KEY) === "1";
    } catch (err) {
      Sound.muted = false;
    }
    updateSoundLabels();
    buildMenu();
    bindEvents();
    Ember.init();
    els.game.hidden = true;
    els.menu.hidden = false;
    document.body.dataset.screen = "menu";
  }

  init();
})();

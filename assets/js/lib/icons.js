// Inline SVG icons (24×24, stroke). All paths are original to this project.
const P = {
  captions:'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M6 12h4m4 0h4M6 16h12',
  quietText:'M8 4h12a2 2 0 0 1 2 2v10M16 20H4a2 2 0 0 1-2-2V7M6 12h2m8 0h2M6 16h6M2 2l20 20',
  cards:'M4 7V5a2 2 0 0 1 2-2h11M5 9h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zM9 15l2 2 4-4',
  tilt:'M9 3l8 2a2 2 0 0 1 1.5 2.4L15.6 20a2 2 0 0 1-2.4 1.5l-8-2a2 2 0 0 1-1.5-2.4L6.6 4.5A2 2 0 0 1 9 3zM8.3 17.4l3 .7M19 2a6 6 0 0 1 3 5M2 11v-1' ,
  people:'M13 20H2v-2a5 5 0 0 1 5-5h1a5 5 0 0 1 5 5zM11 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M15 4a3.5 3.5 0 1 1 0 7M16 14a5 5 0 0 1 6 5v1h-6',
  ellipsis: 'M4 11a1 1 0 1 1 0 2 1 1 0 1 1 0-2M12 11a1 1 0 1 1 0 2 1 1 0 1 1 0-2M20 11a1 1 0 1 1 0 2 1 1 0 1 1 0-2',
  wind: 'M2 8h10a3 3 0 1 0-3-3M3 12h16a2.8 2.8 0 1 0-2.8-2.8M5 16h8a3 3 0 1 1-3 3',
  meteor: 'M3 15l5 1 2 5 1-5 5-2-5-1-2-5-1 5-5 2zM13 10l7-7M16 12l5-5M11 8l3-3',
  replay: 'M3 4v6h6M4 10a8.5 8.5 0 1 1 .7 6',
  'skip-back': 'M5 5v14M19 5v14L8 12z',
  'skip-next': 'M19 5v14M5 5v14l11-7z',
  target: 'M12 4a8 8 0 1 1 0 16 8 8 0 0 1 0-16M12 2v4M12 18v4M2 12h4M18 12h4M12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4',
  headphones: 'M3 15v-3a9 9 0 0 1 18 0v3M3 14h4v7H5a2 2 0 0 1-2-2zM21 14h-4v7h2a2 2 0 0 0 2-2z',
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  expand: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5', shrink: 'M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5',
  fit: 'M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4', dice: 'M5 5h14v14H5zM9 9h.01M15 15h.01M15 9h.01M9 15h.01M12 12h.01',
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  book: 'M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14',
  cap: 'M2 9l10-5 10 5-10 5-10-5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5M22 9v6',
  library: 'M5 4h3v16H5zM10 4h3v16h-3zM15.5 5.2l2.9-.8 4 15-2.9.8z',
  compass: 'M12 3a9 9 0 100 18 9 9 0 000-18zM15.5 8.5l-2 5-5 2 2-5 5-2z',
  search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4',
  sun: 'M12 8a4 4 0 100 8 4 4 0 000-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z',
  settings: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 4v4M8 10v4M16 16v4',
  'chev-l': 'M15 5l-7 7 7 7', 'chev-r': 'M9 5l7 7-7 7', 'chev-d': 'M5 9l7 7 7-7', 'chev-u': 'M5 15l7-7 7 7',
  sliders: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5',
  x: 'M6 6l12 12M18 6L6 18', plus: 'M12 5v14M5 12h14', minus: 'M5 12h14', check: 'M5 12.5l4.5 4.5L19 7.5',
  play: 'M7 4.5v15l12-7.5z', pause: 'M7 5h3.5v14H7zM13.5 5H17v14h-3.5z', stop: 'M6 6h12v12H6z',
  copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  share: 'M12 3v12M8 7l4-4 4 4M5 12v8h14v-8',
  bookmark: 'M6 3h12v18l-6-4.5L6 21z',
  pen: 'M4 20l1-4L16 5l3 3L8 19l-4 1zM14 7l3 3',
  marker: 'M9 14l8-9 4 4-9 8-3-3zM9 14l-3 3v3h3l3-3M4 21h6',
  columns: 'M4 4h16v16H4zM12 4v16',
  panel: 'M4 4h16v16H4zM15 4v16',
  lang: 'M4 5h8M8 3v2M5 5c0 4 3 7 7 8M11 5c0 3-3 7-7 8M13 20l4-9 4 9M14.5 17h5',
  sparkle: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z',
  'arrow-r': 'M5 12h14M13 6l6 6-6 6', 'arrow-l': 'M19 12H5M11 6l-6 6 6 6',
  link: 'M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1',
  clock: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 7v5l3 2',
  layers: 'M12 3l9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5',
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5',
  download: 'M12 3v12M8 11l4 4 4-4M5 20h14', upload: 'M12 15V3M8 7l4-4 4 4M5 20h14',
  volume: 'M4 9v6h4l5 4V5L8 9H4zM16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11',
  note: 'M6 3h9l4 4v14H6zM15 3v4h4M9 12h6M9 16h4', 'note-add': 'M13 3H6v18h13v-9M9 12h4M9 16h6M18 2v6M15 5h6', back: 'M19 12H5M11 6l-6 6 6 6',
  type: 'M1.8 19l5.5-14 5.5 14M3.5 15h7.6M15.6 11.5c1.3-1.8 6.3-2.1 6.3 1v6.4M21.8 14h-3.2c-4.9 0-4.4 5.1-.9 5.1 2.3 0 4.1-1.4 4.1-3.1',
  eye: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 9a3 3 0 100 6 3 3 0 000-6z',
  flame: 'M12 3c1 3 5 5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .5 2 1.5 2.5 2 2.5C11 9 10 6 12 3z',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  info: 'M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.5v.5',
  external: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  menu: 'M4 7h16M4 12h16M4 17h16',
  quote: 'M5 17c2-1 3-3 3-6H5V6h5v5c0 4-2 6-5 6zM14 17c2-1 3-3 3-6h-3V6h5v5c0 4-2 6-5 6z',
  bulb: 'M9 18h6M10 21h4M12 3a6 6 0 00-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0012 3z',
  question: 'M12 3a9 9 0 100 18 9 9 0 000-18zM9.5 9.5a2.5 2.5 0 115 0c0 1.5-2.5 2-2.5 4M12 17v.5',
  alert: 'M12 4l9 16H3l9-16zM12 10v4M12 17v.5',
  wifi: 'M2 9a15 15 0 0120 0M5.5 12.5a10 10 0 0113 0M9 16a5 5 0 016 0M12 19.5h.01',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 018 0v3',
  refresh: 'M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5',
  // course glyphs
  scroll: 'M7 4h10a2 2 0 012 2v9M7 4a2 2 0 00-2 2v2h4V6a2 2 0 00-2-2zM9 8v10a2 2 0 002 2h8a2 2 0 002-2v-3h-9v3a2 2 0 01-2 2M12 9h4M12 12h4',
  tree: 'M12 21v-8M12 13c-4 0-7-2.5-7-6 0-2.5 2-4 4-4 1 0 2 .3 3 1 1-.7 2-1 3-1 2 0 4 1.5 4 4 0 3.5-3 6-7 6zM9 21h6M12 17l-2.5-2M12 15.5l2.5-2',
  crown: 'M3 8l4 4 5-7 5 7 4-4-2 11H5L3 8zM7 16h10',
  mountain: 'M2 20l7-12 4 6 2-3 7 9H2zM7.5 10.5L9 12l1.5-1.5',
  wave: 'M2 8c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 13c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 18c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2',
  star: 'M12 3l2.6 5.9 6.4.6-4.8 4.3 1.4 6.3L12 16.8 6.4 20.1l1.4-6.3L3 9.5l6.4-.6L12 3z',
  lamp: 'M3 14c0 3 3 5 8 5 4 0 7-1.5 8-4l2-1v-2h-4c-1-1.5-3-2-6-2s-6 .5-9 4zM18 4c.8 1 1.5 1.8 1.5 3a1.5 1.5 0 01-3 0c0-1.2.7-2 1.5-3zM8 19v2h7v-2',
  quill: 'M20 4C13 4 8 8 7 16l-3 4M7 16c4 0 7-1 9-4M10.5 12c3 0 5.5-1 7.500-3.500M20 4c0 3-1 4.500-2 5',
  dove: 'M3 13c3 0 5-1 6-3 1 3 4 5 8 5-1 3-4 5-8 5-2 0-4-1-5-2l-2 1 1-3c-.5-1-1-2-1-3zM14 10c1-3 4-5 7-5-1 4-3 7-6 8M9 10c0-2 1-4 3-5',
  key: 'M14 7a4 4 0 11-3.5 6H8v2H6v2H3v-3l5.200-5.200A4 4 0 0114 7zM15.5 9.5h.01',
  harp: 'M6 20V5c0-1 1-2 2-2 6 0 10 4 10 9 0 4-3 8-8 8H6zM9 6v14M12 7v13M15 9.5V18',
  fish: 'M21 12c-3-4-6-6-10-6-3 0-6 2-8 6 2 4 5 6 8 6 4 0 7-2 10-6zM21 12l1.500-4M21 12l1.500 4M7.5 10.500h.01M14 9c-1 2-1 4 0 6',
  temple: 'M3 9l9-6 9 6H3zM5 9v9M9.5 9v9M14.5 9v9M19 9v9M3 18h18M2 21h20',
  seed: 'M12 21V11M12 11C12 7 9 4 4 4c0 5 3 8 8 7zM12 14c0-3 3-6 8-6 0 5-3 7-8 6z',
  rings: 'M9 8a6 6 0 100 12 6 6 0 000-12zM15 4a6 6 0 100 12 6 6 0 000-12z',
  path: 'M6 21c0-5 12-4 12-9S6 8 6 3M6 3h.01M18 12h.01M6 21h.01',
};
const FILLED = new Set(['play', 'pause', 'stop']);

/** SVG markup for an icon. */
export function icon(name, cls = '') {
  const d = P[name] || P.sparkle;
  const fill = FILLED.has(name) ? 'currentColor' : 'none';
  return `<svg class="${cls}" viewBox="0 0 24 24" fill="${fill}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
}

/**
 * The same icon as a real element. Use this wherever an icon is a child of h()/replaceChildren —
 * passing the markup string as a child would render it as visible text.
 */
export function iconEl(name, cls = '') {
  const t = document.createElement('template');
  t.innerHTML = icon(name, cls);
  return t.content.firstElementChild;
}

/** The Emmaus mark: an open road rising to a flame. */
export const LOGO = `<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
  <path d="M5 27c2-7 6-10 11-10s9 3 11 10" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".45"/>
  <path d="M11 27c1-4 2.500-6 5-6s4 2 5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".75"/>
  <path class="flame" d="M16 3c1.500 3.500 5 5.500 5 9.500a5 5 0 01-10 0c0-1.800.800-3 1.800-4 .500 1.700 1.400 2.300 2 2.300C15.200 8 14.300 5.500 16 3z" fill="currentColor"/>
</svg>`;

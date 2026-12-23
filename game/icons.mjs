const d = {
  brain:
    'M5 5h.01M5 19h.01M13 3h.01M13 12h.01M13 21h.01M21 12h.01M5 5l8-2 8 9-8 9-8-2 8-7-8-7m0 14L13 3M5 5l8 16m0-9h8',
  code: 'M7 6 1.5 12 7 18M17 6l5.5 6-5.5 6M14 3 10 21',
  full: 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
  exit: 'M9 3v6H3m12-6v6h6M3 15h6v6m12-6h-6v6',
  pilot: 'M2 12 12 3l10 9M6 17l6-5 6 5M9 21l3-2.5 3 2.5',
  play: 'M6 3.5 20 12 6 20.5Z',
  pause: 'M7 4h3v16H7zM14 4h3v16h-3z',
  retry: 'M3 4v6h6M3.3 10a9 9 0 1 1 2.32 8.29',
  close: 'm5 5 14 14m0-14L5 19',
  back: 'M20 12H4m7-7-7 7 7 7',
  gear: 'M4 6h6m4 0h6M4 18h10m4 0h2M4 12h2m4 0h10M10 4v4h4V4zM6 10v4h4v-4zM14 16v4h4v-4z',
  camera: 'M3 7h4l2-3h6l2 3h4v13H3ZM12 10a3.5 3.5 0 1 0 .01 0',
  bench: 'M4 20V12M10 20V5M16 20V9M22 20V2',
  download: 'M12 2v13m-5-5 5 5 5-5M4 16v5h16v-5',
  home: 'M2 11 12 2l10 9m-17-2v12h14V9M9 21v-7h6v7',
  shield: 'M12 2 3 5.5V10q0 7 9 12 9-5 9-12V5.5Z',
  flash: 'm14 2-11 12h8l-1 8 11-13h-8Z',
  check: 'm4 13 5 5L20 6',
  info: 'M12 11v6m0-10v.01M12 2a10 10 0 1 0 .1 0',
  chevron: 'M6 9l6 6 6-6',
  arrow: 'm4 12 15 0m-6-6 6 6-6 6',
  pin: 'M4 10 12 2l8 8-8 12Z',
  edit: 'M3 21l5-1 13-13-4-4L4 16zM14 6l4 4',
  copy: 'M9 9h12v12H9zM3 15V3h12v3',
}
export function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="${['play', 'pause', 'flash'].includes(name) ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round"><path d="${d[name]}"/></svg>`
}
export function drawIcons(root = document) {
  root.querySelectorAll('i[data-icon]').forEach(el => {
    el.innerHTML = icon(el.dataset.icon)
  })
}

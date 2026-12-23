import atlas from './woodcut.png'
import { Timeline } from '../../src/index.mjs'
import {
  rect,
  circle,
  txt,
  mono,
  title,
  line,
  shape,
  gradient,
  surface,
  rng,
  within,
} from '../paint.mjs'
const cream = '#f7e5b7',
  rust = '#a03924',
  ink = '#1a1611',
  gold = '#d6ab5a',
  moss = '#304633'
const fronts = ['Steel', 'Oak', 'Grail', 'Longbow', 'Borrow time', 'Edict']
export default async function cards(app) {
  document.body.classList.add('crown')
  const { g, e, a, tr, get } = app
  const image = new Image()
  image.src = atlas
  await image.decode()
  const back = surface(580, 450),
    rand = rng(6132)
  rect(back, 0, 0, 580, 450, '#191713')
  for (let i = 0; i < 32000; i++)
    rect(
      back,
      rand() * 580,
      rand() * 450,
      1 + rand() * 2,
      1,
      rand() < 0.5 ? '#815a2217' : '#0603022b',
    )
  const pattern = g.createPattern(back.canvas, 'repeat')
  const history = new Timeline(app.vm, { steps: 10 })
  const cardNames = tr(['Сталь', 'Дуб', 'Чаша', 'Длинный лук', 'Чужое время', 'Указ'], fronts)
  const opponents = tr(
    ['Судья', 'Рогатый рыцарь', 'Старый король'],
    ['The Magistrate', 'The Stag Knight', 'The Old King'],
  )
  const laws = tr(
    ['Без указа', 'Пост', 'Без доспехов', 'Возмездие'],
    ['No edict', 'Fasting', 'Disarmament', 'Retribution'],
  )
  const detail = tr(
    [
      'Карта указа меняет закон для обоих.',
      'Лечение запрещено для всех.',
      'Обе стороны теряют всю защиту.',
      'Все удары сильнее на 3.',
    ],
    [
      'Play an edict to bind both sides.',
      'Neither side can heal.',
      'Neither side can use armour.',
      'All attacks gain 3 damage.',
    ],
  )
  const art = (id, x, y, w, h) => {
    const col = id % 3,
      row = Math.floor(id / 3),
      cuts = [0, 397, 763, 1254]
    g.drawImage(
      image,
      col * 418 + 7,
      cuts[row] + 6,
      404,
      cuts[row + 1] - cuts[row] - 12,
      x,
      y,
      w,
      h,
    )
  }
  let cards = [],
    buttons = [],
    hover = -1,
    moment = -4
  function reset() {
    e.reset()
    history.clear()
    hover = -1
  }
  function choose(i) {
    if (get('outcome') || !a.legal[0] || !(a.legal[0] & (1 << i))) return
    history.save()
    e.play(i)
    moment = app.time
  }
  function finish() {
    if (!get('outcome')) {
      history.save()
      e.finish()
      moment = app.time
    }
  }
  reset()
  function bar(x, y, width, value, total) {
    rect(g, x, y, width, 8, '#080806', 0, '#846943')
    rect(g, x + 1, y + 1, ((width - 2) * value) / total, 6, rust)
    for (let i = 5; i < total; i += 5) rect(g, x + (width * i) / total, y, 1, 8, '#1d110a95')
  }
  function button(x, y, w, h, label, cb, active = true) {
    rect(g, x, y, w, h, active ? gold : '#2b241c', 1, '#886531')
    if (active) rect(g, x + 4, y + 4, w - 8, h - 8, null, 0, '#805d28')
    txt(g, label, x + w / 2, y + h / 2, h < 40 ? 13 : 15, active ? ink : gold, 'center')
    buttons.push({ x, y, w, h, cb })
  }
  function card(i, x, y, w, h, mobile) {
    const id = a.hand[i],
      live = !!(a.dealt[0] & (1 << i)),
      ok = !!(a.legal[0] & (1 << i))
    const price = e.cost(id),
      value = e.preview(id)
    const details = tr(
      [
        value + ' урона',
        'Защита +' + value,
        'Лечение +' + value,
        value + ' сквозь щит',
        value + ' и пропуск хода',
        laws[(get('edict') % 3) + 1],
      ],
      [
        value + ' damage',
        value + ' armour',
        'Heal ' + value,
        value + ' piercing',
        value + ' + skip foe',
        laws[(get('edict') % 3) + 1],
      ],
    )
    const raise = hover === i && ok && !mobile ? 10 : 0
    y -= raise
    cards.push({ x, y, w, h, i })
    g.save()
    if (!live) g.globalAlpha = 0.21
    else if (!ok) g.globalAlpha = 0.59
    const paper = id === 5 ? '#e7bf73' : '#eddeb9'
    rect(g, x, y, w, h, paper, 4, raise ? whiteInk : ink, 2)
    rect(g, x + 5, y + 5, w - 10, h - 10, null, 1, '#766140', 1.25)
    const base = mobile ? 52 : 68
    const imageH = h - base - 12
    art(id, x + 10, y + 10, w - 20, imageH)
    circle(g, x + 22, y + 21, mobile ? 14 : 18, ink, gold, 2)
    txt(g, price, x + 22, y + 21, mobile ? 14 : 18, cream, 'center')
    title(g, cardNames[id], x + w / 2, y + h - base * 0.72, mobile ? 20 : 25, ink, 'center')
    txt(g, details[id], x + w / 2, y + h - base * 0.32, mobile ? 11.5 : 13, '#56361e', 'center')
    if (!ok && live)
      line(
        g,
        [
          [x + 14, y + 12],
          [x + w - 14, y + imageH + 9],
        ],
        '#ad3321',
        3,
      )
    g.restore()
  }
  const whiteInk = '#fffbe8'
  function draw(t) {
    const { w, h, phone } = app
    const m = phone ? 17 : Math.max((w - 1180) / 2, 44),
      width = w - m * 2
    rect(g, 0, 0, w, h, pattern)
    const n = get('act'),
      law = get('edict'),
      mood = get('intent'),
      out = get('outcome')
    const rule =
      n === 2 && !law
        ? tr(
            'Без указа король теряет до 3 за удар.',
            'Royal ward. Cap of 3 per hit until an edict.',
          )
        : detail[law]
    const top = phone ? 19 : 31
    const space = phone ? Math.min(177, h * 0.218) : Math.min(258, h * 0.345)
    const side = space
    art(6 + n, m, top, side, side)
    rect(g, m - 1, top - 1, side + 2, side + 2, null, 0, gold, 1)
    rect(g, m + 5, top + 5, side - 10, side - 10, null, 0, '#efd59877', 1)
    const x = m + side + (phone ? 14 : 39)
    mono(
      g,
      tr('АУДИЕНЦИЯ   ', 'AUDIENCE   ') + ['I', 'II', 'III'][n] + '   /   III',
      x,
      top + space * 0.12,
      phone ? 10 : 14,
      gold,
    )
    title(g, opponents[n], x, top + space * 0.325, phone ? 24 : 48, cream)
    const length = phone ? w - m - x : 300
    bar(x, top + space * 0.48, length, get('foe'), get('maxFoe'))
    mono(
      g,
      get('foe') + ' / ' + get('maxFoe') + tr('  ·  Щит ', '  ·  Guard ') + get('armour'),
      x,
      top + space * 0.48 + 23,
      phone ? 11 : 14,
      '#dbc9a6',
    )
    const intent = tr(['Удар', 'Защита', 'Лечение'], ['Attack', 'Guard', 'Heal'])[mood]
    txt(
      g,
      get('skipped')
        ? tr('Ждёт', 'Stunned')
        : tr('Далее  ·  ', 'Next  ·  ') + intent + ' ' + e.incoming(),
      x,
      top + space * 0.855,
      phone ? 13 : 18,
      '#ffb18b',
    )
    if (!phone) {
      const lx = m + width * 0.67
      line(
        g,
        [
          [lx - 24, top + 10],
          [lx - 24, top + space - 10],
        ],
        '#695336',
      )
      mono(g, tr('ЗАКОН ЗЕМЛИ', 'LAW OF THE LAND'), lx, top + space * 0.18, 13, gold)
      title(g, laws[law], lx, top + space * 0.42, 36, cream)
      txt(g, rule, lx, top + space * 0.65, 14, '#e1ca9f')
      mono(g, tr('РАУНД ', 'TURN ') + get('roundNo'), lx, top + space * 0.84, 13, gold)
    } else {
      txt(g, rule, w / 2, top + space + 24, 13, gold, 'center')
    }
    const mid = top + space + (phone ? 49 : 29)
    line(
      g,
      [
        [m, mid],
        [w - m, mid],
      ],
      '#85683e',
    )
    const unit = phone ? 15 : 19
    txt(
      g,
      tr('Здоровье ', 'Health ') +
        get('hp') +
        '/' +
        get('cap') +
        '    ' +
        tr('Щит ', 'Guard ') +
        get('block'),
      m,
      mid + 28,
      unit,
      cream,
    )
    txt(g, tr('Хода ', 'Actions ') + get('points') + '/3', w - m, mid + 28, unit, gold, 'right')
    cards = []
    buttons = []
    const cy = mid + 56
    const cw = phone ? (width - 13) / 2 : Math.min(225, (width - 241) / 4)
    const ch = phone
      ? Math.max(115, Math.min(242, (h - cy - 85) / 2))
      : Math.min(h - cy - 30, cw * 1.27)
    for (let i = 0; i < 4; i++)
      card(
        i,
        m + (i % (phone ? 2 : 4)) * (cw + (phone ? 13 : 15)),
        cy + (phone ? Math.floor(i / 2) * (ch + 9) : 0),
        cw,
        ch,
        phone,
      )
    if (phone) {
      const y = h - 61
      button(m, y, width * 0.34, 44, tr('Отмена', 'Undo'), () => history.rewind(), false)
      button(m + width * 0.37, y, width * 0.63, 44, tr('Завершить ход', 'End turn'), finish)
    } else {
      const lx = m + 4 * (cw + 15) + 5,
        ww = w - m - lx
      button(lx, cy + ch - 60, ww, 54, tr('Завершить ход', 'End turn'), finish)
      button(lx, cy + ch - 117, ww, 43, tr('Отмена', 'Undo'), () => history.rewind(), false)
      mono(g, '1 — 4', lx, cy + 17, 15, gold)
      txt(g, tr('Сыграть карту', 'Play a card'), lx, cy + 42, 13, '#c7af84')
      mono(g, 'SPACE', lx, cy + 78, 14, gold)
      txt(g, tr('Завершить ход', 'End turn'), lx, cy + 102, 13, '#c7af84')
    }
    if (out) {
      g.fillStyle = '#100c09e6'
      g.fillRect(0, 0, w, h)
      buttons = []
      cards = []
      const titleText =
        out === 1
          ? tr('Дары двора', 'Gifts of the court')
          : out === 2
            ? tr('Корона твоя', 'The crown is yours')
            : tr('Изгнание', 'Exile')
      title(g, titleText, w / 2, h * 0.33, phone ? 42 : 73, cream, 'center')
      mono(
        g,
        tr('ХОДЫ ', 'TURNS ') +
          get('turns') +
          '   /   ' +
          tr('УДАРЫ ', 'STRIKES ') +
          get('strikes'),
        w / 2,
        h * 0.43,
        15,
        gold,
        'center',
      )
      if (out === 1) {
        button(
          w / 2 - 160,
          h * 0.51,
          320,
          54,
          tr('+5 здоровья и лечение', '+5 max health and full heal'),
          () => {
            e.boon(0)
            history.clear()
          },
        )
        button(
          w / 2 - 160,
          h * 0.51 + 67,
          320,
          54,
          tr('+2 урона и 8 здоровья', '+2 damage and heal 8'),
          () => {
            e.boon(1)
            history.clear()
          },
        )
      } else button(w / 2 - 140, h * 0.54, 280, 54, tr('Новая партия', 'New campaign'), reset)
    }
    if (moment + 0.31 > t)
      rect(g, 0, 0, w, h, 'rgba(249,183,73,' + Math.max(0, (moment + 0.31 - t) * 0.24) + ')')
  }
  return {
    draw,
    reset,
    move(p) {
      hover = cards.findIndex(b => within(p, b.x, b.y, b.w, b.h))
      app.c.style.cursor =
        hover >= 0 || buttons.some(b => within(p, b.x, b.y, b.w, b.h)) ? 'pointer' : 'default'
    },
    press(p) {
      const btn = buttons.find(b => within(p, b.x, b.y, b.w, b.h))
      if (btn) return btn.cb()
      const card = cards.find(b => within(p, b.x, b.y, b.w, b.h))
      if (card) choose(card.i)
    },
    key(k) {
      if (/^Digit[1-4]$/.test(k)) choose(+k.slice(-1) - 1)
      if (k === 'Space') finish()
      if (k === 'KeyZ' && get('outcome') !== 2) history.rewind()
    },
  }
}

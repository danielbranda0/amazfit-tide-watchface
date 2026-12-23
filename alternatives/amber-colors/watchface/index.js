import * as ui from '@zos/ui'
import * as sensor from '@zos/sensor'
import { altura, diaSemana, proximosCoef, quadro, sol, toMinutes } from '../utils/tide'
import { L, MODO, SLOTS } from '../utils/layout'

const VERSAO = 'ambar 1.0'

// Layers: 1 = active screen, 2 = always-on screen, 3 = both
const NORMAL = 1
const DESCANSO = 2
const SEMPRE = 3

const CURVA = MODO === 'curva'
const FATIAS = 35 // posicoes da barra em rampa

const img = (nome) => 'images/' + nome + '.png'
const faixa = (prefixo, n) => {
  const lista = []
  for (let i = 0; i < n; i++) lista.push(img(prefixo + i))
  return lista
}

let erro = ''

// Each part is built on its own: if one fails, the others still show
function parte(nome, fn) {
  try {
    return fn()
  } catch (e) {
    if (!erro) erro = nome + ': ' + e
    console.log('mare-ambar ' + nome + ' ' + e)
    return null
  }
}

function imagem(nome, x, y, camada) {
  return ui.createWidget(ui.widget.IMG, { x: x, y: y, src: img(nome), show_level: camada || SEMPRE })
}

// System value (steps, battery...) drawn with images. p = [x, y, w, h, alignment]
function numero(fonte, p, extra) {
  const opcoes = {
    x: p[0],
    y: p[1],
    w: p[2],
    h: p[3],
    font_array: faixa(fonte, 10),
    h_space: 0,
    align_h: p[4] === 'C' ? ui.align.CENTER_H : p[4] === 'R' ? ui.align.RIGHT : ui.align.LEFT,
    show_level: SEMPRE
  }
  for (const k in extra) opcoes[k] = extra[k]
  return ui.createWidget(ui.widget.TEXT_IMG, opcoes)
}

function unidade(nome) {
  return { unit_en: img(nome), unit_sc: img(nome), unit_tc: img(nome) }
}

// Colour band of the coefficient: 0 = excellent ... 4 = poor
function banda(v) {
  return v <= 45 ? 0 : v <= 60 ? 1 : v <= 75 ? 2 : v <= 90 ? 3 : 4
}

// Fills in "s" the images of a time (4 digits): name_h0..3
function poeHora(s, nome, fonte, min) {
  const m = ((min % 1440) + 1440) % 1440
  const hh = Math.floor(m / 60)
  const mm = m % 60
  s[nome + '_h0'] = fonte + Math.floor(hh / 10)
  s[nome + '_h1'] = fonte + (hh % 10)
  s[nome + '_h2'] = fonte + Math.floor(mm / 10)
  s[nome + '_h3'] = fonte + (mm % 10)
}

// Fills the images of a height in metres (3 digits and the sign): name_a0..2, name_m
function poeAltura(s, nome, fonte, cm) {
  const a = Math.abs(cm)
  s[nome + '_a0'] = fonte + (Math.floor(a / 100) % 10)
  s[nome + '_a1'] = fonte + (Math.floor(a / 10) % 10)
  s[nome + '_a2'] = fonte + (a % 10)
  s[nome + '_m'] = cm < 0 ? fonte + 'm' : 'vz'
}

// Image for every variable slot of the screen at the moment "agora" (table minutes).
// Returns {} outside the table period: every slot stays empty.
function leitura(agora) {
  const s = {}
  const q = quadro(agora)
  if (!q) return s
  const sobe = q.next.high
  const d = sobe ? 'e' : 'v'

  if (CURVA) {
    // Curve: starts 50 min before the last tide and covers 25 hours
    const c = L.curva
    const t0 = q.prev.t - c.min0
    const passo = c.span / c.n
    const colAgora = Math.floor((agora - t0) / passo)
    for (let i = 0; i < c.n; i++) {
      const h = altura(t0 + (i + 0.5) * passo)
      if (h === null) continue
      let nivel = Math.round(c.base - h * c.k)
      if (nivel < 1) nivel = 1
      if (nivel > c.niveis - 1) nivel = c.niveis - 1
      s['col' + i] = (i === colAgora ? 'coln' : 'col') + nivel
    }
    // Labels: highs above the curve, lows below; the last tide in grey
    const mares = [q.prev, q.next, q.d1, q.d2]
    for (let k = 0; k < 4; k++) {
      const e = mares[k]
      const nome = 'l' + k + (e.high ? 'c' : 'b')
      poeHora(s, nome, k === 0 ? 'lg' : 'lw', e.t)
      poeAltura(s, nome, e.high ? 'la' : 'lb', e.h)
      s[nome + '_o'] = 'lp' + k + (e.high ? 'c' : 'b')
    }
    s.ctr_o = 'ct_' + d
    poeAltura(s, 'ctr', 'ce', q.agora)
  } else {
    let at = Math.round(q.phase * (FATIAS - 1))
    if (at < 0) at = 0
    if (at > FATIAS - 1) at = FATIAS - 1
    s.bar = 'bar' + d + at
    poeHora(s, 'ult', 'g', q.prev.t)
    poeAltura(s, 'ult', 'a', q.prev.h)
    poeHora(s, 'prx', 'w', q.next.t)
    poeAltura(s, 'prx', 'n' + d, q.next.h)
    s.prx_o = 'px_' + d
    s.ctr_o = 'ct_' + d
    poeAltura(s, 'ctr', 'c' + d, q.agora)
    s.dep_o = 'dp_' + d
    poeHora(s, 'd1', 'w', q.d1.t)
    poeAltura(s, 'd1', 'a', q.d1.h)
    poeHora(s, 'd2', 'w', q.d2.t)
    poeAltura(s, 'd2', 'a', q.d2.h)
  }

  // Coefficients: today (larger, framed in its band colour) and the next 6 days
  const coefs = proximosCoef(agora, 7)
  for (let k = 0; k < 7; k++) {
    const v = coefs[k]
    if (v === null) continue
    s['cv' + k] = (k === 0 ? 'ch' : 'cd') + v
    if (k === 0) s.cx = 'cx' + banda(v)
    else s['cs' + k] = 'cs' + diaSemana(agora, k)
  }

  const luz = sol(agora)
  if (luz) {
    poeHora(s, 'sn', 's', luz[0])
    poeHora(s, 'sp', 's', luz[1])
  }
  return s
}

WatchFace({
  build() {
    erro = ''
    const w = {}
    const atual = {}
    const relogio = parte('sensor', () => new sensor.Time())
    const agora = () => toMinutes(relogio.getTime())
    const inicial = parte('mares', () => leitura(agora())) || {}

    parte('fundo', () => {
      imagem('fundo', 0, 0, NORMAL)
      imagem('fundo_desc', 0, 0, DESCANSO)
    })

    // The colon of the clock is already painted on the background
    parte('hora', () => {
      const h = L.hora
      ui.createWidget(ui.widget.IMG_TIME, {
        hour_zero: 1, hour_startX: h.x, hour_startY: h.y, hour_array: faixa('h', 10), hour_space: 0, show_level: SEMPRE
      })
      ui.createWidget(ui.widget.IMG_TIME, {
        minute_zero: 1, minute_startX: h.x + 2 * h.w + h.colon, minute_startY: h.y, minute_array: faixa('h', 10), minute_space: 0, show_level: SEMPRE
      })
    })

    parte('data', () => {
      const dias = faixa('sem', 7)
      const meses = faixa('mes', 12)
      const num = faixa('d', 10)
      const p = L.data
      ui.createWidget(ui.widget.IMG_WEEK, { x: p.sem[0], y: p.sem[1], week_en: dias, week_sc: dias, week_tc: dias, show_level: SEMPRE })
      ui.createWidget(ui.widget.IMG_DATE, {
        day_startX: p.dia[0], day_startY: p.dia[1], day_zero: 1, day_space: 0, day_align: ui.align.LEFT,
        day_en_array: num, day_sc_array: num, day_tc_array: num,
        month_startX: p.mes[0], month_startY: p.mes[1], month_is_character: true,
        month_en_array: meses, month_sc_array: meses, month_tc_array: meses,
        show_level: SEMPRE
      })
    })

    // Weather, next to the date: icon, current temperature, low / high
    parte('clima', () => {
      const tipo = ui.data_type
      const c = L.clima
      const grau = (fonte) => Object.assign(
        { negative_image: img(fonte + 'menos'), invalid_image: img(fonte + 'menos') },
        unidade(fonte + 'grau')
      )
      ui.createWidget(ui.widget.IMG_LEVEL, {
        x: c.icone[0], y: c.icone[1], image_array: faixa('clima', 29), image_length: 29, type: tipo.WEATHER_CURRENT, show_level: SEMPRE
      })
      numero('t', c.atual.concat('L'), Object.assign(grau('t'), { type: tipo.WEATHER_CURRENT }))
      numero('r', c.min.concat('R'), Object.assign(grau('r'), { type: tipo.WEATHER_LOW }))
      numero('r', c.max.concat('L'), Object.assign(grau('r'), { type: tipo.WEATHER_HIGH }))
    })

    // Everything that depends on the tide table: one image per slot.
    // SLOTS says where each one sits; leitura() says which image to show.
    parte('mares-tela', () => {
      for (const nome in SLOTS) {
        const p = SLOTS[nome]
        atual[nome] = inicial[nome] || 'vz'
        w[nome] = imagem(atual[nome], p[0], p[1])
      }
    })

    // Steps, calories and battery, bound straight to the system value
    parte('dados', () => {
      const tipo = ui.data_type
      numero('v', L.passos, { type: tipo.STEP })
      numero('v', L.kcal, { type: tipo.CAL })
      numero('v', L.bateria, Object.assign({ type: tipo.BATTERY }, unidade('vpct')))
    })

    // Every minute, swap only the images that changed
    const atualiza = () => {
      const n = parte('leitura', () => leitura(agora())) || {}
      parte('troca', () => {
        for (const nome in w) {
          const novo = n[nome] || 'vz'
          if (novo !== atual[nome] && w[nome]) {
            w[nome].setProperty(ui.prop.SRC, img(novo))
            atual[nome] = novo
          }
        }
      })
    }

    parte('minuto', () => relogio.onPerMinute(atualiza))
    parte('retorno', () => ui.createWidget(ui.widget.WIDGET_DELEGATE, { resume_call: atualiza }))

    // Only shows up if some part fails
    if (erro) {
      parte('aviso', () => ui.createWidget(ui.widget.TEXT, {
        x: 140, y: 456, w: 200, h: 18, text: VERSAO + ' ' + erro, text_size: 14, color: 0xff7a6b,
        align_h: ui.align.CENTER_H, align_v: ui.align.CENTER_V, show_level: SEMPRE
      }))
    }
  },

  onDestroy() {}
})

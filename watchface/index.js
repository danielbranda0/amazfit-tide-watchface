import * as ui from '@zos/ui'
import * as sensor from '@zos/sensor'
import { around, clock, dayInfo, meters, toMinutes } from '../utils/tide'

const VERSAO = 'v2.8'

// Layers: 1 = active screen, 2 = always-on display (AOD), 3 = both
const NORMAL = 1
const DESCANSO = 2
const SEMPRE = 3

// 17 chevrons: 0 = low tide, 16 = high tide
const PASSOS_NIVEL = 16

const img = (nome) => 'images/' + nome + '.png'
const faixa = (prefixo, n) => {
  const lista = []
  for (let i = 0; i < n; i++) lista.push(img(prefixo + i))
  return lista
}

let erro = ''

// Each part is built in isolation: if one fails, the others keep working
function parte(nome, fn) {
  try {
    return fn()
  } catch (e) {
    if (!erro) erro = nome + ': ' + e
    console.log('mare-data ' + nome + ' ' + e)
    return null
  }
}

function imagem(nome, x, y, camada) {
  return ui.createWidget(ui.widget.IMG, { x: x, y: y, src: img(nome), show_level: camada || SEMPRE })
}

// Number drawn with images. fonte: digit image prefix; h: height
function numero(fonte, x, y, w, h, extra) {
  const opcoes = {
    x: x,
    y: y,
    w: w,
    h: h,
    font_array: faixa(fonte, 10),
    h_space: 0,
    align_h: ui.align.CENTER_H,
    show_level: SEMPRE
  }
  for (const k in extra) opcoes[k] = extra[k]
  return ui.createWidget(ui.widget.TEXT_IMG, opcoes)
}

function unidade(nome) {
  return { unit_en: img(nome), unit_sc: img(nome), unit_tc: img(nome) }
}

WatchFace({
  build() {
    erro = ''
    const w = {}
    const relogio = parte('sensor', () => new sensor.Time())

    // Current tide state, used on creation and then refreshed every minute
    const leitura = () => {
      const agora = toMinutes(relogio.getTime())
      const m = around(agora)
      const dia = dayInfo(agora)
      if (!m || !dia) return null
      const alta = m.next.high ? m.next : m.after
      const baixa = m.next.high ? m.after : m.next
      const nivel = m.next.high ? m.phase : 1 - m.phase
      return {
        sobe: m.next.high,
        alta: m.next.high ? 'alta_on' : 'alta_off',
        baixa: m.next.high ? 'baixa_off' : 'baixa_on',
        altaHora: clock(alta.t),
        altaAltura: meters(alta.h),
        baixaHora: clock(baixa.t),
        baixaAltura: meters(baixa.h),
        c1: dia.c1,
        c2: dia.c2,
        visib: 'visib' + dia.faixa,
        seta: dia.seta,
        nivel: Math.round(((1 - Math.cos(Math.PI * nivel)) / 2) * PASSOS_NIVEL)
      }
    }
    const pintaNivel = (nivel, sobe) => {
      if (!w.pontos) return
      // lit up to the level, white at the current level, dimmed above it
      const sentido = sobe ? 's' : 'd'
      w.pontos.forEach((seta, i) => {
        const estado = i === nivel ? 'pt' : i < nivel ? 'on' : 'ap'
        seta.setProperty(ui.prop.SRC, img(estado + sentido + i))
        seta.setProperty(ui.prop.VISIBLE, nivel >= 0)
      })
    }
    const inicial = parte('mares', leitura)
    const s = inicial || {
      sobe: true, alta: 'alta_off', baixa: 'baixa_off', altaHora: '0', altaAltura: '0', baixaHora: '0', baixaAltura: '0', c1: '0', c2: '0', visib: 'visib0', seta: 'seta_nada', nivel: -1
    }

    parte('fundo', () => {
      imagem('fundo', 0, 0, NORMAL)
      imagem('fundo_desc', 0, 0, DESCANSO)
    })

    parte('hora', () => {
      ui.createWidget(ui.widget.IMG_TIME, {
        hour_zero: 1, hour_startX: 81, hour_startY: 84, hour_array: faixa('h', 10), hour_space: 0, show_level: SEMPRE
      })
      ui.createWidget(ui.widget.IMG_TIME, {
        minute_zero: 1, minute_startX: 255, minute_startY: 84, minute_array: faixa('h', 10), minute_space: 0, show_level: SEMPRE
      })
    })

    parte('data', () => {
      const dias = faixa('sem', 7)
      const meses = faixa('mes', 12)
      const num = faixa('p', 10)
      ui.createWidget(ui.widget.IMG_WEEK, { x: 156, y: 46, week_en: dias, week_sc: dias, week_tc: dias, show_level: SEMPRE })
      ui.createWidget(ui.widget.IMG_DATE, {
        day_startX: 224, day_startY: 48, day_zero: 1, day_space: 0, day_align: ui.align.LEFT,
        day_en_array: num, day_sc_array: num, day_tc_array: num,
        month_startX: 262, month_startY: 46, month_is_character: true,
        month_en_array: meses, month_sc_array: meses, month_tc_array: meses,
        show_level: SEMPRE
      })
    })

    parte('mare', () => {
      const hora = { dot_image: img('mdp') }
      const altura = Object.assign({ dot_image: img('pvg'), negative_image: img('pmenos') }, unidade('pmetro'))
      // The label of the next tide is coloured and gets an arrow
      w.alta = imagem(s.alta, 92, 224)
      w.baixa = imagem(s.baixa, 240, 224)
      w.altaHora = numero('m', 82, 248, 140, 44, Object.assign({ text: s.altaHora }, hora))
      w.baixaHora = numero('m', 230, 248, 140, 44, Object.assign({ text: s.baixaHora }, hora))
      w.altaAltura = numero('p', 92, 294, 120, 26, Object.assign({ text: s.altaAltura }, altura))
      w.baixaAltura = numero('p', 240, 294, 120, 26, Object.assign({ text: s.baixaAltura }, altura))
    })

    parte('coef', () => {
      w.c1 = numero('p', 112, 334, 58, 26, { text: s.c1, align_h: ui.align.RIGHT })
      w.c2 = numero('p', 186, 334, 52, 26, { text: s.c2, align_h: ui.align.LEFT })
      w.seta = imagem(s.seta, 239, 334)
      w.visib = imagem(s.visib, 266, 334)
    })

    // Bound directly to system data
    parte('dados', () => {
      const tipo = ui.data_type
      numero('p', 125, 398, 100, 26, { type: tipo.STEP })
      numero('p', 255, 398, 100, 26, { type: tipo.CAL })
    })

    // Battery on the right edge: gauge, icon and percentage
    parte('bateria', () => {
      const tipo = ui.data_type
      ui.createWidget(ui.widget.IMG_LEVEL, {
        x: 392, y: 124, image_array: faixa('bat', 11), image_length: 11, type: tipo.BATTERY, show_level: SEMPRE
      })
      numero('s', 393, 243, 60, 20, Object.assign({ type: tipo.BATTERY }, unidade('spct')))
    })

    // Weather: icon, current temperature, daily low and high
    parte('clima', () => {
      const tipo = ui.data_type
      const grau = (fonte) => Object.assign(
        { align_h: ui.align.LEFT, negative_image: img(fonte + 'menos'), invalid_image: img(fonte + 'menos') },
        unidade(fonte + 'grau')
      )
      ui.createWidget(ui.widget.IMG_LEVEL, {
        x: 132, y: 177, image_array: faixa('clima', 29), image_length: 29, type: tipo.WEATHER_CURRENT, show_level: SEMPRE
      })
      numero('p', 176, 183, 62, 26, Object.assign(grau('p'), { type: tipo.WEATHER_CURRENT }))
      numero('q', 238, 183, 56, 26, Object.assign(grau('q'), { type: tipo.WEATHER_LOW, align_h: ui.align.RIGHT }))
      numero('q', 306, 183, 50, 26, Object.assign(grau('q'), { type: tipo.WEATHER_HIGH }))
    })

    // Tide chevrons on the left edge: top = high tide, bottom = low tide.
    // Blue pointing up = rising; orange pointing down = falling. There is one image
    // per position, already rotated to follow the curve.
    parte('nivel', () => {
      w.pontos = []
      for (let i = 0; i <= PASSOS_NIVEL; i++) {
        const a = ((222 + i * 6) * Math.PI) / 180
        w.pontos.push(imagem('aps' + i, Math.round(240 + 222 * Math.sin(a)) - 16, Math.round(240 - 222 * Math.cos(a)) - 16, NORMAL))
      }
      pintaNivel(s.nivel, s.sobe)
    })

    const troca = (widget, propriedade, valor) => {
      if (widget) widget.setProperty(propriedade, valor)
    }
    const atualiza = () => {
      const n = parte('leitura', leitura)
      if (!n) {
        // Outside the tide table period: hide the level and reset the values
        parte('fim', () => {
          pintaNivel(-1, true)
          const zerar = ['altaHora', 'altaAltura', 'baixaHora', 'baixaAltura', 'c1', 'c2']
          zerar.forEach((k) => troca(w[k], ui.prop.TEXT, '0'))
        })
        return
      }
      parte('troca', () => {
        troca(w.alta, ui.prop.SRC, img(n.alta))
        troca(w.baixa, ui.prop.SRC, img(n.baixa))
        troca(w.visib, ui.prop.SRC, img(n.visib))
        troca(w.seta, ui.prop.SRC, img(n.seta))
        const textos = ['altaHora', 'altaAltura', 'baixaHora', 'baixaAltura', 'c1', 'c2']
        textos.forEach((k) => troca(w[k], ui.prop.TEXT, n[k]))
        pintaNivel(n.nivel, n.sobe)
      })
    }

    parte('minuto', () => relogio.onPerMinute(atualiza))
    parte('retorno', () => ui.createWidget(ui.widget.WIDGET_DELEGATE, { resume_call: atualiza }))

    // Only shown if some part fails
    if (erro) {
      parte('aviso', () => ui.createWidget(ui.widget.TEXT, {
        x: 140, y: 448, w: 200, h: 20, text: VERSAO + ' ' + erro, text_size: 15, color: 0xff7a6b,
        align_h: ui.align.CENTER_H, align_v: ui.align.CENTER_V, show_level: SEMPRE
      }))
    }
  },

  onDestroy() {}
})

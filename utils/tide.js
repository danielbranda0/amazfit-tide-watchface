import { EVENTS, DAYS, BASE_UTC_MIN } from './data'

// All times are minutes since local midnight of the first day in the data.
// EVENTS = [minutes since the previous tide, height in cm, ...]; DAYS = one entry per day.
const TIMES = []
const HEIGHTS = []
let acc = 0
for (let i = 0; i < EVENTS.length; i += 2) {
  acc += EVENTS[i]
  TIMES.push(acc)
  HEIGHTS.push(EVENTS[i + 1])
}

function two(n) {
  return n < 10 ? '0' + n : '' + n
}

// The dot becomes ":" or "," through the separator image of each widget
export function clock(min) {
  const m = ((min % 1440) + 1440) % 1440
  return two(Math.floor(m / 60)) + '.' + two(m % 60)
}

export function meters(cm) {
  const a = Math.abs(cm)
  return (cm < 0 ? '-' : '') + Math.floor(a / 100) + '.' + two(a % 100)
}

export function toMinutes(utcMs) {
  return Math.floor(utcMs / 60000) - BASE_UTC_MIN
}

function event(i) {
  const up = i > 0 ? HEIGHTS[i] > HEIGHTS[i - 1] : HEIGHTS[i] > HEIGHTS[i + 1]
  return { t: TIMES[i], h: HEIGHTS[i], high: up }
}

// Previous, next and following tide. null outside the tide table period.
export function around(now) {
  let lo = 0
  let hi = TIMES.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (TIMES[mid] <= now) lo = mid + 1
    else hi = mid
  }
  if (lo < 1 || lo > TIMES.length - 2) return null
  const prev = event(lo - 1)
  const next = event(lo)
  return {
    prev: prev,
    next: next,
    after: event(lo + 1),
    phase: (now - prev.t) / (next.t - prev.t)
  }
}

// Coefficients of the day and visibility band: 0 = excellent ... 4 = poor
export function dayInfo(now) {
  const d = DAYS[Math.floor(now / 1440)]
  if (!d) return null
  const maior = Math.max(d[0], d[1])
  const limites = [45, 60, 75, 90, 999]
  let faixa = 0
  while (maior > limites[faixa]) faixa++
  // Trend: tomorrow's coefficients added up, compared with today's
  const a = DAYS[Math.floor(now / 1440) + 1]
  const dif = a ? a[0] + a[1] - d[0] - d[1] : null
  const seta = dif === null ? 'seta_nada' : dif > 0 ? 'seta_sobe' : dif < 0 ? 'seta_desce' : 'seta_igual'
  return { c1: '' + d[0], c2: '' + d[1], faixa: faixa, seta: seta }
}

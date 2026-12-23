import { EVENTS, DAYS, BASE_UTC_MIN } from './data'

// Everything is in minutes since 2026-12-01 00:00, Salvador time (UTC-3).
// EVENTS = [time delta in min, height in cm, ...]; DAYS = one record per day.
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

// The dot becomes ":" or "," through each widget's separator image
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

// Previous, next and following tide. null outside the table period.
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

// Mean of the day's two coefficients, rounded up: today and the next days
export function proximosCoef(now, quantos) {
  const hoje = Math.floor(now / 1440)
  const lista = []
  for (let i = 0; i < quantos; i++) {
    const d = DAYS[hoje + i]
    lista.push(d ? Math.ceil((d[0] + d[1]) / 2) : null)
  }
  return lista
}

// High and low tide that best fit the window [ini, fim], in minutes of the day.
// Outside the window the closest one wins. After the end it moves to tomorrow.
export function janela(now, ini, fim) {
  const hoje = Math.floor(now / 1440)
  const amanha = now - hoje * 1440 >= fim
  const base = (hoje + (amanha ? 1 : 0)) * 1440
  const distancia = (t) => {
    const m = t - base
    return m < ini ? ini - m : m > fim ? m - fim : 0
  }
  let alta = null
  let baixa = null
  for (let i = 0; i < TIMES.length; i++) {
    if (TIMES[i] < base) continue
    if (TIMES[i] >= base + 1440) break
    const e = event(i)
    if (e.high) {
      if (!alta || distancia(e.t) < distancia(alta.t)) alta = e
    } else if (!baixa || distancia(e.t) < distancia(baixa.t)) baixa = e
  }
  if (!alta || !baixa) return null
  return { alta: alta, baixa: baixa, amanha: amanha }
}

// Digits of a tide: height in metres (3) and time (4)
export function digitos(e) {
  const cm = Math.abs(e.h)
  const m = ((e.t % 1440) + 1440) % 1440
  const hh = Math.floor(m / 60)
  const mm = m % 60
  return [Math.floor(cm / 100) % 10, Math.floor(cm / 10) % 10, cm % 10, Math.floor(hh / 10), hh % 10, Math.floor(mm / 10), mm % 10]
}

// Last tide, next one and the two after it. null outside the table period.
export function quadro(now) {
  let lo = 0
  let hi = TIMES.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (TIMES[mid] <= now) lo = mid + 1
    else hi = mid
  }
  if (lo < 1 || lo > TIMES.length - 3) return null
  const prev = event(lo - 1)
  const next = event(lo)
  const phase = (now - prev.t) / (next.t - prev.t)
  return {
    prev: prev,
    next: next,
    d1: event(lo + 1),
    d2: event(lo + 2),
    phase: phase,
    // height now, in cm, by cosine interpolation between the two tides
    agora: Math.round(prev.h + ((next.h - prev.h) * (1 - Math.cos(Math.PI * phase))) / 2)
  }
}

// Height (cm) at any moment covered by the table; null outside it
export function altura(t) {
  let lo = 0
  let hi = TIMES.length
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (TIMES[mid] <= t) lo = mid + 1
    else hi = mid
  }
  if (lo < 1 || lo > TIMES.length - 1) return null
  const a = lo - 1
  const f = (t - TIMES[a]) / (TIMES[lo] - TIMES[a])
  return HEIGHTS[a] + ((HEIGHTS[lo] - HEIGHTS[a]) * (1 - Math.cos(Math.PI * f))) / 2
}

// Sunrise and sunset of the day, in minutes; null outside the table
export function sol(now) {
  const d = DAYS[Math.floor(now / 1440)]
  return d ? [d[2], d[3]] : null
}

// Day of the week, 0 = Monday. 2026-12-01 was a Tuesday.
export function diaSemana(now, mais) {
  return (1 + Math.floor(now / 1440) + (mais || 0)) % 7
}

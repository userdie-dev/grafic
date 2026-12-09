import { afterEach, describe, expect, it } from 'vitest'
import { localizeShift, toLocalShift, toShiftTiming, toUtcInput } from '../src/shared/lib/tz'

it('renders an overnight shift from its UTC timestamps and leaves legacy shifts unchanged', () => {
  const shift = { date: '2026-03-07', start: '22:00', end: '08:00' }
  const timing = toShiftTiming(shift, 'America/New_York')
  expect(timing).toEqual({
    timeZone: 'America/New_York', startsAt: '2026-03-08T03:00:00.000Z', endsAt: '2026-03-08T12:00:00.000Z',
  })
  expect(localizeShift({ ...shift, timing }, 'Europe/Moscow')).toEqual({
    date: '2026-03-08', start: '06:00', end: '15:00', timing,
  })
  expect(localizeShift(shift, 'Europe/Moscow')).toBe(shift)
})

it('preserves a positive shift duration when the clocks skip the requested start', () => {
  const timeZone = 'America/New_York'
  expect(toShiftTiming({ date: '2026-03-08', start: '02:45', end: '03:15' }, timeZone)).toEqual({
    timeZone, startsAt: '2026-03-08T07:45:00.000Z', endsAt: '2026-03-08T08:15:00.000Z',
  })
})

describe('UTC <-> local shifts', () => {
  it('round-trips a shift, including an overnight one', () => {
    for (const s of [
      { date: '2026-10-22', start: '09:00', end: '17:00' },
      { date: '2026-10-22', start: '23:00', end: '07:00' },
    ]) {
      const back = toLocalShift(toUtcInput(s))
      expect(back).toEqual(s)
    }
  })

  it('shows UTC times at the device offset', () => {
    const utc = { date: '2026-10-22', start: '09:00', end: '17:00' }
    const local = toLocalShift(utc)
    const off = -new Date(2026, 9, 22, 9).getTimezoneOffset() / 60
    expect(+local.start.slice(0, 2)).toBe((9 + off + 24) % 24)
  })
})

describe('DST change nights', () => {
  const original = process.env.TZ
  afterEach(() => {
    if (original === undefined) delete process.env.TZ
    else process.env.TZ = original
  })

  // found by the property tests: an overnight shift ended 24h after the start day's end time, which is an hour off when the clocks change
  it('keeps an overnight shift ending at the same wall-clock time when clocks go back', () => {
    process.env.TZ = 'America/New_York'
    const local = { date: '2025-11-02', start: '20:00', end: '08:00' }
    expect(toLocalShift(toUtcInput(local))).toEqual(local)
  })

  it('keeps an overnight shift ending at the same wall-clock time when clocks go forward', () => {
    process.env.TZ = 'America/New_York'
    const local = { date: '2026-03-08', start: '20:00', end: '08:00' }
    expect(toLocalShift(toUtcInput(local))).toEqual(local)
  })

  it.each([
    ['Pacific/Auckland', '2023-09-24', '12:00', '19:00'],
    ['America/New_York', '2020-11-01', '04:00', '13:00'],
  ])('keeps both endpoints across the DST change in %s', (tz, date, start, end) => {
    process.env.TZ = tz
    const local = { date, start: '00:00', end: '08:00' }
    const utc = toUtcInput(local)
    expect(utc).toEqual({ date: tz === 'Pacific/Auckland' ? '2023-09-23' : date, start, end })
    expect(toLocalShift(utc)).toEqual(local)
  })
})

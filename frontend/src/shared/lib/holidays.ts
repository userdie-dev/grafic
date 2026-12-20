import Holidays from 'date-holidays'

const holidays = new Holidays('RU', { types: ['public'], timezone: 'UTC' })

/** Name of the holiday on an ISO date (`yyyy-MM-dd`), if any. */
export function holidayName(date: string): string | undefined {
  // The caller already chose the calendar day; use UTC to keep it independent of the device.
  const matches = holidays.isHoliday(new Date(`${date}T00:00:00Z`))
  return matches ? matches[0]?.name : undefined
}

/** The device's IANA timezone; `UTC` when the runtime cannot report one. */
export const deviceTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'

/** ISO calendar day of an instant as seen in `timeZone`. */
export function zonedIso(instant: Date, timeZone = deviceTimeZone()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(instant)
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)!.value
  return `${get('year')}-${get('month')}-${get('day')}`
}

/** Holiday on the local calendar day of an instant (timezone-aware). */
export const holidayAt = (instant: Date, timeZone = deviceTimeZone()): string | undefined =>
  holidayName(zonedIso(instant, timeZone))

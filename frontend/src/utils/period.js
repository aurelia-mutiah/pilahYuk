const WEEK_PERIOD = /^\d{4}-W(\d{2})$/

export function formatPeriod(period) {
  const match = WEEK_PERIOD.exec(period)
  return match ? `Pekan ${Number(match[1])}` : String(period)
}

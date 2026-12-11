export function isValidDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false
  }

  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function startOfToday() {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  return date
}

export function ensureDateOrder(startDate, endDate, labels = ['Start date', 'End date']) {
  if (new Date(startDate) > new Date(endDate)) {
    const error = new Error(`${labels[0]} must be on or before ${labels[1].toLowerCase()}.`)
    error.statusCode = 400
    throw error
  }
}

// SRS 2.5.2 and 5.2: the processing period is 30 working days, Monday to Saturday, excluding Sundays.
export const processingWorkingDays = 30
// The SRS names no holidays. Add non-working dates here as 'YYYY-MM-DD'; every calculation uses this list.
export const nonWorkingDates = []
export const dateKey = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
// Local noon keeps date arithmetic clear of daylight-saving and UTC day shifts.
const localDay = value => {
 const date = value instanceof Date ? value : new Date(String(value||'').length === 10 ? `${value}T12:00:00` : value||NaN)
 return Number.isNaN(date.getTime()) ? null : new Date(date.getFullYear(),date.getMonth(),date.getDate(),12)
}
export const isWorkingDay = (date, holidays = nonWorkingDates) => date.getDay() !== 0 && !holidays.includes(dateKey(date))
// The starting day is not counted: working day 1 is the first working day after it.
export function addWorkingDays(start, count = processingWorkingDays, holidays = nonWorkingDates) {
 const date = localDay(start)
 if (!date) return ''
 for (let remaining = count; remaining > 0;) {
  date.setDate(date.getDate() + 1)
  if (isWorkingDay(date, holidays)) remaining--
 }
 return dateKey(date)
}

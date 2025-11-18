import { format, isToday, isTomorrow, isPast, isThisWeek, parseISO, startOfDay } from 'date-fns'

/**
 * Format a date string for display
 */
export function formatDate(dateString: string | null): string {
  if (!dateString) return 'No date'

  try {
    const date = parseISO(dateString)

    if (isToday(date)) return 'Today'
    if (isTomorrow(date)) return 'Tomorrow'
    if (isThisWeek(date)) return format(date, 'EEEE') // Day name

    return format(date, 'MMM d, yyyy')
  } catch {
    return 'Invalid date'
  }
}

/**
 * Format a date for display in detail view
 */
export function formatDateLong(dateString: string | null): string {
  if (!dateString) return 'No date'

  try {
    const date = parseISO(dateString)
    return format(date, 'EEEE, MMMM d, yyyy')
  } catch {
    return 'Invalid date'
  }
}

/**
 * Get date color class based on due date
 */
export function getDateColorClass(dateString: string | null): string {
  if (!dateString) return 'text-gray-500'

  try {
    const date = parseISO(dateString)
    const today = startOfDay(new Date())
    const dueDate = startOfDay(date)

    if (dueDate < today) return 'text-red-600 font-semibold' // Overdue
    if (isToday(date)) return 'text-orange-600 font-semibold' // Today
    if (isTomorrow(date)) return 'text-yellow-600' // Tomorrow

    return 'text-gray-600'
  } catch {
    return 'text-gray-500'
  }
}

/**
 * Check if a date is overdue
 */
export function isOverdue(dateString: string | null): boolean {
  if (!dateString) return false

  try {
    const date = parseISO(dateString)
    return isPast(date) && !isToday(date)
  } catch {
    return false
  }
}

/**
 * Format time estimate in a human-readable way
 */
export function formatTimeEstimate(minutes: number | null): string {
  if (!minutes) return 'No estimate'

  if (minutes < 60) return `${minutes}m`

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (remainingMinutes === 0) return `${hours}h`
  return `${hours}h ${remainingMinutes}m`
}

/**
 * Get ISO string for today at start of day
 */
export function getTodayISO(): string {
  return startOfDay(new Date()).toISOString()
}

/**
 * Get ISO string for a date
 */
export function toISOString(date: Date): string {
  return date.toISOString()
}

/**
 * Parse a date from various formats
 */
export function parseDate(input: string): Date | null {
  const lower = input.toLowerCase().trim()

  // Handle special keywords
  if (lower === 'today') return startOfDay(new Date())
  if (lower === 'tomorrow') {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    return startOfDay(tomorrow)
  }

  // Try to parse as ISO date
  try {
    return parseISO(input)
  } catch {
    return null
  }
}

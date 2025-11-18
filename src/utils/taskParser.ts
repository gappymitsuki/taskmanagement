import { TaskPriority } from '../types/task'
import { getTodayISO, toISOString } from './dateHelpers'

export interface ParsedTaskInput {
  title: string
  priority?: TaskPriority
  tags?: string[]
  dueDate?: string | null
  project?: string | null
}

/**
 * Parse a quick-add task string
 *
 * Supported syntax:
 * - !urgent, !high, !medium, !low, !someday - sets priority
 * - @project - sets project name
 * - #tag - adds tags
 * - #today, #tomorrow - sets due date
 *
 * Example: "Buy milk !high @home #groceries #today"
 * Result: { title: "Buy milk", priority: "high", project: "home", tags: ["groceries"], dueDate: today }
 */
export function parseQuickAddTask(input: string): ParsedTaskInput {
  let title = input
  let priority: TaskPriority | undefined
  const tags: string[] = []
  let dueDate: string | null = null
  let project: string | null = null

  // Extract priority (!urgent, !high, !medium, !low, !someday)
  const priorityMatch = input.match(/!(urgent|high|medium|low|someday)\b/i)
  if (priorityMatch) {
    priority = priorityMatch[1].toLowerCase() as TaskPriority
    title = title.replace(priorityMatch[0], '').trim()
  }

  // Extract project (@projectname)
  const projectMatch = input.match(/@(\w+)/i)
  if (projectMatch) {
    project = projectMatch[1]
    title = title.replace(projectMatch[0], '').trim()
  }

  // Extract date tags (#today, #tomorrow)
  const todayMatch = input.match(/#today\b/i)
  if (todayMatch) {
    dueDate = getTodayISO()
    title = title.replace(todayMatch[0], '').trim()
  }

  const tomorrowMatch = input.match(/#tomorrow\b/i)
  if (tomorrowMatch) {
    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    dueDate = toISOString(tomorrow)
    title = title.replace(tomorrowMatch[0], '').trim()
  }

  // Extract all other tags (#tag)
  const tagMatches = input.matchAll(/#(\w+)/g)
  for (const match of tagMatches) {
    const tag = match[1].toLowerCase()
    if (tag !== 'today' && tag !== 'tomorrow') {
      tags.push(tag)
    }
    title = title.replace(match[0], '').trim()
  }

  // Clean up title (remove extra spaces)
  title = title.replace(/\s+/g, ' ').trim()

  return {
    title,
    priority,
    tags: tags.length > 0 ? tags : undefined,
    dueDate,
    project,
  }
}

/**
 * Parse tags from a comma-separated string
 */
export function parseTagsString(input: string): string[] {
  return input
    .split(',')
    .map(tag => tag.trim().toLowerCase())
    .filter(tag => tag.length > 0)
}

/**
 * Validate task title
 */
export function validateTaskTitle(title: string): { valid: boolean; error?: string } {
  const trimmed = title.trim()

  if (!trimmed) {
    return { valid: false, error: 'Title cannot be empty' }
  }

  if (trimmed.length > 500) {
    return { valid: false, error: 'Title is too long (max 500 characters)' }
  }

  return { valid: true }
}

/**
 * Format tags for display
 */
export function formatTags(tags: string[]): string {
  return tags.join(', ')
}

/**
 * Get priority label
 */
export function getPriorityLabel(priority: TaskPriority): string {
  const labels: Record<TaskPriority, string> = {
    urgent: 'Urgent',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    someday: 'Someday',
  }
  return labels[priority]
}

/**
 * Get priority color class
 */
export function getPriorityColorClass(priority: TaskPriority): string {
  const colors: Record<TaskPriority, string> = {
    urgent: 'bg-red-100 text-red-800 border-red-300',
    high: 'bg-orange-100 text-orange-800 border-orange-300',
    medium: 'bg-blue-100 text-blue-800 border-blue-300',
    low: 'bg-gray-100 text-gray-800 border-gray-300',
    someday: 'bg-purple-100 text-purple-800 border-purple-300',
  }
  return colors[priority]
}

/**
 * Get status label
 */
export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    todo: 'To Do',
    in_progress: 'In Progress',
    done: 'Done',
    archived: 'Archived',
  }
  return labels[status] || status
}

/**
 * Get status color class
 */
export function getStatusColorClass(status: string): string {
  const colors: Record<string, string> = {
    todo: 'bg-gray-100 text-gray-800',
    in_progress: 'bg-blue-100 text-blue-800',
    done: 'bg-green-100 text-green-800',
    archived: 'bg-gray-100 text-gray-600',
  }
  return colors[status] || 'bg-gray-100 text-gray-800'
}

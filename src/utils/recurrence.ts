import { addDays, addWeeks, addMonths, parseISO } from 'date-fns'
import { Task, CreateTaskInput } from '../types/task'
import { createTask } from '../db/tasksDb'

export type RepeatRule = 'daily' | 'weekly' | 'monthly' | null

/**
 * Calculate the next due date based on the repeat rule
 */
export function calculateNextDueDate(currentDueDate: string, repeatRule: RepeatRule): string {
  if (!repeatRule) return currentDueDate

  const current = parseISO(currentDueDate)

  switch (repeatRule) {
    case 'daily':
      return addDays(current, 1).toISOString()
    case 'weekly':
      return addWeeks(current, 1).toISOString()
    case 'monthly':
      return addMonths(current, 1).toISOString()
    default:
      return currentDueDate
  }
}

/**
 * Create the next recurring task instance when a task is completed
 *
 * This function is called when a task with a repeatRule is marked as done.
 * It creates a new task with the same properties but with:
 * - New ID
 * - Status reset to 'todo'
 * - Due date advanced according to the repeat rule
 * - New createdAt and updatedAt timestamps
 *
 * @param completedTask The task that was just marked as done
 * @returns The newly created recurring task instance, or null if no repeat rule
 */
export async function createNextRecurringTask(completedTask: Task): Promise<Task | null> {
  // Only create a new instance if there's a repeat rule
  if (!completedTask.repeatRule) {
    return null
  }

  // Calculate the next due date
  const nextDueDate = completedTask.dueDate
    ? calculateNextDueDate(completedTask.dueDate, completedTask.repeatRule as RepeatRule)
    : null

  // Create the new task input
  const newTaskInput: CreateTaskInput = {
    title: completedTask.title,
    description: completedTask.description,
    priority: completedTask.priority,
    status: 'todo', // Reset to todo
    dueDate: nextDueDate,
    startDate: completedTask.startDate, // Keep the same start date pattern (could be advanced too)
    tags: [...completedTask.tags],
    project: completedTask.project,
    estimateMinutes: completedTask.estimateMinutes,
    repeatRule: completedTask.repeatRule, // Keep the repeat rule
    parentId: completedTask.parentId,
    isPinned: completedTask.isPinned,
  }

  // Create the new task
  const newTask = await createTask(newTaskInput)
  return newTask
}

/**
 * Get a human-readable label for a repeat rule
 */
export function getRepeatRuleLabel(repeatRule: string | null): string {
  if (!repeatRule) return 'No repeat'

  const labels: Record<string, string> = {
    daily: 'Daily',
    weekly: 'Weekly',
    monthly: 'Monthly',
  }

  return labels[repeatRule] || repeatRule
}

/**
 * Check if a task is recurring
 */
export function isRecurringTask(task: Task): boolean {
  return task.repeatRule !== null
}

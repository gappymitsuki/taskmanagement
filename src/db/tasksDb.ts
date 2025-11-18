import Dexie, { Table } from 'dexie'
import { Task, CreateTaskInput, UpdateTaskInput, TaskFilter } from '../types/task'
import { v4 as uuidv4 } from 'uuid'
import { isToday, isBefore, isAfter, addDays, startOfDay, endOfDay } from 'date-fns'

// Dexie database class
export class TasksDatabase extends Dexie {
  tasks!: Table<Task, string>

  constructor() {
    super('TaskForgeDB')

    this.version(1).stores({
      tasks: 'id, status, priority, dueDate, project, createdAt, updatedAt, isPinned, isDeleted, parentId, *tags',
    })
  }
}

// Create database instance
export const db = new TasksDatabase()

// Helper function to get current ISO string
const now = () => new Date().toISOString()

/**
 * Create a new task
 */
export async function createTask(input: CreateTaskInput): Promise<Task> {
  const task: Task = {
    id: uuidv4(),
    title: input.title,
    description: input.description || '',
    status: input.status || 'todo',
    priority: input.priority || 'medium',
    dueDate: input.dueDate || null,
    startDate: input.startDate || null,
    createdAt: now(),
    updatedAt: now(),
    tags: input.tags || [],
    project: input.project || null,
    estimateMinutes: input.estimateMinutes || null,
    actualMinutes: null,
    repeatRule: input.repeatRule || null,
    parentId: input.parentId || null,
    order: Date.now(), // Use timestamp for initial ordering
    isPinned: input.isPinned || false,
    isDeleted: false,
  }

  await db.tasks.add(task)
  return task
}

/**
 * Update an existing task
 */
export async function updateTask(id: string, updates: UpdateTaskInput): Promise<Task | undefined> {
  const task = await db.tasks.get(id)
  if (!task) return undefined

  const updatedTask: Task = {
    ...task,
    ...updates,
    updatedAt: now(),
  }

  await db.tasks.put(updatedTask)
  return updatedTask
}

/**
 * Soft delete a task
 */
export async function deleteTask(id: string): Promise<void> {
  await updateTask(id, { isDeleted: true })
}

/**
 * Permanently delete a task
 */
export async function permanentlyDeleteTask(id: string): Promise<void> {
  await db.tasks.delete(id)
}

/**
 * Get a single task by ID
 */
export async function getTask(id: string): Promise<Task | undefined> {
  return await db.tasks.get(id)
}

/**
 * List tasks with filtering
 */
export async function listTasks(filter: TaskFilter = {}, searchQuery?: string): Promise<Task[]> {
  let collection = db.tasks.toCollection()

  // Filter out deleted tasks by default
  if (!filter.includeDeleted) {
    collection = collection.filter(task => !task.isDeleted)
  }

  // Apply status filter
  if (filter.statuses && filter.statuses.length > 0) {
    collection = collection.filter(task => filter.statuses!.includes(task.status))
  }

  // Apply priority filter
  if (filter.priorities && filter.priorities.length > 0) {
    collection = collection.filter(task => filter.priorities!.includes(task.priority))
  }

  // Apply project filter
  if (filter.project !== undefined) {
    collection = collection.filter(task => task.project === filter.project)
  }

  // Apply tag filter
  if (filter.tag) {
    collection = collection.filter(task => task.tags.includes(filter.tag!))
  }

  // Apply parent filter (for subtasks)
  if (filter.parentId !== undefined) {
    collection = collection.filter(task => task.parentId === filter.parentId)
  }

  let tasks = await collection.toArray()

  // Apply view-based filters
  const today = startOfDay(new Date())
  const todayEnd = endOfDay(new Date())

  if (filter.view === 'today') {
    tasks = tasks.filter(task => {
      if (task.status === 'done' || task.status === 'archived') return false
      if (!task.dueDate) return false
      const dueDate = new Date(task.dueDate)
      // Include overdue and today
      return isBefore(dueDate, todayEnd) || isToday(dueDate)
    })
  } else if (filter.view === 'upcoming') {
    const weekFromNow = addDays(today, 7)
    tasks = tasks.filter(task => {
      if (task.status === 'done' || task.status === 'archived') return false
      if (!task.dueDate) return false
      const dueDate = new Date(task.dueDate)
      return isAfter(dueDate, todayEnd) && isBefore(dueDate, weekFromNow)
    })
  } else if (filter.view === 'inbox') {
    tasks = tasks.filter(task => {
      if (task.status === 'done' || task.status === 'archived') return false
      return !task.dueDate
    })
  } else if (filter.view === 'overdue') {
    tasks = tasks.filter(task => {
      if (task.status === 'done' || task.status === 'archived') return false
      if (!task.dueDate) return false
      const dueDate = new Date(task.dueDate)
      return isBefore(dueDate, today)
    })
  }

  // Apply text search
  if (searchQuery && searchQuery.trim()) {
    const query = searchQuery.toLowerCase()
    tasks = tasks.filter(task =>
      task.title.toLowerCase().includes(query) ||
      task.description.toLowerCase().includes(query)
    )
  }

  // Sort: pinned first, then by order, then by due date, then by created date
  tasks.sort((a, b) => {
    // Pinned tasks first
    if (a.isPinned && !b.isPinned) return -1
    if (!a.isPinned && b.isPinned) return 1

    // Then by due date (tasks with due dates first, overdue first)
    if (a.dueDate && !b.dueDate) return -1
    if (!a.dueDate && b.dueDate) return 1
    if (a.dueDate && b.dueDate) {
      const comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      if (comparison !== 0) return comparison
    }

    // Then by order
    return a.order - b.order
  })

  return tasks
}

/**
 * Get all unique projects
 */
export async function getAllProjects(): Promise<string[]> {
  const tasks = await db.tasks.filter(task => !task.isDeleted && task.project !== null).toArray()
  const projects = new Set(tasks.map(task => task.project).filter(Boolean) as string[])
  return Array.from(projects).sort()
}

/**
 * Get all unique tags
 */
export async function getAllTags(): Promise<string[]> {
  const tasks = await db.tasks.filter(task => !task.isDeleted).toArray()
  const tags = new Set(tasks.flatMap(task => task.tags))
  return Array.from(tags).sort()
}

/**
 * Reorder tasks by updating their order property
 */
export async function reorderTasks(orderedIds: string[]): Promise<void> {
  const updates = orderedIds.map((id, index) => ({
    id,
    order: index,
  }))

  await db.transaction('rw', db.tasks, async () => {
    for (const { id, order } of updates) {
      const task = await db.tasks.get(id)
      if (task) {
        await db.tasks.put({ ...task, order, updatedAt: now() })
      }
    }
  })
}

/**
 * Get subtasks for a parent task
 */
export async function getSubtasks(parentId: string): Promise<Task[]> {
  return await listTasks({ parentId })
}

/**
 * Bulk create tasks (useful for import)
 */
export async function bulkCreateTasks(inputs: CreateTaskInput[]): Promise<Task[]> {
  const tasks = inputs.map((input, index) => ({
    id: uuidv4(),
    title: input.title,
    description: input.description || '',
    status: input.status || 'todo',
    priority: input.priority || 'medium',
    dueDate: input.dueDate || null,
    startDate: input.startDate || null,
    createdAt: now(),
    updatedAt: now(),
    tags: input.tags || [],
    project: input.project || null,
    estimateMinutes: input.estimateMinutes || null,
    actualMinutes: null,
    repeatRule: input.repeatRule || null,
    parentId: input.parentId || null,
    order: Date.now() + index,
    isPinned: input.isPinned || false,
    isDeleted: false,
  }))

  await db.tasks.bulkAdd(tasks)
  return tasks
}

/**
 * Export all tasks as JSON
 * FUTURE FEATURE: This will be used for export functionality
 */
export async function exportTasks(): Promise<Task[]> {
  return await db.tasks.toArray()
}

/**
 * Import tasks from JSON
 * FUTURE FEATURE: This will be used for import functionality
 */
export async function importTasks(tasks: Task[]): Promise<void> {
  await db.tasks.bulkPut(tasks)
}

/**
 * Clear all tasks (use with caution!)
 */
export async function clearAllTasks(): Promise<void> {
  await db.tasks.clear()
}

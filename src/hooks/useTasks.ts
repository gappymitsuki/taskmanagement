import { useLiveQuery } from 'dexie-react-hooks'
import { listTasks, getAllProjects, getAllTags, getSubtasks } from '../db/tasksDb'
import { TaskFilter } from '../types/task'

/**
 * Hook to fetch and subscribe to tasks with filtering
 */
export function useTasks(filter: TaskFilter = {}, searchQuery?: string) {
  const tasks = useLiveQuery(
    () => listTasks(filter, searchQuery),
    [JSON.stringify(filter), searchQuery]
  )

  return tasks ?? []
}

/**
 * Hook to fetch all projects
 */
export function useProjects() {
  const projects = useLiveQuery(() => getAllProjects(), [])
  return projects ?? []
}

/**
 * Hook to fetch all tags
 */
export function useTags() {
  const tags = useLiveQuery(() => getAllTags(), [])
  return tags ?? []
}

/**
 * Hook to fetch subtasks for a parent task
 */
export function useSubtasks(parentId: string | null) {
  const subtasks = useLiveQuery(
    () => (parentId ? getSubtasks(parentId) : Promise.resolve([])),
    [parentId]
  )

  return subtasks ?? []
}

/**
 * Hook to get task statistics
 */
export function useTaskStats() {
  const stats = useLiveQuery(async () => {
    const allTasks = await listTasks({ includeDeleted: false })
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return {
      total: allTasks.filter(t => t.status !== 'done' && t.status !== 'archived').length,
      completed: allTasks.filter(t => t.status === 'done').length,
      overdue: allTasks.filter(t => {
        if (t.status === 'done' || t.status === 'archived') return false
        if (!t.dueDate) return false
        const dueDate = new Date(t.dueDate)
        dueDate.setHours(0, 0, 0, 0)
        return dueDate < today
      }).length,
      dueToday: allTasks.filter(t => {
        if (t.status === 'done' || t.status === 'archived') return false
        if (!t.dueDate) return false
        const dueDate = new Date(t.dueDate)
        dueDate.setHours(0, 0, 0, 0)
        return dueDate.getTime() === today.getTime()
      }).length,
      highPriority: allTasks.filter(
        t =>
          (t.priority === 'urgent' || t.priority === 'high') &&
          t.status !== 'done' &&
          t.status !== 'archived'
      ).length,
    }
  }, [])

  return (
    stats ?? {
      total: 0,
      completed: 0,
      overdue: 0,
      dueToday: 0,
      highPriority: 0,
    }
  )
}

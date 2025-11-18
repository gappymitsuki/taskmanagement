export type TaskStatus = 'todo' | 'in_progress' | 'done' | 'archived'

export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low' | 'someday'

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null // ISO string
  startDate: string | null // ISO string
  createdAt: string // ISO string
  updatedAt: string // ISO string
  tags: string[]
  project: string | null
  estimateMinutes: number | null
  actualMinutes: number | null
  repeatRule: string | null // For future use: 'daily', 'weekly', 'monthly'
  parentId: string | null // For subtasks
  order: number // For manual ordering
  isPinned: boolean
  isDeleted: boolean // Soft delete
}

export interface CreateTaskInput {
  title: string
  description?: string
  status?: TaskStatus
  priority?: TaskPriority
  dueDate?: string | null
  startDate?: string | null
  tags?: string[]
  project?: string | null
  estimateMinutes?: number | null
  repeatRule?: string | null
  parentId?: string | null
  isPinned?: boolean
}

export interface UpdateTaskInput {
  title?: string
  description?: string
  status?: TaskStatus
  priority?: TaskPriority
  dueDate?: string | null
  startDate?: string | null
  tags?: string[]
  project?: string | null
  estimateMinutes?: number | null
  actualMinutes?: number | null
  repeatRule?: string | null
  parentId?: string | null
  order?: number
  isPinned?: boolean
  isDeleted?: boolean
}

export interface TaskFilter {
  statuses?: TaskStatus[]
  priorities?: TaskPriority[]
  project?: string | null
  tag?: string
  view?: 'today' | 'upcoming' | 'inbox' | 'overdue'
  includeDeleted?: boolean
  parentId?: string | null
}

export interface TaskStats {
  total: number
  completed: number
  overdue: number
  dueToday: number
  highPriority: number
}

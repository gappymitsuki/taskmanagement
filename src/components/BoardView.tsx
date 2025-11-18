import { useMemo } from 'react'
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useState } from 'react'
import { Task, TaskStatus, TaskFilter } from '../types/task'
import { useTasks } from '../hooks/useTasks'
import { updateTask, reorderTasks } from '../db/tasksDb'
import {
  getPriorityColorClass,
  getPriorityLabel,
  getStatusLabel,
} from '../utils/taskParser'
import { formatDate, getDateColorClass } from '../utils/dateHelpers'
import { GripVertical, Clock, Tag as TagIcon } from 'lucide-react'

interface BoardViewProps {
  filter: TaskFilter
  searchQuery: string
  onTaskClick: (task: Task) => void
}

interface BoardColumn {
  id: TaskStatus
  title: string
  tasks: Task[]
}

// Sortable task card component
function SortableTaskCard({ task, onClick }: { task: Task; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="mb-2">
      <div
        onClick={onClick}
        className="bg-white border border-gray-200 rounded-lg p-3 hover:shadow-md transition-shadow cursor-pointer group"
      >
        <div className="flex items-start gap-2">
          <div
            {...attributes}
            {...listeners}
            className="cursor-grab active:cursor-grabbing mt-1 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <GripVertical className="w-4 h-4 text-gray-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-medium text-gray-900 mb-1">{task.title}</h3>

            {task.description && (
              <p className="text-xs text-gray-600 line-clamp-2 mb-2">{task.description}</p>
            )}

            <div className="flex flex-wrap items-center gap-1">
              <span
                className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getPriorityColorClass(
                  task.priority
                )}`}
              >
                {getPriorityLabel(task.priority)}
              </span>

              {task.dueDate && (
                <span className={`text-xs ${getDateColorClass(task.dueDate)}`}>
                  {formatDate(task.dueDate)}
                </span>
              )}

              {task.estimateMinutes && (
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {task.estimateMinutes}m
                </span>
              )}

              {task.tags.length > 0 && (
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <TagIcon className="w-3 h-3" />
                  {task.tags.length}
                </span>
              )}

              {task.project && (
                <span className="text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                  {task.project}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function BoardView({ filter, searchQuery, onTaskClick }: BoardViewProps) {
  const [activeId, setActiveId] = useState<string | null>(null)

  // Get all tasks with the base filter
  const allTasks = useTasks(filter, searchQuery)

  // Group tasks by status
  const columns: BoardColumn[] = useMemo(() => {
    const statuses: TaskStatus[] = ['todo', 'in_progress', 'done', 'archived']

    return statuses.map((status) => ({
      id: status,
      title: getStatusLabel(status),
      tasks: allTasks.filter((task) => task.status === status),
    }))
  }, [allTasks])

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const activeTaskId = active.id as string
    const overId = over.id as string

    // Find the active task
    const activeTask = allTasks.find((t) => t.id === activeTaskId)
    if (!activeTask) return

    // Check if we're dropping over a column (status container)
    const overColumn = columns.find((col) => col.id === overId)

    if (overColumn) {
      // Dropped on a column - change status
      if (activeTask.status !== overColumn.id) {
        await updateTask(activeTaskId, { status: overColumn.id })
      }
      return
    }

    // Otherwise, we're dropping over another task
    const overTask = allTasks.find((t) => t.id === overId)
    if (!overTask) return

    // If same task, do nothing
    if (activeTaskId === overId) return

    // If different status, move to that column
    if (activeTask.status !== overTask.status) {
      await updateTask(activeTaskId, { status: overTask.status })
      return
    }

    // Same status - reorder within column
    const column = columns.find((col) => col.id === activeTask.status)
    if (!column) return

    const oldIndex = column.tasks.findIndex((t) => t.id === activeTaskId)
    const newIndex = column.tasks.findIndex((t) => t.id === overId)

    if (oldIndex === newIndex) return

    // Create new order
    const reorderedTasks = [...column.tasks]
    const [movedTask] = reorderedTasks.splice(oldIndex, 1)
    reorderedTasks.splice(newIndex, 0, movedTask)

    // Update order values
    const orderedIds = reorderedTasks.map((t) => t.id)
    await reorderTasks(orderedIds)
  }

  const activeTask = activeId ? allTasks.find((t) => t.id === activeId) : null

  return (
    <div className="flex-1 overflow-x-auto bg-gray-50 p-6">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-gray-900">Board</h2>
        <p className="text-gray-600">Drag tasks between columns to update their status</p>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="flex gap-4 h-[calc(100vh-200px)]">
          {columns.map((column) => (
            <div
              key={column.id}
              className="flex-1 min-w-[280px] bg-gray-100 rounded-lg p-4 flex flex-col"
            >
              {/* Column header */}
              <div className="mb-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">{column.title}</h3>
                  <span className="text-sm text-gray-500 bg-white px-2 py-0.5 rounded-full">
                    {column.tasks.length}
                  </span>
                </div>
              </div>

              {/* Droppable area */}
              <SortableContext
                items={column.tasks.map((t) => t.id)}
                strategy={verticalListSortingStrategy}
              >
                <div
                  className="flex-1 overflow-y-auto space-y-2"
                  id={column.id}
                  data-status={column.id}
                >
                  {column.tasks.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 text-sm">
                      No tasks
                    </div>
                  ) : (
                    column.tasks.map((task) => (
                      <SortableTaskCard
                        key={task.id}
                        task={task}
                        onClick={() => onTaskClick(task)}
                      />
                    ))
                  )}
                </div>
              </SortableContext>
            </div>
          ))}
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="bg-white border-2 border-primary-500 rounded-lg p-3 shadow-lg opacity-90 w-[280px]">
              <h3 className="text-sm font-medium text-gray-900">{activeTask.title}</h3>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  )
}

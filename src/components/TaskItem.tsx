import { Task } from '../types/task'
import { updateTask, getTask } from '../db/tasksDb'
import { formatDate, getDateColorClass } from '../utils/dateHelpers'
import { getPriorityColorClass, getPriorityLabel } from '../utils/taskParser'
import { createNextRecurringTask } from '../utils/recurrence'
import { CheckCircle2, Circle, Pin, Clock } from 'lucide-react'

interface TaskItemProps {
  task: Task
  onClick: () => void
}

export default function TaskItem({ task, onClick }: TaskItemProps) {
  const handleToggleComplete = async (e: React.MouseEvent) => {
    e.stopPropagation()

    const newStatus = task.status === 'done' ? 'todo' : 'done'

    // Update the task status
    await updateTask(task.id, { status: newStatus })

    // If marking as done and task has a repeat rule, create next instance
    if (newStatus === 'done' && task.repeatRule) {
      const updatedTask = await getTask(task.id)
      if (updatedTask) {
        await createNextRecurringTask(updatedTask)
      }
    }
  }

  const isDone = task.status === 'done'

  return (
    <div
      onClick={onClick}
      className={`group bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer ${
        isDone ? 'opacity-60' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={handleToggleComplete}
          className="mt-0.5 flex-shrink-0 focus:outline-none"
        >
          {isDone ? (
            <CheckCircle2 className="w-5 h-5 text-green-600" />
          ) : (
            <Circle className="w-5 h-5 text-gray-400 group-hover:text-gray-600" />
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              {/* Title */}
              <div className="flex items-center gap-2">
                {task.isPinned && <Pin className="w-4 h-4 text-primary-600 flex-shrink-0" />}
                <h3
                  className={`text-base font-medium ${
                    isDone ? 'line-through text-gray-500' : 'text-gray-900'
                  }`}
                >
                  {task.title}
                </h3>
              </div>

              {/* Description preview */}
              {task.description && (
                <p className="mt-1 text-sm text-gray-600 line-clamp-2">{task.description}</p>
              )}

              {/* Meta info */}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {/* Priority */}
                <span
                  className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium border ${getPriorityColorClass(
                    task.priority
                  )}`}
                >
                  {getPriorityLabel(task.priority)}
                </span>

                {/* Due date */}
                {task.dueDate && (
                  <span className={`text-xs ${getDateColorClass(task.dueDate)}`}>
                    {formatDate(task.dueDate)}
                  </span>
                )}

                {/* Project */}
                {task.project && (
                  <span className="text-xs text-gray-600 bg-gray-100 px-2 py-0.5 rounded">
                    {task.project}
                  </span>
                )}

                {/* Estimate */}
                {task.estimateMinutes && (
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {task.estimateMinutes}m
                  </span>
                )}

                {/* Tags */}
                {task.tags.map((tag) => (
                  <span key={tag} className="text-xs text-primary-600">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { Task, TaskStatus, TaskPriority } from '../types/task'
import { updateTask, deleteTask, getTask } from '../db/tasksDb'
import { useSubtasks } from '../hooks/useTasks'
import { useEscapeKey } from '../hooks/useKeyboardShortcuts'
import { useTaskTimer } from '../hooks/useTaskTimer'
import {
  X,
  Calendar,
  Tag,
  Folder,
  Clock,
  Pin,
  Trash2,
  Play,
  CheckCircle2,
  Timer,
  Repeat,
} from 'lucide-react'
import { formatDateLong, formatTimeEstimate } from '../utils/dateHelpers'
import {
  getPriorityLabel,
  getStatusLabel,
  parseTagsString,
} from '../utils/taskParser'
import { createNextRecurringTask, getRepeatRuleLabel } from '../utils/recurrence'

interface TaskDetailPanelProps {
  task: Task
  onClose: () => void
  onUpdate: (task: Task) => void
}

export default function TaskDetailPanel({ task, onClose, onUpdate }: TaskDetailPanelProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedTask, setEditedTask] = useState(task)
  const subtasks = useSubtasks(task.id)
  const { isRunning, elapsedDisplay, startTimer, stopTimer } = useTaskTimer(task.id)

  useEscapeKey(onClose)

  // Update editedTask when task prop changes (e.g., after timer updates actualMinutes)
  useEffect(() => {
    setEditedTask(task)
  }, [task])

  const handleSave = async () => {
    const updated = await updateTask(task.id, editedTask)
    if (updated) {
      onUpdate(updated)
      setIsEditing(false)
    }
  }

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this task?')) {
      await deleteTask(task.id)
      onClose()
    }
  }

  const handleStatusChange = async (status: TaskStatus) => {
    const updated = await updateTask(task.id, { status })
    if (updated) {
      onUpdate(updated)

      // If marking as done and task has a repeat rule, create next instance
      if (status === 'done' && updated.repeatRule) {
        const latestTask = await getTask(task.id)
        if (latestTask) {
          await createNextRecurringTask(latestTask)
        }
      }
    }
  }

  const handleTogglePin = async () => {
    const updated = await updateTask(task.id, { isPinned: !task.isPinned })
    if (updated) onUpdate(updated)
  }

  const handleToggleTimer = async () => {
    if (isRunning) {
      await stopTimer()
      // Refresh the task data to show updated actualMinutes
      const updatedTask = await getTask(task.id)
      if (updatedTask) {
        onUpdate(updatedTask)
      }
    } else {
      startTimer()
    }
  }

  return (
    <div className="w-96 bg-white border-l border-gray-200 overflow-y-auto flex-shrink-0">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Task Details</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handleTogglePin}
              className={`p-1 rounded hover:bg-gray-100 ${
                task.isPinned ? 'text-primary-600' : 'text-gray-400'
              }`}
              title={task.isPinned ? 'Unpin' : 'Pin'}
            >
              <Pin className="w-5 h-5" />
            </button>
            <button
              onClick={onClose}
              className="p-1 text-gray-400 hover:text-gray-600 rounded hover:bg-gray-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Title */}
        <div className="mb-4">
          {isEditing ? (
            <input
              type="text"
              value={editedTask.title}
              onChange={(e) => setEditedTask({ ...editedTask, title: e.target.value })}
              className="w-full text-xl font-semibold border-b-2 border-primary-500 focus:outline-none pb-1"
            />
          ) : (
            <h3 className="text-xl font-semibold text-gray-900">{task.title}</h3>
          )}
        </div>

        {/* Status buttons */}
        <div className="flex gap-2 mb-6">
          <button
            onClick={() => handleStatusChange('in_progress')}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
              task.status === 'in_progress'
                ? 'bg-blue-50 border-blue-300 text-blue-700'
                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Play className="w-4 h-4" />
            <span className="text-sm font-medium">In Progress</span>
          </button>
          <button
            onClick={() => handleStatusChange('done')}
            className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border transition-colors ${
              task.status === 'done'
                ? 'bg-green-50 border-green-300 text-green-700'
                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span className="text-sm font-medium">Done</span>
          </button>
        </div>

        {/* Description */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
          {isEditing ? (
            <textarea
              value={editedTask.description}
              onChange={(e) => setEditedTask({ ...editedTask, description: e.target.value })}
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          ) : (
            <p className="text-gray-600 whitespace-pre-wrap">
              {task.description || 'No description'}
            </p>
          )}
        </div>

        {/* Properties */}
        <div className="space-y-4 mb-6">
          {/* Status */}
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 text-gray-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <span className="text-sm text-gray-600 w-24">Status</span>
            {isEditing ? (
              <select
                value={editedTask.status}
                onChange={(e) =>
                  setEditedTask({ ...editedTask, status: e.target.value as TaskStatus })
                }
                className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value="todo">To Do</option>
                <option value="in_progress">In Progress</option>
                <option value="done">Done</option>
                <option value="archived">Archived</option>
              </select>
            ) : (
              <span className="text-sm font-medium">{getStatusLabel(task.status)}</span>
            )}
          </div>

          {/* Priority */}
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 text-gray-400">
              <Tag className="w-5 h-5" />
            </div>
            <span className="text-sm text-gray-600 w-24">Priority</span>
            {isEditing ? (
              <select
                value={editedTask.priority}
                onChange={(e) =>
                  setEditedTask({ ...editedTask, priority: e.target.value as TaskPriority })
                }
                className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
                <option value="someday">Someday</option>
              </select>
            ) : (
              <span className="text-sm font-medium">{getPriorityLabel(task.priority)}</span>
            )}
          </div>

          {/* Due Date */}
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5 text-gray-400" />
            <span className="text-sm text-gray-600 w-24">Due Date</span>
            {isEditing ? (
              <input
                type="date"
                value={editedTask.dueDate ? editedTask.dueDate.split('T')[0] : ''}
                onChange={(e) =>
                  setEditedTask({
                    ...editedTask,
                    dueDate: e.target.value ? new Date(e.target.value).toISOString() : null,
                  })
                }
                className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
              />
            ) : (
              <span className="text-sm">{formatDateLong(task.dueDate)}</span>
            )}
          </div>

          {/* Project */}
          <div className="flex items-center gap-3">
            <Folder className="w-5 h-5 text-gray-400" />
            <span className="text-sm text-gray-600 w-24">Project</span>
            {isEditing ? (
              <input
                type="text"
                value={editedTask.project || ''}
                onChange={(e) =>
                  setEditedTask({ ...editedTask, project: e.target.value || null })
                }
                className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                placeholder="Project name"
              />
            ) : (
              <span className="text-sm">{task.project || 'No project'}</span>
            )}
          </div>

          {/* Tags */}
          <div className="flex items-center gap-3">
            <Tag className="w-5 h-5 text-gray-400" />
            <span className="text-sm text-gray-600 w-24">Tags</span>
            {isEditing ? (
              <input
                type="text"
                value={editedTask.tags.join(', ')}
                onChange={(e) =>
                  setEditedTask({ ...editedTask, tags: parseTagsString(e.target.value) })
                }
                className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                placeholder="tag1, tag2"
              />
            ) : (
              <div className="flex-1 flex flex-wrap gap-1">
                {task.tags.length > 0 ? (
                  task.tags.map((tag) => (
                    <span key={tag} className="text-xs text-primary-600">
                      #{tag}
                    </span>
                  ))
                ) : (
                  <span className="text-sm text-gray-500">No tags</span>
                )}
              </div>
            )}
          </div>

          {/* Time Estimate */}
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-gray-400" />
            <span className="text-sm text-gray-600 w-24">Estimate</span>
            {isEditing ? (
              <input
                type="number"
                value={editedTask.estimateMinutes || ''}
                onChange={(e) =>
                  setEditedTask({
                    ...editedTask,
                    estimateMinutes: e.target.value ? parseInt(e.target.value) : null,
                  })
                }
                className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
                placeholder="Minutes"
              />
            ) : (
              <span className="text-sm">{formatTimeEstimate(task.estimateMinutes)}</span>
            )}
          </div>

          {/* Repeat Rule */}
          <div className="flex items-center gap-3">
            <Repeat className="w-5 h-5 text-gray-400" />
            <span className="text-sm text-gray-600 w-24">Repeat</span>
            {isEditing ? (
              <select
                value={editedTask.repeatRule || ''}
                onChange={(e) =>
                  setEditedTask({
                    ...editedTask,
                    repeatRule: e.target.value || null,
                  })
                }
                className="flex-1 border border-gray-300 rounded px-2 py-1 text-sm"
              >
                <option value="">No repeat</option>
                <option value="daily">Daily</option>
                <option value="weekly">Weekly</option>
                <option value="monthly">Monthly</option>
              </select>
            ) : (
              <span className="text-sm">{getRepeatRuleLabel(task.repeatRule)}</span>
            )}
          </div>

          {/* Actual Time (if tracked) */}
          {task.actualMinutes && (
            <div className="flex items-center gap-3">
              <Timer className="w-5 h-5 text-gray-400" />
              <span className="text-sm text-gray-600 w-24">Actual</span>
              <span className="text-sm font-medium">{formatTimeEstimate(task.actualMinutes)}</span>
            </div>
          )}
        </div>

        {/* Subtasks */}
        {subtasks.length > 0 && (
          <div className="mb-6">
            <h4 className="text-sm font-medium text-gray-700 mb-2">
              Subtasks ({subtasks.length})
            </h4>
            <div className="space-y-2">
              {subtasks.map((subtask) => (
                <div
                  key={subtask.id}
                  className="flex items-center gap-2 text-sm p-2 bg-gray-50 rounded"
                >
                  <CheckCircle2
                    className={`w-4 h-4 ${
                      subtask.status === 'done' ? 'text-green-600' : 'text-gray-400'
                    }`}
                  />
                  <span
                    className={subtask.status === 'done' ? 'line-through text-gray-500' : ''}
                  >
                    {subtask.title}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Time Tracking */}
        <div className="mb-6">
          <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-sm font-medium text-gray-700">Time Tracking</h4>
              {isRunning && (
                <span className="text-lg font-mono font-semibold text-primary-600">
                  {elapsedDisplay}
                </span>
              )}
            </div>
            <button
              onClick={handleToggleTimer}
              className={`w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                isRunning
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-primary-600 text-white hover:bg-primary-700'
              }`}
            >
              <Timer className="w-4 h-4" />
              <span className="text-sm font-medium">
                {isRunning ? 'Stop Timer' : 'Start Timer'}
              </span>
            </button>
            {task.actualMinutes && !isRunning && (
              <div className="mt-2 text-xs text-gray-600 text-center">
                Total tracked: {formatTimeEstimate(task.actualMinutes)}
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Save
              </button>
              <button
                onClick={() => {
                  setIsEditing(false)
                  setEditedTask(task)
                }}
                className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                onClick={() => setIsEditing(true)}
                className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                Edit
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>

        {/* Metadata */}
        <div className="mt-6 pt-6 border-t border-gray-200 text-xs text-gray-500 space-y-1">
          <p>Created: {new Date(task.createdAt).toLocaleString()}</p>
          <p>Updated: {new Date(task.updatedAt).toLocaleString()}</p>
          <p>ID: {task.id}</p>
        </div>
      </div>
    </div>
  )
}

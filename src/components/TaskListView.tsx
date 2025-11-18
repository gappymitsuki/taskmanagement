import { Plus } from 'lucide-react'
import { useTasks } from '../hooks/useTasks'
import { TaskFilter, Task } from '../types/task'
import TaskItem from './TaskItem'
import QuickAddInput from './QuickAddInput'
import { ViewType } from '../App'

interface TaskListViewProps {
  filter: TaskFilter
  searchQuery: string
  onTaskClick: (task: Task) => void
  currentView: ViewType
  selectedProject: string | null
  selectedTag: string | null
}

export default function TaskListView({
  filter,
  searchQuery,
  onTaskClick,
  currentView,
  selectedProject,
  selectedTag,
}: TaskListViewProps) {
  const tasks = useTasks(filter, searchQuery)
  const showQuickAdd = true

  const getViewTitle = () => {
    switch (currentView) {
      case 'today':
        return 'Today'
      case 'upcoming':
        return 'Upcoming'
      case 'inbox':
        return 'Inbox'
      case 'high-priority':
        return 'High Priority'
      case 'completed':
        return 'Completed'
      case 'project':
        return selectedProject || 'Project'
      case 'tag':
        return `#${selectedTag || 'tag'}`
      default:
        return 'Tasks'
    }
  }

  const getViewDescription = () => {
    switch (currentView) {
      case 'today':
        return 'Tasks due today or overdue'
      case 'upcoming':
        return 'Tasks due in the next 7 days'
      case 'inbox':
        return 'Tasks with no due date'
      case 'high-priority':
        return 'Urgent and high priority tasks'
      case 'completed':
        return 'Recently completed tasks'
      case 'project':
        return `Tasks in ${selectedProject}`
      case 'tag':
        return `Tasks tagged with ${selectedTag}`
      default:
        return ''
    }
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">{getViewTitle()}</h2>
          <p className="text-gray-600">{getViewDescription()}</p>
        </div>

        {/* Quick Add */}
        {showQuickAdd && (
          <div className="mb-6">
            <QuickAddInput
              initialProject={selectedProject}
              initialTag={selectedTag}
            />
            <p className="mt-2 text-xs text-gray-500">
              Try: "Buy milk !high @home #groceries #today"
            </p>
          </div>
        )}

        {/* Task List */}
        <div className="space-y-2">
          {tasks.length === 0 ? (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                <Plus className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
              <p className="text-gray-600 mb-4">
                {searchQuery
                  ? 'Try a different search query'
                  : 'Create your first task to get started'}
              </p>
            </div>
          ) : (
            tasks.map((task) => (
              <TaskItem key={task.id} task={task} onClick={() => onTaskClick(task)} />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

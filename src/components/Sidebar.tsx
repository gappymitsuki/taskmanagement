import {
  Calendar,
  Inbox,
  AlertCircle,
  CheckCircle2,
  Clock,
  Folder,
  Tag,
  CalendarDays,
  Columns,
} from 'lucide-react'
import { useProjects, useTags, useTaskStats } from '../hooks/useTasks'
import { ViewType } from '../App'

interface SidebarProps {
  currentView: ViewType
  selectedProject: string | null
  selectedTag: string | null
  onViewChange: (view: ViewType, project?: string, tag?: string) => void
}

export default function Sidebar({
  currentView,
  selectedProject,
  selectedTag,
  onViewChange,
}: SidebarProps) {
  const projects = useProjects()
  const tags = useTags()
  const stats = useTaskStats()

  const isActive = (view: ViewType, project?: string, tag?: string) => {
    if (view === 'project' && project) {
      return currentView === 'project' && selectedProject === project
    }
    if (view === 'tag' && tag) {
      return currentView === 'tag' && selectedTag === tag
    }
    return currentView === view
  }

  return (
    <aside className="w-64 bg-white border-r border-gray-200 overflow-y-auto">
      <div className="p-4 space-y-6">
        {/* Main Views */}
        <div>
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
            Views
          </h2>
          <nav className="space-y-1">
            <button
              onClick={() => onViewChange('today')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                isActive('today')
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Calendar className="w-5 h-5" />
              <span className="flex-1 text-left">Today</span>
              {stats.dueToday > 0 && (
                <span className="text-xs font-semibold bg-primary-100 text-primary-700 px-2 py-0.5 rounded-full">
                  {stats.dueToday}
                </span>
              )}
              <kbd className="text-xs text-gray-400">1</kbd>
            </button>

            <button
              onClick={() => onViewChange('upcoming')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                isActive('upcoming')
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Clock className="w-5 h-5" />
              <span className="flex-1 text-left">Upcoming</span>
              <kbd className="text-xs text-gray-400">2</kbd>
            </button>

            <button
              onClick={() => onViewChange('inbox')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                isActive('inbox')
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Inbox className="w-5 h-5" />
              <span className="flex-1 text-left">Inbox</span>
              <kbd className="text-xs text-gray-400">3</kbd>
            </button>

            <button
              onClick={() => onViewChange('high-priority')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                isActive('high-priority')
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <AlertCircle className="w-5 h-5" />
              <span className="flex-1 text-left">High Priority</span>
              {stats.highPriority > 0 && (
                <span className="text-xs font-semibold bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full">
                  {stats.highPriority}
                </span>
              )}
            </button>

            <button
              onClick={() => onViewChange('completed')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                isActive('completed')
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <CheckCircle2 className="w-5 h-5" />
              <span className="flex-1 text-left">Completed</span>
              <span className="text-xs text-gray-400">{stats.completed}</span>
            </button>

            <button
              onClick={() => onViewChange('board')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                isActive('board')
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Columns className="w-5 h-5" />
              <span className="flex-1 text-left">Board</span>
            </button>

            <button
              onClick={() => onViewChange('calendar')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                isActive('calendar')
                  ? 'bg-primary-50 text-primary-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <CalendarDays className="w-5 h-5" />
              <span className="flex-1 text-left">Schedule</span>
            </button>
          </nav>
        </div>

        {/* Projects */}
        {projects.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Folder className="w-4 h-4" />
              Projects
            </h2>
            <nav className="space-y-1">
              {projects.map((project) => (
                <button
                  key={project}
                  onClick={() => onViewChange('project', project)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm ${
                    isActive('project', project)
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-primary-500"></span>
                  <span className="flex-1 text-left truncate">{project}</span>
                </button>
              ))}
            </nav>
          </div>
        )}

        {/* Tags */}
        {tags.length > 0 && (
          <div>
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Tags
            </h2>
            <nav className="space-y-1">
              {tags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => onViewChange('tag', undefined, tag)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors text-sm ${
                    isActive('tag', undefined, tag)
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <span className="text-gray-400">#</span>
                  <span className="flex-1 text-left truncate">{tag}</span>
                </button>
              ))}
            </nav>
          </div>
        )}
      </div>
    </aside>
  )
}

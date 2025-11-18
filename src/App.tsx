import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import TaskListView from './components/TaskListView'
import CalendarView from './components/CalendarView'
import TaskDetailPanel from './components/TaskDetailPanel'
import NewTaskModal from './components/NewTaskModal'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { Task, TaskFilter } from './types/task'

export type ViewType = 'today' | 'upcoming' | 'inbox' | 'high-priority' | 'completed' | 'project' | 'tag' | 'calendar'

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('today')
  const [filter, setFilter] = useState<TaskFilter>({})
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [selectedTag, setSelectedTag] = useState<string | null>(null)

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onNewTask: () => setIsNewTaskModalOpen(true),
    onViewToday: () => handleViewChange('today'),
    onViewUpcoming: () => handleViewChange('upcoming'),
    onViewInbox: () => handleViewChange('inbox'),
  })

  const handleViewChange = (view: ViewType, project?: string, tag?: string) => {
    setCurrentView(view)
    setSelectedProject(project || null)
    setSelectedTag(tag || null)
    setSelectedTask(null)

    // Update filter based on view
    const newFilter: TaskFilter = {}

    switch (view) {
      case 'today':
        newFilter.view = 'today'
        break
      case 'upcoming':
        newFilter.view = 'upcoming'
        break
      case 'inbox':
        newFilter.view = 'inbox'
        break
      case 'high-priority':
        newFilter.priorities = ['urgent', 'high']
        break
      case 'completed':
        newFilter.statuses = ['done']
        break
      case 'project':
        if (project) newFilter.project = project
        break
      case 'tag':
        if (tag) newFilter.tag = tag
        break
    }

    setFilter(newFilter)
  }

  return (
    <div className="h-screen flex flex-col overflow-hidden bg-gray-50">
      {/* Header */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <Sidebar
          currentView={currentView}
          selectedProject={selectedProject}
          selectedTag={selectedTag}
          onViewChange={handleViewChange}
        />

        {/* Main Content */}
        <main className="flex-1 overflow-hidden flex">
          {currentView === 'calendar' ? (
            <CalendarView
              onTaskClick={setSelectedTask}
              searchQuery={searchQuery}
            />
          ) : (
            <TaskListView
              filter={filter}
              searchQuery={searchQuery}
              onTaskClick={setSelectedTask}
              currentView={currentView}
              selectedProject={selectedProject}
              selectedTag={selectedTag}
            />
          )}

          {/* Detail Panel */}
          {selectedTask && (
            <TaskDetailPanel
              task={selectedTask}
              onClose={() => setSelectedTask(null)}
              onUpdate={(updatedTask) => setSelectedTask(updatedTask)}
            />
          )}
        </main>
      </div>

      {/* New Task Modal */}
      {isNewTaskModalOpen && (
        <NewTaskModal
          onClose={() => setIsNewTaskModalOpen(false)}
          initialProject={selectedProject}
          initialTag={selectedTag}
        />
      )}
    </div>
  )
}

export default App

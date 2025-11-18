import { useState, useRef } from 'react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import TaskListView from './components/TaskListView'
import CalendarView from './components/CalendarView'
import BoardView from './components/BoardView'
import TaskDetailPanel from './components/TaskDetailPanel'
import NewTaskModal from './components/NewTaskModal'
import DataManagementModal from './components/DataManagementModal'
import CommandPalette from './components/CommandPalette'
import HelpOverlay from './components/HelpOverlay'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts'
import { useDarkMode } from './hooks/useDarkMode'
import { Task, TaskFilter } from './types/task'

export type ViewType = 'today' | 'upcoming' | 'inbox' | 'high-priority' | 'completed' | 'project' | 'tag' | 'calendar' | 'board'

function App() {
  const [currentView, setCurrentView] = useState<ViewType>('today')
  const [filter, setFilter] = useState<TaskFilter>({})
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false)
  const [isDataManagementOpen, setIsDataManagementOpen] = useState(false)
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false)
  const [isHelpOpen, setIsHelpOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<string | null>(null)
  const [selectedTag, setSelectedTag] = useState<string | null>(null)

  const searchInputRef = useRef<HTMLInputElement>(null)
  const { isDark, toggleDarkMode } = useDarkMode()

  // Keyboard shortcuts
  useKeyboardShortcuts({
    onNewTask: () => setIsNewTaskModalOpen(true),
    onViewToday: () => handleViewChange('today'),
    onViewUpcoming: () => handleViewChange('upcoming'),
    onViewInbox: () => handleViewChange('inbox'),
    onCommandPalette: () => setIsCommandPaletteOpen(true),
    onHelp: () => setIsHelpOpen(true),
    onSearch: () => searchInputRef.current?.focus(),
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
    <div className="h-screen flex flex-col overflow-hidden bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSettingsClick={() => setIsDataManagementOpen(true)}
        searchInputRef={searchInputRef}
        isDark={isDark}
        onToggleDarkMode={toggleDarkMode}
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
          ) : currentView === 'board' ? (
            <BoardView
              filter={filter}
              searchQuery={searchQuery}
              onTaskClick={setSelectedTask}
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

      {/* Data Management Modal */}
      {isDataManagementOpen && (
        <DataManagementModal onClose={() => setIsDataManagementOpen(false)} />
      )}

      {/* Command Palette */}
      {isCommandPaletteOpen && (
        <CommandPalette
          onClose={() => setIsCommandPaletteOpen(false)}
          onNavigate={handleViewChange}
          onNewTask={() => setIsNewTaskModalOpen(true)}
          onFocusSearch={() => searchInputRef.current?.focus()}
          onOpenDataManagement={() => setIsDataManagementOpen(true)}
        />
      )}

      {/* Help Overlay */}
      {isHelpOpen && <HelpOverlay onClose={() => setIsHelpOpen(false)} />}
    </div>
  )
}

export default App

import { useState, useEffect, useRef } from 'react'
import { Search, ArrowRight } from 'lucide-react'
import { useEscapeKey } from '../hooks/useKeyboardShortcuts'
import { ViewType } from '../App'

interface Command {
  id: string
  label: string
  action: () => void
  keywords: string[]
}

interface CommandPaletteProps {
  onClose: () => void
  onNavigate: (view: ViewType) => void
  onNewTask: () => void
  onFocusSearch: () => void
  onOpenDataManagement: () => void
}

export default function CommandPalette({
  onClose,
  onNavigate,
  onNewTask,
  onFocusSearch,
  onOpenDataManagement,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEscapeKey(onClose)

  // Define all available commands
  const commands: Command[] = [
    {
      id: 'new-task',
      label: 'New Task',
      action: () => {
        onClose()
        onNewTask()
      },
      keywords: ['new', 'create', 'add', 'task'],
    },
    {
      id: 'go-today',
      label: 'Go to Today',
      action: () => {
        onClose()
        onNavigate('today')
      },
      keywords: ['today', 'go', 'view'],
    },
    {
      id: 'go-upcoming',
      label: 'Go to Upcoming',
      action: () => {
        onClose()
        onNavigate('upcoming')
      },
      keywords: ['upcoming', 'next', 'future', 'go', 'view'],
    },
    {
      id: 'go-inbox',
      label: 'Go to Inbox',
      action: () => {
        onClose()
        onNavigate('inbox')
      },
      keywords: ['inbox', 'unsorted', 'go', 'view'],
    },
    {
      id: 'go-board',
      label: 'Go to Board',
      action: () => {
        onClose()
        onNavigate('board')
      },
      keywords: ['board', 'kanban', 'columns', 'go', 'view'],
    },
    {
      id: 'go-calendar',
      label: 'Go to Schedule',
      action: () => {
        onClose()
        onNavigate('calendar')
      },
      keywords: ['calendar', 'schedule', 'week', 'go', 'view'],
    },
    {
      id: 'go-high-priority',
      label: 'Go to High Priority',
      action: () => {
        onClose()
        onNavigate('high-priority')
      },
      keywords: ['priority', 'important', 'urgent', 'go', 'view'],
    },
    {
      id: 'go-completed',
      label: 'Go to Completed',
      action: () => {
        onClose()
        onNavigate('completed')
      },
      keywords: ['completed', 'done', 'finished', 'go', 'view'],
    },
    {
      id: 'focus-search',
      label: 'Focus Search',
      action: () => {
        onClose()
        onFocusSearch()
      },
      keywords: ['search', 'find', 'filter', 'focus'],
    },
    {
      id: 'data-management',
      label: 'Data Management',
      action: () => {
        onClose()
        onOpenDataManagement()
      },
      keywords: ['data', 'export', 'import', 'backup', 'settings'],
    },
  ]

  // Filter commands based on query
  const filteredCommands = query.trim()
    ? commands.filter((cmd) => {
        const searchTerm = query.toLowerCase()
        return (
          cmd.label.toLowerCase().includes(searchTerm) ||
          cmd.keywords.some((keyword) => keyword.includes(searchTerm))
        )
      })
    : commands

  // Reset selected index when filtered commands change
  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev + 1) % filteredCommands.length)
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length)
      } else if (e.key === 'Enter') {
        e.preventDefault()
        if (filteredCommands[selectedIndex]) {
          filteredCommands[selectedIndex].action()
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [filteredCommands, selectedIndex])

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-50 p-4 pt-20">
      <div className="bg-white rounded-lg shadow-2xl max-w-2xl w-full overflow-hidden">
        {/* Search Input */}
        <div className="flex items-center gap-3 p-4 border-b border-gray-200">
          <Search className="w-5 h-5 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command or search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 text-lg outline-none"
          />
          <kbd className="px-2 py-1 text-xs font-semibold text-gray-600 bg-gray-100 border border-gray-300 rounded">
            ESC
          </kbd>
        </div>

        {/* Commands List */}
        <div className="max-h-96 overflow-y-auto">
          {filteredCommands.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <p>No commands found</p>
              <p className="text-sm mt-1">Try a different search term</p>
            </div>
          ) : (
            <div className="py-2">
              {filteredCommands.map((command, index) => (
                <button
                  key={command.id}
                  onClick={command.action}
                  className={`w-full flex items-center justify-between px-4 py-3 transition-colors ${
                    index === selectedIndex
                      ? 'bg-primary-50 text-primary-700'
                      : 'hover:bg-gray-50 text-gray-700'
                  }`}
                >
                  <span className="font-medium">{command.label}</span>
                  <ArrowRight className="w-4 h-4 text-gray-400" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded">↑</kbd>
              <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded">↓</kbd>
              Navigate
            </span>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded">↵</kbd>
              Select
            </span>
          </div>
          <span>
            <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded">⌘K</kbd> to
            open
          </span>
        </div>
      </div>
    </div>
  )
}

import React from 'react'
import { X, Keyboard } from 'lucide-react'
import { useEscapeKey } from '../hooks/useKeyboardShortcuts'

interface HelpOverlayProps {
  onClose: () => void
}

interface ShortcutGroup {
  title: string
  shortcuts: Array<{
    keys: string[]
    description: string
  }>
}

export default function HelpOverlay({ onClose }: HelpOverlayProps) {
  useEscapeKey(onClose)

  const shortcutGroups: ShortcutGroup[] = [
    {
      title: 'General',
      shortcuts: [
        { keys: ['⌘', 'K'], description: 'Open command palette' },
        { keys: ['Shift', '/'], description: 'Show keyboard shortcuts' },
        { keys: ['N'], description: 'Create new task' },
        { keys: ['/'], description: 'Focus search' },
        { keys: ['ESC'], description: 'Close modal or panel' },
      ],
    },
    {
      title: 'Navigation',
      shortcuts: [
        { keys: ['1'], description: 'Go to Today view' },
        { keys: ['2'], description: 'Go to Upcoming view' },
        { keys: ['3'], description: 'Go to Inbox view' },
      ],
    },
    {
      title: 'Quick Add Syntax',
      shortcuts: [
        { keys: ['!urgent'], description: 'Set priority (urgent/high/medium/low/someday)' },
        { keys: ['@project'], description: 'Assign to project' },
        { keys: ['#tag'], description: 'Add tags' },
        { keys: ['#today'], description: 'Set due date to today' },
        { keys: ['#tomorrow'], description: 'Set due date to tomorrow' },
      ],
    },
    {
      title: 'Task Actions',
      shortcuts: [
        { keys: ['⌘', 'Enter'], description: 'Submit quick add' },
        { keys: ['Click'], description: 'View task details' },
        { keys: ['Checkbox'], description: 'Toggle task completion' },
      ],
    },
    {
      title: 'Board View',
      shortcuts: [
        { keys: ['Drag'], description: 'Move task between columns' },
        { keys: ['Drag'], description: 'Reorder tasks within column' },
      ],
    },
  ]

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Keyboard className="w-6 h-6 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900">Keyboard Shortcuts</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid md:grid-cols-2 gap-6">
            {shortcutGroups.map((group) => (
              <div key={group.title}>
                <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-3">
                  {group.title}
                </h3>
                <div className="space-y-2">
                  {group.shortcuts.map((shortcut, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0"
                    >
                      <span className="text-sm text-gray-600">{shortcut.description}</span>
                      <div className="flex items-center gap-1">
                        {shortcut.keys.map((key, keyIndex) => (
                          <React.Fragment key={keyIndex}>
                            {keyIndex > 0 && (
                              <span className="text-gray-400 text-xs mx-0.5">
                                {key === 'Enter' || key === 'K' ? '+' : ''}
                              </span>
                            )}
                            <kbd className="px-2 py-1 text-xs font-semibold text-gray-700 bg-gray-100 border border-gray-300 rounded min-w-[24px] text-center">
                              {key}
                            </kbd>
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Tips Section */}
          <div className="mt-8 p-4 bg-primary-50 border border-primary-200 rounded-lg">
            <h3 className="font-semibold text-primary-900 mb-2">Pro Tips</h3>
            <ul className="space-y-1 text-sm text-primary-800">
              <li>• Use the command palette (⌘K) to quickly access any feature</li>
              <li>• Combine quick add syntax for faster task creation</li>
              <li>• Pin important tasks to keep them at the top</li>
              <li>• Use the Board view to visualize your workflow</li>
              <li>• Set recurring tasks for daily/weekly/monthly routines</li>
              <li>• Track time with the built-in timer in task details</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 text-center text-sm text-gray-600">
          Press <kbd className="px-2 py-1 text-xs font-semibold bg-white border border-gray-300 rounded">ESC</kbd> or{' '}
          <kbd className="px-2 py-1 text-xs font-semibold bg-white border border-gray-300 rounded">?</kbd> to close
        </div>
      </div>
    </div>
  )
}

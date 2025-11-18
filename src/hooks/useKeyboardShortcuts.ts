import { useEffect } from 'react'

interface KeyboardShortcutHandlers {
  onNewTask?: () => void
  onSearch?: () => void
  onViewToday?: () => void
  onViewUpcoming?: () => void
  onViewInbox?: () => void
  onCommandPalette?: () => void
  onHelp?: () => void
}

/**
 * Hook to register global keyboard shortcuts
 */
export function useKeyboardShortcuts(handlers: KeyboardShortcutHandlers) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if user is typing in an input/textarea
      const target = event.target as HTMLElement
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        // Allow Cmd+Enter or Ctrl+Enter in inputs
        if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
          // This will be handled by the input component itself
          return
        }
        return
      }

      // Command Palette: Cmd/Ctrl+K
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault()
        handlers.onCommandPalette?.()
        return
      }

      // Help: Shift+?
      if (event.shiftKey && event.key === '?') {
        event.preventDefault()
        handlers.onHelp?.()
        return
      }

      // New task: N
      if (event.key === 'n' && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault()
        handlers.onNewTask?.()
        return
      }

      // Search: /
      if (event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault()
        handlers.onSearch?.()
        return
      }

      // View shortcuts: 1, 2, 3
      if (!event.metaKey && !event.ctrlKey && !event.altKey) {
        if (event.key === '1') {
          event.preventDefault()
          handlers.onViewToday?.()
          return
        }
        if (event.key === '2') {
          event.preventDefault()
          handlers.onViewUpcoming?.()
          return
        }
        if (event.key === '3') {
          event.preventDefault()
          handlers.onViewInbox?.()
          return
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handlers])
}

/**
 * Hook to handle Escape key
 */
export function useEscapeKey(handler: () => void) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handler()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handler])
}

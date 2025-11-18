import { useState, KeyboardEvent } from 'react'
import { Plus } from 'lucide-react'
import { createTask } from '../db/tasksDb'
import { parseQuickAddTask } from '../utils/taskParser'

interface QuickAddInputProps {
  initialProject?: string | null
  initialTag?: string | null
}

export default function QuickAddInput({ initialProject, initialTag }: QuickAddInputProps) {
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async () => {
    if (!input.trim()) return

    setIsLoading(true)
    try {
      const parsed = parseQuickAddTask(input)

      await createTask({
        title: parsed.title,
        priority: parsed.priority,
        tags: [
          ...(parsed.tags || []),
          ...(initialTag && !parsed.tags?.includes(initialTag) ? [initialTag] : []),
        ],
        dueDate: parsed.dueDate,
        project: parsed.project || initialProject || null,
      })

      setInput('')
    } catch (error) {
      console.error('Failed to create task:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div className="relative">
      <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
        <Plus className="w-5 h-5 text-gray-400" />
      </div>
      <input
        type="text"
        placeholder="Quick add task... (⌘+Enter to create)"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        disabled={isLoading}
        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
      />
    </div>
  )
}

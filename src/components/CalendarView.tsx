import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useTasks } from '../hooks/useTasks'
import { Task } from '../types/task'
import {
  startOfWeek,
  addDays,
  format,
  parseISO,
  addWeeks,
  subWeeks,
  isToday,
} from 'date-fns'
import { getPriorityColorClass } from '../utils/taskParser'

interface CalendarViewProps {
  onTaskClick: (task: Task) => void
  searchQuery: string
}

export default function CalendarView({ onTaskClick, searchQuery }: CalendarViewProps) {
  const [currentWeekStart, setCurrentWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }))

  // Get all tasks that are not deleted and not archived
  const tasks = useTasks({ includeDeleted: false }, searchQuery)

  // Generate array of 7 days for the current week
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => addDays(currentWeekStart, i))
  }, [currentWeekStart])

  // Group tasks by date
  const tasksByDate = useMemo(() => {
    const grouped = new Map<string, Task[]>()

    weekDays.forEach((day) => {
      const dateKey = format(day, 'yyyy-MM-dd')
      grouped.set(dateKey, [])
    })

    tasks.forEach((task) => {
      if (task.dueDate && task.status !== 'archived') {
        const dueDate = parseISO(task.dueDate)
        const dateKey = format(dueDate, 'yyyy-MM-dd')

        // Only add if it's within the current week
        if (grouped.has(dateKey)) {
          grouped.get(dateKey)!.push(task)
        }
      }
    })

    return grouped
  }, [tasks, weekDays])

  const goToPreviousWeek = () => {
    setCurrentWeekStart(subWeeks(currentWeekStart, 1))
  }

  const goToNextWeek = () => {
    setCurrentWeekStart(addWeeks(currentWeekStart, 1))
  }

  const goToToday = () => {
    setCurrentWeekStart(startOfWeek(new Date(), { weekStartsOn: 1 }))
  }

  return (
    <div className="flex-1 overflow-y-auto bg-gray-50">
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Schedule</h2>
            <p className="text-gray-600 mt-1">
              Week of {format(currentWeekStart, 'MMM d, yyyy')}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={goToPreviousWeek}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={goToToday}
              className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 transition-colors text-sm font-medium"
            >
              Today
            </button>
            <button
              onClick={goToNextWeek}
              className="p-2 rounded-lg border border-gray-300 hover:bg-gray-100 transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-4">
          {weekDays.map((day) => {
            const dateKey = format(day, 'yyyy-MM-dd')
            const dayTasks = tasksByDate.get(dateKey) || []
            const isTodayDay = isToday(day)

            return (
              <div key={dateKey} className="min-h-[300px]">
                {/* Day Header */}
                <div
                  className={`text-center mb-3 pb-2 border-b-2 ${
                    isTodayDay ? 'border-primary-500' : 'border-gray-200'
                  }`}
                >
                  <div
                    className={`text-sm font-medium ${
                      isTodayDay ? 'text-primary-600' : 'text-gray-600'
                    }`}
                  >
                    {format(day, 'EEE')}
                  </div>
                  <div
                    className={`text-2xl font-bold mt-1 ${
                      isTodayDay ? 'text-primary-600' : 'text-gray-900'
                    }`}
                  >
                    {format(day, 'd')}
                  </div>
                </div>

                {/* Tasks for this day */}
                <div className="space-y-2">
                  {dayTasks.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 text-sm">No tasks</div>
                  ) : (
                    dayTasks.map((task) => (
                      <button
                        key={task.id}
                        onClick={() => onTaskClick(task)}
                        className={`w-full text-left p-3 rounded-lg border transition-all hover:shadow-md ${
                          task.status === 'done'
                            ? 'bg-green-50 border-green-200 opacity-70'
                            : 'bg-white border-gray-200'
                        }`}
                      >
                        <div
                          className={`text-sm font-medium mb-1 ${
                            task.status === 'done'
                              ? 'line-through text-gray-500'
                              : 'text-gray-900'
                          }`}
                        >
                          {task.title}
                        </div>
                        <div className="flex items-center gap-1">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-xs ${getPriorityColorClass(
                              task.priority
                            )}`}
                          >
                            {task.priority}
                          </span>
                          {task.estimateMinutes && (
                            <span className="text-xs text-gray-500">
                              {task.estimateMinutes}m
                            </span>
                          )}
                        </div>
                        {task.project && (
                          <div className="mt-1 text-xs text-gray-600">{task.project}</div>
                        )}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

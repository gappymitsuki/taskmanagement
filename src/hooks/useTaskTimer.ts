import { useState, useEffect, useCallback } from 'react'
import { updateTask, getTask } from '../db/tasksDb'

interface TimerState {
  taskId: string
  startTime: number // timestamp in milliseconds
}

const TIMER_STORAGE_KEY = 'taskforge-active-timer'

/**
 * Custom hook for managing task time tracking
 *
 * Features:
 * - Start/stop timer for a task
 * - Only one timer can be active at a time
 * - Timer persists across page refreshes via localStorage
 * - Elapsed time updates every second
 * - On stop, adds elapsed time to task's actualMinutes
 */
export function useTaskTimer(taskId: string) {
  const [isRunning, setIsRunning] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [startTime, setStartTime] = useState<number | null>(null)

  // Load active timer from localStorage on mount
  useEffect(() => {
    const storedTimer = localStorage.getItem(TIMER_STORAGE_KEY)
    if (storedTimer) {
      try {
        const timer: TimerState = JSON.parse(storedTimer)
        if (timer.taskId === taskId) {
          setIsRunning(true)
          setStartTime(timer.startTime)
          // Calculate elapsed time since start
          const now = Date.now()
          const elapsed = Math.floor((now - timer.startTime) / 1000)
          setElapsedSeconds(elapsed)
        }
      } catch (error) {
        console.error('Failed to load timer from storage:', error)
      }
    }
  }, [taskId])

  // Update elapsed time every second when running
  useEffect(() => {
    if (!isRunning || !startTime) return

    const interval = setInterval(() => {
      const now = Date.now()
      const elapsed = Math.floor((now - startTime) / 1000)
      setElapsedSeconds(elapsed)
    }, 1000)

    return () => clearInterval(interval)
  }, [isRunning, startTime])

  /**
   * Start the timer for this task
   * If another task's timer is running, it will be stopped first
   */
  const startTimer = useCallback(() => {
    // Stop any existing timer
    const existingTimer = localStorage.getItem(TIMER_STORAGE_KEY)
    if (existingTimer) {
      try {
        const timer: TimerState = JSON.parse(existingTimer)
        if (timer.taskId !== taskId) {
          // Stop the other task's timer
          stopOtherTimer(timer)
        }
      } catch (error) {
        console.error('Failed to stop existing timer:', error)
      }
    }

    // Start new timer
    const now = Date.now()
    const timer: TimerState = {
      taskId,
      startTime: now,
    }

    localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(timer))
    setIsRunning(true)
    setStartTime(now)
    setElapsedSeconds(0)
  }, [taskId])

  /**
   * Stop the timer and update the task's actualMinutes
   */
  const stopTimer = useCallback(async () => {
    if (!isRunning || !startTime) return

    // Calculate total elapsed minutes (rounded up)
    const now = Date.now()
    const elapsedMs = now - startTime
    const elapsedMinutes = Math.ceil(elapsedMs / 60000)

    // Update the task with the elapsed time
    const task = await getTask(taskId)
    if (task) {
      const currentActualMinutes = task.actualMinutes || 0
      await updateTask(taskId, {
        actualMinutes: currentActualMinutes + elapsedMinutes,
      })
    }

    // Clear timer state
    localStorage.removeItem(TIMER_STORAGE_KEY)
    setIsRunning(false)
    setStartTime(null)
    setElapsedSeconds(0)
  }, [taskId, isRunning, startTime])

  /**
   * Format elapsed seconds as HH:MM:SS
   */
  const formatElapsedTime = useCallback((seconds: number): string => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }, [])

  return {
    isRunning,
    elapsedSeconds,
    elapsedDisplay: formatElapsedTime(elapsedSeconds),
    startTimer,
    stopTimer,
  }
}

/**
 * Helper function to stop another task's timer
 */
async function stopOtherTimer(timer: TimerState) {
  const { taskId, startTime } = timer

  // Calculate elapsed time
  const now = Date.now()
  const elapsedMs = now - startTime
  const elapsedMinutes = Math.ceil(elapsedMs / 60000)

  // Update the other task
  const task = await getTask(taskId)
  if (task) {
    const currentActualMinutes = task.actualMinutes || 0
    await updateTask(taskId, {
      actualMinutes: currentActualMinutes + elapsedMinutes,
    })
  }
}

/**
 * Hook to check if any timer is currently running (for global state)
 */
export function useHasActiveTimer(): boolean {
  const [hasActiveTimer, setHasActiveTimer] = useState(false)

  useEffect(() => {
    const checkTimer = () => {
      const timer = localStorage.getItem(TIMER_STORAGE_KEY)
      setHasActiveTimer(!!timer)
    }

    // Check initially
    checkTimer()

    // Check periodically (in case another tab/window changes it)
    const interval = setInterval(checkTimer, 1000)

    // Listen for storage events from other tabs
    window.addEventListener('storage', checkTimer)

    return () => {
      clearInterval(interval)
      window.removeEventListener('storage', checkTimer)
    }
  }, [])

  return hasActiveTimer
}

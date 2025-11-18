import { Task } from '../types/task'
import { exportTasks, importTasks, clearAllTasks } from './tasksDb'
import { format } from 'date-fns'

/**
 * Export format for TaskForge data
 *
 * This JSON structure contains:
 * - version: Schema version for future compatibility
 * - exportDate: When the export was created
 * - taskCount: Number of tasks exported
 * - tasks: Array of all task objects
 */
export interface TaskForgeExport {
  version: string
  exportDate: string
  taskCount: number
  tasks: Task[]
}

/**
 * Export all tasks to a JSON file
 *
 * Creates a downloadable JSON file containing all tasks from the database.
 * The filename includes the current date for easy identification.
 *
 * @returns Promise that resolves when the download is triggered
 */
export async function exportAllTasksToFile(): Promise<void> {
  try {
    // Get all tasks from the database
    const tasks = await exportTasks()

    // Create export object
    const exportData: TaskForgeExport = {
      version: '1.0',
      exportDate: new Date().toISOString(),
      taskCount: tasks.length,
      tasks,
    }

    // Convert to JSON string
    const jsonString = JSON.stringify(exportData, null, 2)

    // Create a Blob from the JSON
    const blob = new Blob([jsonString], { type: 'application/json' })

    // Create download link
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url

    // Generate filename with current date
    const dateStr = format(new Date(), 'yyyyMMdd-HHmmss')
    link.download = `taskforge-export-${dateStr}.json`

    // Trigger download
    document.body.appendChild(link)
    link.click()

    // Cleanup
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  } catch (error) {
    console.error('Failed to export tasks:', error)
    throw new Error('Failed to export tasks. Please try again.')
  }
}

/**
 * Import tasks from a JSON file
 *
 * @param file The JSON file to import
 * @param mode 'replace' will delete all existing tasks, 'merge' will add/update tasks
 * @returns Object containing success status, imported count, and any error message
 */
export async function importTasksFromFile(
  file: File,
  mode: 'replace' | 'merge'
): Promise<{ success: boolean; importedCount: number; error?: string }> {
  try {
    // Read file as text
    const text = await file.text()

    // Parse JSON
    let exportData: TaskForgeExport
    try {
      exportData = JSON.parse(text)
    } catch (parseError) {
      return {
        success: false,
        importedCount: 0,
        error: 'Invalid JSON file. Please select a valid TaskForge export file.',
      }
    }

    // Validate export format
    if (!exportData.version || !exportData.tasks || !Array.isArray(exportData.tasks)) {
      return {
        success: false,
        importedCount: 0,
        error: 'Invalid TaskForge export format. Please select a valid export file.',
      }
    }

    // Validate task structure (basic check)
    for (const task of exportData.tasks) {
      if (!task.id || !task.title || !task.status || !task.priority) {
        return {
          success: false,
          importedCount: 0,
          error: 'Invalid task data in export file. Some required fields are missing.',
        }
      }
    }

    // Perform import based on mode
    if (mode === 'replace') {
      // Clear all existing tasks
      await clearAllTasks()
    }

    // Import tasks
    await importTasks(exportData.tasks)

    return {
      success: true,
      importedCount: exportData.tasks.length,
    }
  } catch (error) {
    console.error('Failed to import tasks:', error)
    return {
      success: false,
      importedCount: 0,
      error: error instanceof Error ? error.message : 'Failed to import tasks. Please try again.',
    }
  }
}

/**
 * Get import preview information from a file
 *
 * Reads the file and returns summary information without actually importing.
 * Useful for showing a confirmation dialog before import.
 *
 * @param file The JSON file to preview
 * @returns Preview information or error
 */
export async function getImportPreview(
  file: File
): Promise<
  | { success: true; taskCount: number; exportDate: string; version: string }
  | { success: false; error: string }
> {
  try {
    const text = await file.text()
    const exportData: TaskForgeExport = JSON.parse(text)

    if (!exportData.version || !exportData.tasks) {
      return {
        success: false,
        error: 'Invalid TaskForge export format.',
      }
    }

    return {
      success: true,
      taskCount: exportData.tasks.length,
      exportDate: exportData.exportDate,
      version: exportData.version,
    }
  } catch (error) {
    return {
      success: false,
      error: 'Failed to read file. Please select a valid JSON file.',
    }
  }
}

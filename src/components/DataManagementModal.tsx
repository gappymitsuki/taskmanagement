import { useState, useRef, ChangeEvent } from 'react'
import { X, Download, Upload, AlertTriangle, CheckCircle, Database } from 'lucide-react'
import { useEscapeKey } from '../hooks/useKeyboardShortcuts'
import {
  exportAllTasksToFile,
  importTasksFromFile,
  getImportPreview,
} from '../db/tasksExportImport'
import { useTaskStats } from '../hooks/useTasks'

interface DataManagementModalProps {
  onClose: () => void
}

type ImportMode = 'replace' | 'merge'

export default function DataManagementModal({ onClose }: DataManagementModalProps) {
  const [isExporting, setIsExporting] = useState(false)
  const [isImporting, setIsImporting] = useState(false)
  const [importFile, setImportFile] = useState<File | null>(null)
  const [importMode, setImportMode] = useState<ImportMode>('merge')
  const [showImportConfirm, setShowImportConfirm] = useState(false)
  const [importPreview, setImportPreview] = useState<{
    taskCount: number
    exportDate: string
  } | null>(null)
  const [message, setMessage] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const stats = useTaskStats()

  useEscapeKey(() => {
    if (!showImportConfirm) {
      onClose()
    }
  })

  const handleExport = async () => {
    setIsExporting(true)
    setMessage(null)

    try {
      await exportAllTasksToFile()
      setMessage({
        type: 'success',
        text: `Successfully exported ${stats.total + stats.completed} tasks!`,
      })
    } catch (error) {
      setMessage({
        type: 'error',
        text: error instanceof Error ? error.message : 'Failed to export tasks.',
      })
    } finally {
      setIsExporting(false)
    }
  }

  const handleFileSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setMessage(null)
    setImportFile(file)

    // Get preview
    const preview = await getImportPreview(file)
    if (preview.success) {
      setImportPreview({
        taskCount: preview.taskCount,
        exportDate: preview.exportDate,
      })
      setShowImportConfirm(true)
    } else {
      setMessage({
        type: 'error',
        text: preview.error,
      })
      setImportFile(null)
    }
  }

  const handleImportConfirm = async () => {
    if (!importFile) return

    setIsImporting(true)
    setMessage(null)

    try {
      const result = await importTasksFromFile(importFile, importMode)

      if (result.success) {
        setMessage({
          type: 'success',
          text: `Successfully imported ${result.importedCount} tasks!`,
        })
        setShowImportConfirm(false)
        setImportFile(null)
        setImportPreview(null)

        // Refresh the page after a short delay to reload all data
        setTimeout(() => {
          window.location.reload()
        }, 1500)
      } else {
        setMessage({
          type: 'error',
          text: result.error || 'Failed to import tasks.',
        })
      }
    } catch (error) {
      setMessage({
        type: 'error',
        text: 'An unexpected error occurred during import.',
      })
    } finally {
      setIsImporting(false)
    }
  }

  const handleImportCancel = () => {
    setShowImportConfirm(false)
    setImportFile(null)
    setImportPreview(null)
    setMessage(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Database className="w-6 h-6 text-primary-600" />
            <h2 className="text-xl font-semibold text-gray-900">Data Management</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Message */}
          {message && (
            <div
              className={`flex items-start gap-3 p-4 rounded-lg ${
                message.type === 'success'
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-red-50 border border-red-200'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              )}
              <p
                className={`text-sm ${
                  message.type === 'success' ? 'text-green-700' : 'text-red-700'
                }`}
              >
                {message.text}
              </p>
            </div>
          )}

          {/* Current Data Info */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-700 mb-2">Current Data</h3>
            <div className="space-y-1 text-sm text-gray-600">
              <p>Total tasks: {stats.total + stats.completed}</p>
              <p>Active tasks: {stats.total}</p>
              <p>Completed tasks: {stats.completed}</p>
            </div>
          </div>

          {/* Import Confirmation Dialog */}
          {showImportConfirm && importPreview && (
            <div className="border-2 border-orange-300 bg-orange-50 rounded-lg p-4 space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-medium text-orange-900 mb-2">Confirm Import</h3>
                  <div className="text-sm text-orange-800 space-y-1">
                    <p>File contains {importPreview.taskCount} tasks</p>
                    <p>Exported: {new Date(importPreview.exportDate).toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Import Mode Selection */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">Import Mode</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="importMode"
                      value="merge"
                      checked={importMode === 'merge'}
                      onChange={(e) => setImportMode(e.target.value as ImportMode)}
                      className="text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">
                      <strong>Merge:</strong> Add imported tasks (keeps existing tasks)
                    </span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="importMode"
                      value="replace"
                      checked={importMode === 'replace'}
                      onChange={(e) => setImportMode(e.target.value as ImportMode)}
                      className="text-primary-600 focus:ring-primary-500"
                    />
                    <span className="text-sm text-gray-700">
                      <strong>Replace:</strong> Delete all existing tasks and import
                    </span>
                  </label>
                </div>
              </div>

              {/* Confirmation Buttons */}
              <div className="flex gap-2">
                <button
                  onClick={handleImportConfirm}
                  disabled={isImporting}
                  className="flex-1 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {isImporting ? 'Importing...' : 'Confirm Import'}
                </button>
                <button
                  onClick={handleImportCancel}
                  disabled={isImporting}
                  className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors disabled:bg-gray-100"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Export Section */}
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">Export Data</h3>
            <button
              onClick={handleExport}
              disabled={isExporting}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              <Download className="w-5 h-5" />
              <span className="font-medium">
                {isExporting ? 'Exporting...' : 'Export All Tasks as JSON'}
              </span>
            </button>
            <p className="mt-2 text-xs text-gray-500">
              Downloads a JSON file with all your tasks. Use this to backup your data.
            </p>
          </div>

          {/* Import Section */}
          {!showImportConfirm && (
            <div>
              <h3 className="text-sm font-medium text-gray-700 mb-3">Import Data</h3>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileSelect}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isImporting}
                className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                <Upload className="w-5 h-5" />
                <span className="font-medium">Import Tasks from JSON</span>
              </button>
              <p className="mt-2 text-xs text-gray-500">
                Select a TaskForge export file to restore your data.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

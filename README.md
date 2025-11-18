# TaskForge

A powerful, feature-rich local-first task management application built with modern web technologies. All your data stays on your machine, stored securely in your browser's IndexedDB.

## ✨ Features

### Core Functionality
- **Quick Add Tasks** - Create tasks instantly with smart parsing
  - Example: `Buy milk !high @home #groceries #today`
  - Supports priority (!urgent, !high, !medium, !low, !someday)
  - Project tagging (@projectname)
  - Hash tags (#tag)
  - Date shortcuts (#today, #tomorrow)

- **Rich Task Management**
  - Full task details: title, description, priority, status, due dates, projects, tags
  - Time estimates and actual time tracking
  - Subtask support
  - Pin important tasks
  - **Recurring tasks** (daily, weekly, monthly)
  - Soft delete with recovery

- **Smart Views**
  - **Today** - Tasks due today or overdue
  - **Upcoming** - Tasks due in the next 7 days
  - **Inbox** - Tasks without due dates
  - **High Priority** - Urgent and high priority tasks
  - **Completed** - Recently completed tasks
  - **Board** - Kanban-style board with drag-and-drop
  - **Schedule** - Week calendar view
  - **Projects** - Filter by project
  - **Tags** - Filter by tags

### 🎯 Kanban Board
- Visual task management with drag-and-drop
- Four columns: To Do, In Progress, Done, Archived
- Drag tasks between columns to update status
- Drag within columns to reorder tasks
- Respects all filters (project, tag, search)

### 🔄 Recurring Tasks
- Set tasks to repeat daily, weekly, or monthly
- Automatic creation of next instance when marked complete
- Perfect for routines and habitsall recurring tasks retain original settings (priority, tags, etc.)

### ⏱️ Time Tracking
- Built-in timer in task detail panel
- Track actual time spent on tasks
- Only one timer can run at a time
- Timer persists across page refreshes
- Compare estimated vs. actual time

### 💾 Data Management
- **Export** - Download all tasks as JSON backup
- **Import** - Restore from JSON file
  - Merge mode: Add to existing tasks
  - Replace mode: Clear and restore
- Accessible via Settings icon in header

### 🎨 Dark Mode
- Toggle between light and dark themes
- Respects system preference on first load
- Preference saved to localStorage
- Comprehensive dark mode styling

### ⌨️ Keyboard Shortcuts
- `⌘/Ctrl + K` - Open command palette
- `Shift + ?` - Show keyboard shortcuts help
- `n` - Create new task
- `/` - Focus search bar
- `1` - Go to Today view
- `2` - Go to Upcoming view
- `3` - Go to Inbox view
- `⌘+Enter` or `Ctrl+Enter` - Submit quick add
- `Esc` - Close modals and panels

### 🔍 Command Palette
- Quick access to any feature (⌘K / Ctrl+K)
- Fuzzy search through commands
- Keyboard navigation (arrow keys, enter)
- Actions include:
  - New Task
  - Go to any view
  - Focus search
  - Data management

### 📖 Help Overlay
- Comprehensive keyboard shortcuts reference
- Quick add syntax guide
- Pro tips for productivity
- Accessible with `Shift + ?`

### User Experience
- **Powerful Search**
  - Search across task titles and descriptions
  - Combined with any view filter
  - Real-time results

- **Visual Indicators**
  - Color-coded priorities
  - Overdue tasks highlighted in red
  - Today's tasks in orange
  - Pinned tasks marked
  - Completed tasks with checkmarks

## 🛠️ Technology Stack

- **Frontend Framework**: React 18 with TypeScript (strict mode)
- **Build Tool**: Vite
- **Styling**: Tailwind CSS with dark mode
- **Database**: IndexedDB via Dexie
- **Drag & Drop**: @dnd-kit
- **Icons**: Lucide React
- **Date Management**: date-fns
- **ID Generation**: uuid

## 📦 Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Steps

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Run development server**
   ```bash
   npm run dev
   ```

3. **Open in browser**
   - Navigate to `http://localhost:3000`
   - The app will automatically open in your default browser

4. **Build for production** (optional)
   ```bash
   npm run build
   ```

   The production-ready files will be in the `dist` folder.

## 💾 Data Storage

All data is stored locally in your browser's IndexedDB database:
- **Database Name**: `TaskForgeDB`
- **Location**: Browser's IndexedDB storage (specific to the domain)
- **Persistence**: Data persists across browser sessions
- **Privacy**: No data is sent to external servers
- **Backup**: Use Export feature to create JSON backups

## 🏗️ Architecture

### Project Structure

```
taskmanagement/
├── src/
│   ├── components/          # React UI components
│   │   ├── Header.tsx       # Top bar with search and settings
│   │   ├── Sidebar.tsx      # Navigation and filters
│   │   ├── TaskListView.tsx # List view of tasks
│   │   ├── BoardView.tsx    # Kanban board view
│   │   ├── CalendarView.tsx # Week calendar view
│   │   ├── TaskItem.tsx     # Individual task card
│   │   ├── TaskDetailPanel.tsx # Task details sidebar
│   │   ├── QuickAddInput.tsx # Quick task entry
│   │   ├── NewTaskModal.tsx # Full task creation modal
│   │   ├── DataManagementModal.tsx # Export/Import UI
│   │   ├── CommandPalette.tsx # Command search (⌘K)
│   │   └── HelpOverlay.tsx  # Shortcuts help
│   ├── hooks/               # Custom React hooks
│   │   ├── useTasks.ts      # Task data hooks
│   │   ├── useKeyboardShortcuts.ts # Global shortcuts
│   │   ├── useTaskTimer.ts  # Time tracking
│   │   └── useDarkMode.ts   # Theme management
│   ├── db/                  # IndexedDB layer
│   │   ├── tasksDb.ts       # Dexie database and CRUD
│   │   └── tasksExportImport.ts # Backup functions
│   ├── types/               # TypeScript definitions
│   │   └── task.ts          # Task types and interfaces
│   ├── utils/               # Utility functions
│   │   ├── dateHelpers.ts   # Date formatting
│   │   ├── taskParser.ts    # Quick add parser
│   │   └── recurrence.ts    # Recurring task logic
│   ├── App.tsx              # Main application
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
└── README.md
```

### Key Architectural Decisions

1. **Local-First Architecture**
   - All data operations happen client-side
   - No backend server required
   - IndexedDB provides robust, indexed storage

2. **Type Safety**
   - Full TypeScript coverage with strict mode
   - Comprehensive type definitions
   - No `any` types in production code

3. **Reactive Data Layer**
   - Dexie React Hooks for automatic UI updates
   - Live queries re-run when data changes
   - Efficient subscription model

4. **Component Organization**
   - Clear separation of concerns
   - Reusable components
   - Custom hooks for shared logic

## 🚀 Quick Start Guide

1. **Create your first task**
   - Type in quick add: "Review project proposal !high @work #review #today"
   - Press `⌘+Enter` (Mac) or `Ctrl+Enter` (Windows/Linux)

2. **Explore views**
   - Press `1` for Today view
   - Press `2` for Upcoming
   - Click "Board" for Kanban view

3. **Use the command palette**
   - Press `⌘K` / `Ctrl+K`
   - Type to search commands
   - Navigate with arrow keys

4. **Track time**
   - Click a task to open details
   - Click "Start Timer"
   - Work on the task
   - Click "Stop Timer" when done

5. **Set up recurring tasks**
   - Create or edit a task
   - Set "Repeat" to Daily/Weekly/Monthly
   - When completed, a new instance is automatically created

## 🎯 Pro Tips

- Use the command palette (`⌘K`) for quick navigation
- Combine quick add syntax for rapid task entry
- Pin important tasks to keep them visible
- Use the Board view for visual workflow management
- Set recurring tasks for daily/weekly routines
- Export your data regularly as a backup
- Use keyboard shortcuts to work faster
- Try dark mode for late-night task management

## 🧪 Testing the New Features

### Drag-and-Drop (Board View)
1. Click "Board" in the sidebar
2. Drag a task from "To Do" to "In Progress"
3. Drag tasks within a column to reorder

### Recurring Tasks
1. Create a task with `n` key
2. Set "Repeat" to "Daily"
3. Mark the task as done
4. Check that a new instance appears for tomorrow

### Time Tracking
1. Open any task details
2. Click "Start Timer"
3. Wait a few seconds
4. Click "Stop Timer"
5. Check that "Actual" time is updated

### Export/Import
1. Click Settings icon in header
2. Click "Export All Tasks as JSON"
3. File downloads automatically
4. Click "Import from JSON" to restore

### Command Palette
1. Press `⌘K` or `Ctrl+K`
2. Type "board"
3. Press Enter to navigate to Board view

## 🌙 Dark Mode

Toggle dark mode using the sun/moon icon in the header. Your preference is automatically saved and the app will respect your system's dark mode preference on first load.

## 📝 Keyboard Shortcuts Reference

| Shortcut | Action |
|----------|--------|
| `⌘/Ctrl + K` | Open command palette |
| `Shift + ?` | Show shortcuts help |
| `n` | New task |
| `/` | Focus search |
| `1` | Today view |
| `2` | Upcoming view |
| `3` | Inbox view |
| `⌘/Ctrl + Enter` | Submit quick add |
| `Esc` | Close modal/panel |

## 🆕 New Dependencies

This version adds:
- `@dnd-kit/core` - Drag and drop core
- `@dnd-kit/sortable` - Sortable lists
- `@dnd-kit/utilities` - DnD utilities

All other dependencies remain from the original build.

## 🐛 Known Limitations

- Single user (no multi-user support)
- Browser-specific data (not synced across browsers)
- No mobile app (web-only)
- Limited to browser storage quota (~50-100MB)

## 🔒 Privacy & Security

- ✅ 100% local - no external servers
- ✅ No tracking or telemetry
- ✅ No user accounts required
- ✅ All data encrypted by browser
- ✅ Export for manual backups
- ❌ No cloud sync (feature, not a bug!)

## 📄 License

MIT License - Free for personal and commercial use

## 🙏 Acknowledgments

Built with modern open-source technologies:
- React team for an amazing framework
- Tailwind CSS for utility-first styling
- Dexie.js for IndexedDB wrapper
- @dnd-kit for accessible drag-and-drop
- Lucide for beautiful icons

---

**TaskForge** - Forge your tasks, shape your day ⚒️

Built with ❤️ for productivity enthusiasts

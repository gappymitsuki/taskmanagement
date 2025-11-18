# TaskForge

A powerful, local-first task management application built with modern web technologies. All your data stays on your machine, stored securely in your browser's IndexedDB.

## Features

### Core Functionality
- **Quick Add Tasks** - Create tasks instantly with smart parsing
  - Example: `Buy milk !high @home #groceries #today`
  - Supports priority (!urgent, !high, !medium, !low, !someday)
  - Project tagging (@projectname)
  - Hash tags (#tag)
  - Date shortcuts (#today, #tomorrow)

- **Rich Task Management**
  - Full task details: title, description, priority, status, due dates, projects, tags
  - Time estimates and tracking
  - Subtask support
  - Pin important tasks
  - Soft delete with recovery

- **Smart Views**
  - **Today** - Tasks due today or overdue
  - **Upcoming** - Tasks due in the next 7 days
  - **Inbox** - Tasks without due dates
  - **High Priority** - Urgent and high priority tasks
  - **Completed** - Recently completed tasks
  - **Schedule** - Week calendar view of your tasks
  - **Projects** - Filter by project
  - **Tags** - Filter by tags

- **Calendar View**
  - Week view with 7-day columns
  - Navigate weeks easily (Previous/Next/Today)
  - See all tasks scheduled for each day
  - Visual priority indicators

- **Powerful Search**
  - Search across task titles and descriptions
  - Combined with any view filter
  - Real-time results

### User Experience
- **Keyboard Shortcuts**
  - `n` - Create new task
  - `/` - Focus search bar
  - `1` - Go to Today view
  - `2` - Go to Upcoming view
  - `3` - Go to Inbox view
  - `⌘+Enter` or `Ctrl+Enter` - Submit quick add
  - `Esc` - Close modals and panels

- **Visual Indicators**
  - Color-coded priorities
  - Overdue tasks highlighted in red
  - Today's tasks in orange
  - Pinned tasks marked
  - Completed tasks with checkmarks

## Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Database**: IndexedDB via Dexie
- **Icons**: Lucide React
- **Date Management**: date-fns

## Installation & Setup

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

## Data Storage

All data is stored locally in your browser's IndexedDB database:
- **Database Name**: `TaskForgeDB`
- **Location**: Browser's IndexedDB storage (specific to the domain)
- **Persistence**: Data persists across browser sessions
- **Privacy**: No data is sent to external servers

### Backup & Export

While currently a placeholder, the codebase includes hooks for future export/import functionality:
- Export all tasks to JSON
- Import tasks from JSON backup

## Architecture

### Project Structure

```
taskmanagement/
├── src/
│   ├── components/        # React UI components
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   ├── TaskListView.tsx
│   │   ├── TaskItem.tsx
│   │   ├── QuickAddInput.tsx
│   │   ├── TaskDetailPanel.tsx
│   │   ├── NewTaskModal.tsx
│   │   └── CalendarView.tsx
│   ├── hooks/             # Custom React hooks
│   │   ├── useTasks.ts
│   │   └── useKeyboardShortcuts.ts
│   ├── db/                # IndexedDB layer
│   │   └── tasksDb.ts
│   ├── types/             # TypeScript type definitions
│   │   └── task.ts
│   ├── utils/             # Utility functions
│   │   ├── dateHelpers.ts
│   │   └── taskParser.ts
│   ├── App.tsx            # Main application component
│   ├── main.tsx           # Entry point
│   └── index.css          # Global styles
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
└── postcss.config.js
```

### Key Architectural Decisions

1. **Local-First Architecture**
   - All data operations happen client-side
   - No backend server required
   - IndexedDB provides robust, indexed storage

2. **Type Safety**
   - Full TypeScript coverage
   - Strict mode enabled
   - Comprehensive type definitions for all data structures

3. **Reactive Data Layer**
   - Dexie React Hooks for automatic UI updates
   - Live queries that re-run when data changes
   - Efficient subscription model

4. **Component Organization**
   - Separation of concerns (UI, logic, data)
   - Reusable components
   - Custom hooks for shared logic

## Future Features (Prepared but Not Implemented)

The codebase includes comments and placeholder structures for:

### 1. Repeating Tasks
```typescript
// In task.ts
repeatRule: string | null // 'daily', 'weekly', 'monthly'
```

**Implementation approach:**
- Store repeat rule in task
- Background service to create new instances
- Option to edit single instance or series
- Handle completion of recurring tasks

### 2. Time Tracking
```typescript
// In task.ts
actualMinutes: number | null
```

**Implementation approach:**
- Add timer component with start/stop/pause
- Store timer state in localStorage
- Update actualMinutes when timer stops
- Show time tracking history
- Compare estimate vs actual

### 3. Export/Import
```typescript
// In tasksDb.ts
export async function exportTasks(): Promise<Task[]>
export async function importTasks(tasks: Task[]): Promise<void>
```

**Implementation approach:**
- Export to JSON format
- Import with conflict resolution
- Backup scheduling (daily/weekly)
- Cloud sync option (Dropbox, Google Drive)

### 4. Subtask Management
```typescript
// In task.ts
parentId: string | null
```

**Current state:** Basic support exists
**Future enhancements:**
- Nested subtask creation in UI
- Progress tracking based on subtask completion
- Indent visual hierarchy
- Quick subtask addition

## Development

### Linting
```bash
npm run lint
```

### Type Checking
```bash
npx tsc --noEmit
```

### Preview Production Build
```bash
npm run build
npm run preview
```

## Browser Compatibility

TaskForge works in modern browsers that support:
- IndexedDB
- ES2020 JavaScript features
- CSS Grid and Flexbox

Tested on:
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Performance

- **Startup**: Near-instant load time
- **Search**: Real-time filtering of thousands of tasks
- **Database**: Indexed queries for fast lookups
- **UI**: Optimized React rendering with proper memoization

## Security

- All data stays on your device
- No external API calls
- No telemetry or tracking
- No user authentication required (single-user app)

## Contributing

This is a personal productivity tool. Feel free to fork and customize for your needs!

## License

MIT License - Use freely for personal or commercial projects

## Keyboard Shortcuts Reference

| Key | Action |
|-----|--------|
| `n` | New task |
| `/` | Focus search |
| `1` | Today view |
| `2` | Upcoming view |
| `3` | Inbox view |
| `⌘+Enter` / `Ctrl+Enter` | Submit quick add |
| `Esc` | Close modal/panel |

## Quick Start Guide

1. **Create your first task**
   - Click in the quick add box at the top
   - Type: "Learn TaskForge !high #tutorial #today"
   - Press `⌘+Enter` (Mac) or `Ctrl+Enter` (Windows/Linux)

2. **Explore views**
   - Click "Today" in the sidebar to see today's tasks
   - Try "Schedule" for a calendar view
   - Use "High Priority" for important items

3. **Organize with projects**
   - Add `@work` or `@home` to tasks
   - Projects appear automatically in the sidebar
   - Click a project to filter

4. **Use tags**
   - Add `#urgent` `#review` to categorize
   - Tags appear in the sidebar
   - Click to filter by tag

5. **Set due dates**
   - Use `#today` or `#tomorrow` in quick add
   - Or open the full task modal with `n` key
   - Calendar picker for specific dates

## Tips & Tricks

- **Quick Task Entry**: The quick add parser is forgiving - try different formats
- **Pin Important Tasks**: Click the pin icon to keep tasks at the top
- **Keyboard Navigation**: Learn the shortcuts to work faster
- **Search Everything**: Use `/` to quickly find any task
- **Weekly Planning**: Use the Schedule view to plan your week
- **Project Organization**: Use @ for contexts like @home, @work, @errands

---

Built with ❤️ for productivity enthusiasts

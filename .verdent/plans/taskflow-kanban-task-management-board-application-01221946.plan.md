# TaskFlow Implementation Plan

## Summary of Changes

Create a new React + TypeScript + Vite + Tailwind CSS application in `./taskflow` directory with:
1. Project scaffolding with Vite
2. Three-column Kanban board (Todo, In Progress, Done)
3. Drag-and-drop functionality using @dnd-kit
4. Task CRUD operations (add, edit, delete)
5. Light/Dark theme switching
6. localStorage data persistence

---

## Project Structure

```
taskflow/
├── index.html
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── types/
│   │   └── index.ts
│   ├── hooks/
│   │   ├── useLocalStorage.ts
│   │   └── useTheme.ts
│   ├── context/
│   │   └── ThemeContext.tsx
│   ├── components/
│   │   ├── Board.tsx
│   │   ├── Column.tsx
│   │   ├── TaskCard.tsx
│   │   ├── TaskModal.tsx
│   │   ├── ThemeToggle.tsx
│   │   └── Header.tsx
│   └── utils/
│       └── storage.ts
```

---

## Detailed Implementation

### 1. Project Scaffolding

**File: `taskflow/package.json`**
```json
{
  "name": "taskflow",
  "private": true,
  "version": "0.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "@dnd-kit/core": "^6.1.0",
    "@dnd-kit/sortable": "^8.0.0",
    "@dnd-kit/utilities": "^3.2.2",
    "uuid": "^9.0.1"
  },
  "devDependencies": {
    "@types/react": "^18.2.0",
    "@types/react-dom": "^18.2.0",
    "@types/uuid": "^9.0.7",
    "@vitejs/plugin-react": "^4.2.0",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "tailwindcss": "^3.4.0",
    "typescript": "^5.3.0",
    "vite": "^5.0.0"
  }
}
```

### 2. Type Definitions

**File: `taskflow/src/types/index.ts`**
```typescript
export type Priority = 'high' | 'medium' | 'low';
export type ColumnId = 'todo' | 'inProgress' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  columnId: ColumnId;
  createdAt: number;
}

export interface Column {
  id: ColumnId;
  title: string;
}
```

### 3. Theme Context & Hook

**File: `taskflow/src/context/ThemeContext.tsx`**
- Create React Context for theme state
- Provide `theme` (light/dark) and `toggleTheme` function
- Persist theme preference to localStorage
- Apply `dark` class to document root

### 4. localStorage Hook

**File: `taskflow/src/hooks/useLocalStorage.ts`**
- Generic hook for reading/writing to localStorage
- Handle JSON serialization/deserialization
- Provide fallback default value

### 5. Core Components

**File: `taskflow/src/components/Board.tsx`**
- Main board container with DndContext from @dnd-kit
- Manage tasks state with useLocalStorage
- Handle drag end events to move tasks between columns
- Render three Column components

**File: `taskflow/src/components/Column.tsx`**
- Droppable container using useDroppable
- Display column title with task count
- Add task button
- Render TaskCard components for each task in column

**File: `taskflow/src/components/TaskCard.tsx`**
- Draggable card using useSortable
- Display title, description (truncated), priority badge
- Priority color coding:
  - High: red
  - Medium: yellow
  - Low: green
- Edit and delete buttons

**File: `taskflow/src/components/TaskModal.tsx`**
- Modal dialog for add/edit task
- Form fields: title (required), description, priority select
- Save and cancel actions

**File: `taskflow/src/components/ThemeToggle.tsx`**
- Button with sun/moon icon
- Toggle between light and dark mode

**File: `taskflow/src/components/Header.tsx`**
- App title "TaskFlow"
- Theme toggle button

### 6. Styling with Tailwind CSS

**File: `taskflow/tailwind.config.js`**
```javascript
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {},
  },
  plugins: [],
}
```

**Theme Classes:**
- Light mode: white/gray backgrounds, dark text
- Dark mode: slate/gray-800 backgrounds, light text
- Smooth transitions on theme change

### 7. App Entry Point

**File: `taskflow/src/App.tsx`**
- Wrap app in ThemeProvider
- Render Header and Board components
- Apply base styling classes

---

## Component Architecture

```mermaid
stateDiagram-v2
    [*] --> App
    App --> ThemeProvider
    ThemeProvider --> Header
    ThemeProvider --> Board
    Header --> ThemeToggle
    Board --> Column_Todo
    Board --> Column_InProgress
    Board --> Column_Done
    Column_Todo --> TaskCard
    Column_InProgress --> TaskCard
    Column_Done --> TaskCard
    TaskCard --> TaskModal: Edit Click
    Column_Todo --> TaskModal: Add Click
```

---

## Data Flow

```mermaid
stateDiagram-v2
    [*] --> LoadFromLocalStorage
    LoadFromLocalStorage --> BoardState
    BoardState --> RenderColumns
    
    state BoardState {
        [*] --> Idle
        Idle --> DragStart: User drags task
        DragStart --> DragOver: Task over column
        DragOver --> DragEnd: User drops task
        DragEnd --> SaveToLocalStorage
        SaveToLocalStorage --> Idle
    }
    
    state TaskOperations {
        [*] --> TaskIdle
        TaskIdle --> OpenModal: Add/Edit click
        OpenModal --> ValidateForm: Submit
        ValidateForm --> UpdateState: Valid
        ValidateForm --> OpenModal: Invalid
        UpdateState --> SaveToLocalStorage
        TaskIdle --> DeleteTask: Delete click
        DeleteTask --> UpdateState
    }
```

---

## Verification / Definition of Done

| Step | Target Files | Verification |
|------|--------------|--------------|
| 1. Project Setup | `package.json`, `vite.config.ts`, `tailwind.config.js` | `npm install` succeeds, `npm run dev` starts server |
| 2. Types & Hooks | `types/index.ts`, `hooks/*.ts` | TypeScript compiles without errors |
| 3. Theme System | `context/ThemeContext.tsx`, `ThemeToggle.tsx` | Toggle switches theme, persists on reload |
| 4. Board & Columns | `Board.tsx`, `Column.tsx` | Three columns render correctly |
| 5. Task Cards | `TaskCard.tsx` | Tasks display title, description, priority |
| 6. Drag & Drop | `Board.tsx` with @dnd-kit | Tasks can be dragged between columns |
| 7. CRUD Operations | `TaskModal.tsx`, `Board.tsx` | Add/Edit/Delete tasks work correctly |
| 8. Data Persistence | `useLocalStorage.ts` | Tasks persist after page reload |
| 9. Final Polish | All files | Full E2E flow works, no console errors |

---

## Dependencies

- **@dnd-kit/core**: Main drag-and-drop library
- **@dnd-kit/sortable**: Sortable preset for reordering
- **@dnd-kit/utilities**: Utility functions for transforms
- **uuid**: Generate unique task IDs

---

## Key Implementation Notes

1. **Drag-and-Drop**: Use @dnd-kit for accessibility-friendly DnD with keyboard support
2. **Theme Persistence**: Store theme in localStorage, apply `dark` class to `<html>` element
3. **Task Persistence**: All tasks stored as JSON array in localStorage under key `taskflow-tasks`
4. **Priority Colors**: Use Tailwind's color utilities (red-500, yellow-500, green-500) with dark mode variants
5. **Responsive Design**: Use Tailwind's flex/grid with responsive breakpoints for mobile support
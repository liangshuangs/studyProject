import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type { Task } from '../types';

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

const priorityConfig = {
  high: {
    bg: 'bg-gradient-to-r from-red-500 to-rose-500',
    text: 'text-white',
    label: 'High Priority',
    border: 'border-l-red-500',
  },
  medium: {
    bg: 'bg-gradient-to-r from-amber-400 to-orange-400',
    text: 'text-white',
    label: 'Medium Priority',
    border: 'border-l-amber-400',
  },
  low: {
    bg: 'bg-gradient-to-r from-emerald-400 to-green-500',
    text: 'text-white',
    label: 'Low Priority',
    border: 'border-l-emerald-400',
  },
};

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition || 'all 200ms cubic-bezier(0.4, 0, 0.2, 1)',
  };

  const priority = priorityConfig[task.priority];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-750 rounded-xl border-l-4 ${priority.border} cursor-grab active:cursor-grabbing transition-all duration-200 overflow-hidden ${
        isDragging
          ? 'opacity-90 shadow-2xl shadow-blue-500/30 scale-[1.02] rotate-1 z-50 ring-2 ring-blue-400/50'
          : 'shadow-sm hover:shadow-lg hover:shadow-gray-200/50 dark:hover:shadow-gray-900/50 hover:-translate-y-0.5'
      }`}
      {...attributes}
      {...listeners}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      
      <div className="relative p-4">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h3 className="font-semibold text-gray-800 dark:text-gray-100 flex-1 break-words leading-snug">
            {task.title}
          </h3>
          <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(task);
              }}
              className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/30 rounded-lg transition-all duration-150"
              aria-label="Edit task"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all duration-150"
              aria-label="Delete task"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        {task.description && (
          <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 leading-relaxed mb-3">
            {task.description}
          </p>
        )}

        <div className="flex items-center justify-between">
          <span className={`inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-full shadow-sm ${priority.bg} ${priority.text}`}>
            {priority.label}
          </span>
        </div>
      </div>
    </div>
  );
}

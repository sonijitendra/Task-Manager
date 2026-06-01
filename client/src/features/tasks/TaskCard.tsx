import { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil, Trash2, GripVertical, Calendar } from 'lucide-react';
import type { Task } from '../../types';
import Badge from '../../components/ui/Badge';

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  isDragOverlay?: boolean;
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function TaskCard({
  task,
  onEdit,
  onDelete,
  isDragOverlay = false,
}: TaskCardProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: task._id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const priorityStripe = {
    low: 'priority-stripe-low',
    medium: 'priority-stripe-medium',
    high: 'priority-stripe-high',
  };

  if (isDragOverlay) {
    return (
      <div className={`bg-dark-800 rounded-xl p-4 border border-slate-700/50 ${priorityStripe[task.priority]}`}>
        <div className="flex items-start justify-between gap-2">
          <h4 className="text-sm font-semibold text-white leading-snug">
            {task.title}
          </h4>
          <Badge priority={task.priority} />
        </div>
        {task.description && (
          <p className="text-xs text-slate-400 mt-2 line-clamp-2">
            {task.description}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`
        group bg-dark-800/80 rounded-xl p-4 border border-slate-700/30
        ${priorityStripe[task.priority]}
        transition-all duration-200
        hover:border-slate-600/50 hover:shadow-lg hover:shadow-black/20
        ${isDragging ? 'opacity-30 scale-95' : ''}
      `}
    >
      {/* Top row: drag handle + title + badge */}
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-0.5 p-1 rounded text-slate-500 hover:text-slate-300 transition-colors cursor-grab active:cursor-grabbing opacity-40 group-hover:opacity-100"
          tabIndex={-1}
        >
          <GripVertical className="w-4 h-4" />
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h4 className="text-sm font-semibold text-white leading-snug">
              {task.title}
            </h4>
            <Badge priority={task.priority} />
          </div>

          {task.description && (
            <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
              {task.description}
            </p>
          )}

          {/* Bottom row: date + actions */}
          <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-700/30">
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="w-3 h-3" />
              <span>{formatDate(task.createdAt)}</span>
            </div>

            <div className="flex items-center gap-1 opacity-70 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-150">
              <button
                onClick={onEdit}
                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 transition-all cursor-pointer"
                title="Edit task"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>

              {showConfirm ? (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      onDelete();
                      setShowConfirm(false);
                    }}
                    className="px-2 py-1 rounded text-xs font-medium text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 transition-colors cursor-pointer"
                  >
                    Confirm
                  </button>
                  <button
                    onClick={() => setShowConfirm(false)}
                    className="px-2 py-1 rounded text-xs font-medium text-slate-400 hover:text-slate-300 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowConfirm(true)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
                  title="Delete task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

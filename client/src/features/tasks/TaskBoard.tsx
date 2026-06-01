import { useState } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core';
import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import type { Task, TaskStatus } from '../../types';
import { useUpdateTask, useDeleteTask } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import TaskCard from './TaskCard';
import EmptyState from '../../components/ui/EmptyState';
import { ListTodo, Clock, CheckCircle2 } from 'lucide-react';

interface TaskBoardProps {
  tasks: Task[];
  searchQuery: string;
  activeFilter: TaskStatus | 'all';
  onEditTask: (task: Task) => void;
}

interface ColumnConfig {
  id: TaskStatus;
  title: string;
  icon: React.ReactNode;
  accentColor: string;
  bgColor: string;
  badgeBg: string;
  badgeText: string;
}

const columns: ColumnConfig[] = [
  {
    id: 'todo',
    title: 'Todo',
    icon: <ListTodo className="w-4 h-4" />,
    accentColor: 'bg-blue-500',
    bgColor: 'bg-blue-500/5',
    badgeBg: 'bg-blue-500/15',
    badgeText: 'text-blue-400',
  },
  {
    id: 'in-progress',
    title: 'In Progress',
    icon: <Clock className="w-4 h-4" />,
    accentColor: 'bg-amber-500',
    bgColor: 'bg-amber-500/5',
    badgeBg: 'bg-amber-500/15',
    badgeText: 'text-amber-400',
  },
  {
    id: 'done',
    title: 'Done',
    icon: <CheckCircle2 className="w-4 h-4" />,
    accentColor: 'bg-emerald-500',
    bgColor: 'bg-emerald-500/5',
    badgeBg: 'bg-emerald-500/15',
    badgeText: 'text-emerald-400',
  },
];

export default function TaskBoard({
  tasks,
  searchQuery,
  activeFilter,
  onEditTask,
}: TaskBoardProps) {
  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();
  const toast = useToast();
  const [activeTask, setActiveTask] = useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  // Filter tasks
  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      !searchQuery ||
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      activeFilter === 'all' || task.status === activeFilter;

    return matchesSearch && matchesFilter;
  });

  const getColumnTasks = (status: TaskStatus) =>
    filteredTasks.filter((t) => t.status === status);

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((t) => t._id === event.active.id);
    if (task) setActiveTask(task);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const taskId = active.id as string;
    const task = tasks.find((t) => t._id === taskId);
    if (!task) return;

    // Determine the target column
    let targetStatus: TaskStatus | undefined;

    // Check if dropped over a column directly
    const columnIds: TaskStatus[] = ['todo', 'in-progress', 'done'];
    if (columnIds.includes(over.id as TaskStatus)) {
      targetStatus = over.id as TaskStatus;
    } else {
      // Dropped over another task — find its column
      const overTask = tasks.find((t) => t._id === over.id);
      if (overTask) {
        targetStatus = overTask.status;
      }
    }

    if (targetStatus && targetStatus !== task.status) {
      try {
        await updateTask.mutateAsync({
          id: taskId,
          data: { status: targetStatus },
        });
        toast.success(`Moved to ${targetStatus.replace('-', ' ')}`);
      } catch {
        toast.error('Failed to move task');
      }
    }
  };

  const handleDelete = async (taskId: string) => {
    try {
      await deleteTask.mutateAsync(taskId);
      toast.success('Task deleted');
    } catch {
      toast.error('Failed to delete task');
    }
  };

  // If a filter is active and not "all", show only that column
  const visibleColumns =
    activeFilter === 'all'
      ? columns
      : columns.filter((c) => c.id === activeFilter);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div
        className={`grid gap-6 animate-slide-up ${
          visibleColumns.length === 1
            ? 'grid-cols-1 max-w-2xl mx-auto'
            : 'grid-cols-1 md:grid-cols-3'
        }`}
      >
        {visibleColumns.map((column) => {
          const columnTasks = getColumnTasks(column.id);
          return (
            <KanbanColumn
              key={column.id}
              column={column}
              tasks={columnTasks}
              onEdit={onEditTask}
              onDelete={handleDelete}
            />
          );
        })}
      </div>

      <DragOverlay>
        {activeTask ? (
          <div className="drag-overlay">
            <TaskCard
              task={activeTask}
              onEdit={() => {}}
              onDelete={() => {}}
              isDragOverlay
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

/* Kanban Column */
function KanbanColumn({
  column,
  tasks,
  onEdit,
  onDelete,
}: {
  column: ColumnConfig;
  tasks: Task[];
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });

  return (
    <div
      ref={setNodeRef}
      className={`
        rounded-xl border border-slate-800/50 overflow-hidden
        transition-all duration-200
        ${isOver ? 'ring-2 ring-indigo-500/30 border-indigo-500/30 scale-[1.01]' : ''}
      `}
    >
      {/* Column header accent */}
      <div className={`h-1 ${column.accentColor}`} />

      <div className={`${column.bgColor} p-4`}>
        {/* Column title */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className={column.badgeText}>{column.icon}</span>
            <h3 className="text-sm font-semibold text-white">{column.title}</h3>
          </div>
          <span
            className={`${column.badgeBg} ${column.badgeText} text-xs font-medium px-2 py-0.5 rounded-md`}
          >
            {tasks.length}
          </span>
        </div>

        {/* Task list */}
        <SortableContext
          items={tasks.map((t) => t._id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3 min-h-[120px]">
            {tasks.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <p className="text-xs text-slate-500">No tasks here</p>
                <p className="text-xs text-slate-600 mt-1">
                  Drag tasks here or create new ones
                </p>
              </div>
            ) : (
              tasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onEdit={() => onEdit(task)}
                  onDelete={() => onDelete(task._id)}
                />
              ))
            )}
          </div>
        </SortableContext>
      </div>
    </div>
  );
}

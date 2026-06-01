import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { Task } from '../../types';
import { useCreateTask, useUpdateTask } from '../../hooks/useTasks';
import { useToast } from '../../hooks/useToast';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const taskSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title is too long'),
  description: z.string().max(500, 'Description is too long').optional().or(z.literal('')),
  priority: z.enum(['low', 'medium', 'high']),
  status: z.enum(['todo', 'in-progress', 'done']),
});

type TaskFormData = z.infer<typeof taskSchema>;

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  task?: Task | null; // If provided, we're editing
}

export default function TaskForm({ isOpen, onClose, task }: TaskFormProps) {
  const createTask = useCreateTask();
  const updateTask = useUpdateTask();
  const toast = useToast();
  const isEditing = !!task;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: task
      ? {
          title: task.title,
          description: task.description || '',
          priority: task.priority,
          status: task.status,
        }
      : {
          title: '',
          description: '',
          priority: 'medium',
          status: 'todo',
        },
    values: task
      ? {
          title: task.title,
          description: task.description || '',
          priority: task.priority,
          status: task.status,
        }
      : undefined,
  });

  const onSubmit = async (data: TaskFormData) => {
    try {
      if (isEditing && task) {
        await updateTask.mutateAsync({ id: task._id, data });
        toast.success('Task updated!');
      } else {
        await createTask.mutateAsync(data);
        toast.success('Task created!');
      }
      reset();
      onClose();
    } catch {
      toast.error(isEditing ? 'Failed to update task' : 'Failed to create task');
    }
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={isEditing ? 'Edit Task' : 'Create New Task'}
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="Title"
          placeholder="Enter task title..."
          error={errors.title?.message}
          {...register('title')}
        />

        {/* Description Textarea */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-slate-300">
            Description
          </label>
          <textarea
            placeholder="Add a description (optional)..."
            rows={3}
            className="w-full bg-dark-800/80 border border-slate-700/50 rounded-lg px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 hover:border-slate-600/50 resize-none"
            {...register('description')}
          />
          {errors.description && (
            <p className="text-xs text-rose-400">{errors.description.message}</p>
          )}
        </div>

        {/* Priority select */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-slate-300">
            Priority
          </label>
          <select
            className="w-full bg-dark-800/80 border border-slate-700/50 rounded-lg px-4 py-2.5 text-sm text-slate-100 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 hover:border-slate-600/50 cursor-pointer"
            {...register('priority')}
          >
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🔴 High</option>
          </select>
        </div>

        {/* Status select — only in edit mode */}
        {isEditing && (
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-slate-300">
              Status
            </label>
            <select
              className="w-full bg-dark-800/80 border border-slate-700/50 rounded-lg px-4 py-2.5 text-sm text-slate-100 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 hover:border-slate-600/50 cursor-pointer"
              {...register('status')}
            >
              <option value="todo">📋 Todo</option>
              <option value="in-progress">⏳ In Progress</option>
              <option value="done">✅ Done</option>
            </select>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
          >
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

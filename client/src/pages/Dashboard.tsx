import { useState } from 'react';
import { Plus } from 'lucide-react';
import { useTasks } from '../hooks/useTasks';
import AppLayout from '../components/layout/AppLayout';
import TaskBoard from '../features/tasks/TaskBoard';
import TaskForm from '../features/tasks/TaskForm';
import { FullPageSpinner } from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import type { Task, TaskStatus } from '../types';

export default function Dashboard() {
  const { tasks, isLoading } = useTasks();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<TaskStatus | 'all'>('all');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const handleEditTask = (task: Task) => {
    setEditingTask(task);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingTask(null);
  };

  if (isLoading) {
    return <FullPageSpinner />;
  }

  return (
    <AppLayout
      tasks={tasks}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      activeFilter={activeFilter}
      onFilterChange={setActiveFilter}
    >
      {tasks.length === 0 ? (
        <EmptyState
          title="No tasks yet"
          description="Create your first task to get started. You can organize tasks across Todo, In Progress, and Done columns."
          actionLabel="Create First Task"
          onAction={() => setIsFormOpen(true)}
        />
      ) : (
        <TaskBoard
          tasks={tasks}
          searchQuery={searchQuery}
          activeFilter={activeFilter}
          onEditTask={handleEditTask}
        />
      )}

      {/* Floating create button */}
      <div className="fixed bottom-8 right-8 z-30">
        <Button
          size="lg"
          onClick={() => {
            setEditingTask(null);
            setIsFormOpen(true);
          }}
          className="rounded-2xl shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-105 transition-all duration-200"
          icon={<Plus className="w-5 h-5" />}
        >
          New Task
        </Button>
      </div>

      {/* Task create/edit modal */}
      <TaskForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        task={editingTask}
      />
    </AppLayout>
  );
}

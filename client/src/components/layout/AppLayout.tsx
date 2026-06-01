import type { ReactNode } from 'react';
import {
  LogOut,
  CheckSquare,
  ListTodo,
  Clock,
  CheckCircle2,
  LayoutDashboard,
  Search,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import type { Task, TaskStatus } from '../../types';
import Button from '../ui/Button';

interface AppLayoutProps {
  children: ReactNode;
  tasks: Task[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeFilter: TaskStatus | 'all';
  onFilterChange: (filter: TaskStatus | 'all') => void;
}

const statusFilters: { key: TaskStatus | 'all'; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'todo', label: 'Todo' },
  { key: 'in-progress', label: 'In Progress' },
  { key: 'done', label: 'Done' },
];

export default function AppLayout({
  children,
  tasks,
  searchQuery,
  onSearchChange,
  activeFilter,
  onFilterChange,
}: AppLayoutProps) {
  const { user, logout } = useAuth();

  const stats = {
    total: tasks.length,
    todo: tasks.filter((t) => t.status === 'todo').length,
    inProgress: tasks.filter((t) => t.status === 'in-progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  };

  return (
    <div className="min-h-screen bg-dark-950">
      {/* Top Navigation */}
      <nav className="sticky top-0 z-40 glass border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <LayoutDashboard className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold gradient-text">TaskFlow</h1>
            </div>

            {/* Right side */}
            <div className="flex items-center gap-4">
              <span className="text-sm text-slate-400 hidden sm:block">
                Hey, <span className="text-white font-medium">{user?.name}</span>
              </span>
              <Button variant="ghost" size="sm" onClick={logout} icon={<LogOut className="w-4 h-4" />}>
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
          <StatCard
            label="Total Tasks"
            value={stats.total}
            icon={<CheckSquare className="w-5 h-5" />}
            color="indigo"
          />
          <StatCard
            label="Todo"
            value={stats.todo}
            icon={<ListTodo className="w-5 h-5" />}
            color="blue"
          />
          <StatCard
            label="In Progress"
            value={stats.inProgress}
            icon={<Clock className="w-5 h-5" />}
            color="amber"
          />
          <StatCard
            label="Done"
            value={stats.done}
            icon={<CheckCircle2 className="w-5 h-5" />}
            color="emerald"
          />
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 animate-fade-in">
          {/* Search */}
          <div className="relative flex-1 w-full sm:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full bg-dark-800/60 border border-slate-700/50 rounded-lg pl-10 pr-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500/50 hover:border-slate-600/50"
            />
          </div>

          {/* Filter pills */}
          <div className="flex items-center gap-2">
            {statusFilters.map((filter) => (
              <button
                key={filter.key}
                onClick={() => onFilterChange(filter.key)}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 cursor-pointer
                  ${
                    activeFilter === filter.key
                      ? 'bg-gradient-to-r from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/25'
                      : 'bg-dark-800/40 text-slate-400 border border-slate-700/50 hover:text-white hover:border-slate-600/50'
                  }
                `}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main content */}
        {children}
      </main>
    </div>
  );
}

/* Stat card sub-component */
function StatCard({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number;
  icon: ReactNode;
  color: 'indigo' | 'blue' | 'amber' | 'emerald';
}) {
  const colorMap = {
    indigo: {
      bg: 'bg-indigo-500/10',
      text: 'text-indigo-400',
      border: 'border-indigo-500/20',
    },
    blue: {
      bg: 'bg-blue-500/10',
      text: 'text-blue-400',
      border: 'border-blue-500/20',
    },
    amber: {
      bg: 'bg-amber-500/10',
      text: 'text-amber-400',
      border: 'border-amber-500/20',
    },
    emerald: {
      bg: 'bg-emerald-500/10',
      text: 'text-emerald-400',
      border: 'border-emerald-500/20',
    },
  };

  const c = colorMap[color];

  return (
    <div className={`glass-light rounded-xl p-4 ${c.border} border transition-all duration-200 hover:scale-[1.02]`}>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-lg ${c.bg} flex items-center justify-center ${c.text}`}>
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold text-white">{value}</p>
          <p className="text-xs text-slate-400">{label}</p>
        </div>
      </div>
    </div>
  );
}

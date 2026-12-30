import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  ListTodo,
  Loader,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { todoService } from '../../services/todoService';
import { StatCard } from '../../components/ui/StatCard';
import { Button } from '../../components/ui/Button';
import { PriorityBadge, StatusBadge } from '../../components/ui/Badges';
import { EmptyState, Skeleton } from '../../components/ui/Feedback';
import { TodoModal } from '../../components/todos/TodoModal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { formatDate, getErrorMessage, isOverdue } from '../../utils/helpers';

export const UserDashboardPage = () => {
  const [todos, setTodos] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const data = await todoService.list({ limit: 8, sortBy: 'createdAt', sortOrder: 'desc' });
      setTodos(data.todos || []);
      setStats(data.stats || { total: 0, pending: 0, inProgress: 0, completed: 0 });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const handleSaveTodo = async (values) => {
    setSaving(true);
    try {
      if (editingTodo) {
        await todoService.update(editingTodo._id, values);
        toast.success('Todo updated!');
      } else {
        await todoService.create(values);
        toast.success('Todo created!');
      }
      setModalOpen(false);
      setEditingTodo(null);
      fetchDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save todo.'));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (todoId, status) => {
    try {
      await todoService.updateStatus(todoId, status);
      toast.success('Status updated.');
      fetchDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update status.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await todoService.remove(deleteTarget._id);
      toast.success('Todo deleted.');
      setDeleteTarget(null);
      fetchDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete todo.'));
    } finally {
      setDeleting(false);
    }
  };

  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track your tasks and stay on top of deadlines.
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingTodo(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          New Todo
        </Button>
      </div>

      {/* Stat Cards */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Todos"
            value={stats.total}
            subtitle={`${completionRate}% completion rate`}
            icon={ListTodo}
            accent="indigo"
          />
          <StatCard
            title="Completed"
            value={stats.completed}
            subtitle="Finished tasks"
            icon={CheckCircle2}
            accent="emerald"
          />
          <StatCard
            title="In Progress"
            value={stats.inProgress}
            subtitle="Currently active"
            icon={Loader}
            accent="blue"
          />
          <StatCard
            title="Pending"
            value={stats.pending}
            subtitle="Waiting to start"
            icon={Clock}
            accent="amber"
          />
        </div>
      )}

      {/* Progress Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-slate-900">Overall Progress</span>
          <span className="font-semibold text-brand-600">
            {completionRate}%
          </span>
        </div>
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      {/* Recent Todos */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Recent Todos</h2>
            <p className="text-xs text-slate-500">
              Your latest tasks across all statuses.
            </p>
          </div>
          <Link
            to="/todos"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-600 hover:text-brand-700"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-16 rounded-xl" />
            ))}
          </div>
        ) : todos.length === 0 ? (
          <EmptyState
            icon={ListTodo}
            title="No todos yet"
            description="Create your first task to start tracking progress right here."
            action={
              <Button
                onClick={() => {
                  setEditingTodo(null);
                  setModalOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Create Todo
              </Button>
            }
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {todos.map((todo) => {
              const overdue = isOverdue(todo.dueDate, todo.status);
              return (
                <div
                  key={todo._id}
                  className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p
                        className={`truncate font-medium ${
                          todo.status === 'completed'
                            ? 'line-through text-slate-400'
                            : 'text-slate-900'
                        }`}
                      >
                        {todo.title}
                      </p>
                      <PriorityBadge priority={todo.priority} />
                    </div>
                    {todo.description && (
                      <p className="mt-1 truncate text-sm text-slate-500">
                        {todo.description}
                      </p>
                    )}
                    <div className="mt-1.5 flex items-center gap-3 text-xs text-slate-400">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          overdue ? 'font-medium text-rose-500' : ''
                        }`}
                      >
                        <Calendar className="h-3.5 w-3.5" />
                        {todo.dueDate ? formatDate(todo.dueDate) : 'No due date'}
                        {overdue && ' (Overdue)'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={todo.status}
                      onChange={(e) => handleStatusChange(todo._id, e.target.value)}
                      className="h-8 min-w-[126px] rounded-lg border border-slate-200 bg-slate-50 pl-3 pr-8 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none"
                      aria-label="Update status"
                    >
                      <option value="pending">Pending</option>
                      <option value="in-progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTodo(todo);
                        setModalOpen(true);
                      }}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                      title="Edit todo"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(todo)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      title="Delete todo"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <TodoModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTodo(null);
        }}
        onSubmit={handleSaveTodo}
        initialData={editingTodo}
        loading={saving}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Todo"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
};

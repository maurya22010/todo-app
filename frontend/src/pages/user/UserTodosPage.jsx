import { useCallback, useEffect, useState } from 'react';
import {
  Calendar,
  LayoutGrid,
  List,
  ListTodo,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { toast } from 'sonner';
import { todoService } from '../../services/todoService';
import { useDebounce } from '../../hooks/useDebounce';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/FormFields';
import { PriorityBadge, StatusBadge } from '../../components/ui/Badges';
import { EmptyState, Skeleton } from '../../components/ui/Feedback';
import { Pagination } from '../../components/ui/Pagination';
import { TodoModal } from '../../components/todos/TodoModal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { cn, formatDate, getErrorMessage, isOverdue } from '../../utils/helpers';

export const UserTodosPage = () => {
  const [todos, setTodos] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 9, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    try {
      const data = await todoService.list({
        search: debouncedSearch,
        status,
        priority,
        sortBy,
        sortOrder,
        page,
        limit: viewMode === 'cards' ? 9 : 10,
      });
      setTodos(data.todos || []);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load todos.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, priority, sortBy, sortOrder, page, viewMode]);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, priority, sortBy, sortOrder]);

  const handleSave = async (values) => {
    setSaving(true);
    try {
      if (editingTodo) {
        await todoService.update(editingTodo._id, values);
        toast.success('Todo updated successfully.');
      } else {
        await todoService.create(values);
        toast.success('Todo created successfully.');
      }
      setModalOpen(false);
      setEditingTodo(null);
      fetchTodos();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to save todo.'));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (todoId, nextStatus) => {
    try {
      await todoService.updateStatus(todoId, nextStatus);
      toast.success('Status updated.');
      fetchTodos();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update status.'));
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await todoService.remove(deleteTarget._id);
      toast.success('Todo deleted.');
      setDeleteTarget(null);
      fetchTodos();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete todo.'));
    } finally {
      setDeleting(false);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setSortBy('createdAt');
    setSortOrder('desc');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            My Todos
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Create, organize, filter, and track all of your personal tasks.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={cn(
                'rounded-md p-1.5 transition-colors',
                viewMode === 'cards'
                  ? 'bg-brand-50 text-brand-600'
                  : 'text-slate-400 hover:text-slate-700'
              )}
              title="Card view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={cn(
                'rounded-md p-1.5 transition-colors',
                viewMode === 'table'
                  ? 'bg-brand-50 text-brand-600'
                  : 'text-slate-400 hover:text-slate-700'
              )}
              title="Table view"
            >
              <List className="h-4 w-4" />
            </button>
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
      </div>

      {/* Filters Toolbar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <div className="xl:col-span-2">
            <Input
              placeholder="Search title or description..."
              leftIcon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </Select>
          <Select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="">All Priorities</option>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </Select>
          <Select
            value={`${sortBy}:${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split(':');
              setSortBy(field);
              setSortOrder(order);
            }}
          >
            <option value="createdAt:desc">Newest First</option>
            <option value="createdAt:asc">Oldest First</option>
            <option value="dueDate:asc">Due Date (Soonest)</option>
            <option value="dueDate:desc">Due Date (Latest)</option>
            <option value="title:asc">Title (A&ndash;Z)</option>
          </Select>
        </div>
      </div>

      {/* Todo List */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : todos.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="No matching todos found"
          description={
            search || status || priority
              ? 'Try adjusting your search or filter criteria.'
              : 'Get started by adding your first todo item.'
          }
          action={
            search || status || priority ? (
              <Button variant="secondary" onClick={resetFilters}>
                Clear Filters
              </Button>
            ) : (
              <Button
                onClick={() => {
                  setEditingTodo(null);
                  setModalOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Add Todo
              </Button>
            )
          }
        />
      ) : viewMode === 'cards' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {todos.map((todo) => {
            const overdue = isOverdue(todo.dueDate, todo.status);
            return (
              <div
                key={todo._id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft transition-all hover:border-brand-300"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <PriorityBadge priority={todo.priority} />
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingTodo(todo);
                          setModalOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(todo)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <h3
                    className={cn(
                      'mt-3 text-base font-semibold leading-snug',
                      todo.status === 'completed'
                        ? 'line-through text-slate-400'
                        : 'text-slate-900'
                    )}
                  >
                    {todo.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-3 text-sm text-slate-500">
                    {todo.description || 'No description provided.'}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 text-xs',
                      overdue
                        ? 'font-semibold text-rose-500'
                        : 'text-slate-500'
                    )}
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    {todo.dueDate ? formatDate(todo.dueDate) : 'No due date'}
                  </span>

                  <select
                    value={todo.status}
                    onChange={(e) => handleStatusChange(todo._id, e.target.value)}
                    className="h-7 min-w-[116px] rounded-lg border border-slate-200 bg-slate-50 pl-2.5 pr-8 text-xs font-medium text-slate-700 focus:border-brand-500 focus:outline-none"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Task</th>
                  <th className="px-5 py-3.5 font-semibold">Priority</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Due Date</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {todos.map((todo) => {
                  const overdue = isOverdue(todo.dueDate, todo.status);
                  return (
                    <tr
                      key={todo._id}
                      className="transition-colors hover:bg-slate-50/60"
                    >
                      <td className="px-5 py-4 max-w-xs">
                        <p
                          className={cn(
                            'font-medium truncate',
                            todo.status === 'completed'
                              ? 'line-through text-slate-400'
                              : 'text-slate-900'
                          )}
                        >
                          {todo.title}
                        </p>
                        {todo.description && (
                          <p className="truncate text-xs text-slate-500">
                            {todo.description}
                          </p>
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <PriorityBadge priority={todo.priority} />
                      </td>
                      <td className="px-5 py-4">
                        <select
                          value={todo.status}
                          onChange={(e) => handleStatusChange(todo._id, e.target.value)}
                          className="h-8 min-w-[126px] rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-xs font-medium text-slate-700"
                        >
                          <option value="pending">Pending</option>
                          <option value="in-progress">In Progress</option>
                          <option value="completed">Completed</option>
                        </select>
                      </td>
                      <td
                        className={cn(
                          'px-5 py-4 whitespace-nowrap text-xs',
                          overdue ? 'font-semibold text-rose-500' : 'text-slate-500'
                        )}
                      >
                        {todo.dueDate ? formatDate(todo.dueDate) : <>&mdash;</>}
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingTodo(todo);
                              setModalOpen(true);
                            }}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            title="Edit"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(todo)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination
        page={pagination.page}
        totalPages={pagination.totalPages}
        total={pagination.total}
        limit={pagination.limit}
        onPageChange={setPage}
      />

      <TodoModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingTodo(null);
        }}
        onSubmit={handleSave}
        initialData={editingTodo}
        loading={saving}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Todo"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
};

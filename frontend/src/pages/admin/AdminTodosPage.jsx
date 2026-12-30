import { useCallback, useEffect, useState } from 'react';
import { Calendar, Eye, ListTodo, Pencil, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { adminService } from '../../services/adminService';
import { useDebounce } from '../../hooks/useDebounce';
import { Avatar } from '../../components/ui/Avatar';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/FormFields';
import { PriorityBadge, StatusBadge } from '../../components/ui/Badges';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Pagination } from '../../components/ui/Pagination';
import { EmptyState, Skeleton } from '../../components/ui/Feedback';
import { TodoModal } from '../../components/todos/TodoModal';
import { formatDate, getErrorMessage } from '../../utils/helpers';

export const AdminTodosPage = () => {
  const [todos, setTodos] = useState([]);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [userIdFilter, setUserIdFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [page, setPage] = useState(1);

  const [viewingTodo, setViewingTodo] = useState(null);
  const [editingTodo, setEditingTodo] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const loadUsersForFilter = async () => {
      try {
        const data = await adminService.getUsers({ limit: 100 });
        setUsers(data.users || []);
      } catch (_err) {
        // Ignore dropdown load error
      }
    };
    loadUsersForFilter();
  }, []);

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getTodos({
        search: debouncedSearch,
        userId: userIdFilter,
        status: statusFilter,
        priority: priorityFilter,
        page,
        limit: 10,
      });
      setTodos(data.todos || []);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch todos.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, userIdFilter, statusFilter, priorityFilter, page]);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, userIdFilter, statusFilter, priorityFilter]);

  const handleStatusChange = async (todoId, nextStatus) => {
    try {
      await adminService.updateTodo(todoId, { status: nextStatus });
      toast.success('Todo status updated.');
      fetchTodos();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update status.'));
    }
  };

  const handleSaveEdit = async (values) => {
    if (!editingTodo) return;
    setSaving(true);
    try {
      await adminService.updateTodo(editingTodo._id, values);
      toast.success('Todo updated.');
      setEditingTodo(null);
      fetchTodos();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update todo.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminService.deleteTodo(deleteTarget._id);
      toast.success('Todo deleted.');
      setDeleteTarget(null);
      fetchTodos();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete todo.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Manage User Todos
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Monitor, filter, edit, or delete todos across all registered users.
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
          <div className="xl:col-span-2">
            <Input
              placeholder="Search todos by title or description..."
              leftIcon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={userIdFilter} onChange={(e) => setUserIdFilter(e.target.value)}>
            <option value="">All Users</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name}
              </option>
            ))}
          </Select>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="completed">Completed</option>
          </Select>
          <Select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
            <option value="">All Priorities</option>
            <option value="low">Low Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="high">High Priority</option>
          </Select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : todos.length === 0 ? (
        <EmptyState
          icon={ListTodo}
          title="No todos found"
          description="Try adjusting your search or filter selections."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Todo</th>
                  <th className="px-5 py-3.5 font-semibold">Owner</th>
                  <th className="px-5 py-3.5 font-semibold">Priority</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Due Date</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {todos.map((t) => (
                  <tr
                    key={t._id}
                    className="transition-colors hover:bg-slate-50/60"
                  >
                    <td className="px-5 py-3.5 max-w-xs">
                      <p className="truncate font-medium text-slate-900">
                        {t.title}
                      </p>
                      {t.description && (
                        <p className="truncate text-xs text-slate-500">
                          {t.description}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <Avatar
                          src={t.userId?.profileImage}
                          name={t.userId?.name || '?'}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-medium text-slate-900">
                            {t.userId?.name || 'Deleted User'}
                          </p>
                          <p className="truncate text-[11px] text-slate-500">
                            {t.userId?.email || ''}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="px-5 py-3.5">
                      <select
                        value={t.status}
                        onChange={(e) => handleStatusChange(t._id, e.target.value)}
                        className="h-8 min-w-[126px] rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-xs font-medium text-slate-700"
                      >
                        <option value="pending">Pending</option>
                        <option value="in-progress">In Progress</option>
                        <option value="completed">Completed</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                      {t.dueDate ? formatDate(t.dueDate) : <>&mdash;</>}
                    </td>
                    <td className="px-5 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingTodo(t)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          title="View details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTodo(t)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                          title="Edit todo"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(t)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Delete todo"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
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

      {/* View Todo Modal */}
      <Modal
        isOpen={Boolean(viewingTodo)}
        onClose={() => setViewingTodo(null)}
        title="Todo Details"
        size="md"
      >
        {viewingTodo && (
          <div className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold text-slate-900">
                {viewingTodo.title}
              </h3>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <PriorityBadge priority={viewingTodo.priority} />
                <StatusBadge status={viewingTodo.status} />
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Calendar className="h-3.5 w-3.5" />
                  Due: {viewingTodo.dueDate ? formatDate(viewingTodo.dueDate) : 'None'}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
              {viewingTodo.description || 'No description provided.'}
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3.5">
              <Avatar
                src={viewingTodo.userId?.profileImage}
                name={viewingTodo.userId?.name}
                size="md"
              />
              <div>
                <p className="text-sm font-medium text-slate-900">
                  {viewingTodo.userId?.name || 'Unknown User'}
                </p>
                <p className="text-xs text-slate-500">
                  {viewingTodo.userId?.email}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <TodoModal
        isOpen={Boolean(editingTodo)}
        onClose={() => setEditingTodo(null)}
        onSubmit={handleSaveEdit}
        initialData={editingTodo}
        loading={saving}
        title="Edit User Todo"
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Todo"
        description={`Are you sure you want to delete "${deleteTarget?.title}"?`}
        loading={deleting}
      />
    </div>
  );
};

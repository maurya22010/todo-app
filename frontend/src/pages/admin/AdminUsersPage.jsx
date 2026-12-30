import { useCallback, useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Ban,
  CheckCircle2,
  Eye,
  Pencil,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { adminService } from '../../services/adminService';
import { useDebounce } from '../../hooks/useDebounce';
import { useAuthStore } from '../../store/useAuthStore';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PhoneInput } from '../../components/ui/PhoneInput';
import { Select, Textarea } from '../../components/ui/FormFields';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Pagination } from '../../components/ui/Pagination';
import { RoleBadge, StatusBadge } from '../../components/ui/Badges';
import { EmptyState, Skeleton } from '../../components/ui/Feedback';
import { adminUserEditSchema } from '../../utils/schemas';
import { formatDate, getErrorMessage } from '../../utils/helpers';

export const AdminUsersPage = () => {
  const currentAdmin = useAuthStore((s) => s.user);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 350);
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const [detailData, setDetailData] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const [editingUser, setEditingUser] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(adminUserEditSchema),
  });

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const data = await adminService.getUsers({
        search: debouncedSearch,
        role: roleFilter,
        status: statusFilter,
        page,
        limit: 10,
      });
      setUsers(data.users || []);
      setPagination(data.pagination);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to fetch users.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, roleFilter, statusFilter, page]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, roleFilter, statusFilter]);

  const openUserDetails = async (userId) => {
    try {
      const data = await adminService.getUserById(userId);
      setDetailData(data);
      setDetailOpen(true);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to load user details.'));
    }
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    reset({
      name: u.name || '',
      email: u.email || '',
      bio: u.bio || '',
      phone: u.phone || '',
      role: u.role || 'user',
      isActive: Boolean(u.isActive),
    });
  };

  const onSaveEdit = async (values) => {
    if (!editingUser) return;
    setSavingEdit(true);
    try {
      await adminService.updateUser(editingUser._id, values);
      toast.success('User updated successfully.');
      setEditingUser(null);
      fetchUsers();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update user.'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleToggleStatus = async (u) => {
    try {
      await adminService.toggleUserStatus(u._id, !u.isActive);
      toast.success(`User ${!u.isActive ? 'activated' : 'deactivated'}.`);
      fetchUsers();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to change user status.'));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await adminService.deleteUser(deleteTarget._id);
      toast.success('User deleted.');
      setDeleteTarget(null);
      fetchUsers();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete user.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Manage Users
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          View, edit, activate/deactivate, or remove registered accounts.
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="md:col-span-2">
            <Input
              placeholder="Search users by name or email..."
              leftIcon={Search}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
            <option value="">All Roles</option>
            <option value="user">Users</option>
            <option value="admin">Admins</option>
          </Select>
          <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </div>
      </div>

      {/* Users Table */}
      {loading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Try adjusting your search or filter selections."
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">User</th>
                  <th className="px-5 py-3.5 font-semibold">Role</th>
                  <th className="px-5 py-3.5 font-semibold">Sign-in Method</th>
                  <th className="px-5 py-3.5 font-semibold">Todos</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Joined</th>
                  <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => {
                  const isSelf = currentAdmin?._id === u._id;
                  return (
                    <tr
                      key={u._id}
                      className="transition-colors hover:bg-slate-50/60"
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <Avatar src={u.profileImage} name={u.name} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">
                              {u.name} {isSelf && <span className="text-xs text-brand-500">(You)</span>}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {u.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <RoleBadge role={u.role} />
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                        {u.authProvider === 'google' ? 'Google' : 'Email'}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                        {u.completedTodoCount || 0} / {u.todoCount || 0} done
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            u.isActive
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              u.isActive ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                          />
                          {u.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                        {formatDate(u.createdAt)}
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openUserDetails(u._id)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            title="View details"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(u)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            title="Edit user"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          {!isSelf && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(u)}
                                className={`rounded-lg p-1.5 ${
                                  u.isActive
                                    ? 'text-amber-500 hover:bg-amber-50'
                                    : 'text-emerald-500 hover:bg-emerald-50'
                                }`}
                                title={u.isActive ? 'Deactivate user' : 'Activate user'}
                              >
                                {u.isActive ? (
                                  <Ban className="h-4 w-4" />
                                ) : (
                                  <CheckCircle2 className="h-4 w-4" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(u)}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                                title="Delete user"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </>
                          )}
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

      {/* User Detail Modal */}
      <Modal
        isOpen={detailOpen}
        onClose={() => setDetailOpen(false)}
        title="User Details"
        size="lg"
      >
        {detailData && (
          <div className="space-y-6">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Avatar
                src={detailData.user.profileImage}
                name={detailData.user.name}
                size="lg"
              />
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  {detailData.user.name}
                </h3>
                <p className="text-sm text-slate-500">
                  {detailData.user.email}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <RoleBadge role={detailData.user.role} />
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs text-slate-600">
                    {detailData.user.authProvider === 'google' ? 'Google account' : 'Email & password'}
                  </span>
                  <span className="text-xs text-slate-400">
                    Joined {formatDate(detailData.user.createdAt, true)}
                  </span>
                </div>
              </div>
            </div>

            {detailData.user.bio && (
              <p className="rounded-xl bg-slate-50 p-3.5 text-sm text-slate-600">
                {detailData.user.bio}
              </p>
            )}

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Total Todos', val: detailData.todoStats.total },
                { label: 'Pending', val: detailData.todoStats.pending },
                { label: 'In Progress', val: detailData.todoStats.inProgress },
                { label: 'Completed', val: detailData.todoStats.completed },
              ].map((s) => (
                <div
                  key={s.label}
                  className="rounded-xl border border-slate-200 p-3 text-center"
                >
                  <p className="text-xl font-bold text-slate-900">{s.val}</p>
                  <p className="text-xs text-slate-500">{s.label}</p>
                </div>
              ))}
            </div>

            <div>
              <h4 className="mb-2 text-sm font-semibold text-slate-900">
                Recent Todos
              </h4>
              {detailData.recentTodos.length === 0 ? (
                <p className="text-sm text-slate-500">
                  This user hasn&apos;t created any todos yet.
                </p>
              ) : (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                  {detailData.recentTodos.map((t) => (
                    <div
                      key={t._id}
                      className="flex items-center justify-between gap-2 px-4 py-2.5 text-sm"
                    >
                      <span className="truncate font-medium text-slate-800">
                        {t.title}
                      </span>
                      <StatusBadge status={t.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={Boolean(editingUser)}
        onClose={() => setEditingUser(null)}
        title="Edit User"
        subtitle={editingUser?.email}
        size="md"
      >
        <form onSubmit={handleSubmit(onSaveEdit)} className="space-y-4">
          <Input label="Full name" error={errors.name?.message} {...register('name')} />
          <Input label="Email address" type="email" error={errors.email?.message} {...register('email')} />
          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <PhoneInput
                id="admin-user-phone"
                label="Phone"
                value={field.value}
                onChange={field.onChange}
                error={errors.phone?.message}
              />
            )}
          />
          <Textarea label="Bio" rows={2} error={errors.bio?.message} {...register('bio')} />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Role" error={errors.role?.message} {...register('role')}>
              <option value="user">User</option>
              <option value="admin">Admin</option>
            </Select>
            <div className="flex items-end pb-2">
              <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                  {...register('isActive')}
                />
                Account Active
              </label>
            </div>
          </div>
          <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
            <Button variant="secondary" onClick={() => setEditingUser(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={savingEdit}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete User Account"
        description={`Deleting "${deleteTarget?.name}" will permanently remove their account and all associated todos. This cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
};

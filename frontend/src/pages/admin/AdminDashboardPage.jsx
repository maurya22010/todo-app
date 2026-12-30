import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ListTodo,
  Loader,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { toast } from 'sonner';
import { adminService } from '../../services/adminService';
import { StatCard } from '../../components/ui/StatCard';
import { Avatar } from '../../components/ui/Avatar';
import { PriorityBadge, RoleBadge, StatusBadge } from '../../components/ui/Badges';
import { Skeleton } from '../../components/ui/Feedback';
import { formatDate, getErrorMessage } from '../../utils/helpers';

const PIE_COLORS = ['#f59e0b', '#3b82f6', '#10b981'];

export const AdminDashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await adminService.getDashboard();
        setData(res);
      } catch (err) {
        toast.error(getErrorMessage(err, 'Could not load dashboard summary.'));
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64 rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <Skeleton className="h-80 rounded-2xl lg:col-span-2" />
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  const stats = data?.stats || {};
  const charts = data?.charts || {};
  const recentUsers = data?.recentUsers || [];
  const recentTodos = data?.recentTodos || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Admin Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          A quick overview of all people and tasks in the workspace.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          title="Registered Users"
          value={stats.totalUsers}
          subtitle={`${stats.activeUsers || 0} active`}
          icon={Users}
          accent="violet"
        />
        <StatCard
          title="Total Todos"
          value={stats.totalTodos}
          subtitle="Across all users"
          icon={ListTodo}
          accent="indigo"
        />
        <StatCard
          title="Completed"
          value={stats.completedTodos}
          subtitle="Finished tasks"
          icon={CheckCircle2}
          accent="emerald"
        />
        <StatCard
          title="In Progress"
          value={stats.inProgressTodos}
          subtitle="Currently active"
          icon={Loader}
          accent="blue"
        />
        <StatCard
          title="Pending"
          value={stats.pendingTodos}
          subtitle="Not yet started"
          icon={Clock}
          accent="amber"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft lg:col-span-2">
          <h2 className="text-base font-semibold text-slate-900">
            7-Day Activity Trend
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            New user registrations and todos created over the last week.
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={charts.activityTrend || []}>
                <defs>
                  <linearGradient id="colorTodos" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid rgba(148,163,184,0.2)',
                    fontSize: '12px',
                  }}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="todos"
                  name="New Todos"
                  stroke="#6366f1"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorTodos)"
                />
                <Area
                  type="monotone"
                  dataKey="users"
                  name="New Users"
                  stroke="#10b981"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorUsers)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft">
          <h2 className="text-base font-semibold text-slate-900">
            Todos by Status
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            Current distribution across all users.
          </p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts.statusDistribution || []}
                  cx="50%"
                  cy="45%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                  nameKey="name"
                >
                  {(charts.statusDistribution || []).map((entry, idx) => (
                    <Cell key={entry.key} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid rgba(148,163,184,0.2)',
                    fontSize: '12px',
                  }}
                />
                <Legend verticalAlign="bottom" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Priority Bar Chart */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft">
        <h2 className="text-base font-semibold text-slate-900">
          Todos by Priority
        </h2>
        <p className="mb-4 text-xs text-slate-500">
          Breakdown of low, medium, and high priority tasks.
        </p>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={charts.priorityDistribution || []}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid rgba(148,163,184,0.2)',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="count" name="Todos" radius={[8, 8, 0, 0]} fill="#6366f1" barSize={48} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Users & Recent Todos */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Users
            </h2>
            <Link
              to="/admin/users"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentUsers.map((u) => (
              <div key={u._id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <Avatar src={u.profileImage} name={u.name} size="sm" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {u.name}
                    </p>
                    <p className="truncate text-xs text-slate-500">
                      {u.email}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <RoleBadge role={u.role} />
                  <span
                    className={`h-2 w-2 rounded-full ${
                      u.isActive ? 'bg-emerald-500' : 'bg-rose-500'
                    }`}
                    title={u.isActive ? 'Active' : 'Inactive'}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Recent Todos
            </h2>
            <Link
              to="/admin/todos"
              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              Manage <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentTodos.map((t) => (
              <div key={t._id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-900">
                    {t.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {t.userId?.name || 'Unknown'} &middot; {formatDate(t.createdAt)}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <PriorityBadge priority={t.priority} />
                  <StatusBadge status={t.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

import { User } from '../models/User.js';
import { Todo } from '../models/Todo.js';
import { RefreshSession } from '../models/RefreshSession.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex, safeDeleteUploadedFile } from '../utils/sanitize.js';

const getLast7DaysDates = () => {
  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - i);
    days.push({
      dateKey: d.toISOString().slice(0, 10),
      label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    });
  }
  return days;
};

export const getAdminDashboardStats = async () => {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setHours(0, 0, 0, 0);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

  const [
    totalUsers,
    activeUsers,
    totalTodos,
    todoStatusAgg,
    todoPriorityAgg,
    recentUsers,
    recentTodos,
    usersByDayAgg,
    todosByDayAgg,
  ] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ isActive: true }),
    Todo.countDocuments({}),
    Todo.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Todo.aggregate([{ $group: { _id: '$priority', count: { $sum: 1 } } }]),
    User.find({})
      .sort({ createdAt: -1 })
      .limit(6)
      .select('name email profileImage role authProvider isActive createdAt'),
    Todo.find({})
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('userId', 'name email profileImage'),
    User.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
    ]),
    Todo.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
    ]),
  ]);

  const statusMap = { pending: 0, 'in-progress': 0, completed: 0 };
  for (const row of todoStatusAgg) {
    if (statusMap[row._id] !== undefined) {
      statusMap[row._id] = row.count;
    }
  }

  const priorityMap = { low: 0, medium: 0, high: 0 };
  for (const row of todoPriorityAgg) {
    if (priorityMap[row._id] !== undefined) {
      priorityMap[row._id] = row.count;
    }
  }

  const usersByDayMap = new Map(usersByDayAgg.map((r) => [r._id, r.count]));
  const todosByDayMap = new Map(todosByDayAgg.map((r) => [r._id, r.count]));

  const activityTrend = getLast7DaysDates().map(({ dateKey, label }) => ({
    date: label,
    users: usersByDayMap.get(dateKey) || 0,
    todos: todosByDayMap.get(dateKey) || 0,
  }));

  return {
    stats: {
      totalUsers,
      activeUsers,
      inactiveUsers: totalUsers - activeUsers,
      totalTodos,
      completedTodos: statusMap.completed,
      pendingTodos: statusMap.pending,
      inProgressTodos: statusMap['in-progress'],
    },
    charts: {
      statusDistribution: [
        { name: 'Pending', value: statusMap.pending, key: 'pending' },
        { name: 'In Progress', value: statusMap['in-progress'], key: 'in-progress' },
        { name: 'Completed', value: statusMap.completed, key: 'completed' },
      ],
      priorityDistribution: [
        { name: 'Low', count: priorityMap.low },
        { name: 'Medium', count: priorityMap.medium },
        { name: 'High', count: priorityMap.high },
      ],
      activityTrend,
    },
    recentUsers,
    recentTodos,
  };
};

export const listAllUsers = async (query = {}) => {
  const {
    search = '',
    role = '',
    status = '',
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 10,
  } = query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));
  const filter = {};

  if (role && ['user', 'admin'].includes(role)) {
    filter.role = role;
  }
  if (status === 'active') {
    filter.isActive = true;
  } else if (status === 'inactive') {
    filter.isActive = false;
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ name: regex }, { email: regex }];
  }

  const allowedSort = ['createdAt', 'name', 'email', 'role'];
  const sortField = allowedSort.includes(sortBy) ? sortBy : 'createdAt';
  const direction = sortOrder === 'asc' ? 1 : -1;

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ [sortField]: direction })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    User.countDocuments(filter),
  ]);

  const userIds = users.map((u) => u._id);
  const todoCounts = await Todo.aggregate([
    { $match: { userId: { $in: userIds } } },
    {
      $group: {
        _id: '$userId',
        total: { $sum: 1 },
        completed: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
        },
      },
    },
  ]);
  const countMap = new Map(todoCounts.map((c) => [c._id.toString(), c]));

  const usersWithStats = users.map((user) => {
    const obj = user.toJSON();
    const stat = countMap.get(user._id.toString());
    obj.todoCount = stat?.total || 0;
    obj.completedTodoCount = stat?.completed || 0;
    return obj;
  });

  return {
    users: usersWithStats,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

export const getAdminUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  const [todoStatsAgg, recentTodos] = await Promise.all([
    Todo.aggregate([
      { $match: { userId: user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Todo.find({ userId: user._id }).sort({ createdAt: -1 }).limit(10),
  ]);

  const stats = { total: 0, pending: 0, inProgress: 0, completed: 0 };
  for (const row of todoStatsAgg) {
    stats.total += row.count;
    if (row._id === 'pending') stats.pending = row.count;
    if (row._id === 'in-progress') stats.inProgress = row.count;
    if (row._id === 'completed') stats.completed = row.count;
  }

  return {
    user: user.toJSON(),
    todoStats: stats,
    recentTodos,
  };
};

export const adminUpdateUser = async (adminId, targetUserId, data) => {
  const user = await User.findById(targetUserId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (data.email && data.email !== user.email) {
    const exists = await User.findOne({
      email: data.email,
      _id: { $ne: targetUserId },
    });
    if (exists) {
      throw new ApiError(409, 'Email address is already taken.');
    }
    user.email = data.email;
  }

  if (adminId.toString() === targetUserId.toString()) {
    if (data.role === 'user') {
      throw new ApiError(400, 'You cannot remove your own admin role.');
    }
    if (data.isActive === false) {
      throw new ApiError(400, 'You cannot deactivate your own account.');
    }
  }

  if (data.name !== undefined) user.name = data.name;
  if (data.bio !== undefined) user.bio = data.bio;
  if (data.phone !== undefined) user.phone = data.phone;
  if (data.role !== undefined) user.role = data.role;
  if (data.isActive !== undefined) {
    user.isActive = data.isActive;
    if (!data.isActive) {
      await RefreshSession.deleteMany({ userId: user._id });
    }
  }

  await user.save();
  return user.toJSON();
};

export const adminToggleUserStatus = async (adminId, targetUserId, isActive) => {
  if (adminId.toString() === targetUserId.toString() && !isActive) {
    throw new ApiError(400, 'You cannot deactivate your own account.');
  }

  const user = await User.findByIdAndUpdate(
    targetUserId,
    { $set: { isActive } },
    { new: true }
  );
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (!isActive) {
    await RefreshSession.deleteMany({ userId: user._id });
  }

  return user.toJSON();
};

export const adminDeleteUser = async (adminId, targetUserId) => {
  if (adminId.toString() === targetUserId.toString()) {
    throw new ApiError(400, 'You cannot delete your own account.');
  }

  const user = await User.findById(targetUserId);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  safeDeleteUploadedFile(user.profileImage);

  await Promise.all([
    Todo.deleteMany({ userId: user._id }),
    RefreshSession.deleteMany({ userId: user._id }),
    User.findByIdAndDelete(user._id),
  ]);

  return { id: user._id };
};

export const listAllTodos = async (query = {}) => {
  const {
    search = '',
    status = '',
    priority = '',
    userId = '',
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 10,
  } = query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));
  const filter = {};

  if (status && ['pending', 'in-progress', 'completed'].includes(status)) {
    filter.status = status;
  }
  if (priority && ['low', 'medium', 'high'].includes(priority)) {
    filter.priority = priority;
  }
  if (userId && /^[a-fA-F0-9]{24}$/.test(userId)) {
    filter.userId = userId;
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const allowedSort = ['createdAt', 'updatedAt', 'dueDate', 'priority', 'status', 'title'];
  const sortField = allowedSort.includes(sortBy) ? sortBy : 'createdAt';
  const direction = sortOrder === 'asc' ? 1 : -1;

  const [todos, total] = await Promise.all([
    Todo.find(filter)
      .populate('userId', 'name email profileImage role isActive')
      .sort({ [sortField]: direction, _id: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Todo.countDocuments(filter),
  ]);

  return {
    todos,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

export const getAdminTodoById = async (todoId) => {
  const todo = await Todo.findById(todoId).populate(
    'userId',
    'name email profileImage role isActive createdAt'
  );
  if (!todo) {
    throw new ApiError(404, 'Todo not found');
  }
  return todo;
};

export const adminUpdateTodo = async (todoId, data) => {
  const todo = await Todo.findByIdAndUpdate(
    todoId,
    { $set: data },
    { new: true, runValidators: true }
  ).populate('userId', 'name email profileImage role isActive');
  if (!todo) {
    throw new ApiError(404, 'Todo not found');
  }
  return todo;
};

export const adminDeleteTodo = async (todoId) => {
  const todo = await Todo.findByIdAndDelete(todoId);
  if (!todo) {
    throw new ApiError(404, 'Todo not found');
  }
  return todo;
};

import mongoose from 'mongoose';
import { Todo } from '../models/Todo.js';
import { ApiError } from '../utils/ApiError.js';
import { escapeRegex } from '../utils/sanitize.js';

const SORT_FIELDS = {
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  dueDate: 'dueDate',
  priority: 'priority',
  status: 'status',
  title: 'title',
};

export const getUserTodoStats = async (userId) => {
  const objectId = new mongoose.Types.ObjectId(userId);
  const aggregated = await Todo.aggregate([
    { $match: { userId: objectId } },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);

  const counts = {
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  };

  for (const row of aggregated) {
    counts.total += row.count;
    if (row._id === 'pending') counts.pending = row.count;
    if (row._id === 'in-progress') counts.inProgress = row.count;
    if (row._id === 'completed') counts.completed = row.count;
  }

  return counts;
};

export const createTodo = async (userId, data) => {
  const todo = await Todo.create({
    ...data,
    userId,
  });
  return todo;
};

export const listUserTodos = async (userId, query = {}) => {
  const {
    search = '',
    status = '',
    priority = '',
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 10,
  } = query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));
  const filter = { userId };

  if (status && ['pending', 'in-progress', 'completed'].includes(status)) {
    filter.status = status;
  }
  if (priority && ['low', 'medium', 'high'].includes(priority)) {
    filter.priority = priority;
  }
  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: regex }, { description: regex }];
  }

  const sortField = SORT_FIELDS[sortBy] || 'createdAt';
  const direction = sortOrder === 'asc' ? 1 : -1;

  const [todos, total, stats] = await Promise.all([
    Todo.find(filter)
      .sort({ [sortField]: direction, _id: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum),
    Todo.countDocuments(filter),
    getUserTodoStats(userId),
  ]);

  return {
    todos,
    stats,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.ceil(total / limitNum) || 1,
    },
  };
};

export const getUserTodoById = async (userId, todoId) => {
  const todo = await Todo.findOne({ _id: todoId, userId });
  if (!todo) {
    throw new ApiError(404, 'Todo not found');
  }
  return todo;
};

export const updateUserTodo = async (userId, todoId, data) => {
  const todo = await Todo.findOneAndUpdate(
    { _id: todoId, userId },
    { $set: data },
    { new: true, runValidators: true }
  );
  if (!todo) {
    throw new ApiError(404, 'Todo not found');
  }
  return todo;
};

export const updateUserTodoStatus = async (userId, todoId, status) => {
  const todo = await Todo.findOneAndUpdate(
    { _id: todoId, userId },
    { $set: { status } },
    { new: true, runValidators: true }
  );
  if (!todo) {
    throw new ApiError(404, 'Todo not found');
  }
  return todo;
};

export const deleteUserTodo = async (userId, todoId) => {
  const todo = await Todo.findOneAndDelete({ _id: todoId, userId });
  if (!todo) {
    throw new ApiError(404, 'Todo not found');
  }
  return todo;
};

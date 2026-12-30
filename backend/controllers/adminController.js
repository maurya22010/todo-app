import { asyncHandler } from '../utils/asyncHandler.js';
import * as adminService from '../services/adminService.js';

export const getDashboard = asyncHandler(async (_req, res) => {
  const data = await adminService.getAdminDashboardStats();
  res.status(200).json({
    success: true,
    data,
  });
});

export const getUsers = asyncHandler(async (req, res) => {
  const data = await adminService.listAllUsers(req.query);
  res.status(200).json({
    success: true,
    data,
  });
});

export const getUserById = asyncHandler(async (req, res) => {
  const data = await adminService.getAdminUserById(req.params.id);
  res.status(200).json({
    success: true,
    data,
  });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await adminService.adminUpdateUser(req.user._id, req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'User updated successfully.',
    data: { user },
  });
});

export const toggleUserStatus = asyncHandler(async (req, res) => {
  const user = await adminService.adminToggleUserStatus(
    req.user._id,
    req.params.id,
    req.body.isActive
  );
  res.status(200).json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully.`,
    data: { user },
  });
});

export const deleteUser = asyncHandler(async (req, res) => {
  await adminService.adminDeleteUser(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'User and associated todos deleted successfully.',
  });
});

export const getTodos = asyncHandler(async (req, res) => {
  const data = await adminService.listAllTodos(req.query);
  res.status(200).json({
    success: true,
    data,
  });
});

export const getTodoById = asyncHandler(async (req, res) => {
  const todo = await adminService.getAdminTodoById(req.params.id);
  res.status(200).json({
    success: true,
    data: { todo },
  });
});

export const updateTodo = asyncHandler(async (req, res) => {
  const todo = await adminService.adminUpdateTodo(req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Todo updated successfully.',
    data: { todo },
  });
});

export const deleteTodo = asyncHandler(async (req, res) => {
  await adminService.adminDeleteTodo(req.params.id);
  res.status(200).json({
    success: true,
    message: 'Todo deleted successfully.',
  });
});

import { asyncHandler } from '../utils/asyncHandler.js';
import * as todoService from '../services/todoService.js';

export const createTodo = asyncHandler(async (req, res) => {
  const todo = await todoService.createTodo(req.user._id, req.body);
  res.status(201).json({
    success: true,
    message: 'Todo created successfully.',
    data: { todo },
  });
});

export const getTodos = asyncHandler(async (req, res) => {
  const result = await todoService.listUserTodos(req.user._id, req.query);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const getTodoById = asyncHandler(async (req, res) => {
  const todo = await todoService.getUserTodoById(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    data: { todo },
  });
});

export const updateTodo = asyncHandler(async (req, res) => {
  const todo = await todoService.updateUserTodo(req.user._id, req.params.id, req.body);
  res.status(200).json({
    success: true,
    message: 'Todo updated successfully.',
    data: { todo },
  });
});

export const updateTodoStatus = asyncHandler(async (req, res) => {
  const todo = await todoService.updateUserTodoStatus(
    req.user._id,
    req.params.id,
    req.body.status
  );
  res.status(200).json({
    success: true,
    message: 'Todo status updated.',
    data: { todo },
  });
});

export const deleteTodo = asyncHandler(async (req, res) => {
  await todoService.deleteUserTodo(req.user._id, req.params.id);
  res.status(200).json({
    success: true,
    message: 'Todo deleted successfully.',
  });
});

import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  adminUpdateUserSchema,
  adminUpdateUserStatusSchema,
  idParamSchema,
  updateTodoSchema,
} from '../utils/validation.js';

const router = Router();

// Strictly protect all admin APIs
router.use(protect, authorize('admin'));

router.get('/dashboard', adminController.getDashboard);

// Manage users
router.get('/users', adminController.getUsers);
router.get('/users/:id', validate(idParamSchema, 'params'), adminController.getUserById);
router.put(
  '/users/:id',
  validate(idParamSchema, 'params'),
  validate(adminUpdateUserSchema),
  adminController.updateUser
);
router.patch(
  '/users/:id/status',
  validate(idParamSchema, 'params'),
  validate(adminUpdateUserStatusSchema),
  adminController.toggleUserStatus
);
router.delete('/users/:id', validate(idParamSchema, 'params'), adminController.deleteUser);

// Manage todos across all users
router.get('/todos', adminController.getTodos);
router.get('/todos/:id', validate(idParamSchema, 'params'), adminController.getTodoById);
router.put(
  '/todos/:id',
  validate(idParamSchema, 'params'),
  validate(updateTodoSchema),
  adminController.updateTodo
);
router.delete('/todos/:id', validate(idParamSchema, 'params'), adminController.deleteTodo);

export default router;

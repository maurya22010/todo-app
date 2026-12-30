import { Router } from 'express';
import * as todoController from '../controllers/todoController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import {
  createTodoSchema,
  idParamSchema,
  updateTodoSchema,
  updateTodoStatusSchema,
} from '../utils/validation.js';

const router = Router();

router.use(protect);

router.post('/', validate(createTodoSchema), todoController.createTodo);
router.get('/', todoController.getTodos);
router.get('/:id', validate(idParamSchema, 'params'), todoController.getTodoById);
router.put(
  '/:id',
  validate(idParamSchema, 'params'),
  validate(updateTodoSchema),
  todoController.updateTodo
);
router.patch(
  '/:id/status',
  validate(idParamSchema, 'params'),
  validate(updateTodoStatusSchema),
  todoController.updateTodoStatus
);
router.delete('/:id', validate(idParamSchema, 'params'), todoController.deleteTodo);

export default router;

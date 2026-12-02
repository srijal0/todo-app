import { Router } from 'express';
import * as todoController from '../controllers/todoController.js';

export const todoRouter = Router();

todoRouter.get('/', todoController.listTodos);
todoRouter.get('/stats', todoController.getTodoStats);
todoRouter.delete('/completed', todoController.clearCompleted);

todoRouter.post('/', todoController.createTodo);
todoRouter.get('/:id', todoController.getTodoById);
todoRouter.put('/:id', todoController.updateTodo);
todoRouter.patch('/:id', todoController.updateTodo);
todoRouter.patch('/:id/toggle', todoController.toggleTodo);
todoRouter.delete('/:id', todoController.deleteTodo);

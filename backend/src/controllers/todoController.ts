import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/AppError.js';
import * as todoRepo from '../repositories/todoRepository.js';
import {
  createTodoSchema,
  listTodosQuerySchema,
  updateTodoSchema,
  uuidParamSchema,
} from '../validators/todoValidator.js';

export async function listTodos(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const query = listTodosQuerySchema.parse(req.query);
    const [todos, stats, categories] = await Promise.all([
      todoRepo.findAllTodos(query),
      todoRepo.getTodoStats(),
      todoRepo.getDistinctCategories(),
    ]);

    res.status(200).json({ todos, stats, categories });
  } catch (err) {
    next(err);
  }
}

export async function getTodoStats(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const stats = await todoRepo.getTodoStats();
    res.status(200).json({ stats });
  } catch (err) {
    next(err);
  }
}

export async function getTodoById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const todo = await todoRepo.findTodoById(id);
    if (!todo) {
      throw new AppError('Todo not found', 404, 'TODO_NOT_FOUND');
    }
    res.status(200).json({ todo });
  } catch (err) {
    next(err);
  }
}

export async function createTodo(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payload = createTodoSchema.parse(req.body);
    const todo = await todoRepo.createTodo(payload);
    res.status(201).json({ todo });
  } catch (err) {
    next(err);
  }
}

export async function updateTodo(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const payload = updateTodoSchema.parse(req.body);
    const todo = await todoRepo.updateTodo(id, payload);
    if (!todo) {
      throw new AppError('Todo not found', 404, 'TODO_NOT_FOUND');
    }
    res.status(200).json({ todo });
  } catch (err) {
    next(err);
  }
}

export async function toggleTodo(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const todo = await todoRepo.toggleTodoCompleted(id);
    if (!todo) {
      throw new AppError('Todo not found', 404, 'TODO_NOT_FOUND');
    }
    res.status(200).json({ todo });
  } catch (err) {
    next(err);
  }
}

export async function deleteTodo(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = uuidParamSchema.parse(req.params);
    const deleted = await todoRepo.deleteTodo(id);
    if (!deleted) {
      throw new AppError('Todo not found', 404, 'TODO_NOT_FOUND');
    }
    res.status(200).json({ message: 'Todo deleted successfully', id });
  } catch (err) {
    next(err);
  }
}

export async function clearCompleted(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const deletedCount = await todoRepo.clearCompletedTodos();
    res.status(200).json({
      message: 'Completed todos cleared',
      deletedCount,
    });
  } catch (err) {
    next(err);
  }
}

import { Router } from 'express';
import type { TaskStatus } from '../../../shared/types.ts';
import type { TaskSortField } from './task.service.ts';
import { taskService } from './task.service.ts';
import { accessFilter } from '../../config/permissions.ts';

const router = Router();

const isTaskStatus = (value: unknown): value is TaskStatus =>
    value === 'todo' || value === 'in-progress' || value === 'done';

const isTaskSortField = (value: unknown): value is TaskSortField =>
    value === 'order' || value === 'createdAt' || value === 'status';

router
    .get('/', async (req, res) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const { status, sortBy, sortOrder, search } = req.query;
        if (status !== undefined && status !== '' && !isTaskStatus(status)) {
            return res.status(400).json({ message: 'Invalid task status filter' });
        }
        if (sortBy !== undefined && !isTaskSortField(sortBy)) {
            return res.status(400).json({ message: 'Invalid task sort field' });
        }
        if (sortOrder !== undefined && sortOrder !== 'asc' && sortOrder !== 'desc') {
            return res.status(400).json({ message: 'Invalid task sort order' });
        }

        const tasks = await taskService.listTasks(req.user, {
            ...(typeof search === 'string' ? { search } : {}),
            ...(isTaskStatus(status) ? { status } : {}),
            sortBy: isTaskSortField(sortBy) ? sortBy : 'order',
            sortOrder: sortOrder === 'desc' ? 'desc' : 'asc',
        });
        return res.json({ data: tasks });
    })
    .post('/', async (req, res) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const { title } = req.body;
        if (!title) {
            return res.status(400).json({ message: 'Title is required' });
        }
        const task = await taskService.createTask(req.user, req.body);
        return res.status(201).json({ data: task, message: 'Task created successfully' });
    })
    .patch('/:id', async (req, res) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const { id } = req.params;
        const task = await taskService.findTaskForUser(id, req.user);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        const { title, description, status, assignedTo, order } = req.body;
        if (status !== undefined && !isTaskStatus(status)) {
            return res.status(400).json({ message: 'Invalid task status' });
        }
        if (order !== undefined && (typeof order !== 'number' || !Number.isFinite(order))) {
            return res.status(400).json({ message: 'Task order must be a finite number' });
        }
        if (title !== undefined) task.title = title;
        if (description !== undefined) task.description = description;
        if (status !== undefined && status !== task.status) {
            task.status = status;
            task.order = await taskService.nextOrder(req.user, status);
        }
        if (assignedTo !== undefined) task.assignedTo = assignedTo;
        if (order !== undefined) task.order = order;
        await task.save();
        return res.json({ data: task, message: 'Task updated successfully' });
    })
    .delete('/:id', async (req, res) => {
        try {
           accessFilter(req.user, 'delete', 'task');
        } catch (error) {
            return res.status(403).json({ message: 'Access denied' });
        }
        if (!req.user) {
            return res.status(401).json({ message: 'Authentication required' });
        }
        const { id } = req.params;
        const task = await taskService.findTaskForUser(id, req.user);
        if (!task) {
            return res.status(404).json({ message: 'Task not found' });
        }
        await task.deleteOne();
        return res.json({ message: 'Task deleted successfully' });
    });


export default router;
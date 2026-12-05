import { Task } from '../../models/task.model.ts';
import type { CreateTaskPayload, TaskStatus } from '../../../shared/types.ts';
import type { AuthenticatedUser } from '../../middlewares/auth.middleware.ts';

export type TaskSortField = 'order' | 'createdAt' | 'status';

export interface TaskListFilters {
    search?: string;
    status?: TaskStatus;
    sortBy: TaskSortField;
    sortOrder: 'asc' | 'desc';
}

const accessFilter = (user: AuthenticatedUser) =>
    user.role === 'admin'
        ? {}
        : { $or: [{ createdBy: user.id }, { assignedTo: user.id }] };

const escapeRegex = (value: string) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const taskService = {
    listTasks: (user: AuthenticatedUser, filters: TaskListFilters) => {
        const search = filters.search?.trim();
        const filter = {
            ...accessFilter(user),
            ...(filters.status ? { status: filters.status } : {}),
            ...(search ? {
                title: { $regex: escapeRegex(search), $options: 'i' },
            } : {}),
        };

        const direction = filters.sortOrder === 'asc' ? 1 : -1;
        const sort: Record<string, 1 | -1> = {
            [filters.sortBy]: direction,
            _id: 1,
        };
        if (filters.sortBy === 'order') {
            sort.createdAt = 1;
        }

        return Task.find(filter).sort(sort);
    },

    nextOrder: async (user: AuthenticatedUser, status: TaskStatus) => {
        const lastTask = await Task.findOne({ ...accessFilter(user), status })
            .sort({ order: -1, _id: 1 })
            .select('order')
            .lean();

        return typeof lastTask?.order === 'number' ? lastTask.order + 1000 : 0;
    },

    createTask: async (user: AuthenticatedUser, payload: CreateTaskPayload) => {
        const status = payload.status ?? 'todo';
        const order = await taskService.nextOrder(user, status);
        return Task.create({ ...payload, status, order, createdBy: user.id });
    },

    findTaskForUser: (id: string, user: AuthenticatedUser) => {
        const filter = user.role === 'admin'
            ? { _id: id }
            : {
                _id: id,
                $or: [{ createdBy: user.id }, { assignedTo: user.id }]
            };
        return Task.findOne(filter);
    },
};

import { ITask, IUser } from "../../../shared/types";
import api from "../utils/axios";

export interface TaskQueryParams {
    search?: string;
    status?: string;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

export const fetchTasks = (params: TaskQueryParams) =>
    api.get<{data: ITask[]}>('/tasks', { params }).then((res) => res.data?.data);

export const createTask = (data: { title: string; status?: string }) =>
    api.post<{data: ITask}>('/tasks', data).then((res) => res.data.data);

export const updateTask = (id: string, data: Partial<ITask>) =>
    api.patch<{data: ITask}>(`/tasks/${id}`, data).then((res) => res.data.data);

export const deleteTask = (id: string) =>
    api.delete(`/tasks/${id}`);

export const fetchUsers = (params?: TaskQueryParams) =>
    api.get<{data: IUser[]}>('/users', { params }).then((res) => res.data?.data);
export type UserRole = 'user' | 'admin' | 'manager';

export type TaskStatus = 'todo' | 'in-progress' | 'done';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface ITask {
  _id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  assignedTo: string | IUser; // ObjectId string or populated IUser
  createdBy: string | IUser;
  createdAt?: string;
  updatedAt?: string;
  order: number;
}

// Auth & CRUD DTOs (Data Transfer Objects)
export interface AuthResponse {
  token: string;
  user: IUser;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload extends LoginPayload {
  name: string;
  role?: UserRole;
}

export interface CreateTaskPayload {
  title: string;
  description?: string;
  status?: TaskStatus;
  assignedTo?: string;
}

export interface UpdateTaskPayload extends Partial<CreateTaskPayload> {}
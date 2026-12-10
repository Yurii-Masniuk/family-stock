import { Pagination } from "./families";

export interface Task {
    _id: string;
    createdAt: string;
    updatedAt: string;
    familyId: string;
    title: string;
    notes: string;
    assignedTo: string | null;
    dueAt: string | null;
    addedBy: string | null;
    completedBy: string | null;
    completedAt: string | null;
};  

export interface GetTasksParams {
    page?: number;
    limit?: number;
    completed?: boolean;
};

export interface GetTasksResponse {
    data: Task[];
    pagination: Pagination;
};

export interface CreateTaskPayload {
    title: string;
    notes?: string;
    assignedTo?: string | null;
    dueAt?: string | null;
};

export interface CreateTaskResponse {
    data: Task;
};

export interface GetTaskByIdParams {
    familyId: string;
    taskId: string;
};

export interface GetTaskByIdResponse {
    data: Task;
};

export interface UpdateTaskPayload {
    title?: string;
    notes?: string;
    assignedTo?: string | null;
    dueAt?: string | null;
};

export interface UpdateTaskResponse {
  data: Task;
};

export interface UpdateTaskCompletionPayload {
    completed: boolean;
};

export interface GetTaskCompletionParams {
    familyId: string;
    taskId: string;
};

export interface UpdateTaskCompletionResponse {
    data: Task;
};
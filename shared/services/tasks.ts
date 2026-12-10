import {
    CreateTaskPayload,
    CreateTaskResponse,
    GetTaskByIdParams,
    GetTaskByIdResponse,
    GetTaskCompletionParams,
    GetTasksParams,
    GetTasksResponse,
    UpdateTaskCompletionPayload,
    UpdateTaskCompletionResponse,
    UpdateTaskPayload,
    UpdateTaskResponse
} from "@/types/tasks";
import { proxyServer } from "./server-config";

export const getTasks = async (familyId: string, params?: GetTasksParams) => {
    const res = await proxyServer.get<GetTasksResponse>(`/families/${familyId}/tasks`, { params });
    return res.data;
};

export const createTask = async (familyId: string, body: CreateTaskPayload) => {
    const res = await proxyServer.post<CreateTaskResponse>(`/families/${familyId}/tasks`, body);
    return res.data;
};

export const getTaskById = async ({ familyId, taskId }: GetTaskByIdParams) => {
    const res = await proxyServer.get<GetTaskByIdResponse>(`/families/${familyId}/tasks/${taskId}`);
    return res.data;
};

export const updateTaskById = async ({ familyId, taskId }: GetTaskByIdParams, body: UpdateTaskPayload) => {
    const res = await proxyServer.patch<UpdateTaskResponse>(`/families/${familyId}/tasks/${taskId}`, body);
    return res.data;
};

export const deleteTaskById = async ({ familyId, taskId }: GetTaskByIdParams) => {
    const res = await proxyServer.delete<null>(`/families/${familyId}/tasks/${taskId}`);
    return res.data;
};

export const updateTaskCompletion = async ({ familyId, taskId }: GetTaskCompletionParams, body: UpdateTaskCompletionPayload) => {
    const res = await proxyServer.patch<UpdateTaskCompletionResponse>(`/families/${familyId}/tasks/${taskId}/completion`, body);
    return res.data;
};
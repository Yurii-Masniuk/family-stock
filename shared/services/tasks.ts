import { CreateTaskPayload, CreateTaskResponse, GetTasksParams, GetTasksResponse } from "@/types/tasks";
import { proxyServer } from "./server-config";

export const getTasks = async (familyId: string, params?: GetTasksParams) => {
    const res = await proxyServer.get<GetTasksResponse>(`/families/${familyId}/tasks`, { params });
    return res.data;
};

export const createTask = async (familyId: string, body: CreateTaskPayload) => {
    const res = await proxyServer.post<CreateTaskResponse>(`/families/${familyId}/tasks`, body);
    return res.data;
};
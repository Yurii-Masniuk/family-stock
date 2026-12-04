import { CreateFamilyPayload, Family, GetFamiliesParams, GetFamiliesResponse, GetFamilyByIdResponse } from "@/types/families";
import { proxyServer } from "./server-config";

export const getFamilies = async (params?: GetFamiliesParams) => {
    const res = await proxyServer.get<GetFamiliesResponse>('/families', { params });
    return res.data;
};

export const createFamily = async (body: CreateFamilyPayload) => {
    const res = await proxyServer.post<Family>('/families', body);
    return res.data;
};

export const getFamilyById = async (id: string) => {
    const res = await proxyServer.get<GetFamilyByIdResponse>(`/families/${id}`);
    return res.data;
};
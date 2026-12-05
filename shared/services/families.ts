import {
    CreateFamilyPayload,
    CreateFamilyResponse,
    GetFamiliesParams,
    GetFamiliesResponse,
    GetFamilyByIdResponse,
    GetMembersResponse,
    UpdateFamilyPayload,
    UpdateFamilyResponse,
    UpdateOwnerPayload,
    UpdateOwnerResponse
} from "@/types/families";
import { proxyServer } from "./server-config";

export const getFamilies = async (params?: GetFamiliesParams) => {
    const res = await proxyServer.get<GetFamiliesResponse>('/families', { params });
    return res.data;
};

export const createFamily = async (body: CreateFamilyPayload) => {
    const res = await proxyServer.post<CreateFamilyResponse>('/families', body);
    return res.data;
};

export const getFamilyById = async (id: string) => {
    const res = await proxyServer.get<GetFamilyByIdResponse>(`/families/${id}`);
    return res.data;
};

export const updateFamily = async (id: string, body: UpdateFamilyPayload) => {
    const res = await proxyServer.patch<UpdateFamilyResponse>(`/families/${id}`, body);
    return res.data;
};

export const deleteFamily = async (id: string) => {
    const res = await proxyServer.delete<void>(`/families/${id}`);
    return res.data;
};

export const getMemberProfiles = async (id: string) => {
    const res = await proxyServer.get<GetMembersResponse>(`/families/${id}/members`);
    return res.data;
};

export const updateCurrentOwner = async (id: string, body: UpdateOwnerPayload) => {
    const res = await proxyServer.patch<UpdateOwnerResponse>(`/families/${id}/owner`, body);
    return res.data;
};
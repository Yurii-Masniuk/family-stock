import {
    CreateFamilyPayload,
    CreateFamilyResponse,
    CreateInvitationPayload,
    CreateInvitationResponse,
    GetFamiliesParams,
    GetFamiliesResponse,
    GetFamilyByIdResponse,
    GetMembersResponse,
    RemoveMemberParams,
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

export const getFamilyById = async (familyId: string) => {
    const res = await proxyServer.get<GetFamilyByIdResponse>(`/families/${familyId}`);
    return res.data;
};

export const updateFamily = async (familyId: string, body: UpdateFamilyPayload) => {
    const res = await proxyServer.patch<UpdateFamilyResponse>(`/families/${familyId}`, body);
    return res.data;
};

export const deleteFamily = async (familyId: string) => {
    const res = await proxyServer.delete<void>(`/families/${familyId}`);
    return res.data;
};

export const getMemberProfiles = async (familyId: string) => {
    const res = await proxyServer.get<GetMembersResponse>(`/families/${familyId}/members`);
    return res.data;
};

export const updateCurrentOwner = async (familyId: string, body: UpdateOwnerPayload) => {
    const res = await proxyServer.patch<UpdateOwnerResponse>(`/families/${familyId}/owner`, body);
    return res.data;
};

export const removeFamilyMember = async ({familyId, userId}: RemoveMemberParams): Promise<void> => {
    const res = await proxyServer.delete<void>(`/families/${familyId}/members/${userId}`);
    return res.data;
};

export const createInvitation = async (familyId: string, body: CreateInvitationPayload) => {
    const res = await proxyServer.post<CreateInvitationResponse>(`/families/${familyId}/invitation`, body);
    return res.data;
};

export const revokeInvitation = async (familyId: string) => {
    const res = await proxyServer.delete<void>(`/families/${familyId}/invitation`);
    return res.data;
};
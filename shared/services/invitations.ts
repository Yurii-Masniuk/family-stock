import { AcceptInvitationResponse, GetInvitationPreviewResponse } from "@/types/invitations";
import { proxyServer } from "./server-config";

export const getInvitationPreview = async (token: string) => {
    const res = await proxyServer.get<GetInvitationPreviewResponse>(`/invitations/${token}`);
    return res.data;
};

export const acceptInvitation = async (token: string) => {
    const res = await proxyServer.post<AcceptInvitationResponse>(`/invitations/${token}/accept`);
    return res.data;
};
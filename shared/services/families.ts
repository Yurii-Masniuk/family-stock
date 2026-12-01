import { GetFamiliesParams, GetFamiliesResponse } from "@/types/families";
import { proxyServer } from "./server-config";

export const getFamilies = async (params?: GetFamiliesParams) => {
    const res = await proxyServer.get<GetFamiliesResponse>('/families', { params });
    return res.data;
};
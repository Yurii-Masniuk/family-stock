import { GetCategoriesParams, GetCategoriesResponse } from "@/types/categories";
import { proxyServer } from "./server-config";

export const getCategories = async (familyId: string, params?: GetCategoriesParams) => {
    const res = await proxyServer.get<GetCategoriesResponse>(`/families/${familyId}/categories`, { params });
    return res.data;
};
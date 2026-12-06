import { CreateCategoryProduct, CreateCategoryProductResponse, GetCategoriesParams, GetCategoriesResponse } from "@/types/categories";
import { proxyServer } from "./server-config";

export const getCategories = async (familyId: string, params?: GetCategoriesParams) => {
    const res = await proxyServer.get<GetCategoriesResponse>(`/families/${familyId}/categories`, { params });
    return res.data;
};

export const createCategory = async (familyId: string, body: CreateCategoryProduct) => {
    const res = await proxyServer.post<CreateCategoryProductResponse>(`/families/${familyId}/categories`, body);
    return res.data;
};
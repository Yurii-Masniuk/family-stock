import {
    CreateCategoryProduct,
    CreateCategoryProductResponse,
    GetCategoriesParams,
    GetCategoriesResponse,
    GetCategoryByIdParams,
    GetCategoryByIdResponse,
    UpdateCategoryProductPayload,
    UpdateCategoryProductResponse,
} from "@/types/categories";
import { proxyServer } from "./server-config";

export const getCategories = async (familyId: string, params?: GetCategoriesParams) => {
    const res = await proxyServer.get<GetCategoriesResponse>(`/families/${familyId}/categories`, { params });
    return res.data;
};

export const createCategory = async (familyId: string, body: CreateCategoryProduct) => {
    const res = await proxyServer.post<CreateCategoryProductResponse>(`/families/${familyId}/categories`, body);
    return res.data;
};

export const getCategoryById = async ({ familyId, categoryId }: GetCategoryByIdParams) => {
    const res = await proxyServer.get<GetCategoryByIdResponse>(`/families/${familyId}/categories/${categoryId}`);
    return res.data;
};

export const updateCategoryById = async ({ familyId, categoryId, }: GetCategoryByIdParams, body: UpdateCategoryProductPayload) => {
    const res = await proxyServer.patch<UpdateCategoryProductResponse>(`/families/${familyId}/categories/${categoryId}`, body);
    return res.data;
};

export const deleteCategoryById = async ({ familyId, categoryId }: GetCategoryByIdParams) => {
    const res = await proxyServer.delete<void>(`/families/${familyId}/categories/${categoryId}`);
    return res.data;
};
import { CreateShoppingItem, CreateShoppingItemResponse, GetShoppingItemsParams, GetShoppingItemsResponse } from "@/types/shopping";
import { proxyServer } from "./server-config";

export const getShoppingItems = async (familyId: string, params?: GetShoppingItemsParams) => {
    const res = await proxyServer.get<GetShoppingItemsResponse>(`/families/${familyId}/shopping-items`, { params });
    return res.data;
};

export const createShoppingItem = async (familyId: string, body: CreateShoppingItem) => {
    const res = await proxyServer.post<CreateShoppingItemResponse>(`/families/${familyId}/shopping-items`, body);
    return res.data;
};
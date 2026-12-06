import { GetShoppingItemsParams, GetShoppingItemsResponse } from "@/types/shopping";
import { proxyServer } from "./server-config";

export const getShoppingItems = async (familyId: string, params?: GetShoppingItemsParams) => {
    const res = await proxyServer.get<GetShoppingItemsResponse>(`/families/${familyId}/shopping-items`, { params });
    return res.data;
};
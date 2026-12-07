import { CreateShoppingItem, CreateShoppingItemResponse, GetShoppingItemByIdParams, GetShoppingItemByIdResponse, GetShoppingItemsParams, GetShoppingItemsResponse, UpdateShoppingItemPayload, UpdateShoppingItemPurchaseParams, UpdateShoppingItemPurchaseResponse, UpdateShoppingItemResponse } from "@/types/shopping";
import { proxyServer } from "./server-config";

export const getShoppingItems = async (familyId: string, params?: GetShoppingItemsParams) => {
    const res = await proxyServer.get<GetShoppingItemsResponse>(`/families/${familyId}/shopping-items`, { params });
    return res.data;
};

export const createShoppingItem = async (familyId: string, body: CreateShoppingItem) => {
    const res = await proxyServer.post<CreateShoppingItemResponse>(`/families/${familyId}/shopping-items`, body);
    return res.data;
};

export const getShoppingItemById = async ({ familyId, shoppingItemId }: GetShoppingItemByIdParams) => {
    const res = await proxyServer.get<GetShoppingItemByIdResponse>(`/families/${familyId}/shopping-items/${shoppingItemId}`);
    return res.data;
};

export const updateShoppingItemById = async ({ familyId, shoppingItemId, }: GetShoppingItemByIdParams, body: UpdateShoppingItemPayload) => {
    const res = await proxyServer.patch<UpdateShoppingItemResponse>(`/families/${familyId}/shopping-items/${shoppingItemId}`, body);
    return res.data;
};

export const deleteShoppingItemById = async ({ familyId, shoppingItemId }: GetShoppingItemByIdParams) => {
    const res = await proxyServer.delete<null>(`/families/${familyId}/shopping-items/${shoppingItemId}`);
    return res.data;
};

export const updateShoppingItemPurchase = async ({ familyId, shoppingItemId, }: GetShoppingItemByIdParams,
    body: UpdateShoppingItemPurchaseParams) => {
    const res = await proxyServer.patch<UpdateShoppingItemPurchaseResponse>(`/families/${familyId}/shopping-items/${shoppingItemId}/purchase`, body);
    return res.data;
};
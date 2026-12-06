import { GetProductsParams, GetProductsResponse } from "@/types/products";
import { proxyServer } from "./server-config";

export const getProducts = async (familyId: string, params?: GetProductsParams) => {
    const res = await proxyServer.get<GetProductsResponse>(`/families/${familyId}/products`, { params });
    return res.data;
};
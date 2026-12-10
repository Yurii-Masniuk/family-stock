import {
    CreateProductPayload,
    CreateProductResponse,
    GetProductByIdParams,
    GetProductByIdResponse,
    GetProductsParams,
    GetProductsResponse,
    UpdateProductPayload,
    UpdateProductResponse
} from "@/types/products";
import { proxyServer } from "./server-config";

export const getProducts = async (familyId: string, params?: GetProductsParams) => {
    const res = await proxyServer.get<GetProductsResponse>(`/families/${familyId}/products`, { params });
    return res.data;
};

export const createProduct = async (familyId: string, body: CreateProductPayload) => {
    const res = await proxyServer.post<CreateProductResponse>(`/families/${familyId}/products`, body);
    return res.data;
};

export const getProductById = async ({ familyId, productId }: GetProductByIdParams) => {
    const res = await proxyServer.get<GetProductByIdResponse>(`/families/${familyId}/products/${productId}`);
    return res.data;
};

export const updateProductById = async ({ familyId, productId, }: GetProductByIdParams, body: UpdateProductPayload) => {
    const res = await proxyServer.patch<UpdateProductResponse>(`/families/${familyId}/products/${productId}`, body);
    return res.data;
};

export const deleteProductById = async ({ familyId, productId }: GetProductByIdParams) => {
    const res = await proxyServer.delete<null>(`/families/${familyId}/products/${productId}`);
    return res.data;
};
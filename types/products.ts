import { Pagination } from "./families";

export interface Product {
    _id: string;
    createdAt: string;
    updatedAt: string;
    familyId: string;
    name: string;
    unit: string;
    categoryId: string;
    isPopular: boolean;
};

export interface GetProductsParams {
    page?: number;
    limit?: number;
    categoryId?: string | null;
    isPopular?: boolean;
};

export interface GetProductsResponse {
    data: Product[];
    pagination: Pagination;
};
import { Pagination } from "./families";

export interface Product {
    _id: string;
    createdAt: string;
    updatedAt: string;
    familyId: string;
    name: string;
    unit: string;
    categoryId?: string | null;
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

export interface CreateProductPayload {
    name: string;
    unit: string;
    categoryId?: string | null;
    isPopular?: boolean;
};

export interface CreateProductResponse {
  data: Product;
};

export interface GetProductByIdParams {
  familyId: string;
  productId: string;
};

export interface GetProductByIdResponse {
  data: Product;
};

export interface UpdateProductPayload {
    name?: string;
    unit?: string;
    categoryId?: string | null;
    isPopular?: boolean;
};

export interface UpdateProductResponse {
  data: Product;
};
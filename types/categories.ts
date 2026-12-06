import { Pagination } from "./families";

export interface Category {
    _id: string;
    createdAt: string;
    updatedAt: string;
    familyId: string;
    name: string;
};

export interface GetCategoriesParams {
    page?: number;
    limit?: number;
};

export interface GetCategoriesResponse {
    data: Category[];
    pagination: Pagination;
};

export interface CreateCategoryProduct {
  name: string;
};

export interface CreateCategoryProductResponse {
  data: Category;
};

export interface GetCategoryByIdParams {
  familyId: string;
  categoryId: string;
};

export interface GetCategoryByIdResponse {
  data: Category;
};

export interface UpdateCategoryProductPayload {
  name: string;
};

export interface UpdateCategoryProductResponse {
  data: Category;
};
import { Pagination } from "./families";

export interface Category {
    _id: string;
    createdAt: string;
    updatedAt: string;
    familyId: string;
    name: string;
}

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

export interface GetCategoryParams {
  familyId: string;
  categoryId: string;
};

export interface GetCategoryResponse {
  data: Category;
};
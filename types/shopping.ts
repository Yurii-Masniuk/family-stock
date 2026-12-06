import { Pagination } from "./families";

export interface ShoppingItem {
    _id: string;
    createdAt: string;
    updatedAt: string;
    familyId: string;
    productId: string  | null;
    quantity: number;
    notes: string;
    addedBy: string  | null;
    assignedTo: string | null;
    purchasedBy: string | null;
    purchasedAt: string | null;
};    

export interface GetShoppingItemsParams {
    page?: number;
    limit?: number;
    purchased?: boolean;
};

export interface GetShoppingItemsResponse {
    data: ShoppingItem[];
    pagination: Pagination;
};

export interface CreateShoppingItem {
    productId: string;
    quantity: number;
    notes?: string;
    assignedTo?: string | null;
};

export interface CreateShoppingItemResponse {
  data: ShoppingItem;
};
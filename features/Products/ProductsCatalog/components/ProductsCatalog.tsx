'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import css from './ProductsCatalog.module.css';
import { useMemo, useState } from 'react';
import { getFamilyById } from '@/shared/services/families';
import { deleteProductById, getProducts } from '@/shared/services/products';
import { getCategories } from '@/shared/services/categories';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '@/types/families';
import UpdateProduct from '@/features/Products/UpdateProduct/components/UpdateProduct';

interface ProductsCatalogProps{
    familyId: string,
    currentUserId?: string,
};

const ProductsCatalog = ({ familyId, currentUserId }: ProductsCatalogProps) => {
  const queryClient = useQueryClient();
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

    const { data: familyRes } = useQuery({
        queryKey: ['family', familyId],
        queryFn: () => getFamilyById(familyId),
        enabled: Boolean(familyId),
    });

    const { data: productsRes, isLoading, error } = useQuery({
        queryKey: ['products', familyId],
        queryFn: () => getProducts(familyId, { limit: 100 }),
        enabled: Boolean(familyId),
    });

    const { data: categoriesRes } = useQuery({
        queryKey: ['categories', familyId],
        queryFn: () => getCategories(familyId, { limit: 100 }),
        enabled: Boolean(familyId),
    });

    const ownerId = familyRes?.data?.ownerId;
    const isAdmin = Boolean(currentUserId && ownerId && String(currentUserId) === String(ownerId));

    const categoriesMap = useMemo(() => {
        const map = new Map<string, string>();
        const categories = categoriesRes?.data ?? [];
        categories.forEach((cat) => {
            map.set(cat._id, cat.name);
        });
        return map;
    }, [categoriesRes]);

    const products = productsRes?.data ?? [];

    const deleteMutation = useMutation({
        mutationFn: (productId: string) => deleteProductById({ familyId, productId }),
        onSuccess: (_, deletedId) => {
            if (editingProductId === deletedId) {
                setEditingProductId(null);
            }
            queryClient.invalidateQueries({ queryKey: ['products', familyId] });
            queryClient.invalidateQueries({ queryKey: ['shoppingItems', familyId] });
        },
    });

    const getErrorMessage = (): string | null => {
        const errObj = error || deleteMutation.error;
        if (!errObj) return null;
        const err = errObj as AxiosError<ApiErrorResponse | { error?: string }>;
        const status = err.response?.status;
        const responseError = err.response?.data?.error;

        if (status === 403) {
            return 'Видаляти продукти може лише адміністратор родини.';
        }
        if (typeof responseError === 'string') return responseError;
        return (
            responseError?.message ||
            err.message ||
            'Не вдалося завантажити базу продуктів.'
        );
    };

    const errMessage = getErrorMessage();

    return (
    <section className={css.card}>
      <div className={css.header}>
        <div>
          <h3 className={css.title}>База продуктів ({products.length})</h3>
          <p className={css.subtitle}>
            Редагувати можуть усі учасники, видаляти — лише адмін
          </p>
        </div>
      </div>

      {isLoading && <p className={css.stateText}>Завантаження продуктів...</p>}

      {errMessage && (
        <p className={css.errorText} role="alert">
          {errMessage}
        </p>
      )}

      {!isLoading && !errMessage && products.length === 0 && (
        <p className={css.stateText}>
          У базі поки немає продуктів. Додайте перший вище.
        </p>
      )}

      {!isLoading && products.length > 0 && (
        <ul className={css.list}>
          {products.map((product) => {
            const isEditing = editingProductId === product._id;
            const categoryName = product.categoryId
              ? categoriesMap.get(product.categoryId) ?? 'Без категорії'
              : 'Без категорії';
            const isDeletingThis =
              deleteMutation.isPending &&
              deleteMutation.variables === product._id;

            return (
              <li
                key={product._id}
                className={`${css.item} ${isEditing ? css.itemActive : ''}`}
              >
                <div className={css.itemRow}>
                  <div className={css.info}>
                    <span className={css.name}>{product.name}</span>
                    <span className={css.meta}>
                      {categoryName} • {product.unit || 'шт'}
                    </span>
                  </div>

                  <div className={css.actions}>
                    <button
                      type="button"
                      className={`${css.iconBtn} ${css.editBtn}`}
                      onClick={() =>
                        setEditingProductId(isEditing ? null : product._id)
                      }
                      title={isEditing ? 'Закрити редагування' : 'Редагувати продукт'}
                      aria-label={`Редагувати ${product.name}`}
                    >
                      {isEditing ? (
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <line x1="18" y1="6" x2="6" y2="18" />
                          <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                      ) : (
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                        </svg>
                      )}
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        className={`${css.iconBtn} ${css.deleteBtn}`}
                        onClick={() => deleteMutation.mutate(product._id)}
                        disabled={isDeletingThis}
                        title="Видалити продукт"
                        aria-label={`Видалити ${product.name}`}
                      >
                        <svg
                          width="17"
                          height="17"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M3 6h18" />
                          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
                          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
                          <line x1="10" y1="11" x2="10" y2="17" />
                          <line x1="14" y1="11" x2="14" y2="17" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <div className={css.editPanel}>
                    <UpdateProduct
                      key={product._id}
                      familyId={familyId}
                      productId={product._id}
                      onSuccess={() => setEditingProductId(null)}
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );

};

export default ProductsCatalog;
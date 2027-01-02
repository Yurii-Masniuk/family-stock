'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import css from './ProductsList.module.css';
import { AxiosError } from 'axios';
import ProductItem from '../../ProductItem/components/ProductItem';
import { useMemo, useState } from 'react';
import { deleteShoppingItemById, getShoppingItems, updateShoppingItemPurchase } from '@/shared/services/shopping';
import { getProducts } from '@/shared/services/products';
import { getCategories } from '@/shared/services/categories';
import { getFamilyById, getMemberProfiles } from '@/shared/services/families';
import { Product } from '@/types/products';
import { Category } from '@/types/categories';
import { ApiErrorResponse, Member } from '@/types/families';
import { ShoppingItem } from '@/types/shopping';
import { useAuthStore } from '@/shared/stores/auth';
import Loader from '@/shared/Loader/components/Loader';

interface ProductsListProps {
  familyId: string;
  selectedCategoryId?: string | null;
};

const ProductsList = ({ familyId, selectedCategoryId = null }: ProductsListProps) => {

  const queryClient = useQueryClient();
  const currentUserId = useAuthStore((s) => s.user?._id);
  const [showCompleted, setShowCompleted] = useState(true);

  const queryFamily = useQuery({
    queryKey: ['family', familyId],
    queryFn: () => getFamilyById(familyId),
    enabled: Boolean(familyId),
    retry: false,
  });

  const ownerId = queryFamily.data?.data?.ownerId;
  const isAdmin = Boolean(currentUserId && ownerId && String(currentUserId) === String(ownerId));
  
  
  const queryShopping = useQuery({
    queryKey: ['shoppingItems', familyId],
    queryFn: () => getShoppingItems(familyId, { limit: 100 }),
    enabled: Boolean(familyId),
    retry: false,
  });

  const queryProducts = useQuery({
    queryKey: ['products', familyId],
    queryFn: () => getProducts(familyId, { limit: 100 }),
    enabled: Boolean(familyId),
    retry: false,
  });

  const queryCategories = useQuery({
    queryKey: ['categories', familyId],
    queryFn: () => getCategories(familyId, { limit: 100 }),
    enabled: Boolean(familyId),
    retry: false,
  });

  const queryMembers = useQuery({
    queryKey: ['members', familyId],
    queryFn: () => getMemberProfiles(familyId),
    enabled: Boolean(familyId),
    retry: false,
  });

  const togglePurchaseMutation = useMutation({
    mutationFn: ({ shoppingItemId, purchased }: { shoppingItemId: string; purchased: boolean; }) =>
      updateShoppingItemPurchase(
        { familyId, shoppingItemId },
        { purchased }
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shoppingItems', familyId] });
    },
  });

  const deleteItemMutation = useMutation({
    mutationFn: (shoppingItemId: string) =>
      deleteShoppingItemById({ familyId, shoppingItemId }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shoppingItems', familyId] });
    },
  });

  const clearCompletedMutation = useMutation({
    mutationFn: async (completedIds: string[]) => {
      await Promise.all(
        completedIds.map((shoppingItemId) =>
          deleteShoppingItemById({ familyId, shoppingItemId })
        )
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['shoppingItems', familyId] });
    },
  });

  // Швидкий пошук за ID
  const productsMap = useMemo(() => {
    const map = new Map<string, Product>();
    (queryProducts.data?.data ?? []).forEach((product) => map.set(product._id, product));
    return map;
  },
    [queryProducts.data]);

  const categoriesMap = useMemo(() => {
    const map = new Map<string, Category>();
    (queryCategories.data?.data ?? []).forEach((category) => map.set(category._id, category));
    return map;
  },
    [queryCategories.data]);

  const membersMap = useMemo(() => {
    const map = new Map<string, Member>();
    (queryMembers.data?.data ?? []).forEach((member) => map.set(member._id, member));
    return map;
  },
    [queryMembers.data]);

  const allItems: ShoppingItem[] = useMemo(() => queryShopping.data?.data ?? [], [queryShopping.data]);

  // Фільтрація
  const filteredItems = useMemo(() => {
    if (!selectedCategoryId) return allItems;
    return allItems.filter((item) => {
      const product = item.productId ? productsMap.get(item.productId) : undefined;
      return product?.categoryId === selectedCategoryId;
    });
  },
    [allItems, selectedCategoryId, productsMap]);
  
  // Активні (не куплені) товари, відсортовані за категорією для групування
  const activeItems = useMemo(() => {
    const unpurchased = filteredItems.filter((item) => !item.purchasedAt);
    return [...unpurchased].sort((a, b) => {
      const catA = a.productId ? productsMap.get(a.productId)?.categoryId || 'zzz' : 'zzz';
      const catB = b.productId ? productsMap.get(b.productId)?.categoryId || 'zzz' : 'zzz';
      return catA.localeCompare(catB);
    });
  },
    [filteredItems, productsMap]);
  
  const completedItems = useMemo(() => filteredItems.filter((item) => Boolean(item.purchasedAt)),
    [filteredItems],
  );

  const isLoading =
    queryShopping.isLoading ||
    queryProducts.isLoading ||
    queryCategories.isLoading;
  
  const error =
    queryShopping.error ||
    queryProducts.error ||
    togglePurchaseMutation.error ||
    deleteItemMutation.error ||
    clearCompletedMutation.error;

  
  const getErrorMessage = (): string | null => {
    if (!error) return null;
    const err = error as AxiosError<ApiErrorResponse | { error?: string; message?: string }>;
    const status = err.response?.status;
    const responseError = err.response?.data?.error;
    const errorCode = typeof responseError === 'object' ? responseError?.code : undefined;

    switch (status) {
      case 400:
        return 'Некоректний запит. Перевірте введені дані.';
      case 401:
        return 'Сесія закінчилася. Будь ласка, увійдіть у систему.';
      case 403:
        return errorCode === 'OWNER_REQUIRED'
          ? 'Цю дію може виконати лише адміністратор родини.'
          : 'У вас недостатньо прав для цієї дії.';
      case 404:
        return 'Родину або учасника не знайдено.';
      case 409:
        return 'Конфлікт даних: такий запис уже існує.';
      case 413:
        return 'Перевищено допустимий розмір даних.';
      default: {
        if (status && status >= 500) {
          return 'Помилка на сервері. Спробуйте пізніше.';
        }
        if (typeof responseError === 'string') return responseError;
        return (
          responseError?.message ||
          err.message ||
          'Не вдалося завантажити список продуктів (або завдань).'
        );
      };
    };
  };

  const errMessage = getErrorMessage();

  if (isLoading) {
    return <Loader text="Завантаження списку..." />;
  }

  return (
    <div className={css.wrapper}>
      {errMessage && <p className={css.errorText}>{errMessage}</p>}

      {/* Секція: ТРЕБА КУПИТИ */}
      <section className={css.section}>
        <div className={css.sectionHeader}>
          <h3 className={css.sectionTitle}>
            ТРЕБА КУПИТИ ({activeItems.length})
          </h3>
        </div>

        {activeItems.length === 0 && !errMessage ? (
          <div className={css.emptyBox}>
            <p className={css.emptyTitle}>Список порожній або все куплено!</p>
            <p className={css.emptySubtitle}>
              Додайте потрібні продукти у формі вище.
            </p>
          </div>
        ) : (
          <ul className={css.list}>
            {activeItems.map((item, index) => {
              const product = item.productId
                ? productsMap.get(item.productId)
                : undefined;
              const category = product?.categoryId
                ? categoriesMap.get(product.categoryId)
                : undefined;
              const owner = item.addedBy
                ? membersMap.get(item.addedBy)
                : undefined;

              // Показуємо бейдж категорії лише над першим товаром цієї категорії
              const prevItem = index > 0 ? activeItems[index - 1] : null;
              const prevProduct = prevItem?.productId
                ? productsMap.get(prevItem.productId)
                : undefined;
              const currentCatId = product?.categoryId ?? null;
              const prevCatId = prevProduct?.categoryId ?? null;
              const showCategoryHeader =
                index === 0 || currentCatId !== prevCatId;
              const isAddedByMe = Boolean(
                currentUserId &&
                item.addedBy &&
                String(currentUserId) === String(item.addedBy)
              );
              const canDelete = isAdmin || isAddedByMe;

              return (
                <ProductItem
                  key={item._id}
                  item={item}
                  product={product}
                  category={category}
                  owner={owner}
                  showCategoryHeader={showCategoryHeader}
                  onToggle={(shoppingItemId, purchased) =>
                    togglePurchaseMutation.mutate({ shoppingItemId, purchased })
                  }
                  onDelete={
                    canDelete
                      ? (shoppingItemId) => deleteItemMutation.mutate(shoppingItemId)
                      : undefined
                  }
                  isUpdating={
                    togglePurchaseMutation.isPending &&
                    togglePurchaseMutation.variables?.shoppingItemId === item._id
                  }
                  isDeleting={
                    deleteItemMutation.isPending &&
                    deleteItemMutation.variables === item._id
                  }
                />
              );
            })}
          </ul>
        )}
      </section>

      {/* Секція: КУПЛЕНО */}
      {completedItems.length > 0 && (
        <section className={css.completedSection}>
          <div className={css.completedHeader}>
            <button
              type="button"
              onClick={() => setShowCompleted((prev) => !prev)}
              className={css.toggleCompletedBtn}
            >
              <span>КУПЛЕНО ({completedItems.length})</span>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  transform: showCompleted ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              >
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() =>
                  clearCompletedMutation.mutate(
                    completedItems.map((el) => el._id)
                  )
                }
                disabled={clearCompletedMutation.isPending}
                className={css.clearBtn}
              >
                {clearCompletedMutation.isPending
                  ? 'Очищення...'
                  : 'Очистити куплене'}
              </button>
            )}
          </div>

          {showCompleted && (
            <ul className={css.list}>
              {completedItems.map((item) => {
                const product = item.productId
                  ? productsMap.get(item.productId)
                  : undefined;
                const category = product?.categoryId
                  ? categoriesMap.get(product.categoryId)
                  : undefined;
                const owner = item.addedBy
                  ? membersMap.get(item.addedBy)
                  : undefined;
                const itemWithBuyer = item as ShoppingItem & { purchasedBy?: string };
                const buyer = itemWithBuyer.purchasedBy
                  ? membersMap.get(itemWithBuyer.purchasedBy)
                  : owner;
                
                return (
                  <ProductItem
                    key={item._id}
                    item={item}
                    product={product}
                    category={category}
                    owner={owner}
                    buyer={buyer}
                    showCategoryHeader={false}
                    onToggle={(shoppingItemId, purchased) =>
                      togglePurchaseMutation.mutate({
                        shoppingItemId,
                        purchased,
                      })
                    }
                    onDelete={
                      isAdmin
                        ? (shoppingItemId) => deleteItemMutation.mutate(shoppingItemId)
                        : undefined
                    }
                    isUpdating={
                      togglePurchaseMutation.isPending &&
                      togglePurchaseMutation.variables?.shoppingItemId ===
                      item._id
                    }
                    isDeleting={
                      deleteItemMutation.isPending &&
                      deleteItemMutation.variables === item._id
                    }
                  />
                );
              })}
            </ul>
          )}
        </section>
      )}
    </div>
  );
};

export default ProductsList;
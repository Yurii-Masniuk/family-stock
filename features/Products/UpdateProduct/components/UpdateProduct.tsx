'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { getCategories } from '@/shared/services/categories';
import { getProductById, updateProductById } from '@/shared/services/products';
import { UpdateProductPayload } from '@/types/products';
import { ApiErrorResponse } from '@/types/families';
import css from './UpdateProduct.module.css';
import { PRODUCT_UNITS } from '@/shared/constants/productUnits';

interface UpdateProductProps {
  familyId: string;
  productId: string;
  onSuccess?: () => void;
};

const UpdateProduct = ({ productId, familyId, onSuccess }: UpdateProductProps) => {
    const queryClient = useQueryClient();

    const [name, setName] = useState<string | undefined>(undefined);
    const [categoryId, setCategoryId] = useState<string | undefined>(undefined);
    const [unit, setUnit] = useState<string | undefined>(undefined);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);

    const { data: categoriesResponse, isLoading: isCategoriesLoading } = useQuery({
        queryKey: ['categories', familyId],
        queryFn: () => getCategories(familyId, { limit: 100 }),
        enabled: Boolean(familyId),
    });

    const { data: productInfo, isLoading: isProductLoading } = useQuery({
        queryKey: ['productById', familyId, productId],
        queryFn: () => getProductById({ familyId, productId }),
        enabled: Boolean(familyId && productId),
    });

    const categories = categoriesResponse?.data ?? [];
    const product = productInfo?.data;

    const currentName = name ?? product?.name ?? '';
    const currentCategoryId = categoryId ?? product?.categoryId ?? '';
    const currentUnit = unit ?? product?.unit ?? 'шт';

    const updateMutation = useMutation({
        mutationFn: (body: UpdateProductPayload) =>
            updateProductById({ familyId, productId }, body),
        onSuccess: (res) => {
            const updatedName = res?.data?.name ?? currentName;
            setSuccessMessage(`Продукт «${updatedName}» оновлено.`);
            setName(undefined);
            setCategoryId(undefined);
            setUnit(undefined);

            queryClient.invalidateQueries({ queryKey: ['products', familyId] });
            queryClient.invalidateQueries({
                queryKey: ['productById', familyId, productId],
            });
            queryClient.invalidateQueries({ queryKey: ['shoppingItems', familyId] });
            onSuccess?.();
        },
    });

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const trimmedName = currentName.trim();
        if (!trimmedName || updateMutation.isPending) return;

        setSuccessMessage(null);
        updateMutation.mutate({
            name: trimmedName,
            categoryId: currentCategoryId || null,
            unit: currentUnit || 'шт',
        });
    };

    const getErrorMessage = (): string | null => {
        if (!updateMutation.error) return null;
        const err = updateMutation.error as AxiosError<ApiErrorResponse | { error?: string }>;
        const responseError = err.response?.data?.error;
        if (typeof responseError === 'string') return responseError;
        return (
            responseError?.message || err.message || 'Не вдалося оновити продукт.'
        );
    };

    if (isProductLoading) {
        return <p className={css.stateText}>Завантаження даних продукту...</p>;
    }

    const errMessage = getErrorMessage();
    const isSubmitting = updateMutation.isPending;

    return (
        <form className={css.updateProduct} onSubmit={handleSubmit}>
            <label className={css.field}>
                <span className={css.label}>Назва продукту</span>
                <input
                    type="text"
                    value={currentName}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Введіть назву продукту"
                    className={css.input}
                    disabled={isSubmitting}
                    required
                />
            </label>

            <div className={css.row}>
                <label className={css.field}>
                    <span className={css.label}>Категорія</span>
                    <select
                        value={currentCategoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className={css.select}
                        disabled={isCategoriesLoading || isSubmitting}
                    >
                        <option value="">Без категорії</option>
                        {categories.map((cat) => (
                            <option key={cat._id} value={cat._id}>
                                {cat.name}
                            </option>
                        ))}
                    </select>
                </label>

                <label className={css.field}>
                    <span className={css.label}>Од. виміру</span>
                    <select
                        value={currentUnit}
                        onChange={(e) => setUnit(e.target.value)}
                        className={css.select}
                        disabled={isSubmitting}
                    >
                        {PRODUCT_UNITS.map((el) => (
                            <option key={el} value={el}>
                                {el}
                            </option>
                        ))}
                    </select>
                </label>
            </div>

            {successMessage && (
                <p className={css.successText} role="status">
                    {successMessage}
                </p>
            )}

            {errMessage && (
                <p className={css.errorText} role="alert">
                    {errMessage}
                </p>
            )}

            <button
                type="submit"
                className={css.submitBtn}
                disabled={isSubmitting || !currentName.trim()}
            >
                {isSubmitting ? 'Збереження...' : 'Зберегти зміни'}
            </button>
        </form>
    );
};

export default UpdateProduct;
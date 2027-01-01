'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import css from './QuickAddProduct.module.css';
import { useMemo, useState } from 'react';
import { createProduct, getProducts } from '@/shared/services/products';
import { getCategories } from '@/shared/services/categories';
import { createShoppingItem } from '@/shared/services/shopping';
import { Product } from '@/types/products';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '@/types/families';
import { PRODUCT_UNITS } from '@/shared/constants/productUnits';

interface QuickAddProductProps{
    familyId: string;
};

const UNITS = ['шт', 'кг', 'г', 'л', 'уп'];

const QuickAddProduct = ({ familyId }: QuickAddProductProps) => {
    
    const queryClient = useQueryClient();

    const [name, setName] = useState('');
    const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
    const [quantity, setQuantity] = useState<string>('1');
    const [unit, setUnit] = useState<string>('шт');
    const [categoryId, setCategoryId] = useState<string>('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const productsQuery = useQuery({
        queryKey: ['products', familyId],
        queryFn: () => getProducts(familyId, { limit: 100 }),
        enabled: Boolean(familyId),
        retry: false,
    });

    const categoriesQuery = useQuery({
        queryKey: ['categories', familyId],
        queryFn: () => getCategories(familyId, { limit: 100 }),
        enabled: Boolean(familyId),
        retry: false,
    });
    
    const products = useMemo(
        () => productsQuery.data?.data ?? [],
        [productsQuery.data]
    );

    const categories = useMemo(
        () => categoriesQuery.data?.data ?? [],
        [categoriesQuery.data]
    );

    // Підказки з бази
    const matchingProducts = useMemo(() => {
        const query = name.trim().toLowerCase();
        if (!query) return products.slice(0, 6);
        return products
            .filter((p) => p.name.toLowerCase().includes(query))
            .slice(0, 6);
    },
        [name, products]);
    
    const addMutation = useMutation({
        mutationFn: async () => {
            const trimmedName = name.trim();
            const parsedQuantity = Number(quantity) > 0 ? Number(quantity) : 1;

            if (!trimmedName) {
                throw new Error('Введіть назву продукту');
            };

            let targetProductId = selectedProductId;

            if (!targetProductId) {
                const existing = products.find(
                    (p) => p.name.trim().toLowerCase() === trimmedName.toLowerCase()
                );
                if (existing) {
                    targetProductId = existing._id;
                };
            };

            if (!targetProductId) {
                const createdProductRes = await createProduct(familyId, {
                    name: trimmedName,
                    unit: unit || 'шт',
                    categoryId: categoryId || null,
                });
                targetProductId = createdProductRes.data._id;
            };

            return createShoppingItem(familyId, {
                productId: targetProductId,
                quantity: parsedQuantity,
            });
        },
        onSuccess: () => {
            setName('');
            setSelectedProductId(null);
            setQuantity('1');
            setIsDropdownOpen(false);
            queryClient.invalidateQueries({ queryKey: ['shoppingItems', familyId] });
            queryClient.invalidateQueries({ queryKey: ['products', familyId] });
        },
    });

    const handleSelectSuggestion = (product: Product) => {
        setName(product.name);
        setSelectedProductId(product._id);
        if (product.unit) setUnit(product.unit);
        if (product.categoryId) setCategoryId(product.categoryId);
        setIsDropdownOpen(false);
    };

    const handleNameChange = (value: string) => {
        setName(value);
        setSelectedProductId(null);
        setIsDropdownOpen(true);
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!name.trim() || addMutation.isPending) return;
        addMutation.mutate();
    };

    const getErrorMessage = (): string | null => {
        if (!addMutation.error) return null;
        const err = addMutation.error as AxiosError<ApiErrorResponse | { error?: string }>;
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
                    'Не вдалося завантажити список учасників.'
                );
            };
        };
    };

    const errMessage = getErrorMessage();
    const isFormValid = name.trim().length > 0;
    const isSubmitting = addMutation.isPending;

    return (
        <form className={css.card} onSubmit={handleSubmit}>
            {/* Верхній рядок: інпут з підказками з бази + кнопка "+ Додати" */}
            <div className={css.topRow}>
                <div className={css.autocompleteWrapper}>
                    <input
                        type="text"
                        value={name}
                        onChange={(e) => handleNameChange(e.target.value)}
                        onFocus={() => setIsDropdownOpen(true)}
                        onBlur={() => setTimeout(() => setIsDropdownOpen(false), 160)}
                        placeholder="Назва або вибір з бази..."
                        className={css.nameInput}
                        disabled={isSubmitting}
                        aria-label="Назва продукту"
                    />

                    {isDropdownOpen && matchingProducts.length > 0 && (
                        <ul className={css.suggestionsList}>
                            {matchingProducts.map((product) => (
                                <li key={product._id}>
                                    <button
                                        type="button"
                                        className={css.suggestionItem}
                                        onMouseDown={() => handleSelectSuggestion(product)}
                                    >
                                        <span className={css.suggestionName}>{product.name}</span>
                                        <span className={css.suggestionUnit}>{product.unit}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <button
                    type="submit"
                    className={css.addBtn}
                    disabled={!isFormValid || isSubmitting}
                >
                    <span className={css.plusIcon}>+</span>
                    <span>{isSubmitting ? '...' : 'Додати'}</span>
                </button>
            </div>

            {/* Нижній рядок: К-сть + одиниця виміру та вибір категорії */}
            <div className={css.bottomRow}>
                <div className={css.quantityBox}>
                    <span className={css.qtyLabel}>К-сть:</span>
                    <input
                        type="number"
                        inputMode="decimal"
                        min={0.1}
                        step="any"
                        placeholder="1"
                        value={quantity}
                        onChange={(e) => setQuantity(e.target.value)}
                        onFocus={() => setQuantity('')}
                        onBlur={() => { if (!quantity || Number(quantity) <= 0) { setQuantity('1'); } }}
                        className={css.qtyInput}
                        aria-label="Кількість"
                    />

                    <select
                        value={unit}
                        onChange={(e) => setUnit(e.target.value)}
                        className={css.unitSelect}
                        disabled={isSubmitting}
                        aria-label="Одиниця виміру"
                    >
                        {PRODUCT_UNITS.map((el) => (
                            <option key={el} value={el}>
                                {el}
                            </option>
                        ))}
                    </select>
                </div>

                <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className={css.categorySelect}
                    disabled={isSubmitting || categoriesQuery.isLoading}
                    aria-label="Категорія продукту"
                >
                    <option value="">Без категорії</option>
                    {categories.map((cat) => (
                        <option key={cat._id} value={cat._id}>
                            {cat.name}
                        </option>
                    ))}
                </select>
            </div>

            {errMessage && <p className={css.errorText}>{errMessage}</p>}
        </form>
    );
};

export default QuickAddProduct;
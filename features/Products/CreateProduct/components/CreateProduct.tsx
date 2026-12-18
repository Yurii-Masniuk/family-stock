'use client';

import css from './CreateProduct.module.css';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createProduct } from '@/shared/services/products';
import { createCategory, getCategories } from '@/shared/services/categories';
import { CreateProductPayload } from '@/types/products';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '@/types/families';
import { useState } from 'react';

interface CreateProductProps{
  familyId: string,
};

const CreateProduct = ({familyId}: CreateProductProps) => {
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [unit, setUnit] = useState('шт');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');

  const { data: categoriesResponse, isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['categories', familyId],
    queryFn: () => getCategories(familyId, { limit: 100 }),
    enabled: Boolean(familyId),
  });

  const categories = categoriesResponse?.data ?? [];

  const createCategoryMutation = useMutation({
    mutationFn: (categoryName: string) =>
      createCategory(familyId, { name: categoryName }),
    onSuccess: (res) => {
      const created = res?.data;
      setNewCategoryName('');
      setIsAddingCategory(false);
      queryClient.invalidateQueries({ queryKey: ['categories', familyId] });
      if (created?._id) {
        setCategoryId(created._id);
      }
      setSuccessMessage(
        created?.name ? `Категорію «${created.name}» створено.` : 'Категорію створено.'
      );
    },
  });

  const mutation = useMutation({
    mutationFn: (body: CreateProductPayload) => createProduct(familyId, body),
    onSuccess: (res) => {
      const createdName = res?.data?.name;
      setName('');
      setSuccessMessage(
        createdName
          ? `Продукт «${createdName}» додано в базу.`
          : 'Продукт додано в базу.'
      );
      queryClient.invalidateQueries({ queryKey: ['products', familyId] });
    },
  });

  const handleCreateCategory = () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed || createCategoryMutation.isPending) return;
    setSuccessMessage(null);
    createCategoryMutation.mutate(trimmed);
  };

  const handleSubmit = (formData: FormData) => {
    const rawName = (formData.get('name') as string)?.trim();
    const rawCategoryId = formData.get('categoryId') as string;
    const rawUnit = (formData.get('unit') as string) || 'шт';

    if (!rawName) return;

    setSuccessMessage(null);
    const data: CreateProductPayload = {
      name: rawName,
      categoryId: rawCategoryId || null,
      unit: rawUnit,
    };

    mutation.mutate(data);
  };

  const getErrorMessage = () => {
    const error = mutation.error || createCategoryMutation.error;
    if (!error) return null;
    const err = error as AxiosError<ApiErrorResponse | { error?: string }>;
    const responseError = err.response?.data?.error;
    if (typeof responseError === 'string') return responseError;
    return (responseError?.message || err.message || 'Помилка при виконанні запиту');
  };
    
  const errMessage = getErrorMessage();
  const isLoading = mutation.isPending || createCategoryMutation.isPending;
  const isFormValid = name.trim().length > 0;

  return (
    <form className={css.formCreateProduct} action={handleSubmit}>
      <div className={css.header}>
        <div className={css.iconWrapper}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z" />
            <circle cx="7.5" cy="7.5" r=".5" fill="currentColor" />
          </svg>
        </div>

        <div className={css.headerText}>
          <h4 className={css.title}>Створення нового продукту</h4>
          <span className={css.subtitle}>
            Додайте товар у сімейну базу для швидкого вибору
          </span>
        </div>
      </div>

      <label className={css.field}>
        <span className={css.label}>Назва продукту</span>
        <input
          type="text"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Наприклад: Сир кисломолочний 5%"
          className={css.input}
          disabled={isLoading}
          required
        />
      </label>

      <div className={css.row}>
        <div className={css.field}>
          <div className={css.labelRow}>
            <label htmlFor="product-category" className={css.label}>
              Категорія
            </label>
            <button
              type="button"
              className={css.addCategoryToggle}
              onClick={() => {
                setIsAddingCategory((prev) => !prev);
                setNewCategoryName('');
              }}
              disabled={isLoading}
            >
              {isAddingCategory ? 'Скасувати' : '+ Нова'}
            </button>
          </div>
          <select
            id="product-category"
            name="categoryId"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className={css.select}
            disabled={isCategoriesLoading || isLoading}
          >
            <option value="">Без категорії</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <label className={css.field}>
          <span className={css.label}>Стандартна од. виміру</span>
          <select
            name="unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className={css.select}
            disabled={isLoading}
          >
            <option value="шт">шт</option>
            <option value="кг">кг</option>
            <option value="г">г</option>
            <option value="л">л</option>
            <option value="уп">уп</option>
          </select>
        </label>
      </div>

      {isAddingCategory && (
        <div className={css.newCategoryBox}>
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleCreateCategory();
              }
            }}
            placeholder="Назва нової категорії (напр. Молочні)"
            className={css.input}
            disabled={createCategoryMutation.isPending}
            autoFocus
          />
          <button
            type="button"
            onClick={handleCreateCategory}
            disabled={!newCategoryName.trim() || createCategoryMutation.isPending}
            className={css.createCategoryBtn}
          >
            {createCategoryMutation.isPending ? '...' : 'Додати'}
          </button>
        </div>
      )}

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
        disabled={isLoading || !isFormValid}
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
          <ellipse cx="12" cy="5" rx="9" ry="3" />
          <path d="M3 5V19A9 3 0 0 0 21 19V5" />
          <path d="M3 12A9 3 0 0 0 21 12" />
        </svg>
        <span>
          {mutation.isPending ? 'Збереження...' : 'Зберегти в базу продуктів'}
        </span>
      </button>
    </form>
  );
};

export default CreateProduct;
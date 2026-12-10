'use client';

import { useRouter } from 'next/navigation';
import css from './CreateProduct.module.css';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { createProduct } from '@/shared/services/products';
import { getCategories } from '@/shared/services/categories';
import { CreateProductPayload } from '@/types/products';
import { AxiosError } from 'axios';
import { ApiErrorResponse } from '@/types/families';
import { useState } from 'react';

interface CreateProductProps{
  familyId: string,
};


const CreateProduct = ({familyId}: CreateProductProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');

  const { data: categoriesResponse, isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['categories', familyId],
    queryFn: () => getCategories(familyId),
    enabled: Boolean(familyId),
  });

  const categories = categoriesResponse?.data ?? [];

  const mutation = useMutation({
    mutationFn: (body: CreateProductPayload) => createProduct(familyId, body),
    onSuccess: () => {
      setName('');
      queryClient.invalidateQueries({ queryKey: ['products', familyId] });
      router.push(`/families/${familyId}/products`);
      router.refresh();
    },
  });

  const handleSubmit = (formData: FormData) => {
    const rawName = (formData.get('name') as string)?.trim();
    const rawCategoryId = formData.get('categoryId') as string;
    const rawUnit = (formData.get('unit') as string) || 'шт';

    if (!rawName) return;

    const data: CreateProductPayload = {
      name: rawName,
      categoryId: rawCategoryId || null,
      unit: rawUnit,
    };

    mutation.mutate(data);
  };

  const getErrorMessage = () => {
        if (!mutation.error) return null;
        const err = mutation.error as AxiosError<ApiErrorResponse>;
        return err.response?.data?.error?.message || err.message || "Помилка при створенні продукта";
    };
    
  const errMessage = getErrorMessage();
  const isLoading = mutation.isPending;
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
        <label className={css.field}>
          <span className={css.label}>Категорія</span>
          <select
            name="categoryId"
            className={css.select}
            disabled={isCategoriesLoading || isLoading}
            defaultValue=""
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
          <span className={css.label}>Стандартна од. виміру</span>
          <select
            name="unit"
            className={css.select}
            disabled={isLoading}
            defaultValue="шт"
          >
            <option value="шт">шт</option>
            <option value="кг">кг</option>
            <option value="г">г</option>
            <option value="л">л</option>
            <option value="уп">уп</option>
          </select>
        </label>
      </div>

      {errMessage && <p className={css.errorText}>{errMessage}</p>}

      <button type="submit" className={css.submitBtn} disabled={isLoading || !isFormValid}>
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
          {isLoading ? 'Збереження...' : 'Зберегти в базу продуктів'}
        </span>
      </button>
    </form>
  );
};

export default CreateProduct;
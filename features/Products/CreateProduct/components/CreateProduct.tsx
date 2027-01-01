'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import { createProduct } from '@/shared/services/products';
import {
  createCategory,
  getCategories,
  updateCategoryById,
} from '@/shared/services/categories';
import { CreateProductPayload } from '@/types/products';
import { ApiErrorResponse } from '@/types/families';
import css from './CreateProduct.module.css';
import { PRODUCT_UNITS } from '@/shared/constants/productUnits';

interface CreateProductProps {
  familyId: string;
}

const CreateProduct = ({ familyId }: CreateProductProps) => {
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [unit, setUnit] = useState('шт');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isEditingCategory, setIsEditingCategory] = useState(false);
  const [editCategoryName, setEditCategoryName] = useState('');

  const { data: categoriesResponse, isLoading: isCategoriesLoading } = useQuery({
    queryKey: ['categories', familyId],
    queryFn: () => getCategories(familyId, { limit: 100 }),
    enabled: Boolean(familyId),
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const categories = categoriesResponse?.data ?? [];
  const selectedCategory = categories.find((cat) => cat._id === categoryId);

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

  const updateCategoryMutation = useMutation({
    mutationFn: ({ id, name: nextName }: { id: string; name: string }) =>
      updateCategoryById({ familyId, categoryId: id }, { name: nextName }),
    onSuccess: (res) => {
      const updatedName = res?.data?.name ?? editCategoryName.trim();
      setEditCategoryName('');
      setIsEditingCategory(false);
      queryClient.invalidateQueries({ queryKey: ['categories', familyId] });
      queryClient.invalidateQueries({ queryKey: ['products', familyId] });
      setSuccessMessage(`Категорію перейменовано на «${updatedName}».`);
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

  const handleToggleEditCategory = () => {
    if (!selectedCategory) return;
    if (isEditingCategory) {
      setIsEditingCategory(false);
      setEditCategoryName('');
    } else {
      setIsAddingCategory(false);
      setNewCategoryName('');
      setEditCategoryName(selectedCategory.name);
      setIsEditingCategory(true);
    }
  };

  const handleUpdateCategory = () => {
    const trimmed = editCategoryName.trim();
    if (!selectedCategory || !trimmed || updateCategoryMutation.isPending) return;
    if (trimmed === selectedCategory.name.trim()) {
      setIsEditingCategory(false);
      return;
    }
    setSuccessMessage(null);
    updateCategoryMutation.mutate({ id: selectedCategory._id, name: trimmed });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || mutation.isPending) return;

    setSuccessMessage(null);
    const data: CreateProductPayload = {
      name: trimmed,
      categoryId: categoryId || null,
      unit: unit || 'шт',
    };

    mutation.mutate(data);
  };

  const getErrorMessage = () => {
    const error =
      mutation.error ||
      createCategoryMutation.error ||
      updateCategoryMutation.error;
    if (!error) return null;
    const err = error as AxiosError<ApiErrorResponse | { error?: string }>;
    const responseError = err.response?.data?.error;
    if (typeof responseError === 'string') return responseError;
    return (
      responseError?.message ||
      err.message ||
      'Помилка при виконанні запиту'
    );
  };

  const errMessage = getErrorMessage();
  const isLoading =
    mutation.isPending ||
    createCategoryMutation.isPending ||
    updateCategoryMutation.isPending;
  const isFormValid = name.trim().length > 0;

  return (
    <form className={css.formCreateProduct} onSubmit={handleSubmit}>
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
            <div className={css.categoryActions}>
              {selectedCategory && (
                <button
                  type="button"
                  className={css.addCategoryToggle}
                  onClick={handleToggleEditCategory}
                  disabled={isLoading}
                >
                  {isEditingCategory ? 'Скасувати' : 'Редагувати'}
                </button>
              )}
              <button
                type="button"
                className={css.addCategoryToggle}
                onClick={() => {
                  setIsEditingCategory(false);
                  setEditCategoryName('');
                  setIsAddingCategory((prev) => !prev);
                  setNewCategoryName('');
                }}
                disabled={isLoading}
              >
                {isAddingCategory ? 'Скасувати' : '+ Нова'}
              </button>
            </div>
          </div>
          <select
            id="product-category"
            name="categoryId"
            value={categoryId}
            onChange={(e) => {
              setCategoryId(e.target.value);
              setIsEditingCategory(false);
              setEditCategoryName('');
            }}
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
          <span className={css.label}>Од. виміру</span>
          <select
            name="unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className={css.select}
            disabled={isLoading}
          >
            {PRODUCT_UNITS.map((el) => (
              <option key={el} value={el}>
                {el}
              </option>
            ))}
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

      {isEditingCategory && selectedCategory && (
        <div className={css.newCategoryBox}>
          <input
            type="text"
            value={editCategoryName}
            onChange={(e) => setEditCategoryName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleUpdateCategory();
              }
              if (e.key === 'Escape') {
                e.preventDefault();
                setIsEditingCategory(false);
                setEditCategoryName('');
              }
            }}
            placeholder="Нова назва категорії"
            className={css.input}
            disabled={updateCategoryMutation.isPending}
            autoFocus
          />
          <button
            type="button"
            onClick={handleUpdateCategory}
            disabled={
              !editCategoryName.trim() || updateCategoryMutation.isPending
            }
            className={css.createCategoryBtn}
          >
            {updateCategoryMutation.isPending ? '...' : 'Зберегти'}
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
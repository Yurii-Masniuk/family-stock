'use client';

import { useQuery } from '@tanstack/react-query';
import { getCategories } from '@/shared/services/categories';
import css from './CategoryFilter.module.css';

interface CategoryFilterProps {
    familyId: string;
    selectedCategoryId: string | null;
    onSelectCategory: (categoryId: string | null) => void;
};

const CategoryFilter = ({
    familyId,
    selectedCategoryId,
    onSelectCategory,
}: CategoryFilterProps) => {
    const { data } = useQuery({
        queryKey: ['categories', familyId],
        queryFn: () => getCategories(familyId, { limit: 100 }),
        enabled: Boolean(familyId),
        retry: false,
    });

    const categories = data?.data ?? [];

    return (
        <div className={css.scrollContainer} role="tablist" aria-label="Фільтр за категоріями">
            <button
                type="button"
                role="tab"
                aria-selected={selectedCategoryId === null}
                onClick={() => onSelectCategory(null)}
                className={`${css.chip} ${selectedCategoryId === null ? css.chipActive : ''}`}
            >
                Усі
            </button>

            {categories.map((category) => {
                const isActive = selectedCategoryId === category._id;
                return (
                    <button
                        key={category._id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onSelectCategory(isActive ? null : category._id)}
                        className={`${css.chip} ${isActive ? css.chipActive : ''}`}
                    >
                        {category.name}
                    </button>
                );
            })}
        </div>
    );
};

export default CategoryFilter;
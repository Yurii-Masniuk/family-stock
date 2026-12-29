'use client';

import { Product } from '@/types/products';
import css from './ProductItem.module.css';
import { Member } from '@/types/families';
import { ShoppingItem } from '@/types/shopping';
import { Category } from '@/types/categories';

interface ProductItemProps{
    item: ShoppingItem;
    product?: Product;
    category?: Category;
    owner?: Member;
    buyer?: Member;
    showCategoryHeader?: boolean;
    onToggle: (shoppingItemId: string, purchased: boolean) => void;
    onDelete?: (shoppingItemId: string) => void;
    isUpdating: boolean;
    isDeleting: boolean;
};

const ProductItem = ({
    item,
    product,
    category,
    owner,
    buyer,
    showCategoryHeader = false,
    onToggle,
    onDelete,
    isUpdating = false,
    isDeleting = false,
}: ProductItemProps) => {

    const isPurchased = Boolean(item.purchasedAt);
    const productName = product?.name || 'Невідомий продукт';
    const unit = product?.unit || 'шт';
    const categoryName = category?.name || 'Інше';
    const buyerName = buyer?.name;

    return (
        <li className={css.wrapper}>
            {showCategoryHeader && !isPurchased && (
                <div className={css.categoryRow}>
                    <span className={css.categoryBadge}>{categoryName}</span>
                    <div className={css.categoryLine} />
                </div>
            )}
            
            <div className={`${css.card} ${isPurchased ? css.completedCard : ''}`}>
                <button
                    type="button"
                    onClick={() => onToggle(item._id, !isPurchased)}
                    disabled={isUpdating || isDeleting}
                    className={`${css.checkbox} ${isPurchased ? css.checkboxChecked : ''}`}
                    aria-label={isPurchased ? 'Повернути у список' : 'Позначити купленим'}
                >
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={css.checkIcon}
                    >
                        <polyline points="20 6 9 17 4 12" />
                    </svg>
                </button>

                <div
                    className={css.info}
                    onClick={() => !isUpdating && !isDeleting && onToggle(item._id, !isPurchased)}
                >
                    <h4 className={css.name}>{productName}</h4>
                    {owner?.name && !isPurchased && (
                        <p className={css.addedBy}>Додав(ла): {owner.name}</p>
                    )}
                    {isPurchased && buyerName && (
                        <p className={css.addedBy}>Купив(ла): {buyerName}</p>
                    )}
                    {item.notes && !isPurchased && (
                        <p className={css.notes}>{item.notes}</p>
                    )}
                </div>

                <div className={css.actions}>
                    <span className={css.amountBadge}>
                        {item.quantity} {unit}
                    </span>

                    {onDelete && (
                        <button
                            type="button"
                            onClick={() => onDelete(item._id)}
                            disabled={isDeleting || isUpdating}
                            className={css.deleteButton}
                            aria-label={`Видалити ${productName}`}
                            title="Видалити"
                        >
                            <svg
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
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
      
        </li>
    );
};

export default ProductItem;
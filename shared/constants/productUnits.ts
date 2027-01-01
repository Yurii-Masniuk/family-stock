export const PRODUCT_UNITS = [
    'шт',
    'кг',
    'г',
    'л',
    'мл',
    'уп',
    'пач',
    'дес',
    'рулон',
    'пляшка',
    'банка',
    'пуч',
] as const;

export type ProductUnit = (typeof PRODUCT_UNITS)[number];
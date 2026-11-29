'use client';

import { useQuery } from '@tanstack/react-query';
import css from './ProductsList.module.css';
import { AxiosError } from 'axios';
import ProductItem from '../../ProductItem/components/ProductItem';

const ProductsList = () => {
  const queryProducts = useQuery({
    queryKey: ['productsList'],
    queryFn: () => getProducts(),
  });

  const products = queryProducts.data.products;
  const isLoading = queryProducts.isLoading;
  const error = queryProducts.error;

  const getErrorMessage = () => {
    if (!error) return null;
    const err = error as AxiosError<{ message: string }>;
    const status = err.response?.status;

    switch (status) {
      case 400:
        return "Некоректний запит. Перевірте параметри.";
      case 401:
        return "Будь ласка, увійдіть у систему.";
      case 404:
        return "Продуктів не знайдено.";
      default:
        if (status && status >= 500) {
          return "Помилка на сервері. Спробуйте пізніше.";
        } else {
          return err.response?.data?.message || err.message || "Не вдалося завантажити список продуктів.";
        };
    };
  };

  const errMessage = getErrorMessage();

  return (
    <div>

      {isLoading && <p className={css.loading}>Завантаження...</p>}
      {errMessage && <p className={css.error}>{errMessage}</p>}
      
      {products && <ul>
        {products.map((el) => (
          <div key={el._id}>
            <ProductItem
              key={el._id}
              element={el}
              isActive={el}
              owner={el}
            />
          </div>
        ))}
      </ul>}

      {!isLoading && !error && !products && <p className={css.noCars}>Продуктів не знайдено</p>}
      
    </div>
  );
};

export default ProductsList;
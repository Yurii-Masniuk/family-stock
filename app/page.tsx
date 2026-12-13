import ProductsList from '@/features/Products/ProductsList/components/ProductsList';
import css from './page.module.css';

const Home = () => {
  return (
    <div className={css['Home']}>
      <ProductsList familyId='' selectedCategoryId=''/>
    </div>
  );
};

export default Home;
import Join from '@/features/Join/components/Join';
import css from './page.module.css';

const Page = () => {
  return (
    <div className={css['page']}>
      <Join/>
    </div>
  );
};

export default Page;
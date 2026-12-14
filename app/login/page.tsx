import Login from '@/features/Auth/Login/components/Login';
import css from './page.module.css';

const Page = () => {
  return (
    <div className={css['page']}>
      <Login/>
    </div>
  );
};

export default Page;
import FamilyList from '@/features/MyFamilies/FamilyList/components/FamilyList';
import css from './page.module.css';
import CreateFamily from '@/features/MyFamilies/CreateFamily/components/CreateFamily';

const Page = () => {
  return (
    <div className={css.page}>
      <FamilyList />
      <CreateFamily />
    </div>
  );
};

export default Page;
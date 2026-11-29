import css from './page.module.css';

interface PageProps{

}

const Page = ({}:PageProps) => {
  return (
    <div className={css['page']}>
      Create new product
    </div>
  );
};

export default Page;
import css from './page.module.css';

interface PageProps{

}

const Page = ({ }: PageProps) => {
  
  return (
    <div className={css['page']}>
      Members list
    </div>
  );
};

export default Page;
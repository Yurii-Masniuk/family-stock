import CreateProduct from '@/features/Products/CreateProduct/components/CreateProduct';
import css from './page.module.css';

interface PageProps {
  params: Promise<{ familyId: string }>;
}

const Page = async ({ params }: PageProps) => {
  const { familyId } = await params;
  return (
    <div className={css.page}>
      <CreateProduct familyId={familyId} />
    </div>
  );
};

export default Page;
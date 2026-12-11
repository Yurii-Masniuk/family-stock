import MemberList from '@/features/Members/MemberList/components/MemberList';
import css from './page.module.css';

interface PageProps{
  params: Promise<{familyId: string}>
};

const Page = async ({ params }: PageProps) => {
  const { familyId } = await params;
  
  return (
    <div className={css.page}>
      <MemberList familyId={familyId} />
    </div>
  );
};

export default Page;
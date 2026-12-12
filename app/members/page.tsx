// 'use client';

// import { useQuery } from '@tanstack/react-query';
// import { getFamilies } from '@/shared/services/families';
// import MemberList from '@/features/Members/MemberList/components/MemberList';
// import InviteMember from '@/features/Invitation/components/InviteMember';
// import css from './page.module.css';

// const Page = () => {
//   const { data: familiesRes, isLoading, isError, error } = useQuery({
//     queryKey: ['families'],
//     queryFn: () => getFamilies(),
//     retry: false,
//   });

//   const activeFamilyId = familiesRes?.data?.[0]?._id;

//   if (isLoading) {
//     return <div className={css.page}>Завантаження...</div>;
//   }

//   if (isError || !activeFamilyId) {
//     const status = (error as { response?: { status?: number } })?.response?.status;
//     return (
//       <div className={css.page}>
//         {status === 401
//           ? 'Будь ласка, увійдіть через Google, щоб переглянути учасників.'
//           : 'Не вдалося завантажити дані родини (сервер повернув помилку або потрібна авторизація).'}
//       </div>
//     );
//   }

//   return (
//     <div className={css.page}>
//       <MemberList familyId={activeFamilyId} />
//       <InviteMember familyId={activeFamilyId} />
//     </div>
//   );
// };

// export default Page;

import MemberList from '@/features/Members/MemberList/components/MemberList';
import css from './page.module.css';
import InviteMember from '@/features/Invitation/components/InviteMember';

interface PageProps{
  params: Promise<{familyId: string}>
};

const Page = async ({ params }: PageProps) => {
  const { familyId } = await params;
  
  return (
    <div className={css.page}>
      <MemberList familyId={familyId} />
      <InviteMember familyId={familyId} />
    </div>
  );
};

export default Page;
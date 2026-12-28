import { useQuery } from "@tanstack/react-query";
import { getFamilies } from "../services/families";
import { useMemo } from "react";
import { ACTIVE_FAMILY_STORAGE_KEY } from "@/features/MyFamilies/FamilyList/components/FamilyList";

export const useFamily = () => {
    const { data: familiesRes, isLoading, error } = useQuery({
        queryKey: ['families'],
        queryFn: () => getFamilies({ limit: 50 }),
        retry: false,
    });
    return { familiesRes, isLoading, error };
};

export const useActiveFamilyId = () => {
  const { familiesRes } = useFamily();
  const activeFamilyId = useMemo(() => {
    const families = familiesRes?.data ?? [];
    if (families.length === 0) return null;
    
    try {
      const savedId =
        typeof window !== 'undefined'
          ? window.localStorage.getItem(ACTIVE_FAMILY_STORAGE_KEY)
          : null;
      const matched = savedId
        ? families.find((fam) => fam._id === savedId)
        : undefined;
      return matched?._id ?? families[0]._id;
    } catch {
      return families[0]._id;
    }
  }, [familiesRes]);
  return activeFamilyId;
};
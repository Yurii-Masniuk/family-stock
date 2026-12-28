import { useQuery } from "@tanstack/react-query";
import { getFamilies } from "../services/families";
import { useEffect, useMemo, useState } from "react";
import { useFamily } from "./useFamily";
import { ACTIVE_FAMILY_STORAGE_KEY } from "@/features/MyFamilies/FamilyList/components/FamilyList";

const getStoredFamilyId = (): string | null => {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(ACTIVE_FAMILY_STORAGE_KEY);
  } catch {
    return null;
  }
};

export const useProduct = () => {
    const { data: familiesRes, isLoading, error } = useQuery({
        queryKey: ['families'],
        queryFn: () => getFamilies({ limit: 50 }),
        retry: false,
    });
    return { familiesRes, isLoading, error };
};

export const useProductActiveFamilyId = () => {
    const [storedFamilyId, setStoredFamilyId] = useState<string | null>(getStoredFamilyId);

    useEffect(() => {
        const syncStoredId = () => setStoredFamilyId(getStoredFamilyId());
        window.addEventListener('storage', syncStoredId);
        window.addEventListener('active-family-changed', syncStoredId);
        
        return () => {
            window.removeEventListener('storage', syncStoredId);
            window.removeEventListener('active-family-changed', syncStoredId);
        };
        
    }, []);
    
    const { familiesRes } = useFamily();
    const activeFamilyId = useMemo(() => {
        const families = familiesRes?.data ?? [];
        
        if (families.length === 0) return null;
        const matched = storedFamilyId ? families.find((fam) => fam._id === storedFamilyId) : undefined;
        
        return matched?._id ?? families[0]._id;
    }, [familiesRes, storedFamilyId]);
    return activeFamilyId;
};
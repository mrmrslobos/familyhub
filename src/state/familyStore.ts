import create from 'zustand';

export interface Member {
  id: string;
  user_id: string;
  family_id: string;
  role: 'owner' | 'parent' | 'child';
  display_name: string;
  avatar_url: string | null;
}

interface FamilyState {
  familyId: string | null;
  members: Member[];
  setFamilyId: (id: string | null) => void;
  setMembers: (members: Member[]) => void;
}

export const useFamilyStore = create<FamilyState>((set) => ({
  familyId: null,
  members: [],
  setFamilyId: (id) => set({ familyId: id }),
  setMembers: (members) => set({ members }),
}));
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type Assignee = { id: string; name: string; isSelf?: boolean; photo?: string };
type AssigneeStore = {
  assignees: Assignee[];
  addAssignee: (name: string) => void;
  renameAssignee: (id: string, name: string) => void;
  removeAssignee: (id: string) => void;
  setAssigneePhoto: (id: string, photo: string | null) => void;
};

const initialAssignees = (): Assignee[] => [{ id: 'self-alex', name: 'Alex (Você)', isSelf: true }];

const useAssigneeStore = create<AssigneeStore>()(persist((set, get) => ({
  assignees: initialAssignees(),
  addAssignee: (name) => set((state) => ({ assignees: [...state.assignees, { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, name }] })),
  renameAssignee: (id, name) => set((state) => ({ assignees: state.assignees.map((person) => person.id === id && !person.isSelf ? { ...person, name } : person) })),
  removeAssignee: (id) => set((state) => ({ assignees: state.assignees.filter((person) => person.id !== id || person.isSelf) })),
  setAssigneePhoto: (id, photo) => set((state) => ({ assignees: state.assignees.map((person) => person.id === id ? { ...person, photo: photo || undefined } : person) })),
}), {
  name: 'projekan-assignees',
  storage: createJSONStorage(() => AsyncStorage),
  version: 1,
  migrate: (persisted: any) => ({ ...persisted, assignees: Array.isArray(persisted?.assignees) ? [...initialAssignees(), ...persisted.assignees.filter((person: Assignee) => person?.id !== 'self-alex')] : initialAssignees() }),
}));

export default useAssigneeStore;

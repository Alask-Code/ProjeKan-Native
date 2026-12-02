import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ShoppingList = { id: string; name: string };
export type ShoppingItem = { id: number; listId: string; name: string; price: number; checked: boolean; createdAt: number };

type ShoppingStore = {
  lists: ShoppingList[];
  items: ShoppingItem[];
  selectedListId: string;
  setSelectedListId: (id: string) => void;
  addList: (name: string) => void;
  renameList: (id: string, name: string) => void;
  removeList: (id: string) => void;
  addItem: (listId: string, name: string, price: number) => void;
  updateItem: (id: number, changes: Partial<Pick<ShoppingItem, 'name' | 'price'>>) => void;
  toggleItem: (id: number) => void;
  removeItem: (id: number) => void;
  clearAllShopping: () => void;
  importShopping: (lists: ShoppingList[], items: ShoppingItem[]) => void;
};

const initialLists = (): ShoppingList[] => [{ id: 'shopping-default', name: 'Minha lista de compras' }];

function normalizeShopping(lists: ShoppingList[], items: ShoppingItem[]) {
  const usedListIds = new Set<string>();
  const normalizedLists = lists.length ? lists.map((list, index) => {
    const baseId = typeof list.id === 'string' && list.id ? list.id : `shopping-list-${index}`;
    let id = baseId;
    let suffix = 1;
    while (usedListIds.has(id)) id = `${baseId}-${suffix++}`;
    usedListIds.add(id);
    return { ...list, id };
  }) : initialLists();

  const usedItemIds = new Set<number>();
  let nextItemId = items.reduce((max, item) => Number.isFinite(item.id) ? Math.max(max, item.id) : max, Date.now());
  const normalizedItems = items.map((item) => {
    let id = Number.isFinite(item.id) ? item.id : ++nextItemId;
    if (usedItemIds.has(id)) id = ++nextItemId;
    usedItemIds.add(id);
    const listExists = normalizedLists.some((list) => list.id === item.listId);
    return { ...item, id, listId: listExists ? item.listId : normalizedLists[0].id, price: Number.isFinite(item.price) && item.price >= 0 ? item.price : 0, checked: Boolean(item.checked) };
  });
  return { lists: normalizedLists, items: normalizedItems };
}

const useShoppingStore = create<ShoppingStore>()(persist((set, get) => ({
  lists: initialLists(),
  items: [],
  selectedListId: 'shopping-default',
  setSelectedListId: (selectedListId) => set({ selectedListId }),
  addList: (name) => set((state) => {
    const baseId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    let id = baseId;
    let suffix = 1;
    while (state.lists.some((list) => list.id === id)) id = `${baseId}-${suffix++}`;
    return { lists: [...state.lists, { id, name }], selectedListId: id };
  }),
  renameList: (id, name) => set((state) => ({ lists: state.lists.map((list) => list.id === id ? { ...list, name } : list) })),
  removeList: (id) => set((state) => {
    if (state.lists.length <= 1) return {};
    const lists = state.lists.filter((list) => list.id !== id);
    return { lists, items: state.items.filter((item) => item.listId !== id), selectedListId: state.selectedListId === id ? lists[0].id : state.selectedListId };
  }),
  addItem: (listId, name, price) => set((state) => {
    let id = Date.now();
    while (state.items.some((item) => item.id === id)) id += 1;
    return { items: [{ id, listId, name, price: Math.max(0, price), checked: false, createdAt: Date.now() }, ...state.items] };
  }),
  updateItem: (id, changes) => set((state) => ({ items: state.items.map((item) => item.id === id ? { ...item, ...changes, ...(changes.price !== undefined ? { price: Math.max(0, changes.price) } : {}) } : item) })),
  toggleItem: (id) => set((state) => ({ items: state.items.map((item) => item.id === id ? { ...item, checked: !item.checked } : item) })),
  removeItem: (id) => set((state) => ({ items: state.items.filter((item) => item.id !== id) })),
  clearAllShopping: () => set({ lists: initialLists(), items: [], selectedListId: 'shopping-default' }),
  importShopping: (lists, items) => {
    const normalized = normalizeShopping(lists, items);
    set({ ...normalized, selectedListId: normalized.lists[0].id });
  }
}), {
  name: 'projekan-shopping',
  storage: createJSONStorage(() => AsyncStorage),
  version: 1,
  migrate: (persisted: any) => {
    const normalized = normalizeShopping(Array.isArray(persisted?.lists) ? persisted.lists : [], Array.isArray(persisted?.items) ? persisted.items : []);
    const selectedListId = normalized.lists.some((list) => list.id === persisted?.selectedListId) ? persisted.selectedListId : normalized.lists[0].id;
    return { ...persisted, ...normalized, selectedListId };
  }
}));

export default useShoppingStore;

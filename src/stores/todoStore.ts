import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface TodoItem {
  id: number;
  listId: string;
  text: string;
  done: boolean;
  createdAt: number;
}
export interface TodoList { id: string; name: string; }
interface TodoStore {
  lists: TodoList[];
  todos: TodoItem[];
  selectedListId: string;
  setSelectedListId: (id: string) => void;
  addList: (name: string) => string;
  renameList: (id: string, name: string) => void;
  removeList: (id: string) => void;
  addTodo: (listId: string, text: string) => void;
  updateTodo: (id: number, text: string) => void;
  toggleTodo: (id: number) => void;
  removeTodo: (id: number) => void;
  clearCompleted: (listId: string) => void;
  uncheckCompleted: (listId: string) => void;
  clearAllTodos: () => void;
  importTodos: (lists: TodoList[], todos: TodoItem[]) => void;
}

function normalizeTodoData(lists: TodoList[], todos: TodoItem[]) {
  const usedListIds = new Set<string>();
  const normalizedLists = lists.length ? lists.map((list, index) => {
    let id = typeof list.id === 'string' && list.id.length ? list.id : `list-${index}`;
    const baseId = id;
    let suffix = 1;
    while (usedListIds.has(id)) id = `${baseId}-${suffix++}`;
    usedListIds.add(id);
    return { ...list, id };
  }) : [{ id: 'default', name: 'Minha lista' }];
  const usedTodoIds = new Set<number>();
  let nextTodoId = todos.reduce((maximum, todo) => Number.isFinite(todo.id) ? Math.max(maximum, todo.id) : maximum, Date.now());
  const normalizedTodos = todos.map((todo) => {
    let id = Number.isFinite(todo.id) ? todo.id : ++nextTodoId;
    if (usedTodoIds.has(id)) id = ++nextTodoId;
    usedTodoIds.add(id);
    return { ...todo, id, listId: todo.listId ?? 'default' };
  });
  return { lists: normalizedLists, todos: normalizedTodos };
}

const useTodoStore = create<TodoStore>()(
  persist(
    (set) => ({
      lists: [{ id: 'default', name: 'Minha lista' }],
      todos: [],
      selectedListId: 'default',
      setSelectedListId: (selectedListId) => set({ selectedListId }),
      addList: (name) => {
        const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        set((state) => ({ lists: [...state.lists, { id, name }] }));
        return id;
      },
      renameList: (id, name) => set((state) => ({ lists: state.lists.map((list) => list.id === id ? { ...list, name } : list) })),
      removeList: (id) => set((state) => {
        if (state.lists.length <= 1) return {};
        const lists = state.lists.filter((list) => list.id !== id);
        return {
          lists,
          todos: state.todos.filter((todo) => todo.listId !== id),
          selectedListId: state.selectedListId === id ? lists[0].id : state.selectedListId,
        };
      }),
      addTodo: (listId, text) =>
        set((state) => {
          let id = Date.now();
          while (state.todos.some((todo) => todo.id === id)) id += 1;
          const createdAt = Date.now();
          return { todos: [{ id, listId, text, done: false, createdAt }, ...state.todos] };
        }),
      updateTodo: (id, text) => set((state) => ({ todos: state.todos.map((todo) => todo.id === id ? { ...todo, text } : todo) })),
      toggleTodo: (id) =>
        set((state) => ({ todos: state.todos.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)) })),
      removeTodo: (id) => set((state) => ({ todos: state.todos.filter((todo) => todo.id !== id) })),
      clearCompleted: (listId) => set((state) => ({ todos: state.todos.filter((todo) => todo.listId !== listId || !todo.done) })),
      uncheckCompleted: (listId) => set((state) => ({ todos: state.todos.map((todo) => todo.listId === listId && todo.done ? { ...todo, done: false } : todo) })),
      clearAllTodos: () => set({ lists: [], todos: [], selectedListId: 'default' }),
      importTodos: (lists, todos) => {
        const normalized = normalizeTodoData(lists, todos);
        set({ ...normalized, selectedListId: normalized.lists[0].id });
      }
    }),
    {
      name: 'projekan-todos',
      storage: createJSONStorage(() => AsyncStorage),
      version: 2,
      migrate: (persisted: any) => {
        const todos = Array.isArray(persisted?.todos) ? persisted.todos : [];
        const lists = Array.isArray(persisted?.lists) ? persisted.lists : [];
        const normalized = normalizeTodoData(lists, todos);
        return {
          ...persisted,
          ...normalized,
          selectedListId: normalized.lists.some((list: TodoList) => list.id === persisted?.selectedListId)
            ? persisted.selectedListId
            : normalized.lists[0].id,
        };
      },
    }
  )
);
export default useTodoStore;

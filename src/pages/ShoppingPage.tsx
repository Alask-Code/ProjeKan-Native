import React, { useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import type { ThemeSettings } from '../stores/themeStore';
import useShoppingStore from '../stores/shoppingStore';
import { Action, AppIcon, Eyebrow, Panel, SectionTitle, Title } from '../components/ui';
import { cardStyle, fontFamily, inputDynamic } from '../utils/theme';
import { useAppDialog } from '../hooks/useAppDialog';

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
function parsePrice(value: string) {
  const normalized = value.trim().replace(/R\$\s?/i, '').replace(/\s/g, '').replace(/\.(?=.*[,])/g, '').replace(',', '.');
  const price = Number(normalized);
  return Number.isFinite(price) && price >= 0 ? price : null;
}

export function ShoppingScreen({ theme, showDialog }: { theme: ThemeSettings; showDialog: ReturnType<typeof useAppDialog>['showDialog'] }) {
  const lists = useShoppingStore((state) => state.lists);
  const items = useShoppingStore((state) => state.items);
  const selectedListId = useShoppingStore((state) => state.selectedListId);
  const setSelectedListId = useShoppingStore((state) => state.setSelectedListId);
  const addList = useShoppingStore((state) => state.addList);
  const renameList = useShoppingStore((state) => state.renameList);
  const removeList = useShoppingStore((state) => state.removeList);
  const addItem = useShoppingStore((state) => state.addItem);
  const updateItem = useShoppingStore((state) => state.updateItem);
  const toggleItem = useShoppingStore((state) => state.toggleItem);
  const removeItem = useShoppingStore((state) => state.removeItem);
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [listName, setListName] = useState('');
  const [renameValue, setRenameValue] = useState('');
  const [addingList, setAddingList] = useState(false);
  const [renamingList, setRenamingList] = useState(false);
  const [editingItemId, setEditingItemId] = useState<number | null>(null);
  const [editingName, setEditingName] = useState('');
  const [editingPrice, setEditingPrice] = useState('');
  const list = lists.find((item) => item.id === selectedListId) ?? lists[0];
  const currentItems = items.filter((item) => item.listId === list?.id);
  const total = currentItems.reduce((sum, item) => sum + item.price, 0);
  const inputStyle = inputDynamic(theme);

  const submitItem = () => {
    const parsed = parsePrice(price);
    if (!list || !name.trim() || parsed === null) {
      showDialog({ title: 'Confira os dados', message: 'Informe o nome do produto e um preço válido.', actions: [{ text: 'Entendi' }] });
      return;
    }
    addItem(list.id, name.trim(), parsed);
    setName(''); setPrice('');
  };
  const submitList = () => {
    if (!listName.trim()) return;
    addList(listName.trim()); setListName(''); setAddingList(false);
  };
  const submitRename = () => {
    if (!list || !renameValue.trim()) return;
    renameList(list.id, renameValue.trim()); setRenamingList(false);
  };

  return <View className="flex-1" style={{ backgroundColor: theme.background }}>
    <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
      <Eyebrow theme={theme}>ORGANIZE SUAS COMPRAS</Eyebrow>
      <Title theme={theme}>Lista de compras</Title>
      <Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mb-4 text-xs">Adicione produtos e acompanhe o valor previsto da lista.</Text>

      <View className="mb-3 flex-row items-center justify-between"><SectionTitle theme={theme}>Suas listas</SectionTitle><Action theme={theme} secondary icon="plus" onPress={() => setAddingList((value) => !value)}>Nova lista</Action></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, paddingBottom: 8 }}>
        {lists.map((entry) => <Pressable key={entry.id} onPress={() => setSelectedListId(entry.id)} className="px-3 py-2" style={{ backgroundColor: entry.id === list?.id ? theme.primary : theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><Text style={{ color: entry.id === list?.id ? theme.background : theme.text, fontFamily: fontFamily(theme.font) }} className="text-[10px] font-bold">{entry.name}</Text></Pressable>)}
      </ScrollView>
      {addingList ? <View className="mb-3 flex-row gap-2"><TextInput value={listName} onChangeText={setListName} placeholder="Nome da lista" placeholderTextColor={theme.muted} style={[inputStyle, { flex: 1 }]} onSubmitEditing={submitList} returnKeyType="done"/><Action theme={theme} onPress={submitList}>Criar</Action></View> : null}

      {list ? <View className="mb-3 flex-row items-center justify-between"><Text numberOfLines={1} style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="flex-1 text-sm font-extrabold">{list.name}</Text><View className="flex-row gap-2"><Pressable accessibilityRole="button" accessibilityLabel="Renomear lista" onPress={() => { setRenameValue(list.name); setRenamingList((value) => !value); }} className="h-9 w-9 items-center justify-center" style={{ backgroundColor: theme.raised, borderRadius: theme.borderRadius }}><AppIcon name="pencil" size={16} color={theme.muted}/></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Excluir lista" onPress={() => lists.length <= 1 ? showDialog({ title: 'Mantenha uma lista', message: 'Crie outra lista antes de excluir a única lista de compras.', actions: [{ text: 'Entendi' }] }) : showDialog({ title: 'Excluir esta lista?', message: `A lista ${list.name} e seus produtos serão removidos.`, actions: [{ text: 'Cancelar', style: 'cancel' }, { text: 'Excluir', style: 'destructive', onPress: () => removeList(list.id) }] })} className="h-9 w-9 items-center justify-center" style={{ backgroundColor: theme.raised, borderRadius: theme.borderRadius }}><AppIcon name="trash" size={16} color={theme.danger}/></Pressable></View></View> : null}
      {renamingList ? <View className="mb-3 flex-row gap-2"><TextInput value={renameValue} onChangeText={setRenameValue} placeholder="Nome da lista" placeholderTextColor={theme.muted} style={[inputStyle, { flex: 1 }]} onSubmitEditing={submitRename} returnKeyType="done"/><Action theme={theme} onPress={submitRename}>Salvar</Action></View> : null}

      <Panel theme={theme}>
        <SectionTitle theme={theme}>Adicionar produto</SectionTitle>
        <TextInput value={name} onChangeText={setName} placeholder="O que você precisa comprar?" placeholderTextColor={theme.muted} style={[inputStyle, { marginTop: 12 }]} returnKeyType="next" />
        <View className="mt-2 flex-row items-center gap-2"><TextInput value={price} onChangeText={setPrice} placeholder="Preço (ex.: 12,50)" placeholderTextColor={theme.muted} keyboardType="decimal-pad" style={[inputStyle, { flex: 1 }]} onSubmitEditing={submitItem}/><Action theme={theme} icon="plus" onPress={submitItem}>Adicionar</Action></View>
      </Panel>

      <Panel theme={theme}>
        <View className="mb-1 flex-row items-center justify-between"><SectionTitle theme={theme}>Produtos</SectionTitle><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="text-[10px]">{currentItems.length} {currentItems.length === 1 ? 'item' : 'itens'}</Text></View>
        {currentItems.length ? currentItems.map((item) => <View key={item.id} className="flex-row items-center border-b py-3" style={{ borderColor: theme.border, borderBottomWidth: theme.borderWidth }}>
          <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: item.checked }} accessibilityLabel={item.checked ? `Desmarcar ${item.name}` : `Marcar ${item.name}`} onPress={() => toggleItem(item.id)} className="mr-3 h-6 w-6 items-center justify-center"><Svg width={23} height={23} viewBox="0 0 24 24"><Rect x={3} y={3} width={18} height={18} rx={Math.min(theme.borderRadius, 5)} fill={item.checked ? theme.primary : theme.raised} stroke={theme.border} strokeWidth={theme.borderWidth}/>{item.checked ? <Path d="m7 12 3.2 3.2L17.5 8" fill="none" stroke={theme.background} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"/> : null}</Svg></Pressable>
          {editingItemId === item.id ? <View className="min-w-0 flex-1 flex-row items-center gap-2"><TextInput autoFocus value={editingName} onChangeText={setEditingName} placeholder="Produto" placeholderTextColor={theme.muted} style={[inputStyle, { flex: 1, minWidth: 0, paddingVertical: 7, paddingHorizontal: 8, fontSize: 11 }]} returnKeyType="next"/><TextInput value={editingPrice} onChangeText={setEditingPrice} keyboardType="decimal-pad" placeholder="Preço" placeholderTextColor={theme.muted} style={[inputStyle, { width: 78, paddingVertical: 7, paddingHorizontal: 7, fontSize: 11 }]} onSubmitEditing={() => { const parsed = parsePrice(editingPrice); if (editingName.trim() && parsed !== null) { updateItem(item.id, { name: editingName.trim(), price: parsed }); setEditingItemId(null); } }}/></View> : <View className="min-w-0 flex-1 flex-row items-center justify-between gap-2"><Text numberOfLines={1} style={{ color: item.checked ? theme.muted : theme.text, textDecorationLine: item.checked ? 'line-through' : 'none', fontFamily: fontFamily(theme.font) }} className="flex-1 text-xs font-semibold">{item.name}</Text><Text numberOfLines={1} style={{ color: theme.primary, fontFamily: fontFamily(theme.font) }} className="shrink-0 text-xs font-bold">{money.format(item.price)}</Text></View>}
          {editingItemId === item.id ? <Pressable accessibilityRole="button" accessibilityLabel="Salvar produto" onPress={() => { const parsed = parsePrice(editingPrice); if (!editingName.trim() || parsed === null) { showDialog({ title: 'Confira os dados', message: 'Informe um nome e um preço válido para o produto.', actions: [{ text: 'Entendi' }] }); return; } updateItem(item.id, { name: editingName.trim(), price: parsed }); setEditingItemId(null); }} className="ml-2 h-8 w-8 items-center justify-center"><AppIcon name="check" size={17} color={theme.success}/></Pressable> : <Pressable accessibilityRole="button" accessibilityLabel={`Editar ${item.name}`} onPress={() => { setEditingItemId(item.id); setEditingName(item.name); setEditingPrice(item.price.toFixed(2).replace('.', ',')); }} className="ml-2 h-8 w-8 items-center justify-center"><AppIcon name="pencil" size={15} color={theme.muted}/></Pressable>}
          <Pressable accessibilityRole="button" accessibilityLabel={`Remover ${item.name}`} onPress={() => removeItem(item.id)} className="ml-2 h-8 w-8 items-center justify-center"><AppIcon name="close" size={16} color={theme.muted}/></Pressable>
        </View>) : <Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="py-5 text-center text-xs">Sua lista ainda está vazia. Adicione o primeiro produto acima.</Text>}
      </Panel>
    </ScrollView>
    <View className="border-t px-4 py-3" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderTopWidth: theme.borderWidth }}><View className="flex-row items-center justify-between"><View><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="text-[10px] font-semibold">TOTAL PREVISTO</Text><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mt-0.5 text-[9px]">{currentItems.length} {currentItems.length === 1 ? 'produto' : 'produtos'} na lista</Text></View><Text style={{ color: theme.primary, fontFamily: fontFamily(theme.font) }} className="text-xl font-black">{money.format(total)}</Text></View></View>
  </View>;
}

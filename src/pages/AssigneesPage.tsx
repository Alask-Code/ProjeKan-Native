import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import type { ThemeSettings } from '../stores/themeStore';
import useAssigneeStore, { type Assignee } from '../stores/assigneeStore';
import useNativeProjects from '../stores/nativeProjectStore';
import { Action, AppIcon, Eyebrow, Panel, SectionTitle, Title } from '../components/ui';
import { fontFamily, inputDynamic } from '../utils/theme';
import { useAppDialog } from '../hooks/useAppDialog';
import { useUserProfile } from '../hooks/useUserProfile';
import { chooseImage } from '../utils/media';

export function AssigneesScreen({ theme, showDialog, onRename, onSelfPhotoChange }: { theme: ThemeSettings; showDialog: ReturnType<typeof useAppDialog>['showDialog']; onRename: (previousName: string, nextName: string) => void; onSelfPhotoChange: (photo: string | null) => void }) {
  const assignees = useAssigneeStore((state) => state.assignees);
  const addAssignee = useAssigneeStore((state) => state.addAssignee);
  const renameAssignee = useAssigneeStore((state) => state.renameAssignee);
  const removeAssignee = useAssigneeStore((state) => state.removeAssignee);
  const setAssigneePhoto = useAssigneeStore((state) => state.setAssigneePhoto);
  const projects = useNativeProjects((state) => state.projects);
  const assignOwnerName = useNativeProjects((state) => state.assignOwnerName);
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [transferTargetId, setTransferTargetId] = useState<string | null>(null);
  const [showTransferOptions, setShowTransferOptions] = useState(false);
  const [photoMenuId, setPhotoMenuId] = useState<string | null>(null);
  const profile = useUserProfile();
  const field = inputDynamic(theme);
  const labelFor = (person: Assignee) => person.isSelf ? `${profile.name.trim() || 'Meu perfil'} (Você)` : person.name;
  const countFor = (person: Assignee) => projects.filter((project) => project.owner === labelFor(person)).length;
  const finishDelete = (person: Assignee) => {
    const projectCount = countFor(person);
    if (projectCount > 0) {
      if (!transferTargetId) return;
      const target = assignees.find((candidate) => candidate.id === transferTargetId);
      if (!target || target.id === person.id) return;
      const targetName = labelFor(target);
      showDialog({ title: 'Reatribuir e excluir?', message: `Os ${projectCount} projetos de ${labelFor(person)} serão atribuídos a ${targetName}.`, actions: [{ text: 'Cancelar', style: 'cancel' }, { text: 'Confirmar', style: 'destructive', onPress: () => { assignOwnerName(labelFor(person), targetName); removeAssignee(person.id); setPendingDeleteId(null); setTransferTargetId(null); setShowTransferOptions(false); } }] });
      return;
    }
    showDialog({ title: 'Excluir responsável?', message: `${labelFor(person)} não tem projetos atribuídos. Deseja remover esta pessoa?`, actions: [{ text: 'Cancelar', style: 'cancel' }, { text: 'Excluir', style: 'destructive', onPress: () => { removeAssignee(person.id); setPendingDeleteId(null); } }] });
  };

  return <ScrollView className="flex-1" style={{ backgroundColor: theme.background }} contentContainerStyle={{ padding: 16, paddingBottom: 28 }} keyboardShouldPersistTaps="handled">
    <Eyebrow theme={theme}>EQUIPE DO PROJEKAN</Eyebrow>
    <Title theme={theme}>Responsáveis</Title>
    <Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mb-4 text-xs">Gerencie as pessoas que podem ser atribuídas aos projetos.</Text>
    <Panel theme={theme}>
      <SectionTitle theme={theme}>Adicionar responsável</SectionTitle>
      <View className="mt-3 flex-row items-center gap-2"><TextInput value={newName} onChangeText={setNewName} placeholder="Nome da pessoa" placeholderTextColor={theme.muted} style={[field, { flex: 1 }]} returnKeyType="done" onSubmitEditing={() => { if (!newName.trim()) return; addAssignee(newName.trim()); setNewName(''); }}/><Action theme={theme} icon="plus" onPress={() => { if (!newName.trim()) return; addAssignee(newName.trim()); setNewName(''); }}>Adicionar</Action></View>
    </Panel>
    <Panel theme={theme}>
      <View className="mb-1 flex-row items-center justify-between"><SectionTitle theme={theme}>Pessoas</SectionTitle><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="text-[10px]">{assignees.length}</Text></View>
      {assignees.map((person) => {
        const assignedCount = countFor(person);
        const pending = pendingDeleteId === person.id;
        const personPhoto = person.photo || (person.isSelf ? profile.photo : null);
        const targets = assignees.filter((candidate) => candidate.id !== person.id);
        const transferTarget = targets.find((candidate) => candidate.id === transferTargetId);
        return <React.Fragment key={person.id}>
          <View className="flex-row items-center gap-2 border-b py-3" style={{ borderColor: theme.border, borderBottomWidth: theme.borderWidth }}>
            <Pressable accessibilityRole="button" accessibilityLabel={`Editar foto de ${labelFor(person)}`} onPress={() => setPhotoMenuId((current) => current === person.id ? null : person.id)} className="h-10 w-10 items-center justify-center overflow-hidden rounded-full" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth }}>
              {personPhoto ? <Image source={{ uri: personPhoto }} resizeMode="cover" className="h-full w-full"/> : <Text style={{ color: theme.primary, fontFamily: fontFamily(theme.font) }} className="text-sm font-black">{labelFor(person).trim().slice(0, 1).toUpperCase()}</Text>}
            </Pressable>
            {editingId === person.id ? <TextInput autoFocus value={editingName} onChangeText={setEditingName} style={[field, { flex: 1, paddingVertical: 7 }]} returnKeyType="done" onSubmitEditing={() => { if (!editingName.trim()) return; onRename(person.name, editingName.trim()); renameAssignee(person.id, editingName.trim()); setEditingId(null); }}/> : <View className="min-w-0 flex-1"><Text numberOfLines={1} style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-xs font-bold">{labelFor(person)}</Text><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mt-0.5 text-[9px]">{assignedCount} {assignedCount === 1 ? 'projeto' : 'projetos'}{person.isSelf ? ' · Perfil' : ''}</Text></View>}
            {person.isSelf ? null : editingId === person.id ? <Pressable accessibilityRole="button" accessibilityLabel="Salvar responsável" onPress={() => { if (!editingName.trim()) return; onRename(person.name, editingName.trim()); renameAssignee(person.id, editingName.trim()); setEditingId(null); }} className="h-9 w-9 items-center justify-center"><AppIcon name="check" size={17} color={theme.success}/></Pressable> : <><Pressable accessibilityRole="button" accessibilityLabel={`Editar ${person.name}`} onPress={() => { setEditingId(person.id); setEditingName(person.name); }} className="h-9 w-9 items-center justify-center"><AppIcon name="pencil" size={16} color={theme.muted}/></Pressable><Pressable accessibilityRole="button" accessibilityLabel={`Excluir ${person.name}`} onPress={() => { setPendingDeleteId(assignedCount > 0 ? person.id : null); setTransferTargetId(null); setShowTransferOptions(false); if (assignedCount === 0) finishDelete(person); }} className="h-9 w-9 items-center justify-center"><AppIcon name="trash" size={16} color={theme.danger}/></Pressable></>}
          </View>
          {photoMenuId === person.id ? <View style={{ marginLeft: 48, marginTop: 8, marginBottom: 10, flexDirection: 'row', alignItems: 'stretch', gap: 8 }}>
            <Pressable accessibilityRole="button" onPress={async () => { const photo = await chooseImage([1, 1]); if (photo) { if (person.isSelf) onSelfPhotoChange(photo); else setAssigneePhoto(person.id, photo); } setPhotoMenuId(null); }} style={{ flex: 1, minWidth: 0, height: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 8, backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><AppIcon name="image" size={14} color={theme.primary}/><Text numberOfLines={1} style={{ flexShrink: 1, color: theme.text, fontFamily: fontFamily(theme.font), fontSize: 10, fontWeight: '700', textAlign: 'center' }}>{personPhoto ? 'Trocar foto' : 'Adicionar foto'}</Text></Pressable>
            {personPhoto ? <Pressable accessibilityRole="button" onPress={() => { if (person.isSelf) onSelfPhotoChange(null); else setAssigneePhoto(person.id, null); setPhotoMenuId(null); }} style={{ flex: 1, minWidth: 0, height: 42, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, paddingHorizontal: 8, backgroundColor: theme.raised, borderColor: theme.danger, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><AppIcon name="trash" size={14} color={theme.danger}/><Text numberOfLines={1} style={{ flexShrink: 1, color: theme.danger, fontFamily: fontFamily(theme.font), fontSize: 10, fontWeight: '700', textAlign: 'center' }}>Remover foto</Text></Pressable> : null}
          </View> : null}
          {pending ? <View className="mb-2 mt-2 p-3" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
            {assignedCount > 0 ? <>
              <Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-[11px] font-bold">Reatribua {assignedCount} {assignedCount === 1 ? 'projeto' : 'projetos'} antes de excluir</Text>
              {targets.length ? <>
                <Pressable accessibilityRole="button" accessibilityLabel="Escolher novo responsável" accessibilityState={{ expanded: showTransferOptions }} onPress={() => setShowTransferOptions((open) => !open)} className="mt-2 flex-row items-center justify-between px-3 py-2.5" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><Text style={{ color: transferTarget ? theme.text : theme.muted, fontFamily: fontFamily(theme.font) }} className="text-[10px]">{transferTarget ? labelFor(transferTarget) : 'Selecionar responsável'}</Text><AppIcon name={showTransferOptions ? 'chevronUp' : 'chevronDown'} size={14} color={theme.muted}/></Pressable>
                {showTransferOptions ? <View className="mt-1 overflow-hidden border" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>{targets.map((target) => <Pressable key={target.id} accessibilityRole="button" onPress={() => { setTransferTargetId(target.id); setShowTransferOptions(false); }} className="border-b px-3 py-2.5" style={{ borderColor: theme.border, borderBottomWidth: theme.borderWidth }}><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-[10px]">{labelFor(target)} · {countFor(target)} {countFor(target) === 1 ? 'projeto' : 'projetos'}</Text></Pressable>)}</View> : null}
                <View className="mt-3 flex-row justify-end gap-2"><Action theme={theme} secondary onPress={() => setPendingDeleteId(null)}>Cancelar</Action><Action theme={theme} danger onPress={() => finishDelete(person)}>Reatribuir e excluir</Action></View>
              </> : <Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mt-2 text-[10px]">Adicione outro responsável antes de excluir esta pessoa.</Text>}
            </> : null}
          </View> : null}
        </React.Fragment>;
      })}
    </Panel>
  </ScrollView>;
}

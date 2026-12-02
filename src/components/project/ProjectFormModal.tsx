import React, { useEffect, useState } from 'react';
import { Image, Platform, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Project, ProjectDraft, ProjectStatus } from '../../stores/nativeProjectStore';
import { ThemeSettings } from '../../stores/themeStore';
import { columns } from '../../constants/app';
import { Action, AppIcon, Body, CloseButton, Eyebrow, Field } from '../../components/ui';
import { fontFamily, imageSource, inputDynamic } from '../../utils/theme';
import { chooseImage } from '../../utils/media';
import { ProjectModalWrapper } from './ProjectModalWrapper';
import { DatePickerField } from '../DatePickerField';
import useAssigneeStore from '../../stores/assigneeStore';
import { useUserProfile } from '../../hooks/useUserProfile';

export function ProjectFormModal({
  visible,
  project,
  theme,
  onClose,
  onSave
}: {
  visible: boolean;
  project: Project | null;
  theme: ThemeSettings;
  onClose: () => void;
  onSave: (draft: ProjectDraft) => void;
}) {
  const [name, setName] = useState(project?.name ?? '');
  const [description, setDescription] = useState(project?.description ?? '');
  const [status, setStatus] = useState<ProjectStatus>(project?.status ?? 'unstarted');
  const [priority, setPriority] = useState<Project['priority']>(project?.priority ?? 'Média');
  const [owner, setOwner] = useState(project?.owner ?? '');
  const [showAssigneeOptions, setShowAssigneeOptions] = useState(false);
  const [showStatusOptions, setShowStatusOptions] = useState(false);
  const [showPriorityOptions, setShowPriorityOptions] = useState(false);
  const assignees = useAssigneeStore((state) => state.assignees);
  const profile = useUserProfile();
  const selfName = `${profile.name.trim() || 'Meu perfil'} (Você)`;
  const [dueDate, setDueDate] = useState(project?.dueDate ?? '');
  const [repositoryUrl, setRepositoryUrl] = useState(project?.repositoryUrl ?? '');
  const [softwareDocumentDesignUrl, setSoftwareDocumentDesignUrl] = useState(project?.softwareDocumentDesignUrl ?? '');
  const [notes, setNotes] = useState(project?.notes ?? '');
  const [logo, setLogo] = useState<string | number | null>(project?.logo ?? null);
  const [backgroundImage, setBackgroundImage] = useState<string | number | null>(project?.backgroundImage ?? null);
  const [error, setError] = useState('');
  React.useEffect(() => {
    setName(project?.name ?? '');
    setDescription(project?.description ?? '');
    setStatus(project?.status ?? 'unstarted');
    setPriority(project?.priority ?? 'Média');
    setOwner(project?.owner ?? '');
    setDueDate(project?.dueDate ?? '');
    setRepositoryUrl(project?.repositoryUrl ?? '');
    setSoftwareDocumentDesignUrl(project?.softwareDocumentDesignUrl ?? '');
    setNotes(project?.notes ?? '');
    setLogo(project?.logo ?? null);
    setBackgroundImage(project?.backgroundImage ?? null);
    setError('');
  }, [project, visible]);
  const field = inputDynamic(theme);
  return (
    <ProjectModalWrapper visible={visible} theme={theme} onClose={onClose}>
      <View className="p-5" style={{ flex: 1, flexShrink: 1 }}>
        <View className="mb-4 flex-row items-center justify-between">
          <View>
            <Eyebrow theme={theme}>{project ? 'EDITAR PROJETO' : 'NOVO ESPAÇO DE TRABALHO'}</Eyebrow>
            <Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="mt-1 text-xl font-black">
              {project ? 'Editar projeto' : 'Criar projeto'}
            </Text>
          </View>
          <CloseButton theme={theme} onPress={onClose} />
        </View>
        <ScrollView
          style={{ flex: 1 }}
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          keyboardShouldPersistTaps="handled"
        >
          <Field label="Nome do projeto" theme={theme}>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Ex.: Lançamento do produto"
              placeholderTextColor={theme.muted}
              style={field}
            />
          </Field>
          <Field label="Descrição" theme={theme}>
            <TextInput
              multiline
              value={description}
              onChangeText={setDescription}
              placeholder="Qual é o objetivo deste projeto?"
              placeholderTextColor={theme.muted}
              style={[field, { minHeight: 72, textAlignVertical: 'top' }]}
            />
          </Field>
          <View className="flex-row gap-3">
            <View className="min-w-0 flex-1"><Field label="Status" theme={theme}>
              <Pressable accessibilityRole="button" accessibilityLabel="Selecionar status" accessibilityState={{ expanded: showStatusOptions }} onPress={() => { setShowStatusOptions((open) => !open); setShowPriorityOptions(false); }} className="flex-row items-center justify-between px-2.5 py-3" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><Text numberOfLines={1} style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="flex-1 text-[11px]">{columns.find((column) => column.key === status)?.label ?? status}</Text><AppIcon name={showStatusOptions ? 'chevronUp' : 'chevronDown'} size={15} color={theme.muted}/></Pressable>
              {showStatusOptions ? <View className="mt-1 overflow-hidden border" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>{columns.map((column) => <Pressable key={column.key} accessibilityRole="button" onPress={() => { setStatus(column.key); setShowStatusOptions(false); }} className="border-b px-2.5 py-2.5" style={{ borderColor: theme.border, borderBottomWidth: theme.borderWidth, backgroundColor: status === column.key ? theme.raised : theme.surface }}><Text numberOfLines={1} style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-[10px]">{column.label}</Text></Pressable>)}</View> : null}
            </Field></View>
            <View className="min-w-0 flex-1"><Field label="Prioridade" theme={theme}>
              <Pressable accessibilityRole="button" accessibilityLabel="Selecionar prioridade" accessibilityState={{ expanded: showPriorityOptions }} onPress={() => { setShowPriorityOptions((open) => !open); setShowStatusOptions(false); }} className="flex-row items-center justify-between px-2.5 py-3" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><Text numberOfLines={1} style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="flex-1 text-[11px]">{priority}</Text><AppIcon name={showPriorityOptions ? 'chevronUp' : 'chevronDown'} size={15} color={theme.muted}/></Pressable>
              {showPriorityOptions ? <View className="mt-1 overflow-hidden border" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>{(['Baixa', 'Média', 'Alta'] as Project['priority'][]).map((value) => <Pressable key={value} accessibilityRole="button" onPress={() => { setPriority(value); setShowPriorityOptions(false); }} className="border-b px-2.5 py-2.5" style={{ borderColor: theme.border, borderBottomWidth: theme.borderWidth, backgroundColor: priority === value ? theme.raised : theme.surface }}><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-[10px]">{value}</Text></Pressable>)}</View> : null}
            </Field></View>
          </View>
          <Field label="Responsável" theme={theme}>
            <Pressable accessibilityRole="button" accessibilityLabel="Selecionar responsável" accessibilityState={{ expanded: showAssigneeOptions }} onPress={() => setShowAssigneeOptions((open) => !open)} className="flex-row items-center justify-between px-3 py-3" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
              <Text numberOfLines={1} style={{ color: owner ? theme.text : theme.muted, fontFamily: fontFamily(theme.font) }} className="flex-1 text-xs">{owner || 'Sem responsável'}</Text><AppIcon name={showAssigneeOptions ? 'chevronUp' : 'chevronDown'} size={16} color={theme.muted}/>
            </Pressable>
            {showAssigneeOptions ? <View className="mt-1 overflow-hidden border" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
              {[{ id: 'none', label: 'Sem responsável', value: '' }, ...assignees.map((person) => ({ id: person.id, label: person.isSelf ? selfName : person.name, value: person.isSelf ? selfName : person.name }))].map((option) => <Pressable key={option.id} accessibilityRole="button" onPress={() => { setOwner(option.value); setShowAssigneeOptions(false); }} className="border-b px-3 py-3" style={{ borderColor: theme.border, borderBottomWidth: theme.borderWidth, backgroundColor: owner === option.value ? theme.raised : theme.surface }}><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-xs">{option.label}</Text></Pressable>)}
            </View> : null}
          </Field>
          <Field label="Data de entrega" theme={theme}>
            <DatePickerField value={dueDate} onChange={setDueDate} theme={theme} />
          </Field>
          <Field label="Repositório (opcional)" theme={theme}>
            <View
              className="flex-row items-center gap-2"
              style={[field, { flexDirection: 'row', alignItems: 'center' }]}
            >
              <AppIcon name="github" size={18} color={theme.muted} />
              <TextInput
                value={repositoryUrl}
                onChangeText={setRepositoryUrl}
                placeholder="https://github.com/usuario/projeto"
                placeholderTextColor={theme.muted}
                autoCapitalize="none"
                style={{
                  flex: 1,
                  paddingVertical: 0,
                  color: theme.text,
                  fontFamily: fontFamily(theme.font),
                  fontSize: 12
                }}
              />
            </View>
          </Field>
          <Field label="Software Document Design (PDF)" theme={theme}>
            <View
              className="flex-row items-center gap-2"
              style={[field, { flexDirection: 'row', alignItems: 'center' }]}
            >
              <AppIcon name="drive" size={18} color={theme.muted} />
              <TextInput
                value={softwareDocumentDesignUrl}
                onChangeText={setSoftwareDocumentDesignUrl}
                placeholder="Link do Google Drive"
                placeholderTextColor={theme.muted}
                autoCapitalize="none"
                keyboardType="url"
                style={{
                  flex: 1,
                  paddingVertical: 0,
                  color: theme.text,
                  fontFamily: fontFamily(theme.font),
                  fontSize: 12
                }}
              />
            </View>
          </Field>
          <Field label="Prévia do cartão" theme={theme}>
            <View className="h-32 overflow-hidden border" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
              {backgroundImage ? <Image source={imageSource(backgroundImage)} resizeMode="cover" className="absolute h-full w-full"/> : null}
              <View className="flex-1 justify-between p-3" style={{ backgroundColor: backgroundImage ? 'rgba(8, 14, 18, 0.48)' : 'transparent' }}>
                <View className="flex-row items-start justify-between">
                  <Pressable accessibilityRole="button" accessibilityLabel="Selecionar logo" onPress={async () => { const uri = await chooseImage([1, 1]); if (uri) setLogo(uri); }} className="h-11 w-11 items-center justify-center overflow-hidden border" style={{ backgroundColor: backgroundImage ? 'rgba(255,255,255,0.2)' : theme.surface, borderColor: backgroundImage ? 'rgba(255,255,255,0.65)' : theme.border, borderWidth: 1, borderRadius: theme.borderRadius }}>
                    {logo ? <Image source={imageSource(logo)} resizeMode="cover" className="h-full w-full"/> : <Text style={{ color: backgroundImage ? '#fff' : theme.primary }} className="text-base font-black">{name.trim().slice(0, 1).toUpperCase() || 'P'}</Text>}
                  </Pressable>
                  <View className="px-2.5 py-1.5" style={{ backgroundColor: backgroundImage ? 'rgba(0,0,0,0.48)' : theme.surface, borderRadius: theme.borderRadius }}><Text style={{ color: backgroundImage ? '#fff' : theme.muted, fontFamily: fontFamily(theme.font) }} className="text-[8px] font-bold">{columns.find((column) => column.key === status)?.label.toUpperCase()}</Text></View>
                </View>
                <View><Text numberOfLines={1} style={{ color: backgroundImage ? '#fff' : theme.text, fontFamily: fontFamily(theme.font) }} className="text-sm font-black">{name.trim() || 'Nome do projeto'}</Text><Text numberOfLines={1} style={{ color: backgroundImage ? 'rgba(255,255,255,0.82)' : theme.muted, fontFamily: fontFamily(theme.font) }} className="mt-1 text-[9px]">{description.trim() || 'A descrição do projeto aparecerá aqui.'}</Text></View>
              </View>
            </View>
            <View className="mt-2 flex-row gap-2">
              <View className="min-w-0 flex-1"><Action theme={theme} secondary onPress={async () => { const uri = await chooseImage([1, 1]); if (uri) setLogo(uri); }}>{logo ? 'Trocar logo' : 'Adicionar logo'}</Action>{logo ? <Pressable accessibilityRole="button" onPress={() => setLogo(null)} className="mt-1 self-center py-1"><Text style={{ color: theme.danger, fontFamily: fontFamily(theme.font) }} className="text-[9px] font-semibold">Remover</Text></Pressable> : null}</View>
              <View className="min-w-0 flex-1"><Action theme={theme} secondary onPress={async () => { const uri = await chooseImage([16, 9]); if (uri) setBackgroundImage(uri); }}>{backgroundImage ? 'Trocar capa' : 'Adicionar capa'}</Action>{backgroundImage ? <Pressable accessibilityRole="button" onPress={() => setBackgroundImage(null)} className="mt-1 self-center py-1"><Text style={{ color: theme.danger, fontFamily: fontFamily(theme.font) }} className="text-[9px] font-semibold">Remover</Text></Pressable> : null}</View>
            </View>
          </Field>
          <Field label="Notas" theme={theme}>
            <TextInput
              multiline
              value={notes}
              onChangeText={setNotes}
              placeholder="Links, decisões e informações úteis"
              placeholderTextColor={theme.muted}
              style={[field, { minHeight: 72, textAlignVertical: 'top' }]}
            />
          </Field>
        </ScrollView>
        <View className="mt-3 flex-row items-center gap-2">
          {error ? (
            <Text
              numberOfLines={2}
              style={{ color: theme.danger, fontFamily: fontFamily(theme.font) }}
              className="flex-1 text-[10px] font-semibold"
            >
              {error}
            </Text>
          ) : (
            <View className="flex-1" />
          )}
          <View className="flex-row justify-end gap-2">
            <Action theme={theme} secondary onPress={onClose}>
              Cancelar
            </Action>
            <Action
              theme={theme}
              onPress={() => {
                if (!name.trim()) {
                  setError('Informe o nome do projeto.');
                  return;
                }
                const category =
                  status === 'finished' ? 'finished' : status === 'unstarted' ? 'unstarted' : 'in-development';
                onSave({
                  name: name.trim(),
                  description: description.trim(),
                  status,
                  category,
                  priority,
                  owner: owner.trim(),
                  dueDate: dueDate.trim(),
                  repositoryUrl: repositoryUrl.trim(),
                  softwareDocumentDesignUrl: softwareDocumentDesignUrl.trim(),
                  notes,
                  logo: logo ?? '',
                  backgroundImage: backgroundImage ?? '',
                  properties: project?.properties ?? []
                });
              }}
            >
              ✓ {project ? 'Salvar alterações' : 'Criar projeto'}
            </Action>
          </View>
        </View>
      </View>
    </ProjectModalWrapper>
  );
}

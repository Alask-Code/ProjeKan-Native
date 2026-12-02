import React, { useMemo } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import appConfig from '../../../app.json';
import type { ThemeSettings } from '../../stores/themeStore';
import { Action, AppIcon, Body, SectionTitle } from '../../components/ui';
import AppModalShell from '../AppModalShell';
import { fontFamily, openExternalUrl } from '../../utils/theme';
import { CHANGELOG_MARKDOWN } from '../../constants/changelog.generated';
import { useReleaseUpdates } from '../../hooks/useReleaseUpdates';
import { parseChangelog } from '../../utils/changelog';
import ReleaseNotesSection from './ReleaseNotesSection';

export function SettingsModal({ visible, theme, onClose, onDeleteAll }: { visible: boolean; theme: ThemeSettings; onClose: () => void; onDeleteAll: () => void }) {
  const currentVersion = appConfig.expo.version;
  const installedVersionLabel = `${currentVersion}${__DEV__ ? ' (Desenvolvimento)' : ''}`;
  const releaseNotes = useMemo(() => parseChangelog(CHANGELOG_MARKDOWN), []);
  const { checkingUpdates, updateResult, checkForUpdates } = useReleaseUpdates(currentVersion);
  return <AppModalShell visible={visible} title="Configurações" subtitle="Preferências do aplicativo" theme={theme} onClose={onClose}>
    <ScrollView showsVerticalScrollIndicator keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, paddingBottom: 24 }}>
      <View className="mb-3 p-4" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
        <View className="mb-2"><SectionTitle theme={theme}>Dados do app</SectionTitle><Body theme={theme}>Apague projetos, listas, tarefas e dados do perfil salvos neste dispositivo.</Body></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Apagar todo o conteúdo salvo" onPress={onDeleteAll} className="flex-row items-center gap-3 rounded-xl border p-3" style={{ backgroundColor: theme.raised, borderColor: theme.danger, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
          <View className="h-9 w-9 items-center justify-center rounded-full" style={{ backgroundColor: theme.surface }}><AppIcon name="trash" size={17} color={theme.danger}/></View>
          <View className="flex-1"><Text style={{ color: theme.danger, fontFamily: fontFamily(theme.font) }} className="text-xs font-bold">Apagar todo o conteúdo</Text><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mt-0.5 text-[10px]">Esta ação não pode ser desfeita</Text></View><AppIcon name="chevronRight" size={16} color={theme.danger}/>
        </Pressable>
      </View>
      <View className="mb-4 p-4" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
        <View className="mb-3 flex-row items-center gap-2"><AppIcon name="arrowUpRight" size={17} color={theme.primary}/><View><SectionTitle theme={theme}>Atualizações</SectionTitle><Body theme={theme}>Versão instalada: {installedVersionLabel}</Body></View></View>
        <Action theme={theme} secondary onPress={checkForUpdates}>{checkingUpdates ? 'Consultando atualizações…' : 'Verificar atualizações'}</Action>
        {updateResult ? <View className="mt-3"><Text style={{ color: updateResult.kind === 'error' ? theme.danger : updateResult.kind === 'available' ? theme.warning : theme.success, fontFamily: fontFamily(theme.font) }} className="text-xs font-semibold">{updateResult.message}</Text>{updateResult.kind === 'available' ? <Pressable accessibilityRole="link" onPress={() => openExternalUrl(updateResult.url)} className="mt-2 flex-row items-center gap-1"><Text style={{ color: theme.primary, fontFamily: fontFamily(theme.font) }} className="text-xs font-bold">Abrir release</Text><AppIcon name="arrowUpRight" size={13} color={theme.primary}/></Pressable> : null}</View> : null}
      </View>
      <ReleaseNotesSection theme={theme} releaseNotes={releaseNotes}/>
    </ScrollView>
  </AppModalShell>;
}

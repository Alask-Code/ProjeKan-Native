import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, Share, Text, TextInput, View } from 'react-native';
import type { ThemeSettings } from '../../stores/themeStore';
import { Action, AppIcon } from '../ui';
import AppModalShell from '../AppModalShell';
import type { AppDialogOptions } from '../../hooks/useAppDialog';
import { fontFamily, inputDynamic } from '../../utils/theme';

export default function DataTransferModal({ visible, seed, theme, onClose, onImport, onShowDialog }: {
  visible: boolean;
  seed: string;
  theme: ThemeSettings;
  onClose: () => void;
  onImport: (seed: string) => void;
  onShowDialog: (options: AppDialogOptions) => void;
}) {
  const [mode, setMode] = useState<'import' | 'export'>('export');
  const [seedDraft, setSeedDraft] = useState('');
  useEffect(() => { if (visible) { setMode('export'); setSeedDraft(''); } }, [visible]);

  const shareSeed = async () => {
    try {
      await Share.share({ title: 'Seed ProjeKan', message: seed });
    } catch {
      onShowDialog({ title: 'Falha ao exportar', message: 'Não foi possível abrir o compartilhamento da seed.', actions: [{ text: 'Entendi' }] });
    }
  };

  return <AppModalShell visible={visible} title="Importar e exportar" subtitle="Backup de projetos, listas e tarefas" theme={theme} onClose={onClose}>
    <View className="flex-row gap-2 px-4 pt-4">
      {(['export', 'import'] as const).map((item) => {
        const selected = mode === item;
        return <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected }} onPress={() => setMode(item)} className="min-h-11 flex-1 flex-row items-center justify-center gap-2 border px-3" style={{ backgroundColor: selected ? theme.primary : theme.surface, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
          <AppIcon name={item === 'export' ? 'download' : 'upload'} size={15} color={selected ? theme.background : theme.primary} />
          <Text style={{ color: selected ? theme.background : theme.text, fontFamily: fontFamily(theme.font) }} className="text-xs font-bold">{item === 'export' ? 'Exportar' : 'Importar'}</Text>
        </Pressable>;
      })}
    </View>
    {mode === 'export' ? <View className="flex-1 p-4">
      <Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mb-3 text-xs leading-5">Compartilhe esta seed para fazer backup ou restaurar seus dados em outro dispositivo.</Text>
      <TextInput accessibilityLabel="Seed exportada" value={seed} multiline editable={false} selectTextOnFocus textAlignVertical="top" style={[inputDynamic(theme), { flex: 1, minHeight: 140, textAlignVertical: 'top' }]} />
      <View className="mt-4 flex-row justify-end"><Action theme={theme} icon="download" onPress={shareSeed}>Compartilhar seed</Action></View>
    </View> : <ScrollView className="flex-1 p-4" keyboardShouldPersistTaps="handled">
      <Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mb-3 text-xs leading-5">Cole a seed gerada pelo ProjeKan. A importação substituirá os projetos, as listas e as tarefas atuais.</Text>
      <TextInput accessibilityLabel="Seed de dados" value={seedDraft} onChangeText={setSeedDraft} multiline textAlignVertical="top" autoCapitalize="characters" autoCorrect={false} placeholder="PROJEKAN1-..." placeholderTextColor={theme.muted} style={[inputDynamic(theme), { minHeight: 220, textAlignVertical: 'top' }]} />
      <View className="mt-4 flex-row justify-end"><Action theme={theme} icon="upload" onPress={() => {
        if (!seedDraft.trim()) {
          onShowDialog({ title: 'Seed vazia', message: 'Cole a seed de dados para continuar.', actions: [{ text: 'Entendi' }] });
          return;
        }
        onImport(seedDraft);
        onClose();
      }}>Importar seed</Action></View>
    </ScrollView>}
  </AppModalShell>;
}

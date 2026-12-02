import React from 'react';
import { Pressable, ScrollView, Switch, Text, View } from 'react-native';
import type { ThemeSettings } from '../stores/themeStore';
import { Action, AppIcon, Body, Eyebrow, SectionTitle, Title } from '../components/ui';
import { fontFamily } from '../utils/theme';
import { useReminderSettings, type NotificationKind } from '../hooks/useReminderSettings';
import type { AppDialogOptions } from '../hooks/useAppDialog';
import ReminderTimePickerModal from '../components/profile/ReminderTimePickerModal';

const notificationOptions: { kind: NotificationKind; title: string; description: string; icon: 'tasks' | 'calendar' | 'clock' | 'backlog' | 'overview' }[] = [
  { kind: 'tasks', title: 'Tarefas pendentes', description: 'Lembrete diário para revisar tarefas que ainda não foram concluídas.', icon: 'tasks' },
  { kind: 'deadlines', title: 'Prazos próximos', description: 'Lembrete diário para conferir as datas de entrega dos projetos.', icon: 'calendar' },
  { kind: 'overdue', title: 'Projetos atrasados', description: 'Lembrete diário para revisar projetos com prazo vencido.', icon: 'clock' },
  { kind: 'highPriority', title: 'Prioridade alta', description: 'Lembrete diário para acompanhar projetos marcados como alta prioridade.', icon: 'backlog' },
  { kind: 'attention', title: 'Projetos em atenção', description: 'Lembrete diário para revisar projetos no status Atenção.', icon: 'overview' },
  { kind: 'weekly', title: 'Resumo semanal', description: 'Receba um resumo toda segunda-feira.', icon: 'overview' },
];

export function NotificationsScreen({ theme, onShowDialog }: { theme: ThemeSettings; onShowDialog: (options: AppDialogOptions) => void }) {
  const reminders = useReminderSettings(true, onShowDialog);
  const enabledCount = Object.values(reminders.enabledKinds).filter(Boolean).length;
  const anyEnabled = enabledCount > 0;
  const weeklyEnabled = reminders.enabledKinds.weekly;
  return <>
    <ScrollView className="flex-1" style={{ backgroundColor: theme.background }} contentContainerStyle={{ padding: 16, paddingBottom: 28 }}>
      <Eyebrow theme={theme}>PREFERÊNCIAS DO APLICATIVO</Eyebrow>
      <Title theme={theme}>Notificações</Title>
      <Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mb-4 text-xs">Escolha quais lembretes deseja receber neste dispositivo.</Text>
      <View className="mb-3 p-4" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
        <View className="mb-2"><SectionTitle theme={theme}>Tipos de notificação</SectionTitle><Body theme={theme}>{enabledCount ? `${enabledCount} ${enabledCount === 1 ? 'tipo ativo' : 'tipos ativos'}` : 'Todas as notificações estão desativadas.'}</Body></View>
        {notificationOptions.map((option, index) => <View key={option.kind} className="flex-row items-center gap-3 border-b py-3" style={{ borderColor: theme.border, borderBottomWidth: index === notificationOptions.length - 1 ? 0 : theme.borderWidth }}>
          <View className="h-10 w-10 shrink-0 items-center justify-center" style={{ backgroundColor: theme.raised, borderRadius: theme.borderRadius }}><AppIcon name={option.icon} size={18} color={theme.primary}/></View>
          <View className="min-w-0 flex-1"><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-xs font-bold">{option.title}</Text><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mt-0.5 text-[10px] leading-4">{option.description}</Text></View>
          <Switch accessibilityLabel={`Ativar notificações: ${option.title}`} value={reminders.enabledKinds[option.kind]} disabled={reminders.loadingPreferences} onValueChange={(enabled) => reminders.toggleNotification(option.kind, enabled)} trackColor={{ false: theme.border, true: theme.primary }} thumbColor={theme.background}/>
        </View>)}
      </View>
      {anyEnabled ? <View className="p-4" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
        <View className="mb-2"><SectionTitle theme={theme}>{weeklyEnabled && enabledCount === 1 ? 'Horário do resumo semanal' : 'Horário dos lembretes'}</SectionTitle><Body theme={theme}>{weeklyEnabled && enabledCount === 1 ? 'O resumo será enviado toda segunda-feira neste horário.' : weeklyEnabled ? 'Os lembretes diários e o resumo semanal de segunda-feira usam este horário.' : 'Aplicado aos tipos de notificação diária ativados acima.'}</Body></View>
        <Pressable accessibilityRole="button" accessibilityLabel={`Alterar horário dos lembretes, atualmente ${reminders.timeLabel}`} onPress={reminders.openTimePicker} className="mt-2 flex-row items-center justify-between p-3" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
          <View className="flex-row items-center gap-2"><AppIcon name="clock" size={17} color={theme.primary}/><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-xs font-semibold">Horário</Text></View>
          <Text style={{ color: theme.primary, fontFamily: fontFamily(theme.font) }} className="text-sm font-black">{reminders.timeLabel}</Text>
        </Pressable>
      </View> : null}
      <View className="mt-3 flex-row items-start gap-2 px-1"><AppIcon name="help" size={14} color={theme.muted}/><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="flex-1 text-[10px] leading-4">As notificações dependem da permissão concedida ao ProjeKan nas configurações do dispositivo.</Text></View>
    </ScrollView>
    <ReminderTimePickerModal visible={reminders.timePickerVisible} time={reminders.draftTime} theme={theme} onClose={() => reminders.setTimePickerVisible(false)} onChange={reminders.changeDraftTime} onSetMinute={reminders.setDraftMinute} onConfirm={reminders.updateReminderTime}/>
  </>;
}

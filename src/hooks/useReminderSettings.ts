import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import type { AppDialogOptions } from './useAppDialog';

const REMINDER_SETTINGS_KEY = 'projekan-reminder-settings';
const REMINDER_CHANNEL_ID = 'projekan-reminders';
const kinds = ['tasks', 'deadlines', 'overdue', 'highPriority', 'attention', 'weekly'] as const;
export type NotificationKind = typeof kinds[number];
type EnabledKinds = Record<NotificationKind, boolean>;
const defaultEnabled: EnabledKinds = { tasks: false, deadlines: false, overdue: false, highPriority: false, attention: false, weekly: false };
const notificationIds: Record<NotificationKind, string> = {
  tasks: 'projekan-reminder-notification-id',
  deadlines: 'projekan-notification-deadlines',
  overdue: 'projekan-notification-overdue',
  highPriority: 'projekan-notification-high-priority',
  attention: 'projekan-notification-attention',
  weekly: 'projekan-notification-weekly',
};
const notificationCopy: Record<NotificationKind, { title: string; body: string }> = {
  tasks: { title: 'Hora de revisar suas tarefas', body: 'Confira suas tarefas pendentes no ProjeKan.' },
  deadlines: { title: 'Prazos dos projetos', body: 'Confira os projetos com prazos próximos.' },
  overdue: { title: 'Projetos atrasados', body: 'Revise os projetos que já passaram do prazo.' },
  highPriority: { title: 'Projetos de alta prioridade', body: 'Confira os projetos marcados com prioridade alta.' },
  attention: { title: 'Projetos em atenção', body: 'Revise os projetos que precisam de atenção.' },
  weekly: { title: 'Resumo semanal do ProjeKan', body: 'Acompanhe o progresso dos seus projetos e tarefas.' },
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

function makeTime(hour: number, minute: number) {
  const date = new Date();
  date.setHours(hour, minute, 0, 0);
  return date;
}

export function useReminderSettings(visible: boolean, onShowDialog: (options: AppDialogOptions) => void) {
  const [enabledKinds, setEnabledKinds] = useState<EnabledKinds>(defaultEnabled);
  const [reminderHour, setReminderHour] = useState(9);
  const [reminderMinute, setReminderMinute] = useState(0);
  const [loadingPreferences, setLoadingPreferences] = useState(true);
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [draftTime, setDraftTime] = useState(makeTime(9, 0));

  useEffect(() => {
    if (!visible) return;
    let active = true;
    setLoadingPreferences(true);
    AsyncStorage.getItem(REMINDER_SETTINGS_KEY).then((stored) => {
      if (!active || !stored) return;
      const parsed = JSON.parse(stored) as { enabled?: boolean; hour?: number; minute?: number; types?: Partial<EnabledKinds> };
      if (typeof parsed.hour === 'number' && parsed.hour >= 0 && parsed.hour <= 23) setReminderHour(parsed.hour);
      if (typeof parsed.minute === 'number' && parsed.minute >= 0 && parsed.minute <= 59) setReminderMinute(parsed.minute);
      setEnabledKinds({ ...defaultEnabled, ...parsed.types, tasks: parsed.types?.tasks ?? parsed.enabled === true });
    }).catch(() => undefined).finally(() => { if (active) setLoadingPreferences(false); });
    return () => { active = false; };
  }, [visible]);

  const savePreferences = (types: EnabledKinds, hour: number, minute: number) =>
    AsyncStorage.setItem(REMINDER_SETTINGS_KEY, JSON.stringify({ enabled: types.tasks, types, hour, minute }));

  const requestPermission = async () => {
    if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, { name: 'Notificações do ProjeKan', importance: Notifications.AndroidImportance.DEFAULT, vibrationPattern: [0, 200, 100, 200] });
    let permission = await Notifications.getPermissionsAsync();
    if (permission.status !== 'granted') permission = await Notifications.requestPermissionsAsync();
    return permission.status === 'granted';
  };

  const scheduleKind = async (kind: NotificationKind, hour: number, minute: number) => {
    if (!(await requestPermission())) return false;
    const idKey = notificationIds[kind];
    const previousId = await AsyncStorage.getItem(idKey);
    if (previousId) await Notifications.cancelScheduledNotificationAsync(previousId).catch(() => undefined);
    const trigger: Notifications.DailyTriggerInput | Notifications.WeeklyTriggerInput = kind === 'weekly'
      ? { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: 2, hour, minute, ...(Platform.OS === 'android' ? { channelId: REMINDER_CHANNEL_ID } : {}) }
      : { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour, minute, ...(Platform.OS === 'android' ? { channelId: REMINDER_CHANNEL_ID } : {}) };
    const content = notificationCopy[kind];
    const id = await Notifications.scheduleNotificationAsync({ content, trigger });
    await AsyncStorage.setItem(idKey, id);
    return true;
  };

  const cancelKind = async (kind: NotificationKind) => {
    const idKey = notificationIds[kind];
    const id = await AsyncStorage.getItem(idKey);
    if (id) await Notifications.cancelScheduledNotificationAsync(id).catch(() => undefined);
    await AsyncStorage.removeItem(idKey);
  };

  const toggleNotification = async (kind: NotificationKind, enabled: boolean) => {
    try {
      if (enabled) {
        const scheduled = await scheduleKind(kind, reminderHour, reminderMinute);
        if (!scheduled) {
          onShowDialog({ title: 'Permissão necessária', message: 'Ative as notificações do ProjeKan nas configurações do dispositivo para receber lembretes.', actions: [{ text: 'Entendi' }] });
          return;
        }
      } else await cancelKind(kind);
      const next = { ...enabledKinds, [kind]: enabled };
      setEnabledKinds(next);
      await savePreferences(next, reminderHour, reminderMinute);
    } catch {
      onShowDialog({ title: 'Não foi possível configurar', message: 'Tente novamente nas configurações de notificações do dispositivo.', actions: [{ text: 'Entendi' }] });
    }
  };

  const updateReminderTime = async (date: Date) => {
    const hour = date.getHours();
    const minute = date.getMinutes();
    setReminderHour(hour);
    setReminderMinute(minute);
    setTimePickerVisible(false);
    try {
      const activeKinds = kinds.filter((kind) => enabledKinds[kind]);
      for (const kind of activeKinds) {
        if (!(await scheduleKind(kind, hour, minute))) {
          onShowDialog({ title: 'Notificações desativadas', message: 'A permissão foi removida nas configurações do dispositivo.', actions: [{ text: 'Entendi' }] });
          return;
        }
      }
      await savePreferences(enabledKinds, hour, minute);
    } catch {
      onShowDialog({ title: 'Não foi possível alterar o horário', message: 'Tente novamente.', actions: [{ text: 'Entendi' }] });
    }
  };

  const openTimePicker = () => { setDraftTime(makeTime(reminderHour, reminderMinute)); setTimePickerVisible(true); };
  const changeDraftTime = (unit: 'hour' | 'minute', amount: number) => setDraftTime((current) => {
    const next = new Date(current);
    if (unit === 'hour') next.setHours((current.getHours() + amount + 24) % 24);
    else next.setMinutes((current.getMinutes() + amount + 60) % 60);
    return next;
  });
  const setDraftMinute = (minute: number) => setDraftTime((current) => makeTime(current.getHours(), minute));
  const timeLabel = `${String(reminderHour).padStart(2, '0')}:${String(reminderMinute).padStart(2, '0')}`;
  return { enabledKinds, loadingPreferences, timePickerVisible, setTimePickerVisible, draftTime, openTimePicker, changeDraftTime, setDraftMinute, toggleNotification, updateReminderTime, timeLabel };
}

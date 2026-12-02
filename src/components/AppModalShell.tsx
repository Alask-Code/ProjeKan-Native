import React from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, Text, View } from 'react-native';
import type { ThemeSettings } from '../stores/themeStore';
import { AppIcon } from './ui';
import { fontFamily } from '../utils/theme';

export default function AppModalShell({ visible, title, subtitle, theme, onClose, children }: {
  visible: boolean;
  title: string;
  subtitle?: string;
  theme: ThemeSettings;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return <Modal transparent animationType="slide" visible={visible} onRequestClose={onClose} statusBarTranslucent>
    <KeyboardAvoidingView className="flex-1 justify-end bg-black/60" behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Fechar ${title}`} onPress={onClose} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      <View className="w-full self-center overflow-hidden border" style={{ height: '92%', maxWidth: 600, backgroundColor: theme.background, borderColor: theme.border, borderWidth: theme.borderWidth, borderTopLeftRadius: Math.max(theme.borderRadius, 16), borderTopRightRadius: Math.max(theme.borderRadius, 16) }}>
        <View className="flex-row items-center justify-between border-b px-5 py-4" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderBottomWidth: theme.borderWidth }}>
          <View className="flex-1 pr-3"><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-base font-black">{title}</Text>{subtitle ? <Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mt-1 text-[10px]">{subtitle}</Text> : null}</View>
          <Pressable accessibilityRole="button" accessibilityLabel={`Fechar ${title}`} onPress={onClose} className="h-9 w-9 items-center justify-center"><AppIcon name="close" size={20} color={theme.text} /></Pressable>
        </View>
        <View className="flex-1" style={{ minHeight: 0 }}>{children}</View>
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}

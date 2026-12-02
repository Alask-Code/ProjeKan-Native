import React from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, View } from 'react-native';
import { ThemeSettings } from '../../stores/themeStore';

export function ProjectModalWrapper({
  visible,
  theme,
  onClose,
  children
}: {
  visible: boolean;
  theme: ThemeSettings;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1, justifyContent: 'flex-end' }}
      >
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar modal do projeto" onPress={onClose} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, backgroundColor: 'rgba(0,0,0,0.6)' }} />
        <View
          style={{
            height: '94%',
            width: '100%',
            maxWidth: 640,
            alignSelf: 'center',
            backgroundColor: theme.background,
            borderColor: theme.border,
            borderWidth: Math.max(theme.borderWidth, 1),
            borderTopLeftRadius: Math.max(theme.borderRadius, 16),
            borderTopRightRadius: Math.max(theme.borderRadius, 16),
            borderBottomLeftRadius: 0,
            borderBottomRightRadius: 0,
            overflow: 'hidden',
            minHeight: 0
          }}
        >
          {children}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

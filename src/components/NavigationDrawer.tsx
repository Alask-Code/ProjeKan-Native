import React, { useEffect, useRef } from 'react';
import { Animated, Image, Modal, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import brandMark from '../assets/projekan-mark.png';
import { navigation, type Route } from '../constants/app';
import type { ThemeSettings } from '../stores/themeStore';
import { AppIcon } from './ui';
import { fontFamily } from '../utils/theme';

export default function NavigationDrawer({ visible, route, theme, profileName, profilePhoto, profileBackground, onClose, onNavigate, onOpenAccount, onOpenSettings, onOpenTheme, onOpenDataTransfer }: {
  visible: boolean;
  route: Route;
  theme: ThemeSettings;
  profileName: string;
  profilePhoto?: string;
  profileBackground?: string;
  onClose: () => void;
  onNavigate: (route: Route) => void;
  onOpenAccount: () => void;
  onOpenSettings: () => void;
  onOpenTheme: () => void;
  onOpenDataTransfer: () => void;
}) {
  const { width } = useWindowDimensions();
  const drawerWidth = Math.min(width * 0.86, 360);
  const routeSections = [
    { title: 'PROJETOS', routes: navigation.filter((item) => item.path !== '/shopping' && item.path !== '/todo' && item.path !== '/notifications') },
    { title: 'FINANCEIRO', routes: navigation.filter((item) => item.path === '/shopping') },
    { title: 'ANOTAÇÕES', routes: navigation.filter((item) => item.path === '/todo') },
  ];
  const translateX = useRef(new Animated.Value(-drawerWidth)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    translateX.setValue(-drawerWidth);
    backdropOpacity.setValue(0);
    if (visible) {
      Animated.parallel([
        Animated.timing(translateX, { toValue: 0, duration: 240, useNativeDriver: true }),
        Animated.timing(backdropOpacity, { toValue: 1, duration: 220, useNativeDriver: true })
      ]).start();
    }
  }, [visible, drawerWidth, translateX, backdropOpacity]);

  return <Modal transparent animationType="fade" visible={visible} onRequestClose={onClose} statusBarTranslucent>
    <View className="flex-1">
      <Animated.View pointerEvents="none" className="absolute inset-0 bg-black" style={{ opacity: backdropOpacity }} />
      <Pressable accessibilityRole="button" accessibilityLabel="Fechar menu" onPress={onClose} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }} />
      <Animated.View style={{ position: 'absolute', top: 0, bottom: 0, left: 0, width: drawerWidth, transform: [{ translateX }], backgroundColor: theme.surface, borderRightColor: theme.border, borderRightWidth: theme.borderWidth, elevation: 24, zIndex: 2 }}>
        <SafeAreaView className="flex-1" edges={['top', 'bottom']}>
          <View className="flex-row items-center justify-between border-b px-4 py-4" style={{ borderColor: theme.border, borderBottomWidth: theme.borderWidth }}>
            <View className="flex-row items-center gap-3"><Image source={brandMark} resizeMode="contain" className="h-10 w-10" /><View><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-sm font-black">ProjeKan Manager</Text><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mt-0.5 text-[10px]">Navegação</Text></View></View>
            <Pressable accessibilityRole="button" accessibilityLabel="Fechar menu" onPress={onClose} className="h-10 w-10 items-center justify-center"><AppIcon name="close" size={20} color={theme.text} /></Pressable>
          </View>
          <View className="mx-3 mt-3 h-40 flex-row items-center gap-4 overflow-hidden border px-4" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: Math.max(theme.borderRadius, 12) }}>
            {profileBackground ? <Image source={{ uri: profileBackground }} resizeMode="contain" className="absolute h-full w-full"/> : null}
            {profileBackground ? <View className="absolute h-full w-full" style={{ backgroundColor: 'rgba(6,10,16,0.52)' }}/> : null}
            <View className="h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full" style={{ backgroundColor: profileBackground ? 'rgba(255,255,255,0.2)' : theme.surface, borderColor: profileBackground ? 'rgba(255,255,255,0.7)' : theme.border, borderWidth: 1 }}>
              {profilePhoto ? <Image source={{ uri: profilePhoto }} resizeMode="cover" className="h-full w-full"/> : <Text style={{ color: profileBackground ? '#fff' : theme.primary, fontFamily: fontFamily(theme.font) }} className="text-lg font-black">{profileName.trim().slice(0, 1).toUpperCase() || 'M'}</Text>}
            </View>
            <View className="min-w-0 flex-1"><Text style={{ color: profileBackground ? '#fff' : theme.muted, fontFamily: fontFamily(theme.font) }} className="text-[9px] font-semibold">Meu perfil</Text><Text numberOfLines={2} style={{ color: profileBackground ? '#fff' : theme.text, fontFamily: fontFamily(theme.font) }} className="mt-1 text-sm font-black">{profileName.trim() || 'Conta local'}</Text></View>
          </View>
          <ScrollView className="flex-1" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 12, paddingTop: 16, paddingBottom: 8 }}>
            {routeSections.map((section) => <View key={section.title} className="mb-4">
              <Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font), letterSpacing: 1.2 }} className="mb-2 px-2 text-[9px] font-extrabold">{section.title}</Text>
              {section.routes.map((item) => {
              const selected = item.path === route;
              return <Pressable key={item.path} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => onNavigate(item.path)} className="mb-1 flex-row items-center gap-3 px-3 py-3" style={{ backgroundColor: selected ? theme.raised : 'transparent', borderColor: selected ? theme.border : 'transparent', borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
                <AppIcon name={item.icon} size={19} color={selected ? theme.primary : theme.muted} />
                <Text style={{ color: selected ? theme.primary : theme.text, fontFamily: fontFamily(theme.font) }} className="flex-1 text-xs font-bold">{item.label}</Text>
                {selected ? <View className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: theme.primary }} /> : null}
              </Pressable>;
              })}
              {section.routes.length === 0 ? <Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="px-3 py-2 text-[10px]">Nenhuma tela disponível ainda</Text> : null}
            </View>)}
            <View className="mb-4">
              <Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font), letterSpacing: 1.2 }} className="mb-2 px-2 text-[9px] font-extrabold">PREFERÊNCIAS</Text>
              {[
                { label: 'Minha conta', icon: 'user' as const, action: onOpenAccount },
                { label: 'Configurações', icon: 'settings' as const, action: onOpenSettings },
                { label: 'Temas', icon: 'palette' as const, action: onOpenTheme },
                { label: 'Importar / exportar', icon: 'drive' as const, action: onOpenDataTransfer }
              ].map((item) => <Pressable key={item.label} accessibilityRole="button" onPress={item.action} className="mb-1 flex-row items-center gap-3 px-3 py-3" style={{ borderRadius: theme.borderRadius }}>
                <AppIcon name={item.icon} size={19} color={theme.muted} /><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-xs font-semibold">{item.label}</Text>
              </Pressable>)}
              {navigation.filter((item) => item.path === '/notifications').map((item) => <Pressable key={item.path} accessibilityRole="button" accessibilityState={{ selected: route === item.path }} onPress={() => onNavigate(item.path)} className="mb-1 flex-row items-center gap-3 px-3 py-3" style={{ backgroundColor: route === item.path ? theme.raised : 'transparent', borderRadius: theme.borderRadius }}><AppIcon name={item.icon} size={19} color={route === item.path ? theme.primary : theme.muted}/><Text style={{ color: route === item.path ? theme.primary : theme.text, fontFamily: fontFamily(theme.font) }} className="text-xs font-semibold">{item.label}</Text></Pressable>)}
            </View>
          </ScrollView>
          <View className="h-2" />
        </SafeAreaView>
      </Animated.View>
    </View>
  </Modal>;
}

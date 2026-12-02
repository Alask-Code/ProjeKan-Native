import React from 'react';
import { Image, ScrollView, Text, View } from 'react-native';
import type { ThemeSettings } from '../../stores/themeStore';
import { AppIcon } from '../ui';
import brandMark from '../../assets/projekan-mark.png';
import { fontFamily } from '../../utils/theme';

const columns = [
  { title: 'Não iniciado', color: '#929c96', cards: [
    { initial: 'L', name: 'Portal do cliente', description: 'Organizar requisitos e primeiras telas do produto.', owner: 'Marina', priority: 'Média', due: '18/06', priorityKey: 'warning' as const },
    { initial: 'S', name: 'Site institucional', description: 'Atualizar páginas e conteúdo principal.', owner: 'Rafael', priority: 'Baixa', due: '24/06', priorityKey: 'success' as const }
  ] },
  { title: 'Em progresso', color: '#d2a33d', cards: [
    { initial: 'D', name: 'Dashboard', description: 'Implementar indicadores e filtros do painel.', owner: 'Alex', priority: 'Alta', due: '12/06', priorityKey: 'danger' as const }
  ] }
];

export default function BoardThemePreview({ theme }: { theme: ThemeSettings }) {
  return <View style={{ overflow: 'hidden', backgroundColor: theme.background, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: Math.max(theme.borderRadius, 6) }}>
    <View className="flex-row items-center justify-between px-3 py-2.5" style={{ backgroundColor: theme.surface, borderBottomColor: theme.border, borderBottomWidth: theme.borderWidth }}>
      <View className="flex-row items-center gap-2"><Image source={brandMark} resizeMode="contain" className="h-7 w-7" /><View><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-xs font-black">ProjeKan Manager</Text><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="text-[8px]">Quadro</Text></View></View>
      <View className="h-8 w-8 items-center justify-center rounded-full" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth }}><Text style={{ color: theme.primary, fontFamily: fontFamily(theme.font) }} className="text-xs font-bold">A</Text></View>
    </View>
    <View className="px-3 pb-3 pt-4">
      <View className="mb-4 flex-row items-center justify-between"><View className="flex-1 pr-2"><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font), letterSpacing: 1.2 }} className="text-[8px] font-extrabold">VISÃO GERAL</Text><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="mt-1 text-lg font-black">Seus projetos</Text><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="text-[8px]">Segure e arraste para organizar</Text></View><View className="px-2.5 py-2" style={{ backgroundColor: theme.primary, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><Text style={{ color: theme.background, fontFamily: fontFamily(theme.font) }} className="text-[8px] font-extrabold">+ Novo projeto</Text></View></View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10, paddingBottom: 2 }}>
        {columns.map((column) => <View key={column.title} className="p-2.5" style={{ width: 250, backgroundColor: theme.surface, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
          <View className="mb-3 flex-row items-center gap-2 px-0.5"><View className="h-2 w-2 rounded-full" style={{ backgroundColor: column.color }} /><Text numberOfLines={1} style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="flex-1 text-[10px] font-extrabold">{column.title}</Text><View className="min-w-6 items-center px-1.5 py-1" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-[8px] font-bold">{column.cards.length}</Text></View><AppIcon name="eyeOff" size={13} color={theme.muted} /></View>
          {column.cards.map((card) => <View key={card.name} className="mb-2.5 p-2.5" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}>
            <View className="mb-2 flex-row items-center"><View className="mr-2 h-7 w-7 items-center justify-center" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><Text style={{ color: theme.primary, fontFamily: fontFamily(theme.font) }} className="text-[10px] font-black">{card.initial}</Text></View><Text numberOfLines={1} style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="flex-1 text-[10px] font-extrabold">{card.name}</Text></View>
            <Text numberOfLines={2} style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mb-3 text-[9px] leading-3">{card.description}</Text>
            <View className="flex-row items-center justify-between"><View className="flex-row items-center gap-1"><View className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: column.color }} /><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="text-[8px] font-bold">{column.title}</Text></View><View className="px-1.5 py-1" style={{ backgroundColor: theme.surface, borderRadius: theme.borderRadius }}><Text style={{ color: theme[card.priorityKey], fontFamily: fontFamily(theme.font) }} className="text-[7px] font-bold">Prioridade {card.priority.toLowerCase()}</Text></View></View>
            <View className="mt-2 flex-row items-center justify-between"><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="text-[8px]">Responsável: {card.owner}</Text><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-[8px]">{card.due}</Text></View>
          </View>)}
        </View>)}
      </ScrollView>
    </View>
    <View className="flex-row justify-around border-t px-1 py-2" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderTopWidth: theme.borderWidth }}>{[{ label: 'Quadro', icon: 'board' as const }, { label: 'Visão geral', icon: 'overview' as const }, { label: 'Backlog', icon: 'backlog' as const }, { label: 'Tarefas', icon: 'tasks' as const }].map((item, index) => <View key={item.label} className="flex-1 items-center"><AppIcon name={item.icon} size={16} color={index === 0 ? theme.primary : theme.muted} /><Text numberOfLines={1} style={{ color: index === 0 ? theme.primary : theme.muted, fontFamily: fontFamily(theme.font) }} className="mt-1 text-[7px] font-bold">{item.label}</Text></View>)}</View>
  </View>;
}

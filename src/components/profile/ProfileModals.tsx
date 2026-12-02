import React, { useEffect, useState } from "react";
import { Image, KeyboardAvoidingView, Modal, Platform, Pressable, Text, TextInput, View } from "react-native";
import { ThemeSettings } from "../../stores/themeStore";
import { Action, AppIcon, Body, CloseButton, Eyebrow, KeyboardAwareScrollView, type AppIconName } from "../../components/ui";
import type { AppDialogOptions } from "../../hooks/useAppDialog";
import { fontFamily, inputDynamic } from "../../utils/theme";
import { chooseImage } from "../../utils/media";
import AppModalShell from "../AppModalShell";
function KeyboardModalFrame({ children }: { children: React.ReactNode }) {
  return <KeyboardAvoidingView className="flex-1 bg-black/60 px-5" behavior={Platform.OS === "ios" ? "padding" : "height"}><KeyboardAwareScrollView className="flex-1" contentContainerStyle={{ flexGrow: 1, justifyContent: "center", paddingVertical: 20 }} keyboardShouldPersistTaps="handled" keyboardDismissMode={Platform.OS === "ios" ? "interactive" : "on-drag"}>{children}</KeyboardAwareScrollView></KeyboardAvoidingView>;
}
export function ProfilePhotoModal({ visible, value, name, background, theme, onClose, onSave, onShowTutorial, onOpenTheme, onOpenSettings, onOpenDataTransfer }: { visible: boolean; value: string; name: string; background: string | null; theme: ThemeSettings; onClose: () => void; onSave: (photo: string, name: string, background: string) => void; onShowTutorial: () => void; onOpenTheme: () => void; onOpenSettings: () => void; onOpenDataTransfer: () => void }) {
  const [photo, setPhoto] = useState(value);
  const [profileBackground, setProfileBackground] = useState(background ?? '');
  const [profileNameDraft, setProfileNameDraft] = useState(name);
  const [editingName, setEditingName] = useState(false);
  useEffect(() => { if (visible) { setPhoto(value); setProfileBackground(background ?? ''); setProfileNameDraft(name); setEditingName(false); } }, [visible, value, name, background]);
  const rows = [
    { icon: "help" as const, title: "Ver tutorial", detail: "Rever o guia rápido", action: onShowTutorial },
    { icon: "palette" as const, title: "Personalizar tema", detail: "Cores, fonte e aparência", action: onOpenTheme },
    { icon: "settings" as const, title: "Configurações", detail: "Lembretes, novidades e atualizações", action: onOpenSettings },
    { icon: "drive" as const, title: "Importar / exportar dados", detail: "Fazer backup ou restaurar uma seed", action: onOpenDataTransfer },
  ];
  return <AppModalShell visible={visible} title="Conta do ProjeKan" subtitle="Perfil e dados salvos neste dispositivo" theme={theme} onClose={onClose}>
    <KeyboardAwareScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingBottom: 20 }} keyboardShouldPersistTaps="handled">
    <View className="px-1 pb-5 pt-3">
      <View className="h-40 overflow-hidden border" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: Math.max(theme.borderRadius, 12) }}>
        {profileBackground ? <Image source={{ uri: profileBackground }} resizeMode="cover" className="absolute h-full w-full"/> : null}
        {profileBackground ? <View className="absolute h-full w-full" style={{ backgroundColor: 'rgba(5,9,15,0.42)' }}/> : null}
        <View className="flex-1 flex-row items-center gap-4 px-4 pt-5">
          <Pressable accessibilityRole="button" accessibilityLabel={photo ? 'Trocar foto do perfil' : 'Adicionar foto do perfil'} onPress={async () => { const selected = await chooseImage([1, 1]); if (selected) setPhoto(selected); }} className="h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full" style={{ backgroundColor: profileBackground ? 'rgba(255,255,255,0.2)' : theme.surface, borderColor: profileBackground ? 'rgba(255,255,255,0.85)' : theme.border, borderWidth: 2 }}>
            {photo ? <Image source={{ uri: photo }} resizeMode="cover" className="h-full w-full"/> : <Text style={{ color: profileBackground ? '#fff' : theme.primary, fontFamily: fontFamily(theme.font) }} className="text-3xl font-black">{profileNameDraft.trim().slice(0, 1).toUpperCase() || 'M'}</Text>}
          </Pressable>
          <View className="min-w-0 flex-1">{editingName ? <TextInput accessibilityLabel="Nome do usuário" value={profileNameDraft} onChangeText={setProfileNameDraft} placeholder="Seu nome" placeholderTextColor={profileBackground ? 'rgba(255,255,255,0.75)' : theme.muted} autoFocus returnKeyType="done" onSubmitEditing={() => setEditingName(false)} style={[inputDynamic(theme), { width: '100%', color: profileBackground ? '#fff' : theme.text, textAlign: 'left', fontWeight: '700', backgroundColor: profileBackground ? 'rgba(0,0,0,0.25)' : theme.surface }]} /> : <Pressable accessibilityRole="button" accessibilityLabel="Editar nome" onPress={() => setEditingName(true)} className="flex-row items-center gap-2"><Text numberOfLines={1} style={{ color: profileBackground ? '#fff' : theme.text, fontFamily: fontFamily(theme.font) }} className="text-base font-bold">{profileNameDraft.trim() || 'Meu perfil'}</Text><AppIcon name="pencil" size={12} color={profileBackground ? '#fff' : theme.muted}/></Pressable>}<Text style={{ color: profileBackground ? 'rgba(255,255,255,0.85)' : theme.muted, fontFamily: fontFamily(theme.font) }} className="mt-1 text-[10px]">Perfil local do ProjeKan</Text></View>
        </View>
      </View>
      <View className="mt-2 flex-row gap-2">
        <Pressable accessibilityRole="button" onPress={async () => { const selected = await chooseImage([16, 9]); if (selected) setProfileBackground(selected); }} className="min-h-10 flex-1 flex-row items-center justify-center gap-2 px-2" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><AppIcon name="image" size={14} color={theme.primary}/><Text numberOfLines={1} style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-[10px] font-bold">{profileBackground ? 'Trocar fundo' : 'Adicionar fundo'}</Text></Pressable>
        {profileBackground ? <Pressable accessibilityRole="button" onPress={() => setProfileBackground('')} className="min-h-10 flex-1 flex-row items-center justify-center gap-2 px-2" style={{ backgroundColor: theme.raised, borderColor: theme.danger, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><AppIcon name="trash" size={14} color={theme.danger}/><Text numberOfLines={1} style={{ color: theme.danger, fontFamily: fontFamily(theme.font) }} className="text-[10px] font-bold">Remover fundo</Text></Pressable> : <View className="flex-1"/>}
      </View>
      <View className="mt-2 flex-row gap-2">
        <Pressable accessibilityRole="button" accessibilityLabel={photo ? 'Trocar foto do perfil' : 'Adicionar foto do perfil'} onPress={async () => { const selected = await chooseImage([1, 1]); if (selected) setPhoto(selected); }} className="min-h-10 flex-1 flex-row items-center justify-center gap-2 px-2" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><AppIcon name="user" size={14} color={theme.primary}/><Text numberOfLines={1} style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-[10px] font-bold">{photo ? 'Trocar foto' : 'Adicionar foto'}</Text></Pressable>
        {photo ? <Pressable accessibilityRole="button" onPress={() => setPhoto('')} className="min-h-10 flex-1 flex-row items-center justify-center gap-2 px-2" style={{ backgroundColor: theme.raised, borderColor: theme.danger, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><AppIcon name="trash" size={14} color={theme.danger}/><Text numberOfLines={1} style={{ color: theme.danger, fontFamily: fontFamily(theme.font) }} className="text-[10px] font-bold">Remover foto</Text></Pressable> : <View className="flex-1"/>}
      </View>
    </View>
    <View className="mt-2 gap-2">{rows.map((row) => <Pressable key={row.title} accessibilityRole="button" onPress={row.action} className="min-h-14 flex-row items-center gap-3 border px-3 py-2.5" style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><View className="h-9 w-9 items-center justify-center" style={{ backgroundColor: theme.raised, borderRadius: theme.borderRadius }}><AppIcon name={row.icon} size={17} color={theme.primary} /></View><View className="flex-1"><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="text-xs font-bold">{row.title}</Text><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="mt-0.5 text-[10px]">{row.detail}</Text></View><AppIcon name="chevronRight" size={16} color={theme.primary} /></Pressable>)}</View>
    <View className="mt-4 flex-row justify-end"><Action theme={theme} onPress={() => onSave(photo, profileNameDraft, profileBackground)}>Salvar perfil</Action></View>
    </KeyboardAwareScrollView>
  </AppModalShell>;
}
export function OnboardingModal({ visible, step, name, theme, onStep, onNameSave, onDismiss, onComplete }: { visible: boolean; step: number; name: string; theme: ThemeSettings; onStep: (step: number) => void; onNameSave: (name: string) => void; onDismiss: () => void; onComplete: () => void }) {
  const [nameDraft, setNameDraft] = useState(name);
  const [nameError, setNameError] = useState(false);
  const pages: { icon: AppIconName; title: string; body: string }[] = [
    { icon: "help", title: "Bem-vindo ao ProjeKan", body: "Como podemos te chamar? Informe seu nome para começar. Este guia não cria nem remove projetos ou tarefas." },
    { icon: "board", title: "Crie e organize projetos", body: "No Quadro, crie projetos e acompanhe cada etapa pelas colunas de status. Abra um cartão para adicionar descrição, responsável, prazo, prioridade, logo, capa e links." },
    { icon: "overview", title: "Mova projetos pelo quadro", body: "Pressione um cartão para arrastá-lo entre colunas ou reorganizar a ordem. Se precisar, leve o cartão até a borda para rolar o quadro durante o movimento." },
    { icon: "backlog", title: "Guarde ideias no Backlog", body: "Use o Backlog para registrar projetos que ainda não estão prontos para o quadro principal. Quando uma ideia avançar, mova-a para o fluxo de trabalho." },
    { icon: "document", title: "Adapte os detalhes do projeto", body: "Em Propriedades, crie campos de texto, número, data, seleção, caixa de seleção, URL ou releases. Você também pode vincular uma lista de tarefas e registrar notas." },
    { icon: "tasks", title: "Divida o trabalho em tarefas", body: "Crie listas para separar contextos e adicione tarefas a cada uma. Marque o que foi concluído, edite ou remova itens e acompanhe o progresso da lista nos detalhes do projeto." },
    { icon: "overview", title: "Acompanhe o progresso", body: "A Visão geral resume projetos por status, percentual concluído, listas e tarefas. A seção de projetos recentes ajuda você a retomar o trabalho rapidamente." },
    { icon: "palette", title: "Personalize e proteja seus dados", body: "No perfil, ajuste cores, fontes e aparência, configure lembretes diários, gere uma seed dos seus dados ou importe uma seed. Reabra este guia pelo perfil sempre que precisar." },
  ];
  useEffect(() => { if (visible) { setNameDraft(name); setNameError(false); } }, [visible, name]);
  const current = pages[Math.max(0, Math.min(step, pages.length - 1))];
  const advance = () => {
    if (step === 0) {
      const enteredName = nameDraft.trim();
      if (!enteredName) { setNameError(true); return; }
      onNameSave(enteredName);
    }
    if (step < pages.length - 1) onStep(step + 1);
    else onComplete();
  };
  return <Modal transparent animationType="fade" visible={visible} onRequestClose={onDismiss}><KeyboardModalFrame><View className="w-full p-5" style={{ maxWidth: 390, backgroundColor: theme.background, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><View className="flex-row items-center justify-between"><Eyebrow theme={theme}>GUIA RÁPIDO · {step + 1}/{pages.length}</Eyebrow><CloseButton theme={theme} onPress={onDismiss} /></View><View className="my-5 items-center"><View className="mb-4 h-16 w-16 items-center justify-center" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><AppIcon name={current.icon} size={30} color={theme.primary} /></View><Text style={{ color: theme.text, fontFamily: fontFamily(theme.font) }} className="mb-2 text-center text-lg font-black">{current.title}</Text><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="text-center text-xs leading-5">{current.body}</Text>{step === 0 ? <><TextInput accessibilityLabel="Seu nome" value={nameDraft} onChangeText={(value) => { setNameDraft(value); setNameError(false); }} placeholder="Seu nome" placeholderTextColor={theme.muted} returnKeyType="done" onSubmitEditing={advance} style={[inputDynamic(theme), { width: "100%", marginTop: 16, textAlign: "center" }]} />{nameError ? <Text style={{ color: theme.danger }} className="mt-2 text-[10px]">Digite seu nome para continuar.</Text> : null}</> : null}</View><View className="mb-4 flex-row justify-center gap-2">{pages.map((_, index) => <View key={index} className="h-1.5 w-5" style={{ backgroundColor: index === step ? theme.primary : theme.raised, borderRadius: theme.borderRadius }} />)}</View><View className="flex-row items-center justify-between"><Pressable accessibilityRole="button" onPress={onDismiss}><Text style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }} className="text-xs">Pular</Text></Pressable><View className="flex-row gap-2">{step > 0 ? <Action theme={theme} secondary onPress={() => onStep(step - 1)}>Voltar</Action> : null}<Action theme={theme} onPress={advance}>{step === 0 ? "Começar" : step < pages.length - 1 ? "Próximo" : "Concluir"}</Action></View></View></View></KeyboardModalFrame></Modal>;
}

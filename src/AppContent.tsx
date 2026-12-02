import './global.css';
import { useEffect, useState } from 'react';
import { BackHandler, Image, KeyboardAvoidingView, Platform, Pressable, Text, View } from 'react-native';

import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import brandMark from './assets/projekan-mark.png';
import useNativeProjects from './stores/nativeProjectStore';
import useTodoStore from './stores/todoStore';
import useShoppingStore from './stores/shoppingStore';
import useAssigneeStore from './stores/assigneeStore';
import { createDataSeed, parseDataSeed } from './utils/dataSeed';
import useThemeStore from './stores/themeStore';
import { navigation, type Route } from './constants/app';
import { BoardScreen } from './pages/BoardPage';
import { OverviewScreen } from './pages/OverviewPage';
import { BacklogScreen } from './pages/BacklogPage';
import { TodoScreen } from './pages/TodoPage';
import { ShoppingScreen } from './pages/ShoppingPage';
import { AssigneesScreen } from './pages/AssigneesPage';
import { NotificationsScreen } from './pages/NotificationsPage';
import { ThemeEditorScreen } from './pages/ThemeEditorPage';
import { ProjectDetailsModal } from './components/project/ProjectDetailsModal';
import { ProjectFormModal } from './components/project/ProjectFormModal';
import { OnboardingModal, ProfilePhotoModal } from './components/profile/ProfileModals';
import { SettingsModal } from './components/profile/SettingsModal';
import DataTransferModal from './components/profile/DataTransferModal';
import AppModalShell from './components/AppModalShell';
import NavigationDrawer from './components/NavigationDrawer';
import { AppIcon } from './components/ui';
import { useAppDialog } from './hooks/useAppDialog';
import { fontFamily } from './utils/theme';
import { useUserProfile } from './hooks/useUserProfile';
import { useOnboarding } from './hooks/useOnboarding';

export default function AppContent() {
  const [route, setRoute] = useState<Route>('/');
  const [routeHydrated, setRouteHydrated] = useState(false);
  const [themeDraftDirty, setThemeDraftDirty] = useState(false);
  const [showThemeEditor, setShowThemeEditor] = useState(false);
  const [showNavigationDrawer, setShowNavigationDrawer] = useState(false);
  const [dataTransferMode, setDataTransferMode] = useState<'import' | 'export' | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [editingProfilePhoto, setEditingProfilePhoto] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const profile = useUserProfile();
  const { photo: profilePhoto, background: profileBackground, name: profileName, saveName: saveProfileName, saveProfile, clearProfile } = profile;
  const onboarding = useOnboarding();
  const {
    visible: showOnboarding,
    step: onboardingStep,
    setStep: setOnboardingStep,
    open: openOnboarding,
    dismiss: finishOnboarding,
    restart: restartOnboarding
  } = onboarding;
  const {
    projects,
    addProject: saveProject,
    updateProject,
    deleteProject,
    clearAllProjects,
    importProjects,
    moveProjectToPosition
  } = useNativeProjects();
  const { clearAllTodos, lists, todos, importTodos } = useTodoStore();
  const { lists: shoppingLists, items: shoppingItems, clearAllShopping, importShopping } = useShoppingStore();
  const { resetSettings: resetTheme, settings: theme } = useThemeStore();
  const { showDialog, dialogModal } = useAppDialog(theme);
  const completeOnboarding = finishOnboarding;
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem('projekan-last-route')
      .then((savedRoute) => {
        if (!active) return;
        const validRoute = navigation.some((item) => item.path === savedRoute) || savedRoute === '/theme-editor';
        if (savedRoute === '/theme-editor') {
          setRoute('/');
          setShowThemeEditor(true);
        } else if (validRoute) setRoute(savedRoute as Route);
      })
      .catch(() => undefined)
      .finally(() => {
        if (active) setRouteHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (routeHydrated) void AsyncStorage.setItem('projekan-last-route', route).catch(() => undefined);
  }, [route, routeHydrated]);
  const deleteAllSavedData = () => {
    clearAllProjects();
    clearAllTodos();
    clearAllShopping();
    resetTheme();
    clearProfile();
    setRoute('/');
    setEditingId(null);
    setCreating(false);
    setEditingProfilePhoto(false);
    setShowThemeEditor(false);
    setShowNavigationDrawer(false);
    setDataTransferMode(null);
    restartOnboarding();
  };
  const selectedProject = projects.find((project) => project.id === editingId) ?? null;
  const currentTitle = navigation.find((item) => item.path === route)?.label ?? 'Quadro';
  const requestRoute = (nextRoute: Route) => {
    if (route === '/theme-editor' && themeDraftDirty && nextRoute !== route) {
      showDialog({
        title: 'Descartar alterações?',
        message: 'Você tem alterações no tema que ainda não foram salvas.',
        actions: [
          { text: 'Continuar editando', style: 'cancel' },
          {
            text: 'Sair sem salvar',
            style: 'destructive',
            onPress: () => {
              setThemeDraftDirty(false);
              setRoute(nextRoute);
            }
          }
        ]
      });
      return;
    }
    setRoute(nextRoute);
  };
  const closeThemeEditor = () => {
    if (!themeDraftDirty) {
      setShowThemeEditor(false);
      return;
    }
    showDialog({
      title: 'Descartar alteracoes?',
      message: 'Existem alteracoes no tema que ainda nao foram salvas.',
      actions: [
        { text: 'Continuar editando', style: 'cancel' },
        { text: 'Sair sem salvar', style: 'destructive', onPress: () => { setThemeDraftDirty(false); setShowThemeEditor(false); } }
      ]
    });
  };
  const openFromDrawer = (open: () => void) => {
    setShowNavigationDrawer(false);
    setTimeout(open, 180);
  };
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (showNavigationDrawer) {
        setShowNavigationDrawer(false);
      } else if (showThemeEditor) {
        closeThemeEditor();
      } else if (dataTransferMode !== null) {
        setDataTransferMode(null);
      } else if (route === '/theme-editor' && themeDraftDirty) {
        showDialog({
          title: 'Descartar alterações?',
          message: 'Você tem alterações no tema que ainda não foram salvas.',
          actions: [
            { text: 'Continuar editando', style: 'cancel' },
            {
              text: 'Sair sem salvar',
              style: 'destructive',
              onPress: () => {
                setThemeDraftDirty(false);
                setRoute('/');
              }
            }
          ]
        });
      } else if (route !== '/') {
        setRoute('/');
      } else {
        showDialog({
          title: 'Sair do ProjeKan?',
          message: 'Deseja fechar o aplicativo?',
          actions: [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Sair', style: 'destructive', onPress: () => BackHandler.exitApp() }
          ]
        });
      }
      return true;
    });
    return () => subscription.remove();
  }, [route, themeDraftDirty, showNavigationDrawer, showThemeEditor, dataTransferMode, showDialog]);
  const colorsStyle = { backgroundColor: theme.background };

  return (
    <SafeAreaProvider>
      <SafeAreaView className="flex-1" style={colorsStyle} edges={['top', 'left', 'right']}>
        <StatusBar style={theme.statusBarStyle} />
        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View className="flex-1">
            <View
              className="flex-row items-center border-b px-4 py-3"
              style={{
                backgroundColor: theme.surface,
                borderColor: theme.border,
                borderBottomWidth: theme.borderWidth
              }}
            >
              <Pressable accessibilityRole="button" accessibilityLabel="Abrir menu de navegação" accessibilityState={{ expanded: showNavigationDrawer }} onPress={() => setShowNavigationDrawer(true)} className="mr-3 h-10 w-10 shrink-0 items-center justify-center" style={{ backgroundColor: theme.raised, borderColor: theme.border, borderWidth: theme.borderWidth, borderRadius: theme.borderRadius }}><AppIcon name="menu" size={21} color={theme.primary} /></Pressable>
              <View className="min-w-0 flex-1">
                  <Text
                    numberOfLines={1}
                    style={{ color: theme.text, fontFamily: fontFamily(theme.font) }}
                    className="text-base font-black"
                  >
                    ProjeKan Manager
                  </Text>
                  <Text
                    numberOfLines={1}
                    style={{ color: theme.muted, fontFamily: fontFamily(theme.font) }}
                    className="text-[10px]"
                  >
                    {currentTitle}
                  </Text>
              </View>
              <Image source={brandMark} resizeMode="contain" className="ml-3 h-9 w-9" />
            </View>

            <View className="flex-1">
              {route === '/' ? (
                <BoardScreen
                  projects={projects}
                  theme={theme}
                  onCreate={() => setCreating(true)}
                  onOpen={(id) => setEditingId(id)}
                  onMoveToPosition={moveProjectToPosition}
                />
              ) : null}
              {route === '/overview' ? (
                <OverviewScreen
                  projects={projects}
                  theme={theme}
                  onOpenBoard={() => setRoute('/')}
                  onOpen={(id) => setEditingId(id)}
                  onOpenTasks={() => setRoute('/todo')}
                  onOpenShopping={() => setRoute('/shopping')}
                  onOpenAssignees={() => setRoute('/assignees')}
                />
              ) : null}
              {route === '/backlog' ? (
                <BacklogScreen
                  projects={projects}
                  theme={theme}
                  onCreate={() => setCreating(true)}
                  onOpen={(id) => setEditingId(id)}
                />
              ) : null}
              {route === '/todo' ? <TodoScreen theme={theme} /> : null}
              {route === '/shopping' ? <ShoppingScreen theme={theme} showDialog={showDialog} /> : null}
              {route === '/assignees' ? <AssigneesScreen theme={theme} showDialog={showDialog} onRename={(previousName, nextName) => useNativeProjects.getState().assignOwnerName(previousName, nextName)} onSelfPhotoChange={(photo) => { saveProfile(photo ?? '', profileName || 'Meu perfil', profileBackground ?? ''); useAssigneeStore.getState().setAssigneePhoto('self-alex', photo); }} /> : null}
              {route === '/notifications' ? <NotificationsScreen theme={theme} onShowDialog={showDialog} /> : null}
            </View>


          </View>
        </KeyboardAvoidingView>

        <ProjectFormModal
          visible={creating}
          project={null}
          theme={theme}
          onClose={() => setCreating(false)}
          onSave={(draft) => {
            saveProject(draft);
            setCreating(false);
          }}
        />
        <ProjectDetailsModal
          project={selectedProject}
          projects={projects}
          theme={theme}
          onClose={() => setEditingId(null)}
          onEdit={() => {
            if (!selectedProject) return;
            const project = selectedProject;
            setEditingId(null);
            setTimeout(() => setEditingId(-project.id), 0);
          }}
          onDelete={(id) => {
            deleteProject(id);
            setEditingId(null);
          }}
          onUpdate={updateProject}
        />
        <ProjectFormModal
          visible={editingId !== null && editingId < 0}
          project={editingId ? (projects.find((project) => project.id === Math.abs(editingId)) ?? null) : null}
          theme={theme}
          onClose={() => setEditingId(null)}
          onSave={(draft) => {
            if (editingId) updateProject(Math.abs(editingId), draft);
            setEditingId(null);
          }}
        />
        <AppModalShell visible={showThemeEditor} title="Temas" subtitle="Personalize a aparência do ProjeKan" theme={theme} onClose={closeThemeEditor}>
          {showThemeEditor ? <ThemeEditorScreen theme={theme} onDirtyChange={setThemeDraftDirty} /> : null}
        </AppModalShell>
        <NavigationDrawer
          visible={showNavigationDrawer}
          route={route}
          theme={theme}
          profileName={profileName}
          profilePhoto={profilePhoto ?? undefined}
          profileBackground={profileBackground ?? undefined}
          onClose={() => setShowNavigationDrawer(false)}
          onNavigate={(nextRoute) => { requestRoute(nextRoute); setShowNavigationDrawer(false); }}
          onOpenAccount={() => openFromDrawer(() => setEditingProfilePhoto(true))}
          onOpenSettings={() => openFromDrawer(() => setShowSettings(true))}
          onOpenTheme={() => openFromDrawer(() => setShowThemeEditor(true))}
          onOpenDataTransfer={() => openFromDrawer(() => setDataTransferMode('export'))}
        />
        <ProfilePhotoModal
          visible={editingProfilePhoto}
          value={profilePhoto ?? ''}
          name={profileName}
          background={profileBackground}
          theme={theme}
          onClose={() => setEditingProfilePhoto(false)}
          onShowTutorial={() => {
            setEditingProfilePhoto(false);
            setTimeout(openOnboarding, 350);
          }}
          onOpenTheme={() => {
            setEditingProfilePhoto(false);
            setShowThemeEditor(true);
          }}
          onOpenSettings={() => {
            setEditingProfilePhoto(false);
            setShowSettings(true);
          }}
          onOpenDataTransfer={() => {
            setEditingProfilePhoto(false);
            setDataTransferMode('export');
          }}
          onSave={(photo, name, background) => {
            const nextName = name.trim() || 'Meu perfil';
            saveProfile(photo, nextName, background);
            useAssigneeStore.getState().setAssigneePhoto('self-alex', photo || null);
            setEditingProfilePhoto(false);
          }}
        />
        <DataTransferModal
          visible={dataTransferMode !== null}
          seed={createDataSeed({ projects, lists, todos, shoppingLists, shoppingItems })}
          theme={theme}
          onClose={() => setDataTransferMode(null)}
          onShowDialog={showDialog}
          onImport={(seed) => {
            try {
              const backup = parseDataSeed(seed);
              showDialog({
                title: 'Substituir dados atuais?',
                message: `A seed contém ${backup.projects.length} projetos, ${backup.lists.length} listas e ${backup.todos.length} tarefas. Os dados atuais dessas áreas serão substituídos.`,
                actions: [
                  { text: 'Cancelar', style: 'cancel' },
                  {
                    text: 'Importar',
                    onPress: () => {
                      importProjects(backup.projects);
                      importTodos(backup.lists, backup.todos);
                      if (backup.shoppingLists && backup.shoppingItems) importShopping(backup.shoppingLists, backup.shoppingItems);
                      showDialog({
                        title: 'Importação concluída',
                        message: 'Projetos, listas e tarefas foram restaurados da seed.',
                        actions: [{ text: 'Entendi' }]
                      });
                    }
                  }
                ]
              });
            } catch (error) {
              showDialog({
                title: 'Seed inválida',
                message: error instanceof Error ? error.message : 'Confira a seed e tente novamente.',
                actions: [{ text: 'Entendi' }]
              });
            }
          }}
        />
        <SettingsModal
          visible={showSettings}
          theme={theme}
          onClose={() => {
            setShowSettings(false);
            setEditingProfilePhoto(true);
          }}
          onDeleteAll={() =>
            showDialog({
              title: 'Apagar todo o conteúdo salvo?',
              message:
                'Isso remove projetos, listas e tarefas, restaura o tema padrão e apaga os dados do perfil. Essa ação não pode ser desfeita.',
              actions: [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Apagar tudo', style: 'destructive', onPress: deleteAllSavedData }
              ]
            })
          }
        />
        <OnboardingModal
          visible={showOnboarding}
          step={onboardingStep}
          name={profileName}
          theme={theme}
          onStep={setOnboardingStep}
          onNameSave={saveProfileName}
          onDismiss={finishOnboarding}
          onComplete={completeOnboarding}
        />
        {dialogModal}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useFonts as useCustomFonts } from 'expo-font';
import { Archivo_400Regular } from '@expo-google-fonts/archivo';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans';
import { Inter_400Regular } from '@expo-google-fonts/inter';
import { Lato_400Regular } from '@expo-google-fonts/lato';
import { Manrope_400Regular } from '@expo-google-fonts/manrope';
import { Montserrat_400Regular } from '@expo-google-fonts/montserrat';
import { NunitoSans_400Regular } from '@expo-google-fonts/nunito-sans';
import { Rajdhani_500Medium } from '@expo-google-fonts/rajdhani';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppContent from './src/AppContent';

export default function App() {
  const [fontsLoaded, fontError] = useCustomFonts({
    Archivo: Archivo_400Regular,
    DMSans: DMSans_400Regular,
    Inter: Inter_400Regular,
    Lato: Lato_400Regular,
    Manrope: Manrope_400Regular,
    Montserrat: Montserrat_400Regular,
    NunitoSans: NunitoSans_400Regular,
    Rajdhani: Rajdhani_500Medium
  });
  if (!fontsLoaded && !fontError) return null;
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <AppContent />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

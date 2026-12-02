import { useCallback, useEffect, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const PHOTO_KEY = "projekan-profile-photo";
const NAME_KEY = "projekan-profile-name";
const BACKGROUND_KEY = "projekan-profile-background";

export function useUserProfile() {
  const [name, setName] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [background, setBackground] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.multiGet([PHOTO_KEY, NAME_KEY, BACKGROUND_KEY]).then((items) => {
      const values = Object.fromEntries(items);
      setPhoto(values[PHOTO_KEY] || null);
      setName(values[NAME_KEY] || "");
      setBackground(values[BACKGROUND_KEY] || null);
    }).catch(() => undefined);
  }, []);

  const saveName = useCallback((nextName: string) => {
    setName(nextName);
    AsyncStorage.setItem(NAME_KEY, nextName).catch(() => undefined);
  }, []);

  const saveProfile = useCallback((nextPhoto: string, nextName: string, nextBackground = background || "") => {
    const normalizedName = nextName.trim() || "Meu perfil";
    setPhoto(nextPhoto || null);
    setName(normalizedName);
    setBackground(nextBackground || null);
    AsyncStorage.multiSet([[PHOTO_KEY, nextPhoto], [NAME_KEY, normalizedName], [BACKGROUND_KEY, nextBackground]]).catch(() => undefined);
  }, [background]);

  const clearProfile = useCallback(() => {
    setPhoto(null);
    setName("");
    setBackground(null);
    AsyncStorage.multiRemove([PHOTO_KEY, NAME_KEY, BACKGROUND_KEY]).catch(() => undefined);
  }, []);

  return { name, photo, background, saveName, saveProfile, clearProfile };
}

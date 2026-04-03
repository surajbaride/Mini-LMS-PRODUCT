import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { STORAGE_KEYS } from "../../constants/storageKeys";

/** Web: Expo SecureStore is a no-op module (no native keychain). Use AsyncStorage with a prefix. */
const WEB_KEY_PREFIX = "__secure__:";

function webKey(key: string) {
  return `${WEB_KEY_PREFIX}${key}`;
}

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === "web") {
    return AsyncStorage.getItem(webKey(key));
  }
  return SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === "web") {
    await AsyncStorage.setItem(webKey(key), value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === "web") {
    await AsyncStorage.removeItem(webKey(key));
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export async function getAccessToken() {
  return getItem(STORAGE_KEYS.accessToken);
}

export async function getRefreshToken() {
  return getItem(STORAGE_KEYS.refreshToken);
}

export async function setTokens(tokens: {
  accessToken: string;
  refreshToken?: string | null;
}) {
  await setItem(STORAGE_KEYS.accessToken, tokens.accessToken);
  if (tokens.refreshToken !== undefined) {
    if (tokens.refreshToken === null) {
      await deleteItem(STORAGE_KEYS.refreshToken);
    } else {
      await setItem(STORAGE_KEYS.refreshToken, tokens.refreshToken);
    }
  }
}

export async function clearTokens() {
  await deleteItem(STORAGE_KEYS.accessToken);
  await deleteItem(STORAGE_KEYS.refreshToken);
}

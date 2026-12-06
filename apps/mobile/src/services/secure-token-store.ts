import * as SecureStore from "expo-secure-store";
import type { SecureTokenStore } from "@niyyahra/api-client";

const REFRESH_TOKEN_KEY = "niyyahra.refresh_token.v1";

/**
 * OS-encrypted refresh token persistence for Android/iOS via `expo-secure-store`.
 * Access tokens stay in memory only; plain SQLite/AsyncStorage must never store credentials.
 */
export class ExpoSecureTokenStore implements SecureTokenStore {
  async getRefreshToken(): Promise<string | null> {
    return SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  }

  async setRefreshToken(token: string): Promise<void> {
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, token, {
      keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
    });
  }

  async clearRefreshToken(): Promise<void> {
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  }
}

import * as SecureStore from "expo-secure-store";

// The phone's encrypted storage. Used for the sign-in token only.
export const storage = {
  get: (key: string) => SecureStore.getItemAsync(key).catch(() => null),
  set: (key: string, value: string) => SecureStore.setItemAsync(key, value),
  remove: (key: string) => SecureStore.deleteItemAsync(key),
};

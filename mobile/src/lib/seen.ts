import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";

// Which notifications this phone already showed. The website keeps the same list in the browser.

const key = (userId: string) => `seen-notices-${userId}`;

export async function getSeen(userId: string): Promise<string[]> {
  try {
    return JSON.parse((await AsyncStorage.getItem(key(userId))) ?? "[]") as string[];
  } catch {
    return [];
  }
}
export const setSeen = (userId: string, ids: string[]) => AsyncStorage.setItem(key(userId), JSON.stringify(ids.slice(0, 60)));

/** How many notifications are new. Counts again each time the screen opens. */
export function useUnread(userId: string, ids: string[]) {
  const [count, setCount] = useState(0);
  const all = ids.join();
  useFocusEffect(
    useCallback(() => {
      void getSeen(userId).then((seen) => setCount(all.split(",").filter((id) => id && !seen.includes(id)).length));
    }, [userId, all]),
  );
  return count;
}

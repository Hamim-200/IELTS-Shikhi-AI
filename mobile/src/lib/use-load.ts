import { useCallback, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { ApiError, get } from "@/lib/api";

/** Loads a screen's data when it opens, again when the user comes back to it, and on pull-to-refresh. */
export function useLoad<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<{ message: string; status: number } | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(0);

  const load = useCallback(async () => {
    const turn = ++latest.current;
    try {
      const fresh = await get<T>(path);
      if (turn !== latest.current) return; // a newer request is on its way
      setData(fresh);
      setError(null);
    } catch (problem) {
      if (turn === latest.current) setError({ message: (problem as Error).message, status: problem instanceof ApiError ? problem.status : 0 });
    }
  }, [path]);

  useFocusEffect(
    useCallback(() => {
      void load();
      return () => void latest.current++;
    }, [load]),
  );

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }, [load]);

  return { data, error, refreshing, refresh, reload: load, setData };
}

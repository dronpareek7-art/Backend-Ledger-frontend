import { useCallback, useEffect, useState } from "react";

// load() keeps the old data on screen while refreshing
export function useLoad(fn) {
  const [state, setState] = useState({ loading: true, error: "", data: null });
  const load = useCallback(async () => {
    setState((s) => ({ ...s, loading: true, error: "" }));
    try {
      const data = await fn();
      setState({ loading: false, error: "", data });
    } catch (e) {
      setState((s) => ({ ...s, loading: false, error: e.message }));
    }
  }, [fn]);
  useEffect(() => { load(); }, [load]);
  return { ...state, load };
}

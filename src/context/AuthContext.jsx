import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api, setUnauthorizedHandler } from "../api/client.js";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const signedOut = { loading: false, error: "", user: null, account: null };

export function AuthProvider({ children }) {
  const [state, setState] = useState({ ...signedOut, loading: true });

  const loadSession = useCallback(async () => {
    const [{ user }, { accounts }] = await Promise.all([api.me(), api.accounts()]);
    setState({ ...signedOut, user, account: accounts[0] ?? null });
  }, []);

  const restore = useCallback(() => {
    setState({ ...signedOut, loading: true });
    loadSession().catch((e) => setState({ ...signedOut, error: e.status === 401 ? "" : e.message }));
  }, [loadSession]);

  useEffect(() => {
    setUnauthorizedHandler(() => setState(signedOut));
    restore();
  }, [restore]);

  const value = {
    ...state,
    restore,
    async login(form) {
      await api.login(form);
      await loadSession();
    },
    async register(form) {
      await api.register(form);
      await loadSession();
    },
    async logout() {
      await api.logout();
      setState(signedOut);
    },
    async createAccount() {
      const { account } = await api.createAccount();
      setState((s) => ({ ...s, account }));
    },
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

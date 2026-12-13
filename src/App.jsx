import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { useAuth } from "./context/AuthContext.jsx";
import { Alert, Button, Spinner } from "./components/ui.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import CreateAccount from "./pages/CreateAccount.jsx";
import Profile from "./pages/Profile.jsx";
import Dashboard from "./pages/Dashboard.jsx";

export default function App() {
  const { loading, error, user, account, restore } = useAuth();

  const { pathname } = useLocation();
  useEffect(() => {
    const titles = { "/login": "Log in", "/register": "Register", "/create-account": "Create account", "/dashboard": "Dashboard", "/profile": "My profile" };
    document.title = `${titles[pathname] ?? "Money transfer"} | Backend Ledger`;
  }, [pathname]);

  if (loading) return <div className="grid min-h-screen place-items-center"><Spinner /></div>;
  if (error)
    return (
      <div className="mx-auto max-w-sm space-y-4 p-6">
        <Alert>{error}</Alert>
        <Button onClick={restore}>Try again</Button>
      </div>
    );

  // the only pages allowed at this stage; everything else redirects
  const home = !user ? "/login" : !account ? "/create-account" : "/dashboard";

  return (
    <Routes>
      {!user && <Route path="/login" element={<AuthPage key="login" mode="login" />} />}
      {!user && <Route path="/register" element={<AuthPage key="register" mode="register" />} />}
      {user && !account && <Route path="/create-account" element={<CreateAccount />} />}
      {user && account && <Route path="/dashboard" element={<Dashboard />} />}
      {user && account && <Route path="/profile" element={<Profile />} />}
      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  );
}

import { useState } from "react";
import { Link } from "react-router";
import Footer from "./Footer.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { Alert, Button } from "./ui.jsx";

export function Steps({ current }) {
  return (
    <ol className="mb-8 grid grid-cols-3 gap-2 text-xs sm:text-sm">
      {["Log in", "Create account", "Make a payment"].map((name, i) => (
        <li key={name} aria-current={i === current ? "step" : undefined}
          className={`border-t-4 pt-2 ${i <= current ? "border-teal font-medium" : "border-line text-slate-500"}`}>
          {i + 1}. {name}
        </li>
      ))}
    </ol>
  );
}

export function AuthLayout({ children }) {
  return (
    <>
    <div className="grid min-h-screen md:grid-cols-2">
      <aside className="flex flex-col justify-center bg-ink p-8 text-white md:p-16">
        <p className="font-semibold">Backend Ledger</p>
        <h1 className="mt-4 text-2xl font-semibold md:text-4xl">Every rupee, written down twice.</h1>
        <p className="mt-4 max-w-md text-slate-300">
          A demo money-transfer app. Each payment is recorded as a debit from one account and a credit to another.
        </p>
      </aside>
      <main className="flex items-start justify-center p-6 md:items-center">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
    <Footer />
    </>
  );
}

export function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleLogout() {
    setBusy(true);
    setError("");
    try {
      await logout();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 p-4">
          <Link to="/dashboard" className="font-semibold">Backend Ledger</Link>
          <div className="flex min-w-0 items-center gap-3">
            <Link to="/profile" aria-label="My profile" className="flex min-w-0 items-center gap-2 text-sm">
              <img src="/avatar.svg" alt="" className="size-9 shrink-0 rounded-full" />
              <span className="hidden truncate sm:block">{user.name}</span>
            </Link>
            <Button variant="secondary" loading={busy} onClick={handleLogout}>Log out</Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-3xl space-y-4 p-4 sm:py-8">
        <Alert>{error}</Alert>
        {children}
      </main>
      <Footer />
    </>
  );
}

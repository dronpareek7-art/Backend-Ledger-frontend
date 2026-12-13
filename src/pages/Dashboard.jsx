import { useCallback, useState } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";
import { api } from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";
import { AppLayout, Steps } from "../components/Layout.jsx";
import History from "../components/History.jsx";
import PaymentDialog from "../components/PaymentDialog.jsx";
import { Alert, Button, Card } from "../components/ui.jsx";
import { initials, money } from "../lib/format.js";
import { useLoad } from "../lib/useLoad.js";

const Skeleton = ({ className }) => (
  <div aria-hidden="true" className={`animate-pulse rounded bg-slate-200 motion-reduce:animate-none ${className}`} />
);

const Retry = ({ message, onRetry }) => (
  <div className="space-y-2">
    <Alert>{message}</Alert>
    <Button variant="secondary" onClick={onRetry}>Try again</Button>
  </div>
);

export default function Dashboard() {
  const { account } = useAuth();
  const balance = useLoad(useCallback(async () => (await api.balance(account._id)).balance, [account._id]));
  const people = useLoad(useCallback(async () => (await api.directory()).accounts, []));
  const history = useLoad(useCallback(async () => (await api.history()).transactions, []));
  const [person, setPerson] = useState(null);
  const [copied, setCopied] = useState("");

  const ready = balance.data !== null && !balance.loading && !balance.error;
  const canPay = ready && balance.data > 0 && account.status === "ACTIVE";
  const others = people.data?.filter((p) => p.accountId !== account._id) ?? [];

  async function copyId() {
    try {
      await navigator.clipboard.writeText(account._id);
      setCopied("Copied");
    } catch {
      setCopied("Could not copy. Select the ID and copy it.");
    }
  }

  return (
    <AppLayout>
      <Steps current={2} />

      <section aria-label="Your balance" className="rounded-xl bg-ink p-6 text-white">
        <div className="flex items-center justify-between">
          <h1 className="text-slate-300">Available balance</h1>
          <button aria-label="Refresh balance" onClick={() => { balance.load(); history.load(); }} disabled={balance.loading} className="rounded p-2">
            <RefreshCw className={`size-5 ${balance.loading ? "animate-spin motion-reduce:animate-none" : ""}`} />
          </button>
        </div>
        {balance.data === null && balance.loading ? (
          <Skeleton className="my-2 h-10 w-48 opacity-30" />
        ) : (
          <p className="break-all text-4xl font-semibold tabular-nums">{balance.data === null ? "Unavailable" : money(balance.data)}</p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-white/20 pt-4 text-sm">
          <div className="flex min-w-0 items-center gap-2">
            <span className="break-all tabular-nums">{account._id}</span>
            <button aria-label="Copy account ID" onClick={copyId} className="rounded p-2">
              {copied === "Copied" ? <Check className="size-4" /> : <Copy className="size-4" />}
            </button>
          </div>
          <span className="rounded-full bg-white/15 px-3 py-1">{account.status === "ACTIVE" ? "Active" : account.status}</span>
        </div>
        <p role="status" className="text-sm">{copied}</p>
      </section>

      {balance.error && <Retry message={balance.error} onRetry={balance.load} />}
      {ready && balance.data <= 0 && (
        <p className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
          Your balance is {money(balance.data)}. Ask the system user to add funds to your account ID, then press refresh.
        </p>
      )}

      <Card>
        <h2 className="mb-2 text-lg font-semibold">People you can pay</h2>
        {people.error ? (
          <Retry message={people.error} onRetry={people.load} />
        ) : people.loading ? (
          <div className="space-y-3"><span className="sr-only">Loading people</span>{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12" />)}</div>
        ) : others.length === 0 ? (
          <div className="space-y-3">
            <p className="text-slate-600">No demo accounts yet. Set isDemo to true on a user who has an account.</p>
            <Button variant="secondary" onClick={people.load}>Check again</Button>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {others.map((p) => (
              <li key={p.accountId} className="flex items-center gap-3 py-3">
                <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-full bg-teal/10 font-semibold text-teal">{initials(p.name)}</span>
                <span className="min-w-0 flex-1 truncate font-medium">{p.name}</span>
                <Button aria-label={`Pay ${p.name}`} disabled={!canPay} onClick={() => setPerson(p)}>Pay</Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <History {...history} />

      {person && (
        <PaymentDialog fromAccount={account._id} person={person} balance={balance.data}
          onPaid={() => { balance.load(); history.load(); }} onClose={() => setPerson(null)} />
      )}
    </AppLayout>
  );
}

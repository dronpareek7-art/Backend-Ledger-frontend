import { useCallback } from "react";
import { Link } from "react-router";
import { api } from "../api/client.js";
import { AppLayout } from "../components/Layout.jsx";
import { Card } from "../components/ui.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { money } from "../lib/format.js";
import { useLoad } from "../lib/useLoad.js";

export default function Profile() {
  const { user, account } = useAuth();
  const balance = useLoad(useCallback(async () => (await api.balance(account._id)).balance, [account._id]));

  const rows = [
    ["Name", user.name],
    ["Email", user.email],
    ["User ID", user._id],
    ["Account ID", account._id],
    ["Account status", account.status === "ACTIVE" ? "Active" : account.status],
    ["Currency", account.currency],
    ["Balance", balance.data !== null ? money(balance.data) : balance.error || "Loading"],
  ];

  return (
    <AppLayout>
      <Link to="/dashboard" className="text-sm font-medium text-teal underline">Back to dashboard</Link>
      <Card>
        <div className="mb-4 flex flex-col items-center gap-3">
          <img src="/avatar.svg" alt="Default profile picture" className="size-28 rounded-full" />
          <h1 className="text-xl font-semibold">{user.name}</h1>
        </div>
        <dl className="divide-y divide-line">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-3">
              <dt className="text-slate-500">{label}</dt>
              <dd className="break-all text-right font-medium">{value}</dd>
            </div>
          ))}
        </dl>
      </Card>
    </AppLayout>
  );
}

import { ArrowDownLeft, ArrowUpRight } from "lucide-react";
import { dateTime, money } from "../lib/format.js";
import { Alert, Button, Card, Spinner } from "./ui.jsx";

export default function History({ data, loading, error, load }) {
  return (
    <Card>
      <h2 className="mb-2 text-lg font-semibold">Your transactions</h2>
      {error ? (
        <div className="space-y-2">
          <Alert>{error}</Alert>
          <Button variant="secondary" onClick={load}>Try again</Button>
        </div>
      ) : !data ? (
        loading && <Spinner label="Loading transactions" />
      ) : data.length === 0 ? (
        <p className="text-slate-600">No transactions yet. Pay someone to see it here.</p>
      ) : (
        <ul className="divide-y divide-line">
          {data.map((t) => {
            const sent = t.direction === "sent";
            const Icon = sent ? ArrowUpRight : ArrowDownLeft;
            const done = t.status === "COMPLETED";
            return (
              <li key={t._id} className="flex items-center gap-3 py-3">
                <span aria-hidden="true" className={`grid size-10 shrink-0 place-items-center rounded-full ${sent ? "bg-red-50 text-danger" : "bg-teal/10 text-teal"}`}>
                  <Icon className="size-5" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{sent ? "To" : "From"} {t.name}</p>
                  <p className="text-sm text-slate-500">{dateTime(t.createdAt)}{!done && `, ${t.status.toLowerCase()}`}</p>
                </div>
                <p className={`font-semibold tabular-nums ${sent ? "text-danger" : "text-teal"}`}>
                  {sent ? "-" : "+"}{money(t.amount)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}

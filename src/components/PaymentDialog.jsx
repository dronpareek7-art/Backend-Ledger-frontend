import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { api } from "../api/client.js";
import { dateTime, money } from "../lib/format.js";
import { Alert, Button, Input } from "./ui.jsx";

// One key per payment (sender + receiver + amount). It stays saved until the
// server confirms, so a retry, even after a reload, cannot pay twice.
function paymentKey(id) {
  const saved = sessionStorage.getItem(id);
  if (saved) return saved;
  const key = crypto.randomUUID();
  sessionStorage.setItem(id, key);
  return key;
}

function checkAmount(text, balance) {
  if (!text.trim()) return "Enter an amount";
  if (!/^\d+(\.\d{1,2})?$/.test(text.trim())) return "Use a positive number with up to 2 decimals";
  if (Number(text) <= 0) return "Amount must be more than zero";
  if (Number(text) > balance) return `You have only ${money(balance)}`;
  return "";
}

const Rows = ({ items }) => (
  <dl className="divide-y divide-line">
    {items.map(([label, value]) => (
      <div key={label} className="flex justify-between gap-4 py-2">
        <dt className="text-slate-500">{label}</dt>
        <dd className="break-all text-right font-medium tabular-nums">{value}</dd>
      </div>
    ))}
  </dl>
);

export default function PaymentDialog({ fromAccount, person, balance, onPaid, onClose }) {
  const ref = useRef(null);
  const [step, setStep] = useState("amount");
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState(null);
  const [unknown, setUnknown] = useState(false); // true when we cannot tell if money moved

  // showModal() makes the page behind inert and closes on Escape
  useEffect(() => { if (!ref.current.open) ref.current.showModal(); }, []);
  useEffect(() => { ref.current.querySelector("[data-focus]")?.focus(); }, [step]);

  function review(e) {
    e.preventDefault();
    const problem = checkAmount(amount, balance);
    setError(problem);
    if (!problem) setStep("review");
  }

  async function confirm() {
    setBusy(true);
    setError("");
    const id = `pay:${fromAccount}:${person.accountId}:${Number(amount)}`;
    try {
      const data = await api.pay({
        fromAccount,
        toAccount: person.accountId,
        amount: Number(amount),
        idempotencyKey: paymentKey(id),
      });
      if (data.transaction) {
        sessionStorage.removeItem(id);
        setReceipt(data);
        setStep("receipt");
        onPaid();
      } else {
        setUnknown(true);
        setError(data.message);
        setStep("failed");
      }
    } catch (e) {
      setUnknown(e.status !== 400);
      setError(e.message);
      setStep("failed");
    }
    setBusy(false);
  }

  const title = { amount: `Pay ${person.name}`, review: "Review payment", receipt: "Payment successful", failed: unknown ? "Payment not confirmed" : "Payment failed" }[step];

  return (
    <dialog ref={ref} aria-labelledby="pay-title" onClose={onClose}
      onCancel={(e) => busy && e.preventDefault()}
      className="m-0 mt-auto max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-2xl bg-white p-6 text-ink backdrop:bg-ink/50 sm:m-auto sm:max-w-md sm:rounded-2xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id="pay-title" className="text-xl font-semibold">{title}</h2>
        <button aria-label="Close" disabled={busy} onClick={() => ref.current.close()} className="rounded p-2 disabled:opacity-40">
          <X className="size-5" />
        </button>
      </div>

      {step === "amount" && (
        <form onSubmit={review} noValidate className="space-y-4">
          <p className="text-sm text-slate-600">Available: {money(balance)}</p>
          <Input data-focus label="Amount (₹)" inputMode="decimal" value={amount} error={error}
            onChange={(e) => { setAmount(e.target.value); setError(""); }} />
          <Button type="submit" className="w-full">Review</Button>
        </form>
      )}

      {step === "review" && (
        <div className="space-y-4">
          <Rows items={[["To", person.name], ["Account ID", person.accountId], ["Amount", money(Number(amount))]]} />
          <div className="flex gap-3">
            <Button variant="secondary" disabled={busy} onClick={() => setStep("amount")}>Back</Button>
            <Button data-focus loading={busy} onClick={confirm} className="flex-1">Confirm payment</Button>
          </div>
        </div>
      )}

      {step === "failed" && (
        <div className="space-y-4">
          <img src="/failed.gif" alt="" className="mx-auto size-28" />
          <Alert>{error}</Alert>
          {unknown && <p className="text-sm text-slate-600">Retrying is safe. You will not be charged twice.</p>}
          <Button data-focus loading={busy} className="w-full" onClick={unknown ? confirm : () => setStep("amount")}>
            {unknown ? "Try again" : "Change amount"}
          </Button>
        </div>
      )}

      {step === "receipt" && (
        <div className="space-y-4">
          <img src="/success.gif" alt="" className="mx-auto size-28" />
          <p role="status" className="font-medium text-teal">{receipt.message}</p>
          <Rows items={[
            ["Paid to", person.name],
            ["Amount", money(receipt.transaction.amount)],
            ["Transaction ID", receipt.transaction._id],
            ["Date and time", dateTime(receipt.transaction.createdAt)],
          ]} />
          <Button data-focus className="w-full" onClick={() => ref.current.close()}>Done</Button>
        </div>
      )}
    </dialog>
  );
}

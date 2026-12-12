import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { AppLayout, Steps } from "../components/Layout.jsx";
import { Alert, Button, Card } from "../components/ui.jsx";

export default function CreateAccount() {
  const { createAccount } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleCreate() {
    setBusy(true);
    setError("");
    try {
      await createAccount();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <AppLayout>
      <Steps current={1} />
      <Card className="space-y-4">
        <h1 className="text-xl font-semibold">Open your account</h1>
        <p className="text-slate-600">You need an account before you can make a payment. It uses Indian rupees (INR) and your first account gets a ₹5,000 welcome balance.</p>
        <Alert>{error}</Alert>
        <Button loading={busy} onClick={handleCreate}>Create account</Button>
      </Card>
    </AppLayout>
  );
}

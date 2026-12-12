import { useAuth } from "../context/AuthContext.jsx";
import { AppLayout, Steps } from "../components/Layout.jsx";
import { Card } from "../components/ui.jsx";

export default function Dashboard() {
  const { account } = useAuth();
  return (
    <AppLayout>
      <Steps current={2} />
      <Card>
        <h1 className="text-xl font-semibold">Your account is ready</h1>
        <p className="mt-3 text-sm text-slate-600">Account ID</p>
        <p className="break-all font-medium tabular-nums">{account._id}</p>
        <p className="mt-3 text-slate-600">Balance and payments are coming in the next part.</p>
      </Card>
    </AppLayout>
  );
}

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../context/AuthContext.jsx";
import { AuthLayout, Steps } from "../components/Layout.jsx";
import { Alert, Button, Input } from "../components/ui.jsx";
import { validate } from "../lib/validate.js";

export default function AuthPage({ mode }) {
  const isRegister = mode === "register";
  const auth = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation(); // set when login sends an unknown email here
  const [form, setForm] = useState({ name: "", email: state?.email ?? "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [busy, setBusy] = useState(false);

  const field = (key) => ({
    name: key,
    value: form[key],
    error: errors[key],
    onChange: (e) => {
      setForm({ ...form, [key]: e.target.value });
      setErrors({ ...errors, [key]: undefined });
    },
  });

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validate(form, isRegister);
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      const data = { email: form.email.trim().toLowerCase(), password: form.password };
      // on success the route guard moves the user to the next step
      await (isRegister ? auth.register({ ...data, name: form.name.trim() }) : auth.login(data));
    } catch (err) {
      if (!isRegister && err.status === 404) {
        navigate("/register", { state: { email: form.email.trim().toLowerCase() } });
        return;
      }
      setServerError(err.message);
      setBusy(false);
    }
  }

  return (
    <AuthLayout>
      <Steps current={0} />
      <h2 className="mb-4 text-xl font-semibold">{isRegister ? "Create your login" : "Log in"}</h2>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Alert>{serverError}</Alert>
        {isRegister && state?.email && (
          <p role="status" className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm">
            User not registered. Create your login to continue.
          </p>
        )}
        {isRegister && <Input label="Name" autoComplete="name" {...field("name")} />}
        <Input label="Email" type="email" autoComplete="email" {...field("email")} />
        <Input label="Password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} {...field("password")} />
        <Button type="submit" loading={busy} className="w-full">{isRegister ? "Register" : "Log in"}</Button>
      </form>
      <p className="mt-4 text-sm">
        {isRegister ? "Already registered? " : "New here? "}
        <Link className="font-medium text-teal underline" to={isRegister ? "/login" : "/register"}>
          {isRegister ? "Log in" : "Register"}
        </Link>
      </p>
    </AuthLayout>
  );
}

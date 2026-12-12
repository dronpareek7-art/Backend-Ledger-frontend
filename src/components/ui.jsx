import { useId, useState } from "react";
import { Eye, EyeOff, LoaderCircle } from "lucide-react";

export const Spinner = ({ label = "Loading" }) => (
  <LoaderCircle role="status" aria-label={label} className="size-5 animate-spin motion-reduce:animate-none" />
);

export function Button({ loading, variant = "primary", className = "", children, ...props }) {
  const styles = {
    primary: "bg-teal text-white hover:brightness-110",
    secondary: "border border-line bg-white hover:bg-page",
  };
  return (
    <button {...props} disabled={loading || props.disabled}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-medium disabled:opacity-60 ${styles[variant]} ${className}`}>
      {loading && <Spinner label="Please wait" />}
      {children}
    </button>
  );
}

export function Input({ label, error, type = "text", ...props }) {
  const id = useId();
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label>
      <div className="relative">
        <input id={id} type={isPassword && show ? "text" : type} aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined} {...props}
          className={`min-h-11 w-full rounded-lg border bg-white px-3 ${isPassword ? "pr-11" : ""} ${error ? "border-danger" : "border-line"}`} />
        {isPassword && (
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 px-3 text-slate-500">
            {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        )}
      </div>
      {error && <p id={`${id}-error`} className="mt-1 text-sm text-danger">{error}</p>}
    </div>
  );
}

export const Card = ({ className = "", children }) => (
  <div className={`rounded-xl border border-line bg-white p-6 ${className}`}>{children}</div>
);

export const Alert = ({ children }) =>
  children ? <p role="alert" className="rounded-lg border border-danger/30 bg-red-50 p-3 text-sm text-danger">{children}</p> : null;

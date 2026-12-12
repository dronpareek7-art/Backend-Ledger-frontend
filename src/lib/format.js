export const money = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(n);
export const initials = (name) => name.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
export const dateTime = (d) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short" }).format(new Date(d));

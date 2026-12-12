export function validate({ name, email, password }, isRegister) {
  const errors = {};
  if (isRegister && !name.trim()) errors.name = "Enter your name";
  if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email.trim())) errors.email = "Enter a valid email address";
  if (!password) errors.password = "Enter your password";
  else if (isRegister && password.length < 6) errors.password = "Use at least 6 characters";
  return errors;
}

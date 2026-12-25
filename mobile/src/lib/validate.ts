// Instant messages for the forms. The website checks the same rules again (web/src/lib/validations/auth.ts).

export type Errors = Record<string, string>;
export type ProfileValues = { name: string; phone: string; institution: string };

export function checkProfile({ name, phone, institution }: ProfileValues): Errors {
  const errors: Errors = {};
  if (name.trim().length < 2) errors.name = "Please enter your full name.";
  if (!/^\+?[0-9][0-9\s-]{6,18}[0-9]$/.test(phone.trim())) errors.phone = "Enter a valid contact number, for example 01712345678.";
  if (institution.trim().length < 2) errors.institution = "Please enter your institution name.";
  return errors;
}
export function checkAccount({ email, password }: { email: string; password: string }): Errors {
  const errors: Errors = {};
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) errors.email = "Enter a valid email address.";
  if (password.length < 8) errors.password = "Use at least 8 characters.";
  else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) errors.password = "Use at least one letter and one number.";
  return errors;
}

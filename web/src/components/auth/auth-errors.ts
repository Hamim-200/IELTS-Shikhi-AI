// Turns Better Auth error codes into friendly messages.
const messages: Record<string, string> = {
  USER_ALREADY_EXISTS: "An account with this email already exists. Please log in instead.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "An account with this email already exists. Please log in instead.",
  INVALID_EMAIL_OR_PASSWORD: "The email or password is not correct.",
  INVALID_EMAIL: "Enter a valid email address.",
  INVALID_TOKEN: "This link is too old or was already used. Please ask for a new one.",
  PASSWORD_TOO_SHORT: "Use at least 8 characters.",
  PASSWORD_TOO_LONG: "Password is too long.",
};

export function authErrorMessage(error: { code?: string; message?: string; status?: number }) {
  if (error.code && messages[error.code]) return messages[error.code];
  if (error.status === 429 && (!error.message || /^Too many requests/.test(error.message))) return "Too many tries. Please wait a minute and try again.";
  return error.message || "Something went wrong. Please try again.";
}
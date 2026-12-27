// Carries the email from the footer to the sign-up page. It stays in this tab and is never part of the address,
// where it would end up in the browser history and server logs.

const KEY = "newsletter-email";
const EVENT = "newsletter-email";

export function saveTypedEmail(email: string) {
  try {
    sessionStorage.setItem(KEY, email);
  } catch {
    // Storage is blocked: the person types it again on the next page.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function readTypedEmail() {
  try {
    return sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function onTypedEmail(listener: () => void) {
  window.addEventListener(EVENT, listener);
  return () => window.removeEventListener(EVENT, listener);
}

// Browser preview only: Alert does nothing in a browser.
export function confirm(title: string, text: string, _button: string, onYes: () => void) {
  if (window.confirm(`${title}\n${text}`)) onYes();
}
export const tell = (title: string, text = "") => console.info(title, text);
export const tellError = (error: unknown) => console.warn(error instanceof Error ? error.message : error);

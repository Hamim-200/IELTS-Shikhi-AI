// Only allow redirects to our own pages, never to another website.
export function safeNextPath(value: string | null | undefined, fallback = "/dashboard") {
  // Browsers ignore tabs and line breaks in addresses and read "\" as "/", so we let the browser's own rules decide.
  const here = "https://our-site.invalid";
  if (!value?.startsWith("/") || !URL.canParse(value, here)) return fallback;
  const url = new URL(value, here);
  const path = url.pathname + url.search + url.hash;
  return url.origin === here && !path.startsWith("//") ? path : fallback;
}

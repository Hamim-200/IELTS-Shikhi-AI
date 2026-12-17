// The dashboard remembers light or dark in a cookie, so the server
// can render the right theme straight away (no flash).
export const DASHBOARD_THEME_COOKIE = "dashboard-theme";
export type DashboardTheme = "light" | "dark";

export function parseDashboardTheme(value: string | undefined): DashboardTheme {
  return value === "dark" ? "dark" : "light";
}

// The sidebar remembers if it's open or folded to icons, the same way.
export const DASHBOARD_SIDEBAR_COOKIE = "dashboard-sidebar";

export function parseSidebarCollapsed(value: string | undefined): boolean {
  return value === "collapsed";
}

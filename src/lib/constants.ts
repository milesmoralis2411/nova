/** Central place for app-wide constants and metadata. */

export const APP_NAME = "Nova";
export const APP_TAGLINE = "Build websites by describing them.";
export const APP_DESCRIPTION =
  "Nova is an AI website builder. Describe what you want in plain English and watch a complete, responsive React app generate in real time.";

/** Public site URL (falls back to localhost during development). */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "http://localhost:3000";

export const ROUTES = {
  home: "/",
  login: "/login",
  signup: "/signup",
  forgotPassword: "/forgot-password",
  resetPassword: "/reset-password",
  authCallback: "/auth/callback",
  dashboard: "/dashboard",
  projects: "/dashboard/projects",
  templates: "/dashboard/templates",
  activity: "/dashboard/activity",
  usage: "/dashboard/usage",
  deployments: "/dashboard/deployments",
  settings: "/dashboard/settings",
  profile: "/dashboard/profile",
  workspace: "/workspace",
} as const;

/** Full path to a project's builder workspace. */
export function workspacePath(projectId: string): string {
  return `${ROUTES.workspace}/${projectId}`;
}

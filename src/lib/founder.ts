export function getSessionEmail(user: any): string {
  if (!user) return "";
  return String(
    user.email ||
    user.user_metadata?.email ||
    user.identities?.[0]?.identity_data?.email ||
    ""
  ).trim().toLowerCase();
}

export function checkFounder(sessionEmail: string, envEmail?: string): boolean {
  const target = (envEmail || "").trim().toLowerCase();
  if (!target || !sessionEmail) return false;
  return sessionEmail.trim().toLowerCase() === target;
}

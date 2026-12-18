export function getSessionEmail(user: any): string {
  if (!user) return "";
  const raw =
    user.email ||
    user.user_metadata?.email ||
    user.identities?.[0]?.identity_data?.email ||
    "";
  return String(raw).replace(/['"]/g, "").trim().toLowerCase();
}

export function checkFounder(sessionEmail: string, envEmail?: string): boolean {
  const target = String(envEmail ?? process.env.NEXT_PUBLIC_FOUNDER_EMAIL ?? "")
    .replace(/['"]/g, "")
    .trim()
    .toLowerCase();
  const current = String(sessionEmail || "")
    .replace(/['"]/g, "")
    .trim()
    .toLowerCase();
  if (!target || !current) return false;
  return current === target;
}

export function isFounderUser(user: any): boolean {
  return checkFounder(getSessionEmail(user));
}

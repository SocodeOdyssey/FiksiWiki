const FOUNDER_ADDR = (process.env.NEXT_PUBLIC_FOUNDER_EMAIL || "").trim().toLowerCase();

export function getSessionEmail(user: any): string {
  if (!user) return "";
  return String(
    user.email ||
    user.user_metadata?.email ||
    user.identities?.[0]?.identity_data?.email ||
    ""
  ).trim().toLowerCase();
}

export function isFounderEmail(email?: string | null): boolean {
  if (!FOUNDER_ADDR || !email) return false;
  return email.trim().toLowerCase() === FOUNDER_ADDR;
}

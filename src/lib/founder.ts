export function getSessionEmail(user: any): string {
  if (!user) return "";
  return (
    user.email ||
    user.user_metadata?.email ||
    user.identities?.[0]?.identity_data?.email ||
    ""
  );
}

export function isFounderEmail(email?: string | null): boolean {
  const founder = process.env.NEXT_PUBLIC_FOUNDER_EMAIL?.trim().toLowerCase();
  if (!founder || !email) return false;
  return email.trim().toLowerCase() === founder;
}

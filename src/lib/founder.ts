export function isFounderEmail(email?: string | null): boolean {
  const founder = process.env.NEXT_PUBLIC_FOUNDER_EMAIL?.trim().toLowerCase();
  if (!founder || !email) return false;
  return email.trim().toLowerCase() === founder;
}

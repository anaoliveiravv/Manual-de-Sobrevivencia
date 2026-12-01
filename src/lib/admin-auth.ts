import "server-only";
import { notFound } from "next/navigation";

export type AdminSession = {
  userId: string;
  role: "admin" | "visitor";
};

// A future provider must verify the server session and read the assigned role
// from trusted storage. Without a provider, all privileged requests are denied.
export async function getVerifiedSession(): Promise<AdminSession | null> {
  return null;
}

export async function requireAdmin() {
  const session = await getVerifiedSession();
  if (session?.role !== "admin") notFound();
  return session;
}

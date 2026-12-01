import { requireAdmin } from "@/lib/admin-auth";

export const metadata = { title: "Área administrativa" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  await requireAdmin();
  return <div className="wrap page"><h1>Área administrativa</h1></div>;
}

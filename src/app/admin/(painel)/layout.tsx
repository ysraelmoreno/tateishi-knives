import type { Metadata } from "next";
import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/auth/guard";
import { first } from "@/lib/db";
import { getDb } from "@/lib/env";
import { Shell } from "@/components/admin/Shell";

export const metadata: Metadata = {
  title: { absolute: "Painel — R. Tateishi" },
  robots: { index: false, follow: false },
};

// Cada Server Action e route de admin chama requireAdmin()/requireAdminApi() também: o layout não as protege.
export default async function PainelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  const novos = await first<{ n: number }>(getDb(), "SELECT COUNT(*) AS n FROM quotes WHERE status = 'novo'");
  return <Shell novos={novos?.n ?? 0}>{children}</Shell>;
}

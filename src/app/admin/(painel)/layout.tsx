import type { ReactNode } from "react";
import { requireAdmin } from "@/lib/auth/guard";

// T08: só a guarda. O visual do painel (menu, topo) chega na T13, mantendo esta 1ª linha.
// Cada Server Action e route de admin chama requireAdmin()/requireAdminApi() também: o layout não as protege.
export default async function PainelLayout({ children }: { children: ReactNode }) {
  await requireAdmin();
  return <>{children}</>;
}

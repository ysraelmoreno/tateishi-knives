import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { isPreviewing } from "@/lib/pages/load";
import type { PageId } from "@/lib/pages/schema";

// Só carregado na prévia: fora do bundle do visitante.
const PreviewBridge = dynamic(() => import("./PreviewBridge"));

/** Página do builder: em draft mode com sessão, monta a ponte da prévia e marca noindex; senão só os filhos. */
export async function DraftPreview({
  page,
  data,
  children,
}: {
  page: PageId;
  data: unknown;
  children: ReactNode;
}) {
  if (!(await isPreviewing())) return children;
  return (
    <>
      <meta name="robots" content="noindex, nofollow" />
      <PreviewBridge page={page} data={data}>
        {children}
      </PreviewBridge>
    </>
  );
}

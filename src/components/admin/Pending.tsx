"use client";

import NextLink, { useLinkStatus } from "next/link";
import type { ComponentProps } from "react";

/**
 * Enquanto a página nova carrega, marca o link clicado com data-pending: o CSS do Shell
 * (.shell:has([data-pending])) mostra a barra de progresso no topo, faz o link pulsar e esmaece o conteúdo.
 */
function Pending() {
  const { pending } = useLinkStatus();
  return <span hidden data-pending={pending || undefined} />;
}

/** next/link com o aviso de "carregando" do painel. Use no lugar de next/link nas telas do painel. */
export default function Link({ children, ...props }: ComponentProps<typeof NextLink>) {
  return (
    <NextLink {...props}>
      {children}
      <Pending />
    </NextLink>
  );
}

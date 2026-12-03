"use client";

import { useCallback, useEffect, useRef } from "react";
import type { HomeContent } from "@/lib/home/types";

/**
 * Prévia ao vivo: manda o conteúdo para o iframe da página (PreviewBridge, T17) a cada mudança e quando o iframe
 * termina de carregar. Só para a mesma origem.
 */
export function usePreview(dados: HomeContent) {
  const ref = useRef<HTMLIFrameElement>(null);
  const latest = useRef(dados);

  const send = useCallback(() => {
    ref.current?.contentWindow?.postMessage(
      { type: "rt-home-preview", dados: latest.current },
      location.origin,
    );
  }, []);

  useEffect(() => {
    latest.current = dados;
    send();
  }, [dados, send]);

  // ponytail: a PreviewBridge entra por import() e pode ainda não ouvir no load; reenvia uma vez depois.
  const onLoad = useCallback(() => {
    send();
    setTimeout(send, 800);
  }, [send]);

  return { ref, onLoad };
}

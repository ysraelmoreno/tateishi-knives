"use client";

import { useState } from "react";
import { videoEmbed } from "@/lib/pages/blocks";

/** Fachada do vídeo: miniatura + botão; o iframe (youtube-nocookie / player.vimeo) só monta no clique. */
export function VideoFacade({ url, titulo }: { url: string; titulo: string }) {
  const [on, setOn] = useState(false);
  const embed = videoEmbed(url);
  if (!embed) return null;
  const yt = embed.match(/youtube-nocookie\.com\/embed\/([\w-]{11})$/)?.[1];
  const label = titulo || "Vídeo";
  return (
    <div className="blk-video">
      {on ? (
        <iframe
          src={`${embed}?autoplay=1`}
          title={label}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button type="button" onClick={() => setOn(true)} aria-label={`Reproduzir: ${label}`}>
          {yt && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`https://i.ytimg.com/vi/${yt}/hqdefault.jpg`} alt="" loading="lazy" width={480} height={360} />
          )}
          <span className="play" aria-hidden="true">
            ▶
          </span>
        </button>
      )}
    </div>
  );
}

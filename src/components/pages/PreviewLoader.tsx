"use client";

import dynamic from "next/dynamic";

// import() do lado do cliente: a ponte vira chunk assíncrono, baixado só quando a prévia a renderiza.
// (next/dynamic num Server Component põe o chunk em toda página.)
export const PreviewLoader = dynamic(() => import("./PreviewBridge"));

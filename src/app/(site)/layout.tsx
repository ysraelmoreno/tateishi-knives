import type { ReactNode } from "react";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { JsonLd } from "@/components/seo/JsonLd";
import { Footer } from "@/components/site/Footer";
import { FloatWhatsApp } from "@/components/site/FloatWhatsApp";
import { Header } from "@/components/site/Header";
import { listCategorias } from "@/lib/catalog/categorias";
import { getWhatsapp, WHATSAPP_FALLBACK } from "@/lib/settings";
import { organization, website } from "@/lib/seo/jsonld";
import "@/styles/globals.css";
import "@/styles/sections.css";

// Marca html.js antes da pintura: só então .rv fica escondido até entrar na tela.
const JS_FLAG = "document.documentElement.classList.add('js')";
const BEACON = process.env.NEXT_PUBLIC_CF_BEACON_TOKEN;

// Sem connection(): as páginas do site podem ser estáticas (SEO.md §6). Os links do WhatsApp passam pela
// rota de interesse (T09), que lê o número no D1 a cada clique e conta a conversão.
export default async function SiteLayout({ children }: { children: ReactNode }) {
  // Modo async também funciona no build; o número entra só no JSON-LD (revalidado junto com a página).
  const { env } = await getCloudflareContext({ async: true });
  const [whatsapp, cats] = await Promise.all([getWhatsapp(env.DB), listCategorias(env.DB)]);
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: JS_FLAG }} />
      <JsonLd
        data={[
          organization({ whatsapp: whatsapp === WHATSAPP_FALLBACK ? "" : whatsapp }),
          website(),
        ]}
      />
      <a className="skip" href="#main">
        Pular para o conteúdo
      </a>
      <Header />
      <main id="main">{children}</main>
      <Footer whatsappHref="/api/interesse/geral?origem=rodape" tipos={cats.map((c) => ({ slug: c.slug, nome: c.nome }))} />
      <FloatWhatsApp href="/api/interesse/geral?origem=flutuante" />
      {BEACON && (
        <script
          defer
          src="https://static.cloudflareinsights.com/beacon.min.js"
          data-cf-beacon={JSON.stringify({ token: BEACON })}
        />
      )}
    </>
  );
}

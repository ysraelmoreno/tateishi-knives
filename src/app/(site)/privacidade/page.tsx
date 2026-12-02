import Link from "next/link";
import { pageMetadata } from "@/lib/seo/meta";

export const metadata = pageMetadata({
  title: "Política de privacidade | R. Tateishi",
  description:
    "Como tratamos os dados do pedido de orçamento: usados só para responder você, sem venda nem compartilhamento. Peça a exclusão pelo WhatsApp.",
  path: "/privacidade",
});

const P = { color: "var(--sumi-2)", marginTop: 16, maxWidth: "64ch" } as const;
const H2 = { fontSize: "clamp(22px,3vw,30px)", marginTop: 48 } as const;

export default function Privacidade() {
  return (
    <article
      className="wrap"
      style={{ paddingTop: "calc(var(--header-h) + clamp(40px,6vw,72px))", paddingBottom: 96 }}
    >
      <p className="eyebrow">LGPD</p>
      <h1 style={{ fontSize: "clamp(34px,5vw,56px)", marginTop: 20 }}>Política de privacidade</h1>
      <p style={P}>
        Esta página explica, em poucas linhas, o que a R. Tateishi — Cutelaria Artesanal faz com os
        dados que você envia pelo site.
      </p>

      <h2 style={H2}>Quais dados recebemos</h2>
      <p style={P}>
        No <Link href="/orcamento">pedido de orçamento</Link>: nome, WhatsApp, e-mail (opcional),
        cidade, UF e as preferências da faca que você descreve. Nos botões de WhatsApp, contamos só o
        clique (qual faca e de qual página), sem guardar seu IP nem quem você é.
      </p>

      <h2 style={H2}>Para que usamos</h2>
      <p style={P}>
        Só para responder ao seu pedido e conversar sobre a sua faca. O pedido fica guardado no painel
        do site, acessível apenas ao cuteleiro. Não vendemos nem compartilhamos seus dados com
        ninguém, e não enviamos propaganda.
      </p>

      <h2 style={H2}>Cookies e medição</h2>
      <p style={P}>
        O site não usa cookies de rastreamento. A contagem de visitas é feita pelo Cloudflare Web
        Analytics, que não usa cookies nem identifica você.
      </p>

      <h2 style={H2}>Quanto tempo guardamos</h2>
      <p style={P}>
        Enquanto o atendimento estiver em andamento e pelo tempo exigido por lei para pedidos
        fechados. Depois disso, os dados são apagados.
      </p>

      <h2 style={H2}>Seus direitos</h2>
      <p style={P}>
        Você pode pedir a qualquer momento para ver, corrigir ou excluir seus dados. Basta mandar uma
        mensagem pelo{" "}
        <a href="/api/interesse/geral?origem=outro" target="_blank" rel="noopener nofollow">
          WhatsApp
        </a>
        . Respondemos em até 15 dias.
      </p>
    </article>
  );
}

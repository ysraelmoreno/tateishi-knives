import Link from "next/link";
import { TextLines } from "@/components/pages/PageRenderer";
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from "@/lib/seo/meta";
import { WhatsAppIcon } from "./FloatWhatsApp";

/** Textos editáveis do rodapé (keys `rodape.*` do page builder). Sem valor = texto de fábrica. */
export type FooterTexts = {
  texto: string;
  instagram: string;
  instagramLink: string;
  email: string;
  emailLink: string;
  horario: string;
  copyright: string;
};

export const FOOTER_DEFAULTS: FooterTexts = {
  // 2ª linha: sinal de localidade (SEO.md §1.3); cidade oficial Sorocaba (NAP).
  texto:
    "Facas forjadas à mão desde 2017. Inspiração japonesa, brasa brasileira.\nOficina em Sorocaba (SP) · Envio para todo o Brasil",
  instagram: INSTAGRAM_HANDLE,
  instagramLink: INSTAGRAM_URL,
  // ponytail: sem e-mail real ainda (COPY.md #19): vazio esconde a linha do rodapé.
  email: "",
  emailLink: "",
  horario: "Atendimento pelo WhatsApp",
  copyright: "R. Tateishi — Cutelaria Artesanal. Feito à mão.",
};

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        d="M7 2.8h10A4.2 4.2 0 0 1 21.2 7v10a4.2 4.2 0 0 1-4.2 4.2H7A4.2 4.2 0 0 1 2.8 17V7A4.2 4.2 0 0 1 7 2.8Z"
      />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.3" cy="6.7" r="1" fill="currentColor" />
    </svg>
  );
}

export function Footer({
  whatsappHref,
  texts,
  tipos = [],
}: {
  whatsappHref: string;
  texts?: Partial<FooterTexts>;
  /** Categorias do painel (landings /catalogo/<slug>). */
  tipos?: { slug: string; nome: string }[];
}) {
  const t = { ...FOOTER_DEFAULTS, ...texts };
  return (
    <footer className="site-footer" data-section="rodape">
      <div className="wrap">
        <div className="f-grid">
          <div>
            <Link href="/" aria-label="R. Tateishi Cutelaria Artesanal — início">
              {/* Logo vertical completo (tinta, fundo transparente); 229 px = largura do antigo .lockup. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logo-tinta.png"
                alt="Logo R. Tateishi — Cutelaria Artesanal"
                width={1116}
                height={1200}
                loading="lazy"
                style={{ display: "block", width: 229, height: "auto" }}
              />
            </Link>
            <p className="f-text">
              <TextLines text={t.texto} />
            </p>
            <div className="social">
              <a href={t.instagramLink} target="_blank" rel="noopener" aria-label="Instagram">
                <InstagramIcon />
              </a>
              <a href={whatsappHref} target="_blank" rel="noopener" aria-label="WhatsApp">
                <WhatsAppIcon />
              </a>
            </div>
          </div>
          <div>
            <h4>Facas</h4>
            <ul>
              <li>
                <Link href="/catalogo">Catálogo</Link>
              </li>
              <li>
                <Link href="/portfolio">Portfólio</Link>
              </li>
              <li>
                <Link href="/orcamento">Sob encomenda</Link>
              </li>
              <li>
                <Link href="/#guia">Qual faca escolher</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Tipos de faca</h4>
            {/* ponytail: todas as landings (o layout é estático e não sabe quais têm peça); landing sem peça é noindex. */}
            <ul>
              {tipos.map(({ slug, nome }) => (
                <li key={slug}>
                  <Link href={`/catalogo/${slug}`}>{nome}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4>Oficina</h4>
            <ul>
              <li>
                <Link href="/cuteleiro">O cuteleiro</Link>
              </li>
              <li>
                <Link href="/cuteleiro#processo">O processo</Link>
              </li>
              <li>
                <Link href="/cuteleiro#materiais">Aços e materiais</Link>
              </li>
              <li>
                <Link href="/orcamento">Orçamento</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Contato</h4>
            <ul>
              <li>
                <a href={whatsappHref} target="_blank" rel="noopener">
                  WhatsApp
                </a>
              </li>
              <li>
                <a href={t.instagramLink} target="_blank" rel="noopener">
                  {t.instagram}
                </a>
              </li>
              {t.email && t.emailLink && (
                <li>
                  <a href={t.emailLink}>{t.email}</a>
                </li>
              )}
              <li>
                <span className="f-muted">{t.horario}</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="f-bottom">
          <span>
            © {new Date().getFullYear()} {t.copyright}
          </span>
          <span lang="ja">立石</span>
        </div>
      </div>
    </footer>
  );
}

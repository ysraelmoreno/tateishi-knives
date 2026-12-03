// JSON-LD (SEO.md §3 e contrato §12). Puro: devolve objetos sem @context (o <JsonLd> põe).
import type { Knife } from "@/lib/catalog/schema";
import { BRAND, INSTAGRAM_URL, SITE_URL } from "./meta";

/** Dados do negócio (dono, 02/12/2026). NAP: cidade oficial Sorocaba, igual ao Perfil da Empresa no Google. */
export const BUSINESS = {
  city: "Sorocaba",
  region: "SP",
  country: "BR",
  areaServed: "Brasil",
  sameAs: [INSTAGRAM_URL],
} as const;

const ORG_ID = `${SITE_URL}/#org`;
const SITE_ID = `${SITE_URL}/#site`;
const PERSON_ID = `${SITE_URL}/cuteleiro#rafael`;
const abs = (path: string) => (/^https?:\/\//.test(path) ? path : `${SITE_URL}${path.startsWith("/") ? "" : "/"}${path}`);

export function organization(o: { whatsapp: string }): object {
  const tel = o.whatsapp.replace(/\D/g, "");
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: "R. Tateishi — Cutelaria Artesanal",
    alternateName: BRAND,
    url: SITE_URL,
    logo: abs("/logo-tinta.png"),
    founder: { "@id": PERSON_ID },
    sameAs: [...BUSINESS.sameAs],
    ...(tel
      ? {
          contactPoint: {
            "@type": "ContactPoint",
            contactType: "sales",
            telephone: `+${tel}`,
            availableLanguage: "pt-BR",
          },
        }
      : {}),
    // Sem rua: a oficina não recebe visitas (por ora Organization, não LocalBusiness).
    address: {
      "@type": "PostalAddress",
      addressLocality: BUSINESS.city,
      addressRegion: BUSINESS.region,
      addressCountry: BUSINESS.country,
    },
    areaServed: { "@type": "Country", name: BUSINESS.areaServed },
  };
}

export function website(): object {
  return {
    "@type": "WebSite",
    "@id": SITE_ID,
    name: BRAND,
    alternateName: "R. Tateishi — Cutelaria Artesanal",
    url: SITE_URL,
    inLanguage: "pt-BR",
    publisher: { "@id": ORG_ID },
  };
}

export function breadcrumbs(items: { name: string; path: string }[]): object {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

const AVAILABILITY = {
  disponivel: "https://schema.org/InStock",
  encomenda: "https://schema.org/MadeToOrder",
  vendida: "https://schema.org/SoldOut",
} as const;

/** Product + Offer. Sem preço ("Sob consulta") → null: Offer sem price dá erro no Search Console. */
export function product(k: Knife, imageUrls: string[]): object | null {
  if (k.preco == null) return null;
  const url = abs(`/faca/${k.id}`);
  const props = [
    k.comprimento_mm != null && { name: "Comprimento da lâmina", value: k.comprimento_mm, unitText: "mm" },
    k.hrc != null && { name: "Dureza", value: k.hrc, unitText: "HRC" },
    k.cabo && { name: "Cabo", value: k.cabo },
  ].filter(Boolean) as object[];
  return {
    "@type": "Product",
    "@id": `${url}#product`,
    name: k.nome,
    image: imageUrls.map(abs),
    description: k.descricao || `${k.tipo} artesanal em ${k.aco}`,
    sku: k.id,
    brand: { "@type": "Brand", name: BRAND },
    ...(k.aco ? { material: k.aco } : {}),
    category: k.tipo,
    additionalProperty: props.map((p) => ({ "@type": "PropertyValue", ...p })),
    // Faixa → AggregateOffer (lowPrice/highPrice); preço único → Offer.
    offers: {
      ...(k.preco_max != null && k.preco_max > k.preco
        ? { "@type": "AggregateOffer", lowPrice: k.preco, highPrice: k.preco_max, offerCount: 1 }
        : { "@type": "Offer", price: k.preco }),
      priceCurrency: "BRL",
      availability: AVAILABILITY[k.status],
      itemCondition: "https://schema.org/NewCondition",
      url,
      seller: { "@id": ORG_ID },
    },
  };
}

export function person(o: { image?: string; sameAs?: string[] }): object {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: "Rafael Tateishi",
    jobTitle: "Cuteleiro",
    worksFor: { "@id": ORG_ID },
    ...(o.image ? { image: abs(o.image) } : {}),
    ...(o.sameAs?.length ? { sameAs: o.sameAs } : {}),
    knowsAbout: ["facas japonesas", "facas de churrasco", "forja"],
  };
}

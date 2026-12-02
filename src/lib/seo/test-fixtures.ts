// Faca de exemplo para os testes de lib/seo.
import type { Knife } from "@/lib/catalog/schema";

export const knife = (k: Partial<Knife> = {}): Knife => ({
  id: "gyuto-kiri-210",
  nome: "Gyuto Kiri",
  tipo: "Gyuto",
  aco: "Aço 52100",
  comprimento_mm: 210,
  hrc: 61,
  cabo: "Ébano",
  preco: 1480,
  status: "disponivel",
  publicado: true,
  destaque: false,
  portfolio: false,
  descricao: "Gyuto de uso diário.",
  historia: "",
  ano: 2025,
  fotos: ["/fotos/gyuto.jpg"],
  posicao: null,
  peso_g: null,
  espessura_mm: null,
  chanfro: "",
  saya: false,
  ordem: 1,
  ...k,
});

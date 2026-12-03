import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Knife } from "@/lib/catalog/schema";

const push = vi.fn();
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
const saveKnife = vi.fn();
vi.mock("@/app/admin/(painel)/catalogo/nova/actions", () => ({ saveKnife: (...a: unknown[]) => saveKnife(...a) }));
const resizeInBrowser = vi.fn();
vi.mock("@/lib/images", () => ({
  resizeInBrowser: (...a: unknown[]) => resizeInBrowser(...a),
  uploadForm: (_img: unknown, alt: string) => {
    const f = new FormData();
    f.append("alt", alt);
    return f;
  },
}));

import { KnifeWizard, parsePrice } from "./KnifeWizard";

const UUID = "3f1c2b7a-9d4e-4c1a-8b2f-0a1b2c3d4e5f";
let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  push.mockReset();
  saveKnife.mockReset().mockResolvedValue({ ok: true, id: "x" });
  resizeInBrowser.mockReset().mockImplementation(async (_f: unknown, o?: { og: true }) =>
    o?.og ? new Blob(["og"]) : { width: 960, height: 640, blobs: [] },
  );
  fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  URL.createObjectURL = () => "blob:x";
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const next = () => fireEvent.click(screen.getByRole("button", { name: /Continuar|Pular por agora/ }));
const pick = (files: File[]) =>
  fireEvent.change(screen.getByLabelText("Da galeria"), { target: { files } });
const img = (name: string) => new File(["x"], name, { type: "image/jpeg" });

function fillEssencial() {
  fireEvent.click(screen.getByRole("radio", { name: /Gyuto/ }));
  fireEvent.change(screen.getByRole("spinbutton", { name: /Lâmina/ }), { target: { value: "210" } });
}

const TIPOS = ["Gyuto", "Santoku", "Nakiri", "Petty", "Bunka", "Kiritsuke", "Yanagiba", "Sujihiki", "Churrasco", "Campo", "Sob encomenda"].map(
  (nome) => ({ nome, kanji: "" }),
);

describe("KnifeWizard", () => {
  it("passos do protótipo; nome e endereço gerados; tipo obrigatório", () => {
    render(<KnifeWizard tipos={TIPOS} />);
    expect(screen.getByRole("heading", { name: "O essencial" })).toBeTruthy();
    expect(screen.getByText("Mais detalhes")).toBeTruthy();
    next();
    expect(screen.getByRole("alert").textContent).toBe("Escolha o tipo da faca.");
    fillEssencial();
    expect((screen.getByRole("textbox", { name: /Nome/ }) as HTMLInputElement).value).toBe("Gyuto 210mm");
    next();
    expect(screen.getByRole("heading", { name: "Fotos da faca" })).toBeTruthy();
    next();
    expect(screen.getByRole("heading", { name: "Venda e publicação" })).toBeTruthy();
    const slug = screen.getByRole("textbox", { name: /Endereço/ }) as HTMLInputElement;
    expect(slug.value).toBe("gyuto-210mm");
    expect(slug.disabled).toBe(false);
  });

  it("faca publicada: endereço travado com a frase", () => {
    const knife = {
      id: "gyuto-kiri-210", nome: "Gyuto Kiri", tipo: "Gyuto", aco: "Aço de mola", comprimento_mm: 210, hrc: 61,
      cabo: "Ipê", preco: null, status: "disponivel", publicado: true, destaque: false, portfolio: false,
      descricao: "", historia: "", ano: 2025, fotos: ["/fotos/gyuto.jpg"], posicao: null, peso_g: null,
      espessura_mm: null, chanfro: "", saya: false, ordem: 0,
    } satisfies Knife;
    render(<KnifeWizard knife={knife} tipos={TIPOS} />);
    // aço fora da lista vira "Outro" + texto livre
    expect((screen.getByRole("textbox", { name: "Qual aço?" }) as HTMLInputElement).value).toBe("Aço de mola");
    next();
    next();
    expect((screen.getByRole("textbox", { name: /Endereço/ }) as HTMLInputElement).disabled).toBe(true);
    expect(screen.getByText(/o endereço não muda depois de publicada/)).toBeTruthy();
  });

  it("foto que falhou no upload não entra em fotos; a capa enviada gera a variante og", async () => {
    fetchMock.mockImplementation(async (_url: string, init: { body: FormData }) =>
      init.body.has("og")
        ? new Response("{}", { status: 201 })
        : String(init.body.get("alt")).endsWith("foto 1")
          ? Response.json({ src: `/img/fotos/${UUID}/960.webp` }, { status: 201 })
          : Response.json({ error: "Foto grande demais." }, { status: 413 }),
    );
    render(<KnifeWizard tipos={TIPOS} />);
    fillEssencial();
    next();
    pick([img("a.jpg"), img("b.jpg")]);
    await screen.findByText(/Não enviada: Foto grande demais/);
    await waitFor(() => expect(resizeInBrowser).toHaveBeenCalledWith(expect.any(File), { og: true }));
    const alts = fetchMock.mock.calls.map(([, i]) => i.body.get("alt")).filter(Boolean);
    expect(alts).toEqual(["Gyuto 210mm, faca gyuto artesanal — foto 1", "Gyuto 210mm, faca gyuto artesanal — foto 2"]);
    await waitFor(() => expect(fetchMock.mock.calls.some(([, i]) => i.body.get("id") === UUID)).toBe(true));
    next();
    fireEvent.click(screen.getByRole("button", { name: "Publicar" }));
    await waitFor(() => expect(saveKnife).toHaveBeenCalled());
    const [payload, original] = saveKnife.mock.calls[0];
    expect(payload).toMatchObject({ id: "gyuto-210mm", fotos: [`/img/fotos/${UUID}/960.webp`], preco: null, publicado: true });
    expect(original).toBeUndefined();
    await waitFor(() => expect(push).toHaveBeenCalledWith("/admin/catalogo"));
  });

  it("erro do servidor fica no wizard e mostra a mensagem", async () => {
    saveKnife.mockResolvedValue({ ok: false, campos: { id: "Já existe uma faca com este endereço." } });
    render(<KnifeWizard tipos={TIPOS} />);
    fillEssencial();
    next();
    next();
    fireEvent.click(screen.getByRole("button", { name: "Salvar rascunho" }));
    await screen.findAllByText("Já existe uma faca com este endereço.");
    expect(push).not.toHaveBeenCalled();
  });

  it("preço: vazio = Sob consulta (null)", () => {
    expect(parsePrice("")).toBeNull();
    expect(parsePrice("1.250,00")).toBe(1250);
  });
});

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

import { currentHref, Header } from "./Header";

beforeEach(() => {
  pathname = "/";
  // jsdom não tem IntersectionObserver.
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const burger = () => screen.getByRole("button", { name: /menu/i });
const drawer = () => document.getElementById("drawer")!;

describe("Header", () => {
  it("tem os 5 itens na ordem do contrato e o botão Encomendar", () => {
    render(<Header />);
    const menu = document.querySelector(".menu")!;
    expect(
      within(menu as HTMLElement)
        .getAllByRole("link")
        .map((a) => a.textContent),
    ).toEqual(["Início", "Catálogo", "Portfólio", "O cuteleiro", "Orçamento"]);
    expect(screen.getByRole("link", { name: "Encomendar" }).getAttribute("href")).toBe(
      "/orcamento",
    );
  });

  it("marca a página atual com aria-current no menu e no drawer", () => {
    pathname = "/catalogo";
    render(<Header />);
    const current = document.querySelectorAll('[aria-current="page"]');
    expect(current).toHaveLength(2);
    current.forEach((a) => expect(a.getAttribute("href")).toBe("/catalogo"));
  });

  it("abre e fecha o menu pelo botão", () => {
    render(<Header />);
    expect(burger().getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(burger());
    expect(burger().getAttribute("aria-expanded")).toBe("true");
    expect(burger().getAttribute("aria-label")).toBe("Fechar menu");
    expect(drawer().classList.contains("open")).toBe(true);
    expect(document.body.style.overflow).toBe("hidden");
    fireEvent.click(burger());
    expect(burger().getAttribute("aria-expanded")).toBe("false");
    expect(drawer().classList.contains("open")).toBe(false);
    expect(document.body.style.overflow).toBe("");
  });

  it("fecha com Esc", () => {
    render(<Header />);
    fireEvent.click(burger());
    act(() => {
      fireEvent.keyDown(window, { key: "Escape" });
    });
    expect(burger().getAttribute("aria-expanded")).toBe("false");
    expect(drawer().classList.contains("open")).toBe(false);
  });

  it("fecha ao clicar num link do drawer", () => {
    render(<Header />);
    fireEvent.click(burger());
    fireEvent.click(within(drawer()).getByText("Portfólio"));
    expect(burger().getAttribute("aria-expanded")).toBe("false");
  });
});

describe("currentHref", () => {
  it.each([
    ["/", "/"],
    ["/catalogo", "/catalogo"],
    ["/faca/gyuto-kiri-210", "/catalogo"],
    ["/portfolio", "/portfolio"],
    ["/orcamento", "/orcamento"],
    ["/privacidade", null],
    ["/catalogo-x", null],
  ])("%s → %s", (path, expected) => {
    expect(currentHref(path)).toBe(expected);
  });
});

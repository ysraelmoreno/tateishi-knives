import { afterEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstile } from "./turnstile";

afterEach(() => vi.unstubAllGlobals());

describe("verifyTurnstile", () => {
  it("manda secret, response e remoteip ao siteverify", async () => {
    const fetchMock = vi.fn<typeof fetch>(async () => Response.json({ success: true }));
    vi.stubGlobal("fetch", fetchMock);
    expect(await verifyTurnstile("tok", "sec", "1.2.3.4")).toBe(true);
    const body = fetchMock.mock.calls[0][1]!.body as FormData;
    expect([body.get("secret"), body.get("response"), body.get("remoteip")]).toEqual([
      "sec",
      "tok",
      "1.2.3.4",
    ]);
  });
  it("falha fechada: token vazio, resposta não JSON, success ausente", async () => {
    const fetchMock = vi.fn(async () => new Response("<html>"));
    vi.stubGlobal("fetch", fetchMock);
    expect(await verifyTurnstile("", "sec")).toBe(false);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(await verifyTurnstile("tok", "sec")).toBe(false);
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Response.json({})),
    );
    expect(await verifyTurnstile("tok", "sec")).toBe(false);
  });
});

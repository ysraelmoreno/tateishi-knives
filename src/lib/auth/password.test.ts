import { describe, expect, it } from "vitest";
import { hashPassword, PBKDF2_ITERATIONS, timingSafeEqual, verifyPassword } from "./password";

describe("password (PBKDF2)", () => {
  it("senha certa passa, errada não", async () => {
    const hash = await hashPassword("ferro-e-fogo-2026", 1000);
    expect(await verifyPassword("ferro-e-fogo-2026", hash)).toBe(true);
    expect(await verifyPassword("ferro-e-fogo-2027", hash)).toBe(false);
    expect(await verifyPassword("", hash)).toBe(false);
  });

  it("formato e iterações padrão", async () => {
    const hash = await hashPassword("x");
    expect(hash).toMatch(
      new RegExp(`^pbkdf2-sha256\\$${PBKDF2_ITERATIONS}\\$[\\w+/=]+\\$[\\w+/=]{44}$`),
    );
  });

  it("sal aleatório: mesma senha, hashes diferentes", async () => {
    expect(await hashPassword("a", 1000)).not.toBe(await hashPassword("a", 1000));
  });

  it("hash ausente, malformado ou adulterado é recusado sem lançar", async () => {
    const hash = await hashPassword("segredo", 1000);
    const [p, it, salt, h] = hash.split("$");
    const flipped = h[0] === "A" ? "B" + h.slice(1) : "A" + h.slice(1);
    for (const bad of [
      undefined,
      "",
      "texto",
      `md5$1000$${salt}$${h}`,
      `${p}$0$${salt}$${h}`,
      `${p}$99999999$${salt}$${h}`,
      `${p}$${it}$%%%$${h}`,
      `${p}$${it}$${salt}$${flipped}`,
      `${p}$${it}$${salt}$${h.slice(0, 20)}`,
    ]) {
      expect(await verifyPassword("segredo", bad)).toBe(false);
    }
  });

  it("timingSafeEqual", () => {
    expect(timingSafeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2]))).toBe(true);
    expect(timingSafeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 3]))).toBe(false);
    expect(timingSafeEqual(new Uint8Array([1, 2]), new Uint8Array([1, 2, 0]))).toBe(false);
  });
});

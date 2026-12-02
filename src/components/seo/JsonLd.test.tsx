import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { product } from "@/lib/seo/jsonld";
import { knife } from "@/lib/seo/test-fixtures";
import { JsonLd } from "./JsonLd";

it("escapa < (faca com </script> no nome) e o JSON continua válido", () => {
  const nome = "Gyuto </script><script>alert(1)</script>";
  const { container } = render(<JsonLd data={product(knife({ nome }), [])!} />);
  const scripts = container.querySelectorAll("script");
  expect(scripts).toHaveLength(1);
  const raw = scripts[0].innerHTML;
  expect(raw).not.toContain("<");
  const json = JSON.parse(raw);
  expect(json["@context"]).toBe("https://schema.org");
  expect(json["@graph"][0].name).toBe(nome);
});

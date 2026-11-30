import { it, expect } from "vitest";
import { idadeElegivel } from "./recuperar";
it("idade não comprovada não autoriza uma referência restrita a 4–6 anos", () => {
  expect(idadeElegivel(null, 4, 6)).toBe(false);
  expect(idadeElegivel(undefined, 4, null)).toBe(false);
  expect(idadeElegivel(null, null, null)).toBe(true);
  expect(idadeElegivel(4, 4, 6)).toBe(true);
  expect(idadeElegivel(14, 4, 6)).toBe(false);
});

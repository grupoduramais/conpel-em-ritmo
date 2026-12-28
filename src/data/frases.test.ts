import { describe, expect, it } from "vitest";
import { FRASES, fraseDoDia, hojeLocal } from "./frases";

describe("frase do dia", () => {
  it("muda de um dia para o outro", () => {
    expect(fraseDoDia("2026-11-09")).not.toEqual(fraseDoDia("2026-11-10"));
  });
  it("percorre todas as frases antes de repetir", () => {
    const vistas = new Set(
      Array.from(
        { length: FRASES.length },
        (_, i) => fraseDoDia(new Date(Date.UTC(2026, 10, 1 + i)).toISOString().slice(0, 10)).texto,
      ),
    );
    expect(vistas.size).toBe(FRASES.length);
  });
  it("usa o dia de João Pessoa, não o UTC", () => {
    // 02h UTC de 10/11 ainda é 09/11 em João Pessoa (UTC-3)
    expect(hojeLocal(new Date("2026-11-10T02:00:00Z"))).toBe("2026-11-09");
  });
});

import { describe, it, expect } from "vitest";
import { leerRango } from "../src/lib/rango";

describe("leerRango", () => {
  it("interpreta rangos de bytes", () => {
    expect(leerRango("bytes=0-1023", 5000)).toEqual({ ini: 0, fin: 1023 });
    expect(leerRango("bytes=4000-", 5000)).toEqual({ ini: 4000, fin: 4999 });
    expect(leerRango("bytes=-500", 5000)).toEqual({ ini: 4500, fin: 4999 });
    expect(leerRango("bytes=0-99999", 5000)).toEqual({ ini: 0, fin: 4999 });
  });
  it("sin cabecera o mal formada no recorta; fuera del archivo es inválido", () => {
    expect(leerRango(null, 5000)).toBeNull();
    expect(leerRango("items=0-1", 5000)).toBeNull();
    expect(leerRango("bytes=6000-", 5000)).toBe("invalido");
  });
});

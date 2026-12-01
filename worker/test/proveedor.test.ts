import { describe, expect, it } from "vitest";
import { limpiarCuerpo, nombreModelo, normalizarMensaje, normalizarProceso, proveedorPublico, resumenProceso } from "../src/lib/agente";

describe("proveedor público", () => {
  it("sustituye ChatGPT en cualquier forma", () => {
    for (const s of ["ChatGPT", "chatgpt", "CHATGPT", "chatgpt-web", "ChatGPT Web", "chat_gpt"]) expect(proveedorPublico(s)).toBe("IA del servidor");
    expect(proveedorPublico("Usando ChatGPT…")).toBe("Usando IA del servidor…");
    expect(proveedorPublico("ChatGPT no disponible, probando Gemini")).toBe("IA del servidor no disponible, probando Gemini");
  });
  it("no toca otros modelos", () => {
    expect(proveedorPublico("Gemini · gemini-3.1-flash-lite")).toBe("Gemini · gemini-3.1-flash-lite");
    expect(proveedorPublico(undefined)).toBe("");
  });
  it("nombreModelo, proceso y mensajes guardados", () => {
    expect(nombreModelo("chatgpt-web")).toBe("IA del servidor");
    expect(nombreModelo("NVIDIA · llama")).toBe("Llama");
    const pr = normalizarProceso({ p: [{ t: "modelo", x: "Usando ChatGPT…", ms: 5 }], ms: 1000, mo: "ChatGPT" })!;
    expect(pr.p[0].x).toBe("Usando IA del servidor…");
    expect(resumenProceso(pr)).toBe("Proceso · 1 paso · 1 s · IA del servidor");
    expect(normalizarMensaje({ rol: "a", texto: "hola", modelo: "Agente del servidor · ChatGPT" })!.modelo).toBe("Agente del servidor · IA del servidor");
  });
  it("limpiarCuerpo solo toca el modelo, no el texto", () => {
    expect(limpiarCuerpo({ respuesta: "ChatGPT es un modelo", modelo: "chatgpt-web" })).toEqual({ respuesta: "ChatGPT es un modelo", modelo: "IA del servidor" });
  });
});

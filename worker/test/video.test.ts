import { describe, expect, it, vi } from "vitest";
import worker from "../src/index";
import { paginaSitio } from "../src/pagina";
import { VIDEO_MP4, VIDEO_POSTER } from "../src/sitio/video";

vi.mock("cloudflare:workers", () => ({ DurableObject: class {} }));

const meta = { fecha_descarga: "2026-11-10", total_inversiones: "150574", alertas_sobrecosto: "26387", alertas_paralizacion: "16502", fuente: "MEF", url: "https://x" };
// /video no consulta la base ni la cola: basta un entorno vacío.
const llamar = (ruta: string, method = "GET") => worker.fetch(new Request("https://obraclara.adrielorihuela.net" + ruta, { method }), { COLA: { idFromName: () => "i", get: () => ({}) } } as never, {} as never);

describe("página /video", () => {
  it("responde 200 en /video y /video/ con el reproductor del comercial", async () => {
    for (const ruta of ["/video", "/video/"]) {
      const r = await llamar(ruta);
      expect(r.status).toBe(200);
      expect(r.headers.get("content-type")).toContain("text/html");
      const h = await r.text();
      expect(h).toContain("<video");
      expect(h).toContain(`src="${VIDEO_MP4}"`);
      expect(h).toContain(`poster="${VIDEO_POSTER}"`);
      expect(h).toContain('preload="metadata"');
      expect(h).toContain("<title>ObraClara · Video</title>");
      expect(h).toContain('property="og:title"');
      expect(h).toContain('href="/"');
    }
  });
  it("no está en el menú del sitio y no nombra al proveedor de IA local", async () => {
    expect(paginaSitio("/", meta)).not.toContain('<a href="/video" aria-current');
    const h = (await (await llamar("/video")).text()).toLowerCase();
    for (const p of [["head", "less"], ["chat", "gpt"], ["87", "65"]].map((x) => x.join(""))) expect(h).not.toContain(p);
  });
});

describe("sección de video en el inicio", () => {
  const html = paginaSitio("/", meta) ?? "";
  const sec = html.slice(html.indexOf('<section class="sec" id="video">'), html.indexOf("</section>", html.indexOf('id="video"')));
  it("embebe el comercial con carga diferida, póster y enlace a pantalla completa", () => {
    expect(sec).toContain("<video");
    expect(sec).toContain('preload="metadata"');
    expect(sec).toContain("controls");
    expect(sec).toContain(`data-src="${VIDEO_MP4}"`);
    expect(sec).toContain(`data-poster="${VIDEO_POSTER}"`);
    expect(sec).toContain("Comercial de 3 minutos: qué es ObraClara y cómo funciona");
    expect(sec).toContain('<a href="/video">Ver a pantalla completa</a>');
  });
  it("no descarga el mp4 al cargar: fuera de <noscript> el video no tiene src", () => {
    const sinNoscript = sec.replace(/<noscript>[\s\S]*?<\/noscript>/g, "");
    expect(sinNoscript).not.toMatch(/<video[^>]*\ssrc=/);
    expect(html).toContain("IntersectionObserver");
    expect(html).toContain("aspect-ratio:16/9");
  });
});

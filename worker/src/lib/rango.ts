// Sirve archivos de /media con soporte de rangos (Range: bytes=...), que los navegadores usan para
// reproducir y adelantar un video (Safari en iPhone no reproduce un mp4 sin respuestas 206).
// Los archivos siguen siendo estáticos (carpeta public/media); el Worker solo recorta el pedazo pedido.

export function leerRango(cab: string | null, total: number): { ini: number; fin: number } | "invalido" | null {
  const m = /^bytes=(\d*)-(\d*)$/.exec((cab ?? "").trim());
  if (!m || (m[1] === "" && m[2] === "")) return null;
  let ini: number, fin: number;
  if (m[1] === "") { ini = Math.max(0, total - Number(m[2])); fin = total - 1; }
  else { ini = Number(m[1]); fin = m[2] === "" ? total - 1 : Math.min(Number(m[2]), total - 1); }
  if (ini > fin || ini >= total) return "invalido";
  return { ini, fin };
}

export async function servirMedia(req: Request, assets: Fetcher, ctx: ExecutionContext): Promise<Response> {
  const base = await assets.fetch(new Request(req.url, { method: "GET" }));
  const h = new Headers(base.headers);
  h.set("accept-ranges", "bytes");
  h.set("cache-control", "public, max-age=86400");
  const total = Number(base.headers.get("content-length") ?? 0);
  if (!base.ok || !base.body) return new Response(base.body, { status: base.status, headers: h });
  if (req.method === "HEAD") { ctx.waitUntil(base.body.cancel()); return new Response(null, { status: 200, headers: h }); }
  const r = total ? leerRango(req.headers.get("range"), total) : null;
  if (r === null) return new Response(base.body, { status: 200, headers: h });
  if (r === "invalido") {
    ctx.waitUntil(base.body.cancel()); h.delete("content-length"); h.set("content-range", `bytes */${total}`);
    return new Response(null, { status: 416, headers: h });
  }
  const largo = r.fin - r.ini + 1;
  h.set("content-range", `bytes ${r.ini}-${r.fin}/${total}`); h.set("content-length", String(largo));
  const { readable, writable } = new FixedLengthStream(largo);
  const desde = r.ini, hasta = r.fin + 1, cuerpo = base.body;
  ctx.waitUntil((async () => {
    const lector = cuerpo.getReader(), escritor = writable.getWriter();
    let pos = 0;
    try {
      for (;;) {
        const { done, value } = await lector.read();
        if (done) break;
        const a = pos, b = pos + value.byteLength; pos = b;
        if (b > desde && a < hasta) await escritor.write(value.subarray(Math.max(0, desde - a), Math.min(value.byteLength, hasta - a)));
        if (b >= hasta) { await lector.cancel(); break; }
      }
      await escritor.close();
    } catch (e) { await escritor.abort(e).catch(() => {}); }
  })());
  return new Response(readable, { status: 206, headers: h });
}

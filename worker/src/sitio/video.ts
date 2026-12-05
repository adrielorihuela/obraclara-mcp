// Comercial de 3 minutos de ObraClara: sección embebida en el inicio y página /video a pantalla completa
// (no se enlaza desde el menú, como /expo). Los archivos viven en worker/public/media (assets estáticos).
export const VIDEO_MP4 = "/media/obraclara-comercial.mp4?v=2026-12-05";
export const VIDEO_POSTER = "/media/obraclara-comercial-poster.jpg?v=2026-12-05";
const SITIO = "https://obraclara.adrielorihuela.net";
const DESCRIPCION = "Comercial de 3 minutos: qué es ObraClara y cómo funciona.";

export const videoCss = String.raw`
.vid{margin:0;max-width:1040px}
.vid-m{position:relative;aspect-ratio:16/9;border:1px solid var(--line);border-radius:var(--r-l);overflow:hidden;background:#0a0c0d;box-shadow:var(--shadow)}
.vid-m video{display:block;width:100%;height:100%;object-fit:contain;background:#0a0c0d}
.vid figcaption{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:8px 20px;margin-top:14px;font-size:var(--s-1);color:var(--mut)}
.vid figcaption a{color:var(--ink);font-weight:500}
`;

// Asigna el video y el póster solo cuando la sección se acerca a la pantalla: el inicio no descarga nada del video al cargar.
export const videoScript = String.raw`(function(){
var v=document.querySelector('video[data-src]');if(!v)return;
function cargar(){if(v.dataset.poster)v.poster=v.dataset.poster;v.src=v.dataset.src;v.removeAttribute('data-src')}
if(!('IntersectionObserver' in window)){cargar();return}
var o=new IntersectionObserver(function(e){if(e[0].isIntersecting){o.disconnect();cargar()}},{rootMargin:'600px 0px'});o.observe(v);
})();`;

export function seccionVideo(): string {
  const atributos = `controls playsinline preload="metadata" aria-label="Comercial de ObraClara Perú (3 minutos, con subtítulos)"`;
  return `<section class="sec" id="video"><div class="wrap">
<div class="head rv"><p class="eyebrow"><b>Video</b> 3 minutos</p>
<h2>ObraClara, contado en tres minutos.</h2>
<p class="lead">${DESCRIPCION} Los subtítulos ya vienen en la imagen.</p></div>
<figure class="vid rv"><div class="vid-m"><video ${atributos} data-src="${VIDEO_MP4}" data-poster="${VIDEO_POSTER}"></video>
<noscript><video ${atributos} src="${VIDEO_MP4}" poster="${VIDEO_POSTER}" style="position:absolute;inset:0;width:100%;height:100%"></video></noscript></div>
<figcaption><span>Comercial del proyecto ObraClara Perú.</span><a href="/video">Ver a pantalla completa</a></figcaption></figure>
</div></section>`;
}

/** Página /video: solo el reproductor, a pantalla completa y sobre fondo oscuro. */
export function paginaVideo(): string {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>ObraClara · Video</title>
<meta name="description" content="${DESCRIPCION}">
<meta property="og:title" content="ObraClara · Video"><meta property="og:description" content="${DESCRIPCION}"><meta property="og:type" content="video.other">
<meta property="og:url" content="${SITIO}/video"><meta property="og:image" content="${SITIO}${VIDEO_POSTER}">
<meta property="og:video" content="${SITIO}${VIDEO_MP4}"><meta property="og:video:type" content="video/mp4">
<meta name="theme-color" content="#0a0c0d"><meta name="color-scheme" content="dark">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<style>
*,*::before,*::after{box-sizing:border-box}
html,body{height:100%}
body{margin:0;background:#0a0c0d;color:#c3c6c8;font:400 14px/1.4 system-ui,-apple-system,"Segoe UI",sans-serif;display:grid;grid-template-rows:minmax(0,1fr) auto;min-height:100vh;min-height:100dvh}
h1{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
main{display:grid;place-items:center;min-height:0;padding:max(12px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 0 max(12px,env(safe-area-inset-left))}
video{display:block;width:min(100%,calc((100vh - 64px) * 16 / 9));width:min(100%,calc((100dvh - 64px) * 16 / 9));height:auto;aspect-ratio:16/9;object-fit:contain;background:#000;border-radius:6px}
footer{display:flex;justify-content:center;padding:14px 16px max(14px,env(safe-area-inset-bottom))}
a{color:#959da4;text-decoration:none;font-size:13px;letter-spacing:.01em;border-bottom:1px solid transparent;transition:color .2s,border-color .2s}
a:hover,a:focus-visible{color:#ecebe6;border-color:#4fc39c;outline:none}
</style></head><body>
<main><h1>ObraClara Perú: comercial de 3 minutos</h1>
<video controls playsinline preload="metadata" poster="${VIDEO_POSTER}" src="${VIDEO_MP4}" aria-label="Comercial de ObraClara Perú (3 minutos, con subtítulos)"></video></main>
<footer><a href="/">obraclara.adrielorihuela.net</a></footer>
</body></html>`;
}

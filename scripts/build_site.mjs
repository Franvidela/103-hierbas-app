#!/usr/bin/env node
/**
 * Arma una carpeta `site/` lista para publicar en GitHub Pages, Netlify,
 * Cloudflare Pages o cualquier hosting estático:
 *
 *   site/index.html      portada con enlaces a las once apps
 *   site/<app>/          cada app en su propia ruta (scope PWA independiente)
 *
 * Uso: node scripts/build_site.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "..");
const site = path.join(repo, "site");

const apps = JSON.parse(fs.readFileSync(path.join(repo, "mobile", "apps.json"), "utf8"));

function copyEntry(srcRoot, rel, destRoot) {
  const src = path.join(srcRoot, rel);
  if (!fs.existsSync(src)) throw new Error(`No existe ${src}`);
  const dest = path.join(destRoot, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(src, dest, { recursive: true });
}

fs.rmSync(site, { recursive: true, force: true });
fs.mkdirSync(site, { recursive: true });

for (const app of apps) {
  const dest = path.join(site, app.id);
  for (const rel of app.include) copyEntry(path.resolve(repo, app.source), rel, dest);
  console.log(`[${app.id}] -> site/${app.id}/`);
}

const cards = apps
  .map(
    (app) => `      <a class="card" href="${app.id}/" style="--accent:${app.theme}">
        <img src="${app.id}/icons/icon-192.png" alt="" width="72" height="72" loading="lazy">
        <span class="card-body">
          <strong>${app.name}</strong>
          <span>${app.tagline}</span>
        </span>
        <span class="card-cta">Abrir →</span>
      </a>`
  )
  .join("\n");

const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Apps paso a paso</title>
<meta name="description" content="Once apps educativas que funcionan sin conexión: hierbas medicinales de Chile, braille, Lengua de Señas Chilena, lengua de señas americana (ASL), morse, piano, guitarra, flauta traversa, origami, poesía de dominio público y carta astral.">
<meta name="theme-color" content="#f5f1e7">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%232e5c46'/%3E%3Cpath d='M16 25c0-7 2-12 7-15-1 8-3 12-7 15Zm0 0c0-6-2-10-6-13 1 7 2 10 6 13Z' fill='%23d8e6ce'/%3E%3C/svg%3E">
<style>
  :root {
    --paper: #f5f1e7;
    --card: #fffdf7;
    --ink: #1f2a24;
    --muted: #5f6b62;
    --line: #e2dac7;
    --green: #2e5c46;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    background: var(--paper);
    color: var(--ink);
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
    line-height: 1.55;
    padding: max(24px, env(safe-area-inset-top)) 20px max(40px, env(safe-area-inset-bottom));
  }
  main { max-width: 820px; margin: 0 auto; }
  header { margin: 8px 0 28px; }
  .leaf { width: 40px; height: 40px; display: block; margin-bottom: 14px; }
  h1 { font-size: clamp(1.7rem, 4vw, 2.4rem); line-height: 1.15; margin: 0 0 10px; letter-spacing: -.02em; }
  h1 span { color: var(--green); }
  p.lede { color: var(--muted); margin: 0; max-width: 60ch; }
  .cards { display: grid; gap: 12px; margin-top: 26px; }
  .card {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 14px 16px;
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: 18px;
    color: inherit;
    text-decoration: none;
    box-shadow: 0 1px 0 rgba(31, 42, 36, .04);
    transition: transform .15s ease, border-color .15s ease;
  }
  .card:hover, .card:focus-visible { transform: translateY(-2px); border-color: var(--accent); }
  .card img { border-radius: 16px; flex: none; }
  .card-body { display: grid; gap: 2px; min-width: 0; }
  .card-body strong { font-size: 1.02rem; }
  .card-body span { color: var(--muted); font-size: .9rem; }
  .card-cta { margin-left: auto; color: var(--accent); font-weight: 600; white-space: nowrap; font-size: .9rem; }
  .install {
    margin-top: 30px;
    padding: 16px 18px;
    border-radius: 16px;
    border: 1px dashed var(--line);
    background: rgba(255, 253, 247, .6);
    font-size: .92rem;
    color: var(--muted);
  }
  .install strong { color: var(--ink); }
  footer { margin-top: 34px; font-size: .82rem; color: var(--muted); }
</style>
</head>
<body>
<main>
  <header>
    <svg class="leaf" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#2e5c46"/><path d="M16 25c0-7 2-12 7-15-1 8-3 12-7 15Zm0 0c0-6-2-10-6-13 1 7 2 10 6 13Z" fill="#d8e6ce"/></svg>
    <h1>Apps <span>paso a paso</span></h1>
    <p class="lede">Once apps educativas que funcionan sin conexión. Se pueden instalar en el teléfono y quedan como una app más, con su propio icono.</p>
  </header>

  <nav class="cards" aria-label="Aplicaciones">
${cards}
  </nav>

  <p class="install">
    <strong>En iPhone o iPad:</strong> abre una app en <strong>Safari</strong>, toca el botón Compartir y elige
    <strong>Añadir a pantalla de inicio</strong>. Queda instalada y funciona sin internet después de la primera visita.
  </p>

  <footer>Información educativa. Las fichas de hierbas no reemplazan la consulta con un profesional de la salud. Los poemas incluidos pertenecen al dominio público. La carta astral es una herramienta de autoconocimiento y entretención.</footer>
</main>
</body>
</html>
`;

fs.writeFileSync(path.join(site, "index.html"), html, "utf8");
fs.writeFileSync(path.join(site, ".nojekyll"), "", "utf8");

console.log(`Portada y ${apps.length} apps listas en ${path.relative(repo, site)}/`);

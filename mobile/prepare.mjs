#!/usr/bin/env node
/**
 * Prepara una carpeta Capacitor por app dentro de mobile/build/<id>:
 *
 *   mobile/build/<id>/
 *     capacitor.config.json
 *     .appmeta.json
 *     www/                  <- copia de la app web lista para el WebView
 *
 * Uso:
 *   node prepare.mjs               # las ocho apps
 *   node prepare.mjs morse         # solo una
 *
 * No necesita macOS ni Xcode: solo Node 18 o superior.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "..");

const apps = JSON.parse(fs.readFileSync(path.join(here, "apps.json"), "utf8"));
const requested = process.argv[2];
const selected = requested ? apps.filter((app) => app.id === requested) : apps;

if (requested && selected.length === 0) {
  console.error(`App desconocida: ${requested}`);
  console.error(`Disponibles: ${apps.map((app) => app.id).join(", ")}`);
  process.exit(1);
}

const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

function copyEntry(srcRoot, rel, destRoot) {
  const src = path.join(srcRoot, rel);
  if (!fs.existsSync(src)) {
    throw new Error(`No existe ${src} (revisa "include" en mobile/apps.json)`);
  }
  const dest = path.join(destRoot, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(src, dest, { recursive: true });
}

for (const app of selected) {
  const srcRoot = path.resolve(repo, app.source);
  const buildDir = path.join(here, "build", app.id);
  const www = path.join(buildDir, "www");

  fs.rmSync(www, { recursive: true, force: true });
  fs.mkdirSync(www, { recursive: true });

  for (const rel of app.include) copyEntry(srcRoot, rel, www);

  if (!fs.existsSync(path.join(www, "index.html"))) {
    throw new Error(`[${app.id}] la copia no tiene index.html`);
  }

  const config = {
    appId: app.bundleId,
    appName: app.name,
    webDir: "www",
    backgroundColor: app.background,
    zoomEnabled: false,
    ios: {
      contentInset: "never",
      scrollEnabled: true,
      backgroundColor: app.background,
    },
  };
  fs.writeFileSync(
    path.join(buildDir, "capacitor.config.json"),
    `${JSON.stringify(config, null, 2)}\n`,
    "utf8"
  );

  fs.writeFileSync(
    path.join(buildDir, ".appmeta.json"),
    `${JSON.stringify(
      {
        id: app.id,
        name: app.name,
        bundleId: app.bundleId,
        version: app.version,
        build: app.build,
        background: app.background,
      },
      null,
      2
    )}\n`,
    "utf8"
  );

  let bytes = 0;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else bytes += fs.statSync(full).size;
    }
  };
  walk(www);

  console.log(`[${app.id}] ${app.name} -> ${path.relative(repo, www)} (${mb(bytes)})`);
}

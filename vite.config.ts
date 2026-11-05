import { readFileSync } from "node:fs";
import { defineConfig } from "vite-plus";

const { name, version, license } = JSON.parse(readFileSync("package.json", "utf8"));
const banner = { js: `/*! ${name} v${version} | ${license} License | Copyright (c) 2026 David Vallejo */` };

const iife = (fileName: string, minify: boolean) =>
  ({
    entry: { "consent-string": "src/index.ts" },
    format: "iife",
    platform: "browser",
    globalName: "ConsentString",
    clean: false,
    banner,
    minify,
    outputOptions: { entryFileNames: fileName, generatedCode: { symbols: false } },
  }) as const;

export default defineConfig({
  pack: [
    { entry: ["src/index.ts"], format: ["esm", "cjs"], platform: "neutral", dts: true, clean: false, banner },
    iife("[name].js", false),
    iife("[name].min.js", true),
  ],
});

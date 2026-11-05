import { readFileSync } from "node:fs";
import { defineConfig } from "vite-plus";

const { name, version, license } = JSON.parse(readFileSync("package.json", "utf8"));
const banner = { js: `/*! ${name} v${version} | ${license} License | Copyright (c) 2026 David Vallejo */` };

const entry = ["src/index.ts"];
const iife = { entry, format: "iife", platform: "browser", globalName: "ConsentString", clean: false, banner } as const;

export default defineConfig({
  pack: [
    { entry, format: ["esm", "cjs"], platform: "neutral", dts: true, clean: false, banner },
    { ...iife, outExtensions: () => ({ js: ".js" }) },
    { ...iife, minify: true, outExtensions: () => ({ js: ".min.js" }) },
  ],
});

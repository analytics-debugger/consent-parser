import { readFileSync, writeFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { minify, transform } from "@swc/core";
import { parse } from "acorn";

const ES5_ONLY = `
  for (const name of ["Symbol", "Set", "Map", "WeakMap", "WeakSet", "Promise", "Proxy", "Reflect"]) delete globalThis[name];
  for (const name of ["assign", "fromEntries", "entries", "values", "getOwnPropertySymbols"]) delete Object[name];
  for (const name of ["find", "findIndex", "includes", "fill", "flat", "flatMap"]) delete Array.prototype[name];
  for (const name of ["from", "of"]) delete Array[name];
  for (const name of ["includes", "startsWith", "endsWith", "padStart", "padEnd", "repeat"]) delete String.prototype[name];
`;

const input = readFileSync("dist/consent-string.js", "utf8");
const banner = input.slice(0, input.indexOf("*/") + 2);

const { code: compiled } = await transform(input.slice(banner.length), {
  jsc: { target: "es5", parser: { syntax: "ecmascript" }, assumptions: { iterableIsArray: true } },
  isModule: false,
  minify: false,
});
const wrapped = `var ConsentString = (function () {\n${compiled}\nreturn ConsentString;\n})();\n`;
const code = `${banner}\n${wrapped}`;
const { code: minified } = await minify(wrapped, { compress: true, mangle: true, format: { comments: false } });

const outputs = {
  "dist/consent-string.es5.js": code,
  "dist/consent-string.es5.min.js": `${banner}\n${minified}`,
};

for (const [file, source] of Object.entries(outputs)) {
  parse(source, { ecmaVersion: 5, sourceType: "script" });
  const context = {};
  runInNewContext(`${ES5_ONLY}\n${source}\nthis.result = ConsentString.decode("13p3lPR2l5l1");`, context);
  const globals = Object.keys(context).filter((key) => key !== "result");
  if (globals.join() !== "ConsentString") throw new Error(`${file} leaks globals: ${globals.join(", ")}`);
  if (context.result.ad_storage !== "denied" || context.result.raw.ad_user_data.delegatedTo !== "ad_storage") {
    throw new Error(`${file} decoded the test string incorrectly`);
  }
  writeFileSync(file, source);
  console.log(`${file} ${source.length} bytes`);
}

import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const notices = [new URL("../LICENSE", import.meta.url)];
const result = await build({
  entryPoints: [fileURLToPath(new URL("./src/index.ts", import.meta.url))],
  outfile: process.argv[2] ?? (process.env.STUDIO_OUT ? process.env.STUDIO_OUT + "/scientific-studio.js" : "../scientific_studio/assets/scientific-studio.js"),
  bundle: true,
  minify: true,
  target: "es2022",
  format: process.argv[2] ? "iife" : "esm",
  globalName: process.argv[2] ? "ScientificStudio" : undefined,
  write: false,
  banner: { js: "/*!\n" + notices.map(path => readFileSync(path, "utf8")).join("\n") + "*/" },
});
const file = result.outputFiles[0];
mkdirSync(dirname(file.path), { recursive: true });
writeFileSync(file.path, file.text.replace(/[ \t]+$/gm, ""));

import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const notices = [new URL("../LICENSE", import.meta.url), ...["react","react-dom","scheduler","lucide-react"].map(name=>new URL("./node_modules/"+name+"/LICENSE",import.meta.url))];
const result = await build({
  entryPoints: [fileURLToPath(new URL("./src/browser.tsx", import.meta.url))],
  outfile: process.argv[2] ?? (process.env.STUDIO_OUT ? process.env.STUDIO_OUT + "/scientific-studio.js" : "../scientific_studio/assets/scientific-studio.js"),
  bundle: true,
  define: {"process.env.NODE_ENV": JSON.stringify("production")},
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

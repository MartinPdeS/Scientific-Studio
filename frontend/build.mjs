import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname } from "node:path";

const notices = [new URL("../LICENSE", import.meta.url), ...["react","react-dom","scheduler","lucide-react"].map(name=>new URL("./node_modules/"+name+"/LICENSE",import.meta.url))];
for(const standalone of process.argv[2]?[false]:[false,true]){
const result = await build({
  entryPoints: [fileURLToPath(new URL(standalone?"./src/plot-entry.tsx":"./src/browser.tsx", import.meta.url))],
  outfile: process.argv[2] ?? (process.env.STUDIO_OUT ?? "../scientific_studio/assets")+(standalone?"/scientific-plot.js":"/scientific-studio.js"),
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
}

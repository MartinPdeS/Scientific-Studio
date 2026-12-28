import {mkdirSync,readFileSync,writeFileSync} from "node:fs";

const module = readFileSync(new URL("../scientific_studio/assets/scientific-studio.js",import.meta.url)).toString("base64");
const directory = new URL("../build/",import.meta.url);
mkdirSync(directory,{recursive:true});
const template=readFileSync(new URL("./showcase.html",import.meta.url),"utf8");
writeFileSync(new URL("components.html",directory),template.replace("./scientific-studio.js","data:text/javascript;base64,"+module));

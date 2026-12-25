import assert from "node:assert/strict";
import { build } from "esbuild";

const result = await build({entryPoints:["src/index.ts"],bundle:true,format:"esm",write:false});
const ui = await import("data:text/javascript;base64," + Buffer.from(result.outputFiles[0].contents).toString("base64"));
assert.equal(ui.formatQuantity(2e-6,"W"),"2 µW");
assert.equal(ui.parseQuantity("500 nm + 1 µm","µm","µm"),1.5);
assert.ok(Number.isNaN(ui.parseQuantity("1 V","W","W")));
assert.equal(ui.expressions("pitch = 500 nm").length("pitch / 2"),0.25);
assert.throws(()=>ui.expressions("a=b\nb=a"),/Circular/);
assert.deepEqual([0,1,2,3].map(n=>ui.choiceMode(n,true)),["empty","fixed","buttons","menu"]);
assert.equal(ui.choiceMode(1,false),"buttons");
assert.equal(ui.readLightTheme("missing"),false);
globalThis.localStorage = {setItem(k,v){this[k]=v},getItem(k){return this[k]}};
ui.saveTheme("light-mode",true);
assert.equal(ui.readLightTheme("light-mode"),true);

assert.equal(ui.choiceMode(3,true,3),"buttons");
assert.equal(ui.formatQuantity(4000,"µW",5),"4 mW");
assert.equal(ui.parseQuantity("1.2", "mW", "µW"),1200);

const labels = ["Select · heater 1", "Heat", "Heat transfer", "Select · heater 2"];
assert.deepEqual(ui.commandMatches(labels, "Heat"), [1,2,0,3]);
assert.deepEqual(ui.commandMatches(labels,"  2  HEATER "),[3]);
assert.deepEqual(ui.commandMatches(labels,"absent"),[]);
assert.deepEqual(ui.commandMatches(labels,""),[0,1,2,3]);
assert.deepEqual(ui.meshPresets.map(p=>p.name), ["Coarse", "Medium", "Fine", "Extra Fine"]);
assert.equal(new Set(ui.meshPresets.map(p=>p.path)).size,4);

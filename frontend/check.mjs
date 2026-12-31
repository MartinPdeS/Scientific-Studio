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

const slot = new ui.JobSlot();
const previous = slot.start(), replacement = slot.start();
assert.ok(previous.signal.aborted);
assert.equal(slot.finish(previous), false);
assert.equal(slot.current, replacement);
assert.equal(slot.finish(replacement), true);
slot.start();
slot.cancel();
assert.equal(slot.current, null);
const history = new ui.EditHistory(2);
for (const n of [1,2,3]) history.record(n);
assert.equal(history.step(4,false),3);
history.record(5);
assert.equal(history.step(6,true),undefined);
const id = value => value;
const runs = ui.publishRuns({runs:[1,2],keptId:1},[3],id);
assert.deepEqual(runs.runs,[3,1]);
assert.deepEqual(ui.pinRun(runs,3,3,id).runs,[3]);
assert.deepEqual(ui.publishRuns(runs,[4],id,true).runs,[4,3,1]);
assert.equal(ui.panelWidth(940,1200,false,255,460),260);
assert.equal(ui.panelWidth(0,1200,true,255,460),255);
assert.deepEqual(ui.sliderBounds(-2),{min:-3,max:-1,step:0.01});

// Both consumers use the same React elements. Render them without a browser
// to catch markup and accessibility regressions on every frontend build.
const markup = await build({
  stdin: {loader:"tsx", resolveDir:process.cwd(),contents:`
    import { renderToStaticMarkup } from "react-dom/server";
    import {WorkspaceNavigation,ActivityTabs,InspectorCard,GalleryFilters,TreeHeader,ViewportToolbar,FieldViews,FileActions,StartRun,SolveAction,ProjectTabs} from "./src/components";
    const noop=()=>{};
    export default renderToStaticMarkup(<>
      <WorkspaceNavigation active="mesh" select={noop} items={[{key:"mesh",section:"Compute",label:"Mesh",icon:"mesh"},{key:"results",label:"Results",icon:"results",disabled:true}]}/>
      <ActivityTabs tab="Queue" count={3} running={false} issue open={noop}/>
      <InspectorCard title="Dimensions" expanded={false}>Sample</InspectorCard>
      <TreeHeader name="Sample" expanded={false} toggle={noop} commands={noop}/>
      <GalleryFilters choices={["Models","Studies"]} value="Studies" select={noop}/>
      <ViewportToolbar focus={noop} floor={{active:true,run:noop}} snapshot={{run:noop}}/><FieldViews choices={[{label:"Slice",active:true,run:noop,help:"Inspect slice"}]}/><FileActions onNew={noop}/><StartRun/><SolveAction busy label="Solve"/>
      <ProjectTabs tabs={[{id:1,name:"Probe",active:true,dirty:true,activate:noop,close:noop}]}/>
    </>);
  `},
  bundle:true,platform:"node",format:"esm",packages:"external",jsx:"automatic",write:false,
});
const {writeFileSync,unlinkSync}=await import("node:fs");
const entry=new URL("./.test-controls-"+process.pid+".mjs",import.meta.url);
try {
  writeFileSync(entry,markup.outputFiles[0].contents);
  const html=(await import(entry.href)).default;
  for(const name of ["Viewport controls","Floor grid","Download plot as PNG","Field view","Slice","Model tree","Reset isometric view","Look along x","Look along y","Look along z","Solver activity","Search model commands","New project","Unsaved changes","Close project Probe","Stop"])
    assert.ok(html.includes('aria-label="'+name+'"'),name);
  assert.match(html,/data-view="mesh"[^>]+aria-pressed="true"/);
  assert.match(html,/data-view="results"[^>]+disabled/);
  assert.match(html,/Queue<b>3<\/b>/);
  assert.match(html,/data-dimension="Studies" aria-pressed="true"/);
  assert.ok(html.includes("Start run") && html.includes('class="inspector-card '));
} finally {unlinkSync(entry)}

for (const zoom of [0.5, 1, 2, 4, 8, 16]) {
  const [lines, center] = ui.floorGridLayers(10, 4, false, zoom);
  assert.equal(lines.positions.length, 12 * 24 * Math.min(8, Math.max(1, zoom)));
  assert.equal(center.positions.length, 12);
  for (const {positions} of [lines, center])
    for (let i=2; i<positions.length; i+=3) assert.ok(Math.abs(positions[i]+2.02)<1e-6);
  assert.equal(Math.max(...lines.positions),6.75);
}

const plots = await build({entryPoints:["src/plots.tsx"],bundle:true,format:"esm",write:false,define:{"process.env.NODE_ENV":'"production"'}});
const {plotPath} = await import("data:text/javascript;base64," + Buffer.from(plots.outputFiles[0].contents).toString("base64"));
const identity = x=>x;
assert.equal(plotPath([0,1,2,3],[1,null,3,4],identity,identity),"M0.00,1.00M2.00,3.00L3.00,4.00");
assert.equal(plotPath([0,.1,.2,.3,.4],[0,9,1,-7,0],identity,identity),"M0.00,0.00L0.10,9.00L0.30,-7.00L0.40,0.00");

assert.deepEqual(ui.measureCurve([0,2,3],[0,6,0]), {peakX:2,maximum:6,minimum:0,fwhm:1.5,area:9});
assert.equal(ui.measureCurve([0,1,2],[0,1,null]).fwhm,null);
assert.equal(ui.measureCurve([0,1,2],[0,null,0]).area,null);
assert.equal(ui.measureCurve([0,1,1],[0,1,0]).area,null);
assert.equal(ui.measureCurve([0,1,2],[-1,1,0]).fwhm,null);
assert.equal(ui.measureCurve([0,1],[null,NaN]),null);
const fit=ui.fitInterval([0,1,3,7],[0,3,7,15],3,1);
assert.equal(fit.area,54);
assert.equal(fit.predict(4),9);
assert.equal(fit.slope,2);
assert.equal(fit.r2,1);
assert.equal(ui.fitInterval([0,1,2],[0,null,1],0,2),null);
assert.equal(ui.fitInterval([0,0],[1,1],0,1),null);
assert.equal(ui.fitInterval([0,1],[2,2],0,1).r2,null);
const scientific=await build({entryPoints:["src/scientific-plot.ts"],bundle:true,format:"esm",write:false});
const {analyze}=await import("data:text/javascript;base64,"+Buffer.from(scientific.outputFiles[0].contents).toString("base64"));
const x=Array.from({length:64},(_,i)=>i/64);
const signal={name:"signal",x,y:x.map(t=>Math.sin(2*Math.PI*5*t))};
assert.ok(Math.abs(analyze(signal,"Amplitude spectrum").y[5]-1)<1e-10);
assert.ok(Math.abs(analyze(signal,"Power spectrum").y[5]-.5)<1e-10);
assert.equal(analyze(signal,"Peaks").x.length,5);
for(const [op,f] of [["Gaussian",t=>2+4*Math.exp(-((t-.5)**2)/.02)],["Lorentzian",t=>2+1/(1+100*(t-.4)**2)],["Exponential",t=>2*Math.exp(-4*t)],["Quadratic",t=>t*t-3*t+1],["Linear",t=>3*t-1]]){
 const fit=analyze({...signal,y:x.map(f)},op);
 assert.ok(fit.y.every((v,i)=>Math.abs(v-f(x[i]))<1e-6),op);
}
assert.deepEqual(analyze({x:[0,1,2],y:[0,1,4]},"Difference",{x:[0,2],y:[0,4]}).y,[0,-1,0]);
assert.deepEqual(analyze({x:[0,1,3],y:[0,1,3]},"Integral").y,[0,.5,4.5]);
assert.throws(()=>analyze({x:[1,2,4],y:[0,1,0]},"Amplitude spectrum"),/uniformly/);
const {calculateField}=await import("data:text/javascript;base64,"+Buffer.from(scientific.outputFiles[0].contents).toString("base64"));
const temp={name:"Temperature",values:[300,400],unit:"K"};
assert.deepEqual(calculateField(temp,"A − constant",temp,300).values,[0,100]);
assert.throws(()=>calculateField(temp,"A / B",{...temp,values:[0,1]},1),/Undefined/);
assert.throws(()=>calculateField(temp,"A + B",{...temp,unit:"V"},1),/identical units/);
assert.equal(ui.opticalProfile([0,2,4],[0,1,0]).fwhm,2);
assert.ok(Math.abs(ui.opticalProfile([0,2,4],[0,1,0]).radius-2*(1-Math.exp(-2)))<1e-12);
assert.equal(ui.opticalProfile([0,2,4],[1,1/Math.E,0]).decay,2);
assert.equal(ui.opticalProfile([0,2,4],[1,1,1]).fwhm,undefined);
assert.equal(ui.opticalProfile([0,2,4],[1,null,0]),undefined);

const radians={x:[0,1,2,3], y:[0,-2,2*Math.PI-4,2*Math.PI-6]};
assert.ok(analyze(radians,"Group delay").y.every(t=>Math.abs(t-1/Math.PI)<1e-12));
assert.deepEqual(analyze(radians,"Unwrap phase").y.map(Math.round),[0,-2,-4,-6]);
assert.ok(analyze(radians,"Aligned phase difference",{...radians,y:radians.y.map(v=>v+.7)}).y.every(v=>Math.abs(v)<1e-12));
assert.deepEqual(analyze({x:[0,1,2],y:[1,4,5]},"Remove linear baseline").y,[0,1,0]);
assert.deepEqual(analyze({x:[0,1,2],y:[1,4,5]},"Ratio",{x:[0,1,2],y:[0,.01,1]},.02).y,[NaN,NaN,5]);
assert.match(analyze({x:[1,2,3],y:[0,2,0]},"Resonance Q").report,/Q ≈ 2/);

const cost={name:"Cost",x:[1,2,3,4],y:[3,2,4,1]};
assert.deepEqual(analyze(cost,"Pareto minimum").x,[1,2,4]);
assert.deepEqual(analyze(cost,"Pareto maximum").x,[1,3]);
assert.deepEqual(analyze({...cost,x:[1,2,4],y:[1,4,16]},"Convergence order").y,[2,2]);
assert.deepEqual(analyze({...cost,x:[1,2,3],y:[0,.1,1]},"Power dB").y,[NaN,-10,0]);
assert.deepEqual(analyze({...cost,x:[1,2],y:[-.1,1]},"Amplitude dB").y,[-20,0]);

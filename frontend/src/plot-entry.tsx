import { createRoot } from "react-dom/client";
import { ScientificPlot, type PlotProps } from "./plots";
export * from "./plots";
export * from "./scientific-plot";
export * from "./measurements";
export function mountPlot(element: Element, props: PlotProps) {
  const root = createRoot(element);
  const update = (data: PlotProps) => root.render(<ScientificPlot {...data} />);
  update(props);
  return { update, dispose: () => root.unmount() };
}

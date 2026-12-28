export * from "./index";
export * from "./components";
import { createRoot, type Root } from "react-dom/client";
import { flushSync } from "react-dom";
import { createPortal } from "react-dom";
import {
  ProjectTabs,
  TreeHeader,
  GallerySearch,
  GalleryFilters,
  StartRun,
  SolveAction,
  ActivityTabs,
  ViewportToolbar,
  FieldViews,
  CardHeading,
  ThemeButton,
  StudyTabs,
  FileActions,
  WorkspaceNavigation,
  HistoryButtons,
  InspectorToggle,
} from "./components";
import type { ComponentProps, ReactNode } from "react";

const roots = new WeakMap<Element, Root>();
function render(host: Element, element: ReactNode) {
  let root = roots.get(host);
  if (!root) {
    root = createRoot(host);
    roots.set(host, root);
  }
  flushSync(() => root.render(element));
}
export function mountFiles(host: Element) {
  render(host, <FileActions examplesId="examples" saveId="save" showNew />);
}
export function mountViewport(host: Element, props: ComponentProps<typeof ViewportToolbar>) {
  render(host, <ViewportToolbar {...props} />);
}
export function mountFieldViews(host: Element, choices: ComponentProps<typeof FieldViews>["choices"]) {
  render(host, <FieldViews choices={choices} />);
}

export function mountInspectorToggle(host: Element, props: ComponentProps<typeof InspectorToggle>) {
  render(host, <InspectorToggle {...props} />);
}
export function mountHistory(host: Element, props: ComponentProps<typeof HistoryButtons>) {
  render(host, <HistoryButtons {...props} />);
}
export function mountNavigation(host: Element, props: ComponentProps<typeof WorkspaceNavigation>) {
  render(host, <WorkspaceNavigation {...props} />);
}
export function mountActivity(host: Element, props: ComponentProps<typeof ActivityTabs>) {
  render(
    host,
    <ActivityTabs {...props} ids={{ Console: "consoleTab", Queue: "queueTab", Diagnostics: "diagnostics" }} />,
  );
}
export function mountCardHeadings(host: Element, items: { summary: Element; title: string }[]) {
  render(
    host,
    <>{items.map(({ summary, title }) => createPortal(<CardHeading title={title} />, summary, title))}</>,
  );
}

export function mountProjects(host: Element, props: ComponentProps<typeof ProjectTabs>) {
  render(host, <ProjectTabs {...props} />);
}
export function mountTree(host: Element, props: ComponentProps<typeof TreeHeader>) {
  render(host, <TreeHeader id="treeButton" {...props} />);
}
export function mountSearch(host: Element) {
  render(host, <GallerySearch id="findExperiment" />);
}
export function mountFilters(host: Element, props: ComponentProps<typeof GalleryFilters>) {
  render(host, <GalleryFilters {...props} />);
}
export function mountStart(host: Element) {
  render(host, <StartRun id="startStudy" />);
}
export function mountSolve(host: Element, props: ComponentProps<typeof SolveAction>) {
  render(host, <SolveAction {...props} />);
}

export function mountTheme(host: Element) {
  render(host, <ThemeButton id="theme" />);
}
export function mountStudyTabs(host: Element, props: ComponentProps<typeof StudyTabs>) {
  render(host, <StudyTabs {...props} />);
}

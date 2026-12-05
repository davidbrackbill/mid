import { Prec } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { MermaidCodeMirror } from "@visimer/codemirror";
import { MermaidCanvasView } from "@visimer/dom";
import mermaid from "mermaid";
import { Editor } from "./document.ts";
import { createSearch } from "./find.ts";
import { createKeymap, type Press } from "./keys.ts";
import { createMenu } from "./popover.ts";
import type { Target } from "./spatial.ts";
import { type Skin, themeConfig } from "./theme.ts";

function center(element: Element) {
  if (element instanceof SVGPathElement) {
    const middle = element.getPointAtLength(element.getTotalLength() / 2);
    return middle.matrixTransform(element.getScreenCTM()!);
  }
  const box = element.getBoundingClientRect();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
}

function locate(canvas: Element): Target[] {
  const found = new Map<string, Element>();
  for (const element of canvas.querySelectorAll("[data-mw-entity]")) {
    const id = element.getAttribute("data-mw-entity")!;
    if (!/^(node|edge):/.test(id)) continue;
    if (!found.has(id) || element instanceof SVGPathElement) found.set(id, element);
  }
  return [...found].map(([id, element]) => {
    const { x, y } = center(element);
    return { id, x, y };
  });
}

function insert({ edit, caret }: Press, view: MermaidCanvasView) {
  view.editEntityLabel(edit!);
  const field = document.activeElement as HTMLElement | null;
  if (!caret || !field?.isContentEditable) return;
  const selection = getSelection()!;
  selection.selectAllChildren(field);
  if (caret === "start") selection.collapseToStart();
  else selection.collapseToEnd();
}

export function mountEditor(
  code: HTMLElement,
  canvas: HTMLElement,
  searchBar: HTMLElement,
  value: string,
  skin: Skin,
) {
  const editor = new Editor({ code: value });
  const view = new MermaidCanvasView({
    editor,
    container: canvas,
    mermaid,
    panZoom: true,
    debounceMs: 80,
    accentColor: "var(--demo-action)",
    mermaidConfig: themeConfig(skin),
  });

  const leave = () => {
    const entity = editor.entityAt(pane.view.state.selection.main.head);
    if (entity) editor.setSelection([entity], "code");
    canvas.focus({ preventScroll: true });
    return true;
  };
  const pane = new MermaidCodeMirror(code, editor, [
    EditorView.lineWrapping,
    Prec.high(keymap.of([{ key: "Escape", run: leave }])),
    EditorView.contentAttributes.of({ "aria-label": "Mermaid source" }),
  ]);

  const keys = createKeymap(editor, () => locate(canvas));
  const menu = createMenu(canvas);
  const search = createSearch(searchBar, canvas, editor, view, () => locate(canvas));
  let pending: Press | undefined;

  function markSource() {
    for (const g of canvas.querySelectorAll("[data-mw-entity]"))
      g.classList.toggle(
        "mw-connect-source",
        g.getAttribute("data-mw-entity") === `node:${keys.source}`,
      );
  }

  view.on("render", ({ ok }) => {
    markSource();
    const press = pending;
    pending = undefined;
    if (ok && press) insert(press, view);
  });

  function chooseFromMenu(key: string) {
    const edge = editor.result.flowchart?.edges.find((x) => x.entityId === editor.selection[0]);
    if (key === "x") keys.press("d");
    else menu.press(key);
    const reversed = edge && !editor.selection.length && editor.result.flowchart?.edges[edge.order];
    if (key === "r" && reversed) editor.setSelection([reversed.entityId], "canvas");
  }

  function onCanvasKey(e: KeyboardEvent) {
    if (e.isComposing) return;
    const target = e.target as HTMLElement;
    if (target.isContentEditable) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        canvas.focus({ preventScroll: true });
      }
      if (e.key === "Enter") setTimeout(() => canvas.focus({ preventScroll: true }));
      return;
    }
    if (target.closest("button, input, select, textarea")) return;
    const redo = e.ctrlKey && e.key === "r";
    if (e.metaKey || e.altKey || (e.ctrlKey && !redo)) return;
    if (pending) {
      e.preventDefault();
      e.stopImmediatePropagation();
      return;
    }
    if (e.key === "Tab" || e.key === "Shift") return;
    const inMenu = menu.active;
    if (inMenu || (e.key === "v" && menu.open())) {
      e.preventDefault();
      e.stopImmediatePropagation();
      if (inMenu) chooseFromMenu(e.key);
      return;
    }
    if (e.key === "/" && editor.result.flowchart) {
      e.preventDefault();
      e.stopImmediatePropagation();
      search.open();
      return;
    }
    const before = editor.code;
    const press = keys.press(redo ? "ctrl+r" : e.key);
    if (!press) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    markSource();
    if (!press.edit) return;
    if (editor.code === before) insert(press, view);
    else pending = press;
  }
  canvas.addEventListener("keydown", onCanvasKey, true);
  canvas.focus({ preventScroll: true });

  return {
    editor,
    setSkin: (next: Skin) => view.setMermaidConfig(themeConfig(next)),
    destroy() {
      canvas.removeEventListener("keydown", onCanvasKey, true);
      search.destroy();
      pane.destroy();
      view.destroy();
    },
  };
}

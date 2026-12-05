import type { MermaidWysiwygEditor } from "@visimer/core";
import type { MermaidCanvasView } from "@visimer/dom";
import { matches, panToward } from "./search.ts";
import type { Target } from "./spatial.ts";

interface Viewport {
  zoomTx: number;
  zoomTy: number;
  hasUserView: boolean;
  applyViewTransform(): void;
}

export function createSearch(
  bar: HTMLElement,
  canvas: HTMLElement,
  editor: MermaidWysiwygEditor,
  view: MermaidCanvasView,
  locate: () => Target[],
) {
  const input = bar.querySelector("input")!;
  const viewport = view as unknown as Viewport;
  const listeners = new AbortController();
  const { signal } = listeners;
  let before: { selection: string[]; x: number; y: number; moved: boolean };
  let found: string[] = [];
  let index = 0;

  function moveTo(x: number, y: number, moved: boolean) {
    Object.assign(viewport, { zoomTx: x, zoomTy: y, hasUserView: moved });
    viewport.applyViewTransform();
  }

  function show() {
    const id = found[index];
    if (!id) {
      moveTo(before.x, before.y, before.moved);
      editor.setSelection(before.selection, "canvas");
      return;
    }
    const target = locate().find((t) => t.id === id);
    const pan = target && panToward(target, canvas.getBoundingClientRect());
    if (pan) moveTo(viewport.zoomTx + pan.dx, viewport.zoomTy + pan.dy, true);
    editor.setSelection([id], "canvas");
  }

  function close() {
    bar.hidden = true;
    canvas.focus({ preventScroll: true });
  }

  input.addEventListener(
    "input",
    () => {
      found = matches(editor.result.flowchart!, input.value);
      index = 0;
      show();
    },
    { signal },
  );
  input.addEventListener(
    "keydown",
    (e) => {
      if (e.isComposing) return;
      const next = e.key === "ArrowDown" || (e.ctrlKey && e.key === "n");
      const previous = e.key === "ArrowUp" || (e.ctrlKey && e.key === "p");
      if (!next && !previous && e.key !== "Enter" && e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") {
        found = [];
        show();
      }
      if (e.key === "Enter" || e.key === "Escape") return close();
      if (!found.length) return;
      index = (index + (next ? 1 : found.length - 1)) % found.length;
      show();
    },
    { signal },
  );
  input.addEventListener("blur", () => (bar.hidden = true), { signal });

  return {
    open() {
      const { zoomTx: x, zoomTy: y, hasUserView: moved } = viewport;
      before = { selection: [...editor.selection], x, y, moved };
      found = [];
      input.value = "";
      bar.hidden = false;
      input.focus();
    },
    destroy: () => listeners.abort(),
  };
}

import { type FlowGraph, MermaidWysiwygEditor } from "@visimer/core";
import { type Motion, nearest, type Target } from "./spatial.ts";

export interface Press {
  edit?: string;
  caret?: "start" | "end";
}

const NEW_LABEL = "New";

const isMotion = (key: string): key is Motion => ["h", "j", "k", "l"].includes(key);

const parentOf = (graph: FlowGraph, id: string) =>
  graph.edges.find((e) => e.target === id && e.source !== id)?.source;

export function createKeymap(editor: MermaidWysiwygEditor, locate: () => Target[]) {
  let source: string | undefined;

  function create(wire: (scratch: MermaidWysiwygEditor, id: string) => void): Press {
    const scratch = new MermaidWysiwygEditor({ code: editor.code });
    const created = scratch.dispatch({ type: "addNode", label: NEW_LABEL })!.created![0]!;
    wire(scratch, created.slice(5));
    editor.setCode(scratch.code, "canvas");
    editor.setSelection([created], "canvas");
    return { edit: created };
  }

  const add = (parent: string | undefined) =>
    create((scratch, id) => {
      if (parent) scratch.dispatch({ type: "connect", source: parent, target: id });
    });

  const addBefore = (node: string) =>
    create((scratch, id) => {
      const incoming = () =>
        scratch.result.flowchart!.edges.find((e) => e.target === node && e.source !== node);
      for (let edge = incoming(); edge; edge = incoming()) {
        const { entityId, source, label, seg } = edge;
        scratch.dispatch({ type: "deleteEdge", edgeId: entityId });
        scratch.dispatch({
          type: "connect",
          source,
          target: id,
          label: label ?? undefined,
          line: seg.line,
          arrowEnd: seg.arrowEnd,
        });
      }
      scratch.dispatch({ type: "connect", source: id, target: node });
    });

  function press(key: string): Press | null {
    const graph = editor.result.flowchart;
    if (!graph) return null;
    if (source && !graph.nodeById.has(source)) source = undefined;

    if (key === "u" || key === "ctrl+r") {
      if (key === "u") editor.undo();
      else editor.redo();
      return {};
    }
    if (key === "Escape") {
      source = undefined;
      return {};
    }

    const [selected, ...others] = editor.selection;
    if (others.length) return null;
    const node = selected?.startsWith("node:") ? selected.slice(5) : undefined;
    const edge = graph.edges.find((e) => e.entityId === selected);

    if (isMotion(key)) {
      const first = graph.nodes[0]?.entityId;
      const next = selected ? nearest(locate(), selected, key) : first;
      if (next) editor.setSelection([next], "canvas");
      return {};
    }

    if (key === "Enter") {
      if (source && node) {
        if (node !== source) editor.dispatch({ type: "connect", source, target: node });
        source = undefined;
        editor.setSelection([`node:${node}`], "canvas");
      }
      return {};
    }

    if (key === "n") return add(undefined);
    if (key === "A" || key === "o") return edge ? {} : add(node);
    if (key === "I") {
      if (edge) return {};
      return node ? addBefore(node) : add(undefined);
    }
    if (key === "O") return edge ? {} : add(node && parentOf(graph, node));

    if (!node && !edge) return null;
    if (key === "i") return { edit: selected, caret: "start" };
    if (key === "a") return { edit: selected, caret: "end" };

    if (key === "d") {
      const back = node ? parentOf(graph, node) : edge!.source;
      editor.deleteEntities([selected!], "canvas");
      if (back) editor.setSelection([`node:${back}`], "canvas");
      return {};
    }

    if (key === "c" && node) {
      source = node;
      return {};
    }
    return null;
  }

  return {
    press,
    get source() {
      return source;
    },
  };
}

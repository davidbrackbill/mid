import type { FlowGraph } from "@visimer/core";
import type { Target } from "./spatial.ts";

export function matches(graph: FlowGraph, query: string): string[] {
  const wanted = query.trim().toLowerCase().replaceAll("->", "→");
  if (!wanted) return [];
  const has = (...texts: (string | null)[]) =>
    texts.some((text) => text?.toLowerCase().includes(wanted));
  const label = (id: string) => graph.nodeById.get(id)?.label ?? id;
  return [
    ...graph.nodes.filter((n) => has(n.label, n.id)),
    ...graph.edges.filter((e) =>
      has(e.label, `${label(e.source)} → ${label(e.target)}`, `${e.source} → ${e.target}`),
    ),
  ].map((found) => found.entityId);
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

const MARGIN = 24;

export function panToward({ x, y }: Omit<Target, "id">, box: Box) {
  const inside =
    x >= box.x + MARGIN &&
    x <= box.x + box.width - MARGIN &&
    y >= box.y + MARGIN &&
    y <= box.y + box.height - MARGIN;
  return inside ? null : { dx: box.x + box.width / 2 - x, dy: box.y + box.height / 2 - y };
}

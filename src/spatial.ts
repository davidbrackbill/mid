export interface Target {
  id: string;
  x: number;
  y: number;
}

export type Motion = "h" | "j" | "k" | "l";

const UNIT: Record<Motion, [number, number]> = {
  h: [-1, 0],
  j: [0, 1],
  k: [0, -1],
  l: [1, 0],
};

export function nearest(targets: Target[], from: string, motion: Motion): string | undefined {
  const origin = targets.find((t) => t.id === from);
  if (!origin) return undefined;
  const [ux, uy] = UNIT[motion];
  const ahead = targets.flatMap(({ id, x, y }) => {
    const along = (x - origin.x) * ux + (y - origin.y) * uy;
    const across = Math.abs((x - origin.x) * uy - (y - origin.y) * ux);
    if (id === from || along <= 4) return [];
    return [{ id, wide: across > along * 2, score: along + across * 2 }];
  });
  ahead.sort((a, b) => Number(a.wide) - Number(b.wide) || a.score - b.score);
  return ahead[0]?.id;
}

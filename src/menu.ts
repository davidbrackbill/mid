const PREFERRED: Record<string, string> = {
  "Node shape": "s",
  Colors: "c",
  Duplicate: "d",
  "Edit text": "e",
  Delete: "x",
  Arrow: "a",
  Stroke: "s",
  "Edge color": "c",
  "Animate edge": "m",
  "Edge curve (diagram-wide)": "u",
  "Reverse direction": "r",
  "Rename subgraph": "e",
};

export const CHOICE_KEYS = [..."abcdefghijklmnopqrstuvwxyz1234567890"];

export function actionKeys(titles: string[]): string[] {
  const taken = new Set(titles.map((t) => PREFERRED[t]));
  const spare = CHOICE_KEYS.filter((k) => !taken.has(k));
  return titles.map((t) => PREFERRED[t] ?? spare.shift() ?? "");
}

import { parseSync } from "oxc-parser";

const { tool_input } = await Bun.stdin.json();
const path: string = tool_input?.file_path ?? "";

if (/\.[cm]?[jt]sx?$/.test(path) && !path.includes("/node_modules/")) {
  const source = await Bun.file(path).text();
  const found = parseSync(path, source).comments.map(
    ({ start }) => `${path}:${source.slice(0, start).split("\n").length}`,
  );
  if (found.length) {
    console.error(`Code comments are not allowed. Remove the comments at:\n${found.join("\n")}`);
    process.exit(2);
  }
}

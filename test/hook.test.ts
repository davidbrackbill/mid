import { afterAll, describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";

const dir = mkdtempSync(`${tmpdir()}/vimimer-hook-`);
afterAll(() => rmSync(dir, { recursive: true }));

async function run(name: string, source: string) {
  const file_path = `${dir}/${name}`;
  await Bun.write(file_path, source);
  const hook = Bun.spawnSync(["bun", `${import.meta.dir}/../.claude/hooks/no-comments.ts`], {
    stdin: new TextEncoder().encode(JSON.stringify({ tool_input: { file_path } })),
  });
  return { code: hook.exitCode, error: hook.stderr.toString() };
}

describe("no-comments hook", () => {
  test("rejects line and block comments and says where", async () => {
    const { code, error } = await run("a.ts", "const a = 1; // one\n/* two */\n");
    expect(code).toBe(2);
    expect(error).toContain("a.ts:1");
    expect(error).toContain("a.ts:2");
  });

  test("allows a shebang and comment-like text in strings", async () => {
    const source = '#!/usr/bin/env bun\nconst url = "http://x /* y */";\n';
    expect((await run("b.ts", source)).code).toBe(0);
  });

  test("ignores files that aren't JavaScript or TypeScript", async () => {
    expect((await run("c.md", "// text\n")).code).toBe(0);
  });
});

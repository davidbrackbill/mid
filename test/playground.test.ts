import { describe, expect, test } from "bun:test";
import { MermaidWysiwygEditor } from "@visimer/core";
import {
  codeFromHash,
  DEFAULT_SPLIT,
  encodeCode,
  nameFromHash,
  splitFromHash,
  toHash,
} from "../src/hash.ts";
import { PRESET_KEYS, PRESETS, TYPE_LABELS } from "../src/samples.ts";

describe("share links", () => {
  test("source survives the trip through the URL", () => {
    const code = "flowchart TD\n  A[héllo → 世界] -->|a+b/c?| B";
    const encoded = encodeCode(code);
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(codeFromHash(`#code=${encoded}`)).toBe(code);
  });

  test("a name travels beside the source", () => {
    const name = "a & b = code=x + 100%.mmd";
    const hash = toHash("flowchart TD", name);
    expect(nameFromHash(hash)).toBe(name);
    expect(codeFromHash(hash)).toBe("flowchart TD");
  });

  test("an unnamed diagram keeps Visimer's link format", () => {
    const hash = toHash("flowchart TD", "");
    expect(hash).toBe(`#code=${encodeCode("flowchart TD")}`);
    expect(nameFromHash(hash)).toBe("");
  });

  test("the divider position travels beside the source", () => {
    const hash = toHash("flowchart TD", "a.mmd", 62.5);
    expect(splitFromHash(hash)).toBe(62.5);
    expect(nameFromHash(hash)).toBe("a.mmd");
    expect(codeFromHash(hash)).toBe("flowchart TD");
  });

  test.each([
    ["#code=a", DEFAULT_SPLIT],
    ["#split=wide", DEFAULT_SPLIT],
    ["#split=2", 15],
    ["#split=99", 85],
  ])("%j puts the divider at %d", (hash, split) => {
    expect(splitFromHash(hash)).toBe(split);
  });

  test.each(["", "#other", "#code=a"])("%j carries no source", (hash) => {
    expect(codeFromHash(hash)).toBeNull();
  });
});

describe("samples", () => {
  test.each(PRESET_KEYS)("%s parses as its diagram type", (key) => {
    expect(new MermaidWysiwygEditor({ code: PRESETS[key] }).result.typeInfo?.id).toBe(key);
  });

  test("the page offers every sample", async () => {
    const html = await Bun.file(`${import.meta.dir}/../src/index.html`).text();
    for (const key of PRESET_KEYS) {
      expect(html).toContain(`data-sample="${key}">${TYPE_LABELS[key]}</button>`);
    }
  });
});

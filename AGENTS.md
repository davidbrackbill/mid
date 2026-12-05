# AGENTS.md

Notes for working on vimimer. The code says what it does; this file covers what it
doesn't.

## Layout

- `src/keys.ts`: what each key does to a `@visimer/core` editor.
- `src/spatial.ts`: where `hjkl` goes, given drawn positions.
- `src/search.ts` and `src/find.ts`: what `/` matches, and its search box, which
  pans by writing the view's private pan fields.
- `src/menu.ts` and `src/popover.ts`: the letters for `v`, which clicks the
  view's own popover buttons and finds them by title.
- `src/document.ts`: the `@visimer/core` editor with its delete fixed: 1.2.0
  throws on overlapping edits when the source has no final newline.
- `src/playground.ts`: the page chrome: samples, theme, share and the `#code=`
  URL, which is where the source and name are saved.
- `src/hash.ts`, `src/samples.ts`, `src/theme.ts`, `src/vimimer.css` and the
  header logo follow Visimer's website playground; see `src/visimer.LICENSE`.
- `src/editor.ts`: the canvas and source pane. The canvas is `@visimer/dom`'s
  `MermaidCanvasView`, and the source pane is `@visimer/codemirror`.
- `bun run web` serves the editor with Bun's dev server and hot reload.
- Visimer is a published dependency, not a fork.

## Rules

- No browser tests. Don't add or run them.
- No code comments. A Claude Code hook (`.claude/hooks/no-comments.ts`,
  registered in `.claude/settings.json`) rejects an edit that leaves one in a
  JavaScript or TypeScript file. CI doesn't check this.
- `bun run check` is the CI gate: oxfmt, oxlint, `tsc`, and
  `bun test`.
- Bun is the only runtime and package manager; Node isn't needed. `mise.toml`
  picks the Bun version, and `bunfig.toml` runs Node-shebang tools (oxlint,
  oxfmt, tsc) on Bun.

## Gotchas

- `src/tsconfig.json` gives the app DOM types and no Bun types; the root one
  covers tests and hooks.
- The view handles some keys itself (Enter edits, Delete, Escape, undo), so
  `editor.ts` listens in the capture phase and stops the keys it takes. In a
  label editor the view reverts on Escape; `editor.ts` blurs instead, which
  commits.
- The view redraws after a debounce, so a new node's label editor opens on the
  next `render` event.

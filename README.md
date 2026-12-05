# vimimer

A keyboard-first visual editor for Mermaid flowcharts, built on
[Visimer](https://github.com/inkeep/visimer). The source sits beside the drawn
diagram, and either side can be edited. Putting the caret in the source selects
that node or link in the diagram.

```bash
bun install
bun run web
```

The page follows Visimer's website playground. The source and the diagram's name are kept
in the URL, so reloading keeps them and Share copies a link to them.

## Keys

The `?` button beside the zoom controls lists them in the app.

Editing is modal, as in Vim. In normal mode the diagram has focus and these keys
work. Insert mode is typing in a label or in the source; Escape keeps the edit
and returns to normal mode on that node or link.

| Key                        | Action                                    |
| -------------------------- | ----------------------------------------- |
| `h` `j` `k` `l`            | move to the nearest node or link as drawn |
| `i`, `a`                   | edit the label from its start or end      |
| `I`                        | insert a node before this one             |
| `A`, `o`                   | append a connected child                  |
| `O`                        | add a sibling                             |
| `n`                        | add an unconnected node                   |
| `/`                        | search nodes and links                    |
| `c`, then Enter on another | connect the two                           |
| `v`, then a letter         | use the popover in the header             |
| `d`                        | delete and select the parent              |
| `u`, ctrl+r                | undo, redo                                |

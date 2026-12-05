export const PRESETS: Record<PresetKey, string> = {
  flowchart: `flowchart TD
    A[Write a doc] --> B{Needs a diagram?}
    B -->|Yes| C[Click a node to edit]
    B -->|No| D[Keep writing]
    C --> E[Source stays in sync]`,
  sequence: `sequenceDiagram
    participant H as Human
    participant E as Editor
    participant D as Diagram
    H->>E: Click a node
    E->>D: Rewrite label
    D-->>E: Re-render
    E-->>H: Source in sync`,
  class: `classDiagram
    class Editor {
      +String source
      +render()
      +selectNode()
    }
    class Diagram {
      +Node[] nodes
      +Edge[] edges
    }
    Editor --> Diagram : drives`,
  state: `stateDiagram-v2
    [*] --> Editing
    Editing --> Previewing : render
    Previewing --> Editing : click node
    Previewing --> [*] : done`,
  er: `erDiagram
    DOC ||--o{ DIAGRAM : contains
    DIAGRAM ||--|{ NODE : has
    NODE }o--o{ EDGE : connects`,
  gantt: `gantt
    title Release plan
    dateFormat YYYY-MM-DD
    section Build
    Editor core      :done, a1, 2026-01-01, 20d
    Visual editing   :active, a2, after a1, 15d
    section Ship
    Docs             :a3, after a2, 10d
    v1.0             :milestone, m1, after a3, 0d`,
};

export const TYPE_LABELS = {
  flowchart: "Flowchart",
  sequence: "Sequence",
  class: "Class",
  state: "State",
  er: "ER",
  gantt: "Gantt",
} as const;

export type PresetKey = keyof typeof TYPE_LABELS;

export const PRESET_KEYS = Object.keys(TYPE_LABELS) as PresetKey[];

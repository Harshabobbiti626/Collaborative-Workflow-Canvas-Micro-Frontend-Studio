# Collaborative Workflow Canvas & Micro-Frontend Studio - Domain Model

## 1. Domain Entities & Bounded Contexts

### Core Canvas Aggregate

- **CanvasDocument**: The root CRDT container (`Y.Doc`) representing the multi-user collaborative board.
  - `id`: Unique workspace/document UUID.
  - `nodes`: `Y.Map<string, CanvasNode>` representing interactive vertices (steps, agents, actions, micro-frontend widgets).
  - `edges`: `Y.Map<string, CanvasEdge>` representing directed connections/data-flow pipelines.
  - `metadata`: Document name, permissions, creation timestamp.

### Node Model (`CanvasNode`)

- `id`: String identifier (UUID v4).
- `type`: Node renderer discriminator (`workflow_step` | `decision` | `trigger` | `mfe_plugin_container`).
- `position`: Vector `{ x: number, y: number }`.
- `dimension`: `{ width: number, height: number }`.
- `data`: Arbitrary payload validated per node type via Zod schema.
- `zIndex`: Fractional index string for deterministic concurrent layer sorting.
- `locked`: Boolean flag for administrative locking.

### Edge Model (`CanvasEdge`)

- `id`: String identifier (UUID v4).
- `sourceNodeId`: String.
- `sourceHandleId`: String ('top' | 'right' | 'bottom' | 'left' | custom).
- `targetNodeId`: String.
- `targetHandleId`: String.
- `style`: Path interpolation ('bezier' | 'orthogonal' | 'straight').
- `label`: Optional Y.Text or string label.

### Ephemeral Presence & Awareness

- **UserPresence**:
  - `clientId`: Numeric Yjs client ID.
  - `user`: `{ id: string, name: string, avatar: string, color: string }`.
  - `cursor`: `{ x: number, y: number } | null` (canvas coordinate space).
  - `selection`: `string[]` (IDs of currently selected nodes/edges).
  - `viewport`: `{ x: number, y: number, zoom: number }` (for follow-me mode).
  - `lastActive`: Unix timestamp.

### Micro-Frontend Contract (`MFEPlugin`)

- **PluginManifest**:
  - `id`: Plugin identifier (e.g., `analytics-widget`, `ai-copilot`, `custom-node-pack`).
  - `remoteEntry`: URL for runtime Module Federation entry.
  - `exposedModule`: Path to exported React component or lifecycle factory.
  - `permissions`: Declared capabilities (`read_canvas`, `write_canvas`, `network`, `storage`).
  - `slot`: Mounting target (`canvas_node`, `sidebar_panel`, `toolbar_action`).
- **Cross-MFE Event Bus**:
  - Typed event schema (`canvas:selection_change`, `canvas:node_created`, `plugin:action_dispatched`).

---

## 2. Technical Stack & Invariants

- **Bundler & MFE Engine**: Rsbuild / Rspack with Module Federation 2.0 (or Vite + `@originjs/vite-plugin-federation`).
- **CRDT Synchronization**: Yjs with `y-websocket` and `Y.UndoManager` (scoped to local client origin).
- **Fast Local State**: Zustand with atomic selectors and decoupled drag/transform state machines.
- **Rendering**: Multi-layer architecture:
  1. Background grid (CSS / dirty-rect).
  2. Canvas 2D / WebGL with Spatial Indexing (RBush R-Tree) for viewport culling.
  3. Overlay interaction scratchpad (60-120fps direct 2D context updates without React rerenders).
- **Web Worker**: Offscreen layout and graph auto-routing (dagre / ELK layout engine).

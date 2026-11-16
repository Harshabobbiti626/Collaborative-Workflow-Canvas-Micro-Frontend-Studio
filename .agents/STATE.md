# Project State: Collaborative Workflow Canvas & Micro-Frontend Studio

## Current Status

- **Current Phase**: Architectural Ingestion & Scope Definition (Pre-Approval Gate)
- **Active Task**: Deep Market Research, Critical Production-Grade Vulnerability Rectification, and Comprehensive Execution Plan.
- **Next Gate**: User Review & Plan Approval (Mandatory Plan-and-Approve Gate).

## Tech Stack Decisions

- **Host & Remotes Bundling**: Rsbuild (Rspack-powered) / Module Federation 2.0 (superior to Next.js for client-intensive canvas applications; eliminates SSR hydrations bugs with WebGL/OffscreenCanvas/Workers and supports true dynamic remotes).
- **CRDT & Sync**: Yjs document model synced via binary WebSocket protocol.
- **Undo/Redo**: Native `Y.UndoManager` with local origin filtering (rectifying the flawed naive Command-Pattern proposal which breaks distributed CRDT convergence).
- **Canvas Rendering**: High-performance multi-layer architecture:
  - Base: High-performance 2D Canvas / WebGL with Spatial Indexing (RBush R-Tree) for $O(\log N)$ viewport culling.
  - Scratchpad: Detached gesture canvas running at 60-120fps via requestAnimationFrame bypassing React VDOM during active drags.
- **Worker Pipeline**: Web Worker with structured binary communication for Dagre/ELK graph layout recalculation.
- **Design System**: Tailwind CSS v3/v4 + Radix UI primitives.

## Architectural Decision Records (ADRs)

- **ADR-001**: Rectify CRDT vs Command-Pattern Undo/Redo.
- **ADR-002**: Replace Next.js with Vite/Rsbuild MFE architecture for pure interactive client studio.
- **ADR-003**: Replace monolithic Konva scene graph with Spatial-Indexed Multi-Layer Canvas Engine for 10,000+ nodes.
- **ADR-004**: Replace raw text STOMP with binary Yjs WebSocket protocol.

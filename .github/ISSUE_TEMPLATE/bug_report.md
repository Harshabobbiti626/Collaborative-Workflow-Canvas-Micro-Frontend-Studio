name: Bug Report
description: Report a bug, performance regression, or CRDT synchronization issue
title: "[BUG]: "
labels: ["bug", "triage"]
body:
  - type: markdown
    attributes:
      value: Please provide detailed reproduction steps so we can resolve this quickly.
  - type: textarea
    id: description
    attributes:
      label: Bug Description
      description: Clear and concise description of what happened.
    validations:
      required: true
  - type: textarea
    id: reproduction
    attributes:
      label: Reproduction Steps
      description: Step-by-step instructions (e.g. 1. Create node, 2. Concurrent drag, 3. Disconnect socket).
    validations:
      required: true
  - type: input
    id: performance-impact
    attributes:
      label: Performance Impact (FPS / Latency)
      description: e.g., "Frame rate dropped from 60fps to 18fps with 2000 nodes"
  - type: textarea
    id: environment
    attributes:
      label: Environment Info
      description: Browser, OS, Node version, display DPI/scale.
    validations:
      required: true

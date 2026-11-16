name: Feature Request
description: Propose a new feature, canvas capability, or micro-frontend plugin
title: "[FEAT]: "
labels: ["enhancement", "needs-triage"]
body:
  - type: markdown
    attributes:
      value: Thanks for proposing a feature for Collaborative Workflow Canvas & Micro-Frontend Studio!
  - type: textarea
    id: problem
    attributes:
      label: Problem Statement
      description: What business problem or technical constraint are you addressing?
    validations:
      required: true
  - type: textarea
    id: proposed-solution
    attributes:
      label: Proposed Solution & Architecture
      description: Detailed architectural approach, impact on CRDT/Canvas/MFE boundaries.
    validations:
      required: true
  - type: textarea
    id: acceptance-criteria
    attributes:
      label: Acceptance Criteria (BDD / Gherkin)
      description: Given/When/Then scenarios.
    validations:
      required: true

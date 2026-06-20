---
name: SidebarLayout import paths
description: SidebarLayout.tsx is in components/layout/ subfolder, requires ../ prefix for sibling components
---

`artifacts/subflow/src/components/layout/SidebarLayout.tsx` must import:
- `../theme-provider` (not `./theme-provider`)
- `../ui/button`, `../ui/sheet`, etc. (not `./ui/*`)

**Why:** The file lives in `components/layout/`, one level deeper than `components/`. Design subagents tend to write flat imports assuming the file is in `components/` directly.

**How to apply:** After any design subagent writes SidebarLayout.tsx, verify all relative imports use `../` not `./` for theme-provider and ui/* components.

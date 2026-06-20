---
name: DB operator exports
description: drizzle-orm operators must be explicitly re-exported from @workspace/db for use in api-server routes
---

Re-export operators from `lib/db/src/index.ts`:

```ts
export { eq, and, or, ne, gt, gte, lt, lte, isNull, isNotNull, inArray, notInArray, desc, asc, count, sql } from "drizzle-orm";
```

**Why:** esbuild bundles api-server and resolves imports from @workspace/db. If eq/and are not re-exported, the build fails with "No matching export" even though drizzle-orm is installed.

**How to apply:** Any time a new route needs drizzle query operators, import them from "@workspace/db" — they are already re-exported. If adding a new operator, add it to lib/db/src/index.ts first.

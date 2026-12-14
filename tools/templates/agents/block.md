<!-- BEGIN:magik-design-system -->
<!-- Managed by `npx magik init`, which rewrites this block (CI: `npx magik init --check`). Your notes go outside the markers. -->
## Magik Design System {{version}}

Your memory of Magik is wrong by default: it is not in your training data. Prefer retrieval-led reasoning over pre-training-led reasoning; the installed files named here are the truth.

Load once at the app root; `class="mg"` on `<html>`; themes `data-theme="light"`, `data-mg-temp="warm"`:
```tsx
import '{{package}}/dist/magik.css';
import '{{package}}';
import { Button } from '{{package}}/react';
```

### Protocol
1. Before building UI: `npx magik search "<intent>"`, then `npx magik show <Component>`; use only the props it documents.
2. Never write `mg-*` classes, raw colours, font stacks, shadows or radii: components and `--mg-*` tokens only (`npx magik token nearest <value>`).
3. Something missing: use the closest component and run `npx magik gap "<what>"`. Never build a one-off component that imitates the design system.
4. Before finishing: `npm run lint` and `npx magik doctor`. Fix every finding, never disable a rule. Then the rendered page: the last section of this block.

### Hard rules (full text: `npx magik rules --tier fixed`)
{{rules}}

### Index
{{index}}
|react guide: docs/react.md

### Before you report
After `npm run lint` and `npx magik doctor` pass, run `npm run build` and then `npx magik audit dist` (your build folder; needs Playwright in the project). It opens the built app in a browser and checks what is rendered: colours, the type scale and its line heights, radii, shadows. Fix what it reports and run it again.
<!-- END:magik-design-system -->
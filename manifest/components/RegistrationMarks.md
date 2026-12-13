<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/RegistrationMarks/RegistrationMarks.tsx or its stories. -->
# RegistrationMarks

Four + marks on the corners of the one important frame of a screen; `hover` shows them on hover or focus.

`import { RegistrationMarks } from 'magik-design-system/react';` · group: Marks · Storybook id: `components-registrationmarks`

Registration marks: four `+` marks on the corners of the one important frame of a screen, as on a printer's proof.

## Use when

- One frame on the screen matters most: the screenshot of a case study, the figure of a report.

## Avoid when

- One or two frames of the view already carry marks: they go on at most one or two framed objects per view.

## Rules

- MUST: Wrap the frame rather than mark it directly: a `Frame` clips what sits outside it, so the marks go on a wrapper.
- SHOULD: Mark one frame per screen.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| hover | `boolean` | `false` | Keep the marks hidden and tucked in until the frame is hovered or holds keyboard focus (`mg-reg--hover`); then they move out. |
| children | `ReactNode` |  | The important frame: a screenshot, a figure, a card. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Default

Four + marks around the one important frame.

```tsx
const Default = () => <RegistrationMarks style={box}>
  Marked in markup
</RegistrationMarks>;
```

### On Hover

Marks that appear on hover or keyboard focus.

```tsx
const OnHover = () => <RegistrationMarks hover style={box} tabIndex={0}>
  Hover or focus me
</RegistrationMarks>;
```

### In Card

Card (RegistrationScope) whose title link moves the marks of its picture.

```tsx
const InCard = () => (
  <RegistrationScope as="article" style={{ display: 'grid', gap: 12, alignContent: 'start', width: 220 }}>
    <Text as="h4" variant="subhead" style={{ margin: 0 }}>
      <a href="#reg">Run list, phone width</a>
    </Text>
    <RegistrationMarks hover>
      <Frame crop href="#reg" tabIndex={-1} aria-hidden="true">
        <div style={{ height: 300, background: 'var(--mg-line)' }} />
      </Frame>
    </RegistrationMarks>
  </RegistrationScope>
);
```

## RegistrationScope

Card whose links and buttons move the hover registration marks inside it.

`import { RegistrationScope } from 'magik-design-system/react';`

| Prop | Type | Default | Description |
|---|---|---|---|
| as | `'div'\|'article'\|'section'\|'li'` | `'div'` | The element to render: `article` for a card, `li` for an item of a list of cards. |
| children | `ReactNode` |  | The card: its title link and the `RegistrationMarks` with `hover` around its picture. |

## Classes

Renders `mg-frame`, `mg-frame--crop`, `mg-frame--link`, `mg-reg`, `mg-reg--hover`, `mg-reg-scope`, `mg-reg__mark`, `mg-reg__marks`, `mg-text-subhead`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#registration-marks-
- docs/guidelines.md#marks

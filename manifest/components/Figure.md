<!-- Generated from the component source by tools/build/docs.mjs (magik-design-system 0.5.0). Do not edit: change the JSDoc in src/components/Figure/Figure.tsx or its stories. -->
# Figure

Captioned figure: a Frame (image, screenshot, text sample or terminal output) with an optional number and caption.

`import { Figure } from 'magik-design-system/react';` · group: Data · Storybook id: `components-figure`

A framed image, screenshot or text sample with a caption (`figure.mg-figure`): a 1px line and the panel radius, never a shadow.

## Use when

- An image, a screenshot, a type specimen or terminal output is shown with a caption.

## Alternatives

- **Frame**: the frame alone, without a caption.
- **Card**: one item of content with a title, meta and actions.

## Rules

- MUST NOT: Give a figure a shadow: depth is a 1px line and the panel radius.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| caption | `ReactNode` |  | The caption under the frame (`mg-figure__cap`), in the small mute tone. |
| number | `ReactNode` |  | The figure's number before the caption, in Mono (`mg-figure__num`): `"Fig. |
| children | `ReactNode` |  | One `Frame`. |

Native attributes of the rendered element pass through; `className` is merged and `ref` is forwarded.

## Examples

### Screenshot

Screenshot with a number and caption.

```tsx
const Screenshot = () => <Figure
  number="Fig. 2"
  caption="The run list in the app example"
>
  <Frame>
    <img src={appDark} alt="The app example: a sidebar, a list of runs and a detail panel" width={1440} height={900} />
  </Frame>
</Figure>;
```

### Terminal Output

Terminal output in a Mono frame that keeps line breaks and scrolls sideways.

```tsx
const TerminalOutput = () => <Figure
  number="Fig. 4"
  caption="Terminal output in a mono frame"
>
  <Frame variant="mono">{'$ npm run build\n69 components documented'}</Frame>
</Figure>;
```

### Cropped Row

Cropped linked shots (and a cropped Mono excerpt) that line up in a row.

```tsx
const CroppedRow = () => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '24px 28px', alignItems: 'start' }}>
    <Figure caption="A portrait shot, cut to 16 / 10">
      <Frame crop href={appMobile}>
        <img src={appMobile} alt="The app example at phone width" width={390} height={844} loading="lazy" />
      </Frame>
    </Figure>
    <Figure caption="A landscape one, the same shape">
      <Frame crop href={siteDark}>
        <img src={siteDark} alt="The site example, dark theme" width={1440} height={900} loading="lazy" />
      </Frame>
    </Figure>
    <Figure caption="Terminal output, cropped to the same shape">
      <Frame variant="mono" crop>
        {'$ npm run build\n69 components documented\ndist/magik.css      164 KB\ndist/magik.min.css  113 KB'}
      </Frame>
    </Figure>
  </div>
);
```

## More stories

- Text Sample: Text sample (specimen, quoted copy) in a padded frame.

## Frame

Frame around a picture, a text sample (`sample`) or terminal output (`mono`); `crop` lines shots up, `href` links it.

`import { Frame } from 'magik-design-system/react';`

- SHOULD: Keep a cropped `mono` excerpt short, or link it to the full output with `href`.

| Prop | Type | Default | Description |
|---|---|---|---|
| variant | `'media'\|'sample'\|'mono'` | `'media'` | What it frames. |
| crop | `boolean` | `false` | Cut it to `--mg-frame-ratio` (16 / 10) from `--mg-frame-position` (top left), so portrait and landscape shots line up in a row (`mg-frame--crop`). |
| href | `string` |  | Make the frame a link to the full picture or output (`a.mg-frame--link`), with a hover edge and a focus ring. |
| children | `ReactNode` |  | The image, video, text sample or output. |

## Classes

Renders `mg-figure`, `mg-figure__cap`, `mg-figure__num`, `mg-frame`, `mg-frame--crop`, `mg-frame--link`, `mg-frame--mono`, `mg-frame--sample`. Use the props; never write these classes by hand next to the component.

## See

- docs/components.md#figure-and-frame

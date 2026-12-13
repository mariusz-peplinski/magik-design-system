# magik/one-primary-action

More than one `<Button variant="primary">` that one component can render at the same time.
Guidelines: "Primary action is inverse ink. One primary action per view." Heuristic, so a warning.

Understood: primaries in different branches of `?:`, `if/else`, `switch`, or different `return`s
exclude each other. A primary inside a `.map()` callback in a component is reported on its own (it
renders once per row). The scope is the outermost enclosing function named with a capital letter (or
the default export), else the nearest function; JSX outside any function is not checked.

## Incorrect

```tsx
function Toolbar() {
  return (<><Button variant="primary">Save</Button><Button variant="primary">Publish</Button></>);
}
function Rows({ items }) {
  return <ul>{items.map((i) => <li key={i.id}><Button variant="primary">{i.label}</Button></li>)}</ul>;
}
```

## Correct

```tsx
function Toolbar() {
  return (<><Button variant="primary">Save</Button><Button variant="secondary">Publish</Button></>);
}
return busy ? <Button variant="primary">Retry</Button> : <Button variant="primary">Save</Button>;
```

Options: `{ components: string[] }` names that count as a button (default `Button`, plus any alias it
is imported under from `magik-design-system/react`).

Cannot see: a view made of several components (each with one primary), a variant chosen at run time,
`&&` conditions that exclude each other.

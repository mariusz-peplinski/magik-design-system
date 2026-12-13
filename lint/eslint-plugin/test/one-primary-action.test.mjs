import { errs, ruleTester, tsx } from './helpers.mjs';
import rule from '../rules/one-primary-action.mjs';

ruleTester.run('magik/one-primary-action', rule, {
  valid: [
    tsx('function A() { return <><Button variant="primary">Save</Button><Button variant="secondary">Cancel</Button></>; }'),
    // exclusive branches
    tsx('function A({ on }) { return on ? <Button variant="primary">Save</Button> : <Button variant="primary">Retry</Button>; }'),
    tsx('function A({ on }) { if (on) { return <Button variant="primary">Save</Button>; } return <Button variant="primary">Retry</Button>; }'),
    tsx('function A({ s }) { switch (s) { case 1: return <Button variant="primary">A</Button>; default: return <Button variant="primary">B</Button>; } }'),
    tsx('function A({ on }) { return <div>{on ? <Button variant="primary">Save</Button> : <Button variant="primary">Retry</Button>}</div>; }'),
    // different components in one file
    tsx('function A() { return <Button variant="primary">A</Button>; }\nfunction B() { return <Button variant="primary">B</Button>; }'),
    // a variant chosen at run time is not counted
    tsx('function A({ main }) { return <><Button variant="primary">A</Button><Button variant={main ? "primary" : "ghost"}>B</Button></>; }'),
    // another component called Button-ish
    tsx('function A() { return <><IconButton variant="primary" /><IconButton variant="primary" /></>; }'),
  ],
  invalid: [
    tsx('function Toolbar() { return <><Button variant="primary">Save</Button><Button variant="primary">Publish</Button></>; }', {
      errors: [{ messageId: 'second', data: { component: '<Toolbar>', line: 1 } }],
    }),
    tsx('const Page = () => (\n  <main>\n    <Button variant="primary">A</Button>\n    <section><Button variant="primary">B</Button></section>\n    <Button variant="primary">C</Button>\n  </main>\n);', {
      errors: [{ messageId: 'second', line: 4 }, { messageId: 'second', line: 5 }],
    }),
    // a primary per row
    tsx('function List({ items }) { return <ul>{items.map((i) => <li key={i}><Button variant="primary">{i}</Button></li>)}</ul>; }', {
      errors: [{ messageId: 'inList', data: { call: '.map()' } }],
    }),
    // render helper inside the component still counts
    tsx('function A() { const footer = <Button variant="primary">OK</Button>; return <div><Button variant="primary">Go</Button>{footer}</div>; }', { errors: errs('second') }),
    // an alias import
    tsx('import { Button as MgButton } from "magik-design-system/react";\nfunction A() { return <><MgButton variant="primary">A</MgButton><MgButton variant="primary">B</MgButton></>; }', { errors: errs('second') }),
    // `{"primary"}` is static too
    tsx('function A() { return <><Button variant={"primary"}>A</Button><Button variant="primary">B</Button></>; }', { errors: errs('second') }),
  ],
});

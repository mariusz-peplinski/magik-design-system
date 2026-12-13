import { errs, ruleTester, tsx } from './helpers.mjs';
import rule from '../rules/prefer-component.mjs';

ruleTester.run('magik/prefer-component', rule, {
  valid: [
    tsx('const a = <Button>Save</Button>;'),
    tsx('const a = <Dialog open>Hi</Dialog>;'),
    tsx('const a = <div role="group"><span>x</span></div>;'),
    tsx('const a = <input type="hidden" name="id" value="1" />;'),
    // typed inputs no component claims
    tsx('const a = <input type="date" />;'),
    tsx('const a = <input type="file" />;'),
    // a member expression or a custom element is not a host element we map
    tsx('const a = <motion.button>x</motion.button>;'),
    // overrides: off, and ignoreInside
    tsx('const a = <button>x</button>;', { options: [{ elements: { button: false } }] }),
    tsx('const a = <MyButton><button>x</button></MyButton>;', { options: [{ ignoreInside: ['MyButton'] }] }),
  ],
  invalid: [
    tsx('const a = <button onClick={() => {}}>Save</button>;', {
      errors: [{ messageId: 'prefer', data: { element: 'button', component: 'Button', from: 'magik-design-system/react' } }],
    }),
    tsx('const a = <dialog open>Hi</dialog>;', { errors: [{ messageId: 'prefer', data: { element: 'dialog', component: 'Dialog', from: 'magik-design-system/react' } }] }),
    tsx('const a = <input />;', { errors: [{ messageId: 'prefer', data: { element: 'input', component: 'Input', from: 'magik-design-system/react' } }] }),
    tsx('const a = <input type="email" />;', { errors: [{ messageId: 'prefer', data: { element: 'input', component: 'Input', from: 'magik-design-system/react' } }] }),
    tsx('const a = <input type="checkbox" />;', { errors: [{ messageId: 'prefer', data: { element: 'input type="checkbox"', component: 'Checkbox', from: 'magik-design-system/react' } }] }),
    tsx('const a = <input type={"radio"} />;', { errors: [{ messageId: 'prefer', data: { element: 'input type="radio"', component: 'Radio', from: 'magik-design-system/react' } }] }),
    tsx('const a = <input type="range" min={0} max={10} />;', { errors: errs('prefer') }),
    tsx('const a = <textarea />;', { errors: [{ messageId: 'prefer', data: { element: 'textarea', component: 'Textarea', from: 'magik-design-system/react' } }] }),
    tsx('const a = <select><option>a</option></select>;', { errors: errs('prefer') }),
    tsx('const a = <table><tbody /></table>;', { errors: [{ messageId: 'prefer', data: { element: 'table', component: 'Table', from: 'magik-design-system/react' } }] }),
    tsx('const a = <details><summary>More</summary></details>;', { errors: [{ messageId: 'prefer', data: { element: 'details', component: 'Disclosure', from: 'magik-design-system/react' } }] }),
    tsx('const a = <progress value={3} max={10} />;', { errors: errs('prefer') }),
    tsx('const a = <kbd>K</kbd>;', { errors: errs('prefer') }),
    // a dynamic type still counts as an input
    tsx('const t = "text"; const a = <input type={t} />;', { errors: errs('prefer') }),
    // extend the map, and change the import path in the message
    tsx('const a = <nav>x</nav>;', {
      options: [{ elements: { nav: 'Nav' }, importFrom: '@acme/ui' }],
      errors: [{ messageId: 'prefer', data: { element: 'nav', component: 'Nav', from: '@acme/ui' } }],
    }),
  ],
});

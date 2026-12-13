import { ruleTester, tsx } from './helpers.mjs';
import rule from '../rules/no-unknown-token.mjs';

ruleTester.run('magik/no-unknown-token', rule, {
  valid: [
    tsx('const a = <div style={{ color: "var(--mg-ink)", padding: "var(--mg-space-3)" }} />;'),
    tsx('const s = `.x { border-radius: var(--mg-radius-panel); }`;'),
    tsx('const a = <div style={{ "--mg-row": "40px" } as React.CSSProperties} />;'),
    tsx('el.style.setProperty("--mg-row", "40px");'),
    tsx('const a = <div style={{ color: "var(--app-brand)" }} />;'), // not a Magik name: magik/no-raw-color's business
    tsx('const a = <div style={{ color: "var(--mg-made-up)" }} />;', { options: [{ allow: ['mg-made-up'] }] }),
  ],
  invalid: [
    tsx('const a = <div style={{ background: "var(--mg-colour-bg)" }} />;', {
      errors: [{
        messageId: 'unknown',
        data: { name: 'mg-colour-bg', hint: "Did you mean '--mg-bg' (or '--mg-ok', '--mg-code-bg')? " },
        suggestions: [{ messageId: 'replace', data: { to: 'mg-bg' }, output: 'const a = <div style={{ background: "var(--mg-bg)" }} />;' }],
      }],
    }),
    tsx('const a = <div style={{ color: "var(--mg-text-color)" }} />;', {
      errors: [{ messageId: 'unknown', suggestions: [{ messageId: 'replace', output: 'const a = <div style={{ color: "var(--mg-ink)" }} />;' }] }],
    }),
    tsx('const a = <div style={{ borderColor: "var(--mg-border)" }} />;', {
      errors: [{ messageId: 'unknown', suggestions: [{ messageId: 'replace', output: 'const a = <div style={{ borderColor: "var(--mg-line)" }} />;' }] }],
    }),
    // inside a template literal and CSS text; nothing close enough, so no guess
    tsx('const s = `.x { color: var(--mg-primary); }`;', { errors: [{ messageId: 'unknown', data: { name: 'mg-primary', hint: '' }, suggestions: [] }] }),
    // a declared key that does not exist
    tsx('const a = <div style={{ "--mg-gutter": "12px" } as React.CSSProperties} />;', { errors: [{ messageId: 'unknown', suggestions: [] }] }),
    // a bare name passed to setProperty / getPropertyValue
    tsx('getComputedStyle(el).getPropertyValue("--mg-accent-50");', {
      errors: [{ messageId: 'unknown', suggestions: [{ messageId: 'replace', output: 'getComputedStyle(el).getPropertyValue("--mg-accent-500");' }] }],
    }),
    // two in one string
    tsx('const a = <div style={{ border: "var(--mg-line-width) solid var(--mg-line-colour)" }} />;', {
      errors: [
        { messageId: 'unknown', suggestions: [{ messageId: 'replace', output: 'const a = <div style={{ border: "var(--mg-line-w) solid var(--mg-line-colour)" }} />;' }] },
        { messageId: 'unknown', suggestions: [{ messageId: 'replace', output: 'const a = <div style={{ border: "var(--mg-line-width) solid var(--mg-line)" }} />;' }] },
      ],
    }),
  ],
});
